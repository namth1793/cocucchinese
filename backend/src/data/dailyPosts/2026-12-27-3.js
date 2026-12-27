/** Giới thiệu giáo trình YCT quyển 1 đến 4 cho phụ huynh và giáo viên, mỗi quyển một bài. */
const { zh, table, list, post, vocab, lessons, GIA_SU } = require('../bookPostKit');
const IDS = require('../bookLessonIds');

const SERIES = 'Giáo trình YCT';
const slug = (n) => `giao-trinh-yct-${n}`;
const book = (n) => post(slug(n), `giáo trình YCT ${n}`);
const COURSE = {
  1: '/courses/a101fd15-ca36-451d-9012-d6f8433e7efe', 2: '/courses/1cd14baa-2648-4ff6-bd2d-bdddcb33232a',
  3: '/courses/b121665d-ab49-4d11-8709-f9f5dfbcc17a', 4: '/courses/d9f0ce37-7149-452d-8a39-2d834e2c214c'
};
const HSK1 = post('giao-trinh-hsk-1', 'giáo trình HSK 1');
const NO_PDF = 'Sách đang bán và có bản quyền, nên HSK 360 không đăng file PDF. Sách giấy in màu cũng hợp với trẻ hơn nhìn màn hình.';

const info = (n, compile, pages, words, grammar) => table(['Mục', 'Thông tin'], [
  ['Tên gốc', zh(`YCT标准教程${n}`)],
  ['Chủ biên', `${zh('苏英霞')}, bản tiếng Việt ghi là Tô Hà Anh`],
  ...(compile ? [['Biên soạn', compile]] : []),
  ['Nhà xuất bản gốc', zh('高等教育出版社')],
  ['Bản tiếng Việt', 'NXB Tổng hợp TP.HCM'],
  ...(pages ? [['Số trang', pages]] : []),
  ['Số bài', '11 bài học và 1 bài ôn tập'],
  ['Từ mới', `${words} từ`],
  ['Ngữ pháp', `${grammar} điểm`]
]) + '\n<p>Số từ và số điểm ngữ pháp lấy theo trang giới thiệu sách của nơi bán và trung tâm tiếng Trung.</p>';

/** Quyển sách ứng với cấp thi nào: 6 quyển sách nhưng chỉ có 4 cấp thi viết. */
const levels = (now) => {
  const b = (n) => (n === now ? `<strong>Quyển ${n}</strong>` : n < 5 ? post(slug(n), `Quyển ${n}`) : `Quyển ${n}`);
  return table(['Sách', 'Cấp thi', 'Từ cần cho kỳ thi'], [
    [b(1), 'YCT cấp 1', '80'],
    [b(2), 'YCT cấp 2', '150'],
    [`${b(3)} và ${b(4)}`, 'YCT cấp 3', '300'],
    ['Quyển 5 và Quyển 6', 'YCT cấp 4', '600']
  ]);
};

const yct1 = `
<p><strong>Giáo trình YCT 1</strong> là cuốn đầu tiên trong bộ 6 quyển dạy tiếng Trung cho trẻ em và thiếu niên. Sách có 12 bài, 80 từ, hình in màu, bài nào cũng có trò chơi, bài hát và truyện tranh ngắn. Bài này viết cho ba mẹ: con mấy tuổi thì học được, một bài học ra sao, ba mẹ không biết tiếng Trung có kèm được không.</p>

<h2>Những điểm chính</h2>
${list([
    'YCT là kỳ thi tiếng Trung quốc tế dành cho học sinh dưới 16 tuổi, tiếng mẹ đẻ không phải tiếng Trung.',
    'Mỗi bài chỉ có 2 câu trọng tâm và khoảng 10 từ mới.',
    'Mọi chữ Hán ở cấp này đều có pinyin.',
    'Học đều 2 buổi mỗi tuần thì khoảng 5 đến 6 tháng là xong.'
  ])}

<h2>Thông tin giáo trình YCT 1</h2>
${info(1, 'Kim Phi Phi, Vương Lôi', '72 trang', 80, 10)}
<p>Đi kèm còn có sách bài tập (sách hoạt động) bán riêng.</p>

<h2>Danh sách 12 bài trong giáo trình YCT 1</h2>
${lessons([
    ['你好！', 'Nǐ hǎo!', 'Xin chào!'],
    ['你叫什么？', 'Nǐ jiào shénme?', 'Bạn tên là gì?'],
    ['他是谁？', 'Tā shì shéi?', 'Bạn ấy là ai?'],
    ['我家有四口人。', 'Wǒ jiā yǒu sì kǒu rén.', 'Nhà mình có bốn người.'],
    ['我6岁。', 'Wǒ liù suì.', 'Mình 6 tuổi.'],
    ['你的个子真高！', 'Nǐ de gèzi zhēn gāo!', 'Bạn cao thật!'],
    ['这是谁的狗？', 'Zhè shì shéi de gǒu?', 'Đây là chó của ai?'],
    ['我去商店。', 'Wǒ qù shāngdiàn.', 'Mình đi cửa hàng.'],
    ['今天星期几？', 'Jīntiān xīngqī jǐ?', 'Hôm nay thứ mấy?'],
    ['现在几点？', 'Xiànzài jǐ diǎn?', 'Bây giờ là mấy giờ?'],
    ['你吃什么？', 'Nǐ chī shénme?', 'Bạn ăn gì?'],
    ['复习', 'Fùxí', 'Ôn tập']
  ], { ids: IDS.yct1 })}
<p>Bấm vào tên bài để cho con làm bài tương tác theo cùng chủ đề.</p>

<h2>Một bài học gồm những gì?</h2>
${list([
    '<strong>2 câu trọng tâm</strong> của bài, con thuộc hai câu này là đạt.',
    '<strong>Từ mới</strong> kèm hình vẽ.',
    '<strong>2 bài đọc ngắn</strong> có câu hỏi hiểu bài.',
    '<strong>Trò chơi và hoạt động</strong> làm cùng bạn hoặc ba mẹ.',
    '<strong>Bài hát, truyện tranh nhỏ</strong> và một trang thi thử YCT.'
  ], 'ol')}

<h2>Học thử bài 1 cùng con trong 10 phút</h2>
${vocab([
    ['你好', 'nǐ hǎo', 'xin chào'],
    ['老师', 'lǎoshī', 'thầy cô giáo'],
    ['再见', 'zàijiàn', 'tạm biệt'],
    ['一、二、三', 'yī, èr, sān', 'một, hai, ba']
  ])}
${list([
    '<strong>Trò "ai đến chơi":</strong> ba mẹ gõ cửa, con mở và nói ' + zh('你好') + '. Đi ra thì nói ' + zh('再见') + '.',
    '<strong>Đếm bậc thang:</strong> mỗi bậc đếm một số bằng tiếng Trung.',
    '<strong>Đóng vai cô giáo:</strong> con chào ' + zh('老师好') + ' (lǎoshī hǎo), rồi đổi vai.'
  ])}
<p>Nếu con thích và nhớ được 3 từ sau buổi đầu thì con đã sẵn sàng.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Bài ngắn, nhiều hình và trò chơi', 'Chỉ 80 từ, bé học nhanh sẽ thấy ít'],
    ['Có đích rõ ràng: thi YCT cấp 1', 'Luyện viết chữ ít, cần thêm vở tập viết'],
    ['Có truyện và bài hát để ôn lại', 'Trò chơi cần người chơi cùng, bé khó tự học']
  ])}

<h2>Con mấy tuổi thì học được?</h2>
${list([
    '<strong>Dưới 6 tuổi:</strong> học nghe và nói theo bài hát, chưa cần viết.',
    '<strong>6 đến 10 tuổi:</strong> hợp nhất. Một buổi khoảng 30 phút, mỗi bài học 3 đến 4 buổi.',
    '<strong>Từ 12 tuổi:</strong> học rất nhanh, có thể xong trong 2 đến 3 tháng. Con muốn thi HSK sớm thì xem ' + HSK1 + '.'
  ])}
<p>Độ tuổi trên là gợi ý của HSK 360, không phải quy định của kỳ thi.</p>

<h2>YCT 1 nằm ở đâu trong bộ 6 quyển?</h2>
${levels(1)}
<p>Bộ sách có 6 quyển nhưng kỳ thi viết chỉ có 4 cấp. Hai cuốn đầu thì sách và cấp thi trùng số, từ quyển 3 trở đi thì không trùng nữa.</p>

<h2>Câu hỏi của phụ huynh</h2>
<h3>Ba mẹ không biết tiếng Trung thì kèm con được không?</h3>
<p>Được với phần nghe, trò chơi và ôn từ. Phần phát âm thì nên có thầy cô sửa trong tháng đầu, vì trẻ bắt chước rất nhanh, cả cái đúng lẫn cái sai.</p>
<h3>Giáo trình YCT 1 có file PDF không?</h3>
<p>${NO_PDF}</p>
<h3>Thi YCT cấp 1 có khó không?</h3>
<p>Đề có 35 câu làm trong 35 phút, gồm nghe và đọc, có hình và pinyin. Đạt 120 trên 200 điểm là đỗ.</p>

<h2>Kết luận</h2>
<p>Đây là cuốn khởi đầu nhẹ nhàng, hợp với đa số học sinh tiểu học. Ba mẹ cho con thử <a href="${COURSE[1]}">khoá YCT 1</a> trước khi mua sách. Cần thầy cô dạy riêng cho bé, ba mẹ xem ${GIA_SU}.</p>
`;

const yct2 = `
<p><strong>Giáo trình YCT 2</strong> dành cho bé đã xong quyển 1. Sách có 12 bài và 86 từ mới. Từ chỉ nhiều hơn chút ít, nhưng ngữ pháp tăng từ 10 lên 23 điểm, nên đây là lúc nhiều bé bắt đầu kêu khó. Ba mẹ xem trước 12 bài và cách giúp con qua đoạn này.</p>

<h2>Thông tin giáo trình YCT 2</h2>
${info(2, '', '', 86, 23)}
<p>Cộng với 80 từ của ${book(1)}, con có khoảng 166 từ, đủ cho mức 150 từ của kỳ thi YCT cấp 2.</p>

<h2>Con đã sẵn sàng học YCT 2 chưa?</h2>
<p>Ba mẹ hỏi con 5 câu này, đọc to hoặc chỉ vào chữ:</p>
${list([
    `${zh('你叫什么？')} (Nǐ jiào shénme?) Con nói được tên mình.`,
    `${zh('你几岁？')} (Nǐ jǐ suì?) Con nói được tuổi.`,
    `${zh('你家有几口人？')} (Nǐ jiā yǒu jǐ kǒu rén?) Con nói được số người trong nhà.`,
    `${zh('现在几点？')} (Xiànzài jǐ diǎn?) Con nhìn đồng hồ và nói giờ chẵn.`,
    `${zh('你吃什么？')} (Nǐ chī shénme?) Con kể được 2 món.`
  ], 'ol')}
<p>Trả lời được 4 câu là con học quyển 2 được. Được 2 đến 3 câu thì ôn quyển 1 thêm 2 tuần.</p>

<h2>Danh sách 12 bài trong giáo trình YCT 2</h2>
${lessons([
    ['我可以坐这儿吗？', 'Wǒ kěyǐ zuò zhèr ma?', 'Mình ngồi đây được không?'],
    ['你早上几点起床？', 'Nǐ zǎoshang jǐ diǎn qǐchuáng?', 'Buổi sáng bạn dậy lúc mấy giờ?'],
    ['你的铅笔呢？', 'Nǐ de qiānbǐ ne?', 'Bút chì của bạn đâu?'],
    ['书包里有两本书。', 'Shūbāo li yǒu liǎng běn shū.', 'Trong cặp có hai quyển sách.'],
    ['你会不会做饭？', 'Nǐ huì bu huì zuò fàn?', 'Bạn có biết nấu ăn không?'],
    ['包子多少钱一个？', 'Bāozi duōshao qián yí ge?', 'Bánh bao bao nhiêu tiền một cái?'],
    ['今天比昨天热。', 'Jīntiān bǐ zuótiān rè.', 'Hôm nay nóng hơn hôm qua.'],
    ['马丁比我大三岁。', 'Mǎdīng bǐ wǒ dà sān suì.', 'Martin lớn hơn mình ba tuổi.'],
    ['你今天做什么了？', 'Nǐ jīntiān zuò shénme le?', 'Hôm nay bạn đã làm gì?'],
    ['你怎么了？', 'Nǐ zěnme le?', 'Bạn bị sao thế?'],
    ['我来北京一年了。', 'Wǒ lái Běijīng yì nián le.', 'Mình đến Bắc Kinh một năm rồi.'],
    ['复习', 'Fùxí', 'Ôn tập']
  ], { ids: IDS.yct2 })}

<h2>Soi bài 1: xin phép lịch sự</h2>
<p>Bài đầu dạy con xin phép, một kỹ năng dùng được ngay ở lớp:</p>
${list([
    `${zh('我可以喝水吗？')} (Wǒ kěyǐ hē shuǐ ma?) Con uống nước được không ạ?`,
    `${zh('可以，请坐。')} (Kěyǐ, qǐng zuò.) Được, mời ngồi.`,
    `${zh('对不起。')} (Duìbuqǐ.) Xin lỗi. ${zh('没关系。')} (Méi guānxi.) Không sao.`
  ])}
<p><strong>Trò chơi ở nhà:</strong> trong một buổi tối, con muốn gì đều phải hỏi bằng mẫu ${zh('我可以……吗？')}. Ba mẹ chỉ cần đáp ${zh('可以')} (được) hoặc ${zh('不可以')} (không được).</p>

<h2>Ba chỗ bé hay vấp ở quyển 2</h2>
${table(['Bé hay nói', 'Nói đúng', 'Mẹo nhớ'], [
    [zh('二本书'), zh('两本书'), 'Đếm đồ vật dùng ' + zh('两')],
    [zh('今天热比昨天'), zh('今天比昨天热'), 'So sánh: người hoặc vật trước, tính từ đứng cuối'],
    [zh('你会不会做饭吗？'), zh('你会不会做饭？'), 'Có ' + zh('会不会') + ' thì bỏ ' + zh('吗')]
  ])}

<h2>Ưu điểm và nhược điểm</h2>
${list([
    '<strong>Ưu:</strong> chủ đề ở trường, ở nhà, đi mua đồ, bé dùng được ngay.',
    '<strong>Ưu:</strong> vẫn giữ trò chơi, bài hát, truyện nhỏ và trang thi thử như quyển 1.',
    '<strong>Nhược:</strong> nhiều mẫu câu trong thời gian ngắn, học cả bài một buổi là quá tải.',
    '<strong>Nhược:</strong> phần viết chữ vẫn ít, cần tập viết thêm.'
  ])}

<h2>Lịch học gợi ý cho một bài</h2>
${table(['Buổi', 'Việc làm', 'Thời gian'], [
    ['1', 'Nghe và học từ mới qua hình', '30 phút'],
    ['2', 'Đọc 2 bài ngắn, đóng vai', '30 phút'],
    ['3', 'Trò chơi, bài hát, truyện nhỏ', '30 phút'],
    ['4', 'Làm trang thi thử, sửa lỗi', '30 phút']
  ])}

<h2>YCT 2 tương đương HSK mấy?</h2>
<p>Theo bảng đối chiếu cũ của kỳ thi, YCT cấp 2 ngang HSK 1. Bảng đó lập khi HSK 1 chỉ có 150 từ. Nay HSK 1 cần 300 từ, nên bé xong quyển 2 chưa đủ từ để thi HSK 1 mới.</p>
${levels(2)}

<h2>Câu hỏi của phụ huynh</h2>
<h3>Có bắt đầu luôn từ quyển 2 được không?</h3>
<p>Được nếu con đã học tiếng Trung ở nơi khác và trả lời được 4 trong 5 câu ở trên.</p>
<h3>Thi YCT cấp 2 gồm những gì?</h3>
<p>Đề có 40 câu trong 50 phút, phần nghe và phần đọc, có pinyin. Đạt 120 trên 200 điểm là đỗ.</p>
<h3>Có file PDF không?</h3>
<p>${NO_PDF}</p>

<h2>Kết luận</h2>
<p>Quyển 2 giúp bé chuyển từ nói từng từ sang nói cả câu. Ba mẹ đừng vội, mỗi bài một tuần là vừa. Cho con luyện thêm tại <a href="${COURSE[2]}">khoá YCT 2</a>, xong thì lên ${book(3)}. Con ngại nói thì học cùng ${GIA_SU} sẽ mạnh dạn hơn.</p>
`;

const yct3 = `
<p><strong>Giáo trình YCT 3</strong> có 12 bài, 80 từ mới và 26 điểm ngữ pháp, nhiều ngữ pháp nhất trong 4 quyển đầu. Có một điều ba mẹ rất hay nhầm: học xong quyển 3 chưa phải là đủ để thi YCT cấp 3. Bài này giải thích vì sao, rồi đi vào nội dung sách.</p>

<h2>Sách YCT 3 khác kỳ thi YCT cấp 3</h2>
${levels(3)}
<p>Kỳ thi cấp 3 cần 300 từ. Học xong ba quyển đầu, con có khoảng 246 từ. Học thêm ${book(4)} thì được khoảng 324 từ, lúc đó mới đủ. Vì vậy hãy đăng ký thi cấp 3 sau khi xong quyển 4.</p>

<h2>Thông tin giáo trình YCT 3</h2>
${info(3, 'Vương Thục Hồng, Hách Lâm', '80 trang', 80, 26)}

<h2>Danh sách 12 bài trong giáo trình YCT 3</h2>
${lessons([
    ['我三年级。', 'Wǒ sān niánjí.', 'Mình học lớp ba.'],
    ['你喜欢什么运动？', 'Nǐ xǐhuan shénme yùndòng?', 'Bạn thích môn thể thao nào?'],
    ['我在画画儿呢。', 'Wǒ zài huà huàr ne.', 'Mình đang vẽ tranh.'],
    ['喂，您好！', 'Wéi, nín hǎo!', 'A lô, xin chào ạ!'],
    ['再吃几个。', 'Zài chī jǐ ge.', 'Ăn thêm mấy cái nữa đi.'],
    ['我能自己穿。', 'Wǒ néng zìjǐ chuān.', 'Con tự mặc được.'],
    ['生日快乐！', 'Shēngrì kuàilè!', 'Chúc mừng sinh nhật!'],
    ['下雪了。', 'Xià xuě le.', 'Tuyết rơi rồi.'],
    ['笑一笑！', 'Xiào yi xiào!', 'Cười lên nào!'],
    ['谁跑得快？', 'Shéi pǎo de kuài?', 'Ai chạy nhanh?'],
    ['妈妈把糖给弟弟了。', 'Māma bǎ táng gěi dìdi le.', 'Mẹ đưa kẹo cho em trai rồi.'],
    ['复习', 'Fùxí', 'Ôn tập']
  ])}

<h2>Ba mẫu câu quan trọng nhất của quyển này</h2>
<h3>1. Đang làm gì: ${zh('在……呢')}</h3>
<p>${zh('我在看书呢。')} (Wǒ zài kàn shū ne.) Con đang đọc sách. <strong>Trò chơi:</strong> một người diễn động tác, người kia đoán ${zh('你在……呢')}.</p>
<h3>2. Làm thế nào: động từ + ${zh('得')}</h3>
<p>${zh('他写得很好。')} (Tā xiě de hěn hǎo.) Bạn ấy viết rất đẹp. <strong>Trò chơi:</strong> thi chạy, thi vẽ rồi khen nhau bằng mẫu này.</p>
<h3>3. Câu chữ ${zh('把')}</h3>
<p>${zh('我把书给老师了。')} (Wǒ bǎ shū gěi lǎoshī le.) Con đưa sách cho cô rồi. <strong>Trò chơi:</strong> ba mẹ ra lệnh ${zh('把书给我')} (đưa sách cho mẹ), con làm theo rồi đổi vai.</p>
<p>Câu chữ ${zh('把')} là phần người lớn cũng thấy khó. Với trẻ, đừng giảng quy tắc, cứ chơi trò ra lệnh vài hôm là con quen.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Con nói được câu dài, kể được việc đang làm', '26 điểm ngữ pháp, dễ quên nếu nghỉ lâu'],
    ['Tình huống gần gũi: gọi điện, sinh nhật, thể thao', 'Pinyin vẫn đi kèm, bé dễ ỷ vào pinyin'],
    ['Bài hát và truyện nhỏ giúp ôn lại', 'Cần người lớn chơi cùng']
  ])}

<h2>Bé nào nên học quyển 3?</h2>
${list([
    'Bé đã xong ' + book(2) + ' và nói được câu so sánh như ' + zh('今天比昨天热') + '.',
    'Bé đọc được khoảng 100 chữ hoặc từ không cần nhìn pinyin.',
    'Bé dưới 7 tuổi thì nên học chậm, mỗi bài 2 tuần.'
  ])}
<p>Mới chuyển từ chỗ khác sang, chưa rõ con ở mức nào, thì cho con làm thử bài ôn tập (bài 12) của quyển 2.</p>

<h2>Cách giúp con bớt phụ thuộc pinyin</h2>
${list([
    'Lần đọc đầu nhìn cả pinyin, lần thứ hai lấy thước che pinyin.',
    'Mỗi tuần chọn 5 chữ dán ở tủ lạnh, chỉ viết chữ Hán.',
    'Cho con viết tay 3 chữ mỗi ngày, đúng thứ tự nét.'
  ], 'ol')}
<p>Tập từ bây giờ rất có lợi, vì phần đọc của kỳ thi YCT cấp 4 không còn pinyin.</p>

<h2>Câu hỏi của phụ huynh</h2>
<h3>YCT 3 tương đương HSK mấy?</h3>
<p>Theo bảng đối chiếu cũ, kỳ thi YCT cấp 3 ngang HSK 2, khi đó HSK 2 là 300 từ. Theo đề cương mới, HSK 1 đã là 300 từ và HSK 2 là 500 từ. Tính theo số từ, YCT cấp 3 nay chỉ gần HSK 1.</p>
<h3>Đề thi YCT cấp 3 thế nào?</h3>
<p>Đề có 60 câu trong 60 phút: 35 câu nghe, 25 câu đọc, vẫn có pinyin. Đạt 120 trên 200 điểm là đỗ.</p>
<h3>Có file PDF không?</h3>
<p>${NO_PDF}</p>

<h2>Kết luận</h2>
<p>Quyển 3 là bước để con nói thành câu hoàn chỉnh. Hãy ưu tiên nói và chơi, điểm số tính sau. Bài học theo sách được cập nhật dần ở <a href="${COURSE[3]}">khoá YCT 3</a>. Trong lúc đó con ôn lại tại <a href="${COURSE[2]}">khoá YCT 2</a> hoặc học cùng ${GIA_SU}.</p>
`;

const yct4 = `
<p><strong>Giáo trình YCT 4</strong> gồm 12 bài, 78 từ mới và 20 điểm ngữ pháp. Học xong quyển này, con có khoảng 324 từ, đủ sức thi YCT cấp 3. Tên sách là "YCT 4" nhưng chưa phải để thi YCT cấp 4, ba mẹ xem kỹ bảng dưới để khỏi đăng ký nhầm.</p>

<h2>Học xong giáo trình YCT 4 thì thi cấp mấy?</h2>
${levels(4)}
<p>Kỳ thi YCT cấp 4 cần 600 từ, tức phải học hết quyển 6. Đề cấp 4 có 80 câu trong 85 phút, có cả phần viết, và phần đọc không còn pinyin. Cho con thi cấp 4 ngay sau quyển 4 là quá sức.</p>

<h2>Thông tin giáo trình YCT 4</h2>
${info(4, 'Vương Thục Hồng, Giải Hồng', '80 trang', 78, 20)}

<h2>Danh sách 12 bài trong giáo trình YCT 4</h2>
${lessons([
    ['我们有一百零八个学生。', 'Wǒmen yǒu yìbǎi líng bā ge xuésheng.', 'Trường mình có 108 học sinh.'],
    ['你学汉语多长时间了？', 'Nǐ xué Hànyǔ duō cháng shíjiān le?', 'Bạn học tiếng Trung bao lâu rồi?'],
    ['早上八点半就开门。', 'Zǎoshang bā diǎn bàn jiù kāimén.', 'Tám rưỡi sáng đã mở cửa.'],
    ['我感冒了。', 'Wǒ gǎnmào le.', 'Mình bị cảm rồi.'],
    ['把门关上。', 'Bǎ mén guānshang.', 'Đóng cửa lại.'],
    ['你去过我们的新教室吗？', 'Nǐ qùguo wǒmen de xīn jiàoshì ma?', 'Bạn đến phòng học mới chưa?'],
    ['你们每天怎么去学校？', 'Nǐmen měi tiān zěnme qù xuéxiào?', 'Hằng ngày các bạn đi học bằng gì?'],
    ['要下雨了。', 'Yào xià yǔ le.', 'Sắp mưa rồi.'],
    ['你是什么时候去的？', 'Nǐ shì shénme shíhou qù de?', 'Bạn đi lúc nào thế?'],
    ['爸爸为什么不休息？', 'Bàba wèi shénme bù xiūxi?', 'Sao bố không nghỉ ngơi?'],
    ['它长得很快。', 'Tā zhǎng de hěn kuài.', 'Nó lớn rất nhanh.'],
    ['复习', 'Fùxí', 'Ôn tập']
  ])}

<h2>Soi 3 bài khó nhất</h2>
<h3>Bài 3: ${zh('就')} nghĩa là "đã", sớm hơn mình nghĩ</h3>
<p>${zh('他六点就起床了。')} (Tā liù diǎn jiù qǐchuáng le.) Bạn ấy 6 giờ đã dậy rồi. Cặp với nó là ${zh('才')}, nghĩa là "mới", muộn hơn mình nghĩ. Ba mẹ muốn hiểu kỹ để giảng cho con thì đọc bài ${post('phan-biet-cai-va-jiu', 'phân biệt 才 và 就')}.</p>
<h3>Bài 6: ${zh('过')} chỉ việc đã từng làm</h3>
<p>${zh('我去过北京。')} (Wǒ qùguo Běijīng.) Mình từng đến Bắc Kinh. Cho con kể 3 nơi đã từng đi là nhớ ngay.</p>
<h3>Bài 9: ${zh('是……的')} hỏi thời gian, cách thức</h3>
<p>${zh('我是坐飞机去的。')} (Wǒ shì zuò fēijī qù de.) Mình đi bằng máy bay. Mẫu này dùng khi hai bên đều biết việc đã xảy ra, chỉ hỏi thêm lúc nào, bằng gì.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Ngữ pháp gần với chương trình HSK, sau này chuyển sang dễ', 'Tên sách dễ làm ba mẹ hiểu nhầm cấp thi'],
    ['Chủ đề đời sống: ốm, thời tiết, đi học', 'Từ mới ít hơn nhiều so với HSK'],
    ['Vẫn nhẹ, mỗi bài khoảng 7 từ mới', 'Bé trên 12 tuổi có thể thấy hình thức hơi trẻ con']
  ])}

<h2>Sau quyển 4 nên học tiếp YCT hay chuyển sang HSK?</h2>
${table(['Tình huống của con', 'Nên chọn'], [
    ['Dưới 10 tuổi, đang thích học', 'Học tiếp YCT quyển 5, quyển 6'],
    ['Từ 11, 12 tuổi, tập trung tốt', 'Chuyển sang ' + HSK1 + ', học nhanh phần đã biết'],
    ['Cần chứng chỉ để thi vào trường chuyên', 'Chuyển sang HSK sớm, xem ' + post('de-thi-chuyen-tieng-trung-vao-lop-10', 'đề thi chuyên tiếng Trung vào lớp 10')],
    ['Sống ở nước ngoài, học để nói với ông bà', 'Giữ YCT, thêm giờ nói, xem ' + post('tieng-trung-cho-tre-em-viet-o-nuoc-ngoai', 'tiếng Trung cho trẻ em Việt ở nước ngoài')]
  ])}

<h2>Lịch học 12 tuần</h2>
${list([
    '<strong>Tuần 1 đến 11:</strong> mỗi tuần một bài, 3 buổi 30 phút.',
    '<strong>Cuối tuần:</strong> con kể lại truyện nhỏ của bài bằng lời của mình, ba mẹ quay video để thấy con tiến bộ.',
    '<strong>Tuần 12:</strong> ôn tập và làm một đề YCT cấp 3.'
  ])}

<h2>Câu hỏi của phụ huynh</h2>
<h3>YCT 4 tương đương HSK mấy?</h3>
<p>Kỳ thi YCT cấp 4 từng được xếp ngang HSK 3, vì cả hai cùng 600 từ. Nay HSK 3 đã lên 1.000 từ, nên 600 từ nằm giữa HSK 2 và HSK 3. Còn riêng sách quyển 4 với khoảng 324 từ thì gần HSK 1.</p>
<h3>Bỏ quyển 3, học thẳng quyển 4 được không?</h3>
<p>Không nên. Bài 5 của quyển 4 dùng lại câu chữ ${zh('把')} đã học trong ${book(3)}.</p>
<h3>Có file PDF không?</h3>
<p>${NO_PDF}</p>

<h2>Kết luận</h2>
<p>Quyển 4 khép lại chặng 300 từ đầu tiên của con. Xong sách, hãy cho con thi YCT cấp 3 để có động lực. Bài học theo sách được cập nhật dần ở <a href="${COURSE[4]}">khoá YCT 4</a>, còn muốn có thầy cô kèm thì xem ${GIA_SU}.</p>
`;

const mk = (n, content, title, seoTitle, description, art) => ({
  slug: slug(n), cover: `${slug(n)}.jpg`, category: SERIES, order: n, title, seoTitle, description,
  focusKeyword: `giáo trình YCT ${n}`, coverAlt: `Giới thiệu giáo trình YCT ${n} cho trẻ em`, content,
  art: { badge: 'Tiếng Trung trẻ em', ...art }
});

const posts = [
  mk(1, yct1, 'Giáo trình YCT 1 có bao nhiêu bài? Danh sách 12 bài, bé mấy tuổi học được', 'Giáo trình YCT 1 có bao nhiêu bài? Bé mấy tuổi học?',
    'Giáo trình YCT 1 có 12 bài, 80 từ cho trẻ mới học tiếng Trung. Xem danh sách bài, ưu nhược điểm, độ tuổi phù hợp và cách học thử bài 1 cùng con.',
    { title: ['Giáo trình', 'YCT 1'], sub: '12 bài · 80 từ · Bé mấy tuổi học được?', hanzi: '一' }),
  mk(2, yct2, 'Giáo trình YCT 2: danh sách 12 bài, 5 câu kiểm tra và lỗi bé hay mắc', 'Giáo trình YCT 2: 12 bài học, bé đã học được chưa?',
    'Giáo trình YCT 2 có 12 bài, 86 từ mới. Xem tên từng bài, 5 câu hỏi để biết con đã học được chưa, 3 lỗi bé hay mắc và lịch học một bài 4 buổi.',
    { title: ['Giáo trình', 'YCT 2'], sub: '12 bài · 86 từ · 5 câu kiểm tra', hanzi: '二' }),
  mk(3, yct3, 'Giáo trình YCT 3: danh sách 12 bài, tương đương HSK mấy, học xong thi gì?', 'Giáo trình YCT 3: 12 bài, tương đương HSK mấy?',
    'Giáo trình YCT 3 có 12 bài, 80 từ, 26 điểm ngữ pháp. Xem tên từng bài, YCT 3 tương đương HSK mấy và vì sao xong sách này chưa nên thi cấp 3.',
    { title: ['Giáo trình', 'YCT 3'], sub: '12 bài · Tương đương HSK mấy?', hanzi: '三' }),
  mk(4, yct4, 'Giáo trình YCT 4: danh sách 12 bài, tương đương HSK mấy, học tiếp gì?', 'Giáo trình YCT 4: 12 bài, tương đương HSK mấy?',
    'Giáo trình YCT 4 có 12 bài, 78 từ mới. Xem tên từng bài, học xong thi cấp mấy, YCT 4 tương đương HSK mấy và nên học tiếp YCT hay chuyển sang HSK.',
    { title: ['Giáo trình', 'YCT 4'], sub: '12 bài · Học xong thi cấp mấy?', hanzi: '四' })
];

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Giới thiệu từng quyển giáo trình YCT cho trẻ em: danh sách bài học, độ tuổi, ưu nhược điểm và cách học cùng con.', numbered: false }]
};
