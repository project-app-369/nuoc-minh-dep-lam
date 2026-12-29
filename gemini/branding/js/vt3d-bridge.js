// Adapter that mounts 52 curated MIT/ODbL Vũng Tàu 3D landmark builders (v3/site/js/vt3d/)
// inside Nước mình đẹp lắm's World, aligned via exact translation offset DX=+897.4, DZ=+830.1,
// with packed canvas atlases, collision registration, LOD, and night emissive glow (AIR.night).
import * as THREE from 'three';
import { AIR } from './air.js';

import imperialPlan from './vt3d/imperial/plan.js';
import imperialBuild from './vt3d/imperial/build.js';
import pullmanPlan from './vt3d/pullman/plan.js';
import pullmanBuild from './vt3d/pullman/build.js';
import vungtauplazaPlan from './vt3d/vungtauplaza/plan.js';
import vungtauplazaBuild from './vt3d/vungtauplaza/build.js';
import melodyPlan from './vt3d/melody/plan.js';
import melodyBuild from './vt3d/melody/build.js';
import mermaidPlan from './vt3d/mermaid/plan.js';
import mermaidBuild from './vt3d/mermaid/build.js';
import ananasPlan from './vt3d/ananas/plan.js';
import ananasBuild from './vt3d/ananas/build.js';
import chuavanphuocPlan from './vt3d/chuavanphuoc/plan.js';
import chuavanphuocBuild from './vt3d/chuavanphuoc/build.js';
import mieubacatloPlan from './vt3d/mieubacatlo/plan.js';
import mieubacatloBuild from './vt3d/mieubacatlo/build.js';
import coopmartPlan from './vt3d/coopmart/plan.js';
import coopmartBuild from './vt3d/coopmart/build.js';
import benxePlan from './vt3d/benxe/plan.js';
import benxeBuild from './vt3d/benxe/build.js';
import benhvienPlan from './vt3d/benhvien/plan.js';
import benhvienBuild from './vt3d/benhvien/build.js';
import cangvspPlan from './vt3d/cangvsp/plan.js';
import cangvspBuild from './vt3d/cangvsp/build.js';
import bacugocPlan from './vt3d/bacugoc/plan.js';
import bacugocBuild from './vt3d/bacugoc/build.js';
import gocpetroPlan from './vt3d/gocpetro/plan.js';
import gocpetroBuild from './vt3d/gocpetro/build.js';
import aocaPlan from './vt3d/ao-ca/plan.js';
import aocaBuild from './vt3d/ao-ca/build.js';

// Wave 2: skyline towers, coastal resorts, public sites & Ba Cu shophouse rows
import thesongPlan from './vt3d/thesong/plan.js';
import thesongBuild from './vt3d/thesong/build.js';
import lehongphongbienPlan from './vt3d/lehongphongbien/plan.js';
import lehongphongbienBuild from './vt3d/lehongphongbien/build.js';
import lapenPlan from './vt3d/lapen/plan.js';
import lapenBuild from './vt3d/lapen/build.js';
import phoenixPlan from './vt3d/phoenix/plan.js';
import phoenixBuild from './vt3d/phoenix/build.js';
import gatewayPlan from './vt3d/gateway/plan.js';
import gatewayBuild from './vt3d/gateway/build.js';
import osclandPlan from './vt3d/oscland/plan.js';
import osclandBuild from './vt3d/oscland/build.js';
import doubletreePlan from './vt3d/doubletree/plan.js';
import doubletreeBuild from './vt3d/doubletree/build.js';
import binhgiaresidencePlan from './vt3d/binhgiaresidence/plan.js';
import binhgiaresidenceBuild from './vt3d/binhgiaresidence/build.js';
import fusionsuitesPlan from './vt3d/fusionsuites/plan.js';
import fusionsuitesBuild from './vt3d/fusionsuites/build.js';
import nkkn199Plan from './vt3d/nkkn199/plan.js';
import nkkn199Build from './vt3d/nkkn199/build.js';
import thuytienPlan from './vt3d/thuytien/plan.js';
import thuytienBuild from './vt3d/thuytien/build.js';
import dicconsPlan from './vt3d/diccons/plan.js';
import dicconsBuild from './vt3d/diccons/build.js';
import vungtaucenterPlan from './vt3d/vungtaucenter/plan.js';
import vungtaucenterBuild from './vt3d/vungtaucenter/build.js';
import thuyvanPearlPlan from './vt3d/thuyvan-pearl/plan.js';
import thuyvanPearlBuild from './vt3d/thuyvan-pearl/build.js';
import pct145Plan from './vt3d/pct145/plan.js';
import pct145Build from './vt3d/pct145/build.js';
import oysterbayPlan from './vt3d/oysterbay/plan.js';
import oysterbayBuild from './vt3d/oysterbay/build.js';
import petrotowerPlan from './vt3d/petrotower/plan.js';
import petrotowerBuild from './vt3d/petrotower/build.js';
import giaochauPlan from './vt3d/giaochau/plan.js';
import giaochauBuild from './vt3d/giaochau/build.js';
import thuyvanVongquayPlan from './vt3d/thuyvan-vongquay/plan.js';
import thuyvanVongquayBuild from './vt3d/thuyvan-vongquay/build.js';
import thuyvanSammyPlan from './vt3d/thuyvan-sammy/plan.js';
import thuyvanSammyBuild from './vt3d/thuyvan-sammy/build.js';
import thuyvanBacPlan from './vt3d/thuyvan-bac/plan.js';
import thuyvanBacBuild from './vt3d/thuyvan-bac/build.js';
import thuyvanGiuaPlan from './vt3d/thuyvan-giua/plan.js';
import thuyvanGiuaBuild from './vt3d/thuyvan-giua/build.js';
import thuyvanNamPlan from './vt3d/thuyvan-nam/plan.js';
import thuyvanNamBuild from './vt3d/thuyvan-nam/build.js';
import thuyvanSonthinhPlan from './vt3d/thuyvan-sonthinh/plan.js';
import thuyvanSonthinhBuild from './vt3d/thuyvan-sonthinh/build.js';
import hoatieuPlan from './vt3d/hoatieu/plan.js';
import hoatieuBuild from './vt3d/hoatieu/build.js';
import pthotelPlan from './vt3d/pthotel/plan.js';
import pthotelBuild from './vt3d/pthotel/build.js';
import pctbienPlan from './vt3d/pctbien/plan.js';
import pctbienBuild from './vt3d/pctbien/build.js';
import merastisPlan from './vt3d/merastis/plan.js';
import merastisBuild from './vt3d/merastis/build.js';
import vtsthapPlan from './vt3d/vtsthap/plan.js';
import vtsthapBuild from './vt3d/vtsthap/build.js';
import acbhhtPlan from './vt3d/acbhht/plan.js';
import acbhhtBuild from './vt3d/acbhht/build.js';
import petrohousePlan from './vt3d/petrohouse/plan.js';
import petrohouseBuild from './vt3d/petrohouse/build.js';
import oceanbankPlan from './vt3d/oceanbank/plan.js';
import oceanbankBuild from './vt3d/oceanbank/build.js';
import linhquangPlan from './vt3d/linhquang/plan.js';
import linhquangBuild from './vt3d/linhquang/build.js';
import caodangdaukhiPlan from './vt3d/caodangdaukhi/plan.js';
import caodangdaukhiBuild from './vt3d/caodangdaukhi/build.js';
import bacuTrai1Plan from './vt3d/bacu-trai1/plan.js';
import bacuTrai1Build from './vt3d/bacu-trai1/build.js';
import bacuPhai1Plan from './vt3d/bacu-phai1/plan.js';
import bacuPhai1Build from './vt3d/bacu-phai1/build.js';
import bacunamPlan from './vt3d/bacunam/plan.js';
import bacunamBuild from './vt3d/bacunam/build.js';

export const VT3D_DX = 897.4;
export const VT3D_DZ = 830.1;
export const vtToWorld = (x, z) => [x + VT3D_DX, z + VT3D_DZ];

const SITES = [
  // Wave 1 (15 sites)
  { id: 'imperial', plan: imperialPlan, build: imperialBuild, dist: 2400, hi: true },
  { id: 'pullman', plan: pullmanPlan, build: pullmanBuild, dist: 2400, hi: true },
  { id: 'vungtauplaza', plan: vungtauplazaPlan, build: vungtauplazaBuild, dist: 2400, hi: true },
  { id: 'melody', plan: melodyPlan, build: melodyBuild, dist: 2400, hi: true },
  { id: 'mermaid', plan: mermaidPlan, build: mermaidBuild, dist: 2400, hi: true },
  { id: 'ananas', plan: ananasPlan, build: ananasBuild, dist: 1400 },
  { id: 'chuavanphuoc', plan: chuavanphuocPlan, build: chuavanphuocBuild, dist: 1400 },
  { id: 'mieubacatlo', plan: mieubacatloPlan, build: mieubacatloBuild, dist: 1400 },
  { id: 'coopmart', plan: coopmartPlan, build: coopmartBuild, dist: 1600 },
  { id: 'benxe', plan: benxePlan, build: benxeBuild, dist: 1600 },
  { id: 'benhvien', plan: benhvienPlan, build: benhvienBuild, dist: 1800 },
  { id: 'cangvsp', plan: cangvspPlan, build: cangvspBuild, dist: 2600 },
  { id: 'bacugoc', plan: bacugocPlan, build: bacugocBuild, dist: 1400 },
  { id: 'gocpetro', plan: gocpetroPlan, build: gocpetroBuild, dist: 1400 },
  { id: 'ao-ca', plan: aocaPlan, build: aocaBuild, dist: 1800 },
  // Wave 2 (37 sites)
  { id: 'thesong', plan: thesongPlan, build: thesongBuild, dist: 3200, hi: true },
  { id: 'lehongphongbien', plan: lehongphongbienPlan, build: lehongphongbienBuild, dist: 2800, hi: true },
  { id: 'lapen', plan: lapenPlan, build: lapenBuild, dist: 2800, hi: true },
  { id: 'phoenix', plan: phoenixPlan, build: phoenixBuild, dist: 3200, hi: true },
  { id: 'gateway', plan: gatewayPlan, build: gatewayBuild, dist: 3200, hi: true },
  { id: 'oscland', plan: osclandPlan, build: osclandBuild, dist: 2600, hi: true },
  { id: 'doubletree', plan: doubletreePlan, build: doubletreeBuild, dist: 2600 },
  { id: 'binhgiaresidence', plan: binhgiaresidencePlan, build: binhgiaresidenceBuild, dist: 2400 },
  { id: 'fusionsuites', plan: fusionsuitesPlan, build: fusionsuitesBuild, dist: 2400, hi: true },
  { id: 'nkkn199', plan: nkkn199Plan, build: nkkn199Build, dist: 2400 },
  { id: 'thuytien', plan: thuytienPlan, build: thuytienBuild, dist: 2600 },
  { id: 'diccons', plan: dicconsPlan, build: dicconsBuild, dist: 2200 },
  { id: 'vungtaucenter', plan: vungtaucenterPlan, build: vungtaucenterBuild, dist: 2400 },
  { id: 'thuyvan-pearl', plan: thuyvanPearlPlan, build: thuyvanPearlBuild, dist: 2600 },
  { id: 'pct145', plan: pct145Plan, build: pct145Build, dist: 2200 },
  { id: 'oysterbay', plan: oysterbayPlan, build: oysterbayBuild, dist: 2400 },
  { id: 'petrotower', plan: petrotowerPlan, build: petrotowerBuild, dist: 2000 },
  { id: 'giaochau', plan: giaochauPlan, build: giaochauBuild, dist: 1800 },
  { id: 'thuyvan-vongquay', plan: thuyvanVongquayPlan, build: thuyvanVongquayBuild, dist: 2400, hi: true, keepRoad: true },
  { id: 'thuyvan-sammy', plan: thuyvanSammyPlan, build: thuyvanSammyBuild, dist: 2200, keepRoad: true },
  { id: 'thuyvan-bac', plan: thuyvanBacPlan, build: thuyvanBacBuild, dist: 2200, keepRoad: true },
  { id: 'thuyvan-giua', plan: thuyvanGiuaPlan, build: thuyvanGiuaBuild, dist: 2200, keepRoad: true },
  { id: 'thuyvan-nam', plan: thuyvanNamPlan, build: thuyvanNamBuild, dist: 2200, keepRoad: true },
  { id: 'thuyvan-sonthinh', plan: thuyvanSonthinhPlan, build: thuyvanSonthinhBuild, dist: 2000 },
  { id: 'hoatieu', plan: hoatieuPlan, build: hoatieuBuild, dist: 1800 },
  { id: 'pthotel', plan: pthotelPlan, build: pthotelBuild, dist: 1800 },
  { id: 'pctbien', plan: pctbienPlan, build: pctbienBuild, dist: 1800 },
  { id: 'merastis', plan: merastisPlan, build: merastisBuild, dist: 1800 },
  { id: 'vtsthap', plan: vtsthapPlan, build: vtsthapBuild, dist: 1600 },
  { id: 'acbhht', plan: acbhhtPlan, build: acbhhtBuild, dist: 1600 },
  { id: 'petrohouse', plan: petrohousePlan, build: petrohouseBuild, dist: 1600 },
  { id: 'oceanbank', plan: oceanbankPlan, build: oceanbankBuild, dist: 1500 },
  { id: 'linhquang', plan: linhquangPlan, build: linhquangBuild, dist: 1800 },
  { id: 'caodangdaukhi', plan: caodangdaukhiPlan, build: caodangdaukhiBuild, dist: 1800 },
  { id: 'bacu-trai1', plan: bacuTrai1Plan, build: bacuTrai1Build, dist: 1200, keepRoad: true },
  { id: 'bacu-phai1', plan: bacuPhai1Plan, build: bacuPhai1Build, dist: 1200, keepRoad: true },
  { id: 'bacunam', plan: bacunamPlan, build: bacunamBuild, dist: 1200, keepRoad: true },
];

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

function buildSiteMesh(W, id, site, build, dist, small, hi, keepRoad) {
  const [vx, vz] = site.at;
  const X = vx + VT3D_DX;
  const Z = vz + VT3D_DZ;
  const Y = Math.max(W.height(X, Z), 0);
  // Keep GPU texture memory nimble on mobile when mounting 52 landmarks.
  const size = small ? (hi ? 1024 : 512) : (hi ? 2048 : 1024);
  const k = size / 2048;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, Math.max(2, 8 * k));

  let px = 0, py = 8, row = 0, seed = 1;
  for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);

  const posts = [];
  const boxes = [];
  const kit = {
    THREE,
    site,
    small: small || !hi,
    roads: [],
    logos: new Map(), // trademarks excluded — logoBoard falls back cleanly to plain text
    traffic: false,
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
    sign(text, { w = 512, h = 96, bg = '#b3202a', fg = '#ffffff', font = 'bold', fit = 0.92 } = {}) {
      return kit.paint(w, h, c => {
        c.fillStyle = bg;
        c.fillRect(-4, -4, w + 8, h + 8);
        c.strokeStyle = 'rgba(255,255,255,0.22)';
        c.lineWidth = Math.max(2, h * 0.035);
        c.strokeRect(c.lineWidth, c.lineWidth, w - c.lineWidth * 2, h - c.lineWidth * 2);
        c.fillStyle = fg;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.shadowColor = 'rgba(0,0,0,0.28)';
        c.shadowBlur = Math.max(1, h * 0.04);
        c.shadowOffsetY = Math.max(1, h * 0.02);
        const l = [text].flat();
        l.forEach((t, i) => {
          const H = h / l.length;
          let s = H * 0.74;
          c.font = `${font} ${s}px "Be Vietnam Pro", Arial, sans-serif`;
          s = Math.max(10, s * Math.min(1, w * fit / Math.max(1, c.measureText(t).width)));
          c.font = `${font} ${s}px "Be Vietnam Pro", Arial, sans-serif`;
          c.fillText(t, w / 2, H * (i + 0.53));
        });
        c.shadowColor = 'transparent';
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
  tex.anisotropy = small ? 2 : (hi ? 6 : 4);
  tex.flipY = true;
  const atlasBytes = size * size * 4;
  tex.onUpdate = () => {
    if (cv.width > 0) {
      tex.onUpdate = null;
      cv.width = cv.height = 0;
      window.__vt3dFreedCount = (window.__vt3dFreedCount || 0) + 1;
      window.__vt3dFreedBytes = (window.__vt3dFreedBytes || 0) + atlasBytes;
    }
  };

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
  const clearR = Math.min(Math.max(site.r ?? 45, 24), keepRoad ? 38 : 96);
  if (id !== 'ao-ca' && id !== 'cangvsp' && !keepRoad) {
    W.keep?.push({ x: X, z: Z, r: clearR * 0.65 });
    W.sites.push({ x: X, z: Z, clear: clearR * 0.65 });
  }
  const up = site.up ?? 20;
  if (site.name) W.label(site.name, X, Y + up + 4, Z, Math.min(dist, hi ? 620 : 420));
}

export function buildVt3dLandmarks(W) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const isIPad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const small = coarse && !isIPad && Math.min(screen.width || innerWidth, screen.height || innerHeight) < 600;
  for (const s of SITES) {
    try {
      buildSiteMesh(W, s.id, s.plan, s.build, s.dist, small, !!s.hi, !!s.keepRoad);
    } catch (e) {
      console.warn('[vt3d] failed to build landmark:', s.id, e);
    }
  }
}
