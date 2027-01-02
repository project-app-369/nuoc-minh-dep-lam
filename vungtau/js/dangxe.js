// Tools for drawing vehicles from their outline: a side view is drawn first, then filled out to its width, and lamps, glass and grilles are laid on the curved skin.
import * as THREE from 'three';
import { fender, tube } from './vehicles.js';

const V2 = THREE.Vector2, V3 = THREE.Vector3, area = P => THREE.ShapeUtils.area(P.map(p => new V2(...p)));
// far: while set, everything is built coarsely: the light copy that stands in from some way off
export const LITE = { far: false };
const few = (n, k) => LITE.far ? Math.min(n, k) : n;
export const Cy = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, few(s, 6)), Sp = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, few(w, 6), few(h, 4)), pipeline = (pts, r, n, m) => tube(pts, LITE.far ? r * 1.15 : r, LITE.far ? Math.ceil(n / 2) : n, few(m, 3));
// a closed line through the points, rounded; n points for each one given (1: straight edges)
export const round = (P, n = 2) => { if (n < 2 || LITE.far) return P.map(p => [...p]); const c = new THREE.CatmullRomCurve3(P.map(p => new V3(p[0], p[1], 0)), true, 'centripetal'), o = []; for (let i = 0; i < P.length * n; i++) { const p = c.getPoint(i / (P.length * n)); o.push([p.x, p.y]); } return o; };
const ccw = P => area(P) < 0 ? [...P].reverse() : P;
const geo = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
// The filled outline cut into small triangles, so that it can follow a curved skin: [points, triangles]
function net(P, lv) { lv = few(lv, 1);
  const T = THREE.ShapeUtils.triangulateShape(P.map(p => new V2(...p)), []).map(t => [...t]), Q = P.map(p => [...p]); let L = T;
  for (let k = 0; k < lv; k++) { const M = new Map(), mid = (a, b) => { const q = a < b ? a * 9999 + b : b * 9999 + a; if (!M.has(q)) { M.set(q, Q.length); Q.push([(Q[a][0] + Q[b][0]) / 2, (Q[a][1] + Q[b][1]) / 2]); } return M.get(q); }; L = L.flatMap(([a, b, c]) => { const d = mid(a, b), e = mid(b, c), f = mid(c, a); return [[a, d, f], [d, b, e], [f, e, c], [d, e, f]]; }); }
  return [Q, L];
}
// A body part from its side view: points [z, y]; w: half width, a number or (z, y) => half width; e: how narrow its rim is; d: how deep the rounding goes; x: middle, for parts that come in pairs
export function pillow(G, pts, w, k, col, { e = .55, d = .03, x = 0, n = 2, s = 1 } = {}) {
  const O = ccw(round(pts, n)), m = O.length, W = typeof w === 'function' ? w : () => w, N = O.map((p, i) => { const a = O[(i + m - 1) % m], b = O[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), R = [[0, e], [d * .4, .5 + e * .42], [d, 1]].map(([q, f]) => O.map((p, i) => [p[0] + N[i][0] * q, p[1] + N[i][1] * q, f])), P = [], I = [];
  for (const g of [1, -1]) for (const r of R) for (const [z, y, f] of r) P.push(s * x + g * W(z, y) * f, y, z); const at = (g, r, i) => (g * 3 + r) * m + (i % m);
  for (let i = 0; i < m; i++) { I.push(at(1, 0, i), at(0, 0, i), at(0, 0, i + 1), at(1, 0, i), at(0, 0, i + 1), at(1, 0, i + 1)); for (const r of [0, 1]) { I.push(at(1, r, i), at(1, r, i + 1), at(1, r + 1, i + 1), at(1, r, i), at(1, r + 1, i + 1), at(1, r + 1, i)); I.push(at(0, r, i), at(0, r + 1, i + 1), at(0, r, i + 1), at(0, r, i), at(0, r + 1, i), at(0, r + 1, i + 1)); } }
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(R[2].map(p => new V2(p[0], p[1])), [])) I.push(at(1, 2, a), at(1, 2, b), at(1, 2, c), at(0, 2, a), at(0, 2, c), at(0, 2, b)); G.put(k, col, geo(P, I), null); return W;
}
// The same on both sides: a thin curved sheet standing at x = f(z, y), th thick
export function wing(G, pts, f, k, col, th = .018, n = 2, lv = 1) {
  const O = ccw(round(pts, n)), m = O.length, [Q, T] = net(O, lv), F = typeof f === 'function' ? f : () => f; for (const s of [1, -1]) { const P = [], I = [], q = Q.length; for (const o of [0, th]) for (const [z, y] of Q) P.push(s * (F(z, y) - o), y, z); for (const [a, b, c] of T) s < 0 ? I.push(a, b, c, q + a, q + c, q + b) : I.push(a, c, b, q + a, q + b, q + c); G.put(k, col, geo(P, I), null); const E = [], J = []; for (const [z, y] of O) E.push(s * F(z, y), y, z, s * (F(z, y) - th), y, z); for (let i = 0; i < m; i++) { const a = i * 2, b = (i + 1) % m * 2; s < 0 ? J.push(a, a + 1, b + 1, a, b + 1, b) : J.push(a, b + 1, a + 1, a, b, b + 1); } G.put(k, col, geo(E, J), null); }
}
const lift = (g, o) => { if (LITE.far) o = o * 1.6 + .02; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * o, p.getY(i) + n.getY(i) * o, p.getZ(i) + n.getZ(i) * o); return g; };
// laid on both flanks: points [z, y] on x = f(z, y)
export function flank(G, pts, f, k, col, o = .006, lv = 1, n = 1) { const [Q, T] = net(ccw(round(pts, n)), lv), F = typeof f === 'function' ? f : () => f; for (const s of [1, -1]) G.put(k, col, lift(geo(Q.flatMap(([z, y]) => [s * F(z, y), y, z]), T.flatMap(([a, b, c]) => s < 0 ? [a, b, c] : [a, c, b])), o), null); }
// laid on the front (d = 1) or the back (d = -1): points [x, y] on z = f(x, y); pair: once on each side
export function nose(G, pts, f, k, col, { o = .008, lv = 1, n = 1, d = 1, pair = true } = {}) { const [Q, T] = net(ccw(round(pts, n)), lv); for (const s of pair ? [1, -1] : [1]) G.put(k, col, lift(geo(Q.flatMap(([x, y]) => { const z = f(Math.abs(x), y); return [s * (f.x ? Math.min(x, f.x(z, y)) : x), y, z]; }), T.flatMap(([a, b, c]) => s * d > 0 ? [a, b, c] : [a, c, b])), o), null); }
// laid on top: points [x, z] on y = f(x, z)
export function lid(G, pts, f, k, col, { o = .008, lv = 2 } = {}) { const [Q, T] = net(ccw(pts), lv); G.put(k, col, lift(geo(Q.flatMap(([x, z]) => [x, f(Math.abs(x), z), z]), T.flatMap(([a, b, c]) => [a, c, b])), o), null); }
// A mudguard that is solid seen from either side: the plain one has both faces in one sheet, and then its outline paints over the outside. inn: the inner face
export function arch(r, w, a, b, n = 9, inn = false) { const g = fender(r, w, a, b, few(n, 5)), I = g.index.array, N = g.attributes.normal, K = []; for (let i = 0; i < I.length; i += 12) for (let j = inn ? 6 : 0; j < (inn ? 12 : 6); j++) K.push(I[i + j]); g.setIndex(null); g.setIndex(K); if (inn) for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; return g; }
