/** Học HSK 1 theo từng bài (giáo trình 3.0): bài viết cho bài 1, 2, 3. Mỗi bài học trong khoá có 1 bài viết riêng. */
const SERIES = 'Học HSK 1 theo từng bài';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const vocab = (rows) => table(['Chữ Hán', 'Pinyin', 'Nghĩa'], rows.map(([h, p, v]) => [zh(h), p, v]));
const dialogue = (rows) => rows.map(([who, h, p, v]) => `<p><strong>${who}:</strong> ${zh(h)}<br>${p}<br><em>${v}</em></p>`).join('\n');

const COURSE = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const LESSON = {
  1: '/lessons/f01e7b6d-ef6e-4561-9406-3af16235ff4f',
  2: '/lessons/85524bc4-33a3-4e51-b3ee-3b891c195675',
  3: '/lessons/b1194e29-fbee-4fa3-8c8a-ca1571baefdb',
  4: '/lessons/30079c81-730a-48ca-8f0c-6a0321023bd6'
};
// Bài cùng số trong giáo trình cũ (khoá HSK1 2.0), cho người đang cầm sách cũ.
const OLD = {
  1: '/lessons/2f845836-0944-4625-be07-07f45db70957',
  2: '/lessons/5c533b81-d6eb-4f1d-85da-6599094e171f',
  3: '/lessons/4dfa7b46-bcfa-4155-bada-0d2f089a7f9b'
};

const bai1 = `
<p><strong>HSK 1 bài 1</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('你好')}, nghĩa là "Xin chào". Học xong bài này bạn chào được bạn bè, thầy cô, biết nói cảm ơn và tạm biệt. Dưới đây là 11 từ mới, 4 điểm ngữ pháp giải thích dễ hiểu và 10 câu bài tập có đáp án.</p>
<p>Muốn vừa nghe vừa làm bài trên điện thoại, bạn mở <a href="${LESSON[1]}">bài học tương tác ${zh('你好')}</a>, làm xong máy chấm ngay.</p>

<h2>Từ vựng HSK 1 bài 1</h2>
${vocab([
    ['你好', 'nǐ hǎo', 'xin chào'],
    ['好', 'hǎo', 'tốt, khoẻ'],
    ['您', 'nín', 'ngài, ông, bà (kính trọng)'],
    ['你们', 'nǐmen', 'các bạn'],
    ['大家', 'dàjiā', 'mọi người'],
    ['老师', 'lǎoshī', 'thầy giáo, cô giáo'],
    ['学生', 'xuésheng', 'học sinh'],
    ['同学', 'tóngxué', 'bạn học'],
    ['谢谢', 'xièxie', 'cảm ơn'],
    ['不客气', 'bú kèqi', 'đừng khách sáo'],
    ['再见', 'zàijiàn', 'tạm biệt']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('您')} chính là chữ ${zh('你')} (bạn) đặt trên chữ ${zh('心')} (trái tim). Đặt ai lên trên trái tim thì gọi người đó là ${zh('您')}.</p>

<h2>Ngữ pháp HSK 1 bài 1: 4 điểm cần nắm</h2>
<h3>1. Mẫu chào: gọi người đó + 好</h3>
<p>Bạn chỉ cần gọi người nghe rồi thêm ${zh('好')}:</p>
<ul>
<li>${zh('老师好！')} Lǎoshī hǎo! (Em chào thầy/cô!)</li>
<li>${zh('同学们好！')} Tóngxuémen hǎo! (Chào các bạn học!)</li>
<li>${zh('大家好！')} Dàjiā hǎo! (Chào mọi người!)</li>
</ul>
<h3>2. 你 hay 您?</h3>
<p>${zh('你')} dùng với bạn bè, người bằng tuổi hoặc nhỏ hơn. ${zh('您')} dùng với thầy cô, người lớn tuổi, khách hàng. Tiếng Việt có anh, chị, cô, bác; tiếng Trung chỉ cần chọn một trong hai chữ này.</p>
<h3>3. Hậu tố 们: thêm vào là thành số nhiều</h3>
<p>${zh('你')} là bạn, ${zh('你们')} là các bạn. ${zh('老师')} là thầy cô, ${zh('老师们')} là các thầy cô. Chữ ${zh('们')} chỉ đi với người. Riêng ${zh('大家')} đã là "mọi người" nên không thêm ${zh('们')} nữa.</p>
<h3>4. Cảm ơn và đáp lại</h3>
<p>Nghe ${zh('谢谢')} thì đáp ${zh('不客气')}. Muốn nói rõ cảm ơn ai, đặt người đó ngay phía sau: ${zh('谢谢您')}, ${zh('谢谢大家')}.</p>

<h2>Đọc cho đúng: hai chỗ người mới hay sai</h2>
<ul>
<li>${zh('你好')} viết là nǐ hǎo nhưng đọc là <strong>ní hǎo</strong>. Hai thanh 3 đi liền nhau thì chữ đầu đọc thành thanh 2.</li>
<li>${zh('不')} vốn là bù, nhưng đứng trước thanh 4 thì đọc thành bú: <strong>bú kèqi</strong>.</li>
</ul>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, chỉ dùng từ của bài 1.</p>
${dialogue([
    ['Học sinh', '老师好！', 'Lǎoshī hǎo!', 'Em chào cô ạ!'],
    ['Cô giáo', '你好！', 'Nǐ hǎo!', 'Chào em!'],
    ['Học sinh', '谢谢您！', 'Xièxie nín!', 'Em cảm ơn cô!'],
    ['Cô giáo', '不客气！再见！', 'Bú kèqi! Zàijiàn!', 'Không có gì! Tạm biệt em!'],
    ['Học sinh', '老师再见！', 'Lǎoshī zàijiàn!', 'Em chào cô, em về ạ!']
  ])}

<h2>Bài tập HSK 1 bài 1 có đáp án</h2>
<p><strong>A. Chọn 你, 您 hoặc 们</strong></p>
<ol>
<li>Chào bà của bạn thân: （　）${zh('好！')}</li>
<li>Chào cả lớp: ${zh('同学')}（　）${zh('好！')}</li>
<li>Chào bạn ngồi cạnh: （　）${zh('好！')}</li>
</ol>
<p><strong>B. Chọn câu đáp lại đúng</strong></p>
<ol start="4">
<li>${zh('谢谢！')} A ${zh('再见！')} B ${zh('不客气！')} C ${zh('你好！')}</li>
<li>${zh('同学们好！')} A ${zh('老师好！')} B ${zh('谢谢！')} C ${zh('不客气！')}</li>
<li>${zh('老师再见！')} A ${zh('你好！')} B ${zh('谢谢！')} C ${zh('再见！')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="7">
<li>Chào mọi người!</li>
<li>Cảm ơn các bạn!</li>
<li>Tạm biệt thầy ạ!</li>
<li>Đúng hay sai: ${zh('大家们好！')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('您')}: người lớn tuổi.</li>
<li>${zh('们')}: cả lớp là nhiều người.</li>
<li>${zh('你')}: bạn bè bằng tuổi. Dùng ${zh('您')} nghe rất xa cách.</li>
<li>B.</li>
<li>A: thầy cô chào thì học sinh chào lại.</li>
<li>C.</li>
<li>${zh('大家好！')} Dàjiā hǎo!</li>
<li>${zh('谢谢你们！')} Xièxie nǐmen!</li>
<li>${zh('老师再见！')} Lǎoshī zàijiàn!</li>
<li>Sai. ${zh('大家')} đã là số nhiều, nói ${zh('大家好！')} là đủ.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Tôi đang học sách HSK 1 cũ thì sao?</h3>
<p>Sách cũ và sách 3.0 khác nhau về từ và thứ tự bài. Bạn học đúng cuốn đang có trong tay: sách cũ thì mở <a href="${OLD[1]}">bài 1 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học xong bài 1 thì học gì tiếp?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-2">bài 2: ${zh('我叫李文')}</a> để biết hỏi tên và tự giới thiệu, hoặc xem cả lộ trình ở <a href="${COURSE}">khoá HSK 1</a>.</p>
`;

const bai2 = `
<p><strong>HSK 1 bài 2</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我叫李文')}, nghĩa là "Tôi tên là Lý Văn". Bài này giúp bạn làm hai việc hay dùng nhất khi gặp người mới: hỏi tên và xin lỗi. Dưới đây là từ vựng, ngữ pháp, cách giới thiệu tên của chính bạn và 10 câu bài tập có đáp án.</p>
<p>Chưa vững cách chào thì xem lại <a href="/bai-viet/hsk-1-bai-1">bài 1: ${zh('你好')}</a>. Sẵn sàng rồi thì mở <a href="${LESSON[2]}">bài học tương tác ${zh('我叫李文')}</a> để nghe và luyện.</p>

<h2>Từ vựng HSK 1 bài 2</h2>
${vocab([
    ['请问', 'qǐngwèn', 'xin hỏi'],
    ['你', 'nǐ', 'bạn'],
    ['我', 'wǒ', 'tôi'],
    ['叫', 'jiào', 'tên là, gọi là'],
    ['什么', 'shénme', 'gì, cái gì'],
    ['名字', 'míngzi', 'tên'],
    ['是', 'shì', 'là'],
    ['不', 'bù', 'không'],
    ['对不起', 'duìbuqǐ', 'xin lỗi'],
    ['没关系', 'méi guānxi', 'không sao'],
    ['没事', 'méishì', 'không sao đâu'],
    ['很', 'hěn', 'rất'],
    ['高兴', 'gāoxìng', 'vui'],
    ['认识', 'rènshi', 'quen biết'],
    ['也', 'yě', 'cũng']
  ])}

<h2>Ngữ pháp HSK 1 bài 2: 4 điểm cần nắm</h2>
<h3>1. Trật tự câu giống tiếng Việt</h3>
<p>Người + hành động + đối tượng. ${zh('我叫明英。')} Wǒ jiào Míngyīng. (Tôi tên là Minh Anh.) Dịch từng chữ sang tiếng Việt vẫn thuận, nên bạn cứ mạnh dạn ghép câu.</p>
<h3>2. Hỏi bằng 什么: giữ nguyên chỗ, chỉ thay từ</h3>
<p>Tiếng Việt nói "Bạn tên là <strong>gì</strong>?", tiếng Trung cũng để ${zh('什么')} đúng chỗ của câu trả lời:</p>
<ul>
<li>${zh('你叫什么名字？')} Nǐ jiào shénme míngzi? (Bạn tên là gì?)</li>
<li>${zh('我叫明英。')} Wǒ jiào Míngyīng. (Tôi tên là Minh Anh.)</li>
</ul>
<p>Để ý: ${zh('什么')} đứng <strong>trước</strong> ${zh('名字')}, ngược với tiếng Việt "tên gì".</p>
<h3>3. Nói "không" với 不</h3>
<p>${zh('不')} đứng ngay trước từ cần phủ định: ${zh('我不是老师。')} Wǒ bú shì lǎoshī. (Tôi không phải giáo viên.) Trước thanh 4 như ${zh('是')}, ${zh('不')} đọc thành bú.</p>
<h3>4. 很 và 也 đứng trước, không đứng cuối</h3>
<p>${zh('我也很高兴。')} Wǒ yě hěn gāoxìng. (Tôi cũng rất vui.) Có cả hai thì ${zh('也')} đi trước ${zh('很')}. Câu tả trạng thái thường cần ${zh('很')}: nói ${zh('我很高兴')}, đừng nói ${zh('我是高兴')}.</p>

<h2>Tên người Trung Quốc và tên của bạn</h2>
<p>Người Trung Quốc cũng viết họ trước, tên sau như người Việt. ${zh('李文')} là họ ${zh('李')} (Lý), tên ${zh('文')} (Văn). Gọi lịch sự thì lấy họ ghép với chức danh: ${zh('李老师')} là thầy Lý, còn người Việt gọi theo tên. Đây là chỗ dễ gọi nhầm.</p>
<p>Một vài họ Việt thường gặp: Nguyễn ${zh('阮')} Ruǎn, Trần ${zh('陈')} Chén, Lê ${zh('黎')} Lí, Phạm ${zh('范')} Fàn, Hoàng ${zh('黄')} Huáng.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 và bài 2.</p>
${dialogue([
    ['A', '你好！请问，你叫什么名字？', 'Nǐ hǎo! Qǐngwèn, nǐ jiào shénme míngzi?', 'Chào bạn! Cho hỏi bạn tên là gì?'],
    ['B', '我叫陈明。你是黄老师吗？', 'Wǒ jiào Chén Míng. Nǐ shì Huáng lǎoshī ma?', 'Tôi tên là Trần Minh. Bạn là cô Hoàng à?'],
    ['A', '我不是老师，我是学生。', 'Wǒ bú shì lǎoshī, wǒ shì xuésheng.', 'Tôi không phải giáo viên, tôi là học sinh.'],
    ['B', '对不起！', 'Duìbuqǐ!', 'Xin lỗi nhé!'],
    ['A', '没关系。很高兴认识你！', 'Méi guānxi. Hěn gāoxìng rènshi nǐ!', 'Không sao. Rất vui được quen bạn!']
  ])}
<p>Chữ ${zh('吗')} (ma) ở cuối câu biến câu kể thành câu hỏi. Bạn sẽ học kỹ ở <a href="/bai-viet/hsk-1-bai-3">bài 3</a>.</p>

<h2>Bài tập HSK 1 bài 2 có đáp án</h2>
<p><strong>A. Điền 叫, 什么, 不 hoặc 也</strong></p>
<ol>
<li>${zh('你叫')}（　）${zh('名字？')}</li>
<li>${zh('我')}（　）${zh('李文。')}</li>
<li>${zh('他是学生，我')}（　）${zh('是学生。')}</li>
<li>${zh('我')}（　）${zh('是老师，我是学生。')}</li>
</ol>
<p><strong>B. Sắp xếp thành câu</strong></p>
<ol start="5">
<li>${zh('认识 / 高兴 / 你 / 很')}</li>
<li>${zh('很 / 我 / 高兴 / 也')}</li>
<li>${zh('名字 / 请问 / 什么 / 你 / 叫')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Tôi không phải Lý Văn.</li>
<li>Xin lỗi! (và câu đáp lại)</li>
<li>Tôi tên là … (điền tên bạn)</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('什么')}.</li>
<li>${zh('叫')}.</li>
<li>${zh('也')}: người kia là học sinh, tôi <strong>cũng</strong> là học sinh.</li>
<li>${zh('不')}.</li>
<li>${zh('很高兴认识你。')}</li>
<li>${zh('我也很高兴。')} ${zh('也')} đứng trước ${zh('很')}.</li>
<li>${zh('请问，你叫什么名字？')}</li>
<li>${zh('我不是李文。')} Wǒ bú shì Lǐ Wén.</li>
<li>${zh('对不起！')} Đáp lại: ${zh('没关系！')} hoặc ${zh('没事！')}</li>
<li>${zh('我叫…')} Wǒ jiào… rồi đến tên bạn.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>没关系 và 不客气 khác gì nhau?</h3>
<p>${zh('没关系')} đáp lại lời <strong>xin lỗi</strong>. ${zh('不客气')} đáp lại lời <strong>cảm ơn</strong>. Tiếng Việt đều có thể nói "không có gì" nên rất dễ lẫn.</p>
<h3>Sách của tôi bài 2 tên là "Cảm ơn anh"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD[2]}">bài 2 khoá HSK 1 bản 2.0</a> sẽ đúng bài.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-3">bài 3: ${zh('我是中国人')}</a> để nói mình là người nước nào. Danh sách đủ các bài nằm ở <a href="${COURSE}">khoá HSK 1</a>.</p>
`;

const bai3 = `
<p><strong>HSK 1 bài 3</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我是中国人')}, nghĩa là "Tôi là người Trung Quốc". Học xong bạn nói được mình là người nước nào, giới thiệu người nhà và đặt câu hỏi với ${zh('吗')}. Bài viết này có từ vựng chia nhóm, 4 điểm ngữ pháp và 10 câu bài tập có đáp án.</p>
<p>Bạn có thể luyện nghe, ghép câu và làm bài chấm điểm ngay ở <a href="${LESSON[3]}">bài học tương tác ${zh('我是中国人')}</a>.</p>

<h2>Từ vựng HSK 1 bài 3</h2>
<h3>Người và nước</h3>
${vocab([
    ['人', 'rén', 'người'],
    ['国', 'guó', 'nước'],
    ['中国', 'Zhōngguó', 'Trung Quốc'],
    ['法国', 'Fǎguó', 'Pháp'],
    ['泰国', 'Tàiguó', 'Thái Lan'],
    ['中文', 'Zhōngwén', 'tiếng Trung'],
    ['我们', 'wǒmen', 'chúng tôi, chúng ta'],
    ['她', 'tā', 'cô ấy'],
    ['姐姐', 'jiějie', 'chị gái'],
    ['女朋友', 'nǚpéngyou', 'bạn gái']
  ])}
<p>Thêm một từ bạn cần ngay: ${zh('越南')} Yuènán (Việt Nam). ${zh('我是越南人。')} Wǒ shì Yuènán rén. (Tôi là người Việt Nam.)</p>
<h3>Từ để hỏi và các từ khác</h3>
${vocab([
    ['谁', 'shéi', 'ai'],
    ['哪', 'nǎ', 'nào'],
    ['这', 'zhè', 'đây, này'],
    ['的', 'de', 'của'],
    ['吗', 'ma', 'không? à? (cuối câu hỏi)'],
    ['工作', 'gōngzuò', 'công việc, làm việc'],
    ['忙', 'máng', 'bận'],
    ['太', 'tài', 'quá'],
    ['还', 'hái', 'vẫn, còn'],
    ['对', 'duì', 'đúng'],
    ['想', 'xiǎng', 'nhớ, muốn'],
    ['喂', 'wèi', 'a lô']
  ])}
<p>Khi nghe điện thoại, người Trung Quốc thường đọc ${zh('喂')} là wéi, giọng đi lên như đang hỏi.</p>

<h2>Ngữ pháp HSK 1 bài 3: 4 điểm cần nắm</h2>
<h3>1. Câu có 是: A là B</h3>
<p>${zh('她是我姐姐。')} Tā shì wǒ jiějie. (Cô ấy là chị gái tôi.) Phủ định thêm ${zh('不')}: ${zh('她不是老师。')} Tā bú shì lǎoshī. (Cô ấy không phải giáo viên.)</p>
<h3>2. 的 nghĩa là "của", nhưng đảo ngược thứ tự</h3>
<p>Tiếng Việt nói "tên <strong>của</strong> bạn", tiếng Trung nói "bạn <strong>${zh('的')}</strong> tên":</p>
${table(['Tiếng Việt', 'Tiếng Trung', 'Pinyin'], [
    ['tên của bạn', zh('你的名字'), 'nǐ de míngzi'],
    ['công việc của tôi', zh('我的工作'), 'wǒ de gōngzuò'],
    ['giáo viên của chúng tôi', zh('我们的老师'), 'wǒmen de lǎoshī']
  ])}
<p>Với người thân thiết như chị gái, bạn gái, có thể bỏ ${zh('的')}: ${zh('我姐姐')}, ${zh('我女朋友')}. Muốn hiểu sâu hơn, xem <a href="/bai-viet/phan-biet-de-trong-tieng-trung">cách dùng ${zh('的 得 地')}</a>.</p>
<h3>3. Câu hỏi với 吗: thêm một chữ là xong</h3>
<p>Lấy câu kể, thêm ${zh('吗')} vào cuối, không đổi thứ tự. ${zh('你是中国人。')} thành ${zh('你是中国人吗？')} Trả lời ${zh('是')} hoặc ${zh('不是')}.</p>
<h3>4. Hỏi ai, nước nào</h3>
<ul>
<li>${zh('她是谁？')} Tā shì shéi? (Cô ấy là ai?)</li>
<li>${zh('你是哪国人？')} Nǐ shì nǎ guó rén? (Bạn là người nước nào?)</li>
</ul>
<p>Lỗi hay gặp nhất: đã có ${zh('谁')}, ${zh('哪')} hoặc ${zh('什么')} mà vẫn thêm ${zh('吗')}. Câu ${zh('你是哪国人吗？')} là <strong>sai</strong>, chỉ dùng một trong hai.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 3.</p>
${dialogue([
    ['A', '这是谁？', 'Zhè shì shéi?', 'Đây là ai thế?'],
    ['B', '这是我姐姐。', 'Zhè shì wǒ jiějie.', 'Đây là chị gái tôi.'],
    ['A', '她是老师吗？', 'Tā shì lǎoshī ma?', 'Chị ấy là giáo viên à?'],
    ['B', '对，她是中文老师。', 'Duì, tā shì Zhōngwén lǎoshī.', 'Đúng rồi, chị ấy là giáo viên tiếng Trung.'],
    ['A', '她的工作忙吗？', 'Tā de gōngzuò máng ma?', 'Công việc của chị ấy có bận không?'],
    ['B', '很忙！', 'Hěn máng!', 'Bận lắm!']
  ])}

<h2>Bài tập HSK 1 bài 3 có đáp án</h2>
<p><strong>A. Điền 是, 的, 吗, 谁 hoặc 哪</strong></p>
<ol>
<li>${zh('你是')}（　）${zh('国人？')}</li>
<li>${zh('她是你女朋友')}（　）${zh('？')}</li>
<li>${zh('这是我')}（　）${zh('名字。')}</li>
<li>${zh('她是')}（　）${zh('？她是我姐姐。')}</li>
<li>${zh('我')}（　）${zh('越南人。')}</li>
</ol>
<p><strong>B. Câu nào sai? Sửa lại</strong></p>
<ol start="6">
<li>${zh('你叫什么名字吗？')}</li>
<li>${zh('名字的你是什么？')}</li>
<li>${zh('她不是法国人。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="9">
<li>Cô ấy là người Thái Lan phải không?</li>
<li>Giáo viên của chúng tôi là người Trung Quốc.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('哪')}: hỏi nước nào.</li>
<li>${zh('吗')}: câu hỏi có hay không.</li>
<li>${zh('的')}: tên của tôi.</li>
<li>${zh('谁')}: câu trả lời là một người.</li>
<li>${zh('是')}.</li>
<li>Sai. Đã có ${zh('什么')} thì bỏ ${zh('吗')}: ${zh('你叫什么名字？')}</li>
<li>Sai. "Của" phải đảo: ${zh('你的名字是什么？')}</li>
<li>Đúng.</li>
<li>${zh('她是泰国人吗？')} Tā shì Tàiguó rén ma?</li>
<li>${zh('我们的老师是中国人。')} Wǒmen de lǎoshī shì Zhōngguó rén.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>中文 và 中国 khác gì nhau?</h3>
<p>${zh('中国')} là nước Trung Quốc, ${zh('中文')} là tiếng Trung. ${zh('中国老师')} là giáo viên người Trung Quốc, còn ${zh('中文老师')} là người dạy tiếng Trung, có thể là người Việt.</p>
<h3>Sách của tôi bài 3 tên là "Bạn tên gì"?</h3>
<p>Bạn đang dùng giáo trình cũ. Mở <a href="${OLD[3]}">bài 3 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON[4]}">bài 4: ${zh('我有两个孩子')}</a> (Tôi có hai đứa con). Quên cách hỏi tên thì ôn lại <a href="/bai-viet/hsk-1-bai-2">bài 2</a>, hoặc xem đủ các bài ở <a href="${COURSE}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'hsk-1-bai-1', cover: 'hsk-1-bai-1.jpg', category: SERIES, order: 1,
    title: 'HSK 1 bài 1 (3.0): 你好 (Xin chào) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 1 (3.0) 你好: từ vựng, ngữ pháp, bài tập',
    description: 'HSK 1 bài 1 giáo trình 3.0 你好 (Xin chào): 11 từ vựng có pinyin, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án cho người mới.',
    focusKeyword: 'HSK 1 bài 1', coverAlt: 'HSK 1 bài 1 giáo trình 3.0: 你好, xin chào', content: bai1,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 1: 你好', 'Xin chào'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '好' }
  },
  {
    slug: 'hsk-1-bai-2', cover: 'hsk-1-bai-2.jpg', category: SERIES, order: 2,
    title: 'HSK 1 bài 2 (3.0): 我叫李文 (Tôi tên là Lý Văn) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 2 (3.0) 我叫李文: từ vựng, ngữ pháp, bài tập',
    description: 'HSK 1 bài 2 giáo trình 3.0 我叫李文: hỏi tên, giới thiệu và xin lỗi. Có 15 từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 2', coverAlt: 'HSK 1 bài 2 giáo trình 3.0: 我叫李文, tôi tên là Lý Văn', content: bai2,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 2: 我叫李文', 'Tôi tên là Lý Văn'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '叫' }
  },
  {
    slug: 'hsk-1-bai-3', cover: 'hsk-1-bai-3.jpg', category: SERIES, order: 3,
    title: 'HSK 1 bài 3 (3.0): 我是中国人 (Tôi là người Trung Quốc) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 3 (3.0) 我是中国人: từ vựng, ngữ pháp, bài tập',
    description: 'HSK 1 bài 3 giáo trình 3.0 我是中国人: nói mình là người nước nào, dùng 是, 的, 吗. Có từ vựng, ngữ pháp, hội thoại và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 3', coverAlt: 'HSK 1 bài 3 giáo trình 3.0: 我是中国人, tôi là người Trung Quốc', content: bai3,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 3: 我是中国人', 'Tôi là người Trung Quốc'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '人' }
  }
];

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Mỗi bài trong giáo trình HSK 1 (3.0) có một trang riêng: từ vựng, ngữ pháp, hội thoại và bài tập có đáp án.', numbered: false }]
};
