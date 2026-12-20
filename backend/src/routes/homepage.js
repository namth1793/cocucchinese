const express = require('express');
const db = require('../db');
const storage = require('../storage');
const { requireAuth, requireRole } = require('../middleware/auth');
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
  topbar: { slogan: 'HSK 360 – học tiếng Trung bài bản theo chuẩn HSK / YCT' },
  hero: {
    title1: 'Học là nhớ,',
    title2: 'nói là hay.',
    subtitle: 'Tiếng Trung cơ bản đến nâng cao',
    promo: 'Học mọi lúc, mọi nơi, trên mọi thiết bị – theo đúng lộ trình giáo trình chuẩn HSK / YCT.',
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
  news: [],
  videos: [],
  teachers: [],
  testimonials: [],
  // Lịch khai giảng: lớp nào đã qua ngày khai giảng thì tự ẩn khỏi trang công khai.
  schedule: [],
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
  topbar: obj({ slogan: T(150) }),
  hero: obj({ title1: T(40), title2: T(40), subtitle: T(80), promo: T(220), tagline: T(100), imageUrl: U }),
  activity: obj({ caption: T(120), imageUrl: U }),
  quickLinks: list(3, obj({ label: T(40), url: U })),
  why: obj({
    title: T(80), items: { t: 'strings', max: 8, len: 150 },
    brandName: T(40), brandTagline: T(100), buttonLabel: T(40), buttonUrl: U
  }),
  courses: obj({ title: T(100), desc: T(300) }),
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

async function load() {
  const doc = await db.find('settings', 'homepage');
  // Ghép với mặc định để trường mới thêm sau này vẫn có giá trị cho bản ghi cũ.
  return clean(SCHEMA, (doc && doc.value) || {}, DEFAULTS);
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
