// Hộ chiếu Đà Lạt: tái sử dụng hoàn toàn core/vn-passport.js với 4 phân hệ & dấu mực riêng.
// Lưu tiến độ cô lập theo thành phố (dalat.hochieu & dalat.visited); không đổi voucher hay hiện vật thật.
import { CorePassport } from './core/vn-passport.js';

export const DALAT_STORIES = {
  'lam-vien': {
    text: 'Quảng trường Lâm Viên nằm sát bờ nam Hồ Xuân Hương, nổi bật với hai công trình kính hình Nụ hoa Atiso và Bông hoa Dã Quỳ — điểm hẹn chụp hình, ăn vặt hàng rong và chụp ảnh cùng cún bông quen thuộc của du khách.',
    src: 'Wikipedia — Đà Lạt',
  },
  'ho-xuan-huong': {
    hang: 'Danh thắng quốc gia',
    nam: '1988',
    text: 'Hồ Xuân Hương là trái tim của Đà Lạt ở cao độ khoảng 1.478 m, rộng hơn 32 ha, chu vi đường ven hồ chừng 5 km. Hình thành từ đập ngăn suối Cam Ly năm 1919–1935, nơi đây được xếp hạng danh thắng quốc gia năm 1988.',
    src: 'Wikipedia — Xuân Hương Lake',
  },
  'thuy-ta': {
    text: 'Thủy Tạ là công trình kiến trúc trắng nằm trên mỏm đất nhô ra bờ tây Hồ Xuân Hương, mang dáng dấp cổ điển hài hòa với mặt nước và rặng thông xanh.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'cho-da-lat': {
    text: 'Chợ Đà Lạt gắn liền với Khu Hòa Bình và những bậc thang đặc trưng. Buổi tối quanh chợ nhộn nhịp không khí chợ đêm với bánh tráng nướng, sữa đậu nành nóng, khoai lang mật nướng và hoa tươi cao nguyên.',
    src: 'Wikipedia — Đà Lạt',
  },
  'nha-tho-con-ga': {
    nam: '1931',
    text: 'Nhà thờ Chính tòa Đà Lạt (quen gọi Nhà thờ Con Gà) mang tông tường hồng đất, tháp chuông cao nổi bật trên đồi nhìn về trung tâm thành phố, trên đỉnh gắn tượng gà trống kim loại.',
    src: 'Wikipedia — Đà Lạt Cathedral',
  },
  'doi-cu': {
    text: 'Đồi Cù là mảng đồi cỏ xanh rộng lớn phía bắc Hồ Xuân Hương, xen kẽ những hàng thông lâu năm, là nơi ngắm sương sớm và nắng chiều dịu nhẹ trên thành phố.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'vuon-hoa-tp': {
    text: 'Vườn hoa Thành phố Đà Lạt nằm ở phía đông bắc hồ, quy tụ hàng trăm loài hoa đặc trưng vùng khí hậu ôn đới như cẩm tú cầu, lan, hồng và hoa dã quỳ theo mùa.',
    src: 'Cổng thông tin du lịch Việt Nam',
  },
  'ga-da-lat': {
    hang: 'Di tích quốc gia',
    nam: '1938',
    text: 'Ga Đà Lạt nổi tiếng với ba chóp mái tam giác tượng trưng cho đỉnh núi LangBiang, được xây dựng theo phong cách Art Deco từ thập niên 1930, là một trong những nhà ga cổ độc đáo nhất Việt Nam.',
    src: 'Wikipedia — Da Lat railway station',
  },
  'su-pham': {
    hang: 'Di tích quốc gia',
    nam: '1935',
    text: 'Trường Cao đẳng Sư phạm Đà Lạt gây ấn tượng với dãy nhà gạch đỏ uốn cong hình vòng cung và tháp chuông cao nổi bật giữa rừng thông phía đông Hồ Xuân Hương.',
    src: 'Wikipedia — Pedagogical College of Da Lat',
  },
  'cau-ong-dao': {
    text: 'Cầu Ông Đạo bắc qua eo nước nối bờ Hồ Xuân Hương với trục đường dẫn lên Chợ Đà Lạt và Khu Hòa Bình, luôn nhộn nhịp người xe qua lại giữa phố núi.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'pho-di-bo-ntmk': {
    text: 'Phố đi bộ Nguyễn Thị Minh Khai kéo dài từ trước Chợ Đà Lạt về phía bờ hồ, buổi tối rực sáng ánh đèn vàng với các gánh hàng rong ấm nóng và tiếng hát acoustic.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'doc-nha-bo': {
    text: 'Dốc Nhà Bò là con dốc ngắn nhưng uốn cong dốc đứng đặc trưng của địa hình đồi núi Đà Lạt, nối phố Đào Duy Từ lên khu đồi dinh thự phía tây nam.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'crazy-house': {
    nam: '1990',
    text: 'Biệt thự Hằng Nga (Crazy House) do kiến trúc sư Đặng Việt Nga thiết kế từ năm 1990, nổi tiếng toàn cầu với những khối kiến trúc hữu cơ uốn lượn như gốc cây cổ thụ và cầu đi bộ trên cao.',
    src: 'Wikipedia — Hang Nga Guesthouse',
  },
  'dinh-3': {
    nam: '1938',
    text: 'Dinh III (Dinh Bảo Đại) tọa lạc trên đồi thông yên tĩnh ở độ cao hơn 1.500 m, được xây dựng vào thập niên 1930 theo phong cách kiến trúc Pháp hiện đại thanh lịch.',
    src: 'Wikipedia — Bao Dai Summer Palace',
  },
  'domaine-de-marie': {
    nam: '1944',
    text: 'Nhà thờ Domaine de Marie (Lãnh địa Đức Bà) xây dựng từ thập niên 1940 trên đồi Mai Anh, nổi bật với tường sơn hồng đậm và hệ mái dốc gợi dáng nhà rông Tây Nguyên.',
    src: 'Wikipedia — Domaine de Marie',
  },
  'dinh-1': {
    nam: '1940',
    text: 'Dinh I cùng trục đường Trần Hưng Đạo lưu giữ nhiều biệt thự Pháp cổ nép mình dưới tán thông già, mỗi độ xuân về lại rợp sắc hồng hoa mai anh đào.',
    src: 'Wikipedia — Đà Lạt & Tư liệu du lịch Lâm Đồng',
  },
  'doi-robin': {
    text: 'Đồi Robin ở cửa ngõ phía nam trung tâm là ga đi của tuyến cáp treo Đà Lạt, sở hữu tầm nhìn thoáng rộng bao quát phố núi và rừng thông trải dài về phía Tuyền Lâm.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'thien-vien-truc-lam': {
    nam: '1994',
    text: 'Thiền viện Trúc Lâm tọa lạc trên núi Phụng Hoàng giữa rừng thông xanh mát, nổi bật với bậc thang đá, cổng tam quan, vườn hoa rực rỡ và tầm nhìn xuống Hồ Tuyền Lâm.',
    src: 'Wikipedia — Truc Lam Temple',
  },
  'ho-tuyen-lam': {
    hang: 'Khu du lịch quốc gia',
    text: 'Hồ Tuyền Lâm là hồ nước ngọt lớn nhất Đà Lạt với mặt nước xanh ngọc bao quanh bởi những bán đảo rừng thông, được công nhận là Khu du lịch quốc gia.',
    src: 'Wikipedia — Tuyen Lam Lake',
  },
  'thac-datanla': {
    text: 'Thác Datanla nằm ẩn mình trong thung lũng rừng thông giữa đèo Prenn, nước đổ qua nhiều tầng đá êm ả và gắn liền với tuyến máng trượt xuyên rừng dài nổi tiếng.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'deo-prenn': {
    text: 'Đèo Prenn dài khoảng 10 km là cửa ngõ phía nam dẫn lên thành phố Đà Lạt, nổi tiếng với những khúc cua uốn lượn xuyên rừng thông xanh rì rào gió cao nguyên.',
    src: 'Wikipedia — Đèo Prenn',
  },
  'thac-prenn': {
    text: 'Thác Prenn nằm ngay chân đèo Prenn ở cửa ngõ vào Đà Lạt, có màn nước trắng xóa đổ từ vách đá cao và lối đi bộ băng qua phía sau dòng thác độc đáo.',
    src: 'Wikipedia — Prenn Waterfall',
  },
  'thung-lung-tinh-yeu': {
    text: 'Thung lũng Tình Yêu nằm cách trung tâm khoảng 5 km về phía bắc, ôm trọn hồ Đa Thiện trong lòng những đồi thông thoai thoải và các khu vườn hoa rực rỡ.',
    src: 'Wikipedia — Valley of Love',
  },
  'doi-mong-mo': {
    text: 'Đồi Mộng Mơ nằm kề bên Thung lũng Tình Yêu, kết hợp cảnh quan đồi hoa ôn đới, tiểu cảnh kiến trúc và không gian sinh hoạt văn hóa cồng chiêng Tây Nguyên.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'chua-linh-phuoc': {
    nam: '1949',
    text: 'Chùa Linh Phước (Chùa Ve Chai) tại Trại Mát nổi tiếng với nghệ thuật khảm hàng triệu mảnh sành sứ tinh xảo, là điểm dừng cuối của tuyến tàu hỏa cổ từ Ga Đà Lạt.',
    src: 'Wikipedia — Linh Phuoc Pagoda',
  },
  'doi-da-phu': {
    text: 'Đồi Đa Phú nằm ở ngoại ô tây bắc Đà Lạt, nổi tiếng với không gian đồi cỏ thoáng đãng giữa rừng thông — điểm cắm trại và săn biển mây sớm quen thuộc lúc 05:00.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'doi-thien-phuc-duc': {
    text: 'Đồi Thiên Phúc Đức hướng mặt về dãy LangBiang, gắn liền với hình ảnh cây thông cô đơn và biển mây bồng bềnh trong ánh bình minh cao nguyên.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'lang-hoa-van-thanh': {
    text: 'Làng hoa Vạn Thành là một trong những làng hoa lâu đời nhất Đà Lạt, nổi tiếng với nghề trồng hồng, cúc, ly và những thung lũng nhà kính sáng đêm.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'ho-suoi-vang': {
    text: 'Hồ Suối Vàng (Đankia) cùng đập thủy điện Ankroet nằm giữa vùng đồi thông hoang sơ tây bắc Đà Lạt, sở hữu mặt hồ phẳng lặng và cung đường ven hồ thơ mộng.',
    src: 'Wikipedia — Dankia-Suoi Vang Lake',
  },
  'lang-cu-lan': {
    text: 'Làng Cù Lần nép mình trong thung lũng rừng thông dưới chân dãy LangBiang, nổi bật với dòng suối trong, cầu treo gỗ, nhà sàn K’Ho và trải nghiệm xe Jeep lội suối.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'langbiang': {
    text: 'Núi LangBiang là biểu tượng nóc nhà của cao nguyên Lâm Viên, từ quảng trường chân núi có tuyến đường uốn lượn đưa du khách lên đỉnh Radar ngắm toàn cảnh Đà Lạt.',
    src: 'Wikipedia — Lang Biang',
  },
  'doi-che-cau-dat': {
    text: 'Đồi chè Cầu Đất nằm ở vùng ngoại ô đông nam ở độ cao khoảng 1.650 m, nổi tiếng với những triền chè xanh bậc thang, tuabin điện gió và biển mây sớm ngoạn mục.',
    src: 'Wikipedia — Cầu Đất & Tư liệu du lịch Lâm Đồng',
  },
};

const TRUNG_TAM = new Set(['lam-vien', 'ho-xuan-huong', 'thuy-ta', 'cho-da-lat', 'cau-ong-dao', 'pho-di-bo-ntmk', 'doc-nha-bo']);
const KIEN_TRUC = new Set(['nha-tho-con-ga', 'ga-da-lat', 'su-pham', 'crazy-house', 'dinh-3', 'domaine-de-marie', 'dinh-1', 'thien-vien-truc-lam', 'chua-linh-phuoc']);
const SAN_MAY = new Set(['doi-da-phu', 'doi-thien-phuc-duc', 'doi-che-cau-dat']);

export const DALAT_PASSPORT_PAGES = [
  ['trungtam', 'Trung tâm & Hồ', '#0b6a78', 'bien', p => TRUNG_TAM.has(p.id), 'circle'],
  ['kientruc', 'Kiến trúc & Tín ngưỡng', '#7a2f7a', 'chua', p => KIEN_TRUC.has(p.id), 'scallop'],
  ['thiennhien', 'Đèo, Thác & Rừng', '#1f7a4d', 'ditich', p => !TRUNG_TAM.has(p.id) && !KIEN_TRUC.has(p.id) && !SAN_MAY.has(p.id), 'octagon'],
  ['sanmay', 'Săn mây & Ngoại ô', '#b85a1c', 'sao', p => SAN_MAY.has(p.id), 'roundRect'],
];

const NATIONAL = new Set(['ho-xuan-huong', 'ga-da-lat', 'su-pham']);

export class DaLatPassport extends CorePassport {
  constructor(A, places, opts = {}) {
    super(A, {
      cityId: 'dalat',
      cityName: 'Đà Lạt',
      title: 'Hộ chiếu Đà Lạt',
      stampLabel: 'ĐÀ LẠT',
      pages: DALAT_PASSPORT_PAGES,
      places,
      stories: DALAT_STORIES,
      nationalTest: p => NATIONAL.has(p.id),
      ranks: [
        [0, 'Khách mới tới'],
        [5, 'Khách quen phố núi'],
        [12, 'Thổ địa tập sự'],
        [24, 'Rành Đà Lạt'],
        [places.length, 'Thuộc lòng Đà Lạt'],
      ],
      onStamp: opts.onStamp || null,
      isPremium: opts.isPremium || (() => !!A.store?.get('premium', 0)),
    });
  }
}

export function createDaLatPassport(A, places, opts = {}) {
  return new DaLatPassport(A, places, opts);
}
