// 10 preset characters for men (f: 0) and 10 for women (f: 1).
// Each preset combines a distinct body build, height, skin tone, hairstyle, outfit, and initial accessory (no neck scarves).
export const PRESETS = [
  // ---- Nam (10) ----
  {
    id: 'nam-bien', f: 0, n: 'Minh Biển', tag: 'Sóng biển, kính mát',
    look: { m: 'nam1', f: 0, build: 'vua', scale: .983, skin: '', toc: 'haimai', hairC: '#17120f', ao: 'jean', topC: '#0b8f9c', botC: '#f0dfbd', quan: 'dai', giay: 'trang', print: 'song', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 1, bag: '', gear: [] },
  },
  {
    id: 'nam-gym', f: 0, n: 'Hùng Gym', tag: 'Ba lỗ, ván lướt',
    look: { m: 'nam5', f: 0, build: 'cobap', scale: 1.029, skin: '#c98e60', toc: 'vuot', hairC: '#17120f', ao: 'bolo', topC: '#f4f1e8', botC: '#25407a', quan: 'sot', giay: 'dep', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['luot'] },
  },
  {
    id: 'nam-sv', f: 0, n: 'Tuấn Học sinh', tag: 'Đồng phục, ba lô',
    look: { m: 'nam6', f: 0, build: 'gay', scale: .983, skin: '#f0cba6', toc: 'ngoi', hairC: '#3a241a', ao: 'hocsinh', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '#1685c9', gear: [] },
  },
  {
    id: 'nam-street', f: 0, n: 'Bảo Phố', tag: 'Hoodie, tai nghe',
    look: { m: 'nam3', f: 0, build: 'vua', scale: 1.029, skin: '#dfae82', toc: 'xoan', hairC: '#3a241a', ao: 'hiphop', topC: '#f5b21a', botC: '#23252e', quan: 'rong', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#22252b', glasses: 0, bag: '', gear: ['tainghe'] },
  },
  {
    id: 'nam-dulich', f: 0, n: 'Khải Du lịch', tag: 'Áo hoa, mũ tai bèo',
    look: { m: 'nam1', f: 0, build: 'dam', scale: .983, skin: '#c98e60', toc: 'gon', hairC: '#17120f', ao: 'sot', topC: '#e8442e', botC: '#d9bf8c', quan: 'sot', giay: 'trang', print: 'hoa', printC: '#fff6e0', hat: 'taibeo', hatC: '#3c8d5f', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nam-phuot', f: 0, n: 'Phong Phượt', tag: 'Sơ mi, mũ bảo hiểm',
    look: { m: 'nam5', f: 0, build: 'vua', scale: 1.086, skin: '#dfae82', toc: 'mai', hairC: '#6b4128', ao: 'somi', topC: '#cfe3f4', botC: '#2b3040', quan: 'dai', giay: 'den', print: '', printC: '#ffd23f', hat: 'baohiem', hatC: '#d8342b', glasses: 1, bag: '', gear: [] },
  },
  {
    id: 'nam-nhac', f: 0, n: 'Nam Nhạc công', tag: 'Quần lửng, ghi ta',
    look: { m: 'nam3', f: 0, build: 'gay', scale: .983, skin: '#f0cba6', toc: 'tai', hairC: '#3a241a', ao: 'lung', topC: '#1f8f7d', botC: '#6b5a3c', quan: 'lung', giay: 'dep', print: 'soc', printC: '#fff6e0', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['guitar'] },
  },
  {
    id: 'nam-codo', f: 0, n: 'Tài Thể thao', tag: 'Áo cờ đỏ, mũ lưỡi trai',
    look: { m: 'nam6', f: 0, build: 'cobap', scale: 1.029, skin: '#a56f47', toc: 'cua', hairC: '#17120f', ao: 'codo', topC: '#da1f16', botC: '#2b5c9c', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: 'luoitrai', hatC: '#22252b', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nam-cau', f: 0, n: 'Hòa Vui tính', tag: 'Áo ca rô, cần câu',
    look: { m: 'nam1', f: 0, build: 'map', scale: .943, skin: '#c98e60', toc: 'dau', hairC: '#17120f', ao: 'sot', topC: '#f7b118', botC: '#4f7040', quan: 'sot', giay: 'dep', print: 'caro', printC: '#0d3b66', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['cancau'] },
  },
  {
    id: 'nam-bac', f: 0, n: 'Bác Năm', tag: 'Bà ba, nón lá',
    look: { m: 'ong1', f: 0, build: 'dam', scale: .943, skin: '#a56f47', toc: 'thua', hairC: '#a9a8a4', ao: 'baba', topC: '#3a2f2c', botC: '#1c1d24', quan: '', giay: 'dep', print: '', printC: '#fff6e0', hat: 'nonla', hatC: '#f4efe4', glasses: 0, bag: '', gear: ['rau'] },
  },

  // ---- Nữ (10) ----
  {
    id: 'nu-aodai', f: 1, n: 'Lan Áo dài', tag: 'Áo dài, nón lá',
    look: { m: 'nu4', f: 1, build: 'gay', scale: .943, skin: '#f0cba6', toc: 'suon', hairC: '#17120f', ao: 'aodai', topC: '#e4316b', botC: '#fff8ea', quan: '', giay: '', print: 'hoa', printC: '#fff6e0', hat: 'nonla', hatC: '#f4efe4', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-bien', f: 1, n: 'Vy Biển xanh', tag: 'Sóng biển, vòng hoa',
    look: { m: 'nu5', f: 1, build: 'vua', scale: .903, skin: '', toc: 'bob', hairC: '#3a241a', ao: 'sot', topC: '#16b3a6', botC: '#f0dfbd', quan: 'sot', giay: 'trang', print: 'song', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['vonghoa'] },
  },
  {
    id: 'nu-nangdong', f: 1, n: 'Thảo Năng động', tag: 'Hoodie hồng, ba lô',
    look: { m: 'nu6', f: 1, build: 'vua', scale: .943, skin: '#dfae82', toc: 'duoi', hairC: '#6b4128', ao: 'hiphop', topC: '#f0567d', botC: '#23252e', quan: 'rong', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '#f2692b', gear: [] },
  },
  {
    id: 'nu-hocsinh', f: 1, n: 'My Học sinh', tag: 'Đồng phục, ba lô vàng',
    look: { m: 'nu4', f: 1, build: 'gay', scale: .903, skin: '#f0cba6', toc: 'nua', hairC: '#17120f', ao: 'hocsinh', topC: '#fffaf0', botC: '#22408f', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '#f7b118', gear: [] },
  },
  {
    id: 'nu-caphe', f: 1, n: 'Châu Cà phê', tag: 'Sơ mi, kính mát',
    look: { m: 'nu1', f: 1, build: 'dam', scale: .943, skin: '#dfae82', toc: 'song', hairC: '#6b4128', ao: 'somi', topC: '#f3d9df', botC: '#8a6a45', quan: 'dai', giay: 'nau', print: '', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 1, bag: '', gear: [] },
  },
  {
    id: 'nu-phobien', f: 1, n: 'Ngọc Phố biển', tag: 'Áo cờ đỏ, mũ lưỡi trai',
    look: { m: 'nu5', f: 1, build: 'vua', scale: .983, skin: '#c98e60', toc: 'tem', hairC: '#7b2f2a', ao: 'codo', topC: '#da1f16', botC: '#2b5c9c', quan: 'dai', giay: 'trang', print: '', printC: '#ffd23f', hat: 'luoitrai', hatC: '#f4efe4', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-nhac', f: 1, n: 'Trang Nhạc sĩ', tag: 'Quần lửng, ghi ta',
    look: { m: 'nu6', f: 1, build: 'cobap', scale: .943, skin: '#a56f47', toc: 'vai', hairC: '#17120f', ao: 'lung', topC: '#25399a', botC: '#c4543a', quan: 'lung', giay: 'do', print: 'sao', printC: '#ffd23f', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['guitar'] },
  },
  {
    id: 'nu-diudang', f: 1, n: 'Hân Dịu dàng', tag: 'Bà ba xanh, kính tim',
    look: { m: 'nu1', f: 1, build: 'gay', scale: .857, skin: '#f0cba6', toc: 'tet', hairC: '#3a241a', ao: 'baba', topC: '#1f7a6a', botC: '#1c1d24', quan: '', giay: 'dep', print: 'bi', printC: '#fff6e0', hat: '', hatC: '#2f6f8f', glasses: 0, bag: '', gear: ['kinhtim'] },
  },
  {
    id: 'nu-tuoivui', f: 1, n: 'Hương Tươi vui', tag: 'Đồ bộ, mũ tai bèo',
    look: { m: 'nu4', f: 1, build: 'map', scale: .903, skin: '#dfae82', toc: 'kep', hairC: '#3a241a', ao: 'bo', topC: '#9447a8', botC: '#9447a8', quan: '', giay: 'dep', print: 'hoa', printC: '#fff1d6', hat: 'taibeo', hatC: '#f0b429', glasses: 0, bag: '', gear: [] },
  },
  {
    id: 'nu-cotu', f: 1, n: 'Cô Tư', tag: 'Bà ba tím, nón lá',
    look: { m: 'ba1', f: 1, build: 'dam', scale: .857, skin: '#c98e60', toc: 'bui', hairC: '#a9a8a4', ao: 'baba', topC: '#7a3fa0', botC: '#1c1d24', quan: '', giay: 'dep', print: '', printC: '#fff6e0', hat: 'nonla', hatC: '#f4efe4', glasses: 1, bag: '', gear: [] },
  },
];

export const presetsOf = f => PRESETS.filter(p => p.f === f);
