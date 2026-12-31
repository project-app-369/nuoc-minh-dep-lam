// Building tools shared by the landmarks: `const T = tools(kit, kit.site.turn)`. Everything goes into the current group; colours are '#rrggbb', o as in kit.mesh.
const { min, max, abs, round, hypot, sin, cos, PI } = Math;

export function tools(kit, turn = 0) {
  const { THREE } = kit, root = new THREE.Group(), V = (...a) => new THREE.Vector3(...a); root.rotation.y = turn; let cur = root;
  const T = {
    root, V, r: (a = 0, b = 1) => a + (b - a) * kit.random(), get cur() { return cur; },
    put(g, col, o) { const m = kit.mesh(g, col, o); cur.add(m); return m; },
    at(x, y, z, ry, f) { const g = new THREE.Group(), was = cur; g.position.set(x, y, z); g.rotation.y = ry; cur.add(g); cur = g; f(); cur = was; return g; },
    face([[a, b], [c, d]], f) {
      const [X, Z] = kit.site.at;
      const L = hypot(c - a, d - b);
      T.at((a + c) / 2 - X, 0, (b + d) / 2 - Z, Math.atan2(b - d, c - a),
        () => f(-L / 2, L / 2));
    },
    buildHouses() {
      const [X, Z] = kit.site.at;
      for (const { ring, h, wall, roof } of kit.site.houses) {
        const p = [];
        for (let i = 0; i < ring.length; i += 2) {
          p.push([ring[i] - X, ring[i + 1] - Z]);
        }
        T.plan(p, -.6, h - .2, wall);
        T.plan(p, h - .2, h, roof);
      }
    },
    land(x, z) { const p = V(x, 0, z); let g = cur; while (g) { g.updateMatrix(); p.applyMatrix4(g.matrix); g = g.parent; } return kit.land(p.x, p.z); },
    world(l) { const q = []; for (let i = 0; i < l.length; i += 2) { const p = V(l[i], 0, l[i + 1]); let g = cur; while (g) { g.updateMatrix(); p.applyMatrix4(g.matrix); g = g.parent; } q.push(p.x, p.z); } return q; },
    stop(...ring) { kit.wall(T.world(ring)); }, post(x, z, r) { kit.post(...T.world([x, z]), r); },
    box(x0, x1, y0, y1, z0, z1, col, o) { return T.put(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), col, o); },
    tris(P, col, o, uv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(p => [p.x, p.y, p.z]), 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return T.put(g, col, o); },
    // quad a b c d (seen anticlockwise, a at the lower left), cut into pieces of about su x sv metres that each carry the whole picture
    quad(a, b, c, d, col, o = {}) {
      a = V(...a); b = V(...b); c = V(...c); d = V(...d); const { su, sv = su } = o, n = su ? max(1, round(max(a.distanceTo(b), c.distanceTo(d)) / su)) : 1, m = su ? max(1, round(max(a.distanceTo(d), b.distanceTo(c)) / sv)) : 1, P = [], U = [];
      const p = (i, j) => a.clone().lerp(b, i / n).lerp(d.clone().lerp(c, i / n), j / m);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; P.push(q[0], q[1], q[2], q[0], q[2], q[3]); U.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); }
      return T.tris(P, col, o, U);
    },
    // upright picture or panel facing +z
    panel(x0, x1, y0, y1, z, col, o) { return T.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], col, o); },
    floor(x0, x1, z0, z1, y, col, o) { return T.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, o); },
    shape(p, holes = []) { const s = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); for (const h of holes) s.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(...q)))); return s; },
    // upright slab: outline in x y, from z0 to z1
    slab(p, z0, z1, col, o = {}) { return T.put(new THREE.ExtrudeGeometry(T.shape(p, o.holes), { depth: z1 - z0, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, z0), col, o); },
    // lying slab: outline in x z, from y0 to y1
    plan(p, y0, y1, col, o = {}) { return T.put(new THREE.ExtrudeGeometry(T.shape(p.map(([x, z]) => [x, -z]), o.holes?.map(h => h.map(([x, z]) => [x, -z]))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-PI / 2).translate(0, y0, 0), col, o); },
    cyl(x, y0, y1, z, r0, r1, n, col, o = {}) { return T.put(new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, !!o.open, o.from ?? 0).translate(x, (y0 + y1) / 2, z), col, o); },
    ball(x, y, z, rx, ry, rz, col, o = {}) { return T.put(new THREE.SphereGeometry(1, o.n ?? 10, o.m ?? 7).scale(rx, ry, rz).translate(x, y, z), col, o); },
    turned(l, x, y, z, n, col, o) { return T.put(new THREE.LatheGeometry(l.map(q => new THREE.Vector2(...q)), n).translate(x, y, z), col, o); },
    beam(p, q, w, h, col, o = {}) { p = V(...p); q = V(...q); const d = q.clone().sub(p), l = d.length(), g = o.n ? new THREE.CylinderGeometry(h, w, l, o.n).rotateX(PI / 2) : new THREE.BoxGeometry(w, h, l), m = new THREE.Matrix4(), z = d.normalize(), x = V(0, 1, 0).cross(z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); m.makeBasis(x, z.clone().cross(x), z).setPosition(p.add(q).multiplyScalar(.5)); return T.put(g.applyMatrix4(m), col, o); },
    tube(p, r, n, col, o = {}) { return T.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q)), !!o.closed), o.k ?? p.length * 3, r, n, !!o.closed), col, o); },
    // faces between two rings of points
    loft(a, b, col, o = {}) { const P = [], n = a.length; for (let i = 0; i < n - (o.open ? 1 : 0); i++) { const j = (i + 1) % n; P.push(V(...a[i]), V(...a[j]), V(...b[j]), V(...a[i]), V(...b[j]), V(...b[i])); } return T.tris(P, col, o); },
    // One storey of a temple roof. eave, top: rings of [x, z] with as many corners each, anticlockwise on the map (seen from above); corners sweep up by `lift`
    tier(eave, top, y, rise, { lift = .3, cell, edge, col = '#ffffff', roll = '#5b8f78', under = '#f4f1ea', wall = top, drop = .4, su = 1.5, r = .09, skip = [], glow = 0, rows = 3 } = {}) {
      const n = eave.length, f = s => s * .72 + s * s * .28, ring = [];
      for (let i = 0; i < n; i++) {
        const [ax, az] = eave[i], [bx, bz] = eave[(i + 1) % n], [cx, cz] = top[i], [dx, dz] = top[(i + 1) % n], L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
        const D = -((cx - ax) * -uz + (cz - az) * ux), ta = ((cx - ax) * ux + (cz - az) * uz) / L, tb = ((dx - ax) * ux + (dz - az) * uz) / L, k = max(2, round(L / su)), P = [], U = [], E = [], F = [];
        const cap = t => max(0, min(1, ta > 1e-3 ? t / ta : 1, tb < .999 ? (1 - t) / (1 - tb) : 1)), pt = (t, s) => V(ax + ux * L * t + uz * D * s, y + rise * f(s) + lift * abs(2 * t - 1) ** 5 * (1 - s) ** 2, az + uz * L * t - ux * D * s);
        const cuts = [...new Set([...Array(k + 1).keys()].map(q => q / k).concat(ta, tb))].filter(t => t >= 0 && t <= 1).sort((p, q) => p - q);
        for (const t of cuts.slice(0, -1)) ring.push(pt(t, 0)); if (skip.includes(i)) continue;
        for (let q = 0; q + 1 < cuts.length; q++) {
          const t0 = cuts[q], t1 = cuts[q + 1], a0 = t0 * k % 1, a1 = a0 + (t1 - t0) * k; if (t1 - t0 < 1e-4) continue;
          for (let j = 0; j < rows; j++) { const s = [cap(t0) * j / rows, cap(t1) * j / rows, cap(t1) * (j + 1) / rows, cap(t0) * (j + 1) / rows], v = [pt(t0, s[0]), pt(t1, s[1]), pt(t1, s[2]), pt(t0, s[3])]; for (const h of [0, 1, 2, 0, 2, 3]) { P.push(v[h]); U.push(h === 1 || h === 2 ? a1 : a0, s[h]); } }
          const a = pt(t0, 0), b = pt(t1, 0), g = V(-uz * -.02, -.2, ux * -.02 * -1); E.push(a.clone().add(g), b.clone().add(g), b, a.clone().add(g), b, a); F.push(a0, 0, a1, 0, a1, 1, a0, 0, a1, 1, a0, 1);
        }
        T.tris(P, col, { cell, glow }, U); if (edge) T.tris(E, '#ffffff', { cell: edge, kind: 'cut', fine: true }, F);
        const A = (t, s0) => { let p = pt(t(0), 0); for (let j = 1; j <= rows; j++) { const s = j / rows, q = pt(t(s), s); if (p.distanceTo(q) > .05) T.beam([p.x, p.y + r * .5, p.z], [q.x, q.y + r * .5, q.z], r * 1.7, r * 1.7, roll); p = q; } }; A(s => ta * s);
        if (!skip.includes((i + 1) % n) && hypot(dx - cx, dz - cz) > .4 && o1(top)) T.beam([cx, y + rise + r * .6, cz], [dx, y + rise + r * .6, dz], r * 2.4, r * 2.6, roll);
      }
      // white cove from the eaves down to the wall
      const w = ring.map(p => { let best = null, m = 1e9; for (let i = 0; i < n; i++) { const [ax, az] = wall[i], [bx, bz] = wall[(i + 1) % n], q = hypot(bx - ax, bz - az) || 1, t = max(0, min(1, ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / q / q)), x = ax + (bx - ax) * t, z = az + (bz - az) * t, e = hypot(p.x - x, p.z - z); if (e < m) { m = e; best = [x, y - drop, z]; } } return best; });
      T.loft(w, ring.map(p => [p.x, p.y - .03, p.z]), under, { glow: max(glow, .2) });
    },
    // paving or lawn that follows the ground: convex outline [x, z], h above the land, cut into su x su pieces that carry the whole picture
    drape(p, h, col, o = {}) {
      const su = o.su ?? 3, P = [], U = [], q = p.map(v => [...v]); let A = 0; for (let i = 0; i < q.length; i++) { const [a, b] = q[i], [c, d] = q[(i + 1) % q.length]; A += a * d - c * b; } if (A > 0) q.reverse();
      const cut = (l, a, b) => { const out = [], f = ([x, z]) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); for (let i = 0; i < l.length; i++) { const u = l[i], v = l[(i + 1) % l.length], m = f(u), n = f(v); if (m <= 1e-9) out.push(u); if (m * n < -1e-12) { const t = m / (m - n); out.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } } return out; };
      const xs = q.map(v => v[0]), zs = q.map(v => v[1]); for (let i = Math.floor(min(...xs) / su); i * su < max(...xs); i++) for (let j = Math.floor(min(...zs) / su); j * su < max(...zs); j++) { let l = [[i * su, j * su], [i * su, j * su + su], [i * su + su, j * su + su], [i * su + su, j * su]].reverse(); for (let k = 0; k < q.length && l.length; k++) l = cut(l, q[k], q[(k + 1) % q.length]); for (let k = 1; k + 1 < l.length; k++) for (const v of [l[0], l[k], l[k + 1]]) { P.push(V(v[0], T.land(...v) + h, v[1])); U.push(v[0] / su - i, v[1] / su - j); } }
      for (let i = 0; i < P.length; i += 3) if ((P[i + 1].z - P[i].z) * (P[i + 2].x - P[i].x) - (P[i + 1].x - P[i].x) * (P[i + 2].z - P[i].z) < 0) { [P[i + 1], P[i + 2]] = [P[i + 2], P[i + 1]]; [U[i * 2 + 2], U[i * 2 + 3], U[i * 2 + 4], U[i * 2 + 5]] = [U[i * 2 + 4], U[i * 2 + 5], U[i * 2 + 2], U[i * 2 + 3]]; }
      return P.length ? T.tris(P, col, o, U) : null;
    },
    // kerb or low wall along points [x, z], following the ground
    kerb(p, w, h, col, { closed = false, down = .5, y = 0, ...o } = {}) { const n = p.length; for (let i = 0; i < n - (closed ? 0 : 1); i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % n], k = max(1, round(hypot(c - a, d - b) / 8)); for (let j = 0; j < k; j++) { const f = t => [a + (c - a) * t, b + (d - b) * t], u = f(j / k), v = f((j + 1) / k), m = (h - down) / 2 + y; T.beam([u[0], T.land(...u) + m, u[1]], [v[0], T.land(...v) + m, v[1]], w, h + down, col, o); } } },
    // rounded body through points [x, y, z, r, r2]; r across, r2 along the second axis; smooth
    limb(l, n, col, o = {}) {
      const P = [], I = [], m = l.length, d = V(), s = V(1, 0, 0), t = V(); if (o.side) s.set(...o.side); l.forEach((q, i) => { const a = l[max(i - 1, 0)], b = l[min(i + 1, m - 1)]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); s.addScaledVector(d, -s.dot(d)).normalize(); t.crossVectors(d, s); for (let k = 0; k < n; k++) { const e = k / n * 2 * PI, f = o.fold ? 1 + o.fold * cos(e * (o.folds ?? 7)) * (i / (m - 1)) : 1, u = cos(e) * q[3] * f, v = sin(e) * (q[4] ?? q[3]) * f; P.push(q[0] + s.x * u + t.x * v, q[1] + s.y * u + t.y * v, q[2] + s.z * u + t.z * v); } });
      for (let i = 0; i + 1 < m; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } for (const [i, w] of [[0, 1], [m - 1, 0]]) { const c = P.length / 3; P.push(l[i][0], l[i][1], l[i][2]); for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; w ? I.push(c, b, a) : I.push(c, a, b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return T.put(g, col, o);
    },
    // weathered metal or stone: darkens and lightens the meshes of a group in soft spots
    weather(g, a = .22, f = 6) { g.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, C = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * f, y = p.getY(i) * f, z = p.getZ(i) * f, v = 1 + a * (sin(x * 1.7 + sin(y * 2.3)) * cos(z * 1.9 + y) + .6 * sin(y * 5 + x * 3 + z * 4)) - (n && n.getY(i) < -.2 ? .3 : 0) + (n && n.getY(i) > .5 ? .22 : 0); C.push(v * 1.03, v, v * .97); } m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }); return g; },
    // cast-iron park lantern
    lantern(x, z, h = 3.6, y = T.land(x, z)) { const c = '#2a3236', o = { fine: true }; T.cyl(x, y, y + .5, z, .16, .09, 8, c, o); T.cyl(x, y + .5, y + h - .7, z, .06, .045, 6, c); T.cyl(x, y + h - .72, y + h - .66, z, .16, .2, 8, c, o); T.cyl(x, y + h - .66, y + h - .2, z, .13, .22, 8, '#fff2d0', { glow: 1 }); T.cyl(x, y + h - .2, y + h + .05, z, .27, .1, 8, c); T.cyl(x, y + h + .05, y + h + .3, z, .05, .01, 5, c, o); T.post(x, z, .15); },
    // clipped tiers in a terracotta pot
    topiary(x, z, h, cell, { y = T.land(x, z), pot = '#8f452c', tiers = 5, r = .75 } = {}) { T.turned([[.3, 0], [.42, .1], [.52, .42], [.6, .5], [.6, .58], [.5, .58]].map(q => q.map(v => v * h / 2.6)), x, y, z, 8, pot); const b = y + .55 * h / 2.6; T.cyl(x, b, y + h * .9, z, .05, .03, 5, '#5b4a3a', { fine: true }); for (let i = 0; i < tiers; i++) { const t = i / tiers, q = r * (1 - t * .72), Y = b + (h - .55) * (.12 + t * .84), k = (h - .5) / tiers * .4; T.put(new THREE.SphereGeometry(1, 7, 4).scale(q, k * 1.08, q).translate(x, Y, z), i & 1 ? '#c8dca0' : '#e6f2c0', { cell }); } T.post(x, z, .5); },
    // letters without a board
    text(t, x, y, z, w, h, fg, o = {}) { const W = o.px ?? min(1000, round(w / h * 90) + 20), H = o.py ?? 90; const cell = kit.paint(W, H, g => { g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = [t].flat(); l.forEach((q, i) => { const e = H / l.length; let s = e * .78; const F = () => g.font = `${o.font ?? 'bold'} ${s}px ${o.face ?? '"Helvetica Neue", Arial, sans-serif'}`; F(); s *= min(1, W * .97 / g.measureText(q).width); F(); g.fillText(q, W / 2, e * (i + .54)); }); }); return T.panel(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z, '#ffffff', { kind: 'cut', cell, ...o }); },
    hedge(p, w, h, cell, closed = false, y = 0, su = 1.2) {     // clipped hedge along points [x, z]; the scooter rides through one up to 1.2 m high, as on the medians
      const n = p.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = p[closed ? (i + n - 1) % n : max(i - 1, 0)], b = p[closed ? (i + 1) % n : min(i + 1, n - 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l * w / 2, v = -(b[0] - a[0]) / l * w / 2; L.push([p[i][0] + u, p[i][1] + v]); R.push([p[i][0] - u, p[i][1] - v]); }
      for (let i = 0; i < n - (closed ? 0 : 1); i++) { const j = (i + 1) % n, q = (c, e) => [c[0], y + T.land(...c) + e, c[1]], o = { cell, su }; T.quad(q(L[j], 0), q(L[i], 0), q(L[i], h), q(L[j], h), '#ffffff', o); T.quad(q(R[i], 0), q(R[j], 0), q(R[j], h), q(R[i], h), '#ffffff', o); T.quad(q(R[i], h), q(R[j], h), q(L[j], h), q(L[i], h), '#d8e6c0', o); if (!closed) { if (!i) T.quad(q(L[i], 0), q(R[i], 0), q(R[i], h), q(L[i], h), '#ffffff', o); if (j === n - 1) T.quad(q(R[j], 0), q(L[j], 0), q(L[j], h), q(R[j], h), '#ffffff', o); } if (h > 1.2) T.stop(...L[i], ...L[j], ...R[j], ...R[i]); }
    },
    // crown of leaf cards round (x, y, z), lit as one soft body
    crown(x, y, z, rx, ry, rz, n, size, cell, col = '#ffffff', o = {}) {
      const P = [], N = [], U = [], c = V(x, y, z); for (let i = 0; i < n; i++) { const a = i * 2.39996 + T.r(-.3, .3), h = 1 - 2 * (i + .5) / n, q = (1 - h * h) ** .5, k = T.r(.62, 1), d = V(cos(a) * q, h, sin(a) * q), p = V(x + d.x * rx * k, y + d.y * ry * k, z + d.z * rz * k), s = size * T.r(.75, 1.25), u = V(-sin(a), T.r(-.4, .4), cos(a)).normalize(), v = u.clone().cross(V(d.x, d.y * .6 + T.r(-.6, .6), d.z)).normalize(); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(p.x + (u.x * e + v.x * f) * s / 2, p.y + (u.y * e + v.y * f) * s / 2, p.z + (u.z * e + v.z * f) * s / 2); const m = d.clone(); m.y += .45; m.normalize(); N.push(m.x, m.y, m.z); U.push((e + 1) / 2, (f + 1) / 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return T.put(g, col, { kind: 'cut', cell, ...o });
    },
    // clipped or natural small tree
    tree(x, z, h, r, cell, { trunk = h * .4, col, bark = '#7a6a58', n = 46, size = r * .95, y = T.land(x, z) } = {}) { T.beam([x, y - .1, z], [x + T.r(-.1, .1) * h * .2, y + trunk + r * .4, z], .035 * h ** .8, .02 * h ** .8, bark, { n: 7 }); for (let i = 0; i < 4; i++) { const a = i * 1.7 + T.r(); T.beam([x, y + trunk * .85, z], [x + cos(a) * r * .6, y + trunk + (h - trunk) * .45, z + sin(a) * r * .6], .02 * h ** .8, .008 * h ** .8, bark, { n: 5, fine: true }); } T.crown(x, y + (h + trunk) / 2, z, r, (h - trunk) / 2, r, n, size, cell, col); T.post(x, z, .25); },
    // old street tree (dầu, sao): bare pale trunk, forks high up, crown in clumps
    giant(x, z, h, cell, { bark = '#b3a99a', col = '#d6ec9c', clumps = 6, y = T.land(x, z), wide = h * .2 } = {}) {
      const a0 = T.r(0, 6), lean = [T.r(-.5, .5), T.r(-.5, .5)], f = h * T.r(.48, .58), w = .026 * h; T.beam([x, y - .3, z], [x + lean[0] * .5, y + f * .5, z + lean[1] * .5], w * 1.25, w * .85, bark, { n: 6 }); T.beam([x + lean[0] * .5, y + f * .5, z + lean[1] * .5], [x + lean[0], y + f, z + lean[1]], w * .85, w * .72, bark, { n: 6 }); T.cyl(x, y - .3, y + .7, z, w * 1.9, w * 1.15, 6, bark);
      for (let i = 0; i < clumps; i++) { const a = a0 + i * 2.4, k = i ? T.r(.55, 1.05) : .1, t = i ? f + (h - f) * (.25 + .7 * i / clumps) : h * .95, q = [x + lean[0] + cos(a) * wide * k, y + t - wide * .28, z + lean[1] + sin(a) * wide * k]; T.beam([x + lean[0], y + f - .2, z + lean[1]], q, w * .5, w * .16, bark, { n: 4 }); T.crown(q[0], q[1] + wide * .2, q[2], wide * T.r(.5, .72), wide * T.r(.34, .46), wide * T.r(.5, .72), 17, wide * .62, cell, col); } T.post(x, z, w * 1.5);
    },
    // Norfolk pine: storeys of flat sprays
    pine(x, z, h, cell, y = T.land(x, z)) { T.beam([x, y, z], [x, y + h, z], .13, .03, '#6b5a4a', { n: 6 }); const k = round(h / .4); for (let i = 1; i < k; i++) { const e = i / k, w = h * .24 * (1 - e) ** .75 + .12, a0 = i * .7; for (let j = 0; j < 5; j++) { const a = a0 + j * PI * .4, X = cos(a), Z = sin(a), Y = y + .5 + (h - .4) * e, q = w * .34; T.quad([x + Z * q, Y, z - X * q], [x + X * w + Z * q, Y + w * .16, z + Z * w - X * q], [x + X * w - Z * q, Y + w * .16, z + Z * w + X * q], [x - Z * q, Y, z + X * q], '#ffffff', { kind: 'cut', cell }); } } T.post(x, z, .3); },
    // distant or small tree as n upright pictures through one trunk, lit from above
    card(x, z, h, w, cell, { n = 3, y = T.land(x, z), col = '#ffffff', a = T.r(0, 3), ...o } = {}) { const P = [], N = [], U = []; for (let i = 0; i < n; i++) { const c = cos(a + i * PI / n) * w / 2, s = sin(a + i * PI / n) * w / 2; for (const [e, f] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(x + c * e, y - .1 + h * f, z + s * e); N.push(c * e / w, .86, s * e / w); U.push((e + 1) / 2, .02 + f * .95); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return T.put(g, col, { kind: 'cut', cell, ...o }); },
    // Ends a build: every piece reports the same spot as its middle, so that the worker melts all into one mesh per material (6 at most) instead of one per 80 m square
    pack() { root.updateMatrixWorld(true); root.traverse(m => { if (m.isMesh) m.geometry.computeBoundingSphere = function () { this.boundingSphere = new THREE.Sphere(V(40, 0, 40).applyMatrix4(m.matrixWorld.clone().invert()), 1); }; }); return root; },
    // scooter, 1.8 m, front towards +z; leans on its stand
    scooter(x, z, ry, col, y = T.land(x, z)) {
      if (!kit.traffic) return;
      T.at(x, y, z, ry, () => { cur.rotation.z = .1; const o = { fine: true }, g = { fine: true, kind: 'gloss' }; for (const k of [-.62, .62]) T.put(new THREE.CylinderGeometry(.25, .25, .09, 10).rotateZ(PI / 2).translate(0, .25, k), '#1b1c1e', o);
        T.slab([[-.75, .42], [-.3, .3], [.2, .26], [.34, .5], [.5, .92], [.42, .98], [.26, .52], [0, .4], [-.1, .7], [-.72, .74]], -.13, .13, col, g).geometry.rotateY(-PI / 2); T.box(-.12, .12, .72, .82, -.7, 0, '#22211f', o); T.box(-.18, .18, .42, .92, .36, .45, col, g); T.box(-.33, .33, .98, 1.03, .36, .42, '#2a2a2a', o); T.box(-.09, .09, .88, 1.02, .44, .56, '#e9ecec', o); T.box(-.1, .1, .5, .6, -.86, -.72, '#c3272a', o); });
    },
    // robed standing figure h tall, simple but with shoulders, sleeves and veil or hair
    saint(x, y, z, h, col, { veil = false, arms = 'open', glow = 0, ry = 0 } = {}) {
      T.at(x, y, z, ry, () => { const k = h / 1.75, o = { glow }, b = (...a) => T.ball(a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4] * k, a[5] * k, a[6] ?? col, o); const g = T.turned([[.31, 0], [.3, .1], [.24, .5], [.2, .95], [.22, 1.2], [.235, 1.38], [.13, 1.5], [.07, 1.54]].map(q => q.map(v => v * k)), 0, 0, 0, 14, col, o); g.scale.z = .72; for (let i = 0; i < 5; i++) T.beam([(-.2 + i * .1) * k, .03 * k, .21 * k], [(-.12 + i * .06) * k, 1.05 * k, .15 * k], .035 * k, .035 * k, col, o); b(0, 1.64, .01, .092, .118, .1); if (veil) { b(0, 1.63, -.035, .13, .16, .115); b(0, 1.35, -.09, .22, .32, .1); } else { b(0, 1.67, -.03, .11, .12, .1); b(0, 1.55, .055, .07, .08, .06); }
        const arm = (s, e, w) => { T.beam([s * .2 * k, 1.38 * k, 0], [e[0] * k, e[1] * k, e[2] * k], .075 * k, .08 * k, col, { ...o, n: 7 }); T.beam([e[0] * k, e[1] * k, e[2] * k], [w[0] * k, w[1] * k, w[2] * k], .075 * k, .055 * k, col, { ...o, n: 7 }); b(...w, .05, .055, .05); };
        if (arms === 'open') for (const s of [-1, 1]) arm(s, [s * .32, 1.08, .05], [s * .36, .86, .22]); else { arm(-1, [-.32, 1.12, .06], [-.26, 1.36, .2]); arm(1, [.3, 1.08, .08], [.1, 1.12, .24]); T.box(.02 * k, .2 * k, 1.06 * k, 1.3 * k, .2 * k, .27 * k, col, o); } });
    },
  };
  // pictures that many places need
  const r = T.r, dots = (g, w, h, n, f) => { for (let i = 0; i < n; i++) f(r(0, w), r(0, h), r()); };
  T.pic = {
    tile: () => kit.paint(128, 128, (g, w, h) => { for (let i = -1; i < 9; i++) for (let j = 0; j < 8; j++) { const v = r(-14, 14); g.fillStyle = `rgb(${236 + v},${232 + v},${228 + v})`; g.fillRect(i * 16 + (j & 1) * 8, j * 16, 16, 16); g.fillStyle = 'rgba(60,20,10,.34)'; g.fillRect(i * 16 + (j & 1) * 8, j * 16 + 13.5, 16, 2.5); g.fillRect(i * 16 + (j & 1) * 8, j * 16, 1.3, 16); } }),
    glaze: () => kit.paint(128, 128, (g, w, h) => { for (let i = 0; i < 6; i++) { const x = i * w / 6, q = g.createLinearGradient(x, 0, x + w / 6, 0); q.addColorStop(0, '#1c3a30'); q.addColorStop(.22, '#2c5a47'); q.addColorStop(.5, '#86b39c'); q.addColorStop(.62, '#3f7560'); q.addColorStop(.85, '#254a3c'); q.addColorStop(1, '#182f27'); g.fillStyle = q; g.fillRect(x, -2, w / 6 + 1, h + 4); } for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(8,30,22,.45)'; g.fillRect(0, j * h / 6 + h / 6 - 3, w, 3); g.fillStyle = 'rgba(190,230,205,.2)'; g.fillRect(0, j * h / 6, w, 3); } }),
    drip: () => kit.paint(128, 40, (g, w, h) => { for (let i = 0; i < 6; i++) { const x = (i + .5) * w / 6; g.fillStyle = '#3a6b57'; g.beginPath(); g.arc(x, h * .4, w / 14, 0, 7); g.fill(); g.fillRect(x - w / 14, -2, w / 7, h * .4); g.fillStyle = '#9cc4b0'; g.beginPath(); g.arc(x, h * .4, w / 30, 0, 7); g.fill(); } g.fillStyle = '#274b3e'; g.fillRect(-2, -2, w + 4, h * .22); }),
    leaves: (hue = [74, 112, 34], n = 300, flower) => kit.paint(128, 128, (g, w, h) => { dots(g, w, h, n, (x, y, v) => { const d = hypot(x - w / 2, y - h / 2) / (w / 2); if (d > .98 - .25 * v) return; g.fillStyle = flower && r() < .22 ? flower : `rgb(${hue[0] * (.6 + v * .7) | 0},${hue[1] * (.6 + v * .7) | 0},${hue[2] * (.6 + v * .7) | 0})`; g.beginPath(); g.ellipse(x, y, 7, 3.6, r(0, 3.1), 0, 7); g.fill(); }); }),
    hedge: () => kit.paint(128, 128, (g, w, h) => { g.fillStyle = '#1f3519'; g.fillRect(-4, -4, w + 8, h + 8); dots(g, w, h, 520, (x, y, v) => { g.fillStyle = `rgb(${38 + v * 48 | 0},${62 + v * 56 | 0},${28 + v * 28 | 0})`; g.beginPath(); g.ellipse(x, y, 4.5, 2.4, r(0, 3.1), 0, 7); g.fill(); }); }),
    conifer: (hue = [46, 80, 44]) => kit.paint(150, 300, (g, w, h) => { g.fillStyle = '#5d4d3e'; g.fillRect(w / 2 - 3, 10, 6, h - 8); g.fillStyle = `rgb(${hue.map(c => c * .62 | 0)})`; for (let i = 0; i < 9; i++) { const e = i / 9, y = h * (.95 - e * .9), l = w * .4 * (1 - e) ** .8 + 2; g.beginPath(); g.moveTo(w / 2 - l, y); g.lineTo(w / 2, y - h * .19); g.lineTo(w / 2 + l, y); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const e = i / 26, y = h * (.93 - e * .89), l = w * .48 * (1 - e) ** .8 + 4; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = l * r(.7, 1.02), v = r(.7, 1.45); g.strokeStyle = `rgb(${hue[0] * v | 0},${hue[1] * v | 0},${hue[2] * v | 0})`; g.lineWidth = r(3.5, 6); g.beginPath(); g.moveTo(w / 2, y + r(-2, 2)); g.quadraticCurveTo(w / 2 + s * q * .6, y + 3 + k * 2, w / 2 + s * q, y - q * .16 + k * 3); g.stroke(); } } }),
    spray: () => kit.paint(128, 64, (g, w, h) => { g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 4 + i * 2.6, s = (1 - abs(i / 46 - .4)) * h * .6; for (const k of [-1, 1]) { g.strokeStyle = `rgb(${r(30, 58)},${r(58, 88)},${r(36, 52)})`; g.lineWidth = 4.6; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 9, h / 2 + k * s); g.stroke(); } } g.strokeStyle = '#5b5a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 6, h / 2); g.stroke(); }),
    stone: (a = [70, 74, 74], b = 36, joint = '#9b9c95') => kit.paint(160, 160, (g, w, h) => { g.fillStyle = joint; g.fillRect(-4, -4, w + 8, h + 8); for (let j = 0; j < 7; j++) for (let i = -1; i < 7; i++) { const x = i * 27 + (j & 1) * 13 + r(-3, 3), y = j * 23 + r(-2, 2), v = r(-b / 2, b / 2); g.fillStyle = `rgb(${a[0] + v | 0},${a[1] + v | 0},${a[2] + v | 0})`; g.beginPath(); for (let k = 0; k < 7; k++) { const t = k / 7 * 6.283; g.lineTo(x + 13 + cos(t) * r(11, 14.5), y + 11.5 + sin(t) * r(9.5, 12.5)); } g.fill(); } }),
    paver: (a = 120, b = 26) => kit.paint(128, 128, (g, w, h) => { g.fillStyle = `rgb(${a - 30},${a - 30},${a - 28})`; g.fillRect(-4, -4, w + 8, h + 8); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const v = a + r(-b / 2, b / 2); g.fillStyle = `rgb(${v | 0},${v + 2 | 0},${v + 4 | 0})`; g.fillRect(i * 32 + (j & 1) * 16 + .8, j * 16 + .8, 30.4, 14.4); } }),
  };
  return T;
}
const o1 = t => { const [a, b, c, d] = t; return t.length === 4 && (hypot(a[0] - d[0], a[1] - d[1]) < .1 || hypot(a[0] - b[0], a[1] - b[1]) < .1); };        // the top is a ridge, not a rectangle
