// Hand-built landmarks. They are always loaded, so the skyline looks right from far away.
import { buildSeafront } from './seafront.js';
import { buildThangTam } from './thangtam.js';
import { buildYards } from './yards.js';
import * as THREE from 'three';
import { Geo, View, rgb, at, REG } from './geo.js';
import { SPOTS, ABOUT, buildSpots } from './spots.js';
import { SCHOOL_PLACES } from './schools.js';
import { AT } from './spots-at.js';
import { buildReal, finishReal } from './real.js';
import { weather } from './detail.js';
import { buildEats } from './eats.js';
import { buildShops } from './tiem.js';
import { buildSights } from './sights.js';
import { buildCity } from './city.js';

export const PLACES = [
  { id: 'cong-vien', n: 'Công viên Bãi Trước', x: -45, z: 160, r: 60 },
  { id: 'tran-hung-dao', h: 15, n: 'Tượng đài Trần Hưng Đạo', x: 277, z: 231, r: 45, face: -1.9 },
  { id: 'nha-tho', h: 30, n: 'Nhà thờ Vũng Tàu', x: 280, z: -170, r: 55, go: 'church' },
  { id: 'bach-dinh', n: 'Bạch Dinh', x: -683, z: -705, r: 75, h: 30, face: -.8 },
  { id: 'bao-tang', n: 'Bảo tàng Bà Rịa - Vũng Tàu', x: -561, z: -668, r: 60, go: 'museum' },
  { id: 'hai-dang', h: 24, n: 'Hải đăng Vũng Tàu', x: 311, z: 1150, r: 60 },
  { id: 'chua-kito', h: 36, n: 'Tượng Chúa Kitô Vua', x: 1064, z: 1991, r: 70, go: 'christ', face: 0 },
  { id: 'nghinh-phong', n: 'Mũi Nghinh Phong', x: 1200, z: 2230, r: 130 },
  { id: 'bai-sau', h: 26, n: 'Tháp Tam Thắng, Bãi Sau', x: 2460, z: -102, r: 75 },
  { id: 'cho-vung-tau', n: 'Chợ Vũng Tàu', x: 1218, z: -411, r: 60, go: 'market' },
  { id: 'thich-ca', h: 15, n: 'Thích Ca Phật Đài', x: -467, z: -3332, r: 70, face: 1.2 },
  { id: 'duc-me', h: 28, n: 'Đức Mẹ Bãi Dâu', x: -1353, z: -2981, r: 70, face: -1.3 },
  { id: 'ho-may', n: 'Hồ Mây Park, Núi Lớn', x: -783, z: -1656, r: 150 },
  { id: 'ben-tau', n: 'Bến tàu Cầu Đá', x: -390, z: 560, r: 80 },
  { id: 'tho-trang', n: 'Công viên Thỏ Trắng', x: 2864, z: -821, r: 90 },
  { id: 'chi-linh', n: 'Bãi tắm Chí Linh', x: 5420, z: -2979, r: 130 },
  { id: 'dau-khi', h: 28, n: 'Tượng đài Dầu khí, Ẹo Ông Từ', x: 9103, z: -8701, r: 90 },
];
for (const p of PLACES) { [p.c, p.t] = ABOUT[p.id]; p.at = AT[p.id]; }
PLACES.push(...SPOTS, ...SCHOOL_PLACES);

const axis = P => { let L = 0, a = 0; for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - P[i][0], q[1] - P[i][1]); if (l > L) { L = l; a = Math.atan2(q[0] - P[i][0], q[1] - P[i][1]); } } const s = Math.sin(a), c = Math.cos(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of P) { const v = p[0] * s + p[1] * c, u = p[0] * c - p[1] * s; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return { a, w: u1 - u0, d: v1 - v0, x: u * c + v * s, z: -u * s + v * c }; };
const lathe = (pts, n = 20) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
const Cy = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), Sp = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
// Folds of cloth on a lathe: push the surface in and out around the body.
const folds = (g, n, k, y0, y1) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = Math.max(0, Math.min(1, (y1 - y) / (y1 - y0))), f = 1 + Math.sin(Math.atan2(z, x) * n + y * .35) * k * t; p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); return g; };

export function buildLandmarks(W) {
  REG.length = 0; REG.open = true; const L0 = [], top = {}, add = g => { weather(g, -99); const m = new THREE.Mesh(g.build(), W.mat); m.castShadow = m.receiveShadow = true; W.root.add(m); L0.push(m); return m; }, wall = (P, t) => P.forEach((p, i) => { const q = P[(i + 1) % P.length]; W.addWall(p[0], p[1], q[0], q[1], t); }), ring = (x, z, r, t, n = 12) => wall(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]), t);
  const site = s => { const q = W.sites.find(o => o.s === s); if (!q) return null; const P = []; for (let i = 0; i < q.p.length; i += 2) P.push([q.p[i] / 10, q.p[i + 1] / 10]); let hi = -1e9; for (const p of P) hi = Math.max(hi, W.height(p[0], p[1])); return { P, y: hi + .15, ...axis(P) }; };
  const faces = (G, o, w, d, y0, y1, col, bw, n) => { for (const [an, l, e] of [[0, w, d], [Math.PI / 2, d, w], [Math.PI, w, d], [-Math.PI / 2, d, w]]) { const A = o.a + an, fx = Math.sin(A), fz = Math.cos(A), P = (u, t) => [o.x + fx * e / 2 + fz * u, t, o.z + fz * e / 2 - fx * u]; G.quad(P(-l / 2, y0), P(l / 2, y0), P(l / 2, y1), P(-l / 2, y1), col, Math.max(1, Math.round(l / bw)), n); } };
  W.portals = [];
  const portal = (go, name, x, z, tx, tz) => { let a = 0; if (tx !== undefined) a = Math.atan2(tx - x, tz - z); W.portals.push({ go, name, x, z, a }); };
  const door = (go, name, o) => { const r = W.nearestRoad(o.x, o.z, true), dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1, q = Math.min(d * .5, r.r.w / 2 + 2); portal(go, name, r.x + dx / d * q, r.z + dz / d * q, o.x, o.z); };

  let o; o = site('museum'); if (o) {
    const g = new Geo(), G = new View(g, 0), S = new View(g, 4), I = rgb('#f7efdc'), T = rgb('#9c4a30'), y = o.y, s = Math.sin(o.a), c = Math.cos(o.a), w = o.w * .9, d = o.d * .9; G.box(o.x, y - 4, o.z, o.w, 5, o.d, o.a, rgb('#cfc2a8')); faces(S, o, w, d, y + 1, y + 10.5, I, 4, 2); G.box(o.x, y + 10.5, o.z, w + 2.4, .7, d + 2.4, o.a, I); G.roof(o.x, y + 11.2, o.z, w, 4, d, o.a, T, 1, 1.2); for (let q = -d / 2; q <= d / 2 + .1; q += Math.max(4, d / 8)) for (const e of [-1, 1]) G.add(Cy(.38, .42, 9.6, 12), at(o.x + s * q + c * (w / 2 + .9) * e, y + 5.8, o.z + c * q - s * (w / 2 + .9) * e), rgb('#fffaf0')); add(g); wall(o.P, y + 11); top['bao-tang'] = [o.x, y + 18, o.z]; door('museum', 'Bảo tàng', o);
  }
  W.keep ??= [];
  { // Christ the King, 32 m tall with open arms, looking out to sea
    const x = 1064, z = 1991, y = W.height(x, z), g = new Geo(), G = new View(g, 0), I = rgb('#f3efe4'), a = .25, m = at(x, y + 4.2, z, 0, a, 0), p = (h, t, c = I) => G.add(h, m.clone().multiply(t), c); G.box(x, y - 3, z, 26, 3.4, 26, a, rgb('#cfc4ae')); G.box(x, y + .4, z, 12, 3.9, 12, a, rgb('#ddd2bb')); G.box(x, y + 4.1, z, 12.8, .35, 12.8, a, I);
    p(folds(lathe([[0, 0], [4.2, 0], [4.1, 1], [3.7, 6], [3.35, 12], [3.15, 17], [3.4, 20.5], [3.6, 23], [3, 24.8], [1.5, 25.8], [1.15, 26.3], [0, 26.4]], 44), 11, .075, 0, 19), at(0, 0, 0, 0, 0, 0, 1, 1, .8)); const H = rgb('#e2dbc9'), F = rgb('#b9b09b'); p(Sp(1.6, 26, 20), at(0, 28.7, .1, 0, 0, 0, .84, 1.18, .95)); p(Sp(1.02, 16, 12), at(0, 27.55, .5, 0, 0, 0, .95, .95, .95), H); p(new THREE.ConeGeometry(.55, 1.5, 12), at(0, 26.75, .95, Math.PI - .15), H); p(new THREE.ConeGeometry(.22, .95, 6), at(0, 28.55, 1.68, -.2)); for (const e of [-1, 1]) { p(new THREE.CapsuleGeometry(.07, .4, 3, 8), at(e * .55, 28.95, 1.42, 0, e * .35, Math.PI / 2 + e * .12), F); p(new THREE.CapsuleGeometry(.06, .55, 3, 8), at(e * .56, 29.25, 1.4, 0, e * .35, Math.PI / 2 - e * .15), F); p(new THREE.CapsuleGeometry(.62, 3, 6, 12), at(e * 1.32, 27.2, -.15, 0, 0, e * .16), H); } p(new THREE.CapsuleGeometry(.05, .35, 3, 8), at(0, 27.85, 1.5, 0, 0, Math.PI / 2), F); p(Sp(1.72, 22, 16), at(0, 29, -.28, 0, 0, 0, .94, 1.14, .98), H); p(new THREE.CapsuleGeometry(1.25, 2.4, 6, 14), at(0, 26.6, -.85, .1, 0, 0, 1, 1, .55), H); p(new THREE.TorusGeometry(2.5, .12, 6, 30), at(0, 29.3, -.7), rgb('#e9d08a'));
    { const q = (g, t, c) => G.add(g, at(x, y, z, 0, a, 0).multiply(t), c), st = rgb('#cbbfa6'), rl = rgb('#f1ebdb'); q(new THREE.BoxGeometry(10.6, 2.7, .3), at(0, 2.4, 6.02), st); q(new THREE.BoxGeometry(9.8, .3, .5), at(0, 1.75, 6.3), rl); for (let i = 0; i < 13; i++) { const u = -4.5 + i * .75, k = i === 6 ? 1.2 : 1; q(new THREE.CapsuleGeometry(.24 * k, .55, 3, 8), at(u, 2.35, 6.22, 0, 0, (i % 3 - 1) * .14), rl); q(Sp(.2 * k, 9, 7), at(u + (1 - i % 3) * .08, 2.98 + (k - 1), 6.26), rl); } for (let k = 0; k < 4; k++) for (const e of [-1, 1]) q(new THREE.BoxGeometry(.7, 3.9, .7), at(e * 6, 2.3, k * 4 - 6), rgb('#e9e0cb')); } // the Last Supper in relief on the front of the base
    for (const e of [-1, 1]) { p(folds(new THREE.CylinderGeometry(1.0, 1.75, 7.2, 20, 5).rotateZ(-e * Math.PI / 2), 3, .02, 0, 1), at(e * 5.2, 23.3, 0, 0, 0, e * .05, 1, 1, .8)); const sl = new THREE.CylinderGeometry(1.7, .55, 4.2, 14, 3); p(sl, at(e * 6.6, 21.6, -.1, 0, 0, e * .3, 1, 1, .45)); p(new THREE.CapsuleGeometry(.42, 1.1, 4, 10).rotateZ(Math.PI / 2), at(e * 9.2, 23.5, 0)); for (let f = 0; f < 4; f++) p(new THREE.CapsuleGeometry(.12, .7, 3, 6).rotateZ(Math.PI / 2), at(e * 10.2, 23.6, -.3 + f * .22)); }
    for (let q = 0; q < 5; q++) p(new THREE.TorusGeometry(3.3 - q * .2, .13, 5, 26, 2.4), at(0, 19 + q * .8, .1, .3, 0, q % 2 ? 3.6 : .3, 1, 1, .8), rgb('#e9e3d4')); add(g); const C = Math.cos(a) * 6, S = Math.sin(a) * 6; wall([[x - C - S, z + S - C], [x + C - S, z - S - C], [x + C + S, z - S + C], [x - C + S, z + S + C]], y + 5); top['chua-kito'] = [x, y + 37, z]; W.keep.push({ x, z, r: 62 }); const fx = Math.sin(a) * 8, fz = Math.cos(a) * 8; portal('christ', 'Cầu thang trong tượng', x + fx, z + fz, x, z); W.lookouts = { christ: { room: 'christ', n: 'Vai tượng Chúa Kitô', x: x + Math.cos(a) * 3.6, z: z - Math.sin(a) * 3.6, y: y + 4.2 + 25.1, r: 1.5, a: .25 } };
  }
  W.keep.push({ x: 277, z: 231, r: 32 }, { x: -683, z: -705, r: 48 });
  for (const k of W.keep) W.sites.push({ x: k.x, z: k.z, clear: k.r });
  // doors of the big buildings: the first free ground in front of the facade, seen from its middle
  const inside = () => { const T = RT.top, b = T['bach-dinh'], hd = T['hai-dang'], L = [['bachdinh', 'Bạch Dinh', b[0], b[2], -.8, 8], ['langong', 'Lăng Ông Nam Hải', 931.3, 477.1, .905, 2], ['nietban', 'Niết Bàn Tịnh Xá', 219, 1533, -.72, 6], ['haidang', 'hải đăng', hd[0], hd[2], .3, 4]]; for (const [go, n, x, z, a, r0] of L) { let r = r0; while (r < 34 && W.resolve({ x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }, .5)) r += .5; for (let q = r; q < 34; q += .5) if (W.resolve({ x: x + Math.sin(a) * q, z: z + Math.cos(a) * q }, .5)) r = q + .5; r += .9; portal(go, n, x + Math.sin(a) * r, z + Math.cos(a) * r, x, z); } W.lookouts.haidang = { room: 'haidang', n: 'Ban công hải đăng', x: hd[0], z: hd[2], y: hd[1] - 23 + 17.35, r: 2.3, r0: 1.4, a: -2.2 }; };
  const RT = buildReal(W, PLACES); buildCity(W, RT, site); buildSights(W, RT, { portal }); buildEats(W, RT, { portal }); buildShops(W, RT, { portal }); buildYards(W, RT); buildSeafront(W, RT, { portal }); buildThangTam(W, RT); inside(); W.real = RT; finishReal(W, RT); for (const m of L0) W.lod.own(m); Object.assign(top, RT.top);
  buildSpots(W); REG.open = false; for (const p of SCHOOL_PLACES) W.boards.push({ x: p.at[3], z: p.at[4], o: p });
  for (const p of PLACES) { if (p.spot) continue; const t = top[p.id] || [p.x, W.height(p.x, p.z) + 13, p.z]; W.label(p.n, t[0], t[1], t[2], 620); }
  const rg = new THREE.TorusGeometry(1.1, .07, 8, 36).rotateX(Math.PI / 2), rm = new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: .95 }), cg = new THREE.CylinderGeometry(1.1, 1.1, 2.2, 28, 1, true), cm = new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
  for (const p of W.portals) { const y = W.height(p.x, p.z), r = new THREE.Mesh(rg, rm), c = new THREE.Mesh(cg, cm); r.position.set(p.x, y + .3, p.z); c.position.set(p.x, y + 1.3, p.z); W.root.add(r, c); W.anim.push(t => { r.position.y = y + .35 + (Math.sin(t * 2) * .5 + .5) * 1.7; }); }
}
