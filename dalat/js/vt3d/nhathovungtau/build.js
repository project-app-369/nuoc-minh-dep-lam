// Nhà thờ Giáo xứ Vũng Tàu, 1 Trần Hưng Đạo.
// Seen in photographs: odwintravel.vn 10/2025 and the film youtube g-TaZ4YWQGs 9/2023 (orange paint and grey paved court since the works begun 22/9/2022),
// nhathoconggiaovietnam.com 2022 (north side, front at night), giothanhle.net (from the air), mia.vn (back from the air), giaophanbaria.org: gable with the stepped
// window under a stubby cross, porch and side bay with three green glazed roofs, stone-footed belfry with little hoods, two white statues, saw-tooth of the transept, choir.
// Guessed: heights (taken off a level photograph against the mapped width: gable 15.6 m, belfry 24.4 m), the back wall's small parts, the south side, the gate since 2023.
import { tools } from '../tools.js';
const { min, max, abs, round, hypot, sin, cos, PI } = Math;

const WALL = '#f2b983', WHITE = '#f4f2ec', ROOF = '#d47a58', DARK = '#1d2422', CX = -.5, STEP = '#4a565b';
export default kit => {
  const T = tools(kit, kit.site.turn), { box, slab, panel, quad, beam, at, tier } = T, G = T.pic, tile = G.tile(), glaze = G.glaze(), drip = G.drip(), stone = G.stone(), hedge = G.hedge(), paver = G.paver(92, 22), leaf = G.leaves(), spray = G.spray(), green = { cell: glaze, edge: drip, col: '#dcd8d0' };
  const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], lit = { glow: .16 };
  const lattice = kit.paint(64, 256, (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(-2, -2, w + 4, h + 4); for (let j = 0; j < 13; j++) for (let i = 0; i < 2; i++) { g.fillStyle = '#39443f'; g.fillRect(8 + i * 27, 6 + j * 19.4, 20, 13); g.fillStyle = 'rgba(255,226,160,.25)'; g.fillRect(8 + i * 27, 15 + j * 19.4, 20, 4); } });
  const arch = (x, w, y0, ys, ya) => { const p = [[x - w / 2, y0], [x + w / 2, y0]], q = i => [w * cos(i * PI / 21) - w / 2, ys + (ya - ys) * sin(i * PI / 21) / .866]; for (let i = 0; i <= 7; i++) { const [a, b] = q(i); p.push([x + a, b]); } for (let i = 6; i >= 0; i--) { const [a, b] = q(i); p.push([x - a, b]); } return p; };
  const trimOf = (p, q, z0, z1, col) => { const n = p.length; for (let i = 1; i < n; i++) if (i > 0) { const a = p[i], b = p[(i + 1) % n]; if (i === n - 1) beam([a[0], a[1], z1], [b[0], b[1], z1], q, z1 - z0, col, lit); else beam([a[0], a[1], z1], [b[0], b[1], z1], q, z1 - z0, col, lit); } };
  const mini = (x, y, z, w, d) => { tier(rect(x - w / 2, x + w / 2, z - .1, z + d), rect(x - w * .33, x + w * .33, z - .1, z + d * .45), y, .34, { ...green, lift: .1, su: 1.4, rows: 1, r: .04, drop: .22, skip: [2] }); box(x - w * .3, x + w * .3, y + .3, y + .72, z, z + d * .42, WHITE); tier(rect(x - w * .38, x + w * .38, z - .1, z + d * .75), rect(x - w * .2, x + w * .2, z - .05, z + .05), y + .72, .42, { ...green, lift: .08, su: 1.4, rows: 1, r: .04, drop: .1, skip: [2] }); };
  const hood = (x, y, z, w = 1.15) => { tier(rect(x - w / 2, x + w / 2, z - .1, z + .55), rect(x - w * .3, x + w * .3, z - .05, z + .05), y, .22, { ...green, lift: .05, su: 1.2, rows: 1, r: .03, drop: .14, skip: [2] }); box(x - .16, x + .16, y - .95, y - .1, z, z + .2, WHITE, { glow: .9 }); };

  // End wall of nave or transept: gable, stepped window, white edges. half: half width; the middle is left to `centre`
  const gable = (half, centre) => {
    const E = 7.6, A = 15.7, w = 5.3, p = [[-half, -.6], [half, -.6], [half, E], [0, A], [-half, E]], open = [[-w, .5], [w, .5], [w, 6.4], [0, 13], [-w, 6.4]];
    slab(p, -.55, 0, WALL, { holes: [open], ...lit }); panel(-w, w, .5, 6.4, -.42, '#3a4a4a', { glow: .55 }); T.tris([T.V(-w, 6.4, -.42), T.V(w, 6.4, -.42), T.V(0, 13, -.42)], '#3a4a4a', { glow: .55 });
    for (const s of [-1, 1]) {
      beam([s * half, E, -.27], [0, A, -.27], .85, .2, WHITE); beam([s * (half - .05), -.5, -.25], [s * (half - .05), E, -.25], .8, .22, WHITE);                                                                     // edges
      beam([s * (w + .2), 6.4, .1], [0, 13.25, .1], .75, .5, WALL, lit); beam([s * (w - .1), 6.4, .06], [0, 12.85, .06], .7, .14, WHITE, lit); box(s * w - (s > 0 ? 0 : .45), s * w + (s > 0 ? .45 : 0), 0, 6.5, -.1, .4, WALL, lit); box(s * (w - .05) - .08, s * (w - .05) + .08, .4, 6.4, -.1, .42, WHITE, lit);
    }
    for (const [y, a] of [[10.15, 3], [8.25, 4.35], [6.35, 5.95]]) { box(-a, a, y - .14, y + .14, -.3, .75, WALL, lit); box(-a - .05, a + .05, y + .1, y + .2, -.3, .82, WHITE, lit); }
    for (const y of [2.35, 4.35]) for (const s of [-1, 1]) { const a = s > 0 ? 3.2 : -5.95, b = s > 0 ? 5.95 : -3.2; box(a, b, y - .12, y + .12, -.3, .62, WALL, lit); box(a - .03, b + .03, y + .09, y + .17, -.3, .68, WHITE, lit); }
    for (const s of [-1, 1]) for (const [y0, y1] of [[.5, 2.2], [2.5, 4.2], [4.5, 6.2]]) { box(s * 4.2 - .32, s * 4.2 + .32, y0, y1, -.3, .02, WHITE, { glow: .5 }); for (const q of [3.55, 4.82]) box(s * q - .06, s * q + .06, y0, y1, -.35, .08, WHITE, { glow: .5 }); }
    for (let i = -4; i <= 4; i++) for (const [y0, y1] of [[6.5, 8.1], [8.4, 10], [10.3, 12.6]]) { const top = min(y1, 13 - abs(i * .95) / w * 6.6 - .35), k = i & 1 ? .1 : .26; if (top - y0 > .3) slab([[i * .95 - k, y0], [i * .95 + k, y0], [i * .95 + k, top - k * .6], [i * .95, top + k * .5], [i * .95 - k, top - k * .6]], -.32, .04, WHITE, { glow: .5 }); }
    centre();
  };
  const stub = (x, y, z, k = 1) => { for (const [a, b, c] of [[.24, .72, .2], [.66, .25, .17]]) { box(x - a * k, x + a * k, y + (.72 - b) * k + .1, y + (.72 + b) * k + .1, z - c, z + c, WHITE, { glow: .9 }); box(x - (a - .07) * k, x + (a - .07) * k, y + (.8 - b) * k + .1, y + (.64 + b) * k + .1, z - c - .04, z + c + .04, '#dfe6e4', { glow: 1 }); } };

  at(CX, 0, 0, 0, () => {
    // --- nave
    const H = 7.8, plinth = (a, b, col = '#ffffff') => quad(a, b, [b[0], 1.55, b[2]], [a[0], 1.55, a[2]], col, { cell: stone, su: 1.55 });
    at(0, 0, 23, 0, () => gable(H, () => { }));
    stub(0, 15.5, 22.72, 1.05);
    box(-H, H, -.6, 7.5, -13, 22.5, WALL, { glow: .06 });
    for (const s of [-1, 1]) {
      const u = [s * (H + .55), 7.2], q = (z0, z1) => s > 0 ? quad([u[0], u[1], z1], [u[0], u[1], z0], [0, 15.15, z0], [0, 15.15, z1], ROOF, { cell: tile, su: 2.4 }) : quad([u[0], u[1], z0], [u[0], u[1], z1], [0, 15.15, z1], [0, 15.15, z0], ROOF, { cell: tile, su: 2.4 }); q(-5.25, 22.5);
      box(s > 0 ? H : -H - .5, s > 0 ? H + .5 : -H, 6.95, 7.2, 2.5, 22.4, WHITE);
      // tall lattice windows between flat piers, dark stone foot
      for (const z of s < 0 ? [5, 8.6, 12.2] : [4.6, 8, 11.4, 14.6]) at(s * H, 0, z, s * PI / 2, () => { box(-.72, -.5, 0, 6.95, 0, .42, WHITE, lit); box(.5, .72, 0, 6.95, 0, .42, WHITE, lit); panel(-.5, .5, .6, 6.95, .12, '#ffffff', { cell: lattice, glow: .75 }); box(.95, 1.2, 0, 6.95, 0, .16, WALL); });
      at(s * H, 0, 0, s * PI / 2, () => { const l = s < 0 ? [2.5, 16] : [-16.8, -2.5]; quad([l[0], -.2, .06], [l[1], -.2, .06], [l[1], 1.55, .06], [l[0], 1.55, .06], '#ffffff', { cell: stone, su: 1.75 }); });
    }
    box(-.16, .16, 15.02, 15.28, -5.2, 22.4, '#b5603f');
    // --- porch: open on three sides, three glazed roofs
    const P = 3.25, z0 = 22.9, z1 = 26.7, F = .95;
    const front = arch(0, 3.7, F, 3.1, 5.35), side = arch(0, 2.2, F, 3, 4.95), hw = (z1 - z0) / 2;
    at(0, 0, z1, 0, () => { slab([[-P, -.3], [P, -.3], [P, 6.25], [-P, 6.25]], -.4, 0, WALL, { holes: [front], glow: .22 }); trimOf(front, .26, 0, .12, WHITE); });
    for (const s of [-1, 1]) at(s * P, 0, (z0 + z1) / 2, s * PI / 2, () => { slab([[-hw, -.3], [hw - .4, -.3], [hw - .4, 6.25], [-hw, 6.25]].map(([a, b]) => [s > 0 ? a + .4 : a, b]), -.4, 0, WALL, { holes: [side], glow: .22 }); trimOf(side, .22, 0, .1, WHITE); });
    box(-P + .3, P - .3, 5.6, 5.75, z0, z1 - .3, '#f6e2bd', { glow: .9 }); box(-P, P, -.3, F, z0, z1, STEP); box(-3.1, 3.1, 0, 6, 22.7, z0 - .04, WALL, { glow: .5 });
    for (let i = 0; i < 5; i++) { box(-2.5 - i * .12, 2.5 + i * .12, -.3, F - .19 * (i + .02), z1 - .1, z1 + .38 * (i + 1), i & 1 ? '#525f64' : STEP); for (const s of [-1, 1]) box(s > 0 ? P - .1 : -P - .34 * (i + 1), s > 0 ? P + .34 * (i + 1) : -P + .1, -.3, F - .19 * (i + .02), z0 + .6 - i * .05, z0 + 2.9 + i * .05, i & 1 ? '#525f64' : STEP); }
    slab([[-1.65, F], [1.65, F], [1.65, 4.6], [-1.65, 4.6]], z0 - .02, z0 + .22, WHITE, { holes: [[[-1.3, F + .02], [1.3, F + .02], [1.3, 4.25], [-1.3, 4.25]]], glow: .5 }); const door = kit.paint(256, 320, (g, w, h) => { g.fillStyle = '#4b2415'; g.fillRect(-2, -2, w + 4, h + 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#6d3720'; g.fillRect(8 + i * 62, 10 + j * 78, 54, 66); g.fillStyle = '#54291a'; g.fillRect(16 + i * 62, 18 + j * 78, 38, 50); } g.fillStyle = '#d9b45a'; g.fillRect(w / 2 - 9, h * .52, 5, 26); g.fillRect(w / 2 + 4, h * .52, 5, 26); }); panel(-1.3, 1.3, F, 4.25, z0 + .03, '#ffffff', { cell: door, glow: .25 });
    for (const s of [-1, 1]) at(s * (P + .12), 0, z1 + .1, 0, () => { box(-.42, .42, -.3, 5.5, -.5, .42, WALL, lit); T.loft([[-.42, 5.4, .42], [.42, 5.4, .42], [.42, 5.4, -.42], [-.42, 5.4, -.42]], [[-.74, 5.72, .74], [.74, 5.72, .74], [.74, 5.72, -.74], [-.74, 5.72, -.74]], WHITE, { glow: .5 }); box(-.78, .78, 5.72, 5.9, -.78, .78, WHITE); T.loft([[-.74, 5.9, .74], [.74, 5.9, .74], [.74, 5.9, -.74], [-.74, 5.9, -.74]], [[-.1, 6.2, .1], [.1, 6.2, .1], [.1, 6.2, -.1], [-.1, 6.2, -.1]], WHITE); for (const q of [-.2, .2]) box(q - .07, q + .07, 4.3, 5.5, .4, .5, WHITE, { glow: .6 }); T.ball(s * -.28 + s * .74, 4.95, .1, .17, .2, .17, '#fff6da', { glow: 1 }); });
    const lvl = (hx, z, y, rise, hx2, zz, wall, o) => tier(rect(-hx, hx, z0 - .3, z), rect(-hx2, hx2, z0 - .3, zz), y, rise, { ...green, wall: rect(-wall, wall, z0 - .3, z - (hx - wall)), skip: [2], ...o });
    lvl(3.95, z1 + .75, 6.55, .95, 2.7, z1 - .45, 3.25, { lift: .42, drop: .5 }); box(-2.55, 2.55, 7.3, 7.75, z0, z1 - .6, WALL, { glow: .3 }); lvl(3.05, z1 - .15, 7.95, .8, 1.95, z1 - 1.25, 2.45, { lift: .36 }); box(-1.8, 1.8, 8.6, 9.05, z0, z1 - 1.4, WALL, { glow: .3 }); lvl(2.3, z1 - .85, 9.2, 1.15, .02, z1 - 2.7, 1.75, { lift: .32 });
    for (let i = -8; i <= 8; i++) { box(i * .37 - .07, i * .37 + .07, 5.98, 6.14, z1, z1 + .2, WALL, { fine: true }); if (abs(i) < 7) box(i * .37 - .06, i * .37 + .06, 7.42, 7.56, z1 - .62, z1 - .45, WALL, { fine: true }); if (abs(i) < 5) box(i * .37 - .06, i * .37 + .06, 8.72, 8.86, z1 - 1.42, z1 - 1.25, WALL, { fine: true }); }
    // --- niches with the statues
    at(-6.75, 0, 23, 0, () => { quad([-1.05, -.2, .1], [1.05, -.2, .1], [1.05, 4.75, .1], [-1.05, 4.75, .1], '#ffffff', { cell: stone, su: 1.6, glow: .12 }); mini(0, 5.15, .05, 2.5, 1); box(-.62, .62, -.2, 1.55, .1, 1, '#4f5654'); quad([-.63, -.2, 1.01], [.63, -.2, 1.01], [.63, 1.5, 1.01], [-.63, 1.5, 1.01], '#ffffff', { cell: stone, su: 1.3 }); box(-.75, .75, 1.5, 1.64, .1, 1.1, WHITE); halo(0, 3.75, .16); T.saint(0, 1.64, .62, 2.35, '#fbfaf5', { arms: 'book', glow: .55 }); });
    // --- side bay at the north corner, half an octagon
    at(-H, 0, 18.4, 0, () => { const oct = k => [[.6, 3.1 * k], [-1.3 * k - .3, 3.1 * k], [-2.9 * k, 1.35 * k], [-2.9 * k, -1.35 * k], [-1.3 * k - .3, -3.1 * k], [.6, -3.1 * k]].reverse(), mk = (e, t, y, rise, w, o) => tier(oct(e), oct(t), y, rise, { ...green, wall: oct(w), skip: [5], ...o });
      T.plan(oct(.82), -.4, 6.2, WALL, { glow: .12 }); mk(1.12, .86, 6.35, .72, .84, { lift: .16, drop: .35 }); T.plan(oct(.78), 6.9, 7.45, WALL); mk(1, .74, 7.6, .66, .78, { lift: .15, drop: .25 }); T.plan(oct(.66), 8.1, 8.6, WALL); mk(.9, .3, 8.75, 1.05, .66, { lift: .15, drop: .25 });
      for (const [x, z, t] of [[-2.38, 0, -PI / 2], [-1.86, 1.85, -PI * .27], [-1.86, -1.85, -PI * .73]]) at(x, 0, z, t, () => { for (const k of t === -PI / 2 ? [-.72, .72] : [0]) { box(k - .36, k + .36, .1, 5.85, -.1, .1, WHITE, lit); panel(k - .26, k + .26, .4, 5.7, .11, '#ffffff', { cell: lattice, glow: .75 }); } }); });
    // --- transept
    const t0 = 2.5, t1 = -13, m = (t0 + t1) / 2, hz = (t0 - t1) / 2, a = -11.8, b = 11.5; box(a + .4, b - .4, -.6, 7.5, t1, t0, WALL, { glow: .06 });
    for (const [x, s] of [[a, -1], [b, 1]]) { at(x, 0, m, s * PI / 2, () => gable(hz, () => { slab([[-1.9, -.3], [1.9, -.3], [1.9, 4.6], [0, 6.9], [-1.9, 4.6]], -.4, .7, WALL, lit); for (const q of [-1, 1]) { beam([q * 1.9, 4.6, .4], [0, 6.95, .4], .75, .16, WHITE); box(q * 2.5 - .4, q * 2.5 + .4, .4, 6.2, -.3, .1, WHITE, { glow: .5 }); } })); }
    quad([a + .4, 7.2, t0 + .5], [b - .4, 7.2, t0 + .5], [b - .4, 15.12, m], [a + .4, 15.12, m], ROOF, { cell: tile, su: 2.4 }); quad([b - .4, 7.2, t1 - .5], [a + .4, 7.2, t1 - .5], [a + .4, 15.12, m], [b - .4, 15.12, m], ROOF, { cell: tile, su: 2.4 }); box(a + .4, b - .4, 15, 15.25, m - .16, m + .16, '#b5603f');
    for (const [x0, x1] of [[a + .4, -H - .02], [H + .02, b - .4]]) { const x = (x0 + x1) / 2; box(x0, x1, 6.95, 7.2, t0, t0 + .45, WHITE); at(x, 0, t0, 0, () => { quad([x0 - x, -.2, .05], [x1 - x, -.2, .05], [x1 - x, 1.55, .05], [x0 - x, 1.55, .05], '#ffffff', { cell: stone, su: 1.75 }); box(-1.15, -.85, 0, 3.95, 0, .55, WHITE, lit); box(.85, 1.15, 0, 3.95, 0, .55, WHITE, lit); box(-1.15, 1.15, 3.45, 3.95, 0, .55, WHITE, lit); panel(-.85, .85, .7, 3.45, .12, '#ffffff', { cell: door, glow: .3 }); mini(0, 4.35, .05, 2.6, 1); for (let i = 0; i < 4; i++) box(-1.5, 1.5, -.3, .7 - i * .175, 0, .5 + i * .36, i & 1 ? '#525f64' : STEP); }); }
    // --- choir: low wings with hipped roofs, higher middle, small gable to the back
    const c0 = -13, c1 = -21.4, hipRoof = (x0, x1, z0, z1, y, rise, i, j) => { const e = .5, X0 = x0 - e, X1 = x1 + e, Z1 = z1 - e, q = { cell: tile, su: 2.4 }, w = [X0, y, z0], v = [X1, y, z0], s = [X1, y, Z1], r = [X0, y, Z1], A = [X0 + i, y + rise, z0], B = [X1 - i, y + rise, z0], C = [X1 - i, y + rise, Z1 + j], D = [X0 + i, y + rise, Z1 + j]; quad(r, w, A, D, ROOF, q); quad(v, s, C, B, ROOF, q); quad(s, r, D, C, ROOF, q); quad(D, A, B, C, ROOF, q); T.box(X0, X1, y - .22, y, Z1, z0, WHITE); };
    for (const [x0, x1] of [[a + .2, -4.6], [4.6, b - .2]]) { box(x0, x1, -.6, 4.4, c1, c0, WALL); hipRoof(x0, x1, c0, c1, 4.6, 3.2, x0 < 0 ? 4 : 3.4, 4.2); quad([x1, -.2, c1 - .05], [x0, -.2, c1 - .05], [x0, 1.4, c1 - .05], [x1, 1.4, c1 - .05], '#ffffff', { cell: stone, su: 1.6 }); at((x0 + x1) / 2, 0, c1, PI, () => { box(-1.1, 1.1, 2.1, 3.5, -.1, .08, WHITE); panel(-1, 1, 2.2, 3.4, .1, '#39443f', { glow: .3 }); for (let i = -4; i <= 4; i++) box(i * .22 - .02, i * .22 + .02, 2.2, 3.4, .1, .13, WHITE, { fine: true }); }); }
    box(-4.9, 4.9, -.6, 6.2, c1 - .2, c0, WALL); hipRoof(-4.9, 4.9, m, c1 - .2, 6.3, 6.6, 5.35, 6.4);
    at(0, 0, c1 - .2, PI, () => { slab([[-2.5, -.4], [2.5, -.4], [2.5, 5.6], [0, 8], [-2.5, 5.6]], -1, 1.7, WALL); for (const s of [-1, 1]) { beam([s * 2.55, 5.65, .4], [0, 8.1, .4], 2.8, .16, ROOF); beam([s * 2.5, 5.6, 1.75], [0, 8, 1.75], .1, .34, WHITE); box(s * 2.5 - .12, s * 2.5 + .12, -.3, 5.6, 1.6, 1.8, WHITE); box(s * 3.65 - .72, s * 3.65 + .72, .7, 5.6, -.1, .1, WHITE); panel(s * 3.65 - .6, s * 3.65 + .6, .85, 5.45, .11, '#ffffff', { cell: lattice, glow: .6, su: 1.2, sv: 6 }); } box(-2.4, 2.4, 3.4, 3.55, 1.7, 1.78, '#d8934f'); });
  });
  function halo(x, y, z, word) { T.put(new kit.THREE.CylinderGeometry(.62, .62, .1, 24).rotateX(PI / 2).translate(x, y, z), '#58b4dc', { glow: .7 }); T.put(new kit.THREE.TorusGeometry(.68, .11, 6, 28).translate(x, y, z + .04), '#f4f2ec', { glow: .8 }); if (word) T.text(word, x, y + .62, z + .17, .9, .2, '#1d4f8a', { fine: true, glow: .3 }); }

  // --- belfry
  at(9.85, 0, 19.5, 0, () => {
    const R = h => [[-h, h], [h, h], [h, -h], [-h, -h]], ring = (h, y) => R(h).map(([x, z]) => [x, y, z]), B = 2.55, C = 2.36;
    T.loft(ring(B, 4.6), ring(C, 17.4), WALL, { glow: .1 }); for (let k = 0; k < 4; k++) at(0, 0, 0, k * PI / 2, () => { quad([-B - .04, -.5, B + .04], [B + .04, -.5, B + .04], [B + .04, 4.65, B + .04], [-B - .04, 4.65, B + .04], '#ffffff', { cell: stone, su: 1.7, glow: .1 }); const z = y => B - (B - C) * (y - 4.6) / 12.8 + .01; for (const y of [15.4, 12.7, 9.9]) hood(0, y, z(y));
      if (k < 2) mini(0, 5.2, B, 2.7, .95); else if (k === 3) mini(0, 5.2, B, 2.7, .95);
      // louvred bell chamber
      for (const x of [-1.42, -.47, .47, 1.42].map((v, i) => [-2.12, -.72, .72, 2.12][i])) box(x - .24, x + .24, 17.6, 19.7, 2.02, 2.32, WALL, { glow: .5 }); for (const x of [-1.42, 0, 1.42]) { box(x - .5, x + .5, 17.75, 19.5, 2, 2.05, DARK, { glow: .5 }); box(x - .54, x + .54, 19.4, 19.55, 2, 2.3, WHITE, { glow: .5 }); for (const s of [-1, 1]) box(x + s * .5 - .05, x + s * .5 + .05, 17.6, 19.5, 2, 2.3, WHITE, { glow: .5 }); for (let j = 0; j < 5; j++) quad([x - .47, 17.72 + j * .36, 2.27], [x + .47, 17.72 + j * .36, 2.27], [x + .47, 17.94 + j * .36, 2.1], [x - .47, 17.94 + j * .36, 2.1], WHITE, { glow: .5 }); } });
    box(-2, 2, 17.4, 19.7, -2, 2, WALL); T.plan(R(2.52), 17.36, 17.6, WHITE, { glow: .3 }); T.plan(R(2.36), 19.6, 19.85, WALL, { glow: .6 });
    tier(R(3.1), R(2.45), 20.05, .6, { ...green, lift: .2, wall: R(2.36), drop: .25, glow: .06 }); T.plan(R(2.3), 20.5, 21.05, WHITE, { glow: .9 }); tier(R(2.8), R(2), 21.15, .62, { ...green, lift: .18, wall: R(2.3), drop: .16 });
    T.plan(R(1.95), 21.5, 22.7, WALL, { glow: .5 }); T.plan(R(2), 22.66, 22.8, WHITE); T.loft(ring(1.9, 22.8), ring(.16, 24.7), WALL, { glow: .3 }); for (const [x, y, w, h] of [[0, 25.65, .16, 1.05], [0, 25.95, .6, .17]]) { box(x - w, x + w, y - h, y + h, -.14, .14, WHITE, { glow: 1 }); } for (const [x, y] of [[-.6, 25.95], [.6, 25.95], [0, 26.65]]) T.ball(x, y, 0, .24, .24, .15, WHITE, { glow: 1 }); beam([0, 26.7, 0], [0, 28, 0], .03, .015, '#5a5f60', { n: 5, fine: true });
    // Mary under the hood on the front
    at(0, 0, B, 0, () => { halo(0, 3.75, .1, 'AVE MARIA'); box(-.62, .62, -.2, 1.5, 0, .95, '#4f5654'); quad([-.63, -.2, .97], [.63, -.2, .97], [.63, 1.46, .97], [-.63, 1.46, .97], '#ffffff', { cell: stone, su: 1.3 }); box(-.75, .75, 1.46, 1.6, 0, 1.05, WHITE); T.saint(0, 1.6, .6, 2.35, '#fbfaf5', { veil: true, glow: .55 }); });
    for (const x of [-.45, .45]) T.crown(x, 1.75, B + .8, .2, .16, .2, 9, .24, G.lilies ??= G.leaves([70, 130, 50], 200, '#fff6d6'), '#ffffff', { fine: true });
  });

  // --- the court: grey pavers with pale lines, hedge on a low wall, gate, two pines
  const isle = [[-17.8, -46.2], [17.2, -46], [17.2, 30.8], [12.8, 42.2], [-13, 42.4], [-17.8, 32.4]], lines = kit.paint(64, 64, (g, w, h) => { g.fillStyle = '#d9dad4'; g.fillRect(-4, -4, w + 8, h + 8); }), Y = max(...isle.map(p => T.land(...p)), 0) + .3;
  T.plan(isle, -1.2, Y - .03, '#8b8d8b'); T.floor(-15.7, 15.2, -44, 32, Y, '#ffffff', { cell: paver, su: 3 }); T.floor(-12.4, 12.2, 32, 41, Y, '#ffffff', { cell: paver, su: 3 });
  for (const s of [-1, 1]) quad([s < 0 ? -15.7 : 12.2, Y, s < 0 ? 32 : 41], [s < 0 ? -12.4 : 12.2, Y, 41], [s < 0 ? -12.4 : 15.2, Y, 32], [s < 0 ? -15.7 : 12.2, Y, 32], '#ffffff', { cell: paver });
  const line = (x0, z0, x1, z1, w = .3) => { const l = hypot(x1 - x0, z1 - z0), u = (z1 - z0) / l * w / 2, v = -(x1 - x0) / l * w / 2; quad([x0 - u, Y + .03, z0 - v], [x1 - u, Y + .03, z1 - v], [x1 + u, Y + .03, z1 + v], [x0 + u, Y + .03, z0 + v], '#d9dad4', {}); };
  for (const s of [-1, 1]) { line(CX + s * 13, -24, CX + s * 13, 29.5); line(CX + s * 3.4, 29.5, CX + s * 13, 29.5); line(CX + s * 3.4, 29.5, CX + s * 3.4, 36); line(CX + s * 3.4, 36, CX + s * 11, 36); } for (let i = 0; i < 4; i++) { const a = i * PI / 2; let p = null; for (let j = 0; j <= 8; j++) { const t = a - 1.25 + j / 8 * 2.5, q = [CX + cos(a) * .95 + cos(t) * .8, 38.8 + sin(a) * .95 + sin(t) * .8]; if (p) line(...p, ...q, .16); p = q; } }
  const wallRun = (...p) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = hypot(c - a, d - b); beam([a, Y + .14, b], [c, Y + .14, d], 1.5, .62, '#d9d5c8'); } T.hedge(p, 1.15, 1.35, hedge, false, Y - T.land(...p[0]) + .3, 2.4); };
  wallRun([3.4, 41.4], [12.2, 41.4], [16.4, 30.4], [16.4, 9]); wallRun([16.4, 5], [16.4, -45.2], [3, -45.3]); wallRun([-4.4, 41.5], [-12.5, 41.5], [-17, 32], [-17, -45.4], [-4, -45.4]);
  for (const [x, z] of [[2.7, 41.5], [-3.7, 41.5], [2.6, -45.4], [-3.6, -45.4]]) { box(x - .5, x + .5, Y - .2, Y + 2.3, z - .5, z + .5, '#6a6a64'); for (let k = 0; k < 4; k++) at(x, 0, z, k * PI / 2, () => quad([-.52, Y - .2, .52], [.52, Y - .2, .52], [.52, Y + 2.3, .52], [-.52, Y + 2.3, .52], '#ffffff', { cell: stone, su: 1.2 })); T.plan([[x - .66, z + .66], [x + .66, z + .66], [x + .66, z - .66], [x - .66, z - .66]], Y + 2.3, Y + 2.46, WHITE); T.loft([[x - .6, Y + 2.46, z + .6], [x + .6, Y + 2.46, z + .6], [x + .6, Y + 2.46, z - .6], [x - .6, Y + 2.46, z - .6]], [[x - .05, Y + 2.85, z + .05], [x + .05, Y + 2.85, z + .05], [x + .05, Y + 2.85, z - .05], [x - .05, Y + 2.85, z - .05]], WHITE); T.stop(x - .5, z - .5, x + .5, z - .5, x + .5, z + .5, x - .5, z + .5); }
  // the front gate stands open as in the hours of mass (guessed), its leaves folded into the court; a short ramp to the street
  const IRON = '#5a3028'; for (const s of [-1, 1]) { const x = CX + s * 2.72, z0 = 38.7, z1 = 41.34; box(x - .025, x + .025, Y + .1, Y + .62, z0, z1, IRON); for (let i = 0; i <= 13; i++) { const z = z0 + (z1 - z0) * i / 13, h = 1.25 + .75 * (i / 13) ** 2; box(x - .025, x + .025, Y + .1, Y + h, z - .02, z + .02, IRON, { fine: true }); } T.stop(x - .1, z0, x + .1, z0, x + .1, z1, x - .1, z1); }
  quad([-3.2, T.land(-3.2, 44.4), 44.4], [2.2, T.land(2.2, 44.4), 44.4], [2.2, Y, 42.2], [-3.2, Y, 42.2], '#8b8d8b');
  // green roof over the back gate
  tier(rect(-4.4, 3.4, -46.2, -44.4), rect(-3.6, 2.6, -45.45, -45.35), 3.1, .75, { ...green, lift: .1, drop: .2, wall: rect(-3.9, 2.9, -45.8, -45) }); box(-3.1, 2.1, Y, Y + 2, -45.44, -45.38, IRON); T.stop(-3.6, -45.6, 2.6, -45.6, 2.6, -45.2, -3.6, -45.2);
  for (const x of [-9.8, 8.8]) { T.pine(x, 34, 6.2, spray, Y); T.cyl(x, Y, Y + .28, 34, 1, .9, 14, '#8f918c'); }
  // flower bed before the porch, benches, pots, scooters of the parish
  T.cyl(CX, Y, Y + .3, 33.6, 1.7, 1.6, 20, '#8f918c'); T.crown(CX, Y + .4, 33.6, 1.5, .35, 1.5, 60, .6, G.leaves([84, 140, 46], 300, '#ff3a68'));
  for (const z of [-6, 0, 12, 20]) { at(-15.2, Y, z, PI / 2, () => { box(-.8, .8, .4, .5, -.22, .22, '#a9aba6'); box(-.65, -.45, 0, .4, -.18, .18, '#8f918c'); box(.45, .65, 0, .4, -.18, .18, '#8f918c'); }); } for (const z of [28.4, 24, 14, -28, -34, -40]) T.tree(z > 0 ? 15 : -14.2, z, 2.6, .9, leaf, { trunk: .6, y: Y, n: 26 });
  const paints = ['#b3222a', '#22262b', '#e9e9e6', '#2b4d86', '#7d8488', '#5a1f2a']; for (let i = 0; i < 12; i++) T.scooter(4 + i * .72, -31 + T.r(-.1, .1), PI + T.r(-.06, .06), paints[i * 5 % 6], Y);
  for (const [x, z] of [[-14.6, 30], [14, 30], [-14.6, -25], [14, -25]]) { T.cyl(x, Y, Y + 3.2, z, .07, .05, 6, '#2c3533', { fine: true }); T.ball(x, Y + 3.35, z, .22, .24, .22, '#fff3d2', { glow: 1 }); T.post(x, z, .15); }
  // the forecourt towards Trần Hưng Đạo: two paved triangles with old trees and bougainvillea in pots; the old trees along both side streets
  // Laid out from the 360 degree photos of 9/11/2024 (571330279185509, 1267931164400219, 1567226817254954): black and white squares that follow the slope
  // inside a low dark kerb, two old trees on the south island, young trees in round stone rings; asphalt between the south island and the church.
  const squares = kit.paint(128, 128, (g, w, h) => { g.fillStyle = '#d9d2c3'; g.fillRect(-4, -4, w + 8, h + 8); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = T.r(-8, 8); g.fillStyle = i + j & 1 ? `rgb(${217 + v},${209 + v},${194 + v})` : `rgb(${88 + v},${87 + v},${88 + v})`; g.fillRect(i * 16 + .5, j * 16 + .5, 15, 15); } }), big = G.leaves([98, 134, 36], 380), young = G.leaves([88, 128, 42], 300);
  const kerbed = p => { T.drape(p, .16, '#ffffff', { cell: squares, su: 4 }); p.forEach((a, k) => { const b = p[(k + 1) % p.length], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / 5)), at = q => { const x = a[0] + (b[0] - a[0]) * q / n, z = a[1] + (b[1] - a[1]) * q / n; return [x, T.land(x, z) + .06, z]; }; for (let q = 0; q < n; q++) T.beam(at(q), at(q + 1), .26, .24, '#47484b'); }); };
  const ringed = (x, z, h) => { const y = T.land(x, z) + .16; T.cyl(x, y - .1, y + .12, z, .85, .85, 14, '#5a5a58'); T.tree(x, z, h, h * .24, young, { y, trunk: h * .5, bark: '#8d8576' }); };
  T.drape([[2.2, 49], [17, 49], [17, 65.5], [2.3, 65.5]], .03, '#55565a');
  kerbed([[-6, 51], [-18, 51], [-17.8, 86], [-14.5, 88.4], [-5.5, 93]]); kerbed([[2.4, 65], [2.6, 95], [15.6, 87.5], [16.8, 84], [17, 65]]);
  for (const [x, z, h] of [[13.6, 83.5, 19], [6.4, 79, 17]]) { const y = T.land(x, z) + .16; T.cyl(x, y - .1, y + .1, z, 1.35, 1.35, 16, '#5a5a58'); T.giant(x, z, h, big, { y, clumps: 5 }); }
  for (const q of [[14.2, 73.5, 7.5], [14.4, 67.4, 8.5], [5.4, 69, 5.5], [5.2, 87, 7.5], [7.5, 90.3, 8], [-8, 87.5, 7.5], [-14.5, 82, 7], [-8.5, 74, 7.5], [-14.5, 66, 7], [-9, 58, 6.5]]) ringed(...q);
  for (const x of [-26.6, 25.4]) for (let i = 0; i < 6; i++) { const z = -44 + i * 17 + T.r(-1.5, 1.5); if (abs(z - 4) < 3 && x > 0) continue; T.giant(x + T.r(-.5, .5), z, T.r(14, 19), big, { clumps: 5, wide: T.r(3.8, 4.8) }); }
  // stops in the court: bed, benches, scooters, side bay, statue at the belfry, steps of the side doors
  T.post(CX, 33.6, 1.7); T.stop(3.6, -32, 12.3, -32, 12.3, -30, 3.6, -30); T.stop(-10.8, 17, -9.8, 15.8, -8.2, 15.8, -8.2, 21, -9.8, 21, -10.8, 19.8); T.stop(9.1, 21.9, 10.6, 21.9, 10.6, 23.2, 9.1, 23.2);
  for (const z of [-6, 0, 12, 20]) T.stop(-15.45, z - .8, -14.95, z - .8, -14.95, z + .8, -15.45, z + .8); for (const x of [-10.1, 8.9]) T.stop(x - 1.5, 2.4, x + 1.5, 2.4, x + 1.5, 3.4, x - 1.5, 3.4);
  T.stop(CX - 7.9, 22.9, CX + 7.8, 22.9, CX + 7.8, 23.7, CX - 7.9, 23.7);
  return T.pack();
};
