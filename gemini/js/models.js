// The rider, the vehicles, trees and other small models, all made from simple shapes.
import * as THREE from 'three';
import { Geo, rgb, at } from './geo.js';
import { leafMaterial } from './detail.js';

const Cy = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);
const Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const Sp = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const paint = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x665544 });
const mesh = (g, m = mat) => { const o = new THREE.Mesh(g.build(), m); o.castShadow = true; return o; };

export const BIKES = [{ id: 'evo', n: 'Máy điện' }, { id: 'dapdien', n: 'Đạp điện' }, { id: 'so', n: 'Xe số' }, { id: 'ga', n: 'Xe tay ga' }, { id: 'con', n: 'Xe côn tay' }, { id: 'cub', n: 'Xe cổ 50' }], CARS = [{ id: 'vf3', n: 'VF 3' }, { id: 'vf8', n: 'VF 8' }, { id: 'taxidien', n: 'Taxi điện' }, { id: 'xedien', n: 'Xe điện' }, { id: 'nho', n: 'Xe nhỏ' }, { id: 'suv', n: 'Gầm cao' }, { id: 'bantai', n: 'Bán tải' }, { id: 'mui', n: 'Mui trần' }];
export const PAINTS = ['#c8232c', '#2c5da8', '#f4f0e4', '#3a3d42', '#3f7f6b', '#d98a1f', '#e58aa0', '#6fb7b0'];
export { makeBike, makeCar, parkedBikeGeometry, parkedCarGeometry, vehicleMaterial } from './vehicles.js';
export { medianHedgeGeometry, medianBloomGeometry, flowerMaterial } from './hoa.js';
export { LOAD, addLoad } from './xeviet.js';
export function makeKey(c) { // a key on a ring, with a tag in the colour of its vehicle
  const g = new Geo(), y = rgb('#f2c230'), T = (r, t, a) => new THREE.TorusGeometry(r, t, 7, 18); g.add(T(.13, .035), at(0, .62, 0), y).add(Bx(.055, .34, .05), at(0, .34, 0), y).add(Bx(.12, .05, .05), at(.07, .2, 0), y).add(Bx(.09, .05, .05), at(.06, .28, 0), y).add(T(.09, .012), at(0, .78, 0, 0, 1.2), rgb('#c3c7cb')).add(Bx(.17, .24, .035), at(.1, .92, 0, 0, 0, -.6), rgb(c)); const m = mesh(g, paint), o = new THREE.Group(); o.add(m);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .54, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); ring.position.y = .05; o.add(ring); o.key = m; return o;
}

// Trees are used through InstancedMesh.
export function palmGeometry() {
  const g = new Geo(), bark = rgb('#8d7658'), n = 5;
  for (let i = 0; i < n; i++) g.add(Cy(.13 - i * .012, .15 - i * .012, 1.5, 6), at(.05 * i * i, 1.4 * i + .7, 0, 0, 0, -.035 * i * 1.6), bark);
  const tx = 1.05, ty = 6.9;
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2, dr = i % 2 ? .25 : .75, c = Math.cos(a), s = Math.sin(a), col = rgb(i % 2 ? '#5d8f3a' : '#4a7a33');
    let p = [0, 0], w = .16;
    for (let k = 0; k < 4; k++) {
      const q = [p[0] + .82, p[1] + .42 - dr * .35 - k * (.24 + dr * .22)], w2 = [.42, .46, .32, .03][k];
      const V = (r, y, o) => [tx + c * r - s * o, ty + y, s * r + c * o];
      for (const e of [1, -1]) { // two drooping halves, visible from both sides
        const A = V(p[0], p[1], 0), B = V(q[0], q[1], 0), C = V(q[0], q[1] - w2 * .5, e * w2), D = V(p[0], p[1] - w * .5, e * w);
        g.quad(A, B, C, D, col); g.quad(D, C, B, A, col);
      }
      p = q; w = w2;
    }
  }
  for (let i = 0; i < 4; i++) g.add(Sp(.15, 6, 5), at(tx + Math.cos(i * 1.7) * .24, ty - .2, Math.sin(i * 1.7) * .24), rgb('#7d9a3c'));
  return g.build();
}
const blob = (r, x, y, z, sy, detail = 2) => { // a lumpy crown with smooth shading
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, n = g.attributes.normal, f = (X, Y, Z) => 1 + .2 * Math.sin(X * 2.9 / r + Y * 2.1 / r + x) * Math.sin(Z * 3.3 / r + y) + .1 * Math.sin(X * 6.1 / r + 1) * Math.sin(Y * 5.7 / r + Z * 6.3 / r);
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = f(X, Y, Z); p.setXYZ(i, X * k, Y * k * sy, Z * k); const l = Math.hypot(X, Y * 1.3, Z) || 1; n.setXYZ(i, X / l, Y * 1.3 / l, Z / l); } g.translate(x, y, z); return g; };
export function treeGeometry() { // a spreading street tree: bàng, sao or phượng
  const b = rgb('#75695a'), g = new Geo().add(Cy(.12, .21, 3, 8), at(0, 1.5, 0), b); for (const [a, l, t] of [[.4, 1.7, .7], [2.4, 1.6, .8], [4.4, 1.8, .65]]) g.add(Cy(.045, .1, l, 5), at(Math.sin(a) * l * .3, 3 + l * .36, Math.cos(a) * l * .3, Math.cos(a) * t, 0, -Math.sin(a) * t), b);
  return g.add(blob(1.55, 0, 4.7, 0, .66), null, rgb('#56823c')).add(blob(1.15, 1.25, 4.1, .55, .62, 1), null, rgb('#648f44')).add(blob(1.1, -1.0, 4.2, -.85, .64, 1), null, rgb('#4d7836')).add(blob(1.0, -.5, 4.15, 1.2, .6, 1), null, rgb('#5d8a40')).build();
}
export function bushFarGeometry() { return new Geo().add(Cy(.16, .22, 2.2, 3), at(0, 1.1, 0), rgb('#8a7a68')).add(blob(2.35, .3, 3.2, .1, .78, 0), null, rgb('#f2f2f2')).build(); }
export function bushGeometry() { return new Geo().add(Cy(.14, .24, 2.4, 5), at(0, 1.1, 0), rgb('#8a7a68')).add(blob(2.2, 0, 3.3, 0, .74, 1), null, rgb('#ffffff')).add(blob(1.5, 1.3, 2.5, .6, .74, 1), null, rgb('#e6e6e6')).build(); }
import { medianBloomGeometry as _medianBloom } from './hoa.js';
export function shrubGeometry() { return _medianBloom(); }
export function stallGeometry() { // a pavement food cart with its parasol and low plastic stools
  const g = new Geo(), st = rgb('#c9ced0'), w = rgb('#ffffff'), dk = rgb('#33363a'); g.add(Bx(1.25, .62, .6), at(0, .72, 0), w).add(Bx(1.3, .04, .66), at(0, 1.05, 0), st).add(Bx(.6, .4, .5), at(-.3, 1.28, 0), rgb('#a9c4cc')).add(Bx(.64, .04, .54), at(-.3, 1.5, 0), st).add(Cy(.17, .15, .26, 12), at(.36, 1.2, 0), st);
  for (const [x, z] of [[-.5, .32], [.5, .32], [-.5, -.32], [.5, -.32]]) g.add(Cy(.17, .17, .05, 12), at(x, .2, z, 0, 0, Math.PI / 2), dk); g.add(Cy(.025, .025, 2.4, 6), at(0, 1.3, -.2), st).add(new THREE.ConeGeometry(1.25, .42, 10, 1, true), at(0, 2.5, -.2), w).add(new THREE.ConeGeometry(1.24, .40, 10, 1, true).scale(1, -1, 1), at(0, 2.48, -.2, Math.PI), w);
  for (const [x, z, c] of [[1.15, .3, '#d8342b'], [1.4, -.35, '#2f6fb5'], [-1.2, .2, '#d8342b']]) g.add(Cy(.13, .17, .28, 8), at(x, .14, z), rgb(c)); return g.build();
}
export function lampGeometry() {
  return new Geo().add(Cy(.06, .1, 7.4, 6), at(0, 3.7, 0), rgb('#7f8a8c')).add(Bx(.07, .07, 1.7), at(0, 7.35, .8, -.1), rgb('#7f8a8c')).add(Bx(.22, .09, .55), at(0, 7.43, 1.7), rgb('#f7e6b8')).build();
}
export function umbrellaGeometry() {
  const g = new Geo().add(Cy(.03, .03, 2.2, 5), at(0, 1.1, 0), rgb('#e9e4d8'));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2, P = q => [Math.cos(q) * 1.35, 1.95, Math.sin(q) * 1.35], T = [0, 2.45, 0], c = rgb(i % 2 ? '#ffffff' : '#ffd9a8'); g.tri(P(b), P(a), T, c); g.tri(P(a), P(b), T, c); }
  for (const s of [-.75, .75]) g.add(Bx(.55, .08, 1.5), at(s, .32, .2), rgb('#f4efe2')).add(Bx(.55, .6, .08), at(s, .58, -.6, -.5), rgb('#f4efe2'));
  return g.build();
}
export function boatGeometry() {
  const g = new Geo(), hull = rgb('#2f7fb5'), rim = rgb('#d9412c'), S = [[-5.5, 1.5, 1.35], [-3, 1.8, 1.1], [0, 1.9, 1.0], [3, 1.6, 1.2], [5, .8, 1.75], [6.6, .05, 2.3]];
  for (let i = 0; i < S.length - 1; i++) {
    const [z, w, h] = S[i], [Z, W, H] = S[i + 1], y = -.5;
    for (const s of [1, -1]) {
      const A = [s * w * .7, y, z], B = [s * W * .7, y, Z], C = [s * W, H, Z], D = [s * w, h, z], A2 = [s * w, h + .16, z], B2 = [s * W, H + .16, Z];
      if (s > 0) { g.quad(B, A, D, C, hull); g.quad(C, D, A2, B2, rim); } else { g.quad(A, B, C, D, hull); g.quad(D, C, B2, A2, rim); }
    }
    g.quad([-w, h - .1, z], [w, h - .1, z], [W, H - .1, Z], [-W, H - .1, Z], rgb('#b98d58'));
  }
  g.quad([1.05, -.5, -5.5], [-1.05, -.5, -5.5], [-1.5, 1.5, -5.5], [1.5, 1.5, -5.5], hull);
  g.box(0, .9, -2.6, 2.1, 1.9, 2.8, 0, rgb('#e9e2cd')); g.box(0, 2.8, -2.6, 2.5, .14, 3.3, 0, rgb('#c8452f')); g.box(0, 1.9, -1.18, 1.6, .55, .05, 0, rgb('#24363f'));
  g.add(Cy(.05, .07, 4.6, 5), at(0, 3.2, 1.2), rgb('#7b5b3a')).box(0, 5.0, .85, .04, .5, .75, 0, rgb('#da251d'));
  return g.build();
}
export const sharedMaterial = mat, leaves = leafMaterial();

// ---------- park things ----------
export function benchGeometry() { const g = new Geo(), w = rgb('#8a5f3c'), i = rgb('#3d4446'); for (const z of [-.16, 0, .16]) g.add(new THREE.BoxGeometry(1.6, .05, .13), at(0, .45, z), w); for (const y of [.66, .84]) g.add(new THREE.BoxGeometry(1.6, .13, .04), at(0, y, -.26, -.15), w); for (const e of [-.65, .65]) { g.add(new THREE.BoxGeometry(.06, .45, .46), at(e, .22, 0), i); g.add(new THREE.BoxGeometry(.06, .5, .05), at(e, .68, -.28, -.15), i); } return g.build(); }
export function kioskGeometry() { const g = new Geo(), c = rgb('#e9e0cc'); g.add(new THREE.BoxGeometry(5, 2.9, 3.4), at(0, 1.45, 0), c).add(new THREE.BoxGeometry(5.8, .22, 4.2), at(0, 3, 0), rgb('#a9482b')).add(new THREE.BoxGeometry(5.2, .3, 3.6), at(0, .15, 0), rgb('#a59b8c')); for (const e of [-1.3, 1.3]) g.add(new THREE.BoxGeometry(.95, 2.1, .08), at(e, 1.2, 1.7), rgb('#3f6f7c')).add(new THREE.BoxGeometry(.5, .5, .06), at(e * .1 + (e > 0 ? .3 : -.3), 2.1, 1.72), rgb('#2c5da8')); return g.build(); }
export function fountainGeometry() { // radius 4
  const g = new Geo(), s = rgb('#cfc7b8'), w = rgb('#7fc3cf'), f = rgb('#f2fbfc'), L = (P, c) => g.add(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), 28), null, c); L([[3.6, .1], [3.6, .5], [3.7, .62], [4, .62], [4.05, .5], [4.05, 0]], s); g.add(new THREE.CircleGeometry(3.62, 28), at(0, .42, 0, -Math.PI / 2), w); L([[.7, 0], [.45, .5], [.3, 1.3], [.35, 1.5], [1.5, 1.8], [1.6, 1.95], [1.45, 1.92], [0, 1.7]], s); g.add(new THREE.CircleGeometry(1.45, 20), at(0, 1.88, 0, -Math.PI / 2), w);
  g.add(new THREE.CylinderGeometry(.04, .12, 1.5, 7), at(0, 2.6, 0), f); for (let i = 0; i < 10; i++) { const a = i * .628; for (let k = 0; k < 5; k++) { const t = k / 4, r = 1.5 + t * 1.3; g.add(new THREE.SphereGeometry(.07 + t * .04, 5, 4), at(Math.sin(a) * r, 1.95 + t * .5 - t * t * 1.95, Math.cos(a) * r), f); } } return g.build(); }
export function artGeometries() { // stone sculptures on low plinths, three shapes
  const s = rgb('#d9d4c8'), d = rgb('#a8a297'), P = () => new Geo().add(new THREE.BoxGeometry(1.7, .5, 1.7), at(0, .25, 0), d), K = (r, t) => new THREE.TorusGeometry(r, t, 9, 24);
  return [P().add(K(.75, .24), at(0, 1.55, 0, 0, .3), s).add(new THREE.SphereGeometry(.3, 12, 9), at(0, 1.55, 0), s), P().add(new THREE.LatheGeometry([[0, 0], [.55, .1], [.42, .8], [.62, 1.4], [.3, 2], [.38, 2.4], [0, 2.75]].map(p => new THREE.Vector2(p[0], p[1])), 18), at(0, .5, 0, 0, 0, .06), s), P().add(new THREE.CapsuleGeometry(.24, 1.5, 4, 10), at(-.28, 1.5, 0, 0, 0, .28), s).add(new THREE.CapsuleGeometry(.22, 1.2, 4, 10), at(.32, 1.35, .05, 0, 0, -.32), s).add(new THREE.SphereGeometry(.3, 12, 9), at(.02, 2.65, 0), s)].map(g => g.build());
}
export function vendingGeometry() { // tủ nước tự động ven đường
  const g = new Geo(), body = rgb('#1b6fa8'), trim = rgb('#f2f6fa'), win = rgb('#d9f2ff'), dark = rgb('#1c2a33');
  g.add(Bx(.96, 1.92, .72), at(0, .96, 0), body);
  g.add(Bx(1.0, .08, .76), at(0, 1.96, 0), trim);
  g.add(Bx(.68, .92, .06), at(-.08, 1.25, .36), win);
  const cans = ['#e4483a', '#3fa86b', '#f2b82c', '#2c8cd6', '#f4729c'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.add(Cy(.04, .04, .11, 6), at(-.32 + c * .12, .94 + r * .22, .38), rgb(cans[(r * 3 + c) % cans.length]));
  g.add(Bx(.66, .24, .08), at(-.08, .42, .35), dark); // khay lấy nước
  g.add(Bx(.16, .42, .06), at(.36, 1.18, .36), rgb('#2a3b47')); // bảng nút chọn
  g.add(Bx(.1, .06, .02), at(.36, 1.32, .4), rgb('#7cf59b')); // màn hình giá
  g.add(Bx(.92, .16, .04), at(0, 1.82, .365), rgb('#ffd24a')); // bảng tên sáng
  return g.build();
}
export function drinkStallGeometry() { // quán nước vỉa hè / xe nước mía & cà phê
  const g = new Geo(), wood = rgb('#8a5a36'), top = rgb('#f4ede0'), steel = rgb('#cfd7dc'), red = rgb('#d8443a'), yel = rgb('#ffd24a'), blu = rgb('#1f6fb0');
  g.add(Bx(1.5, .92, .74), at(0, .54, 0), wood);
  g.add(Bx(1.62, .06, .84), at(0, 1.03, 0), top);
  for (const x of [-.7, .7]) for (const z of [-.32, .32]) g.add(Bx(.05, 1.35, .05), at(x, 1.7, z), steel);
  // mái che sọc
  for (let i = 0; i < 6; i++) g.add(Bx(.31, .05, 1.15), at(-.77 + i * .31, 2.38, .08, .12), i % 2 ? top : red);
  g.add(Bx(1.55, .28, .04), at(0, 2.18, .58), yel);
  // thùng đá & ly nước trên quầy
  g.add(Bx(.44, .34, .34), at(-.42, 1.23, .02), blu);
  g.add(Cy(.05, .04, .14, 7), at(.12, 1.13, .12), rgb('#f7d58b'));
  g.add(Cy(.05, .04, .14, 7), at(.28, 1.13, .12), rgb('#6b4226'));
  g.add(Cy(.1, .09, .24, 8), at(.52, 1.18, -.08), rgb('#a7e6b2'));
  // 2 ghế đẩu nhựa thấp cho khách
  for (const x of [-.48, .48]) { g.add(Bx(.28, .05, .28), at(x, .32, .74), blu); for (const a of [-.1, .1]) for (const b of [-.1, .1]) g.add(Bx(.03, .32, .03), at(x + a, .16, .74 + b), blu); }
  return g.build();
}

