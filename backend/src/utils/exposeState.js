const fs = require('fs');
const path = require('path');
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
 * 4. Tên cũ của trung tâm (BRAND) còn trong nhiều file: đổi hết thành HSK360. Mẫu dài đứng trước mẫu ngắn.
 * 5. Khuôn "Sách bài tập" HSK 4 màu đỏ: đổi bảng màu sang xanh như các bài khác (xem workbookTheme.css).
 */
const WORKBOOK_THEME = fs.readFileSync(path.join(__dirname, 'workbookTheme.css'), 'utf8');
const EDITS = [
  ["var st={mode:'practice',page:0,", "var st=window.__hskSt={mode:'practice',page:0,"],
  ['\nvPres();</script>', "\nif(S.main==='pres')vPres();</script>"],
  // \uD68C là chữ Hàn trông giống 会.
  ['王老师坐飞机去开\uD68C了', '王老师坐飞机去开会了'],
  [':root{--red:#b3201a;--red2:#d32b25;--bar1:#bd1d1d;--bar2:#e0332e;--navy:#14284b;--cream:#fbf1ea;--line:#ecd9ce;--ink:#2a2118;--mute:#6f6258;',
    `${WORKBOOK_THEME}:root{--red:#23863A;--red2:#2E9E44;--bar1:#1F7A34;--bar2:#2E9E44;--navy:#233B5D;--cream:#E9F6ED;--line:#CFE3D8;--ink:#2B3A55;--mute:#5F6D83;`]
].map((pair) => pair.map((s) => Buffer.from(s)));
const BRAND = [
  ['Tiếng Trung Chinese · HSK360', 'HSK360'],
  ['Tiếng Trung Chinese Royal', 'HSK360'],
  ['Tiếng Trung<br>Chinese Royal', 'HSK360'],
  ['Tiếng Trung Chinese', 'HSK360'],
  ['Chinese<b>Royal</b>', 'HSK<b>360</b>'],
  ['Chinese Royal · ', 'HSK360 · ']
].map((pair) => pair.map((s) => Buffer.from(s)));

/** Thay mọi chỗ xuất hiện của các mẫu, trong một lượt đọc. */
function replaceAll(pairs) {
  const longest = Math.max(...pairs.map(([find]) => find.length));
  let tail = Buffer.alloc(0);
  const run = (buf, last) => {
    const end = last ? buf.length : buf.length - longest + 1; // chỉ xét mẫu bắt đầu trước `end`, phần sau chờ mẩu kế
    const next = pairs.map(([find]) => buf.indexOf(find));
    const out = [];
    let from = 0;
    for (;;) {
      let hit = -1;
      next.forEach((at, i) => {
        if (at >= 0 && at < from) next[i] = buf.indexOf(pairs[i][0], from);
        if (next[i] >= 0 && next[i] < end && (hit < 0 || next[i] < next[hit])) hit = i; // cùng chỗ: mẫu đứng trước thắng
      });
      if (hit < 0) break;
      out.push(buf.subarray(from, next[hit]), pairs[hit][1]);
      from = next[hit] + pairs[hit][0].length;
    }
    const keep = Math.max(from, end);
    out.push(buf.subarray(from, keep));
    tail = Buffer.from(buf.subarray(keep));
    return Buffer.concat(out);
  };
  return new Transform({
    transform(chunk, enc, cb) {
      const buf = tail.length ? Buffer.concat([tail, chunk]) : chunk;
      if (buf.length < longest) { tail = Buffer.from(buf); cb(); return; }
      cb(null, run(buf, false));
    },
    flush(cb) { cb(null, run(tail, true)); }
  });
}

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
  const steps = [...EDITS.map(replaceFirst), replaceAll(BRAND)];
  // pipeline: lỗi đọc file được chuyển sang bước cuối; người nhận ngắt kết nối thì đóng luôn file nguồn.
  pipeline(source, ...steps, () => {});
  return steps[steps.length - 1];
}

module.exports = { exposeState };
