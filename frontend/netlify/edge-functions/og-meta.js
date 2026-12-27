/**
 * SEO cho trang SPA: chèn <title>, mô tả, canonical, Open Graph (Zalo/Facebook) và dữ liệu cấu trúc
 * JSON-LD (Google) RIÊNG cho từng trang công khai, vào index.html trước khi trả về.
 *
 * Vì sao cần: trang là React SPA, index.html chỉ có 1 tiêu đề chung. Bot xem trước link (Zalo, Facebook...)
 * không chạy JavaScript; Google có chạy nhưng chậm và không chắc - thẻ nằm sẵn trong HTML là chắc nhất.
 *
 * Trang được xử lý: / · /gia-su-tieng-trung · /courses · /courses/:id · /lessons/:id... · /phong-thi · /phong-thi/:id · /tai-lieu · /bai-viet · /bai-viet/:slug · /bai-viet/chuyen-muc/:slug
 * Cách làm: lấy index.html (context.next()), hỏi API backend, thay khối giữa <!--og:start--> và <!--og:end-->.
 * API lỗi / chậm quá 1,5 giây -> trả nguyên index.html, trang vẫn chạy bình thường.
 *
 * Biến môi trường (Netlify, tuỳ chọn): OG_API_ORIGIN - địa chỉ backend (mặc định Railway của HSK 360).
 */

const DEFAULT_API_ORIGIN = 'https://cocucchinese-production.up.railway.app';
const SITE_NAME = 'HSK 360';
const TIMEOUT_MS = 1500;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MISSING_TTL_MS = 30 * 1000; // bài vừa đăng không bị báo "không tìm thấy" thêm 5 phút
const cache = new Map();

const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => {
  const t = String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
};

function apiOrigin() {
  const v = (globalThis.Netlify?.env?.get('OG_API_ORIGIN') || DEFAULT_API_ORIGIN).trim();
  return v.replace(/\/+$/, '').replace(/\/api$/, '');
}

// API trả 404 (khoá học / bài viết / chuyên mục không còn) -> trả trang 404 thật cho Google, tránh "trang trùng lặp".
const MISSING = { missing: true };
const notFound = (site, path) => ({
  notFound: true, noindex: true, title: `Không tìm thấy trang | ${SITE_NAME}`, ogTitle: SITE_NAME,
  description: 'Trang bạn tìm không còn hoặc đã đổi địa chỉ.', image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website', jsonld: []
});

async function getJson(url) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < (hit.data === MISSING ? MISSING_TTL_MS : CACHE_TTL_MS)) return hit.data;
  let data = null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { accept: 'application/json' } });
    if (res.ok) data = await res.json();
    else if (res.status === 404) data = MISSING;
    else return null;
  } catch (_) {
    return null;
  }
  if (cache.size > 500) cache.clear();
  cache.set(url, { at: Date.now(), data });
  return data;
}

/** Ảnh: URL đầy đủ (R2) hoặc /uploads/... trên backend. Không có -> ảnh chia sẻ mặc định. */
function absoluteImage(url, site, api) {
  if (!url) return `${site}/og-default.jpg`;
  if (/^https?:\/\//i.test(url)) return url;
  return `${url.startsWith('/uploads/') ? api : site}${url.startsWith('/') ? '' : '/'}${url}`;
}

const crumbs = (site, items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site}${path}` }))
});

/** Trung tâm (Organization) - thông tin liên hệ admin nhập ở "Trang web & liên hệ"; trống thì bỏ qua. */
function organization(site, home) {
  const c = (home && home.contact) || {};
  const org = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_NAME,
    url: `${site}/`,
    logo: `${site}/logo.png`
  };
  if (c.hotline) org.telephone = c.hotline;
  if (c.email) org.email = c.email;
  if (c.address) org.address = { '@type': 'PostalAddress', streetAddress: c.address, addressCountry: 'VN' };
  const same = [c.facebook, c.youtube, c.tiktok].filter(Boolean);
  if (same.length) org.sameAs = same;
  return org;
}

/**
 * Chữ dựng sẵn trong trang cho máy đọc không chạy JavaScript (ChatGPT, Perplexity, Claude...).
 * Chỉ đưa đúng nội dung người xem cũng thấy; React vẽ lại toàn bộ #root ngay khi chạy.
 */
const ssrPage = (crumbItems, inner) => {
  const nav = crumbItems.map(([name, path]) => `<a href="${escapeHtml(path)}">${escapeHtml(name)}</a>`).join(' / ');
  return `<main class="site-wrap free-docs kb">${nav ? `<nav class="free-docs-crumb">${nav}</nav>` : ''}${inner}</main>`;
};
const linkList = (items) => (items.length
  ? `<ul>${items.map(([name, path, desc]) => `<li><a href="${escapeHtml(path)}">${escapeHtml(name)}</a>${desc ? `: ${escapeHtml(clip(desc, 200))}` : ''}</li>`).join('')}</ul>` : '');
const postLinks = (items) => linkList((items || []).map((p) => [p.title, `/bai-viet/${encodeURIComponent(p.slug)}`, p.description]));
const courseLinks = (items) => linkList((Array.isArray(items) ? items : []).map((c) => [c.name, `/courses/${encodeURIComponent(c.id)}`, c.description || (c.lessonCount ? `${c.lessonCount} bài` : '')]));

async function buildMeta(pathname, site, api) {
  const home = await getJson(`${api}/api/homepage`);
  const path = pathname.replace(/\/+$/, '') || '/';

  // ---------- Trang chủ ----------
  if (path === '/') {
    const seo = (home && home.seo) || {};
    const hero = (home && home.hero) || {};
    const courses = await getJson(`${api}/api/courses`);
    const e = escapeHtml;
    return {
      body: hero.title1 ? ssrPage([], [
        `<h1>${e(hero.title1)} ${e(hero.title2)}</h1><p>${e(hero.promo)}</p>`,
        Array.isArray(courses) && courses.length ? `<h2>${e(home.courses?.title || 'Khoá học')}</h2>${courseLinks(courses)}` : '',
        (home.faq || []).map((x) => `<h3>${e(x.q)}</h3><p>${e(x.a)}</p>`).join('')
      ].join('')) : '',
      title: seo.title || `${SITE_NAME} - Học tiếng Trung HSK, YCT online từ cơ bản đến nâng cao`,
      ogTitle: seo.title || `${SITE_NAME} - Học tiếng Trung HSK, YCT online`,
      description: clip(seo.description || hero.promo || 'Học tiếng Trung online theo giáo trình chuẩn HSK, YCT: từ vựng, ngữ pháp, luyện nghe nói, đề thi thử. Học thử miễn phí, học mọi lúc mọi nơi.', 200),
      image: absoluteImage(hero.imageUrl, site, api), url: `${site}/`, type: 'website',
      verify: /^[A-Za-z0-9_-]{10,100}$/.test((home && home.tracking && home.tracking.googleVerification) || '') ? home.tracking.googleVerification : '',
      jsonld: [organization(site, home), { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${site}/` }]
    };
  }

  // ---------- Danh sách khoá học ----------
  if (path === '/courses') {
    const courses = await getJson(`${api}/api/courses`);
    return {
      body: Array.isArray(courses) && courses.length ? ssrPage([['Trang chủ', '/']], `<h1>Các khoá học tiếng Trung</h1>${courseLinks(courses)}`) : '',
      title: `Khoá học tiếng Trung HSK, YCT, giao tiếp online | ${SITE_NAME}`,
      ogTitle: `Các khoá học tiếng Trung - ${SITE_NAME}`,
      description: 'Lộ trình học tiếng Trung từ HSK 1 đến HSK 6, YCT cho trẻ em, HSKK và giao tiếp. Học thử miễn phí các bài đầu, đăng ký là học ngay.',
      image: `${site}/og-default.jpg`, url: `${site}/courses`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Khoá học', '/courses']])]
    };
  }

  // ---------- Phòng thi ảo: tổng + từng phòng HSK 1–6, HSKK 1–6 ----------
  if (path === '/phong-thi' || /^\/phong-thi\/cap\/hskk?-[1-6]$/.test(path)) {
    const m = path.match(/(hskk?)-([1-6])$/);
    if (!m) {
      return {
        title: `Phòng thi ảo HSK, HSKK online – Thi thử như thi thật | ${SITE_NAME}`,
        ogTitle: `Phòng thi ảo HSK 1–6, HSKK 1–6 - ${SITE_NAME}`,
        description: 'Thi thử HSK 1–6 và HSKK 1–6 online như phòng thi thật: kiểm tra tai nghe, micro, có đồng hồ, chấm điểm ngay, xem đáp án. Miễn phí.',
        image: `${site}/og-default.jpg`, url: `${site}/phong-thi`, type: 'website',
        jsonld: [crumbs(site, [['Trang chủ', '/'], ['Phòng thi ảo', '/phong-thi']])]
      };
    }
    const label = `${m[1].toUpperCase()} ${m[2]}`;
    const speak = m[1] === 'hskk';
    return {
      title: `Đề thi thử ${label} online có đáp án – Phòng thi ảo | ${SITE_NAME}`,
      ogTitle: `Phòng thi ${label} - ${SITE_NAME}`,
      description: speak
        ? `Luyện thi nói ${label} online: nghe và nhắc lại, nhìn tranh nói, trả lời câu hỏi; ghi âm, nghe lại, giáo viên / AI chấm điểm.`
        : `Đề thi thử ${label} online như thi thật: có đồng hồ, chấm điểm từng kỹ năng nghe, đọc, viết và xem đáp án chi tiết. Miễn phí.`,
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Phòng thi ảo', '/phong-thi'], [`Phòng thi ${label}`, path]])]
    };
  }

  // ---------- Ôn đề trước khi thi, từng cấp ----------
  const prep = path.match(/^\/phong-thi\/on\/(hskk?)-([1-6])$/);
  if (prep) {
    const label = `${prep[1].toUpperCase()} ${prep[2]}`;
    return {
      title: `Ôn đề ${label} trước khi thi | ${SITE_NAME}`, ogTitle: `Ôn đề ${label} trước khi thi - ${SITE_NAME}`,
      description: `Ôn ${label} trước khi vào phòng thi ảo: bài hướng dẫn, ngữ pháp và luyện từng câu theo đề, xem đáp án ngay.`,
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Phòng thi ảo', '/phong-thi'], [`Ôn đề ${label}`, path]])]
    };
  }

  // ---------- 1 đề thi: link gửi học viên hiện đúng tên đề + phòng thi ----------
  const examId = path.match(/^\/phong-thi\/([0-9a-f-]{36})$/i)?.[1];
  if (examId) {
    const d = await getJson(`${api}/api/mock-exams/${examId}`);
    if (!d || !d.title) return null; // đề đang ẩn: admin vẫn mở xem được, nên giữ thẻ chung thay vì báo 404
    const speak = d.room === 'hskk';
    const label = d.hskLabel || (speak ? 'HSKK' : 'HSK');
    const name = `${d.title} – Phòng thi ảo ${label}`;
    const url = `${site}/phong-thi/${examId}`;
    const time = d.durationMinutes ? `, thời gian ${d.durationMinutes} phút` : '';
    const level = /^hskk?-[1-6]$/.test(d.examLevel || '') ? [[`Phòng thi ${label}`, `/phong-thi/cap/${d.examLevel}`]] : [];
    return {
      title: `${name} | ${SITE_NAME}`, ogTitle: name,
      description: clip(d.description || (speak
        ? `Làm đề ${d.title} trong phòng thi nói ${label} online${time}. Bấm vào link để bắt đầu.`
        : `Làm đề ${d.title} trong phòng thi ảo ${label} online${time}. Bấm vào link để bắt đầu.`), 200),
      image: `${site}/og-default.jpg`, url, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Phòng thi ảo', '/phong-thi'], ...level, [d.title, `/phong-thi/${examId}`]])]
    };
  }

  // ---------- Gia sư tiếng Trung (bảng học phí + câu hỏi dựng sẵn cho Google) ----------
  if (path === '/gia-su-tieng-trung') {
    const data = await getJson(`${api}/api/tutoring`);
    const c = (data && data.content) || {};
    const rows = c.pricing?.rows || [];
    const faq = c.faq || [];
    const url = `${site}${path}`;
    const e = escapeHtml;
    const description = 'Tìm gia sư tiếng Trung 1 kèm 1 tại nhà ở Hà Nội hoặc online: luyện thi HSK, giao tiếp, trẻ em. Xem bảng học phí sinh viên, giáo viên và đăng ký miễn phí.';
    const jsonld = [
      {
        '@context': 'https://schema.org', '@type': 'Service', name: 'Gia sư tiếng Trung', serviceType: 'Gia sư tiếng Trung 1 kèm 1', url, description,
        provider: { '@type': 'EducationalOrganization', name: SITE_NAME, url: `${site}/` },
        areaServed: [{ '@type': 'City', name: 'Hà Nội' }, { '@type': 'Country', name: 'Việt Nam' }]
      },
      crumbs(site, [['Trang chủ', '/'], ['Gia sư tiếng Trung', path]])
    ];
    if (faq.length) {
      jsonld.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }))
      });
    }
    return {
      title: `Gia sư tiếng Trung tại Hà Nội và online 1 kèm 1 | ${SITE_NAME}`,
      ogTitle: `Gia sư tiếng Trung tại Hà Nội và online - ${SITE_NAME}`,
      description, image: `${site}/og-default.jpg`, url, type: 'website', jsonld,
      body: c.hero ? [
        `<main class="ssr-lesson"><h1>${e(c.hero.title)} ${e(c.hero.highlight)}</h1><p>${e(c.hero.desc)}</p>`,
        rows.length ? `<h2>${e(c.pricing.title)}</h2><table><tr><th>Lớp học</th><th>Sinh viên</th><th>Giáo viên</th></tr>${rows.map((r) => `<tr><td>${e(r.label)}</td><td>${e(r.student || 'Liên hệ')}</td><td>${e(r.teacher || 'Liên hệ')}</td></tr>`).join('')}</table>` : '',
        faq.map((x) => `<h3>${e(x.q)}</h3><p>${e(x.a)}</p>`).join(''),
        '</main>'
      ].join('') : ''
    };
  }

  // ---------- Tài liệu miễn phí ----------
  if (path === '/tai-lieu') {
    return {
      title: `Tài liệu học tiếng Trung miễn phí: giáo trình, đề thi HSK | ${SITE_NAME}`,
      ogTitle: `Tài liệu học tiếng Trung miễn phí - ${SITE_NAME}`,
      description: 'Tải miễn phí giáo trình, sách bài tập, đề ôn thi HSK / YCT do trung tâm chọn lọc. Không cần đăng ký.',
      image: `${site}/og-default.jpg`, url: `${site}/tai-lieu`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Tài liệu miễn phí', '/tai-lieu']])]
    };
  }

  // ---------- Chính sách bảo mật / Điều khoản ----------
  if (path === '/chinh-sach-bao-mat' || path === '/dieu-khoan-su-dung') {
    const privacy = path === '/chinh-sach-bao-mat';
    const name = privacy ? 'Chính sách bảo mật' : 'Điều khoản sử dụng';
    return {
      title: `${name} | ${SITE_NAME}`, ogTitle: `${name} - ${SITE_NAME}`,
      description: privacy
        ? 'HSK 360 thu thập thông tin gì, dùng để làm gì, lưu ở đâu và quyền của bạn với dữ liệu cá nhân khi học tiếng Trung online.'
        : 'Điều khoản sử dụng website học tiếng Trung HSK 360: tài khoản, học thử, học phí, bản quyền nội dung và lớp học online.',
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], [name, path]])]
    };
  }

  // ---------- Lớp học online ----------
  if (path === '/lop-hoc-online') {
    return {
      title: `Phòng học tiếng Trung online qua Google Meet | ${SITE_NAME}`,
      ogTitle: `Phòng học online - ${SITE_NAME}`,
      description: 'Học tiếng Trung trực tiếp với giáo viên HSK 360 qua Google Meet, có bảng trắng dùng chung để cô và trò cùng luyện viết chữ Hán.',
      image: `${site}/og-default.jpg`, url: `${site}/lop-hoc-online`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Lớp học online', '/lop-hoc-online']])]
    };
  }

  // ---------- Kho kiến thức (danh sách bài viết) ----------
  if (path === '/bai-viet') {
    const posts = await getJson(`${api}/api/posts`);
    return {
      body: posts?.items?.length ? ssrPage([['Trang chủ', '/']], `<h1>Kiến thức học tiếng Trung</h1>${postLinks(posts.items)}`) : '',
      title: `Kiến thức học tiếng Trung, kinh nghiệm thi HSK | ${SITE_NAME}`,
      ogTitle: `Kho kiến thức tiếng Trung - ${SITE_NAME}`,
      description: 'Bài viết về từ vựng, ngữ pháp, kinh nghiệm tự học và luyện thi HSK, YCT, HSKK do giáo viên HSK 360 biên soạn.',
      image: `${site}/og-default.jpg`, url: `${site}/bai-viet`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Kiến thức', '/bai-viet']])]
    };
  }

  // ---------- 1 chuyên mục bài viết ----------
  let m = path.match(/^\/bai-viet\/chuyen-muc\/([^/]+)$/);
  if (m) {
    const slug = decodeURIComponent(m[1]);
    const c = await getJson(`${api}/api/posts/categories/${encodeURIComponent(slug)}`);
    if (c === MISSING) return notFound(site, path);
    if (!c || !c.name) return null;
    const url = `${site}/bai-viet/chuyen-muc/${encodeURIComponent(slug)}`;
    return {
      body: ssrPage([['Trang chủ', '/'], ['Kiến thức', '/bai-viet']], `<h1>${escapeHtml(c.name)}</h1>${c.description ? `<p>${escapeHtml(c.description)}</p>` : ''}${postLinks(c.items)}`),
      title: `${c.name} - Kiến thức tiếng Trung | ${SITE_NAME}`,
      ogTitle: `${c.name} - ${SITE_NAME}`,
      description: clip(c.description || `${c.items?.length || 0} bài viết chuyên mục ${c.name}: ${(c.items || []).slice(0, 4).map((p) => p.title).join('; ')}`, 200),
      image: absoluteImage(c.imageUrl, site, api), url, type: 'website',
      jsonld: [
        {
          '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.name, url,
          mainEntity: { '@type': 'ItemList', itemListElement: (c.items || []).slice(0, 50).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site}/bai-viet/${encodeURIComponent(p.slug)}`, name: p.title })) }
        },
        crumbs(site, [['Trang chủ', '/'], ['Kiến thức', '/bai-viet'], [c.name, `/bai-viet/chuyen-muc/${encodeURIComponent(slug)}`]])
      ]
    };
  }

  // ---------- 1 bài viết ----------
  m = path.match(/^\/bai-viet\/([^/]+)$/);
  if (m) {
    const slug = decodeURIComponent(m[1]);
    const p = await getJson(`${api}/api/posts/by-slug/${encodeURIComponent(slug)}`);
    if (p === MISSING) return notFound(site, path);
    if (!p || !p.title) return null;
    const url = `${site}/bai-viet/${encodeURIComponent(slug)}`;
    const image = absoluteImage(p.coverUrl, site, api);
    const description = clip(p.description || p.content, 200);
    return {
      title: `${p.seoTitle || p.title} | ${SITE_NAME}`,
      ogTitle: p.seoTitle || p.title,
      description, image, url, type: 'article',
      // p.content đã được backend lọc sạch (sanitize-html) khi lưu, trang thật cũng chèn đúng đoạn này.
      body: ssrPage([['Trang chủ', '/'], ['Kiến thức', '/bai-viet'], ...(p.categoryInfo ? [[p.categoryInfo.name, `/bai-viet/chuyen-muc/${encodeURIComponent(p.categoryInfo.slug)}`]] : [])], [
        `<article><h1 class="post-h1">${escapeHtml(p.title)}</h1><div class="post-content">${p.content || ''}</div></article>`,
        p.related?.length ? `<aside><h2>Xem thêm</h2>${linkList(p.related.map((x) => [x.title, `/bai-viet/${encodeURIComponent(x.slug)}`]))}</aside>` : ''
      ].join('')),
      extra: [
        p.publishedAt && `<meta property="article:published_time" content="${escapeHtml(p.publishedAt)}" />`,
        p.updatedAt && `<meta property="article:modified_time" content="${escapeHtml(p.updatedAt)}" />`
      ].filter(Boolean),
      jsonld: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: clip(p.title, 110),
          description,
          image: [image],
          datePublished: p.publishedAt || undefined,
          dateModified: p.updatedAt || p.publishedAt || undefined,
          author: { '@type': 'Person', name: p.author || SITE_NAME },
          publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${site}/logo.png` } },
          mainEntityOfPage: url
        },
        crumbs(site, [['Trang chủ', '/'], ['Kiến thức', '/bai-viet'], [p.title, `/bai-viet/${encodeURIComponent(slug)}`]])
      ]
    };
  }

  // ---------- 1 bài học ----------
  m = path.match(/^\/lessons\/([^/]+)/);
  if (m) {
    // Link thẳng vào file bài học: hỏi theo file, vì file có thể đã chuyển sang bài khác.
    const pageId = path.match(/\/html\/([^/]+)/)?.[1];
    const d = await getJson(`${api}/api/lessons/${encodeURIComponent(decodeURIComponent(m[1]))}/meta${pageId ? `?page=${encodeURIComponent(decodeURIComponent(pageId))}` : ''}`);
    if (d === MISSING) return notFound(site, path);
    if (!d || !d.title) return null;
    const id = d.id || decodeURIComponent(m[1]);
    const parts = [d.courseName];
    if (d.wordCount) parts.push(`${d.wordCount} từ vựng`);
    if (d.grammarCount) parts.push(`${d.grammarCount} điểm ngữ pháp`);
    // Mô tả đã viết đủ dài thì dùng nguyên câu. Mô tả chỉ vài chữ ("Quốc tịch") thì lấy đoạn tóm tắt mở đầu
    // phần giới thiệu; không có nữa mới ghép tên khoá, số từ.
    const own = String(d.description || '').trim();
    const intro = String(d.content || '').trim().split(/\n{2,}/)[0].trim();
    const desc = own.length >= 80 ? own
      : intro.length >= 80 ? intro
        : `${own && own !== d.title ? `${own}. ` : ''}${d.title}${d.total && !/^bài\s*\d/i.test(d.title) ? `, bài ${d.position}/${d.total}` : ''} trong khoá ${parts.filter(Boolean).join(' · ') || SITE_NAME}. Học tiếng Trung online cùng ${SITE_NAME}, xem các bài trước và bài tiếp theo của khoá.`;
    // Google cắt tiêu đề quá dài: bỏ tên web trước, giữ tên bài và tên khoá.
    const nameTag = `${d.title}${d.courseName ? ` | ${d.courseName}` : ''}`;
    const titleTag = `${nameTag}${d.courseName ? ' –' : ' |'} ${SITE_NAME}`;
    // Bài trước / bài tiếp: thẻ <link rel> trong <head> + liên kết <a href> thật trong trang để Google
    // đi lần lượt qua các bài (và hiểu chúng thuộc cùng khoá) mà không cần chạy JavaScript.
    const lessonUrl = (l) => `/lessons/${encodeURIComponent(l.id)}`;
    const e = escapeHtml;
    const extra = [];
    if (d.prev) extra.push(`<link rel="prev" href="${e(site + lessonUrl(d.prev))}" />`);
    if (d.next) extra.push(`<link rel="next" href="${e(site + lessonUrl(d.next))}" />`);
    const body = [
      `<main class="ssr-lesson"><h1>${e(d.title)}</h1>`,
      d.description && !String(d.content || '').startsWith(d.description) ? `<p>${e(d.description)}</p>` : '',
      String(d.content || '').split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)
        .map((x) => `<p>${e(x).replace(/\n/g, '<br>')}</p>`).join(''),
      ...(d.articles || []).map((a) => `<p>Đọc thêm: <a href="/bai-viet/${e(encodeURIComponent(a.slug))}">${e(a.title)}</a></p>`),
      '<nav aria-label="Chuyển bài">',
      d.prev ? `<a href="${e(lessonUrl(d.prev))}" rel="prev">← Bài trước: ${e(d.prev.title)}</a> ` : '',
      `<a href="${d.grammarSlug ? `/ngu-phap/${e(encodeURIComponent(d.grammarSlug))}` : `/courses/${e(encodeURIComponent(d.courseId))}`}">${e(d.courseName || 'Khoá học')}${d.total ? ` · Bài ${d.position}/${d.total}` : ''}</a>`,
      d.next ? ` <a href="${e(lessonUrl(d.next))}" rel="next">Bài tiếp theo: ${e(d.next.title)} →</a>` : '',
      '</nav></main>'
    ].join('');
    return {
      extra,
      // Trang làm bài (/lessons/:id/html/:pageId) chỉ cần thẻ xem trước link, không dựng sẵn chữ giới thiệu.
      body: /\/html\//.test(path) ? '' : body,
      title: titleTag.length > 65 ? nameTag : titleTag,
      ogTitle: d.courseName ? `${d.title} (${d.courseName})` : d.title,
      description: clip(desc, 200),
      image: absoluteImage(d.coverUrl, site, api),
      url: `${site}/lessons/${encodeURIComponent(id)}`,
      type: 'article',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ...(d.grammarSlug ? [['Ngữ pháp theo HSK', '/ngu-phap'], [d.courseName, `/ngu-phap/${d.grammarSlug}`]] : [['Khoá học', '/courses'], [d.courseName || 'Khoá học', `/courses/${d.courseId}`]]), [d.title, `/lessons/${encodeURIComponent(id)}`]])]
    };
  }

  // ---------- Ngữ pháp theo HSK: danh sách thư mục và từng thư mục ----------
  m = path.match(/^\/ngu-phap(?:\/([^/]+))?$/);
  if (m) {
    const d = await getJson(`${api}/api/courses/grammar`);
    if (!d || d === MISSING) return null;
    const folders = (d.folders || []).filter((f) => f.lessons.length);
    const f = m[1] ? folders.find((x) => x.slug === decodeURIComponent(m[1])) : null;
    if (m[1] && !f) return notFound(site, path);
    const e = escapeHtml;
    const url = `${site}${path}`;
    const crumb = [['Trang chủ', '/'], ['Ngữ pháp theo HSK', '/ngu-phap']];
    const names = f ? f.lessons.slice(0, 4).map((l) => l.title.split(':')[0]).join(', ') : '';
    const title = f ? `${f.name} tiếng Trung: danh sách điểm ngữ pháp | ${SITE_NAME}` : `Ngữ pháp tiếng Trung theo cấp độ HSK 1–6 | ${SITE_NAME}`;
    return {
      title, ogTitle: title,
      description: clip(f ? `${f.name} gồm ${f.lessons.length} bài, có cấu trúc và ví dụ: ${names}.`
        : 'Ngữ pháp tiếng Trung chia theo từng cấp HSK, mỗi điểm ngữ pháp một bài có cấu trúc, ví dụ và bài tập, xếp theo thứ tự nên học.', 200),
      image: `${site}/og-default.jpg`, url, type: 'website', noindex: !folders.length,
      jsonld: [crumbs(site, f ? [...crumb, [f.name, path]] : crumb)],
      body: f
        ? `<main><h1>${e(f.name)}</h1><ol>${f.lessons.map((l) => `<li><a href="/lessons/${e(encodeURIComponent(l.id))}">${e(l.title)}</a>${l.grammar?.formula ? ` ${e(l.grammar.formula)}` : ''}</li>`).join('')}</ol></main>`
        : `<main><h1>Ngữ pháp tiếng Trung theo HSK</h1><ul>${folders.map((x) => `<li><a href="/ngu-phap/${e(encodeURIComponent(x.slug))}">${e(x.name)}</a></li>`).join('')}</ul></main>`
    };
  }

  // ---------- Bài kiểm tra của khoá ----------
  m = path.match(/^\/tests\/([^/]+)$/);
  if (m) {
    const id = decodeURIComponent(m[1]);
    const d = await getJson(`${api}/api/course-tests/${encodeURIComponent(id)}/meta`);
    if (!d || !d.title) return null;
    // Tên lấy từ tên file ("KiemTra_HSK1_Bai1-5_De1") -> bỏ gạch dưới cho dễ đọc.
    const name = `${d.title.replace(/_+/g, ' ').trim()}${d.courseName ? ` (${d.courseName})` : ''}`;
    return {
      title: `${name} | ${SITE_NAME}`, ogTitle: name, noindex: true,
      description: `Bài kiểm tra tiếng Trung online${d.courseName ? ` khoá ${d.courseName}` : ''}: làm bài trực tiếp trên web, nộp bài là biết điểm.`,
      image: absoluteImage(d.coverUrl, site, api), url: `${site}/tests/${encodeURIComponent(id)}`, type: 'website', jsonld: []
    };
  }

  // ---------- Phòng học online của 1 lớp ----------
  m = path.match(/^\/lop-hoc-online\/([^/]+)$/);
  if (m) {
    const id = decodeURIComponent(m[1]);
    const rooms = await getJson(`${api}/api/rooms`);
    const room = Array.isArray(rooms) ? rooms.find((r) => r.id === id) : null;
    if (!room || !room.name) return null;
    return {
      title: `${room.name} - Phòng học online | ${SITE_NAME}`, ogTitle: `${room.name} - Phòng học online`, noindex: true,
      description: 'Vào lớp học tiếng Trung trực tiếp với giáo viên HSK 360. Đăng nhập bằng tài khoản học viên để vào phòng.',
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website', jsonld: []
    };
  }

  // ---------- Trang học phí gửi riêng cho phụ huynh ----------
  if (/^\/hoc-phi\/[^/]+$/.test(path)) {
    return {
      title: `Học phí khoá học | ${SITE_NAME}`, ogTitle: `Học phí khoá học - ${SITE_NAME}`, noindex: true,
      description: 'Thông tin học phí khoá học tiếng Trung tại HSK 360.',
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website', jsonld: []
    };
  }

  // ---------- Lịch khai giảng ----------
  if (path === '/lich-khai-giang') {
    return {
      title: `Lịch khai giảng các lớp tiếng Trung | ${SITE_NAME}`, ogTitle: `Lịch khai giảng lớp tiếng Trung - ${SITE_NAME}`,
      description: 'Xem lịch khai giảng các lớp tiếng Trung sắp mở, giờ học và hình thức học, giữ chỗ trực tiếp trên web.',
      image: `${site}/og-default.jpg`, url: `${site}${path}`, type: 'website',
      jsonld: [crumbs(site, [['Trang chủ', '/'], ['Lịch khai giảng', path]])]
    };
  }

  // ---------- 1 khoá học (/levels/:id là trang danh sách bài của cùng khoá, dành cho học viên) ----------
  m = path.match(/^\/(?:courses|levels)\/([^/]+)$/);
  if (m) {
    const id = decodeURIComponent(m[1]);
    const d = await getJson(`${api}/api/courses/${encodeURIComponent(id)}`);
    if (d === MISSING) return notFound(site, path);
    if (!d || !d.name) return null;
    const url = `${site}/courses/${encodeURIComponent(id)}`;
    const free = Number.isInteger(d.freeExams) ? `Miễn phí ${d.freeExams} đề của mỗi bộ.` : d.openAccess ? 'Học miễn phí toàn bộ.' : d.freeLessons ? `Học thử miễn phí ${d.freeLessons} bài đầu.` : '';
    const description = clip(d.seoDescription || d.description
      || `Khoá học ${d.name} online gồm ${d.lessonCount || 0} bài: từ vựng, ngữ pháp, hội thoại, luyện nghe nói và bài tập có chấm điểm. ${free}`, 200);
    const course = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: d.name,
      description,
      url,
      image: absoluteImage(d.coverUrl, site, api),
      inLanguage: 'vi',
      provider: { '@type': 'EducationalOrganization', name: SITE_NAME, sameAs: `${site}/` },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: d.duration || undefined }
    };
    if (d.price && !d.openAccess) course.offers = { '@type': 'Offer', category: 'Paid', price: d.price, priceCurrency: 'VND', url };
    return {
      title: d.seoTitle || `Khoá học ${d.name} online | ${SITE_NAME}`,
      ogTitle: d.seoTitle || `Khoá học ${d.name} - ${SITE_NAME}`,
      description,
      image: absoluteImage(d.coverUrl, site, api),
      url, type: 'website',
      body: ssrPage([['Trang chủ', '/'], ['Khoá học', '/courses']], [
        `<h1>${escapeHtml(d.name)}</h1><p>${escapeHtml(d.description || description)}</p>`,
        d.roadmap?.length ? `<h2>Các bài học</h2>${linkList(d.roadmap.map((l) => [l.title, `/lessons/${encodeURIComponent(l.id)}`, l.description]))}` : ''
      ].join('')),
      jsonld: [course, crumbs(site, [['Trang chủ', '/'], ['Khoá học', '/courses'], [d.name, `/courses/${encodeURIComponent(id)}`]])]
    };
  }
  return null;
}

/** JSON-LD an toàn trong <script>: không để lọt "</script>". */
const ldScript = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

function renderTags(meta) {
  const e = escapeHtml;
  return [
    `<title>${e(meta.title)}</title>`,
    meta.verify ? `<meta name="google-site-verification" content="${e(meta.verify)}" />` : '',
    meta.noindex ? '<meta name="robots" content="noindex" />' : '',
    `<meta name="description" content="${e(meta.description)}" />`,
    meta.noindex ? '' : `<link rel="canonical" href="${e(meta.url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta property="og:type" content="${e(meta.type)}" />`,
    `<meta property="og:title" content="${e(meta.ogTitle)}" />`,
    `<meta property="og:description" content="${e(meta.description)}" />`,
    `<meta property="og:url" content="${e(meta.url)}" />`,
    `<meta property="og:image" content="${e(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(meta.ogTitle)}" />`,
    `<meta name="twitter:description" content="${e(meta.description)}" />`,
    `<meta name="twitter:image" content="${e(meta.image)}" />`,
    ...(meta.extra || []),
    ...(meta.jsonld || []).map(ldScript)
  ].filter(Boolean).join('\n    ');
}

export default async (request, context) => {
  const response = await context.next();
  const type = response.headers.get('content-type') || '';
  if (request.method !== 'GET' || !type.includes('text/html')) return response;

  const url = new URL(request.url);
  let meta = null;
  try {
    meta = await buildMeta(url.pathname, url.origin, apiOrigin());
  } catch (_) {
    meta = null;
  }
  if (!meta) return response;

  const html = await response.text();
  const block = /<!--og:start-->[\s\S]*?<!--og:end-->/;
  if (!block.test(html)) return new Response(html, response);
  let out = html.replace(block, () => `<!--og:start-->\n    ${renderTags(meta)}\n    <!--og:end-->`);
  // Nội dung chữ dựng sẵn cho máy tìm kiếm; React xoá và vẽ lại toàn bộ #root khi chạy.
  if (meta.body) out = out.replace('<div id="root"></div>', () => `<div id="root">${meta.body}</div>`);

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  return new Response(out, { status: meta.notFound ? 404 : response.status, headers });
};

export const config = {
  path: ['/', '/gia-su-tieng-trung', '/courses', '/courses/*', '/lessons/*', '/levels/*', '/tests/*', '/hoc-phi/*', '/lich-khai-giang', '/tai-lieu', '/phong-thi', '/phong-thi/*', '/ngu-phap', '/ngu-phap/*', '/bai-viet', '/bai-viet/*', '/lop-hoc-online', '/lop-hoc-online/*', '/chinh-sach-bao-mat', '/dieu-khoan-su-dung'],
  onError: 'bypass'
};
