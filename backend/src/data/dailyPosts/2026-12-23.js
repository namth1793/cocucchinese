/** 2 bài ngày 23/12/2026: cấu trúc đề thi HSK 3.0 + 300 từ vựng HSK 1 theo chủ đề. */
const NEWS = 'Lịch thi & tin tức HSK';
const VOCAB = 'Từ vựng HSK 3.0';

const categories = [
  { name: VOCAB, description: 'Từ vựng HSK 3.0 theo từng cấp, chia theo chủ đề, có pinyin và nghĩa tiếng Việt.', numbered: false }
];

const zh = (s) => `<span lang="zh">${s}</span>`;

const cauTruc = `
<p><strong>Cấu trúc đề thi HSK</strong> đã khác trước kể từ kỳ thi 13/12/2026: ít câu hơn, thi nhanh hơn, nhưng HSK 2 có thêm phần viết và từ HSK 3 trở lên có bài thi nói cùng cấp. Bài này gom lại số câu, thời gian, điểm đạt của từng cấp 1-6 để bạn biết mình sắp gặp những gì trong phòng thi.</p>

<h2>Cấu trúc đề thi HSK 3.0 cấp 1-6: bảng tổng hợp</h2>
<table>
<thead><tr><th>Cấp</th><th>Nghe</th><th>Đọc</th><th>Viết</th><th>Tổng</th><th>Phút</th></tr></thead>
<tbody>
<tr><td><strong>HSK 1</strong></td><td>20</td><td>20</td><td>0</td><td>40</td><td>40</td></tr>
<tr><td><strong>HSK 2</strong></td><td>25</td><td>25</td><td>10</td><td>60</td><td>60</td></tr>
<tr><td><strong>HSK 3</strong></td><td>30</td><td>30</td><td>10</td><td>70</td><td>83</td></tr>
<tr><td><strong>HSK 4</strong></td><td>32</td><td>32</td><td>6</td><td>70</td><td>85</td></tr>
<tr><td><strong>HSK 5</strong></td><td>35</td><td>35</td><td>2</td><td>72</td><td>110</td></tr>
<tr><td><strong>HSK 6</strong></td><td>40</td><td>40</td><td>2</td><td>82</td><td>125</td></tr>
</tbody>
</table>
<p>Các cột Nghe, Đọc, Viết, Tổng là số câu. Số phút là con số gần đúng và chưa tính bài thi nói của HSK 3-6. Phần nói được trình bày riêng ở bên dưới.</p>

<h2>So với đề cũ thì khác ở đâu?</h2>
<table>
<thead><tr><th>Cấp</th><th>Đề cũ (HSK 2.0)</th><th>Đề mới (HSK 3.0)</th></tr></thead>
<tbody>
<tr><td>HSK 1</td><td>40 câu, 40 phút</td><td>40 câu, 40 phút</td></tr>
<tr><td>HSK 2</td><td>60 câu, 55 phút</td><td>60 câu, 60 phút, <strong>thêm phần viết</strong></td></tr>
<tr><td>HSK 3</td><td>80 câu, 90 phút</td><td>70 câu, 83 phút</td></tr>
<tr><td>HSK 4</td><td>100 câu, 105 phút</td><td>70 câu, 85 phút</td></tr>
<tr><td>HSK 5</td><td>100 câu, 125 phút</td><td>72 câu, 110 phút</td></tr>
<tr><td>HSK 6</td><td>101 câu, 140 phút</td><td>82 câu, 125 phút</td></tr>
</tbody>
</table>
<p>Ít câu hơn không có nghĩa là dễ hơn. Lượng từ vựng của mỗi cấp đã tăng: HSK 3 từ 600 lên 1.000 từ, HSK 4 từ 1.200 lên 2.000 từ. Ít câu hơn cũng có nghĩa là một câu sai có thể mất nhiều điểm hơn.</p>

<h2>Phần viết: từ điền chữ đến viết đoạn văn</h2>
<ul>
<li><strong>HSK 1:</strong> không thi viết. Bạn chỉ cần nghe và đọc hiểu.</li>
<li><strong>HSK 2:</strong> 10 câu, nhìn pinyin và điền chữ Hán.</li>
<li><strong>HSK 3:</strong> 10 câu, gồm 5 câu nhìn pinyin viết chữ Hán và 5 câu nhìn tranh, dùng từ cho sẵn để đặt câu. Xem <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo đề mới</a>.</li>
<li><strong>HSK 4:</strong> 6 câu, gồm viết câu theo tranh và một đoạn văn từ 80 chữ.</li>
<li><strong>HSK 5:</strong> hai bài viết, một bài từ 100 chữ và một bài từ 200 chữ.</li>
<li><strong>HSK 6:</strong> hai bài viết, một bài từ 150 chữ và một bài từ 300 chữ.</li>
</ul>
<p>Thi trên máy thì bạn gõ pinyin rồi chọn chữ, thi trên giấy thì phải viết tay. Ai nhớ mặt chữ nhưng hay quên nét nên cân nhắc thi máy.</p>

<h2>Phần nói: HSK 3-6 thi nói đúng cấp của mình</h2>
<p>Trước đây thi nói (HSKK) chỉ chia Sơ, Trung, Cao cấp. Ở bản mới, bài nói đi theo từng cấp từ HSK 3 đến HSK 6. HSK 1 và HSK 2 không thi nói.</p>
<table>
<thead><tr><th>Cấp</th><th>Bài thi nói</th><th>Thời gian (gồm chuẩn bị)</th></tr></thead>
<tbody>
<tr><td>HSK 3</td><td>8 câu nghe và nhắc lại, 5 câu nói theo tranh, 2 câu trả lời câu hỏi</td><td>Khoảng 15 phút</td></tr>
<tr><td>HSK 4</td><td>2 câu nghe và kể lại, 1 câu nói theo tranh, 2 câu trả lời câu hỏi</td><td>Khoảng 20 phút</td></tr>
<tr><td>HSK 5, HSK 6</td><td>2 câu nghe và kể lại, 1 câu nói theo tranh, 2 câu trả lời câu hỏi</td><td>Khoảng 23 phút</td></tr>
</tbody>
</table>
<p>Điểm cần để ý là HSK 3 chỉ yêu cầu <strong>nhắc lại</strong> câu vừa nghe, còn từ HSK 4 bạn phải <strong>kể lại</strong> bằng lời của mình. Khi đăng ký HSK 3-6, hãy hỏi điểm thi xem có phải đăng ký bài nói cùng lúc không, vì ở các đợt thi thử nghiệm năm 2026 đây là yêu cầu bắt buộc.</p>

<h2>Bao nhiêu điểm thì đạt HSK?</h2>
<ul>
<li><strong>HSK 1:</strong> từ 120/200 điểm.</li>
<li><strong>HSK 2, 3, 4:</strong> từ 180/300 điểm.</li>
<li><strong>HSK 5, 6:</strong> thang 300 điểm. Chúng tôi chưa thấy mức điểm đạt chính thức được công bố. Nhiều trường tự đặt mức điểm riêng, nên bạn cần xem yêu cầu của nơi nhận hồ sơ.</li>
<li><strong>Bài thi nói:</strong> từ 60/100 điểm.</li>
</ul>

<h2>Ôn theo cấu trúc mới như thế nào?</h2>
<ol>
<li><strong>Học đủ từ của cấp mình thi trước.</strong> Nếu mới bắt đầu, bạn có thể học theo <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1 chia theo chủ đề</a>.</li>
<li><strong>Nghe mỗi ngày 15-20 phút.</strong> Nghe một lần để lấy ý chính, nghe lần hai để bắt từ, rồi nhắc lại thành tiếng. Cách này luyện luôn phần nói của HSK 3.</li>
<li><strong>Tập viết theo đúng hình thức sẽ thi.</strong> Thi máy thì tập gõ, thi giấy thì tập viết tay.</li>
<li><strong>Bấm giờ khi làm đề.</strong> Với HSK 3, phần đọc có khoảng 30 phút cho 30 câu, tức là trung bình 1 phút một câu.</li>
<li><strong>Ghi lại câu sai theo từng phần.</strong> Sau 2-3 đề, bạn sẽ thấy mình mất điểm nhiều nhất ở đâu để ôn đúng chỗ đó.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Đang học giáo trình HSK 2.0 thì có phải học lại không?</h3>
<p>Không cần học lại từ đầu. Phần lớn từ cũ vẫn dùng, bạn chỉ cần bổ sung những từ còn thiếu và làm quen dạng bài mới.</p>
<h3>HSK 1 có cần biết viết chữ Hán không?</h3>
<p>Đề HSK 1 không có phần viết. Tuy vậy, nếu định thi tiếp HSK 2 thì nên tập viết sớm, vì HSK 2 đã có 10 câu điền chữ.</p>
<h3>Khi nào có đợt thi tiếp theo?</h3>
<p>Bạn xem ngày thi và hạn đăng ký tại bài <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK, HSKK năm 2027</a>.</p>

<blockquote>Số liệu tổng hợp ngày 23/12/2026 từ các bài phân tích đề mẫu HSK 3.0. Đơn vị tổ chức thi có thể điều chỉnh, bạn nên kiểm tra lại trên chinesetest.cn trước khi đăng ký.</blockquote>

<h2>Làm quen với đề trước ngày thi</h2>
<p>Bạn có thể vào <a href="/phong-thi">phòng thi ảo của HSK 360</a> để xem các đề đang có, hoặc học theo từng cấp trong <a href="/courses">khoá học HSK</a>. Muốn hiểu bức tranh chung, hãy đọc thêm <a href="/bai-viet/hsk-3-0-thay-doi-nguoi-hoc-can-biet">những thay đổi của HSK 3.0</a>.</p>
`;

// Mỗi từ: chữ|pinyin|nghĩa. Đủ 300 mục theo danh sách HSK 1 của đề cương 11/2025.
const GROUPS = [
  ['Chào hỏi và lịch sự', `你好|nǐ hǎo|xin chào
请|qǐng|mời, xin
请问|qǐngwèn|xin hỏi
谢谢|xièxie|cảm ơn
不客气|bú kèqi|không có gì
对不起|duìbuqǐ|xin lỗi
没关系|méi guānxi|không sao đâu
没事|méishì|không sao, không có việc gì
再见|zàijiàn|tạm biệt
喂|wèi|a lô`],
  ['Gia đình và mọi người', `爸爸|bàba|bố
妈妈|māma|mẹ
哥哥|gēge|anh trai
姐姐|jiějie|chị gái
弟弟|dìdi|em trai
妹妹|mèimei|em gái
儿子|érzi|con trai
女儿|nǚ'ér|con gái
孩子|háizi|trẻ con, con cái
家人|jiārén|người nhà
人|rén|người
大家|dàjiā|mọi người
朋友|péngyou|bạn bè
男朋友|nánpéngyou|bạn trai
女朋友|nǚpéngyou|bạn gái
小朋友|xiǎopéngyǒu|bạn nhỏ, em nhỏ
先生|xiānsheng|ông, anh (lịch sự)
女士|nǚshì|bà, chị (lịch sự)
男|nán|nam
女|nǚ|nữ
名字|míngzi|tên`],
  ['Đại từ và từ để hỏi', `我|wǒ|tôi
你|nǐ|bạn
您|nín|ngài, ông, bà (kính trọng)
他|tā|anh ấy
她|tā|cô ấy
它|tā|nó (vật, con vật)
我们|wǒmen|chúng tôi, chúng ta
你们|nǐmen|các bạn
他们|tāmen|họ
她们|tāmen|họ (toàn nữ)
它们|tāmen|chúng nó (vật, con vật)
们|men|hậu tố chỉ số nhiều
这|zhè|đây, này
这个|zhège|cái này
这些|zhèxiē|những cái này
这里|zhèlǐ|ở đây
这儿|zhèr|ở đây (khẩu ngữ)
这边|zhèbiān|bên này
那|nà|kia, đó
那个|nàge|cái kia
那些|nàxiē|những cái kia
那里|nàlǐ|ở kia
那儿|nàr|ở kia (khẩu ngữ)
那边|nàbiān|bên kia
有的|yǒude|có cái, có người
有些|yǒuxiē|có một số
谁|shéi / shuí|ai
什么|shénme|cái gì
哪|nǎ|nào
哪个|nǎge|cái nào
哪些|nǎxiē|những cái nào
哪里|nǎlǐ|ở đâu
哪儿|nǎr|ở đâu (khẩu ngữ)
几|jǐ|mấy
多少|duōshao|bao nhiêu
怎么|zěnme|thế nào, làm sao
怎么样|zěnmeyàng|như thế nào`],
  ['Số đếm, lượng từ và tiền', `零|líng|số 0
一|yī|một
二|èr|hai
两|liǎng|hai (đi với lượng từ)
三|sān|ba
四|sì|bốn
五|wǔ|năm
六|liù|sáu
七|qī|bảy
八|bā|tám
九|jiǔ|chín
十|shí|mười
百|bǎi|trăm
千|qiān|nghìn
半|bàn|nửa
一半|yíbàn|một nửa
第|dì|thứ (thứ nhất, thứ hai)
个|gè|cái, người (lượng từ chung)
本|běn|quyển
件|jiàn|chiếc (áo), việc
口|kǒu|nhân khẩu (đếm người nhà)
只|zhī|con (đếm con vật)
些|xiē|một vài, những
一些|yìxiē|một ít, một số
一点儿|yìdiǎnr|một chút
块|kuài|đồng (khẩu ngữ), miếng
元|yuán|đồng (nhân dân tệ)
钱|qián|tiền`],
  ['Thời gian', `年|nián|năm
月|yuè|tháng
日|rì|ngày
号|hào|ngày (trong tháng), số
天|tiān|ngày, trời
星期|xīngqī|tuần, thứ
星期日|xīngqīrì|Chủ nhật
星期天|xīngqītiān|Chủ nhật (khẩu ngữ)
今天|jīntiān|hôm nay
明天|míngtiān|ngày mai
昨天|zuótiān|hôm qua
今年|jīnnián|năm nay
明年|míngnián|sang năm
去年|qùnián|năm ngoái
早上|zǎoshang|buổi sáng sớm
上午|shàngwǔ|buổi sáng
中午|zhōngwǔ|buổi trưa
下午|xiàwǔ|buổi chiều
晚上|wǎnshang|buổi tối
白天|báitiān|ban ngày
现在|xiànzài|bây giờ
时候|shíhou|lúc, khi
时间|shíjiān|thời gian
点|diǎn|giờ
分|fēn|phút
分钟|fēnzhōng|phút (khoảng thời gian)
小时|xiǎoshí|tiếng đồng hồ
岁|suì|tuổi`],
  ['Ăn uống', `吃|chī|ăn
喝|hē|uống
饭|fàn|cơm, bữa ăn
菜|cài|món ăn, rau
米饭|mǐfàn|cơm trắng
面条儿|miàntiáor|mì sợi
面包|miànbāo|bánh mì
包子|bāozi|bánh bao
饺子|jiǎozi|sủi cảo
鸡蛋|jīdàn|trứng gà
牛奶|niúnǎi|sữa bò
茶|chá|trà
水|shuǐ|nước
水果|shuǐguǒ|hoa quả
苹果|píngguǒ|táo
早饭|zǎofàn|bữa sáng
午饭|wǔfàn|bữa trưa
晚饭|wǎnfàn|bữa tối
做饭|zuò fàn|nấu cơm
好吃|hǎochī|ngon
杯子|bēizi|cốc
饭店|fàndiàn|nhà hàng, khách sạn`],
  ['Địa điểm, phương hướng và đi lại', `家|jiā|nhà
国|guó|nước, quốc gia
中国|Zhōngguó|Trung Quốc
店|diàn|cửa hàng
商店|shāngdiàn|cửa hàng
超市|chāoshì|siêu thị
书店|shūdiàn|hiệu sách
房间|fángjiān|phòng
里|lǐ|trong
外|wài|ngoài
外边|wàibian|bên ngoài
上|shàng|trên, lên
下|xià|dưới, xuống
前|qián|trước
后|hòu|sau
边|biān|bên, phía
车|chē|xe
出租车|chūzūchē|taxi
火车|huǒchē|tàu hoả
飞机|fēijī|máy bay
开车|kāichē|lái xe
坐|zuò|ngồi, đi (xe, tàu)
去|qù|đi
来|lái|đến
到|dào|đến, tới
回|huí|về
住|zhù|ở, sống
在|zài|ở, tại, đang`],
  ['Học tập và công việc', `学校|xuéxiào|trường học
小学|xiǎoxué|trường tiểu học
中学|zhōngxué|trường trung học
大学|dàxué|đại học
老师|lǎoshī|thầy cô giáo
学生|xuéshēng|học sinh
小学生|xiǎoxuéshēng|học sinh tiểu học
中学生|zhōngxuéshēng|học sinh trung học
大学生|dàxuéshēng|sinh viên
同学|tóngxué|bạn cùng học
课|kè|bài, tiết học
上课|shàngkè|vào học, lên lớp
下课|xiàkè|tan học
上学|shàngxué|đi học
学|xué|học
学习|xuéxí|học tập
读|dú|đọc
读书|dúshū|đọc sách, đi học
写|xiě|viết
书|shū|sách
字|zì|chữ
汉字|Hànzì|chữ Hán
汉语|Hànyǔ|tiếng Hán
中文|Zhōngwén|tiếng Trung
问题|wèntí|câu hỏi, vấn đề
工作|gōngzuò|làm việc, công việc
公司|gōngsī|công ty
上班|shàngbān|đi làm
下班|xiàbān|tan làm
事|shì|việc`],
  ['Đồ vật và mua sắm', `东西|dōngxi|đồ, đồ vật
衣服|yīfu|quần áo
桌子|zhuōzi|bàn
椅子|yǐzi|ghế
手机|shǒujī|điện thoại di động
电话|diànhuà|điện thoại
打电话|dǎ diànhuà|gọi điện thoại
电脑|diànnǎo|máy tính
电视|diànshì|ti vi
买|mǎi|mua
卖|mài|bán
贵|guì|đắt
便宜|piányi|rẻ
穿|chuān|mặc, đi (giày)`],
  ['Thời tiết, sức khoẻ và giải trí', `天气|tiānqì|thời tiết
冷|lěng|lạnh
热|rè|nóng
雨|yǔ|mưa
下雨|xià yǔ|trời mưa
雪|xuě|tuyết
病|bìng|bệnh, ốm
生病|shēngbìng|bị ốm
看病|kànbìng|đi khám bệnh
医生|yīshēng|bác sĩ
医院|yīyuàn|bệnh viện
狗|gǒu|chó
猫|māo|mèo
电影|diànyǐng|phim
电影院|diànyǐngyuàn|rạp chiếu phim
歌|gē|bài hát
唱|chàng|hát
玩|wán|chơi
好玩儿|hǎowánr|vui, thú vị
好看|hǎokàn|đẹp, hay (xem)
好听|hǎotīng|hay, êm tai`],
  ['Động từ hay dùng', `是|shì|là
有|yǒu|có
没有|méiyǒu|không có, chưa
叫|jiào|tên là, gọi
做|zuò|làm
看|kàn|xem, nhìn
看见|kànjiàn|nhìn thấy
见|jiàn|gặp
听|tīng|nghe
听见|tīngjiàn|nghe thấy
说|shuō|nói
说话|shuōhuà|nói chuyện
问|wèn|hỏi
找|zhǎo|tìm
给|gěi|cho, đưa
开|kāi|mở, lái
想|xiǎng|muốn, nhớ, nghĩ
要|yào|muốn, cần
会|huì|biết (do học), sẽ
能|néng|có thể
可以|kěyǐ|có thể, được phép
知道|zhīdào|biết
认识|rènshi|quen biết
觉得|juéde|cảm thấy, cho rằng
爱|ài|yêu
喜欢|xǐhuan|thích
起床|qǐchuáng|thức dậy
睡|shuì|ngủ
睡觉|shuìjiào|đi ngủ
休息|xiūxi|nghỉ ngơi`],
  ['Tính từ, phó từ và trợ từ', `好|hǎo|tốt, khoẻ
大|dà|to
小|xiǎo|nhỏ
多|duō|nhiều
少|shǎo|ít
新|xīn|mới
早|zǎo|sớm
晚|wǎn|muộn
忙|máng|bận
对|duì|đúng
高兴|gāoxìng|vui
漂亮|piàoliang|xinh đẹp
很|hěn|rất
太|tài|quá
真|zhēn|thật
非常|fēicháng|vô cùng
有点儿|yǒudiǎnr|hơi (hơi mệt, hơi đắt)
一下|yíxià|một chút, thử một cái
都|dōu|đều
也|yě|cũng
还|hái|vẫn, còn
再|zài|lại, nữa
正在|zhèngzài|đang
不|bù|không
不要|búyào|đừng, không cần
和|hé|và
的|de|của
了|le|rồi (đã xảy ra, thay đổi)
吗|ma|không? (câu hỏi có/không)
呢|ne|thế còn...?
吧|ba|nhé, đi, chắc là`]
];

const words = GROUPS.map(([name, lines]) => [name, lines.split('\n').map((l) => l.split('|'))]);
const table = (rows) => `<table>
<thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th></tr></thead>
<tbody>
${rows.map(([h, p, v]) => `<tr><td>${zh(h)}</td><td>${p}</td><td>${v}</td></tr>`).join('\n')}
</tbody>
</table>`;
const NOTES = {
  'Đại từ và từ để hỏi': `<p>${zh('他')}, ${zh('她')}, ${zh('它')} đọc giống hệt nhau, chỉ khác khi viết. Lúc nghe, bạn phải dựa vào câu trước để biết đang nói về ai.</p>`,
  'Số đếm, lượng từ và tiền': `<p>Lỗi rất hay gặp là lẫn ${zh('二')} và ${zh('两')}. Đọc số, số điện thoại thì dùng ${zh('二')}. Đếm người, đếm vật thì dùng ${zh('两')}, ví dụ ${zh('两个人')} (hai người), ${zh('两本书')} (hai quyển sách).</p>`,
  'Thời gian': `<p>Thứ Hai đến thứ Bảy ghép ${zh('星期')} với số từ 1 đến 6: thứ Hai là ${zh('星期一')}, thứ Ba là ${zh('星期二')}. Người Việt dễ nhầm vì số bị lệch đi một.</p>`,
  'Động từ hay dùng': `<p>${zh('会')} là biết làm nhờ học, ${zh('能')} là có khả năng hoặc điều kiện để làm. Ví dụ: ${zh('我会开车。')} (Tôi biết lái xe.) và ${zh('我今天不能开车。')} (Hôm nay tôi không lái xe được.)</p>`,
  'Tính từ, phó từ và trợ từ': `<p>${zh('有点儿')} đứng trước tính từ và thường mang ý chê: ${zh('有点儿贵')} (hơi đắt). ${zh('一点儿')} đứng sau: ${zh('便宜一点儿')} (rẻ hơn một chút).</p>`
};

const tuVung = `
<p>Danh sách <strong>từ vựng HSK 1</strong> theo đề cương HSK 3.0 có 300 từ, gấp đôi 150 từ của bản cũ. Bài này chia đủ 300 từ thành 12 chủ đề, có pinyin và nghĩa tiếng Việt, kèm mẫu câu và kế hoạch học trong 6 tuần để bạn không phải học thuộc theo bảng chữ cái.</p>

<h2>Từ vựng HSK 1 bản mới có gì khác?</h2>
<ul>
<li><strong>Nhiều từ hơn:</strong> 300 từ thay vì 150 từ như HSK 2.0.</li>
<li><strong>Có thêm nhiều từ đời thường:</strong> ${zh('手机')} (điện thoại), ${zh('超市')} (siêu thị), ${zh('面包')} (bánh mì), ${zh('包子')} (bánh bao).</li>
<li><strong>Nhiều từ dễ đoán theo cụm:</strong> biết ${zh('饭')} là học nhanh được ${zh('早饭')}, ${zh('午饭')}, ${zh('晚饭')}, ${zh('米饭')}.</li>
<li><strong>Đề HSK 1 chỉ có nghe và đọc:</strong> bạn cần nghe ra và nhận được mặt chữ, chưa phải viết tay. Xem chi tiết ở bài <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a>.</li>
</ul>

<h2>300 từ vựng HSK 1 theo 12 chủ đề</h2>
${words.map(([name, rows], i) => `<h3>${i + 1}. ${name} (${rows.length} từ)</h3>\n${NOTES[name] || ''}\n${table(rows)}`).join('\n')}

<h2>12 mẫu câu chỉ dùng từ HSK 1</h2>
<p>Học từ trong câu sẽ nhớ lâu hơn học từng từ rời. Bạn hãy đọc to từng câu, rồi thay từ để tạo câu của mình.</p>
<ul>
<li>${zh('你叫什么名字？')} Nǐ jiào shénme míngzi? (Bạn tên là gì?)</li>
<li>${zh('认识你很高兴。')} Rènshi nǐ hěn gāoxìng. (Rất vui được làm quen với bạn.)</li>
<li>${zh('你家有几口人？')} Nǐ jiā yǒu jǐ kǒu rén? (Nhà bạn có mấy người?)</li>
<li>${zh('今天星期几？')} Jīntiān xīngqī jǐ? (Hôm nay là thứ mấy?)</li>
<li>${zh('现在几点？')} Xiànzài jǐ diǎn? (Bây giờ là mấy giờ?)</li>
<li>${zh('我想喝茶。')} Wǒ xiǎng hē chá. (Tôi muốn uống trà.)</li>
<li>${zh('这个多少钱？')} Zhège duōshao qián? (Cái này bao nhiêu tiền?)</li>
<li>${zh('太贵了，便宜一点儿吧。')} Tài guì le, piányi yìdiǎnr ba. (Đắt quá, rẻ hơn chút đi.)</li>
<li>${zh('请问，医院在哪儿？')} Qǐngwèn, yīyuàn zài nǎr? (Xin hỏi, bệnh viện ở đâu?)</li>
<li>${zh('我坐出租车去。')} Wǒ zuò chūzūchē qù. (Tôi đi bằng taxi.)</li>
<li>${zh('我会说一点儿汉语。')} Wǒ huì shuō yìdiǎnr Hànyǔ. (Tôi biết nói một chút tiếng Trung.)</li>
<li>${zh('明天下雨，不要去了。')} Míngtiān xià yǔ, búyào qù le. (Ngày mai trời mưa, đừng đi nữa.)</li>
</ul>

<h2>Kế hoạch học 300 từ trong 6 tuần</h2>
<table>
<thead><tr><th>Tuần</th><th>Việc cần làm</th></tr></thead>
<tbody>
<tr><td>Tuần 1</td><td>Nhóm 1, 2, 3: chào hỏi, gia đình, đại từ (68 từ)</td></tr>
<tr><td>Tuần 2</td><td>Nhóm 4, 5: số đếm, thời gian (56 từ)</td></tr>
<tr><td>Tuần 3</td><td>Nhóm 6, 7: ăn uống, địa điểm và đi lại (50 từ)</td></tr>
<tr><td>Tuần 4</td><td>Nhóm 8, 9, 10: học tập, mua sắm, thời tiết và giải trí (65 từ)</td></tr>
<tr><td>Tuần 5</td><td>Nhóm 11, 12: động từ, tính từ và trợ từ (61 từ)</td></tr>
<tr><td>Tuần 6</td><td>Ôn cả 300 từ, làm đề thử và học lại những từ còn quên</td></tr>
</tbody>
</table>
<p>Mỗi ngày học khoảng 10-14 từ mới, 5 ngày một tuần, hai ngày còn lại để ôn. Mỗi từ nên ôn lại sau 1 ngày, 3 ngày và 7 ngày. Từ nào quên thì đưa về lại danh sách của ngày hôm sau.</p>

<h2>Ba lỗi hay gặp khi học từ vựng HSK 1</h2>
<ol>
<li><strong>Chỉ nhìn pinyin, không nhìn chữ.</strong> Hãy che pinyin đi khi ôn, vì phần đọc kiểm tra xem bạn có nhận ra chữ không.</li>
<li><strong>Bỏ qua thanh điệu.</strong> ${zh('买')} (mǎi, mua) và ${zh('卖')} (mài, bán) chỉ khác nhau ở thanh. Nghe sai là hiểu ngược.</li>
<li><strong>Dùng danh sách từ cũ.</strong> Danh sách 150 từ của HSK 2.0 thiếu một nửa so với bản mới.</li>
</ol>

<blockquote>Danh sách theo đề cương HSK 3.0 công bố tháng 11/2025, đối chiếu ngày 23/12/2026. Pinyin và nghĩa được chọn theo cách dùng phổ biến nhất ở trình độ HSK 1.</blockquote>

<h2>Luyện 300 từ này bằng bài tập tương tác</h2>
<p>Trong <a href="/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c">khoá học HSK 1 của HSK 360</a>, từ mới được luyện qua bài tập nghe, đọc và ghép câu theo từng bài. Khi đã học xong, bạn thử sức ở <a href="/phong-thi">phòng thi ảo</a> và chọn ngày thi trong <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK 2027</a>.</p>
`;

const posts = [
  {
    slug: 'cau-truc-de-thi-hsk-3-0', cover: 'cau-truc-de-thi-hsk-3-0.jpg', category: NEWS,
    title: 'Cấu trúc đề thi HSK 3.0 từ cấp 1 đến cấp 6: số câu, thời gian, điểm đạt',
    seoTitle: 'Cấu trúc đề thi HSK 3.0 cấp 1-6: số câu, điểm đạt',
    description: 'Cấu trúc đề thi HSK 3.0 từ cấp 1 đến cấp 6: số câu nghe, đọc, viết, thời gian làm bài, phần thi nói, điểm đạt và cách ôn theo đề mới.',
    focusKeyword: 'cấu trúc đề thi HSK', coverAlt: 'Cấu trúc đề thi HSK 3.0 cấp 1 đến cấp 6', content: cauTruc,
    art: { badge: 'HSK 3.0', title: ['Cấu trúc đề thi', 'HSK cấp 1-6'], sub: 'Số câu · thời gian · điểm đạt', hanzi: '考' }
  },
  {
    slug: 'tu-vung-hsk-1-theo-chu-de', cover: 'tu-vung-hsk-1-theo-chu-de.jpg', category: VOCAB,
    title: '300 từ vựng HSK 1 (HSK 3.0) theo chủ đề, có pinyin và nghĩa tiếng Việt',
    seoTitle: '300 từ vựng HSK 1 mới theo chủ đề, có pinyin',
    description: 'Trọn bộ 300 từ vựng HSK 1 theo chuẩn HSK 3.0, chia 12 chủ đề, có pinyin và nghĩa tiếng Việt, kèm mẫu câu và kế hoạch học 6 tuần.',
    focusKeyword: 'từ vựng HSK 1', coverAlt: '300 từ vựng HSK 1 theo chủ đề', content: tuVung,
    art: { badge: 'Từ vựng HSK 1', title: ['300 từ vựng', 'HSK 1 bản mới'], sub: '12 chủ đề · pinyin · nghĩa tiếng Việt', hanzi: '词' }
  }
];

module.exports = { posts, categories, words };
