// The everyday traffic of a Vietnamese street: twenty kinds of motorbike and ten kinds of car that only passers-by drive.
// Shapes are our own reading of what is on the road; there is no maker's name, badge or model name anywhere.
// One shape is built once and shared; the colour comes with each vehicle, and far away one light copy stands in for all the parts.
import * as THREE from 'three';
import { INK as LINE } from './avatar.js';
import { rgb, at } from './geo.js';
import { thin } from './thua.js';
import { Kit, loft, oval, tube, wheelGeo, fender, vehicleMaterial, parkedBikeGeometry, parkedCarGeometry, PAINT, MATTE, CHROME, GLASS, LAMP } from './vehicles.js';

const V3 = THREE.Vector3, H = Math.PI / 2, Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Cy = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s), Sp = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);
const C = Object.fromEntries(Object.entries({ white: '#ffffff', ink: '#17181a', dark: '#26282b', grey: '#43474b', alu: '#8d9298', steel: '#c4c9cd', red: '#d01f16', amber: '#f29a1c', lamp: '#fffaf0', plate: '#f3f3ee', brown: '#5a3320', gold: '#b8923a', tint: '#0f1a20', pale: '#e9e6de' }).map(([k, v]) => [k, rgb(v)]));
const W = C.white; // painted parts are white here and take the colour of the vehicle

// a thin curved shell facing forward (d = 1) or back: rows of [height, half width, z in the middle, how far the edges fall back]
function shell(G, rows, k, col, d = 1, n = 6, th = .03) {
  const P = [], I = [], m = n + 1; for (const o of [0, th]) for (const [y, w, z, b] of rows) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; P.push(u * w, y, z - d * (b * u * u + o)); }
  const s = rows.length * m, q = (a, b, c, e, f) => f ? I.push(a, b, c, a, c, e) : I.push(a, c, b, a, e, c), up = rows[1][0] > rows[0][0] ? 1 : -1; for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * m + i; q(a, a + 1, a + m + 1, a + m, d * up > 0); q(s + a, s + a + 1, s + a + m + 1, s + a + m, d * up < 0); }
  for (let r = 0; r < rows.length - 1; r++) for (const i of [0, n]) { const a = r * m + i; q(a, s + a, s + a + m, a + m, true); q(a, s + a, s + a + m, a + m, false); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); G.put(k, col, g, null);
}
// headlamps: tron = round, sac = two narrow eyes, vuong = wide and square, doi = two round ones
function eyes(G, how, y, z, w, tilt = -.25) {
  if (how === 'tron') G.put(CHROME, C.steel, Sp(w * .62), at(0, y, z - .018, tilt, 0, 0, 1, 1, .5)).put(LAMP, C.lamp, Sp(w * .54, 14, 8), at(0, y, z, tilt, 0, 0, 1, 1, .5));
  else if (how === 'vuong') G.put(MATTE, C.ink, Sp(w * .8), at(0, y, z - .02, tilt, 0, 0, 1.15, .68, .5)).put(LAMP, C.lamp, Sp(w * .72, 12, 6), at(0, y, z, tilt, 0, 0, 1.15, .6, .5));
  else if (how === 'doi') for (const s of [-1, 1]) G.put(MATTE, C.ink, Sp(w * .5), at(s * w * .52, y, z - .02, tilt, 0, 0, 1, 1, .5)).put(LAMP, C.lamp, Sp(w * .4, 12, 6), at(s * w * .52, y, z, tilt, 0, 0, 1, 1, .5));
  else for (const s of [-1, 1]) G.put(MATTE, C.ink, Sp(w * .62), at(s * w * .5, y - .004, z - .032, tilt, s * .5, s * .42, 1.12, .5, .4)).put(LAMP, C.lamp, Sp(w * .56, 12, 6), at(s * w * .52, y, z - .014, tilt, s * .5, s * .42, 1.05, .36, .4));
}
const blink = (G, x, y, z) => { for (const s of [-1, 1]) G.put(LAMP, C.amber, Sp(.026, 8, 6), at(s * x, y, z, 0, 0, 0, 1.4, .8, .8)); };
const pipe = (G, S, x, y, z, l, r, up, col = C.dark) => G.put(col === C.dark ? MATTE : CHROME, col, Cy(r * .8, r, l, 12), at(x, y, z, H + up)).put(CHROME, C.steel, Cy(r * .62, r * .62, .03, 10), at(x, y + Math.sin(up) * (l / 2 + .012), z - Math.cos(up) * (l / 2 + .012), H + up));

// ---------- motorbikes ----------
// k: so (step-through frame), ga (flat floor), tay (clutch: tank or tunnel), mui (all fairing), thap (low and long), tai (work bike)
// R wheels, tw tyre width, st spokes; tail [tip z, tip height, half width, belly, top]; head: lamp shape; on: 'dau' lamp turns with the bars, 'yem' lamp on the shield
const B = {
  so1: { k: 'so', head: 'vuong', on: 'dau', tail: [-.96, .8, .1, .54, .81], st: 'wire', yem: .165, band: 1 },
  so2: { k: 'so', head: 'sac', on: 'dau', tail: [-1.0, .87, .105, .56, .83], st: 'cast', yem: .175, cut: 1, vent: 1 },
  so3: { k: 'so', head: 'vuong', on: 'yem', tail: [-1.0, .84, .13, .5, .84], st: 'cast', yem: .205, band: 1, chrome: 1 },
  so4: { k: 'so', head: 'tron', on: 'dau', tail: [-.95, .76, .105, .56, .8], st: 'wire', yem: .185, chrome: 1, square: 1, rack: 1 },
  so5: { k: 'so', head: 'tron', on: 'dau', tail: [-.88, .76, .09, .56, .78], st: 'wire', yem: .15, basket: 1, w: .07 },
  con1: { k: 'tay', head: 'sac', on: 'dau', tail: [-1.0, 1.0, .1, .74, .86], st: 'cast', tw: .12, yem: .15, tunnel: 1, high: 1 },
  con2: { k: 'tay', head: 'doi', on: 'dau', tail: [-.98, .95, .115, .7, .86], st: 'cast', tw: .12, yem: .17, tunnel: 1, belly: 1 },
  ga1: { k: 'ga', head: 'vuong', on: 'dau', tail: [-.97, .72, .165, .4, .79], R: .26, yem: .185, slim: 1 },
  ga2: { k: 'ga', head: 'sac', on: 'yem', tail: [-1.02, .84, .2, .4, .83], R: .265, tw: .115, yem: .215, tunnel: 1 },
  ga3: { k: 'ga', head: 'vuong', on: 'yem', tail: [-1.04, .74, .23, .36, .82], R: .235, yem: .235, deep: 1, rack: 1 },
  ga4: { k: 'ga', head: 'tron', on: 'dau', tail: [-1.02, .82, .185, .46, .86], R: .315, tw: .1, yem: .2, tall: 1, rack: 1, box: 0, slant: 1 },
  ga5: { k: 'ga', head: 'vuong', on: 'dau', tail: [-.96, .7, .205, .38, .8], R: .25, yem: .21, round: 1, two: 1 },
  ga6: { k: 'ga', head: 'doi', on: 'yem', tail: [-1.05, .92, .18, .46, .84], R: .265, tw: .115, yem: .2, cut: 1, tunnel: 1 },
  ga7: { k: 'ga', head: 'tron', on: 'yem', tail: [-.95, .7, .19, .38, .8], R: .25, yem: .205, round: 1, seat: C.brown },
  ga8: { k: 'ga', head: 'tron', on: 'dau', tail: [-.93, .62, .245, .34, .8], R: .235, tw: .11, yem: .235, round: 1, bulge: 1, seat: C.brown, two: 1 },
  ga9: { k: 'ga', head: 'doi', on: 'yem', tail: [-1.08, .98, .2, .46, .88], R: .27, tw: .14, yem: .235, cut: 1, tunnel: 1, screen: 1, big: 1 },
  dien1: { k: 'ga', head: 'tron', on: 'dau', tail: [-.96, .74, .195, .4, .8], R: .245, yem: .2, round: 1, ev: 1, line: 1 },
  mui: { k: 'mui', head: 'doi', on: 'yem', tail: [-1.0, 1.06, .1, .84, .92], R: .305, st: 'gold', tw: .14, yem: .2 },
  thap: { k: 'thap', head: 'tron', on: 'dau', tail: [-.9, .74, .12, .62, .76], R: .31, st: 'cast', tw: .16 },
  tai: { k: 'tai', head: 'tron', on: 'dau', tail: [-.94, .78, .09, .66, .78], R: .31, st: 'wire', tw: .09, rack: 2 },
};
const dimsOf = S => ({ R: S.R || .29, tw: S.tw || (S.k === 'ga' ? .11 : .085), st: S.st || 'cast' });

function body(G, S) { // everything that leans but does not turn with the bars
  const [z0, y0, w, lo, hi] = S.tail, { R } = dimsOf(S), seat = S.seat || C.dark, k = S.k, ga = k === 'ga', mid = z0 + (ga ? .12 : .16);
  // ----- the back half -----
  if (ga) {
    const f = S.round ? .75 : 1; loft(G, [oval(z0, .03, y0 - .07, y0 + .03), oval(z0 + .05, w * .55, lo + .16, y0 + .06, f), oval(z0 + .22, w * (S.bulge ? 1 : .92), lo + .04, hi - .02 + (y0 - hi) * .5, f), oval(-.56, w, lo - .02, hi, f), oval(-.3, w * .9, lo - .03, hi - .01, f), oval(-.13, w * .66, lo - .02, hi - .05, f)], PAINT, W);
    if (S.bulge) for (const s of [-1, 1]) G.put(PAINT, W, Sp(.2, 14, 10), at(s * .13, .53, -.6, 0, 0, 0, .72, .92, 1.5));
    if (S.cut) for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.02, .07, .5), at(s * (w * .95), hi - .2, -.5, .22)).put(PAINT, W, Bx(.03, .035, .36), at(s * (w * .98), hi - .12, -.62, .3)); else if (!S.round) for (const s of [-1, 1]) G.put(CHROME, C.steel, Bx(.012, .022, .46), at(s * (w * 1.0), (lo + hi) / 2 + .02, -.5, .1));
    loft(G, [oval(.24, S.yem * .8, .28, .33, .5), oval(.1, S.yem * .96, S.tunnel ? .3 : .27, S.tunnel ? .42 : .33, .5), oval(-.12, S.yem * .85, S.tunnel ? .3 : .27, S.tunnel ? .5 : .33, .5), oval(-.26, w * .8, .28, .4, .5)], MATTE, C.dark); if (S.tunnel) loft(G, [oval(.3, .05, .42, .6), oval(.12, .09, .36, .56), oval(-.08, .1, .36, .62), oval(-.2, .11, .4, .74)], PAINT, W);
  } else if (k === 'tai') {
    for (const s of [-1, 1]) G.put(MATTE, C.dark, tube([[s * .08, .76, .1], [s * .1, .74, -.4], [s * .1, .76, -.95]], .017, 6, 6), null).put(PAINT, W, Bx(.05, .17, .24), at(s * .12, .6, -.28)).put(CHROME, C.steel, Cy(.03, .03, .34, 8), at(s * .13, .5, -.58, .14));
  } else {
    loft(G, [oval(z0, .025, y0 - .05, y0 + .01), oval(z0 + .13, w * .75, y0 - .16, y0 - .005), oval(-.6, w, lo + .04, hi - .02), oval(-.42, w * 1.12, lo, hi - .03), oval(-.24, w * .95, lo - .02, hi - .05), oval(-.08, w * .7, lo - .02, hi - .1)], PAINT, W);
    if (S.band) for (const s of [-1, 1]) G.put(MATTE, C.pale, Bx(.012, .045, .36), at(s * w * 1.12, hi - .13, -.5, .14)); if (S.vent || S.cut) for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.014, .07, .3), at(s * w * 1.1, lo + .12, -.42, .35)); if (S.square) for (const s of [-1, 1]) G.put(CHROME, C.steel, Bx(.012, .02, .5), at(s * w * 1.12, hi - .16, -.5, .04));
  }
  // ----- the seat -----
  const sw = ga ? .155 : k === 'mui' ? .12 : .135, sp = k === 'mui' || k === 'tay' || k === 'thap'; if (sp) { const e = k === 'thap' ? -.02 : 0, b = k === 'mui' ? .06 : 0; loft(G, [oval(-.5, sw * .7, .8 + e, .86 + e), oval(-.36, sw * .95, .78 + e, .88 + e), oval(-.12, sw, .76 + e, .87 + e), oval(.02, sw * .6, .74, .84)], MATTE, seat); loft(G, [oval(z0 + .16, sw * .5, y0 - .05, y0 + .02 + b), oval(-.68, sw * .8, .85 + b, .93 + b), oval(-.5, sw * .7, .82 + b, .91 + b)], MATTE, seat); }
  else loft(G, [oval(z0 + .1, sw * .45, y0 - .02, y0 + .05), oval(z0 + .22, sw * .9, hi - .05, hi + .06), oval(-.5, sw * 1.05, hi - .05, hi + .075), oval(-.2, sw, hi - .05, .875), oval(-.03, sw * .5, .74, .82)], MATTE, seat); if (S.two && ga) loft(G, [oval(-.86, sw * .5, hi + .03, hi + .05), oval(-.7, sw * .95, hi + .04, hi + .09), oval(-.56, sw * .9, hi + .05, hi + .1)], MATTE, C.pale);
  // ----- the front: a shield, a tank, or a full fairing -----
  const yw = S.yem; if (k === 'so' || S.on === 'yem' && k === 'tay' || k === 'tay') {
    loft(G, [oval(-.1, .085, .47, .68), oval(.1, .075, .5, .66 + (S.tunnel ? .16 : 0)), oval(.26, .075, .58, .76 + (S.tunnel ? .12 : 0)), oval(.38, .06, .68, .88)], PAINT, W); if (S.tunnel) loft(G, [oval(-.14, .08, .66, .82), oval(.0, .125, .6, .88), oval(.2, .14, .6, .92), oval(.34, .09, .68, .92)], PAINT, W);
    shell(G, [[.34, yw * .62, .34, .1], [.46, yw * .95, .385, .13], [.66, yw, .43, .13], [.84, yw * .82, .455, .1], [.96, yw * .5, .45, .05]], PAINT, W); if (S.vent || S.tunnel) for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.02, .2, .1), at(s * yw * .72, .58, .375, -.2, s * .6)); if (S.square) G.put(CHROME, C.steel, Bx(.012, .4, .012), at(0, .68, .452, -.2));
  } else if (ga) {
    const t = S.tall ? .06 : 0, q = S.slant ? .02 : 0; shell(G, [[.27, yw * .86, .27, .05], [.4, yw * 1.0, .325, .09], [.6, yw, .39 - q, .12], [.78, yw * .9, .435, .12], [.93 + t, yw * .62, .45, .07]], PAINT, W, 1, 8, .05); shell(G, [[.3, yw * .8, .21, -.02], [.6, yw * .86, .315, -.05], [.88, yw * .55, .385, -.03]], MATTE, C.dark, -1, 4, .01);
    if (S.cut || S.tunnel) for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.03, .3, .05), at(s * yw * .62, .5, .345, -.25, s * .5, s * .22)); if (S.round && !S.ev) G.put(PAINT, W, Cy(.035, .05, .42, 8), at(0, .66, .425, -.18)).put(CHROME, C.steel, Bx(.012, .3, .01), at(0, .68, .47, -.18)); if (S.line) for (const s of [-1, 1]) G.put(LAMP, C.lamp, Bx(.13, .014, .012), at(s * .075, .76, .425, 0, s * .45, s * .5));
  } else if (k === 'mui') {
    loft(G, [oval(-.12, .1, .74, .86), oval(.04, .16, .72, .98), oval(.2, .17, .7, 1.0), oval(.32, .12, .72, .95)], PAINT, W); for (const s of [-1, 1]) loft(G, [[-.2, .1, .34, .48], [.0, .17, .28, .62], [.24, .19, .28, .8], [.46, .17, .5, .92], [.58, .1, .68, .96]].map(([z, x, a, b]) => [z, [0, a], [x * .8, a + .02], [x, a + (b - a) * .4], [x * .92, b - .06], [x * .5, b], [0, b]]), PAINT, W); loft(G, [oval(.4, .15, .84, 1.04), oval(.54, .14, .8, 1.03), oval(.68, .09, .82, .97), oval(.76, .03, .85, .91)], PAINT, W);
    shell(G, [[1.0, .12, .58, .08], [1.1, .1, .5, .08], [1.19, .06, .42, .05]], GLASS, C.tint, 1, 4, .008); for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.02, .12, .26), at(s * .185, .6, .2, -.5)).put(MATTE, C.dark, tube([[s * .13, 1.02, .5], [s * .24, 1.1, .46]], .01, 2, 5), null).put(PAINT, W, Sp(.05, 10, 6), at(s * .28, 1.12, .45, 0, 0, 0, 1.3, .7, .5));
  } else { // a tank: teardrop on the low one, boxy on the work bike
    const y = k === 'thap' ? .02 : 0; loft(G, [oval(-.08, .06, .74 + y, .84 + y), oval(.06, .13, .72 + y, .92 + y), oval(.22, .155, .72 + y, .97 + y), oval(.36, .09, .76 + y, .95 + y)], PAINT, W); G.put(CHROME, C.steel, Cy(.035, .035, .02, 12), at(0, .97 + y, .2)); if (k === 'tai') for (const s of [-1, 1]) G.put(CHROME, C.steel, Bx(.01, .08, .18), at(s * .15, .84, .2)); else G.put(PAINT, W, fender(R + .06, .19, -2.7, -.5), at(0, R, -.56));
  }
  if (S.on === 'yem' && k !== 'mui') eyes(G, S.head, .8, ga ? .455 : .46, ga ? yw * .62 : .1); if (k === 'mui') eyes(G, 'sac', .9, .735, .085, -.5);
  // ----- engine, exhaust, stand -----
  if (ga) { G.put(MATTE, C.grey, Bx(.1, .13, .42), at(-.12, .3, -.46)); if (S.ev) G.put(MATTE, C.dark, Cy(.12, .12, .12, 16), at(0, R, -.56, 0, 0, H)); else { G.put(MATTE, C.dark, Bx(.05, .1, .34), at(.17, .37, -.52)); pipe(G, S, .185, .3, -.68, S.big ? .46 : .4, S.big ? .062 : .055, .1); } for (const s of [-1, 1]) G.put(MATTE, C.dark, Bx(.07, .025, .11), at(s * (w + .02), .32, -.3)); }
  else {
    const big = k !== 'so'; G.put(MATTE, big ? rgb('#5c6066') : C.alu, Bx(.2, big ? .24 : .17, .3), at(0, .4, .04)).put(CHROME, C.steel, Cy(.078, .078, .24, 14), at(0, .37, -.03, 0, 0, H)); if (big) for (let i = 0; i < 4; i++) G.put(CHROME, C.alu, Bx(.18, .014, .19), at(0, .55 + i * .032, .13, -.3)); else G.put(CHROME, C.alu, Cy(.05, .05, .2, 10), at(0, .42, .2, H)); G.put(MATTE, C.grey, Bx(.035, .05, .5), at(-.085, .32, -.34)).put(MATTE, C.dark, Cy(.012, .012, .36, 6), at(0, .31, -.06, 0, 0, H));
    G.put(CHROME, S.chrome || k === 'thap' ? C.steel : rgb('#9b8468'), tube([[.05, .48, .24], [.09, .3, .28], [.12, .24, .05], [.13, .26, -.25]], .02, 9, 6), null); if (k === 'thap') pipe(G, S, .15, .27, -.58, .62, .045, .02, C.steel); else if (S.high || k === 'mui') pipe(G, S, .155, .42, -.62, .38, .058, .38); else pipe(G, S, .14, .32, -.52, .52, big ? .052 : .044, .16, S.chrome ? C.steel : C.dark); for (const s of [-1, 1]) if (k === 'so' || k === 'thap') G.put(CHROME, C.steel, Cy(.02, .02, .32, 8), at(s * .11, .5, -.55, .18)).put(MATTE, C.ink, Cy(.028, .028, .17, 8), at(s * .11, .53, -.55, .18)); else G.put(MATTE, C.grey, Bx(.03, .055, .5), at(s * .085, .33, -.34, .06));
    if (k !== 'thap') G.put(k === 'so' ? PAINT : MATTE, k === 'so' ? W : C.dark, fender(R + .045, .12, -2.15, S.high || k === 'mui' ? -1.0 : -.15), at(0, R, -.56));
  }
  // ----- the tail: lamp, plate, rail or rack -----
  const ty = ga ? y0 - .02 : y0 - .06, tz = z0 + (ga ? .005 : .03); if (S.head === 'sac' || S.head === 'doi') for (const s of [-1, 1]) G.put(LAMP, C.red, Bx(.1, .03, .03), at(s * .055, ty, tz + .005, 0, -s * .4, s * .3)); else G.put(LAMP, C.red, Sp(.055, 10, 6), at(0, ty, tz, 0, 0, 0, S.round ? 1 : 1.5, .7, .55)); blink(G, k === 'mui' || k === 'tay' ? .12 : .11, ty - .05, tz + .05);
  const py = ga ? Math.min(.6, y0 - .2) : .58, pz = ga ? z0 - .01 : -.95; G.put(MATTE, C.dark, Bx(.1, .2, .02), at(0, py + .1, pz + .03, .3)).put(MATTE, C.plate, Bx(.17, .13, .008), at(0, py, pz, .25)).put(MATTE, C.ink, Bx(.12, .024, .01), at(0, py + .025, pz - .004, .25)).put(MATTE, C.ink, Bx(.13, .024, .01), at(0, py - .025, pz + .008, .25));
  if (k === 'so' || ga && !S.cut) G.put(CHROME, C.steel, tube([[-.1, hi, z0 + .16], [-.12, hi + .06, z0 - .03], [.12, hi + .06, z0 - .03], [.1, hi, z0 + .16]], .012, 10, 5), null); else if (S.cut) for (const s of [-1, 1]) G.put(MATTE, C.dark, tube([[s * .1, hi + .02, z0 + .28], [s * .13, hi + .09, z0 + .14], [s * .09, hi + .12, z0]], .014, 5, 5), null);
  if (S.rack) { const y = S.rack > 1 ? .86 : hi + .07, l = S.rack > 1 ? .56 : .24, z = S.rack > 1 ? -.86 : z0 - .02; for (const x of [-.12, -.04, .04, .12]) G.put(CHROME, C.steel, Cy(.008, .008, l, 5), at(x, y, z, H)); for (const e of [-1, 1]) G.put(CHROME, C.steel, Cy(.009, .009, .26, 5), at(0, y, z + e * l * .48, 0, 0, H)); if (S.rack > 1) for (const s of [-1, 1]) G.put(CHROME, C.steel, tube([[s * .13, y, z - .24], [s * .15, .5, -.7], [s * .12, .32, -.56]], .011, 4, 5), null); }
  return G;
}
function front(G, S, dz = 0) { // bars, lamp, legs, mudguard: turns with the wheel
  const { R, tw } = dimsOf(S), k = S.k, P = (x, y, z, ...q) => at(x, y, z + dz, ...q), T = (p, r, n = 6) => tube(p.map(([x, y, z]) => [x, y, z + dz]), r, n, 6), wide = k === 'mui' || k === 'tay' || k === 'thap' ? .1 : .078, gold = k === 'mui';
  for (const s of [-1, 1]) {
    G.put(CHROME, C.steel, Cy(.018, .018, .5, 8), P(s * wide, .64, .02, -.33)).put(gold ? CHROME : MATTE, gold ? C.gold : C.grey, Cy(.027, .027, .32, 8), P(s * wide, .42, .1, -.33)).put(MATTE, C.ink, Cy(.021, .021, .13, 8), P(s * .3, 1.03, -.1, 0, 0, H)).put(CHROME, C.steel, T([[s * .22, 1.04, -.07], [s * .3, 1.02, -.02], [s * .34, 1.02, -.04]], .006, 3), null);
    if (k !== 'mui') G.put(MATTE, C.ink, T([[s * .19, 1.04, -.07], [s * .24, 1.14, -.06], [s * .28, 1.19, -.08]], .008, 3), null).put(MATTE, C.ink, Sp(.052, 10, 6), P(s * .29, 1.215, -.08, 0, 0, 0, 1.25, S.head === 'tron' ? .95 : .7, .32));
  }
  G.put(k === 'thap' || k === 'tai' ? CHROME : MATTE, k === 'thap' || k === 'tai' ? C.steel : C.ink, T([[-.33, 1.03, -.11], [-.14, 1.03, -.05], [0, .98, -.02], [.14, 1.03, -.05], [.33, 1.03, -.11]], .013, 10), null).put(k === 'mui' || k === 'tay' ? MATTE : PAINT, k === 'mui' || k === 'tay' ? C.dark : W, fender(R + .042, tw + .045, -1.2, k === 'ga' ? .75 : .95), P(0, R, .14)); if (S.high || S.belly) G.put(PAINT, W, fender(R + .05, tw + .05, -.95, .3, 6), P(0, R, .14));
  const pod = k === 'thap' || k === 'tai', dau = S.on === 'dau', w = S.big ? .14 : .125; if (pod) { G.put(MATTE, C.ink, Sp(.1), P(0, .94, .06, 0, 0, 0, 1, 1, .8)); eyes(G, 'tron', .94, .115 + dz, .15); G.put(CHROME, C.steel, Cy(.045, .045, .04, 12), P(0, 1.05, .0, .5)); blink(G, .15, .92, .06 + dz); }
  else if (k !== 'mui') { // the cowl round the middle of the bars
    const y = S.tall ? 1.02 : .99; loft(G, [oval(-.09 + dz, w * .7, y - .03, y + .07), oval(-.02 + dz, w * 1.1, y - .08, y + .09, S.square ? .6 : 1), oval(.06 + dz, w, y - .1, y + .06, S.square ? .6 : 1), oval(.11 + dz, w * .55, y - .08, y + .02)], PAINT, W); G.put(MATTE, C.ink, Bx(.16, .02, .09), P(0, y + .085, -.05, -.35)); if (dau) eyes(G, S.head, y - .012, .095 + dz, S.head === 'tron' ? .155 : .115, S.head === 'tron' ? -.1 : -.3); blink(G, .15, y - .02, .05 + dz);
    if (S.screen) shell(G, [[1.03, .13, .1 + dz, .05], [1.14, .12, .05 + dz, .06], [1.24, .07, .0 + dz, .04]], GLASS, C.tint, 1, 4, .008);
  }
  if (S.basket) { G.put(MATTE, C.dark, Bx(.3, .02, .22), P(0, .78, .22)); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) G.put(CHROME, C.steel, Cy(.005, .005, .2, 4), P(-.15 + i * .05, .88, .22 + s * .11)); for (const y of [.84, .92, .98]) G.put(CHROME, C.steel, T([[-.15, y, .11], [-.15, y, .33], [.15, y, .33], [.15, y, .11], [-.15, y, .11]], .006, 12), null); }
  return G;
}

// ---------- cars ----------
// L: half length, w: half width, sill, belt, hood height, roof; ax wheel stations, R wheels; cab: back glass base, back roof, front roof, windscreen base (z)
const A = {
  sedan: { L: 2.2, w: .86, sill: .24, belt: .92, nose: .72, tail: .98, y: 1.46, ax: 1.29, R: .32, cab: [-1.5, -.92, .32, 1.02], eyes: 'dai' },
  sang: { L: 2.42, w: .92, sill: .22, belt: .94, nose: .76, tail: 1.02, y: 1.45, ax: 1.44, R: .35, cab: [-1.62, -.95, .34, 1.1], eyes: 'dai', grille: 1, trim: 1 },
  hat: { L: 1.8, w: .8, sill: .25, belt: .94, nose: .76, y: 1.5, ax: 1.19, R: .29, cab: [-1.72, -1.42, .36, 1.0], eyes: 'to' },
  lai: { L: 2.23, w: .87, sill: .33, belt: 1.04, nose: .92, y: 1.7, ax: 1.38, R: .35, cab: [-2.08, -1.72, .52, 1.24], eyes: 'cao', arch: 1, posts: 3, rails: 1 },
  bay: { L: 2.33, w: .9, sill: .3, belt: 1.04, nose: .88, y: 1.76, ax: 1.38, R: .33, cab: [-2.2, -1.94, .58, 1.3], eyes: 'dai', posts: 3, trim: 1 },
  gam: { L: 2.26, w: .93, sill: .33, belt: 1.08, nose: .93, y: 1.68, ax: 1.35, R: .38, cab: [-2.02, -1.5, .36, 1.14], eyes: 'manh', arch: 1, grille: 1 },
  bayg: { L: 2.38, w: .93, sill: .42, belt: 1.16, nose: 1.04, y: 1.83, ax: 1.37, R: .41, cab: [-2.22, -1.86, .34, 1.02], eyes: 'manh', arch: 1, posts: 3, rails: 1, step: 1, trim: 1 },
  tai2: { L: 2.62, w: .93, sill: .46, belt: 1.12, nose: 1.06, y: 1.82, ax: 1.58, R: .41, cab: [-.92, -.7, .56, 1.2], eyes: 'to', arch: 1, step: 1, bed: 1, grille: 1 },
  gd: { L: 2.56, w: .98, sill: .27, belt: 1.06, nose: .9, y: 1.76, ax: 1.53, R: .36, cab: [-2.42, -2.06, .72, 1.56], eyes: 'manh', posts: 3, slide: 1, trim: 1 },
  cho: { L: 2.02, w: .78, sill: .34, belt: 1.06, nose: .98, y: 1.86, ax: 1.2, R: .29, cab: [-1.98, -1.88, 1.12, 1.66], eyes: 'to', posts: 2, blind: 1, slide: 1 },
};
function carGeo(G, S) {
  const { L, w, sill, belt, nose, ax, R } = S, [c0, c1, c2, c3] = S.cab, tail = S.tail || belt, F = L, B = -L, J = Math.PI;
  const st = [[B, w * .72, sill + .16, tail - .16], [B + .05, w * .9, sill + .08, tail - .03], [B + .25, w * .98, sill + .02, tail], [-ax, w, sill, S.bed ? belt : tail], [S.bed ? c0 : (c0 + -ax) / 2 + .3, w, sill, belt], [.2, w, sill, belt - .01], [c3 - .1, w, sill, belt - .015], [c3 + (F - c3) * .4, w * .985, sill, (belt + nose) / 2 + .03], [F - .2, w * .92, sill + .02, nose], [F - .05, w * .78, sill + .06, nose - .07], [F, w * .55, sill + .14, nose - .16]].sort((a, b) => a[0] - b[0]);
  const at0 = z => { for (let i = 0; i < st.length - 1; i++) { const a = st[i], b = st[i + 1]; if (z <= b[0]) { const t = Math.max(0, (z - a[0]) / (b[0] - a[0] || 1)); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; } } return st.at(-1).slice(1); };
  const ends = [[B - .004, .02, (st[0][2] + st[0][3]) / 2 - .01, (st[0][2] + st[0][3]) / 2 + .01], ...st, [F + .004, .02, (st.at(-1)[2] + st.at(-1)[3]) / 2 - .01, (st.at(-1)[2] + st.at(-1)[3]) / 2 + .01]]; loft(G, ends.map(([z, x, a, b]) => { const h = b - a; return [z, [0, a], [x * .86, a], [x * .97, a + h * .12], [x, a + h * .42], [x * .985, a + h * .66], [x * .95, a + h * .86], [x * .86, b], [x * .5, b + .022], [0, b + .03]]; }), PAINT, W, (i, j) => j === 0 || j === 1 ? [MATTE, C.dark] : null);
  for (const z of [ax, -ax]) for (const s of [-1, 1]) { const x = at0(z)[0]; G.put(MATTE, C.ink, Cy(R + .05, R + .05, .1, 20).rotateZ(H), at(s * (x - .035), R + .01, z)).put(S.arch ? MATTE : PAINT, S.arch ? C.dark : W, fender(R + (S.arch ? .095 : .075), .07, -1.75, 1.75, 12), at(s * (x - .012), R + .01, z)); }
  // ----- the cabin: glass all round, posts and roof in the paint -----
  const yr = S.y - .05, wr = w * (S.blind ? .86 : .76), wb = w * .91, b0 = at0(c0)[2] - .01, b1 = at0(c3)[2] - .005, q = (a, b, c, d, k, col) => { G.L = k; G.quad(a, b, c, d, col); }, a0 = [-wb, b0, c0], a1 = [wb, b0, c0], a2 = [wb, b1, c3], a3 = [-wb, b1, c3], r0 = [-wr, yr, c1], r1 = [wr, yr, c1], r2 = [wr, yr, c2], r3 = [-wr, yr, c2], glass = S.blind ? [PAINT, W] : [GLASS, C.tint], mix = (p, r, t) => p.map((v, i) => v + (r[i] - v) * t);
  q(a1, a0, r0, r1, GLASS, C.tint); q(a3, a2, r2, r3, GLASS, C.tint); if (S.blind) { const t = .7; q(mix(a2, a1, 1 - t), a1, r1, mix(r2, r1, 1 - t), PAINT, W); q(a0, mix(a3, a0, 1 - t), mix(r3, r0, 1 - t), r0, PAINT, W); q(a2, mix(a2, a1, 1 - t), mix(r2, r1, 1 - t), r2, GLASS, C.tint); q(mix(a3, a0, 1 - t), a3, r3, mix(r3, r0, 1 - t), GLASS, C.tint); } else { q(a2, a1, r1, r2, ...glass); q(a0, a3, r3, r0, ...glass); }
  loft(G, [[c1 - .08, .97], [c1 + .06, 1.02], [(c1 + c2) / 2, 1.04], [c2 - .04, 1.02], [c2 + .09, .97]].map(([z, k], i) => { const x = wr * k, e = i % 4 ? 1 : .25; return [z, [0, yr - .03], [x * .9, yr - .03], [x * 1.05, yr + .004], [x * .97, yr + .046 * e], [x * .6, yr + .076 * e], [0, yr + .086 * e]]; }), PAINT, W);
  const bar = (p, r, t, k = PAINT, col = W, t2 = t) => { const a = new V3(...p), v = new V3(...r).sub(a), l = v.length(); G.put(k, col, Bx(t, l, t2), new THREE.Matrix4().compose(a.addScaledVector(v, .5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v.normalize()), new V3(1, 1, 1))); }; for (const [p, r, t] of [[a0, r0, .08], [a1, r1, .08], [a2, r2, .055], [a3, r3, .055]]) bar(p, r, t);
  const mids = S.bed ? [.46] : S.posts === 3 ? [.3, .56, .8] : S.posts === 2 ? [.3] : [.34, .66]; for (const t of mids) { bar(mix(a3, a0, t), mix(r3, r0, t), .05, S.blind ? PAINT : MATTE, S.blind ? W : C.ink, .07); bar(mix(a2, a1, t), mix(r2, r1, t), .05, S.blind ? PAINT : MATTE, S.blind ? W : C.ink, .07); } for (const s of [-1, 1]) { const p = s < 0 ? [a0, a3] : [a1, a2]; bar(p[0], p[1], .02, S.trim ? CHROME : MATTE, S.trim ? C.steel : C.ink); G.put(MATTE, C.ink, Bx(.5, .012, .015), at(s * .3, b1 + .05, c3 - .02, -.5, 0, s * .1)); if (S.rails) G.put(CHROME, C.steel, tube([[s * wr * .9, S.y + .02, c1 + .1], [s * wr * .92, S.y + .085, c1 + .3], [s * wr * .92, S.y + .085, c2 - .3], [s * wr * .9, S.y + .02, c2 - .1]], .016, 8, 5), null); }
  if (S.bed) { const z = (B + c0) / 2, l = c0 - B - .3; G.put(MATTE, C.ink, Bx(w * 1.66, .02, l), at(0, belt + .035, z)); for (const s of [-1, 1]) G.put(PAINT, W, Bx(.1, .1, l + .16), at(s * w * .9, belt + .06, z)).put(CHROME, C.steel, tube([[s * w * .72, belt + .08, c0 - .62], [s * w * .7, S.y - .08, c0 - .26], [s * w * .7, S.y - .06, c0 - .12]], .03, 5, 6), null); G.put(PAINT, W, Bx(w * 1.8, .1, .08), at(0, belt + .05, B + .1)).put(CHROME, C.steel, tube([[-w * .7, S.y - .08, c0 - .26], [w * .7, S.y - .08, c0 - .26]], .03, 2, 6), null); }
  if (!S.bed && !S.tail) G.put(PAINT, W, Bx(wr * 1.7, .03, .16), at(0, yr + .02, c1 - .1, .1));
  // ----- faces -----
  const fw = w * .78, fy = nose - .1, by = tail - .2, rim = (x, d) => { const E = d > 0 ? st.slice(-3).reverse() : st.slice(0, 3); for (let i = 0; i < 2; i++) { const p = E[i], r = E[i + 1]; if (x <= p[1] * .9) return p[0]; if (x <= r[1] * .9) return p[0] + (r[0] - p[0]) * (x - p[1] * .9) / ((r[1] - p[1]) * .9); } return E[2][0]; };
  for (const s of [-1, 1]) {
    const e = S.eyes, x = fw * .86, z = rim(x, 1); if (e === 'to') G.put(MATTE, C.dark, Sp(.13, 12, 7), at(s * x, fy, z - .05, -.2, s * .6, 0, 1.25, .9, .5)).put(LAMP, C.lamp, Sp(.115, 12, 7), at(s * x, fy, z - .03, -.2, s * .6, 0, 1.25, .85, .5)); else if (e === 'dai') G.put(MATTE, C.dark, Sp(.13, 12, 7), at(s * x, fy, z - .06, -.2, s * .65, s * .1, 1.7, .56, .5)).put(LAMP, C.lamp, Sp(.12, 12, 7), at(s * x, fy, z - .04, -.2, s * .65, s * .1, 1.6, .48, .5)); else G.put(LAMP, C.lamp, Bx(.36, .035, .05), at(s * x * .93, fy + .05, rim(x * .93, 1) - .015, 0, s * .45, s * .06)); if (e === 'cao') G.put(MATTE, C.dark, Bx(.24, .2, .08), at(s * x, fy - .19, z - .05, 0, s * .55)).put(LAMP, C.lamp, Bx(.15, .13, .08), at(s * x, fy - .19, z - .025, 0, s * .55)).put(CHROME, C.steel, Bx(.04, .3, .04), at(s * fw * .56, fy - .16, F - .02, 0, 0, s * -.5)); if (e === 'manh') G.put(MATTE, C.dark, Bx(.26, .09, .05), at(s * x, fy - .05, z - .02, 0, s * .55)).put(LAMP, C.lamp, Bx(.18, .05, .05), at(s * x, fy - .05, z - .008, 0, s * .55));
    G.put(LAMP, C.lamp, Cy(.035, .035, .03, 10), at(s * fw * .78, sill + .13, rim(fw * .78, 1) - .02, H)).put(LAMP, C.amber, Bx(.05, .04, .1), at(s * (w * .9 + .005), fy - .02, F - .26, 0, s * .2)); const tx = w * .78, bz = rim(tx, -1); if (S.posts === 3 || e === 'cao' || S.blind) G.put(LAMP, C.red, Bx(.12, .32, .07), at(s * tx, by + .05, bz + .02, 0, -s * .4)).put(LAMP, C.amber, Bx(.11, .07, .075), at(s * tx, by - .08, bz + .015, 0, -s * .4)); else G.put(LAMP, C.red, Bx(.34, .11, .06), at(s * tx * .93, by + .07, rim(tx * .93, -1) + .015, 0, -s * .45)).put(LAMP, C.amber, Bx(.14, .05, .065), at(s * tx * .93, by - .0, rim(tx * .93, -1) + .015, 0, -s * .45));
    const mz = c3 - .22, [mw, , my] = at0(mz); G.put(PAINT, W, Sp(.1, 10, 7), at(s * (mw + .1), my + .08, mz, 0, 0, 0, 1.05, .8, .55)).put(MATTE, C.ink, Bx(.12, .025, .05), at(s * (mw + .01), my + .025, mz)); const D = S.bed ? [c3 - .12, .14, c0 + .04] : S.slide ? [c3 - .3, .28, -.95] : [c3 - .14, -.02, c0 + (S.posts === 3 ? .95 : .55)]; for (const z of D) { const [x, a, b] = at0(z); G.put(MATTE, C.ink, Bx(.008, (b - a) * .74, .01), at(s * (x - .002), a + (b - a) * .5, z)); } for (const z of [D[1] + .14, D[2] + (S.slide ? .9 : .16)]) { const [x, , b] = at0(z); G.put(S.trim ? CHROME : PAINT, S.trim ? C.steel : W, Bx(.03, .026, .17), at(s * (x - .01), b - .14, z)); } if (S.slide) G.put(MATTE, C.ink, Bx(.012, .02, 1.3), at(s * (at0(-1.3)[0] - .012), belt - .1, -1.3)); G.put(MATTE, C.dark, Bx(.05, S.arch ? .13 : .07, ax * 1.36), at(s * (w - .025), sill + .04, 0)); if (S.step) G.put(CHROME, C.alu, Bx(.14, .03, ax * 1.3), at(s * (w + .02), sill - .06, 0));
  }
  if (S.grille) { G.put(MATTE, C.ink, Bx(fw * .86, .24, .05), at(0, fy - .07, F - .01, -.1)); for (let i = 0; i < 4; i++) G.put(CHROME, C.steel, Bx(fw * .84, .012, .055), at(0, fy - .16 + i * .06, F - .003, -.1)); G.put(CHROME, C.steel, Bx(fw * .9, .02, .056), at(0, fy + .055, F - .012)); } else G.put(MATTE, C.ink, Bx(fw * .9, .07, .04), at(0, fy - .02, F - .004)).put(CHROME, C.steel, Bx(fw * .9, .014, .045), at(0, fy + .022, F - .003)); G.put(MATTE, C.ink, Bx(fw * 1.05, .12, .05), at(0, sill + .15, F - .02)).put(MATTE, C.dark, Bx(w * 1.12, .1, .1), at(0, sill + .05, F - .05)).put(MATTE, C.dark, Bx(w * 1.4, .12, .1), at(0, sill + .1, B + .05)); if (!S.bed) G.put(S.trim ? CHROME : PAINT, S.trim ? C.steel : W, Bx(w * .8, .03, .03), at(0, by + .0, B + .0));
  for (const [z, y] of [[F + .012, sill + .24], [B - .012, S.bed || S.posts ? sill + .24 : by - .12]]) G.put(MATTE, C.plate, Bx(.47, .11, .012), at(0, y, z)).put(MATTE, C.ink, Bx(.36, .045, .016), at(0, y, z)); return G;
}

// ---------- putting one together ----------
export const PHO2 = Object.keys(B), PHO4 = Object.keys(A);
const shapes = {}, one = new THREE.Matrix4();
const part = (g, c, line) => { const m = new THREE.InstancedMesh(g, vehicleMaterial, 1); m.setMatrixAt(0, one); m.setColorAt(0, new THREE.Color(c)); m.castShadow = true; m.userData.keep = 1; if (line) { const l = new THREE.Mesh(g, LINE); l.userData.keep = 1; m.add(l); } return m; };
function shapeOf(k) {
  let s = shapes[k]; if (s) return s; const S = B[k]; if (S) { const { R, tw, st } = dimsOf(S), all = front(body(new Kit(), S), S, .52); s = { body: body(new Kit(), S).build(), fork: front(new Kit(), S).build(), wf: wheelGeo(new Kit(), R, tw, st, null, 18).build(), wr: wheelGeo(new Kit(), R, tw * 1.15, st, null, 18).build(), R }; wheelGeo(all, R, tw, st, at(0, R, .66), 12); wheelGeo(all, R, tw * 1.15, st, at(0, R, -.56), 12); s.far = thin(all.build(), .06); s.half = [.98, .36]; }
  else { const q = A[k], all = carGeo(new Kit(), q), R = q.R, x = q.w - .055; s = { body: carGeo(new Kit(), q).build(), wf: wheelGeo(new Kit(), R, .2, 'car', null, 18).build(), R }; for (const [a, b] of [[-x, q.ax], [x, q.ax], [-x, -q.ax], [x, -q.ax]]) wheelGeo(all, R, .2, 'car', at(a, R, b), 12); s.far = thin(all.build(), .09); s.half = [q.L, q.w]; }
  return shapes[k] = s;
}
const farOf = {}; export const farGeometry = (kind, type) => shapes[type]?.far || (farOf[type] ??= thin((kind === 'bike' ? parkedBikeGeometry : parkedCarGeometry)(type), kind === 'bike' ? .06 : .09)); // the light copy, for the older kinds too
export function makePho(c, k) { // a vehicle of one of the new kinds, ready for the street
  const s = shapeOf(k), S = B[k], root = new THREE.Group(), lean = new THREE.Group(); root.add(lean); lean.add(part(s.body, c, 1));
  if (S) {
    const fork = new THREE.Group(), f = part(s.wf, c), r = part(s.wr, c); fork.position.set(0, 0, .52); lean.add(fork); fork.add(part(s.fork, c, 1)); f.position.set(0, s.R, .14); fork.add(f); r.position.set(0, s.R, -.56); lean.add(r); const ga = S.k === 'ga'; lean.userData.hold = { fork, grip: [.285, 1.03, -.1], peg: ga ? [.12, .34, .06] : S.k === 'mui' || S.k === 'tay' ? [.19, .36, -.12] : S.k === 'thap' ? [.18, .34, .12] : [.17, .31, -.06] };
    return { kind: 'bike', type: k, paint: c, root, lean, fork, wheels: [f, r], wr: s.R, seat: [0, S.k === 'thap' ? -.02 : .02, -.14], seat2: [0, S.k === 'mui' ? .14 : S.k === 'tay' ? .09 : .06, -.58], pho: 1 };
  }
  const q = A[k], x = q.w - .055, hubs = [[-x, q.ax], [x, q.ax], [-x, -q.ax], [x, -q.ax]].map(([a, b]) => { const h = new THREE.Group(), m = part(s.wf, c); h.position.set(a, s.R, b); h.add(m); h.spin = m; root.add(h); return h; });
  return { kind: 'car', type: k, paint: c, root, lean, hubs, front: hubs.slice(0, 2), wheels: hubs.map(h => h.spin), wr: s.R, open: false, seat: [.36, -.2, -.35], seat2: [-.36, -.2, -.35], pho: 1 };
}
const size = {}; export function sizeOf(v) { // half length and half width as it stands on the street
  if (size[v.type]) return size[v.type]; if (shapes[v.type]) return size[v.type] = shapes[v.type].half; const b = new THREE.Box3(), t = new THREE.Box3(); v.lean.updateWorldMatrix(true, false); const inv = v.root.matrixWorld.clone().invert(); v.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry || o.parent?.isBone) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); if (o.geometry.attributes.position.count < 60) return; o.updateWorldMatrix(true, false); b.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv)); }); return size[v.type] = v.kind === 'bike' ? [Math.min(1.1, (b.max.z - b.min.z) / 2), .36] : [(b.max.z - b.min.z) / 2, Math.min(1.15, (b.max.x - b.min.x) / 2 - .08)];
}
export const TUNE2 = { so5: { max: 15, acc: 3 }, con1: { max: 28, acc: 6 }, con2: { max: 28, acc: 6 }, ga9: { max: 26, acc: 5 }, dien1: { max: 21, acc: 5, quiet: 1 }, mui: { max: 30, acc: 6.4 }, thap: { max: 27, acc: 5, m: 230 }, tai: { max: 18, acc: 3 }, ...Object.fromEntries(Object.entries(A).map(([k, q]) => [k, { half: q.L - .75, m: 1100 + q.L * 200 }])) };
export const PAINT2 = ['#c8232c', '#23262b', '#e9e6de', '#2c5da8', '#8b1f2a', '#6a7480', '#2f6b52', '#b9c0c4'], PAINT4 = ['#e9e6de', '#e9e6de', '#23262b', '#b9c0c4', '#6a7480', '#8b1f2a', '#27466e', '#5b4636']; // what is really common: white, black, silver, grey, some red and blue
