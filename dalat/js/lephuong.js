// Keeps houses off the streets. The footprints come from pictures taken from above and the streets from a map, so the two do not always agree:
// a front that would stand on the carriageway, or leave no pavement along a big street, is moved back; what is left too small is left out.
const FOOT = new Set(['footway', 'path', 'steps', 'pedestrian']), BIG = /^(trunk|primary|secondary|tertiary)/, SIDE = 220;
export const big = r => r.w >= 8 || BIG.test(r.k);
export const keep = r => r.w / 2 + (r.sw > 0 ? big(r) ? Math.max(1.8, r.sw + .1) : Math.min(1.3, r.sw + .1) : big(r) ? 1.8 : .25); // how far from the middle of a street a wall may stand
const KEEP = new Map(), clear = r => KEEP.get(r) ?? (KEEP.set(r, keep(r)), KEEP.get(r));
function near(W, k, x0, z0, x1, z1) { const L = [], seen = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [r, s] of W.roadAt.get(k + i * 1000 + j) || []) { if (FOOT.has(r.k) || r.br) continue; const m = clear(r), a = r.fine[s], b = r.fine[s + 1]; if (Math.max(a[0], b[0]) + m < x0 || Math.min(a[0], b[0]) - m > x1 || Math.max(a[1], b[1]) + m < z0 || Math.min(a[1], b[1]) - m > z1) continue; const id = r.id * 4096 + s; if (seen.has(id)) continue; seen.add(id); const dx = b[0] - a[0], dz = b[1] - a[1]; L.push([a[0], a[1], dx, dz, dx * dx + dz * dz || 1, m, r]); } return L; }
// how deep a point lies in the strip of one piece of street: [depth, way out x, z, distance to the middle]
function deep(q, x, z, o) { const t = Math.max(0, Math.min(1, ((x - q[0]) * q[2] + (z - q[1]) * q[3]) / q[4])), ex = x - q[0] - q[2] * t, ez = z - q[1] - q[3] * t, d = Math.hypot(ex, ez); if (d >= q[5]) return 0; o[0] = d > .01 ? ex / d : 0; o[1] = d > .01 ? ez / d : 0; o[2] = d; return q[5] - d; }
export function box(L, h) { // h: [x, z, w, d, a] in metres; the same list when it stands free, a smaller one, or null
  let [x, z, w, d, a] = h, cut = false; const fx = Math.sin(a), fz = Math.cos(a), rx = fz, rz = -fx, o = [0, 0, 0], full = w * d;
  for (let n = 0; n < 24; n++) {
    let best = .06, B = null; const W = w / 2, D = d / 2, m = Math.max(2, Math.ceil(w / 1.2)), k = Math.max(2, Math.ceil(d / 1.2));
    const test = (u, v) => { const px = x + rx * u + fx * v, pz = z + rz * u + fz * v; for (const q of L) { const e = deep(q, px, pz, o); if (e > best) { best = e; const s = (x - q[0]) * q[3] - (z - q[1]) * q[2] > 0 ? 1 : -1, l = Math.sqrt(q[4]); /* out towards the side of the street where the house stands */ const nx = q[3] / l * s, nz = -q[2] / l * s, on = o[0] * nx + o[1] * nz, across = (x - q[0]) * nx + (z - q[1]) * nz > .4; B = on < -.15 && across ? [nx, nz, q[5] + o[2]] : o[2] < .02 ? [nx, nz, q[5]] : [o[0], o[1], e]; } } };
    for (let i = 0; i <= m; i++) { const u = -W + w * i / m; test(u, D); test(u, -D); if (w > 5 && i % 2) test(u, 0); } for (let i = 1; i < k; i++) { const v = -D + d * i / k; test(W, v); test(-W, v); }
    if (!B) break; cut = true; const f = B[0] * fx + B[1] * fz, s = B[0] * rx + B[1] * rz, e = B[2] + .02;
    if (Math.abs(f) >= Math.abs(s)) { const c = Math.min(e / Math.abs(f), d); d -= c; x += fx * Math.sign(f) * c / 2; z += fz * Math.sign(f) * c / 2; } else { const c = Math.min(e / Math.abs(s), w); w -= c; x += rx * Math.sign(s) * c / 2; z += rz * Math.sign(s) * c / 2; }
    if (w < 2.4 || d < 2.4 || w * d < full * .22) return null;
  }
  return cut ? [x, z, w, d, a] : h;
}
const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function bad(L, P) { const o = [0, 0, 0]; let B = null, m = .13; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) for (const s of L) { const e = deep(s, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, o); if (e - (s[5] - s[6].w / 2) > m) { m = e - (s[5] - s[6].w / 2); B = s; } } } return B; }
function halve(P, s) { // keeps the bigger part on one side of a street that runs right through
  const l = Math.sqrt(s[4]), side = c => { const nx = s[3] / l * c, nz = -s[2] / l * c, f = p => (p[0] - s[0]) * nx + (p[1] - s[1]) * nz - s[5] - .03, R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = f(a), v = f(b); if (u >= 0) R.push(a); if (u >= 0 !== v >= 0) R.push([a[0] + (b[0] - a[0]) * u / (u - v), a[1] + (b[1] - a[1]) * u / (u - v)]); } return R; }, A = side(1), B = side(-1); return (A.length > 2 ? Math.abs(area(A)) : 0) > (B.length > 2 ? Math.abs(area(B)) : 0) ? A : B;
}
export function shape(L, P) { let R = push(L, P); if (!R || R === P) return R; R = push(L, R); for (let n = 0; n < 10 && R; n++) { const s = bad(L, R); if (!s) return R; const Q = halve(R, s); if (Q.length < 3 || Math.abs(area(Q)) < 12) return null; R = push(L, Q); } return R; }
function push(L, P) { // P: [[x, z] ...]; pushes the edge out of the streets
  const o = [0, 0, 0], A0 = Math.abs(area(P)); let cx = 0, cz = 0; for (const p of P) { cx += p[0] / P.length; cz += p[1] / P.length; } let Q = [], hit = false;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 1.2)); for (let k = 0; k < n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, k === 0]); }
  for (const q of Q) for (let n = 0; n < 8; n++) { let best = .06, S = null, ox = 0, oz = 0, od = 0; for (const s of L) { const e = deep(s, q[0], q[1], o); if (e > best) { best = e; S = s; [ox, oz, od] = o; } } if (!S) break; hit = true; q[2] = true; const l = Math.sqrt(S[4]), c = (cx - S[0]) * S[3] - (cz - S[1]) * S[2] > 0 ? 1 : -1, nx = S[3] / l * c, nz = -S[2] / l * c, back = ox * nx + oz * nz < -.15 || od < .02, e = back ? S[5] + od : best; q[0] += (back ? nx : ox) * (e + .02); q[1] += (back ? nz : oz) * (e + .02); }
  if (!hit) return P; let R = Q.filter(q => q[2]).map(q => [q[0], q[1]]);
  for (let ok = false; !ok && R.length > 4;) { ok = true; for (let i = 0; i < R.length; i++) { const a = R[(i + R.length - 1) % R.length], b = R[i], c = R[(i + 1) % R.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < .25 || l > .01 && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l < .12) { R.splice(i, 1); ok = false; break; } } }
  const A = area(R); return R.length < 3 || Math.abs(A) < 12 || Math.abs(A) < A0 * .22 || A * area(P) < 0 ? null : R;
}
export function tidy(W, k, d) { // d: { b, h } of one block, as in the data; gives back the same shape of data
  const h = [], b = [], n = { moved: 0, out: 0 };
  for (let i = 0; i < d.h.length; i += 6) { const q = d.h.slice(i, i + 6), H = [q[0] / 10, q[1] / 10, q[2] / 10, q[3] / 10, q[4] / 100], e = Math.hypot(H[2], H[3]) / 2, L = near(W, k, H[0] - e, H[1] - e, H[0] + e, H[1] + e), r = L.length ? box(L, H) : H; if (!r) { n.out++; continue; } if (r === H) h.push(...q); else { n.moved++; h.push(r[0] * 10, r[1] * 10, r[2] * 10, r[3] * 10, q[4], q[5]); } }
  for (const q of d.b) { const P = []; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 4; i < q.length - 1; i += 2) { const x = q[i] / 10, z = q[i + 1] / 10; P.push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const L = near(W, k, x0, z0, x1, z1), r = L.length ? shape(L, P) : P; if (r === P) { b.push(q); continue; } if (!r) { n.out++; (n.lost ||= []).push([q[1], x0, z0, x1 - x0, z1 - z0]); continue; } n.moved++; const s = Object.assign(q.slice(0, 4), { sc: q.sc }); for (const p of r) s.push(p[0] * 10, p[1] * 10); b.push(s); }
  return { h, b, n };
}
