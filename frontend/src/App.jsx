import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { RequireAuth, RequireStaff } from './components/RequireAuth';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import OrderStatus from './pages/OrderStatus';
import PublicLayout from './components/PublicLayout';
import { LessonGate, LevelGate } from './components/CourseGate';
import Dashboard from './pages/Dashboard';
import LevelLessons from './pages/LevelLessons';
import LessonHome from './pages/LessonHome';
import SlideViewer from './pages/SlideViewer';
import Vocabulary from './pages/Vocabulary';
import Dialogues from './pages/Dialogues';
import Characters from './pages/Characters';
import Flashcards from './pages/Flashcards';
import Grammar from './pages/Grammar';
import Games from './pages/Games';
import MatchGame from './pages/games/MatchGame';
import ArrangeGame from './pages/games/ArrangeGame';
import QuizGame from './pages/games/QuizGame';
import ListenGame from './pages/games/ListenGame';
import MemoryGame from './pages/games/MemoryGame';
import BuildSentenceGame from './pages/games/BuildSentenceGame';
import Reading from './pages/Reading';
import Listening from './pages/Listening';
import Shadowing from './pages/Shadowing';
import Speaking from './pages/Speaking';
import Translate from './pages/Translate';
import Writing from './pages/Writing';
import VideoLearning from './pages/VideoLearning';
import LessonResult from './pages/LessonResult';
import Review from './pages/Review';
import Instructors from './pages/Instructors';
import ExamViewer from './pages/ExamViewer';

import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import AdminLevels from './pages/admin/AdminLevels';
import AdminLevelDetail from './pages/admin/AdminLevelDetail';
import AdminLessonEditor from './pages/admin/AdminLessonEditor';
import AdminInstructors from './pages/admin/AdminInstructors';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStudents from './pages/admin/AdminStudents';
import AdminTuition from './pages/admin/AdminTuition';
import AdminCourseLocks from './pages/admin/AdminCourseLocks';
import TuitionPage from './pages/TuitionPage';
import AdminGuide from './pages/admin/AdminGuide';
import AdminTypography from './pages/admin/AdminTypography';
import AdminHomepage from './pages/admin/AdminHomepage';
import AdminConsultations from './pages/admin/AdminConsultations';
import AdminLibrary from './pages/admin/AdminLibrary';
import AdminTests from './pages/admin/AdminTests';
import AdminClassroom from './pages/admin/AdminClassroom';
import TestViewer from './pages/TestViewer';
import TestResults, { TestResultView } from './pages/TestResults';
import HtmlLessonViewer, { HtmlLessonList } from './pages/HtmlLesson';
import LessonDocuments from './pages/LessonDocuments';
import ChangePassword from './pages/ChangePassword';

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
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dat-lai-mat-khau" element={<ResetPassword />} />
      <Route path="/register" element={<Navigate to="/courses" replace />} />

      <Route element={<PublicLayout />}>
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<CourseDetail />} />
        <Route path="/order/:code" element={<OrderStatus />} />
      </Route>

      <Route path="/" element={<RootShell />}>
        <Route index element={<RootIndex />} />
      </Route>

      {/* Trang học: bài học thử (bài 1-2 mỗi khoá) mở cho cả khách - quyền thật do backend kiểm tra */}
      <Route path="/tests/:testId" element={<TestViewer />} />
      {/* Điểm danh công khai ở menu trang chủ: file HTML tự có mật khẩu riêng */}
      <Route path="/diem-danh" element={<AdminClassroom isPublic />} />
      {/* Trang học phí từng khoá (file HTML admin tải lên), gửi đường dẫn cho phụ huynh */}
      <Route path="/hoc-phi/:slug" element={<TuitionPage />} />
      <Route element={<LessonGate banner={false} />}>
        {/* Bài học HTML xem toàn màn hình (ngoài khung Layout) */}
        <Route path="/lessons/:lessonId/html/:pageId" element={<HtmlLessonViewer />} />
      </Route>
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
          <Route path="/review" element={<Review />} />
          <Route path="/results" element={<TestResults />} />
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
            <Route path="instructors" element={<AdminInstructors />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="tuition" element={<AdminTuition />} />
            <Route path="course-locks" element={<AdminCourseLocks />} />
            <Route path="guide" element={<AdminGuide />} />
            <Route path="typography" element={<AdminTypography />} />
            <Route path="homepage" element={<AdminHomepage />} />
            <Route path="consultations" element={<AdminConsultations />} />
            <Route path="library" element={<AdminLibrary />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
