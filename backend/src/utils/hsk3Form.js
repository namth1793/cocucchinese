/**
 * Bài HSK 3 theo đúng khuôn bài HSK 2: thẻ từ mới có nét chữ, Luyện tập liền một mạch, mỗi phần 2 đề Kiểm tra.
 * File gốc trên ổ đĩa không bị sửa: lúc gửi đi, file được nối vào hsk3Form.client.js (chèn đầu file) qua các chỗ thay trong PAIRS,
 * kèm câu soạn thêm và mốc giọng đọc từng câu (data/hsk3/<bài>.json, data/hsk3/cues.json).
 * Ghi kèm phiên bản file: tải file mới lên thì file mới được giữ nguyên cho tới khi được kiểm tra và thêm vào đây.
 */
const fs = require('fs');
const path = require('path');

// mã file: [số bài, phiên bản, nghĩa của tên bài (giống tên bài trên web)]
const PAGES = {
  'b1ce2565-8dfd-4ed1-a1f8-14c39e984b92': [1, 1, 'Chúng tôi đến sân bay đón các bạn'],
  'fffb7a7c-e9cf-4523-a73a-be0dedb0a025': [2, 1, 'Các bạn muốn ăn gì thì gọi món đó'],
  '4213c23c-0336-4cf9-ac8d-177c1279d236': [3, 1, 'Khu chung cư này khá tốt'],
  'dada44f7-ebcb-48ff-9ada-991b56fac6c7': [4, 1, 'Khách sạn này khác hẳn những nơi khác'],
  '2eec9aff-37d5-428d-8201-48f4388e8983': [5, 1, 'Ảnh như thế này mới đẹp'],
  '1440788c-b159-4f9e-8507-881137bf3124': [6, 1, 'Trên tàu cao tốc còn có thể đặt đồ ăn mang đi'],
  '8676aceb-d5cc-43e2-9eae-cbb07d8a9272': [7, 1, 'Chiếc váy đó đẹp hơn quần short'],
  '718592ff-2ca0-4bc5-8d04-83823d7a4d5b': [8, 1, 'Hôm nay tôi xuất viện rồi'],
  '3a0f4c37-3e5b-487c-aa2f-2b3e60d227fa': [9, 1, 'Đánh không giỏi cũng không sao'],
  'bc26e476-038d-4805-84e2-0b65a20750db': [10, 1, 'Ngày mai bạn trả sách lại cho tôi nhé'],
  'a38d83b8-16e1-46b2-9faa-e7ecdc7bc3d1': [11, 1, 'Xem ra tôi không có cách nào giải quyết vấn đề này'],
  'c22ab01c-8391-493e-bfdc-37631ec7fd59': [12, 1, 'Mùa này thời tiết thay đổi rất nhanh'],
  '162061de-4ec6-4186-a9d5-c1f97db1ab80': [13, 1, 'Hàng xóm mới của tôi đến từ Anh'],
  '5e40897f-c8c3-4225-897c-82bb90a2196c': [14, 1, 'Cuốn sách này đã bị người khác mượn mất'],
  '3262e9db-241b-4343-aee0-26272cae3c07': [15, 1, 'Tôi là nửa người Nam Kinh'],
  'e9d4c2ad-f072-439a-8d27-90d042a7b6fc': [16, 1, 'Tôi nghe nói có con gấu trúc đã ra nước ngoài'],
  'e89ce5fa-b3fa-4e03-b2e3-1dcba489f9da': [17, 1, 'Tôi phải học hỏi nhiều hơn từ những người nghiêm túc'],
  '7a34aee2-8f84-48a0-892d-cd4310161e4f': [18, 1, 'Tôi đã học được cách gói sủi cảo']
};
// Bài khóa của bài 1 trong file chưa có tên như các bài khác.
const TEXT_NAMES = { 1: ['看照片 · Xem ảnh', '找行李箱 · Tìm vali', '在机场接人 · Đón người ở sân bay', '李文的日记 · Nhật ký của Lý Văn'] };

const DIR = path.join(__dirname, '..', 'data', 'hsk3');
const read = (name) => JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), 'utf8'));
const LESSONS = {};
for (let n = 1; n <= 18; n += 1) LESSONS[n] = read(n);
const CUES = read('cues');
const CLIENT = fs.readFileSync(path.join(__dirname, 'hsk3Form.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');

/** Các chỗ thay trong file. Hàm của file nằm kín bên trong nên phải trao cho hsk3Form.client.js qua một gói (K). */
const KIT = '{L:byN[n],h:h,main:main,clear:clear,go:go,ST:ST,audSrc:audSrc,audioEl:audioEl,stopAudios:stopAudios,tGram:tGram,tFlash:tFlash,'
  + "tSyn:typeof tSyn==='function'?tSyn:null,slideLesson:slideLesson,confetti:confetti,playSnd:playSnd,posName:posName,togPy:togPy}";
const PAIRS = [
  ['function tabsFor(n){', 'TABS=window.__h3.TABS;GROUPS=window.__h3.GROUPS;function tabsFor(n){return TABS;'],
  ['function viewLesson(n,tab){', `function viewLesson(n,tab){return window.__h3.view(${KIT},n,tab);`],
  ['function buildDrawer(cur){', 'function buildDrawer(cur){return;']
].map((pair) => pair.map((s) => Buffer.from(s)));

const known = (page, version) => !!page && !!PAGES[page.id] && PAGES[page.id][1] === version;

/** Đoạn chèn đầu file, '' nếu không phải bài HSK 3 đã kiểm tra. */
function hsk3Head(page, version) {
  if (!known(page, version)) return '';
  const [no, , vi] = PAGES[page.id];
  const old = {};
  for (let b = 1; b < no; b += 1) old[b] = LESSONS[b].old;
  const data = { no, vi, names: TEXT_NAMES[no], cues: CUES[no], parts: { 1: LESSONS[no][1], 2: LESSONS[no][2] }, old };
  return `<script>window.__h3data=${JSON.stringify(data).replace(/</g, '\\u003c')};</script>\n<script>${CLIENT}</script>`;
}

module.exports = { PAGES, LESSONS, CUES, hsk3Pairs: (page, version) => (known(page, version) ? PAIRS : []), hsk3Head };
