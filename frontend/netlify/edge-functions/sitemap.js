/**
 * /sitemap.xml - danh sách trang công khai gửi cho Google (Search Console > Sơ đồ trang web).
 * Tự cập nhật: lấy từ API backend /api/seo/sitemap (khoá học đang hiện, bài học thử miễn phí,
 * bài viết đã đăng). Không cần sửa tay khi thêm khoá / bài.
 */
const DEFAULT_API_ORIGIN = 'https://cocucchinese-production.up.railway.app';

function apiOrigin() {
  const v = (globalThis.Netlify?.env?.get('OG_API_ORIGIN') || DEFAULT_API_ORIGIN).trim();
  return v.replace(/\/+$/, '').replace(/\/api$/, '');
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const day = (d) => (d ? String(d).slice(0, 10) : '');

export default async (request) => {
  const site = new URL(request.url).origin;
  let data = { courses: [], lessons: [], posts: [], docsUpdated: null };
  try {
    const res = await fetch(`${apiOrigin()}/api/seo/sitemap`, { signal: AbortSignal.timeout(5000) });
    if (res.ok) data = await res.json();
  } catch (_) { /* vẫn trả các trang cố định */ }

  const urls = [
    { loc: '/', priority: '1.0', changefreq: 'weekly' },
    { loc: '/courses', priority: '0.9', changefreq: 'weekly' },
    { loc: '/tai-lieu', priority: '0.7', changefreq: 'weekly', lastmod: data.docsUpdated },
    { loc: '/bai-viet', priority: '0.7', changefreq: 'weekly' },
    { loc: '/phong-thi', priority: '0.8', changefreq: 'weekly' },
    ...['hsk', 'hskk'].flatMap((r) => [1, 2, 3, 4, 5, 6].map((n) => ({ loc: `/phong-thi/cap/${r}-${n}`, priority: '0.7', changefreq: 'weekly' }))),
    { loc: '/gia-su-tieng-trung', priority: '0.9', changefreq: 'weekly' },
    { loc: '/lop-hoc-online', priority: '0.6', changefreq: 'weekly' },
    { loc: '/chinh-sach-bao-mat', priority: '0.2', changefreq: 'yearly' },
    { loc: '/dieu-khoan-su-dung', priority: '0.2', changefreq: 'yearly' },
    ...(data.courses || []).map((c) => ({ loc: `/courses/${c.id}`, priority: '0.8', changefreq: 'weekly', lastmod: c.updatedAt })),
    ...((data.grammar || []).length ? [{ loc: '/ngu-phap', priority: '0.8', changefreq: 'weekly' }] : []),
    ...(data.grammar || []).map((g) => ({ loc: `/ngu-phap/${encodeURIComponent(g.slug)}`, priority: '0.8', changefreq: 'weekly', lastmod: g.updatedAt })),
    ...(data.categories || []).map((c) => ({ loc: `/bai-viet/chuyen-muc/${encodeURIComponent(c.slug)}`, priority: '0.6', changefreq: 'weekly' })),
    ...(data.posts || []).map((p) => ({ loc: `/bai-viet/${encodeURIComponent(p.slug)}`, priority: '0.7', changefreq: 'monthly', lastmod: p.updatedAt })),
    ...(data.lessons || []).map((l) => ({ loc: `/lessons/${l.id}`, priority: '0.5', changefreq: 'monthly', lastmod: l.updatedAt }))
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(site + u.loc)}</loc>${u.lastmod ? `<lastmod>${day(u.lastmod)}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};

export const config = { path: '/sitemap.xml' };
