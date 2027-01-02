// The figure of Christ the King on Núi Nhỏ: about 28 m above its base, arms 18.4 m from finger tip to finger tip, grey-white concrete.
// Sizes and the scene on the front of the base from Wikipedia and the press; folds, face, hair and the side reliefs are our own modelling.
import * as THREE from 'three';
import { at, rgb } from './geo.js';

const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => (t = clamp(t), t * t * (3 - 2 * t)), bell = (v, s) => Math.exp(-v * v / (2 * s * s)), ridge = a => Math.pow(.5 + .5 * Math.cos(a), 1.7);
const lerp = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const a = L[i - 1], b = L[i], k = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); };
// a cloth-like sheet of nu by nv squares; f(u, v) gives the point; `ring` joins its two ends
function sheet(nu, nv, f, ring = true, flip = false) {
  const p = [], ix = [], n = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(ring && i === nu ? 0 : i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * n + i; if (flip) ix.push(a, a + n + 1, a + 1, a, a + n, a + n + 1); else ix.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
  if (ring) { const N = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j <= nv; j++) { const a = j * n, b = a + nu; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
const BODY = [[0, 3.75, 2.95], [3, 3.5, 2.75], [8, 3.1, 2.4], [13, 2.85, 2.15], [16.4, 2.6, 1.95], [19, 2.85, 2.1], [22, 3.2, 2.1], [23.8, 3.05, 1.85], [24.9, 2.3, 1.5], [25.7, 1.25, 1.15], [26.4, .9, .95]];

// p(geometry, place, colour) adds a part, in metres from the middle of the top of the base; z looks out to sea
export function figure(p) {
  const I = rgb('#f3efe4'), H = rgb('#e6dfcf'), S = rgb('#e0d8c6'), D = rgb('#a79d88'), O = at(0, 0, 0);
  // the long robe, its folds deepest at the hem and gathered at the belt
  p(sheet(112, 26, (u, v) => { const a = u * TAU, h = v * 26.4, [rx, rz] = lerp(BODY, h), q = a * 15 + Math.sin(a * 3) * 1.3 + Math.sin(h * .16 + a) * .5, k = h < 16.4 ? .07 + .3 * Math.pow(1 - h / 16.4, .7) : .07 * (1 - ease((h - 21) / 4)), r = k * (ridge(q) - .4); return [Math.sin(a) * (rx + r), h, Math.cos(a) * (rz + r)]; }), O, I);
  p(new THREE.CylinderGeometry(1, 1, .5, 40).scale(2.72, 1, 2.07), at(0, 16.5, 0), H); // the belt, and its loose end
  for (const e of [-1, 1]) p(new THREE.CapsuleGeometry(.16, 4.6, 3, 8), at(.5 + e * .24, 13.7, 2.28, -.05, 0, e * .04), H);
  // the mantle: over the left shoulder, across the back, under the right arm and up to the left again
  const top = [[-PI, 24], [-2.5, 20], [-1.9, 16], [-1.2, 15.2], [-.3, 17.6], [.5, 21.6], [1, 24.3], [1.6, 24.9], [2.3, 24.8], [PI, 24]], low = [[-PI, 2.6], [-2, 4.6], [-1.2, 7.4], [-.3, 9.4], [.5, 6.6], [1.1, 3.6], [1.8, 2.4], [PI, 2.6]];
  p(sheet(120, 30, (u, v) => { const a = (u * 2 - 1) * PI, t = lerp(top, a)[0], b = lerp(low, a)[0], h = t + (b - t) * v, [rx, rz] = lerp(BODY, h), q = v * 30 + Math.sin(a * 1.5) * 3.2, front = bell(a - .1, 1.1), rim = Math.sin(PI * clamp(v * 1.02 + .03)) ** .35, r = .34 + .12 * rim + .3 * rim * (front * ridge(q) + (1 - front) * ridge(a * 11 + v * 1.5)) + (v > .97 ? -.05 : 0) + (v < .02 ? -.14 : 0); return [Math.sin(a) * (rx + r), h, Math.cos(a) * (rz + r)]; }, true, true), O, H);
  // wide sleeves that hang from the lower arm, and the open hands
  for (const e of [-1, 1]) {
    const arm = (u, v) => { const a = u * TAU * e, x = 1.9 + v * 5.3, s = Math.sin(a), c = Math.cos(a), R = 1.28 - v * .5, hang = s < 0 ? 1 + v * v * 3.1 + .22 * v * ridge(c * 7 + v * 5) : 1, f = .09 * ridge(v * 17 + s * 2.4) * (.3 + v); return [e * (x + (s < 0 ? -s * v * .35 : 0)), 23.75 + .1 * v + s * R * hang + f, c * (R + f) * (s < 0 ? 1 - .5 * s * s * v : 1)]; };
    p(sheet(44, 20, arm, true, true), O, I);
    for (const back of [false, true]) p(sheet(44, 3, (u, v) => { const q = arm(u, 1), k = 1 - v * .55; return [q[0] - e * v * 1.1, 23.85 + (q[1] - 23.85) * k, q[2] * k]; }, true, back), O, D); // the shade inside the cuff
    p(new THREE.CylinderGeometry(.34, .44, 1.9, 12).rotateZ(-e * PI / 2), at(e * 6.9, 23.85, 0), I);
    p(new THREE.SphereGeometry(.52, 14, 10), at(e * 8.05, 23.86, .02, 0, 0, 0, 1.1, .92, .42), I);
    for (let f = 0; f < 4; f++) for (let j = 0; j < 2; j++) p(new THREE.CapsuleGeometry(.115 - j * .015, .3, 3, 7).rotateZ(PI / 2), at(e * (8.55 + j * .3 - Math.abs(f - 1.3) * .05), 24.18 - f * .21 + (1.5 - f) * .035 * j, .05 + j * .07, 0, -e * .22 * j, e * (1.5 - f) * .07), I);
    p(new THREE.CapsuleGeometry(.12, .5, 3, 7), at(e * 8.1, 24.42, .16, .2, 0, -e * .75), I); p(new THREE.SphereGeometry(.07, 7, 5), at(e * 8.08, 23.86, .25), D);
    // feet under the hem
    p(new THREE.CapsuleGeometry(.42, 1.1, 4, 12).rotateX(PI / 2), at(e * .85, .3, 3.1, .08, e * .18), I); for (let t = 0; t < 5; t++) p(new THREE.SphereGeometry(.17 - t * .017, 7, 5), at(e * (.66 + t * .2), .2, 4.08 - t * .1), I);
  }
  // head: an egg shape pushed out and in to make brow, eyes, nose, mouth and beard
  p(new THREE.CylinderGeometry(.72, .95, 1.8, 18), at(0, 26.5, -.05), I);
  p(sheet(64, 46, (u, v) => { const s = u * 2 - 1, a = PI * (.38 * s + .62 * s * s * s), b = (v - .5) * PI, cb = Math.cos(b), A = Math.abs(a), X = Math.sin(a) * cb, Y = Math.sin(b), Z = Math.cos(a) * (Math.cos(a) > 0 && b < 0 ? Math.pow(Math.max(cb, 0), 1 - .62 * Math.cos(a)) : cb);
    let r = .36 * bell(a, .1 + .05 * clamp(.2 - b)) * bell(b + .1, .19) + .1 * bell(b - .25, .07) * bell(A - .32, .2) - .06 * bell(A - .36, .14) * bell(b - .08, .1) + .05 * bell(A - .4, .22) * bell(b + .12, .12) ;
    r += (.16 + .05 * Math.cos(a * 26 + b * 7)) * bell(a, .6) * bell(b + 1.02, .2) + .07 * (1 + .6 * Math.cos(a * 30 + b * 20)) * bell(A - .8, .2) * bell(b + .6, .26);
    return [X * (1.22 + r * .9), 28.55 + Y * (1.8 + r * .55), .12 + Z * (1.42 + r)]; }), O, I);
  for (const e of [-1, 1]) p(new THREE.SphereGeometry(.14, 12, 8), at(e * .43, 28.77, 1.3, 0, 0, 0, 1.5, .62, .7), I);
  for (const [y, w, t, c] of [[27.86, .3, .05, I], [27.74, .26, .07, I], [27.8, .3, .025, D]]) p(new THREE.CapsuleGeometry(t, w, 3, 8).rotateZ(PI / 2), at(0, y, c === D ? 1.5 : 1.49), c); // lips
  for (const e of [-1, 1]) { p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.03, 28.06, 1.53], [.24, 28, 1.5], [.46, 27.84, 1.38], [.62, 27.58, 1.2]].map(q => new THREE.Vector3(q[0] * e, q[1], q[2]))), 10, .1, 7), O, S); p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.2, 29, 1.45], [.42, 29.06, 1.4], [.7, 28.94, 1.17]].map(q => new THREE.Vector3(q[0] * e, q[1], q[2]))), 8, .05, 6), O, I); }
  for (let k = 0; k < 2; k++) for (let i = -8; i <= 8; i++) { const t = i / 8, a = t * 1.35, l = (1.25 - .55 * t * t) * (k ? .72 : 1), y = 27.2 + .75 * t * t + k * .22; p(new THREE.ConeGeometry(.17, l, 6), at(Math.sin(a) * 1.02, y - l * .2, .1 + Math.cos(a) * (1.18 + k * .06), PI - .1, 0, t * .12), S); } // the beard, in locks along the jaw
  // long hair, parted in the middle, falling on the shoulders
  const HAIR = [[0, 30.56, .02, 0], [.1, 30.44, .62, 0], [.2, 30.1, 1.02, .22], [.34, 29.4, 1.36, .62], [.55, 28.2, 1.5, .84], [.75, 26.9, 1.6, .84], [.9, 26, 1.95, .9], [1, 25.25, 1.75, 1.05]];
  p(sheet(84, 24, (u, v) => { const [y, r, o] = lerp(HAIR, v), a = o + (TAU - 2 * o) * u, edge = Math.sin(PI * u) ** .25, k = .1 * ridge(a * 15 + Math.sin(v * 9 + a) * 1.5) * clamp(v * 5) - .24 * (1 - edge); return [Math.sin(a) * (r + k) * .97, y + (v < .3 ? -.1 * bell(Math.sin(a), .12) : 0), -.12 + Math.cos(a) * (r + k) * (v > .7 ? .85 : 1)]; }, false, true), O, S);
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1, 29.3, .75 - i * .1], [1.25 + i * .1, 28.2, .7 - i * .2], [1.18 + i * .16, 27, .68 - i * .2], [1.5 + i * .15, 26, .85 - i * .2], [1.34 + i * .2, 25.1, 1.2 - i * .25]].map(q => new THREE.Vector3(q[0] * e, q[1], q[2]))), 14, .15, 6), O, S);
  // the halo: a ring with long and short rays
  const G = rgb('#efe2b8'); p(new THREE.TorusGeometry(2.15, .1, 6, 40), at(0, 28.9, -.85), G); for (let i = 0; i < 28; i++) { const a = i * TAU / 28, l = i % 2 ? .75 : 1.25; if (Math.cos(a) < -.72) continue; p(new THREE.ConeGeometry(.12, l, 4), at(Math.sin(a) * (2.2 + l / 2), 28.9 + Math.cos(a) * (2.2 + l / 2), -.85, 0, 0, -a), G); }
}

// reliefs on the other three sides of the base: q(geometry, place, colour), seen from the front side; the base is 12 m wide
export function reliefs(q) {
  const st = rgb('#cbbfa6'), rl = rgb('#f1ebdb'), man = (M, u, k, turn = 0, arm = 0) => { const m = t => M.clone().multiply(t); q(new THREE.CylinderGeometry(.17 * k, .36 * k, 1.5 * k, 9), m(at(u, 1.2 + .75 * k, .1, 0, turn, 0, 1, 1, .6)), rl); q(new THREE.SphereGeometry(.17 * k, 9, 7), m(at(u, 1.25 + 1.68 * k, .16)), rl); for (const e of [-1, 1]) q(new THREE.CapsuleGeometry(.07 * k, .55 * k, 3, 6), m(at(u + e * .3 * k, 1.2 + 1.2 * k, .22, 0, 0, e * (.5 + arm))), rl); };
  for (let s = 1; s < 4; s++) { const M = at(0, 0, 0, 0, s * PI / 2).multiply(at(0, 0, 6.02)), m = t => M.clone().multiply(t); q(new THREE.BoxGeometry(10.6, 2.7, .3), m(at(0, 2.4, 0)), st); q(new THREE.BoxGeometry(10.9, .16, .5), m(at(0, 3.8, 0)), rl); q(new THREE.BoxGeometry(10.9, .2, .5), m(at(0, 1.02, 0)), rl);
    if (s === 2) { man(M, -.75, 1.25, .3, .5); man(M, .9, 1, -.3, .7); q(new THREE.TorusGeometry(.13, .04, 5, 12), m(at(.1, 2.75, .3)), rl); q(new THREE.BoxGeometry(.06, .55, .06), m(at(.1, 2.4, .3)), rl); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) man(M, e * (2 + i * .85), .95 + (i % 2) * .08, 0, i % 3 * .2); } // the keys are given to Peter
    else for (let i = 0; i < 7; i++) { const u = (i - 3) * 1.4; if (i === 3) { q(new THREE.BoxGeometry(.2, 2, .2), m(at(u, 2.4, .2)), rl); q(new THREE.BoxGeometry(1.1, .2, .2), m(at(u, 2.85, .2)), rl); } else man(M, u, 1 + (i % 2) * .1, 0, (i % 3) * .3); } }
}
