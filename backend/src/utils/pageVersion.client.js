/* Chạy BÊN TRONG file HTML bài học, ở ĐẦU file, sau storageBridge.client.js và trước mọi script của file.
 * Bài đang làm dở thuộc phiên bản cũ của file (cô vừa tải file mới lên): mở lại đúng bản cũ đó để không mất câu
 * đã làm. Xem services/pageVersions.js; __INFO__ do máy chủ điền. */
(function () {
  var info = __INFO__;
  window.__hskVer = info;
  var KEY = '__hsk360_resume:' + location.pathname; // như resume.client.js
  var url = function (extra) { return location.pathname + location.search.replace(/&(ban|moi)=[^&]*/g, '') + extra; };
  /** Bỏ bài dở, mở bản mới nhất. */
  info.renew = function () { window.__hskReplay = true; location.replace(url('&moi=1')); };
  try {
    var snap = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!snap) return;
    if (info.fresh) { localStorage.removeItem(KEY); return; }
    var made = snap.v;
    if (made === undefined) { // bản ghi chưa có số phiên bản: suy ra từ giờ lưu
      made = info.latest;
      info.old.forEach(function (o) { if (o[1] > snap.t) made = o[0]; }); // xếp mới -> cũ
    }
    if (made === info.v) return;
    if (info.staff) { localStorage.removeItem(KEY); return; }
    if (Date.now() - snap.t > 14 * 24 * 3600 * 1000 || !info.old.some(function (o) { return o[0] === made; })) return;
    window.__hskMoved = true; // resume.client.js đứng yên, kẻo ghi đè bài dở
    window.__hskReplay = true; // kho lưu bỏ qua mọi lệnh ghi
    window.stop();
    location.replace(url('&ban=' + made));
  } catch (e) { /* trình duyệt chặn localStorage: không có bài dở nào */ }
}());
