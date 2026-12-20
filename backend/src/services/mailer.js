/**
 * Gửi email qua API HTTP (không dùng SMTP vì Railway gói Hobby chặn cổng SMTP).
 * Chọn nhà cung cấp theo biến môi trường có trong backend/.env:
 *   - BREVO_API_KEY  (brevo.com, miễn phí 300 mail/ngày, chỉ cần xác minh 1 địa chỉ
 *                     người gửi - dùng được cả Gmail, không bắt buộc có tên miền)
 *   - RESEND_API_KEY (resend.com, cần xác minh tên miền để gửi tới mọi người)
 * MAIL_FROM: địa chỉ người gửi đã xác minh, MAIL_FROM_NAME: tên hiển thị (mặc định "HSK 360").
 * Không khai báo gì -> isConfigured() = false (dev: in nội dung mail ra console).
 */
const axios = require('axios');

const FROM = () => process.env.MAIL_FROM || '';
const FROM_NAME = () => process.env.MAIL_FROM_NAME || 'HSK 360';

function provider() {
  if (process.env.BREVO_API_KEY && FROM()) return 'brevo';
  if (process.env.RESEND_API_KEY && FROM()) return 'resend';
  return null;
}

function isConfigured() {
  return !!provider();
}

/** to: 1 email, danh sách email, hoặc chuỗi nhiều email ngăn bởi dấu phẩy. */
async function sendMail({ to, subject, html, text }) {
  const p = provider();
  const list = [...new Set((Array.isArray(to) ? to : String(to || '').split(',')).map((x) => String(x).trim()).filter(Boolean))];
  if (p === 'brevo') {
    await axios.post('https://api.brevo.com/v3/smtp/email', {
      sender: { email: FROM(), name: FROM_NAME() },
      to: list.map((email) => ({ email })),
      subject, htmlContent: html, textContent: text
    }, { headers: { 'api-key': process.env.BREVO_API_KEY }, timeout: 15000 });
    return;
  }
  if (p === 'resend') {
    await axios.post('https://api.resend.com/emails', {
      from: `${FROM_NAME()} <${FROM()}>`, to: list, subject, html, text
    }, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, timeout: 15000 });
    return;
  }
  // Chưa cấu hình: chỉ in ra console để thử ở máy dev.
  console.log(`[mailer] (chưa cấu hình gửi mail) To: ${list.join(', ')}\nSubject: ${subject}\n${text}`);
}

module.exports = { sendMail, isConfigured };
