// Hộ chiếu Đà Lạt: đóng dấu 9 địa danh thật kèm bài giới thiệu ngắn có trích nguồn.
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
    src: 'OpenStreetMap & tư liệu du lịch Lâm Đồng',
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
    src: 'Tư liệu du lịch Đà Lạt',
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
#dl-pass b{font-size:15px}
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
      return `<article class="${ok ? 'ok' : ''}">
        <div class="row"><b>${p.n}</b><span class="badge">${ok ? 'Đã đóng dấu' : 'Chưa ghé'}</span></div>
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
      <p class="sum">Đã đóng dấu <strong>${doneCount}/${places.length}</strong> địa danh thật (+20.000 đ/dấu, thưởng mốc 5 &amp; 9 nơi). Dấu chỉ để lưu kỷ niệm du lịch, không đổi quà thật.</p>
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
