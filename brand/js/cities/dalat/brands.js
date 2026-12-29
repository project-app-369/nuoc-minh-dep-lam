// Đà Lạt real chain brand signboards (isolated to the `brand` branch only).
// Reuses the 171 verified WebP logos from v3/site/logo/ placed along real central Đà Lạt corridors.
// Every logo filename is verified to exist in v3/site/logo/*.webp so zero 404s occur.

export const DALAT_BRAND_SPOTS = [
  // Quảng trường Lâm Viên / Hồ Tùng Mậu / Bờ nam Hồ Xuân Hương (ngay khu spawn!)
  { x: 18, z: 256, logo: 'highlands-full-w', bg: '#b22830', w: 5.4, h: 1.45, side: 1 },
  { x: -12, z: 248, logo: 'phuclong-full-w', bg: '#0b6641', w: 5.2, h: 1.4, side: -1 },
  { x: 52, z: 266, logo: 'katinat-word-w', bg: '#1d3247', w: 5.4, h: 1.4, side: 1 },
  { x: -46, z: 262, logo: 'winmart-full-w', bg: '#d9261c', w: 5.2, h: 1.4, side: -1 },
  { x: 86, z: 280, logo: 'mixue-full-c', bg: '#fff5f5', w: 4.8, h: 1.35, side: 1 },
  { x: -86, z: 274, logo: 'circlek-full-w', bg: '#d8222a', w: 4.8, h: 1.35, side: 1 },
  { x: 132, z: 238, logo: 'tgdd-full-c', bg: '#ffd400', w: 5.4, h: 1.45, side: -1 },
  { x: -145, z: 232, logo: 'gs25-full-w', bg: '#0072bc', w: 4.8, h: 1.35, side: 1 },

  // Chợ Đà Lạt / Khu Hòa Bình / Nguyễn Thị Minh Khai / Cầu Ông Đạo
  { x: -812, z: -72, logo: 'highlands-full-w', bg: '#b22830', w: 5.4, h: 1.45, side: 1 },
  { x: -788, z: -112, logo: 'trungnguyen-full-w', bg: '#3e2723', w: 5.6, h: 1.5, side: -1 },
  { x: -756, z: -64, logo: 'fptshop-full-w', bg: '#d43f26', w: 5.2, h: 1.4, side: 1 },
  { x: -742, z: -124, logo: 'dmx-full-w', bg: '#0056a6', w: 5.6, h: 1.45, side: -1 },
  { x: -722, z: -18, logo: 'longchau-full-w', bg: '#1357a6', w: 5.4, h: 1.4, side: 1 },
  { x: -846, z: -28, logo: 'pharmacity-word-w', bg: '#0c68b0', w: 5.4, h: 1.4, side: -1 },
  { x: -694, z: 120, logo: 'vietcombank-full-w', bg: '#006b3f', w: 5.6, h: 1.45, side: 1 },
  { x: -662, z: 146, logo: 'bidv-full-w', bg: '#005f56', w: 5.2, h: 1.4, side: -1 },
  { x: -764, z: 54, logo: 'pnj-full-w', bg: '#15315b', w: 4.8, h: 1.35, side: 1 },
  { x: -822, z: 42, logo: 'bitis-full-w', bg: '#0b4a9c', w: 4.8, h: 1.35, side: -1 },

  // Thủy Tạ / Bờ Tây & Đường Trần Phú / Nhà thờ Con Gà
  { x: -486, z: 138, logo: 'pizzahut-full-w', bg: '#c8102e', w: 5.0, h: 1.4, side: 1 },
  { x: -535, z: 162, logo: 'pizzacompany-full-w', bg: '#0d6832', w: 5.4, h: 1.4, side: -1 },
  { x: -610, z: 280, logo: 'agribank-full-w', bg: '#a41e22', w: 5.4, h: 1.45, side: 1 },
  { x: -710, z: 390, logo: 'vietinbank-full-w', bg: '#005b9f', w: 5.4, h: 1.45, side: -1 },
  { x: -810, z: 490, logo: 'acb-full-w', bg: '#0054a6', w: 5.0, h: 1.4, side: 1 },
  { x: -790, z: 548, logo: 'techcombank-full-w', bg: '#c8102e', w: 5.6, h: 1.45, side: -1 },

  // Ga Đà Lạt / Cao đẳng Sư phạm / Yersin
  { x: 965, z: -24, logo: 'petrolimex-full-w', bg: '#0054a6', w: 5.6, h: 1.45, side: 1 },
  { x: 920, z: 32, logo: 'vinfast-full-w', bg: '#152538', w: 5.4, h: 1.4, side: -1 },
  { x: 840, z: -60, logo: 'mbbank-full-w', bg: '#141ed2', w: 5.2, h: 1.4, side: 1 },
  { x: 760, z: -120, logo: 'bhx-full-w', bg: '#0c7c3f', w: 5.4, h: 1.4, side: -1 },
  { x: 1020, z: -195, logo: 'vpbank-full-w', bg: '#008c44', w: 5.2, h: 1.4, side: 1 },

  // Khu Bắc Hồ / Đồi Cù / Vườn hoa TP
  { x: 245, z: -560, logo: 'thtrue-word-c', bg: '#f4f8fc', w: 5.0, h: 1.35, side: 1 },
  { x: 310, z: -640, logo: 'familymart-full-c', bg: '#ffffff', w: 5.2, h: 1.4, side: -1 },
  { x: -160, z: -380, logo: 'viettel-word-w', bg: '#ee0033', w: 5.0, h: 1.35, side: 1 },
  { x: -240, z: -420, logo: 'honda-full-w', bg: '#cc0000', w: 5.0, h: 1.35, side: -1 },
  { x: -390, z: -310, logo: 'cellphones-full-w', bg: '#c8102e', w: 5.2, h: 1.4, side: 1 },
  { x: -510, z: -260, logo: 'hasaki-full-w', bg: '#306e51', w: 5.0, h: 1.35, side: -1 },
  { x: -600, z: -190, logo: 'canifa-word-w', bg: '#d71920', w: 4.8, h: 1.35, side: 1 },
];
