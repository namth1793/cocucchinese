# Bảo mật hsk360.com.vn

Theo báo cáo SiteSecurityScore ngày 27/11/2026 (64/100, hạng C).

## Đã sửa trong code

| Mục trong báo cáo | Cách sửa | File |
|---|---|---|
| Thiếu COOP / COEP / CORP | `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Cross-Origin-Embedder-Policy: unsafe-none` (xem lưu ý) | `netlify.toml` |
| Thiếu X-Permitted-Cross-Domain-Policies | `none` | `netlify.toml` |
| Thiếu X-XSS-Protection | `0` (khuyến nghị OWASP: tắt bộ lọc cũ, đã có CSP) | `netlify.toml` |
| HSTS thiếu includeSubDomains | `max-age=63072000; includeSubDomains` | `netlify.toml` |
| CSP chưa có report-to | `report-uri` + `report-to csp-endpoint` + header `Reporting-Endpoints`, thêm `form-action 'self'` và `upgrade-insecure-requests` | `netlify.toml` |
| Nơi nhận báo cáo CSP | `POST /api/csp-report`, ghi log `[CSP] …` (xem trong log Railway), giới hạn 30 lần/phút | `backend/src/routes/cspReport.js` |
| Google Fonts không có SRI + 2 tên miền ngoài | Tự host font bằng gói `@fontsource`, bỏ thẻ `<link>` Google Fonts khỏi `index.html` | `frontend/src/main.jsx`, `frontend/src/styles/fonts.css` |
| Không có security.txt | `/.well-known/security.txt` và `/security.txt` (hết hạn 27/11/2027, **nhớ gia hạn**) | `frontend/public/` |
| Không thấy header rate limit | API trả header `RateLimit` chuẩn (draft-7) | `backend/src/server.js` |

`frontend/src/styles/fonts.css` được sinh tự động. Sau khi nâng cấp các gói `@fontsource-variable/*`, chạy lại lệnh sau trong `frontend/`: `node scripts/gen-fonts.cjs .`

### Lưu ý

- **COEP** chỉ khai báo rõ giá trị mặc định. Nếu đặt `require-corp` hoặc `credentialless`, trình duyệt sẽ chặn iframe YouTube, PDF trên R2 và trang HTML bài học từ Railway.
- CSP vẫn cho phép `fonts.googleapis.com`, `fonts.gstatic.com` và `cdn.jsdelivr.net`, vì admin có thể chọn font phụ ở *Cài đặt chữ*. Các font này chỉ tải khi được chọn và không nằm trong HTML tĩnh.
- **Header `Server: Netlify`**: Netlify tự thêm header này và không cho tắt.
- **Rate limit trên trang tĩnh**: trình quét đo trên Netlify, mà trang tĩnh không cần rate limit. Rate limit nằm ở API trên Railway.
- **Chứng chỉ TLS**: Netlify tự cấp và tự gia hạn chứng chỉ Let's Encrypt, nên không cần làm gì.

## Phải làm ở chỗ quản lý tên miền / DNS (không sửa bằng code được)

Báo cáo cho thấy DNS đang ở **NS1**, tức là Netlify DNS. Bạn vào Netlify → **Domains** → `hsk360.com.vn` → **DNS settings**.

1. **CAA**: thêm 2 bản ghi (Netlify dùng Let's Encrypt):
   - `hsk360.com.vn  CAA  0 issue "letsencrypt.org"`
   - `hsk360.com.vn  CAA  0 iodef "mailto:<email-của-bạn>"` (không bắt buộc)
2. **DNSSEC**: ở Netlify DNS, bật DNSSEC (nếu gói của bạn có), rồi lấy bản ghi **DS** gửi cho nhà đăng ký tên miền `.vn` (nơi bạn mua tên miền) để họ khai báo. Nếu Netlify không hỗ trợ, phải chuyển DNS sang nhà cung cấp có DNSSEC (ví dụ Cloudflare).
3. **Chống giả mạo email** (tên miền không dùng email):
   - `hsk360.com.vn  MX   0 .` (Null MX)
   - `hsk360.com.vn  TXT  "v=spf1 -all"`
   - `_dmarc.hsk360.com.vn  TXT  "v=DMARC1; p=reject"`

   **Bỏ qua bước 3** nếu sau này bạn dùng email `@hsk360.com.vn`.
4. **ISO 27001** trong mục "Compliance": điểm này do trình quét tự suy ra từ DNS và header. Sau khi làm bước 1–3, điểm sẽ tăng. Đây không phải lỗi trong code.
