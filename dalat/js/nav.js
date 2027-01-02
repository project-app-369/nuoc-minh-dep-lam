// Finding the way: a graph of every street, the fastest route, and what to say at each turn.
const FOOT = new Set(['footway', 'path', 'steps', 'pedestrian']), PACE = { trunk: 15, primary: 13, secondary: 12, tertiary: 11, unclassified: 9, residential: 8, living_street: 6, service: 5, pedestrian: 2, footway: 2, path: 1.5, steps: 1 };
export class Nav {
  constructor(world) {
    this.W = world; const id = new Map(), X = this.X = [], Z = this.Z = [], E = this.E = [], node = p => { const k = Math.round(p[0] * 10) * 1e6 + Math.round(p[1] * 10); let n = id.get(k); if (n === undefined) { id.set(k, n = X.length); X.push(p[0]); Z.push(p[1]); E.push([]); } return n; };
    for (const r of world.roads) { r.nodes = r.pts.map(node); for (let i = 0; i < r.nodes.length - 1; i++) { const a = r.nodes[i], b = r.nodes[i + 1], l = Math.hypot(X[a] - X[b], Z[a] - Z[b]); E[a].push([b, l, r, 1, i]); E[b].push([a, l, r, -1, i]); } }
    const n = X.length; this.comp = new Int32Array(n).fill(-1); const size = []; // pieces of the network; routes stay on the big one
    for (let s = 0; s < n; s++) if (this.comp[s] < 0) { const q = [s]; this.comp[s] = size.length; let c = 0; while (q.length) { const a = q.pop(); c++; for (const [b] of E[a]) if (this.comp[b] < 0) { this.comp[b] = size.length; q.push(b); } } size.push(c); }
    this.big = size.indexOf(Math.max(...size)); this.main = size[this.big] / n;
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.via = new Array(n); this.seen = new Int32Array(n); this.run = 0; this.shut = [new Map(), new Map()]; // pieces of street found closed, on foot and by vehicle
  }
  close(x, z, drive) { const q = this.snap(x, z, drive); if (!q) return false; const M = this.shut[+!!drive], k = q.r.id + ':' + q.i; if (M.has(k)) return false; M.set(k, { x, z, t: Date.now() }); return true; }
  ok(r, dir, drive) { return !(drive && (FOOT.has(r.k) || (r.o && dir < 0))); }
  snap(x, z, drive) { // nearest point on a street that belongs to the main network
    const W = this.W; let best = null, bd = 1e9; const i0 = Math.floor((x - W.x0) / 220), j0 = Math.floor((z - W.z0) / 220);
    for (let R = 1; R < 9 && !best; R = R * 2 + 1) for (let i = i0 - R; i <= i0 + R; i++) for (let j = j0 - R; j <= j0 + R; j++) for (const [r, s] of W.roadAt.get(i * 1000 + j) || []) {
      if ((drive && FOOT.has(r.k)) || this.comp[r.nodes[0]] !== this.big) continue; const a = r.fine[s], b = r.fine[s + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz, r, s, d }; }
    }
    if (best) { let i = -1; for (let q = 0; q <= best.s; q++) if (best.r.vert[q]) i++; best.i = i; } return best;
  }
  route(ax, az, bx, bz, drive, head) { // head: which way the vehicle points; turning round in the street costs time
    const A = this.snap(ax, az, drive), B = this.snap(bx, bz, drive); if (!A || !B) return null; const { X, Z, E, g, from, via, seen } = this, run = ++this.run, tx = B.x, tz = B.z, H = [], best = drive ? 15 : 3, cost = (l, r) => l / (drive ? PACE[r.k] || 8 : 3) * (drive === 'car' && !r.o && r.w < 4.5 ? 3 : 1) /* drive: true or the kind of vehicle; a car goes round alleys where it could not pass anybody */, push = (f, n) => { let i = H.length; H.push([f, n]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= f) break; H[i] = H[p]; i = p; } H[i] = [f, n]; }, pop = () => { const t = H[0], v = H.pop(); if (H.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= v[0]) break; H[i] = H[c]; i = c; } H[i] = v; } return t; };
    const shut = this.shut[+!!drive], T = Date.now(); for (const [k, q] of shut) if (T - q.t > 180000) shut.delete(k); /* after three minutes it may be open again */ const bar = shut.get(A.r.id + ':' + A.i), past = n => bar && (bar.x - A.x) * (X[n] - A.x) + (bar.z - A.z) * (Z[n] - A.z) > 0 ? 900 * (PACE[A.r.k] || 8) : 0; /* what shuts this very piece stands between here and that end */ const seed = (n, l, r) => { const c = cost(l, r); if (seen[n] === run && g[n] <= c) return; seen[n] = run; g[n] = c; from[n] = -1; via[n] = r; push(c + Math.hypot(X[n] - tx, Z[n] - tz) / best, n); };
    const a0 = A.r.nodes[A.i], a1 = A.r.nodes[A.i + 1], b0 = B.r.nodes[B.i], b1 = B.r.nodes[B.i + 1], len = (n, p) => Math.hypot(X[n] - p.x, Z[n] - p.z); let done = -1, total = 1e9, end = -1;
    if (A.r === B.r && A.i === B.i) { const fwd = len(a0, B) >= len(a0, A); if (this.ok(A.r, fwd ? 1 : -1, drive)) return this.pack([[A.x, A.z, A.r], [B.x, B.z, A.r]], bx, bz); }
    const back = head === undefined ? 0 : Math.sin(head) * (X[a1] - X[a0]) + Math.cos(head) * (Z[a1] - Z[a0]), late = 22 * (PACE[A.r.k] || 8); if (this.ok(A.r, 1, drive)) seed(a1, len(a1, A) + past(a1) + (back < 0 ? late : 0), A.r); if (this.ok(A.r, -1, drive)) seed(a0, len(a0, A) + past(a0) + (back > 0 ? late : 0), A.r); if (!H.length) return null;
    while (H.length) {
      const [f, n] = pop(); if (f >= total) break; const gn = g[n]; if (f > gn + Math.hypot(X[n] - tx, Z[n] - tz) / best + 1e-3) continue;
      if (n === b0 && this.ok(B.r, 1, drive)) { const c = gn + cost(len(b0, B), B.r); if (c < total) { total = c; end = n; } } if (n === b1 && this.ok(B.r, -1, drive)) { const c = gn + cost(len(b1, B), B.r); if (c < total) { total = c; end = n; } }
      for (const [m, l, r, dir, i] of E[n]) { if (!this.ok(r, dir, drive)) continue; const c = gn + cost(l, r) + (shut.size && shut.has(r.id + ':' + i) ? 900 : 0); if (seen[m] === run && g[m] <= c) continue; seen[m] = run; g[m] = c; from[m] = n; via[m] = r; push(c + Math.hypot(X[m] - tx, Z[m] - tz) / best, m); }
    }
    if (end < 0) return null; const P = [[B.x, B.z, B.r]]; for (let n = end; n >= 0; n = from[n]) P.push([X[n], Z[n], via[n]]); P.push([A.x, A.z, A.r]); P.reverse(); { const is = (p, n) => p && p[0] === X[n] && p[1] === Z[n]; if (head !== undefined && (is(P[1], a0) && is(P[2], a1) || is(P[1], a1) && is(P[2], a0))) return this.route(ax, az, bx, bz, drive); } /* there and back on the same piece: then turn at once */ return this.pack(P, bx, bz);
  }
  pack(P, bx, bz) { // drop doubled points, measure, and find the turns
    const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > .3); if (Q.length < 2) Q.push([Q[0][0] + .5, Q[0][1], Q[0][2]]); const at = [0]; for (let i = 1; i < Q.length; i++) at.push(at[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const turns = [], T = at.at(-1), along = s => { let i = 0; while (i < at.length - 2 && at[i + 1] < s) i++; const t = Math.min(1, Math.max(0, (s - at[i]) / (at[i + 1] - at[i] || 1))); return [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t]; };
    for (let i = 1; i < Q.length - 1; i++) { const p = along(at[i] - 9), q = along(at[i] + 9), a = Math.atan2(Q[i][0] - p[0], Q[i][1] - p[1]), b = Math.atan2(q[0] - Q[i][0], q[1] - Q[i][1]), d = Math.atan2(Math.sin(b - a), Math.cos(b - a)), nn = Q[i + 1][2].n, on = Q[i][2].n; if (Math.abs(d) > .6 && (this.E.length && nn !== on || Math.abs(d) > .95 && this.fork(Q[i])) && !(turns.length && at[i] - turns.at(-1).s < 14)) turns.push({ s: at[i], d, n: nn }); }
    return { P: Q, at, len: T, turns, along, x: bx, z: bz, s: 0 };
  }
  fork(p) { const W = this.W; return W.nearCross(p[0], p[1], 3); }
  // Move the marker along the route. Returns how far off the line the traveller is.
  follow(R, x, z) {
    let bd = 1e9, bs = R.s; for (let i = 0; i < R.P.length - 1; i++) { if (R.at[i + 1] < R.s - 25 || R.at[i] > R.s + 160) continue; const a = R.P[i], b = R.P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), s = R.at[i] + (R.at[i + 1] - R.at[i]) * t; if (d + Math.abs(s - R.s) * .02 < bd) { bd = d + Math.abs(s - R.s) * .02; bs = s; } }
    R.s = bs; return bd;
  }
  say(R) { const t = R.turns.find(q => q.s > R.s + 4), left = R.len - R.s, m = v => v < 1000 ? Math.max(10, Math.round(v / 10) * 10) + ' m' : (v / 1000).toFixed(1).replace('.', ',') + ' km'; if (!t) return { dir: 0, big: m(left), text: left < 60 ? 'Sắp tới nơi' : 'Đi thẳng tới nơi', left: m(left) }; const L = t.d > 0, sharp = Math.abs(t.d) > 2.5; return { dir: sharp ? 2 : L ? -1 : 1, big: m(t.s - R.s), text: (sharp ? 'Quay đầu' : L ? 'Rẽ trái' : 'Rẽ phải') + (t.n ? ' vào ' + (/^(Hẻm|Đường|Ngõ|Quốc)/.test(t.n) ? t.n : 'đường ' + t.n) : ''), left: m(left) }; }
}
