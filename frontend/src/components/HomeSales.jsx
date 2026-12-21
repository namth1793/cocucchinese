import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, CheckCircle2, ChevronDown, Clock, Clock3, CreditCard, FileCheck2, Flame, Gift, GraduationCap,
  Layers3, ListChecks, MonitorPlay, PlayCircle, ShoppingCart, Smartphone, Sparkles, Target, UserRound, Users, X
} from 'lucide-react';
import api from '../api/client';
import { COURSE_CATEGORIES } from '../constants/courseCategories';
import { formatVnd } from '../constants/enrollment';
import CourseCover from './CourseCover';
import { guestProfile } from '../hooks/useStudyTimer';
import { SmartLink } from '../utils/publicSite';

/**
 * Các khối "bán khoá học" của trang chủ (học theo bố cục trang bán khoá: banner có điện thoại,
 * gói khoá học + bảng chi tiết, dành cho bạn nếu, tính năng, con số, câu hỏi thường gặp).
 * Mọi số liệu lấy từ hệ thống hoặc admin nhập - không có số giả.
 */

const CATEGORY_LABEL = Object.fromEntries(COURSE_CATEGORIES.map((c) => [c.key, c.label]));
const lessonHref = (l) => (l.htmlOnly ? `/lessons/${l.id}/html` : `/lessons/${l.id}`);
const registerHref = (c) => `/courses/${c.id}#dang-ky-khoa`;

/**
 * Bấm "Học thử" là vào thẳng bài học thử đầu tiên của khoá - không cần đăng ký, không cần đăng nhập.
 * Khoá chưa có bài học thử thì mở trang khoá học.
 */
export function useTryLesson() {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState('');
  const tryCourse = async (course) => {
    if (!course) return;
    setBusyId(course.id);
    try {
      const { data } = await api.get(`/courses/${course.id}`);
      const first = (data.roadmap || []).find((l) => l.free);
      navigate(first ? lessonHref(first) : `/courses/${course.id}`);
    } catch {
      navigate(`/courses/${course.id}`);
    } finally {
      setBusyId('');
    }
  };
  return { tryCourse, busyId };
}

const canTry = (c) => c.forSale && (c.openAccess || c.freeLessons > 0);

function courseBadge(c) {
  if (!c.forSale) return 'Sắp mở';
  if (c.openAccess) return 'Học miễn phí';
  if (c.freeLessons > 0) return `Học thử ${c.freeLessons} bài`;
  return 'Đang mở đăng ký';
}

function PriceTag({ course, big = false }) {
  if (!course.forSale) return <span className={`hs-price is-soon ${big ? 'is-big' : ''}`}>Sắp mở</span>;
  if (course.openAccess) return <span className={`hs-price is-free ${big ? 'is-big' : ''}`}>Miễn phí</span>;
  return <span className={`hs-price ${big ? 'is-big' : ''}`}>{formatVnd(course.price)}</span>;
}

/* ---------------------------------------------------------------- Banner: điện thoại */

/** Màn hình điện thoại minh hoạ app học: danh sách khoá học thật của trung tâm. */
/* Bàn tay cầm điện thoại – hình vẽ tự làm (SVG), chia 2 lớp: lòng bàn tay nằm sau máy, ngón cái + đầu ngón nằm trước máy. */
const HAND_VIEW = '-60 0 420 760';
function HandBack() {
  return (
    <svg className="hs-hand hs-hand-back" viewBox={HAND_VIEW} aria-hidden="true">
      <defs>
        <linearGradient id="hsSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAD7BC" />
          <stop offset="1" stopColor="#E9A985" />
        </linearGradient>
      </defs>
      <path fill="url(#hsSkin)" d="M-6 430 C-34 470 -46 548 -36 612 C-28 668 -6 716 12 760 L236 760 C238 716 262 672 300 640 C330 614 344 574 340 532 L332 400 L300 396 L300 430 Z" />
      <path fill="#D9946F" opacity=".35" d="M300 470 C324 492 334 540 322 590 C312 626 290 650 262 668 C286 628 300 560 300 470 Z" />
    </svg>
  );
}
function HandFront() {
  return (
    <svg className="hs-hand hs-hand-front" viewBox={HAND_VIEW} aria-hidden="true">
      {/* ngón cái vắt qua mép trái */}
      <path fill="url(#hsSkin)" d="M-40 610 C-44 560 -30 500 -6 462 C6 442 22 430 34 434 C48 439 50 456 42 474 C30 500 22 530 20 562 C18 596 6 626 -14 640 Z" />
      <path fill="#FBE6D6" d="M18 440 C28 436 40 440 40 452 C40 462 30 466 22 462 C14 458 12 444 18 440 Z" />
      {/* các đầu ngón bám mép phải */}
      {[402, 462, 522, 580].map((y, i) => (
        <g key={y}>
          <rect x={286 - (i === 3 ? 4 : 0)} y={y} width="54" height="46" rx="23" fill="url(#hsSkin)" />
          <rect x={290 - (i === 3 ? 4 : 0)} y={y + 10} width="14" height="26" rx="7" fill="#FBE6D6" />
        </g>
      ))}
    </svg>
  );
}

const WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
// Số minh hoạ chỉ dùng khi khách CHƯA học thử bài nào (có nhãn "Minh hoạ" trên màn hình).
const SAMPLE_PROFILE = { currentStreak: 3, activeDays: [true, true, true, false, false, false, false], totalMinutes: 45, lessonsStudied: 4, sample: true };

/** Màn hình "Hồ sơ học tập" trong điện thoại ở banner: số thật của khách trên máy này, chưa học thì là ví dụ có ghi rõ "Minh hoạ". */
function PhoneProfile({ course }) {
  const [p] = useState(() => {
    const g = guestProfile();
    return g.hasData ? g : SAMPLE_PROFILE;
  });
  const today = (new Date().getDay() + 6) % 7;
  return (
    <div className="hs-pp">
      <div className="hs-pp-top">
        <span className="hs-pp-course">▾ Bạn đang học {course ? course.name : 'tiếng Trung'}</span>
        {p.sample && <span className="hs-pp-tag">Minh hoạ</span>}
      </div>
      <div className="hs-pp-me">
        <span className="hs-pp-avatar"><img src="/logo.png" alt="" /></span>
        <b>Hồ sơ của bạn</b>
        <span className="hs-pp-streak"><Flame size={12} /> Chuỗi {p.currentStreak} ngày</span>
      </div>
      <div className="hs-pp-week">
        {WEEK.map((d, i) => (
          <span key={d} className={`${p.activeDays[i] ? 'is-on' : ''} ${i === today ? 'is-today' : ''}`}><small>{d}</small><i /></span>
        ))}
      </div>
      <div className="hs-pp-title"><b>Hồ sơ học tập</b><span>Xem chi tiết</span></div>
      <div className="hs-pp-grid">
        <div><small><Clock3 size={11} /> Thời gian học</small><b className="c1">{p.totalMinutes} phút</b></div>
        <div><small><BookOpen size={11} /> Bài đã học</small><b className="c2">{p.lessonsStudied}</b></div>
        {course && <div className="is-wide"><small><Gift size={11} /> Miễn phí cho bạn</small><b className="c3">{courseBadge(course)} · {course.name}</b></div>}
      </div>
    </div>
  );
}

export function HeroPhone({ courses }) {
  const list = courses.filter((c) => c.forSale).slice(0, 4);
  const shown = list.length ? list : courses.slice(0, 4);
  // Điện thoại tự đổi qua lại 2 màn hình: danh sách khoá học <-> hồ sơ học tập.
  const [screen, setScreen] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setScreen((s) => 1 - s), 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hs-phone-wrap" data-reveal="zoom-in" style={{ '--d': '200ms' }}>
      <div className="hs-hold">
      <HandBack />
      <div className="hs-phone" aria-hidden="true">
        <span className="hs-phone-notch" />
        <div className="hs-phone-screen">
          <div className={`hs-phone-pages is-${screen}`}>
            <div className="hs-phone-page">
              <div className="hs-phone-top">
                <img src="/logo.png" alt="" />
                <span>Lộ trình học của bạn</span>
              </div>
              <div className="hs-phone-hello">
                <b>你好!</b>
                <span>Chọn một khoá để bắt đầu</span>
              </div>
              <ul className="hs-phone-list">
                {shown.map((c, i) => (
                  <li key={c.id}>
                    <CourseCover course={c} colorIndex={i} className="hs-phone-cover" />
                    <span className="hs-phone-info">
                      <b>{c.name}</b>
                      <small>{c.lessonCount} bài học</small>
                    </span>
                    <span className={`hs-phone-chip ${c.forSale ? '' : 'is-soon'}`}>{courseBadge(c)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="hs-phone-page">
              <PhoneProfile course={shown[0]} />
            </div>
          </div>
          <div className="hs-phone-tabs">
            <span className={screen === 0 ? 'is-on' : ''}><BookOpen size={15} />Khoá học</span>
            <span><FileCheck2 size={15} />Thi thử</span>
            <span className={screen === 1 ? 'is-on' : ''}><UserRound size={15} />Hồ sơ</span>
          </div>
        </div>
      </div>
      <HandFront />
      </div>
      <span className="hs-bubble hs-bubble-1" aria-hidden="true">你好</span>
      <span className="hs-bubble hs-bubble-2" aria-hidden="true">学</span>
      <span className="hs-bubble hs-bubble-3" aria-hidden="true">HSK</span>
      <span className="hs-float hs-float-1"><Gift size={16} /> Học thử miễn phí</span>
      <span className="hs-float hs-float-2"><Smartphone size={16} /> Học trên mọi thiết bị</span>
    </div>
  );
}

/* ---------------------------------------------------------------- Dành cho bạn nếu */

const FIT_ICONS = [Target, GraduationCap, Smartphone, Users, Sparkles, BookOpen];

export function FitFor({ data }) {
  if (!data?.items?.length) return null;
  return (
    <section className="hs-fit" id="danh-cho-ai">
      <div className="site-wrap">
        <h2 className="hs-title" data-reveal="fade-up">{data.title}</h2>
        <div className="hs-fit-grid">
          {data.items.map((t, i) => {
            const Icon = FIT_ICONS[i % FIT_ICONS.length];
            return (
              <div key={i} className="hs-fit-card" data-reveal="fade-up" style={{ '--d': `${(i % 4) * 90}ms` }}>
                <span className="hs-fit-icon"><Icon size={22} /></span>
                <p>{t}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Gói khoá học + bảng chi tiết */

function PackageCard({ course, index, onDetail, onTry, trying }) {
  const sub = [course.group || CATEGORY_LABEL[course.category], course.duration].filter(Boolean).join(' · ');
  const points = (course.outcomes || []).filter(Boolean).slice(0, 3);
  return (
    <article className={`hs-pack ${course.forSale ? '' : 'is-soon'}`} data-reveal="fade-up" style={{ '--d': `${(index % 4) * 80}ms` }}>
      <button type="button" className="hs-pack-media" onClick={() => onDetail(course)} aria-label={`Xem chi tiết ${course.name}`}>
        <CourseCover course={course} colorIndex={index} className="hs-pack-cover" />
        <span className={`hs-pack-badge ${course.forSale ? '' : 'is-soon'}`}>{courseBadge(course)}</span>
      </button>
      <div className="hs-pack-body">
        {sub && <span className="hs-pack-sub">{sub}</span>}
        <h3 className="hs-pack-name">{course.name}</h3>
        <ul className="hs-pack-meta">
          <li><BookOpen size={15} /> {course.lessonCount} bài học</li>
          {course.forSale && !course.openAccess && course.freeLessons > 0 && <li><Gift size={15} /> {course.freeLessons} bài học thử miễn phí</li>}
          {points.map((p) => <li key={p}><CheckCircle2 size={15} /> {p}</li>)}
        </ul>
        <div className="hs-pack-foot">
          <PriceTag course={course} />
          {canTry(course) && (
            <button type="button" className="hs-btn hs-btn-red hs-pack-try" onClick={() => onTry(course)} disabled={trying}>
              <PlayCircle size={17} /> {trying ? 'Đang mở bài…' : course.openAccess ? 'Vào học miễn phí' : `Học thử ${course.freeLessons} bài miễn phí`}
            </button>
          )}
          <div className="hs-pack-actions">
            <button type="button" className="hs-btn hs-btn-ghost" onClick={() => onDetail(course)}>Chi tiết</button>
            {course.forSale && !course.openAccess && <Link to={registerHref(course)} className="hs-btn hs-btn-dark">Đăng ký</Link>}
            {course.forSale && course.openAccess && <Link to={`/courses/${course.id}`} className="hs-btn hs-btn-dark">Xem khoá</Link>}
            {!course.forSale && <SmartLink to="#dang-ky" className="hs-btn hs-btn-dark">Nhận tư vấn</SmartLink>}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Bảng chi tiết khoá học: trượt lên từ dưới trên điện thoại, hộp giữa màn hình trên máy tính. */
function CourseSheet({ course, onClose }) {
  const [detail, setDetail] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState('get');
  const boxRef = useRef(null);

  useEffect(() => {
    let alive = true;
    if (!course.forSale) return undefined;
    api.get(`/courses/${course.id}`).then((r) => alive && setDetail(r.data)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [course]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boxRef.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const c = detail ? { ...course, ...detail } : course;
  const roadmap = detail?.roadmap || [];
  const tests = detail?.tests || [];
  const firstFree = roadmap.find((l) => l.free);

  // "Bạn nhận được": chỉ ghi những gì có thật trong khoá.
  const gets = [
    c.lessonCount > 0 && `${c.lessonCount} bài học tương tác, học trên điện thoại và máy tính`,
    c.forSale && !c.openAccess && c.freeLessons > 0 && `Học thử miễn phí ${c.freeLessons} bài đầu trước khi đăng ký`,
    c.openAccess && 'Toàn bộ bài học miễn phí',
    detail?.stats?.words > 0 && `${detail.stats.words.toLocaleString('vi-VN')} từ vựng có phát âm`,
    detail?.stats?.grammarPoints > 0 && `${detail.stats.grammarPoints} điểm ngữ pháp`,
    tests.length > 0 && `${tests.length} đề thi / bài kiểm tra làm trực tuyến`,
    (detail?.workbooks || []).length > 0 && 'Kèm sách bài tập trong khoá',
    c.duration && `Thời lượng: ${c.duration}`,
    ...(c.outcomes || []).filter(Boolean)
  ].filter(Boolean);

  const tabs = [
    { key: 'get', label: 'Bạn nhận được' },
    roadmap.length > 0 && { key: 'road', label: `Lộ trình (${roadmap.length} bài)` },
    (c.audience || c.description) && { key: 'about', label: 'Giới thiệu' }
  ].filter(Boolean);

  return (
    <div className="hs-sheet" role="dialog" aria-modal="true" aria-label={`Chi tiết ${c.name}`} onClick={onClose}>
      <div className="hs-sheet-box" ref={boxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="hs-sheet-head">
          <CourseCover course={c} className="hs-sheet-cover" />
          <div>
            <span className="hs-sheet-kicker">Chi tiết khoá học</span>
            <h3>{c.name}</h3>
            <PriceTag course={c} big />
          </div>
          <button type="button" className="hs-sheet-close" aria-label="Đóng" onClick={onClose}><X size={22} /></button>
        </div>

        {tabs.length > 1 && (
          <div className="hs-tabs" role="tablist">
            {tabs.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'is-on' : ''} onClick={() => setTab(t.key)}>{t.label}</button>
            ))}
          </div>
        )}

        <div className="hs-sheet-body">
          {course.forSale && !detail && !failed && <p className="hs-muted">Đang tải thông tin khoá học…</p>}
          {failed && <p className="hs-muted">Chưa tải được chi tiết. Bạn bấm "Xem trang khoá học" ở dưới nhé.</p>}
          {!course.forSale && <p className="hs-muted">Khoá học này sắp mở. Để lại thông tin ở form tư vấn, trung tâm sẽ báo bạn khi khoá mở đăng ký.</p>}

          {tab === 'get' && gets.length > 0 && (
            <ul className="hs-check">
              {gets.map((g) => <li key={g}><CheckCircle2 size={20} /> <span>{g}</span></li>)}
            </ul>
          )}

          {tab === 'road' && (
            <ol className="hs-road">
              {roadmap.map((l, i) => (
                <li key={l.id}>
                  <span className="hs-road-num">{i + 1}</span>
                  <span className="hs-road-title">{l.title}</span>
                  {l.free && !c.openAccess && <Link to={lessonHref(l)} className="hs-road-free"><PlayCircle size={14} /> Học thử</Link>}
                </li>
              ))}
            </ol>
          )}

          {tab === 'about' && (
            <div className="hs-about">
              {c.description && <p>{c.description}</p>}
              {c.audience && <p><b>Dành cho:</b> {c.audience}</p>}
            </div>
          )}
        </div>

        <div className="hs-sheet-foot">
          {firstFree && !c.openAccess && <Link to={lessonHref(firstFree)} className="hs-btn hs-btn-ghost"><PlayCircle size={17} /> Học thử</Link>}
          {course.forSale && <Link to={`/courses/${c.id}`} className="hs-btn hs-btn-ghost">Xem trang khoá học</Link>}
          {course.forSale && !c.openAccess && <Link to={registerHref(c)} className="hs-btn hs-btn-red"><ShoppingCart size={17} /> Đăng ký ngay</Link>}
          {!course.forSale && <SmartLink to="#dang-ky" className="hs-btn hs-btn-red" onClick={onClose}>Nhận tư vấn</SmartLink>}
        </div>
      </div>
    </div>
  );
}

export function CoursePackages({ courses, title, desc }) {
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState(null);
  const { tryCourse, busyId } = useTryLesson();
  const cats = useMemo(() => COURSE_CATEGORIES.filter((c) => courses.some((x) => x.category === c.key)), [courses]);
  const list = cat === 'all' ? courses : courses.filter((c) => c.category === cat);
  const LIMIT = 8;

  return (
    <section className="hs-packs" id="khoa-hoc">
      <div className="site-wrap">
        <div className="hs-head">
          <span className="hs-kicker">Khoá học online</span>
          <h2 className="hs-title" data-reveal="fade-up">{title}</h2>
          {desc && <p className="hs-desc" data-reveal="fade-up">{desc}</p>}
        </div>
        {cats.length > 1 && (
          <div className="hs-pills" role="tablist" aria-label="Lọc khoá học">
            <button type="button" role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'is-on' : ''} onClick={() => setCat('all')}>Tất cả</button>
            {cats.map((c) => (
              <button key={c.key} type="button" role="tab" aria-selected={cat === c.key} className={cat === c.key ? 'is-on' : ''} onClick={() => setCat(c.key)}>{c.label}</button>
            ))}
          </div>
        )}
        <div className="hs-pack-grid">
          {list.slice(0, LIMIT).map((c, i) => <PackageCard key={c.id} course={c} index={i} onDetail={setOpen} onTry={tryCourse} trying={busyId === c.id} />)}
        </div>
        {courses.length === 0 && <p className="empty-state">Chưa có khoá học nào.</p>}
        <div className="hs-center">
          {list.length > LIMIT && <Link to="/courses" className="hs-btn hs-btn-ghost">Xem tất cả {list.length} khoá học <ArrowRight size={16} /></Link>}
          <SmartLink to="#dang-ky" className="hs-btn hs-btn-red">Nhận tư vấn lộ trình miễn phí <ArrowRight size={16} /></SmartLink>
        </div>
      </div>
      {open && <CourseSheet course={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ---------------------------------------------------------------- Tính năng */

const FEATURE_ICONS = [MonitorPlay, Gift, FileCheck2, Users, Layers3, CreditCard, ListChecks, Clock];

export function Features({ items, brand }) {
  if (!items?.length) return null;
  return (
    <section className="hs-feat" id="tinh-nang">
      <div className="site-wrap">
        <div className="hs-head">
          <span className="hs-kicker">Học online</span>
          <h2 className="hs-title" data-reveal="fade-up">Học ở {brand} có gì?</h2>
        </div>
        <div className="hs-feat-grid">
          {items.map((f, i) => {
            const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
            return (
              <div key={i} className="hs-feat-card" data-reveal="fade-up" style={{ '--d': `${(i % 3) * 90}ms` }}>
                <span className="hs-feat-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="hs-feat-icon"><Icon size={24} /></span>
                <h3>{f.title}</h3>
                {f.desc && <p>{f.desc}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Con số tin cậy (admin nhập) */

export function TrustStats({ items }) {
  const list = (items || []).filter((x) => x.value && x.label);
  if (!list.length) return null;
  return (
    <section className="hs-trust" aria-label="Con số nổi bật">
      <div className="site-wrap hs-trust-grid">
        {list.map((x, i) => (
          <div key={i} className="hs-trust-item" data-reveal="fade-up" style={{ '--d': `${i * 90}ms` }}>
            <b>{x.value}</b>
            <span>{x.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Câu hỏi thường gặp */

export function Faq({ items }) {
  const list = (items || []).filter((x) => x.q && x.a);
  if (!list.length) return null;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }))
  };
  return (
    <section className="hs-faq" id="cau-hoi">
      <div className="site-wrap hs-faq-wrap">
        <div className="hs-head">
          <span className="hs-kicker">Giải đáp</span>
          <h2 className="hs-title" data-reveal="fade-up">Câu hỏi thường gặp</h2>
        </div>
        <div className="hs-faq-list">
          {list.map((x, i) => (
            <details key={i} className="hs-faq-item" open={i === 0}>
              <summary><span className="hs-faq-num">{String(i + 1).padStart(2, '0')}</span><span>{x.q}</span><ChevronDown size={20} className="hs-faq-arrow" /></summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </section>
  );
}
