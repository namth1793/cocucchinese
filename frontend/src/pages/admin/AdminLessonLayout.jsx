import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/client';
import LessonVideo from '../../components/LessonVideo';
import { parseLessonVideo } from '../../utils/lessonVideo';

/**
 * Thông tin chung 1 bài học: tên, mô tả, nội dung giới thiệu (hiện đầu trang bài học).
 * Trang bài học chỉ còn phần bài HTML tương tác nên không còn mục sắp xếp các phần.
 */
export default function AdminLessonLayout({ lessonId, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/lessons/${lessonId}`).then((res) => {
      const l = res.data;
      setForm({ title: l.title || '', description: l.description || '', content: l.content || '', videoUrl: l.videoUrl || '', order: l.order ?? 1, published: l.published !== false });
    });
  }, [lessonId]);

  const video = parseLessonVideo(form?.videoUrl);
  const badVideo = !!form?.videoUrl.trim() && !video;

  const save = async (e) => {
    e.preventDefault();
    if (badVideo) {
      setMessage('');
      setError('Chưa lưu: ô Video bài giảng không phải link YouTube hoặc Bunny Stream.');
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put(`/lessons/${lessonId}`, {
        ...form,
        title: form.title.trim(),
        videoUrl: video ? video.url : '',
        order: Number(form.order) || 1
      });
      setForm((f) => ({ ...f, videoUrl: data.videoUrl || '' }));
      setMessage('Đã lưu - trang bài học của học viên đã được cập nhật.');
      if (onSaved) onSaved(data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Lưu thất bại, vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="empty-state">Đang tải...</p>;

  return (
    <form onSubmit={save} className="lesson-layout-grid">
      <div className="admin-form" style={{ maxWidth: 'none' }}>
        <h3 style={{ marginTop: 0 }}>Thông tin bài học</h3>
        <div className="form-field">
          <label>Tên bài học</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="form-field">
          <label>Thứ tự bài trong khoá</label>
          <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
        </div>
        <div className="form-field">
          <label>Mô tả ngắn (hiện ở lộ trình khoá học)</label>
          <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="form-field">
          <label>Nội dung / giới thiệu bài học (hiện ở đầu trang bài, giữ nguyên xuống dòng)</label>
          <textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="VD: Mục tiêu bài học, kiến thức trọng tâm, hướng dẫn học..." />
        </div>
        <div className="form-field">
          <label>Video bài giảng (hiện phía trên bài tương tác, để trống nếu không có)</label>
          <textarea rows={2} value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="Dán link YouTube, hoặc link / mã nhúng (Embed) của Bunny Stream" />
          {badVideo && <div className="form-error">Không nhận ra video. Hãy dán link YouTube, hoặc mã ở khung Embed của Bunny Stream.</div>}
          {video && <span className="save-ok"><Check size={15} /> Đã nhận video {video.provider}</span>}
          {video && <LessonVideo url={video.url} title={form.title} />}
        </div>
        <label className="check-label">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Xuất bản bài học
        </label>
      </div>

      <div className="lesson-layout-actions">
        {error && <div className="form-error">{error}</div>}
        {message && <span className="save-ok"><Check size={15} /> {message}</span>}
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
      </div>
    </form>
  );
}
