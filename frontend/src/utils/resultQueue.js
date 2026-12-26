import api from '../api/client';

/**
 * Hàng chờ lưu điểm: điểm vừa làm xong được ghi vào máy TRƯỚC, gửi lên máy chủ sau, lưu được rồi mới xoá.
 * Nhờ vậy điểm không mất khi rớt mạng, máy chủ đang khởi động lại, phiên đăng nhập hết hạn (bị đá về trang
 * đăng nhập), hay làm bài khi chưa đăng nhập: đăng nhập xong là web tự lưu nốt (components/ResultSync.jsx).
 */
const KEY = 'hsk360_result_queue';
const DAY = 24 * 3600 * 1000;
const KEEP_OWN = 14 * DAY;
const KEEP_GUEST = 7 * DAY; // bài làm lúc chưa đăng nhập thuộc về người đăng nhập đầu tiên trên máy trong 7 ngày
const MAX_ITEMS = 30;
const TIMEOUT = 60 * 1000;

let memory = null; // trình duyệt chặn / hết chỗ lưu: giữ tạm trong trang đang mở
const listeners = new Set();

function read() {
  let list = memory;
  if (!list) {
    try { list = JSON.parse(localStorage.getItem(KEY)); } catch (e) { list = null; }
  }
  const now = Date.now();
  return (Array.isArray(list) ? list : []).filter((x) => now - x.at < (x.userId ? KEEP_OWN : KEEP_GUEST));
}

function write(list) {
  // Bản chụp bài làm nặng (tới 1,5 MB): hết chỗ thì bỏ bản chụp của bài cũ trước, điểm luôn được giữ.
  const slim = list.slice(-MAX_ITEMS).map((x) => ({ ...x }));
  for (let i = 0; i <= slim.length; i += 1) {
    try {
      if (slim.length) localStorage.setItem(KEY, JSON.stringify(slim)); else localStorage.removeItem(KEY);
      memory = null;
      return;
    } catch (e) {
      if (i < slim.length) slim[i].body = { ...slim[i].body, snapshot: '' };
    }
  }
  memory = list.slice(-MAX_ITEMS);
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16)));

/** body: nội dung gửi /test-results; progress: { lessonId, ... } để ghi thêm vào tiến độ bài học (nếu có). */
export function addResult({ userId, body, progress }) {
  const item = { id: newId(), userId: userId || null, at: Date.now(), body, progress: progress || null };
  write([...read(), item]);
  return item.id;
}

const mine = (user) => (x) => x.userId === user.id || (!x.userId && user.role === 'student');
const remove = (id) => write(read().filter((x) => x.id !== id));
export const waitingCount = () => read().length;

/** Lỗi có thể hết khi thử lại: mất mạng, máy chủ bận / lỗi, quá nhiều lượt gọi, phiên hết hạn. */
const canRetry = (err) => !err?.response || [401, 408, 429].includes(err.response.status) || err.response.status >= 500;

async function send(item) {
  // id do máy học viên đặt: gửi lại lần nữa (lần trước lưu được nhưng mất mạng lúc nhận trả lời) không bị ghi 2 lần.
  const { data: result } = await api.post('/test-results', { ...item.body, clientId: item.id }, { timeout: TIMEOUT });
  let progress = null;
  if (item.progress) {
    const { lessonId, ...rest } = item.progress;
    try {
      progress = (await api.post(`/progress/${lessonId}/html-result`, rest, { timeout: TIMEOUT })).data;
    } catch (err) { if (canRetry(err)) throw err; }
  }
  return { result, progress };
}

let running = null;
/** Gửi mọi điểm đang chờ của học viên này, lần lượt từng bài. */
export function flushResults(user) {
  if (!user) return Promise.resolve();
  const turn = async () => {
    for (const item of read().filter(mine(user))) {
      let event;
      try {
        event = { id: item.id, status: 'saved', ...(await send(item)) };
        remove(item.id);
      } catch (err) {
        const retry = canRetry(err);
        if (!retry) remove(item.id);
        event = { id: item.id, status: 'error', retry, message: retry ? '' : err.response.data?.error || 'Chưa lưu được kết quả' };
      }
      listeners.forEach((fn) => fn(event));
      if (event.retry) return; // máy chủ / mạng đang lỗi: để lần sau gửi tiếp
    }
  };
  running = (running || Promise.resolve()).then(turn, turn);
  return running;
}

export function onResultSent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
