/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Bài HSK 2, mục Luyện tập: không chia thành 5 mục nhỏ nữa mà làm liền một mạch, hết dạng này tới dạng khác
 * (Nghe - chọn, Điền từ, Đánh máy dịch, Sắp xếp câu, Ghép từ), cuối cùng chấm theo kỹ năng Nghe, Dịch, Đọc.
 * Mỗi bài luyện tập đúng 50 câu (xem SIZE); dạng nào của phần đang học thiếu câu thì lấy thêm câu ở phần kia của chính bài đó.
 * Câu hỏi và cách chấm từng câu vẫn là của file. Điểm tính theo lần trả lời đầu tiên của mỗi câu.
 * dropVideo.js đổi nút và lệnh vẽ của file để gọi __hskFlow (mục Luyện tập) và __hskSkills (kết quả Kiểm tra).
 * Thoát ra vào lại thì làm tiếp đúng câu đang dở: ghi "hạt giống" trộn câu và từng nút đã bấm, lúc mở lại dựng đúng
 * các câu đó rồi bấm lại lặng lẽ (không tiếng, không cộng điểm lần nữa). */
(function () {
  /* global S, PART, LV:writable, LEVELS, OLDL, CL, tcjk, shuffle, soundOn:writable, speak:writable, toast:writable, listenItems:writable, newTrans:writable, newType:writable, quizPool:writable, tr:writable, tp, qz, store, render:writable, rec:writable, go, stopAudio, vLis, vCloze, vTrans, vOrder, vMatch */
  var view = document.getElementById('view');
  if (!view || window.__hskFlow || !/^HSK360 · HSK 2|HSK 2 · Bài \d+ · /.test(document.title)) return;
  try { if (typeof SUBS === 'undefined' || SUBS.practice[0][0] !== 'flow') return; } catch (e) { return; } // eslint-disable-line no-undef

  var ICON = { Nghe: '🎧', 'Dịch': '⌨️', 'Đọc': '📖' };
  var SKILLS = ['Nghe', 'Dịch', 'Đọc'];
  var STEPS = [
    { id: 'lis', name: 'Nghe và chọn', skill: 'Nghe', draw: function () { vLis(); } },
    { id: 'cloze', name: 'Điền từ', skill: 'Đọc', draw: function () { vCloze(); } },
    { id: 'tf', name: 'Đánh máy dịch', skill: 'Dịch', draw: function () { vTrans(); } },
    { id: 'order', name: 'Sắp xếp câu', skill: 'Đọc', draw: function () { vOrder(); } },
    { id: 'match', name: 'Ghép từ', skill: 'Đọc', draw: function () { vMatch(); } }
  ];
  var SIZE = { lis: 15, cloze: 8, tf: 15, order: 6, match: 6 }; // Nghe 15, Dịch 15, Đọc 20
  var TEST = { lis: 5, read: 10, type: 5, tran: 10 }; // Kiểm tra mỗi kỹ năng 10 câu: nghe = 5 chọn + 5 gõ lại
  var step = function (id) { return STEPS.filter(function (s) { return s.id === id; })[0]; };
  var all = function () { return STEPS.map(function (s) { return s.id; }); };

  var css = document.createElement('style');
  css.textContent = '#flowtop{display:flex;align-items:center;gap:.8rem;margin:0 0 .8rem;font-weight:800;color:#33475B}#flowtop[hidden],#flowend[hidden]{display:none}'
    + '#flowtop div{flex:1;display:flex;gap:.35rem}#flowtop i{flex:1;height:.6rem;border-radius:1rem;background:#D5DEE8}#flowtop i.ok{background:#2f9e5a}#flowtop i.on{background:#F2B33D}'
    + '#flowend{text-align:center;margin:1rem 0}'
    + '.hsr{display:grid;grid-template-columns:5.2rem 1fr 4.6rem;align-items:center;gap:.7rem;margin:.8rem auto;max-width:34rem;text-align:left;font-weight:800}'
    + '.hsr u{display:block;height:.8rem;border-radius:1rem;background:#E3E9F0;overflow:hidden}.hsr u b{display:block;height:100%;border-radius:1rem;background:#2f9e5a}'
    + '.hsr u b.low{background:#E5533D}.hsr u b.mid{background:#F2A33D}.hsr em{font-style:normal;text-align:right}.card.res>.btn2{margin:.25rem}';
  document.head.appendChild(css);
  var top = document.createElement('div');
  var end = document.createElement('div');
  top.id = 'flowtop'; end.id = 'flowend'; top.hidden = end.hidden = true;
  view.parentNode.insertBefore(top, view);
  view.parentNode.insertBefore(end, view.nextSibling);

  // ---- đủ câu cho từng dạng. LV là nội dung của phần đang học, LEVELS[4] là cả bài.
  /** n câu không trùng nhau: ưu tiên câu của phần đang học, thiếu mới lấy ở câu thêm. */
  function fill(own, more, n, keyOf) {
    var seen = {};
    return shuffle(own).concat(shuffle(more)).filter(function (x) {
      var k = keyOf(x);
      return !seen[k] && (seen[k] = true);
    }).slice(0, n);
  }
  function wordsOf(level) { return [].concat.apply([], level.VOC.map(function (g) { return g[1]; })); }
  function content(id) {
    var own = LEVELS[PART === 1 ? 5 : 3];
    var whole = LEVELS[4];
    var out = Object.assign({}, own, { flow: true });
    if (id === 'cloze') out.CLOZE = fill(own.CLOZE, whole.CLOZE, SIZE.cloze, function (q) { return tcjk(q.a.join(q.ans)); });
    if (id === 'order') out.ORDER = fill(own.ORDER, whole.ORDER, SIZE.order, function (q) { return tcjk(q[1]); });
    // File đánh dấu "đã ghép" thẳng vào từ: mỗi lần làm lại phải đưa bản mới, không thì các ô bị khoá sẵn.
    if (id === 'match') Object.defineProperty(out, 'VOC', { get: function () {
      return [['', fill(wordsOf(own), wordsOf(whole), SIZE.match, function (w) { return w[0]; }).map(function (w) { return w.slice(); })]];
    } });
    return out;
  }
  var listen0 = listenItems;
  listenItems = function () { // eslint-disable-line no-global-assign
    var a = listen0();
    if (!LV.flow) return a;
    var now = LV;
    var b = [];
    try { LV = LEVELS[4]; b = listen0().concat(listen0()); } finally { LV = now; }
    return fill(a, b, SIZE.lis, function (x) { return x.tag + x.au; });
  };
  var trans0 = newTrans;
  newTrans = function () { // eslint-disable-line no-global-assign
    trans0();
    if (!LV.flow) return;
    var kind = function (k) { return tr.items.filter(function (x) { return x.k === k; }); };
    var sent = kind('Câu');
    var extra = wordsOf(LEVELS[4]).map(function (w) { return { hz: w[0], py: w[1], vi: w[3], c: tcjk(w[0]), k: 'Từ' }; })
      .filter(function (x) { return x.c.length && x.c.length <= 3 && x.vi && x.vi.length <= 24; });
    var words = fill(kind('Từ'), extra, Math.max(7, SIZE.tf - sent.length), function (x) { return x.vi; });
    var more = OLDL.map(function (l) { return { hz: l.zh, py: l.py, vi: l.vi, c: tcjk(l.zh), k: 'Câu' }; })
      .filter(function (x) { return x.c.length >= 4 && x.c.length <= 12; });
    tr.items = words.concat(fill(sent, more, SIZE.tf - words.length, function (x) { return x.c; }));
  };

  // ---- bài Kiểm tra: số câu mỗi kỹ năng cố định, không để câu nghe chiếm phần lớn
  var pool0 = quizPool;
  quizPool = function () { // eslint-disable-line no-global-assign
    var own = pool0();
    var now = LV;
    var more = [];
    try { LV = LEVELS[4]; more = pool0(); } finally { LV = now; }
    var part = function (list, lis) { return list.filter(function (q) { return (q.k === 'l') === lis; }); };
    var same = function (q) { return q.tag + (q.au || q.stem) + q.ans; };
    // Khuôn chỉ lấy 10 câu trong danh sách này: xem vQuiz ở dropVideo.js.
    return fill(part(own, true), part(more, true), TEST.lis, same).concat(fill(part(own, false), part(more, false), TEST.read, same));
  };
  var type0 = newType;
  newType = function () { // eslint-disable-line no-global-assign
    type0();
    var rest = tp.A.splice(TEST.type);
    var used = tp.A.map(function (x) { return x.c; });
    var more = OLDL.map(function (l) { return { hz: l.zh, py: l.py, vi: l.vi, c: tcjk(l.zh) }; }).filter(function (x) { return x.c.length <= 14; });
    tp.B = fill(tp.B, rest.concat(more).filter(function (x) { return x.c.length >= 3; }), TEST.tran + TEST.type, function (x) { return x.c; })
      .filter(function (x) { return used.indexOf(x.c) < 0; }).slice(0, TEST.tran);
  };

  // ---- trạng thái: { todo: [các dạng còn phải làm], res: { dạng: [đúng, tổng] }, và của dạng đang mở: seed, log: [nút đã bấm], typed: {ô: chữ} }
  var flow = null;
  var key = '';
  var run = {}; // lần làm dạng đang mở: { retry, first: {câu: đúng/sai}, asked, bad: {chữ ghép sai} }
  var replaying = false;
  var KEEP = ['n', 'c', 'i', 'k', 'r', 'clr', 'chk', 'l', 'rr']; // thuộc tính data-* nhận ra nút trả lời
  function begin() { flow.seed = Math.floor(Math.random() * 4294967296) || 1; flow.log = []; flow.typed = {}; }
  function seeded(seed, fn) {
    var random = Math.random;
    var x = seed;
    Math.random = function () { // mulberry32
      x = (x + 0x6D2B79F5) | 0;
      var t = Math.imul(x ^ (x >>> 15), 1 | x);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try { fn(); } finally { Math.random = random; }
  }
  /** Bấm lại các nút đã bấm và điền lại chữ đã gõ của dạng đang mở. */
  function replay(id) {
    var old = [soundOn, speak, toast, Element.prototype.scrollIntoView];
    var none = function () {};
    replaying = true;
    soundOn = false; speak = toast = Element.prototype.scrollIntoView = none; // eslint-disable-line no-global-assign
    try {
      flow.log.every(function (q) {
        var b = view.querySelector(q);
        if (b) b.click();
        return !!b;
      });
      Object.keys(flow.typed).forEach(function (k) { var x = document.getElementById(k); if (x) x.value = flow.typed[k]; });
    } finally {
      soundOn = old[0]; speak = old[1]; toast = old[2]; Element.prototype.scrollIntoView = old[3]; // eslint-disable-line no-global-assign
      replaying = false;
    }
    // Đưa tới câu đầu tiên chưa làm.
    var left = [].filter.call(view.querySelectorAll('.q'), function (q, i) {
      return id === 'order' ? run.first[i] === undefined : id === 'tf' ? !q.querySelector('.tin').value : !q.querySelector('.chip2.ok,.chip2.bad');
    })[0];
    if (left) left.scrollIntoView({ block: 'center' });
  }
  function load() {
    var k = 'flow' + PART;
    if (flow && key === k) return;
    key = k;
    flow = store(k);
    var ok = flow && Array.isArray(flow.todo) && flow.res && flow.todo.every(step);
    if (!ok) flow = { todo: all(), res: {} };
    if (!flow.seed || !Array.isArray(flow.log) || !flow.typed) begin();
  }
  var save = function () { store(key, flow); };
  var here = function () { return S.main === 'practice'; };
  var typed = function () { return [].some.call(view.querySelectorAll('.tin'), function (x) { return x.value.trim(); }); };

  /** [đúng, tổng] của dạng đang mở; done = đã trả lời hết. */
  function count(id) {
    var n = view.querySelectorAll('.q').length;
    if (id === 'lis' || id === 'cloze') return { r: view.querySelectorAll('.q .chip2.ok').length, t: n, done: !!view.querySelector('#list .res') };
    if (id === 'tf') return { r: tr && tr.done ? tr.sc : 0, t: tr ? tr.items.length : n, done: !!(tr && tr.done) };
    if (id === 'order') {
      var f = Object.keys(run.first);
      return { r: f.filter(function (i) { return run.first[i]; }).length, t: n, done: n > 0 && f.length === n };
    }
    var left = view.querySelectorAll('.mb[data-l]');
    var got = [].filter.call(left, function (b) { return b.disabled && !run.bad[b.dataset.l]; }).length;
    return { r: got, t: left.length, done: !!view.querySelector('.res') };
  }

  /** Gọi sau mỗi lần file vẽ lại: làm hết một dạng thì ghi điểm và hiện nút làm tiếp. */
  function sync() {
    var id = here() && flow && flow.todo[0];
    top.hidden = end.hidden = !id;
    if (!id) return;
    if (!flow.res[id] && !run.retry) {
      var c = count(id);
      if (c.done) { flow.res[id] = [c.r, c.t]; save(); }
    }
    var done = !!flow.res[id];
    var next = step(flow.todo[1]);
    var text = done ? (next ? 'Làm tiếp: ' + next.name + ' ➜' : 'Làm tiếp: xem điểm ➜') : 'Bỏ qua dạng này ➜';
    var btn = end.firstChild;
    if (btn.textContent !== text) { btn.textContent = text; btn.className = done ? 'btn2' : 'btn2 alt'; }
    // Ô kết quả của từng dạng có luôn nút làm tiếp (resultCapture.client.js nhờ vậy chỉ lưu điểm cuối cùng).
    var box = view.querySelector('.res');
    if (box && done) {
      end.hidden = true;
      if (!box.querySelector('[data-next]')) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn2'; b.setAttribute('data-next', ''); b.textContent = text; b.style.margin = '.5rem';
        box.appendChild(b);
      }
    }
  }

  function next() {
    var id = flow.todo[0];
    if (!id) return;
    // Đã gõ mà chưa nộp: chấm phần đã gõ trước, không bỏ mất.
    if (id === 'tf' && !flow.res.tf && typed()) { document.getElementById('rchk').click(); return; }
    if (!flow.res[id]) { var c = count(id); flow.res[id] = [c.r, c.t]; }
    flow.todo.shift();
    begin();
    save();
    open(true);
  }

  function start(ids) {
    ids.forEach(function (id) { delete flow.res[id]; });
    flow.todo = ids;
    begin();
    save();
    open();
  }

  function open(fresh) {
    stopAudio();
    load();
    run = { first: {}, bad: {} };
    view.onclick = null;
    view.onkeydown = null;
    // Dạng đã làm hết mà chưa bấm "Làm tiếp" thì coi như đã qua.
    while (flow.todo.length && flow.res[flow.todo[0]]) { flow.todo.shift(); begin(); fresh = true; save(); }
    var id = flow.todo[0];
    if (!id) { finish(fresh); sync(); window.scrollTo({ top: 0 }); return; }
    var at = all().indexOf(id);
    top.innerHTML = '<span>Dạng ' + (at + 1) + '/' + STEPS.length + ' · Kỹ năng ' + step(id).skill + '</span><div>'
      + STEPS.map(function (s, i) { return '<i class="' + (i === at ? 'on' : flow.res[s.id] ? 'ok' : '') + '"></i>'; }).join('') + '</div>';
    end.innerHTML = '<button type="button" class="btn2 alt"></button>';
    if (id === 'tf') tr = null;
    seeded(flow.seed, function () { LV = content(id); step(id).draw(); });
    window.scrollTo({ top: 0 });
    if (flow.log.length || Object.keys(flow.typed).length) replay(id);
    sync();
  }

  var num = function (x) { return String(Math.round(x * 2) / 2).replace('.', ','); };
  /** rows: { kỹ năng: [đúng, tổng] } */
  function rowsHtml(rows, redo) {
    var low = null;
    var html = SKILLS.filter(function (k) { return rows[k] && rows[k][1]; }).map(function (k) {
      var p = rows[k][0] / rows[k][1];
      if (p < 0.8 && (!low || p < low.p)) low = { k: k, p: p };
      return '<div class="hsr"><span>' + ICON[k] + ' ' + k + '</span><u><b class="' + (p < 0.5 ? 'low' : p < 0.8 ? 'mid' : '') + '" style="width:' + Math.round(p * 100) + '%"></b></u><em>'
        + num(rows[k][0]) + '/' + rows[k][1] + '</em></div>';
    }).join('');
    return html + '<p>' + (low ? 'Bạn nên luyện thêm kỹ năng <b>' + low.k + '</b>.' : 'Rất tốt! Bạn làm đúng từ 80% ở mọi kỹ năng.') + '</p>'
      + (redo && low ? '<button type="button" class="btn2" data-redo="' + low.k + '">' + ICON[low.k] + ' Luyện thêm ' + low.k + '</button> ' : '');
  }

  function finish(fresh) {
    var rows = {};
    var r = 0;
    var t = 0;
    STEPS.forEach(function (s) {
      var x = flow.res[s.id] || [0, 0];
      var y = rows[s.skill] || (rows[s.skill] = [0, 0]);
      y[0] += x[0]; y[1] += x[1]; r += x[0]; t += x[1];
    });
    if (!fresh) window.__hskRestored = true; // mở lại kết quả cũ: resultCapture.client.js không lưu lần nữa
    view.innerHTML = '<div class="card res"><h2>🏁 Kết quả luyện tập</h2><div class="big">' + num(r) + '/' + t + '</div>' + rowsHtml(rows, true)
      + '<button type="button" class="btn2 alt" data-all>↺ Làm lại từ đầu</button> <button type="button" class="btn2 alt" data-test>📝 Sang bài kiểm tra</button></div>';
    view.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-all')) start(all());
      else if (b.hasAttribute('data-test')) go('test');
      else if (b.dataset.redo) start(STEPS.filter(function (s) { return s.skill === b.dataset.redo; }).map(function (s) { return s.id; }));
    };
  }

  window.__hskFlow = function () { open(false); };
  /** Kết quả bài Kiểm tra: trắc nghiệm + nghe gõ + dịch, gộp theo kỹ năng. */
  window.__hskSkills = function () {
    var rows = { Nghe: [0, 0], 'Dịch': [0, 0], 'Đọc': [0, 0] };
    var add = function (k, x) { rows[k][0] += x; rows[k][1] += 1; };
    qz.pool.forEach(function (q, i) { add(/^Nghe/.test(q.tag) ? 'Nghe' : 'Đọc', qz.ans[i] === q.ans ? 1 : 0); });
    if (tp && tp.done) {
      tp.A.forEach(function (q) { add('Nghe', q.sc || 0); });
      tp.B.forEach(function (q) { add('Dịch', q.sc || 0); });
    }
    return rowsHtml(rows);
  };

  // ---- theo dõi bài làm của dạng đang mở (chạy trước khi file xử lý cú bấm)
  document.addEventListener('click', function (e) {
    var b = here() && flow && flow.todo.length && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.hasAttribute('data-next') || b.parentNode === end) { e.stopPropagation(); next(); return; }
    if (b.id === 'again' || b.id === 'rnew') { e.stopPropagation(); delete flow.res[flow.todo[0]]; begin(); save(); open(); return; }
    if (!replaying && !flow.res[flow.todo[0]] && view.contains(b)) {
      var q = KEEP.filter(function (k) { return b.dataset[k] !== undefined; }).map(function (k) { return '[data-' + k + '=' + JSON.stringify(b.dataset[k]) + ']'; }).join('');
      if (q) { flow.log.push('button' + q); save(); }
    }
    if (b.hasAttribute('data-retry')) run.retry = true;
    else if (b.dataset.chk !== undefined) run.asked = b.dataset.chk;
    else if (b.dataset.rr !== undefined) {
      var sel = view.querySelector('.mb.sel');
      if (sel && sel.dataset.l !== b.dataset.rr) run.bad[sel.dataset.l] = true;
    }
  }, true);
  var rec0 = rec;
  rec = function (tag, ok) { // eslint-disable-line no-global-assign
    if (!replaying) rec0.apply(this, arguments);
    if (tag === 'Trật tự câu' && here() && run.first && run.asked !== undefined && run.first[run.asked] === undefined) run.first[run.asked] = ok;
  };
  document.addEventListener('input', function (e) {
    if (!here() || !flow || flow.todo[0] !== 'tf' || !/^ri\d+$/.test(e.target.id)) return;
    flow.typed[e.target.id] = e.target.value;
    save();
  }, true);
  /** resume.client.js báo trang web: thoát ra vào lại vẫn còn bài luyện tập. */
  window.__hskKept = function () { return here() && !!flow && flow.todo.length > 0 && (flow.log.length > 0 || Object.keys(flow.typed).length > 0); };
  new MutationObserver(sync).observe(view, { childList: true, subtree: true });
}());
