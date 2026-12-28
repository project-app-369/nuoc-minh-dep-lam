// 10 signature style presets for men (f: 0) and 10 for women (f: 1):
// Học sinh gầy, Công sở vừa vặn, Rapper khỏe khắn, Rocker bụi bặm, Sinh viên vừa,
// Gymer cơ bắp, Béo tham ăn, Cụ già nhỏ xíu, Doanh nhân thành đạt, Cute tròn trịa.
// Each preset pairs a distinct build, height, hairstyle, outfit, shoes, accessories, and bike/car.
export const PRESETS = [
  // ---- Nam (10) ----
  {
    id: 'nam-hocsinh', f: 0, n: 'Học sinh gầy', tag: 'Đồng phục, ba lô, đạp điện',
    veh: { bike: { k: 'dapdien', c: '#2c5da8' }, car: { k: 'vf3', c: '#f4f0e4' } },
    look: { m: 'nam6', f: 0, build: 'gay', scale: .943, skin: '#f0cba6', toc: 'ngoi', hairC: '#2a1d17', ao: 'hocsinh', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '#1685c9', gear: [] },
  },
  {
    id: 'nam-congso', f: 0, n: 'Công sở vừa vặn', tag: 'Sơ mi, quần xám, xe ga',
    veh: { bike: { k: 'ga', c: '#3a3d42' }, car: { k: 'vf8', c: '#f4f0e4' } },
    look: { m: 'nam1', f: 0, build: 'vua', scale: .983, skin: '#dfae82', toc: 'gon', hairC: '#17120f', ao: 'somi', topC: '#cfe3f4', botC: '#586375', quan: 'dai', giay: 'den', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 1, bag: '', gear: [] },
  },
  {
    id: 'nam-rapper', f: 0, n: 'Rapper khỏe khắn', tag: 'Hoodie, dây vàng, micro',
    veh: { bike: { k: 'con', c: '#d98a1f' }, car: { k: 'suv', c: '#3a3d42' } },
    look: { m: 'nam3', f: 0, build: 'cobap', scale: 1.029, skin: '#c98e60', toc: 'cua', hairC: '#17120f', ao: 'hiphop', topC: '#22252b', botC: '#1f232c', quan: 'rong', giay: 'trang', print: 'sao', printC: '#ffd23f', hat: '', hatC: '#22252b', glasses: 0, bag: '', gear: ['tainghe', 'daychuyen', 'mic'] },
  },
  {
    id: 'nam-rocker', f: 0, n: 'Rocker bụi bặm', tag: 'Mào gà, kính 8 bit, ghi ta',
    veh: { bike: { k: 'con', c: '#c8232c' }, car: { k: 'bantai', c: '#3a3d42' } },
    look: { m: 'nam5', f: 0, build: 'vua', scale: 1.029, skin: '#dfae82', toc: '', hairC: '#17120f', ao: 'jean', topC: '#1d2026', botC: '#262a33', quan: 'dai', giay: 'den', print: 'sao', printC: '#e8442e', hat: '', hatC: '#22252b', glasses: 0, bag: '', gear: ['mohican', 'kinhpixel', 'guitar'] },
  },
  {
    id: 'nam-sinhvien', f: 0, n: 'Sinh viên vừa', tag: 'Quần lửng, mũ lưỡi trai',
    veh: { bike: { k: 'so', c: '#3f7f6b' }, car: { k: 'nho', c: '#6fb7b0' } },
    look: { m: 'nam1', f: 0, build: 'vua', scale: .983, skin: '#dfae82', toc: 'haimai', hairC: '#3a241a', ao: 'sot', topC: '#1685c9', botC: '#8a6a45', quan: 'lung', giay: 'trang', print: 'song', printC: '#ffd23f', hat: 'luoitrai', hatC: '#2f6f8f', glasses: 0, bag: '#f2692b', gear: [] },
  },
  {
    id: 'nam-gymer', f: 0, n: 'Gymer cơ bắp', tag: 'Ba lỗ, giày đỏ, tai nghe',
    veh: { bike: { k: 'con', c: '#3a3d42' }, car: { k: 'bantai', c: '#c8232c' } },
    look: { m: 'nam5', f: 0, build: 'cobap', scale: 1.06, skin: '#a56f47', toc: 'vuot', hairC: '#17120f', ao: 'bolo', topC: '#262a33', botC: '#3a3d42', quan: 'sot', giay: 'do', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['tainghe'] },
  },
  {
    id: 'nam-beo', f: 0, n: 'Béo tham ăn', tag: 'Áo hoa, tai bèo, kem to',
    veh: { bike: { k: 'cub', c: '#d98a1f' }, car: { k: 'nho', c: '#d98a1f' } },
    look: { m: 'nam1', f: 0, build: 'map', scale: .943, skin: '#c98e60', toc: 'dau', hairC: '#17120f', ao: 'sot', topC: '#f7b118', botC: '#4f7040', quan: 'sot', giay: 'dep', print: 'hoa', printC: '#e8442e', hat: 'taibeo', hatC: '#3c8d5f', glasses: 0, bag: '', gear: ['kem'] },
  },
  {
    id: 'nam-cugia', f: 0, n: 'Cụ già nhỏ xíu', tag: 'Bà ba, nón lá, gậy chống',
    veh: { bike: { k: 'cub', c: '#3f7f6b' }, car: { k: 'nho', c: '#f4f0e4' } },
    look: { m: 'ong1', f: 0, build: 'gay', scale: .82, old: 1, skin: '#a56f47', toc: 'thua', hairC: '#a9a8a4', ao: 'baba', topC: '#5f4638', botC: '#1c1d24', quan: '', giay: 'dep', print: '', printC: '#fff6e0', hat: 'nonla', hatC: '#f4efe4', glasses: 1, bag: '', cane: 1, gear: ['rau'] },
  },
  {
    id: 'nam-doanhnhan', f: 0, n: 'Doanh nhân thành đạt', tag: 'Vest gọn, dây vàng, mui trần',
    veh: { bike: { k: 'ga', c: '#f4f0e4' }, car: { k: 'mui', c: '#c8232c' } },
    look: { m: 'nam6', f: 0, build: 'vua', scale: 1.029, skin: '#f0cba6', toc: 'mai', hairC: '#17120f', ao: 'somi', topC: '#23334e', botC: '#181c24', quan: 'dai', giay: 'den', print: '', printC: '#ffd23f', hat: '', hatC: '#22252b', glasses: 1, bag: '', gear: ['daychuyen'] },
  },
  {
    id: 'nam-cute', f: 0, n: 'Cute tròn trịa', tag: 'Pastel, tai mèo, chùm bóng',
    veh: { bike: { k: 'evo', c: '#6fb7b0' }, car: { k: 'vf3', c: '#6fb7b0' } },
    look: { m: 'nam3', f: 0, build: 'dam', scale: .88, skin: '#f0cba6', toc: 'xoan', hairC: '#6b4128', ao: 'hiphop', topC: '#8fd8ee', botC: '#f0dfbd', quan: 'sot', giay: 'trang', print: 'bi', printC: '#fff6e0', hat: '', hatC: '#f4efe4', glasses: 0, bag: '', gear: ['taimeo', 'bong'] },
  },

  // ---- Nữ (10) ----
  {
    id: 'nu-hocsinh', f: 1, n: 'Học sinh gầy', tag: 'Đồng phục, ba lô vàng',
    veh: { bike: { k: 'dapdien', c: '#e58aa0' }, car: { k: 'vf3', c: '#f4f0e4' } },
    look: { m: 'nu4', f: 1, build: 'gay', scale: .89, skin: '#f0cba6', toc: 'nua', hairC: '#17120f', ao: 'hocsinh', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '#f7b118', gear: [] },
  },
  {
    id: 'nu-congso', f: 1, n: 'Công sở vừa vặn', tag: 'Sơ mi kem, kính, giày nâu',
    veh: { bike: { k: 'ga', c: '#f4f0e4' }, car: { k: 'vf8', c: '#2c5da8' } },
    look: { m: 'nu1', f: 1, build: 'vua', scale: .93, skin: '#dfae82', toc: 'bui', hairC: '#3a241a', ao: 'somi', topC: '#f3d9df', botC: '#5c4732', quan: 'dai', giay: 'nau', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 1, bag: '', gear: [] },
  },
  {
    id: 'nu-rapper', f: 1, n: 'Rapper khỏe khắn', tag: 'Hoodie đỏ, dây vàng, micro',
    veh: { bike: { k: 'con', c: '#c8232c' }, car: { k: 'suv', c: '#3a3d42' } },
    look: { m: 'nu6', f: 1, build: 'cobap', scale: .96, skin: '#c98e60', toc: 'duoi', hairC: '#17120f', ao: 'hiphop', topC: '#b82532', botC: '#1f232c', quan: 'rong', giay: 'trang', print: 'sao', printC: '#ffd23f', hat: '', hatC: '#22252b', glasses: 0, bag: '', gear: ['tainghe', 'daychuyen', 'mic'] },
  },
  {
    id: 'nu-rocker', f: 1, n: 'Rocker bụi bặm', tag: 'Tóc tém, kính 8 bit, ghi ta',
    veh: { bike: { k: 'con', c: '#3a3d42' }, car: { k: 'bantai', c: '#3a3d42' } },
    look: { m: 'nu5', f: 1, build: 'vua', scale: .96, skin: '#dfae82', toc: 'tem', hairC: '#7b2f2a', ao: 'jean', topC: '#1d2026', botC: '#262a33', quan: 'dai', giay: 'den', print: 'sao', printC: '#e8442e', hat: '', hatC: '#22252b', glasses: 0, bag: '', gear: ['kinhpixel', 'guitar'] },
  },
  {
    id: 'nu-sinhvien', f: 1, n: 'Sinh viên vừa', tag: 'Quần sọt, mũ lưỡi trai',
    veh: { bike: { k: 'so', c: '#2c5da8' }, car: { k: 'nho', c: '#f4f0e4' } },
    look: { m: 'nu5', f: 1, build: 'vua', scale: .93, skin: '#dfae82', toc: 'bob', hairC: '#3a241a', ao: 'sot', topC: '#16b3a6', botC: '#f0dfbd', quan: 'sot', giay: 'trang', print: 'song', printC: '#ffd23f', hat: 'luoitrai', hatC: '#f4efe4', glasses: 0, bag: '#1685c9', gear: [] },
  },
  {
    id: 'nu-gymer', f: 1, n: 'Gymer cơ bắp', tag: 'Ba lỗ, giày đỏ, tai nghe',
    veh: { bike: { k: 'con', c: '#e58aa0' }, car: { k: 'bantai', c: '#3f7f6b' } },
    look: { m: 'nu6', f: 1, build: 'cobap', scale: .98, skin: '#a56f47', toc: 'duoi', hairC: '#17120f', ao: 'bolo', topC: '#f0567d', botC: '#23252e', quan: 'sot', giay: 'do', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['tainghe'] },
  },
  {
    id: 'nu-beo', f: 1, n: 'Béo tham ăn', tag: 'Đồ bộ hoa, tai bèo, kem to',
    veh: { bike: { k: 'cub', c: '#e58aa0' }, car: { k: 'nho', c: '#d98a1f' } },
    look: { m: 'nu4', f: 1, build: 'map', scale: .9, skin: '#dfae82', toc: 'kep', hairC: '#3a241a', ao: 'bo', topC: '#9447a8', botC: '#9447a8', quan: '', giay: 'dep', print: 'hoa', printC: '#fff1d6', hat: 'taibeo', hatC: '#f0b429', glasses: 0, bag: '', gear: ['kem'] },
  },
  {
    id: 'nu-cugia', f: 1, n: 'Cụ già nhỏ xíu', tag: 'Bà ba tím, nón lá, gậy chống',
    veh: { bike: { k: 'cub', c: '#3f7f6b' }, car: { k: 'nho', c: '#f4f0e4' } },
    look: { m: 'ba1', f: 1, build: 'gay', scale: .82, old: 1, skin: '#c98e60', toc: 'bui', hairC: '#a9a8a4', ao: 'baba', topC: '#7a3fa0', botC: '#1c1d24', quan: '', giay: 'dep', print: '', printC: '#fff6e0', hat: 'nonla', hatC: '#f4efe4', glasses: 1, bag: '', cane: 1, gear: [] },
  },
  {
    id: 'nu-doanhnhan', f: 1, n: 'Doanh nhân thành đạt', tag: 'Navy thanh lịch, VF8',
    veh: { bike: { k: 'ga', c: '#c8232c' }, car: { k: 'vf8', c: '#3a3d42' } },
    look: { m: 'nu1', f: 1, build: 'vua', scale: .96, skin: '#f0cba6', toc: 'song', hairC: '#6b4128', ao: 'somi', topC: '#23334e', botC: '#181c24', quan: 'dai', giay: 'den', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 1, bag: '', gear: ['daychuyen'] },
  },
  {
    id: 'nu-cute', f: 1, n: 'Cute tròn trịa', tag: 'Hồng phấn, tai mèo, chùm bóng',
    veh: { bike: { k: 'evo', c: '#e58aa0' }, car: { k: 'vf3', c: '#e58aa0' } },
    look: { m: 'nu4', f: 1, build: 'map', scale: .85, skin: '#f0cba6', toc: 'tet', hairC: '#6b4128', ao: 'bo', topC: '#f7a6be', botC: '#f7a6be', quan: '', giay: 'trang', print: 'bi', printC: '#fff6e0', hat: '', hatC: '#f4efe4', glasses: 0, bag: '', gear: ['taimeo', 'bong'] },
  },
];

export const presetsOf = f => PRESETS.filter(p => p.f === f);
