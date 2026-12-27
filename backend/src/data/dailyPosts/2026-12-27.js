/** Ngày 27/12/2026: seri Chinh phục HSK 3 ngày 2 (đọc hiểu, điền từ, 刚 và 刚才) + bài viết theo bài học HSK 1 bài 4, 5. */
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
const options = (list) => list.map((o, i) => `${'ABCDEF'[i]}. ${zh(o)}`).join('&nbsp;&nbsp; ');

const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const COURSE1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const LESSON4 = '/lessons/30079c81-730a-48ca-8f0c-6a0321023bd6';
const LESSON5 = '/lessons/80f2d173-8267-43b3-8ee1-50f801a89d15';
const LESSON6 = '/lessons/0a60856a-54d6-4815-bf11-c4852b95b464';
const OLD4 = '/lessons/967ff551-6c2e-4fee-8a63-be67ce6e9938';
const OLD5 = '/lessons/32a3f8af-e043-4b4c-9783-0b979e743769';
const LESSON_JIUYAO = '/lessons/17abc424-56bf-4404-a5ae-865b85ffeb4a';
// Tài liệu "新版HSK（1-6级）考试结构与样题示例" của 汉考国际, bản đăng tại Viện Khổng Tử Heidelberg.
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';

const docHieu = `
<p>Phần <strong>đọc hiểu HSK 3</strong> trong đề mới có 30 câu, làm trong 30 phút, tức là mỗi câu đúng 1 phút. Nhiều bạn hết giờ không phải vì đọc chậm, mà vì đọc cả bài rồi mới xem câu hỏi. Bài này chỉ cách làm từng dạng và cho bạn 8 câu luyện có đáp án.</p>

<h2>Đọc hiểu HSK 3 mới gồm 3 dạng nào?</h2>
${table(['Dạng', 'Câu', 'Bạn làm gì', 'Nên dùng'], [
    ['Ghép câu', '31-40', 'Tìm câu đi cùng trong A-F', '7 phút'],
    ['Điền từ', '41-50', 'Chọn từ A-F vào chỗ trống', '8 phút'],
    ['Đoạn văn', '51-60', 'Đọc đoạn, chọn A, B, C', '12 phút']
  ])}
<p>Còn 3 phút để soát lại. Dạng câu lấy theo <a href="${OFFICIAL}">tài liệu đề mẫu của đơn vị ra đề HSK</a> (tiếng Trung, 12/2025). Cách chia phút là gợi ý của HSK 360.</p>

<h2>Dạng 1: ghép câu, tìm "một cặp nói chuyện"</h2>
<p>Hai câu cần ghép thường là một hỏi một đáp, hoặc một câu nói và câu nối tiếp. Làm theo 3 bước:</p>
<ol>
<li><strong>Tìm câu hỏi trước.</strong> Câu hỏi "mấy giờ" phải có giờ trong câu đáp, câu hỏi "vì sao" phải có lý do.</li>
<li><strong>Tìm từ thay thế.</strong> Thấy ${zh('他')}, ${zh('它')}, ${zh('这')}, ${zh('里面')} thì hỏi: nó đang chỉ cái gì ở câu kia?</li>
<li><strong>Gạch câu đã dùng.</strong> Mỗi câu chỉ dùng một lần, càng về sau càng dễ.</li>
</ol>

<h2>Dạng 2: điền từ, nhìn loại từ trước nghĩa sau</h2>
<p>Trước chỗ trống là ${zh('很')} thì cần tính từ, là ${zh('一双')} thì cần danh từ. Loại được theo loại từ là chỉ còn 2, 3 đáp án. Cách làm chi tiết và 10 câu luyện nằm ở bài <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a>.</p>

<h2>Dạng 3: đoạn văn, đọc câu hỏi trước</h2>
<ol>
<li>Đọc câu có dấu ★ và gạch một từ khoá.</li>
<li>Lướt đoạn văn để tìm chỗ có từ khoá đó, đọc kỹ câu ấy và câu ngay sau.</li>
<li>So với A, B, C. Đáp án đúng hay nói lại bằng <strong>từ khác</strong>, còn đáp án sai hay chép y nguyên một từ trong đoạn.</li>
</ol>
<p>Để ý hai chữ ${zh('但是')} và ${zh('不过')}: ý chính hầu như luôn nằm phía sau.</p>

<h2>Luyện 8 câu đọc hiểu HSK 3 có đáp án</h2>
<p><strong>A. Ghép câu.</strong> Chọn trong 5 câu sau:</p>
<p>A. ${zh('你的行李怎么这么多？')}<br>B. ${zh('你看见我的手机了吗？')}<br>C. ${zh('生日快乐！这是送给你的。')}<br>D. ${zh('明天我们几点见面？')}<br>E. ${zh('你为什么不坐电梯？')}</p>
<ol>
<li>${zh('八点吧，早一点儿路上人少。')}</li>
<li>${zh('走楼梯对身体好，我家也只在三楼。')}</li>
<li>${zh('里面都是给家人买的礼物。')}</li>
<li>${zh('谢谢！我可以现在打开看看吗？')}</li>
<li>${zh('你刚才不是放在包里了吗？')}</li>
</ol>
<p><strong>B. Đọc đoạn văn, chọn A, B, C</strong></p>
<ol start="6">
<li>${zh('我以前每天开车上班，路上要花一个小时。上个月我开始坐地铁，只要四十分钟，还可以在车上看书。')}<br>★ ${zh('他觉得坐地铁怎么样？')}<br>${options(['很贵', '可以看书', '离家很远'])}</li>
<li>${zh('小王，你的感冒好点儿了吗？今天的会你不用来了，在家好好休息。会上说的事情，我晚上发邮件告诉你。')}<br>★ ${zh('说话人让小王：')}<br>${options(['去开会', '写邮件', '在家休息'])}</li>
<li>${zh('这家店的衣服不便宜，但是质量很好。我三年前买的一件大衣，现在还像新的一样。')}<br>★ ${zh('关于这家店的衣服，可以知道：')}<br>${options(['很便宜', '能穿很久', '颜色很多'])}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li><strong>D.</strong> Hỏi mấy giờ, đáp có giờ ${zh('八点')}.</li>
<li><strong>E.</strong> Hỏi vì sao không đi thang máy, đáp là đi thang bộ tốt cho sức khoẻ.</li>
<li><strong>A.</strong> ${zh('里面')} là bên trong hành lý.</li>
<li><strong>C.</strong> Được tặng quà thì cảm ơn và xin mở ra xem.</li>
<li><strong>B.</strong> Thứ để trong túi là điện thoại.</li>
<li><strong>B.</strong> Đoạn không nói tới giá vé hay khoảng cách.</li>
<li><strong>C.</strong> Bẫy là B: người viết e-mail là người nói, không phải ${zh('小王')}.</li>
<li><strong>B.</strong> "Ba năm vẫn như mới" nói bằng cách khác là mặc được lâu. A sai vì đoạn nói ${zh('不便宜')}.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Gặp từ không biết thì làm sao?</h3>
<p>Bỏ qua, đọc hết câu rồi đoán. Đa số câu hỏi vẫn làm được khi thiếu một từ. Dừng lại 1 phút cho một từ là mất một câu khác.</p>
<h3>Đề cũ còn dùng để luyện được không?</h3>
<p>Được, vì dạng ghép câu, điền từ và đoạn văn vẫn giống. Nhưng phần nghe và viết đã đổi, bạn xem <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo đề mới</a>.</p>
<h3>Mỗi ngày nên luyện bao nhiêu?</h3>
<p>Khoảng 10 câu có bấm giờ 10 phút, rồi 10 phút xem lại câu sai. Từ nào làm bạn chọn sai thì học trong <a href="${HSK3}">khoá HSK 3</a>. Phần nghe luyện theo bài <a href="/bai-viet/luyen-nghe-hsk-3">luyện nghe HSK 3</a>.</p>
`;

const dienTu = `
<p>Dạng <strong>bài tập điền từ HSK 3</strong> cho 6 từ A đến F và các câu có chỗ trống, nhìn thì dễ mà rất hay mất điểm vì từ nào cũng "nghe được". Bài này có cách làm 4 bước, bảng nhận biết loại từ và 10 câu đúng dạng đề mới, đáp án giải thích từng câu.</p>

<h2>Dạng điền từ trong đề HSK 3 mới</h2>
<p>Đây là câu 41 đến 50 của phần đọc. Câu 41-45 là câu đơn, câu 46-50 là đoạn hội thoại hai lượt. Mỗi nhóm có 6 từ, trong đó một từ đã dùng làm ví dụ, nên mỗi từ còn lại dùng đúng một lần (<a href="${OFFICIAL}">đề mẫu chính thức</a>, tiếng Trung).</p>

<h2>4 bước chọn đúng</h2>
<ol>
<li><strong>Gạch từ đã làm ví dụ.</strong> Còn đúng 5 từ cho 5 câu.</li>
<li><strong>Ghi loại từ</strong> cạnh mỗi từ: danh, động, tính, lượng.</li>
<li><strong>Nhìn hai bên chỗ trống</strong> để biết cần loại từ nào, theo bảng dưới.</li>
<li><strong>Làm câu chắc chắn trước</strong>, câu khó để cuối. Khi đó chỉ còn 1, 2 từ để chọn.</li>
</ol>
${table(['Thấy gì quanh chỗ trống', 'Cần loại từ', 'Ví dụ'], [
    ['Sau 很, 真, 太', 'Tính từ', zh('很认真')],
    ['Sau số từ: 一, 两, 几', 'Lượng từ', zh('一条裤子')],
    ['Sau 的, hoặc sau lượng từ', 'Danh từ', zh('我的办公室')],
    ['Sau 想, 要, 能, 请', 'Động từ', zh('请回答')],
    ['Giữa chủ ngữ và động từ', 'Phó từ', zh('他终于来了')]
  ])}

<h2>Bài tập điền từ HSK 3: nhóm 1, câu đơn</h2>
<p>${options(['附近', '检查', '努力', '双', '离开', '新鲜'])}</p>
<p><em>Ví dụ: ${zh('这些水果很（ F ）。')}</em></p>
<ol>
<li>${zh('我想买一（　）舒服点儿的运动鞋。')}</li>
<li>${zh('我家（　）有一个很大的公园，走路五分钟就到。')}</li>
<li>${zh('交作业以前，请再（　）一下你写的句子。')}</li>
<li>${zh('她学习很（　），每天都复习到十点。')}</li>
<li>${zh('飞机八点起飞，我们六点就得（　）宾馆。')}</li>
</ol>

<h2>Nhóm 2: hội thoại</h2>
<p>${options(['一直', '着急', '关于', '借', '变化', '放心'])}</p>
<p><em>Ví dụ: ${zh('甲：你一个人去没问题吧？乙：（ F ）吧，我去过很多次了。')}</em></p>
<ol start="6">
<li>${zh('甲：别（　），火车半个小时以后才开。乙：那就好，我以为要迟到了。')}</li>
<li>${zh('甲：我能（　）一下你的词典吗？乙：可以，用完还给我就行。')}</li>
<li>${zh('甲：你在看什么书？乙：一本（　）中国历史的书。')}</li>
<li>${zh('甲：几年没来，这里的（　）真大！乙：是啊，多了很多高楼。')}</li>
<li>${zh('甲：你上午怎么没接电话？乙：我（　）在开会，没听见。')}</li>
</ol>

<h3>Đáp án và giải thích</h3>
<ol>
<li><strong>D ${zh('双')}</strong> (shuāng, đôi): sau ${zh('一')} cần lượng từ, giày đi với ${zh('双')}.</li>
<li><strong>A ${zh('附近')}</strong> (fùjìn, gần đây): đi bộ 5 phút là tới.</li>
<li><strong>B ${zh('检查')}</strong> (jiǎnchá, kiểm tra): ${zh('一下')} đứng sau động từ.</li>
<li><strong>C ${zh('努力')}</strong> (nǔlì, chăm chỉ): sau ${zh('很')} là tính từ. ${zh('新鲜')} cũng là tính từ nhưng chỉ tả đồ ăn, không khí.</li>
<li><strong>E ${zh('离开')}</strong> (líkāi, rời khỏi): ${zh('得')} (děi, phải) cộng động từ.</li>
<li><strong>B ${zh('着急')}</strong> (zháojí, sốt ruột): ${zh('别着急')} là "đừng cuống".</li>
<li><strong>D ${zh('借')}</strong> (jiè, mượn): vế sau có ${zh('还')} (huán, trả).</li>
<li><strong>C ${zh('关于')}</strong> (guānyú, về): sách về lịch sử.</li>
<li><strong>E ${zh('变化')}</strong> (biànhuà, thay đổi): sau ${zh('的')} cần danh từ.</li>
<li><strong>A ${zh('一直')}</strong> (yìzhí, suốt): đứng trước ${zh('在开会')}, họp suốt.</li>
</ol>
<p>Đúng 8 câu trở lên là bạn vững dạng này. Sai câu 1, 2, 5, 9 thường là do chưa nhìn loại từ; sai câu 8, 10 là do thiếu từ vựng.</p>

<h2>3 cặp từ hay bị gài</h2>
<ul>
<li><strong>${zh('离')} và ${zh('从')}:</strong> ${zh('我家离学校很近')} (nhà tôi cách trường rất gần) nói khoảng cách; ${zh('从家到学校')} (từ nhà đến trường) nói điểm đi.</li>
<li><strong>${zh('才')} và ${zh('就')}:</strong> một bên muộn, một bên sớm, xem <a href="/bai-viet/phan-biet-cai-va-jiu">phân biệt ${zh('才')} và ${zh('就')}</a>.</li>
<li><strong>${zh('刚')} và ${zh('刚才')}:</strong> nghĩa gần giống mà vị trí khác nhau, xem <a href="/bai-viet/phan-biet-gang-va-gangcai">phân biệt ${zh('刚')} và ${zh('刚才')}</a>.</li>
</ul>

<h2>Câu hỏi hay gặp</h2>
<h3>Hai từ đều hợp thì chọn thế nào?</h3>
<p>Để cả hai lại, làm câu khác. Mỗi từ chỉ dùng một lần nên thường một trong hai sẽ bị câu khác "lấy mất".</p>
<h3>Điền từ có cần viết chữ Hán không?</h3>
<p>Không, bạn chỉ chọn chữ cái. Phần viết chữ nằm ở cuối đề. Cách làm hai dạng đọc còn lại có ở bài <a href="/bai-viet/doc-hieu-hsk-3">đọc hiểu HSK 3</a>.</p>
<h3>Luyện thêm ở đâu?</h3>
<p>Mỗi bài trong <a href="${HSK3}">khoá HSK 3</a> đều có bài tập tương tác, làm trên điện thoại và chấm ngay.</p>
`;

const gang = `
<p>Muốn <strong>phân biệt 刚 và 刚才</strong>, bạn chỉ cần nhớ một câu: ${zh('刚才')} (gāngcái) trả lời "<strong>lúc nào</strong>", còn ${zh('刚')} (gāng) nói việc "<strong>vừa mới</strong> xảy ra". Còn ${zh('刚刚')} (gānggāng) gần như là anh em sinh đôi của ${zh('刚')}. Dưới đây là bảng so sánh, mẹo thử nhanh và 10 câu bài tập có đáp án.</p>

<h2>Bảng phân biệt 刚 và 刚才, 刚刚</h2>
${table(['', '刚 / 刚刚', '刚才'], [
    ['Loại từ', 'Phó từ', 'Danh từ chỉ thời gian'],
    ['Nghĩa', 'vừa mới', 'lúc nãy'],
    ['Đứng ở đâu', 'Sau chủ ngữ, trước động từ', 'Trước hoặc sau chủ ngữ'],
    ['Đi với 没, 不', 'Không', 'Được'],
    ['Đi với khoảng thời gian', 'Được: 刚来三天', 'Không'],
    ['Thêm 的 + danh từ', 'Không', 'Được: 刚才的电话']
  ])}

<h2>刚才: lúc nãy, chỉ cách đây ít phút</h2>
<ul>
<li>${zh('刚才谁来了？')} Gāngcái shéi lái le? (Lúc nãy ai đến thế?)</li>
<li>${zh('我刚才没听见。')} Wǒ gāngcái méi tīngjiàn. (Lúc nãy tôi không nghe thấy.)</li>
<li>${zh('刚才的菜很好吃。')} Gāngcái de cài hěn hǎochī. (Món lúc nãy rất ngon.)</li>
</ul>
<p>Nó giống hệt các từ ${zh('昨天')}, ${zh('今天')}. Chỗ nào đặt được ${zh('昨天')} thì đặt được ${zh('刚才')}.</p>

<h2>刚: vừa mới, lâu hay chóng là do cảm giác</h2>
<ul>
<li>${zh('我刚到家。')} Wǒ gāng dào jiā. (Tôi vừa về đến nhà.)</li>
<li>${zh('他刚来越南三个月。')} Tā gāng lái Yuènán sān ge yuè. (Anh ấy mới đến Việt Nam ba tháng.)</li>
<li>${zh('我刚要睡觉，电话就响了。')} Wǒ gāng yào shuìjiào, diànhuà jiù xiǎng le. (Tôi vừa định ngủ thì điện thoại reo.)</li>
</ul>
<p>Ba tháng vẫn dùng ${zh('刚')} được, vì người nói thấy thế là còn mới. ${zh('刚才')} thì không: "lúc nãy ba tháng" nghe vô lý ngay cả trong tiếng Việt.</p>

<h2>Còn 刚刚 thì sao?</h2>
<p>Trong bài thi, bạn cứ coi ${zh('刚刚')} như ${zh('刚')}, nghe nhấn mạnh hơn một chút: ${zh('他刚刚走。')} Tā gānggāng zǒu. (Anh ấy vừa mới đi xong.) Khi nói chuyện, người Trung Quốc cũng dùng ${zh('刚刚')} thay cho ${zh('刚才')}, ví dụ ${zh('刚刚谁来了？')} Nghe thấy thì hiểu là "lúc nãy", không cần bối rối.</p>

<h2>Mẹo thử nhanh trong 3 giây</h2>
<p>Dịch chỗ trống sang tiếng Việt:</p>
<ul>
<li>Thay bằng "<strong>lúc nãy</strong>" thấy xuôi thì chọn ${zh('刚才')}.</li>
<li>Thay bằng "<strong>vừa mới</strong>" thấy xuôi thì chọn ${zh('刚')}.</li>
<li>Thấy ${zh('没')}, ${zh('不')} ngay sau chỗ trống: ${zh('刚才')}. Thấy khoảng thời gian như ${zh('三天')}, ${zh('两个月')} ở phía sau: ${zh('刚')}.</li>
</ul>

<h2>Bài tập phân biệt 刚 và 刚才</h2>
<p><strong>A. Điền 刚 hoặc 刚才</strong></p>
<ol>
<li>（　）${zh('你给谁打电话了？')}</li>
<li>${zh('我')}（　）${zh('到公司，还没吃早饭。')}</li>
<li>${zh('对不起，我')}（　）${zh('没听清楚，请再说一遍。')}</li>
<li>${zh('她')}（　）${zh('学了两个月汉语，说得还不太好。')}</li>
<li>（　）${zh('的那个人是谁？')}</li>
<li>${zh('我们')}（　）${zh('要出门，就下雨了。')}</li>
<li>${zh('你')}（　）${zh('为什么不高兴？现在好了吗？')}</li>
<li>${zh('弟弟')}（　）${zh('满五岁，还没上学。')}</li>
</ol>
<p><strong>B. Tìm chỗ sai</strong></p>
<ol start="9">
<li>${zh('我刚没看见你。')}</li>
<li>${zh('他刚才来中国三天。')}</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('刚才')}: đứng trước chủ ngữ, nghĩa là lúc nãy.</li>
<li>${zh('刚')}: vừa mới đến.</li>
<li>${zh('刚才')}: phía sau có ${zh('没')}.</li>
<li>${zh('刚')}: phía sau có ${zh('两个月')}.</li>
<li>${zh('刚才')}: phía sau có ${zh('的')}, "người lúc nãy".</li>
<li>${zh('刚')}: mẫu ${zh('刚…就…')}, vừa định... thì...</li>
<li>${zh('刚才')}: so lúc nãy với ${zh('现在')} (bây giờ).</li>
<li>${zh('刚')}: vừa tròn 5 tuổi.</li>
<li>Sửa: ${zh('我刚才没看见你。')} ${zh('刚')} không đi với ${zh('没')}.</li>
<li>Sửa: ${zh('他刚来中国三天。')} Có ${zh('三天')} thì dùng ${zh('刚')}.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>刚才 có phải là 刚 cộng 才 không?</h3>
<p>Không. ${zh('刚才')} là một từ. Còn ${zh('才')} đứng một mình lại nói việc xảy ra muộn: ${zh('他才来')} (giờ này anh ấy mới đến). Xem kỹ ở bài <a href="/bai-viet/phan-biet-cai-va-jiu">phân biệt ${zh('才')} và ${zh('就')}</a>.</p>
<h3>Sau 刚 có cần 了 không?</h3>
<p>Thường không cần, vì ${zh('刚')} đã nói việc vừa xong: ${zh('我刚到')}. Còn việc <strong>sắp</strong> xảy ra thì dùng ${zh('就要…了')}, luyện ở bài <a href="${LESSON_JIUYAO}">要…了, 快…了, 就要…了</a>.</p>
<h3>HSK 3 hỏi phần này ở đâu?</h3>
<p>Hay gặp nhất trong dạng điền từ và ghép câu. Bạn luyện tiếp với <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a>.</p>
`;

const bai4 = `
<p><strong>HSK 1 bài 4</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我有两个孩子')}, nghĩa là "Tôi có hai đứa con". Bài này giúp bạn kể về gia đình, đếm người và hỏi tuổi cho đúng phép. Dưới đây là từ vựng, 5 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON4}">bài học tương tác ${zh('我有两个孩子')}</a>.</p>

<h2>Từ vựng HSK 1 bài 4</h2>
<h3>Người trong nhà</h3>
${vocab([
    ['家', 'jiā', 'nhà, gia đình'],
    ['爸爸', 'bàba', 'bố'],
    ['妈妈', 'māma', 'mẹ'],
    ['哥哥', 'gēge', 'anh trai'],
    ['妹妹', 'mèimei', 'em gái'],
    ['孩子', 'háizi', 'con, trẻ con'],
    ['儿子', 'érzi', 'con trai'],
    ['女儿', "nǚ'ér", 'con gái'],
    ['他', 'tā', 'anh ấy']
  ])}
<h3>Số lượng, tuổi và từ khác</h3>
${vocab([
    ['有', 'yǒu', 'có'],
    ['没有', 'méiyǒu', 'không có'],
    ['几', 'jǐ', 'mấy'],
    ['多少', 'duōshao', 'bao nhiêu'],
    ['个', 'gè', 'cái, người (lượng từ chung)'],
    ['口', 'kǒu', 'lượng từ đếm người trong nhà'],
    ['两', 'liǎng', 'hai'],
    ['岁', 'suì', 'tuổi'],
    ['今年', 'jīnnián', 'năm nay'],
    ['多大', 'duō dà', 'bao nhiêu tuổi'],
    ['和', 'hé', 'và'],
    ['呢', 'ne', 'còn... thì sao?']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('口')} là cái miệng. Đếm người trong nhà bằng ${zh('口')}, đúng như tiếng Việt nói "nhà có bốn miệng ăn".</p>

<h2>Ngữ pháp HSK 1 bài 4: 5 điểm cần nắm</h2>
<h3>1. Có và không có: 有, 没有</h3>
<p>${zh('我有一个妹妹。')} Wǒ yǒu yí ge mèimei. (Tôi có một em gái.) Nói không có phải dùng ${zh('没有')}. Câu ${zh('我不有妹妹')} là <strong>sai</strong>: ${zh('有')} không bao giờ đi với ${zh('不')}.</p>
<h3>2. Giữa số và người phải có 个</h3>
<p>Tiếng Việt nói "hai con", tiếng Trung phải nói ${zh('两个孩子')}. Công thức: <strong>số + lượng từ + danh từ</strong>. Đếm người trong nhà thì dùng ${zh('口')}: ${zh('我家有四口人。')} Wǒ jiā yǒu sì kǒu rén. (Nhà tôi có bốn người.)</p>
<h3>3. Hai chữ "hai": 二 và 两</h3>
${table(['Dùng 二 (èr)', 'Dùng 两 (liǎng)'], [
    ['Đếm số: 一, 二, 三', 'Trước lượng từ: 两个, 两口'],
    ['Trong số lớn: 十二, 二十', '两个孩子 (hai đứa con)']
  ])}
<h3>4. Hỏi lại cho nhanh với 呢</h3>
<p>Nói về mình xong, thêm ${zh('你呢？')} là hỏi ngược lại được: ${zh('我有两个哥哥，你呢？')} Wǒ yǒu liǎng ge gēge, nǐ ne? (Tôi có hai anh trai, còn bạn?)</p>
<h3>5. Hỏi tuổi: 几岁 hay 多大?</h3>
<p>Trẻ dưới 10 tuổi thì hỏi ${zh('几岁')}: ${zh('他几岁？')} (Cháu mấy tuổi?) Từ 10 tuổi trở lên hỏi ${zh('多大')}: ${zh('你今年多大？')} (Năm nay bạn bao nhiêu tuổi?) Trả lời không cần chữ ${zh('是')}: ${zh('我今年二十岁。')}</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 4.</p>
${dialogue([
    ['A', '你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Nhà bạn có mấy người?'],
    ['B', '三口人：爸爸、妈妈和我。你呢？', 'Sān kǒu rén: bàba, māma hé wǒ. Nǐ ne?', 'Ba người: bố, mẹ và tôi. Còn bạn?'],
    ['A', '我家有五口人，我有两个孩子。', 'Wǒ jiā yǒu wǔ kǒu rén, wǒ yǒu liǎng ge háizi.', 'Nhà tôi có năm người, tôi có hai đứa con.'],
    ['B', '孩子几岁？', 'Háizi jǐ suì?', 'Các cháu mấy tuổi?'],
    ['A', '儿子六岁，女儿三岁。', "Érzi liù suì, nǚ'ér sān suì.", 'Con trai sáu tuổi, con gái ba tuổi.']
  ])}

<h2>Bài tập HSK 1 bài 4 có đáp án</h2>
<p><strong>A. Điền 二, 两, 口, 个 hoặc 没</strong></p>
<ol>
<li>${zh('我有')}（　）${zh('个哥哥。')}</li>
<li>${zh('他家有六')}（　）${zh('人。')}</li>
<li>${zh('我')}（　）${zh('有女儿。')}</li>
<li>${zh('我今年十')}（　）${zh('岁。')} (12 tuổi)</li>
<li>${zh('她有三')}（　）${zh('学生。')}</li>
</ol>
<p><strong>B. Chọn câu hỏi đúng</strong></p>
<ol start="6">
<li>Hỏi tuổi một em bé: A ${zh('你几岁？')} B ${zh('你多少？')}</li>
<li>Hỏi tuổi bạn cùng lớp đại học: A ${zh('你几岁？')} B ${zh('你多大？')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Nhà tôi có bốn người.</li>
<li>Tôi không có anh trai, còn bạn?</li>
<li>Con gái tôi năm nay tám tuổi.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('两')}: đứng trước lượng từ ${zh('个')}.</li>
<li>${zh('口')}: đếm người trong nhà.</li>
<li>${zh('没')}.</li>
<li>${zh('二')}: số 12 là ${zh('十二')}.</li>
<li>${zh('个')}: học sinh không dùng ${zh('口')}.</li>
<li>A.</li>
<li>B. Hỏi người lớn ${zh('几岁')} nghe như đang nói với trẻ con.</li>
<li>${zh('我家有四口人。')} Wǒ jiā yǒu sì kǒu rén.</li>
<li>${zh('我没有哥哥，你呢？')} Wǒ méiyǒu gēge, nǐ ne?</li>
<li>${zh('我女儿今年八岁。')} Wǒ nǚ'ér jīnnián bā suì.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>几 và 多少 khác gì nhau?</h3>
<p>${zh('几')} hỏi số nhỏ, thường dưới 10, và phải có lượng từ: ${zh('几个孩子')}. ${zh('多少')} hỏi số bất kỳ, có thể bỏ lượng từ: ${zh('多少学生')}.</p>
<h3>Sách của tôi bài 4 là "Cô ấy là giáo viên tiếng Hán của tôi"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD4}">bài 4 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-5">bài 5: ${zh('今天我休息')}</a> để nói ngày tháng, hoặc ôn lại <a href="/bai-viet/hsk-1-bai-3">bài 3</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai5 = `
<p><strong>HSK 1 bài 5</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('今天我休息')}, nghĩa là "Hôm nay tôi nghỉ". Học xong bạn nói được ngày, tháng, thứ và kể mình biết làm gì. Bài viết có từ vựng, 3 điểm ngữ pháp, bảng các thứ trong tuần và 10 câu bài tập có đáp án.</p>
<p>Luyện nghe và làm bài chấm điểm ngay ở <a href="${LESSON5}">bài học tương tác ${zh('今天我休息')}</a>.</p>

<h2>Từ vựng HSK 1 bài 5</h2>
<h3>Ngày tháng</h3>
${vocab([
    ['今天', 'jīntiān', 'hôm nay'],
    ['月', 'yuè', 'tháng'],
    ['号', 'hào', 'ngày (khi nói)'],
    ['日', 'rì', 'ngày (khi viết)'],
    ['星期', 'xīngqī', 'tuần, thứ'],
    ['星期日 / 星期天', 'xīngqīrì / xīngqītiān', 'Chủ nhật']
  ])}
<h3>Việc nhà và từ khác</h3>
${vocab([
    ['休息', 'xiūxi', 'nghỉ ngơi'],
    ['下班', 'xiàbān', 'tan làm'],
    ['会', 'huì', 'biết (làm gì)'],
    ['做饭', 'zuòfàn', 'nấu cơm'],
    ['菜', 'cài', 'món ăn, rau'],
    ['面条儿', 'miàntiáor', 'mì sợi'],
    ['饺子', 'jiǎozi', 'sủi cảo'],
    ['一些', 'yìxiē', 'một ít, một vài'],
    ['新', 'xīn', 'mới'],
    ['电脑', 'diànnǎo', 'máy tính'],
    ['真', 'zhēn', 'thật là'],
    ['好看', 'hǎokàn', 'đẹp'],
    ['喜欢', 'xǐhuan', 'thích'],
    ['它', 'tā', 'nó']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('电脑')} là ${zh('电')} (điện) cộng ${zh('脑')} (não): "bộ não chạy điện" chính là máy tính.</p>

<h2>Ngữ pháp HSK 1 bài 5: 3 điểm cần nắm</h2>
<h3>1. Ngày tháng nói từ lớn đến nhỏ</h3>
<p>Tiếng Việt nói "ngày 8 tháng 3", tiếng Trung đảo lại: <strong>tháng trước, ngày sau</strong>: ${zh('三月八号')} sān yuè bā hào. Đủ cả năm thì là năm, tháng, ngày rồi tới thứ.</p>
${table(['Tiếng Việt', 'Tiếng Trung', 'Pinyin'], [
    ['Thứ Hai', zh('星期一'), 'xīngqīyī'],
    ['Thứ Ba', zh('星期二'), "xīngqī'èr"],
    ['Thứ Tư', zh('星期三'), 'xīngqīsān'],
    ['Thứ Năm', zh('星期四'), 'xīngqīsì'],
    ['Thứ Sáu', zh('星期五'), 'xīngqīwǔ'],
    ['Thứ Bảy', zh('星期六'), 'xīngqīliù'],
    ['Chủ nhật', zh('星期天'), 'xīngqītiān']
  ])}
<p><strong>Bẫy cho người Việt:</strong> thứ Hai là ${zh('星期一')} (số một). Cứ lấy số tiếng Việt <strong>trừ đi 1</strong>: thứ Năm là 5 trừ 1, bằng ${zh('星期四')}.</p>
<h3>2. Nói ngày, thứ, tuổi không cần 是</h3>
<p>${zh('今天星期五。')} Jīntiān xīngqīwǔ. (Hôm nay thứ Sáu.) ${zh('我妹妹十岁。')} Wǒ mèimei shí suì. (Em gái tôi 10 tuổi.) Nhưng khi nói "không phải" thì bắt buộc có ${zh('是')}: ${zh('今天不是星期五。')}</p>
<h3>3. 会: biết làm nhờ đã học</h3>
<p>${zh('会')} đứng trước động từ: ${zh('我会做饺子。')} Wǒ huì zuò jiǎozi. (Tôi biết làm sủi cảo.) Phủ định là ${zh('不会')}, không nói ${zh('没会')}. Hỏi thì thêm ${zh('吗')}: ${zh('你会做饭吗？')}</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 5.</p>
${dialogue([
    ['A', '今天星期几？', 'Jīntiān xīngqī jǐ?', 'Hôm nay thứ mấy?'],
    ['B', '今天星期天，我休息。', 'Jīntiān xīngqītiān, wǒ xiūxi.', 'Hôm nay Chủ nhật, tôi nghỉ.'],
    ['A', '太好了！你会做饭吗？', 'Tài hǎo le! Nǐ huì zuòfàn ma?', 'Hay quá! Bạn biết nấu ăn không?'],
    ['B', '我会做面条儿，不会做饺子。你呢？', 'Wǒ huì zuò miàntiáor, bú huì zuò jiǎozi. Nǐ ne?', 'Tôi biết nấu mì, không biết làm sủi cảo. Còn bạn?'],
    ['A', '我会做一些越南菜。', 'Wǒ huì zuò yìxiē Yuènán cài.', 'Tôi biết nấu vài món Việt Nam.']
  ])}

<h2>Bài tập HSK 1 bài 5 có đáp án</h2>
<p><strong>A. Viết bằng tiếng Trung</strong></p>
<ol>
<li>Ngày 20 tháng 11</li>
<li>Thứ Tư</li>
<li>Ngày 1 tháng 1</li>
<li>Thứ Bảy</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="5">
<li>${zh('今天八号九月。')}</li>
<li>${zh('我没会做饭。')}</li>
<li>${zh('今天不星期一。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Hôm nay ngày mấy?</li>
<li>Mẹ tôi biết làm sủi cảo.</li>
<li>Máy tính mới của bạn đẹp thật!</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('十一月二十号')} shíyī yuè èrshí hào.</li>
<li>${zh('星期三')} xīngqīsān: 4 trừ 1 bằng 3.</li>
<li>${zh('一月一号')} yī yuè yī hào.</li>
<li>${zh('星期六')} xīngqīliù.</li>
<li>Sai. Tháng đứng trước: ${zh('今天九月八号。')}</li>
<li>Sai. ${zh('我不会做饭。')}</li>
<li>Sai. Phủ định phải có ${zh('是')}: ${zh('今天不是星期一。')}</li>
<li>${zh('今天几号？')} Jīntiān jǐ hào?</li>
<li>${zh('我妈妈会做饺子。')} Wǒ māma huì zuò jiǎozi.</li>
<li>${zh('你的新电脑真好看！')} Nǐ de xīn diànnǎo zhēn hǎokàn!</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>号 và 日 khác gì nhau?</h3>
<p>Nghĩa như nhau. Khi nói dùng ${zh('号')}, trên giấy tờ, lịch, vé máy bay thường in ${zh('日')}.</p>
<h3>Sách của tôi bài 5 là "Con gái của cô ấy năm nay 20 tuổi"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD5}">bài 5 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="${LESSON6}">bài 6: ${zh('你的手机号是多少')}</a> (Số điện thoại của bạn là bao nhiêu). Quên cách đếm và hỏi tuổi thì ôn lại <a href="/bai-viet/hsk-1-bai-4">bài 4</a>, hoặc xem cả lộ trình ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'doc-hieu-hsk-3', cover: 'doc-hieu-hsk-3.jpg', category: TIPS,
    title: 'Đọc hiểu HSK 3: cách làm 3 dạng bài trong 30 phút',
    seoTitle: 'Đọc hiểu HSK 3: cách làm 3 dạng bài trong 30 phút',
    description: 'Đọc hiểu HSK 3 theo đề mới: cách ghép câu, điền từ và đọc đoạn văn trong 30 phút, mẹo tránh đáp án bẫy và 8 câu luyện có đáp án giải thích.',
    focusKeyword: 'đọc hiểu HSK 3', coverAlt: 'Cách làm phần đọc hiểu HSK 3 trong 30 phút', content: docHieu,
    art: { badge: 'Chinh phục HSK 3', title: ['Đọc hiểu HSK 3', 'trong 30 phút'], sub: '3 dạng bài · Mẹo tránh bẫy · 8 câu luyện', hanzi: '读' }
  },
  {
    slug: 'bai-tap-dien-tu-hsk-3', cover: 'bai-tap-dien-tu-hsk-3.jpg', category: TIPS,
    title: 'Bài tập điền từ HSK 3: 4 bước chọn đúng, có đáp án',
    seoTitle: 'Bài tập điền từ HSK 3: 4 bước chọn đúng, có đáp án',
    description: 'Bài tập điền từ HSK 3 theo dạng đề mới: 10 câu có đáp án giải thích, bảng nhận biết loại từ, 4 bước chọn đúng và 3 cặp từ hay bị gài bẫy.',
    focusKeyword: 'bài tập điền từ HSK 3', coverAlt: 'Bài tập điền từ HSK 3 có đáp án giải thích', content: dienTu,
    art: { badge: 'Chinh phục HSK 3', title: ['Bài tập điền từ', 'HSK 3'], sub: '4 bước · 10 câu có đáp án', hanzi: '填' }
  },
  {
    slug: 'phan-biet-gang-va-gangcai', cover: 'phan-biet-gang-va-gangcai.jpg', category: GRAMMAR,
    title: 'Phân biệt 刚 và 刚才, 刚刚: bảng so sánh và bài tập',
    seoTitle: 'Phân biệt 刚 và 刚才, 刚刚: bảng so sánh, bài tập',
    description: 'Phân biệt 刚 và 刚才, 刚刚 trong tiếng Trung: 刚才 là lúc nãy, 刚 là vừa mới. Có bảng so sánh, mẹo thử trong 3 giây và 10 câu bài tập có đáp án.',
    focusKeyword: 'phân biệt 刚 và 刚才', coverAlt: 'Phân biệt 刚, 刚才 và 刚刚 trong tiếng Trung', content: gang,
    art: { badge: 'Chinh phục HSK 3', title: ['Phân biệt', '刚, 刚才, 刚刚'], sub: 'Mẹo thử 3 giây · 10 câu bài tập', hanzi: '刚' }
  },
  {
    slug: 'hsk-1-bai-4', cover: 'hsk-1-bai-4.jpg', category: HSK1, order: 4,
    title: 'HSK 1 bài 4 (3.0): 我有两个孩子 (Tôi có hai đứa con) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 4 (3.0) 我有两个孩子: từ vựng, bài tập',
    description: 'HSK 1 bài 4 giáo trình 3.0 我有两个孩子: kể về gia đình, đếm người, hỏi tuổi. Có từ vựng, ngữ pháp 有, 两, 几岁 và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 4', coverAlt: 'HSK 1 bài 4 giáo trình 3.0: 我有两个孩子, tôi có hai đứa con', content: bai4,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 4: 我有两个孩子', 'Tôi có hai đứa con'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '家' }
  },
  {
    slug: 'hsk-1-bai-5', cover: 'hsk-1-bai-5.jpg', category: HSK1, order: 5,
    title: 'HSK 1 bài 5 (3.0): 今天我休息 (Hôm nay tôi nghỉ) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 5 (3.0) 今天我休息: từ vựng, bài tập',
    description: 'HSK 1 bài 5 giáo trình 3.0 今天我休息: nói ngày tháng, thứ trong tuần và dùng 会. Có từ vựng, ngữ pháp, hội thoại và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 5', coverAlt: 'HSK 1 bài 5 giáo trình 3.0: 今天我休息, hôm nay tôi nghỉ', content: bai5,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 5: 今天我休息', 'Hôm nay tôi nghỉ'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '休' }
  }
];

module.exports = { posts, categories: [] };
