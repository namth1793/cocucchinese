import { Link } from 'react-router-dom';
import { Check, ChevronRight, PlayCircle, Trophy } from 'lucide-react';

/** Cúp của bài: 1 = học xong, 2 = từ 70 điểm, 3 = từ 90 điểm (services/roadmap.js). */
export function Cups({ count = 0 }) {
  return (
    <span className="cups" role="img" aria-label={`${count} trên 3 cúp`}>
      {[1, 2, 3].map((n) => <Trophy key={n} size={15} className={n <= count ? 'on' : ''} />)}
    </span>
  );
}

export function DoneMark({ status, children }) {
  return <span className={`done-mark is-${status}`}>{status === 'done' ? <Check size={17} strokeWidth={3} /> : children}</span>;
}

/** Bài chưa xong còn thiếu gì, nói bằng lời. */
export function missingText(state) {
  if (!state || state.done) return '';
  const left = state.parts.filter((p) => !p.done && !p.optional);
  const texts = left.map((p) => {
    if (p.kind === 'video') return p.watched ? `xem tiếp video (đã xem ${p.watched}%)` : 'xem video bài giảng';
    if (p.testsDone) return `làm tiếp bài kiểm tra (xong ${p.testsDone}/${p.testTotal} phần)`;
    return left.filter((x) => x.kind === 'html').length > 1 ? `làm bài kiểm tra "${p.title}"` : 'làm bài kiểm tra';
  });
  return `Còn thiếu: ${texts.slice(0, 2).join(', ')}${texts.length > 2 ? ` và ${texts.length - 2} phần nữa` : ''}`;
}

/** Cột trạng thái ở cuối dòng bài học. */
export function LessonStatus({ state }) {
  if (!state) return null;
  if (state.done) return <span className="lesson-status is-done"><span><Check size={14} strokeWidth={3} /> Đã xong</span><Cups count={state.cups} /></span>;
  return <span className={`lesson-status is-${state.status}`}>{state.status === 'doing' ? 'Đang học' : 'Chưa học'}</span>;
}

/** Nút vào video bài giảng. step: ghi "Bước 1". */
export function VideoRow({ lessonId, watched, step }) {
  return (
    <div className="module-list" style={{ marginTop: 18, marginBottom: 9 }}>
      <Link to={`/lessons/${lessonId}/bai-giang`} className="module-row module-row-cta">
        <span className="module-row-icon"><PlayCircle size={22} /></span>
        <span className="module-row-body">
          <span className="module-row-label">{step ? 'Bước 1: Xem video bài giảng' : 'Xem video bài giảng'}</span>
          {watched > 0 && <span className="module-row-sub">Đã xem {watched}%</span>}
        </span>
        <ChevronRight size={22} className="module-row-chevron" />
      </Link>
    </div>
  );
}

/** Danh sách bài của khoá kèm trạng thái: dùng ở trang Lộ trình, ngăn "Danh sách bài học", bảng của quản trị. */
export function RoadmapList({ lessons, currentId, readOnly = false }) {
  return (
    <ol className="roadmap-list">
      {lessons.map((l, i) => {
        const inner = (
          <>
            <DoneMark status={l.status}>{i + 1}</DoneMark>
            <span className="roadmap-body">
              <span className="roadmap-title">{l.title}</span>
              {l.status === 'doing' && <span className="roadmap-missing">{missingText(l)}</span>}
              {l.done && l.percent !== null && <span className="roadmap-score">Điểm {l.percent}/100</span>}
            </span>
            {l.done && <Cups count={l.cups} />}
          </>
        );
        return (
          <li key={l.id}>
            {readOnly
              ? <div className="roadmap-row">{inner}</div>
              : <Link to={`/lessons/${l.id}`} className={`roadmap-row ${l.id === currentId ? 'is-current' : ''}`} aria-current={l.id === currentId ? 'page' : undefined}>{inner}</Link>}
          </li>
        );
      })}
    </ol>
  );
}
