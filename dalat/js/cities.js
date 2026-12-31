// Which city to walk around in. Vũng Tàu and Đà Lạt are open; the others stay closed until built.
import { CITY_UNLOCK_PRICE, isCityUnlocked, unlockCityWithCash, hasPremium } from './core/storage.js';

export const CITIES = [
  { id: 'vungtau', n: 'Vũng Tàu', t: 'Biển, hải đăng, bánh khọt', desc: 'Vũng Tàu lúc hoàng hôn, từ mũi Nghinh Phong đến Ẹo Ông Từ. Đi bộ, chạy xe, làm quen với người trên phố.', open: 0, sky: '#ffb25c', art: '<circle cx="118" cy="38" r="17" fill="#fff0b8"/><path d="M0 74q40-34 82-6 34-22 78 8v44H0z" fill="#3b7a4a"/><path d="M52 58V26l5-5 5 5v32z" fill="#fff6df"/><path d="M52 34h10v7H52zM52 48h10v7H52z" fill="#d8342b"/><path d="M50 26h14l-7-9z" fill="#103a4a"/><path d="M0 88q20-7 40 0t40 0 40 0 40 0v32H0z" fill="#1c8fae"/><path d="M0 102q20-7 40 0t40 0 40 0 40 0v18H0z" fill="#8fd3e8"/>' },
  { id: 'dalat', n: 'Đà Lạt', t: 'Hồ Xuân Hương, đồi thông, sương sớm', desc: 'Đà Lạt bước đầu: dạo quanh Hồ Xuân Hương, Chợ Đà Lạt, Quảng trường Lâm Viên, Đồi Cù và đồi thông sương sớm.', open: 1, sky: '#b9d3ea', art: '<path d="M0 84q50-46 100-14 34-18 60 4v46H0z" fill="#7fa3a0"/><path d="M0 100q60-26 160-4v24H0z" fill="#41735c"/><path d="M24 104l14-44 14 44zM58 100l11-34 11 34zM112 104l15-48 15 48z" fill="#23503f"/>' },
  { id: 'hoian', n: 'Hội An', t: 'Phố cổ, đèn lồng', sky: '#5b3a7a', art: '<path d="M0 60h46v60H0zM58 52h50v68H58zM118 62h42v58h-42z" fill="#e8a93a"/><path d="M-4 60l27-17 27 17zM52 52l31-20 31 20zM112 62l24-17 28 17z" fill="#6b3524"/><path d="M12 78h14v42H12zM74 76h18v44H74zM130 80h14v40h-14z" fill="#6b3524"/><path d="M0 14q80 26 160 0" fill="none" stroke="#2b1b3d" stroke-width="2"/><ellipse cx="38" cy="31" rx="10" ry="8" fill="#d8342b"/><ellipse cx="80" cy="35" rx="10" ry="8" fill="#ffc23d"/><ellipse cx="122" cy="31" rx="10" ry="8" fill="#f0567d"/>' },
  { id: 'danang', n: 'Đà Nẵng', t: 'Những cây cầu, bãi biển dài', sky: '#8ed0e6', art: '<path d="M0 92h160v28H0z" fill="#1c6f9c"/><path d="M0 84h160v8H0z" fill="#fff6df"/><path d="M4 84q22-46 44 0 22-46 44 0 22-46 44 0" fill="none" stroke="#ffb52e" stroke-width="7"/><path d="M134 84q4-26 18-28l6 6-10 6q-6 6-6 16z" fill="#ffb52e"/><path d="M30 92v14M74 92v14M118 92v14" stroke="#fff6df" stroke-width="6"/>' },
  { id: 'sg', n: 'Sài Gòn', t: 'Phố đông, đêm không ngủ', sky: '#f39a7a', art: '<path d="M8 56h22v64H8zM36 70h20v50H36zM104 48h20v72h-20zM130 66h24v54h-24z" fill="#3c4a78"/><path d="M66 120V46q2-22 14-34 12 14 14 34v74z" fill="#233058"/><path d="M92 58h14v5H92z" fill="#ffd57a"/><path d="M13 64h4v5h-4zM21 74h4v5h-4zM110 58h4v5h-4zM136 76h4v5h-4zM76 52h8v4h-8zM76 66h8v4h-8zM42 80h4v5h-4z" fill="#ffd57a"/>' },
  { id: 'hanoi', n: 'Hà Nội', t: 'Hồ, phố cổ, cây xà cừ', sky: '#cfe0c0', art: '<path d="M0 88h160v32H0z" fill="#4c8f86"/><path d="M56 88q24-10 48 0z" fill="#6d8a4a"/><path d="M62 86V66h36v20zM68 66V52h24v14zM74 52V42h12v10z" fill="#c9b48c"/><path d="M58 66h44l-6-6H64zM64 52h32l-6-6H70zM70 42h20L80 30z" fill="#7a5a44"/><path d="M70 72h6v14h-6zM84 72h6v14h-6z" fill="#5c4534"/><path d="M0 40q26-16 44 6-20 18-44 14z" fill="#3f7a4a"/>' },
];
const CSS = `#city{position:fixed;inset:0;z-index:7;display:grid;place-items:center;overflow:auto;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(16,58,74,.72)}#city[hidden]{display:none}#city>div{width:min(640px,100%);padding:18px;border-radius:20px;background:var(--cream);box-shadow:0 8px 34px rgba(8,30,40,.5)}#city h2{margin:0 0 2px;font:400 clamp(24px,6vw,34px)/1.15 "Dela Gothic One",sans-serif}#city p{margin:0 0 12px;min-height:1.5em}#city .cs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#city .cs button{position:relative;padding:0 0 8px;border-radius:14px;overflow:hidden;background:#f6e2b9;border:4px solid transparent;text-align:left;line-height:1.25;font-weight:700}#city .cs svg{display:block;width:100%;height:auto;aspect-ratio:4/3;fill:none;stroke:none;background:var(--s);margin-bottom:6px}#city .cs span{display:block;padding:0 9px}#city small{display:block;font-weight:500;font-size:13px}#city .no svg,#city .locked svg{filter:grayscale(.85) opacity(.55)}#city .no,#city .locked{color:#5b6e74}#city .locked .tag-lock{position:absolute;top:6px;right:6px;padding:2px 7px;border-radius:99px;background:rgba(16,58,74,.88);color:#ffe08a;font-size:11px;font-weight:700}#city .cs [aria-pressed=true]{border-color:#1c5fa8;background:#fff}#city .go{width:100%;min-height:54px;margin-top:14px;font-size:18px}#city .go[disabled]{opacity:.55;cursor:not-allowed}@media(max-width:460px){#city .cs{grid-template-columns:repeat(2,1fr);gap:8px}#city .cs svg{aspect-ratio:160/84}}@media(max-height:460px){#city>div{padding:10px 14px}#city .cs{grid-template-columns:repeat(6,1fr);gap:6px}#city .cs small{display:none}#city p{margin-bottom:6px}#city .go{min-height:46px;margin-top:8px}}`;
let box;
export const cityConfig = id => CITIES.find(c => c.id === id && c.open) || CITIES.find(c => c.open) || CITIES[0];
export const cityName = id => cityConfig(id).n;
const fmtPrice = n => n.toLocaleString('vi-VN') + ' đ';

export function chooseCity(now, done, opts = {}) {
  if (!box) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); box = document.createElement('div'); box.id = 'city'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cityh'); document.body.append(box); }
  const store = opts.store || null;
  const kit = opts.kit || null;
  const openNames = CITIES.filter(c => c.open).map(c => c.n).join(' và ');
  const firstCity = store?.getGlobal?.('first_city', '') || store?.get?.('first_city', '');
  const unlocked = id => (store ? isCityUnlocked(store, id) : true);
  let on = cityConfig(now);
  const prem = store ? hasPremium(store) : false;

  const statusText = c => {
    if (!c.open) return `${c.n} chưa mở. Hiện có thể đi: ${openNames}.`;
    if (unlocked(c.id)) return firstCity ? `${c.t} (đã mở khóa — ví tiền và túi đồ riêng theo từng nơi).` : `${c.t} — Chọn làm điểm đến đầu tiên của bạn!`;
    const money = kit?.money ?? 0;
    if (kit && money >= CITY_UNLOCK_PRICE) return `${c.n} đang khóa. Đủ ${fmtPrice(CITY_UNLOCK_PRICE)} để mua vé mở khóa!`;
    return `${c.n} đang khóa sau khi bạn đã chọn ${cityName(firstCity)}. Cần ${fmtPrice(CITY_UNLOCK_PRICE)} trong ví hoặc Premium để mở.`;
  };

  const goLabel = c => {
    if (!c.open) return 'Chưa mở';
    if (unlocked(c.id)) return `Vào ${c.n}`;
    if (kit && (kit.money || 0) >= CITY_UNLOCK_PRICE) return `Mở khóa ${c.n} (${fmtPrice(CITY_UNLOCK_PRICE)})`;
    return `Cần ${fmtPrice(CITY_UNLOCK_PRICE)} hoặc Premium`;
  };

  const introHint = !firstCity
    ? 'Lần đầu đến Việt Nam: bạn được tự do chọn bất kỳ địa phương nào. Các địa phương khác sẽ khóa sau đó (mở bằng tiền hoặc Premium).'
    : prem
      ? 'Premium / Dev Mode đang bật: toàn bộ địa phương đang mở khóa.'
      : `Đã mở điểm xuất phát ${cityName(firstCity)}. Địa phương khác cần ${fmtPrice(CITY_UNLOCK_PRICE)} hoặc Premium để mở khóa.`;

  box.innerHTML = `<div><h2 id="cityh">Chọn thành phố</h2><p role="status">${introHint}</p><div class="cs">${CITIES.map(c => {
    const isUnl = c.open && unlocked(c.id);
    const cls = !c.open ? 'no' : isUnl ? '' : 'locked';
    const sub = !c.open ? 'Chưa mở' : isUnl ? c.t : `Khóa · ${fmtPrice(CITY_UNLOCK_PRICE)}`;
    return `<button type="button" data-id="${c.id}" class="${cls}" style="--s:${c.sky}" aria-pressed="${c === on}">${c.open && !isUnl ? '<span class="tag-lock">Khóa</span>' : ''}<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${c.art}</svg><span>${c.n}<small>${sub}</small></span></button>`;
  }).join('')}</div><button type="button" class="go">${goLabel(on)}</button></div>`;
  const goBtn = box.querySelector('.go');
  const syncGoBtn = () => {
    const canEnter = on.open && (unlocked(on.id) || (kit && (kit.money || 0) >= CITY_UNLOCK_PRICE));
    goBtn.textContent = goLabel(on);
    goBtn.disabled = !canEnter;
  };
  syncGoBtn();
  box.hidden = false;
  const closeEsc = e => { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); box.hidden = true; removeEventListener('keydown', closeEsc); } };
  addEventListener('keydown', closeEsc);
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('go')) {
      if (!unlocked(on.id)) {
        const res = unlockCityWithCash(store, on.id, kit);
        if (!res.ok) {
          box.querySelector('p').textContent = `Chưa đủ tiền! Còn thiếu ${fmtPrice(res.need)} để mở khóa ${on.n}.`;
          return;
        }
        opts.toast?.(`Đã mở khóa ${on.n}!`);
      }
      box.hidden = true;
      removeEventListener('keydown', closeEsc);
      done(on.id);
      return;
    }
    const c = CITIES.find(q => q.id === b.dataset.id); if (!c) return;
    if (!c.open) { box.querySelector('p').textContent = statusText(c); return; }
    on = c;
    for (const q of box.querySelectorAll('.cs button')) q.setAttribute('aria-pressed', q === b);
    box.querySelector('p').textContent = statusText(c);
    syncGoBtn();
  };
  goBtn.focus({ preventScroll: true });
}
