// 6 nhân vật mặc định đa dạng hình thể (cao, gầy, mập, ốm, cân đối, tròn trịa) — dùng chung cho mọi địa phương.
// Trang phục & phụ kiện nâng cao được khóa ở màn tạo mới và mua thêm tại các cửa hàng trong game.
export const PRESETS = [
  {
    id: 'nam-cao', f: 0, n: 'Nam cao ráo', tag: 'Cao 1m88, sơ mi gọn',
    veh: { bike: { k: 'ga', c: '#3a3d42' }, car: { k: 'vf8', c: '#f4f0e4' } },
    look: { m: 'nam1', f: 0, build: 'vua', scale: 1.074, skin: '#dfae82', toc: 'gon', hairC: '#17120f', ao: 'somi', topC: '#cfe3f4', botC: '#586375', quan: 'dai', giay: 'dep', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nam-gay', f: 0, n: 'Nam gầy năng động', tag: 'Dáng gầy, đạp điện',
    veh: { bike: { k: 'dapdien', c: '#2c5da8' }, car: { k: 'vf3', c: '#f4f0e4' } },
    look: { m: 'nam6', f: 0, build: 'gay', scale: .943, skin: '#f0cba6', toc: 'ngoi', hairC: '#3a241a', ao: 'jean', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'dep', print: '', printC: '#ffd23f', hat: 'luoitrai', hatC: '#2f6f8f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nam-map', f: 0, n: 'Nam mập vui tính', tag: 'Dáng mập, thoải mái',
    veh: { bike: { k: 'cub', c: '#d98a1f' }, car: { k: 'nho', c: '#d98a1f' } },
    look: { m: 'nam3', f: 0, build: 'map', scale: .96, skin: '#c98e60', toc: 'gon', hairC: '#17120f', ao: '', topC: '#f7b118', botC: '#4f7040', quan: 'sot', giay: 'dep', print: '', printC: '#e8442e', hat: '', hatC: '#3c8d5f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-cao', f: 1, n: 'Nữ cao thanh lịch', tag: 'Cao 1m76, sơ mi kem',
    veh: { bike: { k: 'ga', c: '#f4f0e4' }, car: { k: 'vf8', c: '#2c5da8' } },
    look: { m: 'nu1', f: 1, build: 'vua', scale: 1.006, skin: '#f0cba6', toc: 'duoi', hairC: '#3a241a', ao: 'somi', topC: '#f3d9df', botC: '#5c4732', quan: 'dai', giay: 'dep', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-om', f: 1, n: 'Nữ ốm nhỏ nhắn', tag: 'Nhỏ nhắn 1m52, tóc bob',
    veh: { bike: { k: 'dapdien', c: '#e58aa0' }, car: { k: 'vf3', c: '#f4f0e4' } },
    look: { m: 'nu4', f: 1, build: 'gay', scale: .869, skin: '#f0cba6', toc: 'bob', hairC: '#17120f', ao: 'jean', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'dep', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-tron', f: 1, n: 'Nữ tròn trịa', tag: 'Đầy đặn, năng động',
    veh: { bike: { k: 'evo', c: '#6fb7b0' }, car: { k: 'vf3', c: '#6fb7b0' } },
    look: { m: 'nu5', f: 1, build: 'map', scale: .92, skin: '#dfae82', toc: 'duoi', hairC: '#3a241a', ao: '', topC: '#16b3a6', botC: '#f0dfbd', quan: 'sot', giay: 'dep', print: '', printC: '#ffd23f', hat: 'luoitrai', hatC: '#f4efe4', glasses: 0, bag: '', gear: [] },
  },
];

export const presetsOf = f => PRESETS.filter(p => p.f === f);
