const fs = require('fs');
const path = require('path');
const db = require('./db');
const storage = require('./storage');
const access = require('./utils/access');

/**
 * Migration chạy 1 lần (đánh dấu trong collection `migrations`) khi nâng cấp lên mô hình
 * "mua khoá học -> cấp quyền theo email":
 *  1. Học viên đã có sẵn từ trước (khi còn cho đăng ký tự do) được giữ nguyên quyền
 *     bằng cách cấp enrollment cho mọi khoá hiện có - nếu không họ sẽ bị khoá khỏi hệ
 *     thống. Admin có thể thu hồi từng khoá ở trang Quản trị > Học viên.
 *  2. Gán học phí mẫu cho các cấp độ HSK 1-6 đã có nội dung (từ 5 bài trở lên) để trang
 *     danh sách khoá học có dữ liệu hiển thị ngay. Đây chỉ là số mẫu, admin sửa/gỡ ở
 *     trang chỉnh sửa cấp độ; khoá chưa đủ nội dung không bị đem ra bán.
 */
const MIN_LESSONS_TO_SELL = 5;
const SAMPLE_PRICES = { HSK1: 499000, HSK2: 599000, HSK3: 699000, HSK4: 899000, HSK5: 1099000, HSK6: 1299000 };

/**
 * free-lessons-v2: số bài học thử mới (HSK 6 bài, khoá khác 5 bài). Khoá HSK trước đây bị đặt cứng
 * 5 bài bởi nút "Khoá" ở trang Khoá/Mở khoá -> trả về mặc định theo loại khoá (6 bài).
 * Khoá được đặt "Miễn phí toàn bộ" (-1) hoặc số bài khác do admin tự nhập thì giữ nguyên.
 */
async function migrateFreeLessonsV2() {
  const key = 'free-lessons-v2';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  let changed = 0;
  for (const lv of await db.all('levels')) {
    if (lv.freeLessons === 5 && access.isHskCourse(lv)) { await db.update('levels', lv.id, { freeLessons: null }); changed += 1; }
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, at: new Date().toISOString() });
  if (changed) console.log(`[migrate] ${key}: ${changed} khoá HSK chuyển về học thử 6 bài đầu`);
}

/**
 * free-lessons-v3 (21/12/2026): khoá chưa khoá = miễn phí toàn bộ; nút "Khoá" = học thử 2 bài đầu.
 * Khoá đang để học thử theo mặc định cũ (5 hoặc 6 bài, do nút "Khoá" cũ đặt) -> mở lại miễn phí toàn bộ,
 * chủ site tự khoá lại khoá nào cần bán. Số bài do admin tự nhập khác 5/6 thì giữ nguyên.
 */
async function migrateFreeLessonsV3() {
  const key = 'free-lessons-v3';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  let changed = 0;
  for (const lv of await db.all('levels')) {
    if (lv.freeLessons === 5 || lv.freeLessons === 6) { await db.update('levels', lv.id, { freeLessons: null }); changed += 1; }
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, at: new Date().toISOString() });
  if (changed) console.log(`[migrate] ${key}: ${changed} khoá mở lại miễn phí toàn bộ`);
}

/**
 * Chạy MỖI lần khởi động: chỉ email ADMIN_EMAIL là quản trị.
 *  - Tài khoản khác đang là "admin" -> chuyển thành giáo viên (đăng xuất để nhận quyền mới).
 *  - Chưa có tài khoản với email quản trị -> tạo sẵn với MẬT KHẨU BAN ĐẦU do chủ site đặt. Mã nguồn chỉ
 *    giữ bản mã hoá một chiều (bcrypt) của mật khẩu này, KHÔNG có mật khẩu thật. Đổi mật khẩu: trang
 *    đăng nhập > "Quên mật khẩu?" > nhận mã về email quản trị.
 *  - ADMIN_INITIAL_PASSWORD (tuỳ chọn, dùng khi chưa cấu hình gửi email): đặt mật khẩu admin 1 lần
 *    cho mỗi giá trị mới của biến này.
 */
// bcrypt (cost 12) của mật khẩu quản trị ban đầu - không giải ngược được ra mật khẩu.
const INITIAL_ADMIN_PASSWORD_HASH = '$2a$12$QFGE4S.fpnfiVPYjJB6iDe2xyDrJGazYm8qE5/AeKu61SyhDbBg3.';

async function ensureSingleAdmin() {
  const bcrypt = require('bcryptjs');
  const crypto = require('crypto');
  const users = await db.all('users');
  for (const u of users) {
    if (u.role === 'admin' && !access.isAdminEmail(u.email) && u.extraAdmin !== true) {
      await db.update('users', u.id, { role: 'teacher', activeSessions: [] });
      console.log(`[admin] ${u.email || u.phone}: chuyển từ quản trị thành giáo viên (chỉ ${access.ADMIN_EMAIL} là quản trị)`);
    }
  }
  let admin = users.find((u) => access.isAdminEmail(u.email));
  if (!admin) {
    admin = await db.insert('users', {
      name: 'Quản trị viên', email: access.ADMIN_EMAIL, phone: '', role: 'admin', status: 'active', activeSessions: [],
      passwordHash: INITIAL_ADMIN_PASSWORD_HASH
    });
    console.log(`[admin] đã tạo tài khoản quản trị ${access.ADMIN_EMAIL} với mật khẩu ban đầu (nên đổi qua email sau lần đăng nhập đầu)`);
  } else if (admin.role !== 'admin' || admin.status !== 'active') {
    await db.update('users', admin.id, { role: 'admin', status: 'active' });
  }
  const initial = process.env.ADMIN_INITIAL_PASSWORD;
  if (initial && initial.length >= 8) {
    const mark = crypto.createHash('sha256').update(initial).digest('hex');
    if (admin.initialPasswordMark !== mark) {
      await db.update('users', admin.id, { passwordHash: bcrypt.hashSync(initial, 10), initialPasswordMark: mark, activeSessions: [] });
      console.log('[admin] đã đặt mật khẩu quản trị từ ADMIN_INITIAL_PASSWORD - nên đổi lại qua email rồi xoá biến này');
    }
  }
}

async function runMigrations() {
  await ensureSingleAdmin();
  await migrateFreeLessonsV2();
  await migrateFreeLessonsV3();
  const key = 'course-access-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;

  const levels = await db.all('levels');
  const students = await db.findWhere('users', (u) => u.role === 'student');
  let granted = 0;
  for (const u of students) {
    for (const lv of levels) {
      const has = (await db.findWhere('enrollments', (e) => e.userId === u.id && e.levelId === lv.id))[0];
      if (has) continue;
      await db.insert('enrollments', {
        userId: u.id, email: access.normalizeEmail(u.email), levelId: lv.id,
        status: 'purchased', grantedAt: new Date().toISOString(), note: 'Chuyển từ tài khoản cũ (trước khi có phân quyền theo khoá)'
      });
      granted += 1;
    }
  }

  for (const lv of levels) {
    const code = String(lv.code || '').toUpperCase();
    const lessonCount = (await db.findWhere('lessons', (l) => l.levelId === lv.id)).length;
    if (lv.price === undefined && SAMPLE_PRICES[code] && lessonCount >= MIN_LESSONS_TO_SELL) {
      await db.update('levels', lv.id, { price: SAMPLE_PRICES[code] });
    }
  }

  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: cấp ${granted} quyền cho ${students.length} học viên cũ, gán học phí mẫu cho các khoá HSK đã có nội dung`);
}

/**
 * Ảnh bìa mặc định (bìa sách tương ứng từng cấp độ) nằm ở backend/seed-assets/covers/<MÃ CẤP ĐỘ>.<đuôi>.
 * Chạy 1 lần: cấp độ nào chưa có coverUrl thì nạp ảnh qua storage (ổ đĩa local hoặc R2 - cùng 1 đường
 * đi như khi admin tự upload), nên hoạt động ở cả 2 chế độ lưu trữ. Admin thay ảnh bất kỳ lúc nào ở
 * trang chỉnh sửa cấp độ.
 */
const COVER_DIR = path.join(__dirname, '..', 'seed-assets', 'covers');
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

async function applyDefaultCovers() {
  const key = 'level-covers-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  if (!fs.existsSync(COVER_DIR)) return;

  const files = fs.readdirSync(COVER_DIR);
  let applied = 0;
  for (const lv of await db.all('levels')) {
    if (lv.coverUrl) continue;
    const file = files.find((f) => path.basename(f, path.extname(f)).toUpperCase() === String(lv.code || '').toUpperCase());
    if (!file) continue;
    const ext = path.extname(file).toLowerCase();
    const { url } = await storage.saveCover(fs.readFileSync(path.join(COVER_DIR, file)), file, MIME[ext] || 'image/jpeg');
    await db.update('levels', lv.id, { coverUrl: url });
    applied += 1;
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: nạp ${applied} ảnh bìa mặc định`);
}

/**
 * 4 ảnh bìa khoá HSK 1-4 tải lên quá to (1886x2560, ~400KB) làm trang chủ và /courses chậm: thay bằng bản thu nhỏ
 * trong seed-assets/covers-small (tên file = tên ảnh gốc). Chạy 1 lần, chỉ khi khoá còn dùng đúng ảnh gốc đó; file gốc giữ nguyên.
 */
async function shrinkLevelCovers() {
  const key = 'level-covers-small-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const dir = path.join(__dirname, '..', 'seed-assets', 'covers-small');
  let done = 0;
  for (const lv of await db.all('levels')) {
    const file = path.basename(String(lv.coverUrl || ''));
    if (!file || !fs.existsSync(path.join(dir, file))) continue;
    const { url } = await storage.saveCover(fs.readFileSync(path.join(dir, file)), file, 'image/jpeg');
    await db.update('levels', lv.id, { coverUrl: url });
    done += 1;
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: thu nhỏ ${done} ảnh bìa`);
}

/**
 * Bìa 4 khoá HSK 1-4 in logo cũ (quyển sách cam): thay bằng cùng ảnh đó với logo trang chủ, trong seed-assets/covers-logo
 * (tên file = tên ảnh đang dùng). Chạy 1 lần, khoá đã đổi bìa khác thì bỏ qua; ảnh cũ giữ nguyên trên máy chủ.
 */
async function relogoLevelCovers() {
  const key = 'level-covers-logo-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const dir = path.join(__dirname, '..', 'seed-assets', 'covers-logo');
  let done = 0;
  for (const lv of await db.all('levels')) {
    const file = path.basename(String(lv.coverUrl || ''));
    if (!file || !fs.existsSync(path.join(dir, file))) continue;
    const { url } = await storage.saveCover(fs.readFileSync(path.join(dir, file)), file, 'image/jpeg');
    await db.update('levels', lv.id, { coverUrl: url });
    done += 1;
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đổi logo ${done} ảnh bìa`);
}

/**
 * Nạp 3 bài viết mở đầu cho Kho kiến thức (data/starterPosts.js) + ảnh đại diện + 2 chuyên mục.
 * Chạy 1 lần; bài đã có (trùng đường dẫn) thì bỏ qua; quản trị xoá bài sau đó thì không nạp lại.
 */
async function seedPosts(key, { posts, categories }, label) {
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const postsRoute = require('./routes/posts');
  const dir = path.join(__dirname, '..', 'seed-assets', 'posts');
  const existing = await db.all('posts');
  const now = new Date();
  let added = 0;
  const bannerOf = {}; // chuyên mục -> ảnh bài đầu tiên (làm ảnh ô chuyên mục)
  for (let i = 0; i < posts.length; i += 1) {
    const p = posts[i];
    if (existing.some((x) => x.slug === p.slug)) continue;
    let coverUrl = '';
    const file = path.join(dir, p.cover);
    if (fs.existsSync(file)) coverUrl = (await storage.saveCover(fs.readFileSync(file), p.cover, 'image/jpeg')).url;
    if (coverUrl && !bannerOf[p.category]) bannerOf[p.category] = coverUrl;
    const f = postsRoute.fields({ ...p, coverUrl, author: 'HSK 360', status: 'published' });
    // Lệch vài phút để thứ tự "mới nhất" giữ đúng như danh sách.
    const at = new Date(now.getTime() - i * 60000).toISOString();
    await db.insert('posts', { ...f, slug: await postsRoute.uniqueSlug(p.slug), seoScore: null, publishedAt: at, createdBy: null, views: 0 });
    added += 1;
  }
  const doc = await db.find('settings', 'postCategories');
  const cats = Array.isArray(doc && doc.value) ? doc.value : [];
  const merged = postsRoute.cleanCategories([...cats, ...categories.filter((c) => !cats.some((x) => x.name === c.name)).map((c) => ({ ...c, imageUrl: bannerOf[c.name] || '' }))]);
  if (doc) await db.update('settings', 'postCategories', { value: merged });
  else await db.insert('settings', { id: 'postCategories', value: merged });
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: thêm ${added} ${label}`);
}

const seedStarterPosts = () => seedPosts('starter-posts-v1', require('./data/starterPosts'), 'bài viết mở đầu');
const seedTutoringPosts = () => seedPosts('tutoring-posts-v1', require('./data/tutoringPosts'), 'bài viết gia sư');

/**
 * Bài viết hằng ngày: mỗi file data/dailyPosts/<ngày>.js nạp đúng 1 lần (khoá daily-posts-<ngày>).
 * Ngày cần thêm bài sau khi file đã nạp thì tạo file <ngày>-2.js.
 * File cũ chạy trước để bài mới nhất đứng đầu; 1 file lỗi không chặn các file còn lại.
 */
async function seedDailyPosts() {
  const dir = path.join(__dirname, 'data', 'dailyPosts');
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}(-\d+)?\.js$/.test(f)).sort()) {
    const day = path.basename(file, '.js');
    await seedPosts(`daily-posts-${day}`, require(path.join(dir, file)), `bài viết ngày ${day}`)
      .catch((e) => console.error(`[migrate] nạp bài viết ngày ${day} lỗi:`, e.message));
  }
}

/** Chèn thêm đoạn vào bài đã đăng, theo danh sách trong data/postEdits.js. Mỗi mục chạy một lần. */
async function applyPostEdits() {
  const { fields } = require('./routes/posts');
  for (const { key, slug, before, add, replace } of require('./data/postEdits')) {
    if ((await db.findWhere('migrations', (m) => m.key === key))[0]) continue;
    const post = (await db.findWhere('posts', (p) => p.slug === slug))[0];
    const html = fields({ content: replace || add }).content;
    if (post && post.content.includes(before) && !post.content.includes(html.trim())) {
      await db.update('posts', post.id, { content: post.content.replace(before, () => (replace ? html : `${html}${before}`)) });
      console.log(`[migrate] đã chèn thêm đoạn vào bài ${slug}`);
    }
    await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  }
}

/**
 * Bài gia sư theo quận + theo từ khoá. Bài "tại Hà Nội" được chèn thêm danh sách link tới các bài này,
 * nhưng chỉ khi nội dung còn nguyên như lúc nạp (quản trị đã sửa thì giữ nguyên bản của quản trị).
 */
async function seedTutoringAreaPosts() {
  const key = 'tutoring-area-posts-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const areas = require('./data/tutoringAreaPosts');
  const { posts: base, categories } = require('./data/tutoringPosts');
  const { fields } = require('./routes/posts');
  const original = base.find((p) => p.slug === 'gia-su-tieng-trung-tai-ha-noi').content;
  const hub = (await db.findWhere('posts', (p) => p.slug === 'gia-su-tieng-trung-tai-ha-noi'))[0];
  if (hub && hub.content === fields({ content: original }).content) {
    await db.update('posts', hub.id, { content: fields({ content: original + areas.areaLinks }).content });
  }
  await seedPosts(key, { posts: [...require('./data/tutoringTopicPosts').posts, ...areas.posts], categories }, 'bài gia sư theo khu vực');
}

/**
 * Điền mô tả ngắn + giới thiệu cho các bài đang trống (chữ viết sẵn trong data/lessonSeo.json, theo nội dung
 * thật của từng bài). Bài mới hoặc vừa đổi tên thì máy tự viết từ file. Chữ admin đã viết được giữ nguyên.
 * Chạy 1 lần, sau khi web đã mở cổng vì phải đọc file bài học.
 */
async function fillLessonSeo() {
  const key = 'lesson-seo-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const writer = require('./services/lessonSeoWriter');
  const ready = new Map(require('./data/lessonSeo.json').map((x) => [x.id, x]));
  let filled = 0;
  for (const { id } of await db.all('lessons')) {
    try {
      const lesson = await db.find('lessons', id);
      if (!lesson) continue;
      const need = writer.fieldsToFill(lesson);
      if (!need.description && !need.content) continue;
      const text = ready.get(id);
      if (text && text.title === lesson.title) {
        const patch = { autoSeo: { title: String(lesson.title).replace(/\s+/g, ' ').trim() } };
        ['description', 'content'].forEach((k) => {
          if (need[k]) { patch[k] = text[k]; patch.autoSeo[k] = writer.hash(text[k]); }
        });
        await db.update('lessons', id, patch);
        filled += 1;
      } else if ((await writer.autofill(id))?.autoSeo) filled += 1;
    } catch (e) {
      console.error(`[migrate] ${key}: bài ${id} lỗi:`, e.message);
    }
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: viết mô tả cho ${filled} bài học`);
}

/**
 * Viết lại mô tả và giới thiệu do máy viết: 2 dòng đầu bám tên bài, tóm tắt nội dung chính, có từ khoá
 * (chạy 1 lần). Ô nào admin đã sửa thì không còn khớp dấu autoSeo nên được giữ nguyên.
 */
async function refreshLessonSeo() {
  const key = 'lesson-seo-v3';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const writer = require('./services/lessonSeoWriter');
  const ready = new Map(require('./data/lessonSeo.json').map((x) => [x.id, x]));
  const byMachine = (lesson) => ['description', 'content'].filter((k) => lesson?.autoSeo?.[k] && lesson.autoSeo[k] === writer.hash(lesson[k]));
  let changed = 0;
  for (const { id } of await db.all('lessons')) {
    try {
      const lesson = await db.find('lessons', id);
      if (!byMachine(lesson).length) continue;
      const text = ready.get(id);
      const next = text && text.title === lesson.title ? text : await writer.writeDraft(lesson);
      if (!next) continue;
      // Đọc lại: trong lúc viết, admin có thể vừa sửa bài.
      const now = await db.find('lessons', id);
      const patch = {};
      byMachine(now).forEach((k) => { if (next[k] && next[k] !== now[k]) patch[k] = next[k]; });
      if (!Object.keys(patch).length || now.title !== lesson.title) continue;
      const autoSeo = { ...now.autoSeo };
      Object.keys(patch).forEach((k) => { autoSeo[k] = writer.hash(patch[k]); });
      await db.update('lessons', id, { ...patch, autoSeo });
      changed += 1;
    } catch (e) {
      console.error(`[migrate] ${key}: bài ${id} lỗi:`, e.message);
    }
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: viết lại giới thiệu ${changed} bài học`);
}

/**
 * Tạo 6 thư mục Ngữ pháp HSK 1–6 kèm tên bài theo mục lục data/grammarOutline.js (chạy 1 lần). Bài chưa có
 * file HTML nên học viên chưa thấy gì cho tới khi admin tải file lên (utils/grammarFolders.js).
 */
async function seedGrammarFolders() {
  const key = 'grammar-folders-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const existing = await db.all('levels');
  let added = 0;
  for (const { level, points } of require('./data/grammarOutline')) {
    // Khởi động dở dang lần trước: dùng lại thư mục đã tạo, chỉ thêm bài còn thiếu.
    const folder = existing.find((l) => l.grammarLevel === level) || await db.insert('levels', {
      code: `NP-HSK${level}`, name: `Ngữ pháp HSK ${level}`, type: 'GRAMMAR', category: 'grammar', group: '',
      order: level, grammarLevel: level,
      description: `Ngữ pháp HSK ${level} theo đề cương HSK 3.0: mỗi điểm ngữ pháp một bài, xếp theo thứ tự nên học.`
    });
    const have = new Set((await db.findWhere('lessons', (l) => l.levelId === folder.id)).map((l) => l.title));
    for (let i = 0; i < points.length; i += 1) {
      const { title, ...grammar } = points[i];
      if (have.has(title)) continue;
      const description = [
        `${title} - ngữ pháp HSK ${level}. ${grammar.use}.`,
        grammar.example ? `Ví dụ: ${grammar.example} ${grammar.meaning}` : ''
      ].filter(Boolean).join(' ');
      await db.insert('lessons', { levelId: folder.id, order: i + 1, title, description, published: true, grammar });
      added += 1;
    }
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: tạo thư mục ngữ pháp HSK 1–6 với ${added} bài`);
}

/**
 * Gắn ảnh bìa cho các bài đã có file HTML mà chưa có ảnh riêng (chạy 1 lần, khởi động dở dang thì lần sau
 * làm tiếp): bài trong seed-assets/lesson-covers/index.json dùng ảnh làm sẵn, bài còn lại web tự vẽ.
 * Ảnh người dùng tự tải lên không bị đụng tới. Bài mới thêm sau này được vẽ ngay khi tải file.
 */
async function fillLessonCovers() {
  const key = 'lesson-covers-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const covers = require('./services/lessonCover');
  await covers.loadKit(); // máy chủ không chạy được thư viện vẽ thì dừng ở đây, lần khởi động sau thử lại
  const dir = path.join(__dirname, '..', 'seed-assets', 'lesson-covers');
  const made = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  const urls = {};
  let done = 0;
  for (const { id } of await db.all('lessons')) {
    try {
      const lesson = await db.find('lessons', id);
      if (!lesson || lesson.coverUrl || !covers.mayDraw(lesson)) continue;
      const file = made[id];
      if (file) {
        if (!urls[file]) urls[file] = (await storage.saveCover(fs.readFileSync(path.join(dir, file)), file, 'image/jpeg')).url;
        // Đọc lại: admin có thể vừa tải ảnh của mình lên.
        if ((await db.find('lessons', id))?.coverUrl) continue;
        await db.update('lessons', id, { coverUrl: urls[file] });
        done += 1;
      } else if ((await covers.autoCover(id))?.coverUrl) done += 1;
    } catch (e) {
      console.error(`[migrate] ${key}: bài ${id} lỗi:`, e.message);
    }
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: gắn ảnh bìa cho ${done} bài học`);
}

/** Vẽ lại 4 ảnh bìa YCT 2 có dòng chữ sai ("Hội thoại: và truyện", "Hội thoại: bài hát"...) - chạy 1 lần. */
async function redrawLessonCovers() {
  const key = 'lesson-covers-redraw-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const covers = require('./services/lessonCover');
  await covers.loadKit();
  for (const id of ['d1821498-118d-4802-84e4-86fc0f6efcc3', '2827a520-34b4-45a5-96d4-14f94cd4b9f7', '4a507f48-ddf1-419b-bdc9-030fb331831a', 'e24c037a-aaa7-49f4-899a-7f410ba997ad']) {
    await covers.autoCover(id).catch((e) => console.error(`[migrate] ${key}: bài ${id} lỗi:`, e.message));
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/**
 * Bài ngữ pháp HSK 2 "Bổ ngữ trạng thái với 得 (de)": file bên trong dạy cả 的, 地, 得 nên đổi tên cho đúng nội dung,
 * kèm mô tả, giới thiệu và ảnh bìa máy vẽ. Chạy 1 lần; admin đã tự đổi tên thì giữ nguyên.
 */
async function renameDeLesson() {
  const key = 'grammar-de-lesson-rename-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const lesson = await db.find('lessons', '3fc05412-5620-459a-b123-210df45ab57f');
  if (lesson && lesson.title === 'Bổ ngữ trạng thái với 得 (de)') {
    const { hash } = require('./services/lessonSeoWriter');
    const title = 'Phân biệt 的 地 得';
    const description = 'Phân biệt 的 地 得 trong ngữ pháp HSK 2: 的 đứng trước danh từ, 地 đứng trước động từ, 得 đứng sau động từ. Học rồi làm bài tập tương tác, chấm điểm ngay.';
    const content = `${description}\n\nVí dụ: 我的书 (wǒ de shū) sách của tôi, 高兴地说 (gāoxìng de shuō) vui vẻ nói, 说得很好 (shuō de hěn hǎo) nói rất tốt. Trong bài có 8 dạng luyện tập và 15 câu dịch Việt - Trung.`;
    await db.update('lessons', lesson.id, {
      title, description, content,
      autoSeo: { title, description: hash(description), content: hash(content) },
      grammar: {
        ...lesson.grammar, use: 'Chọn đúng chữ "de" theo từ đứng sau hoặc đứng trước nó', group: 'Trợ từ',
        formula: '的 + danh từ / 地 + động từ / động từ + 得', example: '他高兴地说，他的汉语说得很好。', meaning: 'Anh ấy vui vẻ nói rằng mình nói tiếng Trung rất tốt.'
      }
    });
    const covers = require('./services/lessonCover');
    if (covers.isAuto(lesson)) await covers.autoCover(lesson.id).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
    console.log(`[migrate] ${key}: đã đổi tên bài`);
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/**
 * Đổi tên + viết mô tả cho 3 bộ đề thi vào 10 chuyên và thi THPT theo cụm từ người học hay tìm (data/examLessons.js).
 * Chạy 1 lần; bài admin đã đổi tên sau đó thì giữ nguyên. Bộ đề vào 10 đang để nháp thì xuất bản luôn.
 */
async function retitleExamLessons() {
  const { key, lessons, courses } = require('./data/examLessons');
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { hash } = require('./services/lessonSeoWriter');
  const covers = require('./services/lessonCover');
  for (const { id, from, title, description, more, publish } of lessons) {
    const lesson = await db.find('lessons', id);
    if (!lesson || lesson.title !== from) continue;
    const content = `${description}\n\n${more}`;
    await db.update('lessons', id, {
      title, description, content, autoSeo: { title, description: hash(description), content: hash(content) },
      ...(publish ? { published: true } : {})
    });
    if (covers.isAuto(lesson)) await covers.autoCover(id).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
    console.log(`[migrate] ${key}: đã đổi tên "${from}"`);
  }
  for (const { id, seoTitle, description } of courses) {
    const course = await db.find('levels', id);
    if (course && !course.seoTitle && !course.description) await db.update('levels', id, { seoTitle, description });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/**
 * Viết lại 3 bài ôn thi vào 10 chuyên, thi THPT và phần giới thiệu ở 3 bộ đề, 2 khoá (data/examPrepV2.js). Chạy 1 lần;
 * chỗ nào quản trị đã sửa khác bản cũ thì giữ nguyên.
 */
async function rewriteExamPrep() {
  const { key, posts, lessons, courses } = require('./data/examPrepV2');
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { fields } = require('./routes/posts');
  const { hash } = require('./services/lessonSeoWriter');
  const { posts: old } = require('./data/dailyPosts/2026-12-26-3');
  const skipped = [];
  for (const { slug, content, ...meta } of posts) {
    const post = (await db.findWhere('posts', (p) => p.slug === slug))[0];
    const before = fields({ content: old.find((p) => p.slug === slug).content }).content;
    if (post && post.content === before) await db.update('posts', post.id, { ...meta, content: fields({ content }).content });
    else skipped.push(slug);
  }
  for (const { id, from, content } of lessons) {
    const lesson = await db.find('lessons', id);
    if (lesson && lesson.content === from) {
      await db.update('lessons', id, { content, autoSeo: { ...lesson.autoSeo, content: hash(content) } });
    } else skipped.push(id);
  }
  for (const { id, from, description } of courses) {
    const course = await db.find('levels', id);
    if (course && course.description === from) await db.update('levels', id, { description });
    else skipped.push(id);
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: xong${skipped.length ? `, bỏ qua ${skipped.join(', ')}` : ''}`);
}

/**
 * Đề "HSK2 ĐỀ SỐ 1" (nội dung là đề HSK 2) bị xếp nhầm vào phòng HSK 3 -> chuyển về phòng HSK 2. Chạy 1 lần;
 * admin đã tự đổi phòng hoặc đổi tên đề thì giữ nguyên.
 */
async function fixMisplacedExam() {
  const key = 'exam-room-fix-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const exam = await db.find('mockExams', 'e0fe111a-13c6-4231-a3b2-bf9a31c83d0f');
  const moved = !!exam && exam.examLevel === 'hsk-3' && /^HSK\s*2\b/i.test(exam.title || '');
  if (moved) await db.update('mockExams', exam.id, { examLevel: 'hsk-2', room: 'hsk', hskLabel: 'HSK 2' });
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: ${moved ? 'chuyển đề HSK2 số 1 về phòng HSK 2' : 'không có gì để chuyển'}`);
}

/**
 * File "Luyện viết CNN 50 đề" bị đặt nhầm ở bài 1 khoá Tiếng Trung công sở -> chuyển sang bài mới trong khoá
 * "Đề thi viết CNN" (giữ nguyên file, bài làm dở và điểm của học viên). Chạy 1 lần; admin đã tự chuyển thì bỏ qua.
 */
async function moveCnnWriting() {
  const key = 'cnn-writing-move-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const oldLessonId = '6265eefb-ec32-4ab6-9d60-23159c7429ec';
  const page = await db.find('htmlPages', '042b09e4-ff5f-40e2-a33c-e5f2ba8d350e');
  const course = await db.find('levels', '7ffa258f-8d1e-4637-a6ee-dba5e1293434');
  const canMove = !!page && !!course && page.lessonId === oldLessonId;
  if (canMove) {
    const { hash, autofill } = require('./services/lessonSeoWriter');
    const title = 'Luyện viết CNN 50 đề';
    const siblings = await db.findWhere('lessons', (l) => l.levelId === course.id);
    // Lần khởi động trước dở dang: dùng lại bài đã tạo.
    const lesson = siblings.find((l) => l.title === title)
      || await db.insert('lessons', { levelId: course.id, order: siblings.length + 1, title, description: '', content: '', published: true });
    await db.update('htmlPages', page.id, { lessonId: lesson.id, title, order: 1 });
    for (const r of await db.findWhere('testResults', (x) => x.testId === page.id)) {
      await db.update('testResults', r.id, { lessonId: lesson.id, levelId: course.id });
    }
    // Giới thiệu bài cũ do máy viết theo file này nên không còn đúng; chữ admin tự viết thì giữ.
    const old = await db.find('lessons', oldLessonId);
    if (old?.autoSeo?.content && old.autoSeo.content === hash(old.content)) await db.update('lessons', old.id, { content: '' });
    autofill(lesson.id).catch((e) => console.error('[lesson-seo]', e.message));
    require('./services/lessonCover').autoCoverLater(lesson.id);
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: ${canMove ? 'chuyển file luyện viết CNN về đúng khoá' : 'không có gì để chuyển'}`);
}

/**
 * Tạo sẵn chỗ up sách bài tập cho HSK 4 2.0, HSK 4 và HSK 5 (chạy 1 lần), admin chỉ việc up file HTML.
 * Gắn thẳng workbookOf theo id khoá chính vì HSK 4 và HSK 4 2.0 cùng mã "HSK4". Khoá đã có sách bài tập
 * (kể cả đang ẩn) thì không tạo thêm; cấp độ trùng mã mà chưa gắn vào khoá nào thì gắn lại cho đúng.
 */
async function seedWorkbooks() {
  const key = 'workbooks-hsk45-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { workbookParentId } = require('./utils/workbooks');
  const done = [];
  for (const { parentId, code, name } of [
    { parentId: 'fb90a55e-6bbf-4f5f-879b-e8c2a5eaa1bd', code: 'HSK4-2.0-SBT', name: 'Sách bài tập HSK 4 2.0' },
    { parentId: '3264f47a-634f-49c6-9f11-639250880bad', code: 'HSK4-SBT', name: 'Sách bài tập HSK 4' },
    { parentId: '85d9e7d9-188c-4101-be41-0488800126a1', code: 'HSK5-SBT', name: 'Sách bài tập HSK 5' }
  ]) {
    const levels = await db.all('levels');
    const parent = levels.find((l) => l.id === parentId);
    if (!parent) { done.push(`${name}: không thấy khoá chính`); continue; }
    if (levels.some((l) => workbookParentId(l, levels) === parentId)) { done.push(`${name}: đã có`); continue; }
    const same = levels.find((l) => String(l.code || '').trim().toUpperCase() === code && !workbookParentId(l, levels));
    if (same) {
      await db.update('levels', same.id, { workbookOf: parentId });
      done.push(`${name}: gắn cấp độ có sẵn`);
      continue;
    }
    await db.insert('levels', {
      code, name, type: 'HSK', category: 'hsk_hskk', group: 'HSK 3.0', order: parent.order ?? 1, workbookOf: parentId,
      // Khoá chính đang khoá / mở thế nào thì sách bài tập theo như vậy.
      ...(Number.isInteger(parent.freeLessons) ? { freeLessons: parent.freeLessons } : {})
    });
    done.push(`${name}: tạo mới`);
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: ${done.join('; ')}`);
}

/** Tạo 4 mục sách Boyal trống (data/boyaCourses.js), admin chỉ việc up bài. Chạy 1 lần; xoá mục rồi thì không tạo lại. */
async function seedBoyaCourses() {
  const key = 'boya-courses-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  let added = 0;
  for (const course of require('./data/boyaCourses')) {
    if (await db.find('levels', course.id)) continue;
    await db.insert('levels', { ...course, type: 'BOYA', category: 'boya', group: '' });
    added += 1;
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: tạo ${added} mục sách Boyal`);
}

/** Tạo 1 mục sách trống cho nhóm "Tiếng Việt cho người nước ngoài", admin đổi tên và up bài. Chạy 1 lần. */
async function seedVietnameseCourse() {
  const key = 'vietnamese-course-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const id = 'b0ba4000-0000-4000-8000-000000000001';
  if (!(await db.find('levels', id))) {
    await db.insert('levels', {
      id, code: 'TV1', name: 'Tiếng Việt cơ bản', type: 'VIET', category: 'vietnamese', group: '', order: 201,
      description: 'Học tiếng Việt từ đầu dành cho người nước ngoài: phát âm, từ vựng và mẫu câu dùng hằng ngày.'
    });
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đã tạo mục sách tiếng Việt`);
}

/**
 * Chủ web chọn ghi tên sách là "Boyal" (tên in trên bìa là Boya): đổi các mục, bài học, bài viết, chuyên mục và ảnh bìa
 * đã có trên web. Đường dẫn bài viết giữ nguyên. Chạy 1 lần, sau khi các file bài học đã nạp xong.
 */
async function renameBoyal() {
  const key = 'boyal-rename-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const swap = (v) => (typeof v === 'string' ? v.replace(/\bBoya\b/g, 'Boyal').replace(/^BOYA-/, 'BOYAL-') : v);
  const patchOf = (row, names) => Object.fromEntries(names.filter((k) => swap(row[k]) !== row[k]).map((k) => [k, swap(row[k])]));
  const rename = async (table, row, names) => {
    const patch = patchOf(row, names);
    if (Object.keys(patch).length) await db.update(table, row.id, patch);
    return Object.keys(patch).length > 0;
  };
  const courseIds = new Set(require('./data/boyaCourses').map((c) => c.id));
  for (const c of await db.findWhere('levels', (l) => courseIds.has(l.id))) await rename('levels', c, ['code', 'name', 'description', 'seoTitle', 'seoDescription']);

  const covers = require('./services/lessonCover');
  for (const l of await db.findWhere('lessons', (x) => courseIds.has(x.levelId))) {
    for (const page of await db.findWhere('htmlPages', (p) => p.lessonId === l.id && p.fileKey)) {
      await rename('htmlPages', page, ['title']);
      await renameInHtml(page).catch((e) => console.error(`[migrate] ${key}: file của "${l.title}" lỗi:`, e.message));
    }
    if (await rename('lessons', l, ['title', 'description', 'content']) && covers.isAuto(l)) {
      await covers.autoCover(l.id).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
    }
  }

  const dir = path.join(__dirname, '..', 'seed-assets', 'posts');
  const seeds = ['2026-12-26-9', '2026-12-26-10'].flatMap((d) => require(`./data/dailyPosts/${d}`).posts);
  const bannerOf = {};
  for (const { slug, cover } of seeds) {
    const post = (await db.findWhere('posts', (p) => p.slug === slug))[0];
    if (!post || !(await rename('posts', post, ['title', 'seoTitle', 'description', 'focusKeyword', 'coverAlt', 'content', 'category']))) continue;
    const { url } = await storage.saveCover(fs.readFileSync(path.join(dir, cover)), cover, 'image/jpeg');
    await db.update('posts', post.id, { coverUrl: url });
    bannerOf[post.coverUrl] = url;
  }
  const doc = await db.find('settings', 'postCategories');
  if (doc && Array.isArray(doc.value)) {
    const value = doc.value.map((c) => ({ ...c, name: swap(c.name), description: swap(c.description), imageUrl: bannerOf[c.imageUrl] || c.imageUrl }));
    await db.update('settings', 'postCategories', { value: require('./routes/posts').cleanCategories(value) });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đã đổi tên sách thành Boyal`);
}

/** Đổi dòng "Boya Sơ cấp ..." hiện ở đầu file bài học HTML. */
async function renameInHtml(page) {
  const chunks = [];
  for await (const c of await storage.openHtmlPage(page.id, page.fileKey)) chunks.push(Buffer.from(c));
  const old = Buffer.concat(chunks).toString('utf8');
  const html = old.replace(/\bBoya (?=Sơ cấp|Trung cấp)/g, 'Boyal ');
  if (html === old) return;
  const tmp = path.join(require('os').tmpdir(), `boyal-${page.id}.html`);
  try {
    fs.writeFileSync(tmp, html);
    const { key } = await storage.saveHtmlPage(page.id, tmp, page.originalName);
    await db.update('htmlPages', page.id, { fileKey: key, size: Buffer.byteLength(html), version: (page.version || 0) + 1, fileUpdatedAt: new Date().toISOString() });
    if (key !== page.fileKey) await storage.deleteHtmlPage(page.id, page.fileKey).catch(() => {});
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/** Bộ đề vào 10 CNN, viết CNN và THPT: xem miễn phí 2 đề, còn lại cần mở khoá (utils/examSetLock.js). Chạy 1 lần; admin sửa số đề ở trang sửa bài. */
async function lockExamSets() {
  const key = 'exam-set-lock-v1';
  const { startedExams } = require('./utils/examSetLock');
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  for (const [id, freeExamIds] of [
    ['f93e09d7-f33a-4a30-98bb-d8c9a30b6adf', ['1', '2']],
    ['96cd2cc7-7c93-46aa-8427-324b03b0b095', ['d1', 'd2']],
    // Mã 1405 trùng câu với 1401 (chỉ đảo thứ tự) nên đề thứ 2 là mã 1426.
    ['4994f018-fd6e-44b7-88be-b88b213b7f5d', ['qg1401', 'qg1426']]
  ]) {
    if (!(await db.find('lessons', id))) continue;
    // Học viên đang làm dở đề nào thì đề đó vẫn mở cho người đó, không mất bài.
    const pages = new Set((await db.findWhere('htmlPages', (p) => p.lessonId === id)).map((p) => p.id));
    for (const st of await db.findWhere('htmlPageStates', (s) => pages.has(s.htmlPageId))) {
      const keptExams = startedExams(st.data);
      if (keptExams.length) await db.update('htmlPageStates', st.id, { keptExams });
    }
    await db.update('lessons', id, { freeExams: 2, freeExamIds });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/** Đề HSKK 6 (HSK 3.0) kèm phần học cách làm: data/hskk6Exam1.json + tranh, giọng đọc ở seed-assets/exams/hskk-6-de-1. Chạy 1 lần. */
async function seedHskk6Exam() {
  const key = 'hskk6-exam-1-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { cleanSections } = require('./routes/mockExams');
  const data = JSON.parse(JSON.stringify(require('./data/hskk6Exam1.json')));
  if (!(await db.find('mockExams', data.id))) {
    const dir = path.join(__dirname, '..', 'seed-assets', 'exams', data.id);
    const save = async (file, mime) => (await storage.saveMedia(fs.readFileSync(path.join(dir, file)), file, mime)).url;
    for (const q of data.sections.flatMap((s) => s.questions)) {
      if (q.image) q.imageUrl = await save(q.image, 'image/webp');
      if (q.audio) q.audioUrl = await save(q.audio, 'audio/mpeg');
    }
    await db.insert('mockExams', {
      ...data, sections: cleanSections(data.sections), room: 'hskk', hskLabel: 'HSKK 6', kind: 'questions', levelId: null,
      allowPractice: true, published: true, order: (await db.all('mockExams')).length + 1
    });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đã thêm đề HSKK 6`);
}

/**
 * Bộ 5 đề HSK 6 (HSK 3.0) như thi thật + 5 đề HSKK 6 tách từ phần nói của từng đề: data/hsk6Set/*.json,
 * file nghe và tranh ở seed-assets/exams/<id đề>. Phần "Học cách làm" của đề HSKK lấy lại từ đề HSKK 6 số 1.
 * Mỗi đề nạp 1 lần; đề admin đã xoá thì không nạp lại.
 */
async function seedHsk6Set() {
  const guides = require('./data/hskk6Exam1.json').sections.map((s) => s.guide);
  await seedExamFiles('hsk6Set', [1, 2, 3, 4, 5].flatMap((n) => [`hsk-6-de-${n}`, `hskk-6-de-${n + 1}`]), guides);
}

/** Bộ 10 đề HSK 3 + 10 đề HSK 4 (HSK 3.0) của Bắc Nhã Books, thi như thật: data/hsk34Set/*.json. */
async function seedHsk34Set() {
  await seedExamFiles('hsk34Set', [3, 4].flatMap((level) => Array.from({ length: 10 }, (_, i) => `hsk-${level}-de-${i + 1}`)));
}

async function seedExamFiles(folder, ids, guides = []) {
  const { cleanSections } = require('./routes/mockExams');
  const { hasRoom } = require('./services/pageVersions');
  for (const id of ids) {
    const key = `seed-exam-${id}-v1`;
    if ((await db.findWhere('migrations', (m) => m.key === key))[0]) continue;
    // Ổ đĩa máy chủ sắp đầy thì chưa nạp, lần khởi động sau thử lại.
    if (!hasRoom()) { console.error(`[migrate] ${key}: ổ đĩa còn dưới 1 GB, chưa nạp đề`); return; }
    if (!(await db.find('mockExams', id))) {
      const { stages, sections, ...exam } = JSON.parse(JSON.stringify(require(`./data/${folder}/${id}.json`)));
      const dir = path.join(__dirname, '..', 'seed-assets', 'exams', id);
      const save = async (file, mime) => (await storage.saveMedia(fs.readFileSync(path.join(dir, file)), file, mime)).url;
      for (const st of stages || []) {
        if (!st.audio) continue;
        st.audioUrl = await save(st.audio, 'audio/mpeg');
        delete st.audio;
        sections.filter((s) => s.skill === st.skill).forEach((s) => { s.audioUrl = st.audioUrl; });
      }
      for (const s of sections) {
        if (s.guideFrom !== undefined) s.guide = guides[s.guideFrom];
        for (const o of s.sharedOptions || []) {
          if (o.image) o.imageUrl = await save(o.image, 'image/webp');
        }
        for (const q of s.questions) {
          if (q.image) q.imageUrl = await save(q.image, 'image/webp');
          if (q.audio) q.audioUrl = await save(q.audio, 'audio/mpeg');
        }
      }
      const [skill, level] = exam.examLevel.split('-');
      await db.insert('mockExams', {
        ...exam, ...(stages ? { stages } : {}), sections: cleanSections(sections), room: skill, hskLabel: `${skill.toUpperCase()} ${level}`,
        kind: 'questions', levelId: null, allowPractice: true, published: true, order: (await db.all('mockExams')).length + 1
      });
    }
    await db.insert('migrations', { key, ranAt: new Date().toISOString() });
    console.log(`[migrate] ${key}: đã thêm "${id}"`);
  }
}

/**
 * Phần hướng dẫn của đề HSKK 6 nằm trong khoá HSKK Cao cấp, trang đề chỉ còn thi thử. Mỗi đề 1 bài học
 * (lesson.examId = id đề): Học cách làm + Luyện từng câu, nội dung vẫn lấy từ đề. Chạy 1 lần.
 */
async function seedHskk6Lessons() {
  const key = 'hskk6-lessons-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const course = (await db.findWhere('levels', (l) => l.code === 'HSKK-CC'))[0];
  if (!course) return;
  for (let n = 1; n <= 6; n += 1) {
    const examId = `hskk-6-de-${n}`;
    const id = `hskk-6-bai-${n}`;
    if (!(await db.find('mockExams', examId)) || (await db.find('lessons', id))) continue;
    await db.insert('lessons', {
      id, levelId: course.id, order: 100 + n, examId,
      title: n === 1 ? 'Hướng dẫn làm bài HSKK 6' : `Bài mẫu và luyện nói HSKK 6, đề số ${n}`,
      description: n === 1
        ? 'Cách làm 3 dạng bài nói HSKK 6: nghe thuật lại, nhìn tranh kể chuyện, trả lời câu hỏi. Có công thức, từ vựng và 12 bài mẫu.'
        : 'Bài mẫu có pinyin và tiếng Việt cho 5 câu nói trong đề, rồi tự ghi âm luyện từng câu.'
    });
  }
  const one = await db.find('mockExams', 'hskk-6-de-1');
  const old = '\nHọc cách làm trước, luyện từng câu, rồi thi thử như thật.';
  if (one && String(one.description).includes(old)) await db.update('mockExams', one.id, { description: one.description.replace(old, '') });
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đã đưa hướng dẫn HSKK 6 vào khoá ${course.name}`);
}

/**
 * HSK 4 bài 11 đến 20: đổi tên từ tên bài sách 2.0 / tên file sang tên bài sách 3.0, viết lại mô tả (data/hsk4Lessons.js).
 * Khoá chưa có bài 10 nên bài 11 đang mang số 10: đặt lại số theo tên bài, chừa trống số 10. Bài 4 sửa lại đúng tên trong sách.
 * Chạy 1 lần; bài admin đã tự đổi tên thì giữ nguyên. Id bài và file bên trong không đổi nên học viên không mất bài.
 */
async function renameHsk4Lessons() {
  const key = 'hsk4-3.0-titles-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { hash } = require('./services/lessonSeoWriter');
  const { lessonText } = require('./data/hsk4Kit');
  const covers = require('./services/lessonCover');
  const renamed = [];
  for (const l of require('./data/hsk4Lessons').lessons) {
    const lesson = await db.find('lessons', l.id);
    if (!lesson || lesson.title !== l.from) continue;
    const { title, description, content } = lessonText(l);
    // Mô tả, giới thiệu admin đã tự viết thì không còn khớp dấu autoSeo: giữ nguyên.
    const auto = lesson.autoSeo || {};
    const patch = { title, autoSeo: { title } };
    if (lesson.order === l.n - 1) patch.order = l.n;
    for (const [k, text] of Object.entries({ description, content })) {
      if (lesson[k] && auto[k] !== hash(lesson[k])) continue;
      patch[k] = text;
      patch.autoSeo[k] = hash(text);
    }
    await db.update('lessons', l.id, patch);
    const page = await db.find('htmlPages', l.page);
    if (page && page.title === l.pageFrom) await db.update('htmlPages', l.page, { title });
    if (covers.isAuto(lesson)) await covers.autoCover(l.id).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
    renamed.push(l.n);
  }
  const { id: bai4, wrong, right } = require('./data/hsk4Lessons').bai4;
  const four = await db.find('lessons', bai4);
  if (four && String(four.title).includes(wrong)) {
    const patch = Object.fromEntries(['title', 'description', 'content'].filter((k) => four[k]).map((k) => [k, four[k].replaceAll(wrong, right)]));
    const auto = { ...four.autoSeo };
    if (auto.title) auto.title = auto.title.replaceAll(wrong, right);
    for (const k of ['description', 'content']) if (auto[k] && auto[k] === hash(four[k])) auto[k] = hash(patch[k]);
    await db.update('lessons', bai4, { ...patch, autoSeo: auto });
    if (covers.isAuto(four)) await covers.autoCover(bai4).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
    renamed.push(4);
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: đã đổi tên bài ${renamed.join(', ')}`);
}

/** Tên bị đọc nhầm UTF-8 thành latin1 lúc tải file lên ("Ngá»¯ phÃ¡p"): trả lại tên đúng. Tên đang đúng trả về null. */
function ungarble(name) {
  if (typeof name !== 'string' || !/[\u0080-\u00ff]/.test(name) || /[^\u0000-\u00ff]/.test(name)) return null;
  const fixed = Buffer.from(name, 'latin1').toString('utf8');
  return fixed.includes('\ufffd') ? null : fixed;
}

/** Sửa tên các file HTML đã tải lên bị lỗi chữ, và số dạng bài ghi trong giới thiệu bài 的 地 得. Chạy 1 lần. */
async function fixGarbledTitles() {
  const key = 'html-page-titles-utf8-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  for (const p of await db.findWhere('htmlPages', (x) => ungarble(x.title) !== null || ungarble(x.originalName) !== null)) {
    await db.update('htmlPages', p.id, { title: ungarble(p.title) || p.title, originalName: ungarble(p.originalName) || p.originalName });
    console.log(`[migrate] ${key}: ${p.id} -> ${ungarble(p.title) || p.title}`);
  }
  const lesson = await db.find('lessons', '3fc05412-5620-459a-b123-210df45ab57f');
  if (lesson && String(lesson.content).includes('8 dạng luyện tập')) {
    const { hash } = require('./services/lessonSeoWriter');
    const content = lesson.content.replace('8 dạng luyện tập', '14 dạng luyện tập');
    const auto = lesson.autoSeo || {};
    await db.update('lessons', lesson.id, { content, ...(auto.content === hash(lesson.content) ? { autoSeo: { ...auto, content: hash(content) } } : {}) });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/** Bài 的 地 得: luyện tập rút còn 4 phần, dịch 20 câu, sửa lại lời giới thiệu cho khớp. */
async function updateDeLessonIntro() {
  const key = 'lesson-de-4-phan-luyen-tap-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const lesson = await db.find('lessons', '3fc05412-5620-459a-b123-210df45ab57f');
  const before = '14 dạng luyện tập và 15 câu dịch';
  if (lesson && String(lesson.content).includes(before)) {
    const { hash } = require('./services/lessonSeoWriter');
    const content = lesson.content.replace(before, '4 phần luyện tập và 20 câu dịch');
    const auto = lesson.autoSeo || {};
    await db.update('lessons', lesson.id, { content, ...(auto.content === hash(lesson.content) ? { autoSeo: { ...auto, content: hash(content) } } : {}) });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

/**
 * Xếp lại đề mục Ngữ pháp HSK 2 theo thứ tự 15 bài giáo trình, gom các điểm gần nhau (data/grammarHsk2.js). Chạy 1 lần.
 * Bài đã có file giữ nguyên file, bài làm và mô tả; đề mục thừa chỉ xoá khi chưa có file nào; đề mục admin tự thêm
 * hoặc đã đổi tên thì giữ, xếp xuống cuối.
 */
async function reorderGrammarHsk2() {
  const { key, points, drop } = require('./data/grammarHsk2');
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const folder = (await db.findWhere('levels', (l) => l.grammarLevel === 2))[0];
  if (!folder) return;
  const lessons = await db.findWhere('lessons', (l) => l.levelId === folder.id);
  const withPage = new Set((await db.all('htmlPages')).map((p) => p.lessonId));
  const covers = require('./services/lessonCover');
  const used = new Set();
  let order = 0;
  for (const { from, title, units, ...grammar } of points) {
    const lesson = lessons.find((l) => from && (l.id === from || l.title === from)) || (title && lessons.find((l) => l.title === title));
    if (!lesson && !title) continue;
    order += 1;
    const info = { ...((lesson && lesson.grammar) || {}), ...grammar, ...(units ? { units } : {}) };
    const name = title || lesson.title;
    const empty = !lesson || !withPage.has(lesson.id);
    const patch = { order, title: name, grammar: info };
    if (empty && info.example) patch.description = `${name} - ngữ pháp HSK 2. ${info.use}. Ví dụ: ${info.example} ${info.meaning}`;
    if (!lesson) {
      used.add((await db.insert('lessons', { levelId: folder.id, published: true, ...patch })).id);
      continue;
    }
    used.add(lesson.id);
    if (lesson.autoSeo && lesson.autoSeo.title) patch.autoSeo = { ...lesson.autoSeo, title: name };
    await db.update('lessons', lesson.id, patch);
    if (name !== lesson.title && covers.isAuto(lesson)) await covers.autoCover(lesson.id).catch((e) => console.error(`[migrate] ${key}: vẽ lại ảnh bìa lỗi:`, e.message));
  }
  let gone = 0;
  for (const l of lessons.filter((x) => !used.has(x.id)).sort((a, b) => (a.order || 0) - (b.order || 0))) {
    if (drop.includes(l.title) && !withPage.has(l.id)) { await db.remove('lessons', l.id); gone += 1; } else { order += 1; await db.update('lessons', l.id, { order }); }
  }
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
  console.log(`[migrate] ${key}: còn ${order} đề mục, bỏ ${gone} đề mục trống`);
}

module.exports = { relogoLevelCovers, reorderGrammarHsk2, updateDeLessonIntro, fixGarbledTitles, renameHsk4Lessons, seedHskk6Lessons, seedHskk6Exam, seedHsk6Set, seedHsk34Set, lockExamSets, rewriteExamPrep, renameBoyal, seedBoyaCourses, seedVietnameseCourse, seedWorkbooks, shrinkLevelCovers, moveCnnWriting, fixMisplacedExam, redrawLessonCovers, fillLessonCovers, seedGrammarFolders, refreshLessonSeo, fillLessonSeo, runMigrations, applyDefaultCovers, seedStarterPosts, seedTutoringPosts, seedTutoringAreaPosts, seedDailyPosts, applyPostEdits, renameDeLesson, retitleExamLessons };
