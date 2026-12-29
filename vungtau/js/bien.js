// Bathing in the sea: wade in, swim, dive, float; flags and buoys mark where one may go, a lifeguard keeps an eye out.
// Outside the flagged stretches one gets no further than the knees, as before.
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { Person, randomLook } from './person.js';
import { vnd } from './bag.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (k, dt) => 1 - Math.exp(-k * dt), pick = a => a[Math.random() * a.length | 0];
// where the flags stand: the stretches are our own choice, on beaches people do bathe at
export const BEACHES = [
  { id: 'tam', n: 'Bãi Sau, trước tháp Tam Thắng', x: 2500, z: -60, half: 80, post: -34 }, { id: 'nam', n: 'Bãi Sau, phía Nam', x: 2100, z: 465, half: 90 }, { id: 'bac', n: 'Bãi Sau, phía Bắc', x: 3090, z: -820, half: 80 },
  { id: 'truoc', n: 'Bãi Trước', x: -95, z: 95, half: 60 }, { id: 'dau', n: 'Bãi Dâu', x: -1559, z: -2755.4, half: 40, a: Math.atan2(-.607, .795), way: 'Xuống nước theo bậc thang ở kè' }, { id: 'chi-linh', n: 'Bãi Chí Linh', x: 5420, z: -2979, half: 70 },
];
const SIT = ['Ngồi ngắm biển hoài không chán ha!', 'Nắng này mà có trái dừa là hết ý!', 'Xuống nước đi, ngồi đây chi!', 'Để ý đồ giùm tui nha, tui xuống nước xíu!', 'Gió mát ghê, ngồi xíu buồn ngủ luôn!'];
const BUOY = -2.7, FAR = -3.5, END = -5, WARN = ['Quay vào trong hàng phao bạn ơi!', 'Bơi xa quá rồi, vô gần bờ chút nha!', 'Ngoài đó sâu lắm, quay vô đi bạn!'], BATH = ['Nước mát quá trời!', 'Sóng tới kìa, nhảy lên!', 'Uống hết ngụm nước biển rồi, mặn ghê!', 'Ai lấy dép tui để trên bờ đâu rồi?', 'Bơi ếch mà sao giống con cua vậy ta?', 'Tắm xong đi ăn bánh khọt nha!'];
const N = 110, dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), k = g.createRadialGradient(16, 16, 1, 16, 16, 15); k.addColorStop(0, '#fff'); k.addColorStop(.6, 'rgba(255,255,255,.8)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 32, 32); return () => new THREE.CanvasTexture(c); })();

export class Sea {
  constructor(A) {
    this.A = A; this.on = false; this.p = 0; this.up = 0; this.told = 0; this.far = 0; this.folk = []; this.suit = null; this.t = 0; this.under = 0; this.Y = { x: 0, y: 0, z: 0 };
    const g = new THREE.BufferGeometry(); this.P = new Float32Array(N * 3).fill(-99); this.V = new Float32Array(N * 3); this.L = new Float32Array(N); this.i = 0; g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); this.spray = new THREE.Points(g, new THREE.PointsMaterial({ map: dot(), size: .16, transparent: true, opacity: .9, depthWrite: false, color: '#f3fbff' })); this.spray.frustumCulled = false; this.spray.visible = false; this.spray.renderOrder = 4;
    this.rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#eefaff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 3; m.k = 9; A.scene.add(m); return m; }); A.scene.add(this.spray);
  }
  // ---------- where the water is ----------
  bob(x, z, t = this.A.G.t) { const w = .6 + this.A.sky.now.wind * 1.6; return (Math.sin(t * 1.15 + x * .11 + z * .07) * .055 + Math.sin(t * 1.9 - x * .19 + z * .13) * .03) * w; }
  ready(q) { // the way out to sea, the waterline and the buoys, worked out when somebody first comes near
    if (q.cols) return q; const W = this.A.G.world, H = (x, z) => W.height(x, z); let best = [0, 1e9]; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; let s = 0; for (const e of [-24, 0, 24]) { let d = 170; for (let r = 4; r < 170; r += 4) if (H(q.x + Math.cos(a) * e + Math.sin(a) * r, q.z - Math.sin(a) * e + Math.cos(a) * r) < BUOY) { d = r; break; } s += d; } if (s < best[1]) best = [a, s]; }
    q.a ??= best[0]; q.s = Math.sin(q.a); q.c = Math.cos(q.a); q.cols = []; for (let u = -q.half; u <= q.half; u += 10) { let v0 = null, v1 = null; for (let v = -70; v < 190; v += 1.5) { const h = H(...this.at(q, u, v)); if (v0 === null && h < 0) v0 = v; if (h > .3 && v0 !== null && v1 === null && v - v0 < 6) v0 = null; if (h < BUOY && v0 !== null) { v1 = v; break; } } q.cols.push([u, v0 ?? 0, v1 ?? (v0 ?? 0) + 40]); } for (let n = 0; n < 3; n++) q.cols = q.cols.map((c, i, L) => [c[0], ...[1, 2].map(k => { const a = L[Math.max(0, i - 1)][k], b = L[Math.min(L.length - 1, i + 1)][k]; return Math.abs(a + b - 2 * c[k]) > (k === 1 ? 6 : 1) ? (a + b + 2 * c[k]) / 4 : c[k]; })]); return q;
  }
  at(q, u, v) { return [q.x + q.c * u + q.s * v, q.z - q.s * u + q.c * v]; }
  local(q, x, z) { const ex = x - q.x, ez = z - q.z; return [ex * q.c - ez * q.s, ex * q.s + ez * q.c]; }
  line(q, u, k = 1) { const f = clamp((u + q.half) / 10, 0, q.cols.length - 1.001), i = f | 0; return q.cols[i][k] + (q.cols[i + 1][k] - q.cols[i][k]) * (f - i); }
  zone(x, z, m = 14) { for (const q of BEACHES) { if (Math.hypot(q.x - x, q.z - z) > q.half + 230) continue; this.ready(q); const [u, v] = this.local(q, x, z); if (Math.abs(u) < q.half + m && v > this.line(q, u) - 45) return q; } return null; }
  get wild() { const w = this.A.sky.now; return w.wind > .72 || w.rain > .75; }
  tell(s) { const t = this.A.G.t; if (t < this.told) return; this.told = t + 7; this.A.toast(s); }
  may(x, z) { // may a walker or swimmer be here?
    const h = this.A.G.world.height(x, z); if (h > -.75) return true; const q = this.zone(x, z); if (!q) { this.tell('Chỗ này không tắm được. Tìm khu có cờ đỏ vàng nhé'); return false; } if (this.wild) { this.tell('Sóng lớn quá, đang cấm tắm. Chờ trời êm lại nhé'); return this.on; } return h > END;
  }
  pace(run) { const d = -this.A.me.y; return this.on ? (this.back ? .3 : run ? .4 : .5) : d < .12 ? 1 : 1 - .55 * clamp((d - .12) / .9, 0, 1); }
  level(g) { // how high the feet are: on the sea bed, or hanging in the water
    const me = this.A.me, h = me.doll.h, ring = this.ring, w = this.bob(me.x, me.z); this.on = g < (this.on ? -.64 : -.7) * h && !me.air; if (!this.on) return g; const stand = ring ? -me.doll.hipY - .1 : -h * .79, flat = -me.doll.hipY - (this.back ? .05 : .05); return Math.max(g + .02, w + stand + (flat - stand) * this.p - this.under * 1.15);
  }
  get ring() { return !!this.A.me.doll.look?.gear?.some(i => i === 'phaovit' || i === 'moc-phao'); }
  get pose() { return this.on ? 'swim' : undefined; }
  dive() { if (!this.on || this.dt0 > 0 || this.ring) { if (this.ring) this.tell('Đeo phao thì lặn không xuống đâu'); return; } this.back = false; this.dt0 = 2.6; this.splash(this.A.me.x, this.A.me.z, 16, 1.4); this.A.sound.splash(.8); }
  // ---------- going in ----------
  offer() {
    const A = this.A, G = A.G, me = A.me; if (G.room || G.perch || G.trip || G.ride) return null; if (this.on) return this.ring ? null : { n: this.back ? 'Bơi tiếp' : 'Nằm thả trôi', go: () => { this.back = !this.back; } }; const q = this.near; if (!q) return null; const [u, v] = this.local(q, me.x, me.z), d = this.line(q, u) - v; if (this.suit) return d > 1.5 && (this.wetted || d > 14) ? { n: 'Thay đồ, lên bờ', go: () => this.dry() } : null; return d < 22 && !G.follow?.bring ? { n: 'Tắm biển', go: () => this.ask(q) } : null;
  }
  ask(q) {
    const A = this.A, K = A.kit(), rent = (id, n, p) => () => { if (K.money < p) { A.toast(`Còn thiếu ${vnd(p - K.money)}. Vẫn tắm được, không cần phao`); this.wet(); return; } K.pay(-p, `Thuê ${n}`); this.wet(id); }; if (this.wild) { A.life().ask('Đang cấm tắm', 'Sóng lớn, gió mạnh. Chờ trời êm lại rồi hãy xuống nước.', [['Đã hiểu', null]]); return; }
    A.goi().ask(`Tắm biển ở ${q.n}`, `Tắm giữa hai cờ đỏ vàng, đừng bơi qua hàng phao.${A.sky.h > 18.6 || A.sky.h < 5 ? ' Trời tối rồi, tắm gần bờ thôi nhé.' : ''}`, [['Thay đồ bơi', () => this.wet()], [`Thêm phao vịt, ${vnd(20000)}`, rent('phaovit', 'phao vịt', 20000)], [`Thêm áo phao, ${vnd(15000)}`, rent('aophao', 'áo phao', 15000)], ['Thôi', null]]);
  }
  wet(id) { const A = this.A, L = A.mine.look, g = (L.gear || []).filter(i => !/^(aophao|phaovit|moc-phao|daychuyen|rua|aochoang|guitar|tien|moc-may|hoi-canh|kem|bong|longden|mic|cancau|moc-oc|hoi-que)$/.test(i)); this.suit = { ...L, ao: 'bolo', topC: L.f ? '#f0567d' : '#0b8f9c', botC: L.f ? '#25399a' : '#f7b118', print: 'song', printC: '#fff3da', hat: '', bag: '', glasses: 0, gear: id ? [...g, id] : g }; A.dress(this.suit); A.me.doll.emote('mung', 'vui'); A.sound.chime(); A.toast(this.near?.way || 'Đi thẳng xuống nước là bơi được'); }
  dry() { if (!this.suit) return; this.suit = null; this.wetted = false; const A = this.A; A.wear(A.mine.look); }
  // ---------- drops and ripples ----------
  splash(x, z, n = 8, k = 1) { for (let q = 0; q < n; q++) { const i = this.i = (this.i + 1) % N, a = Math.random() * 6.283, s = (.3 + Math.random() * .9) * k; this.P[i * 3] = x + Math.cos(a) * .25; this.P[i * 3 + 1] = .05; this.P[i * 3 + 2] = z + Math.sin(a) * .25; this.V[i * 3] = Math.cos(a) * s; this.V[i * 3 + 1] = (1.1 + Math.random() * 1.6) * k; this.V[i * 3 + 2] = Math.sin(a) * s; this.L[i] = 1; } this.ripple(x, z, k); }
  ripple(x, z, k = 1) { const m = this.rings.reduce((a, b) => b.k > a.k ? b : a); m.k = 0; m.w = k; m.position.set(x, .035, z); }
  fx(dt) {
    let any = false; for (let i = 0; i < N; i++) if (this.L[i] > 0) { any = true; const j = i * 3; this.V[j + 1] -= 7.5 * dt; for (let q = 0; q < 3; q++) this.P[j + q] += this.V[j + q] * dt; if (this.P[j + 1] < -.05) { this.L[i] = 0; this.P[j + 1] = -99; } } this.spray.visible = any; if (any) this.spray.geometry.attributes.position.needsUpdate = true;
    for (const m of this.rings) { m.k += dt; const q = m.k / 2.2; m.visible = q < 1; if (q < 1) { m.scale.setScalar(.3 + q * 1.9 * m.w); m.material.opacity = .32 * (1 - q); } }
  }
  // ---------- what stands on the beach ----------
  build(q) {
    if (q.o) return; const W = this.A.G.world, G = new Geo(), pole = rgb('#f4f0e4'), red = rgb('#d8231c'), yel = rgb('#ffc93c'), wood = rgb('#c98f55'), wh = rgb('#fbf7ec'); q.o = new THREE.Group();
    for (const e of [-1, 1]) { const u = e * q.half, [x, z] = this.at(q, u, this.line(q, u) - 5), y = W.height(x, z), a = q.a; G.box(x, y - .3, z, .07, 3.5, .07, a, pole); const fx = x + Math.cos(a) * .56, fz = z - Math.sin(a) * .56; G.box(fx, y + 2.72, fz, 1.05, .38, .03, a, red); G.box(fx, y + 2.34, fz, 1.05, .38, .03, a, yel); }
    { const u = q.post ?? 12, v = this.line(q, u) - 9, p = (a, b) => this.at(q, u + a, v + b), y = W.height(...p(0, 0)), B = (a, h, b, w, k, d, c) => { const e = p(a, b); G.box(e[0], y + h, e[1], w, k, d, q.a, c); }; for (const a of [-.5, .5]) for (const b of [-.5, .5]) B(a, -.3, b, .09, 2, .09, wh); B(0, 1.6, 0, 1.25, .1, 1.25, wood); B(0, 2, -.4, 1, .08, .5, red); B(0, 2, -.62, 1, .7, .07, red); for (let i = 0; i < 4; i++) B(0, .1 + i * .4, .62, .9, .06, .06, wh); B(-.6, 1.6, -.6, .06, 2.3, .06, wh); { const e = p(0, 0); G.add(new THREE.ConeGeometry(1.3, .55, 4).rotateY(Math.PI / 4), at(e[0], y + 4.1, e[1], 0, q.a), rgb('#ffc93c')); } q.stand = [p(1.5, 1), y]; W.addPost(...p(0, 0), .8); }
    const m = new THREE.Mesh(G.build(), W.mat); m.castShadow = m.receiveShadow = true; q.o.add(m); const F = q.cols, I = q.buoys = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 12, 8), new THREE.MeshLambertMaterial({ color: '#ff7a1a', emissive: '#5a1c00' }), F.length * 2 - 1); I.frustumCulled = false; q.B = []; for (let i = 0; i < F.length * 2 - 1; i++) { const u = -q.half + i * 5; q.B.push(this.at(q, u, this.line(q, u, 2))); } const g = new THREE.BufferGeometry().setFromPoints(q.B.map(b => new THREE.Vector3(b[0], .02, b[1]))); q.o.add(I, new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#f4efe4' }))); this.A.scene.add(q.o);
    const L = { ...randomLook(Math.random, 'lon'), ao: 'sot', topC: '#d8231c', botC: '#ffc93c', print: '', hat: 'luoitrai', hatC: '#ffc93c', gear: [], bag: '' }; q.guard = { npc: true, name: 'Cứu hộ', look: L, p: new Person(L, true), x: q.stand[0][0], z: q.stand[0][1], y: W.top(...q.stand[0]), a: q.a, v: 0 }; q.guard.p.setMood('vui'); q.o.add(q.guard.p.root);
  }
  crowd(h = this.A.sky.h) { // how many others are at the sea: a full beach at sunrise and before sunset, a handful in between
    const up = (a, b, c, d) => clamp(Math.min((h - a) / (b - a), (d - h) / (d - c)), 0, 1), peak = Math.max(up(4.9, 5.4, 7.3, 8.3), up(15.9, 16.8, 18.5, 19.2)), low = this.A.level() === 'low', mid = h > 8 && h < 16.5 ? (low ? 2 : 4) : 0, n = Math.max(mid, Math.round(peak * (low ? 11 : 32))); return this.wild ? 0 : Math.round(n * (this.A.sky.now.rain > .3 ? .4 : 1));
  }
  newcomer(q) { // most swim, some play along the edge, some sit on the sand looking at the water
    const A = this.A, r = Math.random(), kind = r < .58 ? 'nuoc' : r < .82 ? 'mep' : 'cat', age = kind === 'mep' ? pick(['be', 'be', 'lon', 'gia']) : pick(['lon', 'lon', 'be', 'lon', 'gia', 'thieu']), L = { ...randomLook(Math.random, age), ao: Math.random() < .75 ? 'bolo' : 'sot', topC: pick(['#0b8f9c', '#f0567d', '#f7b118', '#1685c9', '#e8442e', '#fffaf0', '#6a4fb0']), botC: pick(['#25399a', '#262a33', '#1f9d63', '#c9486b']), print: pick(['', 'song', 'hoa', 'soc']), hat: kind === 'cat' && Math.random() < .3 ? 'taibeo' : '', bag: '', gear: kind === 'nuoc' && Math.random() < .3 ? ['phaovit'] : [], glasses: kind === 'cat' && Math.random() < .3 ? 1 : 0 }, p = new Person(L, true), mid = this.local(q, A.me.x, A.me.z)[0]; let u = 0; // people gather, more of them where one is standing
    for (let k = 0; k < 6; k++) { u = Math.random() < .6 ? clamp(mid + (Math.random() - .5) * 64, -q.half + 6, q.half - 6) : (Math.random() * 2 - 1) * (q.half - 6); if (!this.folk.some(w => w.kind === kind && Math.abs(w.u - u) < 2.6)) break; } const v0 = this.line(q, u), far = this.line(q, u, 2) - v0, v = kind === 'nuoc' ? 6 + Math.random() * Math.max(4, far - 12) : kind === 'mep' ? 1 + Math.random() * 3 : -2.5 - Math.random() * 5, [x, z] = this.at(q, u, v0 + v); if (kind === 'cat') { const o = { x, z }; A.G.world.resolve(o, .4); if (Math.hypot(o.x - x, o.z - z) > .2 || A.G.world.height(x, z) < .12) { p.dispose(); return; } }
    A.scene.add(p.root); p.setMood('vui'); this.folk.push({ npc: true, p, kind, look: L, name: 'Người tắm biển', q, x, z, y: 0, a: kind === 'cat' ? q.a + (Math.random() - .5) * .7 : Math.random() * 6, u, dv: v, v: 0, t: Math.random() * 6, up: Math.random() < .5, dir: pick([-1, 1]), say: 6 + Math.random() * 40 });
  }
  people(dt, q) {
    const A = this.A, G = A.G, W = G.world, me = A.me; if ((this.w7 = (this.w7 || 0) - dt) < 0) { this.w7 = 1; this.want = q ? this.crowd() : 0; } const want = q ? this.want || 0 : 0;
    if (this.folk.length > want && (this.w9 = (this.w9 || 0) - dt) < 0) { this.w9 = .4; let b = null; const cy = A.cam.yaw; for (const w of this.folk) { let d = w.q !== q ? 1e6 : Math.hypot(w.x - me.x, w.z - me.z); if (d > 9 && (w.x - me.x) * Math.sin(cy) + (w.z - me.z) * Math.cos(cy) < -4) d += 40; /* behind one's back they may go home */ if (!b || d > b[1]) b = [w, d]; } if (b[1] > 40 || this.wild) { this.folk.splice(this.folk.indexOf(b[0]), 1); b[0].p.dispose(); } } if (!q) return;
    if (this.folk.length < want && !G.room && (this.w8 = (this.w8 || 0) - dt) < 0) { this.w8 = .25; this.newcomer(q); }
    this.fr = (this.fr || 0) + 1; let i = 0; for (const w of this.folk) {
      i++; const g = W.height(w.x, w.z), H = w.p.h, deep = g < -.66 * H, ring = w.look.gear.length, d = Math.hypot(w.x - me.x, w.z - me.z), see = d < 170 && !G.room; w.p.root.visible = see; w.acc = (w.acc || 0) + dt; if (!see || d > 45 && (this.fr + i) % (d > 90 ? 4 : 2)) continue; const e = Math.min(.12, w.acc); w.acc = 0;
      if (w.kind === 'cat') { w.y = W.top(w.x, w.z); w.p.root.position.set(w.x, w.y, w.z); w.p.root.rotation.set(0, w.a, 0); w.p.update(e, { mode: 'bet', up: w.up }); }
      else {
        if ((w.t -= e) < 0) { w.t = 4 + Math.random() * 7; w.go = deep || Math.random() < .5; w.dir = Math.abs(w.u) > q.half - 14 ? -Math.sign(w.u) : pick([-1, 1]); if (!w.go || ring) { w.p.emote(pick(['mung', 'vay', 'vo'])); if (d < 90 && g < -.05) this.splash(w.x, w.z, 10, .9); } } const sp = w.go ? deep ? .8 : .45 : 0; w.sp = (w.sp || 0) + (sp - (w.sp || 0)) * ease(2, e); w.u += w.dir * w.sp * e; const [x, z] = this.at(q, w.u, this.line(q, w.u) + w.dv); w.x = x; w.z = z; if (w.sp > .1) { const a = q.a + Math.PI / 2 * w.dir; w.a += Math.atan2(Math.sin(a - w.a), Math.cos(a - w.a)) * ease(3, e); }
        const fl = deep && !ring && w.sp > .3 ? 1 : 0; w.pr = (w.pr || 0) + (fl - (w.pr || 0)) * ease(2.5, e); w.y = deep ? Math.max(g, this.bob(x, z) + (ring ? -w.p.hipY - .1 : -H * .79) * (1 - w.pr) - (w.p.hipY + .1) * w.pr) : g; w.p.root.position.set(x, w.y, z); w.p.root.rotation.set(0, w.a, 0); w.p.update(e, deep ? { mode: 'swim', v: w.sp, q: w.pr } : { v: w.sp });
      }
      if ((w.say -= e) < 0) { w.say = 30 + Math.random() * 40; if (d < 20) { A.bubble(w, pick(w.kind === 'cat' ? SIT : BATH)); w.p.emote('noi'); } }
    }
  }
  tick(dt) {
    const A = this.A, G = A.G, me = A.me; this.fx(dt); if ((this.nt = (this.nt || 0) - dt) < 0) { this.nt = .5; this.near = G.room || G.perch || G.mode === 'title' ? null : this.zone(me.x, me.z); let c = null; for (const q of BEACHES) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < 420 && !G.room) { this.ready(q); this.build(q); c = !c || d < c[1] ? [q, d] : c; } if (q.o) q.o.visible = d < 480; } this.cur = c && c[1] < q0(c[0]) ? c[0] : null; }
    const q = this.cur; if (q?.buoys && (this.bt = (this.bt || 0) - dt) < 0) { this.bt = .04; const m = this.M ??= new THREE.Matrix4(); q.B.forEach((b, i) => { m.makeTranslation(b[0], .02 + this.bob(b[0], b[1]), b[1]); q.buoys.setMatrixAt(i, m); }); q.buoys.instanceMatrix.needsUpdate = true; }
    if (q?.guard) { const w = q.guard, d = Math.hypot(w.x - me.x, w.z - me.z); w.p.root.position.set(w.x, w.y, w.z); w.a += (d < 6 ? Math.atan2(Math.sin(Math.atan2(me.x - w.x, me.z - w.z) - w.a), Math.cos(Math.atan2(me.x - w.x, me.z - w.z) - w.a)) : Math.atan2(Math.sin(q.a - w.a), Math.cos(q.a - w.a))) * ease(3, dt); w.p.root.rotation.set(0, w.a, 0); w.p.root.visible = d < 160; if (d < 160) w.p.update(dt, {}); if (d < 5 && G.t > (w.hi || 0)) { w.hi = G.t + 60; w.p.emote('vay', 'vui'); A.bubble(w, this.wild ? 'Bữa nay sóng lớn, đừng xuống nước nha!' : 'Tắm giữa hai cờ nha bạn. Có gì cứ la lên!'); } }
    this.people(dt, q); if (this.suit && (G.ride || G.room || G.perch || !this.near && !this.on && (this.out = (this.out || 0) + dt) > 3)) { this.dry(); this.out = 0; } else if (this.near) this.out = 0;
    if (G.ride || G.room || G.perch || G.trip) { this.on = false; } const v = me.v || 0; if (this.on && this.back && v > 1.2 && Math.hypot(A.input.mx, A.input.my) > .8) this.back = false; if (!this.on) this.back = false; this.p += ((this.on && !this.ring && (this.back || this.dt0 > 0 || v > .35) ? 1 : 0) - this.p) * ease(this.back ? 2 : 3.2, dt); this.up += ((this.on ? -.1 : 0) - this.up) * ease(3, dt); this.dt0 = Math.max(0, (this.dt0 || 0) - dt); this.under += ((this.dt0 > .5 ? 1 : 0) - this.under) * ease(3.5, dt); if (this.was0 > .5 && this.dt0 <= .5) { this.splash(me.x, me.z, 12, 1.1); A.sound.splash(.5); } this.was0 = this.dt0;
    const deep = -A.G.world.height(me.x, me.z), wet = !G.ride && !G.room && !G.perch && !G.trip && deep > .08; if (wet && v > .3 && (this.st = (this.st || 0) - dt * (.6 + v * .5)) < 0) { this.st = this.on ? .55 : .42; const s = Math.sin(me.a), c = Math.cos(me.a); if (this.under < .4) { this.splash(me.x + s * (this.on ? .5 : .1), me.z + c * (this.on ? .5 : .1), this.on ? 4 : 5, .5 + Math.min(.6, v * .15)); A.sound.splash(.12 + Math.min(.3, v * .06)); } } else if (this.on && Math.random() < dt * .5) this.ripple(me.x, me.z, .9);
    if (this.on !== this.w0) { this.w0 = this.on; if (this.on) { this.wetted = true; A.stopGo(); this.splash(me.x, me.z, 14, 1); A.sound.splash(.6); if (!this.first) { this.first = 1; A.toast(A.input.touch ? 'Đang bơi. Nút Lặn để lặn, nút Chạy để bơi nhanh' : 'Đang bơi. Bấm E để lặn, G để nằm thả trôi, Shift để bơi nhanh'); } if (!me.doll.em) me.doll.setMood('vui'); } }
    if (this.on && deep > -FAR) { this.far += dt; if (q?.guard && G.t > (this.wh || 0)) { this.wh = G.t + 6; for (const [f, t] of [[2350, 0], [2500, .14], [2350, .3]]) A.sound.blip(f, t, .13, 'square', .05); q.guard.p.emote('vay'); A.toast(`Cứu hộ: ${pick(WARN)}`); } if (this.far > 16 && !G.busy) { this.far = 0; this.save(q); } } else this.far = Math.max(0, this.far - dt * 2);
  }
  save(q) { if (!q) return; const A = this.A, me = A.me, [u] = this.local(q, me.x, me.z), U = clamp(u, -q.half + 6, q.half - 6), [x, z] = this.at(q, U, this.line(q, U) - 3); A.fade('Cứu hộ đưa bạn vào bờ', async () => { Object.assign(me, { x, z, v: 0, air: false }); A.G.world.resolve(me, .4); me.y = A.G.world.top(me.x, me.z); A.cam.yaw = me.a = q.a; this.on = false; this.p = 0; }).then(() => A.toast('Lần sau bơi trong hàng phao thôi nhé')); }
}
const q0 = q => q.half + 190;
