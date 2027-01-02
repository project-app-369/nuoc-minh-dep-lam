// The last metres of finding the way. nav.js knows the streets; this keeps the line clear of walls, posts, trees, parked vehicles and people,
// for the blue line on the ground, for walking by itself, and for every vehicle that steers itself. What stands in the way gets the horn first, then it squeezes past.
import { path } from './mouse.js';
const ease = (d, v = 0) => Math.sqrt(v * v + 4.4 * Math.max(0, d)); // fastest speed from which it can still slow down gently (2.2 m/s²) to v within d metres
const FEET = new Set(['footway', 'path', 'steps', 'pedestrian']), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), BAD = 400;
const THANKS = ['Dạ mời qua, mời qua!', 'Từ từ, né liền nè!', 'Còi gì mà vang dữ vậy!', 'Qua đi, hẻm này rộng lắm mà!', 'Ủa, tui đứng giữa đường hả?', 'Rồi rồi, nép vô nè!'];
const segment = (R, s) => { let a = 0, b = R.at.length - 2; while (a < b) { const m = a + b + 1 >> 1; if (R.at[m] <= s) a = m; else b = m - 1; } return a; };
const spotAt = (R, s) => { const i = segment(R, s), a = R.P[i], b = R.P[i + 1], t = clamp((s - R.at[i]) / (R.at[i + 1] - R.at[i] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[2]]; };
const facing = (R, s, e = 1.5) => { const p = spotAt(R, Math.max(0, s - e)), q = spotAt(R, Math.min(R.len, s + e)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
// Where a vehicle belongs on its street, in metres to the right of the middle: a motorbike near the kerb, a car in the middle of its own lane.
export function laneOf(r, kind) {
  const h = r.w / 2, car = kind === 'car'; if (r.o) { const n = Math.max(1, Math.round(r.w / 3.5)); return car ? n > 1 ? h - r.w / n / 2 : 0 : Math.max(0, h - 1); }
  if (car) return r.w >= 11 ? h * .74 : Math.max(0, Math.min(Math.max(h * .5, 1.2), h - 1.15)); return Math.max(h * .5, h - 1);
}
export const kerbOf = (r, kind) => Math.max(laneOf(r, kind), r.w / 2 - (kind === 'car' ? 1.12 : .55)); // close to the kerb, to let somebody off
// Where to pull in at the end of a way: beside the kerb, never at a corner. Metres from the start of the way.
export function pullIn(W, R, v) {
  if (R.pull !== undefined) return R.pull; const e = R.len - (v.kind === 'car' ? 2.5 : 1.2); for (let s = e; s > Math.max(R.s + 4, e - 45); s -= 1.5) { const p = spotAt(R, s), w = p[2]?.w || 5; if (!W.nearCross(p[0], p[1], w * .6 + 8)) return R.pull = s; } return R.pull = Math.max(R.s, e);
}
export class Ne {
  constructor(A) { this.A = A; this.movers = []; this.reset(); } // A: G, me, bubble, horn(kind)
  reset() { this.R = null; this.pts = []; this.lead = null; this.t = 0; this.held = 0; this.back = 0; this.squeeze = 0; this.hush = 0; this.rear = 0; this.last = null; this.fails = 0; this.wall = 0; this.toot = 0; }
  // may this circle stand here? v: the vehicle, or null on foot
  free(v, x, z, r, still) {
    const { G } = this.A, W = G.world; if (!W.within(x, z) || W.resolve({ x, z }, r) || W.height(x, z) < (v ? .05 : -.3)) return false;
    for (const o of still) { if (Math.abs(o.x - x) > 6 || Math.abs(o.z - z) > 6) continue; if (!o.spec) { if (Math.hypot(o.x - x, o.z - z) < r + (o.r ? o.r + .2 : .34)) return false; continue; } const s = Math.sin(o.a || 0), c = Math.cos(o.a || 0), f = clamp((x - o.x) * s + (z - o.z) * c, -o.spec.half, o.spec.half); if (Math.hypot(x - o.x - s * f, z - o.z - c * f) < r + (o.spec.r || .5) + .08) return false; }
    return true;
  }
  still(v) { // what does not move away by itself
    const { G, me } = this.A, L = [], o = v || me, near = q => Math.abs(q.x - o.x) < 70 && Math.abs(q.z - o.z) < 70; for (const q of G.vehicles) if (q !== v && near(q) && Math.abs(q.v || 0) < .4) L.push(q); if (v) for (const q of G.crowd.traffic || []) { if (!near(q)) continue; if (Math.abs(q.v || 0) > .5 || q.red || this.lit) { q.since = 0; continue; } q.since ||= G.t; if (this.squeeze > 0 || G.t - q.since > 2) L.push(q); } /* stands there, and not for a light: go round it in good time */ for (const q of G.crowd.obstacles || []) if (near(q)) L.push(q); for (const q of this.A.stands?.() || []) if (near(q)) L.push(q); for (const q of G.crowd.list) if (near(q) && Math.abs(q.v || 0) < .3 && !(q.push > 0) && q !== G.pass?.w) L.push(q); return L;
  }
  on(v, x, z) { return this.A.G.world.lane(x, z, v.kind === 'car' ? .3 : -.1); } // on the carriageway: no corner is cut over the pavement
  // what it chose last time at this distance along the way
  was(s) { const L = this.last; if (!L) return null; const q = L[Math.round(s - L.s0)]; return q === undefined ? null : q; }
  size(v) { return v ? this.A.pad ? this.A.pad(v) + .04 : (v.spec.r || .5) + .1 : .42; } // A.pad: how wide a city's own physics takes a vehicle to be
  base(R, s, v, lane) { // where one goes on this street: walkers on the pavement of their side, vehicles in their lane
    const r = spotAt(R, s)[2] || { w: 5, sw: 0, k: 'residential' }, h = r.w / 2; if (FEET.has(r.k)) return [0, r, h]; if (!v) return [this.side * (h + (r.sw > 1 ? Math.min(1.3, r.sw * .5) : -.6)), r, h]; const k = laneOf(r, v.kind), t = Math.max(R.pull !== undefined ? clamp((s - R.pull + 24) / 14, 0, 1) : 0, v.halt ? clamp(1.6 - Math.abs(s - v.halt) / 14, 0, 1) : 0), b = lane ?? k; return [b + (kerbOf(r, v.kind) - b) * t, r, h];
  }
  // The clear line ahead: for each metre the place across the street that is free, near the usual lane, and without sharp jumps.
  plan(R, o, v, lane) {
    const W = this.A.G.world, s0 = R.s, n = Math.max(3, Math.min(v ? 46 : 40, Math.ceil(R.len - s0) + 1)), rad = this.size(v), step = v ? (v.kind === 'car' ? .4 : .3) : .45, still = this.L0 = this.still(v), free = (x, z) => this.free(v, x, z, rad, still), A = spotAt(R, s0), D0 = facing(R, s0), here = (o.x - A[0]) * -D0[1] + (o.z - A[1]) * D0[0];
    if (this.R !== R) { this.R = R; this.prog = s0; this.side = here < 0 ? -1 : 1; this.lead = null; this.wall = 0; this.last = null; }
    if (!v) { const n2 = [0, 0]; for (let k = 2; k < 32; k += 3) { const s = Math.min(R.len, s0 + k), p = spotAt(R, s), d = facing(R, s), r = p[2]; if (!r || FEET.has(r.k)) continue; const q = r.w / 2 + (r.sw > 1 ? Math.min(1.3, r.sw * .5) : .6); [-1, 1].forEach((e, i) => { const c = W.code(p[0] - d[1] * q * e, p[1] + d[0] * q * e); if (c !== 3 && c !== 1) n2[i] += c === 2 ? 1 : .6; }); } const i = this.side > 0 ? 1 : 0; if (n2[1 - i] > n2[i] + 3) this.side = -this.side; } // walk on the side that has a pavement, not in the flower beds between two carriageways
    const rows = [], mine = v ? (v.kind === 'car' ? 1 : .42) : .3; let prev = null, first = -1;
    for (let k = 0; k < n; k++) { const s = Math.min(R.len, s0 + k), p = spotAt(R, s), d = facing(R, s, v ? 1.5 : 1), [b, r, h] = this.base(R, s, v, k < 26 ? lane : undefined), foot = FEET.has(r.k), old = v ? this.was(s) : null, hi = v ? Math.max(b, h - mine * .8) + (this.squeeze > 0 && h < 4 ? .5 : 0) : foot ? Math.max(h + 1.2, 2.5) : h + Math.max(r.sw || 0, .8) + .4, lo = v && r.o ? -hi : -hi, C = [], m = Math.max(2, Math.ceil((hi - lo) / step));
      let any = false; for (let j = 0; j <= m; j++) { const off = lo + (hi - lo) * j / m, x = p[0] - d[1] * off, z = p[1] + d[0] * off, ok = free(x, z); let c = Math.abs(off - b) * (v ? .8 : .5); if (!ok) c += BAD; else { any = true; if (v && k < 24 && !this.free(v, x, z, rad + .35, still)) c += 2.2; } if (old !== null) c += Math.min(1.2, Math.abs(off - old) * .6); /* stay with the line taken before */ if (v) { if (!r.o && off < mine) c += r.w >= 11 ? 9 : lane < mine || this.squeeze > 0 || r.w < 5 ? 2.5 : 7; } else if (!foot) { if (Math.abs(off) < h - .2) c += r.w > 7 ? 1.6 : .5; else if (W.code(x, z) === 3) c += 5; } let best = 1e9, from = 0; if (prev) for (let i = 0; i < prev.length; i++) { const q = prev[i], dd = Math.hypot(q.x - x, q.z - z), e = q.c + Math.max(0, dd - 1) * (v ? 3.2 : 1.6) + (dd > (v ? 1.45 : 2.2) ? (dd - (v ? 1.45 : 2.2)) * 14 : 0); if (e < best) { best = e; from = i; } } else best = Math.abs(off - here) * (v ? 3 : 1.5); C.push({ x, z, c: c + best, from, ok, off }); }
      if (!any && first < 0 && k) first = k; rows.push(C); prev = C; }
    let j = 0; for (let i = 1; i < prev.length; i++) if (prev[i].c < prev[j].c) j = i; const L = []; for (let k = n - 1; k >= 0; k--) { const q = rows[k][j]; L.push(q); j = q.from; } L.reverse(); if (v) { this.last = L.map(q => q.off); this.last.s0 = s0; } L[0] = { x: o.x, z: o.z, ok: true, off: here };
    for (let q = 0; q < (v ? 5 : 3); q++) for (let k = 1; k < L.length - 1; k++) { const a = L[k - 1], b = L[k], c = L[k + 1], x = (a.x + b.x * 2 + c.x) / 4, z = (a.z + b.z * 2 + c.z) / 4; if (b.ok && Math.hypot(x - b.x, z - b.z) > .02 && free(x, z) && (!v || this.on(v, x, z) || !this.on(v, b.x, b.z))) { b.x = x; b.z = z; } } // round the steps off
    for (let k = 0; k < L.length - 3; k++) for (let j = Math.min(L.length - 1, k + 12); j > k + 2; j--) { // no loops on the inside of a corner
      const a = L[k], b = L[j], d = Math.hypot(b.x - a.x, b.z - a.z); if (d > (j - k) * .62 || !b.ok) continue; const m = Math.ceil(d / .4); let clear = true; for (let i = 1; i < m && clear; i++) clear = free(a.x + (b.x - a.x) * i / m, a.z + (b.z - a.z) * i / m); if (!clear) continue; const e = Math.max(1, Math.round(d)), Q = []; for (let i = 1; i < e; i++) Q.push({ x: a.x + (b.x - a.x) * i / e, z: a.z + (b.z - a.z) * i / e, ok: true }); L.splice(k + 1, j - k - 1, ...Q); break; }
    // between two metres there may still be a thin wall
    let shut = -1; for (let k = 1; k < L.length && shut < 0; k++) { const a = L[k - 1], b = L[k]; if (!b.ok) { shut = k; break; } const d = Math.hypot(b.x - a.x, b.z - a.z), m = Math.ceil(d / .4); for (let i = 1; i < m; i++) if (!free(a.x + (b.x - a.x) * i / m, a.z + (b.z - a.z) * i / m)) { shut = k; break; } }
    this.lead = null; this.shut = shut; this.s0 = s0;
    if (shut > 0 && (shut < 14 || !v)) { // look for a way round, on a grid
      let to = -1; for (let k = shut + 1; k < L.length; k++) if (L[k].ok && (L[k + 1]?.ok ?? true)) { to = k; break; } const i0 = Math.max(0, shut - 2), from = L[i0], ends = to > 0 ? [to, Math.min(L.length - 1, to + 8), L.length - 1] : [L.length - 1];
      for (const e of ends) { const g = L[e], w = path(null, from, g, free, 2600); if (!w?.length) continue; const q = w.at(-1); if (Math.hypot(q[0] - g.x, q[1] - g.z) > (v ? 1.6 : 1.2)) continue; const P = L.slice(0, i0 + 1); let a = from; for (const [x, z] of w) { const d = Math.hypot(x - a.x, z - a.z), m = Math.max(1, Math.round(d)); for (let i = 1; i <= m; i++) P.push({ x: a.x + (x - a.x) * i / m, z: a.z + (z - a.z) * i / m, ok: true, round: 1 }); a = { x, z }; } this.shut = -1; this.pts = [...P, ...L.slice(e + 1)]; this.i = 0; return true; }
    }
    this.pts = L; this.i = 0; return shut < 0;
  }
  tail(R, o, v) { // from the street to the very spot
    if (v || R.tail !== undefined || R.len - R.s > 20) return; const still = this.still(null), w = path(null, o, R, (x, z) => this.free(null, x, z, .37, still), 5000); R.tail = w?.length ? [[o.x, o.z], ...w] : null; if (R.tail) { let a = { x: o.x, z: o.z }; const P = [{ x: a.x, z: a.z }]; for (const [x, z] of w) { const m = Math.max(1, Math.round(Math.hypot(x - a.x, z - a.z))); for (let i = 1; i <= m; i++) P.push({ x: a.x + (x - a.x) * i / m, z: a.z + (z - a.z) * i / m, ok: true }); a = { x, z }; } this.pts = P; this.i = 0; this.shut = -1; }
  }
  near(o, L) { let b = this.i, bd = 1e9; for (let i = this.i; i < Math.min(this.pts.length, this.i + 14); i++) { const q = this.pts[i], d = Math.hypot(q.x - o.x, q.z - o.z) + (i - this.i) * .03; if (d < bd) { bd = d; b = i; } } this.i = b; let i = b, s = 0; while (i < this.pts.length - 1 && s < L) { s += Math.hypot(this.pts[i + 1].x - this.pts[i].x, this.pts[i + 1].z - this.pts[i].z); i++; } this.gone = bd; return this.pts[i]; }
  due(dt, R, o, lane) { // time to look again?
    this.t -= dt; if (R.tail) return false; const far = this.R !== R || !this.pts.length || this.i > this.pts.length - (R.len - R.s > 8 ? 14 : 2) && this.pts.length > 14 || this.gone > 2.5; if (this.t > 0 && !far && Math.abs((lane ?? 0) - (this.lane ?? 0)) < .3) return false; if (this.t > -.05 && this.t > .12 && !far) return false; this.t = lane === undefined ? .8 : .4; this.lane = lane; return true;
  }
  walk(dt, R, me) { // where to head now, on foot
    if (this.R === R) { if (R.s < this.prog && R.s > this.prog - 14) R.s = this.prog; else this.prog = R.s; } this.tail(R, me, null); if (this.due(dt, R, me)) { if (this.plan(R, me, null)) this.wall = 0; else this.wall += .8; } let p = this.near(me, 1.6); { const still = this.still(null), i0 = this.i; for (let k = Math.min(this.pts.length - 1, i0 + 3); k > i0; k--) { const q = this.pts[k], d = Math.hypot(q.x - me.x, q.z - me.z); if (d > 1.9) continue; let ok = true; for (let a = .3; a < d && ok; a += .3) ok = this.free(null, me.x + (q.x - me.x) * a / d, me.z + (q.z - me.z) * a / d, .35, still); if (ok || k === i0 + 1) { p = q; break; } } } this.drag = Math.hypot(me.x - (this.lx ?? 1e9), me.z - (this.lz ?? 0)) < dt * .8 ? (this.drag || 0) + dt : 0; this.lx = me.x; this.lz = me.z; if (this.drag > .8) { this.t = 0; this.drag = 0; this.fails++; this.wall += 1; if (R.tail) R.tail = undefined; } else if (this.fails && this.drag === 0 && (this.ease = (this.ease || 0) + dt) > 6) { this.fails = 0; this.ease = 0; }
    return { p, closed: this.wall > 2.4, end: !!R.tail && this.i >= this.pts.length - 2 && Math.hypot(this.pts.at(-1).x - me.x, this.pts.at(-1).z - me.z) < .7 };
  }
  blockedAt() { const q = this.shut > 0 ? this.pts[this.shut] : null; return q || this.pts[Math.min(this.pts.length - 1, this.i + 3)]; }
  // for a vehicle: the point to steer at and how fast it may go; others: everything that moves
  drive(dt, R, v, lane, others, jam, want) {
    if (this.squeeze > 0) this.squeeze -= dt; if (this.toot > 0) this.toot -= dt; if (this.due(dt, R, v, lane)) { if (this.plan(R, v, v, lane)) this.wall = 0; else this.wall += .4; }
    const tight = this.pts.slice(this.i, this.i + 7).some(q => q.round) || this.squeeze > 0, L = tight ? 2.7 + Math.abs(v.v) * .3 : 4.2 + Math.abs(v.v) * .55, p = this.sight(v, this.near(v, L)), nose = v.nose || (v.kind === 'car' ? 2.3 : 1), mine = v.kind === 'car' ? .95 : .42; let max = 99, block = null, gap = 99;
    if (this.shut > 0) max = Math.min(max, Math.min((this.shut - this.i - nose - 1) * .9, ease(this.shut - this.i - nose - 1)) || 0); max = Math.max(0, max); // a wall across: stop before it
    let s = 0, bend = 0; const D = this.pts, see = 12 + v.v * v.v / 4.4; others = others.filter(q => q !== v && q !== jam && Math.abs(q.x - v.x) < see && Math.abs(q.z - v.z) < see); for (let i = this.i; i < Math.min(D.length - 1, this.i + Math.ceil(6 + v.v * v.v / 4.4)); i++) { const a = D[i], b = D[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); if (b.round && !bend) { bend = 1; max = Math.min(max, ease(s - 1, 2.8)); } const c = D[i + 3], e = D[i + 6]; if (e) { const t = Math.abs(wrap(Math.atan2(e.x - c.x, e.z - c.z) - Math.atan2(c.x - a.x, c.z - a.z))); if (t > .35) max = Math.min(max, ease(s - 1, Math.max(3, 8.5 - t * 5))); } s += l;
      for (const q of others) { const fit = (q.spec?.r || .3) + mine + (this.squeeze > 0 ? .08 : .25), to = (x, z) => { if (!q.spec) return Math.hypot(x - b.x, z - b.z); const S = Math.sin(q.a || 0), C = Math.cos(q.a || 0), k = clamp((b.x - x) * S + (b.z - z) * C, -q.spec.half, q.spec.half); return Math.hypot(b.x - x - S * k, b.z - z - C * k); }; /* to its whole length, not to its middle: two cars side by side are not in each other's way */ let d = to(q.x, q.z); if (d >= fit && q.kind && q.v > 1 && Math.abs(Math.cos(q.a - v.a)) < .85) { const t = Math.min(2.5, s / Math.max(2, v.v)); d = to(q.x + Math.sin(q.a) * q.v * t, q.z + Math.cos(q.a) * q.v * t); } /* where somebody crossing will be by then */ if (d < fit) { const f = s - nose + (v.kind === 'car' ? 1.05 : .8), u = (Math.sin(q.a || 0) * Math.sin(v.a) + Math.cos(q.a || 0) * Math.cos(v.a)) * (q.v || 0); if (f < gap) { gap = f; block = q; this.speed = u; } } } }
    if (this.squeeze > 0) max = Math.min(max, 3); if (block) max = Math.min(max, Math.max(0, Math.min((gap - 1) * .9, ease(gap - 1.3))) + Math.max(0, this.speed));
    const barred = (block && gap < 6 && Math.abs(this.speed) < 1.2 || this.shut > 0 && this.shut - this.i < 9) && Math.abs(v.v) < 1.4 && want > 1.5 && !v.red && !block?.red; this.held = barred ? this.held + dt : Math.max(0, this.held - dt * 2);
    if (this.held > .7 && this.toot <= 0 && block) { this.toot = 2.6; this.toots = (this.toots || 0) + 1; this.A.horn(v.kind); this.aside(v); } if (this.held > 2 && !(this.squeeze > 0)) { this.squeeze = 7; this.t = 0; this.squeezed = (this.squeezed || 0) + 1; }
    this.move(dt); this.block = block; this.hush = Math.abs(v.v) < .6 && (barred || this.shut > 0 && this.shut - this.i < 9) ? (this.hush || 0) + dt : 0; // standing and thinking it over
    const far = this.shut > 0 ? this.shut - this.i - nose : 99; return { p, max, gap: Math.min(gap, far), closed: this.hush > 3.2 && this.wall > 1 && (!block || this.held > 5) || this.held > 9 && (this.held = 0, true) };
  }
  sight(v, p) { // steer at the furthest point ahead that can be reached in a straight line
    const W = this.A.G.world, r = this.A.pad ? this.A.pad(v) : (v.spec.r || .5) + .03, at = this.pts.indexOf(p); for (let k = at; k > this.i + 1; k--) { const q = this.pts[k], d = Math.hypot(q.x - v.x, q.z - v.z); let ok = true; let out = 0; for (let a = .8; a < d && ok; a += .5) { const x = v.x + (q.x - v.x) * a / d, z = v.z + (q.z - v.z) * a / d; ok = !W.resolve({ x, z }, r); if (ok && a > 1.5 && a % 1 < .5 && !this.on(v, x, z) && ++out > 1 && this.on(v, q.x, q.z)) ok = false; } if (ok) return q; } return at > this.i + 1 ? this.pts[this.i + 2] : p;
  }
  aside(v) { // people in front step to the nearer edge
    const s = Math.sin(v.a), c = Math.cos(v.a), W = this.A.G.world; let said = Math.random() < .55; for (const w of this.A.G.crowd.list) { const ex = w.x - v.x, ez = w.z - v.z, f = ex * s + ez * c, e = ex * -c + ez * s; if (f < -1 || f > 9 || Math.abs(e) > 1.7 || this.movers.some(m => m.w === w)) continue; for (const k of e >= 0 ? [1, -1] : [-1, 1]) { const x = w.x - c * k * 1.3, z = w.z + s * k * 1.3; if (W.resolve({ x, z }, .3)) continue; this.movers.push({ w, x: -c * k, z: s * k, t: 1.1 }); break; } if (said) { said = false; this.A.bubble(w, THANKS[Math.random() * THANKS.length | 0]); } }
  }
  move(dt) { for (const m of this.movers) { m.t -= dt; m.w.x += m.x * 1.25 * dt; m.w.z += m.z * 1.25 * dt; m.w.moved = 1; } this.movers = this.movers.filter(m => m.t > 0); }
  ribbon(R, far) { // points for the line on the ground
    const L = []; if (this.R === R && this.pts.length) for (let i = this.i; i < this.pts.length; i++) L.push([this.pts[i].x, this.pts[i].z]); if (R.tail) return L; const v = R.drive ? this.A.G.ride : null; for (let s = this.R === R && this.pts.length ? this.s0 + this.pts.filter(q => !q.round).length + 1 : R.s + 2; s < Math.min(R.len, R.s + far); s += 3) { const p = spotAt(R, s), d = facing(R, s), b = this.base(R, s, v)[0]; L.push([p[0] - d[1] * b, p[1] + d[0] * b]); } return L;
  }
}
