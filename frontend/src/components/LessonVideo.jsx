import { useEffect, useRef } from 'react';
import { parseLessonVideo } from '../utils/lessonVideo';

/** Khoảng nhảy tối đa giữa 2 lần báo giờ mà vẫn coi là đang xem liền mạch (phát nhanh 2x báo khoảng 2 giây). */
const MAX_STEP = 5;

/**
 * Video bài giảng (Bunny Stream / YouTube) phát trong trang.
 * onWatched(parts): các đoạn vừa phát, mỗi đoạn = 1% thời lượng (0-99). Tua qua thì đoạn bị tua không tính.
 * Nghe giờ phát qua postMessage: YouTube dùng giao thức của IFrame API, Bunny dùng chuẩn player.js.
 * Không nạp script ngoài nên không phải nới CSP script-src.
 */
export default function LessonVideo({ url, title, onWatched }) {
  const ref = useRef(null);
  const report = useRef(onWatched);
  report.current = onWatched;
  const video = parseLessonVideo(url);
  const embedUrl = video?.embedUrl;

  useEffect(() => {
    if (!embedUrl) return undefined;
    const { origin } = new URL(embedUrl);
    const youtube = origin.includes('youtube');
    const say = (msg) => ref.current?.contentWindow?.postMessage(JSON.stringify(msg), origin);
    let connected = false;
    let last = null;
    let duration = 0;

    const tick = (time) => {
      if (typeof time !== 'number' || !(duration > 0)) return;
      if (last !== null && time > last && time - last <= MAX_STEP) {
        const at = (t) => Math.min(99, Math.floor((t / duration) * 100));
        const parts = [];
        for (let i = at(last); i <= at(time); i += 1) parts.push(i);
        report.current?.(parts);
      }
      last = time;
    };

    const onMessage = (e) => {
      if (e.origin !== origin || e.source !== ref.current?.contentWindow) return;
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
      if (!d || typeof d !== 'object') return;
      if (youtube) {
        connected = true;
        if (d.info && typeof d.info === 'object') {
          if (d.info.duration > 0) duration = d.info.duration;
          tick(d.info.currentTime);
        }
      } else if (d.context === 'player.js') {
        if (d.event === 'ready') { connected = true; listen(); }
        if (d.event === 'timeupdate' && d.value) {
          connected = true;
          if (d.value.duration > 0) duration = d.value.duration;
          tick(d.value.seconds);
        }
      }
    };
    const listen = () => say(youtube
      ? { event: 'listening', id: 'hsk360', channel: 'widget' }
      : { context: 'player.js', version: '0.0.11', method: 'addEventListener', value: 'timeupdate', listener: 'hsk360' });

    window.addEventListener('message', onMessage);
    // Khung phát có thể sẵn sàng trước hoặc sau trang: chào lại tới khi nó trả lời.
    const timer = setInterval(() => { if (connected) clearInterval(timer); else listen(); }, 1000);
    return () => { clearInterval(timer); window.removeEventListener('message', onMessage); };
  }, [embedUrl]);

  if (!video) return null;
  return (
    <div className="lesson-video">
      <iframe
        ref={ref}
        src={embedUrl}
        title={title ? `Video bài giảng: ${title}` : 'Video bài giảng'}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
