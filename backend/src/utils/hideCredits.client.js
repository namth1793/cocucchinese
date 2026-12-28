/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Theo ý trung tâm: trong bài không hiện các câu ghi nguồn giọng đọc, hình, video, tài liệu
 * ("Giọng đọc từ mới: Audio-CMN …", "Nguồn video: …"). Ẩn theo từng câu, phần hướng dẫn cùng dòng vẫn còn.
 * Chỉ sửa chữ đang hiện, file gốc không đổi; bài tải lên sau này cũng tự ẩn.
 * Dòng "Dữ liệu thứ tự nét: Make Me a Hanzi …" và "Hình: Fluent Emoji" cũng ẩn: trung tâm báo đã xin phép (28/12). */
(function () {
  if (window.__hskCredits || !window.MutationObserver) return;
  window.__hskCredits = true;

  // Chỉ những câu NÊU NGUỒN. Lời hướng dẫn như "Nghe giọng gốc của sách rồi đọc theo"
  // hay "từ này dùng giọng máy" không phải ghi nguồn, phải để nguyên.
  var QUICK = /Nguồn|Giọng đọc|TikTok|lấy từ video|Make Me a Hanzi|Hanzi Writer|Fluent Emoji/;
  var CREDIT = [
    /^[^A-Za-zÀ-ỹ\u3400-\u9fff]*Nguồn( (video|audio|ảnh|hình|hình ảnh|nhạc|đề|tư liệu|tài liệu))?\s*:/,
    /^[^A-Za-zÀ-ỹ\u3400-\u9fff]*Giọng đọc.*(Audio-CMN|TikTok|YouTube)/,
    /^(Hình|Giọng đọc)[^:]*lấy từ video “[A-Za-z]/,
    /^\s*Dữ liệu [^:]*nét[^:]*:.*(Make Me a Hanzi|Hanzi Writer)/
  ];
  // " · Giọng đọc bài khóa: tên người đọc" nằm giữa một dòng.
  var VOICE = /\s*·\s*Giọng đọc( [^·:]*)?:[^·]*(?=·|$)/g;
  var EMOJI = /\s*·\s*Hình( ảnh)?:\s*Fluent Emoji[^·]*(?=·|$)/g;
  /** Bỏ các câu ghi nguồn trong một đoạn chữ. Hết câu là dấu . ! ? có khoảng trắng theo sau ("tr.54" thì không). */
  function clean(text) {
    var parts = text.match(/[\s\S]+?(?:[.!?]\s+|$)/g) || [];
    var kept = parts.filter(function (s) {
      return !CREDIT.some(function (r) { return r.test(s); });
    });
    var out = kept.length === parts.length ? text : kept.join('');
    return out.replace(VOICE, ' ').replace(EMOJI, ' ');
  }
  window.__hskCleanCredits = clean;

  /** "… · Giọng đọc từ mới: <a>Audio-CMN</a> (…)": câu nằm ở nhiều thẻ, bỏ từ "Giọng đọc" đến hết dòng. */
  function cutAudioCmn(link) {
    var line = link.parentNode, first = link.previousSibling;
    if (!line) return;
    if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace(/\s*·?\s*Giọng đọc[^·]*$/, '');
    while (link.nextSibling) line.removeChild(link.nextSibling);
    line.removeChild(link);
    if (!line.textContent.trim()) line.style.display = 'none';
  }

  function tidy(root) {
    if (root.nodeType === 3) { tidyText(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
    if (!QUICK.test(root.textContent)) return;
    [].forEach.call(root.querySelectorAll('a[href*="audio-cmn"]'), cutAudioCmn);
    var walk = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), list = [], n;
    while ((n = walk.nextNode())) list.push(n);
    list.forEach(tidyText);
  }
  function tidyText(node) {
    var box = node.parentNode, old = node.nodeValue;
    if (!box || !QUICK.test(old) || /^(SCRIPT|STYLE|TEXTAREA)$/.test(box.tagName)) return;
    var now = clean(old);
    if (now === old) return;
    node.nodeValue = now;
    // Dòng chỉ có câu ghi nguồn: ẩn luôn khung trống.
    if (!box.textContent.trim() && !box.querySelector('img,svg,video,audio,input,button')) box.style.display = 'none';
  }

  /** Khung nhúng dựng từ srcdoc (phần "Giải mã chữ Hán") là một trang riêng: vào sửa sau khi khung tải xong. */
  function frames(root) {
    var list = root.tagName === 'IFRAME' ? [root] : root.querySelectorAll ? root.querySelectorAll('iframe') : [];
    [].forEach.call(list, function (f) {
      if (f.__hskCredits || !f.srcdoc) return;
      f.__hskCredits = true;
      f.addEventListener('load', function () { inFrame(f); });
      inFrame(f);
    });
  }
  function inFrame(f) {
    try { if (f.contentDocument && f.contentDocument.body) watch(f.contentDocument); } catch (e) { /* khung khác nguồn */ }
  }
  function watch(doc) {
    if (doc.__hskCreditsSeen) return;
    doc.__hskCreditsSeen = true;
    tidy(doc.body);
    frames(doc.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { tidy(n); frames(n); }); });
    }).observe(doc.body, { childList: true, subtree: true });
  }
  watch(document);
}());
