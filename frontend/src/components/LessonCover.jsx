import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { COVER_ACCEPT, uploadCover } from '../utils/coverUpload';

/** Cạnh dài tối đa của ảnh bìa bài học: đủ nét cho ảnh chia sẻ link, vẫn nhẹ khi 1 khoá có nhiều bài. */
export const LESSON_COVER_EDGE = 1200;

/** Có bài nào trong danh sách đã có ảnh riêng không - chưa có thì danh sách giữ nguyên như cũ (không hiện ảnh). */
export const hasLessonCovers = (lessons) => lessons.some((l) => l.coverUrl);

/** Ảnh nhỏ của bài trong danh sách; bài chưa có ảnh riêng thì dùng ảnh bìa khoá. */
export function LessonThumb({ lesson, courseCover }) {
  const url = lesson.coverUrl || courseCover;
  return (
    <span className="lesson-thumb">
      {url && <img src={assetUrl(url)} alt="" loading="lazy" />}
    </span>
  );
}

/** Ô ảnh bìa trong bảng "Quản lý bài học": bấm vào là chọn ảnh, lưu ngay. */
export function LessonCoverCell({ lesson }) {
  const [coverUrl, setCoverUrl] = useState(lesson.coverUrl || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      setCoverUrl((await uploadCover(`/lessons/${lesson.id}/cover`, file, LESSON_COVER_EDGE)).coverUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lesson-cover-cell">
      <label className={`lesson-thumb lesson-thumb-pick ${busy ? 'disabled' : ''}`} title={coverUrl ? 'Bấm để đổi ảnh bìa' : 'Bấm để thêm ảnh bìa'}>
        {coverUrl ? <img src={assetUrl(coverUrl)} alt={`Ảnh bìa ${lesson.title}`} loading="lazy" /> : <ImagePlus size={20} />}
        <span>{busy ? 'Đang tải...' : coverUrl ? 'Đổi ảnh' : 'Thêm ảnh'}</span>
        <input type="file" accept={COVER_ACCEPT} onChange={pick} disabled={busy} aria-label={`Ảnh bìa ${lesson.title}`} />
      </label>
      {error && <small className="lesson-cover-error">{error}</small>}
    </div>
  );
}
