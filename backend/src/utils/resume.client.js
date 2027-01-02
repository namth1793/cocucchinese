/* Chạy BÊN TRONG file HTML bài học (máy chủ nối vào cuối file, sau script của file - xem resultCapture.js).
 * "Làm tiếp bài đang dở": học sinh lỡ thoát ra (bấm nhầm, mất mạng, đóng app) thì mở lại vẫn làm tiếp
 * đúng chỗ đang làm. Cứ vài giây ghi lại tiến độ vào localStorage của file - với học sinh đã đăng nhập,
 * localStorage này được lưu trên máy chủ theo tài khoản (storageBridge.client.js), nên đổi máy vẫn tiếp được.
 *
 * - File theo khuôn HSK360 (có biến S, qz, tp, tr, LVL và hàm render/applyLevel): ghi đúng câu đang làm,
 *   các đáp án đã chọn, bài đang ở, tab đang mở, chữ đã gõ.
 * - File "Luyện tập" của sách bài tập (biến st, máy chủ mở ra thành window.__hskSt - xem exposeState.js):
 *   ghi mọi câu đã chọn và trang đang ở; vào lại là hiện đúng như lúc thoát, bài đã nộp thì xem lại được.
 * - File khác: ghi chữ đã gõ, lựa chọn đã tích trong các ô có id/name (trang tĩnh).
 * Khi bài đã nộp xong thì xoá bản ghi, lần sau vào làm bài mới (trừ file "Luyện tập").
 * Đồng thời báo cho trang web biết học sinh có đang làm dở không, để hỏi lại khi lỡ bấm thoát (HtmlLesson.jsx). */
(function () {
  if (window.__hskResume || window.__hskMoved) return;
  window.__hskResume = true;

  // Vài file có sẵn liên kết "◀ Bài 3 / Bài 5 ▶" trỏ tới file .html cùng thư mục: trên web không có file đó,
  // học sinh bấm nhầm là văng ra trang lỗi. Cất đi; chuyển bài dùng nút của trang web.
  [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
    if (/^(?![a-z][a-z0-9+.-]*:|\/|#)[^?#]+\.html?([?#]|$)/i.test(a.getAttribute('href'))) a.style.display = 'none';
  });

  // Tên riêng cho từng file: khách chưa đăng nhập dùng chung 1 localStorage cho mọi bài.
  // Phiên bản file đang mở (pageVersion.client.js). Cũ hơn bản mới nhất = đang làm nốt bài dở của bản trước.
  var ver = window.__hskVer || null;
  var outdated = !!ver && ver.v !== ver.latest;
  var KEY = '__hsk360_resume:' + location.pathname;
  var OLD_KEY = '__hsk360_resume';
  var MAX_AGE = 14 * 24 * 3600 * 1000;
  var ls = null;
  try { ls = window.localStorage; ls.getItem(KEY); } catch (e) { return; }

  var has = function (name) { try { return typeof eval(name) !== 'undefined'; } catch (e) { return false; } }; // eslint-disable-line no-eval
  var get = function (name) { try { return eval(name); } catch (e) { return undefined; } }; // eslint-disable-line no-eval
  var template = has('S') && has('qz') && typeof get('render') === 'function';
  var book = window.__hskSt && typeof window.__hskSt === 'object' ? window.__hskSt : null;
  // Khuôn sách bài tập HSK3: cùng kiểu nhưng dữ liệu nằm ở biến chung `state`, vẽ lại bằng render().
  var hsk3 = false;
  if (!book && has('state') && typeof get('doSubmit') === 'function' && has('QS') && get('state') && get('state').ans) { book = get('state'); hsk3 = true; }
  // "Làm lại từ đầu" của khuôn HSK3 tạo `state` mới: luôn lấy bản đang dùng.
  var sync = function () {
    if (!hsk3 || get('state') === book) return;
    var auto = book.auto;
    book = get('state');
    if (auto !== undefined) book.auto = auto;
  };
  // Khuôn trộn câu ngẫu nhiên: xem tabReplay.client.js.
  var tabs = !book && !template ? window.__hskTabs : null;
  var submitted = function () { sync(); return !!(hsk3 ? book.submitted : book.sub); };

  function fieldKey(el) { return el.id ? '#' + el.id : el.name ? '@' + el.name + (el.type === 'radio' || el.type === 'checkbox' ? '=' + el.value : '') : ''; }

  function fields() {
    var out = {};
    var list = document.querySelectorAll('input,textarea,select');
    for (var i = 0; i < list.length; i += 1) {
      var el = list[i];
      var k = fieldKey(el);
      if (!k || el.type === 'password' || el.type === 'file' || el.type === 'hidden') continue;
      if (el.type === 'radio' || el.type === 'checkbox') { if (el.checked) out[k] = true; } else if (el.value) out[k] = el.value;
    }
    return out;
  }

  function quizFinished(qz) { return !!qz && qz.pool && qz.i >= qz.pool.length && qz.typed; }

  /** File "Luyện tập": [số câu đã làm, tổng số câu] đọc từ dòng "Đã làm 38/46". */
  function bookCount() {
    sync();
    if (hsk3) { var qs = get('QS'); return [qs.filter(function (s) { return get('filled')(s.it.n); }).length, qs.length]; }
    var el = document.getElementById('stDone');
    var m = /(\d+)\s*\/\s*(\d+)/.exec(el ? el.textContent : '');
    return m ? [Number(m[1]), Number(m[2])] : null;
  }
  function bookFinished() {
    var n = bookCount();
    return submitted() || (!hsk3 && !!n && n[0] >= n[1]);
  }

  /** Ảnh chụp tiến độ hiện tại; null = không có gì đang làm dở. */
  function snapshot() {
    sync();
    if (tabs) { var ts = tabs.snapshot(); return ts ? { t: Date.now(), tabs: ts } : null; }
    if (book) {
      if (hsk3 ? !bookCount()[0] && !book.submitted : !Object.keys(book.ans || {}).length && !Object.keys(book.tmp || {}).length) return null;
      // e: thời gian đã làm (ms), để đồng hồ trong bài chạy tiếp chứ không tính cả lúc nghỉ.
      return { t: Date.now(), e: Date.now() - (book.t0 || Date.now()), st: book };
    }
    var snap = { t: Date.now(), f: fields() };
    var busy = Object.keys(snap.f).length > 0;
    if (template) {
      var qz = get('qz');
      var tp = has('tp') ? get('tp') : null;
      var tr = has('tr') ? get('tr') : null;
      snap.S = get('S');
      snap.lvl = has('LVL') ? get('LVL') : null;
      if (qz && !quizFinished(qz) && (qz.i > 0 || qz.ans.length)) { snap.qz = qz; busy = true; }
      if (tp && !tp.done && snap.qz) snap.tp = tp;
      // Luyện tập làm liền một mạch (hsk2Practice.client.js) tự nhớ dạng đang làm: chỉ hỏi lại khi đã gõ câu dịch nào đó.
      var typedTr = !window.__hskFlow || Object.keys(snap.f).some(function (k) { return /^#ri\d/.test(k); });
      if (tr && !tr.done && busy && typedTr) snap.tr = tr;
      // Chỉ còn chữ gõ ở tab khác bài kiểm tra/đánh máy: không đáng hỏi lại.
      if (!snap.qz && !snap.tr) busy = false;
    }
    return busy ? snap : null;
  }

  /** Báo trang web: busy = đang làm dở, kept = thoát ra vào lại vẫn còn nguyên bài. */
  var clicks = 0;
  var told = '';
  function tell(snap) {
    var kept = !!snap && (!!book || template || !!tabs);
    var busy = tabs ? tabs.busy() : book ? kept && !bookFinished() : kept || clicks >= 3;
    var key = busy + '|' + kept;
    if (key === told || window.parent === window) return;
    told = key;
    window.parent.postMessage({ hsk360: 'busy', busy: busy, kept: kept }, '*');
  }

  var last = '';
  function save() {
    var snap;
    try { snap = snapshot(); } catch (e) { return; }
    tell(snap);
    if (window.__hskReplay) return; // đang chuyển sang bản mới
    if (snap && ver) snap.v = ver.v;
    var text = snap ? JSON.stringify(snap) : '';
    var body = text.replace(/"t":\d+,("e":\d+,)?/, '');
    if (body === last) return;
    last = body;
    try { if (text) ls.setItem(KEY, text); else ls.removeItem(KEY); } catch (e) { /* đầy bộ nhớ: bỏ qua */ }
  }
  function flush() { save(); if (typeof window.__hskStoreFlush === 'function') window.__hskStoreFlush(); }

  function fillFields(f) {
    Object.keys(f || {}).forEach(function (k) {
      var el = null;
      if (k.charAt(0) === '#') el = document.getElementById(k.slice(1));
      else {
        var m = /^@([^=]+)(?:=(.*))?$/.exec(k);
        if (m) {
          var list = document.getElementsByName(m[1]);
          for (var i = 0; i < list.length; i += 1) if (m[2] === undefined || list[i].value === m[2]) { el = list[i]; break; }
        }
      }
      if (!el) return;
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = true; else el.value = f[k];
      try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* bỏ qua */ }
    });
  }

  function restore(snap) {
    if (template) {
      /* eslint-disable no-eval */
      if (snap.lvl !== null && snap.lvl !== undefined && get('LVL') !== snap.lvl && typeof get('applyLevel') === 'function') get('applyLevel')(snap.lvl);
      window.__hskSnap = snap;
      eval('if (__hskSnap.qz) qz = __hskSnap.qz; if (__hskSnap.tp && typeof tp !== "undefined") tp = __hskSnap.tp; if (__hskSnap.tr && typeof tr !== "undefined") tr = __hskSnap.tr; if (__hskSnap.S) S = __hskSnap.S;');
      delete window.__hskSnap;
      /* eslint-enable no-eval */
      try { get('render')(); } catch (e) { /* bỏ qua */ }
      setTimeout(function () { fillFields(snap.f); window.scrollTo(0, 0); }, 50);
    } else {
      fillFields(snap.f);
    }
  }

  function restoreHsk3(s) {
    var end = s.endT;
    Object.keys(s).forEach(function (k) { book[k] = s[k]; });
    book.submitted = false;
    get('render')();
    if (!s.submitted) return;
    window.__hskRestored = true;
    get('doSubmit')();
    if (end) book.endT = end;
  }

  function redoBook() {
    var rf = document.getElementById('bRf');
    if (rf) { rf.click(); return; }
    if (hsk3) { get('showResult')(); var r = document.getElementById('mRedo'); if (r) r.click(); get('closeModal')(); }
  }

  /** File "Luyện tập": trả lại đúng các câu đã làm rồi nhờ nút của file vẽ lại trang đang ở. */
  function restoreBook(snap) {
    var s = snap.st;
    if (hsk3) { restoreHsk3(s); return; }
    Object.keys(s).forEach(function (k) { if (k !== 'py' && k !== 'fs') book[k] = s[k]; });
    book.t0 = Date.now() - (snap.e || 0);
    // Chỉ bài đã nộp mới bỏ qua lần nhận điểm này (điểm đã lưu, hoặc trang web đang giữ trong hàng chờ:
    // frontend/src/utils/resultQueue.js); bài dở thì lúc nộp vẫn phải được ghi.
    window.__hskRestored = !!s.sub;
    var next = document.getElementById('bNext');
    next.disabled = false;
    book.page = (s.page || 0) - 1; // nút "Trang sau" cộng 1 rồi vẽ lại
    next.click();
    if (s.py === false && book.py !== false) { var py = document.getElementById('bPy'); if (py) py.click(); }
    if (s.sub) { var sum = document.getElementById('bSum'); if (sum) sum.click(); }
  }

  /** Nút "Nộp bài" của file nằm tít trên đầu trang, học sinh làm tới câu cuối không thấy chỗ chấm điểm:
   *  thêm 1 nút ngay dưới "Trang trước / Trang sau" ở trang cuối, hoặc khi đã làm đủ câu. */
  function submitButton() {
    var sub = document.getElementById('bSub');
    var next = document.getElementById('bNext');
    var pager = next && next.parentElement;
    if (!sub || !pager || document.getElementById('hskSubmit')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'hskSubmit';
    btn.setAttribute('style', 'display:none;width:calc(100% - 2rem);max-width:30rem;margin:1rem auto 0;background:#12803a;color:#fff;border:0;border-radius:.8rem;padding:.9rem 1rem;font-weight:700;font-size:1.05rem;cursor:pointer');
    btn.addEventListener('click', function () {
      if (hsk3 || !book.sub) { sub.click(); return; }
      var sum = document.getElementById('bSum');
      if (sum) sum.click();
    });
    var card = hsk3 && document.getElementById('card'); // khuôn HSK3 ghim nút chuyển câu ở đáy màn hình
    if (card) card.parentNode.insertBefore(btn, card.nextSibling); else pager.parentNode.insertBefore(btn, pager.nextSibling);
    var draw = function () {
      var n = bookCount();
      var left = n ? n[1] - n[0] : 0;
      var text = submitted() ? 'Xem lại điểm' : 'Nộp bài, xem điểm' + (left > 0 ? ' (còn ' + left + ' câu chưa làm)' : '');
      if (btn.textContent !== text) btn.textContent = text;
      var show = next.disabled || left <= 0 ? 'block' : 'none';
      if (btn.style.display !== show) btn.style.display = show;
    };
    draw();
    // File vẽ lại số câu / trang sau mỗi lần bấm.
    var redraw = new MutationObserver(draw);
    redraw.observe(pager, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled'] });
    var done = document.getElementById('stDone');
    if (done) redraw.observe(done, { childList: true, subtree: true, characterData: true });
    var nav = hsk3 && document.getElementById('nav');
    if (nav) redraw.observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /** Nút chuyển trang của file to và ghi "Trang sau", học sinh lẫn với nút chuyển bài của trang web:
   *  thu lại còn mũi tên nhỏ. Vẫn phải có để bỏ qua câu khó hoặc sang tiếp khi làm sai. */
  function smallArrows() {
    [['bPrev', '←'], ['bNext', '→']].forEach(function (x) {
      var b = document.getElementById(x[0]);
      if (!b) return;
      var name = b.textContent.replace(/[←→]/g, '').trim();
      b.setAttribute('aria-label', name);
      b.title = name;
      b.textContent = x[1];
      b.style.cssText += ';flex:0 0 auto;width:44px;min-width:44px;height:44px;padding:0;border:1px solid #d1d5db;border-radius:999px;background:#fff;color:#4b5563;font-size:18px;line-height:1;box-shadow:none';
      if (hsk3) b.parentElement.style.justifyContent = 'space-between';
    });
  }

  /** Trả lời xong thì tự sang câu tiếp, học sinh khỏi phải tìm nút "Trang sau" (dễ bấm nhầm "Bài tiếp" bên dưới).
   *  - Trang nhiều câu: đợi làm hết các câu của trang.
   *  - Chế độ luyện tập: chỉ sang khi đã ĐÚNG; làm sai thì ở lại để đọc giải thích / chọn lại.
   *  - Câu phải gõ chữ, hoặc đang bật nghe tự động: không tự sang.
   *  Học sinh tắt được bằng nút "Tự sang câu"; lựa chọn được nhớ cùng bài làm. */
  function autoNext() {
    var next = document.getElementById('bNext');
    var tools = document.querySelector('.tools');
    if (!next || !tools) return;
    var tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'tb';
    tg.id = 'hskAuto';
    var label = function () { tg.textContent = 'Tự sang câu: ' + (book.auto === false ? 'Tắt' : 'Bật'); };
    tg.addEventListener('click', function () { book.auto = book.auto === false; label(); });
    label();
    tools.insertBefore(tg, document.getElementById('bSub'));

    var listening = function () {
      if (hsk3) { var ar = get('AR'); return !!(ar && ar.on); }
      return /⏹/.test((document.getElementById('nav') || {}).textContent || '');
    };
    var pageDone = function () {
      if (hsk3) { var s = get('SCREENS')[book.i]; return !!s && !s.it.ex && get('filled')(s.it.n); }
      var chips = [].slice.call(document.querySelectorAll('#nav .chip.cur'));
      return chips.length > 0 && chips.every(function (c) {
        return c.classList.contains('done') && !(book.mode === 'practice' && c.classList.contains('bad'));
      });
    };
    var place = function () { return hsk3 ? book.i : book.page; };
    var timer = null;
    var before = '';
    document.addEventListener('click', function () { clearTimeout(timer); sync(); before = JSON.stringify(book.ans); }, true);
    document.addEventListener('click', function (e) {
      // Nút vừa bấm có thể đã bị vẽ lại, nên xét cả đường đi của sự kiện.
      var path = e.composedPath ? e.composedPath() : [];
      var inside = path.some(function (n) { return n.id === 'main' || n.id === 'card'; });
      if (!inside || book.auto === false || submitted() || JSON.stringify(book.ans) === before || listening() || !pageDone()) return;
      var at = place();
      timer = setTimeout(function () {
        if (place() !== at || submitted() || listening()) return;
        if (!next.disabled) {
          next.click();
          // File sách bài tập cuộn về đầu trang, câu mới nằm dưới bảng số câu: đưa thẳng tới câu hỏi.
          var main = !hsk3 && document.getElementById('main');
          if (main) main.scrollIntoView({ block: 'start' });
          return;
        }
        var btn = document.getElementById('hskSubmit');
        if (btn) btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, book.mode === 'practice' ? 1300 : 800);
    });
    return label;
  }

  function bookToast() {
    var n = tabs ? null : bookCount();
    var done = tabs ? tabs.done() : bookFinished();
    var box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.setAttribute('style', 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;background:#14284b;color:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:12px 14px;font:15px/1.45 Arial,sans-serif;width:min(440px,calc(100% - 24px));display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:flex-end');
    box.innerHTML = '<div style="flex:1 1 170px"></div>'
      + '<button type="button" data-k="new" style="background:none;color:#fff;border:1px solid rgba(255,255,255,.6);border-radius:999px;padding:7px 12px;font-size:14px;white-space:nowrap">' + (outdated ? 'Làm bản mới' : 'Làm lại từ đầu') + '</button>'
      + '<button type="button" data-k="ok" aria-label="Đóng" style="background:none;color:#fff;border:0;font-size:22px;line-height:1;padding:4px">×</button>';
    box.children[0].textContent = done ? (tabs ? 'Bài bạn đã làm xong, kéo lên xuống để xem lại.' : 'Bài bạn đã làm xong. Bấm số câu để xem lại.') : 'Làm tiếp bài đang dở' + (n ? ': đã làm ' + n[0] + '/' + n[1] + ' câu.' : '.');
    if (outdated) box.children[0].textContent += ' Bài này đã có bản mới, bạn đang ở bản cũ để giữ các câu đã làm.';
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-k]') : null;
      if (!b) return;
      box.remove();
      if (b.getAttribute('data-k') === 'new') { if (outdated) ver.renew(); else if (tabs) tabs.redo(); else redoBook(); }
    });
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, outdated ? 20000 : 10000);
  }

  function describe(snap) {
    var qz = snap.qz;
    if (qz && qz.pool) {
      if (qz.i < qz.pool.length) return 'Bài kiểm tra - đang ở câu ' + (qz.i + 1) + '/' + qz.pool.length;
      return 'Bài kiểm tra - phần Nghe gõ & Dịch';
    }
    if (snap.tr) return 'Bài luyện đánh máy';
    return 'Bài đang làm dở';
  }

  function ask(snap) {
    var box = document.createElement('div');
    box.setAttribute('style', 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#fff;border:2px solid #dc2626;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:14px 16px;font:15px/1.45 Arial,sans-serif;color:#111;width:min(440px,calc(100% - 24px))');
    box.innerHTML = '<div style="font-weight:bold;font-size:16px;margin-bottom:4px">📝 Bạn có bài đang làm dở</div>'
      + '<div style="color:#444;margin-bottom:10px"></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-k="go" style="flex:1;background:#dc2626;color:#fff;border:0;border-radius:999px;padding:10px 14px;font-weight:bold;font-size:15px;cursor:pointer">Làm tiếp</button>'
      + '<button type="button" data-k="new" style="flex:1;background:#f3f4f6;color:#111;border:0;border-radius:999px;padding:10px 14px;font-weight:bold;font-size:15px;cursor:pointer">Bỏ, làm từ đầu</button></div>';
    box.children[1].textContent = describe(snap) + ' (lúc ' + new Date(snap.t).toLocaleString('vi-VN') + ').' + (outdated ? ' Bài này đã có bản mới; làm từ đầu là làm bản mới.' : '');
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-k]') : null;
      if (!b) return;
      e.stopPropagation();
      box.remove();
      if (b.getAttribute('data-k') === 'go') restore(snap);
      else if (outdated) { ver.renew(); return; }
      else { try { ls.removeItem(KEY); } catch (err) { /* bỏ qua */ } }
      last = '';
      start();
    }, true);
    document.body.appendChild(box);
  }

  // resultCapture.client.js gọi khi vừa có điểm: phần đang làm đã xong, thoát ra không cần hỏi nữa.
  window.__hskGotResult = function () { clicks = 0; if (tabs) tabs.gotResult(); setTimeout(save, 50); };

  var started = false;
  function start() {
    if (started) return;
    started = true;
    setInterval(save, 3000);
    var soon = null;
    var later = function () { clearTimeout(soon); soon = setTimeout(save, 600); };
    document.addEventListener('click', function () { clicks += 1; later(); }, true);
    document.addEventListener('input', later, true);
    document.addEventListener('change', later, true);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  }

  function boot() {
    var snap = null;
    // Bản ghi theo tên cũ chỉ dùng khi kho là của riêng file này (học viên đã đăng nhập).
    var text = ls.getItem(KEY) || (window.__hskStore ? ls.getItem(OLD_KEY) : null);
    try {
      snap = JSON.parse(text || 'null');
      if (window.__hskStore && ls.getItem(OLD_KEY) !== null) { if (text) ls.setItem(KEY, text); ls.removeItem(OLD_KEY); }
    } catch (e) { snap = null; }
    if (tabs) {
      if (snap && snap.tabs && Date.now() - snap.t < MAX_AGE) {
        // Báo sau khi thẻ đang làm đã được dựng lại; đang ở thẻ khác thì thôi, mở thẻ đó ra là thấy bài.
        window.addEventListener('hashchange', function once() { window.removeEventListener('hashchange', once); setTimeout(bookToast, 100); });
        try { tabs.restore(snap.tabs); } catch (e) { /* giữ bài trống nếu file đã đổi */ }
      }
      start();
      save();
      return;
    }
    if (book) {
      smallArrows();
      submitButton();
      var label = autoNext();
      if (snap && snap.st && document.getElementById('bNext') && Date.now() - snap.t < MAX_AGE) {
        try { restoreBook(snap); if (label) label(); bookToast(); } catch (e) { /* giữ bài trống nếu file đã đổi cấu trúc */ }
      }
      start();
      save();
      return;
    }
    if (snap && snap.t && Date.now() - snap.t < MAX_AGE) setTimeout(function () { ask(snap); }, 400);
    else { try { ls.removeItem(KEY); } catch (e) { /* bỏ qua */ } start(); }
  }
  // File "Luyện tập" trả bài lại ngay, không chờ phông chữ tải xong kẻo học sinh đã kịp bấm câu mới.
  if (book || tabs || document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
}());
