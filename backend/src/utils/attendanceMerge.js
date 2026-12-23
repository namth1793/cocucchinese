/* Quy tắc gộp dữ liệu điểm danh, dùng chung cho máy chủ (services/attendanceStore.js) và script nối vào trang
 * điểm danh (routes/classroom.js), nên viết kiểu chạy được ở cả hai nơi. */
(function (root) {
  var phoneKey = function (p) { return String(p || '').replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0'); };
  var today = function () { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }; // ngày Việt Nam, máy chủ chạy giờ UTC

  // Mỗi hàm trả về true nếu có thêm dòng mới.
  function addOrder(list, it) {
    if (list.some(function (s) { return s && s.hskOrderId === it.orderId; })) return false;
    list.push(Object.assign({ bgColor: '#ffffff', hskOrderId: it.orderId }, it.student));
    return true;
  }

  function addConsultation(list, it) {
    if (list.some(function (s) { return s && (s.hskLeads || []).indexOf(it.id) >= 0; })) return false;
    var phone = phoneKey(it.row.phone);
    var same = list.find(function (s) { return s && phone && phoneKey(s.phone) === phone && s.stage !== 'chot' && s.stage !== 'khong'; });
    if (same) { // khách đang được tư vấn gửi thêm form: ghi nối vào thẻ cũ
      if (String(same.status || '').indexOf(it.row.status) < 0) same.status = [same.status, it.row.status].filter(Boolean).join('\n');
      same.hskLeads = (same.hskLeads || []).concat(it.id);
      same.nextDate = today();
    } else {
      list.push(Object.assign({}, it.row, { nextDate: today(), created: String(it.at || '').slice(0, 10) || today(), hskLeads: [it.id] }));
    }
    return true;
  }

  function addTutoring(list, it) {
    var row = list.find(function (s) { return s && s.id === it.id; });
    if (!row) {
      if (it.known) return false; // đã từng có, người dùng tự xoá
      list.push(Object.assign({ id: it.id, created: String(it.at || '').slice(0, 10), web: it.row }, it.row));
      return true;
    }
    // Đơn vừa ghép gia sư / đổi trạng thái: chỉ cập nhật ô chưa ai sửa tay.
    var old = row.web || {};
    Object.keys(it.row).forEach(function (k) { if (row[k] === old[k]) row[k] = it.row[k]; });
    row.web = it.row;
    return false;
  }

  // ---------- Gộp 3 chiều: base = bản lúc tải về, mine = bản máy này sửa, theirs = bản mới nhất ----------
  var same = function (a, b) { return a === b || stable(a) === stable(b); };
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  var isMap = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
  var keyOf = function (x) { return isMap(x) ? x.uid || x.id || '' : ''; };
  function indexed(list) { // {khoá: phần tử}, null nếu có phần tử thiếu hoặc trùng khoá
    var out = Object.create(null);
    for (var i = 0; i < list.length; i += 1) {
      var k = keyOf(list[i]);
      if (!k || out[k]) return null;
      out[k] = list[i];
    }
    return out;
  }

  function mergeLists(base, mine, theirs) {
    var B = indexed(base);
    var M = indexed(mine);
    var T = indexed(theirs);
    if (B && M && T) {
      var out = [];
      theirs.forEach(function (t) {
        var k = keyOf(t);
        if (M[k]) out.push(merge3(B[k], M[k], t));
        else if (!B[k] || !same(B[k], t)) out.push(t); // máy khác vừa thêm hoặc vừa sửa: giữ
      });
      mine.forEach(function (m) {
        var k = keyOf(m);
        if (!T[k] && (!B[k] || !same(B[k], m))) out.push(m);
      });
      return out;
    }
    // Không có khoá: lấy bản mới nhất, bỏ dòng máy này đã xoá, thêm dòng máy này vừa thêm / sửa.
    var left = function (from, minus) {
      var bag = {};
      minus.forEach(function (x) { var s = stable(x); bag[s] = (bag[s] || 0) + 1; });
      return from.filter(function (x) { var s = stable(x); if (bag[s]) { bag[s] -= 1; return false; } return true; });
    };
    return left(theirs, left(base, mine)).concat(left(mine, base));
  }

  function merge3(base, mine, theirs) {
    if (same(base, mine)) return theirs;
    if (same(base, theirs) || same(mine, theirs)) return mine;
    if (isMap(mine) && isMap(theirs)) {
      var b = isMap(base) ? base : {};
      var out = {};
      Object.keys(Object.assign({}, theirs, mine)).forEach(function (k) {
        if (k === '__proto__') return;
        var v = merge3(b[k], mine[k], theirs[k]);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    if (Array.isArray(mine) && Array.isArray(theirs)) return mergeLists(Array.isArray(base) ? base : [], mine, theirs);
    if (mine === undefined) return theirs; // máy này xoá, máy khác sửa: giữ bản sửa
    return mine;
  }

  /** Bảng học viên và khách tư vấn không phải dòng nào cũng có mã: thiếu mã thì 2 máy lưu cùng lúc sẽ bị nhân đôi dòng. */
  function ensureIds(app) {
    [['globalStudents', 'uid'], ['consultingStudents', 'id'], ['tutoringStudents', 'id']].forEach(function (x) {
      (Array.isArray(app[x[0]]) ? app[x[0]] : []).forEach(function (r) {
        if (r && !r[x[1]]) r[x[1]] = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      });
    });
    return app;
  }

  var api = { ensureIds: ensureIds, addOrder: addOrder, addConsultation: addConsultation, addTutoring: addTutoring, merge3: merge3 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.hskAttendanceMerge = api;
}(typeof window !== 'undefined' ? window : globalThis));
