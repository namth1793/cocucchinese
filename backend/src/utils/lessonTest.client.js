/* Chạy BÊN TRONG file HTML bài học khuôn "Easy Steps" (nối vào cuối file, trước resume.client.js - xem resultCapture.js).
 * 1. Kiểm tra bước 2 "Nghe và gõ pinyin": file lấy lẫn cả câu không có tiếng (vd. "你喜欢灰色吗?"), học sinh bấm Nghe
 *    mà không nghe thấy gì. Đổi các câu đó sang câu có tiếng.
 * 2. Bài trong HAN_ONLY: cô yêu cầu (27/12) phần Kiểm tra chỉ có nghe chọn chữ Hán và gõ pinyin, chỉ dùng từ của bài,
 *    bỏ đúng/sai, số nét, bộ thủ, thanh điệu và các từ ở phần ngữ âm (Phần 1).
 * Biến qz, tp, PART, AU... của file khai báo bằng let/const nên gọi thẳng tên, không có trên window. */
(function () {
  var HAN_ONLY = /^Easy Steps 1 · Bài 13 /;
  if (typeof window.newType !== 'function' || typeof window.typeItems !== 'function' || typeof window.render !== 'function') return;
  try { if (!AU || PART === undefined || tp === undefined || qz === undefined) return; } catch (e) { return; }

  var hasSound = function (q) { return !!(q.au && AU[q.au]); };
  var fileNewType = window.newType;
  window.newType = function () {
    fileNewType();
    try {
      var used = tp.A.filter(hasSound).concat(tp.B).map(function (q) { return q.py; });
      var spare = shuffle(window.typeItems(PART).filter(function (q) { return hasSound(q) && used.indexOf(q.py) < 0; }));
      tp.A = tp.A.map(function (q) { return hasSound(q) ? q : spare.pop() || q; });
    } catch (e) { /* giữ nguyên câu của file */ }
  };

  if (!HAN_ONLY.test(document.title)) return;
  try { if (!VOCALL.length || !SENT.length) return; } catch (e) { return; }

  var MAIN_PART = 2; // phần từ mới của bài (Phần 1 là ngữ âm)
  var heard = function (tag) { return function (q) { return q.tag === tag && hasSound(q); }; };
  window.quizPool = function () {
    var items = window.listenItems(MAIN_PART);
    return pick(items.filter(heard('Nghe từ')), 7).concat(pick(items.filter(heard('Nghe câu')), 3)).map(function (it) {
      return { han: 1, small: 1, au: it.au, stem: it.stem(0), opts: it.opts, ans: it.ans, long: it.long, e: it.fb(true), tag: it.tag };
    });
  };
  window.newType = function () {
    // Câu nghe: từ và câu ngắn (câu dài gõ trên điện thoại rất mệt). Câu nhìn chữ: từ chưa gặp ở phần nghe.
    var A = pick(window.typeItems(MAIN_PART).filter(function (q) { return hasSound(q) && q.py.length <= 18; }), 8);
    var used = A.map(function (q) { return q.py; });
    var B = pick(VOCALL.filter(function (v) { return used.indexOf(v[1]) < 0; }), 4).map(function (v) { return { py: v[1], hz: v[0], hint: v[2] }; });
    tp = { A: A, B: B, done: false, sc: 0 };
  };
  var fileRender = window.render;
  window.render = function () {
    var test = S.main === 'test';
    if (test) {
      PART = MAIN_PART;
      // Bài đang làm dở từ trước khi đổi đề: bắt đầu đề mới.
      if (qz && !qz.pool.every(function (q) { return q.han; })) { qz = null; tp = null; }
    }
    fileRender();
    if (test) { var bar = document.getElementById('partbar'); if (bar) { bar.innerHTML = ''; bar.style.display = 'none'; } }
  };
})();
