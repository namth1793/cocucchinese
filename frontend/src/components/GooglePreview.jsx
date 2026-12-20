import { useState } from 'react';

/**
 * Khung "xem trước trên Google" + ô nhập tiêu đề / mô tả SEO có đếm ký tự (xanh = độ dài đẹp).
 * Google thường cắt tiêu đề ~60 ký tự, mô tả ~160 ký tự.
 */
const TITLE = { min: 30, max: 60 };
const DESC = { min: 120, max: 160 };

function lenState(n, { min, max }) {
  if (!n) return { color: '#6b7280', text: 'trống - sẽ tự tạo' };
  if (n < min) return { color: '#b45309', text: 'hơi ngắn' };
  if (n > max) return { color: '#b91c1c', text: 'quá dài, Google sẽ cắt bớt' };
  return { color: '#15803d', text: 'độ dài đẹp' };
}

export function SeoCounter({ value, limits }) {
  const n = (value || '').length;
  const s = lenState(n, limits);
  return <small style={{ color: s.color, fontWeight: 600 }}>{n}/{limits.max} ký tự · {s.text}</small>;
}

export function GooglePreview({ title, description, url }) {
  const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: '12px 14px', background: '#fff', fontFamily: 'Arial, sans-serif', maxWidth: 620 }}>
      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 6, fontWeight: 700, letterSpacing: '.04em' }}>XEM TRƯỚC TRÊN GOOGLE</div>
      <div style={{ fontSize: 13, color: '#202124', marginBottom: 2 }}>{url}</div>
      <div style={{ fontSize: 19, color: '#1a0dab', lineHeight: 1.3, marginBottom: 3 }}>{cut(title || '(chưa có tiêu đề)', 65)}</div>
      <div style={{ fontSize: 14, color: '#4d5156', lineHeight: 1.5 }}>{cut(description || '(chưa có mô tả - Google sẽ tự lấy một đoạn trong trang)', 165)}</div>
    </div>
  );
}

/** Ô tiêu đề + mô tả SEO + xem trước - dùng cho khoá học và trang chủ. */
export function SeoFields({ title, description, onTitle, onDescription, autoTitle, autoDescription, url }) {
  return (
    <div className="seo-fields">
      <div className="form-field">
        <label>Tiêu đề trên Google (không bắt buộc)</label>
        <input value={title || ''} onChange={(e) => onTitle(e.target.value)} maxLength={80} placeholder={autoTitle} />
        <SeoCounter value={title} limits={TITLE} />
      </div>
      <div className="form-field">
        <label>Mô tả trên Google (không bắt buộc)</label>
        <textarea rows={3} value={description || ''} onChange={(e) => onDescription(e.target.value)} maxLength={200} placeholder={autoDescription} />
        <SeoCounter value={description} limits={DESC} />
      </div>
      <GooglePreview title={title || autoTitle} description={description || autoDescription} url={url} />
      <small className="field-hint" style={{ display: 'block', marginTop: 6 }}>
        Mẹo: đưa từ khoá người học hay tìm (VD "học tiếng Trung HSK 3 online") vào đầu tiêu đề. Để trống thì web tự tạo như phần chữ mờ.
      </small>
    </div>
  );
}

export const SEO_LIMITS = { TITLE, DESC };

/** Khung gập/mở cho phần SEO - chỉ quyết định mở sẵn lúc vào trang (không tự đóng khi xoá hết chữ). */
export function SeoBox({ defaultOpen, summary, children }) {
  const [open] = useState(!!defaultOpen);
  return <details className="seo-box" open={open}><summary>{summary}</summary>{children}</details>;
}
