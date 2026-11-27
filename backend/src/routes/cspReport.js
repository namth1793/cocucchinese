const express = require('express');
const rateLimit = require('express-rate-limit');

/**
 * Nhận báo cáo vi phạm Content-Security-Policy từ trình duyệt (khai báo ở netlify.toml:
 * `report-uri` cho trình duyệt cũ, `report-to csp-endpoint` + Reporting-Endpoints cho trình duyệt mới).
 * Chỉ ghi log rút gọn (không lưu DB) để xem trong log Railway; không cần đăng nhập.
 */
const router = express.Router();

const limit = rateLimit({ windowMs: 60 * 1000, max: 30, standardHeaders: 'draft-7', legacyHeaders: false });
const parse = express.json({
  limit: '16kb',
  type: ['application/csp-report', 'application/reports+json', 'application/json']
});

const clip = (v) => (typeof v === 'string' ? v.slice(0, 300) : undefined);

router.post('/', limit, parse, (req, res) => {
  const body = req.body;
  // report-uri: { "csp-report": {...} }; Reporting API: [{ type: "csp-violation", body: {...} }]
  const items = Array.isArray(body)
    ? body.filter((r) => r && r.type === 'csp-violation').map((r) => r.body || {})
    : body && body['csp-report'] ? [body['csp-report']] : [];
  for (const r of items.slice(0, 10)) {
    console.warn('[CSP]', JSON.stringify({
      page: clip(r.documentURL || r['document-uri']),
      directive: clip(r.effectiveDirective || r['effective-directive'] || r['violated-directive']),
      blocked: clip(r.blockedURL || r['blocked-uri']),
      source: clip(r.sourceFile || r['source-file']),
      line: r.lineNumber || r['line-number']
    }));
  }
  res.status(204).end();
});

module.exports = router;
