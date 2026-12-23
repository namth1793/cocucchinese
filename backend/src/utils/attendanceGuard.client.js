/* Chống mất dữ liệu trang điểm danh (máy chủ nối vào cuối file HTML, xem routes/classroom.js).
 * Mở trang lúc mạng yếu, Firestore báo "chưa có dữ liệu" lấy từ bộ nhớ đệm trống của máy (metadata.fromCache) chứ không phải
 * từ máy chủ. Ứng dụng tưởng là lần chạy đầu nên lưu dữ liệu trống, có mạng lại thì đè mất toàn bộ học viên.
 * Bỏ qua tín hiệu đó, chờ tới khi máy chủ trả lời thật. */
(function () {
  var start = window.startApp;
  if (typeof start !== 'function') return;
  window.startApp = function () {
    var listen = window.cloudOnSnapshot;
    if (typeof listen === 'function' && !listen.hskGuard) {
      window.cloudOnSnapshot = function (ref, next, error) {
        return listen(ref, function (snap) {
          if (!snap.exists() && snap.metadata && snap.metadata.fromCache) {
            var el = document.querySelector('.au-load');
            if (el) el.textContent = 'Mạng đang yếu, chờ tải dữ liệu từ đám mây…';
            return;
          }
          next(snap);
        }, error);
      };
      window.cloudOnSnapshot.hskGuard = true;
    }
    return start.apply(this, arguments);
  };
}());
