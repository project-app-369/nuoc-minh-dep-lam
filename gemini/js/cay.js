// Đà Lạt's big trees: pines with tiers of drooping boughs and mai anh đào with airy heads of blossom.
// Colours are shades of white: the instance colour of each tree gives the hue. Used by core/locality-world.js.
import * as THREE from 'three';
import { Geo, at, rng } from './geo.js';

const grey = v => [v, v, v];
const both = (g, a, b, c, col, under = col) => { g.tri(a, b, c, col); g.tri(c, b, a, under); };

// a pine: about 90 triangles, 9 m high at scale 1, standing on y = 0. Two or three shapes keep a wood from looking stamped
export function pineGeometry(k) {
  const g = new Geo(), R = rng(31 + k * 17), top = 9.4 + R() * .6, low = 2.6 + k * .9, tiers = 6;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1), y = low + (top - low - 1.3) * f, r = (2.6 - 1.85 * f) * (.86 + R() * .28), n = t > 3 ? 5 : 7, turn = R() * 6.28, lean = [(R() - .5) * .3, (R() - .5) * .3];
    const crown = [lean[0], y + 1.35 - .4 * f + R() * .2, lean[1]], rim = [];
    for (let i = 0; i < n * 2; i++) { const a = turn + i * Math.PI / n, out = i % 2 ? r * .52 : r * (.85 + R() * .3); rim.push([Math.cos(a) * out + lean[0], y + (i % 2 ? .22 : -.28 - R() * .18), Math.sin(a) * out + lean[1]]); }
    for (let i = 0; i < n * 2; i++) { const j = (i + 1) % (n * 2); g.tri(crown, rim[j], rim[i], grey(i % 2 ? .78 + .34 * f : 1 + .3 * f)); }
    for (let i = 0; i < n * 2; i += 2) g.tri([lean[0], y + .25, lean[1]], rim[i], rim[(i + 2) % (n * 2)], grey(1.15));
  }
  const tip = [0, top + .35, 0];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566, b = a + 1.2566; g.tri(tip, [Math.cos(b) * .38, top - .9, Math.sin(b) * .38], [Math.cos(a) * .38, top - .9, Math.sin(a) * .38], grey(1.32)); }
  return g.build();
}
export function pineTrunk() {
  return new Geo().add(new THREE.CylinderGeometry(.13, .28, 6.4, 5, 1, true), at(0, 3.2, 0), grey(1)).build();
}

// mai anh đào: a short dark trunk that forks, and a wide open head. Blossom = clumps of loose petals around a small heart
export function cherryTrunk(lite) {
  const g = new Geo(), Cy = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 5, 1, true);
  g.add(Cy(.15, .24, 1.9), at(0, .95, 0), grey(1));
  for (const [a, l, t] of [[.3, 2, .62], [2.5, 1.8, .74], [4.5, 2.1, .58], [1.4, 1.5, .18]].slice(0, lite ? 3 : 4)) {
    const dx = Math.sin(a) * Math.sin(t), dz = Math.cos(a) * Math.sin(t);
    g.add(Cy(.045, .11, l), at(dx * l / 2, 1.8 + Math.cos(t) * l / 2, dz * l / 2, Math.cos(a) * t, 0, -Math.sin(a) * t), grey(.9));
  }
  return g.build();
}
export function cherryCrown(k, lite) {
  const g = new Geo(), R = rng(97 + k * 13);
  const spots = [[0, 3.9, 0, 1.05], [1.25, 3.45, .35, .85], [-1.2, 3.5, -.2, .9], [.3, 3.35, 1.3, .8], [-.25, 3.4, -1.3, .82], [.75, 4.25, -.6, .68], [-.7, 4.3, .65, .66]];
  for (const [x0, y0, z0, r0] of lite ? spots.slice(0, 5) : spots) {
    const x = x0 + (R() - .5) * .45, y = y0 + (R() - .5) * .35, z = z0 + (R() - .5) * .45, r = r0 * (.85 + R() * .3), h = r * .68;
    const O = [[x + h, y, z], [x, y, z + h], [x - h, y, z], [x, y, z - h]], up = [x, y + h * .8, z], dn = [x, y - h * .7, z];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.tri(O[j], O[i], up, grey(.9)); g.tri(O[i], O[j], dn, grey(.7)); }
    for (let i = 0; i < (lite ? 7 : 22); i++) {
      const u = R() * 2 - 1, a = R() * 6.28, q = Math.sqrt(1 - u * u), d = r * (.5 + R() * .55);
      const p = [x + Math.cos(a) * q * d, y + u * d * .68, z + Math.sin(a) * q * d], s = (lite ? .46 : .28) + R() * .16, w = R() * 6.28;
      const A = [p[0] + Math.cos(w) * s, p[1] + (R() - .5) * s, p[2] + Math.sin(w) * s], B = [p[0] + Math.cos(w + 2.1) * s, p[1] + (R() - .3) * s, p[2] + Math.sin(w + 2.1) * s], C = [p[0] + Math.cos(w + 4.2) * s, p[1] - (R() - .3) * s, p[2] + Math.sin(w + 4.2) * s];
      both(g, A, C, B, grey(u > .1 ? .95 + R() * .2 : .72 + R() * .18), grey(.8));
    }
  }
  return g.build();
}
