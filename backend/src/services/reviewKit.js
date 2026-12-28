const fs = require('fs');
const path = require('path');
const db = require('../db');
const { replaceFirst } = require('../utils/exposeState');
const { teachOf } = require('./examTeach');

/**
 * Phần thêm cho file "Ôn đề trước khi thi" (khuôn đề HSK 3, HSK 4 của Bắc Nhã Books), chèn lúc gửi đi, file gốc không bị sửa:
 * kết quả có số câu đúng / sai / bỏ qua, nghe riêng từng câu, đáp án và giải thích ngay dưới câu, làm lại câu sai,
 * luyện thêm 5 câu cùng dạng lấy từ các đề khác cùng cấp (utils/reviewExtra.client.js), logo ở góc phải phía trên.
 * Lời giải, từ mới lấy ở data/hsk34Set/teach/<đề phòng thi>.json; đề chưa có file đó thì chỉ có đáp án, lời nghe, phiên âm.
 * EDITS: chỗ gõ nhầm trong file của riêng một đề.
 */
const PAPERS = 10;
// Đề làm theo khuôn cũ (2 đề HSK 1, 1 đề HSK 3), mở được cả ở phòng thi. Câu hỏi, lời giải, tranh, tiếng để sẵn ở data/reviewOld/<paper>.
const OLD_DIR = path.join(__dirname, '..', 'data', 'reviewOld');
const OLD = {
  'c3c4fba9-6ed9-4cb2-9bbe-3efb429d239b': { level: 'hsk-1', paper: 'hsk-1-on-1' },
  'de51c0a8-f959-4e71-b5ed-978457d33bed': { level: 'hsk-1', paper: 'hsk-1-on-2' },
  // Câu 64 thiếu lượng từ: "吃了一（fāng）便面".
  '983a725e-6baa-41c4-bb27-ca973aca5fc0': { level: 'hsk-3', paper: 'hsk-3-on-cu', edits: [['"before":"今天午饭我只吃了一"', '"before":"今天午饭我只吃了一包"']] }
};
const LEVELS = ['hsk-3', 'hsk-4'];
const EDITS = {
  'on-hsk3-de2': [['（　）给图书馆。", py:"Qǐng bǎ zhè běn shū huángěi túshūguǎn."}, blank:"hái"', '（　）给图书馆。", py:"Qǐng bǎ zhè běn shū huán gěi túshūguǎn."}, blank:"huán"']]
};
const idsOf = (level) => Array.from({ length: PAPERS }, (_, i) => `${level}-de-${i + 1}`);
const KITS = Object.fromEntries(LEVELS.flatMap((level) => idsOf(level).map((paper) => {
  const id = `on-${paper.replace(/^hsk-/, 'hsk').replace('de-', 'de')}`;
  return [id, { level, paper, edits: EDITS[id] || [] }];
})));

const LOGO = `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, '..', 'utils', 'reviewLogo.webp')).toString('base64')}`;
const CLIENT = fs.readFileSync(path.join(__dirname, '..', 'utils', 'reviewExtra.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');

// Mọi biến của file nằm kín trong một hàm: mở ra vài tên gọi, và gọi lại phần thêm sau khi file tự vẽ xong.
const START = '\napplyConfigText();\nrenderAll();\n';
const HOOKS = `
var __hx=window.__hskExam={answers:answers,QREG:QREG,NUMS:NUMS,DATA:DATA,CONFIG:CONFIG,isRight:isRight,essayGrade:essayGrade,goTo:goTo,reset:resetExam,
  current:function(){return current},submitted:function(){return submitted},used:function(){return CONFIG.minutes*60-Math.max(0,left)},pause:function(){if(audioEl)audioEl.pause()},
  onAudio:function(f){if(audioEl)audioEl.addEventListener("play",f)}};
showResults=(function(o){return function(a){o(a);if(__hx.onResult)__hx.onResult(a)}})(showResults);
renderPresenter=(function(o){return function(){o();if(__hx.onPresent)__hx.onPresent(false)}})(renderPresenter);
revealPresenterAnswer=(function(o){return function(){o();if(__hx.onPresent)__hx.onPresent(presenterReveal)}})(revealPresenterAnswer);
`;

// Khuôn HSK 1 cũ. Khuôn HSK 3 cũ để biến ở ngoài nên không cần mở (xem oldExam trong reviewExtra.client.js).
const START_HSK1 = '\napplyExamConfig();\nrenderAll();\n';
const HOOKS_HSK1 = `
var __hx=window.__hskExam={answers:answers,QREG:QREG,NUMS:Array.from({length:40},function(_,i){return i+1}),DATA:DATA,
  CONFIG:{sections:["listening","reading"],maxScore:200,passScore:120},key:function(n){return correctLetter(QREG[n])},isRight:function(n){return answers[n]===correctLetter(QREG[n])},
  goTo:goTo,reset:resetExam,current:function(){return current},submitted:function(){return submitted},used:function(){return (EXAM_CONFIG.durationMinutes||40)*60-Math.max(0,left)},
  pause:function(){if(audioEl)audioEl.pause()},onAudio:function(f){if(audioEl)audioEl.addEventListener("play",f)}};
showResults=(function(o){return function(a){o(a);if(__hx.onResult)__hx.onResult(a)}})(showResults);
updatePresentation=(function(o){return function(){o();if(presenting&&__hx.onPresent)__hx.onPresent(presentAnswerShown)}})(updatePresentation);
`;

const slimOptions = (list) => (list || []).map((o) => ({ k: o.key, t: o.text || '', ...(o.imageUrl ? { img: o.imageUrl } : {}) }));
/** Đề phòng thi rút gọn cho phần luyện: dạng bài theo số thứ tự câu, giống nhau ở mọi đề cùng cấp. */
function slimExam(exam) {
  const teach = teachOf(exam) || { sections: {}, questions: {} };
  return {
    id: exam.id,
    title: (exam.title.match(/số \d+/) || [''])[0],
    sections: exam.sections.map((s) => ({
      id: s.id, skill: s.skill, part: s.part || s.title, audio: s.audioUrl || '', passage: s.passage || '',
      study: (teach.sections[s.id] || {}).transcript || s.transcript || '', bank: slimOptions(s.sharedOptions),
      qs: s.questions.map((q, i) => {
        // Nhiều câu hỏi chung một đoạn nghe: câu sau nghe và xem lại cả đoạn, không chỉ mỗi câu hỏi.
        const shared = i > 0 && /^问：/.test(q.transcript || '') ? s.questions[0] : null;
        const lead = (x) => String(x || '').split(/\n(?=问：)/)[0];
        const t = teach.questions[q.id];
        const first = shared && teach.questions[shared.id];
        return {
          id: q.id, type: q.type, prompt: q.prompt, img: q.imageUrl || '', options: slimOptions(q.options), answer: q.answer, sample: q.sampleAnswer || '',
          from: shared ? shared.audioStart : q.audioStart, to: q.audioEnd, script: shared ? `${lead(shared.transcript)}\n${q.transcript}` : q.transcript || '',
          ...(q.minChars ? { long: true } : {}),
          ...(t ? { teach: first && t.transcript ? { ...t, transcript: `${lead(first.transcript)}\n${t.transcript}` } : t } : {})
        };
      })
    }))
  };
}

/** Khuôn đề HSK 3, HSK 4: màn hình 401-1080px (iPhone Pro, Plus, Pro Max, iPad) cột đề nở theo nội dung nên tràn mép phải. */
const FIT = '\n<style>@media(max-width:1080px){.layout:has(>.sheet){grid-template-columns:minmax(0,1fr)}.write-input{min-width:0}}</style>';

const kitOf = (exam) => (exam.reviewOnly && KITS[exam.id]) || OLD[exam.id] || null;
const oldPaper = (paper) => JSON.parse(fs.readFileSync(path.join(OLD_DIR, paper, 'paper.json'), 'utf8'));
/** Tranh, tiếng của đề khuôn cũ. null: không có file đó. */
function oldMedia(paper, file) {
  const known = Object.values(OLD).some((k) => k.paper === paper) && /^[a-z0-9-]+\.(webp|m4a)$/.test(file);
  const at = known && path.join(OLD_DIR, paper, file);
  return at && fs.existsSync(at) ? at : null;
}

/**
 * { stream, tail } cho file có phần thêm, hoặc null.
 * freeExam(id): đề phòng thi mở được cho mọi người; publicUrls: đổi link ảnh, file nghe sang link không cần đăng nhập.
 */
async function reviewKit(exam, stream, { freeExam, publicUrls }) {
  const kit = kitOf(exam);
  if (!kit) return null;
  let paper;
  if (OLD[exam.id]) paper = oldPaper(kit.paper);
  else {
    const source = await freeExam(kit.paper);
    if (!source) return null; // đề phòng thi bị khoá hoặc đã xoá: file chạy như bản gốc
    paper = slimExam(publicUrls(source, source));
  }
  const data = JSON.stringify({ level: kit.level, paper, pool: `/api/mock-exams/${kit.paper}/review-pool`, logo: LOGO }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  let out = stream;
  for (const pair of [...(kit.edits || []), ...(OLD[exam.id] ? [[START_HSK1, `\n${HOOKS_HSK1}${START_HSK1}`]] : [[START, `\n${HOOKS}${START}`]])]) {
    const step = replaceFirst(pair.map((s) => Buffer.from(s)));
    out.on('error', (e) => step.destroy(e));
    out = out.pipe(step);
  }
  out.on('close', () => stream.destroy());
  return { stream: out, tail: `\n<script>window.__hskKit=${data};</script>\n<script>${CLIENT}</script>` };
}

/** Các đề khác cùng cấp để luyện thêm câu cùng dạng. null: không phải đề có phần luyện. */
async function reviewPool(paperId, { freeExam, publicUrls }) {
  const old = Object.values(OLD).find((k) => k.paper === paperId);
  if (old && !LEVELS.includes(old.level)) return Object.values(OLD).filter((k) => k.level === old.level && k !== old).map((k) => oldPaper(k.paper));
  const level = old ? old.level : LEVELS.find((l) => idsOf(l).includes(paperId));
  if (!level) return null;
  const list = await Promise.all(idsOf(level).filter((id) => id !== paperId).map(freeExam));
  return list.filter(Boolean).map((e) => slimExam(publicUrls(e, e)));
}

/** Sửa phiên âm câu 64 đề HSK 3 số 2 trong phòng thi: 还 nghĩa là "trả" đọc huán, đề gốc in nhầm hái. Chạy 1 lần. */
async function fixPinyin() {
  const key = 'hsk-3-de-2-huan-v1';
  if ((await db.findWhere('migrations', (m) => m.key === key))[0]) return;
  const exam = await db.find('mockExams', 'hsk-3-de-2');
  if (exam) {
    const sections = exam.sections.map((s) => ({ ...s, questions: s.questions.map((q) => (q.id === 'q64' ? { ...q, prompt: q.prompt.replace('（ hái ）', '（ huán ）') } : q)) }));
    await db.update('mockExams', exam.id, { sections });
  }
  await db.insert('migrations', { key, ranAt: new Date().toISOString() });
}

module.exports = { reviewKit, reviewPool, FIT, kitOf, slimExam, fixPinyin, oldPaper, oldMedia, KITS, OLD, START };
