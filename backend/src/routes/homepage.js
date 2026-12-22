const express = require('express');
const db = require('../db');
const storage = require('../storage');
const { requireAuth, requireRole, requirePerm } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

/**
 * Nội dung trang chủ công khai (admin sửa ở /admin/homepage), lưu 1 bản ghi `settings` id "homepage".
 * Các danh sách tin tức/video/giảng viên/cảm nhận mặc định rỗng - mục nào rỗng thì trang chủ ẩn mục đó,
 * để không bao giờ hiện nội dung giả.
 */
const DEFAULTS = {
  contact: {
    hotline: '', email: '', address: '', hours: '',
    facebook: '', youtube: '', tiktok: '', zalo: ''
  },
  // Màu giao diện trang công khai: 'red' (theo logo, mặc định), 'blue' (xanh dương + đỏ) hoặc 'green'.
  theme: 'red',
  topbar: { slogan: 'HSK 360 – học tiếng Trung bài bản theo chuẩn HSK / YCT' },
  hero: {
    title1: 'Khoá học tiếng Trung chuẩn HSK 3.0',
    title2: 'với hệ sinh thái AI',
    subtitle: 'Tiếng Trung cơ bản đến nâng cao',
    promo: 'Học bài bản theo từng cấp độ: bài học tương tác, phòng thi ảo, AI chấm nói & viết, hồ sơ học tập cá nhân.',
    tagline: 'Bám sát giáo trình chuẩn HSK / YCT',
    imageUrl: ''
  },
  activity: { caption: 'Học tiếng Trung mỗi ngày cùng HSK 360', imageUrl: '' },
  quickLinks: [
    { label: 'Khoá học đang mở', url: '/courses' },
    { label: 'Đăng ký tư vấn', url: '#dang-ky' },
    { label: 'Đăng nhập vào học', url: '/login' }
  ],
  why: {
    title: 'Tại sao nên chọn HSK 360',
    items: [
      'Bám sát giáo trình chuẩn HSK / YCT, chia bài rõ ràng theo cấp độ',
      'Đủ kỹ năng trong một bài: từ vựng, ngữ pháp, hội thoại, nghe, đọc, viết',
      'Ôn tập bằng flashcard và trò chơi tạo tự động từ chính bài học',
      'Tự động đưa phần làm sai vào hàng đợi ôn tập riêng',
      'Theo dõi tiến độ, học trên điện thoại và máy tính'
    ],
    brandName: 'HSK 360',
    brandTagline: 'Học tiếng Trung HSK / YCT trực tuyến',
    buttonLabel: 'Xem khoá học',
    buttonUrl: '/courses'
  },
  courses: {
    title: 'Khoá học và lộ trình học tập',
    desc: 'Từ chưa biết gì đến tự tin giao tiếp và thi đỗ HSK – mỗi cấp độ là một khoá học riêng, học đúng lộ trình.'
  },
  // Khối "Khoá học dành cho bạn nếu…" (kiểu trang bán khoá): mỗi dòng 1 vấn đề người học hay gặp.
  fitFor: {
    title: 'Khoá học dành cho bạn nếu…',
    items: [
      'Bạn mới bắt đầu, chưa biết gì hoặc đã học nhưng bị mất gốc',
      'Bạn cần chứng chỉ HSK / HSKK để du học, xin học bổng hoặc đi làm',
      'Bạn bận rộn, muốn tự học online theo lộ trình rõ ràng trên điện thoại',
      'Bạn muốn có giáo viên đồng hành, được giải đáp khi gặp khó'
    ]
  },
  // Khối "Học online ở HSK 360 có gì" - chỉ ghi tính năng web đang có thật.
  features: [
    { title: 'Bài học tương tác', desc: 'Mỗi bài là một trang học sinh động: nghe phát âm, xem ví dụ, làm bài ngay trên điện thoại hoặc máy tính.' },
    { title: 'Học thử miễn phí', desc: 'Nhiều khoá mở miễn phí toàn bộ, khoá đang bán cho học thử các bài đầu. Bấm là học, không cần đăng ký hay đăng nhập.' },
    { title: 'Đề thi thử HSK', desc: 'Làm đề thi thử ngay trên web để biết mình đang ở đâu trước kỳ thi thật.' },
    { title: 'Lớp học online', desc: 'Học trực tuyến cùng giáo viên theo lịch khai giảng của trung tâm.' },
    { title: 'Lộ trình theo cấp HSK', desc: 'Mỗi cấp độ là một khoá riêng, các bài nối tiếp nhau từ dễ đến khó, có nút sang bài trước và bài tiếp.' },
    { title: 'Thanh toán VietQR', desc: 'Quét mã chuyển khoản có sẵn số tiền và nội dung, trung tâm xác nhận và mở khoá cho bạn.' }
  ],
  // Con số tin cậy: để trống thì trang chủ ẩn khối này (không hiện số giả).
  trust: [],
  faq: [
    { q: 'Tôi chưa biết gì về tiếng Trung thì nên học khoá nào?', a: 'Bạn nên bắt đầu từ HSK 1. Nếu chưa chắc trình độ của mình, hãy để lại thông tin ở form đăng ký tư vấn, trung tâm sẽ gọi lại để tư vấn lộ trình phù hợp.' },
    { q: 'Tôi có được học thử trước khi đăng ký không?', a: 'Có, và không cần đăng ký hay đăng nhập. Nhiều khoá học miễn phí toàn bộ, khoá đang bán cho học thử các bài đầu. Bạn bấm "Học thử" ở thẻ khoá học là vào học ngay.' },
    { q: 'Đăng ký và thanh toán như thế nào?', a: 'Bạn bấm "Đăng ký" ở khoá muốn học, điền thông tin rồi quét mã VietQR để chuyển khoản. Trung tâm xác nhận xong sẽ mở khoá học cho tài khoản của bạn.' },
    { q: 'Tôi không có email thì có học được không?', a: 'Được. Các bài đang mở miễn phí học được ngay, không cần tài khoản. Muốn có tài khoản để lưu điểm mà không dùng email, bạn nhắn Zalo cho trung tâm để được tạo tài khoản bằng số điện thoại.' },
    { q: 'Tôi học trên điện thoại được không?', a: 'Được. Web chạy trên điện thoại, máy tính bảng và máy tính, bạn chỉ cần đăng nhập là học tiếp được bài đang dở.' },
    { q: 'Học xong có được làm đề thi thử không?', a: 'Có. Trên web có đề thi thử HSK để bạn luyện trước kỳ thi thật và xem lại kết quả.' }
  ],
  news: [],
  videos: [],
  teachers: [],
  testimonials: [],
  // Lịch khai giảng: lớp nào đã qua ngày khai giảng thì tự ẩn khỏi trang công khai.
  schedule: [],
  // Lịch khai giảng tự sinh: mỗi lớp nhập 1 lần lịch lặp hằng tháng; đợt nào lùi/huỷ thì sửa riêng ở classChanges.
  classPlans: [],
  classChanges: [],
  // Hộp quà ưu đãi: hiện khi khách mở tài liệu / bài viết (có nút tắt) + nút hộp quà nổi để mở lại.
  promo: {
    enabled: 'yes',
    badge: 'Ưu đãi',
    images: [{ url: '/promo/combo-hsk123-uu-dai-1-trieu.jpg' }, { url: '/promo/combo-hsk123-giam-2500k.jpg' }],
    buttonLabel: 'Đăng ký ngay',
    link: '/#khoa-hoc'
  },
  consult: {
    eyebrow: 'Đăng ký nhận tư vấn miễn phí',
    title: 'Học tiếng Trung',
    highlight: 'Online mọi lúc, mọi nơi',
    desc: 'Để lại thông tin, HSK 360 sẽ liên hệ tư vấn lộ trình và khoá học phù hợp với mục tiêu của bạn.',
    imageUrl: ''
  },
  // SEO trang chủ: tiêu đề + mô tả hiện trên Google (trống thì tự tạo từ banner).
  seo: { title: '', description: '' },
  // Mã Google: đo lượt xem (Google Analytics 4, dạng G-XXXXXXX) + xác minh chủ web với Google Search Console.
  tracking: { gaId: '', googleVerification: '' },
  footer: {
    about: 'HSK 360 – nền tảng học tiếng Trung trực tuyến theo chuẩn HSK / YCT, đồng hành cùng bạn từ cơ bản đến nâng cao.'
  }
};

const T = (max = 200) => ({ t: 'text', max });
const U = { t: 'url' };
const obj = (f) => ({ t: 'obj', f });
const list = (max, item) => ({ t: 'list', max, item });

const SCHEMA = obj({
  contact: obj({
    hotline: T(30), email: T(120), address: T(250), hours: T(120),
    facebook: U, youtube: U, tiktok: U, zalo: U
  }),
  theme: T(10),
  topbar: obj({ slogan: T(150) }),
  hero: obj({ title1: T(40), title2: T(40), subtitle: T(80), promo: T(220), tagline: T(100), imageUrl: U }),
  activity: obj({ caption: T(120), imageUrl: U }),
  quickLinks: list(3, obj({ label: T(40), url: U })),
  why: obj({
    title: T(80), items: { t: 'strings', max: 8, len: 150 },
    brandName: T(40), brandTagline: T(100), buttonLabel: T(40), buttonUrl: U
  }),
  courses: obj({ title: T(100), desc: T(300) }),
  fitFor: obj({ title: T(100), items: { t: 'strings', max: 6, len: 200 } }),
  features: list(8, obj({ title: T(80), desc: T(250) })),
  trust: list(4, obj({ value: T(20), label: T(80) })),
  faq: list(15, obj({ q: T(200), a: T(1000) })),
  news: list(12, obj({ title: T(200), date: T(20), excerpt: T(400), imageUrl: U, link: U })),
  videos: list(12, obj({ youtubeUrl: U, title: T(200), desc: T(300) })),
  teachers: list(12, obj({
    name: T(80), title: T(100), imageUrl: U, workplace: T(300), degree: T(150),
    major: T(150), school: T(150), experience: T(60)
  })),
  testimonials: list(24, obj({
    name: T(80), avatarUrl: U, content: T(800), achievement: T(200), course: T(120), link: U
  })),
  schedule: list(30, obj({
    course: T(120), courseId: T(60), startDate: T(10), time: T(120), mode: T(40), seats: T(60), note: T(200)
  })),
  classPlans: list(40, obj({
    group: T(20), courseId: T(60), course: T(120), code: T(20), monthDays: T(40), days: T(20),
    hours: T(30), sessions: T(10), mode: T(40), seats: T(60), note: T(200), paused: T(5)
  })),
  promo: obj({ enabled: T(5), badge: T(20), images: list(4, obj({ url: U })), buttonLabel: T(40), link: U }),
  classChanges: list(200, obj({ key: T(160), action: T(10), date: T(10), seats: T(60), note: T(200) })),
  consult: obj({ eyebrow: T(100), title: T(60), highlight: T(80), desc: T(400), imageUrl: U }),
  seo: obj({ title: T(80), description: T(200) }),
  tracking: obj({ gaId: T(40), googleVerification: T(400) }),
  footer: obj({ about: T(400) })
});

// Chỉ nhận link http(s), đường dẫn nội bộ "/..." hoặc neo "#..." - chặn javascript:, data:...
const URL_RE = /^(https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*|#[\w-]*)$/i;

function clean(schema, input, fallback) {
  switch (schema.t) {
    case 'text':
      return typeof input === 'string' ? input.trim().slice(0, schema.max) : fallback;
    case 'url':
      if (typeof input !== 'string') return fallback;
      return URL_RE.test(input.trim()) && input.length <= 500 ? input.trim() : '';
    case 'strings':
      if (!Array.isArray(input)) return fallback;
      return input.filter((s) => typeof s === 'string' && s.trim())
        .slice(0, schema.max).map((s) => s.trim().slice(0, schema.len));
    case 'list':
      if (!Array.isArray(input)) return fallback;
      return input.filter((x) => x && typeof x === 'object').slice(0, schema.max)
        .map((x) => clean(schema.item, x, {}));
    case 'obj': {
      const src = input && typeof input === 'object' ? input : {};
      const base = fallback && typeof fallback === 'object' ? fallback : {};
      const out = {};
      Object.entries(schema.f).forEach(([k, s]) => {
        const v = clean(s, src[k], base[k] ?? (s.t === 'list' || s.t === 'strings' ? [] : ''));
        out[k] = v;
      });
      return out;
    }
    default:
      return fallback;
  }
}

// Câu banner cũ (mặc định trước 21/12/2026) chưa ai sửa -> đổi sang câu mới. Nếu admin đã tự gõ câu khác thì giữ nguyên.
const OLD_HERO = {
  title1: 'Học là nhớ,',
  title2: 'nói là hay.',
  promo: 'Học mọi lúc, mọi nơi, trên mọi thiết bị – theo đúng lộ trình giáo trình chuẩn HSK / YCT.'
};
function upgradeOldHero(value) {
  const h = value.hero || {};
  if (h.title1 === OLD_HERO.title1 && h.title2 === OLD_HERO.title2) {
    value.hero = { ...h, title1: DEFAULTS.hero.title1, title2: DEFAULTS.hero.title2 };
    if (h.promo === OLD_HERO.promo) value.hero.promo = DEFAULTS.hero.promo;
  }
  // Câu "học thử 6 bài / 5 bài" cũ chưa ai sửa -> câu mới (khoá chưa khoá học miễn phí toàn bộ).
  const OLD_TRIAL = { '6 bài đầu khoá HSK, 5 bài đầu các khoá khác mở sẵn. Bấm là học, không cần đăng ký hay đăng nhập.': DEFAULTS.features[1].desc };
  const OLD_TRIAL_A = 'Có, và không cần đăng ký hay đăng nhập. Khoá HSK cho học thử 6 bài đầu, các khoá khác 5 bài đầu. Bạn bấm "Học thử" ở thẻ khoá học là vào học ngay.';
  if (Array.isArray(value.features)) value.features = value.features.map((f) => (f && OLD_TRIAL[f.desc] ? { ...f, desc: OLD_TRIAL[f.desc] } : f));
  if (Array.isArray(value.faq)) value.faq = value.faq.map((f) => (f && f.a === OLD_TRIAL_A ? { ...f, a: DEFAULTS.faq.find((d) => d.q === f.q)?.a || f.a } : f));
  // Đăng ký nay bắt buộc email: đổi câu trả lời cũ (đăng ký bằng số điện thoại) nếu admin chưa sửa.
  const OLD_NO_EMAIL_A = 'Được. Bạn đăng ký bằng số điện thoại, sau đó nhắn Zalo cho trung tâm để được mở tài liệu và khoá học.';
  if (Array.isArray(value.faq)) value.faq = value.faq.map((f) => (f && f.a === OLD_NO_EMAIL_A ? { ...f, a: DEFAULTS.faq.find((d) => d.q === f.q)?.a || f.a } : f));
  return value;
}

async function load() {
  const doc = await db.find('settings', 'homepage');
  // Ghép với mặc định để trường mới thêm sau này vẫn có giá trị cho bản ghi cũ.
  return upgradeOldHero(clean(SCHEMA, (doc && doc.value) || {}, DEFAULTS));
}

// Công khai: trang chủ + header/footer các trang công khai.
router.get('/', asyncHandler(async (req, res) => {
  res.json(await load());
}));

/**
 * Chuẩn hoá mã Google người quản trị dán vào: nhận cả nguyên thẻ/đoạn mã Google đưa, chỉ giữ phần mã.
 * Sai định dạng -> để trống (không chèn gì lạ vào trang).
 */
function normalizeTracking(t) {
  const ga = (String(t.gaId || '').toUpperCase().match(/G-[A-Z0-9]{4,15}/) || [''])[0];
  const raw = String(t.googleVerification || '');
  const fromTag = raw.match(/content\s*=\s*["']([^"']+)["']/i);
  const v = (fromTag ? fromTag[1] : raw).trim();
  return { gaId: ga, googleVerification: /^[A-Za-z0-9_-]{10,100}$/.test(v) ? v : '' };
}

router.put('/', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const value = clean(SCHEMA, req.body || {}, await load());
  value.tracking = normalizeTracking(value.tracking || {});
  const existing = await db.find('settings', 'homepage');
  if (existing) await db.update('settings', 'homepage', { value });
  else await db.insert('settings', { id: 'homepage', value });
  await db.logActivity(req.user.id, 'update_homepage', {});
  res.json(value);
}));

// Chỉ sửa lịch khai giảng (quản trị phụ được tích "Sửa lịch khai giảng"): mọi phần khác của trang chủ giữ nguyên.
const SCHEDULE_KEYS = ['schedule', 'classPlans', 'classChanges'];
router.put('/schedule', requireAuth, requirePerm('schedule'), asyncHandler(async (req, res) => {
  const current = await load();
  const body = req.body || {};
  const patch = {};
  for (const k of SCHEDULE_KEYS) if (k in body && k in current) patch[k] = body[k];
  const value = clean(SCHEMA, { ...current, ...patch }, current);
  const existing = await db.find('settings', 'homepage');
  if (existing) await db.update('settings', 'homepage', { value });
  else await db.insert('settings', { id: 'homepage', value });
  await db.logActivity(req.user.id, 'update_schedule', { fields: Object.keys(patch) });
  res.json(value);
}));

const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

// Ảnh trang chủ (hero, giảng viên, tin tức...) phải xem được khi chưa đăng nhập nên đi chung đường với ảnh bìa khoá học.
router.post('/image', requireAuth, requireRole('admin'), mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  if (!IMAGE_EXT.test(req.file.originalname || '') || !/^image\//.test(req.file.mimetype || '')) {
    return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  }
  const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
  await db.logActivity(req.user.id, 'homepage_image_upload', {});
  res.status(201).json({ url });
}));

module.exports = router;
module.exports.DEFAULTS = DEFAULTS;
// Bộ làm sạch nội dung admin nhập, dùng chung với routes/tutoring.js.
module.exports.content = { clean, T, obj, list };
