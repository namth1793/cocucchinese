/* Chạy BÊN TRONG file HTML bài thi (máy chủ nối vào cuối file, xem resultCapture.js).
 * Nhận biết lúc bài đã chấm xong, đọc điểm và chụp lại trang kết quả rồi gửi cho trang web (postMessage).
 * File bài thi không cần sửa gì; file nào muốn báo điểm chính xác có thể gọi HSK360.submitResult({ score, max }). */
(function () {
  if (window.parent === window || window.__hskCapture) return;
  window.__hskCapture = true;

  var MAX_SNAPSHOT = 1500000;
  var SUBMIT = /nộp bài|chấm điểm|xem (kết quả|điểm)|hoàn thành|kết thúc|提交|评分|交卷|完成|submit|finish/i;
  var CONFIRM = /(^|\s)(ok|đồng ý|có|xác nhận|chắc chắn|yes)(\s|[!,.]|$)|确定|^是/i;
  var RESET = /làm lại|làm bài lại|thử lại|chơi lại|bắt đầu lại|重做|重新|再做|reset|restart|try again|redo/i;
  var HEADING = /kết quả|bảng điểm|tổng điểm|tổng kết|điểm (số|của)|hoàn thành|成绩|总分|得分|result/i;
  var PENDING = /chưa nộp bài|chưa chấm/i;
  var NOT_SCORE = /đã làm|đã trả lời|còn lại|câu (số )?\d+ ?\/|câu hỏi \d+|第 ?\d+ ?题|trang \d|题号|系统初评|chấm sơ bộ/i;
  var FRACTION = /(\d+(?:[.,]\d+)?)\s*(?:điểm|分|câu)?\s*[\/／]\s*(\d+(?:[.,]\d+)?)/i;
  var POINTS = /(\d+(?:[.,]\d+)?)\s*(?:điểm|分(?!钟)|points?)/i;
  // Ô kết quả hiện ra sau khi làm xong 1 phần (không cần bấm "Nộp bài"): class kiểu res / result / score.
  var RESULT_CLASS = /(^|\s)(res|result|results|score|final|ketqua|ket-qua|summary)(\s|$)/i;
  // Kết quả trung gian còn bước sau (VD "Xem kết quả tổng"): chờ kết quả cuối, không lưu bước này.
  var NEXT_STEP = /kết quả tổng|kết quả cuối|bước tiếp|bước \d|tiếp tục|làm tiếp|phần tiếp|câu tiếp|下一步|继续|next step|continue/i;
  // Điểm tổng nằm cạnh điểm phần (VD "Nghe gõ & Dịch: 0/15 · Tổng: 5/25"): ưu tiên điểm tổng.
  var TOTAL = /(?:tổng(?:\s*(?:điểm|cộng))?|总分|合计|total)\s*[:：]?\s*(\d+(?:[.,]\d+)?)\s*[\/／]\s*(\d+(?:[.,]\d+)?)/i;
  var seenResults = typeof WeakSet === 'function' ? new WeakSet() : null;
  var ids = typeof WeakMap === 'function' ? new WeakMap() : null;
  var nextId = 1;
  var PERCENT = /(\d+(?:[.,]\d+)?)\s*%/;

  var num = function (s) { return parseFloat(String(s).replace(',', '.')); };
  /** Chữ của phần tử, có khoảng trắng giữa các thẻ con để 2 ô bảng cạnh nhau không dính số vào nhau. */
  var textOf = function (el) {
    var out = [];
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) out.push(w.currentNode.nodeValue);
    return out.join(' ').replace(/\s+/g, ' ').trim();
  };
  var nameOf = function (el) { return (el.id || '') + ' ' + (el.getAttribute('class') || ''); };

  function visible(el) {
    if (!el.getClientRects().length) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
  }

  function parse(text) {
    var m = text.match(FRACTION);
    if (m && num(m[2]) > 0 && num(m[1]) <= num(m[2])) return { score: num(m[1]), max: num(m[2]), kind: 'fraction' };
    m = text.match(PERCENT);
    if (m && num(m[1]) <= 100) return { score: num(m[1]), max: 100, kind: 'percent' };
    m = text.match(POINTS);
    if (m) return { score: num(m[1]), max: null, kind: 'points' };
    return null;
  }

  /** Tìm phần tử hiện điểm tổng: chấm "độ giống điểm tổng" cho mọi đoạn chữ ngắn có dạng điểm. */
  function findScore() {
    var best = null;
    var all = document.body.querySelectorAll('*');
    for (var i = 0; i < all.length; i += 1) {
      var el = all[i];
      if (/^(SCRIPT|STYLE|BUTTON|OPTION|TEXTAREA|RT)$/.test(el.tagName) || el.closest('svg') || el.closest('button')) continue;
      var raw = el.textContent || '';
      if (raw.length > 400 || !/\d/.test(raw)) continue;
      var text = textOf(el);
      if (text.length > 90 || NOT_SCORE.test(text)) continue;
      var found = parse(text);
      if (!found || !visible(el)) continue;
      var s = found.kind === 'fraction' ? 3 : found.kind === 'percent' ? 1 : 0;
      // Nhiều điểm trong cùng một dòng: không rõ đâu là điểm tổng.
      if ((text.match(/\d\s*[\/／]\s*\d/g) || []).length > 1) s -= 8;
      if (/总分|总成绩|tổng (điểm|kết|cộng)|điểm (số|tổng|của|bài)|得分|kết quả|your score|total|^được \d/i.test(text)) s += 5;
      var own = nameOf(el);
      if (/score|result|diem|ketqua|total|big|final|point/i.test(own)) s += 3;
      if (/mini|progress|counter|timer|clock|rubric|legend/i.test(own)) s -= 6;
      var skip = false;
      var p = el.parentElement;
      for (var d = 0; p && p !== document.body && d < 6; d += 1, p = p.parentElement) {
        var pn = nameOf(p);
        if (/hist|rubric|toolbar|nav/i.test(pn)) { if (/hist|rubric/i.test(pn)) skip = true; else s -= 2; }
        if (/result|summary|score|ketqua|modal|sum/i.test(pn)) { s += 3; break; }
      }
      if (skip) continue;
      s += Math.min(4, parseFloat(getComputedStyle(el).fontSize) / 12);
      if (el.tagName === 'TD') s -= 1;
      s -= text.length / 45;
      if (!best || s > best.rank) best = { el: el, score: found.score, max: found.max, rank: s, text: text };
    }
    return best;
  }

  function headings() {
    var out = {};
    var list = document.body.querySelectorAll('h1,h2,h3,h4,[class*="title"],[class*="head"],[class*="result"],[id*="result"],[class*="score"],[id*="score"]');
    for (var i = 0; i < list.length; i += 1) {
      var t = textOf(list[i]).slice(0, 80);
      if (HEADING.test(t) && visible(list[i])) out[t.replace(/\d+/g, '#')] = true;
    }
    return out;
  }

  /** Bản sao tĩnh của trang (không script, không âm thanh), giữ nguyên lựa chọn và chữ đã gõ. */
  function snapshot(resultEl) {
    if (resultEl) resultEl.setAttribute('data-hsk-result', '');
    var overlays = [];
    for (var p = resultEl; p && p !== document.body; p = p.parentElement) {
      var pos = getComputedStyle(p);
      if (pos.position === 'fixed' || /(auto|scroll)/.test(pos.overflowY)) { p.setAttribute('data-hsk-flat', ''); overlays.push(p); }
    }
    var root = document.documentElement;
    var live = root.querySelectorAll('input,textarea,option,canvas');
    var clone = root.cloneNode(true);
    var copy = clone.querySelectorAll('input,textarea,option,canvas');
    for (var i = 0; i < live.length; i += 1) {
      var a = live[i]; var b = copy[i];
      if (a.tagName === 'INPUT') {
        if (a.type === 'checkbox' || a.type === 'radio') { if (a.checked) b.setAttribute('checked', ''); else b.removeAttribute('checked'); }
        else if (a.type !== 'file' && a.type !== 'password') b.setAttribute('value', a.value);
      } else if (a.tagName === 'TEXTAREA') b.textContent = a.value;
      else if (a.tagName === 'OPTION') { if (a.selected) b.setAttribute('selected', ''); else b.removeAttribute('selected'); }
      else {
        try { var img = document.createElement('img'); img.src = a.toDataURL('image/jpeg', 0.6); b.parentNode.replaceChild(img, b); } catch (e) { /* canvas bị khoá */ }
      }
    }
    if (resultEl) resultEl.removeAttribute('data-hsk-result');
    overlays.forEach(function (o) { o.removeAttribute('data-hsk-flat'); });
    clone.querySelectorAll('script,noscript,template,audio,video,source,iframe,object,embed,base,meta[http-equiv]').forEach(function (n) { n.remove(); });
    // Âm thanh / phông chữ nhúng thẳng trong thuộc tính hay CSS chỉ làm nặng, bản xem lại không cần.
    var heavy = /data:(?:audio|video|font|application)\/[^"')\s>]+/g;
    var html = '<!doctype html>' + clone.outerHTML.replace(heavy, '');
    if (html.length > MAX_SNAPSHOT) {
      clone.querySelectorAll('img').forEach(function (n) { if ((n.getAttribute('src') || '').length > 20000) n.removeAttribute('src'); });
      html = '<!doctype html>' + clone.outerHTML.replace(heavy, '').replace(/data:image\/[^"')\s>]{20000,}/g, '');
    }
    return html.length > MAX_SNAPSHOT ? '' : html;
  }

  function resultBoxes() {
    var out = [];
    var list = document.body.querySelectorAll('[class*="res"],[class*="score"],[class*="final"],[class*="ket"],[class*="summary"]');
    for (var i = 0; i < list.length; i += 1) {
      var el = list[i];
      if (!RESULT_CLASS.test(el.getAttribute('class') || '')) continue;
      var t = el.textContent || '';
      if (t.length > 3000 || !/\d\s*[\/／]\s*\d|\d\s*%/.test(t)) continue;
      out.push(el);
    }
    return out;
  }
  /** Có ô kết quả mới hiện ra kể từ lần xét trước. */
  function freshResult() {
    if (!seenResults) return false;
    return resultBoxes().some(function (el) { return !seenResults.has(el) && visible(el); });
  }
  function markSeen() {
    if (seenResults) resultBoxes().forEach(function (el) { if (visible(el)) seenResults.add(el); });
  }
  /** Khung chứa điểm: ô kết quả gần nhất, hoặc khối cha nhỏ gần nhất. */
  function boxOf(el) {
    var p = el;
    for (var d = 0; p && p !== document.body && d < 5; d += 1, p = p.parentElement) {
      if (RESULT_CLASS.test(p.getAttribute('class') || '')) return p;
    }
    p = el;
    for (d = 0; p.parentElement && p.parentElement !== document.body && d < 3; d += 1) {
      if ((p.parentElement.textContent || '').length > 3000) break;
      p = p.parentElement;
    }
    return p;
  }
  var clean = function (t) {
    var out = String(t || '').replace(/[\u{1F000}-\u{1FFFF}\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
    // Chữ IN HOA (VD "LUYỆN TẬP") -> "Luyện tập" cho dễ đọc trong lịch sử.
    if (/\p{Lu}/u.test(out) && out === out.toUpperCase()) out = out.charAt(0) + out.slice(1).toLowerCase();
    return out;
  };
  /** Tên phần đang làm (tab đang chọn, VD "Luyện tập · 1 · Nghe – chọn"), để lịch sử phân biệt các phần. */
  function partName(el) {
    var names = [];
    var tabs = document.querySelectorAll('[class*="tab"] .on,[class*="tab"] .active,[class*="tab"] [aria-selected="true"],[role="tab"][aria-selected="true"]');
    for (var i = 0; i < tabs.length; i += 1) {
      var t = clean(textOf(tabs[i])).slice(0, 50);
      if (t && names.indexOf(t) < 0 && visible(tabs[i])) names.push(t);
    }
    if (!names.length && el) {
      var card = el.closest('section,article,.card,[class*="card"]');
      var h = card && card.querySelector('h2,h3');
      var ht = h ? clean(textOf(h)) : '';
      if (ht && !HEADING.test(ht)) names.push(ht.slice(0, 60));
    }
    return names.join(' · ').slice(0, 120);
  }

  var isOn = function (el) { return /(^|\s)(on|active|current|cur|selected)(\s|$)/.test(el.getAttribute('class') || '') || el.getAttribute('aria-selected') === 'true'; };
  var isShown = function (el) { return el.getClientRects().length > 0; };
  /**
   * Điểm này thuộc mục nào của file, để lộ trình biết bài đã xong chưa (services/roadmap.js):
   *  - file có 3 mục HỌC / LUYỆN TẬP / KIỂM TRA: chỉ điểm mục KIỂM TRA là 'test', còn lại 'practice';
   *  - file không chia mục (sách bài tập, đề): cả file là 1 bài kiểm tra.
   * testKey / testTotal: mục KIỂM TRA chia "Phần 1, Phần 2" (hay Bài 1-5) thì phải làm đủ; 'all' = bài tổng hợp.
   */
  function stageInfo() {
    var btns = [].filter.call(document.querySelectorAll('button,a,[role=tab],[data-m],[onclick]'), function (b) { return (b.textContent || '').length < 60; });
    var label = function (b) { return clean(textOf(b)).toLowerCase(); };
    var test = btns.filter(function (b) {
      return label(b) === 'kiểm tra' && b.parentElement && [].some.call(b.parentElement.children, function (c) { return label(c) === 'luyện tập'; });
    })[0];
    if (!test) return { stage: 'test', testKey: 'all', testTotal: 1 };
    if (!isOn(test) || btns.some(function (b) { return isOn(b) && isShown(b) && /lỗi hay nhầm|thống kê/.test(label(b)); })) return { stage: 'practice', testKey: '', testTotal: 0 };
    var PART = /^(phần|bài|bài khóa|bài khoá) (\d+)/;
    var active = btns.filter(function (b) { return isOn(b) && isShown(b) && (PART.test(label(b)) || /^(tất cả|tổng hợp)/.test(label(b))); })[0];
    var group = active ? [].filter.call(active.parentElement.children, function (b) { return PART.test(label(b)); }) : [];
    if (group.length < 2 || !PART.test(label(active))) return { stage: 'test', testKey: 'all', testTotal: Math.max(1, group.length) };
    var m = label(active).match(PART);
    return { stage: 'test', testKey: m[1] + ' ' + m[2], testTotal: group.length };
  }

  /** File không có chỗ nào chấm điểm (chỉ để đọc / nghe): báo để trang web tính theo thời gian học. */
  function neverScores() {
    var hint = /kiểm tra|nộp bài|chấm điểm|kết quả|điểm số|submitResult/i;
    if (hint.test(document.body.textContent)) return false;
    return ![].some.call(document.scripts, function (s) { return s.textContent.indexOf('__hsk') < 0 && hint.test(s.textContent); });
  }

  function send(type, best) {
    var data = { hsk360: type, score: best ? best.score : null, max: best ? best.max : null, snapshot: '', part: '' };
    try { var info = stageInfo(); data.stage = info.stage; data.testKey = info.testKey; data.testTotal = info.testTotal; } catch (e) { /* bỏ qua */ }
    try { data.part = partName(best && best.el); } catch (e) { /* bỏ qua */ }
    try { data.snapshot = snapshot(best && best.el); } catch (e) { /* vẫn lưu điểm dù không chụp được trang */ }
    window.parent.postMessage(data, '*');
  }

  var armedUntil = 0;
  var lastSent = '';
  var firstHeadings = {};

  function keyOf(best) {
    // Mỗi ô kết quả chỉ lưu 1 lần; làm lại tạo ô mới nên được lưu tiếp. Kèm tiêu đề trang + tên phần:
    // file có nhiều bài bên trong, 2 phần trùng điểm vẫn là 2 kết quả.
    var h1 = [].filter.call(document.querySelectorAll('h1'), visible)[0];
    var box = best.el ? boxOf(best.el) : null;
    var boxId = '';
    if (box && ids) { if (!ids.has(box)) ids.set(box, nextId++); boxId = ids.get(box); }
    return best.score + '/' + best.max + '|' + (h1 ? textOf(h1) : '') + '|' + partName(best.el) + '|' + boxId;
  }

  function report(best) {
    var key = keyOf(best);
    if (key === lastSent) return;
    lastSent = key;
    armedUntil = 0;
    send('result', best);
    if (window.__hskGotResult) window.__hskGotResult();
  }

  /** resume.client.js vừa mở lại bài làm trước đó: kết quả đang hiện đã lưu rồi, chỉ ghi nhận chứ không lưu lần nữa. */
  function baseline() {
    window.__hskRestored = false;
    firstHeadings = headings();
    var old = findScore();
    if (old) lastSent = keyOf(old);
    markSeen();
  }

  /**
   * File chấm ngay từng câu, không có trang kết quả: chỉ có dòng "✔ 7/10" cạnh thanh tiến độ.
   * Thanh đầy 100% trong mục KIỂM TRA là đã trả lời hết, lúc đó con số mới là điểm cuối.
   */
  function fullBarScore() {
    var bars = document.querySelectorAll('[class*="prog"] > [style*="100%"]');
    for (var i = 0; i < bars.length; i += 1) {
      var row = bars[i].parentElement.parentElement;
      if (bars[i].style.width !== '100%' || !row || !visible(bars[i])) continue;
      for (var j = 0; j < row.children.length; j += 1) {
        var m = textOf(row.children[j]).match(/^[✔✓✅] ?(\d+) ?\/ ?(\d+)$/);
        if (m && num(m[2]) > 0 && num(m[1]) <= num(m[2])) return { el: row.children[j], score: num(m[1]), max: num(m[2]) };
      }
    }
    return null;
  }

  function check() {
    if (window.__hskRestored) { baseline(); return; }
    var bar = fullBarScore();
    if (bar && stageInfo().stage === 'test') { markSeen(); report(bar); return; }
    var armed = Date.now() < armedUntil;
    var seen = headings();
    var fresh = Object.keys(seen).some(function (h) { return !firstHeadings[h]; });
    var freshRes = freshResult();
    // Dò điểm khá tốn nên chỉ làm khi vừa bấm nộp bài, có tiêu đề kết quả hoặc ô kết quả mới hiện ra.
    if (!armed && !fresh && !freshRes) return;
    var best = findScore();
    if (!best || best.rank < (armed || freshRes ? 5 : 8)) return;
    for (var p = best.el, d = 0; p && p !== document.body && d < 4; d += 1, p = p.parentElement) {
      if ((p.textContent || '').length < 3000 && PENDING.test(p.textContent)) return;
    }
    var box = boxOf(best.el);
    // Còn bước sau (nút "Xem kết quả tổng"...): đợi kết quả cuối.
    var btns = box.querySelectorAll('button,a,[role=button],input[type=button]');
    for (var i = 0; i < btns.length; i += 1) {
      if (NEXT_STEP.test(textOf(btns[i]) || btns[i].value || '')) { markSeen(); return; }
    }
    var tot = (textOf(box) || '').match(TOTAL);
    if (tot && num(tot[2]) > 0 && num(tot[1]) <= num(tot[2]) && (!best.max || num(tot[2]) >= best.max)) {
      best = { el: best.el, score: num(tot[1]), max: num(tot[2]), rank: best.rank };
    }
    markSeen();
    report(best);
  }

  var timer = null;
  var waitingSince = 0;
  function schedule() {
    var now = Date.now();
    if (!timer) waitingSince = now;
    else if (now - waitingSince > 2500) return;
    clearTimeout(timer);
    timer = setTimeout(function () { timer = null; try { check(); } catch (e) { /* không làm hỏng bài thi */ } }, 700);
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('button,a,input[type=button],input[type=submit],[onclick],[role=button],label') : null;
    if (!el) return;
    // Nút của phần "làm lại câu sai / luyện thêm" (reviewExtra.client.js) không làm lại cả đề,
    // coi là làm lại thì cùng một kết quả bị ghi hai lần.
    if (el.closest('.rx-drill,[data-rx]:not([data-rx=reset])')) return;
    var t = (textOf(el) || el.value || '').slice(0, 80);
    if (RESET.test(t)) { lastSent = ''; armedUntil = 0; }
    else if (SUBMIT.test(t) && t.length < 60) armedUntil = Date.now() + 20000;
    else if (CONFIRM.test(t) && Date.now() < armedUntil) armedUntil = Date.now() + 20000;
    else return;
    schedule();
  }, true);

  /** Đề có ô "Họ và tên" với nút "Đăng nhập": chỉ ghi tên, không phải đăng nhập web. Học sinh tưởng đã đăng nhập nên mất điểm. */
  function renameFakeLogin() {
    var b = document.querySelector('#login-form button');
    if (b && document.getElementById('student-name') && /^đăng nhập/i.test(textOf(b))) b.textContent = 'Vào làm bài ✍️';
  }

  function start() {
    renameFakeLogin();
    if (window.__hskRestored) baseline();
    else { firstHeadings = headings(); markSeen(); }
    try { if (neverScores()) window.parent.postMessage({ hsk360: 'noscore' }, '*'); } catch (e) { /* bỏ qua */ }
    new MutationObserver(schedule).observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']
    });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);

  // Nút "Lưu kết quả" trên thanh tiêu đề: học sinh tự lưu khi file không được nhận biết tự động.
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent || !e.data || e.data.hsk360 !== 'capture') return;
    var best = findScore();
    send('manual', best && best.rank >= 5 ? best : null);
  });

  window.HSK360 = {
    submitResult: function (r) {
      var score = r && num(r.score);
      if (!isFinite(score)) return;
      var best = findScore();
      report({ el: best && best.el, score: score, max: isFinite(num(r.max)) ? num(r.max) : null });
    }
  };
}());
