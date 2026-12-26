/** Tên, mô tả và phần giới thiệu các bài trong mục Boyal 3.0 Sơ cấp 2 (file bài học khai báo ở lessonFiles.js). */
const LEVEL = 'b0ba3000-0000-4000-8000-000000000002';
const PARTS = 'Trong bài có:\n• Từ mới kèm hình và âm thanh, thẻ từ, viết chữ Hán\n• Bài khoá nghe từng câu, có pinyin và nghĩa tiếng Việt\n• Mẫu câu ngữ pháp có ví dụ\n• Luyện nghe, đọc hiểu, dịch, sắp xếp câu và bài kiểm tra có chấm điểm';
const lesson = (n, hz, vi, description, extra) => ({
  id: `b0ba3002-0000-4000-8000-0000000000${n}`, levelId: LEVEL, order: n,
  title: `Boyal sơ cấp 2 bài ${n}: ${vi} ${hz}`, description, content: `${description}\n\n${extra}\n\n${PARTS}`
});

module.exports = {
  20: lesson(20, '好咖啡总是放在热杯子里的', 'Cà phê ngon luôn được để trong cốc nóng',
    'Boyal sơ cấp 2 bài 20 kể chuyện uống cà phê ở Rô-ma và lý do cốc phải nóng. Học 31 từ mới, ôn ngữ pháp bài 16 đến 19, luyện nghe và làm bài kiểm tra.',
    'Đây là bài ôn tập: ngữ pháp gồm 除了…以外, 一边…一边…, 难道, 不再, V着V着, V不了 và các mẫu đã học từ bài 16.'),
  21: lesson(21, '黄金周', 'Tuần lễ Vàng',
    'Boyal sơ cấp 2 bài 21 nói về Tuần lễ Vàng và ước mơ đi khắp Trung Quốc. Học 28 từ mới, mẫu 只有…才…, V遍, 一方面…另一方面… và làm bài tập chấm điểm.',
    'Tên đầy đủ của bài: 黄金周：痛痛快快玩儿一周 (Tuần lễ Vàng, một tuần vui chơi thoả thích). Ngữ pháp chính: 只有……才……, V遍, 一方面……另一方面…… và cách lặp lượng từ 一个一个地.'),
  22: lesson(22, '一个电话', 'Một cuộc điện thoại',
    'Boyal sơ cấp 2 bài 22 là câu chuyện cảm động về người mẹ, cậu con trai và một cuộc điện thoại. Học 32 từ mới, mẫu 越…越…, 连…也…, V上 và luyện nghe.',
    'Ngữ pháp chính: 一天比一天, 越……越……, 连……也/都…… và bổ ngữ V上.'),
  23: lesson(23, '笑话', 'Chuyện cười',
    'Boyal sơ cấp 2 bài 23 gồm hai chuyện cười: bạn học họ Phạm và vị giáo sư dầm mưa về báo vợ. Học 35 từ mới, mẫu 不管…都…, 非…不可, 既…也… có bài tập.',
    'Ngữ pháp chính: 既……也……, V起来, 不管……都……, 非……不可 và 再……的话.'),
  24: lesson(24, '人生', 'Đời người',
    'Boyal sơ cấp 2 bài 24 kể về nhà triết học do dự mười năm nên lỡ mất người mình yêu. Học 28 từ mới, câu chữ 被, V倒, V出来, 临…前 và làm bài tập chấm điểm.',
    'Ngữ pháp chính: V倒, V出来, câu bị động với 被 và 临……前/时.'),
  25: lesson(25, '点心小姐', 'Cô gái bán điểm tâm',
    'Boyal sơ cấp 2 bài 25 kể về cô sinh viên bán điểm tâm được các em học sinh quý mến. Học 28 từ mới, ôn ngữ pháp bài 21 đến 24, luyện nghe và làm bài kiểm tra.',
    'Bài cuối của sách: ôn câu điều kiện, bổ ngữ sau động từ, các mẫu so sánh tăng dần, 被 và 临.')
};
