/** 2 bài ngày 24/12/2026: 200 từ vựng HSK 2 theo chủ đề + phân biệt 不 và 没. */
const VOCAB = 'Từ vựng HSK 3.0';
const GRAMMAR = 'Ngữ pháp tiếng Trung';

const categories = [
  { name: GRAMMAR, description: 'Các điểm ngữ pháp người Việt hay nhầm, giải thích ngắn gọn kèm ví dụ và bài tập có đáp án.', numbered: false }
];

const zh = (s) => `<span lang="zh">${s}</span>`;

// Mỗi từ: chữ|pinyin|nghĩa. Đủ 200 mục mới của HSK 2 theo đề cương 11/2025.
const GROUPS = [
  ['Gia đình và con người', `爷爷|yéye|ông nội
奶奶|nǎinai|bà nội
丈夫|zhàngfu|chồng
妻子|qīzi|vợ
小孩儿|xiǎoháir|trẻ con
男孩儿|nánháir|bé trai
女孩儿|nǚháir|bé gái
姓|xìng|họ, mang họ
姓名|xìngmíng|họ tên
自己|zìjǐ|bản thân, tự mình
位|wèi|vị (đếm người, lịch sự)
名|míng|người (đếm theo nghề, vai trò)
个子|gèzi|vóc dáng, chiều cao
小时候|xiǎoshíhou|hồi nhỏ
从小|cóngxiǎo|từ nhỏ`],
  ['Cơ thể và sức khoẻ', `身体|shēntǐ|cơ thể, sức khoẻ
头|tóu|đầu
手|shǒu|tay
眼睛|yǎnjing|mắt
疼|téng|đau
累|lèi|mệt
舒服|shūfu|dễ chịu, thoải mái
药|yào|thuốc
药店|yàodiàn|hiệu thuốc`],
  ['Ăn uống và nơi chốn', `咖啡|kāfēi|cà phê
红茶|hóngchá|trà đen (hồng trà)
绿茶|lǜchá|trà xanh
奶茶|nǎichá|trà sữa
肉|ròu|thịt
鱼|yú|cá
面|miàn|mì
点|diǎn|gọi (món)
花|huā|tiêu (tiền), tốn
饭馆|fànguǎn|quán ăn
酒店|jiǔdiàn|khách sạn
商场|shāngchǎng|trung tâm thương mại
洗手间|xǐshǒujiān|nhà vệ sinh
楼|lóu|toà nhà, tầng
间|jiān|gian (đếm phòng)`],
  ['Màu sắc và đồ vật', `颜色|yánsè|màu sắc
白色|báisè|màu trắng
黑色|hēisè|màu đen
红色|hóngsè|màu đỏ
绿色|lǜsè|màu xanh lá
包|bāo|túi
书包|shūbāo|cặp sách
本子|běnzi|vở
笔|bǐ|bút
手表|shǒubiǎo|đồng hồ đeo tay
裤子|kùzi|quần
条|tiáo|chiếc, con (đếm vật dài)
床|chuáng|giường
门|mén|cửa
花|huā|hoa
鸟|niǎo|chim
画|huà|vẽ, bức tranh`],
  ['Đi lại và du lịch', `车站|chēzhàn|bến xe, nhà ga
站|zhàn|đứng, trạm
地铁|dìtiě|tàu điện ngầm
公交车|gōngjiāochē|xe buýt
打车|dǎchē|bắt taxi
机场|jīchǎng|sân bay
机票|jīpiào|vé máy bay
票|piào|vé
门票|ménpiào|vé vào cửa
路|lù|đường
路上|lùshang|trên đường
走|zǒu|đi, rời đi
走路|zǒulù|đi bộ
飞|fēi|bay
旅游|lǚyóu|du lịch
出国|chūguó|ra nước ngoài
外国|wàiguó|nước ngoài`],
  ['Vị trí và phương hướng', `前面|qiánmiàn|phía trước
后面|hòumiàn|phía sau
上面|shàngmiàn|bên trên
下面|xiàmiàn|bên dưới
里面|lǐmiàn|bên trong
外面|wàimiàn|bên ngoài
旁边|pángbiān|bên cạnh
左|zuǒ|trái
左边|zuǒbian|bên trái
右|yòu|phải
右边|yòubian|bên phải
门口|ménkǒu|cửa ra vào
近|jìn|gần
远|yuǎn|xa
离|lí|cách (khoảng cách)
从|cóng|từ
往|wǎng|về phía`],
  ['Học tập và thi cử', `班|bān|lớp
教室|jiàoshì|phòng học
高中|gāozhōng|cấp ba
开学|kāixué|khai giảng
教|jiāo|dạy
考|kǎo|thi, kiểm tra
考试|kǎoshì|kỳ thi, thi
题|tí|câu hỏi, đề
词|cí|từ
意思|yìsi|ý nghĩa
懂|dǒng|hiểu
记得|jìde|nhớ
忘|wàng|quên
准备|zhǔnbèi|chuẩn bị
开始|kāishǐ|bắt đầu
完|wán|xong
介绍|jièshào|giới thiệu
上网|shàngwǎng|lên mạng
网上|wǎngshang|trên mạng`],
  ['Sở thích, thể thao và ngày vui', `爱好|àihào|sở thích
运动|yùndòng|vận động, thể thao
球|qiú|bóng
篮球|lánqiú|bóng rổ
足球|zúqiú|bóng đá
打|dǎ|đánh, chơi (bóng rổ...)
踢|tī|đá
跑|pǎo|chạy
跑步|pǎobù|chạy bộ
游|yóu|bơi
游泳|yóuyǒng|bơi lội
跳舞|tiàowǔ|nhảy múa
有意思|yǒu yìsi|thú vị
没意思|méi yìsi|chán, không thú vị
生日|shēngrì|sinh nhật
过年|guònián|đón Tết
快乐|kuàilè|vui vẻ`],
  ['Động từ chỉ hướng di chuyển', `出|chū|ra
出来|chūlái|ra đây
出去|chūqù|đi ra
出门|chūmén|ra khỏi nhà
进|jìn|vào
进来|jìnlái|vào đây
进去|jìnqù|đi vào
回来|huílái|trở về đây
回去|huíqù|trở về đó
过|guò|qua, trải qua
过来|guòlái|qua đây
过去|guòqù|qua đó, quá khứ
上来|shànglái|lên đây
上去|shàngqù|đi lên
下来|xiàlái|xuống đây
下去|xiàqù|đi xuống
起来|qǐlái|đứng dậy, dậy`],
  ['Động từ hay dùng khác', `帮|bāng|giúp
帮忙|bāngmáng|giúp đỡ
等|děng|đợi
动|dòng|động đậy
打开|dǎkāi|mở ra
告诉|gàosu|nói cho biết
让|ràng|bảo, để cho
拿|ná|cầm, lấy
送|sòng|tặng, tiễn
洗|xǐ|rửa, giặt
笑|xiào|cười
希望|xīwàng|hy vọng`],
  ['Tính chất, thời tiết và thời gian', `高|gāo|cao
长|cháng|dài
快|kuài|nhanh
慢|màn|chậm
坏|huài|hỏng, xấu
错|cuò|sai
不错|búcuò|khá tốt
不好意思|bù hǎoyìsi|ngại quá, xin lỗi
晴|qíng|trời nắng
阴|yīn|trời âm u
万|wàn|mười nghìn
次|cì|lần
每|měi|mỗi
周|zhōu|tuần
时|shí|khi, giờ
有时|yǒushí|có lúc
经常|jīngcháng|thường xuyên
已经|yǐjīng|đã
快要|kuàiyào|sắp
一会儿|yíhuìr|một lát`],
  ['Từ nối, phó từ và trợ từ', `因为|yīnwèi|bởi vì
所以|suǒyǐ|cho nên
虽然|suīrán|tuy
但|dàn|nhưng
但是|dànshì|nhưng
还是|háishi|hay là, vẫn
为什么|wèi shénme|tại sao
这么|zhème|như thế này
这样|zhèyàng|như thế này, kiểu này
那么|nàme|như thế kia, vậy thì
那样|nàyàng|như thế kia, kiểu kia
比|bǐ|so với, hơn
跟|gēn|cùng, với
最|zuì|nhất
就|jiù|thì, ngay
可能|kěnéng|có thể, có lẽ
一起|yìqǐ|cùng nhau
别|bié|đừng
正|zhèng|đang, đúng lúc
着|zhe|đang (trạng thái kéo dài)
过|guo|đã từng
得|de|nối động từ với mức độ
地|de|nối trạng từ với động từ
啊|a|à, nhé (cuối câu)
事情|shìqing|sự việc`]
];
const words = GROUPS.map(([name, lines]) => [name, lines.split('\n').map((l) => l.split('|'))]);
const table = (rows) => `<table>
<thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th></tr></thead>
<tbody>
${rows.map(([h, p, v]) => `<tr><td>${zh(h)}</td><td>${p}</td><td>${v}</td></tr>`).join('\n')}
</tbody>
</table>`;
const NOTES = {
  'Ăn uống và nơi chốn': `<p>${zh('花')} xuất hiện hai lần trong danh sách HSK 2: ở đây là động từ "tiêu tiền", ở nhóm sau là danh từ "hoa". ${zh('点')} cũng vậy, HSK 1 học nghĩa "giờ", HSK 2 học thêm nghĩa "gọi món".</p>`,
  'Màu sắc và đồ vật': `<p>${zh('条')} dùng cho vật dài: ${zh('一条裤子')} (một chiếc quần), ${zh('一条鱼')} (một con cá), ${zh('一条路')} (một con đường).</p>`,
  'Đi lại và du lịch': `<p>${zh('走')} một mình thường có nghĩa là "rời đi", muốn nói "đi bộ" cho rõ thì dùng ${zh('走路')}. Còn "đi đến đâu đó" vẫn dùng ${zh('去')}.</p>`,
  'Động từ chỉ hướng di chuyển': `<p>Nhóm này chỉ cần nhớ một quy tắc: ${zh('来')} là hướng về phía người nói, ${zh('去')} là đi xa người nói. Bạn đang ở trong phòng thì gọi bạn mình là ${zh('进来')}, còn đứng ngoài thì bảo ${zh('进去')}.</p>`,
  'Từ nối, phó từ và trợ từ': `<p>Ba chữ đọc giống nhau là "de" rất hay bị viết lẫn: ${zh('的')} đứng trước danh từ, ${zh('地')} đứng trước động từ, ${zh('得')} đứng sau động từ. Ví dụ: ${zh('他跑得很快。')} (Anh ấy chạy rất nhanh.)</p>`
};

const hsk2 = `
<p><strong>Từ vựng HSK 2</strong> theo đề cương HSK 3.0 có 200 từ mới, cộng với 300 từ HSK 1 là tròn 500 từ. Bài này chia 200 từ mới thành 12 chủ đề, có pinyin và nghĩa tiếng Việt, chỉ ra những từ dễ nhầm và gợi ý cách học trong 4 tuần.</p>

<h2>Từ vựng HSK 2 bản mới có bao nhiêu từ?</h2>
<table>
<thead><tr><th></th><th>HSK 2.0 (cũ)</th><th>HSK 3.0 (mới)</th></tr></thead>
<tbody>
<tr><td>Tổng số từ đến HSK 2</td><td>300</td><td>500</td></tr>
<tr><td>Từ mới của riêng HSK 2</td><td>150</td><td>200</td></tr>
</tbody>
</table>
<p>Đề HSK 2 mới còn có thêm 10 câu viết, nhìn pinyin để điền chữ Hán. Vì vậy với cấp này bạn nên nhớ được cả cách viết hoặc cách gõ, không chỉ nhận mặt chữ. Xem thêm <a href="/bai-viet/cau-truc-de-thi-hsk-3-0">cấu trúc đề thi HSK 3.0</a>.</p>
<p>Nếu chưa chắc phần nền, hãy ôn trước <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1</a>, vì nhiều từ HSK 2 ghép từ chữ đã học. Ví dụ ${zh('书包')} (cặp sách) có ${zh('书')} (sách), ${zh('药店')} (hiệu thuốc) có ${zh('店')} (cửa hàng).</p>

<h2>200 từ vựng HSK 2 theo 12 chủ đề</h2>
${words.map(([name, rows], i) => `<h3>${i + 1}. ${name} (${rows.length} từ)</h3>\n${NOTES[name] || ''}\n${table(rows)}`).join('\n')}

<h2>10 mẫu câu nên thuộc ở HSK 2</h2>
<ul>
<li>${zh('虽然很累，但是很高兴。')} Suīrán hěn lèi, dànshì hěn gāoxìng. (Tuy rất mệt nhưng rất vui.)</li>
<li>${zh('因为下雨，所以我没去。')} Yīnwèi xià yǔ, suǒyǐ wǒ méi qù. (Vì trời mưa nên tôi không đi.)</li>
<li>${zh('你喝咖啡还是喝茶？')} Nǐ hē kāfēi háishi hē chá? (Bạn uống cà phê hay uống trà?)</li>
<li>${zh('他比我高。')} Tā bǐ wǒ gāo. (Anh ấy cao hơn tôi.)</li>
<li>${zh('我去过中国。')} Wǒ qùguo Zhōngguó. (Tôi đã từng đến Trung Quốc.)</li>
<li>${zh('我家离学校很近。')} Wǒ jiā lí xuéxiào hěn jìn. (Nhà tôi cách trường rất gần.)</li>
<li>${zh('他说得很慢。')} Tā shuō de hěn màn. (Anh ấy nói rất chậm.)</li>
<li>${zh('门开着呢。')} Mén kāizhe ne. (Cửa đang mở.)</li>
<li>${zh('快要考试了。')} Kuàiyào kǎoshì le. (Sắp thi rồi.)</li>
<li>${zh('我们一起去游泳吧。')} Wǒmen yìqǐ qù yóuyǒng ba. (Chúng mình cùng đi bơi nhé.)</li>
</ul>

<h2>Kế hoạch học 200 từ trong 4 tuần</h2>
<ol>
<li><strong>Tuần 1:</strong> nhóm 1 đến 4 (56 từ). Tập nói về gia đình, sức khoẻ, món ăn và đồ vật quanh mình.</li>
<li><strong>Tuần 2:</strong> nhóm 5 đến 7 (53 từ). Tập chỉ đường và kể một ngày ở trường.</li>
<li><strong>Tuần 3:</strong> nhóm 8 đến 10 (46 từ). Làm động tác thật khi học nhóm chỉ hướng, bạn sẽ nhớ nhanh hơn nhiều.</li>
<li><strong>Tuần 4:</strong> nhóm 11 và 12 (45 từ). Học bằng câu, đừng học từng từ rời, rồi làm đề thử.</li>
</ol>
<p>Mỗi ngày khoảng 10-12 từ, học 5 ngày, ôn 2 ngày. Cuối tuần, bạn che cột chữ Hán, nhìn pinyin và thử viết hoặc gõ lại. Đó chính là dạng bài viết của đề HSK 2.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Thi HSK 2 có cần học lại từ HSK 1 không?</h3>
<p>Có. Số từ được tính cộng dồn, nên đề HSK 2 dùng cả 500 từ của hai cấp.</p>
<h3>Học xong 150 từ HSK 2 cũ thì cần bù bao nhiêu?</h3>
<p>Tổng số từ đến HSK 2 đã tăng từ 300 lên 500, nên bạn cần bù ít nhất 200 từ. Cách nhanh nhất là đọc lướt các bảng trên và đánh dấu từ chưa biết.</p>

<blockquote>Danh sách 200 từ đã được đối chiếu giữa hai nguồn độc lập theo đề cương HSK 3.0 (công bố tháng 11/2025), ngày 24/12/2026.</blockquote>

<h2>Luyện từ HSK 2 bằng bài tập tương tác</h2>
<p>Trong <a href="/courses/83c30f07-48da-45c3-aa37-530296b32d44">khoá học HSK 2 của HSK 360</a>, bạn luyện từ mới qua bài nghe, đọc và ghép câu, có chấm điểm ngay. Học xong thì thử sức ở <a href="/phong-thi">phòng thi ảo</a>.</p>
`;

const buMei = `
<p><strong>Phân biệt 不 và 没</strong> là chỗ người Việt rất hay sai, vì tiếng Việt dùng chung một chữ "không" cho cả hai. "Tôi không uống cà phê" và "Hôm qua tôi không uống cà phê" đều là "không", nhưng tiếng Trung phải dùng hai từ khác nhau. Bài này tóm lại thành 5 quy tắc, một bảng so sánh và 10 câu bài tập có đáp án.</p>

<h2>Phân biệt 不 và 没 trong một câu</h2>
<p>Hãy nhớ câu này trước: <strong>${zh('不')} là không muốn, không có thói quen, không phải; ${zh('没')} là chưa xảy ra hoặc không có.</strong></p>
<ul>
<li>${zh('我不喝咖啡。')} Wǒ bù hē kāfēi. (Tôi không uống cà phê: tôi không thích hoặc không có thói quen.)</li>
<li>${zh('我没喝咖啡。')} Wǒ méi hē kāfēi. (Tôi đã không uống, hoặc chưa uống cà phê.)</li>
</ul>

<h2>Bảng so sánh nhanh</h2>
<table>
<thead><tr><th>Trường hợp</th><th>Dùng</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td>Thói quen, ý muốn</td><td>${zh('不')}</td><td>${zh('我不吃肉。')} Tôi không ăn thịt.</td></tr>
<tr><td>Việc sắp tới</td><td>${zh('不')}</td><td>${zh('明天我不去。')} Mai tôi không đi.</td></tr>
<tr><td>Tính chất</td><td>${zh('不')}</td><td>${zh('今天不冷。')} Hôm nay không lạnh.</td></tr>
<tr><td>Với ${zh('是')}, ${zh('知道')}, ${zh('认识')}</td><td>${zh('不')}</td><td>${zh('我不知道。')} Tôi không biết.</td></tr>
<tr><td>Việc đã không xảy ra</td><td>${zh('没')}</td><td>${zh('昨天我没去。')} Hôm qua tôi không đi.</td></tr>
<tr><td>Chưa làm</td><td>${zh('还没')}</td><td>${zh('我还没吃饭。')} Tôi chưa ăn cơm.</td></tr>
<tr><td>Chưa từng</td><td>${zh('没')}...${zh('过')}</td><td>${zh('我没去过中国。')} Tôi chưa từng đến Trung Quốc.</td></tr>
<tr><td>Không có</td><td>${zh('没有')}</td><td>${zh('我没有钱。')} Tôi không có tiền.</td></tr>
</tbody>
</table>

<h2>5 quy tắc cần nhớ</h2>
<h3>1. Phủ định của 有 luôn là 没有</h3>
<p>Tiếng Trung hiện đại không nói ${zh('不有')}. "Tôi không có thời gian" là ${zh('我没有时间。')}, nói nhanh có thể bỏ ${zh('有')}: ${zh('我没时间。')}</p>
<h3>2. Đã dùng 没 thì bỏ 了</h3>
<p>${zh('我吃了。')} (Tôi ăn rồi.) khi phủ định thành ${zh('我没吃。')}, không phải ${zh('我没吃了')}. Lý do rất đơn giản: ${zh('了')} báo việc đã xong, còn ${zh('没')} báo việc không xảy ra.</p>
<p>Có một ngoại lệ là khi nói đã bao lâu không làm gì: ${zh('我三天没喝咖啡了。')} (Tôi đã ba ngày không uống cà phê rồi.)</p>
<h3>3. Muốn, biết, thích trong quá khứ vẫn dùng 不</h3>
<p>Đừng thấy "hôm qua" là chọn ngay ${zh('没')}. Suy nghĩ, cảm xúc là trạng thái, không phải một việc đã xong: ${zh('昨天我不想去。')} (Hôm qua tôi không muốn đi.)</p>
<h3>4. Tính từ đi với 不</h3>
<p>${zh('不好')}, ${zh('不贵')}, ${zh('不漂亮')}. Chỉ dùng ${zh('没')} khi muốn nói sự thay đổi chưa xảy ra: ${zh('他的病还没好。')} (Bệnh của anh ấy vẫn chưa khỏi.)</p>
<h3>5. 没看见 khác với 看不见</h3>
<p>${zh('我没看见。')} là "tôi đã không nhìn thấy", còn ${zh('我看不见。')} là "tôi không thể nhìn thấy", ví dụ vì chữ quá nhỏ. Một bên nói về kết quả, một bên nói về khả năng.</p>

<h2>Mẹo cho người Việt: đổi "không" thành "chưa"</h2>
<p>Khi phân vân, bạn thử thay "không" bằng "chưa" hoặc "đã không". Nếu câu vẫn hợp lý thì thường dùng ${zh('没')}, nếu nghe sai hẳn thì dùng ${zh('不')}. Riêng câu nói về ý muốn, sở thích thì theo quy tắc 3, luôn dùng ${zh('不')}.</p>
<ul>
<li>"Hôm qua tôi không đi học" đổi thành "đã không đi học" vẫn đúng, nên dùng ${zh('没')}: ${zh('昨天我没去上课。')}</li>
<li>"Tôi không phải học sinh" không đổi được, nên dùng ${zh('不')}: ${zh('我不是学生。')}</li>
</ul>

<h2>Đọc 不 cho đúng: bù hay bú?</h2>
<p>${zh('不')} vốn đọc là <strong>bù</strong>. Khi đứng trước một chữ thanh 4, nó đổi thành <strong>bú</strong>: ${zh('不是')} (bú shì), ${zh('不要')} (búyào), ${zh('不去')} (bú qù). Trước các thanh khác thì giữ nguyên: ${zh('不好')} (bù hǎo), ${zh('不来')} (bù lái).</p>

<h2>Bài tập phân biệt 不 và 没 (có đáp án)</h2>
<p>Điền ${zh('不')} hoặc ${zh('没')} vào chỗ trống:</p>
<ol>
<li>${zh('我___是老师。')} (Tôi không phải giáo viên.)</li>
<li>${zh('昨天他___来上班。')} (Hôm qua anh ấy không đi làm.)</li>
<li>${zh('我___有哥哥。')} (Tôi không có anh trai.)</li>
<li>${zh('我还___做完。')} (Tôi vẫn chưa làm xong.)</li>
<li>${zh('这件衣服___贵。')} (Chiếc áo này không đắt.)</li>
<li>${zh('我___看过这个电影。')} (Tôi chưa từng xem phim này.)</li>
<li>${zh('明天我___上课。')} (Ngày mai tôi không đi học.)</li>
<li>${zh('我___会开车。')} (Tôi không biết lái xe.)</li>
<li>${zh('他说什么？我___听见。')} (Anh ấy nói gì? Tôi không nghe thấy.)</li>
<li>${zh('小时候我___喜欢喝牛奶。')} (Hồi nhỏ tôi không thích uống sữa.)</li>
</ol>
<h3>Đáp án</h3>
<ul>
<li><strong>Dùng ${zh('不')}:</strong> câu 1 (với ${zh('是')}), câu 5 (tính từ), câu 7 (việc sắp tới), câu 8 (với ${zh('会')}), câu 10 (sở thích, dù là chuyện hồi nhỏ).</li>
<li><strong>Dùng ${zh('没')}:</strong> câu 2 (việc đã không xảy ra), câu 3 (với ${zh('有')}), câu 4 (chưa xong), câu 6 (chưa từng), câu 9 (không có kết quả nghe thấy).</li>
</ul>
<p>Đúng từ 8 câu trở lên là bạn đã nắm chắc. Nếu sai câu 10, hãy đọc lại quy tắc 3, vì đó là bẫy hay gặp nhất.</p>

<h2>Luyện tiếp ở đâu?</h2>
<p>${zh('不')} và ${zh('没有')} đều nằm trong <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1</a>, nên bạn sẽ gặp chúng ngay từ đề đầu tiên. Bạn có thể luyện thêm bằng bài tập tương tác trong <a href="/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c">khoá học HSK 1 của HSK 360</a>, hoặc đọc <a href="/bai-viet/loi-thuong-gap-khi-moi-hoc-dich-tieng-trung">8 lỗi thường gặp khi mới học dịch tiếng Trung</a>.</p>
`;

const posts = [
  {
    slug: 'tu-vung-hsk-2-theo-chu-de', cover: 'tu-vung-hsk-2-theo-chu-de.jpg', category: VOCAB,
    title: '200 từ vựng HSK 2 (HSK 3.0) theo chủ đề, có pinyin và nghĩa tiếng Việt',
    seoTitle: '200 từ vựng HSK 2 mới theo chủ đề, có pinyin',
    description: 'Đủ 200 từ vựng HSK 2 theo chuẩn HSK 3.0, chia 12 chủ đề, có pinyin và nghĩa tiếng Việt, các từ dễ nhầm, mẫu câu và kế hoạch học 4 tuần.',
    focusKeyword: 'từ vựng HSK 2', coverAlt: '200 từ vựng HSK 2 theo chủ đề', content: hsk2,
    art: { badge: 'Từ vựng HSK 2', title: ['200 từ vựng', 'HSK 2 bản mới'], sub: '12 chủ đề · pinyin · nghĩa tiếng Việt', hanzi: '学' }
  },
  {
    slug: 'phan-biet-bu-va-mei-trong-tieng-trung', cover: 'phan-biet-bu-va-mei.jpg', category: GRAMMAR,
    title: 'Phân biệt 不 và 没 trong tiếng Trung: 5 quy tắc và bài tập có đáp án',
    seoTitle: 'Phân biệt 不 và 没: 5 quy tắc, bài tập có đáp án',
    description: 'Phân biệt 不 và 没 trong tiếng Trung bằng 5 quy tắc dễ nhớ, bảng so sánh, mẹo dành riêng cho người Việt và 10 câu bài tập có đáp án giải thích.',
    focusKeyword: 'phân biệt 不 và 没', coverAlt: 'Phân biệt 不 và 没 trong tiếng Trung', content: buMei,
    art: { badge: 'Ngữ pháp HSK 1-2', title: ['Phân biệt', '不 và 没'], sub: '5 quy tắc · 10 câu bài tập có đáp án', hanzi: '不' }
  }
];

module.exports = { posts, categories, words };
