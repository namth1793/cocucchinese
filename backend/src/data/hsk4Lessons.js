/**
 * HSK 4 bài 11 đến 20: tên bài theo giáo trình 3.0 (新HSK教程4下), mô tả bài học và bài viết của từng bài.
 * `from` / `pageFrom` là tên cũ đang có trên web (tên theo sách 2.0 hoặc tên file), chỉ đổi khi còn đúng tên đó.
 * `old` là bài cùng số trong khoá HSK 4 2.0, `oldName` là tên bài đó trong sách cũ.
 */
const lessons = [
  {
    n: 11, id: 'c78d6d17-12df-477a-9eb1-9fffbb5ee1a1', page: '73e14d72-e9d0-4e7a-aedd-8fd41f84b529',
    from: 'HSK4 Bài 11 · 读书好，读好书，好读书', pageFrom: 'HSK4 Bài 11 · 读书好，读好书，好读书',
    old: '5b8317a9-e898-4fec-9b41-60ff6263f69c', oldName: '读书好，读好书，好读书',
    hz: '活到老学到老', vi: 'Sống đến già, học đến già', short: 'Học cả đời', big: '学',
    desc: 'HSK 4 bài 11 活到老学到老 (Sống đến già, học đến già): nói về tự học, học trực tuyến và việc học cả đời, có từ vựng, ngữ pháp, bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 活到老学到老, nghĩa là "Sống đến già, học đến già". Cả bài xoay quanh chuyện học: người già đi học máy tính, lớp học trực tuyến, và học để làm gì ngoài điểm số.',
    vocab: ['老年|lǎonián|tuổi già', '即使|jíshǐ|cho dù', '继续|jìxù|tiếp tục', '网友|wǎngyǒu|bạn trên mạng', '散步|sànbù|đi dạo', '线上|xiànshàng|trực tuyến', '线下|xiànxià|trực tiếp', '点名|diǎnmíng|điểm danh', '资料|zīliào|tài liệu', '自学|zìxué|tự học', '获取|huòqǔ|thu được, lấy được', '礼貌|lǐmào|lễ phép, lịch sự', '家长|jiāzhǎng|phụ huynh', '分数|fēnshù|điểm số', '做法|zuòfǎ|cách làm', '一生|yìshēng|cả đời', '仍|réng|vẫn'],
    tip: '线 là "đường dây". Ở "trên dây mạng" là 线上 (trực tuyến), "dưới dây mạng" là 线下 (gặp trực tiếp). Nhớ một cặp thì không bao giờ lẫn.',
    gram: [
      ['即使……也……: cho dù... cũng...', 'Vế đầu nêu tình huống khó, vế sau vẫn không đổi. Chữ 也 là bắt buộc, người Việt hay quên vì tiếng Việt có thể bỏ "cũng".', ['即使很忙，我也每天学半个小时汉语。|Jíshǐ hěn máng, wǒ yě měi tiān xué bàn ge xiǎoshí Hànyǔ.|Cho dù rất bận, ngày nào tôi cũng học tiếng Trung nửa tiếng.']],
      ['不是……而是……: không phải... mà là...', 'Dùng khi muốn sửa lại một suy nghĩ sai rồi nêu ý đúng.', ['我学汉语不是为了考试，而是因为喜欢。|Wǒ xué Hànyǔ bú shì wèile kǎoshì, ér shì yīnwèi xǐhuan.|Tôi học tiếng Trung không phải để thi mà vì thích.']],
      ['有的……有的……还有的……: người thì... người thì...', 'Dùng để tả một nhóm đông mỗi người một việc. Rất hợp cho phần nhìn tranh nói hoặc viết.', ['公园里，有的散步，有的唱歌，还有的跳舞。|Gōngyuán li, yǒude sànbù, yǒude chànggē, hái yǒude tiàowǔ.|Trong công viên, người thì đi dạo, người thì hát, có người còn nhảy múa.']],
      ['仍 và 仍然: vẫn', 'Hai từ cùng nghĩa. 仍 gọn và trang trọng hơn, hay gặp trong bài đọc. Nói chuyện hằng ngày thì dùng 还是.', ['他七十岁了，仍坚持学习。|Tā qīshí suì le, réng jiānchí xuéxí.|Ông ấy bảy mươi tuổi rồi vẫn kiên trì học.']]
    ],
    dia: ['Lan|奶奶，您在看什么视频？|Nǎinai, nín zài kàn shénme shìpín?|Bà ơi, bà đang xem video gì thế?', 'Bà|我在自学英语呢。|Wǒ zài zìxué Yīngyǔ ne.|Bà đang tự học tiếng Anh.', 'Lan|真棒！您不觉得难吗？|Zhēn bàng! Nín bù juéde nán ma?|Giỏi quá! Bà không thấy khó ạ?', 'Bà|难是难，可是即使学得慢，我也想继续学。|Nán shì nán, kěshì jíshǐ xué de màn, wǒ yě xiǎng jìxù xué.|Khó thì khó, nhưng cho dù học chậm bà vẫn muốn học tiếp.', 'Lan|真是活到老，学到老啊！|Zhēn shì huó dào lǎo, xué dào lǎo a!|Đúng là sống đến già, học đến già!'],
    ex: [
      ['Điền từ: 即使下雨，他___去跑步。', '也. Có 即使 thì vế sau phải có 也.'],
      ['Chọn từ đúng: 我不去教室，我在家上（线上 / 线下）课。', '线上: học ở nhà qua mạng.'],
      ['Điền từ: 他不是老师，___是医生。', '而.'],
      ['Sửa lỗi: 即使很累，我继续工作。', '即使很累，我也继续工作。 Câu gốc thiếu 也.'],
      ['Sắp xếp: 学习 / 的 / 是 / 一生 / 事情', '学习是一生的事情。 Học là việc của cả đời.'],
      ['Tìm từ trái nghĩa với 停止 (tíngzhǐ, dừng lại) trong bảng từ.', '继续 (jìxù).'],
      ['Dịch: Tôi tìm tài liệu học tập trên mạng.', '我在网上找学习资料。'],
      ['Dịch: Đứa trẻ này rất lễ phép.', '这个孩子很有礼貌。 Nói 有礼貌, không nói 是礼貌.']
    ],
    faq: [['活到老，学到老 dùng khi nào?', 'Dùng để khen người lớn tuổi vẫn học, hoặc tự nhắc mình đừng ngừng học. Câu này đưa vào cuối bài viết về chủ đề học tập rất hợp.']]
  },
  {
    n: 12, id: '4ab8d534-1773-4bd0-9e66-82742c510e9e', page: '9b7d4cf5-31e7-48e4-92c9-229b0b627217',
    from: 'HSK4 · Bài 12 · 用心发现世界 · HSK360', pageFrom: 'HSK4 · Bài 12 · 用心发现世界 · HSK360',
    old: 'ee1ebdb7-8c2e-4375-b123-73d1129ce589', oldName: '用心发现世界',
    hz: '幸福的家庭', vi: 'Gia đình hạnh phúc', short: 'Gia đình hạnh phúc', big: '家',
    desc: 'HSK 4 bài 12 幸福的家庭 (Gia đình hạnh phúc): nói về bố mẹ, quê nhà, xin lỗi người thân, dùng 无论……都……, có từ vựng, bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 幸福的家庭, nghĩa là "Gia đình hạnh phúc". Bạn học cách kể chuyện nhà: mua áo tặng mẹ, con cháu nổi cáu rồi xin lỗi, và nỗi nhớ quê của người đi làm xa.',
    vocab: ['父亲|fùqīn|cha', '父子|fùzǐ|cha con', '母子|mǔzǐ|mẹ con', '老家|lǎojiā|quê nhà', '待|dāi|ở lại', '无论|wúlùn|bất kể', '卫生|wèishēng|vệ sinh', '年底|niándǐ|cuối năm', '全|quán|toàn bộ', '值|zhí|đáng giá', '强|qiáng|tốt hơn, mạnh', '烦|fán|bực, phiền', '听力|tīnglì|khả năng nghe', '将|jiāng|đem (văn viết của 把)', '自|zì|từ (mốc bắt đầu)', '闻|wén|ngửi', '鲜|xiān|tươi ngon', '暖|nuǎn|ấm'],
    tip: '闻 có chữ 耳 (tai) nằm trong 门 (cửa), nhưng nghĩa thường dùng hôm nay lại là "ngửi". Còn "nghe" là 听. Đây là chỗ đề đọc hay gài.',
    gram: [
      ['无论……都……: bất kể... đều...', 'Sau 无论 phải là một câu hỏi hoặc từ để hỏi (多, 什么, 谁, A 还是 B), không phải câu kể.', ['无论多忙，我都给妈妈打电话。|Wúlùn duō máng, wǒ dōu gěi māma dǎ diànhuà.|Dù bận thế nào tôi cũng gọi điện cho mẹ.']],
      ['比什么都 + tính từ: hơn tất cả', 'Mẫu nhấn mạnh rất tự nhiên trong văn nói.', ['家人健康比什么都重要。|Jiārén jiànkāng bǐ shénme dōu zhòngyào.|Người nhà khoẻ mạnh quan trọng hơn tất cả.']],
      ['将: bản trang trọng của 把', 'Vị trí giống hệt 把. Gặp trong bài đọc thì cứ thay bằng 把 trong đầu là hiểu.', ['请将手机放在桌子上。|Qǐng jiāng shǒujī fàng zài zhuōzi shang.|Xin đặt điện thoại lên bàn.']],
      ['自……后: từ sau khi...', '自 trang trọng hơn 从. Hay đứng đầu câu kể về một thay đổi trong đời.', ['自毕业后，他一直在河内工作。|Zì bìyè hòu, tā yìzhí zài Hénèi gōngzuò.|Từ sau khi tốt nghiệp, anh ấy luôn làm việc ở Hà Nội.']]
    ],
    dia: ['Minh|姐，这个周末你回老家吗？|Jiě, zhège zhōumò nǐ huí lǎojiā ma?|Chị ơi, cuối tuần này chị về quê không?', 'Chị|回。无论多忙，我都要回去看看爸妈。|Huí. Wúlùn duō máng, wǒ dōu yào huíqu kànkan bà mā.|Có. Dù bận thế nào chị cũng phải về thăm bố mẹ.', 'Minh|昨天我对妈妈发脾气了，心里很难受。|Zuótiān wǒ duì māma fā píqi le, xīnli hěn nánshòu.|Hôm qua em nổi cáu với mẹ, trong lòng khó chịu lắm.', 'Chị|那就向她道歉。家人开心比什么都强。|Nà jiù xiàng tā dàoqiàn. Jiārén kāixīn bǐ shénme dōu qiáng.|Thế thì xin lỗi mẹ đi. Cả nhà vui là hơn tất cả.'],
    ex: [
      ['Điền từ: 无论天气怎么样，他___去跑步。', '都.'],
      ['Sửa lỗi: 无论很忙，我都回家。', '无论多忙，我都回家。 Sau 无论 dùng 多, không dùng 很.'],
      ['Đổi 把 thành từ trang trọng: 请把门关上。', '请将门关上。'],
      ['Chọn từ đúng: 你（闻 / 听）一下，鸡汤真香。', '闻: ngửi mùi thơm.'],
      ['Sắp xếp: 道歉 / 奶奶 / 他 / 向 / 了', '他向奶奶道歉了。 Xin lỗi ai là 向 + người + 道歉.'],
      ['Sửa lỗi: 我道歉你。', '我向你道歉。 道歉 không đi thẳng với người.'],
      ['Dịch: Chiếc áo len này rất đáng tiền.', '这件毛衣很值。'],
      ['Dịch: Sức khoẻ quan trọng hơn tất cả.', '健康比什么都重要。']
    ],
    faq: [['父亲 và 爸爸 khác gì nhau?', '爸爸 dùng để gọi và nói chuyện. 父亲 dùng khi viết hoặc nói trang trọng về cha, không dùng để gọi trực tiếp. 母亲 và 妈妈 cũng vậy.'],
      ['待 đọc là dāi hay dài?', 'Nghĩa "ở lại" thì đọc dāi. Trong 等待 (chờ đợi) và 对待 (đối xử) thì đọc dài.']]
  },
  {
    n: 13, id: '83541e8c-cc28-4154-820b-2446b9dff217', page: '6f348fdf-1271-44d6-9218-e3e36f966da6',
    from: 'HSK4 · Bài 13 · 喝着茶看京剧 · HSK360', pageFrom: 'HSK4 · Bài 13 · 喝着茶看京剧 · HSK360',
    old: '351b38c0-f86d-454b-88b0-720bf9f94b24', oldName: '喝着茶看京剧',
    hz: '美好的日子', vi: 'Những ngày tươi đẹp', short: 'Những ngày tươi đẹp', big: '节',
    desc: 'HSK 4 bài 13 美好的日子 (Những ngày tươi đẹp): Trung thu, Tết và chuyện đoàn viên bằng tiếng Trung, dùng 作为, 一年比一年, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 美好的日子, nghĩa là "Những ngày tươi đẹp". Đây là bài về lễ tết: Trung thu, bữa cơm tất niên, đi chơi ngày nghỉ. Người Việt học bài này có lợi vì phong tục khá gần.',
    vocab: ['节假日|jiéjiàrì|ngày lễ, ngày nghỉ', '团圆|tuányuán|đoàn viên', '月饼|yuèbing|bánh trung thu', '除夕|Chúxī|đêm giao thừa', '年夜饭|niányèfàn|cơm tất niên', '传统|chuántǒng|truyền thống', '意义|yìyì|ý nghĩa', '到来|dàolái|đến, tới', '童年|tóngnián|tuổi thơ', '记忆|jìyì|ký ức', '兄弟|xiōngdì|anh em trai', '美食|měishí|món ngon', '香|xiāng|thơm', '巧|qiǎo|trùng hợp, khéo', '喊|hǎn|hét, gọi to', '树林|shùlín|rừng cây', '出现|chūxiàn|xuất hiện', '作为|zuòwéi|với tư cách là, là'],
    tip: '年夜饭 ghép thẳng ra nghĩa: 年 (năm) + 夜 (đêm) + 饭 (cơm), tức là bữa cơm đêm cuối năm. Tiếng Việt gọi là cơm tất niên.',
    vocabNote: 'Tên các ngày lễ nên học kèm: 春节 (Chūnjié) Tết Nguyên đán, 元宵节 (Yuánxiāojié) Rằm tháng Giêng, 端午节 (Duānwǔjié) Tết Đoan Ngọ, 中秋节 (Zhōngqiūjié) Trung thu.',
    gram: [
      ['一年比一年: mỗi năm một... hơn', 'Tính từ đứng ngay sau, không thêm 很. Thay 年 bằng 天 hoặc 次 đều được.', ['生活一年比一年好。|Shēnghuó yì nián bǐ yì nián hǎo.|Cuộc sống mỗi năm một tốt hơn.']],
      ['作为 + vai trò, ...', 'Đứng đầu câu, nêu tư cách của người hoặc vị trí của sự vật. Chủ ngữ đứng sau dấu phẩy.', ['作为最重要的传统节日，春节很热闹。|Zuòwéi zuì zhòngyào de chuántǒng jiérì, Chūnjié hěn rènao.|Là ngày lễ truyền thống quan trọng nhất, Tết rất náo nhiệt.']],
      ['千万别……: tuyệt đối đừng...', '千万 chỉ dùng để dặn dò người khác, không dùng để kể.', ['人很多，千万别跑丢了。|Rén hěn duō, qiānwàn bié pǎodiū le.|Đông người lắm, tuyệt đối đừng chạy lạc nhé.']],
      ['由于: bởi vì', 'Trang trọng hơn 因为. Nói chuyện với bạn thì dùng 因为 cho tự nhiên.', ['由于工作忙，他今年不能回家过节。|Yóuyú gōngzuò máng, tā jīnnián bù néng huí jiā guòjié.|Vì công việc bận, năm nay anh ấy không về nhà ăn Tết được.']]
    ],
    dia: ['Hoa|中秋节你回家吗？|Zhōngqiūjié nǐ huí jiā ma?|Trung thu bạn về nhà không?', 'Nam|由于工作忙，我回不去。|Yóuyú gōngzuò máng, wǒ huí bu qù.|Công việc bận nên mình không về được.', 'Hoa|那你爸妈怎么办？|Nà nǐ bà mā zěnme bàn?|Thế bố mẹ bạn thì sao?', 'Nam|他们坐火车来看我，还带月饼来！|Tāmen zuò huǒchē lái kàn wǒ, hái dài yuèbing lái!|Bố mẹ đi tàu lên thăm mình, còn mang cả bánh trung thu!', 'Hoa|真好！在哪儿不重要，团圆最重要。|Zhēn hǎo! Zài nǎr bú zhòngyào, tuányuán zuì zhòngyào.|Thích thế! Ở đâu không quan trọng, sum họp mới quan trọng.'],
    ex: [
      ['Điền từ: 天气一天___一天热。', '比.'],
      ['Sửa lỗi: 街上一年比一年很热闹。', '街上一年比一年热闹。 Bỏ 很.'],
      ['Điền từ: ___老师，我很高兴看到你们的进步。', '作为: với tư cách là giáo viên.'],
      ['Chọn từ đúng: 路上（千万 / 十分）别玩儿手机。', '千万: lời dặn, đi với 别.'],
      ['Ghép nghĩa: 除夕, 月饼, 童年 với "tuổi thơ", "đêm giao thừa", "bánh trung thu".', '除夕 là đêm giao thừa, 月饼 là bánh trung thu, 童年 là tuổi thơ.'],
      ['Sắp xếp: 吃 / 一家人 / 年夜饭 / 一起', '一家人一起吃年夜饭。'],
      ['Dịch: Trà này thơm thật.', '这茶真香。'],
      ['Dịch: Tết có ý nghĩa đặc biệt đối với người Việt Nam.', '春节对越南人来说有着特别的意义。']
    ],
    faq: [['反向团圆 là gì?', 'Nghĩa là "đoàn viên ngược chiều": con không về quê được thì bố mẹ đi lên thành phố thăm con. Từ này khá mới, gặp trong bài đọc của chủ đề lễ tết.'],
      ['真巧 nói lúc nào?', 'Khi gặp chuyện trùng hợp, giống "Trùng hợp ghê!" trong tiếng Việt. Ví dụ gặp bạn cũ trên phố: 真巧！']]
  },
  {
    n: 14, id: '0db381b3-3000-4abb-abf8-0e69672a2aa5', page: 'efadc7be-5373-4713-a08d-e2948ae9360f',
    from: 'HSK4 · Bài 14 · 保护地球母亲 · HSK360', pageFrom: 'HSK4 · Bài 14 · 保护地球母亲 · HSK360',
    old: '23349647-47a1-4b54-8bf0-faddc1f79f50', oldName: '保护地球母亲',
    hz: '合适才买', vi: 'Phù hợp mới mua', short: 'Phù hợp mới mua', big: '买',
    desc: 'HSK 4 bài 14 合适才买 (Phù hợp mới mua): mua sắm, hỏi giá, đọc biển giảm giá 五折, 满减 bằng tiếng Trung, có từ vựng, bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 合适才买, nghĩa là "Phù hợp mới mua". Bạn học cách mua hàng có suy nghĩ: hỏi loại, hỏi giá, so chất lượng, và hiểu các kiểu khuyến mãi ở Trung Quốc.',
    vocab: ['茶叶|cháyè|trà khô', '分为|fēnwéi|chia thành', '种类|zhǒnglèi|chủng loại', '满|mǎn|đủ mức, đầy', '装|zhuāng|đựng, đóng gói', '各位|gèwèi|các vị', '假日|jiàrì|ngày nghỉ', '低价|dījià|giá rẻ', '促销|cùxiāo|khuyến mãi', '降价|jiàngjià|giảm giá', '减|jiǎn|giảm, trừ', '牌子|páizi|nhãn hiệu', '样式|yàngshì|kiểu dáng', '商品|shāngpǐn|hàng hoá', '缺|quē|thiếu', '不光|bùguāng|không chỉ', '加上|jiāshàng|cộng thêm', '使得|shǐde|khiến cho', '外套|wàitào|áo khoác'],
    tip: 'Giảm giá kiểu Trung Quốc tính phần còn phải trả: 八折 là trả 80%, tức giảm 20%. 五折 là nửa giá. 二折 nghe ít nhưng là giảm tới 80%.',
    extra: ['Đọc biển khuyến mãi trong 1 phút', 'table', ['Biển ghi', 'Pinyin', 'Hiểu là'], [['七折', 'qī zhé', 'trả 70%, giảm 30%'], ['买一送一', 'mǎi yī sòng yī', 'mua 1 tặng 1'], ['满二百减三十', 'mǎn èrbǎi jiǎn sānshí', 'đủ 200 tệ thì bớt 30 tệ'], ['全场五折', 'quánchǎng wǔ zhé', 'toàn cửa hàng nửa giá']]],
    gram: [
      ['才: chỉ khi... mới...', 'Tên bài dùng chính mẫu này: điều kiện đứng trước 才, việc làm đứng sau. Câu có 才 mang nghĩa này thì cuối câu không thêm 了.', ['看清楚了才买。|Kàn qīngchu le cái mǎi.|Xem kỹ rồi mới mua.']],
      ['既……也……: vừa... vừa...', 'Hai vế cùng loại: cùng là động từ hoặc cùng là tính từ.', ['这家店既卖衣服，也卖鞋。|Zhè jiā diàn jì mài yīfu, yě mài xié.|Cửa hàng này vừa bán quần áo vừa bán giày.']],
      ['不光……还……: không chỉ... còn...', 'Cùng nghĩa với 不但……还……, nghe đời thường hơn.', ['买东西不光要看价格，还要看质量。|Mǎi dōngxi bùguāng yào kàn jiàgé, hái yào kàn zhìliàng.|Mua đồ không chỉ xem giá mà còn phải xem chất lượng.']],
      ['究竟: rốt cuộc', 'Chỉ dùng trong câu hỏi có từ để hỏi, hoặc A 还是 B. Không đi với 吗.', ['究竟哪个更便宜？|Jiūjìng nǎge gèng piányi?|Rốt cuộc cái nào rẻ hơn?']]
    ],
    dia: ['Khách|这件外套多少钱？|Zhè jiàn wàitào duōshao qián?|Áo khoác này bao nhiêu tiền?', 'Nhân viên|四百块。今天打八折，三百二。|Sìbǎi kuài. Jīntiān dǎ bā zhé, sānbǎi èr.|400 tệ. Hôm nay giảm 20%, còn 320.', 'Khách|样式不错，可是有点儿大。有小一点儿的吗？|Yàngshì búcuò, kěshì yǒudiǎnr dà. Yǒu xiǎo yìdiǎnr de ma?|Kiểu đẹp nhưng hơi rộng. Có cái nhỏ hơn không?', 'Nhân viên|抱歉，小号暂时缺货。|Bàoqiàn, xiǎohào zànshí quē huò.|Xin lỗi, cỡ nhỏ tạm hết hàng.', 'Khách|那我不买了，合适才买。|Nà wǒ bù mǎi le, héshì cái mǎi.|Vậy tôi không mua nữa, vừa mới mua.'],
    ex: [
      ['Áo giá 200 tệ, 打七折 thì trả bao nhiêu?', '140 tệ. 七折 là trả 70%.'],
      ['Biển ghi 满一百减二十, bạn mua 90 tệ. Có được bớt không?', 'Không. Phải đủ 100 tệ (满一百) mới bớt 20.'],
      ['Điền từ: 他不光会说汉语，___会说英语。', '还.'],
      ['Sửa lỗi: 你究竟买吗？', '你究竟买不买？ 究竟 không đi với 吗.'],
      ['Chọn từ đúng: 这个（牌子 / 种类）的手机很有名。', '牌子: nhãn hiệu.'],
      ['Sắp xếp: 仔细 / 她 / 才 / 买 / 比较后', '她仔细比较后才买。'],
      ['Dịch: Xin lỗi, tạm thời không có.', '抱歉，暂时没有。'],
      ['Dịch: Cửa hàng này vừa rẻ vừa đẹp.', '这家店既便宜也漂亮。 Cũng nói được 又便宜又漂亮.']
    ],
    faq: [['两 trong bài mua trà nghĩa là gì?', 'Ở đây 两 là đơn vị cân, bằng 50 gam. 一斤 (500 gam) có 10 两. Vì vậy "hai lạng" kiểu Trung Quốc 二两 chỉ là 100 gam, bằng một lạng của Việt Nam.'],
      ['盲盒 là gì?', 'Là hộp đồ chơi kín, mở ra mới biết bên trong có gì. Tiếng Việt hay gọi là "hộp mù" hoặc blind box.']]
  },
  {
    n: 15, id: 'ea8aefc9-8880-49ad-b168-015332f850e5', page: 'b2cf5398-b04e-4872-88e7-4d325abee3f9',
    from: 'HSK4 · Bài 15 · 教育孩子的艺术 · HSK360', pageFrom: 'HSK4 · Bài 15 · 教育孩子的艺术 · HSK360',
    old: '38ebcf54-77c6-4fb5-b4c5-cc7f70e6cf0d', oldName: '教育孩子的艺术',
    hz: '我去应聘了', vi: 'Tôi đi xin việc', short: 'Tôi đi xin việc', big: '聘',
    desc: 'HSK 4 bài 15 我去应聘了 (Tôi đi xin việc): nộp hồ sơ, thi viết, phỏng vấn và thực tập bằng tiếng Trung, dùng 由, 不如, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 我去应聘了, nghĩa là "Tôi đi xin việc". Bài đi theo đúng các bước xin việc: đăng ký trên mạng, thi viết, phỏng vấn, chờ tin và chuẩn bị ngày đầu đi làm.',
    vocab: ['实习|shíxí|thực tập', '应聘|yìngpìn|ứng tuyển', '招聘|zhāopìn|tuyển dụng', '单位|dānwèi|cơ quan, nơi làm việc', '毕业生|bìyèshēng|sinh viên tốt nghiệp', '填写|tiánxiě|điền (mẫu đơn)', '笔试|bǐshì|thi viết', '面试|miànshì|phỏng vấn', '负责人|fùzérén|người phụ trách', '部门|bùmén|phòng ban', '由|yóu|do (ai làm)', '不论|búlùn|bất kể', '能够|nénggòu|có thể', '运用|yùnyòng|vận dụng', '工厂|gōngchǎng|nhà máy', '细节|xìjié|chi tiết', '例如|lìrú|ví dụ như', '不如|bùrú|không bằng'],
    tip: '应聘 và 招聘 ngược chiều nhau. Người đi xin việc thì 应聘 (应 là đáp lại), công ty tuyển người thì 招聘 (招 là vẫy, mời gọi).',
    extra: ['Các bước xin việc bằng tiếng Trung', 'ol', ['网上报名 (wǎngshàng bàomíng): đăng ký trên mạng', '填写个人信息 (tiánxiě gèrén xìnxī): điền thông tin cá nhân', '参加笔试 (cānjiā bǐshì): dự thi viết', '参加面试 (cānjiā miànshì): dự phỏng vấn', '等消息 (děng xiāoxi): chờ tin', '去公司实习 (qù gōngsī shíxí): đến công ty thực tập']],
    gram: [
      ['由 + người + 来 + động từ: do ai làm', 'Nhấn mạnh người chịu trách nhiệm. Khác 被: 由 chỉ nói ai làm, không có ý bị tác động.', ['面试由王经理负责。|Miànshì yóu Wáng jīnglǐ fùzé.|Phỏng vấn do giám đốc Vương phụ trách.']],
      ['不论……都……: bất kể... đều...', 'Giống 无论……都…… ở bài 12, sau nó cũng phải là từ để hỏi.', ['不论结果怎么样，我都不后悔。|Búlùn jiéguǒ zěnmeyàng, wǒ dōu bú hòuhuǐ.|Kết quả thế nào tôi cũng không hối hận.']],
      ['A 不如 B: A không bằng B', 'Bên tốt hơn đứng sau 不如. Người Việt hay nói ngược khi vội.', ['看十遍不如做一遍。|Kàn shí biàn bùrú zuò yí biàn.|Xem mười lần không bằng làm một lần.']],
      ['再也没……过: không... lần nào nữa', 'Kể một việc đã dừng hẳn từ một mốc trong quá khứ.', ['毕业后，我再也没见过他。|Bìyè hòu, wǒ zài yě méi jiànguo tā.|Sau khi tốt nghiệp tôi không gặp lại anh ấy lần nào.']]
    ],
    dia: ['Phỏng vấn viên|请你先介绍一下自己。|Qǐng nǐ xiān jièshào yíxià zìjǐ.|Mời bạn giới thiệu về mình trước.', 'Linh|我叫阿玲，是中文专业的毕业生。|Wǒ jiào Ālíng, shì Zhōngwén zhuānyè de bìyèshēng.|Em tên là Linh, vừa tốt nghiệp ngành tiếng Trung.', 'Phỏng vấn viên|你有实习经历吗？|Nǐ yǒu shíxí jīnglì ma?|Bạn từng thực tập chưa?', 'Linh|有。我在一家工厂当过三个月翻译。|Yǒu. Wǒ zài yì jiā gōngchǎng dāngguo sān ge yuè fānyì.|Có ạ. Em làm phiên dịch ở một nhà máy ba tháng.', 'Phỏng vấn viên|很好，请回去等消息。|Hěn hǎo, qǐng huíqu děng xiāoxi.|Tốt lắm, mời bạn về chờ tin.'],
    ex: [
      ['Chọn từ đúng: 我们公司正在（应聘 / 招聘）翻译。', '招聘: công ty tuyển người.'],
      ['Chọn từ đúng: 他去一家银行（应聘 / 招聘）。', '应聘: người đi xin việc.'],
      ['Điền từ: 这件事___我来负责。', '由.'],
      ['"Nói không bằng làm" viết thế nào?', '说不如做。 Vế tốt hơn đứng sau 不如.'],
      ['Sửa lỗi: 不论很难，我都要试试。', '不论多难，我都要试试。'],
      ['Sắp xếp: 填写 / 请 / 信息 / 个人', '请填写个人信息。'],
      ['Dịch: Tôi muốn tích luỹ kinh nghiệm làm việc.', '我想积累工作经验。'],
      ['Dịch: Tuần sau tôi đi phỏng vấn.', '我下周去面试。']
    ],
    faq: [['经历 và 经验 khác gì nhau?', '经历 là việc bạn đã trải qua (đã thực tập ở đâu, bao lâu). 经验 là điều bạn rút ra được. Đi thực tập là một 经历, sau đó bạn có 经验.'],
      ['Đi phỏng vấn thật thì học thêm gì?', 'Học kỹ đoạn tự giới thiệu 1 phút và tập trả lời thành tiếng. Phần này nên có người sửa phát âm, xem <a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>.']]
  },
  {
    n: 16, id: '941e4ffe-cb85-4727-907a-9174500a55d9', page: '1a0dc4d1-e1a7-4bd8-9eb6-c39c4b197812',
    from: 'HSK4 · Bài 16 · 生活可以更美好 · HSK360', pageFrom: 'HSK4 · Bài 16 · 生活可以更美好 · HSK360',
    old: '98f568b5-f64e-43a2-8bb9-18c2ebbad27f', oldName: '生活可以更美好',
    hz: '计划赶不上变化', vi: 'Kế hoạch không theo kịp thay đổi', short: 'Kế hoạch đổi rồi', big: '变',
    desc: 'HSK 4 bài 16 计划赶不上变化 (Kế hoạch không theo kịp thay đổi): báo huỷ, hoãn lịch bằng tiếng Trung, dùng 只好, 说不定, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 计划赶不上变化, nghĩa là "Kế hoạch không theo kịp thay đổi". Đây là câu người Trung Quốc nói hằng ngày khi lịch bị đổi. Học xong bạn báo huỷ, báo hoãn và đổi lịch được cho lịch sự.',
    vocab: ['取消|qǔxiāo|huỷ bỏ', '推迟|tuīchí|hoãn lại', '旅行|lǚxíng|du lịch', '赶上|gǎnshàng|theo kịp, kịp', '等到|děngdào|đợi đến khi', '早晨|zǎochen|buổi sáng sớm', '忽然|hūrán|đột nhiên', '调整|tiáozhěng|điều chỉnh', '错误|cuòwù|sai sót', '例子|lìzi|ví dụ', '时间表|shíjiānbiǎo|thời gian biểu', '把握|bǎwò|sự chắc chắn', '灵活|línghuó|linh hoạt', '说不定|shuōbudìng|biết đâu', '一切|yíqiè|tất cả', '却|què|lại, vậy mà', '约|yuē|hẹn', '不便|búbiàn|bất tiện', '无法|wúfǎ|không thể', '观看|guānkàn|xem (trang trọng)'],
    tip: '推迟 là đẩy lùi sang lúc khác, việc vẫn làm. 取消 là bỏ hẳn. Báo nhầm hai từ này với khách hay đối tác Trung Quốc là hỏng việc.',
    gram: [
      ['động từ + 不上 / 得上: không kịp, kịp', '赶不上 là không theo kịp, 赶得上 là theo kịp.', ['快点儿，赶不上火车了！|Kuài diǎnr, gǎn bu shàng huǒchē le!|Nhanh lên, không kịp tàu mất!']],
      ['本来……，可是……: vốn định... nhưng...', 'Câu dùng nhiều nhất khi giải thích vì sao đổi kế hoạch.', ['我本来想去北京，可是忽然有事。|Wǒ běnlái xiǎng qù Běijīng, kěshì hūrán yǒu shì.|Tôi vốn định đi Bắc Kinh nhưng đột nhiên có việc.']],
      ['只好 và 不得不: đành phải', 'Hai từ gần nghĩa. 只好 nhẹ hơn, giống "đành". 不得不 mạnh hơn, giống "buộc phải".', ['下雨了，我们只好待在家里。|Xià yǔ le, wǒmen zhǐhǎo dāi zài jiā li.|Trời mưa rồi, chúng tôi đành ở nhà.']],
      ['说不定: biết đâu', 'Đứng trước động từ hoặc đầu câu, nói một khả năng, thường theo hướng lạc quan.', ['说不定明天就晴了。|Shuōbudìng míngtiān jiù qíng le.|Biết đâu mai trời lại nắng.']]
    ],
    dia: ['Hà|对不起，明天的聚会我去不了了。|Duìbuqǐ, míngtiān de jùhuì wǒ qù bu liǎo le.|Xin lỗi nhé, buổi tụ tập mai mình không đi được.', 'Mai|怎么了？你本来说有时间的。|Zěnme le? Nǐ běnlái shuō yǒu shíjiān de.|Sao thế? Bạn vốn bảo có thời gian mà.', 'Hà|公司忽然要开会，我只好取消。|Gōngsī hūrán yào kāihuì, wǒ zhǐhǎo qǔxiāo.|Công ty đột nhiên họp, mình đành phải huỷ.', 'Mai|没事，计划赶不上变化。推迟到周日怎么样？|Méishì, jìhuà gǎn bu shàng biànhuà. Tuīchí dào zhōurì zěnmeyàng?|Không sao, kế hoạch đâu theo kịp thay đổi. Dời sang Chủ nhật nhé?', 'Hà|太好了，谢谢你！|Tài hǎo le, xièxie nǐ!|Tuyệt quá, cảm ơn bạn!'],
    ex: [
      ['Chọn từ đúng: 会议（取消 / 推迟）到下周三。', '推迟: họp vẫn diễn ra, chỉ dời sang thứ Tư tuần sau.'],
      ['Điền từ: 没有公共汽车了，我___走路回家。', '只好 (hoặc 不得不).'],
      ['Điền từ: 我___想买红色的，可是红色的卖完了。', '本来.'],
      ['Sửa lỗi: 他跑得太快，我不赶上。', '他跑得太快，我赶不上。 不 nằm giữa 赶 và 上.'],
      ['Sắp xếp: 会 / 说不定 / 他 / 来', '他说不定会来。 Hoặc 说不定他会来。'],
      ['Tìm hai từ cùng nghĩa "đột nhiên".', '忽然 (hūrán) và 突然 (tūrán). 突然 còn làm tính từ được, 忽然 thì không.'],
      ['Dịch: Chuyến bay bị huỷ rồi.', '航班取消了。'],
      ['Dịch: Chúng ta cần điều chỉnh kế hoạch.', '我们需要调整计划。']
    ],
    faq: [['计划赶不上变化 có phải thành ngữ không?', 'Đây là câu nói quen miệng (俗语), không phải thành ngữ bốn chữ. Dùng được cả khi nói lẫn khi viết bài về chủ đề kế hoạch, thay đổi.'],
      ['Nói 我没空 để từ chối có bất lịch sự không?', 'Nói cụt như vậy hơi lạnh. Thêm lý do và hẹn lại sẽ dễ nghe hơn: 不好意思，今天有事，下次吧。 (Bù hǎoyìsi, jīntiān yǒu shì, xià cì ba.)']]
  },
  {
    n: 17, id: '988f895b-d8cf-4a9f-80f3-69aacacb0988', page: 'ca99535c-0142-4adf-804b-00fdcee8622d',
    from: 'HSK4 Bài 17 人与自然', pageFrom: 'HSK4 Bai17',
    old: 'b02142ef-3d1b-4963-8ffb-f12be38d128f', oldName: '人与自然',
    hz: '运动让我更健康', vi: 'Vận động giúp tôi khoẻ hơn', short: 'Vận động khoẻ hơn', big: '动',
    desc: 'HSK 4 bài 17 运动让我更健康 (Vận động giúp tôi khoẻ hơn): đi tập gym, bóng bàn, nói về sức khoẻ bằng tiếng Trung, dùng 否则, 连……都……, có đáp án.',
    lead: 'trong giáo trình 3.0 tên là 运动让我更健康, nghĩa là "Vận động giúp tôi khoẻ hơn". Bài nói về phòng gym, cách tập cho đúng và môn bóng bàn của Trung Quốc.',
    vocab: ['健身|jiànshēn|tập thể hình, rèn luyện', '健身房|jiànshēnfáng|phòng gym', '体重|tǐzhòng|cân nặng', '会员|huìyuán|hội viên', '教练|jiàoliàn|huấn luyện viên', '设备|shèbèi|thiết bị', '全身|quánshēn|toàn thân', '受伤|shòushāng|bị thương', '进步|jìnbù|tiến bộ', '操场|cāochǎng|sân tập', '训练|xùnliàn|huấn luyện', '球队|qiúduì|đội bóng', '球迷|qiúmí|người hâm mộ bóng', '赢得|yíngdé|giành được', '梦想|mèngxiǎng|ước mơ', '不断|búduàn|không ngừng', '其中|qízhōng|trong đó', '饼干|bǐnggān|bánh quy', '酸奶|suānnǎi|sữa chua', '果汁|guǒzhī|nước ép'],
    tip: '迷 là "mê". 球迷 là người mê bóng, 歌迷 là người mê ca sĩ, 书迷 là mọt sách. Học một chữ được cả nhóm từ.',
    gram: [
      ['让 + người + tính từ: khiến ai thế nào', 'Mẫu của chính tên bài. Trước tính từ hay có 更 hoặc 很.', ['音乐让我很开心。|Yīnyuè ràng wǒ hěn kāixīn.|Âm nhạc làm tôi rất vui.']],
      ['……，否则……: nếu không thì...', 'Vế trước là lời khuyên, vế sau là hậu quả.', ['运动前要热身，否则容易受伤。|Yùndòng qián yào rèshēn, fǒuzé róngyì shòushāng.|Trước khi tập phải khởi động, nếu không dễ bị thương.']],
      ['连……都……: ngay cả... cũng...', 'Đưa ra ví dụ bất ngờ nhất để nhấn mạnh.', ['连八十岁的爷爷都会打乒乓球。|Lián bāshí suì de yéye dōu huì dǎ pīngpāngqiú.|Ngay cả ông tám mươi tuổi cũng biết đánh bóng bàn.']],
      ['随着……，……: cùng với...', 'Nêu một thay đổi kéo theo thay đổi khác. Vế sau hay có 越来越.', ['随着天气变暖，跑步的人越来越多。|Suízhe tiānqì biàn nuǎn, pǎobù de rén yuèláiyuè duō.|Trời ấm lên, người chạy bộ ngày càng nhiều.']]
    ],
    dia: ['Tùng|你最近瘦了，怎么做到的？|Nǐ zuìjìn shòu le, zěnme zuòdào de?|Dạo này bạn gầy đi, làm thế nào vậy?', 'Quân|我办了健身卡，一个星期去三趟。|Wǒ bànle jiànshēnkǎ, yí ge xīngqī qù sān tàng.|Mình làm thẻ gym, một tuần đi ba buổi.', 'Tùng|我在家看视频练，行吗？|Wǒ zài jiā kàn shìpín liàn, xíng ma?|Mình tập theo video ở nhà được không?', 'Quân|可以，不过动作要标准，否则容易受伤。|Kěyǐ, búguò dòngzuò yào biāozhǔn, fǒuzé róngyì shòushāng.|Được, nhưng động tác phải chuẩn, nếu không dễ bị thương.', 'Tùng|那我还是跟你去找教练吧。|Nà wǒ háishi gēn nǐ qù zhǎo jiàoliàn ba.|Thế thì mình đi với bạn tìm huấn luyện viên vậy.'],
    ex: [
      ['Điền từ: 快走吧，___要迟到了。', '否则.'],
      ['Điền từ: 他太累了，___饭都不想吃。', '连.'],
      ['Sửa lỗi: 运动让我是健康。', '运动让我很健康。 Tính từ đi với 很 hoặc 更, không đi với 是.'],
      ['Chọn từ đúng: 他是中国队的（球迷 / 球队），每场比赛都看。', '球迷: người hâm mộ.'],
      ['Sắp xếp: 去 / 我 / 健身房 / 一趟 / 要', '我要去一趟健身房。 Lượng từ 一趟 đứng ngay sau 去.'],
      ['我也是其中之一 nghĩa là gì?', 'Tôi cũng là một trong số đó.'],
      ['Dịch: Cân nặng của tôi tăng rồi.', '我的体重增加了。'],
      ['Dịch: Huấn luyện viên khen tôi tiến bộ nhiều.', '教练表扬我进步很大。']
    ],
    faq: [['健身 và 运动 khác gì nhau?', '运动 là vận động nói chung, gồm cả chạy bộ, bơi, đá bóng. 健身 là tập để khoẻ người, thường nghĩ đến phòng gym.'],
      ['梦之队 là đội nào?', 'Nghĩa là "đội tuyển trong mơ". Người Trung Quốc hay gọi đội tuyển bóng bàn quốc gia như vậy vì đội thắng rất nhiều giải.']]
  },
  {
    n: 18, id: '2c181359-61b1-43f4-adb8-59d14ae26d1a', page: 'b42980f7-31f1-4b41-9307-daef7565dd08',
    from: 'HSK4 Bai18', pageFrom: 'HSK4 Bai18',
    old: '57b010f9-981d-44b3-930a-9e0ae412fd9d', oldName: '科技与世界',
    hz: '科技改变生活', vi: 'Công nghệ thay đổi cuộc sống', short: 'Công nghệ đổi đời sống', big: '科',
    desc: 'HSK 4 bài 18 科技改变生活 (Công nghệ thay đổi cuộc sống): quét mã, xe đạp công cộng, video ngắn, đặt dịch vụ bằng tiếng Trung, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 科技改变生活, nghĩa là "Công nghệ thay đổi cuộc sống". Bạn học những từ dùng ngay khi sang Trung Quốc: quét mã, đăng ký tài khoản, đặt lịch, thuê xe đạp công cộng.',
    vocab: ['共享单车|gòngxiǎng dānchē|xe đạp công cộng', '二维码|èrwéimǎ|mã QR', '注册|zhùcè|đăng ký tài khoản', '费用|fèiyong|chi phí', '说明|shuōmíng|hướng dẫn, giải thích', '办事|bànshì|làm việc, giải quyết việc', '互联网|hùliánwǎng|mạng internet', '点赞|diǎnzàn|bấm thích', '小组|xiǎozǔ|nhóm', '讨论|tǎolùn|thảo luận', '厨师|chúshī|đầu bếp', '各地|gèdì|các nơi', '推出|tuīchū|tung ra, ra mắt', '预约|yùyuē|đặt lịch trước', '上门|shàngmén|đến tận nhà', '提出|tíchū|nêu ra', '不必|búbì|không cần', '多样|duōyàng|đa dạng'],
    tip: '二维码 ghép từ 二维 (hai chiều) và 码 (mã). Muốn nói "quét mã" chỉ cần 扫码 (sǎo mǎ). Ở quầy thu ngân bạn sẽ nghe câu này nhiều nhất.',
    extra: ['Mở khoá xe đạp công cộng: 4 bước', 'ol', ['打开手机 (dǎkāi shǒujī): mở điện thoại', '扫一下车上的二维码 (sǎo yíxià chē shang de èrwéimǎ): quét mã QR trên xe', '注册并支付费用 (zhùcè bìng zhīfù fèiyong): đăng ký và trả phí', '骑完把车停好 (qíwán bǎ chē tínghǎo): đi xong đỗ xe gọn gàng']],
    gram: [
      ['对……产生影响: có ảnh hưởng đến...', 'Cụm cố định, dùng rất nhiều trong bài viết HSK 4. Trước 影响 thêm được 很大的.', ['手机对生活产生了很大的影响。|Shǒujī duì shēnghuó chǎnshēngle hěn dà de yǐngxiǎng.|Điện thoại đã ảnh hưởng rất lớn đến cuộc sống.']],
      ['差点儿 + động từ: suýt nữa', 'Việc chưa xảy ra. 差点儿忘了 là "suýt quên", tức là đã nhớ ra.', ['我差点儿忘了带手机。|Wǒ chàdiǎnr wàngle dài shǒujī.|Tôi suýt quên mang điện thoại.']],
      ['不必 + động từ: không cần', 'Lịch sự hơn 不用. Hay gặp trong bài đọc và lời khuyên.', ['网上可以买票，不必去车站。|Wǎngshàng kěyǐ mǎi piào, búbì qù chēzhàn.|Có thể mua vé trên mạng, không cần ra ga.']],
      ['随着……的发展: cùng với sự phát triển của...', 'Câu mở bài hữu ích cho mọi đề về công nghệ, xã hội.', ['随着互联网的发展，购物越来越方便。|Suízhe hùliánwǎng de fāzhǎn, gòuwù yuèláiyuè fāngbiàn.|Cùng với sự phát triển của internet, mua sắm ngày càng tiện.']]
    ],
    dia: ['An|这辆车怎么骑？|Zhè liàng chē zěnme qí?|Chiếc xe này đi thế nào?', 'Vy|先扫一下二维码，再注册。|Xiān sǎo yíxià èrwéimǎ, zài zhùcè.|Quét mã QR trước rồi đăng ký.', 'An|费用贵不贵？|Fèiyong guì bu guì?|Phí có đắt không?', 'Vy|不贵，手机上有说明。|Bú guì, shǒujī shang yǒu shuōmíng.|Không đắt, trên điện thoại có hướng dẫn.', 'An|真方便！科技真的改变了生活。|Zhēn fāngbiàn! Kējì zhēn de gǎibiànle shēnghuó.|Tiện thật! Công nghệ đúng là đã thay đổi cuộc sống.'],
    ex: [
      ['我差点儿迟到了: người nói có đến muộn không?', 'Không. 差点儿 là suýt nữa, việc chưa xảy ra.'],
      ['Điền từ: 科技___我们的生活产生了影响。', '对.'],
      ['Chọn từ đúng: 去医院以前最好先（预约 / 点赞）。', '预约: đặt lịch trước.'],
      ['Sửa lỗi: 你不必要担心。', '你不必担心。 不必 đi thẳng với động từ, không thêm 要.'],
      ['Sắp xếp: 二维码 / 请 / 一下 / 扫', '请扫一下二维码。'],
      ['Điền từ: ___技术的发展，手机越来越便宜。', '随着.'],
      ['Dịch: Tôi đã bấm thích video của bạn.', '我给你的视频点赞了。'],
      ['Dịch: Anh ấy có thể đến tận nhà nấu ăn.', '他可以上门做饭。']
    ],
    faq: [['上门经济 là gì?', 'Là các dịch vụ đến tận nhà: nấu ăn, dọn dẹp, chăm thú cưng, lấy đồ giúp. Khách đặt trên mạng, người làm tới đúng giờ hẹn.'],
      ['登录 và 注册 khác gì nhau?', '注册 (zhùcè) là tạo tài khoản lần đầu. 登录 (dēnglù) là đăng nhập vào tài khoản đã có.']]
  },
  {
    n: 19, id: '8b98aaa6-4522-4cda-b117-3990efde8707', page: 'ef106630-b03f-43a6-b82a-3e2338e523fb',
    from: 'HSK4 Bai19', pageFrom: 'HSK4 Bai19',
    old: 'd779f948-ed7a-415c-8d6d-7d05751b080a', oldName: '生活的味道',
    hz: '他们都很棒', vi: 'Họ đều rất giỏi', short: 'Họ đều rất giỏi', big: '棒',
    desc: 'HSK 4 bài 19 他们都很棒 (Họ đều rất giỏi): khen người khác, nói về kịch, Kinh kịch và tác phẩm bằng tiếng Trung, dùng ……极了, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 他们都很棒, nghĩa là "Họ đều rất giỏi". Bài nói về biểu diễn và sáng tác: vở kịch của học sinh, buổi xem Kinh kịch, cuốn du ký nổi tiếng. Bạn học được nhiều cách khen hơn là chỉ nói 很好.',
    vocab: ['话剧|huàjù|kịch nói', '歌手|gēshǒu|ca sĩ', '演唱|yǎnchàng|biểu diễn hát', '少年|shàonián|thiếu niên', '青年|qīngnián|thanh niên', '内心|nèixīn|trong lòng', '留下|liúxià|để lại', '度假|dùjià|đi nghỉ', '功课|gōngkè|bài vở', '转发|zhuǎnfā|chuyển tiếp', '获奖|huòjiǎng|đoạt giải', '点头|diǎntóu|gật đầu', '庆祝|qìngzhù|ăn mừng', '作品|zuòpǐn|tác phẩm', '作家|zuòjiā|nhà văn', '文字|wénzì|chữ viết', '图片|túpiàn|hình ảnh', '全部|quánbù|toàn bộ', '报考|bàokǎo|đăng ký dự thi'],
    tip: 'Hậu tố chỉ người: 手 là người có tay nghề (歌手 ca sĩ), 家 là người thành danh (作家 nhà văn), 者 là người làm việc đó (读者 độc giả).',
    extra: ['5 cách khen thay cho 很好', 'table', ['Câu khen', 'Pinyin', 'Nghĩa'], [['真棒！', 'Zhēn bàng!', 'Giỏi quá!'], ['好听极了！', 'Hǎotīng jí le!', 'Hay tuyệt!'], ['太精彩了！', 'Tài jīngcǎi le!', 'Đặc sắc quá!'], ['给我留下了很深的印象。', 'Gěi wǒ liúxiàle hěn shēn de yìnxiàng.', 'Để lại ấn tượng rất sâu cho tôi.'], ['功夫很深。', 'Gōngfu hěn shēn.', 'Tay nghề rất vững.']]],
    gram: [
      ['tính từ + 极了: cực kỳ', '极了 đứng sau tính từ, và đã có 极了 thì không thêm 很.', ['她的歌声美极了。|Tā de gēshēng měi jí le.|Giọng hát của cô ấy đẹp vô cùng.']],
      ['不是……就是……: không... thì...', 'Chỉ có hai khả năng, lần nào cũng rơi vào một. Đừng nhầm với 不是……而是…… ở bài 11.', ['周末他不是看书，就是看电影。|Zhōumò tā bú shì kàn shū, jiù shì kàn diànyǐng.|Cuối tuần anh ấy không đọc sách thì xem phim.']],
      ['给……留下……印象: để lại ấn tượng cho...', 'Chữ 印象 luôn đứng cuối cụm, phần tả nằm trước nó.', ['北京给我留下了很好的印象。|Běijīng gěi wǒ liúxiàle hěn hǎo de yìnxiàng.|Bắc Kinh để lại cho tôi ấn tượng rất tốt.']],
      ['能 + động từ + 一点是一点: được chút nào hay chút ấy', 'Cách nói thoải mái, dùng để động viên.', ['别着急，能懂一点是一点。|Bié zháojí, néng dǒng yìdiǎn shì yìdiǎn.|Đừng sốt ruột, hiểu được chút nào hay chút ấy.']]
    ],
    dia: ['Ngọc|昨天的话剧怎么样？|Zuótiān de huàjù zěnmeyàng?|Vở kịch hôm qua thế nào?', 'Sơn|精彩极了！观众一直在鼓掌。|Jīngcǎi jí le! Guānzhòng yìzhí zài gǔzhǎng.|Đặc sắc vô cùng! Khán giả vỗ tay suốt.', 'Ngọc|你都看懂了吗？|Nǐ dōu kàndǒng le ma?|Bạn xem hiểu hết không?', 'Sơn|没全懂，不过我提前做了功课。|Méi quán dǒng, búguò wǒ tíqián zuòle gōngkè.|Không hiểu hết, nhưng mình đã tìm hiểu trước.', 'Ngọc|你把资料转发给我吧，我也想去看。|Nǐ bǎ zīliào zhuǎnfā gěi wǒ ba, wǒ yě xiǎng qù kàn.|Bạn chuyển tài liệu cho mình nhé, mình cũng muốn đi xem.'],
    ex: [
      ['Sửa lỗi: 这个菜很好吃极了。', '这个菜好吃极了。 Đã có 极了 thì bỏ 很.'],
      ['Điền từ: 他每天不是上班，___是学习。', '就.'],
      ['Chọn từ đúng: 他不是歌手，（就是 / 而是）作家。', '而是: phủ định vế trước, khẳng định vế sau.'],
      ['Điền từ: 这部电影___我留下了很深的印象。', '给.'],
      ['Sắp xếp: 照片 / 把 / 他 / 我 / 转发给 / 了', '他把照片转发给我了。'],
      ['做功课 trong câu "去旅行以前要做功课" nghĩa là gì?', 'Tìm hiểu trước, không phải làm bài tập ở nhà.'],
      ['Dịch: Anh ấy gật đầu.', '他点头了。 Cũng nói 他点了点头。'],
      ['Dịch: Tôi rất thích tác phẩm của nhà văn này.', '我很喜欢这位作家的作品。']
    ],
    faq: [['棒 có dùng để khen người lớn tuổi hay cấp trên không?', '棒 khá thân mật, hợp với bạn bè, trẻ nhỏ. Với thầy cô, cấp trên nên dùng 很精彩 hoặc 非常专业.'],
      ['Mai Lan Phương trong bài là ai?', '梅兰芳 (Méi Lánfāng) là nghệ sĩ Kinh kịch nổi tiếng của Trung Quốc, chuyên đóng vai nữ.']]
  },
  {
    n: 20, id: '9ceaf815-0e80-4d69-86f5-fbe4531dd1ec', page: 'a2c197e5-65f7-4f7c-a927-c6e8b598283c',
    from: 'HSK4 Bai20', pageFrom: 'HSK4 Bai20',
    old: '7a016178-a626-4102-b23c-0635bcdfca05', oldName: '路上的风景',
    hz: '看不完也读不完', vi: 'Xem không hết, đọc không xuể', short: 'Xem không hết', big: '游',
    desc: 'HSK 4 bài 20 看不完也读不完 (Xem không hết, đọc không xuể): đi tàu cao tốc, lên máy bay, du lịch Trung Quốc, dùng 看不完, có bài tập và đáp án.',
    lead: 'trong giáo trình 3.0 tên là 看不完也读不完, nghĩa là "Xem không hết, đọc không xuể". Bài cuối của HSK 4 đưa bạn đi tàu cao tốc, làm thủ tục bay và mang theo sách để đọc trên đường.',
    vocab: ['动车|dòngchē|tàu cao tốc', '大巴|dàbā|xe khách', '乘|chéng|đi (tàu, xe)', '车速|chēsù|tốc độ xe', '登机|dēngjī|lên máy bay', '值机|zhíjī|làm thủ tục bay', '转机|zhuǎnjī|nối chuyến bay', '旅客|lǚkè|hành khách', '无|wú|không có', '晚餐|wǎncān|bữa tối', '夜|yè|đêm', '道路|dàolù|đường sá', '细|xì|kỹ, nhỏ', '从中|cóngzhōng|từ trong đó', '唐诗|Tángshī|thơ Đường', '唐装|tángzhuāng|Đường trang', '少数|shǎoshù|số ít', '红包|hóngbāo|lì xì'],
    tip: 'Bộ từ ở sân bay đều có 机 vì đi với 飞机: 值机 làm thủ tục, 登机 lên máy bay, 转机 nối chuyến. Riêng 手机 thì không, đó là điện thoại.',
    gram: [
      ['động từ + 不完: không hết', 'Có nhiều đến mức không thể làm xong. Khẳng định là 得完.', ['作业太多了，今天写不完。|Zuòyè tài duō le, jīntiān xiě bu wán.|Bài tập nhiều quá, hôm nay viết không hết.']],
      ['V + 也 + V + 不完: ... mãi không hết', 'Lặp lại động từ để nhấn mạnh, đúng kiểu của tên bài.', ['中国的美食吃也吃不完。|Zhōngguó de měishí chī yě chī bu wán.|Món ngon Trung Quốc ăn mãi không hết.']],
      ['难道……吗？: chẳng lẽ...?', 'Người hỏi thấy bất ngờ hoặc không tin.', ['难道你没买票吗？|Nándào nǐ méi mǎi piào ma?|Chẳng lẽ bạn chưa mua vé à?']],
      ['百分之……: phần trăm', 'Đọc ngược tiếng Việt: 百分之 đứng trước, con số đứng sau.', ['机票便宜了百分之二十。|Jīpiào piányi le bǎi fēn zhī èrshí.|Vé máy bay rẻ hơn 20%.']]
    ],
    dia: ['Loa sân bay|去西安的旅客请登机。|Qù Xī\'ān de lǚkè qǐng dēngjī.|Mời hành khách đi Tây An lên máy bay.', 'Huy|该我们了！你的登机牌呢？|Gāi wǒmen le! Nǐ de dēngjīpái ne?|Đến lượt mình rồi! Thẻ lên máy bay của bạn đâu?', 'Thảo|在书里。我在看唐诗呢。|Zài shū li. Wǒ zài kàn Tángshī ne.|Kẹp trong sách. Mình đang đọc thơ Đường.', 'Huy|难道你想在飞机上看完吗？|Nándào nǐ xiǎng zài fēijī shang kànwán ma?|Chẳng lẽ bạn định đọc hết trên máy bay à?', 'Thảo|当然看不完，能看几首是几首。|Dāngrán kàn bu wán, néng kàn jǐ shǒu shì jǐ shǒu.|Tất nhiên là không hết, đọc được mấy bài hay mấy bài.'],
    ex: [
      ['Điền từ: 菜太多了，我们吃___完。', '不.'],
      ['Sửa lỗi: 书太多，我不看完。', '书太多，我看不完。 Nói không đủ khả năng thì 不 nằm giữa động từ và 完.'],
      ['Điền từ: ___你不知道今天有考试吗？', '难道.'],
      ['Viết "35%" bằng chữ Hán.', '百分之三十五.'],
      ['Chọn từ đúng: 没有直飞的航班，我要在广州（登机 / 转机）。', '转机: nối chuyến.'],
      ['Sắp xếp: 看 / 西湖 / 去 / 我们 / 先 / 吧', '我们先去看西湖吧。'],
      ['Dịch: Nên đặt vé sớm một chút, nếu không rất khó mua.', '应该早点儿订票，否则很难买到。'],
      ['Dịch: Trung Quốc lớn quá, xem mãi không hết.', '中国太大了，看也看不完。']
    ],
    faq: [['动车 và 高铁 khác gì nhau?', 'Đều là tàu nhanh. Số hiệu bắt đầu bằng D là 动车, bắt đầu bằng G là 高铁, chạy nhanh hơn và vé thường đắt hơn.'],
      ['读万卷书，行万里路 nghĩa là gì?', 'Là "đọc vạn cuốn sách, đi vạn dặm đường": học trong sách và học từ những chuyến đi đều cần. Câu này đưa vào bài viết về du lịch rất hợp.'],
      ['Học xong bài 20 thì làm gì?', 'Bạn ôn lại từ vựng cả cấp rồi làm thử đề ở <a href="/phong-thi">phòng thi ảo</a> để biết mình yếu phần nào.']]
  }
];

const book = {
  name: 'HSK 4',
  course: '/courses/3264f47a-634f-49c6-9f11-639250880bad',
  series: 'Học HSK 4 theo từng bài',
  slug: (n) => `hsk-4-bai-${n}`,
  lessons,
  // Bài 4 trong sách là 很高兴能帮到你.
  bai4: { id: '1c4869a2-1bf9-4346-a54c-c70fc16198d3', wrong: '很高兴能帮助你', right: '很高兴能帮到你' }
};

module.exports = book;
