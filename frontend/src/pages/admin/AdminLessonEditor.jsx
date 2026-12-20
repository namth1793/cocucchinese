import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import api from '../../api/client';
import AdminLessonLayout from './AdminLessonLayout';
import AdminHtmlPages from './AdminHtmlPages';

// Chỉ còn 2 tab: thông tin bài + tải bài HTML tương tác. Các tab cũ (Từ vựng, Chữ Hán, PPT...) đã bỏ.
const TABS = [
  { key: 'layout', label: 'Thông tin bài học', Component: AdminLessonLayout },
  { key: 'html', label: 'Bài học HTML', Component: AdminHtmlPages }
];

export default function AdminLessonEditor() {
  const { levelId, lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  // Tab đang mở nằm trên URL (?tab=...) để tải lại trang/gửi link vẫn mở đúng tab.
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === searchParams.get('tab')) ? searchParams.get('tab') : 'layout';
  const setTab = (key) => setSearchParams({ tab: key }, { replace: true });

  useEffect(() => {
    api.get(`/lessons/${lessonId}`).then((res) => setLesson(res.data));
  }, [lessonId]);

  const ActiveComponent = TABS.find((t) => t.key === tab).Component;

  return (
    <div>
      <Link to={`/admin/levels/${levelId}`} className="top-back-link"><ArrowLeft size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Danh sách bài học</Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 6, marginBottom: 14 }}>
        <h2 style={{ margin: 0 }}>{lesson ? lesson.title : 'Đang tải...'}</h2>
        <a href={`/lessons/${lessonId}`} target="_blank" rel="noreferrer" className="btn-secondary" style={{ padding: '7px 12px' }}>
          <ExternalLink size={14} /> Xem như học viên
        </a>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} type="button" className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <ActiveComponent key={`${tab}-${lessonId}`} lessonId={lessonId} onSaved={setLesson} />
    </div>
  );
}
