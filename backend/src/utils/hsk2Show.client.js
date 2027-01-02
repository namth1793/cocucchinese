/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js). Chỉ cho các bài HSK 2, chỉ trên máy tính.
 * Nút "Trình chiếu" ở mục Luyện tập cho giáo viên giảng bài: tách từng dạng, hàng số để bấm chọn câu, mỗi lần một câu chữ to,
 * nút hiện đáp án, A− A+. Câu lấy từ window.__hskDeck (hsk2Practice.client.js); không ghi điểm, không đụng bài học sinh đang làm. */
(function () {
  /* global S, PART:writable, CL, playKey, speak, stopAudio, render:writable */
  var tabs = window.__h3 ? window.__h3.bar() : document.getElementById('partbar'); // bài HSK 3: thanh Phần 1 / Phần 2 chỉ nằm trên trang lúc mở Luyện tập, Kiểm tra
  if (window.__hskTeach || !window.__hskDeck || !tabs) return;
  window.__hskTeach = true;
  var css = document.createElement('style');
  css.textContent = '#tcgo{display:none}@media(min-width:1000px){body[data-main="practice"] #tcgo{display:inline-block;margin:0 0 .9rem}}'
    + '#tc{position:fixed;inset:0;z-index:110;display:none;flex-direction:column;background:#E6F3FB;color:#22324F;font-size:calc(1rem*var(--tc,1))}#tc.on{display:flex}@media(max-width:999px){#tc.on{display:none}}'
    + '#tc button{font:inherit;font-weight:700;border:2px solid #CFE3D8;border-radius:.8rem;background:#fff;color:#22324F;cursor:pointer;min-height:44px;padding:.4rem .9rem}'
    + '#tc button:focus-visible{outline:3px solid #F2B134;outline-offset:2px}#tc button:disabled{opacity:.45;cursor:default}'
    + '#tc .tc-tb{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.6rem 1rem;background:#fff;box-shadow:0 2px 8px rgba(40,80,130,.12);font-size:1rem}'
    + '#tc .tc-tb i{flex:1}#tc .tc-tb .on{background:#2E9E44;border-color:#2E9E44;color:#fff}'
    + '#tc .tc-tn{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center;padding:.8rem 1rem 0;font-size:1.05rem}#tc .tc-tn button{min-width:48px;padding:.3rem}'
    + '#tc .tc-tn .ok{background:#DFF3E4;border-color:#2F9E5A}#tc .tc-tn .bad{background:#FDE3E3;border-color:#D33}#tc .tc-tn .on{box-shadow:0 0 0 3px #22324F}'
    + '#tc .tc-tq{flex:1;overflow:auto;display:flex;padding:1rem}#tc .tc-in{margin:auto;width:100%;max-width:1150px;text-align:center}'
    + '#tc .tc-ts{font-size:3em;line-height:1.45;font-weight:600}#tc .tc-ts.vi{font-size:2.4em}#tc .tc-ts.hint{font-size:1.5em}#tc .tc-ts u{display:inline-block;min-width:2.2em;text-decoration:none;border-bottom:4px solid #22324F;color:#1F7A34}'
    + '#tc .tc-tp{font-size:1.5em;color:#0F766E;min-height:1.5em;margin:.2em 0}body.nopy #tc .tc-tp{visibility:hidden}'
    + '#tc .tc-to{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1rem auto 0;max-width:1000px}#tc .tc-to button{font-size:1.9em;font-weight:600;padding:.5em .6em}#tc .tc-to.long button{font-size:1.5em}'
    + '#tc .good{background:#DFF3E4!important;border-color:#2F9E5A!important;color:#14532D!important;opacity:1!important}#tc .wrong{background:#FDE3E3!important;border-color:#D33!important;color:#8A1111!important;opacity:1!important}'
    + '#tc .tc-tk{display:flex;flex-wrap:wrap;gap:.7rem;justify-content:center;margin:1rem 0}#tc .tc-tk button{font-size:2.1em;font-weight:600}#tc .tc-tk.tc-pick{min-height:4.6em;border:3px dashed #B9CBE4;border-radius:1rem;padding:.7rem;align-items:center}'
    + '#tc .tc-in .tc-ts .hz,#tc .tc-in .tc-ta .hz{font-size:1.5em!important}#tc .tc-pick>span{font-size:1.4em;color:#64748B}#tc .tc-to.three{grid-template-columns:1fr 1fr 1fr}#tc .tc-ta{margin-top:1.1rem;font-size:1.5em}#tc .tc-ta b{color:#14532D;font-size:1.5em;display:block}'
    + '#tc .tc-tf{display:flex;gap:.7rem;justify-content:center;padding:.7rem 1rem 1rem;font-size:1.1rem}#tc .tc-tf .go{background:#2E9E44;border-color:#2E9E44;color:#fff;min-width:13rem}';
  document.head.appendChild(css);

  var go = document.createElement('button');
  go.id = 'tcgo'; go.type = 'button'; go.className = 'btn2'; go.textContent = '🖥️ Trình chiếu cho lớp';
  tabs.parentNode.insertBefore(go, tabs.nextSibling);
  var box = document.createElement('div');
  box.id = 'tc';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Trình chiếu luyện tập');
  document.body.appendChild(box);

  var decks = {}; // phần -> các dạng; đóng rồi mở lại vẫn còn câu và kết quả cũ
  var part = 1, kind = 0, at = 0, size = 1;
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var deck = function () {
    if (!decks[part]) {
      var was = PART;
      try { PART = part; decks[part] = window.__hskDeck(); } finally { PART = was; }
    }
    return decks[part];
  };
  var items = function () { return deck()[kind].items; };

  function body(id, q) {
    var shown = !!q.shown;
    var h = '';
    var opts = function (long) {
      return '<div class="tc-to ' + (long ? 'long' : q.opts.length === 3 ? 'three' : '') + '">' + q.opts.map(function (o, i) {
        var c = shown && o === q.ans ? 'good' : q.chosen === i ? 'wrong' : '';
        return '<button type="button" data-o="' + i + '" class="' + c + '" ' + (shown ? 'disabled' : '') + '>' + 'ABCD'.charAt(i) + '. ' + esc(o) + '</button>';
      }).join('') + '</div>';
    };
    if (id === 'match') {
      h = '<div class="tc-ts">' + esc(q.big) + ' <button type="button" data-say>🔊</button></div><div class="tc-tp">' + esc(q.py) + '</div>' + opts(true);
    } else if (id === 'lis') {
      h = '<div class="tc-ts"><button type="button" data-say>🎧 Nghe</button></div><div class="tc-ts hint">' + q.stem(0) + '</div>' + opts(q.long)
        + (shown ? '<div class="tc-ta">' + q.fb(true) + '</div>' : '');
    } else if (id === 'cloze') {
      h = '<div class="tc-ts">' + esc(q.a[0]) + '<u>' + (shown ? esc(q.ans) : '&nbsp;') + '</u>' + esc(q.a[1]) + '</div><div class="tc-tp">' + q.py + '</div>' + opts(false)
        + (shown ? '<div class="tc-ta">' + q.note + '</div>' : '');
    } else if (id === 'order') {
      q.pick = q.pick || [];
      var chip = function (i) { return '<button type="button" data-p="' + i + '" ' + (shown ? 'disabled' : '') + '>' + esc(q.parts[i][0]) + '</button>'; };
      h = (q.vi ? '<div class="tc-ts hint">' + esc(q.vi) + '</div>' : '') + '<div class="tc-tk tc-pick">' + (q.pick.map(chip).join('') || '<span>Bấm các từ theo đúng thứ tự</span>') + '</div><div class="tc-tk">'
        + q.parts.map(function (x, i) { return q.pick.indexOf(i) < 0 ? chip(i) : ''; }).join('') + '</div>'
        + (shown ? '<div class="tc-ta">' + (q.ok === true ? '✓ Đúng!' : 'Đáp án:') + '<b>' + esc(q.ans) + '</b><div class="tc-tp">' + esc(q.py) + '</div></div>' : q.ok === false ? '<div class="tc-ta">✗ Chưa đúng, xếp lại nhé.</div>' : '');
    } else {
      h = '<div class="tc-ts vi">' + q.vi + '</div>' + (shown ? '<div class="tc-ta"><b>' + esc(q.ans) + '</b></div><div class="tc-tp">' + esc(q.py) + '</div>' : '');
    }
    return h;
  }
  function draw() {
    var d = deck(), list = items(), q = list[at];
    box.style.setProperty('--tc', size);
    box.innerHTML = '<div class="tc-tb">' + [1, 2].map(function (p) { return '<button type="button" data-part2="' + p + '" class="' + (p === part ? 'on' : '') + '">Phần ' + p + '</button>'; }).join('') + '<i></i>'
      + d.map(function (x, i) { return '<button type="button" data-kind="' + i + '" class="' + (i === kind ? 'on' : '') + '">' + x.icon + ' ' + x.name + ' (' + x.items.length + ')</button>'; }).join('')
      + '<i></i><button type="button" data-do="small" aria-label="Chữ nhỏ hơn">A−</button><button type="button" data-do="big" aria-label="Chữ to hơn">A+</button><button type="button" data-do="out">✕ Thoát</button></div>'
      + '<div class="tc-tn">' + list.map(function (x, i) { return '<button type="button" data-at="' + i + '" class="' + (i === at ? 'on ' : '') + (x.ok === true ? 'ok' : x.ok === false ? 'bad' : x.shown ? 'ok' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div>'
      + '<div class="tc-tq"><div class="tc-in">' + body(d[kind].id, q) + '</div></div>'
      + '<div class="tc-tf"><button type="button" data-do="prev" ' + (at ? '' : 'disabled') + '>◀ Câu trước</button><button type="button" data-do="show" class="go">' + (q.shown ? '↺ Làm lại câu này' : '👁 Hiện đáp án')
      + '</button><button type="button" data-do="next" ' + (at < list.length - 1 ? '' : 'disabled') + '>Câu sau ▶</button><button type="button" data-do="new">🔄 Đổi câu khác</button></div>';
  }
  function say(q) {
    if (q.au) { if (!playKey(q.au)) speak(String(q.au).replace(/^.*#/, '').replace('⏵', '')); return; }
    if (!playKey(q.say)) speak(q.say);
  }
  // Báo cho trang web bên ngoài ẩn các thanh của nó (như speakWide.client.js).
  function tell(on) { try { window.parent.postMessage({ hsk360: 'present', on: on }, '*'); } catch (e) { /* mở file trực tiếp */ } }
  // Thoát toàn màn hình bằng phím Esc của trình duyệt thì cũng thoát trình chiếu.
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && box.classList.contains('on')) out(); });
  function out() {
    stopAudio();
    box.classList.remove('on');
    document.body.style.overflow = '';
    tell(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  }
  function act(what) {
    var q = items()[at];
    if (what === 'out') { out(); return; }
    if (what === 'small') size = Math.max(0.7, size - 0.1);
    if (what === 'big') size = Math.min(1.8, size + 0.1);
    if (what === 'prev' && at) { stopAudio(); at -= 1; }
    if (what === 'next' && at < items().length - 1) { stopAudio(); at += 1; }
    if (what === 'show') {
      if (q.shown) { q.shown = false; q.chosen = undefined; q.ok = undefined; q.pick = []; } else q.shown = true;
    }
    if (what === 'new') { stopAudio(); delete decks[part]; at = 0; }
    draw();
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    e.stopPropagation(); // các đoạn mã khác nghe nút bấm để lưu bài của học sinh
    var d = b.dataset, q = items()[at];
    if (d.do) { act(d.do); return; }
    if ('say' in d) { say(q); return; }
    if (d.part2) { stopAudio(); part = +d.part2; at = 0; }
    if (d.kind) { stopAudio(); kind = +d.kind; at = 0; }
    if (d.at) { stopAudio(); at = +d.at; }
    if (d.o) { q.ok = q.opts[+d.o] === q.ans; if (!q.ok) q.chosen = +d.o; q.shown = true; }
    if (d.p) {
      var i = q.pick.indexOf(+d.p);
      if (i < 0) q.pick.push(+d.p); else q.pick.splice(i, 1);
      q.ok = undefined;
      if (q.pick.length === q.parts.length) {
        var han = function (t) { return t.replace(/[^\u3400-\u9fffA-Za-z0-9]/g, ''); };
        q.ok = han(q.pick.map(function (k) { return q.parts[k][0]; }).join('')) === han(q.ans);
        if (q.ok) q.shown = true;
      }
    }
    draw();
  });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('on')) return;
    var k = { Escape: 'out', ArrowLeft: 'prev', ArrowRight: 'next', PageUp: 'prev', PageDown: 'next' }[e.key];
    if (!k) return;
    e.preventDefault(); e.stopPropagation();
    act(k);
  }, true);
  go.onclick = function () {
    part = PART; kind = 0; at = 0;
    stopAudio();
    draw();
    box.classList.add('on');
    document.body.style.overflow = 'hidden';
    tell(true);
    var root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(function () { /* vẫn chiếu trong khung */ });
  };
})();
