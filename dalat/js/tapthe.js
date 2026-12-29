// Morning and evening exercise in the parks: elders at slow dưỡng sinh movements after dawn, women at aerobics to music in the morning and before dark.
// Anyone may join in. The press tells of dưỡng sinh by Bãi Sau from five in the morning; the hours and places of the aerobic groups are our own choice.
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { Person, randomLook } from './person.js';
import { Band } from './nhac.js';
import { COURTS } from './congvien.js';
import { xz, SQ } from './thangtam.js';

const PI = Math.PI, pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), S = Math.sin, C = Math.cos, up = t => Math.max(0, S(t));
const sm = t => t * t * (3 - 2 * t), c01 = v => Math.min(1, Math.max(0, v));
const HOURS = { duong: [[5, 7]], aero: [[5, 6.5], [17, 20]] }, SHOW = 150, DROP = 185, HEAR = 75;
const court = id => COURTS.find(q => q.id === id), [tx, tz] = xz(34, 22);
// [kind, place, x, z, the way the teacher's class looks, room across]
export const GROUPS = [
  { k: 'duong', n: court('san-ha-long').n, ...pos('san-ha-long') }, { k: 'aero', n: court('san-ha-long').n, ...pos('san-ha-long'), only: 17 },
  { k: 'aero', n: court('san-tam-thang').n, ...pos('san-tam-thang') }, { k: 'duong', n: 'Công viên Bãi Trước', x: -57, z: 243, a: -PI / 2, w: 12 },
  { k: 'aero', n: court('san-truoc').n, ...pos('san-truoc') }, { k: 'duong', n: 'Quảng trường Tam Thắng', x: tx, z: tz, a: SQ.a, w: 13 },
];
function pos(id) { const q = court(id); return { x: q.x, z: q.z, a: q.a, w: q.w - 3 }; }
const SAY = {
  duong: ['Hít vào thật sâu... thở ra từ từ...', 'Hai vai thả lỏng nghe mấy ông bà.', 'Tay đưa nhẹ như sóng biển.', 'Khuỵu gối vừa thôi, đau là dừng nghe!', 'Bữa nào cũng tập, tối ngủ ngon lắm.'],
  aero: ['Năm, sáu, bảy, tám! Đổi chân!', 'Tay cao lên mấy chị ơi!', 'Bước, bước, chạm! Đúng rồi!', 'Cười lên cho trẻ nè!', 'Một lần nữa! Năm, sáu, bảy, tám!'],
  chat: { duong: ['Tám mươi mà gối còn êm, nhờ tập đó.', 'Tập xong đi uống trà nghe ông.', 'Sáng nay gió mát ghê.', 'Bữa qua bà vắng, tui trông.'], aero: ['Nhảy xong đi ăn bánh khọt là huề!', 'Bài này tui thuộc rồi nha.', 'Mệt mà vui ghê!', 'Chị đứng xích qua cho em với!'] },
  hi: { duong: ['Vô tập chung cho vui nè con!', 'Đứng hàng sau, nhìn thầy mà làm nghe.'], aero: ['Vô đây nhảy chung nè!', 'Thêm người thêm vui, vô hàng sau nha!'] }, bye: ['Mai lại ra tập nha!', 'Về uống miếng nước nghen!'],
};

// ---------- movements: set(joint, pitch, turn, tilt); what they give back is how far the hips sink, in hip heights ----------
const squat = (set, k, wide = .14) => { set('tL', -k, 0, wide); set('tR', -k, 0, -wide); set('sL', k * 1.95); set('sR', k * 1.95); set('oL', -k * .9, 0, -wide * .8); set('oR', -k * .9, 0, wide * .8); return C(k) * C(wide) - 1; };
const DUONG = [
  (set, q) => { const k = sm(.5 - .5 * C(q * PI * 2)); set('aL', -1.62 * k, 0, .14); set('aR', -1.62 * k, 0, -.14); set('fL', -.32); set('fR', -.32); set('hL', .5 - k * .8); set('hR', .5 - k * .8); set('chest', -.06 * k); set('head', -.05 * k); return squat(set, .34 - .22 * k); }, // arms float up with the breath
  (set, q) => { const w = S(q * PI * 2), k = .36; set('spine', .02, w * .42); set('chest', 0, w * .26); set('head', .03, w * .3); set('aL', -1.05 - w * .45, 0, .2 + w * .25); set('aR', -1.05 + w * .45, 0, -.2 + w * .25); set('fL', -.95 + w * .3, 0, -.4); set('fR', -.95 - w * .3, 0, .4); set('hL', -.3); set('hR', -.3); return squat(set, k, .3); }, // hands like clouds
  (set, q) => { const k = sm(.5 - .5 * C(q * PI * 2)); set('aL', -1.1 - 1.55 * k, 0, .5 - .3 * k); set('aR', -1.1 - 1.55 * k, 0, -.5 + .3 * k); set('fL', -1.5 * (1 - k) - .2, 0, -.5 * (1 - k)); set('fR', -1.5 * (1 - k) - .2, 0, .5 * (1 - k)); set('hL', -.8 * k); set('hR', -.8 * k); set('spine', -.07 * k); set('head', -.22 * k); return squat(set, .3 - .26 * k); }, // holding up the sky
  (set, q) => { const w = S(q * PI * 2), e = w > 0 ? 1 : -1, k = Math.abs(w); set('spine', 0, e * k * .55); set('head', 0, e * k * .45); const [a, b, f, g] = e > 0 ? ['aL', 'aR', 'fL', 'fR'] : ['aR', 'aL', 'fR', 'fL']; set(a, -1.5 * k, 0, e * (.15 + .25 * k)); set(f, -.15 - .5 * (1 - k)); set(b, -.75, 0, -e * .3); set(g, -1.9, 0, e * .35); set(e > 0 ? 'hL' : 'hR', -.7 * k); return squat(set, .42, .3); }, // drawing the bow
  (set, q) => { const w = S(q * PI * 2); set('spine', .05, 0, w * .3); set('chest', 0, 0, w * .18); set('aL', w < 0 ? -2.75 * -w - .1 : -.15, 0, .28); set('aR', w > 0 ? -2.75 * w - .1 : -.15, 0, -.28); set('fL', -.35); set('fR', -.35); return squat(set, .12, .2); }, // leaning like a willow
];
const AERO = [
  (set, b) => { const l = up(b * PI), r = up((b + 1) * PI); set('tL', -1.05 * l, 0, .05); set('sL', 1.45 * l); set('tR', -1.05 * r, 0, -.05); set('sR', 1.45 * r); set('aL', .35 - r * 1.05, 0, .12); set('aR', .35 - l * 1.05, 0, -.12); set('fL', -1.6); set('fR', -1.6); set('spine', .03, (r - l) * .16); return .02 * Math.abs(S(b * PI)); }, // marching with bent arms
  (set, b) => { const w = S(b * PI / 2), l = c01(w), r = c01(-w), k = .5 - .5 * C(b * PI); set('aL', -.3 - 2.3 * k, 0, 1.1 - .85 * k); set('aR', -.3 - 2.3 * k, 0, -1.1 + .85 * k); set('fL', -.4); set('fR', -.4); set('chest', -.05, 0, w * .1); set('tL', -.1, 0, .06 + l * .42); set('tR', -.1, 0, -.06 - r * .42); set('sL', .25 + r * .2); set('sR', .25 + l * .2); return -.035; }, // side touch, arms over the head
  (set, b) => { const w = C(b * PI), e = Math.abs(S(b * PI)); set('hips', 0, -w * .28); set('spine', .08, w * .5); set('head', 0, -w * .2); set('aL', -.7 - .85 * c01(w), 0, .05); set('fL', -1.9 + 1.7 * c01(w), 0, -.2); set('aR', -.7 - .85 * c01(-w), 0, -.05); set('fR', -1.9 + 1.7 * c01(-w), 0, .2); return squat(set, .24 + e * .14, .22); }, // punches from the waist
  (set, b) => { const n = Math.floor(b / 2) % 2, k = up((b % 2) * PI / 2), T = n ? 'tL' : 'tR', H = n ? 'sL' : 'sR'; set('tL', 0, 0, .1); set('tR', 0, 0, -.1); set('sL', .12); set('sR', .12); set(T, -1.45 * k, 0, n ? .1 : -.1); set(H, 1.7 * k); set('aL', -2.6 + 1.5 * k, 0, .35); set('aR', -2.6 + 1.5 * k, 0, -.35); set('fL', -.3 - .9 * k); set('fR', -.3 - .9 * k); set('spine', .16 * k); return -.012; }, // pull down to a lifted knee
  (set, b) => { const a = b * PI / 2, w = S(a); set('hips', 0, 0, w * .13); set('spine', 0, 0, -w * .15); for (const [A, F, s] of [['aL', 'fL', 1], ['aR', 'fR', -1]]) { const q = a * 1 + (s > 0 ? 0 : PI); set(A, -1.5 + S(q) * .8, 0, s * (.75 + C(q) * .35)); set(F, -.5 - .3 * C(q)); } return squat(set, .18 + .1 * Math.abs(w), .2); }, // rolling hips and round arms
];
const duongAt = (set, t) => DUONG[Math.floor(t / 18) % DUONG.length](set, t / 9), aeroAt = (set, b) => AERO[Math.floor(b / 16) % AERO.length](set, b);
const LOOK = {
  duong: (i, f) => ({ of: ['gia', f], ao: f ? 'bo' : 'baba', topC: ['#fff6e8', '#8fb7d9', '#f3d9df', '#e9edf0', '#cfe3d6'][i % 5], botC: '#fff6e8', print: '', hat: '' }),
  aero: i => ({ of: [i % 4 === 3 ? 'gia' : 'lon', 1], ao: i % 3 === 2 ? 'sot' : 'lung', topC: ['#f0567d', '#16b3a6', '#f7b118', '#9447a8', '#1685c9', '#f47c2c'][i % 6], botC: ['#262a33', '#2b3f5c', '#3a3f4a'][i % 3], print: '', hat: '' }),
};

export class Tap {
  constructor(A) { this.A = A; this.now = null; this.join = null; this.look = 0; this.band = null; this.told = {}; }
  open(g, h = this.A.sky.h) { return HOURS[g.k].some(([a, b]) => h >= a && h < b && (g.only === undefined || a >= g.only)); }
  get calm() { const A = this.A; return !A.fest?.on && !A.G.dip?.on; } // a festival night has its own music
  get wet() { return this.A.sky.now?.rain > .35; }
  get pose() { return this.join ? this.join.f : null; }
  P(g, u, v) { return [g.x + C(g.a) * u + S(g.a) * v, g.z - S(g.a) * u + C(g.a) * v]; }
  // ---------- a group comes together ----------
  start(g) {
    const A = this.A, W = A.G.world, low = A.level() === 'low', n = low ? 5 : A.level() === 'high' ? 11 : 8, s = this.now = { g, t: 0, w: [], o: new THREE.Group(), i: 0, d: 0, say: rnd(3, 6), n: 0 }; A.scene.add(s.o); const add = (i, u, v, lead) => { const [x, z] = this.P(g, u, v), f = g.k === 'aero' ? 1 : i % 5 < 3 ? 1 : 0, o = LOOK[g.k](i, lead && g.k === 'duong' ? 0 : f), [age, sex] = o.of, L = { ...randomLook(Math.random, age, sex), bag: '', gear: [], glasses: 0, cane: 0, ...o }; delete L.of; const p = new Person(L, true), w = { npc: true, p, look: L, name: lead ? (g.k === 'duong' ? 'Người hướng dẫn dưỡng sinh' : 'Cô hướng dẫn aerobic') : g.k === 'duong' ? (f ? 'Bà cụ tập dưỡng sinh' : 'Ông cụ tập dưỡng sinh') : 'Cô tập aerobic', x, z, y: W.top(x, z), x0: x, z0: z, a: g.a + (lead ? PI : 0), late: lead ? 0 : rnd(.03, .3) * (g.k === 'duong' ? 3 : .35), amp: lead ? 1 : rnd(.78, 1), lead, v: 0 }; w.f = set => this.move(set, w); p.setMood(g.k === 'aero' ? 'vui' : 'thuong'); s.o.add(p.root); s.w.push(w); };
    // the teacher in front, everybody else in rows that stand in the gaps of the row before
    add(0, 0, 4.3, true); const per = low ? 3 : 4, dx = Math.min(2.3, g.w / per); for (let i = 0; i < n - 1; i++) { const r = i / per | 0, c = i % per; add(i + 1, (c - (per - 1) / 2 + (r % 2 ? .3 : -.1)) * dx + rnd(-.15, .15), 1.3 - r * 2.1 + rnd(-.15, .15)); } s.free = [0, -1.6 - ((n - 2) / per | 0) * 2.1 + .4];
    if (g.k === 'aero') { const G = new Geo(), K = rgb('#26292e'), M = rgb('#8d949a'), Y = rgb('#f3a712'); G.box(0, 0, 0, .46, .95, .4, 0, K); for (const [y, r] of [[.32, .17], [.7, .12]]) { G.add(new THREE.CylinderGeometry(r, r, .03, 16), at(0, y, .205, PI / 2), M); G.add(new THREE.CylinderGeometry(r * .5, r * .5, .035, 12), at(0, y, .21, PI / 2), K); } G.box(0, .95, 0, .3, .05, .06, 0, Y); for (const e of [-.18, .18]) G.add(new THREE.CylinderGeometry(.05, .05, .05, 9), at(e, .05, -.22, 0, 0, PI / 2), M); const [x, z] = this.P(g, 2.3, 4.6), m = s.box = new THREE.Mesh(G.build(), W.mat); m.position.set(x, W.top(x, z), z); m.rotation.y = g.a + PI; m.castShadow = true; s.o.add(m); s.song = 0; }
  }
  end() { const s = this.now; if (!s) return; for (const w of s.w) w.p.dispose(); s.box?.geometry.dispose(); s.o.removeFromParent(); this.now = null; this.join = null; this.band?.stop(); this.look = 1.5; }
  move(set, w) { const s = this.now; if (!s) return 0; const k = w.amp ?? 1, soft = k === 1 ? set : (b, x = 0, y = 0, z = 0) => set(b, x * (b[0] === 'a' ? k : 1), y, z); return s.g.k === 'duong' ? duongAt(soft, Math.max(0, s.t - w.late)) : aeroAt(soft, Math.max(0, s.beat - w.late * 2)); }
  slide(s, w) { return s.g.k === 'aero' && Math.floor(s.beat / 16) % AERO.length === 1 ? S(s.beat * PI / 2) * .34 : 0; } // the side step carries one along
  say(w, L, mood) { const me = this.A.me; if (Math.hypot(w.x - me.x, w.z - me.z) < 24) this.A.bubble(w, pick(L)); if (mood) w.p.setMood(mood); }
  // ---------- every frame ----------
  tick(dt) {
    const A = this.A, G = A.G, me = A.me; let s = this.now;
    if (!s) { if ((this.look -= dt) > 0) return; this.look = 1; if (G.room || G.mode === 'title' || !this.calm || this.wet) return; let b = null; for (const g of GROUPS) { const d = Math.hypot(g.x - me.x, g.z - me.z); if (d < SHOW && this.open(g) && (!b || d < b[1])) b = [g, d]; } if (b) this.start(b[0]); return; }
    const g = s.g, d = s.d = Math.hypot(g.x - me.x, g.z - me.z), over = !this.open(g) || this.wet || !this.calm; if (d > DROP || s.gone > 14 || over && d > 70) { this.end(); return; } s.o.visible = !G.room; s.t += dt; this.music(s, dt, d, over);
    if (over && s.gone === undefined) { s.gone = 0; this.leave(); this.say(s.w[0], SAY.bye, 'vui'); } if (s.gone !== undefined) s.gone += dt; if (G.room) return;
    if (d < 42 && !this.told[g.k + g.n]) { this.told[g.k + g.n] = 1; if (G.mode === 'play' && !G.ride) A.toast(g.k === 'duong' ? 'Nhóm dưỡng sinh đang tập, lại gần để tập cùng' : 'Các cô đang nhảy aerobic, lại gần để nhảy cùng'); }
    if ((s.say -= dt) < 0 && s.gone === undefined) { s.say = rnd(6, 11); if (s.n++ % 2 === 0 || s.w.length < 3) this.say(s.w[0], SAY[g.k]); else this.say(pick(s.w.slice(1)), SAY.chat[g.k]); }
    for (const w of s.w) this.body(s, w, dt, Math.hypot(w.x - me.x, w.z - me.z)); if (this.join) this.joined(dt);
  }
  body(s, w, dt, d) {
    const W = this.A.G.world, out = s.gone !== undefined && s.gone > (w.late * 3 || .4), low = d > 60; if (out) { w.away ??= s.g.a + PI + rnd(-1.1, 1.1); w.a += near(w.away, w.a) * Math.min(1, dt * 4); w.v = Math.min(1.1, w.v + dt); w.x0 += S(w.a) * w.v * dt; w.z0 += C(w.a) * w.v * dt; const o = { x: w.x0, z: w.z0 }; if (W.resolve(o, .3)) { w.x0 = o.x; w.z0 = o.z; w.away += dt * 2; } }
    const q = out ? 0 : this.slide(s, w), a = s.g.a; w.x = w.x0 + C(a) * q; w.z = w.z0 - S(a) * q; w.y += (W.top(w.x, w.z) - w.y) * Math.min(1, dt * 12); w.p.root.position.set(w.x, w.y, w.z); w.p.root.rotation.set(0, w.a, 0); w.acc = (w.acc || 0) + dt; if (low && w.acc < .06) return; w.p.update(Math.min(.12, w.acc), { v: out ? w.v : 0, mode: out ? undefined : w.f }); w.acc = 0;
  }
  music(s, dt, d, over) {
    if (s.g.k !== 'aero') { s.beat = 0; return; } const G = this.A.G; if (!this.band) { this.band = new Band(this.A.sound); this.band.cheer = () => { }; } const B = this.band; if (over || G.room || d > HEAR) { if (B.song) B.stop(); s.beat = (s.beat || 0) + dt * 2.1; return; }
    if (!B.song || s.song > B.song.len + 1) { B.play(this.id = this.id === 'dep' ? 'gio' : 'dep'); s.song = 0; s.b0 = Math.ceil((s.beat || 0) / 16) * 16; } s.song += dt; B.tick(s.song, 14 + d * 2.4, G.mode === 'title'); s.beat = s.b0 + s.song / B.song.beat;
  }
  // ---------- joining in ----------
  offer() { const s = this.now, G = this.A.G, me = this.A.me; if (!s || s.gone !== undefined || s.d > 11 || this.join || G.room || G.perch || G.trip || G.ride || G.sea?.on || G.bai?.pose) return null; return { n: s.g.k === 'duong' ? 'Tập dưỡng sinh cùng' : 'Nhảy aerobic cùng', go: () => this.enter(s) }; }
  enter(s) { const A = this.A, me = A.me, [x, z] = this.P(s.g, ...s.free), w = { late: .12, amp: .95, x, z, t: 0 }; if (this.now !== s) return; A.stopGo?.(); me.v = 0; w.f = set => this.move(set, w); this.join = w; me.doll.setMood('vui'); this.say(pick(s.w), SAY.hi[s.g.k], 'vui'); A.toast('Đang tập cùng nhóm, bước đi để dừng'); }
  joined(dt) { const j = this.join, A = this.A, me = A.me, I = A.input, s = this.now; j.t += dt; if (j.t > .6 && Math.hypot(I.mx || 0, I.my || 0) > .5 || A.G.ride || A.G.room || A.G.trip || A.G.talk || me.v > .4 && j.t > .8) { this.leave(); return; } const k = Math.min(1, dt * 5), q = this.slide(s, j), x = j.x + C(s.g.a) * q, z = j.z - S(s.g.a) * q; me.x += (x - me.x) * k; me.z += (z - me.z) * k; me.a += near(s.g.a, me.a) * k; me.v = 0; if (j.t > 20 && !j.done) { j.done = 1; A.G.clip?.mark('bien'); this.say(s.w[0], s.g.k === 'duong' ? ['Người mới mà tập đều dữ!', 'Mai ra nữa nghe con.'] : ['Bạn nhảy đẹp quá trời!', 'Thuộc bài lẹ ghê!'], 'vui'); } }
  leave() { if (!this.join) return; this.join = null; }
}
