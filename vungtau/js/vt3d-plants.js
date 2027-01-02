// Adapter for MIT/CC0 Vũng Tàu 3D multi-species trees (assets/vungtau-3d/models/plants + tex/trees/atlas.webp).
// Uses real CC0 foliage atlas (ambientCG + Poly Haven) with perforated leaf shadows and gentle wind sway (AIR.wind).
import * as THREE from 'three';
import { AIR } from './air.js';
import { TREES } from './vt3d/plants/plants-models.js';

export const VT_PALMS = [
  { id: 'duaA', s: 0.86 },
  { id: 'duaB', s: 0.88 },
  { id: 'cau', s: 0.72 },
];

export const VT_TREES = [
  { id: 'bang', s: 0.76 },
  { id: 'phuong', s: 0.74 },
  { id: 'bangdl', s: 0.86 },
  { id: 'muong', s: 0.76 },
  { id: 'sao', s: 0.56 },
  { id: 'su', s: 0.92 },
  { id: 'me', s: 0.82 },
  { id: 'philao', s: 0.78 },
];

const BLANK_PX = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
})();

const WIND_DECL = `
attribute vec4 aMove;
uniform float uVtTime, uVtWind;
vec3 vtSway(vec3 p, vec3 at){
  float w = max(0.08, uVtWind);
  float strong = w + max(0.0, w - 0.55) * 1.45;
  float g = .55 + .45 * sin(uVtTime * .48 + at.x * .021 + at.z * .017);
  float a = uVtTime * (1.15 + w * 0.55) + at.x * .13 + at.z * .11;
  p.xz += strong * aMove.x * .26 * g * vec2(sin(a) * .58 + .42, cos(a * .83) * .54);
  float f = uVtTime * (2.8 + w * 1.2 + aMove.w * 1.8) + aMove.w * 40. + dot(p, vec3(.7));
  return p + strong * aMove.y * (.35 + .65 * g) * .044 * vec3(sin(f), sin(f * 1.31) * .7, cos(f * .87));
}
`;

let cached = null;

export function vt3dPlants() {
  if (cached) return cached;

  const mat = new THREE.MeshLambertMaterial({
    map: BLANK_PX,
    side: THREE.DoubleSide,
    alphaTest: 0.36,
  });
  const depth = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: BLANK_PX,
    side: THREE.DoubleSide,
    alphaTest: 0.4,
  });

  const windU = { uVtTime: AIR.t, uVtWind: AIR.wind };

  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, windU);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aTint;\nvarying vec4 vTint;\nvarying float vLeaf;\n${WIND_DECL}`)
      .replace('#include <begin_vertex>', `
        vec3 atPos = vec3(0.);
        #ifdef USE_INSTANCING
          atPos = instanceMatrix[3].xyz;
        #endif
        vec3 transformed = vtSway(position, atPos);
        vTint = vec4(aTint.rgb * 2.0, aTint.a);
        vLeaf = aMove.z;
      `);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTint;\nvarying float vLeaf;')
      .replace('#include <map_fragment>', `
        vec4 sampledDiffuseColor = texture2D(map, vMapUv);
        if (vLeaf < 0.5) sampledDiffuseColor.a = 1.0;
        diffuseColor *= sampledDiffuseColor;
        float aoLift = mix(0.76, 1.06, vTint.a);
        diffuseColor.rgb *= vTint.rgb * aoLift * mix(1.0, 1.32, vLeaf);
        float lum = dot(diffuseColor.rgb, vec3(.3, .6, .1));
        diffuseColor.rgb = mix(vec3(lum), diffuseColor.rgb, mix(1.0, 0.94, vLeaf));
      `)
      .replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vLeaf * 0.14 * vec3(1.05, 1.06, 0.88);
      `);
  };

  depth.onBeforeCompile = s => {
    Object.assign(s.uniforms, windU);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying float vLeaf;\n${WIND_DECL}`)
      .replace('#include <begin_vertex>', `
        vec3 atPos = vec3(0.);
        #ifdef USE_INSTANCING
          atPos = instanceMatrix[3].xyz;
        #endif
        vec3 transformed = vtSway(position, atPos);
        vLeaf = aMove.z;
      `);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLeaf;')
      .replace('#include <map_fragment>', `
        vec4 texD = texture2D(map, vMapUv);
        diffuseColor.a = vLeaf < 0.5 ? 1.0 : texD.a * 1.15;
      `);
  };

  // Load the real CC0 foliage atlas once and hot-swap both color & shadow depth materials.
  const loader = new THREE.TextureLoader();
  loader.load(new URL('../tex/trees/atlas.webp', import.meta.url).href, t => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 4;
    t.needsUpdate = true;
    mat.map = t;
    depth.map = t;
    mat.needsUpdate = true;
    depth.needsUpdate = true;
  }, undefined, () => {
    console.warn('[vt3d] failed to load ./tex/trees/atlas.webp');
  });

  // Build lightweight LOD(1) BufferGeometries once per species (cached for instancing).
  const geos = {};
  const all = [...VT_PALMS, ...VT_TREES];
  for (const { id } of all) {
    try {
      const g = TREES[id](1);
      g.computeBoundingBox();
      geos[id] = g;
    } catch (e) {
      console.warn('[vt3d] plant build failed:', id, e);
    }
  }

  cached = { mat, depth, geos };
  return cached;
}
