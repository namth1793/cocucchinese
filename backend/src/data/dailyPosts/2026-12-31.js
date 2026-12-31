/** Ngày 31/12/2026: seri Chinh phục HSK 3 ngày 6 (ngữ pháp HSK 3 tổng hợp, câu chữ 把, 一点儿 và 有点儿) + bài viết theo bài học HSK 1 bài 12, 13. */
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
const LESSON12 = '/lessons/c8d531b3-a9cc-4539-99f3-7f3d7f164ae7';
const LESSON13 = '/lessons/84092938-af40-4d72-bea3-5bacf38cd4d2';
const LESSON14 = '/lessons/ccaf15ea-4ebd-4848-8c82-9728dbffc8ae';
const OLD12 = '/lessons/e6743761-e020-42ec-98f5-d6baa42f9806';
const OLD13 = '/lessons/7761caa0-41f1-46c3-8206-23ea1fc83aaf';

const nguPhap = `
<p><strong>Ngữ pháp HSK 3</strong> trong đề cương mới (HSK 3.0, bản 2025) có khoảng 96 điểm. Nghe nhiều, nhưng gom lại chỉ còn 6 nhóm, và nhiều điểm bạn đã biết từ HSK 2. Bài này xếp các mẫu cần dùng nhất theo nhóm, mỗi mẫu một ví dụ có pinyin, cuối bài có 15 câu kiểm tra kèm đáp án.</p>
<p>Danh sách đối chiếu từ hai nguồn cùng dựa trên đề cương 2025: <a href="https://mandarintemple.com/chinese-grammar/3/">Mandarin Temple</a> (tiếng Anh) và <a href="https://prepedu.com/th/blog/hsk-3-grammar">Prep</a> (tiếng Thái), xem ngày 31/12/2026. Ví dụ do HSK 360 tự viết.</p>

<h2>Nhóm 1: từ nối hai vế câu</h2>
${table(['Mẫu', 'Nghĩa', 'Ví dụ'], [
    [zh('虽然…可是…'), 'tuy... nhưng...', zh('虽然很累，可是很开心。')],
    [zh('如果…就…'), 'nếu... thì...', zh('如果下雨，我就不去。')],
    [zh('只要…就…'), 'chỉ cần... là...', zh('只要努力，就能学好。')],
    [zh('只有…才…'), 'chỉ có... mới...', zh('只有你去，他才去。')],
    [zh('不但…而且…'), 'không những... mà còn...', zh('她不但聪明，而且很努力。')],
    [zh('一边…一边…'), 'vừa... vừa... (hai việc)', zh('他一边走一边唱。')],
    [zh('又…又…'), 'vừa... vừa... (hai tính chất)', zh('苹果又大又甜。')],
    [zh('为了…'), 'để, vì', zh('为了健康，我每天跑步。')]
  ])}
<p><strong>Bẫy:</strong> ${zh('只要')} đi với ${zh('就')}, ${zh('只有')} đi với ${zh('才')}. Đảo lại là sai. Chi tiết ở bài <a href="/bai-viet/phan-biet-cai-va-jiu">phân biệt ${zh('才')} và ${zh('就')}</a>.</p>

<h2>Nhóm 2: câu chữ 把 và câu chữ 被</h2>
<ul>
<li>${zh('我把门关上了。')} Wǒ bǎ mén guānshang le. (Tôi đóng cửa lại rồi.) Người làm đứng đầu.</li>
<li>${zh('我的自行车被弟弟骑走了。')} Wǒ de zìxíngchē bèi dìdi qízǒu le. (Xe đạp của tôi bị em trai đi mất rồi.) Vật bị tác động đứng đầu.</li>
</ul>
<p>Cả hai đều cần có kết quả sau động từ. Học kỹ ở bài <a href="/bai-viet/cau-chu-ba-trong-tieng-trung">câu chữ ${zh('把')}</a>.</p>

<h2>Nhóm 3: bổ ngữ, phần đứng sau động từ</h2>
${table(['Loại', 'Mẫu', 'Ví dụ'], [
    ['Kết quả', 'động từ + ' + zh('到, 住, 走, 上'), zh('我找到手机了。')],
    ['Làm nổi hay không', 'động từ + ' + zh('得 / 不') + ' + kết quả', zh('太多了，我吃不完。')],
    ['Bắt đầu', 'động từ + ' + zh('起来'), zh('她笑起来了。')],
    ['Làm tiếp', 'động từ + ' + zh('下去'), zh('请说下去。')],
    ['Mức độ', 'tính từ + ' + zh('极了 / 得很'), zh('好吃极了！')]
  ])}
<p><strong>Bẫy:</strong> ${zh('吃不完')} (ăn không hết nổi) khác ${zh('没吃完')} (chưa ăn hết). Ôn phần nền ở bài học <a href="/lessons/20314d28-ff9c-4412-a4b3-57db758250e5">bổ ngữ kết quả ${zh('完, 好, 错, 懂')}</a>.</p>

<h2>Nhóm 4: câu so sánh</h2>
<ul>
<li>${zh('今天比昨天更冷。')} Jīntiān bǐ zuótiān gèng lěng. (Hôm nay còn lạnh hơn hôm qua.)</li>
<li>${zh('我跟他一样高。')} Wǒ gēn tā yíyàng gāo. (Tôi cao bằng anh ấy.)</li>
<li>${zh('我比他早来十分钟。')} Wǒ bǐ tā zǎo lái shí fēnzhōng. (Tôi đến sớm hơn anh ấy 10 phút.)</li>
</ul>
<p><strong>Bẫy:</strong> không nói ${zh('比昨天很冷')}. Trong câu có ${zh('比')} chỉ dùng ${zh('更')} hoặc ${zh('还')}. Xem lại bài học <a href="/lessons/0f5e42bd-79f8-4c09-a6d3-9dae4e63e01e">câu so sánh với ${zh('比')}</a>.</p>

<h2>Nhóm 5: khung cố định, học thuộc là dùng</h2>
${table(['Khung', 'Nghĩa', 'Ví dụ'], [
    [zh('除了…以外'), 'ngoài...', zh('除了他以外，大家都来了。')],
    [zh('越来越…'), 'ngày càng...', zh('天气越来越热。')],
    [zh('越…越…'), 'càng... càng...', zh('他越说越快。')],
    [zh('对…来说'), 'đối với...', zh('对我来说，这很难。')],
    [zh('从…起'), 'từ... trở đi', zh('从明天起，我要早睡。')],
    [zh('一点儿也不…'), 'chẳng... chút nào', zh('这个菜一点儿也不辣。')],
    [zh('该…了'), 'đến lúc phải...', zh('十点了，该睡觉了。')]
  ])}

<h2>Nhóm 6: từ nhỏ mà hay nhầm</h2>
<p>Nhóm này ăn điểm ở câu điền từ. Mỗi cặp đã có một bài riêng:</p>
<ul>
<li><a href="/bai-viet/phan-biet-you-va-zai">${zh('又')} và ${zh('再')}</a>: đã lặp lại hay sẽ lặp lại.</li>
<li><a href="/bai-viet/phan-biet-haishi-va-huozhe">${zh('还是')} và ${zh('或者')}</a>: hỏi hay kể.</li>
<li><a href="/bai-viet/phan-biet-yidianr-va-youdianr">${zh('一点儿')} và ${zh('有点儿')}</a>: đứng sau hay đứng trước.</li>
<li><a href="/bai-viet/phan-biet-gang-va-gangcai">${zh('刚')} và ${zh('刚才')}</a>: vừa mới hay lúc nãy.</li>
</ul>

<h2>15 câu kiểm tra ngữ pháp HSK 3</h2>
<p><strong>A. Điền từ:</strong> ${zh('才, 就, 越, 被, 把, 比, 除了, 对')}</p>
<ol>
<li>${zh('只要你来，我')}（　）${zh('高兴。')}</li>
<li>${zh('只有多听，')}（　）${zh('能听懂。')}</li>
<li>${zh('请')}（　）${zh('书放在桌子上。')}</li>
<li>${zh('蛋糕')}（　）${zh('妹妹吃完了。')}</li>
<li>${zh('雨')}（　）${zh('下越大。')}</li>
<li>（　）${zh('汉语以外，她还会说英语。')}</li>
<li>${zh('哥哥')}（　）${zh('我大三岁。')}</li>
<li>（　）${zh('他来说，时间最重要。')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="9">
<li>${zh('这件衣服比那件很贵。')}</li>
<li>${zh('我把作业写。')}</li>
<li>${zh('他一边高一边帅。')}</li>
<li>${zh('作业太多了，我写不完。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="13">
<li>Tiếng Trung của bạn ngày càng tốt.</li>
<li>Nếu bạn bận thì tôi đi một mình.</li>
<li>Bộ phim này chẳng hay chút nào.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('就')}: đi với ${zh('只要')}.</li>
<li>${zh('才')}: đi với ${zh('只有')}.</li>
<li>${zh('把')}: đặt quyển sách lên bàn.</li>
<li>${zh('被')}: bánh bị em ăn hết.</li>
<li>${zh('越')}: càng mưa càng to.</li>
<li>${zh('除了')}.</li>
<li>${zh('比')}.</li>
<li>${zh('对')}.</li>
<li>Sai. ${zh('这件衣服比那件更贵。')}</li>
<li>Sai. ${zh('我把作业写完了。')} Thiếu kết quả.</li>
<li>Sai. ${zh('他又高又帅。')} Hai tính chất thì dùng ${zh('又…又…')}.</li>
<li>Đúng: nhiều quá, viết không hết nổi.</li>
<li>${zh('你的汉语越来越好。')}</li>
<li>${zh('如果你忙，我就一个人去。')}</li>
<li>${zh('这个电影一点儿也不好看。')}</li>
</ol>
<p>Đúng từ 12 câu là ổn. Sai ở nhóm nào thì quay lại đúng nhóm đó, đừng học lại từ đầu.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Học ngữ pháp theo thứ tự nào?</h3>
<p>Nhóm 1 trước vì gặp ở cả nghe, đọc, viết, nói. Rồi đến nhóm 3, nhóm 2. Nhóm 5 mỗi ngày học thuộc một khung.</p>
<h3>Bản cũ và bản mới khác nhiều không?</h3>
<p>Phần lớn mẫu quen vẫn còn: ${zh('把, 被, 越来越, 除了')}. Khác nhiều hơn ở số từ vựng và dạng đề, xem <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a>.</p>
<h3>Có đề nào hỏi thẳng ngữ pháp không?</h3>
<p>Không có phần thi riêng. Ngữ pháp nằm trong <a href="/bai-viet/bai-tap-dien-tu-hsk-3">câu điền từ</a>, <a href="/bai-viet/viet-hsk-3">câu viết theo tranh</a> và bài nói. Học theo từng bài thì vào <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const ba = `
<p><strong>Câu chữ 把</strong> dùng khi bạn muốn nói mình <em>làm gì đó với một vật, và vật đó thay đổi ra sao</em>: đóng cửa lại, để sách lên bàn, uống hết cốc nước. Nhớ một công thức, thêm một câu hỏi thử là bạn viết đúng gần hết. Bài này có công thức, 3 kiểu hay gặp, 5 lỗi của người Việt và 12 câu bài tập có đáp án.</p>

<h2>Công thức câu chữ 把</h2>
<p><strong>Ai + ${zh('把')} + vật + động từ + kết quả</strong></p>
<p>${zh('我把牛奶喝完了。')} Wǒ bǎ niúnǎi hēwán le. (Tôi uống hết sữa rồi.)</p>
<p><strong>Mẹo nhớ:</strong> tiếng Việt miền Bắc hay nói "đem cái này cất đi", "lấy sách để lên bàn". ${zh('把')} chính là chữ "đem", "lấy" đó: lấy vật lên trước, rồi mới nói làm gì nó.</p>
<p><strong>Câu hỏi thử:</strong> "Rồi vật đó ra sao?" Trả lời được (hết rồi, sạch rồi, lên bàn rồi) thì dùng ${zh('把')}. Không trả lời được thì nói câu thường.</p>

<h2>3 kiểu hay gặp ở HSK 3</h2>
<h3>Kiểu 1: để vật vào chỗ nào</h3>
<p>${zh('请把手机放在桌子上。')} Qǐng bǎ shǒujī fàng zài zhuōzi shang. (Hãy để điện thoại lên bàn.)</p>
<h3>Kiểu 2: đưa vật cho ai</h3>
<p>${zh('他把钥匙给我了。')} Tā bǎ yàoshi gěi wǒ le. (Anh ấy đưa chìa khoá cho tôi rồi.)</p>
<h3>Kiểu 3: làm vật thay đổi</h3>
<p>${zh('妈妈把房间打扫干净了。')} Māma bǎ fángjiān dǎsǎo gānjìng le. (Mẹ dọn phòng sạch rồi.)</p>

<h2>5 lỗi người Việt hay mắc</h2>
${table(['Sai', 'Đúng', 'Vì sao'], [
    [zh('我把衣服洗。'), zh('我把衣服洗干净了。'), 'Thiếu kết quả'],
    [zh('我把作业没写完。'), zh('我没把作业写完。'), zh('没, 不, 别') + ' đứng trước ' + zh('把')],
    [zh('你把门应该关上。'), zh('你应该把门关上。'), zh('应该, 想, 能') + ' đứng trước ' + zh('把')],
    [zh('我把一本书看完了。'), zh('我把那本书看完了。'), 'Phải là vật hai bên đều biết'],
    [zh('我把他喜欢。'), zh('我喜欢他。'), 'Thích, biết, có, thấy không dùng ' + zh('把')]
  ])}

<h2>Khi nào bắt buộc, khi nào tuỳ ý?</h2>
<p><strong>Bắt buộc</strong> khi có vật và có chỗ đặt: nói ${zh('我把书放在桌子上')}, không nói ${zh('我放书在桌子上')}. Đây là lỗi dịch từng chữ từ câu "tôi để sách trên bàn".</p>
<p><strong>Tuỳ ý</strong> khi chỉ có kết quả: ${zh('我喝完牛奶了')} và ${zh('我把牛奶喝完了')} đều đúng. Câu sau nhấn vào chuyện "cốc sữa hết rồi".</p>

<h2>Hội thoại dọn nhà</h2>
<p>Đoạn này do HSK 360 tự viết. Mỗi câu có ${zh('把')}, bạn thử hỏi "rồi vật đó ra sao?".</p>
${dialogue([
    ['A', '客人要来了，快把衣服放好！', 'Kèrén yào lái le, kuài bǎ yīfu fànghǎo!', 'Khách sắp đến rồi, mau cất quần áo đi!'],
    ['B', '我已经把衣服放在床上了。', 'Wǒ yǐjīng bǎ yīfu fàng zài chuáng shang le.', 'Anh để quần áo lên giường rồi.'],
    ['A', '那你把蛋糕拿出来吧。', 'Nà nǐ bǎ dàngāo ná chūlái ba.', 'Thế anh lấy bánh ra đi.'],
    ['B', '对不起，我把蛋糕吃完了。', 'Duìbuqǐ, wǒ bǎ dàngāo chīwán le.', 'Xin lỗi, anh ăn hết bánh rồi.']
  ])}

<h2>Bài tập câu chữ 把 có đáp án</h2>
<p><strong>A. Đổi sang câu có 把</strong></p>
<ol>
<li>${zh('我吃完了苹果。')}</li>
<li>${zh('他关上了电视。')}</li>
<li>${zh('姐姐洗干净了杯子。')}</li>
<li>${zh('我没找到钥匙。')} (Đổi được không?)</li>
</ol>
<p><strong>B. Sắp xếp thành câu</strong></p>
<ol start="5">
<li>${zh('把')} / ${zh('放在')} / ${zh('请')} / ${zh('椅子上')} / ${zh('衣服')}</li>
<li>${zh('没')} / ${zh('我')} / ${zh('那本书')} / ${zh('看完')} / ${zh('把')}</li>
<li>${zh('给')} / ${zh('照片')} / ${zh('把')} / ${zh('你')} / ${zh('老师')} / ${zh('吧')}</li>
</ol>
<p><strong>C. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="8">
<li>${zh('别把这件事告诉他。')}</li>
<li>${zh('我把汉语学习。')}</li>
<li>${zh('他把我的名字写错了。')}</li>
</ol>
<p><strong>D. Dịch sang tiếng Trung</strong></p>
<ol start="11">
<li>Hãy đóng cửa sổ lại.</li>
<li>Tôi để quên điện thoại ở nhà rồi.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('我把苹果吃完了。')}</li>
<li>${zh('他把电视关上了。')}</li>
<li>${zh('姐姐把杯子洗干净了。')}</li>
<li>Không nên đổi. Chưa tìm thấy thì chìa khoá chưa có gì thay đổi, nói câu thường là tự nhiên nhất.</li>
<li>${zh('请把衣服放在椅子上。')}</li>
<li>${zh('我没把那本书看完。')}</li>
<li>${zh('你把照片给老师吧。')}</li>
<li>Đúng. ${zh('别')} đứng trước ${zh('把')}.</li>
<li>Sai. ${zh('我学习汉语。')} Không có kết quả gì với "tiếng Trung".</li>
<li>Đúng: tên tôi bị viết sai.</li>
<li>${zh('请把窗户关上。')} Qǐng bǎ chuānghu guānshang.</li>
<li>${zh('我把手机忘在家里了。')} Wǒ bǎ shǒujī wàng zài jiā li le.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Mẫu này học ở HSK mấy?</h3>
<p>Ở HSK 3. Trong đề, bạn gặp nó khi nghe lời nhờ vả, khi điền từ và khi viết câu theo tranh.</p>
<h3>把 và 被 khác nhau thế nào?</h3>
<p>${zh('把')}: người làm đứng đầu, ${zh('弟弟把蛋糕吃了')} (em ăn cái bánh rồi). ${zh('被')}: vật đứng đầu, ${zh('蛋糕被弟弟吃了')} (bánh bị em ăn rồi). Cùng một chuyện, khác chỗ nhìn.</p>
<h3>Luyện tiếp ở đâu?</h3>
<p>Làm <a href="/bai-viet/sap-xep-cau-hsk-3">20 câu sắp xếp HSK 3</a>, xem <a href="/bai-viet/ngu-phap-hsk-3">ngữ pháp HSK 3 tổng hợp</a>, hoặc học theo bài ở <a href="${HSK3}">khoá HSK 3</a>.</p>
`;

const dianr = `
<p>"Hơi đắt" và "đắt hơn một chút" nghe na ná, nhưng tiếng Trung dùng hai từ khác nhau, đứng ở hai chỗ khác nhau. Cách nhanh nhất để <strong>phân biệt 一点儿 và 有点儿</strong> là nhìn vị trí: ${zh('有点儿')} đứng <strong>trước</strong> tính từ, ${zh('一点儿')} đứng <strong>sau</strong>. Bài này có bảng so sánh, 4 cái bẫy và 12 câu bài tập có đáp án.</p>

<h2>Bảng phân biệt 一点儿 và 有点儿</h2>
${table(['', '有点儿 yǒudiǎnr', '一点儿 yìdiǎnr'], [
    ['Đứng ở đâu', 'Trước tính từ', 'Sau tính từ, hoặc trước danh từ'],
    ['Nghĩa', 'hơi (có ý không vừa lòng)', 'một chút, một ít'],
    ['Với tính từ', zh('有点儿贵') + ' hơi đắt', zh('便宜一点儿') + ' rẻ hơn một chút'],
    ['Với danh từ', 'Không dùng', zh('一点儿水') + ' một ít nước']
  ])}
<p><strong>Mẹo nhớ:</strong> thấy áo "hơi đắt" (${zh('有点儿贵')}) thì trả giá "rẻ hơn chút đi" (${zh('便宜一点儿吧')}). Chê trước, xin sau. Chê dùng ${zh('有点儿')}, xin dùng ${zh('一点儿')}.</p>

<h2>有点儿: hơi, và không vui lắm</h2>
<ul>
<li>${zh('今天有点儿冷。')} Jīntiān yǒudiǎnr lěng. (Hôm nay hơi lạnh.)</li>
<li>${zh('我有点儿累。')} Wǒ yǒudiǎnr lèi. (Tôi hơi mệt.)</li>
</ul>
<p>Vì có ý chê nên ít ai nói ${zh('有点儿漂亮')} hay ${zh('有点儿好吃')}. Khen thì dùng ${zh('很')} hoặc ${zh('挺…的')}.</p>

<h2>一点儿: một ít, hoặc hơn một chút</h2>
<ul>
<li>Trước danh từ: ${zh('我想喝一点儿水。')} Wǒ xiǎng hē yìdiǎnr shuǐ. (Tôi muốn uống chút nước.)</li>
<li>Sau tính từ, để so sánh: ${zh('这件比那件大一点儿。')} Zhè jiàn bǐ nà jiàn dà yìdiǎnr. (Cái này to hơn cái kia một chút.)</li>
<li>Sau tính từ, để yêu cầu: ${zh('请说慢一点儿。')} Qǐng shuō màn yìdiǎnr. (Nói chậm một chút ạ.)</li>
</ul>
<p>Khi nói nhanh, người ta hay bỏ ${zh('一')}: ${zh('喝点儿水，慢点儿')}.</p>

<h2>4 cái bẫy hay gặp</h2>
<h3>Bẫy 1: 一点儿 đứng trước tính từ</h3>
<p>${zh('今天一点儿冷')} là sai. Phải nói ${zh('今天有点儿冷')}. Đây là lỗi nhiều nhất, vì tiếng Việt nói "một chút lạnh" cũng xuôi tai.</p>
<h3>Bẫy 2: 有点儿 có thể là "có một ít"</h3>
<p>${zh('杯子里有点儿水。')} (Trong cốc có chút nước.) Ở đây là ${zh('有')} cộng ${zh('一点儿')} bỏ chữ ${zh('一')}, nên theo sau là danh từ.</p>
<h3>Bẫy 3: 有一点儿 là phe nào?</h3>
<p>${zh('有一点儿冷')} cũng là "hơi lạnh", cùng nghĩa với ${zh('有点儿冷')}. Nhìn chữ ${zh('有')} mà nhận phe.</p>
<h3>Bẫy 4: 一点儿也不 là "chẳng chút nào"</h3>
<p>${zh('我一点儿也不累。')} Wǒ yìdiǎnr yě bú lèi. (Tôi chẳng mệt chút nào.) Có ${zh('也不')} hoặc ${zh('都不')} thì ${zh('一点儿')} được đứng trước.</p>

<h2>Hội thoại mua áo</h2>
<p>Đoạn này do HSK 360 tự viết. Đếm xem mỗi từ xuất hiện mấy lần.</p>
${dialogue([
    ['A', '这件衣服有点儿大，有小一点儿的吗？', 'Zhè jiàn yīfu yǒudiǎnr dà, yǒu xiǎo yìdiǎnr de ma?', 'Cái áo này hơi to, có cái nhỏ hơn chút không?'],
    ['B', '有，这件小一点儿。', 'Yǒu, zhè jiàn xiǎo yìdiǎnr.', 'Có, cái này nhỏ hơn một chút.'],
    ['A', '多少钱？三百？有点儿贵，便宜一点儿吧。', 'Duōshao qián? Sānbǎi? Yǒudiǎnr guì, piányi yìdiǎnr ba.', 'Bao nhiêu? Ba trăm? Hơi đắt, rẻ hơn chút đi.'],
    ['B', '一点儿也不贵！', 'Yìdiǎnr yě bú guì!', 'Chẳng đắt chút nào!']
  ])}

<h2>Bài tập có đáp án</h2>
<p><strong>A. Điền 有点儿 hoặc 一点儿</strong></p>
<ol>
<li>${zh('这个菜')}（　）${zh('辣。')}</li>
<li>${zh('我会说')}（　）${zh('汉语。')}</li>
<li>${zh('你能快')}（　）${zh('吗？')}</li>
<li>${zh('他今天')}（　）${zh('不高兴。')}</li>
<li>${zh('我比姐姐高')}（　）。</li>
<li>${zh('这个问题')}（　）${zh('也不难。')}</li>
<li>${zh('我的头')}（　）${zh('疼。')}</li>
<li>${zh('桌子上还有')}（　）${zh('面包，你吃吧。')}</li>
</ol>
<p><strong>B. Dịch sang tiếng Trung</strong></p>
<ol start="9">
<li>Cà phê này hơi ngọt.</li>
<li>Bạn đến sớm một chút nhé.</li>
<li>Tôi muốn mua ít hoa quả.</li>
<li>Hôm nay nóng hơn hôm qua một chút.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('有点儿')}: trước tính từ, ý chê.</li>
<li>${zh('一点儿')}: trước danh từ.</li>
<li>${zh('一点儿')}: sau tính từ, yêu cầu.</li>
<li>${zh('有点儿')}: hơi không vui.</li>
<li>${zh('一点儿')}: so sánh.</li>
<li>${zh('一点儿')}: bẫy 4, có ${zh('也不')}.</li>
<li>${zh('有点儿')}: hơi đau.</li>
<li>${zh('一点儿')}: một ít bánh mì.</li>
<li>${zh('这杯咖啡有点儿甜。')}</li>
<li>${zh('你早一点儿来吧。')}</li>
<li>${zh('我想买一点儿水果。')}</li>
<li>${zh('今天比昨天热一点儿。')}</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Viết 有点 và 有点儿 có khác nhau không?</h3>
<p>Cùng nghĩa. Người miền Bắc Trung Quốc hay cuốn lưỡi nên thêm ${zh('儿')}, miền Nam thường nói ${zh('有点')}.</p>
<h3>一点儿 và 一下 khác gì?</h3>
<p>${zh('一点儿')} là một ít về lượng: ${zh('吃一点儿')} (ăn một ít). ${zh('一下')} là làm một lát, làm thử: ${zh('看一下')} (xem một chút), học ở <a href="/bai-viet/hsk-1-bai-13">HSK 1 bài 13</a>.</p>
<h3>Luyện tiếp ở đâu?</h3>
<p>Cặp từ này bắt đầu học từ <a href="/bai-viet/hsk-1-bai-12">HSK 1 bài 12</a>. Lên HSK 3, bạn làm thêm <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ</a> và xem <a href="/bai-viet/ngu-phap-hsk-3">ngữ pháp HSK 3 tổng hợp</a>.</p>
`;

const bai12 = `
<p><strong>HSK 1 bài 12</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('昨天下雪了')}, nghĩa là "Hôm qua trời có tuyết". Học xong bạn nói được chuyện thời tiết, báo bị ốm và khuyên người khác uống thuốc, nghỉ ngơi. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON12}">bài học tương tác ${zh('昨天下雪了')}</a>.</p>

<h2>Từ vựng HSK 1 bài 12</h2>
<h3>Thời tiết</h3>
${vocab([
    ['天气', 'tiānqì', 'thời tiết'],
    ['天', 'tiān', 'trời, ngày'],
    ['下雨', 'xià yǔ', 'mưa'],
    ['雪', 'xuě', 'tuyết'],
    ['冷', 'lěng', 'lạnh'],
    ['热', 'rè', 'nóng'],
    ['这里', 'zhèlǐ', 'ở đây'],
    ['觉得', 'juéde', 'cảm thấy']
  ])}
<h3>Bị ốm và nghỉ làm</h3>
${vocab([
    ['生病', 'shēngbìng', 'bị ốm'],
    ['看病', 'kànbìng', 'đi khám bệnh'],
    ['药', 'yào', 'thuốc'],
    ['喝', 'hē', 'uống'],
    ['水', 'shuǐ', 'nước'],
    ['公司', 'gōngsī', 'công ty'],
    ['来', 'lái', 'đến'],
    ['回', 'huí', 'về'],
    ['再', 'zài', 'rồi mới, lại'],
    ['有点儿', 'yǒudiǎnr', 'hơi'],
    ['一点儿', 'yìdiǎnr', 'một chút, một ít']
  ])}
<p><strong>Để ý:</strong> uống nước là ${zh('喝水')}, nhưng uống thuốc là ${zh('吃药')} (chī yào), tức là "ăn thuốc".</p>

<h2>Ngữ pháp bài 12: 4 điểm cần nắm</h2>
<h3>1. Nói thời tiết không cần chủ ngữ</h3>
<p>${zh('下雨了！')} Xià yǔ le! (Mưa rồi!) Tiếng Việt nói "trời mưa", tiếng Trung nói thẳng ${zh('下雨')}. Đừng thêm ${zh('它')} (nó) ở đầu câu.</p>
<h3>2. 了 cuối câu: chuyện đã khác trước</h3>
<p>${zh('十二点了，吃午饭吧。')} Shí'èr diǎn le, chī wǔfàn ba. (12 giờ rồi, ăn trưa thôi.) ${zh('了')} giống chữ "rồi". <strong>Bẫy:</strong> câu phủ định dùng ${zh('没')} thì bỏ ${zh('了')}: ${zh('昨天没下雪。')} (Hôm qua không có tuyết.)</p>
<h3>3. 太…了: quá</h3>
<p>${zh('今天太冷了！')} Jīntiān tài lěng le! (Hôm nay lạnh quá!) Hai chữ kẹp tính từ ở giữa. Còn ${zh('不太冷')} là "không lạnh lắm", không có ${zh('了')}.</p>
<h3>4. 有点儿 và 一点儿</h3>
<p>${zh('有点儿')} đứng trước tính từ: ${zh('有点儿冷')} (hơi lạnh). ${zh('一点儿')} đứng trước danh từ: ${zh('喝一点儿水')} (uống chút nước). Muốn hiểu kỹ, xem bài <a href="/bai-viet/phan-biet-yidianr-va-youdianr">phân biệt ${zh('一点儿')} và ${zh('有点儿')}</a>.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 12.</p>
${dialogue([
    ['A', '昨天下雪了，今天太冷了！', 'Zuótiān xià xuě le, jīntiān tài lěng le!', 'Hôm qua có tuyết, hôm nay lạnh quá!'],
    ['B', '我也觉得有点儿冷，我生病了。', 'Wǒ yě juéde yǒudiǎnr lěng, wǒ shēngbìng le.', 'Tôi cũng thấy hơi lạnh, tôi ốm rồi.'],
    ['A', '你去医院看病了吗？', 'Nǐ qù yīyuàn kànbìng le ma?', 'Bạn đi bệnh viện khám chưa?'],
    ['B', '没去。我想喝一点儿热水。', 'Méi qù. Wǒ xiǎng hē yìdiǎnr rè shuǐ.', 'Chưa đi. Tôi muốn uống chút nước nóng.'],
    ['A', '吃药，再睡觉。明天别来公司了。', 'Chī yào, zài shuìjiào. Míngtiān bié lái gōngsī le.', 'Uống thuốc rồi đi ngủ. Mai đừng đến công ty nữa.'],
    ['B', '太好了！', 'Tài hǎo le!', 'Tuyệt quá!']
  ])}
<p>Chữ ${zh('别')} (bié) là "đừng", bạn sẽ gặp lại nhiều ở các bài sau.</p>

<h2>Bài tập HSK 1 bài 12 có đáp án</h2>
<p><strong>A. Điền 有点儿 hoặc 一点儿</strong></p>
<ol>
<li>${zh('今天')}（　）${zh('热。')}</li>
<li>${zh('我想吃')}（　）${zh('水果。')}</li>
<li>${zh('这个杯子')}（　）${zh('贵。')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('它下雨了。')}</li>
<li>${zh('我昨天没去公司了。')}</li>
<li>${zh('这件衣服太大了。')}</li>
<li>${zh('我喝药了。')} (nói về thuốc viên)</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Mưa rồi, chúng ta về nhà thôi.</li>
<li>Hôm qua bố tôi bị ốm.</li>
<li>Thời tiết hôm nay thế nào?</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('有点儿')}: trước tính từ.</li>
<li>${zh('一点儿')}: trước danh từ.</li>
<li>${zh('有点儿')}: hơi đắt.</li>
<li>Sai. ${zh('下雨了。')} Bỏ ${zh('它')}.</li>
<li>Sai. ${zh('我昨天没去公司。')} Có ${zh('没')} thì bỏ ${zh('了')}.</li>
<li>Đúng: cái áo này to quá.</li>
<li>Sai. ${zh('我吃药了。')}</li>
<li>${zh('下雨了，我们回家吧。')} Xià yǔ le, wǒmen huí jiā ba.</li>
<li>${zh('昨天我爸爸生病了。')} Zuótiān wǒ bàba shēngbìng le.</li>
<li>${zh('今天天气怎么样？')} Jīntiān tiānqì zěnmeyàng?</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>了 có phải lúc nào cũng là quá khứ không?</h3>
<p>Không. ${zh('下雨了')} là bây giờ bắt đầu mưa. ${zh('了')} ở cuối câu báo có thay đổi, không chỉ thời quá khứ.</p>
<h3>Sách của tôi bài 12 là "Ngày mai thời tiết thế nào"?</h3>
<p>Đó là giáo trình cũ, cũng nói về thời tiết. Bạn mở <a href="${OLD12}">bài 12 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-13">bài 13: ${zh('请给我一杯茶')}</a>, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-11">bài 11</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai13 = `
<p><strong>HSK 1 bài 13</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('请给我一杯茶')}, nghĩa là "Cho tôi một cốc trà". Học xong bạn vào quán gọi món được, biết xin phép và nhờ vả lịch sự. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON13}">bài học tương tác ${zh('请给我一杯茶')}</a>.</p>

<h2>Từ vựng HSK 1 bài 13</h2>
<h3>Trong quán ăn</h3>
${vocab([
    ['服务员', 'fúwùyuán', 'nhân viên phục vụ'],
    ['先生', 'xiānsheng', 'ông, anh (lịch sự)'],
    ['女士', 'nǚshì', 'bà, chị (lịch sự)'],
    ['杯', 'bēi', 'cốc (lượng từ)'],
    ['茶', 'chá', 'trà'],
    ['早饭', 'zǎofàn', 'bữa sáng'],
    ['面包', 'miànbāo', 'bánh mì'],
    ['鸡蛋', 'jīdàn', 'trứng gà'],
    ['一半', 'yíbàn', 'một nửa'],
    ['卖', 'mài', 'bán']
  ])}
<h3>Nhờ và xin phép</h3>
${vocab([
    ['请', 'qǐng', 'mời, xin'],
    ['给', 'gěi', 'cho, đưa'],
    ['要', 'yào', 'muốn lấy, gọi (món)'],
    ['可以', 'kěyǐ', 'được, có thể'],
    ['坐', 'zuò', 'ngồi'],
    ['一下', 'yíxià', 'một chút'],
    ['再', 'zài', 'thêm lần nữa'],
    ['问题', 'wèntí', 'câu hỏi, vấn đề'],
    ['打电话', 'dǎ diànhuà', 'gọi điện thoại']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('卖')} (bán, mài) chỉ hơn ${zh('买')} (mua, mǎi) phần ${zh('十')} ở trên: có hàng trên đầu thì mới bán được.</p>

<h2>Ngữ pháp bài 13: 4 điểm cần nắm</h2>
<h3>1. 给 + người + đồ</h3>
<p>${zh('请给我一杯茶。')} Qǐng gěi wǒ yì bēi chá. (Cho tôi một cốc trà.) Thứ tự giống hệt tiếng Việt: cho, tôi, một cốc trà. ${zh('问')} (hỏi) cũng đi theo kiểu này: ${zh('我问老师一个问题。')} (Tôi hỏi thầy một câu.)</p>
<h3>2. 可以: xin phép</h3>
<p>${zh('我可以坐这儿吗？')} Wǒ kěyǐ zuò zhèr ma? (Tôi ngồi đây được không?) Đồng ý thì đáp ${zh('可以，请坐！')} ${zh('吗')} luôn ở cuối câu.</p>
<h3>3. Động từ + 一下: làm một chút</h3>
<p>${zh('请等一下。')} Qǐng děng yíxià. (Xin chờ một chút.) Thêm ${zh('一下')} thì lời nhờ nghe nhẹ hẳn. <strong>Bẫy:</strong> ${zh('一下')} đứng sau động từ, không nói ${zh('一下等')}.</p>
<h3>4. Gọi món: 要 hoặc 请给我</h3>
<p>${zh('我要一个面包。')} (Tôi lấy một cái bánh mì.) và ${zh('请给我一个面包。')} đều đúng, câu sau lịch sự hơn. Đừng ghép cả hai thành ${zh('我给要')}. Phục vụ hỏi thêm: ${zh('您还要什么？')} (Anh chị cần gì nữa không ạ?)</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 13.</p>
${dialogue([
    ['A', '先生，您好！请坐。您要什么？', 'Xiānsheng, nín hǎo! Qǐng zuò. Nín yào shénme?', 'Chào anh! Mời ngồi. Anh dùng gì ạ?'],
    ['B', '我看一下。请给我一杯茶。', 'Wǒ kàn yíxià. Qǐng gěi wǒ yì bēi chá.', 'Để tôi xem chút. Cho tôi một cốc trà.'],
    ['A', '您还要什么？', 'Nín hái yào shénme?', 'Anh cần gì nữa không ạ?'],
    ['B', '再要一个面包、两个鸡蛋。', 'Zài yào yí ge miànbāo, liǎng ge jīdàn.', 'Thêm một cái bánh mì, hai quả trứng.'],
    ['A', '好的。您还有问题吗？', 'Hǎo de. Nín hái yǒu wèntí ma?', 'Vâng. Anh còn hỏi gì nữa không ạ?'],
    ['B', '有。我可以在这儿睡一下吗？', 'Yǒu. Wǒ kěyǐ zài zhèr shuì yíxià ma?', 'Có. Tôi ngủ một chút ở đây được không?']
  ])}

<h2>Bài tập HSK 1 bài 13 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('我')} / ${zh('一杯水')} / ${zh('请')} / ${zh('给')}</li>
<li>${zh('坐')} / ${zh('可以')} / ${zh('吗')} / ${zh('我')} / ${zh('这儿')}</li>
<li>${zh('一下')} / ${zh('你')} / ${zh('吧')} / ${zh('休息')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('请给一本书我。')}</li>
<li>${zh('你一下看吧。')}</li>
<li>${zh('我要两杯茶。')}</li>
<li>${zh('这个商店买面包吗？')} (ý là "có bán bánh mì không")</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Tôi hỏi bạn một câu được không?</li>
<li>Mẹ cho em trai một quả táo.</li>
<li>Bạn gọi điện hỏi thử một chút nhé.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('请给我一杯水。')}</li>
<li>${zh('我可以坐这儿吗？')}</li>
<li>${zh('你休息一下吧。')}</li>
<li>Sai. ${zh('请给我一本书。')} Người trước, đồ sau.</li>
<li>Sai. ${zh('你看一下吧。')}</li>
<li>Đúng. Hai cốc dùng ${zh('两')}.</li>
<li>Sai. ${zh('这个商店卖面包吗？')} Bán là ${zh('卖')}.</li>
<li>${zh('我可以问你一个问题吗？')} Wǒ kěyǐ wèn nǐ yí ge wèntí ma?</li>
<li>${zh('妈妈给弟弟一个苹果。')} Māma gěi dìdi yí ge píngguǒ.</li>
<li>${zh('你打电话问一下吧。')} Nǐ dǎ diànhuà wèn yíxià ba.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>可以 và 能 khác nhau thế nào?</h3>
<p>${zh('可以')} nghiêng về được phép, ${zh('能')} nghiêng về đủ sức, đủ điều kiện. Xem bài <a href="/bai-viet/phan-biet-hui-neng-keyi">phân biệt ${zh('会')} ${zh('能')} ${zh('可以')}</a>.</p>
<h3>Sách của tôi bài 13 là "Anh ấy đang học nấu món ăn Trung Quốc"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD13}">bài 13 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON14}">bài 14: ${zh('我看了一个电影')}</a> (Tôi đã xem một bộ phim), hoặc ôn lại <a href="/bai-viet/hsk-1-bai-12">bài 12</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'ngu-phap-hsk-3', cover: 'ngu-phap-hsk-3.jpg', category: GRAMMAR,
    title: 'Ngữ pháp HSK 3 tổng hợp: 6 nhóm cấu trúc, ví dụ và bài tập',
    seoTitle: 'Ngữ pháp HSK 3 tổng hợp (3.0): cấu trúc, ví dụ, bài tập',
    description: 'Ngữ pháp HSK 3 theo đề cương HSK 3.0, gom thành 6 nhóm: từ nối, câu 把 và 被, bổ ngữ, so sánh, khung cố định. Có ví dụ và 15 câu kiểm tra.',
    focusKeyword: 'ngữ pháp HSK 3', coverAlt: 'Ngữ pháp HSK 3 tổng hợp theo đề cương HSK 3.0', content: nguPhap,
    art: { badge: 'Chinh phục HSK 3', title: ['Ngữ pháp HSK 3', 'gom thành 6 nhóm'], sub: 'Cấu trúc · Ví dụ · 15 câu kiểm tra', hanzi: '语' }
  },
  {
    slug: 'cau-chu-ba-trong-tieng-trung', cover: 'cau-chu-ba-trong-tieng-trung.jpg', category: GRAMMAR,
    title: 'Câu chữ 把 trong tiếng Trung: công thức và bài tập có đáp án',
    seoTitle: 'Câu chữ 把 trong tiếng Trung: công thức, bài tập có đáp án',
    description: 'Câu chữ 把 trong tiếng Trung dễ hiểu: một công thức, câu hỏi thử khi nào dùng, 5 lỗi người Việt hay mắc và 12 câu bài tập có đáp án.',
    focusKeyword: 'câu chữ 把', coverAlt: 'Câu chữ 把 trong tiếng Trung: công thức và bài tập', content: ba,
    art: { badge: 'Chinh phục HSK 3', title: ['Câu chữ 把', 'trong tiếng Trung'], sub: 'Công thức · 5 lỗi hay mắc · 12 câu bài tập', hanzi: '把' }
  },
  {
    slug: 'phan-biet-yidianr-va-youdianr', cover: 'phan-biet-yidianr-va-youdianr.jpg', category: GRAMMAR,
    title: 'Phân biệt 一点儿 và 有点儿: "một chút" nào mới đúng?',
    seoTitle: 'Phân biệt 一点儿 và 有点儿: mẹo nhớ, bài tập có đáp án',
    description: 'Phân biệt 一点儿 và 有点儿 bằng một mẹo: 有点儿 đứng trước tính từ, 一点儿 đứng sau. Có bảng so sánh, 4 cái bẫy và 12 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 一点儿 và 有点儿', coverAlt: 'Phân biệt 一点儿 và 有点儿 trong tiếng Trung', content: dianr,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '一点儿 và 有点儿'], sub: 'Mẹo nhớ · 4 cái bẫy · 12 câu bài tập', hanzi: '点' }
  },
  {
    slug: 'hsk-1-bai-12', cover: 'hsk-1-bai-12.jpg', category: HSK1, order: 12,
    title: 'HSK 1 bài 12 (3.0): 昨天下雪了 (Hôm qua trời có tuyết) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 12 (3.0) 昨天下雪了: từ vựng, bài tập',
    description: 'HSK 1 bài 12 giáo trình 3.0 昨天下雪了: nói thời tiết, báo bị ốm, dùng 了 và 太…了. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 12', coverAlt: 'HSK 1 bài 12 giáo trình 3.0: 昨天下雪了, hôm qua trời có tuyết', content: bai12,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 12:', '昨天下雪了'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '雪' }
  },
  {
    slug: 'hsk-1-bai-13', cover: 'hsk-1-bai-13.jpg', category: HSK1, order: 13,
    title: 'HSK 1 bài 13 (3.0): 请给我一杯茶 (Cho tôi một cốc trà) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 13 (3.0) 请给我一杯茶: từ vựng, bài tập',
    description: 'HSK 1 bài 13 giáo trình 3.0 请给我一杯茶: gọi món, xin phép với 可以, nhờ vả với 一下. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 13', coverAlt: 'HSK 1 bài 13 giáo trình 3.0: 请给我一杯茶, cho tôi một cốc trà', content: bai13,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 13:', '请给我一杯茶'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '茶' }
  }
];

module.exports = { posts, categories: [] };
