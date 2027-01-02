const express = require('express');
const fs = require('fs');
const { Readable, pipeline } = require('stream');
const path = require('path');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth, optionalAuth, requireRole, JWT_SECRET } = require('../middleware/auth');
const { sourceFileUpload } = require('../middleware/upload');
const storage = require('../storage');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const { streamHtml, bridgeScript } = require('../utils/resultCapture');
const { framedOnly } = require('../utils/copyGuard');
const frameState = require('../services/frameState');
const pageVersions = require('../services/pageVersions');
const { limitOf, lockExamSet } = require('../utils/examSetLock');
const { exposeState } = require('../utils/exposeState');
const { hsk3Head } = require('../utils/hsk3Form');
const { dropsVideo, deckOnly } = require('../utils/dropVideo');
const { grammarTail } = require('../utils/grammarLayout');
const seoWriter = require('../services/lessonSeoWriter');
const { autoCoverLater } = require('../services/lessonCover');

const router = express.Router();
const staffOnly = requireRole('admin', 'teacher');

const isHtmlFile = (file) => ['.html', '.htm'].includes(path.extname(file.originalname || '').toLowerCase());

/** Học viên chỉ thấy metadata; tên file gốc/key lưu trữ chỉ dành cho staff. */
function present(page, user) {
  const base = {
    id: page.id, lessonId: page.lessonId || null, roomId: page.roomId || null, title: page.title, order: page.order ?? 0,
    published: page.published !== false, hasFile: !!page.fileKey, version: page.version || 0,
    updatedAt: page.fileUpdatedAt || page.updatedAt || page.createdAt
  };
  if (!access.isStaff(user)) return base;
  return { ...base, originalName: page.originalName || null, size: page.size || 0 };
}

/**
 * File HTML thuộc 1 bài học (lessonId) hoặc 1 phòng học online (roomId - tài liệu cô mở trong giờ học).
 * Quyền xem đi theo bài học / phòng học đó.
 */
async function canAccessPage(user, page) {
  if (page.roomId) return access.canEnterRoom(user, await db.find('onlineRooms', page.roomId));
  return access.canAccessLesson(user, page.lessonId);
}
/** Sửa/xoá/tải lên file của phòng học: admin hoặc giáo viên phụ trách phòng đó. */
async function canManageRoom(user, roomId) {
  if (user.role === 'admin') return true;
  const room = await db.find('onlineRooms', roomId);
  return !!room && (room.teacherIds || []).includes(user.id);
}
async function canManagePage(user, page) {
  return page.roomId ? canManageRoom(user, page.roomId) : true;
}
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt));

const storeFile = (page, file) => pageVersions.replaceFile('htmlPages', page, file, file.originalname);

// Danh sách trang HTML của 1 bài học. Học viên: chỉ bài thuộc khoá đã được cấp quyền, chỉ trang đã xuất bản.
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const lessonId = req.query.lessonId ? String(req.query.lessonId) : '';
  const roomId = req.query.roomId ? String(req.query.roomId) : '';
  if (!lessonId && !roomId) return res.status(400).json({ error: 'Thiếu lessonId' });
  if (!(await canAccessPage(req.user, roomId ? { roomId } : { lessonId }))) return access.deny(res);
  let items = await db.findWhere('htmlPages', (p) => (roomId ? p.roomId === roomId : p.lessonId === lessonId));
  if (!access.isStaff(req.user)) items = items.filter((p) => p.published !== false && p.fileKey);
  res.json(items.sort(byOrder).map((p) => present(p, req.user)));
}));

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const page = await db.find('htmlPages', req.params.id);
  if (!page || (!access.isStaff(req.user) && page.published === false)) return res.status(404).json({ error: 'Không tìm thấy bài học HTML' });
  if (!(await canAccessPage(req.user, page))) return access.deny(res);
  res.json(present(page, req.user));
}));

// Tạo mới: multipart gồm lessonId, title, order và file .html (bắt buộc).
router.post('/', requireAuth, staffOnly, sourceFileUpload.single('file'), asyncHandler(async (req, res) => {
  const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
  const { lessonId, roomId, title } = req.body;
  if (roomId) {
    if (!(await db.find('onlineRooms', roomId))) { cleanup(); return res.status(400).json({ error: 'Phòng học không hợp lệ' }); }
    if (!(await canManageRoom(req.user, roomId))) { cleanup(); return res.status(403).json({ error: 'Bạn chỉ thêm file vào phòng mình phụ trách' }); }
  } else if (!lessonId || !(await db.find('lessons', lessonId))) { cleanup(); return res.status(400).json({ error: 'Bài học không hợp lệ' }); }
  if (!req.file) return res.status(400).json({ error: 'Vui lòng chọn file HTML' });
  if (!isHtmlFile(req.file)) { cleanup(); return res.status(400).json({ error: 'Chỉ nhận file .html hoặc .htm' }); }
  try {
    const siblings = await db.findWhere('htmlPages', (p) => (roomId ? p.roomId === roomId : p.lessonId === lessonId));
    const order = req.body.order !== undefined && req.body.order !== '' ? Number(req.body.order) : siblings.length + 1;
    const page = await db.insert('htmlPages', {
      ...(roomId ? { roomId } : { lessonId }),
      title: (title || '').trim() || path.basename(req.file.originalname, path.extname(req.file.originalname)),
      order, published: req.body.published !== 'false', version: 0
    });
    const updated = await storeFile(page, req.file);
    await db.logActivity(req.user.id, 'upload_html_page', { htmlPageId: page.id, name: req.file.originalname });
    res.status(201).json(present(updated, req.user));
    // Bài chưa có mô tả thì viết sẵn từ nội dung file vừa tải; chạy sau khi đã trả lời nên không làm chậm.
    if (lessonId && !roomId) {
      seoWriter.autofill(lessonId).catch((e) => console.error('[lesson-seo]', e.message));
      autoCoverLater(lessonId);
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải file HTML lên thất bại' });
  } finally {
    cleanup();
  }
}));

// Thay file HTML (giữ nguyên tiêu đề/thứ tự, học viên thấy ngay bản mới, ai đang làm dở thì làm nốt bản cũ).
router.post('/:id/file', requireAuth, staffOnly, sourceFileUpload.single('file'), asyncHandler(async (req, res) => {
  const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
  const page = await db.find('htmlPages', req.params.id);
  if (!page) { cleanup(); return res.status(404).json({ error: 'Không tìm thấy bài học HTML' }); }
  if (!(await canManagePage(req.user, page))) { cleanup(); return res.status(403).json({ error: 'Bạn chỉ sửa file của phòng mình phụ trách' }); }
  if (!req.file) return res.status(400).json({ error: 'Vui lòng chọn file HTML' });
  if (!isHtmlFile(req.file)) { cleanup(); return res.status(400).json({ error: 'Chỉ nhận file .html hoặc .htm' }); }
  try {
    const updated = await storeFile(page, req.file);
    await db.logActivity(req.user.id, 'replace_html_page', { htmlPageId: page.id, name: req.file.originalname });
    res.json(present(updated, req.user));
    if (page.lessonId) autoCoverLater(page.lessonId);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Thay file HTML thất bại' });
  } finally {
    cleanup();
  }
}));

// Sửa tiêu đề / thứ tự / ẩn-hiện.
router.put('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const page = await db.find('htmlPages', req.params.id);
  if (!page) return res.status(404).json({ error: 'Không tìm thấy bài học HTML' });
  if (!(await canManagePage(req.user, page))) return res.status(403).json({ error: 'Bạn chỉ sửa file của phòng mình phụ trách' });
  const patch = {};
  if (typeof req.body.title === 'string' && req.body.title.trim()) patch.title = req.body.title.trim();
  if (req.body.order !== undefined && req.body.order !== null && req.body.order !== '') patch.order = Number(req.body.order) || 0;
  if (typeof req.body.published === 'boolean') patch.published = req.body.published;
  res.json(present(await db.update('htmlPages', page.id, patch), req.user));
}));

router.delete('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const page = await db.find('htmlPages', req.params.id);
  if (!page) return res.status(404).json({ error: 'Không tìm thấy bài học HTML' });
  if (!(await canManagePage(req.user, page))) return res.status(403).json({ error: 'Bạn chỉ xoá file của phòng mình phụ trách' });
  await storage.deleteHtmlPage(page.id).catch((e) => console.error('Xoá thư mục HTML lỗi:', e.message));
  await db.remove('htmlPages', page.id);
  for (const st of await db.findWhere('htmlPageStates', (x) => x.htmlPageId === page.id)) await db.remove('htmlPageStates', st.id);
  await db.logActivity(req.user.id, 'delete_html_page', { htmlPageId: page.id, title: page.title });
  res.json({ success: true });
}));

// Token ngắn hạn để nhúng trang vào iframe (iframe không gửi được header Authorization).
// Khách học thử nhận token "guest" - lúc xem vẫn kiểm tra lại bài còn miễn phí.
router.get('/:id/token', optionalAuth, asyncHandler(async (req, res) => {
  const page = await db.find('htmlPages', req.params.id);
  if (!page || !page.fileKey || (!access.isStaff(req.user) && page.published === false)) {
    return res.status(404).json({ error: 'Bài học chưa có nội dung' });
  }
  if (!(await canAccessPage(req.user, page))) return access.deny(res);
  if (page.lessonId) await access.markLessonLearning(req.user, page.lessonId);
  const claims = req.user ? { sub: req.user.id, jti: req.jti } : { guest: true };
  const token = jwt.sign({ ...claims, htmlPageId: page.id }, JWT_SECRET, { expiresIn: '5m' });
  res.json({ token, version: page.version });
}));

/** Bộ đề đang khoá với người này: số đề xem miễn phí; null = xem được cả bộ (nhân viên, học viên đã được mở khoá). */
async function examSetLimit(user, page) {
  if (!page.lessonId || access.isStaff(user)) return null;
  const lesson = await db.find('lessons', page.lessonId);
  const limit = limitOf(lesson);
  if (limit === null || (await access.isEnrolledIn(user, lesson.levelId))) return null;
  return { limit, ids: lesson.freeExamIds, kept: user ? await frameState.keptExams(user.id, page.id) : [] };
}

async function readAll(stream) {
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks).toString('utf8');
}

router.get('/:id/view', framedOnly, asyncHandler(async (req, res) => {
  let payload;
  try {
    payload = jwt.verify(String(req.query.token || ''), JWT_SECRET);
  } catch (e) {
    return res.status(401).send('Liên kết đã hết hạn, vui lòng tải lại trang.');
  }
  if (payload.htmlPageId !== req.params.id) return res.status(403).send('Liên kết không hợp lệ.');
  const user = payload.guest ? null : await db.find('users', payload.sub);
  if (!payload.guest && (!user || !(user.activeSessions || []).some((s) => s.jti === payload.jti))) {
    return res.status(401).send('Phiên đăng nhập không còn hiệu lực.');
  }
  const page = await db.find('htmlPages', req.params.id);
  if (!page || !page.fileKey) return res.status(404).send('Không tìm thấy bài học.');
  // Kiểm tra lại quyền tại thời điểm xem (token có thể còn hạn sau khi quyền bị thu hồi).
  if (!(await canAccessPage(user, page))) return res.status(403).send('Bạn chưa được cấp quyền truy cập khoá học này.');

  if (user) await db.logActivity(user.id, 'view_html_page', { htmlPageId: page.id });
  // File HTML tự chứa cần chạy script/style nội tuyến của chính nó: bỏ CSP mặc định của helmet,
  // chỉ giới hạn trang nào được nhúng nó vào iframe.
  const frontend = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
  res.removeHeader('X-Frame-Options');
  res.set('Content-Security-Policy', `frame-ancestors 'self' ${frontend.length ? frontend.join(' ') : '*'}`);
  // Nối script nhận điểm (như bài kiểm tra) để điểm bài làm trong file được ghi vào "Kết quả cuối bài".
  const file = await pageVersions.open(page, user, req.query);
  if (!file) return res.status(404).send('File không tồn tại.');
  // Học viên đã đăng nhập: chèn kho lưu dữ liệu của chính họ vào đầu file để tiến độ/điểm file tự ghi không mất.
  let head = '';
  if (user) {
    head = bridgeScript(await frameState.load(user.id, page.id));
  }
  const locked = await examSetLimit(user, page);
  if (locked) {
    const set = lockExamSet(await readAll(file.stream), locked);
    // Không nhận ra khuôn file thì không gửi, để đề khoá không lọt ra ngoài.
    if (!set) {
      console.error(`[exam-set] Không khoá được từng đề trong file ${page.id}: khuôn file lạ.`);
      return res.status(403).send('Bộ đề này cần mở khoá. Vui lòng liên hệ Zalo 0971782882.');
    }
    return streamHtml(res, exposeState(Readable.from([Buffer.from(set.html, 'utf8')]), page), head + file.head + set.head);
  }
  // Mã riêng cho mục "Bài giảng": giáo viên có thể mở bài từ sáng, chiều mới nhập mật khẩu.
  const deckUrl = `deck?t=${jwt.sign({ deckOf: page.id, v: file.version }, JWT_SECRET, { expiresIn: '24h' })}`;
  return streamHtml(res, exposeState(file.stream, page, file.version, deckUrl), head + hsk3Head(page, file.version) + file.head, { tail: await grammarTail(page, file.version) });
}));

// Mục "Bài giảng" của bài đã tách phần này ra (dropVideo.js). Nội dung gửi đi vẫn mã hoá, file tự giải mã bằng mật khẩu.
router.get('/:id/deck', asyncHandler(async (req, res) => {
  let claims;
  try {
    claims = jwt.verify(String(req.query.t || ''), JWT_SECRET);
  } catch (e) {
    return res.status(401).send('Liên kết đã hết hạn, vui lòng tải lại trang.');
  }
  const page = await db.find('htmlPages', req.params.id);
  if (!page || !page.fileKey || claims.deckOf !== page.id || !dropsVideo(page, claims.v)) return res.status(404).send('Không tìm thấy bài giảng.');
  const file = await pageVersions.open(page, null, { ban: claims.v });
  if (!file) return res.status(404).send('Không tìm thấy bài giảng.');
  if (file.version !== claims.v) { file.stream.destroy(); return res.status(404).send('Bài học đã có bản mới, vui lòng tải lại trang.'); }
  // Khung bài học có thể không mang tên miền nào (sandbox) nên trình duyệt coi đây là tải từ trang khác.
  res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, private', 'Access-Control-Allow-Origin': '*' });
  return pipeline(file.stream, deckOnly(), res, () => {});
}));

// Lưu dữ liệu file bài học tự ghi (gửi từ trang xem bài học, xem HtmlLesson.jsx).
router.put('/:id/state', requireAuth, asyncHandler(async (req, res) => {
  const page = await db.find('htmlPages', req.params.id);
  if (!page) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  if (!(await canAccessPage(req.user, page))) return access.deny(res);
  const { status, ...body } = await frameState.save(req.user.id, page.id, req.body && req.body.data);
  res.status(status).json(body);
}));

module.exports = router;
