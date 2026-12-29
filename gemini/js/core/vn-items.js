// Shared Vietnamese items & shop catalogs extensible by locality specialty items.
// Keeps common street-food, drink, wearables & lottery base consistent across every city.

export const BASE_VN_ITEMS = {
  nuoc: { n: 'Chai nước', p: 10000, pep: 15, hp: 25, like: 1, say: 'Đã khát!' },
  cafe: { n: 'Cà phê sữa đá', p: 25000, pep: 45, hp: 40, like: 2, say: 'Tỉnh như sáo!' },
  kem: { n: 'Kem', p: 20000, pep: 20, hp: 28, like: 2, say: 'Mát lạnh! Chảy hết tay rồi.' },
  banhmi: { n: 'Bánh mì', p: 25000, pep: 40, hp: 48, like: 2, say: 'No liền!' },
  trada: { n: 'Trà đá', p: 5000, pep: 12, hp: 18, like: 1, say: 'Mát rượi, quá đã!' },
  trasua: { n: 'Trà sữa trân châu', p: 30000, pep: 35, hp: 36, like: 2, say: 'Béo thơm, nhai vui miệng!' },
  duahau: { n: 'Dưa hấu', p: 45000, pep: 40, hp: 42, like: 2, say: 'Ngọt lịm!' },
  hoa: { n: 'Bó hoa', p: 40000, like: 3, say: 'Thơm ghê! Tặng ai đây ta?' },
  veso: { n: 'Tờ vé số', p: 10000, like: 1 },
  nonla: { n: 'Nón lá', p: 40000, like: 2, wear: ['hat', 'nonla'] },
  kinh: { n: 'Kính mát', p: 80000, like: 2, wear: ['glasses', 1] },
};

export const CITY_ITEMS = {
  vungtau: {
    nuocmia: { n: 'Nước mía', p: 15000, pep: 25, hp: 35, like: 1, say: 'Ngọt tới tận chân răng!' },
    banhkhot: { n: 'Dĩa bánh khọt', p: 50000, pep: 60, hp: 65, like: 3, say: 'Giòn rụm! Thêm dĩa nữa được không?' },
    banhtrung: { n: 'Bánh bông lan trứng muối', p: 60000, pep: 45, hp: 50, like: 3, say: 'Mềm xốp, mặn ngọt đủ cả.' },
  },
  dalat: {
    suadaunanh: { n: 'Sữa đậu nành nóng', p: 15000, pep: 30, hp: 38, like: 2, say: 'Ấm bụng giữa sương lạnh Đà Lạt!' },
    banhtrangnuong: { n: 'Bánh tráng nướng', p: 25000, pep: 42, hp: 52, like: 3, say: 'Giòn thơm mùi hành mỡ, đúng điệu phố núi!' },
    khoainuong: { n: 'Khoai lang nướng', p: 20000, pep: 35, hp: 46, like: 2, say: 'Nóng hổi, ngọt bùi vừa thổi vừa ăn.' },
    dautay: { n: 'Hộp dâu tây tươi', p: 65000, pep: 45, hp: 55, like: 3, say: 'Chua ngọt mọng nước, mới hái tại vườn!' },
    kembo: { n: 'Kem bơ Đà Lạt', p: 35000, pep: 32, hp: 40, like: 3, say: 'Béo mịn, mát lạnh quá trời!' },
    atiso: { n: 'Trà atisô', p: 25000, pep: 38, hp: 44, like: 2, say: 'Thanh mát, dễ chịu hẳn!' },
  },
};

export const BASE_SHOPS = {
  an: ['Quầy hàng', ['cafe', 'nuoc', 'banhmi', 'kem', 'trasua']],
  rong: ['Gánh hàng rong', ['kem', 'banhmi', 'duahau', 'hoa', 'nonla', 'kinh']],
  veso: ['Vé số chiều xổ', ['veso', 'nuoc']],
  tunuoc: ['Tủ nước tự động', ['nuoc', 'cafe', 'trada', 'trasua']],
  vianhe: ['Quán nước vỉa hè', ['cafe', 'nuoc', 'trada', 'kem', 'banhmi']],
};

export const CITY_SHOPS = {
  vungtau: {
    an: ['Quầy hàng', ['banhkhot', 'cafe', 'nuocmia', 'nuoc', 'banhmi', 'banhtrung', 'kem']],
    rong: ['Gánh hàng rong', ['nuocmia', 'kem', 'banhmi', 'duahau', 'hoa', 'nonla', 'kinh']],
    tunuoc: ['Tủ nước tự động', ['nuoc', 'nuocmia', 'cafe']],
    vianhe: ['Quán nước vỉa hè', ['nuocmia', 'cafe', 'nuoc', 'kem', 'banhmi']],
  },
  dalat: {
    an: ['Quầy đặc sản Đà Lạt', ['banhtrangnuong', 'suadaunanh', 'khoainuong', 'kembo', 'atiso', 'banhmi', 'cafe']],
    rong: ['Gánh hàng rong phố núi', ['suadaunanh', 'khoainuong', 'banhtrangnuong', 'dautay', 'hoa', 'nonla', 'kinh']],
    tunuoc: ['Tủ nước tự động', ['nuoc', 'cafe', 'atiso', 'suadaunanh']],
    vianhe: ['Quán nước ven hồ', ['suadaunanh', 'cafe', 'atiso', 'banhtrangnuong', 'khoainuong']],
    cafe: ['Quán cà phê Đà Lạt', ['cafe', 'atiso', 'suadaunanh', 'kembo', 'banhmi']],
    chợ: ['Sạp chợ Đà Lạt', ['dautay', 'atiso', 'banhtrangnuong', 'suadaunanh', 'khoainuong', 'hoa']],
  },
};

export function registerCityItems(cityId, items = {}, shops = {}) {
  CITY_ITEMS[cityId] = { ...(CITY_ITEMS[cityId] || {}), ...items };
  if (shops && Object.keys(shops).length) {
    CITY_SHOPS[cityId] = { ...(CITY_SHOPS[cityId] || {}), ...shops };
  }
}

export function getCityItems(cityId = 'vungtau') {
  return { ...BASE_VN_ITEMS, ...(CITY_ITEMS[cityId] || {}) };
}

export function getCityShops(cityId = 'vungtau') {
  return { ...BASE_SHOPS, ...(CITY_SHOPS[cityId] || {}) };
}
