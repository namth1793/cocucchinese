/**
 * Tạo nội dung mã VietQR (chuẩn EMVCo / NAPAS 247) cho chuyển khoản ngân hàng:
 * quét bằng app ngân hàng là tự điền số tài khoản, số tiền và nội dung chuyển khoản.
 * Tự tạo tại server, không gọi dịch vụ bên ngoài.
 */

const tlv = (id, value) => {
  const v = String(value);
  return id + String(v.length).padStart(2, '0') + v;
};

/** CRC-16/CCITT-FALSE (poly 0x1021, khởi tạo 0xFFFF) - checksum bắt buộc của mã EMVCo. */
function crc16(str) {
  let crc = 0xffff;
  for (const byte of Buffer.from(str, 'utf8')) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Nội dung CK trong mã QR chỉ nên có chữ/số không dấu (app ngân hàng hay từ chối ký tự lạ). */
const cleanInfo = (s) => String(s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 50);

/**
 * @param {object} p
 * @param {string} p.bin       mã BIN ngân hàng (VD Vietcombank 970436)
 * @param {string} p.account   số tài khoản
 * @param {number} [p.amount]  số tiền VND (bỏ trống = người chuyển tự nhập)
 * @param {string} [p.info]    nội dung chuyển khoản
 * @returns {string|null} chuỗi để vẽ thành mã QR; null nếu thiếu BIN/số tài khoản
 */
function vietQrPayload({ bin, account, amount, info }) {
  const b = String(bin || '').replace(/\D/g, '');
  const acc = String(account || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(b) || !/^[0-9A-Za-z]{4,19}$/.test(acc)) return null;
  const amt = Number.isFinite(amount) && amount > 0 ? String(Math.round(amount)) : '';
  const note = cleanInfo(info);
  let s = tlv('00', '01')
    + tlv('01', amt ? '12' : '11') // 12 = mã dùng 1 lần (có số tiền), 11 = mã tĩnh
    + tlv('38', tlv('00', 'A000000727') + tlv('01', tlv('00', b) + tlv('01', acc)) + tlv('02', 'QRIBFTTA'))
    + tlv('53', '704');
  if (amt) s += tlv('54', amt);
  s += tlv('58', 'VN');
  if (note) s += tlv('62', tlv('08', note));
  s += '6304';
  return s + crc16(s);
}

module.exports = { vietQrPayload, crc16 };
