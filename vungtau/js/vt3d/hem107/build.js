// Hẻm 107–109 Trần Phú. Seen: Mapillary 589761943617793, 1323193392387102, 2260832974300861, 1781868505975897, 1306860074077154 (9 November 2024: both fronts, bougainvillea,
// house number 109) and the photographs of mia.vn 19662 and the owner's photograph
// of the alley (weathered wall with sunk panels and grey-brown pickets on the left, boarded cream wall with pipes and an air conditioner on the right, stone feet near the sand, leaves over the way).
// Guessed: heights and depths inside the alley, the backs of both houses.
import { street } from '../streetfront.js';
import { HALF, END, OLD, VILLA } from './plan.js';

export default kit => {
  const T = street(kit), { box, panel, quad, at, stop, land } = T, rnd = kit.random;
  const speck = (g, w, h, n, cols, k = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = .1 + rnd() * .3; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * k, 1 + rnd() * k); } g.globalAlpha = 1; };
  const concrete = kit.paint(192, 192, (g, w, h) => { g.fillStyle = '#b3aa9b'; g.fillRect(-3, -3, w + 6, h + 6); speck(g, w, h, 900, ['#7e776c', '#d6cfc0', '#968d80']); g.strokeStyle = '#7d766b'; g.beginPath(); g.moveTo(90, 0); g.lineTo(98, 70); g.lineTo(88, 192); g.stroke(); });
  const flags = kit.paint(128, 128, (g, w, h) => { g.fillStyle = '#8f8f8d'; g.fillRect(-3, -3, w + 6, h + 6); speck(g, w, h, 300, ['#77777a', '#a9a8a4']); g.fillStyle = '#6d6d6c'; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 1.5, 128); g.fillRect(0, i, 128, 1.5); } });
  const stone = kit.paint(256, 128, (g, w, h) => { g.fillStyle = '#6d6459'; g.fillRect(-3, -3, w + 6, h + 6); for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) { g.fillStyle = ['#94867a', '#a08c74', '#7f7a74', '#8f7663', '#a59a8a'][rnd() * 5 | 0]; g.beginPath(); g.ellipse(i * 31 + j % 2 * 15 + 14, j * 26 + 12, 13 + rnd() * 3, 10 + rnd() * 3, rnd() - .5, 0, 7); g.fill(); } });
  // Boards lying across the wall, their joints a shade darker
  const boards = kit.paint(128, 192, (g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(-3, -3, w + 6, h + 6); speck(g, w, h, 200, ['#cdbf9d', '#fff6dc']); for (let y = 0; y < h; y += 32) { g.fillStyle = '#b7a988'; g.fillRect(-3, y, w + 6, 2.5); g.fillStyle = '#fbf3da'; g.fillRect(-3, y + 2.5, w + 6, 2); } });
  const worn = kit.paint(256, 192, (g, w, h) => { g.fillStyle = '#e3c7a6'; g.fillRect(-3, -3, w + 6, h + 6); for (const x of [14, 78, 142, 206]) { g.fillStyle = '#b99a78'; g.fillRect(x, 44, 36, 92); g.fillStyle = '#dbbd9a'; g.fillRect(x + 4, 48, 32, 88); } speck(g, w, h, 700, ['#c4a583', '#f0dabd', '#a08a70'], 5);
    for (let i = 0; i < 60; i++) { const x = rnd() * w, l = 20 + rnd() * 70; g.fillStyle = '#2f2c26'; g.globalAlpha = .08 + rnd() * .16; g.fillRect(x, 0, 2 + rnd() * 5, l * .35); g.fillRect(x * .97, h - l * .5, 4 + rnd() * 12, l); } g.globalAlpha = 1; });
  const pink = kit.paint(128, 192, (g, w, h) => { g.fillStyle = '#ecd0b6'; g.fillRect(-3, -3, w + 6, h + 6); g.fillStyle = '#d3b69c'; for (let y = 0; y < h; y += 48) g.fillRect(-3, y, w + 6, 2); });
  const pickets = kit.paint(128, 128, (g, w, h) => { g.fillStyle = '#5a463d'; for (let x = 2; x < 128; x += 10.6) g.fillRect(x, 4, 6.4, 124); g.fillRect(-3, 18, 134, 6); g.fillRect(-3, 104, 134, 6); });
  const planks = kit.paint(128, 128, (g, w, h) => { g.fillStyle = '#2c1711'; g.fillRect(-3, -3, w + 6, h + 6); for (let x = 1; x < 128; x += 9) { g.fillStyle = ['#6a3a29', '#5a2f22', '#754433'][rnd() * 3 | 0]; g.fillRect(x, 0, 7, 128); } g.fillStyle = '#4b261b'; g.fillRect(-3, 12, 134, 7); g.fillRect(-3, 108, 134, 7); });
  const lace = kit.paint(128, 160, (g, w, h) => { g.fillStyle = '#f1f1ee'; g.fillRect(-3, -3, w + 6, h + 6); for (let y = 0; y < 160; y += 16) for (let x = 0; x < 128; x += 16) { g.fillStyle = '#5a6065'; g.beginPath(); g.arc(x + 8, y + 8, 3.6, 0, 7); g.fill(); g.fillStyle = '#c4c6c5'; g.fillRect(x, y, 16, 1); g.fillRect(x, y, 1, 16); } });
  const louvre = kit.paint(96, 112, (g, w, h) => { g.fillStyle = '#f5f5f2'; g.fillRect(-3, -3, w + 6, h + 6); g.fillStyle = '#59666b'; for (let i = 0; i < 4; i++) for (const y of [10, 62]) g.fillRect(9 + i * 21 + (i > 1 ? 3 : 0), y, 10, 40); g.fillStyle = '#c9cbc8'; g.fillRect(47, 0, 2, 112); });
  const black = T.slats('#23262a', '#50555a', 12);

  // ---- the ground: tiles in front, concrete slope to the sand
  T.drape([[-12.3, 0], [18.5, 0], [18.5, 3.8], [-12.3, 3.8]], .05, '#ffffff', { cell: flags, su: 1.6 });
  T.drape([[-HALF, END], [HALF, END], [HALF, 0], [-HALF, 0]], .06, '#ffffff', { cell: concrete, su: 2.5 });
  // A wall beside the alley, z0 (near the sea) to z1: foot of stone leaning out, plaster above up to height h0..h1
  const side = (x, z0, z1, top, cell, col, foot, face) => {
    const n = Math.round((z1 - z0) / 2.4);
    for (let i = 0; i < n; i++) {
      const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, ya = land(x, a), yb = land(x, b), fa = ya + foot(a), fb = yb + foot(b), out = q => x + face * .5 * foot(q), o = { cell, su: 2.4, sv: 2.6 };
      const f = (p, q, r, s, c, w) => face > 0 ? quad(q, p, s, r, c, w) : quad(p, q, r, s, c, w);
      f([x, fa, a], [x, fb, b], [x, top(b), b], [x, top(a), a], col, o);
      if (foot(a) + foot(b) > .05) f([out(a), ya - .4, a], [out(b), yb - .4, b], [x, fb, b], [x, fa, a], '#ffffff', { cell: stone, su: 2.4, sv: 1.2 });
    }
    stop(x - .1, z0, x + .1, z0, x + .1, z1, x - .1, z1);
  };
  const slope = (most, from) => z => Math.max(0, Math.min(1, (from - z) / 7)) * most;

  // ---- left: garden wall of 107, pickets on the upper part, terrace above the beach
  const TOP = 1.25; side(-HALF, END, 0, () => TOP, worn, '#ffffff', slope(1.5, -7), 1);
  box(-HALF - .22, -HALF, TOP, TOP + .1, END, 0, '#d8c7a2'); box(-HALF - .24, -HALF - .2, -2.6, TOP, END, 0, '#d8c7a2');
  at(-HALF - .1, 0, -5.5, Math.PI / 2, () => panel(-5.5, 5.5, TOP + .1, TOP + 1.25, 0, '#ffffff', { cell: pickets, kind: 'cut', su: 1.6, sv: 1.2 }));
  for (let i = 0; i < 6; i++) box(-HALF - .22, -HALF + .02, TOP, TOP + 1.35, -11 + i * 2.2 - .11, -11 + i * 2.2 + .11, '#e3c7a6');
  box(-12.3, -HALF - .2, -3, 0, END, OLD[2], '#b8ad98'); at(0, 0, END - .02, Math.PI, () => panel(HALF, 12.3, -3, 0, .02, '#ffffff', { cell: stone, su: 2.4, sv: 1.2 }));
  for (let x = -12; x < -2; x += 1.96) box(x - .1, x + .1, 0, 1, END, END + .2, '#e8e2d2'); box(-12.3, -HALF, .9, 1.02, END, END + .2, '#e8e2d2');
  T.cyl(-HALF - .1, TOP, TOP + .75, END + .1, .1, .1, 6, '#6d4a35'); T.ball(-HALF - .1, TOP + .95, END + .1, .2, .2, .2, '#f6f4ea', { glow: .9 }); kit.lamp(...lampAt(-HALF - .1, END + .1), 5);
  function lampAt(x, z) { const [a, b] = T.world([x, z]); return [a, TOP + .95, b]; }

  // ---- 107: two gables with a balcony between, grey tiles, boarded fence and roofed gate
  const [l, r, b, f] = OLD, H = 6.1; box(l, r, -1, H, b, f, '#efd9a8'); panel(l, r, -.5, H, f + .02, '#ffffff', { cell: pink, su: 2.6, sv: 3.2 });
  const gable = (x0, x1, z1) => {
    const m = (x0 + x1) / 2, k = 1.65; box(x0, x1, -1, H, f, z1, '#ecd0b6'); panel(x0, x1, -.5, H, z1 + .02, '#ffffff', { cell: pink, su: 2.6, sv: 3.2 });
    T.slab([[x0 - .3, H - .3], [x1 + .3, H - .3], [m, H + k]], z1 - .1, z1 + .02, '#ecd0b6');
    for (const q of [-1, 1]) { const e = q < 0 ? x0 - .35 : x1 + .35, y = H - .3, hi = H + k + .08; (q < 0 ? quad([e, y, b], [e, y, z1 + .4], [m, hi, z1 + .4], [m, hi, b], '#8f8b86', { cell: T.tile, su: 2.2, sv: 2.2 }) : quad([e, y, z1 + .4], [e, y, b], [m, hi, b], [m, hi, z1 + .4], '#8f8b86', { cell: T.tile, su: 2.2, sv: 2.2 }));
      q < 0 ? quad([e, y - .05, z1 + .4], [e, y - .05, z1], [m, hi - .05, z1], [m, hi - .05, z1 + .4], '#e9dccb') : quad([e, y - .05, z1], [e, y - .05, z1 + .4], [m, hi - .05, z1 + .4], [m, hi - .05, z1], '#e9dccb');
      T.beam([e, y - .08, z1 + .38], [m, hi - .08, z1 + .38], .1, .2, '#f3f1ea'); }
    box(m - .8, m + .8, 3.35, 5.15, z1, z1 + .06, '#f7f6f1'); panel(m - .72, m + .72, 3.43, 5.07, z1 + .08, '#ffffff', { cell: louvre });
    box(x0, x1, 2.75, 2.95, z1, z1 + .14, '#f1dcc6');
  };
  gable(-6.6, r, f + .5); gable(l, -9, f + .5);
  quad([-9, H - .1, f + .2], [-6.6, H - .1, f + .2], [-6.6, H + 1.5, (b + f) / 2], [-9, H + 1.5, (b + f) / 2], '#8f8b86', { cell: T.tile, su: 2.2, sv: 2.2 });
  quad([r, H, b], [l, H, b], [l, H + 1.5, (b + f) / 2], [r, H + 1.5, (b + f) / 2], '#8f8b86', { cell: T.tile, su: 2.2, sv: 2.2 });
  box(-9, -6.6, 2.7, 2.9, f, f + 1.1, '#f1dcc6'); panel(-9, -6.6, 2.95, 3.85, f + 1.05, '#ffffff', { cell: T.bars('#d9dcda', 14), kind: 'cut' }); panel(-8.5, -7.1, 2.95, 5, f + .05, '#ffffff', { cell: louvre }); box(-9, -6.6, 5.3, 5.45, f, f + .9, '#f3f1ea');
  for (const [x0, x1] of [[l, -9], [-6.6, -2.2]]) { box(x0, x1, -.5, .22, -.1, .1, '#8b8378'); panel(x0, x1, .22, 2.25, .1, '#ffffff', { cell: planks, su: 2, sv: 2.1 }); box(x0, x1, 2.25, 2.36, -.1, .16, '#6a3a29'); }
  stop(l, -.15, -HALF, -.15, -HALF, .15, l, .15);
  for (const x of [-8.85, -6.75]) box(x - .2, x + .2, -.5, 2.6, -.25, .25, '#8d8f8e'); box(-8.65, -6.95, 0, 2.5, -.12, .02, '#5a2a1d'); panel(-8.6, -7, .12, 2.45, .05, '#ffffff', { cell: planks, su: 1.6, sv: 2.4 }); box(-8.9, -6.7, -.4, .14, .1, .75, '#85898b');
  for (const q of [-1, 1]) { const e = -7.8 + q * 1.6; q < 0 ? quad([e, 2.55, -.6], [e, 2.55, .7], [-7.8, 3.45, .7], [-7.8, 3.45, -.6], '#5b5450', { cell: T.tile, su: 1.6 }) : quad([e, 2.55, .7], [e, 2.55, -.6], [-7.8, 3.45, -.6], [-7.8, 3.45, .7], '#5b5450', { cell: T.tile, su: 1.6 }); }
  T.slab([[-9.1, 2.55], [-6.5, 2.55], [-7.8, 3.3]], .3, .4, '#5a2a1d');
  T.text('107', -7.8, 2.78, .43, .5, .22, '#efe9dc');

  // ---- right: villa 109, boarded wall on its stone foot along the alley, beige wall with lace blocks to the street
  const [vl, vr, vb, vf] = VILLA, E = 4;
  side(HALF, vb, vf, () => E, boards, '#ffffff', slope(1.7, -5), -1); side(HALF, vf, 0, () => 2.55, boards, '#ffffff', () => 0, -1);
  box(vl, vr, -3.2, E, vb, vf, '#eef0ef'); at(0, 0, vb, Math.PI, () => panel(-vr, -vl, -3.2, .2, .03, '#ffffff', { cell: stone, su: 2.4, sv: 1.2 })); at(0, 0, vb, Math.PI, () => panel(-vr + 1, -vl - 1, .9, 3, .04, '#6f8a96'));
  T.roof(HALF - .25, vr + .5, vf - 9.4, vf + .6, E, 3, '#c25a58', { inset: 5.2, under: '#3a3735' }); T.roof(HALF - .25, vr + .5, vb - .5, vf - 9.4, E, 1.8, '#c25a58', { inset: 0, under: '#f2ead8' });
  for (const [z, h] of [[-7.5, 1.5], [-11.5, 1.2], [-15, 1.5]]) { box(HALF - .06, HALF + .02, 1.7, 1.7 + h, z - .45, z + .45, '#f4f2ea'); at(HALF - .07, 0, z, -Math.PI / 2, () => panel(-.38, .38, 1.78, 1.62 + h, 0, '#a9d3d2')); }
  for (const z of [-5.2, -9.6, -13.4]) T.cyl(HALF - .09, -2.2, E - .2, z, .05, .05, 6, '#e9e0cc');
  box(HALF - .42, HALF - .04, 1.15, 1.75, -9.1, -8.25, '#efefea'); at(HALF - .43, 0, -8.68, -Math.PI / 2, () => panel(-.3, .3, 1.2, 1.7, .005, '#8d9294'));
  for (const [x, z, s] of [[-1.3, -22, .4], [-.7, -23.1, .3], [.9, -22.6, .36], [1.5, -23.8, .5], [.3, -25, .32], [-1.8, -24.6, .5], [1, -26, .4]]) T.ball(x, land(x, z) + s * .1, z, s * 1.3, s * .45, s, '#5b554e', { n: 6, m: 4 });
  T.tube([[HALF - .06, 1.5, -1], [HALF - .08, .9, -7], [HALF - .1, .1, -13], [HALF - .12, -.6, -19]], .035, 4, '#dcdad2', { k: 6 });
  panel(vl, vl + 3.4, 2.5, 3.85, vf + .03, '#ffffff', { cell: black, su: 3.4, sv: 1.4 });
  const skin = '#cdb5a6', wall = (a, z, h = 2.55) => { box(a, z, -.5, h, -.12, .1, skin); box(a - .02, z + .02, h, h + .07, -.17, .15, '#d9c5b8'); };
  wall(HALF, 9.3); for (const x of [2.6, 4.3, 6, 7.6]) { const w = .5; box(x + .8, x + .88, 2.32, 2.46, .12, .2, '#2b2a29'); box(x - w - .05, x + w + .05, .98, 2.32, .06, .115, '#b9a294'); panel(x - w, x + w, 1.03, 2.27, .13, '#ffffff', { cell: lace }); }
  box(9.3, 11.1, -.5, 3.05, -.2, .16, skin); panel(9.65, 10.75, .1, 2.4, .18, '#ffffff', { cell: black, su: 1.1, sv: 1.2 });
  panel(11.1, 14.6, .08, 2.4, .02, '#ffffff', { cell: black, su: 1.8, sv: 1.2 }); wall(14.6, 18.5); panel(15.3, 17.8, .9, 2.25, .12, '#ffffff', { cell: lace, su: 1, sv: 1.35 });
  stop(HALF, -.2, 18.5, -.2, 18.5, .2, HALF, .2); T.text('VILLA', 7.6, 2.72, .02, 2, .5, '#33373b');
  at(8.72, 1.7, .12, 0, () => T.put(new kit.THREE.CylinderGeometry(.3, .3, .03, 16).rotateX(Math.PI / 2), '#2b2a29')); T.text('109', 8.72, 1.6, .16, .4, .2, '#cdb5a6');
  return T.root;
};
