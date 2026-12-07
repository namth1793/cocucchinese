/* Chạy BÊN TRONG trang điểm danh (máy chủ nối vào cuối file lúc admin/GV mở, xem routes/classroom.js).
 * Lấy các học viên vừa thanh toán đang chờ, thêm vào bảng "Thông Tin Học Viên Tổng" (appData.globalStudents)
 * bằng hàm saveData() của chính ứng dụng, rồi báo lại máy chủ để không thêm lần nữa.
 * Chỉ chạy khi ứng dụng đã tải xong dữ liệu từ Firebase: thêm vào lúc chưa tải xong sẽ ghi đè dữ liệu thật.
 * Bản HTML khác cấu trúc (không có appData/saveData) thì không làm gì, học viên vẫn nằm chờ. */
(function () {
  var BASE = __BASE__;
  var TOKEN = __TOKEN__;
  var tries = 0;

  function ready() {
    try {
      // appData, saveData, isDataLoaded là biến cấp cao nhất trong script của ứng dụng.
      /* global appData, saveData, isDataLoaded, renderLayout */
      return typeof appData === 'object' && appData && typeof saveData === 'function'
        && isDataLoaded === true && window.useCloud === true;
    } catch (e) {
      return false;
    }
  }

  function run() {
    if (!ready()) {
      if (++tries < 90) setTimeout(run, 2000);
      return;
    }
    fetch(BASE + '/sync?token=' + encodeURIComponent(TOKEN))
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (items) {
        if (!items || !items.length) return null;
        if (!Array.isArray(appData.globalStudents)) appData.globalStudents = [];
        var list = appData.globalStudents;
        var added = 0;
        items.forEach(function (it) {
          var exists = list.some(function (s) { return s && s.hskOrderId === it.orderId; });
          if (exists) return;
          var row = { bgColor: '#ffffff', hskOrderId: it.orderId };
          for (var k in it.student) if (Object.prototype.hasOwnProperty.call(it.student, k)) row[k] = it.student[k];
          list.push(row);
          added += 1;
        });
        return Promise.resolve(saveData()).then(function () {
          if (added && typeof renderLayout === 'function') renderLayout();
          if (added && typeof showToast === 'function') showToast('Đã thêm ' + added + ' học viên mới đăng ký vào danh sách', 'success');
          return fetch(BASE + '/sync/ack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: TOKEN, ids: items.map(function (it) { return it.id; }) })
          });
        });
      })
      .catch(function () { /* thử lại lần mở trang sau */ });
  }

  setTimeout(run, 1500);
}());
