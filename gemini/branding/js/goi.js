// Getting about for money: a xe ôm (motorbike), a xe công nghệ (car) or a taxi, or having your own vehicle brought to you.
// "Đến ngay" (jump there at once) belongs to Premium accounts. Prices are the game's own. No service is named: riders and vehicles only wear the colours of mau.js.
import { Person, randomLook } from './person.js';
import { sit } from './people.js';
import { vnd } from './bag.js';
import { laneOf, kerbOf } from './ne.js';
import { TEAMS, team, dressed } from './mau.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0], K1 = n => Math.round(n / 1000) * 1000;
// [first fare, kilometres in it, each kilometre after]
export const RIDES = [
  { id: 'xanh-bike', n: 'Xanh SM Bike', brand: 'Xanh SM', team: 0, kind: 'bike', type: 'evo', f: [13000, 2, 4500] },
  { id: 'grab-bike', n: 'GrabBike', brand: 'Grab', team: 1, kind: 'bike', type: 'ga', f: [13000, 2, 4300] },
  { id: 'be-bike', n: 'beBike', brand: 'Be', team: 3, kind: 'bike', type: 'ga', f: [12000, 2, 4200] },
  { id: 'xanh-car', n: 'Xanh SM Taxi', brand: 'Xanh SM', team: 0, kind: 'car', type: 'vf8', f: [27000, 2, 12500] },
  { id: 'grab-car', n: 'GrabCar', brand: 'Grab', team: 1, kind: 'car', type: 'nho', f: [27000, 2, 12000] },
  { id: 'taxi-mailinh', n: 'Taxi Mai Linh', brand: 'Mai Linh', kind: 'car', type: 'nho', c: '#1f8a4d', top: '#f4f0e4', f: [20000, 1, 15000] },
  { id: 'taxi-vinasun', n: 'Taxi Vinasun', brand: 'Vinasun', kind: 'car', type: 'nho', c: '#f4f0e4', top: '#f4efe4', f: [20000, 1, 15000] },
];
export const fare = (r, m) => K1(r.f[0] + Math.max(0, m / 1000 - r.f[1]) * r.f[2]);
export const bring = (kind, m) => m < 40 ? 0 : kind === 'bike' ? K1(10000 + m * 2) : K1(20000 + m * 4); // somebody rides your bike, or drives your car, to you
const HELLO = ['Lên xe đi! Mình đi liền nha.', 'Đúng tên rồi. Cài quai nón giùm nha!', 'Trời ơi xa vậy cũng đi hả? Đi luôn!', 'Mình chạy êm lắm, ngủ cũng được.'], CHAT = ['Bữa nay biển đẹp ha.', 'Khách hồi nãy đi ăn bánh khọt, về no quá quên cả dép.', 'Chỗ này hồi xưa toàn cát không à.', 'Nhớ cho mình năm sao nha, bốn sao rưỡi cũng được.', 'Bạn ở đây chơi lâu không?', 'Đường này mà kẹt là do người ta ngắm biển đó.'], BYE = ['Tới rồi nha! Coi chừng quên đồ.', 'Tới nơi! Năm sao nha bạn ơi.', 'Đi chơi vui nha! Cần xe thì gọi.'];
const CSS = `:root.hired #wheel,:root.hired #pedals,:root.hired #horn,:root.hired #auto{display:none!important}#deal.two div{display:grid;grid-template-columns:1fr 1fr}#deal.two div button{min-height:48px;padding:4px 10px;gap:8px;line-height:1.2;font-size:14.5px}@media(max-height:460px){#deal.two{width:min(660px,calc(100vw - 24px))}#deal.two div{grid-template-columns:repeat(4,1fr)}}
#places button:not(.free)::after,#jump:not(.free)::after{content:'Premium';display:inline-block;margin-left:6px;padding:0 6px;border-radius:6px;background:#103a4a;color:#ffe08a;font-size:11.5px;font-weight:700}#places button::after{display:none!important}`;

export class Rides {
  constructor(A) { this.A = A; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); this.gone = []; this.v = null; document.querySelector('#jump').classList.toggle('free', this.premium); }
  get premium() { return this.A.store.get('premium', 0) === 1; } // no account has it yet: how it is given is still to be decided
  ask(t, s, L) { const c = this.A.life().card; this.A.life().ask(t, s, L); c.classList.toggle('two', L.length > 3); }
  // ---------- somebody else drives ----------
  far(p) { const A = this.A, o = A.G.ride || (A.G.room || A.G.perch ? A.G.back || A.me : A.me), R = A.G.nav.route(o.x, o.z, p.x, p.z, true); return R ? R.len : D(o, p) * 1.3; }
  to(p, direct, why) { // p: { x, z, n }. Premium goes at once; everybody else picks a ride or walks
    const A = this.A, G = A.G, o = G.ride || A.me; if (this.premium && direct || D(o, p) < 120 && direct) { direct(); return; } if (this.v) { A.toast('Bạn đang ngồi trên xe rồi'); return; } if (G.pass || G.trip) { A.toast('Xong chuyến này rồi hãy gọi xe'); return; } if (G.room || G.perch) { A.toast('Ra ngoài rồi hãy gọi xe'); return; }
    const m = this.far(p), M = A.kit().money, L = RIDES.map(r => [`${r.n}, ${vnd(fare(r, m))}`, () => this.book(p, r, fare(r, m), m)]); this.ask(why ? 'Đến ngay là của Premium' : `Đi ${p.n}`, `${why ? `Bạn có thể gọi xe tới ${p.n}, hoặc tự đi. ` : ''}Đường dài ${(m / 1000).toFixed(1).replace('.', ',')} km, bạn có ${vnd(M)}.`, [...L, ['Tự đi, chỉ đường cho mình', () => A.setRoute(p)], ['Thôi', null]]);
  }
  async book(p, r, cost, m) {
    const A = this.A, G = A.G, K = A.kit(); if (G.room || G.perch || this.v) return; if (K.money < cost) { A.toast(`Còn thiếu ${vnd(cost - K.money)}. Thử tìm việc trong điện thoại`); return; } const q = G.world.nearestRoad((G.ride || A.me).x, (G.ride || A.me).z); if (!q || q.d > 90) { A.toast('Ở đây xa đường quá, xe không vào được. Ra gần đường rồi gọi nhé'); return; }
    await A.fade(`${r.n} đang tới`, async () => {
      if (G.ride) A.dismount(true); G.follow = null; const T = r.c ? null : (Number.isInteger(r.team) ? TEAMS[r.team] : team()), v = A.addVehicle(r.kind, T ? T[r.kind] : r.c, q.x, q.z, q.a, T?.w === 50 || r.type === 'evo' && Math.random() < .4 ? r.type : r.kind === 'bike' ? 'ga' : r.type === 'vf8' ? 'nho' : r.type), look = T ? dressed(randomLook(Math.random, 'lon'), T, r.kind === 'bike') : { ...randomLook(Math.random, 'lon'), topC: r.top, print: '', ao: 'sot', hat: '', gear: [], bag: '', cane: 0 }, w = new Person(look, true); v.own = false; v.hired = { p, r, cost, m, w }; this.v = v; this.t = 0; this.say = 14;
      const S = Math.sin(v.a), C = Math.cos(v.a), e = laneOf(q.r, r.kind); v.x -= C * e; v.z += S * e; v.lean.add(w.root); sit(w, v.seat); w.ready?.then?.(() => { if (w.mesh) sit(w, v.seat); }); w.root.visible = r.kind === 'bike' || !!v.open; v.own = true; A.mount(v); v.own = false; if (r.kind === 'bike') { sit(A.me.doll, v.seat2); v.pose = 'pill'; } A.me.x = v.x; A.me.z = v.z; A.settle(v, 0, true); A.cam.yaw = v.a; if (!A.setRoute(p, true)) { this.v = null; A.dismount(true); this.drop(v); return; } G.auto = true; K.pay(-cost, r.n); A.sound.chime();
    }); if (this.v) setTimeout(() => this.v && A.bubble(this.head(), pick(HELLO)), 600);
  }
  head() { const v = this.v || this.last; return this.h ??= { npc: true, name: `Tài xế ${v.hired.r.brand || (v.hired.bus ? 'xe buýt' : '')}`.trim(), get x() { return v.x; }, x0: 0, p: v.hired.w, look: v.hired.w.look, get z() { return v.z; }, get y() { return v.y + (v.kind === 'bike' ? .3 : .1); } }; }
  skip() { const A = this.A, G = A.G, v = this.v, R = G.route; if (!v || !R || G.busy) return; const e = R.along(R.len - 3), f = R.along(R.len); A.fade(v.hired.p.n, async () => { v.a = Math.atan2(f[0] - e[0], f[1] - e[1]); const q = G.world.nearestRoad(e[0], e[1]), k = q ? kerbOf(q.r, v.kind) : 0; v.x = e[0] - Math.cos(v.a) * k; v.z = e[1] + Math.sin(v.a) * k; v.v = 0; await A.settleWorld(v.x, v.z); A.settle(v, 0, true); A.me.x = v.x; A.me.z = v.z; A.cam.yaw = v.a; this.end(true); }); }
  leave() { // before the end: the rest of the money comes back
    const v = this.v, R = this.A.G.route; if (!v) return; const H = v.hired, left = R ? Math.min(1, Math.max(0, (R.len - R.s) / Math.max(1, H.m))) : 0, back = K1((H.cost - H.r.f[0]) * left); this.end(false); if (back > 0) this.A.kit().pay(back, 'Trả lại phần chưa đi');
  }
  end(done) { const A = this.A, v = this.v; if (!v) return; const h = this.head(); this.v = null; this.last = v; if (A.G.ride === v) { v.v = 0; A.dismount(true); if (v.hired.bus) { const s = Math.sin(v.a), c = Math.cos(v.a), q = { x: v.x - c * 1.9 + s * 2.4, z: v.z + s * 1.9 + c * 2.4 }; A.G.world.resolve(q, .4); A.me.x = q.x; A.me.z = q.z; } } A.G.auto = false; if (A.G.route) A.stopRoute(); if (done) { A.toast(`Đã tới ${v.hired.p.n}`); A.sound.chime(); } A.bubble(h, pick(done ? v.hired.bye || (v.hired.bus ? ['Tới trạm rồi, xuống cẩn thận nha!', 'Trạm này nha bạn ơi!'] : BYE) : ['Xuống đây hả? Ok nha!'])); this.h = null; this.gone.push({ v, t: 7 }); }
  drop(v) { const G = this.A.G, i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1); for (const w of v.hired.all || [v.hired.w]) w.dispose(); this.A.scrap(v); }
  tick(dt) {
    const A = this.A, G = A.G, v = this.v; for (const g of [...this.gone]) { g.v.hired.w.update(dt, { mode: g.v.kind === 'bike' ? 'bike' : 'seat' }); if ((g.t -= dt) > 0) continue; const far = D(g.v, A.me), a = Math.atan2(g.v.x - A.me.x, g.v.z - A.me.z) - A.cam.yaw; if (far > 50 || Math.cos(a) < .2 || g.t < -30) { this.gone.splice(this.gone.indexOf(g), 1); this.drop(g.v); } }
    document.documentElement.classList.toggle('hired', !!v); if (!v) return; if (G.ride !== v) { this.end(false); return; } this.t += dt; v.hired.w.update(dt, { mode: v.kind === 'bike' || !v.open ? 'bike' : 'seat' }); if (!G.route) { this.end(D(v, v.hired.p) < 120 || this.t > 5); return; } G.auto = true; if ((this.say -= dt) < 0) { this.say = 22 + Math.random() * 20; A.bubble(this.head(), pick(v.hired.say || CHAT)); }
  }
  // ---------- your own vehicle ----------
  syncButtons() {
    const shop = this.A.muaxe?.();
    const okBike = !shop || shop.hasBike(this.A.mine.veh.bike.k);
    const okCar = !shop || shop.hasCar(this.A.mine.veh.car.k);
    const b1 = document.querySelector('#drawer [data-key="Digit1"]');
    const b2 = document.querySelector('#drawer [data-key="Digit2"]');
    if (b1) b1.hidden = !okBike;
    if (b2) b2.hidden = !okCar;
  }
  own(kind) {
    const A = this.A, G = A.G, v = G.mine[kind], K = A.kit(), n = kind === 'bike' ? 'xe máy' : 'xe'; if (G.room || G.perch) { A.toast('Ra ngoài rồi hãy gọi xe'); return; } if (G.ride) { A.toast('Xuống xe trước đã'); return; } const id = A.mine.veh[kind].k, shop = A.muaxe?.();
    if (shop && (kind === 'bike' ? !shop.hasBike(id) : !shop.hasCar(id))) return;
    const m = D(v, A.me), c = bring(kind, m); if (!c) { A.call(kind); return; }
    this.ask(`Gọi ${n} của bạn tới đây`, `Xe đang cách đây ${m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km'}. Nhờ người chạy tới hết ${vnd(c)}, bạn có ${vnd(K.money)}.`, [[`Gọi xe, ${vnd(c)}`, () => { if (K.money < c) { A.toast(`Còn thiếu ${vnd(c - K.money)}. Thử tìm việc trong điện thoại`); return; } if (A.call(kind)) K.pay(-c, `Gọi ${n}`); }], ['Chỉ đường tới chỗ xe', () => A.setRoute({ x: v.x, z: v.z, n: `${n} của bạn` })], ['Thôi', null]]);
  }
  work(kind) { const A = this.A, v = A.G.mine[kind], K = A.kit(), c = bring(kind, D(v, A.me)); if (A.call(kind, true) && c && K.money >= c) K.pay(-c, 'Gọi xe máy'); } // for a job: whoever has no money is not left standing
  open() {
    const A = this.A;
    if (A.G.room || A.G.perch) { A.toast('Ra ngoài rồi hãy gọi xe'); return; }
    this.syncButtons();
    const shop = A.muaxe?.();
    const opts = [['Xe dịch vụ, chọn nơi đến', () => { A.openMap(true); A.toast('Bấm vào nơi muốn đến, rồi chọn Gọi xe'); }]];
    if (!shop || shop.hasBike(A.mine.veh.bike.k)) opts.push(['Xe máy của mình tới đây', () => setTimeout(() => this.own('bike'))]);
    if (!shop || shop.hasCar(A.mine.veh.car.k)) opts.push(['Ô tô của mình tới đây', () => setTimeout(() => this.own('car'))]);
    opts.push(['Thôi', null]);
    this.ask('Gọi xe', `Bạn có ${vnd(A.kit().money)}.`, opts);
  }
}
