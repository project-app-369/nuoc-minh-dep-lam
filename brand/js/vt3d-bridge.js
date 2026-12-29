// Adapter that mounts selected MIT/ODbL Vũng Tàu 3D landmark builders (v3/site/js/vt3d/)
// inside Nước mình đẹp lắm's World (`brand` channel), with real brand logos loaded from ./logo/*.webp,
// city-wide street-front chain signboards (vt3d-brands.js), exact polygon footprint clearing, and night glow.
import * as THREE from 'three';
import { AIR } from './air.js';
import { loadLogoMap, buildVt3dBrands } from './vt3d-brands.js';

import imperialPlan from './vt3d/imperial/plan.js';
import * as imperialMod from './vt3d/imperial/build.js';
import ananasPlan from './vt3d/ananas/plan.js';
import * as ananasMod from './vt3d/ananas/build.js';
import chuavanphuocPlan from './vt3d/chuavanphuoc/plan.js';
import * as chuavanphuocMod from './vt3d/chuavanphuoc/build.js';
import mermaidPlan from './vt3d/mermaid/plan.js';
import * as mermaidMod from './vt3d/mermaid/build.js';
import aocaPlan from './vt3d/ao-ca/plan.js';
import * as aocaMod from './vt3d/ao-ca/build.js';
import mieubacatloPlan from './vt3d/mieubacatlo/plan.js';
import * as mieubacatloMod from './vt3d/mieubacatlo/build.js';
import pullmanPlan from './vt3d/pullman/plan.js';
import * as pullmanMod from './vt3d/pullman/build.js';
import vungtauplazaPlan from './vt3d/vungtauplaza/plan.js';
import * as vungtauplazaMod from './vt3d/vungtauplaza/build.js';
import melodyPlan from './vt3d/melody/plan.js';
import * as melodyMod from './vt3d/melody/build.js';
import coopmartPlan from './vt3d/coopmart/plan.js';
import * as coopmartMod from './vt3d/coopmart/build.js';
import benxePlan from './vt3d/benxe/plan.js';
import * as benxeMod from './vt3d/benxe/build.js';
import benhvienPlan from './vt3d/benhvien/plan.js';
import * as benhvienMod from './vt3d/benhvien/build.js';
import cangvspPlan from './vt3d/cangvsp/plan.js';
import * as cangvspMod from './vt3d/cangvsp/build.js';
import bacugocPlan from './vt3d/bacugoc/plan.js';
import * as bacugocMod from './vt3d/bacugoc/build.js';
import gocpetroPlan from './vt3d/gocpetro/plan.js';
import * as gocpetroMod from './vt3d/gocpetro/build.js';

// Commercial, bank, retail & fuel landmarks featuring real brand logos
import nganamPlan from './vt3d/nganam/plan.js';
import * as nganamMod from './vt3d/nganam/build.js';
import vcbleloiPlan from './vt3d/vcbleloi/plan.js';
import * as vcbleloiMod from './vt3d/vcbleloi/build.js';
import vungtaucenterPlan from './vt3d/vungtaucenter/plan.js';
import * as vungtaucenterMod from './vt3d/vungtaucenter/build.js';
import oceanbankPlan from './vt3d/oceanbank/plan.js';
import * as oceanbankMod from './vt3d/oceanbank/build.js';
import bidvthdPlan from './vt3d/bidvthd/plan.js';
import * as bidvthdMod from './vt3d/bidvthd/build.js';
import petrohousePlan from './vt3d/petrohouse/plan.js';
import * as petrohouseMod from './vt3d/petrohouse/build.js';
import kimminhPlan from './vt3d/kimminh/plan.js';
import * as kimminhMod from './vt3d/kimminh/build.js';
import hoteltcdPlan from './vt3d/hoteltcd/plan.js';
import * as hoteltcdMod from './vt3d/hoteltcd/build.js';
import nhathieunhiPlan from './vt3d/nhathieunhi/plan.js';
import * as nhathieunhiMod from './vt3d/nhathieunhi/build.js';
import lughhtPlan from './vt3d/lughht/plan.js';
import * as lughhtMod from './vt3d/lughht/build.js';
import bacuphai1Plan from './vt3d/bacu-phai1/plan.js';
import * as bacuphai1Mod from './vt3d/bacu-phai1/build.js';
import bacutrai1Plan from './vt3d/bacu-trai1/plan.js';
import * as bacutrai1Mod from './vt3d/bacu-trai1/build.js';
import tinhkhucvangPlan from './vt3d/tinhkhucvang/plan.js';
import * as tinhkhucvangMod from './vt3d/tinhkhucvang/build.js';
import namabankPlan from './vt3d/namabank/plan.js';
import * as namabankMod from './vt3d/namabank/build.js';
import agribanktcdPlan from './vt3d/agribanktcd/plan.js';
import * as agribanktcdMod from './vt3d/agribanktcd/build.js';
import cholonnanPlan from './vt3d/cholonnan/plan.js';
import * as cholonnanMod from './vt3d/cholonnan/build.js';
import pvoilPlan from './vt3d/pvoil/plan.js';
import * as pvoilMod from './vt3d/pvoil/build.js';
import aquatelPlan from './vt3d/aquatel/plan.js';
import * as aquatelMod from './vt3d/aquatel/build.js';
import icoolPlan from './vt3d/icool/plan.js';
import * as icoolMod from './vt3d/icool/build.js';
import kyohotelPlan from './vt3d/kyohotel/plan.js';
import * as kyohotelMod from './vt3d/kyohotel/build.js';
import scbPlan from './vt3d/scb/plan.js';
import * as scbMod from './vt3d/scb/build.js';

export const VT3D_DX = 897.4;
export const VT3D_DZ = 830.1;
export const vtToWorld = (x, z) => [x + VT3D_DX, z + VT3D_DZ];

const SITES = [
  { id: 'imperial', plan: imperialPlan, mod: imperialMod, dist: 2400 },
  { id: 'pullman', plan: pullmanPlan, mod: pullmanMod, dist: 2400 },
  { id: 'vungtauplaza', plan: vungtauplazaPlan, mod: vungtauplazaMod, dist: 2400 },
  { id: 'melody', plan: melodyPlan, mod: melodyMod, dist: 2400 },
  { id: 'mermaid', plan: mermaidPlan, mod: mermaidMod, dist: 2400 },
  { id: 'ananas', plan: ananasPlan, mod: ananasMod, dist: 1400 },
  { id: 'chuavanphuoc', plan: chuavanphuocPlan, mod: chuavanphuocMod, dist: 1400 },
  { id: 'mieubacatlo', plan: mieubacatloPlan, mod: mieubacatloMod, dist: 1400 },
  { id: 'coopmart', plan: coopmartPlan, mod: coopmartMod, dist: 1600 },
  { id: 'benxe', plan: benxePlan, mod: benxeMod, dist: 1600 },
  { id: 'benhvien', plan: benhvienPlan, mod: benhvienMod, dist: 1800 },
  { id: 'cangvsp', plan: cangvspPlan, mod: cangvspMod, dist: 2600 },
  { id: 'bacugoc', plan: bacugocPlan, mod: bacugocMod, dist: 1400 },
  { id: 'gocpetro', plan: gocpetroPlan, mod: gocpetroMod, dist: 1400 },
  { id: 'ao-ca', plan: aocaPlan, mod: aocaMod, dist: 1800 },

  { id: 'nganam', plan: nganamPlan, mod: nganamMod, dist: 1600 },
  { id: 'vcbleloi', plan: vcbleloiPlan, mod: vcbleloiMod, dist: 1800 },
  { id: 'vungtaucenter', plan: vungtaucenterPlan, mod: vungtaucenterMod, dist: 1800 },
  { id: 'oceanbank', plan: oceanbankPlan, mod: oceanbankMod, dist: 1400 },
  { id: 'bidvthd', plan: bidvthdPlan, mod: bidvthdMod, dist: 1300 },
  { id: 'petrohouse', plan: petrohousePlan, mod: petrohouseMod, dist: 1300 },
  { id: 'kimminh', plan: kimminhPlan, mod: kimminhMod, dist: 1200 },
  { id: 'hoteltcd', plan: hoteltcdPlan, mod: hoteltcdMod, dist: 1200 },
  { id: 'nhathieunhi', plan: nhathieunhiPlan, mod: nhathieunhiMod, dist: 1300 },
  { id: 'lughht', plan: lughhtPlan, mod: lughhtMod, dist: 1200 },
  { id: 'bacu-phai1', plan: bacuphai1Plan, mod: bacuphai1Mod, dist: 1300 },
  { id: 'bacu-trai1', plan: bacutrai1Plan, mod: bacutrai1Mod, dist: 1300 },
  { id: 'tinhkhucvang', plan: tinhkhucvangPlan, mod: tinhkhucvangMod, dist: 1200 },
  { id: 'namabank', plan: namabankPlan, mod: namabankMod, dist: 1300 },
  { id: 'agribanktcd', plan: agribanktcdPlan, mod: agribanktcdMod, dist: 1300 },
  { id: 'cholonnan', plan: cholonnanPlan, mod: cholonnanMod, dist: 1300 },
  { id: 'pvoil', plan: pvoilPlan, mod: pvoilMod, dist: 1300 },
  { id: 'aquatel', plan: aquatelPlan, mod: aquatelMod, dist: 1300 },
  { id: 'icool', plan: icoolPlan, mod: icoolMod, dist: 1300 },
  { id: 'kyohotel', plan: kyohotelPlan, mod: kyohotelMod, dist: 1300 },
  { id: 'scb', plan: scbPlan, mod: scbMod, dist: 1300 },
];

// Spatial hash of exact plan.clear polygons (translated to RPG world coordinates) so procedural houses
// inside vt3d landmarks are cleanly omitted without affecting houses across the street.
const CLEAR_BUCKET = 32;
const CLEAR_MAP = new Map();
const CLEAR_CIRCLES = [];

function polyInside(P, x, z) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  }
  return c;
}

function distToPoly(P, x, z) {
  let best = 1e9;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z));
  }
  return best;
}

for (const s of SITES) {
  if (s.id === 'ao-ca' || s.id === 'cangvsp') continue;
  const rings = Array.isArray(s.plan?.clear) ? s.plan.clear : [];
  for (const raw of rings) {
    if (!Array.isArray(raw) || raw.length < 6) continue;
    const P = [];
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, cx = 0, cz = 0;
    for (let i = 0; i < raw.length - 1; i += 2) {
      const wx = raw[i] + VT3D_DX, wz = raw[i + 1] + VT3D_DZ;
      P.push([wx, wz]);
      x0 = Math.min(x0, wx); x1 = Math.max(x1, wx);
      z0 = Math.min(z0, wz); z1 = Math.max(z1, wz);
      cx += wx; cz += wz;
    }
    cx /= P.length; cz /= P.length;
    let rad = 0;
    for (const [px, pz] of P) rad = Math.max(rad, Math.hypot(px - cx, pz - cz));
    CLEAR_CIRCLES.push({ x: cx, z: cz, clear: Math.min(rad + 1.2, 56) });
    for (let gx = Math.floor((x0 - 2.5) / CLEAR_BUCKET); gx <= Math.floor((x1 + 2.5) / CLEAR_BUCKET); gx++) {
      for (let gz = Math.floor((z0 - 2.5) / CLEAR_BUCKET); gz <= Math.floor((z1 + 2.5) / CLEAR_BUCKET); gz++) {
        const k = gx * 100003 + gz;
        let bucket = CLEAR_MAP.get(k);
        if (!bucket) CLEAR_MAP.set(k, bucket = []);
        bucket.push(P);
      }
    }
  }
}

export function vtCleared(x, z) {
  const k = Math.floor(x / CLEAR_BUCKET) * 100003 + Math.floor(z / CLEAR_BUCKET);
  const bucket = CLEAR_MAP.get(k);
  if (!bucket) return false;
  for (const P of bucket) {
    if (polyInside(P, x, z) || distToPoly(P, x, z) < 2.2) return true;
  }
  return false;
}

export function vtClearedPoly(b) {
  let cx = 0, cz = 0, n = 0;
  for (let i = 4; i < b.length - 1; i += 2) {
    const x = b[i] / 10, z = b[i + 1] / 10;
    if (vtCleared(x, z)) return true;
    const j = i + 2 < b.length - 1 ? i + 2 : 4;
    if (vtCleared((x + b[j] / 10) * 0.5, (z + b[j + 1] / 10) * 0.5)) return true;
    cx += x; cz += z; n++;
  }
  return n > 0 && vtCleared(cx / n, cz / n);
}

export function vtClearedBox(x, z, w, d, a) {
  if (vtCleared(x, z)) return true;
  const fx = Math.sin(a) * d * 0.45, fz = Math.cos(a) * d * 0.45;
  const rx = Math.cos(a) * w * 0.45, rz = -Math.sin(a) * w * 0.45;
  return vtCleared(x + fx, z + fz) || vtCleared(x - fx, z - fz)
    || vtCleared(x + fx + rx, z + fz + rz) || vtCleared(x + fx - rx, z + fz - rz)
    || vtCleared(x - fx + rx, z - fz + rz) || vtCleared(x - fx - rx, z - fz - rz);
}

const KINDS = ['matt', 'gloss', 'cut'];
const WHITE = [0.5, 0, 0.5, 0];

function withNightGlow(mat) {
  mat.onBeforeCompile = s => {
    s.uniforms.uVtNight = AIR.night;
    s.vertexShader = 'attribute float aGlow;varying float vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=aGlow;');
    s.fragmentShader = 'uniform float uVtNight;varying float vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow*uVtNight*1.15;');
  };
  return mat;
}

function buildSiteMesh(W, id, site, build, dist, small, logos) {
  const [vx, vz] = site.at;
  const X = vx + VT3D_DX;
  const Z = vz + VT3D_DZ;
  const Y = Math.max(W.height(X, Z), 0);
  const size = small ? 1024 : 2048;
  const k = size / 2048;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, 8 * k);

  let px = 0, py = 8, row = 0, seed = 1;
  for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);

  const posts = [];
  const boxes = [];
  const kit = {
    THREE,
    site,
    small,
    roads: [],
    logos,
    traffic: !small,
    lamp() {},
    land: (lx, lz) => W.height(X + lx, Z + lz) - Y,
    random: () => {
      seed = seed + 0x6d2b79f5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    },
    mesh(geometry, color = '#ffffff', o = {}) {
      const n = new THREE.Mesh(geometry);
      n.userData = { color, kind: 'matt', ...o };
      return n;
    },
    paint(w, h, draw) {
      if (px + w + 8 > 2048) { px = 0; py += row + 8; row = 0; }
      if (py + h > 2048) return [0.5, 1, 0.5, 1];
      const x = px + 4, y = py;
      px += w + 8;
      row = Math.max(row, h);
      g.save();
      g.scale(k, k);
      g.beginPath();
      g.rect(x - 2, y - 2, w + 4, h + 4);
      g.clip();
      g.translate(x, y);
      draw(g, w, h);
      g.restore();
      return [x / 2048, 1 - (y + h) / 2048, (x + w) / 2048, 1 - y / 2048];
    },
    sign(text, { w = 512, h = 96, bg = '#b3202a', fg = '#ffffff', font = 'bold', fit = 0.86 } = {}) {
      return kit.paint(w, h, c => {
        c.fillStyle = bg;
        c.fillRect(-4, -4, w + 8, h + 8);
        c.fillStyle = fg;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const l = [text].flat();
        l.forEach((t, i) => {
          const H = h / l.length;
          let s = H * 0.74;
          c.font = `${font} ${s}px "Be Vietnam Pro", Arial, sans-serif`;
          s *= Math.min(1, w * fit / Math.max(1, c.measureText(t).width));
          c.font = `${font} ${s}px "Be Vietnam Pro", Arial, sans-serif`;
          c.fillText(t, w / 2, H * (i + 0.54));
        });
      });
    },
    post(lx, lz, r = 0.3) { posts.push([X + lx, Z + lz, r]); },
    wall(ring) { boxes.push(ring.map((val, i) => val + (i & 1 ? Z : X))); },
  };

  const root = build(kit);
  if (!root) return;
  root.updateMatrixWorld(true);

  const bags = {
    matt: { P: [], N: [], U: [], C: [], G: [], I: [] },
    gloss: { P: [], N: [], U: [], C: [], G: [], I: [] },
    cut: { P: [], N: [], U: [], C: [], G: [], I: [] },
  };
  const v = new THREE.Vector3();
  const n3 = new THREE.Matrix3();
  const col = new THREE.Color();
  const cc = new THREE.Color();
  const whiteUv = [WHITE[0], 1 - WHITE[3], WHITE[2], 1 - WHITE[1]];

  const bake = o => {
    const { geometry: G, userData: u } = o;
    if (!G?.attributes?.position) return;
    const p = G.attributes.position;
    const nn = G.attributes.normal ?? (G.computeVertexNormals(), G.attributes.normal);
    const uv = G.attributes.uv;
    const vc = G.attributes.color;
    const kind = KINDS.includes(u.kind) ? u.kind : 'matt';
    const b = bags[kind];
    const from = b.P.length / 3;
    const mat = o.matrixWorld;
    const flip = mat.determinant() < 0;
    n3.getNormalMatrix(mat);
    const cell = u.cell ?? whiteUv;
    const u0 = cell[0], v0 = cell[1], u1 = cell[2], v1 = cell[3];
    const glowVal = Math.max(0, Math.min(1, Number(u.glow ?? 0)));
    col.set(u.color ?? '#ffffff');

    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mat);
      b.P.push(X + v.x, Y + v.y, Z + v.z);
      v.fromBufferAttribute(nn, i).applyMatrix3(n3).normalize();
      b.N.push(v.x, v.y, v.z);
      const a = uv ? uv.getX(i) : 0;
      const e = uv ? uv.getY(i) : 0;
      b.U.push(u0 + (u1 - u0) * a, v0 + (v1 - v0) * e);
      cc.copy(col);
      if (vc) { cc.r *= vc.getX(i); cc.g *= vc.getY(i); cc.b *= vc.getZ(i); }
      b.C.push(cc.r, cc.g, cc.b);
      b.G.push(glowVal);
    }
    const idx = G.index;
    if (idx) {
      for (let i = 0; i < idx.count; i += 3) {
        const a = from + idx.getX(i), d = from + idx.getX(i + 1), e = from + idx.getX(i + 2);
        flip ? b.I.push(a, e, d) : b.I.push(a, d, e);
      }
    } else {
      for (let i = 0; i < p.count; i += 3) {
        const a = from + i, d = from + i + 1, e = from + i + 2;
        flip ? b.I.push(a, e, d) : b.I.push(a, d, e);
      }
    }
  };

  root.traverse(o => { if (o.isMesh) bake(o); });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = small ? 2 : 6;
  tex.flipY = true;

  for (const kind of KINDS) {
    const b = bags[kind];
    if (!b.I.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.U, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3));
    geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(b.G, 1));
    geo.setIndex(b.I);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    const baseMat = kind === 'gloss'
      ? new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.28, metalness: 0.25 })
      : kind === 'cut'
        ? new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide })
        : new THREE.MeshLambertMaterial({ map: tex, vertexColors: true });
    const mesh = new THREE.Mesh(geo, kind === 'cut' ? baseMat : withNightGlow(baseMat));
    mesh.castShadow = kind !== 'cut';
    mesh.receiveShadow = true;
    W.root.add(mesh);
    W.lod?.own(mesh, dist);
  }

  for (const [wx, wz, wr] of posts) W.addPost(wx, wz, wr);
  for (const ring of boxes) {
    for (let i = 0; i < ring.length; i += 2) {
      const j = (i + 2) % ring.length;
      W.addWall(ring[i], ring[i + 1], ring[j], ring[j + 1], Y + 12);
    }
  }
  const up = site.up ?? 20;
  if (site.name) W.label(site.name, X, Y + up + 4, Z, Math.min(dist, 520));
}

export function buildVt3dLandmarks(W) {
  const small = matchMedia('(pointer: coarse)').matches;
  for (const c of CLEAR_CIRCLES) {
    W.sites.push(c);
  }
  const emptyLogos = new Map();
  const withLogos = [];

  for (const s of SITES) {
    const logos = s.mod.logos;
    if (Array.isArray(logos) && logos.length) {
      withLogos.push(s);
    } else {
      try {
        buildSiteMesh(W, s.id, s.plan, s.mod.default, s.dist, small, emptyLogos);
      } catch (e) {
        console.warn('[vt3d] failed to build landmark:', s.id, e);
      }
    }
  }

  if (withLogos.length) {
    const needed = withLogos.flatMap(s => s.mod.logos || []);
    loadLogoMap(needed).then(logoMap => {
      for (const s of withLogos) {
        try {
          buildSiteMesh(W, s.id, s.plan, s.mod.default, s.dist, small, logoMap);
        } catch (e) {
          console.warn('[vt3d] failed to build logo landmark:', s.id, e);
        }
      }
    });
  }

  buildVt3dBrands(W, vtCleared).catch(e => console.warn('[vt3d-brands] error:', e));
}
