/** 3 bài ngày 25/12/2026: đăng ký thi HSK 2027, thi nói HSK 3, phân biệt 的 得 地. */
const NEWS = 'Lịch thi & tin tức HSK';
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const HSK1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const HSK2 = '/courses/83c30f07-48da-45c3-aa37-530296b32d44';
const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';

const dangKy = `
<p>Muốn <strong>đăng ký thi HSK</strong> năm 2027, việc đầu tiên là canh đúng hạn: đợt đầu tiên (thi ngày 9/1) nhận thi máy đến hết <strong>30/12/2026</strong>, còn thi giấy đã đóng từ 13/12. Bài này hướng dẫn từng bước đăng ký, mức lệ phí tham khảo, danh sách điểm thi và những lỗi khiến hồ sơ bị trả lại.</p>

<h2>Đăng ký thi HSK 2027: hạn chót của 4 đợt đầu năm</h2>
${table(['Ngày thi', 'Hạn thi giấy', 'Hạn thi máy'], [
    ['9/1/2027', '13/12/2026', '30/12/2026'],
    ['14/3/2027', '15/2/2027', '4/3/2027'],
    ['10/4/2027', '14/3/2027', '31/3/2027'],
    ['16/5/2027', '19/4/2027', '6/5/2027']
  ])}
<p>Đây là hạn chung, tính theo giờ Bắc Kinh, nhanh hơn Việt Nam 1 tiếng. <strong>Điểm thi có thể khoá sổ sớm hơn nhiều ngày</strong>, nên đừng đợi đến hôm cuối. Đủ 11 đợt thi trong năm nằm ở bài <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK, HSKK 2027</a>.</p>
<p>Đợt 14/3 rơi vào sau Tết. Nếu định thi giấy, hạn 15/2 chỉ cách mùng 1 Tết hơn một tuần, bạn nên chuẩn bị ảnh và giấy tờ từ trước Tết.</p>

<h2>Cần chuẩn bị gì trước khi đăng ký?</h2>
<ul>
<li><strong>CCCD hoặc hộ chiếu</strong> còn hạn, đúng loại bạn sẽ mang đi thi.</li>
<li><strong>Ảnh thẻ</strong> nền trắng, tỷ lệ 3:4, chụp trong 6 tháng gần đây, file .jpg.</li>
<li><strong>Email riêng</strong> bạn thường mở, vì kết quả và thông báo gửi về đó. Mỗi email chỉ tạo được một tài khoản.</li>
<li><strong>Cấp thi.</strong> Chưa chắc nên thi cấp nào thì xem <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a> và làm thử một đề trước.</li>
</ul>

<h2>Các bước đăng ký thi HSK trên chinesetest.cn</h2>
<ol>
<li>Vào <a href="https://www.chinesetest.cn">chinesetest.cn</a>, đổi ngôn ngữ, bấm <strong>Log In</strong> rồi <strong>Register Now</strong> để tạo tài khoản.</li>
<li>Đăng nhập, bấm <strong>Book A Test</strong>, chọn kỳ thi và cấp độ.</li>
<li>Chọn hình thức thi giấy hoặc thi máy, ngày thi và điểm thi.</li>
<li>Điền họ tên bằng <strong>chữ in hoa không dấu</strong>, đúng thứ tự như trên giấy tờ. Ví dụ: NGUYEN THI MAI.</li>
<li>Tải ảnh thẻ lên, kiểm tra lại toàn bộ thông tin rồi bấm <strong>Submit</strong>.</li>
<li>Chờ thông báo của điểm thi rồi mới chuyển lệ phí theo hướng dẫn.</li>
<li>Khoảng 5-7 ngày trước ngày thi, vào <strong>Test Records</strong> in phiếu dự thi (Admission Ticket) và mang bản giấy đi thi.</li>
</ol>
<p>Lưu ý: một số trường không nhận đăng ký qua trang chung mà dùng <strong>form hoặc trang web riêng</strong>. Vì vậy, việc đầu tiên nên làm là mở trang của điểm thi bạn chọn và đọc thông báo mới nhất.</p>

<h2>Thi HSK ở đâu tại Việt Nam?</h2>
${table(['Khu vực', 'Điểm thi', 'Đăng ký ở đâu'], [
    ['Hà Nội', 'Viện Khổng Tử, ĐH Hà Nội', 'Form trên fanpage của viện'],
    ['Hà Nội', 'ĐH Ngoại ngữ, ĐHQGHN', 'chinesetest.cn'],
    ['Hà Nội', 'ĐH Sư phạm Hà Nội', 'ttdbcl.hnue.edu.vn'],
    ['Thái Nguyên', 'ĐH Thái Nguyên', 'hsk.tnu.edu.vn'],
    ['Đà Nẵng', 'ĐH Duy Tân', 'hskdanang.com.vn'],
    ['Huế', 'ĐH Ngoại ngữ Huế', 'Form theo từng đợt'],
    ['TP.HCM', 'ĐH Sư phạm TP.HCM', 'hsk.hcmue.edu.vn']
  ])}
<p>Danh sách này chưa đủ mọi điểm thi, và không phải đợt nào điểm nào cũng mở. Người Việt ở nước ngoài đăng ký trên cùng trang chinesetest.cn, chỉ cần chọn quốc gia mình đang sống rồi chọn điểm thi gần nhất.</p>

<h2>Lệ phí thi HSK bao nhiêu?</h2>
${table(['Cấp', 'Mức tham khảo năm 2026'], [
    ['HSK 1', 'Khoảng 530.000đ'],
    ['HSK 2', 'Khoảng 670.000đ'],
    ['HSK 3 kèm thi nói', '1.330.000 - 1.350.000đ'],
    ['HSK 4 kèm thi nói', '1.600.000 - 1.620.000đ'],
    ['HSK 5 kèm thi nói', 'Khoảng 1.900.000đ'],
    ['HSK 6 kèm thi nói', '2.150.000 - 2.160.000đ']
  ])}
<p>Đây là mức của năm 2026. Lệ phí 2027 do từng điểm thi thông báo, bạn hãy lấy con số trong thông báo của điểm thi làm chuẩn. Chỉ chuyển tiền vào tài khoản ghi trên trang chính thức của trường, không chuyển cho người lạ nhận "đăng ký hộ".</p>

<h2>6 lỗi hay gặp khi đăng ký thi HSK</h2>
<ol>
<li><strong>Gõ họ tên có dấu</strong> hoặc đảo họ và tên. Tên trên chứng chỉ sẽ sai theo.</li>
<li><strong>Số giấy tờ khác với bản mang đi thi.</strong> Đăng ký bằng hộ chiếu mà mang CCCD thì có thể không được vào phòng.</li>
<li><strong>Ảnh selfie, ảnh nền màu.</strong> Nên chụp ở tiệm và xin file gốc.</li>
<li><strong>Chọn nhầm thi giấy và thi máy.</strong> Thi máy phải gõ pinyin, thi giấy phải viết tay.</li>
<li><strong>Quên phần thi nói.</strong> Thi HSK 3 đến HSK 6, bạn cần hỏi điểm thi về bài nói đi kèm. Xem <a href="/bai-viet/thi-noi-hsk-3">bài thi nói HSK 3 gồm những gì</a>.</li>
<li><strong>Đã điền form nhưng quên nộp lệ phí đúng hạn.</strong> Có nơi yêu cầu nộp ngay trong ngày hoặc trong 24 giờ.</li>
</ol>

<h2>Kiểm tra nhanh trước khi bấm Submit</h2>
<ul>
<li>Họ tên in hoa, không dấu, khớp giấy tờ?</li>
<li>Ngày sinh và số giấy tờ đúng từng số?</li>
<li>Đúng cấp, đúng ngày, đúng hình thức thi?</li>
<li>Đúng điểm thi, và bạn đi lại được hôm đó?</li>
</ul>
<p>Thường sau khi đóng phí bạn không tự sửa được nữa, nên hai phút kiểm tra này rất đáng.</p>

<blockquote>Thông tin tổng hợp ngày 25/12/2026. Lịch, lệ phí và cách đăng ký có thể thay đổi theo từng đợt, bạn hãy kiểm tra lại trên trang của điểm thi trước khi nộp tiền.</blockquote>

<h2>Đăng ký xong thì ôn gì?</h2>
<p>Hãy làm một đề trong <a href="/phong-thi">phòng thi ảo của HSK 360</a> để biết mình yếu phần nào, rồi ôn theo khoá <a href="${HSK1}">HSK 1</a>, <a href="${HSK2}">HSK 2</a> hoặc <a href="${HSK3}">HSK 3</a>. Nếu còn ít thời gian và cần người kèm riêng, bạn có thể tìm <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>.</p>
`;

const noiHsk3 = `
<p>Bài <strong>thi nói HSK 3</strong> theo chuẩn HSK 3.0 có 15 câu, làm trong khoảng 15 phút, tính cả 6 phút chuẩn bị. Nhiều bạn đọc hiểu tốt nhưng vào phòng thi lại im lặng vì không biết nói gì cho đủ thời gian. Bài này có cách làm từng phần, câu luyện tập và bài nói mẫu để bạn tập theo ngay.</p>

<h2>Bài thi nói HSK 3 gồm những gì?</h2>
${table(['Phần', 'Số câu', 'Bạn phải làm gì', 'Thời gian nói'], [
    ['1', '8', 'Nghe một câu, nhắc lại đúng câu đó', 'Khoảng 10 giây/câu'],
    ['2', '5', 'Nhìn tranh, nói 1-2 câu', 'Khoảng 15 giây/câu'],
    ['3', '2', 'Trả lời câu hỏi thành đoạn', 'Khoảng 1,5 phút/câu']
  ])}
<p>Bài nói tính thang 100 điểm, từ 60 điểm là đạt. Đề HSKK Sơ cấp cũ có 27 câu, nên nếu bạn đang luyện sách HSKK cũ thì vẫn dùng được phần nghe nhắc lại, nhưng cần tập thêm phần nói theo tranh.</p>

<h2>Phần 1: nghe và nhắc lại</h2>
<p>Bạn chỉ được nghe một lần. Đừng cố nhớ từng chữ, hãy nhớ theo cụm: <strong>ai, khi nào, ở đâu, làm gì</strong>.</p>
<p>Nhờ người khác đọc, hoặc tự ghi âm rồi nghe và nhắc lại 8 câu sau:</p>
<ol>
<li>${zh('我每天七点起床。')} Wǒ měi tiān qī diǎn qǐchuáng. (Mỗi ngày tôi dậy lúc 7 giờ.)</li>
<li>${zh('他的房间很干净。')} Tā de fángjiān hěn gānjìng. (Phòng của anh ấy rất sạch.)</li>
<li>${zh('我们坐地铁去吧。')} Wǒmen zuò dìtiě qù ba. (Mình đi tàu điện ngầm nhé.)</li>
<li>${zh('昨天的考试不太难。')} Zuótiān de kǎoshì bú tài nán. (Bài thi hôm qua không khó lắm.)</li>
<li>${zh('请帮我开一下门。')} Qǐng bāng wǒ kāi yíxià mén. (Làm ơn mở cửa giúp tôi.)</li>
<li>${zh('他比我大三岁。')} Tā bǐ wǒ dà sān suì. (Anh ấy hơn tôi 3 tuổi.)</li>
<li>${zh('因为下雨，我没去跑步。')} Yīnwèi xià yǔ, wǒ méi qù pǎobù. (Vì trời mưa nên tôi không đi chạy.)</li>
<li>${zh('你什么时候回来？')} Nǐ shénme shíhou huílái? (Khi nào bạn về?)</li>
</ol>
<p><strong>Quên một từ thì sao?</strong> Cứ nói tiếp phần còn nhớ, đừng dừng lại giữa câu. Nói được phần lớn câu vẫn tốt hơn im lặng.</p>

<h2>Phần 2: nói theo tranh trong 15 giây</h2>
<p>Dùng một công thức cho mọi bức tranh: <strong>ai + đang làm gì + một câu cảm nghĩ</strong>.</p>
<ul>
<li><strong>Tranh một bạn đang đọc sách:</strong> ${zh('她正在看书。我觉得她很喜欢学习。')} Tā zhèngzài kàn shū. Wǒ juéde tā hěn xǐhuan xuéxí. (Cô ấy đang đọc sách. Tôi nghĩ cô ấy rất thích học.)</li>
<li><strong>Tranh người bị ốm:</strong> ${zh('他生病了，身体不舒服。他应该去医院。')} Tā shēngbìng le, shēntǐ bù shūfu. Tā yīnggāi qù yīyuàn. (Anh ấy bị ốm, trong người khó chịu. Anh ấy nên đi bệnh viện.)</li>
<li><strong>Tranh gia đình ăn cơm:</strong> ${zh('他们一家人在一起吃饭，大家都很高兴。')} Tāmen yì jiā rén zài yìqǐ chīfàn, dàjiā dōu hěn gāoxìng. (Cả nhà họ đang ăn cơm cùng nhau, mọi người đều rất vui.)</li>
</ul>
<p>Không biết tên đồ vật trong tranh? Nói về <strong>người và cảm xúc</strong>, bạn vẫn có câu hoàn chỉnh.</p>

<h2>Phần 3: trả lời câu hỏi trong 1,5 phút</h2>
<p>Đây là phần làm nhiều bạn mất điểm nhất. Hãy dùng 3 phút chuẩn bị để viết ra 4 ý: <strong>trả lời thẳng, lý do, ví dụ, cảm nghĩ</strong>. Chỉ ghi từ khoá, đừng viết cả câu.</p>
<h3>Bài mẫu: ${zh('你周末一般做什么？')} (Cuối tuần bạn thường làm gì?)</h3>
<blockquote>${zh('我周末一般在家休息。星期六早上，我起床比较晚，九点才吃早饭。吃完饭以后，我帮妈妈打扫房间、洗衣服。下午我常常跟朋友一起去公园跑步，有时候也去咖啡店学习汉语。我最喜欢星期六晚上，因为全家人一起吃饭，一边吃一边聊天。星期天我一般不出门，在家看书、看电影，准备下个星期的工作。虽然周末时间很短，但是我觉得很快乐。')}</blockquote>
<p><strong>Dịch:</strong> Cuối tuần tôi thường nghỉ ở nhà. Sáng thứ Bảy tôi dậy khá muộn, 9 giờ mới ăn sáng. Ăn xong tôi giúp mẹ dọn phòng, giặt quần áo. Buổi chiều tôi hay cùng bạn ra công viên chạy bộ, có lúc thì đến quán cà phê học tiếng Trung. Tôi thích nhất tối thứ Bảy, vì cả nhà ăn cơm cùng nhau, vừa ăn vừa trò chuyện. Chủ nhật tôi thường không ra ngoài, ở nhà đọc sách, xem phim, chuẩn bị công việc cho tuần sau. Tuy cuối tuần rất ngắn nhưng tôi thấy rất vui.</p>
<p>Bạn có thể giữ khung này và thay chi tiết của mình. Nói chậm, rõ thì đoạn trên vừa khoảng 1 phút rưỡi.</p>
<h3>5 câu nối giúp bạn nói dài hơn</h3>
<ul>
<li>${zh('我觉得')}... wǒ juéde (tôi thấy là...)</li>
<li>${zh('因为')}...${zh('所以')}... yīnwèi... suǒyǐ... (vì... nên...)</li>
<li>${zh('虽然')}...${zh('但是')}... suīrán... dànshì... (tuy... nhưng...)</li>
<li>${zh('有时候')}... yǒu shíhou (có lúc...)</li>
<li>${zh('一边')}...${zh('一边')}... yìbiān... yìbiān... (vừa... vừa...)</li>
</ul>

<h2>Tự luyện: 4 câu hỏi hay gặp</h2>
<p>Bấm giờ 3 phút chuẩn bị, 1,5 phút nói, và ghi âm lại:</p>
<ol>
<li>${zh('你为什么学习汉语？')} (Vì sao bạn học tiếng Trung?)</li>
<li>${zh('请介绍一下你的家人。')} (Hãy giới thiệu gia đình bạn.)</li>
<li>${zh('你最喜欢吃什么？为什么？')} (Bạn thích ăn gì nhất? Vì sao?)</li>
<li>${zh('你喜欢什么运动？')} (Bạn thích môn thể thao nào?)</li>
</ol>
<p><strong>Gợi ý câu 1:</strong> ${zh('我学习汉语，因为我想去中国旅游。')} Wǒ xuéxí Hànyǔ, yīnwèi wǒ xiǎng qù Zhōngguó lǚyóu. (Tôi học tiếng Trung vì muốn đi du lịch Trung Quốc.) ${zh('我觉得汉字很难，但是很有意思。')} Wǒ juéde Hànzì hěn nán, dànshì hěn yǒu yìsi. (Tôi thấy chữ Hán khó nhưng rất thú vị.) Sau đó thêm một ví dụ về việc học của bạn.</p>

<h2>Lịch luyện 2 tuần trước ngày thi</h2>
<ol>
<li><strong>Ngày 1-4:</strong> mỗi ngày nhắc lại 10 câu ngắn, ghi âm rồi so với bản gốc.</li>
<li><strong>Ngày 5-8:</strong> mỗi ngày mô tả 5 bức ảnh bất kỳ trong điện thoại, mỗi ảnh 15 giây.</li>
<li><strong>Ngày 9-12:</strong> mỗi ngày nói một câu hỏi phần 3, nghe lại và sửa.</li>
<li><strong>Ngày 13-14:</strong> làm trọn 15 câu, bấm giờ như thi thật.</li>
</ol>

<blockquote>Cấu trúc và thời gian tổng hợp từ các bài phân tích đề HSK 3.0, ngày 25/12/2026. Bạn nên xem lại hướng dẫn của điểm thi trước ngày thi.</blockquote>

<h2>Cần người nghe và sửa phát âm?</h2>
<p>Tự ghi âm giúp bạn nói trôi hơn, nhưng lỗi thanh điệu thì rất khó tự nghe ra. Bạn có thể học <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>, học được cả online, để có người sửa từng câu. Nếu còn thiếu từ, hãy ôn <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">từ vựng HSK 2</a> và học tiếp <a href="${HSK3}">khoá HSK 3</a>. Khi sẵn sàng, xem <a href="/bai-viet/dang-ky-thi-hsk-2027">cách đăng ký thi HSK 2027</a>.</p>
`;

const baChuDe = `
<p><strong>Phân biệt 的 得 地</strong> khó vì cả ba đều đọc là "de", nghe không ra khác nhau. Khi nói thì không sao, nhưng khi viết hoặc làm bài điền chữ thì rất dễ mất điểm. Bạn chỉ cần nhìn <strong>từ đứng ngay sau chữ "de"</strong> là chọn được. Cuối bài có 10 câu bài tập kèm đáp án giải thích.</p>

<h2>Phân biệt 的 得 地 bằng một bảng</h2>
${table(['Chữ', 'Đứng ở đâu', 'Ví dụ', 'Nghĩa'], [
    [zh('的'), 'Trước danh từ', zh('我的书'), 'sách của tôi'],
    [zh('地'), 'Trước động từ', zh('慢慢地走'), 'đi một cách chậm rãi'],
    [zh('得'), 'Sau động từ', zh('走得很慢'), 'đi rất chậm']
  ])}
<p>Mẹo cho người Việt: ${zh('的')} thường dịch là "của" hoặc "mà", ${zh('地')} dịch là "một cách", ${zh('得')} dùng khi khen chê việc làm <strong>như thế nào</strong>.</p>

<p>Muốn vừa học vừa làm bài chấm điểm ngay, bạn mở <a href="/lessons/3fc05412-5620-459a-b123-210df45ab57f">bài ngữ pháp HSK 2 về 的 地 得</a> của HSK 360.</p>

<h2>Cách dùng 的: sau nó là danh từ</h2>
<ul>
<li>${zh('这是老师的手机。')} Zhè shì lǎoshī de shǒujī. (Đây là điện thoại của cô giáo.)</li>
<li>${zh('我喜欢红色的衣服。')} Wǒ xǐhuan hóngsè de yīfu. (Tôi thích quần áo màu đỏ.)</li>
<li>${zh('他买的水果很好吃。')} Tā mǎi de shuǐguǒ hěn hǎochī. (Hoa quả anh ấy mua rất ngon.)</li>
</ul>
<p>Với người thân, có thể bỏ ${zh('的')}: ${zh('我妈妈')} (mẹ tôi), ${zh('我朋友')} (bạn tôi).</p>

<h2>Cách dùng 地: sau nó là động từ</h2>
<ul>
<li>${zh('她高兴地说：“谢谢！”')} Tā gāoxìng de shuō: "Xièxie!" (Cô ấy vui vẻ nói: "Cảm ơn!")</li>
<li>${zh('我们要认真地学习。')} Wǒmen yào rènzhēn de xuéxí. (Chúng ta phải học tập nghiêm túc.)</li>
</ul>
<p>Các từ như ${zh('很')}, ${zh('都')}, ${zh('常常')} đứng trước động từ thì không cần ${zh('地')}: ${zh('我常常跑步')}, không nói ${zh('我常常地跑步')}.</p>

<h2>Cách dùng 得: đứng sau động từ</h2>
<ul>
<li>${zh('他跑得很快。')} Tā pǎo de hěn kuài. (Anh ấy chạy rất nhanh.)</li>
<li>${zh('你唱得真好听！')} Nǐ chàng de zhēn hǎotīng! (Bạn hát hay thật!)</li>
<li>${zh('他跑得不快。')} Tā pǎo de bú kuài. (Anh ấy chạy không nhanh.) Khi phủ định, ${zh('不')} đứng <strong>sau</strong> ${zh('得')}.</li>
</ul>
<h3>Lỗi người Việt hay mắc nhất với 得</h3>
<p>"Anh ấy nói tiếng Trung rất tốt" không phải là ${zh('他说汉语得很好')}. ${zh('得')} phải dính vào động từ, nên bạn có hai cách nói đúng:</p>
<ul>
<li>${zh('他汉语说得很好。')} Tā Hànyǔ shuō de hěn hǎo. (Đưa tiếng Trung lên trước động từ.)</li>
<li>${zh('他说汉语说得很好。')} Tā shuō Hànyǔ shuō de hěn hǎo. (Nhắc lại động từ.)</li>
</ul>

<h2>Cùng một ý, ba chữ "de"</h2>
<p>So ba câu này, bạn sẽ thấy rõ sự khác nhau:</p>
<ul>
<li>${zh('妈妈做的菜')}: món mẹ nấu. Sau "de" là danh từ ${zh('菜')}.</li>
<li>${zh('妈妈做得很好吃')}: mẹ nấu rất ngon. Sau "de" là lời khen.</li>
<li>${zh('妈妈高兴地做菜')}: mẹ vui vẻ nấu ăn. Sau "de" là động từ ${zh('做')}.</li>
</ul>

<h2>Bài tập phân biệt 的 得 地 (có đáp án)</h2>
<p>Điền ${zh('的')}, ${zh('得')} hoặc ${zh('地')}:</p>
<ol>
<li>${zh('这是我___书包。')} (Đây là cặp sách của tôi.)</li>
<li>${zh('她跑___很快。')} (Cô ấy chạy rất nhanh.)</li>
<li>${zh('他高兴___告诉我。')} (Anh ấy vui vẻ kể cho tôi.)</li>
<li>${zh('昨天买___衣服很好看。')} (Quần áo mua hôm qua rất đẹp.)</li>
<li>${zh('你汉语说___真好！')} (Bạn nói tiếng Trung giỏi thật!)</li>
<li>${zh('老师慢慢___走进来。')} (Cô giáo từ từ bước vào.)</li>
<li>${zh('奶奶做___饺子很好吃。')} (Sủi cảo bà làm rất ngon.)</li>
<li>${zh('奶奶做饺子做___很好吃。')} (Bà làm sủi cảo rất ngon.)</li>
<li>${zh('他睡___很晚。')} (Anh ấy ngủ rất muộn.)</li>
<li>${zh('这是谁___手机？')} (Đây là điện thoại của ai?)</li>
</ol>
<h3>Đáp án</h3>
<ul>
<li><strong>${zh('的')}:</strong> câu 1, 4, 7, 10. Ngay sau chỗ trống là danh từ (cặp, quần áo, sủi cảo, điện thoại).</li>
<li><strong>${zh('得')}:</strong> câu 2, 5, 8, 9. Trước chỗ trống là động từ, sau là lời nhận xét.</li>
<li><strong>${zh('地')}:</strong> câu 3, 6. Sau chỗ trống là động từ.</li>
</ul>
<p>Câu 7 và câu 8 là cặp dễ nhầm nhất. Nếu bạn làm đúng cả hai thì đã nắm được bài này.</p>

<p>Làm đúng hết rồi thì sang <a href="/lessons/3fc05412-5620-459a-b123-210df45ab57f">bài tập tương tác 的 地 得</a>: 8 dạng luyện tập và 15 câu dịch Việt - Trung. Các điểm ngữ pháp khác nằm trong thư mục <a href="/ngu-phap/hsk-2">ngữ pháp HSK 2</a>.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Người Trung Quốc có viết nhầm ba chữ này không?</h3>
<p>Có. Khi nhắn tin, nhiều người viết ${zh('的')} cho cả ba trường hợp. Nhưng khi đi thi hoặc viết bài, bạn cần viết đúng.</p>
<h3>Ba chữ này học ở cấp nào?</h3>
<p>Theo danh sách từ HSK 3.0, ${zh('的')} có trong <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">từ vựng HSK 1</a>, còn ${zh('得')} và ${zh('地')} có trong <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">từ vựng HSK 2</a>.</p>

<h2>Luyện thêm</h2>
<p>Bạn hãy làm tiếp bài tập tương tác chấm điểm ngay trong <a href="${HSK2}">khoá học HSK 2 của HSK 360</a>. Nếu cũng hay lẫn hai chữ "không", xem bài <a href="/bai-viet/phan-biet-bu-va-mei-trong-tieng-trung">phân biệt ${zh('不')} và ${zh('没')}</a>.</p>
`;

const posts = [
  {
    slug: 'dang-ky-thi-hsk-2027', cover: 'dang-ky-thi-hsk-2027.jpg', category: NEWS,
    title: 'Đăng ký thi HSK 2027 tại Việt Nam: các bước, lệ phí và điểm thi',
    seoTitle: 'Đăng ký thi HSK 2027: các bước, lệ phí, điểm thi',
    description: 'Hướng dẫn đăng ký thi HSK 2027 tại Việt Nam: hạn chót từng đợt, các bước trên chinesetest.cn, lệ phí tham khảo, điểm thi và lỗi cần tránh.',
    focusKeyword: 'đăng ký thi HSK', coverAlt: 'Hướng dẫn đăng ký thi HSK 2027 tại Việt Nam', content: dangKy,
    art: { badge: 'Kỳ thi HSK 3.0', title: ['Đăng ký thi', 'HSK 2027'], sub: 'Các bước · lệ phí · điểm thi', hanzi: '报' }
  },
  {
    slug: 'thi-noi-hsk-3', cover: 'thi-noi-hsk-3.jpg', category: TIPS,
    title: 'Thi nói HSK 3 theo chuẩn HSK 3.0: cách làm 3 phần và bài mẫu',
    seoTitle: 'Thi nói HSK 3 (HSK 3.0): cách làm 3 phần, bài mẫu',
    description: 'Bài thi nói HSK 3 theo chuẩn HSK 3.0 gồm 15 câu, 3 phần: cách làm từng phần, câu luyện nhắc lại, mẫu tả tranh, bài nói mẫu và lịch luyện 2 tuần.',
    focusKeyword: 'thi nói HSK 3', coverAlt: 'Cách làm bài thi nói HSK 3', content: noiHsk3,
    art: { badge: 'Luyện nói HSKK', title: ['Thi nói HSK 3', 'nói gì cho đủ?'], sub: '3 phần · bài mẫu · lịch luyện 2 tuần', hanzi: '说' }
  },
  {
    slug: 'phan-biet-de-trong-tieng-trung', cover: 'phan-biet-de.jpg', category: GRAMMAR,
    title: 'Phân biệt 的 得 地 trong tiếng Trung: mẹo nhớ và bài tập có đáp án',
    seoTitle: 'Phân biệt 的 得 地: mẹo nhớ, bài tập có đáp án',
    description: 'Phân biệt 的 得 地 trong tiếng Trung chỉ bằng cách nhìn từ đứng sau, có bảng so sánh, lỗi người Việt hay mắc và 10 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 的 得 地', coverAlt: 'Phân biệt 的 得 地 trong tiếng Trung', content: baChuDe,
    art: { badge: 'Ngữ pháp HSK 1-2', title: ['Phân biệt', '的 得 地'], sub: 'Mẹo nhớ · 10 câu bài tập có đáp án', hanzi: '的' }
  }
];

module.exports = { posts, categories: [] };
