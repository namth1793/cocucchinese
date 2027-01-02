/* Chạy BÊN TRONG file HTML bài HSK 3, chèn ở ĐẦU file (xem hsk3Form.js). Dựng lại bài theo khuôn bài HSK 2:
 * Học: Từ mới, Ngữ pháp, Luyện nói bài khóa, Luyện phản xạ, Luyện thuyết trình, Thẻ ghi nhớ, Từ đồng nghĩa.
 * Luyện tập: mỗi phần 50 câu làm liền một mạch (xem STEPS). Kiểm tra: mỗi phần 2 đề, mỗi đề 30 câu (nghe 10, đọc 10, dịch 10).
 * Phần 1 = bài khóa 1, 2; Phần 2 = bài khóa 3, 4. Mỗi lượt ôn 4 từ của các bài trước (pickOld).
 * Câu hỏi dựng lại được từ "hạt giống" + 4 từ ôn, nên chỉ cần lưu hạt giống và câu trả lời: thoát ra vào lại vẫn còn nguyên.
 * Nét chữ ở thẻ từ mới: hsk2Words.client.js. Trình chiếu cho lớp: hsk2Show.client.js. */
(function () {
  var D = window.__h3data;
  if (!D || window.__h3) return;
  var K = null; // các hàm của file, xem KIT trong hsk3Form.js
  var L = null;
  var h = null;
  var part = 1;
  var NO = D.no;

  var LEARN = ['vocab', 'gram', 'noi', 'phanxa', 'ke', 'the', 'syn'];
  var TABS = [['vocab', '📖 Từ mới'], ['gram', '📐 Ngữ pháp'], ['noi', '🗣️ Luyện nói bài khóa'], ['phanxa', '⚡ Luyện phản xạ'], ['ke', '🎤 Luyện thuyết trình'],
    ['the', '🃏 Thẻ ghi nhớ'], ['syn', '🧠 Từ đồng nghĩa'], ['lam', '🎯 Luyện tập'], ['dea', '📝 Đề 1'], ['deb', '📝 Đề 2']];
  var GROUPS = [['hoc', '📚 HỌC', LEARN], ['luyen', '🎯 LUYỆN TẬP', ['lam']], ['kt', '📝 KIỂM TRA', ['dea', 'deb']]];
  var STEPS = [
    { id: 'match', name: 'Ghép từ', skill: 'Đọc', title: '🔗 Ghép chữ Hán với nghĩa' },
    { id: 'lis', name: 'Nghe và chọn', skill: 'Nghe', title: '🎧 Nghe và chọn' },
    { id: 'cloze', name: 'Điền từ', skill: 'Đọc', title: '✅ Điền từ vào chỗ trống' },
    { id: 'order', name: 'Sắp xếp câu', skill: 'Đọc', title: '🔤 Sắp xếp thành câu đúng' },
    { id: 'tf', name: 'Đánh máy dịch', skill: 'Dịch', title: '⌨️ Dịch sang tiếng Trung, gõ chữ Hán' }
  ];
  var SKILLS = ['Nghe', 'Dịch', 'Đọc'];
  var ICON = { Nghe: '🎧', 'Dịch': '⌨️', 'Đọc': '📖' };
  var SIZE = { match: 6, lis: 15, cloze: 8, order: 6, tf: 15 };
  var stepOf = function (id) { return STEPS.filter(function (s) { return s.id === id; })[0]; };
  var ids = function () { return STEPS.map(function (s) { return s.id; }); };

  // ---------- tiện ích
  var han = function (s) { return String(s).replace(/[^\u3400-\u9fffA-Za-z0-9]/g, ''); };
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var NAME = /^(王|李|白|刘|杨|陈|安|小雪|同乐|家月|中国|北京|上海|南京|黄河|长城|英国|法国|越南|河内)/; // chữ cái đầu viết hoa vì là tên riêng
  var bare = function (zh) { return zh.split(/[（(/]/)[0].trim(); };
  function rng(seed) { // mulberry32
    var x = seed;
    return function () {
      x = (x + 0x6D2B79F5) | 0;
      var t = Math.imul(x ^ (x >>> 15), 1 | x);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var newSeed = function () { return Math.floor(Math.random() * 4294967296) || 1; };
  function mix(list, r) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i -= 1) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /** n phần tử không trùng khoá: lấy hết own rồi mới tới more. */
  function fill(own, more, n, key) {
    var seen = {};
    return own.concat(more).filter(function (x) { var k = key(x); return !seen[k] && (seen[k] = true); }).slice(0, n);
  }
  var num = function (x) { return String(Math.round(x * 2) / 2).replace('.', ','); };
  var get = function (k, d) { return K.ST.get('h3f_' + NO + '_' + k, d); };
  var put = function (k, v) { K.ST.set('h3f_' + NO + '_' + k, v); };
  var zhSpan = function (t) { return h('span', { class: 'zh' }, t); };

  // ---------- âm thanh. Khoá: 'w:<file từ>', 's:<track>:<câu>', 't:<track>'. Từng câu cắt từ bản đọc cả bài theo data/hsk3/cues.json.
  var CUES = D.cues || {};
  var pool = {};
  var now = null; // { a, timer }
  function stopAudio() {
    if (!now) return;
    clearInterval(now.timer);
    try { now.a.pause(); } catch (e) { /* chưa tải xong */ }
    if (now.off) now.off();
    now = null;
  }
  function stopAll() { stopAudio(); stopWalk(); if (K) K.stopAudios(); if (window.speechSynthesis) window.speechSynthesis.cancel(); }
  function speak(t) {
    try {
      var u = new SpeechSynthesisUtterance(t);
      u.lang = 'zh-CN'; u.rate = 0.85;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* máy không có giọng đọc */ }
  }
  function playKey(key, done) {
    if (!/^[wst]:/.test(key)) { // chữ Hán của một từ trong bài
      var v = L.vocab.filter(function (x) { return x.zh === key && x.wf; })[0];
      if (!v) return false;
      key = 'w:' + v.wf;
    }
    var p = key.split(':');
    if (!window.AUD || !window.AUD[p[1]]) return false;
    stopAudio();
    K.stopAudios();
    var a = pool[p[1]] || (pool[p[1]] = new Audio(K.audSrc(p[1])));
    var cue = p[0] === 's' ? (CUES[p[1]] || [])[+p[2]] : null;
    var mine = now = { a: a, timer: 0, off: null };
    var end = function () { if (now === mine) { stopAudio(); if (done) done(); } };
    a.onended = end;
    var start = cue ? cue[0] : 0;
    var seek = function () { if (now === mine) { a.currentTime = start; a.muted = false; } };
    // iPhone chỉ cho phát ngay trong lúc chạm: phát câm trước, nhảy tới đúng chỗ rồi mới mở tiếng.
    if (a.readyState >= 1) seek(); else { a.muted = true; a.addEventListener('loadedmetadata', seek, { once: true }); }
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { if (now === mine) stopAudio(); });
    if (cue) mine.timer = setInterval(function () { if (!a.muted && a.currentTime >= cue[1]) end(); }, 40);
    return true;
  }
  function spk(key, big) {
    return h('button', { class: big ? 'btn2' : 'hspk', type: 'button', 'aria-label': 'Nghe', onclick: function () { stopWalk(); playKey(key); } }, big ? '🎧 Nghe' : '🔊');
  }

  // ---------- nội dung của bài
  var textOfWord = {}; // chữ -> số thứ tự bài khóa (0-3)
  var LINES = [];
  function prepare() {
    L.texts.forEach(function (t, ti) {
      if (D.names && !/·/.test(t.id)) t.id = t.id + ' ' + D.names[ti];
      t.lines.forEach(function (ln, li) { LINES.push({ t: ti, l: li, zh: ln.zh, py: ln.py, vi: ln.vi, au: 's:' + t.track + ':' + li }); });
    });
    L.vocab.forEach(function (v, i) {
      var tag = /课文(\d)/.exec(JSON.stringify(v.exs || ''));
      var hit = LINES.filter(function (x) { return x.zh.indexOf(bare(v.zh)) >= 0; })[0];
      textOfWord[v.zh] = tag ? +tag[1] - 1 : hit ? hit.t : Math.min(3, Math.floor(i / L.vocab.length * 4));
    });
  }
  var inPart = function (t, p) { return p === 1 ? t < 2 : t > 1; };
  var words = function (p) { return L.vocab.filter(function (v) { return inPart(textOfWord[v.zh], p); }); };
  var spoken = function (v) { return !!v.wf && !!window.AUD && !!window.AUD[v.wf]; };

  /** Từ của các bài trước: HSK 3 từ data/hsk3, trước nữa là HSK 2 (window.hsk2Extra, số bài 0, -1, ... = HSK 2 bài 15, 14, ...). */
  function oldList() {
    var out = [];
    var two = (window.hsk2Extra && window.hsk2Extra.old) || {};
    Object.keys(two).forEach(function (b) { two[b].forEach(function (o, i) { out.push({ o: o, no: +b - 15, i: i, tag: 'HSK 2 bài ' + b }); }); });
    Object.keys(D.old).forEach(function (b) { D.old[b].forEach(function (o, i) { out.push({ o: o, no: +b, i: i, tag: 'bài ' + b }); }); });
    return out;
  }
  /** 4 từ cũ của lượt này: 2 từ của bài ngay trước, 1 từ của 2-4 bài trước, 1 từ xa hơn; lần trước làm sai thì ôn trước. */
  function pickOld(p) {
    var seen = get('old', {});
    var r = rng(newSeed());
    var mine = L.vocab.map(function (v) { return v.zh; });
    var score = function (x) { var y = seen[x.o.word[0]] || [0, 0]; return y[1] ? -1 : y[0]; };
    var list = mix(oldList().filter(function (x) { return x.i % 2 === p - 1 && mine.indexOf(x.o.word[0]) < 0; }), r).sort(function (a, b) { return score(a) - score(b); });
    var out = [];
    var take = function (n, ok) { list.filter(function (x) { return out.indexOf(x) < 0 && ok(NO - x.no); }).slice(0, n).forEach(function (x) { out.push(x); }); };
    take(2, function (far) { return far === 1; });
    take(1, function (far) { return far > 1 && far <= 4; });
    take(1, function (far) { return far > 4; });
    take(4 - out.length, function () { return true; });
    return mix(out, r).map(function (x) { return x.o.word[0]; });
  }
  function oldOf(list) {
    var all = oldList();
    return list.map(function (w) { return all.filter(function (x) { return x.o.word[0] === w; })[0]; }).filter(Boolean);
  }

  // ---------- từng loại câu: { tag, au, stem, py, vi, o: [lựa chọn], ans, note, old, word }
  function pickFrom(ans, list, n, r) {
    var seen = {};
    seen[ans] = 1;
    return mix(mix(list, r).filter(function (x) { return !seen[x] && (seen[x] = 1); }).slice(0, n - 1).concat([ans]), r);
  }
  function clozeQ(x, r, was) {
    return { tag: 'Điền từ', stem: x[0], py: x[2], o: mix(x[1], r), ans: x[1][0], note: x[3], word: x[1][0], full: x[0].replace('_', x[1][0]), old: was && was.o.word[0], from: was && was.tag };
  }
  function tranQ(x, was) { return { zh: x[0], py: x[1], vi: x[2], alt: x[3] || [], old: was && was.o.word[0], from: was && was.tag }; }
  function wordQ(v, r, toVi) {
    var key = toVi ? 'vi' : 'zh';
    return { tag: toVi ? 'Nghe và chọn nghĩa đúng' : 'Nghe và chọn chữ Hán đúng', au: 'w:' + v.wf, o: pickFrom(v[key], L.vocab.map(function (x) { return x[key]; }), 4, r), ans: v[key], zhOpt: !toVi, full: v.zh, fpy: v.py, note: v.vi, word: v.zh };
  }
  /** Câu của bài khóa bỏ trống một từ mới; file đã soạn sẵn (L.cloze), thiếu thì tự lấy từ trong câu. */
  function gapQ(x, r) {
    return { tag: 'Nghe câu rồi chọn từ điền vào chỗ trống', au: 's:' + L.texts[x.t].track + ':' + x.l, stem: x.q.replace(/[＿_]+/, '_'), o: pickFrom(x.w, x.d.concat(x.d.length > 2 ? [] : words(part).map(function (v) { return v.zh; })), 4, r), ans: x.w, zhOpt: true, full: x.zh, fpy: x.py, note: x.vi, word: x.w };
  }
  function gaps(p) {
    var own = (L.cloze || []).filter(function (x) { return inPart(x.t, p); });
    var more = [];
    words(p).forEach(function (v) {
      LINES.forEach(function (x) {
        var w = bare(v.zh);
        if (inPart(x.t, p) && x.zh.indexOf(w) >= 0) more.push({ t: x.t, l: x.l, w: w, d: [], q: x.zh.replace(w, '_'), zh: x.zh, py: x.py, vi: x.vi });
      });
    });
    return [own, more];
  }

  /** 50 câu luyện tập của một phần. */
  function practiceOf(p, old, seeds) {
    var P = D.parts[p];
    var O = oldOf(old);
    var was = part;
    part = p;
    try {
      return {
        match: (function (r) {
          var list = O.slice(0, 2).map(function (x) { return { zh: x.o.word[0], py: x.o.word[1], vi: x.o.word[2] }; });
          var seen = {};
          list.forEach(function (x) { seen[x.vi] = 1; });
          mix(words(p), r).concat(mix(L.vocab, r)).forEach(function (v) { if (list.length < SIZE.match && !seen[v.vi] && !seen[v.zh]) { seen[v.vi] = seen[v.zh] = 1; list.push({ zh: v.zh, py: v.py, vi: v.vi }); } });
          list = mix(list, r);
          return { list: list, right: mix(list.map(function (x, i) { return i; }), r) };
        })(rng(seeds.match)),
        lis: (function (r) {
          var heard = mix(words(p).filter(spoken), r);
          var g = gaps(p);
          var ask = mix((L.mcq || []).filter(function (x) { return inPart(x.t, p); }), r).map(function (x) {
            return { tag: 'Nghe bài khóa ' + (x.t + 1) + ', chọn câu trả lời đúng', au: 't:' + L.texts[x.t].track, stem: x.q, o: mix(x.o, r), ans: x.o[x.a], zhOpt: true, long: true, note: '' };
          });
          var line = fill(mix(g[0], r), mix(g[1], r), 5, function (x) { return x.t + ':' + x.l; }).map(function (x) { return gapQ(x, r); });
          var out = heard.slice(0, 3).map(function (v) { return wordQ(v, r, false); }).concat(heard.slice(3, 6).map(function (v) { return wordQ(v, r, true); }), line, ask);
          return out.concat(heard.slice(6).map(function (v, i) { return wordQ(v, r, i % 2 === 1); })).slice(0, SIZE.lis);
        })(rng(seeds.lis)),
        cloze: (function (r) {
          var list = O.slice(0, 2).map(function (x) { return clozeQ(x.o.cloze, r, x); }).concat(P.cloze.map(function (x) { return clozeQ(x, r); }));
          // Câu ngữ pháp có sẵn trong file: phần 1 lấy câu chẵn, phần 2 lấy câu lẻ.
          var gx = [];
          (L.gx || []).forEach(function (g) { g.items.forEach(function (x) { if (x.k === 'mcq' && !Array.isArray(x.a) && x.full && (x.q.match(/[＿_]+/g) || []).length === 1 && !/[a-zà-ỹ]{3}/i.test(x.q)) gx.push(x); }); });
          gx = mix(gx.filter(function (x, i) { return i % 2 === p - 1; }), r).map(function (x) {
            return { tag: 'Ngữ pháp', stem: x.q.replace(/[＿_]+/, '_'), py: '', o: mix(x.o, r), ans: x.o[x.a], note: x.full[2], full: x.full[0], fpy: x.full[1], why: x.e };
          });
          var more = mix((L.cloze || []).filter(function (x) { return inPart(x.t, p); }), r).map(function (x) { return { tag: 'Điền từ', stem: x.q.replace(/[＿_]+/, '_'), py: '', o: pickFrom(x.w, x.d, 4, r), ans: x.w, note: x.vi, full: x.zh, fpy: x.py, word: x.w }; });
          return mix(fill(list.concat(gx), more, SIZE.cloze, function (x) { return han(x.full); }), r);
        })(rng(seeds.cloze)),
        order: (function (r) {
          var of = function (x) { return { zh: x[0].split(' '), py: x[1].split('|').map(function (y, i) { return i || NAME.test(x[0]) ? y : y.charAt(0).toLowerCase() + y.slice(1); }), fpy: x[1].replace(/\|/g, ' ') + ({ '？': '?', '！': '!' }[x[2]] || '.'), full: x[0].replace(/ /g, '') + x[2], vi: x[3] }; };
          var file = mix((L.wo || []).filter(function (x) { return inPart(x.t, p) && x.c.length > 3 && x.c.length < 9; }), r).map(function (x) { return { zh: x.c, py: [], full: x.zh, fpy: x.py, vi: x.vi }; });
          var spare = mix(D.parts[3 - p].order, r).map(of);
          return mix(P.order.map(of).concat(file, spare).slice(0, SIZE.order), r).map(function (x) {
            x.mix = mix(x.zh.map(function (w, i) { return i; }), r);
            if (x.mix.every(function (k, i) { return k === i; })) x.mix.reverse();
            return x;
          });
        })(rng(seeds.order)),
        tf: (function (r) {
          var late = O.slice(2, 4);
          var sent = P.tran.map(function (x) { return tranQ(x); }).concat(late.map(function (x) { return tranQ(x.o.tran, x); }));
          var lines = mix(LINES.filter(function (x) { var n = han(x.zh).length; return inPart(x.t, p) && n > 3 && n < 15; }), r).slice(0, 3).map(function (x) { return tranQ([x.zh, x.py, x.vi]); });
          var w = late.map(function (x) { return tranQ(x.o.word, x); });
          mix(words(p), r).forEach(function (v) { if (w.length + sent.length + lines.length < SIZE.tf) w.push({ zh: bare(v.zh), py: v.py, vi: v.vi, alt: twins(v), word: true }); });
          return mix(w, r).concat(mix(sent.concat(lines), r));
        })(rng(seeds.tf))
      };
    } finally { part = was; }
  }
  /** Từ khác trong bài có cùng nghĩa tiếng Việt. */
  function twins(v) { return L.vocab.filter(function (x) { return x !== v && x.vi === v.vi; }).map(function (x) { return bare(x.zh); }); }

  /** Một đề kiểm tra: { a: 15 câu chọn, b: 15 câu gõ }. Đề 1 và đề 2 lấy câu khác nhau; từ ôn hỏi ngược với Luyện tập ở đề 1. */
  function examOf(p, de, old, seed) {
    var r = rng(seed);
    var P = D.parts[p];
    var O = oldOf(old);
    var half = function (list, other) { return list.filter(function (x, i) { return i % 2 === (other ? 2 - de : de - 1); }); };
    var mine = LINES.filter(function (x) { return inPart(x.t, p); });
    var mean = fill(mix(half(mine), r), mix(half(mine, true), r), 5, function (x) { return x.au; }).map(function (x) {
      return { tag: 'Nghe và chọn nghĩa đúng của câu', au: x.au, o: pickFrom(x.vi, mine.map(function (y) { return y.vi; }), 4, r), ans: x.vi, long: true, full: x.zh, fpy: x.py, note: x.vi, skill: 'Nghe' };
    });
    var oc = (de === 1 ? O.slice(2, 4) : O.slice(0, 2)).map(function (x) { return clozeQ(x.o.cloze, r, x); });
    var ot = (de === 1 ? O.slice(0, 2) : O.slice(2, 4)).map(function (x) { return tranQ(x.o.tran, x); });
    var fresh = half(P.tcloze).map(function (x) { return clozeQ(x, r); });
    var tf = half((L.tf || []).filter(function (x) { return inPart(x.t, p); })).slice(0, 3).map(function (x) {
      return { tag: 'Đúng hay sai? (theo bài khóa ' + (x.t + 1) + ')', stem: x.s, py: '', o: ['✓ Đúng', '✕ Sai'], ans: x.a ? '✓ Đúng' : '✕ Sai', note: '', fixed: true };
    });
    var known = half(P.cloze).concat(half(P.cloze, true)).map(function (x) { return clozeQ(x, r); });
    var readQ = mix(oc.concat(tf, fresh, known).slice(0, 10), r);
    readQ.forEach(function (x) { x.skill = 'Đọc'; });
    // Nghe gõ lại: tối đa 2 câu ngắn của bài khóa, còn lại là từ mới.
    var asked = mean.map(function (x) { return x.au; });
    var short = half(mine.filter(function (x) { return han(x.zh).length <= 12; })).filter(function (x) { return asked.indexOf(x.au) < 0; }).slice(0, 2);
    var w = half(words(p).filter(spoken));
    w = mix(w, r).concat(mix(half(words(p).filter(spoken), true), r)); // phần ít từ thì mượn của đề kia
    var dict = short.map(function (x) { return { zh: x.zh, py: x.py, vi: x.vi, au: x.au, alt: [] }; })
      .concat(w.map(function (v) { return { zh: bare(v.zh), py: v.py, vi: v.vi, au: 'w:' + v.wf, alt: [], word: true }; })).slice(0, 5);
    dict.forEach(function (x) { x.skill = 'Nghe'; });
    var mineT = mix(ot.concat(half(P.ttran).map(function (x) { return tranQ(x); })), r);
    var quen = half(P.tran).map(function (x) { return tranQ(x); });
    var tran = quen.slice(0, Math.max(0, 10 - mineT.length)).concat(mineT).slice(0, 10);
    tran.forEach(function (x) { x.skill = 'Dịch'; });
    return { a: mix(mean, r).concat(readQ), b: mix(dict, r).concat(tran) };
  }

  /** 1 = đúng, 0,5 = gần đúng, 0 = sai. */
  function grade(q, val) {
    var u = han(val);
    if (!u) return 0;
    var S = window.__hskSame;
    var ok = [q.zh].concat(q.alt || []).some(function (z) { return han(z) === u || (S && S.same(z, val, q.au ? null : q.vi)); });
    if (ok) return 1;
    return !q.word && near(han(q.zh), u) >= 0.75 ? 0.5 : 0;
  }
  function near(a, b) { // độ giống nhau của 2 câu theo dãy chữ chung dài nhất
    var row = [];
    for (var i = 0; i <= b.length; i += 1) row.push(0);
    for (i = 1; i <= a.length; i += 1) {
      var left = 0;
      for (var j = 1; j <= b.length; j += 1) { var up = row[j]; row[j] = a[i - 1] === b[j - 1] ? left + 1 : Math.max(up, row[j - 1]); left = up; }
    }
    return row[b.length] / Math.max(a.length, b.length);
  }

  // ---------- màn Học
  function card(title) { return h('div', { class: 'card' }, title ? h('h2', null, title) : null); }
  function textNo(i) { return L.texts[i].id.replace(/^课文\s*(\d)\s*/, function (m, d) { return 'Bài khóa ' + d + ' · '; }).replace(/ · $/, ''); }

  function vVocab(P) {
    var box = card('📖 Từ mới · HSK 3 · Bài ' + NO + ' · ' + L.zh);
    box.appendChild(h('p', { class: 'sub onlypc' }, 'Từ mới xếp theo 4 bài khóa. Chạm vào ô chữ để xem lại từng nét, bấm “Tự viết” để tập viết.'));
    P.appendChild(box);
    [0, 1, 2, 3].forEach(function (t) {
      var list = L.vocab.filter(function (v) { return textOfWord[v.zh] === t; });
      if (!list.length) return;
      box.appendChild(h('div', { class: 'vhead' }, 'BÀI KHÓA ' + (t + 1) + ' · ' + list.length + ' TỪ'));
      var grid = h('div', { class: 'vgrid' });
      list.forEach(function (v) { grid.appendChild(wordCard(v)); });
      box.appendChild(grid);
    });
    (L.phr || []).length && extra(box, 'CỤM TỪ', L.phr);
    (L.proper || []).length && extra(box, 'TÊN RIÊNG', L.proper);
  }
  function wordCard(v) {
    var ex = h('div', { class: 'ex' }, h('div', { class: 'exh' }, 'VÍ DỤ'));
    var list = v.exs || [v.ex, v.ex2].filter(Boolean);
    list.slice(0, 2).forEach(function (e) {
      var i = e.zh.indexOf(bare(v.zh));
      var line = LINES.filter(function (x) { return x.zh === e.zh; })[0];
      ex.appendChild(h('div', { class: 'exz' }, h('span', { class: 'hz zh' }, i < 0 ? e.zh : [e.zh.slice(0, i), h('b', null, bare(v.zh)), e.zh.slice(i + bare(v.zh).length)]), line ? spk(line.au) : null));
      ex.appendChild(h('div', { class: 'rpy' }, e.py));
      ex.appendChild(h('div', { class: 'exv' }, e.vi));
    });
    return h('div', { class: 'vc' },
      h('div', { class: 'big' }, h('span', { class: 'hz zh n' + Math.min(4, v.zh.length) }, v.zh), h('div', { class: 'rpy' }, v.py), spoken(v) ? spk('w:' + v.wf) : null),
      h('div', { class: 'info' }, h('div', { class: 'pos' }, K.posName(v.pos)), h('div', { class: 'mean' }, v.vi), ex));
  }
  function extra(box, title, list) {
    box.appendChild(h('div', { class: 'vhead' }, title));
    var g = h('div', { class: 'vgrid small' });
    list.forEach(function (v) { g.appendChild(h('div', { class: 'vp' }, h('b', { class: 'zh' }, v.zh), ' ', h('span', { class: 'rpy' }, v.py), h('div', null, v.vi), v.eg ? h('div', { class: 'exz zh' }, v.eg[0]) : null)); });
    box.appendChild(g);
  }

  function vGram(P) {
    K.tGram(P, L);
    swapEnd(P);
    // Nút ẩn pinyin riêng của mục này: đã có nút 拼音 chung.
    [].forEach.call(P.querySelectorAll('.sec .ctl'), function (x) { x.parentNode.removeChild(x); });
  }
  function vSyn(P) { K.tSyn(P, L); swapEnd(P); }
  /** Nút cuối mục của file mở tab cũ: đổi thành nút sang Luyện tập. */
  function swapEnd(P) {
    var last = P.lastElementChild;
    if (last && last.classList.contains('ctl')) P.removeChild(last);
    P.appendChild(h('div', { class: 'flowend' }, h('button', { class: 'btn2', type: 'button', onclick: function () { open('lam'); } }, '🎯 Sang luyện tập')));
  }

  // Đọc theo cả bài: đọc một câu, nghỉ cho học sinh nhắc lại, rồi sang câu sau.
  var walk = null;
  function stopWalk() {
    if (!walk) return;
    clearTimeout(walk.timer);
    walk.btn.textContent = '🗣️ Đọc theo cả bài';
    lit(walk.box, -1);
    walk = null;
  }
  function lit(box, i) { [].forEach.call(box.querySelectorAll('.ln'), function (x, k) { x.classList.toggle('now', k === i); }); }
  function startWalk(box, t, btn) {
    stopAll();
    var me = walk = { btn: btn, box: box, timer: 0 };
    btn.textContent = '⏹ Dừng';
    var go1 = function (i) {
      if (walk !== me) return;
      if (i >= t.lines.length) { stopWalk(); return; }
      lit(box, i);
      var c = (CUES[t.track] || [])[i] || [0, 3];
      if (!playKey('s:' + t.track + ':' + i, function () { me.timer = setTimeout(function () { go1(i + 1); }, (c[1] - c[0]) * 1300 + 700); })) stopWalk();
    };
    go1(0);
  }
  function vTalk(P) {
    var top = card('🗣️ Luyện nói bài khóa · 3 bước');
    top.appendChild(h('div', { class: 'steps3' }, ['Nghe từng câu (🔊)', 'Bật “🗣️ Đọc theo cả bài”: máy đọc rồi chờ bạn đọc', 'Bấm 🎤 để nói, xem chữ nào đọc chưa rõ'].map(function (x, i) { return h('div', null, h('b', null, i + 1), h('span', null, x)); })));
    if (!Speech) top.appendChild(h('p', { class: 'sub' }, 'Trình duyệt này chưa chấm được giọng nói. Nút 🎤 sẽ thu âm để bạn nghe lại giọng mình.'));
    P.appendChild(top);
    L.texts.forEach(function (t, ti) {
      var box = card('🎧 ' + textNo(ti));
      var au = K.audioEl(t.track, 'Nghe ' + textNo(ti));
      au.setAttribute('controlslist', 'nodownload');
      au.addEventListener('play', function () { stopAudio(); stopWalk(); });
      au.addEventListener('timeupdate', function () { if (au.paused) return; var at = -1; (CUES[t.track] || []).forEach(function (c, i) { if (au.currentTime >= c[0] - 0.15) at = i; }); lit(box, at); });
      au.addEventListener('pause', function () { lit(box, -1); });
      box.appendChild(au);
      var w = h('button', { class: 'btn2', type: 'button', onclick: function () { if (walk && walk.btn === w) stopAll(); else startWalk(box, t, w); } }, '🗣️ Đọc theo cả bài');
      var hide = h('button', { class: 'btn2 alt', type: 'button', onclick: function () { hide.textContent = box.classList.toggle('novi') ? 'Hiện nghĩa' : 'Ẩn nghĩa'; } }, 'Ẩn nghĩa');
      box.appendChild(h('div', { class: 'tools' }, w, hide));
      t.lines.forEach(function (ln, i) {
        var out = h('div', { class: 'said', role: 'status' });
        box.appendChild(h('div', { class: 'ln' + (ln.spk === 'B' ? ' b' : '') }, h('div', { class: 'who' }, ln.nm || ln.spk),
          h('div', { class: 'lnz' }, h('div', { class: 'rpy' }, ln.py), h('div', { class: 'zh hz' }, ln.zh), h('div', { class: 'vi' }, ln.vi), out),
          h('div', { class: 'lnb' }, spk('s:' + t.track + ':' + i), mic(ln.zh, out))));
      });
      P.appendChild(box);
    });
  }

  // Nói: có bộ nhận giọng thì chấm theo chữ, không thì thu âm nghe lại.
  var Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  var live = null;
  function mic(zh, out) {
    var b = h('button', { class: 'hspk', type: 'button', 'aria-label': 'Nói câu này', onclick: function () {
      if (live) { live(); return; }
      stopAll();
      if (Speech && zh) hear(zh, out, b); else record(out, b, '🎤');
    } }, '🎤');
    return b;
  }
  function hear(zh, out, b) {
    var s = new Speech();
    s.lang = 'zh-CN'; s.interimResults = false; s.maxAlternatives = 3;
    b.textContent = '⏹'; out.textContent = '🎤 Đang nghe, bạn đọc đi…';
    var got = false;
    live = function () { s.stop(); };
    s.onresult = function (e) {
      got = true;
      var best = '';
      var ref = han(zh);
      [].forEach.call(e.results[0], function (x) { if (near(ref, han(x.transcript)) >= near(ref, han(best))) best = x.transcript; });
      var ok = matchMarks(ref, han(best));
      var n = ok.filter(Boolean).length / ref.length;
      out.textContent = '';
      out.appendChild(h('b', null, n >= 0.9 ? '★★★ ' : n >= 0.7 ? '★★ ' : n >= 0.4 ? '★ ' : ''));
      var k = 0;
      String(zh).split('').forEach(function (c) { out.appendChild(h('span', { class: 'zh ' + (han(c) ? (ok[k++] ? 'yes' : 'no') : '') }, c)); });
      out.appendChild(h('div', { class: 'sub' }, n >= 0.9 ? 'Rất tốt!' : 'Chữ màu đỏ máy nghe chưa rõ. Nghe mẫu rồi đọc lại nhé.'));
    };
    s.onerror = function (e) { got = true; out.textContent = e.error === 'not-allowed' ? '⚠️ Bạn cần cho phép dùng micro.' : '⚠️ Chưa nghe rõ, bạn thử lại nhé.'; };
    s.onend = function () { live = null; b.textContent = '🎤'; if (!got) out.textContent = '⚠️ Chưa nghe thấy gì, bạn thử lại nhé.'; };
    try { s.start(); } catch (e) { live = null; b.textContent = '🎤'; out.textContent = ''; }
  }
  function matchMarks(a, b) {
    var t = [];
    for (var i = a.length; i >= 0; i -= 1) { t[i] = []; for (var j = b.length; j >= 0; j -= 1) t[i][j] = i === a.length || j === b.length ? 0 : a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]); }
    var out = []; i = 0; j = 0;
    while (i < a.length) { if (j < b.length && a[i] === b[j]) { out.push(true); i += 1; j += 1; } else if (j < b.length && t[i][j + 1] > t[i + 1][j]) j += 1; else { out.push(false); i += 1; } }
    return out;
  }
  function record(out, b, label) {
    if (!navigator.mediaDevices || !window.MediaRecorder) { out.textContent = '⚠️ Trình duyệt này chưa thu âm được. Bạn mở bằng Chrome hoặc Safari bản mới nhé.'; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var m = new MediaRecorder(st);
      var data = [];
      m.ondataavailable = function (e) { if (e.data && e.data.size) data.push(e.data); };
      m.onstop = function () {
        live = null; b.textContent = label;
        st.getTracks().forEach(function (x) { x.stop(); });
        out.textContent = '';
        out.appendChild(h('audio', { controls: true, src: URL.createObjectURL(new Blob(data, { type: m.mimeType })) }));
      };
      live = function () { if (m.state !== 'inactive') m.stop(); };
      m.start();
      b.textContent = '⏹ Dừng';
      out.textContent = '🔴 Đang thu âm, bạn nói đi…';
    }).catch(function () { out.textContent = '⚠️ Bạn cần cho phép dùng micro.'; });
  }

  // Phản xạ: câu hỏi trong bài khóa, trả lời bằng câu kế tiếp.
  var tick = 0;
  function vReact(P) {
    var list = [];
    LINES.forEach(function (x, i) { var y = LINES[i + 1]; if (/[？?]$/.test(x.zh) && y && y.t === x.t) list.push([x, y]); });
    var box = card('⚡ Luyện phản xạ · Nghe câu hỏi, trả lời ngay');
    P.appendChild(box);
    box.appendChild(h('p', { class: 'sub' }, 'Nghe câu hỏi trong bài khóa, trả lời thành tiếng trong 6 giây rồi xem câu trả lời mẫu. Bạn trả lời khác mẫu mà đúng ý cũng được.'));
    var at = 0;
    var body = h('div');
    box.appendChild(body);
    function draw() {
      clearInterval(tick);
      stopAll();
      K.clear(body);
      var q = list[at][0], a = list[at][1];
      var bar = h('b'), ans = h('div', { class: 'rans', hidden: true }), said = h('div', { class: 'said', role: 'status' });
      var reveal = function () { clearInterval(tick); ans.hidden = false; };
      var ask = function () {
        clearInterval(tick); ans.hidden = true; bar.style.width = '100%';
        playKey(q.au, function () { var left = 60; tick = setInterval(function () { left -= 1; bar.style.width = left / 0.6 + '%'; if (left <= 0) reveal(); }, 100); });
      };
      body.appendChild(h('div', { class: 'rx' }, h('div', { class: 'qno' }, 'CÂU ' + (at + 1) + '/' + list.length + ' · BÀI KHÓA ' + (q.t + 1)),
        h('div', { class: 'tools mid' }, h('button', { class: 'btn2', type: 'button', onclick: ask }, '🎧 Nghe câu hỏi'), h('button', { class: 'btn2 alt', type: 'button', onclick: reveal }, '👁 Xem trả lời mẫu')),
        h('u', { class: 'rbar' }, bar), ans, said,
        h('div', { class: 'tools mid' }, h('button', { class: 'btn2 alt', type: 'button', disabled: at === 0, onclick: function () { at -= 1; draw(); } }, '◀ Câu trước'),
          h('button', { class: 'btn2', type: 'button', disabled: at === list.length - 1, onclick: function () { at += 1; draw(); } }, 'Câu sau ▶'))));
      [[q, 'Câu hỏi'], [a, 'Trả lời mẫu']].forEach(function (x) { ans.appendChild(h('div', { class: 'ln' }, h('div', { class: 'who' }, x[1]), h('div', { class: 'lnz' }, h('div', { class: 'rpy' }, x[0].py), h('div', { class: 'zh hz' }, x[0].zh), h('div', { class: 'vi' }, x[0].vi)), h('div', { class: 'lnb' }, spk(x[0].au)))); });
    }
    if (list.length) draw(); else body.appendChild(h('p', null, 'Bài này không có câu hỏi để luyện phản xạ.'));
  }

  function vTell(P) {
    var top = card('🎤 Luyện thuyết trình · Kể lại bài khóa');
    top.appendChild(h('p', { class: 'sub' }, 'Nhìn từ khóa, kể lại nội dung bài khóa bằng lời của mình trong khoảng 1 phút. Thu âm rồi nghe lại, so với bài mẫu.'));
    P.appendChild(top);
    L.texts.forEach(function (t, ti) {
      var box = card(textNo(ti));
      var keys = L.vocab.filter(function (v) { return t.lines.some(function (x) { return x.zh.indexOf(bare(v.zh)) >= 0; }); }).slice(0, 8);
      box.appendChild(h('div', { class: 'keys' }, keys.map(function (v) { return h('span', null, h('b', { class: 'zh' }, bare(v.zh)), ' ', h('span', { class: 'rpy' }, v.py)); })));
      var out = h('div', { class: 'said', role: 'status' });
      var hint = h('div', { hidden: true }, t.lines.map(function (x) { return h('p', null, '• ' + x.vi); }));
      var text = h('div', { hidden: true }, t.lines.map(function (x) { return h('div', { class: 'ln' }, h('div', { class: 'lnz' }, h('div', { class: 'rpy' }, x.py), h('div', { class: 'zh hz' }, x.zh))); }), h('div', { class: 'tools' }, spk('t:' + t.track, true)));
      var flip = function (el, name) { var b = h('button', { class: 'btn2 alt', type: 'button', onclick: function () { el.hidden = !el.hidden; b.textContent = (el.hidden ? 'Xem ' : 'Ẩn ') + name; } }, 'Xem ' + name); return b; };
      var rec = h('button', { class: 'btn2', type: 'button', onclick: function () { if (live) live(); else { stopAll(); record(out, rec, '🎤 Thu âm'); } } }, '🎤 Thu âm');
      box.appendChild(h('div', { class: 'tools' }, rec, flip(hint, 'gợi ý tiếng Việt'), flip(text, 'bài mẫu')));
      box.appendChild(out); box.appendChild(hint); box.appendChild(text);
      P.appendChild(box);
    });
  }

  // ---------- Luyện tập. Lưu: { v, seeds: {dạng: hạt giống}, old: [4 từ], todo: [dạng còn phải làm], res: {dạng: [đúng, tổng]}, a: {dạng: câu trả lời} }
  var VERSION = 1; // tăng khi cách dựng câu hoặc câu soạn thêm thay đổi: bài làm dở theo bản cũ được bỏ
  var flow = null;
  function loadFlow() {
    flow = get('p' + part, null);
    if (!flow || flow.v !== VERSION || !flow.seeds || !Array.isArray(flow.todo)) flow = { v: VERSION, seeds: {}, old: pickOld(part), todo: ids(), res: {}, a: {} };
    ids().forEach(function (id) { if (!flow.seeds[id]) flow.seeds[id] = newSeed(); });
  }
  var save = function () { put('p' + part, flow); };
  function restart(list) {
    if (list.length === STEPS.length) flow.old = pickOld(part);
    list.forEach(function (id) { delete flow.res[id]; delete flow.a[id]; flow.seeds[id] = newSeed(); });
    flow.todo = list;
    save();
    redraw();
  }
  function partBar() {
    var b = shell.bar.firstChild;
    [].forEach.call(b.children, function (x, i) { x.className = 'tab' + (i + 1 === part ? ' on' : ''); });
  }
  function vFlow(P, fresh) {
    loadFlow();
    while (flow.todo.length && flow.res[flow.todo[0]]) { flow.todo.shift(); fresh = true; }
    save();
    var id = flow.todo[0];
    if (!id) { finish(P, fresh); return; }
    var at = ids().indexOf(id);
    P.appendChild(h('div', { class: 'flowtop' }, h('span', null, 'Dạng ' + (at + 1) + '/5 · Kỹ năng ' + stepOf(id).skill),
      h('div', null, STEPS.map(function (s, i) { return h('i', { class: i === at ? 'on' : flow.res[s.id] ? 'ok' : '' }); }))));
    var box = card(stepOf(id).title);
    var q = practiceOf(part, flow.old, flow.seeds)[id];
    var a = flow.a[id] || (flow.a[id] = {});
    var total = SIZE[id];
    var count = h('span', { class: 'cnt' }), bar = h('b');
    box.appendChild(h('div', { class: 'bar' }, count, h('u', null, bar), h('button', { class: 'btn2 alt', type: 'button', onclick: function () { if (!Object.keys(a).length || flow.res[id] || ask2(this)) { restart2(id); } } }, '↺ Làm lại')));
    var end = h('div', { class: 'flowend' });
    P.appendChild(box);
    P.appendChild(end);
    var step = { id: id, a: a, box: box, save: save,
      progress: function (n) { count.textContent = '✔ ' + n + '/' + total; bar.style.width = n / total * 100 + '%'; },
      done: function (right, quiet) {
        if (!flow.res[id]) { flow.res[id] = [right, total]; save(); }
        K.clear(end);
        var s = stepOf(flow.todo[1]);
        end.appendChild(h('div', { class: 'card res' }, h('div', { class: 'big' }, num(right) + '/' + total), h('button', { class: 'btn2', type: 'button', onclick: next }, s ? 'Làm tiếp: ' + s.name + ' ➜' : 'Làm tiếp: xem điểm ➜')));
        if (!quiet && right / total >= 0.8) { K.playSnd('win'); }
      } };
    end.appendChild(h('button', { class: 'btn2 alt', type: 'button', onclick: function () { skip(step, right()); } }, 'Bỏ qua dạng này ➜'));
    var right = { match: drawMatch, lis: drawPick, cloze: drawPick, order: drawOrder, tf: drawType }[id](step, q);
  }
  /** Hỏi lại ngay trên nút thay cho hộp thoại. */
  function ask2(b) {
    if (b.dataset.sure) return true;
    b.dataset.sure = 1; var was = b.textContent; b.textContent = 'Bấm lần nữa để làm lại';
    setTimeout(function () { delete b.dataset.sure; b.textContent = was; }, 3000);
    return false;
  }
  function restart2(id) { delete flow.res[id]; delete flow.a[id]; flow.seeds[id] = newSeed(); save(); redraw(); }
  function skip(step, right) { if (!flow.res[step.id]) flow.res[step.id] = [right, SIZE[step.id]]; next(); }
  function next() { flow.todo.shift(); save(); redraw(true); }

  function oldTag(q) { return q.from ? h('small', { class: 'old' }, 'Ôn ' + q.from) : null; }
  /** Câu có chỗ trống "_"; shown = chữ điền vào. */
  function gapNode(stem, shown) {
    var p = String(stem).split('_');
    return h('div', { class: 'stem zh' }, p.length < 2 ? stem : [p[0], h('u', null, shown || '\u00a0\u00a0\u00a0\u00a0'), p.slice(1).join('_')]);
  }
  function afterNode(q, ok) {
    return h('div', { class: 'fb2 ' + (ok ? 'g' : 'b') }, h('b', null, ok ? '✓ Đúng rồi!' : '✗ Đáp án: ' + q.ans), q.full ? h('div', { class: 'zh fz' }, q.full) : null, q.fpy ? h('div', { class: 'rpy' }, q.fpy) : null, q.note ? h('div', null, q.note) : null, q.why ? h('div', { class: 'sub' }, '💡 ' + q.why) : null);
  }
  function drawPick(step, list) {
    var a = step.a;
    var right = function () { return list.filter(function (q, i) { return q.o[a[i]] === q.ans; }).length; };
    var upd = function (quiet) {
      var n = Object.keys(a).length;
      step.progress(n);
      if (n === list.length) step.done(right(), quiet);
    };
    var first = null;
    list.forEach(function (q, i) {
      var box = h('div', { class: 'q' });
      step.box.appendChild(box);
      function draw() {
        K.clear(box);
        var did = a[i] !== undefined;
        var ok = did && q.o[a[i]] === q.ans;
        box.appendChild(h('div', { class: 'qhd' }, h('span', { class: 'qno' }, 'CÂU ' + (i + 1)), oldTag(q), h('span', { class: 'chip2 ' + (did ? (ok ? 'ok' : 'bad') : '') }, did ? (ok ? '✓ Đúng' : '✗ Sai') : '○ Chưa làm')));
        if (q.au) { box.appendChild(h('div', null, spk(q.au, true))); box.appendChild(h('div', { class: 'qtag' }, q.tag)); }
        if (q.stem) box.appendChild(gapNode(q.stem, did ? q.ans : ''));
        if (q.py && !did) box.appendChild(h('div', { class: 'rpy' }, q.py));
        var opts = h('div', { class: 'opts' + (q.long ? ' long' : '') });
        q.o.forEach(function (o, k) {
          opts.appendChild(h('button', { type: 'button', class: 'op ' + (/[\u3400-\u9fff]/.test(o) ? 'zh ' : '') + (did && o === q.ans ? 'good' : did && k === a[i] ? 'wrong' : ''), disabled: did, onclick: function () {
            a[i] = k; step.save(); if (o === q.ans) K.playSnd('ok'); draw(); upd();
          } }, o));
        });
        box.appendChild(opts);
        if (did) box.appendChild(afterNode(q, ok));
      }
      draw();
      if (!first && a[i] === undefined) first = box;
    });
    upd(true);
    if (first && Object.keys(a).length) setTimeout(function () { first.scrollIntoView({ block: 'center' }); }, 60);
    return right;
  }

  function drawMatch(step, q) {
    var a = step.a;
    if (!a.ok) { a.ok = []; a.bad = []; }
    var sel = -1, wrong = -1;
    step.box.appendChild(h('p', { class: 'sub' }, 'Chạm một chữ Hán bên trái, rồi chạm nghĩa tương ứng bên phải.'));
    var grid = h('div', { class: 'mgrid' });
    step.box.appendChild(grid);
    var right = function () { return a.ok.filter(function (i) { return a.bad.indexOf(i) < 0; }).length; };
    function draw(quiet) {
      K.clear(grid);
      var l = h('div'), r = h('div');
      q.list.forEach(function (w, i) { l.appendChild(h('button', { type: 'button', class: 'mb zh' + (sel === i ? ' sel' : ''), disabled: a.ok.indexOf(i) >= 0, onclick: function () { sel = i; wrong = -1; playKey(w.zh); draw(true); } }, w.zh, h('span', { class: 'rpy' }, w.py))); });
      q.right.forEach(function (i) { r.appendChild(h('button', { type: 'button', class: 'mb' + (wrong === i ? ' miss' : ''), disabled: a.ok.indexOf(i) >= 0, onclick: function () {
        if (sel < 0) return;
        if (sel === i) { a.ok.push(i); sel = -1; wrong = -1; K.playSnd('ok'); } else { if (a.bad.indexOf(sel) < 0) a.bad.push(sel); wrong = i; }
        step.save(); draw();
      } }, q.list[i].vi)); });
      grid.appendChild(l); grid.appendChild(r);
      step.progress(a.ok.length);
      if (a.ok.length === q.list.length) step.done(right(), quiet);
    }
    draw(true);
    return right;
  }

  function drawOrder(step, list) {
    var a = step.a;
    var right = function () { return list.filter(function (q, i) { return a[i] && a[i].d && a[i].ok; }).length; };
    var upd = function (quiet) {
      var n = list.filter(function (q, i) { return a[i] && a[i].d; }).length;
      step.progress(n);
      if (n === list.length) step.done(right(), quiet);
    };
    list.forEach(function (q, i) {
      var box = h('div', { class: 'q' });
      step.box.appendChild(box);
      function draw() {
        K.clear(box);
        var s = a[i] || (a[i] = { p: [], miss: 0 });
        var chip = function (k) { return h('button', { type: 'button', class: 'tk zh', disabled: !!s.d, onclick: function () {
          var at = s.p.indexOf(k);
          if (at < 0) s.p.push(k); else s.p.splice(at, 1);
          s.no = false;
          if (s.p.length === q.zh.length) judge();
          step.save(); draw(); upd();
        } }, q.zh[k], q.py[k] ? h('span', { class: 'rpy' }, q.py[k]) : null); };
        function judge() {
          var got = s.p.map(function (k) { return q.zh[k]; }).join('');
          var ok = han(got) === han(q.full) || (window.__hskSame && window.__hskSame.same(q.full, got, q.vi));
          if (ok) { s.d = 1; s.ok = s.miss ? 0 : 1; s.got = 1; K.playSnd('ok'); return; }
          s.miss += 1; s.no = true;
          if (s.miss >= 2) { s.d = 1; s.ok = 0; }
        }
        box.appendChild(h('div', { class: 'qhd' }, h('span', { class: 'qno' }, 'CÂU ' + (i + 1)), h('span', { class: 'chip2 ' + (s.d ? (s.ok ? 'ok' : 'bad') : '') }, s.d ? (s.ok ? '✓ Đúng' : s.got ? '◐ Đúng ở lần 2' : '✗ Sai') : '○ Chưa làm')));
        box.appendChild(h('div', { class: 'qtag' }, q.vi));
        if (s.d) { box.appendChild(h('div', { class: 'fb2 ' + (s.got ? 'g' : 'b') }, s.got ? null : h('b', null, 'Câu đúng:'), h('div', { class: 'zh fz' }, q.full), h('div', { class: 'rpy' }, q.fpy || q.py.join(' ')))); return; }
        box.appendChild(h('div', { class: 'tks pick' }, s.p.length ? s.p.map(chip) : h('span', null, 'Chạm các từ theo đúng thứ tự')));
        box.appendChild(h('div', { class: 'tks' }, q.mix.filter(function (k) { return s.p.indexOf(k) < 0; }).map(chip)));
        if (s.no) box.appendChild(h('div', { class: 'fb2 b' }, 'Chưa đúng thứ tự. Chạm vào từ để lấy ra rồi xếp lại, còn 1 lần.'));
      }
      draw();
    });
    upd(true);
    return right;
  }

  function inputOf(val, on, next1) {
    return h('input', { class: 'tin zh', type: 'text', lang: 'zh', placeholder: 'Gõ chữ Hán…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: val || '', oninput: on, onkeydown: function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); next1(e.target); } } });
  }
  function jump(el) { var all = [].slice.call(document.querySelectorAll('#panel .tin')); var n = all[all.indexOf(el) + 1]; if (n) n.focus(); else el.blur(); }
  function typedNode(q, val) {
    var s = grade(q, val);
    return h('div', { class: 'fb2 ' + (s === 1 ? 'g' : s ? 'h' : 'b') }, h('b', null, s === 1 ? '✓ Đúng' : s ? '◐ Gần đúng (0,5 điểm)' : han(val) ? '✗ Chưa đúng' : '✗ Chưa làm'), h('div', { class: 'zh fz' }, q.zh), h('div', { class: 'rpy' }, q.py), q.au ? h('div', null, q.vi) : null);
  }
  function drawType(step, list) {
    var a = step.a;
    if (!a.t) a.t = {};
    var right = function () { return list.reduce(function (s, q, i) { return s + grade(q, a.t[i] || ''); }, 0); };
    var typed = function () { return list.filter(function (q, i) { return han(a.t[i] || ''); }).length; };
    step.box.appendChild(h('p', { class: 'sub' }, 'Gõ xong cả 15 câu rồi bấm “Chấm điểm”. Không cần gõ dấu câu.'));
    var body = h('div');
    step.box.appendChild(body);
    function draw(quiet) {
      K.clear(body);
      list.forEach(function (q, i) {
        body.appendChild(h('div', { class: 'q' }, h('div', { class: 'qhd' }, h('span', { class: 'qno' }, 'CÂU ' + (i + 1)), oldTag(q)), h('div', { class: 'vq' }, q.vi), h('div', { class: 'rpy' }, q.py),
          a.done ? [h('div', { class: 'mine zh' }, a.t[i] || '(chưa gõ)'), typedNode(q, a.t[i] || '')] : inputOf(a.t[i], function (e) { a.t[i] = e.target.value; step.save(); step.progress(typed()); }, jump)));
      });
      step.progress(typed());
      if (a.done) { step.done(right(), quiet); return; }
      body.appendChild(h('div', { class: 'flowend' }, h('button', { class: 'btn2', type: 'button', onclick: function () {
        if (typed() < list.length && !this.dataset.sure) { this.dataset.sure = 1; this.textContent = 'Còn ' + (list.length - typed()) + ' câu chưa gõ. Bấm lần nữa để chấm'; return; }
        a.done = 1; step.save(); draw(); document.querySelector('.card.res').scrollIntoView({ block: 'center' });
      } }, '✅ Chấm điểm')));
    }
    draw(true);
    return right;
  }

  function rowsNode(rows, test) {
    var low = [];
    var out = SKILLS.filter(function (k) { return rows[k] && rows[k][1]; }).map(function (k) {
      var p = rows[k][0] / rows[k][1];
      if (p < 0.8) low.push([k, p]);
      return h('div', { class: 'hsr' }, h('span', null, ICON[k] + ' ' + k), h('u', null, h('b', { class: p < 0.5 ? 'low' : p < 0.8 ? 'mid' : '', style: 'width:' + Math.round(p * 100) + '%' })), h('em', null, num(rows[k][0]) + '/' + rows[k][1]));
    });
    low.sort(function (a, b) { return a[1] - b[1]; });
    var k = low.length && low[0][0];
    out.push(h('p', null, k ? ['Bạn luyện thêm kỹ năng ', h('b', null, k), ' nhé (đạt là đúng từ 80%).'] : test ? 'Đạt cả ba kỹ năng. Bạn có thể học tiếp.' : 'Rất tốt! Bạn làm đúng từ 80% ở mọi kỹ năng.'));
    if (k) out.push(h('button', { class: 'btn2', type: 'button', onclick: function () { loadFlow(); flow.todo = []; save(); more(k); } }, ICON[k] + ' Luyện thêm ' + k), ' ');
    return out;
  }
  function more(skill) {
    var list = STEPS.filter(function (s) { return s.skill === skill; }).map(function (s) { return s.id; });
    list.forEach(function (id) { delete flow.res[id]; delete flow.a[id]; flow.seeds[id] = newSeed(); });
    flow.todo = list; save();
    open('lam');
  }
  function finish(P, fresh) {
    var rows = {}, r = 0, t = 0;
    STEPS.forEach(function (s) {
      var x = flow.res[s.id] || [0, SIZE[s.id]];
      var y = rows[s.skill] || (rows[s.skill] = [0, 0]);
      y[0] += x[0]; y[1] += x[1]; r += x[0]; t += x[1];
    });
    if (!fresh) window.__hskRestored = true; // mở lại kết quả cũ: resultCapture.client.js không lưu lần nữa
    P.appendChild(h('div', { class: 'card res' }, h('h2', null, '🏁 Kết quả luyện tập'), h('div', { class: 'big' }, num(r) + '/' + t), rowsNode(rows),
      h('button', { class: 'btn2 alt', type: 'button', onclick: function () { restart(ids()); } }, '↺ Làm lại từ đầu'), ' ',
      h('button', { class: 'btn2 alt', type: 'button', onclick: function () { open('dea'); } }, '📝 Sang bài kiểm tra')));
    if (fresh && r / t >= 0.8) K.confetti(true);
  }

  // ---------- Kiểm tra. Lưu: { v, seed, old, i, a: [lựa chọn], t: {câu gõ}, done }
  function vExam(P, de) {
    var key = 'k' + part + de;
    loadFlow(); save();
    var s = get(key, null);
    if (!s || s.v !== VERSION) s = { v: VERSION, seed: newSeed(), old: flow.old, i: 0, a: [], t: {} };
    var X = examOf(part, de, s.old, s.seed);
    var keep = function () { put(key, s); };
    var body = h('div');
    P.appendChild(body);
    var again = function () { s = { v: VERSION, seed: newSeed(), old: flow.old, i: 0, a: [], t: {} }; X = examOf(part, de, s.old, s.seed); keep(); draw(); window.scrollTo(0, 0); };
    function draw(back) {
      K.clear(body);
      stopAudio();
      if (s.done) { result(back); return; }
      if (s.i < X.a.length) pick(); else type();
    }
    function head(title, n, total, label) {
      var c = card(title);
      c.appendChild(h('div', { class: 'bar' }, h('span', { class: 'cnt' }, label), h('u', null, h('b', { style: 'width:' + n / total * 100 + '%' }))));
      body.appendChild(c);
      return c;
    }
    function pick() {
      var q = X.a[s.i];
      var c = head('📝 Kiểm tra đề ' + de + ' · Bước 1: Trắc nghiệm (15 câu)', s.i, 15, 'Câu ' + (s.i + 1) + '/15');
      var box = h('div', { class: 'q' });
      if (q.au) box.appendChild(h('div', null, spk(q.au, true)));
      box.appendChild(h('div', { class: 'qtag' }, q.tag === 'Điền từ' ? 'Chọn từ điền vào chỗ trống' : q.tag, ' ', oldTag(q)));
      if (q.stem) box.appendChild(gapNode(q.stem));
      box.appendChild(h('div', { class: 'opts' + (q.long ? ' long' : '') }, q.o.map(function (o, k) {
        return h('button', { type: 'button', class: 'op' + (/[\u3400-\u9fff]/.test(o) ? ' zh' : ''), onclick: function () { s.a[s.i] = k; s.i += 1; keep(); draw(); if (s.i === X.a.length) window.scrollTo(0, 0); } }, o);
      })));
      c.appendChild(box);
    }
    function type() {
      var typed = function () { return X.b.filter(function (q, i) { return han(s.t[i] || ''); }).length; };
      var c = head('📝 Kiểm tra đề ' + de + ' · Bước 2: Gõ chữ Hán (15 câu)', typed(), 15, 'Đã gõ ' + typed() + '/15');
      X.b.forEach(function (q, i) {
        if (i === 0) c.appendChild(h('div', { class: 'vhead' }, '🎧 NGHE RỒI GÕ LẠI (5 CÂU)'));
        if (i === 5) c.appendChild(h('div', { class: 'vhead' }, '⌨️ DỊCH SANG TIẾNG TRUNG (10 CÂU)'));
        c.appendChild(h('div', { class: 'q' }, h('div', { class: 'qhd' }, h('span', { class: 'qno' }, 'CÂU ' + (i + 1)), oldTag(q)), q.au ? spk(q.au, true) : h('div', { class: 'vq' }, q.vi),
          inputOf(s.t[i], function (e) { s.t[i] = e.target.value; keep(); c.querySelector('.cnt').textContent = 'Đã gõ ' + typed() + '/15'; c.querySelector('.bar b').style.width = typed() / 15 * 100 + '%'; }, jump)));
      });
      c.appendChild(h('div', { class: 'flowend' }, h('button', { class: 'btn2', type: 'button', onclick: function () {
        if (typed() < 15 && !this.dataset.sure) { this.dataset.sure = 1; this.textContent = 'Còn ' + (15 - typed()) + ' câu chưa gõ. Bấm lần nữa để nộp'; return; }
        s.done = 1; keep(); remember(); draw(); window.scrollTo(0, 0);
      } }, '📨 Nộp bài')));
    }
    var okA = function (q, i) { return q.o[s.a[i]] === q.ans; };
    /** Từ cũ nào làm đúng, từ nào sai: lượt sau ôn từ sai trước. */
    function remember() {
      var seen = get('old', {});
      var add = function (w, ok) { if (w) seen[w] = [((seen[w] || [0])[0]) + 1, ok ? 0 : 1]; };
      X.a.forEach(function (q, i) { add(q.old, okA(q, i)); });
      X.b.forEach(function (q, i) { add(q.old, grade(q, s.t[i] || '') === 1); });
      put('old', seen);
    }
    function result(back) {
      var rows = { Nghe: [0, 0], 'Dịch': [0, 0], 'Đọc': [0, 0] }, r = 0;
      var add = function (q, x) { rows[q.skill][0] += x; rows[q.skill][1] += 1; r += x; };
      X.a.forEach(function (q, i) { add(q, okA(q, i) ? 1 : 0); });
      X.b.forEach(function (q, i) { add(q, grade(q, s.t[i] || '')); });
      if (back) window.__hskRestored = true;
      var fix = h('div', { hidden: true });
      X.a.forEach(function (q, i) { if (!okA(q, i)) fix.appendChild(h('div', { class: 'q' }, h('div', { class: 'qtag' }, q.tag), q.au ? spk(q.au) : null, q.stem ? gapNode(q.stem, q.stem.indexOf('_') < 0 ? '' : q.ans) : null, h('div', { class: 'sub' }, 'Bạn chọn: ' + (q.o[s.a[i]] || '')), afterNode(q, false))); });
      X.b.forEach(function (q, i) { if (grade(q, s.t[i] || '') < 1) fix.appendChild(h('div', { class: 'q' }, q.au ? spk(q.au) : h('div', { class: 'vq' }, q.vi), h('div', { class: 'sub' }, 'Bạn gõ: ' + (s.t[i] || '(chưa gõ)')), typedNode(q, s.t[i] || ''))); });
      var wrong = fix.children.length;
      var see = h('button', { class: 'btn2 alt', type: 'button', onclick: function () { fix.hidden = !fix.hidden; see.textContent = (fix.hidden ? '👁 Xem ' : 'Ẩn ') + wrong + ' câu chưa đúng'; } }, '👁 Xem ' + wrong + ' câu chưa đúng');
      body.appendChild(h('div', { class: 'card res' }, h('h2', null, '🏁 Kết quả kiểm tra · Phần ' + part + ' · Đề ' + de), h('div', { class: 'big' }, num(r) + '/30'), rowsNode(rows, true), wrong ? see : null, ' ',
        h('button', { class: 'btn2 alt', type: 'button', onclick: function () { open(de === 1 ? 'deb' : 'dea'); } }, '📝 Làm đề ' + (3 - de)), ' ',
        h('button', { class: 'btn2 alt', type: 'button', onclick: again }, '↺ Làm lại đề này'), weakNode(X, s)));
      body.appendChild(fix);
      if (!back && r >= 24) K.confetti(true);
    }
    draw(true);
  }
  function weakNode(X, s) {
    var dict = L.vocab.map(function (v) { return [bare(v.zh), v.py, v.vi]; }).concat(oldList().map(function (x) { return x.o.word; }));
    var miss = {};
    X.a.forEach(function (q, i) { if (q.word && q.o[s.a[i]] !== q.ans) miss[q.word] = 1; });
    X.b.forEach(function (q, i) { var u = s.t[i] || ''; if (grade(q, u) < 1) dict.forEach(function (w) { if (q.zh.indexOf(w[0]) >= 0 && u.indexOf(w[0]) < 0) miss[w[0]] = 1; }); });
    var list = dict.filter(function (w) { return miss[w[0]] && !(miss[w[0]] = 0); }).slice(0, 12);
    return list.length ? h('div', { class: 'weak' }, h('b', null, 'Từ cần ôn lại'), list.map(function (w) { return h('span', null, h('span', { class: 'zh hz' }, w[0]), ' ', h('span', { class: 'rpy' }, w[1]), ' ' + w[2].replace(/\s*[（(].*$/, '')); })) : null;
  }

  // ---------- màn Trình chiếu của giáo viên (hsk2Show.client.js)
  window.__hskDeck = function () {
    var p = window.PART;
    var seeds = {};
    ids().forEach(function (id) { seeds[id] = newSeed(); });
    var q = practiceOf(p, pickOld(p), seeds);
    var r = rng(newSeed());
    var means = L.vocab.map(function (v) { return v.vi; });
    var old = function (x) { return x.from ? ' <small class="old">Ôn ' + x.from + '</small>' : ''; };
    var gap = function (s) { return esc(s).replace('_', '______'); };
    var items = {
      match: q.match.list.map(function (w) { return { big: w.zh, say: w.zh, py: w.py, opts: pickFrom(w.vi, means, 4, r), ans: w.vi }; }),
      lis: q.lis.map(function (x) { return { au: x.au, stem: function () { return esc(x.tag) + (x.stem ? '<br><span class="hz">' + gap(x.stem) + '</span>' : ''); }, long: x.long, opts: x.o, ans: x.ans, fb: function () { return (x.full ? '<b>' + esc(x.full) + '</b>' : '') + (x.fpy ? '<div class="tc-tp">' + esc(x.fpy) + '</div>' : '') + esc(x.note || ''); } }; }),
      cloze: q.cloze.map(function (x) { var s = x.stem.split('_'); return { a: [s[0], s[1]], py: esc(x.py || '') + old(x), opts: x.o, ans: x.ans, note: esc(x.note || '') + (x.why ? '<br>💡 ' + esc(x.why) : '') }; }),
      order: q.order.map(function (x) { return { parts: x.mix.map(function (k) { return [x.zh[k], x.py[k] || '']; }), ans: x.full, py: x.fpy || x.py.join(' '), n: x.zh.length, vi: x.vi }; }),
      tf: q.tf.map(function (x) { return { vi: esc(x.vi) + old(x), ans: x.zh, py: x.py }; })
    };
    return STEPS.map(function (x) { return { id: x.id, name: x.id === 'tf' ? 'Dịch' : x.name, icon: x.title.split(' ')[0], items: items[x.id] }; });
  };
  window.playKey = function (k) { return playKey(k); };
  window.speak = speak;
  window.stopAudio = function () { stopAll(); };
  window.PART = 1;
  // Bài làm đã tự lưu: trang web không cần hỏi lại lúc thoát (resume.client.js).
  window.__hskKept = function () { return /-(lam|dea|deb)$/.test(location.hash); };

  // ---------- khung: cột mục học (máy tính), hàng mục học (điện thoại), Phần 1 / Phần 2, nút 拼音
  var shell = null;
  function build() {
    document.head.appendChild(css); // đứng sau kiểu chữ của file
    shell = { bar: h('div', { id: 'h3bar' }) };
    var b = h('div', { id: 'partbar', class: 'tabs' }, [1, 2].map(function (p) {
      return h('button', { class: 'tab', type: 'button', onclick: function () { part = p; window.PART = p; K.ST.set('h3f_part', [NO, p]); redraw(); } }, 'Phần ' + p + ' · Bài khóa ' + (p * 2 - 1) + ' và ' + p * 2);
    }));
    shell.bar.appendChild(b);
    var save0 = K.ST.get('h3f_part', null);
    if (save0 && save0[0] === NO) part = window.PART = save0[1];
    var py = h('button', { id: 'h3py', type: 'button', 'aria-label': 'Ẩn hoặc hiện pinyin', onclick: function () { K.togPy(); mark(); } }, '拼音');
    var mark = function () { var off = document.body.classList.contains('hide-py'); py.classList.toggle('off', off); document.body.classList.toggle('nopy', off); };
    var small = window.matchMedia('(max-width:700px)');
    var place = function () { (small.matches ? document.getElementById('top') : document.body).appendChild(py); };
    if (small.addEventListener) small.addEventListener('change', place);
    place();
    var ttl = document.querySelector('#top .ttl');
    if (ttl) { K.clear(ttl); ttl.appendChild(document.createTextNode('HSK 3 · Bài ' + NO)); ttl.appendChild(h('small', null, L.zh + ' · ' + D.vi)); }
    shell.mark = mark;
  }
  function open(tab) { stopAll(); K.go('bai' + NO + '-' + tab); }
  var here = 'vocab';
  function redraw(fresh) { stopAll(); draw(fresh); window.scrollTo(0, 0); }
  function groupOf(tab) { return GROUPS.filter(function (g) { return g[2].indexOf(tab) >= 0; })[0]; }
  function groupButtons(cls, tab) {
    return GROUPS.map(function (g) { return h('button', { class: cls + (g === groupOf(tab) ? ' on' : ''), type: 'button', onclick: function () { open(g[2][0]); } }, h('i', null, g[1].split(' ')[0]), ' ' + g[1].split(' ').slice(1).join(' ')); });
  }
  function draw(fresh) {
    var tab = here;
    var main = K.main;
    clearInterval(tick);
    if (live) live();
    K.clear(main);
    document.body.dataset.main = { hoc: 'learn', luyen: 'practice', kt: 'test' }[groupOf(tab)[0]];
    document.body.dataset.tab = tab;
    var side = document.getElementById('drawer');
    K.clear(side);
    side.appendChild(h('h4', null, 'Mục học'));
    groupButtons('it', tab).forEach(function (b) { side.appendChild(b); });
    main.appendChild(h('div', { class: 'groups' }, groupButtons('grp', tab)));
    main.appendChild(h('div', { class: 'hero' }, h('h1', null, 'HSK 3 · Bài ' + NO + ' — ', zhSpan(L.zh), ' ' + D.vi), h('p', null, h('span', { class: 'rpy' }, L.py), h('span', null, '4 bài khóa, ' + L.vocab.length + ' từ mới, ' + (L.gram || []).length + ' mẫu câu'))));
    var learn = groupOf(tab)[0] === 'hoc';
    if (!learn) { main.appendChild(shell.bar); partBar(); }
    if (tab !== 'lam') {
      main.appendChild(h('div', { class: 'tabs', id: 'subtabs' }, TABS.filter(function (t) { return groupOf(tab)[2].indexOf(t[0]) >= 0 && (t[0] !== 'syn' || (K.tSyn && (L.syn || []).length)); })
        .map(function (t) { return h('button', { class: 'tab' + (t[0] === tab ? ' on' : ''), type: 'button', onclick: function () { open(t[0]); } }, t[1]); })));
    }
    if (tab === 'vocab') main.appendChild(h('div', { class: 'pcbar' }, h('button', { class: 'btn2', type: 'button', onclick: function () { stopAll(); K.slideLesson(L); } }, '🖥️ Trình chiếu cả bài')));
    var P = h('div', { id: 'panel' });
    main.appendChild(P);
    ({ vocab: vVocab, gram: vGram, noi: vTalk, phanxa: vReact, ke: vTell, the: function (x) { K.tFlash(x, L); }, syn: vSyn,
      lam: function (x) { vFlow(x, fresh); }, dea: function (x) { vExam(x, 1); }, deb: function (x) { vExam(x, 2); } })[tab](P);
    shell.mark();
    if (window.__hskScan) window.__hskScan();
  }
  window.__h3 = {
    TABS: TABS, GROUPS: GROUPS,
    /** Câu của một phần, để kiểm tra bằng máy. */
    test: function (p, seed) { var s = {}; ids().forEach(function (id) { s[id] = seed; }); var old = pickOld(p); return { old: old, flow: practiceOf(p, old, s), exams: [examOf(p, 1, old, seed), examOf(p, 2, old, seed)] }; },
    bar: function () { return shell && shell.bar.firstChild; },
    grade: function (q, v) { return grade(q, v); },
    view: function (kit, n, tab) {
      K = kit; h = K.h; L = K.L;
      if (!shell) { prepare(); build(); }
      here = groupOf(tab) && !(tab === 'syn' && !(K.tSyn && (L.syn || []).length)) ? tab : 'vocab';
      stopAll();
      draw();
      window.scrollTo(0, 0);
    }
  };

  // ---------- hình thức
  var css = document.createElement('style');
  css.textContent = '#menu,#pyfab,#top #snd,#top .present{display:none!important}'
    + '#drawer{padding:1rem .7rem!important}#drawer .it{background:#fff!important;border:0;border-radius:1rem!important;box-shadow:0 3px 0 #D3E0EF!important;font-weight:800!important;font-size:1rem!important;padding:.8rem 1rem!important;margin:0 0 .7rem;color:#233B5D!important}'
    + 'html body #drawer .it.on{background:#2E9E44!important;color:#fff!important;box-shadow:0 4px 0 #237A34!important}'
    + '@media(min-width:900px){#inner>.groups{display:none}}@media(max-width:899px){#drawer,#ovl{display:none!important}}'
    + '.hero{margin:0 0 1rem;color:#233B5D}.hero h1{font-size:1.55rem;line-height:1.3;margin:0}.hero p{margin:.2rem 0 0;color:#5F6D83}.hero .rpy{margin-right:.8rem;color:#5F6D83!important}'
    + '.card{background:#fff;border:2px solid #E3ECF6;border-radius:1.3rem;box-shadow:0 4px 0 #D3E6F5;padding:1.2rem 1.3rem;margin:0 0 1.1rem;color:#2B3A55}.card>h2{margin:0 0 .7rem;font-size:1.25rem;line-height:1.35;color:#233B5D}'
    + '.sub{color:#5F6D83;font-size:.95rem;margin:.2rem 0 .7rem}.btn2{border:0;border-radius:1rem;background:#2E9E44;box-shadow:0 4px 0 #237A34;color:#fff;font:inherit;font-weight:800;padding:.6rem 1.2rem;min-height:44px;cursor:pointer;margin:.2rem 0}'
    + '.btn2.alt{background:#fff;color:#233B5D;box-shadow:0 3px 0 #D3E0EF;border:2px solid #D3E0EF}.btn2:disabled{opacity:.45;cursor:default}'
    + '.hspk{border:0;background:#E3F3E7;border-radius:50%;width:44px;height:44px;font-size:1.1rem;cursor:pointer;flex:none;padding:0}'
    + '.rpy{color:#0F766E}.hide-py .rpy{display:none!important}'
    + '.vhead{font-weight:800;font-size:.9rem;letter-spacing:.03em;color:#46566F;margin:1.1rem 0 .7rem}.vgrid{display:grid;grid-template-columns:1fr 1fr;gap:.9rem}.vgrid.small{grid-template-columns:repeat(auto-fill,minmax(14rem,1fr))}'
    + '.vp{border:1.5px solid #E3ECF6;border-radius:1rem;padding:.7rem .9rem}.vp b{font-size:1.4rem}.vc{display:flex;gap:1rem;border:1.5px solid #E3ECF6;border-radius:1.2rem;padding:1rem;min-width:0;align-items:flex-start}'
    + '.vc .big{flex:none;width:7.2rem;text-align:center;font-size:1rem;font-weight:400;letter-spacing:0;line-height:1.5}.vc .big .hz{display:block;font-size:2.5rem;font-weight:700;color:#233B5D;line-height:1.2}.vc .big .hz.n3{font-size:2rem}.vc .big .hz.n4{font-size:1.6rem}.vc .big .rpy{margin:.15rem 0 .35rem;overflow-wrap:anywhere}.vc .info{flex:1;min-width:0}'
    + '.vc .pos{color:#5F6D83;font-size:.9rem}.vc .mean{font-weight:700;color:#233B5D}.ex{border:1.5px solid #D3E0EF;border-radius:1rem;padding:.6rem .8rem;margin-top:.5rem;background:#F7FBFF}.exh{font-size:.75rem;font-weight:800;color:#5F6D83;text-align:center}'
    + '.exz{font-size:1.25rem;line-height:1.45;margin-top:.3rem}.exz b{color:#C00000}.exz .hspk{vertical-align:middle;margin-left:.3rem;width:38px;height:38px;font-size:.95rem}.ex .rpy,.exv{font-size:.92rem}.exv{color:#5F6D83}'
    + '#subtabs,#partbar{flex-wrap:wrap!important;overflow:visible!important;margin:0 0 1rem!important;gap:.55rem!important}.pcbar{margin:-.3rem 0 .9rem}'
    + '.steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem}.steps3 div{display:flex;gap:.6rem;align-items:center;background:#E8F6EC;border-radius:1rem;padding:.7rem .9rem}.steps3 b{flex:none;width:2rem;height:2rem;border-radius:50%;background:#2E9E44;color:#fff;display:grid;place-items:center}'
    + '.card audio{display:block;width:100%;max-width:40rem;margin:.3rem auto}.tools{display:flex;flex-wrap:wrap;gap:.6rem;margin:.6rem 0}.tools.mid{justify-content:center}'
    + '.ln{display:flex;gap:.8rem;align-items:flex-start;padding:.7rem .6rem;border-top:1px dashed #D3E0EF;border-radius:.8rem}.ln.now{background:#FFF6DA}.ln .who{flex:none;min-width:4.2rem;font-weight:800;color:#1F7A34;font-size:.95rem;padding-top:.2rem}.ln.b .who{color:#B3261E}.lnz{flex:1;min-width:0}.lnz .hz{font-size:1.55rem;line-height:1.5;color:#233B5D}.lnz .vi{color:#5F6D83}.novi .vi{display:none}.lnb{display:flex;gap:.4rem;flex:none}'
    + '.said{margin-top:.3rem}.said .yes{color:#1F7A34;font-size:1.3rem}.said .no{color:#D32F2F;font-size:1.3rem;text-decoration:underline}'
    + '.rx{text-align:center}.rbar{display:block;height:.7rem;border-radius:1rem;background:#E3E9F0;overflow:hidden;max-width:26rem;margin:.8rem auto}.rbar b{display:block;height:100%;width:100%;background:#F2B33D}.rans{text-align:left}'
    + '.keys{display:flex;flex-wrap:wrap;gap:.5rem}.keys>span{background:#FFF3D6;border-radius:.9rem;padding:.35rem .8rem}.keys b{font-size:1.25rem}'
    + '.old{display:inline-block;background:#FFF3D6;color:#8A5A00;border-radius:1rem;padding:.1rem .6rem;font-size:.8rem;font-weight:700}'
    + '.flowtop{display:flex;align-items:center;gap:.8rem;margin:0 0 .8rem;font-weight:800;color:#33475B}.flowtop div{flex:1;display:flex;gap:.35rem}.flowtop i{flex:1;height:.6rem;border-radius:1rem;background:#D5DEE8}.flowtop i.ok{background:#2f9e5a}.flowtop i.on{background:#F2B33D}.flowend{text-align:center;margin:1rem 0}'
    + '.bar{display:flex;align-items:center;gap:.8rem;margin-bottom:.8rem}.bar u{flex:1;height:.6rem;border-radius:1rem;background:#E3E9F0;overflow:hidden;text-decoration:none}.bar u b{display:block;height:100%;background:#2f9e5a;border-radius:1rem}.cnt{border:2px solid #F2D0B0;border-radius:1rem;padding:.25rem .8rem;font-weight:800;white-space:nowrap}'
    + '#panel .q{background:#fff;border:1.5px solid #E3ECF6;border-radius:1.1rem;padding:1rem;margin:.9rem 0}.qhd{display:flex;gap:.6rem;align-items:center;margin-bottom:.4rem}.qno{color:#C00000;font-weight:800;font-size:.9rem}.chip2{margin-left:auto;background:#EEF2F7;border-radius:1rem;padding:.15rem .7rem;font-size:.85rem;font-weight:700;color:#5F6D83;white-space:nowrap}.chip2.ok{background:#DFF3E4;color:#14532D}.chip2.bad{background:#FDE3E3;color:#8A1111}'
    + '.qtag{font-weight:800;margin:.5rem 0 .3rem;color:#33475B}.stem{font-size:1.45rem;line-height:1.55;color:#233B5D;margin:.3rem 0}.stem u{display:inline-block;min-width:3rem;text-align:center;text-decoration:none;border-bottom:3px solid #233B5D;color:#1F7A34;line-height:1.25}.vq{font-weight:700;font-size:1.1rem}'
    + '.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.6rem;margin:.7rem 0 .2rem}.opts.long{grid-template-columns:1fr}'
    + '.op,.mb{font:inherit;font-weight:700;background:#fff;border:2px solid #D3E0EF;border-radius:1rem;box-shadow:0 3px 0 #D3E0EF;color:#233B5D;padding:.6rem .9rem;min-height:48px;cursor:pointer;line-height:1.4}.op.zh{font-size:1.35rem}.opts.long .op{text-align:left}.op:disabled{cursor:default}'
    + '.op.good{background:#DFF3E4;border-color:#2F9E5A;color:#14532D}.op.wrong{background:#FDE3E3;border-color:#D33;color:#8A1111}'
    + '.fb2{margin-top:.6rem;border-radius:.9rem;padding:.6rem .9rem;background:#EAF6EE}.fb2.b{background:#FDEEEE}.fb2.h{background:#FFF6DA}.fb2 .fz{font-size:1.3rem;color:#233B5D}.mine{font-size:1.25rem;margin-top:.4rem}'
    + '.mgrid{display:grid;grid-template-columns:1fr 1fr;gap:.9rem}.mb{display:block;width:100%;margin:0 0 .6rem;min-height:56px}.mb.zh{font-size:1.5rem}.mb .rpy{display:block;font-size:.85rem;font-weight:600}.mb.sel{border-color:#F2A33A;background:#FFF6DA}.mb.miss{border-color:#D33;background:#FDE3E3}.mb:disabled{opacity:.4;background:#DFF3E4}'
    + '.tks{display:flex;flex-wrap:wrap;gap:.55rem;margin:.6rem 0}.tks.pick{min-height:4.2rem;border:2px dashed #B9CBE4;border-radius:1rem;padding:.6rem;align-items:center}.tks.pick>span{color:#64748B}.tk{font:inherit;font-size:1.35rem;font-weight:600;background:#fff;border:2px solid #D3E0EF;border-radius:.9rem;padding:.35rem .8rem;min-height:48px;color:#233B5D;cursor:pointer}.tk .rpy{display:block;font-size:.8rem}'
    + '.tin{width:100%;font-size:1.3rem;padding:.6rem .9rem;border:2px solid #C9D7E8;border-radius:.9rem;margin-top:.5rem;background:#fff;color:#233B5D}.tin:focus{outline:3px solid #BFE5C9;border-color:#2E9E44}'
    + '.card.res{text-align:center}.res .big{font-size:3rem;font-weight:900;color:#1F7A34}.card.res>.btn2{margin:.25rem}.hsr{display:grid;grid-template-columns:5.2rem 1fr 4.6rem;align-items:center;gap:.7rem;margin:.8rem auto;max-width:34rem;text-align:left;font-weight:800}.hsr u{display:block;height:.8rem;border-radius:1rem;background:#E3E9F0;overflow:hidden}.hsr u b{display:block;height:100%;border-radius:1rem;background:#2f9e5a}.hsr u b.low{background:#E5533D}.hsr u b.mid{background:#F2A33D}.hsr em{font-style:normal;text-align:right}'
    + '.weak{margin:1rem auto;max-width:34rem;text-align:left}.weak>b{display:block;margin-bottom:.4rem}.weak>span{display:inline-block;background:#FFF3D6;border-radius:.8rem;padding:.35rem .7rem;margin:0 .4rem .4rem 0}'
    + '#h3py{position:fixed;right:1rem;bottom:1rem;z-index:40;background:#fff;color:#233B5D;border:2px solid #D3E0EF;border-radius:1rem;box-shadow:0 3px 8px rgba(40,80,130,.18);font:inherit;font-weight:800;padding:.5rem .9rem;min-height:44px;cursor:pointer}#h3py.off{opacity:.6;text-decoration:line-through}'
    + '#tc .tc-tb{font-size:.86rem}#tc .tc-tb button{padding:.35rem .7rem}.grp i,#drawer .it i{font-style:normal}[hidden]{display:none!important}@media(max-width:999px){#top #fsm,#top #fsp,.pcbar,.onlypc{display:none!important}}'
    + '@media(max-width:700px){#top .ttl small{display:none}#h3py{position:static;flex:none}.vgrid{grid-template-columns:1fr}.steps3{grid-template-columns:1fr}.card{padding:1rem .9rem}body:not([data-tab="vocab"]) .hero{display:none}.hero h1{font-size:1.2rem}.hero p{font-size:.9rem}.hero .rpy{display:none}'
    + '#inner>.groups{margin-bottom:1rem}.grp i{display:block;font-size:1.3rem;line-height:1.3}.grp{font-size:.8rem!important}body[data-main="learn"] #subtabs{display:grid;grid-template-columns:repeat(6,1fr)}body[data-main="learn"] #subtabs .tab{grid-column:span 3;padding:.5rem .3rem;font-size:.86rem}'
    + 'body[data-main="learn"] #subtabs .tab:nth-child(1),body[data-main="learn"] #subtabs .tab:nth-child(2),body[data-main="learn"] #subtabs .tab:nth-child(6){grid-column:span 2}body[data-main="learn"] #subtabs .tab:nth-child(6){order:-1}body[data-main="learn"] #subtabs .tab:nth-child(1),body[data-main="learn"] #subtabs .tab:nth-child(2){order:-2}.sec>.note{display:none}'
    + '#subtabs .tab,#partbar .tab{flex:1 1 auto;white-space:normal;padding:.5rem .5rem;font-size:.9rem;min-height:44px}#partbar .tab,body[data-main="test"] #subtabs .tab{flex:1 1 0}'
    + '#panel .q{padding:.8rem}.opts:not(.long){grid-template-columns:1fr 1fr}.ln{flex-wrap:wrap;gap:.1rem .8rem}.ln .who{flex:1;padding-top:.6rem}.ln .lnb{order:1}.ln .lnz{order:2;flex-basis:100%}.vc{flex-wrap:wrap}.vc .big{width:100%!important}.vc .info{flex-basis:100%}.bar .btn2{padding:.45rem .7rem;font-size:.9rem;white-space:nowrap}}';

})();
