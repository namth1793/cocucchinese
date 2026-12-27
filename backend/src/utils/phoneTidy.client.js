/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Trên điện thoại: ẩn các nút không cần ở thanh đầu trang (Trình chiếu, sao, điểm, chuông, cỡ chữ, tải lại, quay lại vì
 * trang web đã có nút riêng) và mọi nút "Trình chiếu" trong bài. Máy tính, iPad giữ nguyên.
 * Phần "Bài giảng" (slide) không đụng tới. */
(function () {
  if (window.__hskPhone) return;
  window.__hskPhone = true;
  var css = document.createElement('style');
  css.textContent = '@media(max-width:700px){'
    + '.hdr .stats,.hdr .stp,.topbar .stp,.topbar #bell,.dbar:has(.hsk-pres),.hdr .pill,.hdr #back,.hdr #reload,.hdr #bell,.hdr #fm,.hdr #fp,.hdr #pm,.hdr #present,.hdr #presAll,.hdr #presb,'
    + '#top .present,#top #snd,#top #fsm,#top #fsp,#top #bBack,#btnPresent,.hsk-pres{display:none!important}}';
  document.head.appendChild(css);

  // Nút trình chiếu trong thân bài không có tên chung giữa các khuôn: nhận theo chữ ghi trên nút.
  var small = window.matchMedia('(max-width:700px)'), wait = null;
  function slides() {
    var on = document.querySelector('#maintabs .on,.maintabs .on,.sb button.on');
    return !!on && /bài giảng/i.test(on.textContent);
  }
  function scan() {
    wait = null;
    if (!small.matches || slides()) return;
    [].forEach.call(document.querySelectorAll('button'), function (b) {
      var hit = /^[^\p{L}]*Trình chiếu/iu.test(b.textContent) && !/thoát/i.test(b.textContent);
      if (hit !== b.classList.contains('hsk-pres')) b.classList.toggle('hsk-pres', hit);
    });
  }
  function later() { if (!wait) wait = setTimeout(scan, 80); }
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  if (small.addEventListener) small.addEventListener('change', later);
  scan();
})();
