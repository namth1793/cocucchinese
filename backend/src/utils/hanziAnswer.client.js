/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Phần "Nghe gõ pinyin / nhìn hình gõ pinyin" của file chỉ nhận pinyin, học sinh gõ đúng chữ Hán vẫn bị 0 điểm.
 * Cô quyết định 24/12: gõ đúng chữ Hán cũng tính là đúng. Bọc hàm chấm typeFb(câu, chữ đã gõ) của file:
 * chữ Hán khớp với từ của câu thì chấm như gõ đúng pinyin; mọi trường hợp khác để file chấm như cũ. */
(function () {
  if (typeof window.typeFb !== 'function') return;
  var HAN = /[\u3400-\u9fff]/;
  var SAME = { '电车': ['有轨电车'] }; // từ khác cùng nghĩa cũng nhận
  var clean = function (s) { return String(s || '').replace(/[^\u3400-\u9fff]/g, ''); };
  var words = null; // pinyin -> các từ chữ Hán có pinyin đó trong bài

  function add(q) {
    if (!q || !q.py) return;
    var list = words[q.py] || (words[q.py] = []);
    // Gợi ý có dạng "地铁 · tàu điện ngầm"; câu nhìn chữ thì chữ Hán nằm ở hz.
    [q.au, q.say, q.hz, String(q.hint || '').split('·')[0]].forEach(function (s) {
      var w = clean(s);
      if (w && list.indexOf(w) < 0) list.push(w);
    });
  }
  function accepted(q) {
    if (!words) {
      words = {};
      // Câu nhìn hình không mang theo chữ Hán, nên tra trong danh sách từ của cả bài.
      for (var part = 1; part <= 4; part += 1) {
        try { window.typeItems(part).forEach(add); } catch (e) { /* bài không có phần này */ }
      }
    }
    add(q);
    var list = words[q.py] || [];
    return list.concat.apply(list, list.map(function (w) { return SAME[w] || []; }));
  }

  var grade = window.typeFb;
  window.typeFb = function (q, val) {
    try {
      if (HAN.test(val) && accepted(q).indexOf(clean(val)) >= 0) {
        var r = grade(q, q.py);
        r.html = r.html.replace(/(Em gõ:\s*<span[^>]*>)[^<]*/, function (m, head) { return head + clean(val); });
        return r;
      }
    } catch (e) { /* để file tự chấm */ }
    return grade(q, val);
  };
}());
