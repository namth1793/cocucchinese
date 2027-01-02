/** Ngày 2/1/2027: seri Chinh phục HSK 4 ngày 1 (mẹo thi, luyện nghe, 帮 帮忙 帮助) + HSK 2 bài 1, 2. */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const HSK2CAT = 'Học HSK 2 theo từng bài';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const vocab = (rows) => table(['Chữ Hán', 'Pinyin', 'Nghĩa'], rows.map(([h, p, v]) => [zh(h), p, v]));
const dialogue = (rows) => rows.map(([who, h, p, v]) => `<p><strong>${who}:</strong> ${zh(h)}<br>${p}<br><em>${v}</em></p>`).join('\n');


const COURSE4 = '/courses/3264f47a-634f-49c6-9f11-639250880bad';
const COURSE2 = '/courses/83c30f07-48da-45c3-aa37-530296b32d44';
const LESSON1 = '/lessons/171d4a59-8811-49bd-a083-9baad7efd04a';
const LESSON2 = '/lessons/3ce89321-a83b-49bc-ac1f-c773e0916cdc';
const LESSON3 = '/lessons/db85815e-5857-491e-9416-afeca23339b8';
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';

const meo = `
<p><strong>Mẹo thi HSK 4</strong> đầu tiên: biết chắc mình đang ôn đề nào. Đề HSK 4 mới (HSK 3.0) có 70 câu, không phải 100 câu như bản cũ. Phần đọc có dạng trả vế câu về đoạn văn, phần viết có đoạn văn 80 chữ. Bài này đi từng phần, mỗi phần vài mẹo dùng được ngay, kèm 6 câu làm thử có đáp án.</p>

<h2>Đề thi HSK 4 mới gồm những phần nào?</h2>
${table(['Phần', 'Câu', 'Việc phải làm', 'Giờ'], [
    ['Nghe', '1-14', 'Nghe hội thoại, chọn A B C D', 'khoảng 20 phút cả phần'],
    ['Nghe', '15-32', 'Nghe một người nói, mỗi đoạn một hoặc nhiều câu hỏi', ''],
    ['Đọc', '33-42', 'Điền từ vào câu và hội thoại', '30 phút cả phần'],
    ['Đọc', '43-57', 'Đọc đoạn văn, trả lời câu có dấu ★', ''],
    ['Đọc', '58-64', 'Trả các vế câu A B C về đúng chỗ trống', ''],
    ['Viết', '65-69', 'Nhìn tranh và từ cho sẵn, viết một câu', '25 phút cả phần'],
    ['Viết', '70', 'Viết đoạn văn ít nhất 80 chữ', '']
  ])}
<p>Số câu và số phút theo <a href="${OFFICIAL}">tài liệu cấu trúc và đề mẫu chính thức</a> của đơn vị ra đề. Nhiều trang vẫn mô tả đề cũ 100 câu, có nghe đúng sai và sắp xếp từ. Gặp trang nào nói vậy thì đó là bản cũ.</p>

<h2>Mẹo thi HSK 4 phần nghe</h2>
<ul>
<li><strong>Đọc bốn đáp án trước khi nghe.</strong> Bốn đáp án là bốn nơi chốn thì chỉ cần rình nơi chốn.</li>
<li><strong>Cẩn thận từ nghe y hệt.</strong> Đề hay đổi từ: nghe ${zh('洗手间')}, đáp án lại là ${zh('厕所')}. Cả hai đều là nhà vệ sinh.</li>
<li><strong>Để ý sau ${zh('不过, 但是, 就是')}.</strong> Ý chính thường nằm ở vế sau.</li>
<li><strong>Đoạn có hai câu hỏi:</strong> câu đầu thường hỏi phần đầu đoạn. Mắt đi từ trên xuống, tai đi từ trước ra sau.</li>
</ul>
<p>Cách luyện chi tiết ở bài <a href="/bai-viet/luyen-nghe-hsk-4">luyện nghe HSK 4</a>.</p>

<h2>Mẹo phần đọc: 32 câu trong 30 phút</h2>
<p>Chưa tới một phút mỗi câu, nên chia giờ trước khi vào phòng thi. Bảng này là gợi ý của HSK 360:</p>
${table(['Câu', 'Dạng', 'Nên dùng'], [
    ['33-42', 'Điền từ', '6 phút'],
    ['43-57', 'Đoạn văn ★', '15 phút'],
    ['58-64', 'Trả vế câu về chỗ trống', '7 phút'],
    ['', 'Soát lại', '2 phút']
  ])}
<ul>
<li><strong>Điền từ:</strong> xác định chỗ trống cần động từ, tính từ hay phó từ. Loại theo từ loại trước, nghĩa xét sau.</li>
<li><strong>Đoạn văn ★:</strong> đọc câu hỏi trước, rồi mới tìm trong đoạn. Đáp án đúng thường diễn đạt lại bằng từ khác.</li>
<li><strong>Trả vế câu:</strong> nhìn từ nối và dấu câu quanh chỗ trống. Trước đó có ${zh('不仅')} thì chỗ trống hay cần ${zh('而且')} hoặc ${zh('也')}. Có ${zh('对于……的人')} thì vế sau nói người đó làm gì.</li>
</ul>

<h2>Mẹo phần viết: 6 câu, 25 phút</h2>
<ul>
<li><strong>Câu 65 đến 69:</strong> mỗi câu 2 phút. Lập công thức: ai, đang làm gì, với từ cho sẵn. Viết câu chắc đúng, không cần câu hay.</li>
<li><strong>Câu 70:</strong> để ra 12 đến 15 phút. Ba đoạn nhỏ: mở (khi nào, với ai), kể (hai việc), kết (cảm thấy gì). Viết khoảng 100 chữ cho chắc qua mốc 80.</li>
<li>Thuộc sẵn ba câu kết dùng được cho nhiều đề, ví dụ ${zh('这件事让我很难忘。')} Zhè jiàn shì ràng wǒ hěn nánwàng. (Việc này làm tôi khó quên.)</li>
</ul>

<h2>Làm thử 6 câu theo dạng đề mới</h2>
<p>Câu hỏi do HSK 360 tự soạn.</p>
<p><strong>A. Điền từ:</strong> ${zh('A 适合　B 提醒　C 顺便')}</p>
<ol>
<li>${zh('你去超市的时候，（　）帮我买一瓶牛奶吧。')}</li>
<li>${zh('这件衣服的颜色很（　）你。')}</li>
<li>${zh('妈妈（　）我明天带伞。')}</li>
</ol>
<p><strong>B. Trả vế câu về chỗ trống</strong></p>
<p>${zh('我家附近新开了一家书店。这家书店不仅书很多，（4）。周末的时候，（5），所以想找个座位不太容易。')}</p>
<p>${zh('A 来看书的人特别多')}<br>${zh('B 而且还能喝咖啡')}</p>
<p><strong>C. Đọc đoạn văn</strong></p>
<p>${zh('很多人觉得跑步越快越好，其实不是这样。刚开始锻炼的时候，应该慢慢跑，让身体有时间习惯。')}</p>
<ol start="6">
<li>${zh('★ 刚开始跑步的人应该：')} ${zh('A 每天都跑　B 跑得慢一些　C 跑得越快越好　D 先去医院检查')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li><strong>C.</strong> ${zh('顺便')} (tiện thể) đứng trước động từ ${zh('帮')}.</li>
<li><strong>A.</strong> ${zh('适合')} (hợp với) đi thẳng với người.</li>
<li><strong>B.</strong> ${zh('提醒')} (nhắc) + người + việc.</li>
<li><strong>B.</strong> ${zh('不仅')} gọi ${zh('而且')}.</li>
<li><strong>A.</strong> Đông người thì mới khó tìm chỗ, nhìn ${zh('所以')} phía sau là ra.</li>
<li><strong>B.</strong> Đoạn nói ${zh('慢慢跑')}, đáp án đổi thành ${zh('跑得慢一些')}. C là cái bẫy: có chữ giống hệt đoạn văn nhưng ngược ý.</li>
</ol>

<h2>5 lỗi làm mất điểm oan</h2>
<ul>
<li>Ngồi mãi ở một câu đọc khó, tới phần trả vế câu thì hết giờ.</li>
<li>Chọn đáp án vì có chữ giống hệt trong bài.</li>
<li>Câu 70 viết 50 chữ rồi dừng, trong khi đề yêu cầu từ 80.</li>
<li>Quên viết từ cho sẵn vào câu nhìn tranh.</li>
<li>Học 1.200 từ của chuẩn cũ rồi đi thi chuẩn mới. Chuẩn mới cần 2.000 từ.</li>
</ul>

<h2>Câu hỏi hay gặp</h2>
<h3>Thi HSK 4 bao nhiêu điểm là đậu?</h3>
<p>Mốc quen dùng là 180/300. Tài liệu đề mẫu mới không in thang điểm, nên bạn xem lại thông báo của điểm thi khi đăng ký.</p>
<h3>Thi HSK 4 bao nhiêu phút?</h3>
<p>Khoảng 85 phút, đã tính giờ điền thông tin và phiếu trả lời.</p>
<h3>Còn dạng sắp xếp từ thành câu không?</h3>
<p>Đề mẫu mới không có dạng đó. Thay vào là câu nhìn tranh và đoạn văn 80 chữ.</p>

<h2>Ôn tiếp ở đâu?</h2>
<p>Làm <a href="/bai-viet/de-thi-hsk-4">10 đề thi HSK 4 mới</a> trong phòng thi online, học theo sách ở <a href="${COURSE4}">khoá HSK 4</a>, và xem <a href="/bai-viet/giao-trinh-hsk-4">giới thiệu giáo trình HSK 4</a>. Chưa vững cấp dưới thì bắt đầu từ <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3</a>.</p>
`;

const nghe = `
<p><strong>Luyện nghe HSK 4</strong> theo đề mới khó ở chỗ khác cấp 3: có tới 18 câu là nghe một người nói cả đoạn, nhiều đoạn kèm hai câu hỏi trở lên. Nghe từng câu thì hiểu, nghe cả đoạn thì quên. Bài này chỉ cách nghe từng dạng, cách ghi nhanh và 8 câu luyện có lời, pinyin, đáp án.</p>

<h2>Phần nghe HSK 4 mới có mấy dạng?</h2>
${table(['Câu', 'Bạn nghe', 'Cần bắt được'], [
    ['1-7', 'Hội thoại ngắn: mỗi người nói một câu', 'Một chi tiết hoặc ý của người thứ hai'],
    ['8-14', 'Hội thoại dài hơn: bốn lượt nói', 'Việc gì, ở đâu, kết luận ra sao'],
    ['15-19', 'Một người nói, một câu hỏi', 'Người nói nhờ gì, khuyên gì'],
    ['20-32', 'Một người nói, từ hai câu hỏi', 'Nhiều chi tiết theo thứ tự']
  ])}
<p>Cả phần có 32 câu, khoảng 20 phút, theo <a href="${OFFICIAL}">đề mẫu chính thức</a>. Câu nào cũng chọn A, B, C, D. Đề mẫu không còn dạng nghe đúng sai.</p>

<h2>Cách nghe hội thoại: câu 1 đến 14</h2>
<ul>
<li><strong>Liếc đáp án, đoán câu hỏi.</strong> Bốn đáp án bắt đầu bằng động từ thì câu hỏi là "làm gì". Bốn đáp án là tính từ thì hỏi "thế nào".</li>
<li><strong>Dồn sức vào người nói sau.</strong> Người đầu thường hỏi hoặc đề nghị, người sau mới đưa câu trả lời.</li>
<li><strong>Bắt từ đổi ý:</strong> ${zh('不过')} (có điều), ${zh('其实')} (thật ra), ${zh('本来')} (vốn định). Nghe ${zh('本来想去')} là biết cuối cùng không đi.</li>
</ul>

<h2>Cách nghe đoạn dài: câu 15 đến 32</h2>
<ul>
<li><strong>Câu đầu cho biết chủ đề.</strong> Nghe hụt giữa đoạn vẫn đoán được nếu nắm câu đầu.</li>
<li><strong>Ghi ba thứ:</strong> số, nơi chốn, thái độ. Ghi bằng ký hiệu: + là khen, - là chê, mũi tên là đi đâu.</li>
<li><strong>Câu hỏi đi theo thứ tự đoạn.</strong> Xong ý của câu 20 thì chuyển mắt xuống đáp án câu 21 ngay.</li>
<li><strong>Khen trước, chê sau.</strong> Người nói hay khen hai điều rồi ${zh('就是')} (chỉ có điều) một điều. Đề thích hỏi đúng điều đó.</li>
</ul>

<h2>Bảng từ đổi nghĩa tương đương hay gặp</h2>
<p>Nghe một từ, đáp án in từ khác. Thuộc các cặp này là nhặt được điểm:</p>
${table(['Trong bài nghe', 'Trong đáp án', 'Nghĩa'], [
    [zh('洗手间'), zh('厕所'), 'nhà vệ sinh'],
    [zh('没意思'), zh('无聊'), 'chán'],
    [zh('来不及了'), zh('时间不够'), 'không kịp'],
    [zh('贵了点儿'), zh('价格高'), 'hơi đắt'],
    [zh('坐飞机'), zh('乘坐航班'), 'đi máy bay'],
    [zh('帮我拿一下'), zh('帮忙拿东西'), 'cầm giúp'],
    [zh('不太会做'), zh('不熟悉'), 'chưa thạo']
  ])}

<h2>8 câu luyện nghe HSK 4 theo dạng đề mới</h2>
<p>Làm đúng cách: đọc đáp án trước, rồi nhờ bạn đọc phần lời ở cuối, hoặc chép lời vào ứng dụng đọc tiếng Trung để nghe. Đừng kéo xuống nhìn lời trước. Câu hỏi do HSK 360 tự soạn.</p>
<h3>Hội thoại</h3>
<ol>
<li>${zh('女的为什么不去看电影？')} (Vì sao người nữ không đi xem phim?)<br>${zh('A 太累了　B 要加班　C 电影无聊　D 没买到票')}</li>
<li>${zh('男的让女的做什么？')} (Người nam bảo người nữ làm gì?)<br>${zh('A 买水果　B 开空调　C 关窗户　D 拿钥匙')}</li>
<li>${zh('他们最可能在哪儿？')} (Họ có khả năng đang ở đâu nhất?)<br>${zh('A 宾馆　B 机场　C 饭馆　D 医院')}</li>
<li>${zh('关于那件衣服，可以知道什么？')} (Biết gì về chiếc áo?)<br>${zh('A 很便宜　B 颜色不好　C 大小合适　D 已经卖完了')}</li>
</ol>
<h3>Đoạn một người nói</h3>
<ol start="5">
<li>${zh('说话人让姐姐做什么？')} (Người nói nhờ chị làm gì?)<br>${zh('A 接孩子　B 做晚饭　C 去开会　D 买地铁票')}</li>
<li>${zh('说话人为什么学做菜？')} (Vì sao người nói học nấu ăn?)<br>${zh('A 想当厨师　B 外卖不健康　C 朋友要来　D 饭馆太远')}</li>
<li>${zh('新办公室有什么优点？')} (Văn phòng mới có ưu điểm gì?)<br>${zh('A 离家近　B 房租低　C 很安静　D 停车方便')}</li>
<li>${zh('关于新办公室，可以知道什么？')} (Biết gì về văn phòng mới?)<br>${zh('A 没有窗户　B 附近吃饭不方便　C 在一楼　D 下个月才能用')}</li>
</ol>

<h3>Lời bài nghe và đáp án</h3>
<ol>
<li>${zh('男：晚上一起去看电影吧，我买了两张票。女：我本来很想去，可是经理让我把这个材料写完。')}<br>Nán: Wǎnshang yìqǐ qù kàn diànyǐng ba, wǒ mǎile liǎng zhāng piào. Nǚ: Wǒ běnlái hěn xiǎng qù, kěshì jīnglǐ ràng wǒ bǎ zhège cáiliào xiěwán.<br><strong>Đáp án B.</strong> Sếp bắt viết xong tài liệu, tức là làm thêm giờ (${zh('加班')}).</li>
<li>${zh('女：外面风真大，屋里越来越冷了。男：窗户还开着呢，你去关一下吧。')}<br>Nǚ: Wàimiàn fēng zhēn dà, wūli yuèláiyuè lěng le. Nán: Chuānghu hái kāizhe ne, nǐ qù guān yíxià ba.<br><strong>Đáp án C.</strong></li>
<li>${zh('男：您好，我订了一个房间，姓王。女：好的，请给我看一下您的护照。您住三天，对吗？')}<br>Nán: Nín hǎo, wǒ dìngle yí ge fángjiān, xìng Wáng. Nǚ: Hǎo de, qǐng gěi wǒ kàn yíxià nín de hùzhào. Nín zhù sān tiān, duì ma?<br><strong>Đáp án A.</strong> Sân bay cũng xem hộ chiếu, nhưng ${zh('房间')} và ${zh('住三天')} chốt lại là khách sạn.</li>
<li>${zh('女：你看这件怎么样？男：颜色不错，不大也不小，就是贵了点儿。')}<br>Nǚ: Nǐ kàn zhè jiàn zěnmeyàng? Nán: Yánsè búcuò, bú dà yě bù xiǎo, jiùshì guìle diǎnr.<br><strong>Đáp án C.</strong> Không to không nhỏ là vừa. Áo hơi đắt nên A sai.</li>
<li>${zh('姐，我今天下午突然要开会，可能六点半才能结束。你能帮我去学校接一下孩子吗？晚饭我回来做。')}<br>Jiě, wǒ jīntiān xiàwǔ tūrán yào kāihuì, kěnéng liù diǎn bàn cái néng jiéshù. Nǐ néng bāng wǒ qù xuéxiào jiē yíxià háizi ma? Wǎnfàn wǒ huílai zuò.<br><strong>Đáp án A.</strong> Bữa tối người nói tự nấu, họp cũng là người nói.</li>
<li>${zh('我以前天天点外卖，又快又方便。后来身体不太好，医生说外卖太油了，让我自己做饭。现在我已经会做十几个菜了。')}<br>Wǒ yǐqián tiāntiān diǎn wàimài, yòu kuài yòu fāngbiàn. Hòulái shēntǐ bú tài hǎo, yīshēng shuō wàimài tài yóu le, ràng wǒ zìjǐ zuò fàn. Xiànzài wǒ yǐjīng huì zuò shíjǐ ge cài le.<br><strong>Đáp án B.</strong></li>
<li>Câu 7 và 8 chung một đoạn: ${zh('我们公司上个月搬到了新的办公室。这里离市中心有点儿远，不过很安静，窗户也大，大家都挺喜欢。就是附近没有什么饭馆，中午只好自己带饭。')}<br>Wǒmen gōngsī shàng ge yuè bāndàole xīn de bàngōngshì. Zhèlǐ lí shì zhōngxīn yǒudiǎnr yuǎn, búguò hěn ānjìng, chuānghu yě dà, dàjiā dōu tǐng xǐhuan. Jiùshì fùjìn méiyǒu shénme fànguǎn, zhōngwǔ zhǐhǎo zìjǐ dài fàn.<br><strong>Đáp án C.</strong> Sau ${zh('不过')} là lời khen.</li>
<li><strong>Đáp án B.</strong> Sau ${zh('就是')} là điều chưa ưng: quanh đó không có quán ăn.</li>
</ol>

<h2>Lịch luyện nghe HSK 4 mỗi ngày 25 phút</h2>
<ol>
<li><strong>10 phút:</strong> làm 5 hội thoại hoặc 3 đoạn, chỉ nghe một lần.</li>
<li><strong>5 phút:</strong> nghe lại, chưa nhìn lời, sửa đáp án bằng bút khác màu.</li>
<li><strong>5 phút:</strong> mở lời, gạch chân đúng chỗ mình nghe hụt.</li>
<li><strong>5 phút:</strong> đọc theo băng đoạn đó hai lần. Miệng nói được thì tai mới quen.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Đề HSK 4 cho nghe mấy lần?</h3>
<p>Tài liệu đề mẫu không ghi số lần nghe. Cứ tập như chỉ được nghe một lần, vào phòng thi sẽ không bị bất ngờ.</p>
<h3>Nghe quen giọng giáo trình nhưng vào đề lại không kịp?</h3>
<p>Thường là do từ vựng chưa phản xạ. Chọn đoạn bạn đọc hiểu hết, rồi chỉ luyện nghe đoạn đó tới khi không cần dịch trong đầu.</p>
<h3>Luyện nghe HSK 4 có đáp án ở đâu?</h3>
<p>Trong <a href="/bai-viet/de-thi-hsk-4">bộ 10 đề thi HSK 4 mới</a> có file nghe, lời và giải thích từng câu. Mở thử <a href="/phong-thi/hsk-4-de-1">đề số 1</a>. Toàn cảnh cả bài thi ở <a href="/bai-viet/meo-thi-hsk-4">mẹo thi HSK 4</a>, còn chưa vững thì quay lại <a href="/bai-viet/luyen-nghe-hsk-3">luyện nghe HSK 3</a>.</p>
`;

const bang = `
<p><strong>Phân biệt ${zh('帮 帮忙 帮助')}</strong> chỉ cần nhớ một câu: ${zh('帮')} có người đứng ngay sau, ${zh('帮忙')} thì không, ${zh('帮助')} làm được cả danh từ. Cả ba đều dịch là "giúp", nên người Việt hay nói ${zh('帮忙我')}, và đó chính là câu sai. Dưới đây là bảng so sánh, các bẫy và 12 câu bài tập có đáp án.</p>

<h2>Bảng phân biệt 帮 帮忙 帮助</h2>
${table(['', zh('帮') + ' bāng', zh('帮忙') + ' bāngmáng', zh('帮助') + ' bāngzhù'], [
    ['Có người đứng ngay sau?', 'Có: ' + zh('帮我'), 'Không', 'Có: ' + zh('帮助我')],
    ['Chen từ vào giữa?', 'Không', 'Có: ' + zh('帮我一个忙'), 'Không'],
    ['Làm danh từ?', 'Không', 'Không', 'Có: ' + zh('你的帮助')],
    ['Hay dùng khi', 'Nhờ việc cụ thể hằng ngày', 'Nói chung là giúp một tay', 'Giúp đỡ lâu dài, lời trang trọng'],
    ['Ví dụ', zh('帮我拿一下。'), zh('我来帮忙。'), zh('谢谢你的帮助。')]
  ])}

<h2>帮: giúp ai làm gì</h2>
<p>Công thức: ${zh('帮')} + người + việc. ${zh('你能帮我开门吗？')} Nǐ néng bāng wǒ kāi mén ma? (Bạn mở cửa giúp tôi được không?) Tiếng Việt nói "mở cửa giúp tôi", tiếng Trung nói "giúp tôi mở cửa". Đặt ${zh('帮我')} lên trước là xong.</p>
<p>${zh('帮')} nhiều khi nghĩa là làm hộ: ${zh('我帮你买。')} Wǒ bāng nǐ mǎi. (Tôi mua hộ bạn.)</p>

<h2>帮忙: giúp một tay</h2>
<p>${zh('帮忙')} gồm ${zh('帮')} (giúp) và ${zh('忙')} (việc bận). Trong từ đã có sẵn "việc" rồi, nên phía sau không thêm người nữa. Muốn nói giúp ai, có ba cách:</p>
<ul>
<li>Chen vào giữa: ${zh('你能帮我一个忙吗？')} Nǐ néng bāng wǒ yí ge máng ma? (Bạn giúp tôi một việc được không?)</li>
<li>Khen giúp nhiều: ${zh('你帮了我大忙！')} Nǐ bāngle wǒ dà máng! (Bạn giúp tôi nhiều lắm!)</li>
<li>Nhờ người đến: ${zh('我请他来帮忙。')} Wǒ qǐng tā lái bāngmáng. (Tôi nhờ anh ấy đến giúp.)</li>
</ul>
<p>Lặp lại để nói nhẹ đi thì chỉ lặp chữ đầu: ${zh('帮帮忙')}, không phải ${zh('帮忙帮忙')}.</p>

<h2>帮助: sự giúp đỡ</h2>
<ul>
<li>Là động từ, hơi trang trọng: ${zh('老师帮助我们学习中文。')} Lǎoshī bāngzhù wǒmen xuéxí Zhōngwén. (Cô giúp chúng tôi học tiếng Trung.)</li>
<li>Là danh từ: ${zh('谢谢大家的帮助。')} Xièxie dàjiā de bāngzhù. (Cảm ơn mọi người đã giúp đỡ.)</li>
<li>Khung hay gặp trong đề: ${zh('对……有帮助')}. ${zh('多听对学习有帮助。')} Duō tīng duì xuéxí yǒu bāngzhù. (Nghe nhiều có ích cho việc học.)</li>
</ul>

<h2>4 cái bẫy hay gặp</h2>
${table(['Sai', 'Đúng', 'Vì sao'], [
    [zh('你帮忙我吧。'), zh('你帮帮我吧。'), zh('帮忙') + ' không có người đứng sau.'],
    [zh('谢谢你的帮。'), zh('谢谢你的帮助。'), zh('帮') + ' không làm danh từ.'],
    [zh('他帮忙了我很多。'), zh('他帮了我很多忙。'), 'Chen người và số lượng vào giữa.'],
    [zh('这本书对我很帮忙。'), zh('这本书对我很有帮助。'), 'Khung cố định ' + zh('对……有帮助') + '.']
  ])}

<h2>Hội thoại mẫu</h2>
${dialogue([
    ['A', '你能帮我一个忙吗？', 'Nǐ néng bāng wǒ yí ge máng ma?', 'Bạn giúp mình một việc được không?'],
    ['B', '没问题！帮什么忙？', 'Méi wèntí! Bāng shénme máng?', 'Được chứ! Việc gì?'],
    ['A', '帮我把这个蛋糕吃完。', 'Bāng wǒ bǎ zhège dàngāo chīwán.', 'Ăn hết cái bánh này giúp mình.'],
    ['B', '这个忙我一定帮！', 'Zhège máng wǒ yídìng bāng!', 'Việc này thì mình nhất định giúp!'],
    ['A', '谢谢你的帮助。对了，吃完帮我洗碗。', 'Xièxie nǐ de bāngzhù. Duìle, chīwán bāng wǒ xǐ wǎn.', 'Cảm ơn bạn giúp đỡ. À, ăn xong rửa bát giúp mình luôn.']
  ])}

<h2>Bài tập phân biệt 帮 帮忙 帮助 có đáp án</h2>
<p><strong>A. Điền ${zh('帮')}, ${zh('帮忙')} hoặc ${zh('帮助')}</strong></p>
<ol>
<li>${zh('你能___我拿一下书包吗？')}</li>
<li>${zh('明天搬家，你能来___吗？')}</li>
<li>${zh('没有你的___，我不能通过考试。')}</li>
<li>${zh('我___你照相吧。')}</li>
<li>${zh('每天走路对身体有___。')}</li>
<li>${zh('不好意思，这个我___不了你。')}</li>
</ol>
<p><strong>B. Sửa câu sai</strong></p>
<ol start="7">
<li>${zh('请你帮忙我。')}</li>
<li>${zh('他帮忙了我一个。')}</li>
<li>${zh('谢谢你的帮忙我。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="10">
<li>Mua giúp tôi một cốc trà nhé.</li>
<li>Bạn đã giúp tôi rất nhiều! (dùng ${zh('大忙')})</li>
<li>Quyển sách này rất có ích cho tôi.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('帮')}. Sau đó là người và việc.</li>
<li>${zh('帮忙')}. Đứng cuối, không có người theo sau.</li>
<li>${zh('帮助')}. Sau ${zh('你的')} cần danh từ.</li>
<li>${zh('帮')}. Chụp ảnh giúp bạn.</li>
<li>${zh('帮助')}. Khung ${zh('对……有帮助')}.</li>
<li>${zh('帮')}. ${zh('帮不了')} là không giúp được.</li>
<li>${zh('请你帮帮我。')} hoặc ${zh('请你帮我一个忙。')}</li>
<li>${zh('他帮了我一个忙。')}</li>
<li>${zh('谢谢你的帮助。')} hoặc ${zh('谢谢你帮我。')}</li>
<li>${zh('帮我买一杯茶吧。')} Bāng wǒ mǎi yì bēi chá ba.</li>
<li>${zh('你帮了我大忙！')} Nǐ bāngle wǒ dà máng!</li>
<li>${zh('这本书对我很有帮助。')} Zhè běn shū duì wǒ hěn yǒu bāngzhù.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>帮我 và 给我 khác nhau thế nào?</h3>
<p>${zh('帮我买')} là mua hộ tôi. ${zh('给我买')} có thể là mua hộ, cũng có thể là mua tặng tôi. Nhờ vả thì dùng ${zh('帮我')} cho rõ.</p>
<h3>Có nói 帮助一下 được không?</h3>
<p>Được, nhưng khi nhờ việc nhỏ, người ta quen nói ${zh('帮一下')} hoặc ${zh('帮个忙')} hơn.</p>
<h3>Còn từ nào tách ra giống 帮忙?</h3>
<p>${zh('睡觉, 见面, 结婚')} cũng vậy: ${zh('睡一觉')}, ${zh('见一面')}. Xem cách tách ở <a href="/bai-viet/hsk-1-bai-14">HSK 1 bài 14</a>.</p>
<h3>Luyện tiếp ở đâu?</h3>
<p>${zh('帮忙')} được học ngay ở <a href="/bai-viet/hsk-2-bai-1">HSK 2 bài 1</a>. Đang ôn thi thì đọc <a href="/bai-viet/meo-thi-hsk-4">mẹo thi HSK 4</a>, hoặc luyện thêm cặp <a href="/bai-viet/phan-biet-hui-neng-keyi">${zh('会')}, ${zh('能')}, ${zh('可以')}</a>.</p>
`;

const bai1 = `
<p><strong>HSK 2 bài 1</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('她请我们吃了北京烤鸭')}, nghĩa là "Chị ấy mời chúng em ăn vịt quay Bắc Kinh". Học xong bạn biết đón khách, giới thiệu bạn bè, nhờ giúp đỡ và hỏi lại để xác nhận. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON1}">bài học tương tác ${zh('她请我们吃了北京烤鸭')}</a>.</p>

<h2>Từ vựng HSK 2 bài 1</h2>
<h3>Đón khách, giúp đỡ</h3>
${vocab([
    ['接', 'jiē', 'đón'],
    ['介绍', 'jièshào', 'giới thiệu'],
    ['帮忙', 'bāngmáng', 'giúp đỡ, giúp một tay'],
    ['不好意思', 'bù hǎoyìsi', 'ngại quá, xin lỗi'],
    ['让', 'ràng', 'để, bảo (ai làm gì)'],
    ['给', 'gěi', 'cho (ai)'],
    ['旅游', 'lǚyóu', 'du lịch'],
    ['北京烤鸭', 'Běijīng kǎoyā', 'vịt quay Bắc Kinh']
  ])}
<h3>Từ nhỏ dùng nhiều</h3>
${vocab([
    ['就', 'jiù', 'chính là'],
    ['次', 'cì', 'lần'],
    ['已经', 'yǐjīng', 'đã... rồi'],
    ['那', 'nà', 'vậy thì'],
    ['有时', 'yǒushí', 'có lúc'],
    ['懂', 'dǒng', 'hiểu'],
    ['意思', 'yìsi', 'ý nghĩa']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('意思')} là ý nghĩa, ${zh('不好意思')} là "ý không được hay", tức là thấy ngại. Muốn hỏi nghĩa một từ: ${zh('这是什么意思？')} Zhè shì shénme yìsi?</p>

<h2>Ngữ pháp bài 1: 4 điểm cần nắm</h2>
<h3>1. Ai + 请 / 让 / 叫 + ai + làm gì</h3>
<p>${zh('她请我们吃饭。')} Tā qǐng wǒmen chī fàn. (Chị ấy mời chúng tôi ăn cơm.) ${zh('妈妈让我早点儿睡。')} Māma ràng wǒ zǎo diǎnr shuì. (Mẹ bảo tôi ngủ sớm.) Người đứng giữa vừa được mời, vừa là người làm việc phía sau. ${zh('请')} lịch sự nhất, ${zh('让')} là bảo hoặc cho phép, ${zh('叫')} là bảo, gọi.</p>
<p><strong>Bẫy:</strong> muốn nói "không cho" thì đặt ${zh('不')} trước ${zh('让')}: ${zh('妈妈不让我喝咖啡')}.</p>
<h3>2. Câu + 吧？: đoán rồi hỏi lại cho chắc</h3>
<p>${zh('你是小明吧？')} Nǐ shì Xiǎomíng ba? (Bạn là Tiểu Minh phải không?) Dùng ${zh('吗')} khi chưa biết gì, dùng ${zh('吧')} khi đã đoán được tám chín phần.</p>
<h3>3. 是……的: việc đã xảy ra, hỏi kỹ chi tiết</h3>
<p>${zh('你是怎么来的？')} Nǐ shì zěnme lái de? (Bạn đến bằng cách nào?) Người đã đến rồi, chỉ hỏi cách đến. Cũng dùng cho lúc nào, ở đâu, với ai: ${zh('我是昨天来的。')} (Tôi đến hôm qua.) ${zh('是')} bỏ được, trừ câu phủ định: ${zh('我不是一个人来的。')}</p>
<h3>4. 多 + động từ: làm nhiều vào</h3>
<p>${zh('多听，多说。')} Duō tīng, duō shuō. (Nghe nhiều, nói nhiều.) Tiếng Việt để "nhiều" ở sau, tiếng Trung để ${zh('多')} ở trước.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ HSK 1 và bài này.</p>
${dialogue([
    ['A', '你好！你是小兰吧？', 'Nǐ hǎo! Nǐ shì Xiǎolán ba?', 'Chào bạn! Bạn là Tiểu Lan phải không?'],
    ['B', '我就是。你是来接我的吗？', 'Wǒ jiù shì. Nǐ shì lái jiē wǒ de ma?', 'Chính là mình. Bạn đến đón mình à?'],
    ['A', '是，老师让我来帮忙。你是第一次来北京吗？', 'Shì, lǎoshī ràng wǒ lái bāngmáng. Nǐ shì dì yī cì lái Běijīng ma?', 'Ừ, cô bảo mình đến giúp. Bạn đến Bắc Kinh lần đầu à?'],
    ['B', '第二次。去年朋友请我吃了北京烤鸭，太好吃了！', 'Dì èr cì. Qùnián péngyou qǐng wǒ chīle Běijīng kǎoyā, tài hǎochī le!', 'Lần hai. Năm ngoái bạn mình mời ăn vịt quay Bắc Kinh, ngon lắm!'],
    ['A', '那今天我请你。', 'Nà jīntiān wǒ qǐng nǐ.', 'Vậy hôm nay mình mời.'],
    ['B', '不好意思……我能吃两只吗？', 'Bù hǎoyìsi... wǒ néng chī liǎng zhī ma?', 'Ngại quá... mình ăn hai con được không?']
  ])}

<h2>Bài tập HSK 2 bài 1 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('我们')} / ${zh('请')} / ${zh('他')} / ${zh('喝茶')}</li>
<li>${zh('来')} / ${zh('你')} / ${zh('的')} / ${zh('怎么')} / ${zh('是')}</li>
<li>${zh('让')} / ${zh('老师')} / ${zh('多写汉字')} / ${zh('我们')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('你能帮忙我吗？')}</li>
<li>${zh('妈妈让我不喝咖啡。')} (ý là "mẹ không cho tôi uống")</li>
<li>${zh('你是越南人吧？')}</li>
<li>${zh('你应该听多，说多。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Tôi giới thiệu một chút, đây là bạn tôi.</li>
<li>Từ này nghĩa là gì?</li>
<li>Tôi đến bằng máy bay.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('他请我们喝茶。')} Đổi thành ${zh('我们请他喝茶')} cũng đúng, chỉ khác người trả tiền.</li>
<li>${zh('你是怎么来的？')}</li>
<li>${zh('老师让我们多写汉字。')}</li>
<li>Sai. ${zh('你能帮我吗？')} hoặc ${zh('你能帮我一个忙吗？')} Xem <a href="/bai-viet/phan-biet-bang-bangmang-bangzhu">phân biệt ${zh('帮, 帮忙, 帮助')}</a>.</li>
<li>Sai. ${zh('妈妈不让我喝咖啡。')}</li>
<li>Đúng. Đoán rồi hỏi lại.</li>
<li>Sai. ${zh('你应该多听，多说。')}</li>
<li>${zh('我介绍一下，这是我朋友。')} Wǒ jièshào yíxià, zhè shì wǒ péngyou.</li>
<li>${zh('这个词是什么意思？')} Zhège cí shì shénme yìsi?</li>
<li>${zh('我是坐飞机来的。')} Wǒ shì zuò fēijī lái de.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Học HSK 2 cần biết trước những gì?</h3>
<p>Nên xong 15 bài HSK 1, bài cuối là <a href="/bai-viet/hsk-1-bai-15">HSK 1 bài 15</a>. Từ mới của cả cấp nằm ở <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">200 từ vựng HSK 2</a>.</p>
<h3>Sách của tôi bài 1 nói về tháng 9 đi du lịch Bắc Kinh?</h3>
<p>Đó là giáo trình cũ. Xem hai bản khác nhau thế nào ở bài <a href="/bai-viet/giao-trinh-hsk-2">giáo trình HSK 2</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-2-bai-2">bài 2: ${zh('还是打车去北大吧')}</a> (Vẫn nên bắt taxi đến Bắc Đại thôi). Đủ các bài nằm ở <a href="${COURSE2}">khoá HSK 2</a>.</p>
`;

const bai2 = `
<p><strong>HSK 2 bài 2</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('还是打车去北大吧')}, nghĩa là "Vẫn nên bắt taxi đến Bắc Đại thôi". ${zh('北大')} là cách gọi tắt Đại học Bắc Kinh. Học xong bạn biết chọn phương tiện, góp ý nhẹ nhàng và nói số lượng áng chừng. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON2}">bài học tương tác ${zh('还是打车去北大吧')}</a>.</p>

<h2>Từ vựng HSK 2 bài 2</h2>
<h3>Đi lại</h3>
${vocab([
    ['公交车', 'gōngjiāochē', 'xe buýt'],
    ['车站', 'chēzhàn', 'bến xe, nhà ga'],
    ['打车', 'dǎchē', 'bắt taxi'],
    ['远', 'yuǎn', 'xa'],
    ['票', 'piào', 'vé'],
    ['过来', 'guòlái', 'lại đây'],
    ['外国', 'wàiguó', 'nước ngoài'],
    ['北京大学', 'Běijīng Dàxué', 'Đại học Bắc Kinh']
  ])}
<h3>Trường lớp và từ nhỏ</h3>
${vocab([
    ['教室', 'jiàoshì', 'phòng học'],
    ['间', 'jiān', 'phòng (lượng từ)'],
    ['名', 'míng', 'người (lượng từ, lịch sự)'],
    ['万', 'wàn', 'vạn, mười nghìn'],
    ['网上', 'wǎngshang', 'trên mạng'],
    ['但', 'dàn', 'nhưng'],
    ['还是', 'háishi', 'vẫn nên, hay là'],
    ['别', 'bié', 'đừng'],
    ['啊', 'a', 'à, đấy (cuối câu)']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('打车')} có chữ ${zh('打')} (đánh) nhưng không đánh ai cả. ${zh('打')} ghép được với rất nhiều việc: ${zh('打电话')} gọi điện, ${zh('打球')} chơi bóng, ${zh('打车')} bắt taxi.</p>

<h2>Ngữ pháp bài 2: 4 điểm cần nắm</h2>
<h3>1. 还是……吧: nghĩ lại thì nên thế này</h3>
<p>${zh('下雨了，还是打车去吧。')} Xià yǔ le, háishi dǎchē qù ba. (Mưa rồi, thôi bắt taxi đi.) Dùng khi đã cân nhắc và chọn phương án hợp hơn. <strong>Đừng lẫn</strong> với ${zh('还是')} trong câu hỏi lựa chọn: ${zh('你喝茶还是喝咖啡？')} Xem <a href="/bai-viet/phan-biet-haishi-va-huozhe">phân biệt ${zh('还是')} và ${zh('或者')}</a>.</p>
<h3>2. 多: hơn một chút so với con số</h3>
<p>Số tròn chục thì ${zh('多')} đứng ngay sau số: ${zh('二十多个人')} èrshí duō ge rén (hơn 20 người). Số lẻ nhỏ thì ${zh('多')} đứng sau lượng từ: ${zh('三个多小时')} sān ge duō xiǎoshí (hơn 3 tiếng). <strong>Bẫy:</strong> không nói ${zh('多二十个人')} theo kiểu "hơn 20 người".</p>
<h3>3. Cụm dài + 的 + danh từ</h3>
<p>${zh('我昨天买的票')} wǒ zuótiān mǎi de piào (vé tôi mua hôm qua). Tiếng Việt để "vé" lên đầu, tiếng Trung để ${zh('票')} xuống cuối, mọi thứ bổ nghĩa đứng trước ${zh('的')}. Xem thêm <a href="/bai-viet/phan-biet-de-trong-tieng-trung">cách dùng ${zh('的, 地, 得')}</a>.</p>
<h3>4. 别 + động từ: đừng</h3>
<p>${zh('别打车，太贵了。')} Bié dǎchē, tài guì le. (Đừng bắt taxi, đắt quá.) ${zh('别')} ngắn và thân mật hơn ${zh('不要')}.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ HSK 1, bài 1 và bài này.</p>
${dialogue([
    ['A', '我们坐公交车去北大吧，票很便宜。', 'Wǒmen zuò gōngjiāochē qù Běidà ba, piào hěn piányi.', 'Mình đi xe buýt đến Bắc Đại đi, vé rẻ lắm.'],
    ['B', '车站远不远？', 'Chēzhàn yuǎn bu yuǎn?', 'Bến xe có xa không?'],
    ['A', '不远，走二十多分钟。', 'Bù yuǎn, zǒu èrshí duō fēnzhōng.', 'Không xa, đi bộ hơn 20 phút.'],
    ['B', '还是打车去吧！', 'Háishi dǎchē qù ba!', 'Thôi bắt taxi đi!'],
    ['A', '好啊。你有钱吗？', 'Hǎo a. Nǐ yǒu qián ma?', 'Được thôi. Bạn có tiền không?'],
    ['B', '没有……还是走路去吧。', 'Méiyǒu... háishi zǒulù qù ba.', 'Không có... thôi đi bộ vậy.']
  ])}

<h2>Bài tập HSK 2 bài 2 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('吧')} / ${zh('坐')} / ${zh('还是')} / ${zh('公交车')}</li>
<li>${zh('我')} / ${zh('很好看')} / ${zh('买')} / ${zh('的')} / ${zh('衣服')}</li>
<li>${zh('有')} / ${zh('这个教室')} / ${zh('三十')} / ${zh('学生')} / ${zh('多个')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('我学了三多个月中文。')}</li>
<li>${zh('这是书我昨天买的。')} (ý là "đây là sách tôi mua hôm qua")</li>
<li>${zh('别说话！')}</li>
<li>${zh('我们学校有多五十名老师。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Muộn rồi, thôi bắt taxi đi.</li>
<li>Vé mua trên mạng rẻ hơn. (gợi ý: ${zh('便宜一点儿')})</li>
<li>Đừng qua đây!</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('还是坐公交车吧。')}</li>
<li>${zh('我买的衣服很好看。')}</li>
<li>${zh('这个教室有三十多个学生。')}</li>
<li>Sai. ${zh('我学了三个多月中文。')} Số nhỏ thì ${zh('多')} đứng sau lượng từ.</li>
<li>Sai. ${zh('这是我昨天买的书。')}</li>
<li>Đúng. (Đừng nói chuyện!)</li>
<li>Sai. ${zh('我们学校有五十多名老师。')}</li>
<li>${zh('太晚了，还是打车去吧。')} Tài wǎn le, háishi dǎchē qù ba.</li>
<li>${zh('网上买的票便宜一点儿。')} Wǎngshang mǎi de piào piányi yìdiǎnr.</li>
<li>${zh('别过来！')} Bié guòlái!</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>但 và 但是 khác nhau không?</h3>
<p>Nghĩa giống nhau, đều là "nhưng". ${zh('但')} ngắn hơn, ${zh('但是')} dùng khi nói nhiều hơn.</p>
<h3>打车 và 坐出租车 khác gì?</h3>
<p>${zh('打车')} nhấn vào việc gọi được xe, ${zh('坐出租车')} là ngồi taxi. Nói đi đâu bằng taxi thì dùng từ nào cũng được.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON3}">bài 3: ${zh('我想去西安旅游')}</a> (Tôi muốn đi Tây An du lịch), hoặc ôn lại <a href="/bai-viet/hsk-2-bai-1">bài 1</a>. Đủ các bài nằm ở <a href="${COURSE2}">khoá HSK 2</a>.</p>
`;

const posts = [
  {
    slug: 'meo-thi-hsk-4', cover: 'meo-thi-hsk-4.jpg', category: TIPS,
    title: 'Mẹo thi HSK 4 theo từng phần: nghe, đọc, viết (đề mới 70 câu)',
    seoTitle: 'Mẹo thi HSK 4 theo từng phần: nghe, đọc, viết (đề mới)',
    description: 'Mẹo thi HSK 4 theo đề mới 70 câu: cách nghe, chia 30 phút phần đọc, viết đoạn 80 chữ, 5 lỗi mất điểm oan và 6 câu làm thử có đáp án.',
    focusKeyword: 'mẹo thi HSK 4', coverAlt: 'Mẹo thi HSK 4 theo từng phần, đề mới 70 câu', content: meo,
    art: { badge: 'Chinh phục HSK 4', title: ['Mẹo thi HSK 4', 'theo từng phần'], sub: 'Nghe · Đọc · Viết · Đề mới 70 câu', hanzi: '赢' }
  },
  {
    slug: 'luyen-nghe-hsk-4', cover: 'luyen-nghe-hsk-4.jpg', category: TIPS,
    title: 'Luyện nghe HSK 4: cách nghe đoạn dài, 8 câu luyện có đáp án',
    seoTitle: 'Luyện nghe HSK 4: cách nghe đoạn dài, bài tập có đáp án',
    description: 'Luyện nghe HSK 4 theo đề mới 32 câu: cách nghe hội thoại và đoạn dài, bảng từ đổi nghĩa, 8 câu luyện có lời, pinyin, đáp án, lịch 25 phút.',
    focusKeyword: 'luyện nghe HSK 4', coverAlt: 'Luyện nghe HSK 4 theo đề mới, có đáp án', content: nghe,
    art: { badge: 'Chinh phục HSK 4', title: ['Luyện nghe HSK 4', 'nghe đoạn dài'], sub: 'Từng dạng · 8 câu có lời, đáp án', hanzi: '听' }
  },
  {
    slug: 'phan-biet-bang-bangmang-bangzhu', cover: 'phan-biet-bang-bangmang-bangzhu.jpg', category: GRAMMAR,
    title: 'Phân biệt 帮 帮忙 帮助: vì sao nói 帮忙我 là sai?',
    seoTitle: 'Phân biệt 帮 帮忙 帮助: cách dùng, bài tập có đáp án',
    description: 'Phân biệt 帮 帮忙 帮助 bằng một câu dễ nhớ: từ nào có người đứng sau, từ nào làm danh từ. Có bảng so sánh, 4 cái bẫy và 12 câu có đáp án.',
    focusKeyword: 'phân biệt 帮 帮忙 帮助', coverAlt: 'Phân biệt 帮 帮忙 帮助 trong tiếng Trung', content: bang,
    art: { badge: 'Chinh phục HSK 4', title: ['Phân biệt', '帮 帮忙 帮助'], sub: 'Bảng so sánh · 4 cái bẫy · 12 câu bài tập', hanzi: '帮' }
  },
  {
    slug: 'hsk-2-bai-1', cover: 'hsk-2-bai-1.jpg', category: HSK2CAT, order: 1,
    title: 'HSK 2 bài 1 (3.0): 她请我们吃了北京烤鸭 (Chị ấy mời ăn vịt quay Bắc Kinh) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 2 bài 1 (3.0) 她请我们吃了北京烤鸭: từ vựng, bài tập',
    description: 'HSK 2 bài 1 giáo trình 3.0 她请我们吃了北京烤鸭: đón khách, mời và nhờ với 请, 让, hỏi bằng 是…的. Có từ vựng, ngữ pháp và 10 câu bài tập.',
    focusKeyword: 'HSK 2 bài 1', coverAlt: 'HSK 2 bài 1 giáo trình 3.0: 她请我们吃了北京烤鸭', content: bai1,
    art: { badge: 'HSK 2 · Giáo trình 3.0', title: ['Bài 1: 她请我们', '吃了北京烤鸭'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '请' }
  },
  {
    slug: 'hsk-2-bai-2', cover: 'hsk-2-bai-2.jpg', category: HSK2CAT, order: 2,
    title: 'HSK 2 bài 2 (3.0): 还是打车去北大吧 (Vẫn nên bắt taxi đến Bắc Đại thôi) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 2 bài 2 (3.0) 还是打车去北大吧: từ vựng, bài tập',
    description: 'HSK 2 bài 2 giáo trình 3.0 还是打车去北大吧: chọn phương tiện, góp ý với 还是…吧, nói số áng chừng với 多. Có từ vựng và 10 câu bài tập.',
    focusKeyword: 'HSK 2 bài 2', coverAlt: 'HSK 2 bài 2 giáo trình 3.0: 还是打车去北大吧', content: bai2,
    art: { badge: 'HSK 2 · Giáo trình 3.0', title: ['Bài 2: 还是打车', '去北大吧'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '车' }
  }
];

module.exports = {
  posts,
  categories: [{ name: HSK2CAT, description: 'Mỗi bài trong giáo trình HSK 2 (3.0) có một trang riêng: từ vựng, ngữ pháp, hội thoại và bài tập có đáp án.', numbered: false }]
};
