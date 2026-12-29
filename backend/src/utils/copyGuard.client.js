/*
 * Chống sao chép trong khung bài học, bài kiểm tra, đề thi (chèn ĐẦU file lúc phục vụ, xem copyGuard.js).
 * Ô học viên gõ câu trả lời vẫn chọn, chép, dán bình thường. Nút tải / nút chép có sẵn trong file vẫn chạy.
 */
(function () {
  var outside = !/^https?:$/.test(location.protocol);
  try { outside = outside || window.top === window.self; } catch (e) { /* khác tên miền: đang nằm trong khung */ }
  if (outside) {
    // Bản đã lưu về máy, hoặc mở rời khỏi trang web: không hiện nội dung.
    document.documentElement.innerHTML = '<body style="font:18px/1.6 sans-serif;padding:40px;text-align:center">Bài học này chỉ xem được trên <a href="https://hsk360.com.vn">hsk360.com.vn</a></body>';
    window.stop();
    return;
  }
  var css = document.createElement('style');
  css.textContent = '*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}'
    + 'input,textarea,[contenteditable]:not([contenteditable="false"]),[contenteditable]:not([contenteditable="false"]) *{-webkit-user-select:text!important;user-select:text!important}'
    + '@media print{html,body{display:none!important}}';
  document.head.appendChild(css);

  var inField = function (e) {
    var t = e.target && e.target.nodeType === 3 ? e.target.parentElement : e.target;
    return !!(t && t.closest && t.closest('input,textarea,[contenteditable]:not([contenteditable="false"])'));
  };
  var block = function (e) { if (!inField(e)) e.preventDefault(); };
  ['contextmenu', 'copy', 'cut', 'selectstart'].forEach(function (n) { document.addEventListener(n, block, true); });
  // Kéo ảnh ra ngoài để lưu. Thẻ kéo thả của bài tập (draggable="true") vẫn kéo được.
  document.addEventListener('dragstart', function (e) {
    if (!inField(e) && !(e.target.closest && e.target.closest('[draggable="true"]'))) e.preventDefault();
  }, true);
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    var cmd = e.ctrlKey || e.metaKey;
    if (k === 'f12' || (cmd && ['s', 'u', 'p'].indexOf(k) >= 0)
      || (cmd && (e.shiftKey || e.altKey) && ['i', 'j', 'c'].indexOf(k) >= 0)
      || (cmd && ['a', 'c', 'x'].indexOf(k) >= 0 && !inField(e))) e.preventDefault();
  }, true);
})();
