// Đà Lạt locality configuration: reuses CityProfile + registers Đà Lạt specialty items + clear zones & flora.
import { getCityProfile } from '../../city-profile.js';
import { registerCityItems } from '../../core/vn-items.js';

registerCityItems('dalat', {
  suadaunanh: { n: 'Sữa đậu nành nóng', p: 15000, pep: 30, hp: 38, like: 2, say: 'Ấm bụng giữa sương lạnh Đà Lạt!' },
  banhtrangnuong: { n: 'Bánh tráng nướng', p: 25000, pep: 42, hp: 52, like: 3, say: 'Giòn thơm mùi hành mỡ, đúng điệu phố núi!' },
  khoainuong: { n: 'Khoai lang nướng', p: 20000, pep: 35, hp: 46, like: 2, say: 'Nóng hổi, ngọt bùi vừa thổi vừa ăn.' },
  dautay: { n: 'Hộp dâu tây tươi', p: 65000, pep: 45, hp: 55, like: 3, say: 'Chua ngọt mọng nước, mới hái tại vườn!' },
  kembo: { n: 'Kem bơ Đà Lạt', p: 35000, pep: 32, hp: 40, like: 3, say: 'Béo mịn, mát lạnh quá trời!' },
  atiso: { n: 'Trà atisô', p: 25000, pep: 38, hp: 44, like: 2, say: 'Thanh mát, dễ chịu hẳn!' },
});

const base = getCityProfile('dalat');

export const DALAT_PROFILE = {
  ...base,
  dataUrl: './data/dalat.json',
  wideUrl: './data/dalat-rong.json',   // the land round the town: LangBiang to Prenn, Suoi Vang to Cau Dat
  houseUrl: './data/dalat-nha.bin',
  spawn: { x: -78, z: 318, a: 0, exact: true },
  terrainColors: ['#6f9660', '#5a8453', '#426846'],
  cherryRatio: 0.16,
  wallPalette: ['#f4e4c4', '#ebd0b0', '#e6dac8', '#dcc4af', '#f6eee0', '#ded3d0'],
  roofPalette: ['#c05336', '#a4432f', '#8d533c', '#746760', '#c86643'],
  terrainPads: [ // level ground under each landmark: flat to rFlat, back to the real slope at rBlend
    { x: -78, z: 352, rFlat: 110, rBlend: 150 }, { x: -905, z: -165, rFlat: 42, rBlend: 84 }, { x: -849, z: 639, rFlat: 34, rBlend: 64 },
    { x: 978, z: 33, rFlat: 40, rBlend: 72 }, { x: 798, z: -398, rFlat: 46, rBlend: 78 }, { x: 440, z: -950, rFlat: 40, rBlend: 90 },
    { x: -1614, z: 812, rFlat: 26, rBlend: 50 }, { x: -1721, z: 1307, rFlat: 34, rBlend: 60 }, { x: -1673, z: -859, rFlat: 26, rBlend: 50 },
    { x: 2652, z: -276, rFlat: 34, rBlend: 70 }, { x: -216, z: 2070, rFlat: 22, rBlend: 46 }, { x: -934, z: 4188, rFlat: 22, rBlend: 46 }, { x: -1085, z: 4224, rFlat: 34, rBlend: 64 },
    { x: 390, z: 4505, rFlat: 14, rBlend: 34 }, { x: 340, z: 4503, rFlat: 12, rBlend: 34, up: 15 }, { x: 443, z: 4792, rFlat: 12, rBlend: 32 }, { x: 430, z: 4744, rFlat: 12, rBlend: 34, up: 10 },
    { x: 2674, z: 7256, rFlat: 20, rBlend: 42 }, { x: 2684, z: 7206, rFlat: 14, rBlend: 36, up: 8 }, { x: -8522, z: -5407, rFlat: 18, rBlend: 40 }, { x: -8470, z: -5407, rFlat: 14, rBlend: 36, up: 12 },
    { x: 470, z: -4040, rFlat: 34, rBlend: 74 }, { x: 5868, z: -260, rFlat: 34, rBlend: 60 }, { x: -2322, z: -8618, rFlat: 34, rBlend: 64 }, { x: -3453, z: -10027, rFlat: 60, rBlend: 120 },
    { x: -4513, z: -4449, rFlat: 22, rBlend: 48 }, { x: -1860, z: -5880, rFlat: 20, rBlend: 48 },
  ],
};

// No ordinary house where a landmark or a walk-in shop stands
export const DALAT_CLEAR_ZONES = [
  [-78, 360, 62], [-150, 362, 48], [-10, 368, 50], [-379, 222, 26], [-937, -88, 22], [-945, -138, 24], [-905, -165, 24], [-868, -192, 22], [-849, 639, 24], [-849, 656, 20],
  [965, 12, 16], [996, 21, 13], [1008, 14, 9], [984, 2, 9], [1006, 40, 9], [978, 33, 18], [992, 55, 14], [770, -404, 15], [800, -395, 15], [830, -393, 13], [752, -408, 12], [440, -930, 70], [-1614, 812, 24], [-1721, 1307, 22], [-1745, 1307, 16], [-1697, 1307, 16], [-1673, -859, 21],
  [-1717, 1338, 20], [-1673, -830, 12], [-850, 672, 12], [955, 47, 16], [-1614, 834, 10], [-1085, 4252, 14],
  [2648, -283, 44], [-216, 2070, 24], [-934, 4188, 22], [-1085, 4224, 32], [-1060, 4612, 16], [364, 4504, 30], [436, 4768, 24], [456, 4298, 14], [2679, 7231, 34], [470, -4060, 52], [490, -3972, 12], [-16, -4050, 62],
  [5866, -262, 31], [-4513, -4449, 36], [-1860, -5880, 40], [-8138, -5565, 20], [-8496, -5407, 34], [-9110, -9330, 74], [-2322, -8618, 34], [-3453, -10027, 30], [12508, 6916, 12], [12980, 6720, 8], [13180, 6930, 8],
].map(([x, z, r]) => ({ x, z, r })).concat([ // walk-in shops
  [-964, -197, 7], [-397, 307, 7], [918, 60, 7], [-990, -60, 7], [-185, 308, 7], [-1001, -132, 7], [40, 345, 7], [-957, -52, 7], [-885, -74, 7], [-921, -123, 7],
].map(([x, z, r]) => ({ x, z, r })));

export const DALAT_FLORA_ZONES = [
  { x: -96, z: -539, r: 260, n: 60, kind: 'pine' },   // Đồi Cù
  { x: -1721, z: 1307, r: 140, n: 36, kind: 'pine' },  // Dinh III pine hill
  { x: -1673, z: -859, r: 110, n: 26, kind: 'pine' },  // Domaine pine hill
  { x: -1085, z: 4224, r: 125, n: 34, kind: 'pine' },  // Thiền viện Trúc Lâm pine hill
  { x: -1060, z: 4580, r: 72, n: 20, kind: 'pine' },      // Bờ thông Hồ Tuyền Lâm pier
  { x: 436, z: -1010, r: 130, n: 28, kind: 'cherry' },  // Vườn hoa TP cherry grove
  { x: -60, z: 262, r: 120, n: 18, kind: 'cherry' },     // Bờ nam Hồ Xuân Hương
];

export const DALAT_FLOWER_BEDS = [
  { x: -109, z: 262, r: 12, n: 14, colors: ['#ec88a6', '#86a8e7', '#f5c22c'] },
  { x: -1085, z: 4262, r: 16, n: 18, colors: ['#f2b824', '#ec88a6', '#ffd166', '#91eae4'] },
];
