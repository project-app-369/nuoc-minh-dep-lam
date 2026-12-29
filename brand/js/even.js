// Level streets. The land is known only every 20 m, so a street along a hill used to lean with it. Here every street gets its own even
// height along its middle, the ground under it is cut or filled to that height from side to side, and the banks run back into the land.
import * as THREE from 'three';
const N = 8, LEAN = .02, BANK = 7; // pieces to a side of one 20 m square; slope from which a square is worked on; width of the bank

export function evenStreets(W, foot) {
  const key = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2), at = new Map(), R = W.roads.filter(r => !foot.has(r.k));
  for (const r of R) { r.lv = Float32Array.from(r.fine, p => W.land(p[0], p[1])); r.raw = r.lv.slice(); r.fine.forEach((p, i) => { if (r.vert[i]) { const k = key(p); (at.get(k) || at.set(k, []).get(k)).push([r, i]); } }); }
  const knots = [...at.values()].filter(L => L.length > 1), join = () => { for (const L of knots) { let s = 0, q = 0; for (const [r, i] of L) { s += r.lv[i] * r.w; q += r.w; } for (const [r, i] of L) r.lv[i] = s / q; } };
  const bends = [], cell = new Map(), Q = (x, z) => Math.floor(x / 18) * 9973 + Math.floor(z / 18); R.forEach(r => r.fine.forEach((p, i) => { const k = Q(...p); (cell.get(k) || cell.set(k, []).get(k)).push(r, i); })); // streets, or two arms of a hairpin, that lie against each other share one height
  for (const r of R) for (let i = 0; i < r.fine.length; i++) { const p = r.fine[i], h = r.lv[i]; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const L = cell.get(Q(p[0] + u * 18, p[1] + v * 18)); if (L) for (let k = 0; k < L.length; k += 2) { const o = L[k], j = L[k + 1]; if (o.id < r.id || o === r && j < i + 2 || Math.abs(o.lv[j] - h) < .2) continue; const q = o.fine[j], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > (r.w + o.w) / 2 + r.sw + o.sw + 1.5 || o === r && (j - i) * 5.4 < d * 1.5) continue; bends.push([r, i, o, j, r.w ** 3 / (r.w ** 3 + o.w ** 3)]); } } }
  for (let n = 0; n < 24; n++) { for (const [r, i, o, j, k] of bends) r.lv[i] = o.lv[j] = r.lv[i] * k + o.lv[j] * (1 - k); for (const r of R) { if (r.br) continue; const v = r.lv, m = v.length - 1; let was = v[0]; for (let i = 1; i < m; i++) { const h = v[i]; v[i] = h * .5 + (was + v[i + 1]) * .25; was = h; } } join(); }
  for (const r of R) for (let i = 0; i < r.lv.length; i++) r.lv[i] = Math.max(r.raw[i] - 4, Math.min(r.raw[i] + 4, r.lv[i])); join();
  const keep = R.map(r => r.lv.slice()); R.forEach((r, n) => { r.was = keep[n]; r.raw = null; });
  for (const L of knots) for (const [r, i] of L) { // a side street meets a wider one level, then climbs or falls away
    let w = 0; for (const [o] of L) if (o !== r && (o.w > r.w || o.w === r.w && o.id < r.id)) w = Math.max(w, o.w); if (!w) continue; const h = r.was[i], flat = w / 2 + 1.5;
    for (const e of [-1, 1]) for (let j = i + e, d = 0; j >= 0 && j < r.lv.length; j += e) { d += Math.hypot(r.fine[j][0] - r.fine[j - e][0], r.fine[j][1] - r.fine[j - e][1]); if (d > flat + 14) break; const k = 1 - Math.max(0, d - flat) / 14; r.lv[j] += (h - r.lv[j]) * k * k * (3 - 2 * k); }
  }
  for (const r of R) r.was = null; W.even = new Array((W.g.nx - 1) * (W.g.nz - 1));
}

const near = (W, x0, z0, x1, z1) => { // the street pieces whose level part or bank can reach this square
  const L = [], S = new Set(); for (const [x, z] of [[x0 - 24, z0 - 24], [x1 + 24, z0 - 24], [x0 - 24, z1 + 24], [x1 + 24, z1 + 24]]) S.add(W.ck(x, z));
  for (const k of S) for (const q of W.roadAt.get(k) || []) { const [r, i] = q; if (!r.lv) continue; const a = r.fine[i], b = r.fine[i + 1], m = r.w / 2 + r.sw + 1.2 + BANK; if (Math.max(a[0], b[0]) > x0 - m && Math.min(a[0], b[0]) < x1 + m && Math.max(a[1], b[1]) > z0 - m && Math.min(a[1], b[1]) < z1 + m) L.push(q); } return L;
};

function level(L, x, z, h) { // the ground at one point, given the untouched land h
  const best = new Map(); for (const [r, i] of L) { const a = r.fine[i], b = r.fine[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d > r.w / 2 + r.sw + 1.2 + BANK) continue; const k = 1 / (d * d + 1) ** 3, y = r.lv[i] + (r.lv[i + 1] - r.lv[i]) * t, o = best.get(r); if (!o) best.set(r, [d, y * k, k]); else { o[0] = Math.min(o[0], d); o[1] += y * k; o[2] += k; } } // both arms of a hairpin count, so they meet without a step
  let s = 0, q = 0, m = 0; for (const [r, [d, sy, sk]] of best) { const y = sy / sk; let k = 1 - (d - r.w / 2 - r.sw - 1.2) / BANK; if (k <= 0) continue; k = Math.min(1, k); k = k * k * (3 - 2 * k); const on = d < r.w / 2 + .6 ? 40 : 1, g = k * k * on * r.w ** 5; s += y * g; q += g; if (k > m) m = k; } return q ? h + (s / q - h) * m : h;
}

export function square(W, i, j) { // heights of one 20 m square in N by N pieces, or 0 when it can stay as it is
  const g = W.g, k = j * (g.nx - 1) + i; let c = W.even[k]; if (c !== undefined) return c; const x0 = g.x + i * g.s, z0 = g.z + j * g.s, L = near(W, x0, z0, x0 + g.s, z0 + g.s); if (!L.length) return W.even[k] = 0;
  const H = W.H, n = j * g.nx + i, C = [H[n], H[n + 1], H[n + g.nx], H[n + g.nx + 1]]; let far = (Math.max(...C) - Math.min(...C)) / g.s > LEAN; c = new Float32Array((N + 1) * (N + 1));
  for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) { const x = x0 + a / N * g.s, z = z0 + b / N * g.s, h = W.raw(x, z), y = level(L, x, z, h); c[b * (N + 1) + a] = y; if (Math.abs(y - h) > .03) far = true; } return W.even[k] = far ? c : 0;
}
export const inSquare = (c, a, b) => { const u = a * N, v = b * N, i = Math.min(N - 1, u | 0), j = Math.min(N - 1, v | 0), p = u - i, q = v - j, k = j * (N + 1) + i, m = N + 1; return p + q < 1 ? c[k] + (c[k + 1] - c[k]) * p + (c[k + m] - c[k]) * q : c[k + m + 1] + (c[k + m] - c[k + m + 1]) * (1 - p) + (c[k + 1] - c[k + m + 1]) * (1 - q); };

export function ground(W, i, j) { // one region's ground in 4 by 4 patches: whole squares, and the worked ones in small pieces. Far away a patch shows whole squares only
  const g = W.g, n = g.r / g.s, X = i * n, Z = j * n, T = n / 4, m = N + 1, out = [];
  for (let pj = 0; pj < 4; pj++) for (let pi = 0; pi < 4; pi++) {
    const P = [], U = [], O = [], fine = [], plain = [], rough = [], x0 = X + pi * T, z0 = Z + pj * T, put = (x, z, y, d) => { P.push(x, y, z); U.push((x - g.x - i * g.r) / g.r, 1 - (z - g.z - j * g.r) / g.r); const a = W.land(x - d, z) - W.land(x + d, z), b = W.land(x, z - d) - W.land(x, z + d), l = Math.hypot(a, 2 * d, b); O.push(a / l, 2 * d / l, b / l); };
    for (let b = 0; b <= T; b++) for (let a = 0; a <= T; a++) put(g.x + (x0 + a) * g.s, g.z + (z0 + b) * g.s, W.H[(z0 + b) * g.nx + x0 + a], 10);
    for (let b = 0; b < T; b++) for (let a = 0; a < T; a++) {
      const k = b * (T + 1) + a, c = x0 + a < g.nx - 1 && z0 + b < g.nz - 1 && square(W, x0 + a, z0 + b), two = [k, k + T + 1, k + 1, k + T + 2, k + 1, k + T + 1]; if (!c) { plain.push(...two); continue; }
      rough.push(...two); const E = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => { const i = x0 + a + u, j = z0 + b + v; return i < 0 || j < 0 || i > g.nx - 2 || j > g.nz - 2 || !square(W, i, j); }), k0 = P.length / 3; for (let q = 0; q <= N; q++) for (let p = 0; p <= N; p++) put(g.x + (x0 + a + p / N) * g.s, g.z + (z0 + b + q / N) * g.s, E[0] && !q || E[1] && q === N || E[2] && !p || E[3] && p === N || E[4] && !p && !q || E[5] && p === N && !q || E[6] && !p && q === N || E[7] && p === N && q === N ? W.raw(g.x + (x0 + a + p / N) * g.s, g.z + (z0 + b + q / N) * g.s) : c[q * m + p], g.s / N); // no gap beside a square left as it is
     
      for (let q = 0; q < N; q++) for (let p = 0; p < N; p++) { const k = k0 + q * m + p; fine.push(k, k + m, k + 1, k + m + 1, k + 1, k + m); }
      const S = [p => k0 + p, p => k0 + N * m + p, p => k0 + p * m, p => k0 + p * m + N]; for (let e = 0; e < 4; e++) if (E[e]) for (let p = 0; p < N; p++) { // a small skirt hides the hairline between small pieces and a whole square
        const a = S[e](p), b = S[e](p + 1), k = P.length / 3; for (const v of [a, b]) { P.push(P[v * 3], P[v * 3 + 1] - .3, P[v * 3 + 2]); U.push(U[v * 2], U[v * 2 + 1]); O.push(O[v * 3], O[v * 3 + 1], O[v * 3 + 2]); } fine.push(a, k, b, b, k, k + 1, a, b, k, b, k + 1, k); }
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(O, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex([...fine, ...plain, ...rough]); G.computeBoundingSphere();
    out.push({ G, near: [0, fine.length + plain.length], far: [fine.length, plain.length + rough.length], x: g.x + (x0 + T / 2) * g.s, z: g.z + (z0 + T / 2) * g.s });
  } return out;
}
