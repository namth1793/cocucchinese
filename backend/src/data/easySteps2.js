/** Easy Steps to Chinese 2 (轻松学中文 2): tên bài, id bài học trên web và bài viết của từng bài. */
const TOPIC = (id, text) => `<a href="/lessons/${id}">${text}</a>`;

const lessons = [
  {
    n: 1, id: 'c0e48d63-af28-4ef3-87da-bb419306a5e2', page: '65b09064-8a84-4276-b92c-61947e03bc50',
    hz: '国家、语言', vi: 'Tên các nước bằng tiếng Trung', short: 'Quốc gia, ngôn ngữ', big: '国',
    desc: 'Easy Steps to Chinese 2 bài 1: tên quốc gia và ngôn ngữ bằng tiếng Trung, nói đã từng đi đâu với 过, biết nói tiếng gì với 会, có bài tập và đáp án.',
    lead: 'tên là 国家、语言, nghĩa là quốc gia và ngôn ngữ. Bé học kể mình đã từng đến nước nào, biết nói tiếng gì và ở nhà nói chuyện với ai bằng tiếng gì.',
    vocab: ['国家|guójiā|quốc gia', '英国|Yīngguó|nước Anh', '法国|Fǎguó|nước Pháp', '日本|Rìběn|Nhật Bản', '去过|qùguo|đã từng đến', '会|huì|biết (làm gì)', '说|shuō|nói', '语言|yǔyán|ngôn ngữ', '汉语|Hànyǔ|tiếng Trung', '英语|Yīngyǔ|tiếng Anh', '日语|Rìyǔ|tiếng Nhật', '广东话|Guǎngdōnghuà|tiếng Quảng Đông', '一点儿|yìdiǎnr|một chút', '跟|gēn|với, cùng', '学校|xuéxiào|trường học', '朋友|péngyou|bạn bè', '很多|hěn duō|rất nhiều'],
    tip: 'Tên nước + 语 thường ra tên tiếng: 英国 thành 英语, 法国 thành 法语 (Fǎyǔ). Tiếng Việt là 越南语 (Yuènányǔ).',
    gram: [
      ['过: đã từng làm', '过 đứng ngay sau động từ. Phủ định dùng 没, không dùng 不.', ['我去过日本。|Wǒ qùguo Rìběn.|Mình từng đến Nhật Bản.', '我没去过法国。|Wǒ méi qùguo Fǎguó.|Mình chưa từng đến Pháp.']],
      ['会 + động từ: biết làm', 'Dùng cho việc phải học mới biết, như nói ngoại ngữ, bơi.', ['我会说一点儿汉语。|Wǒ huì shuō yìdiǎnr Hànyǔ.|Mình biết nói một chút tiếng Trung.']],
      ['跟 + người + động từ', 'Tiếng Việt nói "nói tiếng Việt với mẹ", tiếng Trung đưa "với mẹ" lên trước.', ['我跟妈妈说越南语。|Wǒ gēn māma shuō Yuènányǔ.|Mình nói tiếng Việt với mẹ.']]
    ],
    dia: ['Tom|你去过英国吗？|Nǐ qùguo Yīngguó ma?|Bạn từng đến Anh chưa?', 'Hoa|没去过，我去过日本。|Méi qùguo, wǒ qùguo Rìběn.|Chưa, mình từng đến Nhật Bản.', 'Tom|你会说日语吗？|Nǐ huì shuō Rìyǔ ma?|Bạn biết nói tiếng Nhật không?', 'Hoa|不会。我会说越南语、英语和一点儿汉语。|Bú huì. Wǒ huì shuō Yuènányǔ, Yīngyǔ hé yìdiǎnr Hànyǔ.|Không. Mình biết tiếng Việt, tiếng Anh và một chút tiếng Trung.'],
    ex: [
      ['Điền từ: 你去___中国吗？', '过.'],
      ['Sửa lỗi: 我不去过英国。', '我没去过英国。'],
      ['"Tiếng Pháp" là gì?', '法语 (Fǎyǔ).'],
      ['Điền từ: 我___朋友说英语。', '跟.'],
      ['Sửa lỗi: 我说汉语跟老师。', '我跟老师说汉语。'],
      ['Sắp xếp: 语言 / 会 / 什么 / 你 / 说', '你会说什么语言？'],
      ['Dịch: Mình có rất nhiều bạn.', '我有很多朋友。'],
      ['Dịch: Em trai mình không biết nói tiếng Trung.', '我弟弟不会说汉语。']
    ],
    faq: [['汉语 và 中文 khác gì nhau?', 'Đều chỉ tiếng Trung. 中文 dùng nhiều hơn trong đời sống, 汉语 hay gặp trong sách và tên giáo trình.'],
      ['英文 và 英语 dùng khi nào?', '英语 thiên về tiếng nói, 英文 thiên về chữ viết, sách báo. Trong hội thoại thông thường thay cho nhau được.']],
    more: 'Bài này khó hơn quyển 1 một chút, nếu bé chưa vững cách tự giới thiệu thì ôn lại <a href="/bai-viet/easy-steps-1-bai-8">Easy Steps 1 bài 8</a>.'
  },
  {
    n: 2, page: '18c8158b-0157-41af-a6c6-a28d8b3acf2d',
    hz: '科目', vi: 'Các môn học bằng tiếng Trung', short: 'Môn học ở trường', big: '课',
    desc: 'Easy Steps to Chinese 2 bài 2: tên các môn học bằng tiếng Trung, hỏi học mấy môn với 门, thích học môn nào, dùng 有的...有的..., bài tập có đáp án.',
    lead: 'tên là 科目, nghĩa là các môn học. Bé học tên 13 môn ở trường, nói mình học mấy môn, thích môn nào và không thích môn nào.',
    vocab: ['数学|shùxué|toán', '科学|kēxué|khoa học', '历史|lìshǐ|lịch sử', '地理|dìlǐ|địa lý', '体育|tǐyù|thể dục', '美术|měishù|mỹ thuật', '音乐|yīnyuè|âm nhạc', '电脑|diànnǎo|máy tính, tin học', '戏剧|xìjù|kịch', '物理|wùlǐ|vật lý', '化学|huàxué|hoá học', '生物|shēngwù|sinh học', '门|mén|môn (lượng từ)', '有的|yǒude|có người, có cái', '还|hái|còn'],
    tip: 'Nhiều tên môn đọc gần giống Hán Việt: 历史 là lịch sử, 地理 là địa lý, 化学 là hoá học, 音乐 là âm nhạc. Đọc to vài lần sẽ thấy quen tai.',
    gram: [
      ['Đếm môn học bằng 门', 'Số + 门 + 课.', ['你学几门课？|Nǐ xué jǐ mén kè?|Bạn học mấy môn?', '我学九门课。|Wǒ xué jiǔ mén kè.|Mình học 9 môn.']],
      ['喜欢上 + môn + 课', '上 ở đây là "học, lên lớp". Tên môn phải có 课 đi kèm.', ['我喜欢上音乐课。|Wǒ xǐhuan shàng yīnyuè kè.|Mình thích học môn âm nhạc.']],
      ['有的...有的...还有的...', 'Dùng để chia một nhóm thành từng phần.', ['我的朋友有的喜欢数学，有的喜欢体育。|Wǒ de péngyou yǒude xǐhuan shùxué, yǒude xǐhuan tǐyù.|Bạn mình có người thích toán, có người thích thể dục.']]
    ],
    dia: ['Lâm|你今天有几门课？|Nǐ jīntiān yǒu jǐ mén kè?|Hôm nay cậu có mấy môn?', 'Trang|四门：数学、英语、科学和体育。|Sì mén: shùxué, Yīngyǔ, kēxué hé tǐyù.|4 môn: toán, tiếng Anh, khoa học và thể dục.', 'Lâm|你喜欢上哪门课？|Nǐ xǐhuan shàng nǎ mén kè?|Cậu thích học môn nào?', 'Trang|我喜欢上科学课，不喜欢上体育课。|Wǒ xǐhuan shàng kēxué kè, bù xǐhuan shàng tǐyù kè.|Tớ thích khoa học, không thích thể dục.'],
    ex: [
      ['"Lịch sử" tiếng Trung là gì?', '历史 (lìshǐ).'],
      ['Điền lượng từ: 我学八___课。', '门.'],
      ['物理 là môn gì?', 'Vật lý.'],
      ['Điền từ: 他们___是中国人，有的是美国人。', '有的.'],
      ['Sắp xếp: 课 / 喜欢 / 美术 / 我 / 上', '我喜欢上美术课。'],
      ['Hỏi "Bạn thích học môn nào?"', '你喜欢上哪门课？'],
      ['Dịch: Mình không thích học toán.', '我不喜欢上数学课。'],
      ['Dịch: Năm nay em học mấy môn?', '你今年学几门课？']
    ],
    faq: [['Môn tiếng Việt nói thế nào?', '越南语课 (Yuènányǔ kè). Môn ngữ văn trong trường học ở Trung Quốc gọi là 语文 (yǔwén).'],
      ['电脑课 hay 信息课?', 'Sách dùng 电脑课. Ở trường học Trung Quốc hiện nay, môn tin học thường ghi là 信息技术 (xìnxī jìshù).']]
  },
  {
    n: 3, page: 'bc5f207d-8a53-4c81-88dd-ab85a13edf71',
    hz: '打电话', vi: 'Gọi điện thoại tiếng Trung', short: 'Gọi điện thoại', big: '喂',
    desc: 'Easy Steps to Chinese 2 bài 3: mẫu câu gọi điện thoại bằng tiếng Trung, xin gặp ai, nhờ chờ máy, báo gọi nhầm số, hẹn gọi lại, có bài tập và đáp án.',
    lead: 'tên là 打电话, nghĩa là gọi điện thoại. Bài dạy trọn một cuộc gọi: chào, xin gặp ai, nhờ chờ máy, gọi nhầm thì xin lỗi, người ta đi vắng thì hẹn gọi lại.',
    vocab: ['打电话|dǎ diànhuà|gọi điện thoại', '喂|wéi|a lô', '在家|zàijiā|ở nhà', '请问|qǐngwèn|xin hỏi', '哪一位|nǎ yí wèi|vị nào, ai', '等一等|děng yi děng|đợi một chút', '先生|xiānsheng|ông, anh', '小姐|xiǎojie|cô', '打错|dǎcuò|gọi nhầm', '对不起|duìbuqǐ|xin lỗi', '没关系|méi guānxi|không sao', '谢谢|xièxie|cảm ơn', '不客气|bú kèqi|đừng khách sáo', '回来|huílai|trở về', '知道|zhīdao|biết', '一会儿|yíhuìr|một lát'],
    tip: '位 là cách đếm người lịch sự, giống "vị" trong tiếng Việt. Hỏi 你是哪一位？ nghe lễ phép hơn hẳn 你是谁？',
    gram: [
      ['Xin gặp ai: ... 在吗？', 'Thêm 请问 ở đầu cho lịch sự. 在 là có mặt, 不在 là đi vắng.', ['请问，李老师在吗？|Qǐngwèn, Lǐ lǎoshī zài ma?|Xin hỏi cô Lý có đó không ạ?']],
      ['请 + động từ: mời, xin hãy', 'Động từ lặp lại như 等一等 nghe nhẹ nhàng hơn.', ['请等一等，我去叫她。|Qǐng děng yi děng, wǒ qù jiào tā.|Xin đợi một chút, tôi đi gọi cô ấy.']],
      ['Động từ + 错: làm nhầm', '打错 là gọi nhầm, 说错 (shuōcuò) là nói nhầm.', ['对不起，我打错了。|Duìbuqǐ, wǒ dǎcuò le.|Xin lỗi, tôi gọi nhầm.']],
      ['..., 好吗？', 'Thêm vào cuối câu để hỏi ý người nghe.', ['我一会儿再打来，好吗？|Wǒ yíhuìr zài dǎ lái, hǎo ma?|Lát nữa cháu gọi lại được không ạ?']]
    ],
    dia: ['Nga|喂，您好！请问，小美在家吗？|Wéi, nín hǎo! Qǐngwèn, Xiǎoměi zài jiā ma?|A lô, cháu chào cô ạ! Xin hỏi Tiểu Mỹ có nhà không ạ?', 'Mẹ|她不在。你是哪一位？|Tā bú zài. Nǐ shì nǎ yí wèi?|Bạn ấy không có nhà. Cháu là ai vậy?', 'Nga|我是她的同学。她几点回来？|Wǒ shì tā de tóngxué. Tā jǐ diǎn huílai?|Cháu là bạn học của bạn ấy. Mấy giờ bạn ấy về ạ?', 'Mẹ|五点左右。|Wǔ diǎn zuǒyòu.|Khoảng 5 giờ.', 'Nga|好，我五点半再打来。谢谢您！|Hǎo, wǒ wǔ diǎn bàn zài dǎ lái. Xièxie nín!|Vâng, 5 rưỡi cháu gọi lại. Cháu cảm ơn cô!'],
    ex: [
      ['Người ta nói 对不起, bé đáp gì?', '没关系.'],
      ['Người ta nói 谢谢, bé đáp gì?', '不客气.'],
      ['"Bạn gọi nhầm rồi" nói thế nào?', '你打错了。'],
      ['Điền từ: ___等一等。', '请.'],
      ['Sửa lỗi: 我叫去他。', '我去叫他。'],
      ['Sắp xếp: 在家 / 请问 / 吗 / 王先生', '请问，王先生在家吗？'],
      ['Dịch: Mấy giờ anh ấy về?', '他几点回来？'],
      ['Dịch: Mình không biết.', '我不知道。']
    ],
    faq: [['喂 đọc wéi hay wèi?', 'Trong từ điển là wèi. Khi nghe điện thoại, người Trung Quốc thường lên giọng thành wéi, nghe thân thiện hơn.'],
      ['Gọi 小姐 có bị hiểu sai không?', 'Đi kèm họ như 王小姐 thì lịch sự. Gọi trống không 小姐 với người lạ ở một số vùng dễ bị hiểu không hay, nên dùng 您好 để mở lời.']]
  },
  {
    n: 4, id: '7df99889-2f12-4e0f-b1c3-324995ee9dab', page: 'ce597601-fcb6-42c3-95d0-f2718727b774',
    hz: '天气', vi: 'Thời tiết tiếng Trung', short: 'Thời tiết', big: '雨',
    desc: 'Easy Steps to Chinese 2 bài 4: nói về thời tiết bằng tiếng Trung, nắng mưa gió tuyết, nhiệt độ bao nhiêu độ, hỏi trời thế nào, có bài tập và đáp án.',
    lead: 'tên là 天气, nghĩa là thời tiết. Học xong, bé nghe hiểu và tự nói được một bản tin thời tiết ngắn: trời nắng hay mưa, bao nhiêu độ, mai có bão không.',
    vocab: ['天气|tiānqì|thời tiết', '怎么样|zěnmeyàng|thế nào', '晴天|qíngtiān|trời nắng', '阴天|yīntiān|trời âm u', '多云|duōyún|nhiều mây', '小雨|xiǎoyǔ|mưa nhỏ', '风|fēng|gió', '刮风|guāfēng|nổi gió', '下雪|xiàxuě|tuyết rơi', '台风|táifēng|bão', '气温|qìwēn|nhiệt độ', '度|dù|độ', '零下|língxià|âm (dưới 0 độ)', '左右|zuǒyòu|khoảng', '到|dào|đến'],
    tip: 'Chữ có 雨 (mưa) ở trên đầu thường nói về thứ từ trời rơi xuống: 雪 là tuyết, 雷 (léi) là sấm.',
    gram: [
      ['是 cho loại trời, 有 cho hiện tượng', '晴天, 阴天 đi với 是. Mưa, gió, bão đi với 有. 多云 đứng thẳng sau ngày, không cần 是.', ['明天是阴天。|Míngtiān shì yīntiān.|Mai trời âm u.', '明天有台风。|Míngtiān yǒu táifēng.|Mai có bão.']],
      ['Số + 度 + 左右: khoảng bao nhiêu độ', '左右 đứng sau con số, ngược với chữ "khoảng" của tiếng Việt.', ['二十五度左右|èrshíwǔ dù zuǒyòu|khoảng 25 độ']],
      ['A 到 B: từ A đến B', 'Dùng cho nhiệt độ, giờ giấc, ngày tháng.', ['十八到二十三度|shíbā dào èrshísān dù|18 đến 23 độ']],
      ['刮大风, 下大雪', '大 chen vào giữa động từ và danh từ, không nói 大刮风.']
    ],
    dia: ['Bà|今天天气怎么样？|Jīntiān tiānqì zěnmeyàng?|Hôm nay thời tiết thế nào?', 'Cháu|阴天，有小雨。|Yīntiān, yǒu xiǎoyǔ.|Trời âm u, có mưa nhỏ ạ.', 'Bà|多少度？|Duōshao dù?|Bao nhiêu độ?', 'Cháu|十六度左右。明天是晴天！|Shíliù dù zuǒyòu. Míngtiān shì qíngtiān!|Khoảng 16 độ. Mai trời nắng bà ạ!'],
    ex: [
      ['Điền 是 hoặc 有: 今天___晴天。', '是.'],
      ['Điền 是 hoặc 有: 明天___小雨。', '有.'],
      ['Sửa lỗi: 左右三十度', '三十度左右.'],
      ['Nói "âm 5 độ".', '零下五度 (língxià wǔ dù).'],
      ['"Tuyết rơi" là gì?', '下雪.'],
      ['Sắp xếp: 怎么样 / 明天 / 天气', '明天天气怎么样？'],
      ['Dịch: Nhiệt độ từ 20 đến 28 độ.', '气温二十到二十八度。'],
      ['Dịch: Hôm nay gió to.', '今天刮大风。']
    ],
    faq: [['天气 và 气温 khác gì nhau?', '天气 là thời tiết nói chung. 气温 chỉ là nhiệt độ không khí, đi với con số.'],
      ['Hỏi nhiệt độ dùng 几度 hay 多少度?', 'Dùng 多少度 là an toàn nhất, vì nhiệt độ thường lớn hơn 10.']],
    more: `Luyện thêm ở ${TOPIC('4249514b-0479-456c-bf47-7e5cefd02a25', 'chủ đề thời tiết')}.`
  },
  {
    n: 5, page: 'f063bb8a-e8db-4417-bf8a-3af22def9442',
    hz: '季节', vi: 'Các mùa trong năm bằng tiếng Trung', short: 'Các mùa trong năm', big: '春',
    desc: 'Easy Steps to Chinese 2 bài 5: bốn mùa bằng tiếng Trung, tả khí hậu từng mùa, dùng 最, 常常, 有时候, 以上, 以下, có bài tập kèm đáp án.',
    lead: 'tên là 季节, nghĩa là mùa. Từ thời tiết của một ngày ở bài 4, bé nói rộng ra cả mùa: mùa nào nóng, mùa nào lạnh, hay mưa hay nắng, cao nhất bao nhiêu độ.',
    vocab: ['春天|chūntiān|mùa xuân', '夏天|xiàtiān|mùa hè', '秋天|qiūtiān|mùa thu', '冬天|dōngtiān|mùa đông', '冷|lěng|lạnh', '热|rè|nóng', '下雨|xiàyǔ|mưa', '有时候|yǒu shíhou|có lúc', '常常|chángcháng|thường', '经常|jīngcháng|thường xuyên', '最|zuì|nhất', '最高|zuìgāo|cao nhất', '最低|zuìdī|thấp nhất', '以上|yǐshàng|trở lên', '以下|yǐxià|trở xuống'],
    tip: 'Chữ 春 có 日 (mặt trời) ở dưới. Chữ 冬 có hai chấm như hai giọt nước đóng băng. Chữ 秋 có 禾 (cây lúa) bên trái: mùa thu là mùa gặt.',
    gram: [
      ['最 + tính từ: nhất', 'Tiếng Việt để "nhất" ở sau, tiếng Trung để 最 ở trước.', ['夏天最热。|Xiàtiān zuì rè.|Mùa hè nóng nhất.']],
      ['Mức độ thường xuyên', '有时候 (có lúc) ít hơn 常常, 经常 (thường). Các từ này đứng trước động từ.', ['河内春天常常下小雨。|Hénèi chūntiān chángcháng xià xiǎoyǔ.|Mùa xuân Hà Nội hay mưa nhỏ.']],
      ['Con số + 以上 / 以下', 'Đứng sau con số.', ['三十五度以上|sānshíwǔ dù yǐshàng|từ 35 độ trở lên']],
      ['不冷也不热', 'Mẫu 不...也不... đã gặp ở quyển 1, dùng để tả thời tiết dễ chịu.']
    ],
    dia: ['Anna|河内夏天热吗？|Hénèi xiàtiān rè ma?|Mùa hè Hà Nội có nóng không?', 'Quân|很热，最高气温有三十九度。|Hěn rè, zuìgāo qìwēn yǒu sānshíjiǔ dù.|Rất nóng, cao nhất tới 39 độ.', 'Anna|冬天呢？|Dōngtiān ne?|Còn mùa đông?', 'Quân|冬天有时候很冷，但是不下雪。|Dōngtiān yǒu shíhou hěn lěng, dànshì bú xiàxuě.|Mùa đông có lúc rất lạnh, nhưng không có tuyết.', 'Anna|我最喜欢秋天。|Wǒ zuì xǐhuan qiūtiān.|Mình thích mùa thu nhất.'],
    ex: [
      ['Mùa đứng sau mùa hè là gì?', '秋天.'],
      ['Từ trái nghĩa với 冷 là gì?', '热.'],
      ['Nói "nóng nhất".', '最热.'],
      ['Sửa lỗi: 我喜欢春天最。', '我最喜欢春天。'],
      ['Nói "dưới 10 độ".', '十度以下.'],
      ['Điền từ: 秋天不冷___不热。', '也.'],
      ['Dịch: Mùa đông ở Bắc Kinh hay có tuyết.', '北京冬天常常下雪。'],
      ['Dịch: Mùa hè có lúc có bão.', '夏天有时候有台风。']
    ],
    faq: [['常常 và 经常 có khác nhau không?', 'Rất gần nhau. Phủ định của cả hai thường nói là 不常: 这里不常下雪 (ở đây ít có tuyết).'],
      ['Có nói 春季, 夏季 được không?', 'Được, nhưng 春季, 夏季 trang trọng hơn, hay gặp trong bản tin và biển hiệu. Nói chuyện thì dùng 春天, 夏天.']]
  },
  {
    n: 6, page: '2d4d0633-9d55-411e-bbeb-94dfe6792c56',
    hz: '生病', vi: 'Đi khám bệnh bằng tiếng Trung', short: 'Bị ốm, đi khám bệnh', big: '病',
    desc: 'Easy Steps to Chinese 2 bài 6: nói mình bị ốm bằng tiếng Trung, sốt, ho, đau đầu, đau họng, trả lời bác sĩ khi đi khám, có bài tập và đáp án.',
    lead: 'tên là 生病, nghĩa là bị ốm. Bé học nói mình đau ở đâu, có sốt không, hiểu lời bác sĩ dặn. Bài này rất đáng học nếu nhà bạn sắp đi du lịch Trung Quốc.',
    vocab: ['生病|shēngbìng|bị ốm', '发烧|fāshāo|sốt', '咳嗽|késou|ho', '头痛|tóutòng|đau đầu', '嗓子疼|sǎngzi téng|đau họng', '感冒|gǎnmào|cảm', '舒服|shūfu|khoẻ, dễ chịu', '不舒服|bù shūfu|khó chịu trong người', '医生|yīshēng|bác sĩ', '看医生|kàn yīshēng|đi khám bác sĩ', '带|dài|đưa, dẫn', '休息|xiūxi|nghỉ ngơi', '想|xiǎng|muốn', '要|yào|cần, phải', '不要|búyào|đừng'],
    tip: 'Chữ có khung 疒 đều liên quan đến bệnh: 病 (bệnh), 疼 và 痛 (đau). Thấy 疒 là biết có người không khoẻ.',
    gram: [
      ['Bộ phận + 疼', 'Nói thẳng bộ phận rồi đến 疼, không thêm 是.', ['我肚子疼。|Wǒ dùzi téng.|Con đau bụng.', '他头疼。|Tā tóu téng.|Bạn ấy đau đầu.']],
      ['了 ở cuối câu: việc đã xảy ra', '生病了, 感冒了 là đã bị ốm, đã bị cảm.', ['我弟弟感冒了。|Wǒ dìdi gǎnmào le.|Em trai mình bị cảm rồi.']],
      ['要, 想, 不要', '要 là cần làm, 想 là muốn làm, 不要 là đừng làm.', ['你要多喝水。|Nǐ yào duō hē shuǐ.|Con cần uống nhiều nước.', '今天不要去游泳。|Jīntiān búyào qù yóuyǒng.|Hôm nay đừng đi bơi.']],
      ['带 + người + 去 + việc', 'Dẫn ai đi làm gì.', ['爸爸带我去看医生。|Bàba dài wǒ qù kàn yīshēng.|Bố đưa con đi khám.']]
    ],
    dia: ['Mẹ|你怎么了？|Nǐ zěnme le?|Con sao thế?', 'Con|妈妈，我不舒服，头疼。|Māma, wǒ bù shūfu, tóu téng.|Mẹ ơi, con khó chịu, đau đầu.', 'Mẹ|你发烧了，三十八度五。|Nǐ fāshāo le, sānshíbā dù wǔ.|Con sốt rồi, 38 độ rưỡi.', 'Con|我不想去上学。|Wǒ bù xiǎng qù shàngxué.|Con không muốn đi học.', 'Mẹ|好，今天在家休息。|Hǎo, jīntiān zài jiā xiūxi.|Được, hôm nay ở nhà nghỉ.'],
    ex: [
      ['"Ho" tiếng Trung là gì?', '咳嗽 (késou).'],
      ['Sửa lỗi: 我是头疼。', '我头疼。'],
      ['Điền từ: 你感冒了，___在家休息。', '要.'],
      ['Nói "39 độ 1" khi đo nhiệt độ.', '三十九度一.'],
      ['Khung 疒 cho biết chữ nói về điều gì?', 'Bệnh tật.'],
      ['Sắp xếp: 我 / 带 / 看医生 / 妈妈 / 去', '妈妈带我去看医生。'],
      ['Dịch: Con đau họng.', '我嗓子疼。'],
      ['Dịch: Hôm nay đừng đi học.', '今天不要去上学。']
    ],
    faq: [['疼 và 痛 khác gì nhau?', 'Đều là đau. Khi nói hằng ngày, người miền Bắc Trung Quốc hay dùng 疼. Trong từ ghép và văn viết hay dùng 痛, như 头痛.'],
      ['看病 và 看医生 giống nhau không?', 'Giống nhau khi nói bệnh nhân đi khám. 看病 còn dùng cho bác sĩ: 医生给他看病 (bác sĩ khám cho cậu ấy).']],
    more: `Luyện thêm hội thoại ở phòng khám: ${TOPIC('c2eaa5e1-3d2f-4aae-8f30-7440d00172ed', 'chủ đề khám bệnh')}.`
  },
  {
    n: 7, id: '374d3b01-f016-4293-b04d-67ad0691b941', page: '0eb4cfc7-e5cd-479a-8e19-3af65989f1c9',
    hz: '爱好（一）：音乐', vi: 'Sở thích bằng tiếng Trung: Âm nhạc', short: 'Sở thích: âm nhạc', big: '琴',
    desc: 'Easy Steps to Chinese 2 bài 7: nói về sở thích bằng tiếng Trung, chơi đàn, nghe nhạc, đọc sách, vẽ tranh, mẫu 一边...一边..., bài tập có đáp án.',
    lead: 'tên là 爱好, nghĩa là sở thích. Đây là bài đầu trong ba bài về sở thích, nói về âm nhạc, đọc sách và vẽ tranh, kèm mẫu câu "vừa làm việc này vừa làm việc kia".',
    vocab: ['爱好|àihào|sở thích', '弹钢琴|tán gāngqín|chơi đàn piano', '唱歌|chànggē|hát', '听音乐|tīng yīnyuè|nghe nhạc', '读书|dúshū|đọc sách', '小说|xiǎoshuō|tiểu thuyết', '杂志|zázhì|tạp chí', '画画儿|huà huàr|vẽ tranh', '国画儿|guóhuàr|tranh Trung Quốc', '油画儿|yóuhuàr|tranh sơn dầu', '水彩画儿|shuǐcǎihuàr|tranh màu nước', '小时|xiǎoshí|tiếng, giờ đồng hồ', '都|dōu|đều', '正在|zhèngzài|đang', '一边……一边……|yìbiān … yìbiān …|vừa ... vừa ...'],
    tip: '画画儿 có hai chữ 画: chữ đầu là động từ "vẽ", chữ sau là danh từ "bức tranh".',
    gram: [
      ['一边...一边...', 'Một người làm hai việc cùng lúc. Sau mỗi 一边 là một động từ.', ['姐姐一边听音乐，一边画画儿。|Jiějie yìbiān tīng yīnyuè, yìbiān huà huàr.|Chị vừa nghe nhạc vừa vẽ tranh.']],
      ['都: đều', 'Kể xong các thứ rồi mới nói 都.', ['小说、杂志，我都喜欢看。|Xiǎoshuō, zázhì, wǒ dōu xǐhuan kàn.|Tiểu thuyết, tạp chí mình đều thích đọc.']],
      ['正在 + động từ: đang', 'Nói việc đang diễn ra.', ['哥哥正在弹钢琴。|Gēge zhèngzài tán gāngqín.|Anh đang chơi piano.']],
      ['Nói làm bao lâu', 'Thời gian chen vào giữa động từ và danh từ.', ['我每天弹半个小时钢琴。|Wǒ měitiān tán bàn ge xiǎoshí gāngqín.|Ngày nào mình cũng chơi piano nửa tiếng.']]
    ],
    dia: ['Chi|你有什么爱好？|Nǐ yǒu shénme àihào?|Cậu có sở thích gì?', 'Phong|我喜欢唱歌和看小说。你呢？|Wǒ xǐhuan chànggē hé kàn xiǎoshuō. Nǐ ne?|Tớ thích hát và đọc truyện. Còn cậu?', 'Chi|我喜欢画画儿，我正在学水彩画儿。|Wǒ xǐhuan huà huàr, wǒ zhèngzài xué shuǐcǎihuàr.|Tớ thích vẽ, tớ đang học vẽ màu nước.', 'Phong|你一边画画儿一边听音乐吗？|Nǐ yìbiān huà huàr yìbiān tīng yīnyuè ma?|Cậu vừa vẽ vừa nghe nhạc à?', 'Chi|对！|Duì!|Đúng rồi!'],
    ex: [
      ['"Sở thích" tiếng Trung là gì?', '爱好 (àihào).'],
      ['Điền từ: 他一边唱歌，___弹钢琴。', '一边.'],
      ['Điền từ: 苹果、西瓜，我___喜欢吃。', '都.'],
      ['Chơi piano dùng động từ nào?', '弹.'],
      ['Sửa lỗi: 我听音乐一个小时每天。', '我每天听一个小时音乐。'],
      ['Sắp xếp: 画画儿 / 正在 / 妹妹', '妹妹正在画画儿。'],
      ['Dịch: Bạn có sở thích gì?', '你有什么爱好？'],
      ['Dịch: Mình thích đọc tạp chí.', '我喜欢看杂志。']
    ],
    faq: [['读书 và 看书 khác gì nhau?', 'Đều là đọc sách. 看书 thường là đọc thầm, 读书 còn có nghĩa đọc thành tiếng hoặc đi học.'],
      ['好 trong 爱好 đọc hǎo hay hào?', 'Đọc hào, thanh 4, nghĩa là "ưa thích". Ở 你好 thì mới đọc hǎo.']]
  },
  {
    n: 8, page: 'bff472ff-247b-4afb-a6bc-c456627e4617',
    hz: '爱好（二）：运动', vi: 'Sở thích bằng tiếng Trung: Thể thao', short: 'Sở thích: thể thao', big: '球',
    desc: 'Easy Steps to Chinese 2 bài 8: nói về thể thao bằng tiếng Trung, chạy bộ, bơi, chơi tennis, xem tivi, xem phim, dùng 跟...一起, có bài tập và đáp án.',
    lead: 'tên là 爱好, phần 2, nói về thể thao và xem phim. Bé học kể cả nhà thích môn gì, chơi cùng ai, và nối hai ý trái nhau bằng 但是 (nhưng).',
    vocab: ['运动|yùndòng|thể thao, vận động', '跑步|pǎobù|chạy bộ', '游泳|yóuyǒng|bơi', '网球|wǎngqiú|quần vợt', '打网球|dǎ wǎngqiú|chơi quần vợt', '一起|yìqǐ|cùng nhau', '电视|diànshì|tivi', '节目|jiémù|chương trình', '电影|diànyǐng|phim', '周末|zhōumò|cuối tuần', '但是|dànshì|nhưng', '不太|bú tài|không ... lắm', '差不多|chàbuduō|gần như'],
    tip: 'Môn bóng chơi bằng tay dùng động từ 打 (đánh): 打网球, 打篮球 (bóng rổ). Riêng bóng đá dùng 踢 (tī, đá): 踢足球 (tī zúqiú).',
    gram: [
      ['跟 + người + 一起 + việc', 'Phần "cùng ai" đứng trước động từ.', ['我跟爸爸一起跑步。|Wǒ gēn bàba yìqǐ pǎobù.|Mình chạy bộ cùng bố.']],
      ['不太 + 喜欢: không thích lắm', 'Nhẹ hơn 不喜欢, nghe lịch sự hơn.', ['我不太喜欢看电视。|Wǒ bú tài xǐhuan kàn diànshì.|Mình không thích xem tivi lắm.']],
      ['但是: nhưng', 'Đứng đầu vế thứ hai.', ['我喜欢游泳，但是不喜欢跑步。|Wǒ xǐhuan yóuyǒng, dànshì bù xǐhuan pǎobù.|Mình thích bơi nhưng không thích chạy.']],
      ['每个...都...: ... nào cũng', 'Có 每 thì thường có 都 đi sau.', ['我每个周末都游泳。|Wǒ měi ge zhōumò dōu yóuyǒng.|Cuối tuần nào mình cũng đi bơi.']]
    ],
    dia: ['Sơn|你周末做什么？|Nǐ zhōumò zuò shénme?|Cuối tuần cậu làm gì?', 'Yến|我跟妈妈一起游泳。你呢？|Wǒ gēn māma yìqǐ yóuyǒng. Nǐ ne?|Tớ đi bơi cùng mẹ. Còn cậu?', 'Sơn|我不太喜欢运动。我喜欢看电影。|Wǒ bú tài xǐhuan yùndòng. Wǒ xǐhuan kàn diànyǐng.|Tớ không thích thể thao lắm. Tớ thích xem phim.', 'Yến|我也喜欢！我们一起去看电影，好吗？|Wǒ yě xǐhuan! Wǒmen yìqǐ qù kàn diànyǐng, hǎo ma?|Tớ cũng thích! Bọn mình cùng đi xem phim nhé?'],
    ex: [
      ['"Bơi" tiếng Trung là gì?', '游泳 (yóuyǒng).'],
      ['Điền động từ: ___网球', '打.'],
      ['Điền động từ: ___电影', '看.'],
      ['Sửa lỗi: 我打网球跟哥哥一起。', '我跟哥哥一起打网球。'],
      ['Điền từ: 他喜欢运动，___不喜欢游泳。', '但是.'],
      ['Sắp xếp: 都 / 每天 / 跑步 / 爸爸', '爸爸每天都跑步。'],
      ['Dịch: Mình không thích chạy bộ lắm.', '我不太喜欢跑步。'],
      ['Dịch: Bạn thích xem chương trình gì?', '你喜欢看什么节目？']
    ],
    faq: [['运动 và 体育 khác gì nhau?', '运动 là vận động, chơi thể thao. 体育 là thể thao nói chung hoặc môn thể dục ở trường, như 体育课, 体育节目.'],
      ['Chạy một tiếng nói 跑步一个小时 được không?', 'Nên nói 跑一个小时步 hoặc 跑步跑一个小时, vì 跑步 là từ ghép động từ + danh từ.']]
  },
  {
    n: 9, page: 'b72013cc-f45e-4793-b32f-16c66ce878e5',
    hz: '爱好（三）：舞蹈', vi: 'Sở thích bằng tiếng Trung: Nhảy múa', short: 'Sở thích: nhảy múa', big: '舞',
    desc: 'Easy Steps to Chinese 2 bài 9: nói về nhảy múa, chơi đàn, rủ bạn đi chơi bóng rổ bằng tiếng Trung, mẫu 除了...以外, 从...开始, bài tập có đáp án.',
    lead: 'tên là 爱好（三）：舞蹈, phần cuối về sở thích. Bé kể mình học múa, học đàn từ mấy tuổi, rồi gọi điện rủ bạn đi chơi và hẹn giờ gặp.',
    vocab: ['舞蹈|wǔdǎo|múa, khiêu vũ', '跳舞|tiàowǔ|nhảy múa', '小提琴|xiǎotíqín|đàn vi-ô-lông', '拉小提琴|lā xiǎotíqín|kéo vi-ô-lông', '从|cóng|từ', '开始|kāishǐ|bắt đầu', '除了……以外|chúle … yǐwài|ngoài ... ra', '作业|zuòyè|bài tập về nhà', '做作业|zuò zuòyè|làm bài tập', '玩|wán|chơi', '电脑游戏|diànnǎo yóuxì|trò chơi máy tính', '打篮球|dǎ lánqiú|chơi bóng rổ', '球场|qiúchǎng|sân bóng', '什么时候|shénme shíhou|khi nào', '可以|kěyǐ|có thể, được', '吧|ba|nhé, đi (rủ)'],
    tip: 'Cùng là chơi đàn nhưng động từ khác nhau: piano thì gõ, dùng 弹. Vi-ô-lông thì kéo, dùng 拉.',
    gram: [
      ['除了...以外，还...', 'Ngoài cái này ra còn có cái khác.', ['除了游泳以外，我还喜欢打篮球。|Chúle yóuyǒng yǐwài, wǒ hái xǐhuan dǎ lánqiú.|Ngoài bơi ra, mình còn thích bóng rổ.']],
      ['从...开始: bắt đầu từ', 'Mốc thời gian nằm giữa 从 và 开始.', ['我从五岁开始学跳舞。|Wǒ cóng wǔ suì kāishǐ xué tiàowǔ.|Mình học múa từ năm 5 tuổi.']],
      ['在...呢: đang làm', 'Dùng nhiều khi nói chuyện điện thoại.', ['你在干什么呢？|Nǐ zài gàn shénme ne?|Bạn đang làm gì đấy?', '我在做作业呢。|Wǒ zài zuò zuòyè ne.|Mình đang làm bài tập.']],
      ['吧 để rủ', 'Thêm vào cuối câu để rủ hoặc đề nghị nhẹ nhàng.', ['我们去球场吧！|Wǒmen qù qiúchǎng ba!|Bọn mình ra sân bóng đi!']]
    ],
    dia: ['Khoa|喂，小明，你在干什么呢？|Wéi, Xiǎomíng, nǐ zài gàn shénme ne?|A lô, Minh à, cậu đang làm gì đấy?', 'Minh|我在做作业呢。|Wǒ zài zuò zuòyè ne.|Tớ đang làm bài tập.', 'Khoa|下午我们去打篮球吧！|Xiàwǔ wǒmen qù dǎ lánqiú ba!|Chiều bọn mình đi chơi bóng rổ đi!', 'Minh|好！什么时候去？|Hǎo! Shénme shíhou qù?|Được! Khi nào đi?', 'Khoa|三点半，可以吗？|Sān diǎn bàn, kěyǐ ma?|3 rưỡi được không?', 'Minh|可以。球场见！|Kěyǐ. Qiúchǎng jiàn!|Được. Gặp ở sân bóng nhé!'],
    ex: [
      ['Kéo vi-ô-lông dùng 弹 hay 拉?', '拉.'],
      ['Điền từ: 我___六岁开始学汉语。', '从.'],
      ['Điền từ: 除了数学___，我还喜欢音乐。', '以外.'],
      ['Thêm chữ để rủ bạn: 我们一起唱歌___！', '吧.'],
      ['Sắp xếp: 时候 / 你 / 回来 / 什么', '你什么时候回来？'],
      ['Sửa lỗi: 我学跳舞从四岁开始。', '我从四岁开始学跳舞。'],
      ['Dịch: Mình đang chơi trò chơi máy tính.', '我在玩儿电脑游戏呢。'],
      ['Dịch: Ngoài tiếng Anh ra, mình còn biết tiếng Trung.', '除了英语以外，我还会说汉语。']
    ],
    faq: [['跳舞两个小时 hay 跳两个小时舞?', 'Nói 跳两个小时舞. 跳舞 là động từ + danh từ nên thời gian chen vào giữa, giống 跑步 ở bài 8.'],
      ['干什么 và 做什么 khác gì nhau?', 'Cùng nghĩa "làm gì". 干什么 suồng sã hơn, dùng với bạn bè. Với người lớn nên dùng 做什么.']]
  },
  {
    n: 10, id: '78a523c9-caf2-4d7b-b6ae-d4858bda75f7', page: '04c719d2-c7b2-48b3-a1a2-55a29f7e1765',
    hz: '蔬菜、水果', vi: 'Từ vựng rau củ quả tiếng Trung', short: 'Rau củ và hoa quả', big: '果',
    desc: 'Easy Steps to Chinese 2 bài 10: tên rau củ và hoa quả bằng tiếng Trung, nói thích ăn gì, dùng 等等, 可是, 应该 và lượng từ 种, bài tập có đáp án.',
    lead: 'tên là 蔬菜、水果, nghĩa là rau và hoa quả. Bé học gọi tên các loại quen thuộc trong bếp, nói mình thích hay không thích, và nói điều nên làm với 应该.',
    vocab: ['蔬菜|shūcài|rau', '黄瓜|huángguā|dưa chuột', '西红柿|xīhóngshì|cà chua', '土豆|tǔdòu|khoai tây', '菜花儿|càihuār|súp lơ', '生菜|shēngcài|xà lách', '水果|shuǐguǒ|hoa quả', '苹果|píngguǒ|táo', '香蕉|xiāngjiāo|chuối', '橘子|júzi|quýt', '西瓜|xīguā|dưa hấu', '梨|lí|lê', '非常|fēicháng|vô cùng', '可是|kěshì|nhưng', '应该|yīnggāi|nên', '等等|děngděng|vân vân', '这些|zhèxiē|những ... này', '种|zhǒng|loại'],
    tip: '瓜 là các loại dưa, bầu, bí: 西瓜 là dưa hấu, 黄瓜 là dưa chuột, 南瓜 (nánguā) là bí đỏ. 土豆 là "hạt đậu trong đất", tức củ khoai tây.',
    gram: [
      ['应该 + động từ: nên', 'Dùng để khuyên.', ['你应该多吃蔬菜。|Nǐ yīnggāi duō chī shūcài.|Con nên ăn nhiều rau.']],
      ['Kể nhiều thứ rồi thêm 等等', '等等 đứng cuối danh sách.', ['苹果、梨、橘子等等|píngguǒ, lí, júzi děngděng|táo, lê, quýt, vân vân']],
      ['种: đếm theo loại', 'Khác với 个 đếm từng quả: 三个苹果 là 3 quả táo, 三种水果 là 3 loại hoa quả.', ['我买了两种水果。|Wǒ mǎi le liǎng zhǒng shuǐguǒ.|Mình mua 2 loại hoa quả.']],
      ['可是 và 但是', 'Đều là "nhưng". 可是 hay dùng khi nói chuyện hơn.', ['我喜欢西瓜，可是妹妹不喜欢。|Wǒ xǐhuan xīguā, kěshì mèimei bù xǐhuan.|Mình thích dưa hấu nhưng em gái không thích.']]
    ],
    dia: ['Bố|你喜欢吃什么蔬菜？|Nǐ xǐhuan chī shénme shūcài?|Con thích ăn rau gì?', 'Bé|我喜欢吃土豆，可是不喜欢吃生菜。|Wǒ xǐhuan chī tǔdòu, kěshì bù xǐhuan chī shēngcài.|Con thích khoai tây nhưng không thích xà lách.', 'Bố|你应该每天吃蔬菜和水果。|Nǐ yīnggāi měitiān chī shūcài hé shuǐguǒ.|Con nên ăn rau và hoa quả mỗi ngày.', 'Bé|水果我非常喜欢！|Shuǐguǒ wǒ fēicháng xǐhuan!|Hoa quả thì con thích lắm!'],
    ex: [
      ['Xếp vào nhóm rau hay quả: 西红柿, 香蕉, 黄瓜, 梨', 'Rau: 西红柿, 黄瓜. Quả: 香蕉, 梨.'],
      ['"Khoai tây" là gì?', '土豆 (tǔdòu).'],
      ['Điền từ: 你___多吃水果。(nên)', '应该.'],
      ['Điền 个 hoặc 种: 三___苹果 (3 quả táo)', '个.'],
      ['Nói "những quả quýt này".', '这些橘子.'],
      ['Sắp xếp: 吃 / 非常 / 西瓜 / 我 / 喜欢', '我非常喜欢吃西瓜。'],
      ['Dịch: Mẹ nói con nên ăn cà chua.', '妈妈说我应该吃西红柿。'],
      ['Dịch: Ngày nào mình cũng ăn chuối.', '我每天都吃香蕉。']
    ],
    faq: [['Cà chua nói 西红柿 hay 番茄?', 'Cả hai. Miền Bắc Trung Quốc hay nói 西红柿, miền Nam và trên bao bì hay ghi 番茄 (fānqié).'],
      ['些 trong 这些 có đi cùng số đếm không?', 'Không. Đã có số thì bỏ 些: 这三个苹果 (3 quả táo này).']],
    more: `Muốn tập trả giá khi mua, xem ${TOPIC('8eacac6a-2a14-4eb5-aafe-9418205d6602', 'chủ đề mua hoa quả')}.`
  },
  {
    n: 11, page: 'e6ad49a3-94f8-4d8e-a551-033a42e1e585',
    hz: '一日三餐', vi: 'Các bữa ăn tiếng Trung', short: 'Ba bữa ăn trong ngày', big: '饭',
    desc: 'Easy Steps to Chinese 2 bài 11: nói về ba bữa ăn bằng tiếng Trung, tên món ăn và đồ uống, phân biệt 还是 và 或者, có hội thoại và bài tập kèm đáp án.',
    lead: 'tên là 一日三餐, nghĩa là ba bữa trong ngày. Bé học kể bữa sáng, trưa, tối ăn gì, uống gì. Điểm khó nhất là 还是 và 或者: tiếng Việt đều là "hay", tiếng Trung lại chia làm hai.',
    vocab: ['早餐|zǎocān|bữa sáng', '午饭|wǔfàn|bữa trưa', '晚饭|wǎnfàn|bữa tối', '中餐|zhōngcān|món Trung', '西餐|xīcān|món Tây', '快餐|kuàicān|đồ ăn nhanh', '粥|zhōu|cháo', '面条|miàntiáo|mì sợi', '炒面|chǎomiàn|mì xào', '包子|bāozi|bánh bao', '米饭|mǐfàn|cơm', '炒菜|chǎocài|món xào', '汉堡包|hànbǎobāo|hamburger', '比萨饼|bǐsàbǐng|pizza', '饮料|yǐnliào|đồ uống', '可乐|kělè|cô-ca', '还是|háishi|hay là (câu hỏi)', '或者|huòzhě|hoặc (câu kể)', '一般|yìbān|thường'],
    tip: 'Câu có dấu hỏi thì 还是, câu có dấu chấm thì 或者. Nhớ một câu này là làm đúng gần hết bài tập.',
    gram: [
      ['还是: hỏi chọn A hay B', 'Đã có 还是 thì không thêm 吗.', ['你吃米饭还是面条？|Nǐ chī mǐfàn háishi miàntiáo?|Con ăn cơm hay mì?']],
      ['或者: kể A hoặc B', 'Dùng trong câu trả lời, câu kể.', ['我早上喝牛奶或者粥。|Wǒ zǎoshang hē niúnǎi huòzhě zhōu.|Buổi sáng mình uống sữa hoặc ăn cháo.']],
      ['一般 + động từ: thường', 'Đứng trước động từ, sau chủ ngữ hoặc sau thời gian.', ['我们晚饭一般吃米饭。|Wǒmen wǎnfàn yìbān chī mǐfàn.|Bữa tối nhà mình thường ăn cơm.']],
      ['会 nói về tương lai', 'Ngoài nghĩa "biết", 会 còn là "sẽ".', ['明天会下雨。|Míngtiān huì xiàyǔ.|Mai sẽ mưa.']]
    ],
    dia: ['Mẹ|早餐你想吃粥还是包子？|Zǎocān nǐ xiǎng chī zhōu háishi bāozi?|Bữa sáng con muốn ăn cháo hay bánh bao?', 'Con|包子！|Bāozi!|Bánh bao ạ!', 'Mẹ|你喝什么？|Nǐ hē shénme?|Con uống gì?', 'Con|牛奶或者可乐。|Niúnǎi huòzhě kělè.|Sữa hoặc cô-ca ạ.', 'Mẹ|早上不要喝可乐，喝牛奶吧。|Zǎoshang búyào hē kělè, hē niúnǎi ba.|Buổi sáng đừng uống cô-ca, uống sữa nhé.'],
    ex: [
      ['Điền 还是 hoặc 或者: 你喝水___可乐？', '还是.'],
      ['Điền 还是 hoặc 或者: 我周末看电影___打球。', '或者.'],
      ['Sửa lỗi: 你喜欢中餐还是西餐吗？', '你喜欢中餐还是西餐？ Bỏ 吗.'],
      ['"Bữa tối" là gì?', '晚饭.'],
      ['粥 ăn hay uống, dùng động từ nào?', 'Dùng 喝 hoặc 吃 đều được. Người Trung Quốc hay nói 喝粥.'],
      ['Sắp xếp: 一般 / 面条 / 早餐 / 我 / 吃', '我早餐一般吃面条。 Hoặc 早餐我一般吃面条。'],
      ['Dịch: Bạn thích uống gì?', '你喜欢喝什么？'],
      ['Dịch: Cả nhà mình đều thích ăn món Trung.', '我们全家人都喜欢吃中餐。']
    ],
    faq: [['早餐 và 早饭 có khác nhau không?', 'Cùng là bữa sáng. 早饭 dùng khi nói chuyện trong nhà, 早餐 hay thấy trên thực đơn và biển hiệu.'],
      ['Phở, bánh mì nói thế nào?', 'Phở là 越南河粉 (Yuènán héfěn), bánh mì Việt Nam là 越南法包 (Yuènán fǎbāo) hoặc 越式面包 (Yuèshì miànbāo).']],
    more: `Thêm tên món ăn có hình ở ${TOPIC('c0384a5d-e200-4887-aa25-68a5f2affea4', 'chủ đề đồ ăn, đồ uống')}.`
  },
  {
    n: 12, page: 'f811a2ca-bbb6-429e-a9f8-0d4435f45faf',
    hz: '外出就餐', vi: 'Đi ăn nhà hàng bằng tiếng Trung', short: 'Mua sắm và đi ăn ngoài', big: '钱',
    desc: 'Easy Steps to Chinese 2 bài 12: hỏi giá, mua hoa quả, trả tiền và nói về đi ăn nhà hàng bằng tiếng Trung, phân biệt 买 và 卖, bài tập có đáp án.',
    lead: 'tên là 外出就餐, nghĩa là đi ăn ngoài. Bài có hai phần: hỏi giá và trả tiền khi mua hoa quả, rồi nói về việc cả nhà đi nhà hàng bao lâu một lần, tốn bao nhiêu.',
    vocab: ['买|mǎi|mua', '卖|mài|bán', '钱|qián|tiền', '块|kuài|đồng (khi nói)', '元|yuán|đồng (khi viết)', '毛|máo|hào (khi nói)', '角|jiǎo|hào (khi viết)', '分|fēn|xu', '斤|jīn|cân Trung Quốc (nửa ki-lô)', '一共|yígòng|tổng cộng', '用|yòng|dùng', '人民币|rénmínbì|nhân dân tệ', '次|cì|lần', '特别|tèbié|đặc biệt', '好吃|hǎochī|ngon', '大概|dàgài|khoảng', '花|huā|tiêu (tiền)', '百|bǎi|trăm', '贵|guì|đắt'],
    tip: '买 (mua) và 卖 (bán) chỉ khác nhau chữ 十 ở trên đầu. Có hàng (thêm 十) thì mới bán được: 卖 là bán.',
    gram: [
      ['Hai cách hỏi giá', '怎么卖 hay dùng ở chợ, 多少钱 dùng ở đâu cũng được.', ['西瓜怎么卖？|Xīguā zěnme mài?|Dưa hấu bán thế nào?', '苹果多少钱一斤？|Píngguǒ duōshao qián yì jīn?|Táo bao nhiêu tiền một cân?']],
      ['Đọc số tiền', 'Nói 块, 毛. Đơn vị cuối cùng bỏ được.', ['三块五（毛）|sān kuài wǔ (máo)|3 đồng 5 hào', '十二块|shí\'èr kuài|12 đồng']],
      ['Bao lâu một lần', 'Khoảng thời gian đứng trước, số lần đứng sau.', ['我们每个月去一次。|Wǒmen měi ge yuè qù yí cì.|Nhà mình mỗi tháng đi một lần.']],
      ['Động từ + 得 + nhận xét', 'Khen làm tốt hay chưa tốt.', ['妈妈做得特别好吃。|Māma zuò de tèbié hǎochī.|Mẹ nấu ngon đặc biệt.']]
    ],
    dia: ['Khách|香蕉多少钱一斤？|Xiāngjiāo duōshao qián yì jīn?|Chuối bao nhiêu một cân?', 'Người bán|四块。|Sì kuài.|4 đồng.', 'Khách|太贵了，三块可以吗？|Tài guì le, sān kuài kěyǐ ma?|Đắt quá, 3 đồng được không?', 'Người bán|好吧。你要几斤？|Hǎo ba. Nǐ yào jǐ jīn?|Thôi được. Bạn lấy mấy cân?', 'Khách|两斤。一共六块。|Liǎng jīn. Yígòng liù kuài.|2 cân. Tổng cộng 6 đồng.'],
    ex: [
      ['Điền 买 hoặc 卖: 妈妈去___水果。', '买.'],
      ['Điền 买 hoặc 卖: 这个店___衣服。', '卖.'],
      ['一斤 của Trung Quốc bằng bao nhiêu gam?', '500 gam, tức nửa ki-lô.'],
      ['Đọc giá 8,50 tệ.', '八块五 (bā kuài wǔ).'],
      ['Hỏi "Tổng cộng bao nhiêu tiền?"', '一共多少钱？'],
      ['Sửa lỗi: 我一次去每星期。', '我每星期去一次。'],
      ['Dịch: Đắt quá!', '太贵了！'],
      ['Dịch: Món ăn ở nhà hàng này rất ngon.', '这家饭店的菜很好吃。']
    ],
    faq: [['Vì sao viết 元 mà lại đọc 块?', '元 và 角 dùng trên bảng giá, hoá đơn. Khi nói, người Trung Quốc đổi thành 块 và 毛.'],
      ['Mua 2 cân táo thì nói 二斤 hay 两斤?', 'Cả hai đều nghe được, nhưng 两斤 phổ biến hơn.']],
    more: `Luyện mua bán thêm ở ${TOPIC('8eacac6a-2a14-4eb5-aafe-9418205d6602', 'chủ đề mua hoa quả')}.`
  },
  {
    n: 13, id: '18b9ce5e-3263-4b9b-9c6a-6896fcb32970', page: '6a13b312-5c3b-40aa-b6d7-d45d71a72770',
    hz: '房子', vi: 'Các phòng trong nhà tiếng Trung', short: 'Ngôi nhà và các phòng', big: '房',
    desc: 'Easy Steps to Chinese 2 bài 13: tên các phòng trong nhà bằng tiếng Trung, tả nhà mấy tầng mấy phòng, dùng 间, 层, 楼上, 楼下, bài tập có đáp án.',
    lead: 'tên là 房子, nghĩa là ngôi nhà. Bé học tên các phòng và tả nhà mình: có mấy tầng, trên gác có gì, dưới nhà có gì, có vườn hay chỗ để xe không.',
    vocab: ['房子|fángzi|ngôi nhà', '房间|fángjiān|phòng', '客厅|kètīng|phòng khách', '餐厅|cāntīng|phòng ăn, nhà hàng', '厨房|chúfáng|nhà bếp', '卧室|wòshì|phòng ngủ', '书房|shūfáng|phòng đọc sách', '浴室|yùshì|phòng tắm', '洗手间|xǐshǒujiān|nhà vệ sinh', '楼上|lóushàng|trên gác', '楼下|lóuxià|dưới nhà', '层|céng|tầng', '间|jiān|gian (đếm phòng)', '花园|huāyuán|vườn hoa', '车库|chēkù|nhà để xe', '停|tíng|đỗ, dừng', '辆|liàng|chiếc (đếm xe)', '洋房|yángfáng|nhà kiểu Tây'],
    tip: 'Nhiều phòng ghép từ việc làm trong phòng đó: 书 (sách) + 房 là phòng đọc sách, 洗手 (rửa tay) + 间 là nhà vệ sinh, 车 (xe) + 库 (kho) là nhà để xe.',
    gram: [
      ['Nơi chốn + 有 + đồ vật', 'Nơi chốn đứng đầu câu, không cần 在.', ['楼下有客厅和厨房。|Lóuxià yǒu kètīng hé chúfáng.|Dưới nhà có phòng khách và bếp.']],
      ['Vật + 在 + nơi chốn', 'Khi nói một thứ cụ thể nằm ở đâu.', ['我的房间在楼上。|Wǒ de fángjiān zài lóushàng.|Phòng mình ở trên gác.']],
      ['Ba lượng từ mới', '层 đếm tầng, 间 đếm phòng, 辆 đếm xe.', ['三层|sān céng|3 tầng', '两间卧室|liǎng jiān wòshì|2 phòng ngủ', '一辆车|yí liàng chē|1 chiếc xe']]
    ],
    dia: ['Ly|你家的房子有几层？|Nǐ jiā de fángzi yǒu jǐ céng?|Nhà cậu có mấy tầng?', 'Đức|有四层。我的房间在三楼。|Yǒu sì céng. Wǒ de fángjiān zài sān lóu.|Có 4 tầng. Phòng tớ ở tầng 3.', 'Ly|一楼有什么？|Yī lóu yǒu shénme?|Tầng 1 có gì?', 'Đức|有客厅、厨房和洗手间。|Yǒu kètīng, chúfáng hé xǐshǒujiān.|Có phòng khách, bếp và nhà vệ sinh.'],
    ex: [
      ['Nấu ăn ở phòng nào?', '厨房.'],
      ['Ngủ ở phòng nào?', '卧室.'],
      ['Điền lượng từ: 两___车', '辆.'],
      ['Điền lượng từ: 三___卧室', '间.'],
      ['Điền 有 hoặc 在: 书房___楼上。', '在.'],
      ['Điền 有 hoặc 在: 楼上___书房。', '有.'],
      ['Dịch: Nhà mình có 3 tầng.', '我家的房子有三层。'],
      ['Dịch: Mẹ đang ở trong bếp.', '妈妈在厨房。']
    ],
    faq: [['层 và 楼 khác gì nhau?', 'Đếm nhà có mấy tầng thì dùng 层: 三层. Nói ở tầng số mấy thì dùng 楼: 三楼 là tầng 3.'],
      ['Tầng 1 ở Trung Quốc có giống Việt Nam không?', '一楼 là tầng trệt, sát mặt đất, giống cách gọi "tầng 1" ở miền Bắc Việt Nam.']]
  },
  {
    n: 14, page: 'f2ac9dcb-fac0-4fcd-b19d-32a96ceb67d2',
    hz: '家具', vi: 'Đồ dùng trong nhà tiếng Trung', short: 'Đồ đạc trong nhà', big: '桌',
    desc: 'Easy Steps to Chinese 2 bài 14: tên đồ đạc trong nhà bằng tiếng Trung, phân biệt lượng từ 张, 把, 个, hỏi trong phòng có gì, có bài tập và đáp án.',
    lead: 'tên là 家具, nghĩa là đồ đạc trong nhà. Bé tả được trong phòng khách, bếp, phòng ngủ có những gì, và dùng đúng lượng từ cho bàn, ghế, giường.',
    vocab: ['沙发|shāfā|ghế sô pha', '茶几|chájī|bàn trà', '电视柜|diànshìguì|kệ tivi', '空调|kōngtiáo|điều hoà', '冰箱|bīngxiāng|tủ lạnh', '洗衣机|xǐyījī|máy giặt', '烤箱|kǎoxiāng|lò nướng', '电炉|diànlú|bếp điện', '床|chuáng|giường', '书桌|shūzhuō|bàn học', '椅子|yǐzi|ghế', '衣柜|yīguì|tủ quần áo', '书架|shūjià|giá sách', '里面|lǐmiàn|bên trong', '张|zhāng|cái (vật có mặt phẳng)', '把|bǎ|cái (vật có chỗ cầm)'],
    tip: '柜 là tủ, 箱 là thùng, 机 là máy. 衣柜 là tủ áo, 冰箱 là "thùng đá" tức tủ lạnh, 洗衣机 là máy giặt áo.',
    gram: [
      ['张, 把 hay 个?', '张 cho vật có mặt phẳng rộng như bàn, giường, sô pha. 把 cho vật có chỗ nắm như ghế, ô. Không nhớ thì dùng 个, người nghe vẫn hiểu.', ['一张床|yì zhāng chuáng|1 cái giường', '四把椅子|sì bǎ yǐzi|4 cái ghế']],
      ['Trong phòng có gì: ...里有...', '里 đứng sau tên phòng.', ['厨房里有冰箱。|Chúfáng lǐ yǒu bīngxiāng.|Trong bếp có tủ lạnh.']],
      ['有没有: có hay không', 'Thay cho câu hỏi với 吗. Đã dùng 有没有 thì bỏ 吗.', ['你的房间里有没有空调？|Nǐ de fángjiān lǐ yǒu méiyǒu kōngtiáo?|Trong phòng bạn có điều hoà không?']],
      ['不算: không tính là', 'Cách nói nhẹ nhàng hơn 不.', ['我的房间不算大。|Wǒ de fángjiān bú suàn dà.|Phòng mình không gọi là to.']]
    ],
    dia: ['Cô|你的房间里有什么？|Nǐ de fángjiān lǐ yǒu shénme?|Trong phòng em có gì?', 'Bé|有一张床、一张书桌和一把椅子。|Yǒu yì zhāng chuáng, yì zhāng shūzhuō hé yì bǎ yǐzi.|Có 1 cái giường, 1 bàn học và 1 cái ghế ạ.', 'Cô|有没有书架？|Yǒu méiyǒu shūjià?|Có giá sách không?', 'Bé|有，书架上有很多书。|Yǒu, shūjià shàng yǒu hěn duō shū.|Có ạ, trên giá có rất nhiều sách.'],
    ex: [
      ['Điền lượng từ: 一___书桌', '张.'],
      ['Điền lượng từ: 两___椅子', '把.'],
      ['Để thức ăn cho lạnh vào đâu?', '冰箱.'],
      ['衣柜 dùng để đựng gì?', 'Quần áo (衣服).'],
      ['Sửa lỗi: 你家有没有烤箱吗？', '你家有没有烤箱？ Bỏ 吗.'],
      ['Sắp xếp: 里 / 沙发 / 客厅 / 有', '客厅里有沙发。'],
      ['Dịch: Trong phòng mình có 1 cái giường.', '我的房间里有一张床。'],
      ['Dịch: Phòng khách nhà mình không to cũng không nhỏ.', '我家的客厅不大也不小。']
    ],
    faq: [['桌子 và 书桌 khác gì nhau?', '桌子 là cái bàn nói chung. 书桌 là bàn học, bàn làm việc.'],
      ['空调 và 冷气机 có phải một thứ không?', 'Phải. Trung Quốc đại lục nói 空调, Hồng Kông và Đài Loan hay nói 冷气.']],
    more: `Xem thêm tên đồ vật có hình ở ${TOPIC('aee162fe-8486-4b15-9333-824e4ee34fdf', 'chủ đề các đồ vật trong gia đình')}.`
  },
  {
    n: 15, page: '34992688-1e61-46b2-9dde-8b6aa7cbbd78',
    hz: '社区', vi: 'Địa điểm quanh nhà bằng tiếng Trung', short: 'Khu phố và cách đi lại', big: '路',
    desc: 'Easy Steps to Chinese 2 bài 15: tả khu phố quanh nhà bằng tiếng Trung, xa hay gần với 离, chỉ cách đi với 先...然后..., có bài tập kèm đáp án.',
    lead: 'tên là 社区, nghĩa là khu dân cư quanh nhà. Bài cuối của quyển 2 dạy nói gần nhà có cửa hàng gì, cách nhà bao xa, đi đến đó bằng gì và mất bao lâu.',
    vocab: ['附近|fùjìn|gần đây, lân cận', '超市|chāoshì|siêu thị', '文具店|wénjùdiàn|cửa hàng văn phòng phẩm', '家具店|jiājùdiàn|cửa hàng nội thất', '花店|huādiàn|tiệm hoa', '电影院|diànyǐngyuàn|rạp chiếu phim', '火车站|huǒchēzhàn|ga tàu hoả', '机场|jīchǎng|sân bay', '马路|mǎlù|đường lớn', '对面|duìmiàn|đối diện', '离|lí|cách', '远|yuǎn|xa', '近|jìn|gần', '挺|tǐng|khá', '船|chuán|thuyền, tàu thuỷ', '先……然后……|xiān … ránhòu …|trước tiên ... sau đó ...', '大约|dàyuē|khoảng', '时间|shíjiān|thời gian'],
    tip: 'Chữ 店 là cửa hàng. Bán gì thì đặt thứ đó lên trước: 花店 bán hoa, 书店 (shūdiàn) bán sách, 文具店 bán bút vở.',
    gram: [
      ['A 离 B 远 / 近', '离 không dịch từng chữ được, cứ nhớ khuôn: nơi này + 离 + nơi kia + xa hay gần.', ['学校离我家很近。|Xuéxiào lí wǒ jiā hěn jìn.|Trường cách nhà mình rất gần.']],
      ['先...然后...', 'Kể các bước theo thứ tự.', ['我先坐地铁，然后走路。|Wǒ xiān zuò dìtiě, ránhòu zǒulù.|Mình đi tàu điện ngầm trước, sau đó đi bộ.']],
      ['就: nhanh, sớm, gần', '就 cho thấy người nói thấy thế là ít, là nhanh.', ['走路三分钟就到了。|Zǒulù sān fēnzhōng jiù dào le.|Đi bộ 3 phút là tới.']],
      ['挺 + tính từ + 的: khá', 'Cách nói thân mật, thường có 的 ở cuối.', ['超市挺大的。|Chāoshì tǐng dà de.|Siêu thị khá to.']]
    ],
    dia: ['Khách|请问，附近有超市吗？|Qǐngwèn, fùjìn yǒu chāoshì ma?|Cho hỏi gần đây có siêu thị không?', 'Bé|有，就在花店对面。|Yǒu, jiù zài huādiàn duìmiàn.|Có ạ, ngay đối diện tiệm hoa.', 'Khách|离这儿远吗？|Lí zhèr yuǎn ma?|Cách đây có xa không?', 'Bé|不远，走路五分钟就到了。|Bù yuǎn, zǒulù wǔ fēnzhōng jiù dào le.|Không xa ạ, đi bộ 5 phút là tới.'],
    ex: [
      ['Từ trái nghĩa với 远 là gì?', '近.'],
      ['Điền từ: 我家___学校很近。', '离.'],
      ['Mua bút ở đâu?', '文具店.'],
      ['Điền từ: 我先做作业，___看电视。', '然后.'],
      ['Sửa lỗi: 我家很远离机场。', '我家离机场很远。'],
      ['Sắp xếp: 电影院 / 附近 / 有 / 我家', '我家附近有电影院。'],
      ['Dịch: Ga tàu ở đối diện đường.', '火车站在马路对面。'],
      ['Dịch: Đi xe buýt khoảng 20 phút.', '坐公共汽车大约二十分钟。']
    ],
    faq: [['附近 đứng ở đâu trong câu?', 'Đứng sau nơi làm mốc: 我家附近 là gần nhà mình. Đứng một mình đầu câu thì hiểu là "gần đây".'],
      ['大约, 大概 và 左右 khác gì nhau?', 'Đều là "khoảng". 大约, 大概 đứng trước con số, 左右 đứng sau: 大约二十分钟, 二十分钟左右.']],
    more: `Tập chỉ đường bằng tiếng Trung ở ${TOPIC('a4d2b308-8a92-4fde-ab02-8420835f8486', 'chủ đề hỏi đường')}.`
  }
];

// Bài đứng đầu mỗi Unit giữ id của mục Unit cũ (link cũ vẫn mở được), các bài còn lại dùng id mới cố định.
lessons.forEach((l) => { l.id = l.id || `e5000000-0000-4000-8000-0000000002${String(l.n).padStart(2, '0')}`; });

module.exports = {
  name: 'Easy Steps to Chinese 2', short: 'Easy Steps 2', series: 'Học Easy Steps 2 theo từng bài',
  courseId: '849834c5-f929-4999-b4ff-56ce00bc9be4', course: '/courses/849834c5-f929-4999-b4ff-56ce00bc9be4',
  slug: (n) => `easy-steps-2-bai-${n}`,
  end: 'Hết quyển 2 rồi, bé làm phần <a href="/lessons/6fcc3f75-b526-45dc-b819-325149f0c484">Ôn tập Unit 1</a> và các bài kiểm tra từng Unit trong khoá để xem còn quên chỗ nào.',
  lessons
};
