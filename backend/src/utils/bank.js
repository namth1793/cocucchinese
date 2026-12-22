// Tài khoản nhận học phí (đơn mua khoá học và đơn gia sư). Biến môi trường BANK_* (Railway) ghi đè nếu có.
const { vietQrPayload } = require('./vietqr');

const DEFAULT_BANK = { name: 'Vietcombank', account: '0611001980457', accountName: 'HOANG DUC LONG', bin: '970436' };
// Mã BIN (NAPAS) của vài ngân hàng hay dùng - để tự tạo mã VietQR khi chỉ khai báo BANK_NAME.
const BANK_BINS = {
  vietcombank: '970436', vcb: '970436', vietinbank: '970415', bidv: '970418', agribank: '970405',
  techcombank: '970407', mbbank: '970422', mb: '970422', acb: '970416', vpbank: '970432', tpbank: '970423',
  sacombank: '970403', vib: '970441', shb: '970443', hdbank: '970437', ocb: '970448', msb: '970426'
};

function bankConfig() {
  const envAccount = (process.env.BANK_ACCOUNT || '').trim();
  if (!envAccount) return DEFAULT_BANK;
  const name = (process.env.BANK_NAME || '').trim();
  const key = name.toLowerCase().replace(/[^a-z]/g, '');
  return {
    name, account: envAccount, accountName: (process.env.BANK_ACCOUNT_NAME || '').trim(),
    bin: (process.env.BANK_BIN || '').trim() || BANK_BINS[key] || ''
  };
}

/** Thông tin chuyển khoản + mã VietQR có sẵn số tiền và nội dung = mã đơn: quét bằng app ngân hàng là chuyển đúng. */
function transferInfo({ amount, code }) {
  const bank = bankConfig();
  return {
    bankName: bank.name,
    accountNumber: bank.account,
    accountName: bank.accountName,
    transferContent: code,
    note: process.env.PAYMENT_NOTE || '',
    qr: vietQrPayload({ bin: bank.bin, account: bank.account, amount, info: code })
  };
}

module.exports = { transferInfo };
