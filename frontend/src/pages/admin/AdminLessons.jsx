import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare } from 'lucide-react';
import api from '../../api/client';
import AdminCrud from '../../components/AdminCrud';
import { LessonCoverCell } from '../../components/LessonCover';

/** levelId: khi truyền vào, khoá danh sách theo đúng cấp độ đó (dùng trong trang chi tiết cấp độ), ẩn ô chọn cấp độ. */
export default function AdminLessons({ levelId: lockedLevelId, grammar = false }) {
  const [levels, setLevels] = useState([]);
  // Thư mục ngữ pháp: bài nào đã có file (học viên thấy), bài nào còn chờ.
  const [ready, setReady] = useState(new Set());
  useEffect(() => {
    if (!grammar) return;
    api.get('/courses/grammar').then((res) => {
      const folder = res.data.folders.find((f) => f.id === lockedLevelId);
      setReady(new Set((folder?.lessons || []).filter((l) => l.ready).map((l) => l.id)));
    }).catch(() => {});
  }, [grammar, lockedLevelId]);

  useEffect(() => { if (!lockedLevelId) api.get('/levels').then((res) => setLevels(res.data)); }, [lockedLevelId]);

  const levelOptions = levels.map((l) => ({ value: l.id, label: `${l.code} - ${l.name}` }));
  const levelName = (id) => levels.find((l) => l.id === id)?.code || id;

  const fields = [
    ...(lockedLevelId ? [] : [{ name: 'levelId', label: 'Thuộc cấp độ', type: 'select', options: levelOptions, required: true }]),
    { name: 'order', label: 'Thứ tự bài', type: 'number' },
    { name: 'title', label: 'Tiêu đề bài học (VD: Bài 1: 你好 - Xin chào)', required: true },
    { name: 'description', label: 'Mô tả ngắn', type: 'textarea' },
    { name: 'published', label: 'Xuất bản', type: 'boolean' }
  ];

  const columns = [
    { key: 'coverUrl', label: 'Ảnh bìa', render: (item) => <LessonCoverCell lesson={item} /> },
    { key: 'title', label: 'Tiêu đề' },
    ...(lockedLevelId ? [] : [{ key: 'levelId', label: 'Cấp độ', render: (item) => levelName(item.levelId) }]),
    ...(grammar ? [{ key: 'file', label: 'File HTML', render: (item) => (ready.has(item.id) ? 'Đã có' : 'Chờ file') }] : []),
    { key: 'published', label: 'Xuất bản', render: (item) => (item.published ? 'Có' : 'Không') }
  ];

  if (!lockedLevelId && levels.length === 0) return <p className="empty-state">Đang tải danh sách cấp độ...</p>;

  return (
    <AdminCrud
      title="Quản lý bài học"
      endpoint="/lessons"
      fields={fields}
      filterKey={lockedLevelId ? undefined : undefined}
      fixedValues={lockedLevelId ? { levelId: lockedLevelId } : undefined}
      listColumns={columns}
      sortable={!!lockedLevelId}
      renderRowExtra={lockedLevelId ? (item) => (
        <Link to={`/admin/levels/${lockedLevelId}/lessons/${item.id}`} className="btn-secondary">
          <PenSquare size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Nội dung
        </Link>
      ) : undefined}
    />
  );
}
