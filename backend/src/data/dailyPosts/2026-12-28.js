/** Ngày 28/12/2026: seri Chinh phục HSK 3 ngày 3 (viết theo tranh, sắp xếp câu, 又 và 再) + bài viết theo bài học HSK 1 bài 6, 7. */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const HSK1 = 'Học HSK 1 theo từng bài';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const vocab = (rows) => table(['Chữ Hán', 'Pinyin', 'Nghĩa'], rows.map(([h, p, v]) => [zh(h), p, v]));
const dialogue = (rows) => rows.map(([who, h, p, v]) => `<p><strong>${who}:</strong> ${zh(h)}<br>${p}<br><em>${v}</em></p>`).join('\n');

const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const COURSE1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const LESSON6 = '/lessons/0a60856a-54d6-4815-bf11-c4852b95b464';
const LESSON7 = '/lessons/4305bd9b-f749-451e-8f78-7e50a1757a29';
const LESSON8 = '/lessons/cfcac47d-1cd3-4159-b9d3-8f20a47d9478';
const OLD6 = '/lessons/260fcd8b-1aba-4777-aee9-2f61450188c5';
const OLD7 = '/lessons/0449e4a5-8a45-46c2-9dd5-652eca79aed9';
// Tài liệu "新版HSK（1-6级）考试结构与样题示例" của 汉考国际, bản đăng tại Viện Khổng Tử Heidelberg.
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';

const picture = ([scene, word, py, mean]) => `<li><strong>Tranh:</strong> ${scene}<br><strong>Từ cho sẵn:</strong> ${zh(word)} (${py}, ${mean})</li>`;
const sample = ([h, p, v]) => `<li>${zh(h)}<br>${p}<br><em>${v}</em></li>`;

const vietTranh = `
<p>Phần <strong>viết HSK 3</strong> của đề mới có 5 câu cho bạn một bức tranh và một từ, yêu cầu viết một câu. Nhiều bạn ngồi nghĩ câu thật hay rồi hết giờ. Thật ra chỉ cần một câu ngắn, đúng ngữ pháp, có dùng từ đã cho và khớp với tranh. Bài này chỉ cách làm theo 4 bước, 5 khung câu an toàn và 8 đề luyện có câu mẫu.</p>

<h2>Phần viết HSK 3 mới gồm những gì?</h2>
${table(['Dạng', 'Câu', 'Bạn làm gì', 'Nên dùng'], [
    ['Pinyin sang chữ', '61-65', 'Nhìn pinyin, viết chữ Hán', '6 phút'],
    ['Tranh và từ', '66-70', 'Viết một câu theo tranh', '12 phút']
  ])}
<p>Cả phần có 10 câu trong 20 phút, còn 2 phút để soát. Ví dụ trong <a href="${OFFICIAL}">tài liệu đề mẫu của đơn vị ra đề</a> (tiếng Trung, 12/2025): tranh kèm từ ${zh('羽毛球')} (cầu lông), câu tham khảo là ${zh('她每周末都去打羽毛球。')} (Cuối tuần nào cô ấy cũng đi đánh cầu lông.) Chỉ một câu như vậy thôi. Cách chia phút là gợi ý của HSK 360.</p>

<h2>4 bước nhìn tranh đặt câu</h2>
<ol>
<li><strong>Hỏi tranh 3 câu:</strong> Ai? Đang làm gì? Ở đâu hoặc khi nào? Trả lời bằng tiếng Việt trong đầu, 10 giây.</li>
<li><strong>Xem từ đã cho là loại từ gì.</strong> Danh từ, động từ hay tính từ thì chọn khung câu tương ứng ở bảng dưới.</li>
<li><strong>Viết câu ngắn trước,</strong> rồi thêm một chi tiết: thời gian, nơi chốn hoặc lý do.</li>
<li><strong>Soát 3 thứ:</strong> có từ đã cho chưa, có lượng từ chưa, cuối câu có dấu ${zh('。')} chưa.</li>
</ol>

<h2>5 khung câu an toàn</h2>
${table(['Từ cho sẵn', 'Khung câu', 'Ví dụ'], [
    ['Động từ', 'Ai + 正在 + động từ', zh('他正在打电话。')],
    ['Động từ', 'Ai + thời gian + nơi + động từ', zh('我晚上在家看书。')],
    ['Danh từ', 'Ai + động từ + 一 + lượng từ + danh từ', zh('她买了一条裙子。')],
    ['Tính từ', 'Cái gì + 很 + tính từ', zh('这个箱子很重。')],
    ['Tính từ', 'Cái gì + 又 A 又 B', zh('苹果又大又甜。')]
  ])}
<p><strong>Bẫy cho người Việt:</strong> "cô ấy rất vui" không viết là ${zh('她是高兴')}. Tính từ đi với ${zh('很')}, không cần ${zh('是')}: ${zh('她很高兴。')}</p>

<h2>Luyện viết HSK 3: 8 đề nhìn tranh đặt câu</h2>
<p>Bạn tưởng tượng bức tranh theo lời tả, viết câu của mình ra giấy rồi mới kéo xuống xem câu mẫu.</p>
<ol>
${[
    ['một cô gái đứng ngoài trời mưa, tay cầm ô', '伞', 'sǎn', 'cái ô'],
    ['bác sĩ đang khám cho một em bé', '检查', 'jiǎnchá', 'kiểm tra'],
    ['người đàn ông ngáp trước máy tính, trời đã tối', '累', 'lèi', 'mệt'],
    ['hai người đứng ở góc phố, cùng xem một tấm bản đồ', '地图', 'dìtú', 'bản đồ'],
    ['cô bé thổi nến, cạnh là mẹ', '蛋糕', 'dàngāo', 'bánh ga tô'],
    ['chàng trai cúi xuống nhìn dưới gầm bàn', '找', 'zhǎo', 'tìm'],
    ['căn phòng gọn gàng, đầy nắng', '干净', 'gānjìng', 'sạch'],
    ['ông cụ tập thể dục trong công viên buổi sáng', '锻炼', 'duànliàn', 'rèn luyện']
  ].map(picture).join('\n')}
</ol>
<h3>Câu mẫu</h3>
<ol>
${[
    ['外面下雨了，她带了一把伞。', 'Wàimiàn xià yǔ le, tā dàile yì bǎ sǎn.', 'Bên ngoài mưa rồi, cô ấy mang theo một cái ô.'],
    ['医生正在给孩子检查身体。', 'Yīshēng zhèngzài gěi háizi jiǎnchá shēntǐ.', 'Bác sĩ đang khám cho em bé.'],
    ['他工作了一天，现在非常累。', 'Tā gōngzuòle yì tiān, xiànzài fēicháng lèi.', 'Anh ấy làm việc cả ngày, giờ rất mệt.'],
    ['他们正在看地图，想找一家宾馆。', 'Tāmen zhèngzài kàn dìtú, xiǎng zhǎo yì jiā bīnguǎn.', 'Họ đang xem bản đồ, muốn tìm một khách sạn.'],
    ['今天她过生日，妈妈给她买了一个蛋糕。', 'Jīntiān tā guò shēngrì, māma gěi tā mǎile yí ge dàngāo.', 'Hôm nay sinh nhật cô bé, mẹ mua cho một cái bánh.'],
    ['他在找钥匙，可是没找到。', 'Tā zài zhǎo yàoshi, kěshì méi zhǎodào.', 'Anh ấy đang tìm chìa khoá nhưng không thấy.'],
    ['这个房间又干净又舒服。', 'Zhège fángjiān yòu gānjìng yòu shūfu.', 'Căn phòng này vừa sạch vừa thoải mái.'],
    ['爷爷每天早上都去公园锻炼身体。', 'Yéye měi tiān zǎoshang dōu qù gōngyuán duànliàn shēntǐ.', 'Sáng nào ông cũng ra công viên tập thể dục.']
  ].map(sample).join('\n')}
</ol>
<p>Câu của bạn khác câu mẫu vẫn đúng, miễn là có từ đã cho, khớp với tranh và không sai ngữ pháp.</p>

<h2>4 lỗi hay mất điểm</h2>
<ul>
<li><strong>Quên dùng từ đã cho.</strong> Câu hay mấy mà thiếu từ đó cũng là lạc đề.</li>
<li><strong>Thiếu lượng từ:</strong> ${zh('一伞')} phải là ${zh('一把伞')}, ${zh('一裙子')} phải là ${zh('一条裙子')}.</li>
<li><strong>Đặt nơi chốn sau động từ:</strong> ${zh('他看书在家')} là trật tự tiếng Việt. Đúng là ${zh('他在家看书')}. Phần này luyện kỹ ở bài <a href="/bai-viet/sap-xep-cau-hsk-3">sắp xếp câu HSK 3</a>.</li>
<li><strong>Cố viết chữ khó.</strong> Quên cách viết ${zh('钥匙')} thì đổi thành ${zh('手机')}, tranh vẫn khớp mà không sai nét.</li>
</ul>

<h2>Câu hỏi hay gặp</h2>
<h3>Viết câu dài có được điểm cao hơn không?</h3>
<p>Đề chỉ yêu cầu một câu. Câu dài thêm chỗ để sai. Khi khung chính đã chắc, bạn thêm một chi tiết là đủ.</p>
<h3>Phần viết HSK 3 còn dạng sắp xếp câu không?</h3>
<p>Đề mẫu mới không có dạng này. Nó thuộc đề cũ, nhưng luyện vẫn có ích vì giúp bạn đặt câu đúng trật tự.</p>
<h3>Luyện đề có tranh thật ở đâu?</h3>
<p>Trong <a href="/bai-viet/de-thi-hsk-3">bộ 10 đề HSK 3 mới</a>, đề nào cũng có 5 câu nhìn tranh kèm câu mẫu. Thiếu từ vựng thì học thêm ở <a href="${HSK3}">khoá HSK 3</a>, còn cách chia giờ cả bài thi xem ở <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3</a>.</p>
`;

const arrange = (list) => list.map((words) => `<li>${words.split('/').map((w) => zh(w.trim())).join(' / ')}</li>`).join('\n');
const sapXep = `
<p>Làm bài <strong>sắp xếp câu HSK 3</strong> mà cứ ghép theo thứ tự tiếng Việt là dễ sai, vì hai thứ tiếng đặt thời gian, nơi chốn và tính từ ở chỗ khác nhau. Bài này cho bạn một công thức dùng được cho hầu hết câu, 4 quy tắc trật tự từ và 20 câu luyện chia theo từng quy tắc, có đáp án.</p>
<p><strong>Lưu ý về đề thi:</strong> đề mẫu HSK 3 mới (HSK 3.0) không còn dạng sắp xếp câu, thay bằng nhìn tranh viết câu (<a href="${OFFICIAL}">tài liệu của đơn vị ra đề</a>, tiếng Trung, 12/2025). Dạng này còn trong đề cũ và bài tập trên lớp. Bạn vẫn nên luyện, vì viết câu theo tranh cũng cần đúng trật tự từ.</p>

<h2>Công thức trật tự từ trong câu tiếng Trung</h2>
<p><strong>Ai + khi nào + phó từ + muốn/có thể + với ai, ở đâu + làm + cái gì</strong></p>
${table(['Ô', 'Trong câu', 'Nghĩa'], [
    ['Ai', zh('我'), 'tôi'],
    ['Khi nào', zh('明天'), 'ngày mai'],
    ['Phó từ', zh('也'), 'cũng'],
    ['Muốn, có thể', zh('想'), 'muốn'],
    ['Với ai, ở đâu', zh('跟朋友'), 'với bạn'],
    ['Làm + cái gì', zh('看电影'), 'xem phim']
  ])}
<p>Ghép lại: ${zh('我明天也想跟朋友看电影。')} Wǒ míngtiān yě xiǎng gēn péngyou kàn diànyǐng. (Ngày mai tôi cũng muốn xem phim với bạn.) Để ý: tiếng Việt nói "xem phim với bạn", tiếng Trung nói "với bạn xem phim".</p>

<h2>4 quy tắc sắp xếp câu HSK 3</h2>
<h3>1. Thời gian, nơi chốn đứng trước động từ</h3>
<p>${zh('他在公司吃饭。')} (Anh ấy ăn cơm ở công ty.) Ngoại lệ: <strong>làm bao lâu</strong> thì đứng sau động từ: ${zh('我学了两年。')} (Tôi học hai năm rồi.)</p>
<h3>2. Phần tả đứng trước, danh từ đứng cuối</h3>
<p>Tiếng Việt: "cái váy <em>màu đỏ</em>". Tiếng Trung lật lại: ${zh('红色的裙子')}. Thấy ${zh('的')} thì tìm ngay danh từ để đặt sau nó.</p>
<h3>3. Phó từ đứng trước động từ</h3>
<p>${zh('都, 也, 已经, 还, 别, 不太')} luôn đứng trước động từ và trước ${zh('想, 会, 能')}. Không đặt phó từ lên trước chủ ngữ như "Cũng tôi thích".</p>
<h3>4. Nhận mặt câu đặc biệt</h3>
<ul>
<li>${zh('把')}: ai + ${zh('把')} + đồ vật + động từ + kết quả.</li>
<li>${zh('被')}: đồ vật + ${zh('被')} + ai + động từ + kết quả.</li>
<li>${zh('比')}: A + ${zh('比')} + B + tính từ. Không thêm ${zh('很')}.</li>
<li>${zh('得')}: động từ + ${zh('得')} + tả mức độ. Phân biệt ba chữ "de" ở bài <a href="/bai-viet/phan-biet-de-trong-tieng-trung">的 得 地</a>.</li>
</ul>

<h2>Cách làm trong 3 bước</h2>
<ol>
<li><strong>Tìm động từ</strong> hoặc tính từ chính. Đây là xương sống của câu.</li>
<li><strong>Tìm "ai"</strong> đặt lên đầu, "cái gì" đặt ra sau.</li>
<li><strong>Thả các mảnh còn lại</strong> vào giữa theo công thức. Đọc thầm một lượt trước khi viết.</li>
</ol>

<h2>20 câu luyện sắp xếp câu HSK 3</h2>
<p><strong>A. Thời gian và nơi chốn</strong></p>
<ol>
${arrange(['在图书馆 / 我 / 学习 / 每天晚上', '坐地铁 / 他 / 去公司 / 早上', '跟朋友 / 周末 / 打篮球 / 我', '从北京 / 我姐姐 / 回来了 / 昨天', '三个小时 / 我们 / 等了'])}
</ol>
<p><strong>B. Phần tả và 的</strong></p>
<ol start="6">
${arrange(['是 / 这 / 最喜欢的 / 电影 / 我', '裙子 / 很漂亮 / 那条 / 红色的', '写的字 / 你 / 好看 / 非常', '看完 / 还没 / 我昨天借的 / 书', '一位 / 他 / 是 / 医生 / 很有名的'])}
</ol>
<p><strong>C. Phó từ</strong></p>
<ol start="11">
${arrange(['都 / 我们班的同学 / 游泳 / 会', '也 / 我 / 去旅游 / 想', '别 / 上课的时候 / 手机 / 玩', '已经 / 我的作业 / 了 / 写完', '不太 / 我 / 这个句子 / 明白'])}
</ol>
<p><strong>D. Câu đặc biệt</strong></p>
<ol start="16">
${arrange(['把 / 请 / 关上 / 门', '比 / 北京的冬天 / 冷得多 / 河内的冬天', '说得 / 她汉语 / 很好', '被 / 我的自行车 / 骑走了 / 弟弟', '给妈妈 / 我 / 一件衣服 / 买了'])}
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('我每天晚上在图书馆学习。')} Đưa ${zh('每天晚上')} lên đầu câu cũng đúng.</li>
<li>${zh('他早上坐地铁去公司。')} Phương tiện đứng trước nơi đến.</li>
<li>${zh('我周末跟朋友打篮球。')}</li>
<li>${zh('我姐姐昨天从北京回来了。')}</li>
<li>${zh('我们等了三个小时。')} Làm bao lâu thì đứng sau động từ.</li>
<li>${zh('这是我最喜欢的电影。')}</li>
<li>${zh('那条红色的裙子很漂亮。')} Viết ${zh('红色的那条裙子')} cũng được.</li>
<li>${zh('你写的字非常好看。')}</li>
<li>${zh('我昨天借的书还没看完。')}</li>
<li>${zh('他是一位很有名的医生。')}</li>
<li>${zh('我们班的同学都会游泳。')} ${zh('都')} đứng trước ${zh('会')}.</li>
<li>${zh('我也想去旅游。')}</li>
<li>${zh('上课的时候别玩手机。')}</li>
<li>${zh('我的作业已经写完了。')}</li>
<li>${zh('我不太明白这个句子。')}</li>
<li>${zh('请把门关上。')}</li>
<li>${zh('北京的冬天比河内的冬天冷得多。')} Đảo lại thì đúng ngữ pháp nhưng sai thực tế.</li>
<li>${zh('她汉语说得很好。')}</li>
<li>${zh('我的自行车被弟弟骑走了。')}</li>
<li>${zh('我给妈妈买了一件衣服。')}</li>
</ol>
<p>Nhóm nào sai từ 2 câu thì đọc lại đúng quy tắc của nhóm đó rồi làm lại.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Thời gian đứng trước hay sau chủ ngữ?</h3>
<p>Cả hai đều được: ${zh('我明天去')} và ${zh('明天我去')}. Chỉ không được để cuối câu như tiếng Việt: ${zh('我去明天')} là sai.</p>
<h3>Có hai phó từ thì xếp thế nào?</h3>
<p>Trong phạm vi HSK 3, nhớ ${zh('也')} đứng trước ${zh('都')}, và cả hai đứng trước ${zh('不')} khi nói "cũng đều không": ${zh('他们也都不去。')}</p>
<h3>Học xong bài này luyện gì tiếp?</h3>
<p>Chuyển ngay sang dạng có trong đề mới: <a href="/bai-viet/viet-hsk-3">viết HSK 3, nhìn tranh đặt câu</a>. Bài tập chấm điểm ngay có trong <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const youZai = `
<p>Tiếng Việt chỉ có một chữ "lại", tiếng Trung tách làm hai. Muốn <strong>phân biệt 又 và 再</strong>, hỏi một câu: việc lặp lại đó <strong>đã xảy ra chưa</strong>? Rồi thì dùng ${zh('又')} (yòu), chưa thì dùng ${zh('再')} (zài). Dưới đây là bảng so sánh, hai chỗ hay bị gài bẫy và 10 câu bài tập có đáp án.</p>

<h2>Bảng phân biệt 又 và 再</h2>
${table(['', '又 (yòu)', '再 (zài)'], [
    ['Việc lặp lại', 'Đã xảy ra', 'Chưa xảy ra'],
    ['Dịch nhanh', 'lại... rồi', '... nữa, lần nữa'],
    ['Hay đi với', zh('了'), zh('请, 想, 吧')],
    ['Nhờ, rủ, ra lệnh', 'Không', 'Được'],
    ['Ví dụ', zh('他又来了。'), zh('你再来吧。')]
  ])}
<p><strong>Mẹo nhớ:</strong> bạn thân trễ hẹn lần thứ ba, bạn thở dài: ${zh('你又迟到了！')} (Lại muộn rồi!) Quán bún ngon quá, bạn gọi thêm: ${zh('再来一碗！')} (Thêm một bát nữa!) Thở dài là ${zh('又')}, xin thêm là ${zh('再')}.</p>

<h2>又: lại xảy ra rồi</h2>
<ul>
<li>${zh('昨天下雨，今天又下雨了。')} Zuótiān xià yǔ, jīntiān yòu xià yǔ le. (Hôm qua mưa, hôm nay lại mưa.)</li>
<li>${zh('我又忘了他的名字。')} Wǒ yòu wàngle tā de míngzi. (Tôi lại quên tên anh ấy rồi.)</li>
<li>${zh('这家饭店又便宜又好吃。')} Zhè jiā fàndiàn yòu piányi yòu hǎochī. (Quán này vừa rẻ vừa ngon.) Đây là mẫu ${zh('又…又…')}, vừa... vừa...</li>
</ul>

<h2>再: chưa xảy ra, sẽ làm tiếp</h2>
<ul>
<li>${zh('请再说一遍。')} Qǐng zài shuō yí biàn. (Xin nói lại lần nữa.)</li>
<li>${zh('我想再看一次。')} Wǒ xiǎng zài kàn yí cì. (Tôi muốn xem thêm lần nữa.)</li>
<li>${zh('先做作业，再看电视。')} Xiān zuò zuòyè, zài kàn diànshì. (Làm bài tập trước, rồi mới xem ti vi.)</li>
<li>${zh('今天太晚了，明天再说吧。')} Jīntiān tài wǎn le, míngtiān zài shuō ba. (Hôm nay muộn quá, để mai hãy nói.)</li>
</ul>
<p>Hai câu cuối không có gì lặp lại cả. ${zh('再')} ở đây nghĩa là "rồi mới", "để lúc khác hãy".</p>

<h2>Hai cái bẫy hay gặp</h2>
<h3>Bẫy 1: chuyện tương lai mà vẫn dùng 又</h3>
<p>${zh('明天又是星期一了。')} Míngtiān yòu shì xīngqīyī le. (Mai lại là thứ Hai rồi.) Ngày mai chưa tới, sao lại dùng ${zh('又')}? Vì đây là việc cứ đến kỳ là lặp lại, chắc chắn xảy ra. Tương tự: ${zh('下个月又要考试了。')} (Tháng sau lại thi rồi.) Dấu hiệu: ${zh('又是…了')}, ${zh('又要…了')}.</p>
<h3>Bẫy 2: chuyện quá khứ mà vẫn dùng 再</h3>
<p>${zh('他走了以后，没再来过。')} Tā zǒu le yǐhòu, méi zài láiguo. (Anh ấy đi rồi thì không quay lại nữa.) Việc lặp lại <strong>không xảy ra</strong>, nên đi với ${zh('没')} thì dùng ${zh('再')}.</p>

<h2>Còn 还 thì sao?</h2>
<p>${zh('还')} (hái) nói việc <strong>vẫn tiếp tục</strong>: ${zh('他还在睡觉。')} (Anh ấy vẫn đang ngủ.) Nó cũng hay dùng để hỏi việc sắp lặp lại: ${zh('你明天还来吗？')} (Mai bạn còn đến không?) Trả lời muốn làm thêm lần nữa: ${zh('我还想再来一次。')} Hai chữ đi cùng nhau, ${zh('还')} trước ${zh('想')}, ${zh('再')} sau ${zh('想')}.</p>

<h2>Bài tập phân biệt 又 và 再 có đáp án</h2>
<p><strong>A. Điền 又 hoặc 再</strong></p>
<ol>
<li>${zh('对不起，我没听懂，你能')}（　）${zh('说一遍吗？')}</li>
<li>${zh('他昨天迟到了，今天')}（　）${zh('迟到了。')}</li>
<li>${zh('这个菜真好吃，我想')}（　）${zh('吃一点儿。')}</li>
<li>${zh('你怎么')}（　）${zh('忘了带钥匙？')}</li>
<li>${zh('先洗手，')}（　）${zh('吃饭。')}</li>
<li>${zh('上个月我去了上海，这个月')}（　）${zh('去了一次。')}</li>
<li>${zh('时间过得真快，明天')}（　）${zh('是星期一了。')}</li>
<li>${zh('这双鞋')}（　）${zh('便宜')}（　）${zh('舒服。')}</li>
</ol>
<p><strong>B. Tìm chỗ sai</strong></p>
<ol start="9">
<li>${zh('他昨天再来了。')}</li>
<li>${zh('请你又等我五分钟。')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('再')}: nhờ nói lại, việc chưa xảy ra.</li>
<li>${zh('又')}: hôm nay đã muộn rồi.</li>
<li>${zh('再')}: muốn ăn thêm.</li>
<li>${zh('又')}: đã quên rồi, câu trách.</li>
<li>${zh('再')}: trước... rồi mới...</li>
<li>${zh('又')}: tháng này đã đi, có ${zh('了')}.</li>
<li>${zh('又')}: bẫy 1, việc đến kỳ là lặp lại.</li>
<li>${zh('又…又')}: vừa rẻ vừa thoải mái.</li>
<li>Sửa: ${zh('他昨天又来了。')} Hôm qua đã xảy ra.</li>
<li>Sửa: ${zh('请你再等我五分钟。')} Câu nhờ thì dùng ${zh('再')}.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Tạm biệt là 再见, vì sao có chữ 再?</h3>
<p>${zh('再见')} là "gặp lại", hẹn một lần gặp chưa xảy ra. Nhớ chữ này là nhớ luôn cách dùng ${zh('再')}.</p>
<h3>HSK 3 hỏi 又 và 再 ở phần nào?</h3>
<p>Bạn có thể gặp trong dạng điền từ và khi tự viết câu. Luyện thêm ở <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a> và <a href="/bai-viet/viet-hsk-3">viết HSK 3 theo tranh</a>, nơi mẫu ${zh('又…又…')} rất dễ ghi điểm.</p>
<h3>Còn cặp từ nào hay nhầm nữa?</h3>
<p>Xem tiếp <a href="/bai-viet/phan-biet-cai-va-jiu">才 và 就</a>, <a href="/bai-viet/phan-biet-gang-va-gangcai">刚 và 刚才</a>, <a href="/bai-viet/phan-biet-bu-va-mei-trong-tieng-trung">不 và 没</a>. Muốn học theo lộ trình thì vào <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const bai6 = `
<p><strong>HSK 1 bài 6</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('你的手机号是多少')}, nghĩa là "Số điện thoại của bạn là bao nhiêu". Học xong bạn hỏi và đọc được số điện thoại, nói mình muốn làm gì, đi đâu để làm gì và đi bằng cách nào. Dưới đây là từ trọng tâm, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>

<h2>Từ vựng trọng tâm HSK 1 bài 6</h2>
<h3>Điện thoại và mua sắm</h3>
${vocab([
    ['手机', 'shǒujī', 'điện thoại di động'],
    ['手机号', 'shǒujīhào', 'số điện thoại di động'],
    ['电话', 'diànhuà', 'điện thoại'],
    ['打电话', 'dǎ diànhuà', 'gọi điện'],
    ['超市', 'chāoshì', 'siêu thị'],
    ['买', 'mǎi', 'mua'],
    ['东西', 'dōngxi', 'đồ, thứ'],
    ['牛奶', 'niúnǎi', 'sữa bò']
  ])}
<h3>Từ để hỏi và từ khác</h3>
${vocab([
    ['多少', 'duōshao', 'bao nhiêu'],
    ['怎么', 'zěnme', 'bằng cách nào'],
    ['哪儿', 'nǎr', 'đâu'],
    ['想', 'xiǎng', 'muốn'],
    ['去', 'qù', 'đi'],
    ['坐', 'zuò', 'ngồi, đi (xe)'],
    ['明天', 'míngtiān', 'ngày mai'],
    ['晚饭', 'wǎnfàn', 'bữa tối']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('手机')} là ${zh('手')} (tay) cộng ${zh('机')} (máy): cái máy lúc nào cũng dính vào tay. Còn ${zh('东西')} ghép từ Đông và Tây, nhưng nghĩa là "đồ đạc". Đi mua đồ là ${zh('买东西')}.</p>

<h2>Ngữ pháp HSK 1 bài 6: 4 điểm cần nắm</h2>
<h3>1. Đọc số điện thoại từng số một</h3>
<p>Hỏi: ${zh('你的手机号是多少？')} Nǐ de shǒujīhào shì duōshao? Trả lời thì đọc rời từng số. Riêng số 1 thường đọc là <strong>yāo</strong> thay cho yī, để khỏi nghe nhầm với số 7 (qī).</p>
<p>Ví dụ: 110 đọc là yāo yāo líng. Hỏi số điện thoại dùng ${zh('多少')}, không dùng ${zh('几')}.</p>
<h3>2. 想 + động từ: muốn làm gì</h3>
<p>${zh('我想买牛奶。')} Wǒ xiǎng mǎi niúnǎi. (Tôi muốn mua sữa.) Phủ định là ${zh('不想')}: ${zh('我不想做饭。')} Wǒ bù xiǎng zuòfàn. (Tôi không muốn nấu cơm.)</p>
<h3>3. Hai động từ nối nhau</h3>
<ul>
<li><strong>Đi để làm gì:</strong> ${zh('我去超市买东西。')} Wǒ qù chāoshì mǎi dōngxi. (Tôi đi siêu thị mua đồ.)</li>
<li><strong>Làm bằng cách nào:</strong> ${zh('他坐车去学校。')} Tā zuò chē qù xuéxiào. (Anh ấy đi xe đến trường.)</li>
</ul>
<p>Mẹo: việc nào làm trước nói trước. Lên xe rồi mới tới trường, tới siêu thị rồi mới mua đồ. <strong>Bẫy cho người Việt:</strong> ta nói "đến trường bằng xe", tiếng Trung không nói ${zh('去学校坐车')} với nghĩa đó.</p>
<h3>4. 怎么 hỏi cách làm</h3>
<p>${zh('怎么')} đứng ngay trước động từ: ${zh('你怎么去？')} Nǐ zěnme qù? (Bạn đi bằng gì?) ${zh('这个菜怎么做？')} Zhège cài zěnme zuò? (Món này nấu thế nào?)</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, số điện thoại là số đùa cho dễ đọc.</p>
${dialogue([
    ['A', '你明天想去哪儿？', 'Nǐ míngtiān xiǎng qù nǎr?', 'Ngày mai bạn muốn đi đâu?'],
    ['B', '我想去超市买东西。', 'Wǒ xiǎng qù chāoshì mǎi dōngxi.', 'Tôi muốn đi siêu thị mua đồ.'],
    ['A', '你怎么去？', 'Nǐ zěnme qù?', 'Bạn đi bằng gì?'],
    ['B', '我坐车去。你想去吗？', 'Wǒ zuò chē qù. Nǐ xiǎng qù ma?', 'Tôi đi xe. Bạn muốn đi không?'],
    ['A', '想。你的手机号是多少？', 'Xiǎng. Nǐ de shǒujīhào shì duōshao?', 'Muốn. Số điện thoại của bạn là bao nhiêu?'],
    ['B', '零一二三四五六七八九。', 'Líng yāo èr sān sì wǔ liù qī bā jiǔ.', '0123456789.']
  ])}

<h2>Bài tập HSK 1 bài 6 có đáp án</h2>
<p><strong>A. Điền 想, 怎么, 哪儿 hoặc 多少</strong></p>
<ol>
<li>${zh('你的手机号是')}（　）？</li>
<li>${zh('我')}（　）${zh('吃面条儿。')}</li>
<li>${zh('你明天去')}（　）？</li>
<li>${zh('饺子')}（　）${zh('做？')}</li>
</ol>
<p><strong>B. Sắp xếp thành câu</strong></p>
<ol start="5">
<li>${zh('超市')} / ${zh('我')} / ${zh('牛奶')} / ${zh('去')} / ${zh('买')}</li>
<li>${zh('去')} / ${zh('坐车')} / ${zh('妈妈')} / ${zh('医院')}</li>
</ol>
<p><strong>C. Đọc số và dịch</strong></p>
<ol start="7">
<li>Đọc số 119 bằng pinyin.</li>
<li>Tôi không muốn gọi điện.</li>
<li>Bạn đi Bắc Kinh bằng cách nào?</li>
<li>Bố tôi đi siêu thị mua đồ.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('多少')}.</li>
<li>${zh('想')}.</li>
<li>${zh('哪儿')}.</li>
<li>${zh('怎么')}: sủi cảo làm thế nào.</li>
<li>${zh('我去超市买牛奶。')} Đi trước, mua sau.</li>
<li>${zh('妈妈坐车去医院。')} Lên xe trước, đến nơi sau.</li>
<li>yāo yāo jiǔ. Đây là số cứu hoả ở Trung Quốc.</li>
<li>${zh('我不想打电话。')} Wǒ bù xiǎng dǎ diànhuà.</li>
<li>${zh('你怎么去北京？')} Nǐ zěnme qù Běijīng?</li>
<li>${zh('我爸爸去超市买东西。')} Wǒ bàba qù chāoshì mǎi dōngxi.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Khi nào số 1 đọc là yāo?</h3>
<p>Khi đọc dãy số rời: số điện thoại, số phòng, số xe. Khi đếm hoặc nói số lượng thì vẫn là yī.</p>
<h3>Sách của tôi bài 6 là "Tôi biết nói tiếng Trung Quốc"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD6}">bài 6 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-7">bài 7: ${zh('我晚上六点半下班')}</a> để nói giờ, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-5">bài 5</a>. Bài tập tương tác nằm ở <a href="${LESSON6}">trang bài 6</a> và các bài khác trong <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai7 = `
<p><strong>HSK 1 bài 7</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我晚上六点半下班')}, nghĩa là "Tôi tan làm lúc 6 rưỡi tối". Học xong bạn hỏi được mấy giờ, kể lịch trong ngày và rủ bạn đi chơi. Dưới đây là từ trọng tâm, 4 điểm ngữ pháp, bảng nói giờ, hội thoại mẫu và 10 câu bài tập có đáp án.</p>

<h2>Từ vựng trọng tâm HSK 1 bài 7</h2>
<h3>Giờ và buổi trong ngày</h3>
${vocab([
    ['点', 'diǎn', 'giờ (mấy giờ)'],
    ['分', 'fēn', 'phút'],
    ['半', 'bàn', 'rưỡi'],
    ['现在', 'xiànzài', 'bây giờ'],
    ['早上', 'zǎoshang', 'sáng sớm'],
    ['上午', 'shàngwǔ', 'buổi sáng'],
    ['中午', 'zhōngwǔ', 'buổi trưa'],
    ['下午', 'xiàwǔ', 'buổi chiều'],
    ['晚上', 'wǎnshang', 'buổi tối']
  ])}
<h3>Việc trong ngày</h3>
${vocab([
    ['上课', 'shàngkè', 'vào học'],
    ['下课', 'xiàkè', 'tan học'],
    ['下班', 'xiàbān', 'tan làm'],
    ['看', 'kàn', 'xem'],
    ['电影', 'diànyǐng', 'phim'],
    ['电影院', 'diànyǐngyuàn', 'rạp chiếu phim'],
    ['吧', 'ba', 'nhé, đi'],
    ['呢', 'ne', 'từ đệm cuối câu']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('上')} là lên, ${zh('下')} là xuống. "Lên lớp" ${zh('上课')} là vào học, "xuống lớp" ${zh('下课')} là tan học. ${zh('上午')} là trước giờ trưa, ${zh('下午')} là sau giờ trưa.</p>

<h2>Ngữ pháp: 4 điểm cần nắm</h2>
<h3>1. Nói giờ: 点 rồi tới 分</h3>
${table(['Giờ', 'Tiếng Trung', 'Pinyin'], [
    ['8:00', zh('八点'), 'bā diǎn'],
    ['2:00', zh('两点'), 'liǎng diǎn'],
    ['6:30', zh('六点半'), 'liù diǎn bàn'],
    ['9:05', zh('九点零五分'), 'jiǔ diǎn líng wǔ fēn'],
    ['10:20', zh('十点二十分'), 'shí diǎn èrshí fēn']
  ])}
<p><strong>Bẫy:</strong> 2 giờ là ${zh('两点')}, không nói ${zh('二点')}. Nhưng 12 giờ vẫn là ${zh('十二点')}. Hỏi giờ: ${zh('现在几点？')} Xiànzài jǐ diǎn?</p>
<h3>2. Buổi đứng trước giờ</h3>
<p>Tiếng Việt nói "6 rưỡi <strong>tối</strong>", tiếng Trung đảo lại: ${zh('晚上六点半')}, tối trước, giờ sau. Vẫn là nguyên tắc từ lớn đến nhỏ như khi nói <a href="/bai-viet/hsk-1-bai-5">ngày tháng ở bài 5</a>.</p>
<h3>3. Thời gian đứng trước động từ</h3>
<p>${zh('我八点上课。')} Wǒ bā diǎn shàngkè. (Tôi vào học lúc 8 giờ.) Câu ${zh('我上课八点')} là ghép theo tiếng Việt, sai. Phó từ như ${zh('也')}, ${zh('都')} cũng đứng trước động từ: ${zh('我也八点上课。')}</p>
<h3>4. 吧 để rủ, 呢 để nhấn</h3>
<ul>
<li>${zh('我们去看电影吧。')} Wǒmen qù kàn diànyǐng ba. (Mình đi xem phim đi.) Thêm ${zh('吧')} nghe mềm hơn ra lệnh.</li>
<li>${zh('现在六点，他没下班呢。')} Xiànzài liù diǎn, tā méi xiàbān ne. (Bây giờ 6 giờ, anh ấy chưa tan làm đâu.) ${zh('呢')} ở đây nhấn sự thật, không phải để hỏi.</li>
</ul>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 7.</p>
${dialogue([
    ['A', '你今天几点下班？', 'Nǐ jīntiān jǐ diǎn xiàbān?', 'Hôm nay mấy giờ bạn tan làm?'],
    ['B', '我晚上六点半下班。', 'Wǒ wǎnshang liù diǎn bàn xiàbān.', 'Tôi tan làm lúc 6 rưỡi tối.'],
    ['A', '我们去看电影吧！', 'Wǒmen qù kàn diànyǐng ba!', 'Mình đi xem phim đi!'],
    ['B', '好！几点的电影？', 'Hǎo! Jǐ diǎn de diànyǐng?', 'Được! Phim mấy giờ?'],
    ['A', '八点的。电影院在超市那儿。', 'Bā diǎn de. Diànyǐngyuàn zài chāoshì nàr.', 'Phim 8 giờ. Rạp ở chỗ siêu thị.']
  ])}

<h2>Bài tập HSK 1 bài 7 có đáp án</h2>
<p><strong>A. Viết giờ bằng chữ Hán</strong></p>
<ol>
<li>2:30</li>
<li>7:00 sáng</li>
<li>12:15</li>
<li>9 rưỡi tối</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="5">
<li>${zh('我下班五点。')}</li>
<li>${zh('现在二点。')}</li>
<li>${zh('他六点半晚上吃饭。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Bây giờ mấy giờ?</li>
<li>Chiều nay 3 giờ tôi tan học.</li>
<li>Ngày mai mình đi siêu thị đi!</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('两点半')} liǎng diǎn bàn.</li>
<li>${zh('早上七点')} zǎoshang qī diǎn.</li>
<li>${zh('十二点十五分')} shí'èr diǎn shíwǔ fēn.</li>
<li>${zh('晚上九点半')} wǎnshang jiǔ diǎn bàn.</li>
<li>Sai. ${zh('我五点下班。')} Giờ đứng trước động từ.</li>
<li>Sai. ${zh('现在两点。')}</li>
<li>Sai. ${zh('他晚上六点半吃饭。')} Buổi đứng trước giờ.</li>
<li>${zh('现在几点？')} Xiànzài jǐ diǎn?</li>
<li>${zh('我今天下午三点下课。')} Wǒ jīntiān xiàwǔ sān diǎn xiàkè.</li>
<li>${zh('我们明天去超市吧！')} Wǒmen míngtiān qù chāoshì ba!</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>早上 và 上午 khác gì nhau?</h3>
<p>${zh('早上')} là sáng sớm, khoảng lúc ngủ dậy và ăn sáng. ${zh('上午')} là quãng làm việc buổi sáng, tới trước trưa.</p>
<h3>Sách của tôi bài 7 là "Hôm nay là ngày mấy?"</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD7}">bài 7 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON8}">bài 8: ${zh('我爸爸也在医院工作')}</a> (Bố tôi cũng làm việc ở bệnh viện), hoặc ôn lại <a href="/bai-viet/hsk-1-bai-6">bài 6</a>. Bài tập tương tác nằm ở <a href="${LESSON7}">trang bài 7</a> và các bài khác trong <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'viet-hsk-3', cover: 'viet-hsk-3.jpg', category: TIPS,
    title: 'Viết HSK 3: cách nhìn tranh đặt câu theo từ cho sẵn',
    seoTitle: 'Viết HSK 3: cách nhìn tranh đặt câu theo từ cho sẵn',
    description: 'Viết HSK 3 theo đề mới: 4 bước nhìn tranh đặt câu, 5 khung câu an toàn, 4 lỗi hay mất điểm và 8 đề luyện có câu mẫu, pinyin, nghĩa tiếng Việt.',
    focusKeyword: 'viết HSK 3', coverAlt: 'Cách làm phần viết HSK 3: nhìn tranh đặt câu', content: vietTranh,
    art: { badge: 'Chinh phục HSK 3', title: ['Viết HSK 3', 'Nhìn tranh đặt câu'], sub: '4 bước · 5 khung câu · 8 đề luyện', hanzi: '写' }
  },
  {
    slug: 'sap-xep-cau-hsk-3', cover: 'sap-xep-cau-hsk-3.jpg', category: TIPS,
    title: 'Sắp xếp câu HSK 3: quy tắc trật tự từ và 20 câu luyện',
    seoTitle: 'Sắp xếp câu HSK 3: quy tắc trật tự từ và 20 câu luyện',
    description: 'Sắp xếp câu HSK 3 không còn rối: một công thức trật tự từ, 4 quy tắc, cách làm 3 bước và 20 câu luyện có đáp án. Có lưu ý về đề HSK 3.0 mới.',
    focusKeyword: 'sắp xếp câu HSK 3', coverAlt: 'Quy tắc sắp xếp câu HSK 3 và 20 câu luyện', content: sapXep,
    art: { badge: 'Chinh phục HSK 3', title: ['Sắp xếp câu', 'HSK 3'], sub: '1 công thức · 4 quy tắc · 20 câu luyện', hanzi: '句' }
  },
  {
    slug: 'phan-biet-you-va-zai', cover: 'phan-biet-you-va-zai.jpg', category: GRAMMAR,
    title: 'Phân biệt 又 và 再: đã lặp lại hay sẽ lặp lại?',
    seoTitle: 'Phân biệt 又 và 再: mẹo nhớ nhanh, bài tập có đáp án',
    description: 'Phân biệt 又 và 再 trong tiếng Trung: việc đã lặp lại dùng 又, chưa lặp lại dùng 再. Có bảng so sánh, 2 cái bẫy hay gặp và 10 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 又 và 再', coverAlt: 'Phân biệt 又 và 再 trong tiếng Trung', content: youZai,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '又 và 再'], sub: 'Mẹo nhớ · 2 cái bẫy · 10 câu bài tập', hanzi: '又' }
  },
  {
    slug: 'hsk-1-bai-6', cover: 'hsk-1-bai-6.jpg', category: HSK1, order: 6,
    title: 'HSK 1 bài 6 (3.0): 你的手机号是多少 (Số điện thoại của bạn là bao nhiêu) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 6 (3.0) 你的手机号是多少: từ vựng, bài tập',
    description: 'HSK 1 bài 6 giáo trình 3.0 你的手机号是多少: hỏi số điện thoại, dùng 想 và 怎么. Có từ vựng, ngữ pháp, hội thoại và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 6', coverAlt: 'HSK 1 bài 6 giáo trình 3.0: 你的手机号是多少, số điện thoại của bạn là bao nhiêu', content: bai6,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 6:', '你的手机号是多少'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '手' }
  },
  {
    slug: 'hsk-1-bai-7', cover: 'hsk-1-bai-7.jpg', category: HSK1, order: 7,
    title: 'HSK 1 bài 7 (3.0): 我晚上六点半下班 (Tôi tan làm lúc 6 rưỡi tối) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 7 (3.0) 我晚上六点半下班: từ vựng, bài tập',
    description: 'HSK 1 bài 7 giáo trình 3.0 我晚上六点半下班: cách nói giờ, kể lịch trong ngày, rủ bạn với 吧. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 7', coverAlt: 'HSK 1 bài 7 giáo trình 3.0: 我晚上六点半下班, tôi tan làm lúc 6 rưỡi tối', content: bai7,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 7:', '我晚上六点半下班'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '点' }
  }
];

module.exports = { posts, categories: [] };
