/* Chạy BÊN TRONG trang điểm danh (máy chủ nối vào cuối file lúc admin/GV mở, xem routes/classroom.js).
 * Cứ 30 giây lấy khách mới từ web rồi thêm vào dữ liệu của ứng dụng:
 *   - học viên vừa thanh toán  -> "Thông tin học viên" (appData.globalStudents)
 *   - khách đăng ký tư vấn      -> "Học viên đang tư vấn" (appData.consultingStudents)
 *   - khách tìm gia sư          -> "Học viên gia sư" (appData.tutoringStudents, xem attendanceTutoring.client.js)
 * Cả trung tâm dùng chung 1 tài liệu Firestore, hàm saveData() của ứng dụng ghi đè nguyên tài liệu. Script tự chạy
 * nền nên KHÔNG dùng saveData(): ghi bằng transaction, đọc bản mới nhất trên máy chủ rồi chỉ sửa đúng các danh sách
 * trên, để máy mở lâu (dữ liệu cũ) không xoá mất việc máy khác vừa làm. Ghi xong mới báo lại máy chủ.
 * Bản HTML khác cấu trúc thì không làm gì, khách vẫn nằm chờ. */
(function () {
  var BASE = __BASE__;
  var TOKEN = __TOKEN__;
  var EVERY = 30000;
  var busy = false;
  var firestore = null;

  function ready() {
    try {
      // appData, isDataLoaded là biến cấp cao nhất trong script của ứng dụng.
      /* global appData, isDataLoaded, showToast */
      return typeof appData === 'object' && !!appData && isDataLoaded === true
        && window.useCloud === true && !!window.cloudDb && typeof window.cloudDoc === 'function';
    } catch (e) {
      return false;
    }
  }

  /** Ghi xong ứng dụng vẽ lại màn hình: chờ lúc không ai đang gõ hoặc đang mở hộp thoại. */
  function idle() {
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return false;
    var modal = document.getElementById('modal-container');
    return !(modal && modal.children.length);
  }

  /** Cùng địa chỉ với bản ứng dụng đang dùng thì trình duyệt trả về đúng module đó. */
  function loadFirestore() {
    if (firestore) return firestore;
    var m = document.documentElement.innerHTML.match(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/firebase-firestore\.js/);
    firestore = m ? import(m[0]) : Promise.reject(new Error('Không thấy Firestore'));
    firestore.catch(function () { firestore = null; });
    return firestore;
  }

  var L = window.hskAttendanceMerge; // utils/attendanceMerge.js, nối trước script này

  function merge(data) {
    var ref = window.cloudDoc(window.cloudDb, 'artifacts', window.cloudAppId, 'users', 'du_lieu_dung_chung', 'classData', 'main_multi');
    return loadFirestore().then(function (fs) {
      return fs.runTransaction(window.cloudDb, function (tx) {
        return tx.get(ref).then(function (snap) {
          if (!snap.exists()) throw new Error('Chưa có dữ liệu điểm danh');
          var app = snap.data().appData || {};
          var added = 0;
          var patch = {};
          var apply = function (field, items, add) {
            if (!items.length) return;
            var list = Array.isArray(app[field]) ? app[field] : [];
            items.forEach(function (it) { if (add(list, it)) added += 1; });
            patch['appData.' + field] = list;
          };
          apply('globalStudents', data.orders, L.addOrder);
          apply('consultingStudents', data.leads.filter(function (x) { return x.kind === 'consultation'; }), L.addConsultation);
          apply('tutoringStudents', data.leads.filter(function (x) { return x.kind === 'tutoring'; }), L.addTutoring);
          tx.update(ref, patch);
          return added;
        });
      });
    });
  }

  /** Dữ liệu vừa chuyển sang máy chủ web mà trang này mở từ trước: che lại để không ai nhập tiếp vào kho cũ. */
  function moved() {
    if (document.getElementById('hsk-moved')) return;
    var el = document.createElement('div');
    el.id = 'hsk-moved';
    el.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:#fff;color:#1f2937;font:600 18px/1.5 system-ui,sans-serif;text-align:center';
    el.textContent = 'Dữ liệu điểm danh đã chuyển về máy chủ web. Bạn tải lại trang này để dùng tiếp.';
    document.body.appendChild(el);
  }

  function run() {
    if (busy || !ready() || !idle()) return;
    busy = true;
    fetch(BASE + '/sync?token=' + encodeURIComponent(TOKEN))
      .then(function (r) {
        if (r.status === 410) moved();
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (!data) return null;
        // Chưa gắn được mục "Học viên gia sư" (bản HTML khác cấu trúc) thì để đơn gia sư chờ.
        if (!window.hskTutoringReady) data.leads = data.leads.filter(function (x) { return x.kind !== 'tutoring'; });
        if (!data.orders.length && !data.leads.length) return null;
        return merge(data).then(function (added) {
          if (added && typeof showToast === 'function') showToast('Đã thêm ' + added + ' khách mới từ web', 'success');
          return fetch(BASE + '/sync/ack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token: TOKEN,
              ids: data.orders.map(function (it) { return it.id; }),
              leads: data.leads.map(function (it) { return { kind: it.kind, id: it.id, sig: it.sig }; })
            })
          });
        });
      })
      .catch(function (e) { console.warn('Chưa thêm được khách mới, sẽ thử lại:', e); })
      .then(function () { busy = false; });
  }

  setTimeout(run, 4000);
  setInterval(run, EVERY);
}());
