const { Transform, pipeline } = require('stream');

/**
 * Các chỗ sửa nhỏ trong file HTML lúc gửi đi. File gốc trên ổ đĩa không bị sửa.
 *
 * 1. File "Luyện tập" (sách bài tập) giữ toàn bộ bài làm trong biến `st` nằm kín bên trong hàm của file,
 *    nên script "làm tiếp" (resume.client.js) không đọc được và học viên thoát ra là mất hết:
 *    gắn thêm một tên gọi bên ngoài (window.__hskSt) cho biến đó.
 * 2. File bài học HSK2 có mục "Bài giảng" khoá mật khẩu, nhưng dòng cuối file gọi vPres() vô điều kiện: file tải xong
 *    là khung nhập mật khẩu đè lên bài học sinh đang làm (mạng chậm thì đang làm dở mới bị).
 *    Chỉ gọi khi đang mở đúng mục "Bài giảng".
 * 3. Đề vào 10 CNN, đề 1 câu 58, đáp án C: chữ 会 bị gõ nhầm thành chữ Hàn.
 */
const EDITS = [
  ["var st={mode:'practice',page:0,", "var st=window.__hskSt={mode:'practice',page:0,"],
  ['\nvPres();</script>', "\nif(S.main==='pres')vPres();</script>"],
  // \uD68C là chữ Hàn trông giống 会.
  ['王老师坐飞机去开\uD68C了', '王老师坐飞机去开会了']
].map((pair) => pair.map((s) => Buffer.from(s)));

/** Thay chỗ xuất hiện đầu tiên của `find` khi dữ liệu chảy qua. */
function replaceFirst([find, replacement]) {
  let tail = Buffer.alloc(0); // phần cuối chưa gửi: đoạn cần tìm có thể bị cắt giữa 2 mẩu dữ liệu
  let found = false;
  return new Transform({
    transform(chunk, enc, cb) {
      if (found) { cb(null, chunk); return; }
      const buf = tail.length ? Buffer.concat([tail, chunk]) : chunk;
      const at = buf.indexOf(find);
      if (at >= 0) {
        found = true;
        tail = Buffer.alloc(0);
        cb(null, Buffer.concat([buf.subarray(0, at), replacement, buf.subarray(at + find.length)]));
        return;
      }
      const keep = Math.min(buf.length, find.length - 1);
      tail = Buffer.from(buf.subarray(buf.length - keep));
      cb(null, buf.subarray(0, buf.length - keep));
    },
    flush(cb) { cb(null, tail); }
  });
}

function exposeState(source) {
  const steps = EDITS.map(replaceFirst);
  // pipeline: lỗi đọc file được chuyển sang bước cuối; người nhận ngắt kết nối thì đóng luôn file nguồn.
  pipeline(source, ...steps, () => {});
  return steps[steps.length - 1];
}

module.exports = { exposeState };
