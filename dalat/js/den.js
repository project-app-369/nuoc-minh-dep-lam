// Traffic lights: where they stand, what they show and who has to stop. Everybody reads the shared clock, so all players see the same light.
import * as THREE from 'three';
import { now, gameTime } from './gio.js';
import { SEEN, GUESS } from './den-at.js';

const FEET = new Set(['footway', 'path', 'steps', 'pedestrian', 'service']), MAIN = new Set(['trunk', 'primary', 'secondary', 'tertiary']), T0 = 4, T1 = 3.8, YEL = 1.2, ALL = .25, /* red lasts 5 or 6 seconds (Thái, 27/12/2026) */ ROUND = T0 + T1 + 2 * (YEL + ALL), ON = { r: '#ff3a24', y: '#ffb52e', g: '#2be07a' }, OFF = { r: '#3a1512', y: '#3a2a10', g: '#10301f' };
export class Lights {
  constructor(world, nav) {
    this.W = world; this.N = nav; this.list = []; this.at = new Map(); for (const [L, sure] of [[SEEN, 1], [GUESS, 0]]) for (const p of L) { const J = this.plan(p[0], p[1], sure); if (J) { J.id = this.list.push(J) - 1; for (const a of J.arms) { a.J = J; if (a.pole) { const k = world.ck(a.pole[0], a.pole[1]); (this.at.get(k) || this.at.set(k, []).get(k)).push(a); } const z = world.ck(...a.zebra); (this.at.get('z' + z) || this.at.set('z' + z, []).get('z' + z)).push(a); } } }
    world.lights = this; this.near = []; this.tk = 0; this.sec = -1;
  }
  plan(x, z, sure) { // the streets that meet here, which of them go together, and where each one stops
    const N = this.N, S = []; for (let n = 0; n < N.X.length; n++) if (Math.abs(N.X[n] - x) < 30 && Math.abs(N.Z[n] - z) < 30) { const L = N.E[n].filter(e => !FEET.has(e[2].k)); if (L.length > 2 && L.some(e => MAIN.has(e[2].k))) S.push(n); }
    if (!S.length) return null; const cx = S.reduce((s, n) => s + N.X[n], 0) / S.length, cz = S.reduce((s, n) => s + N.Z[n], 0) / S.length, C = S.filter(n => Math.hypot(N.X[n] - cx, N.Z[n] - cz) < 26); if (this.list.some(J => Math.hypot(J.x - cx, J.z - cz) < 45)) return null;
    const arms = []; for (const n of C) for (const [m, , r, dir] of N.E[n]) {
      if (FEET.has(r.k) || r.w < 4 || C.includes(m)) continue; if (/^vòng xoay/i.test(r.n || '')) return null; /* a roundabout works without lights */ let inner = false, a = n, b = m, l = 0; const P = [[N.X[n], N.Z[n]]]; while (l < 24) { if (C.includes(b)) { inner = true; break; } P.push([N.X[b], N.Z[b]]); l += Math.hypot(N.X[b] - N.X[a], N.Z[b] - N.Z[a]); const e = N.E[b].find(e => e[2] === r && e[0] !== a); if (!e) break; a = b; b = e[0]; } if (inner || l < 12) continue;
      let q = P.at(-1), left = 20; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d >= left) { q = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * left / d, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * left / d]; break; } left -= d; }
      const k = Math.hypot(q[0] - P[0][0], q[1] - P[0][1]) || 1; arms.push({ n, r, x: P[0][0], z: P[0][1], dx: (P[0][0] - q[0]) / k, dz: (P[0][1] - q[1]) / k, in: !(r.o && dir > 0), len: k }); // dx, dz: the way in
    }
    if (arms.length < 3) return null; const big = arms.reduce((b, a) => a.r.w * (MAIN.has(a.r.k) ? 2 : 1) > b.r.w * (MAIN.has(b.r.k) ? 2 : 1) ? a : b); for (const a of arms) { a.ph = Math.abs(a.dx * big.dz - a.dz * big.dx) > .7 ? 1 : 0; } if (!arms.some(a => a.ph) || !arms.some(a => a.ph && a.in) || !arms.some(a => !a.ph && a.in)) return null;
    for (const a of arms) { let w = 3; for (const b of arms) if (b.ph !== a.ph) { const f = -((b.x - a.x) * a.dx + (b.z - a.z) * a.dz); if (f > -b.r.w && Math.abs(f) < 24) w = Math.max(w, f + b.r.w / 2 / Math.max(.7, Math.abs(a.dx * b.dz - a.dz * b.dx))); } a.back = Math.min(a.len + 6, w + 4.9); const at = (f, s) => [a.x - a.dx * f - a.dz * s, a.z - a.dz * f + a.dx * s]; a.stop = at(a.back, 0); a.zebra = at(a.back - 2.6, 0); a.a = Math.atan2(a.dx, a.dz); if (a.in && a.r.w >= 5) a.pole = [...at(a.back - .5, a.r.w / 2 + .6), a]; } // s > 0: the right-hand side
    return { x: cx, z: cz, arms, sure, r: Math.max(...arms.map(a => a.back)), off: Math.abs(Math.round(cx * 7 + cz * 3)) % ROUND };
  }
  get asleep() { const h = gameTime().h; return h >= 23 || h < 5; } // late at night only the amber one blinks
  show(J, ph, t = now() / 1000) { // [colour, seconds left]
    if (this.asleep) return ['n', 0]; let s = (t + J.off) % ROUND; if (ph) s = (s - T0 - YEL - ALL + ROUND) % ROUND; const g = ph ? T1 : T0; return s < g ? ['g', g - s] : s < g + YEL ? ['y', g + YEL - s] : ['r', ROUND - s];
  }
  held(ph) { return ROUND - (ph ? T1 : T0) - YEL; } // how long the red lasts
  ahead(o, far = 45) { // the stop line this vehicle is heading for: { a, d } with d in metres from its nose
    const s = Math.sin(o.a), c = Math.cos(o.a), nose = (o.spec?.half || 1) + (o.spec?.long || 0) + .7; let b = null; for (const J of this.near) { if (Math.abs(J.x - o.x) > far + 40 || Math.abs(J.z - o.z) > far + 40) continue; for (const a of J.arms) { if (!a.in || a.dx * s + a.dz * c < .7) continue; const ex = a.stop[0] - o.x, ez = a.stop[1] - o.z, d = ex * a.dx + ez * a.dz - nose, w = ex * a.dz - ez * a.dx; if (d < -2.2 || d > far || w > a.r.w / 2 + (d < 12 ? 1.6 : .4) || w < (a.r.o ? -a.r.w / 2 - 1.6 : -1)) continue; if (!b || d < b.d) b = { a, d }; } } return b;
  }
  limit(o) { // how fast it may go because of the light: 99 when it is free
    const q = this.ahead(o); if (!q) return 99; const [c] = this.show(q.a.J, q.a.ph); if (c === 'g' || c === 'n') return 99; const v = Math.max(0, o.v || 0); if (q.d < -.9 || c === 'y' && q.d < v * v / 7 + .4) return 99; return q.d < .35 ? 0 : Math.min((q.d - .2) * .9 + .15, Math.sqrt(5.4 * Math.max(0, q.d - .2))); // braking gently all the way (2.7 m/s²), not late and hard
  }
  foot(J, ph) { const [c, l] = this.show(J, ph); return c === 'n' || c === 'r' && l > this.held(ph) - 2 && l < this.held(ph) - .3; } // people cross this street while its traffic is held
  crossing(n) { return this.byNode ??= new Map(this.list.flatMap(J => J.arms.map(a => [a.n, J]))), this.byNode.get(n); }
  // ---------- what one sees ----------
  build(scene) {
    const g = new THREE.CircleGeometry(.112, 14), m = this.lamps = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), 240); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color()); m.frustumCulled = false; m.count = 0; scene.add(m);
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const k = c.getContext('2d'); k.fillStyle = '#0b0d0e'; k.fillRect(0, 0, 512, 64); k.fillStyle = '#fff'; k.font = '700 58px "Courier New", monospace'; k.textAlign = 'center'; k.textBaseline = 'middle'; for (let i = 0; i < 10; i++) k.fillText(i, i * 51.2 + 25.6, 35); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.PlaneGeometry(.2, .3), M = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); this.dig = new THREE.InstancedBufferAttribute(new Float32Array(80), 1).setUsage(THREE.DynamicDrawUsage); p.setAttribute('dig', this.dig); M.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dig;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + dig) * .1, uv.y);'); }; const d = this.count = new THREE.InstancedMesh(p, M, 80); d.setColorAt(0, new THREE.Color()); d.frustumCulled = false; d.count = 0; scene.add(d);
  }
  tick(dt, x, z) {
    this.x = x; this.z = z;    if ((this.tk -= dt) < 0) { this.tk = 1; const L = this.list.filter(J => Math.abs(J.x - x) < 260 && Math.abs(J.z - z) < 260), k = L.map(J => J.id).join(); this.near = L; if (k !== this.key) { this.key = k; this.sec = -1; } }
    if (!this.lamps) return; const t = now() / 1000, sec = Math.floor(t * 2); if (sec === this.sec) return; this.sec = sec; this.draw(t);
  }
  draw(t) {
    const m = this.lamps, d = this.count, M = this._m ??= new THREE.Matrix4(), R = this._r ??= new THREE.Matrix4(), col = this._c ??= new THREE.Color(); let n = 0, q = 0; for (const J of this.near) if (Math.abs(J.x - this.x) < 170 && Math.abs(J.z - this.z) < 170) for (const a of J.arms) {
      const P = a.pole; if (!P?.[3]) continue; const [c, left] = this.show(J, a.ph, t); R.makeRotationY(P[3][3]); const s = P[3][4] || 1, put = (I, i, x, y, z) => { M.copy(R); const e = M.elements; M.setPosition(P[3][0] + (e[0] * x + e[8] * z) * s, P[3][1] + y * s, P[3][2] + (e[2] * x + e[10] * z) * s); I.setMatrixAt(i, M); };
      for (const [x, y] of [[0, 3.3], [-3.1, 5.15]]) for (const [k, u] of [['r', .31], ['y', 0], ['g', -.31]]) { if (n >= 240) break; put(m, n, x, y + u, .29); m.setColorAt(n++, col.set(c === k || c === 'n' && k === 'y' && Math.floor(t) % 2 ? ON[k] : OFF[k])); }
      if (c !== 'n') { const v = Math.min(99, Math.ceil(left)); for (const [k, x] of [[Math.floor(v / 10), -.1], [v % 10, .1]]) { if (q >= 80) break; put(d, q, x, 2.55, .28); this.dig.array[q] = k; d.setColorAt(q++, col.set(ON[c])); } }
    }
    m.count = n; d.count = q; for (const o of [m, d]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } this.dig.needsUpdate = true;
  }
}
