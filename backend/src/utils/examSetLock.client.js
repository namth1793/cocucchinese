/* Chạy BÊN TRONG file bộ đề, TRƯỚC mọi script của file (xem examSetLock.js). Nội dung đề khoá đã bị bỏ ở máy chủ;
 * phần này chỉ lo giao diện: đánh dấu 🔒 và khi bấm vào đề khoá thì báo trang web hiện bảng liên hệ mở khoá. */
(function () {
  var lock = __LOCK__;
  var names = {};
  lock.locked.forEach(function (e) { names[e.id] = e.name; });
  var isLocked = function (id) { return Object.prototype.hasOwnProperty.call(names, id); };
  var tell = function (msg) { try { window.parent.postMessage(msg, '*'); } catch (e) { /* bỏ qua */ } };
  tell({ hsk360: 'locked-set', free: lock.free.length, total: lock.total });

  var papers = lock.kind === 'papers';
  var not = function (attr) { return lock.free.map(function (id) { return ':not([' + attr + '="' + id + '"])'; }).join(''); };
  var css = papers
    ? '.card[data-e]' + not('data-e') + '{opacity:.78}'
      + '.card[data-e]' + not('data-e') + ' .go{font-size:0}'
      + '.card[data-e]' + not('data-e') + ' .go::after{content:"🔒 Mở khoá";font-size:16px}'
    : ['[data-go]' + not('data-go'), '#tl [data-n]' + not('data-n'), '[data-pn]'].map(function (s) {
      return s + '{opacity:.7}' + s + ' small::after{content:" 🔒"}';
    }).join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Đề đã làm trước khi bị khoá: máy chủ không gửi đáp án nữa nên đừng để file chấm lại thành 0 điểm. Dữ liệu cũ vẫn còn nguyên.
  try {
    var hidden = function (key) { var m = /:e:(.+)$/.exec(String(key)); return !!m && isLocked(m[1]); };
    var ls = window.localStorage;
    var native = typeof Storage === 'function' && ls instanceof Storage;
    var target = native ? Storage.prototype : ls;
    var read = target.getItem;
    Object.defineProperty(target, 'getItem', { configurable: true, writable: true, value: function (k) { return hidden(k) ? null : read.call(this, k); } });
  } catch (e) { /* trình duyệt chặn localStorage: file cũng không đọc được gì */ }

  function lockedAt(el) {
    var b = el.closest(papers ? '[data-e]' : '[data-go],#tl [data-n],[data-pn]');
    if (b) {
      if (b.hasAttribute('data-pn')) return { name: 'Phần nhìn tranh mô tả' };
      var id = b.getAttribute(papers ? 'data-e' : b.hasAttribute('data-go') ? 'data-go' : 'data-n');
      return isLocked(id) ? { name: names[id] } : null;
    }
    var drill = papers && el.closest('[data-bo]');
    if (drill && (lock.emptyDrills || []).indexOf(drill.getAttribute('data-bo').replace(/-\d+$/, '')) >= 0) return { name: 'Phần luyện dạng bài này' };
    // Mục "Dàn ý từng đề": các đề xếp cùng thứ tự với danh sách, đề miễn phí đứng đầu.
    var d = papers && el.closest('summary') && el.closest('details.dy');
    if (d) {
      var at = [].indexOf.call(document.querySelectorAll('details.dy'), d) - lock.free.length;
      if (at >= 0 && lock.locked[at]) return { name: lock.locked[at].name };
    }
    return null;
  }
  document.addEventListener('click', function (e) {
    var hit = e.target && e.target.closest && lockedAt(e.target);
    if (!hit) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    tell({ hsk360: 'locked', name: hit.name });
  }, true);

  // Mở thẳng bằng địa chỉ (#mã-đề): đưa về danh sách.
  function guard(e) {
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { return; }
    if (!papers || !isLocked(id)) return;
    if (e) e.stopImmediatePropagation();
    location.hash = '';
  }
  window.addEventListener('hashchange', guard);
  guard();
}());
