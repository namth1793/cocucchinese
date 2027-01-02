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
    ],
    3: [
      { word: ['一起', 'yìqǐ', 'cùng nhau'],
        cloze: ['我们_学习吧。', ['一起', '每', '完', '累'], 'Wǒmen ___ xuéxí ba.', 'Chúng ta cùng học đi.'],
        tran: ['我们一起回家吧。', 'Wǒmen yìqǐ huí jiā ba.', 'Chúng ta cùng về nhà đi.'] },
      { word: ['每', 'měi', 'mỗi'],
        cloze: ['爸爸_天都看书。', ['每', '完', '累', '手'], 'Bàba ___ tiān dōu kàn shū.', 'Ngày nào bố cũng đọc sách.'],
        tran: ['我每天学中文。', 'Wǒ měi tiān xué Zhōngwén.', 'Mỗi ngày tôi đều học tiếng Trung.'] },
      { word: ['完', 'wán', 'xong, hết'],
        cloze: ['那本书我还没看_。', ['完', '每', '累', '一起'], 'Nà běn shū wǒ hái méi kàn___.', 'Quyển sách đó tôi vẫn chưa đọc xong.'],
        tran: ['我吃完了。', 'Wǒ chīwán le.', 'Tôi ăn xong rồi.'] },
      { word: ['自己', 'zìjǐ', 'tự mình'],
        cloze: ['孩子会_穿衣服了。', ['自己', '每', '完', '累'], 'Háizi huì ___ chuān yīfu le.', 'Đứa bé biết tự mặc quần áo rồi.'],
        tran: ['我自己去。', 'Wǒ zìjǐ qù.', 'Tôi tự đi.'] },
      { word: ['回来', 'huílái', 'trở về (đây)'],
        cloze: ['爸爸去中国了，下个月_。', ['回来', '一起', '每', '手'], 'Bàba qù Zhōngguó le, xià gè yuè ___.', 'Bố đi Trung Quốc rồi, tháng sau về.'],
        tran: ['你什么时候回来？', 'Nǐ shénme shíhou huílái?', 'Khi nào bạn về?'] },
      { word: ['累', 'lèi', 'mệt'],
        cloze: ['我昨天没睡觉，现在很_。', ['累', '完', '每', '手'], 'Wǒ zuótiān méi shuìjiào, xiànzài hěn ___.', 'Hôm qua tôi không ngủ, bây giờ rất mệt.'],
        tran: ['妈妈太累了。', 'Māma tài lèi le.', 'Mẹ mệt quá.'] },
      { word: ['出去', 'chūqù', 'đi ra ngoài'],
        cloze: ['外边下雨了，别_了。', ['出去', '手', '每', '累'], 'Wàibian xià yǔ le, bié ___ le.', 'Bên ngoài mưa rồi, đừng ra ngoài nữa.'],
        tran: ['我今天不想出去。', 'Wǒ jīntiān bù xiǎng chūqù.', 'Hôm nay tôi không muốn ra ngoài.'] },
      { word: ['为什么', 'wèi shénme', 'tại sao'],
        cloze: ['你_不高兴？', ['为什么', '手', '完', '每'], 'Nǐ ___ bù gāoxìng?', 'Tại sao bạn không vui?'],
        tran: ['他为什么没来？', 'Tā wèi shénme méi lái?', 'Tại sao anh ấy không đến?'] },
      { word: ['洗', 'xǐ', 'rửa, giặt'],
        cloze: ['苹果要_一下再吃。', ['洗', '累', '手', '每'], 'Píngguǒ yào ___ yíxià zài chī.', 'Táo phải rửa một chút rồi hãy ăn.'],
        tran: ['我在洗衣服。', 'Wǒ zài xǐ yīfu.', 'Tôi đang giặt quần áo.'] },
      { word: ['送', 'sòng', 'tặng; đưa, tiễn'],
        cloze: ['这是朋友_我的书。', ['送', '累', '手', '每'], 'Zhè shì péngyou ___ wǒ de shū.', 'Đây là quyển sách bạn tôi tặng tôi.'],
        tran: ['我送你去机场。', 'Wǒ sòng nǐ qù jīchǎng.', 'Tôi đưa bạn ra sân bay.'] }
    ],
    4: [
      { word: ['商场', 'shāngchǎng', 'trung tâm thương mại'],
        cloze: ['这家_是新开的，东西很便宜。', ['商场', '颜色', '书包', '裤子'], 'Zhè jiā ___ shì xīn kāi de, dōngxi hěn piányi.', 'Trung tâm thương mại này mới mở, đồ rất rẻ.'],
        tran: ['我去商场买衣服。', 'Wǒ qù shāngchǎng mǎi yīfu.', 'Tôi đi trung tâm thương mại mua quần áo.'] },
      { word: ['书包', 'shūbāo', 'cặp sách'],
        cloze: ['你的_里有什么？', ['书包', '颜色', '更', '条'], 'Nǐ de ___ li yǒu shénme?', 'Trong cặp của bạn có gì?'],
        tran: ['我的书包是红色的。', 'Wǒ de shūbāo shì hóngsè de.', 'Cặp sách của tôi màu đỏ.'] },
      { word: ['因为', 'yīnwèi', 'bởi vì'],
        cloze: ['_今天下雨，所以我们没出去。', ['因为', '所以', '但', '更'], '___ jīntiān xià yǔ, suǒyǐ wǒmen méi chūqù.', 'Vì hôm nay mưa nên chúng tôi không ra ngoài.'],
        tran: ['因为我很忙。', 'Yīnwèi wǒ hěn máng.', 'Vì tôi rất bận.'] },
      { word: ['颜色', 'yánsè', 'màu sắc'],
        cloze: ['你的新衣服是什么_的？', ['颜色', '商场', '更', '条'], 'Nǐ de xīn yīfu shì shénme ___ de?', 'Quần áo mới của bạn màu gì?'],
        tran: ['这个颜色很好看。', 'Zhège yánsè hěn hǎokàn.', 'Màu này rất đẹp.'] },
      { word: ['裤子', 'kùzi', 'quần'],
        cloze: ['今天很冷，多穿一条_吧。', ['裤子', '书包', '颜色', '商场'], 'Jīntiān hěn lěng, duō chuān yì tiáo ___ ba.', 'Hôm nay rất lạnh, mặc thêm một chiếc quần đi.'],
        tran: ['我买了一条裤子。', 'Wǒ mǎi le yì tiáo kùzi.', 'Tôi mua một chiếc quần rồi.'] },
      { word: ['更', 'gèng', 'càng, hơn nữa'],
        cloze: ['他的中文很好，他姐姐的_好。', ['更', '条', '过', '试'], 'Tā de Zhōngwén hěn hǎo, tā jiějie de ___ hǎo.', 'Tiếng Trung của anh ấy rất tốt, của chị anh ấy còn tốt hơn.'],
        tran: ['我更喜欢喝茶。', 'Wǒ gèng xǐhuan hē chá.', 'Tôi thích uống trà hơn.'] },
      { word: ['试', 'shì', 'thử'],
        cloze: ['我想_一下那件红色的衣服。', ['试', '更', '条', '过'], 'Wǒ xiǎng ___ yíxià nà jiàn hóngsè de yīfu.', 'Tôi muốn thử chiếc áo màu đỏ kia một chút.'],
        tran: ['你试试这个。', 'Nǐ shìshi zhège.', 'Bạn thử cái này đi.'] },
      { word: ['条', 'tiáo', 'lượng từ của quần'],
        cloze: ['那_黑色的裤子是谁的？', ['条', '更', '本', '名'], 'Nà ___ hēisè de kùzi shì shéi de?', 'Chiếc quần màu đen kia là của ai?'],
        tran: ['这条裤子很便宜。', 'Zhè tiáo kùzi hěn piányi.', 'Chiếc quần này rất rẻ.'] },
      { word: ['进去', 'jìnqù', 'đi vào trong'],
        cloze: ['爸爸在商场里，我们_找他吧。', ['进去', '颜色', '更', '条'], 'Bàba zài shāngchǎng li, wǒmen ___ zhǎo tā ba.', 'Bố ở trong trung tâm thương mại, chúng ta vào tìm bố đi.'],
        tran: ['我不想进去。', 'Wǒ bù xiǎng jìnqù.', 'Tôi không muốn vào trong.'] },
      { word: ['红色', 'hóngsè', 'màu đỏ'],
        cloze: ['我不喜欢白色，喜欢_。', ['红色', '更', '条', '进去'], 'Wǒ bù xǐhuan báisè, xǐhuan ___.', 'Tôi không thích màu trắng, thích màu đỏ.'],
        tran: ['我喜欢红色。', 'Wǒ xǐhuan hóngsè.', 'Tôi thích màu đỏ.'] }
    ],
    5: [
      { word: ['等', 'děng', 'đợi'],
        cloze: ['我在商场外边_你。', ['等', '快', '面', '都'], 'Wǒ zài shāngchǎng wàibian ___ nǐ.', 'Tôi đợi bạn ở bên ngoài trung tâm thương mại.'],
        tran: ['谁在等你？', 'Shéi zài děng nǐ?', 'Ai đang đợi bạn?'] },
      { word: ['礼物', 'lǐwù', 'món quà'],
        cloze: ['妈妈，这个_是给你的。', ['礼物', '酒店', '下面', '一会儿'], 'Māma, zhège ___ shì gěi nǐ de.', 'Mẹ ơi, món quà này là cho mẹ.'],
        tran: ['我想送你一个礼物。', 'Wǒ xiǎng sòng nǐ yí gè lǐwù.', 'Tôi muốn tặng bạn một món quà.'] },
      { word: ['准备', 'zhǔnbèi', 'chuẩn bị'],
        cloze: ['明天要去旅游，你_好了吗？', ['准备', '礼物', '跟', '下面'], 'Míngtiān yào qù lǚyóu, nǐ ___ hǎo le ma?', 'Ngày mai đi du lịch, bạn chuẩn bị xong chưa?'],
        tran: ['我们一起准备晚饭吧。', 'Wǒmen yìqǐ zhǔnbèi wǎnfàn ba.', 'Chúng ta cùng chuẩn bị bữa tối nhé.'] },
      { word: ['快', 'kuài', 'nhanh'],
        cloze: ['我们_点儿走吧，要下雨了。', ['快', '等', '跟', '都'], 'Wǒmen ___ diǎnr zǒu ba, yào xià yǔ le.', 'Chúng ta đi nhanh lên, sắp mưa rồi.'],
        tran: ['你快来看！', 'Nǐ kuài lái kàn!', 'Bạn mau đến xem!'] },
      { word: ['奶茶', 'nǎichá', 'trà sữa'],
        cloze: ['我不想喝茶，想喝_。', ['奶茶', '酒店', '礼物', '下面'], 'Wǒ bù xiǎng hē chá, xiǎng hē ___.', 'Tôi không muốn uống trà, muốn uống trà sữa.'],
        tran: ['这杯奶茶很好喝。', 'Zhè bēi nǎichá hěn hǎohē.', 'Cốc trà sữa này rất ngon.'] },
      { word: ['跟', 'gēn', 'cùng với'],
        cloze: ['你_谁一起来的？', ['跟', '走', '都', '快'], 'Nǐ ___ shéi yìqǐ lái de?', 'Bạn đến cùng với ai?'],
        tran: ['我跟他说了。', 'Wǒ gēn tā shuō le.', 'Tôi nói với anh ấy rồi.'] },
      { word: ['走', 'zǒu', 'đi, đi bộ'],
        cloze: ['车站很远，我不想_去。', ['走', '跟', '都', '等'], 'Chēzhàn hěn yuǎn, wǒ bù xiǎng ___ qù.', 'Bến xe rất xa, tôi không muốn đi bộ đến.'],
        tran: ['你几点走？', 'Nǐ jǐ diǎn zǒu?', 'Mấy giờ bạn đi?'] },
      { word: ['下面', 'xiàmiàn', 'bên dưới'],
        cloze: ['书包在椅子_。', ['下面', '一会儿', '下去', '礼物'], 'Shūbāo zài yǐzi ___.', 'Cặp sách ở dưới ghế.'],
        tran: ['他在下面等我。', 'Tā zài xiàmiàn děng wǒ.', 'Anh ấy đợi tôi ở bên dưới.'] },
      { word: ['一会儿', 'yíhuìr', 'một lát'],
        cloze: ['你在这儿坐_，我去买水。', ['一会儿', '下面', '礼物', '准备'], 'Nǐ zài zhèr zuò ___, wǒ qù mǎi shuǐ.', 'Bạn ngồi đây một lát, tôi đi mua nước.'],
        tran: ['我想睡一会儿。', 'Wǒ xiǎng shuì yíhuìr.', 'Tôi muốn ngủ một lát.'] },
      { word: ['酒店', 'jiǔdiàn', 'khách sạn'],
        cloze: ['这次旅游我们住在一家很大的_。', ['酒店', '礼物', '奶茶', '下面'], 'Zhè cì lǚyóu wǒmen zhù zài yì jiā hěn dà de ___.', 'Chuyến du lịch này chúng tôi ở một khách sạn rất lớn.'],
        tran: ['你们住哪家酒店？', 'Nǐmen zhù nǎ jiā jiǔdiàn?', 'Các bạn ở khách sạn nào?'] }
    ],
    6: [
      { word: ['生日', 'shēngrì', 'sinh nhật'],
        cloze: ['今天是奶奶的_，我们去看她吧。', ['生日', '快乐', '床', '鱼'], 'Jīntiān shì nǎinai de ___, wǒmen qù kàn tā ba.', 'Hôm nay là sinh nhật bà, chúng ta đi thăm bà đi.'],
        tran: ['明天是我妈妈的生日。', 'Míngtiān shì wǒ māma de shēngrì.', 'Ngày mai là sinh nhật mẹ tôi.'] },
      { word: ['忘', 'wàng', 'quên'],
        cloze: ['我_了他叫什么名字。', ['忘', '长', '画', '床'], 'Wǒ ___ le tā jiào shénme míngzi.', 'Tôi quên mất anh ấy tên là gì.'],
        tran: ['你别忘了。', 'Nǐ bié wàng le.', 'Bạn đừng quên nhé.'] },
      { word: ['画', 'huà', 'vẽ'],
        cloze: ['她_的小猫很漂亮。', ['画', '长', '床', '鱼'], 'Tā ___ de xiǎo māo hěn piàoliang.', 'Con mèo nhỏ cô ấy vẽ rất đẹp.'],
        tran: ['我喜欢画画。', 'Wǒ xǐhuan huà huà.', 'Tôi thích vẽ.'] },
      { word: ['蛋糕', 'dàngāo', 'bánh kem'],
        cloze: ['我想吃一个小_。', ['蛋糕', '床', '画笔', '生日'], 'Wǒ xiǎng chī yí gè xiǎo ___.', 'Tôi muốn ăn một cái bánh kem nhỏ.'],
        tran: ['这是谁做的蛋糕？', 'Zhè shì shéi zuò de dàngāo?', 'Đây là bánh kem ai làm?'] },
      { word: ['快乐', 'kuàilè', 'vui vẻ'],
        cloze: ['跟你们在一起，我很_。', ['快乐', '打开', '生日', '长'], 'Gēn nǐmen zài yìqǐ, wǒ hěn ___.', 'Ở cùng các bạn, tôi rất vui.'],
        tran: ['他们很快乐。', 'Tāmen hěn kuàilè.', 'Họ rất vui vẻ.'] },
      { word: ['打开', 'dǎkāi', 'mở ra'],
        cloze: ['这是什么？我可以_看看吗？', ['打开', '快乐', '舒服', '忘'], 'Zhè shì shénme? Wǒ kěyǐ ___ kànkan ma?', 'Đây là gì? Tôi có thể mở ra xem không?'],
        tran: ['请打开门。', 'Qǐng dǎkāi mén.', 'Mời mở cửa ra.'] },
      { word: ['鱼', 'yú', 'cá'],
        cloze: ['我们家晚上吃_。', ['鱼', '床', '长', '画'], 'Wǒmen jiā wǎnshang chī ___.', 'Tối nay nhà tôi ăn cá.'],
        tran: ['这条鱼多少钱？', 'Zhè tiáo yú duōshao qián?', 'Con cá này bao nhiêu tiền?'] },
      { word: ['床', 'chuáng', 'giường'],
        cloze: ['她的手机在_上。', ['床', '鱼', '忘', '长'], 'Tā de shǒujī zài ___ shang.', 'Điện thoại của cô ấy ở trên giường.'],
        tran: ['我的床很小。', 'Wǒ de chuáng hěn xiǎo.', 'Giường của tôi rất nhỏ.'] },
      { word: ['舒服', 'shūfu', 'thoải mái, dễ chịu'],
        cloze: ['坐在这儿真_。', ['舒服', '打开', '长', '忘'], 'Zuò zài zhèr zhēn ___.', 'Ngồi ở đây thoải mái thật.'],
        tran: ['我身体不舒服。', 'Wǒ shēntǐ bù shūfu.', 'Người tôi không được khoẻ.'] },
      { word: ['长', 'cháng', 'dài'],
        cloze: ['那条裤子太_了，我不买。', ['长', '鱼', '床', '画'], 'Nà tiáo kùzi tài ___ le, wǒ bù mǎi.', 'Chiếc quần đó dài quá, tôi không mua.'],
        tran: ['这条裤子很长。', 'Zhè tiáo kùzi hěn cháng.', 'Chiếc quần này rất dài.'] }
    ],
    7: [
      { word: ['从', 'cóng', 'từ (nơi chốn, thời gian)'],
        cloze: ['我昨天_北京回来。', ['从', '往', '得', '跑'], 'Wǒ zuótiān ___ Běijīng huílái.', 'Hôm qua tôi từ Bắc Kinh về.'],
        tran: ['他从学校回来了。', 'Tā cóng xuéxiào huílái le.', 'Anh ấy từ trường về rồi.'] },
      { word: ['篮球', 'lánqiú', 'bóng rổ'],
        cloze: ['哥哥打_打得很好。', ['篮球', '爱好', '开始', '得'], 'Gēge dǎ ___ dǎ de hěn hǎo.', 'Anh trai chơi bóng rổ rất giỏi.'],
        tran: ['你喜欢打篮球吗？', 'Nǐ xǐhuan dǎ lánqiú ma?', 'Bạn có thích chơi bóng rổ không?'] },
      { word: ['运动', 'yùndòng', 'thể thao, vận động'],
        cloze: ['医生让我多_。', ['运动', '爱好', '得', '往'], 'Yīshēng ràng wǒ duō ___.', 'Bác sĩ bảo tôi vận động nhiều hơn.'],
        tran: ['我今天没运动。', 'Wǒ jīntiān méi yùndòng.', 'Hôm nay tôi không tập thể dục.'] },
      { word: ['游泳', 'yóuyǒng', 'bơi'],
        cloze: ['太热了，孩子们都去_了。', ['游泳', '爱好', '开始', '得'], 'Tài rè le, háizimen dōu qù ___ le.', 'Nóng quá, bọn trẻ đều đi bơi rồi.'],
        tran: ['弟弟在学游泳。', 'Dìdi zài xué yóuyǒng.', 'Em trai đang học bơi.'] },
      { word: ['爱好', 'àihào', 'sở thích'],
        cloze: ['我有很多_，看书、画画什么的。', ['爱好', '开始', '得', '往'], 'Wǒ yǒu hěn duō ___, kàn shū, huà huà shénmede.', 'Tôi có nhiều sở thích, đọc sách, vẽ tranh, v.v.'],
        tran: ['我的爱好是看书。', 'Wǒ de àihào shì kàn shū.', 'Sở thích của tôi là đọc sách.'] },
      { word: ['开始', 'kāishǐ', 'bắt đầu'],
        cloze: ['我们从第一课_学吧。', ['开始', '爱好', '得', '跑步'], 'Wǒmen cóng dì-yī kè ___ xué ba.', 'Chúng ta bắt đầu học từ bài 1 đi.'],
        tran: ['我们开始吧。', 'Wǒmen kāishǐ ba.', 'Chúng ta bắt đầu thôi.'] },
      { word: ['跑步', 'pǎobù', 'chạy bộ'],
        cloze: ['外边下雨，今天不能_了。', ['跑步', '爱好', '得', '往'], 'Wàibian xià yǔ, jīntiān bù néng ___ le.', 'Bên ngoài mưa, hôm nay không chạy bộ được rồi.'],
        tran: ['我不喜欢跑步。', 'Wǒ bù xǐhuan pǎobù.', 'Tôi không thích chạy bộ.'] },
      { word: ['足球', 'zúqiú', 'bóng đá'],
        cloze: ['星期天我们去踢_吧。', ['足球', '篮球', '爱好', '得'], 'Xīngqītiān wǒmen qù tī ___ ba.', 'Chủ nhật chúng ta đi đá bóng nhé.'],
        tran: ['他爱看足球。', 'Tā ài kàn zúqiú.', 'Anh ấy thích xem bóng đá.'] },
      { word: ['往', 'wǎng', 'hướng về, về phía'],
        cloze: ['车站不远，_前走就到了。', ['往', '从', '得', '踢'], 'Chēzhàn bù yuǎn, ___ qián zǒu jiù dào le.', 'Bến xe không xa, đi về phía trước là đến.'],
        tran: ['请往里走。', 'Qǐng wǎng lǐ zǒu.', 'Mời đi vào trong.'] },
      { word: ['踢', 'tī', 'đá'],
        cloze: ['他的球_得非常好。', ['踢', '从', '往', '爱好'], 'Tā de qiú ___ de fēicháng hǎo.', 'Anh ấy đá bóng rất giỏi.'],
        tran: ['你会踢足球吗？', 'Nǐ huì tī zúqiú ma?', 'Bạn biết đá bóng không?'] }
    ],
    8: [
      { word: ['手表', 'shǒubiǎo', 'đồng hồ đeo tay'],
        cloze: ['这块_是爸爸送我的。', ['手表', '饭馆', '右边', '爱情片'], 'Zhè kuài ___ shì bàba sòng wǒ de.', 'Chiếc đồng hồ này là bố tặng tôi.'],
        tran: ['我没有手表。', 'Wǒ méiyǒu shǒubiǎo.', 'Tôi không có đồng hồ đeo tay.'] },
      { word: ['点', 'diǎn', 'gọi (món ăn)'],
        cloze: ['我们还没_菜呢。', ['点', '花', '比', '记得'], 'Wǒmen hái méi ___ cài ne.', 'Chúng tôi vẫn chưa gọi món.'],
        tran: ['你来点菜吧。', 'Nǐ lái diǎn cài ba.', 'Bạn gọi món đi.'] },
      { word: ['比', 'bǐ', 'so với, hơn'],
        cloze: ['爸爸_妈妈高。', ['比', '更', '很', '点'], 'Bàba ___ māma gāo.', 'Bố cao hơn mẹ.'],
        tran: ['他比我忙。', 'Tā bǐ wǒ máng.', 'Anh ấy bận hơn tôi.'] },
      { word: ['虽然', 'suīrán', 'tuy, mặc dù'],
        cloze: ['_我很累，但是今天很快乐。', ['虽然', '因为', '所以', '但是'], '___ wǒ hěn lèi, dànshì jīntiān hěn kuàilè.', 'Tuy tôi rất mệt nhưng hôm nay rất vui.'],
        tran: ['虽然下雨，但是我想出去。', 'Suīrán xià yǔ, dànshì wǒ xiǎng chūqù.', 'Tuy trời mưa nhưng tôi muốn ra ngoài.'] },
      { word: ['右边', 'yòubian', 'bên phải'],
        cloze: ['左边是我哥哥，_是我弟弟。', ['右边', '手表', '饭馆', '记得'], 'Zuǒbian shì wǒ gēge, ___ shì wǒ dìdi.', 'Bên trái là anh trai tôi, bên phải là em trai tôi.'],
        tran: ['车站在银行右边。', 'Chēzhàn zài yínháng yòubian.', 'Bến xe ở bên phải ngân hàng.'] },
      { word: ['花', 'huā', 'tiêu (tiền, thời gian)'],
        cloze: ['旅游_了我们很多钱。', ['花', '点', '比', '虽然'], 'Lǚyóu ___ le wǒmen hěn duō qián.', 'Đi du lịch tốn của chúng tôi rất nhiều tiền.'],
        tran: ['我花了五十块钱。', 'Wǒ huā le wǔshí kuài qián.', 'Tôi tiêu 50 tệ rồi.'] },
      { word: ['记得', 'jìde', 'nhớ, còn nhớ'],
        cloze: ['你_我们的老师叫什么吗？', ['记得', '手表', '右边', '花'], 'Nǐ ___ wǒmen de lǎoshī jiào shénme ma?', 'Bạn có nhớ giáo viên của chúng ta tên là gì không?'],
        tran: ['我记得你的生日。', 'Wǒ jìde nǐ de shēngrì.', 'Tôi nhớ sinh nhật của bạn.'] },
      { word: ['妻子', 'qīzi', 'vợ'],
        cloze: ['他和_有两个孩子。', ['妻子', '饭馆', '手表', '左边'], 'Tā hé ___ yǒu liǎng gè háizi.', 'Anh ấy và vợ có hai đứa con.'],
        tran: ['我妻子在家。', 'Wǒ qīzi zài jiā.', 'Vợ tôi ở nhà.'] },
      { word: ['有意思', 'yǒu yìsi', 'thú vị, hay'],
        cloze: ['今天的课很_。', ['有意思', '记得', '右边', '爱情片'], 'Jīntiān de kè hěn ___.', 'Buổi học hôm nay rất thú vị.'],
        tran: ['这个电影很有意思。', 'Zhège diànyǐng hěn yǒu yìsi.', 'Bộ phim này rất hay.'] },
      { word: ['饭馆', 'fànguǎn', 'quán ăn'],
        cloze: ['中午我们去_吃吧，我不想做饭。', ['饭馆', '手表', '妻子', '右边'], 'Zhōngwǔ wǒmen qù ___ chī ba, wǒ bù xiǎng zuò fàn.', 'Buổi trưa chúng ta đi quán ăn đi, tôi không muốn nấu cơm.'],
        tran: ['这家饭馆人很多。', 'Zhè jiā fànguǎn rén hěn duō.', 'Quán ăn này rất đông người.'] }
    ],
    9: [
      { word: ['坏', 'huài', 'hỏng'],
        cloze: ['我家的电视_了，不能看。', ['坏', '离', '近', '周'], 'Wǒ jiā de diànshì ___ le, bù néng kàn.', 'Tivi nhà tôi hỏng rồi, không xem được.'],
        tran: ['这个手表坏了。', 'Zhège shǒubiǎo huài le.', 'Chiếc đồng hồ này hỏng rồi.'] },
      { word: ['近', 'jìn', 'gần'],
        cloze: ['坐公交车吧，车站很_。', ['近', '坏', '周', '这样'], 'Zuò gōngjiāochē ba, chēzhàn hěn ___.', 'Đi xe buýt đi, bến xe rất gần.'],
        tran: ['这家商店离我家很近。', 'Zhè jiā shāngdiàn lí wǒ jiā hěn jìn.', 'Cửa hàng này rất gần nhà tôi.'] },
      { word: ['旁边', 'pángbiān', 'bên cạnh'],
        cloze: ['我家_有一个大超市。', ['旁边', '个子', '这样', '咖啡'], 'Wǒ jiā ___ yǒu yí gè dà chāoshì.', 'Bên cạnh nhà tôi có một siêu thị lớn.'],
        tran: ['书店在饭馆旁边。', 'Shūdiàn zài fànguǎn pángbiān.', 'Hiệu sách ở bên cạnh quán ăn.'] },
      { word: ['走路', 'zǒulù', 'đi bộ'],
        cloze: ['公交车没来，我们_去吧。', ['走路', '近', '周', '个子'], 'Gōngjiāochē méi lái, wǒmen ___ qù ba.', 'Xe buýt không đến, chúng ta đi bộ đi.'],
        tran: ['他走路去学校。', 'Tā zǒulù qù xuéxiào.', 'Anh ấy đi bộ đến trường.'] },
      { word: ['离', 'lí', 'cách (khoảng cách)'],
        cloze: ['你家_车站远不远？', ['离', '从', '往', '比'], 'Nǐ jiā ___ chēzhàn yuǎn bu yuǎn?', 'Nhà bạn cách bến xe có xa không?'],
        tran: ['北京离这儿远吗？', 'Běijīng lí zhèr yuǎn ma?', 'Bắc Kinh cách đây có xa không?'] },
      { word: ['周', 'zhōu', 'tuần'],
        cloze: ['下_你有时间来我家吗？', ['周', '近', '坏', '离'], 'Xià ___ nǐ yǒu shíjiān lái wǒ jiā ma?', 'Tuần sau bạn có thời gian đến nhà tôi không?'],
        tran: ['这周我没有课。', 'Zhè zhōu wǒ méiyǒu kè.', 'Tuần này tôi không có tiết học.'] },
      { word: ['咖啡', 'kāfēi', 'cà phê'],
        cloze: ['早上我喜欢喝一杯_。', ['咖啡', '门口', '周', '个子'], 'Zǎoshang wǒ xǐhuan hē yì bēi ___.', 'Buổi sáng tôi thích uống một cốc cà phê.'],
        tran: ['这杯咖啡多少钱？', 'Zhè bēi kāfēi duōshao qián?', 'Cốc cà phê này bao nhiêu tiền?'] },
      { word: ['门口', 'ménkǒu', 'cửa, cổng'],
        cloze: ['爸爸在学校_等我。', ['门口', '个子', '这样', '周'], 'Bàba zài xuéxiào ___ děng wǒ.', 'Bố đợi tôi ở cổng trường.'],
        tran: ['你的朋友在门口。', 'Nǐ de péngyou zài ménkǒu.', 'Bạn của bạn ở ngoài cửa.'] },
      { word: ['个子', 'gèzi', 'vóc dáng, chiều cao'],
        cloze: ['弟弟的_比我高。', ['个子', '门口', '旁边', '咖啡'], 'Dìdi de ___ bǐ wǒ gāo.', 'Em trai cao hơn tôi.'],
        tran: ['妹妹个子不高。', 'Mèimei gèzi bù gāo.', 'Em gái dáng không cao.'] },
      { word: ['这样', 'zhèyàng', 'như thế này, như vậy'],
        cloze: ['你_做不对。', ['这样', '门口', '个子', '近'], 'Nǐ ___ zuò bú duì.', 'Bạn làm như thế này không đúng.'],
        tran: ['这样很好。', 'Zhèyàng hěn hǎo.', 'Như vậy rất tốt.'] }
    ],
    10: [
      { word: ['帮', 'bāng', 'giúp, giúp đỡ'],
        cloze: ['你能_我看一下这个字吗？', ['帮', '错', '笑', '题'], 'Nǐ néng ___ wǒ kàn yíxià zhège zì ma?', 'Bạn xem giúp tôi chữ này được không?'],
        tran: ['谁能帮我？', 'Shéi néng bāng wǒ?', 'Ai có thể giúp tôi?'] },
      { word: ['快要', 'kuàiyào', 'sắp, sắp sửa'],
        cloze: ['我们_下课了，你等我一下。', ['快要', '帮', '错', '笔'], 'Wǒmen ___ xiàkè le, nǐ děng wǒ yíxià.', 'Chúng tôi sắp tan học rồi, bạn đợi tôi một chút.'],
        tran: ['飞机快要到了。', 'Fēijī kuàiyào dào le.', 'Máy bay sắp đến rồi.'] },
      { word: ['考试', 'kǎoshì', 'thi; kỳ thi, bài thi'],
        cloze: ['下周有中文_，我要看书。', ['考试', '本子', '后面', '门'], 'Xià zhōu yǒu Zhōngwén ___, wǒ yào kàn shū.', 'Tuần sau có bài thi tiếng Trung, tôi phải đọc sách.'],
        tran: ['我不喜欢考试。', 'Wǒ bù xǐhuan kǎoshì.', 'Tôi không thích thi.'] },
      { word: ['笑', 'xiào', 'cười'],
        cloze: ['她一看见我就_了。', ['笑', '错', '帮', '题'], 'Tā yí kànjiàn wǒ jiù ___ le.', 'Cô ấy vừa nhìn thấy tôi là cười.'],
        tran: ['爸爸也笑了。', 'Bàba yě xiào le.', 'Bố cũng cười.'] },
      { word: ['错', 'cuò', 'sai, nhầm'],
        cloze: ['对不起，我走_房间了。', ['错', '笑', '帮', '题'], 'Duìbuqǐ, wǒ zǒu___ fángjiān le.', 'Xin lỗi, tôi vào nhầm phòng rồi.'],
        tran: ['你说错了。', 'Nǐ shuōcuò le.', 'Bạn nói sai rồi.'] },
      { word: ['笔', 'bǐ', 'bút'],
        cloze: ['你有_吗？我想写一下他的电话。', ['笔', '门', '后面', '错'], 'Nǐ yǒu ___ ma? Wǒ xiǎng xiě yíxià tā de diànhuà.', 'Bạn có bút không? Tôi muốn ghi số điện thoại của anh ấy.'],
        tran: ['我今天没有笔。', 'Wǒ jīntiān méiyǒu bǐ.', 'Hôm nay tôi không có bút.'] },
      { word: ['后面', 'hòumiàn', 'phía sau'],
        cloze: ['我家在学校_，走路五分钟。', ['后面', '考试', '本子', '笔'], 'Wǒ jiā zài xuéxiào ___, zǒulù wǔ fēnzhōng.', 'Nhà tôi ở phía sau trường, đi bộ 5 phút.'],
        tran: ['你后面是谁？', 'Nǐ hòumiàn shì shéi?', 'Phía sau bạn là ai?'] },
      { word: ['词', 'cí', 'từ, từ ngữ'],
        cloze: ['这个_我不会读。', ['词', '门', '笔', '本子'], 'Zhège ___ wǒ bú huì dú.', 'Từ này tôi không biết đọc.'],
        tran: ['这个词怎么说？', 'Zhège cí zěnme shuō?', 'Từ này nói thế nào?'] },
      { word: ['开学', 'kāixué', 'khai giảng'],
        cloze: ['九月一号_，孩子们都很高兴。', ['开学', '本子', '后面', '错'], 'Jiǔ yuè yī hào ___, háizimen dōu hěn gāoxìng.', 'Ngày 1 tháng 9 khai giảng, bọn trẻ đều rất vui.'],
        tran: ['你们几号开学？', 'Nǐmen jǐ hào kāixué?', 'Ngày mấy các bạn khai giảng?'] },
      { word: ['本子', 'běnzi', 'quyển vở'],
        cloze: ['老师让我们买一个新_。', ['本子', '门', '词', '题'], 'Lǎoshī ràng wǒmen mǎi yí gè xīn ___.', 'Giáo viên bảo chúng tôi mua một quyển vở mới.'],
        tran: ['我的本子在哪儿？', 'Wǒ de běnzi zài nǎr?', 'Vở của tôi ở đâu?'] }
    ],
    11: [
      { word: ['头', 'tóu', 'đầu'],
        cloze: ['我的_很疼，不想吃饭。', ['头', '药', '路上', '最'], 'Wǒ de ___ hěn téng, bù xiǎng chī fàn.', 'Đầu tôi rất đau, không muốn ăn cơm.'],
        tran: ['你洗头了吗？', 'Nǐ xǐ tóu le ma?', 'Bạn gội đầu chưa?'] },
      { word: ['身体', 'shēntǐ', 'cơ thể, sức khoẻ'],
        cloze: ['奶奶_不太好，经常生病。', ['身体', '药', '路上', '最'], 'Nǎinai ___ bú tài hǎo, jīngcháng shēngbìng.', 'Sức khoẻ của bà không tốt lắm, hay bị ốm.'],
        tran: ['你爸爸身体好吗？', 'Nǐ bàba shēntǐ hǎo ma?', 'Bố bạn có khoẻ không?'] },
      { word: ['经常', 'jīngcháng', 'thường xuyên, hay'],
        cloze: ['我们_一起打篮球。', ['经常', '疼', '慢', '最'], 'Wǒmen ___ yìqǐ dǎ lánqiú.', 'Chúng tôi thường xuyên cùng chơi bóng rổ.'],
        tran: ['你经常运动吗？', 'Nǐ jīngcháng yùndòng ma?', 'Bạn có thường xuyên tập thể dục không?'] },
      { word: ['药', 'yào', 'thuốc'],
        cloze: ['你头疼，吃点儿_吧。', ['药', '路上', '时', '身体'], 'Nǐ tóu téng, chī diǎnr ___ ba.', 'Bạn đau đầu, uống ít thuốc đi.'],
        tran: ['这是什么药？', 'Zhè shì shénme yào?', 'Đây là thuốc gì?'] },
      { word: ['慢', 'màn', 'chậm'],
        cloze: ['你说得太快了，_一点儿。', ['慢', '疼', '最', '经常'], 'Nǐ shuō de tài kuài le, ___ yìdiǎnr.', 'Bạn nói nhanh quá, chậm một chút.'],
        tran: ['他吃饭很慢。', 'Tā chī fàn hěn màn.', 'Anh ấy ăn cơm rất chậm.'] },
      { word: ['最', 'zuì', 'nhất'],
        cloze: ['我们家妈妈_忙。', ['最', '药', '时', '头'], 'Wǒmen jiā māma ___ máng.', 'Nhà tôi mẹ bận nhất.'],
        tran: ['你最喜欢哪个？', 'Nǐ zuì xǐhuan nǎge?', 'Bạn thích cái nào nhất?'] },
      { word: ['路上', 'lùshang', 'trên đường, dọc đường'],
        cloze: ['回家的_，他买了一个蛋糕。', ['路上', '身体', '药', '头'], 'Huí jiā de ___, tā mǎi le yí gè dàngāo.', 'Trên đường về nhà, anh ấy mua một cái bánh kem.'],
        tran: ['路上人不多。', 'Lùshang rén bù duō.', 'Trên đường không đông người.'] },
      { word: ['药店', 'yàodiàn', 'hiệu thuốc, nhà thuốc'],
        cloze: ['请问，_在哪儿？我想买药。', ['药店', '身体', '路上', '最'], 'Qǐngwèn, ___ zài nǎr? Wǒ xiǎng mǎi yào.', 'Xin hỏi, hiệu thuốc ở đâu? Tôi muốn mua thuốc.'],
        tran: ['药店还没开门。', 'Yàodiàn hái méi kāi mén.', 'Hiệu thuốc vẫn chưa mở cửa.'] },
      { word: ['疼', 'téng', 'đau'],
        cloze: ['医生，我的手很_。', ['疼', '慢', '药', '最'], 'Yīshēng, wǒ de shǒu hěn ___.', 'Bác sĩ ơi, tay tôi rất đau.'],
        tran: ['你哪儿疼？', 'Nǐ nǎr téng?', 'Bạn đau ở đâu?'] },
      { word: ['动', 'dòng', 'động, cử động'],
        cloze: ['别_，我在给你洗头呢。', ['动', '疼', '慢', '药'], 'Bié ___, wǒ zài gěi nǐ xǐ tóu ne.', 'Đừng cử động, tôi đang gội đầu cho bạn mà.'],
        tran: ['我不想动。', 'Wǒ bù xiǎng dòng.', 'Tôi không muốn cử động.'] }
    ],
    12: [
      { word: ['事情', 'shìqing', 'việc, sự việc'],
        cloze: ['你有什么_就给我打电话。', ['事情', '外面', '地铁', '小时候'], 'Nǐ yǒu shénme ___ jiù gěi wǒ dǎ diànhuà.', 'Bạn có việc gì thì gọi điện cho tôi.'],
        tran: ['今天的事情太多了。', 'Jīntiān de shìqing tài duō le.', 'Hôm nay nhiều việc quá.'] },
      { word: ['地铁', 'dìtiě', 'tàu điện ngầm'],
        cloze: ['坐_去医院很快。', ['地铁', '外面', '事情', '小时候'], 'Zuò ___ qù yīyuàn hěn kuài.', 'Đi tàu điện ngầm đến bệnh viện rất nhanh.'],
        tran: ['你是坐地铁来的吗？', 'Nǐ shì zuò dìtiě lái de ma?', 'Bạn đến bằng tàu điện ngầm à?'] },
      { word: ['外面', 'wàimiàn', 'bên ngoài'],
        cloze: ['_很冷，你多穿点儿衣服。', ['外面', '事情', '地铁', '从小'], '___ hěn lěng, nǐ duō chuān diǎnr yīfu.', 'Bên ngoài rất lạnh, bạn mặc thêm áo vào.'],
        tran: ['外面有很多人。', 'Wàimiàn yǒu hěn duō rén.', 'Bên ngoài có rất nhiều người.'] },
      { word: ['楼', 'lóu', 'toà nhà; tầng lầu'],
        cloze: ['我家在二_，不高。', ['楼', '站', '事情', '晴'], 'Wǒ jiā zài èr ___, bù gāo.', 'Nhà tôi ở tầng hai, không cao.'],
        tran: ['妈妈在楼下等我。', 'Māma zài lóuxià děng wǒ.', 'Mẹ đợi tôi ở dưới nhà.'] },
      { word: ['正', 'zhèng', 'đang'],
        cloze: ['他们_看电视呢。', ['正', '晴', '阴', '楼'], 'Tāmen ___ kàn diànshì ne.', 'Họ đang xem tivi.'],
        tran: ['我正学习呢。', 'Wǒ zhèng xuéxí ne.', 'Tôi đang học.'] },
      { word: ['站', 'zhàn', 'trạm, ga'],
        cloze: ['我们在下一_下车。', ['站', '楼', '晴', '事情'], 'Wǒmen zài xià yí ___ xià chē.', 'Chúng ta xuống xe ở trạm tiếp theo.'],
        tran: ['地铁站远吗？', 'Dìtiězhàn yuǎn ma?', 'Ga tàu điện ngầm có xa không?'] },
      { word: ['晴', 'qíng', 'nắng ráo, quang đãng'],
        cloze: ['昨天下雨，今天天_了。', ['晴', '正', '楼', '站'], 'Zuótiān xià yǔ, jīntiān tiān ___ le.', 'Hôm qua mưa, hôm nay trời nắng rồi.'],
        tran: ['明天是晴天。', 'Míngtiān shì qíngtiān.', 'Ngày mai trời nắng.'] },
      { word: ['小时候', 'xiǎoshíhou', 'hồi nhỏ'],
        cloze: ['我_很喜欢吃蛋糕。', ['小时候', '地铁', '外面', '事情'], 'Wǒ ___ hěn xǐhuan chī dàngāo.', 'Hồi nhỏ tôi rất thích ăn bánh kem.'],
        tran: ['你小时候住在哪儿？', 'Nǐ xiǎoshíhou zhù zài nǎr?', 'Hồi nhỏ bạn sống ở đâu?'] },
      { word: ['阴', 'yīn', 'âm u, nhiều mây'],
        cloze: ['今天天很_，可能要下雪。', ['阴', '正', '楼', '站'], 'Jīntiān tiān hěn ___, kěnéng yào xià xuě.', 'Hôm nay trời rất âm u, có lẽ sắp có tuyết.'],
        tran: ['今天是阴天。', 'Jīntiān shì yīntiān.', 'Hôm nay trời âm u.'] },
      { word: ['从小', 'cóngxiǎo', 'từ nhỏ'],
        cloze: ['她_就喜欢唱歌。', ['从小', '外面', '地铁', '事情'], 'Tā ___ jiù xǐhuan chàng gē.', 'Từ nhỏ cô ấy đã thích ca hát.'],
        tran: ['我从小就喜欢运动。', 'Wǒ cóngxiǎo jiù xǐhuan yùndòng.', 'Từ nhỏ tôi đã thích thể thao.'] }
    ],
    13: [
      { word: ['新年', 'xīnnián', 'năm mới, Tết'],
        cloze: ['_快到了，我要给爸爸买件新衣服。', ['新年', '洗手间', '上网', '班'], '___ kuài dào le, wǒ yào gěi bàba mǎi jiàn xīn yīfu.', 'Năm mới sắp đến rồi, tôi sẽ mua cho bố một cái áo mới.'],
        tran: ['这是我的新年礼物。', 'Zhè shì wǒ de xīnnián lǐwù.', 'Đây là quà năm mới của tôi.'] },
      { word: ['可能', 'kěnéng', 'có thể, có khả năng'],
        cloze: ['他没来上课，_生病了。', ['可能', '上网', '新年', '花'], 'Tā méi lái shàngkè, ___ shēngbìng le.', 'Anh ấy không đến lớp, có thể bị ốm rồi.'],
        tran: ['今天可能会下雨。', 'Jīntiān kěnéng huì xià yǔ.', 'Hôm nay có thể sẽ mưa.'] },
      { word: ['教', 'jiāo', 'dạy'],
        cloze: ['你_我写这个字，好吗？', ['教', '花', '班', '新年'], 'Nǐ ___ wǒ xiě zhège zì, hǎo ma?', 'Bạn dạy tôi viết chữ này được không?'],
        tran: ['妈妈教我做饭。', 'Māma jiāo wǒ zuò fàn.', 'Mẹ dạy tôi nấu ăn.'] },
      { word: ['告诉', 'gàosu', 'nói cho biết, bảo'],
        cloze: ['请_我你的手机号。', ['告诉', '上网', '可能', '洗手间'], 'Qǐng ___ wǒ nǐ de shǒujīhào.', 'Hãy cho tôi biết số điện thoại của bạn.'],
        tran: ['他告诉我他很忙。', 'Tā gàosu wǒ tā hěn máng.', 'Anh ấy nói với tôi là anh ấy rất bận.'] },
      { word: ['里面', 'lǐmiàn', 'bên trong'],
        cloze: ['外面下雨呢，我们在商场_等他吧。', ['里面', '新年', '告诉', '班'], 'Wàimiàn xià yǔ ne, wǒmen zài shāngchǎng ___ děng tā ba.', 'Bên ngoài đang mưa, chúng ta đợi anh ấy ở trong trung tâm thương mại đi.'],
        tran: ['商店里面人很多。', 'Shāngdiàn lǐmiàn rén hěn duō.', 'Trong cửa hàng rất đông người.'] },
      { word: ['班', 'bān', 'lớp'],
        cloze: ['我们_的同学都很爱学习。', ['班', '花', '新年', '上网'], 'Wǒmen ___ de tóngxué dōu hěn ài xuéxí.', 'Các bạn lớp tôi đều rất thích học.'],
        tran: ['他在哪个班？', 'Tā zài nǎge bān?', 'Anh ấy ở lớp nào?'] },
      { word: ['希望', 'xīwàng', 'hy vọng, mong'],
        cloze: ['我_明天是晴天。', ['希望', '告诉', '上网', '新年'], 'Wǒ ___ míngtiān shì qíngtiān.', 'Tôi hy vọng ngày mai trời nắng.'],
        tran: ['我希望你能来。', 'Wǒ xīwàng nǐ néng lái.', 'Tôi hy vọng bạn có thể đến.'] },
      { word: ['上网', 'shàngwǎng', 'lên mạng'],
        cloze: ['爸爸晚上喜欢_看电影。', ['上网', '告诉', '希望', '新年'], 'Bàba wǎnshang xǐhuan ___ kàn diànyǐng.', 'Buổi tối bố thích lên mạng xem phim.'],
        tran: ['这里可以上网吗？', 'Zhèlǐ kěyǐ shàngwǎng ma?', 'Ở đây lên mạng được không?'] },
      { word: ['洗手间', 'xǐshǒujiān', 'nhà vệ sinh'],
        cloze: ['请问，商场里面有_吗？', ['洗手间', '新年', '班', '希望'], 'Qǐngwèn, shāngchǎng lǐmiàn yǒu ___ ma?', 'Xin hỏi, trong trung tâm thương mại có nhà vệ sinh không?'],
        tran: ['洗手间在二楼。', 'Xǐshǒujiān zài èr lóu.', 'Nhà vệ sinh ở tầng hai.'] },
      { word: ['那样', 'nàyàng', 'như thế, như vậy'],
        cloze: ['你_说，他会生气的。', ['那样', '花', '班', '洗手间'], 'Nǐ ___ shuō, tā huì shēngqì de.', 'Bạn nói như vậy, anh ấy sẽ giận đấy.'],
        tran: ['别那样做。', 'Bié nàyàng zuò.', 'Đừng làm như vậy.'] }
    ],
    14: [
      { word: ['包', 'bāo', 'túi, cặp'],
        cloze: ['我的_里有一本书和一个本子。', ['包', '过年', '位', '前面'], 'Wǒ de ___ li yǒu yì běn shū hé yí ge běnzi.', 'Trong túi tôi có một quyển sách và một quyển vở.'],
        tran: ['这个包多少钱？', 'Zhège bāo duōshao qián?', 'Cái túi này bao nhiêu tiền?'] },
      { word: ['房子', 'fángzi', 'nhà, căn nhà'],
        cloze: ['这个_很大，但是离公司太远。', ['房子', '眼睛', '跳舞', '姓'], 'Zhège ___ hěn dà, dànshì lí gōngsī tài yuǎn.', 'Căn nhà này rất rộng nhưng cách công ty quá xa.'],
        tran: ['他们的新房子很漂亮。', 'Tāmen de xīn fángzi hěn piàoliang.', 'Căn nhà mới của họ rất đẹp.'] },
      { word: ['前面', 'qiánmiàn', 'phía trước'],
        cloze: ['你看，_那个人是不是王老师？', ['前面', '过年', '没意思', '位'], 'Nǐ kàn, ___ nàge rén shì bu shì Wáng lǎoshī?', 'Bạn xem, người phía trước kia có phải cô Vương không?'],
        tran: ['商店就在前面。', 'Shāngdiàn jiù zài qiánmiàn.', 'Cửa hàng ở ngay phía trước.'] },
      { word: ['眼睛', 'yǎnjing', 'mắt'],
        cloze: ['你的_怎么红了？', ['眼睛', '房子', '跳舞', '姓'], 'Nǐ de ___ zěnme hóng le?', 'Mắt bạn sao lại đỏ thế?'],
        tran: ['她的眼睛很漂亮。', 'Tā de yǎnjing hěn piàoliang.', 'Mắt cô ấy rất đẹp.'] },
      { word: ['过年', 'guònián', 'ăn Tết, đón năm mới'],
        cloze: ['今年你在哪儿_？', ['过年', '位', '没意思', '前面'], 'Jīnnián nǐ zài nǎr ___?', 'Năm nay bạn ăn Tết ở đâu?'],
        tran: ['我们都回家过年。', 'Wǒmen dōu huí jiā guònián.', 'Chúng tôi đều về nhà ăn Tết.'] },
      { word: ['跳舞', 'tiàowǔ', 'nhảy múa, khiêu vũ'],
        cloze: ['她唱歌唱得好，_也跳得很好。', ['跳舞', '眼睛', '房子', '姓'], 'Tā chàng gē chàng de hǎo, ___ yě tiào de hěn hǎo.', 'Cô ấy hát hay, nhảy cũng rất đẹp.'],
        tran: ['你会跳舞吗？', 'Nǐ huì tiàowǔ ma?', 'Bạn có biết nhảy không?'] },
      { word: ['位', 'wèi', 'vị (lượng từ lịch sự dùng cho người)'],
        cloze: ['那_老师教我们中文。', ['位', '过年', '包', '没意思'], 'Nà ___ lǎoshī jiāo wǒmen Zhōngwén.', 'Vị giáo viên kia dạy chúng tôi tiếng Trung.'],
        tran: ['这位是我的老师。', 'Zhè wèi shì wǒ de lǎoshī.', 'Vị này là giáo viên của tôi.'] },
      { word: ['姓', 'xìng', 'họ, mang họ'],
        cloze: ['请问，您_什么？', ['姓', '眼睛', '房子', '跳舞'], 'Qǐngwèn, nín ___ shénme?', 'Xin hỏi, ngài họ gì?'],
        tran: ['我的老师姓李。', 'Wǒ de lǎoshī xìng Lǐ.', 'Giáo viên của tôi họ Lý.'] },
      { word: ['没意思', 'méi yìsi', 'chán, không thú vị'],
        cloze: ['一个人看电影_，我们一起去吧。', ['没意思', '过年', '前面', '位'], 'Yí ge rén kàn diànyǐng ___, wǒmen yìqǐ qù ba.', 'Xem phim một mình chán lắm, chúng ta cùng đi đi.'],
        tran: ['这本书没意思。', 'Zhè běn shū méi yìsi.', 'Quyển sách này chán lắm.'] },
      { word: ['小孩儿', 'xiǎoháir', 'trẻ con, em bé'],
        cloze: ['那个_在找妈妈呢。', ['小孩儿', '房子', '眼睛', '跳舞'], 'Nàge ___ zài zhǎo māma ne.', 'Đứa bé kia đang tìm mẹ.'],
        tran: ['小孩儿都爱吃蛋糕。', 'Xiǎoháir dōu ài chī dàngāo.', 'Trẻ con đều thích ăn bánh kem.'] }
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
        ['这个字我不_，可以问你吗？', ['懂', '次', '接', '给'], 'Zhège zì wǒ bù ___, kěyǐ wèn nǐ ma?', 'Chữ này tôi không hiểu, tôi hỏi bạn được không?'],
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
        ['这本书是 妈妈 给我 的', 'zhè běn shū shì|māma|gěi wǒ|de', '。']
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
  },
  4: {
    1: {
      tran: [
        ['我没去过北京。', 'Wǒ méi qùguo Běijīng.', 'Tôi chưa từng đến Bắc Kinh.'],
        ['我们进去吧。', 'Wǒmen jìnqù ba.', 'Chúng ta vào trong đi.'],
        ['你试一下这条裤子。', 'Nǐ shì yíxià zhè tiáo kùzi.', 'Bạn thử chiếc quần này đi.']
      ],
      cloze: [],
      order: [
        ['这条 裤子 是 红色 的', 'zhè tiáo|kùzi|shì|hóngsè|de', '。'],
        ['我们 进去 坐 一下 吧', 'wǒmen|jìnqù|zuò|yíxià|ba', '。']
      ],
      ttran: [
        ['我去过那家商场。', 'Wǒ qùguo nà jiā shāngchǎng.', 'Tôi từng đến trung tâm thương mại đó rồi.'],
        ['我没穿过红色的衣服。', 'Wǒ méi chuānguo hóngsè de yīfu.', 'Tôi chưa từng mặc quần áo màu đỏ.'],
        ['我可以试一下吗？', 'Wǒ kěyǐ shì yíxià ma?', 'Tôi có thể thử một chút không?'],
        ['我想买两条裤子。', 'Wǒ xiǎng mǎi liǎng tiáo kùzi.', 'Tôi muốn mua hai chiếc quần.'],
        ['你进去看看吧。', 'Nǐ jìnqù kànkan ba.', 'Bạn vào trong xem đi.'],
        ['我不喜欢白色。', 'Wǒ bù xǐhuan báisè.', 'Tôi không thích màu trắng.'],
        ['你吃过北京烤鸭吗？', 'Nǐ chīguo Běijīng Kǎoyā ma?', 'Bạn từng ăn vịt quay Bắc Kinh chưa?'],
        ['因为太冷了，所以我没出去。', 'Yīnwèi tài lěng le, suǒyǐ wǒ méi chūqù.', 'Vì lạnh quá nên tôi không ra ngoài.'],
        ['这条裤子多少钱？', 'Zhè tiáo kùzi duōshao qián?', 'Chiếc quần này bao nhiêu tiền?'],
        ['他没坐过飞机。', 'Tā méi zuòguo fēijī.', 'Anh ấy chưa từng đi máy bay.'],
        ['那家商场很大。', 'Nà jiā shāngchǎng hěn dà.', 'Trung tâm thương mại đó rất lớn.'],
        ['红色的裤子很好看。', 'Hóngsè de kùzi hěn hǎokàn.', 'Quần màu đỏ rất đẹp.']
      ],
      tcloze: [
        ['我没看_这个电影。', ['过', '条', '试', '所以'], 'Wǒ méi kàn___ zhège diànyǐng.', 'Tôi chưa từng xem bộ phim này.'],
        ['这_裤子太贵了。', ['条', '本', '名', '间'], 'Zhè ___ kùzi tài guì le.', 'Chiếc quần này đắt quá.'],
        ['外边太冷了，我们_吧。', ['进去', '条', '所以', '过'], 'Wàibian tài lěng le, wǒmen ___ ba.', 'Bên ngoài lạnh quá, chúng ta vào trong đi.'],
        ['_他生病了，所以今天没来上班。', ['因为', '所以', '条', '过'], '___ tā shēngbìng le, suǒyǐ jīntiān méi lái shàngbān.', 'Vì anh ấy bị ốm nên hôm nay không đi làm.'],
        ['因为我没有钱，_没买那条裤子。', ['所以', '因为', '条', '过'], 'Yīnwèi wǒ méiyǒu qián, ___ méi mǎi nà tiáo kùzi.', 'Vì tôi không có tiền nên không mua chiếc quần đó.'],
        ['这条裤子很漂亮，我可以_一下吗？', ['试', '条', '过', '因为'], 'Zhè tiáo kùzi hěn piàoliang, wǒ kěyǐ ___ yíxià ma?', 'Chiếc quần này rất đẹp, tôi thử một chút được không?'],
        ['你穿红色的很好看，也试试这条_的吧。', ['白色', '商场', '裤子', '因为'], 'Nǐ chuān hóngsè de hěn hǎokàn, yě shìshi zhè tiáo ___ de ba.', 'Bạn mặc màu đỏ rất đẹp, thử cả chiếc màu trắng này đi.'],
        ['A：你明天可以早点儿来吗？ B：_。', ['没问题', '不客气', '因为', '进去'], 'A: Nǐ míngtiān kěyǐ zǎo diǎnr lái ma? B: ___.', 'Ngày mai bạn đến sớm một chút được không? Không vấn đề gì.']
      ]
    },
    2: {
      tran: [
        ['你过去看看吧。', 'Nǐ guòqù kànkan ba.', 'Bạn qua đó xem đi.'],
        ['这个更便宜。', 'Zhège gèng piányi.', 'Cái này rẻ hơn.'],
        ['我不喜欢黑色。', 'Wǒ bù xǐhuan hēisè.', 'Tôi không thích màu đen.']
      ],
      cloze: [
        ['桌子上的_是我的。', ['书包', '颜色', '过去', '更'], 'Zhuōzi shang de ___ shì wǒ de.', 'Cặp sách trên bàn là của tôi.'],
        ['今天很冷，明天_冷。', ['更', '条', '过', '的'], 'Jīntiān hěn lěng, míngtiān ___ lěng.', 'Hôm nay rất lạnh, ngày mai còn lạnh hơn.'],
        ['这条裤子有几个_？', ['颜色', '书包', '过去', '更'], 'Zhè tiáo kùzi yǒu jǐ gè ___?', 'Chiếc quần này có mấy màu?']
      ],
      order: [
        ['你 喜欢 什么 颜色', 'nǐ|xǐhuan|shénme|yánsè', '？'],
        ['这个 书包 更 漂亮', 'zhège|shūbāo|gèng|piàoliang', '。'],
        ['我们 过去 问 一下 吧', 'wǒmen|guòqù|wèn|yíxià|ba', '。']
      ],
      ttran: [
        ['你的书包很漂亮。', 'Nǐ de shūbāo hěn piàoliang.', 'Cặp sách của bạn rất đẹp.'],
        ['我更喜欢绿色。', 'Wǒ gèng xǐhuan lǜsè.', 'Tôi thích màu xanh lá hơn.'],
        ['这是什么颜色？', 'Zhè shì shénme yánsè?', 'Đây là màu gì?'],
        ['我们过去坐吧。', 'Wǒmen guòqù zuò ba.', 'Chúng ta qua bên đó ngồi đi.'],
        ['黑色的书包是我的。', 'Hēisè de shūbāo shì wǒ de.', 'Cặp sách màu đen là của tôi.'],
        ['我想买一个绿色的书包。', 'Wǒ xiǎng mǎi yí gè lǜsè de shūbāo.', 'Tôi muốn mua một chiếc cặp màu xanh lá.'],
        ['今天更热。', 'Jīntiān gèng rè.', 'Hôm nay nóng hơn.'],
        ['这条裤子是我妈妈的。', 'Zhè tiáo kùzi shì wǒ māma de.', 'Chiếc quần này là của mẹ tôi.'],
        ['你的书包在桌子上。', 'Nǐ de shūbāo zài zhuōzi shang.', 'Cặp sách của bạn ở trên bàn.'],
        ['我不喜欢这个颜色。', 'Wǒ bù xǐhuan zhège yánsè.', 'Tôi không thích màu này.'],
        ['哪个更好吃？', 'Nǎge gèng hǎochī?', 'Cái nào ngon hơn?'],
        ['这是我新买的书包。', 'Zhè shì wǒ xīn mǎi de shūbāo.', 'Đây là chiếc cặp tôi mới mua.']
      ],
      tcloze: [
        ['我的_里有两本书。', ['书包', '颜色', '更', '过去'], 'Wǒ de ___ li yǒu liǎng běn shū.', 'Trong cặp của tôi có hai quyển sách.'],
        ['爸爸在那边，我们_吧。', ['过去', '更', '颜色', '书包'], 'Bàba zài nàbiān, wǒmen ___ ba.', 'Bố ở bên kia, chúng ta qua đó đi.'],
        ['米饭很好吃，包子_好吃。', ['更', '条', '过', '的'], 'Mǐfàn hěn hǎochī, bāozi ___ hǎochī.', 'Cơm rất ngon, bánh bao còn ngon hơn.'],
        ['你喜欢什么_的书包？', ['颜色', '过去', '更', '条'], 'Nǐ xǐhuan shénme ___ de shūbāo?', 'Bạn thích cặp sách màu gì?'],
        ['这个书包是我_，那个是他的。', ['的', '过', '更', '条'], 'Zhège shūbāo shì wǒ ___, nàge shì tā de.', 'Chiếc cặp này là của tôi, chiếc kia là của anh ấy.'],
        ['我不要白色的，我要_的。', ['黑色', '颜色', '更', '过去'], 'Wǒ bú yào báisè de, wǒ yào ___ de.', 'Tôi không lấy cái màu trắng, tôi lấy cái màu đen.'],
        ['那家商场的东西很贵，这家的_贵。', ['更', '过', '条', '颜色'], 'Nà jiā shāngchǎng de dōngxi hěn guì, zhè jiā de ___ guì.', 'Đồ ở trung tâm thương mại kia rất đắt, ở đây còn đắt hơn.'],
        ['那边有很多漂亮的衣服，我_看看。', ['过去', '颜色', '更', '书包'], 'Nàbiān yǒu hěn duō piàoliang de yīfu, wǒ ___ kànkan.', 'Bên kia có nhiều quần áo đẹp, tôi qua xem thử.'],
        ['这几个_，我都喜欢。', ['颜色', '更', '过去', '条'], 'Zhè jǐ gè ___, wǒ dōu xǐhuan.', 'Mấy màu này tôi đều thích.'],
        ['妈妈做_菜最好吃。', ['的', '更', '条', '吗'], 'Māma zuò ___ cài zuì hǎochī.', 'Món mẹ nấu là ngon nhất.']
      ]
    }
  },
  5: {
    1: {
      tran: [
        ['请等我一下。', 'Qǐng děng wǒ yíxià.', 'Xin đợi tôi một chút.'],
        ['爷爷在家吗？', 'Yéye zài jiā ma?', 'Ông có ở nhà không?'],
        ['我准备好了。', 'Wǒ zhǔnbèi hǎo le.', 'Tôi chuẩn bị xong rồi.']
      ],
      cloze: [],
      order: [
        ['我 在 商场 下面 等你', 'wǒ|zài|shāngchǎng|xiàmiàn|děng nǐ', '。'],
        ['请 进来 坐 一会儿', 'qǐng|jìnlái|zuò|yíhuìr', '。']
      ],
      ttran: [
        ['请等一会儿。', 'Qǐng děng yíhuìr.', 'Xin đợi một lát.'],
        ['你快进来吧。', 'Nǐ kuài jìnlái ba.', 'Bạn mau vào đây đi.'],
        ['我们在下面等他。', 'Wǒmen zài xiàmiàn děng tā.', 'Chúng tôi đợi anh ấy ở bên dưới.'],
        ['这是奶奶给我的礼物。', 'Zhè shì nǎinai gěi wǒ de lǐwù.', 'Đây là món quà bà cho tôi.'],
        ['你上来看看。', 'Nǐ shànglái kànkan.', 'Bạn lên đây xem đi.'],
        ['我给爷爷买了礼物。', 'Wǒ gěi yéye mǎi le lǐwù.', 'Tôi mua quà cho ông rồi.'],
        ['奶奶在准备晚饭。', 'Nǎinai zài zhǔnbèi wǎnfàn.', 'Bà đang chuẩn bị bữa tối.'],
        ['他一会儿就来。', 'Tā yíhuìr jiù lái.', 'Lát nữa anh ấy đến ngay.'],
        ['书在桌子下面。', 'Shū zài zhuōzi xiàmiàn.', 'Quyển sách ở dưới bàn.'],
        ['快下来吃饭！', 'Kuài xiàlái chī fàn!', 'Mau xuống đây ăn cơm!'],
        ['谢谢你的礼物。', 'Xièxie nǐ de lǐwù.', 'Cảm ơn món quà của bạn.'],
        ['你等我一会儿。', 'Nǐ děng wǒ yíhuìr.', 'Bạn đợi tôi một lát.']
      ],
      tcloze: [
        ['爷爷、奶奶来了，还给我买了_。', ['礼物', '准备', '下面', '一会儿'], 'Yéye, nǎinai lái le, hái gěi wǒ mǎi le ___.', 'Ông bà đến rồi, còn mua quà cho tôi.'],
        ['我_就到，你等我一下。', ['一会儿', '礼物', '下面', '面'], 'Wǒ ___ jiù dào, nǐ děng wǒ yíxià.', 'Lát nữa tôi đến ngay, bạn đợi tôi một chút.'],
        ['_点儿吧，公交车来了。', ['快', '等', '面', '没事'], '___ diǎnr ba, gōngjiāochē lái le.', 'Nhanh lên một chút, xe buýt đến rồi.'],
        ['小猫在椅子_。', ['下面', '下去', '礼物', '等'], 'Xiǎo māo zài yǐzi ___.', 'Con mèo nhỏ ở dưới ghế.'],
        ['我在_明天上课的东西。', ['准备', '礼物', '下面', '面'], 'Wǒ zài ___ míngtiān shàngkè de dōngxi.', 'Tôi đang chuẩn bị đồ cho buổi học ngày mai.'],
        ['我在三楼，你_找我吧。', ['上来', '上去', '进去', '没事'], 'Wǒ zài sān lóu, nǐ ___ zhǎo wǒ ba.', 'Tôi ở tầng ba, bạn lên đây tìm tôi đi.'],
        ['A：不好意思，我来晚了。 B：_，快坐吧。', ['没事', '礼物', '下面', '准备'], 'A: Bù hǎoyìsi, wǒ lái wǎn le. B: ___, kuài zuò ba.', 'Xin lỗi, tôi đến muộn. Không sao, mau ngồi đi.'],
        ['我们在外边_了他一个小时。', ['等', '面', '快', '礼物'], 'Wǒmen zài wàibian ___ le tā yí gè xiǎoshí.', 'Chúng tôi đã đợi anh ấy ở bên ngoài một tiếng.']
      ]
    },
    2: {
      tran: [
        ['我想喝奶茶。', 'Wǒ xiǎng hē nǎichá.', 'Tôi muốn uống trà sữa.'],
        ['我们走吧。', 'Wǒmen zǒu ba.', 'Chúng ta đi thôi.'],
        ['我们的酒店不远。', 'Wǒmen de jiǔdiàn bù yuǎn.', 'Khách sạn của chúng tôi không xa.']
      ],
      cloze: [
        ['我们住的_很漂亮。', ['酒店', '奶茶', '跟', '走'], 'Wǒmen zhù de ___ hěn piàoliang.', 'Khách sạn chúng tôi ở rất đẹp.'],
        ['你可以_我一起去吗？', ['跟', '走', '都', '酒店'], 'Nǐ kěyǐ ___ wǒ yìqǐ qù ma?', 'Bạn có thể đi cùng tôi không?'],
        ['学校不远，我们_去吧。', ['走', '跟', '酒店', '奶茶'], 'Xuéxiào bù yuǎn, wǒmen ___ qù ba.', 'Trường không xa, chúng ta đi bộ đến đi.']
      ],
      order: [
        ['我跟 朋友 一起 去 旅游', 'wǒ gēn|péngyou|yìqǐ|qù|lǚyóu', '。'],
        ['她 是 走 回酒店 的', 'tā|shì|zǒu|huí jiǔdiàn|de', '。'],
        ['都 九点了 快 起床 吧', 'dōu|jiǔ diǎn le|kuài|qǐchuáng|ba', '。']
      ],
      ttran: [
        ['你跟我一起去吧。', 'Nǐ gēn wǒ yìqǐ qù ba.', 'Bạn đi cùng tôi nhé.'],
        ['都十点了，快睡觉吧。', 'Dōu shí diǎn le, kuài shuìjiào ba.', 'Đã 10 giờ rồi, mau ngủ đi.'],
        ['这家酒店很贵。', 'Zhè jiā jiǔdiàn hěn guì.', 'Khách sạn này rất đắt.'],
        ['我没喝过奶茶。', 'Wǒ méi hēguo nǎichá.', 'Tôi chưa từng uống trà sữa.'],
        ['我们走回家吧。', 'Wǒmen zǒu huí jiā ba.', 'Chúng ta đi bộ về nhà đi.'],
        ['奶茶多少钱一杯？', 'Nǎichá duōshao qián yì bēi?', 'Trà sữa bao nhiêu tiền một cốc?'],
        ['我跟妈妈去商场。', 'Wǒ gēn māma qù shāngchǎng.', 'Tôi đi trung tâm thương mại với mẹ.'],
        ['他已经走了。', 'Tā yǐjīng zǒu le.', 'Anh ấy đã đi rồi.'],
        ['他们住在酒店。', 'Tāmen zhù zài jiǔdiàn.', 'Họ ở khách sạn.'],
        ['这是我自己做的。', 'Zhè shì wǒ zìjǐ zuò de.', 'Cái này là tôi tự làm.'],
        ['我们是走来的。', 'Wǒmen shì zǒu lái de.', 'Chúng tôi đi bộ đến.'],
        ['酒店在商场前边。', 'Jiǔdiàn zài shāngchǎng qiánbian.', 'Khách sạn ở phía trước trung tâm thương mại.']
      ],
      tcloze: [
        ['我想_你说一下。', ['跟', '走', '都', '酒店'], 'Wǒ xiǎng ___ nǐ shuō yíxià.', 'Tôi muốn nói với bạn một chút.'],
        ['太晚了，我们住_吧。', ['酒店', '奶茶', '跟', '走'], 'Tài wǎn le, wǒmen zhù ___ ba.', 'Muộn quá rồi, chúng ta ở khách sạn đi.'],
        ['_十一点了，你怎么还不睡觉？', ['都', '跟', '走', '过'], '___ shíyī diǎn le, nǐ zěnme hái bú shuìjiào?', 'Đã 11 giờ rồi, sao bạn còn chưa ngủ?'],
        ['请给我一杯_。', ['奶茶', '酒店', '商场', '礼物'], 'Qǐng gěi wǒ yì bēi ___.', 'Cho tôi xin một cốc trà sữa.'],
        ['他不在这儿，他已经_了。', ['走', '跟', '都', '酒店'], 'Tā bú zài zhèr, tā yǐjīng ___ le.', 'Anh ấy không ở đây, anh ấy đã đi rồi.'],
        ['没有公交车，我是_来的。', ['走', '跟', '都', '奶茶'], 'Méiyǒu gōngjiāochē, wǒ shì ___ lái de.', 'Không có xe buýt, tôi đi bộ đến.'],
        ['我_妈妈学做菜。', ['跟', '走', '都', '过'], 'Wǒ ___ māma xué zuò cài.', 'Tôi học nấu ăn với mẹ.'],
        ['_三月了，天气还这么冷。', ['都', '跟', '走', '过'], '___ sān yuè le, tiānqì hái zhème lěng.', 'Đã tháng 3 rồi mà trời vẫn lạnh thế này.'],
        ['A：请喝茶，吃水果。 B：您太_了！', ['客气', '奶茶', '跟', '走'], 'A: Qǐng hē chá, chī shuǐguǒ. B: Nín tài ___ le!', 'Mời uống trà, ăn hoa quả. Chị khách sáo quá!'],
        ['这杯_是谁的？真好喝。', ['奶茶', '酒店', '礼物', '书包'], 'Zhè bēi ___ shì shéi de? Zhēn hǎohē.', 'Cốc trà sữa này của ai? Ngon thật.']
      ]
    }
  },
  6: {
    1: {
      tran: [
        ['今天是我的生日。', 'Jīntiān shì wǒ de shēngrì.', 'Hôm nay là sinh nhật của tôi.'],
        ['我忘了他的名字。', 'Wǒ wàng le tā de míngzi.', 'Tôi quên tên anh ấy rồi.'],
        ['你会画画吗？', 'Nǐ huì huà huà ma?', 'Bạn biết vẽ không?']
      ],
      cloze: [],
      order: [
        ['妈妈 在 给我 做 蛋糕', 'māma|zài|gěi wǒ|zuò|dàngāo', '。'],
        ['我 忘了 买 画笔', 'wǒ|wàng le|mǎi|huàbǐ', '。']
      ],
      ttran: [
        ['我忘了买蛋糕。', 'Wǒ wàng le mǎi dàngāo.', 'Tôi quên mua bánh kem rồi.'],
        ['你的生日是几月几号？', 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', 'Sinh nhật của bạn là ngày mấy tháng mấy?'],
        ['这是我画的。', 'Zhè shì wǒ huà de.', 'Cái này là tôi vẽ.'],
        ['请打开书。', 'Qǐng dǎkāi shū.', 'Mời mở sách ra.'],
        ['爷爷，生日快乐！', 'Yéye, shēngrì kuàilè!', 'Ông ơi, chúc mừng sinh nhật!'],
        ['我今天很快乐。', 'Wǒ jīntiān hěn kuàilè.', 'Hôm nay tôi rất vui.'],
        ['这个蛋糕太大了。', 'Zhège dàngāo tài dà le.', 'Cái bánh kem này to quá.'],
        ['画笔在桌子上。', 'Huàbǐ zài zhuōzi shang.', 'Bút vẽ ở trên bàn.'],
        ['别忘了给我打电话。', 'Bié wàng le gěi wǒ dǎ diànhuà.', 'Đừng quên gọi điện cho tôi.'],
        ['你打开看一下。', 'Nǐ dǎkāi kàn yíxià.', 'Bạn mở ra xem một chút.'],
        ['他送我一个生日蛋糕。', 'Tā sòng wǒ yí gè shēngrì dàngāo.', 'Anh ấy tặng tôi một chiếc bánh sinh nhật.'],
        ['谁的画最漂亮？', 'Shéi de huà zuì piàoliang?', 'Tranh của ai đẹp nhất?']
      ],
      tcloze: [
        ['我的_是十月一号。', ['生日', '快乐', '画笔', '蛋糕'], 'Wǒ de ___ shì shí yuè yī hào.', 'Sinh nhật của tôi là ngày 1 tháng 10.'],
        ['我_了今天要上课。', ['忘', '画', '打开', '快乐'], 'Wǒ ___ le jīntiān yào shàngkè.', 'Tôi quên mất hôm nay phải đi học.'],
        ['房间里太热了，你_门吧。', ['打开', '忘', '画', '快乐'], 'Fángjiān li tài rè le, nǐ ___ mén ba.', 'Trong phòng nóng quá, bạn mở cửa ra đi.'],
        ['弟弟喜欢画画，我送他_。', ['画笔', '生日', '快乐', '忘'], 'Dìdi xǐhuan huà huà, wǒ sòng tā ___.', 'Em trai thích vẽ, tôi tặng em bút vẽ.'],
        ['这个_真好吃，是你自己做的吗？', ['蛋糕', '画笔', '生日', '礼物'], 'Zhège ___ zhēn hǎochī, shì nǐ zìjǐ zuò de ma?', 'Cái bánh kem này ngon thật, bạn tự làm à?'],
        ['我们买了苹果、鸡蛋_。', ['什么的', '快乐', '生日', '打开'], 'Wǒmen mǎi le píngguǒ, jīdàn ___.', 'Chúng tôi mua táo, trứng gà, v.v.'],
        ['孩子们都很_。', ['快乐', '生日', '打开', '什么的'], 'Háizimen dōu hěn ___.', 'Bọn trẻ đều rất vui.'],
        ['妹妹_了一个穿红衣服的人。', ['画', '生日', '快乐', '什么的'], 'Mèimei ___ le yí gè chuān hóng yīfu de rén.', 'Em gái vẽ một người mặc áo đỏ.']
      ]
    },
    2: {
      tran: [
        ['我不吃肉。', 'Wǒ bù chī ròu.', 'Tôi không ăn thịt.'],
        ['这条裤子太长了。', 'Zhè tiáo kùzi tài cháng le.', 'Chiếc quần này dài quá.'],
        ['我今天不舒服。', 'Wǒ jīntiān bù shūfu.', 'Hôm nay tôi không khoẻ.']
      ],
      cloze: [
        ['爸爸喜欢吃_，妈妈喜欢吃肉。', ['鱼', '床', '长', '地'], 'Bàba xǐhuan chī ___, māma xǐhuan chī ròu.', 'Bố thích ăn cá, mẹ thích ăn thịt.'],
        ['这条裤子太_了，弟弟不能穿。', ['长', '鱼', '肉', '床'], 'Zhè tiáo kùzi tài ___ le, dìdi bù néng chuān.', 'Chiếc quần này dài quá, em trai không mặc được.'],
        ['孩子们高高兴兴_去学校了。', ['地', '得', '的', '吗'], 'Háizimen gāogāoxìngxìng ___ qù xuéxiào le.', 'Bọn trẻ vui vẻ đi đến trường.']
      ],
      order: [
        ['他 高高兴兴 地 回家 了', 'tā|gāogāoxìngxìng|de|huí jiā|le', '。'],
        ['你 想 怎么 过生日', 'nǐ|xiǎng|zěnme|guò shēngrì', '？'],
        ['新买的 床 很 舒服', 'xīn mǎi de|chuáng|hěn|shūfu', '。']
      ],
      ttran: [
        ['我喜欢吃鱼。', 'Wǒ xǐhuan chī yú.', 'Tôi thích ăn cá.'],
        ['你的床很舒服。', 'Nǐ de chuáng hěn shūfu.', 'Giường của bạn rất thoải mái.'],
        ['你哪儿不舒服？', 'Nǐ nǎr bù shūfu?', 'Bạn khó chịu ở đâu?'],
        ['他已经上床了。', 'Tā yǐjīng shàng chuáng le.', 'Anh ấy đã lên giường rồi.'],
        ['今年你怎么过生日？', 'Jīnnián nǐ zěnme guò shēngrì?', 'Năm nay bạn đón sinh nhật thế nào?'],
        ['衣服在床上。', 'Yīfu zài chuáng shang.', 'Quần áo ở trên giường.'],
        ['这件衣服有点儿长。', 'Zhè jiàn yīfu yǒudiǎnr cháng.', 'Chiếc áo này hơi dài.'],
        ['鱼做好了吗？', 'Yú zuòhǎo le ma?', 'Cá nấu xong chưa?'],
        ['我今天想吃肉。', 'Wǒ jīntiān xiǎng chī ròu.', 'Hôm nay tôi muốn ăn thịt.'],
        ['孩子们高兴地回家了。', 'Háizimen gāoxìng de huí jiā le.', 'Bọn trẻ vui vẻ về nhà.'],
        ['我们在家过生日。', 'Wǒmen zài jiā guò shēngrì.', 'Chúng tôi đón sinh nhật ở nhà.'],
        ['这条鱼真大！', 'Zhè tiáo yú zhēn dà!', 'Con cá này to thật!']
      ],
      tcloze: [
        ['你多吃点儿_，少吃肉。', ['鱼', '床', '长', '地'], 'Nǐ duō chī diǎnr ___, shǎo chī ròu.', 'Bạn ăn nhiều cá một chút, ăn ít thịt thôi.'],
        ['我今天有点儿不_，想去医院。', ['舒服', '长', '床', '肉'], 'Wǒ jīntiān yǒudiǎnr bù ___, xiǎng qù yīyuàn.', 'Hôm nay tôi hơi khó chịu, muốn đi bệnh viện.'],
        ['小狗在_下面睡觉。', ['床', '鱼', '肉', '长'], 'Xiǎo gǒu zài ___ xiàmiàn shuìjiào.', 'Con chó nhỏ ngủ dưới gầm giường.'],
        ['她_生日的时候，朋友们都来了。', ['过', '打', '开', '长'], 'Tā ___ shēngrì de shíhou, péngyoumen dōu lái le.', 'Lúc cô ấy đón sinh nhật, bạn bè đều đến.'],
        ['他高高兴兴_走了。', ['地', '的', '得', '吗'], 'Tā gāogāoxìngxìng ___ zǒu le.', 'Anh ấy vui vẻ ra về.'],
        ['我不太喜欢吃_，喜欢吃鱼。', ['肉', '床', '长', '地'], 'Wǒ bú tài xǐhuan chī ___, xǐhuan chī yú.', 'Tôi không thích ăn thịt lắm, thích ăn cá.'],
        ['这条裤子很漂亮，但有点儿_。', ['长', '鱼', '床', '地'], 'Zhè tiáo kùzi hěn piàoliang, dàn yǒudiǎnr ___.', 'Chiếc quần này rất đẹp, nhưng hơi dài.'],
        ['九点了，快_睡觉吧。', ['上床', '打开', '舒服', '忘'], 'Jiǔ diǎn le, kuài ___ shuìjiào ba.', '9 giờ rồi, mau lên giường ngủ đi.'],
        ['坐飞机很_，我不累。', ['舒服', '肉', '床', '地'], 'Zuò fēijī hěn ___, wǒ bú lèi.', 'Đi máy bay rất thoải mái, tôi không mệt.'],
        ['孩子们早早_起床了。', ['地', '的', '得', '过'], 'Háizimen zǎozǎo ___ qǐchuáng le.', 'Bọn trẻ dậy từ sớm.']
      ]
    }
  },
  7: {
    1: {
      tran: [
        ['我会打篮球。', 'Wǒ huì dǎ lánqiú.', 'Tôi biết chơi bóng rổ.'],
        ['你从哪儿来？', 'Nǐ cóng nǎr lái?', 'Bạn từ đâu đến?'],
        ['他跑得很快。', 'Tā pǎo de hěn kuài.', 'Anh ấy chạy rất nhanh.']
      ],
      cloze: [],
      order: [
        ['我们 去 学校 打 篮球', 'wǒmen|qù|xuéxiào|dǎ|lánqiú', '。'],
        ['他每天 从 学校 跑 回家', 'tā měi tiān|cóng|xuéxiào|pǎo|huí jiā', '。']
      ],
      ttran: [
        ['你每天都运动吗？', 'Nǐ měi tiān dōu yùndòng ma?', 'Ngày nào bạn cũng tập thể dục à?'],
        ['我不会踢足球。', 'Wǒ bú huì tī zúqiú.', 'Tôi không biết đá bóng.'],
        ['我从中国来。', 'Wǒ cóng Zhōngguó lái.', 'Tôi đến từ Trung Quốc.'],
        ['你往前走。', 'Nǐ wǎng qián zǒu.', 'Bạn đi về phía trước.'],
        ['他中文说得很好。', 'Tā Zhōngwén shuō de hěn hǎo.', 'Anh ấy nói tiếng Trung rất giỏi.'],
        ['我哥哥爱打篮球。', 'Wǒ gēge ài dǎ lánqiú.', 'Anh trai tôi thích chơi bóng rổ.'],
        ['他们在踢球。', 'Tāmen zài tī qiú.', 'Họ đang đá bóng.'],
        ['别在教室里跑。', 'Bié zài jiàoshì li pǎo.', 'Đừng chạy trong phòng học.'],
        ['我吃得太多了。', 'Wǒ chī de tài duō le.', 'Tôi ăn nhiều quá.'],
        ['我想买一个足球。', 'Wǒ xiǎng mǎi yí gè zúqiú.', 'Tôi muốn mua một quả bóng đá.'],
        ['你昨天睡得好吗？', 'Nǐ zuótiān shuì de hǎo ma?', 'Hôm qua bạn ngủ ngon không?'],
        ['我们一起去打球吧。', 'Wǒmen yìqǐ qù dǎ qiú ba.', 'Chúng ta cùng đi chơi bóng nhé.']
      ],
      tcloze: [
        ['我_家里走到学校要十分钟。', ['从', '往', '得', '打'], 'Wǒ ___ jiā li zǒu dào xuéxiào yào shí fēnzhōng.', 'Tôi đi bộ từ nhà đến trường mất 10 phút.'],
        ['你_前看，那就是我们学校。', ['往', '从', '得', '踢'], 'Nǐ ___ qián kàn, nà jiù shì wǒmen xuéxiào.', 'Bạn nhìn về phía trước, đó chính là trường chúng tôi.'],
        ['她唱歌唱_很好听。', ['得', '的', '地', '了'], 'Tā chàng gē chàng ___ hěn hǎotīng.', 'Cô ấy hát rất hay.'],
        ['小狗_得真快！', ['跑', '打', '往', '从'], 'Xiǎo gǒu ___ de zhēn kuài!', 'Con chó nhỏ chạy nhanh thật!'],
        ['弟弟在外边_足球呢。', ['踢', '从', '跑', '往'], 'Dìdi zài wàibian ___ zúqiú ne.', 'Em trai đang đá bóng ở bên ngoài.'],
        ['我每天都_一个小时。', ['运动', '篮球', '足球', '球'], 'Wǒ měi tiān dōu ___ yí gè xiǎoshí.', 'Ngày nào tôi cũng tập thể dục một tiếng.'],
        ['我们学校有很多人打_。', ['篮球', '运动', '跑', '往'], 'Wǒmen xuéxiào yǒu hěn duō rén dǎ ___.', 'Trường chúng tôi có rất nhiều người chơi bóng rổ.'],
        ['这本书是_网上买的。', ['从', '往', '得', '跑'], 'Zhè běn shū shì ___ wǎngshang mǎi de.', 'Quyển sách này mua từ trên mạng.']
      ]
    },
    2: {
      tran: [
        ['我不会游泳。', 'Wǒ bú huì yóuyǒng.', 'Tôi không biết bơi.'],
        ['你的爱好是什么？', 'Nǐ de àihào shì shénme?', 'Sở thích của bạn là gì?'],
        ['电影开始了吗？', 'Diànyǐng kāishǐ le ma?', 'Phim bắt đầu chưa?']
      ],
      cloze: [
        ['我每天早上去学校_。', ['跑步', '爱好', '开始', '得'], 'Wǒ měi tiān zǎoshang qù xuéxiào ___.', 'Mỗi sáng tôi đến trường chạy bộ.'],
        ['我的_是画画。', ['爱好', '游泳', '开始', '跑步'], 'Wǒ de ___ shì huà huà.', 'Sở thích của tôi là vẽ.'],
        ['电影几点_？', ['开始', '爱好', '游泳', '跑步'], 'Diànyǐng jǐ diǎn ___?', 'Mấy giờ phim bắt đầu?']
      ],
      order: [
        ['你 有 什么 爱好', 'nǐ|yǒu|shénme|àihào', '？'],
        ['我们现在 开始 上课 吧', 'wǒmen xiànzài|kāishǐ|shàngkè|ba', '。'],
        ['我 想 跟你 学 游泳', 'wǒ|xiǎng|gēn nǐ|xué|yóuyǒng', '。']
      ],
      ttran: [
        ['我喜欢游泳。', 'Wǒ xǐhuan yóuyǒng.', 'Tôi thích bơi.'],
        ['他每天跑步。', 'Tā měi tiān pǎobù.', 'Ngày nào anh ấy cũng chạy bộ.'],
        ['我没有什么爱好。', 'Wǒ méiyǒu shénme àihào.', 'Tôi không có sở thích gì.'],
        ['你游得真快！', 'Nǐ yóu de zhēn kuài!', 'Bạn bơi nhanh thật!'],
        ['我们几点开始？', 'Wǒmen jǐ diǎn kāishǐ?', 'Mấy giờ chúng ta bắt đầu?'],
        ['你会游泳吗？', 'Nǐ huì yóuyǒng ma?', 'Bạn biết bơi không?'],
        ['我开始学中文了。', 'Wǒ kāishǐ xué Zhōngwén le.', 'Tôi bắt đầu học tiếng Trung rồi.'],
        ['她跑步跑得很快。', 'Tā pǎobù pǎo de hěn kuài.', 'Cô ấy chạy bộ rất nhanh.'],
        ['我们去游泳吧。', 'Wǒmen qù yóuyǒng ba.', 'Chúng ta đi bơi đi.'],
        ['看电影是我的爱好。', 'Kàn diànyǐng shì wǒ de àihào.', 'Xem phim là sở thích của tôi.'],
        ['开始上课了。', 'Kāishǐ shàngkè le.', 'Bắt đầu vào học rồi.'],
        ['太冷了，别去游泳了。', 'Tài lěng le, bié qù yóuyǒng le.', 'Lạnh quá, đừng đi bơi nữa.']
      ],
      tcloze: [
        ['今天很热，我们去_吧。', ['游泳', '爱好', '开始', '得'], 'Jīntiān hěn rè, wǒmen qù ___ ba.', 'Hôm nay rất nóng, chúng ta đi bơi đi.'],
        ['你有什么_？我喜欢画画。', ['爱好', '开始', '跑步', '游'], 'Nǐ yǒu shénme ___? Wǒ xǐhuan huà huà.', 'Bạn có sở thích gì? Tôi thích vẽ.'],
        ['八点了，我们_吃饭吧。', ['开始', '爱好', '游泳', '得'], 'Bā diǎn le, wǒmen ___ chī fàn ba.', '8 giờ rồi, chúng ta bắt đầu ăn cơm đi.'],
        ['他每天_半个小时。', ['跑步', '爱好', '开始', '得'], 'Tā měi tiān ___ bàn gè xiǎoshí.', 'Ngày nào anh ấy cũng chạy bộ nửa tiếng.'],
        ['她游泳游_很好。', ['得', '的', '地', '了'], 'Tā yóuyǒng yóu ___ hěn hǎo.', 'Cô ấy bơi rất giỏi.'],
        ['小鱼_得很快。', ['游', '跑', '踢', '打'], 'Xiǎo yú ___ de hěn kuài.', 'Con cá nhỏ bơi rất nhanh.'],
        ['我从明天_每天跑步。', ['开始', '爱好', '游泳', '得'], 'Wǒ cóng míngtiān ___ měi tiān pǎobù.', 'Từ ngày mai tôi bắt đầu chạy bộ mỗi ngày.'],
        ['我爸爸的_是打篮球。', ['爱好', '开始', '得', '游'], 'Wǒ bàba de ___ shì dǎ lánqiú.', 'Sở thích của bố tôi là chơi bóng rổ.'],
        ['他说中文说_真好。', ['得', '的', '地', '了'], 'Tā shuō Zhōngwén shuō ___ zhēn hǎo.', 'Anh ấy nói tiếng Trung giỏi thật.'],
        ['我不会_，不能下水。', ['游泳', '爱好', '开始', '得'], 'Wǒ bú huì ___, bù néng xià shuǐ.', 'Tôi không biết bơi, không xuống nước được.']
      ]
    }
  },
  8: {
    1: {
      tran: [
        ['我比你大。', 'Wǒ bǐ nǐ dà.', 'Tôi lớn hơn bạn.'],
        ['你的手表很漂亮。', 'Nǐ de shǒubiǎo hěn piàoliang.', 'Đồng hồ của bạn rất đẹp.'],
        ['这本书很有意思。', 'Zhè běn shū hěn yǒu yìsi.', 'Quyển sách này rất thú vị.']
      ],
      cloze: [],
      order: [
        ['我 不 记得 他的 名字 了', 'wǒ|bú|jìde|tā de|míngzi|le', '。'],
        ['我觉得 看书 比看电视 有意思', 'wǒ juéde|kàn shū|bǐ kàn diànshì|yǒu yìsi', '。']
      ],
      ttran: [
        ['我哥哥比我忙。', 'Wǒ gēge bǐ wǒ máng.', 'Anh trai tôi bận hơn tôi.'],
        ['你还记得我吗？', 'Nǐ hái jìde wǒ ma?', 'Bạn còn nhớ tôi không?'],
        ['银行在学校左边。', 'Yínháng zài xuéxiào zuǒbian.', 'Ngân hàng ở bên trái trường học.'],
        ['我不喜欢看爱情片。', 'Wǒ bù xǐhuan kàn àiqíngpiàn.', 'Tôi không thích xem phim tình cảm.'],
        ['这块手表太贵了。', 'Zhè kuài shǒubiǎo tài guì le.', 'Chiếc đồng hồ này đắt quá.'],
        ['右边的更便宜。', 'Yòubian de gèng piányi.', 'Cái bên phải rẻ hơn.'],
        ['今天比昨天冷。', 'Jīntiān bǐ zuótiān lěng.', 'Hôm nay lạnh hơn hôm qua.'],
        ['我不记得了。', 'Wǒ bú jìde le.', 'Tôi không nhớ nữa.'],
        ['学中文很有意思。', 'Xué Zhōngwén hěn yǒu yìsi.', 'Học tiếng Trung rất thú vị.'],
        ['他坐在我右边。', 'Tā zuò zài wǒ yòubian.', 'Anh ấy ngồi bên phải tôi.'],
        ['我想给爸爸买手表。', 'Wǒ xiǎng gěi bàba mǎi shǒubiǎo.', 'Tôi muốn mua đồng hồ cho bố.'],
        ['坐飞机比坐火车快。', 'Zuò fēijī bǐ zuò huǒchē kuài.', 'Đi máy bay nhanh hơn đi tàu hoả.']
      ],
      tcloze: [
        ['妹妹_我小三岁。', ['比', '更', '跟', '很'], 'Mèimei ___ wǒ xiǎo sān suì.', 'Em gái kém tôi ba tuổi.'],
        ['现在几点了？我没有_。', ['手表', '左边', '右边', '爱情片'], 'Xiànzài jǐ diǎn le? Wǒ méiyǒu ___.', 'Bây giờ mấy giờ rồi? Tôi không có đồng hồ.'],
        ['商店在左边，饭店在_。', ['右边', '手表', '记得', '有意思'], 'Shāngdiàn zài zuǒbian, fàndiàn zài ___.', 'Cửa hàng ở bên trái, nhà hàng ở bên phải.'],
        ['你_他的电话吗？', ['记得', '右边', '有意思', '手表'], 'Nǐ ___ tā de diànhuà ma?', 'Bạn có nhớ số điện thoại của anh ấy không?'],
        ['这个电影没_，我不想看了。', ['有意思', '记得', '手表', '左边'], 'Zhège diànyǐng méi ___, wǒ bù xiǎng kàn le.', 'Bộ phim này chẳng hay, tôi không muốn xem nữa.'],
        ['公交车_出租车便宜。', ['比', '更', '很', '跟'], 'Gōngjiāochē ___ chūzūchē piányi.', 'Xe buýt rẻ hơn taxi.'],
        ['妈妈喜欢看_，爸爸不喜欢。', ['爱情片', '左边', '记得', '有意思'], 'Māma xǐhuan kàn ___, bàba bù xǐhuan.', 'Mẹ thích xem phim tình cảm, bố không thích.'],
        ['你往左看，_那个人就是我哥哥。', ['左边', '右边', '手表', '记得'], 'Nǐ wǎng zuǒ kàn, ___ nàge rén jiù shì wǒ gēge.', 'Bạn nhìn sang trái, người bên trái kia chính là anh trai tôi.']
      ]
    },
    2: {
      tran: [
        ['你想点什么菜？', 'Nǐ xiǎng diǎn shénme cài?', 'Bạn muốn gọi món gì?'],
        ['他妻子是老师。', 'Tā qīzi shì lǎoshī.', 'Vợ anh ấy là giáo viên.'],
        ['那家饭馆很便宜。', 'Nà jiā fànguǎn hěn piányi.', 'Quán ăn đó rất rẻ.']
      ],
      cloze: [
        ['你_菜了吗？', ['点', '花', '但是', '饭馆'], 'Nǐ ___ cài le ma?', 'Bạn gọi món chưa?'],
        ['这件衣服_了我三百块钱。', ['花', '点', '虽然', '丈夫'], 'Zhè jiàn yīfu ___ le wǒ sānbǎi kuài qián.', 'Chiếc áo này tốn của tôi 300 tệ.'],
        ['_今天很冷，但是他还是去跑步了。', ['虽然', '因为', '所以', '丈夫'], '___ jīntiān hěn lěng, dànshì tā háishi qù pǎobù le.', 'Tuy hôm nay rất lạnh nhưng anh ấy vẫn đi chạy bộ.']
      ],
      order: [
        ['虽然下雨了 但是 他 还是 来了', 'suīrán xià yǔ le|dànshì|tā|háishi|lái le', '。'],
        ['我们 去 饭馆 吃 晚饭', 'wǒmen|qù|fànguǎn|chī|wǎnfàn', '。'],
        ['他的 妻子 是 一名 医生', 'tā de|qīzi|shì|yì míng|yīshēng', '。']
      ],
      ttran: [
        ['我丈夫很忙。', 'Wǒ zhàngfu hěn máng.', 'Chồng tôi rất bận.'],
        ['你花了多少钱？', 'Nǐ huā le duōshao qián?', 'Bạn tiêu bao nhiêu tiền rồi?'],
        ['我们点三个菜吧。', 'Wǒmen diǎn sān gè cài ba.', 'Chúng ta gọi ba món đi.'],
        ['她丈夫是医生。', 'Tā zhàngfu shì yīshēng.', 'Chồng cô ấy là bác sĩ.'],
        ['虽然很贵，但是很好吃。', 'Suīrán hěn guì, dànshì hěn hǎochī.', 'Tuy rất đắt nhưng rất ngon.'],
        ['我想在这家饭馆吃饭。', 'Wǒ xiǎng zài zhè jiā fànguǎn chī fàn.', 'Tôi muốn ăn cơm ở quán ăn này.'],
        ['他给妻子买了礼物。', 'Tā gěi qīzi mǎi le lǐwù.', 'Anh ấy mua quà cho vợ rồi.'],
        ['今天我没花钱。', 'Jīntiān wǒ méi huā qián.', 'Hôm nay tôi không tiêu tiền.'],
        ['虽然很远，但是我想去。', 'Suīrán hěn yuǎn, dànshì wǒ xiǎng qù.', 'Tuy rất xa nhưng tôi muốn đi.'],
        ['饭馆里人很多。', 'Fànguǎn li rén hěn duō.', 'Trong quán ăn rất đông người.'],
        ['你点得太多了。', 'Nǐ diǎn de tài duō le.', 'Bạn gọi nhiều món quá.'],
        ['我妻子不喜欢吃肉。', 'Wǒ qīzi bù xǐhuan chī ròu.', 'Vợ tôi không thích ăn thịt.']
      ],
      tcloze: [
        ['李先生的_是老师，她很漂亮。', ['妻子', '丈夫', '饭馆', '但是'], 'Lǐ xiānsheng de ___ shì lǎoshī, tā hěn piàoliang.', 'Vợ của ông Lý là giáo viên, cô ấy rất đẹp.'],
        ['她和她_是在中国认识的。', ['丈夫', '妻子', '饭馆', '但是'], 'Tā hé tā ___ shì zài Zhōngguó rènshi de.', 'Cô ấy và chồng quen nhau ở Trung Quốc.'],
        ['虽然他很累，_他还想去打球。', ['但是', '所以', '因为', '虽然'], 'Suīrán tā hěn lèi, ___ tā hái xiǎng qù dǎ qiú.', 'Tuy anh ấy rất mệt nhưng vẫn muốn đi chơi bóng.'],
        ['_这块手表很贵，但是我很喜欢。', ['虽然', '因为', '所以', '但是'], '___ zhè kuài shǒubiǎo hěn guì, dànshì wǒ hěn xǐhuan.', 'Tuy chiếc đồng hồ này rất đắt nhưng tôi rất thích.'],
        ['这家_的鱼很好吃。', ['饭馆', '妻子', '丈夫', '但是'], 'Zhè jiā ___ de yú hěn hǎochī.', 'Cá ở quán ăn này rất ngon.'],
        ['我们人不多，_两个菜就可以了。', ['点', '花', '虽然', '但是'], 'Wǒmen rén bù duō, ___ liǎng gè cài jiù kěyǐ le.', 'Chúng ta ít người, gọi hai món là được rồi.'],
        ['买书包_了我很多钱。', ['花', '点', '虽然', '妻子'], 'Mǎi shūbāo ___ le wǒ hěn duō qián.', 'Mua cặp sách tốn của tôi rất nhiều tiền.'],
        ['他每天_一个小时学中文。', ['花', '点', '但是', '饭馆'], 'Tā měi tiān ___ yí gè xiǎoshí xué Zhōngwén.', 'Mỗi ngày anh ấy dành một tiếng học tiếng Trung.'],
        ['你来_菜吧，你喜欢吃什么？', ['点', '花', '但是', '饭馆'], 'Nǐ lái ___ cài ba, nǐ xǐhuan chī shénme?', 'Bạn gọi món đi, bạn thích ăn gì?'],
        ['我想去旅游，_没有时间。', ['但是', '因为', '所以', '虽然'], 'Wǒ xiǎng qù lǚyóu, ___ méiyǒu shíjiān.', 'Tôi muốn đi du lịch, nhưng không có thời gian.']
      ]
    }
  },
  9: {
    1: {
      tran: [
        ['我的手机坏了。', 'Wǒ de shǒujī huài le.', 'Điện thoại của tôi hỏng rồi.'],
        ['你想喝咖啡吗？', 'Nǐ xiǎng hē kāfēi ma?', 'Bạn muốn uống cà phê không?'],
        ['银行在学校旁边。', 'Yínháng zài xuéxiào pángbiān.', 'Ngân hàng ở bên cạnh trường học.']
      ],
      cloze: [],
      order: [
        ['弟弟 在 学校 门口 等我', 'dìdi|zài|xuéxiào|ménkǒu|děng wǒ', '。'],
        ['我 想 喝 一杯 咖啡', 'wǒ|xiǎng|hē|yì bēi|kāfēi', '。']
      ],
      ttran: [
        ['我没有哥哥高。', 'Wǒ méiyǒu gēge gāo.', 'Tôi không cao bằng anh trai.'],
        ['你个子真高！', 'Nǐ gèzi zhēn gāo!', 'Bạn cao thật!'],
        ['医院离这儿很远。', 'Yīyuàn lí zhèr hěn yuǎn.', 'Bệnh viện cách đây rất xa.'],
        ['我在门口等你。', 'Wǒ zài ménkǒu děng nǐ.', 'Tôi đợi bạn ở cửa.'],
        ['这个杯子坏了。', 'Zhège bēizi huài le.', 'Cái cốc này hỏng rồi.'],
        ['今天没有昨天热。', 'Jīntiān méiyǒu zuótiān rè.', 'Hôm nay không nóng bằng hôm qua.'],
        ['别这样说。', 'Bié zhèyàng shuō.', 'Đừng nói như vậy.'],
        ['我坐在他旁边。', 'Wǒ zuò zài tā pángbiān.', 'Tôi ngồi bên cạnh anh ấy.'],
        ['我没有你那么忙。', 'Wǒ méiyǒu nǐ nàme máng.', 'Tôi không bận như bạn.'],
        ['那个男孩儿是谁？', 'Nàge nánháir shì shéi?', 'Cậu bé kia là ai?'],
        ['这家的咖啡很好喝。', 'Zhè jiā de kāfēi hěn hǎohē.', 'Cà phê ở quán này rất ngon.'],
        ['咖啡没有奶茶贵。', 'Kāfēi méiyǒu nǎichá guì.', 'Cà phê không đắt bằng trà sữa.']
      ],
      tcloze: [
        ['我的手表_了，我想买一块新的。', ['坏', '高', '离', '那么'], 'Wǒ de shǒubiǎo ___ le, wǒ xiǎng mǎi yí kuài xīn de.', 'Đồng hồ của tôi hỏng rồi, tôi muốn mua một chiếc mới.'],
        ['电影院就在商场_。', ['旁边', '个子', '这样', '那么'], 'Diànyǐngyuàn jiù zài shāngchǎng ___.', 'Rạp phim ở ngay bên cạnh trung tâm thương mại.'],
        ['那个_是老师的儿子，今年八岁。', ['男孩儿', '咖啡', '门口', '个子'], 'Nàge ___ shì lǎoshī de érzi, jīnnián bā suì.', 'Cậu bé kia là con trai của giáo viên, năm nay tám tuổi.'],
        ['你不能_跟妈妈说话。', ['这样', '个子', '旁边', '离'], 'Nǐ bù néng ___ gēn māma shuō huà.', 'Bạn không được nói chuyện với mẹ như thế.'],
        ['我哥哥_很高，爱打篮球。', ['个子', '门口', '旁边', '咖啡'], 'Wǒ gēge ___ hěn gāo, ài dǎ lánqiú.', 'Anh trai tôi dáng rất cao, thích chơi bóng rổ.'],
        ['车站_我家不太远。', ['离', '从', '往', '比'], 'Chēzhàn ___ wǒ jiā bú tài yuǎn.', 'Bến xe cách nhà tôi không xa lắm.'],
        ['今天没有昨天_冷。', ['那么', '比', '更', '离'], 'Jīntiān méiyǒu zuótiān ___ lěng.', 'Hôm nay không lạnh như hôm qua.'],
        ['喝了_，我不想睡觉了。', ['咖啡', '个子', '门口', '旁边'], 'Hē le ___, wǒ bù xiǎng shuìjiào le.', 'Uống cà phê rồi, tôi không muốn ngủ nữa.']
      ]
    },
    2: {
      tran: [
        ['学校离我家很近。', 'Xuéxiào lí wǒ jiā hěn jìn.', 'Trường học rất gần nhà tôi.'],
        ['我走路去上班。', 'Wǒ zǒulù qù shàngbān.', 'Tôi đi bộ đi làm.'],
        ['这周我很忙。', 'Zhè zhōu wǒ hěn máng.', 'Tuần này tôi rất bận.'],
        ['我们下周见。', 'Wǒmen xià zhōu jiàn.', 'Tuần sau chúng ta gặp nhé.'],
        ['你家离公司近吗？', 'Nǐ jiā lí gōngsī jìn ma?', 'Nhà bạn có gần công ty không?'],
        ['走路要十分钟。', 'Zǒulù yào shí fēnzhōng.', 'Đi bộ mất 10 phút.']
      ],
      cloze: [
        ['车站很_，我们走路去吧。', ['近', '高', '周', '长'], 'Chēzhàn hěn ___, wǒmen zǒulù qù ba.', 'Bến xe rất gần, chúng ta đi bộ đến đi.'],
        ['他每天_上学，不坐车。', ['走路', '近', '周', '门口'], 'Tā měi tiān ___ shàng xué, bú zuò chē.', 'Ngày nào bạn ấy cũng đi bộ đi học, không đi xe.'],
        ['下_我们去北京旅游。', ['周', '近', '离', '高'], 'Xià ___ wǒmen qù Běijīng lǚyóu.', 'Tuần sau chúng tôi đi Bắc Kinh du lịch.']
      ],
      order: [
        ['我每天 都 走路去 上班', 'wǒ měi tiān|dōu|zǒulù qù|shàngbān', '。'],
        ['你们下周 去 哪儿 旅游', 'nǐmen xià zhōu|qù|nǎr|lǚyóu', '？'],
        ['你 怎么 没 走路 来', 'nǐ|zěnme|méi|zǒulù|lái', '？']
      ],
      ttran: [
        ['酒店离车站很近。', 'Jiǔdiàn lí chēzhàn hěn jìn.', 'Khách sạn rất gần bến xe.'],
        ['你走路来的吗？', 'Nǐ zǒulù lái de ma?', 'Bạn đi bộ đến à?'],
        ['这周我不上班。', 'Zhè zhōu wǒ bú shàngbān.', 'Tuần này tôi không đi làm.'],
        ['走路太累了。', 'Zǒulù tài lèi le.', 'Đi bộ mệt quá.'],
        ['他家离这儿不近。', 'Tā jiā lí zhèr bú jìn.', 'Nhà anh ấy cách đây không gần.'],
        ['下周我去旅游。', 'Xià zhōu wǒ qù lǚyóu.', 'Tuần sau tôi đi du lịch.'],
        ['走路要多长时间？', 'Zǒulù yào duō cháng shíjiān?', 'Đi bộ mất bao lâu?'],
        ['哪家商店最近？', 'Nǎ jiā shāngdiàn zuì jìn?', 'Cửa hàng nào gần nhất?'],
        ['从这儿走路去很近。', 'Cóng zhèr zǒulù qù hěn jìn.', 'Từ đây đi bộ đến rất gần.'],
        ['我喜欢走路。', 'Wǒ xǐhuan zǒulù.', 'Tôi thích đi bộ.'],
        ['这周天气很好。', 'Zhè zhōu tiānqì hěn hǎo.', 'Tuần này thời tiết rất đẹp.'],
        ['你下周有时间吗？', 'Nǐ xià zhōu yǒu shíjiān ma?', 'Tuần sau bạn có thời gian không?']
      ],
      tcloze: [
        ['我家离学校不_，要坐车去。', ['近', '周', '高', '坏'], 'Wǒ jiā lí xuéxiào bú ___, yào zuò chē qù.', 'Nhà tôi không gần trường, phải đi xe đến.'],
        ['我们坐车吧，我不想_。', ['走路', '近', '周', '旁边'], 'Wǒmen zuò chē ba, wǒ bù xiǎng ___.', 'Chúng ta đi xe đi, tôi không muốn đi bộ.'],
        ['这_天气不错，我们出去玩吧。', ['周', '近', '离', '高'], 'Zhè ___ tiānqì búcuò, wǒmen chūqù wán ba.', 'Tuần này thời tiết khá đẹp, chúng ta ra ngoài chơi đi.'],
        ['银行离这儿很_，就在前面。', ['近', '坏', '高', '周'], 'Yínháng lí zhèr hěn ___, jiù zài qiánmiàn.', 'Ngân hàng rất gần đây, ở ngay phía trước.'],
        ['我没坐公交车，我是_来的。', ['走路', '近', '周', '离'], 'Wǒ méi zuò gōngjiāochē, wǒ shì ___ lái de.', 'Tôi không đi xe buýt, tôi đi bộ đến.'],
        ['我们一_上五天课。', ['周', '近', '离', '高'], 'Wǒmen yì ___ shàng wǔ tiān kè.', 'Một tuần chúng tôi học năm ngày.'],
        ['饭馆_我们学校很近。', ['离', '从', '往', '比'], 'Fànguǎn ___ wǒmen xuéxiào hěn jìn.', 'Quán ăn rất gần trường chúng tôi.'],
        ['爷爷每天都_半个小时。', ['走路', '近', '周', '旁边'], 'Yéye měi tiān dōu ___ bàn gè xiǎoshí.', 'Ngày nào ông cũng đi bộ nửa tiếng.'],
        ['上_我生病了，没来上课。', ['周', '近', '离', '高'], 'Shàng ___ wǒ shēngbìng le, méi lái shàngkè.', 'Tuần trước tôi bị ốm, không đến lớp.'],
        ['这条路更_，我们走这条路吧。', ['近', '周', '离', '旁边'], 'Zhè tiáo lù gèng ___, wǒmen zǒu zhè tiáo lù ba.', 'Đường này gần hơn, chúng ta đi đường này đi.']
      ]
    }
  },
  10: {
    1: {
      tran: [
        ['你能帮我吗？', 'Nǐ néng bāng wǒ ma?', 'Bạn có thể giúp tôi không?'],
        ['我的笔在哪儿？', 'Wǒ de bǐ zài nǎr?', 'Bút của tôi ở đâu?'],
        ['你喝茶还是喝咖啡？', 'Nǐ hē chá háishi hē kāfēi?', 'Bạn uống trà hay uống cà phê?']
      ],
      cloze: [],
      order: [
        ['请 帮 我 开门', 'qǐng|bāng|wǒ|kāi mén', '。'],
        ['你的本子 在 书包 里', 'nǐ de běnzi|zài|shūbāo|li', '。']
      ],
      ttran: [
        ['你写错了。', 'Nǐ xiěcuò le.', 'Bạn viết sai rồi.'],
        ['小狗在门后面。', 'Xiǎo gǒu zài mén hòumiàn.', 'Con chó nhỏ ở sau cánh cửa.'],
        ['我们九月开学。', 'Wǒmen jiǔ yuè kāixué.', 'Chúng tôi khai giảng vào tháng 9.'],
        ['明天有考试。', 'Míngtiān yǒu kǎoshì.', 'Ngày mai có bài thi.'],
        ['这个词是什么意思？', 'Zhège cí shì shénme yìsi?', 'Từ này có nghĩa là gì?'],
        ['这个题我不会。', 'Zhège tí wǒ bú huì.', 'Câu hỏi này tôi không biết làm.'],
        ['你去还是他去？', 'Nǐ qù háishi tā qù?', 'Bạn đi hay anh ấy đi?'],
        ['请帮我拿一下书包。', 'Qǐng bāng wǒ ná yíxià shūbāo.', 'Xin cầm giúp tôi cái cặp một chút.'],
        ['我买了三个本子。', 'Wǒ mǎi le sān gè běnzi.', 'Tôi đã mua ba quyển vở.'],
        ['他坐在我后面。', 'Tā zuò zài wǒ hòumiàn.', 'Anh ấy ngồi phía sau tôi.'],
        ['这是谁的笔？', 'Zhè shì shéi de bǐ?', 'Đây là bút của ai?'],
        ['我帮妈妈做饭。', 'Wǒ bāng māma zuò fàn.', 'Tôi giúp mẹ nấu cơm.']
      ],
      tcloze: [
        ['你喜欢红色_绿色？', ['还是', '但是', '所以', '因为'], 'Nǐ xǐhuan hóngsè ___ lǜsè?', 'Bạn thích màu đỏ hay màu xanh lá?'],
        ['对不起，我打_电话了。', ['错', '笔', '后面', '帮'], 'Duìbuqǐ, wǒ dǎ___ diànhuà le.', 'Xin lỗi, tôi gọi nhầm số rồi.'],
        ['老师，这个_怎么读？', ['词', '门', '笔', '本子'], 'Lǎoshī, zhège ___ zěnme dú?', 'Thưa cô, từ này đọc thế nào?'],
        ['我要_妈妈洗衣服。', ['帮', '错', '词', '题'], 'Wǒ yào ___ māma xǐ yīfu.', 'Tôi phải giúp mẹ giặt quần áo.'],
        ['明天要_了，今天我要早点儿睡。', ['考试', '后面', '本子', '还是'], 'Míngtiān yào ___ le, jīntiān wǒ yào zǎo diǎnr shuì.', 'Ngày mai thi rồi, hôm nay tôi phải ngủ sớm một chút.'],
        ['房间里没有人，_也没开。', ['门', '笔', '词', '题'], 'Fángjiān li méiyǒu rén, ___ yě méi kāi.', 'Trong phòng không có ai, cửa cũng không mở.'],
        ['这次考试有二十个_。', ['题', '门', '还是', '后面'], 'Zhè cì kǎoshì yǒu èrshí gè ___.', 'Bài thi lần này có 20 câu hỏi.'],
        ['请在_上写你的名字。', ['本子', '词', '考试', '后面'], 'Qǐng zài ___ shang xiě nǐ de míngzi.', 'Hãy viết tên của bạn lên vở.']
      ]
    },
    2: {
      tran: [
        ['快要下雨了。', 'Kuàiyào xià yǔ le.', 'Sắp mưa rồi.'],
        ['你考得怎么样？', 'Nǐ kǎo de zěnmeyàng?', 'Bạn thi thế nào?'],
        ['你别笑了。', 'Nǐ bié xiào le.', 'Bạn đừng cười nữa.'],
        ['火车快要到了。', 'Huǒchē kuàiyào dào le.', 'Tàu hoả sắp đến rồi.'],
        ['我考得不好。', 'Wǒ kǎo de bù hǎo.', 'Tôi thi không tốt.'],
        ['她笑得很高兴。', 'Tā xiào de hěn gāoxìng.', 'Cô ấy cười rất vui.']
      ],
      cloze: [
        ['电影_开始了，我们快进去吧。', ['快要', '还是', '帮', '笑'], 'Diànyǐng ___ kāishǐ le, wǒmen kuài jìnqù ba.', 'Phim sắp bắt đầu rồi, chúng ta mau vào đi.'],
        ['这次我_得很好，妈妈很高兴。', ['考', '快要', '还是', '错'], 'Zhè cì wǒ ___ de hěn hǎo, māma hěn gāoxìng.', 'Lần này tôi thi rất tốt, mẹ rất vui.'],
        ['他说的话很有意思，我们都_了。', ['笑', '考', '快要', '还是'], 'Tā shuō de huà hěn yǒu yìsi, wǒmen dōu ___ le.', 'Lời anh ấy nói rất thú vị, chúng tôi đều cười.']
      ],
      order: [
        ['我们 快要 考试 了', 'wǒmen|kuàiyào|kǎoshì|le', '。'],
        ['爸爸 快要 下班 回家 了', 'bàba|kuàiyào|xiàbān|huí jiā|le', '。'],
        ['我觉得这次 考得 比上次 好', 'wǒ juéde zhè cì|kǎo de|bǐ shàng cì|hǎo', '。']
      ],
      ttran: [
        ['快要上课了。', 'Kuàiyào shàngkè le.', 'Sắp vào học rồi.'],
        ['我们快要到家了。', 'Wǒmen kuàiyào dào jiā le.', 'Chúng tôi sắp về đến nhà rồi.'],
        ['你笑什么？', 'Nǐ xiào shénme?', 'Bạn cười gì thế?'],
        ['他考了第一名。', 'Tā kǎo le dì-yī míng.', 'Anh ấy thi được hạng nhất.'],
        ['我明天考中文。', 'Wǒ míngtiān kǎo Zhōngwén.', 'Ngày mai tôi thi tiếng Trung.'],
        ['孩子们都笑了。', 'Háizimen dōu xiào le.', 'Bọn trẻ đều cười.'],
        ['她快要过生日了。', 'Tā kuàiyào guò shēngrì le.', 'Cô ấy sắp đến sinh nhật rồi.'],
        ['这次我考得很好。', 'Zhè cì wǒ kǎo de hěn hǎo.', 'Lần này tôi thi rất tốt.'],
        ['妈妈比我还忙。', 'Māma bǐ wǒ hái máng.', 'Mẹ còn bận hơn cả tôi.'],
        ['她很爱笑。', 'Tā hěn ài xiào.', 'Cô ấy rất hay cười.'],
        ['快要八点了。', 'Kuàiyào bā diǎn le.', 'Sắp 8 giờ rồi.'],
        ['姐姐快要回国了。', 'Jiějie kuàiyào huí guó le.', 'Chị gái sắp về nước rồi.']
      ],
      tcloze: [
        ['你快点儿，公交车_来了。', ['快要', '考', '笑', '还是'], 'Nǐ kuài diǎnr, gōngjiāochē ___ lái le.', 'Bạn nhanh lên, xe buýt sắp đến rồi.'],
        ['明天我们_中文，今天要好好学习。', ['考', '笑', '快要', '错'], 'Míngtiān wǒmen ___ Zhōngwén, jīntiān yào hǎohǎo xuéxí.', 'Ngày mai chúng ta thi tiếng Trung, hôm nay phải học cho tốt.'],
        ['你别_，这是真的。', ['笑', '考', '快要', '还是'], 'Nǐ bié ___, zhè shì zhēn de.', 'Bạn đừng cười, chuyện này là thật.'],
        ['奶奶看到我们回来，高兴地_了。', ['笑', '考', '帮', '错'], 'Nǎinai kàndào wǒmen huílái, gāoxìng de ___ le.', 'Bà thấy chúng tôi về, vui mừng mỉm cười.'],
        ['他这次没_好，不太高兴。', ['考', '笑', '快要', '帮'], 'Tā zhè cì méi ___ hǎo, bú tài gāoxìng.', 'Lần này anh ấy thi không tốt, không vui lắm.'],
        ['天_黑了，我们回家吧。', ['快要', '考', '帮', '笑'], 'Tiān ___ hēi le, wǒmen huí jiā ba.', 'Trời sắp tối rồi, chúng ta về nhà thôi.'],
        ['今天_了三个小时，真累。', ['考', '快要', '错', '还是'], 'Jīntiān ___ le sān gè xiǎoshí, zhēn lèi.', 'Hôm nay thi ba tiếng, mệt thật.'],
        ['你_的时候很漂亮。', ['笑', '考', '错', '快要'], 'Nǐ ___ de shíhou hěn piàoliang.', 'Lúc bạn cười rất đẹp.'],
        ['火车_开了，他还没到。', ['快要', '考', '错', '帮'], 'Huǒchē ___ kāi le, tā hái méi dào.', 'Tàu hoả sắp chạy rồi, anh ấy vẫn chưa đến.'],
        ['考试的时候，这个题我做_了。', ['错', '笑', '考', '快要'], 'Kǎoshì de shíhou, zhège tí wǒ zuò___ le.', 'Lúc thi, câu này tôi làm sai rồi.']
      ]
    }
  },
  11: {
    1: {
      tran: [
        ['我今天头疼。', 'Wǒ jīntiān tóu téng.', 'Hôm nay tôi đau đầu.'],
        ['你开慢一点儿。', 'Nǐ kāi màn yìdiǎnr.', 'Bạn lái chậm một chút.'],
        ['他经常不吃早饭。', 'Tā jīngcháng bù chī zǎofàn.', 'Anh ấy thường xuyên không ăn sáng.']
      ],
      cloze: [],
      order: [
        ['他 经常 走路 去 上班', 'tā|jīngcháng|zǒulù|qù|shàngbān', '。'],
        ['外边 还 下着 雪 呢', 'wàibian|hái|xiàzhe|xuě|ne', '。']
      ],
      ttran: [
        ['你别动。', 'Nǐ bié dòng.', 'Bạn đừng cử động.'],
        ['他走得很慢。', 'Tā zǒu de hěn màn.', 'Anh ấy đi rất chậm.'],
        ['我经常去那家饭馆。', 'Wǒ jīngcháng qù nà jiā fànguǎn.', 'Tôi thường xuyên đến quán ăn đó.'],
        ['外边下着雨。', 'Wàibian xiàzhe yǔ.', 'Bên ngoài đang mưa.'],
        ['他头疼，没来上课。', 'Tā tóu téng, méi lái shàngkè.', 'Anh ấy đau đầu nên không đến lớp.'],
        ['路上车太多了。', 'Lùshang chē tài duō le.', 'Trên đường nhiều xe quá.'],
        ['你头还疼吗？', 'Nǐ tóu hái téng ma?', 'Bạn còn đau đầu không?'],
        ['孩子们坐着看书。', 'Háizimen zuòzhe kàn shū.', 'Bọn trẻ ngồi đọc sách.'],
        ['妈妈经常给我打电话。', 'Māma jīngcháng gěi wǒ dǎ diànhuà.', 'Mẹ thường xuyên gọi điện cho tôi.'],
        ['请说慢一点儿。', 'Qǐng shuō màn yìdiǎnr.', 'Xin nói chậm một chút.'],
        ['我在路上呢。', 'Wǒ zài lùshang ne.', 'Tôi đang ở trên đường.'],
        ['门开着呢。', 'Mén kāizhe ne.', 'Cửa đang mở.']
      ],
      tcloze: [
        ['我昨天没睡好，今天头很_。', ['疼', '慢', '动', '路上'], 'Wǒ zuótiān méi shuìhǎo, jīntiān tóu hěn ___.', 'Hôm qua tôi ngủ không ngon, hôm nay đầu rất đau.'],
        ['他_来我家吃饭，我们都认识他。', ['经常', '慢', '疼', '路上'], 'Tā ___ lái wǒ jiā chī fàn, wǒmen dōu rènshi tā.', 'Anh ấy thường đến nhà tôi ăn cơm, chúng tôi đều quen anh ấy.'],
        ['公交车走得太_了，我们打车吧。', ['慢', '动', '疼', '经常'], 'Gōngjiāochē zǒu de tài ___ le, wǒmen dǎchē ba.', 'Xe buýt đi chậm quá, chúng ta bắt taxi đi.'],
        ['他在椅子上坐_看书。', ['着', '过', '得', '吗'], 'Tā zài yǐzi shang zuò___ kàn shū.', 'Anh ấy ngồi trên ghế đọc sách.'],
        ['我在回家的_买了一些水果。', ['路上', '头', '着', '动'], 'Wǒ zài huí jiā de ___ mǎi le yìxiē shuǐguǒ.', 'Trên đường về nhà tôi mua một ít hoa quả.'],
        ['我给你画画，你坐在那儿别_。', ['动', '疼', '慢', '着'], 'Wǒ gěi nǐ huà huà, nǐ zuò zài nàr bié ___.', 'Tôi vẽ cho bạn, bạn ngồi yên đó đừng động đậy.'],
        ['医生问他：“你的_还疼吗？”', ['头', '慢', '着', '路上'], 'Yīshēng wèn tā: “Nǐ de ___ hái téng ma?”', 'Bác sĩ hỏi anh ấy: “Đầu của anh còn đau không?”'],
        ['她穿_一条白色的裤子。', ['着', '得', '吗', '地'], 'Tā chuān___ yì tiáo báisè de kùzi.', 'Cô ấy đang mặc một chiếc quần màu trắng.']
      ]
    },
    2: {
      tran: [
        ['请进来坐。', 'Qǐng jìnlái zuò.', 'Mời vào ngồi.'],
        ['我最喜欢吃鱼。', 'Wǒ zuì xǐhuan chī yú.', 'Tôi thích ăn cá nhất.'],
        ['药店在哪儿？', 'Yàodiàn zài nǎr?', 'Hiệu thuốc ở đâu?']
      ],
      cloze: [
        ['我生病了，要吃_。', ['药', '时', '最', '身体'], 'Wǒ shēngbìng le, yào chī ___.', 'Tôi bị ốm rồi, phải uống thuốc.'],
        ['爷爷八十岁了，_还很好。', ['身体', '药店', '时', '最'], 'Yéye bāshí suì le, ___ hái hěn hǎo.', 'Ông tám mươi tuổi rồi, sức khoẻ vẫn rất tốt.'],
        ['这些人里，哥哥_高。', ['最', '时', '药', '进'], 'Zhèxiē rén li, gēge ___ gāo.', 'Trong những người này, anh trai cao nhất.']
      ],
      order: [
        ['你 最 喜欢 什么 颜色', 'nǐ|zuì|xǐhuan|shénme|yánsè', '？'],
        ['你 吃药 了 没有', 'nǐ|chī yào|le|méiyǒu', '？'],
        ['爸爸 去 药店 买药 了', 'bàba|qù|yàodiàn|mǎi yào|le', '。']
      ],
      ttran: [
        ['爷爷身体很好。', 'Yéye shēntǐ hěn hǎo.', 'Sức khoẻ của ông rất tốt.'],
        ['你吃药了吗？', 'Nǐ chī yào le ma?', 'Bạn uống thuốc chưa?'],
        ['这个药很贵。', 'Zhège yào hěn guì.', 'Thuốc này rất đắt.'],
        ['我最爱喝咖啡。', 'Wǒ zuì ài hē kāfēi.', 'Tôi thích uống cà phê nhất.'],
        ['他家旁边有药店。', 'Tā jiā pángbiān yǒu yàodiàn.', 'Bên cạnh nhà anh ấy có hiệu thuốc.'],
        ['上课时别说话。', 'Shàngkè shí bié shuō huà.', 'Trong giờ học đừng nói chuyện.'],
        ['我们快进教室吧。', 'Wǒmen kuài jìn jiàoshì ba.', 'Chúng ta mau vào phòng học đi.'],
        ['你身体好点儿了吗？', 'Nǐ shēntǐ hǎo diǎnr le ma?', 'Bạn khoẻ hơn chưa?'],
        ['谁跑得最快？', 'Shéi pǎo de zuì kuài?', 'Ai chạy nhanh nhất?'],
        ['吃完饭再吃药。', 'Chīwán fàn zài chī yào.', 'Ăn cơm xong rồi hãy uống thuốc.'],
        ['我要去药店买药。', 'Wǒ yào qù yàodiàn mǎi yào.', 'Tôi phải đi hiệu thuốc mua thuốc.'],
        ['今天最冷。', 'Jīntiān zuì lěng.', 'Hôm nay lạnh nhất.']
      ],
      tcloze: [
        ['我去_买点儿药。', ['药店', '身体', '时', '进'], 'Wǒ qù ___ mǎi diǎnr yào.', 'Tôi đi hiệu thuốc mua ít thuốc.'],
        ['这三件衣服，这件_漂亮。', ['最', '时', '药', '比'], 'Zhè sān jiàn yīfu, zhè jiàn ___ piàoliang.', 'Trong ba chiếc áo này, chiếc này đẹp nhất.'],
        ['医生说这个_一天吃三次。', ['药', '最', '身体', '进'], 'Yīshēng shuō zhège ___ yì tiān chī sān cì.', 'Bác sĩ nói thuốc này một ngày uống ba lần.'],
        ['多运动，_会更好。', ['身体', '药', '时', '药店'], 'Duō yùndòng, ___ huì gèng hǎo.', 'Vận động nhiều thì sức khoẻ sẽ tốt hơn.'],
        ['吃饭_不要看手机。', ['时', '最', '药', '进'], 'Chī fàn ___ bú yào kàn shǒujī.', 'Lúc ăn cơm đừng xem điện thoại.'],
        ['外边太冷，快_来吧。', ['进', '最', '药', '时'], 'Wàibian tài lěng, kuài ___ lái ba.', 'Bên ngoài lạnh quá, mau vào đây đi.'],
        ['你_喜欢吃什么水果？', ['最', '时', '药', '进'], 'Nǐ ___ xǐhuan chī shénme shuǐguǒ?', 'Bạn thích ăn hoa quả gì nhất?'],
        ['学校旁边有一家_，可以买药。', ['药店', '身体', '时', '最'], 'Xuéxiào pángbiān yǒu yì jiā ___, kěyǐ mǎi yào.', 'Bên cạnh trường có một hiệu thuốc, có thể mua thuốc.'],
        ['他今天_不太好，在家休息。', ['身体', '药店', '时', '最'], 'Tā jīntiān ___ bú tài hǎo, zài jiā xiūxi.', 'Hôm nay anh ấy không được khoẻ, ở nhà nghỉ ngơi.'],
        ['我下班_，外边已经下雨了。', ['时', '最', '药', '进'], 'Wǒ xiàbān ___, wàibian yǐjīng xià yǔ le.', 'Lúc tôi tan làm, bên ngoài đã mưa rồi.']
      ]
    }
  },
  12: {
    1: {
      tran: [
        ['今天是晴天。', 'Jīntiān shì qíngtiān.', 'Hôm nay trời nắng.'],
        ['我正吃饭呢。', 'Wǒ zhèng chī fàn ne.', 'Tôi đang ăn cơm.'],
        ['外面很冷。', 'Wàimiàn hěn lěng.', 'Bên ngoài rất lạnh.']
      ],
      cloze: [],
      order: [
        ['孩子们在 外面 玩得 很 高兴', 'háizimen zài|wàimiàn|wán de|hěn|gāoxìng', '。'],
        ['我 正 准备 给你 打电话 呢', 'wǒ|zhèng|zhǔnbèi|gěi nǐ|dǎ diànhuà|ne', '。']
      ],
      ttran: [
        ['明天是阴天。', 'Míngtiān shì yīntiān.', 'Ngày mai trời âm u.'],
        ['他在外面等你。', 'Tā zài wàimiàn děng nǐ.', 'Anh ấy đợi bạn ở bên ngoài.'],
        ['今天比昨天冷多了。', 'Jīntiān bǐ zuótiān lěng duō le.', 'Hôm nay lạnh hơn hôm qua nhiều.'],
        ['我有很多事情要做。', 'Wǒ yǒu hěn duō shìqing yào zuò.', 'Tôi có rất nhiều việc phải làm.'],
        ['今天天晴了。', 'Jīntiān tiān qíng le.', 'Hôm nay trời nắng rồi.'],
        ['我们正上课呢。', 'Wǒmen zhèng shàngkè ne.', 'Chúng tôi đang trong giờ học.'],
        ['外面下雪了。', 'Wàimiàn xià xuě le.', 'Bên ngoài tuyết rơi rồi.'],
        ['这个比那个贵多了。', 'Zhège bǐ nàge guì duō le.', 'Cái này đắt hơn cái kia nhiều.'],
        ['你找我有什么事情？', 'Nǐ zhǎo wǒ yǒu shénme shìqing?', 'Bạn tìm tôi có việc gì?'],
        ['妈妈正做饭呢。', 'Māma zhèng zuò fàn ne.', 'Mẹ đang nấu cơm.'],
        ['我们去外面走走吧。', 'Wǒmen qù wàimiàn zǒuzou ba.', 'Chúng ta ra ngoài đi dạo đi.'],
        ['今天是晴天还是阴天？', 'Jīntiān shì qíngtiān háishi yīntiān?', 'Hôm nay trời nắng hay âm u?']
      ],
      tcloze: [
        ['你吃吧，我还有一些_要做。', ['事情', '外面', '阴', '晴'], 'Nǐ chī ba, wǒ hái yǒu yìxiē ___ yào zuò.', 'Bạn ăn đi, tôi còn một ít việc phải làm.'],
        ['老师_上课呢，你等一会儿吧。', ['正', '晴', '阴', '外面'], 'Lǎoshī ___ shàngkè ne, nǐ děng yíhuìr ba.', 'Giáo viên đang dạy học, bạn đợi một lát nhé.'],
        ['明天不是晴天，是_天。', ['阴', '正', '外面', '事情'], 'Míngtiān bú shì qíngtiān, shì ___tiān.', 'Ngày mai không nắng, trời âm u.'],
        ['雨不下了，天_了。', ['晴', '正', '外面', '事情'], 'Yǔ bú xià le, tiān ___ le.', 'Mưa tạnh rồi, trời nắng rồi.'],
        ['房间里太热了，我们去_坐吧。', ['外面', '事情', '正', '阴'], 'Fángjiān li tài rè le, wǒmen qù ___ zuò ba.', 'Trong phòng nóng quá, chúng ta ra ngoài ngồi đi.'],
        ['我_想给你打电话呢，你就来了。', ['正', '晴', '阴', '外面'], 'Wǒ ___ xiǎng gěi nǐ dǎ diànhuà ne, nǐ jiù lái le.', 'Tôi đang định gọi điện cho bạn thì bạn đến.'],
        ['工作上的_，明天再说吧。', ['事情', '外面', '晴', '正'], 'Gōngzuò shang de ___, míngtiān zài shuō ba.', 'Chuyện công việc, ngày mai hãy nói nhé.'],
        ['_在下雨，你别出去了。', ['外面', '事情', '晴', '阴'], '___ zài xià yǔ, nǐ bié chūqù le.', 'Bên ngoài đang mưa, bạn đừng ra ngoài nữa.']
      ]
    },
    2: {
      tran: [
        ['我坐地铁上班。', 'Wǒ zuò dìtiě shàngbān.', 'Tôi đi làm bằng tàu điện ngầm.'],
        ['他家在三楼。', 'Tā jiā zài sān lóu.', 'Nhà anh ấy ở tầng ba.'],
        ['你小时候喜欢什么？', 'Nǐ xiǎoshíhou xǐhuan shénme?', 'Hồi nhỏ bạn thích gì?']
      ],
      cloze: [
        ['地铁_就在商场旁边。', ['站', '楼', '好', '从小'], 'Dìtiě___ jiù zài shāngchǎng pángbiān.', 'Ga tàu điện ngầm ở ngay bên cạnh trung tâm thương mại.'],
        ['我_住在北京。', ['小时候', '地铁', '站', '楼'], 'Wǒ ___ zhù zài Běijīng.', 'Hồi nhỏ tôi sống ở Bắc Kinh.'],
        ['今天_冷啊，多穿点儿衣服吧。', ['好', '站', '楼', '地铁'], 'Jīntiān ___ lěng a, duō chuān diǎnr yīfu ba.', 'Hôm nay lạnh quá, mặc thêm áo vào nhé.']
      ],
      order: [
        ['我们坐 两站 地铁 就 到了', 'wǒmen zuò|liǎng zhàn|dìtiě|jiù|dào le', '。'],
        ['他从小 就 喜欢 画画', 'tā cóngxiǎo|jiù|xǐhuan|huà huà', '。'],
        ['弟弟 跑步 跑得比我 快 多了', 'dìdi|pǎobù|pǎo de bǐ wǒ|kuài|duō le', '。']
      ],
      ttran: [
        ['地铁站离这儿很近。', 'Dìtiězhàn lí zhèr hěn jìn.', 'Ga tàu điện ngầm rất gần đây.'],
        ['我从小就爱看书。', 'Wǒ cóngxiǎo jiù ài kàn shū.', 'Từ nhỏ tôi đã thích đọc sách.'],
        ['你住几楼？', 'Nǐ zhù jǐ lóu?', 'Bạn sống ở tầng mấy?'],
        ['坐地铁比打车便宜。', 'Zuò dìtiě bǐ dǎchē piányi.', 'Đi tàu điện ngầm rẻ hơn bắt taxi.'],
        ['我们在楼下见。', 'Wǒmen zài lóuxià jiàn.', 'Chúng ta gặp nhau ở dưới nhà.'],
        ['他小时候不爱吃鱼。', 'Tā xiǎoshíhou bú ài chī yú.', 'Hồi nhỏ anh ấy không thích ăn cá.'],
        ['今天好热啊！', 'Jīntiān hǎo rè a!', 'Hôm nay nóng quá!'],
        ['下一站是哪儿？', 'Xià yí zhàn shì nǎr?', 'Trạm tiếp theo là trạm nào?'],
        ['他中文说得比我好。', 'Tā Zhōngwén shuō de bǐ wǒ hǎo.', 'Anh ấy nói tiếng Trung giỏi hơn tôi.'],
        ['我小时候住在爷爷家。', 'Wǒ xiǎoshíhou zhù zài yéye jiā.', 'Hồi nhỏ tôi sống ở nhà ông.'],
        ['这个楼很高。', 'Zhège lóu hěn gāo.', 'Toà nhà này rất cao.'],
        ['地铁来了。', 'Dìtiě lái le.', 'Tàu điện ngầm đến rồi.']
      ],
      tcloze: [
        ['我们坐_去吧，路上车太多了。', ['地铁', '楼', '站', '小时候'], 'Wǒmen zuò ___ qù ba, lùshang chē tài duō le.', 'Chúng ta đi tàu điện ngầm đi, trên đường nhiều xe quá.'],
        ['老师的房间在五_。', ['楼', '站', '地铁', '从小'], 'Lǎoshī de fángjiān zài wǔ ___.', 'Phòng của giáo viên ở tầng năm.'],
        ['我_就跟爸爸学游泳，现在游得很好。', ['从小', '站', '楼', '地铁'], 'Wǒ ___ jiù gēn bàba xué yóuyǒng, xiànzài yóu de hěn hǎo.', 'Từ nhỏ tôi đã học bơi với bố, bây giờ bơi rất giỏi.'],
        ['再坐三_就到医院了。', ['站', '楼', '从小', '好'], 'Zài zuò sān ___ jiù dào yīyuàn le.', 'Đi thêm ba trạm nữa là đến bệnh viện.'],
        ['你看，那家商场人_多啊！', ['好', '站', '楼', '从小'], 'Nǐ kàn, nà jiā shāngchǎng rén ___ duō a!', 'Bạn xem, trung tâm thương mại kia đông người quá!'],
        ['爸爸说他_家里没有电视。', ['小时候', '地铁', '站', '楼'], 'Bàba shuō tā ___ jiā li méiyǒu diànshì.', 'Bố nói hồi nhỏ nhà bố không có tivi.'],
        ['你在_下等我，我一会儿就下去。', ['楼', '好', '地铁', '从小'], 'Nǐ zài ___xià děng wǒ, wǒ yíhuìr jiù xiàqù.', 'Bạn đợi tôi ở dưới nhà, lát nữa tôi xuống ngay.'],
        ['这一_是北京大学，我们下车吧。', ['站', '楼', '从小', '好'], 'Zhè yí ___ shì Běijīng Dàxué, wǒmen xià chē ba.', 'Trạm này là Đại học Bắc Kinh, chúng ta xuống xe thôi.'],
        ['我_在北京上学，中文说得不错。', ['从小', '站', '楼', '地铁'], 'Wǒ ___ zài Běijīng shàng xué, Zhōngwén shuō de búcuò.', 'Từ nhỏ tôi đã đi học ở Bắc Kinh, nói tiếng Trung khá tốt.'],
        ['坐_比坐公交车快多了。', ['地铁', '楼', '小时候', '从小'], 'Zuò ___ bǐ zuò gōngjiāochē kuài duō le.', 'Đi tàu điện ngầm nhanh hơn đi xe buýt nhiều.']
      ]
    }
  },
  13: {
    1: {
      tran: [
        ['新年快乐！', 'Xīnnián kuàilè!', 'Chúc mừng năm mới!'],
        ['谁教你们中文？', 'Shéi jiāo nǐmen Zhōngwén?', 'Ai dạy các bạn tiếng Trung?'],
        ['洗手间在哪儿？', 'Xǐshǒujiān zài nǎr?', 'Nhà vệ sinh ở đâu?']
      ],
      cloze: [
        ['桌子_有一本书。', ['上面', '希望', '新年', '洗手间'], 'Zhuōzi ___ yǒu yì běn shū.', 'Trên bàn có một quyển sách.']
      ],
      order: [
        ['我希望 你 天天 都 快乐', 'wǒ xīwàng|nǐ|tiāntiān|dōu|kuàilè', '。'],
        ['他 比我 多 买了 两本', 'tā|bǐ wǒ|duō|mǎi le|liǎng běn', '。']
      ],
      ttran: [
        ['这些花很漂亮。', 'Zhèxiē huā hěn piàoliang.', 'Những bông hoa này rất đẹp.'],
        ['房间里面有人吗？', 'Fángjiān lǐmiàn yǒu rén ma?', 'Trong phòng có người không?'],
        ['我希望明天不下雨。', 'Wǒ xīwàng míngtiān bú xià yǔ.', 'Tôi hy vọng ngày mai không mưa.'],
        ['手机在桌子上面。', 'Shǒujī zài zhuōzi shàngmiàn.', 'Điện thoại ở trên bàn.'],
        ['我送给妈妈一些花。', 'Wǒ sòng gěi māma yìxiē huā.', 'Tôi tặng mẹ một ít hoa.'],
        ['他教我游泳。', 'Tā jiāo wǒ yóuyǒng.', 'Anh ấy dạy tôi bơi.'],
        ['我去一下洗手间。', 'Wǒ qù yíxià xǐshǒujiān.', 'Tôi đi vệ sinh một lát.'],
        ['新年你回家吗？', 'Xīnnián nǐ huí jiā ma?', 'Năm mới bạn có về nhà không?'],
        ['这个字有几笔？', 'Zhège zì yǒu jǐ bǐ?', 'Chữ này có mấy nét?'],
        ['杯子里面没有水。', 'Bēizi lǐmiàn méiyǒu shuǐ.', 'Trong cốc không có nước.'],
        ['我希望你喜欢这个礼物。', 'Wǒ xīwàng nǐ xǐhuan zhège lǐwù.', 'Tôi hy vọng bạn thích món quà này.'],
        ['今天比昨天多了两个人。', 'Jīntiān bǐ zuótiān duō le liǎng ge rén.', 'Hôm nay nhiều hơn hôm qua hai người.']
      ],
      tcloze: [
        ['_到了，我要回家看爸爸妈妈。', ['新年', '希望', '里面', '洗手间'], '___ dào le, wǒ yào huí jiā kàn bàba māma.', 'Năm mới đến rồi, tôi sẽ về nhà thăm bố mẹ.'],
        ['妈妈在_我做饭。', ['教', '花', '笔', '希望'], 'Māma zài ___ wǒ zuò fàn.', 'Mẹ đang dạy tôi nấu ăn.'],
        ['今天是妈妈的生日，我买了一些_送给她。', ['花', '笔', '教', '新年'], 'Jīntiān shì māma de shēngrì, wǒ mǎi le yìxiē ___ sòng gěi tā.', 'Hôm nay là sinh nhật mẹ, tôi mua một ít hoa tặng mẹ.'],
        ['我_你能来我家玩儿。', ['希望', '新年', '里面', '洗手间'], 'Wǒ ___ nǐ néng lái wǒ jiā wánr.', 'Tôi hy vọng bạn có thể đến nhà tôi chơi.'],
        ['你的手机在桌子_，你没看见吗？', ['上面', '新年', '希望', '教'], 'Nǐ de shǒujī zài zhuōzi ___, nǐ méi kànjiàn ma?', 'Điện thoại của bạn ở trên bàn, bạn không nhìn thấy à?'],
        ['请等一下，我去_洗洗手。', ['洗手间', '新年', '希望', '教'], 'Qǐng děng yíxià, wǒ qù ___ xǐxi shǒu.', 'Xin đợi một chút, tôi vào nhà vệ sinh rửa tay.'],
        ['外面太冷了，我们去商场_吧。', ['里面', '希望', '新年', '笔'], 'Wàimiàn tài lěng le, wǒmen qù shāngchǎng ___ ba.', 'Bên ngoài lạnh quá, chúng ta vào trong trung tâm thương mại đi.'],
        ['“大”字比“人”字多一_。', ['笔', '花', '里面', '教'], '“Dà” zì bǐ “rén” zì duō yì ___.', 'Chữ “大” nhiều hơn chữ “人” một nét.']
      ]
    },
    2: {
      tran: [
        ['他可能不来了。', 'Tā kěnéng bù lái le.', 'Có lẽ anh ấy không đến nữa.'],
        ['你告诉他了吗？', 'Nǐ gàosu tā le ma?', 'Bạn nói cho anh ấy biết chưa?'],
        ['我们班有二十个人。', 'Wǒmen bān yǒu èrshí ge rén.', 'Lớp tôi có hai mươi người.']
      ],
      cloze: [
        ['弟弟每天晚上都_看电影。', ['上网', '告诉', '可能', '那样'], 'Dìdi měi tiān wǎnshang dōu ___ kàn diànyǐng.', 'Em trai tối nào cũng lên mạng xem phim.'],
        ['别_做，老师会不高兴的。', ['那样', '上网', '可能', '班'], 'Bié ___ zuò, lǎoshī huì bù gāoxìng de.', 'Đừng làm như vậy, giáo viên sẽ không vui đâu.'],
        ['你是哪个_的学生？', ['班', '可能', '那样', '上网'], 'Nǐ shì nǎge ___ de xuésheng?', 'Bạn là học sinh lớp nào?']
      ],
      order: [
        ['请你 告诉 我 你的名字', 'qǐng nǐ|gàosu|wǒ|nǐ de míngzi', '。'],
        ['他今天 可能 不来 上课 了', 'tā jīntiān|kěnéng|bù lái|shàngkè|le', '。'],
        ['我们班 没有 人 喜欢 上网', 'wǒmen bān|méiyǒu|rén|xǐhuan|shàngwǎng', '。']
      ],
      ttran: [
        ['明天可能会下雪。', 'Míngtiān kěnéng huì xià xuě.', 'Ngày mai có thể sẽ có tuyết.'],
        ['你常常上网吗？', 'Nǐ chángcháng shàngwǎng ma?', 'Bạn có thường lên mạng không?'],
        ['我告诉你一件事。', 'Wǒ gàosu nǐ yí jiàn shì.', 'Tôi nói cho bạn biết một chuyện.'],
        ['你们班有多少人？', 'Nǐmen bān yǒu duōshao rén?', 'Lớp các bạn có bao nhiêu người?'],
        ['这件衣服没那么贵。', 'Zhè jiàn yīfu méi nàme guì.', 'Cái áo này không đắt đến thế.'],
        ['别告诉妈妈。', 'Bié gàosu māma.', 'Đừng nói cho mẹ biết.'],
        ['他可能生病了。', 'Tā kěnéng shēngbìng le.', 'Có lẽ anh ấy bị ốm rồi.'],
        ['他是我们班的同学。', 'Tā shì wǒmen bān de tóngxué.', 'Anh ấy là bạn học lớp tôi.'],
        ['我不喜欢那样做。', 'Wǒ bù xǐhuan nàyàng zuò.', 'Tôi không thích làm như vậy.'],
        ['这个本子是在哪儿买的？', 'Zhège běnzi shì zài nǎr mǎi de?', 'Quyển vở này mua ở đâu?'],
        ['孩子不能上网太长时间。', 'Háizi bù néng shàngwǎng tài cháng shíjiān.', 'Trẻ con không được lên mạng quá lâu.'],
        ['他没告诉我他的名字。', 'Tā méi gàosu wǒ tā de míngzi.', 'Anh ấy không nói cho tôi biết tên của anh ấy.']
      ],
      tcloze: [
        ['外面正下大雨呢，他_不来了。', ['可能', '告诉', '上网', '那样'], 'Wàimiàn zhèng xià dàyǔ ne, tā ___ bù lái le.', 'Bên ngoài đang mưa to, có lẽ anh ấy không đến nữa.'],
        ['我房间里不能_，我去咖啡店学习吧。', ['上网', '告诉', '那样', '可能'], 'Wǒ fángjiān li bù néng ___, wǒ qù kāfēidiàn xuéxí ba.', 'Phòng tôi không vào mạng được, tôi ra quán cà phê học vậy.'],
        ['你别_说，她会生气的。', ['那样', '上网', '可能', '班'], 'Nǐ bié ___ shuō, tā huì shēngqì de.', 'Bạn đừng nói như vậy, cô ấy sẽ giận đấy.'],
        ['医生_我，这个药一天吃两次。', ['告诉', '可能', '上网', '那样'], 'Yīshēng ___ wǒ, zhège yào yì tiān chī liǎng cì.', 'Bác sĩ nói với tôi, thuốc này một ngày uống hai lần.'],
        ['我们_的中文老师是北京人。', ['班', '可能', '那样', '上网'], 'Wǒmen ___ de Zhōngwén lǎoshī shì Běijīng rén.', 'Giáo viên tiếng Trung của lớp tôi là người Bắc Kinh.'],
        ['今天路上车很多，我_会晚到一会儿。', ['可能', '告诉', '那样', '班'], 'Jīntiān lùshang chē hěn duō, wǒ ___ huì wǎn dào yíhuìr.', 'Hôm nay trên đường nhiều xe, có thể tôi sẽ đến muộn một lát.'],
        ['我不知道他住哪儿，他没_我。', ['告诉', '可能', '上网', '班'], 'Wǒ bù zhīdào tā zhù nǎr, tā méi ___ wǒ.', 'Tôi không biết anh ấy sống ở đâu, anh ấy không nói cho tôi biết.'],
        ['你不能_跟妈妈说话，快说对不起。', ['那样', '告诉', '班', '上网'], 'Nǐ bù néng ___ gēn māma shuō huà, kuài shuō duìbuqǐ.', 'Con không được nói chuyện với mẹ như vậy, mau xin lỗi đi.'],
        ['我和她是一个_的，每天一起上课。', ['班', '可能', '那样', '告诉'], 'Wǒ hé tā shì yí ge ___ de, měi tiān yìqǐ shàngkè.', 'Tôi và cô ấy học cùng một lớp, ngày nào cũng lên lớp cùng nhau.'],
        ['他每天都_买东西。', ['上网', '告诉', '那样', '班'], 'Tā měi tiān dōu ___ mǎi dōngxi.', 'Ngày nào anh ấy cũng lên mạng mua đồ.']
      ]
    }
  },
  14: {
    1: {
      tran: [
        ['你的包真漂亮。', 'Nǐ de bāo zhēn piàoliang.', 'Túi của bạn đẹp thật.'],
        ['前面有一家商店。', 'Qiánmiàn yǒu yì jiā shāngdiàn.', 'Phía trước có một cửa hàng.'],
        ['这个电影没意思。', 'Zhège diànyǐng méi yìsi.', 'Bộ phim này chán lắm.']
      ],
      cloze: [],
      order: [
        ['门口 站着 两个 人', 'ménkǒu|zhàn zhe|liǎng ge|rén', '。'],
        ['快 过来 认识 一下 这位 老师', 'kuài|guòlai|rènshi|yíxià|zhè wèi|lǎoshī', '。']
      ],
      ttran: [
        ['我的包在哪儿？', 'Wǒ de bāo zài nǎr?', 'Túi của tôi ở đâu?'],
        ['你过年回家吗？', 'Nǐ guònián huí jiā ma?', 'Tết bạn có về nhà không?'],
        ['他站在我旁边。', 'Tā zhàn zài wǒ pángbiān.', 'Anh ấy đứng bên cạnh tôi.'],
        ['这位是王医生。', 'Zhè wèi shì Wáng yīshēng.', 'Vị này là bác sĩ Vương.'],
        ['门上写着两个字。', 'Mén shang xiě zhe liǎng ge zì.', 'Trên cửa có viết hai chữ.'],
        ['前面那个人是谁？', 'Qiánmiàn nàge rén shì shéi?', 'Người phía trước kia là ai?'],
        ['一个人吃饭没意思。', 'Yí ge rén chī fàn méi yìsi.', 'Ăn cơm một mình chán lắm.'],
        ['我们快过去吧。', 'Wǒmen kuài guòqu ba.', 'Chúng ta mau qua đó đi.'],
        ['快过年了。', 'Kuài guònián le.', 'Sắp Tết rồi.'],
        ['她穿着红色的衣服。', 'Tā chuān zhe hóngsè de yīfu.', 'Cô ấy mặc áo màu đỏ.'],
        ['包里有什么？', 'Bāo li yǒu shénme?', 'Trong túi có gì?'],
        ['医院就在前面。', 'Yīyuàn jiù zài qiánmiàn.', 'Bệnh viện ở ngay phía trước.']
      ],
      tcloze: [
        ['公交车上人很多，我是_着来的。', ['站', '包', '位', '过年'], 'Gōngjiāochē shang rén hěn duō, wǒ shì ___ zhe lái de.', 'Trên xe buýt rất đông, tôi phải đứng suốt đường đến đây.'],
        ['我的手机在_里面。', ['包', '站', '位', '过年'], 'Wǒ de shǒujī zài ___ lǐmiàn.', 'Điện thoại của tôi ở trong túi.'],
        ['今年_，我要和家人一起包饺子。', ['过年', '前面', '没意思', '位'], 'Jīnnián ___, wǒ yào hé jiārén yìqǐ bāo jiǎozi.', 'Tết năm nay tôi sẽ cùng người nhà gói sủi cảo.'],
        ['这本书_，我不想看了。', ['没意思', '过年', '前面', '包'], 'Zhè běn shū ___, wǒ bù xiǎng kàn le.', 'Quyển sách này chán lắm, tôi không muốn đọc nữa.'],
        ['那_是我们学校的新老师。', ['位', '包', '站', '前面'], 'Nà ___ shì wǒmen xuéxiào de xīn lǎoshī.', 'Vị kia là giáo viên mới của trường tôi.'],
        ['请坐_，后面的人看不见。', ['前面', '过年', '没意思', '位'], 'Qǐng zuò ___, hòumiàn de rén kàn bu jiàn.', 'Mời ngồi phía trước, người phía sau không nhìn thấy.'],
        ['别_在门口，快进来坐。', ['站', '包', '位', '过年'], 'Bié ___ zài ménkǒu, kuài jìnlai zuò.', 'Đừng đứng ở cửa, mau vào ngồi đi.'],
        ['今天不上班，也没有朋友来，真_。', ['没意思', '过年', '前面', '包'], 'Jīntiān bú shàngbān, yě méiyǒu péngyou lái, zhēn ___.', 'Hôm nay không đi làm, cũng không có bạn đến chơi, chán thật.']
      ]
    },
    2: {
      tran: [
        ['您姓什么？', 'Nín xìng shénme?', 'Ngài họ gì?'],
        ['她跳舞跳得很好。', 'Tā tiàowǔ tiào de hěn hǎo.', 'Cô ấy nhảy rất đẹp.'],
        ['那个女孩儿是谁？', 'Nàge nǚháir shì shéi?', 'Cô bé kia là ai?']
      ],
      cloze: [
        ['这个_住着五个人。', ['房子', '眼睛', '跳舞', '姓'], 'Zhège ___ zhù zhe wǔ ge rén.', 'Căn nhà này có năm người ở.'],
        ['手机看得太多，_会疼。', ['眼睛', '房子', '跳舞', '姓'], 'Shǒujī kàn de tài duō, ___ huì téng.', 'Xem điện thoại nhiều quá, mắt sẽ bị đau.'],
        ['我们学校有两个老师都_王。', ['姓', '跳舞', '眼睛', '房子'], 'Wǒmen xuéxiào yǒu liǎng ge lǎoshī dōu ___ Wáng.', 'Trường tôi có hai giáo viên đều họ Vương.']
      ],
      order: [
        ['那个 小孩儿 跳舞 跳得 非常 好', 'nàge|xiǎoháir|tiàowǔ|tiào de|fēicháng|hǎo', '。'],
        ['他 买的 房子 离公司 很近', 'tā|mǎi de|fángzi|lí gōngsī|hěn jìn', '。'],
        ['那个穿着 红裙子 的 女孩儿 姓王', 'nàge chuān zhe|hóng qúnzi|de|nǚháir|xìng Wáng', '。']
      ],
      ttran: [
        ['你的眼睛真大。', 'Nǐ de yǎnjing zhēn dà.', 'Mắt bạn to thật.'],
        ['小孩儿都喜欢玩儿。', 'Xiǎoháir dōu xǐhuan wánr.', 'Trẻ con đều thích chơi.'],
        ['我不会跳舞。', 'Wǒ bú huì tiàowǔ.', 'Tôi không biết nhảy.'],
        ['这个房子很贵。', 'Zhège fángzi hěn guì.', 'Căn nhà này rất đắt.'],
        ['我姓王，你呢？', 'Wǒ xìng Wáng, nǐ ne?', 'Tôi họ Vương, còn bạn?'],
        ['他家有两个女孩儿。', 'Tā jiā yǒu liǎng ge nǚháir.', 'Nhà anh ấy có hai bé gái.'],
        ['我想买房子。', 'Wǒ xiǎng mǎi fángzi.', 'Tôi muốn mua nhà.'],
        ['我们一起去跳舞吧。', 'Wǒmen yìqǐ qù tiàowǔ ba.', 'Chúng ta cùng đi nhảy đi.'],
        ['你的眼睛怎么了？', 'Nǐ de yǎnjing zěnme le?', 'Mắt bạn sao vậy?'],
        ['那个小孩儿几岁了？', 'Nàge xiǎoháir jǐ suì le?', 'Đứa bé kia mấy tuổi rồi?'],
        ['你快上来吧。', 'Nǐ kuài shànglai ba.', 'Bạn mau lên đây đi.'],
        ['你们老师姓什么？', 'Nǐmen lǎoshī xìng shénme?', 'Giáo viên của các bạn họ gì?']
      ],
      tcloze: [
        ['你看，那个_穿着红裙子，真好看。', ['女孩儿', '房子', '眼睛', '跳舞'], 'Nǐ kàn, nàge ___ chuān zhe hóng qúnzi, zhēn hǎokàn.', 'Bạn xem, cô bé kia mặc váy đỏ, xinh thật.'],
        ['我的_不太好，看不见前面的字。', ['眼睛', '房子', '女孩儿', '跳舞'], 'Wǒ de ___ bú tài hǎo, kàn bu jiàn qiánmiàn de zì.', 'Mắt tôi không tốt lắm, không nhìn thấy chữ ở phía trước.'],
        ['他们家买了一个大_，有五个房间。', ['房子', '眼睛', '小孩儿', '跳舞'], 'Tāmen jiā mǎi le yí ge dà ___, yǒu wǔ ge fángjiān.', 'Nhà họ mua một căn nhà lớn, có năm phòng.'],
        ['我妹妹从小就学_，现在跳得非常好。', ['跳舞', '姓', '眼睛', '房子'], 'Wǒ mèimei cóngxiǎo jiù xué ___, xiànzài tiào de fēicháng hǎo.', 'Em gái tôi học nhảy từ nhỏ, bây giờ nhảy cực kỳ đẹp.'],
        ['您好，我_李，是新来的老师。', ['姓', '跳舞', '房子', '眼睛'], 'Nín hǎo, wǒ ___ Lǐ, shì xīn lái de lǎoshī.', 'Chào ngài, tôi họ Lý, là giáo viên mới đến.'],
        ['这个_太小了，还不会说话。', ['小孩儿', '房子', '眼睛', '跳舞'], 'Zhège ___ tài xiǎo le, hái bú huì shuō huà.', 'Đứa bé này nhỏ quá, còn chưa biết nói.'],
        ['我想买个_，离公司近一点儿的。', ['房子', '眼睛', '女孩儿', '跳舞'], 'Wǒ xiǎng mǎi ge ___, lí gōngsī jìn yìdiǎnr de.', 'Tôi muốn mua một căn nhà gần công ty một chút.'],
        ['医生说，_不舒服的时候别看手机。', ['眼睛', '房子', '跳舞', '姓'], 'Yīshēng shuō, ___ bù shūfu de shíhou bié kàn shǒujī.', 'Bác sĩ nói, lúc mắt khó chịu thì đừng xem điện thoại.'],
        ['他们几个人一边唱歌，一边_，非常高兴。', ['跳舞', '眼睛', '房子', '姓'], 'Tāmen jǐ ge rén yìbiān chàng gē, yìbiān ___, fēicháng gāoxìng.', 'Mấy người họ vừa hát vừa nhảy, vui lắm.'],
        ['我家楼下住着一个_，她叫小花。', ['女孩儿', '眼睛', '房子', '跳舞'], 'Wǒ jiā lóuxià zhù zhe yí ge ___, tā jiào Xiǎohuā.', 'Dưới nhà tôi có một cô bé sống, tên là Tiểu Hoa.']
      ]
    }
  },
  15: {
    1: {
      tran: [
        ['请写上你的姓名。', 'Qǐng xiě shang nǐ de xìngmíng.', 'Hãy viết họ tên của bạn vào.'],
        ['门票多少钱一张？', 'Ménpiào duōshao qián yì zhāng?', 'Vé vào cửa bao nhiêu tiền một tấm?'],
        ['我还没出过国。', 'Wǒ hái méi chū guo guó.', 'Tôi vẫn chưa từng ra nước ngoài.']
      ],
      cloze: [],
      order: [
        ['你 可以 再说 一次 吗', 'nǐ|kěyǐ|zài shuō|yí cì|ma', '？'],
        ['他是 我的 高中 老师', 'tā shì|wǒ de|gāozhōng|lǎoshī', '。']
      ],
      ttran: [
        ['我想出国学习。', 'Wǒ xiǎng chūguó xuéxí.', 'Tôi muốn ra nước ngoài học.'],
        ['妈妈出门了。', 'Māma chūmén le.', 'Mẹ ra ngoài rồi.'],
        ['这条路很长。', 'Zhè tiáo lù hěn cháng.', 'Con đường này rất dài.'],
        ['她是我的高中同学。', 'Tā shì wǒ de gāozhōng tóngxué.', 'Cô ấy là bạn học cấp ba của tôi.'],
        ['我想再去一次北京。', 'Wǒ xiǎng zài qù yí cì Běijīng.', 'Tôi muốn đi Bắc Kinh thêm một lần nữa.'],
        ['你买门票了吗？', 'Nǐ mǎi ménpiào le ma?', 'Bạn mua vé vào cửa chưa?'],
        ['我弟弟在上高中。', 'Wǒ dìdi zài shàng gāozhōng.', 'Em trai tôi đang học cấp ba.'],
        ['你几点出门？', 'Nǐ jǐ diǎn chūmén?', 'Mấy giờ bạn ra khỏi nhà?'],
        ['这里不用写姓名。', 'Zhèlǐ búyòng xiě xìngmíng.', 'Ở đây không cần viết họ tên.'],
        ['门票太贵了。', 'Ménpiào tài guì le.', 'Vé vào cửa đắt quá.'],
        ['他出国工作了。', 'Tā chūguó gōngzuò le.', 'Anh ấy ra nước ngoài làm việc rồi.'],
        ['考试快要开始了。', 'Kǎoshì kuàiyào kāishǐ le.', 'Sắp bắt đầu thi rồi.']
      ],
      tcloze: [
        ['同学们，做题以前别忘了写_。', ['姓名', '出国', '门票', '路'], 'Tóngxuémen, zuò tí yǐqián bié wàng le xiě ___.', 'Các em, trước khi làm bài đừng quên viết họ tên.'],
        ['我哥哥去年_了，现在在外国工作。', ['出国', '高中', '姓名', '门票'], 'Wǒ gēge qùnián ___ le, xiànzài zài wàiguó gōngzuò.', 'Anh trai tôi năm ngoái ra nước ngoài rồi, bây giờ đang làm việc ở nước ngoài.'],
        ['没有_不能进去，我们去买两张吧。', ['门票', '姓名', '高中', '路'], 'Méiyǒu ___ bù néng jìnqu, wǒmen qù mǎi liǎng zhāng ba.', 'Không có vé thì không được vào, chúng ta đi mua hai tấm đi.'],
        ['我上_的时候，每天都要学习到晚上十点。', ['高中', '出国', '门票', '路'], 'Wǒ shàng ___ de shíhou, měi tiān dōu yào xuéxí dào wǎnshang shí diǎn.', 'Hồi tôi học cấp ba, ngày nào cũng phải học đến mười giờ tối.'],
        ['外面下着大雨呢，今天别_了。', ['出门', '姓名', '门票', '高中'], 'Wàimiàn xià zhe dàyǔ ne, jīntiān bié ___ le.', 'Bên ngoài đang mưa to, hôm nay đừng ra ngoài nữa.'],
        ['请问，去医院走哪条_？', ['路', '门票', '姓名', '高中'], 'Qǐngwèn, qù yīyuàn zǒu nǎ tiáo ___?', 'Xin hỏi, đến bệnh viện thì đi đường nào?'],
        ['他们俩从_开始就是好朋友。', ['高中', '门票', '出门', '路'], 'Tāmen liǎ cóng ___ kāishǐ jiù shì hǎo péngyou.', 'Hai người họ là bạn thân từ hồi cấp ba.'],
        ['爸爸早上七点就_上班了。', ['出门', '姓名', '门票', '高中'], 'Bàba zǎoshang qī diǎn jiù ___ shàngbān le.', 'Bố bảy giờ sáng đã ra khỏi nhà đi làm rồi.']
      ]
    },
    2: {
      tran: [
        ['机场离这儿很远。', 'Jīchǎng lí zhèr hěn yuǎn.', 'Sân bay cách đây rất xa.'],
        ['我买好机票了。', 'Wǒ mǎi hǎo jīpiào le.', 'Tôi mua xong vé máy bay rồi.'],
        ['外面好像下雨了。', 'Wàimiàn hǎoxiàng xià yǔ le.', 'Hình như bên ngoài mưa rồi.']
      ],
      cloze: [
        ['你看，一只小_飞进来了。', ['鸟', '机票', '机场', '飞'], 'Nǐ kàn, yì zhī xiǎo___ fēi jìnlai le.', 'Bạn xem, một chú chim nhỏ bay vào rồi.'],
        ['我_在哪儿见过他。', ['好像', '机票', '机场', '鸟'], 'Wǒ ___ zài nǎr jiàn guo tā.', 'Hình như tôi đã gặp anh ấy ở đâu rồi.'],
        ['明天我要去_送一个朋友，她要回国了。', ['机场', '机票', '好像', '飞'], 'Míngtiān wǒ yào qù ___ sòng yí ge péngyou, tā yào huí guó le.', 'Ngày mai tôi sẽ ra sân bay tiễn một người bạn, cô ấy sắp về nước.']
      ],
      order: [
        ['小鸟从 前面 飞 过来了', 'xiǎoniǎo cóng|qiánmiàn|fēi|guòlai le', '。'],
        ['孩子好像 不想 吃 那个 蛋糕', 'háizi hǎoxiàng|bù xiǎng|chī|nàge|dàngāo', '。'],
        ['我们有 两年 没 见面 了', 'wǒmen yǒu|liǎng nián|méi|jiànmiàn|le', '。']
      ],
      ttran: [
        ['机票比火车票贵。', 'Jīpiào bǐ huǒchēpiào guì.', 'Vé máy bay đắt hơn vé tàu hoả.'],
        ['机场里人很多。', 'Jīchǎng li rén hěn duō.', 'Trong sân bay rất đông người.'],
        ['小鸟飞走了。', 'Xiǎoniǎo fēi zǒu le.', 'Chú chim nhỏ bay đi rồi.'],
        ['他好像生病了。', 'Tā hǎoxiàng shēngbìng le.', 'Hình như anh ấy bị ốm rồi.'],
        ['你买机票了吗？', 'Nǐ mǎi jīpiào le ma?', 'Bạn mua vé máy bay chưa?'],
        ['我到机场了。', 'Wǒ dào jīchǎng le.', 'Tôi đến sân bay rồi.'],
        ['这只鸟真漂亮。', 'Zhè zhī niǎo zhēn piàoliang.', 'Con chim này đẹp thật.'],
        ['我一年没回家了。', 'Wǒ yì nián méi huí jiā le.', 'Tôi một năm không về nhà rồi.'],
        ['他好像不认识我。', 'Tā hǎoxiàng bú rènshi wǒ.', 'Hình như anh ấy không quen tôi.'],
        ['鸟会飞。', 'Niǎo huì fēi.', 'Chim biết bay.'],
        ['我有点儿想家。', 'Wǒ yǒudiǎnr xiǎng jiā.', 'Tôi hơi nhớ nhà.'],
        ['今天的机票很便宜。', 'Jīntiān de jīpiào hěn piányi.', 'Vé máy bay hôm nay rất rẻ.']
      ],
      tcloze: [
        ['我想坐飞机去，你能帮我看看_多少钱吗？', ['机票', '机场', '好像', '鸟'], 'Wǒ xiǎng zuò fēijī qù, nǐ néng bāng wǒ kànkan ___ duōshao qián ma?', 'Tôi muốn đi máy bay, bạn có thể xem giúp tôi vé bao nhiêu tiền không?'],
        ['他家离_很近，每天都能看见很多飞机。', ['机场', '机票', '好像', '鸟'], 'Tā jiā lí ___ hěn jìn, měi tiān dōu néng kànjiàn hěn duō fēijī.', 'Nhà anh ấy gần sân bay, ngày nào cũng nhìn thấy rất nhiều máy bay.'],
        ['前面那个人_是我的高中同学。', ['好像', '机票', '机场', '飞'], 'Qiánmiàn nàge rén ___ shì wǒ de gāozhōng tóngxué.', 'Người phía trước kia hình như là bạn học cấp ba của tôi.'],
        ['从这里_到北京要三个小时。', ['飞', '鸟', '机票', '机场'], 'Cóng zhèlǐ ___ dào Běijīng yào sān ge xiǎoshí.', 'Từ đây bay đến Bắc Kinh mất ba tiếng.'],
        ['你听，外面有只_在唱歌呢。', ['鸟', '机票', '机场', '飞'], 'Nǐ tīng, wàimiàn yǒu zhī ___ zài chàng gē ne.', 'Bạn nghe xem, bên ngoài có con chim đang hót kìa.'],
        ['过年的时候_都很贵，早点儿买吧。', ['机票', '机场', '好像', '鸟'], 'Guònián de shíhou ___ dōu hěn guì, zǎo diǎnr mǎi ba.', 'Dịp Tết vé máy bay rất đắt, mua sớm một chút đi.'],
        ['你的飞机几点到？我去_等你。', ['机场', '机票', '好像', '鸟'], 'Nǐ de fēijī jǐ diǎn dào? Wǒ qù ___ děng nǐ.', 'Máy bay của bạn mấy giờ đến? Tôi ra sân bay đợi bạn.'],
        ['天阴了，_要下雨了。', ['好像', '机票', '机场', '飞'], 'Tiān yīn le, ___ yào xià yǔ le.', 'Trời âm u rồi, hình như sắp mưa.'],
        ['那只小鸟会_了，真好。', ['飞', '鸟', '机票', '机场'], 'Nà zhī xiǎoniǎo huì ___ le, zhēn hǎo.', 'Chú chim nhỏ kia biết bay rồi, hay quá.'],
        ['孩子说他想和小_一样，飞得高高的。', ['鸟', '飞', '机票', '机场'], 'Háizi shuō tā xiǎng hé xiǎo___ yíyàng, fēi de gāogāo de.', 'Đứa bé nói nó muốn giống như chú chim nhỏ, bay thật cao.']
      ]
    }
  }
};
