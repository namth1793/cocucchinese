import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, ChevronRight, ClipboardList, Clock, FileCheck2, Gift, Layers3, ListChecks, Lock, NotebookPen, ShoppingCart, Trophy, Users } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatVnd } from '../constants/enrollment';
import { ExamSetOffer } from '../components/ExamSetLock';
import CourseCover from '../components/CourseCover';
import { LessonThumb, hasLessonCovers } from '../components/LessonCover';
import TestCodeForm from '../components/TestCodeForm';
import { forgetTestUnlock, getTestUnlock } from '../utils/testUnlock';
import { usePublicSite } from '../utils/publicSite';
import { ScheduleBlock, TestimonialCards, reviewsForCourse } from '../components/SiteBlocks';
import { buildClasses } from '../constants/classSchedule';

function OrderForm({ course }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '', password: '', note: '',
    dob: '', parent: '', address: '', goal: '', schedule: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Khoá chưa đặt học phí thì chưa đặt mua trực tuyến được: mời để lại thông tin tư vấn.
  if (typeof course.price !== 'number') {
    return (
      <div className="card pub-order-card" id="dang-ky-khoa">
        <div className="pub-order-price" style={{ fontSize: 18 }}>Đăng ký học tiếp</div>
        <p className="pub-order-hint">Bạn đã học thử {course.freeLessons} bài miễn phí. Để lại thông tin, trung tâm sẽ liên hệ báo học phí và mở các bài tiếp theo.</p>
        <Link to="/#dang-ky" className="btn-primary btn-block">Để lại thông tin tư vấn</Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/orders', { ...form, levelId: course.id });
      navigate(`/order/${data.code}`);
    } catch (err) {
      setError(err?.response?.data?.error || 'Không gửi được đăng ký, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card pub-order-card" id="dang-ky-khoa" onSubmit={submit}>
      <div className="pub-order-price">{formatVnd(course.price)}</div>
      <p className="pub-order-hint">Đăng ký → chuyển khoản → trung tâm xác nhận. Sau đó bạn đăng nhập học online bằng <b>số điện thoại</b> và mật khẩu đặt ở dưới.</p>
      {error && <div className="form-error">{error}</div>}
      <div className="form-field">
        <label>Họ và tên</label>
        <input value={form.name} onChange={set('name')} required />
      </div>
      <div className="form-field">
        <label>Số điện thoại (dùng làm tài khoản đăng nhập)</label>
        <input type="tel" value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" required pattern="[\d\s.+()\-]{9,20}" title="Nhập số điện thoại hợp lệ" />
      </div>
      <div className="form-field">
        <label>Email (không bắt buộc)</label>
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        <span className="pub-field-note">Có email thì đăng nhập bằng email cũng được, và tự lấy lại mật khẩu khi quên.</span>
      </div>
      {!user && (
      <div className="form-field">
        <label>Mật khẩu đăng nhập (tối thiểu 6 ký tự)</label>
        <input type="password" value={form.password} onChange={set('password')} minLength={6} autoComplete="new-password" />
        <span className="pub-field-note">Bắt buộc với tài khoản mới. Số điện thoại/email này đã có tài khoản thì bỏ trống, bạn vẫn dùng mật khẩu cũ.</span>
      </div>
      )}
      <details className="pub-order-more">
        <summary>Thông tin học viên (không bắt buộc, giúp trung tâm xếp lớp)</summary>
        <div className="form-field">
          <label>Ngày sinh</label>
          <input value={form.dob} onChange={set('dob')} placeholder="VD: 24/05/2015" />
        </div>
        <div className="form-field">
          <label>Phụ huynh (nếu học viên nhỏ tuổi)</label>
          <input value={form.parent} onChange={set('parent')} />
        </div>
        <div className="form-field">
          <label>Địa chỉ</label>
          <input value={form.address} onChange={set('address')} />
        </div>
        <div className="form-field">
          <label>Trình độ / mục tiêu</label>
          <input value={form.goal} onChange={set('goal')} placeholder="VD: mới bắt đầu, thi HSK 3" />
        </div>
        <div className="form-field">
          <label>Lịch học mong muốn</label>
          <input value={form.schedule} onChange={set('schedule')} placeholder="VD: tối T3, T5" />
        </div>
      </details>
      <div className="form-field">
        <label>Ghi chú (không bắt buộc)</label>
        <textarea rows={2} value={form.note} onChange={set('note')} />
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={loading}>
        <ShoppingCart size={17} /> {loading ? 'Đang gửi...' : 'Đăng ký khoá học'}
      </button>
    </form>
  );
}

/** testKind: loại bài trong courseTests hiện ở tab đó (bài kiểm tra / đề thi mẫu / đề thi thật). */
const COURSE_TABS = [
  { key: 'giao-trinh', label: 'Giáo trình', icon: BookOpen },
  // Khoá luyện đề: bài hướng dẫn cách làm đề trong phòng thi (lesson.examId).
  { key: 'huong-dan', label: 'Hướng dẫn', icon: BookOpen },
  { key: 'sach-bai-tap', label: 'Sách bài tập', icon: NotebookPen },
  { key: 'bai-kiem-tra', label: 'Bài kiểm tra', icon: FileCheck2, testKind: 'test' },
  { key: 'de-thi-mau', label: 'Đề thi mẫu', icon: ClipboardList, testKind: 'sample' },
  { key: 'de-thi-that', label: 'Đề thi thật', icon: Trophy, testKind: 'real' }
];

/** Khoá chỉ gồm các bộ đề đăng dạng bài học (Đề thi viết CNN, Đề thi đại học D4): nhận theo tên khoá "Đề thi ...". */
const isPaperSet = (course) => !course.examOnly && !(course.workbooks || []).length && /^đề thi/i.test(String(course.name || '').normalize('NFC').trim());

// Bài hướng dẫn: bài học gắn với đề (lesson.examId) và bài "Mẹo làm bài" mở thẳng ở trang đề (examGuides).
const guidesOf = (course) => [
  ...(course.roadmap || []).filter((l) => l.examId),
  ...(course.examGuides || []).map((g) => ({ ...g, id: g.examId, free: true, href: `/phong-thi/${g.examId}?buoc=hoc` }))
];

/**
 * Khoá luyện đề (examOnly): chỉ Đề thi mẫu + Đề thi thật, thêm Hướng dẫn khi có. Khoá bộ đề (isPaperSet): chỉ Đề thi, thêm mục khác khi có bài.
 * Khoá thường: Giáo trình, Sách bài tập, Bài kiểm tra; tab đề thi chỉ hiện khi khoá có đề loại đó.
 */
function tabsFor(course) {
  const kinds = new Set((course.tests || []).map((t) => t.kind || 'test'));
  if (isPaperSet(course)) {
    return COURSE_TABS.filter((t) => t.key === 'giao-trinh' || kinds.has(t.testKind))
      .map((t) => (t.key === 'giao-trinh' ? { ...t, label: 'Đề thi', icon: ClipboardList } : t));
  }
  if (course.examOnly) return COURSE_TABS.filter((t) => t.testKind === 'sample' || t.testKind === 'real' || (t.key === 'huong-dan' && guidesOf(course).length));
  return COURSE_TABS.filter((t) => (t.key !== 'huong-dan' || course.examGuides?.length) && (!t.testKind || t.testKind === 'test' || kinds.has(t.testKind)));
}

/** Bài tạo từ ô "Up file HTML" của cấp độ (htmlOnly): mở thẳng file HTML. */
const lessonHref = (l) => (l.htmlOnly ? `/lessons/${l.id}/html` : `/lessons/${l.id}`);

/** Danh sách bài (giáo trình hoặc sách bài tập): bài mở được thì bấm vào học ngay. */
function Roadmap({ lessons, fullAccess, courseCover, renumber = false }) {
  const withCovers = hasLessonCovers(lessons);
  return (
    <ol className={`pub-roadmap ${withCovers ? 'has-covers' : ''}`}>
      {lessons.map((l, i) => {
        const open = fullAccess || l.free;
        const body = (
          <>
            <span className="pub-roadmap-num">{String(renumber ? i + 1 : l.order).padStart(2, '0')}</span>
            {withCovers && <LessonThumb lesson={l} courseCover={courseCover} />}
            <span className="pub-roadmap-body">
              <span className="pub-roadmap-title">{l.title}</span>
              {l.description && <span className="pub-roadmap-desc">{l.description}</span>}
            </span>
            {!fullAccess && (l.free
              ? <span className="pub-roadmap-tag is-free">Học thử miễn phí</span>
              : <span className="pub-roadmap-tag"><Lock size={12} /> Khoá học</span>)}
            {open && <ChevronRight size={16} className="pub-roadmap-go" />}
          </>
        );
        return (
          <li key={l.id} className={open ? 'is-open' : ''}>
            {open ? <Link to={l.href || lessonHref(l)} className="pub-roadmap-link">{body}</Link> : body}
          </li>
        );
      })}
    </ol>
  );
}

export default function CourseDetail() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [owned, setOwned] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabs = course ? tabsFor(course) : COURSE_TABS;
  const tab = tabs.some((t) => t.key === searchParams.get('muc')) ? searchParams.get('muc') : tabs[0].key;
  const setTab = (key) => setSearchParams(key === tabs[0].key ? {} : { muc: key }, { replace: true });
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => setUnlocked(!!getTestUnlock(courseId)), [courseId]);

  useEffect(() => {
    setCourse(null);
    setNotFound(false);
    api.get(`/courses/${courseId}`).then((res) => setCourse(res.data)).catch(() => setNotFound(true));
  }, [courseId]);

  // Đến từ nút "Đăng ký" ở trang chủ (link .../#dang-ky-khoa): cuộn tới form đăng ký khi trang đã tải xong.
  const { hash } = useLocation();
  useEffect(() => {
    if (!course || hash !== '#dang-ky-khoa') return undefined;
    const t = setTimeout(() => document.getElementById('dang-ky-khoa')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [course, hash]);

  useEffect(() => {
    if (!user) { setOwned(false); return; }
    api.get('/courses/mine/list')
      .then((res) => setOwned(res.data.some((x) => x.course.id === courseId)))
      .catch(() => setOwned(false));
  }, [user, courseId]);

  if (notFound) return <p className="empty-state">Không tìm thấy khoá học. <Link to="/courses">Xem tất cả khoá học</Link></p>;
  if (!course) return <p className="empty-state">Đang tải...</p>;
  // Thư mục ngữ pháp có trang riêng; trang khoá chỉ dùng để đăng ký khi thư mục đang khoá.
  if (course.grammarSlug && (course.openAccess || owned)) return <Navigate to={`/ngu-phap/${course.grammarSlug}`} replace />;

  const isStaff = user && (user.role === 'admin' || user.role === 'teacher');
  const firstFree = course.roadmap.find((l) => l.free);
  // Đã có quyền cả khoá (học viên đã mua / staff / khoá mở toàn bộ) thì mọi bài đều mở, không cần nhãn học thử.
  const fullAccess = isStaff || owned || course.openAccess;
  // Đã mua khoá thì làm bài kiểm tra luôn; chưa mua thì cần mã code.
  const testsOpen = isStaff || owned || unlocked;
  const workbookLessons = (course.workbooks || []).reduce((n, wb) => n + wb.lessons.length, 0);
  const activeTab = tabs.find((t) => t.key === tab);
  const testsOf = (kind) => (course.tests || []).filter((t) => (t.kind || 'test') === kind);
  const tabTests = activeTab?.testKind ? testsOf(activeTab.testKind) : [];
  const examOnly = course.examOnly;
  const paperSet = isPaperSet(course);
  const lockedSet = Number.isInteger(course.freeExams); // mỗi bộ đề chỉ mở vài đề đầu
  const unit = paperSet ? 'bộ đề' : 'bài học';

  return (
    <div>
      <Link to="/courses" className="top-back-link">← Tất cả khoá học</Link>
      <div className="pub-detail-grid">
        <div>
          <span className="pub-detail-code">{course.code}</span>
          <h1 className="pub-detail-title">{course.name}</h1>
          <div className="pub-course-meta" style={{ marginBottom: 14 }}>
            {examOnly
              ? <><span><ClipboardList size={14} /> {course.tests?.length || 0} đề thi</span>{guidesOf(course).length > 0 && <span><BookOpen size={14} /> {guidesOf(course).length} bài hướng dẫn</span>}</>
              : <span><BookOpen size={14} /> {course.lessonCount} {unit}</span>}
            {course.duration && <span><Clock size={14} /> {course.duration}</span>}
            {course.audience && <span><Users size={14} /> {course.audience}</span>}
          </div>
          {course.description && <p className="pub-detail-desc">{course.description}</p>}

          {!examOnly && course.openAccess && !isStaff && !(lockedSet && owned) && firstFree && (
            <div className="trial-callout">
              <span className="trial-callout-icon"><Gift size={20} /></span>
              <span className="trial-callout-text">
                <b>{lockedSet ? `Miễn phí ${course.freeExams} đề của mỗi bộ` : `Miễn phí toàn bộ ${course.lessonCount} ${unit}`}</b>
                <span>Không cần đăng ký hay đăng nhập, {paperSet ? 'vào làm đề ngay' : 'vào học ngay'}.</span>
              </span>
              <Link to={lessonHref(firstFree)} className="btn-primary">{paperSet ? 'Làm đề ngay' : 'Học ngay'}</Link>
            </div>
          )}

          {!examOnly && firstFree && !fullAccess && (
            <div className="trial-callout">
              <span className="trial-callout-icon"><Gift size={20} /></span>
              <span className="trial-callout-text">
                <b>Học thử miễn phí {course.freeLessons} bài đầu tiên</b>
                <span>Không cần đăng ký hay đăng nhập. Từ bài {course.freeLessons + 1} cần mua khoá để trung tâm mở khoá cho tài khoản của bạn.</span>
              </span>
              <Link to={lessonHref(firstFree)} className="btn-primary">Học thử ngay</Link>
            </div>
          )}

          {!examOnly && !paperSet && <div className="pub-stat-row">
            <div className="pub-stat"><Layers3 size={16} /><b>{course.stats.words}</b> từ vựng</div>
            <div className="pub-stat"><BookOpen size={16} /><b>{course.stats.grammarPoints}</b> điểm ngữ pháp</div>
            <div className="pub-stat"><ListChecks size={16} /><b>{course.stats.sentences}</b> câu ví dụ</div>
          </div>}

          {/* Điện thoại: form đăng ký nằm cuối trang (sau lộ trình) nên đưa giá + nút nhảy tới form lên đầu */}
          {!fullAccess && (
            <div className="pub-mobile-buy">
              <span className="pub-mobile-buy-price">{formatVnd(course.price)}</span>
              <button
                type="button" className="btn-primary"
                onClick={() => document.getElementById('dang-ky-khoa')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <ShoppingCart size={17} /> Đăng ký ngay
              </button>
            </div>
          )}

          {course.outcomes.length > 0 && (
            <>
              <h2 className="pub-section-title">Bạn sẽ đạt được</h2>
              <ul className="pub-outcomes">
                {course.outcomes.map((o, i) => <li key={i}><CheckCircle2 size={16} /> {o}</li>)}
              </ul>
            </>
          )}

          {tabs.length === 1 && <h2 className="pub-section-title">{tabs[0].label}</h2>}
          {tabs.length > 1 && <div className="course-tabs" role="tablist" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
            {tabs.map((t) => (
              <button
                key={t.key} type="button" role="tab" aria-selected={tab === t.key}
                className={`course-tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}
              >
                <t.icon size={18} /> <span>{t.label}</span>
                <small>{t.key === 'giao-trinh' ? `${course.roadmap.length} ${paperSet ? 'bộ đề' : 'bài'}`
                  : t.key === 'huong-dan' ? `${guidesOf(course).length} bài`
                  : t.key === 'sach-bai-tap' ? `${workbookLessons} bài`
                    : `${testsOf(t.testKind).length} ${t.testKind === 'test' ? 'bài' : 'đề'}`}</small>
              </button>
            ))}
          </div>}

          {tab === 'giao-trinh' && (
            <>
              <Roadmap lessons={course.roadmap} fullAccess={fullAccess} courseCover={course.coverUrl} renumber={paperSet} />
              {course.roadmap.length === 0 && <p className="empty-state" style={{ textAlign: 'left' }}>Lộ trình đang được cập nhật.</p>}
            </>
          )}

          {tab === 'huong-dan' && <Roadmap lessons={guidesOf(course)} fullAccess={fullAccess} courseCover={course.coverUrl} renumber />}

          {tab === 'sach-bai-tap' && (
            <>
              {(course.workbooks || []).map((wb) => (
                <div key={wb.id}>
                  {course.workbooks.length > 1 && <h3 className="course-tab-sub">{wb.name}</h3>}
                  <Roadmap lessons={wb.lessons} fullAccess={fullAccess} courseCover={course.coverUrl} />
                </div>
              ))}
              {workbookLessons === 0 && <p className="empty-state" style={{ textAlign: 'left' }}>Sách bài tập của khoá này đang được cập nhật.</p>}
            </>
          )}

          {activeTab?.testKind && (
            <>
              {!testsOpen && tabTests.length > 0 && <TestCodeForm levelId={course.id} onUnlocked={() => setUnlocked(true)} />}
              <ol className="pub-roadmap">
                {tabTests.map((t, i) => {
                  const body = (
                    <>
                      <span className="pub-roadmap-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="pub-roadmap-body"><span className="pub-roadmap-title">{t.title}</span></span>
                      {testsOpen
                        ? <ChevronRight size={16} className="pub-roadmap-go" />
                        : <span className="pub-roadmap-tag"><Lock size={12} /> Cần mã code</span>}
                    </>
                  );
                  return (
                    <li key={t.id} className={testsOpen ? 'is-open' : ''}>
                      {testsOpen ? <Link to={`/tests/${t.id}`} className="pub-roadmap-link">{body}</Link> : body}
                    </li>
                  );
                })}
              </ol>
              {!tabTests.length && <p className="empty-state" style={{ textAlign: 'left' }}>Khoá này chưa có {activeTab.label.toLowerCase()}.</p>}
              {user && !isStaff && tabTests.length > 0 && <p className="pub-field-note"><Link to="/results">Xem lịch sử kết quả bài thi</Link></p>}
              {testsOpen && !isStaff && !owned && (
                <p className="pub-field-note">
                  Đã mở bằng mã code trên trình duyệt này.{' '}
                  <button type="button" className="link-btn" onClick={() => { forgetTestUnlock(course.id); setUnlocked(false); }}>Nhập mã khác</button>
                </p>
              )}
            </>
          )}
          {!fullAccess && !examOnly && (
            <p className="pub-field-note">
              {firstFree
                ? `${course.freeLessons} bài đầu mở miễn phí cho mọi người. Từ bài ${course.freeLessons + 1}, bạn cần mua khoá để trung tâm mở khoá học này cho tài khoản của bạn.`
                : 'Nội dung chi tiết từng bài (từ vựng, bài tập, bài giảng...) chỉ hiển thị sau khi bạn được cấp quyền học.'}
            </p>
          )}
        </div>

        <aside>
          <CourseCover course={course} className="cover-detail" />
          {isStaff ? (
            <div className="card pub-order-card">
              <div className="pub-order-price">{formatVnd(course.price)}</div>
              <Link to={`/admin/levels/${course.id}`} className="btn-secondary btn-block">Mở trong trang quản trị</Link>
            </div>
          ) : lockedSet && !owned ? (
            <div className="card pub-order-card"><ExamSetOffer /></div>
          ) : course.openAccess && !lockedSet ? (
            <div className="card pub-order-card">
              <div className="pub-order-price" style={{ fontSize: 18 }}>Khoá học miễn phí</div>
              {!examOnly && firstFree && <Link to={lessonHref(firstFree)} className="btn-primary btn-block">{paperSet ? 'Vào làm đề ngay' : 'Vào học ngay'}</Link>}
            </div>
          ) : owned ? (
            <div className="card pub-order-card">
              <div className="pub-order-price" style={{ fontSize: 18 }}>Bạn đã có quyền học khoá này</div>
              <Link to={`/levels/${course.id}`} className="btn-primary btn-block">Vào học ngay</Link>
            </div>
          ) : (
            <OrderForm course={course} />
          )}
        </aside>
      </div>
      <CourseExtras course={course} />
    </div>
  );
}

/** Lịch khai giảng + cảm nhận học viên của đúng khoá này (admin nhập ở "Trang web & liên hệ"). */
function CourseExtras({ course }) {
  const { content } = usePublicSite();
  if (!content) return null;
  const classes = buildClasses(content).filter((c) => c.courseId === course.id);
  const reviews = reviewsForCourse(content.testimonials, course).slice(0, 6);
  if (!classes.length && !reviews.length) return null;
  return (
    <div className="pub-extras">
      {classes.length > 0 && (
        <section>
          <h2 className="pub-section-title">Lịch khai giảng lớp {course.name}</h2>
          <ScheduleBlock items={classes} contact={content.contact} />
        </section>
      )}
      {reviews.length > 0 && (
        <section>
          <h2 className="pub-section-title">Học viên khoá {course.name} nói gì</h2>
          <TestimonialCards items={reviews} />
        </section>
      )}
    </div>
  );
}
