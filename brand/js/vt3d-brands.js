// City-wide real chain brand signboards adapted from Vũng Tàu 3D (brandSigns.js + brand-fit.js + brand-fronts.json)
// for the isolated `brand` preview channel. Renders ~180 street-front signboards in a single merged mesh (2 draw calls)
// with night emissive glow synced to AIR.night and automatic carriageway clearance setback.
import * as THREE from 'three';
import { AIR } from './air.js';
import { EAT } from './eats-at.js';

export const VT3D_DX = 897.4;
export const VT3D_DZ = 830.1;

const LOGO_CACHE = new Map();

export function loadLogoImage(file) {
  if (!file) return Promise.resolve(null);
  let p = LOGO_CACHE.get(file);
  if (!p) {
    p = new Promise(resolve => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = async () => {
        try { await im.decode?.(); } catch {}
        resolve(im.naturalWidth > 0 ? im : null);
      };
      im.onerror = () => resolve(null);
      im.src = `./logo/${file}.webp`;
    });
    LOGO_CACHE.set(file, p);
  }
  return p;
}

export async function loadLogoMap(files) {
  const uniq = [...new Set((files || []).filter(Boolean))];
  const entries = await Promise.all(uniq.map(async f => {
    const im = await loadLogoImage(f);
    return im ? [f, im] : null;
  }));
  return new Map(entries.filter(Boolean));
}

function fitBox([x0, x1, y0, y1], aspect) {
  const w = Math.min(x1 - x0, (y1 - y0) * aspect), h = w / aspect;
  const x = (x0 + x1) / 2, y = (y0 + y1) / 2;
  return [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
}

function wordBox([x0, x1, y0, y1], a) {
  const p = Math.min(0.12, (y1 - y0) * 0.1);
  const all = [x0 + p, x1 - p, y0 + p, y1 - p];
  if (!a) return all;
  const free = [
    [x0 + p, a[0] - p, y0 + p, y1 - p],
    [a[1] + p, x1 - p, y0 + p, y1 - p],
    [x0 + p, x1 - p, y0 + p, a[2] - p / 2],
  ].filter(q => q[1] - q[0] > 0.3 && q[3] - q[2] > 0.12);
  const best = free.sort((p0, q0) => (q0[1] - q0[0]) * (q0[3] - q0[2]) - (p0[1] - p0[0]) * (p0[3] - p0[2]))[0];
  if (!best) return null;
  const h = Math.min(best[3] - best[2], (a[3] - a[2]) * 0.7), y = (best[2] + best[3]) / 2;
  return [best[0], best[1], y - h / 2, y + h / 2];
}

function shelves(sizes, W, H) {
  const out = [], order = sizes.map((_, i) => i).sort((a, b) => sizes[b][1] - sizes[a][1]);
  let x = 0, y = 0, row = 0;
  for (const i of order) {
    const [w, h] = sizes[i];
    if (x + w > W) { x = 0; y += row; row = 0; }
    if (y + h > H || w > W) return null;
    out[i] = [x, y];
    x += w;
    row = Math.max(row, h);
  }
  return out;
}

const BLADE = new Set(['blade', 'pole']);

export async function buildVt3dBrands(W, isVtCleared) {
  let rawFronts;
  try {
    const r = await fetch('./data/brand-fronts.json');
    if (!r.ok) return null;
    rawFronts = await r.json();
  } catch (e) {
    console.warn('[vt3d-brands] failed to load brand-fronts.json', e);
    return null;
  }
  if (!Array.isArray(rawFronts) || !rawFronts.length) return null;

  const eatList = Object.values(EAT);
  const fronts = [];
  for (const [vx, vz, nx, nz, width, boards] of rawFronts) {
    const X0 = vx + VT3D_DX, Z0 = vz + VT3D_DZ;
    const mid0x = X0 + nz * (width * 0.5), mid0z = Z0 - nx * (width * 0.5);
    if (isVtCleared?.(mid0x, mid0z) || isVtCleared?.(mid0x - nx * 2.5, mid0z - nz * 2.5)) continue;
    if (eatList.some(e => Math.hypot(e[0] - mid0x, e[1] - mid0z) < 9)) continue;
    if (W.portals?.some(p => Math.hypot(p.x - mid0x, p.z - mid0z) < 9)) continue;

    let placed = null;
    for (let back = 0; back <= 5.0; back += 0.5) {
      const tx = X0 - nx * back, tz = Z0 - nz * back;
      const mx = tx + nz * (width * 0.5) + nx * 0.45;
      const mz = tz - nx * (width * 0.5) + nz * 0.45;
      if (!W.lane(mx, mz, 0.85)) {
        placed = [tx, tz, nx, nz, width, boards.map(b => ({ ...b }))];
        break;
      }
    }
    if (placed) fronts.push(placed);
  }
  if (!fronts.length) return null;

  const files = fronts.flatMap(f => f[5].map(b => b.l)).filter(Boolean);
  const art = await loadLogoMap(files);

  const small = !!W.low;
  const CW = small ? 2048 : 4096, CH = CW / 2;
  const words = [];
  const cv = Object.assign(document.createElement('canvas'), { width: CW, height: CH });
  const g = cv.getContext('2d');

  for (const f of fronts) {
    for (const b of f[5]) {
      const im = art.get(b.l);
      b.at = im && b.a ? fitBox(b.a, im.width / im.height) : null;
      if (b.t && (b.w = b.a && !b.l ? b.a : wordBox(b.b, b.at))) words.push(b);
    }
  }

  let k = small ? 0.5 : 1, spots = null;
  const artEntries = [...art.entries()];
  const sizes = () => [
    ...artEntries.map(([, im]) => [im.width * k + 4, im.height * k + 4]),
    ...words.map(b => [Math.min(CW, (b.w[1] - b.w[0]) * 64 * k + 4), Math.min(160, (b.w[3] - b.w[2]) * 64) * k + 4]),
  ].map(s => s.map(v => Math.max(6, Math.ceil(v))));

  while (!(spots = shelves(sizes(), CW, CH)) && k > 0.15) k *= 0.9;
  if (!spots) return null;

  const S = sizes();
  const uv = i => [
    (spots[i][0] + 2) / CW,
    (spots[i][0] + S[i][0] - 2) / CW,
    1 - (spots[i][1] + S[i][1] - 2) / CH,
    1 - (spots[i][1] + 2) / CH,
  ];
  const place = new Map();
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  artEntries.forEach(([f, im], i) => {
    g.drawImage(im, spots[i][0] + 2, spots[i][1] + 2, S[i][0] - 4, S[i][1] - 4);
    place.set(f, uv(i));
  });
  words.forEach((b, j) => {
    const i = j + artEntries.length;
    const [x, y] = spots[i], [w, h] = S[i];
    const lines = String(b.t).split('\n'), q = (h - 4) / lines.length;
    g.fillStyle = b.fg ?? '#ffffff';
    lines.forEach((t, n) => {
      g.font = `700 ${Math.max(10, q * 0.74)}px "Be Vietnam Pro", Arial, sans-serif`;
      g.fillText(t, x + w / 2, y + 2 + q * (n + 0.52), Math.max(8, w - 6));
    });
    place.set(b, uv(i));
  });

  const P = [], N = [], T = [], C = [], solid = [], flat = [], tint = new THREE.Color();
  function quad(p, n, [u0, u1, v0, v1], c, lit, idx) {
    const i = P.length / 3;
    for (const q of p) { P.push(q[0], q[1], q[2]); N.push(n[0], n[1], n[2]); C.push(c.r, c.g, c.b, lit); }
    T.push(u0, v0, u1, v0, u1, v1, u0, v1);
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  const NONE = [0, 0, 0, 0], WHITE = new THREE.Color(1, 1, 1);
  const groundAt = (x, z) => Math.max(0, W.height(x, z) + W.up(x, z));

  for (const [X, Z, nx, nz, , boards] of fronts) {
    for (const b of boards) {
      const side = BLADE.has(b.k);
      const at = (s, y, d) => [X + nz * s + nx * d, y, Z - nx * s + nz * d];
      const [x0, x1, y0, y1] = b.b, mid = (x0 + x1) / 2, w = x1 - x0;
      const base = b.k === 'pole'
        ? (([px, , pz]) => groundAt(px, pz))(at(mid, 0, b.o))
        : groundAt(X + nz * mid - nx * 0.4, Z - nx * mid - nz * 0.4);

      const faces = side
        ? [1, -1].map(s => ({ n: [nz * s, 0, -nx * s], f: (x, y, d) => at(mid + s * (0.09 + d), base + y, b.o + (s > 0 ? x1 - x : x - x0)) }))
        : [{ n: [nx, 0, nz], f: (x, y, d) => at(x, base + y, b.o + d) }];
      const put = (F, [l, r, lo, hi], d, uvs, c, lit, idx) => quad([F.f(l, lo, d), F.f(r, lo, d), F.f(r, hi, d), F.f(l, hi, d)], F.n, uvs, c, lit, idx);
      const lit = b.lit === false ? 0.25 : 0.9;

      if (b.bg) {
        tint.set(b.bg);
        for (const F of faces) put(F, b.b, 0, NONE, tint, lit * 0.8, solid);
        const c = tint.clone().multiplyScalar(0.7), t = side ? 0.18 : Math.max(0.1, Math.min(0.5, b.o)), F = faces[0];
        const box = (p, n) => quad(p, n, NONE, c, 0, solid);
        box([F.f(x0, y1, 0), F.f(x1, y1, 0), F.f(x1, y1, -t), F.f(x0, y1, -t)], [0, 1, 0]);
        box([F.f(x0, y0, -t), F.f(x1, y0, -t), F.f(x1, y0, 0), F.f(x0, y0, 0)], [0, -1, 0]);
        const along = side ? [-nx, 0, -nz] : [nz, 0, -nx];
        box([F.f(x1, y0, 0), F.f(x1, y0, -t), F.f(x1, y1, -t), F.f(x1, y1, 0)], along);
        box([F.f(x0, y0, -t), F.f(x0, y0, 0), F.f(x0, y1, 0), F.f(x0, y1, -t)], [-along[0], 0, -along[2]]);
      }
      if (b.k === 'pole') {
        const c = new THREE.Color('#8f9698');
        const p = (s, d) => at(mid + s * 0.09, base, b.o + w / 2 + d * 0.09);
        const up = q => [q[0], base + y0, q[2]];
        for (const [s, d, e, h, n] of [[-1, 1, 1, 1, [nx, 0, nz]], [1, 1, 1, -1, [nz, 0, -nx]], [1, -1, -1, -1, [-nx, 0, -nz]], [-1, -1, -1, 1, [-nz, 0, nx]]]) {
          quad([p(s, d), p(e, h), up(p(e, h)), up(p(s, d))], n, NONE, c, 0, solid);
        }
      }
      for (const F of faces) {
        if (b.at && place.has(b.l)) put(F, b.at, 0.035, place.get(b.l), WHITE, lit, flat);
        if (b.w && place.has(b)) put(F, b.w, 0.03, place.get(b), WHITE, lit * 0.8, flat);
      }
    }
  }

  if (!solid.length && !flat.length) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  geo.setAttribute('aTint', new THREE.Float32BufferAttribute(C, 4));
  geo.setIndex([...solid, ...flat]);
  geo.addGroup(0, solid.length, 0);
  geo.addGroup(solid.length, flat.length, 1);
  geo.computeBoundingSphere();

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = small ? 4 : 8;

  const material = hasArt => {
    const m = new THREE.MeshStandardMaterial({
      roughness: 0.5,
      map: hasArt ? map : null,
      transparent: hasArt,
      depthWrite: !hasArt,
      polygonOffset: hasArt,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -6,
    });
    m.onBeforeCompile = s => {
      s.uniforms.uNight = AIR.night;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aTint; varying vec4 vTint;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTint = aTint;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vTint; uniform float uNight;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTint.rgb;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vTint.a * uNight;');
    };
    m.customProgramCacheKey = () => `vt-brand-${+hasArt}`;
    return m;
  };

  const mesh = new THREE.Mesh(geo, [material(false), material(true)]);
  mesh.name = 'vt3d-brands';
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  W.root.add(mesh);
  return mesh;
}
