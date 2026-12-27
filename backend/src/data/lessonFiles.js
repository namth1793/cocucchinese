/**
 * File bài học HTML nạp sẵn vào web (services/lessonFiles.js), mỗi mục chạy 1 lần.
 * File nặng ~10 MB nên không nằm trong kho code: `url` trỏ tới một commit cố định, tải về lúc khởi động
 * và chỉ nhận khi đúng `sha256` (tính trên file đã giải nén). `hide`: id các file cũ của bài cần ẩn.
 * `replace`: thay file của trang có sẵn, chỉ khi trang còn đúng `version` đó.
 * `lesson`: thông tin để tạo bài học khi bài chưa có.
 */
const BOYA = require('./boyaLessons');
const BOYA_SHA = {
  20: '7a517275ccc9d8107c52267ac968dbd9eda737e0d1fc041aaf8054aec72555d5',
  21: '4e6c05015633088741e1f249fecadea23d18ba70316a09499810ff3d7bcd54ad',
  22: '3ff69eb792be75def17bad14c3a69a405757503240f10ab6affe1d797c621aaf',
  23: 'b554d8b4661cbd859027686757c2e367fcbdb8e35a638eed0c700e96d35ec9f9',
  24: '2dc8c641f2b70cb694115979b40f3ada6ce09d2fe7ed8f5e0f63dbc40dcc7dcf',
  25: 'd898a934edff1f07bc9925f0ec5ff43005b14a4577be2aa327fd7a5201a65b1f'
};
const boya = (n) => ({
  key: `boya2-bai${n}-v1`, lessonId: BOYA[n].id, lesson: BOYA[n], title: BOYA[n].title,
  fileName: `Boya2_Bai_${n}_Bai_hoc_tuong_tac.html`,
  url: `https://raw.githubusercontent.com/namth1793/cocucchinese/f7238b8860f6a2bd0c676eaa8e0509fb200336bb/lesson-files/boya2-bai${n}.html.gz`,
  sha256: BOYA_SHA[n], hide: []
});

module.exports = [
  {
    key: 'yct1-bai03-video-v1',
    lessonId: 'e0ec6ae6-f9c8-44f7-9398-3e236b21a4e8',
    title: 'YCT 1 - Bài 3: 他是谁？',
    fileName: 'YCT1_Bai03_BaiTapTuongTac.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/a1906b4c11bafed7858d524c3620a859620e8534/lesson-files/yct1-bai03.html.gz',
    sha256: '27ff2e73e2877baa0cf5fe58cf1dfc445a4d41fbd000ca0a7d5885d69cd69038',
    hide: ['58f18032-80ff-49b1-b6ba-8887526072e9']
  },
  ...[20, 21, 22, 23, 24, 25].map(boya),
  {
    key: 'chu-de-mau-sac-v1',
    lessonId: 'cd000000-0000-4000-8000-000000000014',
    lesson: {
      id: 'cd000000-0000-4000-8000-000000000014', levelId: '4f5d3cd7-2655-42d4-8c25-aa316c8a5f8c', order: 14,
      title: 'Học tiếng trung chủ đề màu sắc',
      description: 'Học tiếng Trung chủ đề màu sắc: 12 tên màu có tiếng đọc, cách hỏi bạn thích màu gì, nói đồ vật màu gì, chơi pha màu và làm bài kiểm tra chấm điểm.',
      content: 'Học tiếng Trung chủ đề màu sắc giúp bạn gọi tên 12 màu, hỏi và trả lời "bạn thích màu gì" và tả đồ vật theo màu.\n\nTrong bài có:\n• Tên các màu và câu mẫu có tiếng đọc, thẻ ghi nhớ\n• Quy tắc nói màu đậm, màu nhạt, pha màu\n• Luyện đọc bằng micro, 20 câu luyện tập và trò chơi\n• Bài kiểm tra nghe chọn chữ Hán và đánh máy pinyin'
    },
    title: 'Học tiếng Trung chủ đề màu sắc',
    fileName: 'ChuDe_MauSac_BaiHocTuongTac.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/495505b725f439fcbf0a97fa238794b41d4b9468/lesson-files/chu-de-mau-sac.html.gz',
    sha256: '9209c7ee809d66741c41a368495d0a710d1d81b1cdc14e0129d4f877eadce0e7',
    hide: []
  },
  {
    key: 'chu-de-thoi-tiet-hoi-thoai-v1',
    lessonId: '4249514b-0479-456c-bf47-7e5cefd02a25',
    replace: { id: '592c1506-7186-4fbe-8865-e13abbb4c513', version: 1 },
    fileName: 'HSK360 Thoi tiet (2 hoi thoai).html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/3c9be3db2786b85be01b0c4ca87d664c4d57775b/lesson-files/chu-de-thoi-tiet-v2.html.gz',
    sha256: '2c271bc10a7f8a4c221aade4b891ade2237b1d2b90b6dde2537784de6116ba66',
    hide: []
  },
  {
    key: 'chu-de-thoi-tiet-pinyin-video-v1',
    lessonId: '4249514b-0479-456c-bf47-7e5cefd02a25',
    replace: { id: '592c1506-7186-4fbe-8865-e13abbb4c513', version: 2 },
    fileName: 'HSK360 Thoi tiet (video co pinyin).html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/3c66ec39fed0d17e60d8b2564014b36e441b67a7/lesson-files/chu-de-thoi-tiet-v3.html.gz',
    sha256: '917e27a4b259ccad79e972ac2367f0a0f05811395e9a5e84361890daa9f5a633',
    hide: []
  },
  {
    key: 'chu-de-thoi-tiet-video-hoi-thoai-v1',
    lessonId: '4249514b-0479-456c-bf47-7e5cefd02a25',
    replace: { id: '592c1506-7186-4fbe-8865-e13abbb4c513', version: 3 },
    fileName: 'HSK360 Thoi tiet (6 video).html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/4286ba8c18f23a676e408dd316325ae437404679/lesson-files/chu-de-thoi-tiet-v4.html.gz',
    sha256: '95a1f73ef6928086a125e351ceea0499dc1a53aa6c125bf356f67492d0a856c3',
    hide: []
  }
];
