// Chèn thêm đoạn vào bài viết ĐÃ đăng (file trong data/dailyPosts chỉ được đọc một lần lúc nạp, sửa ở đó
// không đổi bài đang ở trên web). Mỗi mục chạy một lần: đoạn `add` đứng ngay trước `before`.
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
  }
];
