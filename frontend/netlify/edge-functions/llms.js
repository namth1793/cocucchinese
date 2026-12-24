/**
 * /llms.txt - bản giới thiệu ngắn bằng chữ thuần cho AI (chuẩn đề xuất ở llmstxt.org).
 * Tự cập nhật từ API như sitemap.js, không cần sửa tay khi thêm khoá / bài viết.
 * Lưu ý: Google nói không cần tệp này cho Tìm kiếm; phần chữ dựng sẵn trong og-meta.js mới là phần chính.
 */
const DEFAULT_API_ORIGIN = 'https://cocucchinese-production.up.railway.app';

function apiOrigin() {
  const v = (globalThis.Netlify?.env?.get('OG_API_ORIGIN') || DEFAULT_API_ORIGIN).trim();
  return v.replace(/\/+$/, '').replace(/\/api$/, '');
}
async function get(path) {
  try {
    const res = await fetch(`${apiOrigin()}/api${path}`, { signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.json() : null;
  } catch (_) {
    return null;
  }
}
const line = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();

export default async (request) => {
  const site = new URL(request.url).origin;
  const [courses, posts] = await Promise.all([get('/courses'), get('/posts')]);
  const item = (name, path, desc) => `- [${line(name)}](${site}${path})${line(desc) ? `: ${line(desc)}` : ''}`;
  const section = (title, rows) => (rows.length ? [`## ${title}`, '', ...rows, ''] : []);

  const text = [
    '# HSK 360',
    '',
    '> Web học tiếng Trung online bằng tiếng Việt: khoá học HSK, HSKK, YCT, phòng thi thử, bài viết kiến thức và gia sư 1 kèm 1.',
    '',
    ...section('Trang chính', [
      item('Khoá học', '/courses', 'Danh sách khoá học tiếng Trung'),
      item('Phòng thi ảo', '/phong-thi', 'Phòng thi thử HSK 1–6 và HSKK 1–6 online'),
      item('Gia sư tiếng Trung', '/gia-su-tieng-trung', 'Gia sư 1 kèm 1 tại Hà Nội và online, có bảng học phí'),
      item('Kiến thức tiếng Trung', '/bai-viet', 'Từ vựng, ngữ pháp, kinh nghiệm học và thi')
    ]),
    ...section('Khoá học', (Array.isArray(courses) ? courses : []).map((c) => item(c.name, `/courses/${encodeURIComponent(c.id)}`, c.description || (c.lessonCount ? `${c.lessonCount} bài` : '')))),
    ...section('Bài viết', (posts?.items || []).map((p) => item(p.title, `/bai-viet/${encodeURIComponent(p.slug)}`, p.description))),
    ...section('Optional', [item('Tài liệu miễn phí', '/tai-lieu'), item('Lịch khai giảng', '/lich-khai-giang')])
  ].join('\n');
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};

export const config = { path: '/llms.txt' };
