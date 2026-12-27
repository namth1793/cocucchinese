/* Chạy BÊN TRONG file HTML bài học (nối vào cuối file - xem resultCapture.js).
 * Khuôn "bài chủ đề" (Thời tiết, Địa điểm...) xếp các thẻ thành 2 cột, nên mục có 1 thẻ ngắn và 1 thẻ dài
 * (Luyện nói, Mẫu câu, Video) bị dồn vào nửa phải, nửa trái trống trên màn hình máy tính. Ở đây:
 *  1. Cho các thẻ đó rộng hết màn hình; câu ngắn xếp cạnh nhau, câu dài chiếm cả dòng.
 *  2. Thêm nút "Trình chiếu" cho Luyện nói, dùng lại khung trình chiếu có sẵn của file (openGp).
 *  3. Bấm trình chiếu thì mở toàn màn hình thật, che cả thanh trình duyệt (máy không hỗ trợ thì như cũ).
 * File gốc không bị sửa; file dùng khuôn khác thì bỏ qua. */
(function () {
  /* global UNITS, IMG, openGp, closeGp */
  var view = document.getElementById('view');
  if (window.__hskWide || !view || typeof openGp !== 'function' || typeof closeGp !== 'function') return;
  window.__hskWide = true;

  var css = document.createElement('style');
  css.textContent = '#view>.spkhelp,#view>.spkc,#view>.gtool,#view>.gview,#view>.vpick,#view>.vpick+.card{grid-column:1/-1}'
    + '#view>.spkhelp .hskw{margin-top:.8rem}'
    + '@media(min-width:1000px){'
    + '#view>.spkc{display:flex;flex-wrap:wrap;gap:.8rem}'
    + '#view>.spkc>h2,#view>.spkc>.spsub{flex:1 0 100%;margin:0!important}'
    + '#view>.spkc>.srow{flex:1 1 auto;min-width:min(100%,430px);max-width:100%;margin:0;align-items:center;box-sizing:border-box}}'
    + '.hsku{margin-left:.8rem;font-size:.9rem;padding:.4rem .8rem;vertical-align:middle}'
    // Điện thoại: câu dài chiếm cả bề ngang, nút nghe và micro xuống dòng dưới.
    + '@media(max-width:600px){#view>.spkc>.hskl{flex-wrap:wrap;justify-content:space-between}#view>.spkc>.hskl>div{order:-1;flex:1 0 100%!important}}'
    + '#gp .hskp{text-align:center;max-width:none!important}'
    + '#gp .hskp img{display:block;margin:0 auto .4em;max-width:100%;max-height:42vh;object-fit:contain;border-radius:.5em}'
    + '#gp .hskp .hz{font-size:2.4em;line-height:1.35}#gp .hskp.long .hz{font-size:1.75em}'
    + '#gp .hskp .py{font-size:1.1em;font-weight:800;color:var(--red);margin:.3em 0}#gp .hskp .vi{font-size:1em}';
  document.head.appendChild(css);

  var openLen = openGp.length; // khuôn cũ: openGp(i) chỉ chiếu được mẫu câu
  function slide(r) {
    var hz = r.hz || '';
    return '<div class="card hskp' + (hz.length > 8 ? ' long' : '') + '">'
      + (r.img && IMG[r.img] ? '<img src="' + IMG[r.img] + '" alt="">' : '')
      + (hz ? '<div class="hz">' + hz + '</div>' : '')
      + '<div class="py">' + r.py + '</div><div class="vi">' + r.vi + '</div>'
      + '<button class="spk" data-au="' + r.key + '" data-say="' + hz + '" aria-label="Nghe" style="margin-top:.6rem">🔊</button></div>';
  }

  function present(start) {
    openGp(start, UNITS.reduce(function (all, u) { return all.concat(u.rows.map(slide)); }, []));
  }

  function addButton() {
    var help = view.querySelector('.spkhelp');
    if (openLen < 2 || !help || help.querySelector('.hskw') || !view.querySelector('.spkc') || typeof UNITS === 'undefined' || typeof IMG === 'undefined') return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn2 hskw';
    b.textContent = '🖥️ Trình chiếu câu luyện nói';
    b.onclick = function () { present(0); };
    help.appendChild(b);
    // Mỗi phần có nút chiếu riêng, bắt đầu từ câu đầu của phần đó.
    var cards = view.querySelectorAll('.spkc'), from = 0;
    if (cards.length !== UNITS.length) return;
    UNITS.forEach(function (u, i) {
      var start = from, c = document.createElement('button');
      from += u.rows.length;
      c.type = 'button';
      c.className = 'btn2 alt hsku';
      c.textContent = '🖥️ Chiếu phần này';
      c.onclick = function () { present(start); };
      cards[i].querySelector('h2').appendChild(c);
      cards[i].querySelectorAll('.srow').forEach(function (row, k) {
        if (u.rows[k] && (u.rows[k].hz || '').length > 6) row.classList.add('hskl');
      });
    });
  }
  new MutationObserver(addButton).observe(view, { childList: true });
  addButton();

  // Báo cho trang web bên ngoài ẩn các thanh của nó (iPhone không cho file trong khung mở toàn màn hình).
  function tell(on) { try { window.parent.postMessage({ hsk360: 'present', on: on }, '*'); } catch (e) { /* mở file trực tiếp */ } }
  var open = openGp, close = closeGp, root = document.documentElement;
  window.openGp = function () {
    open.apply(this, arguments);
    tell(true);
    var x = document.getElementById('gpx');
    if (x) x.onclick = window.closeGp;
    if (!root.requestFullscreen || document.fullscreenElement) return;
    try { var p = root.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* vẫn chiếu trong khung */ }
  };
  window.closeGp = function () {
    close.apply(this, arguments);
    tell(false);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  };
  // Phím Esc của trình duyệt chỉ thoát toàn màn hình: đóng luôn phần trình chiếu.
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) { close(); tell(false); } });
})();
