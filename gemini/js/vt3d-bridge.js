// Streaming adapter mounting 350 curated MIT/ODbL Vũng Tàu 3D sites & house rows (js/vt3d/)
// inside Nước mình đẹp lắm's World, aligned via exact translation offset DX=+897.4, DZ=+830.1,
// with packed canvas atlases, once-only collision registration, distance-based streaming/dispose,
// and night emissive glow (AIR.night).
import * as THREE from 'three';
import { AIR } from './air.js';
import { setBack } from './luisau.js';

export const VT3D_DX = 897.4;
export const VT3D_DZ = 830.1;
export const vtToWorld = (x, z) => [x + VT3D_DX, z + VT3D_DZ];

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

async function buildSiteMesh(W, state, site, build, small) {
  const { id, hi, kr: keepRoad } = state;
  const [vx, vz] = site.at;
  const X = vx + VT3D_DX;
  const Z = vz + VT3D_DZ;
  const Y = Math.max(W.height(X, Z), 0);

  // Keep GPU texture memory nimble on mobile when streaming hundreds of sites.
  const size = small
    ? (hi ? 1024 : (state.r < 32 ? 256 : 512))
    : (hi ? 2048 : (state.r < 32 ? 512 : 1024));
  const k = size / 2048;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, Math.max(2, 8 * k));
  g.fillRect(0, size - Math.max(2, 8 * k), size, Math.max(2, 8 * k)); // plain faces read v=0, the bottom row: without this they came out black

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
      if (py + h > 2038) return [0.5, 1, 0.5, 1];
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
    sign(text, { w = 512, h = 96, bg = '#b3202a', fg = '#ffffff', font = 'bold', fit = 0.88 } = {}) {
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

  const root = await build(kit); // some places build in steps
  if (!root) return null;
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
      const at = setBack(id, { x: X + v.x, z: Z + v.z }); b.P.push(at.x, Y + v.y, at.z); // fronts kept behind the pavement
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

  // Most sheets are painted only part of the way down: the empty rest is cut off, on the canvas and on the graphics card alike.
  let sheet = cv;
  const used = Math.min(size, Math.ceil((Math.min(2048, py + row + 8) * k) / 16) * 16);
  if (used < size * .9) {
    sheet = document.createElement('canvas');
    sheet.width = size;
    sheet.height = used;
    sheet.getContext('2d').drawImage(cv, 0, 0);
    cv.width = cv.height = 0;
    const f = size / used;
    for (const b of Object.values(bags)) for (let i = 1; i < b.U.length; i += 2) b.U[i] = Math.max(0, 1 - (1 - b.U[i]) * f);
  }
  state.mb = size * sheet.height * 4 * 2.33 / 1048576;
  const tex = new THREE.CanvasTexture(sheet);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = small ? 2 : (hi ? 6 : 4);
  tex.flipY = true;

  const meshes = [];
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
    meshes.push(mesh);
  }

  if (!state.collided) {
    state.collided = true;
    const back = (x, z) => setBack(id, { x, z });
    for (const [wx, wz, wr] of posts) { const p = back(wx, wz); W.addPost(p.x, p.z, wr); }
    for (const ring of boxes) {
      for (let i = 0; i < ring.length; i += 2) {
        const j = (i + 2) % ring.length;
        const p = back(ring[i], ring[i + 1]), q = back(ring[j], ring[j + 1]); W.addWall(p.x, p.z, q.x, q.z, Y + 12);
      }
    }
    const clearR = Math.min(Math.max(site.r ?? 45, 24), keepRoad ? 38 : 96);
    if (id !== 'ao-ca' && id !== 'cangvsp' && !keepRoad) {
      W.sites.push({ x: X, z: Z, clear: clearR * 0.65 });
    }
  }

  if (!state.labeled && site.name && (hi || (site.up ?? 0) >= 18)) {
    state.labeled = true;
    W.label(site.name, X, Y + (site.up ?? 20) + 4, Z, Math.min(state.dist, hi ? 620 : 420));
  }

  return { meshes, tex };
}

function disposeSite(state) {
  if (!state.built) return;
  for (const m of state.built.meshes) {
    m.removeFromParent();
    m.geometry.dispose();
    m.material.dispose();
  }
  state.built.tex.dispose();
  state.built = null;
  state.seen?.delete(state.id);
  state.off?.();
}

export async function initVt3dLandmarks(W) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const isIPad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const small = coarse && !isIPad && Math.min(screen.width || innerWidth, screen.height || innerHeight) < 600;

  const list = W.vt3dManifest || [], seen = W.vtBuilt = new Set(); // what stands there now
  const states = list.map(s => ({
    ...s,
    seen,
    loading: false,
    built: null,
    collided: false,
    labeled: false,
    modPlan: null,
    modBuild: null,
  }));

  const maxActive = small ? 64 : 128;
  // Pictures are what fills the memory: each is held twice, as canvas and on the graphics card (with smaller copies). A budget in megabytes keeps the nearest.
  const cost = s => { if (s.mb) return s.mb; const q = small ? (s.hi ? 1024 : s.r < 32 ? 256 : 512) : (s.hi ? 2048 : s.r < 32 ? 512 : 1024); return q * q * 4 * 2.33 / 1048576 * .5; }; // half: what a sheet needs on average before it is known
  const maxMB = small ? 120 : coarse ? 280 : 520;
  const hiR = small ? 1050 : 1850;
  const stdR = small ? 680 : 1120;
  let lastX = 1e9, lastZ = 1e9;
  let inflight = 0;

  const loadAndBuild = async (s) => {
    if (s.loading || s.built) return;
    s.loading = true;
    inflight++;
    try {
      if (!s.modPlan || !s.modBuild) {
        const [p, b] = await Promise.all([
          import(`./vt3d/${s.id}/plan.js`),
          import(`./vt3d/${s.id}/build.js`),
        ]);
        s.modPlan = p.default;
        s.modBuild = b.default;
      }
      if (!s.built && s.want) {
        s.built = await buildSiteMesh(W, s, s.modPlan, s.modBuild, small);
        if (s.built) { seen.add(s.id); W.skyline?.(s.id, true); s.off = () => W.skyline?.(s.id, false); }
      }
    } catch (e) {
      console.warn('[vt3d] failed to stream:', s.id, e);
      s.failed = true;
    } finally {
      s.loading = false;
      inflight--;
    }
  };

  let rest = false; // everything that fits is there already
  const tick = (px, pz, maxPerTick = 3) => {
    if (rest && Math.hypot(px - lastX, pz - lastZ) < 12 && inflight === 0 && maxPerTick <= 3) return;
    lastX = px;
    lastZ = pz;

    // Nearest first, as many as the budget holds. What stands already counts as 120 m nearer, so two places at the edge never take turns.
    const list = [];
    for (const s of states) {
      if (s.failed) continue;
      const d = Math.hypot(s.x - px, s.z - pz);
      const R = s.hi ? hiR : Math.min(stdR, s.dist);
      s.want = d <= R;
      if (s.want || s.built && d <= R + 260) list.push({ s, d: d - (s.built || s.loading ? 120 : 0) });
      else if (s.built) disposeSite(s);
    }
    list.sort((a, b) => a.d - b.d);
    let mb = 0, n = 0, todo = 0;
    for (const { s } of list) {
      const c = cost(s), fits = n < maxActive && mb + c <= maxMB;
      if (fits) { n++; mb += c; }
      else { s.want = false; if (s.built) disposeSite(s); continue; }
      if (s.built || s.loading || !s.want) continue;
      todo++;
      if (inflight < 5 && maxPerTick-- > 0) loadAndBuild(s);
    }
    rest = !todo;
    W.vtMB = Math.round(mb);
  };

  W.vt3dTick = tick;

  // Preload immediate spawn neighborhood (~650m around Bãi Trước / start point)
  const pre = states
    .map(s => ({ s, d: Math.hypot(s.x - 8, s.z - 60) }))
    .filter(x => x.d < (small ? 480 : 680) || (x.s.hi && x.d < 1200))
    .sort((a, b) => a.d - b.d)
    .slice(0, small ? 24 : 38);
  for (const { s } of pre) s.want = true;
  await Promise.all(pre.map(({ s }) => loadAndBuild(s)));
}

export const buildVt3dLandmarks = initVt3dLandmarks;
