// Chèn thêm đoạn vào bài viết ĐÃ đăng (file trong data/dailyPosts chỉ được đọc một lần lúc nạp, sửa ở đó
// không đổi bài đang ở trên web). Mỗi mục chạy một lần: đoạn `add` đứng ngay trước `before`.
// Có `replace` thì thay hẳn đoạn `before` bằng đoạn đó (dùng khi sửa thông tin sai).
// Bài đã có sẵn đoạn đó, hoặc quản trị đã sửa mất chỗ `before`, thì giữ nguyên bài.
const DE = 'phan-biet-de-trong-tieng-trung';

module.exports = [
  {
    key: 'post-edit-de-ngu-phap-dau-bai', slug: DE,
    before: '<h2>Cách dùng 的: sau nó là danh từ</h2>',
    add: '<p>Muốn vừa học vừa làm bài chấm điểm ngay, bạn mở <a href="/lessons/3fc05412-5620-459a-b123-210df45ab57f">bài ngữ pháp HSK 2 về 的 地 得</a> của HSK 360.</p>\n\n'
  },
  {
    key: 'post-edit-de-ngu-phap-sau-dap-an', slug: DE,
    before: '<h2>Câu hỏi hay gặp</h2>',
    add: '<p>Làm đúng hết rồi thì sang <a href="/lessons/3fc05412-5620-459a-b123-210df45ab57f">bài tập tương tác 的 地 得</a>: 8 dạng luyện tập và 15 câu dịch Việt - Trung. Các điểm ngữ pháp khác nằm trong thư mục <a href="/ngu-phap/hsk-2">ngữ pháp HSK 2</a>.</p>\n\n'
  },
  {
    key: 'post-edit-cau-truc-hsk-3-phan-viet', slug: 'cau-truc-de-thi-hsk-3-0',
    before: '<li><strong>HSK 3:</strong> 10 câu, thêm dạng dùng từ cho sẵn để ghép thành câu.</li>',
    replace: '<li><strong>HSK 3:</strong> 10 câu, gồm 5 câu nhìn pinyin viết chữ Hán và 5 câu nhìn tranh, dùng từ cho sẵn để đặt câu. Xem <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo đề mới</a>.</li>'
  },
  {
    key: 'post-edit-hsk-1-bai-3-link-bai-4', slug: 'hsk-1-bai-3',
    before: '<a href="/lessons/30079c81-730a-48ca-8f0c-6a0321023bd6">bài 4: <span lang="zh">我有两个孩子</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-4">bài 4: <span lang="zh">我有两个孩子</span></a>'
  },
  {
    key: 'post-edit-giao-trinh-hsk-4-bai-11-20', slug: 'giao-trinh-hsk-4',
    before: '<h2>Khác gì giáo trình chuẩn HSK 4 cũ?</h2>',
    add: `<p>Học thử từng bài của tập 2, có từ vựng, ngữ pháp và bài tập kèm đáp án: ${require('./hsk4Lessons').lessons.map((l) => `<a href="/bai-viet/hsk-4-bai-${l.n}">bài ${l.n}</a>`).join(', ')}.</p>\n\n`
  },
  {
    key: 'post-edit-giao-trinh-hsk-4-khoa-hoc', slug: 'giao-trinh-hsk-4',
    before: 'hiện đi theo 20 bài của sách cũ, mỗi bài ghép thêm từ, ngữ pháp và bài khoá của phần 3.0.',
    replace: 'đặt tên bài theo sách 3.0. Mỗi bài có bài khoá, từ mới của phần 3.0 và cả phần bài cùng số trong sách cũ.'
  },
  {
    key: 'post-edit-cau-truc-link-bo-de', slug: 'cau-truc-de-thi-hsk-3-0',
    before: '<h2>Làm quen với đề trước ngày thi</h2>',
    add: '<p>Làm thử đề đúng cấu trúc này: <a href="/bai-viet/de-thi-hsk-3-0">tổng hợp đề thi HSK 3.0</a>, <a href="/bai-viet/de-thi-hsk-3">10 đề HSK 3</a>, <a href="/bai-viet/de-thi-hsk-4">10 đề HSK 4</a>, có file nghe và đáp án.</p>\n\n'
  },
  {
    key: 'post-edit-meo-hsk-3-link-bo-de', slug: 'meo-thi-hsk-3',
    before: '<h2>Ôn tiếp ở đâu?</h2>',
    add: '<p>Áp dụng ngay các mẹo trên vào <a href="/bai-viet/de-thi-hsk-3">10 đề thi HSK 3 có đáp án</a>, làm trên web, tính giờ từng phần.</p>\n\n'
  },
  {
    key: 'post-edit-nghe-hsk-3-link-bo-de', slug: 'luyen-nghe-hsk-3',
    before: '<h2>Làm tiếp</h2>',
    add: '<p>Muốn nghe trọn 30 câu như khi thi, bạn mở <a href="/bai-viet/de-thi-hsk-3">bộ đề thi HSK 3 mới có file nghe</a>.</p>\n\n'
  },
  {
    key: 'post-edit-hsk-1-bai-5-link-bai-6', slug: 'hsk-1-bai-5',
    before: '<a href="/lessons/0a60856a-54d6-4815-bf11-c4852b95b464">bài 6: <span lang="zh">你的手机号是多少</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-6">bài 6: <span lang="zh">你的手机号是多少</span></a>'
  },
  {
    key: 'post-edit-meo-hsk-3-link-phan-viet', slug: 'meo-thi-hsk-3',
    before: '<h2>Ôn tiếp ở đâu?</h2>',
    add: '<p>Phần viết hay bị bỏ quên nhất: xem <a href="/bai-viet/viet-hsk-3">cách nhìn tranh đặt câu</a> và <a href="/bai-viet/sap-xep-cau-hsk-3">quy tắc trật tự từ kèm 20 câu luyện</a>.</p>\n\n'
  },
  {
    key: 'post-edit-de-14-dang-luyen-tap', slug: DE,
    before: '8 dạng luyện tập và 15 câu dịch',
    replace: '14 dạng luyện tập và 15 câu dịch'
  },
  {
    key: 'post-edit-de-4-phan-luyen-tap', slug: DE,
    before: '14 dạng luyện tập và 15 câu dịch',
    replace: '4 phần luyện tập và 20 câu dịch'
  },
  {
    key: 'post-edit-hsk-1-bai-7-link-bai-8', slug: 'hsk-1-bai-7',
    before: '<a href="/lessons/cfcac47d-1cd3-4159-b9d3-8f20a47d9478">bài 8: <span lang="zh">我爸爸也在医院工作</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-8">bài 8: <span lang="zh">我爸爸也在医院工作</span></a>'
  },
  {
    key: 'post-edit-viet-hsk-3-link-viet-chu', slug: 'viet-hsk-3',
    before: '<h2>4 bước nhìn tranh đặt câu</h2>',
    add: '<p>Dạng nhìn pinyin có bài riêng: <a href="/bai-viet/luyen-viet-chu-han-hsk-3">luyện viết chữ Hán HSK 3, 20 câu có đáp án</a>.</p>\n\n'
  },
  {
    key: 'post-edit-doc-hieu-hsk-3-link-bai-doc', slug: 'doc-hieu-hsk-3',
    before: '<h2>Câu hỏi hay gặp</h2>',
    add: '<p>Luyện thêm dạng đoạn văn với <a href="/bai-viet/bai-doc-hsk-3">5 bài đọc HSK 3 có câu hỏi, pinyin và bản dịch</a>.</p>\n\n'
  },
  {
    key: 'post-edit-hsk-1-bai-9-link-bai-10', slug: 'hsk-1-bai-9',
    before: '<a href="/lessons/48847b21-0080-4aff-8d5d-caf42976d575">bài 10: <span lang="zh">这儿的苹果真便宜</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-10">bài 10: <span lang="zh">这儿的苹果真便宜</span></a>'
  },
  {
    key: 'post-edit-thi-noi-hsk-3-link-de-noi', slug: 'thi-noi-hsk-3',
    before: '<h2>Lịch luyện 2 tuần trước ngày thi</h2>',
    add: '<p>Luyện thêm với <a href="/bai-viet/de-thi-noi-hsk-3">10 câu hỏi thi nói HSK 3 có gợi ý và bài mẫu</a>. Đang ôn sách cũ thì xem <a href="/bai-viet/hskk-so-cap-va-thi-noi-hsk-3">HSKK sơ cấp khác gì bài mới</a>.</p>\n\n'
  },
  {
    key: 'post-edit-hsk-1-bai-11-link-bai-12', slug: 'hsk-1-bai-11',
    before: '<a href="/lessons/c8d531b3-a9cc-4539-99f3-7f3d7f164ae7">bài 12: <span lang="zh">昨天下雪了</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-12">bài 12: <span lang="zh">昨天下雪了</span></a>'
  },
  {
    key: 'post-edit-sap-xep-cau-hsk-3-link-ngu-phap', slug: 'sap-xep-cau-hsk-3',
    before: '<h2>Câu hỏi hay gặp</h2>',
    add: '<p>Hay sai chỗ <span lang="zh">把</span>? Xem <a href="/bai-viet/cau-chu-ba-trong-tieng-trung">công thức câu chữ <span lang="zh">把</span></a> và bài <a href="/bai-viet/ngu-phap-hsk-3">ngữ pháp HSK 3 tổng hợp</a>.</p>\n\n'
  },
  {
    key: 'post-edit-hsk-1-bai-13-link-bai-14', slug: 'hsk-1-bai-13',
    before: '<a href="/lessons/ccaf15ea-4ebd-4848-8c82-9728dbffc8ae">bài 14: <span lang="zh">我看了一个电影</span></a>',
    replace: '<a href="/bai-viet/hsk-1-bai-14">bài 14: <span lang="zh">我看了一个电影</span></a>'
  },
  {
    key: 'post-edit-cau-chu-ba-link-cau-chu-bei', slug: 'cau-chu-ba-trong-tieng-trung',
    before: '<h2>Câu hỏi hay gặp</h2>',
    add: '<p>Học luôn câu ngược lại: <a href="/bai-viet/cau-chu-bei-trong-tieng-trung">câu chữ <span lang="zh">被</span>, cách dùng và 12 câu bài tập</a>.</p>\n\n'
  },
  {
    key: 'post-edit-meo-hsk-3-link-on-1-thang', slug: 'meo-thi-hsk-3',
    before: '<h2>Ôn tiếp ở đâu?</h2>',
    add: '<p>Sắp thi rồi? Theo <a href="/bai-viet/on-thi-hsk-3-trong-1-thang">lịch ôn thi HSK 3 trong 1 tháng</a> và rà lại <a href="/bai-viet/tu-vung-hsk-3-theo-chu-de">500 từ vựng HSK 3 theo chủ đề</a>.</p>\n\n'
  },
  {
    key: 'post-edit-hsk-1-bai-15-link-hsk-2-bai-1', slug: 'hsk-1-bai-15',
    before: '<h3>Học tiếp gì sau quyển 1?</h3>',
    add: '<h3>Bài đầu của HSK 2 học gì?</h3>\n<p>Đón khách, mời và nhờ giúp: xem <a href="/bai-viet/hsk-2-bai-1">HSK 2 bài 1: <span lang="zh">她请我们吃了北京烤鸭</span></a>.</p>\n'
  },
  {
    key: 'post-edit-de-thi-hsk-4-link-meo', slug: 'de-thi-hsk-4',
    before: '<h2>Câu hỏi hay gặp về đề thi HSK 4</h2>',
    add: '<p>Trước khi làm đề, đọc <a href="/bai-viet/meo-thi-hsk-4">mẹo thi HSK 4 theo từng phần</a> và <a href="/bai-viet/luyen-nghe-hsk-4">cách luyện nghe HSK 4</a>.</p>\n\n'
  },
  ...require('./boyaBookEdits')
];
