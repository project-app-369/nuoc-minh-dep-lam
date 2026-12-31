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
  spawn: { x: 11, z: 278, a: 0, exact: true },
  terrainColors: ['#6f9660', '#5a8453', '#426846'],
  cherryRatio: 0.16,
  wallPalette: ['#f4e4c4', '#ebd0b0', '#e6dac8', '#dcc4af', '#f6eee0', '#ded3d0'],
  roofPalette: ['#c05336', '#a4432f', '#8d533c', '#746760', '#c86643'],
  terrainPads: [
    { x: 11, z: 321, rFlat: 46, rBlend: 84, elev: 5.0 },  // Quảng trường Lâm Viên khớp đường ven hồ
    { x: -839, z: -100, rFlat: 24, rBlend: 48 },           // Chợ Đà Lạt
    { x: -860, z: 575, rFlat: 22, rBlend: 44 },            // Nhà thờ Con Gà
    { x: 1056, z: -11, rFlat: 26, rBlend: 52 },            // Ga Đà Lạt
    { x: 1133, z: -310, rFlat: 34, rBlend: 66 },           // Cao đẳng Sư phạm
    { x: 359, z: -763, rFlat: 28, rBlend: 56 },            // Vườn hoa TP
    { x: -1612, z: 796, rFlat: 20, rBlend: 40 },           // Crazy House
    { x: -1742, z: 1305, rFlat: 24, rBlend: 48 },          // Dinh III (Bảo Đại)
    { x: -1590, z: -918, rFlat: 20, rBlend: 42 },          // Domaine de Marie
    { x: -1000, z: 1280, rFlat: 26, rBlend: 52 },          // Thiền viện Trúc Lâm
  ],
};

// Cleared of auto-generated Overture buildings where custom landmarks & walk-in venues stand
export const DALAT_CLEAR_ZONES = [
  { x: 11, z: 321, r: 68 },      // Quảng trường Lâm Viên (bao trọn cả khối GO!/Big C ngầm)
  { x: -512, z: 66, r: 24 },     // Thủy Tạ
  { x: -839, z: -100, r: 34 },   // Chợ Đà Lạt
  { x: -860, z: 575, r: 30 },    // Nhà thờ Con Gà
  { x: 1056, z: -11, r: 32 },    // Ga Đà Lạt + đầu máy hơi nước
  { x: 1133, z: -310, r: 38 },   // Cao đẳng Sư phạm Đà Lạt
  { x: 359, z: -763, r: 42 },    // Vườn hoa TP Đà Lạt
  { x: -1612, z: 796, r: 30 },   // Crazy House
  { x: -1742, z: 1305, r: 34 },  // Dinh III (Bảo Đại)
  { x: -1590, z: -918, r: 30 },  // Nhà thờ Domaine de Marie
  { x: -1000, z: 1280, r: 44 },  // Thiền viện Trúc Lâm
  { x: 300, z: 214, r: 28 },     // Hồ Tuyền Lâm scenic pier (bờ bắc Hồ Lắng)
  // Clear pads for walk-in venues (cafes, eateries, shops)
  { x: -790, z: -150, r: 16 },
  { x: -765, z: -135, r: 14 },
  { x: -810, z: -32, r: 14 },
  { x: -742, z: -85, r: 14 },
  { x: -72, z: 365, r: 14 },
  { x: 88, z: 332, r: 14 },
  { x: -468, z: 108, r: 14 },
  { x: 960, z: 12, r: 14 },
];

export const DALAT_FLORA_ZONES = [
  { x: -327, z: -509, r: 180, n: 45, kind: 'pine' },   // Đồi Cù
  { x: -1742, z: 1305, r: 140, n: 36, kind: 'pine' },  // Dinh III pine hill
  { x: -1590, z: -918, r: 110, n: 26, kind: 'pine' },  // Domaine pine hill
  { x: -1000, z: 1280, r: 125, n: 34, kind: 'pine' },  // Thiền viện Trúc Lâm pine hill
  { x: 300, z: 174, r: 72, n: 20, kind: 'pine' },      // Bờ thông Hồ Tuyền Lâm pier
  { x: 359, z: -763, r: 110, n: 28, kind: 'cherry' },  // Vườn hoa TP cherry grove
  { x: 42, z: 250, r: 90, n: 18, kind: 'cherry' },     // Bờ nam Hồ Xuân Hương
];

export const DALAT_FLOWER_BEDS = [
  { x: 359, z: -763, r: 28, n: 26, colors: ['#f2b824', '#86a8e7', '#ec88a6', '#ffd166', '#91eae4'] },
  { x: 11, z: 321, r: 44, n: 22, colors: ['#f5c22c', '#7ab0e8', '#f08aa8', '#fff2b0'] },
  { x: -109, z: 245, r: 18, n: 14, colors: ['#ec88a6', '#86a8e7', '#f5c22c'] },
  { x: -512, z: 66, r: 20, n: 14, colors: ['#ffd166', '#ec88a6', '#91eae4'] },
  { x: -1000, z: 1296, r: 24, n: 16, colors: ['#f2b824', '#ec88a6', '#ffd166', '#91eae4'] },
];
