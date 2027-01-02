// Passers-by and traffic: who is on the street, how they move, what they say.
import { team, dressed } from './mau.js';
import { far, frame } from './thua.js';
import { limitOf } from './speed.js';
import * as THREE from 'three';
import { Person, cast, randomLook, TUMBLE_T, LEAP_T } from './person.js';
import { makeBike, makeCar, BIKES, CARS } from './models.js';
import { LOAD, addLoad } from './xeviet.js';
import { TUNE } from './drive.js';
import { PLACES } from './landmarks.js';
import { vehicleMaterial } from './vehicles.js';
import * as T from './talk.js';
import { makePho, farGeometry, PHO2, PHO4, TUNE2 } from './xepho.js';
import { theoGio, lac } from './dodem.js';
import { gameTime } from './gio.js';
import { choose, addBox, isBig } from './doan.js';
import { start, drive as steerOn, pose, rush } from './lach.js';

const pick = a => a[Math.random() * a.length | 0], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// a fixed cast, so body shapes and faces are built once and shared
const CAST = { be: 12, thieu: 10, lon: 34, gia: 14 }; for (const a in CAST) CAST[a] = Array.from({ length: CAST[a] }, (_, i) => randomLook(Math.random, a, i % 2));
const PE_COLORS = [['#1685c9', '#1e293b'], ['#1f9d63', '#1e293b'], ['#f7b118', '#1f2937'], ['#d8342b', '#1e293b']];
const BAG_COLORS = ['#1685c9', '#f7b118', '#e8442e', '#3fae6b', '#f0567d', '#22252b'];
export const studentLook = (f = Math.random() < .5 ? 1 : 0, age = Math.random() < .45 ? 'be' : 'thieu') => {
  const base = randomLook(Math.random, age, f), mode = Math.random();
  const bag = Math.random() < .88 ? pick(BAG_COLORS) : '';
  const glasses = Math.random() < .28 ? 1 : 0;
  if (mode < .36) return { ...base, f, age, ao: 'hocsinh', topC: '#fffaf0', botC: '#1e3a8a', quan: 'dai', giay: pick(['trang', 'den', 'xanh']), print: '', bag, glasses, cane: 0, hat: '' }; // white shirt tucked + navy pants
  if (mode < .62) return { ...base, f, age, ao: 'somi', topC: '#fffaf0', botC: pick(['#1e3a8a', '#262a33']), quan: f ? 'lung' : 'dai', giay: pick(['trang', 'den']), print: '', bag, glasses, cane: 0, hat: '' }; // untucked/casual white shirt + dark pants/skirt look
  if (mode < .84) { const [tc, bc] = pick(PE_COLORS); return { ...base, f, age, ao: 'sot', topC: tc, botC: bc, quan: 'dai', giay: pick(['trang', 'do', 'xanh']), print: 'soc', printC: '#fffaf0', bag, glasses, cane: 0, hat: '' }; } // PE uniform with long track pants
  const [tc, bc] = pick(PE_COLORS); return { ...base, f, age, ao: 'lung', topC: tc, botC: bc, quan: 'sot', giay: 'trang', print: '', bag, glasses, cane: 0, hat: '' }; // PE uniform with shorts
};
for (let i = 0; i < 6; i++) CAST.thieu.push(studentLook(i % 2, 'thieu'));
for (let i = 0; i < 6; i++) CAST.be.push(studentLook(i % 2, 'be'));
const RIDERS = [...CAST.thieu.slice(0, 5), ...CAST.lon.slice(0, 11), ...CAST.gia.slice(0, 3)].map(l => ({ ...l, hat: 'baohiem', cane: 0 })), DRIVERS = CAST.lon.concat(CAST.gia).filter(l => !l.f).map(l => ({ ...l, hat: Math.random() < .6 ? 'nonla' : 'luoitrai', cane: 0, bag: '' })), ages = () => { const q = Math.random(); return q < .22 ? 'thieu' : q < .76 ? 'lon' : 'gia'; };
// sets a person down on a seat, whatever their height
export const sit = (p, seat) => { p.root.position.set(seat[0], seat[1] + .9 - p.hipY, seat[2]); p.root.rotation.set(0, 0, 0); };
const NAM = ['Tâm', 'Hùng', 'Phúc', 'Khoa', 'Minh', 'Bình', 'Tài', 'Dũng', 'Sơn', 'Quân'], NU = ['Lan', 'Hoa', 'Mai', 'Hạnh', 'Thảo', 'Vy', 'Ngọc', 'Yến', 'Trang', 'Nhung'];
const call = l => l.age === 'be' ? 'Bé' : l.age === 'thieu' ? pick(['Em', 'Bạn']) : l.old ? (l.f ? 'Bà' : 'Ông') : (l.f ? pick(['Chị', 'Cô', 'Em']) : pick(['Anh', 'Chú', 'Em']));
export const nameOf = l => `${call(l)} ${pick(l.f ? NU : NAM)}`;

const L = (o) => ({ f: 0, age: o.old ? 'gia' : 'lon', build: 'vua', skin: '#c48c5e', hair: 'ngan', hairC: '#17120f', top: 'somi', topC: '#f4efe4', mark: '', bottom: 'dai', botC: '#22252b', hat: '', hatC: '#2f6f8f', shoe: '#3a2c24', bag: '', scale: 1, ...o });
const LOCALS = { // people who always stay near their place
  'cong-vien': ['Chú Bảy xe ôm', L({ top: 'thun', topC: '#3c8d5f', hat: 'baohiem', hatC: '#3c8d5f', build: 'dam' })], 'tran-hung-dao': ['Ông Tư', L({ old: 1, hairC: '#9a9a98', hat: 'taibeo', hatC: '#c9b99a', beard: 1, cane: 1, build: 'gay', scale: .92 })], 'nha-tho': ['Cô Maria Hạnh', L({ f: 1, hair: 'dai', top: 'aodai', topC: '#f4efe4', botC: '#f4efe4', scale: .95 })], 'bach-dinh': ['Hướng dẫn viên Vy', L({ f: 1, hair: 'bui', top: 'aodai', topC: '#2f7fb5', botC: '#f4efe4', scale: .95 })],
  'bao-tang': ['Thầy Khoa', L({ glasses: 1, topC: '#6fb7b0' })], 'hai-dang': ['Chú Sơn gác đèn', L({ topC: '#29335c', hat: 'luoitrai', hatC: '#29335c' })], 'chua-kito': ['Bà Sáu nước mía', L({ f: 1, old: 1, hair: 'bui', hairC: '#9a9a98', top: 'baba', topC: '#8e4585', hat: 'nonla', scale: .92 })], 'nghinh-phong': ['Nhiếp ảnh Quân', L({ hair: 'undercut', top: 'thun', topC: '#f0b429', bag: '#22252b' })], 'bai-sau': ['Anh Tài cứu hộ', L({ top: 'balo', topC: '#d8342b', bottom: 'sooc', botC: '#d8342b', skin: '#a56f47', build: 'cobap', scale: 1.05 })],
  'cho-vung-tau': ['Cô Ba bán trái cây', L({ f: 1, hair: 'bui', top: 'baba', topC: '#d95f76', hat: 'nonla', build: 'map', scale: .9 })], 'thich-ca': ['Bác Bình', L({ old: 1, hairC: '#9a9a98', topC: '#c9b99a' })], 'duc-me': ['Chị Ngọc', L({ f: 1, hair: 'dai', top: 'somi', topC: '#6fb7b0', bottom: 'vay', scale: .96 })], 'ho-may': ['Em Trang', L({ f: 1, hair: 'bob', top: 'thun', topC: '#f0b429', bottom: 'sooc', botC: '#2c4a6e', scale: .92 })], 'ben-tau': ['Chú Hùng ngư dân', L({ skin: '#a56f47', top: 'balo', topC: '#2f7fb5', bottom: 'sooc', hat: 'nonla' })], 'tho-trang': ['Chị Thảo', L({ f: 1, hair: 'dai', top: 'thun', topC: '#e4572e', bag: '#f0b429', scale: .95 })], 'chi-linh': ['Anh Phúc', L({ hair: 'undercut', top: 'thun', topC: '#6fb7b0', bottom: 'sooc' })], 'dau-khi': ['Kỹ sư Minh', L({ topC: '#e4752e', botC: '#e4752e', hat: 'baohiem', hatC: '#f4efe4' })],
};

const FEET = new Set(['footway', 'path', 'steps', 'pedestrian']), ALLEY = r => !FEET.has(r.k) && r.sw <= .8;
class Path { // along the street graph. who.off(e) = how far beside the middle line to keep (positive: right-hand side), who.pick(path, edges) = the next edge
  constructor(nav, drive, who) { this.nav = nav; this.drive = drive; this.who = who; }
  start(n, e) { this.a = n; this.e = e; this.s = Math.random() * e[1]; this.turn(); }
  way(a, e) { const N = this.nav, l = e[1] || 1; return [(N.X[e[0]] - N.X[a]) / l, (N.Z[e[0]] - N.Z[a]) / l]; }
  turn() { // choose what comes after this edge, and where the two lines beside the streets meet, so that nobody cuts across the crossing
    const N = this.nav, b = this.e[0], L = N.E[b].filter(e => N.ok(e[2], e[3], this.drive) && (!this.drive || e[2].k !== 'service')); this.nx = this.who.pick(this, L); this.end = this.e[1]; this.from = 0; const n = this.nx; if (!n || n.back) return;
    const [dx, dz] = this.way(this.a, this.e), [ex, ez] = this.way(b, n.e), o1 = this.who.off(this.e, this.side), o2 = this.who.off(n.e, n.side), c = dx * ez - dz * ex; if (Math.abs(c) < .17) return; const vx = -ez * o2 + dz * o1, vz = ex * o2 - dx * o1; this.end += clamp((vx * ez - vz * ex) / c, -14, 9); this.from = clamp((vx * dz - vz * dx) / c, -9, 14);
  }
  next() {
    const n = this.nx, over = Math.max(0, this.s - this.end); if (!n) return false; if (n.back) { this.about(); return true; } const f = this.from; this.a = this.e[0]; this.e = n.e; this.side = n.side; this.s = f + over; this.turn(); return true;
  }
  about() { const [b, l, r, , i] = this.e, e = this.nav.E[b].find(e => e[0] === this.a && e[2] === r && e[4] === i); if (!e) return false; this.a = b; this.e = e; this.s = Math.max(0, l - this.s); this.side = -this.side; this.turn(); return true; } // the other way on the same pavement
  go(d) { this.s += d; let k = 0; while (this.s > this.end) if (!this.next() || ++k > 12) return k > 12; return true; }
  at(off) { const N = this.nav, a = this.a, [dx, dz] = this.way(a, this.e); return [N.X[a] + dx * this.s - dz * off, N.Z[a] + dz * this.s + dx * off]; }
  beside(x, z) { const [dx, dz] = this.way(this.a, this.e); return (x - this.nav.X[this.a]) * -dz + (z - this.nav.Z[this.a]) * dx; }
}
export const HURRY = .2; // one taxi driver in five goes 10 to 20% over the limit
export const JAY = .025, MIX = 8; // share of walkers who step into the road, motorbikes for each car 
const NEW = new Set([...PHO2, ...PHO4]), build = (bike, c, k) => NEW.has(k) ? makePho(c, k) : (bike ? makeBike : makeCar)(c, k);

const LANE = r => !r.o && r.w < 4.5; // an alley used both ways where a car and anybody else cannot pass each other
export class Crowd {
  constructor(scene, world, nav, walkers, cars, lite, settle, specs) {
    Object.assign(this, { scene, W: world, nav, lite, settle, specs, cars, n: walkers }); this.list = []; this.traffic = []; this.locals = new Map(); this.first = true;
  }
  pickEdge(x, z, r0, r1, drive, cam) { // a street edge in the ring r0..r1, out of sight when possible
    const W = this.W, N = this.nav; let back = null; for (let q = 0; q < 26; q++) {
      const t = Math.random() * 6.2832, R = r0 + Math.random() * (r1 - r0), px = x + Math.sin(t) * R, pz = z + Math.cos(t) * R, L = W.roadAt.get(W.roadKey ? W.roadKey(px, pz) : W.ck(px, pz)); if (!L) continue; const [r, s] = pick(L); if (drive && (r.k === 'service' || !N.ok(r, 1, true))) continue; if (drive && q < 14 && r.w < 7) continue; const p = r.fine[s], d = Math.hypot(p[0] - x, p[1] - z); if (d < r0 || d > r1 * 1.25 || (W.inWater ? W.inWater(p[0], p[1]) : W.height(p[0], p[1]) < .6)) continue;
      let i = -1; for (let u = 0; u <= s; u++) if (r.vert[u]) i++; const fwd = (drive && r.o) || Math.random() < .5, a = r.nodes[fwd ? i : i + 1], e = N.E[a].find(e => e[2] === r && e[4] === i); if (!e) continue; back = [a, e, p]; if (drive && q < 20 && (N.X[e[0]] - N.X[a]) * (x - p[0]) + (N.Z[e[0]] - N.Z[a]) * (z - p[1]) < 0) continue; /* mostly coming this way, on the bigger streets */ if (cam && d < 60) { const vx = p[0] - cam.x, vz = p[1] - cam.z; if (vx * cam.dx + vz * cam.dz > 0) { if (!drive) back = null; continue; } } if (!drive) { const sd = Math.random() < .5 ? 1 : -1, w = q < 14 ? 2 : 1, k = this.paved(e, sd) >= w ? sd : this.paved(e, -sd) >= w ? -sd : 0; if (!k) { back = null; continue; } back[3] = k; } return back; } return back;
  }
  addWalker(x, z, cam, near) {
    const g = this.pickEdge(x, z, near ? 7 : 26, 95, false, near ? null : cam); if (!g) return; const look = this.wear(pick(CAST[ages()])), p = new Person(look, true), path = this.walk(g[0], g[1], g[3]);
    const w = { npc: true, p, look, name: nameOf(look), path, wild: path.who.wild, get side() { return this.path?.side || 1; }, x: 0, z: 0, y: 0, a: 0, v: 0, pace: (look.cane ? .5 : { thieu: 1.25, lon: 1.05, gia: .7 }[look.age]) + Math.random() * (look.cane ? .15 : .55), t: 4 + Math.random() * 20, state: 'walk', k: 0, like: 0, push: 0 }; const m = Math.random(); p.setMood(m < .42 ? 'thuong' : m < .76 ? 'vui' : m < .87 ? 'buon' : m < .94 ? 'gian' : 'ngac'); if (!look.old && Math.random() < .07) w.pace = 3.1;
    const e = g[1][0], a = g[0], N = this.nav; path.s = clamp((g[2][0] - N.X[a]) * (N.X[e] - N.X[a]) / (g[1][1] || 1) + (g[2][1] - N.Z[a]) * (N.Z[e] - N.Z[a]) / (g[1][1] || 1), 0, g[1][1]); [w.x, w.z] = path.at(this.off(w)); w.a = Math.atan2(N.X[e] - N.X[a], N.Z[e] - N.Z[a]); this.scene.add(p.root); this.list.push(w); if (w.pace < 2 && Math.random() < .36 && this.list.length < this.n + 4) this.friend(w);
  }
  wear(L, mild) { return theoGio(L, gameTime().h, mild); } // what this person has on at this hour: js/dodem.js
  off(w) { return w.path.who.off(w.path.e, w.path.side); }
  paved(e, side) { // 2: a real pavement on that side, 1: only the edge of an alley, 0: a median or another carriageway
    const r = e[2]; if (FEET.has(r.k)) return 2; const g = side * e[3], C = r.pv ??= {}, k = e[4] * 2 + (g > 0 ? 1 : 0); if (C[k] !== undefined) return C[k]; const [px, pz] = r.pts[e[4]], [qx, qz] = r.pts[e[4] + 1], l = Math.hypot(qx - px, qz - pz) || 1, nx = -(qz - pz) / l * g, nz = (qx - px) / l * g, W = this.W; let bad = 0; const flat = r.sw <= .8;
    for (const t of [.25, .5, .75]) { const x = px + (qx - px) * t, z = pz + (qz - pz) * t, o = r.w / 2 + (flat ? .35 : r.sw * .5); let no = W.lane(x + nx * o, z + nz * o, flat ? -.35 : -.15); if (r.o) for (let q = 3; q < 12 && !no; q += 3) no = W.lane(x + nx * (o + q), z + nz * (o + q), -.2); if (no) bad++; } return C[k] = bad > 1 ? 0 : flat ? 1 : 2;
  }
  walk(a, e, side) { // the way of somebody on foot. Nearly everybody stays on the pavement and goes round the block; a few cross or walk in the road
    const C = this, wild = Math.random() < JAY, who = { wild, road: 0, off(e, side = 1) { const r = e[2]; return side * (FEET.has(r.k) ? Math.min(.6, r.w / 4) : who.road === e ? r.w / 2 - .9 : r.sw > .8 ? r.w / 2 + r.sw * .5 : r.w / 2 + .15); },
      pick(p, L) {
        const b = p.e[0], [dx, dz] = p.way(p.a, p.e), O = L.filter(e => !(e[0] === p.a && e[2] === p.e[2] && e[4] === p.e[4])); if (!O.length) return { back: 1 }; if (wild) { const e = pick(O); who.road = Math.random() < .4 ? e : 0; return { e, side: Math.random() < .5 ? 1 : -1 }; }
        const J = C.W.lights?.crossing(b), back = Math.atan2(-dz, -dx), T = O.map(e => { const [x, z] = p.way(b, e), t = Math.atan2(z, x) - back, m = (p.side > 0 ? -t : t) % 6.2832; return [m < 1e-6 ? m + 6.2832 : m, e]; }).sort((q, r) => q[0] - r[0]); // the first street met on this side is the only one reached without crossing
        if (J && T.length > 1 && Math.random() < .45) { const over = T[0][1], on = T[1][1], arm = J.arms.find(a => a.n === b && a.r === over[2]), [x, z] = p.way(b, on); if (arm && x * dx + z * dz > .8 && C.paved(on, p.side)) return { e: on, side: p.side, halt: { J, ph: arm.ph, w: over[2].w / 2 + 1.1 } }; } // straight on over the zebra, when the lights let people cross
        for (const [, e] of T) { if (FEET.has(e[2].k) && T.length > 1 && !FEET.has(p.e[2].k) && Math.random() < .6) continue; const k = C.paved(e, p.side); if (!k || k === 1 && !ALLEY(p.e[2]) && Math.random() < .6) return { back: 1 }; return { e, side: p.side }; } return { back: 1 };
      } }, p = new Path(this.nav, false, who); p.side = side || 1; p.start(a, e); return p;
  }
  friend(w) { // some people are out with a child or a friend
    const a = w.look.age, kid = a === 'lon' && Math.random() < .55, look = this.wear(pick(CAST[kid ? 'be' : a].filter(l => l !== w.look))), p = new Person(look, true), side = -w.side; p.setMood(w.p.mood === 'vui' || kid ? 'vui' : 'thuong');
    const q = { npc: true, p, look, name: nameOf(look), path: null, lead: w, sx: kid ? .58 : .68, x: w.x + Math.cos(w.a) * side * .7, z: w.z - Math.sin(w.a) * side * .7, y: 0, a: w.a, v: 0, pace: w.pace, t: 9, state: 'walk', k: 0, like: 0, push: 0 }; this.scene.add(p.root); this.list.push(q);
  }
  join(w) { // back onto the street graph from wherever someone stands
    const r = this.W.nearestRoad(w.x, w.z, true), N = this.nav; if (!r || !r.r?.nodes || !r.r?.vert) return false; let i = -1; for (let u = 0; u <= r.i; u++) if (r.r.vert[u]) i++; if (i < 0) return false; const a = r.r.nodes[i], e = N.E[a]?.find(e => e[2] === r.r && e[4] === i); if (!e) return false; const b = e[0], l = e[1] || 1; let p = this.walk(a, e, 1); const sd = p.beside(w.x, w.z) < 0 ? -1 : 1; if (sd < 0) p = this.walk(a, e, this.paved(e, -1) || !this.paved(e, 1) ? -1 : 1); else if (!this.paved(e, 1) && this.paved(e, -1)) p = this.walk(a, e, -1); p.s = clamp(((w.x - N.X[a]) * (N.X[b] - N.X[a]) + (w.z - N.Z[a]) * (N.Z[b] - N.Z[a])) / l, 0, e[1]); w.path = p; w.wild = p.who.wild; w.back = 1; return true;
  }
  addTraffic(x, z, cam) {
    const g = this.pickEdge(x, z, this.first ? 20 : 80, 150, true, cam); if (!g) return; const nb = this.traffic.reduce((n, v) => n + (v.kind === 'bike'), 0), bike = LANE(g[1][2]) || nb < (this.party ? 16 : MIX) * (this.traffic.length - nb), Q = choose(bike, g[1][2].w), { kind, T } = Q, big = isBig(kind), v = { ...build(bike, Q.c, kind), spec: { ...this.specs[bike ? 'bike' : 'car'], ...TUNE[kind], ...TUNE2[kind] }, x: 0, y: 0, z: 0, a: 0, v: 0, tilt: 0, npc: true, bot: true, job: Q.job }, hug = Math.random();
    const path = new Path(this.nav, true, { off: e => this.lane(e, bike, hug), pick: (p, L) => { const r = p.e[2], roomy = big ? L.filter(e => e[2].w >= 7) : L, N = big ? roomy.length ? roomy : L.filter(e => e[2].w >= 5.5) : bike ? L : L.filter(e => !LANE(e[2])), F = N.filter(e => e[0] !== p.a), P = F.length ? F : N.length || big ? N : L; /* cars stay out of alleys where two cannot pass, big ones keep to the wide streets */ if (!P.length) return null; const same = P.filter(e => e[2].n && e[2].n === r.n); return { e: same.length && Math.random() < .7 ? same[0] : (P.sort((q, u) => u[2].w - q[2].w), P[Math.random() ** 1.8 * P.length | 0]), side: 1 }; } });
    path.start(g[0], g[1]); v.path = path; v.pace = !bike && (/^taxi/.test(kind) || Q.job === 'khach') && Math.random() < HURRY ? 1.1 + Math.random() * .1 : .9 + Math.random() * .1; /* share of the speed limit */ v.lat = this.lane(path.e, bike, hug); v.hug = hug; let ok = false; for (let q = 0; q < 8 && !ok; q++) { [v.x, v.z] = path.at(v.lat); ok = !this.traffic.some(o => Math.hypot(o.x - v.x, o.z - v.z) < (o.hl || 1) + 5); if (!ok) path.start(g[0], g[1]); } if (!ok) { this.freeCar(v); return; } const N = this.nav; v.a = Math.atan2(N.X[path.e[0]] - N.X[path.a], N.Z[path.e[0]] - N.Z[path.a]);
    if (bike) { if (Q.load) addLoad(v, Q.load); v.rider = new Person(T ? dressed(this.wear(pick(RIDERS.slice(5)), true), T, true) : { ...this.wear(pick(kind === 'dapdien' || kind === 'so5' ? RIDERS.slice(0, 5) : RIDERS)) }, true); sit(v.rider, v.seat); v.lean.add(v.rider.root); if (Q.job === 'giao') addBox(v, T.top); else if (!Q.load && kind !== 'dapdien' && Math.random() < (Q.job ? .55 : .33)) { v.rider2 = new Person(!Q.job && Math.random() < .3 ? { ...this.wear(pick(CAST.be)), hat: 'baohiem' } : this.wear(pick(RIDERS)), true); sit(v.rider2, v.seat2); v.lean.add(v.rider2.root); } for (let i = 0; i < 30; i++) { v.rider.update(.05, { mode: 'bike' }); v.rider2?.update(.05, { mode: 'pill' }); } } else if (v.open) { v.rider = new Person({ ...this.wear(pick(DRIVERS), true) }, true); sit(v.rider, v.seat); v.lean.add(v.rider.root); if ((v.pose || kind === 'xedien' || kind === 'bus') && kind !== 'bagac' && Math.random() < .75) { v.rider2 = new Person({ ...this.wear(pick(CAST.lon)), hat: '' }, true); sit(v.rider2, v.seat2); v.lean.add(v.rider2.root); v.fare = 1; } for (let i = 0; i < 30; i++) { v.rider.update(.05, { mode: v.pose || 'seat' }); v.rider2?.update(.05, { mode: 'seat' }); } }
    if (v.rider) { v.rider.root.visible = !!v.rider.mesh; v.rider.ready?.then?.(() => { if (!v.rider.mesh) return; sit(v.rider, v.seat); v.rider.root.visible = true; v.far = -1; }); }
    if (v.rider2) { v.rider2.root.visible = !!v.rider2.mesh; v.rider2.ready?.then?.(() => { if (!v.rider2.mesh) return; sit(v.rider2, v.seat2); v.rider2.root.visible = true; v.far = -1; }); }
    v.root.visible = !v.rider || !!v.rider.mesh; this.scene.add(v.root); this.settle(v, 0, true); start(v); this.traffic.push(v);
  }
  lane(e, bike, hug) { const r = e[2], w = r.w; if (!bike) return r.o ? w * (w > 7 && hug < .5 ? -.12 : .2) : w >= 11 ? w * .36 : Math.max(0, Math.min(Math.max(w * .25, 1.2), w / 2 - 1.15)); return Math.min(w / 2 - .45, r.o ? w * (.05 + hug * .35) : w * (.24 + hug * .17)); } // everybody keeps right; motorbikes nearer the kerb
  // ---------- finding a way round ----------
  crowdNear(w, me, ride) { // everything that moves or stands within a few steps (plus street vendor carts & signs)
    const A = []; for (const o of this.list) if (o !== w && Math.abs(o.x - w.x) < 7 && Math.abs(o.z - w.z) < 7 && o !== w.lead && o.lead !== w) A.push([o.x, o.z, Math.sin(o.a) * o.v, Math.cos(o.a) * o.v, .32]);
    if (!ride) A.push([me.x, me.z, Math.sin(me.a) * (me.v || 0), Math.cos(me.a) * (me.v || 0), .44]);
    for (const o of this.obstacles || []) if (Math.abs(o.x - w.x) < 8 && Math.abs(o.z - w.z) < 8) A.push([o.x, o.z, 0, 0, o.r || .75]);
    for (const L of [this.traffic, this.hooks?.parked || []]) for (const v of L) if (Math.abs(v.x - w.x) < 11 && Math.abs(v.z - w.z) < 11) { const s = Math.sin(v.a), c = Math.cos(v.a), h = v.spec.half, r = v.kind === 'car' ? 1.1 : .55; for (const k of v.kind === 'car' ? [-1, 0, 1] : [-.6, .6]) A.push([v.x + s * h * k, v.z + c * h * k, s * v.v, c * v.v, r]); } return A;
  }
  steer(w, want, A, near) { // look at several headings and take the one that stays free with predictive TTC and right-hand bias
    let best = want, bc = 1e9, hit = false; const W = this.W, sp = Math.max(.8, w.pace), q = { x: 0, z: 0 }; for (const t of [0, .32, -.32, .68, -.68, 1.08, -1.08, 1.55, -1.55, 2.15, -2.15]) {
      const a = want + t, s = Math.sin(a), c = Math.cos(a); let k = Math.abs(t) * .85 + (t < 0 ? .08 : 0) + (w.bend && Math.sign(t) === -w.bend ? .75 : 0); for (const m of [.55, 1.1, 1.8, 2.5]) { q.x = w.x + s * m; q.z = w.z + c * m; const x = q.x, z = q.z; if (W.resolve(q, .27) && Math.hypot(q.x - x, q.z - z) > .05) { k += m < .8 ? 9 : m < 1.3 ? 4.5 : m < 2 ? 2 : .8; break; } }
      for (const [ox, oz, vx, vz, r] of A) { const ex = ox - w.x, ez = oz - w.z, ux = s * sp - vx, uz = c * sp - vz, u2 = ux * ux + uz * uz || 1e-3, T = clamp((ex * ux + ez * uz) / u2, 0, 3.6), d = Math.hypot(ex - ux * T, ez - uz * T), R = r + .36; if (d < R && (ex * s + ez * c) > -.15) k += (1.35 - T * .28) * 6.5 * (1.15 - d / R); }
      if (near && Math.abs(t) > .1 && this.W.lane(w.x + s * 1.1, w.z + c * 1.1, -.1)) k += 3; if (!t && k > .4) hit = true; if (k < bc - 1e-6) { bc = k; best = a; w.bent = t; } }
    if (w.bent) w.bend = Math.sign(w.bent); else if (!hit) w.bend = 0; w.tight = bc > 5; return best;
  }
  waits(w) { const h = w.path.nx?.halt; if (!h || h.ok || w.path.end - w.path.s > h.w + .5) return false; if (this.W.lights.foot(h.J, h.ph)) { h.ok = 1; this.crossed = (this.crossed || 0) + 1; return false; } return true; } // at the kerb, until people may cross
  turnBack(w) { return w.path.about(); } // same pavement, the other way
  mind(w, dt, moved, me, d) { // notice when no headway is made, and do something about it
    if (w.v < .35 && w.want < .3) { w.stuck = 0; return; } const ok = moved > w.want * dt * .35; w.stuck = Math.max(0, (w.stuck || 0) + (ok ? -dt * 1.5 : dt)); if (w.stuck > .7 && !w.tried) { w.tried = 1; w.bend = -(w.bend || (Math.random() < .5 ? 1 : -1)); if (d < 2.2 && !(w.hush > 0)) { w.hush = 12; this.hooks?.say?.(w, T.blocked(w)); w.p.emote('noi', w.p.mood); } } else if (w.stuck > 1.6 && w.tried === 1) { w.tried = 2; w.path && this.turnBack(w); w.back = 1; } else if (w.stuck > 3 && w.tried === 2) { w.tried = 3; w.path && this.turnBack(w); w.back = 1; } else if (w.stuck > 6) { w.stuck = 0; w.tried = 0; if (w.d > 25 && w.path) [w.x, w.z] = w.path.at(this.off(w)); } if (!w.stuck) w.tried = 0;
  }
  gossip(dt, x, z) { // people talk among themselves as well
    if (this.lines?.length) { this.next -= dt; if (this.next < 0) { const [w, s] = this.lines.shift(); if (this.list.includes(w) && w.state !== 'talk') this.hooks?.say?.(w, s); this.next = 2.2 + s.length * .03; } return; }
    this.quiet = (this.quiet ?? 6) - dt; if (this.quiet > 0) return; this.quiet = 9 + Math.random() * 12; const N = this.list.filter(w => w.d < 14 && !w.local && !w.keep && (w.state === 'walk' || w.state === 'look')); if (!N.length) return; const q = N.find(w => w.lead && N.includes(w.lead)); this.next = 0; if (q && Math.random() < .75) { const D = T.chatter(); this.lines = D.map((s, i) => [i % 2 ? q.lead : q, s]); } else this.lines = (w => [[w, this.sky?.line() || T.alone(w)]])(pick(N));
  }
  lod(v, d) { // some way off: no cast shadow (the soft one underneath stays); further away one light copy, drawn in one go, stands in for body, bars and wheels
    const q = d < 40 ? 0 : d < (v.far2 ? 46 : 52) ? 1 : 2, k = q + (v.rider?.mesh ? 4 : 0) + (v.rider2?.mesh ? 8 : 0); if (k === v.far) return; v.far = k;
    if (q === 2 && !v.far2 && v.type !== 'taxi' && v.type !== 'taxidien' && v.type !== 'bus') { const m = v.far2 = new THREE.InstancedMesh(farGeometry(v.kind, v.type), vehicleMaterial, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, new THREE.Color(v.paint)); m.userData.keep = 1; v.lean.add(m); }
    const F = v.far2, on = q < 2 || !F, folk = o => o === v.rider?.root || o === v.rider2?.root; if (F) { F.visible = !on; for (const o of v.lean.children) if (o !== F && !folk(o) && !o.userData.stay) o.visible = on; for (const h of v.hubs || []) if (h.parent === v.root) h.visible = on; }
    if (v.boxC) for (const o of v.lean.children) if (o.isInstancedMesh && o.geometry.userData.box) o.visible = true;
    v.root.traverse(m => { if (!m.isMesh) return; const u = m.userData; u.cast ??= m.castShadow; m.castShadow = u.cast && !q; });
  }
  coarse(p, d) { const k = p.tier ? 0 : p.thin ?? 0, K = this.lite ? .7 : 1; far(p, d < (k ? 10 : 12) * K ? 0 : d < (k > 1 ? 30 : 34) * K ? 1 : 2); } // fewer triangles the further away, with some slack so nobody flips back and forth
  girth(w) { const L = w.look || {}, D = w.p || w.doll; return (L.build === 'map' || L.build === 'bia' ? .33 : L.age === 'be' ? .22 : .285) * Math.min(1.1, (D?.h || 1.68) / 1.68) + (D?.umb ? .1 : 0) + (D?.em && /^(nhay|mung|vay|vuon|doa)$/.test(D.em.id) ? .09 : 0); } // half the room somebody takes up
  part(dt, me, ride, x, z) { // nobody walks into anybody: whoever stands too close is eased aside, shoulder to shoulder at the most
    const L = this.list.filter(w => w.d < 60 && !(w.push > 0)), k = 1 - Math.exp(-14 * dt), W = this.W; if (!ride && me.doll && !this.apart) L.push(me); for (const w of L) w.wide = this.girth(w); for (let r = 0; r < 2; r++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; let ex = b.x - a.x, ez = b.z - a.z; const need = a.wide + b.wide; if (Math.abs(ex) > need || Math.abs(ez) > need) continue; let d = Math.hypot(ex, ez); if (d >= need) continue; if ((a.state === 'talk' || b.state === 'talk') && (a === me || b === me) && /^(om|bat|dapTay)$/.test(me.doll?.em?.id || '')) continue; if (d < .02) { ex = Math.cos(a.a || 0); ez = -Math.sin(a.a || 0); d = 1; ex *= .02; ez *= .02; d = .02; }
      const h = w => w === me ? .5 : w.local || w.keep || w.state === 'talk' ? .15 : 1, ha = h(a), hb = h(b), o = (need - d) * k / d / (ha + hb); a.x -= ex * o * ha; a.z -= ez * o * ha; b.x += ex * o * hb; b.z += ez * o * hb; a.moved = b.moved = 1; }
    for (const w of L) if (w.moved) { w.moved = 0; W.resolve(w, w === me ? .3 : .24); }
  }
  freeCar(v) { v.down = null; v.root.removeFromParent(); v.root.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && !o.isSkinnedMesh && o.geometry && !o.parent?.isBone && !o.userData.keep) o.geometry.dispose(); }); v.rider?.dispose(); v.rider2?.dispose(); }
  local(x, z) {
    for (const p of PLACES) { const d = Math.hypot(p.x - x, p.z - z), h = this.locals.get(p.id); if (d < 170 && !h && LOCALS[p.id]) { const name = LOCALS[p.id][0], look = this.wear(cast(LOCALS[p.id][1]), true), W = this.W, q = W.portals.find(o => Math.hypot(o.x - p.x, o.z - p.z) < 90), r = q ? { x: q.x, z: q.z } : W.nearestRoad(p.x + (x - p.x) / (d || 1) * 18, p.z + (z - p.z) / (d || 1) * 18, true), s = { x: r.x + 2.4, z: r.z + 1.6 }; W.resolve(s, .5); if (W.height(s.x, s.z) < .5) continue; const w = { npc: true, local: p.id, p: new Person(look, true), look, name, x: s.x, z: s.z, y: 0, a: Math.atan2(x - s.x, z - s.z), v: 0, state: 'stay', t: 3, k: 0, like: 0, push: 0 }; w.p.setMood('vui'); this.scene.add(w.p.root); this.locals.set(p.id, w); this.list.push(w); } else if (h && d > 240) { h.p.dispose(); this.list.splice(this.list.indexOf(h), 1); this.locals.delete(p.id); } }
  }
  put(look, name, x, z, o) { // somebody particular, at a given place
    look = this.wear(look, true);     const w = { npc: true, p: new Person(look, true), look, name, path: null, get side() { return this.path?.side || 1; }, x, z, y: this.W.top(x, z), a: 0, v: 0, pace: 1.2, t: 5, state: 'look', k: 0, like: 0, push: 0, d: 20, ...o }; w.p.root.position.set(x, w.y, z); this.scene.add(w.p.root); this.list.push(w); return w;
  }
  thin(x, z, cam, n, nc) { // late at night people go home, one after another, when nobody is looking
    const out = (o, r) => { const d = Math.hypot(o.x - x, o.z - z); return d > r && (d > 70 || (o.x - cam.x) * cam.dx + (o.z - cam.z) * cam.dz < 0); }; if (this.list.length - this.locals.size > n) { const w = this.list.find(w => !w.local && !w.keep && w.state !== 'follow' && w.state !== 'talk' && out(w, 24)); if (w) w.dead = 1; } if (this.traffic.length > nc) { const i = this.traffic.findIndex(v => !v.keep && out(v, 45)); if (i >= 0) { this.freeCar(this.traffic[i]); this.traffic.splice(i, 1); } }
  }
  change(x, z, cam) { // when evening or morning comes, those still dressed for the other half of the day go home while nobody is looking, one at a time
    const h = gameTime().h, out = (o, r) => { const d = Math.hypot(o.x - x, o.z - z); return d > r && (d > 70 || (o.x - cam.x) * cam.dx + (o.z - cam.z) * cam.dz < 0); };
    const w = this.list.find(w => !w.keep && (!w.local || w.state === 'stay') && w.state !== 'follow' && w.state !== 'talk' && lac(w.look, h) && out(w, 20)); if (w) { if (w.local) { if (this.locals.get(w.local) === w) { w.p.dispose(); this.list.splice(this.list.indexOf(w), 1); this.locals.delete(w.local); } } else w.dead = 1; }
    const i = this.traffic.findIndex(v => !v.keep && (v.rider && lac(v.rider.look, h) || v.rider2 && lac(v.rider2.look, h)) && out(v, 40)); if (i >= 0) { this.freeCar(this.traffic[i]); this.traffic.splice(i, 1); }
  }
  clear() { for (const w of this.list) w.p.dispose(); for (const v of this.traffic) this.freeCar(v); this.list = []; this.traffic = []; this.locals.clear(); this.first = true; }
  update(dt, me, cam, ride, hooks) {
    const W = this.W, x = me.x, z = me.z; frame(); this.hooks = hooks; this.gossip(dt, x, z); this.tk = (this.tk || 0) - dt; if (this.tk <= 0) { this.tk = .25; this.local(x, z); this.change(x, z, cam); const b = this.party ? 1 : this.busy ?? 1, n = Math.ceil(this.n * b), nc = Math.round(this.cars * b * (this.party ? 1.6 : (this.rush ?? rush()) ? 1.3 : 1)); /* more of them in the rush hour */ if (b < .95 || this.traffic.length > nc) this.thin(x, z, cam, n, nc); let k = this.first ? n : 2; while (k-- && this.list.length - this.locals.size < n) this.addWalker(x, z, cam, this.first); k = this.first ? nc : 1; while (k-- && this.traffic.length < nc) this.addTraffic(x, z, cam); this.first = false; }
    this.part(dt, me, ride, x, z);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const w = this.list[i], dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz); if (!w.local && d > 135) { w.p.dispose(); this.list.splice(i, 1); continue; } w.d = d; w.t -= dt; w.hush = (w.hush || 0) - dt; let go = 0, face = null; const ox = w.x, oz = w.z;
      if (ride && d < 7 && Math.abs(ride.v) > 1.2 && !(w.push > 0)) { // only when really touched: who is merely passed close by walks on
        const s = Math.sin(ride.a), c = Math.cos(ride.a), f = -dx * s - dz * c, side = dx * -c + dz * s, h = ride.spec.hit, g = f - clamp(f, h[0], h.at(-1)); if (Math.hypot(g, side) < ride.spec.r + .24 + Math.abs(ride.v) * dt) { const e = side > 0 ? 1 : -1; const near = Math.abs(ride.v) > 6; w.push = near ? TUMBLE_T : LEAP_T; w.px = c * e; w.pz = -s * e; w.leap = { t: 0, near, hop: 0, side: near ? (Math.random() < .5 ? 1 : -1) : w.px * Math.cos(w.a) - w.pz * Math.sin(w.a) > 0 ? 1 : -1 }; w.p.em = null; w.p.setMood('ngac'); hooks.scare?.(w, near); w.state = w.local ? 'stay' : 'look'; w.t = 2.4; } }
      if (w.lead && (!this.list.includes(w.lead) || w.lead.state === 'follow')) { w.lead = null; if (!w.path && !this.join(w)) w.dead = 1; }
      if (w.push > 0) { // out of the way: a springy side step, or a dive when it is almost too late
        const L = w.leap; w.push -= dt; w.v = 0; L.t += dt; const q = L.t, D = L.near ? .5 : .46, sp = q < .07 ? 1.5 : q < D ? 6 : L.near ? (q < 1.25 ? 1.7 * (1.25 - q) : q > 2.6 && q < 3.5 ? .3 : 0) : 1.6 * Math.exp((D - q) * 5); w.x += w.px * sp * dt; w.z += w.pz * sp * dt; W.resolve(w, .3); L.hop = q > .06 && q < D ? Math.sin((q - .06) / (D - .06) * Math.PI) * (L.near ? .22 : .34) : 0;
        if (L.near) w.a = wrap(w.a + wrap(Math.atan2(w.px, w.pz) - w.a) * (1 - Math.exp(-13 * dt))); if (L.near && q > 2) w.p.setMood('buon'); if (w.push <= 0) { if (L.near) w.p.upright(L.side); w.leap = null; w.p.setMood('thuong'); w.t = 3; if (Math.random() < .6) w.p.emote('doa', 'gian'); } }
      else if (w.state === 'talk') face = Math.atan2(dx, dz);
      else if (w.state === 'follow') { // coming along with the player, and onto the back seat when there is one
        const sp = ride ? Math.abs(ride.v) : 0; face = Math.atan2(dx, dz); if (ride && sp < 2.2 && d < (ride.kind === 'car' ? 2.7 : 1.9) && hooks.board?.(w)) continue; go = ride ? Math.min(5.4, d * 1.6) : d > 1.7 ? Math.min(5.4, .6 + d * .9) : 0; if (w.t < 0 || d > 95) { w.state = 'look'; w.t = 2; if (!this.join(w)) w.dead = 1; hooks.lost?.(w); }
      } else if (w.lead && w.state === 'walk') { const o = w.lead, sx = -w.sx * (o.side || 1), tx = o.x + Math.cos(o.a) * sx, tz = o.z - Math.sin(o.a) * sx, ex = tx - w.x, ez = tz - w.z, l = Math.hypot(ex, ez); go = clamp(o.v * .92 + (ex * Math.sin(o.a) + ez * Math.cos(o.a)) * 1.2 + (l > 1.5 ? l * .5 : 0), 0, 5); face = l > .5 ? Math.atan2(ex + Math.sin(o.a) * o.v, ez + Math.cos(o.a) * o.v) : o.v > .1 ? o.a : Math.atan2(o.x - w.x, o.z - w.z); if (l > 14) { w.x = tx; w.z = tz; } }
      else if (w.state === 'look' || w.state === 'stay') { if (d < 9) face = Math.atan2(dx, dz); if (w.state === 'look' && w.t < 0) { w.state = 'walk'; w.t = 8 + Math.random() * 25; if (!w.path && !w.lead && !this.join(w)) w.dead = 1; } if (w.state === 'stay' && w.t < 0) { w.t = 7 + Math.random() * 9; if (d < 25) w.p.emote(pick(['vay', 'noi', 'chao'])); } }
      else if (w.path) {
        if (w.t < 0 && d < 60 && W.lane(w.x, w.z)) w.t = 1.5; if (w.t < 0) { w.state = 'look'; w.t = 2 + Math.random() * 5; if (Math.random() < .5) w.p.emote(pick(['anh', 'noi', 'vay', 'vo']), w.p.mood === 'gian' ? 'gian' : undefined); }
        const [tx, tz] = w.path.at(this.off(w)), ex = tx - w.x, ez = tz - w.z, l = Math.hypot(ex, ez); if (l < (w.bend || w.stuck > .5 ? 3.4 : 1.6) && !(w.stand = this.waits(w)) && !w.path.go(w.pace * dt * 1.15)) { w.dead = 1; } if (l < 2) w.back = 0; if (l > 7 && !w.back && !w.keep) { if (d > 50) { w.x = tx; w.z = tz; } else w.back = 1; } go = w.stand && l < .9 ? 0 : w.pace; w.stand = 0; if (l > .1) face = Math.atan2(ex, ez);
      } else w.dead = 1;
      if (go > .1 && face !== null && d < 70) { w.eye = (w.eye || 0) - dt; if (w.eye <= 0) { w.eye = d < 25 ? .12 : .3; w.head = wrap(this.steer(w, face, this.crowdNear(w, me, ride), d < 45 && !w.wild && !W.lane(w.x, w.z, -.1)) - face); } face += w.head || 0; if (w.tight) go *= .3; else if (w.head) go *= .85; } w.want = go;
      if (face !== null) w.a = wrap(w.a + wrap(face - w.a) * (1 - Math.exp(-6 * dt))); w.v += (go - w.v) * (1 - Math.exp(-7 * dt)); if (w.v > .05) { w.x += Math.sin(w.a) * w.v * dt; w.z += Math.cos(w.a) * w.v * dt; if (d < 45) W.resolve(w, .24); }
      if (d < 70 && w.state === 'walk') this.mind(w, dt, Math.hypot(w.x - ox, w.z - oz), me, d);
      { let y = d < 60 ? W.top(w.x, w.z) : W.height(w.x, w.z) + .2; if (d < 45 && W.dung) { const t = y; y = W.dung.stand(w.x, w.z, w.y || t, t); if (y === t) y = W.dung.lid(w.x, w.z, t, t) ?? y; } w.y = w.y && Math.abs(y - w.y) < .5 ? w.y + (y - w.y) * Math.min(1, dt * 14) : y; } if (W.height(w.x, w.z) < .2 && !w.local || w.dead) { w.p.dispose(); this.list.splice(i, 1); continue; }
      const seen = (w.x - cam.x) * cam.dx + (w.z - cam.z) * cam.dz > -3; w.p.root.visible = seen && !!w.p.mesh; w.p.root.position.set(w.x, w.y + (w.leap?.hop || 0), w.z); w.p.root.rotation.y = w.a; w.k += dt; if (w.leap) { w.p.update(w.k, { mode: w.leap.near ? 'fall' : 'leap', q: w.leap.t, side: w.leap.side }); w.k = 0; } else if (seen && (d < 18 || w.k > (d < 40 ? .045 : d < 70 ? .09 : .15))) { const y = wrap(Math.atan2(dx, dz) - w.a); w.p.update(w.k, { v: w.v, look: d < 5 && Math.abs(y) < 1.3 && w.p.mood !== 'buon' ? [y, clamp((w.p.h - (me.doll?.h || 1.7)) / Math.max(1, d) * .8, -.5, .4)] : null }); w.k = 0; } if (w.p.mesh) { w.p.mesh.castShadow = d < 30; if (!this.lite) w.p.detail(d < 6 ? 1 : d > 11 ? 0 : -1); if (seen) this.coarse(w.p, d); }
    }
    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const v = this.traffic[i], d = Math.hypot(v.x - x, v.z - z); if (d > 215) { this.freeCar(v); this.traffic.splice(i, 1); continue; } if (v.rider && !v.rider.mesh) { v.root.visible = false; continue; } const s = Math.sin(v.a), c = Math.cos(v.a); let want = Math.min(this.party ? 6 : 99, limitOf(v.path.e[2]) / 3.6 * v.pace, v.spec.max * .92, v.path.e[2].w < 5 ? 7.5 : 99); const lit = W.lights?.limit(v) ?? 99; want = Math.min(want, lit); let red = lit < 99 ? 1 : 0; if (v.picks) { const f = (v.picks.x - v.x) * s + (v.picks.z - v.z) * c; want = Math.min(want, f < 1 ? 0 : f * .55); v.wait = 0; if ((v.picks.t -= dt) < 0) v.picks = null; } if (v.shock > 0 || v.down) { want = 0; v.wait = 0; v.dodge = null; }
      const way = v.way > 0; if (way) { v.way -= dt; want = Math.min(want, 3.4); }
      if (!red) for (const n of v.near || []) if (n.o.red && n.o.red < 16 && n.f > 0 && n.f < 9 + (v.spec.long || 0) * 2 && Math.abs(n.vq) < 1 && Math.abs(v.v) < 2 && Math.cos((n.o.a || 0) - v.a) > .6) { red = n.o.red + 1; break; } v.red = red; if (red && want < .5) v.hold = 0;
      if (!steerOn(this, v, dt, d, want, me, ride)) { this.freeCar(v); this.traffic.splice(i, 1); continue; }
      if (v.v < .3 && !v.red) { v.wait = (v.wait || 0) + dt; if (v.wait > ((this.rush ?? rush()) ? 40 : 14) && d > 30 && !v.keep) { this.freeCar(v); this.traffic.splice(i, 1); continue; } } else v.wait = 0;
      const seen = (v.x - cam.x) * cam.dx + (v.z - cam.z) * cam.dz > -6; v.root.visible = seen && (!v.rider || !!v.rider.mesh); this.lod(v, d); if (v.rider) v.rider.root.visible = !!v.rider.mesh; if (v.rider2) v.rider2.root.visible = !!v.rider2.mesh; if (seen) { if (v.rider) this.coarse(v.rider, d); if (v.rider2) this.coarse(v.rider2, d); } if (!seen && d > 40) { v.root.position.set(v.x, v.y, v.z); continue; } this.settle(v, dt); if (d < 60) for (const w of v.wheels) w.rotation.x += v.v * dt / v.wr; if (d < 45 && v.lean.userData.hold?.crank) v.rider?.pose(); pose(v, dt, d);
    }
  }
  nearest(x, z, r) { let b = null; for (const w of this.list) { if (!w.p.mesh) continue; const d = Math.hypot(w.x - x, w.z - z); if (d < r) { r = d; b = w; } } return b; }
}
// What a chat with a passer-by can lead to. Each action answers with a line, a mood and body language for both; say() may return { s, fun, mine }.
export const ACTS = {
  chao: { n: 'Chào hỏi', me: 'chao', it: 'chao', like: 1, say: (w, p, look) => T.hello(w, look) }, chuyen: { n: 'Hỏi chuyện', me: 'noi', it: 'noi', like: 1, say: T.story }, cuoi: { n: 'Kể chuyện cười', me: 'noi', it: 'vo', mood: 'vui', like: 2, flop: ['noi', 'ngac', 0], say: T.joke }, khen: { n: 'Khen', me: 'vo', it: 'vo', mood: 'vui', like: 2, say: T.praise }, treu: { n: 'Trêu chọc', me: 'nhay', it: 'vo', mood: 'vui', like: 1, flop: ['gian', 'gian', -2], say: T.tease }, anui: { n: 'An ủi', me: 'om', it: 'om', mood: 'vui', like: 3, only: 'buon', say: () => pick(T.ANUI) }, xinloi: { n: 'Xin lỗi', me: 'chao', it: 'chao', mood: 'thuong', like: 2, only: 'gian', say: () => pick(T.HOI) },
  bat: { n: 'Bắt tay', me: 'bat', it: 'bat', like: 1, need: 1, pair: 1, say: () => pick(['Hân hạnh! Tay mình hơi mặn, tại gió biển.', 'Bắt tay cái, coi như ký hợp đồng bạn bè.']) }, dapTay: { n: 'Đập tay', me: 'dapTay', it: 'dapTay', like: 1, need: 3, pair: 1, say: () => pick(['Bốp! Nghe đã ghê!', 'Yeah! Suýt nữa trúng cái nón.']) }, nhay: { n: 'Rủ nhảy cùng', me: 'nhay', it: 'nhay', like: 2, need: 5, say: () => pick(['Nhảy luôn! Khớp gối tính sau!', 'Lên nhạc! Không có nhạc thì mượn tiếng sóng.']) }, om: { n: 'Ôm', me: 'om', it: 'om', like: 2, need: 8, pair: 1, say: () => pick(['Ôm cái! Rồi, thả ra, nóng quá.', 'Có bạn như bạn là khỏi cần máy sưởi.']) },
};
export const bond = n => n >= 12 ? 'Bạn thân' : n >= 6 ? 'Bạn bè' : n >= 2 ? 'Quen biết' : n < -1 ? 'Khó chịu' : 'Người lạ';
