const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const yazl = require('yazl');
const db = require('../db');
const storage = require('../storage');

/**
 * Bản sao toàn bộ dữ liệu web cho quản trị chính tự giữ: data/db.json (mọi collection) + uploads/ (mọi file đã tải lên).
 * Đúng cấu trúc DATA_DIR và UPLOAD_DIR nên dựng lại được bằng migrateToPostgres.js (xem README, mục "Sao lưu").
 *
 * Railway ngắt mọi lượt tải quá 15 phút, nên file được chia thành nhiều phần nhỏ, mỗi phần là 1 file zip mở được riêng.
 * Danh sách phần giữ trong RAM vài giờ; máy chủ khởi động lại thì chuẩn bị lại.
 */
const PART_SIZE = parseInt(process.env.BACKUP_PART_SIZE || '', 10) || 500 * 1024 * 1024;
const PLAN_TTL = 3 * 3600 * 1000;
const TICKET_TTL = 2 * 60 * 1000;

let plan = null; // { id, dir, day, parts: [{ name, size, files: [{ name, path, size, mtime }] }] }
const tickets = new Map(); // vé 1 lần -> { planId, index, expires }

/** Phiên đăng nhập và mã đặt lại mật khẩu không cần để khôi phục, bỏ ra cho an toàn. */
function clean(collection, item) {
  if (collection !== 'users') return item;
  const user = { ...item, activeSessions: [] };
  for (const key of Object.keys(user)) if (key.startsWith('passwordReset')) delete user[key];
  return user;
}

/** Ghi db.json dạng { "users": [...], ... }, mỗi bản ghi 1 dòng. Trả về số bản ghi từng collection. */
async function writeDatabase(file) {
  const counts = Object.fromEntries(db.COLLECTIONS.map((c) => [c, 0]));
  const out = await fs.promises.open(file, 'w', 0o600);
  try {
    let current = null;
    await out.write('{');
    for await (const [collection, item] of db.snapshot()) {
      let lead = ',\n';
      if (collection !== current) {
        lead = `${current ? '\n],' : ''}\n${JSON.stringify(collection)}: [\n`;
        current = collection;
      }
      await out.write(lead + JSON.stringify(clean(collection, item)));
      counts[collection] += 1;
    }
    await out.write(`${current ? '\n]' : ''}\n}\n`);
  } finally {
    await out.close();
  }
  return counts;
}

async function listFiles(root, sub = '') {
  const entries = await fs.promises.readdir(path.join(root, sub), { withFileTypes: true }).catch((e) => {
    if (e.code === 'ENOENT') return [];
    throw e;
  });
  const out = [];
  for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const rel = path.join(sub, e.name);
    if (e.isDirectory()) out.push(...await listFiles(root, rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

/** Xếp file vào các phần không quá `limit`; file lớn hơn `limit` đứng riêng 1 phần. */
function splitParts(files, limit = PART_SIZE) {
  const parts = [];
  let size = 0;
  for (const f of files) {
    if (!parts.length || size + f.size > limit) {
      parts.push([]);
      size = 0;
    }
    parts[parts.length - 1].push(f);
    size += f.size;
  }
  return parts;
}

const stat = async (file, name) => {
  const s = await fs.promises.stat(file);
  return { path: file, name, size: s.size, mtime: s.mtime };
};

function guide(day, counts, uploads) {
  const bytes = uploads.reduce((n, f) => n + f.size, 0);
  return `BẢN SAO DỮ LIỆU WEB HSK 360 - ${day}

File này có thông tin học viên. Không gửi cho người khác, không đăng lên mạng.

CÓ GÌ
- data/db.json: tài khoản, điểm, tiến độ, đơn hàng, học phí, điểm danh, bài học, bài viết, cài đặt.
- uploads/ (ở các phần "file"): file bài học, đề thi, sách, ảnh, ghi âm đã tải lên. ${uploads.length} file, ${(bytes / 1048576).toFixed(0)} MB.
${storage.mode === 'local' ? '' : '- File tải lên đang nằm trên Cloudflare R2, KHÔNG có trong bản này.\n'}
KHÔNG CÓ
- Code web (nằm trên GitHub).
- Khoá bí mật đặt trên Railway và Netlify.
- Dữ liệu điểm danh, nếu trang điểm danh còn lưu ở Firebase.

KHÔI PHỤC (dành cho người làm kỹ thuật)
1. Giải nén mọi phần vào cùng 1 thư mục.
2. Chép thư mục uploads/ vào đúng nơi UPLOAD_DIR trỏ tới.
3. Với cơ sở dữ liệu PostgreSQL MỚI, trống, và TRƯỚC khi chạy web lần đầu:
   DATABASE_URL=... DATA_DIR=<thư mục data> npm run migrate:postgres   (chạy trong backend/)
4. Khởi động web. Mọi người đăng nhập lại bằng mật khẩu cũ.

SỐ BẢN GHI
${Object.entries(counts).filter(([, n]) => n).map(([c, n]) => `${c}: ${n}`).join('\n')}
`;
}

function dropPlan() {
  if (!plan) return;
  clearTimeout(plan.timer);
  fs.rmSync(plan.dir, { recursive: true, force: true });
  tickets.clear();
  plan = null;
}

async function build() {
  dropPlan();
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'hsk360-backup-'));
  try {
    const day = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); // ngày Việt Nam
    const counts = await writeDatabase(path.join(dir, 'db.json'));
    // File được liệt kê sau dữ liệu: bản ghi nào đã có trong db.json thì file của nó cũng có.
    const uploads = [];
    if (storage.mode === 'local') {
      for (const rel of await listFiles(storage.root)) {
        const f = await stat(path.join(storage.root, rel), `uploads/${rel.split(path.sep).join('/')}`).catch(() => null);
        if (f) uploads.push(f);
      }
    }
    await fs.promises.writeFile(path.join(dir, 'guide.txt'), guide(day, counts, uploads), { mode: 0o600 });
    const data = [await stat(path.join(dir, 'guide.txt'), 'DOC-TRUOC.txt'), await stat(path.join(dir, 'db.json'), 'data/db.json')];
    const groups = splitParts(uploads);
    const size = (files) => files.reduce((n, f) => n + f.size, 0);
    plan = {
      id: crypto.randomUUID(), dir, day,
      parts: [
        { name: `hsk360-${day}-du-lieu.zip`, size: size(data), files: data, compress: true },
        ...groups.map((files, i) => ({ name: `hsk360-${day}-file-${i + 1}-tren-${groups.length}.zip`, size: size(files), files }))
      ]
    };
    plan.timer = setTimeout(dropPlan, PLAN_TTL);
    plan.timer.unref();
    return { id: plan.id, users: counts.users, files: uploads.length, storage: storage.mode, parts: plan.parts.map((p) => ({ name: p.name, size: p.size, files: p.files.length })) };
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}

let building = null;
/** Chuẩn bị bản sao mới (bản trước bị bỏ). Bấm 2 lần liền thì dùng chung 1 lần chuẩn bị. */
function prepare() {
  if (!building) building = build().finally(() => { building = null; });
  return building;
}

/** Vé tải 1 phần: dùng 1 lần, hết hạn sau 2 phút, vì link tải nằm trong nhật ký máy chủ. null nếu bản sao đã hết hạn. */
function ticketFor(planId, index) {
  if (!plan || plan.id !== planId || !plan.parts[index]) return null;
  for (const [k, t] of tickets) if (t.expires < Date.now()) tickets.delete(k);
  const ticket = crypto.randomBytes(32).toString('base64url');
  tickets.set(ticket, { planId, index, expires: Date.now() + TICKET_TTL });
  return ticket;
}

function redeem(ticket) {
  const t = tickets.get(ticket);
  tickets.delete(ticket);
  if (!t || t.expires < Date.now() || !plan || plan.id !== t.planId) return null;
  return plan.parts[t.index];
}

/** Gửi 1 phần dạng zip. Lỗi giữa chừng thì ngắt kết nối, để trình duyệt báo tải hỏng thay vì lưu file thiếu. */
async function send(part, res) {
  // File bài học cũ có thể vừa được dọn sau lúc chuẩn bị: bỏ qua, không làm hỏng cả phần.
  const files = [];
  for (const f of part.files) {
    const now = await stat(f.path, f.name).catch(() => null);
    if (now) files.push(now);
  }
  const zip = new yazl.ZipFile();
  let reading = null;
  const fail = (e) => {
    console.error('[sao lưu] gửi file lỗi:', e.message);
    res.destroy();
  };
  zip.on('error', fail);
  res.on('close', () => { if (reading) reading.destroy(); });
  for (const f of files) {
    zip.addReadStreamLazy(f.name, { size: f.size, mtime: f.mtime, compress: !!part.compress }, (cb) => {
      if (res.destroyed) return;
      reading = fs.createReadStream(f.path);
      reading.on('error', fail);
      cb(null, reading);
    });
  }
  zip.end((total) => {
    res.set({ 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${part.name}"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    if (total > 0) res.set('Content-Length', String(total));
    zip.outputStream.pipe(res);
  });
}

module.exports = { prepare, ticketFor, redeem, send, splitParts };
