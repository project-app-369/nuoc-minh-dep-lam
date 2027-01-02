// How passers-by drive. Everybody keeps to a lane, keeps a distance and stops at a red light; and several times a second every driver looks well ahead,
// works out where the others will be over the next seconds, and picks the gap that gets furthest without touching anybody. All of them do this at once.
// A line once chosen is kept for a while: nobody weaves left and right. Where there is no way past, they stop, think for some seconds and then turn round, once. Nobody ever takes the pavement.
import { gameTime } from './gio.js';
import { sizeOf } from './xepho.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const rush = (h = gameTime().h) => h >= 6.5 && h < 8.5 || h >= 16.5 && h < 19;
const TT = [.35, .75, 1.25, 1.85, 2.55, 3.4, 4.2], SEE = 44;
// what each sort of driver is like: a = pulls away, b = brakes, T = seconds kept to the one in front, gap = metres left standing, side = room wanted beside, bend = tightest curve (1/m), twist = how quickly the bars turn, lat = how fast it changes line
const WAYS = { bike: { a: 2.2, b: 2.4, T: 1, gap: .7, side: .2, bend: .36, twist: 1.3, lat: 1.15, look: .16 }, car: { a: 1.7, b: 2.1, T: 1.35, gap: 1.3, side: .32, bend: .2, twist: .55, lat: .75, look: .22 }, big: { a: 1.1, b: 1.8, T: 1.5, gap: 1.8, side: .4, bend: .135, twist: .35, lat: .6, look: .26 } };
const wayOf = v => WAYS[v.kind === 'bike' ? 'bike' : v.spec.long ? 'big' : 'car'];

export function start(v) { // a new driver: a temper of their own
  [v.hl, v.hw] = sizeOf(v); v.nerve = Math.random();  v.look = Math.random() * .2; v.goal = v.lat; v.vl = 0; v.kap = 0; v.lim = 99; v.near = []; v.push = 0; v.ls = 99; v.turn = null; v.backed = 0; v.kept = 0; v.id0 ??= start.n = (start.n || 0) + 1;
}

// everything within sight, in the driver's own frame: f ahead, q to the right, vf and vq the same for the speed, L and B half length and width as they lie
function around(C, v, me, ride, X, Z, a) {
  const s = Math.sin(a), c = Math.cos(a), N = []; const add = (o, hl, hw, w) => {
    const ex = o.x - X, ez = o.z - Z; if (ex > SEE || ex < -SEE || ez > SEE || ez < -SEE) return; const f = ex * s + ez * c, q = -ex * c + ez * s; if (f < -7 || f > SEE || q > 14 || q < -14) return; const A = (o.a || 0) - a, sa = Math.sin(A), ca = Math.cos(A), sp = o.v || 0; N.push({ o, f, q, vf: sp * ca, vq: -sp * sa, L: Math.abs(ca) * hl + Math.abs(sa) * hw, B: Math.abs(sa) * hl + Math.abs(ca) * hw, w });
  };
  for (const o of C.traffic) if (o !== v && !(o.rider && !o.rider.mesh) && o.hl) { if (v.way > 0 && (o.keep || o.go || o.jt > 4)) continue; add(o, o.hl, o.hw, 1); }
  for (const o of C.hooks?.parked || []) if (o !== ride) add(o, ...sizeOf(o), 1); add(ride || me, ...(ride ? sizeOf(ride) : [.35, .35]), ride ? 1 : 2); for (const o of C.list) add(o, .3, .3, 2); for (const o of C.obstacles || []) add(o, o.r || .7, o.r || .7, 2); return N;
}
const swap = (t, lr, from, to) => { const d = to - from, r = lr * Math.max(0, t - .1); return Math.abs(d) <= r ? to : from + Math.sign(d) * r; };

function weigh(v, N, K, q0, c, sp, wide, base, lo, hi, tight) { // what going over to line c at speed sp would cost, and when it would first hurt
  let k = Math.abs(c - base) * (v.kind === 'bike' ? .38 : .62) + Math.abs(c - v.goal) * .28 + Math.abs(c - q0) * .12 + (c < lo ? 1.3 + (lo - c) * .8 : 0) + (c > hi ? 9 : 0) + (v.kept > 0 && (c - q0) * v.side < -.25 ? 2.4 : 0), hit = 9, who = null, reach = SEE; const lr = Math.min(K.lat, .3 + sp * .3), mine = v.hl;
  for (const n of N) {
    const near = wide + n.B, side = clamp((n.w > 1 ? .4 : K.side) * tight, .1, .5), run = mine + n.L; if (n.f > 0 && Math.abs(n.q - c) < near + side * .6 && n.vf > -1) { const g = n.f - run - K.gap + Math.max(0, n.vf) * 3; if (g < reach) reach = g; }
    let was = Math.abs(n.f) < run && Math.abs(n.q - q0) < near; // already side by side and rubbing: only look at whether it gets worse
    for (const t of TT) { const df = n.f + (n.vf - sp) * t, dq = n.q + n.vq * t - swap(t, lr, q0, c), aq = Math.abs(dq); if (aq < near + side && Math.abs(df) < run + .25 + (n.vf < -1 ? 1 : 0)) { if (was && (aq >= Math.abs(n.q - q0) || Math.sign(c - q0) !== Math.sign(n.q))) break; if (first(v, n, t, sp, q0)) break; const e = 1 - Math.max(0, aq - near) / (side + .01); k += (n.w > 1 ? 9 : 6) * (.35 + .65 * e) / (t + .35); if (aq < near + side * .35 && t < hit) { hit = t; who = n; } break; } }
    if (n.vf < -1.5 && n.f > 0 && n.f < 26 && Math.abs(n.q - c) < near + side + .35) k += 5; // somebody coming the other way
  }
  const best = Math.max(0, Math.min(sp, reach / 2.6)); k += (sp - best) * 1.15; return { c, k, hit, who, sp };
}
// two that cross: whoever is clearly there first goes first, otherwise the lower number; the other one slows down and passes behind
function first(v, n, t, sp, q0) {
  const o = n.o; if (n.w > 1 || Math.abs(n.vq) < 1.2 || !o.hl || Math.abs(n.vq) < Math.abs(n.vf) * .6 || t < .75 && Math.abs(sp) > 1) return false; const tm = n.f / Math.max(.6, sp), to = (q0 - n.q) / n.vq; if (to < 0) return false; const d = to - tm - (v.nerve - (o.nerve ?? .5)) * .5; return Math.abs(d) > .35 ? d > 0 : (v.id0 || 0) < (o.id0 ?? 1e9);
}

function look(C, v, me, ride, want, party) {
  const K = wayOf(v), bike = v.kind === 'bike', p = v.path, e = p.e, r = e[2], N0 = C.nav, a = Math.atan2(N0.X[e[0]] - N0.X[p.a], N0.Z[e[0]] - N0.Z[p.a]), turning = Math.abs(wrap(a - v.a)) > .42, face = turning ? v.a : a, N = around(C, v, me, ride, v.x, v.z, face); v.near = N; v.face = face;
  const q0 = turning ? 0 : p.beside(v.x, v.z), home = turning ? 0 : C.lane(e, bike, v.hug), sp = Math.max(1.2, Math.min(want, Math.max(v.v + 1.2, 2.2))), half = r.w / 2, held = v.red || v.near.some(n => n.o.red && n.f > 0 && n.f < 12), wide = v.hw, tight = 1 - .75 * v.push; if (!turning) for (const n of N) n.q += q0; /* from here on: beside the middle line of the street */
  if (turning) { let k = weigh(v, N, K, 0, 0, sp, wide, 0, -9, 9, tight), s = sp; for (const u of [.6, .3, 0]) { if (k.hit > 2) break; s = sp * u; k = weigh(v, N, K, 0, 0, s, wide, 0, -9, 9, tight); } v.lim = k.hit < 1.4 && s === 0 ? 0 : s < sp ? Math.max(s, v.push * 1.6) : 99; v.hit = k.hit; return; }
  // where it may go: its own half; over the middle only when the street has no solid double line, nobody waits at a light and it has stood for a while
  const hi = half - wide - (bike ? .06 : .12), over = !held && r.w < 11 && (bike || (v.hold0 || 0) > 1.2), lo0 = r.o ? -hi : Math.min(home, wide + .12), lo = r.o ? -hi : over ? Math.max(-half + wide + .2, lo0 - (bike ? 1.7 : 3.2) - v.push * 1.5) : lo0, st = bike ? .42 : .7;
  let L = [], base = home; for (let c = lo; c <= hi + .01; c += st) L.push(weigh(v, N, K, q0, c, sp, wide, base, lo0, hi, tight)); const old = weigh(v, N, K, q0, clamp(v.goal, lo, Math.max(lo, hi)), sp, wide, base, lo0, hi, tight); L.push(weigh(v, N, K, q0, clamp(base, lo, hi), sp, wide, base, lo0, hi, tight), old); L.sort((x, y) => x.k - y.k); let b = L[0]; if (old.hit > 2.4 && old.k < b.k + .7) b = old; // the line taken before is still good: stay with it
  if (b.hit < 2.4) { // no line is free at this speed: try the best few more slowly
    let B = b, bk = 1e9; for (const l of L.slice(0, 4)) for (const u of [.62, .3, .0]) { const w = weigh(v, N, K, q0, l.c, sp * u, wide, base, lo0, hi, tight), k = w.k + (1 - u) * 3.2 + (w.hit < 1.6 ? 4 : 0); if (k < bk) { bk = k; B = w; } } if (B.hit > b.hit || bk < b.k) b = B; }
  if (Math.abs(b.c - q0) > .35) { const e = b.c > q0 ? 1 : -1; if (e !== v.side || !(v.kept > 0)) v.kept = 2.6; v.side = e; } // going to that side now: not back again at once
  v.goal = b.c; v.hit = b.hit; v.lim = b.sp < sp ? Math.max(b.sp, v.push > .3 && b.hit > .9 ? 1.1 : 0) : 99;
}

// ---------- turning round ----------
const room = (C, v, half) => { const s = Math.sin(v.a), c = Math.cos(v.a), w = half * 2; return !C.traffic.some(o => { if (o === v || !o.hl) return false; const ex = o.x - v.x, ez = o.z - v.z, f = ex * s + ez * c, q = -ex * c + ez * s, u = Math.abs(o.v || 0) * 2.2; return q < v.hw + .3 && q > -w - 1 && f > -4.5 - u && f < 5.5 + u && (Math.abs(f) > v.hl + o.hl || q < -v.hw); }); }; // nobody in the half circle to the left, nor about to be there
function about(C, v, bike) { // the other way on the same street, in one sweep to the left, when it is free
  const p = v.path, r = p.e[2]; if (r.o || v.spec.long || r.w < (bike ? 2.8 : 5) || !room(C, v, r.w / 2) || !p.about()) return false; v.on = p.e; v.lat = v.goal = C.lane(p.e, bike, v.hug); v.hold = v.hold0 = v.push = v.back = 0; v.kept = 0; v.turn = { t: 0, w: r.w }; C.turned = (C.turned || 0) + 1; return true;
}

// ---------- every frame ----------
// the speed that keeps the distance to the one ahead (time gap plus braking room), smooth instead of on and off
function follow(v, K, want, dt) {
  const s = Math.sin(v.a), c = Math.cos(v.a), V = v.v; let acc = K.a * (1 - (Math.max(0, V) / Math.max(.3, want)) ** 4); if (V > want) acc = Math.max(v.red ? -5 : -K.b, (want - V) * 2.2); let lead = null, lg = 99;
  for (const n of v.near) { const o = n.o, ex = o.x - v.x, ez = o.z - v.z, f = ex * s + ez * c; if (f < 0) continue; const q = Math.abs(ez * s - ex * c), g = f - v.hl - n.L; if (q > v.hw + n.B + (n.w > 1 ? .28 : .06) * (1 - .6 * v.push) || g > 6 + V * 2.6) continue; const cs = Math.cos((o.a || 0) - v.a) * (o.v || 0); if (g < -.6 * v.hl && q > (v.hw + n.B) * .6) continue; const gap = K.gap * (1 - .5 * v.push), S = gap + Math.max(0, V * K.T + V * (V - Math.max(cs, -2)) / (2 * Math.sqrt(K.a * K.b))), a = g < gap * .6 ? V > .1 ? -8 : -1 : K.a * (1 - (Math.max(0, V) / Math.max(.3, want)) ** 4 - (S / Math.max(.15, g)) ** 2); if (a < acc) acc = a; if (g < lg) { lg = g; lead = o; } }
  v.lead = lead; v.lgap = lg; return clamp(acc, -8.5, K.a);
}
export function behind(C, v) { return v.near.some(n => { const o = n.o, s = Math.sin(v.a), c = Math.cos(v.a), f = (o.x - v.x) * s + (o.z - v.z) * c, q = Math.abs((o.z - v.z) * s - (o.x - v.x) * c); return f < 0 && f > -v.hl - n.L - .9 && q < v.hw + n.B + .1; }); }

// want: how fast the driver would like to go here (limit, lights, somebody getting in). Returns false when the street has come to an end.
export function drive(C, v, dt, d, want, me, ride) {
  const K = wayOf(v), bike = v.kind === 'bike', p = v.path; if (!v.hl) start(v); C.meAt = ride || me;
  if ((v.look -= dt) <= 0) { v.gapT = K.look * (d > 70 ? 2 : 1); v.look = v.gapT * (.85 + Math.random() * .3); look(C, v, me, ride, want, C.party); }
  v.kept = Math.max(0, (v.kept || 0) - dt); { const l = Math.min(v.lim, want + 2); v.ls = v.ls > 90 ? l : v.ls + clamp(l - v.ls, -clamp(Math.max(0, v.v) / Math.max(.3, v.hit ?? 9) * 1.15, 2.6, 9) * dt, 2.4 * dt); want = Math.min(want, v.ls); } // eases off and picks up again, instead of on and off
  { const n = p.nx; if (n && !n.back) { const [x, z] = p.way(p.a, p.e), [X, Z] = p.way(p.e[0], n.e), t = Math.acos(clamp(x * X + z * Z, -1, 1)); if (t > .22) { const vc = (bike ? 7.4 : 5.6) / (1 + t * (bike ? .62 : .75)), l = Math.max(0, p.end - p.s + 1.5); want = Math.min(want, Math.sqrt(vc * vc + 2 * 1.7 * l)); } } } // slower into a bend, the sharper the slower
  if (p.nx?.back || !p.nx) want = Math.min(want, 2.5);
  // patience: whoever stands for long squeezes closer, looks further over, backs up a little to swing out
  const lead = v.lead, blocked = !v.red && Math.abs(v.v) < .5 && want < 98 && (v.lgap < 2.5 || v.lim < .5), still = lead && Math.abs(lead.v || 0) < .6; if (blocked) { v.hold = (v.hold || 0) + dt; v.hold0 = (v.hold0 || 0) + (still || v.hold > 1 ? dt : 0); } else if (v.v > 1.4) { v.hold = 0; v.hold0 = Math.max(0, (v.hold0 || 0) - dt * 1.5); } v.push = clamp(((v.hold0 || 0) - 1.5) / 5, 0, 1); if (v.red) v.push = v.hold0 = 0;
  v.sig = v.turn ? 1 : !bike && Math.abs(v.vl) > .3 ? v.vl > 0 ? -1 : 1 : 0; if (v.shock > 0 || v.down) { v.push = v.hold = v.back = 0; }
  if (blocked && d < 30 && !(v.shock > 0) && v.hold > 2.5 && !(v.honk > 0) && !lead?.red) { v.honk = 14; C.hooks?.horn?.(v); } v.honk = (v.honk || 0) - dt;
  if (v.v > 2.5) v.backed = 0; const think = 3 + v.nerve * 2; // seconds of thinking it over
  if (blocked && !v.turn && !v.picks && !(v.shock > 0) && !C.party && v.hold > think && (!lead || !C.traffic.includes(lead) || lead.down || lead.argue || v.hold > (p.e[2].w < 4.5 ? 4 + v.nerve * 4 : 15 + v.nerve * 10))) { if (!about(C, v, bike)) v.hold -= 1.5; }
  if (!v.back && !v.backed && blocked && v.hold > 1.6 && v.lgap < (bike ? .7 : 2) && Math.abs(v.goal - v.lat) + Math.abs(v.lat - p.beside(v.x, v.z)) > .35 && !behind(C, v)) { v.back = bike ? .8 : 1.9; v.backed = 1; } // a little back to swing out: once, not again and again
  if (v.back) { v.back = behind(C, v) ? 0 : Math.max(0, v.back - dt); }
  let acc = follow(v, K, Math.max(.05, want), dt); if (v.back) acc = clamp((-1.1 - v.v) * 3, -2, 2); else if (want < .06) acc = Math.min(acc, -v.v * 5); if (v.turn) acc = Math.min(acc, clamp((2.1 - v.v) * 2, -3, 2)); v.acc = (v.acc || 0) + (acc - (v.acc || 0)) * (1 - Math.exp(-(acc < (v.acc || 0) ? 14 : 6) * dt)); v.v += v.acc * dt; if (!v.back && v.v < 0) v.v = Math.min(0, v.v + 4 * dt); if (want < .06 && Math.abs(v.v) < .08) v.v = 0;
  // the line it follows drifts over smoothly: speed up sideways, slow down again before it arrives
  { const g = v.goal - v.lat, mx = Math.min(K.lat, .25 + Math.abs(v.v) * .32) * (Math.abs(v.v) < .15 ? .3 : 1), vl = clamp(g * 1.9, -mx, mx); v.vl += (vl - v.vl) * (1 - Math.exp(-5.5 * dt)); v.lat += v.vl * dt; }
  // steer for a point on the way some metres ahead, with bars that take time to turn: no corners in the line
  const far = (bike ? 2.6 : v.spec.long ? 6 : 4) + Math.max(0, v.v) * (bike ? .5 : .55); let [tx, tz] = p.at(v.lat), l = Math.hypot(tx - v.x, tz - v.z), n = 0; if (v.v > -.1) while (l < far && n++ < 9) { if (!p.go(Math.min(.8, Math.max(.05, (far - l) * .7)))) return false; [tx, tz] = turned(v, p); l = Math.hypot(tx - v.x, tz - v.z); }
  if (l > 24) { v.x = tx; v.z = tz; v.kap = 0; const [x, z] = p.way(p.a, p.e); v.a = Math.atan2(x, z); return true; } const da = wrap(Math.atan2(tx - v.x, tz - v.z) - v.a), most = K.bend; if (!v.turn && Math.abs(da) > 2.1 && v.v > -.1) v.turn = { t: 0, w: p.e[2].w }; if (v.turn && ((v.turn.t += dt) > 14 || Math.abs(da) < .7)) v.turn = null; // the end of a street, or a change of mind
  const kap = v.back ? 0 : v.turn ? clamp(3.4 / v.turn.w, bike ? .36 : .25, bike ? .8 : .46) : clamp(2 * Math.sin(clamp(da, -1.5, 1.5)) / Math.max(2.2, l), -most, most) * (Math.abs(da) > 1.5 ? 1.3 : 1);
  v.kap += clamp((kap - v.kap) * (1 - Math.exp(-9 * dt)), -K.twist * (v.turn ? 1.6 : 1) * dt, K.twist * (v.turn ? 1.6 : 1) * dt); v.yaw = v.kap * v.v; v.a = wrap(v.a + v.yaw * dt); v.x += Math.sin(v.a) * v.v * dt; v.z += Math.cos(v.a) * v.v * dt;
  return true;
}
function turned(v, p) { // the point to steer for; when the street changes, the line beside the new one is carried over
  const e = p.e; if (v.on !== e) { const w0 = v.on?.[2].w ?? e[2].w, w1 = e[2].w; if (v.on && w0 !== w1) { const k = w1 / w0; v.lat *= k; v.goal *= k; } v.on = e; } return p.at(v.lat);
}
export function pose(v, dt, d) { // what one sees: front wheel/fork steers first; lean kicks in on tighter turns
  if (v.down) return; const st = clamp(v.kap * (v.kind === 'bike' ? 1.3 : v.spec.base || 2.5), -.5, .5); if (v.kind === 'bike') { const tight = clamp((Math.abs(st) - .10) / .22, 0, 1); v.tilt += (clamp((-Math.atan(v.v * v.yaw / 9.81) * 1.15 - v.vl * .05 * Math.min(1, v.v / 3)) * tight, -.5, .5) - v.tilt) * (1 - Math.exp(-7 * dt)); v.lean.rotation.z = v.tilt; if (d < 45 && v.fork) v.fork.rotation.y = st * .78 / (1 + Math.max(0, v.v) * .05); } else if (d < 60 && v.front) for (const f of v.front) f.rotation.y = st;
}
