// Everyday slice-of-life vignettes around Vũng Tàu — powered by core/vn-life.js.
import { VietnameseEverydayLife } from './core/vn-life.js';

const SPOTS = [
  // Cầu hôn trên biển
  { id: 'cauhon-sau', kind: 'cauhon', n: 'Cầu hôn trên biển Bãi Sau', x: 2472, z: -118, a: -1.1 },
  { id: 'cauhon-truoc', kind: 'cauhon', n: 'Cầu hôn hoàng hôn Bãi Trước', x: -40, z: 148, a: -1.5 },
  // Chụp ảnh cưới
  { id: 'cuoi-np', kind: 'cuoi', n: 'Chụp ảnh cưới Mũi Nghinh Phong', x: 1188, z: 2224, a: .35 },
  { id: 'cuoi-truoc', kind: 'cuoi', n: 'Chụp ảnh cưới Công viên Bãi Trước', x: -52, z: 228, a: -1.2 },
  // Giận dỗi
  { id: 'doi-truoc', kind: 'giandoi', n: 'Cặp đôi giận dỗi Bãi Trước', x: -62, z: 178, a: -1.55 },
  { id: 'doi-sau', kind: 'giandoi', n: 'Cặp đôi giận dỗi Tam Thắng', x: 2446, z: -86, a: .9 },
  // Chó chơi ở công viên
  { id: 'cho-truoc', kind: 'cho', n: 'Đàn cún chơi Công viên Bãi Trước', x: -66, z: 248, a: -.4 },
  { id: 'cho-sau', kind: 'cho', n: 'Đàn cún chơi Công viên Bãi Sau', x: 2146, z: 290, a: .94 },
  { id: 'cho-tt', kind: 'cho', n: 'Đàn cún chơi gần Tam Thắng', x: 2582, z: -332, a: .94 },
  // Bán hàng rong (người bán + khách ngồi ghế nhựa bên cạnh)
  { id: 'rong-truoc', kind: 'rong', n: 'Gánh hàng rong Bãi Trước', x: -36, z: 128, a: -1.55 },
  { id: 'rong-sau', kind: 'rong', n: 'Gánh hàng rong Thùy Vân', x: 2426, z: -72, a: .92 },
  { id: 'rong-cho', kind: 'rong', n: 'Gánh hàng rong gần Chợ', x: 1166, z: -356, a: .4 },
  // Bán vé số dạo (em bé, cụ già, người khuyết tật đi xe lăn)
  { id: 'veso-be-truoc', kind: 'veso', who: 'be', n: 'Em bé bán vé số Bãi Trước', x: -46, z: 112, a: -1.2 },
  { id: 'veso-gia-sau', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Thùy Vân', x: 2456, z: -102, a: .85 },
  { id: 'veso-xe-cho', kind: 'veso', who: 'xe', n: 'Cô chú bán vé số (xe lăn) gần Chợ', x: 1152, z: -341, a: -2.78 },
  { id: 'veso-gia-np', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Mũi Nghinh Phong', x: 1172, z: 2212, a: .2 },
];

const VUNGTAU_LINES = {
  cauhon: [
    ['Anh run quá... Làm vợ anh nha!', 'Trời ơi! Em đồng ý! Em đồng ý!'],
    ['Biển làm chứng, anh thương em cả đời!', 'Chụp hình giùm tụi em với nha!'],
    ['Anh giấu nhẫn trong túi nãy giờ đó!', 'Đẹp quá trời, anh mua ở đâu vậy?'],
  ],
  cuoi: [
    ['Cô dâu nghiêng mặt qua trái chút nha!', 'Nắng này đẹp xỉu, giữ nụ cười ba giây!'],
    ['Chú rể nhìn cô dâu đừng nhìn máy nha!', 'Một, hai, ba… tách!'],
    ['Gió biển thổi bay voan đẹp quá trời!', 'Mỏi má chưa em? Còn mười tám tấm nữa thôi!'],
  ],
  giandoi: [
    ['Thôi mà, anh sai rồi, đừng dỗi nữa!', 'Không thèm! Anh trễ tận nửa tiếng!'],
    ['Mua bánh khọt với ly trà sữa chuộc lỗi nha?', '…Phải thêm tôm đầy ắp mới tha.'],
    ['Đừng khoanh tay nữa, biển đẹp lắm kìa!', 'Biển đẹp chứ anh đâu có đẹp… mà thôi kệ.'],
  ],
  rong: [
    ['Cho con một phần với thêm chén nước mắm nha cô!', 'Có liền con ơi, ngồi ghế nhựa đi con.'],
    ['Bữa nay bán đắt không cô?', 'Cũng lai rai con, khách biển cuối tuần đông lắm.'],
    ['Ngồi đây hóng gió ăn vặt là hết sảy!', 'Thêm ly trà đá miễn phí nha con!'],
  ],
};

export class EverydayLife extends VietnameseEverydayLife {
  constructor(A) {
    super(A, {
      spots: SPOTS,
      lines: VUNGTAU_LINES,
      peddlerItem: 'banhkhot',
      peddlerLabel: 'Ủng hộ cô hàng rong (10.000đ)',
      peddlerWarm: 'Ăn vặt hàng rong ngon lành (+18% sức khỏe)',
    });
  }
}
