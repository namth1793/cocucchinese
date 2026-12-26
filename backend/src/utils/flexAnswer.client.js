/* Chạy BÊN TRONG file HTML bài học / bài kiểm tra (nối vào cuối file, sau sameMeaning.client.js - xem resultCapture.js).
 * File chỉ so chữ học sinh gõ với đúng 1 đáp án mẫu. Trước khi file chấm (bấm nút hoặc Enter), tìm trong chính file câu
 * mẫu cùng nghĩa với câu đã gõ rồi tạm đặt câu mẫu đó vào ô; file chấm xong thì trả lại chữ của học sinh và ghi thêm một dòng.
 * Mỗi câu vẫn do file tự chấm: đặt nhầm câu mẫu của câu khác thì vẫn sai như trước.
 *
 * Câu mẫu lấy từ chữ trong các thẻ <script> của file. Câu tiếng Việt nằm cạnh câu mẫu và cũng hiện trong khung câu hỏi
 * thì đó là câu dịch (chấp nhận từ đồng nghĩa); không có thì coi là câu nghe chép (chỉ bỏ qua dấu câu, số viết kiểu nào cũng được). */
(function () {
  var same = window.__hskSame && window.__hskSame.same;
  if (!same || window.__hskFlex) return;
  window.__hskFlex = true;

  var HAN = /[\u3400-\u9fff]/;
  var NOT_HAN = /[^\u3400-\u9fff0-9]/g;
  var FIELD = 'input:not([type]),input[type=text],input[type=search],textarea';
  var NEAR = 500; // khoảng chữ quanh câu mẫu có thể chứa câu tiếng Việt
  var refs = null; // [{ zh, at, src }]
  var swapped = [];

  /** Mọi đoạn chữ Hán nằm trọn trong một chuỗi của file (từ dấu nháy tới dấu nháy). */
  function collect() {
    refs = [];
    [].forEach.call(document.scripts, function (s) {
      var src = s.textContent;
      if (!src || /__hsk/.test(src.slice(-20000)) || !HAN.test(src)) return;
      var re = /[\u3400-\u9fff][^"'`\\<>\n]{0,160}/g;
      var m;
      while ((m = re.exec(src))) {
        var from = m.index;
        while (from > 0 && m.index - from < 30 && !/["'`\\<>\n]/.test(src[from - 1])) from -= 1;
        var zh = src.slice(from, m.index + m[0].length);
        refs.push({ zh: zh, size: zh.replace(NOT_HAN, '').length, at: from, src: src });
      }
    });
  }

  /** Khung nhỏ nhất chứa ô gõ, chỉ có 1 ô gõ và có chữ của đề. */
  function blockOf(el) {
    var p = el.parentElement;
    var best = p;
    while (p && p !== document.body && p.querySelectorAll(FIELD).length === 1 && p.textContent.length < 1500) {
      best = p;
      if (p.matches('.q,.question,.card,li,fieldset')) break;
      p = p.parentElement;
    }
    return best;
  }

  var tidy = function (s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); };
  var PINYIN = /[āēīōūǖǎěǐǒǔǚǘǜ]/i;
  var VIET = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i;

  /** Câu tiếng Việt của đề: chuỗi nằm cạnh câu mẫu trong file và cũng hiện trong khung câu hỏi. far = cách câu mẫu bao xa. */
  function meaning(ref, text) {
    var around = ref.src.slice(Math.max(0, ref.at - NEAR), ref.at + ref.zh.length + NEAR);
    var here = Math.min(ref.at, NEAR);
    var found = '';
    var far = 0;
    around.split(/["`\\<>\n]|'(?=[\s,\]:})])|(?:[\[,:({]\s*)'/).forEach(function (s) {
      var v = tidy(s);
      if (v.length < 2 || v.length <= found.length || HAN.test(v) || !/[a-zà-ỹ]/.test(v)) return;
      if (PINYIN.test(v) && !VIET.test(v)) return;
      if (!VIET.test(v) && !/ /.test(v) && v.length < 3) return;
      if (/^[a-z0-9_-]+$/.test(v) || /[{};=]/.test(v)) return; // tên biến, đoạn mã
      if (text.indexOf(v) >= 0) { found = v; far = Math.abs(around.indexOf(s) - here); }
    });
    return found ? { vi: found, far: far } : null;
  }

  /** Câu cùng nghĩa ít nhiều cũng chung vài chữ: bỏ nhanh các câu không liên quan (điện thoại yếu vẫn chấm ngay). Từ ngắn thì không lọc. */
  function related(r, chars, size) {
    if (Math.max(r.size, size) > size * 2 + 4 || r.size * 2 + 4 < size) return false;
    if (size < 4 || r.size < 4) return true;
    var n = 0;
    for (var i = 0; i < chars.length; i += 1) if (r.zh.indexOf(chars[i]) >= 0) n += 1;
    return n * 3 >= chars.length;
  }

  function lookup(el) {
    var got = el.value.trim();
    if (!got || got.length > 200 || !(HAN.test(got) || /\d/.test(got))) return null;
    if (!refs) collect();
    var text = null;
    var chars = got.replace(NOT_HAN, '').split('');
    var size = chars.length;
    var digits = /[\d〇零一二两三四五六七八九十]/.test(got);
    var best = null; // câu mẫu của đúng câu hỏi này: câu tiếng Việt khớp dài nhất, rồi gần nhất
    for (var i = 0; i < refs.length; i += 1) {
      var r = refs[i];
      if (!related(r, chars, size) && !window.__hskSame.known(r.zh) && !(digits && r.size <= size * 2 + 6)) continue;
      if (text === null) text = tidy(blockOf(el).textContent);
      if (r.zh !== got && !same(r.zh, got) && !same(r.zh, got, text)) continue; // lọc nhanh, so theo cả khung câu hỏi
      var m = meaning(r, text);
      if (!(r.zh === got || same(r.zh, got) || (m && same(r.zh, got, m.vi)))) continue;
      // Gõ đúng y một câu mẫu của đề này: giữ nguyên, để câu đang đúng không bao giờ thành sai.
      if (m && r.zh.replace(NOT_HAN, '') === chars.join('')) return null;
      var rank = m ? m.vi.length * 1000 - m.far : -1;
      if (m && window.__hskSame.plain(r.zh) === window.__hskSame.plain(got)) rank += 1e6; // chỉ khác cách viết số
      if (!best || rank > best.rank) best = { zh: r.zh, rank: rank };
    }
    return best && best.zh !== got ? best.zh : null;
  }

  function swap() {
    if (swapped.length) restore();
    [].forEach.call(document.querySelectorAll(FIELD), function (el) {
      if (el.disabled || el.readOnly || !el.value) return; // cả ô ở thẻ đang ẩn: đề kiểm tra chấm một lượt mọi phần
      var ref = null;
      try { ref = lookup(el); } catch (e) { /* để file tự chấm */ }
      if (!ref) return;
      swapped.push({ el: el, own: el.value, ref: ref, box: blockOf(el) });
      el.value = ref;
    });
  }

  /** File ghi "Em gõ: <câu mẫu>" vì lúc chấm ô đang giữ câu mẫu: trả lại chữ của học sinh. */
  function relabel(x) {
    if (!x.box || !x.box.isConnected || !(x.el.disabled || x.el.readOnly)) return; // file chưa chấm câu này
    var walker = document.createTreeWalker(x.box, NodeFilter.SHOW_TEXT);
    var label = null;
    while (walker.nextNode()) if (/(Em|Bạn|Con) (gõ|viết|trả lời)\s*:/i.test(walker.currentNode.nodeValue)) label = walker.currentNode;
    var span = label && label.nextElementSibling;
    if (span) span.textContent = x.own;
    if (x.box.querySelector('[data-hsk-flex]')) return;
    var note = document.createElement('div');
    note.setAttribute('data-hsk-flex', '');
    note.style.cssText = 'margin-top:.35rem;font-size:.95rem;color:#15803d';
    note.textContent = 'Câu “' + x.own + '” khác câu mẫu nhưng vẫn đúng.';
    if (window.__hskSame.plain(x.own) !== window.__hskSame.plain(x.ref)) x.box.appendChild(note);
  }

  function restore() {
    var list = swapped;
    swapped = [];
    list.forEach(function (x) {
      if (x.el.value === x.ref) x.el.value = x.own;
      try { relabel(x); } catch (e) { /* chỉ là phần hiển thị */ }
    });
  }

  function before(e) {
    if (e.type === 'keydown' && (e.key !== 'Enter' || e.isComposing)) return;
    if (e.type === 'click' && !(e.target.closest && e.target.closest('button,[role=button],input[type=button],input[type=submit],a,[onclick]'))) return;
    swap();
    if (swapped.length) setTimeout(restore, 0); // file chặn sự kiện thì vẫn trả lại chữ
  }
  // Đề kiểm tra tự nộp khi hết giờ và chấm lại khi mở lại bài đã nộp: không có cú bấm nào, nên bọc thẳng hàm chấm.
  if (typeof window.submitTest === 'function') {
    var submit = window.submitTest;
    window.submitTest = function () {
      swap();
      try { return submit.apply(this, arguments); } finally { restore(); }
    };
  }

  // window + capture: chạy trước mọi bộ lắng nghe của file. Bubble tới window: file đã chấm xong.
  window.addEventListener('click', before, true);
  window.addEventListener('keydown', before, true);
  window.addEventListener('click', restore);
  window.addEventListener('keydown', restore);
}());
