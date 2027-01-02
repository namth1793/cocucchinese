/* Câu soạn thêm cho mục Luyện tập / Kiểm tra bài HSK 2 (Claude soạn 2/1/2027), dùng bởi hsk2Practice.client.js.
 * Chỉ dùng từ HSK 1 và từ của chính bài đó hoặc bài trước.
 * Số bài -> số phần (1 = bài khóa 1, 2; 2 = bài khóa 3, 4). Luyện tập: tran, cloze, order. Kiểm tra: ttran, tcloze, KHÔNG được
 * trùng câu nào ở Luyện tập (test/hsk2Extra.test.js kiểm tra).
 *   tran, ttran:   [chữ Hán, pinyin, nghĩa]                       cách dịch khác: thêm ở moreAnswers.client.js
 *   cloze, tcloze: [câu có _ ở chỗ trống, [đáp án, 3 lựa chọn sai], pinyin, nghĩa]
 *   order: [các cụm cách nhau bằng dấu cách, pinyin từng cụm cách nhau bằng |, dấu cuối câu]   chỉ được có MỘT cách xếp đúng
 * old: số bài -> các từ của bài đó mà bài sau ôn lại. Mỗi từ có 1 câu điền và 1 câu dịch: luyện tập dùng câu này thì kiểm tra dùng câu kia. */
window.hsk2Extra = {
  old: {
    1: [
      { word: ['旅游', 'lǚyóu', 'du lịch'],
        cloze: ['今年我想去上海_。', ['旅游', '帮忙', '介绍', '意思'], 'Jīnnián wǒ xiǎng qù Shànghǎi ___.', 'Năm nay tôi muốn đi Thượng Hải du lịch.'],
        tran: ['你喜欢旅游吗？', 'Nǐ xǐhuan lǚyóu ma?', 'Bạn có thích du lịch không?'] },
      { word: ['帮忙', 'bāngmáng', 'giúp một tay'],
        cloze: ['今天工作很多，你来_吧。', ['帮忙', '旅游', '意思', '已经'], 'Jīntiān gōngzuò hěn duō, nǐ lái ___ ba.', 'Hôm nay nhiều việc, bạn đến giúp một tay đi.'],
        tran: ['谢谢你来帮忙。', 'Xièxie nǐ lái bāngmáng.', 'Cảm ơn bạn đã đến giúp.'] },
      { word: ['已经', 'yǐjīng', 'đã … rồi'],
        cloze: ['现在_十点了，睡觉吧。', ['已经', '有时', '意思', '介绍'], 'Xiànzài ___ shí diǎn le, shuìjiào ba.', 'Bây giờ đã 10 giờ rồi, ngủ đi.'],
        tran: ['他已经下班了。', 'Tā yǐjīng xiàbān le.', 'Anh ấy đã tan làm rồi.'] },
      { word: ['介绍', 'jièshào', 'giới thiệu'],
        cloze: ['请你_一下你的家人。', ['介绍', '旅游', '帮忙', '已经'], 'Qǐng nǐ ___ yíxià nǐ de jiārén.', 'Mời bạn giới thiệu một chút về gia đình mình.'],
        tran: ['请介绍一下这本书。', 'Qǐng jièshào yíxià zhè běn shū.', 'Hãy giới thiệu một chút về quyển sách này.'] },
      { word: ['有时', 'yǒushí', 'đôi khi'],
        cloze: ['我_喝茶，有时喝水。', ['有时', '已经', '次', '懂'], 'Wǒ ___ hē chá, yǒushí hē shuǐ.', 'Tôi lúc thì uống trà, lúc thì uống nước.'],
        tran: ['我有时在家学习。', 'Wǒ yǒushí zài jiā xuéxí.', 'Tôi đôi khi học ở nhà.'] },
      { word: ['意思', 'yìsi', 'ý nghĩa'],
        cloze: ['“谢谢”是什么_？', ['意思', '介绍', '旅游', '帮忙'], '“Xièxie” shì shénme ___?', '“谢谢” có nghĩa là gì?'],
        tran: ['我不知道你的意思。', 'Wǒ bù zhīdào nǐ de yìsi.', 'Tôi không biết ý của bạn.'] },
      { word: ['懂', 'dǒng', 'hiểu'],
        cloze: ['老师说的，你听_了吗？', ['懂', '次', '给', '让'], 'Lǎoshī shuō de, nǐ tīng___ le ma?', 'Lời thầy giáo nói, bạn nghe hiểu chưa?'],
        tran: ['这本书我看懂了。', 'Zhè běn shū wǒ kàndǒng le.', 'Quyển sách này tôi đọc hiểu rồi.'] },
      { word: ['接', 'jiē', 'đón (người)'],
        cloze: ['下午五点，爸爸去学校_弟弟。', ['接', '次', '懂', '吧'], 'Xiàwǔ wǔ diǎn, bàba qù xuéxiào ___ dìdi.', '5 giờ chiều, bố đến trường đón em trai.'],
        tran: ['谁来接你？', 'Shéi lái jiē nǐ?', 'Ai đến đón bạn?'] },
      { word: ['次', 'cì', 'lần'],
        cloze: ['这个电影我看了两_。', ['次', '个', '名', '岁'], 'Zhège diànyǐng wǒ kàn le liǎng ___.', 'Bộ phim này tôi đã xem hai lần.'],
        tran: ['请再说一次。', 'Qǐng zài shuō yí cì.', 'Xin hãy nói lại một lần nữa.'] },
      { word: ['不好意思', 'bù hǎoyìsi', 'ngại quá, xin lỗi'],
        cloze: ['_，我今天没有时间。', ['不好意思', '没问题', '不客气', '生日快乐'], '___, wǒ jīntiān méiyǒu shíjiān.', 'Ngại quá, hôm nay tôi không có thời gian.'],
        tran: ['不好意思，我来晚了。', 'Bù hǎoyìsi, wǒ lái wǎn le.', 'Xin lỗi, tôi đến muộn.'] }
    ],
    2: [
      { word: ['公交车', 'gōngjiāochē', 'xe buýt'],
        cloze: ['这儿没有_，我们打车吧。', ['公交车', '教室', '票', '网上'], 'Zhèr méiyǒu ___, wǒmen dǎchē ba.', 'Ở đây không có xe buýt, chúng ta bắt taxi đi.'],
        tran: ['公交车来了。', 'Gōngjiāochē lái le.', 'Xe buýt đến rồi.'] },
      { word: ['车站', 'chēzhàn', 'bến xe, trạm xe'],
        cloze: ['我在_，公交车还没来。', ['车站', '网上', '外国', '票'], 'Wǒ zài ___, gōngjiāochē hái méi lái.', 'Tôi ở bến xe, xe buýt vẫn chưa đến.'],
        tran: ['车站在哪儿？', 'Chēzhàn zài nǎr?', 'Bến xe ở đâu?'] },
      { word: ['打车', 'dǎchē', 'bắt taxi'],
        cloze: ['太晚了，没有公交车了，我们_回家吧。', ['打车', '教室', '车站', '票'], 'Tài wǎn le, méiyǒu gōngjiāochē le, wǒmen ___ huí jiā ba.', 'Muộn quá, hết xe buýt rồi, chúng ta bắt taxi về nhà đi.'],
        tran: ['我想打车回家。', 'Wǒ xiǎng dǎchē huí jiā.', 'Tôi muốn bắt taxi về nhà.'] },
      { word: ['远', 'yuǎn', 'xa'],
        cloze: ['学校不_，十分钟就到了。', ['远', '懂', '名', '票'], 'Xuéxiào bù ___, shí fēnzhōng jiù dào le.', 'Trường không xa, 10 phút là đến.'],
        tran: ['你家远不远？', 'Nǐ jiā yuǎn bu yuǎn?', 'Nhà bạn có xa không?'] },
      { word: ['教室', 'jiàoshì', 'phòng học'],
        cloze: ['老师和学生都在_里。', ['教室', '票', '外国', '网上'], 'Lǎoshī hé xuéshēng dōu zài ___ li.', 'Giáo viên và học sinh đều ở trong phòng học.'],
        tran: ['教室里没有人。', 'Jiàoshì li méiyǒu rén.', 'Trong phòng học không có ai.'] },
      { word: ['网上', 'wǎngshang', 'trên mạng'],
        cloze: ['很多人喜欢在_买东西。', ['网上', '教室', '公交车', '名字'], 'Hěn duō rén xǐhuan zài ___ mǎi dōngxi.', 'Nhiều người thích mua đồ trên mạng.'],
        tran: ['我在网上学中文。', 'Wǒ zài wǎngshang xué Zhōngwén.', 'Tôi học tiếng Trung trên mạng.'] },
      { word: ['外国', 'wàiguó', 'nước ngoài'],
        cloze: ['他不是中国人，是_人。', ['外国', '网上', '教室', '车站'], 'Tā bú shì Zhōngguórén, shì ___rén.', 'Anh ấy không phải người Trung Quốc, là người nước ngoài.'],
        tran: ['学校里有外国老师。', 'Xuéxiào li yǒu wàiguó lǎoshī.', 'Trong trường có giáo viên nước ngoài.'] },
      { word: ['票', 'piào', 'vé'],
        cloze: ['没有_，不能看电影。', ['票', '名', '间', '远'], 'Méiyǒu ___, bù néng kàn diànyǐng.', 'Không có vé thì không được xem phim.'],
        tran: ['你买票了吗？', 'Nǐ mǎi piào le ma?', 'Bạn mua vé chưa?'] },
      { word: ['还是', 'háishi', 'vẫn nên'],
        cloze: ['今天太热了，我们_在家吧。', ['还是', '但', '次', '名'], 'Jīntiān tài rè le, wǒmen ___ zài jiā ba.', 'Hôm nay nóng quá, chúng ta vẫn nên ở nhà thì hơn.'],
        tran: ['你还是休息一下吧。', 'Nǐ háishi xiūxi yíxià ba.', 'Bạn vẫn nên nghỉ một chút thì hơn.'] },
      { word: ['过来', 'guòlái', 'qua đây, lại đây'],
        cloze: ['他在那边，我叫他_。', ['过来', '公交车', '远', '外国'], 'Tā zài nàbiān, wǒ jiào tā ___.', 'Anh ấy ở bên kia, tôi gọi anh ấy qua đây.'],
        tran: ['你过来吃饭吧。', 'Nǐ guòlái chī fàn ba.', 'Bạn qua đây ăn cơm đi.'] }
    ]
  },
  1: {
    1: {
      tran: [
        ['你们有时间吗？', 'Nǐmen yǒu shíjiān ma?', 'Các bạn có thời gian không?'],
        ['请给我一杯水。', 'Qǐng gěi wǒ yì bēi shuǐ.', 'Cho tôi xin một cốc nước.'],
        ['让我看一下。', 'Ràng wǒ kàn yíxià.', 'Để tôi xem một chút.']
      ],
      cloze: [],
      order: [
        ['妈妈 让我 早点儿 回家', 'māma|ràng wǒ|zǎo diǎnr|huí jiā', '。'],
        ['我们 是 来 学中文 的', 'wǒmen|shì|lái|xué Zhōngwén|de', '。']
      ],
      ttran: [
        ['我给妈妈打电话。', 'Wǒ gěi māma dǎ diànhuà.', 'Tôi gọi điện cho mẹ.'],
        ['我去机场接朋友。', 'Wǒ qù jīchǎng jiē péngyou.', 'Tôi ra sân bay đón bạn.'],
        ['老师让我们看书。', 'Lǎoshī ràng wǒmen kàn shū.', 'Giáo viên bảo chúng tôi đọc sách.'],
        ['我是第一次来中国。', 'Wǒ shì dì-yī cì lái Zhōngguó.', 'Tôi đến Trung Quốc lần đầu tiên.'],
        ['我想去北京旅游。', 'Wǒ xiǎng qù Běijīng lǚyóu.', 'Tôi muốn đi Bắc Kinh du lịch.'],
        ['他们是来工作的。', 'Tāmen shì lái gōngzuò de.', 'Họ đến để làm việc.'],
        ['爸爸来学校接我。', 'Bàba lái xuéxiào jiē wǒ.', 'Bố đến trường đón tôi.'],
        ['她就是我的老师。', 'Tā jiù shì wǒ de lǎoshī.', 'Cô ấy chính là giáo viên của tôi.'],
        ['我们去中国旅游。', 'Wǒmen qù Zhōngguó lǚyóu.', 'Chúng tôi đi Trung Quốc du lịch.'],
        ['妈妈不让我看电视。', 'Māma bú ràng wǒ kàn diànshì.', 'Mẹ không cho tôi xem tivi.'],
        ['他给我买了一本书。', 'Tā gěi wǒ mǎi le yì běn shū.', 'Anh ấy mua cho tôi một quyển sách.'],
        ['我们都是来学习的。', 'Wǒmen dōu shì lái xuéxí de.', 'Chúng tôi đều đến để học.'],
        ['妈妈让我去睡觉。', 'Māma ràng wǒ qù shuìjiào.', 'Mẹ bảo tôi đi ngủ.'],
        ['谢谢你来接我。', 'Xièxie nǐ lái jiē wǒ.', 'Cảm ơn bạn đến đón tôi.']
      ],
      tcloze: [
        ['我_朋友打电话。', ['给', '次', '懂', '吗'], 'Wǒ ___ péngyou dǎ diànhuà.', 'Tôi gọi điện cho bạn.'],
        ['医生_我多喝水。', ['让', '次', '接', '介绍'], 'Yīshēng ___ wǒ duō hē shuǐ.', 'Bác sĩ bảo tôi uống nhiều nước.'],
        ['明天我去机场_你。', ['接', '次', '懂', '旅游'], 'Míngtiān wǒ qù jīchǎng ___ nǐ.', 'Ngày mai tôi ra sân bay đón bạn.'],
        ['这是我第一_坐飞机。', ['次', '个', '本', '岁'], 'Zhè shì wǒ dì-yī ___ zuò fēijī.', 'Đây là lần đầu tôi đi máy bay.'],
        ['你有时间_来我家吧。', ['就', '次', '给', '吗'], 'Nǐ yǒu shíjiān ___ lái wǒ jiā ba.', 'Bạn có thời gian thì đến nhà tôi nhé.'],
        ['老师_我们早点儿来学校。', ['让', '次', '给', '懂'], 'Lǎoshī ___ wǒmen zǎo diǎnr lái xuéxiào.', 'Giáo viên bảo chúng tôi đến trường sớm.'],
        ['那个人_是我的中文老师。', ['就', '次', '给', '让'], 'Nàge rén ___ shì wǒ de Zhōngwén lǎoshī.', 'Người đó chính là giáo viên tiếng Trung của tôi.'],
        ['我们不是来工作的，是来_的。', ['旅游', '次', '给', '让'], 'Wǒmen bú shì lái gōngzuò de, shì lái ___ de.', 'Chúng tôi không phải đến để làm việc, mà đến để du lịch.']
      ]
    },
    2: {
      tran: [
        ['你懂我的意思吗？', 'Nǐ dǒng wǒ de yìsi ma?', 'Bạn hiểu ý tôi không?'],
        ['那我去帮忙。', 'Nà wǒ qù bāngmáng.', 'Vậy để tôi đi giúp một tay.'],
        ['他有时不吃早饭。', 'Tā yǒushí bù chī zǎofàn.', 'Anh ấy đôi khi không ăn sáng.'],
        ['我已经到家了。', 'Wǒ yǐjīng dào jiā le.', 'Tôi đã về đến nhà rồi.'],
        ['我很想认识她。', 'Wǒ hěn xiǎng rènshi tā.', 'Tôi rất muốn làm quen với cô ấy.'],
        ['你听懂了吗？', 'Nǐ tīngdǒng le ma?', 'Bạn nghe hiểu chưa?']
      ],
      cloze: [],
      order: [
        ['请 介绍 一下 你的 朋友', 'qǐng|jièshào|yíxià|nǐ de|péngyou', '。'],
        ['我 已经 吃饭 了', 'wǒ|yǐjīng|chī fàn|le', '。'],
        ['这个字 是 什么 意思', 'zhège zì|shì|shénme|yìsi', '？']
      ],
      ttran: [
        ['你能帮忙吗？', 'Nǐ néng bāngmáng ma?', 'Bạn có thể giúp một tay không?'],
        ['我已经吃饭了。', 'Wǒ yǐjīng chī fàn le.', 'Tôi đã ăn cơm rồi.'],
        ['我不懂这个字。', 'Wǒ bù dǒng zhège zì.', 'Tôi không hiểu chữ này.'],
        ['这个字是什么意思？', 'Zhège zì shì shénme yìsi?', 'Chữ này có nghĩa là gì?'],
        ['他有时很忙。', 'Tā yǒushí hěn máng.', 'Anh ấy đôi khi rất bận.'],
        ['请介绍一下你的学校。', 'Qǐng jièshào yíxià nǐ de xuéxiào.', 'Hãy giới thiệu một chút về trường của bạn.'],
        ['那我们明天去吧。', 'Nà wǒmen míngtiān qù ba.', 'Vậy ngày mai chúng ta đi nhé.'],
        ['我想吃北京烤鸭。', 'Wǒ xiǎng chī Běijīng Kǎoyā.', 'Tôi muốn ăn vịt quay Bắc Kinh.'],
        ['你什么时候来的？', 'Nǐ shénme shíhou lái de?', 'Bạn đến từ khi nào?'],
        ['他已经回家了。', 'Tā yǐjīng huí jiā le.', 'Anh ấy đã về nhà rồi.'],
        ['我们已经认识了。', 'Wǒmen yǐjīng rènshi le.', 'Chúng tôi đã quen nhau rồi.'],
        ['这是什么意思？', 'Zhè shì shénme yìsi?', 'Cái này nghĩa là gì?'],
        ['我的中文不太好。', 'Wǒ de Zhōngwén bú tài hǎo.', 'Tiếng Trung của tôi không tốt lắm.'],
        ['你是几点到的？', 'Nǐ shì jǐ diǎn dào de?', 'Bạn đến lúc mấy giờ?']
      ],
      tcloze: [
        ['A：你吃饭了吗？ B：我_吃了。', ['已经', '意思', '懂', '介绍'], 'A: Nǐ chī fàn le ma? B: Wǒ ___ chī le.', 'Bạn ăn cơm chưa? Tôi đã ăn rồi.'],
        ['老师，这个字是什么_？', ['意思', '介绍', '帮忙', '旅游'], 'Lǎoshī, zhège zì shì shénme ___?', 'Thưa cô, chữ này có nghĩa là gì?'],
        ['这个字我不_，你可以帮我吗？', ['懂', '次', '接', '给'], 'Zhège zì wǒ bù ___, nǐ kěyǐ bāng wǒ ma?', 'Chữ này tôi không hiểu, bạn giúp tôi được không?'],
        ['我来_一下，这是我的朋友李文。', ['介绍', '旅游', '意思', '已经'], 'Wǒ lái ___ yíxià, zhè shì wǒ de péngyou Lǐ Wén.', 'Để tôi giới thiệu, đây là bạn tôi, Lý Văn.'],
        ['我是昨天晚上到_。', ['的', '次', '懂', '给'], 'Wǒ shì zuótiān wǎnshang dào ___.', 'Tôi đến vào tối hôm qua.'],
        ['他们还不认识，我来给他们_一下。', ['介绍', '旅游', '有时', '已经'], 'Tāmen hái bú rènshi, wǒ lái gěi tāmen ___ yíxià.', 'Họ chưa quen nhau, để tôi giới thiệu cho họ.'],
        ['爸爸_不在家吃晚饭。', ['有时', '意思', '懂', '次'], 'Bàba ___ bú zài jiā chī wǎnfàn.', 'Bố đôi khi không ăn tối ở nhà.'],
        ['A：我今天很忙。 B：_我们明天见吧。', ['那', '懂', '次', '已经'], 'A: Wǒ jīntiān hěn máng. B: ___ wǒmen míngtiān jiàn ba.', 'Hôm nay tôi rất bận. Vậy ngày mai chúng ta gặp nhé.'],
        ['A：今天热吗？ B：不_热。', ['太', '次', '给', '懂'], 'A: Jīntiān rè ma? B: Bú ___ rè.', 'Hôm nay nóng không? Không nóng lắm.']
      ]
    }
  },
  2: {
    1: {
      tran: [],
      cloze: [],
      order: [
        ['这个字 很 好 写', 'zhège zì|hěn|hǎo|xiě', '。'],
        ['他 有 很多 外国 朋友', 'tā|yǒu|hěn duō|wàiguó|péngyou', '。']
      ],
      ttran: [
        ['学校有点儿远。', 'Xuéxiào yǒudiǎnr yuǎn.', 'Trường học hơi xa.'],
        ['我们坐公交车去吧。', 'Wǒmen zuò gōngjiāochē qù ba.', 'Chúng ta đi xe buýt nhé.'],
        ['他想打车去机场。', 'Tā xiǎng dǎchē qù jīchǎng.', 'Anh ấy muốn bắt taxi ra sân bay.'],
        ['我们还是明天去吧。', 'Wǒmen háishi míngtiān qù ba.', 'Chúng ta vẫn nên đi vào ngày mai thì hơn.'],
        ['这个字很好写。', 'Zhège zì hěn hǎo xiě.', 'Chữ này rất dễ viết.'],
        ['教室里有三十多名学生。', 'Jiàoshì li yǒu sānshí duō míng xuéshēng.', 'Trong phòng học có hơn 30 học sinh.'],
        ['我在网上买书。', 'Wǒ zài wǎngshang mǎi shū.', 'Tôi mua sách trên mạng.'],
        ['我有一个外国朋友。', 'Wǒ yǒu yí gè wàiguó péngyou.', 'Tôi có một người bạn nước ngoài.'],
        ['我们学校有很多教室。', 'Wǒmen xuéxiào yǒu hěn duō jiàoshì.', 'Trường chúng tôi có rất nhiều phòng học.'],
        ['车站不太远。', 'Chēzhàn bú tài yuǎn.', 'Bến xe không xa lắm.'],
        ['今天人真多啊！', 'Jīntiān rén zhēn duō a!', 'Hôm nay đông người thật!'],
        ['我们打车回家吧。', 'Wǒmen dǎchē huí jiā ba.', 'Chúng ta bắt taxi về nhà đi.']
      ],
      tcloze: [
        ['今天下雨，我们_打车去吧。', ['还是', '教室', '网上', '车站'], 'Jīntiān xià yǔ, wǒmen ___ dǎchē qù ba.', 'Hôm nay mưa, chúng ta vẫn nên bắt taxi đi thì hơn.'],
        ['我想去，_我今天没有时间。', ['但', '给', '名', '间'], 'Wǒ xiǎng qù, ___ wǒ jīntiān méiyǒu shíjiān.', 'Tôi muốn đi, nhưng hôm nay tôi không có thời gian.'],
        ['我们学校有五百_名学生。', ['多', '间', '啊', '远'], 'Wǒmen xuéxiào yǒu wǔbǎi ___ míng xuéshēng.', 'Trường chúng tôi có hơn 500 học sinh.'],
        ['那个车站太_了，我们打车吧。', ['远', '万', '懂', '名'], 'Nàge chēzhàn tài ___ le, wǒmen dǎchē ba.', 'Bến xe đó xa quá, chúng ta bắt taxi đi.'],
        ['我在_看到了这本书，很便宜。', ['网上', '名', '远', '还是'], 'Wǒ zài ___ kàndào le zhè běn shū, hěn piányi.', 'Tôi thấy quyển sách này trên mạng, rất rẻ.'],
        ['学校有一百多_教室。', ['间', '名', '次', '啊'], 'Xuéxiào yǒu yìbǎi duō ___ jiàoshì.', 'Trường có hơn 100 phòng học.'],
        ['中国真大_！', ['啊', '吗', '间', '万'], 'Zhōngguó zhēn dà ___!', 'Trung Quốc rộng thật!']
      ]
    },
    2: {
      tran: [
        ['别打电话了。', 'Bié dǎ diànhuà le.', 'Đừng gọi điện thoại nữa.'],
        ['你过来看一下。', 'Nǐ guòlái kàn yíxià.', 'Bạn qua đây xem một chút.'],
        ['这是我买的票。', 'Zhè shì wǒ mǎi de piào.', 'Đây là vé tôi mua.']
      ],
      cloze: [
        ['今天太冷了，你_去了。', ['别', '票', '名', '间'], 'Jīntiān tài lěng le, nǐ ___ qù le.', 'Hôm nay lạnh quá, bạn đừng đi nữa.'],
        ['这是我昨天买_书。', ['的', '吗', '吧', '呢'], 'Zhè shì wǒ zuótiān mǎi ___ shū.', 'Đây là quyển sách tôi mua hôm qua.'],
        ['你_一下，我想给你看一个东西。', ['过来', '车站', '外国', '有时'], 'Nǐ ___ yíxià, wǒ xiǎng gěi nǐ kàn yí gè dōngxi.', 'Bạn qua đây một chút, tôi muốn cho bạn xem một thứ.']
      ],
      order: [
        ['这 是 我 买的 电影票', 'zhè|shì|wǒ|mǎi de|diànyǐngpiào', '。'],
        ['你 过来 看 一下', 'nǐ|guòlái|kàn|yíxià', '。'],
        ['这本书 是 妈妈 给我 的', 'zhè běn shū|shì|māma|gěi wǒ|de', '。']
      ],
      ttran: [
        ['别在这儿说话。', 'Bié zài zhèr shuō huà.', 'Đừng nói chuyện ở đây.'],
        ['我已经买票了。', 'Wǒ yǐjīng mǎi piào le.', 'Tôi đã mua vé rồi.'],
        ['他做的菜很好吃。', 'Tā zuò de cài hěn hǎochī.', 'Món anh ấy nấu rất ngon.'],
        ['这是妈妈给我的书。', 'Zhè shì māma gěi wǒ de shū.', 'Đây là quyển sách mẹ cho tôi.'],
        ['今天的电影票很贵。', 'Jīntiān de diànyǐngpiào hěn guì.', 'Vé xem phim hôm nay rất đắt.'],
        ['还是别去了。', 'Háishi bié qù le.', 'Thôi đừng đi nữa.'],
        ['请过来坐。', 'Qǐng guòlái zuò.', 'Mời qua đây ngồi.'],
        ['我想请你看电影。', 'Wǒ xiǎng qǐng nǐ kàn diànyǐng.', 'Tôi muốn mời bạn xem phim.'],
        ['你的票在我这儿。', 'Nǐ de piào zài wǒ zhèr.', 'Vé của bạn ở chỗ tôi.'],
        ['别看电视了。', 'Bié kàn diànshì le.', 'Đừng xem tivi nữa.'],
        ['我买的苹果很好吃。', 'Wǒ mǎi de píngguǒ hěn hǎochī.', 'Táo tôi mua rất ngon.'],
        ['请过来一下。', 'Qǐng guòlái yíxià.', 'Mời qua đây một chút.']
      ],
      tcloze: [
        ['我已经买了电影_，你想去看吗？', ['票', '间', '名', '次'], 'Wǒ yǐjīng mǎi le diànyǐng___, nǐ xiǎng qù kàn ma?', 'Tôi đã mua vé xem phim rồi, bạn có muốn đi xem không?'],
        ['太晚了，别看书_。', ['了', '的', '吗', '名'], 'Tài wǎn le, bié kàn shū ___.', 'Muộn quá rồi, đừng đọc sách nữa.'],
        ['他_的苹果很便宜。', ['卖', '票', '别', '远'], 'Tā ___ de píngguǒ hěn piányi.', 'Táo anh ấy bán rất rẻ.'],
        ['上课了，_说话了。', ['别', '票', '名', '间'], 'Shàngkè le, ___ shuō huà le.', 'Vào học rồi, đừng nói chuyện nữa.'],
        ['你_说了，我知道了。', ['别', '票', '名', '间'], 'Nǐ ___ shuō le, wǒ zhīdào le.', 'Bạn đừng nói nữa, tôi biết rồi.'],
        ['昨天看_电影很好看。', ['的', '吗', '吧', '间'], 'Zuótiān kàn ___ diànyǐng hěn hǎokàn.', 'Bộ phim xem hôm qua rất hay.'],
        ['电影_多少钱？', ['票', '名', '间', '远'], 'Diànyǐng___ duōshao qián?', 'Vé xem phim bao nhiêu tiền?'],
        ['家月，_吃水果吧！', ['过来', '票', '名', '外国'], 'Jiāyuè, ___ chī shuǐguǒ ba!', 'Gia Nguyệt, qua đây ăn hoa quả đi!'],
        ['妈妈买_苹果真好吃。', ['的', '吗', '名', '间'], 'Māma mǎi ___ píngguǒ zhēn hǎochī.', 'Táo mẹ mua ngon thật.'],
        ['还是_去了，外边在下雨。', ['别', '票', '名', '远'], 'Háishi ___ qù le, wàibian zài xià yǔ.', 'Thôi đừng đi nữa, bên ngoài đang mưa.']
      ]
    }
  },
  3: {
    1: {
      tran: [],
      cloze: [],
      order: [
        ['我们 一起 去 看电影 吧', 'wǒmen|yìqǐ|qù|kàn diànyǐng|ba', '。'],
        ['妈妈 还 没 回来 呢', 'māma|hái|méi|huílái|ne', '。']
      ],
      ttran: [
        ['我们一起吃饭吧。', 'Wǒmen yìqǐ chī fàn ba.', 'Chúng ta cùng ăn cơm nhé.'],
        ['妈妈还没回来。', 'Māma hái méi huílái.', 'Mẹ vẫn chưa về.'],
        ['我看完这本书了。', 'Wǒ kànwán zhè běn shū le.', 'Tôi đọc xong quyển sách này rồi.'],
        ['你的中文这么好！', 'Nǐ de Zhōngwén zhème hǎo!', 'Tiếng Trung của bạn giỏi thế!'],
        ['我想出去走走。', 'Wǒ xiǎng chūqù zǒuzou.', 'Tôi muốn ra ngoài đi dạo.'],
        ['饭已经做好了。', 'Fàn yǐjīng zuòhǎo le.', 'Cơm đã nấu xong rồi.'],
        ['爸爸几点回来？', 'Bàba jǐ diǎn huílái?', 'Mấy giờ bố về?'],
        ['我们一起去接他吧。', 'Wǒmen yìqǐ qù jiē tā ba.', 'Chúng ta cùng đi đón anh ấy nhé.'],
        ['工作还没做完。', 'Gōngzuò hái méi zuòwán.', 'Công việc vẫn chưa làm xong.'],
        ['他们一起去上班。', 'Tāmen yìqǐ qù shàngbān.', 'Họ cùng nhau đi làm.'],
        ['你写完了吗？', 'Nǐ xiěwán le ma?', 'Bạn viết xong chưa?'],
        ['今天这么热！', 'Jīntiān zhème rè!', 'Hôm nay nóng thế!']
      ],
      tcloze: [
        ['这本书我已经看_了。', ['完', '这么', '一起', '每'], 'Zhè běn shū wǒ yǐjīng kàn___ le.', 'Quyển sách này tôi đã đọc xong rồi.'],
        ['天气_好，我们出去走走吧。', ['这么', '一起', '自己', '完'], 'Tiānqì ___ hǎo, wǒmen chūqù zǒuzou ba.', 'Thời tiết đẹp thế này, chúng ta ra ngoài đi dạo đi.'],
        ['明天我们_去看电影吧。', ['一起', '这么', '完', '累'], 'Míngtiān wǒmen ___ qù kàn diànyǐng ba.', 'Ngày mai chúng ta cùng đi xem phim nhé.'],
        ['妈妈_了，我们吃饭吧。', ['回来', '一起', '这么', '自己'], 'Māma ___ le, wǒmen chī fàn ba.', 'Mẹ về rồi, chúng ta ăn cơm đi.'],
        ['我和朋友_学中文。', ['一起', '这么', '完', '回来'], 'Wǒ hé péngyou ___ xué Zhōngwén.', 'Tôi và bạn cùng học tiếng Trung.'],
        ['你吃_了吗？', ['完', '这么', '一起', '每'], 'Nǐ chī___ le ma?', 'Bạn ăn xong chưa?'],
        ['今天_冷，别出去了。', ['这么', '一起', '完', '回来'], 'Jīntiān ___ lěng, bié chūqù le.', 'Hôm nay lạnh thế này, đừng ra ngoài nữa.'],
        ['爸爸_了，不在家。', ['出去', '一起', '这么', '每'], 'Bàba ___ le, bú zài jiā.', 'Bố ra ngoài rồi, không có nhà.']
      ]
    },
    2: {
      tran: [],
      cloze: [],
      order: [
        ['我每天 都 很 忙', 'wǒ měi tiān|dōu|hěn|máng', '。'],
        ['他 自己 去 买 水果 了', 'tā|zìjǐ|qù|mǎi|shuǐguǒ|le', '。'],
        ['请 洗 一下 手', 'qǐng|xǐ|yíxià|shǒu', '。']
      ],
      ttran: [
        ['我每天坐公交车上班。', 'Wǒ měi tiān zuò gōngjiāochē shàngbān.', 'Mỗi ngày tôi đi xe buýt đi làm.'],
        ['你为什么不吃？', 'Nǐ wèi shénme bù chī?', 'Tại sao bạn không ăn?'],
        ['他自己做饭。', 'Tā zìjǐ zuò fàn.', 'Anh ấy tự nấu cơm.'],
        ['你去拿杯子吧。', 'Nǐ qù ná bēizi ba.', 'Bạn đi lấy cốc đi.'],
        ['你的中文很不错。', 'Nǐ de Zhōngwén hěn búcuò.', 'Tiếng Trung của bạn khá tốt.'],
        ['我今天太累了。', 'Wǒ jīntiān tài lèi le.', 'Hôm nay tôi mệt quá.'],
        ['你洗手了吗？', 'Nǐ xǐ shǒu le ma?', 'Bạn rửa tay chưa?'],
        ['他送我回家。', 'Tā sòng wǒ huí jiā.', 'Anh ấy đưa tôi về nhà.'],
        ['我想早点儿回去。', 'Wǒ xiǎng zǎo diǎnr huíqù.', 'Tôi muốn về sớm một chút.'],
        ['我每天都喝茶。', 'Wǒ měi tiān dōu hē chá.', 'Ngày nào tôi cũng uống trà.'],
        ['孩子自己去学校。', 'Háizi zìjǐ qù xuéxiào.', 'Đứa bé tự đi đến trường.'],
        ['我送你去车站。', 'Wǒ sòng nǐ qù chēzhàn.', 'Tôi đưa bạn ra bến xe.']
      ],
      tcloze: [
        ['他_天六点起床。', ['每', '自己', '这么', '完'], 'Tā ___ tiān liù diǎn qǐchuáng.', 'Mỗi ngày anh ấy dậy lúc 6 giờ.'],
        ['你昨天_没来学校？', ['为什么', '不错', '累', '每'], 'Nǐ zuótiān ___ méi lái xuéxiào?', 'Hôm qua tại sao bạn không đến trường?'],
        ['妈妈不在家，我_做饭。', ['自己', '每', '手', '完'], 'Māma bú zài jiā, wǒ ___ zuò fàn.', 'Mẹ không ở nhà, tôi tự nấu cơm.'],
        ['吃饭前要洗_。', ['手', '票', '累', '每'], 'Chī fàn qián yào xǐ ___.', 'Trước khi ăn cơm phải rửa tay.'],
        ['工作了一天，他很_。', ['累', '拿', '洗', '送'], 'Gōngzuò le yì tiān, tā hěn ___.', 'Làm việc cả ngày, anh ấy rất mệt.'],
        ['这个杯子要_一下。', ['洗', '累', '手', '每'], 'Zhège bēizi yào ___ yíxià.', 'Cái cốc này cần rửa một chút.'],
        ['我_朋友去车站。', ['送', '累', '每', '手'], 'Wǒ ___ péngyou qù chēzhàn.', 'Tôi đưa bạn ra bến xe.'],
        ['你去_一个杯子过来。', ['拿', '累', '每', '手'], 'Nǐ qù ___ yí gè bēizi guòlái.', 'Bạn đi lấy một cái cốc qua đây.'],
        ['太晚了，我想_了。', ['回去', '每', '手', '自己'], 'Tài wǎn le, wǒ xiǎng ___ le.', 'Muộn quá rồi, tôi muốn về.']
      ]
    }
  }
};
