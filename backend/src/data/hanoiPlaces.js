/**
 * Tên quận, huyện cũ và phường, xã (cũ + mới từ 1/7/2025) ở Hà Nội.
 * Dùng để rút khu vực ra khỏi địa chỉ khách gõ (utils/openClass.js). Thiếu tên nào thì thêm vào đây.
 */
module.exports = `
Ba Đình, Hoàn Kiếm, Tây Hồ, Long Biên, Cầu Giấy, Đống Đa, Hai Bà Trưng, Hoàng Mai, Thanh Xuân, Nam Từ Liêm, Bắc Từ Liêm, Từ Liêm, Hà Đông,
Sóc Sơn, Đông Anh, Gia Lâm, Thanh Trì, Mê Linh, Sơn Tây, Ba Vì, Phúc Thọ, Đan Phượng, Hoài Đức, Quốc Oai, Thạch Thất, Chương Mỹ, Thanh Oai, Thường Tín, Phú Xuyên, Ứng Hoà, Mỹ Đức,
Cửa Nam, Ngọc Hà, Giảng Võ, Vĩnh Tuy, Bạch Mai, Kim Liên, Văn Miếu, Quốc Tử Giám, Láng, Ô Chợ Dừa, Hồng Hà, Lĩnh Nam, Vĩnh Hưng, Tương Mai, Định Công, Hoàng Liệt, Yên Sở, Khương Đình, Phương Liệt,
Nghĩa Đô, Yên Hoà, Phú Thượng, Tây Tựu, Phú Diễn, Xuân Đỉnh, Đông Ngạc, Thượng Cát, Xuân Phương, Tây Mỗ, Đại Mỗ, Bồ Đề, Việt Hưng, Phúc Lợi, Dương Nội, Yên Nghĩa, Phú Lương, Kiến Hưng, Thanh Liệt, Tùng Thiện,
Đại Thanh, Nam Phù, Ngọc Hồi, Thượng Phúc, Chuyên Mỹ, Phượng Dực, Bình Minh, Tam Hưng, Dân Hoà, Vân Đình, Hoà Xá, Hồng Sơn, Phúc Sơn, Hương Sơn, Phú Nghĩa, Xuân Mai, Trần Phú, Hoà Phú, Quảng Bị, Minh Châu, Quảng Oai, Vật Lại, Cổ Đô, Bất Bạt, Suối Hai, Yên Bài, Phúc Lộc, Hát Môn, Hạ Bằng, Tây Phương, Hoà Lạc, Yên Xuân, Hưng Đạo, Kiều Phú, Phú Cát, Dương Hoà, Sơn Đồng, An Khánh, Ô Diên, Liên Minh, Bát Tràng, Phù Đổng, Thư Lâm, Phúc Thịnh, Thiên Lộc, Vĩnh Thanh, Yên Lãng, Tiến Thắng, Quang Minh, Đa Phúc, Nội Bài, Trung Giã, Kim Anh,
Dịch Vọng, Dịch Vọng Hậu, Mai Dịch, Trung Hoà, Nghĩa Tân, Quan Hoa, Mỹ Đình, Cầu Diễn, Mễ Trì, Phú Đô, Trung Văn, Cổ Nhuế, Xuân Tảo, Phúc Diễn, Minh Khai, Đức Thắng, Liên Mạc, Thuỵ Phương,
Xuân La, Quảng An, Nhật Tân, Tứ Liên, Bưởi, Thuỵ Khuê, Yên Phụ, Cống Vị, Kim Mã, Liễu Giai, Ngọc Khánh, Thành Công, Đội Cấn, Vĩnh Phúc, Quán Thánh, Trúc Bạch, Phúc Xá, Điện Biên,
Láng Hạ, Láng Thượng, Trung Liệt, Khương Thượng, Phương Mai, Phương Liên, Trung Tự, Nam Đồng, Quang Trung, Thịnh Quang, Khâm Thiên, Ngã Tư Sở, Cát Linh, Hàng Bột, Thổ Quan, Trung Phụng,
Bách Khoa, Đồng Tâm, Trương Định, Thanh Lương, Thanh Nhàn, Quỳnh Mai, Quỳnh Lôi, Lê Đại Hành, Phố Huế, Đồng Nhân, Bạch Đằng, Nguyễn Du, Phạm Đình Hổ,
Đại Kim, Giáp Bát, Tân Mai, Thịnh Liệt, Mai Động, Hoàng Văn Thụ, Thanh Trì, Trần Phú, Nhân Chính, Khương Trung, Khương Mai, Hạ Đình, Kim Giang, Thượng Đình, Thanh Xuân Bắc, Thanh Xuân Nam, Thanh Xuân Trung,
Ngọc Lâm, Ngọc Thuỵ, Gia Thuỵ, Đức Giang, Thượng Thanh, Sài Đồng, Phúc Đồng, Thạch Bàn, Cự Khối, Long Biên, Giang Biên, Trâu Quỳ, Đa Tốn, Yên Viên,
Văn Quán, Mộ Lao, Vạn Phúc, La Khê, Phú La, Phú Lãm, Yết Kiêu, Phúc La, Hà Cầu, Văn Phú, Tân Triều, Tả Thanh Oai, Tứ Hiệp, Văn Điển, Hải Bối, Kim Chung, Vĩnh Ngọc, Uy Nỗ
`.split(',').map((s) => s.trim()).filter((s, i, all) => s && all.indexOf(s) === i);
