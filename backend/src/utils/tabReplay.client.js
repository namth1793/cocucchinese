/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file, trước resume.client.js - xem resultCapture.js).
 * Khuôn "BaiTapTuongTac / SGK": mỗi thẻ (Nghe, Dịch, Bài tập ôn tập...) dựng câu hỏi trộn ngẫu nhiên trong #panel
 * và giữ bài làm trong biến kín, nên không đọc thẳng ra được. Cách giữ bài:
 *  - thay Math.random bằng bộ sinh số có "hạt giống", nên dựng lại thẻ với cùng hạt giống sẽ ra đúng các câu cũ;
 *  - ghi lại từng thao tác của học sinh trong thẻ (bấm nút nào, gõ chữ gì);
 *  - mở lại thẻ thì dựng với hạt giống cũ rồi làm lại các thao tác đó ngay lập tức, không phát tiếng, không ghi điểm lần nữa.
 * Lúc làm lại mà thấy nút không khớp chữ thì dừng (file đã được thay bản khác). */
(function () {
  if (window.__hskTabs || !document.getElementById('inner')) return;
  // Từ mới và chữ Hán không có gì để giữ; trò chơi chạy theo đồng hồ nên không làm lại được.
  var KEEP = /^#bai\d+-(listen|translate|order|gx|quiz)$/;
  if (![].some.call(document.scripts, function (s) { return /function viewLesson\(n,tab\)/.test(s.textContent) && /function tQuiz\(P,L\)/.test(s.textContent); })) return;

  var MAX_LOG = 1500;
  var REDO = /làm lại|làm đề mới|đề khác|bắt đầu lại|chơi lại/i;
  // Nút chỉ đổi cách hiện (ẩn pinyin / nghĩa, trình chiếu): không phải bài làm, không ghi, và
  // không đếm khi đánh số nút (có file tự gỡ nút pinyin sau khi dựng thẻ).
  var VIEW_ONLY = /(ẩn|hiện) (pinyin|nghĩa)|trình chiếu/i;
  var CONTROLS = 'button,input,textarea,select,label,summary,a,[role=button]';
  var realRandom = Math.random;
  var newSeed = function () { return Math.floor(realRandom() * 4294967296) || 1; };
  var state = newSeed();
  Math.random = function () { // mulberry32
    state = (state + 0x6D2B79F5) | 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  var tabs = {}; // '#bai9-quiz' -> { s: hạt giống lúc dựng, log: [...], done }
  var panel = document.getElementById('panel');
  var replaying = false;
  var worked = ''; // thẻ vừa làm gần nhất: mở lại bài thì về đây, dù lúc thoát đang xem thẻ khác
  var here = function () { return KEEP.test(location.hash) ? location.hash : ''; };
  var controls = function () { var p = document.getElementById('panel'); return p ? [].filter.call(p.querySelectorAll(CONTROLS), function (el) { return !VIEW_ONLY.test(el.textContent); }) : []; };
  var textOf = function (el) { return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16); };

  /** Chạy fn mà file không phát được tiếng và không ghi được điểm / lịch sử. */
  function quietly(fn) {
    var media = window.HTMLMediaElement && HTMLMediaElement.prototype;
    var play = media && media.play;
    var put = window.Storage && Storage.prototype.setItem;
    var scroll = window.scrollTo;
    var into = Element.prototype.scrollIntoView;
    replaying = true;
    window.__hskReplay = true; // storageBridge.client.js bỏ qua lệnh ghi
    if (media) media.play = function () { return Promise.resolve(); };
    if (put) Storage.prototype.setItem = function () {};
    window.scrollTo = function () {};
    Element.prototype.scrollIntoView = function () {};
    try { fn(); } finally {
      if (media) media.play = play;
      if (put) Storage.prototype.setItem = put;
      window.scrollTo = scroll;
      Element.prototype.scrollIntoView = into;
      window.__hskReplay = false;
      replaying = false;
    }
  }

  function replay(rec) {
    var log = rec.log;
    var n = 0;
    quietly(function () {
      for (; n < log.length; n += 1) {
        var a = log[n];
        var el = controls()[a[1]];
        if (!el) break;
        state = a[2];
        if (a[0] === 'c') {
          if (textOf(el) !== a[3]) break;
          el.click();
        } else if (a[0] === 'k') {
          el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        } else {
          el.value = a[3];
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
    if (n < log.length) { rec.log = log.slice(0, n); rec.done = false; }
    if (rec.done) window.__hskRestored = true; // điểm này đã lưu rồi, resultCapture.client.js không lưu lại
  }

  // Mở 1 thẻ: đặt hạt giống TRƯỚC khi file dựng thẻ (gọi từ đoạn script chèn đầu file, xem resultCapture.js),
  // làm lại thao tác SAU khi dựng xong.
  window.__hskBeforeTab = function () {
    var h = here();
    state = h && tabs[h] ? tabs[h].s : newSeed();
    if (h && !tabs[h]) tabs[h] = { s: state, log: [] };
  };
  window.addEventListener('hashchange', function () {
    panel = document.getElementById('panel');
    var h = here();
    if (h && panel && tabs[h] && tabs[h].log.length) replay(tabs[h]);
  });

  var pending = null; // { h, rec, entry, seed, again }: thao tác vừa bấm, chờ file xử lý xong
  document.addEventListener('click', function (e) {
    if (replaying) return;
    var h = here();
    var el = e.target.closest ? e.target.closest(CONTROLS) : null;
    var seed = newSeed();
    var p = document.getElementById('panel');
    pending = null;
    if (!h || !tabs[h]) { state = seed; return; }
    var rec = tabs[h];
    var i = el && p && p.contains(el) ? controls().indexOf(el) : -1;
    // Bấm lại đúng thẻ đang mở: file dựng thẻ mới tinh, phải trả lại bài đang làm.
    // Chưa có thẻ nào (đang ở màn hình nhập tên của file) cũng vậy: thẻ sắp được dựng lần đầu.
    var again = !p || (i < 0 && !!el && el.matches('.tab.on,.grp.on'));
    state = again ? rec.s : seed;
    pending = { h: h, rec: rec, seed: seed, again: again, entry: i >= 0 && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !VIEW_ONLY.test(el.textContent) && !el.closest('details') ? ['c', i, seed, textOf(el)] : null, redo: !!el && REDO.test(textOf(el)) };
  }, true);
  window.addEventListener('click', function () {
    var x = pending;
    pending = null;
    if (!x || replaying) return;
    var p = document.getElementById('panel');
    if (p !== panel) { // file vừa dựng lại cả thẻ mà không đổi địa chỉ
      panel = p;
      if (x.again) { replay(x.rec); return; }
      if (here() === x.h) tabs[x.h] = { s: x.seed, log: [] };
      return;
    }
    if (!x.entry || here() !== x.h) return; // nút chuyển sang thẻ khác thì không ghi
    if (x.redo) x.rec.done = false;
    worked = x.h;
    if (x.rec.log.length < MAX_LOG) x.rec.log.push(x.entry);
  });

  function typed(e) {
    if (replaying) return;
    var h = here();
    var el = e.target;
    if (!h || !tabs[h] || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    var i = controls().indexOf(el);
    if (i < 0) return;
    worked = h;
    var log = tabs[h].log;
    var prev = log[log.length - 1];
    if (prev && prev[0] === 'i' && prev[1] === i) { prev[3] = el.value; return; } // gõ tiếp cùng 1 ô: chỉ giữ chữ cuối
    if (log.length < MAX_LOG) log.push(['i', i, newSeed(), el.value]);
  }
  document.addEventListener('input', typed, true);
  document.addEventListener('change', typed, true);
  document.addEventListener('keydown', function (e) {
    if (replaying || e.key !== 'Enter' || e.isComposing) return;
    var h = here();
    if (!h || !tabs[h] || !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var i = controls().indexOf(e.target);
    if (i < 0) return;
    state = newSeed();
    if (tabs[h].log.length < MAX_LOG) tabs[h].log.push(['k', i, state]);
  }, true);

  window.__hskTabs = {
    /** null = chưa làm gì. */
    snapshot: function () {
      var out = {};
      Object.keys(tabs).forEach(function (h) { if (tabs[h].log.length) out[h] = tabs[h]; });
      return Object.keys(out).length ? { h: here() || worked, tabs: out } : null;
    },
    /** Thẻ đang mở có bài chưa nộp xong. */
    busy: function () { var r = tabs[here()]; return !!r && r.log.length > 0 && !r.done; },
    done: function () { var r = tabs[here()]; return !!r && !!r.done; },
    gotResult: function () { var r = tabs[here()]; if (r) r.done = true; },
    restore: function (snap) {
      Object.keys(snap.tabs || {}).forEach(function (h) { if (KEEP.test(h) && snap.tabs[h].log) tabs[h] = snap.tabs[h]; });
      worked = snap.h || '';
      // Về đúng thẻ đang làm; không thêm bước vào nút lùi.
      if (snap.h && tabs[snap.h] && location.hash !== snap.h) location.replace(snap.h);
    },
    redo: function () {
      var h = here();
      var on = document.querySelector('.tab.on');
      if (!h || !on) return;
      tabs[h] = { s: newSeed(), log: [] };
      on.click();
    }
  };
}());
