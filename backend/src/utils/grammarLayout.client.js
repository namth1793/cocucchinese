/* Chạy BÊN TRONG file bài ngữ pháp tải lên (xem grammarLayout.js): xếp các phần theo bài mẫu "Bổ ngữ kết quả".
 * Chỉ sắp lại danh sách thẻ mà khuôn của trung tâm tự khai báo (MAIN, SUBS, S, render); không xoá nội dung nào trong file.
 * Phần nào không nhận ra thì giữ nguyên tên và để cuối, để không giấu nhầm nội dung mới. */
(function () {
  try {
    if (!Array.isArray(MAIN) || !Array.isArray(SUBS.learn) || !Array.isArray(SUBS.practice) || typeof S !== 'object' || typeof window.render !== 'function') return;
  } catch (e) { return; } // khuôn khác: để nguyên

  // [mã, biểu tượng, tên trên thẻ, cách nhận ra theo tên phần trong file] - theo đúng thứ tự hiện.
  var LEARN = [
    ['vocab', '📖', 'Từ mới', /từ mới|từ vựng/i],
    ['pass', '📜', 'Bài khóa', /bài kh(óa|oá)|hội thoại/i],
    ['gram', '📐', 'Mẫu câu', /^(?!.*(ghi chú|lỗi)).*(ngữ pháp|mẫu câu|công thức)/i],
    ['text', '🗣️', 'Luyện nói', /luyện nói/i],
    ['cards', '🃏', 'Thẻ ghi nhớ', /thẻ/i]
  ];
  var PRACTICE = [
    ['order', '🧩', 'Xếp câu', /^(?!.*(dịch|tranh)).*(sắp xếp|xếp câu)/i],
    ['sub', '🔁', 'Thay thế', /thay thế/i],
    ['pic', '🖼️', 'Nhìn tranh', /tranh|nhìn hình/i],
    ['clz', '✍️', 'Điền từ', /điền|chọn (từ )?đúng/i],
    ['qa', '💬', 'Trả lời câu hỏi', /trả lời/i],
    ['fix', '🔧', 'Sửa câu sai', /sửa (lỗi|câu)/i],
    ['dich', '🇻🇳', 'Luyện dịch', /dịch/i],
    ['read', '📖', 'Đọc rồi nói lại', /nói lại|đọc hiểu/i],
    ['lis', '🎧', 'Nghe – chọn', /nghe(?!.*(gõ|nhìn))/i],
    ['match', '🔗', 'Ghép', /ghép(?!.*cụm)/i],
    ['han', '🖌️', 'Viết chữ Hán', /viết chữ|tự viết/i]
  ];
  var SHOW = ['sub', 'clz', 'qa', 'fix', 'pic', 'dich', 'read', 'lis', 'match', 'order', 'han'];
  // Bài mẫu không có các dạng này, và thầy cô thấy nhiều phần quá bị rối.
  var HIDE = /đúng\s*(\/|hay)\s*sai|phân loại|ghép cụm|hội thoại|game|thử thách|đua|xếp hạng|bảng điểm|gõ pinyin|trung\s*(→|->|-|–)\s*việt|dịch.*(sắp )?xếp/i;
  var GAME = /^(game|race|panda|reflex|board)$/;
  var MOVE = /thay thế|tranh|tự viết|viết chữ/i; // bài tập nằm ở thẻ Học thì đưa sang Luyện tập

  var bare = function (t) { return String(t).replace(/^\s*\d+\s*[·.]\s*/, '').trim(); };
  var slot = function (list, t) { return list.filter(function (x) { return x[3].test(t); })[0]; };

  /** Xếp `tabs` theo thứ tự `order` của `list`; phần lạ giữ tên, để cuối. */
  function arrange(tabs, list, order) {
    var known = [], other = [], count = {};
    tabs.forEach(function (tab) {
      var s = slot(list, bare(tab[2]));
      if (s) { known.push([order.indexOf(s[0]), tab, s]); count[s[0]] = (count[s[0]] || 0) + 1; } else other.push([tab[0], tab[1], bare(tab[2])]);
    });
    var nth = {};
    return known.map(function (k, i) { return k.concat(i); })
      .sort(function (a, b) { return a[0] - b[0] || a[3] - b[3]; })
      .map(function (k) {
        var s = k[2], name = s[2];
        if (s[0] === 'vocab' && /bài kh(óa|oá)/i.test(k[1][2])) name = 'Từ mới & Bài khóa';
        if (s[0] === 'dich' && /phiếu/i.test(k[1][2])) name = 'Phiếu dịch in';
        else if (count[s[0]] > 1 && !(s[0] === 'dich' && count.dich === 2 && tabs.some(function (t) { return /dịch.*phiếu/i.test(t[2]); }))) name += ' ' + (nth[s[0]] = (nth[s[0]] || 0) + 1);
        return [k[1][0], s[1], name];
      }).concat(other);
  }

  var first = SUBS.learn[0] && SUBS.learn[0][0];
  var moved = SUBS.learn.filter(function (t) { return MOVE.test(t[2]); });
  var learn = SUBS.learn.filter(function (t) { return moved.indexOf(t) < 0; });
  if (!learn.length) { learn = SUBS.learn; moved = []; }
  var all = moved.concat(SUBS.practice);
  var kept = all.filter(function (t) { return !HIDE.test(bare(t[2])) && !GAME.test(t[0]); });
  if (kept.length < 3) kept = all; // file ít bài tập: không giấu gì

  SUBS.learn = arrange(learn, LEARN, LEARN.map(function (x) { return x[0]; }));
  SUBS.practice = arrange(kept, PRACTICE, SHOW);
  SUBS.practice.forEach(function (t, i) { t[2] = (i + 1) + ' · ' + t[2]; });

  var tabs = document.getElementById('subtabs'), view = document.getElementById('view');
  var gramKeys = SUBS.learn.filter(function (t) { return t[2] === 'Mẫu câu'; }).map(function (t) { return t[0]; });
  var ofBase = window.render;
  window.render = function () {
    ofBase.apply(this, arguments);
    if (!tabs) return;
    var shown = [].slice.call(tabs.querySelectorAll('[data-s]'));
    // Phần đã ẩn, hoặc phần mà cấp độ đang chọn không có: về phần đầu tiên.
    if (shown.length && !shown.some(function (b) { return b.classList.contains('on'); })) {
      S.sub = shown[0].dataset.s;
      ofBase.apply(this, arguments);
    }
    // Có khuôn tự đặt tên thẻ ngữ pháp theo cấp độ, đè lên SUBS.
    [].forEach.call(tabs.querySelectorAll('[data-s]'), function (b) { if (gramKeys.indexOf(b.dataset.s) >= 0) b.textContent = '📐 Mẫu câu'; });
    // Khuôn bỏ bớt phần theo cấp độ: đánh số lại cho liền.
    if (S.main === 'practice') {
      [].forEach.call(tabs.querySelectorAll('[data-s]'), function (b, i) {
        var t = [].filter.call(b.childNodes, function (n) { return n.nodeType === 3 && /\d+ · /.test(n.data); })[0];
        if (t) t.data = t.data.replace(/\d+ · /, (i + 1) + ' · ');
      });
    }
  };

  /** Bỏ số cũ ở tên phần ("Luyện 4 · ..."), thêm A B C cho các đáp án chưa có. */
  function dress() {
    [].forEach.call(view.querySelectorAll('h2'), function (h) {
      [].forEach.call(h.childNodes, function (n) {
        if (n.nodeType !== 3) return;
        var t = n.data.replace(/(Luyện|Trắc nghiệm|Dịch|Sửa lỗi) \d+ · /, '');
        if (t !== n.data) n.data = t;
      });
    });
    [].forEach.call(view.querySelectorAll('.opts:not([data-abc])'), function (box) {
      var bs = [].filter.call(box.children, function (b) { return b.tagName === 'BUTTON'; });
      var has = bs.some(function (b) { var f = b.firstElementChild; return /^\s*[A-F]\s*[.)·]/.test(b.textContent) || (f && /^[A-F]$/.test(f.textContent.trim())); });
      var yesNo = bs.length === 2 && /đúng/i.test(bs[0].textContent) && /sai/i.test(bs[1].textContent);
      // Khuôn mới đã tự vẽ A B C bằng CSS.
      if (bs[0] && /counter/.test(getComputedStyle(bs[0], '::before').content)) has = true;
      box.setAttribute('data-abc', bs.length > 1 && !has && !yesNo ? '1' : '0');
    });
  }
  if (view) {
    new MutationObserver(dress).observe(view, { childList: true, subtree: true });
    dress();
  }

  if (S.main === 'learn' && S.sub === first && SUBS.learn[0]) S.sub = SUBS.learn[0][0];
  window.render();
})();
