/** Ngày 30/12/2026: seri Chinh phục HSK 3 ngày 5 (HSKK sơ cấp và thi nói HSK 3, 10 câu hỏi luyện nói, 会 能 可以) + bài viết theo bài học HSK 1 bài 10, 11. */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const HSK1 = 'Học HSK 1 theo từng bài';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const vocab = (rows) => table(['Chữ Hán', 'Pinyin', 'Nghĩa'], rows.map(([h, p, v]) => [zh(h), p, v]));
const dialogue = (rows) => rows.map(([who, h, p, v]) => `<p><strong>${who}:</strong> ${zh(h)}<br>${p}<br><em>${v}</em></p>`).join('\n');

const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const COURSE1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const LESSON10 = '/lessons/48847b21-0080-4aff-8d5d-caf42976d575';
const LESSON11 = '/lessons/97f9cf81-d710-4d96-920b-9cd0d0264559';
const LESSON12 = '/lessons/c8d531b3-a9cc-4539-99f3-7f3d7f164ae7';
const OLD10 = '/lessons/1b7b0ca3-580a-4763-8794-5063c0a92706';
const OLD11 = '/lessons/15a4ad54-d053-48af-9121-8a4c8b77de58';

const hskk = `
<p><strong>HSKK sơ cấp</strong> là bài thi nói đi cùng HSK 3 trong nhiều năm. Nay ai thi HSK 3 theo đề mới (HSK 3.0) thì làm bài thi nói HSK 3, chỉ 15 câu thay vì 27. Nếu bạn đang ôn theo sách cũ, đừng vội bỏ: dưới đây là chỗ giống, chỗ khác, phần nào dùng tiếp được và lịch ôn 10 ngày.</p>

<h2>HSKK sơ cấp và bài thi nói HSK 3 mới khác gì?</h2>
${table(['', 'Bản cũ', 'Thi nói HSK 3 mới'], [
    ['Số câu', '27', '15'],
    ['Phần 1', '15 câu nghe và nhắc lại', '8 câu nghe và nhắc lại'],
    ['Phần 2', '10 câu nghe và trả lời ngắn', '5 tranh, nói 1 đến 2 câu mỗi tranh'],
    ['Phần 3', '2 câu trả lời thành đoạn', '2 câu trả lời thành đoạn, 1,5 phút mỗi câu'],
    ['Chuẩn bị', '7 phút', 'khoảng 6 phút'],
    ['Điểm đạt', '60/100', '60/100']
  ])}
<p>Nói gọn: <strong>bỏ phần nghe rồi trả lời ngắn, thêm phần nhìn tranh.</strong> Phần đầu và phần cuối giữ nguyên kiểu, chỉ ít câu hơn.</p>
<p>Nguồn: <a href="https://gjjyxy.gzhu.edu.cn/info/1045/2123.htm">Đại học Quảng Châu</a> (bản cũ, tiếng Trung), <a href="https://graphchinese.com/hsk-3-0-speaking-test">Graph Chinese</a> và <a href="https://hsk3prep.com/hsk-3-0-speaking-test/">HSK3Prep</a> (bản mới, tiếng Anh), xem ngày 30/12/2026.</p>

<h2>Bạn cần thi bài nào?</h2>
<ul>
<li><strong>Đăng ký HSK 3 theo đề mới:</strong> ôn theo cấu trúc 15 câu.</li>
<li><strong>Trường hoặc công ty ghi rõ "HSKK sơ cấp":</strong> hỏi lại nơi nhận xem họ có nhận điểm thi nói HSK 3 mới không. Đừng tự đoán.</li>
<li><strong>Đã có chứng chỉ cũ:</strong> điểm có giá trị 2 năm từ ngày thi.</li>
</ul>
<p>Phần nói có bắt buộc đăng ký cùng phần viết hay không còn tuỳ điểm thi, nên hãy hỏi nơi bạn nộp hồ sơ. Ngày thi xem ở bài <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK, HSKK 2027</a>.</p>

<h2>Ôn sách cũ thì giữ phần nào?</h2>
<h3>Giữ: nghe và nhắc lại</h3>
<p>Dạng này y như cũ. Nghe theo cụm, đừng nhớ từng chữ. Thử ngay câu này, chia ba cụm rồi nói liền:</p>
<p>${zh('我朋友 / 下个星期 / 要去北京。')} Wǒ péngyou / xià ge xīngqī / yào qù Běijīng. (Bạn tôi tuần sau sẽ đi Bắc Kinh.)</p>
<h3>Đổi: nghe trả lời ngắn thành nhìn tranh</h3>
<p>Lấy ảnh trong điện thoại ra tập, mỗi ảnh 15 giây, theo khung <strong>ai, đang làm gì, thấy thế nào</strong>:</p>
<p>${zh('一个女孩子正在打电话，她笑了，看起来很高兴。')} Yí ge nǚháizi zhèngzài dǎ diànhuà, tā xiào le, kàn qǐlái hěn gāoxìng. (Một cô gái đang gọi điện, cô ấy cười, trông rất vui.)</p>
<h3>Giữ và nói dài hơn: trả lời thành đoạn</h3>
<p>Câu hỏi vẫn là chuyện của bạn: gia đình, sở thích, việc học. Khác ở chỗ bạn có 1,5 phút nên cần đủ ý: trả lời thẳng, lý do, ví dụ, cảm nghĩ. Luyện với <a href="/bai-viet/de-thi-noi-hsk-3">10 câu hỏi có gợi ý và bài mẫu</a>.</p>

<h2>Lịch ôn 10 ngày</h2>
${table(['Ngày', 'Việc cần làm', 'Thời gian'], [
    ['1-3', 'Nhắc lại 10 câu mỗi ngày, ghi âm rồi so với bản gốc', '15 phút'],
    ['4-6', 'Nói theo 5 bức ảnh, mỗi ảnh 15 giây', '15 phút'],
    ['7-9', 'Mỗi ngày 2 câu hỏi, nói đủ 1,5 phút', '20 phút'],
    ['10', 'Làm trọn 15 câu, bấm giờ như thi thật', '15 phút']
  ])}

<h2>4 lỗi mất điểm dễ tránh</h2>
<ol>
<li><strong>Nói khi chưa có tín hiệu.</strong> Đợi tiếng báo rồi mới nói, nếu không máy ghi thiếu đầu câu.</li>
<li><strong>Nói quá nhỏ.</strong> Phòng thi nhiều người cùng nói, bạn hãy nói rõ và đều.</li>
<li><strong>Sai một từ thì quay lại từ đầu.</strong> Cứ nói tiếp, đừng để hết giờ giữa câu.</li>
<li><strong>Học thuộc nguyên bài.</strong> Đổi câu hỏi một chút là bí. Hãy thuộc khung ý.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>HSKK sơ cấp tương đương HSK mấy?</h3>
<p>Theo hệ cũ, bài này đi với HSK 1 và 2, nhưng nhiều nơi ở Việt Nam yêu cầu thi cùng HSK 3. Ở bản mới, bài nói đi theo từng cấp từ HSK 3 đến HSK 6 nên không còn phải đoán.</p>
<h3>Thi trong bao lâu?</h3>
<p>Bản cũ khoảng 17 đến 20 phút tuỳ cách tính giờ chuẩn bị. Bài nói HSK 3 mới khoảng 15 phút.</p>
<h3>Người yếu phát âm nên bắt đầu từ đâu?</h3>
<p>Từ phần nhắc lại, vì bạn có bản gốc để so. Cách làm chi tiết từng phần có ở bài <a href="/bai-viet/thi-noi-hsk-3">thi nói HSK 3</a>. Muốn có người nghe và sửa từng câu, xem <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>.</p>
`;

const ASK = [
  ['请介绍一下你的一个好朋友。', 'Hãy giới thiệu một người bạn thân.', 'tên, quen khi nào, tính cách, hay làm gì cùng nhau', '我们认识…年了 (quen nhau ... năm rồi)'],
  ['你每天怎么去上班或者上学？', 'Hằng ngày bạn đi làm hoặc đi học thế nào?', 'đi bằng gì, mất bao lâu, vì sao chọn cách đó', '从我家到…要…分钟 (từ nhà tôi đến ... mất ... phút)'],
  ['你最喜欢哪个季节？为什么？', 'Bạn thích mùa nào nhất? Vì sao?', 'mùa nào, thời tiết, hay làm gì', '…的时候，天气… (khi ..., thời tiết ...)'],
  ['你生病的时候怎么办？', 'Khi bị ốm bạn làm thế nào?', 'nghỉ, uống thuốc, khi nào đi khám', '如果…就… (nếu ... thì ...)'],
  ['说一说你的房间。', 'Nói về căn phòng của bạn.', 'to hay nhỏ, có gì, thích chỗ nào nhất', '…的旁边有… (bên cạnh ... có ...)'],
  ['你喜欢在家吃饭还是在饭店吃饭？', 'Bạn thích ăn ở nhà hay ăn ở quán?', 'chọn một, lý do, thỉnh thoảng thì sao', '比起来，我更喜欢… (so ra tôi thích ... hơn)'],
  ['你去过哪儿旅游？', 'Bạn từng đi du lịch ở đâu?', 'nơi nào, đi với ai, ăn gì, xem gì', '我去过… (tôi từng đến ...)'],
  ['你学汉语的时候，什么最难？', 'Khi học tiếng Trung, điều gì khó nhất?', 'cái khó, ví dụ, cách bạn vượt qua', '对我来说，…最难 (với tôi ... khó nhất)'],
  ['你常常用手机做什么？', 'Bạn hay dùng điện thoại làm gì?', '3 việc, mỗi ngày bao lâu, tốt hay không', '除了…以外，我还… (ngoài ..., tôi còn ...)'],
  ['说一件让你高兴的事。', 'Kể một chuyện làm bạn vui.', 'khi nào, ở đâu, chuyện gì, cảm thấy sao', '那天我非常高兴，因为… (hôm đó tôi rất vui vì ...)']
];
const tagZh = (s) => s.replace(/[\u4e00-\u9fff]+/g, (m) => zh(m));
const askHtml = ASK.map(([q, vi, idea, line], i) => `<li><strong>${zh(q)}</strong><br>${vi}<br><strong>Ý cần có:</strong> ${idea}.<br><strong>Câu nên dùng:</strong> ${tagZh(line)}.</li>`).join('\n');

const deNoi = `
<p>Phần cuối trong <strong>đề thi nói HSK 3</strong> mới có 2 câu hỏi. Bạn được chuẩn bị khoảng 3 phút và nói 1,5 phút cho mỗi câu. Không ai đoán trúng câu hỏi, nhưng chủ đề thì quen: người thân, việc hằng ngày, sở thích. Bài này có 10 câu luyện tập kèm gợi ý, 2 bài mẫu đủ pinyin và một đề tự luyện 15 câu.</p>

<h2>Trả lời theo khung 4 bước</h2>
${table(['Bước', 'Nói gì', 'Câu mở'], [
    ['1. Trả lời thẳng', 'Một câu, đúng câu hỏi', zh('我最喜欢…')],
    ['2. Lý do', '2 lý do', zh('因为… / 还有…')],
    ['3. Ví dụ', 'Một chuyện có thật của bạn', zh('比如上个星期…')],
    ['4. Cảm nghĩ', 'Một câu kết', zh('所以我觉得…')]
  ])}
<p><strong>Mẹo:</strong> trong 3 phút chuẩn bị, chỉ ghi 8 đến 10 từ khoá. Viết cả câu là không kịp, mà khi đọc lên nghe cũng cứng.</p>

<h2>10 câu hỏi luyện cho đề thi nói HSK 3</h2>
<p>Đây là câu do HSK 360 tự soạn theo dạng của đề mẫu, không phải câu hỏi thi thật.</p>
<ol>
${askHtml}
</ol>

<h2>Bài mẫu 1: giới thiệu một người bạn</h2>
<p>${zh('我最好的朋友叫小兰。我们认识八年了，她是我的高中同学。小兰个子不高，头发很长，很爱笑。我喜欢她，因为她很热情，常常帮助别人。比如上个月我生病了，她下班以后给我买药，还给我做饭。周末我们常常一起去喝咖啡，一边喝一边聊天。虽然我们现在都很忙，但是每个星期都见面。我觉得有一个这样的朋友，真的很幸福。')}</p>
<p>Wǒ zuì hǎo de péngyou jiào Xiǎolán. Wǒmen rènshi bā nián le, tā shì wǒ de gāozhōng tóngxué. Xiǎolán gèzi bù gāo, tóufa hěn cháng, hěn ài xiào. Wǒ xǐhuan tā, yīnwèi tā hěn rèqíng, chángcháng bāngzhù biérén. Bǐrú shàng ge yuè wǒ shēngbìng le, tā xiàbān yǐhòu gěi wǒ mǎi yào, hái gěi wǒ zuòfàn. Zhōumò wǒmen chángcháng yìqǐ qù hē kāfēi, yìbiān hē yìbiān liáotiān. Suīrán wǒmen xiànzài dōu hěn máng, dànshì měi ge xīngqī dōu jiànmiàn. Wǒ juéde yǒu yí ge zhèyàng de péngyou, zhēn de hěn xìngfú.</p>
<p><em>Bạn thân nhất của tôi tên là Tiểu Lan. Chúng tôi quen nhau 8 năm rồi, bạn ấy là bạn học cấp ba của tôi. Tiểu Lan không cao, tóc dài, hay cười. Tôi quý bạn ấy vì bạn ấy nhiệt tình, hay giúp người khác. Ví dụ tháng trước tôi ốm, tan làm bạn ấy mua thuốc và còn nấu cơm cho tôi. Cuối tuần chúng tôi hay đi uống cà phê, vừa uống vừa trò chuyện. Tuy giờ ai cũng bận nhưng tuần nào cũng gặp. Tôi thấy có một người bạn như thế thật hạnh phúc.</em></p>

<h2>Bài mẫu 2: tiếng Trung khó nhất ở đâu?</h2>
<p>${zh('对我来说，汉字最难。因为汉字很多，有的字长得很像，我常常写错。比如“买”和“卖”，我以前总是记不住。后来我想了一个办法：每天写十个字，睡觉以前再看一遍。现在我认识的汉字越来越多了，上个星期我还看懂了一个中文菜单，特别高兴。所以我觉得，汉字虽然难，但是每天学一点儿，就不怕了。')}</p>
<p>Duì wǒ lái shuō, Hànzì zuì nán. Yīnwèi Hànzì hěn duō, yǒude zì zhǎng de hěn xiàng, wǒ chángcháng xiěcuò. Bǐrú "mǎi" hé "mài", wǒ yǐqián zǒngshì jì bu zhù. Hòulái wǒ xiǎngle yí ge bànfǎ: měi tiān xiě shí ge zì, shuìjiào yǐqián zài kàn yí biàn. Xiànzài wǒ rènshi de Hànzì yuè lái yuè duō le, shàng ge xīngqī wǒ hái kàndǒngle yí ge Zhōngwén càidān, tèbié gāoxìng. Suǒyǐ wǒ juéde, Hànzì suīrán nán, dànshì měi tiān xué yìdiǎnr, jiù bú pà le.</p>
<p><em>Với tôi chữ Hán khó nhất, vì chữ rất nhiều, có chữ trông rất giống nhau nên tôi hay viết sai. Như chữ "mua" và "bán", trước đây tôi nhớ mãi không được. Sau đó tôi nghĩ ra một cách: mỗi ngày viết 10 chữ, trước khi ngủ xem lại một lượt. Giờ tôi biết ngày càng nhiều chữ, tuần trước còn đọc hiểu một thực đơn tiếng Trung, vui lắm. Cho nên tôi thấy chữ Hán tuy khó, nhưng mỗi ngày học một chút thì không sợ nữa.</em></p>
<p>Đọc chậm, mỗi bài trên khoảng 1 phút. Muốn đủ 1,5 phút, bạn kể thêm một ví dụ ở bước 3.</p>

<h2>Đề tự luyện 15 câu, bấm giờ 15 phút</h2>
<h3>Phần 1: nhắc lại 8 câu</h3>
<p>Nhờ người khác đọc, hoặc ghi âm sẵn rồi mở nghe một lần.</p>
<ol>
<li>${zh('你的手机在桌子上。')}</li>
<li>${zh('今天比昨天冷一点儿。')}</li>
<li>${zh('请把门关上。')}</li>
<li>${zh('我还没吃早饭呢。')}</li>
<li>${zh('他跑得非常快。')}</li>
<li>${zh('这个周末我要去爬山。')}</li>
<li>${zh('她一边走路一边听歌。')}</li>
<li>${zh('下课以后我们去图书馆。')}</li>
</ol>
<h3>Phần 2: nói theo 5 tranh</h3>
<p>Mở điện thoại, chọn 5 ảnh: một người đang ăn, một con vật, một cửa hàng, một người đang chơi thể thao, một ảnh chụp trời mưa. Mỗi ảnh nói 15 giây.</p>
<h3>Phần 3: trả lời 2 câu</h3>
<p>Bốc thăm 2 câu trong 10 câu ở trên. Ghi âm lại.</p>

<h2>Tự chấm sau khi ghi âm</h2>
<ul>
<li>Có trả lời thẳng ngay câu đầu không?</li>
<li>Có đủ lý do và một ví dụ không?</li>
<li>Có chỗ nào im quá 3 giây không?</li>
<li>Người khác nghe có hiểu mà không cần nhìn chữ không?</li>
</ul>
<p>Mỗi câu "không" là một việc cần sửa cho lần nói sau. Đừng sửa cả bốn cùng lúc.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Nói chưa hết 1,5 phút có sao không?</h3>
<p>Nên nói gần đủ giờ. Hết ý thì thêm ví dụ, đừng lặp lại câu đã nói.</p>
<h3>Bịa chuyện có được không?</h3>
<p>Được. Bài thi nghe cách bạn nói, không kiểm tra chuyện thật hay không. Nhưng chuyện thật dễ nhớ hơn.</p>
<h3>Đề thi nói HSK 3 gồm mấy phần?</h3>
<p>Ba phần: nhắc lại, nhìn tranh, trả lời câu hỏi. Cách làm từng phần ở bài <a href="/bai-viet/thi-noi-hsk-3">thi nói HSK 3</a>. Đang học theo sách cũ thì xem <a href="/bai-viet/hskk-so-cap-va-thi-noi-hsk-3">HSKK sơ cấp khác gì bài mới</a>. Thêm từ để nói thì học <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const hui = `
<p>Tiếng Việt nói "có thể" cho mọi chuyện: có thể bơi, có thể đi, có thể ngồi đây. Tiếng Trung thì chia ba. Muốn <strong>phân biệt 会 能 可以</strong>, bạn hỏi một câu: chuyện này là <strong>học mà biết</strong>, <strong>đủ sức làm</strong> hay <strong>được cho phép</strong>? Bài này có bảng so sánh, 4 cái bẫy và 12 câu bài tập có giải thích.</p>

<h2>Bảng so sánh 会, 能 và 可以</h2>
${table(['Chữ', 'Nghĩa chính', 'Ví dụ'], [
    [zh('会') + ' huì', 'biết làm, nhờ đã học', zh('我会开车。')],
    [zh('能') + ' néng', 'đủ sức, đủ điều kiện', zh('我今天能开车。')],
    [zh('可以') + ' kěyǐ', 'được phép', zh('这儿可以停车。')]
  ])}
<p><strong>Câu thần chú:</strong> ${zh('会')} ở trong đầu (đã học), ${zh('能')} ở sức mình (làm nổi), ${zh('可以')} ở người khác (cho phép).</p>

<h2>会: học rồi nên biết</h2>
<ul>
<li>${zh('她会说汉语。')} Tā huì shuō Hànyǔ. (Cô ấy biết nói tiếng Trung.)</li>
<li>${zh('我不会游泳。')} Wǒ bú huì yóuyǒng. (Tôi không biết bơi.)</li>
</ul>
<p>${zh('会')} còn có nghĩa thứ hai là <strong>sẽ, chắc sẽ</strong>: ${zh('明天会下雨。')} Míngtiān huì xiàyǔ. (Ngày mai sẽ mưa.)</p>

<h2>能: đủ sức, đủ điều kiện</h2>
<ul>
<li>${zh('我一次能吃三十个饺子。')} Wǒ yí cì néng chī sānshí ge jiǎozi. (Tôi ăn một lần được 30 cái sủi cảo.) Có con số thì dùng ${zh('能')}.</li>
<li>${zh('他的脚好了，能走路了。')} Tā de jiǎo hǎo le, néng zǒulù le. (Chân anh ấy khỏi rồi, đi lại được rồi.)</li>
</ul>

<h2>可以: được phép</h2>
<ul>
<li>${zh('我可以坐这儿吗？')} Wǒ kěyǐ zuò zhèr ma? (Tôi ngồi đây được không?)</li>
<li>${zh('你可以用我的词典。')} Nǐ kěyǐ yòng wǒ de cídiǎn. (Bạn dùng từ điển của tôi được.)</li>
</ul>
<p>Khi xin phép, ${zh('能…吗')} và ${zh('可以…吗')} đều được.</p>

<h2>4 cái bẫy hay gặp</h2>
<h3>Bẫy 1: biết bơi mà hôm nay không bơi được</h3>
<p>${zh('我会游泳，但是今天感冒了，不能游。')} Wǒ huì yóuyǒng, dànshì jīntiān gǎnmào le, bù néng yóu. (Tôi biết bơi, nhưng hôm nay bị cảm nên không bơi được.) Kỹ năng vẫn còn nên là ${zh('会')}, điều kiện không có nên là ${zh('不能')}.</p>
<h3>Bẫy 2: cấm thì nói thế nào?</h3>
<p>${zh('这儿不能抽烟')} và ${zh('这儿不可以抽烟')} đều đúng (chỗ này không được hút thuốc). Không dùng ${zh('不会')}: ${zh('不会抽烟')} là "không biết hút".</p>
<h3>Bẫy 3: "tôi không đi được" không phải 不可以去</h3>
<p>Bận nên không đi được là ${zh('我有事，不能去。')} Nói ${zh('不可以去')} nghe như có ai cấm bạn.</p>
<h3>Bẫy 4: 很会 là khen</h3>
<p>${zh('她很会做饭。')} Tā hěn huì zuòfàn. (Cô ấy nấu ăn rất giỏi.) ${zh('很会')} là khéo, giỏi. Còn ${zh('很能吃')} là ăn được rất nhiều.</p>

<h2>Hội thoại có đủ ba chữ</h2>
<p>Đoạn này do HSK 360 tự viết. Đọc to hai lần rồi thử giải thích vì sao dùng từng chữ.</p>
${dialogue([
    ['A', '你会骑自行车吗？', 'Nǐ huì qí zìxíngchē ma?', 'Bạn biết đi xe đạp không?'],
    ['B', '会，我一天能骑三十公里。', 'Huì, wǒ yì tiān néng qí sānshí gōnglǐ.', 'Biết, một ngày tôi đạp được 30 cây số.'],
    ['A', '太好了！我可以借你的车吗？', 'Tài hǎo le! Wǒ kěyǐ jiè nǐ de chē ma?', 'Hay quá! Tôi mượn xe của bạn được không?'],
    ['B', '可以，但是你会骑吗？', 'Kěyǐ, dànshì nǐ huì qí ma?', 'Được, nhưng bạn có biết đi không?'],
    ['A', '不会……', 'Bú huì...', 'Không biết...']
  ])}

<h2>Bài tập phân biệt 会 能 可以 có đáp án</h2>
<p><strong>A. Điền 会, 能 hoặc 可以</strong></p>
<ol>
<li>${zh('弟弟三岁了，')}（　）${zh('说很多话了，可是还不')}（　）${zh('写字。')}</li>
<li>${zh('老师，我')}（　）${zh('问一个问题吗？')}</li>
<li>${zh('这个教室')}（　）${zh('坐五十个人。')}</li>
<li>${zh('你')}（　）${zh('打乒乓球吗？没学过。')}</li>
<li>${zh('别担心，他')}（　）${zh('来的。')}</li>
<li>${zh('我明天要上班，不')}（　）${zh('去机场接你。')}</li>
<li>${zh('图书馆里不')}（　）${zh('大声说话。')}</li>
<li>${zh('他很')}（　）${zh('唱歌，大家都喜欢听。')}</li>
</ol>
<p><strong>B. Dịch sang tiếng Trung</strong></p>
<ol start="9">
<li>Tôi biết lái xe, nhưng hôm nay uống rượu rồi, không lái được.</li>
<li>Tôi thử chiếc áo này được không?</li>
<li>Ngày mai có lạnh không?</li>
<li>Anh ấy một phút viết được 20 chữ Hán.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('会')}, ${zh('会')}: đều là kỹ năng tập mà có. Chỗ đầu dùng ${zh('能')} cũng được.</li>
<li>${zh('可以')} hoặc ${zh('能')}: xin phép.</li>
<li>${zh('能')}: sức chứa, có con số. ${zh('可以')} cũng được.</li>
<li>${zh('会')}: câu sau nói "chưa từng học".</li>
<li>${zh('会')}: chắc sẽ đến.</li>
<li>${zh('能')}: vướng việc, thiếu điều kiện.</li>
<li>${zh('能')} hoặc ${zh('可以')}: cấm.</li>
<li>${zh('会')}: ${zh('很会')} là giỏi.</li>
<li>${zh('我会开车，但是今天喝酒了，不能开。')}</li>
<li>${zh('我可以试试这件衣服吗？')}</li>
<li>${zh('明天会冷吗？')}</li>
<li>${zh('他一分钟能写二十个汉字。')}</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Trả lời ngắn thế nào?</h3>
<p>Hỏi chữ nào đáp chữ đó: ${zh('你会吗？会。')} ${zh('可以吗？可以。')} Từ chối nhẹ nhàng thì nói ${zh('不好意思，不行。')}</p>
<h3>Đủ ba chữ xuất hiện ở đâu trong đề HSK 3?</h3>
<p>Hay gặp ở phần nghe và điền từ. Bạn luyện thêm <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a>, rồi xem tiếp các cặp dễ nhầm: <a href="/bai-viet/phan-biet-haishi-va-huozhe">${zh('还是')} và ${zh('或者')}</a>, <a href="/bai-viet/phan-biet-bu-va-mei-trong-tieng-trung">${zh('不')} và ${zh('没')}</a>.</p>
<h3>Học từ đầu thì bắt đầu ở bài nào?</h3>
<p>${zh('会')} có trong <a href="/bai-viet/hsk-1-bai-5">HSK 1 bài 5</a>, ${zh('能')} trong <a href="/bai-viet/hsk-1-bai-8">HSK 1 bài 8</a>.</p>
`;

const bai10 = `
<p><strong>HSK 1 bài 10</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('这儿的苹果真便宜')}, nghĩa là "Táo ở đây thật rẻ". Học xong bạn đi mua đồ được: hỏi giá, hiểu số tiền, khen rẻ, chê đắt. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON10}">bài học tương tác ${zh('这儿的苹果真便宜')}</a>.</p>

<h2>Từ vựng HSK 1 bài 10</h2>
<h3>Đi mua đồ</h3>
${vocab([
    ['钱', 'qián', 'tiền'],
    ['块', 'kuài', 'tệ (khi nói)'],
    ['元', 'yuán', 'tệ (khi viết)'],
    ['斤', 'jīn', 'nửa ki-lô-gam (500 g)'],
    ['便宜', 'piányi', 'rẻ'],
    ['贵', 'guì', 'đắt'],
    ['商店', 'shāngdiàn', 'cửa hàng'],
    ['售货员', 'shòuhuòyuán', 'nhân viên bán hàng'],
    ['苹果', 'píngguǒ', 'quả táo'],
    ['水果', 'shuǐguǒ', 'hoa quả'],
    ['衣服', 'yīfu', 'quần áo'],
    ['件', 'jiàn', 'cái, chiếc (áo)'],
    ['杯子', 'bēizi', 'cái cốc'],
    ['穿', 'chuān', 'mặc']
  ])}
<h3>Từ để chỉ và để hỏi</h3>
${vocab([
    ['这儿 / 那儿', 'zhèr / nàr', 'ở đây / ở kia'],
    ['这边', 'zhèbiān', 'bên này'],
    ['这些 / 那些', 'zhèxiē / nàxiē', 'những cái này / kia'],
    ['怎么样', 'zěnmeyàng', 'thế nào'],
    ['少', 'shǎo', 'ít'],
    ['男 / 女', 'nán / nǚ', 'nam / nữ']
  ])}
<p><strong>Coi chừng hớ:</strong> 1 ${zh('斤')} chỉ bằng nửa cân của ta. Thấy táo "5 tệ một ${zh('斤')}" nghĩa là 10 tệ một ki-lô-gam.</p>

<h2>Ngữ pháp bài 10: 4 điểm cần nắm</h2>
<h3>1. Hỏi giá và nói số tiền</h3>
<p>Hỏi: ${zh('多少钱一斤？')} Duōshao qián yì jīn? (Bao nhiêu tiền một cân?) Khi nói dùng ${zh('块, 毛')}, khi viết trên bảng giá dùng ${zh('元, 角')}. Một ${zh('块')} bằng mười ${zh('毛')}.</p>
${table(['Bảng giá', 'Đọc là', 'Pinyin'], [
    ['3元', zh('三块'), 'sān kuài'],
    ['3.5元', zh('三块五'), 'sān kuài wǔ'],
    ['2元', zh('两块'), 'liǎng kuài'],
    ['0.2元', zh('两毛'), 'liǎng máo'],
    ['12元', zh('十二块'), 'shí\'èr kuài']
  ])}
<p>Số 2 đứng một mình trước ${zh('块')} đọc là ${zh('两')}, nhưng 12 vẫn là ${zh('十二')}.</p>
<h3>2. Khen, chê không cần 是</h3>
<p>${zh('这件衣服很贵。')} Zhè jiàn yīfu hěn guì. (Cái áo này đắt.) <strong>Bẫy:</strong> đừng nói ${zh('这件衣服是很贵')}. Tính từ đứng thẳng sau chủ ngữ, thường kèm ${zh('很, 真')} hoặc ${zh('不')}.</p>
<h3>3. 怎么样 đứng cuối câu</h3>
<p>${zh('这个杯子怎么样？')} Zhège bēizi zěnmeyàng? (Cái cốc này thế nào?) Tiếng Việt cũng để "thế nào" ở cuối, bạn cứ nói xuôi.</p>
<h3>4. 这些, 那些: những cái này, những cái kia</h3>
<p>${zh('这些苹果很便宜。')} Zhèxiē píngguǒ hěn piányi. (Những quả táo này rất rẻ.) Đã có ${zh('些')} thì bỏ ${zh('个')}: không nói ${zh('这些个苹果')}.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 10.</p>
${dialogue([
    ['A', '你好！苹果多少钱一斤？', 'Nǐ hǎo! Píngguǒ duōshao qián yì jīn?', 'Chào bạn! Táo bao nhiêu tiền một cân?'],
    ['B', '这些五块，那些三块。', 'Zhèxiē wǔ kuài, nàxiē sān kuài.', 'Loại này năm tệ, loại kia ba tệ.'],
    ['A', '这儿的苹果真便宜！三块的怎么样？', 'Zhèr de píngguǒ zhēn piányi! Sān kuài de zěnmeyàng?', 'Táo ở đây rẻ thật! Loại ba tệ thế nào?'],
    ['B', '很好吃！你买几斤？', 'Hěn hǎochī! Nǐ mǎi jǐ jīn?', 'Ngon lắm! Bạn mua mấy cân?'],
    ['A', '我买两斤。六块，是吗？', 'Wǒ mǎi liǎng jīn. Liù kuài, shì ma?', 'Tôi mua hai cân. Sáu tệ phải không?'],
    ['B', '是，谢谢！', 'Shì, xièxie!', 'Vâng, cảm ơn bạn!']
  ])}

<h2>Bài tập HSK 1 bài 10 có đáp án</h2>
<p><strong>A. Đọc số tiền bằng chữ Hán</strong></p>
<ol>
<li>8元</li>
<li>2.5元</li>
<li>22元</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('苹果是很便宜。')}</li>
<li>${zh('这些个杯子很漂亮。')}</li>
<li>${zh('怎么样这件衣服？')}</li>
<li>${zh('那儿的水果真不少！')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Cái áo này bao nhiêu tiền?</li>
<li>Đắt quá! Tôi không mua.</li>
<li>Hoa quả ở cửa hàng này rất rẻ.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('八块')} bā kuài.</li>
<li>${zh('两块五')} liǎng kuài wǔ.</li>
<li>${zh('二十二块')} èrshí'èr kuài.</li>
<li>Sai. ${zh('苹果很便宜。')} Bỏ ${zh('是')}.</li>
<li>Sai. ${zh('这些杯子很漂亮。')} Bỏ ${zh('个')}.</li>
<li>Sai. ${zh('这件衣服怎么样？')}</li>
<li>Đúng. ${zh('不少')} là "không ít", tức là nhiều.</li>
<li>${zh('这件衣服多少钱？')} Zhè jiàn yīfu duōshao qián?</li>
<li>${zh('太贵了！我不买。')} Tài guì le! Wǒ bù mǎi.</li>
<li>${zh('这个商店的水果很便宜。')} Zhège shāngdiàn de shuǐguǒ hěn piányi.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>块 và 元 khác nhau thế nào?</h3>
<p>Cùng là một tệ. Nói chuyện thì dùng ${zh('块')}, bảng giá và hoá đơn ghi ${zh('元')}.</p>
<h3>Sách của tôi bài 10 là "Tôi có thể ngồi ở đây được không"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD10}">bài 10 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-11">bài 11: ${zh('我读大学呢')}</a>, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-9">bài 9</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai11 = `
<p><strong>HSK 1 bài 11</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我读大学呢')}, nghĩa là "Tôi đang học đại học". Học xong bạn nói được mình đang làm gì, hỏi kiểu "có hay không" và kể lại lời người khác. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON11}">bài học tương tác ${zh('我读大学呢')}</a>.</p>

<h2>Từ vựng HSK 1 bài 11</h2>
<h3>Học hành và người</h3>
${vocab([
    ['大学', 'dàxué', 'đại học'],
    ['大学生', 'dàxuéshēng', 'sinh viên'],
    ['读', 'dú', 'đọc, học'],
    ['学', 'xué', 'học'],
    ['医', 'yī', 'ngành y'],
    ['弟弟', 'dìdi', 'em trai'],
    ['小朋友', 'xiǎopéngyou', 'bạn nhỏ'],
    ['知道', 'zhīdào', 'biết'],
    ['问', 'wèn', 'hỏi'],
    ['说', 'shuō', 'nói']
  ])}
<h3>Việc hằng ngày</h3>
${vocab([
    ['在 / 正在', 'zài / zhèngzài', 'đang'],
    ['要', 'yào', 'muốn, sẽ'],
    ['对', 'duì', 'với (nói với ai)'],
    ['找', 'zhǎo', 'tìm'],
    ['开车', 'kāichē', 'lái xe'],
    ['起床', 'qǐchuáng', 'ngủ dậy'],
    ['睡觉', 'shuìjiào', 'ngủ'],
    ['饭店', 'fàndiàn', 'nhà hàng, khách sạn'],
    ['时候', 'shíhou', 'lúc, khi'],
    ['昨天', 'zuótiān', 'hôm qua'],
    ['哪里 / 那里', 'nǎlǐ / nàlǐ', 'ở đâu / ở đó']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('哪里')} (ở đâu) có bộ ${zh('口')} vì phải mở miệng hỏi. ${zh('那里')} (ở đó) không hỏi nên không có ${zh('口')}.</p>

<h2>Ngữ pháp bài 11: 4 điểm cần nắm</h2>
<h3>1. "Đang" có ba cách nói</h3>
${table(['Cách nói', 'Ví dụ', 'Nghĩa'], [
    [zh('在') + ' + việc', zh('他在睡觉。'), 'Anh ấy đang ngủ.'],
    [zh('正在') + ' + việc', zh('他正在睡觉。'), 'Anh ấy đang ngủ (đúng lúc này).'],
    ['việc + ' + zh('呢'), zh('他睡觉呢。'), 'Anh ấy đang ngủ mà.']
  ])}
<p>Có thể ghép cả hai: ${zh('他正在睡觉呢。')} <strong>Bẫy:</strong> phủ định dùng ${zh('没')}, không dùng ${zh('不')}: ${zh('我没在看电视。')} Wǒ méi zài kàn diànshì. (Tôi có đang xem ti vi đâu.)</p>
<h3>2. Hỏi kiểu "có hay không"</h3>
<p>Lặp động từ với ${zh('不')} hoặc ${zh('没')} ở giữa: ${zh('你去不去？')} (Bạn có đi không?), ${zh('你去没去？')} (Bạn đã đi chưa?), ${zh('你忙不忙？')} (Bạn có bận không?). Hỏi kiểu này thì <strong>bỏ ${zh('吗')}</strong>.</p>
<h3>3. 要: định, sẽ</h3>
<p>${zh('我明天要去医院。')} Wǒ míngtiān yào qù yīyuàn. (Mai tôi sẽ đến bệnh viện.) ${zh('想')} là mới nghĩ, ${zh('要')} là đã quyết hơn. ${zh('要')} đứng trước động từ.</p>
<h3>4. 对…说: nói với ai</h3>
<p>${zh('他对我说，他很忙。')} Tā duì wǒ shuō, tā hěn máng. (Anh ấy nói với tôi là anh ấy bận.) Tiếng Việt "nói với tôi", tiếng Trung là "với tôi nói". ${zh('说对我')} là sai.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 11.</p>
${dialogue([
    ['A', '你在做什么呢？', 'Nǐ zài zuò shénme ne?', 'Bạn đang làm gì thế?'],
    ['B', '我正在学习呢。', 'Wǒ zhèngzài xuéxí ne.', 'Tôi đang học bài.'],
    ['A', '你是不是大学生？', 'Nǐ shì bu shì dàxuéshēng?', 'Có phải bạn là sinh viên không?'],
    ['B', '是，我读大学呢。我学医。', 'Shì, wǒ dú dàxué ne. Wǒ xué yī.', 'Phải, tôi đang học đại học. Tôi học ngành y.'],
    ['A', '你弟弟呢？他也在学习吗？', 'Nǐ dìdi ne? Tā yě zài xuéxí ma?', 'Còn em trai bạn? Cũng đang học à?'],
    ['B', '他对我说，他要学习。现在他睡觉呢！', 'Tā duì wǒ shuō, tā yào xuéxí. Xiànzài tā shuìjiào ne!', 'Nó nói với tôi là nó sẽ học. Giờ nó đang ngủ!']
  ])}

<h2>Bài tập HSK 1 bài 11 có đáp án</h2>
<p><strong>A. Điền 在, 没, 要 hoặc 对</strong></p>
<ol>
<li>${zh('妈妈')}（　）${zh('我说，晚上去饭店吃饭。')}</li>
<li>${zh('别说话，爸爸')}（　）${zh('睡觉呢。')}</li>
<li>${zh('我明天')}（　）${zh('去找朋友。')}</li>
<li>${zh('我')}（　）${zh('在玩，我在工作。')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="5">
<li>${zh('你去不去学校吗？')}</li>
<li>${zh('我不在看书，我在做饭。')}</li>
<li>${zh('他说对我，他不来。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Bạn đang làm gì?</li>
<li>Bố tôi đang lái xe.</li>
<li>Cái áo này có đắt không? (dùng kiểu lặp)</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('对')}: nói với tôi.</li>
<li>${zh('在')}: đang ngủ.</li>
<li>${zh('要')}: định đi.</li>
<li>${zh('没')}: phủ định việc đang làm.</li>
<li>Sai. ${zh('你去不去学校？')} Bỏ ${zh('吗')}.</li>
<li>Sai. ${zh('我没在看书，我在做饭。')}</li>
<li>Sai. ${zh('他对我说，他不来。')}</li>
<li>${zh('你在做什么呢？')} Nǐ zài zuò shénme ne?</li>
<li>${zh('我爸爸正在开车。')} Wǒ bàba zhèngzài kāichē.</li>
<li>${zh('这件衣服贵不贵？')} Zhè jiàn yīfu guì bu guì?</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>在 này có phải 在 "ở" không?</h3>
<p>Cùng một chữ. Sau ${zh('在')} là nơi chốn thì nghĩa là "ở": ${zh('他在学校。')} Sau ${zh('在')} là việc làm thì nghĩa là "đang": ${zh('他在学习。')}</p>
<h3>Sách của tôi bài 11 là "Bây giờ là mấy giờ"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD11}">bài 11 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON12}">bài 12: ${zh('昨天下雪了')}</a> (Hôm qua trời có tuyết), hoặc ôn lại <a href="/bai-viet/hsk-1-bai-10">bài 10</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'hskk-so-cap-va-thi-noi-hsk-3', cover: 'hskk-so-cap-va-thi-noi-hsk-3.jpg', category: TIPS,
    title: 'HSKK sơ cấp và thi nói HSK 3: khác gì, ôn thế nào?',
    seoTitle: 'HSKK sơ cấp và thi nói HSK 3: khác gì, ôn thế nào?',
    description: 'HSKK sơ cấp có 27 câu, bài thi nói HSK 3 mới chỉ còn 15 câu. Xem bảng so sánh từng phần, sách cũ dùng tiếp phần nào và lịch ôn 10 ngày.',
    focusKeyword: 'HSKK sơ cấp', coverAlt: 'So sánh HSKK sơ cấp và bài thi nói HSK 3 mới', content: hskk,
    art: { badge: 'Chinh phục HSK 3', title: ['HSKK sơ cấp', 'và thi nói HSK 3'], sub: 'Bảng so sánh · Ôn gì · Lịch 10 ngày', hanzi: '说' }
  },
  {
    slug: 'de-thi-noi-hsk-3', cover: 'de-thi-noi-hsk-3.jpg', category: TIPS,
    title: 'Đề thi nói HSK 3: 10 câu hỏi luyện tập và bài mẫu',
    seoTitle: 'Đề thi nói HSK 3: 10 câu hỏi luyện tập và bài mẫu',
    description: 'Đề thi nói HSK 3 để tự luyện: 10 câu hỏi kèm ý trả lời và câu nên dùng, 2 bài mẫu có pinyin, bản dịch và một đề 15 câu bấm giờ 15 phút.',
    focusKeyword: 'đề thi nói HSK 3', coverAlt: 'Đề thi nói HSK 3: 10 câu hỏi luyện tập và bài mẫu', content: deNoi,
    art: { badge: 'Chinh phục HSK 3', title: ['Đề thi nói HSK 3', '10 câu hỏi, bài mẫu'], sub: 'Khung 4 bước · Pinyin · Đề 15 câu', hanzi: '答' }
  },
  {
    slug: 'phan-biet-hui-neng-keyi', cover: 'phan-biet-hui-neng-keyi.jpg', category: GRAMMAR,
    title: 'Phân biệt 会 能 可以: ba chữ "có thể" khác gì nhau?',
    seoTitle: 'Phân biệt 会 能 可以: mẹo nhớ, bài tập có đáp án',
    description: 'Phân biệt 会 能 可以 trong tiếng Trung: 会 là học rồi nên biết, 能 là đủ sức, 可以 là được phép. Có 4 cái bẫy và 12 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 会 能 可以', coverAlt: 'Phân biệt 会 能 可以 trong tiếng Trung', content: hui,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '会, 能 và 可以'], sub: 'Mẹo nhớ · 4 cái bẫy · 12 câu bài tập', hanzi: '能' }
  },
  {
    slug: 'hsk-1-bai-10', cover: 'hsk-1-bai-10.jpg', category: HSK1, order: 10,
    title: 'HSK 1 bài 10 (3.0): 这儿的苹果真便宜 (Táo ở đây thật rẻ) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 10 (3.0) 这儿的苹果真便宜: từ vựng, bài tập',
    description: 'HSK 1 bài 10 giáo trình 3.0 这儿的苹果真便宜: hỏi giá, đọc số tiền, khen rẻ chê đắt. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 10', coverAlt: 'HSK 1 bài 10 giáo trình 3.0: 这儿的苹果真便宜, táo ở đây thật rẻ', content: bai10,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 10:', '这儿的苹果真便宜'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '买' }
  },
  {
    slug: 'hsk-1-bai-11', cover: 'hsk-1-bai-11.jpg', category: HSK1, order: 11,
    title: 'HSK 1 bài 11 (3.0): 我读大学呢 (Tôi đang học đại học) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 11 (3.0) 我读大学呢: từ vựng, bài tập',
    description: 'HSK 1 bài 11 giáo trình 3.0 我读大学呢: nói việc đang làm với 在, 正在, 呢, hỏi kiểu 是不是. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 11', coverAlt: 'HSK 1 bài 11 giáo trình 3.0: 我读大学呢, tôi đang học đại học', content: bai11,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 11:', '我读大学呢'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '读' }
  }
];

module.exports = { posts, categories: [] };
