/* Chạy BÊN TRONG mọi file HTML bài học, đề thi (chèn ĐẦU file - xem resultCapture.js).
 * Theo ý trung tâm (2/1/2027): cả web chỉ dùng một logo, là logo ở trang chủ. File bài học tự mang logo riêng
 * (logo cũ quyển sách cam, chữ "HSK360", ô "360") hoặc không có logo: thay / thêm ngay lúc mở, file gốc không đổi,
 * bài tải lên sau này cũng tự đổi.
 * Dùng phần hình và chữ HSK360 của logo đó, cỡ nhỏ: người dùng dặn logo nhỏ thôi để không che, không bị che trên điện thoại.
 * Dòng chữ nhỏ bên dưới logo bỏ đi vì cỡ này không đọc được.
 * Khuôn "Sách bài tập" (#hd .brand) do exposeState.js lo, ở đây bỏ qua. */
(function () {
  if (window.__hskLogo || !window.MutationObserver || !document.documentElement) return;
  window.__hskLogo = true;
  var MARK = '__MARK__';
  var WORD = /^hsk\s*360\s*✨?$/i;

  var css = document.createElement('style');
  css.textContent = '.hsklg{display:block;flex:none;line-height:0}.hsklg img{display:block!important;width:auto;height:3.2rem;max-width:100%;object-fit:contain}'
    + '.hsklg-s img{height:2.4rem}@media(max-width:700px){.hsklg img{height:2.4rem}.hsklg-s img.hsklg-i{height:1.7rem!important}img[alt="HSK360"]:not([width]),.hsklg-img{height:2.2rem!important;width:auto!important}}.side .logo img[alt^="HSK360"]{height:3.2rem!important;width:auto!important}@media(max-width:700px){.side .logo img[alt^="HSK360"]{height:2.2rem!important}}body.sbc .sb .hsklg{display:none}.hsklg-off.hsklg-off.hsklg-off{display:none!important}'
    + 'body.dark .hsklg{background:#fff;border-radius:.6rem;padding:.2rem}'
    + '.sb .brand .hsklg{margin:0 auto}.sb>.logo.hsklg-col{display:flex;flex-direction:column;align-items:center;gap:.3rem}'
    + '.hsklg-plain{background:none!important;padding:0!important}';
  document.documentElement.appendChild(css);

  function box(doc, small) {
    var b = doc.createElement('span'), i = doc.createElement('img');
    b.className = 'hsklg' + (small ? ' hsklg-s' : '');
    i.className = 'hsklg-i';
    i.alt = 'HSK360';
    i.src = MARK;
    b.appendChild(i);
    return b;
  }
  function each(root, sel, fn) { [].forEach.call(root.querySelectorAll(sel), fn); }
  function text(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }

  /* Cột bên trái: <aside class="sb"><div class="brand">. Logo, chữ thương hiệu cũ ẩn đi, thêm logo chung. */
  function sidebar(brand) {
    if (brand.querySelector('.hsklg')) return;
    each(brand, '.logo,.hsklogo,.brandsub,img', function (el) { el.classList.add('hsklg-off'); });
    brand.insertBefore(box(document), brand.firstChild);
    var title = brand.querySelector('.lgt'); // "Luyện viết CNN": tên bộ đề, giữ lại dưới logo
    if (title && !title.closest('.hsklg-off')) brand.style.flexWrap = 'wrap';
  }
  /* Khuôn HSK 4: <div class="logo"><b>HSK360</b><span>HSK4 · Bài 1</span></div>. */
  function hsk4(el) {
    var b = el.querySelector('b');
    if (!b || el.querySelector('.hsklg') || !WORD.test(text(b))) return;
    b.classList.add('hsklg-off');
    el.insertBefore(box(document), b);
    el.classList.add('hsklg-col');
  }
  /* Chữ "HSK360" đứng làm logo trên thanh đầu trang; "HSK360 · KIỂM TRA" giữ phần sau. */
  function word(el) {
    if (el.querySelector('.hsklg,img') || el.closest('.sb,#hd')) return;
    var t = text(el), rest = t.replace(/^hsk\s*360\s*/i, '');
    if (rest === t || (!WORD.test(t) && !/^·/.test(rest))) return;
    el.textContent = '';
    el.appendChild(box(document, true));
    el.classList.add('hsklg-plain');
    rest = rest.replace(/^(·|✨)\s*/, '');
    if (rest) { el.style.display = 'flex'; el.style.alignItems = 'center'; el.style.gap = '.6rem'; el.appendChild(document.createTextNode(rest)); }
  }
  /* Khung "Giải mã chữ Hán" là trang riêng nằm trong bài: ô vuông "360". */
  function inner(frame) {
    var doc = null;
    try { doc = frame.contentDocument; } catch (e) { /* khung của trang khác */ }
    if (!doc || !doc.body) return;
    each(doc, '.brand .logo', function (el) {
      if (text(el) !== '360') return;
      el.textContent = '';
      el.style.cssText = 'background:none;box-shadow:none;width:auto;height:auto;border-radius:0';
      var i = doc.createElement('img');
      i.alt = 'HSK360'; i.src = MARK; i.style.cssText = 'display:block;height:40px;width:auto';
      el.appendChild(i);
      var name = el.parentNode.querySelector('.bt b');
      if (name && WORD.test(text(name))) name.style.display = 'none';
    });
  }
  /* Ảnh logo đặt ở chỗ khác (thanh đầu trang, chân trang, khung chào). */
  function image(img) {
    if (img.closest('.hsklg,#hd .brand,.rx-logo,.hsklg-off') || img.src === MARK) return;
    if (!/^(logo )?hsk\s*360/i.test(img.alt) && !img.matches('.hlogo')) return;
    if (img.getAttribute('src')) { img.src = MARK; img.classList.add('hsklg-img'); }
  }

  function run() {
    each(document, '.sb .brand', function (b) { if (b.nextSibling || document.readyState !== 'loading') sidebar(b); });
    each(document, '.sb>.logo', hsk4);
    each(document, '.logo .mark', function (m) { // sách bài tập HSK 3 bài 2: chữ "HSK360›››" kèm dòng khẩu hiệu
      var el = m.closest('.logo');
      if (el.querySelector('.hsklg') || !/^hsk\s*360/i.test(text(m))) return;
      el.textContent = '';
      el.appendChild(box(document, true));
    });
    each(document, '.logo,.brand', word);
    each(document, 'img', image);
  }
  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; run(); });
  }
  // Chỉ theo dõi trong lúc file đang tải, và chỉ xét khi có thẻ mới (không theo dõi chữ: iPhone hết bộ nhớ, xem exposeState.js).
  var watch = new MutationObserver(soon);
  watch.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () {
    watch.disconnect();
    run();
  });
  addEventListener('load', function () {
    run();
    // Đề thi không có logo trên thanh đầu trang (đề ở mục "Ôn đề" đã có sẵn, xem reviewExtra.client.js).
    var bar = document.querySelector('.topbar-right');
    if (bar && !document.querySelector('.rx-logo,.hsklg')) bar.appendChild(box(document, true));
    var top = document.querySelector('.topbar .t');
    if (top && !document.querySelector('.rx-logo,.hsklg,img[alt="HSK360"]')) top.parentNode.insertBefore(box(document, true), top);
  });
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IFRAME') inner(e.target);
  }, true);
})();
