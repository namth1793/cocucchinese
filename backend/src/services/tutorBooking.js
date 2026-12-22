/**
 * Tự động chốt đơn gia sư:
 *   khách chọn gia sư -> quét QR -> SePay báo tiền về (routes/sepay.js) -> gia sư bấm nhận lớp ->
 *   học thử -> khách học tiếp (đóng 4 tuần) hoặc đổi gia sư.
 * Chỉ bật khi có mã SePay, đã cài gửi mail (để báo gia sư) và quản trị không tắt. Thiếu 1 trong 3 thì trang chạy như
 * trước: khách gửi đơn, trung tâm ghép tay. Đơn tự động là bản ghi tutorRequests có auto = true.
 *
 * stage: awaiting_payment -> awaiting_tutor -> confirmed -> trial_done -> studying; ngoài ra expired, cancelled.
 * due  : khoản đang chờ đóng { kind: 'trial' | 'month', amount, paid, sessions }.
 * alert: việc trung tâm phải xử lý tay (hết gia sư, tiền thừa...). Hoàn tiền luôn do trung tâm làm.
 */
const crypto = require('crypto');
const db = require('../db');
const mailer = require('./mailer');
const access = require('../utils/access');
const { transferInfo } = require('../utils/bank');
const { rankTutors, VN_OFFSET_MS } = require('../utils/tutorMatch');

const HOUR = 3600e3;
const DAY = 24 * HOUR;
const LESSON_MS = 2 * HOUR; // 2 buổi của cùng gia sư phải cách nhau ít nhất chừng này
const MIN_LEAD = 24 * HOUR;
const MAX_LEAD = 14 * DAY;
const ACCEPT_HOURS = 3; // chỉ tính giờ ban ngày 7h-22h
const PAY_WITHIN = 2 * DAY;
const WEEKS = 4;
const CODE_RE = /GS[0-9A-F]{10}/i;

const sepayReady = () => !!(process.env.SEPAY_WEBHOOK_SECRET || process.env.SEPAY_API_KEY);
const mailReady = () => mailer.isConfigured() || process.env.MAIL_DEV_LOG === '1';
async function settings() {
  const doc = await db.find('settings', 'tutoringAuto');
  return { enabled: !(doc && doc.value && doc.value.enabled === false) };
}
async function status() {
  const s = { sepay: sepayReady(), mail: mailReady(), enabled: (await settings()).enabled };
  return { ...s, on: s.sepay && s.mail && s.enabled };
}
const isOn = async () => (await status()).on;

// Mọi thay đổi trạng thái chạy lần lượt: tiền về 2 lần hay 2 gia sư bấm cùng lúc cũng không bị ghi đè.
let queue = Promise.resolve();
function exclusive(fn) {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
}

class BookingError extends Error {
  constructor(message, code = 400) { super(message); this.status = code; }
}

const now = () => new Date().toISOString();
const token = () => crypto.randomBytes(18).toString('hex');
const vnd = (n) => `${Number(n).toLocaleString('vi-VN')}đ`;
const when = (iso) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const site = () => ((process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter((s) => s && s !== '*')[0] || 'https://hsk360.com.vn').replace(/\/$/, '');
const orderUrl = (r) => `${site()}/gia-su-tieng-trung/don/${r.token}`;
const portalUrl = (t) => `${site()}/gia-su-tieng-trung/nhan-lop/${t.portalToken}`;

function mail(to, subject, lines, url, label) {
  const html = `<div style="max-width:560px;margin:0 auto;padding:24px;font:16px/1.6 Arial,sans-serif;color:#1f2937">
    <b style="font-size:20px;color:#b91c1c">HSK 360</b>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}
    <p><a href="${esc(url)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#dc2626;color:#fff;font-weight:bold;text-decoration:none">${esc(label)}</a></p></div>`;
  return mailer.sendMail({ to, subject, html, text: `${lines.join('\n')}\n\n${label}: ${url}` });
}
const quietly = (p, what) => p.catch((e) => console.error(`[gia sư] gửi mail ${what} lỗi:`, e?.response?.data || e.message));
function mailCustomer(r, subject, lines, label = 'Xem đơn của bạn') {
  if (r.email && mailReady()) quietly(mail(r.email, subject, [`Chào ${r.name},`, ...lines], orderUrl(r), label), 'khách');
}
function mailCenter(r, subject, lines) {
  if (mailReady()) quietly(mail(process.env.TUTORING_EMAIL || access.ADMIN_EMAIL, subject, [...lines, `Khách: ${r.name}, ${r.phone}. Mã đơn ${r.code}.`], `${site()}/admin/tutoring`, 'Mở trang quản trị'), 'trung tâm');
}

const log = (r, text) => [...(r.history || []), { at: now(), text }].slice(-40);
const save = (r, patch, text) => db.update('tutorRequests', r.id, text ? { ...patch, history: log(r, text) } : patch);
async function raise(r, alert, patch = {}) {
  mailCenter(r, `Đơn gia sư ${r.code} cần bạn xử lý`, [alert]);
  // Đơn đang có việc chưa xử lý thì ghi thêm, không đè mất.
  return save(r, { ...patch, alert: r.alert && r.alert !== alert ? `${r.alert} ${alert}`.slice(-600) : alert }, alert);
}

async function pricingRows() {
  return (await require('../routes/tutoring').loadContent()).pricing.rows;
}

/** Danh sách gia sư hợp với yêu cầu, bỏ người đã có buổi thử trùng giờ. */
async function match(want, exceptId = '') {
  const at = Date.parse(want.trialAt);
  const busy = new Set();
  (await db.findWhere('tutorRequests', (r) => r.auto && r.id !== exceptId && ['awaiting_tutor', 'confirmed'].includes(r.stage)
    && Math.abs(Date.parse(r.trialAt) - at) < LESSON_MS)).forEach((r) => busy.add(r.offer ? r.offer.tutorId : r.tutorId));
  return rankTutors(await db.all('tutors'), await pricingRows(), want, (id) => busy.has(id));
}

function checkTrialAt(value) {
  const t = Date.parse(value);
  if (!Number.isFinite(t)) throw new BookingError('Vui lòng chọn ngày và giờ học thử');
  if (t < Date.now() + MIN_LEAD) throw new BookingError('Vui lòng chọn giờ học thử sau ít nhất 24 tiếng để gia sư kịp sắp xếp');
  if (t > Date.now() + MAX_LEAD) throw new BookingError('Chỉ đặt được buổi học thử trong 14 ngày tới');
  const hour = new Date(t + VN_OFFSET_MS).getUTCHours();
  if (hour < 7 || hour > 20) throw new BookingError('Giờ học thử từ 7h đến 20h30');
  return new Date(t).toISOString();
}

async function pickTutor(want, tutorId, exceptId) {
  const found = (await match({ ...want, tutorId }, exceptId)).find((x) => x.tutor.id === tutorId);
  if (!found) throw new BookingError('Gia sư này vừa kín lịch, bạn chọn giúp gia sư khác nhé', 409);
  return found;
}

const newDue = (kind, amount, sessions) => ({ kind, amount, sessions, paid: 0, at: now() });

/** Khách đặt buổi học thử. fields: thông tin đã làm sạch ở routes/tutoring.js. */
const book = (fields, tutorId, trialAt) => exclusive(async () => {
  const at = checkTrialAt(trialAt);
  const { tutor, price } = await pickTutor({ ...fields, trialAt: at }, tutorId);
  return db.insert('tutorRequests', {
    ...fields, auto: true, stage: 'awaiting_payment', status: 'new', note: '', alert: '',
    code: `GS${crypto.randomBytes(5).toString('hex').toUpperCase()}`, token: token(),
    wantedTutorId: tutor.id, tutorId: '', trialAt: at, price, due: newDue('trial', price, 1),
    offer: null, tried: [], payments: [], history: [{ at: now(), text: `Khách đặt học thử với ${tutor.name}` }]
  });
});

/** Hạn gia sư phải trả lời: ACCEPT_HOURS giờ ban ngày, và luôn trước giờ học thử 2 tiếng. */
function acceptDeadline(from, trialAt) {
  let t = from;
  let left = ACCEPT_HOURS * HOUR;
  while (left > 0) {
    const day = Math.floor((t + VN_OFFSET_MS) / DAY) * DAY - VN_OFFSET_MS;
    const open = day + 7 * HOUR;
    const close = day + 22 * HOUR;
    if (t >= close) { t = day + DAY + 7 * HOUR; continue; }
    t = Math.max(t, open);
    const step = Math.min(left, close - t);
    t += step;
    left -= step;
  }
  return Math.min(t, Date.parse(trialAt) - 2 * HOUR);
}

async function ensurePortal(tutor) {
  return tutor.portalToken ? tutor : db.update('tutors', tutor.id, { portalToken: token() });
}

/** Mời gia sư kế tiếp: người khách chọn trước, sau đó người cùng loại và đúng mức giá khách đã trả. */
async function offerNext(r, why = '') {
  const tried = r.tried || [];
  const wanted = await db.find('tutors', r.wantedTutorId);
  let next = null;
  if (Date.parse(r.trialAt) - Date.now() > 3 * HOUR) {
    const list = await match({ ...r, kind: (wanted && wanted.kind) || r.tutorKind, tutorId: r.wantedTutorId }, r.id);
    next = list.find((x) => !tried.includes(x.tutor.id) && x.price === r.price);
  }
  if (!next) {
    mailCustomer(r, 'HSK 360 đang tìm gia sư khác cho bạn', ['Các gia sư phù hợp chưa nhận được giờ này. Trung tâm sẽ liên hệ với bạn sớm.']);
    return raise(r, `${why ? `${why}. ` : ''}Không còn gia sư nào nhận được giờ này, hãy ghép tay hoặc hẹn giờ khác với khách.`, { stage: 'awaiting_tutor', offer: null, tutorId: '', status: 'contacted' });
  }
  const tutor = await ensurePortal(next.tutor);
  const offer = { id: token(), tutorId: tutor.id, at: now(), expiresAt: new Date(acceptDeadline(Date.now(), r.trialAt)).toISOString() };
  const updated = await save(r, { stage: 'awaiting_tutor', status: 'contacted', tutorId: '', offer }, `${why ? `${why}. ` : ''}Mời gia sư ${tutor.name}`);
  // Gửi mail ngoài hàng đợi để SePay được trả lời ngay; mail lỗi thì mời người khác.
  mail(tutor.email, `Có lớp mới: ${r.subject}, ${when(r.trialAt)}`, [
    `Chào ${tutor.name},`, `Có học viên muốn học thử: ${r.subject}, ${r.mode === 'hanoi' ? `tại nhà (${r.area})` : 'online'}.`,
    `Thời gian: ${when(r.trialAt)}. Bạn trả lời trước ${when(offer.expiresAt)} nhé, quá giờ lớp sẽ chuyển cho gia sư khác.`
  ], portalUrl(tutor), 'Xem và nhận lớp').catch((e) => {
    console.error('[gia sư] gửi mail mời gia sư lỗi:', e?.response?.data || e.message);
    return exclusive(() => dropOffer(r.id, offer.id, `Không gửi được mail cho ${tutor.name}`));
  }).catch((e) => console.error('[gia sư]', e.message));
  return updated;
}

async function dropOffer(id, offerId, why) {
  const r = await db.find('tutorRequests', id);
  if (!r || r.stage !== 'awaiting_tutor' || !r.offer || r.offer.id !== offerId) return r;
  const tried = [...(r.tried || []), r.offer.tutorId];
  return offerNext(await save(r, { tried, offer: null }), why);
}

async function confirmTutor(r, tutor, text, patch = {}) {
  const updated = await save(r, { stage: 'confirmed', status: 'matched', tutorId: tutor.id, offer: null, ...patch }, text);
  mailCustomer(r, `Đã xếp gia sư ${tutor.name} cho bạn`, [`${tutor.name} đã nhận lớp ${r.subject}.`, `Buổi học thử: ${when(r.trialAt)}. Gia sư sẽ liên hệ với bạn trước buổi học.`]);
  mailCenter(r, `Đã chốt lớp ${r.code}`, [`${tutor.name} nhận lớp ${r.subject}, học thử ${when(r.trialAt)}.`]);
  return updated;
}

const nameOf = async (id) => (await db.find('tutors', id))?.name || 'gia sư';

/** Ghi 1 khoản tiền vào đơn. Đủ tiền thì tự chuyển bước. Gọi trong exclusive(). */
async function pay(r, amount, payment) {
  const payments = [...(r.payments || []), { ...payment, amount, at: now() }];
  if (!r.due || ['expired', 'cancelled'].includes(r.stage)) {
    return raise(r, `Khách chuyển ${vnd(amount)} khi đơn không chờ thanh toán. Hãy liên hệ để hoàn tiền hoặc xếp lớp.`, { payments });
  }
  const paid = r.due.paid + amount;
  if (paid < r.due.amount) return save(r, { payments, due: { ...r.due, paid } }, `Nhận ${vnd(amount)}, còn thiếu ${vnd(r.due.amount - paid)}`);
  const extra = paid - r.due.amount;
  const { kind, sessions } = r.due;
  let updated = await save(r, { payments, due: null }, `Đã nhận đủ ${vnd(r.due.amount)} (${kind === 'trial' ? 'học thử' : `${sessions} buổi`})`);
  if (kind === 'trial') {
    updated = await offerNext(updated);
    mailCustomer(r, 'Đã nhận tiền buổi học thử', [`HSK 360 đã nhận ${vnd(paid)}. Web đang mời gia sư nhận lớp và sẽ báo bạn ngay khi có người nhận.`]);
  } else {
    const start = Math.max(Date.now(), Date.parse(r.renewAt) || 0);
    updated = await save(updated, { stage: 'studying', status: 'matched', renewAt: new Date(start + WEEKS * 7 * DAY).toISOString(), renewNotified: false });
    const tutor = await db.find('tutors', r.tutorId);
    if (tutor && tutor.email && mailReady()) {
      quietly(mail(tutor.email, `${r.name} đã đóng ${sessions} buổi`, [`Chào ${tutor.name},`, `Học viên ${r.name} học tiếp với bạn, đã đóng ${sessions} buổi (${WEEKS} tuần). Bạn hẹn lịch với học viên nhé.`], portalUrl(await ensurePortal(tutor)), 'Xem lớp của tôi'), 'gia sư');
    }
    mailCustomer(r, `Đã nhận học phí ${sessions} buổi`, [`HSK 360 đã nhận ${vnd(paid)}. Gia sư sẽ hẹn lịch học với bạn.`]);
  }
  if (extra > 0) updated = await raise(updated, `Khách chuyển thừa ${vnd(extra)}, hãy liên hệ để hoàn lại.`);
  return updated;
}

/**
 * SePay báo có giao dịch. Chỉ lưu giao dịch mang mã đơn gia sư, giao dịch khác của tài khoản bỏ qua.
 * Gọi lại cùng giao dịch không cộng tiền 2 lần, kể cả khi lần trước dừng giữa chừng.
 */
const receive = (tx) => exclusive(async () => {
  const amount = Math.round(Number(tx.transferAmount));
  const code = (`${tx.code || ''} ${tx.content || ''}`.match(CODE_RE) || [''])[0].toUpperCase();
  if (tx.transferType !== 'in' || !(amount > 0) || !code || tx.id === undefined || tx.id === null) return 'ignored';
  const id = `sepay-${tx.id}`;
  const known = await db.find('bankTransactions', id);
  if (known && known.state !== 'received') return 'duplicate';
  const r = (await db.findWhere('tutorRequests', (x) => x.auto && x.code === code))[0];
  if (!known) await db.insert('bankTransactions', { id, code, amount, content: String(tx.content || '').slice(0, 300), reference: String(tx.referenceCode || '').slice(0, 60), state: 'received' });
  if (r && !(r.payments || []).some((p) => p.tx === id)) await pay(r, amount, { tx: id });
  await db.update('bankTransactions', id, { state: r ? 'applied' : 'unmatched' });
  return r ? 'applied' : 'unmatched';
});

// ---------- Khách ----------
async function byToken(value) {
  const r = (await db.findWhere('tutorRequests', (x) => x.auto && x.token === String(value)))[0];
  if (!r) throw new BookingError('Không tìm thấy đơn', 404);
  return r;
}
const trialOver = (r) => Date.parse(r.trialAt) + LESSON_MS / 2 < Date.now();
const canDecide = (r) => r.stage === 'trial_done' || (r.stage === 'confirmed' && trialOver(r));
const canRenew = (r) => r.stage === 'studying' && Date.parse(r.renewAt) - 3 * DAY < Date.now();

const continueLessons = (value, perWeek) => exclusive(async () => {
  const r = await byToken(value);
  if (!canDecide(r) && !canRenew(r)) throw new BookingError('Đơn này chưa tới lúc đóng học phí tháng', 409);
  if (r.due && r.due.paid) throw new BookingError('Bạn đã chuyển một phần tiền, vui lòng chuyển nốt phần còn lại', 409);
  const n = Number(perWeek);
  if (![1, 2, 3, 4, 5].includes(n)) throw new BookingError('Vui lòng chọn số buổi mỗi tuần');
  return save(r, { ...(r.stage === 'confirmed' ? { stage: 'trial_done' } : {}), due: newDue('month', r.price * n * WEEKS, n * WEEKS) }, `Khách chọn học ${n} buổi/tuần`);
});

const changeTutor = (value, tutorId, trialAt) => exclusive(async () => {
  const r = await byToken(value);
  if (r.stage === 'studying') {
    return raise(r, 'Khách đang học muốn đổi gia sư. Hãy liên hệ để chuyển số buổi còn lại.', { changeAsked: true });
  }
  if (!canDecide(r)) throw new BookingError('Bạn đổi gia sư được sau buổi học thử', 409);
  if (r.due && r.due.paid) throw new BookingError('Bạn đã chuyển một phần học phí, vui lòng nhắn Zalo cho trung tâm để đổi gia sư', 409);
  const at = checkTrialAt(trialAt);
  const tried = [...new Set([...(r.tried || []), r.tutorId])];
  if (tried.includes(tutorId)) throw new BookingError('Bạn đã học thử với gia sư này rồi, chọn người khác nhé');
  const { tutor, price } = await pickTutor({ ...r, kind: 'any', trialAt: at }, tutorId, r.id);
  return save(r, { stage: 'awaiting_payment', status: 'new', tutorId: '', wantedTutorId: tutorId, tried, trialAt: at, price, due: newDue('trial', price, 1), askedAfterTrial: false }, `Khách đổi sang ${tutor.name}`);
});

// ---------- Gia sư ----------
async function tutorByToken(value) {
  const t = (await db.findWhere('tutors', (x) => x.portalToken && x.portalToken === String(value)))[0];
  if (!t || t.status !== 'approved') throw new BookingError('Đường dẫn không còn dùng được, bạn liên hệ trung tâm nhé', 404);
  return t;
}
const answer = (value, requestId, accept) => exclusive(async () => {
  const tutor = await tutorByToken(value);
  const r = await db.find('tutorRequests', requestId);
  const offered = r && r.stage === 'awaiting_tutor' && r.offer && r.offer.tutorId === tutor.id;
  if (accept) {
    if (!offered) throw new BookingError('Lớp này đã chuyển cho gia sư khác', 409);
    return confirmTutor(r, tutor, `${tutor.name} đã nhận lớp`);
  }
  if (offered) return dropOffer(r.id, r.offer.id, `${tutor.name} không nhận lớp`);
  // Đã nhận nhưng bận đột xuất: trước giờ học thì web tìm người khác.
  if (r && r.stage === 'confirmed' && r.tutorId === tutor.id && Date.parse(r.trialAt) > Date.now()) {
    return offerNext(await save(r, { tried: [...(r.tried || []), tutor.id], tutorId: '' }), `${tutor.name} báo bận`);
  }
  throw new BookingError('Lớp này đã được xử lý', 409);
});

// ---------- Trung tâm ----------
const adminAction = (id, action, tutorId) => exclusive(async () => {
  const r = await db.find('tutorRequests', id);
  if (!r || !r.auto) throw new BookingError('Không tìm thấy', 404);
  if (action === 'resolve') return save(r, { alert: '', changeAsked: false }, 'Trung tâm đã xử lý');
  if (action === 'cancel') return save(r, { stage: 'cancelled', status: 'closed', due: null, offer: null, alert: '' }, 'Trung tâm đóng đơn');
  if (action === 'paid') {
    if (!r.due || ['expired', 'cancelled'].includes(r.stage)) throw new BookingError('Đơn này không chờ thanh toán', 409);
    return pay(r, r.due.amount - r.due.paid, { by: 'admin' });
  }
  if (action === 'assign') {
    const tutor = await db.find('tutors', tutorId);
    if (!tutor || tutor.status !== 'approved') throw new BookingError('Không tìm thấy gia sư');
    if (!['awaiting_tutor', 'confirmed', 'trial_done', 'studying'].includes(r.stage)) throw new BookingError('Đơn chưa thanh toán nên chưa ghép được', 409);
    if (r.stage === 'awaiting_tutor' || r.stage === 'confirmed') return confirmTutor(r, tutor, `Trung tâm ghép với ${tutor.name}`, { alert: '' });
    return save(r, { tutorId: tutor.id, alert: '' }, `Trung tâm đổi sang ${tutor.name}`);
  }
  throw new BookingError('Thao tác không hợp lệ');
});

// ---------- Chạy nền mỗi phút ----------
const tick = () => exclusive(async () => {
  const t = Date.now();
  const live = await db.findWhere('tutorRequests', (r) => r.auto && !['expired', 'cancelled'].includes(r.stage));
  for (const r of live) {
    try {
      if (r.stage === 'awaiting_payment' && (t - Date.parse(r.due.at) > PAY_WITHIN || Date.parse(r.trialAt) - t < 3 * HOUR)) {
        if (r.due.paid) { if (!r.alert) await raise(r, `Khách mới chuyển ${vnd(r.due.paid)}, còn thiếu tiền mà đã quá hạn.`); }
        else await save(r, { stage: 'expired', status: 'closed', due: null }, 'Quá hạn thanh toán');
      } else if (r.stage === 'awaiting_tutor' && r.offer && Date.parse(r.offer.expiresAt) < t) {
        await dropOffer(r.id, r.offer.id, `${await nameOf(r.offer.tutorId)} không trả lời đúng hạn`);
      } else if (r.stage === 'confirmed' && Date.parse(r.trialAt) + LESSON_MS < t) {
        await save(r, { stage: 'trial_done' });
        mailCustomer(r, 'Buổi học thử thế nào?', ['Bạn thấy hợp thì chọn học tiếp, chưa hợp thì đổi gia sư khác, không mất phí đổi.'], 'Học tiếp hoặc đổi gia sư');
      } else if (canRenew(r) && !r.renewNotified) {
        await save(r, { renewNotified: true });
        mailCustomer(r, 'Sắp hết gói học, đóng tháng tiếp nhé', [`Gói học hiện tại của bạn đến ngày ${when(r.renewAt)}.`], 'Đóng học phí tháng tiếp');
      }
    } catch (e) { console.error(`[gia sư] xử lý đơn ${r.code} lỗi:`, e.message); }
  }
});
function start() {
  setInterval(() => tick().catch((e) => console.error('[gia sư]', e.message)), 60 * 1000).unref();
}

// ---------- Dữ liệu trả về ----------
const nextPay = (r) => (r.due && !['expired', 'cancelled'].includes(r.stage)
  ? { kind: r.due.kind, sessions: r.due.sessions, amount: r.due.amount, paid: r.due.paid, ...transferInfo({ amount: r.due.amount - r.due.paid, code: r.code }), note: '' } : null);

async function customerView(r, publicTutor) {
  const tutor = await db.find('tutors', r.tutorId || (r.offer && r.offer.tutorId) || r.wantedTutorId);
  return {
    code: r.code, stage: canDecide(r) ? 'trial_done' : r.stage, name: r.name, subject: r.subject, mode: r.mode, area: r.area, tutorKind: r.tutorKind,
    trialAt: r.trialAt, price: r.price, tutor: tutor ? publicTutor(tutor) : null, changeAsked: !!(r.changeAsked && r.alert), tutorPending: r.stage === 'awaiting_tutor' && !r.offer,
    payment: nextPay(r), renewAt: r.renewAt || '', canRenew: canRenew(r) && !r.due
  };
}

async function tutorView(tutor) {
  const mine = await db.findWhere('tutorRequests', (r) => r.auto && ((r.stage === 'awaiting_tutor' && r.offer && r.offer.tutorId === tutor.id)
    || (r.tutorId === tutor.id && ['confirmed', 'trial_done', 'studying'].includes(r.stage))));
  return {
    name: tutor.name, paused: !!tutor.paused, availability: tutor.availability || [],
    classes: mine.sort((a, b) => String(a.trialAt).localeCompare(String(b.trialAt))).map((r) => ({
      id: r.id, stage: r.stage, subject: r.subject, learner: r.learner, mode: r.mode, area: r.area, message: r.message, trialAt: r.trialAt,
      expiresAt: r.offer ? r.offer.expiresAt : '',
      // Tên và số điện thoại của khách chỉ hiện sau khi gia sư nhận lớp.
      ...(r.stage === 'awaiting_tutor' ? {} : { name: r.name, phone: r.phone })
    }))
  };
}

module.exports = {
  status, isOn, match, book, receive, byToken, continueLessons, changeTutor, tutorByToken, answer, adminAction,
  customerView, tutorView, checkTrialAt, ensurePortal, portalUrl, start, tick, acceptDeadline, BookingError
};
