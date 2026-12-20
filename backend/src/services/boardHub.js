const crypto = require('crypto');
const db = require('../db');

/**
 * Bảng trắng dùng chung của phòng học online.
 *
 * - Trạng thái mỗi phòng (các trang, nét vẽ, chữ gõ, kiểu nền, có cho học viên viết không) giữ trong
 *   bộ nhớ để vẽ nhanh, và lưu xuống DB (collection boardStates) sau mỗi 2 giây có thay đổi, nên máy
 *   chủ khởi động lại vẫn còn.
 * - Người trong phòng nhận thay đổi theo thời gian thực qua Server-Sent Events (1 kết nối HTTP mở
 *   sẵn); gửi nét vẽ lên bằng POST gom theo lô. Không cần thư viện hay dịch vụ ngoài.
 * - Toạ độ lưu dạng số nguyên 0..10000 (ngang) và 0..6250 (dọc - khổ 16:10), nên màn hình to nhỏ
 *   nào cũng thấy đúng vị trí.
 */

const W = 10000;
const H = 6250;
const MAX_PAGES = 40;
const MAX_ITEMS_PER_PAGE = 3000;
const MAX_POINTS = 4000;
const SAVE_DELAY = 2000;
const COLORS = ['#111827', '#DC2626', '#2563EB', '#16A34A', '#EA580C', '#7C3AED', '#FFFFFF'];
const BGS = ['tian', 'grid', 'blank'];

const rooms = new Map(); // roomId -> { state, clients:Set, saveTimer }

const newPage = () => ({ id: crypto.randomUUID(), items: [] });
const defaultState = () => ({ pages: [newPage()], page: 0, bg: 'tian', allowStudents: true, doc: null, rev: 0 });

async function room(roomId) {
  let r = rooms.get(roomId);
  if (r) return r;
  const saved = await db.find('boardStates', roomId);
  r = { state: saved && Array.isArray(saved.pages) && saved.pages.length ? {
    pages: saved.pages, page: Math.min(saved.page || 0, saved.pages.length - 1), bg: BGS.includes(saved.bg) ? saved.bg : 'tian',
    allowStudents: saved.allowStudents !== false, doc: saved.doc || null, rev: saved.rev || 0
  } : defaultState(), clients: new Set(), saveTimer: null };
  // Lần đọc DB có thể chạy song song: dùng bản đã có nếu ai đó vừa tạo trước.
  if (rooms.get(roomId)) return rooms.get(roomId);
  rooms.set(roomId, r);
  return r;
}

function scheduleSave(roomId, r) {
  if (r.saveTimer) return;
  r.saveTimer = setTimeout(async () => {
    r.saveTimer = null;
    const { pages, page, bg, allowStudents, doc, rev } = r.state;
    try {
      if (await db.find('boardStates', roomId)) await db.update('boardStates', roomId, { pages, page, bg, allowStudents, doc, rev });
      else await db.insert('boardStates', { id: roomId, pages, page, bg, allowStudents, doc, rev });
    } catch (e) {
      console.error('[board] lưu bảng trắng thất bại', e.message);
    }
  }, SAVE_DELAY);
}

function send(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function presence(r) {
  const seen = new Map();
  r.clients.forEach((c) => { if (!seen.has(c.userId)) seen.set(c.userId, { id: c.userId, name: c.name, teacher: c.teacher }); });
  return [...seen.values()];
}

function broadcast(r, event, data, exceptCid) {
  r.clients.forEach((c) => { if (c.cid !== exceptCid) send(c.res, event, data); });
}

const int = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
const cleanPts = (pts) => (Array.isArray(pts) ? pts : []).slice(0, MAX_POINTS)
  .filter((p) => Array.isArray(p) && p.length >= 2).map((p) => [int(p[0], W), int(p[1], H)]);
const cleanId = (v) => String(v || '').replace(/[^\w-]/g, '').slice(0, 40);

/** Mở luồng nhận thay đổi cho 1 người. Trả về hàm đóng. */
async function join(roomId, res, who) {
  const r = await room(roomId);
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.write('retry: 3000\n\n');
  const client = { res, ...who };
  r.clients.add(client);
  send(res, 'state', publicState(r.state));
  broadcast(r, 'presence', presence(r));
  const ping = setInterval(() => res.write(': ping\n\n'), 20000);
  return () => {
    clearInterval(ping);
    r.clients.delete(client);
    broadcast(r, 'presence', presence(r));
  };
}

const publicState = (s) => ({ pages: s.pages, page: s.page, bg: s.bg, allowStudents: s.allowStudents, doc: s.doc || null, rev: s.rev });

async function snapshot(roomId) {
  const r = await room(roomId);
  return { ...publicState(r.state), online: presence(r) };
}

/**
 * Áp các thao tác 1 người gửi lên. who = { userId, name, cid, teacher }.
 * Học viên chỉ được vẽ/gõ chữ/hoàn tác nét của mình, và chỉ khi giáo viên đang cho phép viết.
 */
async function applyOps(roomId, ops, who) {
  const r = await room(roomId);
  const s = r.state;
  const out = [];
  if (!who.teacher && !s.allowStudents) return { ok: false, error: 'Giáo viên đang khoá bảng, chỉ cô được viết' };

  for (const op of (Array.isArray(ops) ? ops : []).slice(0, 200)) {
    const page = s.pages[s.page];
    switch (op && op.t) {
      case 's': { // nét vẽ: tạo mới hoặc nối thêm điểm vào nét đang vẽ
        const id = cleanId(op.id);
        if (!id) break;
        let item = page.items.find((x) => x.id === id);
        const pts = cleanPts(op.p);
        if (item) {
          if (item.by !== who.userId || item.k !== 's') break;
          const left = MAX_POINTS - item.p.length;
          if (left <= 0) break;
          item.p.push(...pts.slice(0, left));
        } else {
          if (page.items.length >= MAX_ITEMS_PER_PAGE) break;
          item = { id, k: 's', by: who.userId, c: COLORS.includes(op.c) ? op.c : COLORS[0], w: Math.max(4, Math.min(400, int(op.w, 400))), e: !!op.e, p: [...pts] };
          page.items.push(item);
        }
        out.push({ t: 's', pg: s.page, id, by: who.userId, c: item.c, w: item.w, e: item.e, p: pts });
        break;
      }
      case 'x': { // chữ gõ
        const text = String(op.s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
        if (!text || page.items.length >= MAX_ITEMS_PER_PAGE) break;
        const item = { id: cleanId(op.id) || crypto.randomUUID(), k: 'x', by: who.userId, c: COLORS.includes(op.c) ? op.c : COLORS[0], z: Math.max(80, Math.min(2000, int(op.z, 2000))), x: int(op.x, W), y: int(op.y, H), s: text };
        page.items.push(item);
        out.push({ t: 'x', pg: s.page, ...item });
        break;
      }
      case 'undo': { // xoá nét/chữ gần nhất của chính mình trên trang đang mở
        for (let i = page.items.length - 1; i >= 0; i -= 1) {
          if (page.items[i].by === who.userId) {
            out.push({ t: 'del', pg: s.page, id: page.items[i].id });
            page.items.splice(i, 1);
            break;
          }
        }
        break;
      }
      default: {
        if (!who.teacher) break;
        if (op.t === 'clear') { page.items = []; out.push({ t: 'clear', pg: s.page }); }
        else if (op.t === 'page') { s.page = Math.max(0, Math.min(s.pages.length - 1, int(op.n, MAX_PAGES))); out.push({ t: 'page', n: s.page }); }
        else if (op.t === 'addPage' && s.pages.length < MAX_PAGES) {
          s.pages.splice(s.page + 1, 0, newPage()); s.page += 1;
          out.push({ t: 'pages', pages: s.pages.map((p) => p.id), page: s.page });
        } else if (op.t === 'delPage' && s.pages.length > 1) {
          s.pages.splice(s.page, 1); s.page = Math.min(s.page, s.pages.length - 1);
          out.push({ t: 'reload' });
        } else if (op.t === 'bg' && BGS.includes(op.v)) { s.bg = op.v; out.push({ t: 'bg', v: s.bg }); }
        else if (op.t === 'allow') { s.allowStudents = !!op.v; out.push({ t: 'allow', v: s.allowStudents }); }
        // Cô mở 1 file bài học HTML của phòng cho cả lớp cùng xem (null = quay về bảng trắng).
        else if (op.t === 'doc') { s.doc = op.v ? cleanId(op.v) : null; out.push({ t: 'doc', v: s.doc }); }
      }
    }
  }
  if (out.length) {
    s.rev += 1;
    // 'reload' (xoá trang) -> gửi lại toàn bộ trạng thái cho mọi người.
    if (out.some((o) => o.t === 'reload')) broadcast(r, 'state', publicState(s));
    else broadcast(r, 'ops', { ops: out, by: who.userId }, who.cid);
    scheduleSave(roomId, r);
  }
  return { ok: true, applied: out.length, rev: s.rev };
}

function onlineCount(roomId) {
  const r = rooms.get(roomId);
  return r ? presence(r).length : 0;
}

/** Xoá phòng: đóng các kết nối và bỏ trạng thái. */
async function drop(roomId) {
  const r = rooms.get(roomId);
  if (r) {
    r.clients.forEach((c) => { try { c.res.end(); } catch (e) { /* đã đóng */ } });
    clearTimeout(r.saveTimer);
    rooms.delete(roomId);
  }
  if (await db.find('boardStates', roomId)) await db.remove('boardStates', roomId);
}

module.exports = { join, applyOps, snapshot, onlineCount, drop, W, H, COLORS };
