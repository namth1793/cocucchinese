/** 3 bài ngày 24/12/2026 cho người Việt ở nước ngoài: ở Mỹ, ở Úc, cho trẻ em. Giờ đổi theo múi giờ năm 2027. */
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const HSK1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const TOPIC = '/courses/4f5d3cd7-2655-42d4-8c25-aa316c8a5f8c';
const YCT1 = '/courses/a101fd15-ca36-451d-9012-d6f8433e7efe';
const YCT2 = '/courses/1cd14baa-2648-4ff6-bd2d-bdddcb33232a';
const SONG = '/courses/5db3a184-1013-4fa8-8e90-623880f2b88f';
const TUTOR = '/gia-su-tieng-trung';
const CAT = 'Kinh nghiệm học tiếng Trung';

const my = `
<p><strong>Học tiếng Trung online ở Mỹ</strong> với giáo viên người Việt có hai chỗ hay vướng: lệch múi giờ và cách đóng học phí. Bài này có bảng đổi giờ cho từng bang, cách sắp lịch cho người đi làm, cách nhờ người nhà đóng học phí bằng tài khoản Việt Nam, và một kế hoạch 4 tuần để tự bắt đầu trước khi tìm giáo viên.</p>

<h2>Vì sao người Việt ở Mỹ nên học với giáo viên người Việt?</h2>
<p>Nhiều lớp ở Mỹ giải thích ngữ pháp bằng tiếng Anh. Với người Việt, đi vòng qua tiếng Anh thường mất thêm một bước, trong khi tiếng Việt có sẵn hai lợi thế:</p>
<ul>
<li><strong>Từ Hán Việt.</strong> ${zh('注意')} (zhùyì) là "chú ý", ${zh('准备')} (zhǔnbèi) là "chuẩn bị", ${zh('国家')} (guójiā) là "quốc gia". Người Việt đoán được nghĩa, người nói tiếng Anh phải học thuộc.</li>
<li><strong>Thanh điệu.</strong> Tiếng Việt cũng có thanh, nên tai bạn đã quen phân biệt cao thấp. Phần cần sửa là thanh 4 và các âm zh, ch, sh, z, c, s.</li>
</ul>
<p>Giáo viên người Việt biết trước bạn sẽ sai ở đâu, ví dụ hay nói ngược trật tự "sách của tôi" thành ${zh('书我的')} thay vì ${zh('我的书')}.</p>

<h2>Học tiếng Trung online ở Mỹ vào giờ nào?</h2>
<p>Buổi tối ở Mỹ là buổi sáng hôm sau ở Việt Nam. Bảng dưới tính cho lớp bắt đầu lúc 7 giờ tối giờ Mỹ:</p>
${table(['Nơi bạn ở', 'Mùa đông', 'Mùa hè'], [
    ['California, Seattle', '10 giờ sáng', '9 giờ sáng'],
    ['Colorado', '9 giờ sáng', '8 giờ sáng'],
    ['Texas (Houston, Dallas)', '8 giờ sáng', '7 giờ sáng'],
    ['Florida (Orlando), Virginia, New York', '7 giờ sáng', '6 giờ sáng']
  ])}
<p>Hai cột bên phải là giờ Việt Nam của <strong>ngày hôm sau</strong>. Ví dụ bạn ở San Jose học tối thứ Ba thì ở Việt Nam đã là sáng thứ Tư. Khi hẹn lịch, hãy ghi cả hai: "7 giờ tối thứ Ba giờ California, tức 10 giờ sáng thứ Tư giờ Việt Nam".</p>
<p><strong>Nhớ hai ngày đổi giờ.</strong> Phần lớn nước Mỹ vặn đồng hồ vào tháng 3 và tháng 11, còn Việt Nam thì không. Năm 2027 là ngày 14/3 và 7/11. Sau hai ngày này, lớp sẽ lệch 1 tiếng nếu hai bên không hẹn lại.</p>
<p>HSK 360 xếp lịch theo giờ của bạn, kể cả sáng sớm, tối muộn hay cuối tuần. Bạn chỉ cần báo mình ở bang nào và rảnh lúc nào.</p>

<h2>Sắp lịch cho người đi làm</h2>
<ul>
<li><strong>Làm giờ hành chính:</strong> 2 buổi tối trong tuần, thêm 15 phút ôn từ mỗi ngày.</li>
<li><strong>Làm tiệm nail, nhà hàng, làm ca:</strong> chọn ngày nghỉ cố định, học 1 buổi dài hơn, những ngày còn lại làm bài tập trên điện thoại lúc vắng khách.</li>
<li><strong>Sinh viên:</strong> học 2 đến 3 buổi, tránh tuần thi giữa kỳ và cuối kỳ.</li>
</ul>
<p>Hai buổi đều đặn mỗi tuần tốt hơn năm buổi rồi bỏ. Tiếng Trung quên rất nhanh nếu nghỉ hai tuần liền.</p>

<h2>Đóng học phí từ Mỹ thế nào?</h2>
<p>HSK 360 nhận học phí qua tài khoản ngân hàng tại Việt Nam. Cách đơn giản nhất là <strong>nhờ người nhà ở Việt Nam chuyển khoản giúp</strong>, ghi tên học viên trong nội dung chuyển tiền rồi gửi ảnh biên lai cho trung tâm. Bạn không cần mở tài khoản Việt Nam.</p>
<p>Mức học phí tham khảo có trên trang <a href="${TUTOR}">gia sư tiếng Trung</a>. Trung tâm thống nhất học phí với bạn trước buổi đầu tiên. Bạn được học thử 1 buổi, buổi này tính phí như buổi thường, và được đổi gia sư miễn phí nếu thấy không hợp.</p>

<h2>Kế hoạch 4 tuần tự học trước khi tìm giáo viên</h2>
<ol>
<li><strong>Tuần 1:</strong> học bảng pinyin và 4 thanh. Mỗi ngày đọc to và ghi âm 10 phút.</li>
<li><strong>Tuần 2:</strong> chào hỏi, giới thiệu bản thân, đếm số. Làm bài tương tác trong <a href="${HSK1}">khoá HSK 1</a>.</li>
<li><strong>Tuần 3:</strong> học theo tình huống gần bạn nhất: mua sắm, ăn uống, công việc. Chọn trong <a href="${TOPIC}">khoá tiếng Trung theo chủ đề</a>.</li>
<li><strong>Tuần 4:</strong> ôn lại và nói thử với người quen, hoặc khi đi chợ Trung Quốc gần nhà.</li>
</ol>
<p>Sau 4 tuần, bạn sẽ biết mình cần giáo viên sửa phần nào, và buổi học đầu tiên đỡ phí thời gian hơn.</p>

<h2>5 câu dùng được ngay khi gặp khách nói tiếng Trung</h2>
${table(['Chữ Hán', 'Pinyin', 'Nghĩa'], [
    [zh('欢迎光临'), 'huānyíng guānglín', 'Chào mừng quý khách'],
    [zh('请坐'), 'qǐng zuò', 'Mời ngồi'],
    [zh('请等一下'), 'qǐng děng yíxià', 'Xin chờ một chút'],
    [zh('一共二十块'), 'yígòng èrshí kuài', 'Tổng cộng 20 đô'],
    [zh('谢谢，慢走'), 'xièxie, màn zǒu', 'Cảm ơn, anh chị đi nhé']
  ])}
<p>${zh('块')} là cách nói miệng của đơn vị tiền. Người Trung Quốc ở Mỹ cũng dùng từ này cho đô la.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Khách ở Mỹ nói tiếng Quảng Đông thì học tiếng phổ thông có ích không?</h3>
<p>Có, vì nhiều người nói tiếng Quảng Đông cũng hiểu tiếng phổ thông, và chứng chỉ HSK thi bằng tiếng phổ thông. Nếu cả khu bạn ở chỉ nói tiếng Quảng Đông thì hãy học thêm vài câu chào bằng tiếng này.</p>
<h3>Nên học chữ giản thể hay phồn thể?</h3>
<p>Muốn thi HSK thì học giản thể. Biển hiệu ở các khu phố Hoa lâu đời thường viết phồn thể, bạn có thể làm quen dần sau khi có nền.</p>
<h3>Ở Mỹ đăng ký học bằng cách nào?</h3>
<p>Bạn điền form trên trang <a href="${TUTOR}">gia sư tiếng Trung</a>, chọn hình thức online, ghi bang bạn ở và giờ rảnh vào phần ghi chú. Nên để số điện thoại có dùng Zalo để trung tâm liên lạc được.</p>
<p>Nhà có con nhỏ? Xem thêm bài <a href="/bai-viet/tieng-trung-cho-tre-em-viet-o-nuoc-ngoai">tiếng Trung cho trẻ em Việt ở nước ngoài</a>.</p>
`;

const uc = `
<p><strong>Học tiếng Trung online ở Úc</strong> với giáo viên tại Việt Nam thuận hơn nhiều nước khác, vì hai bên chỉ lệch từ 1 đến 4 tiếng. Tan làm ở Sydney hay Melbourne thì ở Việt Nam mới xế chiều. Bài này có bảng đổi giờ cho từng thành phố, gợi ý lịch học theo công việc, cách đóng học phí và một buổi học mẫu.</p>

<h2>Học tiếng Trung online ở Úc: lệch giờ bao nhiêu?</h2>
<p>Lớp bắt đầu lúc 7 giờ tối giờ địa phương thì ở Việt Nam là:</p>
${table(['Thành phố', 'Tháng 10 đến đầu tháng 4', 'Tháng 4 đến tháng 9'], [
    ['Sydney, Melbourne, Canberra', '3 giờ chiều', '4 giờ chiều'],
    ['Brisbane', '4 giờ chiều', '4 giờ chiều'],
    ['Adelaide', '3 giờ 30 chiều', '4 giờ 30 chiều'],
    ['Darwin', '4 giờ 30 chiều', '4 giờ 30 chiều'],
    ['Perth', '6 giờ tối', '6 giờ tối']
  ])}
<p>Lý do có hai cột: Sydney, Melbourne, Canberra và Adelaide đổi giờ mùa hè, còn Brisbane, Darwin, Perth và Việt Nam thì không. Năm 2027, đồng hồ lùi lại ngày 4/4 và chạy lên ngày 3/10. Gần hai ngày này, hãy nhắn giáo viên xác nhận lại giờ.</p>
<p>Khác với người ở Mỹ, bạn và giáo viên luôn học <strong>cùng một ngày</strong>, nên ít nhầm lịch hơn hẳn. HSK 360 xếp lịch theo giờ bạn rảnh, kể cả sáng sớm hay cuối tuần.</p>

<h2>Chọn lịch theo công việc của bạn</h2>
<ul>
<li><strong>Du học sinh:</strong> học 2 buổi tối, tránh tuần nộp bài. Nếu đang học ngành kinh doanh hay du lịch, nên ưu tiên giao tiếp trước, thi chứng chỉ sau.</li>
<li><strong>Làm bếp, làm tiệm bánh, làm nông trại:</strong> ca thường bắt đầu rất sớm, nên học đầu giờ chiều khi vừa tan ca và chưa quá mệt.</li>
<li><strong>Bán hàng, làm nail, chăm sóc khách:</strong> học theo tình huống, mỗi tuần 5 đến 10 câu dùng được ngay ở chỗ làm.</li>
<li><strong>Ở nhà chăm con:</strong> chọn giờ con ngủ trưa hoặc con đi học, mỗi buổi ngắn cũng được miễn là đều.</li>
</ul>

<h2>Tiếng Trung có dùng được nhiều ở Úc không?</h2>
<p>Có. Theo Tổng điều tra dân số Úc năm 2021, tiếng phổ thông Trung Quốc là ngôn ngữ được dùng ở nhà nhiều nhất tại Úc sau tiếng Anh, với khoảng 685.000 người. Tiếng Việt cũng nằm trong nhóm đầu với khoảng 321.000 người. Nhiều khu có cả người Việt lẫn người Hoa buôn bán cạnh nhau, nên bạn có chỗ luyện nói ngay khi đi chợ.</p>

<h2>Một buổi học online nên có gì?</h2>
${table(['Thời gian', 'Việc làm'], [
    ['10 phút đầu', 'Ôn từ buổi trước, giáo viên hỏi, bạn trả lời'],
    ['20 phút', 'Học mẫu câu mới theo một tình huống'],
    ['20 phút', 'Đóng vai: bạn là người bán, giáo viên là khách'],
    ['10 phút cuối', 'Sửa phát âm, giao bài tập']
  ])}
<p>Đây là khung gợi ý cho buổi 60 phút. Khi học thử, bạn hãy để ý xem mình được nói bao nhiêu. Nếu cả buổi chỉ ngồi nghe, hãy góp ý ngay hoặc đổi người dạy.</p>

<h2>Đóng học phí từ Úc</h2>
<p>Học phí chuyển vào tài khoản ngân hàng tại Việt Nam. Phần lớn học viên ở xa sẽ tiện nhất khi <strong>nhờ người nhà ở Việt Nam chuyển giúp</strong>. Nhớ ghi tên học viên trong nội dung và gửi biên lai cho trung tâm.</p>
<p>Mức học phí tham khảo có trên trang <a href="${TUTOR}">gia sư tiếng Trung</a>, và được thống nhất trước khi học. Bạn học thử 1 buổi có tính phí, không hợp thì được đổi gia sư miễn phí.</p>

<h2>Mẫu câu hay dùng khi bán hàng ở Úc</h2>
${table(['Chữ Hán', 'Pinyin', 'Nghĩa'], [
    [zh('您要什么？'), 'nín yào shénme?', 'Anh chị cần gì ạ?'],
    [zh('这个多少钱？'), 'zhège duōshao qián?', 'Cái này bao nhiêu tiền?'],
    [zh('可以刷卡吗？'), 'kěyǐ shuākǎ ma?', 'Quẹt thẻ được không?'],
    [zh('要袋子吗？'), 'yào dàizi ma?', 'Có cần túi không ạ?'],
    [zh('在这儿吃还是带走？'), 'zài zhèr chī háishi dàizǒu?', 'Ăn ở đây hay mang đi?']
  ])}
<p><strong>Thử tự làm:</strong> khách hỏi ${zh('可以刷卡吗？')}, bạn muốn trả lời "Được ạ" thì nói gì? Đáp án: ${zh('可以。')} (kěyǐ). Trong tiếng Trung, câu hỏi dùng từ nào thì thường trả lời bằng chính từ đó.</p>

<h2>Bắt đầu từ đâu?</h2>
<ol>
<li>Người mới hoàn toàn: làm vài bài đầu của <a href="${HSK1}">khoá HSK 1</a> trên điện thoại để quen pinyin.</li>
<li>Cần dùng ngay ở chỗ làm: chọn tình huống trong <a href="${TOPIC}">khoá tiếng Trung theo chủ đề</a>.</li>
<li>Muốn có người sửa phát âm: điền form ở trang <a href="${TUTOR}">gia sư tiếng Trung</a>, chọn online, ghi thành phố bạn ở và giờ rảnh vào ghi chú. Nên để số điện thoại có dùng Zalo.</li>
</ol>
<p>Bạn có con nhỏ sinh ra ở Úc? Đọc tiếp bài <a href="/bai-viet/tieng-trung-cho-tre-em-viet-o-nuoc-ngoai">tiếng Trung cho trẻ em Việt ở nước ngoài</a>.</p>
`;

const be = `
<p>Dạy <strong>tiếng Trung cho trẻ em Việt ở nước ngoài</strong> khác với dạy trẻ trong nước. Các bé thường nghĩ bằng tiếng Anh, nghe được tiếng Việt nhưng nói chưa trôi, và cả tuần đã kín lịch học ở trường. Bài này giúp bố mẹ quyết định khi nào nên bắt đầu, chọn cấp YCT nào, học ra sao để tiếng Trung không lấn mất tiếng Việt.</p>

<h2>Có nên cho con học thêm tiếng Trung khi tiếng Việt chưa vững?</h2>
<p>Được, nếu nhà mình giữ một nguyên tắc: <strong>tiếng Việt vẫn là tiếng nói ở nhà</strong>. Tiếng Trung chỉ là một môn học vui, vài buổi ngắn mỗi tuần. Bố mẹ đừng cắt giờ nói tiếng Việt với con để dành cho tiếng Trung.</p>
<p>Hai thứ tiếng này còn hỗ trợ nhau. Khi con học ${zh('学生')} (xuésheng), bố mẹ nói luôn "học sinh". Khi con học ${zh('动物')} (dòngwù), bố mẹ nói "động vật". Một lần học được cả hai từ, và con thấy tiếng Việt của nhà mình có ích.</p>

<h2>Tiếng Trung cho trẻ em Việt ở nước ngoài bắt đầu từ YCT mấy?</h2>
<p>YCT là bài thi tiếng Trung dành cho học sinh tiểu học và trung học không phải người bản ngữ, gồm 4 cấp thi viết. Gợi ý chọn điểm bắt đầu:</p>
${table(['Bé nhà mình', 'Nên bắt đầu'], [
    ['4 đến 6 tuổi, chưa biết đọc', 'Bài hát, tranh, trò chơi, chưa cần viết'],
    ['6 đến 9 tuổi, mới học', 'YCT 1'],
    ['Đã học vài tháng ở trường', 'Làm thử bài YCT 1, thấy dễ thì sang YCT 2'],
    ['Từ 12 tuổi, học nghiêm túc', 'Có thể vào thẳng HSK 1']
  ])}
<p>Độ tuổi chỉ để tham khảo. Nếu bé chán sau 5 phút, hãy lùi về bài dễ hơn, đừng ép làm cho hết.</p>

<h2>Lịch học 20 phút cho cả tuần</h2>
${table(['Ngày', 'Làm gì'], [
    ['Thứ Hai', '5 từ mới bằng tranh'],
    ['Thứ Tư', 'Làm một bài tương tác trên máy tính bảng'],
    ['Thứ Sáu', 'Hát hoặc xem truyện, không kiểm tra'],
    ['Cuối tuần', 'Học với giáo viên online, bố mẹ ngồi gần']
  ])}
<p>Các ngày khác cho bé nghỉ. Trẻ ở nước ngoài đã phải chuyển qua lại giữa hai thứ tiếng cả ngày, học ngắn mà đều sẽ bền hơn.</p>

<h2>Bốn trò chơi bố mẹ không biết tiếng Trung cũng chơi được</h2>
<ol>
<li><strong>Dán nhãn trong nhà.</strong> Viết ${zh('门')} (mén, cửa), ${zh('桌子')} (zhuōzi, bàn), ${zh('水')} (shuǐ, nước) lên giấy rồi để bé tự dán.</li>
<li><strong>Ai nhanh hơn.</strong> Để 6 thẻ màu trên bàn, bố mẹ bật tiếng, bé chạy lấy thẻ. Bắt đầu với ${zh('红色')} (hóngsè, đỏ) và ${zh('绿色')} (lǜsè, xanh lá).</li>
<li><strong>Con làm cô giáo.</strong> Bé dạy lại bố mẹ 3 từ vừa học. Bố mẹ cứ đọc sai để bé sửa.</li>
<li><strong>Gọi về cho ông bà.</strong> Bé nói một câu tiếng Trung rồi dịch sang tiếng Việt cho ông bà nghe. Cách này luyện cả hai thứ tiếng.</li>
</ol>

<h2>5 câu tiếng Trung đầu tiên cho bé</h2>
${table(['Chữ Hán', 'Pinyin', 'Nghĩa'], [
    [zh('你好！'), 'nǐ hǎo!', 'Xin chào!'],
    [zh('我叫 Linda。'), 'wǒ jiào Linda.', 'Con tên là Linda.'],
    [zh('我六岁。'), 'wǒ liù suì.', 'Con sáu tuổi.'],
    [zh('我是越南人。'), 'wǒ shì Yuènán rén.', 'Con là người Việt Nam.'],
    [zh('我爱妈妈。'), 'wǒ ài māma.', 'Con yêu mẹ.']
  ])}

<h2>Học với giáo viên ở Việt Nam từ Mỹ, Úc</h2>
<p>Giáo viên người Việt có thể giảng bằng tiếng Việt, nên bé vừa học tiếng Trung vừa nghe thêm tiếng mẹ đẻ. Vài điều cần sắp trước:</p>
<ul>
<li><strong>Giờ học:</strong> trung tâm xếp theo giờ của bé. Sáng thứ Bảy lúc 9 giờ ở Sydney là 5 giờ (mùa hè Úc) hoặc 6 giờ sáng ở Việt Nam, nên buổi chiều sẽ dễ tìm giáo viên hơn. Ở California, 5 giờ chiều là 7 hoặc 8 giờ sáng hôm sau ở Việt Nam.</li>
<li><strong>Học phí:</strong> chuyển vào tài khoản ngân hàng Việt Nam, ông bà hoặc người thân ở nhà chuyển giúp là được.</li>
<li><strong>Học thử:</strong> 1 buổi, tính phí như buổi thường. Không hợp thì được đổi gia sư miễn phí.</li>
</ul>
<p>Bảng đổi giờ chi tiết có trong bài <a href="/bai-viet/hoc-tieng-trung-online-o-my">học tiếng Trung online ở Mỹ</a> và <a href="/bai-viet/hoc-tieng-trung-online-o-uc">học tiếng Trung online ở Úc</a>.</p>

<h2>Bố mẹ có thể bắt đầu ngay hôm nay</h2>
<p>Cho bé làm thử một bài trong <a href="${YCT1}">khoá YCT 1</a>, nghe <a href="${SONG}">bài hát tiếng Trung</a>, và nếu bé đã học rồi thì thử <a href="${YCT2}">khoá YCT 2</a>. Khi bé thích, bạn đăng ký giáo viên ở trang <a href="${TUTOR}">gia sư tiếng Trung</a>, chọn online và ghi tuổi của bé cùng nơi ở vào phần ghi chú.</p>
`;

const posts = [{
  slug: 'hoc-tieng-trung-online-o-my', cover: 'hoc-tieng-trung-online-o-my.jpg', category: CAT,
  title: 'Học tiếng Trung online ở Mỹ: giờ học, học phí và cách bắt đầu cho người Việt',
  seoTitle: 'Học tiếng Trung online ở Mỹ cho người Việt',
  description: 'Học tiếng Trung online ở Mỹ với giáo viên người Việt: bảng đổi giờ theo bang, lịch cho người đi làm, cách đóng học phí và kế hoạch 4 tuần đầu.',
  focusKeyword: 'học tiếng Trung online ở Mỹ', coverAlt: 'Học tiếng Trung online ở Mỹ cho người Việt', content: my,
  art: { badge: 'Cho người Việt ở Mỹ', title: ['Học tiếng Trung', 'online ở Mỹ'], sub: 'Đổi giờ theo bang · lịch cho người đi làm', hanzi: '学' }
}, {
  slug: 'hoc-tieng-trung-online-o-uc', cover: 'hoc-tieng-trung-online-o-uc.jpg', category: CAT,
  title: 'Học tiếng Trung online ở Úc: đổi giờ, lịch học và mẫu câu bán hàng cho người Việt',
  seoTitle: 'Học tiếng Trung online ở Úc cho người Việt',
  description: 'Học tiếng Trung online ở Úc với giáo viên tại Việt Nam: bảng đổi giờ Sydney, Melbourne, Perth, lịch theo công việc, học phí và mẫu câu bán hàng.',
  focusKeyword: 'học tiếng Trung online ở Úc', coverAlt: 'Học tiếng Trung online ở Úc cho người Việt', content: uc,
  art: { badge: 'Cho người Việt ở Úc', title: ['Học tiếng Trung', 'online ở Úc'], sub: 'Lệch giờ ít · dễ xếp lịch tối', hanzi: '说' }
}, {
  slug: 'tieng-trung-cho-tre-em-viet-o-nuoc-ngoai', cover: 'tieng-trung-cho-tre-em-viet-o-nuoc-ngoai.jpg', category: CAT,
  title: 'Tiếng Trung cho trẻ em Việt ở nước ngoài: bắt đầu từ đâu, học thế nào?',
  seoTitle: 'Tiếng Trung cho trẻ em Việt ở nước ngoài',
  description: 'Tiếng Trung cho trẻ em Việt ở nước ngoài: chọn cấp YCT theo tuổi, lịch 20 phút mỗi buổi, 4 trò chơi tại nhà và cách giữ tiếng Việt cho con.',
  focusKeyword: 'tiếng Trung cho trẻ em Việt ở nước ngoài', coverAlt: 'Tiếng Trung cho trẻ em Việt ở nước ngoài', content: be,
  art: { badge: 'Cho con em người Việt', title: ['Tiếng Trung cho bé', 'ở nước ngoài'], sub: 'YCT · trò chơi · giữ tiếng Việt', hanzi: '乐' }
}];

module.exports = { posts, categories: [] };
