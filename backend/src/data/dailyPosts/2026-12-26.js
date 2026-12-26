/** 3 bài ngày 26/12/2026, seri Chinh phục HSK 3 (ngày 1): mẹo thi HSK 3, luyện nghe HSK 3, phân biệt 才 và 就. */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const LESSON_CAI = '/lessons/87628986-8f96-4ade-9ae1-cda0a65553d1';
const LESSON_JIUYAO = '/lessons/17abc424-56bf-4404-a5ae-865b85ffeb4a';
// Tài liệu "新版HSK（1-6级）考试结构与样题示例" của 汉考国际, bản đăng tại Viện Khổng Tử Heidelberg.
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';

const meoThi = `
<p><strong>Mẹo thi HSK 3</strong> quan trọng nhất năm nay là: đừng luyện theo đề cũ. Đề mới có 70 câu trong khoảng 83 phút, bỏ dạng nghe đúng/sai và bỏ dạng sắp xếp từ thành câu, thay bằng dạng nhìn tranh đặt câu. Bài này chỉ cách làm từng phần theo đúng đề mẫu mới, cách chia thời gian và 8 câu làm thử có đáp án.</p>

<h2>Đề thi HSK 3 mới gồm những gì?</h2>
${table(['Phần', 'Câu', 'Bạn phải làm gì'], [
    ['Nghe 1', '1-10', 'Nghe hội thoại, chọn tranh A-F'],
    ['Nghe 2', '11-20', 'Nghe hội thoại ngắn và dài hơn, chọn A, B, C'],
    ['Nghe 3', '21-30', 'Nghe một đoạn, chọn A, B, C'],
    ['Đọc 1', '31-40', 'Ghép câu với câu đi cùng'],
    ['Đọc 2', '41-50', 'Chọn từ A-F điền vào chỗ trống'],
    ['Đọc 3', '51-60', 'Đọc đoạn văn, chọn A, B, C'],
    ['Viết 1', '61-65', 'Nhìn pinyin, viết chữ Hán'],
    ['Viết 2', '66-70', 'Nhìn tranh và từ cho sẵn, đặt một câu']
  ])}
<p>Nghe khoảng 23 phút, đọc 30 phút, viết 20 phút, còn lại là thời gian điền thông tin. Nguồn: <a href="${OFFICIAL}">tài liệu cấu trúc đề và câu hỏi mẫu của đơn vị ra đề HSK</a> (tiếng Trung, 12/2025), xem ngày 26/12/2026. Ngoài bài viết trên giấy hoặc máy còn có <a href="/bai-viet/thi-noi-hsk-3">bài thi nói HSK 3</a>.</p>

<h2>Mẹo thi HSK 3 phần nghe: đọc đáp án trước</h2>
<ul>
<li><strong>Phần tranh:</strong> nhìn 6 tranh, gọi tên nhanh việc trong tranh bằng tiếng Trung, ví dụ ${zh('打电话')} (dǎ diànhuà, gọi điện), ${zh('开会')} (kāihuì, họp).</li>
<li><strong>Phần chọn A, B, C:</strong> liếc 3 đáp án để đoán câu hỏi. Ba đáp án là giờ thì sẽ hỏi giờ, là nơi chốn thì sẽ hỏi ở đâu.</li>
<li><strong>Đừng chọn ngay từ đầu tiên nghe thấy.</strong> Người nói hay đổi ý ở câu sau.</li>
</ul>
<p>Cách làm chi tiết và 6 câu luyện nằm ở bài <a href="/bai-viet/luyen-nghe-hsk-3">luyện nghe HSK 3</a>.</p>

<h2>Mẹo phần đọc: làm câu dễ trước, đừng đọc từ đầu đến cuối</h2>
<ol>
<li><strong>Ghép câu:</strong> tìm câu hỏi và câu trả lời đi với nhau trước. Để ý các từ như ${zh('他')}, ${zh('这')}, ${zh('那儿')}: chúng nhắc lại điều vừa nói ở câu kia.</li>
<li><strong>Điền từ:</strong> xem chỗ trống cần danh từ, động từ hay tính từ. Sau ${zh('很')} thường là tính từ, sau ${zh('一个')} là danh từ. Loại theo loại từ rồi mới xét nghĩa.</li>
<li><strong>Đoạn văn:</strong> đọc câu hỏi có dấu ★ trước, gạch từ khoá, rồi mới tìm trong đoạn.</li>
</ol>

<h2>Mẹo phần viết: câu ngắn mà đúng</h2>
<ul>
<li><strong>Viết chữ theo pinyin:</strong> đọc cả câu để chọn đúng chữ đồng âm. Cùng đọc zài nhưng ${zh('在')} là "ở, đang", còn ${zh('再')} là "lại, nữa".</li>
<li><strong>Đặt câu theo tranh:</strong> dùng khung <strong>ai + thời gian + đang làm gì</strong>. Bắt buộc có từ cho sẵn. Ví dụ tranh người nấu ăn, từ ${zh('做饭')}: ${zh('爸爸正在给我们做饭。')} Bàba zhèngzài gěi wǒmen zuòfàn. (Bố đang nấu cơm cho chúng tôi.)</li>
<li>Không chắc một chữ khó thì đổi sang từ dễ hơn. Câu đơn giản và đúng tốt hơn câu dài mà sai.</li>
</ul>

<h2>Chia thời gian: bảng giờ để khỏi bỏ trống câu nào</h2>
${table(['Phần', 'Nên dùng', 'Hết giờ thì'], [
    ['Đọc 1: ghép câu', '7 phút', 'Đánh dấu câu khó, đi tiếp'],
    ['Đọc 2: điền từ', '8 phút', 'Chọn theo loại từ'],
    ['Đọc 3: đoạn văn', '12 phút', 'Chọn đáp án có ý trong đoạn'],
    ['Soát phần đọc', '3 phút', 'Không để trống'],
    ['Viết chữ', '4 phút', 'Bỏ qua chữ quên, quay lại sau'],
    ['Đặt 5 câu', '13 phút', 'Mỗi câu khoảng 2,5 phút'],
    ['Soát phần viết', '3 phút', 'Xem dấu câu, từ cho sẵn']
  ])}
<p>Đây là cách chia chúng tôi gợi ý. Bạn làm thử một đề, phần nào hay thiếu giờ thì cộng thêm cho phần đó.</p>

<h2>Làm thử 8 câu theo dạng đề mới</h2>
<p><strong>A. Ghép câu.</strong> Chọn A ${zh('你的自行车呢？')} B ${zh('外面冷不冷？')} C ${zh('你什么时候回国？')}</p>
<ol>
<li>${zh('下个月五号，机票已经买好了。')}</li>
<li>${zh('被我弟弟骑走了。')}</li>
<li>${zh('有点儿冷，你多穿件衣服吧。')}</li>
</ol>
<p><strong>B. Điền từ.</strong> Chọn ${zh('附近')}, ${zh('短')} hoặc ${zh('认真')}</p>
<ol start="4">
<li>${zh('这条裤子太长了，有没有（　）一点儿的？')}</li>
<li>${zh('我家（　）有一个很大的超市。')}</li>
</ol>
<p><strong>C. Viết chữ Hán</strong></p>
<ol start="6">
<li>${zh('他（')}gēn${zh('）我一起去图书馆。')}</li>
<li>${zh('今天的作业我已经写（')}wán${zh('）了。')}</li>
</ol>
<p><strong>D. Đặt câu.</strong> Câu 8: tranh một bạn nữ đang chạy trong công viên, từ cho sẵn ${zh('跑步')}.</p>
<h3>Đáp án</h3>
<ol>
<li><strong>C.</strong> Hỏi khi nào về nước, trả lời mùng 5 tháng sau.</li>
<li><strong>A.</strong> Hỏi xe đạp đâu, trả lời bị em trai đi mất rồi.</li>
<li><strong>B.</strong> Hỏi ngoài trời có lạnh không.</li>
<li>${zh('短')} (duǎn, ngắn). Trước ${zh('一点儿')} cần tính từ, và quần đang quá dài.</li>
<li>${zh('附近')} (fùjìn, gần đây). Sau "nhà tôi" cần từ chỉ nơi chốn.</li>
<li>${zh('跟')} (cùng với).</li>
<li>${zh('完')} (xong).</li>
<li>Câu mẫu: ${zh('她每天早上都在公园跑步。')} Tā měi tiān zǎoshang dōu zài gōngyuán pǎobù. (Sáng nào cô ấy cũng chạy bộ trong công viên.)</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Đang luyện đề HSK 3 cũ thì có bỏ đi không?</h3>
<p>Không cần bỏ hết. Phần nghe hội thoại, điền từ và đọc đoạn văn vẫn dùng được. Bạn chỉ nên bỏ dạng nghe đúng/sai, và thay dạng sắp xếp từ bằng tập nhìn ảnh đặt câu.</p>
<h3>Phòng thi có trừ điểm câu sai không?</h3>
<p>Tài liệu mẫu không nhắc tới việc trừ điểm. Vì vậy đừng để trống: loại được một đáp án là đã nên chọn.</p>

<h2>Ôn tiếp ở đâu?</h2>
<p>Bạn ôn từ và ngữ pháp trong <a href="${HSK3}">khoá HSK 3 của HSK 360</a>, làm bài xong biết điểm ngay. Hai chữ rất hay gặp trong đề là 才 và 就, xem <a href="/bai-viet/phan-biet-cai-va-jiu">cách phân biệt 才 và 就</a>. Chưa có lịch thi thì xem <a href="/bai-viet/dang-ky-thi-hsk-2027">cách đăng ký thi HSK 2027</a>.</p>
`;

const luyenNghe = `
<p><strong>Luyện nghe HSK 3</strong> mà cứ mở băng nghe từ đầu đến cuối thì rất lâu tiến bộ. Đề mới có 30 câu nghe trong khoảng 23 phút, chia 3 phần, và mỗi phần có một kiểu bẫy riêng. Bài này chỉ cách nghe từng phần, 5 cái bẫy hay gặp và 6 câu luyện tự soạn có giải thích.</p>

<h2>Phần nghe HSK 3 mới có mấy dạng?</h2>
${table(['Phần', 'Câu', 'Dạng bài', 'Nghe gì trước'], [
    ['1', '1-10', 'Hội thoại, chọn tranh', 'Hành động, đồ vật'],
    ['2', '11-15', 'Hội thoại 2 câu, chọn A, B, C', 'Câu trả lời thứ hai'],
    ['2', '16-20', 'Hội thoại 4 câu, chọn A, B, C', 'Quyết định cuối cùng'],
    ['3', '21-30', 'Một người nói, chọn A, B, C', 'Ý chính, từ nối']
  ])}
<p>Theo <a href="${OFFICIAL}">đề mẫu mới của đơn vị ra đề HSK</a>, đề không còn phần nghe rồi chọn đúng/sai như đề cũ 40 câu. Nếu sách của bạn vẫn có phần đó thì để dành luyện sau.</p>

<h2>Cách nghe từng phần</h2>
<h3>Phần 1: gọi tên tranh trước khi băng chạy</h3>
<p>Nhìn mỗi tranh, nói thầm một từ tiếng Trung. Tranh người cầm ô: ${zh('下雨')} (xià yǔ, mưa). Tranh người nằm trên giường: ${zh('生病')} (shēngbìng, ốm) hoặc ${zh('睡觉')} (shuìjiào, ngủ). Nghe thấy từ đó hoặc từ gần nghĩa là chọn được. Tranh đã dùng thì gạch đi.</p>
<h3>Phần 2: đọc 3 đáp án, đoán câu hỏi</h3>
<p>Ba đáp án toàn giờ giấc thì hãy chờ số. Ba đáp án toàn nơi chốn thì hãy chờ chữ ${zh('在')} hoặc ${zh('去')}. Với hội thoại 4 câu, câu trả lời thường nằm ở câu cuối, vì đó là lúc hai người chốt lại.</p>
<h3>Phần 3: bám từ nối</h3>
<p>Sau ${zh('但是')} (dànshì, nhưng), ${zh('所以')} (suǒyǐ, nên) và ${zh('现在')} (xiànzài, bây giờ) thường là ý quan trọng. Lỡ một từ thì bỏ qua, nghe tiếp câu sau.</p>

<h2>5 cái bẫy khi luyện nghe HSK 3</h2>
<ol>
<li><strong>Nghe thấy chữ nào chọn chữ đó.</strong> Cả ba đáp án có thể đều được nhắc tới, chỉ một cái trả lời đúng câu hỏi.</li>
<li><strong>Đổi ý.</strong> ${zh('本来想…，可是…')} (běnlái xiǎng..., kěshì...): vốn định... nhưng. Việc thật nằm sau "nhưng".</li>
<li><strong>Phải tính giờ.</strong> Phim 7 giờ chiếu, còn 20 phút nữa, vậy bây giờ là 6 giờ 40.</li>
<li><strong>Nhầm người.</strong> Câu hỏi có ${zh('男的')} (người nam) hay ${zh('女的')} (người nữ). Nghe kỹ hỏi ai.</li>
<li><strong>Đổi cách nói.</strong> Băng nói ${zh('不贵')} (không đắt), đáp án ghi ${zh('便宜')} (rẻ).</li>
</ol>

<h2>6 câu luyện nghe theo dạng đề mới</h2>
<p>Nhờ bạn học đọc giúp, hoặc bấm nút đọc chữ trên điện thoại. Đừng nhìn lời thoại trước. Đọc đáp án, nghe, chọn, rồi mới xem lời giải.</p>
<p><strong>Câu 1.</strong> ${zh('A 坐公共汽车　B 坐地铁　C 走路')}</p>
<blockquote>${zh('女：我们坐公共汽车去吧？<br>男：现在堵车，坐地铁更快。<br>问：男的想怎么去？')}</blockquote>
<p><strong>Câu 2.</strong> ${zh('A 七点　B 六点二十　C 六点四十')}</p>
<blockquote>${zh('男：电影七点开始，我们会不会迟到？<br>女：不会，还有二十分钟呢。<br>问：现在几点？')}</blockquote>
<p><strong>Câu 3.</strong> ${zh('A 蓝色的　B 红色的　C 都没买')}</p>
<blockquote>${zh('女：这件红色的怎么样？<br>男：颜色好看，但是有点儿贵。<br>女：那这件蓝色的呢？便宜一百块。<br>男：好，就买这件吧。<br>问：男的买了哪件？')}</blockquote>
<p><strong>Câu 4.</strong> ${zh('A 爬山　B 看电影　C 看书')}</p>
<blockquote>${zh('男：你周末去爬山了吗？<br>女：本来想去，可是下雨了。<br>男：那你做什么了？<br>女：在家看了一天书。<br>问：女的周末做什么了？')}</blockquote>
<p><strong>Câu 5.</strong> ${zh('A 很少运动　B 身体好多了　C 不工作了')}</p>
<blockquote>${zh('小李以前很少运动，身体不太好。去年他开始每天跑步，现在身体比以前好多了，工作的时候也不觉得累了。<br>问：小李现在怎么样？')}</blockquote>
<p><strong>Câu 6.</strong> ${zh('A 九点开始　B 换教室了　C 十点开始')}</p>
<blockquote>${zh('同学们，明天的考试从九点改到十点，教室不变，还是在三楼。请大家不要迟到。<br>问：关于明天的考试，哪个是对的？')}</blockquote>
<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>B.</strong> Người nữ nói xe buýt, nhưng người nam bảo đang tắc đường, đi tàu điện ngầm nhanh hơn. Câu hỏi hỏi người nam.</li>
<li><strong>C.</strong> Phim chiếu 7 giờ, còn 20 phút, vậy là 6 giờ 40.</li>
<li><strong>A.</strong> Khen áo đỏ đẹp nhưng đắt, cuối cùng mua áo xanh.</li>
<li><strong>C.</strong> Vốn định leo núi nhưng trời mưa, nên ở nhà đọc sách cả ngày.</li>
<li><strong>B.</strong> "Ít vận động" là chuyện trước đây. Sau ${zh('现在')} mới là câu trả lời.</li>
<li><strong>C.</strong> ${zh('从九点改到十点')} là đổi từ 9 giờ sang 10 giờ. Phòng thi không đổi.</li>
</ol>

<h2>Lịch luyện nghe 20 phút mỗi ngày</h2>
<ol>
<li><strong>5 phút:</strong> làm 5 câu như thi thật, chỉ nghe một lần.</li>
<li><strong>5 phút:</strong> nghe lại câu sai, viết ra từ mình không nghe được.</li>
<li><strong>5 phút:</strong> mở lời thoại, đọc to theo băng.</li>
<li><strong>5 phút:</strong> tắt băng, nhắc lại câu. Cách này luyện luôn <a href="/bai-viet/thi-noi-hsk-3">phần 1 bài thi nói HSK 3</a>.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Mỗi câu được nghe mấy lần?</h3>
<p>Tài liệu đề mẫu không ghi số lần nghe. Bạn nên tập như chỉ được nghe một lần, vào phòng thi có nghe lại thì dùng để kiểm tra.</p>
<h3>Nghe không kịp vì băng nói nhanh thì làm sao?</h3>
<p>Thường không phải do nhanh mà do chưa quen từ. Hãy ôn từ trước, nghe chậm 0,75 lần trong tuần đầu, rồi quay lại tốc độ thường.</p>

<h2>Làm tiếp</h2>
<p>Ôn từ và hội thoại theo từng bài trong <a href="${HSK3}">khoá HSK 3</a>. Xem cách làm cả đề ở bài <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3</a>. Câu 3 ở trên có chữ 就, bạn có thể học tiếp <a href="/bai-viet/phan-biet-cai-va-jiu">cách phân biệt 才 và 就</a>.</p>
`;

const caiJiu = `
<p><strong>Phân biệt 才 và 就</strong> chỉ cần nhớ một điều: ${zh('才')} (cái) là người nói thấy <strong>muộn, lâu, khó</strong>; ${zh('就')} (jiù) là người nói thấy <strong>sớm, nhanh, dễ</strong>. Cùng là 9 giờ, nhưng dùng chữ nào sẽ cho biết bạn đang chê hay khen. Cuối bài có 10 câu bài tập kèm giải thích.</p>

<h2>Bảng phân biệt 才 và 就</h2>
${table(['Nói về', '才 (cái)', '就 (jiù)'], [
    ['Thời gian', 'Muộn: mãi mới', 'Sớm: đã'],
    ['Mất bao lâu', 'Lâu: mất tận', 'Nhanh: chỉ cần'],
    ['Điều kiện', '只有…才…: chỉ khi... mới', '只要…就…: chỉ cần... là'],
    ['了 ở cuối câu', 'Thường không có', 'Thường có, nếu việc đã xảy ra']
  ])}

<h2>Nói về thời gian: mãi mới hay đã</h2>
<ul>
<li>${zh('八点上课，他七点就来了。')} Bā diǎn shàngkè, tā qī diǎn jiù lái le. (8 giờ học, 7 giờ anh ấy đã đến.)</li>
<li>${zh('八点上课，他九点才来。')} Bā diǎn shàngkè, tā jiǔ diǎn cái lái. (8 giờ học, mãi 9 giờ anh ấy mới đến.)</li>
</ul>
<p><strong>Mẹo nhớ:</strong> tưởng tượng hai người bạn. Bạn ${zh('就')} luôn đến sớm, vừa hẹn đã có mặt. Bạn ${zh('才')} luôn đến trễ, ai cũng phải đợi.</p>

<h2>Nói về số lượng: để ý chữ đứng trước hay sau con số</h2>
<h3>Con số đứng trước: 才 là nhiều, 就 là ít</h3>
<ul>
<li>${zh('坐飞机两个小时就到了。')} Zuò fēijī liǎng ge xiǎoshí jiù dào le. (Đi máy bay chỉ 2 tiếng là tới.)</li>
<li>${zh('坐火车二十个小时才到。')} Zuò huǒchē èrshí ge xiǎoshí cái dào. (Đi tàu hoả mất tận 20 tiếng mới tới.)</li>
</ul>
<h3>Con số đứng sau: 才 lại là ít</h3>
<ul>
<li>${zh('她才五岁。')} Tā cái wǔ suì. (Bé mới có 5 tuổi.)</li>
<li>${zh('现在才六点，再睡一会儿吧。')} Xiànzài cái liù diǎn, zài shuì yíhuìr ba. (Bây giờ mới 6 giờ, ngủ thêm chút đi.)</li>
</ul>
<p>Đây là chỗ nhiều bạn nhầm nhất: ${zh('才')} đứng <strong>sau</strong> con số là "nhiều, muộn", đứng <strong>trước</strong> con số là "mới chỉ, còn ít".</p>

<h2>Nói về điều kiện: 只有…才… và 只要…就…</h2>
<ul>
<li>${zh('只有多练习，才能说得好。')} Zhǐyǒu duō liànxí, cái néng shuō de hǎo. (Chỉ có luyện nhiều mới nói tốt được. Không còn cách khác.)</li>
<li>${zh('只要多练习，就能说得好。')} Zhǐyào duō liànxí, jiù néng shuō de hǎo. (Chỉ cần luyện nhiều là nói tốt. Cách này đủ rồi.)</li>
</ul>
<p>Nhớ theo cặp: <strong>有 đi với 才, 要 đi với 就</strong>. Trong bài điền từ, thấy ${zh('只有')} thì tìm ${zh('才')}, thấy ${zh('只要')} thì tìm ${zh('就')}.</p>

<h2>Lỗi người Việt hay mắc</h2>
<ul>
<li>Sai: ${zh('他十点才来了')}. Đúng: ${zh('他十点才来。')} Khi ${zh('才')} mang nghĩa muộn thì không thêm ${zh('了')} ở cuối câu.</li>
<li>Sai: ${zh('才他来')}. Đúng: ${zh('他才来。')} Hai chữ này đứng sau chủ ngữ, trước động từ.</li>
<li>Với việc sắp làm ngay, dùng ${zh('就')}: ${zh('我一下课就给你打电话。')} Wǒ yí xiàkè jiù gěi nǐ dǎ diànhuà. (Tan học là tôi gọi cho bạn ngay.)</li>
</ul>

<h2>Bài tập phân biệt 才 và 就 (có đáp án)</h2>
<p>Điền ${zh('才')} hoặc ${zh('就')}:</p>
<ol>
<li>${zh('电影八点开始，他七点半（　）到了。')}</li>
<li>${zh('我等了一个小时，他（　）来。')}</li>
<li>${zh('坐地铁很快，十分钟（　）到了。')}</li>
<li>${zh('只有认真学习，（　）能考好。')}</li>
<li>${zh('只要你来，我（　）很高兴。')}</li>
<li>${zh('他弟弟（　）三岁，还没上学呢。')}</li>
<li>${zh('昨天太累了，我八点（　）睡了。')}</li>
<li>${zh('昨天作业太多，我十二点（　）睡。')}</li>
<li>${zh('她一到家（　）开始做饭。')}</li>
<li>${zh('这个汉字我写了二十次（　）记住。')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('就')}: đến trước giờ chiếu, là sớm, cuối câu có ${zh('了')}.</li>
<li>${zh('才')}: phải đợi cả tiếng, là lâu.</li>
<li>${zh('就')}: 10 phút là nhanh.</li>
<li>${zh('才')}: đi với ${zh('只有')}.</li>
<li>${zh('就')}: đi với ${zh('只要')}.</li>
<li>${zh('才')}: đứng trước con số, "mới có 3 tuổi".</li>
<li>${zh('就')}: 8 giờ đã ngủ là sớm.</li>
<li>${zh('才')}: 12 giờ mới ngủ là muộn, cuối câu không có ${zh('了')}.</li>
<li>${zh('就')}: mẫu ${zh('一…就…')}, vừa... là...</li>
<li>${zh('才')}: viết tận 20 lần mới nhớ, là nhiều.</li>
</ol>
<p>Đúng từ 8 câu trở lên là bạn dùng được trong bài thi. Dưới 8 câu thì đọc lại phần con số đứng trước hay sau.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>才 và 刚 khác gì nhau?</h3>
<p>${zh('刚')} (gāng) chỉ nói việc vừa xảy ra, không khen chê. ${zh('他刚来')} là "anh ấy vừa đến". ${zh('他才来')} có thêm ý "giờ này mới đến".</p>
<h3>就 còn nghĩa nào khác không?</h3>
<p>Có. ${zh('就')} còn nhấn mạnh "chính là": ${zh('这就是我家。')} Zhè jiù shì wǒ jiā. (Đây chính là nhà tôi.) Mẫu ${zh('就要…了')} là "sắp", bạn luyện ở bài <a href="${LESSON_JIUYAO}">要…了, 快…了, 就要…了</a>.</p>

<h2>Luyện thêm</h2>
<p>Bạn làm bài tương tác có chữ ${zh('才')} trong <a href="${LESSON_CAI}">bài 5 khoá HSK 3: ${zh('这样的照片才好看')}</a>. Còn hay nhầm hai chữ "không" thì xem <a href="/bai-viet/phan-biet-bu-va-mei-trong-tieng-trung">phân biệt ${zh('不')} và ${zh('没')}</a>. Sắp thi thì đọc <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo đề mới</a>.</p>
`;

const posts = [
  {
    slug: 'meo-thi-hsk-3', cover: 'meo-thi-hsk-3.jpg', category: TIPS,
    title: 'Mẹo thi HSK 3 mới: cách làm từng phần trong 83 phút',
    seoTitle: 'Mẹo thi HSK 3 mới: cách làm từng phần trong 83 phút',
    description: 'Mẹo thi HSK 3 theo đề mới 70 câu: cách làm phần nghe, đọc, viết, bảng chia thời gian 83 phút và 8 câu làm thử có đáp án giải thích.',
    focusKeyword: 'mẹo thi HSK 3', coverAlt: 'Mẹo thi HSK 3 theo đề mới 70 câu trong 83 phút', content: meoThi,
    art: { badge: 'Chinh phục HSK 3', title: ['Mẹo thi HSK 3', 'theo đề mới'], sub: '70 câu · 83 phút · 8 câu làm thử', hanzi: '考' }
  },
  {
    slug: 'luyen-nghe-hsk-3', cover: 'luyen-nghe-hsk-3.jpg', category: TIPS,
    title: 'Luyện nghe HSK 3: cách làm 3 phần và mẹo tránh bẫy',
    seoTitle: 'Luyện nghe HSK 3: cách làm 3 phần, mẹo tránh bẫy',
    description: 'Luyện nghe HSK 3 theo đề mới: cách làm từng phần, 5 cái bẫy hay gặp, 6 câu luyện có đáp án giải thích và lịch luyện 20 phút mỗi ngày.',
    focusKeyword: 'luyện nghe HSK 3', coverAlt: 'Cách luyện nghe HSK 3 theo đề mới và 5 cái bẫy hay gặp', content: luyenNghe,
    art: { badge: 'Chinh phục HSK 3', title: ['Luyện nghe', 'HSK 3'], sub: '3 phần · 5 cái bẫy · 6 câu luyện', hanzi: '听' }
  },
  {
    slug: 'phan-biet-cai-va-jiu', cover: 'phan-biet-cai-va-jiu.jpg', category: GRAMMAR,
    title: 'Phân biệt 才 và 就: mẹo nhớ nhanh, bài tập có đáp án',
    seoTitle: 'Phân biệt 才 và 就: mẹo nhớ, bài tập có đáp án',
    description: 'Phân biệt 才 và 就 trong tiếng Trung: 才 là muộn, lâu; 就 là sớm, nhanh. Có bảng so sánh, mẹo nhớ, lỗi hay mắc và 10 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 才 và 就', coverAlt: 'Phân biệt 才 và 就 trong tiếng Trung', content: caiJiu,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '才 và 就'], sub: 'Mẹo nhớ · 10 câu bài tập có đáp án', hanzi: '才' }
  }
];

module.exports = { posts, categories: [] };
