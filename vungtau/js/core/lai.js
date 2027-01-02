// How a vehicle steers itself along the route: the player's own on autopilot, and every hired ride, taxi, lift and bus. One driver for every city.
// It looks as far ahead as it needs to stop gently plus 5 m, goes round what it can see in good time, and keeps an even speed at the limit.
// No way past: it stops, thinks for some seconds, then takes another way or turns round, once and in one direction. It never swings back and forth.
// A: G, me, input, toast, world(), solid(), lit(v), setRoute(p), settle(v), hands() (the player took the wheel)
import { laneOf, pullIn } from '../ne.js';
import { limitAt, KMH } from '../speed.js';
import { HURRY } from '../people.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const SOFT = 2.2; // m/s²: how hard it likes to brake
export const ease = (d, v0 = 0, b = SOFT) => Math.sqrt(v0 * v0 + 2 * b * Math.max(0, d)); // fastest speed from which v0 is reached gently within d metres
const STILL = v => ({ gas: clamp(-v.v * 1.2, -1, 1), turn: 0, stop: 1 });

export function makePilot(A) {
  const { G, me } = A; let still = 0;
  function closed(R) { // this street is shut: remember it and go another way
    const ne = G.ne, q = ne.blockedAt(), a = G.auto; ne.wall = ne.held = ne.hush = 0; if (!q || (R.closed = (G.shuts || 0)) > 40 || !G.nav?.close?.(q.x, q.z, R.drive)) return false;
    G.shuts = R.closed + 1; const ok = A.setRoute({ x: R.x, z: R.z, n: R.n }); G.auto = ok && a; return ok;
  }
  function stuck(dt, v, R) { // the last resort, after nine seconds without moving: back onto the line
    still = v < .5 ? still + dt : 0; if (still < 9 || !R?.along) return; still = 0; const o = G.ride || me, p = R.along(Math.min(R.len, (R.s || 0) + 7)), q = R.along(Math.min(R.len, (R.s || 0) + 9)); o.x = p[0]; o.z = p[1]; o.a = Math.atan2(q[0] - p[0], q[1] - p[1]); o.v = 1; if (G.ride) A.settle(o);
  }
  // room at the nose (e = 1) or the tail (e = -1)?
  const room = (v, e, d) => { const ne = G.ne, s = Math.sin(v.a) * e, c = Math.cos(v.a) * e, r = (v.spec.r || .5) + .05, h = Math.max(...v.spec.hit), L = ne.L0 || [], W = A.world(), kerb = W.lane(v.x, v.z, .2); for (let f = h; f <= h + d; f += .45) { const x = v.x + s * f, z = v.z + c * f; if (!ne.free(v, x, z, r, L) || kerb && f > h && !W.lane(x, z, v.swing?.w < 6 ? 1.5 : .35)) return false; } return true; };
  const near = (v, all) => all.some(o => { if (o === v || Math.abs(o.v || 0) < 1.2) return false; const ex = v.x - o.x, ez = v.z - o.z, f = ex * Math.sin(o.a) + ez * Math.cos(o.a), q = Math.abs(ex * Math.cos(o.a) - ez * Math.sin(o.a)); return f > 0 && f < 5 + o.v * 2 && q < 4.5; }); // somebody is coming
  // (no room to turn: wait some seconds before trying again)
  // e: 1 to the left, which is how one turns round in a street; -1 to the right, for a sharp corner that goes that way
  // turning round: to the left, full lock, and where the street is too narrow back once or twice with the wheel over. The direction never changes half-way.
  function turn(dt, v, da, all) {
    const T = v.swing; T.t += dt; T.p += dt; if (T.ph === 'wait') { if (!near(v, all) || T.t > 6) { T.ph = 'go'; T.p = 0; } return STILL(v); }
    if (T.p < .3) return { gas: clamp(-v.v, -1, 1), turn: T.ph === 'go' ? -T.e : T.e }; // wheel over first
    if (Math.abs(da) < .55 && T.ph === 'go' || T.t > 24) { v.swing = null; v.turned = (v.turned || 0) + 1; return null; }
    if (T.ph === 'go') { if (!room(v, 1, .7) || T.p > 1.6 && Math.abs(v.v) < .2) { if (T.n++ > 4 || !room(v, 1, .2) && !room(v, -1, .2)) { v.swing = null; G.ne.calm = 7; return null; } T.ph = 'back'; T.p = 0; } return { gas: clamp((2.3 - v.v) * .7, -1, 1), turn: -T.e }; }
    T.d = (T.d || 0) + Math.abs(v.v) * dt; if (T.d > (v.kind === 'car' ? 3.4 : 1.8) || !room(v, -1, .5) || T.p > 3.2) { T.ph = 'go'; T.p = T.d = 0; } return { gas: clamp((-1.5 - v.v) * .8, -1, 1), turn: T.e };
  }
  // returns controls for the vehicle { gas, turn: + is right }, or a heading for walking
  function pilot(dt) {
    const R = G.route, v = G.ride, o = v || me, ne = G.ne, passer = G.passer, W = A.world(); if (!R) return null; if (!v?.hired && (Math.hypot(A.input.mx || 0, A.input.my || 0) > .35 || A.input.brake)) { G.auto = false; A.hands(); return null; }
    if (R.fallback || !ne) { const a = Math.atan2(R.x - o.x, R.z - o.z); if (!v) return { a, go: 1, pace: 5 }; const d = wrap(a - v.a); return { gas: Math.abs(d) > 1.25 ? .38 : .72, turn: clamp(-d * 1.8, -1, 1) }; }
    G.nav.follow(R, o.x, o.z); if (!v) { const q = ne.walk(dt, R, me), p = q.p; if (q.end) R.done = true; if (q.closed && closed(R)) return null; stuck(dt, ne.fails > 6 ? 0 : 9, R); return { a: Math.atan2(p.x - me.x, p.z - me.z), go: 1, pace: 5 }; }
    const r = W.nearestRoad(v.x, v.z), base = r ? laneOf(r.r, v.kind) : 0, left = R.len - R.s, end = left < 60 ? pullIn(W, R, v) : R.len, d = end - R.s;
    v.eager ??= v.hired && v.kind === 'car' && !v.hired.bus && Math.random() < HURRY ? 1.1 + Math.random() * .1 : .96; // one taxi driver in five hurries: 10 to 20% over the limit
    let want = v.cap || Math.min(limitAt(W, v, dt) / KMH * v.eager, (v.spec.max || 16) * .92); if (r && r.r.w < 5) want = Math.min(want, 7); for (const t of R.turns || []) if (t.s > R.s - 2 && t.s < R.s + 60) want = Math.min(want, ease(t.s - R.s - 1.5, 3.8, 1.9));
    if (left < 60) { want = Math.min(want, d * .6 + (d > .5 ? .5 : 0), ease(d, .5, 1.7)); if (d < .6 || d < 7 && (R.idle = Math.abs(v.v) < .35 ? (R.idle || 0) + dt : 0) > 3) { if (Math.abs(v.v) < .4) R.docked = true; return STILL(v); } } if (v.pause > 0) return STILL(v); if (v.halt) want = Math.min(want, v.rest > 0 ? 0 : Math.max(.6, Math.min((v.halt - R.s - 1) * .5, ease(v.halt - R.s - 1, 0, 1.6))));
    if (passer.v !== v) { passer.off(); passer.v = v; ne.pace = v.v; v.swing = null; } const all = A.solid(), P = passer.step(dt, v, R, r, base, want, all.filter(q => !q.red)), N = ne.drive(dt, R, v, P.lane, [...all, ...G.crowd.list], P.jam, want), da = wrap(Math.atan2(N.p.x - v.x, N.p.z - v.z) - v.a);
    if (v.hired && !R.faced && R.s < 4 && Math.abs(v.v) < 3) { R.faced = true; if (Math.abs(da) > 1.5 && !v.turned && !G.shuts) { const f = R.along(Math.min(R.len, R.s + 3)), e = R.along(R.s); v.a = Math.atan2(f[0] - e[0], f[1] - e[1]); v.v = 0; return STILL(v); } } // the driver has already turned round when you get on
    ne.rear = Math.abs(da) > 1.9 ? (ne.rear || 0) + dt : 0; ne.calm = Math.max(0, (ne.calm || 0) - dt); if (!v.swing && ne.rear > .4 && !ne.calm) v.swing = { t: 0, p: 0, n: 0, ph: 'wait', w: r?.r.w || 8, e: da < 0 && da > -2.75 ? -1 : 1 }; if (v.swing) { if (v.swing.ph === 'wait' && v.v > 1) { ne.pace = Math.max(0, Math.min(ne.pace, v.v + .5) - 2.8 * dt); return { gas: clamp((ne.pace - v.v) * .7, -1, 1), turn: 0 }; } ne.pace = Math.max(0, v.v); const c = turn(dt, v, da, all); if (c) return c; } // the way goes back
    if (N.closed && closed(R)) return STILL(v); const lit = A.lit(v), held = lit < 99 || !!ne.block?.red; ne.lit = held;
    want = Math.min(P.go ? want + 1.2 : want, P.max, N.max) * (1 - Math.min(.65, Math.max(0, Math.abs(da) - .08) * .8)); if (Math.abs(da) > .5) want = Math.min(want, 3); ne.dbg = [want, P.max, N.max]; want = Math.min(want, lit); const rest = v.rest > 0 || v.halt && want < .3 || held;
    // an even speed: eases up, eases off, and brakes hard only when somebody is suddenly right in front
    const crit = held || N.gap < 2 + v.v * v.v / 9; ne.pace = clamp(ne.pace ?? v.v, v.v - 1.5, v.v + 1.5); ne.pace += clamp(want - ne.pace, -(crit ? 9 : 3) * dt, 2.2 * dt); if (want < .05 && v.v < .5) ne.pace = 0; want = ne.pace;
    if (Math.hypot(v.x - (ne.ax ?? 1e9), v.z - (ne.az ?? 0)) > 2.5 || rest || ne.block && ne.held < 25) { ne.ax = v.x; ne.az = v.z; ne.sat = 0; } else if ((ne.sat += dt) > 12) { ne.sat = 0; ne.back = 0; still = 99; stuck(dt, 0, R); return { gas: 0, turn: 0 }; }
    // nose to nose with somebody who is waiting too: give way first, back a little once, then look again; after 40 s the last resort
    if (Math.abs(v.v) > .5 && !(ne.back > 0) || rest) ne.knot = 0; else if ((ne.knot = (ne.knot || 0) + dt) > 7 && ne.block && !(ne.rest > 0) && !(ne.back > 0)) { ne.back = 1.5; ne.rest = 14; ne.t = 0; ne.backs = (ne.backs || 0) + 1; } else if (ne.knot > 40) { ne.knot = 0; ne.back = 0; still = 99; stuck(dt, 0, R); return { gas: 0, turn: 0 }; }
    ne.rest = (ne.rest || 0) - dt; if (ne.back > 0) { ne.back = room(v, -1, .4) ? ne.back - dt : 0; return { gas: clamp((-1.6 - v.v) * .8, -1, 1), turn: clamp(da * 2.1, -1, 1) }; }
    ne.jam = !rest && !ne.block && N.max > .5 && Math.abs(v.v) < .3 ? (ne.jam || 0) + dt : 0; if (ne.jam > 2.2) { ne.jam = 0; if (ne.rest <= 0) { ne.back = 1.5; ne.rest = 14; ne.t = 0; ne.backs = (ne.backs || 0) + 1; } else if (closed(R)) return STILL(v); } // nose against something: back out once; if that does not help, another way
    ne.st = (ne.st || 0) + (clamp(-da * 2.1, -1, 1) - (ne.st || 0)) * (1 - Math.exp(-9 * dt)); return { gas: clamp((want - v.v) * .7, -1, 1), turn: ne.st };
  }
  return { pilot, closed, stuck };
}
