// Botanical assets for road medians (con lươn) and park/street flower beds (bồn hoa):
// layered clipped hedges, arched lance leaves, and open multi-petal tropical blossoms (hoa giấy, bông trang, huệ biển, dâm bụt).
import * as THREE from 'three';
import { Geo, rgb, rng, DRY } from './geo.js';
import { AIR } from './air.js';

const PI = Math.PI, TAU = PI * 2;

// Base botanical palette (linear RGB arrays via rgb())
const LEAF_DARK = rgb('#295820');
const LEAF_MID = rgb('#448232');
const LEAF_BRIGHT = rgb('#6cab3c');
const LEAF_LIME = rgb('#88c444');
const STEM = rgb('#5c4630');
const STAMEN = rgb('#ffd22a');
// Neutral white-shaded petal tones (min(r,g,b) >= 0.75 in linear space so flowerMaterial tints ONLY petals via instanceColor)
const PETAL_TIP = [1, 1, 1];
const PETAL_BASE = [0.82, 0.82, 0.82];

// Cohesive municipal landscaping palettes for Vũng Tàu medians & park beds
export const MEDIAN_THEMES = [
  ['#e63b7a', '#f26a9b'], // Hoa giấy hồng xác pháo (3 Tháng 2, Lê Hồng Phong)
  ['#e03c28', '#f28b20'], // Bông trang đỏ – cam (Thống Nhất, Trương Công Định)
  ['#f2b718', '#fbf5e6'], // Huệ biển vàng – trắng (Quang Trung, Hạ Long, Thùy Vân)
  ['#d63246', '#fbf5e6'], // Hoa giấy đỏ – trắng hai màu
  ['#9b52d4', '#f06ca0'], // Chiều tím – hồng phấn (Nguyễn An Ninh, 2 Tháng 9)
];

export const BLOOM_PALETTE = [
  rgb('#e63b7a'), // bougainvillea magenta
  rgb('#f0a818'), // golden marigold / ixora yellow
  rgb('#fbf6ea'), // creamy white frangipani / lily
  rgb('#de3b2a'), // crimson ixora / hibiscus
  rgb('#9b52d4'), // tropical violet
  rgb('#f06a38'), // coral orange
];

// Double-sided quad helper so thin leaves and petals render from all viewing angles without culling gaps
function twoQuad(g, a, b, c, d, colTop, colBot = colTop) {
  g.quad(a, b, c, d, colTop);
  g.quad(d, c, b, a, colBot);
}

function twoTri(g, a, b, c, colTop, colBot = colTop) {
  g.tri(a, b, c, colTop);
  g.tri(c, b, a, colBot);
}

// Adds an arching pointed tropical leaf blade from (x, y, z) along azimuth `az`, pitch `tilt`, length `len`, width `w`
export function addLeafBlade(g, x, y, z, az, tilt, len, w, colTop = LEAF_MID, colBase = LEAF_DARK) {
  if (DRY.on) return;
  const ca = Math.cos(az), sa = Math.sin(az);
  const rx = -sa, rz = ca;
  const midR = len * 0.52 * Math.cos(tilt), midY = len * 0.56 * Math.sin(tilt);
  const tipR = len * Math.cos(tilt * 0.72), tipY = len * (0.78 * Math.sin(tilt) - 0.14);
  const root = [x, y, z];
  const left = [x + ca * midR + rx * w * 0.5, y + midY, z + sa * midR + rz * w * 0.5];
  const right = [x + ca * midR - rx * w * 0.5, y + midY, z + sa * midR - rz * w * 0.5];
  const tip = [x + ca * tipR, y + tipY, z + sa * tipR];
  twoTri(g, root, left, tip, colTop, colBase);
  twoTri(g, root, tip, right, colTop, colBase);
}

// Adds an open multi-petal blossom head at (x, y, z) with `petals` (3 = bougainvillea bract cluster, 4 = ixora, 5 = hibiscus/frangipani)
// When `tintable` is true, petals use neutral white vertex colors so `flowerMaterial` tints them per-instance via instanceColor.
export function addBlossom(g, x, y, z, r, petals = 5, rot = 0, petalCol = PETAL_TIP, centerCol = STAMEN, tiltX = 0, tiltZ = 0) {
  if (DRY.on) return;
  const baseCol = petalCol === PETAL_TIP ? PETAL_BASE : petalCol.map(v => v * 0.84);
  // Transform local flower plane with gentle tilt
  const pt = (lx, ly, lz) => [
    x + lx + ly * tiltX,
    y + ly - lx * tiltX * 0.35 - lz * tiltZ * 0.35,
    z + lz + ly * tiltZ,
  ];
  const hub = pt(0, 0.01 * r, 0);
  const step = TAU / petals;
  for (let i = 0; i < petals; i++) {
    const a = rot + i * step;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa, pz = ca;
    const w = r * (petals === 3 ? 0.52 : 0.42);
    const cup = r * 0.22;
    const pL = pt(ca * r * 0.56 + px * w, cup * 0.65, sa * r * 0.56 + pz * w);
    const pR = pt(ca * r * 0.56 - px * w, cup * 0.65, sa * r * 0.56 - pz * w);
    const pT = pt(ca * r, cup, sa * r);
    twoTri(g, hub, pL, pT, petalCol, baseCol);
    twoTri(g, hub, pT, pR, petalCol, baseCol);
  }
  // Golden stamen / eye center ( diamond pyramid so it reads crisp from top & side )
  const cr = r * 0.24, ch = r * 0.28;
  const cTop = pt(0, ch, 0);
  const c0 = pt(cr, 0.02 * r, 0), c1 = pt(0, 0.02 * r, cr), c2 = pt(-cr, 0.02 * r, 0), c3 = pt(0, 0.02 * r, -cr);
  g.tri(c0, c1, cTop, centerCol);
  g.tri(c1, c2, cTop, centerCol);
  g.tri(c2, c3, cTop, centerCol);
  g.tri(c3, c0, cTop, centerCol);
}

// Adds a clipped low foliage cushion (beveled octagonal/boxwood mound with shaded skirt and sun-lit crown)
export function addFoliageCushion(g, x, y, z, rx, rz, h, ang = 0, cTop = LEAF_BRIGHT, cSide = LEAF_MID, cBase = LEAF_DARK) {
  if (DRY.on) return;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const W = (u, ty, v) => [x + ca * u + sa * v, y + ty, z - sa * u + ca * v];
  const n = 6, ring0 = [], ring1 = [], ring2 = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) * TAU / n;
    const cu = Math.cos(a), sv = Math.sin(a);
    ring0.push(W(cu * rx * 0.92, 0, sv * rz * 0.92));
    ring1.push(W(cu * rx, h * 0.58, sv * rz));
    ring2.push(W(cu * rx * 0.72, h, sv * rz * 0.72));
  }
  const apex = W(0, h * 1.08, 0);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    g.quad(ring0[j], ring0[i], ring1[i], ring1[j], cBase);
    g.quad(ring1[j], ring1[i], ring2[i], ring2[j], cSide);
    g.tri(ring2[j], ring2[i], apex, cTop);
  }
}

// Complete planter flower tuft (foliage rosette + 2–3 open blossoms) baked directly into any Pen or Geo!
// Replaces old raw Icosahedron / Sphere lumps in congvien.js, thangtam.js, yards.js, eats.js, nghinhphong.js.
export function addFlowerTuft(target, u, y, v, scale = 1, petalCol = BLOOM_PALETTE[0], seed = 1) {
  if (DRY.on) return;
  // Support both Geo (world/local coords, where Geo.p is a vertex array) and Pen P (local frame with method P.p(u, y, v))
  const g = target.G || target;
  const toW = typeof target.p === 'function' ? (lx, ly, lz) => target.p(lx, ly, lz) : (lx, ly, lz) => [lx, ly, lz];
  const R = rng(seed);
  // Build in a tiny scratch transform via toW
  const leafCols = [LEAF_MID, LEAF_BRIGHT, LEAF_LIME];
  const nLeaves = 5;
  const baseRot = R() * TAU;
  for (let i = 0; i < nLeaves; i++) {
    const az = baseRot + i * TAU / nLeaves + (R() - 0.5) * 0.35;
    const tilt = 0.42 + R() * 0.36;
    const len = (0.22 + R() * 0.09) * scale;
    const w = (0.085 + R() * 0.03) * scale;
    const ca = Math.cos(az), sa = Math.sin(az), rx = -sa, rz = ca;
    const midR = len * 0.52 * Math.cos(tilt), midY = len * 0.56 * Math.sin(tilt);
    const tipR = len * Math.cos(tilt * 0.72), tipY = len * (0.78 * Math.sin(tilt) - 0.12);
    const root = toW(u, y + 0.02 * scale, v);
    const left = toW(u + ca * midR + rx * w * 0.5, y + midY, v + sa * midR + rz * w * 0.5);
    const right = toW(u + ca * midR - rx * w * 0.5, y + midY, v + sa * midR - rz * w * 0.5);
    const tip = toW(u + ca * tipR, y + tipY, v + sa * tipR);
    const lc = leafCols[i % 3];
    twoTri(g, root, left, tip, lc, LEAF_DARK);
    twoTri(g, root, tip, right, lc, LEAF_DARK);
  }
  // 2 open multi-petal blossoms rising above the rosette
  const nBlooms = scale > 0.85 ? 2 : 1;
  const petals = (seed & 3) === 0 ? 3 : (seed & 1) ? 5 : 4;
  for (let b = 0; b < nBlooms; b++) {
    const ba = baseRot + b * 2.4 + 0.5;
    const off = b === 0 ? 0.03 * scale : 0.11 * scale;
    const bx = u + Math.cos(ba) * off;
    const bz = v + Math.sin(ba) * off;
    const by = y + (0.16 + R() * 0.09 - b * 0.03) * scale;
    const br = (0.105 + R() * 0.035) * scale;
    const baseCol = petalCol.map(c => c * 0.82);
    const hub = toW(bx, by + 0.01 * br, bz);
    const step = TAU / petals, rot = R() * TAU;
    for (let i = 0; i < petals; i++) {
      const a = rot + i * step, ca = Math.cos(a), sa = Math.sin(a), px = -sa, pz = ca;
      const pw = br * (petals === 3 ? 0.54 : 0.44), cup = br * 0.24;
      const pL = toW(bx + ca * br * 0.56 + px * pw, by + cup * 0.65, bz + sa * br * 0.56 + pz * pw);
      const pR = toW(bx + ca * br * 0.56 - px * pw, by + cup * 0.65, bz + sa * br * 0.56 - pz * pw);
      const pT = toW(bx + ca * br, by + cup, bz + sa * br);
      twoTri(g, hub, pL, pT, petalCol, baseCol);
      twoTri(g, hub, pT, pR, petalCol, baseCol);
    }
    const cr = br * 0.25, ch = br * 0.28;
    const cTop = toW(bx, by + ch, bz);
    const c0 = toW(bx + cr, by + 0.02 * br, bz), c1 = toW(bx, by + 0.02 * br, bz + cr);
    const c2 = toW(bx - cr, by + 0.02 * br, bz), c3 = toW(bx, by + 0.02 * br, bz - cr);
    g.tri(c0, c1, cTop, STAMEN);
    g.tri(c1, c2, cTop, STAMEN);
    g.tri(c2, c3, cTop, STAMEN);
    g.tri(c3, c0, cTop, STAMEN);
  }
}

// Populates a rectangular flower bed area (w x d) in local Pen coordinates with a trimmed green foliage carpet + natural flower tufts
export function populateFlowerBed(P, u, v, w, d, count, gyFn, yOff = 0.28, R = rng(101), palette = BLOOM_PALETTE) {
  if (DRY.on) return;
  const g = P.G || P;
  // Low lush foliage mat blocks along the bed so no bare flat rectangle shows gaps
  const cols = Math.max(1, Math.round(w / 0.95)), rows = Math.max(1, Math.round(d / 0.95));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const cu = u - w * 0.5 + (i + 0.5) * (w / cols);
      const cv = v - d * 0.5 + (j + 0.5) * (d / rows);
      const cy = gyFn ? gyFn(cu, cv) + yOff - 0.04 : yOff - 0.04;
      const p0 = typeof P.p === 'function' ? P.p(cu, cy, cv) : [cu, cy, cv];
      addFoliageCushion(g, p0[0], p0[1], p0[2], (w / cols) * 0.52, (d / rows) * 0.52, 0.16 + ((i + j) & 1) * 0.03, P.a || 0, (i + j) % 2 ? LEAF_BRIGHT : LEAF_LIME, LEAF_MID, LEAF_DARK);
    }
  }
  const actual = Math.max(4, Math.min(count, Math.round(w * d * 3.2) + 4));
  const themeA = palette[(Math.abs(Math.round(u * 3 + v * 7))) % palette.length];
  const themeB = palette[(Math.abs(Math.round(u * 5 + v * 11)) + 1) % palette.length];
  for (let i = 0; i < actual; i++) {
    const a = u + (R() - 0.5) * Math.max(0.2, w - 0.26);
    const b = v + (R() - 0.5) * Math.max(0.2, d - 0.26);
    const y = (gyFn ? gyFn(a, b) : 0) + yOff + 0.09 + R() * 0.06;
    const col = i % 3 === 0 ? themeB : themeA;
    addFlowerTuft(P, a, y, b, 0.85 + R() * 0.35, col, (i + 1) * 97 + (u * 13 | 0));
  }
}

// ---------- Instanced geometries for road medians (con lươn) ----------

// 1. Clipped median hedge segment (1.9m long x 0.74m wide x 0.44m tall, aligned along local Z axis)
export function medianHedgeGeometry() {
  const g = new Geo(), R = rng(505);
  const hl = 0.95, hw = 0.37, h = 0.42, topW = 0.29, topL = 0.88;
  // Beveled clipped boxwood hedge with dark base AO and bright lime-green crown
  const b0 = [-hw, -0.04, -hl], b1 = [hw, -0.04, -hl], b2 = [hw, -0.04, hl], b3 = [-hw, -0.04, hl];
  const m0 = [-hw * 1.03, h * 0.55, -hl], m1 = [hw * 1.03, h * 0.55, -hl], m2 = [hw * 1.03, h * 0.55, hl], m3 = [-hw * 1.03, h * 0.55, hl];
  const t0 = [-topW, h, -topL], t1 = [topW, h, -topL], t2 = [topW, h, topL], t3 = [-topW, h, topL];
  const sides = [[b0, b1, m1, m0, t1, t0], [b1, b2, m2, m1, t2, t1], [b2, b3, m3, m2, t3, t2], [b3, b0, m0, m3, t0, t3]];
  for (const [a, b, ma, mb, ta, tb] of sides) {
    g.quad(b, a, mb, ma, LEAF_DARK);
    g.quad(ma, mb, ta, tb, LEAF_MID);
  }
  g.quad(t3, t2, t1, t0, LEAF_BRIGHT);
  // Sprouting young leaf blades breaking up the silhouette so it never looks like a plastic brick
  for (let i = 0; i < 10; i++) {
    const lx = (R() - 0.5) * topW * 1.6;
    const lz = (R() - 0.5) * topL * 1.75;
    addLeafBlade(g, lx, h - 0.03, lz, R() * TAU, 0.45 + R() * 0.4, 0.16 + R() * 0.07, 0.08, i % 2 ? LEAF_LIME : LEAF_BRIGHT, LEAF_MID);
  }
  return g.build();
}

// 2. Flowering median shrub (bougainvillea / ixora / coastal lily bush, radius ~0.55m, height ~0.68m)
// Uses neutral white petals so `flowerMaterial` tints petals via instanceColor while keeping leaves rich green & centers gold!
export function medianBloomGeometry() {
  const g = new Geo(), R = rng(808);
  // Lush green base foliage dome
  addFoliageCushion(g, 0, -0.03, 0, 0.52, 0.52, 0.34, 0.2, LEAF_BRIGHT, LEAF_MID, LEAF_DARK);
  // Woody central stems
  g.box(0, 0.05, 0, 0.06, 0.32, 0.06, 0.3, STEM);
  // 8 arching tropical lance leaves around the skirt and mid-crown
  for (let i = 0; i < 8; i++) {
    const az = i * TAU / 8 + (R() - 0.5) * 0.28;
    const r0 = 0.18 + (i % 2) * 0.1;
    addLeafBlade(
      g,
      Math.cos(az) * r0,
      0.18 + (i % 3) * 0.06,
      Math.sin(az) * r0,
      az,
      0.28 + R() * 0.38,
      0.32 + R() * 0.08,
      0.12,
      i % 2 ? LEAF_BRIGHT : LEAF_LIME,
      LEAF_DARK
    );
  }
  // 7 open multi-petal blossom heads crowning the shrub at varied heights and angles
  const spots = [
    [0, 0.52, 0, 0.19, 5, 0, 0],
    [0.24, 0.44, 0.12, 0.16, 4, 0.22, 0.1],
    [-0.22, 0.46, 0.15, 0.17, 3, -0.2, 0.14],
    [0.14, 0.42, -0.24, 0.16, 5, 0.12, -0.22],
    [-0.18, 0.41, -0.2, 0.15, 4, -0.18, -0.18],
    [0.32, 0.32, -0.04, 0.14, 3, 0.3, 0],
    [-0.31, 0.33, 0.02, 0.14, 5, -0.28, 0.04],
  ];
  spots.forEach(([bx, by, bz, br, pet, tx, tz], idx) => {
    addBlossom(g, bx, by, bz, br, pet, idx * 1.1 + R(), PETAL_TIP, STAMEN, tx, tz);
  });
  return g.build();
}

// Material for instanced flowering shrubs: sways gently in wind AND applies instanceColor ONLY to neutral-white flower petals,
// preserving natural green foliage and golden stamens in a single draw call.
let FLOWER_MAT = null;
export function flowerMaterial() {
  if (FLOWER_MAT) return FLOWER_MAT;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.wind = AIR.wind;
    s.uniforms.airT = AIR.t;
    s.vertexShader = 'uniform float wind,airT;\n' + s.vertexShader
      .replace(
        '#ifdef USE_INSTANCING_COLOR\n\tvColor.rgb *= instanceColor.rgb;\n#endif',
        '#ifdef USE_INSTANCING_COLOR\n\tfloat isPetal = step(0.65, min(color.r, min(color.g, color.b)));\n\tvColor.rgb *= mix(vec3(1.0), instanceColor.rgb, isPetal);\n#endif'
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
        {
          float hy = max(0.0, position.y - 0.08);
          float q = airT * 2.1 + instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.31;
          transformed.xz += vec2(sin(q), cos(q * 0.87)) * (0.04 + 0.14 * wind) * hy;
        }
        #endif`
      );
  };
  m.customProgramCacheKey = () => 'vt-flower-inst';
  return FLOWER_MAT = m;
}
