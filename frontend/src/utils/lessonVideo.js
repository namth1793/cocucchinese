import { youtubeId } from './publicSite';

const BUNNY_HOSTS = ['iframe.mediadelivery.net', 'player.mediadelivery.net'];
const YOUTUBE_HOSTS = ['youtube.com', 'youtu.be', 'youtube-nocookie.com'];

/**
 * Đọc nội dung admin dán vào ô "Video bài giảng": link YouTube, link Bunny Stream, hoặc nguyên mã
 * nhúng <iframe ...> của 2 dịch vụ này.
 * Trả về { provider, url (link gọn để lưu), embedUrl (địa chỉ khung phát) }, hoặc null nếu không nhận ra.
 * Địa chỉ khung phát luôn được dựng lại từ mã video, không dùng thẳng nội dung dán vào.
 * Thêm dịch vụ mới: nhớ thêm tên miền vào frame-src ở netlify.toml.
 */
export function parseLessonVideo(input) {
  let text = String(input || '').trim();
  const src = text.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  if (src) text = src[1].replace(/&amp;/g, '&');
  if (text.startsWith('//')) text = `https:${text}`;
  else if (!/^https?:\/\//i.test(text)) text = `https://${text}`;

  let parsed;
  try { parsed = new URL(text); } catch { return null; }
  const host = parsed.hostname.toLowerCase();

  if (BUNNY_HOSTS.includes(host)) {
    const m = parsed.pathname.match(/^\/(?:embed|play)\/(\d+)\/([0-9a-f-]{36})\/?$/i);
    if (!m) return null;
    const url = `https://${host}/embed/${m[1]}/${m[2]}`;
    return { provider: 'Bunny Stream', url, embedUrl: `${url}?autoplay=false&preload=false` };
  }
  if (YOUTUBE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
    const id = youtubeId(text);
    if (!id) return null;
    return { provider: 'YouTube', url: `https://www.youtube.com/watch?v=${id}`, embedUrl: `https://www.youtube.com/embed/${id}?rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}` };
  }
  return null;
}
