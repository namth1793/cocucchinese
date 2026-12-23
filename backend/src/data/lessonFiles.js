/**
 * File bài học HTML nạp sẵn vào web (services/lessonFiles.js), mỗi mục chạy 1 lần.
 * File nặng ~10 MB nên không nằm trong kho code: `url` trỏ tới một commit cố định, tải về lúc khởi động
 * và chỉ nhận khi đúng `sha256` (tính trên file đã giải nén). `hide`: id các file cũ của bài cần ẩn.
 */
module.exports = [
  {
    key: 'yct1-bai03-video-v1',
    lessonId: 'e0ec6ae6-f9c8-44f7-9398-3e236b21a4e8',
    title: 'YCT 1 - Bài 3: 他是谁？',
    fileName: 'YCT1_Bai03_BaiTapTuongTac.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/a1906b4c11bafed7858d524c3620a859620e8534/lesson-files/yct1-bai03.html.gz',
    sha256: '27ff2e73e2877baa0cf5fe58cf1dfc445a4d41fbd000ca0a7d5885d69cd69038',
    hide: ['58f18032-80ff-49b1-b6ba-8887526072e9']
  }
];
