/**
 * Email tự động cho học viên:
 *  1) BÁO ĐIỂM: làm xong bài (bài học HTML, bài kiểm tra, đề thi) -> mail điểm. Các bài làm liền nhau
 *     trong 1 lượt học được gom vào 1 mail (chờ SCORE_QUIET_MS không có kết quả mới rồi mới gửi).
 *  2) NHẮC HỌC CUỐI TUẦN: mỗi tuần 1 mail kiểu Duolingo (tiêu đề vui, số liệu học trong tuần của
 *     chính học viên), gửi vào WEEKLY_REMINDER_DAY / WEEKLY_REMINDER_HOUR giờ Việt Nam.
 * Mỗi mail có link tắt nhận (theo từng loại). Chạy trong tiến trình backend (start() ở server.js);
 * trạng thái "đã gửi" lưu trong DB nên khởi động lại server không gửi trùng.
 *
 * Biến môi trường (tuỳ chọn):
 *   WEEKLY_REMINDER=0        tắt mail nhắc cuối tuần
 *   WEEKLY_REMINDER_DAY=0    thứ gửi: 0 = Chủ nhật, 6 = Thứ bảy... (mặc định Chủ nhật)
 *   WEEKLY_REMINDER_HOUR=19  giờ gửi, giờ Việt Nam (mặc định 19h)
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
const KINDS = { scores: 'báo điểm sau khi làm bài', weekly: 'nhắc học cuối tuần' };

const enabled = () => mailer.isConfigured() || process.env.MAIL_DEV_LOG === '1';
const scoreEmailOn = () => process.env.SCORE_EMAIL !== '0';
const weeklyOn = () => process.env.WEEKLY_REMINDER !== '0';
const weeklyDay = () => { const n = Number(process.env.WEEKLY_REMINDER_DAY); return Number.isInteger(n) && n >= 0 && n <= 6 ? n : 0; };
const weeklyHour = () => { const n = Number(process.env.WEEKLY_REMINDER_HOUR); return Number.isInteger(n) && n >= 0 && n <= 23 ? n : 19; };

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

// ======================= 2) NHẮC HỌC CUỐI TUẦN =======================

const STUDY_TYPES = new Set(['login', 'view_html_page', 'view_course_test', 'view_slide', 'view_exam_paper']);

const SUBJECTS = {
  hot: [
    '🔥 {days} ngày học tuần này — {name} đang cháy quá!',
    'Tuần này {name} học {days} ngày, giữ phong độ nhé ✨',
    '{name} ơi, cuối tuần ôn lại {review} từ hay sai là xịn luôn 💪',
    'Ngày xưng bá HSK không còn xa đâu {name} 🏆'
  ],
  warm: [
    '{name} ơi, thêm một bài nữa là tuần này trọn vẹn 📚',
    'Một bài học trong chớp nhoáng là đủ ⚡ Vào học nhé {name}!',
    'Tuần này mới {days} ngày học, cuối tuần bứt tốc nào {name} 🚀',
    'Chữ Hán đang chờ {name} ghé thăm cuối tuần đó 🐼'
  ],
  cold: [
    '{name} ơi, chữ Hán đang nhớ bạn lắm đó 🥺',
    'Cầu xin bạn… vào học 10 phút thôi 🙏',
    'Từ vựng HSK sắp quên mặt {name} rồi 😢',
    'Cả tuần vắng bóng, quay lại ôn bài nhé {name} 🐼',
    'Báo động đỏ! Bài học của {name} đang phủ bụi 🚨'
  ]
};

function pick(list, seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

/** Số liệu 7 ngày qua của 1 học viên (dùng dữ liệu đã đọc sẵn cho cả lượt gửi). */
function weekStats(user, logs, results, progress) {
  const days = new Set();
  logs.forEach((l) => days.add(vnDate(l.createdAt)));
  results.forEach((r) => days.add(vnDate(r.createdAt)));
  const scored = results.filter((r) => r.score !== null && r.max);
  const best = scored.reduce((b, r) => (!b || r.score / r.max > b.score / b.max ? r : b), null);
  const review = progress.reduce((n, p) => n + (p.wrongItems || []).length, 0);
  const lastPage = logs.filter((l) => l.type === 'view_html_page' && l.meta && l.meta.htmlPageId)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
  return { days: days.size, done: results.length, best, review, lastPageId: lastPage ? lastPage.meta.htmlPageId : null };
}

async function weeklyMail(user, stats, key) {
  const level = stats.days >= 3 ? 'hot' : stats.days >= 1 ? 'warm' : 'cold';
  const fill = (s) => s.replace(/\{name\}/g, firstName(user)).replace(/\{days\}/g, stats.days).replace(/\{review\}/g, stats.review);
  let subject = fill(pick(SUBJECTS[level], user.id + key));
  if (level === 'hot' && !stats.review && subject.includes('từ hay sai')) subject = fill(SUBJECTS.hot[0]);

  let continueUrl = `${site()}/`;
  let continueLabel = 'Vào học ngay';
  if (stats.lastPageId) {
    const page = await db.find('htmlPages', stats.lastPageId);
    if (page) { continueUrl = `${site()}/lessons/${page.lessonId}/html/${page.id}`; continueLabel = 'Học tiếp bài đang dở'; }
  }
  const name = esc(firstName(user));
  const intro = {
    hot: `Tuần này bạn học <b>${stats.days} ngày</b> — tuyệt vời! Cuối tuần dành 10 phút ôn lại để nhớ lâu hơn nhé.`,
    warm: `Tuần này bạn đã học <b>${stats.days} ngày</b>. Thêm một bài nữa vào cuối tuần là tuần này trọn vẹn rồi!`,
    cold: 'Cả tuần nay chưa thấy bạn ghé lớp. Chỉ cần <b>10 phút</b> hôm nay thôi là chữ Hán quay lại ngay!'
  }[level];
  const box = (n, label) => `<td style="width:33%;padding:6px"><div style="background:#fff7ed;border:1px solid #fde2c4;border-radius:12px;padding:12px 6px;text-align:center">
    <div style="font-size:26px;font-weight:bold;color:#b91c1c">${n}</div><div style="font-size:12px;color:#6b7280">${label}</div></div></td>`;
  const html = layout(user, 'weekly', `
    <p style="margin-top:0;font-size:17px">Chào <b>${name}</b> 👋</p>
    <p>${intro}</p>
    <table style="width:100%;border-collapse:collapse;margin:10px 0"><tr>
      ${box(stats.days, 'ngày học tuần này')}${box(stats.done, 'bài đã làm')}${box(stats.review, 'từ/câu cần ôn')}
    </tr></table>
    ${stats.best ? `<p>🏅 Điểm cao nhất tuần: <b>${esc(scoreLabel(stats.best))}</b> — ${esc(stats.best.title)}</p>` : ''}
    <p style="margin-top:18px">${button(continueUrl, continueLabel)}${stats.review ? button(`${site()}/review`, `Ôn ${stats.review} từ hay sai`, '#1d4ed8') : ''}</p>
    <p style="color:#6b7280;font-size:13px">Mẹo: học đều mỗi ngày một chút hiệu quả hơn học dồn cả buổi. 加油！(Jiāyóu — Cố lên!)</p>`);
  const text = `Chào ${firstName(user)},\n\n${intro.replace(/<[^>]+>/g, '')}\n\nTuần này: ${stats.days} ngày học · ${stats.done} bài đã làm · ${stats.review} từ/câu cần ôn.\n${stats.best ? `Điểm cao nhất: ${scoreLabel(stats.best)} — ${stats.best.title}\n` : ''}\n${continueLabel}: ${continueUrl}\nÔn tập: ${site()}/review\n\nTắt mail nhắc học: ${unsubscribeUrl(user, 'weekly')}`;
  return { subject, html, text };
}

/** Đọc dữ liệu 7 ngày qua 1 lần cho mọi học viên. */
async function weekData() {
  const since = Date.now() - 7 * DAY_MS;
  const [logs, results, progress, enrollments] = await Promise.all([
    db.findWhere('activityLogs', (l) => STUDY_TYPES.has(l.type) && Date.parse(l.createdAt) >= since),
    db.findWhere('testResults', (r) => Date.parse(r.createdAt) >= since),
    db.all('progress'),
    db.findWhere('enrollments', (e) => access.ACTIVE_STATUSES.includes(e.status))
  ]);
  const group = (list) => { const m = new Map(); list.forEach((x) => { if (!m.has(x.userId)) m.set(x.userId, []); m.get(x.userId).push(x); }); return m; };
  const everLoggedIn = new Set((await db.findWhere('activityLogs', (l) => l.type === 'login')).map((l) => l.userId));
  return { logs: group(logs), results: group(results), progress: group(progress), enrolled: new Set(enrollments.map((e) => e.userId)), everLoggedIn };
}

async function sendWeeklyTo(user, data, key) {
  const stats = weekStats(user, data.logs.get(user.id) || [], data.results.get(user.id) || [], data.progress.get(user.id) || []);
  await mailer.sendMail({ to: user.email, ...(await weeklyMail(user, stats, key)) });
}

let weeklyRunning = false;
async function runWeekly() {
  if (!weeklyOn() || !enabled() || weeklyRunning) return;
  const vn = new Date(Date.now() + VN_OFFSET_MS);
  if (vn.getUTCDay() !== weeklyDay() || vn.getUTCHours() < weeklyHour()) return;
  const key = vn.toISOString().slice(0, 10);
  weeklyRunning = true;
  try {
    const data = await weekData();
    const users = await db.findWhere('users', (u) => canMail(u) && wants(u, 'weekly') && u.lastWeeklyMail !== key
      && (data.enrolled.has(u.id) || data.everLoggedIn.has(u.id)));
    if (users.length) console.log(`[notifier] gửi mail nhắc học cuối tuần (${key}) cho ${users.length} học viên`);
    for (const user of users) {
      // Đánh dấu trước khi gửi: lỗi giữa chừng cũng không gửi lặp lại cho cùng người trong tuần.
      await db.update('users', user.id, { lastWeeklyMail: key });
      try {
        await sendWeeklyTo(user, data, key);
      } catch (e) {
        console.error(`[notifier] mail nhắc học gửi tới ${user.email} lỗi:`, e?.response?.data || e.message);
      }
      await new Promise((r) => setTimeout(r, 400)); // không gửi dồn quá nhanh
    }
  } finally {
    weeklyRunning = false;
  }
}

/** Gửi thử mail nhắc học cuối tuần cho 1 tài khoản (admin xem trước). */
async function sendWeeklyPreview(user, toEmail) {
  const data = await weekData();
  const stats = weekStats(user, data.logs.get(user.id) || [], data.results.get(user.id) || [], data.progress.get(user.id) || []);
  const mail = await weeklyMail(user, stats, `preview-${Date.now()}`);
  await mailer.sendMail({ to: toEmail, ...mail });
  return { subject: mail.subject, stats: { days: stats.days, done: stats.done, review: stats.review } };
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
    console.log('[notifier] chưa cấu hình gửi email - tắt mail báo điểm / nhắc học cuối tuần');
  }
  setInterval(safe(sendScoreDigests, 'báo điểm'), 60 * 1000).unref();
  setInterval(safe(runWeekly, 'nhắc học'), 5 * 60 * 1000).unref();
  setTimeout(safe(runWeekly, 'nhắc học'), 30 * 1000).unref();
}

module.exports = { start, markResultForEmail, sendScoreDigests, runWeekly, sendWeeklyPreview, applyUnsubscribe, KINDS };
