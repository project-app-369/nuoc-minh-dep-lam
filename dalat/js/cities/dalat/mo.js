// A small modelling kit for Da Lat's landmarks: every part goes into one painted mesh, so a landmark costs two or three draw calls.
import * as THREE from 'three';
const lin = new Map(), C = c => { let q = lin.get(c); if (!q) lin.set(c, q = new THREE.Color(c)); return q; };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), N3 = new THREE.Matrix3(), T = new THREE.Vector3();
let MAT = null;
export class Mo {
  constructor(W, x, z, a = 0, y = W.raw(x, z)) { this.W = W; this.x = x; this.z = z; this.a = a; this.y = y; this.c = Math.cos(a); this.s = Math.sin(a); this.b = { m: [[], [], [], []], g: [[], [], [], []], w: [[], [], [], []] }; this.g = new THREE.Group(); this.g.position.set(x, y, z); this.g.rotation.y = a; this.anim = []; }
  at(u, v) { return [this.x + u * this.c + v * this.s, this.z - u * this.s + v * this.c]; } // local to world
  gy(u, v) { const p = this.at(u, v); return this.W.raw(p[0], p[1]) - this.y; } // ground there, in local height
  add(geo, col, x, y, z, ry = 0, rx = 0, rz = 0, k = 'm') {
    const q = geo.index ? geo.toNonIndexed() : geo, P = q.attributes.position, n = q.attributes.normal, B = this.b[k], c = C(col); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S); N3.getNormalMatrix(M4);
    for (let i = 0; i < P.count; i++) { T.fromBufferAttribute(P, i).applyMatrix4(M4); B[0].push(T.x, T.y, T.z); T.fromBufferAttribute(n, i).applyMatrix3(N3); B[1].push(T.x, T.y, T.z); B[2].push(c.r, c.g, c.b); } geo.dispose(); return this;
  }
  box(x, y, z, w, h, d, col, ry = 0, rx = 0, rz = 0, k) { return this.add(new THREE.BoxGeometry(w, h, d), col, x, y + h / 2, z, ry, rx, rz, k); }
  cyl(x, y, z, r0, r1, h, col, n = 10, k, open = false) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n, 1, open), col, x, y + h / 2, z, 0, 0, 0, k); }
  cone(x, y, z, r, h, col, n = 8, ry = 0, k) { return this.add(new THREE.ConeGeometry(r, h, n), col, x, y + h / 2, z, ry, 0, 0, k); }
  ball(x, y, z, r, col, sx = 1, sy = 1, sz = 1, d = 1, k) { return this.add(new THREE.IcosahedronGeometry(r, d).scale(sx, sy, sz), col, x, y, z, 0, 0, 0, k); }
  quad(a, b, c, d, col, k = 'm') { const B = this.b[k], q = C(col), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(e => e / l); for (const p of [a, b, c, a, c, d]) { B[0].push(...p); B[1].push(...n); B[2].push(q.r, q.g, q.b); } return this; }
  // a pitched roof: ridge along x; hip > 0 pulls the ridge ends in
  roof(x, y, z, w, d, h, col, hip = 0, ry = 0, wall = null) {
    const c = Math.cos(ry), s = Math.sin(ry), p = (u, v, t) => [x + u * c + v * s, y + t, z - u * s + v * c], W = w / 2, D = d / 2, R = W - hip;
    this.quad(p(-W, D, 0), p(W, D, 0), p(R, 0, h), p(-R, 0, h), col).quad(p(W, -D, 0), p(-W, -D, 0), p(-R, 0, h), p(R, 0, h), col);
    const e = hip ? col : wall || col; this.quad(p(W, D, 0), p(W, -D, 0), p(R, 0, h), p(R, 0, h), e).quad(p(-W, -D, 0), p(-W, D, 0), p(-R, 0, h), p(-R, 0, h), e); return this.quad(p(-W, -D, 0), p(W, -D, 0), p(W, D, 0), p(-W, D, 0), '#6d5a4a');
  }
  // temple roof: two slopes that turn up at the corners
  eave(x, y, z, w, d, h, col, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry), p = (u, v, t) => [x + u * c + v * s, y + t, z - u * s + v * c], W = w / 2, D = d / 2, r = [[1, .16, .62], [.66, .42, .34], [.3, 1, 0]]; // out, up, upturn
    const ring = k => { const [o, t] = k === 0 ? [1, 0] : k === 1 ? [.7, .34] : [.34, 1], L = []; for (let e = 0; e < 4; e++) for (let n = 0; n < 4; n++) { const f = n / 4 * 2 - 1, A = [[f, 1], [1, -f], [-f, -1], [-1, f]][e], up = k === 0 ? Math.pow(Math.abs(f), 4) * h * .2 : 0; L.push(p(A[0] * (k === 2 ? W - D * .7 : W) * (k === 2 ? 1 : o), A[1] * D * (k === 2 ? .02 : o), t * h + up)); } return L; }; void r;
    const a = ring(0), b = ring(1), e = ring(2); for (let i = 0; i < 16; i++) { const j = (i + 1) % 16; this.quad(a[i], a[j], b[j], b[i], col).quad(b[i], b[j], e[j], e[i], col); } return this.quad(p(-W, -D, .05), p(W, -D, .05), p(W, D, .05), p(-W, D, .05), '#7a4a34').box(x, y + h - .1, z, (W - D * .7) * 2 * .98, .35, .4, '#e0b44a', ry);
  }
  windows(x, y, z, w, rows, cols, rh, ry = 0, o = {}) { // on one face: centre of its foot, facing out along +z turned by ry
    const c = Math.cos(ry), s = Math.sin(ry), ww = o.w || 1.3, h = o.h || 1.7; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const u = (i + .5) / cols * w - w / 2, X = x + u * c, Z = z - u * s, yy = y + r * rh + (o.sill ?? 1); this.box(X + s * .03, yy - .12, Z + c * .03, ww + .24, h + .24, .1, o.frame || '#fbf7ee', ry).box(X + s * .07, yy, Z + c * .07, ww, h, .1, '#45607a', ry, 0, 0, (i * 7 + r * 3) % 3 ? 'm' : 'g').box(X + s * .1, yy, Z + c * .1, .08, h, .1, o.frame || '#fbf7ee', ry); } return this;
  }
  prism(pts, y, h, col, top = col) { const n = pts.length; let A = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const P = A > 0 ? [...pts].reverse() : pts; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; this.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col); } const sh = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1]))); return this.add(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), top, 0, y + h, 0); }
  tube(pts, r, col, n = 5, k) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); return this.add(new THREE.TubeGeometry(c, pts.length * 5, r, n, false), col, 0, 0, 0, 0, 0, 0, k); }
  ribbon(pts, w, lift, col, k) { // a path laid on the ground, points in local metres
    const L = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let j = i ? 1 : 0; j <= n; j++) L.push([ax + (bx - ax) * j / n, az + (bz - az) * j / n]); } let p = null; for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, q = [[L[i][0] + nx, L[i][1] + nz], [L[i][0] - nx, L[i][1] - nz]].map(e => [e[0], this.gy(e[0], e[1]) + lift, e[1]]); if (p) this.quad(p[0], q[0], q[1], p[1], col, k); p = q; } return this;
  }
  rail(pts, h, col, step = 2.4, lift = 0) { let p = null; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step)); for (let j = i ? 1 : 0; j <= n; j++) { const x = ax + (bx - ax) * j / n, z = az + (bz - az) * j / n, y = this.gy(x, z) + lift; this.box(x, y - .3, z, .16, h + .3, .16, col); if (p) for (const e of [h - .12, h * .5]) this.tube2([p[0], p[1] + e, p[2]], [x, y + e, z], .055, col); p = [x, y, z]; } const A = this.at(ax, az), B = this.at(bx, bz); this.W.addWall(A[0], A[1], B[0], B[1], this.y + h + this.gy((ax + bx) / 2, (az + bz) / 2)); } return this; }
  tube2(a, b, r, col, k) { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ry = Math.atan2(b[0] - a[0], b[2] - a[2]), rx = -Math.asin((b[1] - a[1]) / (l || 1)); return this.add(new THREE.BoxGeometry(r * 2, r * 2, l), col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ry, rx, 0, k); }
  blooms(x, z, r, n, cols, h = .45, y = null) { for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / n) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, g = y ?? this.gy(u, v); if (y == null && this.W.nearRoad) { const q = this.at(u, v); if (this.W.nearRoad(q[0], q[1], .8)) continue; } this.add(new THREE.OctahedronGeometry(.34, 0).scale(1, .6, 1), cols[i % cols.length], u, g + h, v).cone(u, g, v, .3, h, '#4f8a44', 4); } return this; }
  lamp(x, z, h = 3.4, col = '#3c4347') { const y = this.gy(x, z); return this.cyl(x, y - .2, z, .1, .06, h, col, 6).ball(x, y + h, z, .26, '#ffe2a0', 1, 1, 1, 1, 'g'); }
  tent(x, z, ry, col) { const y = this.gy(x, z); return this.roof(x, y, z, 2.6, 2.1, 1.5, col, 0, ry, '#f2e6c8'); }
  sign(text, x, y, z, w, h, bg, fg, ry = 0, font = '800') { const L = [text].flat(), c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((t, i) => { let s = c.height / L.length * .74; g.font = `${font} ${s}px "Be Vietnam Pro",system-ui,sans-serif`; s = Math.min(s, s * 470 / g.measureText(t).width); g.font = `${font} ${s}px "Be Vietnam Pro",system-ui,sans-serif`; g.fillText(t, 256, c.height * (i + .53) / L.length); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: !bg, alphaTest: bg ? 0 : .3, side: bg ? THREE.FrontSide : THREE.DoubleSide })); m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.userData.noOcclude = true; this.g.add(m); return this; }
  board(text, x, z, ry, w = 4, h = 1, y = 2.1, bg = '#6b4428', fg = '#fff3d8') { const g = this.gy(x, z), c = Math.cos(ry), s = Math.sin(ry); for (const e of [-1, 1]) this.cyl(x + e * w * .44 * c, g - .3, z - e * w * .44 * s, .12, .1, y + h + .5, '#5b4030', 6); this.box(x, g + y - .1, z, w + .3, h + .2, .16, '#4a3222', ry); return this.sign(text, x + s * .1, g + y, z + c * .1, w, h, bg, fg, ry).sign(text, x - s * .1, g + y, z - c * .1, w, h, bg, fg, ry + Math.PI); }
  solid(x, z, w, d, ry = 0, top = 9) { const p = this.at(x, z); this.W.solid(p[0], p[1], w, d, this.a + ry, this.y + top); return this; }
  post(x, z, r) { const p = this.at(x, z); this.W.addPost(p[0], p[1], r); return this; }
  deck(x, z, w, d, y, ry = 0) { const p = this.at(x, z); this.W.decks.push({ x: p[0], z: p[1], w, d, a: this.a + ry, y: this.y + y }); return this; }
  disc(x, z, r, y) { const p = this.at(x, z); this.W.decks.push({ x: p[0], z: p[1], r, y: this.y + y }); return this; }
  tick(f) { const g = this.g; this.W.anim.push(t => { if (g.visible && g.parent) f(t); }); return this; }
  done() {
    MAT = MAT || { m: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), g: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffcf87', emissiveIntensity: 0, side: THREE.DoubleSide }), w: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .86, side: THREE.DoubleSide, depthWrite: false }) }; lift(MAT.m); lift(MAT.g);
    if (!this.W._glow) { this.W._glow = 1; const W = this.W; W.anim.push(() => { MAT.g.emissiveIntensity = (W.lit || 0) * .95; }); }
    for (const k in this.b) { const B = this.b[k]; if (!B[0].length) continue; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(B[0], 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(B[1], 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(B[2], 3)); const m = new THREE.Mesh(q, MAT[k]); m.castShadow = k === 'm'; m.receiveShadow = true; m.userData.noOcclude = true; this.g.add(m); } this.b = null; return this.g;
  }
}
// Join the many small meshes of an older model: one mesh per material.
// Walls in the shade came out muddy: by day every painted surface gives back a little of its own colour.
export const DAY = { value: .2 };
export function lift(mat) {
  if (!mat || mat.userData.lift || mat.isMeshBasicMaterial || mat.transparent) return mat; mat.userData.lift = 1; const old = mat.onBeforeCompile;
  mat.onBeforeCompile = (q, r) => { old?.call(mat, q, r); q.uniforms.uDay = DAY; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uDay;'); };
  mat.customProgramCacheKey = () => 'lift'; return mat;
}
export function bake(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), gone = [], m = new THREE.Matrix4();
  root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return; (by.get(o.material) || by.set(o.material, []).get(o.material)).push(o); gone.push(o); });
  for (const [mat, L] of by) { lift(mat); if (L.length < 2) continue; const P = [], N = [], U = []; for (const o of L) { m.multiplyMatrices(inv, o.matrixWorld); const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m), p = q.attributes.position.array, n = q.attributes.normal.array, u = q.attributes.uv?.array, flip = m.determinant() < 0; for (let i = 0; i < p.length; i += 9) for (const k of flip ? [0, 6, 3] : [0, 3, 6]) { P.push(p[i + k], p[i + k + 1], p[i + k + 2]); N.push(n[i + k], n[i + k + 1], n[i + k + 2]); const e = (i + k) / 3 * 2; U.push(u ? u[e] : 0, u ? u[e + 1] : 0); } o.parent.remove(o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const k = new THREE.Mesh(g, mat); k.castShadow = k.receiveShadow = true; root.add(k); } return root;
}
