/**
 * Nội dung mặc định của các khối bán khoá trên trang chủ (giống DEFAULTS ở backend/src/routes/homepage.js).
 * Dùng khi máy chủ chưa cập nhật (chưa trả các trường này) để trang chủ vẫn hiện đủ khối.
 */
export const HOME_SALES_DEFAULTS = {
  fitFor: {
    title: 'Khoá học dành cho bạn nếu…',
    items: [
      'Bạn mới bắt đầu, chưa biết gì hoặc đã học nhưng bị mất gốc',
      'Bạn cần chứng chỉ HSK / HSKK để du học, xin học bổng hoặc đi làm',
      'Bạn bận rộn, muốn tự học online theo lộ trình rõ ràng trên điện thoại',
      'Bạn muốn có giáo viên đồng hành, được giải đáp khi gặp khó'
    ]
  },
  features: [
    { title: 'Bài học tương tác', desc: 'Mỗi bài là một trang học sinh động: nghe phát âm, xem ví dụ, làm bài ngay trên điện thoại hoặc máy tính.' },
    { title: 'Học thử miễn phí', desc: 'Nhiều khoá mở miễn phí toàn bộ, khoá đang bán cho học thử các bài đầu. Bấm là học, không cần đăng ký hay đăng nhập.' },
    { title: 'Đề thi thử HSK', desc: 'Làm đề thi thử ngay trên web để biết mình đang ở đâu trước kỳ thi thật.' },
    { title: 'Lớp học online', desc: 'Học trực tuyến cùng giáo viên theo lịch khai giảng của trung tâm.' },
    { title: 'Lộ trình theo cấp HSK', desc: 'Mỗi cấp độ là một khoá riêng, các bài nối tiếp nhau từ dễ đến khó, có nút sang bài trước và bài tiếp.' },
    { title: 'Thanh toán VietQR', desc: 'Quét mã chuyển khoản có sẵn số tiền và nội dung, trung tâm xác nhận và mở khoá cho bạn.' }
  ],
  faq: [
    { q: 'Tôi chưa biết gì về tiếng Trung thì nên học khoá nào?', a: 'Bạn nên bắt đầu từ HSK 1. Nếu chưa chắc trình độ của mình, hãy để lại thông tin ở form đăng ký tư vấn, trung tâm sẽ gọi lại để tư vấn lộ trình phù hợp.' },
    { q: 'Tôi có được học thử trước khi đăng ký không?', a: 'Có, và không cần đăng ký hay đăng nhập. Nhiều khoá học miễn phí toàn bộ, khoá đang bán cho học thử các bài đầu. Bạn bấm "Học thử" ở thẻ khoá học là vào học ngay.' },
    { q: 'Đăng ký và thanh toán như thế nào?', a: 'Bạn bấm "Đăng ký" ở khoá muốn học, điền thông tin rồi quét mã VietQR để chuyển khoản. Trung tâm xác nhận xong sẽ mở khoá học cho tài khoản của bạn.' },
    { q: 'Tôi không có email thì có học được không?', a: 'Được. Các bài đang mở miễn phí học được ngay, không cần tài khoản. Muốn có tài khoản để lưu điểm mà không dùng email, bạn nhắn Zalo cho trung tâm để được tạo tài khoản bằng số điện thoại.' },
    { q: 'Tôi học trên điện thoại được không?', a: 'Được. Web chạy trên điện thoại, máy tính bảng và máy tính, bạn chỉ cần đăng nhập là học tiếp được bài đang dở.' },
    { q: 'Học xong có được làm đề thi thử không?', a: 'Có. Trên web có đề thi thử HSK để bạn luyện trước kỳ thi thật và xem lại kết quả.' }
  ]
};
