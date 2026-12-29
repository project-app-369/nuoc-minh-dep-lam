// Asking for a lift. By the road one waves and a passing driver may stop; somebody one knows can be asked while talking.
// Whether they say yes depends on how much people like the player and on the citizen points. It costs nothing.
import { Person, randomLook } from './person.js';
import { sit } from './people.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const NO = ['Mình đang trễ giờ làm, thông cảm nha!', 'Xe mình còn chở má đi chợ nữa bạn ơi!', 'Bữa nay mình đi hướng khác rồi!', 'Yên sau mới lau, để dành cho người yêu tương lai!', 'Mình chạy một mình quen rồi, có người là run tay lái!', 'Gần xịt mà, đi bộ cho khỏe bạn ơi!'], LOW = ['Nghe nói bạn chạy xe ghê lắm, thôi mình né!', 'Điểm công dân vậy mà đòi quá giang hả?', 'Bữa trước bạn leo vỉa hè, mình nhớ mặt đó nha!'], FULL = ['Xe mình đủ hai người rồi, chở ba là sai luật đó!'];
const HI = ['Lên đi! Đằng nào mình cũng chạy qua đó.', 'Đi nhờ hả? Lên xe, đội nón vô nha!', 'Trời nắng vầy ai nỡ bỏ bạn đứng đây.'], SAY = ['Bữa trước mình cũng được người ta chở, giờ chở lại thôi.', 'Hồi đó xe hư giữa đèo, may có người cho đi nhờ.', 'Có người ngồi sau, xe đằm hẳn ra.', 'Khỏi trả tiền, kể chuyện vui nghe là được.', 'Gió biển mát ghê ha!'], BYE = ['Tới rồi nha! Khỏi cảm ơn, bữa nào chở lại người khác là được.', 'Xuống đây nha, đi chơi vui!', 'Tới nơi! Hẹn bữa nào gặp lại trên đường.'];
const DEAR = ['Tưởng chuyện gì, để mình dắt xe ra!', 'Bạn nhờ là mình chở liền!'], SHY = ['Mình với bạn mới biết nhau mà, nói chuyện thêm chút đã nha.', 'Để thân thêm chút rồi mình chở nha.'], MAD = 'Thôi, đang bực, chở là chạy quạu đó.';

export class Hitch {
  constructor(A) { this.A = A; this.on = false; this.t = 0; }
  get civic() { return this.A.civic().points / 100; }
  odds(like, known) { // a stranger goes by the points and by how many people already gave the player their number
    const c = this.civic; return clamp((known ? .12 + .09 * like : .1 + .06 * like + Math.min(.2, this.A.kit().friends.length * .025)) + (known ? .15 : .35) * c, .02, .95) * (c < .5 ? .5 : 1);
  }
  road() { const m = this.A.me, q = this.A.G.world.nearestRoad(m.x, m.z); return q && q.d - q.r.w / 2 < 6 ? q : null; }
  start() {
    const A = this.A, G = A.G; if (this.on) { this.stop(); return; } if (G.room || G.perch || G.trip) { A.toast('Ra ngoài đường rồi hãy vẫy xe'); return; } if (G.ride) { A.toast('Bạn đang có xe rồi mà'); return; } if (!this.road()) { A.toast('Ra sát lề đường rồi hãy vẫy xe'); return; }
    this.on = true; this.t = 0; this.wave = 0; this.said = 0; const p = this.odds(0); A.toast(`Đang vẫy xe xin quá giang. ${p > .4 ? 'Người ta quý bạn lắm, sẽ mau có xe' : p > .2 ? 'Chờ một chút sẽ có người dừng' : 'Điểm công dân thấp nên ít người dám dừng'}`);
  }
  stop(say) { this.on = false; if (this.v) { this.v.picks = null; this.v = null; } if (say) this.A.toast(say); }
  offer() { return this.on ? { n: 'Thôi vẫy xe', go: () => this.stop() } : null; }
  mouth(v) { return v.mouth ??= { npc: true, name: 'Người đi đường', p: v.rider || { h: 1.4, root: v.root }, look: v.rider?.look || (v.face ??= randomLook(Math.random, 'lon')), get x() { return v.x; }, get z() { return v.z; }, get y() { return v.y + (v.kind === 'bike' ? .3 : .1); } }; }
  tick(dt) {
    if (!this.on) return; const A = this.A, G = A.G, me = A.me; if (G.ride || G.room || G.perch || G.trip || G.talk || G.fall || G.night?.st) { this.stop(); return; } if (me.v > 1.2 && !this.v) { this.stop('Bạn đi rồi nên thôi vẫy xe'); return; } const q = this.road(); if (!q) { this.stop(); return; }
    this.t += dt; if (!this.v) { me.a = Math.atan2(q.x - me.x || Math.sin(q.a), q.z - me.z || Math.cos(q.a)); if ((this.wave -= dt) < 0) { this.wave = 3.2; me.doll.emote('vay', 'vui'); } if (this.t > 90) { this.stop('Chưa ai dừng. Thử ra đường đông hơn, hoặc hỏi người quen nhé'); return; } }
    const v = this.v; if (v) { if (!G.crowd.traffic.includes(v) || !v.picks) { this.v = null; return; } if (!this.asked && Math.abs(v.v) < .5 && D(v, me) < 11) { this.asked = 1; this.where(this.mouth(v), v, p => p ? this.take(v, p) : this.stop()); } return; }
    for (const v of G.crowd.traffic) {
      if (v.hitched || !v.root.visible) continue; const s = Math.sin(v.a), c = Math.cos(v.a), x = me.x - v.x, z = me.z - v.z, f = x * s + z * c, w = Math.abs(x * -c + z * s); if (f < 9 || f > 34 || w > 9 || v.v < 1) continue; v.hitched = 1; if (/bagac|xichlo|taxi|xedien|tai|ben|khach|bus|dapdien/.test(v.type) || v.fare || v.shut) continue;
      if (v.rider2) { if (Math.random() < .3) A.bubble(this.mouth(v), pick(FULL)); continue; } if (v.kind === 'bike' && !v.rider?.mesh) continue; const p = this.odds(0) * (1 + Math.min(1, this.t / 40)); /* somebody left standing there gets more pity */ if (Math.random() < p) { v.picks = { x: me.x - s, z: me.z - c, t: 60 }; this.v = v; this.asked = 0; A.bubble(this.mouth(v), 'Đi đâu đó bạn?'); return; } if (Math.random() < .45) A.bubble(this.mouth(v), pick(this.civic < .5 ? LOW : NO));
    }
  }
  where(w, v, done) { // your own goal if there is one, places the driver is passing, or home
    const A = this.A, G = A.G, me = A.me, R = G.route, L = [], a = v ? v.a : null; if (R) { const e = R.along(R.len); L.push([`Tới ${R.n}`, { x: e[0], z: e[1], n: R.n }]); }
    const P = A.places.filter(p => !p.at && D(p, me) > 450 && D(p, me) < 4500 && p.n !== R?.n && (a === null || (p.x - me.x) * Math.sin(a) + (p.z - me.z) * Math.cos(a) > 0)).sort(() => Math.random() - .5).slice(0, R ? 1 : 2); for (const p of P) L.push([`Tới ${p.n}`, p]); const h = A.home().at; if (!v && h?.c && D(h, me) > 400) L.push(['Về nhà mình', { x: h.x, z: h.z, n: 'nhà' }]);
    A.life().ask(v ? 'Có người dừng lại rồi' : w.name, v ? 'Đi đâu đó bạn? Tiện đường thì mình chở cho.' : `${pick(DEAR)} Bạn muốn đi đâu?`, [...L.map(([n, p]) => [n, () => done(p)]), ['Thôi, cảm ơn', () => { if (v) A.bubble(w, 'Ok, vậy mình đi nha!'); done(null); }]]);
  }
  beg(w) { // while talking: what they answer, and whether they go
    const A = this.A, k = A.likes(w); if (w.look.age === 'be' || w.look.age === 'thieu') return ['Dạ em chưa có bằng lái ạ!']; if (w.local || w.seller) return ['Mình phải ở đây trông hàng, lúc khác nha!']; if (w.p.mood === 'gian') return [MAD]; if (w.lead || A.G.crowd.list.some(q => q.lead === w)) return ['Mình đi chung với người ta, xe hết chỗ rồi.']; if (this.civic < .3 && k < 8) return [pick(LOW)];
    w.lifts ??= Math.random(); return w.lifts < this.odds(k, true) + (w.p.mood === 'vui' ? .05 : 0) ? [pick(DEAR), true] : [pick(SHY)];
  }
  go(w) { this.where(w, null, p => p && this.take(null, p, w)); }
  async take(v, p, w) {
    const A = this.A, G = A.G, me = A.me, R = A.goi(); this.on = false; this.v = null; if (G.ride || G.room || R.v || (v ? !G.crowd.traffic.includes(v) : !G.crowd.list.includes(w))) return;
    await A.fade(v ? 'Lên xe nào' : `${w.name} dắt xe ra`, async () => {
      G.follow = null; let d; if (v) { G.crowd.traffic.splice(G.crowd.traffic.indexOf(v), 1); v.picks = null; v.path = null; v.npc = v.bot = false; d = v.rider; v.root.visible = true; G.crowd.lod?.(v, 0); G.vehicles.push(v); } else { const q = G.world.nearestRoad(me.x, me.z); if (!q) return; v = A.addVehicle('bike', pick(['#c8232c', '#2c5da8', '#e9e6de', '#3f7f6b']), q.x, q.z, q.a, pick(['so', 'ga', 'evo'])); const s = Math.sin(v.a), c = Math.cos(v.a), e = q.r.o ? 0 : Math.min(3, q.r.w * .22); v.x -= c * e; v.z += s * e; G.crowd.list.splice(G.crowd.list.indexOf(w), 1); d = w.p; d.setLook({ ...w.look, hat: 'baohiem', cane: 0 }); d.root.visible = true; }
      if (!d) { d = new Person(v.face || randomLook(Math.random, 'lon'), true); d.root.visible = false; } v.lean.add(d.root); sit(d, v.seat); v.rider = null; v.st = v.slip = 0; v.hired = { p, r: { f: [0, 0, 0], n: 'Đi nhờ', kind: v.kind }, cost: 0, m: 1, w: d, say: SAY, bye: BYE, lift: 1, who: w }; R.v = v; R.h = null; R.t = 0; R.say = 12;
      v.own = true; A.mount(v); v.own = false; if (v.kind === 'bike') { sit(me.doll, v.seat2); v.pose = 'pill'; } me.x = v.x; me.z = v.z; A.settle(v, 0, true); A.cam.yaw = v.a; if (!A.setRoute(p, true)) { R.v = null; A.dismount(true); R.drop(v); return; } G.auto = true; A.sound.chime();
    }); if (R.v === v) setTimeout(() => R.v === v && A.bubble(R.head(), pick(HI)), 600);
  }
}
