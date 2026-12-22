import { useEffect, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { formatVnd } from '../constants/enrollment';

export function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) { /* trình duyệt không cho phép - người dùng tự copy */ }
  };
  return (
    <div className="pay-row">
      <span className="pay-label">{label}</span>
      <span className="pay-value">{value}</span>
      <button type="button" className="pay-copy" onClick={copy} aria-label={`Sao chép ${label}`}>
        {copied ? 'Đã chép' : <Copy size={14} />}
      </button>
    </div>
  );
}

/**
 * Mã VietQR (do server tạo, đã có số tiền + nội dung CK = mã đơn): quét bằng app ngân hàng là
 * tự điền đủ. Trên điện thoại không quét được màn hình của chính mình nên có nút lưu ảnh để
 * mở trong app ngân hàng (mục quét QR -> chọn ảnh).
 */
export function PayQr({ payload, code, amount, bankName }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(payload, { errorCorrectionLevel: 'M', margin: 2, width: 560, color: { dark: '#111111', light: '#ffffff' } })
      .then((url) => { if (alive) setSrc(url); })
      .catch(() => { if (alive) setSrc(''); });
    return () => { alive = false; };
  }, [payload]);
  if (!src) return null;
  return (
    <div className="pay-qr">
      <img src={src} alt={`Mã QR chuyển khoản ${formatVnd(amount)} cho đơn ${code}`} width={220} height={220} />
      <div className="pay-qr-text">
        <b>Quét mã bằng app ngân hàng</b>
        <span>Số tiền và nội dung <b>{code}</b> đã điền sẵn{bankName ? ` (tài khoản ${bankName})` : ''}. Kiểm tra lại rồi bấm chuyển.</span>
        <a href={src} download={`QR-${code}.png`} className="btn-secondary pay-qr-save"><Download size={15} /> Lưu ảnh QR</a>
      </div>
    </div>
  );
}
