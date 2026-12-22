import { parseLessonVideo } from '../utils/lessonVideo';

/** Video bài giảng (YouTube / Bunny Stream) phát ngay trong trang. Không có video thì không hiện gì. */
export default function LessonVideo({ url, title }) {
  const video = parseLessonVideo(url);
  if (!video) return null;
  return (
    <div className="lesson-video">
      <iframe
        src={video.embedUrl}
        title={title ? `Video bài giảng: ${title}` : 'Video bài giảng'}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
