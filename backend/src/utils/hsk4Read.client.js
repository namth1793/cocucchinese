/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Khuôn HSK 4, hai mục "Bài khóa": chữ Hán to đậm, mỗi câu một khung, nghĩa tiếng Việt ngay dưới câu; giọng đọc tới
 * từ nào thì từ đó có khung xanh. Chỉ bật cho các bài có trong READY.
 * Dữ liệu: backend/src/data/wordNotes/hsk4doc-<số bài>.json, theo mã bài khóa của file: mỗi câu gồm t (nguyên văn),
 * vi (nghĩa), w = [vị trí chữ đầu, số chữ, giây bắt đầu, giây kết thúc]. Câu nào trong file khác `t` (đã thay file mới)
 * thì chỉ to chữ, không tô sáng. */
(function () {
  var READY = [1];
  var no = +(/^HSK4 · Bài (\d+) · /.exec(document.title) || [])[1];
  var view = document.getElementById('view');
  if (!view || READY.indexOf(no) < 0 || window.__hskRead) return;
  window.__hskRead = true;

  // Bộ phát tiếng nằm kín trong script của file: bắt lấy nó lúc bắt đầu phát.
  var audio = null, play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { audio = this; start(); return play.apply(this, arguments); };

  var st = document.createElement('style');
  st.textContent = '.dlg .ln[data-lid]{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.3rem .9rem;align-items:center;margin:.8rem 0;padding:.8rem 1rem;'
    + 'background:#fff;border:2px solid #E3ECF6;border-radius:1.1rem}'
    + '.ln[data-lid] .who{grid-column:1;grid-row:1;align-self:start;margin-top:.5rem;width:auto;height:auto;min-width:2.6rem;box-sizing:border-box;padding:.3rem .7rem;border-radius:.7rem;'
    + 'font:700 1.15rem/1.4 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;white-space:nowrap}'
    + '.ln[data-lid] .hskp0{background:#C00000}.ln[data-lid] .hskp1{background:#0070C0}.ln[data-lid] .hskp2{background:#2E9E44}'
    + '.ln[data-lid] .zhw{grid-column:2;grid-row:1}'
    + '.ln[data-lid] .lsp{grid-column:3;grid-row:1}'
    + '.dlg .ln[data-lid] .zh.hz{font-size:2.5rem;font-weight:700;line-height:2;letter-spacing:0;color:#233B5D}'
    + '.dlg .ln[data-lid] .zh.hz ruby{padding:0 .03em}'
    + 'body.nopy .dlg .ln[data-lid] .zh.hz{line-height:1.6}'
    + '.dlg .ln[data-lid] .zh.hz rt{font-size:.42em}'
    + '.ln[data-lid] .hskvi{margin-top:.3rem;font-size:1.1rem;line-height:1.5;color:#475569}'
    + '.dlg .ln.lon{background:#EDF4E6;border-color:#C5DDB4;outline:0}.ln.lon .lsp{background:#2E9E44;border-color:#2E9E44}'
    // Nền hồng của từ mới chỉ nằm sau chữ Hán, pinyin luôn nổi lên trên (phông trên Windows cao hơn nên trước đây bị che).
    + '.ln[data-lid] .nw{background:linear-gradient(transparent 20%,#FFE3DC 20%)}.ln[data-lid] rt{position:relative;z-index:1}'
    + '.hskg{white-space:nowrap}.hskw1{position:relative;margin:0 .13em}'
    + '.hskw1.now::after{content:"";position:absolute;left:-.1em;right:-.1em;top:var(--top,0);bottom:-.04em;border:.07em solid #2E9E44;border-radius:.22em;background:rgba(46,158,68,.14);pointer-events:none}'
    + '@media(max-width:700px){.dlg .ln[data-lid]{grid-template-columns:minmax(0,1fr) auto;padding:.6rem .7rem}'
    + '.ln[data-lid] .who{justify-self:start;align-self:center;margin:0}.ln[data-lid] .lsp{grid-column:2}'
    + '.ln[data-lid] .zhw{grid-column:1/-1;grid-row:2}'
    + '.dlg .ln[data-lid] .zh.hz{font-size:1.85rem}.ln[data-lid] .hskvi{font-size:1rem}}';
  document.head.appendChild(st);

  var data = null;
  fetch('/api/word-notes/hsk4doc-' + no + '?v=1').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) { data = d; fill(); }).catch(function () { /* không có dữ liệu: chỉ to chữ */ });
  new MutationObserver(fill).observe(view, { childList: true });

  /** Các chữ của câu theo thứ tự: thẻ <ruby> là một chữ, còn lại (dấu câu, chữ số) tách thành từng ký tự. */
  function chars(node, out) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        while (n.length > 1) { var rest = n.splitText(1); out.push(n); n = rest; }
        if (n.length) out.push(n);
      } else if (n.nodeName === 'RUBY') out.push(n);
      else if (n.nodeType === 1) chars(n, out);
    });
    return out;
  }
  function letter(n) { return n.nodeType === 3 ? n.data : n.firstChild.textContent; }
  /** Xếp lại câu: mỗi từ một khung .hskw1, chữ tô hồng (.nw) nằm trong khung đó. Từ và dấu câu theo sau nằm chung
   * một nhóm không ngắt dòng (.hskg) để dấu câu không rơi xuống đầu dòng. */
  function wrap(zh, line) {
    var list = chars(zh, []), word = {}, box = null, group = null, mark = null, from = null;
    var marks = list.map(function (n) { return n.parentNode === zh ? null : n.parentNode; });
    line.w.forEach(function (w, i) { for (var k = 0; k < w[1]; k += 1) word[w[0] + k] = i; });
    var add = function (cls, to) { var e = document.createElement('span'); e.className = cls; to.appendChild(e); return e; };
    zh.textContent = '';
    list.forEach(function (n, k) {
      var to = zh;
      if (k in word) {
        if (!box || box.getAttribute('data-w') !== String(word[k])) {
          box = document.createElement('span');
          box.className = 'hskw1';
          box.setAttribute('data-w', word[k]);
          // Sau dấu mở ngoặc thì từ nằm chung nhóm với dấu đó.
          if (!group || !/[“（]$/.test(group.textContent)) group = add('hskg', zh);
          group.appendChild(box);
          mark = null;
        }
        to = box;
      } else {
        if (!group || /[“（]/.test(letter(n))) group = add('hskg', zh);
        to = group; box = null; mark = null;
      }
      if (marks[k]) {
        if (!mark || from !== marks[k]) { from = marks[k]; mark = from.cloneNode(false); to.appendChild(mark); }
        to = mark;
      } else mark = null;
      to.appendChild(n);
    });
    zh.normalize();
  }
  /** Ô tên đầu câu: người nói thứ nhất đỏ, người thứ hai xanh dương, còn lại xanh lá. */
  function speakers(rows) {
    var names = [];
    [].forEach.call(rows, function (row) {
      var who = row.querySelector('.who'), name = who && who.textContent.trim();
      if (!name) return;
      if (name === '·') { who.style.display = 'none'; return; }
      if (names.indexOf(name) < 0) names.push(name);
      who.removeAttribute('style');
      who.className = 'who hskp' + Math.min(2, names.indexOf(name));
    });
  }
  function fill() {
    if (!data) return;
    [].forEach.call(view.querySelectorAll('.card.dlg'), function (card) {
      var rows = card.querySelectorAll('.ln[data-lid]'), all = rows.length > 0;
      speakers(rows);
      [].forEach.call(rows, function (row) {
        var line = (data[row.getAttribute('data-lid')] || [])[row.getAttribute('data-lk')], zh = row.querySelector('.zh');
        if (row.querySelector('.hskvi')) return;
        var same = line && chars(zh, []).map(letter).join('') === line.t;
        if (!same) { zh.normalize(); all = false; return; }
        wrap(zh, line);
        var vi = document.createElement('div');
        vi.className = 'hskvi';
        vi.textContent = line.vi;
        zh.parentNode.appendChild(vi);
      });
      // Nghĩa đã nằm dưới từng câu: khỏi lặp lại cả khối ở cuối bài khóa.
      var block = card.querySelector('.viblk'), hint = card.querySelector('.aph');
      if (all && block) block.style.display = 'none';
      if (hint) hint.textContent = hint.textContent.replace('ở đầu mỗi dòng', 'ở mỗi câu');
    });
  }

  var LEAD = 0.05, HOLD = 0.25; // sáng sớm hơn tiếng một chút; lúc nghỉ hơi giữ thêm một chút rồi tắt
  var running = false, lit = null, row = null;
  function light(next) {
    var key = next ? next.row.getAttribute('data-lid') + '/' + next.row.getAttribute('data-lk') + '/' + next.i : '';
    if (lit && lit.key === key && document.contains(lit.el)) return;
    if (lit) lit.el.classList.remove('now');
    lit = next ? { key: key, el: next.row.querySelector('[data-w="' + next.i + '"]') } : null;
    if (!lit) return;
    // Khung chỉ ôm chữ Hán, không đè lên pinyin (mỗi máy một phông nên phải đo).
    var top = lit.el.getBoundingClientRect().top, py = top;
    [].forEach.call(lit.el.querySelectorAll('rt'), function (rt) { var b = rt.getBoundingClientRect(); if (b.height) py = Math.max(py, b.bottom); });
    lit.el.style.setProperty('--top', (py - top) + 'px');
    lit.el.classList.add('now');
  }
  /** Sang câu mới mà câu cũ đang ở trên màn hình thì cuộn theo; người học đã tự cuộn đi chỗ khác thì thôi. */
  function follow(next) {
    var old = row;
    row = next;
    if (!old || old === next || !document.contains(old) || old.parentNode !== next.parentNode) return;
    var hdr = document.querySelector('.hdr'), top = hdr ? hdr.getBoundingClientRect().bottom : 0, end = window.innerHeight;
    var bar = document.querySelector('.hsksbar');
    if (bar && bar.offsetHeight) end -= bar.offsetHeight;
    var a = old.getBoundingClientRect(), b = next.getBoundingClientRect();
    if (a.bottom < top || a.top > end || (b.top >= top && b.bottom <= end)) return;
    window.scrollBy({ top: b.top - top - 12, behavior: 'smooth' });
  }
  function step() {
    if (!audio || audio.paused || audio.ended) { running = false; row = null; light(null); return; }
    requestAnimationFrame(step);
    var cur = view.querySelector('.ln.lon[data-lid]'), line = cur && data && (data[cur.getAttribute('data-lid')] || [])[cur.getAttribute('data-lk')];
    if (!line || !cur.querySelector('.hskvi')) { light(null); return; }
    follow(cur);
    var t = audio.currentTime + LEAD, at = -1;
    line.w.forEach(function (w, i) { if (t >= w[2]) at = i; });
    light(at >= 0 && t < line.w[at][3] + LEAD + HOLD ? { row: cur, i: at } : null);
  }
  function start() { if (!running) { running = true; setTimeout(function () { requestAnimationFrame(step); }, 60); } }
})();
