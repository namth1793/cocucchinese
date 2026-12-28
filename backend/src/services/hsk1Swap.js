/**
 * 27/12/2026: file mới của HSK1 2.0 bài 5-15 bị tải nhầm vào khoá HSK 1 (3.0), file 3.0 cũ bị xoá.
 * Mỗi bài, chạy 1 lần:
 * 1. Đưa file 2.0 về đúng trang của khoá HSK1 2.0 như khi bấm "Thay file": ai đang làm dở bản cũ thì làm nốt bản cũ.
 *    Bài làm và điểm học viên đã làm trên file nhầm đi theo.
 * 2. Dựng lại trang 3.0 cũ, đúng id cũ nên link đã gửi vẫn mở được.
 * 3. Bỏ trang nhầm, sau khi file của nó đã nằm ở khoá 2.0.
 * Ổ đĩa máy chủ còn khoảng 1 GB, dưới mức đó "Thay file" bỏ hết bản cũ của mọi bài: file được dời chỗ thay vì chép thêm.
 * File nào admin đã tự thay, chuyển hoặc xoá trước đó thì không đụng vào.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');
const storage = require('../storage');

const FILES = 'https://raw.githubusercontent.com/namth1793/cocucchinese/d501068a30aa1a889d8b8c6d471c8c3d8e7e5d83/lesson-files';
const ITEMS = [
  { no: 5, lesson30: '80f2d173-8267-43b3-8ee1-50f801a89d15', lesson20: '32a3f8af-e043-4b4c-9783-0b979e743769', wrong: '5383bec6-88ba-49cf-9644-9e5ee5be8cfd', page20: '421a7153-63c8-4860-8c65-115f9bd81d71', page30: 'e0bd3b27-530e-4e2f-a7d8-270319622463', sha256: '35fd8cabf6495e354764256f8a9ff941a966e672d6f35e105c6a06e1d88d81d6' },
  { no: 6, lesson30: '0a60856a-54d6-4815-bf11-c4852b95b464', lesson20: '260fcd8b-1aba-4777-aee9-2f61450188c5', wrong: '732eafdc-0277-4460-ab87-6cdee037de3f', page20: 'c21d5639-0fb2-4160-94e2-798964193f52', page30: 'ac39a423-e8d7-4b7e-9178-bf9b08c8aff3', sha256: 'd7f4369f76f0fc4e181902edc9b62c404fb846befb06d1425df1a9c9f9b70019' },
  { no: 7, lesson30: '4305bd9b-f749-451e-8f78-7e50a1757a29', lesson20: '0449e4a5-8a45-46c2-9dd5-652eca79aed9', wrong: '39b5b547-c2b7-47c2-8121-85aecbc1e8f2', page20: '2337ef96-dc1b-43b0-ad90-5a301ef2c47c', page30: '17217a51-51dc-4a56-99e2-c820e7c00b08', sha256: 'd42eb01572097a7ac08815d01aab9a6267dc67511e729a25e3a1e6bf473ebdb7' },
  { no: 8, lesson30: 'cfcac47d-1cd3-4159-b9d3-8f20a47d9478', lesson20: '32312a48-647a-4b3c-a01f-7946d57becf7', wrong: '78b4504f-2011-451e-81f6-6a7b8a86b2b3', page20: '9915bc6f-22d3-44f7-a3a0-06d2113e55a3', page30: 'f15801c4-e065-44dd-880b-58932dddd150', sha256: '63931c96452a124f7b88c824c2276418e6f865872548dc1ec11cbc8d801c4541' },
  { no: 9, lesson30: 'ce534746-8db6-43f7-bc9c-0b1301177adc', lesson20: '4cf277a0-94c2-4b52-a67c-49939ffa3ed6', wrong: 'b3ad2496-7b13-4a62-aa1d-bb079bb91773', page20: '08fcddd7-ee0c-4c15-9d80-a6add10605e8', page30: '04f2813c-8e37-4122-805e-d51f4d1d71e1', sha256: 'd36ce132247b1277155e35ea57eeb42f2ab91bd360e3a09505f0f70826f32514' },
  { no: 10, lesson30: '48847b21-0080-4aff-8d5d-caf42976d575', lesson20: '1b7b0ca3-580a-4763-8794-5063c0a92706', wrong: '43ea92f4-4ba5-4b30-b7e3-bf640aa4d489', page20: 'cef1e463-38b0-4278-a738-82af56ca3a1c', page30: 'be008016-0433-495d-a19c-6997548d3790', sha256: '6b866fdd51123a34d55976ab36fd0d08181c863828c2d7caddeda6df992780e8' },
  { no: 11, lesson30: '97f9cf81-d710-4d96-920b-9cd0d0264559', lesson20: '15a4ad54-d053-48af-9121-8a4c8b77de58', wrong: '362530ba-57d8-4010-80ff-8ec3ec893be1', page20: 'e41d6162-a932-4ea5-9a8a-3c87542a56d4', page30: '4c750c86-e853-491b-8999-3bdf6694c3a9', sha256: '0d64bee4449a3163f8cfe83e94d975666c0ff15c656c9c5f34f4618d89b1bf16' },
  { no: 12, lesson30: 'c8d531b3-a9cc-4539-99f3-7f3d7f164ae7', lesson20: 'e6743761-e020-42ec-98f5-d6baa42f9806', wrong: 'e337ec46-684e-41c3-b749-f394f43eee03', page20: '7338d87e-50fe-4dc8-bd3b-e56376f38c95', page30: '9853e0cf-99af-4d6d-8847-c369cb927a37', sha256: '6ff72e5a22c01c49202865a1cec560d8578a4f35bf515f326cbc1dcda3998395' },
  { no: 13, lesson30: '84092938-af40-4d72-bea3-5bacf38cd4d2', lesson20: '7761caa0-41f1-46c3-8206-23ea1fc83aaf', wrong: '8c51f812-eb97-40a6-b322-b4d392cd8b12', page20: '896565f1-9787-47f8-885e-020985453d87', page30: '40be7d5a-3a15-4e61-8bb8-353065bc48b4', sha256: '249d7f2e6ae639d230515bb6f0c620d2e9b04acad9f284ee50246a190d7cadb4' },
  { no: 14, lesson30: 'ccaf15ea-4ebd-4848-8c82-9728dbffc8ae', lesson20: '577e2961-5482-4110-8cbb-975fcba1c27a', wrong: '177d42f3-4857-43ea-a9a4-54a394177719', page20: '35abca43-8366-4274-b9dc-7d636ac7ef3b', page30: '470d3131-bdcd-4388-b22d-78d7a8c027a9', sha256: '8b922b33c8da865e2af0d4c1a99973cfec3e91e4a1b3602b412aee5085c97e5f' },
  { no: 15, lesson30: '11ca9c44-d9f2-4c16-a609-2c155991a44c', lesson20: '4a2ba63f-eb1f-4df2-b0db-f44c98f95373', wrong: 'bdc14b34-48a9-4d56-8e16-ec5da40fec07', page20: 'bd5835b4-b0bf-4f19-b33b-444ec0226ea8', page30: 'ec0ca789-c3f3-4297-b9a5-ca7fae9a7bdd', sha256: 'a4ca853d8236ef7471c33d0edc18cbe0f6f5405b6e6b76733752ec5739bad67d' }
];

async function withTemp(name, fn) {
  const tmp = path.join(os.tmpdir(), name);
  try { return await fn(tmp); } finally { fs.rmSync(tmp, { force: true }); }
}

/** Bài làm dở lưu theo id trang và số phiên bản: đổi cả hai sang trang đích. */
function retarget(data, from, to, version) {
  const out = {};
  for (const [k, v] of Object.entries(data || {})) {
    const key = k.replaceAll(from, to);
    out[key] = v;
    if (!key.startsWith('__hsk360_resume')) continue;
    try { out[key] = JSON.stringify({ ...JSON.parse(v), v: version }); } catch (e) { /* không phải JSON: giữ nguyên */ }
  }
  return out;
}

/** Chuyển bài làm dở, điểm, thời gian học. Học viên đã có dữ liệu ở trang đích thì phần đó được giữ. */
async function moveWork(item, page) {
  const { wrong, page20, lesson20, lesson30 } = item;
  for (const st of await db.findWhere('htmlPageStates', (s) => s.htmlPageId === wrong)) {
    const id = `${st.userId}_${page20}`;
    if (await db.find('htmlPageStates', id)) continue;
    await db.insert('htmlPageStates', { id, userId: st.userId, htmlPageId: page20, data: retarget(st.data, wrong, page20, page.version) });
  }
  const lesson = await db.find('lessons', lesson20);
  for (const r of await db.findWhere('testResults', (x) => x.testId === wrong)) {
    await db.update('testResults', r.id, { testId: page20, lessonId: lesson20, levelId: lesson.levelId, title: `${lesson.title} · ${page.title}` });
  }
  for (const old of await db.findWhere('progress', (p) => p.lessonId === lesson30)) {
    const { [wrong]: score, ...pages } = old.modules?.html?.pages || {};
    const { [wrong]: seconds, ...pageSeconds } = old.pageSeconds || {};
    if (!score && !seconds) continue;
    const target = await db.getOrCreateProgress(old.userId, lesson20);
    const mine = target.modules?.html?.pages || {};
    await db.update('progress', target.id, {
      ...(score && !mine[page20] ? { modules: { ...target.modules, html: { pages: { ...mine, [page20]: score } } } } : {}),
      ...(seconds ? { pageSeconds: { ...target.pageSeconds, [page20]: Math.max(seconds, target.pageSeconds?.[page20] || 0) } } : {})
    });
    await db.update('progress', old.id, {
      ...(score ? { modules: { ...old.modules, html: { ...old.modules.html, pages } } } : {}),
      ...(seconds ? { pageSeconds } : {})
    });
  }
}

const filePath = (page) => path.join(storage.root, 'html', page.id, page.fileKey);
const hashOf = async (page) => {
  const sum = crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(filePath(page))) sum.update(chunk);
  return sum.digest('hex');
};

/** Bỏ trang nhầm khi trang khoá 2.0 đang giữ đúng file đó, giống từng byte. */
async function dropWrong(item) {
  const wrong = await db.find('htmlPages', item.wrong);
  const page = await db.find('htmlPages', item.page20);
  if (!wrong || !page || page.movedFrom !== wrong.id || page.version !== 2) return;
  if (await hashOf(wrong) !== await hashOf(page)) return;
  await db.remove('htmlPages', wrong.id);
  await storage.deleteHtmlPage(wrong.id);
}

async function toBook20(item) {
  const wrong = await db.find('htmlPages', item.wrong);
  if (!wrong || wrong.lessonId !== item.lesson30 || wrong.version !== 1) return null;
  let page = await db.find('htmlPages', item.page20);
  if (!page || page.lessonId !== item.lesson20) return null;
  if (page.movedFrom !== wrong.id) {
    if (page.version !== 1) return null;
    const now = new Date().toISOString();
    const folder = path.join(storage.root, 'html', page.id);
    fs.mkdirSync(folder, { recursive: true });
    // Liên kết cứng: 2 trang dùng chung 1 file trên đĩa cho tới khi bỏ trang nhầm, tắt máy giữa chừng cũng không mất file.
    fs.rmSync(path.join(folder, wrong.fileKey), { force: true });
    fs.linkSync(filePath(wrong), path.join(folder, wrong.fileKey));
    page = await db.update('htmlPages', page.id, {
      fileKey: wrong.fileKey, originalName: wrong.originalName, size: wrong.size, version: page.version + 1, fileUpdatedAt: now, movedFrom: wrong.id,
      oldFiles: [{ version: page.version, key: page.fileKey, replacedAt: now }, ...(page.oldFiles || [])]
    });
  }
  await moveWork(item, page);
  return wrong;
}

async function restore30(item, html) {
  const page = await db.find('htmlPages', item.page30);
  if (page) return page.published === false ? db.update('htmlPages', page.id, { published: true }) : page;
  return withTemp(`${item.page30}.html`, async (tmp) => {
    fs.writeFileSync(tmp, html);
    const name = `HSK360_HSK1_Bai${item.no}_BaiTapTuongTac`;
    const { key } = await storage.saveHtmlPage(item.page30, tmp, `${name}.html`);
    return db.insert('htmlPages', {
      id: item.page30, lessonId: item.lesson30, title: name, order: 1, published: true, version: 1,
      fileKey: key, originalName: `${name}.html`, size: html.length, fileUpdatedAt: new Date().toISOString()
    });
  });
}

async function swap(item, download) {
  if (!(await db.find('lessons', item.lesson30)) || !(await db.find('lessons', item.lesson20))) return false;
  const html = await download(item);
  const wrong = await toBook20(item);
  await restore30(item, html);
  if (wrong) await dropWrong(item);
  const { autoCoverLater } = require('./lessonCover');
  autoCoverLater(item.lesson30);
  autoCoverLater(item.lesson20);
  return true;
}

async function swapHsk1Files(download = (item) => require('./lessonFiles').download({ url: `${FILES}/hsk1-bai${item.no}.html.gz`, sha256: item.sha256 })) {
  if (storage.mode !== 'local') return;
  // Lần chạy đầu (28/12) chép bài 5-9 thành 2 bản: bỏ bản thừa trước để có chỗ.
  for (const item of ITEMS) await dropWrong(item).catch((e) => console.error('[migrate] hsk1-swap dọn bản thừa lỗi:', e.message));
  for (const item of ITEMS) {
    const key = `hsk1-swap-bai${item.no}`;
    try {
      if ((await db.findWhere('migrations', (m) => m.key === key))[0]) continue;
      if (!(await swap(item, download))) continue;
      await db.insert('migrations', { key, ranAt: new Date().toISOString() });
      console.log(`[migrate] ${key}: xong`);
    } catch (e) {
      console.error(`[migrate] ${key} lỗi:`, e.message);
    }
  }
}

module.exports = { swapHsk1Files, ITEMS };
