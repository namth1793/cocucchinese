const { Transform, pipeline } = require('stream');

/**
 * File "Luyện tập" (sách bài tập) giữ toàn bộ bài làm trong biến `st` nằm kín bên trong hàm của file,
 * nên script "làm tiếp" (resume.client.js) không đọc được và học viên thoát ra là mất hết.
 * Lúc gửi file đi, gắn thêm một tên gọi bên ngoài (window.__hskSt) cho biến đó. File gốc không bị sửa.
 */
const FIND = Buffer.from("var st={mode:'practice',page:0,");
const REPLACE = Buffer.from("var st=window.__hskSt={mode:'practice',page:0,");

function exposeState(source) {
  let tail = Buffer.alloc(0); // phần cuối chưa gửi: đoạn cần tìm có thể bị cắt giữa 2 mẩu dữ liệu
  let found = false;
  const out = new Transform({
    transform(chunk, enc, cb) {
      if (found) { cb(null, chunk); return; }
      const buf = tail.length ? Buffer.concat([tail, chunk]) : chunk;
      const at = buf.indexOf(FIND);
      if (at >= 0) {
        found = true;
        tail = Buffer.alloc(0);
        cb(null, Buffer.concat([buf.subarray(0, at), REPLACE, buf.subarray(at + FIND.length)]));
        return;
      }
      const keep = Math.min(buf.length, FIND.length - 1);
      tail = Buffer.from(buf.subarray(buf.length - keep));
      cb(null, buf.subarray(0, buf.length - keep));
    },
    flush(cb) { cb(null, tail); }
  });
  // pipeline: lỗi đọc file được chuyển sang `out`; người nhận ngắt kết nối thì đóng luôn file nguồn.
  pipeline(source, out, () => {});
  return out;
}

module.exports = { exposeState };
