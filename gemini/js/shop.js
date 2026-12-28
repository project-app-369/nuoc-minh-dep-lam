// The shop: hair, dyes, clothes and accessories, tried on in front of the camera before paying.
// It borrows the character screen: same view, its own panel. A holds the tools game.js hands over.
import { STOCK, item, putOn, isOn, plain } from './gear.js';
import { SHOP } from './tiem.js';
import { icon } from './icons.js';
import { vnd } from './bag.js';

// each kind of shop sells its own shelves; 'tu' is the wardrobe: only what you own, hair stays at the barber
const SETS = {
  do: ['Tiệm quần áo', [['Bộ', ['ao']], ['Kiểu', ['set']], ['Màu áo', ['mau']], ['Quần, in', ['quan', 'in']], ['Mũ', ['mu']], ['Đeo', ['kinh', 'mat', 'nguoi']], ['Lưng', ['balo', 'lung']]]],
  toc: ['Tiệm tóc', [['Cắt, uốn', ['cut']], ['Kiểu lạ', ['toc']], ['Nhuộm', ['dye']]]],
  sieu: ['Siêu thị', [['Mũ', ['mu']], ['Đội đầu', ['dau']], ['Đeo', ['kinh', 'mat', 'nguoi']], ['Cầm tay', ['tay']], ['Lưng', ['balo', 'lung']]]],
  tu: ['Tủ đồ', [['Bộ', ['ao', 'set']], ['Màu', ['mau', 'quan', 'in']], ['Mũ', ['mu', 'dau']], ['Đeo', ['kinh', 'mat', 'nguoi']], ['Lưng', ['balo', 'lung']], ['Tay', ['tay']]]],
}, CLOSE = new Set(['toc', 'cut', 'dye', 'dau', 'mu', 'mat', 'kinh']), DOT = { dye: 'hairC', mau: 'topC', quan: 'botC' }, SNIP = ['Xoẹt xoẹt…', 'Ngồi yên nha…', 'Sấy một chút…'];
const CSS = `#shop{display:grid;gap:8px}#shop[hidden]{display:none}.shopping #ltabs,.shopping #lparts,.shopping #rows,.shopping #name,.shopping #rand{display:none!important}.shopping #ltop{justify-content:space-between}#shopm{display:none}.shopping #shopm{display:block;padding:9px 14px;border-radius:12px;background:var(--ink);color:#ffe08a;font-weight:700;font-variant-numeric:tabular-nums}
#stabs{display:flex;gap:4px}#stabs button{flex:1 1 auto;min-height:42px;padding:0 3px;border-radius:10px;background:transparent;border:2px solid rgba(16,58,74,.3);font-weight:700;font-size:13.5px;white-space:nowrap}#stabs [aria-pressed=true]{background:var(--ink);color:var(--cream);border-color:var(--ink)}
#shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;align-content:start;min-height:204px;max-height:min(352px,47vh);grid-auto-rows:max-content;overflow-y:auto}#shelf button{min-height:99px;padding:3px 2px;border-radius:12px;background:#f6e2b9;border:3px solid transparent;font-weight:600;font-size:12.5px;line-height:1.2;text-align:center;overflow:hidden}#shelf canvas,#shelf .dye{display:block;width:54px;height:54px;margin:0 auto 2px;border-radius:10px;background:#9cc7cc}#shelf .dye{border-radius:50%;border:3px solid #fff}#shelf .none{grid-column:1/-1;margin:0;padding:18px 8px;text-align:center;line-height:1.4}#shelf small{display:block;font-weight:500;font-size:12px}#shelf .mine small{color:#1f7a48;font-weight:700}#shelf [aria-pressed=true]{border-color:#1c5fa8;background:#fff}
#sbar{position:sticky;bottom:0;background:var(--cream);display:flex;gap:10px;align-items:center;justify-content:space-between;min-height:48px;line-height:1.25;font-size:14.5px}#sbar button{flex:none;min-height:48px;padding:0 16px;border-radius:12px;background:var(--red);color:#fff;font-weight:700}#sbar button[hidden]{display:none}`;

export class Shop {
  constructor(A) {
    this.A = A; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); this.own = new Set((A.store.get('tudo', []) || []).filter(item)); this.tab = 0; this.on = false; this.kind = 'tu';
    const e = this.box = document.createElement('div'); e.id = 'shop'; e.hidden = true; e.innerHTML = '<div id="stabs"></div><div id="shelf"></div><div id="sbar"><span></span><button type="button"></button></div>'; document.querySelector('#lpanel').append(e); const m = this.cash = document.createElement('span'); m.id = 'shopm'; document.querySelector('#ltop').prepend(m);
    e.onclick = v => { const b = v.target.closest('button'); if (!b) return; if (b.dataset.t) { this.tab = +b.dataset.t; this.turn(); this.draw(); } else if (b.dataset.id) this.pick(b.dataset.id); else this.buy(); };
  }
  get tabs() { return SETS[this.kind][1]; }
  get wardrobe() { return this.kind === 'tu'; }
  get close() { return this.tabs[this.tab][1].every(s => CLOSE.has(s)); }
  turn() { const s = this.tabs[this.tab][1]; this.A.G.turn = s.includes('lung') ? 2.55 : s[0] === 'toc' || s[0] === 'cut' ? -.75 : 0; }
  open(kind = 'tu') {
    const A = this.A, R = A.G.room; if (A.G.ride) { A.toast('Xuống xe rồi thay đồ nhé'); return; } this.kind = kind; this.tab = 0; if (R?.fit && kind !== 'tu') { Object.assign(A.me, { x: R.fit.x, z: R.fit.z, a: R.fit.a, v: 0 }); A.cam.yaw = R.fit.a; } A.editLook(true); if (A.G.mode !== 'look') return; this.on = true; document.querySelector('#toast').classList.remove('show'); document.documentElement.classList.add('shopping'); this.box.hidden = false; document.querySelector('#look h2').textContent = SETS[kind][0];
    this.kept = A.mine.look; this.L = { ...A.mine.look }; let n = 0; for (const q of STOCK) if (!q.real && !this.has(q) && isOn(this.kept, q)) { this.own.add(q.id); n++; } if (n) A.store.set('tudo', [...this.own]); // what you came in wearing is yours
    this.turn(); this.draw();
  }
  goods(S = this.tabs[this.tab][1]) { return STOCK.filter(q => S.includes(q.slot) && (q.f === undefined || q.f === (this.L || this.A.mine.look).f) && (!this.wardrobe || this.has(q))); }
  nearest(kind) { const A = this.A, L = A.places.filter(p => SHOP[p.id]?.k === kind), o = A.G.ride || A.me; return L.sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; }
  way(kind) { const A = this.A, p = this.nearest(kind); if (!p) return; A.editLook(false); if (A.G.room) { A.G.pending = p; A.toast(`Ra khỏi cửa là có vạch chỉ tới ${p.n}`); } else if (A.setRoute({ x: p.at?.[6] ?? p.x, z: p.at?.[7] ?? p.z, n: p.n })) A.toast(`Theo vạch xanh tới ${p.n}`); }
  shut() { if (!this.on) return; this.on = false; document.documentElement.classList.remove('shopping'); this.box.hidden = true; if (JSON.stringify(this.kept) !== JSON.stringify(this.L) || this.kept !== this.A.mine.look) this.A.wear(this.kept); }
  has(q) { return this.own.has(q.id); }
  cart() { const L = STOCK.filter(q => !q.real && !this.has(q) && isOn(this.L, q)), set = STOCK.some(q => q.slot === 'set' && isOn(this.L, q)); return L.filter(q => !(set && /^(mau|quan|in|ao)$/.test(q.slot))); } // a printed set already holds its colours
  pick(id) { const q = item(id); this.L = putOn(this.L, q); if (this.has(q)) this.kept = isOn(this.L, q) === isOn(this.kept, q) ? this.kept : putOn(this.kept, q); this.A.dress(this.L); this.A.sound.blip(isOn(this.L, q) ? 720 : 480, 0, .07, 'triangle', .08); if (isOn(this.L, q)) this.A.me.doll.sqv = -2; this.draw(); }
  async buy() {
    const A = this.A, K = A.kit(), C = this.cart(), sum = C.reduce((a, q) => a + q.p, 0); if (!C.length) { if (this.wardrobe) this.way('do'); return; } if (A.G.busy) return; if (K.money < sum) { A.editLook(false); K.open('jobs'); A.toast(`Còn thiếu ${vnd(sum - K.money)}. Làm một việc là đủ`); return; }
    K.pay(-sum); if (this.kind === 'toc') { await A.fade(SNIP[Math.random() * 3 | 0], async () => { for (let i = 0; i < 7; i++) A.sound.blip(i % 2 ? 3100 : 2500, i * .13, .035, 'square', .035); await new Promise(r => setTimeout(r, 950)); }); if (!this.on) return; } for (const q of C) this.own.add(q.id); A.store.set('tudo', [...this.own]); for (const q of STOCK) if (q.real && !this.has(q) && isOn(this.L, q)) this.L = putOn(this.L, q); this.kept = this.L; A.wear(this.L); A.me.doll.emote('mung', 'vui'); A.sound.chime(); this.draw(); this.box.querySelector('#sbar span').textContent = C.length > 1 ? `Đã mua ${C.length} món. Nhìn khác hẳn!` : `Đã mua ${C[0].n.toLowerCase()}. Hợp ghê!`;
  }
  draw() {
    const A = this.A, K = A.kit(), S = this.tabs[this.tab][1], C = this.cart(), sum = C.reduce((a, q) => a + q.p, 0), E = s => this.box.querySelector(s); this.cash.textContent = vnd(K.money);
    E('#stabs').innerHTML = this.tabs.map(([n], i) => `<button type="button" data-t="${i}" aria-pressed="${i === this.tab}">${n}</button>`).join('');
    E('#shelf').innerHTML = this.goods().map(q => `<button type="button" data-id="${q.id}" class="${this.has(q) ? 'mine' : ''}" aria-pressed="${isOn(this.L, q)}">${DOT[q.slot] ? `<i class="dye" style="background:${q.set[DOT[q.slot]]}"></i>` : '<canvas width="108" height="108"></canvas>'}${q.n}<small>${this.has(q) ? 'Đã có' : q.how ? 'Sự kiện' : q.real ? 'Check-in' : vnd(q.p)}</small></button>`).join('') || `<p class="none">Chưa có món nào ở ngăn này. ${S.includes('tay') ? 'Siêu thị' : 'Tiệm quần áo'} có bán.</p>`;
    for (const c of E('#shelf').querySelectorAll('canvas')) { const q = item(c.parentNode.dataset.id), base = { ...this.kept, gear: [], hat: '', glasses: 0, bag: '', ...(q.slot === 'cut' || q.slot === 'toc' ? { toc: '', mat: 0 } : {}), ...(plain(q.slot) && isOn(this.kept, q) ? Object.fromEntries(Object.keys(q.set).map(k => [k, k === 'glasses' ? 0 : ''])) : {}) }; A.still(c, putOn(base, q), CLOSE.has(q.slot) ? (q.slot === 'toc' || q.slot === 'cut' ? 'toc' : q.real ? 'mu' : '') : q.slot === 'lung' ? 'back' : 'body'); }
    const b = E('#sbar button'); b.hidden = !C.length && !this.wardrobe; b.textContent = !C.length ? 'Tới tiệm quần áo' : sum > K.money ? 'Kiếm thêm tiền' : `${this.kind === 'toc' ? 'Làm tóc' : 'Mua'} ${vnd(sum)}`; const R = STOCK.find(q => q.real && !this.has(q) && isOn(this.L, q)); E('#sbar span').textContent = R && !C.length ? R.how ? `${R.n} không bán. ${R.how}` : `${R.n} không bán. Mở Điện thoại, chọn Check-in để biết cách có` : !C.length ? this.wardrobe ? 'Đồ bạn đang có. Đồ mới mua ở tiệm, tóc làm ở tiệm tóc.' : this.kind === 'toc' ? 'Bấm vào kiểu tóc để xem thử.' : 'Bấm vào món để mặc thử.' : sum > K.money ? `Đang thử ${C.length} món, thiếu ${vnd(sum - K.money)}` : C.length > 1 ? `Đang thử ${C.length} món` : `Đang thử: ${C[0].n}`;
  }
}
