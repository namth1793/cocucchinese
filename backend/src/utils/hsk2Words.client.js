/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Bài HSK 2, thẻ từ mới: dưới nghĩa của từ có mỗi chữ một khung, chữ tự chạy từng nét (bộ thủ màu đỏ), cạnh đó là
 * bộ thủ và cách nhớ; cuối cùng là nút "Tự viết" mở ô cho học viên viết theo từng nét.
 * Dữ liệu: backend/src/data/hanziNotes.json qua /api/hanzi-data. Thêm bài mới: soạn chữ của bài đó rồi thêm số bài vào READY. */
(function () {
  var READY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  var no = (/HSK 2 · Bài (\d+) · .*Bài học tương tác/.exec(document.title) || [])[1];
  var h3 = !!window.__h3; // bài HSK 3 theo khuôn HSK 2 (hsk3Form.client.js) dựng thẻ từ cùng cấu trúc
  var view = document.getElementById(h3 ? 'inner' : 'view');
  if (!view || (!h3 && (READY.indexOf(+no) < 0 || !document.getElementById('vids'))) || !window.IntersectionObserver || window.__hskHanzi) return;
  window.__hskHanzi = true;

  var NAVY = '#233B5D', RED = '#D32F2F';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var data = window.__hskHanziData || {}; // chữ -> { s, m, r, n }
  var css = document.createElement('style');
  css.textContent = '.vc.hzon{align-items:flex-start}.vc.hzon .rad{display:none}'
    + '.hzrow{display:flex;gap:.7rem;align-items:center;margin:.5rem 0;padding:.6rem .7rem;border-radius:1rem;background:#FFF7E6;border:1.5px solid #F2D08F}'
    + '.hzrow svg{display:block}.hzbox{flex:none;width:66px;height:66px;padding:0;border:1px solid #F0DDB8;border-radius:.7rem;background:#fff;cursor:pointer;overflow:hidden}'
    + '.hztx{min-width:0;font-size:1rem;line-height:1.45;color:#46566F}.hztx b{display:block;color:' + NAVY + ';font-size:1.05rem}'
    + '.hztx b i{font-style:normal;color:' + RED + '}.hztx b i.hz{font-size:1.4rem;margin-right:.15rem}'
    + '.hzgo{border:0;border-radius:1rem;background:#2E9E44;box-shadow:0 4px 0 #1F7A34;color:#fff;font:inherit;font-weight:800;font-size:1.05rem;padding:.65rem 1.3rem;margin:.3rem 0 .7rem;cursor:pointer;min-height:44px}'
    + '.hzpad{margin:.2rem 0 .8rem;padding:.8rem;border-radius:1rem;background:#F1F9F4;border:1.5px solid #CFE8D7;text-align:center}'
    + '.hzpick,.hzact{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center}'
    + '.hzpad button{border:1.5px solid #CFE3D8;border-radius:.8rem;background:#fff;color:' + NAVY + ';font:inherit;font-weight:700;padding:.4rem .9rem;min-height:44px;cursor:pointer}'
    + '.hzpick button{font-size:1.3rem;min-width:48px}.hzpick button.on{background:#2E9E44;border-color:#2E9E44;color:#fff}.hzpick button.ok::after{content:" ✓";font-size:.9rem}'
    + '.hzsheet{width:240px;height:240px;margin:.7rem auto;border:2px solid #CFE3D8;border-radius:1rem;touch-action:none;cursor:crosshair;'
    + 'background:linear-gradient(#E1ECE5,#E1ECE5) 50% 0/1px 100% no-repeat,linear-gradient(#E1ECE5,#E1ECE5) 0 50%/100% 1px no-repeat,#fff}'
    + '.hzmsg{min-height:1.5em;margin-bottom:.5rem;font-weight:700;color:#1F7A34}'
    + '@media(max-width:600px){.vc.hzon{flex-wrap:wrap}.vc.hzon .big{width:100%!important;display:flex;align-items:center;justify-content:center;gap:.7rem}.vc.hzon .info{flex-basis:100%}}';
  document.head.appendChild(css);

  function make(tag, cls, text, to) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    if (to) to.appendChild(e);
    return e;
  }
  function wordOf(card) {
    var big = card.querySelector('.big .hz');
    if (!big) return [];
    var c = big.cloneNode(true);
    [].forEach.call(c.querySelectorAll('rt,rp'), function (x) { x.parentNode.removeChild(x); });
    return (c.textContent.match(/[\u3400-\u9fff]/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
  }
  function writer(box, c, size, more) {
    var opt = { width: size, height: size, padding: size / 14, strokeColor: NAVY, radicalColor: RED, outlineColor: '#E3E8EF', delayBetweenStrokes: 130,
      charDataLoader: function (x, done) { var d = data[x]; done({ strokes: d.s, medians: d.m, radStrokes: d.r || [] }); } };
    for (var k in more || {}) opt[k] = more[k];
    return window.HanziWriter.create(box, c, opt);
  }

  // Các chữ của một từ chạy lần lượt, chỉ khi thẻ đang ở trên màn hình; mỗi lần chạy lại thì lượt cũ tự dừng.
  function run(card, from) {
    var st = card.__hz, turn = st.turn += 1;
    var step = function (i) {
      if (turn !== st.turn || !st.seen || !document.contains(card)) return;
      if (i >= st.w.length) { setTimeout(function () { step(0); }, 1800); return; }
      st.w[i].animateCharacter({ onComplete: function () { setTimeout(function () { step(i + 1); }, 350); } });
    };
    step(from || 0);
  }
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var st = e.target.__hz;
      if (st.seen === e.isIntersecting) return;
      st.seen = e.isIntersecting;
      if (st.seen && !still) run(e.target);
    });
  }, { threshold: 0.25 });

  /** Ô tự viết: viết đúng nét nào thì nét đó hiện ra, sai 2 lần thì nét cần viết nháy lên. */
  function openPad(card, chars, btn) {
    var old = card.querySelector('.hzpad');
    if (old) { old.parentNode.removeChild(old); btn.textContent = '✏️ Tự viết'; return; }
    btn.textContent = '✕ Đóng ô viết';
    var pad = make('div', 'hzpad');
    pad.setAttribute('data-nopy', '1');
    btn.parentNode.insertBefore(pad, btn.nextSibling);
    var pick = make('div', 'hzpick', '', pad), sheet = make('div', 'hzsheet', '', pad), msg = make('div', 'hzmsg', '', pad), act = make('div', 'hzact', '', pad);
    var now = 0, w = null;
    var tabs = chars.map(function (c, i) {
      var b = make('button', 'hz', c, pick);
      b.onclick = function () { start(i); };
      return b;
    });
    if (chars.length < 2) pick.style.display = 'none';
    function start(i) {
      if (w) w.cancelQuiz();
      now = i;
      tabs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      next.style.display = 'none';
      sheet.textContent = '';
      w = writer(sheet, chars[i], 236, { showCharacter: false, drawingWidth: 18, drawingColor: NAVY, highlightColor: '#F2A33A' });
      quiz();
    }
    function quiz() {
      msg.textContent = 'Viết từng nét theo thứ tự nhé.';
      w.quiz({
        showHintAfterMisses: 2,
        onCorrectStroke: function (s) { if (s.strokesRemaining) msg.textContent = 'Đúng rồi, còn ' + s.strokesRemaining + ' nét.'; },
        onMistake: function (s) { msg.textContent = s.mistakesOnStroke < 2 ? 'Chưa đúng nét, thử lại nhé.' : 'Viết theo nét đang nháy màu cam.'; },
        onComplete: function (s) {
          tabs[now].classList.add('ok');
          msg.textContent = s.totalMistakes ? 'Xong chữ ' + chars[now] + '. Sai ' + s.totalMistakes + ' lần, viết lại cho nhớ nhé.' : 'Giỏi quá, viết đúng cả chữ ' + chars[now] + '!';
          if (now + 1 < chars.length) next.style.display = '';
        }
      });
    }
    make('button', '', '👀 Xem mẫu', act).onclick = function () {
      w.cancelQuiz();
      msg.textContent = 'Nhìn kỹ thứ tự nét.';
      var mine = w;
      w.animateCharacter({ onComplete: function (r) { if (mine === w && !r.canceled) setTimeout(function () { if (mine === w) { w.hideCharacter(); quiz(); } }, 700); } });
    };
    make('button', '', '↻ Viết lại', act).onclick = function () { start(now); };
    var next = make('button', '', 'Chữ tiếp theo ▶', act);
    next.onclick = function () { start(now + 1); };
    start(0);
  }

  function dress(card, chars) {
    var info = card.querySelector('.info'), ex = info.querySelector('.ex'), box = make('div', 'hzs');
    box.setAttribute('data-nopy', '1'); // nút pinyin của bài không chèn pinyin vào đây
    card.__hz = { seen: false, turn: 0, w: [] };
    chars.forEach(function (c, i) {
      var d = data[c], row = make('div', 'hzrow', '', box), b = make('button', 'hzbox', '', row);
      b.title = 'Chạm để xem lại từng nét';
      b.setAttribute('aria-label', 'Xem thứ tự nét chữ ' + c);
      card.__hz.w.push(writer(b, c, 64));
      b.onclick = function () { card.__hz.seen = true; run(card, i); };
      if (!d.n) return;
      var tx = make('div', 'hztx', '', row), head = make('b', '', '', tx);
      make('i', 'hz', d.n[0], head);
      make('i', '', d.n[1], head);
      head.appendChild(document.createTextNode(' · ' + d.n[2] + ' · ' + d.n[3]));
      make('span', '', d.n[4], tx);
    });
    var go = make('button', 'hzgo', '✏️ Tự viết', box);
    go.onclick = function () { openPad(card, chars, go); };
    info.insertBefore(box, ex);
    card.classList.add('hzon');
    io.observe(card);
  }

  // Xin một lần cho mọi chữ còn thiếu. Hỏng mạng thì thẻ vẫn như cũ, mở lại phần Từ mới sẽ xin lại.
  var lib = null;
  function need(chars) {
    lib = lib || (window.HanziWriter ? Promise.resolve() : new Promise(function (ok, no2) {
      var s = document.createElement('script');
      s.src = '/api/hanzi-data/writer.js?v=3.7.3';
      s.onload = ok;
      s.onerror = function () { lib = null; no2(new Error('writer')); };
      document.head.appendChild(s);
    }));
    var miss = chars.filter(function (c, i) { return !data[c] && chars.indexOf(c) === i; });
    var got = !miss.length ? null : fetch('/api/hanzi-data?v=2&chars=' + encodeURIComponent(miss.join(''))).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (x) { for (var c in x) data[c] = x[c]; });
    return Promise.all([lib, got]);
  }
  function scan() {
    var cards = [].filter.call(view.querySelectorAll('.vc'), function (c) { return !c.__hzseen && c.querySelector('.info .ex'); });
    if (!cards.length) return;
    cards.forEach(function (c) { c.__hzseen = true; });
    var words = cards.map(wordOf);
    need([].concat.apply([], words)).then(function () {
      cards.forEach(function (card, i) {
        var chars = words[i].filter(function (c) { return data[c]; });
        if (chars.length && document.contains(card)) dress(card, chars);
      });
    }).catch(function () { cards.forEach(function (c) { c.__hzseen = false; }); });
  }
  new MutationObserver(scan).observe(view, { childList: true });
  window.__hskScan = scan; // hsk3Form.client.js gọi khi thẻ từ nằm sâu hơn một lớp
  scan();
})();
