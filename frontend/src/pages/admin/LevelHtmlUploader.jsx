import { useRef, useState } from 'react';
import { CheckCircle2, Upload, XCircle } from 'lucide-react';
import api from '../../api/client';

const isHtml = (f) => /\.html?$/i.test(f.name);
/** Tên bài lấy theo tên file: bỏ đuôi, đổi _ thành khoảng trắng (admin đổi lại được ở danh sách bài). */
const titleOf = (name) => name.replace(/\.html?$/i, '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();

/** Số bài ghi trong tên file: "Bài 3 - ...", "bai_3", hoặc số đứng đầu tên "03. ...". Không có thì null. */
const lessonNumberOf = (name) => {
  const s = titleOf(name).normalize('NFC');
  const m = /(?:^|[^\p{L}])b[àa]i\s*(\d+)/iu.exec(s) || /^(\d+)(?!\d)/.exec(s);
  return m ? Number(m[1]) : null;
};

/**
 * Up file HTML thẳng vào 1 cấp độ (có ở MỌI cấp độ, kể cả cấp độ mới tạo): mỗi file thành 1 bài mới
 * (đánh dấu htmlOnly - học viên bấm vào bài là mở ngay file), xếp nối sau các bài đang có.
 * Thư mục ngữ pháp (grammar) đã có sẵn tên bài: file ghi số bài thì vào đúng bài đó, không tạo bài mới.
 * Không giới hạn số file; các file được tải lần lượt để không quá tải máy chủ.
 */
export default function LevelHtmlUploader({ levelId, grammar = false, onDone }) {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [items, setItems] = useState([]); // { name, status: 'wait'|'up'|'ok'|'err', msg }
  const [busy, setBusy] = useState(false);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    const good = files.filter(isHtml).sort((a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }));
    const bad = files.filter((f) => !isHtml(f));
    if (!good.length && !bad.length) return;
    const list = [
      ...good.map((f) => ({ name: f.name, status: 'wait' })),
      ...bad.map((f) => ({ name: f.name, status: 'err', msg: 'Không phải file .html' }))
    ];
    setItems(list);
    if (!good.length) return;
    setBusy(true);
    const set = (i, patch) => setItems((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    let lessons = [];
    try { lessons = (await api.get('/lessons', { params: { levelId } })).data; } catch (e) { /* bắt đầu từ 0 */ }
    // Bài ngữ pháp có sẵn, xếp theo số bài; bài đã có file thì không ghi đè.
    const slots = new Map();
    if (grammar) {
      const folder = await api.get('/courses/grammar').then((r) => r.data.folders.find((f) => f.id === levelId)).catch(() => null);
      (folder?.lessons || []).filter((l) => l.grammar).forEach((l) => slots.set(Number(l.order), l));
    }
    let order = lessons.reduce((m, l) => Math.max(m, Number(l.order) || 0), 0);
    for (let i = 0; i < good.length; i += 1) {
      const file = good[i];
      set(i, { status: 'up' });
      let lesson = null;
      try {
        const slot = slots.get(lessonNumberOf(file.name));
        if (slot) {
          const pages = (await api.get('/html-pages', { params: { lessonId: slot.id } })).data;
          if (pages.length) { set(i, { status: 'err', msg: `Bài ${slot.order} đã có file. Bấm Nội dung ở bài đó để thay.` }); continue; }
          const form = new FormData();
          form.append('lessonId', slot.id);
          form.append('title', slot.title);
          form.append('file', file);
          await api.post('/html-pages', form);
          set(i, { status: 'ok', msg: `Bài ${slot.order}: ${slot.title}` });
          continue;
        }
        order += 1;
        lesson = (await api.post('/lessons', { levelId, order, title: titleOf(file.name), published: true, htmlOnly: true })).data;
        const form = new FormData();
        form.append('lessonId', lesson.id);
        form.append('title', titleOf(file.name));
        form.append('file', file);
        await api.post('/html-pages', form);
        set(i, { status: 'ok', msg: `Bài ${order}` });
      } catch (err) {
        // Up file lỗi thì xoá bài rỗng vừa tạo để danh sách không có bài trống.
        if (lesson) await api.delete(`/lessons/${lesson.id}`).catch(() => {});
        order -= lesson ? 1 : 0;
        set(i, { status: 'err', msg: err?.response?.data?.error || 'Tải lên thất bại' });
      }
    }
    setBusy(false);
    if (onDone) onDone();
  };

  const done = items.filter((x) => x.status === 'ok').length;
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <h3 style={{ marginTop: 0 }}>Up file HTML vào cấp độ này</h3>
      {grammar && (
        <p style={{ fontSize: 13, marginTop: 0 }}>
          Tên bài đã có sẵn ở danh sách bên dưới. <b>Ghi số bài vào tên file</b> (VD: <b>Bài 3.html</b>) thì file vào đúng bài số 3 và bài đó hiện ngay với học viên.
        </p>
      )}
      <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0 }}>
        Kéo thả bao nhiêu file cũng được. <b>{grammar ? 'File không ghi số bài' : 'Mỗi file'} tự thành 1 bài mới</b>, xếp tiếp sau các bài đang có (theo thứ tự tên file),
        tên bài lấy theo tên file - đổi lại được ở danh sách bài bên dưới. Học viên bấm vào bài là mở thẳng file HTML.
        Muốn thêm file vào 1 bài có sẵn: bấm <b>Nội dung</b> trên bài đó, tab <b>Bài học HTML</b>.
      </p>
      <div
        className={`drop-zone ${dragOver ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!busy) uploadFiles(e.dataTransfer.files); }}
        onClick={() => !busy && fileRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <Upload size={22} />
        <b>{busy ? `Đang tải lên ${done + 1}/${items.filter((x) => x.status !== 'err' || x.msg !== 'Không phải file .html').length}...` : 'Kéo thả file HTML vào đây hoặc bấm để chọn'}</b>
        <span>Chọn được nhiều file cùng lúc (giữ Ctrl hoặc Shift khi chọn).</span>
        <input ref={fileRef} type="file" accept=".html,.htm,text/html" multiple hidden onChange={(e) => { uploadFiles(e.target.files); e.target.value = ''; }} />
      </div>
      {items.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0 0', fontSize: 13 }}>
          {items.map((x, i) => (
            <li key={`${x.name}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 0' }}>
              {x.status === 'ok' && <CheckCircle2 size={15} color="#15803d" />}
              {x.status === 'err' && <XCircle size={15} color="#b91c1c" />}
              {(x.status === 'wait' || x.status === 'up') && <span style={{ width: 15, textAlign: 'center' }}>{x.status === 'up' ? '⏳' : '·'}</span>}
              <span>{x.name}</span>
              {x.msg && <span style={{ color: x.status === 'err' ? '#b91c1c' : 'var(--muted)' }}>— {x.msg}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
