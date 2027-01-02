/**
 * Đề mục Ngữ pháp HSK 2 xếp theo thứ tự 15 bài của giáo trình HSK 2 (3.0), các điểm gần nhau gom vào một bài.
 * from: tên cũ trong grammarOutline.js, hoặc id với bài đã có file. Không có from là bài mới.
 * drop: đề mục cũ đã gom vào bài khác hoặc không nằm trong 15 bài; chỉ xoá khi chưa có file nào.
 */
const points = [
  { from: 'Giới từ 给 (gěi) và 跟 (gēn)', title: '给 và 送给, 拿给, 卖给', group: 'Giới từ', units: '1, 13', formula: 'A + 给 + B + động từ / A + 送给 + B + đồ vật', use: 'Nói làm gì cho ai, đưa hoặc tặng ai cái gì', example: '我送给妈妈一些花。', meaning: 'Tôi tặng mẹ một ít hoa.' },
  { from: '已经…了 (yǐjīng … le): đã… rồi', title: '已经…了, 都…了: đã… rồi', group: 'Trợ từ và trạng thái', units: '1, 5', formula: '已经 + động từ + 了 / 都 + thời gian + 了', use: 'Nói việc đã xảy ra, hoặc đã muộn, đã nhiều', example: '都九点了，快起床吧。', meaning: 'Đã chín giờ rồi, mau dậy đi.' },
  { from: 'Cách nói số ước lượng với 几 (jǐ) và 多 (duō)', title: '多 (hơn, ngoài), 离 và 什么的', group: 'Số và khoảng cách', units: '2, 6, 9', formula: 'Số + 多 + lượng từ / A + 离 + B + 近, 远 / A, B + 什么的', use: 'Nói số lượng hơn một chút, khoảng cách và liệt kê chưa hết', example: '我家离学校很近。', meaning: 'Nhà tôi gần trường.' },
  { from: '20314d28-ff9c-4412-a4b3-57db758250e5' },
  { from: 'Tính từ lặp lại 高高的, 漂漂亮亮', title: 'Động từ lặp, tính từ lặp', group: 'Từ lặp', units: '3, 6', formula: 'A(一)A / ABAB / A了A / AABB', use: 'Động từ lặp nói nhẹ nhàng, thử một chút; tính từ lặp tả sinh động hơn', example: '你看看这本书。', meaning: 'Bạn xem thử quyển sách này.' },
  { from: 'Cách dùng 过 (guo): đã từng', title: '过 (guo): đã từng', units: '4' },
  { from: 'c115485d-5067-491e-82d1-f3c074e62200', title: 'Bổ ngữ xu hướng đơn và kép', units: '5, 14', formula: 'Động từ + 来 / 去 / Động từ + 上, 下, 进, 出, 回, 过, 起 + 来 / 去' },
  { from: '3fc05412-5620-459a-b123-210df45ab57f' },
  { title: 'Bổ ngữ trạng thái với 得', group: 'Bổ ngữ', units: '7', formula: 'Động từ + 得 + tính từ / Động từ + tân ngữ + động từ + 得 + tính từ', use: 'Nhận xét hành động được làm như thế nào', example: '他打篮球打得很好。', meaning: 'Anh ấy chơi bóng rổ rất giỏi.' },
  { from: '0f5e42bd-79f8-4c09-a6d3-9dae4e63e01e', title: 'So sánh với 比, 更, 还', units: '8', formula: 'A + 比 + B (+ 更 / 还) + tính từ' },
  { from: 'So sánh kém với 没有 (méiyǒu)', title: 'So sánh kém với 没有', units: '9' },
  { from: 'Bổ ngữ thời lượng: làm bao lâu', title: 'Bao lâu, mấy lần: thời lượng, 次, 有 + số lượng', units: '9, 15', formula: 'Động từ (+ 了) + khoảng thời gian / Động từ + số + 次', use: 'Nói làm việc gì trong bao lâu, làm mấy lần', example: '我想再去一次北京。', meaning: 'Tôi muốn đi Bắc Kinh thêm một lần nữa.' },
  { from: '17abc424-56bf-4404-a5ae-865b85ffeb4a', title: '要…了, 快…了, 就要…了', units: '10' },
  { from: 'Câu 是…的 (shì … de)', title: 'Các cấu trúc câu', group: 'Cấu trúc câu', units: '1, 2, 4, 7, 8, 10', formula: '是…的 / 请, 让, 叫 + người + động từ / …吧 / 还是…吧 / 因为…所以… / 一…就… / 虽然…但是… / A 还是 B？/ S + (S + V)', use: 'Gom 9 cấu trúc câu của HSK 2 vào một bài', example: '因为我生病了，所以没去上课。', meaning: 'Vì tôi bị ốm nên không đi học.' },
  { from: 'cf09bc54-3322-4815-a3ba-75af10a1f201', title: '着 và câu tồn hiện', units: '11, 14', formula: 'Động từ + 着 / Nơi chốn + động từ + 着 + người, vật' },
  { from: 'Phó từ 最 (zuì): nhất', title: 'Mức độ: 最, 不太, 多…啊', group: 'So sánh và mức độ', units: '1, 11, 14', formula: '最 / 不太 + tính từ / 多 + tính từ + 啊', use: 'Nói nhất, không lắm, và câu cảm thán', example: '你最喜欢哪个？', meaning: 'Bạn thích cái nào nhất?' },
  { title: 'So sánh hơn bao nhiêu: 多了, 得多, 一点儿', group: 'So sánh', units: '12, 13', formula: 'A + 比 + B + tính từ + 多了 / 得多 / 一点儿 / số lượng; A + 比 + B + động từ + 得 + tính từ', use: 'Nói chênh nhau nhiều hay ít', example: '今天比昨天冷多了。', meaning: 'Hôm nay lạnh hơn hôm qua nhiều.' },
  { from: 'b9377989-ecdd-44f0-b3af-3b75f4f244c1', group: 'Động từ năng nguyện', formula: 'Chủ ngữ + 会 / 能 / 可以 / 想 / 要 + động từ', use: 'Nói biết, có thể, được phép, muốn làm gì', example: '我想学中文。', meaning: 'Tôi muốn học tiếng Trung.' },
  { from: 'Ôn tập và kiểm tra ngữ pháp HSK 2' }
];

module.exports = {
  key: 'grammar-hsk2-theo-15-bai-v1',
  points,
  drop: ['Động lượng từ 次 (cì): mấy lần', 'Giới từ 从 (cóng) và 往 (wǎng)', 'Câu kiêm ngữ với 请 (qǐng) và 让 (ràng)', 'Câu mệnh lệnh với 别 (bié): đừng', 'Câu hỏi lựa chọn với 还是 (háishi)',
    '因为…所以… (yīnwèi … suǒyǐ …): vì… nên…', '虽然…但是… (suīrán … dànshì …): tuy… nhưng…', '一…就… (yī … jiù …): vừa… là…']
};
