/** Bộ bài về giáo trình Boyal: giới thiệu 4 cuốn, tương đương HSK mấy, so sánh với các bộ sách khác. */
const SERIES = 'Giáo trình Boyal';
const [SC1, SC2, TC1, TC2] = require('../boyaCourses').map((c) => `/courses/${c.id}`);
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const post = (slug, text) => `<a href="/bai-viet/${slug}">${text}</a>`;
const P = {
  sc1: 'boya-so-cap-1', sc2: 'boya-so-cap-2', tc1: 'boya-trung-cap-1', tc2: 'boya-trung-cap-2',
  hsk: 'boya-tuong-duong-hsk-may', vs: 'nen-hoc-boya-hay-hsk'
};
const GIA_SU = '<a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>';

const sc1 = `
<p><strong>Boyal sơ cấp 1</strong> là cuốn mở đầu của bộ Giáo trình Hán ngữ Boyal, dành cho người chưa biết chữ tiếng Trung nào. Bản mới nhất là phiên bản 3, nhiều người gọi tắt là "Boyal 3.0". Sách có 30 bài. Mỗi tuần học 2 bài thì khoảng 15 tuần là xong.</p>

<h2>Thông tin sách Boyal sơ cấp 1 phiên bản 3</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên đầy đủ', 'Giáo trình Hán ngữ Boyal Sơ cấp 1, phiên bản 3'],
    ['Nguồn gốc', 'Nhà xuất bản Đại học Bắc Kinh'],
    ['Bản tiếng Việt', 'MCBooks, NXB Hồng Đức, 2025'],
    ['Số bài', '30 bài'],
    ['Số trang, khổ sách', '268 trang, 19 x 26,5 cm'],
    ['Giá bìa', '219.000đ (xem tháng 12/2026)'],
    ['Sách đi kèm', 'Sách bài tập kèm đáp án, bán riêng']
  ])}

<h2>Một bài học trong sách có gì?</h2>
<ul>
<li><strong>Bài khoá:</strong> mỗi bài xoay quanh một chủ đề quen thuộc hằng ngày.</li>
<li><strong>Từ mới:</strong> có pinyin, từ loại và nghĩa.</li>
<li><strong>Chú thích và ngữ pháp:</strong> có giải thích kèm ví dụ.</li>
<li><strong>Bài tập:</strong> làm ngay sau khi học.</li>
</ul>
<p>Cuối sách có bản dịch bài khoá, bảng tra từ và bảng tra ngữ pháp. Người tự học nên dịch thử trước rồi mới mở bản dịch ra so.</p>

<h2>Ai nên học cuốn này?</h2>
<p><strong>Hợp với bạn nếu:</strong></p>
<ul>
<li>Bạn bắt đầu từ con số 0 và muốn học bài bản, có bài khoá, có ngữ pháp.</li>
<li>Trường hoặc trung tâm của bạn đang dùng Boyal.</li>
<li>Bạn định học tiếng Trung lâu dài, không chỉ để thi một cấp HSK.</li>
</ul>
<p><strong>Nên cân nhắc nếu:</strong> bạn chỉ cần thi HSK 1 hoặc HSK 2 trong vài tháng tới. Khi đó học sách bám đề thi sẽ đi thẳng hơn, xem bài ${post(P.vs, 'nên học Boyal hay HSK')}.</p>

<h2>Lịch tự học Boyal sơ cấp 1 trong 15 tuần</h2>
${table(['Tuần', 'Bài', 'Việc chính'], [
    ['1 đến 3', '1 đến 6', 'Nghe và đọc to pinyin mỗi ngày, sửa thanh điệu'],
    ['4 đến 8', '7 đến 16', 'Học thuộc bài khoá ngắn, viết chữ Hán'],
    ['9 đến 12', '17 đến 24', 'Che bản dịch, tự kể lại bài khoá'],
    ['13 đến 15', '25 đến 30', 'Học bài mới xen ôn lại từ đầu']
  ])}
<p>Đây là lịch gợi ý của HSK 360, không phải lịch của nhà xuất bản. Tuần nào bận thì giảm còn 1 bài, đừng bỏ hẳn cả tuần.</p>

<h2>3 lỗi người mới hay mắc</h2>
<ol>
<li><strong>Bỏ qua phần phát âm.</strong> Sai thanh điệu từ đầu thì về sau sửa rất lâu. Ví dụ ${zh('买')} (mǎi) là mua, ${zh('卖')} (mài) là bán.</li>
<li><strong>Chỉ nhìn pinyin, không nhìn chữ.</strong> Hãy che dòng pinyin từ lần đọc thứ ba.</li>
<li><strong>Học từ rời.</strong> Hãy học cả câu trong bài khoá, từ sẽ nhớ lâu hơn.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Boyal sơ cấp 1 tương đương HSK mấy?</h3>
<p>Tính theo số từ thì học xong cuốn này bạn vượt mức HSK 2 và chưa tới HSK 3 theo đề cương mới. Cách tính nằm trong bài ${post(P.hsk, 'Boyal tương đương HSK mấy')}.</p>
<h3>Đang có bản cũ thì có phải mua bản 3 không?</h3>
<p>Nếu lớp bạn dùng bản 3 thì nên mua đúng bản để theo kịp số bài và từ mới. Nếu tự học và đã học được hơn nửa cuốn cũ, bạn cứ học nốt rồi lên ${post(P.sc2, 'Boyal sơ cấp 2')} bản 3.</p>
<h3>Có file PDF Boyal 3.0 không?</h3>
<p>Sách đang được bán và có bản quyền, nên HSK 360 không đăng file PDF của sách. Bạn nên mua sách giấy để có đủ phần nghe đi kèm.</p>

<h2>Học tiếp ở đâu?</h2>
<p>Bài học theo sách được cập nhật tại mục <a href="${SC1}">Boyal 3.0 Sơ cấp 1</a>. Trong lúc học, bạn luyện thêm từ bằng <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1 theo chủ đề</a>. Cần người sửa phát âm từ buổi đầu thì tham khảo ${GIA_SU}.</p>
`;

const sc2 = `
<p><strong>Boyal sơ cấp 2</strong> phiên bản 3 có 25 bài, học nối tiếp ngay sau Sơ cấp 1. Theo nhà phát hành MCBooks, học xong phần sơ cấp bạn có khoảng 1.200 đến 1.400 từ vựng và 150 điểm ngữ pháp. Trước khi mua, hãy làm 5 câu kiểm tra ở dưới để biết mình đã học được cuốn này chưa.</p>

<h2>Thông tin sách Boyal sơ cấp 2 phiên bản 3</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên đầy đủ', 'Giáo trình Hán ngữ Boyal Sơ cấp 2, phiên bản 3'],
    ['Bản tiếng Việt', 'MCBooks, NXB Hồng Đức, 2025'],
    ['Số bài', '25 bài'],
    ['Khổ sách', '19 x 26,5 cm'],
    ['Giá bìa', '199.000đ (xem tháng 12/2026)'],
    ['Sách đi kèm', 'Sách bài tập kèm đáp án, bán riêng']
  ])}
<p>Mỗi bài gồm bài khoá, từ mới có pinyin, từ loại và nghĩa tiếng Việt, điểm ngữ pháp kèm ví dụ, rồi tới bài tập. Cuối sách có bảng từ và bảng ngữ pháp để tra nhanh.</p>

<h2>Bạn đã học được Boyal sơ cấp 2 chưa? Làm thử 5 câu</h2>
<ol>
<li>${zh('我昨天')}（　）${zh('去学校。')} A ${zh('不')} B ${zh('没')}</li>
<li>${zh('他汉语说')}（　）${zh('很好。')} A ${zh('得')} B ${zh('的')}</li>
<li>${zh('我')}（　）${zh('弟弟高。')} A ${zh('比')} B ${zh('跟')}</li>
<li>${zh('这本书我看')}（　）${zh('了。')} A ${zh('完')} B ${zh('到')}</li>
<li>Dịch: "Tôi học tiếng Trung được một năm rồi."</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>B. Việc hôm qua không xảy ra thì dùng ${zh('没')}.</li>
<li>A. ${zh('得')} đứng sau động từ để nói làm việc đó thế nào.</li>
<li>A. ${zh('我比弟弟高')}: tôi cao hơn em trai.</li>
<li>A. ${zh('看完')}: đọc xong.</li>
<li>${zh('我学了一年汉语了。')} Wǒ xué le yì nián Hànyǔ le.</li>
</ol>
<p><strong>Đúng 4 đến 5 câu:</strong> bạn vào thẳng Sơ cấp 2. <strong>Đúng 2 đến 3 câu:</strong> ôn lại nửa sau ${post(P.sc1, 'Boyal sơ cấp 1')}. <strong>Đúng 0 đến 1 câu:</strong> nên học lại từ Sơ cấp 1. Bài kiểm tra này do HSK 360 soạn, chỉ để tham khảo.</p>

<h2>Tự học thế nào cho hết 25 bài?</h2>
<p>Mỗi tuần 2 bài thì khoảng 13 tuần là xong. Một bài nên chia làm 3 buổi:</p>
<ul>
<li><strong>Buổi 1:</strong> nghe bài khoá 2 lần khi chưa mở sách, sau đó học từ mới.</li>
<li><strong>Buổi 2:</strong> học ngữ pháp, mỗi điểm tự đặt 3 câu về chính mình.</li>
<li><strong>Buổi 3:</strong> làm bài tập, rồi kể lại bài khoá bằng lời của mình trong 1 phút.</li>
</ul>
<p>Lên cuốn 2, nhiều người hiểu bài nhưng không nói được. Buổi 3 chính là để chữa chuyện đó, đừng bỏ.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Học xong Boyal sơ cấp 2 thi được HSK mấy?</h3>
<p>Khoảng 1.200 đến 1.400 từ là nhiều hơn mức 1.000 từ của HSK 3 theo đề cương mới. Vậy HSK 3 là mục tiêu hợp lý, nhưng bạn vẫn cần làm quen dạng đề. Xem ${post(P.hsk, 'bảng đối chiếu Boyal và HSK')} và <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo đề mới</a>.</p>
<h3>Đáp án bài tập tìm ở đâu?</h3>
<p>Sách bài tập Boyal sơ cấp 2 phiên bản 3 là loại có kèm đáp án. Khi mua, bạn nhìn bìa xem có dòng "kèm đáp án" và "phiên bản 3" để khỏi nhầm bản.</p>
<h3>Học xong cuốn này thì học gì?</h3>
<p>Bạn học tiếp ${post(P.tc1, 'Boyal trung cấp 1')}, hoặc dừng lại 1 đến 2 tháng để ôn thi HSK 3 rồi học tiếp.</p>

<h2>Học theo sách cùng HSK 360</h2>
<p>Bài học theo sách được cập nhật tại mục <a href="${SC2}">Boyal 3.0 Sơ cấp 2</a>. Muốn thử sức với đề thi, bạn vào <a href="/phong-thi">phòng thi ảo</a>. Muốn có người luyện nói cùng, bạn xem ${GIA_SU}.</p>
`;

const tc1 = `
<p><strong>Boyal trung cấp 1</strong> gồm 2 tập, mỗi tập 16 bài, cộng lại là 32 bài. Tập 2 học nối tiếp tập 1, vì vậy bạn không nên mua lẻ tập 2 để học trước. Theo MCBooks, học từ Sơ cấp 1 đến hết Trung cấp 1 thì bạn có khoảng 2.900 từ vựng.</p>

<h2>Boyal trung cấp 1 tập 1 và tập 2 khác gì nhau?</h2>
${table(['Mục', 'Tập 1', 'Tập 2'], [
    ['Số bài', '16 bài', '16 bài'],
    ['Học sau cuốn nào', 'Boyal sơ cấp 2', 'Trung cấp 1 tập 1'],
    ['Phiên bản 3', 'Đã có', 'Đã có, 320 trang, giá bìa 239.000đ'],
    ['Sách bài tập', 'Bán riêng', 'Bán riêng, kèm đáp án']
  ])}
<p>Tác giả ghi trên sách là Lý Hiểu Kỳ, Tiền Húc Tinh và Hoàng Lập. Bản tiếng Việt do MCBooks và NXB Hồng Đức phát hành. Giá xem vào tháng 12/2026. Về số từ mới của cả hai tập, nơi bán ghi hơi khác nhau, trong khoảng 1.200 đến 1.500 từ.</p>

<h2>Trong mỗi bài có gì?</h2>
<ul>
<li><strong>Bảng từ vựng:</strong> chữ Hán, pinyin, âm Hán Việt, nghĩa tiếng Anh và tiếng Việt.</li>
<li><strong>Bài khoá</strong> kèm câu hỏi đọc hiểu.</li>
<li><strong>Ngữ pháp</strong> giải thích song ngữ Trung - Việt, có ví dụ và bài tập.</li>
<li><strong>Kiến thức mở rộng</strong> sau bài.</li>
</ul>
<p>Cột âm Hán Việt rất có lợi cho người Việt. Ví dụ ${zh('环境')} đọc là huánjìng, âm Hán Việt là "hoàn cảnh", nghĩa là môi trường. Nhớ âm Hán Việt giúp bạn đoán được từ lạ, nhưng nghĩa có thể lệch như ví dụ này, nên vẫn phải đọc cột nghĩa.</p>

<h2>Bạn đã học được cuốn này chưa? Làm thử 5 câu</h2>
<ol>
<li>${zh('请你')}（　）${zh('门关上。')} A ${zh('把')} B ${zh('被')}</li>
<li>${zh('我的自行车')}（　）${zh('弟弟骑走了。')} A ${zh('把')} B ${zh('被')}</li>
<li>${zh('虽然很累，')}（　）${zh('他还是来了。')} A ${zh('但是')} B ${zh('所以')}</li>
<li>${zh('除了英语以外，他')}（　）${zh('会说法语。')} A ${zh('就')} B ${zh('还')}</li>
<li>${zh('天气')}（　）${zh('冷了。')} A ${zh('越来越')} B ${zh('一点儿')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>A. ${zh('把门关上')}: đóng cửa lại.</li>
<li>B. Xe bị em trai đạp đi mất, câu bị động dùng ${zh('被')}.</li>
<li>A. ${zh('虽然……但是……')}: tuy, nhưng.</li>
<li>B. ${zh('除了……以外，还……')}: ngoài ra còn.</li>
<li>A. ${zh('越来越冷')}: càng ngày càng lạnh.</li>
</ol>
<p>Đúng từ 4 câu thì bạn vào học được. Đúng 3 câu trở xuống thì nên ôn lại ${post(P.sc2, 'Boyal sơ cấp 2')}. Đây là bài do HSK 360 soạn, chỉ để tham khảo.</p>

<h2>Vì sao nhiều người đuối khi lên Boyal trung cấp 1?</h2>
<p>Bài khoá dài hơn và từ mới nhiều hơn hẳn sơ cấp. Ba cách giúp bạn theo được:</p>
<ol>
<li><strong>Đọc lướt trước.</strong> Đọc cả bài một lượt để nắm ý, chưa tra từ nào.</li>
<li><strong>Chọn từ để học kỹ.</strong> Mỗi bài lấy 15 từ hay dùng nhất để đặt câu, các từ còn lại chỉ cần nhận ra khi đọc.</li>
<li><strong>Tóm tắt 5 câu.</strong> Học xong, viết 5 câu tóm tắt bài khoá rồi đọc to lên.</li>
</ol>
<p>Mỗi tuần 2 bài thì cả hai tập mất khoảng 16 tuần.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Boyal trung cấp 1 tập 1 tương đương HSK mấy?</h3>
<p>Nhà phát hành ghi mức HSK 4 cho người học xong cả Trung cấp 1, không ghi riêng cho tập 1. Xong tập 1 bạn mới đi được nửa đường, hãy coi như đang trên đường tới HSK 4. Xem thêm ${post(P.hsk, 'Boyal tương đương HSK mấy')}.</p>
<h3>Học xong thì lên cuốn nào?</h3>
<p>Cuốn tiếp theo là ${post(P.tc2, 'Boyal trung cấp 2')}. Nếu cần bằng HSK 4 thì ôn thi trước, bạn xem <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a>.</p>

<h2>Học theo sách cùng HSK 360</h2>
<p>Bài học theo sách được cập nhật tại mục <a href="${TC1}">Boyal 3.0 Trung cấp 1</a>. Bị hổng ngữ pháp sơ cấp thì ôn trong mục <a href="/ngu-phap">ngữ pháp theo HSK</a>, hoặc nhờ ${GIA_SU} rà lại giúp.</p>
`;

const tc2 = `
<p><strong>Boyal trung cấp 2</strong> gồm 2 tập, dành cho người đã học xong Trung cấp 1. Khi HSK 360 kiểm tra vào tháng 12/2026, chúng tôi chưa tìm thấy phiên bản 3 của cuốn này tại Việt Nam. Bản đang bán vẫn là bản trước, vì vậy nếu thấy nơi nào quảng cáo "Boyal 3.0 trung cấp 2", bạn hãy xem kỹ ảnh bìa trước khi mua.</p>

<h2>Boyal trung cấp 2 có mấy tập, bao nhiêu bài?</h2>
${table(['Mục', 'Tập 1', 'Tập 2'], [
    ['Số bài', '12 bài và 4 phụ lục', '10 bài và 2 phụ lục'],
    ['Học sau cuốn nào', 'Boyal trung cấp 1 tập 2', 'Trung cấp 2 tập 1'],
    ['Bản đang bán', 'Bản trước phiên bản 3', 'Bản trước phiên bản 3']
  ])}
<p>Tập 1 bản tiếng Việt do MCBooks phát hành, tác giả ghi trên trang bán là Lý Hiểu Kỳ và Triệu Diên Phong, dày 231 trang. Số bài ở bảng trên lấy theo bài giới thiệu sách của các trung tâm tiếng Trung. Mua bản in khác thì bạn đối chiếu lại với mục lục.</p>

<h2>Cuốn này học những gì?</h2>
<ul>
<li><strong>Chuẩn bị bài:</strong> câu hỏi khởi động trước khi đọc.</li>
<li><strong>Bài khoá và chú thích:</strong> bài đọc dài, nhiều cách nói văn viết.</li>
<li><strong>Từ mới</strong> có câu ví dụ.</li>
<li><strong>Phân biệt từ gần nghĩa:</strong> phần đáng tiền nhất với người muốn viết tốt.</li>
<li><strong>Bài đọc thêm</strong> cuối bài.</li>
</ul>
<p>Nhà phát hành cho biết cuốn này giúp nâng vốn từ lên khoảng 5.500 đến 6.000 từ. Đây là bước nhảy lớn so với khoảng 2.900 từ khi xong Trung cấp 1, nên chỉ học trong sách sẽ khó đủ. Bạn cần đọc báo, nghe tin và xem phim thêm.</p>

<h2>Bạn đã học được cuốn này chưa? Làm thử 5 câu</h2>
<ol>
<li>${zh('与其在家等，')}（　）${zh('出去找他。')} A ${zh('不如')} B ${zh('而且')}</li>
<li>${zh('只有努力，')}（　）${zh('能成功。')} A ${zh('就')} B ${zh('才')}</li>
<li>${zh('他')}（　）${zh('忙，也要每天运动。')} A ${zh('再')} B ${zh('太')}</li>
<li>${zh('既然你来了，')}（　）${zh('一起吃饭吧。')} A ${zh('就')} B ${zh('才')}</li>
<li>（　）${zh('你不知道这件事吗？')} A ${zh('居然')} B ${zh('难道')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>A. ${zh('与其……不如……')}: thà làm việc sau còn hơn làm việc trước.</li>
<li>B. ${zh('只有……才……')}: chỉ có như vậy mới.</li>
<li>A. ${zh('再……也……')}: dù đến mấy cũng.</li>
<li>A. ${zh('既然……就……')}: đã thế thì.</li>
<li>B. ${zh('难道……吗？')}: chẳng lẽ, câu hỏi tu từ.</li>
</ol>
<p>Đúng từ 4 câu là bạn có nền để vào học. Đúng ít hơn thì ôn lại các cặp liên từ trong ${post(P.tc1, 'Boyal trung cấp 1')} trước. Bài kiểm tra do HSK 360 soạn, chỉ để tham khảo.</p>

<h2>Nên học bản cũ luôn hay chờ bản 3?</h2>
<ul>
<li><strong>Bạn đã xong Trung cấp 1 và muốn đi tiếp:</strong> học luôn. Kỹ năng đọc và cách phân biệt từ gần nghĩa không lỗi thời chỉ vì sách đổi bản.</li>
<li><strong>Bạn cần thi HSK 5, HSK 6:</strong> học kèm danh sách từ và dạng đề mới, vì sách bản trước ra đời trước đề cương HSK mới.</li>
<li><strong>Bạn mới học sơ cấp:</strong> chưa cần mua. Khi học tới nơi, có thể đã có bản khác.</li>
</ul>

<h2>Boyal trung cấp 2 tương đương HSK mấy?</h2>
<p>Các trung tâm thường xếp cuốn này vào mức HSK 5. Còn theo số từ nhà phát hành đưa ra thì gần với HSK 6, cấp yêu cầu 5.400 từ trong đề cương mới. Hai cách tính khác nhau được giải thích trong bài ${post(P.hsk, 'Boyal tương đương HSK mấy')}.</p>

<h2>Học theo sách cùng HSK 360</h2>
<p>Bài học theo sách được cập nhật tại mục <a href="${TC2}">Boyal Trung cấp 2</a>. Muốn luyện viết và nói ở mức này, bạn nên có người sửa bài thường xuyên, tham khảo ${GIA_SU}.</p>
`;

const hsk = `
<p><strong>Boyal tương đương HSK mấy</strong> là câu mỗi nơi trả lời một kiểu, vì HSK vừa đổi đề cương và số từ mỗi cấp đã tăng. Trả lời nhanh theo HSK mới: xong Sơ cấp 2 là khoảng HSK 3, xong Trung cấp 1 là khoảng HSK 4, xong Trung cấp 2 là khoảng HSK 5 đến HSK 6.</p>

<h2>Bảng Boyal tương đương HSK mấy, tính theo số từ</h2>
${table(['Học xong cuốn', 'Số từ tích luỹ', 'HSK mới (3.0)', 'HSK cũ (2.0)'], [
    ['Sơ cấp 1', 'khoảng 680', 'Qua HSK 2, chưa tới HSK 3', 'Qua HSK 3'],
    ['Sơ cấp 2', '1.200 đến 1.400', 'Qua HSK 3, chưa tới HSK 4', 'Khoảng HSK 4'],
    ['Trung cấp 1 (2 tập)', 'khoảng 2.900', 'Qua HSK 4, chưa tới HSK 5', 'Qua HSK 5'],
    ['Trung cấp 2 (2 tập)', '5.500 đến 6.000', 'Khoảng HSK 6', 'Qua HSK 6']
  ])}
<p>Số từ của Sơ cấp 2, Trung cấp 1 và Trung cấp 2 lấy theo nhà phát hành MCBooks. Số của Sơ cấp 1 lấy theo bài giới thiệu của các trung tâm và là của bản cũ. Hai cột HSK là HSK 360 tự đối chiếu với bảng dưới đây.</p>

<h2>Số từ mỗi cấp HSK cũ và mới</h2>
${table(['Cấp', 'HSK cũ (2.0)', 'HSK mới (3.0)'], [
    ['HSK 1', '150', '300'],
    ['HSK 2', '300', '500'],
    ['HSK 3', '600', '1.000'],
    ['HSK 4', '1.200', '2.000'],
    ['HSK 5', '2.500', '3.600'],
    ['HSK 6', '5.000', '5.400']
  ])}
<p>Nhìn bảng là hiểu vì sao có nơi nói học xong sơ cấp là "HSK 4", có nơi lại nói "HSK 3". Người nói HSK 4 đang tính theo HSK cũ. Người nói HSK 3 đang tính theo HSK mới.</p>

<h2>Vì sao đủ số từ vẫn có thể trượt?</h2>
<ol>
<li><strong>Từ không trùng nhau hoàn toàn.</strong> Boyal chọn từ theo bài khoá, HSK có danh sách riêng. Bạn có 1.300 từ Boyal không có nghĩa là thuộc đủ 1.000 từ của HSK 3.</li>
<li><strong>Đề thi có dạng riêng.</strong> Không quen dạng đề và thời gian thì vẫn mất điểm. Bạn xem trước <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0 từng cấp</a>.</li>
<li><strong>Học rồi nhưng đã quên.</strong> Số từ trong sách là số từ đã dạy, không phải số từ bạn còn nhớ.</li>
</ol>
<p>Vì vậy cách chọn an toàn là đăng ký theo cột "đã qua", không đăng ký theo cột "chưa tới". Trung cấp 2 là chỗ dễ nhầm nhất: tính số từ thì gần HSK 6, nhưng nhiều trung tâm chỉ xếp vào HSK 5. Hãy làm một đề thử rồi hãy quyết định.</p>

<h2>Học xong từng cuốn thì nên làm gì để thi?</h2>
<ul>
<li><strong>Xong ${post(P.sc1, 'Boyal sơ cấp 1')}:</strong> nhắm HSK 2. Trước khi thi, bạn rà lại <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">200 từ vựng HSK 2 theo chủ đề</a>.</li>
<li><strong>Xong ${post(P.sc2, 'Boyal sơ cấp 2')}:</strong> ôn thêm khoảng 4 đến 6 tuần cho HSK 3, đọc <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3</a>.</li>
<li><strong>Xong ${post(P.tc1, 'Boyal trung cấp 1')}:</strong> nhắm HSK 4.</li>
<li><strong>Xong ${post(P.tc2, 'Boyal trung cấp 2')}:</strong> làm đề HSK 5 trước, đạt điểm cao rồi mới tính HSK 6.</li>
</ul>

<h2>Câu hỏi hay gặp</h2>
<h3>Boyal 1, 2, 3, 4 là những cuốn nào?</h3>
<p>Đây là cách gọi tắt, sách không in như vậy. Boyal 1 và Boyal 2 thường chỉ Sơ cấp 1 và Sơ cấp 2. Boyal 3 và Boyal 4 thì mỗi nơi hiểu một kiểu, bạn nên hỏi lại tên đầy đủ trên bìa.</p>
<h3>Boyal 3.0 có phải là sách luyện thi HSK 3.0 không?</h3>
<p>Không. "3.0" ở đây là phiên bản thứ 3 của sách. Nhà phát hành cho biết bản này bám theo chuẩn HSK mới, nhưng nó vẫn là giáo trình tổng hợp, không phải sách luyện đề.</p>
<h3>Chưa biết mình đang ở mức nào thì sao?</h3>
<p>Bạn vào <a href="/phong-thi">phòng thi ảo</a> của HSK 360 làm thử một đề, rồi chọn sách theo kết quả. Còn đang phân vân giữa các bộ sách, bạn đọc bài ${post(P.vs, 'nên học Boyal hay HSK')}.</p>
`;

const vs = `
<p>Phân vân <strong>nên học Boyal hay HSK</strong> thì bạn chỉ cần trả lời một câu: bạn học để thi, hay học để dùng lâu dài? Cần chứng chỉ sớm thì chọn Giáo trình chuẩn HSK. Muốn nền chắc, đọc viết tốt thì chọn Boyal. Tự học một mình từ đầu và thích giải thích kỹ thì Giáo trình Hán ngữ 6 quyển dễ theo hơn.</p>

<h2>Bảng so sánh Boyal, Giáo trình chuẩn HSK và Giáo trình Hán ngữ</h2>
${table(['Tiêu chí', 'Boyal', 'Chuẩn HSK', 'Hán ngữ 6 quyển'], [
    ['Mục tiêu', 'Học tổng hợp, lên cao', 'Thi từng cấp HSK', 'Học tổng hợp từ đầu'],
    ['Cách chia', 'Sơ cấp, Trung cấp, Cao cấp', 'Theo cấp HSK', '3 tập, mỗi tập 2 quyển'],
    ['Số bài', '30 và 25 bài sơ cấp, 32 bài trung cấp 1', 'HSK 1 cũ: 15 bài, HSK 3 cũ: 20 bài', '76 bài cho 6 quyển'],
    ['Điểm mạnh', 'Bài khoá theo chủ đề, có âm Hán Việt', 'Bám đề, biết rõ học tới cấp nào', 'Giải thích từ và ngữ pháp kỹ'],
    ['Điểm yếu', 'Kiến thức nặng, dễ đuối khi tự học', 'Bài học hướng vào đề thi', 'Nhiều chủ đề đã cũ']
  ])}
<p>Phần điểm mạnh, điểm yếu được tổng hợp từ các bài đánh giá sách của trung tâm tiếng Trung, có thể khác với cảm nhận của bạn. Cách chắc nhất là đọc thử một bài trong mỗi bộ.</p>

<h2>Nên học Boyal hay HSK theo từng trường hợp</h2>
${table(['Bạn là ai', 'Nên chọn'], [
    ['Cần chứng chỉ trong 3 đến 6 tháng', 'Giáo trình chuẩn HSK'],
    ['Sinh viên ngành tiếng Trung', 'Bộ sách mà trường đang dùng'],
    ['Đi làm, tự học buổi tối', 'Chuẩn HSK hoặc Hán ngữ'],
    ['Muốn đọc báo, viết bài, học lên cao', 'Boyal'],
    ['Đã học xong sơ cấp bộ khác', 'Boyal trung cấp 1']
  ])}

<h2>Boyal và Giáo trình Hán ngữ khác nhau ở đâu?</h2>
<p>Cả hai đều đi từ dễ đến khó, bài nào cũng có bài khoá, từ mới, ngữ pháp và bài tập. Khác nhau ở ba chỗ:</p>
<ul>
<li><strong>Nơi biên soạn:</strong> Boyal của Nhà xuất bản Đại học Bắc Kinh. Giáo trình Hán ngữ do Dương Ký Châu chủ biên, Nhà xuất bản Đại học Ngôn ngữ Bắc Kinh.</li>
<li><strong>Độ nặng:</strong> các bài đánh giá sách thường nhận xét Boyal nặng kiến thức hơn và giảng ngữ pháp gọn, còn Hán ngữ giảng từ và ngữ pháp kỹ hơn.</li>
<li><strong>Độ mới:</strong> Boyal đã có phiên bản 3 cho Sơ cấp và Trung cấp 1, viết theo chuẩn HSK mới.</li>
</ul>

<h2>Có nên học hai bộ cùng lúc?</h2>
<p>Không nên học song song hai giáo trình chính. Từ mới lệch nhau, bạn sẽ mất gấp đôi thời gian mà nhớ ít hơn. Cách làm hiệu quả hơn:</p>
<ol>
<li>Chọn <strong>một</strong> bộ làm sách chính và học đều mỗi tuần 2 bài.</li>
<li>Học Boyal mà cần thi thì để dành 4 đến 8 tuần cuối làm đề HSK.</li>
<li>Học sách HSK mà thấy nói và viết yếu thì lấy bài khoá Boyal cùng mức làm bài đọc thêm.</li>
</ol>

<h2>Đang học dở bộ khác, chuyển sang Boyal vào lúc nào?</h2>
<p>Chuyển ở điểm nối giữa hai cấp, đừng chuyển giữa cuốn. Mốc dễ nhất là khi xong sơ cấp: bạn đã có khoảng 1.000 từ thì vào ${post(P.tc1, 'Boyal trung cấp 1')}. Trong bài đó có 5 câu kiểm tra để bạn tự thử sức. Nếu mới biết vài trăm từ, hãy xem ${post(P.sc2, 'Boyal sơ cấp 2')}.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Người mới bắt đầu có tự học Boyal được không?</h3>
<p>Được, nếu bạn có người sửa phát âm trong vài tuần đầu. ${post(P.sc1, 'Boyal sơ cấp 1')} có bản dịch bài khoá và bảng tra ở cuối sách. Tự học hoàn toàn mà hay nản thì bạn chọn bộ nhẹ hơn.</p>
<h3>Học Boyal có thi HSK được không?</h3>
<p>Được. Bạn chỉ cần bù thêm từ trong danh sách HSK và luyện dạng đề. Xem ${post(P.hsk, 'Boyal tương đương HSK mấy')} để chọn đúng cấp.</p>
<h3>Bộ nào rẻ nhất?</h3>
<p>Bộ nào học hết thì bộ đó rẻ nhất. Bạn mua đúng một cuốn đầu, học xong rồi mới mua cuốn sau.</p>

<h2>Học ở HSK 360</h2>
<p>Bạn theo sách HSK thì vào <a href="/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c">khoá HSK 1</a>. Bạn theo Boyal thì vào mục <a href="${SC1}">Boyal 3.0 Sơ cấp 1</a>, bài học được cập nhật dần tại đó. Chưa biết bắt đầu từ đâu, bạn hỏi ${GIA_SU} để được xếp đúng trình độ.</p>
`;

const posts = [
  {
    slug: P.sc1, cover: 'boya-so-cap-1.jpg', category: SERIES, order: 1,
    title: 'Boyal 3.0 sơ cấp 1: sách có gì, 30 bài học ra sao, ai nên học?',
    seoTitle: 'Boyal sơ cấp 1 (phiên bản 3): 30 bài, ai nên học?',
    description: 'Boyal sơ cấp 1 phiên bản 3 (Boyal 3.0) có 30 bài cho người mới bắt đầu. Xem nội dung sách, giá, lịch tự học 15 tuần và 3 lỗi người mới hay mắc.',
    focusKeyword: 'Boyal sơ cấp 1', coverAlt: 'Giới thiệu sách Boyal sơ cấp 1 phiên bản 3', content: sc1,
    art: { badge: 'Giới thiệu sách', title: ['Boyal 3.0', 'Sơ cấp 1'], sub: '30 bài · Lịch tự học 15 tuần', hanzi: '初' }
  },
  {
    slug: P.sc2, cover: 'boya-so-cap-2.jpg', category: SERIES, order: 2,
    title: 'Boyal sơ cấp 2 phiên bản 3: 25 bài, khi nào học được, tự học thế nào?',
    seoTitle: 'Boyal sơ cấp 2 phiên bản 3: 25 bài, cách tự học',
    description: 'Boyal sơ cấp 2 phiên bản 3 có 25 bài, học xong phần sơ cấp có khoảng 1.200 đến 1.400 từ. Làm 5 câu kiểm tra có đáp án để biết bạn đã học được chưa.',
    focusKeyword: 'Boyal sơ cấp 2', coverAlt: 'Giới thiệu sách Boyal sơ cấp 2 phiên bản 3', content: sc2,
    art: { badge: 'Giới thiệu sách', title: ['Boyal 3.0', 'Sơ cấp 2'], sub: '25 bài · 5 câu kiểm tra đầu vào', hanzi: '级' }
  },
  {
    slug: P.tc1, cover: 'boya-trung-cap-1.jpg', category: SERIES, order: 3,
    title: 'Boyal trung cấp 1 có bao nhiêu bài, tập 1 và tập 2 khác gì?',
    seoTitle: 'Boyal trung cấp 1 có bao nhiêu bài? Tập 1 và tập 2',
    description: 'Boyal trung cấp 1 phiên bản 3 gồm 2 tập, mỗi tập 16 bài. Xem tập 1 và tập 2 khác gì, tương đương HSK mấy, 5 câu kiểm tra và cách học để không đuối.',
    focusKeyword: 'Boyal trung cấp 1', coverAlt: 'Giới thiệu sách Boyal trung cấp 1 tập 1 và tập 2', content: tc1,
    art: { badge: 'Giới thiệu sách', title: ['Boyal 3.0', 'Trung cấp 1'], sub: '2 tập · 32 bài · Kiểm tra đầu vào', hanzi: '中' }
  },
  {
    slug: P.tc2, cover: 'boya-trung-cap-2.jpg', category: SERIES, order: 4,
    title: 'Boyal trung cấp 2: gồm mấy tập, có bản 3.0 chưa, khi nào nên học?',
    seoTitle: 'Boyal trung cấp 2: mấy tập, đã có phiên bản 3 chưa?',
    description: 'Boyal trung cấp 2 có 2 tập, dành cho người xong Trung cấp 1. Xem số bài, đã có phiên bản 3 chưa, tương đương HSK mấy và nên học luôn hay chờ bản mới.',
    focusKeyword: 'Boyal trung cấp 2', coverAlt: 'Giới thiệu sách Boyal trung cấp 2 tập 1 và tập 2', content: tc2,
    art: { badge: 'Giới thiệu sách', title: ['Boyal', 'Trung cấp 2'], sub: '2 tập · Có bản 3.0 chưa?', hanzi: '高' }
  },
  {
    slug: P.hsk, cover: 'boya-tuong-duong-hsk-may.jpg', category: SERIES, order: 5,
    title: 'Boyal tương đương HSK mấy? Bảng đối chiếu từng cuốn theo HSK cũ và mới',
    seoTitle: 'Boyal tương đương HSK mấy? Bảng đối chiếu từng cuốn',
    description: 'Boyal tương đương HSK mấy? Bảng đối chiếu Sơ cấp 1, Sơ cấp 2, Trung cấp 1, Trung cấp 2 với HSK cũ và HSK 3.0 theo số từ, kèm gợi ý nên thi cấp nào.',
    focusKeyword: 'Boyal tương đương HSK mấy', coverAlt: 'Bảng đối chiếu giáo trình Boyal và các cấp HSK', content: hsk,
    art: { badge: 'Giáo trình Boyal', title: ['Boyal tương đương', 'HSK mấy?'], sub: 'Đối chiếu HSK cũ và HSK 3.0', hanzi: '级' }
  },
  {
    slug: P.vs, cover: 'nen-hoc-boya-hay-hsk.jpg', category: SERIES, order: 6,
    title: 'Nên học Boyal hay HSK, hay Giáo trình Hán ngữ? So sánh 3 bộ sách',
    seoTitle: 'Nên học Boyal hay HSK? So sánh 3 bộ giáo trình',
    description: 'Nên học Boyal hay HSK, hay Giáo trình Hán ngữ 6 quyển? Bảng so sánh mục tiêu, số bài, điểm mạnh, điểm yếu và gợi ý chọn sách theo từng trường hợp.',
    focusKeyword: 'nên học Boyal hay HSK', coverAlt: 'So sánh giáo trình Boyal, Giáo trình chuẩn HSK và Giáo trình Hán ngữ', content: vs,
    art: { badge: 'Giáo trình Boyal', title: ['Nên học Boyal', 'hay HSK?'], sub: 'So sánh 3 bộ giáo trình', hanzi: '选' }
  }
];

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Giới thiệu từng cuốn trong bộ Giáo trình Hán ngữ Boyal, đối chiếu với HSK và so sánh với các bộ sách khác.', numbered: false }]
};
