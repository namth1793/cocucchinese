/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Khuôn HSK 4: nút "Trình chiếu" có sẵn chỉ phóng chữ to 1,5 lần rồi vẫn phải cuộn trang dài. Ở đây:
 *  1. Khi trình chiếu, mỗi lần chỉ hiện MỘT mục (một từ, một bài khoá, một điểm ngữ pháp, một câu hỏi), cỡ chữ tự
 *     phóng vừa màn hình; có thanh ◀ ▶ (hoặc phím mũi tên), bắt đầu từ mục đang đọc. Mục dài thì ▶ cuộn tiếp.
 *  2. Nút nổi "Trình chiếu", "拼音" không còn che chữ: 拼音 lên thanh đầu trang.
 *  3. Điện thoại: thanh đầu trang gọn còn một dòng, XP xuống phần giới thiệu.
 * Dùng chính các thẻ của file (không chép ra bản khác) nên nút nghe, câu hỏi, chấm điểm vẫn chạy như thường. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var view = $('view'), pm = $('pm'), pm2 = $('pm2'), fab = $('fab'), subs = $('subtabs'), tabs = $('maintabs');
  var hdr = document.querySelector('.hdr'), hero = document.querySelector('.hero');
  if (window.__hskShow || !view || !pm || !pm2 || !fab || !subs || !tabs || !hdr) return;
  window.__hskShow = true;

  var BAR = 54; // chiều cao thanh điều khiển
  var root = document.documentElement, body = document.body;
  var css = document.createElement('style');
  css.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}'
    + '#pm2{display:none!important}'
    + '.hdr #fab{position:static;font-size:.85rem;padding:.3rem .6rem;border-radius:.8rem}'
    + '.hskinfo{display:flex;gap:.5rem;margin:0 0 .6rem}'
    + '@media(max-width:700px){'
    + '.hdr{flex-wrap:nowrap;gap:.35rem;padding:.4rem .6rem}'
    + '.hdr .lt{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.95rem}.hdr .lt small{display:none}'
    + '.hdr .ib,.hdr #fab{flex:none;padding:.3rem .5rem;font-size:.85rem}'
    + 'body:not(.present) #pm{font-size:0}body:not(.present) #pm::before{content:"📽 Chiếu";font-size:.85rem}'
    + '.wrap{padding:.6rem .7rem 3rem}.hero h1{font-size:1.2rem;line-height:1.4}.hero p{font-size:.85rem;margin-bottom:.5rem}'
    + '.card{padding:.9rem .85rem;border-radius:1.1rem}'
    // Thẻ từ mới: chữ Hán lên trên, ví dụ rộng hết thẻ.
    + '.vc{grid-template-columns:minmax(0,1fr);gap:.3rem}.vz{display:flex;align-items:center;gap:.7rem;text-align:left}}'
    // --- đang trình chiếu ---
    + '.hsksbar{display:none}'
    + 'body.hsks{padding-bottom:' + BAR + 'px;min-height:100vh}'
    + 'body.hsks .hdr,body.hsks .wrap>*:not(#view){display:none!important}'
    + 'body.hsks .wrap{max-width:none;padding:10px 14px;min-height:calc(100vh - ' + BAR + 'px);box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr);align-content:center}'
    + 'body.hsks #view{gap:0}'
    + 'body.hsks #view>*:not(.hsk-cur){display:none!important}'
    + 'body.hsks .hsk-cur{margin:0;width:100%;max-width:1700px;justify-self:center;box-sizing:border-box}'
    + 'body.hsks .hsk-one .q:not(.hsk-q),body.hsks .hsk-one .hsk-side{display:none!important}'
    + 'body.hsks .hsk-one .q{border:0;margin:0;padding:0}'
    + 'body.hsks .hsk-intro .q{display:none!important}'
    + 'body.hsks .sld{width:min(100%,calc((100vh - ' + (BAR + 90) + 'px)*16/9));margin:0 auto;box-sizing:border-box}'
    + 'body.hsks .hsk-cur>.note:last-child{display:none}'
    // Các nút này trong file có cỡ chữ cố định, không phóng theo.
    + 'body.hsks .hsk-cur .btn2{font-size:.8rem}body.hsks .hsk-cur .mt button,body.hsks .hsk-cur .opts button:not(.hz){font-size:.95rem}'
    + 'body.hsks .fcwrap{max-width:min(90vw,34rem)}'
    + 'body.hsks .hsksbar{display:flex;position:fixed;left:0;right:0;bottom:0;height:' + BAR + 'px;z-index:40;box-sizing:border-box;'
    + 'align-items:center;justify-content:center;gap:8px;padding:6px 10px;background:#233B5D;font:700 15px "Be Vietnam Pro",system-ui,sans-serif}'
    + '.hsksbar button,.hsksbar select{height:40px;min-width:40px;border:0;border-radius:10px;padding:0 10px;background:#fff;color:#233B5D;font:inherit;white-space:nowrap;cursor:pointer}'
    + '.hsksbar button:disabled{opacity:.4}.hsksbar .hskx{background:#C00000;color:#fff}.hsksbar .hskn{color:#fff;min-width:56px;text-align:center}'
    + '.hsksbar .hskgo{min-width:64px;background:#2E9E44;color:#fff}.hsksbar .on{background:#FFE08A}'
    + '@media(max-width:700px){.hsksbar{gap:5px;padding:6px;font-size:13px}.hsksbar button{flex:none;min-width:34px;padding:0 6px}.hsksbar .hskgo{min-width:40px}'
    + '.hsksbar select{flex:0 1 110px;min-width:0;padding:0 4px;font-size:13px}.hsksbar .hskn{min-width:36px}.hsksbar .hskw{display:none}}';
  document.head.appendChild(css);

  hdr.appendChild(fab);
  // XP, sao: màn hình hẹp thì chuyển xuống phần giới thiệu, màn hình rộng thì để ở thanh đầu trang.
  var pills = [].slice.call(hdr.querySelectorAll('.pill')), info = document.createElement('div');
  info.className = 'hskinfo';
  var narrow = window.matchMedia('(max-width:700px)');
  function placePills() {
    if (narrow.matches && hero) { pills.forEach(function (p) { info.appendChild(p); }); hero.appendChild(info); }
    else { pills.forEach(function (p) { hdr.insertBefore(p, pm); }); if (info.parentNode) info.parentNode.removeChild(info); }
  }
  placePills();
  if (narrow.addEventListener) narrow.addEventListener('change', placePills);

  var bar = document.createElement('div');
  bar.className = 'hsksbar';
  bar.innerHTML = '<select aria-label="Chọn phần"></select><button type="button" class="hskgo" data-go="-1" aria-label="Mục trước">◀</button><span class="hskn"></span>'
    + '<button type="button" class="hskgo" data-go="1" aria-label="Mục sau">▶</button><button type="button" data-py>拼音</button>'
    + '<button type="button" data-size="-1" aria-label="Chữ nhỏ hơn">A−</button><button type="button" data-size="1" aria-label="Chữ to hơn">A+</button>'
    + '<button type="button" class="hskx" data-x>✕<span class="hskw"> Thoát</span></button>';
  body.appendChild(bar);
  var pick = bar.querySelector('select'), count = bar.querySelector('.hskn'), goes = bar.querySelectorAll('.hskgo');

  var on = false, items = [], at = 0, scale = 1, start = 0, key = '', fitted = false;
  var mainTab = function () { var b = tabs.querySelector('.on'); return b ? b.getAttribute('data-m') : ''; };
  var subTab = function () { var b = subs.querySelector('.on'); return b ? b.getAttribute('data-s') : ''; };

  /** Danh sách mục của phần đang mở: { el: thẻ, q: câu hỏi trong thẻ (nếu chiếu từng câu), intro: phần đầu/kết quả } */
  function list() {
    var out = [], quiz = /^(practice|test)$/.test(mainTab());
    [].forEach.call(view.children, function (el) {
      if (el.classList.contains('chips') || !el.textContent.trim()) return;
      var qs = quiz && !el.classList.contains('q') ? el.querySelectorAll('.q') : [];
      if (qs.length < 2) { out.push({ el: el }); return; }
      out.push({ el: el, intro: true });
      [].forEach.call(qs, function (q) { out.push({ el: el, q: q }); });
      out.push({ el: el, intro: true, end: true }); // làm xong quay lại phần đầu để xem điểm, làm lại
    });
    return out;
  }
  function firstOnScreen() {
    if (window.scrollY < 40) return 0;
    var top = hdr.getBoundingClientRect().bottom + window.innerHeight * 0.25, all = list();
    for (var i = 0; i < all.length; i += 1) {
      if (all[i].intro) continue;
      if ((all[i].q || all[i].el).getBoundingClientRect().bottom > top) return i;
    }
    return 0;
  }

  function clear() {
    [].forEach.call(view.querySelectorAll('.hsk-cur,.hsk-one,.hsk-intro,.hsk-q,.hsk-side'), function (e) {
      e.classList.remove('hsk-cur', 'hsk-one', 'hsk-intro', 'hsk-q', 'hsk-side');
    });
  }
  /** Phóng chữ to nhất mà mục vẫn vừa màn hình; mục dài quá thì giữ cỡ dễ đọc và cho cuộn. */
  function fit() {
    if (!on || !items[at]) return;
    var W = root.clientWidth, room = window.innerHeight - BAR - 24, el = items[at].el;
    var small = W < 700, lo = small ? 16 : 22, hi = small ? 34 : 60;
    var fits = function (px) {
      root.style.fontSize = px + 'px';
      return el.getBoundingClientRect().height <= room && el.scrollWidth <= el.clientWidth + 2 && root.scrollWidth <= W + 2;
    };
    if (mainTab() === 'pres') { root.style.fontSize = '16px'; return; }
    fitted = fits(lo);
    if (fitted) {
      for (var i = 0; i < 6; i += 1) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    }
    root.style.fontSize = Math.max(12, lo * scale) + 'px';
  }
  function maxScroll() { return Math.max(0, root.scrollHeight - window.innerHeight); }
  function paint() {
    count.textContent = items.length > 1 ? (at + 1) + '/' + items.length : '';
    var alone = items.length < 2 && maxScroll() < 8;
    goes[0].style.display = goes[1].style.display = alone ? 'none' : '';
    goes[0].disabled = at === 0 && window.scrollY < 8;
    goes[1].disabled = at >= items.length - 1 && window.scrollY >= maxScroll() - 8;
    bar.querySelector('[data-py]').classList.toggle('on', !body.classList.contains('nopy'));
  }
  function show(i, atEnd) {
    at = Math.max(0, Math.min(items.length - 1, i));
    clear();
    var it = items[at];
    if (it) {
      it.el.classList.add('hsk-cur');
      if (it.intro) it.el.classList.add('hsk-intro');
      if (it.q) {
        it.el.classList.add('hsk-one');
        it.q.classList.add('hsk-q');
        // Ẩn tiêu đề, thanh tiến độ... nằm cạnh câu đang chiếu.
        for (var p = it.q; p !== it.el; p = p.parentElement) {
          [].forEach.call(p.parentElement.children, function (s) { if (s !== p && !s.classList.contains('q')) s.classList.add('hsk-side'); });
        }
      }
    }
    fit();
    window.scrollTo(0, atEnd ? maxScroll() : 0);
    paint();
  }
  function go(step) {
    var y = window.scrollY, page = window.innerHeight - BAR - 70;
    if (step > 0 && y < maxScroll() - 8) window.scrollTo(0, y + page);
    else if (step < 0 && y > 8) window.scrollTo(0, y - page);
    else if (items[at + step]) show(at + step, step < 0);
    paint();
  }
  function fillPick() {
    pick.innerHTML = '';
    [].forEach.call(subs.querySelectorAll('[data-s]'), function (b) {
      var o = document.createElement('option');
      o.value = b.getAttribute('data-s'); o.textContent = b.textContent; o.selected = b.classList.contains('on');
      pick.appendChild(o);
    });
    pick.style.display = pick.options.length ? '' : 'none';
  }
  // Báo cho trang web bên ngoài ẩn các thanh của nó (iPhone không cho file trong khung mở toàn màn hình).
  function tell(state) { try { window.parent.postMessage({ hsk360: 'present', on: state }, '*'); } catch (e) { /* mở file trực tiếp */ } }

  function enter() {
    on = true; scale = 1; items = list(); key = mainTab() + '/' + subTab();
    body.classList.add('hsks');
    fillPick(); show(start); tell(true);
  }
  function leave() {
    var it = items[at];
    on = false; clear();
    body.classList.remove('hsks');
    root.style.fontSize = '';
    tell(false);
    if (it) window.scrollTo(0, Math.max(0, (it.q || it.el).getBoundingClientRect().top + window.scrollY - hdr.offsetHeight - 10));
  }

  pm.addEventListener('click', function () { if (!on) start = firstOnScreen(); }, true);
  new MutationObserver(function () {
    var now = body.classList.contains('present');
    if (now && !on) enter(); else if (!now && on) leave();
  }).observe(body, { attributes: true, attributeFilter: ['class'] });

  // File vẽ lại nội dung (đổi phần, làm lại, lọc từ): lập lại danh sách mục, giữ chỗ đang chiếu nếu vẫn là phần cũ.
  var wait = null;
  new MutationObserver(function () {
    if (!on || wait) return;
    wait = setTimeout(function () {
      wait = null;
      if (!on) return;
      var old = items[at], k = mainTab() + '/' + subTab(), next = list(), same = -1;
      next.forEach(function (n, i) { if (old && same < 0 && n.el === old.el && n.q === old.q && !!n.end === !!old.end) same = i; });
      items = next;
      if (same >= 0 && k === key) {
        at = same;
        if (fitted && maxScroll() > 8) fit(); // vừa hiện lời giải: thu chữ lại cho vừa
        paint();
        return;
      }
      if (k !== key) { key = k; fillPick(); at = 0; }
      show(at);
    }, 60);
  }).observe(view, { childList: true, subtree: true });

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-go')) go(Number(b.getAttribute('data-go')));
    else if (b.hasAttribute('data-py')) { fab.click(); fit(); paint(); }
    else if (b.hasAttribute('data-size')) { scale = Math.max(0.6, Math.min(2, scale + 0.15 * Number(b.getAttribute('data-size')))); fit(); paint(); }
    else if (b.hasAttribute('data-x')) pm.click();
    b.blur();
  });
  pick.addEventListener('change', function () {
    var b = [].filter.call(subs.querySelectorAll('[data-s]'), function (x) { return x.getAttribute('data-s') === pick.value; })[0];
    pick.blur();
    if (b) b.click();
  });
  document.addEventListener('keydown', function (e) {
    if (!on || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
    if (e.key === 'Escape') { pm.click(); return; }
    if (items.length < 2 && maxScroll() < 8) return; // "Bài giảng", "Thẻ ghi nhớ" tự nhận phím mũi tên
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });
  window.addEventListener('scroll', function () { if (on) paint(); }, { passive: true });
  var sized = null;
  window.addEventListener('resize', function () { if (on) { clearTimeout(sized); sized = setTimeout(function () { fit(); paint(); }, 120); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on) fit(); });
})();
