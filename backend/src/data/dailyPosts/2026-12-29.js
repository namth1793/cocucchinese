/** Ngày 29/12/2026: seri Chinh phục HSK 3 ngày 4 (nhìn pinyin viết chữ, 5 đoạn văn, 还是 và 或者) + bài viết theo bài học HSK 1 bài 8, 9. */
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
const LESSON8 = '/lessons/cfcac47d-1cd3-4159-b9d3-8f20a47d9478';
const LESSON9 = '/lessons/ce534746-8db6-43f7-bc9c-0b1301177adc';
const LESSON10 = '/lessons/48847b21-0080-4aff-8d5d-caf42976d575';
const OLD8 = '/lessons/32312a48-647a-4b3c-a01f-7946d57becf7';
const OLD9 = '/lessons/4cf277a0-94c2-4b52-a67c-49939ffa3ed6';
// Tài liệu "新版HSK（1-6级）考试结构与样题示例" của 汉考国际, bản đăng tại Viện Khổng Tử Heidelberg.
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';


const tagZh = (s) => s.replace(/[\u4e00-\u9fff\u2e80-\u2fdf亻]+/g, (m) => zh(m));
const blanks = (rows) => rows.map(([before, py, after]) => `<li>${zh(before)}（ ${py} ）${zh(after)}</li>`).join('\n');
const keys = (rows) => rows.map(([, , , word, note]) => `<li><strong>${zh(word)}</strong>: ${tagZh(note)}</li>`).join('\n');
const WRITE = [
  ['外面很冷，你多', 'chuān', '点儿衣服。', '穿', 'mặc, đeo'],
  ['他每天', 'qí', '自行车上班。', '骑', 'cưỡi, đi (xe đạp), bên trái là con ngựa 马'],
  ['对不起，我', 'wàng', '了带钥匙。', '忘', 'quên, bên dưới là trái tim 心'],
  ['睡觉以前，请把灯', 'guān', '上。', '关', 'tắt, đóng'],
  ['这条裤子有点儿', 'duǎn', '。', '短', 'ngắn'],
  ['让我', 'zài', '想一想，明天告诉你。', '再', 'nữa, không phải 在'],
  ['弟弟长得很', 'xiàng', '爸爸。', '像', 'giống, có bộ người 亻'],
  ['她', 'mài', '的水果又新鲜又便宜。', '卖', 'bán, không phải 买'],
  ['坐飞机比坐火车', 'kuài', '。', '快', 'nhanh'],
  ['请', 'zuò', '，喝杯茶吧。', '坐', 'ngồi, hai người 人 trên đất 土'],
  ['这个句子是什么', 'yìsi', '？', '意思', 'ý nghĩa'],
  ['我', 'juéde', '这本书很好看。', '觉得', 'cảm thấy'],
  ['妈妈', 'zhèngzài', '做饭。', '正在', 'đang, không phải 正再'],
  ['你', 'shēntǐ', '好点儿了吗？', '身体', 'cơ thể, sức khoẻ'],
  ['今天的', 'tiānqì', '真好！', '天气', 'thời tiết'],
  ['这个', 'wèntí', '太难了。', '问题', 'câu hỏi, vấn đề'],
  ['他对中国', 'lìshǐ', '很感兴趣。', '历史', 'lịch sử'],
  ['上课的时候要', 'rènzhēn', '听。', '认真', 'chăm chú'],
  ['周末你有什么', 'dǎsuàn', '？', '打算', 'dự định'],
  ['快点儿，电影已经', 'kāishǐ', '了。', '开始', 'bắt đầu']
];

const vietChu = `
<p>Muốn <strong>luyện viết chữ Hán HSK 3</strong> mà chép mỗi chữ một trang thì vừa mỏi tay vừa mau quên. Đề mới chỉ hỏi 5 câu: cho một câu có pinyin trong ngoặc, bạn viết đúng chữ vào đó. Bài này chỉ cách làm dạng đó, bảng chữ cùng âm hay nhầm, mẹo nhớ theo bộ và 20 câu luyện có đáp án.</p>

<h2>Dạng nhìn pinyin viết chữ Hán trong đề HSK 3</h2>
<p>Đây là câu 61 đến 65, mở đầu phần viết. Ví dụ trong <a href="${OFFICIAL}">tài liệu đề mẫu của đơn vị ra đề</a> (tiếng Trung, 12/2025): ${zh('她们出发了，咱们')}（ yě ）${zh('打出租车吧。')} Đáp án là ${zh('也')}.</p>
<p>Trong 50 câu cùng dạng ở <a href="/bai-viet/de-thi-hsk-3">bộ 10 đề luyện trên HSK 360</a>, có 15 câu hỏi một chữ và 35 câu hỏi từ hai chữ như ${zh('习惯')}, ${zh('检查')}. Vì vậy bạn nên học viết theo <strong>từ</strong>, đừng học từng chữ rời.</p>

<h2>4 bước làm trong 1 phút</h2>
<ol>
<li><strong>Đọc cả câu trước,</strong> đoán nghĩa của chỗ trống bằng tiếng Việt.</li>
<li><strong>Đọc nhẩm pinyin kèm dấu.</strong> mǎi và mài khác nhau đúng một dấu mà nghĩa ngược nhau.</li>
<li><strong>Nghĩ tới từ có nghĩa vừa đoán,</strong> rồi mới viết. Đừng viết ngay chữ đầu tiên nghe giống âm.</li>
<li><strong>Đọc lại câu với chữ vừa viết.</strong> Nghe xuôi thì sang câu sau.</li>
</ol>

<h2>Chữ cùng âm hay viết nhầm</h2>
${table(['Pinyin', 'Chữ', 'Dùng khi'], [
    ['zài', zh('在 / 再'), 'ở, đang / nữa, lần nữa'],
    ['zuò', zh('坐 / 做'), 'ngồi, đi xe / làm'],
    ['xiàng', zh('像 / 向'), 'giống / hướng về'],
    ['hé', zh('和 / 河'), 'và / con sông'],
    ['shì', zh('是 / 试 / 事'), 'là / thử / việc'],
    ['xīn', zh('新 / 心'), 'mới / trái tim']
  ])}
<p>Riêng <strong>mǎi</strong> ${zh('买')} (mua) và <strong>mài</strong> ${zh('卖')} (bán): có hàng trên đầu mới bán được, nên chữ "bán" có thêm phần ${zh('十')} ở trên. Còn ${zh('再')} dùng khi nào thì xem bài <a href="/bai-viet/phan-biet-you-va-zai">phân biệt ${zh('又')} và ${zh('再')}</a>.</p>

<h2>Mẹo nhớ chữ theo bộ</h2>
<ul>
<li><strong>${zh('氵')} là nước:</strong> ${zh('河')} (sông), ${zh('洗')} (rửa), ${zh('渴')} (khát).</li>
<li><strong>${zh('口')} là miệng:</strong> ${zh('喝')} (uống), ${zh('吃')} (ăn), ${zh('唱')} (hát).</li>
<li><strong>${zh('讠')} là lời nói:</strong> ${zh('说')} (nói), ${zh('请')} (mời), ${zh('认')} (nhận ra).</li>
<li><strong>${zh('忄')} và ${zh('心')} là lòng dạ:</strong> ${zh('快')} (nhanh, vui), ${zh('忙')} (bận), ${zh('忘')} (quên).</li>
</ul>
<p>Cặp hay lẫn nhất: ${zh('渴')} (khát) thiếu nước nên cần ${zh('氵')}, ${zh('喝')} (uống) dùng miệng nên có ${zh('口')}.</p>

<h2>20 câu luyện viết chữ Hán HSK 3</h2>
<p>Bấm giờ 10 phút, viết ra giấy rồi mới xem đáp án.</p>
<p><strong>A. Một chữ</strong></p>
<ol>
${blanks(WRITE.slice(0, 10))}
</ol>
<p><strong>B. Từ hai chữ</strong></p>
<ol start="11">
${blanks(WRITE.slice(10))}
</ol>
<h3>Đáp án</h3>
<ol>
${keys(WRITE)}
</ol>
<p>Chữ nào sai, viết lại cả từ 5 lần, che đi rồi viết lần thứ 6. Hôm sau kiểm tra lại đúng những chữ đó.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Thiếu một nét có bị tính sai không?</h3>
<p>Nên coi là sai khi tự chấm. Nhiều chữ chỉ khác nhau một nét: ${zh('大')} và ${zh('太')}, ${zh('休')} và ${zh('体')}, ${zh('问')} và ${zh('间')}.</p>
<h3>Mỗi ngày nên viết bao nhiêu chữ?</h3>
<p>Khoảng 10 từ là vừa: 5 từ mới, 5 từ sai của hôm trước. Viết đều mỗi ngày có ích hơn chép dồn cuối tuần.</p>
<h3>Phần viết còn dạng gì nữa?</h3>
<p>Còn 5 câu nhìn tranh đặt câu, xem <a href="/bai-viet/viet-hsk-3">cách làm phần viết HSK 3</a>. Từ vựng để luyện viết nằm trong từng bài của <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const PASSAGES = [
  {
    title: 'Đoạn 1: Nhà mới',
    zh: '我上个月搬家了。新家离公司很近，走路十分钟就到，所以我每天可以多睡半个小时。但是新家的厨房有点儿小，我现在很少自己做饭，常常在公司附近吃。',
    py: 'Wǒ shàng ge yuè bānjiā le. Xīn jiā lí gōngsī hěn jìn, zǒulù shí fēnzhōng jiù dào, suǒyǐ wǒ měi tiān kěyǐ duō shuì bàn ge xiǎoshí. Dànshì xīn jiā de chúfáng yǒudiǎnr xiǎo, wǒ xiànzài hěn shǎo zìjǐ zuòfàn, chángcháng zài gōngsī fùjìn chī.',
    vi: 'Tháng trước tôi chuyển nhà. Nhà mới rất gần công ty, đi bộ mười phút là tới, nên mỗi ngày tôi được ngủ thêm nửa tiếng. Nhưng bếp nhà mới hơi nhỏ, giờ tôi ít tự nấu, thường ăn ở gần công ty.',
    qs: [['他为什么可以多睡半个小时？', ['公司上班晚', '家离公司近', '他开车上班'], 'B', 'có 所以 (cho nên), lý do nằm ngay câu trước: nhà gần công ty.'],
      ['他现在为什么很少做饭？', ['厨房小', '不会做', '没有时间'], 'A', 'ý chính nằm sau 但是. C là suy đoán, đoạn không nói.']]
  },
  {
    title: 'Đoạn 2: Thông báo đổi lớp',
    zh: '各位同学，明天的汉语课不在302教室上，在图书馆一楼上。上课时间没有变，还是上午九点。请大家带词典和铅笔，不用带书。',
    py: 'Gè wèi tóngxué, míngtiān de Hànyǔ kè bú zài sān líng èr jiàoshì shàng, zài túshūguǎn yī lóu shàng. Shàngkè shíjiān méiyǒu biàn, háishi shàngwǔ jiǔ diǎn. Qǐng dàjiā dài cídiǎn hé qiānbǐ, búyòng dài shū.',
    vi: 'Các bạn học sinh, giờ tiếng Trung ngày mai không học ở phòng 302 mà học ở tầng một thư viện. Giờ học không đổi, vẫn là 9 giờ sáng. Mọi người mang từ điển và bút chì, không cần mang sách.',
    qs: [['明天的课，什么变了？', ['时间', '地方', '老师'], 'B', 'giờ 没有变 (không đổi), chỉ phòng học đổi.'],
      ['学生不用带什么？', ['词典', '铅笔', '书'], 'C', 'câu hỏi có 不用 (không cần). Đọc lướt mất chữ này là chọn nhầm A.']]
  },
  {
    title: 'Đoạn 3: Ông và chiếc điện thoại',
    zh: '爷爷今年七十岁了。以前他不会用手机，我和姐姐教了他一个星期。现在他每天给我们发照片：早上的花，中午的菜，晚上的月亮。奶奶说，爷爷看手机的时间比看她的时间还长。',
    py: 'Yéye jīnnián qīshí suì le. Yǐqián tā bú huì yòng shǒujī, wǒ hé jiějie jiāole tā yí ge xīngqī. Xiànzài tā měi tiān gěi wǒmen fā zhàopiàn: zǎoshang de huā, zhōngwǔ de cài, wǎnshang de yuèliang. Nǎinai shuō, yéye kàn shǒujī de shíjiān bǐ kàn tā de shíjiān hái cháng.',
    vi: 'Ông năm nay 70 tuổi. Trước đây ông không biết dùng điện thoại, tôi và chị dạy ông một tuần. Bây giờ ngày nào ông cũng gửi ảnh cho chúng tôi: hoa buổi sáng, món ăn buổi trưa, mặt trăng buổi tối. Bà bảo thời gian ông nhìn điện thoại còn dài hơn thời gian nhìn bà.',
    qs: [['爷爷以前：', ['不会用手机', '不喜欢花', '不会做菜'], 'A', 'tìm chữ 以前 trong đoạn, đáp án đứng ngay sau.'],
      ['奶奶的意思是爷爷：', ['眼睛不好', '看手机太多', '应该买新手机'], 'B', 'bà nói đùa. Câu so sánh 比…还长 ý là nhìn quá nhiều.']]
  },
  {
    title: 'Đoạn 4: Mười phút chạy bộ',
    zh: '很多人觉得跑步很累，我以前也这么想。后来医生说我应该多运动，我就开始每天跑十分钟。一个月以后，我能跑半个小时了。最让我高兴的是，我晚上睡得比以前好多了。',
    py: 'Hěn duō rén juéde pǎobù hěn lèi, wǒ yǐqián yě zhème xiǎng. Hòulái yīshēng shuō wǒ yīnggāi duō yùndòng, wǒ jiù kāishǐ měi tiān pǎo shí fēnzhōng. Yí ge yuè yǐhòu, wǒ néng pǎo bàn ge xiǎoshí le. Zuì ràng wǒ gāoxìng de shì, wǒ wǎnshang shuì de bǐ yǐqián hǎo duō le.',
    vi: 'Nhiều người thấy chạy bộ rất mệt, trước đây tôi cũng nghĩ thế. Sau đó bác sĩ nói tôi nên vận động nhiều hơn, tôi bắt đầu chạy mỗi ngày mười phút. Một tháng sau tôi chạy được nửa tiếng. Điều làm tôi vui nhất là buổi tối tôi ngủ ngon hơn trước nhiều.',
    qs: [['他为什么开始跑步？', ['朋友让他去', '想参加比赛', '医生说他应该多运动'], 'C', '后来 (sau đó) báo có thay đổi, nguyên nhân nằm ngay đó.'],
      ['让他最高兴的是什么？', ['睡得更好', '跑得更快', '不用工作'], 'A', 'câu hỏi có 最, tìm chữ 最 trong đoạn.']]
  },
  {
    title: 'Đoạn 5: Cái túi để quên',
    zh: '昨天我把包忘在出租车上了，里面有护照和钱，我非常着急。晚上，司机给我打电话，说他在包里看见了我的电话号码。他把包送到我家，还不要我的钱。我真不知道怎么感谢他。',
    py: 'Zuótiān wǒ bǎ bāo wàng zài chūzūchē shang le, lǐmiàn yǒu hùzhào hé qián, wǒ fēicháng zháojí. Wǎnshang, sījī gěi wǒ dǎ diànhuà, shuō tā zài bāo li kànjiànle wǒ de diànhuà hàomǎ. Tā bǎ bāo sòngdào wǒ jiā, hái bú yào wǒ de qián. Wǒ zhēn bù zhīdào zěnme gǎnxiè tā.',
    vi: 'Hôm qua tôi để quên túi trên taxi, bên trong có hộ chiếu và tiền, tôi vô cùng sốt ruột. Buổi tối, bác tài gọi cho tôi, nói thấy số điện thoại của tôi trong túi. Bác mang túi đến tận nhà, còn không lấy tiền của tôi. Tôi thật không biết cảm ơn bác thế nào.',
    qs: [['司机怎么找到他的？', ['看了护照', '看见了电话号码', '问了警察'], 'B', 'bẫy là A: hộ chiếu có trong túi nhưng bác tài tìm nhờ số điện thoại.'],
      ['关于司机，可以知道：', ['他要了钱', '他认识“我”', '他把包送来了'], 'C', 'A ngược hẳn với 不要我的钱.']]
  }
];
let qn = 0;
const passageHtml = PASSAGES.map((p) => `<h3>${p.title}</h3>
<p>${zh(p.zh)}</p>
${p.qs.map(([q, opts]) => `<p><strong>${++qn}.</strong> ★ ${zh(q)}<br>${opts.map((o, i) => `${'ABC'[i]}. ${zh(o)}`).join('&nbsp;&nbsp; ')}</p>`).join('\n')}`).join('\n');
const passageKeys = `<ol>\n${PASSAGES.flatMap((p) => p.qs).map(([, , k, why]) => `<li><strong>${k}</strong>: ${tagZh(why)}</li>`).join('\n')}\n</ol>`;
const passageVi = PASSAGES.map((p) => `<h3>${p.title.replace('Đoạn', 'Dịch đoạn')}</h3>\n<p>${p.py}</p>\n<p><em>${p.vi}</em></p>`).join('\n');

const baiDoc = `
<p>Đây là 5 <strong>bài đọc HSK 3</strong> ngắn, mỗi bài một câu chuyện đời thường và 2 câu hỏi kiểu đề thi. Bạn làm một lượt trong 12 phút, xem đáp án có chỉ chỗ tìm, rồi đọc lại với pinyin và bản dịch ở cuối bài.</p>

<h2>Đoạn văn trong đề HSK 3 hỏi kiểu gì?</h2>
<p>Đây là câu 51 đến 60, phần cuối của bài đọc. Mỗi câu hỏi có dấu ★ và 3 đáp án A, B, C (<a href="${OFFICIAL}">tài liệu đề mẫu của đơn vị ra đề</a>, tiếng Trung, 12/2025). Câu hỏi thường rơi vào bốn chỗ:</p>
${table(['Hỏi về', 'Chữ trong câu hỏi', 'Tìm trong đoạn'], [
    ['Lý do', zh('为什么'), zh('因为, 所以, 后来')],
    ['Thay đổi', zh('以前, 现在'), zh('以前, 现在, 变')],
    ['Điều nhất', zh('最'), zh('最, 特别')],
    ['Chi tiết', zh('关于…可以知道'), 'So từng đáp án với đoạn']
  ])}

<h2>Cách đọc trong 4 bước</h2>
<ol>
<li>Đọc 2 câu hỏi trước, gạch một chữ khoá.</li>
<li>Đọc cả đoạn một lượt, không dừng ở từ lạ.</li>
<li>Quay lại đúng chỗ có chữ khoá, đọc kỹ câu đó và câu ngay sau.</li>
<li>Loại đáp án nói ngược và đáp án đoạn văn không nhắc tới.</li>
</ol>

<h2>5 bài đọc HSK 3 có câu hỏi</h2>
${passageHtml}

<h2>Đáp án và chỗ tìm</h2>
${passageKeys}
<p>Đúng 8 câu trở lên trong 12 phút là ổn. Đúng nhiều mà quá giờ thì bạn đang dịch từng chữ, hãy tập bước 1 và bước 3.</p>

<h2>Pinyin và bản dịch 5 đoạn</h2>
<p>Chỉ mở phần này sau khi đã làm bài. Đọc to theo pinyin một lần, lần thứ hai che pinyin đi.</p>
${passageVi}

<h2>Câu hỏi hay gặp</h2>
<h3>Từ nào trong 5 đoạn đáng học nhất?</h3>
<p>${zh('搬家')} (chuyển nhà), ${zh('附近')} (gần đây), ${zh('后来')} (sau đó), ${zh('着急')} (sốt ruột), ${zh('护照')} (hộ chiếu), ${zh('感谢')} (cảm ơn). Đây đều là từ hay gặp trong đoạn văn đời thường.</p>
<h3>Đọc hiểu được mà làm vẫn sai thì sao?</h3>
<p>Thường là do đọc sót chữ trong câu hỏi, như ${zh('不用')} ở đoạn 2. Cách làm cả ba dạng đọc có ở bài <a href="/bai-viet/doc-hieu-hsk-3">đọc hiểu HSK 3</a>.</p>
<h3>Đọc tiếp ở đâu?</h3>
<p>Làm phần đọc trong <a href="/bai-viet/de-thi-hsk-3">10 đề HSK 3 mới</a>, hoặc đọc bài khoá từng bài trong <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const haishi = `
<p>Cùng dịch là "hoặc", nhưng dùng lẫn là sai ngay. Để <strong>phân biệt 还是 và 或者</strong>, bạn chỉ cần xem người nói có đang <strong>bắt chọn</strong> hay không: hỏi để chọn một thì dùng ${zh('还是')} (háishi), kể ra các khả năng thì dùng ${zh('或者')} (huòzhě). Dưới đây là bảng so sánh, ba cái bẫy và 10 câu bài tập có đáp án.</p>

<h2>Bảng phân biệt 还是 và 或者</h2>
${table(['', '还是 (háishi)', '或者 (huòzhě)'], [
    ['Loại câu', 'Câu hỏi lựa chọn', 'Câu kể, lời khuyên'],
    ['Dịch nhanh', 'hay là', 'hoặc là'],
    ['Người nghe', 'Phải chọn một', 'Cái nào cũng được'],
    ['Ví dụ', zh('你喝茶还是咖啡？'), zh('喝茶或者咖啡都行。')],
    ['Nghĩa khác', 'vẫn; nên... thì hơn', 'có lẽ (ít gặp)']
  ])}
<p><strong>Mẹo nhớ:</strong> người phục vụ hỏi "Trà <em>hay</em> cà phê?" là ${zh('还是')}. Bạn dễ tính đáp "Trà <em>hoặc</em> cà phê đều được" là ${zh('或者')}.</p>

<h2>还是: hay là?</h2>
<ul>
<li>${zh('你坐地铁还是打车？')} Nǐ zuò dìtiě háishi dǎchē? (Bạn đi tàu điện hay gọi taxi?)</li>
<li>${zh('这本书是你的还是他的？')} Zhè běn shū shì nǐ de háishi tā de? (Quyển sách này của bạn hay của anh ấy?)</li>
</ul>
<p>Câu có ${zh('还是')} đã là câu hỏi rồi, <strong>không thêm ${zh('吗')}</strong>.</p>

<h2>或者: hoặc là</h2>
<ul>
<li>${zh('周末我在家看书或者看电影。')} Zhōumò wǒ zài jiā kàn shū huòzhě kàn diànyǐng. (Cuối tuần tôi ở nhà đọc sách hoặc xem phim.)</li>
<li>${zh('你可以打电话或者发邮件。')} Nǐ kěyǐ dǎ diànhuà huòzhě fā yóujiàn. (Bạn có thể gọi điện hoặc gửi e-mail.)</li>
</ul>

<h2>3 cái bẫy hay gặp</h2>
<h3>Bẫy 1: câu kể mà vẫn dùng 还是</h3>
<p>${zh('我不知道他是老师还是医生。')} Wǒ bù zhīdào tā shì lǎoshī háishi yīshēng. (Tôi không biết anh ấy là giáo viên hay bác sĩ.) Cuối câu là dấu chấm, nhưng trong đầu vẫn còn một câu hỏi chưa chọn xong. Thấy ${zh('不知道')}, ${zh('没想好')} (chưa nghĩ xong) thì chọn ${zh('还是')}.</p>
<h3>Bẫy 2: câu hỏi mà vẫn dùng 或者</h3>
<p>${zh('你有铅笔或者圆珠笔吗？')} Nǐ yǒu qiānbǐ huòzhě yuánzhūbǐ ma? (Bạn có bút chì hoặc bút bi không?) Người hỏi chỉ cần biết có hay không, bút nào cũng được. Dấu hiệu là chữ ${zh('吗')} ở cuối.</p>
<h3>Bẫy 3: 还是 không có nghĩa "hay là"</h3>
<ul>
<li><strong>Nên... thì hơn:</strong> ${zh('下雨了，我们还是坐车去吧。')} (Mưa rồi, mình đi xe thì hơn.) Hay có ${zh('吧')} ở cuối.</li>
<li><strong>Vẫn:</strong> ${zh('十年了，她还是那么漂亮。')} (Mười năm rồi, cô ấy vẫn đẹp như thế.)</li>
</ul>

<h2>Hội thoại có cả hai chữ</h2>
<p>Đoạn này do HSK 360 tự viết. Đọc to hai lần, để ý ai đang hỏi và ai đang kể.</p>
${dialogue([
    ['A', '周末去爬山还是看电影？', 'Zhōumò qù páshān háishi kàn diànyǐng?', 'Cuối tuần đi leo núi hay xem phim?'],
    ['B', '爬山或者看电影都行。', 'Páshān huòzhě kàn diànyǐng dōu xíng.', 'Leo núi hoặc xem phim đều được.'],
    ['A', '那我们星期六去还是星期天去？', 'Nà wǒmen xīngqīliù qù háishi xīngqītiān qù?', 'Thế mình đi thứ Bảy hay Chủ nhật?'],
    ['B', '星期天可能下雨，还是星期六去吧。', 'Xīngqītiān kěnéng xiàyǔ, háishi xīngqīliù qù ba.', 'Chủ nhật có thể mưa, thứ Bảy đi thì hơn.']
  ])}
<p>Câu cuối có ${zh('还是')} mà không hề hỏi: đó là lời khuyên ở bẫy 3.</p>

<h2>Bài tập 还是, 或者 có đáp án</h2>
<p><strong>A. Điền 还是 hoặc 或者</strong></p>
<ol>
<li>${zh('你今天去')}（　）${zh('明天去？')}</li>
<li>${zh('早上我喝牛奶')}（　）${zh('果汁。')}</li>
<li>${zh('我没想好买红色的')}（　）${zh('买黑色的。')}</li>
<li>${zh('明天')}（　）${zh('后天都可以，你定吧。')}</li>
<li>${zh('太晚了，我们')}（　）${zh('明天再说吧。')}</li>
<li>${zh('你家有猫')}（　）${zh('狗吗？')}</li>
<li>${zh('这个字念 mǎi')}（　）${zh('念 mài？')}</li>
<li>${zh('他吃了药，')}（　）${zh('不舒服。')}</li>
</ol>
<p><strong>B. Tìm chỗ sai</strong></p>
<ol start="9">
<li>${zh('你喜欢夏天或者冬天？')}</li>
<li>${zh('你坐飞机还是坐火车吗？')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('还是')}: hỏi để chọn một ngày.</li>
<li>${zh('或者')}: kể thói quen, hôm uống cái này hôm uống cái kia.</li>
<li>${zh('还是')}: bẫy 1, chưa chọn xong.</li>
<li>${zh('或者')}: ngày nào cũng được, có ${zh('都可以')}.</li>
<li>${zh('还是')}: khuyên "để mai thì hơn".</li>
<li>${zh('或者')}: bẫy 2, có ${zh('吗')}.</li>
<li>${zh('还是')}: hỏi chọn một trong hai âm.</li>
<li>${zh('还是')}: uống thuốc rồi mà <em>vẫn</em> khó chịu.</li>
<li>Sửa: ${zh('你喜欢夏天还是冬天？')} Câu hỏi bắt chọn.</li>
<li>Sửa: bỏ ${zh('吗')}: ${zh('你坐飞机还是坐火车？')}</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Trả lời câu hỏi 还是 thế nào?</h3>
<p>Nêu thẳng cái mình chọn: ${zh('我喝茶。')} Không trả lời "có" hay "không". Cái nào cũng được thì nói ${zh('都行')} (dōu xíng).</p>
<h3>还是 và 还 có giống nhau không?</h3>
<p>Ở nghĩa "vẫn" thì gần nhau: ${zh('他还在睡觉')}. Nhưng chỉ ${zh('还是')} mới có nghĩa "hay là". Chữ ${zh('还')} đi với ${zh('再')} ra sao, xem bài <a href="/bai-viet/phan-biet-you-va-zai">phân biệt ${zh('又')} và ${zh('再')}</a>.</p>
<h3>Luyện tiếp ở đâu?</h3>
<p>Từ nối hay nằm trong dạng điền từ, bạn làm thêm <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a> và học theo bài ở <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const bai8 = `
<p><strong>HSK 1 bài 8</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我爸爸也在医院工作')}, nghĩa là "Bố tôi cũng làm việc ở bệnh viện". Học xong bạn nói được đồ vật ở đâu, ai làm việc ở đâu và mình có làm được việc gì không. Dưới đây là từ vựng, 5 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON8}">bài học tương tác ${zh('我爸爸也在医院工作')}</a>.</p>

<h2>Từ vựng HSK 1 bài 8</h2>
<h3>Nơi chốn và đồ vật</h3>
${vocab([
    ['房间', 'fángjiān', 'căn phòng'],
    ['桌子', 'zhuōzi', 'cái bàn'],
    ['学校', 'xuéxiào', 'trường học'],
    ['书店', 'shūdiàn', 'hiệu sách'],
    ['外', 'wài', 'ngoài'],
    ['下', 'xià', 'dưới'],
    ['前', 'qián', 'trước'],
    ['猫', 'māo', 'mèo'],
    ['只', 'zhī', 'con (lượng từ)']
  ])}
<h3>Công việc và từ khác</h3>
${vocab([
    ['工作', 'gōngzuò', 'làm việc'],
    ['医生', 'yīshēng', 'bác sĩ'],
    ['病人', 'bìngrén', 'bệnh nhân'],
    ['在', 'zài', 'ở, tại'],
    ['能', 'néng', 'có thể'],
    ['到', 'dào', 'đến'],
    ['看见', 'kànjiàn', 'nhìn thấy'],
    ['没', 'méi', 'chưa, không'],
    ['饭 / 午饭', 'fàn / wǔfàn', 'cơm / bữa trưa'],
    ['大 / 小', 'dà / xiǎo', 'to / nhỏ'],
    ['多', 'duō', 'nhiều'],
    ['漂亮', 'piàoliang', 'đẹp']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('病人')} là ${zh('病')} (bệnh) cộng ${zh('人')} (người), đúng như từ Hán Việt "bệnh nhân". ${zh('书店')} là ${zh('书')} (sách) cộng ${zh('店')} (cửa hàng).</p>

<h2>Ngữ pháp HSK 1 bài 8: 5 điểm cần nắm</h2>
<h3>1. "Trên bàn" phải nói là "bàn trên"</h3>
<p>Danh từ đứng trước, vị trí đứng sau: ${zh('桌子上')} (trên bàn), ${zh('桌子下')} (dưới bàn), ${zh('房间里')} (trong phòng), ${zh('书店前')} (trước hiệu sách). Ví dụ: ${zh('手机在桌子上。')} Shǒujī zài zhuōzi shang. (Điện thoại ở trên bàn.)</p>
<h3>2. Làm gì ở đâu: 在 đứng trước động từ</h3>
<p>${zh('我爸爸在医院工作。')} Wǒ bàba zài yīyuàn gōngzuò. (Bố tôi làm việc ở bệnh viện.) <strong>Bẫy cho người Việt:</strong> ta nói "ăn trưa ở trường", tiếng Trung phải là "ở trường ăn trưa": ${zh('在学校吃午饭')}. Câu ${zh('吃午饭在学校')} là sai.</p>
<h3>3. 能: có thể, làm được</h3>
<p>${zh('你能去吗？')} Nǐ néng qù ma? (Bạn đi được không?) Không được thì nói ${zh('不能')}: ${zh('我有事，不能去。')} Khác với ${zh('会')} ở <a href="/bai-viet/hsk-1-bai-5">bài 5</a>: ${zh('会')} là biết nhờ học, ${zh('能')} là hoàn cảnh cho phép.</p>
<h3>4. 这 + lượng từ + danh từ</h3>
<p>${zh('这只小猫真漂亮！')} Zhè zhī xiǎomāo zhēn piàoliang! (Con mèo nhỏ này đẹp thật!) Đừng nói ${zh('这小猫')}. Mèo, chó dùng ${zh('只')}, phần lớn thứ khác dùng ${zh('个')}: ${zh('这个医院')}.</p>
<h3>5. 小 + họ: gọi thân mật</h3>
<p>${zh('小胡')} là cách gọi thân mật một người họ Hồ bằng hoặc ít tuổi hơn mình. Với người lớn hơn thì gọi họ cộng chức danh: ${zh('胡医生')} (bác sĩ Hồ), ${zh('王老师')} (thầy, cô Vương).</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 8.</p>
${dialogue([
    ['A', '你爸爸在哪儿工作？', 'Nǐ bàba zài nǎr gōngzuò?', 'Bố bạn làm việc ở đâu?'],
    ['B', '他在医院工作，他是医生。你爸爸呢？', 'Tā zài yīyuàn gōngzuò, tā shì yīshēng. Nǐ bàba ne?', 'Bố tôi làm ở bệnh viện, là bác sĩ. Còn bố bạn?'],
    ['A', '我爸爸也在医院工作！', 'Wǒ bàba yě zài yīyuàn gōngzuò!', 'Bố tôi cũng làm việc ở bệnh viện!'],
    ['B', '你看，桌子下有一只小猫！', 'Nǐ kàn, zhuōzi xià yǒu yì zhī xiǎomāo!', 'Bạn xem kìa, dưới bàn có một con mèo nhỏ!'],
    ['A', '这只小猫真漂亮！', 'Zhè zhī xiǎomāo zhēn piàoliang!', 'Con mèo nhỏ này đẹp thật!']
  ])}

<h2>Bài tập HSK 1 bài 8 có đáp án</h2>
<p><strong>A. Điền 在, 能, 只 hoặc 上</strong></p>
<ol>
<li>${zh('我妈妈')}（　）${zh('学校工作。')}</li>
<li>${zh('房间里有两')}（　）${zh('猫。')}</li>
<li>${zh('你明天')}（　）${zh('去吗？')}</li>
<li>${zh('电脑在桌子')}（　）。</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="5">
<li>${zh('我吃饭在家。')}</li>
<li>${zh('这医生很忙。')}</li>
<li>${zh('猫在下桌子。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Anh trai tôi làm việc ở hiệu sách.</li>
<li>Trước trường có một siêu thị.</li>
<li>Hôm nay tôi không đi được.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('在')}.</li>
<li>${zh('只')}: hai con mèo là ${zh('两只猫')}.</li>
<li>${zh('能')}.</li>
<li>${zh('上')}.</li>
<li>Sai. ${zh('我在家吃饭。')} Nơi chốn đứng trước động từ.</li>
<li>Sai. ${zh('这个医生很忙。')} Thiếu lượng từ.</li>
<li>Sai. ${zh('猫在桌子下。')} Danh từ trước, vị trí sau.</li>
<li>${zh('我哥哥在书店工作。')} Wǒ gēge zài shūdiàn gōngzuò.</li>
<li>${zh('学校前有一个超市。')} Xuéxiào qián yǒu yí ge chāoshì.</li>
<li>${zh('我今天不能去。')} Wǒ jīntiān bù néng qù.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Chữ 在 ở bài này khác 在 học trước đây thế nào?</h3>
<p>${zh('手机在桌子上')}: ${zh('在')} là động từ "ở". ${zh('我在学校吃饭')}: ${zh('在')} là "tại", đi kèm một động từ khác phía sau.</p>
<h3>Sách của tôi bài 8 là "Tôi muốn uống trà"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD8}">bài 8 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-9">bài 9: ${zh('我明天上午在学校学习')}</a>, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-7">bài 7</a> về cách nói giờ. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai9 = `
<p><strong>HSK 1 bài 9</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我明天上午在学校学习')}, nghĩa là "Sáng mai tôi học ở trường". Học xong bạn ghép được cả thời gian và nơi chốn trong một câu, tả chỗ nào có cái gì và đếm thứ nhất, thứ hai. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON9}">bài học tương tác ${zh('我明天上午在学校学习')}</a>.</p>

<h2>Từ vựng HSK 1 bài 9</h2>
<h3>Vị trí và đồ vật</h3>
${vocab([
    ['前边', 'qiánbian', 'phía trước'],
    ['外边', 'wàibian', 'bên ngoài'],
    ['上', 'shang', 'trên'],
    ['椅子', 'yǐzi', 'cái ghế'],
    ['书', 'shū', 'sách'],
    ['本', 'běn', 'quyển (lượng từ)'],
    ['家', 'jiā', 'lượng từ cho cửa hàng'],
    ['电视', 'diànshì', 'ti vi'],
    ['狗', 'gǒu', 'con chó'],
    ['那 / 那个', 'nà / nàge', 'kia / cái kia']
  ])}
<h3>Việc làm và từ khác</h3>
${vocab([
    ['学习', 'xuéxí', 'học tập'],
    ['读书', 'dúshū', 'đọc sách, đi học'],
    ['做', 'zuò', 'làm'],
    ['唱歌', 'chàng gē', 'hát'],
    ['玩', 'wán', 'chơi'],
    ['好听', 'hǎotīng', 'nghe hay'],
    ['朋友', 'péngyou', 'bạn bè'],
    ['和', 'hé', 'và, với'],
    ['白天', 'báitiān', 'ban ngày'],
    ['第', 'dì', 'thứ (thứ nhất, thứ hai)']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('好')} cộng giác quan ra lời khen: ${zh('好听')} nghe hay, ${zh('好看')} nhìn đẹp, ${zh('好吃')} ăn ngon.</p>

<h2>Ngữ pháp HSK 1 bài 9: 4 điểm cần nắm</h2>
<h3>1. Bao giờ, ở đâu, làm gì</h3>
<p>Công thức: <strong>ai + thời gian + ${zh('在')} nơi chốn + làm gì</strong>. ${zh('我明天上午在学校学习。')} Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí. (Sáng mai tôi học ở trường.) Tiếng Việt nói "học ở trường sáng mai" được, tiếng Trung thì không đảo như vậy.</p>
${table(['Ai', 'Bao giờ', 'Ở đâu', 'Làm gì'], [
    [zh('我'), zh('明天上午'), zh('在学校'), zh('学习')],
    [zh('妈妈'), zh('晚上'), zh('在家'), zh('看电视')],
    [zh('我们'), zh('七点'), zh('在书店外边'), zh('见')]
  ])}
<h3>2. Chỗ này có gì: 有 và 是</h3>
<p>Nơi chốn đứng đầu câu. ${zh('学校前边有一家书店。')} Xuéxiào qiánbian yǒu yì jiā shūdiàn. (Phía trước trường có một hiệu sách.) Dùng ${zh('是')} khi nói rõ chỗ đó chính là gì: ${zh('书店前边是一家超市。')} (Trước hiệu sách là một siêu thị.)</p>
<p>Phủ định bằng ${zh('没有')} và bỏ luôn số đếm: ${zh('桌子上没有书。')} Không nói ${zh('桌子上没有一本书')}.</p>
<h3>3. 第: thứ mấy</h3>
<p>Thêm ${zh('第')} trước số: ${zh('第一')} (thứ nhất), ${zh('第二')} (thứ hai). Có danh từ thì vẫn cần lượng từ: ${zh('第二本书')} (quyển sách thứ hai). Ở đây dùng ${zh('二')}, không dùng ${zh('两')}.</p>
<h3>4. 上 và 边 đọc nhẹ</h3>
<p>Sau danh từ, ${zh('上')} đọc nhẹ là shang: ${zh('椅子上')} yǐzi shang. ${zh('边')} trong ${zh('前边, 外边')} cũng đọc nhẹ là bian.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 9.</p>
${dialogue([
    ['A', '你明天上午在哪儿学习？', 'Nǐ míngtiān shàngwǔ zài nǎr xuéxí?', 'Sáng mai bạn học ở đâu?'],
    ['B', '我明天上午在学校学习。', 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.', 'Sáng mai tôi học ở trường.'],
    ['A', '学校前边有一家书店，我们中午在书店外边见吧。', 'Xuéxiào qiánbian yǒu yì jiā shūdiàn, wǒmen zhōngwǔ zài shūdiàn wàibian jiàn ba.', 'Trước trường có hiệu sách, trưa mình gặp nhau ở ngoài hiệu sách nhé.'],
    ['B', '好！你想买书吗？', 'Hǎo! Nǐ xiǎng mǎi shū ma?', 'Được! Bạn muốn mua sách à?'],
    ['A', '想，我想买第二本中文书。', 'Xiǎng, wǒ xiǎng mǎi dì-èr běn Zhōngwén shū.', 'Ừ, tôi muốn mua quyển sách tiếng Trung thứ hai.'],
    ['B', '第一本呢？', 'Dì-yī běn ne?', 'Thế quyển thứ nhất đâu?'],
    ['A', '我的小狗很喜欢第一本。', 'Wǒ de xiǎogǒu hěn xǐhuan dì-yī běn.', 'Con chó nhỏ nhà tôi rất thích quyển thứ nhất.']
  ])}

<h2>Bài tập HSK 1 bài 9 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('在家')} / ${zh('晚上')} / ${zh('我')} / ${zh('看电视')}</li>
<li>${zh('有')} / ${zh('前边')} / ${zh('医院')} / ${zh('一家书店')}</li>
<li>${zh('第一本')} / ${zh('是')} / ${zh('这')} / ${zh('我的')} / ${zh('中文书')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('我在学校明天学习。')}</li>
<li>${zh('椅子上没有一只猫。')}</li>
<li>${zh('这是第两个学生。')}</li>
<li>${zh('我朋友的歌很好听。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Trên ghế có một quyển sách.</li>
<li>Chiều nay tôi chơi với bạn ở nhà.</li>
<li>Trước rạp chiếu phim là một siêu thị.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('我晚上在家看电视。')}</li>
<li>${zh('医院前边有一家书店。')}</li>
<li>${zh('这是我的第一本中文书。')}</li>
<li>Sai. ${zh('我明天在学校学习。')} Bao giờ trước, ở đâu sau.</li>
<li>Sai. ${zh('椅子上没有猫。')} Câu phủ định bỏ số đếm.</li>
<li>Sai. ${zh('这是第二个学生。')}</li>
<li>Đúng. ${zh('好听')} dùng để khen bài hát, giọng nói.</li>
<li>${zh('椅子上有一本书。')} Yǐzi shang yǒu yì běn shū.</li>
<li>${zh('我今天下午和朋友在家玩。')} Wǒ jīntiān xiàwǔ hé péngyou zài jiā wán.</li>
<li>${zh('电影院前边是一家超市。')} Diànyǐngyuàn qiánbian shì yì jiā chāoshì.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Thời gian đứng đầu câu được không?</h3>
<p>Được: ${zh('明天上午我在学校学习。')} Trước hay sau chủ ngữ đều đúng, miễn là đứng trước nơi chốn.</p>
<h3>Sách của tôi bài 9 là "Con trai anh làm việc ở đâu"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD9}">bài 9 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON10}">bài 10: ${zh('这儿的苹果真便宜')}</a> (Táo ở đây thật rẻ) để học cách mua đồ, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-8">bài 8</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'luyen-viet-chu-han-hsk-3', cover: 'luyen-viet-chu-han-hsk-3.jpg', category: TIPS,
    title: 'Luyện viết chữ Hán HSK 3: nhìn pinyin viết đúng chữ',
    seoTitle: 'Luyện viết chữ Hán HSK 3: nhìn pinyin viết đúng chữ',
    description: 'Luyện viết chữ Hán HSK 3 theo đề mới: 4 bước nhìn pinyin viết chữ, bảng chữ cùng âm hay nhầm, mẹo nhớ theo bộ và 20 câu luyện có đáp án.',
    focusKeyword: 'luyện viết chữ Hán HSK 3', coverAlt: 'Luyện viết chữ Hán HSK 3: nhìn pinyin viết đúng chữ', content: vietChu,
    art: { badge: 'Chinh phục HSK 3', title: ['Nhìn pinyin', 'viết chữ Hán HSK 3'], sub: '4 bước · Chữ hay nhầm · 20 câu luyện', hanzi: '字' }
  },
  {
    slug: 'bai-doc-hsk-3', cover: 'bai-doc-hsk-3.jpg', category: TIPS,
    title: 'Bài đọc HSK 3: 5 đoạn văn ngắn có câu hỏi, đáp án',
    seoTitle: 'Bài đọc HSK 3: 5 đoạn văn ngắn có câu hỏi, đáp án',
    description: 'Bài đọc HSK 3 gồm 5 đoạn văn ngắn, 10 câu hỏi kiểu đề mới, có đáp án chỉ rõ chỗ tìm, pinyin và bản dịch tiếng Việt. Làm thử trong 12 phút.',
    focusKeyword: 'bài đọc HSK 3', coverAlt: '5 bài đọc HSK 3 có câu hỏi và đáp án', content: baiDoc,
    art: { badge: 'Chinh phục HSK 3', title: ['Bài đọc HSK 3', '5 đoạn văn ngắn'], sub: '10 câu hỏi · Đáp án · Pinyin và dịch', hanzi: '文' }
  },
  {
    slug: 'phan-biet-haishi-va-huozhe', cover: 'phan-biet-haishi-va-huozhe.jpg', category: GRAMMAR,
    title: 'Phân biệt 还是 và 或者: hai chữ "hoặc" dùng khi nào?',
    seoTitle: 'Phân biệt 还是 và 或者: mẹo nhớ, bài tập có đáp án',
    description: 'Phân biệt 还是 và 或者 trong tiếng Trung: hỏi để chọn dùng 还是, kể khả năng dùng 或者. Có bảng so sánh, 3 cái bẫy và 10 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 还是 và 或者', coverAlt: 'Phân biệt 还是 và 或者 trong tiếng Trung', content: haishi,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '还是 và 或者'], sub: 'Mẹo nhớ · 3 cái bẫy · 10 câu bài tập', hanzi: '或' }
  },
  {
    slug: 'hsk-1-bai-8', cover: 'hsk-1-bai-8.jpg', category: HSK1, order: 8,
    title: 'HSK 1 bài 8 (3.0): 我爸爸也在医院工作 (Bố tôi cũng làm việc ở bệnh viện) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 8 (3.0) 我爸爸也在医院工作: từ vựng, bài tập',
    description: 'HSK 1 bài 8 giáo trình 3.0 我爸爸也在医院工作: nói vị trí, nơi làm việc, dùng 在 và 能. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 8', coverAlt: 'HSK 1 bài 8 giáo trình 3.0: 我爸爸也在医院工作, bố tôi cũng làm việc ở bệnh viện', content: bai8,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 8:', '我爸爸也在医院工作'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '医' }
  },
  {
    slug: 'hsk-1-bai-9', cover: 'hsk-1-bai-9.jpg', category: HSK1, order: 9,
    title: 'HSK 1 bài 9 (3.0): 我明天上午在学校学习 (Sáng mai tôi học ở trường) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 9 (3.0) 我明天上午在学校学习: từ vựng, bài tập',
    description: 'HSK 1 bài 9 giáo trình 3.0 我明天上午在学校学习: ghép thời gian và nơi chốn, câu có 有 và 第. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 9', coverAlt: 'HSK 1 bài 9 giáo trình 3.0: 我明天上午在学校学习, sáng mai tôi học ở trường', content: bai9,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 9:', '我明天上午在学校学习'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '学' }
  }
];

module.exports = { posts, categories: [] };
