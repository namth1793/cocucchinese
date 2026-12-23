/**
 * Bài theo từ khoá hay được tìm về gia sư tiếng Trung: học phí, luyện thi HSK, trẻ em, giao tiếp.
 * Nạp cùng tutoringAreaPosts.js. Không ghi giá của trung tâm trong bài (giá sửa ở Quản trị > Gia sư);
 * con số trong phần cách tính là ví dụ giả định.
 */
const CATEGORY = 'Gia sư tiếng Trung';
const PAGE = '/gia-su-tieng-trung';
const SIGNUP = `${PAGE}?dang-ky=tim`;
const PRICE = `${PAGE}#hoc-phi`;

const hocPhi = `
<p><strong>Học phí gia sư tiếng Trung</strong> chênh nhau khá nhiều, vì mỗi nơi tính một kiểu: theo buổi, theo tháng hoặc theo khoá. Bài này chỉ ra điều gì làm giá thay đổi, cách tự tính tổng chi phí và những khoản nên hỏi trước. Mức hiện tại của HSK 360 có ở <a href="${PRICE}">bảng học phí gia sư</a>.</p>

<h2>Học phí gia sư tiếng Trung phụ thuộc vào đâu?</h2>
<table>
<thead><tr><th>Yếu tố</th><th>Ảnh hưởng</th></tr></thead>
<tbody>
<tr><td>Người dạy</td><td>Sinh viên thường thấp hơn giáo viên đã có kinh nghiệm</td></tr>
<tr><td>Loại lớp</td><td>Luyện thi HSK và tiếng Trung thương mại thường cao hơn lớp cơ bản</td></tr>
<tr><td>Trình độ</td><td>Cấp càng cao càng ít người dạy được</td></tr>
<tr><td>Quãng đường</td><td>Nhà xa hoặc giờ khó có thể phải trả thêm, cần hỏi trước</td></tr>
<tr><td>Số người học</td><td>Học nhóm thì tổng tiền một buổi có thể cao hơn, nhưng chia ra mỗi người thường nhẹ hơn</td></tr>
</tbody>
</table>

<h2>Cách tính tiền học một tháng</h2>
<p>Công thức: <strong>học phí 1 buổi × số buổi mỗi tuần × 4 tuần</strong>.</p>
<p>Ví dụ giả định, không phải báo giá: lớp 200.000 đồng một buổi, học 2 buổi mỗi tuần. Một tháng là 200.000 × 2 × 4 = <strong>1.600.000 đồng</strong>. Nếu giảm còn 1 buổi mỗi tuần thì là 800.000 đồng.</p>
<p>So sánh hai nơi, bạn nhớ hỏi <strong>một buổi kéo dài bao nhiêu phút</strong>. Buổi 120 phút giá 240.000 đồng và buổi 90 phút giá 200.000 đồng, tính theo giờ thì buổi đầu rẻ hơn (120.000 đồng so với khoảng 133.000 đồng).</p>

<h2>Tính chi phí cho cả mục tiêu</h2>
<ol>
<li>Xác định mục tiêu, ví dụ thi HSK 3.</li>
<li>Làm thử đề ở <a href="/phong-thi">phòng thi ảo</a> để biết đang ở đâu.</li>
<li>Hỏi gia sư ước lượng số buổi, dựa trên kết quả đó. Con số này chỉ là ước lượng, vì còn tuỳ thời gian bạn tự học.</li>
<li>Nhân với học phí một buổi, cộng tiền giáo trình và lệ phí thi.</li>
</ol>

<h2>7 câu nên hỏi trước khi đóng tiền</h2>
<ol>
<li>Một buổi bao nhiêu phút?</li>
<li>Có phí giới thiệu, phí đi lại hay tiền tài liệu không?</li>
<li>Buổi học thử có tính tiền không?</li>
<li>Đóng theo buổi, theo tháng hay cả khoá?</li>
<li>Học viên xin nghỉ, gia sư nghỉ thì học bù thế nào?</li>
<li>Đổi gia sư có mất phí không?</li>
<li>Nghỉ giữa chừng thì số tiền chưa học xử lý ra sao?</li>
</ol>
<p>Ở HSK 360, gửi đăng ký không mất phí, buổi học thử tính học phí như buổi thường và đổi gia sư được miễn phí. Các khoản còn lại được thống nhất với bạn trước khi học.</p>

<h2>Cẩn thận với giá quá rẻ hoặc bắt đóng ngay</h2>
<ul>
<li>Giá thấp hơn hẳn nhưng không nói rõ ai dạy.</li>
<li>Bắt đóng cả khoá trước khi bạn gặp gia sư.</li>
<li>Hứa chắc chắn đỗ HSK trong thời gian rất ngắn.</li>
</ul>

<h2>Cách tiết kiệm mà không giảm chất lượng</h2>
<ul>
<li><strong>Tự học từ mới và ngữ pháp trước</strong> bằng <a href="/courses">khoá học trên web</a>, để buổi gia sư dành cho nói và chữa bài.</li>
<li><strong>Ghép nhóm</strong> 2 đến 3 người cùng trình độ.</li>
<li><strong>Bắt đầu với gia sư sinh viên</strong> ở cấp cơ bản, chuyển sang giáo viên khi luyện thi.</li>
<li><strong>Học online</strong> nếu nhà xa, để có thêm lựa chọn và không phát sinh tiền đi lại. Xem <a href="/bai-viet/gia-su-tieng-trung-online">gia sư tiếng Trung online</a>.</li>
</ul>

<h2>Nhận báo giá</h2>
<p>Bạn gửi loại lớp, khu vực và lịch rảnh qua <a href="${SIGNUP}">form tìm gia sư</a>. Trung tâm báo học phí cụ thể trước, bạn đồng ý rồi mới học thử.</p>
`;

const luyenHsk = `
<p>Học với <strong>gia sư luyện thi HSK</strong> khác học tiếng Trung thông thường ở chỗ: có ngày thi, có dạng đề và mỗi buổi phải nhắm vào điểm. Bài này giúp bạn biết khi nào nên thuê gia sư, một buổi luyện thi nên có gì và ôn theo mốc nào.</p>

<h2>Khi nào cần gia sư, khi nào tự ôn được?</h2>
<table>
<thead><tr><th>Tự ôn được</th><th>Nên có gia sư</th></tr></thead>
<tbody>
<tr><td>Làm đề thử đã trên mức đỗ khá nhiều</td><td>Làm vài đề mà điểm không tăng</td></tr>
<tr><td>Sai rải rác, đọc đáp án là hiểu</td><td>Sai đi sai lại một dạng, không hiểu vì sao</td></tr>
<tr><td>Còn nhiều thời gian</td><td>Còn ít thời gian, cần chọn phần để ôn trước</td></tr>
<tr><td>Cấp thấp, chủ yếu nhận biết</td><td>Cần viết đoạn văn hoặc thi nói</td></tr>
</tbody>
</table>

<h2>Bước đầu tiên: làm đề và đọc lỗi, không phải mua sách</h2>
<p>Bạn làm trọn một đề có bấm giờ ở <a href="/phong-thi">phòng thi ảo</a>, rồi phân loại câu sai:</p>
<ul>
<li><strong>Không biết từ:</strong> cần học từ vựng.</li>
<li><strong>Biết từ mà hiểu sai câu:</strong> cần ngữ pháp.</li>
<li><strong>Nghe không kịp:</strong> cần luyện nghe chép.</li>
<li><strong>Biết làm mà hết giờ:</strong> cần luyện tốc độ và thứ tự làm bài.</li>
</ul>
<p>Bốn nguyên nhân cần bốn cách ôn khác nhau. Gia sư giỏi sẽ hỏi bảng này trước khi giao bài.</p>

<h2>Một buổi luyện thi nên có gì?</h2>
<ol>
<li>Kiểm tra nhanh từ vựng của buổi trước.</li>
<li>Chữa phần đề bạn đã làm ở nhà, chỉ chữa câu sai và câu đoán đúng.</li>
<li>Học một dạng bài: dấu hiệu nhận ra, cách loại đáp án.</li>
<li>Làm ngay một nhóm câu cùng dạng có bấm giờ.</li>
<li>Giao bài cho buổi sau.</li>
</ol>
<p>Nếu cả buổi bạn ngồi làm đề còn gia sư ngồi chờ, bạn đang trả tiền cho việc có thể tự làm ở nhà.</p>

<h2>Kế hoạch 8 tuần trước ngày thi</h2>
<ul>
<li><strong>Tuần 1 đến 2:</strong> làm đề đầu vào, lấp từ vựng và ngữ pháp còn thiếu.</li>
<li><strong>Tuần 3 đến 5:</strong> luyện từng dạng bài, mỗi tuần một phần nghe, một phần đọc.</li>
<li><strong>Tuần 6 đến 7:</strong> mỗi tuần 2 đề trọn vẹn, đúng khung giờ thi. Luyện viết hoặc nói nếu cấp thi có.</li>
<li><strong>Tuần 8:</strong> ôn sổ lỗi, giảm học mới, ngủ đủ.</li>
</ul>
<p>Kế hoạch này dành cho người đã học gần hết nội dung của cấp định thi. Nếu còn thiếu nhiều, hãy lùi sang đợt sau. Các đợt có trong <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK, HSKK 2027</a>.</p>

<h2>HSK 3.0: hỏi gia sư đang dạy theo bản nào</h2>
<p>Đề thi theo chuẩn mới áp dụng từ 13/12/2026. Trước khi học, bạn hỏi gia sư đã đọc đề cương mới chưa và dùng tài liệu nào. Sách cũ vẫn dùng để luyện ngữ pháp được, nhưng danh sách từ và dạng đề cần theo bản mới. Chi tiết ở bài <a href="/bai-viet/hsk-3-0-thay-doi-nguoi-hoc-can-biet">HSK 3.0 thay đổi gì</a>.</p>

<h2>Câu hỏi thường gặp</h2>
<h3>Gia sư có đảm bảo đỗ không?</h3>
<p>Không ai đảm bảo thay được, vì kết quả còn tuỳ thời gian bạn tự học. Điều nên yêu cầu là kế hoạch rõ ràng và điểm đề thử được ghi lại mỗi 1 đến 2 tuần.</p>
<h3>Nên chọn gia sư đã thi HSK cấp mấy?</h3>
<p>Nên cao hơn cấp bạn thi ít nhất một bậc và biết giải thích, không chỉ biết đáp án. Bạn thử hỏi một câu sai cụ thể ở buổi đầu để xem cách giảng.</p>

<h2>Đăng ký gia sư luyện thi HSK</h2>
<p>Ghi cấp thi, ngày thi và điểm đề thử gần nhất vào <a href="${SIGNUP}">form đăng ký</a>. HSK 360 tìm gia sư tại Hà Nội hoặc online cho bạn. Buổi học thử có tính phí, mức tham khảo ở <a href="${PRICE}">bảng học phí</a>.</p>
`;

const treEm = `
<p>Chọn <strong>gia sư tiếng Trung cho trẻ em</strong> khác chọn cho người lớn. Người giỏi tiếng Trung chưa chắc giữ được một bé 6 tuổi ngồi yên. Bài này giúp phụ huynh biết nên tìm người thế nào, học bao lâu một buổi và nhìn vào đâu để biết con có tiến bộ.</p>

<h2>Bé mấy tuổi thì nên bắt đầu?</h2>
<table>
<thead><tr><th>Độ tuổi</th><th>Cách học hợp</th><th>Thời lượng gợi ý</th></tr></thead>
<tbody>
<tr><td>4 đến 6 tuổi</td><td>Nghe, hát, trò chơi, thẻ hình. Chưa cần viết</td><td>30 đến 45 phút</td></tr>
<tr><td>7 đến 9 tuổi</td><td>Thêm pinyin, nét cơ bản, câu ngắn, kể chuyện theo tranh</td><td>45 đến 60 phút</td></tr>
<tr><td>10 đến 12 tuổi</td><td>Đọc, viết đoạn ngắn, có thể ôn YCT hoặc HSK cấp đầu</td><td>60 đến 90 phút</td></tr>
</tbody>
</table>
<p>Đây là gợi ý chung, mỗi bé một khác. Bé đang tập đọc tiếng Việt lớp 1 thì nên đợi vững bảng chữ cái rồi mới học pinyin, vì hai hệ dùng chung mặt chữ mà cách đọc khác nhau.</p>

<h2>Năm dấu hiệu của gia sư dạy trẻ tốt</h2>
<ol>
<li>Đổi hoạt động sau mỗi 10 đến 15 phút.</li>
<li>Để bé nói nhiều hơn cô.</li>
<li>Sửa lỗi bằng cách nói lại câu đúng, không chê.</li>
<li>Có đồ dùng: thẻ hình, tranh, bài hát, chứ không chỉ một quyển sách.</li>
<li>Báo ngắn cho bố mẹ sau buổi học: hôm nay học gì, tuần này ôn gì.</li>
</ol>

<h2>YCT hay HSK?</h2>
<p><strong>YCT</strong> là kỳ thi tiếng Trung dành cho học sinh nhỏ tuổi, chủ đề gần với trẻ như con vật, đồ ăn, trường lớp. <strong>HSK</strong> dành cho người học nói chung. Bé tiểu học bắt đầu với YCT sẽ dễ chịu hơn. Lên cấp hai, bé có thể chuyển sang HSK. Bạn không cần cho bé thi sớm, chứng chỉ chỉ nên là mốc để vui, không phải áp lực.</p>

<h2>Bố mẹ không biết tiếng Trung thì giúp con thế nào?</h2>
<ul>
<li><strong>5 phút mỗi tối:</strong> con dạy lại bố mẹ 3 từ vừa học. Dạy lại là cách nhớ rất tốt.</li>
<li><strong>Dán nhãn đồ vật:</strong> 门 (mén, cửa), 桌子 (zhuōzi, bàn), 冰箱 (bīngxiāng, tủ lạnh).</li>
<li><strong>Nghe trong lúc chơi:</strong> bật bài hát của buổi học, không bắt con ngồi nghe.</li>
<li><strong>Khen việc cụ thể:</strong> "hôm nay con đọc to hơn" thay vì "con giỏi quá".</li>
</ul>

<h2>Làm sao biết con tiến bộ?</h2>
<p>Đừng chỉ hỏi con thuộc bao nhiêu từ. Mỗi tháng, bạn quay một đoạn video 1 phút con nói về cùng một chủ đề, ví dụ gia đình hoặc đồ ăn con thích. Sau 3 tháng xem lại, bạn sẽ thấy ngay con nói dài hơn, rõ hơn hay vẫn như cũ.</p>

<h2>Khi con không muốn học nữa</h2>
<p>Trước hết hãy tìm nguyên nhân: bài khó quá, giờ học trùng giờ chơi, hay không hợp cô. Hai trường hợp đầu chỉ cần đổi nội dung hoặc giờ. Trường hợp thứ ba, bạn báo trung tâm để đổi gia sư, HSK 360 không thu phí đổi.</p>

<h2>Học tại nhà hay online?</h2>
<p>Bé nhỏ nên học trực tiếp, vì cần người cầm tay viết và chơi cùng. Bé từ khoảng 9, 10 tuổi quen máy tính có thể học online, thời gian đầu bố mẹ ngồi gần. Hai hình thức được so sánh trong bài <a href="/bai-viet/gia-su-tieng-trung-online">gia sư tiếng Trung online</a>.</p>

<h2>Đăng ký gia sư tiếng Trung cho trẻ em</h2>
<p>Ghi tuổi, tính cách của bé (nhút nhát, hiếu động) và mong muốn của gia đình vào <a href="${SIGNUP}">form tìm gia sư</a>. Bé học thử 1 buổi có tính học phí, bố mẹ quan sát rồi quyết định. Mức lớp trẻ em có ở <a href="${PRICE}">bảng học phí</a>.</p>
`;

const giaoTiep = `
<p>Nhiều người học hết HSK 3 vẫn không nói được câu nào khi gặp người Trung Quốc. Học với <strong>gia sư tiếng Trung giao tiếp</strong> là để giải quyết đúng chỗ đó, nhưng chỉ hiệu quả nếu trong buổi học bạn là người nói chính.</p>

<h2>Vì sao biết từ mà không nói được?</h2>
<ul>
<li><strong>Dịch trong đầu.</strong> Bạn nghĩ câu tiếng Việt rồi đổi từng từ, nên chậm và sai trật tự.</li>
<li><strong>Học từ rời.</strong> Bạn nhớ 帮助 là "giúp đỡ" nhưng không nhớ câu nào có nó.</li>
<li><strong>Ít phải phản xạ.</strong> Làm bài tập thì có thời gian nghĩ, nói chuyện thì không.</li>
</ul>

<h2>Bốn hoạt động nên có trong buổi học giao tiếp</h2>
<h3>1. Hỏi đáp nhanh</h3>
<p>Gia sư hỏi 10 câu liên tiếp, bạn trả lời trong 3 giây, sai cũng được. Ví dụ: 你早上几点起床？(Nǐ zǎoshang jǐ diǎn qǐchuáng? Buổi sáng bạn dậy lúc mấy giờ?)</p>
<h3>2. Đóng vai</h3>
<p>Chọn tình huống sắp gặp thật: gọi món, trả phòng, hỏi đường, đón khách. Làm hai lượt, lượt sau đổi vai.</p>
<h3>3. Kể lại</h3>
<p>Nghe một đoạn 30 giây rồi kể lại bằng lời của mình. Bài này giúp bạn bỏ thói quen dịch từng chữ.</p>
<h3>4. Chữa lỗi cuối giờ</h3>
<p>Khi bạn đang nói, gia sư chỉ ghi lại. Hết phần nói mới chữa 3 đến 5 lỗi đáng chú ý nhất. Bị ngắt ở mỗi câu, bạn sẽ ngại nói.</p>

<h2>Những câu giúp cuộc nói chuyện không bị đứt</h2>
<table>
<thead><tr><th>Câu</th><th>Phiên âm</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>不好意思，我没听懂。</td><td>Bù hǎoyìsi, wǒ méi tīngdǒng.</td><td>Nghe không hiểu</td></tr>
<tr><td>……用中文怎么说？</td><td>… yòng Zhōngwén zěnme shuō?</td><td>Hỏi cách nói một từ</td></tr>
<tr><td>你的意思是……吗？</td><td>Nǐ de yìsi shì … ma?</td><td>Hỏi lại cho chắc</td></tr>
<tr><td>让我想一想。</td><td>Ràng wǒ xiǎng yi xiǎng.</td><td>Cần thời gian nghĩ</td></tr>
<tr><td>你呢？</td><td>Nǐ ne?</td><td>Trả lại câu hỏi cho người kia</td></tr>
</tbody>
</table>

<h2>Có cần học chữ Hán không?</h2>
<p>Nếu chỉ cần nói khi đi du lịch, bạn có thể học pinyin trước. Nếu dùng lâu dài cho công việc, nên học nhận mặt chữ song song, vì nhắn tin, biển báo, thực đơn đều là chữ Hán. Viết tay thì có thể để sau.</p>

<h2>Gia sư người Việt hay người Trung Quốc?</h2>
<p>Người mới học thường hợp với gia sư Việt, vì được giải thích lỗi bằng tiếng mẹ đẻ. Khi đã nói được câu dài, nói chuyện với người bản ngữ giúp bạn quen tốc độ và cách nói tự nhiên. Nếu có yêu cầu này, bạn ghi vào phần ghi chú để trung tâm kiểm tra có người phù hợp hay không.</p>

<h2>Mục tiêu theo từng mốc</h2>
<ol>
<li><strong>Mốc 1:</strong> tự giới thiệu, hỏi giá, gọi món, hỏi đường.</li>
<li><strong>Mốc 2:</strong> kể một ngày của mình, hẹn lịch, nói lý do.</li>
<li><strong>Mốc 3:</strong> nêu ý kiến, so sánh, kể lại một chuyện đã xảy ra.</li>
</ol>
<p>Qua mỗi mốc, bạn ghi âm 2 phút nói tự do. Có thể luyện thêm phần nói ghi âm trong <a href="/phong-thi">phòng thi ảo</a>.</p>

<h2>Đăng ký gia sư tiếng Trung giao tiếp</h2>
<p>Bạn kể tình huống cần dùng tiếng Trung trong <a href="${SIGNUP}">form tìm gia sư</a>, chọn học tại Hà Nội hoặc online. Trung tâm liên hệ, xếp 1 buổi học thử có tính phí và đổi gia sư miễn phí nếu không hợp. Mức tham khảo xem ở <a href="${PRICE}">bảng học phí</a>.</p>
`;

const posts = [
  {
    slug: 'hoc-phi-gia-su-tieng-trung', cover: 'hoc-phi-gia-su-tieng-trung.jpg', category: CATEGORY,
    title: 'Học phí gia sư tiếng Trung: cách tính và 7 câu nên hỏi trước khi đóng tiền',
    seoTitle: 'Học phí gia sư tiếng Trung: cách tính, điều cần hỏi',
    description: 'Học phí gia sư tiếng Trung phụ thuộc vào đâu, cách tính tiền học mỗi tháng, 7 câu nên hỏi trước khi đóng tiền và cách học tiết kiệm.',
    focusKeyword: 'học phí gia sư tiếng Trung', coverAlt: 'Học phí gia sư tiếng Trung', content: hocPhi
  },
  {
    slug: 'gia-su-luyen-thi-hsk', cover: 'gia-su-luyen-thi-hsk.jpg', category: CATEGORY,
    title: 'Gia sư luyện thi HSK: khi nào cần và kế hoạch ôn 8 tuần',
    seoTitle: 'Gia sư luyện thi HSK: kế hoạch ôn 8 tuần',
    description: 'Khi nào nên học với gia sư luyện thi HSK, một buổi luyện thi cần có gì, cách phân loại lỗi sai và kế hoạch ôn 8 tuần trước ngày thi.',
    focusKeyword: 'gia sư luyện thi HSK', coverAlt: 'Gia sư luyện thi HSK', content: luyenHsk
  },
  {
    slug: 'gia-su-tieng-trung-cho-tre-em', cover: 'gia-su-tieng-trung-cho-tre-em.jpg', category: CATEGORY,
    title: 'Gia sư tiếng Trung cho trẻ em: chọn thế nào để con thích học?',
    seoTitle: 'Gia sư tiếng Trung cho trẻ em: cách chọn phù hợp',
    description: 'Cách chọn gia sư tiếng Trung cho trẻ em theo tuổi, thời lượng buổi học, nên thi YCT hay HSK và cách bố mẹ giúp con khi không biết tiếng.',
    focusKeyword: 'gia sư tiếng Trung cho trẻ em', coverAlt: 'Gia sư tiếng Trung cho trẻ em', content: treEm
  },
  {
    slug: 'gia-su-tieng-trung-giao-tiep', cover: 'gia-su-tieng-trung-giao-tiep.jpg', category: CATEGORY,
    title: 'Gia sư tiếng Trung giao tiếp: học sao để thật sự nói được?',
    seoTitle: 'Gia sư tiếng Trung giao tiếp: học để nói được',
    description: 'Học với gia sư tiếng Trung giao tiếp thế nào để nói được: 4 hoạt động nên có trong buổi học, mẫu câu chữa cháy và mục tiêu từng mốc.',
    focusKeyword: 'gia sư tiếng Trung giao tiếp', coverAlt: 'Gia sư tiếng Trung giao tiếp', content: giaoTiep
  }
];

module.exports = { posts };
