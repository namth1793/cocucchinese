/**
 * Bổ sung cho 4 bài giới thiệu sách Boyal đã đăng (dailyPosts/2026-12-26-9.js): danh sách bài học,
 * cách nhận biết phiên bản, soi một bài, ưu nhược điểm, vị trí trong bộ, kết luận. Nạp qua postEdits.js.
 */
const { zh, table, list, post, lessons } = require('./bookPostKit');

const S = { sc1: 'boya-so-cap-1', sc2: 'boya-so-cap-2', tc1: 'boya-trung-cap-1', tc2: 'boya-trung-cap-2' };
const add = (key, slug, before, content) => ({ key: `post-edit-${key}`, slug, before, add: `${content.trim()}\n\n` });

const series = (now) => table(['Cuốn', 'Số bài', 'Học sau cuốn'], [
  ['sc1', 'Boyal sơ cấp 1', '30', 'Bắt đầu từ số 0'],
  ['sc2', 'Boyal sơ cấp 2', '25', 'Sơ cấp 1'],
  ['tc1', 'Boyal trung cấp 1', '32 (2 tập)', 'Sơ cấp 2'],
  ['tc2', 'Boyal trung cấp 2', '22 (2 tập)', 'Trung cấp 1']
].map(([k, name, ...r]) => [k === now ? `<strong>${name}</strong>` : post(S[k], name), ...r]));

const pros = (rows) => table(['Ưu điểm', 'Nhược điểm'], rows);

const SC2_LESSONS = [
  ['飞机晚点了', 'Máy bay trễ giờ rồi'], ['我想搬到外面去', 'Tôi muốn dọn ra ngoài ở'], ['她穿着一件黄衬衫', 'Cô ấy mặc áo sơ mi vàng'],
  ['美国没有这么多自行车', 'Mỹ không nhiều xe đạp thế này'], ['这家餐厅的菜不错', 'Món ăn quán này khá ngon'], ['广告栏上贴着一个通知', 'Bảng tin có dán một thông báo'],
  ['冰箱塞得满满的', 'Tủ lạnh nhét đầy ắp'], ['比赛精彩得很', 'Trận đấu hay lắm'], ['我进不去宿舍了', 'Tôi không vào được ký túc xá'], ['山上的风景美极了', 'Phong cảnh trên núi đẹp tuyệt'],
  ['西红柿炒鸡蛋', 'Trứng xào cà chua'], ['搬家', 'Chuyển nhà'], ['一封信', 'Một lá thư'], ['成功需要多长时间', 'Thành công cần bao lâu'], ['请稍等', 'Xin đợi một chút'],
  ['从哪一头儿吃香蕉', 'Ăn chuối từ đầu nào'], ['李军的日记', 'Nhật ký của Lý Quân'], ['我看过京剧', 'Tôi từng xem kinh kịch'], ['如果有一天', 'Nếu có một ngày'],
  ['好咖啡总是放在热杯子里的', 'Cà phê ngon luôn để trong cốc nóng'], ['黄金周：痛痛快快玩儿一周', 'Tuần lễ Vàng: chơi thoả thích một tuần'], ['一个电话', 'Một cuộc điện thoại'], ['笑话', 'Chuyện cười'], ['人生', 'Đời người'], ['点心小姐', 'Cô gái bán điểm tâm']
];
const sc2Table = table(['Bài', 'Tên bài', 'Nghĩa'], SC2_LESSONS.map(([h, v], i) => [
  String(i + 1), i + 1 >= 20 ? post(`boya-so-cap-2-bai-${i + 1}`, zh(h)) : zh(h), v
]));

const TC1_LESSONS = [
  ['三封E-mail', 'Ba bức e-mail'], ['一篇日记', 'Một trang nhật ký'], ['留学中国', 'Du học Trung Quốc'], ['儿童学语言', 'Trẻ em học ngôn ngữ'], ['她是我们的女儿吗？', 'Nó là con gái chúng ta ư?'],
  ['颜色和性格', 'Màu sắc và tính cách'], ['唱片', 'Đĩa hát'], ['音乐和邻居女孩儿', 'Âm nhạc và cô bé hàng xóm'], ['孙中山', 'Tôn Trung Sơn'], ['“燃灯校长”张桂梅', 'Trương Quế Mai, "cô hiệu trưởng thắp đèn"'],
  ['吃在中国', 'Ăn uống ở Trung Quốc'], ['请客吃饭', 'Mời khách ăn cơm'], ['应该怎么做？', 'Nên làm thế nào?'], ['各国迷信', 'Mê tín ở các nước'], ['爱情玫瑰', 'Hoa hồng tình yêu'], ['你丈夫真好', 'Chồng bạn tốt thật']
].map(([h, v]) => [h, '', v]);

const TC2_LESSONS = [
  ['名字的困惑', 'Bối rối vì cái tên'], ['朋友四型', 'Bốn kiểu bạn bè'], ['香港的高楼，北京的大树', 'Nhà cao Hồng Kông, cây lớn Bắc Kinh'], ['世纪遗产清单', 'Danh sách di sản thế kỷ'],
  ['鸟声的再版', 'Bản in lại của tiếng chim'], ['我的梦想', 'Ước mơ của tôi'], ['戏说中国人', 'Nói vui về người Trung Quốc'], ['“打”来“打”去', 'Muôn cách dùng chữ "đả"'],
  ['从“古代”到“现代”', 'Từ "cổ đại" đến "hiện đại"'], ['说说迷信', 'Bàn về mê tín'], ['我为什么吃素', 'Vì sao tôi ăn chay'], ['三十年河东，三十年河西', 'Ba mươi năm Hà Đông, ba mươi năm Hà Tây']
].map(([h, v]) => [h, '', v]);

module.exports = [
  add('boyal-sc1-danh-sach-bai', S.sc1, '<h2>Một bài học trong sách có gì?</h2>', `
<h2>Cách nhận ra bản 3, tránh mua nhầm bản cũ</h2>
${list([
    'Bìa có dòng "phiên bản 3", bản gốc ghi ' + zh('第三版') + '.',
    'Sơ cấp 1 bản này là một cuốn 30 bài. Thấy nơi bán ghi số bài khác thì hỏi lại.',
    'Mua sách bài tập cùng phiên bản, vì thứ tự bài giữa các bản có thể khác nhau.'
  ], 'ol')}

<h2>Danh sách 30 bài trong sách</h2>
${table(['Bài', 'Nội dung các bài'], [
    ['1 đến 5', 'Xin chào; bạn là người nước nào; kia là sách của bạn phải không; thư viện ở đâu; tôi là du học sinh Đại học Bắc Kinh'],
    ['6 đến 10', 'Bây giờ là mấy giờ; ngày mai có tiết không; số điện thoại; bao nhiêu tiền một chai; nhà bạn có mấy người'],
    ['11 đến 15', 'Mùa đông Bắc Kinh khá lạnh; bạn đang làm gì; đi thư viện trả sách; tôi thích màu nhạt; sinh nhật bạn tôi'],
    ['16 đến 20', 'Cuối tuần làm gì; làm khách (hai bài); bây giờ quen rồi; đi thăm người ốm'],
    ['21 đến 25', 'Chuyện uống rượu; anh ấy bị cảm; học tiếng Trung bao lâu; ăn sáng xong đến tìm tôi; nên luyện tập nhiều hơn'],
    ['26 đến 30', 'Sắp thi rồi; bố mẹ bảo tôi về nhà; thi thế nào; mua được vé rồi; tham gia liên hoan']
  ])}
<p>Nửa đầu là hỏi đáp ngắn. Từ bài 16 trở đi, câu dài dần và xuất hiện chuyện đã xảy ra, đây là chỗ bạn nên học chậm lại.</p>`),
  add('boyal-sc1-uu-nhuoc', S.sc1, '<h2>Lịch tự học Boyal sơ cấp 1 trong 15 tuần</h2>', `
<h2>Ưu điểm và nhược điểm</h2>
${pros([
    ['Tình huống gần với đời sinh viên', 'Người đi làm có thể thấy hơi xa công việc'],
    ['Có bản dịch và bảng tra ở cuối sách', 'Dễ ỷ vào bản dịch nếu mở ra quá sớm'],
    ['Học tiếp được lên trung cấp trong cùng bộ', 'Không bám dạng đề HSK, muốn thi phải luyện thêm']
  ])}

<h2>Vị trí của Sơ cấp 1 trong bộ Boyal</h2>
${series('sc1')}`),
  add('boyal-sc1-ket-luan', S.sc1, '<h2>Học tiếp ở đâu?</h2>', `
<h2>Kết luận: có nên mua không?</h2>
<p>Nên mua nếu bạn học lâu dài, học theo trường, hoặc thích bài khoá có tình huống. Nếu mục tiêu là chứng chỉ HSK 1, bạn xem ${post('giao-trinh-hsk-1', 'giáo trình HSK 1 bản 3.0')} trước rồi hãy quyết định.</p>`),

  add('boyal-sc2-danh-sach-bai', S.sc2, '<h2>Bạn đã học được Boyal sơ cấp 2 chưa? Làm thử 5 câu</h2>', `
<h2>Danh sách 25 bài trong sách</h2>
${sc2Table}
<p>Tên bài ở trên là của phiên bản 3. Bài 20 đến bài 25 đã có bài giảng riêng, bạn bấm vào tên để xem từ vựng, ngữ pháp và bài tập.</p>

<h2>Soi 3 tên bài để biết sách dạy gì</h2>
${list([
    `<strong>Bài 7, ${zh('冰箱塞得满满的')}:</strong> tính từ lặp lại sau ${zh('得')} để tả sinh động. Tương tự: ${zh('写得清清楚楚的')} (xiě de qīngqīngchǔchǔ de), viết rõ ràng.`,
    `<strong>Bài 9, ${zh('我进不去宿舍了')}:</strong> bổ ngữ khả năng. ${zh('进得去')} là vào được, ${zh('进不去')} là không vào được.`,
    `<strong>Bài 10, ${zh('山上的风景美极了')}:</strong> tính từ + ${zh('极了')} nghĩa là "cực kỳ". ${zh('好吃极了')} (hǎochī jí le), ngon tuyệt.`
  ])}`),
  add('boyal-sc2-uu-nhuoc', S.sc2, '<h2>Câu hỏi hay gặp</h2>', `
<h2>Ưu điểm và nhược điểm</h2>
${pros([
    ['Có truyện cười, nhật ký, thư từ, đọc không chán', 'Bổ ngữ xuất hiện dày, dễ rối'],
    ['Từ bài 11 bài khoá chuyển sang kể chuyện, tốt cho kỹ năng đọc', 'Ít hội thoại hơn, phải tự luyện nói'],
    ['Có bảng tra từ và ngữ pháp', 'Cần nền Sơ cấp 1 chắc mới theo được']
  ])}

<h2>Vị trí của Sơ cấp 2 trong bộ Boyal</h2>
${series('sc2')}`),
  add('boyal-sc2-ket-luan', S.sc2, '<h2>Học theo sách cùng HSK 360</h2>', `
<h2>Kết luận: hợp với ai?</h2>
<p>Hợp với người đã xong Sơ cấp 1 và muốn đọc được truyện ngắn. Người cần thi HSK 3 gấp thì học theo ${post('giao-trinh-hsk-3', 'giáo trình HSK 3 bản 3.0')} sẽ sát đề hơn, rồi quay lại Boyal sau.</p>`),

  add('boyal-tc1-danh-sach-bai', S.tc1, '<h2>Trong mỗi bài có gì?</h2>', `
<h2>Danh sách 16 bài của tập 1</h2>
${lessons(TC1_LESSONS)}
<p>Đây là mục lục phiên bản 3 của tập 1. Bản này có thêm bài về cô hiệu trưởng Trương Quế Mai, người mở trường cho nữ sinh vùng núi. Mục lục phiên bản 3 của tập 2 chúng tôi chưa đối chiếu được từ nguồn đáng tin, nên chưa liệt kê ở đây.</p>`),
  add('boyal-tc1-uu-nhuoc', S.tc1, '<h2>Câu hỏi hay gặp</h2>', `
<h2>Ưu điểm và nhược điểm</h2>
${pros([
    ['Chủ đề đa dạng: du học, tính cách, ẩm thực, nhân vật lịch sử', 'Bài khoá dài, người tự học dễ nản'],
    ['Có âm Hán Việt, hợp với người Việt', 'Phải mua 2 tập và sách bài tập riêng'],
    ['Bắt đầu luyện đọc văn viết', 'Không có phần luyện dạng đề HSK']
  ])}

<h2>Ai chưa nên học?</h2>
<p>Người chưa quen câu chữ ${zh('把')}, ${zh('被')} và bổ ngữ, hoặc biết dưới 1.000 từ. Vào học sớm thì mỗi bài mất cả tuần chỉ để tra từ.</p>

<h2>Vị trí của Trung cấp 1 trong bộ Boyal</h2>
${series('tc1')}`),
  add('boyal-tc1-ket-luan', S.tc1, '<h2>Học theo sách cùng HSK 360</h2>', `
<h2>Kết luận: có nên học không?</h2>
<p>Nên học nếu bạn muốn đọc và viết tốt, và có 4 tháng trở lên. Cần chứng chỉ HSK 4 thì xem thêm ${post('giao-trinh-hsk-4', 'giáo trình HSK 4 bản 3.0')} để so nội dung hai bộ.</p>`),

  add('boyal-tc2-danh-sach-bai', S.tc2, '<h2>Cuốn này học những gì?</h2>', `
<h2>Danh sách 12 bài của tập 1</h2>
${lessons(TC2_LESSONS)}
<p>Mục lục lấy theo phiên bản 2 của Nhà xuất bản Đại học Bắc Kinh, bản đang lưu hành.</p>

<h2>Soi bài 12: ${zh('三十年河东，三十年河西')}</h2>
<p>Đây là một câu tục ngữ. Sông Hoàng Hà hay đổi dòng, làng đang ở bờ đông có khi mấy chục năm sau lại thành bờ tây. Nghĩa bóng là thời thế thay đổi, lên rồi có lúc xuống. Tiếng Việt gần nhất là "sông có khúc, người có lúc". Ở mức này, bạn phải hiểu cả câu chuyện phía sau chứ không chỉ dịch từng chữ.</p>`),
  add('boyal-tc2-uu-nhuoc', S.tc2, '<h2>Nên học bản cũ luôn hay chờ bản 3?</h2>', `
<h2>Ưu điểm và nhược điểm</h2>
${pros([
    ['Bài đọc hay: tản văn, bình luận, chuyện ngôn ngữ', 'Bản đang bán là bản trước, một số ví dụ đã cũ'],
    ['Phân biệt từ gần nghĩa kỹ', 'Từ mới rất nhiều, học một mình dễ bỏ'],
    ['Hợp để lên viết luận và biên dịch', 'Ít luyện nghe nói']
  ])}`),
  add('boyal-tc2-ket-luan', S.tc2, '<h2>Học theo sách cùng HSK 360</h2>', `
<h2>Vị trí của Trung cấp 2 trong bộ và kết luận</h2>
${series('tc2')}
<p>Cuốn này hợp với người đã đọc quen bài dài và muốn viết tốt. Mục tiêu là thi HSK 5, HSK 6 thì so thêm với ${post('giao-trinh-chuan-hsk-5', 'giáo trình chuẩn HSK 5')} và ${post('giao-trinh-chuan-hsk-6', 'giáo trình chuẩn HSK 6')}.</p>`)
];
