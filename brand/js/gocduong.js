// Street corners: where two streets meet, the kerb runs round in an arc instead of ending in a point.
// Each corner is worked out once from the two streets beside it; the pavements stop short of it and one curved piece joins them.
import { pale } from './thangtam.js';

const FOOT = new Set(['footway', 'path', 'steps', 'pedestrian']), MAIN = new Set(['trunk', 'primary', 'secondary', 'tertiary']), N = 8;
const has = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const cum = r => { if (r.cum) return r.cum; const C = [0], P = r.fine; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return r.cum = C; };
// The point s metres along an arm from its junction and q metres to the side (q in the measure of the street, not of the arm).
function out(a, s, q) {
  const P = a.r.fine, C = cum(a.r), S = Math.min(C.at(-1), Math.max(0, C[a.i] + a.d * s)); let i = a.i + (a.d < 0 ? -1 : 0); while (i > 0 && C[i] > S) i--; while (i < P.length - 2 && C[i + 1] < S) i++;
  const t = (S - C[i]) / (C[i + 1] - C[i] || 1), e = a.r.nor[i], f = a.r.nor[i + 1], n = [e[0] + (f[0] - e[0]) * t, e[1] + (f[1] - e[1]) * t]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t + n[0] * q, P[i][1] + (P[i + 1][1] - P[i][1]) * t + n[1] * q];
}
// Where the two side lines cross, measured along each arm.
const meet = (X, a, ha, b, hb) => { const px = a.nx * ha + b.nx * hb, pz = a.nz * ha + b.nz * hb, D = a.ux * b.uz - a.uz * b.ux; return [(-px * b.uz + pz * b.ux) / D, (a.ux * pz - a.uz * px) / D]; };

function corner(W, X, a, b) {
  const th = (b.f - a.f + Math.PI * 4) % (Math.PI * 2), sa = a.r.sw || 0, sb = b.r.sw || 0; if (th < .4 || th > 2.62 || !sa && !sb) return null;
  const ha = a.r.w / 2, hb = b.r.w / 2, [ka, kb] = meet(X, a, ha, b, hb), [oa, ob] = meet(X, a, ha + sa, b, hb + sb), tan = Math.tan(th / 2), sin = Math.sin(th / 2);
  const reach = 1 / sin - 1, deep = Math.hypot(oa - ka, 0) + Math.abs(ob - kb); let R = MAIN.has(a.r.k) && MAIN.has(b.r.k) ? 6 : MAIN.has(a.r.k) || MAIN.has(b.r.k) || Math.min(a.r.w, b.r.w) >= 6 ? 4.5 : 3;
  const O = [X[0] + a.ux * oa + a.nx * (ha + sa), X[1] + a.uz * oa + a.nz * (ha + sa)], Q = [X[0] + a.ux * ka + a.nx * ha, X[1] + a.uz * ka + a.nz * ha]; if (deep < .5) return null;
  if (sa && sb) R = Math.min(R, .72 * Math.hypot(O[0] - Q[0], O[1] - Q[1]) / reach); else R = Math.min(R, .85 * (sa || sb) / Math.sin(th) * tan);
  R = Math.min(R, 9 * tan, (a.len * .46 - ka) * tan, (b.len * .46 - kb) * tan); if (R < .7) return null; const T = R / tan, ta = ka + T, tb = kb + T, ea = Math.max(ta, oa), eb = Math.max(tb, ob); if (ea > a.len * .5 || eb > b.len * .5 || ta < 0 || tb < 0) return null;
  const qa = a.d, qb = -b.d, A = out(a, ta, qa * ha), B = out(b, tb, qb * hb), arc = []; for (let k = 0; k <= N; k++) { const t = k / N, u = (1 - t) ** 2, v = 2 * t * (1 - t) * sin, w = t * t, s = u + v + w; arc.push([(A[0] * u + Q[0] * v + B[0] * w) / s, (A[1] * u + Q[1] * v + B[1] * w) / s]); }
  const c = { X, Q, T, arc, a, b, ta, tb, ea, eb, oa, ob, O, qa, qb }; c.kerb = [...ea > ta + .05 ? [out(a, ea, qa * ha)] : [], ...arc, ...eb > tb + .05 ? [out(b, eb, qb * hb)] : []]; c.back = [out(a, ea, qa * (ha + sa)), ...oa > ea - .05 && ob > eb - .05 ? [] : [O], out(b, eb, qb * (hb + sb))]; if (c.back.length < 3) c.back.splice(1, 0, O);
  const m = arc[N / 2], l = Math.hypot(O[0] - m[0], O[1] - m[1]) || 1, test = [[m[0] + (O[0] - m[0]) / l * .5, m[1] + (O[1] - m[1]) / l * .5], [(m[0] + O[0]) / 2, (m[1] + O[1]) / 2]]; if (sa) test.push(out(a, ea, qa * (ha + sa * .5))); if (sb) test.push(out(b, eb, qb * (hb + sb * .5)));
  if (test.some(p => W.lane(p[0], p[1], -.1))) return null; /* another street runs here */ return c;
}

export function buildCorners(W) {
  const node = new Map(), key = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); W.bend = null;
  for (const r of W.roads) if (!FOOT.has(r.k)) r.fine.forEach((p, i) => { if (!r.vert[i]) return; const k = key(p), L = node.get(k) || node.set(k, { X: p, A: [] }).get(k); for (const d of [1, -1]) if (r.fine[i + d]) L.A.push({ r, i, d }); });
  const at = new Map(), grid = new Map(), stop = (r, i, d) => { const C = cum(r); let j = i + d; while (r.fine[j + d] && !(r.vert[j] && (node.get(key(r.fine[j]))?.A.length || 0) > 2)) j += d; return Math.abs(C[j] - C[i]); }; let n = 0;
  for (const { X, A } of node.values()) {
    if (A.length < 3 || !A.some(a => a.r.sw)) continue; for (const a of A) { a.len = stop(a.r, a.i, a.d); const p = out(a, Math.min(7, a.len), 0), l = Math.hypot(p[0] - X[0], p[1] - X[1]) || 1; a.ux = (p[0] - X[0]) / l; a.uz = (p[1] - X[1]) / l; a.nx = -a.uz; a.nz = a.ux; a.f = Math.atan2(a.uz, a.ux); } A.sort((p, q) => p.f - q.f);
    for (let k = 0; k < A.length; k++) { const a = A[k], b = A[(k + 1) % A.length], c = corner(W, X, a, b); if (!c) continue; n++; const q = W.ck(...c.Q); (at.get(q) || at.set(q, []).get(q)).push(c); const g = Math.floor(c.Q[0] / 20) + ',' + Math.floor(c.Q[1] / 20); (grid.get(g) || grid.set(g, []).get(g)).push(c);
      for (const [m, q, e, o] of [[a, c.qa, c.ea, c.oa], [b, c.qb, c.eb, c.ob]]) { const s = cum(m.r)[m.i]; (m.r.cuts ??= []).push({ q, a: m.d > 0 ? s : s - e, b: m.d > 0 ? s + e : s, i: m.d > 0 ? s : s - Math.max(0, o), j: m.d > 0 ? s + Math.max(0, o) : s, c }); } }
  }
  W.bend = { at, grid, n };
}
// Is this spot on the asphalt between the arc and where the kerbs would have met, or closer to it than m?
export function inBend(W, x, z, m) {
  if (!W.bend) return false; const i = Math.floor(x / 20), j = Math.floor(z / 20); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const c of W.bend.grid.get((i + a) + ',' + (j + b)) || []) {
    if (c.off || Math.abs(c.Q[0] - x) > c.T + 2 || Math.abs(c.Q[1] - z) > c.T + 2) continue; if (has(c.P ??= [c.Q, ...c.arc], x, z)) return true; if (m > 0) for (let k = 0; k < N; k++) { const p = c.arc[k], q = c.arc[k + 1], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t) < m) return true; } } return false;
}
export const cuts = (r, s) => (r.cuts || []).filter(k => k.q === s && !k.c.off);
export { cum };

// ---------- drawing ----------
const flat = (G, a, b, c, d, col) => { const up = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]); up < 0 ? G.quad(a, b, c, d, col) : G.quad(d, c, b, a, col); };
export function bendRoad(W, ch, G, H, C) { // the asphalt, seen from afar too
  for (const c of W.bend.at.get(ch.k) || []) { if (c.off) continue; const m = MAIN.has(c.a.r.k) || MAIN.has(c.b.r.k), white = pale(...c.Q), o = m ? .13 : .1, p = q => [q[0], H(q[0], q[1], o), q[1]], q = p(c.Q); G.L = white ? 6 : m ? 3 : 2; const col = white ? C.cube : m ? C.main : C.lane; for (let k = 0; k < N; k++) { const a = p(c.arc[k]), b = p(c.arc[k + 1]); (a[0] - q[0]) * (b[2] - q[2]) - (a[2] - q[2]) * (b[0] - q[0]) < 0 ? G.tri(q, a, b, col) : G.tri(q, b, a, col); } }
}
export function paintBend(W, ch, g) { // on the map of what lies where
  for (const i of [-1000, 0, 1000]) for (const j of [-1, 0, 1]) for (const c of W.bend.at.get(ch.k + i + j) || []) { if (Math.abs(c.Q[0] - ch.x) > 125 || Math.abs(c.Q[1] - ch.z) > 125) continue; if (c.off === undefined) c.off = ch.region.m.some(m => { const P = m.P ??= Array.from({ length: m.length >> 1 }, (_, k) => [m[k * 2] / 10, m[k * 2 + 1] / 10]); return [c.O, c.arc[N / 2], ...c.back].some(p => has(P, p[0], p[1])); }) ? 1 : 0; if (c.off) continue; g.fillStyle = '#00f'; g.beginPath(); g.moveTo(...c.X); for (const p of c.arc) g.lineTo(...p); g.closePath(); g.fill(); }
}
export function bendWalk(W, ch, G, Y, C) { // the pavement round the arc and its kerb
  const U = .27, D = .1; for (const c of W.bend.at.get(ch.k) || []) { if (c.off) continue;
    const K = c.kerb, L = c.back, n = K.length - 1, col = c.a.r.id % 3 ? C.pave : C.pave2, y = (p, o) => [p[0], Y(p[0], p[1], o), p[1]], seg = [], len = q => { let s = 0; const S = [0]; for (let i = 1; i < q.length; i++) S.push(s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return S; }, SL = len(L), SK = len(K);
    const along = f => { const s = f * SL.at(-1); let i = 0; while (i < SL.length - 2 && SL[i + 1] < s) i++; const t = (s - SL[i]) / (SL[i + 1] - SL[i] || 1); return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t]; }, turn = SL[1] / (SL.at(-1) || 1), F = SK.map(s => s / (SK.at(-1) || 1)); { let b = 0; for (let i = 1; i < n; i++) if (Math.abs(F[i] - turn) < Math.abs(F[b] - turn)) b = i; if (b) F[b] = turn; for (let i = 1; i <= n; i++) F[i] = Math.max(F[i], F[i - 1]); } // the back corner gets a point of its own
    const E = F.map(along), I = K.map((p, i) => { const e = E[i], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, w = Math.min(.22, l * .8); return [p[0] + (e[0] - p[0]) / l * w, p[1] + (e[1] - p[1]) / l * w]; });
    for (let i = 0; i < n; i++) { G.L = 6; flat(G, y(I[i], U), y(I[i + 1], U), y(E[i + 1], U), y(E[i], U), col); G.L = 7; flat(G, y(K[i], U), y(K[i + 1], U), y(I[i + 1], U), y(I[i], U), C.kerb); const a = K[i], b = K[i + 1]; /* the face looks at the street */ const s = (b[0] - a[0]) * (E[i][1] - a[1]) - (b[1] - a[1]) * (E[i][0] - a[0]); s < 0 ? G.quad(y(a, D), y(b, D), y(b, U), y(a, U), C.kerb) : G.quad(y(b, D), y(a, D), y(a, U), y(b, U), C.kerb); } }
}
