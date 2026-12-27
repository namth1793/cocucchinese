/** Giới thiệu từng quyển giáo trình HSK (1 đến 4 bản HSK 3.0, 5 và 6 bản chuẩn cũ), mỗi quyển một bài. */
const { zh, table, list, post, vocab, lessons, GIA_SU } = require('../bookPostKit');
const IDS = require('../bookLessonIds');

const SERIES = 'Giáo trình HSK';
const slug = (n) => (n < 5 ? `giao-trinh-hsk-${n}` : `giao-trinh-chuan-hsk-${n}`);
const book = (n) => post(slug(n), n < 5 ? `giáo trình HSK ${n}` : `giáo trình chuẩn HSK ${n}`);
const COURSE = {
  1: '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c', 2: '/courses/83c30f07-48da-45c3-aa37-530296b32d44',
  3: '/courses/c3210708-79e1-42a5-b719-3c30378b9736', 4: '/courses/3264f47a-634f-49c6-9f11-639250880bad',
  old1: '/courses/4173effd-7d80-4f89-8edd-81c9f525ba0b', old4: '/courses/fb90a55e-6bbf-4f5f-879b-e8c2a5eaa1bd'
};
const EXAM = post('cau-truc-de-thi-hsk-3-0', 'cấu trúc đề thi HSK 3.0');
const NO_PDF = 'Sách đang bán và có bản quyền, nên HSK 360 không đăng file PDF. Bạn nên mua sách giấy để có đủ phần nghe đi kèm.';

/** Vị trí của quyển sách trong bộ; quyển đang nói tới được in đậm. */
const series = (now) => table(['Quyển', 'Số bài', 'Từ mới', 'Ngữ pháp'], [
  [1, '15', '300', '40 điểm'], [2, '15', '200', '45 điểm'], [3, '18', '500', '63 điểm'], [4, '20 (2 tập)', '1.000', 'Chưa thấy công bố']
].map(([n, ...r]) => [n === now ? `<strong>New HSK ${n}</strong>` : post(slug(n), `New HSK ${n}`), ...r]));

const hsk1 = `
<p><strong>Giáo trình HSK 1</strong> bản mới, hay được gọi là "giáo trình HSK 1 3.0", có 15 bài, khoảng 300 từ và 40 điểm ngữ pháp. Sách dành cho người chưa biết gì về tiếng Trung. Bài này cho bạn xem trước tên 15 bài, học thử bài đầu tiên, rồi chỉ ra ai hợp và ai chưa hợp với cuốn này.</p>

<h2>Những điểm chính</h2>
${list([
    'Tên gốc là ' + zh('新HSK教程1') + ', ra mắt tháng 1/2026, bám theo đề cương HSK mới.',
    'Số từ gấp đôi sách cũ: 300 từ thay vì 150 từ.',
    'Các bài nối nhau thành một câu chuyện, nhân vật xuất hiện lại qua từng bài.',
    'Sách chính và sách luyện tập bán riêng.'
  ])}

<h2>Thông tin giáo trình HSK 1 bản 3.0</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên gốc', zh('新HSK教程1')],
    ['Tổng chủ biên', `${zh('郭风岚')} (Quách Phong Lam)`],
    ['Nơi biên soạn', 'NXB Giảng dạy và Nghiên cứu Ngoại ngữ, Trung Quốc'],
    ['Bản tiếng Việt', 'Giáo trình New HSK 1, NXB Dân Trí, 2026'],
    ['Số trang', '144 trang'],
    ['Số bài', '15 bài'],
    ['Giá', '169.000đ đến 218.000đ tuỳ nơi bán (xem tháng 12/2026)']
  ])}

<h2>Phân biệt bản 3.0 với giáo trình chuẩn HSK 1 cũ</h2>
<p>Trên mạng vẫn còn bán song song hai bộ, bìa đều ghi "HSK 1". Nhìn ba chỗ sau là không nhầm:</p>
${list([
    `<strong>Tên tiếng Trung.</strong> Bản mới là ${zh('新HSK教程')}, bản cũ là ${zh('HSK标准教程')}.`,
    `<strong>Chủ biên.</strong> Bản mới là ${zh('郭风岚')}, bản cũ là Khương Lệ Bình (${zh('姜丽萍')}).`,
    `<strong>Tên bài 2.</strong> Bản mới là ${zh('我叫李文')}, bản cũ là ${zh('谢谢你')}.`
  ], 'ol')}
<p>Từ ngày 13/12/2026, kỳ thi HSK đã chạy theo đề mới. Nếu bạn mua sách để đi thi thì chọn bản mới.</p>

<h2>Danh sách 15 bài trong giáo trình HSK 1</h2>
${lessons([
    ['你好', 'Nǐ hǎo', 'Xin chào'],
    ['我叫李文', 'Wǒ jiào Lǐ Wén', 'Tôi tên là Lý Văn'],
    ['我是中国人', 'Wǒ shì Zhōngguórén', 'Tôi là người Trung Quốc'],
    ['我有两个孩子', 'Wǒ yǒu liǎng ge háizi', 'Tôi có hai đứa con'],
    ['今天我休息', 'Jīntiān wǒ xiūxi', 'Hôm nay tôi nghỉ'],
    ['你的手机号是多少', 'Nǐ de shǒujīhào shì duōshao', 'Số điện thoại của bạn là bao nhiêu'],
    ['我晚上六点半下班', 'Wǒ wǎnshang liù diǎn bàn xiàbān', 'Tôi tan làm lúc 6 rưỡi tối'],
    ['我爸爸也在医院工作', 'Wǒ bàba yě zài yīyuàn gōngzuò', 'Bố tôi cũng làm ở bệnh viện'],
    ['我明天上午在学校学习', 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí', 'Sáng mai tôi học ở trường'],
    ['这儿的苹果真便宜', 'Zhèr de píngguǒ zhēn piányi', 'Táo ở đây rẻ thật'],
    ['我读大学呢', 'Wǒ dú dàxué ne', 'Tôi đang học đại học'],
    ['昨天下雪了', 'Zuótiān xià xuě le', 'Hôm qua có tuyết rơi'],
    ['请给我一杯茶', 'Qǐng gěi wǒ yì bēi chá', 'Cho tôi một cốc trà'],
    ['我看了一个电影', 'Wǒ kàn le yí ge diànyǐng', 'Tôi đã xem một bộ phim'],
    ['大兴机场见', 'Dàxīng Jīchǎng jiàn', 'Hẹn gặp ở sân bay Đại Hưng']
  ], { ids: IDS.hsk1 })}
<p>Bấm vào tên bài để mở bài học tương tác tương ứng. Từ bài 1 đến bài 5 là chào hỏi và nói về mình, bài 6 đến bài 10 là sinh hoạt hằng ngày, bài 11 đến bài 15 bắt đầu kể chuyện đã xảy ra với chữ ${zh('了')}.</p>

<h2>Học thử bài 1: ${zh('你好')}</h2>
<p>Bài đầu tiên chỉ có vài câu chào, nhưng gài sẵn hai điều quan trọng của tiếng Trung:</p>
${list([
    `<strong>Biến điệu thanh 3.</strong> ${zh('你')} (nǐ) và ${zh('好')} (hǎo) đều là thanh 3. Đứng cạnh nhau thì chữ đầu đọc thành thanh 2: ní hǎo. Khi viết vẫn ghi nǐ hǎo.`,
    `<strong>Chào ai thì đặt người đó lên trước.</strong> ${zh('您好')} (nín hǎo) để chào người lớn tuổi, ${zh('你们好')} (nǐmen hǎo) để chào nhiều người.`
  ])}
<p>Bài giảng đầy đủ kèm bài tập nằm ở ${post('hsk-1-bai-1', 'HSK 1 bài 1')}. Nếu học thử thấy vừa sức, cuốn này hợp với bạn.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Điểm mạnh', 'Điểm yếu'], [
    ['Bám đúng đề cương đang thi', 'Sách mới, ít tài liệu và lời giải trên mạng hơn bộ cũ'],
    ['Mỗi bài là một tình huống ngắn, dễ đóng vai', '15 bài gánh 300 từ, tức khoảng 20 từ một bài, khá dày với người bận'],
    ['Có phần nghe, video và bản điện tử đi kèm bản gốc', 'Phải mua thêm sách luyện tập mới đủ bài làm']
  ])}

<h2>Ai nên học, ai chưa nên học?</h2>
${list([
    '<strong>Nên học:</strong> người bắt đầu từ số 0, người định thi HSK 1 từ năm 2027, người muốn học đủ nghe, nói, đọc, viết.',
    '<strong>Chưa cần:</strong> người đã học xong sách HSK 1 cũ. Bạn chỉ cần bù phần từ còn thiếu bằng ' + post('tu-vung-hsk-1-theo-chu-de', '300 từ vựng HSK 1 theo chủ đề') + ' rồi sang ' + book(2) + '.',
    '<strong>Không hợp:</strong> trẻ mẫu giáo và tiểu học. Các bé nên học ' + post('giao-trinh-yct-1', 'giáo trình YCT 1') + '.'
  ])}

<h2>Vị trí của HSK 1 trong bộ sách mới</h2>
${series(1)}
<p>Học xong cuốn 1 là đủ 300 từ của HSK 1. Phần nói và phần viết chữ của các cấp được giải thích trong bài ${EXAM}.</p>

<h2>Cách tự học hết cuốn trong 10 tuần</h2>
${list([
    '<strong>Tuần 1:</strong> chỉ luyện phát âm, chưa vội học từ.',
    '<strong>Tuần 2 đến tuần 9:</strong> mỗi tuần 2 bài. Ngày đầu nghe và đọc to, ngày sau học từ, ngày thứ ba làm bài tập.',
    '<strong>Tuần 10:</strong> học nốt bài còn lại, rồi làm một đề trong <a href="/phong-thi">phòng thi ảo</a>.',
    '<strong>Mỗi ngày 10 phút:</strong> che pinyin, đọc lại bài hôm trước.'
  ])}
<p>Đây là lịch HSK 360 gợi ý cho người học khoảng 45 phút mỗi ngày.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Có giáo trình HSK 1 3.0 PDF tiếng Việt không?</h3>
<p>${NO_PDF}</p>
<h3>Đang học dở sách cũ thì có phải bỏ không?</h3>
<p>Không. Đã qua bài 8 thì bạn học nốt, web vẫn có <a href="${COURSE.old1}">khoá HSK 1 theo sách cũ</a>. Mới học vài bài thì nên đổi sang bản mới.</p>
<h3>Học xong cuốn này nói chuyện được chưa?</h3>
<p>Bạn giới thiệu được bản thân, hỏi giờ, hỏi giá và gọi đồ uống. Muốn nói trôi chảy hơn thì cần luyện với người thật, có thể tham khảo ${GIA_SU}.</p>

<h2>Kết luận</h2>
<p>Bắt đầu từ số 0 và muốn thi theo đề mới thì đây là cuốn nên mua. Chỉ học giao tiếp cho vui thì cuốn này vẫn dùng được, bạn bỏ bớt phần viết chữ. Học thử miễn phí tại <a href="${COURSE[1]}">khoá HSK 1</a> trước khi mua sách.</p>
`;

const hsk2 = `
<p><strong>Giáo trình HSK 2</strong> bản 3.0 có 15 bài, thêm khoảng 200 từ mới và 45 điểm ngữ pháp. Ít từ hơn cuốn 1, nhưng ngữ pháp lại nhiều hơn, vì vậy ai học HSK 1 chưa chắc thường bị khựng ở đây. Bạn làm 5 câu kiểm tra bên dưới trước khi mua nhé.</p>

<h2>Thông tin giáo trình HSK 2 bản 3.0</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên gốc', zh('新HSK教程2')],
    ['Tổng chủ biên', `${zh('郭风岚')} (Quách Phong Lam)`],
    ['Bản tiếng Việt', 'Giáo trình New HSK 2, NXB Dân Trí, 2026'],
    ['Số trang', '160 trang'],
    ['Số bài', '15 bài'],
    ['Dành cho', 'Người đã học khoảng 30 đến 36 tiết, biết chừng 300 từ'],
    ['Giá', '169.000đ đến 218.000đ tuỳ nơi bán (xem tháng 12/2026)']
  ])}
<p>Sách luyện tập đi kèm được bán riêng. Bản cũ tên là ${zh('HSK标准教程2')}, do Khương Lệ Bình chủ biên, viết cho kỳ thi trước đây. Khi mua online, bạn hãy xem kỹ tên tiếng Trung trên bìa.</p>

<h2>Bạn đã đủ sức học HSK 2 chưa? Làm thử 5 câu</h2>
${list([
    `${zh('我家有')}（　）${zh('口人。')} A ${zh('四')} B ${zh('四个')}`,
    `${zh('你')}（　）${zh('哪儿工作？')} A ${zh('在')} B ${zh('是')}`,
    `${zh('我昨天看')}（　）${zh('一个电影。')} A ${zh('了')} B ${zh('呢')}`,
    `${zh('这儿的苹果')}（　）${zh('便宜！')} A ${zh('真')} B ${zh('吗')}`,
    'Dịch: "Cho tôi một cốc trà."'
  ], 'ol')}
<h3>Đáp án</h3>
${list([
    `A. ${zh('口')} đã là lượng từ, không thêm ${zh('个')}.`,
    `A. ${zh('在')} chỉ nơi chốn: ${zh('你在哪儿工作？')}`,
    `A. ${zh('了')} đứng sau động từ, chỉ việc đã làm.`,
    `A. ${zh('真便宜')}: rẻ thật.`,
    `${zh('请给我一杯茶。')} Qǐng gěi wǒ yì bēi chá.`
  ], 'ol')}
<p>Đúng từ 4 câu: bạn vào HSK 2 được. Đúng 3 câu trở xuống: ôn lại nửa sau ${book(1)} khoảng 2 tuần rồi quay lại.</p>

<h2>Danh sách 15 bài trong giáo trình HSK 2</h2>
${lessons([
    ['她请我们吃了北京烤鸭', 'Tā qǐng wǒmen chī le Běijīng kǎoyā', 'Cô ấy mời chúng tôi ăn vịt quay Bắc Kinh'],
    ['还是打车去北大吧', 'Háishi dǎchē qù Běidà ba', 'Vẫn nên bắt taxi đến Bắc Đại'],
    ['我想去西安旅游', "Wǒ xiǎng qù Xī'ān lǚyóu", 'Tôi muốn đi du lịch Tây An'],
    ['你穿红色的很好看', 'Nǐ chuān hóngsè de hěn hǎokàn', 'Bạn mặc màu đỏ rất đẹp'],
    ['第一次去中国朋友家', 'Dì-yī cì qù Zhōngguó péngyou jiā', 'Lần đầu đến nhà bạn Trung Quốc'],
    ['小雪，生日快乐！', 'Xiǎoxuě, shēngrì kuàilè!', 'Tiểu Tuyết, chúc mừng sinh nhật!'],
    ['他篮球打得很好', 'Tā lánqiú dǎ de hěn hǎo', 'Anh ấy chơi bóng rổ rất giỏi'],
    ['虽然你忘了，但是我记得', 'Suīrán nǐ wàng le, dànshì wǒ jìde', 'Tuy bạn quên nhưng mình vẫn nhớ'],
    ['我去买杯奶茶', 'Wǒ qù mǎi bēi nǎichá', 'Tôi đi mua cốc trà sữa'],
    ['就要考试了', 'Jiù yào kǎoshì le', 'Sắp thi rồi'],
    ['我最喜欢吃中国菜', 'Wǒ zuì xǐhuan chī Zhōngguó cài', 'Tôi thích ăn món Trung Quốc nhất'],
    ['这里比北京冷多了', 'Zhèlǐ bǐ Běijīng lěng duō le', 'Ở đây lạnh hơn Bắc Kinh nhiều'],
    ['我们爱上中文课', 'Wǒmen ài shàng Zhōngwén kè', 'Chúng tôi thích giờ học tiếng Trung'],
    ['一个人过年多没意思啊', 'Yí ge rén guònián duō méi yìsi a', 'Đón Tết một mình chán biết mấy'],
    ['我想再去一次中国', 'Wǒ xiǎng zài qù yí cì Zhōngguó', 'Tôi muốn đến Trung Quốc lần nữa']
  ], { ids: IDS.hsk2 })}
<p>Chỉ nhìn tên bài đã thấy ngữ pháp chính của cả cấp: ${zh('得')} ở bài 7, ${zh('虽然……但是……')} ở bài 8, ${zh('就要……了')} ở bài 10, câu so sánh với ${zh('比')} ở bài 12.</p>

<h2>Soi bài 1: học được gì?</h2>
<p>Bài 1 đưa bạn ra sân bay và bữa ăn đầu tiên ở Bắc Kinh. Các từ đáng nhớ nhất:</p>
${vocab([
    ['接', 'jiē', 'đón'],
    ['次', 'cì', 'lần'],
    ['旅游', 'lǚyóu', 'du lịch'],
    ['帮忙', 'bāngmáng', 'giúp đỡ'],
    ['已经', 'yǐjīng', 'đã'],
    ['介绍', 'jièshào', 'giới thiệu'],
    ['懂', 'dǒng', 'hiểu']
  ])}
<p>Thử ghép ngay: ${zh('我已经懂了。')} (Wǒ yǐjīng dǒng le.) là "Tôi hiểu rồi". ${zh('我去机场接朋友。')} (Wǒ qù jīchǎng jiē péngyou.) là "Tôi ra sân bay đón bạn". Lưu ý ${zh('帮忙')} không mang tân ngữ: nói ${zh('帮我')} hoặc ${zh('请你帮忙')}, không nói ${zh('帮忙我')}.</p>

<h2>Ưu điểm, nhược điểm và cách khắc phục</h2>
${table(['Nhận xét', 'Bạn nên làm gì'], [
    ['Ưu: tình huống gần đời thường, từ dùng được ngay', 'Mỗi bài tự đổi tên, đổi chỗ để kể chuyện của mình'],
    ['Ưu: lượng từ vừa phải, khoảng 13 từ một bài', 'Dành thời gian dư ra để viết chữ Hán'],
    ['Nhược: 45 điểm ngữ pháp, dễ lẫn các cặp gần nghĩa', 'Học thêm bài phân biệt từng cặp'],
    ['Nhược: sách mới, chưa nhiều lời giải', 'Làm bài tập có chấm điểm trên web']
  ])}
<p>Ba cặp hay lẫn nhất ở cấp này đều có bài riêng: ${post('phan-biet-bu-va-mei-trong-tieng-trung', '不 và 没')}, ${post('phan-biet-cai-va-jiu', '才 và 就')}, ${post('phan-biet-de-trong-tieng-trung', '的 地 得')}.</p>

<h2>Ai nên học và ai có thể bỏ qua?</h2>
${list([
    '<strong>Nên học:</strong> người vừa xong HSK 1, người cần thi HSK 2, người đã học lâu nhưng nói còn thiếu ' + zh('了') + ', ' + zh('过') + ', ' + zh('得') + '.',
    '<strong>Có thể học nhanh:</strong> người đã học hết sách HSK 2 cũ. Bạn đọc lướt 15 bài, chỉ dừng ở chỗ chưa biết.',
    '<strong>Chưa nên:</strong> người còn phải nhìn pinyin mới đọc được chữ. Hãy ôn chữ của HSK 1 trước.'
  ])}

<h2>HSK 2 nằm ở đâu trong bộ sách?</h2>
${series(2)}
<p>Xong HSK 1 và HSK 2 là bạn có 500 từ. Cuốn sau, ${book(3)}, thêm một lúc 500 từ nữa, nên đừng vội nhảy cóc.</p>

<h2>Lịch học 8 tuần</h2>
${list([
    '<strong>Tuần 1 đến 7:</strong> mỗi tuần 2 bài, tức hết 14 bài.',
    '<strong>Tuần 8:</strong> học bài 15, ôn ngữ pháp trong <a href="/ngu-phap/hsk-2">thư mục ngữ pháp HSK 2</a> và làm một đề thử.',
    'Học từ bằng ' + post('tu-vung-hsk-2-theo-chu-de', 'danh sách từ vựng HSK 2 theo chủ đề') + ', mỗi ngày 5 từ.'
  ])}

<h2>Câu hỏi hay gặp</h2>
<h3>Giáo trình HSK 2 3.0 có bao nhiêu bài?</h3>
<p>15 bài, bằng HSK 1. Từ HSK 3 trở đi sách mới dài hơn.</p>
<h3>Có thể bỏ HSK 1, học thẳng HSK 2 không?</h3>
<p>Chỉ khi bạn đúng ít nhất 4 trong 5 câu kiểm tra ở trên. Sách giả định bạn đã biết khoảng 300 từ.</p>
<h3>Có file PDF không?</h3>
<p>${NO_PDF}</p>

<h2>Kết luận</h2>
<p>Đây là cuốn mỏng về từ nhưng quyết định phần ngữ pháp nền của bạn. Học chắc thì HSK 3 nhẹ hẳn. Bạn vào <a href="${COURSE[2]}">khoá HSK 2</a> học thử bài đầu, hoặc nhờ ${GIA_SU} kiểm tra đầu vào.</p>
`;

const hsk3 = `
<p><strong>Giáo trình HSK 3</strong> bản 3.0 dài hơn hẳn hai cuốn đầu: 18 bài, khoảng 500 từ mới và 63 điểm ngữ pháp. Học xong bạn có tổng cộng 1.000 từ. Đây cũng là cấp bắt đầu phải viết chữ Hán thật trong bài thi, nên cách học ở HSK 1 không còn đủ.</p>

<h2>Những điểm chính</h2>
${list([
    'Dành cho người đã học khoảng 60 đến 80 tiết, xong HSK 2.',
    'Mỗi bài có gần 30 từ mới và 3 đến 4 điểm ngữ pháp.',
    'Học đều 2 bài một tuần thì khoảng 9 tuần là xong, cộng 3 tuần luyện đề.',
    'Chỗ khó nhất là bổ ngữ, câu chữ ' + zh('把') + ' và câu chữ ' + zh('被') + '.'
  ])}

<h2>Thông tin giáo trình HSK 3 bản 3.0</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên gốc', `${zh('新HSK教程3')}, xuất bản tháng 2/2026`],
    ['Biên soạn', `${zh('王枫')}, ${zh('解妮妮')}, ${zh('于淼')}; tổng chủ biên ${zh('郭风岚')}`],
    ['Bản tiếng Việt', 'Giáo trình New HSK 3, NXB Dân Trí, 2026'],
    ['Số trang', '208 trang'],
    ['Số bài', '18 bài'],
    ['Giá', '196.000đ đến 218.000đ tuỳ nơi bán (xem tháng 12/2026)']
  ])}

<h2>"HSK 3" và "HSK 3.0" không phải một</h2>
<p>Đây là chỗ nhiều người mua nhầm nhất. <strong>HSK 3</strong> là cấp độ 3. <strong>HSK 3.0</strong> là tên gọi quen của phiên bản đề cương mới, áp dụng cho mọi cấp. Vậy "giáo trình HSK 3 bản 3.0" là sách cấp 3, theo đề cương mới. Sách cấp 3 bản cũ có 20 bài, tên gốc là ${zh('HSK标准教程3')}.</p>

<h2>Danh sách 18 bài trong giáo trình HSK 3</h2>
${lessons([
    ['我们去机场接你们', 'Wǒmen qù jīchǎng jiē nǐmen', 'Chúng tôi ra sân bay đón các bạn'],
    ['你们想吃什么就点什么', 'Nǐmen xiǎng chī shénme jiù diǎn shénme', 'Các bạn muốn ăn gì thì gọi món đó'],
    ['这个小区挺好的', 'Zhège xiǎoqū tǐng hǎo de', 'Khu nhà này khá tốt'],
    ['这家宾馆跟别的都不一样', 'Zhè jiā bīnguǎn gēn biéde dōu bù yíyàng', 'Khách sạn này khác hẳn chỗ khác'],
    ['这样的照片才好看', 'Zhèyàng de zhàopiàn cái hǎokàn', 'Ảnh như thế này mới đẹp'],
    ['高铁上还可以点外卖', 'Gāotiě shang hái kěyǐ diǎn wàimài', 'Trên tàu cao tốc còn gọi được đồ ăn'],
    ['那条裙子比短裤更好看', 'Nà tiáo qúnzi bǐ duǎnkù gèng hǎokàn', 'Chiếc váy đó đẹp hơn quần soóc'],
    ['今天我出院了', 'Jīntiān wǒ chūyuàn le', 'Hôm nay tôi xuất viện'],
    ['打不好没关系', 'Dǎ bu hǎo méi guānxi', 'Đánh không giỏi cũng không sao'],
    ['你明天再把书还给我', 'Nǐ míngtiān zài bǎ shū huán gěi wǒ', 'Mai bạn hãy trả sách cho tôi'],
    ['看来我没办法解决这个问题', 'Kànlái wǒ méi bànfǎ jiějué zhège wèntí', 'Xem ra tôi không giải quyết được việc này'],
    ['这个季节天气变化很快', 'Zhège jìjié tiānqì biànhuà hěn kuài', 'Mùa này thời tiết thay đổi rất nhanh'],
    ['我的新邻居来自英国', 'Wǒ de xīn línjū láizì Yīngguó', 'Hàng xóm mới của tôi đến từ Anh'],
    ['这本书被别人借走了', 'Zhè běn shū bèi biéren jièzǒu le', 'Cuốn sách này bị người khác mượn mất'],
    ['我是半个南京人', 'Wǒ shì bàn ge Nánjīngrén', 'Tôi là một nửa người Nam Kinh'],
    ['我听说有的熊猫出国了', 'Wǒ tīngshuō yǒude xióngmāo chūguó le', 'Nghe nói có gấu trúc ra nước ngoài'],
    ['我要多向认真的人学习', 'Wǒ yào duō xiàng rènzhēn de rén xuéxí', 'Tôi phải học người chăm chỉ nhiều hơn'],
    ['我学会了包饺子', 'Wǒ xuéhuì le bāo jiǎozi', 'Tôi đã học được cách gói sủi cảo']
  ], { ids: IDS.hsk3 })}

<h2>Soi bài 1: vì sao bài đầu đã khó hơn HSK 2?</h2>
<p>Bài 1 vẫn là chuyện ở sân bay, nhưng có ba điểm ngữ pháp thuộc loại phải hiểu cách nghĩ, không học vẹt được:</p>
${list([
    `<strong>${zh('看上去')} / ${zh('看起来')}:</strong> trông có vẻ. ${zh('他看起来很累。')} (Tā kàn qǐlai hěn lèi.) là "Anh ấy trông có vẻ mệt".`,
    `<strong>Từ để hỏi dùng linh hoạt:</strong> ${zh('你想去哪儿就去哪儿。')} (Nǐ xiǎng qù nǎr jiù qù nǎr.) là "Bạn muốn đi đâu thì đi". Ở đây ${zh('哪儿')} không còn là câu hỏi.`,
    `<strong>Nhiều định ngữ trước một danh từ:</strong> ${zh('我的两个大箱子')} (wǒ de liǎng ge dà xiāngzi) là "hai cái va li to của tôi". Thứ tự ngược với tiếng Việt.`
  ], 'ol')}
<p>Từ cần nhớ của bài: ${zh('行李')} (xíngli) hành lý, ${zh('护照')} (hùzhào) hộ chiếu, ${zh('号码')} (hàomǎ) số, ${zh('着急')} (zháojí) sốt ruột, ${zh('发现')} (fāxiàn) phát hiện.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Đủ 1.000 từ mà đề HSK 3 mới yêu cầu', 'Gần 30 từ một bài, học dồn là quên'],
    ['Có chủ đề mới: tàu cao tốc, gọi đồ ăn qua mạng', 'Cần tự luyện thêm dạng đề'],
    ['Nhân vật cũ quay lại, dễ theo mạch truyện', 'Người học từ sách cũ sẽ thấy lạ nhân vật']
  ])}

<h2>Ai nên học giáo trình HSK 3?</h2>
${list([
    '<strong>Nên học:</strong> người đã xong ' + book(2) + ', sinh viên cần chứng chỉ HSK 3, người muốn nói được câu dài.',
    '<strong>Nên học lại HSK 2:</strong> người chưa phân biệt được ' + zh('的') + ', ' + zh('地') + ', ' + zh('得') + ' hoặc chưa quen câu so sánh.',
    '<strong>Nên chọn bộ khác:</strong> người học theo chương trình đại học dùng Boyal. Xem ' + post('nen-hoc-boya-hay-hsk', 'nên học Boyal hay HSK') + '.'
  ])}

<h2>Vị trí của HSK 3 trong bộ sách</h2>
${series(3)}

<h2>5 mẹo học hết cuốn mà không đuối</h2>
${list([
    '<strong>Chia từ thành 3 lần học.</strong> Mỗi ngày 10 từ, ngày sau ôn lại 10 từ hôm trước.',
    '<strong>Mỗi điểm ngữ pháp viết 2 câu về chính mình.</strong>',
    '<strong>Viết tay từ bài 1.</strong> Đề mới có 5 câu nhìn pinyin viết chữ Hán.',
    '<strong>Cứ 6 bài dừng lại một tuần</strong> để ôn và làm một phần đề.',
    '<strong>Luyện đề riêng từng phần:</strong> ' + post('luyen-nghe-hsk-3', 'nghe') + ', ' + post('doc-hieu-hsk-3', 'đọc hiểu') + ', ' + post('bai-tap-dien-tu-hsk-3', 'điền từ') + '.'
  ], 'ol')}

<h2>Câu hỏi hay gặp</h2>
<h3>Giáo trình HSK 3 3.0 có bao nhiêu bài?</h3>
<p>18 bài, nhiều hơn HSK 1 và HSK 2 mỗi cuốn 3 bài.</p>
<h3>Học xong có thi đỗ HSK 3 không?</h3>
<p>Sách cho bạn đủ từ và ngữ pháp, còn điểm số phụ thuộc vào việc quen dạng đề. Đọc thêm ${post('meo-thi-hsk-3', 'mẹo thi HSK 3 theo đề mới')} trước khi thi khoảng một tháng.</p>
<h3>Có file PDF không?</h3>
<p>${NO_PDF}</p>

<h2>Kết luận</h2>
<p>Đây là cuốn đáng đầu tư thời gian nhất trong ba cuốn đầu, vì nó đưa bạn từ câu ngắn sang câu dài. Học thử tại <a href="${COURSE[3]}">khoá HSK 3</a>. Kẹt ở phần nói hoặc phần viết thì nên có người sửa, xem ${GIA_SU}.</p>
`;

const hsk4 = `
<p><strong>Giáo trình HSK 4</strong> bản 3.0 chia thành 2 tập: tập 1 (quyển thượng) có bài 1 đến bài 10, tập 2 (quyển hạ) có bài 11 đến bài 20. Bản gốc in tháng 9/2026, là cuốn mới nhất của bộ tính đến tháng 12/2026. Bài này liệt kê đủ 20 bài của cả hai tập, vì nhiều nơi bán chỉ ghi chung chung "HSK 4 mới".</p>

<h2>Thông tin giáo trình HSK 4 bản 3.0</h2>
${table(['Mục', 'Tập 1 (上)', 'Tập 2 (下)'], [
    ['Tên gốc', zh('新HSK教程4上'), zh('新HSK教程4下')],
    ['Số bài', 'Bài 1 đến 10', 'Bài 11 đến 20'],
    ['Số trang bản gốc', '127 trang', '132 trang'],
    ['Giá bản gốc', '89 tệ', '89 tệ'],
    ['Mã ISBN', '9787521374445', '9787521374452']
  ])}
<p>Tổng chủ biên là ${zh('郭风岚')} (Quách Phong Lam), nhà xuất bản ${zh('外语教学与研究出版社')}. Khi HSK 360 kiểm tra vào tháng 12/2026, các nhà sách Việt Nam chúng tôi xem mới có bản tiếng Việt của HSK 1, 2 và 3. Nếu thấy nơi nào bán "HSK 4 3.0 tiếng Việt", bạn hỏi rõ nhà xuất bản và giấy phép trước khi trả tiền.</p>

<h2>Danh sách 20 bài của giáo trình HSK 4 mới</h2>
<h3>Tập 1: bài 1 đến bài 10</h3>
${lessons([
    ['我们来中国学习了', 'Wǒmen lái Zhōngguó xuéxí le', 'Chúng tôi sang Trung Quốc học'],
    ['租到了合适的房子', 'Zūdào le héshì de fángzi', 'Thuê được căn nhà phù hợp'],
    ['手机扫一下', 'Shǒujī sǎo yíxià', 'Quét điện thoại một cái'],
    ['很高兴能帮到你', 'Hěn gāoxìng néng bāngdào nǐ', 'Rất vui vì giúp được bạn'],
    ['“不怕辣”和“怕不辣”', '“Bú pà là” hé “pà bú là”', '"Không sợ cay" và "sợ không cay"'],
    ['我陪你去看病', 'Wǒ péi nǐ qù kànbìng', 'Tôi đi khám cùng bạn'],
    ['在工作中学习', 'Zài gōngzuò zhōng xuéxí', 'Học trong công việc'],
    ['该放松时就放松', 'Gāi fàngsōng shí jiù fàngsōng', 'Lúc cần nghỉ thì nghỉ'],
    ['遇见你，刚刚好', 'Yùjiàn nǐ, gānggāng hǎo', 'Gặp bạn thật đúng lúc'],
    ['南方不懂北方的冷', 'Nánfāng bù dǒng běifāng de lěng', 'Miền Nam không hiểu cái lạnh miền Bắc']
  ])}
<h3>Tập 2: bài 11 đến bài 20</h3>
${lessons([
    ['活到老学到老', 'Huó dào lǎo xué dào lǎo', 'Sống đến già, học đến già'],
    ['幸福的家庭', 'Xìngfú de jiātíng', 'Gia đình hạnh phúc'],
    ['美好的日子', 'Měihǎo de rìzi', 'Những ngày tươi đẹp'],
    ['合适才买', 'Héshì cái mǎi', 'Phù hợp mới mua'],
    ['我去应聘了', 'Wǒ qù yìngpìn le', 'Tôi đi xin việc'],
    ['计划赶不上变化', 'Jìhuà gǎn bu shàng biànhuà', 'Kế hoạch không theo kịp thay đổi'],
    ['运动让我更健康', 'Yùndòng ràng wǒ gèng jiànkāng', 'Vận động giúp tôi khoẻ hơn'],
    ['科技改变生活', 'Kējì gǎibiàn shēnghuó', 'Công nghệ thay đổi cuộc sống'],
    ['他们都很棒', 'Tāmen dōu hěn bàng', 'Họ đều rất giỏi'],
    ['看不完也读不完', 'Kàn bu wán yě dú bu wán', 'Xem không hết, đọc không xuể']
  ], { from: 11 })}

<h2>Khác gì giáo trình chuẩn HSK 4 cũ?</h2>
${table(['Tiêu chí', 'Bản cũ', 'Bản 3.0'], [
    ['Số bài', '20 bài, 2 tập', '20 bài, 2 tập'],
    ['Bài 1', zh('简单的爱情'), zh('我们来中国学习了')],
    ['Tổng từ của cấp', '1.200', '2.000'],
    ['Chủ đề', 'Nhiều bài về cách sống, suy nghĩ', 'Thuê nhà, quét mã, khám bệnh, xin việc']
  ])}
<p>Số bài và số tập giống hệt nhau nên rất dễ nhầm. Cách nhận ra nhanh nhất là nhìn tên bài 1.</p>

<h2>Soi bài 1 của tập 1</h2>
<p>Bài mở đầu nói về việc sang Trung Quốc học. Nhóm từ này rất có ích cho bạn nào định du học:</p>
${vocab([
    ['入学', 'rùxué', 'nhập học'],
    ['证件', 'zhèngjiàn', 'giấy tờ tuỳ thân'],
    ['奖学金', 'jiǎngxuéjīn', 'học bổng'],
    ['课程', 'kèchéng', 'môn học, khoá học'],
    ['本科', 'běnkē', 'bậc cử nhân'],
    ['食堂', 'shítáng', 'nhà ăn']
  ])}
<p>Ngữ pháp đáng chú ý:</p>
${list([
    `${zh('要是……就……')}: nếu thì. ${zh('要是下雨，我就不去了。')} (Yàoshi xià yǔ, wǒ jiù bú qù le.) Nếu mưa thì tôi không đi nữa.`,
    `${zh('随着')}: cùng với. ${zh('随着年龄的增长，他越来越懂事。')} (Suízhe niánlíng de zēngzhǎng, tā yuèláiyuè dǒngshì.) Càng lớn, cậu ấy càng hiểu chuyện.`,
    `${zh('任何')}: bất kỳ. ${zh('任何人都可以参加。')} (Rènhé rén dōu kěyǐ cānjiā.) Ai cũng tham gia được.`
  ])}

<h2>Ưu điểm, nhược điểm</h2>
${list([
    '<strong>Ưu:</strong> chủ đề sát đời sống hiện nay, hợp với du học sinh và người đi làm.',
    '<strong>Ưu:</strong> tên bài là câu nói hoàn chỉnh, học thuộc tên bài là nhớ được một mẫu câu.',
    '<strong>Nhược:</strong> chưa thấy sách luyện tập cho cấp này khi chúng tôi kiểm tra tháng 12/2026.',
    '<strong>Nhược:</strong> bản gốc giải thích bằng tiếng Trung và tiếng Anh, người yếu cả hai sẽ mệt.'
  ])}

<h2>Ai nên học ngay, ai nên chờ?</h2>
${list([
    '<strong>Học ngay:</strong> người đã xong ' + book(3) + ' và định thi HSK 4 trong năm 2027.',
    '<strong>Chờ bản tiếng Việt:</strong> người không gấp và cần giải thích bằng tiếng Việt.',
    '<strong>Dùng sách cũ kèm phần bù:</strong> người đang học dở sách cũ. Bạn học tiếp cho xong rồi bổ sung từ mới của đề cương 3.0.'
  ])}

<h2>Vị trí của HSK 4 trong bộ sách</h2>
${series(4)}
<p>Từ HSK 3 lên HSK 4, tổng số từ tăng gấp đôi, từ 1.000 lên 2.000. Bạn nên tính khoảng 5 đến 6 tháng nếu mỗi tuần học được 1 bài và có thời gian ôn.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Giáo trình HSK 4 tập 1 và tập 2 có học riêng được không?</h3>
<p>Không nên. Bài 11 nối tiếp bài 10, từ của tập 1 được dùng lại ở tập 2.</p>
<h3>Đã có giáo trình HSK 5 bản 3.0 chưa?</h3>
<p>Tính đến cuối tháng 12/2026 thì chưa thấy bán. Trong lúc chờ, bạn xem ${book(5)}.</p>
<h3>Trên HSK 360 học HSK 4 thế nào?</h3>
<p><a href="${COURSE[4]}">Khoá HSK 4</a> hiện đi theo 20 bài của sách cũ, mỗi bài ghép thêm từ, ngữ pháp và bài khoá của phần 3.0. Muốn học đúng sách cũ, bạn chọn <a href="${COURSE.old4}">khoá HSK 4 2.0</a>.</p>

<h2>Kết luận</h2>
<p>Nếu bạn đọc được giải thích tiếng Anh hoặc có giáo viên kèm, hãy học bản 3.0 ngay. Còn tự học một mình thì ghép sách cũ với phần bổ sung sẽ dễ thở hơn. Cần người kèm phần nói và viết, bạn xem ${GIA_SU}.</p>
`;

const L5 = [
  ['爱的细节', 'Chi tiết của tình yêu'], ['留串钥匙给父母', 'Để lại chùm chìa khoá cho bố mẹ'], ['人生有选择，一切可改变', 'Đời có lựa chọn, mọi thứ đều đổi được'],
  ['子路背米', 'Tử Lộ cõng gạo'], ['济南的泉水', 'Suối nước ở Tế Nam'], ['除夕的由来', 'Nguồn gốc đêm giao thừa'], ['成语故事两则', 'Hai câu chuyện thành ngữ'],
  ['“朝三暮四”的古今义', 'Nghĩa xưa và nay của "triêu tam mộ tứ"'], ['别样鲁迅', 'Một Lỗ Tấn khác'], ['争论的奇迹', 'Điều kỳ diệu của tranh luận'],
  ['闹钟的危害', 'Tác hại của đồng hồ báo thức'], ['海外用户玩儿微信', 'Người nước ngoài dùng WeChat'], ['锯掉生活的“筐底”', 'Cưa bỏ "đáy giỏ" của cuộc sống'],
  ['北京的四合院', 'Tứ hợp viện Bắc Kinh'], ['纸上谈兵', 'Bàn việc binh trên giấy'], ['体重与节食', 'Cân nặng và ăn kiêng'], ['在最美好的时刻离开', 'Rời đi lúc đẹp nhất'], ['抽象艺术美不美', 'Nghệ thuật trừu tượng có đẹp không'],
  ['家乡的萝卜饼', 'Bánh củ cải quê nhà'], ['小人书摊', 'Sạp truyện tranh nhỏ'], ['汉字叔叔：一个美国人的汉字情缘', 'Chú Hán tự: duyên chữ Hán của một người Mỹ'],
  ['阅读与思考', 'Đọc và suy nghĩ'], ['放手', 'Buông tay'], ['支教行动', 'Đi dạy học tình nguyện'], ['给自己加满水', 'Tự đổ đầy nước cho mình'], ['你属于哪一种“忙”', 'Bạn thuộc kiểu "bận" nào'],
  ['下棋', 'Chơi cờ'], ['最受欢迎的毕业生', 'Sinh viên tốt nghiệp được săn đón nhất'], ['培养对手', 'Bồi dưỡng đối thủ'], ['竞争让市场更高效', 'Cạnh tranh giúp thị trường hiệu quả hơn'],
  ['登门槛效应', 'Hiệu ứng bước qua ngưỡng cửa'], ['身边的环保', 'Bảo vệ môi trường quanh ta'], ['以堵治堵——缓解交通有妙招', 'Lấy tắc trị tắc: mẹo giảm ùn tắc'],
  ['鸟儿的护肤术', 'Thuật dưỡng da của chim'], ['植物会出汗', 'Thực vật biết đổ mồ hôi'], ['老舍与养花', 'Lão Xá và thú trồng hoa']
].map(([h, v]) => [h, '', v]);

const hsk5 = `
<p><strong>Giáo trình chuẩn HSK 5</strong> gồm 2 tập, mỗi tập 18 bài, cộng lại 36 bài. Sách này viết cho kỳ thi HSK trước đây, còn từ ngày 13/12/2026 kỳ thi đã theo đề cương mới. Vậy có nên học nữa không? Câu trả lời ngắn: có, nếu bạn học để nâng trình độ đọc, và phải bù thêm từ nếu bạn học để thi.</p>

<h2>Những điểm chính</h2>
${list([
    'Tính đến cuối tháng 12/2026, chúng tôi chưa thấy bán giáo trình HSK 5 bản 3.0.',
    'Đề cương mới yêu cầu 3.600 từ ở HSK 5, đề cương cũ là 2.500 từ.',
    'Bài khoá dài, nhiều truyện và bài báo, đọc thú vị hơn hẳn các cuốn dưới.',
    'Mỗi tập có sách bài học và sách bài tập riêng.'
  ])}

<h2>Thông tin giáo trình chuẩn HSK 5</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên gốc', `${zh('HSK标准教程5')}, tập ${zh('上')} và tập ${zh('下')}`],
    ['Chủ biên', `Khương Lệ Bình (${zh('姜丽萍')})`],
    ['Nhà xuất bản gốc', 'NXB Đại học Ngôn ngữ Bắc Kinh, tập 1 in năm 2015'],
    ['Số bài', '36 bài: tập 1 từ bài 1 đến 18, tập 2 từ bài 19 đến 36'],
    ['Riêng tập 1', 'Khoảng 1.200 từ, 60 điểm ngôn ngữ, 18 nhóm từ dễ nhầm']
  ])}
<p>Mỗi bài thường đi theo 6 bước: khởi động, bài khoá và từ mới, chú thích, luyện tập, mở rộng, vận dụng.</p>

<h2>Danh sách 36 bài của giáo trình chuẩn HSK 5</h2>
<h3>Tập 1</h3>
${lessons(L5.slice(0, 18))}
<h3>Tập 2</h3>
${lessons(L5.slice(18), { from: 19 })}

<h2>Soi bài 1: ${zh('爱的细节')}</h2>
<p>Tên bài có chữ ${zh('细节')} (xìjié), âm Hán Việt là "tế tiết", nghĩa là chi tiết nhỏ. Lên HSK 5, bài khoá không còn là hội thoại mà là một câu chuyện có mở đầu và kết thúc, nên cách học cũng phải đổi:</p>
${list([
    '<strong>Đọc lần một không tra từ.</strong> Chỉ trả lời: ai, ở đâu, chuyện gì.',
    '<strong>Đọc lần hai gạch từ lạ.</strong> Thử đoán bằng âm Hán Việt rồi mới tra.',
    '<strong>Kể lại 5 câu.</strong> Đây là bước giúp phần viết nhiều nhất.'
  ], 'ol')}
<p>Người Việt có lợi thế lớn ở cấp này. Thử đoán: ${zh('选择')} (xuǎnzé) tuyển trạch, lựa chọn. ${zh('改变')} (gǎibiàn) cải biến, thay đổi. ${zh('奇迹')} (qíjì) kỳ tích, điều kỳ diệu.</p>

<h2>Ưu điểm và nhược điểm khi học vào lúc này</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Nhiều tài liệu, lời giải và người học cùng', 'Thiếu từ so với đề cương HSK 5 mới'],
    ['Phần phân biệt từ gần nghĩa rất dùng được', 'Bài tập theo dạng đề cũ'],
    ['Chủ đề rộng: văn hoá, tâm lý, kinh tế, môi trường', 'Bài khoá dài, tự học dễ nản sau vài bài']
  ])}

<h2>Ai nên học, ai nên chờ bản mới?</h2>
${list([
    '<strong>Nên học ngay:</strong> người đã xong HSK 4 và muốn đọc tốt hơn, sinh viên cần vốn từ rộng.',
    '<strong>Nên học kèm phần bù:</strong> người định thi HSK 5 trong năm 2027. Bạn học sách này, đồng thời học thêm từ trong đề cương mới.',
    '<strong>Nên chờ:</strong> người còn đang học ' + book(4) + '. Khi bạn học tới, có thể đã có sách mới.'
  ])}

<h2>So sánh nhanh với sách khác cùng mức</h2>
${table(['Sách', 'Hợp với ai'], [
    ['Giáo trình chuẩn HSK 5', 'Người học theo cấp HSK, thích bài đọc ngắn nhiều chủ đề'],
    [post('boya-trung-cap-2', 'Boyal trung cấp 2'), 'Người học dài hạn, muốn viết và đọc văn viết'],
    ['Đề thi mẫu HSK 5 mới', 'Người sắp thi, dùng để làm quen dạng đề']
  ])}

<h2>Lịch học 36 bài trong khoảng 5 tháng</h2>
${list([
    '<strong>Mỗi tuần 2 bài:</strong> 18 tuần là hết 36 bài.',
    '<strong>Cứ 6 bài</strong> dành 2 buổi ôn các cặp từ gần nghĩa.',
    '<strong>Mỗi tuần viết một đoạn khoảng 80 chữ</strong> dùng 5 từ mới của tuần đó.',
    '<strong>2 tuần cuối:</strong> làm đề có bấm giờ.'
  ])}

<h2>Câu hỏi hay gặp</h2>
<h3>Giáo trình chuẩn HSK 5 tập 1 và tập 2 khác gì nhau?</h3>
<p>Tập 1 là bài 1 đến 18, tập 2 là bài 19 đến 36. Tập 2 nghiêng về chủ đề xã hội, kinh tế và môi trường. Bạn học lần lượt, không học ngược.</p>
<h3>Có đáp án không?</h3>
<p>Đáp án nằm ở sách bài tập. Khi mua, bạn hỏi rõ bộ có kèm phần đáp án và lời thoại bài nghe hay không.</p>
<h3>Khi nào có HSK 5 bản 3.0?</h3>
<p>Nhà xuất bản đã công bố kế hoạch làm đủ các cấp, nhưng chúng tôi chưa thấy ngày bán chính thức của HSK 5. Bài này sẽ được cập nhật khi có thông tin.</p>

<h2>Kết luận</h2>
<p>Sách cũ không có nghĩa là bỏ đi. Dùng nó để luyện đọc và mở rộng từ, rồi bù phần thiếu theo ${EXAM}. Muốn có người sửa bài viết hằng tuần, bạn tham khảo ${GIA_SU}.</p>
`;

const L6 = [
  ['孩子给我们的启示', 'Điều con trẻ gợi cho ta'], ['父母之爱', 'Tình yêu của cha mẹ'], ['一盒月饼', 'Một hộp bánh trung thu'], ['完美的胜利', 'Chiến thắng hoàn hảo'],
  ['学一门外语需要理由吗', 'Học ngoại ngữ có cần lý do không'], ['当好职场插班生', 'Làm tốt vai người mới ở công sở'], ['我的人生我做主', 'Đời tôi do tôi quyết định'], ['遇见原来的我', 'Gặp lại con người cũ của mình'],
  ['不用手机的日子', 'Những ngày không dùng điện thoại'], ['全球化视野中的中国饮食', 'Ẩm thực Trung Quốc trong mắt thế giới'], ['我不在时，猫在干什么', 'Lúc tôi vắng nhà, mèo làm gì'], ['我们都爱白噪音', 'Chúng ta đều thích tiếng ồn trắng'],
  ['从旅游指南看世事变迁', 'Nhìn đổi thay qua sách du lịch'], ['背着电饭锅拍北极', 'Đeo nồi cơm điện đi chụp Bắc Cực'], ['山脉上的雕刻', 'Những nét khắc trên dãy núi'], ['徐健和他的野生动物摄影师们', 'Từ Kiện và nhóm chụp ảnh động vật hoang dã'],
  ['小动物眼中的慢世界', 'Thế giới chậm trong mắt loài vật nhỏ'], ['神奇的丝瓜', 'Quả mướp kỳ diệu'], ['无阳光的深海世界', 'Đáy biển sâu không ánh mặt trời'], ['金鸡窝', 'Ổ gà vàng'],
  ['未来商店', 'Cửa hàng tương lai'], ['2050年的汽车什么样', 'Ô tô năm 2050 ra sao'], ['大数据时代', 'Thời đại dữ liệu lớn'], ['体育明星们的离奇遭遇', 'Chuyện lạ của các ngôi sao thể thao'],
  ['草船借箭', 'Thuyền cỏ mượn tên'], ['奇异的灯光', 'Ánh đèn kỳ lạ'], ['完璧归赵', 'Ngọc quý về nước Triệu'], ['高山流水遇知音', 'Cao sơn lưu thuỷ gặp tri âm'],
  ['“笑”的备忘录', 'Ghi chép về nụ cười'], ['你睡好了吗', 'Bạn ngủ ngon không'], ['运动的学问', 'Kiến thức về vận động'], ['有时，不妨悲伤', 'Đôi khi cứ buồn một chút'],
  ['怀念慢生活', 'Nhớ nhịp sống chậm'], ['为文物而生的人', 'Người sinh ra vì cổ vật'], ['走近木版年画', 'Đến gần tranh Tết khắc gỗ'], ['中国古代书院', 'Thư viện (trường học) thời xưa của Trung Quốc'],
  ['警察的故事', 'Chuyện về cảnh sát'], ['慧眼捕捉商机', 'Mắt tinh bắt cơ hội làm ăn'], ['互联网时代的生活', 'Cuộc sống thời Internet'], ['人类超能力会改变世界纪录吗', 'Siêu năng lực có phá kỷ lục thế giới không']
].map(([h, v]) => [h, '', v]);

const hsk6 = `
<p><strong>Giáo trình chuẩn HSK 6</strong> có 40 bài, chia 2 tập, mỗi tập 20 bài. Đây là cuốn cao nhất của bộ sách chuẩn cũ. Tính đến cuối tháng 12/2026, chúng tôi chưa thấy bán bản HSK 6 theo đề cương 3.0, nên phần lớn người học vẫn dùng cuốn này. Bài viết giúp bạn biết trong sách có gì, thiếu gì và nên học theo cách nào.</p>

<h2>Thông tin giáo trình chuẩn HSK 6</h2>
${table(['Mục', 'Thông tin'], [
    ['Tên gốc', `${zh('HSK标准教程6')}, tập ${zh('上')} và tập ${zh('下')}`],
    ['Chủ biên', `Khương Lệ Bình (${zh('姜丽萍')})`],
    ['Nhà xuất bản gốc', 'NXB Đại học Ngôn ngữ Bắc Kinh'],
    ['Bản tiếng Việt', 'Nhân Trí Việt phát hành, NXB Tổng hợp TP.HCM'],
    ['Số trang', 'Tập 1 bản tiếng Việt: 244 trang'],
    ['Số bài', '40 bài, 10 chủ đề']
  ])}
<p>Đề cương cũ của HSK 6 là 5.000 từ, đề cương mới là 5.400 từ. Tổng số không chênh nhiều, nhưng danh sách từ đã thay đổi, nên học hết sách không có nghĩa là đủ từ để thi đề mới.</p>

<h2>10 chủ đề trong sách</h2>
${table(['Tập 1', 'Tập 2'], [
    ['Chuyện nhỏ trong cuộc sống (bài 1 đến 4)', 'Thế giới thú vị (bài 21 đến 24)'],
    ['Không cam chịu tầm thường (bài 5 đến 8)', 'Đọc tác phẩm kinh điển (bài 25 đến 28)'],
    ['Xã hội nhiều màu sắc (bài 9 đến 12)', 'Khám phá cơ thể người (bài 29 đến 32)'],
    ['Đi khắp thế giới (bài 13 đến 16)', 'Chuyện xưa và nay (bài 33 đến 36)'],
    ['Quê hương tươi đẹp (bài 17 đến 20)', 'Chủ đề nóng (bài 37 đến 40)']
  ])}

<h2>Danh sách 40 bài của giáo trình chuẩn HSK 6</h2>
<h3>Tập 1</h3>
${lessons(L6.slice(0, 20))}
<h3>Tập 2</h3>
${lessons(L6.slice(20), { from: 21 })}

<h2>Soi một bài: ${zh('有时，不妨悲伤')}</h2>
<p>Riêng tên bài 32 đã dạy một từ rất hay của văn viết: ${zh('不妨')} (bùfáng), nghĩa là "cứ thử, không sao". Từ này đứng trước động từ, dùng để khuyên nhẹ nhàng:</p>
${list([
    `${zh('你不妨试一试。')} (Nǐ bùfáng shì yi shì.) Bạn cứ thử xem.`,
    `${zh('有问题不妨直说。')} (Yǒu wèntí bùfáng zhíshuō.) Có vấn đề gì cứ nói thẳng.`
  ])}
<p>Cấp 6 khó ở những từ như vậy: tra từ điển thì hiểu, nhưng không biết dùng lúc nào. Vì thế mỗi từ mới bạn nên chép kèm một câu trong bài và một câu tự đặt.</p>
<p>Tập 2 còn có các tích cổ. ${zh('完璧归赵')} (Wán bì guī Zhào) kể chuyện mang ngọc quý về nước Triệu còn nguyên vẹn, ngày nay dùng để nói trả lại đồ nguyên vẹn cho chủ. ${zh('草船借箭')} (Cǎo chuán jiè jiàn) là chuyện Khổng Minh dùng thuyền cỏ mượn tên, người Việt đọc Tam Quốc đều quen.</p>

<h2>Ưu điểm và nhược điểm</h2>
${table(['Ưu điểm', 'Nhược điểm'], [
    ['Bài đọc phong phú, có cả điển tích và khoa học', 'Khoảng 40 từ mới một bài, rất nặng'],
    ['Phân biệt từ gần nghĩa kỹ', 'Dạng bài tập theo đề thi cũ'],
    ['Nhiều tài liệu tham khảo, dễ tìm đáp án', 'Ít luyện nói, phải tự bổ sung']
  ])}

<h2>Ai nên học và ai chưa nên học?</h2>
${list([
    '<strong>Nên học:</strong> người đã xong ' + book(5) + ' và có khoảng 2.500 từ, người học ngành ngôn ngữ, biên phiên dịch.',
    '<strong>Chưa nên:</strong> người đọc một trang mà phải tra trên 20 từ. Hãy đọc thêm sách và báo mức HSK 5 trước.',
    '<strong>Nên cân nhắc:</strong> người chỉ cần giao tiếp trong công việc. Học theo tình huống sẽ nhanh hơn.'
  ])}

<h2>Cách học để không bỏ dở giữa chừng</h2>
${list([
    '<strong>Học theo chủ đề, không theo số bài.</strong> Mỗi chủ đề có 4 bài, học trong 2 tuần, sau đó nghỉ 2 ngày để ôn.',
    '<strong>Chia từ thành hai nhóm.</strong> Nhóm phải dùng được khoảng 15 từ, nhóm chỉ cần nhận ra khi đọc là phần còn lại.',
    '<strong>Tóm tắt mỗi bài khoá trong 100 chữ.</strong> Phần thi viết của HSK cấp cao rất cần kỹ năng này.',
    '<strong>Nghe thêm tin tức 10 phút mỗi ngày.</strong>',
    '<strong>Theo dõi đề mới:</strong> đọc ' + EXAM + ' để biết phần nào đã đổi.'
  ], 'ol')}
<p>Theo nhịp này, 10 chủ đề mất khoảng 5 đến 6 tháng.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Giáo trình chuẩn HSK 6 có bao nhiêu bài?</h3>
<p>40 bài. Tập 1 từ bài 1 đến 20, tập 2 từ bài 21 đến 40.</p>
<h3>HSK 6 có còn là cấp cao nhất không?</h3>
<p>Không. Hệ thống mới có thêm HSK 7 đến 9 với khoảng 11.000 từ. HSK 6 giờ là cấp cao nhất của nhóm trung cấp.</p>
<h3>Có nên học Boyal thay cho HSK 6?</h3>
<p>Nếu mục tiêu là đọc và viết tốt, ${post('boya-trung-cap-2', 'Boyal trung cấp 2')} cũng là lựa chọn hợp lý. Bảng quy đổi nằm trong bài ${post('boya-tuong-duong-hsk-may', 'Boyal tương đương HSK mấy')}.</p>

<h2>Kết luận</h2>
<p>Sách vẫn đáng học để nâng khả năng đọc và dùng từ. Nếu mục tiêu là điểm thi, hãy coi đây là sách nền, rồi học thêm danh sách từ mới và làm đề mẫu mới. Bạn có thể kiểm tra trình độ hiện tại trong <a href="/phong-thi">phòng thi ảo</a>, hoặc luyện viết với ${GIA_SU}.</p>
`;

const mk = (n, content, title, seoTitle, description, coverAlt, art) => ({
  slug: slug(n), cover: `${slug(n)}.jpg`, category: SERIES, order: n, title, seoTitle, description,
  focusKeyword: n < 5 ? `giáo trình HSK ${n}` : `giáo trình chuẩn HSK ${n}`, coverAlt, content,
  art: { badge: 'Giới thiệu sách', ...art }
});

const posts = [
  mk(1, hsk1, 'Giáo trình HSK 1 3.0: danh sách 15 bài, ưu nhược điểm và cách tự học', 'Giáo trình HSK 1 3.0: 15 bài học, ai nên học?',
    'Giáo trình HSK 1 3.0 có 15 bài, 300 từ, 40 điểm ngữ pháp. Xem danh sách bài học, cách phân biệt với bản cũ, ưu nhược điểm và lịch tự học 10 tuần.',
    'Giới thiệu giáo trình HSK 1 bản HSK 3.0', { title: ['Giáo trình HSK 1', 'bản 3.0'], sub: '15 bài · 300 từ · Lịch tự học', hanzi: '一' }),
  mk(2, hsk2, 'Giáo trình HSK 2 3.0: danh sách 15 bài và 5 câu kiểm tra trước khi học', 'Giáo trình HSK 2 3.0: 15 bài học, kiểm tra đầu vào',
    'Giáo trình HSK 2 3.0 có 15 bài, 200 từ mới, 45 điểm ngữ pháp. Xem tên từng bài, làm 5 câu kiểm tra có đáp án và lịch học hết sách trong 8 tuần.',
    'Giới thiệu giáo trình HSK 2 bản HSK 3.0', { title: ['Giáo trình HSK 2', 'bản 3.0'], sub: '15 bài · 5 câu kiểm tra đầu vào', hanzi: '二' }),
  mk(3, hsk3, 'Giáo trình HSK 3 3.0 có bao nhiêu bài? Danh sách 18 bài và cách học', 'Giáo trình HSK 3 3.0 có bao nhiêu bài? Cách học',
    'Giáo trình HSK 3 3.0 có 18 bài, 500 từ mới, 63 điểm ngữ pháp. Xem danh sách bài, soi thử bài 1, ưu nhược điểm và 5 mẹo học hết sách không đuối.',
    'Giới thiệu giáo trình HSK 3 bản HSK 3.0', { title: ['Giáo trình HSK 3', 'bản 3.0'], sub: '18 bài · 500 từ mới · 5 mẹo học', hanzi: '三' }),
  mk(4, hsk4, 'Giáo trình HSK 4 3.0: đủ 20 bài của tập 1 và tập 2, khác gì bản cũ?', 'Giáo trình HSK 4 3.0: đủ 20 bài tập 1 và tập 2',
    'Giáo trình HSK 4 3.0 gồm 2 tập, 20 bài. Xem đủ tên bài của cả hai tập, điểm khác với giáo trình chuẩn HSK 4 cũ, ai nên học ngay và ai nên chờ.',
    'Giới thiệu giáo trình HSK 4 bản HSK 3.0 tập 1 và tập 2', { title: ['Giáo trình HSK 4', 'bản 3.0'], sub: '2 tập · Đủ tên 20 bài', hanzi: '四' }),
  mk(5, hsk5, 'Giáo trình chuẩn HSK 5 tập 1, tập 2: danh sách 36 bài, còn nên học không?', 'Giáo trình chuẩn HSK 5: 36 bài, còn nên học không?',
    'Giáo trình chuẩn HSK 5 gồm tập 1 và tập 2, tổng 36 bài. Xem tên từng bài, ưu nhược điểm khi đề thi đã đổi sang HSK 3.0 và lịch học 5 tháng.',
    'Giới thiệu giáo trình chuẩn HSK 5 tập 1 và tập 2', { title: ['Giáo trình chuẩn', 'HSK 5'], sub: '2 tập · 36 bài · Còn nên học không?', hanzi: '五' }),
  mk(6, hsk6, 'Giáo trình chuẩn HSK 6 có bao nhiêu bài? Danh sách 40 bài và cách học', 'Giáo trình chuẩn HSK 6 có bao nhiêu bài? Cách học',
    'Giáo trình chuẩn HSK 6 có 40 bài, chia 2 tập và 10 chủ đề. Xem tên từng bài, ưu nhược điểm, ai nên học và cách học để không bỏ dở giữa chừng.',
    'Giới thiệu giáo trình chuẩn HSK 6 tập 1 và tập 2', { title: ['Giáo trình chuẩn', 'HSK 6'], sub: '2 tập · 40 bài · 10 chủ đề', hanzi: '六' })
];

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Giới thiệu từng quyển giáo trình HSK: danh sách bài học, ưu nhược điểm, ai nên học và cách tự học.', numbered: false }]
};
