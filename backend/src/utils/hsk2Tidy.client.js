/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js). Chỉ cho các bài HSK 2.
 * Mọi màn hình: bỏ thanh Điểm / ngày / sao. Nút A− A+ chỉ còn trên máy tính.
 * Điện thoại (tới 700px): thanh đầu còn một dòng (menu, tên bài, 拼音 - nút 拼音 không đè lên câu hỏi nữa); tên bài lớn chỉ hiện ở
 * mục Từ mới; các tab con và Phần 1 / Phần 2 hiện đủ, không bị cắt; bỏ các dòng chỉ dành cho máy chiếu; nút nhỏ được nới ra. */
(function () {
  /* global S, render:writable */
  var bar = document.querySelector('.hdr'), py = document.getElementById('pyToggle');
  if (window.__hskTidy || !/HSK 2 · Bài \d+/.test(document.title) || !bar || !py || !document.getElementById('partbar')) return;
  window.__hskTidy = true;
  var css = document.createElement('style');
  var P = '@media(max-width:700px){';
  css.textContent = '.hdr .stats{display:none!important}.subtabs{flex-wrap:wrap}@media(max-width:999px){.hdr #fm,.hdr #fp{display:none!important}}'
    + P + '.hdr{flex-wrap:nowrap!important}.hdr .lt small,.hdr #play,.gtool,.bar .streak{display:none!important}'
    + '.hdr .hb,.hdr .fab{min-width:44px;height:44px!important}'
    + '.hdr .fab{position:static!important;flex:none;padding:0 .8rem!important;border-radius:.9rem!important;box-shadow:0 2px 6px rgba(40,80,130,.1)!important}'
    + 'body:not([data-tab="vocab"]) .hero{display:none}.hero{margin-bottom:.5rem!important}.hero h1{font-size:1.2rem!important}.hero p{font-size:.9rem!important}'
    + '.subtabs{flex-wrap:wrap;overflow:visible!important;gap:.45rem!important}'
    + '.subtabs button{flex:1 1 auto!important;padding:.5rem .6rem!important;font-size:.92rem;min-height:44px}'
    + 'body[data-main="learn"] #subtabs button{padding:.5rem .4rem!important;font-size:.88rem}body[data-main="learn"] #subtabs button:nth-child(3),body[data-main="learn"] #subtabs button:nth-child(4){order:1}'
    + '.opts:has(>:nth-child(4):last-child){display:grid!important;grid-template-columns:1fr 1fr}.opts.long:has(>:nth-child(4):last-child){grid-template-columns:1fr}'
    + '#partbar button,body[data-main="test"] #subtabs button{flex:1 1 0!important;white-space:normal;text-wrap:balance;line-height:1.25}'
    + '.bar{flex-wrap:nowrap!important}.bar #again{padding:.45rem .7rem!important;font-size:.9rem;white-space:nowrap;min-height:44px}'
    + 'body[data-tab="vocab"] #view>.card>h2+p{display:none}'
    + '.spk.mini{width:44px!important;height:44px!important}'
    + '.ex .hz+.spk.mini{vertical-align:middle;margin-left:.3rem}'
    + '}';
  document.head.appendChild(css);

  var small = window.matchMedia('(max-width:700px)');
  function place() {
    if (small.matches) bar.appendChild(py); else document.body.appendChild(py);
  }
  if (small.addEventListener) small.addEventListener('change', place);
  place();

  function mark() {
    document.body.dataset.main = S.main;
    document.body.dataset.tab = S.sub;
  }
  var before = render;
  render = function () { before.apply(this, arguments); mark(); };
  mark();
})();
