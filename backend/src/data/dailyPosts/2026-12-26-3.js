/** Ôn thi vào 10 chuyên tiếng Trung và thi tốt nghiệp THPT: 3 bài đi kèm 3 bộ đề ở khoá "Đề thi viết CNN" và "Đề thi đại học D4". */
const SERIES = 'Ôn thi vào 10 và THPT';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const options = (list) => list.map((o, i) => `${'ABCD'[i]}. ${zh(o)}`).join('&nbsp;&nbsp; ');

const VAO10 = '/lessons/96cd2cc7-7c93-46aa-8427-324b03b0b095';
const THPT = '/lessons/4994f018-fd6e-44b7-88be-b88b213b7f5d';
const VIET = '/lessons/f93e09d7-f33a-4a30-98bb-d8c9a30b6adf';
const POST_VAO10 = '/bai-viet/de-thi-chuyen-tieng-trung-vao-lop-10';
const POST_THPT = '/bai-viet/de-thi-tieng-trung-thpt';
const POST_VIET = '/bai-viet/viet-doan-van-tieng-trung-thi-chuyen';
const QD_CNN = 'https://flss.vnu.edu.vn/files/uploads/2023/10/signed.signed.signed.qd_ban_hanh_cau_truc_de_thi_tscnn_2023.pdf';
const TIN_CNN_2026 = 'https://hanoimoi.vn/hai-truong-thpt-chuyen-dau-tien-tai-ha-noi-cong-bo-thong-tin-tuyen-sinh-lop-10-740308.html';
const DU_THAO = 'https://baovanhoa.vn/thi-vao-lop-10-truong-chuyen-tuyen-theo-3-khoi-co-ap-dung-ngay-nam-2027.html';
const CAU_TRUC_THPT = 'https://thuvienphapluat.vn/hoi-dap-phap-luat/cau-truc-de-thi-tieng-trung-thpt-quoc-gia-2026-chi-tiet-nhu-the-nao-138085651.html';

const vao10 = `
<p>Bạn đang tìm <strong>đề thi chuyên tiếng Trung vào lớp 10</strong> để luyện? HSK 360 có 32 đề làm ngay trên điện thoại, mỗi đề 60 câu trong 90 phút, theo dạng đề của trường THPT Chuyên Ngoại ngữ (CNN), Hà Nội. Làm xong máy chấm điểm và giải thích từng câu.</p>
<p><a href="${VAO10}"><strong>Vào làm 32 đề có đáp án</strong></a></p>

<h2>Cấu trúc đề thi chuyên tiếng Trung vào lớp 10 của CNN</h2>
<p>Bài thi ngoại ngữ chuyên dài 90 phút, gồm trắc nghiệm và viết. Phần trắc nghiệm có 60 câu, chia như sau:</p>
${table(['Phần', 'Số câu', 'Bạn phải làm gì'], [
    ['Từ vựng, ngữ pháp', '25', 'Chọn từ, chọn vị trí đúng của từ'],
    ['Điền từ vào đoạn văn', '10', 'Đọc đoạn, chọn từ hợp chỗ trống'],
    ['Đọc hiểu', '10', 'Đọc đoạn, trả lời câu hỏi'],
    ['Hoàn thành hội thoại', '5', 'Chọn câu đáp lại hợp tình huống'],
    ['Viết lại câu', '5', 'Chọn câu gần nghĩa nhất'],
    ['Kết hợp câu', '5', 'Chọn cách nối hai câu hợp lý nhất']
  ])}
<p>Trắc nghiệm 7 điểm, bài viết theo chủ đề 3 điểm. Nguồn: <a href="${QD_CNN}">quyết định ban hành cấu trúc đề thi của trường năm 2023</a>. Kỳ tuyển sinh 2026 vẫn là 90 phút, trắc nghiệm kết hợp viết, điểm môn chuyên nhân hệ số 2, lớp chuyên Trung lấy 70 học sinh và được chọn thi bằng tiếng Trung hoặc tiếng Anh (<a href="${TIN_CNN_2026}">Hà Nội Mới, 3/2026</a>).</p>

<h2>Năm 2027 có gì thay đổi?</h2>
<p>Tháng 11/2026, Bộ Giáo dục và Đào tạo lấy ý kiến dự thảo tuyển lớp 10 chuyên theo 3 khối thay vì theo từng môn. Lúc viết bài này đây mới là <strong>dự thảo</strong>, chưa chốt áp dụng ngay năm 2027 (<a href="${DU_THAO}">Báo Văn Hoá</a>). Ở khối ngoại ngữ, học sinh vẫn thi môn ngoại ngữ đã đăng ký, nên tiếng Trung vẫn cần ôn. Bạn nhớ xem thông báo mới nhất của trường mình thi.</p>
<p>Đề của các tỉnh như Bắc Ninh, Lào Cai, Quảng Ninh, Hải Phòng có thể khác CNN về số câu và thời gian. Phần từ vựng, ngữ pháp, đọc hiểu thì luyện chung được.</p>

<h2>32 đề luyện trên HSK 360 có gì?</h2>
<ul>
<li><strong>20 đề luyện</strong> và <strong>10 đề mới soạn</strong> theo đúng 6 phần ở trên.</li>
<li><strong>2 đề nâng cao</strong> cho bạn muốn lấy điểm cao.</li>
<li><strong>27 chủ điểm ngữ pháp</strong> hay hỏi: bổ ngữ, câu ${zh('把')} và ${zh('被')}, phó từ, liên từ.</li>
<li><strong>40 nhóm từ dễ nhầm</strong> như ${zh('坚持')} và ${zh('坚定')}, ${zh('适合')} và ${zh('合适')}.</li>
</ul>
<p>Có nút hiện pinyin, xem lời giải từng câu và in đề ra giấy.</p>

<h2>Làm thử 6 câu, mỗi dạng một câu</h2>
<ol>
<li>Chọn vị trí của ${zh('就')}: ${zh('他一 A 回到 B 家 C 开始 D 写作业。')}</li>
<li>${zh('他每天（　）锻炼身体，所以很少生病。')}<br>${options(['坚强', '坚定', '坚固', '坚持'])}</li>
<li>${zh('这篇文章的生词太多，我（　）。')}<br>${options(['看不懂', '不看懂', '看懂不', '看得懂'])}</li>
<li>${zh('甲：真对不起，我来晚了。乙：（　）')}<br>${options(['不客气，你慢走。', '祝你一路平安。', '没关系，电影还没开始。', '我也很高兴认识你。'])}</li>
<li>Câu gần nghĩa nhất với ${zh('除了小明，大家都去了。')}<br>${options(['只有小明去了。', '小明没去，别人都去了。', '小明和大家都去了。', '大家都没去。'])}</li>
<li>Nối hai câu ${zh('他生病了。他还是来上课了。')}<br>${options(['因为他生病了，所以来上课了。', '他不但生病了，而且来上课了。', '如果他生病了，就来上课。', '虽然他生病了，但还是来上课了。'])}</li>
</ol>
<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>C.</strong> Mẫu ${zh('一…就…')}: vừa... là... ${zh('就')} đứng ngay trước động từ thứ hai ${zh('开始')}.</li>
<li><strong>D.</strong> ${zh('坚持')} là kiên trì làm một việc. ${zh('坚强')} tả con người mạnh mẽ, ${zh('坚定')} tả ý chí, ${zh('坚固')} tả đồ vật chắc chắn.</li>
<li><strong>A.</strong> Từ mới quá nhiều nên không hiểu nổi: động từ + ${zh('不')} + kết quả.</li>
<li><strong>C.</strong> Đáp lại lời xin lỗi là ${zh('没关系')}. Câu A đáp lại lời cảm ơn, đây là bẫy hay gặp.</li>
<li><strong>B.</strong> ${zh('除了…都…')} là trừ người đó ra, còn lại đều.</li>
<li><strong>D.</strong> Ốm mà vẫn đi học là hai ý trái nhau, dùng ${zh('虽然…但…')}.</li>
</ol>

<h2>Chia 90 phút thế nào cho đủ?</h2>
${table(['Việc', 'Thời gian'], [
    ['25 câu từ vựng, ngữ pháp', '15 phút'],
    ['Điền từ và đọc hiểu, 20 câu', '25 phút'],
    ['Hội thoại, viết lại, nối câu', '12 phút'],
    ['Bài viết', '30 phút'],
    ['Soát lại, tô đáp án', '8 phút']
  ])}
<p>Đây là cách chia HSK 360 gợi ý. Bài viết chiếm 3 trên 10 điểm nên đừng để lại 10 phút cuối. Cách viết nằm ở bài <a href="${POST_VIET}">viết đoạn văn tiếng Trung thi chuyên</a>.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Ôn đề từ khi nào là vừa?</h3>
<p>Khi bạn đã nắm chắc ngữ pháp cơ bản. Mỗi tuần làm 1 đề đúng 90 phút, hôm sau chỉ học lại câu sai. Làm ít đề mà chữa kỹ có ích hơn làm liền nhiều đề.</p>
<h3>Có đề thi tốt nghiệp THPT môn tiếng Trung không?</h3>
<p>Có, bạn xem <a href="${POST_THPT}">đề thi tiếng Trung THPT 2026 và 2025 có đáp án</a>.</p>
<h3>Con yếu một phần thì học ở đâu?</h3>
<p>Bạn có thể học kèm riêng phần đó với <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>, tại Hà Nội hoặc online.</p>
`;

const thpt = `
<p>Trang này gom <strong>đề thi tiếng Trung THPT</strong> 2026 và 2025 để bạn làm online: 12 mã đề chính thức, đề tham khảo của Bộ và 32 đề thi thử của các sở, các trường. Làm xong máy chấm điểm, câu nào sai có giải thích bằng tiếng Việt.</p>
<p><a href="${THPT}"><strong>Vào làm đề có đáp án</strong></a></p>

<h2>Cấu trúc đề thi tiếng Trung THPT hiện nay</h2>
<p>Đề có <strong>40 câu trắc nghiệm trong 50 phút</strong>, mỗi câu 0,25 điểm (<a href="${CAU_TRUC_THPT}">Thư Viện Pháp Luật</a>). Không có nghe và không có viết. Chúng tôi đếm 11 mã đề chính thức năm 2026, mã nào cũng chia giống nhau:</p>
${table(['Dạng câu', 'Số câu', 'Mẹo nhanh'], [
    ['Điền từ vào đoạn văn', '18', 'Xem từ đứng ngay trước và sau chỗ trống'],
    ['Giải nghĩa từ gạch chân', '8', 'Thay từng đáp án vào câu rồi đọc lại'],
    ['Đọc hiểu', '8', 'Đọc câu hỏi trước, tìm ý trong đoạn sau'],
    ['Sắp xếp câu', '3', 'Tìm câu mở đầu, câu đó không có 所以, 但是'],
    ['Hoàn thành hội thoại', '3', 'Xem người kia hỏi, nhờ hay xin lỗi']
  ])}
<p>Riêng điền từ và giải nghĩa từ đã là 26 câu, tức 6,5 điểm. Bạn nên dành nhiều thời gian nhất cho từ vựng trong ngữ cảnh.</p>
<p><strong>Để ý đề cũ:</strong> đề từ 2024 trở về trước có 50 câu, 60 phút, thêm các câu chọn phiên âm. Dùng để luyện từ và ngữ pháp thì tốt, nhưng khi bấm giờ hãy dùng đề 40 câu.</p>

<h2>Có những đề nào?</h2>
${table(['Bộ đề', 'Số đề'], [
    ['Đề chính thức 2026 (mã 1401, 1405, 1425, 1426...)', '11'],
    ['Đề chính thức 2025 (mã 1427)', '1'],
    ['Đề tham khảo 2025 của Bộ', '1'],
    ['Đề thi thử 2026 của các sở, các trường', '22'],
    ['Đề thi thử 2025 của các sở, các trường', '10']
  ])}
<p>Đề thi thử có của Bắc Ninh, Hải Phòng, Lào Cai, Thái Nguyên, Phú Thọ, Lạng Sơn, Hà Tĩnh và một số tỉnh khác. Trong trang làm đề còn thêm các đề luyện 50 câu kiểu cũ, 19 chủ điểm ngữ pháp và 21 nhóm từ dễ nhầm.</p>

<h2>Làm thử 7 câu theo dạng đề mới</h2>
<ol>
<li>${zh('（　）堵车，我们比原计划晚到了一个小时。')}<br>${options(['为了', '由于', '即使', '只要'])}</li>
<li>${zh('桌子上放着一（　）新买的词典。')}<br>${options(['条', '张', '本', '把'])}</li>
<li>${zh('他做事一向认真。')} Từ ${zh('一向')} nghĩa là:<br>${options(['偶尔', '一直', '刚才', '也许'])}</li>
<li>${zh('这家四川饭馆的菜很地道。')} Từ ${zh('地道')} nghĩa là:<br>${options(['便宜', '难吃', '新鲜', '正宗'])}</li>
<li>${zh('甲：你能帮我拿一下行李吗？乙：（　）')}<br>${options(['没问题，给我吧。', '不用谢。', '你太客气了。', '我没去过。'])}</li>
<li>Sắp xếp: ${zh('① 所以他每天晚上都去跑步 ② 小李最近觉得身体不太好 ③ 一个月以后，他果然精神多了 ④ 医生建议他多运动')}<br>A. ④①②③&nbsp;&nbsp; B. ③②④①&nbsp;&nbsp; C. ②④①③&nbsp;&nbsp; D. ①②④③</li>
<li>${zh('很多人喜欢睡前看手机，觉得这样可以放松。但是医生说，手机的光会让人更难睡着。睡前半小时最好不看手机，可以听听音乐或者看看书。')}<br>${zh('医生认为睡前看手机：')}<br>${options(['能让人放松', '会影响睡眠', '对眼睛很好', '比看书好'])}</li>
</ol>
<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>B.</strong> Tắc đường là nguyên nhân nên dùng ${zh('由于')}. ${zh('为了')} chỉ mục đích.</li>
<li><strong>C.</strong> Sách, từ điển đi với lượng từ ${zh('本')}.</li>
<li><strong>B.</strong> ${zh('一向')} là xưa nay vẫn vậy, gần với ${zh('一直')}.</li>
<li><strong>D.</strong> ${zh('地道')} là đúng gốc, đúng vị, giống ${zh('正宗')}.</li>
<li><strong>A.</strong> Người ta nhờ giúp thì nhận lời. ${zh('不用谢')} chỉ nói sau khi được cảm ơn.</li>
<li><strong>C.</strong> Mở đầu giới thiệu ${zh('小李')}, bác sĩ khuyên, <em>vì thế</em> chạy bộ, một tháng sau có kết quả. Câu có ${zh('所以')} hoặc ${zh('他')} không đứng đầu.</li>
<li><strong>B.</strong> Bẫy ở đáp án A: đó là ý của "nhiều người", còn câu hỏi hỏi ý của bác sĩ.</li>
</ol>

<h2>Đề thi tiếng Trung THPT tương đương HSK mấy?</h2>
<p>Chúng tôi không tìm thấy bảng quy đổi chính thức nào. Nhiều nơi ước chừng HSK 3 đến HSK 4. Nhưng đề 2026 có cả những từ như ${zh('尤为')} (đặc biệt là) hay ${zh('反目成仇')} (trở mặt thành thù), khó hơn mức đó. Có nền <a href="/courses/c3210708-79e1-42a5-b719-3c30378b9736">HSK 3</a> và <a href="/courses/3264f47a-634f-49c6-9f11-639250880bad">HSK 4</a> rồi luyện đoán nghĩa theo câu là hướng ôn hợp lý.</p>

<h2>Ôn đề thế nào cho hiệu quả?</h2>
<ol>
<li>Làm 1 đề chính thức 2026, bấm đúng 50 phút, để biết mình yếu dạng nào.</li>
<li>Ôn đúng dạng đó trong một tuần: ngữ pháp, từ dễ nhầm hoặc đọc hiểu.</li>
<li>Làm tiếp đề thi thử của các tỉnh, mỗi tuần 1 đến 2 đề.</li>
<li>Ghi lại câu sai vào một cuốn sổ. Tuần cuối chỉ đọc cuốn sổ này và làm lại 2 đề chính thức.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Đề thi D4 là gì?</h3>
<p>D4 (hay D04) là tổ hợp xét tuyển đại học gồm Toán, Ngữ văn và Tiếng Trung. Đề tiếng Trung của tổ hợp này chính là đề thi tốt nghiệp THPT.</p>
<h3>Em học lớp 9, thi chuyên thì luyện đề nào?</h3>
<p>Dạng đề khác hẳn, em xem <a href="${POST_VAO10}">đề thi chuyên tiếng Trung vào lớp 10</a>.</p>
<h3>Hay nhầm 的, 得, 地 thì ôn ở đâu?</h3>
<p>Đọc bài <a href="/bai-viet/phan-biet-de-trong-tieng-trung">phân biệt ${zh('的 得 地')}</a>, có bài tập kèm đáp án.</p>
`;

const viet = `
<p><strong>Viết đoạn văn tiếng Trung</strong> là phần nhiều bạn sợ nhất khi thi chuyên Ngoại ngữ: biết từ mà không biết bắt đầu từ đâu. Bài này cho bạn một khung 4 bước dùng được với hầu hết đề, các câu nối hay dùng, một bài mẫu và danh sách chủ đề để luyện.</p>
<p>Muốn viết ngay, mở <a href="${VIET}"><strong>50 đề viết có dàn ý và bài mẫu</strong></a>. Mỗi đề có 2 bài mẫu: bản dễ khoảng 200 chữ và bản đầy đủ khoảng 350 chữ.</p>

<h2>Bài viết thi chuyên yêu cầu gì?</h2>
<p>Theo <a href="${QD_CNN}">cấu trúc đề của trường THPT Chuyên Ngoại ngữ ban hành năm 2023</a>, bài viết chiếm <strong>3 trên 10 điểm</strong> của môn chuyên, nằm chung trong 90 phút với 60 câu trắc nghiệm. Văn bản không ghi số chữ riêng cho tiếng Trung. Các đề luyện thường yêu cầu khoảng 350 chữ, bạn nên tập quen mức này.</p>

<h2>Khung 4 bước để viết đoạn văn tiếng Trung</h2>
${table(['Bước', 'Viết gì', 'Mở bằng'], [
    ['1. Mở bài', 'Nêu ngay ý kiến của mình', zh('我觉得… / 我更喜欢…')],
    ['2. Hai lý do', 'Mỗi lý do kèm một ví dụ thật', zh('首先… 其次… 比如…')],
    ['3. Nhường một ý', 'Công nhận ý ngược lại rồi quay về', zh('当然… 不过…')],
    ['4. Kết bài', 'Nhắc lại ý chính, nói mình sẽ làm gì', zh('总之… 我会…')]
  ])}
<p>Trước khi viết, bỏ ra 3 phút ghi 4 dòng nháp ứng với 4 bước. Có nháp rồi thì không bị bí giữa chừng.</p>

<h2>Bài mẫu: học ở nhà hay ở thư viện?</h2>
<p>Đề do HSK 360 tự ra: ${zh('你喜欢在家学习还是去图书馆学习？为什么？')} (Bạn thích học ở nhà hay ra thư viện? Vì sao?)</p>
<p>${zh('有人喜欢在家学习，有人喜欢去图书馆学习。我更喜欢去图书馆。')}</p>
<p>${zh('首先，图书馆很安静。在家的时候，弟弟常常看电视，我很难认真学习。在图书馆，大家都在看书，我也不好意思玩手机。')}</p>
<p>${zh('其次，图书馆的书很多。比如上个星期，我写作文的时候不知道怎么写，就借了两本书，很快就找到了好办法。')}</p>
<p>${zh('当然，在家学习也有好处，不用花时间坐车。不过，我觉得学习的环境更重要。')}</p>
<p>${zh('总之，我会每个周末去图书馆学习。只要坚持下去，我的成绩一定会越来越好。')}</p>
<p><em>Dịch: Có người thích học ở nhà, có người thích ra thư viện. Tôi thích thư viện hơn. Trước hết, thư viện rất yên tĩnh. Ở nhà em trai hay xem tivi, tôi khó mà tập trung. Ở thư viện ai cũng đọc sách nên tôi cũng ngại nghịch điện thoại. Thứ hai, thư viện có nhiều sách. Ví dụ tuần trước viết văn mà không biết viết thế nào, tôi mượn hai cuốn và nhanh chóng tìm ra cách. Tất nhiên học ở nhà cũng có cái lợi là đỡ mất thời gian đi xe. Nhưng tôi thấy môi trường học quan trọng hơn. Tóm lại, cuối tuần nào tôi cũng sẽ ra thư viện. Chỉ cần kiên trì, kết quả của tôi nhất định sẽ ngày càng tốt.</em></p>
<p>Bài này khoảng 180 chữ. Muốn dài thành 350 chữ, thêm cho mỗi lý do 2 câu kể chuyện của chính bạn.</p>

<h2>Các chủ đề hay luyện</h2>
<ul>
<li><strong>Chọn một trong hai:</strong> thành phố hay nông thôn, đọc sách hay chơi game, sống một mình hay với bố mẹ.</li>
<li><strong>Nêu ý kiến:</strong> mạng xã hội lợi hay hại, học sinh xem TikTok, có nên học ngoại ngữ.</li>
<li><strong>Nêu cách làm:</strong> bảo vệ môi trường, bớt nghiện game, giảm áp lực.</li>
<li><strong>Kể và tả:</strong> gia đình tôi, thời gian rảnh, việc tôi kiên trì nhất.</li>
</ul>
<p>Cả bốn nhóm đều có trong <a href="${VIET}">50 đề luyện viết</a>, kèm từ vựng, dàn ý và câu mẫu.</p>

<h2>5 lỗi làm mất điểm</h2>
${table(['Sai', 'Đúng', 'Vì sao'], [
    [zh('我很喜欢看书在图书馆。'), zh('我很喜欢在图书馆看书。'), 'Nơi chốn đứng trước động từ'],
    [zh('虽然很累，我很高兴。'), zh('虽然很累，但是我很高兴。'), '虽然 đi cặp với 但是'],
    [zh('我每天学习中文两个小时。'), zh('我每天学两个小时中文。'), 'Thời lượng đứng trước tân ngữ'],
    [zh('这个城市是很漂亮。'), zh('这个城市很漂亮。'), 'Trước tính từ dùng 很, bỏ 是'],
    [zh('我们应该保护环境的。'), zh('我们应该保护环境。'), 'Thừa 的 ở cuối câu']
  ])}

<h2>Bài tập: nối câu cho mượt</h2>
<p>Điền ${zh('首先')}, ${zh('比如')}, ${zh('不过')}, ${zh('总之')} hoặc ${zh('只要')}</p>
<ol>
<li>${zh('运动有很多好处，（　）可以让身体更健康。')}</li>
<li>${zh('上网很方便，（　）时间太长对眼睛不好。')}</li>
<li>${zh('我为什么喜欢这里？（　），这里的空气很新鲜。其次，人很热情。')}</li>
<li>${zh('（　）每天练习，你就一定能写好。')}</li>
<li>${zh('（　），读书让我知道了很多，我会一直读下去。')} (câu kết bài)</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('比如')}: đưa ví dụ cho "nhiều lợi ích".</li>
<li>${zh('不过')}: ý sau ngược ý trước.</li>
<li>${zh('首先')}: đi cặp với ${zh('其次')} phía sau.</li>
<li>${zh('只要')}: đi cặp với ${zh('就')}.</li>
<li>${zh('总之')}: tóm lại, dùng ở kết bài.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Có nên học thuộc bài mẫu không?</h3>
<p>Không nên thuộc cả bài, vì đề đổi một chút là lạc. Hãy thuộc khung 4 bước và khoảng 10 câu nối, còn ví dụ thì kể chuyện thật của mình.</p>
<h3>Quên chữ khi đang viết thì sao?</h3>
<p>Đổi sang từ dễ hơn cùng nghĩa. Quên ${zh('环境')} (môi trường) thì viết ${zh('这里很安静')} (ở đây rất yên tĩnh), ý vẫn đủ.</p>
<h3>Phần trắc nghiệm luyện ở đâu?</h3>
<p>Ở bài <a href="${POST_VAO10}">đề thi chuyên tiếng Trung vào lớp 10</a>, có 32 đề kèm đáp án. Muốn có người sửa bài viết từng câu, bạn xem <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>.</p>
`;

const posts = [
  {
    slug: 'de-thi-chuyen-tieng-trung-vao-lop-10', cover: 'de-thi-chuyen-tieng-trung-vao-lop-10.jpg', category: SERIES,
    title: 'Đề thi chuyên tiếng Trung vào lớp 10: 32 đề có đáp án, làm online',
    seoTitle: 'Đề thi chuyên tiếng Trung vào lớp 10: 32 đề có đáp án',
    description: 'Đề thi chuyên tiếng Trung vào lớp 10 theo dạng đề Chuyên Ngoại ngữ (CNN): cấu trúc 60 câu, 32 đề làm online có đáp án, 6 câu làm thử có giải thích.',
    focusKeyword: 'đề thi chuyên tiếng Trung vào lớp 10', coverAlt: 'Đề thi chuyên tiếng Trung vào lớp 10, 32 đề có đáp án', content: vao10,
    art: { badge: 'Ôn thi vào 10 chuyên', title: ['Đề thi chuyên', 'tiếng Trung vào 10'], sub: '32 đề · 60 câu · 90 phút · Có đáp án', hanzi: '考' }
  },
  {
    slug: 'de-thi-tieng-trung-thpt', cover: 'de-thi-tieng-trung-thpt.jpg', category: SERIES,
    title: 'Đề thi tiếng Trung THPT 2026 và 2025 có đáp án: 45 đề làm online',
    seoTitle: 'Đề thi tiếng Trung THPT 2026, 2025: 45 đề có đáp án',
    description: 'Đề thi tiếng Trung THPT 2026 và 2025 có đáp án: đề chính thức, đề tham khảo và đề thi thử các tỉnh, làm online chấm điểm ngay. Cấu trúc 40 câu.',
    focusKeyword: 'đề thi tiếng Trung THPT', coverAlt: 'Đề thi tiếng Trung THPT 2026 và 2025 có đáp án', content: thpt,
    art: { badge: 'Ôn thi tốt nghiệp THPT', title: ['Đề thi tiếng Trung', 'THPT 2026, 2025'], sub: '45 đề · 40 câu · 50 phút · Có đáp án', hanzi: '题' }
  },
  {
    slug: 'viet-doan-van-tieng-trung-thi-chuyen', cover: 'viet-doan-van-tieng-trung-thi-chuyen.jpg', category: SERIES,
    title: 'Viết đoạn văn tiếng Trung thi chuyên Ngoại ngữ: khung 4 bước và 50 đề',
    seoTitle: 'Viết đoạn văn tiếng Trung thi chuyên: khung mẫu, 50 đề',
    description: 'Viết đoạn văn tiếng Trung thi vào 10 chuyên Ngoại ngữ: khung 4 bước dễ nhớ, câu nối hay dùng, bài mẫu có dịch, 5 lỗi mất điểm và 50 đề luyện.',
    focusKeyword: 'viết đoạn văn tiếng Trung', coverAlt: 'Cách viết đoạn văn tiếng Trung thi chuyên Ngoại ngữ', content: viet,
    art: { badge: 'Ôn thi vào 10 chuyên', title: ['Viết đoạn văn', 'tiếng Trung'], sub: 'Khung 4 bước · Bài mẫu · 50 đề luyện', hanzi: '写' }
  }
];

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Đề thi có đáp án, cấu trúc đề và cách ôn môn tiếng Trung cho kỳ thi vào lớp 10 chuyên và thi tốt nghiệp THPT.', numbered: false }]
};
