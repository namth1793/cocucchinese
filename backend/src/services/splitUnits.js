/**
 * Easy Steps 1 và 2: mỗi mục trên web đang gộp cả Unit (3 bài). Tách thành từng bài riêng, đặt lại tên có dấu.
 * - Bài đầu mỗi Unit dùng lại bài học cũ, nên link cũ không hỏng. File HTML giữ nguyên id: bài làm dở, điểm và
 *   link /lessons/:id/html/:pageId đã gửi học sinh vẫn dùng được.
 * - Tiến độ (theo bài học) được chia theo file: file nào sang bài mới thì phần đã học của file đó đi theo.
 * Chạy 1 lần. Dở dang giữa chừng thì lần khởi động sau làm tiếp, không tạo trùng.
 * Tên và mô tả cũ được chép vào bản ghi migrations để khôi phục khi cần.
 */
const db = require('../db');
const access = require('../utils/access');
const { lessonText, pageTitle } = require('../data/easyStepsKit');
const { hash } = require('./lessonSeoWriter');

const REVIEW = {
  id: '6fcc3f75-b526-45dc-b819-325149f0c484', order: 16, title: 'Ôn tập Unit 1: Quốc gia, môn học, gọi điện thoại',
  description: 'Ôn tập Easy Steps to Chinese 2 Unit 1: từ vựng, bài khoá, nghe và viết chữ Hán của bài 1, 2, 3 về quốc gia, môn học và gọi điện thoại, làm xong biết điểm.',
  pages: {
    '291a5334-82d7-4b85-bba3-3619e8ee9f0a': 'Easy Steps 2: Ôn tập Unit 1 (bản 1)',
    '7a744232-d0e4-487a-bebb-336f18403ae7': 'Easy Steps 2: Ôn tập Unit 1 (bản 2, thêm ví dụ)'
  }
};
const TESTS = {
  '35abf90b-1804-4f2f-b245-53e4c79404f8': 'Kiểm tra Unit 1 (bài 1, 2, 3)',
  '617f3b77-9136-4412-9479-c2eeb0aed03c': 'Kiểm tra Unit 2 (bài 4, 5, 6)',
  '976e6950-c96d-42af-9f49-d0e59b86b513': 'Kiểm tra Unit 3 (bài 7, 8, 9)',
  '2a45a974-4a90-4222-b16e-4b5d629de9bb': 'Kiểm tra Unit 4 (bài 10, 11, 12)',
  '6f2fae6d-e227-4a4b-8b5b-95948d25664b': 'Kiểm tra Unit 5 (bài 13, 14, 15)'
};
// Số bài cũ trên web -> số bài mới (khoá có giáo viên lưu "lớp bắt đầu từ bài thứ mấy").
const START = { 1: { 1: 1, 2: 4, 3: 7, 4: 10, 5: 13 }, 2: { 1: 1, 2: 1, 3: 4, 4: 7, 5: 10, 6: 13 } };

/** Chữ do máy viết: tự ghi dấu để sau này đổi tên bài thì máy viết lại được, chữ admin gõ thì không bị đè. */
const withSeo = (t) => ({ ...t, autoSeo: { title: t.title, description: hash(t.description), content: hash(t.content) } });

/** Chuyển phần đã học của 1 file từ tiến độ bài cũ sang bài mới. */
async function moveProgress(pageId, fromId, toId) {
  for (const old of await db.findWhere('progress', (p) => p.lessonId === fromId)) {
    const pages = old.modules?.html?.pages || {};
    const seconds = old.pageSeconds || {};
    if (!pages[pageId] && !seconds[pageId]) continue;
    const target = await db.getOrCreateProgress(old.userId, toId);
    const mine = target.modules?.html?.pages || {};
    await db.update('progress', target.id, {
      ...(pages[pageId] && !mine[pageId] ? { modules: { ...target.modules, html: { pages: { ...mine, [pageId]: pages[pageId] } } } } : {}),
      ...(seconds[pageId] ? { pageSeconds: { ...target.pageSeconds, [pageId]: Math.max(seconds[pageId], target.pageSeconds?.[pageId] || 0) } } : {}),
      ...(old.doneAt && !target.doneAt ? { doneAt: old.doneAt } : {})
    });
    // Ghi xong bên mới mới bỏ ở bên cũ: tắt máy giữa chừng cũng không mất.
    const now = await db.find('progress', old.id);
    const { [pageId]: _p, ...restPages } = now.modules?.html?.pages || {};
    const { [pageId]: _s, ...restSeconds } = now.pageSeconds || {};
    await db.update('progress', old.id, {
      ...(now.modules?.html ? { modules: { ...now.modules, html: { ...now.modules.html, pages: restPages } } } : {}),
      ...(now.pageSeconds ? { pageSeconds: restSeconds } : {})
    });
  }
}

/** Kết quả đã lưu: trỏ sang bài mới và hiện tên mới, điểm giữ nguyên. */
async function moveResults(page, lesson, title) {
  for (const r of await db.findWhere('testResults', (x) => x.source === 'html' && x.testId === page.id)) {
    await db.update('testResults', r.id, { lessonId: lesson.id, title: `${lesson.title} · ${title}` });
  }
}

/** Lớp có giáo viên: giữ đúng tổng số buổi và đúng bài lớp bắt đầu học. */
async function moveClasses(book, no, level) {
  if (level.lessonSessions) {
    const next = { ...level.lessonSessions };
    for (let i = 0; i < 15; i += 3) {
      const unit = book.lessons.slice(i, i + 3);
      const total = next[unit[0].id];
      if (!Number.isInteger(total) || unit.slice(1).some((l) => l.id in next)) continue;
      const base = Math.floor(total / 3);
      unit.forEach((l, k) => { next[l.id] = base + (k < total % 3 ? 1 : 0); });
    }
    await db.update('levels', level.id, { lessonSessions: next });
  }
  for (const link of await db.findWhere('classRoadmaps', (c) => c.courseId === level.id)) {
    const to = START[no][link.startLesson || 1];
    if (link.unitsSplit || !to) continue;
    await db.update('classRoadmaps', link.id, { startLesson: to, unitsSplit: true });
  }
}

async function splitBook(book, no, backup) {
  const level = await db.find('levels', book.courseId);
  if (!level) return 0;
  const units = book.lessons.filter((l) => l.n % 3 === 1);
  let done = 0;
  for (const l of book.lessons) {
    const page = await db.find('htmlPages', l.page);
    const unitId = units[Math.floor((l.n - 1) / 3)].id;
    // Admin đã xoá hoặc tự chuyển file đi chỗ khác thì để yên.
    if (!page || ![unitId, l.id].includes(page.lessonId)) continue;
    const text = withSeo(lessonText(book, l));
    const old = await db.find('lessons', l.id);
    if (old) {
      if (old.title !== text.title) backup.push({ id: old.id, title: old.title, order: old.order, description: old.description, content: old.content });
      await db.update('lessons', l.id, { ...text, order: l.n });
    } else {
      await db.insert('lessons', { id: l.id, levelId: level.id, order: l.n, published: true, ...text });
    }
    const title = pageTitle(book, l);
    // File sang bài mới trước, tiến độ theo sau: bài mới không lúc nào trống.
    await db.update('htmlPages', page.id, { lessonId: l.id, title, order: 1 });
    if (l.id !== unitId) await moveProgress(page.id, unitId, l.id);
    await moveResults(page, { id: l.id, title: text.title }, title);
    done += 1;
  }
  await moveClasses(book, no, level);
  return done;
}

async function renameReview(backup) {
  const old = await db.find('lessons', REVIEW.id);
  if (!old) return;
  if (old.title !== REVIEW.title) backup.push({ id: old.id, title: old.title, order: old.order, description: old.description, content: old.content });
  await db.update('lessons', old.id, { ...withSeo({ title: REVIEW.title, description: REVIEW.description, content: REVIEW.description }), order: REVIEW.order });
  for (const [id, title] of Object.entries(REVIEW.pages)) {
    const page = await db.find('htmlPages', id);
    if (!page || page.lessonId !== old.id) continue;
    await db.update('htmlPages', id, { title });
    await moveResults(page, { id: old.id, title: REVIEW.title }, title);
  }
}

async function renameTests(backup) {
  let order = 0;
  for (const [id, title] of Object.entries(TESTS)) {
    order += 1;
    const test = await db.find('courseTests', id);
    if (!test) continue;
    if (test.title !== title) backup.push({ test: id, title: test.title, order: test.order });
    await db.update('courseTests', id, { title, order });
  }
}

async function splitEasySteps() {
  const key = 'easy-steps-split-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const backup = [];
  const counts = [];
  // Quyển 2: mục ôn tập Unit 1 đang đứng đầu, đưa xuống cuối trước khi xếp bài.
  await renameReview(backup);
  for (const no of [1, 2]) counts.push(await splitBook(require(`../data/easySteps${no}`), no, backup));
  await renameTests(backup);
  access.invalidateFreeLessons();
  await db.insert('migrations', { key, ranAt: new Date().toISOString(), backup });
  console.log(`[migrate] ${key}: Easy Steps 1 có ${counts[0]} bài riêng, Easy Steps 2 có ${counts[1]} bài riêng`);
}

/**
 * Đặt tên khoá đúng tên sách và tên bài theo cụm từ người Việt hay tìm trên Google (data/easySteps1.js, 2). Chạy 1 lần.
 * Chỉ đổi chữ: id bài, file, tiến độ và điểm của học viên không đụng tới.
 */
async function renameEasySteps() {
  const key = 'easy-steps-rename-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const { fields } = require('../routes/posts');
  const { posts } = require('../data/easyStepsKit');
  const backup = [];
  for (const no of [1, 2]) {
    const book = require(`../data/easySteps${no}`);
    const level = await db.find('levels', book.courseId);
    if (!level) continue;
    backup.push({ id: level.id, name: level.name, code: level.code });
    await db.update('levels', level.id, { name: book.name, code: book.short });
    for (const l of book.lessons) {
      const lesson = await db.find('lessons', l.id);
      if (!lesson) continue;
      const { title } = lessonText(book, l);
      backup.push({ id: l.id, title: lesson.title });
      await db.update('lessons', l.id, { title, ...(lesson.autoSeo ? { autoSeo: { ...lesson.autoSeo, title } } : {}) });
      const page = await db.find('htmlPages', l.page);
      if (!page || page.lessonId !== l.id) continue;
      await db.update('htmlPages', page.id, { title: pageTitle(book, l) });
      await moveResults(page, { id: l.id, title }, pageTitle(book, l));
    }
    // Bài viết vừa đăng ở lần tách bài: chỉ thay tên bài, lấy lại nội dung dựng từ cùng dữ liệu.
    for (const p of posts(book)) {
      const post = (await db.findWhere('posts', (x) => x.slug === p.slug))[0];
      if (post) await db.update('posts', post.id, { title: p.title, seoTitle: p.seoTitle, coverAlt: p.coverAlt, content: fields({ content: p.content }).content });
    }
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString(), backup });
  console.log(`[migrate] ${key}: xong`);
}

/** Vẽ lại ảnh bìa theo tên bài mới (ảnh admin tự tải lên được giữ). Chạy nền sau khi máy chủ mở cổng, 1 lần. */
async function redrawSplitCovers() {
  const key = 'easy-steps-split-covers-v2';
  const ran = await db.findWhere('migrations', (m) => m.key === key || m.key === 'easy-steps-split-v1');
  if (!ran.length || ran.some((m) => m.key === key)) return;
  const covers = require('./lessonCover');
  await covers.loadKit();
  for (const { id } of [...[1, 2].flatMap((no) => require(`../data/easySteps${no}`).lessons), REVIEW]) {
    await covers.autoCover(id).catch((e) => console.error(`[migrate] ${key}: bài ${id} lỗi:`, e.message));
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

module.exports = { splitEasySteps, renameEasySteps, redrawSplitCovers };
