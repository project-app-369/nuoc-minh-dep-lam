// Adapter for MIT Vũng Tàu 3D vehicle models (assets/vungtau-3d/models/vehicles/).
// Renders painted atlas textures (windows, seams, grilles, bus route '6 BÃI SAU – BẾN XE', 72- plates),
// instance paint colors, metallic/glass roughness, and night headlight/taillight glow (AIR.night).
import * as THREE from 'three';
import { AIR } from './air.js';
import { car, cart, cyclo, atlas } from './vt3d/vehicles/vehicles-cars.js';
import { bike } from './vt3d/vehicles/vehicles-bikes.js';

let cached = null;

function orient(g) {
  g.rotateY(Math.PI); // vt3d vehicles face -Z; v3/site vehicles face +Z
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

export function vt3dVehicles() {
  if (cached) return cached;

  const [map, mask] = atlas();
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  mask.anisotropy = 4;

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.35,
    metalness: 0.1,
    envMapIntensity: 0.65,
  });

  mat.onBeforeCompile = s => {
    s.uniforms.uVtMap = { value: map };
    s.uniforms.uVtMask = { value: mask };
    s.uniforms.uVtNight = AIR.night;

    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aMat;
        varying vec3 vVtPaint;
        varying vec4 vVtLook;
        varying vec3 vVtWhere;
        flat varying float vVtKind;
      `)
      .replace('#include <color_vertex>', `
        vec3 instCol = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          instCol = instanceColor.rgb;
        #endif
        vVtPaint = color * (aMat.x < 0.5 ? vec3(1.0) : (aMat.x < 1.5 ? instCol : vec3(0.82, 0.85, 0.88)));
        vVtLook = vec4(uv, aMat.y, aMat.z);
        vVtKind = aMat.w;
        vVtWhere = position;
      `);

    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uVtMap, uVtMask;
        uniform float uVtNight;
        varying vec3 vVtPaint;
        varying vec4 vVtLook;
        varying vec3 vVtWhere;
        flat varying float vVtKind;
      `)
      .replace('#include <map_fragment>', `
        vec3 shine = vec3(0.0);
        float gloss = vVtLook.z;
        float metal = vVtLook.w;
        vec3 head = vec3(1.0, 0.93, 0.8) * (0.04 + 2.2 * uVtNight);
        vec3 rear = vec3(1.0, 0.08, 0.03) * (0.03 + 0.85 * uVtNight);
        if (vVtKind > 2.5 && vVtKind < 3.5) {
          // 72- Vũng Tàu license plate sample from atlas right column
          vec2 q = vVtLook.xy * 0.96 + 0.02;
          vec2 o = vec2(1856.0 + q.x * 192.0, 1000.0 + (1.0 - q.y) * 42.0);
          diffuseColor.rgb = texture2D(uVtMap, vec2(o.x, 2048.0 - o.y) / 2048.0).rgb;
          shine = diffuseColor.rgb * 0.2 * uVtNight;
        } else if (vVtKind > 3.5 && vVtKind < 4.5) {
          vec3 k = texture2D(uVtMask, vVtLook.xy).rgb;
          vec3 t = texture2D(uVtMap, vVtLook.xy).rgb;
          diffuseColor.rgb = t + vVtPaint * k.r;
          gloss = 1.0 - k.g;
          shine = k.b * (vVtLook.y < 0.125 ? t * 1.15 * (0.25 + uVtNight) : (vVtWhere.z > 0.0 ? head * min(t * 1.4, vec3(1.0)) : rear * 1.2));
        } else {
          diffuseColor.rgb = vVtPaint;
          if (vVtKind > 0.5 && vVtKind < 1.5) shine = head;
          else if (vVtKind > 1.5 && vVtKind < 2.5) shine = rear;
          else if (vVtKind > 4.5) shine = vVtPaint * 0.25 * uVtNight;
        }
        diffuseColor.rgb *= 0.55 + 0.45 * smoothstep(0.0, 0.55, vVtWhere.y);
      `)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gloss, 0.05, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += shine;');
  };

  const q = 0.62;
  const geos = {};
  const builders = {
    vtcart: () => cart(q),
    vtcyclo: () => cyclo(q),
    vtbus: () => car('bus', q),
    vtvan: () => car('van', q),
    vtsedan: () => car('sedan', q),
    vtmpv: () => car('mpv', q),
    vthatch: () => car('hatch', q),
    vttruck: () => car('truck', q),
    vtbike_city: () => bike('city', q),
    vtbike_retro: () => bike('retro', q),
    vtbike_sport: () => bike('sport', q),
    vtbike_electric: () => bike('electric', q),
  };

  for (const [id, fn] of Object.entries(builders)) {
    try {
      geos[id] = orient(fn());
    } catch (e) {
      console.warn('[vt3d] vehicle build failed:', id, e);
    }
  }

  cached = { mat, geos };
  return cached;
}
