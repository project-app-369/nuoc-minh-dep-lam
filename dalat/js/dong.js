// Thunderstorms: when lightning strikes, where, how far off, and how the wind comes in gusts. All of it follows the common clock, so everybody sees the same bolt.
// One soft flash at a time, never less than seven seconds apart, and none at all when the player has switched flashes off.
import * as THREE from 'three';
import { AIR } from './air.js';
import { now as time } from './gio.js';

const SLOT = 7, hash = (n, k) => { let x = Math.imul(n ^ k * 0x9e3779b1, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
export const strike = (n, rain) => hash(n, 11) < (rain > .75 ? .7 : rain > .35 ? .3 : 0) ? { a: hash(n, 12) * 6.283, d: 260 + hash(n, 13) ** 1.5 * 2800, at: hash(n, 14) * .3 } : null; // d: metres; at: how far into its seven seconds
export class Storm {
  constructor(A, sky) {
    this.A = A; this.sky = sky; this.last = -1; this.gust = 1;
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 6 * 64), 3)); this.bolt = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#f6f9ff', transparent: true, opacity: 0, fog: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.bolt.frustumCulled = false; this.bolt.visible = false; this.bolt.renderOrder = 1; sky.scene.add(this.bolt);
    const N = this.n = sky.coarse ? 22 : 40, leaf = new THREE.BufferGeometry(); leaf.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.09, .05, .015, 0, 0, 0, .1, -.05, .015, 0], 3)); leaf.setIndex([0, 2, 1, 0, 3, 2]); leaf.computeVertexNormals(); this.leaf = new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N); this.leaf.frustumCulled = false; this.leaf.visible = false; this.L = Array.from({ length: N }, (_, i) => { this.leaf.setColorAt(i, new THREE.Color(['#6d8f3a', '#a8893a', '#8a5a34', '#d8d2c0'][i % 4])); return { x: 0, y: -9, z: 0, r: Math.random() * 6, s: .8 + Math.random() * .9 }; }); sky.scene.add(this.leaf);
  }
  get on() { return !this.sky.calm && !this.sky.noFlash; } // one switch for every flash in the game: "Tắt hiệu ứng chớp"
  hush() { this.show = 0; this.bolt.visible = false; }
  draw(a, d, seed) { // a jagged ribbon from the clouds to the ground, seen from the side, with two or three branches
    const c = this.A.camera.position, far = Math.min(d, 900), k = far / d, x0 = c.x + Math.sin(a) * far, z0 = c.z + Math.cos(a) * far, sx = Math.cos(a), sz = -Math.sin(a), H = Math.max(150, Math.min(420, 760 * k + 120)), P = this.g.attributes.position; let n = 0, r = seed; const R = () => hash(r++, 3) - .5;
    const run = (u, y, len, w, slope, m) => { const dy = len / m; for (let i = 0; i < m && n < P.array.length / 3 - 6; i++) { const u2 = u + (R() * 1.5 + slope) * dy, y2 = y - dy, w2 = w * (1 - .55 * (i + 1) / m), p = (u, y) => [x0 + sx * u, y, z0 + sz * u]; for (const q of [p(u - w, y), p(u + w, y), p(u2 + w2, y2), p(u - w, y), p(u2 + w2, y2), p(u2 - w2, y2)]) P.setXYZ(n++, ...q); if (m > 14 && i > 3 && i < 13 && hash(r++, 5) < .26) run(u2, y2, len * .28, w * .45, R() * 2.2, 7); u = u2; y = y2; w = w2; } };
    run(0, H, H + 5, Math.max(1.4, far * .0045), R() * .4, 20); P.needsUpdate = true; this.g.setDrawRange(0, n); this.bolt.visible = true; this.show = .42;
  }
  tick(dt) {
    const y = this.sky, n = y.now, R = y.rage ?? n.rain, t = time() / 1000, G = this.A.G; this.t = (this.t || 0) + dt;
    this.gust = 1 + (n.wind - .2) * .62 * (Math.sin(t * .41) * .6 + Math.sin(t * .97 + 1.7) * .4 + Math.max(0, Math.sin(t * .19)) * .5); // strong wind comes in waves
    const k = Math.floor(t / SLOT); if (k !== this.last) { if (this.last >= 0) { const q = strike(k, R); if (q) this.next = { ...q, t: q.at * SLOT, k }; } this.last = k; }
    if (this.next && (this.next.t -= dt) <= 0) { const q = this.next; this.next = null; if (R > .3) { const near = Math.max(0, 1 - q.d / 3200); if (this.on && !G.room) { y.fl = .22 + .5 * near * near; if (G.mode !== 'title') this.draw(q.a, q.d, q.k); } this.A.sound.thunder?.(q.d / 343, .3 + .75 * near); } } // the light at once, the sound at 343 metres a second
    if (this.show > 0) { this.show -= dt; this.bolt.material.opacity = Math.max(0, this.show / .42) ** .8; if (this.show <= 0) this.bolt.visible = false; }
    const w = n.wind * this.gust, on = w > .62 && !G.room && G.mode !== 'title'; this.leaf.visible = on; if (!on) return; const me = G.ride || this.A.me, vx = -w * w * 9 - 1, vz = w * w * 5 + .5; // the same way the rain is driven
    this.L.forEach((o, i) => { const g = this.sky.W.top(o.x, o.z); o.x += vx * o.s * dt; o.z += vz * o.s * dt; o.r += dt * (5 + o.s * 4); o.y += (Math.sin(o.r * .7 + i) * 1.6 + .25) * dt; if (o.y < g + .06) o.y = g + .06; if (Math.hypot(o.x - me.x, o.z - me.z) > 17 || o.y > g + 5) { const u = Math.random() * 26 - 13, f = 6 + Math.random() * 9, l = Math.hypot(vx, vz); o.x = me.x - vx / l * f - vz / l * u; o.z = me.z - vz / l * f + vx / l * u; o.y = this.sky.W.top(o.x, o.z) + .1 + Math.random() * 2.6; } this.leaf.setMatrixAt(i, M.compose(V.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.r, o.r * .6 + i, o.r * .3)), S.setScalar(o.s))); }); this.leaf.instanceMatrix.needsUpdate = true;
  }
}
