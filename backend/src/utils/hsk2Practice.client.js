/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Bài HSK 2, mục Luyện tập: không chia thành 5 mục nhỏ nữa mà làm liền một mạch, hết dạng này tới dạng khác
 * (Nghe - chọn, Điền từ, Đánh máy dịch, Sắp xếp câu, Ghép từ), cuối cùng chấm theo kỹ năng Nghe, Dịch, Đọc.
 * Mỗi bài luyện tập đúng 50 câu (xem SIZE); có câu soạn thêm để hai phần của bài không trùng câu.
 * Bài 2 trở đi có vài câu, vài từ của bài trước để ôn, ghi nhãn "Ôn bài ...".
 * Câu hỏi và cách chấm từng câu vẫn là của file. Điểm tính theo lần trả lời đầu tiên của mỗi câu.
 * dropVideo.js đổi nút và lệnh vẽ của file để gọi __hskFlow (mục Luyện tập) và __hskSkills (kết quả Kiểm tra).
 * Thoát ra vào lại thì làm tiếp đúng câu đang dở: ghi "hạt giống" trộn câu và từng nút đã bấm, lúc mở lại dựng đúng
 * các câu đó rồi bấm lại lặng lẽ (không tiếng, không cộng điểm lần nữa). */
(function () {
  /* global S, PART, LV:writable, LEVELS, OLDL, CL, tcjk, shuffle, soundOn:writable, speak:writable, toast:writable, listenItems:writable, newTrans:writable, newType:writable, quizPool:writable, tr:writable, tp:writable, qz:writable, store, render:writable, rec:writable, go, stopAudio, vLis, vCloze, vTrans, vOrder, vMatch */
  var view = document.getElementById('view');
  if (!view || window.__hskFlow || !/^HSK360 · HSK 2|HSK 2 · Bài \d+ · /.test(document.title)) return;
  try { if (typeof SUBS === 'undefined' || SUBS.practice[0][0] !== 'flow') return; } catch (e) { return; } // eslint-disable-line no-undef

  var ICON = { Nghe: '🎧', 'Dịch': '⌨️', 'Đọc': '📖' };
  var SKILLS = ['Nghe', 'Dịch', 'Đọc'];
  var STEPS = [
    { id: 'match', name: 'Ghép từ', skill: 'Đọc', draw: function () { vMatch(); } },
    { id: 'lis', name: 'Nghe và chọn', skill: 'Nghe', draw: function () { vLis(); } },
    { id: 'cloze', name: 'Điền từ', skill: 'Đọc', draw: function () { vCloze(); } },
    { id: 'order', name: 'Sắp xếp câu', skill: 'Đọc', draw: function () { vOrder(); } },
    { id: 'tf', name: 'Đánh máy dịch', skill: 'Dịch', draw: function () { vTrans(); } }
  ];
  var SIZE = { lis: 15, cloze: 8, tf: 15, order: 6, match: 6 }; // Nghe 15, Dịch 15, Đọc 20
  // Kiểm tra mỗi kỹ năng 10 câu: nghe = 5 chọn + 5 gõ lại. known = câu quen đã có ở Luyện tập (đọc 2, dịch 3) cho học sinh
  // đỡ nản; còn lại là câu mới.
  var TEST = { lis: 5, read: 10, type: 5, tran: 10, knownRead: 2, knownTran: 3 };
  var de = 1; // đề đang mở: mỗi phần có 2 đề, câu mới không trùng nhau
  var step = function (id) { return STEPS.filter(function (s) { return s.id === id; })[0]; };
  var all = function () { return STEPS.map(function (s) { return s.id; }); };

  var css = document.createElement('style');
  css.textContent = '.old{display:inline-block;background:#FFF3D6;color:#8A5A00;border-radius:1rem;padding:.1rem .6rem;font-size:.8rem;font-weight:700;vertical-align:middle}#flowtop{display:flex;align-items:center;gap:.8rem;margin:0 0 .8rem;font-weight:800;color:#33475B}#flowtop[hidden],#flowend[hidden]{display:none}'
    + '#flowtop div{flex:1;display:flex;gap:.35rem}#flowtop i{flex:1;height:.6rem;border-radius:1rem;background:#D5DEE8}#flowtop i.ok{background:#2f9e5a}#flowtop i.on{background:#F2B33D}'
    + '#flowend{text-align:center;margin:1rem 0}'
    + '.hsr{display:grid;grid-template-columns:5.2rem 1fr 4.6rem;align-items:center;gap:.7rem;margin:.8rem auto;max-width:34rem;text-align:left;font-weight:800}'
    + '.hsr u{display:block;height:.8rem;border-radius:1rem;background:#E3E9F0;overflow:hidden}.hsr u b{display:block;height:100%;border-radius:1rem;background:#2f9e5a}'
    + '.hsr u b.low{background:#E5533D}.hsr u b.mid{background:#F2A33D}.hsr em{font-style:normal;text-align:right}.card.res>.btn2{margin:.25rem}'
    + '.weak{margin:1rem auto;max-width:34rem;text-align:left}.weak>b{display:block;margin-bottom:.4rem}.weak>span{display:inline-block;background:#FFF3D6;border-radius:.8rem;padding:.35rem .7rem;margin:0 .4rem .4rem 0}';
  document.head.appendChild(css);
  var top = document.createElement('div');
  var end = document.createElement('div');
  top.id = 'flowtop'; end.id = 'flowend'; top.hidden = end.hidden = true;
  view.parentNode.insertBefore(top, view);
  view.parentNode.insertBefore(end, view.nextSibling);

  // ---- đủ câu cho từng dạng: câu của file + câu soạn thêm (hsk2Extra.client.js) + vài câu, từ của bài trước để ôn.
  // LV là nội dung của phần đang học, LEVELS[4] là cả bài, PART là phần đang học.
  var EXTRA = window.hsk2Extra || { old: {} };
  var NO = +(/HSK 2 · Bài (\d+)/.exec(document.title) || [])[1];
  var TAG = ' <small class="old">Ôn bài ';
  /** n câu không trùng nhau: ưu tiên own, thiếu mới lấy ở more. */
  function fill(own, more, n, keyOf) {
    var seen = {};
    return shuffle(own).concat(shuffle(more)).filter(function (x) {
      var k = keyOf(x);
      return !seen[k] && (seen[k] = true);
    }).slice(0, n);
  }
  function wordsOf(level) { return [].concat.apply([], level.VOC.map(function (g) { return g[1]; })); }
  var MAKE = {
    cloze: function (x, old) {
      return { a: x[0].split('_'), ans: x[1][0], o: x[1], py: x[2] + (old ? TAG + old + '</small>' : ''), e: 'Điền 「' + x[1][0] + '」. ' + x[3] };
    },
    order: function (x) {
      var py = x[1].split('|');
      var all = py.join(' ');
      return [x[0].split(' ').map(function (w, i) { return [w, py[i]]; }), x[0].replace(/ /g, '') + x[2], all.charAt(0).toUpperCase() + all.slice(1) + (x[2] === '？' ? '?' : '.')];
    },
    tran: function (x, old) { return { hz: x[0], py: x[1], vi: x[2] + (old ? TAG + old + '</small>' : ''), c: tcjk(x[0]), k: 'Câu' }; }
  };
  /** Câu soạn thêm của phần đang học. */
  function added(kind) {
    return (((EXTRA[NO] || {})[PART] || {})[kind] || []).map(function (x) { return MAKE[kind.replace(/^t(?=tran|cloze)/, '')](x); });
  }
  /** 4 từ của các bài trước cần ôn trong lượt này, số từ không tăng theo bài: 2 từ của bài ngay trước, 1 từ của 2-4 bài trước,
   * 1 từ của bài xa hơn; trong mỗi nhóm thì từ lần kiểm tra trước làm sai đứng đầu, rồi tới từ ít ôn nhất. Hai phần của bài ôn
   * hai nửa khác nhau. Từ mà bài này cũng dạy (nghĩa khác, như 站, 花, 笔) thì không lấy. Luyện tập và kiểm tra của cùng một lượt dùng chung 4 từ này. */
  function pickOld() {
    var seen = store('old') || {};
    var list = [];
    var now = wordsOf(LEVELS[4]).map(function (w) { return w[0]; });
    for (var b = 1; b < NO; b += 1) (EXTRA.old[b] || []).forEach(function (o, i) { if (i % 2 === PART - 1 && now.indexOf(o.word[0]) < 0) list.push({ w: o.word[0], far: NO - b }); });
    var score = function (x) { var y = seen[x.w] || [0, 0]; return y[1] ? -1 : y[0]; };
    list = shuffle(list).sort(function (a, b) { return score(a) - score(b); });
    var out = [];
    var take = function (n, ok) { list.filter(function (x) { return out.indexOf(x) < 0 && ok(x); }).slice(0, n).forEach(function (x) { out.push(x); }); };
    take(2, function (x) { return x.far === 1; });
    take(1, function (x) { return x.far > 1 && x.far <= 4; });
    take(1, function (x) { return x.far > 4; });
    take(4 - out.length, function () { return true; });
    return shuffle(out).map(function (x) { return x.w; });
  }
  /** Câu ôn theo vai: từ 1-2 luyện bằng câu điền, kiểm tra bằng câu dịch; từ 3-4 thì ngược lại. */
  function review(kind, first) {
    load();
    var words = flow.old.slice(first ? 0 : 2, first ? 2 : 4);
    var out = [];
    for (var b = 1; b < NO; b += 1) {
      (EXTRA.old[b] || []).forEach(function (o) {
        if (words.indexOf(o.word[0]) < 0) return;
        var x = kind === 'word' ? { word: o.word, no: b } : MAKE[kind](o[kind], b);
        x.old = o.word[0];
        out.push(x);
      });
    }
    return out;
  }
  var clozeKey = function (q) { return tcjk(q.a.join(q.ans)); };
  /** Câu dịch của phần đang học: câu trong bài khóa và câu soạn thêm. */
  function sentences(max) {
    return OLDL.filter(function (l) { return PART === 1 ? l.lv < 3 : l.lv === 3; })
      .map(function (l) { return MAKE.tran([l.zh, l.py, l.vi]); })
      .filter(function (x) { return x.c.length >= 4 && x.c.length <= max; }).concat(added('tran'));
  }
  var rest = function () { return OLDL.map(function (l) { return MAKE.tran([l.zh, l.py, l.vi]); }).filter(function (x) { return x.c.length >= 3 && x.c.length <= 14; }); };
  var han = function (x) { return x.c; };
  function content(id) {
    var own = LEVELS[PART === 1 ? 5 : 3];
    var whole = LEVELS[4];
    var out = Object.assign({}, own, { flow: true });
    var old;
    if (id === 'cloze') {
      old = review('cloze', true);
      out.CLOZE = old.concat(fill(own.CLOZE.concat(added('cloze')), whole.CLOZE, SIZE.cloze - old.length, clozeKey));
    }
    if (id === 'order') out.ORDER = fill(own.ORDER.concat(added('order')), whole.ORDER, SIZE.order, function (q) { return tcjk(q[1]); });
    // File đánh dấu "đã ghép" thẳng vào từ: mỗi lần làm lại phải đưa bản mới, không thì các ô bị khoá sẵn.
    if (id === 'match') Object.defineProperty(out, 'VOC', { get: function () {
      var was = review('word', true).map(function (x) { return [x.word[0], x.word[1], '', x.word[2]]; });
      var mine = fill(wordsOf(own), wordsOf(whole), SIZE.match - was.length, function (w) { return w[0]; });
      return [['', was.concat(mine).map(function (w) { return w.slice(); })]];
    } });
    return out;
  }
  var listen0 = listenItems;
  listenItems = function () { // eslint-disable-line no-global-assign
    if (!LV.flow) return listen0();
    // "Nghe chọn nghĩa" để dành cho bài Kiểm tra.
    var many = function () {
      var out = [];
      for (var i = 0; i < 5; i += 1) out = out.concat(listen0());
      return out.filter(function (x) { return x.tag !== 'Nghe hiểu'; });
    };
    var a = many();
    var now = LV;
    var b = [];
    try { LV = LEVELS[4]; b = many(); } finally { LV = now; }
    return fill(a, b, SIZE.lis, function (x) { return x.tag + x.au; });
  };
  var trans0 = newTrans;
  newTrans = function () { // eslint-disable-line no-global-assign
    trans0();
    if (!LV.flow) return;
    var old = review('word', false).map(function (x) { var t = MAKE.tran(x.word, x.no); t.k = 'Từ'; return t; }).concat(review('tran', false));
    var need = SIZE.tf - old.length;
    var mine = sentences(14);
    var words = tr.items.filter(function (x) { return x.k === 'Từ'; }).slice(0, Math.max(7, need - mine.length));
    tr.items = shuffle(words.concat(old.filter(function (x) { return x.k === 'Từ'; })))
      .concat(shuffle(old.filter(function (x) { return x.k === 'Câu'; }).concat(fill(mine, rest(), need - words.length, han))));
  };

  // ---- bài Kiểm tra: số câu mỗi kỹ năng cố định, hai đề dùng câu khác nhau.
  // Từ cũ: đề 1 hỏi ngược với Luyện tập, đề 2 hỏi lại đúng câu đã luyện nên bớt câu quen khác.
  /** Chia danh sách cho hai đề: đề 1 lấy câu chẵn, đề 2 lấy câu lẻ. */
  function half(list, other) { return list.filter(function (x, i) { return i % 2 === (other ? 2 - de : de - 1); }); }
  /** Đề 1 lấy từ đầu danh sách, đề 2 lấy từ cuối. */
  function share(list, n) { return de === 1 ? list.slice(0, n) : list.slice(-n); }
  /** Câu có giọng đọc của phần đang học; đề 1 chọn nghĩa nửa chẵn, gõ lại nửa lẻ, đề 2 thì ngược lại. */
  function heard(other) {
    return half(OLDL.filter(function (l) { return PART === 1 ? l.lv < 3 : l.lv === 3; }).filter(function (l) { return tcjk(l.zh).length >= 3; }), other);
  }
  var pool0 = quizPool;
  function poolOf(level) {
    var now = LV;
    try { LV = level; return pool0(); } finally { LV = now; }
  }
  quizPool = function () { // eslint-disable-line no-global-assign
    var part = function (list, lis) { return list.filter(function (q) { return (q.k === 'l') === lis; }); };
    var same = function (q) { return q.tag + (q.au || q.stem) + q.ans; };
    var mine = part(poolOf(Object.assign({}, LV, { CLOZE: added('tcloze') })), false);
    var was = review('cloze', de !== 1);
    var old = part(poolOf(Object.assign({}, LV, { TF: [], CLOZE: was })), false);
    old.forEach(function (q, i) { q.stem += q.py.slice(q.py.indexOf(TAG)); q.old = was[i].old; });
    var known = shuffle(half(part(poolOf(LV), false).filter(function (q) { return q.k === 'c'; }))).slice(0, TEST.knownRead - (de === 1 ? 0 : old.length));
    // Câu đọc mới: câu đúng sai về bài khóa và câu điền từ, Luyện tập không có.
    var need = TEST.read - old.length - known.length;
    var tf = half(mine.filter(function (q) { return q.k === 't'; })).slice(0, Math.floor(need / 2));
    var cloze = share(mine.filter(function (q) { return q.k === 'c'; }), need - tf.length);
    // Nghe chọn nghĩa: gọi nhiều lượt cho đủ mọi câu, vì mỗi lượt file chỉ lấy vài câu.
    var want = heard().map(function (l) { return l.k; });
    var mean = [];
    for (var i = 0; i < 8; i += 1) mean = mean.concat(part(poolOf(LV), true).filter(function (q) { return q.tag === 'Nghe hiểu'; }));
    var ears = fill(mean.filter(function (q) { return want.indexOf(q.au) >= 0; }), mean, TEST.lis, same);
    return ears.concat(old, known, tf, cloze);
  };
  var type0 = newType;
  newType = function () { // eslint-disable-line no-global-assign
    type0();
    // Gõ lại: câu chưa hỏi ở bước trắc nghiệm, câu ngắn trước.
    var asked = ((qz && qz.pool) || []).map(function (q) { return q.au; });
    var line = function (l) { var x = MAKE.tran([l.zh, l.py, l.vi]); x.au = l.k; return x; };
    var size = function (a, b) { return a.c.length - b.c.length; };
    var free = function (x) { return asked.indexOf(x.au) < 0; };
    tp.A = fill([], heard(true).map(line).sort(size), 99, han).filter(free).sort(size).slice(0, TEST.type);
    if (tp.A.length < TEST.type) tp.A = tp.A.concat(heard().map(line).sort(size).filter(free)).slice(0, TEST.type);
    if (tp.A.length < TEST.type) tp.A = tp.A.concat(heard().map(line).sort(size)).slice(0, TEST.type);
    shuffle(tp.A);
    var old = review('tran', de === 1);
    // Câu quen, ngắn đứng đầu; không lấy câu vừa nghe gõ ở trên.
    var typedNow = tp.A.map(han);
    var known = shuffle(half(sentences(12)).filter(function (x) { return typedNow.indexOf(x.c) < 0; })).slice(0, TEST.knownTran - (de === 1 ? 0 : old.length));
    tp.B = known.concat(shuffle(old.concat(share(added('ttran'), TEST.tran - old.length - known.length))));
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
    if (!ok) flow = { todo: all(), res: {}, old: flow && flow.old };
    if (!Array.isArray(flow.old)) flow.old = pickOld();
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
    if (ids.length === STEPS.length) flow.old = pickOld();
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
  function rowsHtml(rows, test) {
    var low = [];
    var html = SKILLS.filter(function (k) { return rows[k] && rows[k][1]; }).map(function (k) {
      var p = rows[k][0] / rows[k][1];
      if (p < 0.8) low.push({ k: k, p: p });
      return '<div class="hsr"><span>' + ICON[k] + ' ' + k + '</span><u><b class="' + (p < 0.5 ? 'low' : p < 0.8 ? 'mid' : '') + '" style="width:' + Math.round(p * 100) + '%"></b></u><em>'
        + num(rows[k][0]) + '/' + rows[k][1] + '</em></div>';
    }).join('');
    low.sort(function (a, b) { return a.p - b.p; });
    return html + '<p>' + (low.length ? 'Bạn luyện thêm kỹ năng <b>' + low[0].k + '</b> nhé (đạt là đúng từ 80%).'
      : test ? 'Đạt cả ba kỹ năng. Bạn có thể học tiếp.' : 'Rất tốt! Bạn làm đúng từ 80% ở mọi kỹ năng.') + '</p>'
      + (low.length ? '<button type="button" class="btn2" data-redo="' + low[0].k + '">' + ICON[low[0].k] + ' Luyện thêm ' + low[0].k + '</button> ' : '');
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
    view.innerHTML = '<div class="card res"><h2>🏁 Kết quả luyện tập</h2><div class="big">' + num(r) + '/' + t + '</div>' + rowsHtml(rows)
      + '<button type="button" class="btn2 alt" data-all>↺ Làm lại từ đầu</button> <button type="button" class="btn2 alt" data-test>📝 Sang bài kiểm tra</button></div>';
    view.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-all')) start(all());
      else if (b.hasAttribute('data-test')) go('test');
    };
  }

  /** Câu luyện tập của phần đang học cho màn Trình chiếu của giáo viên (hsk2Show.client.js). Không đụng tới bài đang làm của học sinh. */
  window.__hskDeck = function () {
    var was = [LV, tr];
    load();
    var out = {};
    var tf;
    try {
      LV = content('lis'); out.lis = shuffle(listenItems());
      LV = content('tf'); newTrans(); tf = tr.items;
    } finally { LV = was[0]; tr = was[1]; }
    var words = content('match').VOC[0][1];
    var means = wordsOf(LEVELS[4]).map(function (w) { return w[3]; });
    out.match = words.map(function (w) {
      var wrong = shuffle(means.filter(function (m, i) { return m !== w[3] && means.indexOf(m) === i; })).slice(0, 3);
      return { big: w[0], say: w[0], py: w[1], opts: shuffle([w[3]].concat(wrong)), ans: w[3] };
    });
    out.cloze = shuffle(content('cloze').CLOZE).map(function (q) { return { a: q.a, py: q.py, opts: shuffle(q.o), ans: q.ans, note: q.e }; });
    out.order = shuffle(content('order').ORDER).map(function (q) { return { parts: shuffle(q[0]), ans: q[1], py: q[2], n: q[0].length }; });
    out.tf = tf.map(function (q) { return { vi: q.vi, ans: q.hz, py: q.py }; });
    return STEPS.map(function (x) { return { id: x.id, name: x.id === 'tf' ? 'Dịch' : x.name, icon: { match: '🔗', lis: '🎧', cloze: '✅', order: '🔤', tf: '⌨️' }[x.id], items: out[x.id] }; });
  };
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
    if (!qz.counted) { qz.counted = true; remember(); }
    return rowsHtml(rows, true) + '<button type="button" class="btn2 alt" data-de="' + (3 - de) + '">📝 Làm đề ' + (3 - de) + '</button>' + wrongWords();
  };
  /** Ghi lại từ cũ nào vừa làm đúng, từ nào sai: lượt sau ôn từ sai trước. */
  function remember() {
    var seen = store('old') || {};
    var add = function (w, ok) { if (w) seen[w] = [((seen[w] || [0])[0]) + 1, ok ? 0 : 1]; };
    qz.pool.forEach(function (q, i) { add(q.old, qz.ans[i] === q.ans); });
    if (tp) tp.B.forEach(function (q) { add(q.old, q.sc === 1); });
    store('old', seen);
  }
  /** Các từ nằm trong câu làm sai ở bài Kiểm tra. */
  function wrongWords() {
    var dict = wordsOf(LEVELS[4]).map(function (w) { return [w[0], w[1], w[3]]; });
    for (var b = 1; b < NO; b += 1) (EXTRA.old[b] || []).forEach(function (o) { dict.push(o.word); });
    var miss = {};
    qz.pool.forEach(function (q, i) { if (q.k === 'c' && qz.ans[i] !== q.ans) miss[q.ans] = 1; });
    if (tp && tp.done) tp.A.concat(tp.B).forEach(function (q) {
      if (q.sc !== 1) dict.forEach(function (w) { if (q.c.indexOf(w[0]) >= 0 && (q.u || '').indexOf(w[0]) < 0) miss[w[0]] = 1; });
    });
    var list = dict.filter(function (w) { return miss[w[0]] && (miss[w[0]] = 0, true); }).slice(0, 12);
    return list.length ? '<div class="weak"><b>Từ cần ôn lại</b>' + list.map(function (w) {
      return '<span><span class="hz">' + w[0] + '</span> <span class="py">' + w[1] + '</span> ' + w[2].replace(/\s*[（(].*$/, '') + '</span>';
    }).join('') + '</div>' : '';
  }

  // ---- hai đề: đang làm dở đề này mở đề kia rồi quay lại vẫn còn
  var open1 = {}; // 'phần-đề' -> [qz, tp]
  var nowKey = '';
  window.__hskQuiz = function (n) {
    if (qz && qz.key && !open1[qz.key]) { // resume.client.js vừa trả bài: về đúng phần và đúng đề đang làm
      var k = qz.key.split('-');
      open1[qz.key] = [qz, tp];
      if (PART !== +k[0] || n !== +k[1]) { PART = +k[0]; S.sub = +k[1] === 2 ? 'quiz2' : 'quiz'; render(); return; }
    }
    de = n;
    nowKey = PART + '-' + n;
    if (!qz || qz.key !== nowKey) { var was = open1[nowKey] || []; qz = was[0] || null; tp = was[1] || null; }
    var done = qz && qz.i >= qz.pool.length && qz.typed;
    vQuiz();
    keep();
    if (done) window.__hskRestored = true; // kết quả này đã lưu rồi
  };
  function keep() {
    if (S.main !== 'test' || !qz) return;
    qz.key = nowKey;
    open1[nowKey] = [qz, tp];
  }

  // ---- theo dõi bài làm của dạng đang mở (chạy trước khi file xử lý cú bấm)
  document.addEventListener('click', function (e) {
    var go1 = e.target.closest && e.target.closest('#view [data-redo]');
    if (e.target.closest && e.target.closest('#view [data-de]')) {
      e.stopPropagation();
      go('test', e.target.closest('[data-de]').dataset.de === '2' ? 'quiz2' : 'quiz');
      return;
    }
    if (go1) {
      e.stopPropagation();
      if (!here()) go('practice');
      start(STEPS.filter(function (s) { return s.skill === go1.dataset.redo; }).map(function (s) { return s.id; }));
      return;
    }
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
    if (!replaying) {
      // Đang kiểm tra thì không báo "5 câu đúng liên tiếp", học sinh chưa được biết đúng sai.
      var toast0 = toast;
      if (S.main === 'test') toast = function () {}; // eslint-disable-line no-global-assign
      try { rec0.apply(this, arguments); } finally { toast = toast0; } // eslint-disable-line no-global-assign
    }
    if (tag === 'Trật tự câu' && here() && run.first && run.asked !== undefined && run.first[run.asked] === undefined) run.first[run.asked] = ok;
  };
  document.addEventListener('input', function (e) {
    if (!here() || !flow || flow.todo[0] !== 'tf' || !/^ri\d+$/.test(e.target.id)) return;
    flow.typed[e.target.id] = e.target.value;
    save();
  }, true);
  /** resume.client.js báo trang web: thoát ra vào lại vẫn còn bài luyện tập. */
  window.__hskKept = function () { return here() && !!flow && flow.todo.length > 0 && (flow.log.length > 0 || Object.keys(flow.typed).length > 0); };
  new MutationObserver(function () { sync(); keep(); }).observe(view, { childList: true, subtree: true });
}());
