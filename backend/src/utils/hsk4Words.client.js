/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Khuôn HSK 4, thẻ từ mới: ngay dưới chữ to có thêm chữ nhỏ chạy từng nét theo thứ tự viết, hết chữ này tới chữ kia
 * rồi lặp lại. Chỉ chạy khi thẻ đang ở trên màn hình; chạm vào thì chạy lại từ đầu.
 * Cuối thẻ có thêm từ đồng nghĩa, từ đồng âm và cách phân biệt, chỉ ở từ nào thật sự có (dữ liệu: backend/src/data/wordNotes/hsk4-<số bài>.json).
 * Bài mới chưa có dữ liệu thì thẻ giữ nguyên. */
(function () {
  var no = (/^HSK4 · Bài (\d+) · /.exec(document.title) || [])[1];
  var view = document.getElementById('view'), lt = document.querySelector('.hdr .lt');
  if (!window.__hskShow || !view || !lt || !no || lt.textContent.indexOf('từ bổ sung HSK4 3.0') < 0) return;
  notes();
  if (!Element.prototype.animate || !window.IntersectionObserver || window.__hskStrokes) return;
  window.__hskStrokes = true;

  /** Từ đồng nghĩa, đồng âm và cách phân biệt ở cuối mỗi thẻ từ. */
  function notes() {
    if (window.__hskNotes) return;
    window.__hskNotes = true;
    fetch('/api/word-notes/hsk4-' + no + '?v=3').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (list) {
      var st = document.createElement('style');
      st.textContent = '.hsknote{margin:.45rem 0 0;padding:.45rem .7rem;border-radius:.7rem;background:#F1F9F4;border:1px solid #CFE8D7;font-size:.92rem;line-height:1.55}'
        + '.hsknote b{color:#1F7A34;font-size:.85rem}.hsknote .hz{font-size:1.25em;color:var(--navy)}'
        + '.hsknote i{font-style:normal;white-space:nowrap;color:#C00000;font-weight:600}.hsknote div{margin-top:.15rem}';
      document.head.appendChild(st);
      var put = function (to, tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; to.appendChild(e); };
      var words = function (d, label, rows) {
        var line = document.createElement('div');
        put(line, 'b', '', label);
        rows.forEach(function (r, i) {
          if (i) line.appendChild(document.createTextNode(' · '));
          put(line, 'span', 'hz', r[0]); line.appendChild(document.createTextNode(' '));
          put(line, 'i', '', r[1]); line.appendChild(document.createTextNode(' ' + r[2]));
        });
        d.appendChild(line);
      };
      var note = function (n) {
        var d = document.createElement('div');
        d.className = 'hsknote';
        if (n.dn) words(d, '🔁 Đồng nghĩa: ', n.dn);
        if (n.pb) {
          var how = document.createElement('div');
          put(how, 'b', '', 'Phân biệt: ');
          how.appendChild(document.createTextNode(n.pb));
          d.appendChild(how);
        }
        if (n.da) words(d, '🔊 Đồng âm: ', n.da);
        return d;
      };
      var fill = function () {
        [].forEach.call(view.querySelectorAll('.vc'), function (card) {
          var ex = card.querySelector('.ex'), n = ex && list[ex.getAttribute('data-k')];
          if (n && !card.querySelector('.hsknote')) ex.parentNode.appendChild(note(n));
        });
      };
      new MutationObserver(fill).observe(view, { childList: true });
      fill();
    }).catch(function () { /* không có ghi chú thì thẻ như cũ */ });
  }

  var NS = 'http://www.w3.org/2000/svg';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var data = {}, asked = {}, seq = 0;
  var css = document.createElement('style');
  css.textContent = '.hskst{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem;margin-top:.15rem;cursor:pointer}'
    + '.hskst svg{width:2.1rem;height:2.1rem;flex:none;background:#fff;border:1px solid #CFE3D8;border-radius:.35rem;box-sizing:border-box}'
    + '.hskst .g{stroke:#E1ECE5;stroke-width:8;stroke-dasharray:36 28;fill:none}.hskst .o{fill:#DCE3EA}'
    + '.hskst .r{fill:none;stroke:#C00000;stroke-width:210;stroke-linecap:round;stroke-linejoin:round}'
    + '@media(max-width:700px){.vc .vz{flex-wrap:wrap}.hskst{flex-basis:100%;justify-content:flex-start;margin-top:0}}';
  document.head.appendChild(css);

  function add(name, attrs, to) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    to.appendChild(e);
    return e;
  }
  function word(card) {
    var big = card.querySelector('.vz .big');
    if (!big) return [];
    var c = big.cloneNode(true);
    [].forEach.call(c.querySelectorAll('rt,rp'), function (x) { x.parentNode.removeChild(x); });
    return c.textContent.match(/[\u3400-\u9fff]/g) || [];
  }
  function length(m) {
    var L = 0;
    for (var i = 1; i < m.length; i += 1) L += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
    return L;
  }

  /** Vẽ nét cho các ô của một từ; trả về danh sách hoạt hình (cùng độ dài nên luôn khớp nhau khi lặp). */
  function draw(box) {
    var t = 300, plan = [];
    [].forEach.call(box.children, function (svg) {
      var d = data[svg.getAttribute('data-c')];
      if (!d) { svg.style.display = 'none'; return; }
      var g = add('g', { transform: 'translate(0,900) scale(1,-1)' }, svg);
      d.s.forEach(function (p) { add('path', { d: p, 'class': 'o' }, g); });
      d.s.forEach(function (p, i) {
        var id = 'hskst' + (seq += 1), len = Math.ceil(length(d.m[i])) + 220, ms = Math.max(220, len * 0.55);
        add('path', { d: p }, add('clipPath', { id: id }, g));
        var line = add('polyline', { 'class': 'r', points: d.m[i].join(' '), 'clip-path': 'url(#' + id + ')', 'stroke-dasharray': len + ' ' + len }, g);
        plan.push([line, len, t, t + ms]);
        t += ms + 130;
      });
      t += 250;
    });
    if (still || !plan.length) return [];
    var total = t + 1800;
    return plan.map(function (p) {
      var a = p[0].animate([
        { strokeDashoffset: p[1], offset: 0 }, { strokeDashoffset: p[1], offset: p[2] / total },
        { strokeDashoffset: 0, offset: p[3] / total }, { strokeDashoffset: 0, offset: 1 }
      ], { duration: total, iterations: Infinity });
      a.pause();
      return a;
    });
  }
  function play(box) { (box.__anims || []).forEach(function (a) { a.currentTime = 0; a.play(); }); }
  function pause(box) { (box.__anims || []).forEach(function (a) { a.pause(); }); }
  function ready(box) {
    if (box.__anims) return true;
    var all = [].every.call(box.children, function (s) { return s.getAttribute('data-c') in data; });
    if (all) box.__anims = draw(box);
    return all;
  }

  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var box = e.target;
      box.__seen = e.isIntersecting;
      if (!box.__seen) pause(box); else if (ready(box)) play(box);
    });
  });

  /** Xin nét của mọi chữ đang thiếu trong một lần gọi; hỏng mạng thì bỏ ô trống đi, lần sau mở lại phần này sẽ xin lại. */
  function load(chars) {
    var need = chars.filter(function (c, i) { return !(c in data) && !asked[c] && chars.indexOf(c) === i; });
    if (!need.length) return;
    need.forEach(function (c) { asked[c] = true; });
    fetch('/api/hanzi-data?chars=' + encodeURIComponent(need.join(''))).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (got) {
      need.forEach(function (c) { data[c] = got[c] || null; });
      [].forEach.call(view.querySelectorAll('.hskst'), function (b) { if (b.__seen && ready(b)) play(b); });
    }).catch(function () {
      need.forEach(function (c) { asked[c] = false; });
      [].forEach.call(view.querySelectorAll('.hskst'), function (b) { if (!b.__anims) b.parentNode.removeChild(b); });
    });
  }

  function scan() {
    var chars = [];
    [].forEach.call(view.querySelectorAll('.vc'), function (card) {
      if (card.__hskst) return;
      card.__hskst = true;
      var w = word(card);
      if (!w.length) return;
      var box = document.createElement('div');
      box.className = 'hskst';
      box.title = 'Chạm để chạy lại từ đầu';
      box.setAttribute('aria-hidden', 'true');
      w.forEach(function (c) {
        var svg = add('svg', { viewBox: '0 0 1024 1024', 'data-c': c }, box);
        add('path', { 'class': 'g', d: 'M512 0V1024M0 512H1024' }, svg);
      });
      card.querySelector('.vz').appendChild(box);
      io.observe(box);
      chars = chars.concat(w);
    });
    load(chars);
  }
  view.addEventListener('click', function (e) {
    var box = e.target.closest ? e.target.closest('.hskst') : null;
    if (box) { e.stopPropagation(); play(box); }
  }, true);
  new MutationObserver(scan).observe(view, { childList: true });
  scan();
})();
