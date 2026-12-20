import { useEffect, useRef, useState } from 'react';
import { Bold, Download, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Pilcrow, Quote, RemoveFormatting, Underline } from 'lucide-react';
import api from '../api/client';
import { assetUrl } from '../utils/assetUrl';

/**
 * Khung soạn bài đơn giản (như Word): gõ trực tiếp, bấm nút trên thanh công cụ để định dạng.
 * Ảnh: bấm "Chèn ảnh" -> chọn file -> nhập chú thích (giúp SEO). Bấm đúp vào ảnh để sửa chú thích.
 * Dán chữ từ Word / web: chỉ giữ chữ (bỏ định dạng rác) để bài gọn và chuẩn.
 */
export default function RichEditor({ value, onChange }) {
  const ref = useRef(null);
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [docs, setDocs] = useState([]);
  const lastHtml = useRef('');
  useEffect(() => { api.get('/library/public').then((r) => setDocs(r.data || [])).catch(() => {}); }, []);

  // Chỉ nạp nội dung từ ngoài vào khi khác (tránh nhảy con trỏ khi đang gõ).
  useEffect(() => {
    if (ref.current && value !== lastHtml.current) {
      ref.current.innerHTML = value || '<p><br></p>';
      lastHtml.current = value;
    }
  }, [value]);

  const emit = () => {
    const html = ref.current.innerHTML;
    lastHtml.current = html;
    onChange(html);
  };
  const cmd = (name, arg) => {
    ref.current.focus();
    document.execCommand(name, false, arg);
    emit();
  };
  const block = (tag) => cmd('formatBlock', tag);

  const addLink = () => {
    const sel = window.getSelection();
    if (!sel || !sel.toString()) { window.alert('Bôi đen chữ cần gắn link trước, rồi bấm "Chèn link".'); return; }
    const url = (window.prompt('Nhập link (VD: /courses/... cho trang trong web, hoặc https://...):', '/courses') || '').trim();
    if (!url) return;
    if (!/^(\/|https?:\/\/|mailto:|tel:)/i.test(url)) {
      window.alert('Link phải bắt đầu bằng "/" (trang trong web) hoặc "https://" (trang khác).');
      return;
    }
    cmd('createLink', url);
  };

  const savedRange = useRef(null);
  const pickImage = () => {
    const sel = window.getSelection();
    savedRange.current = sel && sel.rangeCount ? sel.getRangeAt(0) : null;
    fileRef.current?.click();
  };
  const uploadImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const alt = window.prompt('Chú thích ảnh (mô tả ảnh có gì - giúp Google hiểu ảnh):', '') || '';
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/posts/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      ref.current.focus();
      if (savedRange.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange.current); }
      const safeAlt = alt.replace(/"/g, '&quot;').replace(/</g, '&lt;');
      document.execCommand('insertHTML', false, `<img src="${assetUrl(data.url)}" alt="${safeAlt}"><p><br></p>`);
      emit();
    } catch (err) {
      window.alert(err?.response?.data?.error || 'Tải ảnh thất bại');
    } finally {
      setBusy(false);
    }
  };

  // Chèn "Link tải: Tại đây" tới 1 tài liệu đang công khai trong Kho tài liệu (đếm lượt tải như trang Tài liệu).
  const insertDownload = (id) => {
    const doc = docs.find((d) => d.id === id);
    if (!doc) return;
    ref.current.focus();
    if (savedRange.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange.current); }
    const href = `${api.defaults.baseURL}/library/${doc.id}/download`;
    const name = doc.title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    document.execCommand('insertHTML', false, `<p><strong>📥 Link tải ${name}:</strong> <a href="${href}">Tại đây</a></p><p><br></p>`);
    emit();
  };

  const onDoubleClick = (e) => {
    if (e.target.tagName !== 'IMG') return;
    const alt = window.prompt('Chú thích ảnh:', e.target.getAttribute('alt') || '');
    if (alt !== null) { e.target.setAttribute('alt', alt); emit(); }
  };

  const onPaste = (e) => {
    const text = e.clipboardData?.getData('text/plain');
    if (text === undefined) return;
    e.preventDefault();
    const html = text.split(/\n{2,}|\r\n\r\n/).map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`).join('');
    document.execCommand('insertHTML', false, html);
    emit();
  };

  const B = ({ title, onClick, children }) => (
    <button type="button" title={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{children}<span>{title}</span></button>
  );

  return (
    <div className="rte">
      <div className="rte-bar">
        <B title="Đoạn văn" onClick={() => block('p')}><Pilcrow size={16} /></B>
        <B title="Tiêu đề lớn" onClick={() => block('h2')}><Heading2 size={16} /></B>
        <B title="Tiêu đề nhỏ" onClick={() => block('h3')}><Heading3 size={16} /></B>
        <B title="In đậm" onClick={() => cmd('bold')}><Bold size={16} /></B>
        <B title="Nghiêng" onClick={() => cmd('italic')}><Italic size={16} /></B>
        <B title="Gạch chân" onClick={() => cmd('underline')}><Underline size={16} /></B>
        <B title="Danh sách" onClick={() => cmd('insertUnorderedList')}><List size={16} /></B>
        <B title="Danh sách số" onClick={() => cmd('insertOrderedList')}><ListOrdered size={16} /></B>
        <B title="Trích dẫn" onClick={() => block('blockquote')}><Quote size={16} /></B>
        <B title="Chèn link" onClick={addLink}><Link2 size={16} /></B>
        <B title={busy ? 'Đang tải ảnh...' : 'Chèn ảnh'} onClick={pickImage}><ImagePlus size={16} /></B>
        <B title="Bỏ định dạng" onClick={() => cmd('removeFormat')}><RemoveFormatting size={16} /></B>
        <label className="rte-select" title="Chèn link tải tài liệu (lấy từ Kho tài liệu, mục đang công khai)">
          <Download size={16} />
          <select
            value=""
            onMouseDown={() => { const sel = window.getSelection(); savedRange.current = sel && sel.rangeCount ? sel.getRangeAt(0) : null; }}
            onChange={(e) => insertDownload(e.target.value)}
          >
            <option value="">Chèn link tải tài liệu...</option>
            {docs.length === 0 && <option value="" disabled>(Kho tài liệu chưa có tài liệu công khai)</option>}
            {docs.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
          </select>
        </label>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={uploadImage} />
      </div>
      <div
        ref={ref}
        className="rte-area post-content"
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        onPaste={onPaste}
        onDoubleClick={onDoubleClick}
        data-placeholder="Gõ nội dung bài viết ở đây..."
      />
    </div>
  );
}
