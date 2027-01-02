// Shared realistic multi-tier canopy trees, layered shrubs, and wind-sway materials (AIR.t + AIR.wind).
// Gentle breeze -> subtle leaf & branch rustle; strong wind / storm gusts -> deep canopy sway.
import * as THREE from 'three';
import { Geo, at, rgb, rng } from '../geo.js';
import { AIR } from '../air.js';

const grey = v => [v, v, v];

function twoTri(g, a, b, c, topCol, botCol = topCol) {
  g.tri(a, b, c, topCol);
  g.tri(c, b, a, botCol);
}

/**
 * Attaches vertex-shader wind sway to a MeshLambertMaterial using AIR.t and AIR.wind.
 * @param {THREE.MeshLambertMaterial} mat
 * @param {{ height?: number, bend?: number, flutter?: number }} opts
 */
export function attachWindSway(mat, opts = {}) {
  const hMax = Math.max(0.8, opts.height ?? 7.5);
  const bend = opts.bend ?? 0.34;
  const flutter = opts.flutter ?? 0.055;
  mat.onBeforeCompile = s => {
    s.uniforms.uAirT = AIR.t;
    s.uniforms.uAirWind = AIR.wind;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uAirT, uAirWind;
vec3 vnTreeSway(vec3 p, vec3 at) {
  float h = clamp((p.y - 0.12) / ${hMax.toFixed(2)}, 0.0, 1.0);
  if (h <= 0.001) return p;
  float w = max(0.08, uAirWind);
  // Non-linear response: gentle breeze rustles leaves; storm gusts (>0.6) lean the canopy strongly
  float gust = 0.58 + 0.42 * sin(uAirT * 0.52 + at.x * 0.025 + at.z * 0.019);
  float strong = w + max(0.0, w - 0.55) * 1.45;
  float phase = uAirT * (1.25 + w * 0.65) + at.x * 0.15 + at.z * 0.12;
  float lean = pow(h, 1.55) * strong * ${bend.toFixed(3)} * gust;
  p.x += (sin(phase) * 0.62 + 0.38 * sin(phase * 0.47 + 1.1)) * lean;
  p.z += cos(phase * 0.86 + 0.7) * lean * 0.68;
  float f = uAirT * (3.1 + w * 1.7) + p.x * 2.3 + p.z * 1.9 + at.x * 0.37;
  float rustle = h * (0.28 + 0.72 * gust) * strong * ${flutter.toFixed(3)};
  p += vec3(sin(f), sin(f * 1.37) * 0.65, cos(f * 0.91)) * rustle;
  return p;
}`)
      .replace('#include <begin_vertex>', `
vec3 vnAt = vec3(0.0);
#ifdef USE_INSTANCING
  vnAt = instanceMatrix[3].xyz;
#endif
vec3 transformed = vnTreeSway(position, vnAt);`);
  };
  mat.customProgramCacheKey = () => `vn-wind-${hMax}-${bend}-${flutter}`;
  return mat;
}

export function createWindFoliageMaterial(opts = {}) {
  const mat = new THREE.MeshLambertMaterial(
    opts.color
      ? { color: opts.color, side: opts.side ?? THREE.FrontSide }
      : { vertexColors: true, side: opts.side ?? THREE.FrontSide }
  );
  return attachWindSway(mat, opts);
}

// Builds a single multi-faceted leaf cluster (flattened organic crown puff with crisp top/bottom shading)
function addLeafCluster(g, cx, cy, cz, rx, ry, rz, shade, R, lite) {
  const rings = lite ? 5 : 7;
  const top = [cx + (R() - 0.5) * rx * 0.15, cy + ry * 0.92, cz + (R() - 0.5) * rz * 0.15];
  const bot = [cx, cy - ry * 0.65, cz];
  const rim = [];
  for (let i = 0; i < rings; i++) {
    const a = (i / rings) * Math.PI * 2 + R() * 0.25;
    const rad = 0.84 + R() * 0.32;
    rim.push([
      cx + Math.cos(a) * rx * rad,
      cy + (R() - 0.45) * ry * 0.35,
      cz + Math.sin(a) * rz * rad,
    ]);
  }
  const topCol = grey(Math.min(1.22, shade * 1.12));
  const midCol = grey(shade);
  const botCol = grey(shade * 0.68);
  for (let i = 0; i < rings; i++) {
    const j = (i + 1) % rings;
    g.tri(rim[j], rim[i], top, i % 2 ? topCol : midCol);
    g.tri(rim[i], rim[j], bot, botCol);
  }
  // Projecting outer leaf sprays for realistic silhouette
  if (!lite) {
    for (let i = 0; i < 4; i++) {
      const a = R() * Math.PI * 2;
      const sx = cx + Math.cos(a) * rx * 0.72;
      const sy = cy + (R() - 0.3) * ry * 0.45;
      const sz = cz + Math.sin(a) * rz * 0.72;
      const tip = [sx + Math.cos(a) * rx * 0.46, sy + ry * 0.18, sz + Math.sin(a) * rz * 0.46];
      const px = -Math.sin(a) * rx * 0.24, pz = Math.cos(a) * rz * 0.24;
      twoTri(g, [sx + px, sy, sz + pz], [sx - px, sy, sz - pz], tip, topCol, botCol);
    }
  }
}

/**
 * Multi-tier canopy tree (cây nhiều tầng có tán rõ rệt: bàng, xà cừ, phượng, cây lá rộng).
 * Neutral vertex colors so instanceColor tints each tree naturally.
 */
export function multiTierCanopyGeometry(variant = 0, lite = false) {
  const g = new Geo();
  const R = rng(401 + variant * 37);
  const Cy = (rt, rb, h, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, true);
  const bark = rgb('#6d5846');
  const barkDark = rgb('#564436');

  // Main trunk + subtle root flare
  const trunkH = 3.2 + (variant % 2) * 0.45;
  g.add(Cy(0.15, 0.27, trunkH, lite ? 5 : 7), at(0, trunkH * 0.5, 0), bark);

  // Forking primary branches supporting lower & middle tiers
  const branches = lite
    ? [[0.4, 1.8, 0.68], [2.5, 1.7, 0.74], [4.6, 1.75, 0.62]]
    : [[0.3, 2.0, 0.72], [1.9, 1.85, 0.66], [3.5, 1.95, 0.75], [5.0, 1.75, 0.58]];
  for (const [a, l, tilt] of branches) {
    const dx = Math.sin(a) * Math.sin(tilt), dz = Math.cos(a) * Math.sin(tilt);
    g.add(
      Cy(0.055, 0.12, l, 5),
      at(dx * l * 0.45, trunkH - 0.35 + Math.cos(tilt) * l * 0.45, dz * l * 0.45, Math.cos(a) * tilt, 0, -Math.sin(a) * tilt),
      barkDark
    );
  }

  // Tier 1 (Lower broad shade tier, y ~ 3.4 - 4.1)
  const tier1 = [
    [1.45, 3.65, 0.55, 1.25, 0.62, 1.2, 0.88],
    [-1.3, 3.55, -0.75, 1.2, 0.6, 1.15, 0.84],
    [-0.25, 3.7, 1.35, 1.15, 0.58, 1.15, 0.90],
    [0.35, 3.6, -1.4, 1.18, 0.58, 1.12, 0.86],
  ];
  for (const [x, y, z, rx, ry, rz, sh] of tier1) {
    addLeafCluster(g, x + (R() - 0.5) * 0.25, y, z + (R() - 0.5) * 0.25, rx, ry, rz, sh, R, lite);
  }

  // Tier 2 (Middle overlapping tier, y ~ 4.6 - 5.3)
  const tier2 = [
    [0.85, 4.85, -0.55, 1.22, 0.66, 1.18, 0.98],
    [-0.9, 4.9, 0.5, 1.18, 0.64, 1.22, 0.96],
    [0.1, 4.75, 0.2, 1.35, 0.72, 1.32, 1.02],
  ];
  for (const [x, y, z, rx, ry, rz, sh] of tier2) {
    addLeafCluster(g, x + (R() - 0.5) * 0.2, y, z + (R() - 0.5) * 0.2, rx, ry, rz, sh, R, lite);
  }

  // Tier 3 (Upper sunlit crown, y ~ 5.9 - 6.6)
  addLeafCluster(g, 0.12, 6.05, -0.08, 1.08, 0.68, 1.05, 1.10, R, lite);
  if (!lite) addLeafCluster(g, -0.45, 5.7, 0.35, 0.82, 0.54, 0.82, 1.04, R, lite);

  return g.build();
}

/**
 * Realistic multi-lobed shrub / bush geometry (cây bụi nhiều lớp lá + cành gốc),
 * height ~ 1.0–1.35m, radius ~ 0.9–1.2m. Uses neutral white shading for instanceColor.
 */
export function layeredShrubGeometry(variant = 0, lite = false) {
  const g = new Geo();
  const R = rng(701 + variant * 29);
  const stem = rgb('#5b4634');

  // Woody central twigs
  for (let i = 0; i < (lite ? 2 : 3); i++) {
    const a = (i / 3) * Math.PI * 2 + R() * 0.5;
    g.add(new THREE.CylinderGeometry(0.028, 0.055, 0.52, 4, 1, true), at(Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14, Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28), stem);
  }

  // Base skirt foliage clusters
  const lobes = lite
    ? [[0, 0.56, 0, 0.72, 0.44, 0.72, 1.0], [0.46, 0.42, 0.22, 0.52, 0.34, 0.5, 0.9], [-0.42, 0.42, -0.25, 0.5, 0.34, 0.52, 0.88]]
    : [
        [0, 0.66, 0, 0.76, 0.48, 0.74, 1.06],
        [0.54, 0.44, 0.24, 0.54, 0.35, 0.52, 0.94],
        [-0.5, 0.46, 0.28, 0.52, 0.34, 0.5, 0.92],
        [0.12, 0.43, -0.52, 0.54, 0.35, 0.5, 0.90],
        [-0.28, 0.48, -0.44, 0.48, 0.34, 0.48, 0.95],
      ];
  for (const [x, y, z, rx, ry, rz, sh] of lobes) {
    addLeafCluster(g, x, y, z, rx, ry, rz, sh, R, lite);
  }

  // Arching outer leaf shoots for a natural wild-shrub silhouette
  const sprays = lite ? 6 : 12;
  for (let i = 0; i < sprays; i++) {
    const a = (i / sprays) * Math.PI * 2 + R() * 0.35;
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, pz = ca;
    const r0 = 0.36 + R() * 0.24, y0 = 0.32 + R() * 0.38;
    const len = 0.36 + R() * 0.22, wid = 0.14 + R() * 0.06;
    const p0 = [ca * r0, y0, sa * r0];
    const pL = [ca * (r0 + len * 0.55) + px * wid, y0 + len * 0.22, sa * (r0 + len * 0.55) + pz * wid];
    const pR = [ca * (r0 + len * 0.55) - px * wid, y0 + len * 0.22, sa * (r0 + len * 0.55) - pz * wid];
    const tip = [ca * (r0 + len), y0 + len * 0.04, sa * (r0 + len)];
    const cTop = grey(1.02 + R() * 0.14), cBot = grey(0.76);
    twoTri(g, p0, pL, tip, cTop, cBot);
    twoTri(g, p0, tip, pR, cTop, cBot);
  }

  return g.build();
}
