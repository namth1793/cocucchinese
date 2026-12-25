/** Bài thêm ngày 25/12/2026: nên học tiếng Trung online ở đâu (cách chọn, học phí). */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const HSK1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const HSK2 = '/courses/83c30f07-48da-45c3-aa37-530296b32d44';
const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const HOAVIET = 'https://tiengtrunghoaviet.edu.vn/hoc-tieng-trung-bao-nhieu-tien/';
const PREP = 'https://prepedu.com/vi/blog/khoa-hoc-tieng-trung';

const content = `
<p><strong>Học tiếng Trung online ở đâu</strong> thì hợp? Câu trả lời tuỳ vào việc bạn cần gì nhất. Cần người sửa phát âm và nói nhiều: học 1 kèm 1. Cần lịch cố định và bạn học cùng: lớp nhóm qua Zoom hoặc Meet. Ít tiền, tự giác tốt: khoá tự học có bài tập chấm điểm. Dù chọn nơi nào, hãy <strong>học thử trước khi đóng tiền cả khoá</strong> và hỏi đủ 8 câu ở cuối phần cách chọn bên dưới.</p>
<p><em>Bài này do HSK 360 viết. Chúng tôi cũng dạy tiếng Trung online, nên bài không xếp hạng "trung tâm tốt nhất" mà đưa ra cách để bạn tự so sánh.</em></p>

<h2>Học tiếng Trung online ở đâu: 4 hình thức và người phù hợp</h2>
${table(['Hình thức', 'Hợp với ai', 'Điểm yếu'], [
    ['Video, app miễn phí', 'Muốn thử xem có thích không', 'Không ai sửa lỗi, dễ bỏ dở'],
    ['Khoá tự học có bài tập', 'Bận, tự giác, ôn thi HSK', 'Ít được luyện nói'],
    ['Lớp nhóm online', 'Cần lịch cố định, thích học cùng bạn', 'Mỗi người ít phút nói, phải theo tốc độ lớp'],
    ['1 kèm 1 online', 'Sửa phát âm, giao tiếp, thi gấp', 'Học phí mỗi buổi cao nhất']
  ])}
<p>Nhiều người học hiệu quả khi <strong>kết hợp</strong>: tự học từ vựng, ngữ pháp trên web, mỗi tuần thêm 1-2 buổi 1 kèm 1 để nói và sửa lỗi. Cách này rẻ hơn học 1 kèm 1 toàn bộ.</p>

<h2>Học phí tiếng Trung online khoảng bao nhiêu?</h2>
${table(['Hình thức', 'Mức tham khảo', 'Nguồn'], [
    ['Lớp nhóm qua Zoom, 30 buổi', '2 - 4 triệu đồng', `<a href="${HOAVIET}">Hoa Việt</a>, 9/2025`],
    ['1 kèm 1 giáo viên Việt, 30 buổi', '8 - 12 triệu đồng', `<a href="${HOAVIET}">Hoa Việt</a>, 9/2025`],
    ['1 kèm 1 giáo viên bản xứ, 30 buổi', '12 - 20 triệu đồng', `<a href="${HOAVIET}">Hoa Việt</a>, 9/2025`],
    ['Khoá luyện HSK, 20-30 buổi', '1,85 - 2,45 triệu đồng', `<a href="${PREP}">Prep khảo sát</a>`]
  ])}
<p>Đây là giá tham khảo từ hai trang trên, xem ngày 25/12/2026. Mỗi nơi có số buổi, độ dài buổi và sĩ số khác nhau, nên đừng so tổng tiền. Hãy đổi ra <strong>tiền cho một giờ học</strong>.</p>

<h3>Tính thử: khoá nào rẻ hơn?</h3>
<ul>
<li><strong>Khoá A:</strong> 3.000.000 đồng, 30 buổi, mỗi buổi 60 phút.</li>
<li><strong>Khoá B:</strong> 3.600.000 đồng, 24 buổi, mỗi buổi 120 phút.</li>
</ul>
<p><strong>Đáp án:</strong> khoá A là 30 giờ, tức 100.000 đồng một giờ. Khoá B là 48 giờ, tức 75.000 đồng một giờ. Khoá B có tổng tiền cao hơn nhưng mỗi giờ lại rẻ hơn. Sau đó hãy hỏi tiếp sĩ số: lớp 5 người thì bạn được nói nhiều hơn hẳn lớp 20 người.</p>

<h2>Cách chọn trung tâm tiếng Trung online: 8 câu nên hỏi</h2>
<ol>
<li><strong>Ai dạy lớp này?</strong> Hỏi tên, trình độ, kinh nghiệm của đúng giáo viên sẽ dạy bạn.</li>
<li><strong>Lớp tối đa bao nhiêu người?</strong> Mỗi buổi tôi được nói khoảng mấy phút?</li>
<li><strong>Có được học thử không?</strong> Buổi thử miễn phí hay tính tiền?</li>
<li><strong>Tổng học phí đã gồm gì?</strong> Giáo trình, tài liệu, thi thử có phải đóng thêm không?</li>
<li><strong>Nghỉ một buổi thì sao?</strong> Có video xem lại hoặc được học bù không?</li>
<li><strong>Không hợp giáo viên thì đổi thế nào?</strong> Đổi có mất phí không?</li>
<li><strong>Dừng giữa chừng có được hoàn hoặc bảo lưu học phí không?</strong> Xin câu trả lời bằng tin nhắn hoặc văn bản.</li>
<li><strong>Giáo trình đã theo HSK 3.0 chưa?</strong> Đề thi đã đổi từ 13/12/2026. Nếu bạn học để thi, hãy xem <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a> để so lại.</li>
</ol>

<h2>5 dấu hiệu nên cân nhắc lại</h2>
<ul>
<li>Hứa chắc chắn đỗ, hoặc "giỏi sau 1 tháng", mà không hỏi trình độ và thời gian học của bạn.</li>
<li>Giục chuyển khoản ngay hôm nay để giữ giá.</li>
<li>Không cho học thử, không cho xem trước một bài học.</li>
<li>Không nói rõ ai dạy, địa chỉ hay số điện thoại liên hệ.</li>
<li>Chỉ có lời khen chung chung, không có bài học mẫu để bạn tự kiểm tra.</li>
</ul>

<h2>Chọn theo mục tiêu của bạn</h2>
<ul>
<li><strong>Mới bắt đầu:</strong> học thử vài bài miễn phí trong 1-2 tuần. Nếu vẫn thích, hãy đăng ký khoá có người sửa phát âm ngay từ đầu.</li>
<li><strong>Thi HSK:</strong> chọn nơi có bài tập chấm điểm và đề đúng cấu trúc mới. Đăng ký thi thì xem <a href="/bai-viet/dang-ky-thi-hsk-2027">hướng dẫn đăng ký thi HSK 2027</a>.</li>
<li><strong>Giao tiếp, công việc:</strong> ưu tiên 1 kèm 1 hoặc nhóm rất nhỏ, vì bạn cần nói chứ không chỉ nghe giảng.</li>
<li><strong>Cho con học:</strong> buổi ngắn, có trò chơi, có phụ huynh ngồi gần lúc đầu. Xem thêm <a href="/bai-viet/gia-su-tieng-trung-cho-tre-em">cách chọn gia sư tiếng Trung cho trẻ em</a>.</li>
<li><strong>Đang ở nước ngoài:</strong> hỏi giờ học trước tiên. Bạn có thể xem bảng đổi giờ khi <a href="/bai-viet/hoc-tieng-trung-online-o-my">học từ Mỹ</a> hoặc <a href="/bai-viet/hoc-tieng-trung-online-o-uc">học từ Úc</a>.</li>
</ul>

<h2>HSK 360 có gì để bạn so sánh?</h2>
${table(['Bạn cần', 'HSK 360 có', 'Học phí'], [
    ['Tự học theo cấp', `Bài tương tác, làm xong biết điểm: <a href="${HSK1}">HSK 1</a>, <a href="${HSK2}">HSK 2</a>, <a href="${HSK3}">HSK 3</a>`, '499.000, 599.000 và 699.000 đồng/khoá'],
    ['Học 1 kèm 1', '<a href="/gia-su-tieng-trung">Gia sư</a> online, hoặc đến nhà tại Hà Nội', '120.000 - 500.000 đồng/buổi, tuỳ lớp và người dạy'],
    ['Thử sức', '<a href="/phong-thi">Phòng thi ảo</a>', 'Đang mở miễn phí']
  ])}
<p>Học phí trên là mức hiện trên web ngày 25/12/2026. Hiện bạn mở bài học ra làm thử được ngay, chưa cần đăng ký. Với gia sư, bạn học thử 1 buổi rồi mới quyết định, buổi thử tính học phí như buổi thường, và đổi gia sư không mất phí.</p>
<p><strong>Khi nào HSK 360 chưa phải lựa chọn hợp nhất?</strong> Nếu bạn cần khoá HSK 5, HSK 6 học trọn vẹn trên web, phần này của chúng tôi còn ít bài. Khi đó bạn nên học gia sư hoặc tìm nơi có sẵn khoá đầy đủ.</p>

<h2>Câu hỏi thường gặp</h2>
<h3>Học tiếng Trung online có hiệu quả không?</h3>
<p>Có, nếu bạn học đều và có người hoặc hệ thống chỉ ra lỗi sai. Phần khó nhất khi học online là phát âm, nên hãy ghi âm giọng mình và nhờ giáo viên sửa trong những tuần đầu.</p>
<h3>Người mới nên học 1 kèm 1 hay học nhóm?</h3>
<p>Nếu ngân sách vừa phải, hãy học 1 kèm 1 khoảng 5-10 buổi đầu để chỉnh thanh điệu, sau đó chuyển sang tự học hoặc học nhóm.</p>
<h3>Mỗi tuần nên học mấy buổi?</h3>
<p>2-3 buổi có người dạy, cộng 15-20 phút tự ôn mỗi ngày là mức nhiều người đi làm theo được. Học ít mà đều tốt hơn dồn vào cuối tuần.</p>
<h3>Có nên đóng học phí cả năm để được giảm giá?</h3>
<p>Chỉ nên khi bạn đã học thử, thấy hợp giáo viên và có điều khoản hoàn tiền rõ ràng. Nếu chưa, hãy đóng theo khoá ngắn trước.</p>
`;

const posts = [
  {
    slug: 'hoc-tieng-trung-online-o-dau', cover: 'hoc-tieng-trung-online-o-dau.jpg', category: TIPS,
    title: 'Nên học tiếng Trung online ở đâu? Cách chọn trung tâm và học phí',
    seoTitle: 'Học tiếng Trung online ở đâu? Cách chọn và học phí',
    description: 'Nên học tiếng Trung online ở đâu? So sánh 4 hình thức học, học phí tham khảo, cách tính tiền mỗi giờ và 8 câu nên hỏi trước khi đóng tiền.',
    focusKeyword: 'học tiếng Trung online ở đâu', coverAlt: 'Cách chọn nơi học tiếng Trung online và học phí tham khảo', content,
    art: { badge: 'Cẩm nang chọn khoá học', title: ['Học tiếng Trung', 'online ở đâu?'], sub: 'Cách chọn · học phí · 8 câu nên hỏi', hanzi: '选' }
  }
];

module.exports = { posts, categories: [] };
