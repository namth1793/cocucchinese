import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import TitleSync from './components/TitleSync';
import ResultSync from './components/ResultSync';
import Analytics from './components/Analytics';
import CopyGuard from './components/CopyGuard';
import ErrorBoundary from './components/ErrorBoundary';
import { RequireAuth, RequireStaff } from './components/RequireAuth';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import FreeDocuments from './pages/FreeDocuments';
import OpeningSchedule from './pages/OpeningSchedule';
import { CategoryPage, PostDetail, PostsList } from './pages/Posts';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import PublicLayout from './components/PublicLayout';
import { LessonGate, LevelGate } from './components/CourseGate';

// Trang học / quản trị chỉ tải khi mở tới -> trang công khai (khách từ Google, quảng cáo) nhẹ và nhanh hơn.
const Tutoring = lazy(() => import('./pages/Tutoring'));
const TutoringOrder = lazy(() => import('./pages/TutoringOrder'));
const TutorPortal = lazy(() => import('./pages/TutorPortal'));
const EmailPrefs = lazy(() => import('./pages/EmailPrefs'));
const OnlineRoomPage = lazy(() => import('./pages/OnlineRooms').then((m) => ({ default: m.OnlineRoomPage })));
const OnlineRoomsList = lazy(() => import('./pages/OnlineRooms').then((m) => ({ default: m.OnlineRoomsList })));
const AdminOnlineRooms = lazy(() => import('./pages/admin/AdminOnlineRooms'));
const AdminPosts = lazy(() => import('./pages/admin/AdminPosts'));
const OrderStatus = lazy(() => import('./pages/OrderStatus'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Roadmap = lazy(() => import('./pages/Roadmap'));
const LessonVideoPage = lazy(() => import('./pages/LessonVideoPage'));
const AdminRoadmap = lazy(() => import('./pages/admin/AdminRoadmap'));
const LevelLessons = lazy(() => import('./pages/LevelLessons'));
const LessonHome = lazy(() => import('./pages/LessonHome'));
const SlideViewer = lazy(() => import('./pages/SlideViewer'));
const Vocabulary = lazy(() => import('./pages/Vocabulary'));
const Dialogues = lazy(() => import('./pages/Dialogues'));
const Characters = lazy(() => import('./pages/Characters'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const Grammar = lazy(() => import('./pages/Grammar'));
const Games = lazy(() => import('./pages/Games'));
const MatchGame = lazy(() => import('./pages/games/MatchGame'));
const ArrangeGame = lazy(() => import('./pages/games/ArrangeGame'));
const QuizGame = lazy(() => import('./pages/games/QuizGame'));
const ListenGame = lazy(() => import('./pages/games/ListenGame'));
const MemoryGame = lazy(() => import('./pages/games/MemoryGame'));
const BuildSentenceGame = lazy(() => import('./pages/games/BuildSentenceGame'));
const Reading = lazy(() => import('./pages/Reading'));
const Listening = lazy(() => import('./pages/Listening'));
const Shadowing = lazy(() => import('./pages/Shadowing'));
const Speaking = lazy(() => import('./pages/Speaking'));
const Translate = lazy(() => import('./pages/Translate'));
const Writing = lazy(() => import('./pages/Writing'));
const VideoLearning = lazy(() => import('./pages/VideoLearning'));
const LessonResult = lazy(() => import('./pages/LessonResult'));
const Review = lazy(() => import('./pages/Review'));
const Instructors = lazy(() => import('./pages/Instructors'));
const ExamViewer = lazy(() => import('./pages/ExamViewer'));
const GrammarFolders = lazy(() => import('./pages/GrammarFolders'));
const MockExams = lazy(() => import('./pages/MockExams'));
const MockExamResult = lazy(() => import('./pages/MockExams').then((m) => ({ default: m.MockExamResult })));
const ExamPrep = lazy(() => import('./pages/ExamPrep'));
const MockExamRoom = lazy(() => import('./pages/MockExamRoom'));
const AdminMockExams = lazy(() => import('./pages/admin/AdminMockExams'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminHome = lazy(() => import('./pages/admin/AdminHome'));
const AdminLevels = lazy(() => import('./pages/admin/AdminLevels'));
const AdminLevelDetail = lazy(() => import('./pages/admin/AdminLevelDetail'));
const AdminLessonEditor = lazy(() => import('./pages/admin/AdminLessonEditor'));
const AdminInstructors = lazy(() => import('./pages/admin/AdminInstructors'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminStudents = lazy(() => import('./pages/admin/AdminStudents'));
const AdminTuition = lazy(() => import('./pages/admin/AdminTuition'));
const AdminCourseLocks = lazy(() => import('./pages/admin/AdminCourseLocks'));
const TuitionPage = lazy(() => import('./pages/TuitionPage'));
const AdminBackup = lazy(() => import('./pages/admin/AdminBackup'));
const AdminGuide = lazy(() => import('./pages/admin/AdminGuide'));
const AdminTypography = lazy(() => import('./pages/admin/AdminTypography'));
const AdminHomepage = lazy(() => import('./pages/admin/AdminHomepage'));
const AdminConsultations = lazy(() => import('./pages/admin/AdminConsultations'));
const AdminTutoring = lazy(() => import('./pages/admin/AdminTutoring'));
const AdminLibrary = lazy(() => import('./pages/admin/AdminLibrary'));
const AdminTests = lazy(() => import('./pages/admin/AdminTests'));
const AdminClassroom = lazy(() => import('./pages/admin/AdminClassroom'));
const TestViewer = lazy(() => import('./pages/TestViewer'));
const TestResults = lazy(() => import('./pages/TestResults'));
const TestResultView = lazy(() => import('./pages/TestResults').then((m) => ({ default: m.TestResultView })));
const HtmlLessonViewer = lazy(() => import('./pages/HtmlLesson'));
const HtmlLessonList = lazy(() => import('./pages/HtmlLesson').then((m) => ({ default: m.HtmlLessonList })));
const LessonDocuments = lazy(() => import('./pages/LessonDocuments'));
const ChangePassword = lazy(() => import('./pages/ChangePassword'));
const NotFound = lazy(() => import('./pages/NotFound'));
const SitePage = lazy(() => import('./pages/SitePage'));
const AdminPolicies = lazy(() => import('./pages/admin/AdminPolicies'));


/** Admin/giáo viên đăng nhập vào thẳng trang quản trị, không thấy dashboard học sinh. */
function RoleHome() {
  const { user } = useAuth();
  if (user.role === 'admin' || user.role === 'teacher') return <Navigate to="/admin" replace />;
  return <Dashboard />;
}

/** "/" là trang chủ công khai với khách, là trang học viên (hoặc quản trị) sau khi đăng nhập. */
function RootShell() {
  const { user } = useAuth();
  return user ? <Layout /> : <PublicLayout />;
}

/** Khung trang học: học viên đăng nhập dùng khung học tập, khách học thử dùng khung trang công khai. */
function LessonShell() {
  const { user } = useAuth();
  return user ? <Layout /> : <PublicLayout />;
}

function RootIndex() {
  const { user } = useAuth();
  return user ? <RoleHome /> : <Home />;
}

export default function App() {
  return (
    <>
    <ResultSync />
    <CopyGuard />
    <ErrorBoundary>
    <Suspense fallback={<div className="page-loading" aria-busy="true">Đang tải…</div>}>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dat-lai-mat-khau" element={<ResetPassword />} />
      <Route path="/huy-nhan-email" element={<EmailPrefs />} />
      <Route path="/register" element={<Navigate to="/courses" replace />} />

      <Route element={<PublicLayout />}>
        <Route path="/courses" element={<Courses />} />
        <Route path="/tai-lieu" element={<FreeDocuments />} />
        <Route path="/lich-khai-giang" element={<OpeningSchedule />} />
        <Route path="/gia-su-tieng-trung" element={<Tutoring />} />
        <Route path="/gia-su-tieng-trung/don/:token" element={<TutoringOrder />} />
        <Route path="/gia-su-tieng-trung/nhan-lop/:token" element={<TutorPortal />} />
        <Route path="/bai-viet" element={<PostsList />} />
        <Route path="/bai-viet/chuyen-muc/:slug" element={<CategoryPage />} />
        <Route path="/lop-hoc-online" element={<OnlineRoomsList />} />
        <Route path="/lop-hoc-online/:id" element={<OnlineRoomPage />} />
        {/* Trang không tồn tại: báo 404 + noindex (trước đây chuyển về trang chủ - Google coi là trang trùng lặp). */}
        <Route path="/chinh-sach-bao-mat" element={<SitePage />} />
        <Route path="/dieu-khoan-su-dung" element={<SitePage />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/bai-viet/:slug" element={<PostDetail />} />
        <Route path="/courses/:courseId" element={<CourseDetail />} />
        <Route path="/order/:code" element={<OrderStatus />} />
      </Route>

      <Route path="/" element={<RootShell />}>
        <Route index element={<RootIndex />} />
      </Route>

      {/* Trang học: khoá chưa khoá + bài học thử của khoá đã khoá mở cho cả khách - quyền thật do backend kiểm tra */}
      <Route path="/tests/:testId" element={<TestViewer />} />
      {/* Điểm danh công khai ở menu trang chủ: file HTML tự có mật khẩu riêng */}
      <Route path="/diem-danh" element={<AdminClassroom isPublic />} />
      {/* Trang học phí từng khoá (file HTML admin tải lên), gửi đường dẫn cho phụ huynh */}
      <Route path="/hoc-phi/:slug" element={<TuitionPage />} />
      <Route element={<LessonGate banner={false} />}>
        {/* Bài học HTML xem toàn màn hình (ngoài khung Layout) */}
        <Route path="/lessons/:lessonId/html/:pageId" element={<HtmlLessonViewer />} />
        <Route path="/lessons/:lessonId/bai-giang" element={<LessonVideoPage />} />
      </Route>
      {/* Phòng thi ảo: danh sách đề mở cho cả khách xem; vào thi cần đăng nhập */}
      <Route element={<LessonShell />}>
        <Route path="/phong-thi" element={<MockExams />} />
        <Route path="/phong-thi/cap/:levelId" element={<MockExams />} />
        <Route path="/phong-thi/on/:levelId" element={<ExamPrep />} />
        <Route path="/ngu-phap" element={<GrammarFolders />} />
        <Route path="/ngu-phap/:slug" element={<GrammarFolders />} />
      </Route>
      <Route path="/phong-thi/:examId" element={<MockExamRoom />} />
      <Route element={<LessonShell />}>
        <Route element={<LessonGate />}>
          <Route path="/lessons/:lessonId" element={<LessonHome />} />
          <Route path="/lessons/:lessonId/ppt" element={<SlideViewer />} />
          <Route path="/lessons/:lessonId/vocab" element={<Vocabulary />} />
          <Route path="/lessons/:lessonId/text" element={<Dialogues />} />
          <Route path="/lessons/:lessonId/hanzi" element={<Characters />} />
          <Route path="/lessons/:lessonId/flashcards" element={<Flashcards />} />
          <Route path="/lessons/:lessonId/grammar" element={<Grammar />} />
          <Route path="/lessons/:lessonId/games" element={<Games />} />
          <Route path="/lessons/:lessonId/games/match" element={<MatchGame />} />
          <Route path="/lessons/:lessonId/games/arrange" element={<ArrangeGame />} />
          <Route path="/lessons/:lessonId/games/quiz" element={<QuizGame />} />
          <Route path="/lessons/:lessonId/games/listen" element={<ListenGame />} />
          <Route path="/lessons/:lessonId/games/memory" element={<MemoryGame />} />
          <Route path="/lessons/:lessonId/games/build" element={<BuildSentenceGame />} />
          <Route path="/lessons/:lessonId/reading" element={<Reading />} />
          <Route path="/lessons/:lessonId/listening" element={<Listening />} />
          <Route path="/lessons/:lessonId/shadowing" element={<Shadowing />} />
          <Route path="/lessons/:lessonId/speaking" element={<Speaking />} />
          <Route path="/lessons/:lessonId/translate" element={<Translate />} />
          <Route path="/lessons/:lessonId/writing" element={<Writing />} />
          <Route path="/lessons/:lessonId/video" element={<VideoLearning />} />
          <Route path="/lessons/:lessonId/song" element={<Navigate to="video" replace />} />
          <Route path="/lessons/:lessonId/result" element={<LessonResult />} />
          <Route path="/lessons/:lessonId/html" element={<HtmlLessonList />} />
          <Route path="/lessons/:lessonId/docs" element={<LessonDocuments />} />
        </Route>
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/exam/:paperId" element={<ExamViewer />} />
        <Route path="/results/:resultId" element={<TestResultView />} />
        <Route element={<Layout />}>
          <Route path="/lo-trinh" element={<Roadmap />} />
          <Route path="/review" element={<Review />} />
          <Route path="/results" element={<TestResults />} />
          <Route path="/phong-thi/ket-qua/:attemptId" element={<MockExamResult />} />
          <Route path="/instructors" element={<Instructors />} />
          <Route path="/account/password" element={<ChangePassword />} />
          <Route element={<LevelGate />}>
            <Route path="/levels/:levelId" element={<LevelLessons />} />
          </Route>
        </Route>

        <Route element={<RequireStaff />}>
          <Route path="/admin/attendance" element={<AdminClassroom />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="levels" element={<AdminLevels />} />
            <Route path="levels/:levelId" element={<AdminLevelDetail />} />
            <Route path="levels/:levelId/lessons/:lessonId" element={<AdminLessonEditor />} />
            <Route path="tests" element={<AdminTests />} />
            <Route path="mock-exams" element={<AdminMockExams />} />
            <Route path="mock-exams/:examId" element={<AdminMockExams />} />
            <Route path="mock-exams/:examId/:view" element={<AdminMockExams />} />
            <Route path="instructors" element={<AdminInstructors />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="roadmap" element={<AdminRoadmap />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="tuition" element={<AdminTuition />} />
            <Route path="course-locks" element={<AdminCourseLocks />} />
            <Route path="backup" element={<AdminBackup />} />
            <Route path="guide" element={<AdminGuide />} />
            <Route path="typography" element={<AdminTypography />} />
            <Route path="homepage" element={<AdminHomepage />} />
            <Route path="schedule" element={<AdminHomepage scheduleOnly />} />
            <Route path="consultations" element={<AdminConsultations />} />
            <Route path="tutoring" element={<AdminTutoring />} />
            <Route path="library" element={<AdminLibrary />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="online-rooms" element={<AdminOnlineRooms />} />
            <Route path="policies" element={<AdminPolicies />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
        </Route>
      </Route>

    </Routes>
    </Suspense>
    </ErrorBoundary>
    <TitleSync />
    <Analytics />
    </>
  );
}
