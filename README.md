# HSK 360 — Website Học Tiếng Trung

Triển khai theo tài liệu đặc tả "Yêu cầu chức năng website học tiếng Trung" (mobile-first, song ngữ Trung–Việt, HSK/YCT, hệ thống dạng bài dùng chung).

```
cocuc/
├── backend/   # API Node.js + Express, lưu dữ liệu dạng JSON file (không cần cài DB ngoài)
└── frontend/  # React + Vite, giao diện mobile-first
```

## Chạy thử (development)

**Backend** (mặc định cổng 4000, tự seed dữ liệu mẫu lần chạy đầu tiên):
```
cd backend
npm install
npm run dev      # hoặc: npm start
```

**Frontend** (mặc định cổng 5173, đã cấu hình proxy `/api` và `/uploads` sang backend):
```
cd frontend
npm install
npm run dev
```

Mở `http://localhost:5173`.

Dữ liệu mẫu gồm 1 bài học đầy đủ (HSK1 – Bài 1: 你好) để test toàn bộ các module. Backend tự tạo 3 tài khoản mẫu (quản trị/giáo viên/học sinh) ở lần chạy đầu tiên khi database còn trống — xem `backend/src/seed.js` để biết email/mật khẩu, **đổi ngay mật khẩu các tài khoản này (hoặc khoá/xoá nếu không cần) trước khi triển khai thật**, không để lộ trong tài liệu công khai.

## Mua khoá học & phân quyền theo email

Mỗi **cấp độ (level)** là một **khoá học**. Quy trình:

`Xem khoá học (/courses) → Đăng ký mua (form) → Chuyển khoản → Admin xác nhận thanh toán → Cấp quyền cho email → Đăng nhập → Chỉ thấy khoá đã được cấp → Học`

- **Công khai (không cần đăng nhập)**: `/courses` (danh sách), `/courses/:id` (giới thiệu, học phí, lộ trình - chỉ tiêu đề bài, không lộ nội dung), `/order/:mã` (hướng dẫn chuyển khoản + theo dõi trạng thái). API: `GET /api/courses`, `GET /api/courses/:id`, `POST /api/orders`, `GET /api/orders/lookup/:code`.
- **Không còn đăng ký tài khoản tự do.** Tài khoản học viên chỉ được tạo khi admin xác nhận đơn (hoặc cấp quyền thủ công). Học viên tự đặt mật khẩu ngay ở form đăng ký; nếu admin cấp thủ công cho email mới, hệ thống sinh mật khẩu tạm hiển thị **một lần** cho admin gửi lại.
- **Đăng nhập**: học viên chỉ đăng nhập được khi email có ít nhất 1 quyền khoá học đang hiệu lực; thu hồi khoá cuối cùng sẽ đăng xuất mọi thiết bị ngay.
- **Trạng thái học viên theo từng khoá**: `purchased` (đã mua) → `learning` (đang học, tự chuyển khi lần đầu mở nội dung) → `completed` (hoàn thành, admin đặt) hoặc `revoked` (thu hồi). Ba trạng thái đầu đều có quyền truy cập; `revoked` thì mất quyền.
- **Bảo vệ nội dung ở backend** (`backend/src/utils/access.js`): mọi API nội dung (từ vựng, ngữ pháp, câu, hội thoại, chữ Hán, bài tập, flashcard, tiến độ, đề thi thử, bài giảng PPT/PDF, `/lessons/:id/full`...) kiểm tra quyền theo khoá; danh sách tự lọc chỉ còn khoá được cấp, truy cập khoá khác trả `403`. Admin/giáo viên không bị giới hạn. Frontend chỉ thêm lớp thông báo (`CourseGate`), không phải lớp bảo mật.
- **Quản trị** (`/admin/students`, chỉ admin): tab *Đơn đăng ký / thanh toán* (xác nhận / từ chối), tab *Học viên theo khoá* (cấp quyền thủ công theo email, đổi trạng thái, thu hồi). Trang sửa cấp độ có thêm học phí, thời lượng, đối tượng, giới thiệu, kết quả đạt được, ẩn/hiện. Chỉ cấp độ **đã đặt học phí** mới hiện ở trang công khai. Trang *Người dùng* có nút "Cấp lại MK".
- **Thông tin chuyển khoản**: mặc định tài khoản Vietcombank khai báo trong `backend/src/routes/orders.js` (`DEFAULT_BANK`); ghi đè bằng `BANK_NAME`, `BANK_ACCOUNT`, `BANK_ACCOUNT_NAME`, `BANK_BIN` (mã BIN NAPAS, VD Vietcombank 970436), `PAYMENT_NOTE`. Trang đơn hiện mã VietQR có sẵn số tiền + nội dung CK (tạo tại server, `utils/vietqr.js`). Xác nhận thanh toán hiện là **thủ công** (admin đối chiếu sao kê); chưa tích hợp cổng thanh toán/webhook, chưa gửi email tự động.
- **Migration một lần** (`backend/src/migrate.js`, chạy khi backend khởi động): học viên đã có từ trước được cấp quyền mọi khoá hiện có (để không bị khoá ngoài), và các khoá HSK có từ 5 bài trở lên được gán học phí **mẫu** (HSK1 499k, HSK2 599k, HSK3 699k...) - hãy sửa lại ở trang chỉnh sửa cấp độ.

## Ảnh bìa khoá học

Mỗi khoá học (cấp độ) có 1 ảnh bìa dạng bìa sách, hiện ở trang chủ, danh sách khoá học và trang chi tiết.

- **Admin đổi ảnh** ở trang chỉnh sửa cấp độ (`/admin/levels/:id` → Sửa thông tin cấp độ): tải lên JPG/PNG/WEBP/GIF, tối đa 15MB, nên dùng ảnh dọc tỉ lệ ~4:5. Lưu ngay khi chọn file, không cần bấm "Lưu thay đổi". Có nút xoá ảnh (quay về khung màu + mã cấp độ).
- Ảnh lưu qua cùng lớp `storage` với ảnh minh hoạ khác (`saveCover`) - ở chế độ `local` lưu vào `backend/uploads/covers/` và phục vụ **công khai** (không cần đăng nhập, khác với `/uploads/media` yêu cầu đăng nhập) vì trang danh sách khoá học là trang công khai; ở chế độ R2 dùng chung bucket media.
- **Ảnh mặc định có sẵn**: `backend/seed-assets/covers/<MÃ CẤP ĐỘ>.<đuôi>` (vd. `HSK1.jpg`) là bìa sách giáo trình chuẩn HSK/YCT/HSKK và các đầu sách giao tiếp tương ứng, tải về từ nhasachtiengtrung.com để demo. Migration `level-covers-v1` (trong `migrate.js`, chạy 1 lần) tự nạp ảnh này cho cấp độ chưa có `coverUrl`. Xoá cả file trong `seed-assets/covers/` nếu muốn tự cung cấp bộ ảnh khác trước lần chạy đầu.

## Tự soạn & cập nhật bài học (không cần sửa code)

Vào **Quản trị → chọn cấp độ → "Nội dung"** trên bài học. Các tab:

- **Thông tin & bố cục**: tên, thứ tự, mô tả, *nội dung giới thiệu* (hiện đầu trang bài), xuất bản; **sắp xếp thứ tự các phần trong bài** (Từ vựng, Ngữ pháp, Luyện nghe...) và ẩn/hiện từng phần - lưu ở `lesson.sections`, trang học tự theo.
- **Bài học HTML**: kéo thả/tải nhiều file `.html` tự chứa (mỗi file = 1 bài), đổi tên tại chỗ, ↑↓ sắp xếp, ẩn/hiện, **Thay file** (học viên thấy bản mới ngay, bản cũ tự xoá), xoá, *Xem thử* như học viên. File lưu riêng (`uploads/html/` hoặc bucket slide private trên R2), chỉ xem được qua token 5 phút + kiểm tra quyền khoá học (`/api/html-pages`). Học viên xem toàn màn hình trong iframe sandbox, chuyển phần trước/sau.
- **Điểm danh học sinh** (`/admin/attendance`, admin + giáo viên): ứng dụng quản lý lớp ở `backend/classroom/index.html` (lớp, học sinh, điểm danh, tích điểm, sổ theo dõi), mở toàn màn hình qua token 5 phút (`/api/classroom`). Dữ liệu nằm trên Firebase của ứng dụng, không nằm trong Postgres. Admin bấm **Cập nhật HTML** để tải bản mới bao nhiêu lần cũng được (không cần deploy): nội dung lưu trong DB (`classroomFiles`, giữ 10 bản gần nhất), dùng lại/tải về/xoá được bản cũ; `backend/classroom/index.html` là bản gốc dự phòng. File mới lưu dữ liệu ở nơi khác (Firebase/localStorage khác) sẽ được cảnh báo trước khi áp dụng.
- **Kết quả bài thi** (`/results`): khi phục vụ bài kiểm tra/đề thi HTML, server nối `utils/resultCapture.client.js` vào cuối file (file gốc không đổi) để tự nhận điểm và chụp trang kết quả, lưu ở `testResults` + `testResultFiles` (20 lần gần nhất mỗi bài, phải đăng nhập). File tự nhận sai có thể gọi `HSK360.submitResult({ score, max })`; học sinh có nút **Lưu kết quả** dự phòng. Điểm do file tự chấm trên máy học sinh, không chống gian lận.
- **Bài kiểm tra** (`/admin/tests`): chọn khoá học rồi tải file `.html`, mỗi file = 1 bài kiểm tra (`/api/course-tests`, collection `courseTests`). Trang khoá học (`/courses/:id`) chia 3 mục: **Giáo trình** (bài của khoá), **Sách bài tập** (bài của cấp độ sách bài tập gắn với khoá: field `workbookOf`, hoặc tự nhận theo mã `<MÃ>-SBT`; sách bài tập không hiện thành khoá riêng) và **Bài kiểm tra**: học sinh phải nhập **mã code** do admin tạo ở cuối trang `/admin/tests` (collection `testCodes`, mỗi mã mở mọi bài kiểm tra của 1 khoá, tắt/xoá mã là thu hồi), làm toàn màn hình tại `/tests/:id`. Lưu trữ và bảo vệ file giống Bài học HTML.
- **Từ vựng / Câu / Bài khoá**: có cột/ô **File nghe** - chọn file → *nghe thử ngay trên máy* → "Dùng file này" mới tải lên; thay/xoá được. Có file nghe thì mọi nút 🔊 / bài nghe dùng file thật thay giọng đọc máy (tự nhận theo chữ Hán, xem `utils/speak.js`).
- **Ngữ pháp / Câu (đọc/nghe) / Điền từ / Bài khoá**: bài tập trắc nghiệm, ví dụ, câu thoại, đáp án được nhập bằng form (không còn gõ JSON); ↑↓ để sắp xếp.
- **Tài liệu**: PDF, Word, Excel, PPT, ảnh, audio, zip (≤100MB) - học viên mở ở mục "Tài liệu đính kèm".

Danh sách bài học trong cấp độ cũng có ↑↓ để đổi thứ tự.

**Font chữ & hiển thị** (`/admin/typography`, chỉ admin): font chữ Hán (Song/Hei/Kai/XiaoWei) và tiếng Việt, độ đậm, cỡ chữ Hán (riêng cho điện thoại), cỡ pinyin, cỡ dịch nghĩa, cỡ chữ chung, khoảng cách dòng, màu chữ - xem trước dạng máy tính/điện thoại trước khi lưu. Lưu ở collection `settings` (id `typography`), áp dụng qua biến CSS toàn site (`context/TypographyContext.jsx`). Không áp dụng vào bên trong file bài học HTML (file tự quyết định kiểu chữ của nó).

## Kiến trúc dạng bài dùng chung (mục 15 đặc tả)

Giáo viên/Admin chỉ nhập **dữ liệu gốc** (từ vựng, câu, ngữ pháp) qua trang Quản trị (`/admin`). Từ cùng một bộ dữ liệu, backend (`backend/src/utils/exerciseGenerator.js`) tự sinh nhiều dạng bài: Trung→Việt, Việt→Trung, Pinyin→Hán tự, Nghe→chọn, Ghép đôi, Memory, Sắp xếp câu, Xây câu... Frontend dùng lại 2 engine chung: `ExerciseRunner` (trắc nghiệm) và `TokenSentenceGame` (ghép câu) cho toàn bộ HSK/YCT thay vì code riêng từng bài.

Kết quả làm bài được lưu theo từng học sinh (`progress` collection) để tính % hoàn thành từng phần, tổng hợp trang Kết quả cuối bài, và tự động đưa từ/câu sai vào hàng đợi **Ôn tập** (`/review`).

## Ẩn/hiện Pinyin toàn site

`PinyinContext` lưu trạng thái vào `localStorage`, đồng bộ ngay lập tức (không tải lại trang) cho toàn bộ Từ vựng, Flashcard, Ngữ pháp, Đọc, Nghe, Shadowing, Hội thoại, Dịch qua component `Hanzi`.

## Bảo mật nội dung (mục 18)

- PPT/PDF: ảnh từng trang **không** serve qua static route công khai. Học sinh xem qua endpoint có token JWT ngắn hạn (5 phút, gắn với phiên đăng nhập) — không có nút tải xuống, không lộ URL file gốc. Ở chế độ R2, token này đổi thành URL ký (presigned) sống 90 giây do server phát hành sau khi đã xác thực, cùng mức bảo mật như bản local.
- Watermark động (tên + email + thời gian) hiển thị đè lên trình xem PPT.
- Giới hạn 2 thiết bị đăng nhập đồng thời/tài khoản; đăng nhập thiết bị thứ 3 sẽ tự đăng xuất phiên cũ nhất.
- Chặn chuột phải / Ctrl+C / Ctrl+U / Ctrl+S ở mức trình duyệt trên các trang nội dung học (`ProtectedContent`) — đây là biện pháp hạn chế hợp lý, **không** cam kết ngăn chặn tuyệt đối chụp/quay màn hình (đúng như lưu ý trong đặc tả).
- Nội dung bài học (đáp án, PPT) yêu cầu đăng nhập. Riêng ảnh minh hoạ từ vựng (ít nhạy cảm) ở chế độ R2 được phục vụ public qua CDN để tối ưu tốc độ/chi phí — xem phần đánh đổi ở mục lưu trữ bên dưới.
- Admin có thể khoá/mở khoá tài khoản và xem nhật ký hoạt động (đăng nhập, xem tài liệu, upload...).

## Lưu trữ file: ổ đĩa cục bộ hay Cloudflare R2

Toàn bộ việc đọc/ghi file đi qua một lớp trừu tượng (`backend/src/storage/`) với 2 cách triển khai cùng interface — code ở các route không cần biết đang chạy chế độ nào:

- **`local`** (mặc định) — lưu vào `backend/uploads/`, không cần cấu hình gì. Phù hợp dev/demo, nhưng **không phù hợp production có nhiều người dùng cùng lúc** vì mọi ảnh/PPT đều phải đi qua chính server Node, tốn băng thông + CPU của server API.
- **`r2`** — lưu trên [Cloudflare R2](https://developers.cloudflare.com/r2/) (tương thích S3, **không tính phí băng thông ra**). Tự động bật khi khai báo đủ 5 biến môi trường `R2_*` trong `backend/.env` — không cần sửa code.

### Cách bật chế độ R2

1. Tạo tài khoản Cloudflare → R2 → tạo **2 bucket**: một cho ảnh minh hoạ (vd. `cocuc-media`), một cho trang PPT (vd. `cocuc-slides`, **để private**, không bật Public Access).
2. Bucket `cocuc-media`: vào Settings → bật **Public Access** (dùng domain `pub-xxxx.r2.dev` có sẵn, hoặc gắn custom domain riêng để có CDN cache tốt hơn).
3. Vào **R2 → Manage API Tokens** → tạo token có quyền đọc/ghi cả 2 bucket → lấy `Account ID`, `Access Key ID`, `Secret Access Key`.
4. Điền vào `backend/.env`:
   ```
   R2_ACCOUNT_ID=...
   R2_ACCESS_KEY_ID=...
   R2_SECRET_ACCESS_KEY=...
   R2_BUCKET_MEDIA=cocuc-media
   R2_BUCKET_SLIDES=cocuc-slides
   R2_MEDIA_PUBLIC_URL=https://pub-xxxx.r2.dev   # hoặc domain riêng
   ```
5. Khởi động lại backend — log sẽ in `Chế độ lưu trữ file: Cloudflare R2`.

### Cách hoạt động

- **Ảnh minh hoạ**: server nhận file (buffer trong RAM, không ghi ra đĩa) → upload thẳng lên bucket public → lưu **URL CDN đầy đủ** vào DB. Từ đó `<img>` tải thẳng từ CDN, hoàn toàn không qua server Node nữa.
- **Trang PPT**: lưu ở bucket private. Khi học sinh xem, server vẫn xác thực JWT + phiên đăng nhập y như cũ, rồi **chuyển hướng (302 redirect)** sang URL ký ngắn hạn (90 giây) — trình duyệt tải file trực tiếp từ R2, server Node chỉ tốn công xác thực chứ không tốn băng thông truyền file.
- Vì vậy, phần tốn tài nguyên nhất (truyền file ảnh/PPT cho nhiều người xem cùng lúc) được **đẩy hoàn toàn ra khỏi server ứng dụng**, sang hạ tầng CDN của Cloudflare — đây là điều giúp chịu tải lớn với chi phí thấp.
- Không có tài khoản R2 hoặc thiếu biến môi trường → tự động rơi về chế độ `local`, ứng dụng vẫn chạy bình thường như trước.

## Cơ sở dữ liệu: file JSON hay PostgreSQL

Cùng nguyên tắc "chọn engine theo biến môi trường, không đổi code" như phần lưu trữ file ở trên (`backend/src/db/`):

- **`json`** (mặc định) — lưu vào `backend/data/db.json`. Không cần cài gì, phù hợp dev/demo. **Không phù hợp khi có nhiều học viên hoạt động đồng thời**: mỗi lần có ai đăng nhập, nộp bài, admin sửa nội dung... server phải ghi lại **toàn bộ file** xuống đĩa; càng nhiều dữ liệu, mỗi lần ghi càng chậm. Cũng không dùng được nếu sau này chạy nhiều server song song (mỗi server giữ 1 bản cache riêng, dữ liệu sẽ lệch nhau).
- **`postgres`** — tự động bật khi khai báo `DATABASE_URL` trong `backend/.env` (chuỗi kết nối chuẩn `postgresql://user:pass@host:5432/dbname`, lấy từ Railway/DigitalOcean/Supabase hoặc bất kỳ PostgreSQL nào). Mỗi collection là 1 bảng, dữ liệu lưu dạng JSONB - giữ nguyên mô hình linh hoạt hiện tại (không phải khai báo cột cứng cho từng loại nội dung), nên toàn bộ route/logic hiện tại không cần sửa gì.

### Chuyển dữ liệu cũ từ file JSON sang PostgreSQL

Áp dụng khi đã chạy `local` một thời gian (có dữ liệu thật) và muốn nâng lên PostgreSQL:

1. Tạo database PostgreSQL (Railway: New → Database → PostgreSQL là nhanh nhất; hoặc DigitalOcean Managed Database, Supabase...), lấy connection string.
2. Khai báo `DATABASE_URL=...` vào `backend/.env` (**chưa** khởi động lại backend vội).
3. Chạy `npm run migrate:postgres` (thư mục `backend/`) — script đọc `backend/data/db.json` và nhập vào PostgreSQL. An toàn chạy lại nhiều lần (bỏ qua bản ghi đã có, không tạo trùng).
4. Kiểm tra log "Hoàn tất", đối chiếu số bản ghi mỗi collection.
5. Khởi động lại backend bình thường (`npm start`) — từ giờ backend đọc/ghi thẳng PostgreSQL. File `db.json` cũ giữ nguyên như một bản sao lưu, không còn được backend dùng tới nữa.

Không cần đổi `DATABASE_URL` để "tắt" Postgres quay lại JSON - chỉ cần xoá/comment biến này trong `.env`, backend sẽ tự dùng lại `db.json` (lưu ý: dữ liệu ghi vào Postgres sau khi chuyển sẽ **không** tự động đồng bộ ngược lại file JSON).

## Sao lưu toàn bộ dữ liệu

Trang `/admin/backup` (**Tải toàn bộ dữ liệu**), chỉ quản trị chính, phải nhập lại mật khẩu. Tải về các file zip:

- `...-du-lieu.zip`: `data/db.json` (mọi collection, bỏ phiên đăng nhập) + `DOC-TRUOC.txt`.
- `...-file-N-tren-M.zip`: thư mục `uploads/`, chia mỗi phần khoảng 500 MB (`BACKUP_PART_SIZE`, tính bằng byte) vì Railway ngắt lượt tải quá 15 phút.

Không gồm biến môi trường, và không gồm file trên R2 nếu đang dùng R2.

**Khôi phục sang máy chủ mới:** giải nén mọi phần vào 1 thư mục, chép `uploads/` vào nơi `UPLOAD_DIR` trỏ tới, rồi chạy trên PostgreSQL trống, **trước** khi khởi động backend lần đầu (backend tự nạp dữ liệu mẫu nếu thấy DB trống): `DATABASE_URL=... DATA_DIR=<thư mục data> npm run migrate:postgres`.

## Phạm vi đã triển khai theo mức ưu tiên

- **P0 – Bắt buộc**: tài khoản học sinh/giáo viên/admin, cấu trúc HSK/YCT → Bài, từ vựng, audio (Web Speech API 🔊), bài tập chấm đúng/sai + lưu lỗi sai, tiến độ, PPT/PDF bảo mật. ✅
- **P1 – Quan trọng**: Flashcard, Ngữ pháp, Nghe, Đọc, Dịch, 6 game ôn tập, Shadowing (thu âm trình duyệt), Kết quả cuối bài. ✅
- **P2 – Nâng cấp**: Video tình huống (nhúng qua link) và Bài hát (lời chạy theo câu) đã có khung chức năng đầy đủ để giáo viên nhập link thật; AI chấm phát âm/bài dịch, bảng thành tích nâng cao, cá nhân hoá lộ trình bằng AI — **chưa** triển khai, đúng định hướng "Phiên bản 2/3" của đặc tả.

## Ghi chú kỹ thuật

- Phát âm 🔊 dùng Web Speech API (`speechSynthesis`, giọng `zh-CN`) thay vì phải quản lý file audio riêng cho từng từ/câu — hoạt động trên hầu hết trình duyệt Chrome/Edge hiện đại.
- Shadowing dùng `MediaRecorder` để thu âm học sinh và phát lại so sánh với giọng mẫu (TTS); chưa có chấm điểm AI (đúng như đặc tả phiên bản 1).
- Dữ liệu lưu ở file JSON (`backend/data/db.json`) theo mặc định, hoặc PostgreSQL khi khai báo `DATABASE_URL` — xem mục "Cơ sở dữ liệu" ở trên. Toàn bộ route/logic đi qua `backend/src/db/` (không gọi thẳng file/DB), nên đổi engine không cần sửa API.

## Xem trước link khi chia sẻ (Zalo, Facebook, Messenger)

Trang là SPA nên `index.html` chỉ có 1 tiêu đề chung, còn bot xem trước link không chạy JavaScript. Để link mỗi bài/khoá hiện đúng tên khi chia sẻ:

- **Netlify Edge Function** `frontend/netlify/edge-functions/og-meta.js` chạy cho `/lessons/*` và `/courses/*`. Function hỏi API backend rồi thay khối thẻ nằm giữa `<!--og:start-->` và `<!--og:end-->` trong `frontend/index.html` bằng `<title>`, `og:title`, `og:description`, `og:image`, `og:url` riêng của bài/khoá. Nếu API lỗi hoặc chậm quá 1,5 giây, function trả nguyên trang như cũ.
- **API công khai** `GET /api/lessons/:id/meta` (`backend/src/routes/lessons.js`) chỉ trả tên bài, mô tả ngắn, tên khoá, ảnh bìa và số từ/ngữ pháp. Bài ẩn hoặc thuộc khoá không công khai trả 404.
- **Ảnh chia sẻ:** dùng ảnh bìa khoá học; khoá chưa có bìa dùng `frontend/public/og-default.jpg` (1200×630).
- **Tiêu đề tab khi chuyển trang trong app:** `frontend/src/components/TitleSync.jsx`.
- **Biến môi trường tuỳ chọn trên Netlify:** `OG_API_ORIGIN`, mặc định là `https://cocucchinese-production.up.railway.app`.
- **Kiểm tra sau khi deploy:** dán link bài vào https://developers.facebook.com/tools/debug/ và bấm "Scrape Again". Zalo lưu bản xem trước cũ một thời gian, nên thử với link mới hoặc thêm `?v=2` vào cuối link.

## Điểm bài học HTML, quyền theo khoá, quên mật khẩu, email tự động

- **Lưu điểm bài học HTML:** mỗi lần làm bài được lưu vào "Kết quả bài làm" (`/results`) với source `html`. Trang bài học có nút "Lưu kết quả" và hiện "Lần trước: x/y". Dữ liệu file bài học tự ghi vào localStorage (sao, XP, điểm cao nhất...) được lưu trên máy chủ theo từng học viên × từng file (collection `htmlPageStates`). Máy chủ chèn `utils/storageBridge.client.js` vào đầu file lúc phục vụ, nên file gốc không bị sửa.
- **Quyền theo khoá:** được cấp quyền vào khoá chính (VD `HSK3`) hoặc sách bài tập (`HSK3-SBT`) đều mở trọn khoá: giáo trình, sách bài tập và bài kiểm tra. Học viên đã mua khoá làm bài kiểm tra không cần mã code; mã code chỉ dành cho người chưa mua.
- **Quên mật khẩu:** email gửi mã 6 số (kèm link dự phòng). Học viên nhập mã ngay trên trang (`POST /api/auth/reset-password-code`). Mã hết hạn sau 30 phút; nhập sai 5 lần thì mã bị huỷ.
- **Email tự động** (`services/notifier.js`, cần cấu hình gửi email):
  - **Báo điểm:** gửi sau khi làm bài; các bài làm liền nhau được gom vào 1 mail sau 3 phút yên lặng.
  - **Nhắc học kiểu Duolingo:** học viên đăng ký khoá mất phí mà 3 ngày chưa vào học thì nhận 1 mail ngắn, vui kèm nút học tiếp (19h giờ Việt Nam). Vẫn chưa vào thì 3 ngày sau nhắc lại, tối đa 5 lần mỗi đợt nghỉ; học lại thì đếm lại từ đầu.
  - **Tắt nhận mail:** mỗi mail có link tắt nhận, mở trang `/huy-nhan-email`.
  - **Gửi thử:** admin gửi thử mail nhắc học về email của mình bằng `POST /api/auth/study-reminder-preview`, body `{ studentLogin, step }` không bắt buộc.
  - **Biến môi trường:** xem `backend/.env.example`.
