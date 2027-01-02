/**
 * File bài học HTML nạp sẵn vào web (services/lessonFiles.js), mỗi mục chạy 1 lần.
 * File nặng ~10 MB nên không nằm trong kho code: `url` trỏ tới một commit cố định, tải về lúc khởi động
 * và chỉ nhận khi đúng `sha256` (tính trên file đã giải nén). `hide`: id các file cũ của bài cần ẩn.
 * `replace`: thay file của trang có sẵn, chỉ khi trang còn đúng `version` đó.
 * `lesson`: thông tin để tạo bài học khi bài chưa có; `makeRoom`: chèn vào giữa, các bài từ số đó trở đi lùi một số.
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
  },
  {
    key: 'bo-logo-thoi-tiet-v1',
    lessonId: '4249514b-0479-456c-bf47-7e5cefd02a25',
    replace: { id: '592c1506-7186-4fbe-8865-e13abbb4c513', version: 4 },
    fileName: 'HSK360 thoi-tiet.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-thoi-tiet.html.gz',
    sha256: '6a4993f58b086f9943b3d8a3b9956cb08f2031c180ca3c160483ef5ca310d025',
    hide: []
  },
  {
    key: 'bo-logo-yct2-bai-2-v1',
    lessonId: '0892df60-1cd1-48b0-adef-7477c88e0c2f',
    replace: { id: 'e6bfd615-78cf-49b8-8f4d-e14c1f148b6d', version: 1 },
    fileName: 'HSK360 yct2-bai-2.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-yct2-bai-2.html.gz',
    sha256: '224087df01a8c4323ad3c325741dd969d5233e16da20288634300f1c843ae2ca',
    hide: []
  },
  {
    key: 'bo-logo-yct2-bai-5-v1',
    lessonId: '2827a520-34b4-45a5-96d4-14f94cd4b9f7',
    replace: { id: '0cca2f6f-4bf0-4496-aecb-2b470c377194', version: 1 },
    fileName: 'HSK360 yct2-bai-5.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-yct2-bai-5.html.gz',
    sha256: '8a719db66e613184fe6f8ce49b85e8825eec103aedd62e1c283cc38cfd438ae8',
    hide: []
  },
  {
    key: 'bo-logo-gia-dinh-v1',
    lessonId: '4ec9dd27-72f1-4d06-a8c6-a0c267464b83',
    replace: { id: 'b5a571f2-d3a5-44eb-8c30-a50aa5d9e4d3', version: 1 },
    fileName: 'HSK360 gia-dinh.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-gia-dinh.html.gz',
    sha256: '9f61e72c40a3bcb52355dbbd34e57ad505f4d3623928955a7ca6042ee6b66840',
    hide: []
  },
  {
    key: 'bo-logo-con-vat-v1',
    lessonId: 'b37b95c9-0d6c-4cb3-85c7-3353c436de5c',
    replace: { id: '828dada5-0542-4098-9e6a-9fc94881f0d3', version: 1 },
    fileName: 'HSK360 con-vat.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-con-vat.html.gz',
    sha256: 'df270ece36c355cf6c36208109860d7c2448d8db646648f33a4009c376dbb1d5',
    hide: []
  },
  {
    key: 'bo-logo-dia-diem-v1',
    lessonId: '0dcf9253-9b0d-48e3-ab15-aab014c43505',
    replace: { id: 'b76dd56b-46c3-4220-95cf-75f1b0d3d438', version: 1 },
    fileName: 'HSK360 dia-diem.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-dia-diem.html.gz',
    sha256: 'f542f32cc8e7218e239bbd65b536b9429a93d901ad895f8c27424e84e01e37d0',
    hide: []
  },
  {
    key: 'bo-logo-yct1-bai-8-v1',
    lessonId: '739fc305-af49-4e11-af53-f2e4f32f6677',
    replace: { id: '8de80dc3-7cef-4b8e-8aaf-22f4e484e256', version: 1 },
    fileName: 'HSK360 yct1-bai-8.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-yct1-bai-8.html.gz',
    sha256: '220639711f954ca1acb6efb7ef8f233645d08daa52eef198f10dd5e30b1bf474',
    hide: []
  },
  {
    key: 'bo-logo-hsk1-bai-7-v1',
    lessonId: '0449e4a5-8a45-46c2-9dd5-652eca79aed9',
    replace: { id: 'bf52066f-49e6-457b-9de5-a2791acb7e40', version: 1 },
    fileName: 'HSK360 hsk1-bai-7.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-hsk1-bai-7.html.gz',
    sha256: 'b2224821caf32a1d63fa1b6130301ecbf0b6b9bee2eaa16aead15f8366c68532',
    hide: []
  },
  {
    key: 'bo-logo-do-vat-gia-dinh-v1',
    lessonId: 'aee162fe-8486-4b15-9333-824e4ee34fdf',
    replace: { id: 'fa1ea99f-e9bc-4d5d-88fd-f1e90e05a52c', version: 1 },
    fileName: 'HSK360 do-vat-gia-dinh.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-do-vat-gia-dinh.html.gz',
    sha256: 'c7c34bf7a1dd314e1f4f0a8e92ad90335cc659c29449f93adb590a4aff12b347',
    hide: []
  },
  {
    key: 'bo-logo-do-an-do-uong-v1',
    lessonId: 'c0384a5d-e200-4887-aa25-68a5f2affea4',
    replace: { id: '014462c8-38f7-4955-965b-e1b4f9125fdb', version: 8 },
    fileName: 'HSK360 do-an-do-uong.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/abd027572617066f6719cd7898ad41d0f378d57f/lesson-files/bo-logo-do-an-do-uong.html.gz',
    sha256: 'fea725b863554810151c43662e4de0fd2724418af0a5a1f6daa4ee1931560264',
    hide: []
  },
  {
    key: 'ten-hsk360-do-an-do-uong-v1',
    lessonId: 'c0384a5d-e200-4887-aa25-68a5f2affea4',
    replace: { id: '014462c8-38f7-4955-965b-e1b4f9125fdb', version: 9 },
    fileName: 'HSK360 do-an-do-uong.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-do-an-do-uong.html.gz',
    sha256: '05e7731ecb58b2f71ffe52633fa8cd61ff9d015bc929136ce924b487cd2527a4',
    hide: []
  },
  {
    key: 'ten-hsk360-rua-va-tho-v1',
    lessonId: '2aeea559-1b7c-492f-a0f5-ff8b9189dabf',
    replace: { id: 'fa582400-7ee1-42dd-b392-d236de1ede4b', version: 1 },
    fileName: 'HSK360 rua-va-tho.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-rua-va-tho.html.gz',
    sha256: 'feb66fd4238a439c14eefb8cb42583735a306a67d370d199c84d8daeb576584a',
    hide: []
  },
  {
    key: 'ten-hsk360-mot-ngay-cua-toi-v1',
    lessonId: 'f4315123-d61b-470d-bf23-f310bd4868c2',
    replace: { id: '4458ae81-63bb-45b7-8060-0f33eba544b3', version: 1 },
    fileName: 'HSK360 mot-ngay-cua-toi.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-mot-ngay-cua-toi.html.gz',
    sha256: '83eea2b3eb0cca23ec4f180955f52c0a787716c868dde9f9e6c76c116072aa94',
    hide: []
  },
  {
    key: 'ten-hsk360-giao-tiep-bai-1-v1',
    lessonId: 'f02d9e66-1cf1-4f22-8638-886e24ff5381',
    replace: { id: '4c6d67d2-4f09-4600-b14b-838aac011e90', version: 1 },
    fileName: 'HSK360 giao-tiep-bai-1.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-giao-tiep-bai-1.html.gz',
    sha256: 'cd35b92b40ce5953d7a23a570c95658c00b84fefb3530991b43493c9a995b347',
    hide: []
  },
  {
    key: 'ten-hsk360-cong-viec-bai-1-v1',
    lessonId: 'b6d77dfe-e222-4b42-8f42-d3b33edd2ce9',
    replace: { id: '0c515043-6df3-49d3-84b4-ade156bb22ce', version: 1 },
    fileName: 'HSK360 cong-viec-bai-1.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-cong-viec-bai-1.html.gz',
    sha256: '8db035cd0d0df4df36d88ee1072a1cd2b2ed34921f3d6f9081cfc9357ff2c135',
    hide: []
  },
  {
    key: 'ten-hsk360-kham-benh-v1',
    lessonId: 'c2eaa5e1-3d2f-4aae-8f30-7440d00172ed',
    replace: { id: 'b3191fa0-4bf9-4ab3-b493-6a2071bf7c2c', version: 3 },
    fileName: 'HSK360 kham-benh.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-kham-benh.html.gz',
    sha256: 'a50cc11e69cecf9b0754dffff31eac9b4e9f1c2cc797fc2bd3bf472222d17e5b',
    hide: []
  },
  {
    key: 'ten-hsk360-nghe-nghiep-hsk1-v1',
    lessonId: 'a4ca3299-4af4-41f9-99f5-6b84de5f7332',
    replace: { id: '33d54ec8-8208-486d-9a88-caf60c336648', version: 1 },
    fileName: 'HSK360 nghe-nghiep-hsk1.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-nghe-nghiep-hsk1.html.gz',
    sha256: '841862be35c4e55f0cb691126f3741ea3ca6495e3a547a5846257d40803434f4',
    hide: []
  },
  {
    key: 'ten-hsk360-nghe-nghiep-kid-v1',
    lessonId: '90313627-ecd3-4054-b71a-a06adcc571a0',
    replace: { id: '167908cc-75ba-4aed-840f-27758e386e9f', version: 1 },
    fileName: 'HSK360 nghe-nghiep-kid.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-nghe-nghiep-kid.html.gz',
    sha256: '6435d87aebe4468234ffc0cbbcb90cad4f8d2dfbf184e2b725dfd4936e3b4f06',
    hide: []
  },
  {
    key: 'ten-hsk360-hsk1-bai-7-v1',
    lessonId: '0449e4a5-8a45-46c2-9dd5-652eca79aed9',
    replace: { id: 'bf52066f-49e6-457b-9de5-a2791acb7e40', version: 2 },
    fileName: 'HSK360 hsk1-bai-7.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/903610eac74ef87ed09776f8a9e1a744f1d1b0ec/lesson-files/ten-hsk360-hsk1-bai-7.html.gz',
    sha256: '394f884827433dcdd3d17035de327e7e70f2f63112d51c703e69ea00ad43a311',
    hide: []
  },
  {
    key: 'ngu-phap-de-trinh-bay-moi-v1',
    lessonId: '3fc05412-5620-459a-b123-210df45ab57f',
    replace: { id: '65266e1b-535c-47ed-b493-9fb567006400', version: 1 },
    fileName: 'HSK360 Ngữ pháp phân biệt 的 地 得.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/ea3fb0f572b6a6b2b255b161ce1ae235b7c06794/lesson-files/ngu-phap-de.html.gz',
    sha256: '1935a983832eaa86133377e3b0206a856f2088bb12bdeee2c695a26f78561bbb',
    hide: []
  },
  {
    key: 'ngu-phap-de-bai-khoa-25-v1',
    lessonId: '3fc05412-5620-459a-b123-210df45ab57f',
    replace: { id: '65266e1b-535c-47ed-b493-9fb567006400', version: 2 },
    fileName: 'HSK360 Ngữ pháp phân biệt 的 地 得.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/fbfc3ba47b4433aebf79649d3ba6b6ad6839ebc2/lesson-files/ngu-phap-de-bai25.html.gz',
    sha256: '93db79d605387d5c0acc83c8d4b7c1f840edaabd547ada42787d0d84698b20e2',
    hide: []
  },
  {
    key: 'ngu-phap-de-4-phan-luyen-tap-v1',
    lessonId: '3fc05412-5620-459a-b123-210df45ab57f',
    replace: { id: '65266e1b-535c-47ed-b493-9fb567006400', version: 3 },
    fileName: 'HSK360 Ngữ pháp phân biệt 的 地 得.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/149bac119b659229b23b630b2195502d8a9fc124/lesson-files/ngu-phap-de-4-phan.html.gz',
    sha256: '2f478ef7a137b152b0499608d4eb234db09f72d44005c337b646156e33304543',
    hide: []
  },
  {
    key: 'ngu-phap-de-5-phan-luyen-tap-v1',
    lessonId: '3fc05412-5620-459a-b123-210df45ab57f',
    replace: { id: '65266e1b-535c-47ed-b493-9fb567006400', version: 4 },
    fileName: 'HSK360 Ngữ pháp phân biệt 的 地 得.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/1e87cf3f68beec83001b2bf6a8ac9a2e20c7621a/lesson-files/ngu-phap-de-5-phan.html.gz',
    sha256: '4c801fd4ca50c71e0b709c91f99cdbc4419bc2c6948588aafce10984a644bafe',
    hide: []
  },
  {
    key: 'ngu-phap-bo-ngu-xu-huong-thay-the-v1',
    lessonId: 'c115485d-5067-491e-82d1-f3c074e62200',
    replace: { id: '44f9047b-9df1-4255-b3f7-4c7b1be413a3', version: 1 },
    fileName: 'HSK360 Bổ ngữ xu hướng.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/aa724b6f4b2304b123dac5188697ee3a17385d94/lesson-files/bo-ngu-xu-huong.html.gz',
    sha256: '5931a6dfa21de7583a4f96db3054604504686078d898d38cb4199ec59ae9d879',
    hide: []
  },
  {
    key: 'ngu-phap-luong-tu-thay-the-v1',
    lessonId: '6f9e52c6-b895-4fcc-b83f-59e2fca28bfa',
    replace: { id: 'fa048049-367a-44e6-891b-81ec7805bab8', version: 1 },
    fileName: 'HSK360 Lượng từ.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/aa724b6f4b2304b123dac5188697ee3a17385d94/lesson-files/luong-tu.html.gz',
    sha256: '4ed7c3df51d1d7fb375ce6ef80d55281ed90912516d675fac519d897dd476650',
    hide: []
  },
  {
    key: 'ngu-phap-zhe-thay-the-v1',
    lessonId: 'cf09bc54-3322-4815-a3ba-75af10a1f201',
    replace: { id: '955522bd-69ab-42ed-92e8-584af52b6df2', version: 1 },
    fileName: 'HSK360 Ngữ pháp 着.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/0c9274b49301b6a68a2106d02c9e26e083c94956/lesson-files/ngu-phap-zhe.html.gz',
    sha256: '354c337517fec49017f5d93c781d8f71d417306b583eab184e392bffa17afbdc',
    hide: []
  },
  {
    key: 'ngu-phap-so-sanh-bi-thay-the-v1',
    lessonId: '0f5e42bd-79f8-4c09-a6d3-9dae4e63e01e',
    replace: { id: '908a4296-a4b2-47ff-9553-300be274cf32', version: 1 },
    fileName: 'HSK360 So sánh 比.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/0c9274b49301b6a68a2106d02c9e26e083c94956/lesson-files/so-sanh-bi.html.gz',
    sha256: '53f06827c55d23d2b56b5e7201ad505b73a949f7c9b92ebe4fd7b65c9a06942d',
    hide: []
  },
  {
    key: 'ngu-phap-dinh-ngu-hsk1-v1',
    lessonId: 'cd000000-0000-4000-8000-000000000016',
    lesson: {
      id: 'cd000000-0000-4000-8000-000000000016', levelId: '9f8f2061-e566-4d36-a0f1-a84cbf5e53ee', order: 6,
      title: 'Định ngữ với chữ 的: của ai, như thế nào',
      description: 'Định ngữ với chữ 的 trong ngữ pháp HSK 1: cách nói 我的书, 很大的苹果, 妈妈做的菜, khi nào bỏ 的, cách hỏi 谁的. Có bài tập tương tác chấm điểm ngay.',
      content: 'Định ngữ là phần bổ nghĩa cho danh từ. Tiếng Việt đặt sau danh từ (sách của tôi), tiếng Trung đặt trước và nối bằng chữ 的: 我的书 (wǒ de shū).\n\nTrong bài có:\n• Của ai, như thế nào, ai làm gì: mỗi công thức 3 ví dụ có tiếng đọc\n• Khi nào bỏ 的: 我妈妈, 新书, 中国菜, 三本书\n• Câu hỏi 谁的, 是不是, 哪个\n• 2 bài khóa, 31 từ mới có nét viết\n• 5 dạng luyện tập, 20 câu dịch Việt - Trung và bài kiểm tra 15 điểm',
      grammar: {
        group: 'Câu cơ bản', formula: 'Định ngữ + 的 + Danh từ', use: 'Nói rõ danh từ là của ai, như thế nào, ai làm ra; định ngữ luôn đứng trước danh từ',
        example: '这是我妈妈做的菜。', meaning: 'Đây là món mẹ tôi nấu.'
      }
    },
    makeRoom: true,
    title: 'Định ngữ với chữ 的',
    fileName: 'HSK360 Định ngữ với chữ 的.html',
    url: 'https://raw.githubusercontent.com/namth1793/cocucchinese/918d5d8d0ccfe19665f0f201101e49ac1bb841a5/lesson-files/ngu-phap-dinh-ngu.html.gz',
    sha256: '1d8d4453a1a3973fe75c85d5aa0dbfe2fbe29fd153acda76b6da3442b27b3659',
    hide: []
  }
];
