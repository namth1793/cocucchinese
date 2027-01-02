const fs = require('fs');
const path = require('path');
const { Transform, pipeline } = require('stream');
const { greenTheme, keepsOwnLook } = require('./greenTheme');
const { dropsVideo, emptyBlocks, PAIRS: NO_VIDEO } = require('./dropVideo');
const { listenPairs } = require('./workbookListen');
const { hsk3Pairs } = require('./hsk3Form');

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
 * 6. Tên bài ở đầu file HSK 4 đổi theo giáo trình 3.0 (HSK4_NAMES). Phần "Bài khóa sách (2.0)" và "Bài giảng" giữ nguyên.
 * 7. Nền trời mây, đồi xanh cho mọi bài; khuôn màu cam đào, đỏ, trắng đổi sang xanh (greenTheme.js).
 * 8. 13 bài HSK 2 trắng trang, "Không thể mở trang này" trên iPhone: đoạn tự gắn pinyin theo dõi cả characterData trong lúc
 *    khối slide 11-14 MB ở cuối file đang tải về. Mỗi mẩu về, WebKit giữ thêm 1 bản sao cả khối, hết bộ nhớ thì sập.
 *    Chỉ bật characterData sau khi file tải xong; gắn pinyin vẫn như cũ.
 * 9. Bài HSK 2 bỏ video bài khóa, giữ giọng đọc và chữ chạy theo (dropVideo.js).
 * 10. Sách bài tập HSK 2: nghe cả bài, từng câu, từng câu thoại, nhớ chỗ nghe dở (workbookListen.js).
 * 11. Khuôn "Sách bài tập": ô chữ "HSK360" ở đầu trang đổi thành logo của trang chủ, cỡ nhỏ (phần hình và chữ HSK360); điện thoại ẩn để khỏi che bài.
 * 12. Bài HSK 3 theo khuôn bài HSK 2 (hsk3Form.js).
 */
const PINYIN_WATCH = 'new MutationObserver(m=>{if(pyBusy)return;run();}).observe(document.body,{childList:true,subtree:true,characterData:true});';
const WORKBOOK_THEME = fs.readFileSync(path.join(__dirname, 'workbookTheme.css'), 'utf8');
const EDITS = [
  ["var st={mode:'practice',page:0,", "var st=window.__hskSt={mode:'practice',page:0,"],
  ['\nvPres();</script>', "\nif(S.main==='pres')vPres();</script>"],
  [PINYIN_WATCH, 'const ob=new MutationObserver(m=>{if(pyBusy)return;run();});ob.observe(document.body,{childList:true,subtree:true});'
    + "document.addEventListener('DOMContentLoaded',()=>ob.observe(document.body,{childList:true,subtree:true,characterData:true}));"],
  // \uD68C là chữ Hàn trông giống 会.
  ['王老师坐飞机去开\uD68C了', '王老师坐飞机去开会了'],
  [':root{--red:#b3201a;--red2:#d32b25;--bar1:#bd1d1d;--bar2:#e0332e;--navy:#14284b;--cream:#fbf1ea;--line:#ecd9ce;--ink:#2a2118;--mute:#6f6258;',
    `${WORKBOOK_THEME}:root{--red:#23863A;--red2:#2E9E44;--bar1:#1F7A34;--bar2:#2E9E44;--navy:#233B5D;--cream:#E9F6ED;--line:#CFE3D8;--ink:#2B3A55;--mute:#5F6D83;`]
].map((pair) => pair.map((s) => Buffer.from(s)));
const HSK4_NAMES = {
  1: ['我们来中国学习了', 'Wǒmen lái Zhōngguó xuéxí le', 'Chúng tôi đến Trung Quốc để học tập'],
  2: ['租到了合适的房子', 'Zūdào le héshì de fángzi', 'Tôi đã thuê được một căn nhà phù hợp'],
  3: ['手机扫一下', 'Shǒujī sǎo yíxià', 'Chỉ cần quét bằng điện thoại là được'],
  4: ['很高兴能帮到你', 'Hěn gāoxìng néng bāngdào nǐ', 'Tôi rất vui vì có thể giúp bạn'],
  5: ['“不怕辣”和“怕不辣”', '“Bú pà là” hé “pà bú là”', '“Không sợ cay” và “sợ không cay”'],
  6: ['我陪你去看病', 'Wǒ péi nǐ qù kànbìng', 'Tôi sẽ đi cùng bạn đi khám bệnh'],
  7: ['在工作中学习', 'Zài gōngzuò zhōng xuéxí', 'Học hỏi trong công việc'],
  8: ['该放松时就放松', 'Gāi fàngsōng shí jiù fàngsōng', 'Hãy thư giãn khi đến lúc cần thư giãn'],
  9: ['遇见你，刚刚好', 'Yùjiàn nǐ, gānggāng hǎo', 'Gặp được bạn, đúng lúc và thật hoàn hảo'],
  11: ['活到老学到老', 'Huó dào lǎo xué dào lǎo', 'Sống đến già, học đến già'],
  12: ['幸福的家庭', 'Xìngfú de jiātíng', 'Gia đình hạnh phúc'],
  13: ['美好的日子', 'Měihǎo de rìzi', 'Những ngày tươi đẹp'],
  14: ['合适才买', 'Héshì cái mǎi', 'Phù hợp mới mua'],
  15: ['我去应聘了', 'Wǒ qù yìngpìn le', 'Tôi đi xin việc'],
  16: ['计划赶不上变化', 'Jìhuà gǎn bu shàng biànhuà', 'Kế hoạch không theo kịp thay đổi'],
  17: ['运动让我更健康', 'Yùndòng ràng wǒ gèng jiànkāng', 'Vận động giúp tôi khoẻ hơn'],
  18: ['科技改变生活', 'Kējì gǎibiàn shēnghuó', 'Công nghệ thay đổi cuộc sống'],
  19: ['他们都很棒', 'Tāmen dōu hěn bàng', 'Họ đều rất giỏi'],
  20: ['看不完也读不完', 'Kàn bu wán yě dú bu wán', 'Xem không hết, đọc không xuể']
};
const BRAND = [
  ['Tiếng Trung Chinese · HSK360', 'HSK360'],
  ['Tiếng Trung Chinese Royal', 'HSK360'],
  ['Tiếng Trung<br>Chinese Royal', 'HSK360'],
  ['Tiếng Trung Chinese', 'HSK360'],
  ['Chinese<b>Royal</b>', 'HSK<b>360</b>'],
  ['Chinese Royal · ', 'HSK360 · ']
].map((pair) => pair.map((s) => Buffer.from(s)));

const LOGO_FILE = fs.readFileSync(path.join(__dirname, 'logoMark.webp')).toString('base64');
const LOGO = [
  '<div class="brand"><b>HSK360</b><small>Học tiếng Trung chuẩn quốc tế</small></div>',
  `<div class="brand"><img src="data:image/webp;base64,${LOGO_FILE}" alt="HSK360" style="display:block;height:2.6rem;width:auto"></div>`
].map((s) => Buffer.from(s));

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

const HEAD_MAX = 64 * 1024; // tên bài nằm trong khoảng 25 KB đầu file
function renameHsk4(html) {
  const no = (html.match(/<title>HSK4 · Bài (\d+) · [^<]* · HSK360<\/title>/) || [])[1];
  if (!HSK4_NAMES[no] || !html.includes(' · HSK4 sách 2.0 + từ bổ sung HSK4 3.0</small>')) return null;
  const [zh, py, vi] = HSK4_NAMES[no];
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>HSK4 · Bài ${no} · ${zh} · HSK360</title>`)
    .replace(/(<div class="lt">Bài \d+ · )[^<]*(<small>).*?( · HSK4 sách 2\.0)/, `$1${zh}$2${vi}$3`)
    .replace(/<h1>Bài \d+ · (.*?) — [^<]*<\/h1><p><span class="py">[^<]*<\/span>( · \d+ từ sách 2\.0)/,
      (m, old, words) => `<h1>Bài ${no} · ${zh} — ${vi}</h1><p><span class="py">${py}</span>${words} (${old})`);
}
/** Giữ lại đoạn đầu file để sửa tên bài và bảng màu, phần sau cho chảy qua. */
function fixHead(page) {
  let head = Buffer.alloc(0);
  let done = false;
  const flushHead = () => {
    done = true;
    // Chỉ đọc đến chữ trọn vẹn cuối cùng: cắt ở dấu ">" để không bẻ đôi ký tự nhiều byte.
    const cut = head.lastIndexOf('>') + 1;
    const html = head.toString('utf8', 0, cut);
    const theme = keepsOwnLook(page) ? '' : greenTheme(html);
    let fixed = renameHsk4(html);
    if (fixed === null && !theme) return head;
    fixed = fixed === null ? html : fixed;
    if (theme) fixed = fixed.replace('</title>', () => `</title>${theme}`);
    return Buffer.concat([Buffer.from(fixed), head.subarray(cut)]);
  };
  return new Transform({
    transform(chunk, enc, cb) {
      if (done) { cb(null, chunk); return; }
      head = Buffer.concat([head, chunk]);
      if (head.length < HEAD_MAX) cb(); else cb(null, flushHead());
    },
    flush(cb) { if (done) cb(); else cb(null, flushHead()); }
  });
}

/** page: bản ghi của file bài học, để biết file nào giữ nguyên màu. version: bản đang gửi (người làm dở có thể đang mở bản cũ).
 * deckUrl: nơi lấy riêng mục "Bài giảng" (dropVideo.js). */
function exposeState(source, page, version, deckUrl) {
  const noVideo = dropsVideo(page, version) ? [emptyBlocks(deckUrl), replaceAll(NO_VIDEO)] : [];
  const listen = (listenPairs(page, version) || []).map(replaceFirst);
  // LOGO đứng sau BRAND: có file ghi tên cũ trong ô này.
  const steps = [fixHead(page), ...noVideo, ...listen, ...hsk3Pairs(page, version).map(replaceFirst), ...EDITS.map(replaceFirst), replaceAll(BRAND), replaceFirst(LOGO)];
  // pipeline: lỗi đọc file được chuyển sang bước cuối; người nhận ngắt kết nối thì đóng luôn file nguồn.
  pipeline(source, ...steps, () => {});
  return steps[steps.length - 1];
}

module.exports = { exposeState, replaceFirst };
