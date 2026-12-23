const crypto = require('crypto');
const db = require('../db');

/**
 * Học viên đã thanh toán chờ được thêm vào bảng "Thông Tin Học Viên Tổng" của trang điểm danh.
 * Dữ liệu điểm danh nằm trên Firebase của chính file HTML (máy chủ không ghi thẳng vào đó được an toàn),
 * nên máy chủ chỉ giữ hàng chờ; script nối vào trang điểm danh lúc admin/GV mở sẽ gộp vào bằng
 * hàm lưu của chính ứng dụng rồi báo lại (xem routes/classroom.js, utils/attendanceSync.client.js).
 */
const PROFILE_FIELDS = ['dob', 'parent', 'address', 'goal', 'schedule'];

/** Thông tin thêm học viên điền lúc đăng ký mua khoá (đều không bắt buộc). */
function cleanProfile(body) {
  const out = {};
  for (const k of PROFILE_FIELDS) {
    const v = String((body && body[k]) || '').trim().slice(0, 200);
    if (v) out[k] = v;
  }
  return out;
}

const vnd = (n) => (typeof n === 'number' ? `${n.toLocaleString('vi-VN')}đ` : '');

/** Đơn vừa được xác nhận đã thanh toán -> thêm 1 dòng chờ (mỗi đơn chỉ 1 lần). */
async function enqueueOrder(order, level) {
  if ((await db.findWhere('attendanceQueue', (q) => q.orderId === order.id))[0]) return;
  const p = order.profile || {};
  const course = level ? level.name : '';
  await db.insert('attendanceQueue', {
    orderId: order.id,
    student: {
      name: order.name, dob: p.dob || '', sessions: '', parent: p.parent || '', phone: order.phone || '',
      address: p.address || '', fee: vnd(order.amount),
      goal: [course, p.goal].filter(Boolean).join(' · '), schedule: p.schedule || ''
    },
    syncedAt: null
  });
}

const pending = async () => db.findWhere('attendanceQueue', (q) => !q.syncedAt);

async function markSynced(ids) {
  const now = new Date().toISOString();
  const done = [];
  for (const id of ids) {
    const item = await db.find('attendanceQueue', id);
    if (item && !item.syncedAt) {
      await db.update('attendanceQueue', id, { syncedAt: now });
      await db.update('orders', item.orderId, { attendanceSyncedAt: now }).catch(() => {});
      done.push(id);
    }
  }
  return done;
}

// ---------- Khách mới từ web -> "Học viên đang tư vấn" và "Học viên gia sư" ----------
// Không cần hàng chờ riêng: đọc thẳng bản ghi gốc, đã gộp xong thì ghi attendanceSig lên bản ghi đó.
const LEADS = { consultation: 'consultations', tutoring: 'tutorRequests' };
const MAX_PER_SYNC = 100;
const VIA = { zalo: 'Zalo', facebook: 'Facebook', phone: 'gọi điện' };
const cut = (v, n) => String(v || '').trim().slice(0, n);

function consultationRow(c) {
  return {
    name: c.name, phone: c.phone, dob: '', stage: c.status === 'new' ? 'moi' : 'dang',
    status: [
      `Từ web: ${cut(c.interest, 80) || 'đăng ký tư vấn'}`, cut(c.message, 400),
      `Liên hệ qua ${VIA[c.contactVia] || 'Zalo'}${c.email ? `, email ${c.email}` : ''}`, cut(c.note, 200)
    ].filter(Boolean).join('\n')
  };
}

const TUTOR_STAGE = { trial_done: 'hocthu', confirmed: 'hocthu', studying: 'danghoc', expired: 'nghi', cancelled: 'nghi' };
function tutoringStage(r) {
  if (r.status === 'closed') return 'nghi';
  if (r.auto) return TUTOR_STAGE[r.stage] || 'moi';
  return r.status === 'matched' ? 'hocthu' : 'moi';
}

function tutoringRow(r, tutors) {
  const tutor = tutors.find((t) => t.id === r.tutorId);
  return {
    name: r.name, phone: r.phone, learner: cut(r.learner, 100), goal: cut(r.subject, 80),
    mode: r.mode === 'hanoi' ? `Tại nhà${r.area ? `: ${cut(r.area, 150)}` : ''}` : 'Online',
    schedule: r.trialAt
      ? `Học thử ${new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(r.trialAt))}`
      : cut(r.schedule, 200),
    tutor: tutor ? `${tutor.name} (${tutor.phone})` : '',
    fee: r.price ? `${vnd(r.price)}/buổi` : '', sessions: '', stage: tutoringStage(r),
    note: [cut(r.message, 400), r.email ? `Email: ${r.email}` : ''].filter(Boolean).join('\n')
  };
}

const sigOf = (row) => crypto.createHash('sha1').update(JSON.stringify(row)).digest('hex').slice(0, 16);

/**
 * Khách chưa vào trang điểm danh (khách đã đóng từ trước thì bỏ qua). Đơn gia sư đổi trạng thái / có gia sư
 * thì gửi lại với known = true: trang điểm danh cập nhật dòng cũ, dòng đã bị xoá tay thì không thêm lại.
 */
async function pendingLeads() {
  const [consultations, requests, tutors] = await Promise.all([
    db.findWhere('consultations', (c) => c.status !== 'closed' && !c.attendanceSig),
    db.all('tutorRequests'), db.all('tutors')
  ]);
  const out = consultations.map((c) => ({ kind: 'consultation', id: c.id, at: c.createdAt, known: false, row: consultationRow(c) }));
  requests.filter((r) => r.attendanceSig || r.status !== 'closed')
    .forEach((r) => out.push({ kind: 'tutoring', id: r.id, at: r.createdAt, known: !!r.attendanceSig, old: r.attendanceSig, row: tutoringRow(r, tutors) }));
  return out.map((x) => ({ ...x, sig: sigOf(x.row) })).filter((x) => x.old !== x.sig)
    .sort((a, b) => String(a.at).localeCompare(String(b.at))).slice(0, MAX_PER_SYNC)
    .map(({ old, ...x }) => x);
}

async function markLeads(items) {
  let count = 0;
  for (const x of items) {
    const collection = x && LEADS[x.kind];
    if (collection && /^[0-9a-f]{16}$/.test(x.sig) && (await db.update(collection, String(x.id), { attendanceSig: x.sig }))) count += 1;
  }
  return count;
}

module.exports = { cleanProfile, enqueueOrder, pending, markSynced, pendingLeads, markLeads };
