// Hộ chiếu Đà Lạt: đóng dấu 32 địa danh thật kèm bài giới thiệu ngắn có trích nguồn mở.
// Lưu tiến độ cục bộ theo khóa dalat.visited; không gắn voucher hay hiện vật thật.
// Tuân thủ 2-specs.md: nút "Chỉ đường" mở bản đồ ghim mục tiêu; "Đến ngay" chỉ dành cho Premium.

export const DALAT_STORIES = {
  'lam-vien': {
    text: 'Quảng trường Lâm Viên nằm sát bờ nam Hồ Xuân Hương, nổi bật với hai công trình kính hình Nụ hoa Atiso và Bông hoa Dã Quỳ — điểm hẹn chụp hình, ăn vặt hàng rong và chụp ảnh cùng cún bông quen thuộc của du khách.',
    src: 'Wikipedia — Đà Lạt',
  },
  'ho-xuan-huong': {
    text: 'Hồ Xuân Hương là trái tim của Đà Lạt ở cao độ khoảng 1.478 m, rộng hơn 32 ha, chu vi đường ven hồ chừng 5 km. Hình thành từ đập ngăn suối Cam Ly năm 1919–1935, nơi đây được xếp hạng danh thắng quốc gia năm 1988.',
    src: 'Wikipedia — Xuân Hương Lake',
  },
  'thuy-ta': {
    text: 'Thủy Tạ là công trình kiến trúc trắng nằm trên mỏm đất nhô ra bờ tây Hồ Xuân Hương, mang dáng dấp cổ điển hài hòa với mặt nước và rặng thông xanh.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'cho-da-lat': {
    text: 'Chợ Đà Lạt gắn liền với Khu Hòa Bình và những bậc thang đặc trưng. Buổi tối quanh chợ nhộn nhịp không khí chợ đêm với bánh tráng nướng, sữa đậu nành nóng, khoai lang mật nướng và hoa tươi cao nguyên.',
    src: 'Wikipedia — Đà Lạt',
  },
  'nha-tho-con-ga': {
    text: 'Nhà thờ Chính tòa Đà Lạt (quen gọi Nhà thờ Con Gà) mang tông tường hồng đất, tháp chuông cao nổi bật trên đồi nhìn về trung tâm thành phố, trên đỉnh gắn tượng gà trống kim loại.',
    src: 'Wikipedia — Đà Lạt Cathedral',
  },
  'doi-cu': {
    text: 'Đồi Cù là mảng đồi cỏ xanh rộng lớn phía bắc Hồ Xuân Hương, xen kẽ những hàng thông lâu năm, là nơi ngắm sương sớm và nắng chiều dịu nhẹ trên thành phố.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'vuon-hoa-tp': {
    text: 'Vườn hoa Thành phố Đà Lạt nằm ở phía đông bắc hồ, quy tụ hàng trăm loài hoa đặc trưng vùng khí hậu ôn đới như cẩm tú cầu, lan, hồng và hoa dã quỳ theo mùa.',
    src: 'Cổng thông tin du lịch Việt Nam',
  },
  'ga-da-lat': {
    text: 'Ga Đà Lạt nổi tiếng với ba chóp mái tam giác tượng trưng cho đỉnh núi LangBiang, được xây dựng theo phong cách Art Deco từ thập niên 1930, là một trong những nhà ga cổ độc đáo nhất Việt Nam.',
    src: 'Wikipedia — Da Lat railway station',
  },
  'su-pham': {
    text: 'Trường Cao đẳng Sư phạm Đà Lạt gây ấn tượng với dãy nhà gạch đỏ uốn cong hình vòng cung và tháp chuông cao nổi bật giữa rừng thông phía đông Hồ Xuân Hương.',
    src: 'Wikipedia — Pedagogical College of Da Lat',
  },
  'cau-ong-dao': {
    text: 'Cầu Ông Đạo bắc qua eo nước nối bờ Hồ Xuân Hương với trục đường dẫn lên Chợ Đà Lạt và Khu Hòa Bình, luôn nhộn nhịp người xe qua lại giữa phố núi.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'pho-di-bo-ntmk': {
    text: 'Phố đi bộ Nguyễn Thị Minh Khai kéo dài từ trước Chợ Đà Lạt về phía bờ hồ, buổi tối rực sáng ánh đèn vàng với các gánh hàng rong ấm nóng và tiếng hát acoustic.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'doc-nha-bo': {
    text: 'Dốc Nhà Bò là con dốc ngắn nhưng uốn cong dốc đứng đặc trưng của địa hình đồi núi Đà Lạt, nối phố Đào Duy Từ lên khu đồi dinh thự phía tây nam.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'crazy-house': {
    text: 'Biệt thự Hằng Nga (Crazy House) do kiến trúc sư Đặng Việt Nga thiết kế từ năm 1990, nổi tiếng toàn cầu với những khối kiến trúc hữu cơ uốn lượn như gốc cây cổ thụ và cầu đi bộ trên cao.',
    src: 'Wikipedia — Hang Nga Guesthouse',
  },
  'dinh-3': {
    text: 'Dinh III (Dinh Bảo Đại) tọa lạc trên đồi thông yên tĩnh ở độ cao hơn 1.500 m, được xây dựng vào thập niên 1930 theo phong cách kiến trúc Pháp hiện đại thanh lịch.',
    src: 'Wikipedia — Bao Dai Summer Palace',
  },
  'domaine-de-marie': {
    text: 'Nhà thờ Domaine de Marie (Lãnh địa Đức Bà) xây dựng từ thập niên 1940 trên đồi Mai Anh, nổi bật với tường sơn hồng đậm và hệ mái dốc gợi dáng nhà rông Tây Nguyên.',
    src: 'Wikipedia — Domaine de Marie',
  },
  'dinh-1': {
    text: 'Dinh I cùng trục đường Trần Hưng Đạo lưu giữ nhiều biệt thự Pháp cổ nép mình dưới tán thông già, mỗi độ xuân về lại rợp sắc hồng hoa mai anh đào.',
    src: 'Wikipedia — Đà Lạt & Tư liệu du lịch Lâm Đồng',
  },
  'doi-robin': {
    text: 'Đồi Robin ở cửa ngõ phía nam trung tâm là ga đi của tuyến cáp treo Đà Lạt, sở hữu tầm nhìn thoáng rộng bao quát phố núi và rừng thông trải dài về phía Tuyền Lâm.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'thien-vien-truc-lam': {
    text: 'Thiền viện Trúc Lâm tọa lạc trên núi Phụng Hoàng giữa rừng thông xanh mát, nổi bật với bậc thang đá, cổng tam quan, vườn hoa rực rỡ và tầm nhìn xuống Hồ Tuyền Lâm.',
    src: 'Wikipedia — Truc Lam Temple',
  },
  'ho-tuyen-lam': {
    text: 'Hồ Tuyền Lâm là hồ nước ngọt lớn nhất Đà Lạt với mặt nước xanh ngọc bao quanh bởi những bán đảo rừng thông, được công nhận là Khu du lịch quốc gia.',
    src: 'Wikipedia — Tuyen Lam Lake',
  },
  'thac-datanla': {
    text: 'Thác Datanla nằm ẩn mình trong thung lũng rừng thông giữa đèo Prenn, nước đổ qua nhiều tầng đá êm ả và gắn liền với tuyến máng trượt xuyên rừng dài nổi tiếng.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'deo-prenn': {
    text: 'Đèo Prenn dài khoảng 10 km là cửa ngõ phía nam dẫn lên thành phố Đà Lạt, nổi tiếng với những khúc cua uốn lượn xuyên rừng thông xanh rì rào gió cao nguyên.',
    src: 'Wikipedia — Đèo Prenn',
  },
  'thac-prenn': {
    text: 'Thác Prenn nằm ngay chân đèo Prenn ở cửa ngõ vào Đà Lạt, có màn nước trắng xóa đổ từ vách đá cao và lối đi bộ băng qua phía sau dòng thác độc đáo.',
    src: 'Wikipedia — Prenn Waterfall',
  },
  'thung-lung-tinh-yeu': {
    text: 'Thung lũng Tình Yêu nằm cách trung tâm khoảng 5 km về phía bắc, ôm trọn hồ Đa Thiện trong lòng những đồi thông thoai thoải và các khu vườn hoa rực rỡ.',
    src: 'Wikipedia — Valley of Love',
  },
  'doi-mong-mo': {
    text: 'Đồi Mộng Mơ nằm kề bên Thung lũng Tình Yêu, kết hợp cảnh quan đồi hoa ôn đới, tiểu cảnh kiến trúc và không gian sinh hoạt văn hóa cồng chiêng Tây Nguyên.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'chua-linh-phuoc': {
    text: 'Chùa Linh Phước (Chùa Ve Chai) tại Trại Mát nổi tiếng với nghệ thuật khảm hàng triệu mảnh sành sứ tinh xảo, là điểm dừng cuối của tuyến tàu hỏa cổ từ Ga Đà Lạt.',
    src: 'Wikipedia — Linh Phuoc Pagoda',
  },
  'doi-da-phu': {
    text: 'Đồi Đa Phú nằm ở ngoại ô tây bắc Đà Lạt, nổi tiếng với không gian đồi cỏ thoáng đãng giữa rừng thông — điểm cắm trại và săn biển mây sớm quen thuộc lúc 05:00.',
    src: 'OpenStreetMap & Tư liệu du lịch Lâm Đồng',
  },
  'doi-thien-phuc-duc': {
    text: 'Đồi Thiên Phúc Đức hướng mặt về dãy LangBiang, gắn liền với hình ảnh cây thông cô đơn và biển mây bồng bềnh trong ánh bình minh cao nguyên.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'lang-hoa-van-thanh': {
    text: 'Làng hoa Vạn Thành là một trong những làng hoa lâu đời nhất Đà Lạt, nổi tiếng với nghề trồng hồng, cúc, ly và những thung lũng nhà kính phát sáng vàng ấm về đêm.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'ho-suoi-vang': {
    text: 'Hồ Suối Vàng (Đankia) cùng đập thủy điện Ankroet nằm giữa vùng đồi thông hoang sơ tây bắc Đà Lạt, sở hữu mặt hồ phẳng lặng và cung đường ven hồ thơ mộng.',
    src: 'Wikipedia — Dankia-Suoi Vang Lake',
  },
  'lang-cu-lan': {
    text: 'Làng Cù Lần nép mình trong thung lũng rừng thông dưới chân dãy LangBiang, nổi bật với dòng suối trong, cầu treo gỗ, nhà sàn K’Ho và trải nghiệm xe Jeep lội suối.',
    src: 'Tư liệu du lịch Lâm Đồng',
  },
  'langbiang': {
    text: 'Núi LangBiang là biểu tượng nóc nhà của cao nguyên Lâm Viên, từ quảng trường chân núi có tuyến đường uốn lượn đưa du khách lên đỉnh Radar ngắm toàn cảnh Đà Lạt.',
    src: 'Wikipedia — Lang Biang',
  },
  'doi-che-cau-dat': {
    text: 'Đồi chè Cầu Đất nằm ở vùng ngoại ô đông nam ở độ cao khoảng 1.650 m, nổi tiếng với những triền chè xanh bậc thang, tuabin điện gió và biển mây sớm ngoạn mục.',
    src: 'Wikipedia — Cầu Đất & Tư liệu du lịch Lâm Đồng',
  },
};

const BAND_LABELS = {
  1: 'Lõi trung tâm',
  2: 'Đèo Prenn & Vành đai',
  3: 'Làng Cù Lần & LangBiang',
  scenic: 'Săn mây',
};

const CSS = `
#dl-pass{position:fixed;inset:0;z-index:12;display:grid;place-items:center;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(12,34,42,.74)}
#dl-pass[hidden]{display:none}
#dl-pass>div{width:min(560px,100%);max-height:84vh;overflow:auto;padding:18px;border-radius:18px;background:#fff7e6;color:#18333a;box-shadow:0 12px 36px rgba(0,0,0,.45)}
#dl-pass header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
#dl-pass h3{margin:0;font:400 22px/1.2 "Dela Gothic One",sans-serif}
#dl-pass .x{min-height:38px;min-width:38px;border-radius:10px;border:0;background:#e5d8bc;color:#18333a;font-weight:800;cursor:pointer}
#dl-pass .sum{margin:0 0 12px;font-size:14px;color:#4a6066}
#dl-pass .list{display:grid;gap:9px}
#dl-pass article{padding:11px 12px;border-radius:12px;background:#fffdf6;border:1px solid #e3d6b8}
#dl-pass article.ok{border-color:#2f8a5b;background:#f2faf5}
#dl-pass .row{display:flex;justify-content:space-between;align-items:center;gap:8px}
#dl-pass .title-wrap{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
#dl-pass b{font-size:15px}
#dl-pass .zone{padding:2px 7px;border-radius:999px;font-size:11px;font-weight:700;background:#ece4d0;color:#425b61;white-space:nowrap}
#dl-pass .zone.b2{background:#dfece6;color:#235743}
#dl-pass .zone.b3{background:#e1e8f2;color:#27476e}
#dl-pass .zone.bscenic{background:#f3e5d2;color:#7a4b16}
#dl-pass .badge{padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;background:#e8dec6;color:#54656a;white-space:nowrap}
#dl-pass article.ok .badge{background:#2f8a5b;color:#fff}
#dl-pass p{margin:6px 0 4px;font-size:13.5px;line-height:1.45}
#dl-pass small{display:block;font-size:12px;color:#687a7e}
#dl-pass .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#dl-pass .go,#dl-pass .jump{min-height:34px;padding:0 12px;border-radius:8px;border:0;font-weight:700;font-size:13px;cursor:pointer}
#dl-pass .go{background:#1c5fa8;color:#fff}
#dl-pass .jump{background:#e8dec6;color:#334950}
`;

export function createDaLatPassport({ places, visited, isPremium = () => false, onGuide, onTeleport }) {
  if (!document.getElementById('dl-pass-css')) {
    const st = document.createElement('style');
    st.id = 'dl-pass-css';
    st.textContent = CSS;
    document.head.append(st);
  }
  let el = document.getElementById('dl-pass');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dl-pass';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Hộ chiếu Đà Lạt');
    document.body.append(el);
  }

  function render() {
    const doneCount = places.filter(p => visited.has(p.id)).length;
    const rows = places.map(p => {
      const ok = visited.has(p.id);
      const info = DALAT_STORIES[p.id] || { text: p.sub || '', src: 'Tư liệu mở' };
      const bandKey = p.band ?? 1;
      const zoneLabel = BAND_LABELS[bandKey] || BAND_LABELS[1];
      return `<article class="${ok ? 'ok' : ''}">
        <div class="row"><div class="title-wrap"><b>${p.n}</b><span class="zone b${bandKey}">${zoneLabel}</span></div><span class="badge">${ok ? 'Đã đóng dấu' : 'Chưa ghé'}</span></div>
        <p>${info.text}</p>
        <small>Nguồn: ${info.src}</small>
        <div class="acts">
          <button type="button" class="go" data-id="${p.id}">Chỉ đường</button>
          <button type="button" class="jump" data-id="${p.id}">${isPremium() ? 'Đến ngay' : 'Đến ngay (Premium)'}</button>
        </div>
      </article>`;
    }).join('');
    el.innerHTML = `<div>
      <header><h3>Hộ chiếu Đà Lạt</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
      <p class="sum">Đã đóng dấu <strong>${doneCount}/${places.length}</strong> địa danh thật (+20.000 đ/dấu, thưởng mốc 5 / 15 / 32 nơi). Dấu chỉ để lưu kỷ niệm du lịch, không đổi quà thật.</p>
      <div class="list">${rows}</div>
    </div>`;
  }

  el.onclick = e => {
    if (e.target === el || e.target.closest('.x')) { el.hidden = true; return; }
    const g = e.target.closest('.go');
    if (g) {
      const p = places.find(q => q.id === g.dataset.id);
      el.hidden = true;
      if (p) onGuide?.(p);
      return;
    }
    const j = e.target.closest('.jump');
    if (j) {
      const p = places.find(q => q.id === j.dataset.id);
      if (!p) return;
      if (isPremium()) { el.hidden = true; onTeleport?.(p); }
      else onGuide?.(p, true);
    }
  };

  return {
    open() { render(); el.hidden = false; },
    close() { el.hidden = true; },
    get isOpen() { return !el.hidden; },
  };
}
