/** Easy Steps to Chinese 1 (轻松学中文 1): tên bài, id bài học trên web và bài viết của từng bài. */
const TOPIC = (id, text) => `<a href="/lessons/${id}">${text}</a>`;

const lessons = [
  {
    n: 1, id: 'ccd73263-0a68-457f-81a9-d16134b9d9ed', page: '769a31a2-a90c-4837-956a-401b420c383d',
    hz: '拼音', vi: 'Pinyin tiếng Trung cho người mới bắt đầu', short: 'Pinyin cơ bản', big: '拼',
    desc: 'Easy Steps to Chinese 1 bài 1 dạy pinyin cơ bản: 6 nguyên âm, 23 phụ âm, 4 thanh điệu, cách đặt dấu và 12 từ đầu tiên, có bài tập kèm đáp án.',
    lead: 'dạy pinyin (拼音), cách ghi âm tiếng Trung bằng chữ cái La-tinh. Học xong bài này, bé nhìn chữ có pinyin là tự đọc được, chưa cần biết mặt chữ Hán. Ba thứ cần nhớ là nguyên âm, phụ âm và thanh điệu.',
    vocab: ['爸爸|bàba|bố', '妈妈|māma|mẹ', '爷爷|yéye|ông nội', '弟弟|dìdi|em trai', '叔叔|shūshu|chú', '姑姑|gūgu|cô (chị, em gái của bố)', '鼻子|bízi|mũi', '李子|lǐzi|quả mận', '沙子|shāzi|cát', '喇叭|lǎba|kèn, loa', '笛子|dízi|sáo', '狮子|shīzi|sư tử'],
    tip: 'Người trong nhà hay được gọi bằng hai chữ giống nhau, chữ sau đọc nhẹ và ngắn: bàba, māma, dìdi. Đọc to vài lần là thuộc.',
    gramTitle: 'Các quy tắc pinyin cần nắm',
    gram: [
      ['Một âm tiết gồm ba phần', 'Phụ âm + nguyên âm + thanh điệu. Ví dụ b + a + thanh 4 = bà (爸). Bài này học 6 nguyên âm a, o, e, i, u, ü và 23 phụ âm: b p m f, d t n l, g k h, j q x, zh ch sh r, z c s, y w.'],
      ['Bốn thanh điệu', 'Đổi thanh là đổi nghĩa, giống tiếng Việt đổi dấu.', ['妈|mā|thanh 1, cao và bằng: mẹ', '麻|má|thanh 2, đi lên: cây gai, tê', '马|mǎ|thanh 3, xuống rồi lên: con ngựa', '骂|mà|thanh 4, đi xuống nhanh và dứt khoát: mắng']],
      ['Thanh nhẹ không ghi dấu', 'Chữ thứ hai trong bàba, māma không có dấu vì đọc nhẹ. Gặp âm tiết không dấu, bé đọc ngắn và lướt qua.'],
      ['Ba âm người Việt hay đọc sai', 'Chữ e trong pinyin đọc gần như "ơ" kéo từ cổ họng, không phải "e". Chữ ü chu môi như "u" nhưng lưỡi để ở chỗ "i", gần với "uy". Chữ p bật hơi mạnh: đặt tờ giấy trước miệng, đọc đúng thì giấy bay.']
    ],
    diaTitle: 'Tập đọc: chỉ đồ vật và gọi tên',
    dia: ['Mẹ|鼻子！|Bízi!|Cái mũi!', 'Bé|妈妈，狮子！|Māma, shīzi!|Mẹ ơi, sư tử!', 'Mẹ|爸爸，笛子！|Bàba, dízi!|Bố ơi, cây sáo!'],
    ex: [
      ['Trong âm tiết "bà", đâu là phụ âm, đâu là nguyên âm?', 'Phụ âm b, nguyên âm a, dấu là thanh 4.'],
      ['mǎ là thanh mấy?', 'Thanh 3.'],
      ['Điền dấu cho từ "mẹ": mama', 'māma. Âm sau là thanh nhẹ, không có dấu.'],
      ['Chọn cách viết đúng của "em trai": A dīdi B dìdi C dìdì', 'B.'],
      ['Con ngựa là mā, má, mǎ hay mà?', 'mǎ (马).'],
      ['Trong b và p, âm nào bật hơi mạnh?', 'p.'],
      ['shīzi là quả mận hay sư tử?', 'Sư tử (狮子). Quả mận là lǐzi (李子).'],
      ['Chữ e trong pinyin đọc giống "e" tiếng Việt, đúng hay sai?', 'Sai, đọc gần với "ơ".']
    ],
    faq: [['Bé chưa biết đọc tiếng Việt có học pinyin được không?', 'Nên để bé quen mặt chữ cái tiếng Việt trước, vì hai bên dùng chung chữ cái nhưng đọc khác nhau, học cùng lúc dễ lẫn. Trong lúc chờ, bé vẫn học nghe và nói bình thường.'],
      ['Mỗi ngày nên học bao nhiêu âm?', 'Khoảng 4 đến 6 phụ âm một ngày, hôm sau ôn lại rồi mới học thêm. Thanh điệu thì ngày nào cũng luyện vài phút.']]
  },
  {
    n: 2, page: 'a25e34ef-aecd-4f0e-8ba0-e49be3a85aab',
    hz: '拼音、数字', vi: 'Số đếm tiếng Trung và pinyin', short: 'Pinyin và số đếm', big: '十',
    desc: 'Easy Steps to Chinese 1 bài 2: bảng vận mẫu ghép, quy tắc đặt dấu thanh, thứ tự nét chữ Hán và số đếm từ 1 đến 99, có bài tập kèm đáp án.',
    lead: 'học tiếp pinyin (拼音) và bắt đầu đếm số (数字). Bài có ba việc: đọc các vần ghép như ai, ao, ang; biết dấu thanh đặt ở đâu; viết và đọc số từ 1 đến 99.',
    vocab: ['一|yī|một', '二|èr|hai', '三|sān|ba', '四|sì|bốn', '五|wǔ|năm', '六|liù|sáu', '七|qī|bảy', '八|bā|tám', '九|jiǔ|chín', '十|shí|mười', '十一|shíyī|mười một', '十九|shíjiǔ|mười chín', '二十|èrshí|hai mươi', '二十五|èrshíwǔ|hai mươi lăm', '九十九|jiǔshíjiǔ|chín mươi chín'],
    tip: 'Số từ 11 đến 99 đọc y như tiếng Việt: 25 là "hai mươi năm", tiếng Trung là 二十五 (hai, mười, năm). Thuộc 10 số đầu là đếm được tới 99.',
    gramTitle: 'Các quy tắc cần nắm',
    gram: [
      ['Các vần ghép', 'Sách xếp thành 5 nhóm: ai ei ui; ao ou iu; ie üe er; an en in un ün; ang eng ing ong. Hai vần viết gọn dễ đọc sai là ui (đọc như uei) và iu (đọc như iou).'],
      ['Dấu thanh đặt ở đâu?', 'Có một nguyên âm thì đặt trên nguyên âm đó. Có từ hai nguyên âm thì theo thứ tự a, o, e: gặp chữ nào trước trong thứ tự này thì đặt lên chữ đó, như lái, hòu, xiē. Riêng i và u đứng cạnh nhau thì đặt trên chữ đứng sau: liù, zhuì.'],
      ['Năm quy tắc viết nét', 'Trước ngang sau sổ: 十. Trước trên sau dưới: 三. Trước trái sau phải: 八. Trước giữa sau hai bên: 小. Vào trước, đóng cửa sau: 四.'],
      ['Ghép số', 'Số hàng chục + 十 + số lẻ.', ['十二|shí\'èr|12: mười, hai', '四十|sìshí|40: bốn, mười', '六十八|liùshíbā|68: sáu, mười, tám']]
    ],
    diaTitle: 'Trò chơi đếm số',
    dia: ['Bố|五、六、七……|Wǔ, liù, qī...|Năm, sáu, bảy...', 'Bé|八、九、十！|Bā, jiǔ, shí!|Tám, chín, mười!', 'Bố|二十五？|Èrshíwǔ?|Hai mươi lăm?', 'Bé|二十六！|Èrshíliù!|Hai mươi sáu!'],
    ex: [
      ['Viết số 14 bằng chữ Hán.', '十四 (shísì).'],
      ['Viết số 40 bằng chữ Hán.', '四十 (sìshí). 14 và 40 chỉ đổi chỗ hai chữ.'],
      ['七十三 là số mấy?', '73.'],
      ['Số đứng ngay sau 二十九 là số nào?', '三十 (sānshí).'],
      ['Đặt dấu thanh 3 vào "jiu".', 'jiǔ: i và u đứng cạnh nhau thì đặt trên chữ sau.'],
      ['Đặt dấu thanh 2 vào "lai".', 'lái: có a thì ưu tiên a.'],
      ['Viết chữ 十, nét nào trước?', 'Nét ngang trước, nét sổ sau.'],
      ['Viết chữ 四, nét nào sau cùng?', 'Nét ngang dưới cùng, để "đóng cửa".']
    ],
    faq: [['Số 2 có lúc đọc 二, có lúc đọc 两, khác gì nhau?', 'Đếm số thì dùng 二. Nói "hai cái", "hai giờ" thì dùng 两 (liǎng). Bé sẽ gặp 两 ở bài 10.'],
      ['Có cần học thuộc thứ tự nét không?', 'Nắm 5 quy tắc trên là đủ cho phần lớn các chữ. Viết đúng thứ tự thì chữ cân hơn và nhớ lâu hơn.']],
    more: `Có thể luyện thêm ở ${TOPIC('a19c9f1a-d949-42c8-b90a-d497bec908f5', 'chủ đề số đếm')}.`
  },
  {
    n: 3, page: '3791df1f-c367-421a-9c79-65701004620d',
    hz: '问候', vi: 'Chào hỏi tiếng Trung cơ bản', short: 'Chào hỏi', big: '好',
    desc: 'Easy Steps to Chinese 1 bài 3 dạy bé chào hỏi, hỏi tên và tự giới thiệu tên bằng tiếng Trung. Có từ vựng, 3 mẫu câu, hội thoại và bài tập có đáp án.',
    lead: 'tên là 问候, nghĩa là chào hỏi. Đây là bài đầu tiên bé nói được thành câu: chào người lớn, chào bạn, hỏi tên và nói tên mình.',
    vocab: ['您好|nín hǎo|xin chào (lễ phép)', '你好|nǐ hǎo|xin chào', '再见|zàijiàn|tạm biệt', '我|wǒ|tôi, em, con', '你|nǐ|bạn', '叫|jiào|tên là', '什么|shénme|gì', '名字|míngzi|tên', '大|dà|to', '小|xiǎo|nhỏ', '月|yuè|trăng, tháng', '生|shēng|sinh ra'],
    tip: '名字 là tên. Chữ 名 có phần trên là 夕 (buổi tối), phần dưới là 口 (cái miệng): trời tối không thấy mặt, phải lên tiếng xưng tên.',
    gram: [
      ['您好 và 你好', 'Chào ông bà, thầy cô, người lớn thì dùng 您好. Chào bạn bè thì dùng 你好. Lúc về đều nói 再见.', ['您好！|Nín hǎo!|Cháu chào bác ạ!', '你好！|Nǐ hǎo!|Chào bạn!']],
      ['Hỏi tên', '什么 (gì) đứng trước 名字 (tên), ngược với tiếng Việt "tên gì".', ['你叫什么名字？|Nǐ jiào shénme míngzi?|Bạn tên là gì?']],
      ['Trả lời tên', '我叫 + tên. Không thêm 是 vào giữa.', ['我叫小明。|Wǒ jiào Xiǎomíng.|Mình tên là Tiểu Minh.']]
    ],
    dia: ['Lan|你好！|Nǐ hǎo!|Chào bạn!', 'Đại Vĩ|你好！你叫什么名字？|Nǐ hǎo! Nǐ jiào shénme míngzi?|Chào bạn! Bạn tên là gì?', 'Lan|我叫小兰。你呢？|Wǒ jiào Xiǎolán. Nǐ ne?|Mình tên là Tiểu Lan. Còn bạn?', 'Đại Vĩ|我叫大伟。|Wǒ jiào Dàwěi.|Mình tên là Đại Vĩ.', 'Lan|再见！|Zàijiàn!|Tạm biệt!'],
    ex: [
      ['Gặp cô giáo, bé nói 你好 hay 您好?', '您好.'],
      ['Điền từ: 你叫___名字？', '什么.'],
      ['Điền từ: 我___小月。', '叫.'],
      ['Sắp xếp: 名字 / 叫 / 你 / 什么', '你叫什么名字？'],
      ['"Tạm biệt" tiếng Trung là gì?', '再见 (zàijiàn).'],
      ['Câu 我是叫小明 đúng hay sai?', 'Sai. Nói 我叫小明 là đủ.'],
      ['Từ trái nghĩa với 大 là gì?', '小.'],
      ['Dịch: Mình tên là Lan.', '我叫小兰。 Bé có thể thay bằng tên của mình.']
    ],
    faq: [['Vì sao 你好 viết nǐ hǎo mà lại đọc "ní hǎo"?', 'Hai thanh 3 đứng liền nhau thì chữ trước đọc thành thanh 2. Khi viết vẫn giữ dấu gốc nǐ hǎo.'],
      ['Tên tiếng Việt đổi sang tiếng Trung thế nào?', 'Phần lớn tên người Việt có chữ Hán tương ứng, ví dụ Minh là 明, Lan là 兰, Mai là 梅. Hỏi thầy cô để chọn đúng chữ cho tên của bé.']]
  },
  {
    n: 4, id: 'd6cc45e1-6f61-4278-9442-01f603857ae9', page: 'e33ef6b4-a6e0-425d-b2e4-8226b4070b96',
    hz: '日期', vi: 'Thứ ngày tháng tiếng Trung', short: 'Ngày tháng', big: '月',
    desc: 'Easy Steps to Chinese 1 bài 4: cách nói ngày tháng, thứ trong tuần và năm bằng tiếng Trung, hỏi hôm nay thứ mấy, có hội thoại và bài tập kèm đáp án.',
    lead: 'tên là 日期, nghĩa là ngày tháng. Bé học nói hôm nay là thứ mấy, ngày bao nhiêu, tháng mấy, năm nào. Cần thuộc số đếm ở bài 2 trước, vì tháng và thứ đều ghép từ số.',
    vocab: ['今天|jīntiān|hôm nay', '昨天|zuótiān|hôm qua', '明天|míngtiān|ngày mai', '今年|jīnnián|năm nay', '年|nián|năm', '月|yuè|tháng', '号|hào|ngày (trong tháng)', '日|rì|ngày, mặt trời', '星期|xīngqī|tuần, thứ', '星期一|xīngqīyī|thứ Hai', '星期天|xīngqītiān|Chủ nhật', '几|jǐ|mấy', '是|shì|là'],
    tip: 'Thứ trong tiếng Trung lệch với tiếng Việt một số: 星期一 (số 1) là thứ Hai, 星期五 (số 5) là thứ Sáu. Lấy số tiếng Trung cộng 1 là ra thứ tiếng Việt.',
    gram: [
      ['Tháng = số + 月', 'Từ 一月 (tháng 1) đến 十二月 (tháng 12), không có ngoại lệ.', ['九月|jiǔyuè|tháng 9']],
      ['Thứ = 星期 + số', 'Đi từ 星期一 đến 星期六. Chủ nhật là 星期天 hoặc 星期日, không có 星期七.'],
      ['Thứ tự năm, tháng, ngày', 'Tiếng Trung nói từ lớn đến nhỏ, ngược với tiếng Việt. Năm đọc từng chữ số.', ['二〇二七年一月五号|èr líng èr qī nián yīyuè wǔ hào|ngày 5 tháng 1 năm 2027']],
      ['Hỏi bằng 几', 'Đặt 几 vào chỗ con số cần hỏi.', ['今天星期几？|Jīntiān xīngqī jǐ?|Hôm nay là thứ mấy?', '明天几月几号？|Míngtiān jǐ yuè jǐ hào?|Ngày mai là ngày mấy tháng mấy?']]
    ],
    dia: ['Mẹ|今天几号？|Jīntiān jǐ hào?|Hôm nay ngày mấy?', 'Con|今天九号。|Jīntiān jiǔ hào.|Hôm nay ngày 9.', 'Mẹ|今天星期几？|Jīntiān xīngqī jǐ?|Hôm nay thứ mấy?', 'Con|今天星期六，明天星期天！|Jīntiān xīngqīliù, míngtiān xīngqītiān!|Hôm nay thứ Bảy, mai là Chủ nhật!'],
    ex: [
      ['"Tháng 11" tiếng Trung là gì?', '十一月 (shíyīyuè).'],
      ['星期三 là thứ mấy?', 'Thứ Tư.'],
      ['"Thứ Năm" tiếng Trung là gì?', '星期四 (xīngqīsì).'],
      ['Hôm nay là 星期一, hôm qua là gì?', '星期天 (Chủ nhật).'],
      ['Sửa lỗi: 星期七', '星期天 hoặc 星期日.'],
      ['Viết "ngày 20 tháng 11".', '十一月二十号.'],
      ['Đọc năm 2026.', 'èr líng èr liù nián, đọc từng chữ số.'],
      ['Dịch: Ngày mai là thứ mấy?', '明天星期几？']
    ],
    faq: [['号 và 日 khác gì nhau?', 'Đều là "ngày". Khi nói dùng 号, trên lịch và giấy tờ hay viết 日.'],
      ['Có cần nói 是 không?', 'Nói ngày và thứ thì bỏ 是 được: 今天五号. Khi nói "không phải" thì phải có: 今天不是五号.']]
  },
  {
    n: 5, page: '24a09139-6a24-41c9-a26e-3cc245ba26b3',
    hz: '年龄', vi: 'Cách hỏi tuổi tiếng Trung', short: 'Tuổi tác', big: '岁',
    desc: 'Easy Steps to Chinese 1 bài 5: cách hỏi tuổi bằng 几岁 và 多大, nói năm sinh và ngày sinh nhật bằng tiếng Trung, có hội thoại và bài tập kèm đáp án.',
    lead: 'tên là 年龄, nghĩa là tuổi tác. Bài dạy hỏi tuổi, nói tuổi, nói năm sinh và sinh nhật. Điều dễ sai nhất là hỏi em bé và hỏi người lớn phải dùng hai câu khác nhau.',
    vocab: ['岁|suì|tuổi', '几岁|jǐ suì|mấy tuổi', '多大|duō dà|bao nhiêu tuổi', '出生|chūshēng|sinh ra', '生日|shēngrì|sinh nhật', '在|zài|ở, vào (thời điểm)', '的|de|của', '他|tā|anh ấy, bạn ấy (nam)', '她|tā|cô ấy, bạn ấy (nữ)', '了|le|rồi (cuối câu)', '王|Wáng|họ Vương'],
    tip: '他 và 她 đọc giống hệt nhau. Nhìn bên trái: có 亻 (người) là nam, có 女 (nữ) là nữ.',
    gram: [
      ['几岁 hỏi bé, 多大 hỏi người lớn', 'Đoán người đó dưới 10 tuổi thì hỏi 几岁. Lớn hơn thì hỏi 多大.', ['你妹妹几岁了？|Nǐ mèimei jǐ suì le?|Em gái bạn mấy tuổi rồi?', '你哥哥多大了？|Nǐ gēge duō dà le?|Anh bạn bao nhiêu tuổi rồi?']],
      ['Nói tuổi: số + 岁', 'Không cần 是 ở giữa. Thêm 了 ở cuối cho ý "đã ... rồi".', ['我八岁了。|Wǒ bā suì le.|Con 8 tuổi rồi.']],
      ['Năm sinh: 在 + năm + 出生', 'Đọc từng chữ số của năm.', ['我在二〇一八年出生。|Wǒ zài èr líng yī bā nián chūshēng.|Con sinh năm 2018.']],
      ['的 nghĩa là "của"', 'Người đứng trước, vật đứng sau: 我的生日 là sinh nhật của tôi.', ['我的生日是五月二号。|Wǒ de shēngrì shì wǔyuè èr hào.|Sinh nhật của con là ngày 2 tháng 5.']]
    ],
    dia: ['Cô|你几岁了？|Nǐ jǐ suì le?|Em mấy tuổi rồi?', 'Bé|我九岁了。|Wǒ jiǔ suì le.|Em 9 tuổi rồi ạ.', 'Cô|你的生日是几月几号？|Nǐ de shēngrì shì jǐ yuè jǐ hào?|Sinh nhật em ngày mấy tháng mấy?', 'Bé|八月十号。|Bāyuè shí hào.|Ngày 10 tháng 8 ạ.'],
    ex: [
      ['Hỏi tuổi em bé 4 tuổi, dùng 几岁 hay 多大?', '几岁.'],
      ['Điền từ: 我哥哥十五___了。', '岁.'],
      ['Điền từ: 这是我___生日。', '的.'],
      ['Sửa lỗi: 我是七岁。', '我七岁。 Nói tuổi thì bỏ 是.'],
      ['Sắp xếp: 二〇一七年 / 我 / 出生 / 在', '我在二〇一七年出生。'],
      ['"Cô ấy" viết là 他 hay 她?', '她.'],
      ['Dịch: Anh ấy 13 tuổi rồi.', '他十三岁了。'],
      ['Dịch: Sinh nhật bạn là tháng mấy?', '你的生日是几月？']
    ],
    faq: [['Hỏi tuổi ông bà thế nào cho lễ phép?', 'Dùng 您多大年纪了？ (Nín duō dà niánjì le?). Không hỏi ông bà bằng 几岁 vì nghe như đang hỏi trẻ con.'],
      ['了 ở cuối câu có bắt buộc không?', 'Không. 我八岁 và 我八岁了 đều đúng, thêm 了 nghe tự nhiên hơn vì tuổi luôn thay đổi.']]
  },
  {
    n: 6, page: '9c8f2e6d-60ed-46aa-91c1-01042ccf77cf',
    hz: '电话号码', vi: 'Cách đọc số điện thoại tiếng Trung', short: 'Số điện thoại', big: '话',
    desc: 'Easy Steps to Chinese 1 bài 6: hỏi và đọc số điện thoại bằng tiếng Trung, vì sao số 1 đọc là yāo, hỏi bạn sống ở đâu, có bài tập kèm đáp án.',
    lead: 'tên là 电话号码, nghĩa là số điện thoại. Bài dạy hai việc bé cần khi kết bạn: xin số điện thoại và hỏi nhà bạn ở đâu.',
    vocab: ['电话|diànhuà|điện thoại', '号码|hàomǎ|số, mã số', '多少|duōshao|bao nhiêu', '家|jiā|nhà, gia đình', '住|zhù|sống, ở', '哪儿|nǎr|ở đâu', '少|shǎo|ít', '话|huà|lời nói', '北京|Běijīng|Bắc Kinh'],
    tip: '电 là điện, 话 là lời nói: 电话 là "lời nói qua đường điện", đúng nghĩa điện thoại.',
    gram: [
      ['Hỏi số điện thoại', 'Dùng 多少 vì số điện thoại có nhiều chữ số.', ['你的电话号码是多少？|Nǐ de diànhuà hàomǎ shì duōshao?|Số điện thoại của bạn là bao nhiêu?']],
      ['Đọc từng số, số 1 đọc là yāo', 'Đọc lần lượt từng chữ số, số 0 đọc líng. Số 1 đọc yāo để khỏi nghe lẫn với qī (số 7).', ['〇九七一二三|líng jiǔ qī yāo èr sān|0 9 7 1 2 3']],
      ['Hỏi nơi ở: 住在哪儿', '住在 + địa điểm. Câu hỏi và câu trả lời giữ nguyên thứ tự từ.', ['你住在哪儿？|Nǐ zhù zài nǎr?|Bạn sống ở đâu?', '我住在河内。|Wǒ zhù zài Hénèi.|Mình sống ở Hà Nội.']]
    ],
    dia: ['An|你住在哪儿？|Nǐ zhù zài nǎr?|Bạn sống ở đâu?', 'Mai|我住在河内。|Wǒ zhù zài Hénèi.|Mình sống ở Hà Nội.', 'An|你家的电话号码是多少？|Nǐ jiā de diànhuà hàomǎ shì duōshao?|Số điện thoại nhà bạn là bao nhiêu?', 'Mai|三八二五六四〇九。|Sān bā èr wǔ liù sì líng jiǔ.|3825 6409.'],
    ex: [
      ['Đọc pinyin số 115.', 'yāo yāo wǔ (khi là số điện thoại).'],
      ['Điền từ: 你的电话号码是___？', '多少.'],
      ['Điền từ: 你住在___？', '哪儿.'],
      ['Sắp xếp: 在 / 我 / 北京 / 住', '我住在北京。'],
      ['Số 0 trong số điện thoại đọc thế nào?', 'líng.'],
      ['电话 ghép từ hai chữ nghĩa là gì?', '电 (điện) và 话 (lời nói).'],
      ['Dịch: Nhà bạn ở đâu?', '你家在哪儿？'],
      ['Dịch: Mình sống ở Hà Nội.', '我住在河内。']
    ],
    faq: [['几 và 多少 khác gì nhau?', '几 dùng khi đoán câu trả lời dưới 10. 多少 dùng cho số lớn hoặc không đoán được, như số điện thoại, giá tiền.'],
      ['Phòng 101 đọc yī hay yāo?', 'Số phòng, số xe, số điện thoại đều hay đọc yāo: yāo líng yāo. Khi đếm hoặc nói tháng, nói tuổi thì vẫn là yī.']]
  },
  {
    n: 7, id: 'd350479a-0fb4-47bd-bb51-6d4f6875d1ae', page: '3f2189d1-e452-4390-817a-537a2ae7a8b7',
    hz: '家庭成员', vi: 'Từ vựng gia đình tiếng Trung', short: 'Thành viên gia đình', big: '家',
    desc: 'Easy Steps to Chinese 1 bài 7: gọi tên người trong gia đình bằng tiếng Trung, hỏi nhà có mấy người, dùng 这, 那, 谁, có bài tập kèm đáp án.',
    lead: 'tên là 家庭成员, nghĩa là các thành viên trong gia đình. Học xong, bé cầm ảnh gia đình là giới thiệu được: nhà mấy người, gồm những ai, người này là ai.',
    vocab: ['爸爸|bàba|bố', '妈妈|māma|mẹ', '哥哥|gēge|anh trai', '姐姐|jiějie|chị gái', '弟弟|dìdi|em trai', '妹妹|mèimei|em gái', '有|yǒu|có', '口|kǒu|miệng; lượng từ đếm người trong nhà', '人|rén|người', '和|hé|và', '谁|shuí|ai', '这|zhè|này, đây', '那|nà|kia, đó', '个|gè|cái, người (lượng từ chung)'],
    tip: 'Nhà có mấy người thì đếm bằng 口 (cái miệng): nhà có mấy miệng ăn, giống cách nói "nhân khẩu" trong tiếng Việt.',
    gram: [
      ['Nhà có mấy người: 几口人', '口 chỉ dùng để đếm người trong gia đình.', ['你家有几口人？|Nǐ jiā yǒu jǐ kǒu rén?|Nhà bạn có mấy người?', '我家有四口人。|Wǒ jiā yǒu sì kǒu rén.|Nhà mình có 4 người.']],
      ['Kể nhiều người: dấu 、 và chữ 和', 'Các từ đầu cách nhau bằng dấu 、, chỉ đặt 和 trước người cuối cùng.', ['爸爸、妈妈、姐姐和我|bàba, māma, jiějie hé wǒ|bố, mẹ, chị gái và mình']],
      ['这个人 và 那个人', '这 chỉ người ở gần, 那 chỉ người ở xa.', ['这个人是我妈妈。|Zhè ge rén shì wǒ māma.|Người này là mẹ mình.', '那个人是谁？|Nà ge rén shì shuí?|Người kia là ai?']],
      ['Người thân thì bỏ 的', 'Nói 我妈妈, 我哥哥 là đủ, không cần 我的妈妈.']
    ],
    dia: ['Hà|你家有几口人？|Nǐ jiā yǒu jǐ kǒu rén?|Nhà cậu có mấy người?', 'Nam|四口人：爸爸、妈妈、妹妹和我。|Sì kǒu rén: bàba, māma, mèimei hé wǒ.|4 người: bố, mẹ, em gái và tớ.', 'Hà|这个人是谁？|Zhè ge rén shì shuí?|Người này là ai?', 'Nam|这是我妹妹，她六岁了。|Zhè shì wǒ mèimei, tā liù suì le.|Đây là em gái tớ, em ấy 6 tuổi rồi.'],
    ex: [
      ['"Em trai" là 哥哥 hay 弟弟?', '弟弟 (dìdi).'],
      ['Điền lượng từ: 我家有五___人。', '口.'],
      ['Điền từ: 爸爸、妈妈___我', '和.'],
      ['Chỉ người ở xa, dùng 这 hay 那?', '那.'],
      ['Sắp xếp: 几 / 你 / 人 / 家 / 有 / 口', '你家有几口人？'],
      ['Sửa lỗi: 爸爸和妈妈和我', '爸爸、妈妈和我. Chỉ dùng một chữ 和 trước người cuối.'],
      ['Dịch: Người kia là anh trai mình.', '那个人是我哥哥。'],
      ['Dịch: Nhà mình có 3 người.', '我家有三口人。']
    ],
    faq: [['谁 đọc shuí hay shéi?', 'Cả hai đều đúng. Người Trung Quốc nói hằng ngày hay dùng shéi, sách này ghi shuí.'],
      ['Có tính cả mình khi nói nhà mấy người không?', 'Có. Bố, mẹ và con là 三口人.']],
    more: `Muốn học thêm cách gọi ông bà, cô chú, bạn mở ${TOPIC('4ec9dd27-72f1-4d06-a8c6-a0c267464b83', 'chủ đề gia đình')}.`
  },
  {
    n: 8, page: '8391918f-f93b-4804-ab5a-beee6261b51d',
    hz: '自我介绍', vi: 'Giới thiệu bản thân tiếng Trung', short: 'Tự giới thiệu', big: '我',
    desc: 'Easy Steps to Chinese 1 bài 8: cách giới thiệu bản thân bằng tiếng Trung gồm tên, tuổi, lớp, nơi ở, quốc tịch, có đoạn mẫu và bài tập kèm đáp án.',
    lead: 'tên là 自我介绍, nghĩa là tự giới thiệu. Bài gom lại những gì đã học từ bài 3 đến bài 7 thành một đoạn nói trọn vẹn: tên, tuổi, sinh nhật, lớp, nơi ở và mình là người nước nào.',
    vocab: ['没有|méiyǒu|không có', '兄弟姐妹|xiōngdìjiěmèi|anh chị em', '学生|xuésheng|học sinh', '小学生|xiǎoxuésheng|học sinh tiểu học', '中学生|zhōngxuéshēng|học sinh cấp 2, cấp 3', '年级|niánjí|lớp (khối)', '上|shàng|đi (học), lên', '吗|ma|không? (từ để hỏi)', '呢|ne|còn ... thì sao?', '不|bù|không', '一半|yíbàn|một nửa', '中国人|Zhōngguórén|người Trung Quốc', '美国人|Měiguórén|người Mỹ', '香港|Xiānggǎng|Hồng Kông'],
    tip: 'Tên nước + 人 là người nước đó: 越南人 (Yuènánrén) là người Việt Nam, 中国人 là người Trung Quốc.',
    gram: [
      ['Lớp mấy: 上 + số + 年级', 'Con số đứng trước 年级.', ['我上四年级。|Wǒ shàng sì niánjí.|Em học lớp 4.']],
      ['Câu hỏi với 吗', 'Thêm 吗 vào cuối câu kể. Trả lời "không phải" là 不是.', ['你是小学生吗？|Nǐ shì xiǎoxuésheng ma?|Bạn là học sinh tiểu học à?', '不是，我是中学生。|Bú shì, wǒ shì zhōngxuéshēng.|Không, mình là học sinh cấp 2.']],
      ['"Không có" là 没有', 'Phủ định của 有 luôn là 没有, không nói 不有.', ['我没有哥哥。|Wǒ méiyǒu gēge.|Em không có anh trai.']],
      ['Hỏi lại nhanh bằng 呢', 'Trả lời xong, hỏi ngược lại chỉ cần 你呢？ (Còn bạn?).']
    ],
    diaTitle: 'Đoạn giới thiệu mẫu cho bé',
    dia: ['Bé|您好！我叫小兰，今年十岁。|Nín hǎo! Wǒ jiào Xiǎolán, jīnnián shí suì.|Cháu chào cô ạ! Cháu tên là Tiểu Lan, năm nay 10 tuổi.', 'Bé|我是越南人，住在河内。|Wǒ shì Yuènánrén, zhù zài Hénèi.|Cháu là người Việt Nam, sống ở Hà Nội.', 'Bé|我是小学生，上五年级。|Wǒ shì xiǎoxuésheng, shàng wǔ niánjí.|Cháu là học sinh tiểu học, học lớp 5.', 'Bé|我家有三口人，我没有兄弟姐妹。|Wǒ jiā yǒu sān kǒu rén, wǒ méiyǒu xiōngdìjiěmèi.|Nhà cháu có 3 người, cháu không có anh chị em.'],
    ex: [
      ['Điền từ: 你是中国人___？', '吗.'],
      ['Điền từ: 我是学生，你___？', '呢.'],
      ['Sửa lỗi: 我不有弟弟。', '我没有弟弟。'],
      ['Hỏi "Bạn học lớp mấy?"', '你上几年级？'],
      ['"Người Việt Nam" tiếng Trung là gì?', '越南人 (Yuènánrén).'],
      ['Sắp xếp: 哪 / 人 / 你 / 国 / 是', '你是哪国人？ (Bạn là người nước nào?)'],
      ['Dịch: Em học lớp 3.', '我上三年级。'],
      ['Dịch: Mình không phải người Mỹ.', '我不是美国人。']
    ],
    faq: [['Giới thiệu bản thân nên nói theo thứ tự nào?', 'Chào, tên, tuổi, người nước nào, sống ở đâu, học lớp mấy, gia đình. Mỗi ý một câu ngắn là đủ, bé không cần nói câu dài.'],
      ['不 đọc bù hay bú?', 'Bình thường đọc bù. Đứng trước thanh 4 như 是 thì đọc bú: bú shì.']]
  },
  {
    n: 9, page: '775b8814-8a6a-4831-97cb-b315358e9d65',
    hz: '职业', vi: 'Nghề nghiệp tiếng Trung', short: 'Nghề nghiệp', big: '工',
    desc: 'Easy Steps to Chinese 1 bài 9: nói về nghề nghiệp của bố mẹ bằng tiếng Trung, hỏi làm nghề gì, dùng 也 đúng chỗ, có hội thoại và bài tập có đáp án.',
    lead: 'tên là 职业, nghĩa là nghề nghiệp. Bé học nói bố mẹ làm nghề gì, có đi làm không, và cách dùng chữ 也 (cũng) mà người Việt rất hay đặt sai chỗ.',
    vocab: ['工作|gōngzuò|làm việc, công việc', '做|zuò|làm', '老师|lǎoshī|giáo viên', '律师|lǜshī|luật sư', '商人|shāngrén|thương nhân', '秘书|mìshū|thư ký', '也|yě|cũng', '我们|wǒmen|chúng tôi, chúng ta', '一家人|yì jiā rén|cả nhà', '独生子|dúshēngzǐ|con trai một', '独生女|dúshēngnǚ|con gái một', '上海|Shànghǎi|Thượng Hải'],
    tip: '师 là người thầy, người có nghề chuyên môn. Thấy 师 ở cuối là tên nghề: 老师 (giáo viên), 律师 (luật sư), 厨师 (chúshī, đầu bếp).',
    gram: [
      ['Hỏi nghề: 做什么工作', '什么 đứng trước 工作.', ['你爸爸做什么工作？|Nǐ bàba zuò shénme gōngzuò?|Bố bạn làm nghề gì?', '他是医生。|Tā shì yīshēng.|Bố mình là bác sĩ.']],
      ['也 đứng sau chủ ngữ, trước động từ', 'Không đặt 也 ở đầu hay cuối câu.', ['我妈妈也是老师。|Wǒ māma yě shì lǎoshī.|Mẹ mình cũng là giáo viên.']],
      ['工作 vừa là việc làm, vừa là đi làm', 'Là danh từ trong 什么工作 (việc gì), là động từ trong câu dưới đây.', ['我妈妈不工作。|Wǒ māma bù gōngzuò.|Mẹ mình không đi làm.']]
    ],
    dia: ['Linh|你妈妈工作吗？|Nǐ māma gōngzuò ma?|Mẹ bạn có đi làm không?', 'Huy|工作。她是老师。你妈妈呢？|Gōngzuò. Tā shì lǎoshī. Nǐ māma ne?|Có. Mẹ mình là giáo viên. Còn mẹ bạn?', 'Linh|她也是老师！|Tā yě shì lǎoshī!|Mẹ mình cũng là giáo viên!', 'Huy|你爸爸做什么工作？|Nǐ bàba zuò shénme gōngzuò?|Bố bạn làm nghề gì?', 'Linh|他是商人。|Tā shì shāngrén.|Bố mình là thương nhân.'],
    ex: [
      ['"Luật sư" là 老师 hay 律师?', '律师 (lǜshī).'],
      ['Điền từ: 你姐姐做___工作？', '什么.'],
      ['Đặt 也 vào câu: 我是学生。', '我也是学生。'],
      ['Sửa lỗi: 也我爸爸工作。', '我爸爸也工作。'],
      ['Con gái duy nhất trong nhà gọi là gì?', '独生女.'],
      ['Sắp xếp: 秘书 / 妈妈 / 是 / 我', '我妈妈是秘书。'],
      ['Dịch: Cả nhà mình sống ở Hà Nội.', '我们一家人住在河内。'],
      ['Dịch: Bố bạn làm nghề gì?', '你爸爸做什么工作？']
    ],
    faq: [['Nội trợ nói thế nào?', '家庭主妇 (jiātíng zhǔfù). Với bé, nói 我妈妈不工作 cũng đủ hiểu.'],
      ['作 và 做 đều đọc zuò, dùng khi nào?', '做 là làm một việc cụ thể: 做饭 (nấu ăn), 做作业 (làm bài tập). 作 thường nằm trong từ ghép: 工作, 作业.']],
    more: `Thêm tên các nghề khác có hình minh hoạ ở ${TOPIC('90313627-ecd3-4054-b71a-a06adcc571a0', 'chủ đề nghề nghiệp cho trẻ em')}.`
  },
  {
    n: 10, id: 'd14b72c6-2a83-408c-bc0e-6e0f481ac66f', page: '1645f048-4c42-48a2-92f4-c9e501fa4320',
    hz: '时间', vi: 'Cách nói giờ trong tiếng Trung', short: 'Giờ và phút', big: '时',
    desc: 'Easy Steps to Chinese 1 bài 10: cách nói giờ trong tiếng Trung, giờ rưỡi, giờ kém, 15 phút với 刻, hỏi mấy giờ rồi, có bài tập kèm đáp án.',
    lead: 'tên là 时间, nghĩa là thời gian. Bài dạy xem đồng hồ và nói giờ: giờ đúng, giờ lẻ, rưỡi, kém. Chỉ cần thêm vài chữ vào số đếm đã học.',
    vocab: ['现在|xiànzài|bây giờ', '点|diǎn|giờ', '分|fēn|phút', '半|bàn|rưỡi, một nửa', '一刻|yí kè|15 phút', '三刻|sān kè|45 phút', '两|liǎng|hai (khi nói giờ, đếm đồ)', '零|líng|số không, lẻ', '差|chà|kém, thiếu', '表|biǎo|đồng hồ đeo tay'],
    tip: '刻 là một phần tư giờ. 一刻 là 15 phút, 三刻 là 45 phút. Không nói 两刻, vì 30 phút đã có 半.',
    gram: [
      ['Giờ + 点 + phút + 分', 'Phút dưới 10 thì thêm 零 ở giữa.', ['八点二十分|bā diǎn èrshí fēn|8 giờ 20', '八点零五分|bā diǎn líng wǔ fēn|8 giờ 05']],
      ['Rưỡi và 15 phút', '半 đặt sau 点.', ['六点半|liù diǎn bàn|6 giờ rưỡi', '四点一刻|sì diǎn yí kè|4 giờ 15']],
      ['2 giờ là 两点', 'Không nói 二点. Phút thì vẫn dùng 二: 两点二十分.'],
      ['Giờ kém: 差 + phút + giờ', 'Phần kém nói trước, ngược với tiếng Việt.', ['差五分九点|chà wǔ fēn jiǔ diǎn|9 giờ kém 5']]
    ],
    dia: ['Em|哥哥，现在几点？|Gēge, xiànzài jǐ diǎn?|Anh ơi, bây giờ mấy giờ?', 'Anh|两点半。|Liǎng diǎn bàn.|2 rưỡi.', 'Em|我的表两点一刻。|Wǒ de biǎo liǎng diǎn yí kè.|Đồng hồ của em 2 giờ 15.', 'Anh|不是，现在两点半！|Bú shì, xiànzài liǎng diǎn bàn!|Không phải, bây giờ 2 rưỡi rồi!'],
    ex: [
      ['Nói "7 giờ rưỡi".', '七点半.'],
      ['Nói "2 giờ".', '两点, không nói 二点.'],
      ['十点三刻 là mấy giờ?', '10 giờ 45.'],
      ['Nói "3 giờ 05".', '三点零五分.'],
      ['差十分八点 là mấy giờ?', '7 giờ 50 (8 giờ kém 10).'],
      ['Sắp xếp: 几 / 现在 / 点', '现在几点？'],
      ['Nói "9 giờ 15" bằng hai cách.', '九点一刻 hoặc 九点十五分.'],
      ['Dịch: Đồng hồ của bạn mấy giờ rồi?', '你的表几点了？']
    ],
    faq: [['点 và 小时 khác gì nhau?', '点 là thời điểm trên đồng hồ: 三点 là 3 giờ. 小时 là khoảng thời gian: 三个小时 là 3 tiếng.'],
      ['Người Trung Quốc có nói "15 giờ" không?', 'Lịch tàu, vé máy bay thì ghi 24 giờ. Khi nói chuyện, họ dùng 下午三点 (3 giờ chiều). Bé học các buổi trong ngày ở bài 11.']]
  },
  {
    n: 11, page: 'bc7f70c1-0a47-44a6-b584-84bc16837e2d',
    hz: '日常起居', vi: 'Hoạt động hàng ngày bằng tiếng Trung', short: 'Sinh hoạt hằng ngày', big: '早',
    desc: 'Easy Steps to Chinese 1 bài 11: kể một ngày của bé bằng tiếng Trung từ thức dậy, ăn sáng, đi học đến đi ngủ, kèm giờ giấc và bài tập có đáp án.',
    lead: 'tên là 日常起居, nghĩa là sinh hoạt hằng ngày. Bé ghép giờ đã học ở bài 10 với các việc như thức dậy, ăn sáng, vào học để kể một ngày của mình.',
    vocab: ['早上|zǎoshang|sáng sớm', '上午|shàngwǔ|buổi sáng', '中午|zhōngwǔ|buổi trưa', '下午|xiàwǔ|buổi chiều', '晚上|wǎnshang|buổi tối', '起床|qǐchuáng|thức dậy', '吃早饭|chī zǎofàn|ăn sáng', '去|qù|đi', '上学|shàngxué|đi học', '上课|shàngkè|vào học', '放学|fàngxué|tan học', '睡觉|shuìjiào|đi ngủ'],
    tip: '上 là lên, 下 là xuống. Mặt trời đang lên đỉnh là 上午 (trước trưa), đi xuống là 下午 (sau trưa).',
    gram: [
      ['Buổi đứng trước giờ', 'Tiếng Việt nói "7 giờ sáng", tiếng Trung nói "sáng 7 giờ".', ['早上七点|zǎoshang qī diǎn|7 giờ sáng', '晚上九点半|wǎnshang jiǔ diǎn bàn|9 giờ rưỡi tối']],
      ['Thời gian đứng trước việc làm', 'Chủ ngữ + thời gian + việc. Đây là lỗi người Việt hay mắc nhất, vì tiếng Việt để giờ ở cuối câu được.', ['我六点起床。|Wǒ liù diǎn qǐchuáng.|Con thức dậy lúc 6 giờ.', '我们八点上课。|Wǒmen bā diǎn shàngkè.|Chúng con vào học lúc 8 giờ.']],
      ['上学 và 上课', '上学 là đi học nói chung. 上课 là bắt đầu tiết học.']
    ],
    dia: ['Cô|你早上几点起床？|Nǐ zǎoshang jǐ diǎn qǐchuáng?|Buổi sáng em dậy lúc mấy giờ?', 'Bé|我六点一刻起床。|Wǒ liù diǎn yí kè qǐchuáng.|Em dậy lúc 6 giờ 15.', 'Cô|你几点吃早饭？|Nǐ jǐ diǎn chī zǎofàn?|Em ăn sáng lúc mấy giờ?', 'Bé|六点半。我七点去上学。|Liù diǎn bàn. Wǒ qī diǎn qù shàngxué.|6 rưỡi ạ. 7 giờ em đi học.'],
    ex: [
      ['"3 giờ chiều" là gì?', '下午三点.'],
      ['Sửa lỗi: 我起床六点。', '我六点起床。'],
      ['Từ trái nghĩa với 上学 (đi học) là gì?', '放学 (tan học).'],
      ['Sắp xếp: 睡觉 / 我 / 九点 / 晚上', '我晚上九点睡觉。'],
      ['Điền từ: 我六点半___早饭。', '吃.'],
      ['12 giờ trưa nói thế nào?', '中午十二点.'],
      ['Đọc 16:30 theo cách nói hằng ngày.', '下午四点半.'],
      ['Dịch: Em trai mình 8 giờ tối đi ngủ.', '我弟弟晚上八点睡觉。']
    ],
    faq: [['早上 và 上午 khác gì nhau?', '早上 là sáng sớm, từ lúc dậy đến khoảng 8 giờ. 上午 là phần còn lại của buổi sáng, đến trước 12 giờ trưa.'],
      ['Làm sao cho bé nhớ lâu?', 'Dán giấy ghi 起床, 吃早饭, 睡觉 cạnh giường, bàn ăn. Đến giờ nào bé đọc to câu đó, vài ngày là thuộc.']],
    more: `Có bài luyện riêng cho chủ đề này: ${TOPIC('f4315123-d61b-470d-bf23-f310bd4868c2', 'Một ngày của tôi')}.`
  },
  {
    n: 12, page: '592a6929-c9a1-4826-8a4b-960a96336297',
    hz: '交通工具', vi: 'Phương tiện giao thông tiếng Trung', short: 'Phương tiện giao thông', big: '车',
    desc: 'Easy Steps to Chinese 1 bài 12: tên các phương tiện giao thông bằng tiếng Trung, hỏi đi học bằng gì với 怎么, phân biệt 坐 và 开, bài tập có đáp án.',
    lead: 'tên là 交通工具, nghĩa là phương tiện giao thông. Bé học nói mình đi học bằng gì, bố mẹ đi làm bằng gì, và chọn đúng 坐 (ngồi) hay 开 (lái).',
    vocab: ['开车|kāichē|lái xe', '走路|zǒulù|đi bộ', '坐|zuò|ngồi, đi (xe, tàu)', '校车|xiàochē|xe đưa đón học sinh', '火车|huǒchē|tàu hoả', '出租车|chūzūchē|taxi', '公共汽车|gōnggòng qìchē|xe buýt', '汽车|qìchē|ô tô', '地铁|dìtiě|tàu điện ngầm', '上班|shàngbān|đi làm', '每天|měitiān|mỗi ngày', '怎么|zěnme|như thế nào, bằng cách nào'],
    tip: 'Hầu hết tên xe có chữ 车 ở cuối. Chữ đứng trước cho biết loại xe: 校 (trường) là xe trường, 火 (lửa) là xe lửa.',
    gram: [
      ['坐 + phương tiện', 'Dùng khi mình là hành khách.', ['我坐公共汽车上学。|Wǒ zuò gōnggòng qìchē shàngxué.|Mình đi xe buýt đến trường.']],
      ['开车 và 走路 không đi với 坐', 'Tự lái là 开车, đi bộ là 走路.', ['我爸爸开车上班。|Wǒ bàba kāichē shàngbān.|Bố mình lái xe đi làm.']],
      ['Hỏi bằng 怎么', '怎么 đứng trước động từ. Tiếng Việt để "bằng gì" ở cuối câu, tiếng Trung thì không.', ['你怎么上学？|Nǐ zěnme shàngxué?|Bạn đi học bằng gì?']],
      ['Phương tiện nói trước, mục đích nói sau', '坐地铁上班: đi tàu điện ngầm rồi mới đến chỗ làm. Không đảo thành 上班坐地铁 khi trả lời câu hỏi 怎么.']
    ],
    dia: ['Minh|你每天怎么上学？|Nǐ měitiān zěnme shàngxué?|Hằng ngày cậu đi học bằng gì?', 'Thảo|我坐校车。你呢？|Wǒ zuò xiàochē. Nǐ ne?|Tớ đi xe trường. Còn cậu?', 'Minh|我走路上学。|Wǒ zǒulù shàngxué.|Tớ đi bộ đến trường.', 'Thảo|你妈妈怎么上班？|Nǐ māma zěnme shàngbān?|Mẹ cậu đi làm bằng gì?', 'Minh|她坐地铁。|Tā zuò dìtiě.|Mẹ tớ đi tàu điện ngầm.'],
    ex: [
      ['Điền 坐 hoặc 开: 我___地铁。', '坐.'],
      ['Điền 坐 hoặc 开: 爸爸___车上班。', '开.'],
      ['Sửa lỗi: 我坐走路上学。', '我走路上学。'],
      ['火车 nghĩa là gì?', 'Tàu hoả.'],
      ['Sắp xếp: 怎么 / 哥哥 / 上学 / 你', '你哥哥怎么上学？'],
      ['"Taxi" tiếng Trung là gì?', '出租车 (chūzūchē).'],
      ['Dịch: Mỗi ngày mình đi xe buýt đi học.', '我每天坐公共汽车上学。'],
      ['Dịch: Mẹ mình đi bộ đi làm.', '我妈妈走路上班。']
    ],
    faq: [['Đi xe máy, xe đạp có dùng 坐 không?', 'Không. Xe phải ngồi dạng chân để lái thì dùng 骑 (qí): 骑摩托车 (qí mótuōchē) là đi xe máy, 骑自行车 (qí zìxíngchē) là đi xe đạp. Ngồi sau xe máy của bố thì nói 坐.'],
      ['Xe buýt còn cách nói nào ngắn hơn không?', 'Có, 公交车 (gōngjiāochē) là cách nói phổ biến ở Trung Quốc.']]
  },
  {
    n: 13, id: '74f1cebb-eec3-4cb3-a3ea-ce10b90a808f', page: '21d009c2-9431-4fb9-97e9-115dd1c6d48a',
    hz: '颜色', vi: 'Màu sắc tiếng Trung', short: 'Màu sắc', big: '色',
    desc: 'Easy Steps to Chinese 1 bài 13 颜色: 11 màu trong bài, nói mình thích và không thích màu gì, phân biệt 喜欢 và 不喜欢, có bài tập kèm đáp án.',
    lead: 'tên là 颜色. Trọng tâm của bài là nói mình thích hay không thích một màu, nên ngoài tên màu, bé cần nắm chắc 喜欢 và 不喜欢.',
    vocab: ['喜欢|xǐhuan|thích', '颜色|yánsè|màu sắc', '黑色|hēisè|màu đen', '白色|báisè|màu trắng', '黄色|huángsè|màu vàng', '蓝色|lánsè|màu xanh dương', '红色|hóngsè|màu đỏ', '粉红色|fěnhóngsè|màu hồng', '橙色|chéngsè|màu cam', '紫色|zǐsè|màu tím', '棕色|zōngsè|màu nâu', '绿色|lǜsè|màu xanh lá', '灰色|huīsè|màu xám'],
    tip: '粉 là bột. Màu đỏ pha thêm bột trắng thành 粉红色, màu hồng.',
    gram: [
      ['喜欢 + màu', 'Người đứng đầu, 喜欢 đứng giữa, màu đứng cuối, giống hệt tiếng Việt.', ['弟弟喜欢绿色。|Dìdi xǐhuan lǜsè.|Em trai thích màu xanh lá.']],
      ['Hỏi có thích không, trả lời 不喜欢', 'Trả lời bằng chính động từ trong câu hỏi, không nói 是 hay 不是.', ['你喜欢棕色吗？|Nǐ xǐhuan zōngsè ma?|Bạn thích màu nâu không?', '不喜欢。|Bù xǐhuan.|Không thích.']],
      ['"Cũng không" là 也不', '也 luôn đứng trước 不.', ['我也不喜欢灰色。|Wǒ yě bù xǐhuan huīsè.|Mình cũng không thích màu xám.']]
    ],
    dia: ['Vy|你喜欢什么颜色？|Nǐ xǐhuan shénme yánsè?|Cậu thích màu gì?', 'Bảo|我喜欢蓝色和白色。|Wǒ xǐhuan lánsè hé báisè.|Tớ thích xanh dương và trắng.', 'Vy|你喜欢紫色吗？|Nǐ xǐhuan zǐsè ma?|Cậu thích màu tím không?', 'Bảo|不喜欢。你呢？|Bù xǐhuan. Nǐ ne?|Không thích. Còn cậu?', 'Vy|我也不喜欢。|Wǒ yě bù xǐhuan.|Tớ cũng không thích.'],
    ex: [
      ['Quả chuối chín màu gì? Trả lời bằng tiếng Trung.', '黄色 (huángsè).'],
      ['黑色 trái với màu nào?', '白色.'],
      ['Điền từ: 你喜欢___颜色？', '什么.'],
      ['Trả lời "không thích" cho câu 你喜欢红色吗？', '不喜欢。 Không trả lời 不是.'],
      ['Sửa lỗi: 我不也喜欢黑色。', '我也不喜欢黑色。'],
      ['Sắp xếp: 粉红色 / 姐姐 / 喜欢 / 我', '我姐姐喜欢粉红色。'],
      ['Dịch: Bố thích màu đen và màu trắng.', '爸爸喜欢黑色和白色。'],
      ['Dịch: Mình cũng thích màu cam.', '我也喜欢橙色。']
    ],
    faq: [['Muốn học nhiều màu hơn trong sách thì xem ở đâu?', 'Bài <a href="/bai-viet/mau-sac-trong-tieng-trung">màu sắc trong tiếng Trung</a> có thêm màu be, màu bạc, màu vàng kim và cách nói màu đậm, màu nhạt.'],
      ['欢 trong 喜欢 đọc có dấu không?', 'Đọc nhẹ: xǐhuan. Nhiều sách ghi như vậy, không đặt dấu trên chữ huan.']]
  },
  {
    n: 14, page: '9b1a1ad0-17ba-494f-bdaf-4d624171f7a5',
    hz: '穿着', vi: 'Từ vựng quần áo tiếng Trung', short: 'Quần áo, trang phục', big: '衣',
    desc: 'Easy Steps to Chinese 1 bài 14: tên quần áo bằng tiếng Trung, cách dùng 穿, tả màu áo với 的, hỏi thích mặc gì, có hội thoại và bài tập có đáp án.',
    lead: 'tên là 穿着, nghĩa là cách ăn mặc. Bé học tên áo, quần, váy, rồi ghép với màu sắc ở bài 13 để tả bộ đồ mình đang mặc.',
    vocab: ['穿|chuān|mặc', '衣服|yīfu|quần áo', '衬衫|chènshān|áo sơ mi', '汗衫|hànshān|áo thun', '毛衣|máoyī|áo len', '外套|wàitào|áo khoác', '校服|xiàofú|đồng phục', '裙子|qúnzi|váy', '牛仔裤|niúzǎikù|quần bò', '长裤|chángkù|quần dài', '短裤|duǎnkù|quần soóc', '长|cháng|dài', '短|duǎn|ngắn'],
    tip: 'Thấy 裤 là quần, thấy 衫 hoặc 衣 là áo. Thêm 长 (dài) hay 短 (ngắn) vào trước 裤 là ra quần dài, quần soóc.',
    gram: [
      ['穿 + quần áo', '穿 dùng cho áo, quần, váy và cả giày. Mũ, kính, găng tay thì dùng 戴 (dài).', ['他穿校服。|Tā chuān xiàofú.|Bạn ấy mặc đồng phục.']],
      ['Màu + 的 + quần áo', 'Màu đứng trước, ngược với tiếng Việt "áo màu trắng".', ['白色的衬衫|báisè de chènshān|áo sơ mi trắng', '蓝色的牛仔裤|lánsè de niúzǎikù|quần bò xanh']],
      ['喜欢穿 + quần áo', 'Hai động từ đứng liền nhau, không cần chữ nào ở giữa.', ['姐姐喜欢穿裙子。|Jiějie xǐhuan chuān qúnzi.|Chị thích mặc váy.']]
    ],
    dia: ['Mẹ|你今天穿什么衣服？|Nǐ jīntiān chuān shénme yīfu?|Hôm nay con mặc đồ gì?', 'Con|我穿黄色的汗衫和短裤。|Wǒ chuān huángsè de hànshān hé duǎnkù.|Con mặc áo thun vàng và quần soóc.', 'Mẹ|你上学不穿校服吗？|Nǐ shàngxué bù chuān xiàofú ma?|Con đi học không mặc đồng phục à?', 'Con|今天是星期六！|Jīntiān shì xīngqīliù!|Hôm nay là thứ Bảy mà mẹ!'],
    ex: [
      ['"Áo khoác" tiếng Trung là gì?', '外套 (wàitào).'],
      ['Điền từ: 我___毛衣。', '穿.'],
      ['Sửa lỗi: 衬衫白色', '白色的衬衫.'],
      ['长裤 trái nghĩa với từ nào?', '短裤.'],
      ['Sắp xếp: 裙子 / 喜欢 / 妹妹 / 穿', '妹妹喜欢穿裙子。'],
      ['Nói "váy đỏ".', '红色的裙子.'],
      ['Dịch: Bạn thích mặc quần áo gì?', '你喜欢穿什么衣服？'],
      ['Dịch: Anh trai mình mặc quần bò màu đen.', '我哥哥穿黑色的牛仔裤。']
    ],
    faq: [['长 đọc cháng hay zhǎng?', 'Nghĩa là "dài" thì đọc cháng, như 长裤. Nghĩa là "lớn lên, trông" thì đọc zhǎng, bé gặp ở bài 15.'],
      ['汗衫 và T恤 khác gì nhau?', 'Đều chỉ áo thun. 汗衫 là từ trong sách, còn người trẻ hay nói T恤 (T xù).']]
  },
  {
    n: 15, page: '61983794-b178-435f-8361-aa18fb5dfed7',
    hz: '人体部位', vi: 'Các bộ phận cơ thể tiếng Trung', short: 'Các bộ phận cơ thể', big: '手',
    desc: 'Easy Steps to Chinese 1 bài 15: các bộ phận cơ thể bằng tiếng Trung, cách tả ngoại hình với 长得, mắt to mũi cao tóc dài, có bài tập kèm đáp án.',
    lead: 'tên là 人体部位, nghĩa là các bộ phận cơ thể. Bài cuối của sách dạy gọi tên mắt, mũi, miệng, tay, chân, rồi dùng chúng để tả một người trông như thế nào.',
    vocab: ['眼睛|yǎnjing|mắt', '耳朵|ěrduo|tai', '鼻子|bízi|mũi', '嘴巴|zuǐba|miệng', '头|tóu|đầu', '头发|tóufa|tóc', '手|shǒu|tay', '腿|tuǐ|chân (đùi, cẳng chân)', '脚|jiǎo|bàn chân', '高|gāo|cao', '矮|ǎi|thấp', '长得|zhǎng de|trông (cao, thấp, đẹp...)', '什么样|shénme yàng|như thế nào'],
    tip: 'Chữ 目 (mắt) nằm trong 眼睛, chữ 口 (miệng) nằm trong 嘴巴. Nhìn phần bên trái là đoán được bộ phận nào.',
    gram: [
      ['长得 + tính từ', '长 ở đây đọc zhǎng.', ['我哥哥长得很高。|Wǒ gēge zhǎng de hěn gāo.|Anh mình rất cao.']],
      ['Tính từ lặp lại + 的', 'Lặp hai lần cho câu tả sinh động hơn, không cần 很 nữa.', ['她有大大的眼睛。|Tā yǒu dàdà de yǎnjing.|Bạn ấy có đôi mắt to tròn.', '他的头发短短的。|Tā de tóufa duǎnduǎn de.|Tóc bạn ấy ngắn ngắn.']],
      ['不 ... 也不 ...', 'Nói ở mức vừa phải: không thế này cũng không thế kia.', ['我不高也不矮。|Wǒ bù gāo yě bù ǎi.|Mình không cao cũng không thấp.']],
      ['Hỏi ngoại hình', 'Dùng 长什么样.', ['你弟弟长什么样？|Nǐ dìdi zhǎng shénme yàng?|Em trai bạn trông thế nào?']]
    ],
    dia: ['Bi|你姐姐长什么样？|Nǐ jiějie zhǎng shénme yàng?|Chị cậu trông thế nào?', 'Na|她长得高高的，头发长长的。|Tā zhǎng de gāogāo de, tóufa chángcháng de.|Chị ấy cao cao, tóc dài dài.', 'Bi|她的眼睛大吗？|Tā de yǎnjing dà ma?|Mắt chị ấy có to không?', 'Na|不大也不小。|Bú dà yě bù xiǎo.|Không to cũng không nhỏ.'],
    ex: [
      ['"Tai" tiếng Trung là gì?', '耳朵 (ěrduo).'],
      ['手 và 脚, chữ nào là tay?', '手.'],
      ['Từ trái nghĩa với 高 (nói về người) là gì?', '矮.'],
      ['Trong 长得高, chữ 长 đọc thế nào?', 'zhǎng.'],
      ['Điền từ: 她的头发不长___不短。', '也.'],
      ['Sắp xếp: 眼睛 / 有 / 她 / 大大的', '她有大大的眼睛。'],
      ['Dịch: Bố mình rất cao.', '我爸爸长得很高。 Nói 我爸爸很高 cũng đúng.'],
      ['Dịch: Em gái mình có cái mũi nho nhỏ.', '我妹妹有小小的鼻子。']
    ],
    faq: [['头发 đọc fa hay fà?', 'Đứng riêng, 发 (tóc) đọc fà. Trong từ 头发 thì đọc nhẹ: tóufa.'],
      ['Học hết sách này tương đương trình độ nào?', 'Sách không đặt theo cấp HSK. Về từ vựng, bé đã gặp phần lớn chủ đề của HSK 1 như số đếm, ngày giờ, gia đình, nên có thể thử vài bài ở <a href="/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c">khoá HSK 1</a> để xem còn thiếu gì.']]
  }
];

// Bài đứng đầu mỗi Unit giữ id của mục Unit cũ (link cũ vẫn mở được), các bài còn lại dùng id mới cố định.
lessons.forEach((l) => { l.id = l.id || `e5000000-0000-4000-8000-0000000001${String(l.n).padStart(2, '0')}`; });

module.exports = {
  name: 'Easy Steps to Chinese 1', short: 'Easy Steps 1', series: 'Học Easy Steps 1 theo từng bài',
  courseId: '64af8d9b-2966-4f49-9cbf-7987afbcdfac', course: '/courses/64af8d9b-2966-4f49-9cbf-7987afbcdfac',
  slug: (n) => `easy-steps-1-bai-${n}`,
  end: 'Học hết quyển 1 rồi, bé lên <a href="/bai-viet/easy-steps-2-bai-1">Easy Steps to Chinese 2 bài 1: Quốc gia, ngôn ngữ</a>.',
  lessons
};
