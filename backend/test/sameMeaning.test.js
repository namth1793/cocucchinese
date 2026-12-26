/* Chạy: npm test (trong thư mục backend). Mỗi dòng: [đáp án mẫu, câu học sinh gõ, câu tiếng Việt của đề].
 * Học sinh báo câu nào chấm sai thì thêm vào đây trước, rồi sửa WORDS / canon trong sameMeaning.client.js. */
const test = require('node:test');
const assert = require('node:assert');
const { same } = require('../src/utils/sameMeaning.client.js');

const RIGHT = [
  ['今天我八点去学校。', '我今天8点去学校', 'Hôm nay tôi 8 giờ đi học ở trường.'],
  ['我明天去北京。', '明天我去北京', 'Ngày mai tôi đi Bắc Kinh'],
  ['最高气温有三十八度。', '最高气温有38度', 'Nhiệt độ cao nhất lên tới 38 độ.'],
  ['我妈妈去医院了。', '我的妈妈去了医院', 'Mẹ tôi đã đi bệnh viện.'],
  ['我妈妈去医院了。', '我的母亲已经去医院了', 'Mẹ tôi đã đi bệnh viện.'],
  ['你有时间吗？', '你有没有时间', 'Bạn có thời gian không?'],
  ['你是学生吗？', '你是不是学生？', 'Bạn là học sinh phải không?'],
  ['我想买两本书。', '我要买2本书', 'Tôi muốn mua hai quyển sách.'],
  ['现在八点半。', '现在是8:30', 'Bây giờ là tám giờ rưỡi'],
  ['今天星期日。', '今天是星期天', 'Hôm nay chủ nhật'],
  ['她很漂亮。', '她非常好看', 'Cô ấy rất đẹp'],
  ['你会说汉语吗？', '您会不会讲中文？', 'Bạn biết nói tiếng Trung không?'],
  ['请等一下。', '请等等', 'Xin đợi một lát'],
  ['太贵了！', '真贵啊', 'Đắt quá!'],
  ['爸爸坐出租车去机场。', '父亲打车去飞机场', 'Bố bắt taxi đi sân bay'],
  ['我在看电视呢。', '我正在看电视', 'Tôi đang xem tivi'],
  ['他说汉语说得很好。', '他汉语说得非常好', 'Anh ấy nói tiếng Trung rất giỏi'],
  ['我想买这条白色的裤子。', '我要买这条白裤子', 'Con muốn mua chiếc quần màu trắng này.'],
  ['星期六七点见。', '星期六7点见', 'Thứ bảy 7 giờ gặp'],
  ['一百二十块', '120元', '120 tệ'],
  ['中午我睡一个小时。', '我中午睡1个小时', 'Buổi trưa tôi ngủ một tiếng.'],
  ['苹果多少钱一斤？', '苹果一斤多少钱', 'Táo bao nhiêu tiền một cân?'],
];

const WRONG = [
  ['我明天去北京。', '我去北京明天', 'Ngày mai tôi đi Bắc Kinh'],
  ['我想买两本书。', '我想买二本书', 'Tôi muốn mua hai quyển sách.'],
  ['你是学生吗？', '你是不是学生吗', 'Bạn là học sinh phải không?'],
  ['她很漂亮。', '他很漂亮', 'Cô ấy rất đẹp'],
  ['我吃了一个冰淇淋。', '我吃一个冰淇淋了', 'Tôi đã ăn một cây kem.'],
  ['我妈妈去医院了。', '我妈妈去医院', 'Mẹ tôi đã đi bệnh viện.'],
  ['他说汉语说得很好。', '他说得汉语很好', 'Anh ấy nói tiếng Trung rất giỏi'],
  ['我有三个苹果', '我有4个苹果', 'Tôi có 3 quả táo'],
  ['我不想去。', '我想不去', 'Tôi không muốn đi'],
  ['我们六点吃饭。', '我们吃饭六点', 'Sáu giờ chúng tôi ăn cơm.'],
  ['我很高兴', '我高兴很', 'Tôi rất vui'],
  ['现在呢？', '现在', 'Bây giờ thì sao?'],
  ['我喜欢看书', '我喜欢书看', 'Tôi thích đọc sách'],
  ['你去吗', '你去', 'Bạn đi không?'],
];

test('câu khác đáp án mẫu nhưng đúng', () => {
  for (const [ref, got, vi] of RIGHT) assert.equal(same(ref, got, vi), true, `${ref} <- ${got}`);
});
test('câu sai vẫn sai', () => {
  for (const [ref, got, vi] of WRONG) assert.equal(same(ref, got, vi), false, `${ref} <- ${got}`);
});
test('câu nghe chép: chỉ bỏ qua dấu câu và cách viết số', () => {
  assert.equal(same('他八点去。', '她8点去'), true);
  assert.equal(same('我很高兴。', '我非常高兴'), false);
});
test('đề kiểm tra HSK 2: cách dịch khác của học sinh', () => {
  const YES = [
    ['工作太多了下班的时候没做完', '事情太多了，到下班时间还没做完。', 'Việc nhiều quá, đến giờ tan làm vẫn chưa làm xong.'],
    ['是的我们都是第一次来', '是的，我们两个人都是第一次来。', 'Vâng, cả hai chúng tôi đều là lần đầu đến.'],
    ['北京大学很大有四万多名学生', '北京大学非常大，有4万多个学生', 'Đại học Bắc Kinh rất lớn, có hơn bốn vạn sinh viên.'],
    ['没来过这是新开的', '从来没来过，这里刚开业', 'Chưa đến bao giờ, chỗ này mới khai trương.'],
    ['要走多长时间', '走路要多久？', 'Đi bộ mất bao lâu?'],
    ['很漂亮多少钱一个', '真好看，一本多少钱？', 'Rất đẹp, bao nhiêu tiền một quyển vậy?'],
    ['那我明天上午就去买', '那明天早上我去买', 'Thế sáng mai em đi mua.'],
    ['怎么点这么多菜', '你为什么点了这么多菜？', 'Sao anh gọi nhiều món thế?']
  ];
  const NO = [
    ['我们都是第一次来', '我们都是来第一次', 'cả hai chúng tôi đều là lần đầu đến.'],
    ['要走多长时间', '多久要走', 'Đi bộ mất bao lâu?'],
    ['那我明天上午就去买', '那我去买明天上午', 'Thế sáng mai em đi mua.'],
    ['我踢得还可以', '我踢还可以', 'Mình đá cũng tạm được.'],
    ['怎么点这么多菜', '点怎么这么多菜', 'Sao anh gọi nhiều món thế?']
  ];
  for (const [ref, got, vi] of YES) assert.equal(same(ref, got, vi), true, `${ref} <- ${got}`);
  for (const [ref, got, vi] of NO) assert.equal(same(ref, got, vi), false, `${ref} <- ${got}`);
});
