// Things an egg can hide behind: jars, a basket boat, flower pots, crates, a bush, baskets. They stand at every spot in HIDE, egg or not,
// so a prop only means "worth a look". The egg sits on the side away from the street.
import * as THREE from 'three';
import { Geo, rgb, at } from './geo.js';
import { sharedMaterial } from './models.js';
import { addFoliageCushion, addLeafBlade, addFlowerTuft, addBlossom, BLOOM_PALETTE } from './hoa.js';
import { HIDE } from './hunt-at.js';

export const KIND = ['mấy chum sành', 'chiếc thuyền thúng dựng nghiêng', 'mấy chậu hoa giấy', 'chồng két nước ngọt', 'một bụi cây rậm', 'mấy sọt tre úp nón lá'];
export const SIZE = .56; // radius that people walk round
export const behind = ([x, z, a]) => [x + Math.sin(a) * .8, z + Math.cos(a) * .8]; // where the egg sits; a: direction away from the street
const Cy = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), Sp = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const DRAW = [ // +z is the side of the egg
  g => { for (const [x, z, s, c] of [[-.31, 0, 1, '#7a4526'], [.32, -.04, .92, '#5f3720'], [.02, -.36, .8, '#8d5630']]) { const k = rgb(c); g.add(Sp(.34), at(x, .36 * s, z, 0, 0, 0, s, s * 1.15, s), k).add(Cy(.2 * s, .27 * s, .2 * s), at(x, .78 * s, z), k).add(Cy(.24 * s, .24 * s, .05), at(x, .89 * s, z), rgb('#c9a06a')); } },
  g => { const o = new THREE.SphereGeometry(.82, 18, 8, 0, 6.2832, 0, 1.25), i = o.clone(); i.scale(.95, .95, .95); const I = i.index.array; for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; i.computeVertexNormals(); const m = at(0, .72, .32, -1.25); g.add(o, m, rgb('#8a6a3a')).add(i, m, rgb('#c79a56')).add(new THREE.TorusGeometry(.78, .045, 6, 22).rotateX(Math.PI / 2).translate(0, .26, 0), m, rgb('#2f7f8f')); },
  g => { for (const [x, z, s, c, sd] of [[-.36, 0, 1, '#e0407f', 11], [.34, .02, .95, '#f2683c', 23], [0, -.3, 1.08, '#d63a9a', 37]]) { g.add(Cy(.27 * s, .19 * s, .42, 10), at(x, .21, z), rgb('#b5583a')).add(Cy(.285 * s, .27 * s, .06, 10), at(x, .42, z), rgb('#c86b4a')); addFoliageCushion(g, x, .38, z, .28 * s, .28 * s, .24 * s, sd); addFlowerTuft(g, x, .42, z, 1.08 * s, rgb(c), sd); } },
  g => { const C = ['#d8342b', '#e9b93c', '#2c6fa8', '#3c8d5f']; let n = 0; for (const [x, z, h, a] of [[-.33, 0, 3, .06], [.33, -.02, 2, -.09], [.05, -.4, 2, .3]]) for (let k = 0; k < h; k++, n++) { const c = rgb(C[n * 3 % 4]); g.add(Bx(.62, .27, .42), at(x, .15 + k * .29, z, 0, a + k * .05), c).add(Bx(.54, .03, .34), at(x, .3 + k * .29, z, 0, a), rgb('#26323a')); } },
  g => { for (const [x, y, z, r, s] of [[-.34, 0, 0, .44, .3], [.34, 0, -.02, .42, 1.1], [0, .1, -.14, .48, 2.2], [0, 0, -.42, .4, 3.1]]) { addFoliageCushion(g, x, y, z, r, r, r * 1.18, s); for (let i = 0; i < 4; i++) addLeafBlade(g, x, y + r * .55, z, s + i * 1.57, .45, .34, .11); } for (let i = 0; i < 5; i++) { const a = i * 1.257; addBlossom(g, Math.cos(a) * .3, .52 + (i % 2) * .12, -.12 + Math.sin(a) * .25, .11, 5, a, BLOOM_PALETTE[i % BLOOM_PALETTE.length]); } },
  g => { for (const [x, z, h, hat] of [[-.34, 0, .62, 1], [.34, -.02, .5, 0], [.02, -.38, .7, 1]]) { g.add(Cy(.34, .25, h, 12), at(x, h / 2, z), rgb('#b98a4a')); for (const y of [.2, .55, .95]) g.add(new THREE.TorusGeometry(.27 + .08 * y, .022, 5, 14).rotateX(Math.PI / 2), at(x, h * y, z), rgb('#8d6430')); if (hat) g.add(new THREE.ConeGeometry(.4, .27, 16), at(x, h + .13, z), rgb('#f0dca6')); else g.add(Sp(.29, 10, 6), at(x, h, z, 0, 0, 0, 1, .5, 1), rgb('#d98a1f')); } },
];
export class Hides {
  constructor(scene, W) {
    this.W = W; this.t = 0; for (const [x, z] of HIDE) W.addPost(x, z, SIZE); // they stand still for good
    this.m = DRAW.map((f, k) => { const g = new Geo(); f(g); const m = new THREE.InstancedMesh(g.build(), sharedMaterial, 24); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.userData.kind = k; scene.add(m); return m; });
  }
  update(p, dt) { // draw the ones around the player
    if ((this.t -= dt) > 0) return; this.t = .5; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1); for (const m of this.m) m.count = 0;
    for (const [x, z, a, k] of HIDE) if (Math.hypot(x - p.x, z - p.z) < 190 && this.m[k].count < 24) M.compose(new THREE.Vector3(x, this.W.top(x, z) - .03, z), Q.setFromAxisAngle(Y, a), one), this.m[k].setMatrixAt(this.m[k].count++, M); for (const m of this.m) m.instanceMatrix.needsUpdate = true;
  }
}
