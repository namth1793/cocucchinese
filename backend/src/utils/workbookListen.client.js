/* Trình nghe của "Sách bài tập HSK 2". Chèn vào BÊN TRONG hàm của file, ngay sau trình nghe có sẵn
 * (xem workbookListen.js): các hàm trùng tên ở đây thay cho hàm cũ, dùng chung AU, AUS, ALLPOS, CPOS, P, st... của file.
 *  - Nghe cả bài: thanh tua, trang tự lật theo câu đang đọc.
 *  - Nghe từng câu: hết câu thì đếm ngược rồi sang câu sau, hoặc tự bấm "Câu trước / Câu sau".
 *  - Từng câu thoại trong câu đó: bấm số để nghe riêng.
 *  - Chỗ đang nghe dở được nhớ cùng bài làm, thoát ra vào lại vẫn nghe tiếp được.
 * Khoá (key): 'all' cả bài; 'q:l4' câu 4; 'ex:l2' ví dụ; 's:l4' các câu thoại của câu 4; 's:ex:l2' của ví dụ. */
var LSN = __DATA__; // dur: số giây của file nghe; s: giây đầu, giây cuối từng câu thoại
var LKEY = '__hsk360_resume_nghe:' + location.pathname;
var SES = false; // đang nghe từng câu: lật sang câu nào thì đọc luôn câu đó
var WAIT = null; // đếm ngược sang câu sau: { left, timer, ans }
var DRAG = false;
var AUTO_WAIT = 8;

function autoOn() { return st.auto !== false; }
function clipOf(i) {
  var p = P[i];
  if (!p || p.sec !== 'listen') return null;
  if (p.ex) {
    var c = EX[p.ex].filter(function (r) { return r.t === 'clip'; })[0];
    return c ? { key: 'ex:' + p.ex, id: 'ex:' + p.ex, a: c.a, b: c.b, name: 'phần ví dụ' } : null;
  }
  var q = BYID[p.items[0]];
  return q && q.clip ? { key: 'q:' + q.id, id: q.id, a: q.clip[0], b: q.clip[1], name: 'câu ' + q.n } : null;
}
function sentencesOf(key) { return (LSN.s && LSN.s[key.replace(/^(q|s):/, '')]) || []; }
function sentenceAt(list, t) {
  for (var i = list.length - 1; i > 0; i -= 1) if (t >= list[i][0] - 0.05) return i;
  return 0;
}

function saveListen() {
  if (window.__hskReplay) return;
  try {
    if (ALLPOS > 1 || Object.keys(CPOS).length) localStorage.setItem(LKEY, JSON.stringify({ all: ALLPOS, c: CPOS, page: st.page }));
    else localStorage.removeItem(LKEY);
  } catch (e) { /* trình duyệt chặn: không nhớ được chỗ nghe dở */ }
}
function keepPos() {
  if (!AU || !AUS.key) return;
  if (AUS.key === 'all') ALLPOS = AU.currentTime; else CPOS[AUS.key] = AU.currentTime;
}

function getAU() {
  if (AU) return AU;
  AU = new Audio(src('L'));
  AU.preload = 'auto';
  AU.addEventListener('ended', function () { if (AUS.key === 'all') { ALLPOS = 0; stopAU(); } else if (AUS.key) finishClip(); });
  AU.addEventListener('pause', setBtns);
  AU.addEventListener('play', setBtns);
  var n = 0;
  setInterval(function () {
    if (!AU || AU.paused || !AUS.key) return;
    if (AUS.key !== 'all' && AUS.end !== null && AU.currentTime >= AUS.end) { finishClip(); return; }
    n += 1;
    if (n % 5 === 0) { // 4 lần mỗi giây
      if (!AUS.wait) keepPos();
      if (AUS.key === 'all') follow();
      setBtns();
    }
    if (n % 100 === 0) saveListen();
  }, 50);
  return AU;
}
function stopAU() {
  if (AU) { try { AU.pause(); } catch (e) { /* chưa phát */ } }
  AUS.key = null; AUS.end = null;
  saveListen();
  setBtns();
}
function pauseAU() {
  if (!AU || AU.paused) return;
  if (!AUS.wait) keepPos();
  try { AU.pause(); } catch (e) { /* đã dừng */ }
  saveListen();
  setBtns();
}
/** wait: chưa nhảy tới đúng chỗ thì currentTime vẫn là chỗ cũ, không được ghi lại. */
function startAt(A, t) {
  AUS.wait = true;
  function go() {
    try { A.currentTime = t; } catch (e) { /* trình duyệt tự phát từ đầu */ }
    AUS.wait = false;
    var p = A.play();
    if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') stopAU(); });
    setBtns();
  }
  if (A.readyState >= 1) go();
  else { A.addEventListener('loadedmetadata', function f() { A.removeEventListener('loadedmetadata', f); go(); }); A.load(); }
}

/** Bấm nút nghe cả bài hoặc nghe câu: đang phát thì tạm dừng, không thì nghe tiếp chỗ dở. */
function playRange(a, b, key) {
  var A = getAU();
  var playing = AUS.key === key && !A.paused;
  cancelWait();
  if (!A.paused) pauseAU();
  if (playing) { SES = false; return; }
  if (key === 'all') {
    SES = false;
    AUS.key = 'all'; AUS.end = null;
    startAt(A, ALLPOS > 0 && ALLPOS < (LSN.dur || A.duration || Infinity) - 1 ? ALLPOS : 0);
    return;
  }
  SES = true;
  var p = CPOS[key];
  AUS.key = key; AUS.end = b;
  startAt(A, p > a && p < b - 0.3 ? p : a);
}
/** Nghe câu thoại thứ i. Bật "Tự sang câu" thì đọc liền các câu thoại sau, tắt thì hết câu đó là dừng. */
function playSentence(key, i) {
  var A = getAU();
  var list = sentencesOf(key);
  var k = 's:' + key.replace(/^q:/, '');
  var playing = AUS.key === k && !A.paused && sentenceAt(list, A.currentTime) === i;
  cancelWait();
  if (!A.paused) pauseAU();
  if (playing) { SES = false; return; }
  SES = true;
  var p = CPOS[k];
  AUS.key = k; AUS.end = (autoOn() ? list[list.length - 1] : list[i])[1];
  startAt(A, p > list[i][0] + 0.3 && p < list[i][1] - 0.3 ? p : list[i][0]);
}
/** Lật trang rồi cuộn tới câu hỏi: đầu trang toàn nút và bảng số câu, câu mới nằm khuất bên dưới. */
function turnTo(i) { go(i); $('#main').scrollIntoView({ block: 'start' }); }
function playPage(i) {
  var c = clipOf(i);
  if (!c) return;
  if (AU && !AU.paused) pauseAU();
  cancelWait();
  SES = false; // go() khỏi tự phát, phát ngay dưới đây
  if (i !== st.page) turnTo(i);
  delete CPOS[c.key];
  playRange(c.a, c.b, c.key);
}
function seekAll(t) {
  ALLPOS = t;
  cancelWait();
  SES = false;
  var A = getAU();
  if (!A.paused && AUS.key !== 'all') pauseAU();
  AUS.key = 'all'; AUS.end = null;
  startAt(A, t);
  follow(true);
}

/** Nghe hết 1 câu. */
function finishClip() {
  var key = AUS.key;
  var whole = key.slice(0, 2) !== 's:' || AUS.end === sentencesOf(key).slice(-1)[0][1];
  delete CPOS[key];
  stopAU();
  if (whole && SES && autoOn() && !st.sub && clipOf(st.page + 1)) startWait();
}
function ansNow() { return JSON.stringify(st.ans); }
function startWait() {
  cancelWait();
  WAIT = { left: AUTO_WAIT, ans: ansNow(), timer: setInterval(function () {
    WAIT.left -= 1;
    if (WAIT.left > 0) drawWait(); else playPage(st.page + 1);
  }, 1000) };
  drawWait();
}
function cancelWait() {
  if (!WAIT) return;
  clearInterval(WAIT.timer);
  WAIT = null;
  drawWait();
}
function drawWait() {
  var box = $('.nx-wait');
  if (!box) return;
  box.innerHTML = '';
  box.style.display = WAIT ? '' : 'none';
  if (!WAIT) return;
  box.appendChild(h('span', null, 'Sang ' + clipOf(st.page + 1).name + ' sau ' + WAIT.left + ' giây'));
  box.appendChild(h('button', { type: 'button', class: 'tb red', onclick: function () { playPage(st.page + 1); } }, 'Sang luôn'));
  box.appendChild(h('button', { type: 'button', class: 'tb', onclick: function () { SES = false; cancelWait(); } }, 'Ở lại'));
}

/** Nghe cả bài: trang lật theo câu đang đọc. Học viên đang xem phần Đọc, Viết hoặc tự lật trang thì để yên tới câu kế. */
var FOLLOWED = -1;
function follow(force) {
  var at = -1;
  for (var i = 0; i < P.length; i += 1) { var c = clipOf(i); if (c && c.a <= ALLPOS + 0.3) at = i; }
  if (at < 0 || (at === FOLLOWED && !force)) return;
  FOLLOWED = at;
  if (at !== st.page && P[st.page].sec === 'listen') turnTo(at);
}
/** Gọi sau mỗi lần lật trang: trả lời xong tự sang câu, hoặc bấm "Trang sau", thì đọc luôn câu mới. */
function afterGo(from) {
  cancelWait();
  saveListen();
  var c = clipOf(st.page);
  if (SES && autoOn() && !st.sub && AUS.key !== 'all' && c && st.page === from + 1) playPage(st.page);
}

/* ---- Giao diện ---- */
function topBar() {
  var bar = $('#nxAll');
  if (bar) return bar;
  var range = h('input', { type: 'range', min: '0', max: String(Math.floor(LSN.dur || 0)), step: '1', value: '0', 'aria-label': 'Tua cả bài nghe' });
  range.addEventListener('input', function () { DRAG = true; $('#nxTime').textContent = fmt(+range.value) + ' / ' + fmt(LSN.dur); });
  range.addEventListener('change', function () { DRAG = false; seekAll(+range.value); });
  bar = h('div', { id: 'nxAll' },
    h('button', { type: 'button', class: 'tb red', 'data-ak': 'all', 'data-lbl': '🎧 Nghe cả bài', onclick: function () { FOLLOWED = -1; playRange(0, null, 'all'); } }, '🎧 Nghe cả bài'),
    range,
    h('span', { id: 'nxTime' }, ''),
    h('button', { type: 'button', class: 'tb', id: 'nxZero', title: 'Nghe lại cả bài từ đầu', 'aria-label': 'Nghe lại cả bài từ đầu', onclick: function () { FOLLOWED = -1; seekAll(0); } }, '↺'));
  if (!LSN.dur) range.style.display = 'none';
  $('#main').parentNode.insertBefore(bar, $('#main'));
  return bar;
}
function setBtns() {
  var on = !!AU && !AU.paused;
  var bar = topBar();
  // Ở phần Đọc, Viết: ẩn, trừ lúc đang phát để còn bấm dừng.
  bar.style.display = P[st.page].sec === 'listen' || on ? '' : 'none';
  bar.classList.toggle('on', on);
  if (!DRAG) {
    bar.querySelector('input').value = String(Math.floor(ALLPOS));
    $('#nxTime').textContent = LSN.dur ? fmt(ALLPOS) + ' / ' + fmt(LSN.dur) : '';
  }
  $('#nxZero').style.display = ALLPOS > 1 ? '' : 'none';
  document.querySelectorAll('[data-ak]').forEach(function (b) {
    var k = b.getAttribute('data-ak');
    var me = on && AUS.key === k;
    var pos = k === 'all' ? ALLPOS > 1 : CPOS[k] > +b.getAttribute('data-a') + 0.5;
    var t = me ? '⏸ Tạm dừng' : pos ? '▶ Nghe tiếp' + (k === 'all' ? '' : ' ' + b.getAttribute('data-name')) : b.getAttribute('data-lbl');
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle('dark', me);
    b.classList.toggle('red', !me);
  });
  document.querySelectorAll('[data-sk]').forEach(function (b) {
    var key = b.getAttribute('data-sk');
    var sk = 's:' + key.replace(/^q:/, '');
    var list = sentencesOf(key);
    var i = +b.getAttribute('data-i');
    // Nghe cả câu thì số cũng sáng theo lần đọc thứ nhất.
    var t = AU && AU.currentTime;
    var lit = on && (AUS.key === sk || (AUS.key === key && t >= list[0][0] && t <= list[list.length - 1][1])) && sentenceAt(list, t) === i;
    var half = !on && CPOS[sk] > list[i][0] + 0.3 && CPOS[sk] < list[i][1] - 0.3;
    b.classList.toggle('on', lit);
    b.classList.toggle('half', half);
  });
  var au = $('.nx-auto');
  if (au) { var label = 'Tự sang câu: ' + (autoOn() ? 'Bật' : 'Tắt'); if (au.textContent !== label) au.textContent = label; }
}
/** Hàng nút trong thẻ câu hỏi (file gọi hàm này lúc vẽ câu có phần nghe). */
function abar(a, b, key, lbl) {
  var c = clipOf(st.page);
  var name = c ? c.name : '';
  var list = sentencesOf(key);
  // Vừa trả lời trong lúc đếm ngược: thôi đếm, để nút "Tự sang câu" của bài lo (đúng thì sang, sai thì ở lại đọc đáp án).
  if (WAIT && WAIT.ans !== ansNow()) cancelWait();
  var move = function (d, text) {
    return h('button', { type: 'button', class: 'tb', disabled: !clipOf(st.page + d), onclick: function () { playPage(st.page + d); } }, text);
  };
  var box = h('div', { class: 'nx' },
    h('div', { class: 'nx-row' },
      move(-1, '⏮ Câu trước'),
      h('button', { type: 'button', class: 'tb red', 'data-ak': key, 'data-lbl': lbl, 'data-name': name, 'data-a': String(a), onclick: function () { playRange(a, b, key); } }, lbl),
      move(1, 'Câu sau ⏭'),
      h('button', { type: 'button', class: 'tb nx-auto', onclick: function () {
        var top = document.getElementById('hskAuto');
        if (top) top.click(); else st.auto = !autoOn();
        if (!autoOn()) cancelWait();
        // Đang nghe câu thoại: đổi luôn chỗ dừng.
        if (AU && AUS.key && AUS.key.slice(0, 2) === 's:') { var l = sentencesOf(AUS.key); AUS.end = (autoOn() ? l[l.length - 1] : l[sentenceAt(l, AU.currentTime)])[1]; }
        setBtns();
      } }, 'Tự sang câu: Bật')));
  if (list.length > 1) {
    box.appendChild(h('div', { class: 'nx-row nx-s' }, h('span', null, 'Nghe từng câu thoại:'), list.map(function (x, i) {
      return h('button', { type: 'button', class: 'nx-n', 'data-sk': key, 'data-i': String(i), 'aria-label': 'Nghe câu thoại ' + (i + 1), onclick: function () { playSentence(key, i); } }, String(i + 1));
    })));
  }
  box.appendChild(h('div', { class: 'nx-row nx-wait', style: 'display:none', role: 'status' }));
  setTimeout(function () { drawWait(); setBtns(); }, 0);
  return box;
}

(function () {
  document.head.appendChild(h('style', null,
    '#nxAll{display:flex;align-items:center;gap:.6rem;max-width:62rem;margin:.8rem auto 0;padding:.5rem 1rem}'
    + '#nxAll.on{position:sticky;top:0;z-index:6;background:#fff;border-radius:0 0 .8rem .8rem;box-shadow:0 3px 10px rgba(35,59,93,.18)}'
    + '#nxAll .tb{white-space:nowrap;min-height:44px}#nxAll input{flex:1 1 4rem;min-width:0;height:44px;accent-color:var(--red2);cursor:pointer}'
    + '#nxTime{font-size:.8rem;color:var(--mute);white-space:nowrap;font-variant-numeric:tabular-nums}'
    + '#main{scroll-margin-top:4rem}'
    + '.nx{margin:.5rem 0 .9rem}.nx-row{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin:.4rem 0}.nx .tb{min-height:44px}.nx .tb[disabled]{opacity:.4;cursor:default}'
    + '.nx-s span,.nx-wait span{font-size:.9rem;font-weight:600;color:var(--mute)}'
    + '.nx-n{width:44px;height:44px;border-radius:50%;border:2px solid var(--red2);background:#fff;color:var(--red);font-weight:700;font-size:1rem}'
    + '.nx-n.on{background:var(--red2);color:#fff}.nx-n.half{border-style:dashed;background:var(--cream)}'
    + '.nx-wait{background:var(--cream);border-radius:.7rem;padding:.4rem .8rem}'
    + '@media(max-width:700px){#main{scroll-margin-top:7.5rem}#nxAll{flex-wrap:wrap;justify-content:space-between;gap:0 .5rem;padding:.4rem .9rem}#nxAll input{order:9;flex:1 0 100%;height:36px}.nx .tb{padding:.5rem .6rem;font-size:.85rem}}'));
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch (e) { /* chưa nghe lần nào */ }
  if (saved && typeof saved === 'object') {
    ALLPOS = +saved.all || 0;
    CPOS = saved.c && typeof saved.c === 'object' ? saved.c : {};
    // Chưa trả lời câu nào thì phần "làm tiếp" (resume.client.js) không nhớ trang: mở lại trang đang nghe.
    document.addEventListener('DOMContentLoaded', function () {
      if (st.page === 0 && !Object.keys(st.ans).length && saved.page > 0) go(saved.page);
    });
  }
  var leave = function () { if (AU && !AU.paused && !AUS.wait) keepPos(); saveListen(); if (typeof window.__hskStoreFlush === 'function') window.__hskStoreFlush(); };
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); });
  document.addEventListener('click', function (e) { if (e.target.id === 'hskAuto') setTimeout(function () { if (!autoOn()) cancelWait(); setBtns(); }, 0); });
}());
