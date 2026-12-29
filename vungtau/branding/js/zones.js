// What is known about real places, district by district: from open map data and written sources, never traced from commercial maps.
// Streets whose power and phone lines run underground (Báo Xây dựng, 2023, plus the seafront avenue).
export const BURIED = /(Ba Cu|Trưng Trắc|Trưng Nhị|Lê Văn Tám|Thống Nhất|Hoàng Hoa Thám|Lê Hồng Phong|Nguyễn Thái Học|Nguyễn An Ninh|Võ Thị Sáu|Lê Lợi|Nguyễn Văn Trỗi|Trương Công Định|Phan Chu Trinh|Thùy Vân|Quang Trung)$/;

// How single buildings look: [x, z, radius or name, { wall colour, front, roof: 0 flat 1 clay tile, n: name, trim, and parts: arc arcade, balc balconies, fins sun screens, corn cornice, hip sloping tiles round the edge, blue: glass bands }]
// Colours, floors and age come from written descriptions; the arrangement of balconies and columns is our own drawing.
const LOOKS = [
  // Bãi Trước
  ['Fusion Suites Vung Tau', { col: '#f4f8f6', st: 'glass', trim: '#7fd0c2', balc: 1, corn: 1 }], ['Vung Tau P&T', { col: '#dfe6ea', st: 'glass' }], ['Lam Son Square', { col: '#e6e2d8', st: 'tower' }], ['Rex', { col: '#f3ead2', st: 'door', trim: '#c9a56a', fins: 1, balc: 1, corn: 1, n: 'Khách sạn Rex' }], [[122, 174, 14], { col: '#f6ecd6', st: 'door', trim: '#e0c39a', balc: 1, arc: 1, corn: 1, n: 'Khách sạn Palace' }], [[-8, -260, 10], { col: '#e9f0f2', st: 'window', trim: '#3f86ab', balc: 1, corn: 1, n: 'Khách sạn Pacific' }], ['Royal Hotel', { col: '#f2e3c2', st: 'door', trim: '#a8643c', balc: 1, corn: 1 }], ['Mường Thanh Hotel', { col: '#f0dcae', st: 'window', trim: '#9a5b34', fins: 1, corn: 1 }], ['Cao ốc Sen Biển', { col: '#dfe9ee', st: 'tower' }], ['Kim Minh Plaza', { col: '#e8e4da', st: 'tower' }], ['Petrosetco', { col: '#e9edf0', st: 'glass' }],
  [[64, 110, 12], { col: '#f5e6bf', st: 'shutter', roof: 1, trim: '#fffaf0', arc: 1, balc: 3, corn: 1, hip: 1, n: 'Grand Hotel' }], [[75, 85, 65], { col: '#f5e6bf', st: 'shutter', roof: 1, trim: '#fffaf0', arc: 1, corn: 1, hip: 1 }], // Grand Hotel: French colonial, shutters and clay tiles
  [[165, 262, 26], { col: '#f1e2bf', st: 'shutter', roof: 1, trim: '#fffaf0', arc: 1, corn: 1, hip: 1 }], // Hôtel D'Melin: Indochine style
];
export function lookAt(x, z, name) { for (const [k, v] of LOOKS) if (typeof k === 'string' ? k === name : Math.hypot(x - k[0], z - k[1]) < k[2]) return v; return null; }
