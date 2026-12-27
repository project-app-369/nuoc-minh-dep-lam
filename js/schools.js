// The schools of the city. Outline, position, name and the plan of every building come from OpenStreetMap / Overture Maps (schools-at.js, made by tools/schools.py).
// The dress is ours: open corridors with parapets towards the yard, tiled or metal roofs, a wall, a gate with the name over it, a flagpole.
import * as THREE from 'three';
import { View, rgb } from './geo.js';
import { LAYER } from './detail.js';
import { SCHOOLS } from './schools-at.js';
import { gateWays, planSchool, drawYard, crest } from './truong.js';

const KIND = { mn: 'Trường mầm non', th: 'Trường tiểu học', c2: 'Trường trung học cơ sở', c3: 'Trường trung học phổ thông', dh: 'Trường đại học, cao đẳng, dạy nghề' };
const FACT = { // from the schools' own pages and the press; see game-schools in the project memory
  'tr-thpt-vung-tau': 'Khuôn viên gần 40.000 m², các dãy lớp học cao 4 tầng, có hội trường, sân bóng và hồ bơi. Trường mở từ năm 1954.',
  'tr-thpt-chuyen-le-quy-don': 'Trường chuyên của tỉnh cũ, khuôn viên khoảng 9 ha có hồ nước, đồi, sân bóng rổ và sân bóng đá.',
  'tr-thcs-nguyen-trai-rach-dua': 'Trường mới, đón học sinh từ tháng 12 năm 2024, có 36 phòng học. Dãy nhà chính trong game là ước đoán vì bản đồ mở chưa vẽ.',
  'tr-thcs-luong-the-vinh': 'Trường mới khánh thành năm 2023, quy mô 40 lớp trên 10.671 m².', 'tr-tieu-hoc-phuoc-an': 'Trường mới khánh thành năm 2023, quy mô 30 lớp trên 9.944 m².'
};
const LOOK = [['#f3d58c', '#3f7fa8'], ['#f7e6b8', '#3a8a70'], ['#f0cf8f', '#7a5136'], ['#f4efe0', '#3f7fa8'], ['#f6dfae', '#2f8a83'], ['#efe0c0', '#a0503a']], SOFT = [['#f7d774', '#d9584a'], ['#f4b9a6', '#3f7fa8'], ['#bfe0d4', '#d98a2f'], ['#f9e3a0', '#3a8a70'], ['#bcdcec', '#d9584a']];
const ROOF = ['#b4553a', '#b4532f', '#4f7fb0', '#5b8a72', '#6e6a66'], C = { pale: '#f4efe3', floor: '#c9b7a0', dark: '#5f6f73', glass: '#6f97a3', iron: '#4d6a72', red: '#c8231d', gold: '#ffd83a', stone: '#d8cdb8', steel: '#c9ced0' };
const pairs = P => { const o = []; for (let i = 0; i < P.length - 1; i += 2) o.push([P[i] / 10, P[i + 1] / 10]); return o; };
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const hash = s => { let h = 7; for (const c of s) h = h * 31 + c.codePointAt(0) | 0; return h >>> 0; };

// Gates moved to where one can walk in from the street (houses of the map stand before the first guess); a 1 at the end: narrow gate in a gap between houses
const GATE = { 'tr-thcs-tran-phu': [6987, -18938, -64, 6936, -18868, 86], 'tr-thcs-nguyen-van-linh': [15154, -18779, 240, 15194, -18823, 60], 'tr-thcs-thang-nhat': [31336, -52618, 257, 31340, -52625, 24], 'tr-tieu-hoc-doan-ket': [2656, -7161, -260, 2625, -7214, 61, 1], 'tr-mau-giao-thanh-tam': [4053, -1652, -120, 4045, -1649, 24, 1] };
const L = SCHOOLS.map(([id, n, k, ad, st, m2, c, g, f, ring, t, b, own]) => {
  const P = pairs(ring), X = P.map(p => p[0]), Z = P.map(p => p[1]), h = hash(id), W = k === 'mn' ? SOFT : LOOK, [wall, trim] = W[h % W.length];
  return { id, n, k, ad, st, m2, own, P, bb: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)], x: c[0] / 10, z: c[1] / 10, g: (g = g && GATE[id] || g) && { x: g[0] / 10, z: g[1] / 10, a: g[2] / 100, sx: g[3] / 10, sz: g[4] / 10, d: g[5] / 10, p: g[6] ? 1.75 : 3.7 }, f: f && { x: f[0] / 10, z: f[1] / 10, r: f[2] / 10 }, t: pairs(t), b, wall, trim, roof: h % 5 < 3 ? 0 : 1 + (h >> 4) % 3 };
});
// is this point on the grounds of a school? Everything the plain city would put there is left out
export const inSchool = (x, z) => L.some(s => x > s.bb[0] && x < s.bb[2] && z > s.bb[1] && z < s.bb[3] && inside(s.P, x, z));
const big = n => String(Math.round(n / 100) * 100).replace(/\B(?=(\d{3})+$)/g, '.'), road = s => /^(Hẻm|Đường|Ngõ)/.test(s) ? s.replace(/^Đường/, 'đường').replace(/^Hẻm/, 'hẻm') : 'đường ' + s;
export const SCHOOL_PLACES = L.map(s => {
  const g = s.g, fx = Math.sin(g.a), fz = Math.cos(g.a), number = /\d/.test(s.ad.split(' ')[0]) && !/^\d+ Tháng/.test(s.ad);
  return { id: s.id, c: 'truong', n: s.n, x: s.x, z: s.z, r: Math.max(45, Math.hypot(s.x - g.x, s.z - g.z) + g.d + 12), spot: true, school: true, t: `${KIND[s.k]}${number ? ` ở ${s.ad}` : s.st ? `, cổng nhìn ra ${road(s.st)}` : ''}. ${FACT[s.id] || (s.own ? 'Vị trí và hình dáng tòa nhà lấy từ bản đồ mở.' : `Khuôn viên khoảng ${big(s.m2)} m², mặt bằng lấy từ bản đồ mở.`)}`, at: [g.x, g.z, g.a, g.x, g.z, g.a, g.x + fx * g.d, g.z + fz * g.d, g.x, g.z] };
});

const GAP = [2194.3, -1529.1]; // a hiding place of the egg hunt lies here (hunt-at.js, number 62): no wall in the way
let BY = null; // what stands in each chunk: b buildings, w pieces of wall, g gates, f flagpoles, t trees
function sort(W) {
  BY = new Map(); const at = (x, z) => { const k = W.ck(x, z); return BY.get(k) || BY.set(k, { b: [], w: [], g: [], f: [], t: [], d: [] }).get(k); };
  for (const s of L) {
    s.Q = s.b.map(b => { const Q = pairs(b.slice(4)), x = Q.reduce((v, p) => v + p[0], 0) / Q.length, z = Q.reduce((v, p) => v + p[1], 0) / Q.length, o = [b[0], '', b[2] || s.roof, 2, ...b.slice(4)]; o.sc = { s, Q, f: b[0], hall: b[1], gal: b[3], main: b === s.b[0] }; at(x, z).b.push(o); return Q; });
    if (s.g) { at(s.g.x, s.g.z).g.push(s); W.sites.push({ x: s.g.x, z: s.g.z, clear: 5 }); for (const d of [.5, 1]) W.sites.push({ x: s.g.x + Math.sin(s.g.a) * s.g.d * d, z: s.g.z + Math.cos(s.g.a) * s.g.d * d, clear: 3.6 }); } if (s.own) continue; if (s.f && s.f.r > 2) { at(s.f.x, s.f.z).f.push(s); W.sites.push({ x: s.f.x, z: s.f.z, clear: 3 }); }
    for (const p of s.t) at(...p).t.push(p);
    s.P.forEach((p, i) => { const q = s.P[(i + 1) % s.P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 3)), on = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let j = 0; j < n; j++) { const a = on(j / n), b = on((j + 1) / n), m = on((j + .5) / n); if (s.g && Math.hypot(m[0] - s.g.x, m[1] - s.g.z) < s.g.p + .7) continue; if (s.Q.some(Q => inside(Q, m[0], m[1]))) continue; if (Math.hypot(m[0] - GAP[0], m[1] - GAP[1]) < 14) continue; at(...m).w.push([a, b, s, (q[1] - p[1]) / l, (p[0] - q[0]) / l]); } });
  }
  signs(W); PUT = at; gateWays(L);
}
let PUT = null; const HALF = 115;
export const schoolsOf = (W, k) => { if (!BY) sort(W); return BY.get(k); };
// Grounds are furnished when the first piece of them is built, because the roads around must be known by then
export function schoolPlans(W, ch) { if (!BY) sort(W); for (const s of L) if (!s.done && s.bb[2] > ch.x - HALF && s.bb[0] < ch.x + HALF && s.bb[3] > ch.z - HALF && s.bb[1] < ch.z + HALF) { s.done = 1; planSchool(W, s, PUT, inside, ch.region); } }

// ---------- one building ----------
export function schoolHouse(W, ch, b, full) {
  const { s, Q, f, hall, gal, main } = b.sc, N = Q.length; let hi = -1e9, lo = 1e9, cx = 0, cz = 0; for (const p of Q) { const h = W.height(p[0], p[1]); hi = Math.max(hi, h); lo = Math.min(lo, h); cx += p[0] / N; cz += p[1] / N; }
  const flat = hi - lo < .45, y0 = hi + .1, fh = 3.6, top = y0 + (hall ? 7.2 : f * fh), S = full ? ch.far : ch.lod, V = k => new View(S, LAYER[k]), G = V('plain'), T = full && new View(ch.near, 0), col = rgb(s.wall), trim = rgb(s.trim), pale = rgb(C.pale), U = (p, y) => [p[0], y, p[1]];
  const E = Q.map((p, i) => { const q = Q[(i + 1) % N], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || .01; return { p, q, l, dx: (q[0] - p[0]) / l, dz: (q[1] - p[1]) / l, ox: (q[1] - p[1]) / l, oz: (p[0] - q[0]) / l, g: gal >> i & 1 }; });
  for (let i = 0; i < N; i++) {
    const e = E[i], { p, q, l } = e, pt = (t, o, y) => [p[0] + e.dx * t + e.ox * o, y, p[1] + e.dz * t + e.oz * o], face = (G, a, b, o, y, y2, c, m = 1, n = 1) => G.quad(pt(b, o, y), pt(a, o, y), pt(a, o, y2), pt(b, o, y2), c, m, n);
    if (y0 - lo > .15) face(G, 0, l, 0, lo - .4, y0, rgb('#a89c8a'));
    if (!e.g || hall) {
      if (full) W.addWall(p[0], p[1], q[0], q[1], top); if (l < 1.8) { face(G, 0, l, 0, y0, top, col); continue; }
      const m = Math.max(1, Math.round(l / 3.4)); if (hall) { face(V('side'), 0, l, 0, y0, top - 1.6, col, Math.max(1, m >> 1), 1); face(V('glass'), 0, l, 0, top - 1.6, top, col, m, 1); } else face(V(f === 1 && s.b.length > 1 ? 'door' : 'window'), 0, l, 0, y0, top, col, m, f);
      if (T && l > 3) for (let k = 1; k <= (hall ? 1 : f); k++) { const y = hall ? top - 1.7 : y0 + k * fh, a = pt(l / 2, .12, 0); T.box(a[0], y - .22, a[2], l + .1, .2, .34, Math.atan2(e.ox, e.oz), k === f ? trim : pale); }
      if (T && !hall && s.m2 > 5000 && l > 6 && top - y0 > 5) { const u = l / m, an = Math.atan2(e.ox, e.oz), sh = trim.map(v => v * .8 + .16); for (let j = 0; j <= m; j++) { const a = pt(Math.max(.15, Math.min(l - .15, j * u)), .16, 0); T.box(a[0], y0, a[2], .22, top - y0 - .1, .34, an, pale); } for (let k = 0; k < f; k++) for (let j = 0; j < m; j++) { const a = pt((j + .5) * u, .34, 0); T.box(a[0], y0 + k * fh + 2.82, a[2], u * .74, .08, .62, an, sh); if (k && (j * 7 + k * 5 + i * 3) % 6 === 0) { const c = pt((j + .5) * u, .3, 0); T.box(c[0], y0 + k * fh + .1, c[2], .85, .6, .4, an, rgb('#e9e9e4')); T.box(c[0], y0 + k * fh + .16, c[2], .48, .48, .44, an, rgb('#7d868a')); } } }
      continue;
    }
    if (!full) { for (let k = 0; k < f; k++) { const y = y0 + k * fh; face(G, 0, l, 0, y, y + 1, k ? col : col.map(v => v * .72)); face(V('window'), 0, l, 0, y + 1, y + fh - .4, col.map(v => v * .62), Math.max(1, Math.round(l / 3.4)), 1); face(G, 0, l, 0, y + fh - .4, y + fh, pale); } continue; }
    // a corridor open to the yard
    const D = Math.min(2.2, l * .3), A = E[(i + N - 1) % N], B = E[(i + 1) % N], bend = (a, b) => Math.max(-3, Math.min(3, D * Math.tan(Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz) / 2))), t0 = A.g ? bend(A, e) : 0, t1 = l - (B.g ? bend(e, B) : 0), len = t1 - t0, walk = flat, rooms = Math.max(1, Math.round(len / 7.6)), u = len / rooms, in2 = pale.map((v, j) => v * .55 + col[j] * .42), F = V('plain');
    for (let k = 0; k < f; k++) {
      const y = y0 + k * fh, y2 = y + fh; face(F, t0, t1, -D, y, y2, in2);
      for (let r = 0; r < rooms; r++) { const a = t0 + r * u, P = (x, w, h0, h1, c, o) => face(T, a + x * u - w / 2, a + x * u + w / 2, -D + o, y + h0, y + h1, c); P(.14, 1.2, 0, 2.5, trim, .07); for (const x of [.42, .76]) { const w = Math.min(2.2, u * .29); P(x, w + .2, .92, 2.5, trim, .06); for (const v of [-1, 0, 1]) P(x + v * w / 3 / u, w / 3 - .08, 1.02, 2.4, rgb(C.glass), .11); } }
      F.quad(pt(0, 0, y2 - .3), pt(l, 0, y2 - .3), pt(t1, -D, y2 - .3), pt(t0, -D, y2 - .3), rgb('#c3cddd')); F.quad(pt(l, 0, y + .02), pt(0, 0, y + .02), pt(t0, -D, y + .02), pt(t1, -D, y + .02), rgb(C.floor)); // ceiling and floor
      const h = k + 1 < f ? 1.02 : .06; face(F, 0, l, 0, y2 - .42, y2 + h, col); if (k + 1 < f) { F.quad(pt(0, -.14, y2), pt(l, -.14, y2), pt(l, -.14, y2 + h), pt(0, -.14, y2 + h), col); F.quad(pt(l, 0, y2 + h), pt(0, 0, y2 + h), pt(0, -.14, y2 + h), pt(l, -.14, y2 + h), pale); face(T, 0, l, .05, y2 + h - .16, y2 + h + .02, trim); } face(T, 0, l, .06, y2 - .44, y2 - .2, pale);
    }
    const n = Math.max(1, Math.round(l / 3.9)), an = Math.atan2(e.ox, e.oz); for (let j = 0; j <= n; j++) { const a = pt(Math.max(.2, Math.min(l - .2, l * j / n)), -.2, 0); F.box(a[0], y0 - .1, a[2], .34, top - y0, .34, an, pale); if (walk) W.addPost(a[0], a[2], .24); }
    if (!A.g) { F.quad(pt(0, 0, y0), pt(0, -D, y0), pt(0, -D, top), pt(0, 0, top), in2); } if (!B.g) F.quad(pt(l, -D, y0), pt(l, 0, y0), pt(l, 0, top), pt(l, -D, top), in2);
    if (walk) { const w = (a, b) => W.addWall(a[0], a[2], b[0], b[2], top); w(pt(t0, -D, 0), pt(t1, -D, 0)); if (!A.g) w(pt(0, 0, 0), pt(0, -D, 0)); if (!B.g) w(pt(l, 0, 0), pt(l, -D, 0)); } else W.addWall(p[0], p[1], q[0], q[1], top);
  }
  { const t = yardSide(W, s); if (t && t.Q === Q) crest({ ...t, top: top - .1, h: f * fh }, full ? new View(ch.near, 0) : G, G, s); }
  roof(W, G, V, Q, E, top, b[2], hall, col, cx, cz); if (full && main && s.own) ch.names.unshift([s.n, s.x, top + 4, s.z]);
}
// the long corridor that looks at the gate (or simply the longest one): motto, clock and name go there
function yardSide(W, s) {
  if (s.top !== undefined) return s.top; let b = null; if (['th', 'c2', 'c3', 'dh'].includes(s.k) && !s.own && s.m2 > 3000) s.b.forEach((o, n) => { if (o[1] || o[0] < 2) return; const Q = s.Q[n]; Q.forEach((p, i) => { if (!(o[3] >> i & 1)) return; const q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 14) return; const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, ox = (q[1] - p[1]) / l, oz = (p[0] - q[0]) / l, d = Math.hypot(s.g.x - x, s.g.z - z) || 1, v = l * (.35 + Math.max(0, (ox * (s.g.x - x) + oz * (s.g.z - z)) / d)); if (!b || v > b.v) b = { v, l, x, z, ox, oz, Q, f: o[0] }; }); }); return s.top = s.g ? b : null;
}
function roof(W, G, V, Q, E, top, code, hall, col, cx, cz) {
  const N = Q.length, area = Math.abs(Q.reduce((a, p, i) => a + p[0] * Q[(i + 1) % N][1] - Q[(i + 1) % N][0] * p[1], 0)) / 2, c = rgb(ROOF[code] || ROOF[0]), TX = V(code < 2 && !hall ? 'tile' : 'sheet');
  if (N === 4) { const [e, g] = [E[0].l, E[1].l]; if (area > .85 * e * g) { const L = e > g ? E[0] : E[1], mn = Math.min(e, g), mx = Math.max(e, g), h = Math.min(hall ? 2.6 : 3.2, .4 + mn * (hall ? .1 : .24)); TX.roof(cx, top, cz, mn, h, mx, Math.atan2(L.dx, L.dz), c, hall ? 0 : 1, .7, 3); return; } }
  const off = r => Q.map((p, i) => { const a = E[(i + N - 1) % N], b = E[i], x = a.ox + b.ox, z = a.oz + b.oz, q = Math.max(.5, (x * x + z * z) / 2); return [p[0] + x / q * r, p[1] + z / q * r]; }), U = (p, y) => [p[0], y, p[1]];
  for (const r of [3.4, 2.4, 1.5, .9]) { const I = off(-r), room = P => P.reduce((a, p, i) => a + p[0] * P[(i + 1) % N][1] - P[(i + 1) % N][0] * p[1], 0) / 2, tris = THREE.ShapeUtils.triangulateShape(I.map(p => new THREE.Vector2(p[0], p[1])), []).reduce((s, [i, j, k]) => s + Math.abs((I[j][0] - I[i][0]) * (I[k][1] - I[i][1]) - (I[j][1] - I[i][1]) * (I[k][0] - I[i][0])) / 2, 0); if (Math.abs(tris - room(I)) > .01 * area) continue; if (!I.every((p, i) => { const q = I[(i + 1) % N], e = E[i]; return inside(Q, p[0], p[1]) && E.every(o => { const t = Math.max(0, Math.min(o.l, (p[0] - o.p[0]) * o.dx + (p[1] - o.p[1]) * o.dz)); return Math.hypot(p[0] - o.p[0] - o.dx * t, p[1] - o.p[1] - o.dz * t) > r * .85; }) && ((q[0] - p[0]) * e.dx + (q[1] - p[1]) * e.dz > .02 || e.l < .5); })) continue; const O = off(.65), h = r * .46; for (let i = 0; i < N; i++) { const j = (i + 1) % N, l = E[i].l; if (l < .2) continue; TX.quad(U(O[j], top - .12), U(O[i], top - .12), U(I[i], top + h), U(I[j], top + h), c, Math.max(1, l / 3), r / 3); G.quad(U(O[i], top - .12), U(O[j], top - .12), U(Q[j], top - .02), U(Q[i], top - .02), rgb(C.pale)); } W.cap(G, I, top + h, c.map(v => v * .8)); return; }
  for (const { p, q } of E) { G.quad(U(q, top), U(p, top), U(p, top + .8), U(q, top + .8), col); G.quad(U(p, top), U(q, top), U(q, top + .8), U(p, top + .8), col); } W.cap(G, Q, top, rgb('#b9ae9c'));
}

// ---------- wall, gate, flag ----------
export function schoolYard(W, ch) {
  const S = schoolsOf(W, ch.k); if (!S) return; const N = new View(ch.near, 0), T = new View(ch.thin, 0), F = new View(ch.far, 0), H = (x, z) => W.height(x, z);
  for (const [a, b, s, ox, oz] of S.w) {
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if ([a, b, [mx, mz]].some(p => W.lane(p[0], p[1], .35))) continue; const ya = H(...a), yb = H(...b); if (Math.min(ya, yb) < .3) continue; const r = W.nearestRoad(mx, mz), open = r && r.d < 15 && (r.x - mx) * ox + (r.z - mz) * oz > r.d * .6, h = open ? .75 : 1.9, c = rgb(s.wall).map(v => v * .97), k = .09, A = (o, y) => [a[0] + ox * o, ya + y, a[1] + oz * o], B = (o, y) => [b[0] + ox * o, yb + y, b[1] + oz * o], cap = rgb(C.pale);
    N.quad(B(k, -.4), A(k, -.4), A(k, h), B(k, h), c); N.quad(A(-k, -.4), B(-k, -.4), B(-k, h), A(-k, h), c); N.quad(B(k, h), A(k, h), A(-k, h), B(-k, h), cap); N.box(a[0], ya - .3, a[1], .3, 2.35, .3, Math.atan2(ox, oz), cap);
    if (open) { const i = rgb(s.trim), n = 7, two = (p, q, u, v) => { T.quad(p, q, u, v, i); T.quad(q, p, v, u, i); }; for (const y of [.95, 1.78]) two(B(0, y), A(0, y), A(0, y + .05), B(0, y + .05)); for (let j = 1; j < n; j++) { const at = (t, y) => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + y, a[1] + (b[1] - a[1]) * t], w = .014; two(at(j / n + w, .75), at(j / n - w, .75), at(j / n - w, 1.95), at(j / n + w, 1.95)); } }
    W.addWall(a[0], a[1], b[0], b[1], Math.max(ya, yb) + 1.9);
  }
  for (const s of S.g) {
    const g = s.g, c = Math.cos(g.a), q = Math.sin(g.a), y = W.top(g.x, g.z), P = (u, v) => [g.x + c * u + q * v, g.z - q * u + c * v], box = (G, u, h0, v, w, h, d, k) => { const [x, z] = P(u, v); G.box(x, y + h0, z, w, h, d, g.a, rgb(k), true); }; g.y = y;
    if (s.own) { for (const e of [-1, 1]) { box(N, e * 1.5, -.4, 0, .14, 3, .14, C.dark); W.addPost(...P(e * 1.5, 0), .15); } box(N, 0, 1.6, 0, 3, .9, .1, s.trim); g.w = 2.9; g.h = 1.62; g.t = .86; g.o = .07; continue; }
    for (const e of [-1, 1]) { box(F, e * g.p, -.5, 0, .75, 4.1, .75, s.wall); box(F, e * g.p, 3.52, 0, .9, .18, .9, C.pale); box(N, e * g.p, .2, 0, .85, .5, .85, s.trim); const [x, z] = P(e * g.p, 0); W.addPost(x, z, .5); for (let j = 0; j < 7; j++) { const [X, Z] = P(e * (g.p - .45), -.5 - j * .42); T.box(X, y + .12, Z, .05, 1.8, .05, g.a, rgb(s.trim)); } box(N, e * (g.p - .45), .15, -1.8, .07, .09, 2.9, s.trim); box(N, e * (g.p - .45), 1.85, -1.8, .07, .09, 2.9, s.trim); }
    box(F, 0, 3.7, 0, g.p * 2 + .7, 1.25, .96, s.trim); box(N, 0, 4.95, 0, g.p * 2 + 1.6, .08, 1.7, C.pale); const [x, z] = P(0, 0); new View(ch.far, LAYER.tile).roof(x, y + 5.02, z, 1.6, .6, g.p * 2 + 1.5, g.a + Math.PI / 2, rgb(ROOF[0]), 0, .1, 3); g.w = g.p * 2 + .3; g.h = 3.78; g.t = 1.1; g.o = .5;
  }
  for (const o of S.d) drawYard(W, o, N, T, F);
  for (const s of S.f) { const { x, z } = s.f, y = H(x, z), a = s.g ? s.g.a : 0; for (let i = 0; i < 3; i++) N.box(x, y - .2, z, 2.4 - i * .6, .4 + i * .18, 2.4 - i * .6, a, rgb(i % 2 ? C.pale : C.stone)); W.addPost(x, z, 1.2); N.box(x, y, z, .11, 9.4, .11, a, rgb(C.steel)); N.box(x, y + 9.4, z, .2, .2, .2, a, rgb(C.gold)); s.f.y = y; }
}
// yard and drive, painted into the picture of the ground; the real picture from above still shows through
export function schoolGround(g, X, Z, s, S) {
  for (const o of L) { if (o.bb[2] < X || o.bb[0] > X + S || o.bb[3] < Z || o.bb[1] > Z + S) continue; g.save(); g.beginPath(); o.P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - X) * s, (z - Z) * s)); g.closePath(); g.globalAlpha = o.m2 > 25000 ? .16 : o.m2 > 12000 ? .4 : .6; g.fillStyle = '#cdbfa9'; g.fill(); g.restore(); if (o.g && Math.hypot(o.g.sx - o.g.x, o.g.sz - o.g.z) < 26) { g.strokeStyle = '#c3b7a6'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo((o.g.x - Math.sin(o.g.a) * 5 - X) * s, (o.g.z - Math.cos(o.g.a) * 5 - Z) * s); g.lineTo((o.g.x - X) * s, (o.g.z - Z) * s); g.lineTo((o.g.sx - X) * s, (o.g.sz - Z) * s); g.stroke(); } }
}

// ---------- names over the gates, the motto and the flag: made when somebody comes near, thrown away when they leave ----------
function signs(W) {
  let next = 0; const flags = []; W.anim.push(t => {
    for (const f of flags) f.rotation.y = f.userData.a + Math.sin(t * 1.3 + f.userData.a) * .16; const c = W.eye; if (!c || t < next && t > next - 2) return; next = t + .35;
    for (const s of L) { if (!s.g) continue; const d = Math.min(Math.hypot(s.g.x - c.x, s.g.z - c.z), Math.hypot(s.x - c.x, s.z - c.z)); if (!s.sign && d < 170 && s.g.y !== undefined) { s.sign = board(W, s, flags); W.root.add(s.sign); } else if (s.sign && d > 230) { s.sign.removeFromParent(); for (const m of s.sign.children) { const i = flags.indexOf(m); if (i >= 0) flags.splice(i, 1); m.geometry.dispose(); } s.sign.userData.m.map.dispose(); s.sign.userData.m.dispose(); s.sign = null; } }
  });
}
function board(W, s, flags) {
  const k = W.low ? .5 : 1, cv = document.createElement('canvas'); cv.width = 1024 * k; cv.height = 256 * k; const g = cv.getContext('2d'); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s.trim; g.fillRect(0, 0, 1024, 146); g.strokeStyle = 'rgba(255,246,223,.8)'; g.lineWidth = 4; g.strokeRect(9, 9, 1006, 128);
  const fit = (t, y, z, w, c) => { g.fillStyle = c; do g.font = `700 ${z}px "Be Vietnam Pro",system-ui,sans-serif`; while (g.measureText(t).width > w && --z > 16); g.fillText(t, 512, y); }; const two = s.ad && /^\d/.test(s.ad) && !/^\d+ Tháng/.test(s.ad); fit(s.n.toUpperCase(), two ? 60 : 75, 70, 950, '#fff6df'); if (two) fit(s.ad, 112, 32, 900, '#fff0c0'); g.fillStyle = '#c8231d'; g.fillRect(0, 150, 1024, 106); fit('TIÊN HỌC LỄ, HẬU HỌC VĂN', 204, 62, 960, '#ffe14a');
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const m = new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .12 }), G = new THREE.Group(); G.userData.m = m;
  const face = (x, y, z, a, w, h, v0, v1) => { const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, u.getY(i) ? v1 : v0); const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.rotation.y = a; o.receiveShadow = true; G.add(o); };
  { const e = s.g; for (const b of [0, 1]) { const a = e.a + b * Math.PI; face(e.x + Math.sin(a) * e.o, e.y + e.h + e.t / 2, e.z + Math.cos(a) * e.o, a, e.w, e.t, 1 - 146 / 256, 1); } }
  if (['th', 'c2', 'c3'].includes(s.k) && !s.own) { let b = null; s.b.forEach((o, n) => { if (o[1] || o[0] < 2) return; const Q = s.Q[n]; Q.forEach((p, i) => { if (!(o[3] >> i & 1)) return; const q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 12 && (!b || l > b.l)) b = { l, x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, ox: (q[1] - p[1]) / l, oz: (p[0] - q[0]) / l, y: Math.max(...Q.map(v => W.height(v[0], v[1]))) + .1 + 3.6 }; }); }); if (b) face(b.x + b.ox * .12, b.y + .33, b.z + b.oz * .12, Math.atan2(b.ox, b.oz), 9.4, .98, 0, 1 - 151 / 256); }
  { const t = yardSide(W, s); if (t) { const y = Math.max(...t.Q.map(v => W.height(v[0], v[1]))) + .1 + t.f * 3.6; face(t.x + t.ox * .78, y + .55, t.z + t.oz * .78, Math.atan2(t.ox, t.oz), 7.6, 1.09, 1 - 146 / 256, 1); } }
  if (s.f?.y !== undefined) { const q = new THREE.PlaneGeometry(2.1, 1.4, 8, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) + 1.1); p.setZ(i, Math.sin(p.getX(i) * 3.2) * .07 * p.getX(i)); } q.computeVertexNormals(); const f = new THREE.Mesh(q, flagMat()); f.position.set(s.f.x, s.f.y + 8.6, s.f.z); f.userData.a = .7; f.castShadow = true; G.add(f); flags.push(f); }
  return G;
}
let FM = null; function flagMat() { if (FM) return FM; const c = document.createElement('canvas'); c.width = 192; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d8231c'; g.fillRect(0, 0, 192, 128); g.fillStyle = '#ffe11a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14.6 : 38, a = i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](96 + Math.sin(a) * r, 64 - Math.cos(a) * r); } g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return FM = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); }
