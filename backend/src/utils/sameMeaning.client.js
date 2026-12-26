/* So câu tiếng Trung học sinh gõ với đáp án mẫu: khác chữ nhưng cùng nghĩa, đúng ngữ pháp thì vẫn là đúng.
 * Cô quyết định 26/12: câu dịch chấp nhận mọi cách nói đúng, không tính dấu câu, viết số hay viết chữ đều được.
 * Chạy trong file HTML bài học (nối vào cuối file, xem resultCapture.js; flexAnswer.client.js gọi) và chạy được bằng
 * Node để thử (backend/test/sameMeaning.test.js).
 *
 * Cách làm: đưa cả 2 câu về cùng một dạng gọn (số -> chữ số, từ đồng nghĩa -> 1 từ, "V không V" -> "V ... 吗",
 * "hôm nay tôi" -> "tôi hôm nay"...) rồi so. Nhiều từ chỉ đồng nghĩa trong một số nghĩa, nên được so kèm câu
 * tiếng Việt của đề: 可以 = 能 khi đề là "có thể", 饭店 = 宾馆 khi đề là "khách sạn".
 * Sai thứ tự từ, thiếu từ, thừa từ thì 2 dạng gọn khác nhau -> vẫn sai như trước.
 *
 * Thêm cách nói mới: thêm 1 dòng vào WORDS: [nghĩa tiếng Việt phải có trong đề (null = luôn đúng), 'từ1|từ2|...'].
 * Không dùng lookbehind (?<= trong regex: iPhone đời cũ báo lỗi cả file. */
(function (root) {
  var DIGIT = { '零': 0, '〇': 0, '一': 1, '幺': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
  var UNIT = { '十': 10, '百': 100, '千': 1000 };

  // Học sinh dùng bàn phím chữ phồn thể.
  var TRAD = '們么個個這这來来時时說说話话謝谢見见請请問问學学習习國国漢汉語语錢钱塊块點点鐘钟現现電电腦脑視视影影買买賣卖東东車车飛飞機机場场館馆飯饭麵面雞鸡魚鱼蘋苹貓猫醫医歲岁愛爱歡欢對对關关係系沒没開开門门過过還还會会後后邊边裡里裏里麼么嗎吗媽妈爺爷貴贵漂漂亮亮認认識识誰谁幾几號号離离遠远從从給给讓让覺觉書书筆笔號号覺觉聽听寫写讀读樓楼層层衣衣褲裤紅红綠绿藍蓝黃黄長长間间頭头髮发熱热氣气風风陽阳雲云樂乐高高興兴忙忙累累運运動动戲戏師师員员業业課课試试題题難难錯错準准備备經经濟济標标價价應应該该為为什什樣样種种條条張张雙双隻只兩两萬万與与跟跟較较慢慢網网郵邮銀银線线園园圖图體体藥药頓顿歷历結结婚婚親亲爾尔歐欧韓韩臺台灣湾';
  var trad = {};
  for (var t = 0; t < TRAD.length; t += 2) if (TRAD[t] !== TRAD[t + 1]) trad[TRAD[t]] = TRAD[t + 1];

  /** Từ đồng nghĩa. Từ đầu dòng là dạng gọn. Từ dài được thay trước. */
  var WORDS = [
    // Luôn thay được cho nhau
    [null, '哪里|哪儿|什么地方'], [null, '这里|这儿|这边'], [null, '那里|那儿|那边'],
    [null, '一点|一点儿'], [null, '有点|有点儿|有一点|有一点儿'], [null, '一会|一会儿'], [null, '玩|玩儿'], [null, '事|事儿'],
    [null, '一起|一块儿|一同'], [null, '好好|好好儿'], [null, '慢慢|慢慢儿'], [null, '画|画儿'], [null, '花|花儿'], [null, '面条|面条儿'],
    [null, '爸|爸爸|父亲'], [null, '妈|妈妈|母亲'], [null, '哥|哥哥'], [null, '姐|姐姐'], [null, '弟|弟弟'], [null, '妹|妹妹'],
    [null, '爷|爷爷'], [null, '奶|奶奶'], [null, '爸妈|父母'], [null, '女儿|闺女'], [null, '孩子|小孩儿|小孩|小孩子'],
    [null, '你|您'], [null, '他们|她们'], [null, '我们|咱们|咱'], [null, '老婆|妻子|太太'], [null, '老公|丈夫'],
    [null, '中文|汉语'], [null, '没有|没'], [null, '别|不要'], [null, '不用|不必|不需要'],
    [null, '但是|可是|不过'], [null, '所以|因此'], [null, '如果|要是|假如'], [null, '因为|由于'],
    [null, '和|跟|与|同'], [null, '或者|或'], [null, '怎么样|怎样|如何'], [null, '已经|已'], [null, '马上|立刻|立即'],
    [null, '以后|之后'], [null, '以前|之前'], [null, '的时候|时'], [null, '小时|个小时|个钟头|钟头'],
    [null, '里|里面|里边|里头'], [null, '上|上面|上边'], [null, '下|下面|下边'], [null, '外|外面|外边|外头'],
    [null, '前|前面|前边'], [null, '后|后面|后边'], [null, '左|左边|左面'], [null, '右|右边|右面'], [null, '旁边|边上'],
    [null, '星期|礼拜'], [null, '常|常常|经常|时常'], [null, '每天|天天|每日'], [null, '应该|应当'], [null, '必须|必需'],
    [null, '出租车|的士|计程车'], [null, '打车|打的|坐出租车|坐的士'], [null, '公交车|公共汽车|公交|巴士'], [null, '自行车|单车|脚踏车'], [null, '地铁|地下铁'],
    [null, '飞机场|机场'], [null, '冰淇淋|冰激凌|冰棍'], [null, '西红柿|番茄'], [null, '土豆|马铃薯'], [null, '电脑|计算机'], [null, '电视|电视机'],
    [null, '手机|移动电话'], [null, '医生|大夫'], [null, '超市|超级市场'], [null, '熊猫|大熊猫'], [null, '空调|冷气'], [null, '洗手间|厕所|卫生间'],
    [null, '药店|药房'], [null, '生病|得病'], [null, '发烧|发热'], [null, '感冒|着凉'], [null, '照片|相片'], [null, '拍照|照相'],
    [null, '橘子|桔子'], [null, '猕猴桃|奇异果'], [null, '草莓|士多啤梨'], [null, '汉堡|汉堡包'], [null, '比萨饼|披萨|比萨|匹萨'],
    [null, '自己|自个儿'], [null, '看见|看到'], [null, '听见|听到'], [null, '遇见|遇到|碰到|碰见'], [null, '互相|相互'],
    [null, '大概|大约'], [null, '刚|刚刚'], 
    [null, '昨天晚上|昨晚'], [null, '今天晚上|今晚'], [null, '明天晚上|明晚'], [null, '今天早上|今早'], [null, '明天早上|明早'],
    [null, '多久|多长时间|多少时间'], [null, '年纪|年龄|岁数'], [null, '普通话|国语'], [null, '认为|觉得'],
    [null, '很|非常|特别|挺|相当|极其|超级'],
    // Chỉ thay được khi đề tiếng Việt có nghĩa này
    ['quá|thật|ghê', '太|真|真的太|好太'],
    ['có thể|được', '能|可以|能够'], ['muốn', '想|要|想要'], ['cần|phải', '要|需要|得|必须|应该要'], ['nên', '应该|该'],
    ['sẽ', '会|将|将会|要'], ['sắp', '快要|就要|快|要|马上就要|马上要'], ['biết', '会|能'],
    ['thích|yêu', '喜欢|爱|喜爱'], ['học', '学|学习'], ['đọc|xem', '看|读|阅读'], ['đọc', '读|念'],
    ['đi', '去|到'], ['đến|tới', '到|来'], ['đi|ngồi|bằng|bắt', '坐|乘|乘坐|搭'], ['cho|tặng|gửi|đưa', '给|送给|送'],
    ['bảo|để|cho|nhờ|mời|khiến', '让|叫|使'], ['giúp', '帮|帮助'], ['nói|kể|bảo', '说|讲'], ['nói chuyện|trò chuyện|tán gẫu', '聊天|说话|谈话|聊天儿|讲话'],
    ['đẹp|xinh', '漂亮|好看|美|美丽'], ['vui|hạnh phúc', '高兴|开心|快乐|愉快'], ['thú vị|hay', '有意思|有趣|好玩'], ['buồn', '难过|伤心'],
    ['ngon', '好吃|美味'], ['khỏe|khoẻ', '健康|好'], ['bẩn', '脏|不干净'], ['giỏi', '厉害|棒'], ['nhanh', '快|迅速'],
    ['dễ', '容易|简单'], ['đơn giản', '简单|容易'], ['rẻ', '便宜|不贵'], ['trẻ em|trẻ con|em bé|cháu bé|trẻ nhỏ', '孩子|小朋友|儿童'],
    ['nhiều|không ít|đông', '很多|许多|不少|好多|好些'], ['một vài|một số|vài|mấy', '几个|一些|有些'], ['tất cả|mọi|đều', '都|全|全都|全部'],
    ['chỉ', '只|就|只是|仅|仅仅'], ['tại sao|vì sao|sao ', '为什么|怎么|为何'], ['khi nào|lúc nào|bao giờ|mấy giờ', '什么时候|何时|啥时候'],
    ['lúc nào|mấy giờ', '什么时候|几点'], ['gì', '什么|啥'], ['ai', '谁|哪位|哪个人'],
    ['hiểu|rõ', '懂|明白|清楚'], ['cảm ơn', '谢谢|多谢|感谢'], ['xin lỗi', '对不起|抱歉|不好意思|很抱歉'], ['không sao', '没关系|没事|没事儿|不要紧|没有关系|没有事'],
    ['khách sáo|không có gì|đừng khách', '不客气|不用谢|别客气|不谢|不用客气'], ['tạm biệt|chào', '再见|拜拜'],
    ['chào', '你好|你们好|你好啊'], ['xin hỏi|cho hỏi', '请问|问一下|请问一下'], ['chờ|đợi', '等|等待'], ['nhà hàng|quán ăn|quán cơm|tiệm ăn|quán', '饭店|饭馆|餐厅|餐馆|饭馆儿'],
    ['khách sạn|nhà khách|nhà nghỉ', '宾馆|酒店|饭店|旅馆'], ['cửa hàng|tiệm|shop|quán', '商店|店|小店'], ['ga |nhà ga|bến xe', '火车站|车站'],
    ['tan làm|tan ca|tan sở', '下班|下了班'], ['đi làm|làm việc', '上班|工作'], ['công việc', '工作|活儿'], ['về nhà', '回家|回家去'],
    ['mua sắm|mua đồ|đi chợ', '买东西|购物'], ['khám bệnh|khám bác sĩ|đi khám', '看病|看医生'], ['uống thuốc', '吃药|喝药'],
    ['tập thể dục|thể thao|vận động|tập luyện|rèn luyện', '运动|锻炼|锻炼身体|做运动|健身'], ['dự định|định|kế hoạch|tính ', '打算|计划|准备|想'], ['chuẩn bị', '准备|打算'],
    ['có lẽ|có thể|chắc', '可能|也许|或许|大概'], ['khoảng|chừng', '大概|差不多'], ['cảm thấy|thấy|nghĩ|cho rằng|nhận thấy', '觉得|感觉|认为'], ['nhớ', '记得|记住|记'],
    ['sáng', '早上|早晨|上午|清晨'], ['tối|đêm', '晚上|夜里|夜晚'], ['trưa', '中午|正午'], ['hiện|bây giờ|giờ|lúc này|lúc nãy', '现在|目前|这会儿|这时'], ['lúc nãy|vừa rồi|vừa nãy', '刚才|刚刚'],
    ['năm sau|sang năm|năm tới', '明年|来年'], ['sau đó|rồi', '然后|之后|以后|接着'], ['sau này|về sau|tương lai', '以后|将来|今后'], ['trước đây|trước kia|hồi trước|ngày trước', '以前|过去|从前'], ['trước tiên|trước hết|đầu tiên|trước', '先|首先'],
    ['bạn gái', '女朋友|女友'], ['bạn trai', '男朋友|男友'], ['bạn cùng lớp|bạn học|học sinh', '同学|同班同学'], ['các bạn|mọi người|cả lớp', '大家|你们|同学们|各位'], ['chồng', '老公|先生|爱人'], ['vợ', '老婆|爱人'],
    ['gia đình|nhà|người nhà', '家人|家里人'], ['món|đồ ăn|thức ăn', '菜|饭菜'], ['đồ ăn|đồ|món|thức ăn', '东西|食物'], ['cơm', '饭|米饭'], ['mì', '面条|面'], ['cốc|ly|chén', '杯子|水杯'], ['ví', '钱包|钱夹'],
    ['quần áo|áo quần|đồ', '衣服|服装'], ['nước ép|nước trái cây|nước hoa quả', '果汁|水果汁'], ['nhân viên', '服务员|店员|工作人员'], ['phòng', '房间|屋子'],
    ['xe', '车|汽车'], ['xe hơi|ô tô|xe', '汽车|小汽车|轿车'], ['tàu', '火车|列车'], ['tiền lẻ', '零钱|零钱儿'], ['tệ|đồng|nghìn|đô', '块|元|块钱|元钱'], ['bơi', '游泳|游'], ['chơi bóng', '打球|玩球'], ['leo núi', '爬山|登山'],
    ['ngủ', '睡觉|睡'], ['dậy', '起床|起来'], ['nghỉ', '休息|歇'], ['tìm', '找|寻找'], ['gặp', '见|遇见|见到'], ['gọi điện', '打电话|打个电话|去电话'], ['mở', '开|打开'], ['đóng|tắt', '关|关上'], ['mặc', '穿|穿着'], ['đội|đeo', '戴|戴着'],
    ['đến muộn|đi muộn|muộn', '迟到|来晚|来晚了'], ['du lịch', '旅游|旅行'], ['tham quan', '参观|游览'],
    ['tuyết', '下雪|下大雪'], ['chủ nhật', '星期天|星期日'], ['cuối tuần', '周末|星期末'], ['tặng quà|quà', '礼物|礼品'], ['vui lòng|xin|hãy', '请|麻烦'], ['vẫn|còn', '还|仍然'], ['càng|hơn', '更|更加'],
    ['nhất', '最|最为'], ['của tôi|của mình', '我的|我自己的'], ['nổi tiếng', '有名|著名|出名'], ['yên tĩnh', '安静|宁静'], ['lạnh', '冷|寒冷'], ['nóng', '热|炎热'], ['mệt', '累|疲劳'], ['bận', '忙|忙碌'], ['ở', '住|住在'],
    ['đau', '疼|痛'], ['tiếng anh', '英语|英文'], ['tiếng pháp', '法语|法文'], ['tiếng nhật', '日语|日文'], ['tiếng hàn', '韩语|韩文|韩国语'], ['tiếng việt', '越南语|越语|越南文'], ['tiếng trung|tiếng hoa|tiếng hán', '中文|普通话|中国话|华语']
  ].map(function (row) {
    var list = row[1].split('|');
    return { vi: row[0] ? row[0].split('|').map(function (v) { return ' ' + v.trim() + ' '; }) : null, to: list[0], re: new RegExp(list.slice().sort(function (a, b) { return b.length - a.length; }).join('|'), 'g') };
  });

  var PERSON = '(?:[我你他她它]们?|咱们|大家|老师|小[\\u4e00-\\u9fff]|[李王张刘陈林白高谢马周黄赵](?:老师|先生|小姐|医生|经理|[\\u4e00-\\u9fff])|[我你他她](?:的)?(?:爸妈|爸|妈|哥|姐|弟|妹|爷|奶|孩子|老公|老婆|朋友|同学|老师|家人|女儿|儿子))';
  // Số đã đổi thành chữ số trước khi so các mẫu này.
  var CLOCK = '(?:\\d+点(?:半|\\d+分?|\\d刻)?|星期[\\d天日]|\\d+月(?:\\d+号)?|\\d+号|\\d+年)';
  var DAY = '(?:今天|明天|昨天|后天|前天|今年|明年|去年|现在|最近|以前|以后|刚才|每天|每个?星期|每年|每个?月|[上下这]个?(?:星期[\\d天日]?|月|周)|周末|早上|晚上|中午|下午|上午)';
  var TIME = '(?:' + DAY + '|' + CLOCK + ')(?:的)?(?:' + DAY + '|' + CLOCK + ')*';
  var TIME_FIRST = new RegExp('^((?:' + TIME + ')+)(' + PERSON + ')');
  var KIN = '爸妈|爸|妈|哥|姐|弟|妹|爷|奶|孩子|老公|老婆|女朋友|男朋友|朋友|同学|老师|家人|女儿|儿子|家|学校|公司|班';
  var MEASURE = '个只本位张件条杯口块岁天次家间种辆双瓶碗把支节门台部套封首座盘斤';

  var one = function (s, re, to) { return s.replace(re, to); };

  /** 三十八 -> 38, 二零二六 -> 2026. Chữ số liền nhau viết lần lượt nên "星期六七点" và "星期六7点" ra như nhau. */
  function digits(run) {
    if (!/[零〇一幺二两三四五六七八九]/.test(run) && run !== '十') return run; // 千万, 百 ... trong từ ghép
    if (!/[十百千]/.test(run)) return run.replace(/./g, function (c) { return DIGIT[c]; });
    var total = 0; var cur = 0; var last = 0; var zero = false; var had = false;
    for (var i = 0; i < run.length; i += 1) {
      var c = run[i];
      if (UNIT[c]) {
        total += (had ? cur : 1) * UNIT[c];
        cur = 0; had = false; last = UNIT[c]; zero = false;
      } else {
        if (had) return run.replace(/./g, function (x) { return x in DIGIT ? DIGIT[x] : x; }); // 六二十... không phải 1 số
        cur = DIGIT[c]; had = true;
        if (cur === 0) { zero = true; had = false; }
      }
    }
    if (had && last >= 100 && !zero) cur *= last / 10; // 一百二 = 120
    return String(total + cur);
  }

  /** Bỏ dấu câu, khoảng trắng; số về chữ số. Chỉ khác nhau ở mức này thì chắc chắn là cùng một câu. */
  function plain(text) {
    var s = String(text || '');
    if (s.normalize) s = s.normalize('NFKC');
    s = s.replace(/(\d{1,2})[:：](\d{2})/g, function (m, h, min) { return h + '点' + (+min ? +min + '分' : ''); });
    s = s.replace(/[a-z\u00c0-\u024f\u1e00-\u1eff]+/gi, function (w) { return /[\u00c0-\u024f]/.test(w) ? '' : w; }); // pinyin xen giữa chữ Hán
    s = s.replace(/[^\u3400-\u9fffA-Za-z0-9〇]/g, '').toLowerCase();
    s = s.replace(/[\u3400-\u9fff]/g, function (c) { return trad[c] || c; });
    s = s.replace(/[零〇一幺二两三四五六七八九十百千]+/g, digits);
    return s;
  }

  /** Câu nghe chép: nghe không phân biệt được 他/她/它. */
  function heard(text) { return plain(text).replace(/[她它]/g, '他'); }

  var lastVi = null; var lastWords = null;
  /** Các dòng WORDS dùng được cho đề này. So theo từng tiếng: "đi" không khớp "điện". */
  function wordsFor(raw) {
    if (raw !== lastVi) {
      var low = ' ' + raw.replace(/[^\p{L}\d]+/gu, ' ').trim() + ' ';
      lastVi = raw;
      lastWords = WORDS.filter(function (w) { return !w.vi || w.vi.some(function (v) { return low.indexOf(v) >= 0; }); });
    }
    return lastWords;
  }

  function canon(text, vi) {
    var s = plain(text);
    s = one(s, /(^|[^点\d])10分(?!钟)/g, '$1很'); // 十分高兴
    // Giờ, ngày, tiền
    s = one(s, /(\d)点钟/g, '$1点');
    s = one(s, /点30分?/g, '点半');
    s = one(s, /点15分?/g, '点1刻');
    s = one(s, /点(\d+)分/g, '点$1');
    s = one(s, /点0(\d)/g, '点$1');
    s = one(s, /周(?=[1-6日天])/g, '星期');
    s = one(s, /礼拜/g, '星期');
    s = one(s, /星期日/g, '星期天');
    s = one(s, /([上下这])周/g, '$1个星期');
    s = one(s, /([上下这])星期/g, '$1个星期');
    s = one(s, /(\d)周(?!末)/g, '$1个星期');
    s = one(s, /(\d)日/g, '$1号');
    s = one(s, /(\d)(?:块|元)钱/g, '$1块');
    s = one(s, /(\d)元/g, '$1块');
    s = one(s, /块(\d)(?:毛|角)/g, '块$1');
    s = one(s, /半个?(?:小时|钟头)/g, '30分钟');
    s = one(s, /公斤/g, '千克');

    // Hỏi "V không V" = "V ... 吗". Dùng cả hai cùng lúc là sai ngữ pháp.
    s = one(s, /(喜欢|可以|知道|认识|觉得|愿意)不\1/g, '$1不$1');
    var asked = s;
    s = one(s, /喜欢不喜欢|喜不喜欢/g, '喜欢');
    s = one(s, /可以不可以|可不可以/g, '可以');
    s = one(s, /知不知道|知道不知道/g, '知道');
    s = one(s, /认不认识|认识不认识/g, '认识');
    s = one(s, /愿不愿意/g, '愿意');
    s = one(s, /有没有/g, '有');
    s = one(s, /([\u4e00-\u9fff])不\1/g, '$1');
    if (asked !== s) s = one(s, /呢$/, '') + (/吗$/.test(s) ? '✗' : '吗');

    // Thử một chút: 看看 = 看一看 = 看一下
    s = one(s, /([看听问想说试等找用尝读写讲聊玩走])1?\1(?!的)/g, '$11下');
    s = one(s, /一下儿/g, '1下');

    // Từ đồng nghĩa
    s = one(s, /1(?=点|会|起|块儿|同|些)/g, '一');
    var raw = String(vi || '').toLowerCase();
    s = one(s, /正在/g, '在');
    wordsFor(raw).forEach(function (w) { s = s.replace(w.re, w.to); });

    // Từ đệm, mạo từ
    s = one(s, /1(?=[个件本张条杯瓶碗位家只辆双块份套])/g, ''); // 买(一)件衣服
    s = one(s, /(\d|[这那哪几每])(?:位|名)(?=[\u4e00-\u9fff])/g, '$1个');
    s = one(s, /([这那])1?(?:所|间|家)(?=学校|公司|商店|饭店|宾馆|医院|房间)/g, '$1个');
    s = s.replace(new RegExp('([我你他她它]们?)的(?=' + KIN + ')', 'g'), '$1');
    s = one(s, /([红黄蓝绿白黑灰紫粉])色?的?(?=[\u4e00-\u9fff])/g, '$1');
    s = one(s, /([今明昨后前]天|现在|今年|明年)是(?=星期|\d)/g, '$1');
    s = one(s, /有(?=\d+岁)/g, '');
    s = one(s, /是不是/g, '是');
    s = one(s, /太([^了不]{1,5})了(?=$|吗|吧)/g, '太$1');
    s = one(s, /正?在([^了]+)呢$/, '在$1');
    if (/已经.*了/.test(s)) s = one(s, /已经/, '');
    s = one(s, /如果(.+?)的话/, '如果$1');
    s = one(s, /打电话给([\u4e00-\u9fff]{1,4})$/, '给$1打电话');
    s = one(s, /(多少钱|几块)((?:1|一)?[斤个件本条张杯瓶双公])$/, '$2$1');
    s = one(s, /([说写唱跳打踢游做开])(得?)([\u4e00-\u9fff]{1,3})\1得/g, '$3$1得'); // 说汉语说得好 = 汉语说得好

    // Tiếng đệm cuối câu
    s = one(s, /[啊呀哦啦嘛哇噢]+$/, '');
    s = one(s, /[啊呀哦啦嘛哇噢]+(?=吗$)/, '');
    if (/[什么谁哪几多怎]/.test(s) && s.length > 4) s = one(s, /呢$/, '');
    if (!/nhỉ|chứ|chắc|đúng không|phải không|à\?/.test(raw)) s = one(s, /吧$/, '');

    // Thời gian đứng trước hay sau chủ ngữ đều đúng; đứng cuối câu thì không.
    s = s.replace(TIME_FIRST, '$2$1');
    return s;
  }

  var AFTER = /[去来买吃喝看做写回到开坐学说听穿打找给送见]/;

  /** 去了医院 = 去医院了. Chữ 了 của học sinh phải ở cuối câu hoặc đúng chỗ như đáp án mẫu. */
  function sameLe(ref, got, refText, gotText) {
    if (/了[\d几]/.test(plain(refText)) && !/了[\d几]/.test(plain(gotText))) return false; // 吃了一个 ≠ 吃一个了
    if (ref.replace(/了/g, '') !== got.replace(/了/g, '')) return false;
    var spots = function (s) {
      var out = []; var n = 0;
      for (var i = 0; i < s.length; i += 1) { if (s[i] === '了') out.push(n); else n += 1; }
      return out;
    };
    var a = spots(ref); var b = spots(got);
    if (!a.length || !b.length) return false;
    var bare = got.replace(/了/g, '');
    var end = bare.replace(/[吗吧呢]$/, '').length;
    return b.every(function (x) { return x === end || a.indexOf(x) >= 0 || (a.indexOf(end) >= 0 && AFTER.test(bare[x - 1] || '')); });
  }

  /** "二个人" sai ngữ pháp (phải là 两个人), dù viết số 2 thì được. */
  function wrongTwo(text, ref) {
    var re = new RegExp('(?:^|[^十百千第零〇一二三四五六七八九期周拜\\d])二[' + MEASURE + ']');
    return re.test(text) && !re.test(ref);
  }

  // Cách dịch soạn tay của từng câu (moreAnswers.client.js): mẫu "{a|b|}" thành regex, so với câu của học sinh đã làm gọn.
  var MORE = root.__hskMore || (typeof module === 'object' && module.exports ? require('./moreAnswers.client.js') : {});
  var byRef = {};
  Object.keys(MORE).forEach(function (k) { byRef[plain(k)] = MORE[k]; });
  var light = function (text) {
    return plain(text).replace(/您/g, '你').replace(/([点会玩])儿/g, '$1').replace(/([哪那这])儿/g, '$1里')
      .replace(/非常|特别|挺/g, '很').replace(/看到/g, '看见').replace(/汉语/g, '中文').replace(/爸爸/g, '爸').replace(/妈妈/g, '妈').replace(/姐姐/g, '姐');
  };
  function byHand(ref, got) {
    var list = byRef[plain(ref)];
    if (!list) return false;
    var s = light(got);
    return list.some(function (p, i) {
      if (typeof p === 'string') {
        p = list[i] = new RegExp('^' + p.split(/[{}]/).map(function (piece, n) {
          return n % 2 ? '(?:' + piece.split('|').map(light).join('|') + ')' : light(piece);
        }).join('') + '[啊呀哦啦嘛哇]?$');
      }
      return p.test(s);
    });
  }

  /**
   * ref: đáp án mẫu; got: câu học sinh gõ; vi: câu tiếng Việt của đề (bỏ trống = câu nghe chép, chỉ bỏ qua dấu câu và
   * cách viết số). Trả true khi câu học sinh cũng đúng.
   */
  function same(ref, got, vi) {
    if (!ref || !got || !/[\u3400-\u9fff\d]/.test(got)) return false;
    if (wrongTwo(got, ref)) return false;
    if (!vi) return heard(ref) === heard(got);
    if (plain(ref) === plain(got)) return true;
    var a = canon(ref, vi); var b = canon(got, vi);
    if (b.indexOf('✗') >= 0 || !b) return false;
    return a === b || sameLe(a, b, ref, got) || byHand(ref, got);
  }

  var api = { same: same, canon: canon, plain: plain, known: function (ref) { return !!byRef[plain(ref)]; } };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.__hskSame = api;
}(typeof window === 'undefined' ? this : window));
