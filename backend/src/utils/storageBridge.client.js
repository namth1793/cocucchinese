/* Chạy BÊN TRONG file HTML bài học, TRƯỚC mọi script của file (máy chủ chèn ngay sau thẻ <head>,
 * xem resultCapture.js). Thay localStorage của file bằng một kho riêng của từng học viên, lưu trên
 * máy chủ, để tiến độ / điểm / "điểm cao nhất" mà file tự ghi không mất khi thoát ra, kể cả khi:
 *  - trình duyệt chặn localStorage trong khung bài học (khung bị cô lập -> lỗi SecurityError),
 *  - học viên đổi máy, đổi trình duyệt, xoá dữ liệu duyệt web.
 * __STATE__ do máy chủ điền: dữ liệu đã lưu của học viên cho file này (null = chưa có).
 * Mỗi lần file ghi dữ liệu, gửi toàn bộ kho lên trang web (postMessage); trang web lưu lên máy chủ. */
(function () {
  if (window.parent === window || window.__hskStore) return;
  window.__hskStore = true;

  var saved = __STATE__;
  var MAX = 500000;
  var data = {};
  var real = null;
  try { real = window.localStorage; real.getItem('__hsk'); } catch (e) { real = null; }

  if (saved && typeof saved === 'object') {
    Object.keys(saved).forEach(function (k) { if (typeof saved[k] === 'string') data[k] = saved[k]; });
  } else if (real) {
    // Lần đầu dùng kho mới: mang theo tiến độ cũ file đã ghi trên máy này (nếu có).
    try {
      for (var i = 0; i < real.length; i += 1) {
        var key = real.key(i);
        // Bài đang làm dở của file khác (xem resume.client.js): không mang theo.
        if (key.indexOf('__hsk360_resume') === 0 && key !== '__hsk360_resume:' + location.pathname) continue;
        data[key] = real.getItem(key);
      }
      if (JSON.stringify(data).length > MAX) data = {};
    } catch (e) { data = {}; }
  }

  // Làm lúc chưa đăng nhập rồi mới đăng nhập: bài làm đó nằm trên máy, đưa vào tài khoản (1 lần rồi xoá khỏi máy).
  var guestKey = '__hsk360_resume:' + location.pathname;
  var fromGuest = false;
  try {
    if (real && real.getItem(guestKey) !== null) {
      data[guestKey] = real.getItem(guestKey);
      real.removeItem(guestKey);
      fromGuest = true;
      window.__hskFromGuest = true; // resume.client.js: bài đã nộp thì nộp lại để điểm vào tài khoản
    }
  } catch (e) { /* bỏ qua */ }

  var timer = null;
  var dirty = fromGuest || (!saved && Object.keys(data).length > 0);
  function flush() {
    clearTimeout(timer); timer = null;
    if (!dirty) return;
    dirty = false;
    try {
      if (JSON.stringify(data).length > MAX) return;
      window.parent.postMessage({ hsk360: 'storage', data: data }, '*');
    } catch (e) { /* không làm hỏng bài học */ }
  }
  function changed() {
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(flush, 300);
  }

  var has = function (k) { return Object.prototype.hasOwnProperty.call(data, k); };
  var store = {
    getItem: function (k) { k = String(k); return has(k) ? data[k] : null; },
    setItem: function (k, v) { if (window.__hskReplay) return; k = String(k); v = String(v); if (data[k] !== v) { data[k] = v; changed(); } },
    removeItem: function (k) { k = String(k); if (has(k)) { delete data[k]; changed(); } },
    clear: function () { if (Object.keys(data).length) { data = {}; changed(); } },
    key: function (i) { var ks = Object.keys(data); return i >= 0 && i < ks.length ? ks[i] : null; }
  };
  Object.defineProperty(store, 'length', { configurable: true, get: function () { return Object.keys(data).length; } });

  // Cho cả kiểu viết localStorage.ten = ... / localStorage['ten'].
  var api = typeof Proxy === 'function' ? new Proxy(store, {
    get: function (t, p) { if (p in t || typeof p !== 'string') return t[p]; return store.getItem(p); },
    set: function (t, p, v) { if (p in t) return false; store.setItem(p, v); return true; },
    deleteProperty: function (t, p) { store.removeItem(p); return true; },
    has: function (t, p) { return p in t || has(String(p)); },
    ownKeys: function () { return Object.keys(data); },
    getOwnPropertyDescriptor: function (t, p) {
      return has(p) ? { value: data[p], writable: true, enumerable: true, configurable: true } : undefined;
    }
  }) : store;

  try {
    Object.defineProperty(window, 'localStorage', { configurable: true, enumerable: true, get: function () { return api; } });
  } catch (e) { return; }

  window.__hskStoreFlush = flush; // resume.client.js gọi ngay sau khi ghi tiến độ lúc thoát
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  if (dirty) setTimeout(flush, 1000);
}());
