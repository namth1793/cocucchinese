/* Chạy BÊN TRONG file HTML tải lên (nối vào cuối file - xem resultCapture.js).
 * Tự chỉnh cho vừa màn hình điện thoại / iPad: file chỉ làm cho máy tính, hoặc có chỗ quá rộng, thường bị cắt mất
 * phần bên phải. File đã vừa màn hình thì KHÔNG bị đụng tới. Các bước, dừng ngay khi đã vừa:
 *  1. Tìm phần tử có nội dung thò ra ngoài màn hình (bỏ qua hộp vốn cuộn ngang được, băng chuyền, ngăn kéo đang cất).
 *  2. Dàn lại đúng những chỗ đó: ảnh co theo khung, bảng cuộn ngang, cột chia lại, chữ tự xuống dòng.
 *  3. Vẫn chưa vừa (vd. bố cục đặt toạ độ cố định): thu nhỏ cả trang theo bề ngang màn hình.
 * Chỉ gắn thuộc tính data-hskfit và một thẻ <style>, nên gỡ ra được khi xoay máy; file gốc không bị sửa. */
(function () {
  if (window.__hskFit || !document.body) return;
  window.__hskFit = true;

  var MAX_WIDTH = 1400; // rộng hơn iPad Pro nằm ngang: màn hình máy tính, để nguyên
  var SLACK = 3; // lệch vài điểm ảnh do làm tròn thì bỏ qua
  var MIN_ZOOM = 0.3;
  var MEDIA = /^(IMG|VIDEO|CANVAS|SVG|IFRAME|OBJECT|EMBED)$/i;
  var FIELD = /^(INPUT|TEXTAREA|SELECT|BUTTON)$/;
  var root = document.documentElement;

  var css = document.createElement('style');
  css.textContent = '[data-hskfit~=box]{min-width:min(100%,var(--hskfit-min,0px))!important;max-width:100%!important;box-sizing:border-box!important}'
    + 'img[data-hskfit~=media],video[data-hskfit~=media],canvas[data-hskfit~=media],svg[data-hskfit~=media]{max-width:100%!important;height:auto!important}'
    + '[data-hskfit~=media]{min-width:0!important;max-width:100%!important}'
    + '[data-hskfit~=text]{white-space:normal!important;overflow-wrap:anywhere!important}'
    + '[data-hskfit~=break]{overflow-wrap:anywhere!important}'
    + '[data-hskfit~=pre]{white-space:pre-wrap!important;overflow-wrap:anywhere!important}'
    + '[data-hskfit~=table]{display:block!important;min-width:0!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch}'
    + '[data-hskfit~=wrap]{flex-wrap:wrap!important}'
    + '[data-hskfit~=grid]{grid-template-columns:var(--hskfit-cols)!important}'
    + '[data-hskfit~=cell]{grid-column:auto!important}';
  document.head.appendChild(css);

  var marks = function (el) { return (el.getAttribute('data-hskfit') || '').split(' ').filter(Boolean); };
  /** Gắn cách chỉnh; false = đã gắn từ trước, tức cách này không đủ. */
  function mark(el, name) {
    var m = marks(el);
    if (m.indexOf(name) >= 0) return false;
    el.setAttribute('data-hskfit', m.concat(name).join(' '));
    return true;
  }
  function reset() {
    [].forEach.call(document.querySelectorAll('[data-hskfit]'), function (el) {
      el.removeAttribute('data-hskfit');
      el.style.removeProperty('--hskfit-cols');
      el.style.removeProperty('--hskfit-min');
    });
    document.body.style.removeProperty('zoom');
  }

  var width = function () { return root.clientWidth || window.innerWidth; };
  var parentOf = function (el) { return el.parentElement; };

  /** Phần tử đang chạy hiệu ứng (trượt vào, rơi xuống...) chưa đứng yên, chưa xét. */
  function moving(el) {
    return !!el.getAnimations && el.getAnimations().some(function (a) { return a.playState === 'running'; });
  }

  /** Khung cuộn dọc chiếm gần hết màn hình là "thân trang", không phải hộp cuộn ngang có chủ ý. */
  function isPage(el, cs, W) {
    return /auto|scroll/.test(cs.overflowY) && !/x|both/.test(cs.scrollSnapType || '')
      && el.clientWidth >= W * 0.85 && el.clientHeight >= window.innerHeight * 0.5 && el.scrollHeight > el.clientHeight + SLACK;
  }

  /** true = phần thò ra nằm trong hộp tự cuộn / tự che (băng chuyền, thanh thẻ cuộn ngang), hoặc đang ẩn / đang chạy. */
  function excused(el, W) {
    for (var p = el; p && p !== document.body && p !== root; p = parentOf(p)) {
      var cs = getComputedStyle(p);
      if (cs.visibility === 'hidden' || Number(cs.opacity) === 0 || cs.pointerEvents === 'none' || moving(p)) return true;
      if (cs.position === 'absolute' && p.getAttribute('aria-hidden') === 'true') return true;
      if (p !== el && cs.overflowX !== 'visible' && p.getBoundingClientRect().right <= W + SLACK && !isPage(p, cs, W)) return true;
    }
    return false;
  }

  /** Các phần tử có nội dung bị cắt, theo thứ tự từ ngoài vào trong. */
  function cutOff(W) {
    var out = [];
    var all = document.body.querySelectorAll('*');
    for (var i = 0; i < all.length; i += 1) {
      var el = all[i];
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.left >= W - 1 || r.right <= 1) continue; // ẩn, hoặc ngăn kéo cất ngoài màn hình
      if (r.right <= W + SLACK && r.left >= -SLACK) continue;
      if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' && el.tagName.toLowerCase() !== 'svg') continue;
      if (!MEDIA.test(el.tagName) && !FIELD.test(el.tagName) && !el.textContent.trim() && !el.querySelector('img,video,canvas,svg,iframe')) continue; // hoạ tiết
      if (!excused(el, W)) out.push(el);
    }
    return out;
  }

  /** Chữ một dòng tràn khỏi hộp của nó: hộp vẫn vừa màn hình nên cutOff() không thấy. */
  function longText(W) {
    if (Math.max(root.scrollWidth, document.body.scrollWidth) <= W + SLACK) return [];
    return [].filter.call(document.body.querySelectorAll('*'), function (el) {
      if (el.scrollWidth <= el.clientWidth + SLACK || !el.clientWidth) return false;
      var r = el.getBoundingClientRect();
      if (r.left >= W || r.left + el.scrollWidth <= W + SLACK || getComputedStyle(el).overflowX !== 'visible') return false;
      return [].some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); }) && !excused(el, W);
    });
  }

  function fixText(el, cs) {
    if (cs.whiteSpace === 'nowrap') return mark(el, 'text');
    if (cs.whiteSpace === 'pre') return mark(el, 'pre');
    return el.scrollWidth > el.clientWidth + SLACK && mark(el, 'break'); // một từ dài liền
  }

  /** Chia lại cột cho lưới: giữ tỉ lệ cột; cột chữ bị hẹp quá thì bớt số cột. */
  function fixGrid(el, cs) {
    var cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter(function (n) { return n >= 0; });
    if (!cols.length || !mark(el, 'grid')) return false;
    var gap = parseFloat(cs.columnGap) || 0;
    var room = Math.min(el.clientWidth, width()) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    var each = (room - gap * (cols.length - 1)) / cols.length;
    var widest = Math.max.apply(null, cols);
    var value = cols.map(function (n) { return 'minmax(0,' + Math.max(n, 1) + 'fr)'; }).join(' ');
    // Lưới ô nhỏ (ô chữ, bảng số) giữ nguyên số cột.
    if (cols.length > 1 && widest > 110 && each < 140) {
      value = 'repeat(' + Math.max(1, Math.floor((room + gap) / (140 + gap))) + ',minmax(0,1fr))';
      [].forEach.call(el.children, function (c) { mark(c, 'cell'); });
    }
    el.style.setProperty('--hskfit-cols', value);
    return true;
  }

  /** Chỉnh một phần tử bị thò; true = vừa thay đổi gì đó, cần đo lại. */
  function repair(el) {
    var cs = getComputedStyle(el);
    if (MEDIA.test(el.tagName)) return mark(el, 'media');
    if (el.tagName === 'TABLE') return mark(el, 'table');
    if (/^(TR|TD|TH|TBODY|THEAD|TFOOT|COL|COLGROUP|CAPTION|RT|RP|RB)$/.test(el.tagName)) return false; // để bảng lo
    var changed = false;
    var p = parentOf(el);
    if (p && p !== document.body) {
      var ps = getComputedStyle(p);
      if (/grid/.test(ps.display) && fixGrid(p, ps)) return true;
    }
    if (/grid/.test(cs.display) && fixGrid(el, cs)) changed = true;
    if (cs.display !== 'inline') {
      // Giữ bề rộng tối thiểu của file (khi còn vừa) để hàng tự xuống dòng đúng ý người làm file.
      var min = /px$/.test(cs.minWidth) ? parseFloat(cs.minWidth) : 0; // đọc trước khi gắn: cs tự cập nhật
      if (mark(el, 'box')) { changed = true; if (min > 0) el.style.setProperty('--hskfit-min', min + 'px'); }
    }
    if (fixText(el, cs)) changed = true;
    return changed;
  }

  /** Hàng ngang vẫn thò sau khi các ô đã được phép co lại: cho xuống dòng. */
  function wrapRow(el) {
    var p = parentOf(el);
    if (!p) return false;
    var ps = getComputedStyle(p);
    return /flex/.test(ps.display) && /^row/.test(ps.flexDirection) && ps.flexWrap === 'nowrap' && mark(p, 'wrap');
  }

  /** Phần tử đặt toạ độ nằm hẳn ngoài màn hình nhưng kéo ngang tới được (vd. nút thứ 3, thứ 4 của một bảng rộng cố định).
   *  Ngăn kéo cất ngoài màn hình (fixed, hoặc gắn thẳng vào trang) thì không tính. */
  function farAway(W) {
    if (root.scrollWidth <= W + SLACK) return [];
    return [].filter.call(document.body.querySelectorAll('*'), function (el) {
      var r = el.getBoundingClientRect();
      if (r.left < W - 1 || !r.width || !r.height || getComputedStyle(el).position !== 'absolute') return false;
      return !!el.offsetParent && el.offsetParent !== document.body && !!el.textContent.trim() && !excused(el, W);
    });
  }

  /** Thu nhỏ cả trang để phần rộng nhất vừa bề ngang. */
  function shrink(W) {
    var zoom = 1;
    for (var i = 0; i < 4; i += 1) {
      var wide = cutOff(W).concat(farAway(W));
      if (!wide.length) return;
      var right = Math.max.apply(null, wide.map(function (el) { var r = el.getBoundingClientRect(); return Math.max(r.right, W - r.left); }));
      zoom = Math.max(MIN_ZOOM, Math.floor(zoom * (W / right) * 1000) / 1000);
      document.body.style.setProperty('zoom', zoom);
      if (zoom === MIN_ZOOM) return;
    }
  }

  function fit() {
    var W = width();
    if (!W || W > MAX_WIDTH) return;
    // Mỗi vòng chỉnh từ ngoài vào trong rồi đo lại, vì chỉnh khung ngoài thường kéo theo khung trong.
    for (var i = 0; i < 12; i += 1) {
      var wide = cutOff(W);
      if (!wide.length) wide = longText(W);
      if (!wide.length) break;
      var outer = wide.filter(function (el) { return wide.indexOf(parentOf(el)) < 0; });
      if (!outer.map(repair).some(Boolean) && !wide.map(repair).some(Boolean) && !wide.map(wrapRow).some(Boolean)) break;
    }
    shrink(W);
  }

  var timer = null;
  var watch = new MutationObserver(function () { later(120); });
  function run() {
    timer = null;
    if (window.__hskReplay) { later(200); return; }
    try { fit(); } catch (e) { /* thà để nguyên còn hơn làm hỏng bài */ }
    watch.takeRecords(); // bỏ các thay đổi do chính đoạn này gây ra
  }
  // Không đặt lại giờ khi đã hẹn: bài có đồng hồ chạy liên tục vẫn được chỉnh.
  function later(ms) { if (!timer) timer = setTimeout(run, ms); }

  watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
  var before = width();
  window.addEventListener('resize', function () {
    if (width() === before) return; // bàn phím ảo chỉ đổi chiều cao
    before = width();
    reset();
    later(60);
  });
  window.addEventListener('load', function () { later(0); });
  document.addEventListener('load', function (e) { if (e.target && MEDIA.test(e.target.tagName || '')) later(60); }, true); // ảnh vừa tải xong
  document.addEventListener('transitionend', function () { later(60); }, true);
  document.addEventListener('animationend', function () { later(60); }, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(0); });
  run();
}());
