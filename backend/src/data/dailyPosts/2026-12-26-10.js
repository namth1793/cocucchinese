/** Học Boyal sơ cấp 2 theo từng bài: bài 20 đến 25. Từ vựng lấy từ file bài học; đoạn đọc, ví dụ và bài tập do HSK 360 tự soạn. */
const VOCAB = require('../boyaVocab.json');
const LESSONS = require('../boyaLessons');

const SERIES = 'Học Boyal sơ cấp 2 theo từng bài';
const zh = (s) => `<span lang="zh">${s}</span>`;
const slugOf = (n) => `boya-so-cap-2-bai-${n}`;
const table = (rows) => `<table>
<thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th></tr></thead>
<tbody>
${rows.map(([h, p, v]) => `<tr><td>${zh(h)}</td><td>${p}</td><td>${v}</td></tr>`).join('\n')}
</tbody>
</table>`;
const line = ([h, p, v]) => `<p>${zh(h)}<br>${p}<br><em>${v}</em></p>`;
const list = (items, start = 1) => `<ol${start > 1 ? ` start="${start}"` : ''}>\n${items.map((x) => `<li>${x}</li>`).join('\n')}\n</ol>`;

function build(n, d) {
  const lesson = `/lessons/${LESSONS[n].id}`;
  const near = [n - 1, n + 1].filter((x) => LESSONS[x])
    .map((x) => `<a href="/bai-viet/${slugOf(x)}">Boyal sơ cấp 2 bài ${x}</a>`).join(' và ');
  return `
<p><strong>Boyal sơ cấp 2 bài ${n}</strong> tên là ${zh(d.hz)}, nghĩa là "${d.vi}". ${d.intro}</p>
<p>Muốn nghe bài khoá và làm bài chấm điểm ngay, bạn mở <a href="${lesson}">bài học tương tác ${zh(d.hz)}</a>.</p>

<h2>Bài khoá nói về điều gì?</h2>
<p>${d.summary}</p>

<h2>Từ vựng Boyal sơ cấp 2 bài ${n}</h2>
${table(VOCAB[n])}
<p><strong>Dễ nhầm:</strong> ${d.confuse}</p>

<h2>Ngữ pháp bài ${n}</h2>
${d.grammar.map((g, i) => `<h3>${i + 1}. ${g.h}</h3>\n<p>${g.t}</p>\n${g.ex.map(line).join('\n')}`).join('\n')}

<h2>Đoạn đọc thêm</h2>
<p>Đoạn này do HSK 360 tự viết, dùng lại từ và ngữ pháp của bài.</p>
${d.read.map(line).join('\n')}

<h2>Bài tập bài ${n} có đáp án</h2>
<p><strong>A. Chọn từ đúng</strong></p>
${list(d.fill.map(([q, a]) => `${zh(q)} ${a}`))}
<p><strong>B. Sắp xếp thành câu</strong></p>
${list(d.order.map(([q]) => zh(q)), 6)}
<p><strong>C. Dịch sang tiếng Trung</strong></p>
${list(d.trans.map(([q]) => q), 8)}
<h3>Đáp án</h3>
${list([...d.fill.map((x) => x[2]), ...d.order.map((x) => zh(x[1])), ...d.trans.map((x) => `${zh(x[1])} ${x[2]}`)])}
<p>Câu 8 đến 10 có thể có cách dịch khác vẫn đúng.</p>

<h2>Học tiếp</h2>
<p>Làm đúng từ 8 câu là bạn nắm được bài. Bạn học tiếp ${near}, hoặc xem lại <a href="/bai-viet/boya-so-cap-2">giới thiệu sách Boyal sơ cấp 2</a> và bảng <a href="/bai-viet/boya-tuong-duong-hsk-may">Boyal tương đương HSK mấy</a>. ${d.end || ''}</p>
`;
}

const DATA = {
  20: {
    hz: '好咖啡总是放在热杯子里的', vi: 'Cà phê ngon luôn được để trong cốc nóng', hanzi: '咖', short: ['Cà phê ngon', 'trong cốc nóng'],
    intro: 'Bài có 31 từ mới và 2 tên riêng. Đây là bài ôn tập, nên phần ngữ pháp gom lại các mẫu từ bài 16 đến bài 19.',
    summary: 'Hai vợ chồng đi du lịch châu Âu, ghé Rô-ma và được bạn dẫn đi uống cà phê. Người vợ ngạc nhiên vì chiếc cốc sứ vẫn còn nóng. Người phục vụ giải thích rằng cốc nguội làm cà phê nguội theo và bớt thơm. Từ chuyện nhỏ ấy, tác giả nghĩ tới cách mình muốn sống.',
    confuse: `${zh('端')} là bưng, bê đồ đi (bưng trà, bê đĩa). ${zh('捧')} là nâng bằng cả hai tay, thường vì quý hoặc sợ rơi.`,
    grammar: [
      { h: '一边……一边……: vừa… vừa…', t: 'Hai động tác cùng một người làm, cùng một lúc.', ex: [['我一边吃早饭，一边听新闻。', 'Wǒ yìbiān chī zǎofàn, yìbiān tīng xīnwén.', 'Tôi vừa ăn sáng vừa nghe tin tức.']] },
      { h: '除了……以外，还 / 都……', t: `Đi với ${zh('还')} là tính thêm. Đi với ${zh('都')} là trừ ra.`, ex: [['除了茶以外，我还喜欢咖啡。', 'Chúle chá yǐwài, wǒ hái xǐhuan kāfēi.', 'Ngoài trà ra, tôi còn thích cà phê.'], ['除了他以外，大家都来了。', 'Chúle tā yǐwài, dàjiā dōu lái le.', 'Trừ anh ấy ra, mọi người đều đến rồi.']] },
      { h: 'V着V着: đang làm thì…', t: 'Lặp động từ kèm 着, vế sau là việc bất ngờ xảy ra.', ex: [['她说着说着就哭了。', 'Tā shuōzhe shuōzhe jiù kū le.', 'Cô ấy đang nói thì khóc.']] },
      { h: '不再: không… nữa', t: 'Trước đây có làm, bây giờ thôi hẳn.', ex: [['从今天开始，我不再迟到了。', 'Cóng jīntiān kāishǐ, wǒ bú zài chídào le.', 'Từ hôm nay tôi không đi muộn nữa.']] }
    ],
    read: [
      ['星期天早上，我经过一家小咖啡店。', 'Xīngqītiān zǎoshang, wǒ jīngguò yì jiā xiǎo kāfēidiàn.', 'Sáng chủ nhật, tôi đi ngang một quán cà phê nhỏ.'],
      ['店里很温暖，客人一边喝咖啡，一边看书。', 'Diàn li hěn wēnnuǎn, kèrén yìbiān hē kāfēi, yìbiān kàn shū.', 'Trong quán ấm áp, khách vừa uống cà phê vừa đọc sách.'],
      ['我看书看着看着，咖啡就凉了。', 'Wǒ kàn shū kànzhe kànzhe, kāfēi jiù liáng le.', 'Tôi mải đọc sách, cà phê nguội mất.']
    ],
    fill: [
      ['服务员（　）来了两杯热茶。', 'A 端 B 踏 C 飘', `A. ${zh('端')}: bưng.`],
      ['这件大衣很（　），冬天穿正好。', 'A 淡 B 厚 C 凉', `B. ${zh('厚')}: dày.`],
      ['天气很好，（　）下起雨来了。', 'A 仔细 B 认真 C 忽然', `C. ${zh('忽然')}: bỗng nhiên.`],
      ['除了星期天以外，我（　）上班。', 'A 还 B 都 C 才', `B. Trừ chủ nhật, ngày nào cũng đi làm.`],
      ['一（　）香味儿飘过来。', 'A 阵 B 条 C 位', `A. ${zh('一阵')}: một làn, một cơn.`]
    ],
    order: [['一边 / 他们 / 走路 / 聊天儿 / 一边', '他们一边走路，一边聊天儿。'], ['从 / 不再 / 迟到 / 今天 / 我 / 开始', '从今天开始我不再迟到。']],
    trans: [['Tôi không uống cà phê nữa.', '我不再喝咖啡了。', 'Wǒ bú zài hē kāfēi le.'], ['Anh ấy xem ti vi một lúc thì ngủ mất.', '他看电视看着看着就睡着了。', 'Tā kàn diànshì kànzhe kànzhe jiù shuìzháo le.'], ['Ngoài tiếng Trung, cô ấy còn học tiếng Anh.', '除了汉语以外，她还学英语。', 'Chúle Hànyǔ yǐwài, tā hái xué Yīngyǔ.']]
  },
  21: {
    hz: '黄金周：痛痛快快玩儿一周', vi: 'Tuần lễ Vàng, một tuần vui chơi thoả thích', hanzi: '游', short: ['Tuần lễ Vàng', '黄金周'],
    intro: 'Bài có 28 từ mới, 3 tên riêng và 4 điểm ngữ pháp, rất hợp để luyện nói về kỳ nghỉ và du lịch.',
    summary: 'Người chị quê ở một thành phố nhỏ tỉnh Hà Bắc, trước 27 tuổi chưa từng ra khỏi tỉnh vì quá ít ngày nghỉ. Theo bài khoá, năm 1999 Trung Quốc bắt đầu có Tuần lễ Vàng, nghỉ liền một tuần. Từ đó năm nào chị cũng đi chơi và đặt kế hoạch đi hết các tỉnh.',
    confuse: `${zh('休假')} là nghỉ phép, còn ${zh('休息')} là nghỉ ngơi nói chung, nghỉ 5 phút cũng dùng được.`,
    grammar: [
      { h: '只有……才……: chỉ có… mới…', t: `Vế đầu là điều kiện duy nhất. Vế sau phải dùng ${zh('才')}, không dùng ${zh('就')}.`, ex: [['只有多练习，才能说得好。', 'Zhǐyǒu duō liànxí, cái néng shuō de hǎo.', 'Chỉ có luyện nhiều mới nói tốt được.']] },
      { h: 'V + 遍: làm khắp, làm hết', t: `${zh('遍')} đứng ngay sau động từ. Đừng nhầm với ${zh('看了一遍')} là "xem một lượt".`, ex: [['这个城市的饭馆他都吃遍了。', 'Zhège chéngshì de fànguǎn tā dōu chībiàn le.', 'Anh ấy ăn khắp các quán ở thành phố này rồi.']] },
      { h: '一方面……，另一方面……: một mặt…, mặt khác…', t: 'Dùng để nêu hai lý do hoặc hai mặt của một việc.', ex: [['我学汉语，一方面是喜欢，另一方面是工作需要。', 'Wǒ xué Hànyǔ, yì fāngmiàn shì xǐhuan, lìng yì fāngmiàn shì gōngzuò xūyào.', 'Tôi học tiếng Trung một mặt vì thích, mặt khác vì công việc cần.']] },
      { h: 'Lặp lượng từ: 一个一个地', t: 'Nói việc diễn ra lần lượt, hết cái này tới cái khác.', ex: [['别急，一个字一个字地写。', 'Bié jí, yí ge zì yí ge zì de xiě.', 'Đừng vội, viết từng chữ một.']] }
    ],
    read: [
      ['我最大的愿望是走遍越南。', 'Wǒ zuì dà de yuànwàng shì zǒubiàn Yuènán.', 'Ước mơ lớn nhất của tôi là đi khắp Việt Nam.'],
      ['可是平时工作忙，只有过年才有长假。', 'Kěshì píngshí gōngzuò máng, zhǐyǒu guònián cái yǒu cháng jià.', 'Nhưng ngày thường bận việc, chỉ có Tết mới được nghỉ dài.'],
      ['所以我制订了一个计划，一个省一个省地去看。', 'Suǒyǐ wǒ zhìdìng le yí ge jìhuà, yí ge shěng yí ge shěng de qù kàn.', 'Vì vậy tôi lập kế hoạch đi xem từng tỉnh một.']
    ],
    fill: [
      ['只有认真学习，（　）能考好。', 'A 就 B 才 C 也', `B. ${zh('只有')} đi với ${zh('才')}.`],
      ['夏天我们常去海边（　）太阳。', 'A 晒 B 看 C 骑', `A. ${zh('晒太阳')}: tắm nắng.`],
      ['过年是一家人（　）的日子。', 'A 推销 B 实行 C 团圆', `C. ${zh('团圆')}: đoàn tụ.`],
      ['我找（　）了房间，也没找到手机。', 'A 遍 B 城 C 马', `A. ${zh('找遍')}: tìm khắp.`],
      ['他能去很多国家工作，我很（　）他。', 'A 难得 B 羡慕 C 普通', `B. ${zh('羡慕')}: ngưỡng mộ, thấy thích được như thế.`]
    ],
    order: [['一个 / 请 / 一个 / 地 / 说', '请一个一个地说。'], ['想 / 他 / 中国 / 走遍', '他想走遍中国。']],
    trans: [['Chỉ có chủ nhật tôi mới có thời gian.', '只有星期天我才有时间。', 'Zhǐyǒu xīngqītiān wǒ cái yǒu shíjiān.'], ['Tôi sống ở đây một mặt vì rẻ, mặt khác vì gần công ty.', '我住在这儿，一方面是便宜，另一方面是离公司近。', 'Wǒ zhù zài zhèr, yì fāngmiàn shì piányi, lìng yì fāngmiàn shì lí gōngsī jìn.'], ['Có một kỳ nghỉ dài thật hiếm có.', '有一个长假真难得。', 'Yǒu yí ge cháng jià zhēn nándé.']],
    end: 'Lưu ý: lịch nghỉ lễ ở Trung Quốc có thay đổi theo năm, thông tin trong bài khoá là của thời điểm viết sách.'
  },
  22: {
    hz: '一个电话', vi: 'Một cuộc điện thoại', hanzi: '话', short: ['一个电话', 'Một cuộc điện thoại'],
    intro: 'Bài có 32 từ mới về trường học và tình cảm gia đình, cùng 4 điểm ngữ pháp dùng nhiều hằng ngày.',
    summary: 'Sau khi bố mất, cậu con trai học sa sút và xa cách mẹ. Một hôm có người tự xưng là thầy giáo gọi điện, người mẹ trút hết nỗi lòng. Từ đó cậu bé tiến bộ hẳn. Một năm sau mẹ mới biết người gọi cuộc điện thoại ấy là ai, và đó là đoạn cảm động nhất của bài.',
    confuse: `${zh('愿意')} là bằng lòng làm (động từ), ${zh('愿望')} ở bài 21 là điều mong ước (danh từ). ${zh('本来')} là vốn dĩ, thường kéo theo ý "nhưng sau đó khác đi".`,
    grammar: [
      { h: '一天比一天: ngày càng', t: `Sau nó là tính từ và không thêm ${zh('很')}.`, ex: [['天气一天比一天热。', 'Tiānqì yì tiān bǐ yì tiān rè.', 'Trời mỗi ngày một nóng.']] },
      { h: '越……越……: càng… càng…', t: `${zh('越')} đứng sau chủ ngữ của từng vế.`, ex: [['这本书我越看越喜欢。', 'Zhè běn shū wǒ yuè kàn yuè xǐhuan.', 'Cuốn sách này tôi càng đọc càng thích.']] },
      { h: '连……也 / 都……: ngay cả… cũng…', t: 'Đưa thứ muốn nhấn mạnh lên trước động từ.', ex: [['他忙得连饭也没吃。', 'Tā máng de lián fàn yě méi chī.', 'Anh ấy bận tới mức cơm cũng chưa ăn.']] },
      { h: 'V + 上: khép lại, gắn vào, mặc vào', t: 'Kết quả là hai thứ dính hoặc khép vào nhau.', ex: [['请关上窗户，穿上大衣。', 'Qǐng guānshang chuānghu, chuānshang dàyī.', 'Hãy đóng cửa sổ và mặc áo khoác vào.']] }
    ],
    read: [
      ['小明的物理成绩一天比一天差。', 'Xiǎomíng de wùlǐ chéngjì yì tiān bǐ yì tiān chà.', 'Điểm vật lí của Tiểu Minh ngày càng kém.'],
      ['老师没有批评他，下课以后常常跟他谈话。', 'Lǎoshī méiyǒu pīpíng tā, xià kè yǐhòu chángcháng gēn tā tán huà.', 'Thầy không phê bình mà sau giờ học thường trò chuyện với cậu.'],
      ['他越学越有信心，这次连最难的题也做对了。', 'Tā yuè xué yuè yǒu xìnxīn, zhè cì lián zuì nán de tí yě zuòduì le.', 'Cậu càng học càng tự tin, lần này câu khó nhất cũng làm đúng.']
    ],
    fill: [
      ['他（　）自己的名字也不会写。', 'A 越 B 连 C 只有', `B. ${zh('连……也……')}: ngay cả… cũng.`],
      ['雨越下（　）大。', 'A 越 B 很 C 更', `A. ${zh('越……越……')}.`],
      ['这次考试他三科都没（　）。', 'A 结束 B 回答 C 及格', `C. ${zh('及格')}: đạt điểm qua.`],
      ['我（　）想去，后来下雨了，就没去。', 'A 本来 B 记得 C 决心', `A. ${zh('本来')}: vốn định.`],
      ['别生气，他是跟你（　）的。', 'A 表扬 B 开玩笑 C 点头', `B. ${zh('开玩笑')}: đùa.`]
    ],
    order: [['越 / 她 / 越 / 漂亮 / 长', '她越长越漂亮。'], ['挂 / 他 / 电话 / 上 / 了', '他挂上了电话。']],
    trans: [['Tiếng Trung của em ấy ngày càng tốt.', '他的汉语一天比一天好。', 'Tā de Hànyǔ yì tiān bǐ yì tiān hǎo.'], ['Ngay cả trẻ con cũng biết việc này.', '连孩子也知道这件事。', 'Lián háizi yě zhīdào zhè jiàn shì.'], ['Cô giáo khen con trai tôi.', '老师表扬了我儿子。', 'Lǎoshī biǎoyáng le wǒ érzi.']]
  },
  23: {
    hz: '笑话', vi: 'Chuyện cười', hanzi: '笑', short: ['笑话', 'Chuyện cười'],
    intro: 'Bài có 35 từ mới, 3 họ người và 5 điểm ngữ pháp. Lượng từ khá nhiều nhưng dễ nhớ vì gắn với hai chuyện cười.',
    summary: `Chuyện thứ nhất chơi chữ đồng âm: trong bữa liên hoan đầu năm học, các bạn lần lượt giới thiệu họ ${zh('汤')} (giống chữ canh), ${zh('蔡')} (đọc như ${zh('菜')}, món ăn), rồi tới bạn họ ${zh('范')} (đọc như ${zh('饭')}, cơm). Chuyện thứ hai kể về vị giáo sư được mời ngủ lại vì mưa to, nhưng lại dầm mưa về nhà chỉ để báo vợ là tối nay không về.`,
    confuse: `${zh('接着')} là làm tiếp việc sau, ${zh('连着')} ở bài 21 là liền mấy ngày không ngắt. ${zh('顿')} là lượng từ cho bữa ăn: ${zh('一顿饭')}.`,
    grammar: [
      { h: '既……也……: vừa… vừa…', t: `Hai đặc điểm cùng có. Khác ${zh('一边……一边……')} chỉ dùng cho hai động tác cùng lúc.`, ex: [['这件衣服既好看，也不贵。', 'Zhè jiàn yīfu jì hǎokàn, yě bú guì.', 'Bộ này vừa đẹp vừa không đắt.']] },
      { h: 'V + 起来: bắt đầu và tiếp tục', t: `Có tân ngữ thì đặt vào giữa: ${zh('下起雨来')}, không nói ${zh('下起来雨')}.`, ex: [['听了他的话，大家都笑起来。', 'Tīng le tā de huà, dàjiā dōu xiào qǐlai.', 'Nghe anh ấy nói, mọi người đều cười ồ lên.']] },
      { h: '不管……都……: dù… cũng…', t: `Sau ${zh('不管')} phải có từ hỏi hoặc hai khả năng. Không nói ${zh('不管很忙')}, phải nói ${zh('不管多忙')}.`, ex: [['不管多忙，他都给妈妈打电话。', 'Bùguǎn duō máng, tā dōu gěi māma dǎ diànhuà.', 'Dù bận mấy anh ấy cũng gọi điện cho mẹ.']] },
      { h: '非……不可: nhất định phải…', t: 'Hai lần phủ định thành khẳng định rất mạnh.', ex: [['这件事非告诉他不可。', 'Zhè jiàn shì fēi gàosu tā bùkě.', 'Việc này nhất định phải nói cho anh ấy.']] },
      { h: '再……的话，就……: nếu còn… thì…', t: 'Thường để nhắc nhở hoặc cảnh báo.', ex: [['你再不起床的话，就要迟到了。', 'Nǐ zài bù qǐ chuáng de huà, jiù yào chídào le.', 'Còn không dậy là muộn đấy.']] }
    ],
    read: [
      ['开学第一天，班主任请我们聚餐。', 'Kāi xué dì yī tiān, bānzhǔrèn qǐng wǒmen jù cān.', 'Ngày đầu khai giảng, thầy chủ nhiệm mời cả lớp liên hoan.'],
      ['吃着吃着，外边下起雨来。', 'Chīzhe chīzhe, wàibian xià qǐ yǔ lái.', 'Đang ăn thì ngoài trời đổ mưa.'],
      ['不管雨多大，大家都不想回家。', 'Bùguǎn yǔ duō dà, dàjiā dōu bù xiǎng huí jiā.', 'Dù mưa to thế nào, chẳng ai muốn về nhà.']
    ],
    fill: [
      ['不管天气（　）冷，他都去跑步。', 'A 很 B 多 C 非', `B. Sau ${zh('不管')} dùng ${zh('多')} + tính từ.`],
      ['孩子病得很重，（　）去医院不可。', 'A 非 B 既 C 再', `A. ${zh('非……不可')}.`],
      ['中午我们一起吃了一（　）饭。', 'A 阵 B 段 C 顿', `C. ${zh('一顿饭')}: một bữa cơm.`],
      ['外边太冷，我的手都（　）红了。', 'A 擦 B 冻 C 摸', `B. ${zh('冻红')}: đỏ lên vì lạnh.`],
      ['这个房间既大，（　）很安静。', 'A 也 B 才 C 就', `A. ${zh('既……也……')}.`]
    ],
    order: [['笑 / 都 / 起来 / 大家 / 了', '大家都笑起来了。'], ['都 / 问 / 他 / 不管 / 谁 / 不说', '不管谁问，他都不说。']],
    trans: [['Hôm nay tôi nhất định phải làm xong bài tập.', '今天我非做完作业不可。', 'Jīntiān wǒ fēi zuòwán zuòyè bùkě.'], ['Bên ngoài bắt đầu mưa rồi.', '外边下起雨来了。', 'Wàibian xià qǐ yǔ lái le.'], ['Bạn còn không đến thì chúng tôi đi đấy.', '你再不来的话，我们就走了。', 'Nǐ zài bù lái de huà, wǒmen jiù zǒu le.']]
  },
  24: {
    hz: '人生', vi: 'Đời người', hanzi: '人', short: ['人生', 'Đời người'],
    intro: 'Bài có 28 từ mới và 4 điểm ngữ pháp, trong đó quan trọng nhất là câu bị động với chữ 被.',
    summary: 'Một cô gái ngỏ lời muốn làm vợ nhà triết học. Ông rất thích cô nhưng muốn suy nghĩ thêm, rồi ngồi liệt kê cái lợi và cái hại của việc kết hôn. Khi ông quyết định xong thì đã mười năm trôi qua. Câu ông để lại cuối đời khuyên nửa đời trước đừng do dự, nửa đời sau đừng hối hận.',
    confuse: `${zh('错过')} là bỏ lỡ (chuyến xe, cơ hội, một người). ${zh('仍然')} là vẫn như cũ, đừng nhầm với ${zh('忽然')} là bỗng nhiên.`,
    grammar: [
      { h: 'Câu chữ 被: bị, được', t: `Người hoặc vật chịu tác động đứng đầu câu. Sau động từ phải có thêm thành phần chỉ kết quả, và ${zh('没')} đứng trước ${zh('被')}.`, ex: [['我的自行车被朋友借走了。', 'Wǒ de zìxíngchē bèi péngyou jièzǒu le.', 'Xe đạp của tôi bị bạn mượn đi rồi.'], ['我的钱包没被偷走。', 'Wǒ de qiánbāo méi bèi tōuzǒu.', 'Ví của tôi không bị lấy mất.']] },
      { h: 'V + 倒: ngã, đổ', t: `Ở đây đọc là <strong>dǎo</strong>, khác ${zh('倒茶')} (dào chá, rót trà).`, ex: [['大风把树刮倒了。', 'Dà fēng bǎ shù guādǎo le.', 'Gió lớn thổi đổ cây.']] },
      { h: 'V + 出来: nghĩ ra, nhận ra, viết ra', t: `Từ chỗ chưa có thành có. Khác ${zh('笑起来')} là bắt đầu cười.`, ex: [['我想出来一个好办法。', 'Wǒ xiǎng chūlai yí ge hǎo bànfǎ.', 'Tôi nghĩ ra một cách hay.']] },
      { h: '临……前 / 时: ngay trước lúc', t: `Chỉ thời điểm sát ngay trước đó. Việc còn xa thì dùng ${zh('以前')}.`, ex: [['临睡前，别看手机。', 'Lín shuì qián, bié kàn shǒujī.', 'Ngay trước khi ngủ đừng xem điện thoại.']] }
    ],
    read: [
      ['大学毕业时，我有两个选择：回老家，或者留在河内。', 'Dàxué bì yè shí, wǒ yǒu liǎng ge xuǎnzé: huí lǎojiā, huòzhě liú zài Hénèi.', 'Khi tốt nghiệp đại học, tôi có hai lựa chọn: về quê hoặc ở lại Hà Nội.'],
      ['我把好处和坏处都写了出来，仍然很犹豫。', 'Wǒ bǎ hǎochu hé huàichu dōu xiě le chūlai, réngrán hěn yóuyù.', 'Tôi viết ra hết điểm tốt và điểm xấu mà vẫn do dự.'],
      ['妈妈说：“别想太久，好机会会被错过的。”', 'Māma shuō: “Bié xiǎng tài jiǔ, hǎo jīhuì huì bèi cuòguò de.”', 'Mẹ nói: "Đừng nghĩ lâu quá, cơ hội tốt sẽ bị bỏ lỡ đấy."']
    ],
    fill: [
      ['蛋糕（　）弟弟吃完了。', 'A 把 B 被 C 临', `B. Cái bánh chịu tác động nên dùng ${zh('被')}.`],
      ['我起晚了，（　）了火车。', 'A 错过 B 选择 C 相信', `A. ${zh('错过')}: lỡ tàu.`],
      ['你能听（　）他是哪儿的人吗？', 'A 起来 B 倒 C 出来', `C. ${zh('听出来')}: nghe mà nhận ra.`],
      ['（　）出门前，他又看了看地图。', 'A 临 B 被 C 分', `A. ${zh('临出门前')}: ngay trước khi ra cửa.`],
      ['别（　）了，快决定吧。', 'A 研究 B 犹豫 C 经历', `B. ${zh('犹豫')}: do dự.`]
    ],
    order: [['被 / 手机 / 摔坏 / 我 / 了 / 的', '我的手机被摔坏了。'], ['一个 / 想 / 办法 / 他 / 出来 / 了', '他想出来了一个办法。']],
    trans: [['Cửa bị gió thổi mở ra.', '门被风吹开了。', 'Mén bèi fēng chuīkāi le.'], ['Tôi gần như không tin vào tai mình.', '我几乎不相信自己的耳朵。', 'Wǒ jīhū bù xiāngxìn zìjǐ de ěrduo.'], ['Vấn đề này rất phức tạp.', '这个问题很复杂。', 'Zhège wèntí hěn fùzá.']]
  },
  25: {
    hz: '点心小姐', vi: 'Cô gái bán điểm tâm', hanzi: '点', short: ['点心小姐', 'Cô gái bán điểm tâm'],
    intro: 'Bài có 28 từ mới. Đây là bài cuối của cuốn sách, phần ngữ pháp ôn lại các mẫu từ bài 21 đến bài 24.',
    summary: 'Hồi đại học, nhân vật "tôi" làm thêm ở tiệm bánh cạnh bến xe buýt. Chiều nào học sinh cũng ghé vào, cô trò chuyện, mua hộ vé, cho các em gọi điện về nhà. Một phụ huynh tới tận tiệm cảm ơn và từ đó cô có biệt danh "cô gái bán điểm tâm". Nhiều năm sau, con gái cô cũng được một bác tài xế ở lại trông giúp trong đêm khuya.',
    confuse: `${zh('还')} trong bài này đọc là <strong>huán</strong>, nghĩa là trả lại, khác ${zh('还')} (hái) là vẫn, còn. ${zh('卖')} (mài) là bán, ${zh('买')} (mǎi) là mua.`,
    grammar: [
      { h: '是 đọc nhấn: đúng là, quả thật', t: `Dùng khi xác nhận điều người khác vừa nói. Bình thường trước tính từ không có ${zh('是')}.`, ex: [['你说得对，这个菜是很好吃。', 'Nǐ shuō de duì, zhège cài shì hěn hǎochī.', 'Bạn nói đúng, món này quả là ngon.']] },
      { h: 'Ôn câu điều kiện', t: `${zh('只有……才……')} (chỉ có… mới), ${zh('不管……都……')} (dù… cũng), ${zh('再……的话，就……')} (nếu còn… thì). Phải đi đúng cặp.`, ex: [['只有认真听，才能听懂。', 'Zhǐyǒu rènzhēn tīng, cái néng tīngdǒng.', 'Chỉ có nghe chăm chú mới hiểu được.']] },
      { h: 'Ôn bổ ngữ sau động từ', t: `${zh('遍')} khắp, ${zh('上')} khép vào, ${zh('起来')} bắt đầu, ${zh('倒')} đổ, ${zh('出来')} lộ ra.`, ex: [['他关上门，唱起歌来。', 'Tā guānshang mén, chàng qǐ gē lái.', 'Anh ấy đóng cửa lại rồi cất tiếng hát.']] },
      { h: 'Ôn 被 và 临', t: `${zh('没')} đứng trước ${zh('被')}. ${zh('临')} chỉ lúc sát ngay trước đó.`, ex: [['临下班时，点心都被客人买光了。', 'Lín xià bān shí, diǎnxin dōu bèi kèrén mǎiguāng le.', 'Lúc sắp tan làm, bánh đã bị khách mua hết.']] }
    ],
    read: [
      ['暑假我在一家面包店打工，负责卖点心。', 'Shǔjià wǒ zài yì jiā miànbāodiàn dǎ gōng, fùzé mài diǎnxin.', 'Nghỉ hè tôi làm thêm ở tiệm bánh mì, phụ trách bán bánh ngọt.'],
      ['有一位奶奶每天都来，我们渐渐成了朋友。', 'Yǒu yí wèi nǎinai měi tiān dōu lái, wǒmen jiànjiàn chéng le péngyou.', 'Có một bà ngày nào cũng đến, chúng tôi dần thành bạn.'],
      ['临开学前，她送给我一张卡，表示感谢。', 'Lín kāi xué qián, tā sònggěi wǒ yì zhāng kǎ, biǎoshì gǎnxiè.', 'Ngay trước khi khai giảng, bà tặng tôi một tấm thiệp để cảm ơn.']
    ],
    fill: [
      ['我明天把钱（　）给你。', 'A 陪 B 还 C 捎', `B. ${zh('还')} (huán): trả lại.`],
      ['她在店里（　）卖咖啡。', 'A 负责 B 相处 C 严肃', `A. ${zh('负责')}: phụ trách.`],
      ['我和同学们（　）得很好。', 'A 表示 B 接到 C 相处', `C. ${zh('相处得很好')}: hoà hợp.`],
      ['我生病了，姐姐一直（　）着我。', 'A 陪 B 卖 C 向', `A. ${zh('陪')}: ở bên cạnh.`],
      ['只有你爱别人，别人（　）会爱你。', 'A 就 B 才 C 都', `B. ${zh('只有')} đi với ${zh('才')}.`]
    ],
    order: [['替 / 我 / 票 / 他 / 买了 / 一张', '我替他买了一张票。'], ['生意 / 一天比一天 / 这家店 / 好 / 的', '这家店的生意一天比一天好。']],
    trans: [['Tôi làm thêm ở một cửa hàng.', '我在一家商店打工。', 'Wǒ zài yì jiā shāngdiàn dǎ gōng.'], ['Cô ấy rất kiên nhẫn với khách.', '她对客人很耐心。', 'Tā duì kèrén hěn nàixīn.'], ['Đêm khuya, bác tài xế vẫn ở bên con gái tôi.', '深夜，司机还陪着我女儿。', "Shēnyè, sījī hái péizhe wǒ nǚ'ér."]],
    end: 'Học xong cuốn này, bạn lên <a href="/bai-viet/boya-trung-cap-1">Boyal trung cấp 1</a>.'
  }
};

const DESC = {
  20: 'Boyal sơ cấp 2 bài 20 好咖啡总是放在热杯子里的: 31 từ mới có pinyin, ngữ pháp 一边…一边…, 除了…以外, đoạn đọc thêm và 10 câu bài tập có đáp án.',
  21: 'Boyal sơ cấp 2 bài 21 黄金周 (Tuần lễ Vàng): 28 từ mới có pinyin, ngữ pháp 只有…才…, V遍, 一方面…另一方面… và 10 câu bài tập có đáp án.',
  22: 'Boyal sơ cấp 2 bài 22 一个电话 (Một cuộc điện thoại): 32 từ mới có pinyin, ngữ pháp 越…越…, 连…也…, V上, đoạn đọc và 10 câu bài tập có đáp án.',
  23: 'Boyal sơ cấp 2 bài 23 笑话 (Chuyện cười): 35 từ mới có pinyin, ngữ pháp 不管…都…, 非…不可, 既…也…, V起来 và 10 câu bài tập có đáp án.',
  24: 'Boyal sơ cấp 2 bài 24 人生 (Đời người): 28 từ mới có pinyin, câu bị động với 被, V倒, V出来, 临…前, đoạn đọc thêm và 10 câu bài tập có đáp án.',
  25: 'Boyal sơ cấp 2 bài 25 点心小姐 (Cô gái bán điểm tâm): 28 từ mới có pinyin, ôn ngữ pháp bài 21 đến 24, đoạn đọc và 10 câu bài tập có đáp án.'
};

const posts = [20, 21, 22, 23, 24, 25].map((n) => {
  const d = DATA[n];
  return {
    slug: slugOf(n), cover: `${slugOf(n)}.jpg`, category: SERIES, order: n,
    title: `Boyal sơ cấp 2 bài ${n}: ${d.hz} (${d.vi}) - từ vựng, ngữ pháp, bài tập`,
    seoTitle: `Boyal sơ cấp 2 bài ${n}: từ vựng, ngữ pháp, bài tập`,
    description: DESC[n], focusKeyword: `Boyal sơ cấp 2 bài ${n}`,
    coverAlt: `Boyal sơ cấp 2 bài ${n}: ${d.hz}, ${d.vi}`, content: build(n, d),
    art: { badge: `Boyal sơ cấp 2 · Bài ${n}`, title: d.short, sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: d.hanzi }
  };
});

module.exports = {
  posts,
  categories: [{ name: SERIES, description: 'Mỗi bài trong giáo trình Boyal sơ cấp 2 có một trang riêng: từ vựng, ngữ pháp, đoạn đọc thêm và bài tập có đáp án.', numbered: false }]
};
