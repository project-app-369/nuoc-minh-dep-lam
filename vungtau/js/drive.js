// How vehicles move: tyres that grip and slide, weight that shifts, suspension, kerbs, jumps and knocks.
// Frame: forward (sin a, cos a); "left" is the direction the nose moves when the heading a grows.
import * as THREE from 'three';
const G9 = 9.81, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, ease = (k, dt) => 1 - Math.exp(-k * dt);

export const SPEC = {
  bike: { max: 23, rev: 1.6, acc: 4.6, brake: 8.2, base: 1.25, steer: .62, mu: .95, m: 180, r: .5, hit: [-.45, .45], cam: [5.2, 2.0], half: .62, drive: .8 },
  car: { max: 36, rev: 7, acc: 5.0, brake: 9.0, base: 2.5, steer: .6, mu: .98, m: 1150, r: .92, hit: [-1.15, 0, 1.15], cam: [7.4, 2.7], half: 1.25, drive: 1 },
};
export const TUNE = { so: {}, cub: { max: 17, acc: 3.2 }, dapdien: { max: 11, acc: 3, m: 110, quiet: 1 }, evo: { max: 21, acc: 5.4, m: 170, quiet: 1 }, taxi: {}, tai: { max: 22, acc: 2.2, m: 4200, half: 2.7, long: 1.3, base: 3.6, r: 1.1, hit: [-2.1, -.7, .7, 2.1], soft: 1.2 }, ben: { max: 19, acc: 1.8, m: 9000, half: 3.1, long: 1.7, base: 4.2, r: 1.2, hit: [-2.3, -.8, .8, 2.4], soft: 1.3 }, khach: { max: 28, acc: 3, m: 2900, half: 2.7, long: 1.3, base: 3.2, r: 1, hit: [-1.9, -.6, .6, 1.9], soft: 1.2 }, xichlo: { max: 7.5, acc: 2.2, m: 210, half: .85, base: 1.7, r: .62, hit: [-.75, .1, .8], steer: .55, soft: .8, quiet: 1, cam: [5.8, 2.3] }, xedien: { max: 9, acc: 2.6, m: 900, half: 1, base: 2.5, r: .8, hit: [-1.35, -.2, 1.1], soft: 1.3, quiet: 1, cam: [7.6, 2.9] }, vf3: { max: 30, acc: 5.4, base: 2.07, r: .86, hit: [-.8, 0, .8], m: 1100, soft: 1.2, quiet: 1, cam: [6.6, 2.6] }, vf8: { max: 44, acc: 7.8, base: 2.72, r: .98, hit: [-1.3, 0, 1.3], half: 1.35, m: 2300, soft: 1.1, quiet: 1 }, taxidien: { max: 36, acc: 5.8, m: 1500, quiet: 1 }, bagac: { max: 16, acc: 2.9, m: 420, half: 1, base: 2.04, r: .7, hit: [-1.3, -.4, .6], soft: 1.2, cam: [6.4, 2.4] }, bus: { max: 13, acc: 1.5, m: 6500, half: 1.7, long: 2, base: 3.3, r: 1.2, hit: [-2.5, -.9, .9, 2.5], soft: 1.2, steer: .7, cam: [12.5, 4.6] }, ga: { max: 22, acc: 4.3 }, con: { max: 29, acc: 6.2, mu: 1 }, nho: {}, suv: { max: 38, acc: 5, mu: .93, m: 1700, soft: 1.5 }, bantai: { max: 36, acc: 4.8, half: 1.35, mu: .92, m: 1900, soft: 1.4 }, mui: { max: 46, acc: 7.6, mu: 1.08, soft: .7 } };

const tyre = (slip, limit) => -limit * Math.sin(1.45 * Math.atan(9 * slip)); // sideways force rises with slip angle, peaks, then lets go

// Longitudinal pull or drag, in m/s², from pedals, air, rolling and the hill.
function push(v, gas, brake, hand, ground, hill) {
  const S = v.spec, x = v.v, top = v.top || 99, SM = v.boost ? S.max * 1.35 : S.max, SA = v.boost ? S.acc * 1.3 : S.acc, cap = S.mu * ground.grip * G9, cd = SA * .42 / (SM * SM); let a = 0;
  const pull = Math.min(SA, SA * .42 * SM * 1.02 / Math.max(1, Math.abs(x))) * ground.pull * clamp((top - x) / .7, 0, 1); // full thrust low down, then limited by power
  if (gas > .02) a = x < -.3 ? S.brake * gas : pull * gas;
  if (brake > .02) a = x > .35 ? -S.brake * brake : -S.acc * .55 * brake * clamp(1 + x / S.rev, 0, 1);
  a = clamp(a, -cap, cap * S.drive); const rest = Math.abs(x) > .05 ? Math.sign(x) : 0;
  a -= rest * (.14 + ground.roll + (gas < .02 && brake < .02 ? .55 + Math.abs(x) * .035 : 0)) + cd * x * Math.abs(x); if (hand) a -= rest * (v.kind === 'car' ? 4.4 : 6) * ground.grip;
  a -= hill * G9 * .8; if (x > top + .15) a = Math.min(a, -Math.min(3.6, .6 + (x - top) * 1.2)); // the engine holds the car back until it is no faster than allowed
  return { a, cap };
}

export function drive(v, { gas = 0, brake = 0, turn = 0, hand = false }, dt, env) {
  const S = v.spec, W = env.W, car = v.kind === 'car'; v.vy ??= 0; v.r ??= 0; v.phi ??= 0; v.dphi ??= 0; v.up ??= 0;
  const code = W.code(v.x, v.z), ground = code === 0 || code === 3 ? { grip: .62, roll: 1.1, pull: .75 } : { grip: 1 - .2 * (W.wet || 0), roll: 0, pull: 1 }; v.dirt = ground.roll > 0 && Math.abs(v.v) > 3;
  const lim = S.steer / (1 + Math.abs(v.v) * (car ? .075 : .16)), rate = (car ? 3.2 : 4.2) / (1 + Math.abs(v.v) * .03), want = -turn * lim; v.st += clamp(want - v.st, -rate * dt * lim / S.steer * 1.6 - .001, rate * dt * lim / S.steer * 1.6 + .001);
  if (brake > .02) { if (v.v > .4) v.brk = .45; else if (v.brk > 0) { v.brk -= dt; if (v.v < .2) { v.v = 0; brake = 0; } } } else v.brk = 0; // the brake first stops, and only then reverses
  const s0 = Math.sin(v.a), c0 = Math.cos(v.a), hill = v.air ? 0 : clamp((W.height(v.x + s0 * 2, v.z + c0 * 2) - W.height(v.x - s0 * 2, v.z - c0 * 2)) / 4, -.45, .45), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, L = S.base, x0 = v.v; let hard = 0, slide = 0;
  for (let q = 0; q < n; q++) {
    const { a, cap } = v.air ? { a: 0, cap: 0 } : push(v, gas, brake, hand, ground, hill); v.pull = a;
    if (car) {
      if (!v.air) {
        const x = v.v, b = L / 2, k2 = b * b * 1.25, shift = clamp(-a / G9 * .22, -.22, .22), Ff = cap * (.5 + shift), Fr = cap * (.5 - shift), use = clamp(Math.abs(a) / (cap || 1), 0, .92), side = Math.sqrt(1 - use * use), ax = Math.max(Math.abs(x), 1.5), sg = x < 0 ? -1 : 1;
        const af = Math.atan2(v.vy + b * v.r, ax) - v.st * sg, ar = Math.atan2(v.vy - b * v.r, ax), Yf = tyre(af, Ff * side), Yr = tyre(ar, Fr * side * (hand ? .38 : 1)), t = smooth(1.6, 4.2, Math.abs(x)), rk = x / L * Math.tan(v.st), yk = rk * b;
        let vy = v.vy + (Yf * Math.cos(v.st) + Yr - x * v.r) * h, r = v.r + (b * (Yf * Math.cos(v.st) - Yr)) / k2 * h; v.vy = yk + (vy - yk) * t; v.r = rk + (r - rk) * t; v.v += (a + v.vy * v.r * t * .6) * h; slide = Math.max(slide, Math.abs(ar) * t);
      }
    } else if (!v.air) { // front-wheel steering drives the turn directly; lean only on tighter turns
      const x = v.v, ax = Math.abs(x), yk = x / L * Math.tan(v.st), most = cap * Math.sqrt(1 - Math.min(.8, (a / (cap || 1)) ** 2)) * .95, lat = clamp(yk * x, -most, most), tight = clamp((Math.abs(v.st) - .10) / .22, 0, 1), goal = Math.atan(lat / G9) * tight * (ax < 1.2 ? ax / 1.2 : 1), w = 8.5 / (1 + ax * .03);
      v.dphi += (w * w * (goal - v.phi) - 1.8 * w * v.dphi) * h; v.phi += v.dphi * h; const gripTurn = clamp(yk, -most / Math.max(1.2, ax), most / Math.max(1.2, ax)); v.r = yk + (gripTurn - yk) * smooth(4, 14, ax); v.v += a * h; const skid = hand && ax > 5 ? -v.r * 1.4 : 0; v.vy += (skid - v.vy) * Math.min(1, 6 * h); if (hand && ax > 5) slide = .3;
    }
    if (!gas && !v.air && Math.abs(v.v) < .16 && (brake < .02 || hand || v.brk > 0)) v.v = 0; if (hand && Math.abs(v.v) < .3) v.v = 0;
    v.a = wrap(v.a + v.r * h); const s = Math.sin(v.a), c = Math.cos(v.a), ox = v.x, oz = v.z; let vx = s * v.v + c * v.vy, vz = c * v.v - s * v.vy; v.x += vx * h; v.z += vz * h; let hitAny = false;
    const bounce = (nx, nz, e, f, share = 1) => { const into = vx * nx + vz * nz; if (into >= 0) return 0; const tx = vx - into * nx, tz = vz - into * nz, rub = Math.max(0, 1 - .35 * -into / (Math.hypot(tx, tz) + 1)); vx = tx * rub - into * e * nx * share + into * nx * (1 - share); vz = tz * rub - into * e * nz * share + into * nz * (1 - share); if (f) { const arm = (nx * c - nz * s) * f; v.r += clamp(arm * -into * .55, -2.5, 2.5) * share; } hitAny = true; return -into; };
    for (const f of S.hit) { const p = { x: v.x + s * f, z: v.z + c * f }, px = p.x, pz = p.z, w = W.resolve(p, S.r); if (w) { v.x += p.x - px; v.z += p.z - pz; hard = Math.max(hard, bounce(w[0], w[1], .18, f)); } }
    for (const o of env.solid()) if (o !== v) { const dx = v.x - o.x, dz = v.z - o.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue; const so = Math.sin(o.a), co = Math.cos(o.a); // two capsules: the nearest points along both lengths
      let best = 9, bx, bz, bf; for (const f of S.hit) for (const g of o.spec.hit) { const ex = dx + s * f - so * g, ez = dz + c * f - co * g, d = Math.hypot(ex, ez); if (d < best) { best = d; bx = ex; bz = ez; bf = f; } } const R = S.r + o.spec.r - .08; if (best >= R || best < .01) continue;
      const nx = bx / best, nz = bz / best, M = o.spec.m / (o.spec.m + S.m), ov = o.v || 0, ovx = so * ov + (o.kx || 0), ovz = co * ov + (o.kz || 0); v.x += nx * (R - best) * M; v.z += nz * (R - best) * M; o.x -= nx * (R - best) * (1 - M); o.z -= nz * (R - best) * (1 - M);
      vx -= ovx; vz -= ovz; const k = bounce(nx, nz, .22, bf, M); vx += ovx; vz += ovz; if (k > .4) { o.kx = clamp((o.kx || 0) - nx * k * 1.2 * (1 - M), -14, 14); o.kz = clamp((o.kz || 0) - nz * k * 1.2 * (1 - M), -14, 14); o.kr = clamp((o.kr || 0) + (nx * co - nz * so) * k * .25 * (1 - M), -3, 3); if (o.bot) o.v *= .4; } hard = Math.max(hard, k * M); env.bump?.(o, k); }
    if (hitAny) { v.v = clamp(vx * s + vz * c, -S.rev * 1.5, (v.boost ? S.max * 1.35 : S.max) * 1.2); v.vy = clamp(vx * c - vz * s, -12, 12); if (!car) v.vy *= .3; }
    const M3 = W.dung, hi = M3 && !v.air && M3.lid(v.x, v.z, v.y, v.y, .4, 1.3) !== null && M3.lid(ox, oz, v.y, v.y, .4, 1.3) === null; if (hi || W.height(v.x, v.z) < .05 || !W.within(v.x, v.z)) { v.x = ox; v.z = oz; hard = Math.max(hard, Math.abs(v.v) * .5); v.v *= -.2; v.vy = v.r = 0; break; }
  }
  v.acc = (v.acc || 0) + ((v.v - x0) / Math.max(dt, .001) - (v.acc || 0)) * ease(14, dt); v.slide = v.air ? 0 : slide; ride(v, dt, W);
  for (const [i, w] of v.wheels.entries()) { const locked = hand && Math.abs(v.v) > 1 && (car ? i > 1 : i === 1), spin = gas > .9 && Math.abs(v.v) < 4 && (car ? S.acc > 7 && i > 1 : false) ? 9 : 0; if (!locked) w.rotation.x += (v.v + spin) * dt / v.wr; }
  if (car) for (const f of v.front) f.rotation.y = v.st; else v.fork.rotation.y = clamp(v.st * 1.25 / (1 + Math.abs(v.v) * .02), -.72, .72); if (hard > 1.2) env.crash?.(v, hard); return v;
}

// Wheels follow the ground, the body hangs on springs above them; over a crest everything flies.
export function ride(v, dt, W, now) {
  const s = Math.sin(v.a), c = Math.cos(v.a), S = v.spec, H = S.half, car = v.kind === 'car', T = (f, r) => { const x = v.x + s * f + c * r, z = v.z + c * f - s * r, t = W.top(x, z); return W.dung ? (now && W.dung.lid(x, z, t, t, .35)) || W.dung.stand(x, z, now ? t : v.y, t, .35) : t; }, Y = car ? [T(H, -.75), T(H, .75), T(-H, -.75), T(-H, .75)] : [T(H, 0), T(-H, 0)], F = car ? (Y[0] + Y[1]) / 2 : Y[0], B = car ? (Y[2] + Y[3]) / 2 : Y[1], g = (F + B) / 2; if (now || Math.abs(g - v.y) > 6) { v.y = g; v.up = 0; v.air = false; v.gy = g; }
  const was = v.up || 0, rise = clamp((g - (v.gy ?? g)) / Math.max(dt, .001), -9, 9); v.gy = g; v.up = v.air ? was - G9 * dt : was;
  if (v.air) { v.y += v.up * dt; if (v.y <= g) { v.dip = (v.dip || 0) + Math.min(0, v.up - rise) * .8; v.y = g; v.air = false; v.land = Math.max(0, rise - v.up); v.up = rise; } }
  else { const next = v.y + (was - G9 * dt) * dt; if (next > g + .05 && was > .8) { v.air = true; v.y = next; } else { const k = ease(26, dt), y = v.y + (g - v.y) * k; const u = clamp((y - v.y) / Math.max(dt, .001), -9, 9); v.dip = (v.dip || 0) - (u - was) * .55; v.up = u; v.y = y; } }
  const R = v.root; R.position.set(v.x, v.y, v.z); R.rotation.order = 'YXZ'; R.rotation.y = v.a; const k = now ? 1 : ease(v.air ? 2 : 20, dt), pit = v.air ? clamp(-Math.atan2(v.up, Math.abs(v.v) + 3) * .6, -.4, .4) : -Math.atan2(F - B, H * 2), rol = car && !v.air ? Math.atan2((Y[1] + Y[3] - Y[0] - Y[2]) / 2, 1.5) : 0; R.rotation.x += (pit - R.rotation.x) * k; R.rotation.z += (rol - R.rotation.z) * k; if (now) return;
  const soft = S.soft || 1, w2 = (car ? 95 : 150) / soft, d = (car ? 9.5 : 12); v.sag ??= 0; v.dip = clamp(v.dip || 0, -2.6, 2.6); const m = Math.max(1, Math.ceil(dt * 90)), h = dt / m, nose = clamp(-(v.acc || 0) * (car ? .0085 : .011) * soft, -.09, .11), roll = car ? clamp(v.r * v.v * .0095 * soft, -.11, .11) : 0; v.px ??= 0; v.dpx ??= 0; v.rx ??= 0; v.drx ??= 0;
  for (let i = 0; i < m; i++) { v.dip += (-w2 * v.sag - d * v.dip) * h; v.sag += v.dip * h; v.dpx += (110 * (nose - v.px) - 10 * v.dpx) * h; v.px += v.dpx * h; v.drx += (90 * (roll - v.rx) - 9 * v.drx) * h; v.rx += v.drx * h; } v.sag = clamp(v.sag, car ? -.12 : -.09, .1);
  v.lean.position.y = v.sag; v.lean.rotation.x = v.px; v.lean.rotation.z = car ? v.rx : v.tilt = -v.phi + (Math.abs(v.v) < .6 ? .06 : 0); if (car && v.hubs) v.hubs.forEach((h, i) => { const flat = v.y + (i < 2 ? 1 : -1) * (F - B) / 2 + (i & 1 ? 1 : -1) * Math.sin(rol) * .75; h.position.y = v.wr + clamp(v.air ? -.1 : Y[i] - flat, -.1, .1); });
}
// A vehicle somebody ran into slides, turns and comes to rest.
export function shove(o, dt, W) { if (!o.kx && !o.kz && !o.kr) return false; const l = Math.hypot(o.kx, o.kz), k = Math.max(0, 1 - (7 * dt) / (l || 1e-6)); o.x += o.kx * dt; o.z += o.kz * dt; o.a += (o.kr || 0) * dt; o.kx *= k; o.kz *= k; o.kr = (o.kr || 0) * Math.exp(-4 * dt); const p = { x: o.x, z: o.z }; if (W.resolve(p, o.spec.r)) { o.kx *= .3; o.kz *= .3; } o.x = p.x; o.z = p.z; if (l < .08) o.kx = o.kz = o.kr = 0; return true; }
