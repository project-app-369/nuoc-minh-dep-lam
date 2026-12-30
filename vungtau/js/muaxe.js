// Vehicle & VR Drone shop: earn money through jobs, quests, celebrities & events to unlock:
// - VR Drone (1.200.000 đ, free with Premium)
// - Motorbikes (free starter dapdien; 250k - 950k đ for others; free with Premium)
// - Cars (1.8M - 6.0M đ; free with Premium)
import { Out, esc } from './out.js';
import { BIKES, CARS } from './models.js';
import { vnd } from './bag.js';
import { hasPremium } from './core/storage.js';

export const PRICES = {
  drone: 4500000,
  bike: { dapdien: 0, cub: 850000, so: 1200000, evo: 1800000, ga: 2600000, con: 3800000 },
  car: { nho: 8000000, vf3: 12000000, taxidien: 14000000, xedien: 15000000, bantai: 20000000, suv: 24000000, vf8: 28000000, mui: 38000000 },
};

const CSS = `#muaxe .mx-grid{display:grid;gap:7px;width:100%;padding-bottom:10px}#muaxe .mx-h{margin:12px 0 4px;font-weight:800;font-size:15px;color:var(--ink)}
#muaxe .mx-row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:9px 12px;border-radius:12px;background:#fffaf0;box-shadow:inset 0 0 0 1px #e3d3a9}
#muaxe .mx-row b{display:block;font-size:15px}#muaxe .mx-row small{color:#6d5c33;font-size:12.5px}
#muaxe .mx-row button{min-height:38px;padding:0 12px;border-radius:9px;border:0;font-weight:700;background:#1c5fa8;color:#fff;cursor:pointer}
#muaxe .mx-row button.own{background:#2d8a55}#muaxe .mx-row button.eq{background:#e3d3a9;color:#103a4a}
#muaxe .mx-tip{padding:10px 12px;border-radius:12px;background:#f6e2b9;font-size:13.5px;line-height:1.45}`;

export class Dealership extends Out {
  constructor(A) {
    super(A, 'muaxe', 'Cửa hàng xe & Drone VR');
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    const saved = A.store.get('owned_veh', null);
    this.owned = {
      drone: !!saved?.drone,
      bike: Array.isArray(saved?.bike) ? [...new Set(['dapdien', ...saved.bike])] : ['dapdien'],
      car: Array.isArray(saved?.car) ? [...new Set(saved.car)] : [],
    };
  }

  get premium() { return hasPremium(this.A.store) || !!this.A.goi?.()?.premium; }
  hasDrone() { return this.premium || this.owned.drone; }
  hasBike(id) { return this.premium || this.owned.bike.includes(id) || (PRICES.bike[id] ?? 0) === 0; }
  hasCar(id) { return this.premium || this.owned.car.includes(id); }
  ownsAnyBike() { return this.premium || this.owned.bike.length > 0; }
  ownsAnyCar() { return this.premium || this.owned.car.length > 0; }

  save() { this.A.store.set('owned_veh', this.owned); }

  buy(kind, id) {
    const A = this.A, K = A.kit();
    const price = kind === 'drone' ? PRICES.drone : (PRICES[kind]?.[id] ?? 0);
    if (this.premium) {
      if (kind !== 'drone') this.equip(kind, id);
      A.toast('Đã mở sẵn miễn phí (Premium / Dev Mode)!');
      return true;
    }
    if ((kind === 'drone' && this.owned.drone) || (kind !== 'drone' && this.owned[kind].includes(id))) {
      if (kind !== 'drone') this.equip(kind, id);
      return true;
    }
    if (K.money < price) {
      A.toast(`Còn thiếu ${vnd(price - K.money)}. Làm việc, gặp người nổi tiếng hoặc hoàn thành nhiệm vụ để kiếm thêm nhé!`);
      return false;
    }
    K.pay(-price, kind === 'drone' ? 'Mua Drone VR' : `Mua xe ${id}`);
    if (kind === 'drone') this.owned.drone = true;
    else this.owned[kind].push(id);
    this.save();
    if (kind !== 'drone') this.equip(kind, id);
    A.goi?.()?.syncButtons?.();
    A.audio?.sfx('coin');
    A.sound.chime();
    A.toast(kind === 'drone' ? 'Đã sở hữu Drone VR! Bấm phím U để bay ngay' : 'Đã mua xe mới và đặt làm xe đang dùng!');
    if (!this.box.hidden) this.draw();
    return true;
  }

  equip(kind, id) {
    const A = this.A;
    A.mine.veh[kind].k = id;
    A.store.set('xe', A.mine.veh);
    A.repaintVeh?.(kind);
    A.toast(`Đã chọn ${[...BIKES, ...CARS].find(x => x.id === id)?.n || id}`);
    if (!this.box.hidden) this.draw();
  }

  open() { this.show(); this.draw(); }

  draw() {
    const A = this.A, money = A.kit().money, prem = this.premium;
    const row = (kind, id, n, price, owned, eq) => {
      const lbl = prem ? 'Premium ✓' : eq ? 'Đang dùng' : owned ? 'Chọn xe' : vnd(price);
      const cls = eq ? 'eq' : owned || prem ? 'own' : '';
      return `<div class="mx-row"><div><b>${esc(n)}</b><small>${prem ? 'Có sẵn với Premium' : owned ? 'Đã sở hữu' : `Giá: ${vnd(price)}`}</small></div><button type="button" class="${cls}" data-k="${owned || prem ? (kind === 'drone' ? 'fly' : 'eq') : 'buy'}" data-t="${kind}" data-id="${id}">${lbl}</button></div>`;
    };
    const body = `<div class="mx-grid">
      <div class="mx-tip">Số dư hiện tại: <b>${vnd(money)}</b>${prem ? ' · <b>Premium đang bật (mở sẵn tất cả)</b>' : ''}.<br>
      Cách kiếm tiền: làm việc giao hàng (Điện thoại), gặp Người nổi tiếng (30k–500k đ), chúc phúc cầu hôn (10k), xem trọn đêm hội (50k), check-in GPS (50k).</div>
      <div class="mx-h">Thiết bị trên không</div>
      ${row('drone', 'drone', 'VR Drone toàn cảnh', PRICES.drone, this.owned.drone, false)}
      <div class="mx-h">Xe máy (giá vừa phải)</div>
      ${BIKES.map(b => row('bike', b.id, b.n, PRICES.bike[b.id] ?? 350000, this.hasBike(b.id), A.mine.veh.bike.k === b.id)).join('')}
      <div class="mx-h">Xe hơi (giá cao hơn)</div>
      ${CARS.map(c => row('car', c.id, c.n, PRICES.car[c.id] ?? 2400000, this.hasCar(c.id), A.mine.veh.car.k === c.id)).join('')}
    </div>`;
    this.page('Cửa hàng xe & Drone VR', body, '<div class="r"><button type="button" data-k="job">Kiếm tiền ngay</button><button type="button" class="go" data-k="x">Đóng</button></div>', true);
  }

  tap(k, v, e) {
    const b = e?.target?.closest?.('button') || null;
    if (k === 'x') return this.shut();
    if (k === 'job') { this.shut(); this.A.kit().open('phone'); return; }
    if (k === 'fly') { this.shut(); this.A.G.drone?.set(true); return; }
    const kind = b?.dataset?.t, id = b?.dataset?.id;
    if (k === 'buy' && kind) this.buy(kind, id);
    if (k === 'eq' && kind) this.equip(kind, id);
  }
}
