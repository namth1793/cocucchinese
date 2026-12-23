import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, MapPin, MessageCircle, Trophy, Users } from 'lucide-react';
import api from '../api/client';
import { assetUrl } from '../utils/assetUrl';
import SocialIcon from './SocialIcon';

/* Các khối dùng chung cho trang công khai (nội dung do admin nhập ở "Trang web & liên hệ"):
 *  - ScheduleBlock: lịch khai giảng (lớp đã qua ngày tự ẩn)
 *  - TestimonialCards: cảm nhận học viên
 *  - NextLessonBar: "Bài trước / Bài tiếp theo" ở cuối bài học */

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Lớp sắp khai giảng (chưa qua ngày), sắp theo ngày gần nhất; courseId -> chỉ lớp của khoá đó. */
export function upcomingClasses(schedule, courseId) {
  const today = todayStr();
  return (schedule || [])
    .filter((x) => x && (x.course || x.courseId) && (!x.startDate || x.startDate >= today))
    .filter((x) => !courseId || x.courseId === courseId)
    .sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'));
}

/** Cảm nhận khớp khoá học (ô "Khoá đã học" chứa tên hoặc mã khoá, VD "HSK 3" / "HSK3"). */
export function reviewsForCourse(list, course) {
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const keys = [course?.name, course?.code].map(norm).filter(Boolean);
  return (list || []).filter((t) => t.content && keys.some((k) => norm(t.course).includes(k)));
}

/** Link liên hệ đăng ký nhanh: Zalo > gọi điện > form tư vấn trang chủ. */
export function contactHref(contact) {
  if (contact?.zalo) return contact.zalo;
  const digits = String(contact?.hotline || '').replace(/\D/g, '');
  if (digits.length >= 9) return `https://zalo.me/${digits.replace(/^84(?=\d{9}$)/, '0')}`;
  return '/#dang-ky';
}

function daysLeft(date) {
  if (!date) return null;
  const ms = new Date(`${date}T00:00:00`) - new Date(`${todayStr()}T00:00:00`);
  return Math.round(ms / 86400000);
}

export function ScheduleBlock({ items, contact, onRegister }) {
  if (!items.length) return null;
  const href = contactHref(contact);
  return (
    <div className="sched-list">
      {items.map((c, i) => {
        const d = c.startDate ? new Date(`${c.startDate}T00:00:00`) : null;
        const left = daysLeft(c.startDate);
        return (
          <article key={`${c.course}-${c.startDate}-${i}`} className="sched-card">
            <div className="sched-date">
              {d ? (
                <>
                  <span className="sched-day">{String(d.getDate()).padStart(2, '0')}</span>
                  <span className="sched-month">Tháng {d.getMonth() + 1}</span>
                  <span className="sched-year">{d.getFullYear()}</span>
                </>
              ) : <span className="sched-month">Sắp khai giảng</span>}
            </div>
            <div className="sched-body">
              <h3 className="sched-title">
                {c.courseId ? <Link to={`/courses/${c.courseId}`}>{c.course}</Link> : c.course}
              </h3>
              <div className="sched-meta">
                {c.time && <span><Clock size={14} /> {c.time}</span>}
                {c.mode && <span><MapPin size={14} /> {c.mode}</span>}
                {c.seats && <span className="sched-seats"><Users size={14} /> {c.seats}</span>}
                {left !== null && left >= 0 && left <= 14 && (
                  <span className="sched-soon"><CalendarDays size={14} /> {left === 0 ? 'Khai giảng hôm nay' : `Còn ${left} ngày`}</span>
                )}
              </div>
              {c.note && <p className="sched-note">{c.note}</p>}
            </div>
            <div className="sched-cta">
              {onRegister
                ? <button type="button" className="btn-primary btn-sm" onClick={() => onRegister(c)}>Đăng ký lớp này</button>
                : (
                  <a className="btn-primary btn-sm" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                    <MessageCircle size={15} /> Đăng ký lớp này
                  </a>
                )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function TestimonialCards({ items }) {
  if (!items.length) return null;
  return (
    <div className="hp-grid-3">
      {items.map((t, i) => (
        <figure key={i} className="hp-card hp-review">
          <blockquote className="hp-review-quote">{t.content}</blockquote>
          {t.achievement && <p className="hp-review-award"><Trophy size={15} /> <span>{t.achievement}</span></p>}
          <figcaption className="hp-review-head">
            {t.avatarUrl
              ? <img src={assetUrl(t.avatarUrl)} alt="" className="hp-review-avatar" loading="lazy" />
              : <span className="hp-review-avatar hp-review-avatar-empty">{t.name?.[0] || '?'}</span>}
            <span className="hp-review-who">
              <b>{t.name}</b>
              {t.course && <span>{t.course}</span>}
            </span>
            {t.link && (
              <a href={t.link} target="_blank" rel="noopener noreferrer" className="hp-review-fb" aria-label="Xem đánh giá gốc">
                <SocialIcon name="facebook" size={18} />
              </a>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const lessonHref = (l) => (l.htmlOnly ? `/lessons/${l.id}/html` : `/lessons/${l.id}`);

/** Bài trước / bài tiếp của 1 bài học: khoá công khai lấy từ /meta (không cần đăng nhập),
 *  khoá riêng (không bán công khai) thì lấy danh sách bài của khoá bằng quyền của học viên. */
async function loadLessonNav(lessonId) {
  try {
    const { data: m } = await api.get(`/lessons/${lessonId}/meta`);
    return {
      prev: m.prev, next: m.next, index: (m.position || 1) - 1, total: m.total || 0,
      courseName: m.courseName, courseHref: `/courses/${m.courseId}`,
    };
  } catch (e) { /* khoá không công khai: thử cách dưới */ }
  const { data: acc } = await api.get(`/lessons/${lessonId}/access`);
  const { data: lessons } = await api.get('/lessons', { params: { levelId: acc.courseId } });
  const list = lessons
    .filter((l) => l.published !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt)));
  const i = list.findIndex((l) => l.id === lessonId);
  if (i < 0) return null;
  return {
    prev: list[i - 1] || null, next: list[i + 1] || null, index: i, total: list.length,
    courseName: acc.courseName || 'Danh sách bài', courseHref: `/levels/${acc.courseId}`,
  };
}

/** "Bài 9" lấy theo tên bài; tên không có số thì theo thứ tự trong khoá. */
function lessonNo(lesson, position) {
  const m = /Bài\s*(\d+)/i.exec(lesson.title || '');
  return `Bài ${m ? Number(m[1]) : position}`;
}

/**
 * "Bài trước / Bài tiếp theo" + quay về khoá học. Là thẻ <a href> thật (Google đi theo được).
 *  - mặc định: khối lớn ở cuối trang bài học
 *  - variant="footer": thanh mỏng dính dưới đáy khi xem bài HTML toàn màn hình, nút nhỏ ghi "Bài 7", "Bài 9"
 * Bài tiếp theo bị khoá (chưa mua) thì trang bài đó tự hiện hướng dẫn đăng ký - quyền thật do máy chủ kiểm tra.
 */
export function NextLessonBar({ lessonId, variant = 'full' }) {
  const [nav, setNav] = useState(null);
  useEffect(() => {
    let alive = true;
    setNav(null);
    loadLessonNav(lessonId).then((n) => { if (alive) setNav(n); }).catch(() => {});
    return () => { alive = false; };
  }, [lessonId]);
  if (!nav || nav.total < 2) return null;
  const { prev, next } = nav;

  if (variant === 'footer') {
    return (
      <nav className="lesson-footer-nav" aria-label="Chuyển bài">
        {prev ? (
          <Link to={lessonHref(prev)} rel="prev" className="lesson-footer-btn" title={prev.title}>
            <ArrowLeft size={14} /><span>{lessonNo(prev, nav.index)}</span>
          </Link>
        ) : <span className="lesson-footer-btn is-empty" />}
        <Link to={nav.courseHref} className="lesson-footer-mid">Bài {nav.index + 1}/{nav.total}</Link>
        {next ? (
          <Link to={lessonHref(next)} rel="next" className="lesson-footer-btn is-next" title={next.title}>
            <span>{lessonNo(next, nav.index + 2)}</span><ArrowRight size={14} />
          </Link>
        ) : (
          <Link to={nav.courseHref} className="lesson-footer-btn is-next"><span>Xong khoá</span><ArrowRight size={14} /></Link>
        )}
      </nav>
    );
  }

  return (
    <nav className="next-lesson-bar" aria-label="Chuyển bài">
      {prev ? (
        <Link to={lessonHref(prev)} rel="prev" className="next-lesson-btn is-prev">
          <ArrowLeft size={16} /><span><small>Bài trước</small>{prev.title}</span>
        </Link>
      ) : <span />}
      <Link to={nav.courseHref} className="next-lesson-course">{nav.courseName} · Bài {nav.index + 1}/{nav.total}</Link>
      {next ? (
        <Link to={lessonHref(next)} rel="next" className="next-lesson-btn is-next">
          <span><small>Bài tiếp theo</small>{next.title}</span><ArrowRight size={16} />
        </Link>
      ) : (
        <Link to={nav.courseHref} className="next-lesson-btn is-next">
          <span><small>Đã đến bài cuối</small>Xem khoá học</span><ArrowRight size={16} />
        </Link>
      )}
    </nav>
  );
}
