/**
 * Email tự động cho học viên:
 *  1) BÁO ĐIỂM: làm xong bài (bài học HTML, bài kiểm tra, đề thi) -> mail điểm. Các bài làm liền nhau
 *     trong 1 lượt học được gom vào 1 mail (chờ SCORE_QUIET_MS không có kết quả mới rồi mới gửi).
 *  2) NHẮC HỌC (chỉ học viên đăng ký khoá mất phí): 3 ngày chưa vào học -> 1 mail ngắn, vui kèm nút học tiếp; vẫn chưa vào thì
 *     3 ngày sau nhắc lại, tối đa 5 lần mỗi đợt nghỉ. Học lại thì đếm lại từ đầu.
 * Mỗi mail có link tắt nhận (theo từng loại). Chạy trong tiến trình backend (start() ở server.js);
 * trạng thái "đã gửi" lưu trong DB nên khởi động lại server không gửi trùng.
 *
 * Biến môi trường (tuỳ chọn):
 *   STUDY_REMINDER=0         tắt mail nhắc học
 *   STUDY_REMINDER_HOUR=19   giờ gửi, giờ Việt Nam (mặc định 19h)
 *   STUDY_REMINDER_MAX=200   số mail nhắc học tối đa mỗi ngày (Brevo miễn phí 300 mail/ngày, chừa chỗ
 *                            cho mail quên mật khẩu và báo điểm)
 *   SCORE_EMAIL=0            tắt mail báo điểm
 */
const jwt = require('jsonwebtoken');
const db = require('../db');
const mailer = require('./mailer');
const access = require('../utils/access');
const { JWT_SECRET } = require('../middleware/auth');

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const SCORE_QUIET_MS = 3 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const KINDS = { scores: 'báo điểm sau khi làm bài', weekly: 'nhắc học' }; // giữ khoá 'weekly' để ai đã tắt mail nhắc trước đây vẫn được giữ nguyên

const enabled = () => mailer.isConfigured() || process.env.MAIL_DEV_LOG === '1';
const scoreEmailOn = () => process.env.SCORE_EMAIL !== '0';
const reminderOn = () => process.env.STUDY_REMINDER !== '0';
const reminderHour = () => { const n = parseInt(process.env.STUDY_REMINDER_HOUR, 10); return n >= 0 && n <= 23 ? n : 19; };
const reminderDailyMax = () => { const n = parseInt(process.env.STUDY_REMINDER_MAX, 10); return n > 0 ? n : 200; };
const REMIND_EVERY_DAYS = 3;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = () => ((process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean)[0] || 'https://hsk360.com.vn').replace(/\/$/, '');
const firstName = (user) => String(user.name || '').trim().split(/\s+/).pop() || 'bạn';
const vnDate = (t) => new Date(new Date(t).getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

/** Học viên có muốn nhận loại mail này không (mặc định có). */
const wants = (user, kind) => !(user.emailPrefs && user.emailPrefs[kind] === false);
const canMail = (user) => !!user && user.role === 'student' && user.status !== 'locked' && user.status !== 'pending' && access.isValidEmail(user.email || '');

function unsubscribeUrl(user, kind) {
  const token = jwt.sign({ emailPrefs: kind, sub: user.id }, JWT_SECRET, { expiresIn: '365d' });
  return `${site()}/huy-nhan-email?token=${encodeURIComponent(token)}`;
}

/** Khung mail chung: logo chữ, nội dung, chân trang có link tắt nhận. */
function layout(user, kind, inner) {
  return `<div style="background:#fff7ed;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #fde2c4">
    <div style="background:#b91c1c;color:#fff;padding:16px 24px;font-size:20px;font-weight:bold;letter-spacing:.5px">HSK 360 <span style="font-weight:normal;font-size:14px;opacity:.85">· Học tiếng Trung</span></div>
    <div style="padding:24px;font-size:15px;line-height:1.6">${inner}</div>
    <div style="padding:14px 24px;background:#f9fafb;color:#6b7280;font-size:12px;line-height:1.5">
      Bạn nhận email này vì có tài khoản học viên tại HSK 360.
      Không muốn nhận email ${esc(KINDS[kind])}? <a href="${unsubscribeUrl(user, kind)}" style="color:#6b7280">Tắt tại đây</a>.
    </div>
  </div></div>`;
}

const button = (href, label, color = '#dc2626') =>
  `<a href="${href}" style="display:inline-block;background:${color};color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;margin:4px 6px 4px 0">${label}</a>`;

// ======================= 1) BÁO ĐIỂM =======================

const pct = (r) => (r.max ? Math.round((r.score / r.max) * 100) : null);
const scoreLabel = (r) => (r.max ? `${r.score}/${r.max}` : `${r.score} điểm`);
function verdict(p) {
  if (p === null) return 'Đã ghi nhận kết quả.';
  if (p >= 90) return 'Xuất sắc! 🏆';
  if (p >= 75) return 'Rất tốt! 👏';
  if (p >= 50) return 'Khá rồi, cố thêm chút nữa 💪';
  return 'Ôn lại bài rồi làm lại nhé 📚';
}

/** Đánh dấu kết quả vừa lưu là "chờ gửi mail" (gọi từ routes/testResults.js). */
function markResultForEmail(user, patch) {
  if (!scoreEmailOn() || !enabled() || !canMail(user) || !wants(user, 'scores') || patch.score === null) return { emailState: 'none' };
  return { emailState: 'pending' };
}

function scoreMail(user, results) {
  const name = esc(firstName(user));
  const rows = results.map((r) => {
    const p = pct(r);
    const color = p === null ? '#374151' : p >= 75 ? '#15803d' : p >= 50 ? '#b45309' : '#b91c1c';
    return `<tr>
      <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6">${esc(r.title || 'Bài làm')}${r.part ? `<div style="font-weight:bold;color:#b91c1c;font-size:13px">${esc(r.part)}</div>` : ''}<div style="font-size:12px;color:#6b7280">${esc(verdict(p))}</div></td>
      <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6;text-align:right;white-space:nowrap;font-size:20px;font-weight:bold;color:${color}">${esc(scoreLabel(r))}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #f3f4f6;text-align:right;white-space:nowrap"><a href="${site()}/results/${r.id}" style="color:#dc2626;font-size:13px">Xem lại</a></td>
    </tr>`;
  }).join('');
  const one = results.length === 1 ? results[0] : null;
  const subject = one
    ? `📊 ${firstName(user)} ơi, bạn được ${scoreLabel(one)} — ${one.part || one.title || 'bài vừa làm'}`
    : `📊 ${firstName(user)} vừa hoàn thành ${results.length} bài — xem điểm nhé`;
  const html = layout(user, 'scores', `
    <p style="margin-top:0">Xin chào <b>${name}</b>,</p>
    <p>Đây là kết quả bài bạn vừa làm trên HSK 360:</p>
    <table style="width:100%;border-collapse:collapse;margin:8px 0 16px">${rows}</table>
    <p>${button(`${site()}/results`, 'Xem lịch sử kết quả')}${button(`${site()}/review`, 'Ôn từ hay sai', '#1d4ed8')}</p>
    <p style="color:#6b7280;font-size:13px">Điểm do bài học tự chấm trên máy của bạn.</p>`);
  const text = `Xin chào ${firstName(user)},\n\nKết quả bài bạn vừa làm trên HSK 360:\n${results.map((r) => `- ${r.title}${r.part ? ` (${r.part})` : ''}: ${scoreLabel(r)} (${verdict(pct(r))})\n  Xem lại: ${site()}/results/${r.id}`).join('\n')}\n\nLịch sử kết quả: ${site()}/results\nTắt mail báo điểm: ${unsubscribeUrl(user, 'scores')}`;
  return { subject, html, text };
}

async function sendScoreDigests() {
  const pending = await db.findWhere('testResults', (r) => r.emailState === 'pending');
  if (!pending.length) return;
  const byUser = new Map();
  pending.forEach((r) => { if (!byUser.has(r.userId)) byUser.set(r.userId, []); byUser.get(r.userId).push(r); });
  for (const [userId, items] of byUser) {
    const latest = Math.max(...items.map((r) => Date.parse(r.createdAt)));
    if (Date.now() - latest < SCORE_QUIET_MS) continue; // học viên có thể còn đang làm tiếp
    const user = await db.find('users', userId);
    const mark = (state) => Promise.all(items.map((r) => db.update('testResults', r.id, { emailState: state })));
    if (!enabled() || !canMail(user) || !wants(user, 'scores')) { await mark('skipped'); continue; }
    items.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    await mark('sending');
    try {
      await mailer.sendMail({ to: user.email, ...scoreMail(user, items) });
      await mark('sent');
    } catch (e) {
      console.error('[notifier] gửi mail báo điểm lỗi:', e?.response?.data || e.message);
      await mark('failed');
    }
  }
}

// ======================= 2) NHẮC HỌC KHI NGHỈ 3 NGÀY =======================

const STUDY_TYPES = new Set(['view_html_page', 'view_course_test', 'view_slide', 'view_exam_paper', 'view_mock_exam_html', 'mock_exam_submit']);

/** Lời nhắc theo lần thứ mấy trong 1 đợt nghỉ. Lần cuối báo sẽ tạm ngừng gửi. */
const REMINDERS = [
  { subjects: ['{name} ơi, chữ Hán đang nhớ bạn lắm đó 🥺', '{name} ơi, 10 phút tiếng Trung hôm nay nhé? 🐼'],
    text: '{away} Chỉ cần 10 phút hôm nay là lấy lại nhịp ngay!' },
  { subjects: ['Từ vựng HSK sắp quên mặt {name} rồi 😢', 'Một bài thôi, nhanh lắm {name} ơi ⚡'],
    text: '{away} Từ vựng mà không ôn thì trốn nhanh lắm. Vào kéo chúng về nhé!' },
  { subjects: ['Báo động đỏ! Bài học của {name} đang phủ bụi 🚨', 'Năn nỉ {name} đó… vào học 10 phút thôi 🙏'],
    text: '{away} Bài học vẫn để dành chỗ cho bạn, chỉ hơi bám bụi một chút thôi.' },
  { subjects: ['Bài học hỏi: "{name} đi đâu rồi?" 👀', '{name} ơi, mình vẫn đang đợi nè 🍵'],
    text: '{away} Bận cũng không sao, học lại từ một bài ngắn thôi cũng được.' },
  { subjects: ['Thôi, mình không làm phiền {name} nữa 🥲'],
    text: '{away} Có vẻ mấy lời nhắc này chưa giúp được bạn, nên mình tạm ngừng gửi nhé. Khi nào muốn học lại, bài của bạn vẫn ở đây.' }
];

function pick(list, seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

const dayDiff = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** Đọc 1 lần cho cả lượt gửi: lần học gần nhất, lần vào web gần nhất, từ hay sai của từng học viên. */
async function studyData() {
  const [logs, results, times, progress, enrollments, levels, paidOrders] = await Promise.all([
    db.findWhere('activityLogs', (l) => l.type === 'login' || STUDY_TYPES.has(l.type)),
    db.all('testResults'),
    db.all('studyTime'),
    db.all('progress'),
    db.findWhere('enrollments', (e) => access.ACTIVE_STATUSES.includes(e.status)),
    db.all('levels'),
    db.findWhere('orders', (o) => o.status === 'paid' && !!o.userId)
  ]);
  const ordered = new Set(paidOrders.map((o) => `${o.userId}:${o.levelId}`));
  const levelById = new Map(levels.map((l) => [l.id, l]));
  const byUser = new Map();
  const of = (id) => { if (!byUser.has(id)) byUser.set(id, { study: '', seen: '', lesson: null, review: 0, paid: false }); return byUser.get(id); };
  const study = (id, at, lesson) => {
    if (!at) return;
    const s = of(id);
    if (at > s.study) s.study = at;
    if (lesson && (!s.lesson || at > s.lesson.at)) s.lesson = { at, ...lesson };
  };
  logs.forEach((l) => {
    if (l.type === 'login') { const s = of(l.userId); if (l.createdAt > s.seen) s.seen = l.createdAt; return; }
    study(l.userId, l.createdAt, l.meta && l.meta.htmlPageId ? { pageId: l.meta.htmlPageId } : null);
  });
  results.forEach((r) => study(r.userId, r.createdAt));
  times.forEach((t) => study(t.userId, t.lastPingAt, t.lastLessonId ? { lessonId: t.lastLessonId } : null));
  progress.forEach((p) => { of(p.userId).review += (p.wrongItems || []).length; });
  // Học viên khoá mất phí = được mở khoá (duyệt thanh toán hoặc admin cấp quyền) ở khoá không phải 0đ.
  // Quyền tự cấp cho tài khoản cũ lúc nâng cấp web (migrate.js: không có người cấp, không có đơn) không tính.
  // Khoá đang mở miễn phí cho mọi người, học thử hay chỉ có tài khoản thì không tính.
  enrollments.forEach((e) => {
    const level = levelById.get(e.levelId);
    const granted = e.grantedBy || e.orderId || ordered.has(`${e.userId}:${e.levelId}`);
    if (level && level.price !== 0 && granted) of(e.userId).paid = true;
  });
  return byUser;
}

/**
 * Hôm nay (ngày VN) có cần nhắc học viên này không? Trả về { step, away } hoặc null.
 * Chỉ nhắc học viên đăng ký khoá mất phí.
 * Mốc tính: lần học / đăng nhập gần nhất; chưa vào lần nào thì tính từ ngày được duyệt / đăng ký.
 * Học lại thì đợt nhắc bắt đầu lại từ đầu.
 */
function reminderDue(user, s, today) {
  if (!s || !s.paid) return null;
  const active = [s.study, s.seen].sort().pop() || user.approvedAt || user.registeredAt || user.createdAt;
  if (!active) return null;
  const away = dayDiff(vnDate(active), today);
  if (away < REMIND_EVERY_DAYS) return null;
  const last = user.studyReminder;
  const sameBreak = last && last.at > active;
  if (sameBreak && (last.step >= REMINDERS.length || dayDiff(vnDate(last.at), today) < REMIND_EVERY_DAYS)) return null;
  return { step: sameBreak ? last.step + 1 : 1, away };
}

/** Link bài học gần nhất (nếu bài còn tồn tại và học viên còn quyền học). */
async function continueLink(user, lesson) {
  const home = { url: `${site()}/`, label: 'Vào học ngay' };
  if (!lesson) return home;
  const page = lesson.pageId ? await db.find('htmlPages', lesson.pageId) : null;
  const lessonId = page ? page.lessonId : lesson.lessonId;
  if (!lessonId || !(await db.find('lessons', lessonId)) || !(await access.canAccessLesson(user, lessonId))) return home;
  return { url: page ? `${site()}/lessons/${lessonId}/html/${page.id}` : `${site()}/lessons/${lessonId}`, label: 'Học tiếp ngay' };
}

async function reminderMail(user, s, { step, away }) {
  const r = REMINDERS[step - 1];
  const name = firstName(user);
  const awayText = s.study ? `Đã ${away} ngày chưa thấy bạn vào học.` : 'Bạn chưa mở bài học đầu tiên.';
  const body = r.text.replace('{away}', awayText);
  const subject = pick(r.subjects, `${user.id}${step}`).replace(/\{name\}/g, name);
  const go = await continueLink(user, s.lesson);
  const html = layout(user, 'weekly', `
    <p style="margin-top:0;font-size:17px">Chào <b>${esc(name)}</b> 👋</p>
    <p>${esc(body)}</p>
    <p style="margin-top:18px">${button(go.url, go.label)}${s.review ? button(`${site()}/review`, `Ôn ${s.review} từ hay sai`, '#1d4ed8') : ''}</p>
    <p style="color:#6b7280;font-size:13px">加油！(Jiāyóu: Cố lên!)</p>`);
  const text = `Chào ${name},\n\n${body}\n\n${go.label}: ${go.url}\n${s.review ? `Ôn ${s.review} từ hay sai: ${site()}/review\n` : ''}\nTắt mail nhắc học: ${unsubscribeUrl(user, 'weekly')}`;
  return { subject, html, text };
}

let reminderRunning = false;
let reminderDoneDay = ''; // ngày đã gửi xong, để không đọc lại toàn bộ dữ liệu mỗi 5 phút
async function runStudyReminders(now = Date.now()) {
  if (!reminderOn() || !enabled() || reminderRunning) return;
  const hour = new Date(now + VN_OFFSET_MS).getUTCHours();
  const today = vnDate(now);
  if (hour < reminderHour() || hour >= Math.max(22, reminderHour() + 1) || reminderDoneDay === today) return;
  reminderRunning = true;
  try {
    const data = await studyData();
    const users = await db.all('users');
    const sentToday = users.filter((u) => u.studyReminder && vnDate(u.studyReminder.at) === today).length;
    // Người mới nghỉ được nhắc trước; quá hạn mức trong ngày thì hôm sau gửi tiếp.
    const due = users.filter((u) => canMail(u) && wants(u, 'weekly'))
      .map((user) => ({ user, s: data.get(user.id), due: reminderDue(user, data.get(user.id), today) }))
      .filter((x) => x.due)
      .sort((a, b) => a.due.away - b.due.away)
      .slice(0, Math.max(0, reminderDailyMax() - sentToday));
    if (due.length) console.log(`[notifier] gửi mail nhắc học (${today}) cho ${due.length} học viên`);
    for (const { user, s, due: d } of due) {
      // Đánh dấu trước khi gửi: server khởi động lại giữa chừng cũng không gửi lặp.
      const at = new Date(now).toISOString();
      await db.update('users', user.id, { studyReminder: { at, step: d.step } });
      try {
        await mailer.sendMail({ to: user.email, ...(await reminderMail(user, s, d)) });
      } catch (e) {
        console.error(`[notifier] mail nhắc học cho học viên ${user.id} lỗi:`, e?.response?.data || e.message);
        // Mail chưa tới nơi thì không tính là 1 lần nhắc (3 ngày sau gửi lại đúng lời nhắc này).
        await db.update('users', user.id, { studyReminder: { at, step: d.step - 1 } });
      }
      await new Promise((r) => setTimeout(r, 400)); // không gửi dồn quá nhanh
    }
    reminderDoneDay = today;
  } finally {
    reminderRunning = false;
  }
}

/** Gửi thử mail nhắc học của 1 tài khoản tới email khác (admin xem trước). step: lần nhắc 1-5. */
async function sendReminderPreview(user, toEmail, step) {
  const s = (await studyData()).get(user.id) || { study: '', lesson: null, review: 0 };
  const n = Math.min(REMINDERS.length, Math.max(1, Math.round(Number(step)) || 1));
  const mail = await reminderMail(user, s, { step: n, away: n * REMIND_EVERY_DAYS });
  await mailer.sendMail({ to: toEmail, ...mail });
  return { subject: mail.subject, step: n };
}

/** Bật/tắt nhận mail từ link trong mail (không cần đăng nhập). */
async function applyUnsubscribe(token, on) {
  let p;
  try { p = jwt.verify(String(token || ''), JWT_SECRET); } catch (e) { return null; }
  if (!p.emailPrefs || !KINDS[p.emailPrefs]) return null;
  const user = await db.find('users', p.sub);
  if (!user) return null;
  await db.update('users', user.id, { emailPrefs: { ...(user.emailPrefs || {}), [p.emailPrefs]: !!on } });
  return { kind: p.emailPrefs, label: KINDS[p.emailPrefs], on: !!on, email: user.email };
}

function safe(fn, name) {
  return () => fn().catch((e) => console.error(`[notifier] ${name} lỗi:`, e.message));
}

function start() {
  if (!enabled()) {
    console.log('[notifier] chưa cấu hình gửi email - tắt mail báo điểm / nhắc học');
  }
  setInterval(safe(sendScoreDigests, 'báo điểm'), 60 * 1000).unref();
  setInterval(safe(() => runStudyReminders(), 'nhắc học'), 5 * 60 * 1000).unref();
  setTimeout(safe(() => runStudyReminders(), 'nhắc học'), 30 * 1000).unref();
}

module.exports = { start, markResultForEmail, sendScoreDigests, runStudyReminders, reminderDue, sendReminderPreview, applyUnsubscribe, KINDS };
