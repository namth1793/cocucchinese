/** 3 bài 27/12/2026 đi cùng bộ 20 đề mô phỏng HSK 3, HSK 4 trong phòng thi: tổng hợp đề HSK 3.0, đề HSK 3, đề HSK 4. */
const CATEGORY = 'Đề thi thử HSK';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const HSK4 = '/courses/3264f47a-634f-49c6-9f11-639250880bad';
const ROOM = (n) => `/phong-thi/cap/hsk-${n}`;
// Tài liệu "新版HSK（1-6级）考试结构与样题示例" của 汉考国际, bản đăng tại Viện Khổng Tử Heidelberg.
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';
const SOURCE = `Nguồn cấu trúc đề: <a href="${OFFICIAL}">tài liệu đề mẫu HSK 1-6 của đơn vị ra đề</a> (tiếng Trung, 12/2025), xem ngày 27/12/2026.`;
const links = (n, count) => `<ul>
${Array.from({ length: count }, (_, i) => `<li><a href="/phong-thi/hsk-${n}-de-${i + 1}">Đề thi HSK ${n} số ${i + 1}</a></li>`).join('\n')}
</ul>`;

const tongHop = `
<p><strong>Đề thi HSK 3.0</strong> để luyện ngay trên web: 10 đề HSK 3, 10 đề HSK 4 và 5 đề HSK 6, thêm 6 đề nói HSKK 6. Tất cả đang mở miễn phí, có file nghe, có đáp án, chấm điểm sau khi nộp. Bạn không phải tải file về rồi tự dò đáp án, cũng chưa cần tạo tài khoản để làm thử.</p>
<p><em>Đây là đề mô phỏng, soạn theo cấu trúc mới. Không phải đề thật của các kỳ thi đã diễn ra.</em></p>

<h2>Bộ đề thi HSK 3.0 theo từng cấp</h2>
${table(['Cấp', 'Số đề', 'Mỗi đề', 'Làm bài'], [
    ['HSK 3', '10', '70 câu', `<a href="${ROOM(3)}">Phòng thi HSK 3</a>`],
    ['HSK 4', '10', '70 câu', `<a href="${ROOM(4)}">Phòng thi HSK 4</a>`],
    ['HSK 6', '5', '82 câu', `<a href="${ROOM(6)}">Phòng thi HSK 6</a>`],
    ['HSKK 6 (nói)', '6', '5 câu', '<a href="/phong-thi/cap/hskk-6">Phòng thi HSKK 6</a>']
  ])}
<p>Đề HSK 5 theo chuẩn mới chúng tôi chưa có. Nếu bạn thi HSK 1, hãy làm trước các bài trong <a href="/courses/1c0dadfc-8949-4005-bdeb-ee3992117e84">mục đề thi HSK 1 (3.0)</a>. Đề HSK 3 và HSK 4 lấy từ Bộ đề mô phỏng 3.0 của Bắc Nhã Books, được phép đăng trên web này.</p>

<h2>Đề HSK 3.0 khác đề cũ thế nào?</h2>
${table(['Cấp', 'Đề cũ', 'Đề mới', 'Dạng đáng chú ý'], [
    ['HSK 3', '80 câu', '70 câu, khoảng 83 phút', 'Nhìn tranh đặt câu, bỏ nghe đúng/sai'],
    ['HSK 4', '100 câu', '70 câu, khoảng 85 phút', 'Chọn câu điền vào đoạn, viết từ 80 chữ'],
    ['HSK 6', '101 câu', '82 câu, khoảng 125 phút', 'Hai bài viết']
  ])}
<p>${SOURCE} Bảng đủ 6 cấp nằm ở bài <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a>.</p>
<p><strong>Cách nhận ra một đề cũ:</strong> đề HSK 3 ghi 80 câu, đề HSK 4 ghi 100 câu, hoặc phần viết bắt sắp xếp từ thành câu. Những đề đó vẫn dùng để ôn từ và ngữ pháp được, nhưng đừng dùng để đo điểm.</p>

<h2>Tự luyện trên web khác gì tải đề PDF?</h2>
${table(['Việc', 'Đề PDF', 'Phòng thi trên web'], [
    ['Tính giờ', 'Tự bấm giờ', 'Giờ riêng cho Nghe, Đọc, Viết'],
    ['Nghe', 'Tự mở file, dễ tua lại', 'Phát một lần như khi thi'],
    ['Chấm điểm', 'Tự dò đáp án', 'Có điểm từng phần ngay khi nộp'],
    ['Xem lại câu sai', 'Tìm lời nghe ở file khác', 'Lời nghe và pinyin nằm dưới từng câu']
  ])}
<ul>
<li><strong>Thi thử:</strong> hết giờ phần nào thì tự sang phần sau, không quay lại được. Làm vậy vài lần, bạn sẽ quen áp lực thời gian.</li>
<li><strong>Chữa bài:</strong> không tính giờ, nghe lại đúng đoạn của từng câu, chỉnh nhanh chậm, xem đáp án ngay.</li>
<li><strong>Trình chiếu:</strong> thầy cô mở đề lên màn hình để chữa cho cả lớp.</li>
<li>Dùng được trên máy tính, iPad và điện thoại, có nút tăng cỡ chữ.</li>
</ul>
<p><strong>Điểm web chưa làm thay bạn được:</strong> câu viết đoạn văn và đặt câu không tự ra điểm. Bạn so với bài mẫu và tiêu chí chấm, hoặc nhờ giáo viên xem. Muốn lưu điểm từng lần thi thì cần đăng nhập.</p>

<h2>Luyện đề HSK 3.0 thế nào cho có ích?</h2>
<ol>
<li><strong>Đề đầu tiên: thi thử nghiêm túc.</strong> Không tra từ, không dừng. Ghi lại phần thấp điểm nhất.</li>
<li><strong>Ngày hôm sau: mở lại bằng chế độ Chữa bài.</strong> Mỗi câu sai, ghi một dòng: sai vì không biết từ, nghe sót hay hết giờ.</li>
<li><strong>Học bù 3-5 ngày.</strong> Chỉ ôn đúng phần yếu, chưa làm đề mới.</li>
<li><strong>Làm đề tiếp theo</strong> và so điểm từng phần với lần trước.</li>
</ol>
<p>Một tuần một hoặc hai đề là đủ. Làm mười đề liền mà không chữa thì lỗi cũ vẫn còn nguyên.</p>

<h2>Câu hỏi hay gặp về đề thi HSK 3.0</h2>
<h3>Có đề thi HSK 3.0 bản PDF để tải không?</h3>
<p>Đề mẫu chính thức dạng PDF nằm ở link nguồn phía trên. Bộ đề của chúng tôi làm trực tiếp trên web, không có bản tải về.</p>
<h3>Bao nhiêu điểm thì đạt?</h3>
<p>HSK 3 và HSK 4 cần từ 180/300 điểm. Điểm trên web tính theo phần trăm câu đúng, để bạn theo dõi tiến bộ, không phải điểm quy đổi chính thức.</p>
<h3>Nên làm đề của cấp nào?</h3>
<p>Làm đề của cấp bạn định thi. Nếu phần đọc đúng chưa tới một nửa, hãy học thêm từ của cấp đó rồi quay lại.</p>

<h2>Cần người hướng dẫn thì học tiếng Trung online cùng HSK 360</h2>
<p>Làm đề cho bạn biết mình yếu ở đâu, còn sửa chỗ yếu thì cần bài học. Bạn có thể tự học theo bài tương tác trong <a href="/courses">các khóa học tiếng Trung online</a>, mở học thử được ngay. Muốn có giáo viên sửa phát âm và bài viết, hãy xem <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>. Chưa biết nên bắt đầu từ cấp nào? <a href="/#dang-ky">Để lại thông tin</a> hoặc nhắn Zalo 0971 782 882, nhớ kèm điểm đề bạn vừa làm để được tư vấn sát hơn.</p>
<p>Chọn đề để làm ngay: <a href="/bai-viet/de-thi-hsk-3">đề thi HSK 3</a>, <a href="/bai-viet/de-thi-hsk-4">đề thi HSK 4</a>, <a href="${ROOM(6)}">đề thi HSK 6</a>.</p>
`;

const de3 = `
<p><strong>Đề thi HSK 3</strong> theo chuẩn 3.0 có 70 câu: 30 câu nghe, 30 câu đọc, 10 câu viết, tổng khoảng 83 phút. Dưới đây là 10 đề mô phỏng có file nghe và đáp án. Bạn bấm vào là làm được luôn, nộp bài xong biết điểm từng phần. Chưa muốn làm cả đề thì thử 6 câu mẫu ở giữa bài trước.</p>

<h2>10 đề thi HSK 3 (3.0) có đáp án, làm online miễn phí</h2>
${links(3, 10)}
<p>Đề lấy từ Bộ đề mô phỏng HSK 3, phiên bản 3.0 của Bắc Nhã Books, được phép đăng trên web này. Đây là đề mô phỏng, không phải đề thật của kỳ thi đã qua.</p>

<h2>Cấu trúc đề thi HSK 3 mới nhất</h2>
${table(['Phần', 'Câu', 'Dạng bài'], [
    ['Nghe 1', '1-10', 'Nghe hội thoại, chọn tranh'],
    ['Nghe 2', '11-20', 'Nghe hội thoại, chọn A, B, C'],
    ['Nghe 3', '21-30', 'Nghe đoạn ngắn, chọn A, B, C'],
    ['Đọc 1', '31-40', 'Ghép hai câu đi với nhau'],
    ['Đọc 2', '41-50', 'Chọn từ điền chỗ trống'],
    ['Đọc 3', '51-60', 'Đọc đoạn văn, trả lời câu hỏi']
  ])}
<p>Phần viết có 5 câu nhìn pinyin viết chữ Hán (61-65) và 5 câu nhìn tranh, dùng từ cho sẵn để đặt câu (66-70). ${SOURCE}</p>
<p>Nhiều trang vẫn đăng đề HSK 3 loại 80 câu, 90 phút. Đó là đề cũ: có phần nghe đúng/sai và sắp xếp từ thành câu, hai dạng này đề mới không còn.</p>

<h2>Làm thử 6 câu trong đề số 1</h2>
<p><strong>A. Ghép câu.</strong> Chọn câu đi sau: A ${zh('因为那里的冬天很美，还可以滑雪。')} B ${zh('特别是发音和听力这两个部分。')}</p>
<ol>
<li>${zh('学习汉语时，我觉得有些部分比较难。')}</li>
<li>${zh('你为什么喜欢去北方旅游？')}</li>
</ol>
<p><strong>B. Điền từ.</strong> Chọn ${zh('总是')}, ${zh('清楚')} hoặc ${zh('习惯')}</p>
<ol start="3">
<li>${zh('这个汉字写得太草了，我看不（　　）它是什么意思。')}</li>
<li>${zh('我刚来北京的时候不（　　）这里的天气，现在好多了。')}</li>
</ol>
<p><strong>C. Đọc hiểu.</strong></p>
<ol start="5">
<li>${zh('我的手机昨天不小心掉水里了，现在不能开机。我打算今天下午去手机店修一下。')}<br>${zh('他的手机怎么了？')} A ${zh('丢了')} B ${zh('坏了')} C ${zh('借给别人了')}</li>
</ol>
<p><strong>D. Nhìn pinyin viết chữ.</strong></p>
<ol start="6">
<li>${zh('我昨天在书店（ mǎi ）了一本关于中国历史的书。')}</li>
</ol>
<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>B.</strong> ${zh('有些部分')} (một số phần) được nói rõ thêm bằng ${zh('特别是')} (đặc biệt là).</li>
<li><strong>A.</strong> Câu hỏi ${zh('为什么')} (tại sao) đi với câu trả lời ${zh('因为')} (bởi vì).</li>
<li><strong>${zh('清楚')}</strong> (qīngchu, rõ). ${zh('看不清楚')} là nhìn không rõ, vì chữ viết quá ngoáy.</li>
<li><strong>${zh('习惯')}</strong> (xíguàn, quen). Lúc mới đến Bắc Kinh chưa quen thời tiết.</li>
<li><strong>B.</strong> Máy rơi xuống nước, không mở được, tức là hỏng. Đừng chọn A: ${zh('丢')} là làm mất.</li>
<li><strong>${zh('买')}</strong> (mua). Có ${zh('书店')} (hiệu sách) và ${zh('书')}, nên không phải ${zh('卖')} (mài, bán).</li>
</ol>

<h2>Tự luyện đề thi HSK 3 trên web có gì tiện?</h2>
<ul>
<li><strong>Giống lúc thi:</strong> Nghe 26 phút, Đọc 30 phút, Viết 20 phút, hết giờ tự sang phần sau. Bài nghe chỉ phát một lần.</li>
<li><strong>Có điểm ngay:</strong> nộp bài là thấy số câu đúng của từng phần. Riêng 5 câu đặt câu có bài mẫu và tiêu chí để bạn tự so, hoặc nhờ giáo viên chấm.</li>
<li><strong>Xem lại kỹ:</strong> dưới mỗi câu nghe có lời thoại kèm pinyin, bạn đọc lại để biết mình nghe sót từ nào.</li>
<li><strong>Chữa bài không tính giờ:</strong> nghe lại riêng từng câu, chỉnh tốc độ, xem đáp án ngay.</li>
<li>Miễn phí, làm trên điện thoại được, không cần tài khoản. Đăng nhập khi bạn muốn lưu điểm.</li>
</ul>
<p>Đề không kèm bản dịch tiếng Việt của từng câu. Gặp câu khó, bạn đọc pinyin, tra từ rồi mới xem đáp án, cách này nhớ lâu hơn.</p>

<h2>Lịch luyện 10 đề trong 5 tuần</h2>
${table(['Tuần', 'Làm đề', 'Tập trung'], [
    ['1', '1, 2', 'Quen dạng bài, chưa lo điểm'],
    ['2', '3, 4', 'Nghe: đọc đáp án trước khi nghe'],
    ['3', '5, 6', 'Đọc: 30 câu trong 30 phút'],
    ['4', '7, 8', 'Viết: chữ hay quên, câu theo tranh'],
    ['5', '9, 10', 'Thi thử trọn đề, soát lỗi cũ']
  ])}
<p>Cách làm từng phần: <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3</a>, <a href="/bai-viet/luyen-nghe-hsk-3">luyện nghe HSK 3</a>, <a href="/bai-viet/doc-hieu-hsk-3">đọc hiểu HSK 3</a>.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Đề thi HSK 3 bao nhiêu điểm thì đậu?</h3>
<p>Từ 180/300 điểm. Khi luyện, bạn nên đạt khoảng 70% số câu đúng ở cả ba phần rồi hãy đăng ký, để có khoảng an toàn. Mức 70% là gợi ý của chúng tôi.</p>
<h3>HSK 3 có phải thi nói không?</h3>
<p>Ở bản 3.0, từ HSK 3 trở lên có bài nói cùng cấp. Bộ đề này chỉ có nghe, đọc, viết. Phần nói xem ở bài <a href="/bai-viet/thi-noi-hsk-3">thi nói HSK 3</a>.</p>

<h2>Học khóa HSK 3 online để lấp chỗ hổng</h2>
<p>Làm đề mà sai vì thiếu từ hoặc chưa rõ ngữ pháp, bạn vào <a href="${HSK3}">khóa HSK 3 online</a>: bài học tương tác, có từ vựng, ngữ pháp, bài khóa và bài tập biết điểm ngay, học thử trước rồi mới quyết định. Thích có người sửa bài viết và phát âm thì chọn <a href="/gia-su-tieng-trung">gia sư 1 kèm 1</a>. Cần hỏi thêm, bạn <a href="/#dang-ky">để lại số điện thoại</a> hoặc nhắn Zalo 0971 782 882.</p>
<p>Đã qua HSK 3? Sang <a href="/bai-viet/de-thi-hsk-4">đề thi HSK 4</a> hoặc xem <a href="/bai-viet/de-thi-hsk-3-0">tổng hợp đề thi HSK 3.0</a> các cấp.</p>
`;

const de4 = `
<p><strong>Đề thi HSK 4</strong> bản mới (HSK 3.0) chỉ còn 70 câu trong khoảng 85 phút, nhưng phần viết khó hơn: bạn phải viết một đoạn từ 80 chữ. Bài này có 10 đề mô phỏng đúng cấu trúc đó, kèm file nghe, đáp án và bài viết mẫu, làm trực tiếp trên web, miễn phí.</p>

<h2>10 đề thi HSK 4 (3.0) có đáp án và file nghe</h2>
${links(4, 10)}
<p>Đề lấy từ Bộ đề mô phỏng HSK 4, phiên bản 3.0 của Bắc Nhã Books, được phép đăng trên web này. Đây là đề mô phỏng, không phải đề thật của kỳ thi đã qua.</p>

<h2>Cấu trúc đề thi HSK 4 mới: nghe 32, đọc 32, viết 6</h2>
${table(['Phần', 'Trong bộ đề này', 'Bạn làm gì'], [
    ['Nghe 1', '14 câu', 'Nghe hội thoại, chọn A, B, C, D'],
    ['Nghe 2', '18 câu', 'Hội thoại dài và đoạn văn'],
    ['Đọc 1', '10 câu', 'Chọn từ điền chỗ trống'],
    ['Đọc 2', '16 câu', 'Đọc đoạn văn, trả lời câu hỏi'],
    ['Đọc 3', '6 câu', 'Chọn câu điền vào đoạn văn'],
    ['Viết', '6 câu', '5 câu theo tranh, 1 đoạn từ 80 chữ']
  ])}
<p>${SOURCE} Trong đề mẫu chính thức, phần đọc chia 10, 15 và 7 câu, lệch một câu so với bộ đề này. Tổng số câu và dạng bài thì giống nhau.</p>
<p>Đề cũ có 100 câu và bài sắp xếp từ thành câu. Nếu tài liệu của bạn ghi 100 câu, hãy dùng để ôn từ, đừng dùng để đo điểm.</p>

<h2>Làm thử 5 câu trong đề HSK 4 số 1</h2>
<p><strong>A. Điền từ.</strong> Chọn ${zh('坚持')}, ${zh('节约')}, ${zh('大概')} hoặc ${zh('收获')}</p>
<ol>
<li>${zh('在环保意识日益增强的今天，我们更应该（　　）资源，减少浪费。')}</li>
<li>${zh('虽然遇到了很多困难，但他依然（　　）自己的梦想，最终取得了成功。')}</li>
<li>${zh('关于这次市场调查，你最大的（　　）是什么？')}</li>
</ol>
<p><strong>B. Đọc hiểu.</strong></p>
<ol start="4">
<li>${zh('现在越来越多人选择坐地铁出行，因为它既准时又环保，还不受交通拥堵影响。')}<br>${zh('坐地铁的好处不包括：')} A ${zh('非常准时')} B ${zh('价格便宜')} C ${zh('保护环境')} D ${zh('避免堵车')}</li>
</ol>
<p><strong>C. Nhìn tranh đặt câu.</strong></p>
<ol start="5">
<li>Tranh: một người đang in tài liệu. Từ cho sẵn: ${zh('打印')} (dǎyìn).</li>
</ol>
<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>${zh('节约')}</strong> (jiéyuē, tiết kiệm). Đi với ${zh('资源')} (tài nguyên), vế sau là "giảm lãng phí".</li>
<li><strong>${zh('坚持')}</strong> (jiānchí, kiên trì). Khung ${zh('虽然……但……')} cho biết anh ấy không bỏ cuộc.</li>
<li><strong>${zh('收获')}</strong> (shōuhuò, điều thu được). Sau ${zh('最大的')} phải là danh từ.</li>
<li><strong>B.</strong> Đoạn văn không nhắc tới giá vé. Chữ cần để ý trong câu hỏi là ${zh('不包括')} (không bao gồm).</li>
<li>Câu tham khảo: ${zh('我把报告打印出来了，准备下午交给经理。')} (Tôi đã in báo cáo ra, định chiều nộp cho quản lý.)</li>
</ol>

<h2>Phần viết 80 chữ: khung 4 câu dễ nhớ</h2>
<p>Ví dụ đề số 1: giới thiệu một cuốn sách hay bạn đọc gần đây.</p>
<ol>
<li><strong>Nói thẳng vào đề:</strong> ${zh('我最近读了一本很好看的书。')}</li>
<li><strong>Kể nội dung chính:</strong> ${zh('这本书讲的是一个普通人的一生。')}</li>
<li><strong>Điều bạn rút ra:</strong> ${zh('它让我明白了，只要坚持下去，就会有希望。')}</li>
<li><strong>Kết luận:</strong> ${zh('我觉得这是一本值得推荐的好书。')}</li>
</ol>
<p>Bốn câu này được gần 60 chữ. Thêm một ví dụ và một lý do là vượt mốc 80. Trong phòng thi, ô viết tự đếm số chữ Hán nên bạn biết còn thiếu bao nhiêu.</p>

<h2>Vì sao nên luyện đề HSK 4 online?</h2>
<ul>
<li><strong>Tập đúng nhịp thi:</strong> Nghe 22 phút, Đọc 30 phút, Viết 25 phút, mỗi phần một đồng hồ, xong phần nào là khóa phần đó.</li>
<li><strong>Nghe một lần:</strong> không tua lại, nên biết chính xác mình nghe được đến đâu.</li>
<li><strong>Biết ngay chỗ yếu:</strong> nộp bài là có số câu đúng của từng phần nghe, đọc.</li>
<li><strong>Chữa bài kỹ:</strong> mở lời nghe kèm pinyin, nghe lại riêng câu sai, xem bài viết mẫu và tiêu chí.</li>
<li><strong>Dùng cho lớp học:</strong> thầy cô bật chế độ trình chiếu để chữa trên màn hình.</li>
</ul>
<p>Phần viết không tự chấm. Bạn so với bài mẫu theo tiêu chí, hoặc gửi giáo viên. Muốn lưu điểm thì đăng nhập, còn làm thử thì không cần.</p>

<h2>Câu hỏi hay gặp về đề thi HSK 4</h2>
<h3>HSK 4 cần bao nhiêu từ vựng?</h3>
<p>Chuẩn mới là 2.000 từ, trước đây là 1.200. Nếu bạn vừa xong sách cũ, hãy bổ sung từ trước khi làm đề.</p>
<h3>Bao nhiêu điểm thì đạt?</h3>
<p>Từ 180/300 điểm. Điểm trên web là phần trăm câu đúng, dùng để theo dõi tiến bộ, không phải điểm quy đổi chính thức.</p>
<h3>Có nên nhảy từ HSK 3 lên làm đề HSK 4 luôn?</h3>
<p>Bạn làm một đề để biết khoảng cách. Đúng dưới nửa phần đọc thì quay lại học từ, và luyện thêm <a href="/bai-viet/de-thi-hsk-3">đề thi HSK 3</a>.</p>

<h2>Khóa học HSK 4 online và gia sư chữa bài viết</h2>
<p>Bạn học từ mới, ngữ pháp và bài khóa theo từng bài trong <a href="${HSK4}">khóa HSK 4 online</a>, tên bài theo giáo trình 3.0, mở học thử được ngay. Phần khó tự học nhất là viết đoạn 80 chữ, vì cần người chỉ ra lỗi. Khi đó <a href="/gia-su-tieng-trung">học 1 kèm 1 với gia sư tiếng Trung</a> hợp hơn. Muốn được tư vấn, bạn <a href="/#dang-ky">để lại thông tin</a> hoặc nhắn Zalo 0971 782 882.</p>
<p>Xem thêm: <a href="/bai-viet/de-thi-hsk-3-0">tổng hợp đề thi HSK 3.0</a>, <a href="/bai-viet/giao-trinh-hsk-4">giáo trình HSK 4 mới</a>.</p>
`;

const posts = [
  {
    slug: 'de-thi-hsk-4', cover: 'de-thi-hsk-4.jpg', category: CATEGORY,
    title: 'Đề thi HSK 4 (3.0) mới: 10 đề có đáp án, file nghe, làm online',
    seoTitle: 'Đề thi HSK 4 (3.0) mới: 10 đề có đáp án, file nghe',
    description: 'Đề thi HSK 4 theo cấu trúc 3.0: 10 đề mô phỏng 70 câu có file nghe, đáp án, bài viết mẫu. Làm online miễn phí, tính giờ như thật, có điểm ngay.',
    content: de4,
    art: { badge: 'Đề mô phỏng HSK 3.0', title: ['Đề thi HSK 4', '10 đề có đáp án'], sub: '70 câu · có file nghe · chấm điểm', hanzi: '四' }
  },
  {
    slug: 'de-thi-hsk-3', cover: 'de-thi-hsk-3.jpg', category: CATEGORY,
    title: 'Đề thi HSK 3 (3.0) mới: 10 đề có đáp án, file nghe, làm online',
    seoTitle: 'Đề thi HSK 3 (3.0) mới: 10 đề có đáp án, file nghe',
    description: 'Đề thi HSK 3 theo cấu trúc mới 70 câu: 10 đề mô phỏng có file nghe và đáp án, làm online miễn phí, 6 câu làm thử có giải thích, lịch luyện 5 tuần.',
    content: de3,
    art: { badge: 'Đề mô phỏng HSK 3.0', title: ['Đề thi HSK 3', '10 đề có đáp án'], sub: '70 câu · có file nghe · chấm điểm', hanzi: '三' }
  },
  {
    slug: 'de-thi-hsk-3-0', cover: 'de-thi-hsk-3-0.jpg', category: CATEGORY,
    title: 'Đề thi HSK 3.0: tổng hợp bộ đề mô phỏng HSK 3, 4, 6 có đáp án',
    seoTitle: 'Đề thi HSK 3.0: bộ đề mô phỏng HSK 3, 4, 6 có đáp án',
    description: 'Tổng hợp đề thi HSK 3.0 mô phỏng: 10 đề HSK 3, 10 đề HSK 4, 5 đề HSK 6 có file nghe, đáp án. Làm online miễn phí, tính giờ như thi thật.',
    content: tongHop,
    art: { badge: 'Tổng hợp đề mô phỏng', title: ['Đề thi HSK 3.0', 'HSK 3, 4, 6'], sub: '25 đề · có đáp án · làm online', hanzi: '试' }
  }
];
module.exports = { posts, categories: [] };
