import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import api from '../../api/client';
import CoverEditor from '../../components/CoverEditor';
import { LESSON_COVER_EDGE } from '../../components/LessonCover';

/**
 * Thông tin chung 1 bài học: tên, mô tả, nội dung giới thiệu (hiện đầu trang bài học).
 * Trang bài học chỉ còn phần bài HTML tương tác nên không còn mục sắp xếp các phần.
 */
export default function AdminLessonLayout({ lessonId, onSaved }) {
  const [form, setForm] = useState(null);
  const [coverUrl, setCoverUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/lessons/${lessonId}`).then((res) => {
      const l = res.data;
      setCoverUrl(l.coverUrl || null);
      setForm({ title: l.title || '', description: l.description || '', content: l.content || '', order: l.order ?? 1, published: l.published !== false });
    });
  }, [lessonId]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put(`/lessons/${lessonId}`, {
        ...form,
        title: form.title.trim(),
        order: Number(form.order) || 1
      });
      // Ô để trống được máy chủ viết sẵn: đưa chữ vào form để admin sửa tiếp.
      const next = { ...form, description: data.description || '', content: data.content || '' };
      const wrote = next.description !== form.description || next.content !== form.content;
      setForm(next);
      setMessage(wrote ? 'Đã lưu và viết sẵn mô tả. Bạn xem lại, sửa rồi lưu lần nữa nhé.' : 'Đã lưu - trang bài học của học viên đã được cập nhật.');
      if (onSaved) onSaved(data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Lưu thất bại, vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  // Viết lại cả 2 ô, chỉ đưa vào form - chưa lưu nên bỏ đi được.
  const rewrite = async () => {
    setWriting(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post(`/lessons/${lessonId}/seo-draft`, { title: form.title.trim() });
      setForm((f) => ({ ...f, description: data.description, content: data.content }));
      setMessage('Đã viết xong. Bạn xem lại, sửa rồi bấm "Lưu thay đổi".');
    } catch (err) {
      setError(err?.response?.data?.error || 'Chưa viết được, vui lòng thử lại.');
    } finally {
      setWriting(false);
    }
  };

  if (!form) return <p className="empty-state">Đang tải...</p>;

  return (
    <form onSubmit={save} className="lesson-layout-grid">
      <div className="admin-form" style={{ maxWidth: 'none' }}>
        <h3 style={{ marginTop: 0 }}>Thông tin bài học</h3>
        <CoverEditor
          level={{ id: lessonId, name: form.title, code: 'Chưa có ảnh', coverUrl }}
          endpoint={`/lessons/${lessonId}/cover`}
          autoEndpoint={`/lessons/${lessonId}/cover/auto`}
          maxEdge={LESSON_COVER_EDGE}
          onChanged={(l) => setCoverUrl(l.coverUrl || null)}
          label="Ảnh bìa của bài"
          hint="Bài có file HTML được web tự tạo ảnh. Bạn tải ảnh của mình lên thì web giữ ảnh của bạn."
        />
        <div className="form-field">
          <label>Tên bài học</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="form-field">
          <label>Thứ tự bài trong khoá</label>
          <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
        </div>
        <div className="form-field">
          <label>Mô tả ngắn (hiện ở lộ trình khoá học và trên Google)</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <small style={{ color: 'var(--muted)' }}>
            {form.description.trim().length} ký tự, nên khoảng 120–160. Để trống ô này hoặc ô dưới rồi bấm Lưu, web sẽ viết sẵn theo nội dung bài.
          </small>
        </div>
        <div className="form-field">
          <label>Nội dung / giới thiệu bài học (hiện ở đầu trang bài, giữ nguyên xuống dòng)</label>
          <textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="VD: Mục tiêu bài học, kiến thức trọng tâm, hướng dẫn học..." />
        </div>
        <label className="check-label">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Xuất bản bài học
        </label>
      </div>

      <div className="lesson-layout-actions">
        <button type="button" className="btn-secondary" onClick={rewrite} disabled={writing || saving}>
          <Sparkles size={15} /> {writing ? 'Đang viết...' : 'Viết lại mô tả'}
        </button>
        {error && <div className="form-error">{error}</div>}
        {message && <span className="save-ok"><Check size={15} /> {message}</span>}
        <button type="submit" className="btn-primary" disabled={saving || writing}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
      </div>
    </form>
  );
}
