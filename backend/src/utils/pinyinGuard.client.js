/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Phần "Nghe gõ pinyin / nhìn hình gõ pinyin" chỉ nhận pinyin. Học sinh để bàn phím tiếng Trung, gõ ra chữ Hán thì
 * câu nào cũng bị tính sai (0/12) và ô bị khoá, tưởng là web không chấm. Nên: thấy chữ Hán trong ô pinyin thì nhắc
 * ngay dưới ô, và chưa cho nộp tới khi sửa lại. Không tự tính chữ Hán là đúng, vì nút "Gợi ý" hiện sẵn chữ Hán. */
(function () {
  var HAN = /[\u3400-\u9fff]/;
  var SUBMIT = /nộp bài|chấm/i;
  var isPinyinBox = function (el) {
    return !!el && el.tagName === 'INPUT' && /^\s*gõ pinyin/i.test(el.placeholder || '') && !/chữ hán/i.test(el.placeholder);
  };
  var wrong = function (el) { return !el.readOnly && !el.disabled && el.offsetParent !== null && HAN.test(el.value); };

  function note(el) {
    var next = el.nextElementSibling;
    var box = next && next.className === 'hsk-py-note' ? next : null;
    if (!wrong(el)) { if (box) box.remove(); return; }
    if (box) return;
    box = document.createElement('div');
    box.className = 'hsk-py-note';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'margin-top:.4rem;padding:.55rem .8rem;border-radius:.8rem;background:#FFF4D6;border:2px solid #E9A91C;color:#7A4B00;font-size:1rem;font-weight:700;line-height:1.45';
    box.textContent = '⚠️ Câu này gõ pinyin, không gõ chữ Hán. Em đổi sang bàn phím tiếng Anh rồi gõ có dấu (qìchē) hoặc gõ số thanh (qi4che1).';
    el.insertAdjacentElement('afterend', box);
  }

  function onType(e) { if (!e.isComposing && isPinyinBox(e.target)) note(e.target); }
  document.addEventListener('input', onType, true);
  document.addEventListener('change', onType, true);
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (isPinyinBox(el)) setTimeout(function () { note(el); }, 0);
  }, true);

  // Nghe ở window để chạy trước mọi script khác của trang.
  window.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn || !SUBMIT.test(btn.textContent || '')) return;
    var bad = [].filter.call(document.querySelectorAll('input'), function (el) { return isPinyinBox(el) && wrong(el); });
    if (!bad.length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    bad.forEach(note);
    bad[0].scrollIntoView({ block: 'center' });
    bad[0].focus({ preventScroll: true });
  }, true);
}());
