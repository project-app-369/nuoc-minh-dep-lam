// Public transport: the free city bus, slow and stopping at every stop, and bicycles and motorbikes hired by the hour.
// Bus stops stand where OpenStreetMap has them (121), and at a few sights of our own choosing. Which stop a bus serves next is ours too: no real route or timetable is shown.
import { now as time, HOUR as LONG } from './gio.js';
import * as THREE from 'three';
import { Person, randomLook } from './person.js';
import { sit } from './people.js';
import { parkedBikeGeometry, vehicleMaterial, sharedMaterial } from './models.js';
import { Geo, at, rgb } from './geo.js';
import { mark, path } from './dau.js';
import { vnd } from './bag.js';

const RAW = '-1648,-4673 -909,-4030 -300,534 -52,-881 -37,-896 -23,-1061 -20,-704 -17,-1178 12,-1340 18,-1503 29,-567 37,-1541 39,-570 57,-1802 64,-1778 96,-2087 100,-2048 104,-510 110,-409 137,-543 151,-2502 159,-2480 194,-2792 196,-2737 252,-2837 254,-2851 256,-602 295,-638 358,-2843 358,-2828 382,429 455,-725 535,-2836 547,-2824 561,-809 669,-865 712,-904 783,-2743 853,-994 861,506 873,-2714 879,-996 1022,-1088 1023,-1102 1057,-1072 1084,-2760 1136,-1106 1144,-2758 1189,-1098 1200,-65 1241,-2510 1257,-2526 1309,-2871 1336,-956 1357,-967 1360,-2454 1409,-2922 1459,-3038 1520,1082 1522,-3116 1558,1098 1560,-3138 1676,-3414 1729,-3470 1760,854 1846,-3765 1884,-3789 2005,-4081 2135,-4299 2260,-4757 2388,-4842 2449,-1774 2465,-4943 2752,-5202 2798,-5200 3294,-5493 3395,-5588 3538,-5661 3563,-5701 3957,-5883 3998,-5878 4182,-3516 4207,-3525 4417,-6027 4440,-6058 4628,-6129 4734,-6149 4760,-5372 4931,-6237 5041,-6264 5364,-6439 5393,-6492 5776,-6744 5918,-5304 6109,-6994 6241,-7061 6447,-7222 6482,-7223 6683,-7358 6787,-7451 6860,-7479 7119,-7652 7130,-7637 7299,-7730 7529,-6428 7595,-7842 7610,-7867 7622,-6448 7808,-7959 7964,-8090 8082,-8155 8213,-8269 8337,-8338 8485,-8408 8841,-8567 8907,-8574 9114,-8522 9136,-8838 9170,-8805 9222,-9472 9257,-9544'.split(' ').map(p => p.split(',').map(Number));
const MORE = [[-10, 60], [2420, -130], [3000, -870], [-1385, -2600], [580, 1880], [1087, 2478], [5410, -2895], [-190, -1000]]; // Bãi Trước, Bãi Sau, Bãi Dâu, Bãi Dứa, Hạ Long, Chí Linh, the cable car
const RENT = ['cong-vien', 'bach-dinh', 'nghinh-phong', 'cho-vung-tau', 'ho-may', 'tho-trang', 'chi-linh', 'bai-dau', 'bai-dua', 'lotte', 'hai-dang', 'thap-tam-thang', 'nha-tho', 'thich-ca', 'cho-dem', 'bau-sen', 'bai-sau'];
export const HOUR = 15000, HIRE = [{ t: 'dapdien', n: 'Xe đạp điện', p: HOUR, c: '#2f8f4e' }, { t: 'evo', n: 'Xe máy điện', p: 25000, c: '#e9e6de' }, { t: 'ga', n: 'Xe tay ga', p: 30000, c: '#2f8f4e' }]; // what a rack offers and what one game hour of it costs
 const KEEP = 12000, MAXV = 6.4; // what fetching a vehicle costs; m/s of the bus
const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const Cy = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const HELLO = ['Lên xe nha! Đi từ từ, ngắm phố luôn.', 'Mời lên! Xe miễn phí, nhớ nhường ghế người lớn tuổi.', 'Có ghế trống đó, ngồi đi bạn!'], CHAT = ['Xe bus mà, từ từ tới.', 'Ai xuống thì bấm chuông nha!', 'Giữ đồ cẩn thận nha bà con.', 'Bữa nay xe vắng, tha hồ chọn ghế.', 'Ngồi gần cửa sổ là đúng bài rồi đó.'];
const CSS = `#thue{position:absolute;left:0;top:calc(100% + 33px);display:flex;align-items:center;gap:4px;height:24px;padding:0 9px 0 5px;border-radius:12px;background:rgba(16,58,74,.62);color:#fff;font-size:13px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}#thue[hidden]{display:none}#thue.low{background:rgba(165,38,31,.85)}#thue svg{width:15px;height:15px}`;

const pic = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t }); };
const fit = (g, t, w, px) => { do { g.font = `700 ${px}px system-ui, sans-serif`; } while (g.measureText(t).width > w && (px -= 2) > 14); };
const plate = (kind, name, col) => pic(256, 320, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.save(); g.translate(68, 14); g.scale(5, 5); g.fillStyle = '#fff'; g.fill(path(kind), 'evenodd'); g.restore(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 38px system-ui, sans-serif'; g.fillText(kind === 'bus' ? 'XE BUS' : 'THUÊ XE', W / 2, 178, 240); g.fillStyle = '#fff6df'; g.fillRect(12, 200, W - 24, 108); g.fillStyle = '#103a4a'; const L = kind === 'bus' ? name.replace(/^Trạm /, '').split(', ') : ['Xe máy, xe điện', `từ ${vnd(HOUR)}/giờ`]; L.slice(0, 2).forEach((t, i) => { fit(g, t, W - 40, 34); g.fillText(t, W / 2, L.length > 1 ? 246 + i * 42 : 266); }); });

export class Transit {
  constructor(A) {
    this.A = A; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); this.built = new Map(); this.t = 0; this.wait = null; this.hire = null;
    const e = this.pill = document.createElement('div'); e.id = 'thue'; e.hidden = true; document.querySelector('#air')?.after(e);
  }
  // ---------- where everything stands ----------
  spot(x, z, wide, out) { // on the pavement of the nearest proper street, on the side of the given point
    const r = this.A.G.world.nearestRoad(x, z); if (!r || r.r.w < wide) return null; const ux = Math.sin(r.a), uz = Math.cos(r.a), e = (x - r.x) * -uz + (z - r.z) * ux > 0 || r.r.o ? 1 : -1, q = r.r.w / 2 + out; // e = 1: to the right of ux, uz
    return { x: r.x - uz * q * e, z: r.z + ux * q * e, a: e > 0 ? r.a : r.a + Math.PI, r: r.r, rx: r.x, rz: r.z, n: r.r.n };
  }
  cross(s) { // the nearest street with another name
    let b = '', bd = 140; for (const r of this.A.G.world.roads) if (r.n && r.n !== s.r.n && !/^\d/.test(r.n)) { if (r.pts) { for (const [x, z] of r.pts) { const d = Math.abs(x - s.rx) + Math.abs(z - s.rz); if (d < bd) { bd = d; b = r.n; } } } else if (r.p) { for (let i = 0; i < r.p.length - 1; i += 2) { const d = Math.abs(r.p[i] - s.rx) + Math.abs(r.p[i + 1] - s.rz); if (d < bd) { bd = d; b = r.n; } } } } return b;
  }
  get stops() {
    if (this.S) return this.S; const S = [], near = s => { let b = null, bd = 170; for (const p of this.A.places) { if (p.c === 'truong' || p.c === 'mua' || p.c === 'an') continue; const q = p.at ? { x: p.at[6], z: p.at[7] } : p, d = D(q, s); if (d < bd) { bd = d; b = p; } } return b; };
    for (const [i, [x, z]] of [...RAW, ...MORE].entries()) { const own = i >= RAW.length, s = this.spot(x, z, own ? 5 : 4, .75); if (!s || !own && Math.hypot(s.rx - x, s.rz - z) > 45 || S.some(q => D(q, s) < 22)) continue; const p = near(s), road = s.n ? /^(Hẻm|Đường|Quốc)/.test(s.n) ? s.n : `Đường ${s.n}` : ''; if (this.A.G.world.lane(s.x, s.z, .1)) continue; const o = p ? '' : this.cross(s); s.id = `bus-${i}`; s.n = p ? `Trạm ${p.n.replace(/, .*/, '')}${road ? ', ' + road : ''}` : `Trạm ${road || 'ven đường'}${o ? ', gần ' + o : ''}`; { const k = S.filter(q => q.n0 === s.n).length; s.n0 = s.n; if (k) s.n = s.n.replace(/(,|$)/, ` ${k + 1}$1`); } s.t = 'Xe bus miễn phí, chạy chậm và ghé từng trạm'; s.kind = 'bus'; S.push(s); }
    return this.S = S;
  }
  get racks() {
    if (this.R) return this.R; const R = []; for (const id of RENT) { const p = this.A.places.find(q => q.id === id); if (!p) continue; const q = p.at ? { x: p.at[6], z: p.at[7] } : p, s = this.spot(q.x, q.z, 4, 1.7); if (!s || R.some(o => D(o, s) < 120)) continue; R.push({ ...s, n: `Thuê xe, ${p.n.replace(/, .*/, '')}`, t: `Xe đạp điện, xe máy điện, xe tay ga, từ ${vnd(HOUR)} một giờ trong game`, kind: 'dap', id: `dap-${id}` }); }
    if (!R.length) { for (const p of (this.A.places || []).filter(q => !q.at && (q.c === 'canh' || q.c === 'choi' || q.c === 'cho')).slice(0, 8)) { const s = this.spot(p.x, p.z, 3.5, 1.6); if (!s || R.some(o => D(o, s) < 120)) continue; R.push({ ...s, n: `Thuê xe, ${p.n.replace(/, .*/, '')}`, t: `Xe đạp điện, xe máy điện, xe tay ga, từ ${vnd(HOUR)} một giờ trong game`, kind: 'dap', id: `dap-${p.id || R.length}` }); if (R.length >= 6) break; } }
    return this.R = R;
  }
  all(kind) { return kind === 'bus' ? this.stops : kind === 'dap' ? this.racks : [...this.stops, ...this.racks]; }
  map(g, X, Y, k, mini, kind) { // on the map: always when asked for, otherwise only close up
    if (!kind && k < (mini ? .25 : .42)) return; const w = g.canvas.width, h = g.canvas.height; for (const s of this.all(kind)) { const x = X(s.x), y = Y(s.z); if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue; mark(g, s.kind, x, y, mini ? 5 : kind ? 11 : 8, s.kind === 'bus' ? '#1f6fb0' : '#2f8f4e', '#fff', '#fff'); }
  }
  // ---------- what one sees ----------
  build(s) {
    const W = this.A.G.world, g = new THREE.Group(), G = new Geo(), ste = rgb('#8b9496'), posts = []; const add = o => { o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    if (s.kind === 'bus') {
      G.add(Cy(.045, .055, 2.7), at(0, 1.35, 0), ste).add(Bx(.62, .78, .05), at(0, 2.36, 0), rgb('#f4f0e4')); posts.push([0, 0, .12]); const m = plate('bus', s.n, '#1f6fb0'); for (const e of [1, -1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.58, .73), m); o.position.set(0, 2.36, e * .03); o.rotation.y = e > 0 ? 0 : Math.PI; g.add(o); }
    } else {
      G.add(Bx(4.6, .05, .1), at(0, .32, 0), ste).add(Bx(4.6, .04, .1), at(0, .05, 0), ste); for (let i = 0; i < 6; i++) G.add(Cy(.025, .025, .4, 6), at(-2.25 + i * .9, .18, 0), ste); G.add(Cy(.05, .06, 2.6), at(2.7, 1.3, 0), ste).add(Bx(.72, .9, .06), at(2.7, 2.15, 0), rgb('#f4f0e4')).add(Bx(.34, .5, .2), at(2.7, 1.05, .1), rgb('#2f8f4e')).add(Bx(.22, .16, .03), at(2.7, 1.14, .21), rgb('#bfe8d2'));
      const m = plate('dap', s.n, '#2f8f4e'); for (const e of [1, -1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.68, .85), m); o.position.set(2.7, 2.15, e * .035); o.rotation.y = e > 0 ? 0 : Math.PI; g.add(o); } posts.push([2.7, 0, .14]);
      const B = this.bikeG ??= {}, M = new THREE.Matrix4(); for (const [k, L] of [['dapdien', [[0, '#2f8f4e'], [1, '#e9e6de']]], ['evo', [[2, '#e9e6de'], [3, '#2c5da8']]], ['ga', [[4, '#2f8f4e']]]]) { const o = new THREE.InstancedMesh(B[k] ??= parkedBikeGeometry(k), vehicleMaterial, L.length); L.forEach(([i, c], j) => { o.setMatrixAt(j, M.makeTranslation(-1.8 + i * .9, 0, .5)); o.setColorAt(j, new THREE.Color(c)); posts.push([-1.8 + i * .9, .3, .32]); }); o.frustumCulled = false; add(o); o.userData.keep = 1; }
    }
    add(new THREE.Mesh(G.build(), sharedMaterial)); // the rack runs along the kerb, the bicycles stand across it
    let x = s.x, z = s.z; if (s.kind === 'dap' && !s.set) { const ux = Math.sin(s.a), uz = Math.cos(s.a); find: for (const d of [0, 5, -5, 10, -10, 16, -16, 24, -24, 34, -34, 46, -46]) { for (const f of [-2.4, -.8, .8, 2.9]) { const q = { x: x + ux * (d + f), z: z + uz * (d + f) }; if (W.resolve({ ...q }, .75) || W.lane(q.x, q.z, .3)) continue find; } x += ux * d; z += uz * d; break; } s.x = x; s.z = z; s.set = 1; }
    const ry = s.kind === 'bus' ? s.a : s.a + Math.PI / 2; g.position.set(x, W.top(x, z) - .02, z); g.rotation.y = ry; s.posts = posts.map(([a, b, r]) => { const X = x + a * Math.cos(ry) + b * Math.sin(ry), Z = z - a * Math.sin(ry) + b * Math.cos(ry); W.addPost(X, Z, r); return [X, Z]; }); this.A.scene.add(g); this.built.set(s, g);
  }
  look(o) { // only what is near stands in the world
    const W = this.A.G.world; for (const s of this.all()) { const d = D(s, o), g = this.built.get(s); if (!g && d < 130 && W.chunks.get(W.ck(s.x, s.z))?.stage === 2) { this.build(s); return; } if (g && d > 190) { g.removeFromParent(); g.traverse(m => { if (m.isMesh && !m.userData.keep) m.geometry.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); }); for (const [x, z] of s.posts) W.unpost(x, z); this.built.delete(s); } }
  }
  near(L, r) { const m = this.A.me; let b = null; for (const s of L) { const d = D(s, m); if (d < r) { r = d; b = s; } } return b; }
  // ---------- the second button ----------
  offer() {
    const A = this.A, G = A.G; if (G.room || G.perch || G.trip || G.mode !== 'play') return null; if (this.wait) return { n: 'Thôi, không đợi xe bus', go: () => this.cancel() };
    const h = this.hire; if (h && D(h.v, A.me) < 3) { const s = this.near(this.racks, 14); return { n: s ? 'Trả xe thuê' : 'Trả xe tại đây', go: () => this.giveBack(!!s) }; }
    if (this.near(this.stops, 5)) return { n: 'Đón xe bus', go: () => this.choose() }; if (!h && this.near(this.racks, 4.6)) return { n: 'Thuê xe', go: () => this.askHire() }; return null;
  }
  // ---------- the bus ----------
  choose() {
    const A = this.A, from = this.near(this.stops, 9); if (!from) return; if (A.goi().v) return;
    A.pickMap({ title: 'Bạn muốn xuống trạm nào?', kind: 'bus', list: this.stops, btn: 'Đi xe bus tới đây', text: s => { if (s === from) return 'Bạn đang đứng ở trạm này'; const R = A.G.nav.route(from.rx, from.rz, s.rx, s.rz, true); return R ? `Miễn phí, ${(R.len / 1000).toFixed(1).replace('.', ',')} km, chừng ${Math.max(1, Math.round(R.len / 5 / 60))} phút` : 'Xe bus không tới được trạm này'; }, ok: s => s === from ? A.toast('Bạn đang đứng ở trạm này rồi') : this.call(from, s) });
  }
  call(from, to) { // the bus comes up the street from behind and pulls in
    const A = this.A, G = A.G, W = G.world; if (!G.nav.route(from.rx, from.rz, to.rx, to.rz, true)) { A.toast('Xe bus không tới được trạm này'); return; } const ux = Math.sin(from.a), uz = Math.cos(from.a), rx = -uz, rz = ux, w = from.r.w, side = Math.max(.2, w / 2 - 1.45), P = [[from.rx + rx * side + ux * 1.5, from.rz + rz * side + uz * 1.5]];
    let c = { x: from.rx, z: from.rz, a: from.a }, L = 0; while (L < 75) { const n = W.nearestRoad(c.x - Math.sin(c.a) * 5, c.z - Math.cos(c.a) * 5); if (!n || n.d > 2.5 || n.r.w < 4) break; const a = Math.cos(n.a - c.a) > 0 ? n.a : n.a + Math.PI; if (Math.cos(a - c.a) < .8) break; c = { x: n.x, z: n.z, a }; L += 5; const q = Math.max(.2, n.r.w / 2 - 1.45); P.push([n.x - Math.cos(a) * q, n.z + Math.sin(a) * q]); }
    P.reverse(); const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const v = this.make(P[0][0], P[0][1], P.length > 1 ? Math.atan2(P[1][0] - P[0][0], P[1][1] - P[0][1]) : from.a); this.wait = { from, to, v, P, at, s: 0, t: 0 }; A.toast('Xe bus đang tới, đứng chờ ở trạm chút nhé'); A.sound.chime(); A.cam.manual = 0;
  }
  make(x, z, a) {
    const A = this.A, v = A.addVehicle('car', '#2f7fc2', x, z, a, 'bus'), P = [], put = (look, s) => { const w = new Person(look, true); v.lean.add(w.root); sit(w, s); P.push(w); return w; }; v.own = false; const w = put({ ...randomLook(Math.random, 'lon'), ao: 'somi', topC: '#dbe9f5', botC: '#26324a', print: '', hat: '', gear: [], bag: '', cane: 0 }, v.seat); const free = [...v.rows]; free.splice(0, 1); for (let i = 2 + (Math.random() * 3 | 0); i-- > 0;) put({ ...randomLook(Math.random), hat: '' }, free.splice(Math.random() * free.length | 0, 1)[0]);
    v.hired = { bus: 1, say: CHAT, w, all: P, r: { n: 'Xe bus', f: [0, 0, 0] }, cost: 0, m: 1 }; v.cap = MAXV; v.nose = 2.2; return v;
  }
  cancel(quiet) { const q = this.wait; if (!q) return; this.wait = null; this.A.goi().gone.push({ v: q.v, t: 0 }); q.v.v = 0; if (!quiet) this.A.toast('Bạn không đợi xe bus nữa'); }
  come(dt) {
    const A = this.A, G = A.G, q = this.wait, v = q.v; if (D(q.from, A.me) > 16 || G.ride || G.room || G.perch || G.trip) { this.cancel(true); A.toast('Bạn rời trạm nên xe bus đi mất rồi'); return; } for (const w of v.hired.all) w.update(dt, { mode: 'seat' }); q.t += dt; const end = q.at.at(-1); if (G.busy) return;
    if (q.s < end - .05 && q.t < 40) { let want = Math.min(8, Math.max(.7, (end - q.s) * .55)); if (G.crowd) for (const o of G.crowd.list) { const f = (o.x - v.x) * Math.sin(v.a) + (o.z - v.z) * Math.cos(v.a), w = Math.abs((o.x - v.x) * Math.cos(v.a) - (o.z - v.z) * Math.sin(v.a)); if (f > 0 && f < 7 && w < 1.4) want = 0; } v.v += clamp(want - v.v, -4 * dt, 2 * dt); q.s = Math.min(end, q.s + v.v * dt); let i = 1; while (i < q.at.length - 1 && q.at[i] < q.s) i++; const k = clamp((q.s - q.at[i - 1]) / (q.at[i] - q.at[i - 1] || 1), 0, 1), a = q.P[i - 1], b = q.P[i]; v.x = a[0] + (b[0] - a[0]) * k; v.z = a[1] + (b[1] - a[1]) * k; const h = Math.atan2(b[0] - a[0], b[1] - a[1]); v.a += Math.atan2(Math.sin(h - v.a), Math.cos(h - v.a)) * Math.min(1, dt * 3); for (const s of v.wheels) s.rotation.x += v.v * dt / v.wr; A.settle(v, dt); return; }
    v.v = 0; this.wait = null; this.board(q);
  }
  async board({ from, to, v }) {
    const A = this.A, G = A.G, g = A.goi(), p = { x: to.rx, z: to.rz, n: to.n }; await A.fade('Lên xe bus', async () => { G.follow = null; g.v = v; g.t = 0; g.say = 16; v.hired.p = p; v.own = true; A.mount(v); v.own = false; sit(A.me.doll, v.seat2); A.me.x = v.x; A.me.z = v.z; A.cam.yaw = v.a; if (!A.setRoute(p, true)) { g.v = null; A.dismount(true); g.drop(v); return; } G.auto = true; this.plan(v, from, to); A.sound.chime(); }); if (g.v === v) setTimeout(() => g.v === v && A.bubble(g.head(), pick(HELLO)), 600);
  }
  plan(v, from, to) { // the stops met along the way, on our side of the street
    const R = this.A.G.route, L = []; this.R0 = R; for (const s of this.stops) { if (s === from || s === to) continue; let b = null, bd = 13; for (let d = 40; d < R.len - 40; d += 6) { const p = R.along(d), e = Math.hypot(p[0] - s.x, p[1] - s.z); if (e < bd) { const q = R.along(d + 3), hx = q[0] - p[0], hz = q[1] - p[1]; if ((s.x - p[0]) * -hz + (s.z - p[1]) * hx > 0) { bd = e; b = d; } } } if (b !== null) L.push([b, s]); }
    L.sort((a, b) => a[0] - b[0]); const O = []; for (const q of L) if (!O.length || q[0] - O.at(-1)[0] > 180) O.push(q); v.hired.halts = O; v.halt = O[0]?.[0] ?? null; v.rest = 0;
  }
  drive(dt, v) { // on board
    const A = this.A, G = A.G, H = v.hired, R = G.route; for (const w of H.all) if (w !== H.w) w.update(dt, { mode: 'seat' }); if (!R || !H.halts) return; if (R !== this.R0) { this.R0 = R; H.halts = []; v.halt = null; } // sent another way: straight on to the end
    if (v.rest > 0) { v.rest -= dt; if (v.rest <= 0) { H.halts.shift(); v.halt = H.halts[0]?.[0] ?? null; } return; } const q = H.halts[0]; if (!q) return; if (!H.told && q[0] - R.s < 70) { H.told = 1; A.bubble(A.goi().head(), `Sắp tới ${q[1].n.replace(/, .*/, '')}`); }
    if (R.s > q[0] - 3.5 && Math.abs(v.v) < 1.3 || R.s > q[0] + 8) { H.told = 0; if (H.bell) { A.toast(q[1].n); H.p = { x: v.x, z: v.z, n: q[1].n }; A.goi().end(true); return; } v.rest = 3.2; A.sound.chime(); }
  }
  second(v) { const H = v.hired; return H.halts?.length && !H.bell ? { n: 'Xuống trạm tới', go: () => { H.bell = 1; this.A.sound.blip?.(1320, 0, .18, 'sine', .06); this.A.toast(`Xe sẽ dừng ở ${H.halts[0][1].n}`); } } : null; }
  // ---------- electric bicycles ----------
  now() { return time() / 1000 / LONG; } // hours as long as in daylight: the quick night must not eat up the hire
  askHire() { const A = this.A, M = A.kit().money, s = this.near(this.racks, 6); if (!s) return; A.life().ask('Thuê xe tự lái', `Giá tính theo giờ trong game, trả trước giờ đầu, hết giờ thì tính thêm từng giờ. Trả ở trạm nào cũng được. Bạn có ${vnd(M)}.`, [...HIRE.map(k => [`${k.n}, ${vnd(k.p)} một giờ`, () => this.rent(s, k)]), ['Thôi', null]]); }
  rent(s, k = HIRE[0]) {
    const A = this.A, K = A.kit(); if (this.hire) return; if (K.money < k.p) { A.toast(`Còn thiếu ${vnd(k.p - K.money)}. Thử tìm việc trong điện thoại`); return; } const ux = Math.sin(s.a), uz = Math.cos(s.a), x = s.x + uz * 2.6, z = s.z - ux * 2.6, v = A.addVehicle('bike', k.c, x, z, s.a, k.t); // on the carriageway side
    v.rent = 1; K.pay(-k.p, `Thuê ${k.n.toLowerCase()}`); this.hire = { v, k, end: this.now() + 1, n: 1, last: this.now() }; A.mount(v); A.cam.yaw = v.a; A.sound.chime(); A.toast(`${k.n} của bạn trong một giờ. Trả ở trạm nào cũng được`); this.show();
  }
  giveBack(free) {
    const A = this.A, h = this.hire, K = A.kit(); if (!h) return; const go = () => { if (this.hire !== h) return; if (!free) K.pay(-Math.min(K.money, KEEP), 'Phí lấy xe về trạm'); this.close(`Đã trả xe, cảm ơn bạn! Tổng ${h.n} giờ`); }; if (free) go(); else A.life().ask('Trả xe tại đây', `Ở đây không có trạm. Nhờ người tới lấy xe hết ${vnd(KEEP)}. Chạy tới trạm thì không mất phí này.`, [[`Trả tại đây, ${vnd(KEEP)}`, go], ['Chỉ đường tới trạm gần nhất', () => { const s = [...this.racks].sort((a, b) => D(a, A.me) - D(b, A.me))[0]; if (s) A.setRoute({ x: s.rx, z: s.rz, n: s.n }); }], ['Đi tiếp', null]]);
  }
  close(text) { const A = this.A, G = A.G, h = this.hire; if (!h) return; this.hire = null; if (G.ride === h.v) A.dismount(true); const i = G.vehicles.indexOf(h.v); if (i >= 0) G.vehicles.splice(i, 1); A.scrap(h.v); if (text) A.toast(text); A.sound.chime(); this.show(); }
  show() { const h = this.hire, e = this.pill; e.hidden = !h; if (!h) return; const m = Math.max(0, Math.ceil((h.end - this.now()) * 60)); e.classList.toggle('low', m <= 10); const t = `Xe thuê, còn ${m} phút`; if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 1.500L5.500 13H11l-1.500 9.500L18.500 10H13z"/></svg>${t}`; } }
  clock() {
    const A = this.A, h = this.hire, K = A.kit(), T = this.now(); if (T - h.last > 1.5) { this.close('Trạm đã tới lấy xe thuê về giúp bạn'); return; } h.last = T; if (T >= h.end) { if (K.money >= h.k.p) { h.end += 1; h.n++; h.warn = 0; K.pay(-h.k.p, 'Thuê thêm một giờ'); } else { this.close('Hết giờ thuê mà ví cũng hết tiền, xe về trạm rồi'); return; } } else if (!h.warn && h.end - T < 1 / 6) { h.warn = 1; A.toast('Còn 10 phút thuê xe. Đi tiếp thì tính thêm một giờ'); } this.show();
  }
  tick(dt) { const A = this.A, G = A.G; if (this.wait) this.come(dt); const v = A.goi().v; if (v?.hired.bus) this.drive(dt, v); if ((this.t -= dt) > 0) return; this.t = .35; if (!G.room) this.look(G.ride || A.me); if (this.hire) this.clock(); }
}
