/**
 * Bản viết lại (27/12/2026) của 3 bài ôn thi vào 10 chuyên, thi THPT và phần giới thiệu ở 3 bộ đề:
 * nguồn đề, trọng tâm cần ôn, cách luyện đề, khoá luyện thi. Nạp bởi rewriteExamPrep trong migrate.js,
 * chỉ thay khi nội dung trên web còn nguyên bản cũ (quản trị đã sửa thì giữ).
 */
const { zh, table, list, post, GIA_SU } = require('./bookPostKit');
const { posts: OLD } = require('./dailyPosts/2026-12-26-3');
const { lessons: OLD_LESSONS, courses: OLD_COURSES } = require('./examLessons');

const VAO10 = '/lessons/96cd2cc7-7c93-46aa-8427-324b03b0b095';
const THPT = '/lessons/4994f018-fd6e-44b7-88be-b88b213b7f5d';
const VIET = '/lessons/f93e09d7-f33a-4a30-98bb-d8c9a30b6adf';
const HSK4 = '/courses/3264f47a-634f-49c6-9f11-639250880bad';
const S = { vao10: 'de-thi-chuyen-tieng-trung-vao-lop-10', thpt: 'de-thi-tieng-trung-thpt', viet: 'viet-doan-van-tieng-trung-thi-chuyen' };
const QD_CNN = 'https://flss.vnu.edu.vn/files/uploads/2023/10/signed.signed.signed.qd_ban_hanh_cau_truc_de_thi_tscnn_2023.pdf';
const MINH_HOA_CNN = 'https://ulis.vnu.edu.vn/deminhhoa-cnn-2025/';
const TIN_CNN_2026 = 'https://hanoimoi.vn/hai-truong-thpt-chuyen-dau-tien-tai-ha-noi-cong-bo-thong-tin-tuyen-sinh-lop-10-740308.html';
const CHUYEN_2027 = 'https://baolaocai.vn/bo-gd-dt-cach-tuyen-lop-10-chuyen-se-giu-nguyen-o-nam-hoc-2027-2028-post918211.html';
const LICH_2027 = 'https://hanoimoi.vn/ky-thi-tot-nghiep-thpt-nam-2027-du-kien-dien-ra-ngay-11-va-12-6-1768442.html';
const MIEN_THI = 'https://tienphong.vn/nhung-truong-hop-du-kien-duoc-mien-thi-ngoai-ngu-tot-nghiep-thpt-post1897867.tpo';

/** Lấy lại một phần (từ thẻ <h2> chứa `heading` tới <h2> kế tiếp) của bài cũ. */
const keep = (slug, heading) => {
  const found = OLD.find((p) => p.slug === slug).content.split(/(?=<h2>)/).find((s) => s.startsWith('<h2>') && s.split('</h2>')[0].includes(heading));
  if (!found) throw new Error(`examPrepV2: không thấy phần "${heading}" trong ${slug}`);
  return found.trim();
};

const ZALO = '<a href="https://zalo.me/0971782882"><strong>Nhắn Zalo 0971 782 882 để được tư vấn</strong></a>';
/** Khối giới thiệu khoá luyện thi, dùng thông tin chủ web cung cấp ngày 27/12/2026. */
const course = ({ heading, intro, forWho }) => `
<h2>${heading}</h2>
<p>${intro}</p>
${table(['Mục', 'Thông tin khoá học'], [
    ['Thời lượng', '30 buổi'],
    ['Nội dung', 'Luyện 20 đề cùng giáo viên'],
    ['Học phí', '200.000đ một buổi, cả khoá 30 buổi là 6.000.000đ'],
    ['Đầu vào', 'Tối thiểu đã học hết HSK 4'],
    ['Hợp với', forWho]
  ])}
<p>${ZALO} về lịch học và kiểm tra xem con đã đủ trình độ vào khoá chưa.</p>
<p>Chưa học hết HSK 4? Bạn học bù trước ở <a href="${HSK4}">khoá HSK 4</a>, hoặc kèm riêng phần còn yếu với ${GIA_SU}.</p>`;

/** Khung tải 2 đề PDF, bảng đáp án và lời mời mở khoá trọn bộ (chủ web chốt 27/12/2026: 2 đề đầu miễn phí, 500.000đ mỗi bộ). */
const PDF = '/de-pdf/';
const answers = (keys) => {
  const cells = [...keys].map((k, i) => `<td>${i + 1}. <strong>${k}</strong></td>`);
  const rows = [];
  for (let i = 0; i < cells.length; i += 5) rows.push(`<tr>${cells.slice(i, i + 5).join('')}</tr>`);
  return `<table><tbody>${rows.join('')}</tbody></table>`;
};
const downloads = (files) => files.map(([name, file]) => `<blockquote><a href="${PDF}${file}.pdf" target="_blank" rel="noopener"><strong>TẢI ${name} (PDF)</strong></a></blockquote>`).join('');
const UNLOCK = `<p><strong>Muốn làm tiếp các đề còn lại?</strong> Nhắn <a href="https://zalo.me/0971782882"><strong>Zalo 0971 782 882</strong></a> để mở khoá tài liệu, 500.000đ cho trọn một bộ đề. Muốn có giáo viên kèm, xem khoá luyện thi ở cuối bài.</p>`;
const PDF_CNN = [['ĐỀ THI VÀO 10 CHUYÊN TRUNG, ĐỀ 1', 'de-thi-chuyen-tieng-trung-vao-lop-10-de-1'], ['ĐỀ THI VÀO 10 CHUYÊN TRUNG, ĐỀ 2', 'de-thi-chuyen-tieng-trung-vao-lop-10-de-2']];
const PDF_THPT = [['ĐỀ THI TIẾNG TRUNG THPT 2026, MÃ 1401', 'de-thi-tieng-trung-thpt-2026-ma-1401'], ['ĐỀ THI TIẾNG TRUNG THPT 2026, MÃ 1426', 'de-thi-tieng-trung-thpt-2026-ma-1426']];

const vao10 = `
<p>Bạn đang tìm <strong>đề thi chuyên tiếng Trung vào lớp 10</strong> và chưa biết ôn từ đâu? Bài này gom ba việc cần làm: lấy đề ở đâu, ôn trọng tâm nào, luyện đề ra sao. HSK 360 có sẵn 32 đề theo dạng đề trường THPT Chuyên Ngoại ngữ (CNN), Hà Nội, làm trên điện thoại, chấm điểm và giải thích từng câu. Hai đề đầu làm và tải về miễn phí.</p>
<p><a href="${VAO10}"><strong>Vào làm thử 2 đề miễn phí</strong></a></p>

<h2>Tải đề thi chuyên tiếng Trung vào lớp 10 PDF</h2>
<p>Hai đề dưới đây in ra giấy A4 làm được ngay. Mỗi file có 60 câu trắc nghiệm, đề viết, đáp án và giải thích từng câu.</p>
${downloads(PDF_CNN)}
<p><strong>Đáp án đề 1:</strong></p>
${answers('CBCCBCBCCCDCBCDDACCBDDCCCDBAACABABDBABCBADCADCDBBCDDCADCDCCC')}
<p><strong>Đáp án đề 2:</strong></p>
${answers('BADBCBCDCBDADCBBCDABCDABBADCCBADBBBCADBDCBBADCBACDBDACBBDCBD')}
${UNLOCK}

<h2>Nguồn đề và tài liệu nên dùng</h2>
${list([
    `<strong>Cấu trúc đề của CNN:</strong> đọc <a href="${QD_CNN}">quyết định ban hành cấu trúc đề thi năm 2023</a> của trường. Đây là tài liệu gốc, nên xem đầu tiên.`,
    `<strong>Đề minh hoạ của trường:</strong> <a href="${MINH_HOA_CNN}">trang đề minh hoạ năm 2025</a> có Ngữ văn, Toán, Tiếng Anh và Tiếng Anh chuyên. Trang này không có đề tiếng Trung, nên phần tiếng Trung bạn phải tìm đề luyện ở nơi khác.`,
    `<strong>Đề luyện tiếng Trung theo dạng CNN:</strong> <a href="${VAO10}">32 đề trắc nghiệm</a> và <a href="${VIET}">50 đề viết đoạn văn</a> trên HSK 360.`,
    '<strong>Đề của các tỉnh:</strong> Hải Phòng, Bắc Ninh, Lào Cai, Quảng Ninh. Số câu và thời gian có thể khác, nhưng luyện từ vựng, ngữ pháp và đọc hiểu thì rất tốt.'
  ])}

${keep(S.vao10, 'Cấu trúc đề thi')}
<p>Khi xét tuyển, điểm bốn môn cộng lại: Toán, Ngữ văn, Tiếng Anh hệ số 1, ngoại ngữ chuyên hệ số 2. Kỳ 2026 còn yêu cầu mỗi môn phải trên 2,0 điểm.</p>

<h2>Năm 2027 cách tuyển có đổi không?</h2>
<p>Không. Theo Bộ Giáo dục và Đào tạo, tuyển sinh lớp 10 chuyên năm học 2027-2028 <strong>giữ nguyên như hiện hành</strong>, các thay đổi nếu có sẽ áp dụng từ năm học 2028-2029 (<a href="${CHUYEN_2027}">Báo Lào Cai, 23/12/2026</a>). Học sinh đang học lớp 9 cứ ôn theo dạng đề hiện nay. Học sinh lớp 8 nên theo dõi thêm.</p>

<h2>4 trọng tâm cần ôn khi luyện đề</h2>
${table(['Trọng tâm', 'Ôn gì', 'Ví dụ'], [
    ['Từ vựng, phân biệt nghĩa', 'Cặp từ dễ nhầm, từ đi với nhau', `${zh('适合')} là động từ, ${zh('合适')} là tính từ`],
    ['Ngữ pháp, sửa câu', 'Bổ ngữ, câu bị động, cặp liên từ', `${zh('看不懂')}, ${zh('被')}, ${zh('虽然…但是…')}`],
    ['Đọc hiểu và viết', 'Đọc chữ Hán không nhìn pinyin', 'Mỗi ngày đọc một đoạn 200 chữ'],
    ['Các môn chung', 'Toán, Ngữ văn, Tiếng Anh', 'Yếu một môn cũng có thể trượt']
  ])}
<p><strong>Thử phân biệt nhanh:</strong> ${zh('这件衣服很')}（　）${zh('你。')} Chọn ${zh('适合')} hay ${zh('合适')}? Đáp án là ${zh('适合')}, vì phía sau có tân ngữ ${zh('你')}. Còn ${zh('这件衣服很合适')} thì không có gì đứng sau.</p>

<h2>Cách luyện đề hiệu quả trong 4 bước</h2>
${list([
    '<strong>Làm đúng 90 phút như thi thật.</strong> Để điện thoại chế độ máy bay hoặc in đề ra giấy, không tra từ giữa chừng.',
    '<strong>Chấm rồi đọc giải thích từng câu.</strong> Đọc cả câu làm đúng do đoán mò, đó là chỗ bạn chưa chắc.',
    '<strong>Ghi sổ lỗi theo nhóm:</strong> chữ Hán, ngữ pháp, đọc hiểu, bài viết. Ghi vì sao sai, đừng chỉ chép đáp án.',
    '<strong>Xen kẽ đề.</strong> Một tuần làm đề dạng CNN, tuần sau làm đề của tỉnh để đổi độ khó và giữ nhịp.'
  ], 'ol')}
<p>Mẫu ghi sổ lỗi: <em>Đề 3, câu 17. Chọn ${zh('坚定')}, đúng là ${zh('坚持')}. Lý do: phía sau có động từ ${zh('锻炼')}, cần động từ "kiên trì". Làm lại sau 3 ngày.</em></p>

${keep(S.vao10, 'Chia 90 phút').replace('Cách viết nằm ở bài', 'Cách viết xem ở bài')}

${keep(S.vao10, 'Làm thử 6 câu')}

${keep(S.vao10, '32 đề luyện')}
${course({
    heading: 'Khoá luyện thi chuyên tiếng Trung vào 10 (CNN)',
    intro: 'Tự luyện đề rất dễ bỏ dở giữa chừng. Muốn có lịch học đều và đi hết các dạng đề, bạn tham khảo khoá luyện thi của HSK 360:',
    forWho: 'Học sinh lớp 9 thi chuyên Ngoại ngữ (CNN) và các trường chuyên có môn tiếng Trung'
  })}

<h2>Câu hỏi hay gặp</h2>
<h3>Thi chuyên Trung cần trình độ HSK mấy?</h3>
<p>Trường không quy đổi đề thi ra HSK. Khoá luyện thi của HSK 360 yêu cầu học hết HSK 4, vì khi đó bạn mới đủ từ và ngữ pháp để chữa đề mà không phải học lại từ đầu.</p>
<h3>Ôn đề từ khi nào là vừa?</h3>
<p>Khi bạn đã nắm chắc ngữ pháp cơ bản. Mỗi tuần làm 1 đề, hôm sau chỉ học lại câu sai. Làm ít mà chữa kỹ có ích hơn làm liền nhiều đề.</p>
<h3>Đề các tỉnh có giống đề CNN không?</h3>
<p>Không hẳn. Bạn xem thông báo của trường mình thi để biết số câu và thời gian.</p>

<h2>Tham khảo thêm</h2>
${list([
    post(S.viet, 'Viết đoạn văn tiếng Trung thi chuyên: khung 4 bước'),
    post(S.thpt, 'Đề thi tiếng Trung THPT 2026 và 2025 có đáp án'),
    post('phan-biet-cai-va-jiu', 'Phân biệt 才 và 就'),
    post('phan-biet-de-trong-tieng-trung', 'Phân biệt 的 得 地')
  ])}
`;

const thpt = `
<p>Trang này gom <strong>đề thi tiếng Trung THPT</strong> 2026 và 2025, chỉ ra trọng tâm cần ôn và cách luyện để tăng điểm. Có 12 mã đề chính thức, đề tham khảo của Bộ và 32 đề thi thử của các sở, các trường. Làm xong máy chấm điểm, câu nào sai có giải thích bằng tiếng Việt. Hai mã đề chính thức 2026 làm và tải về miễn phí.</p>
<p><a href="${THPT}"><strong>Vào làm thử 2 đề miễn phí</strong></a></p>

<h2>Tải đề thi tiếng Trung THPT 2026 PDF</h2>
<p>Hai mã đề chính thức dưới đây có nội dung khác nhau hoàn toàn, mỗi đề 40 câu trong 50 phút. Cuối file có đáp án và giải thích từng câu.</p>
${downloads(PDF_THPT)}
<p><strong>Đáp án mã 1401:</strong></p>
${answers('ABBCAAABDBADBBCBABABDACDDADDCBCDBCCABBCC')}
<p><strong>Đáp án mã 1426:</strong></p>
${answers('BDDBCBBACDCAABCBCDABDABADABDDDCDBCCBBDDC')}
${UNLOCK}

<h2>Nguồn đề: dùng đề nào trước?</h2>
${keep(S.thpt, 'Có những đề nào').replace(/^<h2>.*?<\/h2>\s*/, '')}
<p><strong>Thứ tự nên làm:</strong> đề chính thức 2026 trước để biết sức mình, đề thi thử của các tỉnh ở giữa, để dành 2 mã đề chính thức cho tuần cuối.</p>

${keep(S.thpt, 'Cấu trúc đề thi')}

<h2>4 trọng tâm cần ôn</h2>
${table(['Trọng tâm', 'Ôn gì', 'Chiếm trong đề'], [
    ['Từ vựng trong ngữ cảnh', 'Lượng từ, phó từ, giới từ, liên từ, cặp từ dễ nhầm', '18 câu điền từ'],
    ['Từ gần nghĩa', 'Đoán nghĩa từ gạch chân bằng cách thay vào câu', '8 câu'],
    ['Đọc hiểu', 'Tìm ý chính, phân biệt ý của ai', '8 câu'],
    ['Mạch câu, hội thoại', 'Từ nối, câu đáp lại đúng tình huống', '6 câu']
  ])}
<p>Ngữ pháp không có phần riêng nhưng nằm trong câu điền từ: ${zh('由于')} chỉ nguyên nhân, ${zh('为了')} chỉ mục đích, ${zh('即使…也…')} là dù, ${zh('只要…就…')} là chỉ cần. Thuộc các cặp này là lấy được điểm nhanh nhất.</p>

<h2>Cách luyện đề hiệu quả</h2>
${list([
    '<strong>Bấm đúng 50 phút.</strong> Trung bình mỗi câu 75 giây. Câu nào quá 2 phút thì đánh dấu, làm câu khác.',
    '<strong>Làm xong mới dò đáp án.</strong> Vừa làm vừa xem đáp án thì điểm đẹp nhưng không đo được sức.',
    '<strong>Ghi sổ lỗi theo dạng câu,</strong> mỗi lỗi một dòng: chọn gì, đúng là gì, vì sao.',
    '<strong>Ôn đúng dạng yếu trong một tuần</strong> rồi mới làm đề tiếp theo.',
    '<strong>Tuần cuối</strong> chỉ đọc sổ lỗi và làm lại 2 đề chính thức.'
  ], 'ol')}

${keep(S.thpt, 'Làm thử 7 câu')}

${keep(S.thpt, 'tương đương HSK mấy')}
${course({
    heading: 'Khoá luyện thi THPT quốc gia môn tiếng Trung',
    intro: 'Bạn thi khối D4 hoặc dùng tiếng Trung để xét tốt nghiệp, và muốn luyện theo lịch đều đặn? HSK 360 có khoá luyện đề:',
    forWho: 'Học sinh lớp 12 thi tốt nghiệp môn tiếng Trung, xét tuyển khối D4 (D04)'
  })}

<h2>Câu hỏi hay gặp</h2>
<h3>Thi tốt nghiệp THPT 2027 vào ngày nào?</h3>
<p>Dự kiến 11 và 12/6/2027, lịch chính thức chờ hướng dẫn của Bộ (<a href="${LICH_2027}">Hà Nội Mới, 12/2026</a>). Tiếng Trung là một trong 7 ngoại ngữ được chọn thi.</p>
<h3>Có HSK 3 thì có phải thi tiếng Trung không?</h3>
<p>Theo dự thảo quy chế thi 2027, thí sinh có HSK cấp 3 hoặc TOCFL cấp 3 được miễn thi ngoại ngữ khi xét tốt nghiệp (<a href="${MIEN_THI}">Tiền Phong, 27/11/2026</a>). Đây mới là dự thảo. Muốn dùng điểm tiếng Trung để xét đại học khối D4 thì bạn phải xem quy định của từng trường.</p>
<h3>Đề thi D4 là gì?</h3>
<p>D4 (hay D04) là tổ hợp xét tuyển đại học gồm Toán, Ngữ văn và Tiếng Trung. Đề tiếng Trung của tổ hợp này chính là đề thi tốt nghiệp THPT.</p>

<h2>Tham khảo thêm</h2>
${list([
    post(S.vao10, 'Đề thi chuyên tiếng Trung vào lớp 10') + ', cho học sinh lớp 9',
    post('phan-biet-de-trong-tieng-trung', 'Phân biệt 的 得 地') + ', có bài tập kèm đáp án',
    post('phan-biet-bu-va-mei-trong-tieng-trung', 'Phân biệt 不 và 没')
  ])}
`;

const viet = `
<p><strong>Viết đoạn văn tiếng Trung</strong> là phần nhiều bạn sợ nhất khi thi chuyên Ngoại ngữ: biết từ mà không biết bắt đầu từ đâu. Bài này cho bạn khung 4 bước dùng được với hầu hết đề, trọng tâm cần ôn, cách tự luyện và một bài mẫu có dịch.</p>
<p>Muốn viết ngay, mở <a href="${VIET}"><strong>50 đề viết có dàn ý và bài mẫu</strong></a>. Mỗi đề có 2 bài mẫu: bản dễ khoảng 200 chữ và bản đầy đủ khoảng 350 chữ. Hai đề đầu mở miễn phí, các đề còn lại nhắn <a href="https://zalo.me/0971782882">Zalo 0971 782 882</a> để mở khoá, 500.000đ cho trọn bộ.</p>
<p>Bạn cần đề hoàn chỉnh gồm trắc nghiệm và bài viết để in ra giấy? Tải ở đây:</p>
${downloads(PDF_CNN)}

${keep(S.viet, 'yêu cầu gì')}

${keep(S.viet, 'Khung 4 bước')}

${keep(S.viet, 'Bài mẫu')}

<h2>Trọng tâm cần ôn cho phần viết</h2>
${list([
    `<strong>10 câu nối:</strong> ${zh('首先、其次、比如、而且、因此、不过、当然、只要…就…、虽然…但是…、总之')}. Thuộc các câu này là bài đã có mạch.`,
    '<strong>Từ theo chủ đề:</strong> học tập, gia đình, môi trường, mạng xã hội, sức khoẻ. Mỗi chủ đề 15 từ.',
    '<strong>Trật tự câu:</strong> thời gian và nơi chốn đứng trước động từ.',
    '<strong>Viết đúng chữ:</strong> sai nét một chữ quen thuộc rất dễ bị trừ điểm.'
  ])}

${keep(S.viet, 'Các chủ đề hay luyện')}

<h2>Cách tự luyện mỗi tuần 2 bài</h2>
${list([
    '<strong>Buổi 1:</strong> chọn một đề, 3 phút ghi nháp, 27 phút viết, không tra từ.',
    '<strong>Buổi 2:</strong> so với bài mẫu, gạch chân câu hay hơn câu của mình, sửa lại bằng bút khác màu.',
    '<strong>Buổi 3:</strong> viết lại đúng đề đó mà không nhìn bản cũ.',
    '<strong>Cuối tháng:</strong> đọc sổ lỗi, xem lỗi nào lặp lại từ 3 lần thì ôn riêng phần đó.'
  ])}

${keep(S.viet, '5 lỗi')}

${keep(S.viet, 'Bài tập')}
${course({
    heading: 'Khoá luyện thi chuyên tiếng Trung (CNN)',
    intro: 'Viết tốt rồi thì cần luyện cả đề cho quen giờ, vì bài viết và 60 câu trắc nghiệm nằm chung trong 90 phút. HSK 360 có khoá luyện đề cho học sinh lớp 9:',
    forWho: 'Học sinh lớp 9 thi chuyên tiếng Trung'
  })}

${keep(S.viet, 'Câu hỏi hay gặp')}
`;

const lesson = (id, description, more) => {
  const old = OLD_LESSONS.find((l) => l.id === id);
  return { id, from: `${old.description}\n\n${old.more}`, content: `${description}\n\n${more}` };
};
const KHOA = 'MỞ KHOÁ TRỌN BỘ ĐỀ\n• 2 đề đầu miễn phí\n• Các đề còn lại: 500.000đ cho trọn bộ, nhắn Zalo 0971 782 882\n\nKHOÁ LUYỆN THI VỚI GIÁO VIÊN\n• 30 buổi, luyện 20 đề\n• Học phí 200.000đ một buổi\n• Đầu vào: tối thiểu đã học hết HSK 4\n• Tư vấn và đăng ký: Zalo 0971 782 882';

module.exports = {
  key: 'exam-prep-v2',
  posts: [
    {
      slug: S.vao10, content: vao10,
      title: 'Đề thi chuyên tiếng Trung vào lớp 10 (CNN): 32 đề, trọng tâm và cách ôn',
      seoTitle: 'Đề thi chuyên tiếng Trung vào lớp 10: 32 đề, cách ôn',
      description: 'Đề thi chuyên tiếng Trung vào lớp 10 CNN: tải 2 đề PDF miễn phí có đáp án, cấu trúc 60 câu, 4 trọng tâm cần ôn và khoá luyện thi 30 buổi.'
    },
    {
      slug: S.thpt, content: thpt,
      title: 'Đề thi tiếng Trung THPT 2026, 2025 có đáp án: 45 đề, trọng tâm và cách ôn',
      seoTitle: 'Đề thi tiếng Trung THPT 2026, 2025: 45 đề và cách ôn',
      description: 'Đề thi tiếng Trung THPT 2026, 2025 có đáp án: tải 2 đề chính thức PDF miễn phí, cấu trúc 40 câu, trọng tâm cần ôn và khoá luyện thi 30 buổi.'
    },
    { slug: S.viet, content: viet }
  ],
  lessons: [
    lesson('96cd2cc7-7c93-46aa-8427-324b03b0b095',
      'Luyện đề thi vào 10 chuyên tiếng Trung theo dạng đề Chuyên Ngoại ngữ (CNN): 32 đề, mỗi đề 60 câu trong 90 phút, chấm điểm ngay, giải thích từng câu.',
      `BỘ ĐỀ GỒM CÓ\n• 20 đề luyện, 10 đề mới soạn theo đề mẫu và 2 đề nâng cao\n• Đủ 6 phần: từ vựng ngữ pháp, điền từ, đọc hiểu, hội thoại, viết lại câu, kết hợp câu\n\nTRỌNG TÂM CẦN ÔN\n• 27 chủ điểm ngữ pháp: bổ ngữ, câu bị động, phó từ, liên từ\n• 40 nhóm từ dễ nhầm\n• Đọc chữ Hán không nhìn pinyin\n\nCÁCH LUYỆN ĐỀ\n1. Bấm giờ 90 phút, không tra từ\n2. Chấm xong đọc giải thích từng câu\n3. Ghi câu sai vào sổ, 3 ngày sau làm lại\n\n${KHOA}`),
    lesson('4994f018-fd6e-44b7-88be-b88b213b7f5d',
      'Đề thi đại học tiếng Trung khối D4 làm online: đề chính thức 2026, 2025, đề thi thử các tỉnh và đề luyện, chấm điểm ngay, giải thích từng câu.',
      `BỘ ĐỀ GỒM CÓ\n• 11 mã đề chính thức 2026, 1 mã đề 2025 và đề tham khảo 2025, mỗi đề 40 câu trong 50 phút\n• 32 đề thi thử 2026 và 2025 của các sở, các trường\n• 40 đề luyện thêm\n\nTRỌNG TÂM CẦN ÔN\n• Điền từ và giải nghĩa từ: 26 trên 40 câu\n• 19 chủ điểm ngữ pháp và 21 nhóm từ dễ nhầm\n• Đọc hiểu, sắp xếp câu, hội thoại\n\nCÁCH LUYỆN ĐỀ\n1. Làm 1 đề chính thức 2026 đúng 50 phút để biết mình yếu dạng nào\n2. Ôn dạng đó một tuần rồi làm đề tiếp theo\n3. Để dành 2 đề chính thức cho tuần cuối\n\n${KHOA}`),
    lesson('f93e09d7-f33a-4a30-98bb-d8c9a30b6adf',
      'Luyện viết đoạn văn tiếng Trung thi vào lớp 10 Chuyên Ngoại ngữ (CNN): 50 đề có dàn ý, từ vựng, lỗi hay gặp và 2 bài mẫu 200 và 350 chữ.',
      `MỖI ĐỀ GỒM CÓ\n• Phân tích đề và từ khoá\n• Dàn ý từng phần, câu mẫu có pinyin và nghĩa\n• 2 bài mẫu: bản dễ khoảng 200 chữ, bản đầy đủ khoảng 350 chữ\n• Bài điền từ và phần sửa lỗi hay gặp\n\nCÁCH LUYỆN VIẾT\n1. Ghi nháp 3 phút, viết 27 phút, không tra từ\n2. So với bài mẫu, sửa bằng bút khác màu\n3. Vài ngày sau viết lại đúng đề đó\n\n${KHOA}`)
  ],
  courses: [
    {
      id: '7ffa258f-8d1e-4637-a6ee-dba5e1293434', from: OLD_COURSES[0].description,
      description: 'Ôn thi vào lớp 10 chuyên tiếng Trung (CNN): 32 đề trắc nghiệm có đáp án, 50 đề viết có bài mẫu. 2 đề đầu miễn phí, có khoá luyện thi 30 buổi với giáo viên.'
    },
    {
      id: '4595ce9f-5bf5-4f6c-8c54-c757d1d136a2', from: OLD_COURSES[1].description,
      description: 'Luyện đề thi THPT, đại học môn tiếng Trung khối D4: đề chính thức, đề thi thử, chấm điểm ngay. 2 đề miễn phí, có khoá luyện thi 30 buổi với giáo viên.'
    }
  ]
};
