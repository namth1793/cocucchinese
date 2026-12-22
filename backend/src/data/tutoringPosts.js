/**
 * Bài viết theo khu vực cho mục Gia sư tiếng Trung (nội dung viết mới cho HSK 360).
 * Nạp 1 lần (migrate.js -> seedTutoringPosts). Không ghi con số học phí trong bài: giá sửa ở Quản trị > Gia sư
 * nên bài chỉ dẫn link tới bảng học phí, tránh lệch giá.
 */
const CATEGORY = 'Gia sư tiếng Trung';
const PAGE = '/gia-su-tieng-trung';

const categories = [
  { name: CATEGORY, description: 'Kinh nghiệm chọn gia sư tiếng Trung tại nhà ở Hà Nội và gia sư online.', numbered: false }
];

const haNoi = `
<p>Tìm <strong>gia sư tiếng Trung tại Hà Nội</strong> không khó, khó là tìm được người hợp với mục tiêu, giờ rảnh và quãng đường đi lại của bạn. Bài này giúp bạn chuẩn bị trước khi đăng ký và biết nên hỏi gì ở buổi đầu.</p>

<h2>Khi nào nên học gia sư tại nhà?</h2>
<ul>
<li><strong>Trẻ nhỏ:</strong> bé dễ tập trung hơn khi có người ngồi cạnh, cầm tay viết từng nét.</li>
<li><strong>Người mất gốc phát âm:</strong> gia sư nghe trực tiếp và sửa khẩu hình, thanh điệu ngay.</li>
<li><strong>Người khó theo lịch lớp:</strong> bạn chủ động chọn ngày, giờ thay vì theo lịch cố định của lớp đông.</li>
</ul>
<p>Nếu bạn ở xa trung tâm hoặc chỉ rảnh tối muộn, hãy cân nhắc <a href="/bai-viet/gia-su-tieng-trung-online">học gia sư online</a> để có nhiều lựa chọn hơn.</p>

<h2>Chọn gia sư sinh viên hay giáo viên?</h2>
<table>
<thead><tr><th>Tiêu chí</th><th>Sinh viên</th><th>Giáo viên</th></tr></thead>
<tbody>
<tr><td>Hợp với</td><td>Người mới bắt đầu, cần người kèm bài, trẻ em</td><td>Luyện thi HSK cấp cao, tiếng Trung công việc</td></tr>
<tr><td>Học phí</td><td>Thấp hơn</td><td>Cao hơn</td></tr>
<tr><td>Nên hỏi thêm</td><td>Lịch thi, lịch nghỉ hè để tránh gián đoạn</td><td>Kinh nghiệm với đúng cấp độ bạn cần</td></tr>
</tbody>
</table>
<p>Mức học phí theo từng loại lớp có ở <a href="${PAGE}#hoc-phi">bảng học phí gia sư tiếng Trung</a>.</p>

<h2>5 điều nên chuẩn bị trước khi đăng ký</h2>
<ol>
<li><strong>Mục tiêu:</strong> thi HSK cấp mấy, giao tiếp hay học theo chương trình ở trường.</li>
<li><strong>Trình độ hiện tại:</strong> đã học giáo trình nào, tới bài mấy. Chưa rõ thì làm thử một đề ở <a href="/phong-thi">phòng thi ảo</a>.</li>
<li><strong>Khu vực:</strong> ghi rõ phường và một mốc dễ tìm. Gia sư ở gần sẽ đi lại đều hơn.</li>
<li><strong>Lịch rảnh:</strong> đưa ra ít nhất 2 đến 3 khung giờ trong tuần để dễ xếp lớp.</li>
<li><strong>Yêu cầu riêng:</strong> ví dụ muốn gia sư nữ, có kinh nghiệm dạy trẻ em, hoặc dạy theo giáo trình bạn đang có.</li>
</ol>

<h2>Buổi học đầu tiên nên xem gì?</h2>
<ul>
<li>Gia sư có hỏi mục tiêu và kiểm tra trình độ trước khi dạy không?</li>
<li>Gia sư có sửa phát âm cho bạn không, hay chỉ đọc mẫu rồi chuyển bài?</li>
<li>Bạn có được nói nhiều không? Học 1 kèm 1 mà chỉ ngồi nghe thì rất phí.</li>
<li>Cuối buổi có việc cụ thể để ôn ở nhà không?</li>
</ul>

<h2>Đăng ký tìm gia sư tiếng Trung tại Hà Nội</h2>
<p>Bạn điền mục tiêu, khu vực và lịch rảnh ở trang <a href="${PAGE}?dang-ky=tim">Gia sư tiếng Trung</a>. HSK 360 xem đăng ký, chọn gia sư phù hợp rồi gọi hoặc nhắn Zalo cho bạn. Bạn học thử 1 buổi (có tính học phí) rồi mới quyết định, và được đổi gia sư miễn phí nếu thấy không hợp.</p>
`;

const online = `
<p><strong>Gia sư tiếng Trung online</strong> dạy 1 kèm 1 qua gọi video, bạn học ở đâu cũng được và không mất thời gian đi lại. Nhưng học online chỉ hiệu quả khi bạn chuẩn bị đúng. Dưới đây là những điều nên biết trước khi bắt đầu.</p>

<h2>Học online có hiệu quả như học tại nhà không?</h2>
<p>Với người lớn và học sinh đã quen dùng máy tính, học online 1 kèm 1 vẫn luyện được đủ nghe, nói, đọc, viết. Với bé nhỏ, buổi học nên ngắn hơn và có phụ huynh ngồi cạnh trong thời gian đầu.</p>
<table>
<thead><tr><th></th><th>Online</th><th>Tại nhà</th></tr></thead>
<tbody>
<tr><td>Địa điểm</td><td>Bất cứ đâu có mạng</td><td>Gia sư đến nhà tại Hà Nội</td></tr>
<tr><td>Chọn gia sư</td><td>Không bị giới hạn khoảng cách</td><td>Phụ thuộc khu vực</td></tr>
<tr><td>Luyện viết chữ Hán</td><td>Viết giấy rồi đưa lên camera, hoặc viết trên bảng trắng</td><td>Gia sư xem trực tiếp</td></tr>
</tbody>
</table>

<h2>Cần chuẩn bị gì để học?</h2>
<ul>
<li>Máy tính hoặc máy tính bảng. Điện thoại dùng được nhưng màn hình nhỏ, khó nhìn chữ Hán.</li>
<li>Tai nghe có micro để nghe rõ thanh điệu và gia sư nghe rõ bạn.</li>
<li>Vở ô vuông để luyện viết.</li>
<li>Một chỗ ngồi yên tĩnh, cố định giờ học trong tuần.</li>
</ul>

<h2>Cách học để tiến bộ nhanh hơn</h2>
<ol>
<li><strong>Học bài trước buổi học:</strong> xem từ mới trước ở <a href="/courses">các khoá học của HSK 360</a>, để dành thời gian với gia sư cho việc luyện nói.</li>
<li><strong>Hỏi ngay khi chưa hiểu:</strong> đây là lợi thế lớn nhất của lớp 1 kèm 1.</li>
<li><strong>Ghi lại lỗi phát âm:</strong> mỗi buổi chọn 2 đến 3 lỗi để sửa, đừng sửa tất cả cùng lúc.</li>
<li><strong>Làm đề định kỳ:</strong> làm đề ở <a href="/phong-thi">phòng thi ảo</a> rồi mang phần sai ra chữa cùng gia sư.</li>
</ol>

<h2>Học phí gia sư tiếng Trung online</h2>
<p>Học phí tuỳ loại lớp và việc bạn chọn gia sư sinh viên hay giáo viên. Bạn xem mức tham khảo ở <a href="${PAGE}#hoc-phi">bảng học phí</a>.</p>

<h2>Đăng ký học</h2>
<p>Vào trang <a href="${PAGE}?dang-ky=tim">Gia sư tiếng Trung</a>, chọn hình thức <strong>Online</strong> và ghi lịch rảnh. HSK 360 sẽ liên hệ lại để sắp xếp gia sư và 1 buổi học thử (có tính học phí). Nếu không hợp, bạn được đổi gia sư miễn phí. Nếu bạn ở Hà Nội và muốn học trực tiếp, đọc thêm <a href="/bai-viet/gia-su-tieng-trung-tai-ha-noi">cách chọn gia sư tiếng Trung tại Hà Nội</a>.</p>
`;

const posts = [
  {
    slug: 'gia-su-tieng-trung-tai-ha-noi', cover: 'gia-su-tieng-trung-ha-noi.jpg', category: CATEGORY,
    title: 'Gia sư tiếng Trung tại Hà Nội: cách chọn và những điều cần chuẩn bị',
    seoTitle: 'Gia sư tiếng Trung tại Hà Nội: cách chọn phù hợp',
    description: 'Nên chọn gia sư tiếng Trung sinh viên hay giáo viên, cần chuẩn bị gì trước khi đăng ký và xem gì ở buổi học đầu tiên tại Hà Nội.',
    focusKeyword: 'gia sư tiếng Trung tại Hà Nội', coverAlt: 'Học viên tự học tiếng Trung trong thư viện', content: haNoi
  },
  {
    slug: 'gia-su-tieng-trung-online', cover: 'gia-su-tieng-trung-online.jpg', category: CATEGORY,
    title: 'Gia sư tiếng Trung online 1 kèm 1: học thế nào cho hiệu quả?',
    seoTitle: 'Gia sư tiếng Trung online 1 kèm 1: học sao cho hiệu quả',
    description: 'So sánh gia sư tiếng Trung online và tại nhà, thiết bị cần chuẩn bị và cách học 1 kèm 1 qua mạng để tiến bộ nhanh hơn.',
    focusKeyword: 'gia sư tiếng Trung online', coverAlt: 'Chữ Hán viết bằng bút lông', content: online
  }
];

module.exports = { posts, categories };
