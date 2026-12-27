/** Bài viết chủ đề màu sắc, đi cùng bài học tương tác "Học tiếng trung chủ đề màu sắc" (data/lessonFiles.js). */
const SERIES = 'Từ vựng tiếng Trung theo chủ đề';
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const vocab = (rows, last = 'Nghĩa') => table(['Chữ Hán', 'Pinyin', last], rows.map(([h, p, v]) => [zh(h), p, v]));
const example = (h, p, v) => `<li>${zh(h)}<br>${p}<br><em>${v}</em></li>`;
const dialogue = (rows) => rows.map(([who, h, p, v]) => `<p><strong>${who}:</strong> ${zh(h)}<br>${p}<br><em>${v}</em></p>`).join('\n');

const LESSON = '/lessons/cd000000-0000-4000-8000-000000000014';
const COURSE = '/courses/4f5d3cd7-2655-42d4-8c25-aa316c8a5f8c';
const FRUIT = '/lessons/8eacac6a-2a14-4eb5-aafe-9418205d6602';
const THINGS = '/lessons/aee162fe-8486-4b15-9333-824e4ee34fdf';

const content = `
<p><strong>Màu sắc trong tiếng Trung</strong> gọi là ${zh('颜色')} (yánsè). Muốn gọi tên một màu, bạn lấy chữ chỉ màu rồi thêm ${zh('色')} (sè): ${zh('红')} là đỏ, ${zh('红色')} (hóngsè) là màu đỏ. Nắm quy tắc này là bạn đọc được gần hết bảng dưới đây.</p>
<p>Muốn nghe từng màu và làm bài được chấm điểm ngay, bạn mở <a href="${LESSON}">bài học tương tác chủ đề màu sắc</a>, không cần đăng nhập.</p>

<h2>Bảng các màu sắc trong tiếng Trung, có pinyin</h2>
${vocab([
    ['红色', 'hóngsè', 'màu đỏ'],
    ['黄色', 'huángsè', 'màu vàng'],
    ['蓝色', 'lánsè', 'màu xanh dương'],
    ['绿色', 'lǜsè', 'màu xanh lá'],
    ['白色', 'báisè', 'màu trắng'],
    ['黑色', 'hēisè', 'màu đen'],
    ['粉红色 / 粉色', 'fěnhóngsè / fěnsè', 'màu hồng'],
    ['橙色', 'chéngsè', 'màu cam'],
    ['紫色', 'zǐsè', 'màu tím'],
    ['棕色 / 咖啡色', 'zōngsè / kāfēisè', 'màu nâu'],
    ['灰色', 'huīsè', 'màu xám'],
    ['天蓝色', 'tiānlánsè', 'màu xanh da trời'],
    ['金色', 'jīnsè', 'màu vàng kim'],
    ['银色', 'yínsè', 'màu bạc'],
    ['米色', 'mǐsè', 'màu be, màu kem']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('橙')} vốn là quả cam, ${zh('咖啡')} là cà phê, ${zh('米')} là gạo, ${zh('天')} là trời. Màu cam, màu cà phê, màu gạo, màu trời: tiếng Trung và tiếng Việt nghĩ giống nhau.</p>

<h3>7 màu cầu vồng</h3>
<p>Người Trung Quốc đọc liền một mạch: ${zh('红橙黄绿青蓝紫')} (hóng chéng huáng lǜ qīng lán zǐ), tức đỏ, cam, vàng, lục, lam, chàm, tím. Chữ ${zh('青')} (qīng) chỉ màu xanh nằm giữa xanh lá và xanh dương.</p>

<h3>Chữ giản thể và phồn thể</h3>
<p>Bạn học phồn thể chỉ cần để ý vài chữ viết khác, cách đọc giữ nguyên.</p>
${table(['Nghĩa', 'Giản thể', 'Phồn thể'], [
    ['màu sắc', zh('颜色'), zh('顏色')],
    ['màu đỏ', zh('红色'), zh('紅色')],
    ['màu vàng', zh('黄色'), zh('黃色')],
    ['màu xanh dương', zh('蓝色'), zh('藍色')],
    ['màu xanh lá', zh('绿色'), zh('綠色')],
    ['màu bạc', zh('银色'), zh('銀色')]
  ])}

<h2>Màu xanh tiếng Trung là gì? Đừng dùng chung một chữ</h2>
<p>Tiếng Việt nói "xanh" cho cả lá cây lẫn nước biển, còn tiếng Trung tách hẳn: lá cây là ${zh('绿色')} (lǜsè), biển là ${zh('蓝色')} (lánsè). Nói "tôi muốn cái màu xanh", bạn phải chọn một trong hai, nếu không người bán sẽ lấy nhầm.</p>
<p>Muốn nói đậm hay nhạt, thêm ${zh('深')} (shēn, đậm) hoặc ${zh('浅')} (qiǎn, nhạt) lên trước:</p>
${vocab([
    ['深蓝色', 'shēnlánsè', 'xanh dương đậm'],
    ['浅蓝色', 'qiǎnlánsè', 'xanh dương nhạt'],
    ['深绿色', 'shēnlǜsè', 'xanh lá đậm'],
    ['浅绿色', 'qiǎnlǜsè', 'xanh lá nhạt'],
    ['深红色', 'shēnhóngsè', 'đỏ đậm']
  ])}

<h2>Bạn thích màu gì tiếng Trung nói thế nào?</h2>
<ul>
${example('你喜欢什么颜色？', 'Nǐ xǐhuan shénme yánsè?', 'Bạn thích màu gì?')}
${example('你最喜欢什么颜色？', 'Nǐ zuì xǐhuan shénme yánsè?', 'Bạn thích màu gì nhất?')}
${example('我喜欢蓝色和白色。', 'Wǒ xǐhuan lánsè hé báisè.', 'Tôi thích màu xanh dương và màu trắng.')}
${example('我不喜欢灰色。', 'Wǒ bù xǐhuan huīsè.', 'Tôi không thích màu xám.')}
</ul>
<p>Câu hỏi đã có ${zh('什么')} thì không thêm ${zh('吗')} ở cuối nữa. ${zh('你喜欢什么颜色吗？')} là câu sai mà người mới hay viết.</p>

<h2>2 mẫu câu tả đồ vật theo màu</h2>
<h3>1. Màu + 的 + đồ vật</h3>
<p>Tiếng Việt nói "áo đỏ", tiếng Trung đảo lại: màu đứng trước.</p>
<ul>
${example('红色的衣服', 'hóngsè de yīfu', 'quần áo màu đỏ')}
${example('黑色的书包', 'hēisè de shūbāo', 'cặp sách màu đen')}
${example('我想买一件白色的衣服。', 'Wǒ xiǎng mǎi yí jiàn báisè de yīfu.', 'Tôi muốn mua một cái áo màu trắng.')}
</ul>
<h3>2. Đồ vật + 是 + màu + 的</h3>
<ul>
${example('我的手机是黑色的。', 'Wǒ de shǒujī shì hēisè de.', 'Điện thoại của tôi màu đen.')}
${example('你的车是什么颜色的？', 'Nǐ de chē shì shénme yánsè de?', 'Xe của bạn màu gì?')}
</ul>
<p>Chữ ${zh('的')} ở cuối hay bị bỏ quên. Muốn luyện thêm chữ này, xem bài <a href="/bai-viet/phan-biet-de-trong-tieng-trung">phân biệt 的 得 地</a>.</p>

<h2>Hội thoại mẫu: đi mua áo</h2>
${dialogue([
    ['Khách', '你好，这件衣服有别的颜色吗？', 'Nǐ hǎo, zhè jiàn yīfu yǒu bié de yánsè ma?', 'Chào bạn, áo này có màu khác không?'],
    ['Người bán', '有。有红色、黑色和蓝色。你喜欢什么颜色？', 'Yǒu. Yǒu hóngsè, hēisè hé lánsè. Nǐ xǐhuan shénme yánsè?', 'Có. Có màu đỏ, màu đen và màu xanh dương. Bạn thích màu gì?'],
    ['Khách', '我想看看蓝色的。', 'Wǒ xiǎng kànkan lánsè de.', 'Tôi muốn xem cái màu xanh dương.'],
    ['Người bán', '好，给你。', 'Hǎo, gěi nǐ.', 'Vâng, của bạn đây.']
  ])}
<p>Khi cả hai đều biết đang nói về cái áo, chỉ cần ${zh('蓝色的')} là đủ, không phải nhắc lại ${zh('衣服')}.</p>

<h2>Từ có chữ chỉ màu nhưng không nói về màu</h2>
<p>Gặp những từ này, đừng dịch từng chữ:</p>
${vocab([
    ['红包', 'hóngbāo', 'bao lì xì, phong bì tiền mừng'],
    ['红茶', 'hóngchá', 'hồng trà, còn gọi là trà đen'],
    ['黑车', 'hēichē', 'xe dù, xe chở khách không phép'],
    ['白酒', 'báijiǔ', 'rượu trắng'],
    ['绿茶', 'lǜchá', 'trà xanh'],
    ['戴绿帽子', 'dài lǜ màozi', 'bị vợ hoặc người yêu phản bội (chữ là "đội mũ xanh")']
  ], 'Nghĩa thật')}
<p>Vì cụm cuối cùng mà bạn không nên tặng mũ màu xanh lá cho đàn ông Trung Quốc.</p>

<h2>Bài tập màu sắc tiếng Trung có đáp án</h2>
<p><strong>A. Đây là màu gì?</strong></p>
<ol>
<li>${zh('紫色')}</li>
<li>${zh('橙色')}</li>
<li>${zh('浅绿色')}</li>
</ol>
<p><strong>B. Pha hai màu được màu nào? Viết bằng chữ Hán</strong></p>
<ol start="4">
<li>${zh('红色')} + ${zh('黄色')} = ?</li>
<li>${zh('蓝色')} + ${zh('黄色')} = ?</li>
<li>${zh('白色')} + ${zh('黑色')} = ?</li>
</ol>
<p><strong>C. Sửa câu sai</strong></p>
<ol start="7">
<li>${zh('你喜欢什么颜色吗？')}</li>
<li>${zh('我的手机是白色。')} (muốn nói "điện thoại của tôi màu trắng")</li>
</ol>
<p><strong>D. Dịch sang tiếng Trung</strong></p>
<ol start="9">
<li>Tôi thích màu hồng.</li>
<li>Xe của bạn màu gì?</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>Màu tím (zǐsè).</li>
<li>Màu cam (chéngsè).</li>
<li>Xanh lá nhạt (qiǎnlǜsè).</li>
<li>${zh('橙色')}: màu cam.</li>
<li>${zh('绿色')}: màu xanh lá.</li>
<li>${zh('灰色')}: màu xám.</li>
<li>${zh('你喜欢什么颜色？')} Đã có ${zh('什么')} thì bỏ ${zh('吗')}.</li>
<li>${zh('我的手机是白色的。')} Thêm ${zh('的')} ở cuối.</li>
<li>${zh('我喜欢粉红色。')} Wǒ xǐhuan fěnhóngsè.</li>
<li>${zh('你的车是什么颜色的？')} Nǐ de chē shì shénme yánsè de?</li>
</ol>
<p>Làm đúng từ 8 câu trở lên, bạn thử <a href="${LESSON}">bài kiểm tra nghe và đánh máy chủ đề màu sắc</a>: nghe rồi chọn chữ Hán, sau đó gõ pinyin.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Khi nào bỏ được chữ 色?</h3>
<p>Khi màu đi liền với danh từ quen thuộc: ${zh('红花')} (hoa đỏ), ${zh('白车')} (xe trắng). Đứng một mình để gọi tên màu thì nên giữ: ${zh('红色')}, ${zh('白色')}.</p>
<h3>Màu nâu nói 棕色 hay 咖啡色?</h3>
<p>Cả hai đều đúng. ${zh('咖啡色')} hay dùng khi nói về quần áo, túi, giày.</p>
<h3>Học xong màu sắc thì học chủ đề nào?</h3>
<p>Ghép màu với đồ vật để nói thành câu: học tiếp <a href="${THINGS}">đồ vật trong gia đình</a> hoặc <a href="${FRUIT}">mua hoa quả</a>. Các chủ đề khác nằm trong khoá <a href="${COURSE}">học tiếng Trung theo chủ đề</a>.</p>
`;

module.exports = {
  posts: [{
    slug: 'mau-sac-trong-tieng-trung', cover: 'mau-sac-trong-tieng-trung.jpg', category: SERIES,
    title: 'Màu sắc trong tiếng Trung: bảng các màu có pinyin, mẫu câu và bài tập',
    seoTitle: 'Màu sắc trong tiếng Trung: bảng màu, pinyin, bài tập',
    description: 'Màu sắc trong tiếng Trung: bảng 15 màu có pinyin, cách nói màu đậm nhạt, hỏi bạn thích màu gì, hội thoại mua áo và 10 câu bài tập có đáp án.',
    focusKeyword: 'màu sắc trong tiếng Trung', coverAlt: 'Bảng màu sắc trong tiếng Trung có pinyin và mẫu câu', content,
    art: { badge: 'Từ vựng theo chủ đề', title: ['Màu sắc trong', 'tiếng Trung'], sub: '15 màu có pinyin · Mẫu câu · Bài tập', hanzi: '色' }
  }],
  categories: [{ name: SERIES, description: 'Từ vựng tiếng Trung theo từng chủ đề hằng ngày, có pinyin, mẫu câu, bài tập và bài học tương tác đi kèm.', numbered: false }]
};
