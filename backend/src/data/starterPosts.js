/**
 * 3 bài viết đầu tiên cho Kho kiến thức (nội dung viết mới cho HSK 360).
 * Nạp 1 lần khi máy chủ khởi động (migrate.js -> seedStarterPosts). Bài nào quản trị đã xoá thì không nạp lại.
 * Ảnh đại diện: backend/seed-assets/posts/.
 */
const NEWS = 'Lịch thi & tin tức HSK';
const TIPS = 'Kinh nghiệm học tiếng Trung';

const categories = [
  { name: NEWS, description: 'Lịch thi HSK, HSKK, YCT mới nhất và các thay đổi của kỳ thi.', numbered: false },
  { name: TIPS, description: 'Mẹo tự học, lỗi hay gặp và cách học tiếng Trung hiệu quả.', numbered: false }
];

const lichThi2027 = `
<p>Bạn đang lên kế hoạch thi chứng chỉ tiếng Trung trong năm tới? Bài này tổng hợp <strong>lịch thi HSK, HSKK năm 2027</strong> kèm hạn đăng ký của từng đợt, để bạn chọn ngày thi phù hợp và lùi lại lịch ôn tập cho kịp.</p>

<h2>Năm 2027 có bao nhiêu đợt thi HSK?</h2>
<p>Theo lịch do Trung tâm khảo thí tiếng Trung quốc tế (Chinese Testing International - CTI) công bố, năm 2027 có <strong>11 đợt thi HSK cấp 1-6</strong>, thi viết và thi nói (HSKK) tổ chức cùng ngày, từ 9/1 đến 11/12/2027. Mỗi đợt đều có thể có thi trên giấy và thi trên máy, nhưng mỗi điểm thi chỉ tổ chức hình thức mà họ có, nên bạn cần xem thông báo của điểm thi mình chọn.</p>
<p>Lưu ý quan trọng: tất cả các đợt năm 2027 đều diễn ra <strong>sau khi HSK 3.0 chính thức áp dụng từ 13/12/2026</strong> (xem <a href="/bai-viet/hsk-3-0-thay-doi-nguoi-hoc-can-biet">những thay đổi của HSK 3.0</a>). Khi đăng ký, hãy xem kỹ phiên bản đề thi ghi trong thông tin đợt thi.</p>

<h2>Bảng lịch thi HSK, HSKK 2027 và hạn đăng ký</h2>
<table>
<thead><tr><th>Ngày thi</th><th>Hạn đăng ký (thi giấy)</th><th>Hạn đăng ký (thi máy)</th></tr></thead>
<tbody>
<tr><td>T7, 9/1/2027</td><td>13/12/2026</td><td>30/12/2026</td></tr>
<tr><td>CN, 14/3/2027</td><td>15/2/2027</td><td>4/3/2027</td></tr>
<tr><td>T7, 10/4/2027</td><td>14/3/2027</td><td>31/3/2027</td></tr>
<tr><td>CN, 16/5/2027</td><td>19/4/2027</td><td>6/5/2027</td></tr>
<tr><td>T7, 26/6/2027</td><td>30/5/2027</td><td>16/6/2027</td></tr>
<tr><td>CN, 18/7/2027</td><td>21/6/2027</td><td>8/7/2027</td></tr>
<tr><td>T7, 21/8/2027</td><td>25/7/2027</td><td>11/8/2027</td></tr>
<tr><td>CN, 12/9/2027</td><td>16/8/2027</td><td>2/9/2027</td></tr>
<tr><td>T7, 16/10/2027</td><td>19/9/2027</td><td>6/10/2027</td></tr>
<tr><td>CN, 7/11/2027</td><td>11/10/2027</td><td>28/10/2027</td></tr>
<tr><td>T7, 11/12/2027</td><td>14/11/2027</td><td>1/12/2027</td></tr>
</tbody>
</table>
<p><em>Hạn đăng ký thường tính theo giờ Bắc Kinh (nhanh hơn giờ Việt Nam 1 tiếng). Mỗi điểm thi có thể chốt danh sách sớm hơn hạn chung, nên đăng ký càng sớm càng chắc chắn có chỗ.</em></p>

<h2>Lịch thi HSK cấp 7-9 năm 2027</h2>
<p>Cấp 7-9 (cao cấp) thi chung một đề và chỉ thi trên máy tại điểm thi, năm 2027 có 2 đợt: <strong>23/5/2027</strong> và <strong>20/11/2027</strong>. Điểm bài thi sẽ quyết định bạn đạt cấp 7, 8 hay 9.</p>

<h2>Thi trên giấy hay thi trên máy?</h2>
<ul>
<li><strong>Thi trên giấy:</strong> phải đăng ký sớm hơn khoảng 3-4 tuần, kết quả thường có muộn hơn. Hợp với người quen viết tay, gõ chữ Hán chậm.</li>
<li><strong>Thi trên máy:</strong> hạn đăng ký muộn hơn (khoảng 10 ngày trước ngày thi), thường có điểm sớm hơn. Phần viết dùng gõ pinyin, nên bạn cần luyện gõ chữ Hán cho nhanh và chọn đúng chữ.</li>
</ul>

<h2>Đăng ký thi HSK như thế nào?</h2>
<ol>
<li>Vào trang chính thức <a href="https://www.chinesetest.cn">chinesetest.cn</a>, tạo tài khoản bằng email.</li>
<li>Chọn kỳ thi HSK, cấp độ, hình thức thi và <strong>điểm thi tại Việt Nam</strong> gần bạn.</li>
<li>Tải ảnh thẻ theo đúng yêu cầu, điền thông tin giống hệt giấy tờ tuỳ thân (CCCD hoặc hộ chiếu) bạn sẽ mang đi thi.</li>
<li>Nộp lệ phí theo hướng dẫn của điểm thi và giữ lại email xác nhận.</li>
<li>Khoảng 1 tuần trước ngày thi, in giấy báo dự thi (准考证) để mang theo.</li>
</ol>

<h2>Chọn đợt thi nào cho kịp ôn?</h2>
<p>Cách đơn giản nhất là <strong>tính ngược từ ngày thi</strong>: cộng thêm 2-4 tuần cho hạn đăng ký, rồi lùi tiếp số tuần ôn bạn cần. Ví dụ, nếu bạn cần khoảng 3 tháng để ôn và muốn thi đợt 16/5/2027 trên giấy, thì phải đăng ký trước 19/4/2027 và nên bắt đầu ôn từ giữa tháng 2/2027.</p>
<p>Điểm HSK có giá trị 2 năm kể từ ngày thi, nên nếu cần chứng chỉ để xin học bổng hay hồ sơ việc làm, hãy chọn đợt thi đủ sớm để kịp nhận kết quả và còn thời gian thi lại nếu chưa đạt.</p>

<blockquote>Lịch trên tổng hợp từ lịch thi do CTI công bố và thông báo của các điểm thi. Trước khi đăng ký, bạn nên kiểm tra lại trên chinesetest.cn hoặc với điểm thi vì lịch có thể được điều chỉnh.</blockquote>

<h2>Ôn thi HSK cùng HSK 360</h2>
<p>Ở HSK 360, mỗi <a href="/courses">khoá học HSK</a> có đủ giáo trình, sách bài tập và bài kiểm tra theo từng bài, kèm đề thi thử chấm điểm tự động. Bạn có thể <strong>học thử miễn phí các bài đầu</strong> để xem mình đang ở trình độ nào trước khi chọn đợt thi.</p>
<p>Xem thêm: <a href="/bai-viet/hsk-3-0-thay-doi-nguoi-hoc-can-biet">HSK 3.0 thi từ 13/12/2026: những thay đổi người học cần biết</a>.</p>
`;

const hsk30 = `
<p>Từ <strong>13/12/2026</strong>, kỳ thi HSK chính thức chuyển sang phiên bản mới <strong>HSK 3.0</strong> trên toàn thế giới. Nếu bạn đang ôn thi, đổi giáo trình hay định thi trong năm 2027, đây là những điểm khác biệt cần nắm.</p>

<h2>HSK 3.0 bắt đầu từ khi nào?</h2>
<ul>
<li>Tháng 11/2025: công bố đề cương thi HSK mới.</li>
<li>31/1/2026 và 20/9/2026: hai đợt thi thử nghiệm bản mới cấp 1-6 tại một số điểm thi.</li>
<li><strong>13/12/2026: đợt thi chính thức đầu tiên theo bản mới.</strong> Các đợt thi thông thường trước đó trong năm 2026 vẫn dùng đề HSK 2.0 (bản cũ).</li>
</ul>
<p>Nói gọn: <strong>thi từ 13/12/2026 trở đi thì ôn theo bản mới</strong>. <a href="/bai-viet/lich-thi-hsk-hskk-2027">Lịch thi năm 2027</a> đều nằm sau mốc này, nhưng khi đăng ký bạn vẫn nên xem kỹ phiên bản đề ghi trong thông tin đợt thi.</p>

<h2>Thay đổi 1: từ 6 cấp lên 9 cấp, chia 3 bậc</h2>
<table>
<thead><tr><th></th><th>Bản cũ (2.0)</th><th>Bản mới (3.0)</th></tr></thead>
<tbody>
<tr><td>Số cấp</td><td>6 cấp</td><td>9 cấp</td></tr>
<tr><td>Sơ cấp</td><td>HSK 1-2</td><td>HSK 1-3</td></tr>
<tr><td>Trung cấp</td><td>HSK 3-4</td><td>HSK 4-6</td></tr>
<tr><td>Cao cấp</td><td>HSK 5-6</td><td>HSK 7-9 (thi chung 1 đề, điểm quyết định cấp 7, 8 hay 9)</td></tr>
</tbody>
</table>

<h2>Thay đổi 2: số từ vựng mỗi cấp khác trước</h2>
<p>Cùng gọi là "HSK 4" nhưng lượng từ cần biết không giống nhau giữa hai phiên bản. Ví dụ theo đề cương thi mới:</p>
<ul>
<li><strong>HSK 3:</strong> khoảng 1.000 từ (cộng dồn), trong khi HSK 2.0 cấp 3 là 600 từ.</li>
<li><strong>HSK 4:</strong> khoảng 2.000 từ, trong khi HSK 2.0 cấp 4 là 1.200 từ.</li>
</ul>
<p>Đề cương năm 2025 đã giảm bớt số từ ở các cấp đầu so với bản chuẩn năm 2021 (vốn bị nhiều người học chê là quá nặng), để người mới học dễ theo hơn. Khi ôn, hãy dùng <strong>danh sách từ vựng theo đề cương thi mới</strong>, đừng dùng danh sách HSK 2.0 cũ.</p>

<h2>Thay đổi 3: chú trọng kỹ năng nói và viết tay</h2>
<p>Bản mới đánh giá toàn diện hơn: phần nói được coi trọng hơn ở các cấp từ trung cấp trở lên, và có danh sách chữ Hán cần viết tay ngay từ các cấp đầu. Yêu cầu cụ thể (thi nói kèm hay tách riêng, bắt buộc từ cấp nào) có thể khác nhau theo cấp và hình thức thi, nên bạn hãy đọc kỹ thông báo của điểm thi trước khi đăng ký.</p>

<h2>Thay đổi 4: thêm hình thức thi</h2>
<p>Ngoài thi trên giấy và thi trên máy tại điểm thi, hệ thống HSK mới còn có hình thức <strong>thi trên máy tại nhà</strong> (thi online có giám sát). Mỗi điểm thi và mỗi đợt có thể chỉ mở một vài hình thức.</p>

<h2>Đã thi HSK 2.0 rồi thì sao?</h2>
<p>Chứng chỉ HSK có giá trị 2 năm tính từ ngày thi, nên điểm HSK 2.0 bạn đã có vẫn dùng được trong thời hạn đó. Điều cần chú ý là khi nộp hồ sơ, hãy hỏi nơi nhận (trường, học bổng, công ty) họ yêu cầu cấp độ theo phiên bản nào, vì "HSK 4" của hai phiên bản không tương đương nhau.</p>

<h2>Người học nên làm gì bây giờ?</h2>
<ol>
<li><strong>Xác định ngày thi</strong> và phiên bản đề của đợt đó.</li>
<li><strong>Đổi sang tài liệu bản mới</strong> nếu thi từ 13/12/2026: giáo trình, danh sách từ, đề mẫu chính thức.</li>
<li><strong>Luyện nói và viết tay đều đặn</strong>, không chỉ học đọc - nghe như trước.</li>
<li><strong>Làm đề thử</strong> để quen dạng câu hỏi mới trước ngày thi ít nhất vài tuần.</li>
</ol>

<blockquote>Thông tin tổng hợp từ thông báo của Trung tâm khảo thí tiếng Trung quốc tế và các điểm thi. Kỳ thi đang trong giai đoạn chuyển đổi, bạn nên kiểm tra lại trên chinesetest.cn trước khi đăng ký.</blockquote>

<h2>Học HSK 3.0 cùng HSK 360</h2>
<p>HSK 360 có <a href="/courses">lộ trình theo chuẩn mới</a> riêng: bài học tương tác, từ vựng, luyện tập và bài kiểm tra chấm điểm tự động theo từng bài. Bạn có thể học thử miễn phí các bài đầu ngay trên web.</p>
`;

const loiDich = `
<p>Mới học tiếng Trung được một thời gian, nhiều bạn bắt đầu tập dịch câu, đoạn văn hay tin nhắn. Nhưng bản dịch thường "nghe sai sai" dù tra từ điển rất kỹ. Dưới đây là những <strong>lỗi hay gặp nhất khi mới học dịch tiếng Trung</strong> và cách sửa.</p>

<h2>1. Dịch từng chữ một</h2>
<p>Đây là lỗi phổ biến nhất. Mỗi chữ đều dịch đúng, nhưng ghép lại thì không ai nói như vậy.</p>
<ul>
<li><span lang="zh">认识你很高兴。</span> Dịch từng chữ: "Biết bạn rất vui." → Tự nhiên hơn: <strong>"Rất vui được làm quen với bạn."</strong></li>
<li><span lang="zh">你慢慢吃。</span> Dịch từng chữ: "Bạn chậm chậm ăn." → Tự nhiên: <strong>"Bạn cứ ăn từ từ nhé."</strong></li>
</ul>
<p><strong>Cách sửa:</strong> đọc hết câu, hiểu ý người nói muốn gì, rồi hỏi: "Người Việt nói ý này thế nào?" - và viết lại theo cách đó.</p>

<h2>2. Giữ nguyên trật tự từ của câu gốc</h2>
<p>Tiếng Trung và tiếng Việt khác nhau về vị trí của thời gian, nơi chốn và thành phần bổ nghĩa.</p>
<ul>
<li>Thời gian, địa điểm thường đứng <strong>trước động từ</strong> trong tiếng Trung: <span lang="zh">我明天在家学习。</span> → "Ngày mai tôi học ở nhà." Khi dịch Việt → Trung, nhiều bạn viết sai thành <span lang="zh">我学习在家明天</span>.</li>
<li>Phần bổ nghĩa có <span lang="zh">的</span> đứng <strong>trước</strong> danh từ: <span lang="zh">我昨天买的书</span> → "quyển sách (mà) hôm qua tôi mua". Tiếng Việt thì đảo ngược lại.</li>
</ul>

<h2>3. Thấy 了 là dịch "đã"</h2>
<p><span lang="zh">了</span> không phải lúc nào cũng là thì quá khứ.</p>
<ul>
<li><span lang="zh">下雨了。</span> → "Trời mưa <strong>rồi</strong>." (báo một sự thay đổi, không cần "đã")</li>
<li><span lang="zh">明天我下了课就去找你。</span> → "Mai tan học xong là mình qua tìm cậu." (việc ở tương lai vẫn dùng 了)</li>
</ul>

<h2>4. Bị "bẫy" bởi từ Hán Việt</h2>
<p>Nhiều từ đọc lên rất giống Hán Việt nhưng nghĩa đã khác. Đây là cái bẫy riêng của người Việt:</p>
<table>
<thead><tr><th>Từ</th><th>Dễ hiểu nhầm là</th><th>Nghĩa thường dùng</th></tr></thead>
<tbody>
<tr><td><span lang="zh">爱人</span> (ái nhân)</td><td>người yêu</td><td>vợ hoặc chồng</td></tr>
<tr><td><span lang="zh">小心</span> (tiểu tâm)</td><td>nhỏ mọn</td><td>cẩn thận</td></tr>
<tr><td><span lang="zh">新闻</span> (tân văn)</td><td>văn mới</td><td>tin tức, thời sự</td></tr>
<tr><td><span lang="zh">工作</span> (công tác)</td><td>đi công tác</td><td>làm việc, công việc ("đi công tác" là <span lang="zh">出差</span>)</td></tr>
<tr><td><span lang="zh">放心</span> (phóng tâm)</td><td>buông lỏng</td><td>yên tâm</td></tr>
</tbody>
</table>
<p><strong>Cách sửa:</strong> với từ có âm Hán Việt quen thuộc, luôn đọc câu ví dụ trong từ điển trước khi dùng.</p>

<h2>5. Hiểu 被 lúc nào cũng là "bị"</h2>
<p><span lang="zh">被</span> đánh dấu câu bị động, nhưng không phải lúc nào cũng mang nghĩa xấu: <span lang="zh">他被选为班长。</span> → "Cậu ấy <strong>được</strong> bầu làm lớp trưởng." Dịch thành "bị bầu" sẽ khiến người đọc hiểu sai thái độ.</p>

<h2>6. Dùng một lượng từ cho mọi thứ</h2>
<p>Người mới thường chỉ dùng <span lang="zh">个</span>. Khi dịch Việt → Trung, hãy nhớ các lượng từ hay gặp: <span lang="zh">一本书</span> (một quyển sách), <span lang="zh">一张纸</span> (một tờ giấy), <span lang="zh">一件衣服</span> (một chiếc áo), <span lang="zh">一杯水</span> (một cốc nước).</p>

<h2>7. Bỏ mất giọng điệu của câu</h2>
<p>Các trợ từ cuối câu như <span lang="zh">吧</span>, <span lang="zh">呢</span>, <span lang="zh">啊</span> mang sắc thái gợi ý, thắc mắc, thân mật. <span lang="zh">我们走吧。</span> là "Mình đi <strong>thôi</strong>", không phải "Chúng tôi đi." Bỏ qua chúng thì bản dịch đúng nghĩa nhưng mất "hồn".</p>

<h2>8. Dịch đen thành ngữ</h2>
<p>Thành ngữ cần dịch theo ý hoặc tìm câu tương đương trong tiếng Việt:</p>
<ul>
<li><span lang="zh">马马虎虎</span> → "tàm tạm", "qua loa" (không phải "ngựa ngựa hổ hổ").</li>
<li><span lang="zh">画蛇添足</span> → "vẽ rắn thêm chân", nghĩa là làm thừa khiến hỏng việc.</li>
</ul>

<h2>Bí quyết học dịch tiếng Trung cho người mới</h2>
<ol>
<li><strong>Hiểu trước, dịch sau:</strong> đọc cả đoạn, nắm ý chính rồi mới dịch từng câu.</li>
<li><strong>Đọc to bản dịch:</strong> câu nào đọc lên thấy lạ tai thì viết lại cho giống cách người Việt nói.</li>
<li><strong>Dịch ngược để kiểm tra:</strong> dịch bản tiếng Việt của mình trở lại tiếng Trung, so với câu gốc xem lệch ở đâu.</li>
<li><strong>Học từ theo cả câu:</strong> nhớ từ kèm một câu ví dụ giúp bạn biết từ đó dùng trong hoàn cảnh nào.</li>
</ol>

<h2>Luyện dịch có người chữa bài</h2>
<p>Ở HSK 360, các <a href="/courses">khoá học</a> có phần luyện dịch và mẫu câu theo từng chủ đề, kèm <a href="/lop-hoc-online">lớp học online</a> với giáo viên để được chữa lỗi trực tiếp. Bạn có thể học thử miễn phí ngay trên web.</p>
`;

const posts = [
  {
    slug: 'lich-thi-hsk-hskk-2027', cover: 'lich-thi-hsk-2027.jpg', category: NEWS,
    title: 'Lịch thi HSK, HSKK năm 2027 đầy đủ: 11 đợt thi và hạn đăng ký',
    seoTitle: 'Lịch thi HSK 2027: ngày thi, hạn đăng ký từng đợt',
    description: 'Lịch thi HSK, HSKK 2027 với 11 đợt thi cấp 1-6, 2 đợt cấp 7-9, hạn đăng ký thi giấy và thi máy, cách đăng ký và chọn đợt thi kịp ôn.',
    focusKeyword: 'lịch thi HSK', coverAlt: 'Lịch thi HSK, HSKK năm 2027', content: lichThi2027
  },
  {
    slug: 'hsk-3-0-thay-doi-nguoi-hoc-can-biet', cover: 'hsk-3-0-thay-doi.jpg', category: NEWS,
    title: 'HSK 3.0 thi từ 13/12/2026: những thay đổi người học cần biết',
    seoTitle: 'HSK 3.0 có gì mới? 9 cấp độ, từ vựng và cách thi',
    description: 'HSK 3.0 chính thức thi từ 13/12/2026: 9 cấp chia 3 bậc, số từ vựng mỗi cấp, thi nói và viết tay, hình thức thi mới và người học nên làm gì.',
    focusKeyword: 'HSK 3.0', coverAlt: 'HSK 3.0 thi từ 13/12/2026', content: hsk30
  },
  {
    slug: 'loi-thuong-gap-khi-moi-hoc-dich-tieng-trung', cover: 'loi-khi-moi-hoc-dich.jpg', category: TIPS,
    title: '8 lỗi thường gặp khi mới học dịch tiếng Trung và cách sửa',
    seoTitle: '8 lỗi hay gặp khi mới học dịch tiếng Trung',
    description: 'Dịch từng chữ, sai trật tự từ, hiểu nhầm 了, 被 và từ Hán Việt... 8 lỗi người mới học dịch tiếng Trung hay mắc, kèm ví dụ và cách sửa.',
    focusKeyword: 'học dịch tiếng Trung', coverAlt: 'Lỗi thường gặp khi mới học dịch tiếng Trung', content: loiDich
  }
];

module.exports = { posts, categories };
