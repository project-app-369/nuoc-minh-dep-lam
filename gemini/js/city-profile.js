// Unified CityProfile definitions & shared temperature / #air HUD widget for all localities.
// Ensures time, weather, and temperature behave and render identically across every city
// (e.g., Vũng Tàu >30°C, Đà Lạt 11-18°C, Sa Pa ~0°C in winter).

export const STARTER_MONEY = 1000000;

export const CITY_PROFILES = {
  vungtau: {
    id: 'vungtau',
    name: 'Vũng Tàu',
    origin: { lat0: 10.3445, lon0: 107.0748, mLon: 109500, mLat: 110600, baseElev: 0 },
    bounds: { x0: -2200, x1: 11000, z0: -10120, z1: 3080 },
    climate: {
      // 12 months [high°C, low°C, rainyDays] — coastal warm climate (often >30°C midday)
      months: [[29,22,7],[29,23,5],[30,24,5],[32,26,8],[32,25,15],[31,25,16],[31,25,18],[30,24,18],[30,24,20],[30,24,19],[29,24,14],[29,22,11]],
      fogBase: 0.00062,
      rainKind: 'rain',
      coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 },
    },
  },
  dalat: {
    id: 'dalat',
    name: 'Đà Lạt',
    origin: { lat0: 11.9419, lon0: 108.4455, mLon: 108900, mLat: 110600, baseElev: 1476.5 },
    bounds: { x0: -2200, x1: 2200, z0: -1600, z1: 1600 },
    dataUrl: './data/dalat.json',
    climate: {
      // 12 months [high°C, low°C, rainyDays] — highland cool climate (11-18°C morning/evening, 21-24°C noon)
      months: [[22,11,3],[23,12,2],[25,13,6],[25,15,12],[25,16,18],[24,16,19],[23,15,21],[23,15,20],[23,15,22],[23,14,19],[22,13,12],[21,11,6]],
      fogBase: 0.0022,
      rainKind: 'drizzle',
      coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 },
    },
    flora: { philao: 0.65, muong: 0.14, phuong: 0.11, su: 0.10 },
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
    skySpots: [
      { id: 'san-may-da-phu', n: 'Đồi Đa Phú', kind: 'cloudHunt', desc: 'Biển mây trắng xóa phía tây bắc lúc 05:00' },
      { id: 'san-may-thien-phuc-duc', n: 'Đồi Thiên Phúc Đức', kind: 'cloudHunt', desc: 'Đón bình minh qua đồi thông & mây sớm' },
      { id: 'san-may-cau-dat', n: 'Đồi chè Cầu Đất', kind: 'cloudHunt', desc: 'Biển mây & đồi chè xanh ngát đón nắng đầu ngày' },
      { id: 'binh-minh-ho', n: 'Bờ hồ Xuân Hương', kind: 'sunrise', desc: 'Sương sớm bảng lảng trên mặt hồ yên ả' },
      { id: 'hoang-hon-doi-cu', n: 'Đồi Cù', kind: 'sunset', desc: 'Ánh chiều vàng phủ xuống rừng thông' },
    ],
  },
  // Reference climate profiles for upcoming localities (same formula & #air display)
  sapa: {
    id: 'sapa',
    name: 'Sa Pa',
    origin: { lat0: 22.3364, lon0: 103.8438, mLon: 102960, mLat: 110600, baseElev: 1500 },
    climate: {
      // Mountain winter can drop near 0°C at night/rain
      months: [[11,2,12],[13,4,11],[17,8,10],[21,12,13],[23,15,18],[24,17,21],[24,17,23],[24,17,22],[22,15,16],[19,12,13],[16,8,11],[12,2,10]],
      fogBase: 0.0032,
      rainKind: 'drizzle',
      coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 },
    },
  },
  hoian: {
    id: 'hoian',
    name: 'Hội An',
    climate: { months: [[25,19,12],[26,20,7],[28,21,5],[31,23,5],[33,25,9],[34,26,9],[34,26,9],[34,26,11],[31,24,15],[29,23,20],[27,21,21],[25,19,18]], fogBase: 0.0007, rainKind: 'rain', coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 } },
  },
  danang: {
    id: 'danang',
    name: 'Đà Nẵng',
    climate: { months: [[25,19,13],[26,20,7],[28,21,5],[31,23,5],[33,25,9],[34,26,9],[34,26,9],[34,25,11],[31,24,15],[29,23,20],[27,22,21],[25,20,18]], fogBase: 0.00065, rainKind: 'rain', coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 } },
  },
  sg: {
    id: 'sg',
    name: 'Sài Gòn',
    climate: { months: [[32,22,3],[33,23,2],[34,24,3],[35,26,7],[34,25,17],[32,25,20],[32,24,21],[32,24,20],[32,24,22],[31,24,21],[31,23,13],[31,22,6]], fogBase: 0.00055, rainKind: 'rain', coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 } },
  },
  hanoi: {
    id: 'hanoi',
    name: 'Hà Nội',
    climate: { months: [[20,13,9],[21,15,12],[23,17,15],[28,21,14],[32,24,16],[33,26,16],[33,26,18],[32,26,18],[31,25,14],[29,22,11],[25,18,8],[22,14,7]], fogBase: 0.0012, rainKind: 'drizzle', coldThresholds: { jacket: 18, neckLayer: 16, beanie: 14, frost: 4 } },
  },
};

export const getCityProfile = id => CITY_PROFILES[id] || CITY_PROFILES.vungtau;

/**
 * Unified temperature curve (°C) shared by every city:
 * coolest slightly before sunrise (~05:30), warmest around 13:00, modulated by cloud cover and rain.
 */
export function tempAt(profile, hour, monthIdx = new Date().getUTCMonth(), rain = 0, cloud = 0) {
  const months = profile?.climate?.months || CITY_PROFILES.vungtau.climate.months;
  const [hi, lo] = months[((monthIdx % 12) + 12) % 12];
  const h = ((hour % 24) + 24) % 24;
  const k = h >= 5.5 && h < 13
    ? Math.sin(((h - 5.5) / 7.5) * Math.PI / 2)
    : Math.cos((((h < 5.5 ? h + 24 : h) - 13) / 16.5) * Math.PI / 2);
  const t = lo + (hi + 1.5 - cloud * 2.5 - lo) * Math.max(0, k) - rain * 3 * (0.35 + 0.65 * Math.max(0, k));
  return Math.round(t);
}

// ---------- Shared #air HUD Chip (identical look & position under #mini across every city) ----------
const sv = s => `<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
const CL = '<path fill="#e8eef0" d="M7 17.500a4.200 4.200 0 0 1-.3-8.400A5.800 5.800 0 0 1 17.800 10a3.800 3.800 0 0 1-.3 7.500z"/>';
export const AIR_ICONS = {
  nang: sv('<circle cx="12" cy="12" r="5" fill="#ffc23d"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700" stroke="#ffc23d" stroke-width="2" stroke-linecap="round" fill="none"/>'),
  dem: sv('<path fill="#ffe08a" d="M14.500 3a9 9 0 1 0 6.500 13A8 8 0 0 1 14.500 3z"/>'),
  may: sv(CL),
  mua: sv(CL.replace('M7 17.5', 'M7 15.5') + '<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3" stroke="#8fd3e8" stroke-width="2" stroke-linecap="round"/>'),
  bao: sv(CL.replace('M7 17.5', 'M7 15.5') + '<path fill="#ffc23d" d="M13 13l-4 6h3l-1 4 5-6.500h-3z"/>'),
};

export function mountAirChip(onClick) {
  if (!document.getElementById('air-chip-css')) {
    const s = document.createElement('style');
    s.id = 'air-chip-css';
    s.textContent = '#air{position:absolute;left:0;top:calc(100% + 5px);display:flex;align-items:center;gap:4px;height:24px;padding:0 8px 0 5px;border-radius:12px;background:rgba(16,58,74,.62);color:#fff6df;font-size:12.5px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto}#air::after{content:"";position:absolute;inset:-6px -8px -12px}#air b{font-weight:700}#air svg{width:15px;height:15px}';
    document.head.append(s);
  }
  let b = document.getElementById('air');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.id = 'air';
    b.title = 'Giờ, nhiệt độ, thời tiết';
    const m = document.querySelector('#mini');
    if (m) {
      const h = document.createElement('div');
      h.style.cssText = 'position:relative;flex:none';
      m.before(h);
      h.append(m, b);
    }
  }
  if (onClick) b.onclick = onClick;
  return {
    el: b,
    render({ iconKind, clock, degrees, own, word }) {
      const ic = AIR_ICONS[iconKind] || AIR_ICONS.nang;
      b.innerHTML = `${ic}<b>${clock}</b><span>${degrees}°</span>${own ? '<span>cảnh riêng</span>' : ''}`;
      b.setAttribute('aria-label', `${clock}, ${degrees} độ, ${word || ''}. Mở thời tiết`);
    },
  };
}
