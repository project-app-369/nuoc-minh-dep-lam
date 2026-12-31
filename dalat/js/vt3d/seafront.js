// Drawing tools of the big landmarks on the sea front (cable car, hotels, malls, ferry pier): triangles are collected and handed to kit.mesh in a few pieces.
const { sin, cos, PI, hypot, abs, max, min, floor, ceil } = Math, lerp = (a, b, t) => a + (b - a) * t;

export function tools(kit, turn = 0) {
  const { THREE } = kit, soups = new Map(), tones = new Map(), root = new THREE.Group(), ct = cos(turn), st = sin(turn); root.rotation.y = turn; let zone = 0;
  const tone = h => tones.get(h) ?? (tones.set(h, new THREE.Color(h).toArray()), tones.get(h)), G = (x, z) => kit.land(x * ct + z * st, z * ct - x * st), out = (x, z) => [x * ct + z * st, z * ct - x * st];
  const v3 = (a, b, c) => { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2], l = hypot(...n) || 1; return n.map(v => v / l); };
  const fan = (c, hs = []) => { const all = [c, ...hs].flat(); return THREE.ShapeUtils.triangulateShape(c, hs).filter(([i, j, k]) => { const a = all[i], b = all[j], d = all[k]; return abs((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x)) > 1e-7; }).map(([i, j, k]) => { const a = all[i], b = all[j], d = all[k]; return (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) > 0 ? [i, j, k] : [i, k, j]; }); };          // triangles, always anticlockwise
  // material: { c colour, kind, glow, fine, cell }; uv in the cell; ns normals per corner (else flat)
  function tri(m, p, uv, ns) {
    const [a, b, c] = p, k = `${m.kind ?? 'matt'}|${m.glow ?? 0}|${m.fine ? 1 : 0}|${zone}`; let s = soups.get(k); if (!s) soups.set(k, s = { m, zone, P: [], N: [], T: [], C: [] });
    const n = ns ? null : v3(a, b, c), t = tone(m.c ?? '#ffffff'), [u0, v0, u1, v1] = m.cell ?? [.5, 0, .5, 0];
    for (let i = 0; i < 3; i++) { s.P.push(...p[i]); s.N.push(...(ns ? ns[i] : n)); s.T.push(u0 + (u1 - u0) * (uv ? uv[i][0] : 0), v0 + (v1 - v0) * (uv ? uv[i][1] : 0)); s.C.push(...t); }
  }
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], quad = (m, a, b, c, d, uv = UV, ns) => { tri(m, [a, b, c], [uv[0], uv[1], uv[2]], ns && [ns[0], ns[1], ns[2]]); tri(m, [a, c, d], [uv[0], uv[2], uv[3]], ns && [ns[0], ns[2], ns[3]]); };
  // frame of a wall from p to q (plan points [x, z]): u along it, y up, w out of it. Rings run so that the front (+z) goes left to right.
  const wallOf = (p, q, y = 0) => { const L = hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, f = (u, h, w = 0) => [p[0] + dx * u - dz * w, y + h, p[1] + dz * u + dx * w]; f.L = L; return f; };
  const spot = (x, z, a = 0, y = 0) => wallOf([x, z], [x + cos(a), z - sin(a)], y);                 // turned by a like rotation.y
  const box = (f, m, u0, u1, y0, y1, w0, w1, faces = 'lrtbf') => {
    if (faces.includes('f')) quad(m, f(u0, y0, w1), f(u1, y0, w1), f(u1, y1, w1), f(u0, y1, w1)); if (faces.includes('k')) quad(m, f(u1, y0, w0), f(u0, y0, w0), f(u0, y1, w0), f(u1, y1, w0));
    if (faces.includes('l')) quad(m, f(u0, y0, w0), f(u0, y0, w1), f(u0, y1, w1), f(u0, y1, w0)); if (faces.includes('r')) quad(m, f(u1, y0, w1), f(u1, y0, w0), f(u1, y1, w0), f(u1, y1, w1));
    if (faces.includes('t')) quad(m, f(u0, y1, w1), f(u1, y1, w1), f(u1, y1, w0), f(u0, y1, w0)); if (faces.includes('b')) quad(m, f(u0, y0, w0), f(u1, y0, w0), f(u1, y0, w1), f(u0, y0, w1));
  };
  const face = (f, m, u0, u1, y0, y1, w = 0, uv) => quad(m, f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), uv);
  const flat = (m, ring, y, up = true) => { const c = ring.map(([x, z]) => new THREE.Vector2(x, -z)); for (const t of fan(c)) { const p = (up ? t : [t[0], t[2], t[1]]).map(i => [ring[i][0], y, ring[i][1]]); tri(m, p); } };
  // wall u0..u1, y0..y1 with holes; hole: { p: [[u, y] ...] anticlockwise, dep, glass (material), side (material) }
  function holed(f, m, u0, u1, y0, y1, holes) {
    const V = (a, b) => new THREE.Vector2(a, b), c = [V(u0, y0), V(u1, y0), V(u1, y1), V(u0, y1)], hs = holes.map(h => h.p.map(([a, b]) => V(a, b)).reverse()), all = [c, ...hs].flat();
    for (const t of fan(c, hs)) tri(m, t.map(i => f(all[i].x, all[i].y)), t.map(i => [(all[i].x - u0) / (u1 - u0), (all[i].y - y0) / (y1 - y0)]));
    for (const { p, dep = .3, glass, side = m, noSill } of holes) {
      const a = min(...p.map(q => q[0])), b = max(...p.map(q => q[0])), d = min(...p.map(q => q[1])), e = max(...p.map(q => q[1]));
      const plain = { ...side, cell: undefined }; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if (noSill && q[1] === d && r[1] === d) return; quad(plain, f(q[0], q[1], 0), f(r[0], r[1], 0), f(r[0], r[1], -dep), f(q[0], q[1], -dep)); });
      if (glass) for (const t of fan(p.map(([x, y]) => V(x, y)))) tri(glass, t.map(i => f(p[i][0], p[i][1], -dep)), t.map(i => [(p[i][0] - a) / (b - a), (p[i][1] - d) / (e - d)]));
    }
  }
  const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], arch = (a, b, c, d, rise = (b - a) / 2, n = 8) => { const r = (b - a) / 2, l = [[a, c], [b, c]]; for (let i = 0; i <= n; i++) { const t = PI * i / n; l.push([(a + b) / 2 + r * cos(t), d + rise * sin(t)]); } return l; };
  // moulding: profile [[out, y] ...] carried along plan points with mitred corners
  function sweep(m, path, prof, closed = false, caps = true) {
    const n = path.length, off = path.map((p, i) => { const a = path[(i - 1 + n) % n], b = path[(i + 1) % n], d1 = i || closed ? [p[0] - a[0], p[1] - a[1]] : null, d2 = i < n - 1 || closed ? [b[0] - p[0], b[1] - p[1]] : null, N = d => { const l = hypot(...d) || 1; return [-d[1] / l, d[0] / l]; };
      const u = N(d1 ?? d2), w = N(d2 ?? d1), k = max(1 + u[0] * w[0] + u[1] * w[1], .3); return [(u[0] + w[0]) / k, (u[1] + w[1]) / k]; });
    const at = (i, [o, y]) => [path[i][0] + off[i][0] * o, y, path[i][1] + off[i][1] * o];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; for (let k = 0; k + 1 < prof.length; k++) quad(m, at(i, prof[k]), at(j, prof[k]), at(j, prof[k + 1]), at(i, prof[k + 1])); }
    if (!closed && caps) for (const [i, s] of [[0, 1], [n - 1, 0]]) for (let k = 1; k + 1 < prof.length; k++) { const t = [at(i, prof[0]), at(i, prof[k]), at(i, prof[k + 1])]; tri(m, s ? [t[0], t[2], t[1]] : t); tri(m, s ? t : [t[0], t[2], t[1]]); }
  }
  const push = (path, d, closed) => { const n = path.length; return path.map((p, i) => { const a = path[(i - 1 + n) % n], b = path[(i + 1) % n], N = (s, e) => { const l = hypot(e[0] - s[0], e[1] - s[1]) || 1; return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; }; const u = i || closed ? N(a, p) : N(p, b), w = i < n - 1 || closed ? N(p, b) : N(a, p), k = max(1 + u[0] * w[0] + u[1] * w[1], .3); return [p[0] + (u[0] + w[0]) / k * d, p[1] + (u[1] + w[1]) / k * d]; }); };
  // turned body: profile [[r, y] ...] upwards, round (x, z); smooth
  function lathe(m, x, y, z, prof, n = 10, sx = 1, sz = 1) {
    const nn = prof.map((p, i) => { const a = prof[max(i - 1, 0)], b = prof[min(i + 1, prof.length - 1)], l = hypot(b[1] - a[1], b[0] - a[0]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
    for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, b = (j + 1) / n * 2 * PI, P = (p, t) => [x + p[0] * sin(t) * sx, y + p[1], z + p[0] * cos(t) * sz], N = (q, t) => [q[0] * sin(t), q[1], q[0] * cos(t)];
      for (let i = 0; i + 1 < prof.length; i++) { const p = prof[i], q = prof[i + 1], uv = [[j / n, i / (prof.length - 1)], [(j + 1) / n, i / (prof.length - 1)], [(j + 1) / n, (i + 1) / (prof.length - 1)], [j / n, (i + 1) / (prof.length - 1)]];
        if (p[0] > .001) tri(m, [P(p, a), P(p, b), P(q, b)], [uv[0], uv[1], uv[2]], [N(nn[i], a), N(nn[i], b), N(nn[i + 1], b)]); if (q[0] > .001) tri(m, [P(p, a), P(q, b), P(q, a)], [uv[0], uv[2], uv[3]], [N(nn[i], a), N(nn[i + 1], b), N(nn[i + 1], a)]); } }
  }
  const cyl = (m, x, y0, y1, z, r0, r1 = r0, n = 10, cap = true) => { lathe(m, x, 0, z, [[r0, y0], [r1, y1]], n); if (cap) lathe(m, x, 0, z, [[r1, y1], [0, y1 + .001]], n); };
  const ball = (m, x, y, z, rx, ry = rx, rz = rx, n = 8) => lathe(m, x, y, z, [...Array(ceil(n / 2) + 1)].map((_, i, l) => { const t = -PI / 2 + PI * i / (l.length - 1); return [cos(t) * rx, sin(t) * ry]; }), n, 1, rz / rx);
  // stick between two points, square or round
  function stick(m, a, b, r, n = 4, r1 = r) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1, z = d.map(v => v / l), h = abs(z[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = v3([0, 0, 0], h, z), y = v3([0, 0, 0], z, x); const P = (p, t, q) => p.map((v, i) => v + (x[i] * cos(t) + y[i] * sin(t)) * q), N = t => x.map((v, i) => v * cos(t) + y[i] * sin(t));
    for (let j = 0; j < n; j++) { const s = (j + .5) / n * 2 * PI, e = (j + 1.5) / n * 2 * PI; quad(m, P(a, s, r), P(a, e, r), P(b, e, r1), P(b, s, r1), UV, n > 4 ? [N(s), N(e), N(e), N(s)] : undefined); } }
  // ground cover: a ring laid over the land in squares of `step`, each with the whole picture of its material
  function drape(m, ring, lift = .06, step = 4, level) {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), cut = (r, k, v, s) => { const o = []; r.forEach((p, i) => { const q = r[(i + 1) % r.length], a = (p[k] - v) * s >= 0, b = (q[k] - v) * s >= 0; if (a) o.push(p); if (a !== b) { const t = (v - p[k]) / (q[k] - p[k]); o.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }); return o; };
    for (let i = floor(min(...xs) / step); i * step < max(...xs); i++) { const col = cut(cut(ring, 0, i * step, 1), 0, (i + 1) * step, -1); if (col.length < 3) continue; for (let j = floor(min(...zs) / step); j * step < max(...zs); j++) {
      const r = cut(cut(col, 1, j * step, 1), 1, (j + 1) * step, -1).filter((p, i, l) => { const q = l[(i + 1) % l.length]; return hypot(p[0] - q[0], p[1] - q[1]) > .01; }); if (r.length < 3) continue;
      for (const t of fan(r.map(([x, z]) => new THREE.Vector2(x, -z)))) { const q = t.map(k => r[k]); tri(m, q.map(([x, z]) => [x, (level ?? G(x, z)) + lift, z]), q.map(([x, z]) => [x / step - i, z / step - j])); } } }
  }
  const oval = (x, z, a, b = a, n = 24, t0 = 0, t1 = 2 * PI) => [...Array(n + (t1 - t0 < 6.28 ? 1 : 0))].map((_, i) => { const t = t0 + (t1 - t0) * i / n; return [x + a * cos(t), z - b * sin(t)]; });
  // kerb or hedge along points, following the land
  const strip = (m, path, w, h, closed, lift = 0) => { const n = path.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const p = path[i], q = path[(i + 1) % n], f = wallOf(p, q), a = G(...p) + lift, b = G(...q) + lift, L = f.L, c = [f(0, a - .2, w / 2), f(L, b - .2, w / 2), f(L, b + h, w / 2), f(0, a + h, w / 2), f(0, a - .2, -w / 2), f(L, b - .2, -w / 2), f(L, b + h, -w / 2), f(0, a + h, -w / 2)]; quad(m, c[0], c[1], c[2], c[3]); quad(m, c[5], c[4], c[7], c[6]); quad(m, c[3], c[2], c[6], c[7]); if (!closed && !i) quad(m, c[4], c[0], c[3], c[7]); if (!closed && i === n - 2) quad(m, c[1], c[5], c[6], c[2]); } };
  const paint = (w, h, draw) => kit.paint(w, h, draw), noise = (c, w, h, cols, n, s = 3) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[floor(kit.random() * cols.length)]; c.fillRect(kit.random() * w - s / 2, kit.random() * h - s / 2, s * (.5 + kit.random()), s * (.5 + kit.random())); } };
  const words = (text, w, h, fg, font, o = {}) => paint(w, h, c => { if (o.bg) { c.fillStyle = o.bg; c.fillRect(-4, -4, w + 8, h + 8); } c.textAlign = 'center'; c.textBaseline = 'middle'; const l = [text].flat(); l.forEach((t, i) => { let s = h / l.length * (o.fill ?? .8); c.font = font.replace('$', s); s *= min(1, w * .97 / c.measureText(t).width); c.font = font.replace('$', s); if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = s * .08; c.strokeText(t, w / 2, h * (i + .54) / l.length); } c.fillStyle = fg; c.fillText(t, w / 2, h * (i + .54) / l.length); }); });
  // one mesh per zone, kind and fine: every piece of a zone gets the same bounds (an empty triangle between the corners), so the workshop puts them in the same bag
  const done = () => {
    const B = new Map(); for (const { zone: q, P } of soups.values()) { const b = B.get(q) ?? [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; B.set(q, b); for (let i = 0; i < P.length; i++) { b[i % 3] = min(b[i % 3], P[i]); b[3 + i % 3] = max(b[3 + i % 3], P[i]); } }
    for (const { m, zone: q, P, N, T, C } of soups.values()) { const b = B.get(q); P.push(...b, ...b.slice(0, 3)); for (let i = 0; i < 3; i++) { N.push(0, 1, 0); T.push(.5, 0); C.push(1, 1, 1); } const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['color', C, 3]].forEach(([k, a, n]) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n))); root.add(kit.mesh(g, '#ffffff', { kind: m.kind ?? 'matt', glow: m.glow ?? 0, fine: !!m.fine, cell: [0, 0, 1, 1] })); }
    return root;
  };
  return { root, G, out, tri, quad, wallOf, spot, box, face, flat, holed, rect, arch, sweep, push, lathe, cyl, ball, stick, drape, oval, strip, paint, noise, words, done, zone: q => { zone = q; }, post: (x, z, r) => kit.post(...out(x, z), r), stop: l => kit.wall(l.flatMap(p => out(...p))) };
}
