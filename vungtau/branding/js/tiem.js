// Clothes shops, barbers and supermarkets you can walk into. The small ones are invented (no real shop is meant); Lotte Mart stands where the map has it.
import * as THREE from 'three';
import { rgb, at, shape } from './geo.js';
import { EAT } from './eats-at.js';

const Cy = shape((a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n)), Sp = shape((r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h)), Bx = shape((w, h, d) => new THREE.BoxGeometry(w, h, d)), PI = Math.PI;
// kind: do = clothes, toc = hair, sieu = supermarket. The colours are shared by the outside (here) and the inside (js/tiem2.js).
export const SHOP = {
  'tiem-song-xanh': { k: 'do', n: 'Tiệm đồ Sóng Xanh', f: 2, wall: '#cfe8ea', trim: '#0f7f8c', acc: '#f7b118', floor: ['#f3efe2', '#e3dcc8'] },
  'tiem-nang-vang': { k: 'do', n: 'Tiệm đồ Nắng Vàng', f: 3, wall: '#fbe3a4', trim: '#c8432f', acc: '#e8a51c', floor: ['#f6e6cf', '#ecd2ad'] },
  'tiem-pho-bien': { k: 'do', n: 'Tiệm đồ Phố Biển', f: 2, wall: '#f2efe8', trim: '#25399a', acc: '#e4316b', floor: ['#e9e6de', '#d7d3c8'] },
  'tiem-co-ut': { k: 'do', n: 'Đồ biển Cô Út', f: 2, wall: '#f8cfd0', trim: '#b3264c', acc: '#1f9d63', floor: ['#fbeee6', '#f0d6ca'] },
  'tiem-chu-ba': { k: 'toc', n: 'Tiệm tóc Chú Ba', f: 2, wall: '#e9e2cf', trim: '#8f2a22', acc: '#25399a', floor: ['#f4f1e8', '#3a3d42'] },
  'tiem-banh': { k: 'toc', n: 'Tiệm tóc Bảnh', f: 3, wall: '#4a4f57', trim: '#1b1d22', acc: '#d9a93c', floor: ['#cfcbc2', '#4a4d52'] },
  'tiem-toc-may': { k: 'toc', n: 'Salon Tóc Mây', f: 3, wall: '#e6dcf2', trim: '#7a4a9a', acc: '#e58aa0', floor: ['#fbf7fb', '#e4d6ee'] },
  'tiem-gio-bien': { k: 'toc', n: 'Tiệm tóc Gió Biển', f: 2, wall: '#d3ebdf', trim: '#1f6f5a', acc: '#e8703a', floor: ['#f1f5ee', '#a9c9bb'] },
  'tiem-gio-lanh': { k: 'sieu', n: 'Siêu thị mini Gió Lành', f: 2, wall: '#f4f2ea', trim: '#2f8f46', acc: '#f2b21c', floor: ['#f7f7f2', '#e6e8e2'] },
  'lotte': { k: 'sieu', n: 'Lotte Mart Vũng Tàu', big: 1, wall: '#f4f2ec', trim: '#c8291f', acc: '#f2b21c', floor: ['#f7f7f4', '#e9e9e4'] },
};
const CLOTH = ['#e4316b', '#0b8f9c', '#f7b118', '#25399a', '#1f9d63', '#f4efe4', '#e8703a', '#262a33'];
export function dummy(add, u, y, v, r, c, d, skin = '#e9d8c0') { // a shop dummy without a face
  const b = rgb(skin), t = rgb(c), q = rgb(d); add(Cy(.2, .22, .03, 14), at(u, y + .02, v), rgb('#3a3d42')); for (const s of [-1, 1]) { const x = s * .09 * Math.cos(r), z = -s * .09 * Math.sin(r); add(Cy(.085, .06, .78, 8), at(u + x, y + .43, v + z), q); add(Cy(.05, .04, .56, 7), at(u + x * 2.7, y + 1.12, v + z * 2.7, 0, r, s * .13), t); add(Sp(.045, 6, 5), at(u + x * 3.1, y + .82, v + z * 3.1), b); } add(Cy(.2, .165, .56, 12), at(u, y + 1.09, v, 0, r, 0, 1, 1, .66), t); add(Sp(.19, 10, 6), at(u, y + 1.36, v, 0, r, 0, 1, .42, .66), t); add(Cy(.05, .055, .12, 8), at(u, y + 1.47, v), b); add(Sp(.115, 12, 10), at(u, y + 1.62, v, 0, r, 0, .88, 1.15, 1), b);
}
export function pole(add, u, y, v) { // the striped pole of a barber
  const w = rgb('#f7f5ee'), r = rgb('#c8232c'), b = rgb('#25399a'), s = rgb('#b9bec4'); add(Cy(.13, .13, 1.1, 14), at(u, y + .7, v), w); for (let i = 0; i < 12; i++) { const a = i * .62; for (const [k, c] of [[0, r], [PI, b]]) add(Bx(.13, .1, .05), at(u + Math.sin(a + k) * .115, y + .22 + i * .087, v + Math.cos(a + k) * .115, 0, a + k, .5), c); } for (const h of [.1, 1.3]) { add(Cy(.17, .17, .09, 14), at(u, y + h, v), s); add(Sp(.13, 10, 6), at(u, y + h + (h > 1 ? .06 : -.06), v), s); }
}

export function buildShops(W, T, { portal }) {
  const { frame, solid, post, hold, signs, top, K } = T;
  for (const id in SHOP) {
    const o = SHOP[id], q = EAT[id]; if (!q) { if (o.big) mart(o); continue; } const [x, z, a, w, d] = q;
    frame(x, z, a, w, d, P => {
      const h = 3.5, wl = rgb(o.wall), tr = rgb(o.trim), ac = rgb(o.acc), F = d / 2, dk = rgb('#2b3034'), gl = rgb('#a9c6cc'), add = (g, m, c) => P.add(g, m, c), rec = Math.min(1.3, d * .2), iw = w - .5, dw = 1.7;
      P.box(0, P.lo, 0, w, .15 - P.lo, d, K.stone); P.box(0, P.lo, F + .5, w, .15 - P.lo, 1, rgb('#d8d2c4')); P.box(0, .15, -rec / 2 - .1, w - .1, h, d - rec - .2, wl); for (const s of [-1, 1]) P.box(s * (w / 2 - .12), .15, F - rec / 2, .24, h, rec, wl);
      // the window: a lit stage with a pale back wall, thin frames in front, a door in the middle
      P.box(0, .16, F - rec - .02, iw, h - .5, .08, o.k === 'toc' ? rgb('#f3ece0') : ac.map(v => .62 + v * .38)); P.box(0, h - .2, F - rec / 2, iw, .36, rec, tr); for (const s of [-1, 1]) { const u = s * (iw / 2 + dw / 2) / 2, k = (iw - dw) / 2; P.box(u, .15, F - rec / 2, k, .32, rec, tr); P.box(u, .47, F - .05, k, .07, .09, dk); for (const e of [-1, 0, 1]) P.box(u + e * (k / 2 - .04), .47, F - .05, .06, h - .7, .07, dk); P.box(u, h - .34, F - rec * .5, k * .7, .05, .12, rgb('#fff6d8')); }
      P.box(0, .15, F - rec + .1, dw, 2.5, .08, gl); for (const e of [-1, 0, 1]) P.box(e * (dw / 2 - .04), .15, F - rec + .16, .07, 2.55, .07, dk); P.box(0, 2.66, F - rec + .16, dw, .08, .08, dk); for (const e of [-.12, .12]) P.box(e, 1, F - rec + .2, .04, .5, .05, rgb('#d9a93c')); P.box(0, .15, F + .35, dw, .03, .7, dk);
      const each = f => { for (const s of [-1, 1]) { const k = (iw - dw) / 2, n = Math.max(1, Math.floor(k / 1.05)); for (let i = 0; i < n; i++) f(s * (dw / 2 + k * (i + .5) / n), s > 0 ? i : i + n, n); } }, v = F - rec * .55;
      if (o.k === 'do') each((u, i) => { if (i % 3 === 2) { P.box(u, .47, v, .6, .45, .4, K.white); for (let j = 0; j < 3; j++) P.box(u, .92 + j * .1, v, .42, .09, .3, rgb(CLOTH[(i + j) % 8])); add(Cy(.03, .3, .16, 14), at(u, 1.3, v), rgb('#e6cf8e')); } else dummy(add, u, .47, v, i % 2 ? .25 : -.25, CLOTH[(i * 3 + id.length) % 8], CLOTH[(i * 5 + 3) % 8]); });
      if (o.k === 'toc') each((u, i) => { if (i % 2) { P.box(u, 1.1, F - rec + .06, .7, .95, .04, dk); add(Sp(.17, 12, 9), at(u, 1.62, F - rec + .1, 0, 0, 0, 1, 1.2, .3), rgb('#e8b98e')); add(Sp(.2, 12, 8), at(u, 1.76, F - rec + .09, 0, 0, 0, 1.05, .9, .34), rgb(['#241a16', '#6b3a1e', '#a02c4a', '#d9a93c'][i % 4])); } else { add(Cy(.2, .24, .06, 14), at(u, .5, v), K.steel); add(Cy(.05, .05, .4, 8), at(u, .7, v), K.steel); P.box(u, .88, v, .52, .14, .5, tr); P.box(u, 1, v - .24, .5, .6, .1, tr); P.box(u, 1.62, v - .25, .28, .18, .1, tr); for (const e of [-1, 1]) P.box(u + e * .29, 1.08, v, .07, .07, .42, K.steel); } });
      if (o.k === 'sieu') each((u, i) => { for (let r = 0; r < 4; r++) { P.box(u, .47 + r * .55, v, .98, .05, .5, K.white); for (let j = 0; j < 6; j++) P.box(u - .4 + j * .16, .52 + r * .55, v, .13, .26 + ((i + j + r) % 3) * .06, .3, rgb(CLOTH[(i * 2 + j + r * 3) % 8])); } });
      // out on the pavement
      if (o.k === 'toc') { pole(add, w / 2 - .25, .9, F + .16); if (w > 7) pole(add, -w / 2 + .25, .9, F + .16); } if (o.k === 'do') for (const s of w > 9 ? [-1, 1] : [1]) { const u = s * (w / 2 - .95), y = .15; P.box(u, y + 1.5, F + .72, 1.3, .04, .04, K.steel); for (const e of [-1, 1]) { P.box(u + e * .62, y, F + .72, .04, 1.5, .04, K.steel); P.box(u + e * .62, y, F + .72, .04, .04, .5, K.steel); } for (let i = 0; i < 9; i++) { P.box(u - .5 + i * .125, y + .74, F + .72, .05, .7, .4, rgb(CLOTH[(i * 3 + id.length) % 8])); } post(P, u, F + .72, .5); }
      if (o.k === 'sieu') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = s * (dw / 2 + 1 + i * 1.15); P.box(u, .15, F + .62, 1, .55, .7, rgb('#b08050')); for (let j = 0; j < 8; j++) add(Sp(.13, 7, 5), at(u - .36 + (j % 4) * .24, .76, F + .48 + (j >> 2) * .28), rgb([['#e8703a', '#f2c14e'], ['#c8232c', '#8fbf4a'], ['#f2d24e', '#7a2f8f']][i][j % 2])); post(P, u, F + .62, .5); }
      // sign, awning, the storeys above
      P.box(0, h - .05, F + .1, w, 1.25, .2, tr); signs.put(P, o.n.toUpperCase(), 0, h + .06, F + .22, Math.min(w - .4, 9.5), 1.02, o.trim, o.k === 'toc' ? '#ffffff' : '#fff3c4'); { const n = Math.round(w / .7), k = w / n; for (let i = 0; i < n; i++) { add(Bx(k, .05, 1.25), at(-w / 2 + (i + .5) * k, h - .32, F + .72, .3), i % 2 ? K.white : ac); P.box(-w / 2 + (i + .5) * k, h - .68, F + 1.31, k, .2, .03, i % 2 ? K.white : ac); } }
      const y = h + .15, H = (o.f - 1) * 3.3; if (o.f > 1) { const n = o.f - 1; P.wall('window', [-w / 2, y, F], [w / 2, y, F], [w / 2, y + H, F], [-w / 2, y + H, F], wl, Math.max(1, Math.round(w / 3)), n); P.wall('side', [w / 2, y, F], [w / 2, y, -F], [w / 2, y + H, -F], [w / 2, y + H, F], wl, Math.max(1, Math.round(d / 4)), n); P.wall('side', [-w / 2, y, -F], [-w / 2, y, F], [-w / 2, y + H, F], [-w / 2, y + H, -F], wl, Math.max(1, Math.round(d / 4)), n); P.wall('side', [w / 2, y, -F], [-w / 2, y, -F], [-w / 2, y + H, -F], [w / 2, y + H, -F], wl, Math.max(1, Math.round(w / 4)), n); } P.box(0, y + H, 0, w + .25, .45, d + .25, tr); P.box(0, y + H + .45, 0, w - .3, .06, d - .3, K.stone);
      solid(P, 0, -.05, w, d - .1, y + H); hold(P, w, d + 5); const e = P.p(0, 0, F + 1.9), c = P.p(0, 0, 0); portal('sh-' + id, o.n, e[0], e[2], c[0], c[2]); top[id] = [P.x, P.y + y + H + 2.4, P.z];
    }, 600);
  }
  function mart(o) { // a glass porch on the north side of the big shed
    frame(2113.2, -597, .23, 16, 3, P => { const tr = rgb(o.trim), gl = rgb('#a9c6cc'), dk = rgb('#2b3034'); P.box(0, P.lo, 0, 16, .12 - P.lo, 3, K.stone); P.box(0, .12, -.7, 15.4, 4.2, 1.4, gl); for (let i = 0; i <= 10; i++) P.box(-7.7 + i * 1.54, .12, .03, .09, 4.2, .09, dk); for (const y of [2.7, 4.2]) P.box(0, y, .03, 15.4, .1, .1, dk); P.box(0, 4.4, 0, 16.4, 1.9, 2.2, tr); signs.put(P, 'LOTTE MART', 0, 4.65, 1.14, 9, 1.4, '#c8291f', '#ffffff'); P.box(0, 4.25, 1, 16.4, .16, 3.6, K.white); for (const s of [-1, 1]) { P.box(s * 7.6, .12, 2.5, .28, 4.2, .28, K.white); post(P, s * 7.6, 2.5, .3); for (let i = 0; i < 6; i++) { P.box(s * (4 + i * .22), .7, .9, .04, .4, .8, K.steel); P.box(s * (4 + i * .22), .2, .9, .03, .5, .5, K.steel); } } solid(P, 0, -.7, 15.4, 1.4, 5); hold(P, 16, 9); const e = P.p(0, 0, 2.4), c = P.p(0, 0, 0); portal('sh-lotte', o.n, e[0], e[2], c[0], c[2]); }, 700);
  }
}
