import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import AdminCrud from '../../components/AdminCrud';
import { MENU_GROUP_OPTIONS } from '../../constants/menuGroups';
import { LEVEL_TYPE_OPTIONS, placementLabel } from '../../constants/courseCategories';

const FIELDS = [
  { name: 'code', label: 'Mã cấp độ (VD: HSK1, CONVO-BASIC)', required: true },
  { name: 'name', label: 'Tên hiển thị', required: true },
  {
    name: 'type', label: 'Loại', type: 'select', options: LEVEL_TYPE_OPTIONS, required: true,
    hint: 'Sidebar sẽ tự sắp xếp cấp độ vào đúng mục/nhóm con dựa theo Loại đã chọn.'
  },
  {
    name: 'menuGroup', label: 'Nhóm trên menu', type: 'select', options: MENU_GROUP_OPTIONS, emptyLabel: 'Tự động theo tên và loại',
    hint: 'Menu và trang Khoá học xếp sách vào nhóm này. Sách nhiều tập (cùng tên, khác số tập) tự gộp thành 1 dòng.'
  },
  { name: 'order', label: 'Thứ tự trong nhóm', type: 'number' }
];

const COLUMNS = [
  { key: 'code', label: 'Mã' },
  { key: 'name', label: 'Tên' },
  { key: 'type', label: 'Loại' },
  { key: 'placement', label: 'Vị trí ở sidebar', render: (item) => placementLabel(item) },
  { key: 'order', label: 'TT' }
];

export default function AdminLevels() {
  return (
    <AdminCrud
      title="Quản lý cấp độ / khoá học"
      hint="Form dưới đây chỉ sửa thông tin cấp độ (mã, tên, loại, thứ tự). Để sửa bài học, từ vựng, ngữ pháp... bấm 'Nội dung' trên từng dòng."
      endpoint="/levels"
      fields={FIELDS}
      listColumns={COLUMNS}
      renderRowExtra={(item) => (
        <Link to={`/admin/levels/${item.id}`} className="btn-secondary">
          <BookOpen size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Nội dung
        </Link>
      )}
    />
  );
}
