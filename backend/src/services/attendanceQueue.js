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

module.exports = { cleanProfile, enqueueOrder, pending, markSynced };
