/* Mục "Học viên gia sư" trong trang điểm danh (máy chủ nối vào cuối file HTML, xem routes/classroom.js).
 * Dữ liệu ở appData.tutoringStudents, lưu bằng saveData() như các mục khác; học phí theo khoá xem học phí của ứng dụng.
 * Khung của ứng dụng gọi renderHomeView() cho mục nó không biết, nên chỉ cần bọc hàm đó là thêm được mục mới.
 * Bản HTML khác cấu trúc thì không gắn, trang vẫn chạy như cũ. */
(function () {
  /* global appData, saveData, renderLayout, showToast, XLSX, feeAsk, escHtml, foldVN, ROLE_MODS, MOD_INFO */
  var VIEW = 'hoc-vien-gia-su';
  if (!window.ROLE_MODS || !window.MOD_INFO || typeof window.renderHomeView !== 'function' || !window.escHtml || !window.foldVN) return;

  var STAGES = { moi: 'Khách mới', hocthu: 'Học thử', danghoc: 'Đang học', nghi: 'Đã nghỉ' };
  // [trường, tên cột, độ rộng tối thiểu]
  var COLS = [
    ['name', 'Họ tên', 160], ['phone', 'SĐT / Zalo', 120], ['learner', 'Người học', 130], ['goal', 'Chương trình', 130],
    ['mode', 'Hình thức, khu vực', 160], ['schedule', 'Lịch học', 150], ['tutor', 'Gia sư', 160],
    ['fee', 'Học phí', 110], ['sessions', 'Số buổi', 80], ['note', 'Ghi chú', 200]
  ];
  var query = '';
  var tab = '';

  MOD_INFO[VIEW] = { l: 'Học viên gia sư', ic: 'ph-student', zh: '家教', d: 'Khách tìm gia sư, gia sư dạy, lịch học, học phí' };
  if (window.TT_ZH) window.TT_ZH[VIEW] = '家教';
  ['owner', 'staff'].forEach(function (role) {
    var mods = ROLE_MODS[role];
    if (!mods || mods.indexOf(VIEW) >= 0) return;
    var at = mods.indexOf('student-info');
    mods.splice(at < 0 ? mods.length : at + 1, 0, VIEW);
  });

  var css = document.createElement('style');
  css.textContent = '.hgs-tbl{min-width:1500px}.hgs-tbl td{white-space:pre-wrap;vertical-align:top}'
    + '.hgs-tbl select{padding:7px 8px;border:1px solid #d7dde8;border-radius:9px;background:#fff;font-weight:700;font-size:13px}'
    + '.hgs-moi select{background:#fff3e0;border-color:#E08A1E}.hgs-danghoc select{background:#e8f7ef;border-color:#3a9a6b}.hgs-nghi td{opacity:.6}'
    + '@media(max-width:767px){.hgs-tbl{min-width:0;display:block}.hgs-tbl thead{display:none}.hgs-tbl tbody{display:block;padding:12px}'
    + '.hgs-tbl tr{display:block;border:1px solid #e0e6f1;border-radius:16px;margin-bottom:12px;overflow:hidden}'
    + '.hgs-tbl td{display:flex;gap:12px;min-width:0!important;padding:9px 14px}'
    + '.hgs-tbl td::before{content:attr(data-l);flex:0 0 104px;font-size:12px;font-weight:700;color:#66718c}}';
  document.head.appendChild(css);

  function list() {
    if (!Array.isArray(appData.tutoringStudents)) appData.tutoringStudents = [];
    return appData.tutoringStudents;
  }
  var byId = function (id) { return list().find(function (s) { return s.id === id; }); };
  var feeOpen = function () { return !window.feeUnlocked || window.feeUnlocked(); };

  function rowHtml(s, i) {
    var id = escHtml(s.id);
    var tel = String(s.phone || '').replace(/[^\d+]/g, '');
    var cells = COLS.map(function (c) {
      var k = c[0];
      if (k === 'fee' && !feeOpen()) {
        return '<td data-l="' + c[1] + '"><button class="tt-lockval" onclick="feeAsk(renderLayout)" title="Nhập mã để xem học phí"><i class="ph-bold ph-lock-simple"></i> ••••</button></td>';
      }
      return '<td data-l="' + c[1] + '" style="min-width:' + c[2] + 'px' + (k === 'name' ? ';font-weight:700' : '') + '"><div contenteditable="true" style="flex:1;min-height:22px;outline-offset:4px" onblur="hgsSet(\'' + id + '\',\'' + k + '\',this.innerText)">'
        + escHtml(s[k] || '') + '</div></td>';
    }).join('');
    var options = Object.keys(STAGES).map(function (k) { return '<option value="' + k + '"' + (s.stage === k ? ' selected' : '') + '>' + STAGES[k] + '</option>'; }).join('');
    return '<tr class="hgs-' + escHtml(s.stage || 'moi') + '" data-s="' + escHtml(foldVN([s.name, s.phone, s.learner, s.goal, s.tutor, s.mode, s.note].join(' '))) + '">'
      + '<td class="c" data-l="STT">' + (i + 1) + '</td>'
      + '<td data-l="Trạng thái"><select aria-label="Trạng thái" onchange="hgsSet(\'' + id + '\',\'stage\',this.value)">' + options + '</select></td>' + cells
      + '<td data-l="" style="white-space:nowrap">' + (tel ? '<a class="tt-btn sm" href="tel:' + tel + '" style="text-decoration:none"><i class="ph-bold ph-phone-call"></i> Gọi</a> ' : '')
      + '<button class="tt-btn sm icon bad" onclick="hgsDel(\'' + id + '\')" title="Xóa" aria-label="Xóa"><i class="ph-bold ph-trash"></i></button></td></tr>';
  }

  function render() {
    var all = list();
    var shown = all.filter(function (s) { return !tab || (s.stage || 'moi') === tab; });
    // Khách mới lên đầu, còn lại giữ thứ tự nhập.
    shown = shown.filter(function (s) { return s.stage === 'moi'; }).reverse().concat(shown.filter(function (s) { return s.stage !== 'moi'; }));
    var chips = [['', 'Tất cả']].concat(Object.keys(STAGES).map(function (k) { return [k, STAGES[k]]; })).map(function (c) {
      var n = c[0] ? all.filter(function (s) { return (s.stage || 'moi') === c[0]; }).length : all.length;
      return '<button class="cs-chip ' + (tab === c[0] ? 'on ' : '') + (c[0] === 'moi' && n ? 'hot' : '') + '" onclick="hgsTab(\'' + c[0] + '\')">' + c[1] + ' <b>' + n + '</b></button>';
    }).join('');
    setTimeout(function () { window.hgsFind(query); }, 0);
    return '<div class="tt-wrap" style="max-width:none"><div class="tt-ph"><div><h2>Học viên gia sư <span class="zh" lang="zh-CN">家教</span></h2><p>Khách tìm gia sư trên web tự vào đây. Bấm vào ô để sửa trực tiếp.</p></div>'
      + '<div class="tt-tools"><div class="tt-sbox" style="width:240px"><i class="ph-bold ph-magnifying-glass"></i><input type="search" value="' + escHtml(query) + '" oninput="hgsFind(this.value)" placeholder="Tìm tên, SĐT, gia sư" aria-label="Tìm học viên gia sư"></div>'
      + '<button class="tt-btn" onclick="hgsExport()"><i class="ph-bold ph-microsoft-excel-logo"></i> Xuất Excel</button>'
      + '<button class="tt-btn pri" onclick="hgsAdd()"><i class="ph-bold ph-plus"></i> Thêm học viên</button></div></div>'
      + '<div class="cs-chips">' + chips + '</div>'
      + (shown.length
        ? '<div class="tt-card flush"><div class="tt-tw"><table class="tt-tbl hgs-tbl"><thead><tr><th class="c">STT</th><th>Trạng thái</th>' + COLS.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + shown.map(rowHtml).join('') + '</tbody></table></div></div>'
        : '<div class="tt-empty"><b>Chưa có học viên trong mục này</b>Khách gửi đơn tìm gia sư sẽ tự hiện ở đây, hoặc bấm <b>Thêm học viên</b>.</div>')
      + '</div>';
  }

  window.hgsSet = function (id, field, value) {
    var s = byId(id);
    var v = String(value || '').trim();
    if (!s || (s[field] || '') === v) return;
    s[field] = v;
    saveData();
    if (field === 'stage') renderLayout();
  };
  window.hgsAdd = function () {
    tab = ''; query = '';
    var s = { id: 'gs' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), stage: 'moi', created: new Date().toISOString().slice(0, 10) };
    COLS.forEach(function (c) { s[c[0]] = ''; });
    list().push(s);
    saveData(); renderLayout();
    setTimeout(function () { var c = document.querySelector('.hgs-tbl [contenteditable]'); if (c) c.focus(); }, 80);
  };
  window.hgsDel = function (id) {
    var s = byId(id);
    if (!s || !confirm('Xóa "' + (s.name || 'học viên này') + '" khỏi danh sách học viên gia sư?')) return;
    appData.tutoringStudents = list().filter(function (x) { return x.id !== id; });
    saveData(); renderLayout();
  };
  window.hgsTab = function (v) { tab = v; renderLayout(); };
  window.hgsFind = function (q) {
    query = q || '';
    var k = foldVN(query).trim();
    document.querySelectorAll('.hgs-tbl tbody tr').forEach(function (r) { r.style.display = !k || r.dataset.s.indexOf(k) >= 0 ? '' : 'none'; });
  };
  window.hgsExport = function () {
    if (!window.XLSX) { showToast('Chưa tải được thư viện Excel', 'error'); return; }
    var cols = COLS.filter(function (c) { return c[0] !== 'fee' || feeOpen(); });
    var rows = [['STT', 'Trạng thái'].concat(cols.map(function (c) { return c[1]; }))].concat(list().map(function (s, i) {
      return [i + 1, STAGES[s.stage] || ''].concat(cols.map(function (c) { return s[c[0]] || ''; }));
    }));
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Học viên gia sư');
    XLSX.writeFile(wb, 'HocVienGiaSu_' + new Date().toISOString().slice(0, 10) + '.xlsx');
  };

  var home = window.renderHomeView;
  window.renderHomeView = function () { return window.currentLobbyView === VIEW ? render() : home.apply(this, arguments); };
  window.hskTutoringReady = true;
}());
