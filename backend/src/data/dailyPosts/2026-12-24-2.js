/** Bài thứ 3 ngày 24/12/2026: chúc mừng năm mới bằng tiếng Trung (Tết 2027). */
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (rows) => `<table>
<thead><tr><th>Câu chúc</th><th>Pinyin</th><th>Nghĩa</th></tr></thead>
<tbody>
${rows.map(([h, p, v]) => `<tr><td>${zh(h)}</td><td>${p}</td><td>${v}</td></tr>`).join('\n')}
</tbody>
</table>`;

const content = `
<p>Câu <strong>chúc mừng năm mới tiếng Trung</strong> dùng được với mọi người là ${zh('新年快乐')} (xīnnián kuàilè). Nhưng chúc ông bà, chúc sếp hay chúc khách hàng thì nên chọn câu khác cho hợp. Bài này xếp câu chúc theo từng người nhận, có cách đáp lại, tin nhắn mẫu và bài tập nhỏ có đáp án để bạn dùng ngay dịp Tết 2027.</p>

<h2>Chúc mừng năm mới tiếng Trung: 5 câu cơ bản</h2>
${table([
    ['新年快乐', 'xīnnián kuàilè', 'Chúc mừng năm mới'],
    ['新年好', 'xīnnián hǎo', 'Chào năm mới (khi gặp mặt)'],
    ['过年好', 'guònián hǎo', 'Chúc Tết vui vẻ (Tết âm lịch)'],
    ['春节快乐', 'Chūnjié kuàilè', 'Chúc Tết Nguyên đán vui vẻ'],
    ['恭喜发财', 'gōngxǐ fācái', 'Chúc phát tài']
  ])}
<p><strong>Tết dương lịch 1/1</strong> thì dùng ${zh('新年快乐')} hoặc ${zh('元旦快乐')} (Yuándàn kuàilè). <strong>Tết âm lịch</strong> thì cả 5 câu trên đều dùng được. ${zh('春节快乐')} và ${zh('过年好')} chỉ dành cho Tết âm lịch, đừng gửi vào ngày 1/1.</p>

<h2>Tết 2027 rơi vào ngày nào, năm con gì?</h2>
<p>Mùng 1 Tết Nguyên đán 2027 là <strong>thứ Bảy, 6/2/2027</strong>, giao thừa là tối 5/2. Năm mới là năm Đinh Mùi. Người Việt gọi là năm con Dê, tiếng Trung viết là ${zh('羊年')} (yángnián), trong đó ${zh('羊')} chỉ chung cả dê và cừu.</p>
<p>Các câu chúc hợp riêng với năm Mùi:</p>
${table([
    ['羊年大吉', 'yángnián dàjí', 'Năm Mùi đại cát'],
    ['羊年快乐', 'yángnián kuàilè', 'Năm Mùi vui vẻ'],
    ['三羊开泰', 'sān yáng kāi tài', 'Khởi đầu tốt lành (nghĩa đen: ba con dê mở vận may)'],
    ['喜气洋洋', 'xǐqì yángyáng', 'Tràn ngập niềm vui']
  ])}
<p>Câu ${zh('喜气洋洋')} hay ở chỗ ${zh('洋')} đọc giống hệt ${zh('羊')}, nên người Trung Quốc thích dùng nó để chơi chữ trong năm Mùi.</p>

<h2>Câu chúc theo từng người nhận</h2>
<h3>Chúc ông bà, bố mẹ</h3>
${table([
    ['祝您身体健康', 'zhù nín shēntǐ jiànkāng', 'Chúc ông/bà mạnh khoẻ'],
    ['健康长寿', 'jiànkāng chángshòu', 'Mạnh khoẻ sống lâu'],
    ['平平安安', 'píngpíng ān\'ān', 'Bình an'],
    ['阖家幸福', 'héjiā xìngfú', 'Cả nhà hạnh phúc']
  ])}
<p>Với người lớn tuổi, hãy dùng ${zh('您')} (nín) thay cho ${zh('你')} (nǐ).</p>

<h3>Chúc thầy cô</h3>
${table([
    ['老师，新年快乐', 'lǎoshī, xīnnián kuàilè', 'Chúc thầy/cô năm mới vui vẻ'],
    ['工作顺利', 'gōngzuò shùnlì', 'Công việc thuận lợi'],
    ['万事如意', 'wànshì rúyì', 'Vạn sự như ý']
  ])}

<h3>Chúc bạn bè, bạn học</h3>
${table([
    ['心想事成', 'xīn xiǎng shì chéng', 'Muốn gì được nấy'],
    ['学习进步', 'xuéxí jìnbù', 'Học hành tiến bộ'],
    ['天天开心', 'tiāntiān kāixīn', 'Ngày nào cũng vui'],
    ['考试顺利', 'kǎoshì shùnlì', 'Thi cử thuận lợi']
  ])}

<h3>Chúc sếp, đồng nghiệp, khách hàng</h3>
${table([
    ['步步高升', 'bùbù gāoshēng', 'Thăng tiến từng bước'],
    ['生意兴隆', 'shēngyì xīnglóng', 'Buôn bán phát đạt'],
    ['财源广进', 'cáiyuán guǎng jìn', 'Tiền tài vào nhiều'],
    ['合作愉快', 'hézuò yúkuài', 'Hợp tác vui vẻ']
  ])}
<p>Với đồng nghiệp, chọn ${zh('工作顺利')} hoặc ${zh('步步高升')}. ${zh('生意兴隆')} chỉ hợp với người làm kinh doanh, chúc nhân viên văn phòng câu này sẽ hơi lạ.</p>

<h2>Người ta chúc mình thì đáp lại thế nào?</h2>
<ul>
<li>${zh('谢谢，你也是！')} Xièxie, nǐ yě shì! (Cảm ơn, bạn cũng vậy nhé!)</li>
<li>${zh('谢谢，您也是！')} Xièxie, nín yě shì! (Dùng với người lớn, khách hàng.)</li>
<li>${zh('同喜同喜！')} Tóng xǐ tóng xǐ! (Cùng vui cùng vui, đáp lại khi được chúc ${zh('恭喜')}.)</li>
<li>${zh('也祝你新年快乐！')} Yě zhù nǐ xīnnián kuàilè! (Cũng chúc bạn năm mới vui vẻ!)</li>
</ul>

<h2>Tin nhắn mẫu, chép là gửi được</h2>
<p><strong>Gửi thầy cô:</strong></p>
<blockquote>${zh('老师，新年快乐！谢谢您一年来的帮助。祝您身体健康，万事如意！')}<br>Thưa thầy/cô, chúc mừng năm mới! Cảm ơn thầy/cô đã giúp đỡ em suốt một năm qua. Chúc thầy/cô mạnh khoẻ, vạn sự như ý!</blockquote>
<p><strong>Gửi bạn bè:</strong></p>
<blockquote>${zh('新年快乐！祝你新的一年天天开心，考试顺利！')}<br>Chúc mừng năm mới! Chúc cậu năm mới ngày nào cũng vui, thi cử thuận lợi!</blockquote>
<p><strong>Gửi khách hàng, đối tác:</strong></p>
<blockquote>${zh('新年好！感谢您一直以来的支持。祝您生意兴隆，阖家幸福！')}<br>Chào năm mới! Cảm ơn anh/chị đã luôn ủng hộ. Chúc anh/chị buôn bán phát đạt, gia đình hạnh phúc!</blockquote>

<h2>4 điều nên tránh khi chúc Tết người Trung Quốc</h2>
<ol>
<li><strong>Tránh số 4</strong> trong tiền lì xì, vì ${zh('四')} (sì) đọc gần giống ${zh('死')} (sǐ, chết).</li>
<li><strong>Không mở lì xì trước mặt người tặng.</strong> Nhận bằng hai tay, nói cảm ơn rồi cất đi.</li>
<li><strong>Không nhắc chuyện ốm đau, nợ nần, chết chóc</strong> trong mấy ngày đầu năm.</li>
<li><strong>Không tặng đồng hồ.</strong> ${zh('送钟')} (sòng zhōng, tặng đồng hồ) đọc giống hệt ${zh('送终')} (lo việc cuối đời cho người thân).</li>
</ol>
<p>Lỡ làm vỡ bát đĩa ngày Tết, bạn nói ngay ${zh('岁岁平安')} (suìsuì píng'ān, năm nào cũng bình an). ${zh('岁')} đọc giống ${zh('碎')} (vỡ), nên câu này biến chuyện xui thành lời chúc.</p>

<h2>Bài tập nhỏ: chọn câu chúc phù hợp</h2>
<ol>
<li>Bà của bạn người Trung Quốc năm nay 80 tuổi. Chọn ${zh('步步高升')} hay ${zh('健康长寿')}?</li>
<li>Một khách hàng mở cửa hàng quần áo. Chọn ${zh('生意兴隆')} hay ${zh('学习进步')}?</li>
<li>Ngày 1/1 dương lịch, gửi cho bạn học. Chọn ${zh('春节快乐')} hay ${zh('新年快乐')}?</li>
<li>Thầy giáo chúc bạn ${zh('新年快乐')}. Đáp lại ${zh('你也是')} hay ${zh('您也是')}?</li>
</ol>
<p><strong>Đáp án:</strong> 1. ${zh('健康长寿')} (chúc sức khoẻ, sống lâu). 2. ${zh('生意兴隆')} (người làm kinh doanh). 3. ${zh('新年快乐')} (${zh('春节')} là Tết âm lịch). 4. ${zh('您也是')} (kính trọng thầy cô).</p>

<h2>Học thêm để tự viết lời chúc của mình</h2>
<p>Các từ ${zh('快乐')} (vui vẻ), ${zh('身体')} (sức khoẻ), ${zh('过年')} (đón Tết) đều nằm trong <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">200 từ vựng HSK 2</a>, còn ${zh('谢谢')}, ${zh('老师')} có trong <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1</a>. Bạn có thể luyện bằng bài tập tương tác trong khoá <a href="/courses/4f5d3cd7-2655-42d4-8c25-aa316c8a5f8c">học tiếng Trung theo chủ đề</a> của HSK 360. Nếu năm mới định đi thi, hãy xem trước <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK 2027</a>.</p>
`;

const posts = [{
  slug: 'chuc-mung-nam-moi-tieng-trung', cover: 'chuc-mung-nam-moi-tieng-trung.jpg', category: 'Kinh nghiệm học tiếng Trung',
  title: 'Chúc mừng năm mới tiếng Trung 2027: câu chúc theo từng người, có pinyin',
  seoTitle: 'Chúc mừng năm mới tiếng Trung 2027, có pinyin',
  description: 'Câu chúc mừng năm mới tiếng Trung 2027 cho ông bà, thầy cô, bạn bè, sếp và khách hàng, có pinyin, cách đáp lại, tin nhắn mẫu và điều nên tránh.',
  focusKeyword: 'chúc mừng năm mới tiếng Trung', coverAlt: 'Chúc mừng năm mới bằng tiếng Trung 2027', content,
  art: { badge: 'Tết 2027 · Năm Đinh Mùi', title: ['Chúc mừng năm mới', 'bằng tiếng Trung'], sub: 'Câu chúc theo từng người · có pinyin', hanzi: '福' }
}];

module.exports = { posts, categories: [] };
