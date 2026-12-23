import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import api from '../api/client';

const time = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const KIND = { import: 'Bản gốc lúc chuyển', auto: 'Tự động', manual: 'Trước khi khôi phục / quay lại' };
const LABELS = [
  ['students', 'học viên'], ['classes', 'lớp'], ['inClasses', 'học sinh trong lớp'], ['attendanceDays', 'buổi điểm danh'],
  ['consulting', 'khách tư vấn'], ['tutoring', 'học viên gia sư'], ['accounts', 'tài khoản']
];
const describe = (s) => LABELS.filter(([k]) => s[k]).map(([k, l]) => `${s[k]} ${l}`).join(', ') || 'trống';

/** Nơi lưu dữ liệu điểm danh: chuyển từ Firebase về máy chủ web, xem và khôi phục bản sao lưu (chỉ quản trị chính). */
export default function ClassroomStore({ onChanged }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [all, setAll] = useState(false);

  const fail = (e) => setError(e.response?.data?.error || 'Có lỗi, vui lòng thử lại.');
  useEffect(() => { api.get('/classroom/store').then((r) => setData(r.data)).catch(fail); }, []);

  const run = async (question, path, message) => {
    if (!window.confirm(question)) return;
    setBusy(true); setError(''); setDone('');
    try {
      const { data: next } = await api.post(path);
      setData(next);
      setDone(message(next));
      onChanged();
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  const download = async (b) => {
    setError('');
    try {
      const { data: blob } = await api.get(`/classroom/store/backups/${b.id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href: url, download: `sao-luu-diem-danh-${b.createdAt.slice(0, 16).replace(/[:T]/g, '-')}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError('Không tải được bản sao lưu.'); }
  };

  const onServer = data?.mode === 'server';
  const backups = data ? (all ? data.backups : data.backups.slice(0, 5)) : [];
  return (
    <section className="classroom-store">
      <h3>Nơi lưu dữ liệu</h3>
      {error && <p className="classroom-msg is-error" role="alert">{error}</p>}
      {done && <p className="classroom-msg" role="status">{done}</p>}
      {data && !onServer && (
        <>
          <p className="classroom-panel-note">Dữ liệu đang nằm ở kho Firebase trong file HTML. Bấm nút dưới để web sao lưu, chép về máy chủ và đối chiếu. Kho cũ giữ nguyên, không bị xoá. Sau khi chuyển, phải đăng nhập tài khoản quản trị hoặc giáo viên mới mở được trang điểm danh. Nhắc mọi người đóng trang điểm danh trước khi bấm.</p>
          <button type="button" className="btn-primary btn-block" disabled={busy} onClick={() => run(
            'Chuyển dữ liệu điểm danh về máy chủ web? Mọi máy đang mở trang điểm danh cần tải lại trang sau khi chuyển.',
            '/classroom/store/import', (d) => `Đã chuyển và đối chiếu khớp: ${describe(d.summary)}.`
          )}>{busy ? 'Đang chuyển, đừng đóng trang...' : 'Sao lưu và chuyển về máy chủ web'}</button>
        </>
      )}
      {onServer && (
        <>
          <p className="classroom-panel-note"><b>Đang lưu trên máy chủ web</b> từ {time(data.importedAt)}. Lúc chuyển: {describe(data.summary)}. Hiện tại: {describe(data.now)}.</p>
          {data.oldChanged && <p className="classroom-msg is-error">Kho cũ có thay đổi sau lúc chuyển: có máy vẫn dùng trang mở từ trước. Hãy tải lại trang điểm danh ở mọi máy và kiểm tra phần vừa nhập.</p>}
        </>
      )}
      {backups.length > 0 && <h4>Bản sao lưu</h4>}
      {backups.map((b) => (
        <div key={b.id} className="html-page-row">
          <div className="html-page-main">
            <b className="classroom-row-title">{time(b.createdAt)} · {KIND[b.kind]}</b>
            <span className="html-page-meta">{describe(b.summary)}</span>
          </div>
          <div className="html-page-actions">
            {onServer && <button type="button" className="btn-secondary" disabled={busy} onClick={() => run(
              `Đưa dữ liệu điểm danh về bản ${time(b.createdAt)}? Bản hiện tại được sao lưu trước.`,
              `/classroom/store/backups/${b.id}/restore`, () => 'Đã khôi phục.'
            )}><RotateCcw size={14} /> Khôi phục</button>}
            <button type="button" className="btn-secondary" title="Tải về" aria-label="Tải bản sao lưu về" onClick={() => download(b)}><Download size={14} /></button>
          </div>
        </div>
      ))}
      {data && data.backups.length > 5 && !all && <button type="button" className="btn-secondary" onClick={() => setAll(true)}>Xem tất cả {data.backups.length} bản</button>}
      {onServer && <button type="button" className="classroom-back" disabled={busy} onClick={() => run(
        'Quay lại kho Firebase? Những gì nhập sau lúc chuyển sẽ KHÔNG có ở kho cũ (vẫn còn trong bản sao lưu).',
        '/classroom/store/back', () => 'Đã quay lại kho Firebase.'
      )}>Quay lại kho Firebase</button>}
    </section>
  );
}
