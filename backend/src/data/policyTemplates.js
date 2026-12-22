/**
 * Mẫu "Chính sách bảo mật" và "Điều khoản sử dụng" mặc định của HSK 360.
 * Viết theo đúng những gì web đang làm (thu gì, lưu ở đâu, gửi mail gì...). Quản trị sửa được toàn bộ
 * ở Quản trị → "Chính sách & điều khoản"; bấm "Khôi phục mẫu" để quay về bản này.
 * {{email}} {{hotline}} {{address}} được thay bằng thông tin ở mục "Trang web & liên hệ" khi hiển thị.
 */
const privacy = `
<p>Chính sách này giải thích HSK 360 thu thập những thông tin nào khi bạn dùng website, dùng để làm gì, lưu ở đâu và bạn có những quyền gì với dữ liệu của mình. Khi đăng ký tài khoản hoặc gửi thông tin cho chúng tôi, bạn đồng ý với cách xử lý dữ liệu được mô tả dưới đây.</p>

<h2>1. Thông tin chúng tôi thu thập</h2>
<ul>
<li><strong>Thông tin tài khoản:</strong> họ tên, email, số điện thoại, khoá học bạn muốn học, mật khẩu (chỉ lưu dạng đã mã hoá, không ai đọc được, kể cả quản trị viên).</li>
<li><strong>Thông tin bạn gửi khi đăng ký tư vấn:</strong> họ tên, số điện thoại, email, nội dung bạn nhắn.</li>
<li><strong>Tìm gia sư:</strong> họ tên, số điện thoại, email, khu vực, lớp và giờ học bạn chọn. Tên và số điện thoại của bạn được gửi cho gia sư nhận lớp của bạn để hẹn lịch học.</li>
<li><strong>Quá trình học:</strong> bài đã học, tiến độ, điểm và bài làm trong các bài luyện tập, kiểm tra, đề thi; dữ liệu bài học tương tác tự lưu (để bạn thoát ra vẫn học tiếp được).</li>
<li><strong>Lớp học online:</strong> thời điểm bạn bấm vào phòng học (điểm danh), nét viết và chữ bạn đưa lên bảng trắng dùng chung của lớp.</li>
<li><strong>Thanh toán:</strong> mã đơn, khoá học, số tiền và trạng thái chuyển khoản. Chúng tôi <strong>không</strong> thu thập hay lưu số thẻ, mật khẩu hay thông tin đăng nhập ngân hàng của bạn.</li>
<li><strong>Số liệu truy cập:</strong> trang đã xem, thiết bị, trình duyệt, khu vực gần đúng - thu thập qua Google Analytics để biết trang nào hữu ích và cải thiện website. Số liệu này dùng ở dạng thống kê, không dùng để nhận diện riêng từng người.</li>
</ul>

<h2>2. Chúng tôi dùng thông tin để làm gì</h2>
<ul>
<li>Tạo và quản lý tài khoản, mở khoá học bạn đã đăng ký, cho phép giáo viên duyệt tài khoản.</li>
<li>Lưu tiến độ và kết quả để bạn và giáo viên xem lại.</li>
<li>Gửi email cần thiết: mã đặt lại mật khẩu, thông báo kết quả bài làm, nhắc học khi bạn vắng vài ngày. Bạn có thể tắt email báo điểm và email nhắc học bất cứ lúc nào bằng đường link ở cuối mỗi email.</li>
<li>Liên hệ tư vấn khi bạn để lại thông tin.</li>
<li>Bảo vệ website: phát hiện đăng nhập bất thường, chặn truy cập trái phép.</li>
</ul>
<p>Chúng tôi <strong>không bán, không cho thuê</strong> thông tin cá nhân của bạn cho bất kỳ ai.</p>

<h2>3. Bên thứ ba cùng xử lý dữ liệu</h2>
<p>Để website hoạt động, một số dịch vụ kỹ thuật lưu trữ hoặc xử lý dữ liệu thay chúng tôi, chỉ trong phạm vi cần thiết:</p>
<ul>
<li>Máy chủ và lưu trữ: Railway, Netlify, Cloudflare (lưu dữ liệu web, file bài học, ảnh).</li>
<li>Gửi email: dịch vụ gửi thư (Brevo hoặc Resend).</li>
<li>Xác nhận chuyển khoản: SePay (báo cho website khi tài khoản của trung tâm nhận được tiền).</li>
<li>Thống kê truy cập: Google Analytics.</li>
<li>Học qua video: Google Meet (khi bạn bấm vào phòng Meet, việc dùng Meet tuân theo chính sách của Google).</li>
</ul>
<p>Chúng tôi chỉ cung cấp thông tin cho cơ quan nhà nước khi có yêu cầu hợp pháp theo quy định của pháp luật Việt Nam.</p>

<h2>4. Cookie và lưu trữ trên trình duyệt</h2>
<p>Website dùng bộ nhớ trình duyệt để giữ trạng thái đăng nhập và một số tuỳ chọn hiển thị, và dùng cookie của Google Analytics để thống kê lượt xem. Bạn có thể xoá cookie hoặc chặn cookie thống kê trong cài đặt trình duyệt; việc học vẫn hoạt động bình thường.</p>

<h2>5. Lưu trữ và bảo mật</h2>
<ul>
<li>Dữ liệu được truyền qua kết nối mã hoá (HTTPS). Mật khẩu được mã hoá một chiều.</li>
<li>Chỉ quản trị viên và giáo viên được phân quyền mới xem được thông tin học viên, trong phạm vi công việc.</li>
<li>Dữ liệu tài khoản được giữ trong thời gian bạn còn sử dụng dịch vụ. Khi bạn yêu cầu xoá tài khoản, chúng tôi xoá hoặc ẩn danh dữ liệu cá nhân, trừ thông tin phải lưu theo quy định pháp luật (ví dụ chứng từ thanh toán).</li>
</ul>

<h2>6. Quyền của bạn</h2>
<p>Bạn có quyền: xem lại thông tin cá nhân chúng tôi đang lưu; yêu cầu sửa thông tin sai; yêu cầu xoá tài khoản và dữ liệu; rút lại sự đồng ý nhận email; khiếu nại về việc xử lý dữ liệu. Gửi yêu cầu qua email hoặc số điện thoại ở mục Liên hệ bên dưới, chúng tôi phản hồi trong thời gian sớm nhất.</p>

<h2>7. Trẻ em</h2>
<p>Với học viên dưới 16 tuổi (ví dụ các khoá YCT), cha mẹ hoặc người giám hộ là người đăng ký tài khoản và đồng ý với chính sách này thay cho các em.</p>

<h2>8. Thay đổi chính sách</h2>
<p>Khi có thay đổi quan trọng, chúng tôi cập nhật trên trang này và ghi rõ ngày cập nhật. Việc bạn tiếp tục sử dụng website sau thời điểm đó được hiểu là bạn đồng ý với nội dung mới.</p>

<h2>9. Liên hệ</h2>
<ul>
<li>Email: {{email}}</li>
<li>Điện thoại / Zalo: {{hotline}}</li>
<li>Địa chỉ: {{address}}</li>
</ul>
`;

const terms = `
<p>Khi tạo tài khoản hoặc sử dụng website HSK 360, bạn đồng ý với các điều khoản dưới đây. Vui lòng đọc kỹ trước khi đăng ký.</p>

<h2>1. Tài khoản</h2>
<ul>
<li>Bạn cung cấp thông tin đúng khi đăng ký và tự bảo mật mật khẩu của mình.</li>
<li>Mỗi tài khoản dành cho <strong>một người học</strong>. Không cho người khác mượn hoặc dùng chung tài khoản; hệ thống có thể giới hạn số thiết bị đăng nhập cùng lúc và tạm khoá tài khoản khi phát hiện dùng chung.</li>
<li>Tài khoản tự đăng ký cần được giáo viên hoặc trung tâm duyệt trước khi học các bài ngoài phần học thử.</li>
</ul>

<h2>2. Học thử và khoá học</h2>
<ul>
<li>Một số bài đầu của mỗi khoá được học thử miễn phí. Các bài còn lại mở khi bạn đăng ký khoá học và được xác nhận.</li>
<li>Đăng ký khoá nào thì mở khoá đó (kèm sách bài tập và bài kiểm tra của khoá), không tự mở các khoá khác.</li>
<li>Nội dung, lộ trình và lịch khai giảng có thể được cập nhật để phù hợp hơn với người học.</li>
</ul>

<h2>3. Học phí và thanh toán</h2>
<ul>
<li>Học phí của từng khoá được công bố trên website hoặc khi tư vấn. Thanh toán bằng chuyển khoản theo đúng nội dung chuyển khoản của đơn hàng.</li>
<li>Khoá học được mở sau khi trung tâm xác nhận đã nhận học phí.</li>
<li>Các trường hợp đổi khoá, bảo lưu hay hoàn học phí được giải quyết theo chính sách trung tâm thông báo khi đăng ký. Mọi thắc mắc vui lòng liên hệ theo thông tin bên dưới.</li>
</ul>

<h2>4. Bản quyền nội dung</h2>
<p>Bài giảng, bài học tương tác, video, đề thi, tài liệu và hình ảnh trên website thuộc quyền sở hữu của HSK 360 hoặc đối tác đã cho phép. Bạn được dùng để <strong>tự học</strong>. Không sao chép, tải xuống để phát tán, quay màn hình để chia sẻ, bán lại hay đăng lại ở nơi khác khi chưa có sự đồng ý bằng văn bản. Tài liệu được đánh dấu "miễn phí" được tải về để học cá nhân, không dùng vào mục đích thương mại.</p>

<h2>5. Lớp học online</h2>
<ul>
<li>Học viên vào lớp bằng tài khoản của mình, giữ thái độ lịch sự với giáo viên và các bạn.</li>
<li>Không viết, vẽ nội dung không phù hợp lên bảng trắng dùng chung; giáo viên có quyền khoá bảng hoặc mời ra khỏi lớp.</li>
<li>Không ghi âm, ghi hình buổi học để phát tán khi chưa được giáo viên đồng ý.</li>
</ul>

<h2>6. Hành vi bị cấm</h2>
<p>Không dùng website để: phát tán nội dung vi phạm pháp luật; tấn công, dò quét, làm gián đoạn hệ thống; tạo tài khoản giả; truy cập dữ liệu của người khác. Vi phạm có thể bị khoá tài khoản mà không hoàn học phí.</p>

<h2>7. Giới hạn trách nhiệm</h2>
<p>Chúng tôi cố gắng để website hoạt động ổn định và nội dung chính xác, nhưng không bảo đảm website không bao giờ gián đoạn (bảo trì, sự cố mạng, sự cố từ nhà cung cấp dịch vụ). Kết quả thi phụ thuộc vào quá trình học của mỗi người.</p>

<h2>8. Thay đổi điều khoản</h2>
<p>Điều khoản có thể được cập nhật; phiên bản mới có hiệu lực khi đăng trên trang này. Bạn tiếp tục sử dụng website nghĩa là đồng ý với điều khoản mới.</p>

<h2>9. Liên hệ</h2>
<ul>
<li>Email: {{email}}</li>
<li>Điện thoại / Zalo: {{hotline}}</li>
<li>Địa chỉ: {{address}}</li>
</ul>
`;

module.exports = {
  privacy: { slug: 'chinh-sach-bao-mat', title: 'Chính sách bảo mật', html: privacy.trim() },
  terms: { slug: 'dieu-khoan-su-dung', title: 'Điều khoản sử dụng', html: terms.trim() }
};
