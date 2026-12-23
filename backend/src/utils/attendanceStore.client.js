/* Thay Firebase bằng máy chủ web trong trang điểm danh (nối vào cuối file HTML khi nơi lưu = máy chủ, xem routes/classroom.js).
 * Ứng dụng chỉ chạm tới kho dữ liệu qua window.cloudDoc / cloudSetDoc / cloudOnSnapshot, nên cung cấp đúng 3 hàm đó.
 * - Lưu: gửi kèm số phiên bản; máy khác vừa lưu trước thì gộp 3 chiều rồi gửi lại.
 * - Nhận: hỏi 4 giây/lần, chờ lúc không ai đang gõ mới vẽ lại màn hình.
 * - Lớp đang mở (activeClassId) là của riêng từng máy. */
(function () {
  /* global appData:writable, state:writable */
  var BASE = __BASE__;
  var TOKEN = __TOKEN__;
  var M = window.hskAttendanceMerge;
  var version = 0;
  var base = null; // JSON của bản mới nhất đã nhận hoặc đã lưu
  var listener = null;
  var fresh = null; // bản mới từ máy chủ, chờ người dùng ngừng gõ mới nhận
  var redraw = false; // đã gộp phần máy khác sửa, cần vẽ lại
  var saving = null;
  var dirty = false;
  var started = false;

  var OPEN_KEY = 'hsk_open_class'; // lớp đang mở của tab này, để tải lại trang vẫn ở đúng lớp
  var openClass = function (v) {
    try { if (v === undefined) return sessionStorage.getItem(OPEN_KEY); sessionStorage.setItem(OPEN_KEY, v || ''); } catch (e) { /* trình duyệt chặn */ }
    return null;
  };
  var clone = function (v) { return JSON.parse(JSON.stringify(v)); };
  /** Bản gửi lên: mọi dòng có mã riêng để gộp đúng, không kèm lớp đang mở. */
  function outgoing() {
    M.ensureIds(appData);
    var app = clone(appData);
    app.activeClassId = null;
    return app;
  }

  function notice(text) {
    var el = document.getElementById('hsk-store-note');
    if (!text) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'hsk-store-note';
      el.setAttribute('role', 'alert');
      el.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9999;max-width:92vw;padding:10px 16px;border-radius:12px;background:#7f1d1d;color:#fff;font:600 14px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)';
      document.body.appendChild(el);
    }
    el.textContent = text;
  }

  /** Token hết hạn (đăng nhập lại ở tab khác): xin trang bên ngoài token mới, không mất phần đang sửa. */
  window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data && typeof e.data.hskClassroomToken === 'string') TOKEN = e.data.hskClassroomToken;
  });

  function call(method, query, body) {
    return fetch(BASE + '/data' + (query || ''), {
      method: method, headers: { 'Content-Type': 'application/json', 'X-Classroom-Token': TOKEN }, body: body && JSON.stringify(body)
    }).then(function (r) {
      if (r.status === 204) return null;
      return r.json().then(function (d) {
        if (r.status === 401) {
          window.parent.postMessage('hsk-classroom-token', '*'); // chỉ là lời xin, không kèm dữ liệu
          notice('Phiên đăng nhập đã hết. Mở tab mới đăng nhập lại hsk360.com.vn, trang này sẽ tự chạy tiếp.' + (dirty ? ' Đừng đóng trang, còn phần chưa lưu.' : ''));
          throw new Error('hết phiên');
        }
        if (r.status === 403) { // vừa bị thu quyền: xoá dữ liệu khỏi màn hình
          listener = null; dirty = false;
          document.body.textContent = d.error;
          document.body.style.cssText = 'padding:48px 24px;font:600 18px/1.5 system-ui,sans-serif;text-align:center;color:#1f2937;background:#fff';
          throw new Error('hết phiên');
        }
        if (!r.ok && !d.conflict) throw new Error(d.error || 'lỗi ' + r.status);
        return d;
      });
    });
  }

  function accept(d) { version = d.version; d.app.activeClassId = null; base = JSON.stringify(d.app); }

  function deliver() {
    var app = JSON.parse(base);
    var open = started ? appData.activeClassId : openClass();
    app.activeClassId = open && app.classes[open] ? open : null;
    started = true;
    redraw = false;
    listener({ exists: function () { return true; }, data: function () { return { appData: app }; }, metadata: { fromCache: false } });
  }

  function idle() {
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return false;
    var modal = document.getElementById('modal-container');
    return !(modal && modal.children.length);
  }

  function push() {
    var mine = outgoing();
    var text = JSON.stringify(mine);
    dirty = false;
    if (text === base) { notice(''); return Promise.resolve(); } // chỉ mở lớp khác, không có gì để lưu
    return call('PUT', '', { base: version, app: mine }).then(function (d) {
      if (d.conflict) {
        var merged = M.merge3(JSON.parse(base), mine, d.conflict.app);
        accept(d.conflict);
        // Thay dữ liệu trong bộ nhớ của ứng dụng bằng bản đã gộp, kèm cả phần vừa sửa trong lúc chờ mạng.
        var open = appData.activeClassId;
        var now = M.merge3(mine, outgoing(), merged);
        now.activeClassId = open && now.classes[open] ? open : null;
        appData = now;
        if (now.activeClassId) state = now.classes[open];
        redraw = true;
        return push();
      }
      version = d.version;
      base = text;
      notice('');
      return null;
    }).catch(function (e) { dirty = !!listener; throw e; });
  }

  /** Mỗi lúc chỉ 1 lần gửi; sửa thêm trong lúc gửi thì gửi tiếp bản mới nhất. */
  function save() {
    if (!listener) return Promise.resolve();
    openClass(appData.activeClassId);
    dirty = true;
    fresh = null; // bản chờ đã cũ so với lần lưu này, lần hỏi sau lấy lại
    if (saving) return saving;
    saving = push().catch(function (e) {
      if (e.message !== 'hết phiên') notice('Chưa lưu được, đang thử lại. Đừng đóng trang này.');
      console.warn('Lưu điểm danh:', e);
    }).then(function () { saving = null; });
    return saving;
  }

  /** Vẽ bản mới khi không ai đang gõ. */
  function show() {
    if (dirty || saving || (started && !idle())) return;
    if (fresh) { accept(fresh); fresh = null; redraw = true; }
    if (redraw) deliver();
  }

  function poll() {
    if (!listener || saving) return;
    if (dirty) { save(); return; }
    var asked = version;
    call('GET', '?since=' + (fresh ? fresh.version : version)).then(function (d) {
      if (saving || dirty || version !== asked) return; // vừa có lần lưu, câu trả lời này đã cũ
      notice('');
      if (d) fresh = d;
      show();
    }).catch(function (e) {
      var el = document.querySelector('.au-load');
      if (el && e.message !== 'hết phiên') el.textContent = 'Mạng đang yếu, đang thử tải lại dữ liệu…';
      console.warn('Tải điểm danh:', e);
    });
  }

  window.addEventListener('beforeunload', function (e) { if (dirty || saving) { e.preventDefault(); e.returnValue = ''; } });

  function init() {
    window.cloudUser = { uid: 'hsk360' };
    window.cloudDb = {};
    window.cloudAppId = 'hsk360';
    window.cloudDoc = function () { return 'main'; };
    window.cloudSetDoc = save;
    window.cloudOnSnapshot = function (ref, next) { listener = next; poll(); setInterval(poll, 4000); return function () { listener = null; }; };
    window.useCloud = true;
    window.startApp();
  }
  // File HTML tự gọi initCloud() để mở Firebase: thay bằng hàm rỗng và không cho gán lại, Firebase không bao giờ chạy.
  Object.defineProperty(window, 'initCloud', { get: function () { return function () {}; }, set: function () {} });
  init();
}());
