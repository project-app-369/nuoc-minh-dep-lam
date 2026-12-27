// Small mesh builder: collects coloured quads and turns them into one BufferGeometry.
import * as THREE from 'three';

// While DRY.on nothing is drawn: a model runs only for its walls, doors and signs (js/lod.js). DRY.mute: the other way round.
export const DRY = { on: false, mute: false }, REG = [];
const ghost = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? undefined : ghost, set: () => true, apply: () => ghost });
export const shape = f => (...a) => DRY.on ? ghost : f(...a); // for the little helpers that make three.js shapes

export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.l = []; this.L = 0; }
  get empty() { return this.i.length === 0; }

  // a, b, c, d run counter-clockwise when seen from outside. su, sv: how often the texture repeats.
  quad(a, b, c, d, col, su = 1, sv = 1) {
    if (DRY.on) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = this.p.length / 3;
    this.p.push(...a, ...b, ...c, ...d);
    for (let q = 0; q < 4; q++) { this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2]); this.l.push(this.L); }
    this.u.push(0, 0, su, 0, su, sv, 0, sv);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tri(a, b, c, col, su = 1, sv = 1) {
    if (DRY.on) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    const k = this.p.length / 3;
    this.p.push(...a, ...b, ...c);
    for (let q = 0; q < 3; q++) { this.n.push(nx / l, ny / l, nz / l); this.c.push(col[0], col[1], col[2]); this.l.push(this.L); }
    this.u.push(0, 0, su, 0, su / 2, sv);
    this.i.push(k, k + 1, k + 2);
  }
  // Box standing at (x, y, z), turned by angle a; w runs sideways, d runs towards the front.
  box(x, y, z, w, h, d, a, col, bottom = false) {
    if (DRY.on) return;
    const fx = Math.sin(a), fz = Math.cos(a), rx = fz, rz = -fx;
    const P = (u, v, t) => [x + rx * u + fx * v, t, z + rz * u + fz * v];
    const R = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
    for (let i = 0; i < 4; i++) {
      const p = R[i], q = R[(i + 1) % 4];
      this.quad(P(q[0], q[1], y), P(p[0], p[1], y), P(p[0], p[1], y + h), P(q[0], q[1], y + h), col);
    }
    const T = y + h;
    this.quad(P(-w / 2, d / 2, T), P(w / 2, d / 2, T), P(w / 2, -d / 2, T), P(-w / 2, -d / 2, T), col);
    if (bottom) this.quad(P(-w / 2, -d / 2, y), P(w / 2, -d / 2, y), P(w / 2, d / 2, y), P(-w / 2, d / 2, y), col);
  }
  // Pitched roof. hip = 0 gives a gable, 1 a full hip.
  roof(x, y, z, w, h, d, a, col, hip = 0, over = .4, tex = 0) {
    if (DRY.on) return;
    const fx = Math.sin(a), fz = Math.cos(a), rx = fz, rz = -fx;
    const P = (u, t, v) => [x + rx * u + fx * v, t, z + rz * u + fz * v];
    const W = w / 2 + over, D = d / 2 + over, r = Math.max(0, D - hip * Math.min(W, D) );
    const A = P(-W, y, -D), B = P(W, y, -D), C = P(W, y, D), E = P(-W, y, D), F = P(0, y + h, -r), G = P(0, y + h, r);
    const su = tex ? d / tex : 1, sv = tex ? Math.hypot(W, h) / tex : 1; this.quad(C, B, F, G, col, su, sv); this.quad(A, E, G, F, col, su, sv);
    this.tri(E, C, G, col, tex ? w / tex : 1, sv); this.tri(B, A, F, col, tex ? w / tex : 1, sv);
  }
  // Merges any three.js geometry in, with a matrix and one colour.
  add(g, m, col) {
    if (DRY.on) return this;
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, k = this.p.length / 3;
    for (let q = 0; q < P.length; q++) { this.p.push(P[q]); this.n.push(N[q]); }
    for (let q = 0; q < P.length / 3; q++) { this.u.push(.5, .5); this.c.push(col[0], col[1], col[2]); this.l.push(this.L); this.i.push(k + q); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('layer', new THREE.Uint8BufferAttribute(this.l, 1));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}

// Draws into a shared Geo with one wall texture layer.
export class View {
  constructor(g, layer) { this.g = g; this.layer = layer; }
  quad(...a) { this.g.L = this.layer; this.g.quad(...a); }
  tri(...a) { this.g.L = this.layer; this.g.tri(...a); }
  box(...a) { this.g.L = this.layer; this.g.box(...a); }
  roof(...a) { this.g.L = this.layer; this.g.roof(...a); }
  add(...a) { this.g.L = this.layer; this.g.add(...a); return this; }
}
const cache = {};
export const rgb = hex => cache[hex] ??= new THREE.Color(hex).toArray();
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export function rng(seed) {
  const f = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.at = s => s === undefined ? seed : seed = s; if (REG.open) REG.push(f); return f;
}
