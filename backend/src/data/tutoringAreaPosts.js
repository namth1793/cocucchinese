/**
 * Bài "Gia sư tiếng Trung + quận" (Hà Nội). Nạp 1 lần: migrate.js -> seedTutoringAreaPosts.
 * Mỗi bài có trọng tâm riêng theo người học ở khu vực đó, KHÔNG chép cùng 1 nội dung rồi đổi tên quận
 * (Google coi đó là "trang cửa ngõ" và có thể hạ hạng cả web).
 * Không ghi giá trong bài: giá sửa ở Quản trị > Gia sư. Buổi học thử có tính học phí.
 * Phường mới theo Nghị quyết 1656/NQ-UBTVQH15 (từ 1/7/2025 Hà Nội không còn cấp quận).
 */
const CATEGORY = 'Gia sư tiếng Trung';
const PAGE = '/gia-su-tieng-trung';
const SIGNUP = `${PAGE}?dang-ky=tim`;
const PRICE = `${PAGE}#hoc-phi`;
const link = (slug, text) => `<a href="/bai-viet/${slug}">${text}</a>`;

const cauGiay = `
<p>Quanh Xuân Thuỷ, Phạm Văn Đồng, Hồ Tùng Mậu có nhiều trường đại học, nên người tìm <strong>gia sư tiếng Trung Cầu Giấy</strong> phần đông là sinh viên: người học chuyên ngành tiếng Trung, người học ngoại ngữ hai, người cần chứng chỉ HSK để ra trường hoặc xin học bổng. Bài này viết cho nhóm đó: học kèm thế nào để vừa qua môn, vừa thi được HSK.</p>

<h2>Học kèm khi trường đã có lớp tiếng Trung: kèm cái gì?</h2>
<p>Thuê gia sư để nghe giảng lại từ đầu là cách tốn tiền nhất. Lớp ở trường đã lo phần giáo trình, buổi 1 kèm 1 nên dành cho thứ lớp đông không làm được:</p>
<ul>
<li><strong>Sửa phát âm từng người.</strong> Lớp 30 đến 40 bạn, mỗi tiết bạn chỉ nói được vài câu.</li>
<li><strong>Chữa bài viết.</strong> Gia sư chỉ ra câu sai và lý do, thay vì chỉ cho điểm.</li>
<li><strong>Lấp phần hổng.</strong> Nghỉ vài buổi ở bài bổ ngữ hay câu chữ 把 là các bài sau rất khó theo.</li>
<li><strong>Luyện đề HSK.</strong> Đề thi có dạng bài riêng, giáo trình trên lớp thường không luyện kỹ.</li>
</ul>

<h2>Xếp lịch theo học kỳ</h2>
<table>
<thead><tr><th>Thời điểm</th><th>Nên tập trung</th><th>Nhịp học gợi ý</th></tr></thead>
<tbody>
<tr><td>Đầu kỳ</td><td>Phát âm, từ vựng, phần hổng của kỳ trước</td><td>1 buổi mỗi tuần</td></tr>
<tr><td>Giữa kỳ</td><td>Ngữ pháp đang học, chữa bài viết</td><td>1 đến 2 buổi mỗi tuần</td></tr>
<tr><td>Trước thi cuối kỳ</td><td>Ôn theo đề cương của trường, tạm dừng luyện HSK</td><td>Theo lịch thi</td></tr>
<tr><td>Nghỉ hè, nghỉ Tết</td><td>Luyện đề HSK liên tục</td><td>2 đến 3 buổi mỗi tuần</td></tr>
</tbody>
</table>
<p>Hãy xem ${link('lich-thi-hsk-hskk-2027', 'lịch thi HSK 2027')} trước, chọn đợt thi rồi đếm ngược để biết còn bao nhiêu tuần ôn.</p>

<h2>Ở phòng trọ hoặc ký túc xá thì học ở đâu?</h2>
<p>Ký túc xá thường không cho người ngoài lên phòng, phòng trọ ghép thì ồn. Bạn có ba cách:</p>
<ol>
<li>Hẹn ở quán cà phê yên tĩnh gần trường. Chọn giờ buổi sáng hoặc đầu giờ chiều, tránh giờ tan học.</li>
<li>Mượn phòng tự học của trường nếu trường cho phép.</li>
<li>Xen kẽ một buổi trực tiếp, một buổi <a href="/bai-viet/gia-su-tieng-trung-online">học online</a>. Buổi online hợp để chữa bài và luyện đề.</li>
</ol>
<p>Nếu học trực tiếp, đoạn metro trên cao Nhổn - Cầu Giấy giúp gia sư đi lại giờ cao điểm dễ hơn. Khi đăng ký, bạn ghi thêm ga gần nhất, ví dụ ga Chùa Hà hoặc ga Đại học Quốc gia.</p>

<h2>Tìm gia sư tiếng Trung Cầu Giấy ở phường nào?</h2>
<p>Từ ngày 1/7/2025 Hà Nội không còn cấp quận. Quận Cầu Giấy cũ nay chủ yếu thuộc ba phường <strong>Cầu Giấy, Nghĩa Đô, Yên Hoà</strong>. Bạn vẫn có thể ghi tên quen như Dịch Vọng, Mai Dịch, Trung Hoà, miễn là kèm số nhà hoặc toà nhà để ước lượng quãng đường.</p>

<h2>Câu hỏi thường gặp</h2>
<h3>Có nên nhờ anh chị khoá trên dạy kèm?</h3>
<p>Được, nếu bạn cần người kèm bài đúng giáo trình của trường. Nếu mục tiêu là HSK 5 trở lên, hãy hỏi rõ người dạy đã thi cấp nào và từng chữa bài viết cho ai chưa.</p>
<h3>Hai bạn cùng lớp học chung một gia sư được không?</h3>
<p>Được, nếu hai bạn ngang trình độ. Học đôi có thêm người để luyện hội thoại. Hãy ghi rõ số người khi đăng ký để được báo học phí.</p>

<h2>Đăng ký</h2>
<p>Ghi trường, năm học, giáo trình đang dùng và cấp HSK muốn thi vào <a href="${SIGNUP}">form tìm gia sư</a>. HSK 360 tìm người phù hợp rồi liên hệ với bạn. Bạn học thử 1 buổi, có tính học phí, rồi mới quyết định học tiếp. Mức tham khảo có ở <a href="${PRICE}">bảng học phí</a>.</p>
`;

const dongDa = `
<p>Khu Chùa Láng, Nguyễn Chí Thanh có Đại học Ngoại thương và Học viện Ngoại giao, nên nhiều bạn tìm <strong>gia sư tiếng Trung Đống Đa</strong> với cùng một đích: xin học bổng hoặc đi trao đổi ở Trung Quốc, Đài Loan. Với mục tiêu này, học HSK thôi chưa đủ. Bạn còn phải viết được kế hoạch học tập và trả lời phỏng vấn.</p>

<h2>Ba phần nên luyện cùng gia sư khi chuẩn bị học bổng</h2>
<h3>1. Chứng chỉ</h3>
<p>Mỗi trường và mỗi chương trình yêu cầu cấp HSK, HSKK khác nhau, có nơi tính cả điểm từng kỹ năng. Hãy mở thông báo tuyển sinh của trường bạn chọn, đưa gia sư xem, rồi mới chốt cấp cần thi.</p>
<h3>2. Kế hoạch học tập (学习计划)</h3>
<p>Bài viết nên trả lời ba câu: vì sao chọn ngành này, vì sao chọn trường này, học xong làm gì. Bạn tự viết bản đầu, gia sư chữa câu và hỏi vặn những chỗ chung chung. Đừng nhờ viết hộ, vì khi phỏng vấn bạn sẽ bị hỏi lại đúng những gì đã viết.</p>
<h3>3. Phỏng vấn</h3>
<p>Tập theo kiểu hỏi đáp có bấm giờ. Mỗi câu trả lời khoảng một phút, ghi âm lại rồi nghe cùng gia sư.</p>

<h2>Câu phỏng vấn hay gặp để tập với gia sư</h2>
<table>
<thead><tr><th>Câu hỏi</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td>请你先做一下自我介绍。</td><td>Qǐng nǐ xiān zuò yíxià zìwǒ jièshào.</td><td>Mời bạn tự giới thiệu.</td></tr>
<tr><td>你为什么选择这个专业？</td><td>Nǐ wèishénme xuǎnzé zhège zhuānyè?</td><td>Vì sao bạn chọn ngành này?</td></tr>
<tr><td>你为什么想来中国留学？</td><td>Nǐ wèishénme xiǎng lái Zhōngguó liúxué?</td><td>Vì sao bạn muốn sang Trung Quốc du học?</td></tr>
<tr><td>毕业以后你有什么打算？</td><td>Bìyè yǐhòu nǐ yǒu shénme dǎsuàn?</td><td>Tốt nghiệp xong bạn định làm gì?</td></tr>
</tbody>
</table>
<p>Mẹo: chuẩn bị ý chính, đừng học thuộc cả đoạn. Người phỏng vấn chỉ cần hỏi chen một câu là bài thuộc lòng dễ bị đứt.</p>

<h2>Học tiếng Trung Đại lục hay Đài Loan?</h2>
<p>Nếu đi Đài Loan, bạn sẽ gặp chữ phồn thể và một số từ khác, ví dụ "xe đạp" ở Đại lục là 自行车 (zìxíngchē), ở Đài Loan thường nói 腳踏車 (jiǎotàchē). Kỳ thi thường dùng cho hồ sơ Đài Loan là TOCFL chứ không phải HSK. Hãy báo điều này ngay khi đăng ký để tìm đúng người dạy.</p>

<h2>Địa điểm học ở khu Đống Đa</h2>
<p>Quận Đống Đa cũ nay chủ yếu gồm các phường <strong>Đống Đa, Láng, Ô Chợ Dừa, Kim Liên, Văn Miếu - Quốc Tử Giám</strong>. Nhà trong ngõ ở đây khá nhiều, có ngõ ô tô không vào được và khó gửi xe. Khi hẹn buổi đầu, bạn gửi định vị kèm chỗ để xe máy cho gia sư. Khu dọc tuyến metro Cát Linh - Hà Đông có thể hẹn gần các ga Cát Linh, La Thành, Thái Hà, Láng.</p>

<h2>Khi nào nên bắt đầu?</h2>
<p>Hãy lấy hạn nộp hồ sơ trừ ngược lại: thời gian chờ kết quả HSK, thời gian ôn, thời gian sửa bài viết. Nhiều bạn chỉ tính thời gian ôn nên có chứng chỉ khi hồ sơ đã đóng. Các đợt thi có trong ${link('lich-thi-hsk-hskk-2027', 'lịch thi HSK, HSKK 2027')}.</p>

<h2>Đăng ký gia sư tiếng Trung Đống Đa</h2>
<p>Trong <a href="${SIGNUP}">form đăng ký</a>, bạn ghi tên trường muốn nộp, hạn hồ sơ và trình độ hiện tại. Trung tâm chọn gia sư rồi gọi lại. Buổi học thử có tính học phí. Nếu cách dạy không hợp, bạn được đổi gia sư miễn phí. Xem trước <a href="${PRICE}">bảng học phí</a> hoặc đọc thêm về ${link('gia-su-luyen-thi-hsk', 'gia sư luyện thi HSK')}.</p>
`;

const baDinh = `
<p>Nhiều người tìm <strong>gia sư tiếng Trung Ba Đình</strong> là dân công sở quanh Kim Mã, Liễu Giai, Đội Cấn: từng học tiếng Trung vài năm trước, bỏ giữa chừng, giờ muốn học lại nhưng tối nào cũng về muộn. Vấn đề của nhóm này không phải là tìm giáo trình hay, mà là giữ được nhịp học.</p>

<h2>Vì sao người đi làm hay bỏ giữa chừng?</h2>
<ul>
<li><strong>Đặt lịch quá dày.</strong> Tuần đầu học 4 buổi, tuần thứ ba có việc gấp là đứt.</li>
<li><strong>Học lại từ bài 1.</strong> Bạn thấy chán vì phần đầu đã biết, đến phần khó thì hết hứng.</li>
<li><strong>Không có mốc.</strong> "Học cho biết" thì tuần nào cũng có lý do để nghỉ.</li>
</ul>

<h2>Lịch học cho người bận: 2 buổi và 15 phút mỗi ngày</h2>
<table>
<thead><tr><th>Ngày</th><th>Việc</th><th>Thời gian</th></tr></thead>
<tbody>
<tr><td>Thứ 2, 4, 6</td><td>Ôn từ của buổi trước bằng thẻ từ hoặc nghe lại file ghi âm</td><td>15 phút</td></tr>
<tr><td>Thứ 3</td><td>Học với gia sư: bài mới và luyện nói</td><td>1 buổi</td></tr>
<tr><td>Thứ 5</td><td>Viết 5 câu về ngày làm việc, gửi gia sư qua tin nhắn</td><td>15 phút</td></tr>
<tr><td>Thứ 7 hoặc Chủ nhật</td><td>Học với gia sư: chữa câu, nghe, đọc</td><td>1 buổi</td></tr>
</tbody>
</table>
<p>Điểm quan trọng là <strong>chốt sẵn lịch dự phòng</strong>. Ví dụ hôm thứ 3 phải họp thì tự động chuyển sang tối thứ 5, học online. Như vậy bạn không bị mất cả tuần chỉ vì một buổi họp.</p>

<h2>Buổi đầu: kiểm tra lại trình độ thay vì học lại từ đầu</h2>
<p>Trước khi gặp gia sư, bạn thử một đề HSK thấp hơn trình độ cũ một cấp ở <a href="/phong-thi">phòng thi ảo</a>. Mang kết quả đến buổi đầu, cùng gia sư chia ra ba nhóm:</p>
<ol>
<li>Phần còn nhớ: bỏ qua.</li>
<li>Phần quên nhưng nhìn lại là hiểu: ôn nhanh trong 2 đến 3 tuần.</li>
<li>Phần chưa từng học hoặc hiểu sai: đây mới là nội dung chính của các buổi học.</li>
</ol>

<h2>Học ở nhà, ở văn phòng hay online?</h2>
<p><strong>Ở nhà</strong> hợp khi bạn về trước 19 giờ. <strong>Ở văn phòng</strong> hợp nếu công ty có phòng họp trống sau giờ làm, bạn đỡ được một lượt đi lại, nhưng nên hỏi quy định cho khách vào toà nhà. <strong>Online</strong> hợp với người hay về muộn hoặc đi công tác. Bạn có thể trộn cả ba, chỉ cần báo gia sư từ đầu.</p>

<h2>Khu vực Ba Đình sau sắp xếp</h2>
<p>Phần lớn quận Ba Đình cũ nay thuộc các phường <strong>Ba Đình, Ngọc Hà, Giảng Võ</strong>. Quanh các cơ quan ở trung tâm có đường một chiều, đường hạn chế xe theo giờ và những hôm có sự kiện, nên hẹn gia sư đến sớm hơn 10 phút ở buổi đầu.</p>

<h2>Tìm gia sư tiếng Trung Ba Đình</h2>
<p>Bạn để lại số điện thoại ở <a href="${SIGNUP}">form tìm gia sư</a>, ghi rõ hai khung giờ chính và một khung dự phòng. HSK 360 dựa vào đó để chọn người. Buổi học thử tính học phí như buổi thường, xem mức ở <a href="${PRICE}">bảng học phí</a>. Nếu bạn cần tiếng Trung để nói là chính, đọc thêm ${link('gia-su-tieng-trung-giao-tiep', 'học giao tiếp với gia sư')}.</p>
`;

const hoanKiem = `
<p>Khách sạn, quán ăn, cửa hàng ở phố cổ gặp khách nói tiếng Trung mỗi ngày. Vì vậy người tìm <strong>gia sư tiếng Trung Hoàn Kiếm</strong> thường không hỏi "bao lâu thi được HSK 4", mà hỏi "bao lâu tôi bán được hàng". Đó là cách học khác hẳn, và bài này nói về cách học đó.</p>

<h2>Học theo việc của quầy hàng, không theo thứ tự giáo trình</h2>
<p>Giáo trình phổ thông thường dạy chào hỏi, gia đình, trường học rồi mới tới mua bán. Người bán hàng cần đảo lại:</p>
<ol>
<li><strong>Số và tiền:</strong> nghe được giá khách trả, nói được giá của mình. Lưu ý tiền Việt có nhiều số 0, "50 nghìn" là 五万 (wǔ wàn), không phải "năm mươi nghìn" dịch từng chữ.</li>
<li><strong>Câu mời và câu hỏi nhu cầu.</strong></li>
<li><strong>Mặc cả, thanh toán, đổi hàng.</strong></li>
<li><strong>Chỉ đường, giới thiệu món.</strong></li>
</ol>

<h2>10 câu dùng được ngay tại cửa hàng</h2>
<table>
<thead><tr><th>Tiếng Trung</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td>欢迎光临！</td><td>Huānyíng guānglín!</td><td>Chào mừng quý khách!</td></tr>
<tr><td>您想看点儿什么？</td><td>Nín xiǎng kàn diǎnr shénme?</td><td>Anh/chị muốn xem gì ạ?</td></tr>
<tr><td>可以试穿。</td><td>Kěyǐ shìchuān.</td><td>Mặc thử được ạ.</td></tr>
<tr><td>这个五万越南盾。</td><td>Zhège wǔ wàn Yuènándùn.</td><td>Cái này 50 nghìn đồng.</td></tr>
<tr><td>这是最低价了。</td><td>Zhè shì zuì dī jià le.</td><td>Đây là giá thấp nhất rồi.</td></tr>
<tr><td>买两个可以便宜一点儿。</td><td>Mǎi liǎng ge kěyǐ piányi yìdiǎnr.</td><td>Mua hai cái thì bớt một chút.</td></tr>
<tr><td>您要辣的还是不辣的？</td><td>Nín yào là de háishi bú là de?</td><td>Anh/chị ăn cay hay không cay?</td></tr>
<tr><td>付现金还是刷卡？</td><td>Fù xiànjīn háishi shuākǎ?</td><td>Trả tiền mặt hay quẹt thẻ?</td></tr>
<tr><td>请稍等。</td><td>Qǐng shāo děng.</td><td>Xin chờ một chút.</td></tr>
<tr><td>慢走，欢迎再来！</td><td>Màn zǒu, huānyíng zài lái!</td><td>Anh/chị đi nhé, lần sau lại ghé!</td></tr>
</tbody>
</table>

<h2>Buổi học nên diễn ra thế nào?</h2>
<p>Mang thực đơn hoặc danh sách hàng thật của bạn đến buổi học. Gia sư giúp dịch, rồi đóng vai khách hỏi giá, chê đắt, đổi ý. Cách này nhanh hơn học từ rời, vì hôm sau bạn dùng lại đúng những câu đó.</p>
<p>Bạn chưa cần viết chữ Hán đẹp, nhưng nên <strong>nhận mặt chữ</strong> trên thực đơn, biển giá và tin nhắn của khách. Nếu bán hàng qua WeChat, gõ pinyin trên điện thoại là đủ.</p>

<h2>Giờ học và chỗ học ở phố cổ</h2>
<p>Quận Hoàn Kiếm cũ nay chủ yếu gồm hai phường <strong>Hoàn Kiếm và Cửa Nam</strong>. Khu này có hai điểm cần tính trước:</p>
<ul>
<li><strong>Chỗ gửi xe:</strong> phố nhỏ, ít bãi xe. Nên báo trước cho gia sư gửi ở đâu.</li>
<li><strong>Phố đi bộ cuối tuần:</strong> quanh Hồ Gươm cấm xe, đi lại khó hơn. Nhiều chủ cửa hàng chọn sáng các ngày trong tuần, lúc vắng khách.</li>
</ul>

<h2>Cả nhóm nhân viên học chung được không?</h2>
<p>Được. Nhóm 3 đến 5 người cùng cửa hàng học chung rất hợp, vì mọi người có thể tập với nhau ngoài giờ. Bạn ghi số người và ca làm việc khi đăng ký để được báo học phí theo nhóm.</p>

<h2>Đăng ký gia sư tiếng Trung Hoàn Kiếm</h2>
<p>Vào <a href="${SIGNUP}">form tìm gia sư</a>, chọn tiếng Trung giao tiếp và ghi bạn bán gì. HSK 360 liên hệ lại để thống nhất gia sư, giờ học và học phí. Bạn học thử 1 buổi có tính phí, hợp thì học tiếp.</p>
`;

const haiBaTrung = `
<p>Bách khoa, Xây dựng, Kinh tế Quốc dân nằm gần nhau, nên <strong>gia sư tiếng Trung Hai Bà Trưng</strong> thường gặp một kiểu học viên: sinh viên kỹ thuật hoặc kinh tế, chưa biết chữ Hán nào, muốn thêm một ngoại ngữ trước khi đi làm ở nhà máy hoặc công ty Trung Quốc, Đài Loan. Nếu bạn thuộc nhóm này, đây là lộ trình thực tế hơn việc lao ngay vào từ chuyên ngành.</p>

<h2>Đừng học từ chuyên ngành trước nền tảng</h2>
<p>Nhiều bạn yêu cầu gia sư dạy luôn "tiếng Trung kỹ thuật". Biết từ "vòng bi" mà không đặt được câu hỏi "cái này hỏng từ khi nào" thì chưa dùng được. Thứ tự hợp lý:</p>
<ol>
<li><strong>Giai đoạn 1:</strong> phát âm, 300 đến 500 từ thông dụng, câu hỏi và câu trả lời ngắn.</li>
<li><strong>Giai đoạn 2:</strong> ngữ pháp tới khoảng HSK 3, tập mô tả quá trình: trước tiên, sau đó, cuối cùng.</li>
<li><strong>Giai đoạn 3:</strong> thêm từ chuyên ngành theo tài liệu thật, ví dụ hướng dẫn máy, phiếu báo lỗi, bản vẽ.</li>
</ol>

<h2>Từ kỹ thuật cơ bản nên có trong giai đoạn 3</h2>
<table>
<thead><tr><th>Từ</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td>设备</td><td>shèbèi</td><td>thiết bị</td></tr>
<tr><td>图纸</td><td>túzhǐ</td><td>bản vẽ</td></tr>
<tr><td>尺寸</td><td>chǐcùn</td><td>kích thước</td></tr>
<tr><td>故障</td><td>gùzhàng</td><td>sự cố, hỏng hóc</td></tr>
<tr><td>维修</td><td>wéixiū</td><td>sửa chữa, bảo trì</td></tr>
<tr><td>质量检查</td><td>zhìliàng jiǎnchá</td><td>kiểm tra chất lượng</td></tr>
<tr><td>安全</td><td>ānquán</td><td>an toàn</td></tr>
</tbody>
</table>
<p>Câu mẫu để tập: 这台设备出故障了，需要维修。(Zhè tái shèbèi chū gùzhàng le, xūyào wéixiū.) Nghĩa là "Máy này bị hỏng rồi, cần sửa".</p>

<h2>Gia sư tiếng Trung không học kỹ thuật thì có dạy được không?</h2>
<p>Hai giai đoạn đầu thì hoàn toàn được, vì đó là tiếng Trung phổ thông. Đến giai đoạn 3, bạn là người hiểu chuyên môn, gia sư là người hiểu ngôn ngữ. Bạn giải thích máy chạy thế nào bằng tiếng Trung, gia sư sửa câu. Cách này còn giúp bạn tập đúng việc phải làm sau này. Bạn nên gửi tài liệu trước vài ngày để gia sư tra từ.</p>

<h2>Học thế nào khi lịch đồ án dày?</h2>
<ul>
<li>Cố định 1 buổi mỗi tuần quanh năm, thêm buổi vào lúc rảnh, thay vì học dồn rồi nghỉ cả tháng.</li>
<li>Tự học từ mới trước buổi học, ví dụ trong <a href="/courses">khoá học trên HSK 360</a>, để giờ gặp gia sư dành cho nói và chữa lỗi.</li>
<li>Tuần bảo vệ đồ án thì học online 1 buổi ngắn để không quên.</li>
</ul>

<h2>Khu vực và chỗ học</h2>
<p>Quận Hai Bà Trưng cũ nay chủ yếu gồm ba phường <strong>Hai Bà Trưng, Bạch Mai, Vĩnh Tuy</strong>. Nếu bạn ở chung cư khu Minh Khai, Times City, hãy ghi tên toà và cách đăng ký khách với lễ tân. Nếu trọ quanh Bách khoa, Tạ Quang Bửu, Lê Thanh Nghị, học ở quán cà phê gần trường thường tiện cho cả hai bên.</p>

<h2>Đăng ký gia sư tiếng Trung Hai Bà Trưng</h2>
<p>Bạn điền <a href="${SIGNUP}">form tìm gia sư</a>, ghi ngành học và thời điểm dự kiến đi làm. Trung tâm sẽ gợi ý nên chọn sinh viên hay giáo viên. Mức học phí từng loại có ở <a href="${PRICE}">bảng học phí</a>. Buổi học thử có tính phí và bạn được đổi gia sư miễn phí nếu chưa hợp.</p>
`;

const thanhXuan = `
<p>Dọc đường Nguyễn Trãi có nhiều trường đại học, trung tâm ngoại ngữ và chung cư, nên tìm <strong>gia sư tiếng Trung Thanh Xuân</strong> không thiếu lựa chọn. Cái khó với người mới là: tháng đầu học sai phát âm, về sau sửa rất lâu. Bài này giúp bạn biết tháng đầu học với gia sư cần đạt được gì.</p>

<h2>Tháng đầu: phát âm quan trọng hơn số từ</h2>
<p>Người Việt có lợi thế về thanh điệu nhưng cũng có những lỗi rất riêng. Bạn đọc bảng này rồi nhờ gia sư kiểm tra từng dòng:</p>
<table>
<thead><tr><th>Âm hay sai</th><th>Người Việt thường đọc thành</th><th>Cặp từ để tập</th></tr></thead>
<tbody>
<tr><td>zh, ch, sh (cong lưỡi)</td><td>z, c, s (thẳng lưỡi)</td><td>是 shì (là) và 四 sì (bốn)</td></tr>
<tr><td>p, t, k (bật hơi)</td><td>b, d, g (không bật hơi)</td><td>跑 pǎo (chạy) và 饱 bǎo (no)</td></tr>
<tr><td>ü</td><td>u</td><td>女 nǚ (nữ) và 努 nǔ (nỗ lực)</td></tr>
<tr><td>j, q, x</td><td>gi, ch, x tiếng Việt</td><td>七 qī (bảy) và 鸡 jī (gà)</td></tr>
<tr><td>Thanh 1 và thanh 4</td><td>Thanh 1 đọc thấp, thanh 4 đọc như dấu nặng</td><td>妈 mā (mẹ) và 骂 mà (mắng)</td></tr>
</tbody>
</table>
<p>Cách tự kiểm tra bật hơi: để tờ giấy mỏng trước miệng. Đọc pǎo thì giấy rung, đọc bǎo thì giấy gần như đứng yên.</p>

<h2>Kế hoạch 4 tuần với gia sư</h2>
<ol>
<li><strong>Tuần 1:</strong> thanh mẫu, vận mẫu, 4 thanh. Mỗi ngày đọc to 10 phút và ghi âm.</li>
<li><strong>Tuần 2:</strong> biến điệu của 不, 一 và hai thanh 3 đi liền. Học chào hỏi, giới thiệu tên.</li>
<li><strong>Tuần 3:</strong> nét chữ và quy tắc viết, 30 đến 50 chữ đầu tiên. Hỏi tuổi, quốc tịch, nghề nghiệp.</li>
<li><strong>Tuần 4:</strong> số đếm, ngày giờ, mua đồ đơn giản. Tự nói về mình trong 1 phút.</li>
</ol>
<p>Hết tháng, bạn so file ghi âm tuần 1 với tuần 4. Nếu lỗi vẫn y nguyên và gia sư không nhắc, đó là lúc nên trao đổi lại về cách dạy.</p>

<h2>Đã học app một thời gian rồi thì sao?</h2>
<p>App giúp nhớ từ khá tốt nhưng ít khi chỉ ra được bạn sai ở vị trí lưỡi hay luồng hơi. Bạn không cần bỏ app, hãy dùng nó để ôn từ ở nhà, còn buổi gia sư thì đọc to và để người thật sửa.</p>

<h2>Thanh Xuân nay gồm những phường nào?</h2>
<p>Quận Thanh Xuân cũ nay chủ yếu gồm ba phường <strong>Thanh Xuân, Khương Đình, Phương Liệt</strong>. Đường Nguyễn Trãi, Khuất Duy Tiến, Lê Văn Lương hay đông vào 17 đến 19 giờ. Nếu học buổi tối, hẹn sau 19 giờ hoặc chọn nơi gần ga Thượng Đình, Vành đai 3 trên tuyến metro Cát Linh - Hà Đông thì cả hai bên đỡ trễ giờ.</p>

<h2>Đăng ký gia sư tiếng Trung Thanh Xuân</h2>
<p>Bạn chọn "tiếng Trung cơ bản" trong <a href="${SIGNUP}">form đăng ký</a> và ghi "mới bắt đầu, muốn sửa phát âm". HSK 360 sẽ tìm người phù hợp rồi gọi lại. Học thử 1 buổi có tính phí, chưa hợp thì đổi gia sư miễn phí. Xem <a href="${PRICE}">học phí lớp cơ bản</a> trước khi đăng ký.</p>
<p>Người mới cũng nên đọc <a href="/bai-viet/hsk-3-0-thay-doi-nguoi-hoc-can-biet">những thay đổi của HSK 3.0</a> để chọn giáo trình theo bản mới ngay từ đầu.</p>
`;

const haDong = `
<p>Người tìm <strong>gia sư tiếng Trung Hà Đông</strong> có hai nhóm khá rõ: phụ huynh ở các khu đô thị như Văn Quán, Văn Phú, Mộ Lao tìm người dạy cho con, và sinh viên, bác sĩ y học cổ truyền cần đọc tài liệu tiếng Trung. Hai nhóm cần hai kiểu gia sư khác nhau, bạn nên xác định mình thuộc nhóm nào trước khi đăng ký.</p>

<h2>Nhóm 1: học để đọc tài liệu y học cổ truyền</h2>
<p>Nếu cần đọc sách và bài báo, bạn có thể ưu tiên kỹ năng đọc trước, nói sau. Người Việt học y có một lợi thế lớn: rất nhiều thuật ngữ là từ Hán Việt.</p>
<table>
<thead><tr><th>Tiếng Trung</th><th>Phiên âm</th><th>Âm Hán Việt</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td>中医</td><td>zhōngyī</td><td>trung y</td><td>y học cổ truyền Trung Quốc</td></tr>
<tr><td>针灸</td><td>zhēnjiǔ</td><td>châm cứu</td><td>châm cứu</td></tr>
<tr><td>穴位</td><td>xuéwèi</td><td>huyệt vị</td><td>huyệt</td></tr>
<tr><td>经络</td><td>jīngluò</td><td>kinh lạc</td><td>kinh lạc</td></tr>
<tr><td>药方</td><td>yàofāng</td><td>dược phương</td><td>đơn thuốc</td></tr>
<tr><td>症状</td><td>zhèngzhuàng</td><td>chứng trạng</td><td>triệu chứng</td></tr>
</tbody>
</table>
<p>Hai điều nên nói rõ với gia sư:</p>
<ul>
<li><strong>Bạn đọc loại tài liệu nào.</strong> Bài báo hiện đại dùng tiếng Trung phổ thông. Sách kinh điển là văn ngôn, cần người từng học cổ văn, không phải gia sư nào cũng dạy được.</li>
<li><strong>Chữ giản thể hay phồn thể.</strong> Tài liệu in ở Trung Quốc dùng giản thể, sách cổ và tài liệu Đài Loan dùng phồn thể.</li>
</ul>
<p>Nền tảng nên có trước khi đọc chuyên ngành là khoảng HSK 3 đến HSK 4. Gia sư lo phần ngôn ngữ, còn nội dung chuyên môn bạn vẫn đối chiếu với thầy cô và tài liệu của trường.</p>

<h2>Nhóm 2: gia sư cho con ở khu đô thị</h2>
<p>Bé tiểu học nên học buổi ngắn, nhiều hoạt động. Phụ huynh hãy chuẩn bị ba thứ: một góc bàn cố định, vở ô vuông và quy định không để điện thoại trên bàn. Buổi đầu, bố mẹ ngồi gần để xem bé có chịu nói không, nhưng đừng nhắc bài hộ. Cách chọn chương trình và theo dõi tiến bộ có trong bài ${link('gia-su-tieng-trung-cho-tre-em', 'gia sư tiếng Trung cho trẻ em')}.</p>

<h2>Đi lại ở Hà Đông</h2>
<p>Khu này trải dài nên hai nhà cùng gọi là "Hà Đông" vẫn có thể cách nhau khá xa. Quận cũ nay chủ yếu gồm năm phường <strong>Hà Đông, Dương Nội, Yên Nghĩa, Phú Lương, Kiến Hưng</strong>.</p>
<ul>
<li>Gần tuyến metro Cát Linh - Hà Đông: ghi ga gần nhất, như Văn Quán, Hà Đông, La Khê, Văn Khê hoặc Yên Nghĩa. Gia sư ở nội thành có thể đi tàu.</li>
<li>Xa đường Quang Trung, Trần Phú: nên nhận gia sư sống ngay khu lân cận, hoặc học xen kẽ online.</li>
</ul>

<h2>Đăng ký gia sư tiếng Trung Hà Đông</h2>
<p>Ghi rõ "đọc tài liệu y" hoặc "cho bé, mấy tuổi" ở phần ghi chú trong <a href="${SIGNUP}">form tìm gia sư</a>. Đây là thông tin giúp trung tâm chọn đúng người nhanh nhất. Học phí từng loại lớp xem ở <a href="${PRICE}">bảng học phí</a>, buổi học thử cũng tính phí.</p>
`;

const hoangMai = `
<p>Linh Đàm, Định Công, Tân Mai, Vĩnh Hưng có nhiều chung cư và gia đình trẻ. Ở đây có một cách học rất tiện mà ít người nghĩ tới: vài nhà cùng toà ghép nhóm nhỏ, mời chung một người dạy. Nếu bạn đang tìm <strong>gia sư tiếng Trung Hoàng Mai</strong>, hãy cân nhắc giữa học riêng và học nhóm trước khi đăng ký.</p>

<h2>Học riêng hay ghép nhóm 2 đến 4 người?</h2>
<table>
<thead><tr><th></th><th>Học riêng 1 kèm 1</th><th>Ghép nhóm nhỏ</th></tr></thead>
<tbody>
<tr><td>Tốc độ</td><td>Theo đúng bạn</td><td>Theo mức chung của nhóm</td></tr>
<tr><td>Luyện hội thoại</td><td>Chỉ với gia sư</td><td>Có bạn cùng tập, đóng vai được</td></tr>
<tr><td>Chi phí mỗi người</td><td>Trả toàn bộ buổi</td><td>Chia nhau nên thường nhẹ hơn</td></tr>
<tr><td>Hợp với</td><td>Luyện thi gấp, mất gốc, lịch thất thường</td><td>Người mới bắt đầu, trẻ cùng tuổi, bạn bè, hàng xóm</td></tr>
</tbody>
</table>

<h2>Muốn ghép nhóm bền, thống nhất 5 điều trước</h2>
<ol>
<li><strong>Trình độ gần nhau.</strong> Một người mới và một người HSK 3 học chung thì cả hai cùng chán.</li>
<li><strong>Cùng mục tiêu.</strong> Người thi HSK và người học giao tiếp nên tách nhóm.</li>
<li><strong>Học nhà ai.</strong> Luân phiên mỗi tháng một nhà, hoặc dùng phòng sinh hoạt cộng đồng nếu toà nhà cho mượn.</li>
<li><strong>Vắng thì sao.</strong> Chốt trước: vắng một người, lớp vẫn học và học phí vẫn chia đều hay không.</li>
<li><strong>Ai giữ liên lạc.</strong> Một người đại diện nhắn với gia sư để không loạn lịch.</li>
</ol>
<p>Với trẻ em, nhóm 2 đến 3 bé chênh nhau không quá 2 tuổi là dễ dạy nhất.</p>

<h2>Chuẩn bị cho buổi học ở chung cư</h2>
<ul>
<li>Báo trước với bảo vệ hoặc lễ tân, gửi gia sư tên toà, tầng, số căn và chỗ gửi xe khách.</li>
<li>Tắt tivi, đóng cửa phòng học. Tiếng ồn nhỏ cũng làm khó nghe thanh điệu.</li>
<li>Có bảng trắng nhỏ hoặc giấy khổ lớn khi học nhóm, để cả nhóm cùng nhìn chữ.</li>
<li>Nhóm người lớn nên học sau 20 giờ, khi đã cơm nước xong, thay vì cố học lúc 18 giờ.</li>
</ul>

<h2>Một buổi học nhóm nên chia thế nào?</h2>
<p>Mở đầu ôn bài bằng cách hỏi nhau từng cặp. Phần giữa học mẫu câu mới, mỗi người đặt ít nhất ba câu. Phần cuối đóng vai theo tình huống, ví dụ gọi món, hỏi đường. Gia sư ghi lại lỗi của <strong>từng người</strong> chứ không chỉ nhận xét chung cả nhóm. Nếu có bạn cả buổi chỉ nói một hai câu, nhóm đó đang quá đông hoặc quá lệch.</p>

<h2>Khu vực Hoàng Mai gồm những phường nào?</h2>
<p>Quận Hoàng Mai cũ nay chủ yếu gồm bảy phường: <strong>Hoàng Mai, Vĩnh Hưng, Tương Mai, Định Công, Hoàng Liệt, Yên Sở, Lĩnh Nam</strong>. Khoảng cách từ Lĩnh Nam sang Định Công khá xa và hay tắc ở Giải Phóng, Tam Trinh, nên bạn nhớ ghi tên phường kèm tên toà nhà.</p>

<h2>Đăng ký gia sư tiếng Trung Hoàng Mai</h2>
<p>Bạn điền <a href="${SIGNUP}">form tìm gia sư</a>. Nếu học nhóm, ghi số người, độ tuổi và trình độ từng người để trung tâm báo học phí. Mức học riêng tham khảo ở <a href="${PRICE}">bảng học phí</a>. Cả nhóm học thử 1 buổi có tính phí rồi hãy quyết định.</p>
`;

const longBien = `
<p>Tìm <strong>gia sư tiếng Trung Long Biên</strong> vướng nhất ở chuyện qua cầu. Gia sư ở Cầu Giấy hay Thanh Xuân sang Việt Hưng, Sài Đồng vào giờ tan tầm có thể mất rất nhiều thời gian, và người dạy đi xa thì dễ nghỉ sau vài tuần. Bài này gợi ý cách xếp lớp để học được lâu dài.</p>

<h2>Ba cách học tránh phụ thuộc giờ kẹt cầu</h2>
<h3>Cách 1: tìm người sống cùng bên sông</h3>
<p>Gia sư ở Long Biên, Gia Lâm là lựa chọn ổn nhất. Số người ít hơn nội thành nên bạn cần linh hoạt hơn về giờ học.</p>
<h3>Cách 2: kết hợp 1 buổi trực tiếp và 1 buổi online</h3>
<p>Mỗi hình thức làm đúng việc của nó:</p>
<table>
<thead><tr><th>Buổi trực tiếp</th><th>Buổi online</th></tr></thead>
<tbody>
<tr><td>Sửa phát âm, khẩu hình</td><td>Chữa bài tập, bài viết đã gửi trước</td></tr>
<tr><td>Luyện viết chữ</td><td>Luyện nghe, luyện đề</td></tr>
<tr><td>Đóng vai hội thoại</td><td>Học từ vựng, ngữ pháp mới có tài liệu chiếu</td></tr>
</tbody>
</table>
<h3>Cách 3: chọn giờ ngược dòng xe</h3>
<p>Sáng muộn, đầu giờ chiều hoặc cuối tuần thường dễ thở hơn khung 17 đến 19 giờ trên cầu Chương Dương và cầu Vĩnh Tuy.</p>

<h2>Người đi làm ở khu công nghiệp nên học gì trước?</h2>
<p>Từ Long Biên nhiều người đi làm ở các nhà máy phía Gia Lâm, Bắc Ninh, Hưng Yên, có chuyền trưởng hoặc quản lý nói tiếng Trung. Với họ, vài câu giao tiếp trong xưởng cần hơn cả một chương sách:</p>
<ul>
<li>今天的产量是多少？(Jīntiān de chǎnliàng shì duōshao?): Sản lượng hôm nay bao nhiêu?</li>
<li>请再说一遍。(Qǐng zài shuō yí biàn.): Xin nói lại một lần nữa.</li>
<li>这个不合格，要重做。(Zhège bù hégé, yào chóng zuò.): Cái này không đạt, phải làm lại.</li>
<li>我马上处理。(Wǒ mǎshàng chǔlǐ.): Tôi xử lý ngay.</li>
<li>明天要加班吗？(Míngtiān yào jiābān ma?): Ngày mai có phải tăng ca không?</li>
</ul>
<p>Nếu làm theo ca, bạn đưa gia sư lịch ca của cả tháng và chốt buổi học theo tuần, đừng cố định một thứ duy nhất.</p>

<h2>Sáu câu nên hỏi khi trao đổi với gia sư ở xa</h2>
<ol>
<li>Bạn đi từ đâu, bằng xe gì?</li>
<li>Trời mưa to thì chuyển online được không?</li>
<li>Bạn có thể dạy cố định khung giờ này trong bao lâu?</li>
<li>Báo nghỉ trước mấy tiếng, học bù thế nào?</li>
<li>Có phát sinh tiền đi lại không? Nên hỏi trước buổi đầu.</li>
<li>Tài liệu dùng chung là gì để buổi online và trực tiếp khớp nhau?</li>
</ol>

<h2>Long Biên nay gồm những phường nào?</h2>
<p>Quận Long Biên cũ nay chủ yếu gồm bốn phường <strong>Long Biên, Bồ Đề, Việt Hưng, Phúc Lợi</strong>. Một phần ven sông thuộc phường Hồng Hà.</p>

<h2>Đăng ký gia sư tiếng Trung Long Biên</h2>
<p>Trong <a href="${SIGNUP}">form đăng ký</a>, bạn ghi rõ có chấp nhận học kết hợp online hay không. Phạm vi tìm người sẽ rộng hơn nhiều. Trung tâm báo học phí trước khi học, mức tham khảo ở <a href="${PRICE}">bảng này</a>. Học thử 1 buổi có tính phí. Ai muốn học hẳn qua mạng, xem thêm <a href="/bai-viet/gia-su-tieng-trung-online">gia sư tiếng Trung online</a>.</p>
`;

const tayHo = `
<p>Nhiều gia đình ở Tây Hồ cho con học trường song ngữ hoặc quốc tế, nơi tiếng Trung là ngoại ngữ hai. Vì thế phụ huynh tìm <strong>gia sư tiếng Trung Tây Hồ</strong> thường cần người theo sát chương trình ở trường, có khi phải giảng bằng tiếng Anh. Đây là những điều nên hỏi trước khi chọn.</p>

<h2>Xem kỹ chương trình tiếng Trung ở trường của con</h2>
<p>Cùng là "học tiếng Trung" nhưng mỗi trường dạy một kiểu. Trước buổi đầu, bạn chụp lại sách và bài kiểm tra gần nhất, rồi trả lời bốn câu:</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Vì sao cần biết</th></tr></thead>
<tbody>
<tr><td>Chữ giản thể hay phồn thể?</td><td>Hai bộ chữ khác nhau, dạy lẫn khiến bé rối</td></tr>
<tr><td>Học pinyin hay chú âm (bopomofo)?</td><td>Trường theo giáo trình Đài Loan có thể dùng chú âm</td></tr>
<tr><td>Trường chấm nói, viết hay dự án?</td><td>Để biết nên dành thời gian cho kỹ năng nào</td></tr>
<tr><td>Bé hiểu lời giảng tiếng Việt hay tiếng Anh tốt hơn?</td><td>Quyết định gia sư có cần tiếng Anh không</td></tr>
</tbody>
</table>

<h2>Gia sư nên dạy trước hay dạy bám theo trường?</h2>
<p><strong>Bám theo trường</strong> hợp với bé đang đuối: ôn từ của tuần, làm lại bài sai, tập trước bài nói. <strong>Dạy trước</strong> hợp với bé học tốt và muốn thi YCT hoặc HSK. Đừng làm cả hai cùng lúc trong một buổi mỗi tuần, vì bé phải nhớ hai danh sách từ khác nhau.</p>

<h2>Giản thể và phồn thể khác nhau ra sao?</h2>
<p>Một vài chữ để bạn nhận ra sách của con thuộc loại nào:</p>
<ul>
<li>Học: <strong>学</strong> (giản thể), <strong>學</strong> (phồn thể)</li>
<li>Sách: <strong>书</strong> và <strong>書</strong></li>
<li>Xe: <strong>车</strong> và <strong>車</strong></li>
<li>Yêu: <strong>爱</strong> và <strong>愛</strong></li>
</ul>
<p>HSK và YCT dùng giản thể. Nếu trường dạy phồn thể mà bé muốn thi HSK, gia sư cần có kế hoạch chuyển từng bước.</p>

<h2>Giữ tiếng Trung khi nghỉ hè</h2>
<p>Bé ở trường quốc tế thường nghỉ hè dài, sang năm học mới quên khá nhiều. Bạn có thể giữ nhịp 1 buổi mỗi tuần với hoạt động nhẹ: đọc truyện tranh, làm thiệp, xem một đoạn phim ngắn rồi kể lại. Nếu gia đình đi du lịch, chuyển sang học online.</p>

<h2>Người lớn học ở Tây Hồ</h2>
<p>Nếu người học là bố mẹ, hãy học tách giờ với con. Mục tiêu của người lớn thường là giao tiếp, còn bé học theo chương trình, học chung dễ khiến một bên chờ bên kia. Có thể đặt hai buổi liền nhau với cùng một gia sư để đỡ một lượt đi lại, nếu gia sư dạy được cả hai lứa tuổi.</p>

<h2>Khu vực Tây Hồ sau sắp xếp</h2>
<p>Quận Tây Hồ cũ nay chủ yếu gồm hai phường <strong>Tây Hồ và Phú Thượng</strong>, phần ngoài đê thuộc phường Hồng Hà. Nhà trong khu Ciputra hay các toà quanh Võ Chí Công thường phải đăng ký khách ở cổng, bạn nên báo trước tên và biển số xe của gia sư.</p>

<h2>Đăng ký gia sư tiếng Trung Tây Hồ</h2>
<p>Trong <a href="${SIGNUP}">form tìm gia sư</a>, bạn ghi tuổi của bé, trường, bộ chữ đang học và ngôn ngữ giảng bài. Yêu cầu càng riêng thì càng nên đăng ký sớm, vì cần thời gian tìm người. Bé học thử 1 buổi có tính học phí, theo <a href="${PRICE}">bảng học phí</a>. Nếu bé không hợp với gia sư, bạn được đổi miễn phí.</p>
`;

const bacTuLiem = `
<p>Quanh Nhổn, Cổ Nhuế, Đông Ngạc có nhiều trường đại học và khu trọ, nên người tìm <strong>gia sư tiếng Trung Bắc Từ Liêm</strong> hay băn khoăn nhất là chi phí: học kèm thì tốt, nhưng 3 buổi mỗi tuần là quá sức với sinh viên. Cách hợp lý là tự học phần tự học được, chỉ trả tiền cho phần cần người sửa.</p>

<h2>Phần nào tự học được, phần nào cần gia sư?</h2>
<table>
<thead><tr><th>Tự học ở nhà</th><th>Để dành cho buổi gia sư</th></tr></thead>
<tbody>
<tr><td>Từ mới, viết chữ</td><td>Sửa phát âm</td></tr>
<tr><td>Xem giải thích ngữ pháp</td><td>Hỏi chỗ chưa hiểu, đặt câu và được chữa</td></tr>
<tr><td>Nghe đi nghe lại bài khoá</td><td>Luyện nói phản xạ</td></tr>
<tr><td>Làm đề có đáp án</td><td>Phân tích lỗi sai lặp lại</td></tr>
</tbody>
</table>

<h2>Mẫu 1 tuần: 1 buổi gia sư và 5 ngày tự học</h2>
<ol>
<li><strong>Thứ 2:</strong> học từ mới của bài, mỗi từ đặt một câu. 30 phút.</li>
<li><strong>Thứ 3:</strong> xem ngữ pháp, làm bài tập, đánh dấu chỗ chưa hiểu. 30 phút.</li>
<li><strong>Thứ 4:</strong> nghe bài khoá, đọc nhại theo từng câu, ghi âm. 20 phút.</li>
<li><strong>Thứ 5:</strong> viết đoạn 5 đến 8 câu, gửi gia sư trước. 30 phút.</li>
<li><strong>Thứ 6:</strong> ôn từ bằng thẻ. 15 phút.</li>
<li><strong>Cuối tuần:</strong> gặp gia sư. Buổi này không giảng lại từ đầu mà đi thẳng vào danh sách chỗ vướng.</li>
</ol>
<p>Phần tự học, bạn có thể dùng <a href="/courses">các khoá học trên HSK 360</a> và làm đề ở <a href="/phong-thi">phòng thi ảo</a>.</p>

<h2>Sổ lỗi: thứ giúp một buổi mỗi tuần vẫn hiệu quả</h2>
<p>Chia vở thành ba cột: câu mình viết sai, câu đúng, lý do. Ví dụ:</p>
<ul>
<li>Sai: 我见面他。 Đúng: <strong>我跟他见面。</strong> (Wǒ gēn tā jiànmiàn.) Vì 见面 không mang tân ngữ trực tiếp.</li>
<li>Sai: 我很喜欢吃饭在家。 Đúng: <strong>我很喜欢在家吃饭。</strong> (Wǒ hěn xǐhuan zài jiā chīfàn.) Vì nơi chốn đứng trước động từ.</li>
<li>Sai: 他是很高。 Đúng: <strong>他很高。</strong> (Tā hěn gāo.) Vì tính từ làm vị ngữ thường không cần 是.</li>
</ul>
<p>Mỗi tháng, bạn đọc lại sổ với gia sư. Lỗi nào không còn lặp thì gạch đi.</p>

<h2>Khi nào 1 buổi mỗi tuần là không đủ?</h2>
<ul>
<li>Bạn mới học và chưa phát âm vững. Tháng đầu nên học 2 buổi.</li>
<li>Còn dưới 2 tháng là thi HSK.</li>
<li>Bạn biết mình khó tự học, tuần nào cũng để trống bài.</li>
</ul>

<h2>Bắc Từ Liêm gồm những phường nào?</h2>
<p>Quận Bắc Từ Liêm cũ nay chủ yếu gồm năm phường <strong>Đông Ngạc, Xuân Đỉnh, Phú Diễn, Tây Tựu, Thượng Cát</strong>. Các ga metro Nhổn, Minh Khai, Phú Diễn nằm dọc đường 32, hẹn gia sư gần ga là cách tiết kiệm thời gian. Khu Thượng Cát, Tây Tựu xa hơn, nên cân nhắc học online một phần.</p>

<h2>Đăng ký gia sư tiếng Trung Bắc Từ Liêm</h2>
<p>Bạn ghi mức chi tiêu mỗi tháng và phần đã tự học được vào <a href="${SIGNUP}">form tìm gia sư</a>. Gia sư sinh viên thường có học phí thấp hơn giáo viên, xem cụ thể ở <a href="${PRICE}">bảng học phí</a>. Trung tâm liên hệ lại và xếp 1 buổi học thử có tính phí. Cách ước tính tiền học cả khoá có trong bài ${link('hoc-phi-gia-su-tieng-trung', 'học phí gia sư tiếng Trung')}.</p>
`;

const namTuLiem = `
<p>Mỹ Đình, Phạm Hùng, Mễ Trì tập trung nhiều văn phòng, nên <strong>gia sư tiếng Trung Nam Từ Liêm</strong> hay được hỏi cho một việc cụ thể: họp với đối tác Trung Quốc, đọc email, hoặc phỏng vấn vào công ty dùng tiếng Trung. Học tiếng Trung công việc cần bắt đầu từ tình huống của chính bạn.</p>

<h2>Liệt kê việc cần dùng tiếng Trung trước khi học</h2>
<p>Bạn viết ra 5 việc hay gặp nhất và nộp cho gia sư ở buổi đầu. Ví dụ: chào khách, giới thiệu công ty, báo giá, hẹn lịch, nhắn WeChat. Từ danh sách này, gia sư chọn mẫu câu, thay vì dạy tuần tự hết một cuốn giáo trình thương mại dày.</p>

<h2>Mẫu câu cho cuộc họp và tin nhắn</h2>
<table>
<thead><tr><th>Tình huống</th><th>Câu</th><th>Phiên âm và nghĩa</th></tr></thead>
<tbody>
<tr><td>Mở đầu</td><td>很高兴认识您，这是我的名片。</td><td>Hěn gāoxìng rènshi nín, zhè shì wǒ de míngpiàn. Rất vui được gặp anh/chị, đây là danh thiếp của tôi.</td></tr>
<tr><td>Xin nói chậm</td><td>不好意思，您能说慢一点儿吗？</td><td>Bù hǎoyìsi, nín néng shuō màn yìdiǎnr ma? Xin lỗi, anh/chị nói chậm một chút được không?</td></tr>
<tr><td>Hẹn lịch</td><td>我们下周三下午开会，可以吗？</td><td>Wǒmen xià zhōusān xiàwǔ kāihuì, kěyǐ ma? Chiều thứ tư tuần sau chúng ta họp được không?</td></tr>
<tr><td>Báo giá</td><td>报价单我今天发给您。</td><td>Bàojiàdān wǒ jīntiān fā gěi nín. Hôm nay tôi gửi báo giá cho anh/chị.</td></tr>
<tr><td>Cần xác nhận</td><td>我确认以后再回复您。</td><td>Wǒ quèrèn yǐhòu zài huífù nín. Tôi xác nhận rồi trả lời anh/chị sau.</td></tr>
</tbody>
</table>
<p>Câu "xin nói chậm" và "tôi xác nhận rồi trả lời" nên thuộc đầu tiên. Chúng cho bạn thời gian suy nghĩ khi chưa nghe kịp.</p>

<h2>Cần HSK mấy để đi làm?</h2>
<p>Không có con số chung. Mỗi nhà tuyển dụng yêu cầu khác nhau, và nhiều nơi kiểm tra nói trực tiếp thay vì chỉ nhìn chứng chỉ. Bạn hãy mở vài tin tuyển dụng đúng vị trí mình muốn, ghi lại yêu cầu rồi đặt mục tiêu theo đó. Nếu tin ghi HSK 4 mà bạn đang ở HSK 2, hãy học nền trước, tiếng Trung thương mại để sau.</p>

<h2>Luyện phỏng vấn cùng gia sư trong 4 buổi</h2>
<ol>
<li><strong>Buổi 1:</strong> viết và sửa phần tự giới thiệu 1 phút.</li>
<li><strong>Buổi 2:</strong> nói về kinh nghiệm làm việc, tập dùng con số.</li>
<li><strong>Buổi 3:</strong> trả lời câu khó: điểm yếu, lý do nghỉ việc cũ, mức lương mong muốn.</li>
<li><strong>Buổi 4:</strong> phỏng vấn thử từ đầu đến cuối, ghi âm và chữa.</li>
</ol>
<p>Bốn buổi này dành cho người đã giao tiếp được. Người mới học không thể thay nền tảng bằng việc học thuộc câu trả lời.</p>

<h2>Lưu ý bảo mật</h2>
<p>Khi mang email hay hợp đồng ra học, bạn xoá tên khách, số tiền và thông tin nội bộ. Gia sư chỉ cần cấu trúc câu, không cần dữ liệu thật.</p>

<h2>Khu vực và giờ học</h2>
<p>Quận Nam Từ Liêm cũ nay chủ yếu gồm bốn phường <strong>Từ Liêm, Xuân Phương, Tây Mỗ, Đại Mỗ</strong>. Đường Phạm Hùng, Lê Đức Thọ, Đại lộ Thăng Long đông vào giờ tan sở. Học tại văn phòng sau giờ làm thường tiện hơn chạy về nhà rồi mới học.</p>

<h2>Đăng ký gia sư tiếng Trung Nam Từ Liêm</h2>
<p>Trong <a href="${SIGNUP}">form đăng ký</a>, chọn tiếng Trung thương mại, ghi ngành nghề và 5 việc ở trên. HSK 360 tìm người, báo học phí và xếp buổi học thử có tính phí. Bạn xem mức tham khảo của lớp thương mại ở <a href="${PRICE}">bảng học phí</a>.</p>
`;

const ngoaiThanh = `
<p>Tìm <strong>gia sư tiếng Trung ngoại thành Hà Nội</strong> như Gia Lâm, Đông Anh, Thanh Trì, Hoài Đức khó hơn nội thành: người dạy ít, đường xa, buổi tối ngại đi. Nhưng không phải cứ xa là hết cách. Dưới đây là cách tăng khả năng tìm được người và cách học khi chưa tìm được.</p>

<h2>Bốn cách để dễ tìm được gia sư hơn</h2>
<ol>
<li><strong>Gộp buổi:</strong> thay vì 3 buổi ngắn, đăng ký 2 buổi dài hơn. Gia sư đỡ một lượt đi lại nên dễ nhận lớp.</li>
<li><strong>Học cuối tuần, ban ngày:</strong> sinh viên thường rảnh hơn và đi lại an toàn hơn.</li>
<li><strong>Ghép nhóm với hàng xóm:</strong> một chuyến đi dạy được 2 đến 3 người.</li>
<li><strong>Chấp nhận học kết hợp:</strong> 2 tuần gặp trực tiếp một lần, còn lại online.</li>
</ol>

<h2>Từng khu vực nên học hình thức nào?</h2>
<table>
<thead><tr><th>Khu vực</th><th>Đặc điểm</th><th>Gợi ý</th></tr></thead>
<tbody>
<tr><td>Gia Lâm (Trâu Quỳ, Bát Tràng, Ninh Hiệp)</td><td>Có Học viện Nông nghiệp, chợ vải, làng gốm</td><td>Trực tiếp với gia sư ở gần. Người buôn bán nên học giao tiếp mua hàng, trả giá</td></tr>
<tr><td>Đông Anh</td><td>Rộng, gần khu công nghiệp Thăng Long</td><td>Học kết hợp. Người làm theo ca nên học online</td></tr>
<tr><td>Thanh Trì</td><td>Sát Hoàng Mai, Hà Đông</td><td>Có thể mời gia sư từ hai khu này sang</td></tr>
<tr><td>Hoài Đức, Đan Phượng</td><td>Nhiều khu đô thị mới phía Tây</td><td>Trực tiếp cuối tuần, online trong tuần</td></tr>
<tr><td>Sóc Sơn, Mê Linh, Sơn Tây, Ba Vì</td><td>Xa trung tâm</td><td>Ưu tiên online, chỉ học trực tiếp nếu có người sống gần</td></tr>
</tbody>
</table>
<p>Từ ngày 1/7/2025, Hà Nội bỏ cấp huyện và lập các xã mới. Khi đăng ký, bạn ghi cả tên xã mới lẫn tên huyện cũ để tránh nhầm.</p>

<h2>Nếu buôn bán, nhập hàng: học 6 câu này trước</h2>
<ul>
<li>这个怎么卖？(Zhège zěnme mài?): Cái này bán thế nào?</li>
<li>批发价多少？(Pīfājià duōshao?): Giá sỉ bao nhiêu?</li>
<li>最少要拿多少？(Zuìshǎo yào ná duōshao?): Lấy ít nhất bao nhiêu?</li>
<li>有别的颜色吗？(Yǒu bié de yánsè ma?): Có màu khác không?</li>
<li>什么时候能发货？(Shénme shíhou néng fāhuò?): Khi nào gửi hàng được?</li>
<li>质量有问题可以退吗？(Zhìliàng yǒu wèntí kěyǐ tuì ma?): Hàng lỗi có trả được không?</li>
</ul>

<h2>Học online ở nơi mạng yếu</h2>
<ul>
<li>Cắm dây mạng hoặc ngồi gần bộ phát wifi, nhờ người nhà tạm dừng xem phim lúc học.</li>
<li>Gửi tài liệu trước. Nếu mạng chậm, tắt hình và giữ tiếng.</li>
<li>Chuẩn bị sẵn 4G để đổi khi mất mạng.</li>
<li>Viết chữ ra giấy, chụp gửi qua Zalo thay vì giơ lên camera.</li>
</ul>

<h2>Trong lúc chờ xếp gia sư</h2>
<p>Bạn đừng để trống vài tuần. Học trước phần phát âm và các bài đầu trong <a href="/courses">khoá học trên HSK 360</a>, ghi lại chỗ không chắc. Đến khi có gia sư, buổi đầu sẽ có việc để làm ngay.</p>

<h2>Đăng ký gia sư tiếng Trung ngoại thành Hà Nội</h2>
<p>Điền <a href="${SIGNUP}">form tìm gia sư</a>, ghi xã, mốc dễ tìm và các hình thức bạn chấp nhận. Nếu khu vực chưa có người phù hợp, trung tâm sẽ trao đổi với bạn về phương án online. Học phí tham khảo ở <a href="${PRICE}">bảng học phí</a>, buổi học thử có tính phí. Bạn ở nội thành thì xem ${link('gia-su-tieng-trung-tai-ha-noi', 'gia sư tiếng Trung tại Hà Nội')}.</p>
`;

const post = (slug, area, title, seoTitle, description, content) => ({
  slug, cover: `${slug}.jpg`, category: CATEGORY, title, seoTitle, description,
  focusKeyword: `gia sư tiếng Trung ${area}`, coverAlt: `Gia sư tiếng Trung ${area}`, content
});

const posts = [
  post('gia-su-tieng-trung-cau-giay', 'Cầu Giấy', 'Gia sư tiếng Trung Cầu Giấy: học kèm cho sinh viên và người ôn HSK', 'Gia sư tiếng Trung Cầu Giấy cho sinh viên, ôn HSK',
    'Tìm gia sư tiếng Trung Cầu Giấy: sinh viên nên học kèm phần nào, xếp lịch theo học kỳ ra sao, học ở đâu khi ở trọ và cách đăng ký.', cauGiay),
  post('gia-su-tieng-trung-dong-da', 'Đống Đa', 'Gia sư tiếng Trung Đống Đa: chuẩn bị học bổng, du học và phỏng vấn', 'Gia sư tiếng Trung Đống Đa: ôn học bổng, du học',
    'Gia sư tiếng Trung Đống Đa cho người chuẩn bị học bổng, du học: luyện HSK, viết kế hoạch học tập và tập các câu phỏng vấn hay gặp.', dongDa),
  post('gia-su-tieng-trung-ba-dinh', 'Ba Đình', 'Gia sư tiếng Trung Ba Đình: lịch học cho người đi làm bận rộn', 'Gia sư tiếng Trung Ba Đình cho người đi làm bận',
    'Tìm gia sư tiếng Trung Ba Đình khi hay về muộn: lịch 2 buổi mỗi tuần, cách học lại sau thời gian bỏ dở và chọn học ở nhà hay văn phòng.', baDinh),
  post('gia-su-tieng-trung-hoan-kiem', 'Hoàn Kiếm', 'Gia sư tiếng Trung Hoàn Kiếm: học để bán hàng, đón khách phố cổ', 'Gia sư tiếng Trung Hoàn Kiếm: học để bán hàng',
    'Gia sư tiếng Trung Hoàn Kiếm cho cửa hàng, khách sạn, quán ăn: 10 câu bán hàng có phiên âm, cách học theo tình huống và chọn giờ học.', hoanKiem),
  post('gia-su-tieng-trung-hai-ba-trung', 'Hai Bà Trưng', 'Gia sư tiếng Trung Hai Bà Trưng: lộ trình cho sinh viên kỹ thuật', 'Gia sư tiếng Trung Hai Bà Trưng cho dân kỹ thuật',
    'Gia sư tiếng Trung Hai Bà Trưng cho sinh viên kỹ thuật, kinh tế: lộ trình 3 giai đoạn, từ vựng kỹ thuật cơ bản và cách học khi bận đồ án.', haiBaTrung),
  post('gia-su-tieng-trung-thanh-xuan', 'Thanh Xuân', 'Gia sư tiếng Trung Thanh Xuân: tháng đầu cho người mới bắt đầu', 'Gia sư tiếng Trung Thanh Xuân cho người mới',
    'Mới học nên tìm gia sư tiếng Trung Thanh Xuân thế nào? Bảng lỗi phát âm người Việt hay gặp và kế hoạch 4 tuần đầu học cùng gia sư.', thanhXuan),
  post('gia-su-tieng-trung-ha-dong', 'Hà Đông', 'Gia sư tiếng Trung Hà Đông: học cho con và đọc tài liệu y học cổ truyền', 'Gia sư tiếng Trung Hà Đông cho bé và người học y',
    'Gia sư tiếng Trung Hà Đông cho trẻ em ở khu đô thị và sinh viên y học cổ truyền: từ vựng Hán Việt, cách chọn người dạy, đi lại bằng metro.', haDong),
  post('gia-su-tieng-trung-hoang-mai', 'Hoàng Mai', 'Gia sư tiếng Trung Hoàng Mai: học riêng hay ghép nhóm cùng chung cư?', 'Gia sư tiếng Trung Hoàng Mai: học riêng hay nhóm',
    'Tìm gia sư tiếng Trung Hoàng Mai: so sánh học riêng và ghép nhóm nhỏ cùng toà nhà, 5 điều cần thống nhất và cách chuẩn bị buổi học.', hoangMai),
  post('gia-su-tieng-trung-long-bien', 'Long Biên', 'Gia sư tiếng Trung Long Biên: xếp lớp sao cho khỏi lo kẹt cầu', 'Gia sư tiếng Trung Long Biên: khỏi lo kẹt cầu',
    'Gia sư tiếng Trung Long Biên: kết hợp học trực tiếp và online, câu giao tiếp trong xưởng cho người đi làm và 6 câu nên hỏi gia sư ở xa.', longBien),
  post('gia-su-tieng-trung-tay-ho', 'Tây Hồ', 'Gia sư tiếng Trung Tây Hồ: kèm con học trường song ngữ, quốc tế', 'Gia sư tiếng Trung Tây Hồ cho bé trường song ngữ',
    'Chọn gia sư tiếng Trung Tây Hồ cho con học trường song ngữ, quốc tế: giản thể hay phồn thể, bám chương trình trường và giữ nhịp khi nghỉ hè.', tayHo),
  post('gia-su-tieng-trung-bac-tu-liem', 'Bắc Từ Liêm', 'Gia sư tiếng Trung Bắc Từ Liêm: 1 buổi mỗi tuần vẫn tiến bộ', 'Gia sư tiếng Trung Bắc Từ Liêm: học tiết kiệm',
    'Gia sư tiếng Trung Bắc Từ Liêm cho sinh viên muốn tiết kiệm: phần nào tự học, phần nào cần người sửa, lịch 1 tuần mẫu và cách lập sổ lỗi.', bacTuLiem),
  post('gia-su-tieng-trung-nam-tu-liem', 'Nam Từ Liêm', 'Gia sư tiếng Trung Nam Từ Liêm: tiếng Trung công việc, họp và phỏng vấn', 'Gia sư tiếng Trung Nam Từ Liêm cho công việc',
    'Gia sư tiếng Trung Nam Từ Liêm cho dân văn phòng: mẫu câu họp, báo giá, nhắn tin với đối tác và 4 buổi luyện phỏng vấn bằng tiếng Trung.', namTuLiem),
  post('gia-su-tieng-trung-ngoai-thanh-ha-noi', 'ngoại thành Hà Nội', 'Gia sư tiếng Trung ngoại thành Hà Nội: Gia Lâm, Đông Anh, Thanh Trì, Hoài Đức', 'Gia sư tiếng Trung ngoại thành Hà Nội',
    'Tìm gia sư tiếng Trung ngoại thành Hà Nội: cách dễ có người nhận lớp, gợi ý cho Gia Lâm, Đông Anh, Thanh Trì, Hoài Đức và học online.', ngoaiThanh)
];

/** Danh sách link chèn cuối bài "Gia sư tiếng Trung tại Hà Nội" (chỉ khi quản trị chưa sửa bài đó). */
const areaLinks = `
<h2>Gia sư tiếng Trung theo khu vực</h2>
<ul>
${posts.map((p) => `<li>${link(p.slug, p.title)}</li>`).join('\n')}
</ul>
`;

module.exports = { posts, areaLinks };
