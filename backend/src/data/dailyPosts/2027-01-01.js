/** Ngày 1/1/2027: seri Chinh phục HSK 3 ngày 7, ngày cuối (ôn thi trong 1 tháng, 500 từ vựng HSK 3, câu chữ 被) + HSK 1 bài 14, 15. */
const TIPS = 'Kinh nghiệm học tiếng Trung';
const GRAMMAR = 'Ngữ pháp tiếng Trung';
const VOCAB = 'Từ vựng HSK 3.0';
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


const HSK3 = '/courses/c3210708-79e1-42a5-b719-3c30378b9736';
const HSK2 = '/courses/83c30f07-48da-45c3-aa37-530296b32d44';
const COURSE1 = '/courses/dc55ba33-7133-4824-987f-263ca0cf5f9c';
const LESSON14 = '/lessons/ccaf15ea-4ebd-4848-8c82-9728dbffc8ae';
const LESSON15 = '/lessons/11ca9c44-d9f2-4c16-a609-2c155991a44c';
const OLD14 = '/lessons/577e2961-5482-4110-8cbb-975fcba1c27a';
const OLD15 = '/lessons/4a2ba63f-eb1f-4df2-b0db-f44c98f95373';
const BEI3 = '/lessons/40376a1f-192d-4060-b353-bb4073a7da39';
const OFFICIAL = 'https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf';

// Mỗi từ: chữ|pinyin|nghĩa. Đủ 500 mục mới của HSK 3 theo đề cương 11/2025.
const GROUPS = [
  ['Người quanh ta', `阿姨|āyí|cô, dì
叔叔|shūshu|chú
爱人|àiren|vợ hoặc chồng
夫妻|fūqī|vợ chồng
姐妹|jiěmèi|chị em gái
大人|dàren|người lớn
老人|lǎorén|người già
男人|nánrén|đàn ông
女人|nǚrén|phụ nữ
男生|nánshēng|nam sinh
女生|nǚshēng|nữ sinh
同事|tóngshì|đồng nghiệp
邻居|línjū|hàng xóm
客人|kèrén|khách
名人|míngrén|người nổi tiếng
别人|biéren|người khác
咱们|zánmen|chúng ta
司机|sījī|tài xế
经理|jīnglǐ|giám đốc, quản lý
校长|xiàozhǎng|hiệu trưởng
画家|huàjiā|hoạ sĩ
运动员|yùndòngyuán|vận động viên
游客|yóukè|khách du lịch
留学生|liúxuéshēng|du học sinh
病人|bìngrén|bệnh nhân
员|yuán|người làm nghề, thành viên`],
  ['Cơ thể, ngoại hình, sức khoẻ', `头发|tóufa|tóc
脸|liǎn|mặt
耳朵|ěrduo|tai
嘴|zuǐ|miệng
牙|yá|răng
腿|tuǐ|chân (cả chân)
脚|jiǎo|bàn chân
身高|shēngāo|chiều cao
矮|ǎi|thấp
胖|pàng|béo
瘦|shòu|gầy
老|lǎo|già, cũ
年轻|niánqīng|trẻ
可爱|kě'ài|đáng yêu
发烧|fāshāo|sốt
感冒|gǎnmào|cảm
检查|jiǎnchá|kiểm tra
住院|zhùyuàn|nằm viện
出院|chūyuàn|xuất viện
锻炼|duànliàn|rèn luyện
健康|jiànkāng|khoẻ mạnh`],
  ['Ăn uống', `菜单|càidān|thực đơn
饿|è|đói
饱|bǎo|no
渴|kě|khát
尝|cháng|nếm
甜|tián|ngọt
新鲜|xīnxiān|tươi
糖|táng|đường, kẹo
蛋糕|dàngāo|bánh kem
方便面|fāngbiànmiàn|mì ăn liền
香蕉|xiāngjiāo|chuối
西瓜|xīguā|dưa hấu
冰|bīng|đá, băng
冰激凌|bīngjīlíng|kem
饮料|yǐnliào|đồ uống
矿泉水|kuàngquánshuǐ|nước khoáng
酒|jiǔ|rượu
啤酒|píjiǔ|bia
碗|wǎn|bát
盘子|pánzi|đĩa
筷子|kuàizi|đũa
勺子|sháozi|thìa
瓶子|píngzi|chai
外卖|wàimài|đồ ăn giao tận nơi
请客|qǐngkè|mời, đãi khách`],
  ['Nhà cửa, đồ vật', `房子|fángzi|ngôi nhà
屋子|wūzi|căn phòng
室|shì|phòng
层|céng|tầng
电梯|diàntī|thang máy
楼梯|lóutī|cầu thang
卫生间|wèishēngjiān|nhà vệ sinh
沙发|shāfā|ghế sô pha
灯|dēng|đèn
空调|kōngtiáo|điều hoà
冰箱|bīngxiāng|tủ lạnh
洗衣机|xǐyījī|máy giặt
箱子|xiāngzi|hòm, va li
伞|sǎn|ô, dù
牙刷|yáshuā|bàn chải đánh răng
刷|shuā|chải, quẹt (thẻ)
扫|sǎo|quét
打扫|dǎsǎo|dọn dẹp
洗澡|xǐzǎo|tắm
干净|gānjìng|sạch
脏|zāng|bẩn
搬|bān|khuân, chuyển
搬家|bānjiā|chuyển nhà`],
  ['Quần áo, màu sắc', `衬衫|chènshān|áo sơ mi
上衣|shàngyī|áo
大衣|dàyī|áo khoác dài
雨衣|yǔyī|áo mưa
裙子|qúnzi|váy
短裤|duǎnkù|quần đùi
鞋|xié|giày
双|shuāng|đôi
长|cháng|dài
短|duǎn|ngắn
大小|dàxiǎo|kích cỡ
合适|héshì|vừa, hợp
黄色|huángsè|màu vàng
蓝|lán|xanh dương`],
  ['Thiên nhiên, thời tiết', `春天|chūntiān|mùa xuân
夏天|xiàtiān|mùa hè
秋天|qiūtiān|mùa thu
冬天|dōngtiān|mùa đông
季|jì|mùa
季节|jìjié|mùa trong năm
四季|sìjì|bốn mùa
太阳|tàiyáng|mặt trời
月亮|yuèliang|mặt trăng
风|fēng|gió
刮|guā|thổi (gió), cạo
凉快|liángkuai|mát mẻ
海|hǎi|biển
河|hé|sông
山|shān|núi
树|shù|cây
草|cǎo|cỏ
草地|cǎodì|bãi cỏ
开花|kāihuā|nở hoa
环境|huánjìng|môi trường
动物|dòngwù|động vật
动物园|dòngwùyuán|sở thú
大熊猫|dàxióngmāo|gấu trúc
马|mǎ|ngựa
牛|niú|bò
羊|yáng|cừu, dê
鸡|jī|gà
养|yǎng|nuôi`],
  ['Đi lại', `汽车|qìchē|ô tô
自行车|zìxíngchē|xe đạp
骑|qí|đi, cưỡi (xe đạp, ngựa)
高铁|gāotiě|tàu cao tốc
船|chuán|thuyền
辆|liàng|chiếc (đếm xe)
起飞|qǐfēi|cất cánh
出发|chūfā|xuất phát
离开|líkāi|rời khỏi
接|jiē|đón, nhận
检票|jiǎnpiào|soát vé
护照|hùzhào|hộ chiếu
行李|xíngli|hành lý
宾馆|bīnguǎn|khách sạn
地图|dìtú|bản đồ
马路|mǎlù|đường lớn
街|jiē|phố
路口|lùkǒu|ngã tư, đầu đường
路边|lùbiān|ven đường
红绿灯|hónglǜdēng|đèn giao thông`],
  ['Nơi chốn, phương hướng', `东|dōng|đông
南|nán|nam
西|xī|tây
北|běi|bắc
东方|dōngfāng|phương Đông
西方|xīfāng|phương Tây
南方|nánfāng|miền Nam
北方|běifāng|miền Bắc
东北|dōngběi|đông bắc
东南|dōngnán|đông nam
西北|xīběi|tây bắc
西南|xīnán|tây nam
方向|fāngxiàng|phương hướng
中|zhōng|giữa, trong
中间|zhōngjiān|ở giữa
附近|fùjìn|gần đây
身边|shēnbiān|bên mình
面前|miànqián|trước mặt
到处|dàochù|khắp nơi
地方|dìfang|nơi, chỗ
地点|dìdiǎn|địa điểm
外地|wàidì|nơi khác, tỉnh khác
国家|guójiā|đất nước
城市|chéngshì|thành phố
市|shì|thành phố (trong tên)
世界|shìjiè|thế giới
小区|xiǎoqū|khu dân cư
园|yuán|vườn, khu
公园|gōngyuán|công viên
花园|huāyuán|vườn hoa
图书馆|túshūguǎn|thư viện
体育馆|tǐyùguǎn|nhà thi đấu
银行|yínháng|ngân hàng`],
  ['Học tập', `年级|niánjí|khối lớp
班级|bānjí|lớp học
初中|chūzhōng|cấp hai
学期|xuéqī|học kỳ
校园|xiàoyuán|khuôn viên trường
留学|liúxué|du học
黑板|hēibǎn|bảng đen
课本|kèběn|sách giáo khoa
课文|kèwén|bài khoá
笔记|bǐjì|ghi chép
笔记本|bǐjìběn|vở ghi, máy tính xách tay
铅笔|qiānbǐ|bút chì
纸|zhǐ|giấy
词典|cídiǎn|từ điển
字典|zìdiǎn|tự điển
作业|zuòyè|bài tập về nhà
数学|shùxué|toán
历史|lìshǐ|lịch sử
语言|yǔyán|ngôn ngữ
外语|wàiyǔ|ngoại ngữ
句|jù|câu (lượng từ)
句子|jùzi|câu
段|duàn|đoạn
页|yè|trang
难题|nántí|câu khó, vấn đề khó
成绩|chéngjì|thành tích, điểm số
得分|défēn|điểm, ghi điểm
水平|shuǐpíng|trình độ
练|liàn|luyện
练习|liànxí|luyện tập
复习|fùxí|ôn tập
回答|huídá|trả lời
讲|jiǎng|giảng, nói
对话|duìhuà|đối thoại
明白|míngbai|hiểu rõ
懂得|dǒngde|hiểu
清楚|qīngchu|rõ ràng
努力|nǔlì|chăm chỉ
认真|rènzhēn|nghiêm túc
迟到|chídào|đến muộn
请假|qǐngjià|xin nghỉ
放学|fàngxué|tan học`],
  ['Công việc, công nghệ', `办公室|bàngōngshì|văn phòng
工作日|gōngzuòrì|ngày làm việc
会议|huìyì|cuộc họp
开会|kāihuì|họp
办|bàn|làm, xử lý
办法|bànfǎ|cách
方法|fāngfǎ|phương pháp
解决|jiějué|giải quyết
完成|wánchéng|hoàn thành
要求|yāoqiú|yêu cầu
机会|jīhuì|cơ hội
服务|fúwù|phục vụ
名单|míngdān|danh sách
信|xìn|thư
封|fēng|bức (đếm thư)
邮件|yóujiàn|thư điện tử, bưu phẩm
邮箱|yóuxiāng|hòm thư
网站|wǎngzhàn|trang web
电|diàn|điện
电子书|diànzǐshū|sách điện tử
耳机|ěrjī|tai nghe
开机|kāijī|bật máy
关机|guānjī|tắt máy
号码|hàomǎ|số (điện thoại...)
相机|xiàngjī|máy ảnh
照|zhào|chụp, soi
照相|zhàoxiàng|chụp ảnh
拍照|pāizhào|chụp ảnh
照片|zhàopiàn|bức ảnh
报纸|bàozhǐ|tờ báo
新闻|xīnwén|tin tức
卡|kǎ|thẻ
银行卡|yínhángkǎ|thẻ ngân hàng
信用卡|xìnyòngkǎ|thẻ tín dụng`],
  ['Giải trí, ngày vui', `比赛|bǐsài|thi đấu
运动会|yùndònghuì|đại hội thể thao
体育|tǐyù|thể dục thể thao
球场|qiúchǎng|sân bóng
网球|wǎngqiú|quần vợt
羽毛球|yǔmáoqiú|cầu lông
跳|tiào|nhảy
爬|pá|leo, bò
音乐|yīnyuè|âm nhạc
节目|jiémù|chương trình
表演|biǎoyǎn|biểu diễn
游戏|yóuxì|trò chơi
故事|gùshi|câu chuyện
聊|liáo|tán gẫu
聊天儿|liáotiānr|trò chuyện
兴趣|xìngqù|sở thích, hứng thú
感兴趣|gǎn xìngqù|có hứng thú
文化|wénhuà|văn hoá
节|jié|ngày lễ, tiết
节日|jiérì|ngày lễ
过节|guòjié|đón lễ
新年|xīnnián|năm mới
晚会|wǎnhuì|dạ hội, tiệc tối
礼物|lǐwù|quà
结婚|jiéhūn|kết hôn
见面|jiànmiàn|gặp mặt
做客|zuòkè|đến chơi nhà
欢迎|huānyíng|chào đón
周末|zhōumò|cuối tuần
放假|fàngjià|được nghỉ
休假|xiūjià|nghỉ phép
假期|jiàqī|kỳ nghỉ`],
  ['Cảm xúc, suy nghĩ', `开心|kāixīn|vui
难过|nánguò|buồn
生气|shēngqì|giận
担心|dānxīn|lo lắng
放心|fàngxīn|yên tâm
关心|guānxīn|quan tâm
着急|zháojí|sốt ruột
急|jí|gấp, vội
怕|pà|sợ
害怕|hàipà|sợ hãi
哭|kū|khóc
满意|mǎnyì|hài lòng
热情|rèqíng|nhiệt tình
喜爱|xǐ'ài|yêu thích
愿意|yuànyì|sẵn lòng
感到|gǎndào|cảm thấy
心里|xīnli|trong lòng
相信|xiāngxìn|tin
认为|rènwéi|cho rằng
以为|yǐwéi|tưởng là
忘记|wàngjì|quên`],
  ['Tính chất', `安静|ānjìng|yên tĩnh
安全|ānquán|an toàn
聪明|cōngming|thông minh
奇怪|qíguài|kỳ lạ
简单|jiǎndān|đơn giản
容易|róngyì|dễ
难|nán|khó
难看|nánkàn|xấu, khó coi
难听|nántīng|khó nghe
方便|fāngbiàn|tiện
重要|zhòngyào|quan trọng
主要|zhǔyào|chủ yếu
特别|tèbié|đặc biệt
有名|yǒumíng|nổi tiếng
有用|yǒuyòng|có ích
一样|yíyàng|giống nhau
不同|bùtóng|khác nhau
差|chà|kém, thiếu
差不多|chàbuduō|gần như, xấp xỉ
常见|chángjiàn|hay gặp
常用|chángyòng|hay dùng
旧|jiù|cũ
久|jiǔ|lâu
小心|xiǎoxīn|cẩn thận`],
  ['Động từ hay dùng', `帮助|bāngzhù|giúp đỡ
参加|cānjiā|tham gia
查|chá|tra, kiểm tra
出生|chūshēng|ra đời
打算|dǎsuàn|dự định
带|dài|mang theo
丢|diū|mất, đánh rơi
得到|dédào|có được
发|fā|gửi, phát
发生|fāshēng|xảy ra
发现|fāxiàn|phát hiện
发展|fāzhǎn|phát triển
放|fàng|đặt, để
分开|fēnkāi|tách ra
干|gàn|làm
关|guān|đóng, tắt
关注|guānzhù|theo dõi, chú ý
换|huàn|đổi
还|huán|trả lại
借|jiè|mượn, cho mượn
加|jiā|thêm, cộng
记|jì|nhớ, ghi
坚持|jiānchí|kiên trì
结束|jiéshù|kết thúc
决定|juédìng|quyết định
来自|láizì|đến từ
了解|liǎojiě|tìm hiểu, hiểu rõ
认得|rènde|nhận ra
生活|shēnghuó|sống, cuộc sống
收|shōu|nhận, thu
收到|shōudào|nhận được
受|shòu|chịu, nhận
受到|shòudào|nhận được, chịu
试|shì|thử
提高|tígāo|nâng cao
听说|tīngshuō|nghe nói
同意|tóngyì|đồng ý
习惯|xíguàn|quen, thói quen
需要|xūyào|cần
选|xuǎn|chọn
选择|xuǎnzé|lựa chọn
用|yòng|dùng
影响|yǐngxiǎng|ảnh hưởng
遇到|yùdào|gặp phải
遇见|yùjiàn|tình cờ gặp
照顾|zhàogù|chăm sóc
注意|zhùyì|chú ý
站|zhàn|đứng
起|qǐ|dậy, lên
变|biàn|thay đổi
变成|biànchéng|biến thành
变化|biànhuà|sự thay đổi
不见|bújiàn|không thấy, mất
像|xiàng|giống
关系|guānxi|quan hệ
声|shēng|tiếng (lượng từ)
声音|shēngyīn|âm thanh`],
  ['Thời gian, mức độ', `以前|yǐqián|trước đây
以后|yǐhòu|sau này
过去|guòqù|quá khứ, đã qua
前天|qiántiān|hôm kia
后天|hòutiān|ngày kia
前年|qiánnián|năm kia
后年|hòunián|năm sau nữa
半天|bàntiān|nửa ngày, hồi lâu
刻|kè|khắc (15 phút)
刚|gāng|vừa mới
刚刚|gānggāng|vừa mới
刚才|gāngcái|lúc nãy
最近|zuìjìn|dạo này
平时|píngshí|ngày thường
马上|mǎshàng|ngay lập tức
先|xiān|trước
然后|ránhòu|sau đó
后来|hòulái|về sau
最后|zuìhòu|cuối cùng
终于|zhōngyú|rốt cuộc
突然|tūrán|đột nhiên
一直|yìzhí|suốt, luôn
直到|zhídào|mãi đến khi
总|zǒng|luôn
总是|zǒngshì|lúc nào cũng
常|cháng|hay
常常|chángcháng|thường xuyên
不久|bùjiǔ|không lâu
好久|hǎojiǔ|rất lâu
晚点|wǎndiǎn|trễ giờ
更|gèng|càng, hơn
挺|tǐng|khá
极|jí|cực kỳ
越|yuè|càng
比较|bǐjiào|khá, so sánh
几乎|jīhū|hầu như
大概|dàgài|khoảng, đại khái`],
  ['Từ nối và từ ngữ pháp', `把|bǎ|giới từ câu chữ 把
被|bèi|bị, được
不但|búdàn|không những
而且|érqiě|mà còn
如果|rúguǒ|nếu
的话|dehuà|nếu (cuối vế)
只要|zhǐyào|chỉ cần
只有|zhǐyǒu|chỉ có
可是|kěshì|nhưng
或|huò|hoặc
或者|huòzhě|hoặc là
除了|chúle|ngoài
为|wèi|vì, cho
为了|wèile|để, vì
向|xiàng|về phía, với
关于|guānyú|về (vấn đề)
根据|gēnjù|căn cứ vào
有关|yǒuguān|liên quan
比如|bǐrú|ví dụ như
其实|qíshí|thật ra
其他|qítā|khác
别的|biéde|cái khác
当然|dāngrán|đương nhiên
好像|hǎoxiàng|hình như
看来|kànlái|xem ra
一定|yídìng|nhất định
必须|bìxū|bắt buộc phải
应该|yīnggāi|nên
该|gāi|nên, đến lúc
得|děi|phải
得|de|trợ từ (说得好)
地|de|trợ từ (慢慢地)
可|kě|nhưng, có thể
会|huì|cuộc họp, buổi gặp
行|xíng|được
不行|bùxíng|không được
不用|búyòng|không cần
才|cái|mới
又|yòu|lại (đã lặp lại)
只|zhǐ|chỉ
只能|zhǐnéng|chỉ có thể
只是|zhǐshì|chỉ là
最好|zuìhǎo|tốt nhất là
一般|yìbān|thông thường
一边|yìbiān|vừa... (vừa...)
一共|yígòng|tổng cộng
一块儿|yíkuàir|cùng nhau
以上|yǐshàng|trở lên
以下|yǐxià|trở xuống
以外|yǐwài|ngoài ra
怎样|zěnyàng|thế nào
怎么办|zěnme bàn|làm thế nào
好多|hǎoduō|rất nhiều
种|zhǒng|loại
遍|biàn|lượt, lần
张|zhāng|tờ, cái (đếm vật phẳng)
斤|jīn|nửa ki-lô-gam
公斤|gōngjīn|ki-lô-gam
米|mǐ|mét
角|jiǎo|hào (tiền)
毛|máo|hào (khi nói)
子|zǐ|con, hạt
经过|jīngguò|đi qua, trải qua`]
];
const words = GROUPS.map(([name, raw]) => [name, raw.split('\n').map((l) => l.split('|'))]);

const onThi = `
<p><strong>Ôn thi HSK 3</strong> trong 1 tháng làm được, với một điều kiện: bạn đã học xong gần hết sách HSK 3. Một tháng đủ để luyện dạng bài, vá lỗ hổng và quen đồng hồ. Một tháng không đủ để học 500 từ mới từ con số 0. Bài này chia việc theo từng tuần, từng ngày, rồi tới 7 ngày cuối.</p>

<h2>Bạn có kịp ôn thi HSK 3 trong 1 tháng không?</h2>
<p>Làm trọn một <a href="/bai-viet/de-thi-hsk-3">đề thi HSK 3 mới</a>, bấm giờ, rồi đếm số câu đúng. Mức dưới đây là kinh nghiệm của HSK 360, không phải quy định chính thức.</p>
${table(['Số câu đúng / 70', 'Nên làm gì'], [
    ['Từ 45 trở lên', 'Theo lịch 4 tuần bên dưới, mỗi ngày khoảng 90 phút.'],
    ['30 đến 44', 'Theo cùng lịch, nhưng mỗi ngày 2 tiếng và dồn thêm cho từ vựng.'],
    ['Dưới 30', 'Lùi sang đợt thi sau. Học chắc sách rồi ôn, đỡ mất lệ phí oan.']
  ])}

<h2>Đề có gì để ôn?</h2>
<p>Đề HSK 3 mới có 70 câu. Số liệu theo <a href="${OFFICIAL}">tài liệu cấu trúc và đề mẫu chính thức</a> của đơn vị ra đề.</p>
${table(['Phần', 'Câu', 'Dạng bài', 'Bài luyện'], [
    ['Nghe', '1-30', 'Chọn tranh, nghe hội thoại, nghe đoạn ngắn', '<a href="/bai-viet/luyen-nghe-hsk-3">Luyện nghe HSK 3</a>'],
    ['Đọc', '31-60', 'Ghép câu, điền từ, đọc đoạn văn', '<a href="/bai-viet/doc-hieu-hsk-3">Đọc hiểu HSK 3</a>'],
    ['Viết', '61-70', 'Nhìn pinyin viết chữ, nhìn tranh đặt câu', '<a href="/bai-viet/viet-hsk-3">Viết HSK 3</a>']
  ])}
<p>Nếu lần đăng ký của bạn có bài thi nói, đọc thêm <a href="/bai-viet/thi-noi-hsk-3">cách làm bài thi nói HSK 3</a> và cộng 15 phút nói mỗi ngày.</p>

<h2>Lịch ôn 4 tuần</h2>
<h3>Tuần 1: vá từ vựng và ngữ pháp</h3>
<ul>
<li>Đọc lướt <a href="/bai-viet/tu-vung-hsk-3-theo-chu-de">500 từ vựng HSK 3 theo chủ đề</a>, đánh dấu từ chưa biết. Chỉ học những từ đã đánh dấu, mỗi ngày 25 từ.</li>
<li>Xem <a href="/bai-viet/ngu-phap-hsk-3">6 nhóm ngữ pháp HSK 3</a>, làm 15 câu kiểm tra, ghi lại nhóm nào sai.</li>
<li>Mỗi ngày nghe 10 phút. Chưa cần làm đề.</li>
</ul>
<h3>Tuần 2: nghe và đọc</h3>
<ul>
<li>Ngày lẻ luyện nghe, ngày chẵn luyện đọc, mỗi buổi một dạng bài.</li>
<li>Phần đọc: <a href="/bai-viet/bai-tap-dien-tu-hsk-3">điền từ</a> trước, <a href="/bai-viet/bai-doc-hsk-3">đoạn văn</a> sau.</li>
<li>Cuối tuần làm một phần nghe và một phần đọc trọn vẹn, có bấm giờ.</li>
</ul>
<h3>Tuần 3: viết và các cặp từ hay nhầm</h3>
<ul>
<li>Mỗi ngày <a href="/bai-viet/luyen-viet-chu-han-hsk-3">10 chữ nhìn pinyin</a> và 3 câu nhìn tranh.</li>
<li>Mỗi ngày một cặp: ${zh('才')} và ${zh('就')}, ${zh('刚')} và ${zh('刚才')}, ${zh('又')} và ${zh('再')}, ${zh('把')} và ${zh('被')}.</li>
<li>Vẫn nghe 15 phút mỗi ngày. Nghỉ nghe một tuần là tai chậm lại ngay.</li>
</ul>
<h3>Tuần 4: đề trọn bộ</h3>
<ul>
<li>Làm 3 đề đủ 70 câu, cách nhau một ngày, trong <a href="/phong-thi">phòng thi online</a>.</li>
<li>Ngày xen giữa chỉ chữa đề. Chữa kỹ một đề có ích hơn làm lướt ba đề.</li>
</ul>

<h2>Một buổi 90 phút chia thế nào?</h2>
${table(['Phút', 'Việc'], [
    ['0-20', 'Ôn từ hôm qua, học từ mới'],
    ['20-55', 'Một dạng bài của tuần, có bấm giờ'],
    ['55-75', 'Chữa lỗi, ghi vào sổ lỗi'],
    ['75-90', 'Nghe lại đoạn vừa làm, lần này nhìn lời']
  ])}
<p><strong>Sổ lỗi</strong> chỉ cần ba cột: câu sai, vì sao sai, câu đúng. Lý do sai thường rơi vào bốn nhóm: không biết từ, nghe không kịp, hiểu nhầm câu hỏi, hết giờ. Nhóm nào nhiều nhất thì tuần sau luyện nhóm đó.</p>

<h2>7 ngày cuối trước ngày thi</h2>
${table(['Còn', 'Việc'], [
    ['7 ngày', 'Làm đề cuối cùng, đúng giờ thi thật của bạn'],
    ['6 ngày', 'Chữa đề, chép lại các câu sai'],
    ['5 ngày', 'Ôn sổ lỗi phần nghe, nghe lại các đoạn từng sai'],
    ['4 ngày', 'Ôn từ nối và cặp từ hay nhầm'],
    ['3 ngày', 'Viết 20 chữ hay sai, đặt 5 câu nhìn tranh'],
    ['2 ngày', 'Đọc lại <a href="/bai-viet/meo-thi-hsk-3">mẹo thi HSK 3 theo từng phần</a>, in phiếu dự thi'],
    ['1 ngày', 'Ôn nhẹ 30 phút, xếp đồ, ngủ sớm']
  ])}
<p>Trong 7 ngày này đừng học thêm từ mới. Từ học vội dễ lẫn với từ đã thuộc.</p>

<h2>Ngày thi</h2>
<ul>
<li>Mang giấy tờ tuỳ thân và phiếu dự thi. Xem kỹ yêu cầu trên phiếu, vì mỗi điểm thi có thể dặn khác nhau.</li>
<li>Thi giấy: mang bút chì 2B và tẩy. Thi máy: thử tai nghe và bộ gõ trước khi bắt đầu.</li>
<li>Nghe chưa ra thì chọn một đáp án rồi bỏ qua. Tiếc một câu có thể mất luôn hai câu sau.</li>
<li>Phần viết đừng bỏ trống. Câu ngắn mà đúng vẫn hơn câu dài mà sai.</li>
</ul>

<h2>4 kiểu ôn tốn sức mà ít điểm</h2>
<ul>
<li>Làm đề liên tục mà không chữa.</li>
<li>Dùng đề HSK 3 cũ 80 câu rồi tưởng đề mới giống vậy. Đề mới không còn phần nghe đúng sai.</li>
<li>Chép mỗi từ 50 lần nhưng không đặt câu nào.</li>
<li>Chỉ luyện phần mình giỏi vì làm thấy vui.</li>
</ul>

<h2>Câu hỏi hay gặp</h2>
<h3>Ôn thi HSK 3 mất bao lâu nếu mới xong HSK 2?</h3>
<p>Từ HSK 2 lên HSK 3 có thêm 500 từ. Học 10 từ mới mỗi ngày thì riêng từ vựng đã mất khoảng 50 ngày. Tính cả ngữ pháp và luyện đề, 3 đến 4 tháng là mức hợp lý.</p>
<h3>Ôn cấp tốc trong 2 tuần được không?</h3>
<p>Được, nếu bạn đã làm đề đúng từ 45 câu. Khi đó bỏ tuần 1, rút tuần 2 và 3 còn một tuần, rồi vào thẳng tuần làm đề.</p>
<h3>Có những ngày thi nào trong năm 2027?</h3>
<p>Xem <a href="/bai-viet/lich-thi-hsk-hskk-2027">lịch thi HSK, HSKK 2027</a>. Chọn ngày thi trước rồi đếm lùi 4 tuần, lịch trên sẽ khớp.</p>
<h3>Cần người kèm thì học ở đâu?</h3>
<p>Bạn tự học theo <a href="${HSK3}">khoá HSK 3</a>, hoặc học 1 kèm 1 với <a href="/gia-su">gia sư tiếng Trung</a>, học online được ở bất cứ nước nào.</p>
`;

const tuVung = `
<p><strong>Từ vựng HSK 3</strong> theo đề cương HSK 3.0 có 500 từ mới, cộng với 500 từ của HSK 1 và HSK 2 là tròn 1.000 từ. Bài này xếp đủ 500 từ mới vào ${GROUPS.length} chủ đề, có pinyin và nghĩa tiếng Việt, kèm những cặp dễ nhầm và kế hoạch học.</p>

<h2>Từ vựng HSK 3 bản mới có bao nhiêu từ?</h2>
${table(['', 'HSK 2.0 (cũ)', 'HSK 3.0 (mới)'], [
    ['Tổng số từ đến HSK 3', '600', '1.000'],
    ['Từ mới của riêng HSK 3', '300', '500']
  ])}
<p>Danh sách đối chiếu với <a href="https://studycli.org/vi/chinese-tools/hsk-3-vocabulary/">bảng từ HSK 3 của CLI</a>, lập theo đề cương tháng 11/2025. Nghĩa tiếng Việt và cách chia chủ đề do HSK 360 soạn.</p>
<p>Chưa chắc phần nền thì ôn trước <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ HSK 1</a> và <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">200 từ HSK 2</a>.</p>

<h2>500 từ vựng HSK 3 theo ${GROUPS.length} chủ đề</h2>
${words.map(([name, rows], i) => `<h3>${i + 1}. ${name} (${rows.length} từ)</h3>\n${vocab(rows)}`).join('\n')}

<h2>Mẹo nhớ nhanh: học theo chữ chung</h2>
<p>Nhiều từ vựng HSK 3 dùng chung một chữ. Nắm chữ gốc là nhớ cả chùm.</p>
<ul>
<li>${zh('心')} (tim, lòng): ${zh('开心')} vui, ${zh('担心')} lo, ${zh('放心')} yên tâm, ${zh('关心')} quan tâm, ${zh('小心')} cẩn thận.</li>
<li>${zh('机')} (máy): ${zh('相机')} máy ảnh, ${zh('耳机')} tai nghe, ${zh('洗衣机')} máy giặt, ${zh('开机')} bật máy, ${zh('关机')} tắt máy.</li>
<li>${zh('难')} (khó) đứng trước động từ: ${zh('难看')} khó coi, ${zh('难听')} khó nghe, ${zh('难过')} buồn.</li>
<li>${zh('馆')} (nơi có mái, phục vụ nhiều người): ${zh('图书馆')} thư viện, ${zh('体育馆')} nhà thi đấu, ${zh('宾馆')} khách sạn.</li>
<li>${zh('同')} (cùng): ${zh('同事')} đồng nghiệp, ${zh('同意')} đồng ý, ${zh('不同')} khác nhau.</li>
</ul>

<h2>Những từ dễ nhầm</h2>
${table(['Cặp từ', 'Khác nhau ở đâu'], [
    [zh('以为') + ' / ' + zh('认为'), zh('以为') + ' là tưởng (và thường tưởng sai), ' + zh('认为') + ' là cho rằng.'],
    [zh('或者') + ' / ' + zh('还是'), zh('还是') + ' dùng để hỏi, ' + zh('或者') + ' dùng để kể. <a href="/bai-viet/phan-biet-haishi-va-huozhe">Xem bài riêng</a>.'],
    [zh('刚') + ' / ' + zh('刚才'), zh('刚才') + ' là danh từ "lúc nãy", ' + zh('刚') + ' là phó từ "vừa mới". <a href="/bai-viet/phan-biet-gang-va-gangcai">Xem bài riêng</a>.'],
    [zh('才') + ' / ' + zh('就'), zh('才') + ' chê muộn, ' + zh('就') + ' khen sớm. <a href="/bai-viet/phan-biet-cai-va-jiu">Xem bài riêng</a>.'],
    [zh('还') + ' (huán) / ' + zh('还') + ' (hái)', 'huán là trả lại, hái là vẫn, còn.'],
    [zh('长') + ' (cháng) / ' + zh('长') + ' (zhǎng)', 'cháng là dài, zhǎng là lớn lên, cũng là trưởng trong ' + zh('校长') + '.'],
    [zh('得') + ' (děi) / ' + zh('得') + ' (de)', 'děi là phải, de là trợ từ nối động từ với bổ ngữ. Ngoài ra còn dé trong ' + zh('得到') + '.'],
    [zh('借') + ' / ' + zh('还'), zh('借') + ' vừa là mượn vừa là cho mượn, nhìn ' + zh('给') + ' để biết chiều nào.'],
    [zh('地方') + ' / ' + zh('地点'), zh('地方') + ' là chỗ nói chung, ' + zh('地点') + ' là địa điểm cụ thể của một việc.']
  ])}

<h2>10 câu dùng từ HSK 3</h2>
<ul>
<li>${zh('不但便宜，而且很好吃。')} Búdàn piányi, érqiě hěn hǎochī. (Không những rẻ mà còn ngon.)</li>
<li>${zh('如果下雨的话，比赛就不开始。')} Rúguǒ xià yǔ dehuà, bǐsài jiù bù kāishǐ. (Nếu mưa thì trận đấu không bắt đầu.)</li>
<li>${zh('我对中国文化很感兴趣。')} Wǒ duì Zhōngguó wénhuà hěn gǎn xìngqù. (Tôi rất hứng thú với văn hoá Trung Quốc.)</li>
<li>${zh('请把空调关了。')} Qǐng bǎ kōngtiáo guān le. (Làm ơn tắt điều hoà.)</li>
<li>${zh('我的伞被同事借走了。')} Wǒ de sǎn bèi tóngshì jièzǒu le. (Ô của tôi bị đồng nghiệp mượn mất rồi.)</li>
<li>${zh('除了他，别人都来了。')} Chúle tā, biéren dōu lái le. (Trừ anh ấy, người khác đến cả rồi.)</li>
<li>${zh('他一直在这家公司工作。')} Tā yìzhí zài zhè jiā gōngsī gōngzuò. (Anh ấy vẫn luôn làm ở công ty này.)</li>
<li>${zh('为了健康，我每天锻炼。')} Wèile jiànkāng, wǒ měi tiān duànliàn. (Để khoẻ mạnh, ngày nào tôi cũng tập.)</li>
<li>${zh('我以为今天是周末。')} Wǒ yǐwéi jīntiān shì zhōumò. (Tôi tưởng hôm nay là cuối tuần.)</li>
<li>${zh('哥哥跟爸爸一样高。')} Gēge gēn bàba yíyàng gāo. (Anh trai cao bằng bố.)</li>
</ul>

<h2>Kế hoạch học 500 từ trong 8 tuần</h2>
<ul>
<li><strong>Tuần 1-2:</strong> nhóm 1 đến 5, toàn từ nhìn thấy được. Dán giấy lên đồ vật trong nhà.</li>
<li><strong>Tuần 3-4:</strong> nhóm 6 đến 9. Nhìn bản đồ khi học nhóm phương hướng.</li>
<li><strong>Tuần 5-6:</strong> nhóm 10 đến 13. Mỗi ngày viết 3 câu kể chuyện công việc, cảm xúc.</li>
<li><strong>Tuần 7-8:</strong> nhóm 14 đến 16. Nhiều từ nhất, nhưng phần lớn là từ ngắn, hay gặp. Học bằng câu, không học từ rời.</li>
</ul>
<p>Tính trung bình mỗi tuần khoảng 62 từ: học 5 ngày, mỗi ngày 12 đến 13 từ, 2 ngày còn lại để ôn. Đã học sách rồi, chỉ cần ôn thi thì theo <a href="/bai-viet/on-thi-hsk-3-trong-1-thang">lịch ôn thi HSK 3 trong 1 tháng</a>.</p>

<h2>Câu hỏi hay gặp</h2>
<h3>Có cần viết tay cả 500 từ không?</h3>
<p>Không. Đề có 5 câu nhìn pinyin viết chữ và 5 câu nhìn tranh đặt câu, nên hãy ưu tiên từ hay dùng. Cách luyện ở bài <a href="/bai-viet/luyen-viet-chu-han-hsk-3">luyện viết chữ Hán HSK 3</a>.</p>
<h3>Đã học 600 từ HSK 3 cũ thì thiếu bao nhiêu?</h3>
<p>Ít nhất 400 từ, vì tổng mới là 1.000. Đọc lướt các bảng trên, gạch từ đã biết, phần còn lại là danh sách của riêng bạn.</p>
<h3>Luyện từ vựng HSK 3 ở đâu?</h3>
<p>Làm bài tương tác trong <a href="${HSK3}">khoá HSK 3</a>, rồi thử sức với <a href="/bai-viet/bai-tap-dien-tu-hsk-3">bài tập điền từ HSK 3</a>.</p>
`;

const bei = `
<p><strong>Câu chữ ${zh('被')}</strong> là câu bị động của tiếng Trung: vật chịu tác động đứng đầu câu, người gây ra đứng sau ${zh('被')}. Ví dụ ${zh('蛋糕被弟弟吃了')}, cái bánh bị em trai ăn rồi. Người Việt học phần này khá nhanh vì thứ tự giống hệt câu có chữ "bị". Chỗ dễ sai nằm ở cuối câu.</p>

<h2>Công thức câu chữ 被</h2>
${table(['Kiểu câu', 'Công thức', 'Ví dụ'], [
    ['Có người làm', 'Vật + ' + zh('被') + ' + người + động từ + phần sau', zh('手机被妹妹拿走了。') + ' (Điện thoại bị em gái cầm đi rồi.)'],
    ['Không nói ai làm', 'Vật + ' + zh('被') + ' + động từ + phần sau', zh('自行车被偷了。') + ' (Xe đạp bị trộm rồi.)'],
    ['Phủ định', 'Vật + ' + zh('没') + ' + ' + zh('被') + ' + ...', zh('书没被借走。') + ' (Sách chưa bị mượn đi.)'],
    ['Câu hỏi', 'Câu + ' + zh('了吗？'), zh('票被买完了吗？') + ' (Vé bị mua hết rồi à?)']
  ])}
<p>Ở HSK 3, cả hai kiểu có và không có người làm đều nằm trong chương trình. ${zh('偷')} (tōu, trộm) là từ ngoài HSK 3, nhưng gặp suốt trong đời thường.</p>

<h2>4 quy tắc cần nhớ</h2>
<h3>1. Sau động từ phải có "cái đuôi"</h3>
<p>Câu chữ ${zh('被')} kể rằng việc đã có kết quả, nên động từ không đứng một mình. Cái đuôi có thể là ${zh('了')}, hoặc bổ ngữ như ${zh('走了, 完了, 坏了, 干净了')}. Nói ${zh('蛋糕被弟弟吃')} nghe cụt, phải là ${zh('蛋糕被弟弟吃了')}.</p>
<h3>2. 没, 已经, 常常 đứng trước 被</h3>
<p>${zh('书已经被借走了。')} Shū yǐjīng bèi jièzǒu le. (Sách đã bị mượn đi rồi.) Đừng đặt ${zh('没')} sát động từ như ${zh('书被没借走')}.</p>
<h3>3. Vật đứng đầu phải là vật đã biết</h3>
<p>Nói ${zh('那本书被借走了')} (quyển sách đó), không mở đầu bằng ${zh('一本书')}, vì người nghe chưa biết sách nào.</p>
<h3>4. Không phải lúc nào cũng là chuyện xấu</h3>
<p>${zh('被')} hay đi với chuyện không mong muốn, nhưng cũng dùng cho chuyện tốt: ${zh('他被选为班长了。')} Tā bèi xuǎnwéi bānzhǎng le. (Cậu ấy được bầu làm lớp trưởng.) Lúc này dịch là "được".</p>

<h2>Bẫy lớn nhất: "được" không phải lúc nào cũng là 被</h2>
<p>Tiếng Việt nói "được, bị" rất thoải mái. Tiếng Trung thì hẹp hơn:</p>
${table(['Tiếng Việt', 'Đừng nói', 'Nói đúng'], [
    ['Tôi bị ốm', zh('我被生病了'), zh('我生病了')],
    ['Tôi bị muộn', zh('我被迟到了'), zh('我迟到了')],
    ['Tôi được nghỉ hai ngày', zh('我被放假两天'), zh('我放两天假')],
    ['Cơm nấu xong rồi', zh('饭被做好了'), zh('饭做好了')],
    ['Tôi nhận được quà', zh('我被礼物'), zh('我收到了礼物')]
  ])}
<p><strong>Câu hỏi thử:</strong> có ai hay cái gì khác tác động vào không? Ốm, muộn là tự mình, không ai "ốm" mình cả, nên không dùng ${zh('被')}.</p>

<h2>Đổi qua lại giữa 把 và 被</h2>
<p>Hai câu kể cùng một chuyện, chỉ đổi chỗ người và vật:</p>
${table(['Câu chữ 把', 'Câu chữ 被'], [
    [zh('弟弟把蛋糕吃了。'), zh('蛋糕被弟弟吃了。')],
    [zh('同事把我的伞借走了。'), zh('我的伞被同事借走了。')],
    [zh('小狗把鞋咬坏了。'), zh('鞋被小狗咬坏了。')]
  ])}
<p>Muốn nói ai làm thì chọn ${zh('把')}, muốn nói vật bị làm sao thì chọn ${zh('被')}. Công thức bên kia ở bài <a href="/bai-viet/cau-chu-ba-trong-tieng-trung">câu chữ ${zh('把')}</a>.</p>

<h2>叫 và 让: cách nói miệng của 被</h2>
<p>Khi trò chuyện, người Trung hay thay ${zh('被')} bằng ${zh('叫')} hoặc ${zh('让')}: ${zh('我的自行车让弟弟骑走了。')} Khác một điểm: sau ${zh('叫, 让')} bắt buộc có người làm, còn sau ${zh('被')} thì bỏ được.</p>

<h2>Hội thoại mẫu</h2>
${dialogue([
    ['A', '冰箱里的西瓜呢？', 'Bīngxiāng li de xīguā ne?', 'Dưa hấu trong tủ lạnh đâu rồi?'],
    ['B', '被弟弟吃完了。', 'Bèi dìdi chīwán le.', 'Bị em ăn hết rồi.'],
    ['A', '那蛋糕呢？没被吃吧？', 'Nà dàngāo ne? Méi bèi chī ba?', 'Thế còn bánh? Chưa bị ăn chứ?'],
    ['B', '蛋糕也被他拿走了。', 'Dàngāo yě bèi tā názǒu le.', 'Bánh cũng bị nó cầm đi rồi.'],
    ['A', '你为什么没告诉我？', 'Nǐ wèi shénme méi gàosu wǒ?', 'Sao em không bảo chị?'],
    ['B', '因为我也吃了一块儿。', 'Yīnwèi wǒ yě chīle yí kuàir.', 'Vì em cũng ăn một miếng.']
  ])}

<h2>Bài tập câu chữ 被 có đáp án</h2>
<p><strong>A. Đổi câu chữ ${zh('把')} sang câu chữ ${zh('被')}</strong></p>
<ol>
<li>${zh('妹妹把牛奶喝完了。')}</li>
<li>${zh('他把我的词典拿走了。')}</li>
<li>${zh('风把树刮倒了。')}</li>
<li>${zh('妈妈把衣服洗干净了。')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="5">
<li>${zh('我的手机被没拿走。')}</li>
<li>${zh('昨天我被感冒了。')}</li>
<li>${zh('那本书被借走了。')}</li>
<li>${zh('苹果被小狗吃。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="9">
<li>Ô của tôi bị bạn tôi mượn đi rồi.</li>
<li>Máy tính chưa bị làm hỏng.</li>
<li>Cốc bị em trai làm vỡ rồi.</li>
<li>Vé đã bị mua hết rồi.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('牛奶被妹妹喝完了。')}</li>
<li>${zh('我的词典被他拿走了。')}</li>
<li>${zh('树被风刮倒了。')} Gió cũng làm "người gây ra" được.</li>
<li>${zh('衣服被妈妈洗干净了。')}</li>
<li>Sai. ${zh('我的手机没被拿走。')} ${zh('没')} đứng trước ${zh('被')}.</li>
<li>Sai. ${zh('昨天我感冒了。')} Tự mình bị cảm, bỏ ${zh('被')}.</li>
<li>Đúng. Không cần nói ai mượn.</li>
<li>Sai. ${zh('苹果被小狗吃了。')} Thiếu cái đuôi.</li>
<li>${zh('我的伞被朋友借走了。')} Wǒ de sǎn bèi péngyou jièzǒu le.</li>
<li>${zh('电脑没被弄坏。')} Diànnǎo méi bèi nònghuài.</li>
<li>${zh('杯子被弟弟打破了。')} Bēizi bèi dìdi dǎpò le.</li>
<li>${zh('票已经被买完了。')} Piào yǐjīng bèi mǎiwán le.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Đề HSK 3 hỏi 被 ở đâu?</h3>
<p>Có thể gặp trong phần điền từ, phần đọc, và dùng được khi nhìn tranh đặt câu. Xem <a href="/bai-viet/viet-hsk-3">cách làm phần viết HSK 3</a>.</p>
<h3>Câu bị động có bắt buộc dùng 被 không?</h3>
<p>Không. Khi vật rõ ràng không tự làm được và không cần nhắc ai làm, bỏ ${zh('被')} nghe tự nhiên hơn: ${zh('作业写完了。')} (Bài tập viết xong rồi.)</p>
<h3>Học tiếp bài nào?</h3>
<p>Làm bài tương tác <a href="${BEI3}">${zh('这本书被别人借走了')}</a> trong khoá HSK 3, rồi ôn cả <a href="/bai-viet/ngu-phap-hsk-3">6 nhóm ngữ pháp HSK 3</a>.</p>
`;

const bai14 = `
<p><strong>HSK 1 bài 14</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('我看了一个电影')}, nghĩa là "Tôi đã xem một bộ phim". Học xong bạn kể được việc mình đã làm và khoe được đã làm bao nhiêu. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON14}">bài học tương tác ${zh('我看了一个电影')}</a>.</p>

<h2>Từ vựng HSK 1 bài 14</h2>
<h3>Đi lại, trường lớp</h3>
${vocab([
    ['火车', 'huǒchē', 'tàu hoả'],
    ['上', 'shàng', 'lên (xe, tàu)'],
    ['开', 'kāi', 'chạy, khởi hành'],
    ['中午', 'zhōngwǔ', 'buổi trưa'],
    ['晚', 'wǎn', 'muộn'],
    ['明年', 'míngnián', 'năm sau'],
    ['上学', 'shàngxué', 'đi học'],
    ['小学', 'xiǎoxué', 'trường tiểu học'],
    ['中学', 'zhōngxué', 'trường trung học'],
    ['中学生', 'zhōngxuéshēng', 'học sinh trung học']
  ])}
<h3>Nghe, nói, viết</h3>
${vocab([
    ['听', 'tīng', 'nghe'],
    ['听见', 'tīngjiàn', 'nghe thấy'],
    ['说话', 'shuōhuà', 'nói chuyện'],
    ['写', 'xiě', 'viết'],
    ['字', 'zì', 'chữ'],
    ['汉字', 'Hànzì', 'chữ Hán'],
    ['都', 'dōu', 'đều'],
    ['有些', 'yǒuxiē', 'một số'],
    ['有的', 'yǒude', 'có (người, cái)'],
    ['哪些', 'nǎxiē', 'những... nào'],
    ['不要', 'búyào', 'đừng']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('听')} là lắng nghe, ${zh('听见')} là nghe thấy. Giống như "tìm" và "tìm thấy": có ${zh('见')} là có kết quả.</p>

<h2>Ngữ pháp bài 14: 4 điểm cần nắm</h2>
<h3>1. Động từ + 了 + số lượng + đồ vật</h3>
<p>${zh('我看了一个电影。')} Wǒ kànle yí ge diànyǐng. (Tôi đã xem một bộ phim.) ${zh('了')} đứng ngay sau động từ, báo việc đã xong. <strong>Bẫy:</strong> phủ định dùng ${zh('没')} thì bỏ ${zh('了')}: ${zh('我没看电影')}, không nói ${zh('我没看了电影')}.</p>
<h3>2. 都 đứng trước 不 và 没 khi muốn nói "đều không"</h3>
<p>${zh('我们都没听见。')} Wǒmen dōu méi tīngjiàn. (Chúng tôi đều không nghe thấy.) ${zh('都')} đứng sau những người được nhắc đến, không đứng đầu câu như "đều chúng tôi".</p>
<h3>3. Từ tách được: 睡觉, 说话, 上课</h3>
<p>Các từ này vốn là động từ ghép với đồ vật, nên ${zh('了')} và số lượng chen vào giữa: ${zh('睡了一觉')} (ngủ một giấc), ${zh('说了很多话')} (nói rất nhiều). Sai hay gặp: ${zh('睡觉了一个')}.</p>
<h3>4. 有的…有的…: người thì, người thì</h3>
<p>${zh('有的人看书，有的人睡觉。')} Yǒude rén kàn shū, yǒude rén shuìjiào. (Người thì đọc sách, người thì ngủ.) ${zh('有些')} dùng giống vậy, chỉ một số không rõ bao nhiêu. Cả hai đứng trước danh từ.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 14.</p>
${dialogue([
    ['A', '你昨天做什么了？', 'Nǐ zuótiān zuò shénme le?', 'Hôm qua bạn làm gì?'],
    ['B', '我看了一个电影，写了五十个汉字。', 'Wǒ kànle yí ge diànyǐng, xiěle wǔshí ge Hànzì.', 'Mình xem một bộ phim, viết 50 chữ Hán.'],
    ['A', '五十个？你没睡觉吗？', 'Wǔshí ge? Nǐ méi shuìjiào ma?', '50 chữ? Bạn không ngủ à?'],
    ['B', '睡了。今天上课的时候睡了一觉。', 'Shuì le. Jīntiān shàngkè de shíhou shuìle yí jiào.', 'Ngủ rồi. Hôm nay ngủ một giấc trong giờ học.'],
    ['A', '老师没看见吗？', 'Lǎoshī méi kànjiàn ma?', 'Cô không thấy à?'],
    ['B', '同学们都看见了，老师也看见了。', 'Tóngxuémen dōu kànjiàn le, lǎoshī yě kànjiàn le.', 'Các bạn đều thấy, cô cũng thấy luôn.']
  ])}

<h2>Bài tập HSK 1 bài 14 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('了')} / ${zh('我')} / ${zh('两本书')} / ${zh('买')}</li>
<li>${zh('没')} / ${zh('他们')} / ${zh('来')} / ${zh('都')}</li>
<li>${zh('火车')} / ${zh('几点')} / ${zh('开')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('我没吃了早饭。')}</li>
<li>${zh('我们没都去。')} (ý là "chúng tôi đều không đi")</li>
<li>${zh('他说了很多话。')}</li>
<li>${zh('我睡觉了一个。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Tôi đã uống hai cốc trà.</li>
<li>Người thì viết chữ, người thì nói chuyện.</li>
<li>Đừng nói chuyện!</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('我买了两本书。')}</li>
<li>${zh('他们都没来。')}</li>
<li>${zh('火车几点开？')}</li>
<li>Sai. ${zh('我没吃早饭。')} Có ${zh('没')} thì bỏ ${zh('了')}.</li>
<li>Sai. ${zh('我们都没去。')}</li>
<li>Đúng. ${zh('说话')} tách ra làm đôi.</li>
<li>Sai. ${zh('我睡了一觉。')}</li>
<li>${zh('我喝了两杯茶。')} Wǒ hēle liǎng bēi chá.</li>
<li>${zh('有的人写字，有的人说话。')} Yǒude rén xiě zì, yǒude rén shuōhuà.</li>
<li>${zh('不要说话！')} Búyào shuōhuà!</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>了 ở bài 12 và bài 14 khác nhau thế nào?</h3>
<p><a href="/bai-viet/hsk-1-bai-12">Bài 12</a> học ${zh('了')} cuối câu, báo có chuyện xảy ra hoặc thay đổi. Bài này học ${zh('了')} sau động từ, báo việc đã xong, thường kèm số lượng. Phủ định thì xem <a href="/bai-viet/phan-biet-bu-va-mei-trong-tieng-trung">phân biệt ${zh('不')} và ${zh('没')}</a>.</p>
<h3>Sách của tôi bài 14 là "Cô ấy đã mua nhiều quần áo"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD14}">bài 14 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp bài nào?</h3>
<p>Sang <a href="/bai-viet/hsk-1-bai-15">bài 15: ${zh('大兴机场见')}</a> (Hẹn gặp ở sân bay Đại Hưng), hoặc ôn lại <a href="/bai-viet/hsk-1-bai-13">bài 13</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const bai15 = `
<p><strong>HSK 1 bài 15</strong> trong giáo trình mới (HSK 3.0) tên là ${zh('大兴机场见！')}, nghĩa là "Hẹn gặp ở sân bay Đại Hưng!". Đây là bài cuối của quyển 1. Học xong bạn hẹn đón người ở sân bay được, hỏi được đi mất mấy tiếng. Dưới đây là từ vựng, 4 điểm ngữ pháp, hội thoại mẫu và 10 câu bài tập có đáp án.</p>
<p>Muốn nghe và làm bài chấm điểm ngay, mở <a href="${LESSON15}">bài học tương tác ${zh('大兴机场见')}</a>.</p>

<h2>Từ vựng HSK 1 bài 15</h2>
<h3>Đi máy bay, đón người</h3>
${vocab([
    ['机场', 'jīchǎng', 'sân bay'],
    ['飞机', 'fēijī', 'máy bay'],
    ['接', 'jiē', 'đón'],
    ['小时', 'xiǎoshí', 'tiếng đồng hồ'],
    ['时间', 'shíjiān', 'thời gian'],
    ['要', 'yào', 'cần, mất (thời gian)'],
    ['早', 'zǎo', 'sớm'],
    ['西安', "Xī'ān", 'Tây An'],
    ['大兴机场', 'Dàxīng Jīchǎng', 'sân bay Đại Hưng (Bắc Kinh)']
  ])}
<h3>Người thân, sở thích</h3>
${vocab([
    ['家人', 'jiārén', 'người nhà'],
    ['男朋友', 'nánpéngyou', 'bạn trai'],
    ['爱', 'ài', 'yêu, thích'],
    ['好玩儿', 'hǎowánr', 'vui, thú vị'],
    ['住', 'zhù', 'ở'],
    ['哪个', 'nǎge', 'cái nào'],
    ['几', 'jǐ', 'mấy'],
    ['年', 'nián', 'năm'],
    ['去年', 'qùnián', 'năm ngoái'],
    ['那', 'nà', 'vậy thì']
  ])}
<p><strong>Mẹo nhớ:</strong> ${zh('飞机')} là "máy bay" (bay, máy), ${zh('机场')} là "bãi của máy". Cùng chữ ${zh('机')}, học một được hai.</p>

<h2>Ngữ pháp bài 15: 4 điểm cần nắm</h2>
<h3>1. Hỏi mất bao lâu: 要几个小时</h3>
<p>${zh('到北京要几个小时？')} Dào Běijīng yào jǐ ge xiǎoshí? (Đến Bắc Kinh mất mấy tiếng?) ${zh('要')} đứng trước khoảng thời gian: ${zh('要三个小时')} (mất 3 tiếng). <strong>Bẫy:</strong> nói ${zh('三个小时')} (3 tiếng), còn ${zh('三点')} là 3 giờ.</p>
<h3>2. 多 + động từ + 点儿: ăn nhiều vào</h3>
<p>${zh('多吃点儿！')} Duō chī diǎnr! (Ăn nhiều vào!) Tiếng Việt để "nhiều" phía sau, tiếng Trung để ${zh('多')} phía trước. Sai hay gặp: ${zh('吃多点儿')}.</p>
<h3>3. Hỏi kiểu A 不 A</h3>
<p>${zh('七点早不早？')} Qī diǎn zǎo bu zǎo? (7 giờ có sớm không?) Đã hỏi kiểu này thì không thêm ${zh('吗')}.</p>
<h3>4. 那 ở đầu câu: vậy thì</h3>
<p>${zh('你没有时间，那我去。')} Nǐ méiyǒu shíjiān, nà wǒ qù. (Bạn không có thời gian, vậy tôi đi.) Muốn nói thêm ý thì dùng ${zh('也')} hoặc ${zh('还')}, đặt trước động từ: ${zh('我也去')}, không nói ${zh('也我去')}.</p>

<h2>Hội thoại mẫu</h2>
<p>Đoạn này do HSK 360 tự viết, dùng từ của bài 1 đến bài 15.</p>
${dialogue([
    ['A', '喂，我明天坐飞机去北京。', 'Wéi, wǒ míngtiān zuò fēijī qù Běijīng.', 'A lô, mai mình bay đi Bắc Kinh.'],
    ['B', '太好了！我去机场接你。', 'Tài hǎo le! Wǒ qù jīchǎng jiē nǐ.', 'Hay quá! Mình ra sân bay đón bạn.'],
    ['A', '早上六点到，早不早？', 'Zǎoshang liù diǎn dào, zǎo bu zǎo?', '6 giờ sáng đến, có sớm không?'],
    ['B', '六点？那我爸爸去接你。', 'Liù diǎn? Nà wǒ bàba qù jiē nǐ.', '6 giờ á? Vậy bố mình đi đón bạn.'],
    ['A', '你呢？', 'Nǐ ne?', 'Còn bạn?'],
    ['B', '我在家睡觉。我们中午见！', 'Wǒ zài jiā shuìjiào. Wǒmen zhōngwǔ jiàn!', 'Mình ở nhà ngủ. Trưa gặp nhé!']
  ])}

<h2>Bài tập HSK 1 bài 15 có đáp án</h2>
<p><strong>A. Sắp xếp thành câu</strong></p>
<ol>
<li>${zh('几个')} / ${zh('到西安')} / ${zh('小时')} / ${zh('要')}</li>
<li>${zh('接')} / ${zh('我')} / ${zh('机场')} / ${zh('去')} / ${zh('你')}</li>
<li>${zh('点儿')} / ${zh('喝')} / ${zh('多')} / ${zh('水')}</li>
</ol>
<p><strong>B. Đúng hay sai? Sai thì sửa</strong></p>
<ol start="4">
<li>${zh('这个电影好不好吗？')}</li>
<li>${zh('也我爱吃中国菜。')}</li>
<li>${zh('坐飞机要两点。')} (ý là "mất 2 tiếng")</li>
<li>${zh('你没有时间，那我去。')}</li>
</ol>
<p><strong>C. Dịch sang tiếng Trung</strong></p>
<ol start="8">
<li>Người nhà tôi ở Hà Nội.</li>
<li>Năm ngoái tôi đã đi Bắc Kinh.</li>
<li>Bạn trai tôi thích ăn món Trung Quốc.</li>
</ol>
<h3>Đáp án</h3>
<ol>
<li>${zh('到西安要几个小时？')}</li>
<li>${zh('我去机场接你。')}</li>
<li>${zh('多喝点儿水。')}</li>
<li>Sai. ${zh('这个电影好不好？')} Bỏ ${zh('吗')}.</li>
<li>Sai. ${zh('我也爱吃中国菜。')}</li>
<li>Sai. ${zh('坐飞机要两个小时。')}</li>
<li>Đúng.</li>
<li>${zh('我家人住在河内。')} Wǒ jiārén zhù zài Hénèi.</li>
<li>${zh('去年我去北京了。')} Qùnián wǒ qù Běijīng le.</li>
<li>${zh('我男朋友爱吃中国菜。')} Wǒ nánpéngyou ài chī Zhōngguó cài.</li>
</ol>

<h2>Câu hỏi hay gặp</h2>
<h3>Xong bài 15 là đủ thi HSK 1 chưa?</h3>
<p>Bạn đã đi hết quyển 1. Trước khi thi, ôn lại <a href="/bai-viet/tu-vung-hsk-1-theo-chu-de">300 từ vựng HSK 1</a> rồi làm thử đề trong <a href="/phong-thi">phòng thi online</a>.</p>
<h3>Sách của tôi bài 15 là "Tôi đáp máy bay đến đây"?</h3>
<p>Đó là giáo trình cũ. Bạn mở <a href="${OLD15}">bài 15 khoá HSK 1 bản 2.0</a>.</p>
<h3>Học tiếp gì sau quyển 1?</h3>
<p>Sang <a href="${HSK2}">khoá HSK 2</a> và học trước <a href="/bai-viet/tu-vung-hsk-2-theo-chu-de">200 từ vựng HSK 2</a>. Chưa chắc phần kể chuyện đã qua thì ôn lại <a href="/bai-viet/hsk-1-bai-14">bài 14</a>. Đủ các bài nằm ở <a href="${COURSE1}">khoá HSK 1</a>.</p>
`;

const posts = [
  {
    slug: 'on-thi-hsk-3-trong-1-thang', cover: 'on-thi-hsk-3-trong-1-thang.jpg', category: TIPS,
    title: 'Ôn thi HSK 3 trong 1 tháng: lịch từng tuần và 7 ngày cuối',
    seoTitle: 'Ôn thi HSK 3 trong 1 tháng: lịch từng tuần, 7 ngày cuối',
    description: 'Ôn thi HSK 3 trong 1 tháng theo đề mới 70 câu: tự kiểm tra có kịp không, lịch 4 tuần, cách chia 90 phút mỗi ngày và việc cần làm 7 ngày cuối.',
    focusKeyword: 'ôn thi HSK 3', coverAlt: 'Ôn thi HSK 3 trong 1 tháng, lịch học từng tuần', content: onThi,
    art: { badge: 'Chinh phục HSK 3', title: ['Ôn thi HSK 3', 'trong 1 tháng'], sub: 'Lịch 4 tuần · 7 ngày cuối · Ngày thi', hanzi: '考' }
  },
  {
    slug: 'tu-vung-hsk-3-theo-chu-de', cover: 'tu-vung-hsk-3-theo-chu-de.jpg', category: VOCAB,
    title: '500 từ vựng HSK 3 (HSK 3.0) theo chủ đề, có pinyin và nghĩa tiếng Việt',
    seoTitle: '500 từ vựng HSK 3 (3.0) theo chủ đề, có pinyin, nghĩa',
    description: 'Đủ 500 từ vựng HSK 3 theo chuẩn HSK 3.0, chia 16 chủ đề, có pinyin và nghĩa tiếng Việt, mẹo nhớ theo chữ chung, từ dễ nhầm, kế hoạch 8 tuần.',
    focusKeyword: 'từ vựng HSK 3', coverAlt: '500 từ vựng HSK 3 theo chủ đề', content: tuVung,
    art: { badge: 'Chinh phục HSK 3', title: ['500 từ vựng', 'HSK 3 bản mới'], sub: '16 chủ đề · pinyin · nghĩa tiếng Việt', hanzi: '词' }
  },
  {
    slug: 'cau-chu-bei-trong-tieng-trung', cover: 'cau-chu-bei-trong-tieng-trung.jpg', category: GRAMMAR,
    title: 'Câu chữ 被 trong tiếng Trung: cách dùng và bài tập có đáp án',
    seoTitle: 'Câu chữ 被 trong tiếng Trung: cách dùng, bài tập có đáp án',
    description: 'Câu chữ 被 trong tiếng Trung dễ hiểu: công thức câu bị động, 4 quy tắc, khi nào "bị, được" không dùng 被, đổi 把 sang 被 và 12 câu bài tập.',
    focusKeyword: 'câu chữ 被', coverAlt: 'Câu chữ 被 trong tiếng Trung: cách dùng và bài tập', content: bei,
    art: { badge: 'Chinh phục HSK 3', title: ['Câu chữ 被', 'trong tiếng Trung'], sub: 'Công thức · Bẫy "bị, được" · 12 câu bài tập', hanzi: '被' }
  },
  {
    slug: 'hsk-1-bai-14', cover: 'hsk-1-bai-14.jpg', category: HSK1, order: 14,
    title: 'HSK 1 bài 14 (3.0): 我看了一个电影 (Tôi đã xem một bộ phim) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 14 (3.0) 我看了一个电影: từ vựng, bài tập',
    description: 'HSK 1 bài 14 giáo trình 3.0 我看了一个电影: kể việc đã làm với 了, dùng 都 và 有的…有的…. Có từ vựng, ngữ pháp và 10 câu bài tập có đáp án.',
    focusKeyword: 'HSK 1 bài 14', coverAlt: 'HSK 1 bài 14 giáo trình 3.0: 我看了一个电影, tôi đã xem một bộ phim', content: bai14,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 14:', '我看了一个电影'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '影' }
  },
  {
    slug: 'hsk-1-bai-15', cover: 'hsk-1-bai-15.jpg', category: HSK1, order: 15,
    title: 'HSK 1 bài 15 (3.0): 大兴机场见 (Hẹn gặp ở sân bay Đại Hưng) - từ vựng, ngữ pháp, bài tập',
    seoTitle: 'HSK 1 bài 15 (3.0) 大兴机场见: từ vựng, bài tập',
    description: 'HSK 1 bài 15 giáo trình 3.0 大兴机场见: hẹn đón ở sân bay, hỏi đi mất mấy tiếng, dùng 那 và 多…点儿. Có từ vựng, ngữ pháp và 10 câu bài tập.',
    focusKeyword: 'HSK 1 bài 15', coverAlt: 'HSK 1 bài 15 giáo trình 3.0: 大兴机场见, hẹn gặp ở sân bay Đại Hưng', content: bai15,
    art: { badge: 'HSK 1 · Giáo trình 3.0', title: ['Bài 15:', '大兴机场见'], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: '飞' }
  }
];

module.exports = { posts, categories: [], words };
