// Reusable Overture Maps + AWS Terrarium DEM 3D/2D world engine for any locality plugin.
// Implements the full World API expected by shared core modules (Kit, Shop, Dealership,
// Home, Weather, Civic, Health, Smooth, Drone, VietnameseEverydayLife, VietnameseStreetLife).
// CRITICAL: Never checks height(x, z) < 0.5 for water — highland DEMs have valid valleys below 0.
// Always use inWater(x, z) for water/lake detection!
import * as THREE from 'three';
import { vt3dPlants } from '../vt3d-plants.js';
import { pineGeometry, pineTrunk, cherryTrunk, cherryCrown } from '../cay.js';
import { createWindFoliageMaterial, multiTierCanopyGeometry, layeredShrubGeometry } from './vn-trees.js';
import { createLakeWaterMaterial } from './vn-graphics.js';
import { medianBloomGeometry, flowerMaterial } from '../hoa.js';
import { makeBike, makeCar } from '../vehicles.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function distSegSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  const qx = ax + t * dx, qz = az + t * dz;
  return (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
}

function pointInPoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], zi = pts[i + 1], xj = pts[j], zj = pts[j + 1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi) inside = !inside;
  }
  return inside;
}

// The shared detail pictures are mid grey (made for Vung Tau's shader). Used as a plain colour map they would darken every wall to a fifth, so `bright` lifts them to near white first.
export function loadSharedTex(path, rx = 1, ry = 1, bright = 0) {
  const t = new THREE.TextureLoader().load(path, t => {
    if (!bright) return;
    const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), q = d.data;
    const M = [0, 0, 0]; for (let i = 0; i < q.length; i += 4) for (let k = 0; k < 3; k++) M[k] += q[i + k] * 4 / q.length;
    for (let i = 0; i < q.length; i += 4) for (let k = 0; k < 3; k++) q[i + k] = Math.min(255, Math.max(0, bright + (q[i + k] - M[k]) * 0.85));
    g.putImageData(d, 0, 0); t.image = c; t.needsUpdate = true;
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

export function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(3800, 28, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color('#5b8bb8') },
      mid: { value: new THREE.Color('#c7dce8') },
      bot: { value: new THREE.Color('#dce8ec') },
    },
    vertexShader: `
      varying vec3 vP;
      void main() {
        vP = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.9999, p.w);
      }`,
    fragmentShader: `
      uniform vec3 top, mid, bot;
      varying vec3 vP;
      void main() {
        float h = normalize(vP).y;
        vec3 c = h >= 0.0 ? mix(mid, top, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(mid, bot, clamp(-h * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.userData.noOcclude = true;
  return {
    mesh,
    setColors(top, mid, bot) {
      skyMat.uniforms.top.value.set(top);
      skyMat.uniforms.mid.value.set(mid);
      skyMat.uniforms.bot.value.set(bot || mid);
    },
  };
}

export class LocalityWorld {
  constructor(data, opts = {}) {
    this.data = data;
    this.meta = data.meta;
    this.h = new Float32Array(data.h);
    this.water = data.water || [];
    this.roads = data.roads || [];
    this.bld = data.bld || [];
    this.green = data.green || [];
    this.profile = opts.profile || {};
    this.clearZones = opts.clearZones || [];
    this.mainWaterName = opts.mainWaterName || '';
    this.root = new THREE.Group();
    this.root.name = `locality-${this.profile.id || 'world'}`;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.wet = 0;
    this.lit = 0;
    this.chunks = new Map();
    this.portals = [];
    this.sites = [];
    this.labels = [];
    this.anim = [];
    this.posts = [];
    this.extraWalls = [];

    // Build spatial grids (40m cells)
    this.CELL = 40;
    this.bldGrid = new Map();
    this.roadGrid = new Map();
    this.mainRoadKinds = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian']);

    this._prepare?.(opts);
    const { x0, x1, z0, z1 } = this.meta;
    this.x0 = x0; this.z0 = z0; this.x1 = x1; this.z1 = z1;
    this.bounds = { x0, x1, z0, z1 };
    this.lakePolys = this.water.filter(w => w.p?.length >= 6 && (!this.mainWaterName || w.n === this.mainWaterName));
    this.allWaterPolys = this.water.filter(w => w.p?.length >= 6);
    this._applyTerrainPads(opts.terrainPads || this.profile.terrainPads || []);

    this.roadAt = new Map();
    this.cross = new Map();
    const deg = new Map();
    for (let ri = 0; ri < this.roads.length; ri++) {
      const r = this.roads[ri];
      r.id = ri;
      r.w = r.w || 5.5;
      r.n = r.n || '';
      r.o = r.o ? 1 : 0;
      if (!r.pts && r.p?.length >= 4) {
        r.pts = [];
        for (let i = 0; i < r.p.length; i += 2) r.pts.push([r.p[i], r.p[i + 1]]);
      }
      r.fine = r.pts || [];
      r.vert = r.fine.map(() => 1);
      if (!this.mainRoadKinds.has(r.k) || !r.p || r.p.length < 4) continue;
      const half = Math.max(2.2, r.w * 0.5);
      for (let i = 0; i < r.p.length - 2; i += 2) {
        const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3];
        this._insertBox(this.roadGrid, {
          ax, az, bx, bz, half, name: r.n, k: r.k, w: r.w,
          x0: Math.min(ax, bx) - half - 2, x1: Math.max(ax, bx) + half + 2,
          z0: Math.min(az, bz) - half - 2, z1: Math.max(az, bz) + half + 2,
        });
        const si = i >> 1;
        const ci0 = Math.floor((Math.min(ax, bx) - x0) / 220), ci1 = Math.floor((Math.max(ax, bx) - x0) / 220);
        const cj0 = Math.floor((Math.min(az, bz) - z0) / 220), cj1 = Math.floor((Math.max(az, bz) - z0) / 220);
        for (let ci = ci0; ci <= ci1; ci++) for (let cj = cj0; cj <= cj1; cj++) {
          const rk = ci * 1000 + cj;
          let arr = this.roadAt.get(rk);
          if (!arr) { arr = []; this.roadAt.set(rk, arr); }
          arr.push([r, si]);
        }
        for (const [px, pz] of [[ax, az], [bx, bz]]) {
          const dk = `${Math.round(px)},${Math.round(pz)}`;
          deg.set(dk, (deg.get(dk) || 0) + 1);
          if (deg.get(dk) === 3) {
            const ck = `${Math.floor(px / 30)},${Math.floor(pz / 30)}`;
            let carr = this.cross.get(ck);
            if (!carr) { carr = []; this.cross.set(ck, carr); }
            carr.push([px, pz]);
          }
        }
      }
    }

    this.texAsphalt = loadSharedTex('./tex/streets/asphalt.webp', 1, 1);
    this.texGrass = loadSharedTex('./tex/streets/grass.webp', 24, 24, 226);
    this.texPlaster = loadSharedTex('./tex/buildings/plaster.webp', 2, 2, 232);
    this.texRoofTile = loadSharedTex('./tex/buildings/roof_tile.webp', 3, 2, 222);
    this.texRoadLine = this._makeRoadTex();
    this.texFacade = this._makeFacadeTex();
    this.waterMeshes = [];
    this.waterMat = createLakeWaterMaterial({
      shallowColor: new THREE.Color(opts.waterColor || '#2f7c96'),
    });

    this.skyDome = createSkyDome();
    this._buildTerrain();
    this._buildWater();
    this._buildRoads();
    this._buildBuildings();
    this._buildFlora(opts.floraZones || []);
    this._buildFlowerBeds(opts.flowerBeds || []);
    this._buildParkedVehicles(opts.parkedCount || 28);
  }

  _keyOf(gx, gz) { return `${gx},${gz}`; }
  ck(x, z) { return `${Math.floor(x / this.CELL)},${Math.floor(z / this.CELL)}`; }

  _insertBox(grid, box) {
    const gx0 = Math.floor(box.x0 / this.CELL), gx1 = Math.floor(box.x1 / this.CELL);
    const gz0 = Math.floor(box.z0 / this.CELL), gz1 = Math.floor(box.z1 / this.CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        const k = this._keyOf(gx, gz);
        let arr = grid.get(k);
        if (!arr) { arr = []; grid.set(k, arr); }
        arr.push(box);
      }
    }
  }

  // ---------- World API contract ----------
  raw(x, z) {
    const { x0, z0, step, nx, nz } = this.meta;
    const u = clamp((x - x0) / step, 0, nx - 1.001);
    const v = clamp((z - z0) / step, 0, nz - 1.001);
    const i = u | 0, j = v | 0;
    const fx = u - i, fz = v - j;
    const k = j * nx + i;
    const h00 = this.h[k], h10 = this.h[k + 1], h01 = this.h[k + nx], h11 = this.h[k + nx + 1];
    return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
  }
  height(x, z) { return this.raw(x, z); }
  land(x, z) { return this.raw(x, z); }
  floor(x, z) { return this.raw(x, z); }
  top(x, z) { return this.raw(x, z); }
  slope(x, z) {
    const dx = this.raw(x + 2, z) - this.raw(x - 2, z);
    const dz = this.raw(x, z + 2) - this.raw(x, z - 2);
    return Math.hypot(dx, dz) / 4;
  }
  up(x, z) {
    const dx = this.raw(x + 2, z) - this.raw(x - 2, z);
    const dz = this.raw(x, z + 2) - this.raw(x, z - 2);
    return new THREE.Vector3(-dx, 4, -dz).normalize();
  }
  code() { return 0; }
  within(x, z, pad = 40) {
    return x >= this.bounds.x0 + pad && x <= this.bounds.x1 - pad && z >= this.bounds.z0 + pad && z <= this.bounds.z1 - pad;
  }
  inWater(x, z) {
    for (const w of this.lakePolys) if (pointInPoly(x, z, w.p)) return true;
    return false;
  }
  isCleared(cx, cz) {
    for (const z of this.clearZones) if (Math.hypot(cx - z.x, cz - z.z) < z.r) return true;
    return false;
  }
  nearRoad(x, z, pad = 1.5) {
    const arr = this.roadGrid.get(this.ck(x, z));
    if (!arr) return false;
    for (const s of arr) {
      const lim = s.half + pad;
      if (distSegSq(x, z, s.ax, s.az, s.bx, s.bz) < lim * lim) return true;
    }
    return false;
  }
  lane(x, z, m = 0) {
    return this.nearRoad(x, z, m);
  }
  has(x, z) {
    return x >= this.bounds.x0 && x <= this.bounds.x1 && z >= this.bounds.z0 && z <= this.bounds.z1;
  }
  roadKey(x, z) {
    return Math.floor((x - this.x0) / 220) * 1000 + Math.floor((z - this.z0) / 220);
  }
  nearCross(x, z, r = 3) {
    const i = Math.floor(x / 30), j = Math.floor(z / 30);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      for (const c of this.cross.get(`${i + a},${j + b}`) || []) {
        if (Math.hypot(c[0] - x, c[1] - z) < r) return true;
      }
    }
    return false;
  }
  roadNameAt(x, z, maxDist = 20) {
    const arr = this.roadGrid.get(this.ck(x, z));
    if (!arr) return '';
    let best = '', bd = maxDist * maxDist;
    for (const s of arr) {
      if (!s.name) continue;
      const d2 = distSegSq(x, z, s.ax, s.az, s.bx, s.bz);
      if (d2 < bd) { bd = d2; best = s.name; }
    }
    return best;
  }
  nearestRoad(x, z) {
    const gx = Math.floor(x / this.CELL), gz = Math.floor(z / this.CELL);
    let best = null, bd = Infinity;
    for (let ox = -2; ox <= 2; ox++) for (let oz = -2; oz <= 2; oz++) {
      const arr = this.roadGrid.get(this._keyOf(gx + ox, gz + oz));
      if (!arr) continue;
      for (const s of arr) {
        const vx = s.bx - s.ax, vz = s.bz - s.az, l2 = vx * vx + vz * vz || 1;
        const t = clamp(((x - s.ax) * vx + (z - s.az) * vz) / l2, 0, 1);
        const qx = s.ax + t * vx, qz = s.az + t * vz;
        const d2 = (x - qx) * (x - qx) + (z - qz) * (z - qz);
        if (d2 < bd) {
          bd = d2;
          best = { x: qx, z: qz, a: Math.atan2(vx, vz), d: Math.sqrt(d2), name: s.name, r: { w: s.w, n: s.name, k: s.k } };
        }
      }
    }
    return best || { x, z, a: 0, d: 0, name: '', r: { w: 6, n: '', k: 'residential' } };
  }
  inBuilding(x, z, pad = 0.7) {
    const arr = this.bldGrid.get(this.ck(x, z));
    if (!arr) return false;
    for (const b of arr) {
      if (x >= b.x0 - pad && x <= b.x1 + pad && z >= b.z0 - pad && z <= b.z1 + pad) return true;
    }
    return false;
  }
  addWall(ax, az, bx, bz) { this.extraWalls.push([ax, az, bx, bz]); }
  addPost(x, z, r = 0.5) {
    const id = { x, z, r };
    this.posts.push(id);
    return id;
  }
  unpost(postOrId, z) {
    if (typeof postOrId === 'number' && typeof z === 'number') {
      const i = this.posts.findIndex(p => Math.abs(p.x - postOrId) < 0.05 && Math.abs(p.z - z) < 0.05);
      if (i >= 0) this.posts.splice(i, 1);
      return;
    }
    const i = this.posts.indexOf(postOrId);
    if (i >= 0) this.posts.splice(i, 1);
  }
  clear(p, rad = 0.6) {
    if (rad && typeof rad === 'object') {
      const dx = rad.x - p.x, dy = rad.y - p.y, dz = rad.z - p.z;
      const len = Math.hypot(dx, dy, dz);
      const n = Math.min(80, Math.max(4, Math.ceil(len / 1.5)));
      for (let i = 1; i < n; i++) {
        const t = i / n, x = p.x + dx * t, y = p.y + dy * t, z = p.z + dz * t;
        const arr = this.bldGrid.get(this._keyOf(Math.floor(x / this.CELL), Math.floor(z / this.CELL)));
        if (arr) {
          for (const b of arr) {
            if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && y <= b.top) return t;
          }
        }
      }
      return 1;
    }
    return !this.inWater(p.x, p.z) && !this.inBuilding(p.x, p.z, rad);
  }
  // pushes a circle out of walls and posts; returns the push direction, or null where it was free (as in world.js: the drivers ask this)
  resolve(p, rad = 0.65) {
    p.x = clamp(p.x, this.bounds.x0 + 30, this.bounds.x1 - 30);
    p.z = clamp(p.z, this.bounds.z0 + 30, this.bounds.z1 - 30);
    const X0 = p.x, Z0 = p.z, street = this.nearRoad(p.x, p.z, -0.3); // a house is kept as a box: where its corner reaches over the carriageway the street stays open
    const gx = Math.floor(p.x / this.CELL), gz = Math.floor(p.z / this.CELL);
    if (!street) for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const arr = this.bldGrid.get(this._keyOf(gx + ox, gz + oz));
        if (!arr) continue;
        for (const b of arr) {
          if (p.x < b.x0 - rad || p.x > b.x1 + rad || p.z < b.z0 - rad || p.z > b.z1 + rad) continue;
          const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1);
          const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
          if (d < rad) {
            if (d > 0.001) { p.x = cx + (dx / d) * rad; p.z = cz + (dz / d) * rad; }
            else {
              const dl = p.x - b.x0, dr = b.x1 - p.x, dt = p.z - b.z0, db = b.z1 - p.z;
              const m = Math.min(dl, dr, dt, db);
              if (m === dl) p.x = b.x0 - rad;
              else if (m === dr) p.x = b.x1 + rad;
              else if (m === dt) p.z = b.z0 - rad;
              else p.z = b.z1 + rad;
            }
          }
        }
      }
    }
    for (const w of this.walls || []) {
      const dx = w.bx - w.ax, dz = w.bz - w.az, len2 = dx * dx + dz * dz;
      if (len2 < 0.01) continue;
      const t = clamp(((p.x - w.ax) * dx + (p.z - w.az) * dz) / len2, 0, 1);
      const cx = w.ax + dx * t, cz = w.az + dz * t, ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
      if (d < rad && d > 0.001) { p.x += (ex / d) * (rad - d); p.z += (ez / d) * (rad - d); }
    }
    for (const po of this.posts) {
      const dx = p.x - po.x, dz = p.z - po.z, d = Math.hypot(dx, dz), lim = po.r + rad;
      if (d < lim) {
        if (d > 0.001) { p.x = po.x + dx / d * lim; p.z = po.z + dz / d * lim; }
        else { p.z = po.z + lim; }
      }
    }
    const hx = p.x - X0, hz = p.z - Z0, l = Math.hypot(hx, hz); return l > 1e-5 ? [hx / l, hz / l] : null;
  }
  addWall(ax, az, bx, bz, top = 1.0) {
    if (!this.walls) this.walls = [];
    this.walls.push({ ax, az, bx, bz, top });
  }
  lowBarrierAt(p, rad = 0.72, maxH = 1.35) {
    const fx = Math.sin(p.a || 0), fz = Math.cos(p.a || 0);
    const gH = this.raw(p.x, p.z);
    let best = null, bd = rad + 0.45;
    for (const w of this.walls || []) {
      const dx = w.bx - w.ax, dz = w.bz - w.az, len2 = dx * dx + dz * dz;
      if (len2 < 0.04) continue;
      const t = clamp(((p.x - w.ax) * dx + (p.z - w.az) * dz) / len2, 0, 1);
      const cx = w.ax + dx * t, cz = w.az + dz * t, ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
      if (d >= bd || d < 0.05) continue;
      const h = w.top - gH;
      if (h < 0.35 || h > maxH) continue;
      const nx = -ex / d, nz = -ez / d;
      if (fx * nx + fz * nz < 0.25) continue;
      const landX = cx + nx * 1.15, landZ = cz + nz * 1.15;
      if (!this.within(landX, landZ) || this.inWater(landX, landZ) || this.inBuilding(landX, landZ, 0.32)) continue;
      bd = d;
      best = { cx, cz, topY: w.top, h, landX, landZ, landY: this.height(landX, landZ) };
    }
    if (best) return best;
    const gx = Math.floor(p.x / this.CELL), gz = Math.floor(p.z / this.CELL);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const arr = this.bldGrid.get(this._keyOf(gx + ox, gz + oz));
        if (!arr) continue;
        for (const b of arr) {
          if (p.x < b.x0 - bd || p.x > b.x1 + bd || p.z < b.z0 - bd || p.z > b.z1 + bd) continue;
          const h = b.top - gH;
          if (h < 0.35 || h > maxH) continue;
          const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1);
          const ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
          if (d >= bd || d < 0.05) continue;
          const nx = -ex / d, nz = -ez / d;
          if (fx * nx + fz * nz < 0.25) continue;
          const thick = Math.abs(nx) > Math.abs(nz) ? (b.x1 - b.x0) : (b.z1 - b.z0);
          if (thick > 1.8) continue;
          const landX = cx + nx * (thick + 1.05), landZ = cz + nz * (thick + 1.05);
          if (!this.within(landX, landZ) || this.inWater(landX, landZ) || this.inBuilding(landX, landZ, 0.32)) continue;
          bd = d;
          best = { cx, cz, topY: b.top, h, landX, landZ, landY: this.height(landX, landZ) };
        }
      }
    }
    return best;
  }
  inPost(x, z, rad = 0.7) {
    for (const po of this.posts) {
      if (Math.hypot(x - po.x, z - po.z) < po.r + rad) return true;
    }
    return false;
  }
  findSafeSpot(tx, tz, rad = 0.75) {
    const cx = clamp(tx, this.bounds.x0 + 40, this.bounds.x1 - 40);
    const cz = clamp(tz, this.bounds.z0 + 40, this.bounds.z1 - 40);
    const clipped = Math.hypot(cx - tx, cz - tz) > 5;
    const isOk = (x, z) => !this.inWater(x, z) && !this.inBuilding(x, z, rad) && !this.inPost(x, z, rad);

    // 1) Nếu điểm đích (đã clamp) an toàn và không phải ngoài biên, kiểm tra đường gần đó hoặc đứng trực tiếp
    if (!clipped && isOk(cx, cz)) {
      return { x: cx, z: cz, clipped: false };
    }
    // 2) Quét theo vòng tròn để tìm mặt đường hoặc mặt đất an toàn gần điểm đích nhất
    const radii = [6, 12, 18, 26, 36, 48, 64, 84, 110];
    let best = null, bestScore = 1e9;
    for (const R of radii) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const qx = clamp(cx + Math.sin(a) * R, this.bounds.x0 + 40, this.bounds.x1 - 40);
        const qz = clamp(cz + Math.cos(a) * R, this.bounds.z0 + 40, this.bounds.z1 - 40);
        if (isOk(qx, qz)) {
          const d = Math.hypot(qx - cx, qz - cz);
          const onRoad = this.nearRoad(qx, qz, 1.5) ? 0 : 12;
          const sc = d + onRoad;
          if (sc < bestScore) { bestScore = sc; best = { x: qx, z: qz, clipped }; }
        }
      }
      if (best) break;
    }
    // 3) Fallback sang đoạn đường gần nhất trong world
    if (!best) {
      const rd = this.nearestRoad(cx, cz);
      if (rd) {
        const pt = { x: rd.x, z: rd.z };
        this.resolve(pt, rad);
        if (!this.inWater(pt.x, pt.z)) best = { x: pt.x, z: pt.z, clipped };
      }
    }
    if (!best) best = { x: cx, z: cz, clipped };
    this.resolve(best, rad);
    return best;
  }
  spot(x, z, r = 1.6, fn = () => {}) {
    this.sites.push({ x, z, r, fn });
  }
  label(id, text, x, y, z) {
    this.labels.push({ id, text, x, y, z });
  }
  unlabel(id) {
    this.labels = this.labels.filter(l => l.id !== id);
  }
  sky(top, mid, bot) { this.skyDome.setColors(top, mid, bot); }
  stream() { /* optional chunk streamer updated in locality plugin */ return true; }
  update(t) {
    if (this.waterMat?.uniforms?.t) this.waterMat.uniforms.t.value = t;
    for (const fn of this.anim) fn(t);
  }

  _makeRoadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#5c6369';
    g.fillRect(0, 0, 128, 128);
    // Subtle asphalt aggregate grain
    for (let i = 0; i < 420; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)';
      g.fillRect((i * 73) % 128, (i * 37) % 128, 2, 2);
    }
    // Pale stone kerbs on left & right edges
    g.fillStyle = '#b9b4a8';
    g.fillRect(0, 0, 9, 128);
    g.fillRect(119, 0, 9, 128);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(9, 0, 2, 128);
    g.fillRect(117, 0, 2, 128);
    // Center dashed yellow/cream divider
    g.fillStyle = 'rgba(244,218,128,.75)';
    g.fillRect(62, 12, 4, 42);
    g.fillRect(62, 76, 4, 42);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }

  _makeFacadeTex() {
    // Procedural Canvas2D facade bay inspired by vt3d/streetfront.js (0 extra draw calls)
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f2ede2';
    g.fillRect(0, 0, 256, 256);
    // Subtle plaster variation & horizontal floor trim bands
    for (let y = 0; y < 256; y += 64) {
      g.fillStyle = 'rgba(0,0,0,.05)';
      g.fillRect(0, y, 256, 4);
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.fillRect(0, y + 4, 256, 3);
    }
    // 4x2 grid of framed windows with shutters & diagonal glass reflection
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = 12 + col * 64, wy = 18 + row * 128, ww = 38, wh = 68;
        // Shutter/frame
        g.fillStyle = '#dfd5c3';
        g.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        // Dark timber/greenish shutters on sides
        g.fillStyle = (row + col) % 2 ? '#4d6b5a' : '#6c5240';
        g.fillRect(wx - 6, wy, 7, wh);
        g.fillRect(wx + ww - 1, wy, 7, wh);
        // Window glass
        g.fillStyle = '#3f5a6b';
        g.fillRect(wx, wy, ww, wh);
        g.fillStyle = 'rgba(255,244,210,.22)';
        g.beginPath();
        g.moveTo(wx, wy + wh); g.lineTo(wx + ww * 0.55, wy);
        g.lineTo(wx + ww * 0.85, wy); g.lineTo(wx + ww * 0.3, wy + wh);
        g.fill();
        // Cross mullions
        g.fillStyle = '#ece4d4';
        g.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
        g.fillRect(wx, wy + wh * 0.45, ww, 3);
        // Balcony rail on upper row
        if (row === 0) {
          g.fillStyle = '#40484e';
          g.fillRect(wx - 5, wy + wh - 12, ww + 10, 3);
          for (let bx = wx - 4; bx <= wx + ww + 4; bx += 6) g.fillRect(bx, wy + wh - 12, 2, 14);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }

  _applyTerrainPads(pads) {
    if (!pads?.length) return;
    const { x0, z0, step, nx, nz } = this.meta;
    for (const pad of pads) {
      const targetH = Number.isFinite(pad.elev) ? pad.elev : this.raw(pad.x, pad.z);
      const rFlat = pad.rFlat ?? 22, rBlend = Math.max(rFlat + 12, pad.rBlend ?? rFlat * 2);
      const i0 = Math.max(0, Math.floor((pad.x - rBlend - x0) / step));
      const i1 = Math.min(nx - 1, Math.ceil((pad.x + rBlend - x0) / step));
      const j0 = Math.max(0, Math.floor((pad.z - rBlend - z0) / step));
      const j1 = Math.min(nz - 1, Math.ceil((pad.z + rBlend - z0) / step));
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const wx = x0 + i * step, wz = z0 + j * step;
          if (this.inWater(wx, wz)) continue;
          const d = Math.hypot(wx - pad.x, wz - pad.z);
          if (d >= rBlend) continue;
          const t = d <= rFlat ? 0 : (d - rFlat) / (rBlend - rFlat);
          const s = t * t * (3 - 2 * t);
          const k = j * nx + i;
          this.h[k] = targetH + (this.h[k] - targetH) * s;
        }
      }
    }
  }

  // ---------- 3D Geometry Builders ----------
  _buildTerrain() {
    const { x0, x1, z0, z1, nx, nz } = this.meta;
    const terrGeo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx - 1, nz - 1);
    terrGeo.rotateX(-Math.PI / 2);
    const pos = terrGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(this.profile.terrainColors?.[0] || '#6f9660');
    const cMid = new THREE.Color(this.profile.terrainColors?.[1] || '#5a8453');
    const cHigh = new THREE.Color(this.profile.terrainColors?.[2] || '#426846');
    const cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + (x0 + x1) / 2;
      const wz = pos.getZ(i) + (z0 + z1) / 2;
      let hy = this.raw(wx, wz);
      if (this.inWater(wx, wz)) hy = Math.min(hy, -0.8);
      pos.setXYZ(i, wx, hy, wz);
      const t = clamp((hy + 2) / 55, 0, 1);
      cTmp.copy(cLow).lerp(cMid, Math.min(1, t * 2)).lerp(cHigh, Math.max(0, t * 2 - 1));
      cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
    }
    terrGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    terrGeo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      terrGeo,
      new THREE.MeshStandardMaterial({ map: this.texGrass, vertexColors: true, roughness: 0.94, metalness: 0 })
    );
    mesh.receiveShadow = true;
    mesh.userData.noOcclude = true;
    this.root.add(mesh);
  }

  _buildWater() {
    for (const w of this.water) {
      if (!w.p || w.p.length < 6) continue;
      const shape = new THREE.Shape();
      for (let i = 0; i < w.p.length; i += 2) {
        if (i === 0) shape.moveTo(w.p[i], -w.p[i + 1]);
        else shape.lineTo(w.p[i], -w.p[i + 1]);
      }
      shape.closePath();
      const g = new THREE.ShapeGeometry(shape);
      g.rotateX(-Math.PI / 2);
      const wy = w.y !== undefined ? w.y : w.n === this.mainWaterName ? 0.3 : Math.max(0.2, this.raw(w.p[0], w.p[1]) + 0.15);
      const mesh = new THREE.Mesh(g, this.waterMat);
      mesh.position.y = wy;
      mesh.receiveShadow = true;
      mesh.userData.noOcclude = true;
      this.waterMeshes.push(mesh);
      this.root.add(mesh);
    }
  }

  _buildRoads() {
    const rPos = [], rUv = [], rIdx = [];
    const swPos = [], swIdx = [];
    for (const r of this.roads) {
      if (!this.mainRoadKinds.has(r.k) || !r.p || r.p.length < 4) continue;
      const half = Math.max(2.2, (r.w || 5.5) * 0.5);
      const swHalf = half + (r.w >= 6 ? 1.45 : 0.95);
      let dist = 0;
      for (let i = 0; i < r.p.length - 2; i += 2) {
        const ax0 = r.p[i], az0 = r.p[i + 1], bx0 = r.p[i + 2], bz0 = r.p[i + 3];
        const dx0 = bx0 - ax0, dz0 = bz0 - az0, len0 = Math.hypot(dx0, dz0) || 1;
        const nxv = -dz0 / len0, nzv = dx0 / len0;
        const segs = Math.max(1, Math.ceil(len0 / 8));
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs, t1 = (s + 1) / segs;
          const ax = ax0 + dx0 * t0, az = az0 + dz0 * t0;
          const bx = ax0 + dx0 * t1, bz = az0 + dz0 * t1;
          const slen = len0 / segs;
          const gyA = this.raw(ax, az), gyB = this.raw(bx, bz);
          // the edges follow the ground beside them, never lower than the middle: on a slope the grass would cover half the street
          const y = (x, z, gy, q) => Math.max(gy, this.raw(x + nxv * q, z + nzv * q)), a1 = y(ax, az, gyA, half) + 0.08, a2 = y(ax, az, gyA, -half) + 0.08, b1 = y(bx, bz, gyB, half) + 0.08, b2 = y(bx, bz, gyB, -half) + 0.08;
          const k = rPos.length / 3;
          rPos.push(
            ax + nxv * half, a1, az + nzv * half,
            ax - nxv * half, a2, az - nzv * half,
            bx + nxv * half, b1, bz + nzv * half,
            bx - nxv * half, b2, bz - nzv * half
          );
          rUv.push(0, dist / 16, 1, dist / 16, 0, (dist + slen) / 16, 1, (dist + slen) / 16);
          rIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);

          for (const e of [1, -1]) { // the pavement of each side: from the kerb outwards, lifted where the ground rises beside the street, or the grass would cover it
            const sk = swPos.length / 3, edge = (x, z, gy, q) => swPos.push(x + nxv * q * e, y(x, z, gy, q * e) + 0.11, z + nzv * q * e);
            edge(ax, az, gyA, half - 0.15); edge(ax, az, gyA, swHalf); edge(bx, bz, gyB, half - 0.15); edge(bx, bz, gyB, swHalf);
            if (e > 0) swIdx.push(sk, sk + 1, sk + 2, sk + 1, sk + 3, sk + 2); else swIdx.push(sk, sk + 2, sk + 1, sk + 1, sk + 2, sk + 3);
          }
          dist += slen;
        }
      }
    }
    if (swIdx.length) {
      const swg = new THREE.BufferGeometry();
      swg.setAttribute('position', new THREE.Float32BufferAttribute(swPos, 3));
      swg.setIndex(swIdx);
      swg.computeVertexNormals();
      const swm = new THREE.Mesh(
        swg,
        new THREE.MeshStandardMaterial({
          color: '#cbc3b4',
          roughness: 0.92,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      swm.receiveShadow = true;
      swm.userData.noOcclude = true;
      this.root.add(swm);
    }
    if (rIdx.length) {
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rg.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
      rg.setIndex(rIdx);
      rg.computeVertexNormals();
      const rm = new THREE.Mesh(
        rg,
        new THREE.MeshStandardMaterial({
          map: this.texRoadLine,
          roughness: 0.84,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rm.receiveShadow = true;
      rm.userData.noOcclude = true;
      this.root.add(rm);
    }
  }

  _boxCleared(minX, maxX, minZ, maxZ) {
    for (const z of this.clearZones) {
      const nx = clamp(z.x, minX, maxX), nz = clamp(z.z, minZ, maxZ);
      if ((nx - z.x) * (nx - z.x) + (nz - z.z) * (nz - z.z) <= z.r * z.r) return true;
    }
    return false;
  }

  _buildBuildings() {
    const bPos = [], bUv = [], bCol = [], bIdx = [];
    const rfPos = [], rfUv = [], rfCol = [], rfIdx = [];
    const palette = (this.profile.wallPalette || ['#f4e4c4', '#ebd0b0', '#e6dac8', '#dcc4af', '#f6eee0', '#ded3d0']).map(c => new THREE.Color(c));
    const roofPal = (this.profile.roofPalette || ['#c05336', '#a4432f', '#8d533c', '#746760', '#c86643']).map(c => new THREE.Color(c));

    for (let bi = 0; bi < this.bld.length; bi++) {
      const b = this.bld[bi], pts = b.p;
      if (!pts || pts.length < 6) continue;
      let cx = 0, cz = 0, minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, minH = 1e9;
      const n = pts.length / 2;
      for (let i = 0; i < pts.length; i += 2) {
        const px = pts[i], pz = pts[i + 1];
        cx += px; cz += pz;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
        const eh = this.raw(px, pz); if (eh < minH) minH = eh;
      }
      cx /= n; cz /= n;
      if (this.isCleared(cx, cz) || this._boxCleared(minX, maxX, minZ, maxZ) || this.inWater(cx, cz)) continue;
      this._insertBox(this.bldGrid, { x0: minX, x1: maxX, z0: minZ, z1: maxZ });

      const base = minH - 1.8;
      const top = this.raw(cx, cz) + (b.h || 6);
      const wallH = Math.max(2.0, top - base);
      const span = Math.min(maxX - minX, maxZ - minZ);
      const peakY = top + clamp(span * 0.2, 0.9, 3.4);
      const wc = palette[bi % palette.length];
      const rc = roofPal[bi % roofPal.length];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = pts[i * 2], az = pts[i * 2 + 1];
        const bx = pts[j * 2], bz = pts[j * 2 + 1];
        const elen = Math.hypot(bx - ax, bz - az) || 1;
        const k = bPos.length / 3;
        bPos.push(ax, base, az, bx, base, bz, bx, top, bz, ax, top, az);
        bUv.push(0, 0, elen / 6, 0, elen / 6, wallH / 6, 0, wallH / 6);
        for (let q = 0; q < 4; q++) bCol.push(wc.r, wc.g, wc.b);
        bIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      const kc = rfPos.length / 3;
      rfPos.push(cx, peakY, cz); rfUv.push(0.5, 0.5); rfCol.push(rc.r, rc.g, rc.b);
      for (let i = 0; i < n; i++) {
        const rx = pts[i * 2], rz = pts[i * 2 + 1];
        rfPos.push(rx, top, rz);
        rfUv.push((rx - cx) / 5 + 0.5, (rz - cz) / 5 + 0.5);
        rfCol.push(rc.r, rc.g, rc.b);
      }
      for (let i = 0; i < n; i++) rfIdx.push(kc, kc + 1 + ((i + 1) % n), kc + 1 + i);
    }

    if (bIdx.length) {
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      bg.setAttribute('uv', new THREE.Float32BufferAttribute(bUv, 2));
      bg.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
      bg.setIndex(bIdx);
      bg.computeVertexNormals();
      const bm = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: this.texFacade, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
      bm.receiveShadow = true;
      bm.userData.noOcclude = true;
      this.bldMesh = bm;
      this.root.add(bm);
    }
    if (rfIdx.length) {
      const rfg = new THREE.BufferGeometry();
      rfg.setAttribute('position', new THREE.Float32BufferAttribute(rfPos, 3));
      rfg.setAttribute('uv', new THREE.Float32BufferAttribute(rfUv, 2));
      rfg.setAttribute('color', new THREE.Float32BufferAttribute(rfCol, 3));
      rfg.setIndex(rfIdx);
      rfg.computeVertexNormals();
      const rfm = new THREE.Mesh(rfg, new THREE.MeshStandardMaterial({ map: this.texRoofTile, vertexColors: true, roughness: 0.78, side: THREE.DoubleSide }));
      rfm.receiveShadow = true;
      rfm.userData.noOcclude = true;
      this.roofMesh = rfm;
      this.root.add(rfm);
    }
  }

  _buildFlora(extraZones = []) {
    // Shared pine/tree procedural instancing (fast on low-end WebGL & mobile) + optional vt3dPlants hook
    try { vt3dPlants(); } catch { /* fallback procedural only */ }
    const pineSpots = [];
    const cherrySpots = [];
    const seed = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    let idx = 1;
    // 1) Dense trees inside OSM green polygons (forests, parks, hills)
    for (const gr of this.green) {
      if (!gr.p || gr.p.length < 6) continue;
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
      for (let i = 0; i < gr.p.length; i += 2) {
        minX = Math.min(minX, gr.p[i]); maxX = Math.max(maxX, gr.p[i]);
        minZ = Math.min(minZ, gr.p[i + 1]); maxZ = Math.max(maxZ, gr.p[i + 1]);
      }
      const count = clamp(Math.round(((maxX - minX) * (maxZ - minZ)) / 1450), 6, 72);
      for (let c = 0; c < count; c++) {
        const px = minX + seed(idx++) * (maxX - minX);
        const pz = minZ + seed(idx++) * (maxZ - minZ);
        if (!pointInPoly(px, pz, gr.p) || this.inWater(px, pz) || this.nearRoad(px, pz, 2.5) || this.isCleared(px, pz)) continue;
        if (seed(idx++) < (this.profile.cherryRatio ?? 0.14)) cherrySpots.push([px, pz, 0.8 + seed(idx++) * 0.55]);
        else pineSpots.push([px, pz, 0.85 + seed(idx++) * 0.65]);
      }
    }
    // 2) Street-lining pine & cherry blossom trees along primary/secondary/tertiary roads (duancuulong + vt3d rule)
    const treeRoadKinds = new Set(['primary', 'secondary', 'tertiary']);
    let roadTreeCount = 0;
    for (let ri = 0; ri < this.roads.length && roadTreeCount < 520; ri++) {
      const r = this.roads[ri];
      if (!treeRoadKinds.has(r.k) || !r.p || r.p.length < 4) continue;
      const kerb = (r.w || 6) * 0.5 + 2.3;
      for (let i = 0; i < r.p.length - 2 && roadTreeCount < 520; i += 2) {
        const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3];
        const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
        if (len < 18) continue;
        const nxv = -dz / len, nzv = dx / len;
        const steps = Math.min(4, Math.floor(len / 34));
        for (let s = 0; s < steps && roadTreeCount < 520; s++) {
          const t = (s + 0.5) / steps;
          const side = (ri + s) % 2 ? 1 : -1;
          const px = ax + dx * t + nxv * side * kerb;
          const pz = az + dz * t + nzv * side * kerb;
          if (this.inWater(px, pz) || this.inBuilding(px, pz, 1.4) || this.nearRoad(px, pz, 1.2) || this.isCleared(px, pz)) continue;
          if (seed(idx++) < (this.profile.cherryRatio ?? 0.22) + 0.08) cherrySpots.push([px, pz, 0.85 + seed(idx++) * 0.35]);
          else pineSpots.push([px, pz, 0.85 + seed(idx++) * 0.45]);
          roadTreeCount++;
        }
      }
    }
    // 3) Curated flora zones (Đồi Cù, Dinh III, Vườn hoa, Hồ Tuyền Lâm, Bờ Hồ Xuân Hương)
    for (const z of extraZones) {
      for (let i = 0; i < (z.n || 12); i++) {
        const a = seed(idx++) * Math.PI * 2;
        const r = Math.sqrt(seed(idx++)) * (z.r || 80);
        const px = z.x + Math.cos(a) * r, pz = z.z + Math.sin(a) * r;
        if (this.inWater(px, pz) || this.nearRoad(px, pz, 2.5) || this.isCleared(px, pz)) continue;
        if (z.kind === 'cherry') cherrySpots.push([px, pz, 0.85 + seed(idx++) * 0.45]);
        else pineSpots.push([px, pz, 0.9 + seed(idx++) * 0.6]);
      }
    }

    const canopySpots = [];
    const shrubSpots = [];
    for (let i = 0; i < pineSpots.length; i++) {
      const s = pineSpots[i];
      if (i % 7 === 0) canopySpots.push([s[0], s[1], s[2] * 0.9]);
      if (i % 4 === 0) shrubSpots.push([s[0] + (seed(idx++) - 0.5) * 4.5, s[1] + (seed(idx++) - 0.5) * 4.5, 0.75 + seed(idx++) * 0.55]);
    }
    const cleanShrubs = shrubSpots.filter(([sx, sz]) => !this.inWater(sx, sz) && !this.nearRoad(sx, sz, 1.4) && !this.inBuilding(sx, sz, 0.9) && !this.isCleared(sx, sz));

    const dummy = new THREE.Object3D();
    const cTmp = new THREE.Color();
    const wood = (geo, spots, cols, colour, tilt, swayOpts) => { // one shape of tree, in blocks of 600 m so that what is behind the camera is not drawn
      if (!spots.length) return;
      const mat = swayOpts
        ? createWindFoliageMaterial({ color: colour, ...swayOpts })
        : new THREE.MeshLambertMaterial(colour ? { color: colour } : { vertexColors: true });
      const blocks = new Map();
      spots.forEach((q, i) => { const k = Math.floor(q[0] / 600) + ',' + Math.floor(q[1] / 600); (blocks.get(k) || blocks.set(k, []).get(k)).push([...q, i]); });
      for (const list of blocks.values()) {
        const m = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach(([x, z, sc, i], n) => {
          dummy.position.set(x, this.raw(x, z) - .05, z); dummy.rotation.set(0, i * tilt, 0); dummy.scale.set(sc, sc * (.94 + (i % 5) * .03), sc); dummy.updateMatrix();
          m.setMatrixAt(n, dummy.matrix);
          if (!colour && cols) m.setColorAt(n, cTmp.set(cols[i % cols.length]));
        });
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        this.root.add(m);
      }
    };
    wood(pineTrunk(), pineSpots, null, '#6a4a37', .7, { height: 9.5, bend: 0.24, flutter: 0.01 });
    for (const k of [0, 1]) wood(pineGeometry(k), pineSpots.filter((q, i) => i % 2 === k), ['#2a5f41', '#336c48', '#3d7a4d', '#2f6443'], null, .7, { height: 9.5, bend: 0.34, flutter: 0.055 });
    wood(cherryTrunk(), cherrySpots, null, '#5a3d31', 1.3, { height: 5.5, bend: 0.2, flutter: 0.01 });
    for (const k of [0, 1]) wood(cherryCrown(k), cherrySpots.filter((q, i) => i % 2 === k), ['#e4608f', '#ee7fa8', '#d94d80', '#f090b2'], null, 1.3, { height: 5.5, bend: 0.3, flutter: 0.065 });
    wood(multiTierCanopyGeometry(0, false), canopySpots, ['#3d7a42', '#4c8b48', '#5c984e', '#356c3a'], null, 1.1, { height: 7.2, bend: 0.32, flutter: 0.06 });
    wood(layeredShrubGeometry(0, false), cleanShrubs, ['#3b7537', '#4b8742', '#5e9b4a', '#2f632e'], null, 1.7, { height: 1.4, bend: 0.16, flutter: 0.045 });
  }

  _buildFlowerBeds(beds = []) {
    if (!beds.length) return;
    try {
      const geo = medianBloomGeometry();
      const mat = flowerMaterial();
      const total = beds.reduce((s, b) => s + (b.n || 12), 0);
      const inst = new THREE.InstancedMesh(geo, mat, total);
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      let idx = 0;
      for (const b of beds) {
        const cols = b.colors || ['#f2b824', '#86a8e7', '#ec88a6', '#ffd166', '#91eae4'];
        for (let i = 0; i < (b.n || 12); i++) {
          const a = (i / (b.n || 12)) * Math.PI * 2;
          const r = (b.r || 10) * (0.45 + 0.55 * ((i * 37) % 10) / 10);
          const fx = b.x + Math.cos(a) * r, fz = b.z + Math.sin(a) * r;
          const fy = this.raw(fx, fz);
          dummy.position.set(fx, fy + 0.08, fz);
          dummy.rotation.set(0, a, 0);
          dummy.scale.setScalar(1.0 + (i % 3) * 0.25);
          dummy.updateMatrix();
          inst.setMatrixAt(idx, dummy.matrix);
          col.set(cols[i % cols.length]);
          inst.setColorAt(idx, col);
          idx++;
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      this.root.add(inst);
    } catch (e) { console.warn('flowerBeds', e); }
  }

  _buildParkedVehicles(maxCount = 24) {
    // Kerb-aligned parked vehicles (never climbing sidewalks or inside walls)
    const carCols = ['#3f7f6b', '#d9dce0', '#2b4a78', '#a83632', '#646a72'];
    const bikeCols = ['#c8232c', '#1c5fa8', '#2f7d4d', '#f0a22e', '#323842'];
    let placed = 0;
    for (let i = 0; i < this.roads.length && placed < maxCount; i += Math.max(1, Math.floor(this.roads.length / 80))) {
      const r = this.roads[i];
      if ((r.w || 5) < 7.2 || !r.p || r.p.length < 6) continue;
      if (r.k !== 'primary' && r.k !== 'secondary' && r.k !== 'tertiary') continue;
      const ax = r.p[0], az = r.p[1], bx = r.p[2], bz = r.p[3];
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      if (len < 12) continue;
      const nxv = -dz / len, nzv = dx / len;
      const side = placed % 2 ? 1 : -1;
      const kerbOff = (r.w * 0.5) - (placed % 3 === 0 ? 1.15 : 0.72);
      const px = (ax + bx) * 0.5 + nxv * side * kerbOff;
      const pz = (az + bz) * 0.5 + nzv * side * kerbOff;
      if (this.inWater(px, pz) || this.inBuilding(px, pz, 0.8) || this.isCleared(px, pz)) continue;
      const a = Math.atan2(dx, dz);
      const isCar = placed % 3 === 0;
      try {
        const m = isCar
          ? makeCar(carCols[placed % carCols.length], 'vf3')
          : makeBike(bikeCols[placed % bikeCols.length], 'evo');
        const root = m.root || m;
        root.position.set(px, this.raw(px, pz) + 0.32, pz);
        root.rotation.order = 'YXZ';
        root.rotation.y = a;
        this.root.add(root);
        placed++;
      } catch { /* skip if model missing */ }
    }
  }

  attachChunkStreamer(indexData, { baseUrl = './data/ext/' } = {}) {
    if (!indexData?.chunks?.length) return { stream() {}, loaded: new Map() };
    const loaded = new Map(), loading = new Set();
    const bMat = new THREE.MeshStandardMaterial({ map: this.texPlaster, color: '#eadcc3', roughness: 0.88, side: THREE.DoubleSide });
    const rMat = new THREE.MeshStandardMaterial({ map: this.texAsphalt, color: '#6b7278', roughness: 0.86, side: THREE.DoubleSide });
    const loadOne = async ch => {
      if (loaded.has(ch.id) || loading.has(ch.id)) return;
      loading.add(ch.id);
      try {
        const resp = await fetch(`${baseUrl}${ch.file}`);
        if (!resp.ok) return;
        const raw = await resp.json();
        const grp = new THREE.Group();
        grp.name = `chunk-${ch.id}`;
        if (raw.roads?.length) {
          const rPos = [], rIdx = [];
          for (const r of raw.roads) {
            if (!r.p || r.p.length < 4) continue;
            const half = Math.max(2, (r.w || 5) * 0.5);
            for (let i = 0; i < r.p.length - 2; i += 2) {
              const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3];
              const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
              const nxv = -dz / len, nzv = dx / len;
              const ay = this.raw(ax, az) + 0.3, by = this.raw(bx, bz) + 0.3;
              const k = rPos.length / 3;
              rPos.push(ax + nxv * half, ay, az + nzv * half, ax - nxv * half, ay, az - nzv * half, bx + nxv * half, by, bz + nzv * half, bx - nxv * half, by, bz - nzv * half);
              rIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
            }
          }
          if (rIdx.length) {
            const rg = new THREE.BufferGeometry();
            rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
            rg.setIndex(rIdx); rg.computeVertexNormals();
            grp.add(new THREE.Mesh(rg, rMat));
          }
        }
        if (raw.bld?.length) {
          const bPos = [], bIdx = [];
          for (const b of raw.bld) {
            const pts = b.p; if (!pts || pts.length < 6) continue;
            let cx = 0, cz = 0; const n = pts.length / 2;
            for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cz += pts[i + 1]; }
            cx /= n; cz /= n;
            const base = this.raw(cx, cz) - 1.5, top = base + (b.h || 6) + 1.5;
            for (let i = 0; i < n; i++) {
              const j = (i + 1) % n, k = bPos.length / 3;
              bPos.push(pts[i * 2], base, pts[i * 2 + 1], pts[j * 2], base, pts[j * 2 + 1], pts[j * 2], top, pts[j * 2 + 1], pts[i * 2], top, pts[i * 2 + 1]);
              bIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
            }
          }
          if (bIdx.length) {
            const bg = new THREE.BufferGeometry();
            bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
            bg.setIndex(bIdx); bg.computeVertexNormals();
            grp.add(new THREE.Mesh(bg, bMat));
          }
        }
        this.root.add(grp);
        loaded.set(ch.id, grp);
      } catch { }
      finally { loading.delete(ch.id); }
    };
    return {
      stream(px, pz, radius = 880) {
        for (const ch of indexData.chunks) {
          const d = Math.hypot((ch.cx || 0) - px, (ch.cz || 0) - pz);
          const grp = loaded.get(ch.id);
          if (d < radius) {
            if (!grp) loadOne(ch);
            else grp.visible = true;
          } else if (grp && d > radius * 1.35) grp.visible = false;
        }
      },
      loaded,
    };
  }

  _ensureMapBase() {
    if (this._mapBase) return this._mapBase;
    const S = this._mapTint ? 25 : 12;
    const { x0, x1, z0, z1 } = this.bounds;
    const w = Math.max(16, Math.round((x1 - x0) / S));
    const h = Math.max(16, Math.round((z1 - z0) / S));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const q = c.getContext('2d');
    const im = q.createImageData(w, h);
    const D = im.data;
    const mix = (a, b, t) => a + (b - a) * t;
    let minH = Infinity, maxH = -Infinity;
    for (let i = 0; i < this.h.length; i++) {
      const v = this.h[i];
      if (v < minH) minH = v;
      if (v > maxH) maxH = v;
    }
    if (!Number.isFinite(minH)) { minH = -20; maxH = 60; }
    const span = Math.max(10, maxH - minH);
    this.elevRange = {
      minRel: minH,
      maxRel: maxH,
      minAbs: Math.round((this.meta.baseElev || 0) + minH),
      maxAbs: Math.round((this.meta.baseElev || 0) + maxH),
    };
    // Hypsometric relief matching Vũng Tàu's warm cartographic palette:
    // valley green-cream -> plateau warm cream -> upland sage -> high pine green + hillshade
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const wx = x0 + (i + 0.5) * S, wz = z0 + (j + 0.5) * S;
        const v = this.raw(wx, wz);
        const e = this.raw(wx + S * 1.5, wz + S * 1.5);
        const shade = clamp((e - v) * 2.8, -28, 28);
        const t = clamp((v - minH) / span, 0, 1);
        let r, g, b;
        if (t < 0.35) {
          const u = t / 0.35;
          r = mix(198, 232, u); g = mix(222, 232, u); b = mix(168, 196, u);
        } else if (t < 0.68) {
          const u = (t - 0.35) / 0.33;
          r = mix(232, 246, u); g = mix(232, 232, u); b = mix(196, 192, u);
        } else {
          const u = (t - 0.68) / 0.32;
          r = mix(246, 152, u); g = mix(232, 184, u); b = mix(192, 124, u);
        }
        if (this._mapTint) [r, g, b] = this._mapTint(wx, wz, [r, g, b]);
        const o = (j * w + i) * 4;
        D[o] = clamp(r + shade, 0, 255);
        D[o + 1] = clamp(g + shade, 0, 255);
        D[o + 2] = clamp(b + shade, 0, 255);
        D[o + 3] = 255;
      }
    }
    q.putImageData(im, 0, 0);
    // Green areas (parks, woods, golf courses)
    q.globalAlpha = 0.72;
    const GREEN = { park: '#b9d08b', wood: '#9dbf73', water: '#7fb9c4', wetland: '#a9c9a4', golf_course: '#c0d894', cemetery: '#cdd3b0', grass: '#c6d69a', scrub: '#b6cb8c', field: '#d4d9a6' };
    for (const gr of this._mapTint ? [] : this.green) {
      if (!gr.p || gr.p.length < 6) continue;
      q.beginPath();
      for (let i = 0; i < gr.p.length; i += 2) q[i ? 'lineTo' : 'moveTo']((gr.p[i] - x0) / S, (gr.p[i + 1] - z0) / S);
      q.closePath();
      q.fillStyle = GREEN[gr.k] || '#b9d08b';
      q.fill();
    }
    q.globalAlpha = 1;
    // Water bodies (Hồ Xuân Hương, Hồ Lắng, streams)
    q.fillStyle = '#7fb9c4';
    q.strokeStyle = '#5a99a8';
    q.lineWidth = 1;
    for (const wt of this.water) {
      if (!wt.p || wt.p.length < 6) continue;
      q.beginPath();
      for (let i = 0; i < wt.p.length; i += 2) q[i ? 'lineTo' : 'moveTo']((wt.p[i] - x0) / S, (wt.p[i + 1] - z0) / S);
      q.closePath();
      q.fill();
      q.stroke();
    }
    // Pre-sort roads by hierarchy + bounding box cache for fast panning/zooming
    const RANK = ['steps', 'path', 'footway', 'service', 'pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
    this._mapRoads = [...this.roads]
      .filter(r => r.p && r.p.length >= 4)
      .sort((a, b) => RANK.indexOf(a.k) - RANK.indexOf(b.k))
      .map(r => {
        let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
        for (let i = 0; i < r.p.length; i += 2) {
          const px = r.p[i], pz = r.p[i + 1];
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (pz < bz0) bz0 = pz; if (pz > bz1) bz1 = pz;
        }
        return { k: r.k, w: r.w || 4, n: r.n || '', p: r.p, rk: RANK.indexOf(r.k), bb: [bx0, bz0, bx1, bz1] };
      });
    this._mapBaseS = S;
    this._mapBase = c;
    return c;
  }

  draw2D(g, w, h, cx, cz, k, o = {}) {
    const base = this._ensureMapBase();
    const S = this._mapBaseS;
    const { x0: wx0, z0: wz0 } = this.bounds;
    const X = x => (x - cx) * k + w / 2;
    const Y = z => (z - cz) * k + h / 2;
    const vx0 = cx - w / 2 / k, vx1 = cx + w / 2 / k, vz0 = cz - h / 2 / k, vz1 = cz + h / 2 / k;

    g.fillStyle = '#d4e2c2';
    g.fillRect(0, 0, w, h);
    g.imageSmoothingEnabled = true;
    g.drawImage(base, X(wx0), Y(wz0), base.width * S * k, base.height * S * k);

    const STYLE = {
      motorway: ['#f2b544', 3.6], trunk: ['#f2b544', 3.4], primary: ['#f2b544', 3.0],
      secondary: ['#f7d27c', 2.5], tertiary: ['#fbe5ae', 2.1], unclassified: ['#ffffff', 1.5],
      residential: ['#ffffff', 1.3], living_street: ['#ffffff', 1.1], service: ['#f4ead2', 0.8],
      pedestrian: ['#e6d3ac', 1.0], footway: ['#d9c498', 0.6], path: ['#d9c498', 0.6], steps: ['#c9a97a', 0.7],
    };
    const minRank = k < 0.06 ? 8 : k < 0.12 ? 7 : k < 0.28 ? 5 : 0;
    const L = this._mapRoads.filter(r => r.rk >= minRank && r.bb[2] > vx0 && r.bb[0] < vx1 && r.bb[3] > vz0 && r.bb[1] < vz1);
    const trace = pts => {
      g.beginPath();
      for (let i = 0; i < pts.length; i += 2) {
        const sx = X(pts[i]), sy = Y(pts[i + 1]);
        i === 0 ? g.moveTo(sx, sy) : g.lineTo(sx, sy);
      }
      g.stroke();
    };
    g.lineCap = g.lineJoin = 'round';
    if (!o.mini) {
      g.strokeStyle = 'rgba(150,110,60,.45)';
      for (const r of L) {
        const m = STYLE[r.k] || ['#ffffff', 1.1];
        if (m[1] < 1) continue;
        g.lineWidth = Math.max(m[1] * 0.9, r.w * k) + 1.6;
        trace(r.p);
      }
    }
    for (const r of L) {
      const m = STYLE[r.k] || ['#ffffff', 1.1];
      g.strokeStyle = m[0];
      g.lineWidth = Math.max(m[1] * (k < 0.06 ? 0.55 : 0.9), r.w * k);
      trace(r.p);
    }
    if (o.route?.P?.length >= 2) {
      const P = o.route.P;
      const lineP = () => { g.beginPath(); P.forEach((pt, i) => g[i ? 'lineTo' : 'moveTo'](X(pt[0]), Y(pt[1]))); g.stroke(); };
      g.strokeStyle = '#fff'; g.lineWidth = o.mini ? 6.5 : 8.5; lineP();
      g.strokeStyle = '#1f63d0'; g.lineWidth = o.mini ? 4 : 5.5; lineP();
    }
    // Street names on big map when zoomed in
    if (!o.mini && k > 0.14) {
      g.font = '500 11.5px "Be Vietnam Pro",system-ui,sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const used = [], done = new Map();
      for (let i = L.length - 1; i >= 0 && used.length < 48; i--) {
        const r = L[i]; if (!r.n) continue;
        const nPts = r.p.length / 2;
        const m = Math.max(1, nPts >> 1);
        const ax = r.p[(m - 1) * 2], az = r.p[(m - 1) * 2 + 1], bx = r.p[m * 2], bz = r.p[m * 2 + 1];
        const px = X((ax + bx) * 0.5), py = Y((az + bz) * 0.5);
        const tw = g.measureText(r.n).width;
        if (px < 10 || py < 10 || px > w - 10 || py > h - 10) continue;
        if (Math.hypot(r.bb[2] - r.bb[0], r.bb[3] - r.bb[1]) * k < tw * 0.78) continue;
        if (used.some(u => Math.abs(u[0] - px) < (u[2] + tw) / 2 + 8 && Math.abs(u[1] - py) < 16)) continue;
        if ((done.get(r.n) || []).some(u => Math.hypot(u[0] - px, u[1] - py) < 240)) continue;
        used.push([px, py, tw]);
        (done.get(r.n) || done.set(r.n, []).get(r.n)).push([px, py]);
        let ang = Math.atan2(bz - az, bx - ax);
        if (Math.abs(ang) > Math.PI / 2) ang += Math.PI;
        g.save(); g.translate(px, py); g.rotate(ang);
        g.lineWidth = 3.2; g.strokeStyle = 'rgba(255,250,235,.95)'; g.strokeText(r.n, 0, 0);
        g.fillStyle = '#5a4526'; g.fillText(r.n, 0, 0);
        g.restore();
      }
    }
  }
}

export async function loadLocalityMap(url, opts = {}) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const data = await res.json();
  return new LocalityWorld(data, opts);
}
