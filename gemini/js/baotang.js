// Bảo tàng Bà Rịa - Vũng Tàu, 4 Trần Phú, on the slope beside Bạch Dinh: built on its true outline (OpenStreetMap), three wings that step up the hill.
// The outline and the ground are real; the number of floors, the faces and the colours are our own guess.
import * as THREE from 'three';
import { at, rgb, shape } from './geo.js';
import { pieces } from './congvien.js';

const Cy = shape((a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n)), F = 3.7, C = [-560, -665];
// corner points of each wing in order, height of its roof, and which of its sides are only a joint to the next wing
const LOW = [[-560.9, -686.2], [-556.7, -689.7], [-550.5, -691.9], [-543.7, -691.4], [-538.8, -688.5], [-534.9, -685.1], [-532.1, -681.1], [-531.3, -673.6], [-534.5, -668.1], [-526.1, -663], [-521.9, -661.1], [-516.3, -656], [-514.8, -650.3], [-515.8, -645.5], [-518.3, -641.8], [-522.4, -638.6], [-531.4, -637.9], [-537.6, -639.6], [-535.8, -643.1], [-546.2, -649.9], [-560.8, -632.1], [-564.1, -629.9], [-573.4, -628.4], [-578.4, -629.4], [-583.4, -631.6], [-588.4, -637.7], [-589.1, -645.2], [-587.7, -652.3], [-573.4, -671.4]];
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A1 = [-573.4, -671.4], A2 = [-601.9, -693.5], B1 = [-560.9, -686.2], B2 = [-588.2, -703.4], M1 = mid(A1, A2, .5), M2 = mid(B1, B2, .5);
const WINGS = [[LOW, 20.6], [[B1, A1, M1, M2], 24.4], [[M2, M1, A2, [-600.1, -698], [-606.3, -703.3], [-602.6, -707.5], [-594.3, -701.4], [-591.9, -704.7], B2], 30.6]];

export function buildMuseum(W, T) {
  const { frame, signs, solid, post, top } = T, { gy, bench, blooms, clear } = pieces(W, T, 415), wall = rgb('#efe3c6'), base = rgb('#b9a88a'), rib = rgb('#fffaf0'), tile = rgb('#a8512f'), tile2 = rgb('#8f4226'), glass = rgb('#7fb0c8'), dark = rgb('#4a3a2e');
  frame(...C, 0, 90, 80, P => {
    P.y = 0; const L = p => [p[0] - C[0], p[1] - C[1]], g = (u, v) => gy(P, u, v);
    for (const [Q0, H] of WINGS) {
      const Q = Q0.map(L), area = Q.reduce((s, q, i) => { const r = Q[(i + 1) % Q.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0), S = area > 0 ? Q.slice().reverse() : Q; // walls are seen from outside
      const n = S.length, out = S.map((q, i) => { const a = S[(i + n - 1) % n], b = S[(i + 1) % n], d1 = Math.hypot(q[0] - a[0], q[1] - a[1]), d2 = Math.hypot(b[0] - q[0], b[1] - q[1]), x = -(q[1] - a[1]) / d1 - (b[1] - q[1]) / d2, z = (q[0] - a[0]) / d1 + (b[0] - q[0]) / d2, l = Math.hypot(x, z) || 1; return [x / l, z / l]; }), push = (i, o) => [S[i][0] + out[i][0] * o, S[i][1] + out[i][1] * o];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = S[i], b = S[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ga = Math.min(g(...a), g(...b), g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)), W2 = (y0, y1, o = 0) => { const p = o ? push(i, o) : a, q = o ? push(j, o) : b; return [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]; }, bays = Math.max(1, Math.round(l / 3.6));
        let y = H; for (; y - F > ga - .6; y -= F) { P.wall('glass', ...W2(y - F, y), wall, bays, 1); if (y < H) for (const [y0, y1, o] of [[y - .22, y + .16, .3]]) { P.quad(...W2(y0, y1, o), rib); const p = push(i, o), q = push(j, o); P.quad([p[0], y1, p[1]], [q[0], y1, q[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], rib); P.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [q[0], y0, q[1]], [p[0], y0, p[1]], base); } } P.quad(...W2(ga - 1.6, y), base); P.quad(...W2(ga - 1.6, y + .3, .22), base);
        // slim pillars from the ground to the eaves, a deep eave, a low tiled edge above it
        for (let k = 0; k < Math.max(1, Math.round(l / 7.2)); k++) { const t = (k + .5) / Math.max(1, Math.round(l / 7.2)), u = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * .55, v = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * .55, y0 = g(u, v) - .5; if (H - y0 > 3) P.box(u, y0, v, .42, H - y0, .42, rib, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); }
        P.quad(...W2(H - .1, H + .5, 1.15), rib); const p = push(i, 1.15), q = push(j, 1.15), r = push(i, -2.6), s = push(j, -2.6); P.quad([a[0], H - .1, a[1]], [b[0], H - .1, b[1]], [q[0], H - .1, q[1]], [p[0], H - .1, p[1]], wall); P.tiles([p[0], H + .5, p[1]], [q[0], H + .5, q[1]], [s[0], H + 2.3, s[1]], [r[0], H + 2.3, r[1]], i % 2 ? tile : tile2, l / 2, 2); P.quad([s[0], H + .9, s[1]], [r[0], H + .9, r[1]], [r[0], H + 2.3, r[1]], [s[0], H + 2.3, s[1]], wall); }
      P.add(shapeOf(S), at(0, H + .95, 0), rgb('#cfc4ae')); // the flat roof, on the outline itself: drawn further in, the narrow neck would cross itself
    }
    // the way in, on the side of the path from Trần Phú: a canopy on four pillars, steps, the name
    { const a = L([-587.7, -652.3]), b = L([-573.4, -671.4]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [t[1], -t[0]], turn = Math.atan2(o[0], o[1]), I = (u, v) => [m[0] + Math.cos(turn) * u + Math.sin(turn) * v, m[1] - Math.sin(turn) * u + Math.cos(turn) * v], y = Math.max(g(...I(0, .6)), g(...I(0, 2.4)));
      const bx = (u, h, v, w, hh, d, c) => { const q = I(u, v); P.box(q[0], h, q[1], w, hh, d, c, turn); }; bx(0, y - 2, 1.6, 9.4, 2.12, 3.4, rgb('#d9cfbc')); bx(0, y + .12, .2, 4.2, 3, .3, dark); for (const e of [-1, 1]) { bx(e * 1.02, y + .2, .37, 1.86, 2.7, .06, glass); bx(e * 4, y + .1, 2.9, .5, 3.7, .5, rib); bx(e * 2.3, y + .1, 2.9, .34, 3.7, .34, rib); } bx(0, y + 3.8, 1.7, 10.4, .55, 3.9, rib); bx(0, y + 4.35, 1.7, 9.6, .18, 3.3, tile);
      signs.put({ p: (u, h, v) => { const q = I(u, v); return P.p(q[0], h, q[1]); }, a: P.a + turn }, 'BẢO TÀNG BÀ RỊA - VŨNG TÀU', 0, y + 4.6, 3.3, 9.4, 1, '#7a2a1c', '#ffe9a8'); for (let k = 0; k < 14; k++) { const q = I(0, 3.5 + k * .4), h = g(...q); if (y - k * .16 < h - .1) break; bx(0, h - .6, 3.5 + k * .4, 6, y + .1 - k * .16 - h + .6, .42, k % 2 ? rib : rgb('#d9cfbc')); } W.museumDoor = I(0, 6.6).map((q, i) => q + C[i]); }
    // the name again, large, on the round end that looks to the street and the sea
    { const u = LOW[23], v = LOW[24], a = L(u), b = L(v), an = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + Math.PI, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; signs.put({ p: (q, h, w) => P.p(m[0] + Math.cos(an) * q + Math.sin(an) * w, h, m[1] - Math.sin(an) * q + Math.cos(an) * w), a: P.a + an }, 'BẢO TÀNG', 0, 17.2, 1.9, 5.2, 1.3, '', '#7a2a1c'); }
    top['bao-tang'] = [C[0], 35, C[1]];
  }, 1100);
}
const shapeOf = shape(Q => { const s = new THREE.Shape(Q.map(q => new THREE.Vector2(q[0], -q[1]))); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); });
