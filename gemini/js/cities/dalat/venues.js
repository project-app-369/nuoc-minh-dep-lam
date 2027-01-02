// Đà Lạt walk-in venues powered by core/vn-venues.js:
// - Chợ Đà Lạt (walk-in traditional market with 6 specialty stalls)
// - Quán Cà phê Đà Lạt (Tùng Coffee, Cafe Thủy Tạ, Cafe Đồi Thông — walk-in!)
// - Quán Ăn đặc sản Đà Lạt (Bánh căn, Lẩu gà lá é, Bánh ướt lòng gà, Nem nướng)
// - Cửa hàng Đà Lạt (Tiệm Đồ Len & Áo Ấm, Tiệm Tóc Phố Núi, Siêu Thị Mini — wired straight to Shop!)
export function buildDaLatVenues() {
  return [
    // Walk-in Traditional Market: Chợ Đà Lạt (attached to the real Chợ Đà Lạt building front)
    {
      id: 'cho-da-lat',
      kind: 'market',
      name: 'Chợ Đà Lạt',
      x: -905, z: -160, doorX: -931, doorZ: -113, radius: 5.5,
      wallColor: '#f3dfb2', postColor: '#3a6658',
      stalls: [
        { kind: 'trai', name: 'DÂU TÂY TƯƠI', item: 'dautay', price: 65000, hp: 55, vendor: 'Cô bán dâu', say: ['Dâu tây hái sáng nay, ngọt mọng lắm con ơi!'] },
        { kind: 'kho', name: 'TRÀ & BÔNG ATISÔ', item: 'atiso', price: 25000, hp: 44, vendor: 'Chú bán atisô', say: ['Trà atisô thanh mát, uống ấm cả người!'] },
        { kind: 'ao', name: 'ĐỒ LEN PHỐ NÚI', shop: 'do', vendor: 'Cô chủ sạp len', say: ['Áo len, áo khoác phao đủ màu, vô thử đi bạn!'] },
        { kind: 'rau', name: 'RAU CỦ ĐÀ LẠT', item: 'khoainuong', price: 20000, hp: 46, vendor: 'Dì bán rau', say: ['Khoai mật nướng than hồng, ăn là ghiền liền!'] },
        { kind: 'an', name: 'BÁNH TRÁNG NƯỚNG', item: 'banhtrangnuong', price: 25000, hp: 52, vendor: 'Chị bán chợ đêm', say: ['Bánh tráng nướng giòn rụm kèm sữa đậu nành nóng!'] },
        { kind: 'hoa', name: 'HOA CẨM TÚ CẦU', item: 'hoa', price: 40000, hp: 0, vendor: 'Chị bán hoa', say: ['Cẩm tú cầu mới cắt còn đọng sương nè!'] },
      ],
    },
    // Walk-in Cafes
    {
      id: 'cafe-tung', kind: 'cafe', name: 'Tùng Coffee Khu Hòa Bình',
      x: -964, z: -197, a: -1.57, wall: '#e8d7bc', trim: '#4b311d', acc: '#2d5c48',
      barista: 'Chú pha phin', item: 'cafe', price: 25000, hp: 45,
      orderLabel: 'Uống cà phê phin nóng (25.000đ)',
      drinkSay: 'Đậm vị cà phê phố núi, ngồi nghe nhạc xưa thích ghê!',
      say: ['Mời bạn ly cà phê phin đậm đà giữa sương Đà Lạt!'],
    },
    {
      id: 'cafe-thuyta', kind: 'cafe', name: 'Cafe Thủy Tạ ven hồ',
      x: -397, z: 307, a: 1.37, wall: '#f6f3ec', trim: '#2e6150', acc: '#3c7f68',
      barista: 'Bạn pha chế', item: 'atiso', price: 30000, hp: 48,
      orderLabel: 'Gọi trà atisô nóng (30.000đ)',
      drinkSay: 'Ngắm mặt Hồ Xuân Hương bên ly trà atisô ấm áp!',
    },
    {
      id: 'cafe-doithong', kind: 'cafe', name: 'Cafe Đồi Thông',
      x: 918, z: 60, a: -1.37, wall: '#dcc8aa', trim: '#593b24', acc: '#346346',
      barista: 'Anh chủ quán', item: 'suadaunanh', price: 20000, hp: 42,
      orderLabel: 'Gọi sữa đậu nành nóng (20.000đ)',
      drinkSay: 'Vị sữa đậu nành nóng thơm lừng giữa đồi thông!',
    },
    // Open-front Vietnamese Eateries
    {
      id: 'an-banhcan', kind: 'eatery', name: 'Bánh căn Đà Lạt',
      x: -990, z: -60, a: -1.18, acc: '#d45136', trim: '#8f2e1f',
      item: 'banhtrangnuong', price: 35000, hp: 60,
      orderLabel: 'Ăn phần bánh căn nóng', say: 'Bánh căn xíu mại nóng hổi, ấm lòng quá trời!',
    },
    {
      id: 'an-lauga', kind: 'eatery', name: 'Lẩu gà lá é Tao Ngộ',
      x: -185, z: 308, a: 3.14, acc: '#2d7a52', trim: '#1f5438',
      item: 'khoainuong', price: 65000, hp: 85,
      orderLabel: 'Thưởng thức lẩu gà lá é', say: 'Nước lẩu cay nồng lá é, xua tan cái lạnh phố núi!',
    },
    {
      id: 'an-banhuot', kind: 'eatery', name: 'Bánh ướt lòng gà',
      x: -1001, z: -132, a: -1.96, acc: '#e08b24', trim: '#9e5614',
      item: 'banhmi', price: 40000, hp: 65,
      orderLabel: 'Ăn tô bánh ướt lòng gà', say: 'Dẻo mềm đậm đà, đúng món trưa Đà Lạt!',
    },
    {
      id: 'an-nemnuong', kind: 'eatery', name: 'Nem nướng Đà Lạt',
      x: 40, z: 345, a: 0.2, acc: '#c94332', trim: '#8c281b',
      item: 'kembo', price: 45000, hp: 68,
      orderLabel: 'Ăn phần nem nướng cuốn', say: 'Nước chấm sánh béo, rau tươi giòn rụm!',
    },
    // Walk-in Shops wired straight to Shop (shop.js)
    {
      id: 'shop-dolen', kind: 'shop', k: 'do', name: 'Tiệm Đồ Len & Áo Ấm',
      x: -957, z: -52, a: 0.39, wall: '#f6ead9', trim: '#6b3e4c', acc: '#b85a6a',
      seller: 'Chị chủ tiệm len',
    },
    {
      id: 'shop-toc', kind: 'shop', k: 'toc', name: 'Tiệm Tóc Phố Núi',
      x: -885, z: -74, a: -1.96, wall: '#ece7e0', trim: '#2c4257', acc: '#d98a4a',
      seller: 'Anh thợ tóc',
    },
    {
      id: 'shop-sieu', kind: 'shop', k: 'sieu', name: 'Siêu Thị Mini Hòa Bình',
      x: -921, z: -123, a: 0.79, wall: '#f3f1eb', trim: '#1f6e5c', acc: '#e8a230',
      seller: 'Thu ngân',
    },
  ];
}
