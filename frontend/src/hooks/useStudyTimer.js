import { useEffect } from 'react';
import api from '../api/client';

/**
 * Đếm thời gian học thật trong lúc học viên mở bài học (chỉ khi tab đang hiển thị).
 * - Đã đăng nhập: gửi lên máy chủ mỗi 30 giây (máy chủ tự giới hạn, không thổi phồng được).
 * - Khách học thử: lưu trên máy này (localStorage) để hiện "hồ sơ học thử" ở trang chủ;
 *   khi khách đăng ký/đăng nhập, hồ sơ thật bắt đầu tính trên tài khoản.
 */
const TICK = 30;
export const GUEST_STUDY_KEY = 'hsk360_guest_study';

const vnDate = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

export function readGuestStudy() {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_STUDY_KEY) || 'null');
    if (v && typeof v === 'object') return { seconds: v.seconds || 0, days: v.days || {}, lessons: v.lessons || [] };
  } catch { /* bỏ qua dữ liệu hỏng */ }
  return { seconds: 0, days: {}, lessons: [] };
}

function addGuestStudy(lessonId, seconds) {
  const v = readGuestStudy();
  const day = vnDate();
  v.seconds += seconds;
  v.days[day] = (v.days[day] || 0) + seconds;
  if (!v.lessons.includes(lessonId)) v.lessons.push(lessonId);
  try { localStorage.setItem(GUEST_STUDY_KEY, JSON.stringify(v)); } catch { /* bộ nhớ đầy: bỏ qua */ }
}

/** timedPageId: file không tự chấm điểm, máy chủ đếm riêng thời gian mở file để tính đã học xong. */
export default function useStudyTimer(lessonId, user, timedPageId = '') {
  useEffect(() => {
    if (!lessonId) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (user) api.post(`/progress/${lessonId}/ping`, { seconds: TICK, ...(timedPageId ? { timedPageId } : {}) }).catch(() => {});
      else addGuestStudy(lessonId, TICK);
    }, TICK * 1000);
    return () => clearInterval(id);
  }, [lessonId, user, timedPageId]);
}

/** Hồ sơ học thử của khách (chuỗi ngày, phút học, số bài) - tính từ dữ liệu trên máy này. */
export function guestProfile() {
  const v = readGuestStudy();
  const days = Object.keys(v.days).filter((d) => v.days[d] >= 60);
  const set = new Set(days);
  const shift = (key, n) => { const d = new Date(`${key}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const today = vnDate();
  let cur = set.has(today) ? today : shift(today, -1);
  let streak = 0;
  while (set.has(cur)) { streak += 1; cur = shift(cur, -1); }
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = shift(today, -weekday);
  return {
    currentStreak: streak,
    activeDays: Array.from({ length: 7 }, (_, i) => set.has(shift(monday, i))),
    totalMinutes: Math.round(v.seconds / 60),
    lessonsStudied: v.lessons.length,
    hasData: v.seconds >= 60
  };
}
