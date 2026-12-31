// Cảng cá Bến Đá: the fishing port under Núi Lớn, its quay with the long open shed, and the rafts of wooden boats lying off it.
// Sources: stills of the videos youtu.be/-_uXd3d0Jq4 (from the air: the rafts and the stilt shore), youtu.be/9DpDpETsHCA, youtu.be/S5gSxv6ybOI, youtu.be/02D9zbUpWiY, youtu.be/5KouXNcoleU, youtu.be/I-rkHQJKZow (boats close by, the quay);
// laodong.vn 947586; mia.vn 1258 (the bay from above Trần Phú); outlines of the quay, sheds and ice conveyor from OSM (ways 901408246, 790534906, 901408245, 901408247).
// Seen: hulls in blue, cyan, white and green with a pale band, "BV … TS" on the bow, dark red bottoms, tyres; white wheelhouses aft with blue trim and slatted rails, ladder masts, whips, flags; twelve to twenty boats side by side in rows,
// the quay on piles with a long roof on columns whose feet are painted red and white. Guessed: numbers of the boats, exact spots of the rafts (they change daily), shed heights, what stands on the quay.
import { brink } from '../strips.js';
import { tools } from '../solids.js';
import { fleet } from '../boats.js';
const { PI, cos, sin, hypot, atan2 } = Math;

export default kit => {
  const { ceil } = Math, tl = tools(kit), { T, R, grp, box, cyl, bar, geo, face, pairs, floorOf } = tl, { mesh, land } = kit, [X, Z] = kit.site.at, root = new T.Group(), F = { fine: true }, f = fleet(kit, tl, root), { boat, raft, flush } = f;
  // offshore rows as in the pictures from the air
  raft(-1545 - X, -4978 - Z, 1.35, 11, -.12); flush(); raft(-1530 - X, -5030 - Z, 1.2, 7, -.2); flush(); raft(-1478 - X, -5090 - Z, 2.3, 11, .75); flush();
  for (const [x, z, t, L] of [[-1600, -5046, 2.2, 21], [-1625, -5095, .6, 19], [-1500, -4930, 1.9, 20]]) boat(x - X, z - Z, t, { L }); flush();

  // the quay: frame with +x to the water, +z along it to the south
  const t = .3585, QX = -1668.6 - X, QZ = -4919.3 - Z, q = grp(root, QX, 0, QZ, t), c = cos(t), s = sin(t), at = (u, v) => [QX + u * c + v * s, QZ - u * s + v * c], Y = 2.45, post = (u, v, r) => kit.post(...at(u, v), r);
  const conc = kit.paint(256, 256, (g, w, h) => { g.fillStyle = '#96948c'; g.fillRect(-4, -4, w + 8, h + 8); for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.1)' : 'rgba(50,50,46,.12)'; g.fillRect(R() * w, R() * h, 3, 3); } for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(44,48,50,${.08 + R() * .16})`; g.beginPath(); g.ellipse(R() * w, R() * h, 10 + R() * 44, 6 + R() * 18, R() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(40,40,38,.55)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
  const edge = kit.paint(256, 64, (g, w, h) => { g.fillStyle = '#8f8c82'; g.fillRect(-4, -4, w + 8, h + 8); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(48,46,38,${R() * .3})`; g.fillRect(R() * w, 0, 3 + R() * 9, h * (.3 + R() * .7)); } });
  const tin = kit.paint(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 8) { const k = g.createLinearGradient(x, 0, x + 8, 0); k.addColorStop(0, '#74968a'); k.addColorStop(.5, '#a3c0b4'); k.addColorStop(1, '#6a8a80'); g.fillStyle = k; g.fillRect(x, 0, 8, h); } for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${R() < .6 ? '122,84,56' : '50,60,58'},${R() * .16})`; g.fillRect(R() * w, R() * h, 5 + R() * 24, 20 + R() * 100); } });
  const feet = kit.paint(32, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#c22e28' : '#e8e8e4'; g.fillRect(-4, i * 16, w + 8, 20); } });
  const ring = pairs([-1641.7, -4879.5, -1673.1, -4859.1, -1703.6, -4948, -1672.3, -4960.2, -1670.5, -4955.9, -1677.8, -4950.2, -1655.2, -4889.9, -1648.6, -4893.2]).map(([x, z]) => [x - X, z - Z]), n = ring.length;
  floorOf(root, ring, Y, 5, '#ffffff', { cell: conc }, true); for (let i = 0; i < n; i++) { const [a, b] = ring[i], [d, e] = ring[(i + 1) % n], l = hypot(d - a, e - b); box(root, l + .3, .75, .35, (a + d) / 2, Y - .77, (b + e) / 2, '#ffffff', { cell: edge }, -atan2(e - b, d - a)); }
  // piles under the water side, fenders of tyres, bollards
  for (let i = 0; i < 17; i++) for (const u of [1.5, -4]) bar(q, [u, -2.6, -31 + i * 3.9], [u, 2, -31 + i * 3.9], .26, u > 0 ? '#7d7a70' : '#5e5c55', {}, 6);
  for (let i = 0; i < n; i++) { const [a, b] = ring[i], [d, e] = ring[(i + 1) % n], l = hypot(d - a, e - b), k = ceil(l / 3.6); if (l > 45) continue; for (let j = 0; j < k; j++) { const u = (j + .5) / k, x = (a + (d - a) * u) * .97 + QX * .03, z = (b + (e - b) * u) * .97 + QZ * .03, y = land(x, z); if (y < 1.4) bar(root, [x, y - .4, z], [x, Y - .5, z], .26, '#706d64', {}, 6); } }
  f.frame(p => { const [a, b] = at(p[0], p[2]); return [a, p[1], b]; });
  for (let i = 0; i < 22; i++) f.tyre('fine', 2.2, Y - .75 - R() * .2, -30 + i * 2.85, .52, true);
  for (let i = 0; i < 9; i++) { cyl(q, .2, .17, .5, 1.45, Y, -28 + i * 7, '#4a4c4e', F, 8); cyl(q, .28, .28, .12, 1.45, Y + .5, -28 + i * 7, '#4a4c4e', F, 8); }

  brink(ring, Y, land, kit.wall);
  // the long shed: columns with red and white feet, steel trusses, two-sided roof with a raised lantern
  const e0 = Y + 4.1, rd = Y + 6.1, quad = (a, b, d, e, k, o) => q.add(mesh(geo([a, b, d, e], [0, 1, 2, 0, 2, 3], [[0, 0], [1, 0], [1, 1], [0, 1]]), k, o));
  for (let i = 0; i < 11; i++) { const v = -29.5 + i * 6; for (const u of [-10.4, -1]) { box(q, .34, 4.1, .34, u, Y, v, '#c4c6c2'); box(q, .4, 1.2, .4, u, Y, v, '#ffffff', { cell: feet }); post(u, v, .32); }
    bar(q, [-11, e0, v], [-.4, e0, v], .09, '#6d7f8c', F, 4); for (const g of [-1, 1]) { bar(q, [-5.7 + g * 5.6, e0, v], [-5.7, rd - .1, v], .08, '#6d7f8c', F, 4); for (const k of [.33, .66]) { bar(q, [-5.7 + g * 5.6 * k, e0, v], [-5.7 + g * 5.6 * k, e0 + 1.9 * (1 - k), v], .05, '#6d7f8c', F, 4); } }
    if (i < 10) { box(q, .12, .07, 1.7, -5.7, e0 - .25, v + 3, '#f6f8ee', { glow: 1 }); for (const u of [-10.4, -1]) bar(q, [u, e0, v], [u, e0, v + 6], .08, '#6d7f8c', F, 4); } }
  for (let i = 0; i < 9; i++) { const a = -31 + i * 6.9, b = a + 6.9, E = e0 + .0, w = 7.1, ye = e0 - .42; quad([-5.7 + w, ye, b], [-5.7 + w, ye, a], [-5.7, rd, a], [-5.7, rd, b], '#ffffff', { kind: 'cut', cell: tin }); quad([-5.7 - w, ye, a], [-5.7 - w, ye, b], [-5.7, rd, b], [-5.7, rd, a], '#ffffff', { kind: 'cut', cell: tin }); }
  for (const v of [-31, 31.1]) q.add(mesh(geo([[-12.8, e0 - .42, v], [1.4, e0 - .42, v], [-5.7, rd, v]], [0, 1, 2], [[0, 0], [1, 0], [.5, 1]]), '#ffffff', { kind: 'cut', cell: tin }));
  face(q, 8, 1.1, -5.7, e0 + .35, 31.2, 0, '#ffffff', { cell: kit.sign('CẢNG CÁ BẾN ĐÁ', { w: 1024, h: 140, bg: '#1d57a6' }), glow: .25 });
  // on the quay: stacks of crates, blue drums, scales, trolleys, foam boxes, nets being mended
  const stack = (u, v, hN, k) => { for (let j = 0; j < hN; j++) f.bx('fine', .66, .27, .44, u + (R() - .5) * .05, Y + j * .29, v + (R() - .5) * .05, k); };
  for (let i = 0; i < 46; i++) { const u = -9.4 + (i % 3) * .75 + (i % 7 > 3 ? 5 : 0), v = -27 + (i / 3 | 0) * 3.6 + R() * .3; stack(u, v, 2 + R() * 5 | 0, ['#d23c30', '#3fa060', '#e6b02e', '#2f74c0'][(i / 3 | 0) % 4]); }
  for (let i = 0; i < 14; i++) { const u = -13.6 + R() * 1.4, v = -26 + i * 3.7; cyl(q, .3, .3, .9, u, Y, v, i % 4 ? '#2a68b4' : '#2f8a5c', F, 10); if (i % 3 === 0) post(u, v, .35); }
  for (let i = 0; i < 12; i++) f.bx('fine', .9, .5, .6, -3.2 + (i % 2) * 1, Y + (i % 3) * .5, -20 + (i / 3 | 0) * 9, i % 2 ? '#e9ecea' : '#e8b72e');
  for (let i = 0; i < 5; i++) f.heap('body', 3, .8, 2.2, -15.6, Y, -28 + i * 11 + R() * 3, f.pick([['#2f6a54', '#3a7c62', '#28584a'], ['#2f5f9a', '#3a70ae', '#28508a'], ['#8a6a48', '#a07e58', '#755a3c']]));
  f.frame(); flush();
  // a cold truck waiting at the landward side
  if (kit.traffic) { const g = grp(q, -16.5, Y, 8, .05); box(g, 2.2, 2.3, 5, 0, .95, -1, '#eef0ef'); box(g, 2.05, 1.75, 1.7, 0, .6, 2.6, '#2f6fbe', { kind: 'gloss' }); face(g, 1.8, .7, 0, 1.75, 3.46, 0, '#1f2a30', { kind: 'gloss' }); box(g, 2.1, .3, 6.6, 0, .55, 0, '#33363a'); for (const u of [-.95, .95]) for (const v of [-2.4, -1.3, 2.4]) { const w = cyl(g, .45, .45, .3, u, .3, v, '#1c1d1f', {}, 9); w.rotation.z = PI / 2; } for (const u of [-.75, .75]) box(g, .3, .2, .06, u, .85, 3.45, '#fff4d4', { glow: .8 }); kit.wall([[-1.1, -3.6], [1.1, -3.6], [1.1, 3.5], [-1.1, 3.5]].map(([a, b]) => at(-16.5 + a, 8 + b)).flat()); }
  // office on the south arm (901408245) and the ice conveyor on the north one (901408247)
  { const g = grp(root, -1651.8 - X, Y, -4884.1 - Z, 1.13 - PI / 2), w = 13.4, d = 9, h = 3.6; box(g, d + 4, h, w - 1, 0, 0, 0, '#e2dcc6'); box(g, d + 4.9, .22, w, 0, h, 0, '#b8b4a8'); box(g, d + 4.3, .7, .16, 0, h + .2, (w - .6) / 2, '#4a7fae'); box(g, d + 4.3, .7, .16, 0, h + .2, -(w - .6) / 2, '#4a7fae'); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const u = -4.6 + i * 3.05, v = m * (w - 1) / 2; if (m > 0 && i === 1) { box(g, 1.3, 2.3, .06, u, .05, v, '#3b5a72'); continue; } box(g, 1.5, 1.2, .05, u, 1.15, v, '#26343c', { kind: 'gloss', glow: .5 }); for (const y of [1.05, 2.35]) box(g, 1.75, .1, .22, u, y, v + m * .05, '#f0eee4'); for (const x of [-.8, 0, .8]) box(g, .09, 1.2, .16, u + x, 1.15, v + m * .04, '#f0eee4', F); } for (const m of [-1, 1]) for (const v of [-3.6, 0, 3.6]) { const u = m * (d + 4) / 2; box(g, .05, 1.2, 1.5, u, 1.15, v, '#26343c', { kind: 'gloss', glow: .5 }); for (const y of [1.05, 2.35]) box(g, .22, .1, 1.75, u + m * .05, y, v, '#f0eee4'); for (const x of [-.8, 0, .8]) box(g, .16, 1.2, .09, u + m * .04, 1.15, v + x, '#f0eee4', F); } kit.wall([[-1642.7, -4880.8], [-1654.9, -4875.1], [-1660, -4886.5], [-1648.2, -4892.2]].map(([x, z]) => [x - X, z - Z]).flat()); }
  { const a = [-1700.2 - X, Y + 4.6, -4941.4 - Z], b = [-1673.6 - X, Y + 2.7, -4955.2 - Z], g = grp(root), yaw = atan2(b[0] - a[0], b[2] - a[2]), l = hypot(b[0] - a[0], b[2] - a[2]), m = box(g, 1.1, .8, l, 0, 0, 0, '#8fa2a8'); g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .4, (a[2] + b[2]) / 2); g.rotation.set(atan2(a[1] - b[1], l), yaw, 0, 'YXZ'); box(g, 1.5, .1, l + .4, 0, 1.05, 0, '#ffffff', { cell: tin }); for (let i = 0; i < 9; i++) for (const u of [-.6, .6]) box(g, .08, 1.05, .08, u, 0, -l / 2 + .3 + i * (l - .6) / 8, '#5f747c', F);
    for (const k of [.12, .42, .72, .97]) { const x = a[0] + (b[0] - a[0]) * k, z = a[2] + (b[2] - a[2]) * k, y = a[1] + (b[1] - a[1]) * k - .4; for (const u of [-.7, .7]) { const px = x + cos(yaw) * u, pz = z - sin(yaw) * u; bar(root, [px, Y - .1, pz], [px, y, pz], .09, '#5f747c', {}, 5); } } box(root, .8, 1.5, .8, b[0], Y + 1.3, b[2], '#7f9298', {}, yaw); }
  // boats at the quay, bows or sides to it, sampans between them
  const near = (u, v, a, o) => { const [x, z] = at(u, v); boat(x, z, t + a, { full: true, ...o }); };
  near(5.6, -19, 0, { L: 21, kind: 0, look: f.LOOKS[0], lit: true }); near(5.6, 7, 0, { L: 20, kind: 1, look: f.LOOKS[4], lit: true }); near(12, -17, 0, { L: 20, kind: 0, look: f.LOOKS[3] }); near(12.2, 8, .04, { L: 21, kind: 0, look: f.LOOKS[1] }); near(18.5, -12, -.05, { L: 19, look: f.LOOKS[5], lit: true, full: false }); flush();
  const SM = [['#26272a', '#3a3230', '#8a2a24', '#26272a', '#e0a92c', '#2f86c8', '#e0a92c', '#ffffff'], ['#2470b8', '#2470b8', '#c23a2c', '#7a2a24', '#e8bc2c', '#3a9ac8', '#e8bc2c', '#ffffff'], ['#5a4a3c', '#6a5848', '#4a7a9a', '#3a302a', '#5a9ac0', '#3a7aa8', '#8a8a80', '#ffffff']];
  for (const [u, v, a, L] of [[4.6, 24, .1, 9], [24, 14, 1.2, 10], [30, -30, 2.6, 11], [8, -46, .9, 10], [44, 2, -.7, 11], [40, 34, 2.1, 9], [58, -22, .4, 10]]) { const [x, z] = at(u, v); boat(x, z, t + a, { L, B: 3.6, kind: 2, look: SM[R() * 3 | 0], tyres: 2, eye: true, lit: R() < .3 }); } flush();
  return root;
};
