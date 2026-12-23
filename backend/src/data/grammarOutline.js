/**
 * Mục lục ngữ pháp HSK 1–6 theo đề cương HSK 3.0 (bản 11/2025, áp dụng từ 7/2026), chọn các điểm chính của
 * từng cấp và xếp theo thứ tự nên học. Dùng để tạo sẵn thư mục + tên bài (migrate.js, chạy 1 lần);
 * nội dung bài là file HTML admin tải lên sau.
 *
 * Mỗi dòng: tên bài | cấu trúc | cách dùng | câu ví dụ | nghĩa câu ví dụ. Dòng bắt đầu bằng # là tên nhóm.
 */
const OUTLINE = {
  1: `
# Câu cơ bản
Đại từ nhân xưng 我, 你, 他, 她 và 们|我 / 你 / 他 / 她 + 们|Gọi người nói, người nghe, người thứ ba; thêm 们 (men) để chỉ số nhiều|我们是学生。|Chúng tôi là học sinh.
Câu chữ 是 (shì): A là B|A + 是 + B|Giới thiệu ai là ai, cái gì là cái gì; phủ định dùng 不是|我是越南人。|Tôi là người Việt Nam.
Câu chữ 有 (yǒu): có, sở hữu|Chủ ngữ + 有 + danh từ|Nói ai có cái gì; phủ định dùng 没有, không dùng 不有|我有一个姐姐。|Tôi có một chị gái.
Câu vị ngữ tính từ với 很 (hěn)|Chủ ngữ + 很 + tính từ|Miêu tả tính chất, không thêm 是 trước tính từ|今天很冷。|Hôm nay lạnh.
Trợ từ 的 (de): của|A + 的 + B|Nối phần bổ sung với danh từ, thường dịch là "của"|这是我的书。|Đây là sách của tôi.
Đại từ chỉ thị 这 (zhè) và 那 (nà)|这 / 那 + lượng từ + danh từ|Chỉ người, vật ở gần (này) hoặc ở xa (kia)|那个人是我老师。|Người kia là giáo viên của tôi.
# Phủ định và câu hỏi
Phủ định với 不 (bù) và 没 (méi)|不 / 没 + động từ|不 phủ định thói quen, ý muốn, hiện tại; 没 phủ định việc đã xảy ra và 有|我不喝茶。|Tôi không uống trà.
Câu hỏi với 吗 (ma)|Câu kể + 吗？|Đặt câu hỏi có hoặc không bằng cách thêm 吗 vào cuối câu|你是学生吗？|Bạn là học sinh à?
Câu hỏi với 什么, 谁, 哪儿, 几, 多少|Đặt từ hỏi đúng chỗ của câu trả lời|Hỏi cái gì, ai, ở đâu, mấy, bao nhiêu mà không đổi trật tự câu|你叫什么名字？|Bạn tên là gì?
Câu hỏi chính phản 是不是, 好不好|Động từ / tính từ + 不 + động từ / tính từ|Hỏi có hay không bằng cách lặp lại dạng khẳng định và phủ định, không thêm 吗|你去不去？|Bạn có đi không?
Trợ từ 呢 (ne) và 吧 (ba)|Danh từ + 呢？ / Câu + 吧|呢 hỏi ngược lại "còn… thì sao"; 吧 rủ rê, đề nghị hoặc phỏng đoán|我很好，你呢？|Tôi khoẻ, còn bạn?
# Số đếm và thời gian
Số đếm và lượng từ 个, 本, 口|Số + lượng từ + danh từ|Giữa số và danh từ luôn phải có lượng từ|我买三本书。|Tôi mua ba quyển sách.
Cách nói ngày, tháng, thứ|Năm + tháng + ngày + thứ|Nói thời gian từ lớn đến nhỏ, ngược với tiếng Việt|今天十二月一号，星期二。|Hôm nay là thứ Ba, ngày 1 tháng 12.
Cách nói giờ với 点 (diǎn) và 分 (fēn)|Số + 点 + số + 分|Nói giờ, phút, giờ rưỡi|现在八点二十分。|Bây giờ là 8 giờ 20 phút.
Vị trí của từ chỉ thời gian trong câu|Chủ ngữ + thời gian + động từ|Từ chỉ thời gian đứng trước động từ, không đứng cuối câu như tiếng Việt|我明天去北京。|Ngày mai tôi đi Bắc Kinh.
Cách nói giá tiền với 块 (kuài)|Số + 块 (钱)|Hỏi và trả lời giá khi mua hàng|苹果五块钱一斤。|Táo năm tệ một cân.
# Nơi chốn và hành động
Giới từ 在 (zài): ở đâu, làm gì ở đâu|Chủ ngữ + 在 + nơi chốn + động từ|Cụm chỉ nơi chốn đứng trước động từ|他在医院工作。|Anh ấy làm việc ở bệnh viện.
Phương vị từ 上, 下, 里, 前, 后|Danh từ + 上 / 下 / 里 / 前 / 后|Chỉ vị trí trên, dưới, trong, trước, sau; đặt sau danh từ|书在桌子上。|Sách ở trên bàn.
想 (xiǎng) và 要 (yào): muốn|Chủ ngữ + 想 / 要 + động từ|想 là mong muốn, 要 là ý định chắc chắn hơn|我想学汉语。|Tôi muốn học tiếng Trung.
会, 能, 可以: biết, có thể, được phép|Chủ ngữ + 会 / 能 / 可以 + động từ|会 là biết do học, 能 là có khả năng, 可以 là được phép|我会说汉语。|Tôi biết nói tiếng Trung.
Đang làm gì với 在 (zài), 正在 (zhèngzài)|在 / 正在 + động từ (+ 呢)|Diễn tả hành động đang diễn ra|妈妈正在做饭呢。|Mẹ đang nấu cơm.
Cách dùng 了 (le): đã, rồi|Động từ + 了 / Câu + 了|Diễn tả hành động đã hoàn thành hoặc tình hình đã thay đổi|我买了一件衣服。|Tôi đã mua một bộ quần áo.
Phó từ 都, 也, 还|Chủ ngữ + 都 / 也 / 还 + động từ|都 là đều, 也 là cũng, 还 là còn; luôn đứng trước động từ|我们都喜欢中国菜。|Chúng tôi đều thích món Trung Quốc.
Câu liên động: đi đâu để làm gì|Chủ ngữ + 去 / 来 + nơi chốn + động từ|Hai động từ nối tiếp, động từ sau là mục đích của động từ trước|我去商店买水果。|Tôi đi cửa hàng mua hoa quả.
`,
  2: `
# Trợ từ và trạng thái
Cách dùng 过 (guo): đã từng|Động từ + 过|Nói về trải nghiệm đã từng có; phủ định dùng 没…过|我去过上海。|Tôi đã từng đi Thượng Hải.
Cách dùng 着 (zhe): đang ở trạng thái|Động từ + 着|Diễn tả trạng thái hoặc động tác đang kéo dài|门开着。|Cửa đang mở.
要…了, 快…了, 就要…了: sắp|要 / 快 / 就要 + động từ + 了|Nói việc sắp xảy ra|火车快到了。|Tàu hoả sắp đến rồi.
已经…了 (yǐjīng … le): đã… rồi|已经 + động từ / tính từ + 了|Nhấn mạnh việc đã xảy ra|他已经回家了。|Anh ấy đã về nhà rồi.
Động từ lặp lại 看看, 休息休息|A(一)A / ABAB|Diễn tả hành động nhanh, làm thử, giọng nhẹ nhàng|你看看这本书。|Bạn xem thử quyển sách này.
Tính từ lặp lại 高高的, 漂漂亮亮|AA的 / AABB|Nhấn mạnh mức độ, làm câu miêu tả sinh động|她的眼睛大大的。|Mắt cô ấy to tròn.
# Bổ ngữ
Bổ ngữ kết quả 完, 好, 错, 懂|Động từ + 完 / 好 / 错 / 懂|Nói kết quả của hành động; phủ định dùng 没|我听懂了。|Tôi nghe hiểu rồi.
Bổ ngữ trạng thái với 得 (de)|Động từ + 得 + tính từ|Đánh giá hành động diễn ra thế nào|他说得很好。|Anh ấy nói rất tốt.
Bổ ngữ xu hướng 来 (lái) và 去 (qù)|Động từ + 来 / 去|来 hướng về phía người nói, 去 hướng ra xa|你快上来吧。|Bạn mau lên đây đi.
Bổ ngữ thời lượng: làm bao lâu|Động từ + 了 + khoảng thời gian|Nói hành động kéo dài bao lâu|我学了两年汉语。|Tôi đã học tiếng Trung hai năm.
Động lượng từ 次 (cì): mấy lần|Động từ + số + 次|Đếm số lần thực hiện hành động|这个电影我看过三次。|Bộ phim này tôi đã xem ba lần.
# So sánh
Câu so sánh với 比 (bǐ)|A + 比 + B + tính từ (+ mức chênh lệch)|So sánh hơn; không thêm 很 trước tính từ|我比他大两岁。|Tôi hơn anh ấy hai tuổi.
So sánh kém với 没有 (méiyǒu)|A + 没有 + B (+ 这么 / 那么) + tính từ|Nói A không bằng B|今天没有昨天那么热。|Hôm nay không nóng bằng hôm qua.
Phó từ 最 (zuì): nhất|最 + tính từ / động từ tâm lý|Diễn tả mức cao nhất|我最喜欢夏天。|Tôi thích mùa hè nhất.
# Giới từ và câu đặc biệt
Giới từ 从 (cóng) và 往 (wǎng)|从 + điểm bắt đầu / 往 + hướng|从 là từ đâu, 往 là về hướng nào; đứng trước động từ|从这儿往前走。|Từ đây đi thẳng về phía trước.
Giới từ 给 (gěi) và 跟 (gēn)|给 / 跟 + người + động từ|给 là cho, 跟 là cùng, với|我给妈妈打电话。|Tôi gọi điện cho mẹ.
Câu 是…的 (shì … de)|是 + thời gian / nơi chốn / cách thức + động từ + 的|Nhấn mạnh thời gian, địa điểm, cách thức của việc đã xảy ra|我是坐飞机来的。|Tôi đến bằng máy bay.
Câu kiêm ngữ với 请 (qǐng) và 让 (ràng)|A + 请 / 让 + B + động từ|Mời, bảo, để ai làm gì|老师让我们读课文。|Giáo viên bảo chúng tôi đọc bài khoá.
Câu mệnh lệnh với 别 (bié): đừng|别 + động từ (+ 了)|Khuyên ngăn, bảo ai đừng làm gì|别说话了。|Đừng nói chuyện nữa.
Câu hỏi lựa chọn với 还是 (háishi)|A + 还是 + B？|Hỏi chọn một trong hai; trong câu kể thì dùng 或者|你喝茶还是喝咖啡？|Bạn uống trà hay cà phê?
# Câu phức
因为…所以… (yīnwèi … suǒyǐ …): vì… nên…|因为 + nguyên nhân，所以 + kết quả|Nói nguyên nhân và kết quả|因为下雨，所以我没去。|Vì trời mưa nên tôi không đi.
虽然…但是… (suīrán … dànshì …): tuy… nhưng…|虽然 + A，但是 + B|Nối hai ý trái ngược nhau|虽然很累，但是很高兴。|Tuy rất mệt nhưng rất vui.
一…就… (yī … jiù …): vừa… là…|一 + động từ 1，就 + động từ 2|Hai việc xảy ra liền nhau|我一下课就回家。|Tôi vừa tan học là về nhà ngay.
Cách nói số ước lượng với 几 (jǐ) và 多 (duō)|几 + lượng từ / số + 多|Nói số lượng không chính xác: mấy, hơn|他二十多岁。|Anh ấy hơn hai mươi tuổi.
`,
  3: `
# Câu chữ 把 và câu bị động
Câu chữ 把 (bǎ): đặt vật vào đâu|Chủ ngữ + 把 + tân ngữ + động từ + 在 / 到 + nơi chốn|Nói xử lý một vật và làm nó đổi vị trí|我把书放在桌子上了。|Tôi đã đặt sách lên bàn.
Câu chữ 把 (bǎ) với kết quả|Chủ ngữ + 把 + tân ngữ + động từ + bổ ngữ|Nhấn mạnh kết quả xử lý; động từ không đứng một mình|我把作业做完了。|Tôi đã làm xong bài tập.
Câu bị động với 被 (bèi)|Chủ ngữ + 被 (+ người làm) + động từ + thành phần khác|Nói ai, cái gì bị hoặc được làm gì|我的手机被他拿走了。|Điện thoại của tôi bị anh ấy cầm đi rồi.
# Bổ ngữ
Bổ ngữ khả năng 听得懂, 听不懂|Động từ + 得 / 不 + bổ ngữ|Nói làm được hay không làm được|我听不懂他说的话。|Tôi nghe không hiểu lời anh ấy nói.
Bổ ngữ kết quả 到, 住, 走, 上|Động từ + 到 / 住 / 走 / 上|Nói hành động đạt được, giữ lại, rời đi, khép lại|我找到钥匙了。|Tôi tìm thấy chìa khoá rồi.
Nghĩa mở rộng của 起来 và 下去|Động từ / tính từ + 起来 / 下去|起来 là bắt đầu, 下去 là tiếp tục|大家笑起来了。|Mọi người bật cười.
Bổ ngữ mức độ 极了 (jí le) và 得很 (de hěn)|Tính từ + 极了 / 得很|Nhấn mạnh mức độ rất cao|这个菜好吃极了。|Món này ngon tuyệt.
Khoảng thời gian từ khi việc xảy ra|Động từ (+ tân ngữ) + khoảng thời gian + 了|Nói việc đã xong được bao lâu|我来中国三年了。|Tôi đến Trung Quốc được ba năm rồi.
Câu lặp động từ: 说汉语说得很好|Động từ + tân ngữ + động từ + 得 + bổ ngữ|Khi có cả tân ngữ và bổ ngữ thì lặp lại động từ|他写字写得很漂亮。|Anh ấy viết chữ rất đẹp.
# So sánh và mức độ
So sánh với 更 (gèng) và 还 (hái)|A + 比 + B + 更 / 还 + tính từ|Nói A còn hơn cả B|他比我更高。|Anh ấy còn cao hơn tôi.
跟…一样 (gēn … yíyàng): giống như|A + 跟 + B + 一样 (+ tính từ)|So sánh bằng|我跟他一样高。|Tôi cao bằng anh ấy.
越来越 và 越…越…: ngày càng, càng… càng…|越来越 + tính từ / 越 A 越 B|Diễn tả mức độ tăng dần|天气越来越冷了。|Thời tiết ngày càng lạnh.
# Phó từ dễ nhầm
Phân biệt 才 (cái) và 就 (jiù)|Thời gian + 才 / 就 + động từ|才 là muộn, chậm; 就 là sớm, nhanh|他九点才来。|Chín giờ anh ấy mới đến.
Phân biệt 又 (yòu) và 再 (zài)|又 + việc đã lặp lại / 再 + việc sẽ lặp lại|又 dùng cho việc đã xảy ra, 再 dùng cho việc chưa xảy ra|他昨天又迟到了。|Hôm qua anh ấy lại đến muộn.
Phân biệt 刚 (gāng) và 刚才 (gāngcái)|刚 + động từ / 刚才 + câu|刚 là vừa mới (phó từ), 刚才 là lúc nãy (danh từ chỉ thời gian)|我刚到家。|Tôi vừa về đến nhà.
应该, 需要, 愿意: nên, cần, sẵn lòng|应该 / 需要 / 愿意 + động từ|Nói lời khuyên, nhu cầu, sự tự nguyện|你应该多休息。|Bạn nên nghỉ ngơi nhiều hơn.
# Mẫu câu cố định
除了…以外 (chúle … yǐwài): ngoài… ra|除了 A 以外，都 / 还 + B|Đi với 都 là loại trừ, đi với 还, 也 là bổ sung|除了他以外，我们都去。|Ngoài anh ấy ra, chúng tôi đều đi.
对…来说 (duì … lái shuō): đối với… mà nói|对 + người + 来说，…|Nêu ý kiến từ góc nhìn của ai đó|对我来说，汉语不太难。|Đối với tôi, tiếng Trung không khó lắm.
一点儿也不 (yìdiǎnr yě bù): chẳng… chút nào|一点儿 + 也 / 都 + 不 / 没 + …|Phủ định hoàn toàn|我一点儿也不累。|Tôi chẳng mệt chút nào.
Từ hỏi dùng để nói "ai cũng", "gì cũng"|谁 / 什么 / 哪儿 + 都 / 也 + …|Từ hỏi không dùng để hỏi mà chỉ tất cả|他什么都知道。|Cái gì anh ấy cũng biết.
# Câu phức
如果…就… (rúguǒ … jiù …): nếu… thì…|如果 + điều kiện，就 + kết quả|Nêu giả thiết|如果下雨，我就不去。|Nếu trời mưa thì tôi không đi.
只有…才… và 只要…就…|只有 A，才 B / 只要 A，就 B|只有 là điều kiện duy nhất, 只要 là chỉ cần đủ điều kiện|只要努力，就能学好。|Chỉ cần cố gắng là học tốt được.
不但…而且… (búdàn … érqiě …): không những… mà còn…|不但 A，而且 B|Bổ sung ý mạnh hơn|他不但聪明，而且努力。|Anh ấy không những thông minh mà còn chăm chỉ.
一边…一边… và 又…又…|一边 + động từ / 又 + tính từ|一边 là hai việc cùng lúc, 又…又… là hai tính chất cùng có|他一边吃饭一边看电视。|Anh ấy vừa ăn cơm vừa xem tivi.
先…然后… (xiān … ránhòu …): trước tiên… sau đó…|先 + việc 1，然后 + việc 2|Kể các việc theo thứ tự|我先洗澡，然后吃饭。|Tôi tắm trước, sau đó ăn cơm.
为了 (wèile): để, vì mục đích|为了 + mục đích，…|Nêu mục đích ở đầu câu|为了学汉语，他去了中国。|Để học tiếng Trung, anh ấy đã sang Trung Quốc.
`,
  4: `
# Phó từ và ngữ khí
Phân biệt 从来 (cónglái) và 本来 (běnlái)|从来 + 不 / 没… / 本来 + …|从来 là từ trước đến nay, 本来 là vốn dĩ, ban đầu|我从来没去过北京。|Tôi chưa từng đi Bắc Kinh bao giờ.
竟然 (jìngrán): không ngờ, vậy mà|竟然 + động từ / tính từ|Diễn tả sự bất ngờ|他竟然忘了我的生日。|Anh ấy vậy mà quên sinh nhật tôi.
到底 (dàodǐ) và 究竟 (jiūjìng): rốt cuộc|到底 / 究竟 + câu hỏi|Truy hỏi đến cùng, không dùng với 吗|你到底想去哪儿？|Rốt cuộc bạn muốn đi đâu?
差点儿 (chàdiǎnr): suýt nữa|差点儿 (+ 没) + động từ|Nói việc suýt xảy ra|我差点儿迟到。|Tôi suýt đến muộn.
Phân biệt 往往 (wǎngwǎng) và 常常|往往 + quy luật thường thấy|往往 nói quy luật đã có, không dùng cho tương lai|周末这里往往人很多。|Cuối tuần ở đây thường rất đông người.
# Giới từ
由 (yóu) và 由于 (yóuyú)|由 + người phụ trách / 由于 + nguyên nhân|由 chỉ người đảm nhận, 由于 nêu nguyên nhân|这件事由我负责。|Việc này do tôi phụ trách.
对于 (duìyú): đối với|对于 + đối tượng，…|Nêu đối tượng được nói đến|对于这个问题，我没有意见。|Đối với vấn đề này, tôi không có ý kiến.
按照 (ànzhào): theo, dựa theo|按照 + quy định / kế hoạch + động từ|Làm theo một tiêu chuẩn|请按照要求填写。|Vui lòng điền theo yêu cầu.
随着 (suízhe): cùng với, theo đà|随着 + sự thay đổi，…|Một việc thay đổi kéo theo việc khác|随着经济的发展，生活越来越好。|Cùng với sự phát triển kinh tế, cuộc sống ngày càng tốt.
# Câu đặc biệt và bổ ngữ
Bổ ngữ khả năng 得了 (de liǎo), 不了 (bu liǎo)|Động từ + 得 / 不 + 了|Nói có thể hay không thể làm, làm hết|这么多菜我吃不了。|Nhiều món thế này tôi ăn không hết.
Câu phản vấn với 难道 (nándào)|难道 + … + 吗？|Hỏi để khẳng định ý ngược lại|难道你不知道吗？|Lẽ nào bạn không biết?
Câu bị động với 叫 (jiào) và 让 (ràng)|Chủ ngữ + 叫 / 让 + người làm + động từ + thành phần khác|Dùng trong khẩu ngữ, bắt buộc nêu người làm|杯子让弟弟打破了。|Cái cốc bị em trai làm vỡ rồi.
So sánh với 不如 (bùrú): không bằng|A + 不如 + B (+ tính từ)|Nói A kém hơn B|我的汉语不如他好。|Tiếng Trung của tôi không tốt bằng anh ấy.
Phủ định hai lần: 不能不, 没有…不…|不能不 / 没有 + danh từ + 不…|Hai lần phủ định thành khẳng định mạnh|我不能不去。|Tôi không thể không đi.
Phân số, phần trăm và số lần|B 分之 A / 百分之 A / A 倍|Đọc phân số, phần trăm, số lần gấp|百分之八十的学生通过了考试。|80% học sinh đã thi đỗ.
# Mẫu câu cố định
来得及 (láidejí) và 来不及 (láibují)|来得及 / 来不及 (+ động từ)|Còn kịp hay không kịp thời gian|现在去还来得及。|Bây giờ đi vẫn còn kịp.
在…方面 (zài … fāngmiàn): về mặt|在 + lĩnh vực + 方面|Giới hạn phạm vi đang nói|他在语言方面很有能力。|Anh ấy rất có năng lực về mặt ngôn ngữ.
拿…来说 (ná … lái shuō): lấy… làm ví dụ|拿 + ví dụ + 来说，…|Đưa ví dụ để minh hoạ|拿我来说，每天都要喝咖啡。|Lấy tôi làm ví dụ, ngày nào cũng phải uống cà phê.
# Câu phức
不是…而是… và 不是…就是…|不是 A，而是 B / 不是 A，就是 B|而是 là "không phải A mà là B", 就是 là "không A thì B"|他不是老师，而是医生。|Anh ấy không phải giáo viên mà là bác sĩ.
既…又… (jì … yòu …): vừa… vừa…|既 A，又 / 也 B|Hai tính chất cùng tồn tại|这家饭店既便宜又好吃。|Quán này vừa rẻ vừa ngon.
连…都… (lián … dōu …): ngay cả… cũng…|连 + A + 都 / 也 + …|Nhấn mạnh trường hợp đặc biệt|连孩子都知道。|Ngay cả trẻ con cũng biết.
尽管…但是… (jǐnguǎn … dànshì …): mặc dù… nhưng…|尽管 A，但是 / 可是 B|Nhượng bộ, trang trọng hơn 虽然|尽管很忙，但是他每天运动。|Mặc dù rất bận nhưng ngày nào anh ấy cũng tập thể thao.
无论…都… (wúlùn … dōu …): bất kể… đều…|无论 / 不管 + từ hỏi hoặc lựa chọn，都 / 也 …|Kết quả không đổi trong mọi điều kiện|无论多忙，他都运动。|Dù bận thế nào anh ấy cũng tập thể thao.
即使…也… (jíshǐ … yě …): cho dù… cũng…|即使 + giả thiết，也 …|Nhượng bộ với điều giả định|即使下雨，我也去。|Cho dù trời mưa tôi cũng đi.
既然…就… (jìrán … jiù …): đã… thì…|既然 + sự thật，就 …|Từ sự thật đã rõ rút ra kết luận|既然来了，就多玩儿几天吧。|Đã đến rồi thì chơi thêm mấy ngày đi.
否则 (fǒuzé): nếu không thì|…，否则 …|Nêu hậu quả nếu không làm vế trước|快走吧，否则会迟到。|Đi nhanh lên, nếu không sẽ muộn.
`,
  5: `
# Phó từ
居然 (jūrán): không ngờ lại|居然 + động từ / tính từ|Diễn tả điều ngoài dự đoán|他居然一个人完成了。|Không ngờ anh ấy hoàn thành một mình.
果然 (guǒrán): quả nhiên|果然 + kết quả đúng dự đoán|Kết quả đúng như đã nghĩ|天气预报说会下雨，果然下了。|Dự báo nói sẽ mưa, quả nhiên mưa thật.
毕竟 (bìjìng): dù sao, suy cho cùng|毕竟 + lý do cốt lõi|Nhấn mạnh nguyên nhân cơ bản|他毕竟还是个孩子。|Dù sao nó vẫn là một đứa trẻ.
Phân biệt 曾经 (céngjīng) và 已经 (yǐjīng)|曾经 + động từ + 过 / 已经 + động từ + 了|曾经 là việc từng có và đã kết thúc, 已经 là việc đã xong và còn liên quan hiện tại|我曾经在这儿住过。|Tôi từng sống ở đây.
Phân biệt 反而 (fǎn'ér) và 却 (què)|…，反而 + kết quả ngược|反而 là kết quả ngược hẳn mong đợi, 却 chỉ nêu ý trái ngược|吃了药，反而更疼了。|Uống thuốc xong lại càng đau hơn.
白 (bái): mất công, uổng công|白 + động từ (+ 了)|Làm mà không có kết quả|我白跑了一趟。|Tôi đi một chuyến uổng công.
# Giới từ và cụm cố định
自从 (zìcóng) và 以来 (yǐlái): kể từ|自从 / 自 + mốc thời gian (+ 以来)，…|Nói từ một mốc trong quá khứ đến nay|自从来到北京，他一直很忙。|Từ khi đến Bắc Kinh, anh ấy luôn bận.
凭 (píng) và 据 (jù): dựa vào, theo|凭 + khả năng, giấy tờ / 据 + nguồn tin|凭 là dựa vào điều mình có, 据 là theo nguồn tin|凭票入场。|Dựa vào vé để vào cửa.
从…来看 (cóng … lái kàn): xét từ|从 + góc độ + 来看，…|Nêu căn cứ của nhận định|从结果来看，他是对的。|Xét từ kết quả thì anh ấy đúng.
由…组成 (yóu … zǔchéng): do… tạo thành|A + 由 + B + 组成|Nói các thành phần cấu tạo|这个队由五个人组成。|Đội này gồm năm người.
X来X去 (lái … qù): … đi … lại|Động từ + 来 + động từ + 去|Hành động lặp lại nhiều lần|他走来走去，很着急。|Anh ấy đi đi lại lại, rất sốt ruột.
不X白不X: không… thì phí|不 + động từ + 白不 + động từ|Có lợi thì nên làm, không làm thì thiệt|免费的，不吃白不吃。|Miễn phí mà, không ăn thì phí.
# Bổ ngữ và câu đặc biệt
Bổ ngữ mức độ 得不得了 (de bùdéliǎo)|Tính từ + 得不得了|Nhấn mạnh mức độ cực cao|他高兴得不得了。|Anh ấy vui vô cùng.
Bổ ngữ trạng thái là cụm động từ|Động từ / tính từ + 得 + cụm từ|Miêu tả đến mức nào|他累得站不起来。|Anh ấy mệt đến mức không đứng dậy nổi.
Câu bị động 被…给… (bèi … gěi …)|Chủ ngữ + 被 / 叫 / 让 + người làm + 给 + động từ + thành phần khác|Thêm 给 trước động từ trong khẩu ngữ để nhấn mạnh|蛋糕被弟弟给吃了。|Bánh kem bị em trai ăn mất rồi.
# Câu phức
一旦…就… (yídàn … jiù …): một khi… thì…|一旦 + điều kiện，就 …|Nói kết quả chắc chắn xảy ra khi có điều kiện|一旦决定，就不要后悔。|Một khi đã quyết định thì đừng hối hận.
假如 (jiǎrú) và 万一 (wànyī): giả sử, lỡ như|假如 / 万一 + giả thiết，（就）…|万一 dùng cho việc ít khả năng và thường không mong muốn|万一迷路了，就给我打电话。|Lỡ như lạc đường thì gọi điện cho tôi.
哪怕…也… (nǎpà … yě …): dù cho… cũng…|哪怕 + tình huống cực đoan，也 …|Nhượng bộ, giọng mạnh|哪怕再难，我也要试试。|Dù khó đến mấy tôi cũng muốn thử.
不但不…反而… (búdàn bù … fǎn'ér …)|不但不 / 没 A，反而 B|Không những không… mà ngược lại còn…|他不但不生气，反而笑了。|Anh ấy không những không giận mà còn cười.
因而 (yīn'ér) và 可见 (kějiàn): vì thế, có thể thấy|…，因而 / 可见 …|因而 nêu kết quả, 可见 nêu kết luận rút ra|他每天练习，可见很努力。|Ngày nào anh ấy cũng luyện tập, có thể thấy rất chăm.
要不然 (yàobùrán): nếu không thì|…，要不然 …|Giống 否则 nhưng dùng trong khẩu ngữ|早点儿睡，要不然明天起不来。|Ngủ sớm đi, nếu không mai không dậy nổi.
为的是 (wèi de shì): là để|…，为的是 + mục đích|Nêu mục đích ở vế sau|他努力工作，为的是让家人过得更好。|Anh ấy chăm chỉ làm việc là để gia đình sống tốt hơn.
`,
  6: `
# Phó từ
未必 (wèibì): chưa chắc|未必 + động từ / tính từ|Phủ định nhẹ nhàng|贵的东西未必好。|Đồ đắt chưa chắc đã tốt.
明明 (míngmíng): rõ ràng là|明明 + sự thật，却 / 可是 …|Nhấn mạnh sự thật trái với điều đang xảy ra|他明明知道，却说不知道。|Anh ấy rõ ràng biết mà lại nói không biết.
干脆 (gāncuì): dứt khoát, thôi thì|干脆 + động từ|Chọn cách làm nhanh gọn|太晚了，干脆别去了。|Muộn quá rồi, thôi đừng đi nữa.
总算 (zǒngsuàn) và 倒是 (dàoshì)|总算 + kết quả mong đợi / 倒是 + ý ngược|总算 là cuối cùng cũng, 倒是 là kể ra thì|作业总算写完了。|Cuối cùng cũng viết xong bài tập.
不禁 (bùjīn): không kìm được|不禁 + động từ|Hành động, cảm xúc tự bật ra|听到这个消息，她不禁哭了。|Nghe tin này, cô ấy không kìm được mà khóc.
一向 (yíxiàng) và 依旧 (yījiù)|一向 / 依旧 + động từ, tính từ|一向 là xưa nay vẫn, 依旧 là vẫn như cũ|他一向很准时。|Anh ấy xưa nay luôn đúng giờ.
# Giới từ, trợ từ và hậu tố
Giới từ 于 (yú) trong văn viết|Động từ / tính từ + 于 + …|Chỉ thời gian, nơi chốn, so sánh trong văn viết|他出生于1990年。|Anh ấy sinh năm 1990.
至于 (zhìyú): còn về, còn như|至于 + chủ đề mới，…|Chuyển sang nói một chủ đề liên quan|至于价格，我们以后再谈。|Còn về giá cả, sau này chúng ta bàn tiếp.
Trợ từ 所 (suǒ) trước động từ|(为 +) … + 所 + động từ (+ 的)|Dùng trong văn viết, biến cụm động từ thành định ngữ|这正是我所担心的。|Đây chính là điều tôi lo lắng.
Hậu tố 化, 性, 式, 型|Danh từ / tính từ + 化 / 性 / 式 / 型|Tạo từ mới: hoá, tính, kiểu, loại|城市现代化很快。|Thành phố hiện đại hoá rất nhanh.
# Mẫu câu cố định
好不容易 (hǎo bù róngyì): khó khăn lắm mới|好（不）容易 + 才 + động từ|好容易 và 好不容易 đều nghĩa là rất vất vả mới được|我好不容易才买到票。|Khó khăn lắm tôi mới mua được vé.
到…为止 (dào … wéizhǐ): cho đến|到 + mốc + 为止|Nêu điểm kết thúc|到目前为止，一切顺利。|Cho đến nay mọi việc đều thuận lợi.
X归X，Y归Y (guī): … là …, … là …|X 归 X，Y 归 Y|Tách bạch hai việc khác nhau|朋友归朋友，工作归工作。|Bạn bè là bạn bè, công việc là công việc.
Câu chữ 把 nói cảm xúc: 把我累坏了|把 + người + động từ / tính từ + 坏了 / 得…|Chủ ngữ là sự việc gây ra trạng thái cho người|这件事把他急得睡不着觉。|Việc này làm anh ấy lo đến mất ngủ.
# Câu phức
要么…要么… (yàome … yàome …): hoặc… hoặc…|要么 A，要么 B|Chỉ chọn một trong hai|要么今天去，要么明天去。|Hoặc hôm nay đi, hoặc ngày mai đi.
凡是…都… (fánshì … dōu …): phàm là… đều…|凡是 + phạm vi，都 …|Không có ngoại lệ trong phạm vi nêu ra|凡是他写的书，我都看过。|Phàm là sách anh ấy viết, tôi đều đã đọc.
除非…才… và 除非…否则…|除非 A，才 B / 除非 A，否则 B|Nêu điều kiện duy nhất: trừ khi|除非你去，否则我不去。|Trừ khi bạn đi, nếu không tôi không đi.
就算…也… (jiùsuàn … yě …): cho dù… cũng…|就算 + giả thiết，也 …|Giống 即使 nhưng dùng trong khẩu ngữ|就算失败，也没关系。|Cho dù thất bại cũng không sao.
以便 (yǐbiàn): để tiện|…，以便 + mục đích|Nêu mục đích ở vế sau, dùng trong văn viết|请留下电话，以便联系。|Vui lòng để lại số điện thoại để tiện liên hệ.
`
};

const parse = (level, text) => {
  let group = '';
  const points = [];
  text.trim().split('\n').forEach((line) => {
    if (line.startsWith('# ')) { group = line.slice(2); return; }
    const [title, formula, use, example, meaning] = line.split('|');
    points.push({ title, group, formula, use, example, meaning });
  });
  points.push({ title: `Ôn tập và kiểm tra ngữ pháp HSK ${level}`, group: 'Ôn tập', formula: '', use: `Ôn lại toàn bộ điểm ngữ pháp HSK ${level} và làm bài kiểm tra cuối cấp`, example: '', meaning: '' });
  return points;
};

/** [{ level: 1, points: [{ title, group, formula, use, example, meaning }] }, ...] */
module.exports = Object.entries(OUTLINE).map(([level, text]) => ({ level: Number(level), points: parse(level, text) }));
