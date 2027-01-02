// 20 nhân vật nổi tiếng hư cấu ghé Đà Lạt theo 8-dalat-master-plan.md & 2-specs.md.
// 100% hư cấu, không emoji, không logo thương hiệu, không đổi quà thật.
// Đồng bộ lịch xuất hiện theo gameTime(), tái sử dụng Person & attachColdWear.
import * as THREE from 'three';
import { Person, randomLook } from './person.js';
import { attachColdWear } from './coldwear.js';

const vnd = n => Math.round(n).toLocaleString('vi-VN') + '\u00a0đ';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const RARITY_TIERS = {
  thuong: { id: 'thuong', label: 'Thường gặp', color: '#3b8c66', bg: '#e6f5ed', ring: '#5cd69a', win: 30000, tryReward: 10000 },
  thinh: { id: 'thinh', label: 'Thỉnh thoảng', color: '#2b6ea8', bg: '#e6f0fa', ring: '#5aa9f0', win: 60000, tryReward: 20000 },
  hiem: { id: 'hiem', label: 'Hiếm', color: '#7c4ab8', bg: '#f1eafc', ring: '#b07ff0', win: 120000, tryReward: 40000 },
  rat: { id: 'rat', label: 'Rất hiếm', color: '#c46a1b', bg: '#fdf1e3', ring: '#f5a642', win: 250000, tryReward: 80000 },
  huyen: { id: 'huyen', label: 'Huyền thoại', color: '#b52b3b', bg: '#fce8eb', ring: '#ffcb47', win: 500000, tryReward: 150000 },
};

export const DALAT_STARS = [
  // ---------- Nhóm 1: Thường gặp (5) ----------
  {
    id: 'be-dau-rung', num: 1, name: 'Bé Dâu Rừng', role: 'Reviewer ăn vặt chợ đêm',
    rarity: 'thuong', place: 'Chợ Đà Lạt', x: -919, z: -134, a: 0.4, h0: 18, h1: 22,
    rumor: 'Người đi chợ đêm kháo nhau có cô bạn cầm sổ tay hay đứng gần khu bánh tráng nướng Chợ Đà Lạt lúc tối.',
    quote: 'Trời se lạnh mà cắn miếng bánh tráng nướng giòn rụm thì hết sẩy!',
    gift: 'Cài tóc quả dâu', gameType: 'quiz', gameName: 'Đoán đúng topping bánh tráng nướng',
    quiz: [
      { q: 'Topping nào tạo vị béo thơm kinh điển nhất trên bánh tráng nướng Đà Lạt?', opts: ['Trứng cút, hành lá, tép khô & bơ', 'Sữa đặc & dừa nạo', 'Đậu xanh nghiền'], ans: 0 },
      { q: 'Bánh tráng nướng Đà Lạt thường nướng trên bếp gì để giòn đều?', opts: ['Lò vi sóng', 'Bếp than hồng xoay tay', 'Chảo chống dính'], ans: 1 },
    ],
  },
  {
    id: 'anh-ba-guitar', num: 2, name: 'Anh Ba Guitar', role: 'Nhạc sĩ acoustic đường phố',
    rarity: 'thuong', place: 'Quảng trường Lâm Viên', x: -65, z: 361, a: -2.6, h0: 17, h1: 21,
    rumor: 'Chiều muộn ở Quảng trường Lâm Viên thường nghe tiếng đàn thùng ấm áp vọng từ góc sân khấu gỗ.',
    quote: 'Giữa sương Đà Lạt, chỉ cần ba hợp âm mộc là ai cũng thành người quen.',
    gift: 'Đàn ukulele mini đeo lưng', gameType: 'rhythm', gameName: 'Vỗ tay giữ nhịp 3 đoạn nhạc',
    rhythmBeats: 3, rhythmSpeed: 1.15,
  },
  {
    id: 'suong-mai-lens', num: 3, name: 'Sương Mai Lens', role: 'Nhiếp ảnh gia ảnh phim',
    rarity: 'thuong', place: 'Thủy Tạ / Bờ hồ Xuân Hương', x: -371, z: 234, a: 1.4, h0: 5, h1: 8,
    rumor: 'Sáng sớm mặt hồ còn bảng lảng sương, có người mang máy phim cổ đứng canh nắng ở mỏm Thủy Tạ.',
    quote: 'Sương mặt hồ chỉ đẹp nhất trong mười lăm phút đầu khi nắng vừa chạm nước.',
    gift: 'Máy ảnh film cổ đeo cổ', gameType: 'quiz', gameName: 'Chọn góc lấy nét mặt hồ đúng sương',
    quiz: [
      { q: 'Khung giờ nào mặt Hồ Xuân Hương có làn sương mỏng đẹp nhất để chụp phim?', opts: ['12:00 trưa gắt', '05:30 đến 07:00 sáng', '15:00 chiều'], ans: 1 },
      { q: 'Muốn ảnh ngược sáng ven hồ có chiều sâu, nên lấy nét vào đâu?', opts: ['Hàng thông và bóng nước Thủy Tạ', 'Mặt đường nhựa phía sau', 'Chụp sát đất'], ans: 0 },
    ],
  },
  {
    id: 'ut-ca-phe-phin', num: 4, name: 'Út Cà Phê Phin', role: 'Chủ tiệm rang xay vui tính',
    rarity: 'thuong', place: 'Khu Hòa Bình', x: -781, z: -25, a: 0.8, h0: 7, h1: 11,
    rumor: 'Sáng ở Khu Hòa Bình thoang thoảng mùi cà phê mới rang, nghe đâu Út hay pha mời khách dạo phố.',
    quote: 'Cà phê phố núi phải đợi từng giọt rơi chậm như nhịp sống Đà Lạt vậy đó.',
    gift: 'Ly giữ nhiệt gốm nâu', gameType: 'quiz', gameName: 'Canh đúng độ nhiệt pha phin',
    quiz: [
      { q: 'Nhiệt độ nước lý tưởng để pha cà phê phin không bị cháy đắng là khoảng bao nhiêu?', opts: ['92 đến 96 độ C', '60 độ C', 'Đun sôi sùng sục 100 độ C trực tiếp'], ans: 0 },
      { q: 'Bước ủ bột cà phê trước khi rót đầy phin gọi là gì?', opts: ['Đánh bọt', 'Nở bột (blooming) 20–30 giây', 'Lắc đá'], ans: 1 },
    ],
  },
  {
    id: 'cau-bay-xe-ngua', num: 5, name: 'Cậu Bảy Xe Ngựa', role: 'Người kể chuyện phố núi',
    rarity: 'thuong', place: 'Đường Trần Quốc Toản', x: -123, z: 262, a: 2.8, h0: 9, h1: 15,
    rumor: 'Dọc đường Trần Quốc Toản gần bến hồ, có người đội mũ nỉ hay kể chuyện xưa về những con dốc Đà Lạt.',
    quote: 'Đà Lạt lạ lắm, đi loanh quanh con dốc nào rồi cũng quay về thấy mặt Hồ Xuân Hương.',
    gift: 'Mũ cao bồi nỉ nâu', gameType: 'quiz', gameName: 'Đố vui tên dốc và tên đường Đà Lạt',
    quiz: [
      { q: 'Con đường vòng ôm trọn quanh bờ Hồ Xuân Hương mang tên gì?', opts: ['Trần Quốc Toản', 'Bạch Đằng', 'Nguyễn Huệ'], ans: 0 },
      { q: 'Cây cầu nối khu Chợ Đà Lạt ra thẳng bờ Hồ Xuân Hương gọi là gì?', opts: ['Cầu Rồng', 'Cầu Ông Đạo', 'Cầu Tràng Tiền'], ans: 1 },
    ],
  },

  // ---------- Nhóm 2: Thỉnh thoảng (5) ----------
  {
    id: 'ky-su-dinh', num: 6, name: 'Kỹ sư Đinh Tàu Cổ', role: 'Người sưu tầm đầu máy hơi nước',
    rarity: 'thinh', place: 'Ga Đà Lạt', x: 969, z: 43, a: -1.5, h0: 8, h1: 12,
    rumor: 'Buổi sáng có người mặc áo khoác kỹ sư hay đứng ngắm 3 chóp mái cổ ở sân Ga Đà Lạt.',
    quote: 'Ba chóp mái nhà ga này gợi dáng đỉnh LangBiang, nhìn gần mới thấy nét Art Deco tinh tế.',
    gift: 'Mũ trưởng tàu cổ', gameType: 'rhythm', gameName: 'Kéo còi tàu đúng nhịp 3 hồi',
    rhythmBeats: 3, rhythmSpeed: 1.35,
  },
  {
    id: 'chi-tu-dan-len', num: 7, name: 'Chị Tư Đan Len', role: 'Nghệ nhân đan móc chợ đêm',
    rarity: 'thinh', place: 'Phố bậc thang Chợ Đà Lạt', x: -916, z: -134, a: 0.2, h0: 18, h1: 22,
    rumor: 'Tối trời se lạnh, gần bậc thang Chợ Đà Lạt có chị nghệ nhân vừa đan áo len vừa trò chuyện với du khách.',
    quote: 'Mỗi mũi len đều tay sẽ giữ ấm trọn mùa sương cao nguyên.',
    gift: 'Nón len quả bông 2 màu', gameType: 'quiz', gameName: 'Ghép đúng mảng màu len ấm',
    quiz: [
      { q: 'Bảng màu len nào thường được chuộng nhất khi chụp ảnh giữa rừng thông Đà Lạt?', opts: ['Kem, nâu đất và đỏ rượu vang', 'Xanh phản quang chói', 'Xám kim loại'], ans: 0 },
      { q: 'Khi trời Đà Lạt xuống dưới 14 độ C, món đồ nào giữ ấm phần đầu tốt nhất?', opts: ['Kính râm', 'Nón len đan dày', 'Nón cói mỏng'], ans: 1 },
    ],
  },
  {
    id: 'may-trang-vlog', num: 8, name: 'Mây Trắng Vlogger', role: 'Vlogger cắm trại săn mây',
    rarity: 'thinh', place: 'Đồi Cù / Điểm ngắm mây', x: -115, z: -501, a: 0.1, h0: 5, h1: 7,
    rumor: 'Rạng sáng có người dựng chân máy trên sườn Đồi Cù chờ biển sương tan dưới thung lũng.',
    quote: 'Chịu khó dậy lúc năm giờ sáng, cao nguyên sẽ thưởng cho bạn cả một biển mây trắng.',
    gift: 'Đèn lồng cắm trại mini', gameType: 'quiz', gameName: 'Chọn hướng gió dựng lều',
    quiz: [
      { q: 'Khi dựng lều săn mây trên đồi cao, nên quay cửa lều hướng nào?', opts: ['Quay ngược hướng gió thổi trực diện', 'Quay thẳng vào hướng gió mạnh nhất', 'Dựng sát mép vực trơn'], ans: 0 },
      { q: 'Dụng cụ nào không thể thiếu khi cắm trại đón bình minh 12 độ C?', opts: ['Áo ấm giữ nhiệt và đèn pin nhỏ', 'Quạt máy', 'Phao bơi'], ans: 0 },
    ],
  },
  {
    id: 'hoa-si-bich-hoa', num: 9, name: 'Họa sĩ Bích Họa', role: 'Họa sĩ vẽ màu nước phố cổ',
    rarity: 'thinh', place: 'Nhà thờ Con Gà', x: -841, z: 628, a: 0.9, h0: 14, h1: 17,
    rumor: 'Đầu giờ chiều nắng xiên nhẹ, có người đặt giá vẽ màu nước trước tháp chuông Nhà thờ Con Gà.',
    quote: 'Nắng chiều Đà Lạt làm bức tường hồng đất của nhà thờ ấm lên như tranh cũ.',
    gift: 'Bảng màu vẽ đeo hông', gameType: 'quiz', gameName: 'Pha đúng tông màu hồng đất và xanh thông',
    quiz: [
      { q: 'Tông màu chủ đạo nổi bật của Nhà thờ Con Gà Đà Lạt là gì?', opts: ['Hồng đất ấm', 'Xanh ngọc bích', 'Đen tuyền'], ans: 0 },
      { q: 'Trên đỉnh tháp chuông Nhà thờ Chính tòa Đà Lạt có biểu tượng gì?', opts: ['Con gà trống kim loại', 'Ngôi sao 8 cánh', 'Cánh buồm'], ans: 0 },
    ],
  },
  {
    id: 'nhim-cun-bong', num: 10, name: 'Nhím Cún Bông', role: 'Huấn luyện viên cún Alaska',
    rarity: 'thinh', place: 'Quảng trường Lâm Viên', x: -71, z: 347, a: -2.9, h0: 16, h1: 20,
    rumor: 'Cuối chiều bên Nụ hoa Atiso hay có bạn trẻ chơi đùa cùng hai bé cún lông xù rất ngoan.',
    quote: 'Tụi nhỏ khoái trời mát lắm, chỉ cần khen nhẹ là vẫy đuôi chạy vòng vòng ngay.',
    gift: 'Ba lô hình dấu chân cún', gameType: 'rhythm', gameName: 'Ra hiệu cho cún bắt tay đúng nhịp',
    rhythmBeats: 3, rhythmSpeed: 1.3,
  },

  // ---------- Nhóm 3: Hiếm (4) ----------
  {
    id: 'thay-khoi', num: 11, name: 'Thầy Khôi Thực Vật', role: 'Nhà nghiên cứu hoa ôn đới',
    rarity: 'hiem', place: 'Vườn hoa TP Đà Lạt', x: 436, z: -879, a: 3.0, h0: 7, h1: 10,
    rumor: 'Sáng sớm trong Vườn hoa Thành phố thỉnh thoảng thấy vị thầy mang sổ ghi chép quan sát cẩm tú cầu.',
    quote: 'Mỗi mùa ở Đà Lạt lại khoác lên phố một bảng màu hoa khác nhau.',
    gift: 'Kính lúp đồng cổ', gameType: 'quiz', gameName: 'Nhận diện 3 loài hoa đặc trưng Đà Lạt',
    quiz: [
      { q: 'Loài hoa nào thường nở rộ hồng rực quanh Hồ Xuân Hương vào tháng 1–2?', opts: ['Mai Anh Đào', 'Hoa Phượng Đỏ', 'Hoa Sen'], ans: 0 },
      { q: 'Tháng 10–11, cung đường đèo ngoại ô Đà Lạt nhuộm vàng bởi loài hoa nào?', opts: ['Hoa Dã Quỳ', 'Hoa Đào', 'Hoa Sữa'], ans: 0 },
      { q: 'Màu hoa Cẩm Tú Cầu có thể chuyển xanh hay hồng tùy yếu tố nào?', opts: ['Độ pH của đất trồng', 'Tiếng gió', 'Chiều cao hàng rào'], ans: 0 },
    ],
  },
  {
    id: 'nang-tho-phuong-tim', num: 12, name: 'Nàng Thơ Phượng Tím', role: 'Ca sĩ indie giọng trầm',
    rarity: 'hiem', place: 'Cao đẳng Sư phạm Đà Lạt', x: 789, z: -342, a: -2.1, h0: 15, h1: 18,
    rumor: 'Chiều muộn bên dãy nhà gạch đỏ cong của Cao đẳng Sư phạm đôi khi vang lên giai điệu indie dịu nhẹ.',
    quote: 'Dãy hành lang gạch đỏ cong này lúc nắng chiều đổ bóng đẹp như một bản ballad.',
    gift: 'Mũ nồi tím nhạt', gameType: 'quiz', gameName: 'Hoàn thành câu hát gieo vần',
    quiz: [
      { q: 'Chọn câu gieo vần mượt nhất: "Chiều nghiêng trên mái gạch nâu / Sương giăng lối nhỏ..."', opts: ['...nhịp cầu ven thông', '...giữa trưa nắng gắt', '...tiếng còi tàu biển'], ans: 0 },
      { q: 'Kiến trúc nổi bật nhất của Trường Cao đẳng Sư phạm Đà Lạt là gì?', opts: ['Dãy nhà gạch đỏ vòng cung và tháp chuông', 'Tháp kính xoắn ốc', 'Nhà sàn trên nước'], ans: 0 },
    ],
  },
  {
    id: 'tai-xe-gio-deo', num: 13, name: 'Tài xế Gió Đèo', role: 'Tay lái cừ khôi đường đèo',
    rarity: 'hiem', place: 'Cửa ngõ Đèo Prenn / Phía Nam', x: 24, z: 1280, a: Math.PI, h0: 8, h1: 11,
    rumor: 'Buổi sáng ở trục cửa ngõ phía Nam hướng ra Đèo Prenn có bác tài dày dạn kinh nghiệm hay dừng nghỉ uống trà.',
    quote: 'Đi đèo không cần nhanh, chỉ cần đều ga, giữ làn và nhường nhau ở khúc cua khuất.',
    gift: 'Kính râm phi công', gameType: 'quiz', gameName: 'Trả lời 3 câu an toàn đổ đèo',
    quiz: [
      { q: 'Khi xuống dốc đèo dài, cách kiểm soát tốc độ an toàn nhất là gì?', opts: ['Kết hợp phanh động cơ/số thấp và rà phanh hợp lý', 'Tắt máy thả trôi', 'Đạp phanh liên tục không nghỉ'], ans: 0 },
      { q: 'Gặp khúc cua tay áo có vạch liền giữa đường đèo, bạn nên làm gì?', opts: ['Giảm tốc, bám sát phần đường bên phải, không vượt', 'Lấn sang làn ngược chiều cho rộng', 'Tăng ga vượt nhanh'], ans: 0 },
      { q: 'Khi chạy qua đoạn đèo nhiều sương mù, nên bật đèn gì?', opts: ['Đèn chiếu gần hoặc đèn sương mù', 'Tắt hết đèn', 'Chỉ bật đèn xi-nhan'], ans: 0 },
    ],
  },
  {
    id: 'co-nam-che-suong', num: 14, name: 'Cô Năm Chè Sương', role: 'Nghệ nhân hái trà Cầu Đất',
    rarity: 'hiem', place: 'Hướng Trại Mát / Đông Ga Đà Lạt', x: 1480, z: -28, a: -1.6, h0: 5, h1: 8,
    rumor: 'Sáng sớm phía đông Ga Đà Lạt hướng đi Trại Mát – Cầu Đất thỉnh thoảng có cô nghệ nhân mang giỏ trà mới hái.',
    quote: 'Búp trà ngậm sương sớm pha lên có vị ngọt hậu rất thanh.',
    gift: 'Giỏ mây đeo vai', gameType: 'quiz', gameName: 'Chọn đúng búp trà non 1 tôm 2 lá',
    quiz: [
      { q: 'Tiêu chuẩn hái trà ngon truyền thống "1 tôm 2 lá" nghĩa là gì?', opts: ['1 búp chồi non ở đỉnh và 2 lá non kế bên', '1 cành già và 2 lá khô', 'Chỉ lấy lá già sát gốc'], ans: 0 },
      { q: 'Thời điểm hái trà giữ được hương sương thanh nhất trong ngày là khi nào?', opts: ['Sáng sớm khi nắng vừa lên nhẹ', 'Giữa trưa nắng gắt', 'Đêm khuya'], ans: 0 },
    ],
  },

  // ---------- Nhóm 4: Rất hiếm (4) ----------
  {
    id: 'kts-gio-rung', num: 15, name: 'Kiến trúc sư Gió Rừng', role: 'Người phục dựng biệt thự Pháp',
    rarity: 'rat', place: 'Khu Biệt thự Cổ / Dinh III', x: -1620, z: 1180, a: 0.7, h0: 9, h1: 12,
    rumor: 'Có tin vị kiến trúc sư mang ống bản vẽ đôi khi ghé khu rừng thông tây nam khảo sát mái ngói biệt thự cổ.',
    quote: 'Một ngôi biệt thự Đà Lạt đẹp là ngôi nhà biết nép mình hài hòa dưới tán thông.',
    gift: 'Ống bản vẽ đeo chéo', gameType: 'quiz', gameName: 'Kiến thức mái ngói và kiến trúc phố núi',
    quiz: [
      { q: 'Vì sao biệt thự cổ Đà Lạt thường có mái ngói dốc lớn và ống khói lò sưởi?', opts: ['Thoát mưa cao nguyên nhanh và giữ ấm đêm lạnh', 'Chỉ để làm cột cờ', 'Để hứng nắng nóng'], ans: 0 },
      { q: 'Khi xây công trình trên sườn đồi dốc, phần nền móng cần xử lý thế nào?', opts: ['Bám bậc theo địa hình, chôn móng chắc không hở gầm', 'Đặt lơ lửng trên mặt cỏ', 'San phẳng toàn bộ rừng thông'], ans: 0 },
    ],
  },
  {
    id: 'thu-linh-jeep', num: 16, name: 'Thủ lĩnh Jeep Suối Vàng', role: 'Người dẫn đoàn khám phá rừng',
    rarity: 'rat', place: 'Hành lang Tây Bắc / Hướng Làng Cù Lần', x: -1543, z: -860, a: 1.1, h0: 10, h1: 15,
    rumor: 'Giữa trưa ở cửa ngõ tây bắc hướng đi Suối Vàng – Làng Cù Lần đôi khi gặp người dẫn đoàn dã ngoại rất am hiểu rừng thông.',
    quote: 'Vào rừng thông cứ đi chậm lại, nghe tiếng suối và giữ sạch từng bước chân.',
    gift: 'La bàn đồng rừng thông', gameType: 'quiz', gameName: 'Chọn lộ trình vượt suối an toàn',
    quiz: [
      { q: 'Khi đi đường rừng qua suối cạn, nguyên tắc an toàn đầu tiên là gì?', opts: ['Kiểm tra độ sâu, dòng chảy và đi tốc độ đều', 'Phóng thật nhanh cho nước bắn cao', 'Dừng lại giữa dòng nước xiết'], ans: 0 },
      { q: 'Nguyên tắc quan trọng nhất khi tham quan rừng thông cao nguyên là gì?', opts: ['Không xả rác, không đốt lửa bừa bãi', 'Bẻ cành thông mang về', 'Mở loa thật to'], ans: 0 },
    ],
  },
  {
    id: 'cu-dao-duc-chuong', num: 17, name: 'Cụ Đạo Đúc Chuông', role: 'Nghệ nhân âm thanh cao nguyên',
    rarity: 'rat', place: 'Đồi Thông Phía Nam / Hướng Tuyền Lâm', x: -959, z: 1237, a: 0.3, h0: 6, h1: 9,
    rumor: 'Sáng sớm phía nam hướng đi Thiền viện Trúc Lâm – Tuyền Lâm thỉnh thoảng có cụ nghệ nhân dừng chân lắng nghe gió thông.',
    quote: 'Tiếng chuông hay không phải tiếng vang to nhất, mà là tiếng ngân dài làm lòng người lắng lại.',
    gift: 'Chuông gió gỗ thông', gameType: 'rhythm', gameName: 'Cảm nhận 4 nhịp ngân chuông cao nguyên',
    rhythmBeats: 4, rhythmSpeed: 1.45,
  },
  {
    id: 'dao-dien-mua-suong', num: 18, name: 'Đạo diễn Mùa Sương', role: 'Đạo diễn phim độc lập',
    rarity: 'rat', place: 'Bờ Tây Đồi Cù / Hướng Suối Vàng', x: -1120, z: -560, a: 1.9, h0: 16, h1: 18,
    rumor: 'Cuối chiều bên rặng thông phía tây Đồi Cù có vị đạo diễn hay đi tìm bối cảnh phim mùa sương.',
    quote: 'Ánh sáng cuối ngày qua tán thông Đà Lạt đẹp hơn bất kỳ bộ đèn trường quay nào.',
    gift: 'Kính ngắm đạo diễn', gameType: 'quiz', gameName: 'Chọn khung hình điện ảnh mùa sương',
    quiz: [
      { q: 'Khung giờ "giờ vàng" (golden hour) cho ánh sáng ấm mềm nhất vào buổi chiều là lúc nào?', opts: ['Khoảng 16:30 đến 17:45', '12:00 trưa', '22:00 tối'], ans: 0 },
      { q: 'Để nhân vật nổi bật trong nền sương Đà Lạt, nên chọn góc máy nào?', opts: ['Đặt hàng thông mờ làm hậu cảnh, ánh sáng xiên nhẹ', 'Quay sát tường trắng không chiều sâu', 'Lắc máy liên tục'], ans: 0 },
    ],
  },

  // ---------- Nhóm 5: Huyền thoại (2) ----------
  {
    id: 'nhac-truong-rung-thong', num: 19, name: 'Nhạc trưởng Rừng Thông', role: 'Nghệ sĩ violin biểu diễn giữa sương',
    rarity: 'huyen', place: 'Đồi Thông Bắc / Hướng Thiên Phúc Đức', x: -463, z: -1185, a: 0.2, h0: 5, h1: 6,
    rumor: 'Rất hiếm khi vào bình minh sương dày phía bắc thành phố, người ta nghe tiếng violin vang lên giữa đồi thông.',
    quote: 'Giữa biển mây sớm, rừng thông chính là khán phòng đẹp nhất.',
    gift: 'Hộp đàn violin cổ đeo lưng', gameType: 'rhythm', gameName: 'Bắt nhịp 5 nốt đàn trong biển mây',
    rhythmBeats: 5, rhythmSpeed: 1.65,
  },
  {
    id: 'lu-khach-may-ngan', num: 20, name: 'Lữ khách Mây Ngàn', role: 'Nhà thám hiểm khắp Việt Nam',
    rarity: 'huyen', place: 'Đồi Cù / Cửa ngõ LangBiang – Thác Prenn', x: -640, z: -1240, a: 0.5, h0: 6, h1: 18,
    rumor: 'Người lữ khách đi qua nhiều miền đất nước thỉnh thoảng dừng chân ở rìa đồi thông Đà Lạt trước khi lên đường.',
    quote: 'Đi hết non sông mới thấy mỗi vùng đất Việt Nam đều có một vẻ đẹp rất riêng.',
    gift: 'Huy hiệu Cánh Thông Vàng', gameType: 'quiz', gameName: 'Giải 3 câu đố về các địa danh Việt Nam',
    quiz: [
      { q: 'Cao độ trung bình mặt Hồ Xuân Hương tại trung tâm Đà Lạt khoảng bao nhiêu mét?', opts: ['Khoảng 1.476 m', 'Khoảng 120 m', 'Ngang mực nước biển'], ans: 0 },
      { q: 'Vũng Tàu nổi tiếng với hai bãi tắm trung tâm mang tên gì?', opts: ['Bãi Trước và Bãi Sau', 'Bãi Đồi và Bãi Thông', 'Bãi Đông và Bãi Tây'], ans: 0 },
      { q: 'Nụ hoa khổng lồ bằng kính nổi tiếng tại Quảng trường Lâm Viên mô phỏng loài hoa nào?', opts: ['Hoa Atiso (cùng Bông Dã Quỳ)', 'Hoa Hướng Dương', 'Hoa Tuy-líp'], ans: 0 },
    ],
  },
];

// Deterministic hash for server-synced star schedule
function hashInt(n) {
  let x = Math.imul(n ^ 0x9e3779b1, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

const CSS = `
#dl-sao{position:fixed;inset:0;z-index:14;display:grid;place-items:center;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(12,30,38,.76)}
#dl-sao[hidden]{display:none}
#dl-sao .box{width:min(580px,100%);max-height:86vh;overflow:auto;padding:18px;border-radius:18px;background:#fff7e6;color:#18333a;box-shadow:0 12px 38px rgba(0,0,0,.48)}
#dl-sao header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
#dl-sao h3{margin:0;font:400 21px/1.2 "Dela Gothic One",sans-serif;display:flex;align-items:center;gap:8px}
#dl-sao h3 svg{width:22px;height:22px;flex:none}
#dl-sao .x{min-height:38px;min-width:38px;border-radius:10px;border:0;background:#e5d8bc;color:#18333a;font-weight:800;cursor:pointer;font-size:18px}
#dl-sao .tabs{display:flex;gap:8px;margin-bottom:12px}
#dl-sao .tab{flex:1;min-height:36px;border-radius:10px;border:1px solid #dfd1b4;background:#fffdf6;color:#334c52;font-weight:700;font-size:13.5px;cursor:pointer}
#dl-sao .tab.on{background:#18333a;color:#fff7e6;border-color:#18333a}
#dl-sao .note{margin:0 0 12px;font-size:13px;color:#51686e;line-height:1.45}
#dl-sao .list{display:grid;gap:9px}
#dl-sao .card{padding:11px 12px;border-radius:12px;background:#fffdf6;border:1px solid #e3d6b8}
#dl-sao .card.met{border-color:#2f8a5b;background:#f4fbf7}
#dl-sao .card.here{border-color:#d48824;box-shadow:0 0 0 2px rgba(212,136,36,.18)}
#dl-sao .row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#dl-sao .pill{padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;white-space:nowrap}
#dl-sao .meta{font-size:12.5px;color:#556b70;margin:4px 0}
#dl-sao .quote{font-size:13px;font-style:italic;color:#28454d;margin:6px 0 0;padding-left:10px;border-left:3px solid #d7c7a5}
#dl-sao .gift{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:3px 9px;border-radius:8px;font-size:12px;font-weight:700;background:#efe6cf;color:#4a585c}
#dl-sao .gift.ok{background:#dff4e8;color:#1d6b43}
#dl-sao .mg-q{font-size:15px;font-weight:700;margin:10px 0 10px;line-height:1.4}
#dl-sao .mg-opts{display:grid;gap:8px}
#dl-sao .mg-btn{text-align:left;padding:11px 13px;border-radius:10px;border:1px solid #d8cab0;background:#fffdf6;color:#18333a;font-size:14px;font-weight:600;cursor:pointer}
#dl-sao .mg-btn:hover{background:#f5ecd6}
#dl-sao .r-track{position:relative;height:36px;border-radius:18px;background:#e6dbc2;margin:16px 0;overflow:hidden;border:2px solid #c7b796}
#dl-sao .r-zone{position:absolute;top:0;bottom:0;left:38%;width:24%;background:rgba(47,138,91,.35);border-left:2px solid #2f8a5b;border-right:2px solid #2f8a5b}
#dl-sao .r-cur{position:absolute;top:3px;bottom:3px;width:12px;border-radius:6px;background:#c84332;left:0;transform:translateX(-50%)}
#dl-sao .primary{min-height:40px;padding:0 18px;border-radius:10px;border:0;background:#1c5fa8;color:#fff;font-weight:700;font-size:14px;cursor:pointer}
#dl-sao .ghost{min-height:38px;padding:0 14px;border-radius:10px;border:0;background:#e6dbc2;color:#18333a;font-weight:700;font-size:13.5px;cursor:pointer}
`;

const STAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/></svg>';

const WEAR = {
  'be-dau-rung': { m: 'gai', f: 1, age: 'be', ao: 'chambi', topC: '#e4456b', hat: 'taibeo', hatC: '#c8232c' },
  'anh-ba-guitar': { m: 'nam3', ao: 'khoacda', topC: '#5a3322', gear: ['guitar'] },
  'suong-mai-lens': { m: 'nu5', f: 1, ao: 'mangto', topC: '#c9a87a', hat: 'taibeo', hatC: '#5b6b4a' },
  'ut-ca-phe-phin': { m: 'nam1', ao: 'somi', topC: '#f5efe2', botC: '#3a3d42', hat: 'luoitrai', hatC: '#6b4226' },
  'cau-bay-xe-ngua': { m: 'ong1', age: 'gia', ao: 'baba', topC: '#3a2a22', botC: '#23252e', hat: 'nonla' },
  'ky-su-dinh': { m: 'nam5', ao: 'vest', topC: '#3a3532', glasses: 1 },
  'chi-tu-dan-len': { m: 'nu4', f: 1, ao: 'aolen', topC: '#b3452f', botC: '#3a4250' },
  'may-trang-vlog': { m: 'nu6', f: 1, ao: 'phao', topC: '#f4f0e4', botC: '#2b3442', bag: '#2c5da8' },
  'hoa-si-bich-hoa': { m: 'nu1', f: 1, ao: 'lua', topC: '#1d6b62', hat: 'taibeo', hatC: '#8a3a52' },
  'nhim-cun-bong': { m: 'nu5', f: 1, ao: 'sot', topC: '#f7b118', botC: '#6b5a3c' },
  'thay-khoi': { m: 'nam5', ao: 'somi', topC: '#dfe8d4', botC: '#4a5a3a', hat: 'taibeo', hatC: '#6b7a4a', glasses: 1 },
  'nang-tho-phuong-tim': { m: 'nu4', f: 1, ao: 'maxi', topC: '#8a5cc7', botC: '#8a5cc7' },
  'tai-xe-gio-deo': { m: 'nam6', ao: 'bomber', topC: '#2b4a3a', hat: 'luoitrai', hatC: '#22252b' },
  'co-nam-che-suong': { m: 'ba1', f: 1, age: 'gia', ao: 'baba', topC: '#4f7040', botC: '#23252e', hat: 'nonla' },
  'kts-gio-rung': { m: 'nam1', ao: 'aolen', topC: '#3a4a6b', botC: '#262930', glasses: 1 },
  'thu-linh-jeep': { m: 'nam3', ao: 'khoacda', topC: '#4a3a24', botC: '#3a3d2c', hat: 'coi' },
  'cu-dao-duc-chuong': { m: 'ong1', age: 'gia', ao: 'baba', topC: '#6b4128', botC: '#3a241a' },
  'dao-dien-mua-suong': { m: 'nam5', ao: 'mangto', topC: '#33363f', botC: '#23262d', glasses: 1, hat: 'taibeo', hatC: '#22252b' },
  'nhac-truong-rung-thong': { m: 'nam6', ao: 'dahat', topC: '#232a3f', botC: '#1c1e26' },
  'lu-khach-may-ngan': { m: 'nam1', ao: 'parka', topC: '#6b5a3c', botC: '#3a3f4a', bag: '#c4543a' },
};

function makeNameSprite(name, role, tierColor) {
  const c = document.createElement('canvas');
  c.width = 460; c.height = 104;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(18, 36, 44, 0.88)';
  g.beginPath(); g.roundRect(14, 12, 432, 80, 22); g.fill();
  g.strokeStyle = tierColor; g.lineWidth = 3.5; g.stroke();
  g.fillStyle = '#fff7e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 26px "Be Vietnam Pro", system-ui, sans-serif';
  g.fillText(name, 230, 38);
  g.fillStyle = '#d9e7ec';
  g.font = '600 18px "Be Vietnam Pro", system-ui, sans-serif';
  g.fillText(role, 230, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
  sp.scale.set(4.6, 1.04, 1);
  return sp;
}

/**
 * Computes which Da Lat stars are currently visiting based on synced gameTime().
 * Supports URL override ?sao=<id-prefix> for instant testing.
 */
function pickActiveStars(gt) {
  const h = ((gt?.h ?? 9) % 24 + 24) % 24;
  const day = gt?.day ?? 1;
  const slot = Math.floor(h / 2); // rotates every 2 game hours

  // Optional debug param ?sao=be / ?sao=nhac etc.
  let forced = null;
  try {
    const q = new URLSearchParams(location.search).get('sao');
    if (q) forced = DALAT_STARS.find(s => s.id.startsWith(q.toLowerCase()));
  } catch { /* ignore */ }

  const inWindow = DALAT_STARS.filter(s => h >= s.h0 && h < s.h1);
  const picked = [];
  if (forced) picked.push(forced);

  // Pick up to 2 stars deterministically weighted by rarity
  const weights = { thuong: 1.0, thinh: 0.6, hiem: 0.32, rat: 0.16, huyen: 0.08 };
  const scored = inWindow
    .filter(s => !forced || s.id !== forced.id)
    .map(s => ({ s, score: hashInt(day * 97 + slot * 31 + s.num * 13) * (weights[s.rarity] || 0.3) }))
    .sort((a, b) => b.score - a.score);

  for (let i = 0; i < Math.min(2, scored.length); i++) picked.push(scored[i].s);

  // Fallback during late night (22:00-05:00) so at least 1 night-owl star is around
  if (picked.length === 0) {
    const idx = Math.floor(hashInt(day * 19 + slot) * 5);
    picked.push(DALAT_STARS[idx]);
  }
  return picked;
}

export function createDaLatStars({ root, heightAt, store, sound, toast, addMoney, gameTime, coarse, onMeet } = {}) {
  if (!document.getElementById('dl-sao-css')) {
    const st = document.createElement('style');
    st.id = 'dl-sao-css';
    st.textContent = CSS;
    document.head.append(st);
  }
  let el = document.getElementById('dl-sao');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dl-sao';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Sổ chữ ký và Tin đồn Đà Lạt');
    document.body.append(el);
  }

  // Persistent autograph book: { [starId]: { meets: number, gift: boolean, lastDay: number } }
  const saved = store?.get('dalat.stars', null);
  const book = (saved && typeof saved === 'object') ? { ...saved } : {};
  const saveBook = () => store?.set('dalat.stars', book);

  // Shared lightweight ring geometry & per-rarity materials
  const ringGeo = new THREE.RingGeometry(0.85, 1.15, coarse ? 18 : 28);
  const innerRingGeo = new THREE.RingGeometry(0.45, 0.56, coarse ? 16 : 24);
  const ringMats = {};
  for (const [k, t] of Object.entries(RARITY_TIERS)) {
    ringMats[k] = new THREE.MeshBasicMaterial({ color: t.ring, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
  }

  // Spawned 3D actors cache keyed by star.id (reused when same star stays active)
  const spawned = new Map();
  let activeStars = [];
  let lastScheduleKey = '';
  let animT = 0;

  // Modal state
  let tab = 'rumor'; // 'rumor' | 'book'
  let activeGame = null; // { star, mode, idx, score, total, curPos, dir, rafId, done }

  function ensureActor(star) {
    let rec = spawned.get(star.id);
    if (rec) {
      rec.group.visible = true;
      return rec;
    }
    const group = new THREE.Group();
    group.name = `dalat-star-${star.id}`;
    const y = heightAt ? heightAt(star.x, star.z) : 0;
    group.position.set(star.x, y, star.z);

    // Person rig with deterministic look per star
    let s = (202600 + star.num * 71) | 0;
    const rngFn = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const look = { ...randomLook(rngFn, 'lon'), bag: '', gear: [], glasses: 0, hat: '', toc: '', print: '', botC: '', f: 0, age: 'lon', ...WEAR[star.id] }; // dressed as the name and the role say
    const person = new Person(look, coarse, false);
    person.root.rotation.y = star.a ?? 0;
    group.add(person.root);

    const cold = attachColdWear(person, { seed: 300 + star.num * 7 });

    // Glowing ground rings
    const mat = ringMats[star.rarity] || ringMats.thuong;
    const ring = new THREE.Mesh(ringGeo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    group.add(ring);

    const inner = new THREE.Mesh(innerRingGeo, mat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.09;
    group.add(inner);

    // Nameplate sprite
    const tier = RARITY_TIERS[star.rarity] || RARITY_TIERS.thuong;
    const label = makeNameSprite(star.name, `${star.role} · ${tier.label}`, tier.ring);
    label.position.set(0, 2.55, 0);
    group.add(label);

    root?.add(group);
    rec = { star, group, person, cold, ring, inner, label };
    spawned.set(star.id, rec);
    return rec;
  }

  function syncSchedule() {
    const gt = typeof gameTime === 'function' ? gameTime() : { h: 9, day: 1 };
    const key = `${gt.day}:${Math.floor(gt.h / 2)}`;
    if (key === lastScheduleKey && activeStars.length) return;
    lastScheduleKey = key;
    activeStars = pickActiveStars(gt);
    const activeIds = new Set(activeStars.map(s => s.id));
    for (const [id, rec] of spawned) {
      rec.group.visible = activeIds.has(id);
    }
    for (const star of activeStars) ensureActor(star);
  }

  function stopRhythmLoop() {
    if (activeGame?.rafId) {
      cancelAnimationFrame(activeGame.rafId);
      activeGame.rafId = 0;
    }
  }

  function finishMinigame(star, won) {
    stopRhythmLoop();
    const tier = RARITY_TIERS[star.rarity] || RARITY_TIERS.thuong;
    const reward = won ? tier.win : tier.tryReward;
    const rec = book[star.id] || { meets: 0, gift: false, lastDay: -1 };
    rec.meets = (rec.meets || 0) + 1;
    const justUnlockedGift = !rec.gift && rec.meets >= 3;
    if (justUnlockedGift) rec.gift = true;
    const gt = typeof gameTime === 'function' ? gameTime() : { day: 1 };
    rec.lastDay = gt.day;
    book[star.id] = rec;
    saveBook();

    addMoney?.(reward);
    sound?.chime?.();
    onMeet?.(star, won, rec);

    const msg = won
      ? `Hoàn thành trò chơi cùng ${star.name}! Nhận ${vnd(reward)} và chữ ký lần ${rec.meets}.`
      : `Cảm ơn bạn đã giao lưu cùng ${star.name}! Nhận ${vnd(reward)} kỷ niệm (lần gặp ${rec.meets}).`;
    toast?.(justUnlockedGift ? `${msg} Mở khóa phụ kiện kỷ niệm: ${star.gift}!` : msg);

    activeGame = {
      star,
      done: true,
      won,
      reward,
      meets: rec.meets,
      justUnlockedGift,
    };
    renderModal();
  }

  function startMinigame(star) {
    stopRhythmLoop();
    if (star.gameType === 'rhythm') {
      activeGame = {
        star,
        mode: 'rhythm',
        hits: 0,
        tries: 0,
        need: star.rhythmBeats || 3,
        speed: star.rhythmSpeed || 1.25,
        pos: 0.1,
        dir: 1,
        lastTs: performance.now(),
        rafId: 0,
        done: false,
      };
      el.hidden = false;
      renderModal();
      const tick = now => {
        if (!activeGame || activeGame.done || el.hidden) return;
        const dt = Math.min(0.05, (now - activeGame.lastTs) / 1000);
        activeGame.lastTs = now;
        activeGame.pos += activeGame.dir * activeGame.speed * dt;
        if (activeGame.pos >= 0.96) { activeGame.pos = 0.96; activeGame.dir = -1; }
        else if (activeGame.pos <= 0.04) { activeGame.pos = 0.04; activeGame.dir = 1; }
        const cur = el.querySelector('.r-cur');
        if (cur) cur.style.left = `${(activeGame.pos * 100).toFixed(1)}%`;
        activeGame.rafId = requestAnimationFrame(tick);
      };
      activeGame.rafId = requestAnimationFrame(tick);
    } else {
      const qs = star.quiz || [];
      activeGame = {
        star,
        mode: 'quiz',
        idx: 0,
        correct: 0,
        total: qs.length || 1,
        done: false,
      };
      el.hidden = false;
      renderModal();
    }
  }

  function renderModal() {
    if (activeGame) {
      const s = activeGame.star;
      const tier = RARITY_TIERS[s.rarity] || RARITY_TIERS.thuong;
      if (activeGame.done) {
        el.innerHTML = `<div class="box">
          <header><h3>${STAR_SVG}${esc(s.name)}</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
          <p class="meta">${esc(s.role)} · <span class="pill" style="background:${tier.bg};color:${tier.color}">${tier.label}</span></p>
          <p class="quote">"${esc(s.quote)}"</p>
          <p class="mg-q">${activeGame.won ? 'Xuất sắc! Bạn đã vượt qua thử thách.' : 'Chơi rất vui! Hẹn gặp lại bạn ở Đà Lạt.'}</p>
          <p class="note">Thưởng tiền game: <strong>+${vnd(activeGame.reward)}</strong> · Số lần gặp: <strong>${activeGame.meets}/3</strong>.${activeGame.justUnlockedGift ? ` Đã mở khóa phụ kiện kỷ niệm: <strong>${esc(s.gift)}</strong>!` : ` Gặp đủ 3 lần để nhận phụ kiện trang trí: ${esc(s.gift)} (không đổi quà thật).`}</p>
          <div class="row">
            <button type="button" class="primary" data-act="back-book">Xem Sổ chữ ký</button>
            <button type="button" class="ghost x">Đóng</button>
          </div>
        </div>`;
        return;
      }
      if (activeGame.mode === 'rhythm') {
        el.innerHTML = `<div class="box">
          <header><h3>${STAR_SVG}${esc(s.name)}</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
          <p class="meta">${esc(s.gameName)} · Đạt <strong>${activeGame.hits}/${activeGame.need}</strong> nhịp (Lượt ${activeGame.tries}/${activeGame.need + 2})</p>
          <p class="note">Bấm nút <strong>Bắt nhịp ngay</strong> khi vạch đỏ đi vào vùng xanh ở giữa.</p>
          <div class="r-track"><div class="r-zone"></div><div class="r-cur" style="left:${(activeGame.pos * 100).toFixed(1)}%"></div></div>
          <div class="row">
            <button type="button" class="primary" data-act="tap-rhythm">Bắt nhịp ngay</button>
            <button type="button" class="ghost x">Để sau</button>
          </div>
        </div>`;
        return;
      }
      const q = s.quiz[activeGame.idx] || s.quiz[0];
      el.innerHTML = `<div class="box">
        <header><h3>${STAR_SVG}${esc(s.name)}</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
        <p class="meta">${esc(s.gameName)} · Câu ${activeGame.idx + 1}/${activeGame.total}</p>
        <p class="quote">"${esc(s.quote)}"</p>
        <p class="mg-q">${esc(q.q)}</p>
        <div class="mg-opts">${q.opts.map((o, i) => `<button type="button" class="mg-btn" data-opt="${i}">${esc(o)}</button>`).join('')}</div>
      </div>`;
      return;
    }

    syncSchedule();
    const metCount = DALAT_STARS.filter(s => (book[s.id]?.meets || 0) > 0).length;
    const giftCount = DALAT_STARS.filter(s => book[s.id]?.gift).length;
    const activeIds = new Set(activeStars.map(s => s.id));

    let listHtml = '';
    if (tab === 'rumor') {
      listHtml = activeStars.map(s => {
        const tier = RARITY_TIERS[s.rarity] || RARITY_TIERS.thuong;
        const rec = book[s.id];
        return `<article class="card here">
          <div class="row">
            <strong>${esc(s.name)}</strong>
            <span class="pill" style="background:${tier.bg};color:${tier.color}">${tier.label} · ${s.h0}:00–${s.h1}:00</span>
          </div>
          <p class="meta">${esc(s.role)} · Khu vực tin đồn: ${esc(s.place)}</p>
          <p class="note" style="margin:4px 0 0">${esc(s.rumor)}</p>
          <div class="gift ${rec?.gift ? 'ok' : ''}">Quà 3 lần gặp: ${esc(s.gift)} (${rec?.meets || 0}/3)</div>
        </article>`;
      }).join('');
    } else {
      listHtml = DALAT_STARS.map(s => {
        const tier = RARITY_TIERS[s.rarity] || RARITY_TIERS.thuong;
        const rec = book[s.id];
        const meets = rec?.meets || 0;
        const isHere = activeIds.has(s.id);
        return `<article class="card ${meets > 0 ? 'met' : ''} ${isHere ? 'here' : ''}">
          <div class="row">
            <strong>#${s.num} ${meets > 0 ? esc(s.name) : 'Nhân vật bí ẩn'}</strong>
            <span class="pill" style="background:${tier.bg};color:${tier.color}">${tier.label}</span>
          </div>
          <p class="meta">${meets > 0 ? `${esc(s.role)} · ${esc(s.place)} (${s.h0}h–${s.h1}h)` : `Gợi ý: ${esc(s.rumor)}`}</p>
          ${meets > 0 ? `<p class="quote">"${esc(s.quote)}"</p>` : ''}
          <div class="gift ${rec?.gift ? 'ok' : ''}">${rec?.gift ? `Đã mở khóa: ${esc(s.gift)}` : `Chữ ký: ${meets}/3 · Quà: ${meets > 0 ? esc(s.gift) : '???'}`}</div>
        </article>`;
      }).join('');
    }

    el.innerHTML = `<div class="box">
      <header><h3>${STAR_SVG}Sổ chữ ký &amp; Tin đồn Đà Lạt</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
      <div class="tabs">
        <button type="button" class="tab ${tab === 'rumor' ? 'on' : ''}" data-tab="rumor">Tin đồn hiện tại (${activeStars.length})</button>
        <button type="button" class="tab ${tab === 'book' ? 'on' : ''}" data-tab="book">Sổ chữ ký (${metCount}/20)</button>
      </div>
      <p class="note">Đã gặp <strong>${metCount}/20</strong> nhân vật · Phụ kiện kỷ niệm: <strong>${giftCount}/20</strong>. Mọi nhân vật đều hư cấu; phần thưởng chỉ là tiền và đồ trang trí trong game, không đổi quà thật.</p>
      <div class="list">${listHtml}</div>
    </div>`;
  }

  el.onclick = e => {
    if (e.target === el || e.target.closest('.x')) {
      stopRhythmLoop();
      activeGame = null;
      el.hidden = true;
      return;
    }
    const tBtn = e.target.closest('[data-tab]');
    if (tBtn) {
      tab = tBtn.dataset.tab;
      renderModal();
      return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'back-book') {
      activeGame = null;
      tab = 'book';
      renderModal();
      return;
    }
    if (act === 'tap-rhythm' && activeGame && !activeGame.done) {
      activeGame.tries += 1;
      const inZone = activeGame.pos >= 0.36 && activeGame.pos <= 0.64;
      if (inZone) {
        activeGame.hits += 1;
        sound?.chime?.();
      }
      if (activeGame.hits >= activeGame.need) {
        finishMinigame(activeGame.star, true);
      } else if (activeGame.tries >= activeGame.need + 2) {
        finishMinigame(activeGame.star, false);
      } else {
        renderModal();
      }
      return;
    }
    const optBtn = e.target.closest('[data-opt]');
    if (optBtn && activeGame && activeGame.mode === 'quiz' && !activeGame.done) {
      const choice = Number(optBtn.dataset.opt);
      const q = activeGame.star.quiz[activeGame.idx];
      if (choice === q.ans) activeGame.correct += 1;
      activeGame.idx += 1;
      if (activeGame.idx >= activeGame.total) {
        finishMinigame(activeGame.star, activeGame.correct >= Math.ceil(activeGame.total * 0.6));
      } else {
        renderModal();
      }
    }
  };

  // Initial schedule spawn
  syncSchedule();

  return {
    open() {
      activeGame = null;
      renderModal();
      el.hidden = false;
    },
    close() {
      stopRhythmLoop();
      activeGame = null;
      el.hidden = true;
    },
    get isOpen() { return !el.hidden; },
    interactWith(starId) {
      const s = DALAT_STARS.find(q => q.id === starId);
      if (s) startMinigame(s);
    },
    getActiveStars() {
      syncSchedule();
      return activeStars;
    },
    getInteractables() {
      const list = [];
      for (const s of activeStars) {
        list.push({
          id: `sao-${s.id}`,
          x: s.x,
          z: s.z,
          r: 6.5,
          label: `Gặp ${s.name} (E)`,
          action: () => startMinigame(s),
        });
      }
      return list;
    },
    update(dt, temp = 16, wearMode = 'auto') {
      animT += dt;
      syncSchedule();
      const pulse = 1 + Math.sin(animT * 2.8) * 0.08;
      for (const s of activeStars) {
        const rec = spawned.get(s.id);
        if (!rec || !rec.group.visible) continue;
        rec.person.update?.(dt, { v: 0, air: false });
        if (!rec.cold.state.mounted) rec.cold.update(temp, wearMode);
        else if (Math.floor(animT) !== Math.floor(animT - dt)) rec.cold.update(temp, wearMode);
        rec.ring.scale.setScalar(pulse);
        rec.inner.rotation.z = animT * 0.6;
        rec.label.position.y = 2.55 + Math.sin(animT * 2.1 + s.num) * 0.06;
      }
    },
  };
}
