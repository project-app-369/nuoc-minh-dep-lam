// Unified CityProfile definitions for multi-city scaling (Vũng Tàu, Đà Lạt, and future localities).
// Centralizes origin, bounds, 12-month climate curve, flora mix, starter rules, districts, landmarks & sky spots.

export const STARTER_MONEY = 1000000;

export const CITY_PROFILES = {
  vungtau: {
    id: 'vungtau',
    name: 'Vũng Tàu',
    origin: { lat0: 10.3445, lon0: 107.0748, mLon: 109500, mLat: 110600, baseElev: 0 },
    bounds: { x0: -2200, x1: 11000, z0: -10120, z1: 3080 },
    climate: {
      months: [[29,22,7],[29,23,5],[30,24,5],[32,26,8],[32,25,15],[31,25,16],[31,25,18],[30,24,18],[30,24,20],[30,24,19],[29,24,14],[29,22,11]],
      fogBase: 0.00062,
      rainKind: 'rain',
      coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14 },
    },
  },
  dalat: {
    id: 'dalat',
    name: 'Đà Lạt',
    origin: { lat0: 11.9419, lon0: 108.4455, mLon: 108900, mLat: 110600, baseElev: 1476.5 },
    bounds: { x0: -2200, x1: 2200, z0: -1600, z1: 1600 },
    dataUrl: './data/dalat.json',
    climate: {
      // 12 months [high°C, low°C, rainyDays] for Đà Lạt highland climate
      months: [[22,11,3],[23,12,2],[25,13,6],[25,15,12],[25,16,18],[24,16,19],[23,15,21],[23,15,20],[23,15,22],[23,14,19],[22,13,12],[21,11,6]],
      fogBase: 0.0022,
      rainKind: 'drizzle',
      coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14 },
    },
    flora: { philao: 0.65, muong: 0.14, phuong: 0.11, su: 0.10 },
    // Real-world coordinates (metres relative to Hồ Xuân Hương center 11.9419°N, 108.4455°E)
    spawn: { x: 11, z: 300, a: Math.PI },
    districts: [
      { id: 'ho-xuan-huong', n: 'Khu Hồ Xuân Hương' },
      { id: 'cho-hoa-binh', n: 'Khu Chợ – Hòa Bình' },
      { id: 'lam-vien', n: 'Khu Quảng trường Lâm Viên' },
      { id: 'dong-ho', n: 'Khu Ga – Sư phạm' },
      { id: 'doi-tay', n: 'Khu đồi tây – Nhà thờ' },
    ],
    landmarks: [
      { id: 'lam-vien', n: 'Quảng trường Lâm Viên', sub: 'Nụ hoa Atiso, hàng rong & chụp hình với cún', x: 11, z: 321, r: 64, a: Math.PI, c: 'canh', d: 'lam-vien' },
      { id: 'ho-xuan-huong', n: 'Hồ Xuân Hương', sub: 'Bến thuyền thiên nga bờ nam', x: -109, z: 245, r: 58, a: Math.PI, c: 'canh', d: 'ho-xuan-huong' },
      { id: 'thuy-ta', n: 'Thủy Tạ', sub: 'Nhà hàng ven hồ biểu tượng', x: -512, z: 66, r: 44, a: 1.5, c: 'an', d: 'ho-xuan-huong' },
      { id: 'cho-da-lat', n: 'Chợ Đà Lạt', sub: 'Khu Hòa Bình & phố bậc thang', x: -839, z: -100, r: 58, a: 0.3, c: 'an', d: 'cho-hoa-binh' },
      { id: 'nha-tho-con-ga', n: 'Nhà thờ Con Gà', sub: 'Chính tòa Đà Lạt trên đồi', x: -860, z: 575, r: 48, a: 0.9, c: 'canh', d: 'doi-tay' },
      { id: 'doi-cu', n: 'Đồi Cù', sub: 'Đồi cỏ xanh & thông nhìn xuống hồ', x: -327, z: -509, r: 72, a: 0, c: 'canh', d: 'ho-xuan-huong' },
      { id: 'vuon-hoa-tp', n: 'Vườn hoa TP Đà Lạt', sub: 'Cổng hoa & vườn cẩm tú cầu', x: 359, z: -763, r: 58, a: Math.PI, c: 'canh', d: 'dong-ho' },
      { id: 'ga-da-lat', n: 'Ga Đà Lạt', sub: 'Nhà ga 3 chóp mái cổ kính', x: 1056, z: -11, r: 56, a: -1.5, c: 'canh', d: 'dong-ho' },
      { id: 'su-pham', n: 'Cao đẳng Sư phạm', sub: 'Dãy nhà gạch đỏ cong & tháp chuông', x: 1133, z: -310, r: 62, a: -2.2, c: 'canh', d: 'dong-ho' },
    ],
    // Sunrise & cloud-hunting spots selectable before sleeping
    skySpots: [
      { id: 'san-may-da-phu', n: 'Đồi Đa Phú', kind: 'cloudHunt', desc: 'Biển mây trắng xóa phía tây bắc lúc 05:00' },
      { id: 'san-may-thien-phuc-duc', n: 'Đồi Thiên Phúc Đức', kind: 'cloudHunt', desc: 'Đón bình minh qua đồi thông & mây sớm' },
      { id: 'san-may-cau-dat', n: 'Đồi chè Cầu Đất', kind: 'cloudHunt', desc: 'Biển mây & đồi chè xanh ngát đón nắng đầu ngày' },
      { id: 'binh-minh-ho', n: 'Bờ hồ Xuân Hương', kind: 'sunrise', desc: 'Sương sớm bảng lảng trên mặt hồ yên ả' },
      { id: 'hoang-hon-doi-cu', n: 'Đồi Cù', kind: 'sunset', desc: 'Ánh chiều vàng phủ xuống rừng thông' },
    ],
  },
};

export const getCityProfile = id => CITY_PROFILES[id] || CITY_PROFILES.vungtau;

/**
 * Estimates current temperature (°C) from the city's 12-month climate curve and game hour (0..24).
 */
export function tempAt(profile, hour, monthIdx = new Date().getUTCMonth(), rain = 0) {
  const [hi, lo] = profile.climate.months[monthIdx % 12];
  const k = hour >= 5.5 && hour < 13
    ? Math.sin(((hour - 5.5) / 7.5) * Math.PI / 2)
    : Math.cos((((hour < 5.5 ? hour + 24 : hour) - 13) / 16.5) * Math.PI / 2);
  return Math.round(lo + (hi - lo) * Math.max(0, k) - rain * 2.5);
}
