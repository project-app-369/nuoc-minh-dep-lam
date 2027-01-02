// The city, streamed in pieces: ground, sea, streets, houses, trees and the collision grid around the player.
import { faces } from './mattien.js';
import * as THREE from 'three';
import { tidy } from './lephuong.js';
import { DAI, rise, drawn, inRing } from './real.js';
import { Geo, View, rgb, rng, at } from './geo.js';
import * as M from './models.js';
import { buildLandmarks } from './landmarks.js';
import { fillHoMay } from './homay.js';
import { stationPads, padAt } from './cable.js';
import { parkPads } from './homaypark.js';
import { AIR, SUN, HAZE } from './air.js';
import { roadMaterial, groundMaterial, wallMaterial, LAYER, poleGeometry, signalGeometry, busStopGeometry, tankGeometry, wire, signBoard } from './detail.js';
export { LAYER, wallMaterial };

export const CHUNK = 220, CELL = 11;
export { SUN, HAZE };
import { BURIED, lookAt } from './zones.js';
import { KE } from './ke.js';
import { OSM } from './osm.js';
import { REEF } from './spots.js';
import { layShore, coastWalls, seaSide, shoreWalls, shoreThings, cleared, sand, deck } from './seafront.js';
import { buildCorners, inBend, cuts, cum, bendRoad, paintBend, bendWalk } from './gocduong.js';
import { dressWard, oldTown } from './phuong.js';
import { hang } from './co.js';
import { vt3dPlants, VT_PALMS, VT_TREES } from './vt3d-plants.js';
import { vt3dVehicles } from './vt3d-vehicles.js';
import { paveYards } from './nen.js';
import { apron, begin } from './bacthem.js';
import { inGate, aside } from './truong.js';
import { evenStreets, square, inSquare, ground } from './even.js';
import { onFlight } from './chua.js';
import { rise as tamThang, pale, gone } from './thangtam.js';
import { inSchool, schoolsOf, schoolHouse, schoolYard, schoolGround, schoolPlans } from './schools.js';
import { MEDIAN_THEMES } from './hoa.js';
import { EAT } from './eats-at.js';
import { AT } from './spots-at.js';
const reef = (x, z) => { let d = 9; for (let i = 0; i < REEF.length - 1; i++) { const a = REEF[i], b = REEF[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return d < 1.9 ? .5 : .5 - (d - 1.9) * 1.6; };
const FOOT = new Set(['footway', 'path', 'steps', 'pedestrian']), MAIN = new Set(['trunk', 'primary', 'secondary', 'tertiary']);
const WALL = ['#f4e3b8', '#f2c98e', '#f7f1e2', '#e9b98f', '#cfe0d2', '#b9d4da', '#f0d5c6', '#e8d9a0', '#f6e9cf', '#d9c3b0', '#fffaf0', '#e7a987', '#c4d6b8', '#f3dfae'].map(rgb);
const TILE = ['#b4532f', '#a84a2c', '#c1623a'].map(rgb), TIN = ['#5b8a72', '#6b8aa0', '#a9adab', '#8c4b3c'].map(rgb), FLAT = ['#b7aa98', '#a99f92', '#c4b8a6'].map(rgb), SHEET = ['#a9adab', '#9aa3a6', '#b5b0a6', '#8f9da3', '#7f8f94', '#a8806a', '#6f93a3'].map(rgb), AWN = ['#2f7d5b', '#c23a2c', '#2f62a0', '#b9b4a8', '#d99a2b', '#6e6a66'].map(rgb), SIGN = ['#d8342b', '#1f6fb0', '#f0a81e', '#1f8a5b', '#f5f0e2', '#7d3c8c', '#e8662a'].map(rgb);
export const pairs = (p, k = 0) => { const o = []; for (let i = k; i < p.length - 1; i += 2) o.push([p[i] / 10, p[i + 1] / 10]); return o; };
// A building mapped twice (whole and part) has two walls in one plane, and they flicker: the second is drawn 8 cm smaller all round.
const apart = L => { const E = new Set(); return L.map(b => { const P = [], n = (b.length - 5) >> 1; let A = 0, x = 0, z = 0, twice = false; for (let i = 0; i < n; i++) P.push([b[4 + i * 2], b[5 + i * 2]]); P.forEach((p, i) => { const q = P[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; x += p[0] / n; z += p[1] / n; }); const own = P.map((p, i) => { const q = P[(i + 1) % n]; return A < 0 ? q + '/' + p : p + '/' + q; }); for (const e of own) if (E.has(e)) twice = true; for (const e of own) E.add(e); if (!twice) return b; const o = b.slice(); for (let i = 0; i < n; i++) { const dx = P[i][0] - x, dz = P[i][1] - z, l = Math.hypot(dx, dz) || 1, f = Math.max(.5, 1 - 1.1 / l); o[4 + i * 2] = x + dx * f; o[5 + i * 2] = z + dz * f; } return o; }); };
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const AREA = { beach: '#e6c78e', sand: '#e6c78e', park: '#7f9d4c', garden: '#7f9d4c', wood: '#6b8f42', grass: '#86a452', grassland: '#8ea656', scrub: '#7c9549', heath: '#8ea656', field: '#93a85a', golf_course: '#7fae55', playground: '#c9a56b', pitch: '#5f9a57', stadium: '#c0694a', wetland: '#5f8a5c', cemetery: '#9aa57a', industrial: '#b7afa2', military: '#a9a487', sandlot: '#c9ad84', pier: '#a9a196', breakwater: '#8f887c', water: '#4d8d92', swimming_pool: '#54b8c9' }, AREAS = Object.keys(AREA);

const TRADE = [['Thời trang', 'Nhà thuốc', 'Hoa tươi', 'Sửa xe', 'Giặt ủi', 'Điện thoại', 'Văn phòng phẩm', 'May đo', 'Quà lưu niệm', 'Mắt kính', 'Điện máy', 'Tiệm vàng'], ['Cà phê', 'Cơm gia đình', 'Hải sản tươi', 'Bún, phở', 'Trà sữa', 'Ốc đêm', 'Bánh mì', 'Kem, chè', 'Lẩu, nướng', 'Nước mía', 'Quán nhậu', 'Cơm tấm'], ['Dịch vụ'], ['Nhà nghỉ', 'Khách sạn', 'Phòng cho thuê', 'Homestay', 'Nhà nghỉ gia đình']];
const TWINS = new Set('baotang baidau nietban nhathovungtau dailietsi dentholietsi tuongtranhungdao tuong-dai-dau-khi nhathobenda phodason bacugoc chovungtau dinhthangtam linhsoncotu thichca soho trungvuong utmuoi banhkhot14 duongsach lottemart xomluoi'.split(' '));
export class World {
  constructor(base, roads, vt3dManifest = []) {
    const g = this.g = base[0]; this.x0 = g.x; this.z0 = g.z; this.x1 = g.x + g.nrx * g.r; this.z1 = g.z + g.nrz * g.r;
    this.H = new Float32Array(g.nx * g.nz); for (let j = 0; j < g.nz; j++) { const r = base[1 + j].h; for (let i = 0; i < g.nx; i++) this.H[j * g.nx + i] = r[i] / 10; }
    fillHoMay(this); stationPads(this); parkPads(this);
    for (const [x, z, r] of [[1064, 1991, 36], [-470, -3326, 32], [-1353, -2981, 24], [311, 1150, 20]]) { // level ground under the hilltop landmarks
      const h = this.height(x, z), i0 = Math.round((x - g.x) / g.s), j0 = Math.round((z - g.z) / g.s); for (let j = j0 - 6; j <= j0 + 6; j++) for (let i = i0 - 6; i <= i0 + 6; i++) { const d = Math.hypot(g.x + i * g.s - x, g.z + j * g.s - z), t = Math.min(1, Math.max(0, (d - r) / (r * 1.5))), k = j * g.nx + i; this.H[k] = h + (this.H[k] - h) * t * t * (3 - 2 * t); } }
    this.tall = base[1 + g.nz].tall; this.mapAreas = base[2 + g.nz].map; this.sites = base[3 + g.nz]?.sites || []; this.green = base[4 + g.nz].green; this.regs = new Set(g.regs);
    this.root = new THREE.Group(); this.cells = new Map(); this.chunks = new Map(); this.regions = new Map(); this.mov = []; this.taken = new Set(); this.labels = []; this.spin = []; this.queue = []; this.anim = [];
    this.mat = wallMaterial(); this.roadMat = roadMaterial();
    const { names, kinds } = roads[0]; this.roads = roads.slice(1).map((r, id) => { let x = r[5], z = r[6]; const pts = [[x / 10, z / 10]]; for (let i = 7; i < r.length; i += 2) { x += r[i]; z += r[i + 1]; pts.push([x / 10, z / 10]); } return { id, k: kinds[r[0]], w: r[1] / 10, o: r[2] & 1, br: r[2] >> 1, sw: r[3] / 10, n: names[r[4]], pts }; });
    this.roads.push({ id: this.roads.length, k: 'path', w: 2.2, o: 0, br: 0, sw: 0, n: 'Lối đá ra Hòn Bà', pts: REEF }); layShore(this);
    this.indexRoads(); evenStreets(this, FOOT); coastWalls(this);
    this.vt3dManifest = Array.isArray(vt3dManifest) ? vt3dManifest : [];
    this._vtGrid = new Map();
    for (const s of this.vt3dManifest) {
      const rings = s.rings || [], boxes = s.boxes || [];
      for (let i = 0; i < rings.length; i++) {
        const flat = rings[i], box = boxes[i];
        if (!flat || !box) continue;
        const ring = typeof flat[0] === 'number' ? pairs(flat.map(v => v * 10), 0) : flat; // the list holds x, z, x, z...; inside() wants points
        const entry = { box, ring, id: s.id };
        const gx0 = Math.floor(box[0] / 64), gx1 = Math.floor(box[1] / 64);
        const gz0 = Math.floor(box[2] / 64), gz1 = Math.floor(box[3] / 64);
        for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
          const k = gx * 100003 + gz;
          let arr = this._vtGrid.get(k);
          if (!arr) { arr = []; this._vtGrid.set(k, arr); }
          arr.push(entry);
        }
      }
    }
  }
  // The places that js/vt3d draws again, more closely: our own model there is only the picture from afar, while theirs is not loaded (see lod.js).
  twin(x, z) {
    for (const { box, ring, id } of this._vtGrid.get(Math.floor(x / 64) * 100003 + Math.floor(z / 64)) || []) if (TWINS.has(id) && x >= box[0] && x <= box[1] && z >= box[2] && z <= box[3] && inside(ring, x, z)) return id;
    return null;
  }
  // The plain boxes of the skyline are for afar. Where a js/vt3d model stands now, its box goes: it stuck out as a dark glass block.
  skyline(id, near) {
    if (!this.towers) return; const A = this.towers.geometry.attributes.position, n = A.count / this.tall.length, Y = this._ty ??= A.array.slice();
    if (!this._tid) { this._tid = new Map(); this.tall.forEach(([x, z], i) => { for (const { box, ring, id: k } of this._vtGrid.get(Math.floor(x / 64) * 100003 + Math.floor(z / 64)) || []) if (x >= box[0] && x <= box[1] && z >= box[2] && z <= box[3] && inside(ring, x, z)) this._tid.has(k) ? this._tid.get(k).push(i) : this._tid.set(k, [i]); }); }
    const L = this._tid.get(id); if (!L) return; for (const i of L) for (let q = i * n; q < (i + 1) * n; q++) A.array[q * 3 + 1] = near ? -60 : Y[q * 3 + 1]; A.needsUpdate = true;
  }
  vt3dTaken(x, z, pad = 0) {
    if (this.bare?.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2])) return true; // gardens where no ordinary house may stand
    if (!this._vtGrid.size) return false;
    const arr = this._vtGrid.get(Math.floor(x / 64) * 100003 + Math.floor(z / 64));
    if (!arr) return false;
    for (const { box, ring } of arr) {
      if (x >= box[0] - pad && x <= box[1] + pad && z >= box[2] - pad && z <= box[3] + pad) {
        if (pad > 0 || inside(ring, x, z)) return true;
      }
    }
    return false;
  }

  // Same triangles as the drawn ground, so wheels and feet touch what you see.
  height(x, z) { if (this.pads && x < -640 && x > -970 && z < -730) { const l = this.land(x, z), p = padAt(this, x, z, l); if (p !== null) return p; } if (this.flight && x < -399 && x > -455 && z < -3283 && z > -3304) return onFlight(this.flight, x, z, this.land(x, z)); const h = this.floor(x, z), l = this.land(x, z); return h + deck(x, z) + tamThang(x, z, l); }
  floor(x, z) { let h = this.land(x, z); if (x > 1905 && x < 2042 && z > -550 && z < -440) { const f = rise(x, z); if (f) h += ((this.dai ??= this.land(DAI.x, DAI.z) + DAI.H) - h) * f; return h; } return x > 1275 && x < 1533 && z > 2255 && z < 2291 && h < .5 ? Math.max(h, reef(x, z)) : h; } // the ground without footbridges and terraces
  land(x, z) { // with the streets cut in level, see even.js
    if (this.even) { const g = this.g, u = Math.min(Math.max((x - g.x) / g.s, 0), g.nx - 1.001), v = Math.min(Math.max((z - g.z) / g.s, 0), g.nz - 1.001), i = u | 0, j = v | 0, c = square(this, i, j); if (c) return inSquare(c, u - i, v - j); } return this.raw(x, z);
  }
  raw(x, z) {
    const g = this.g, u = Math.min(Math.max((x - g.x) / g.s, 0), g.nx - 1.001), v = Math.min(Math.max((z - g.z) / g.s, 0), g.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.nx + i, H = this.H;
    return a + b < 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + g.nx] - H[k]) * b : H[k + g.nx + 1] + (H[k + g.nx] - H[k + g.nx + 1]) * (1 - a) + (H[k + 1] - H[k + g.nx + 1]) * (1 - b);
  }
  slope(x, z) { return Math.hypot(this.floor(x + 4, z) - this.floor(x - 4, z), this.floor(x, z + 4) - this.floor(x, z - 4)) / 8; }
  up(x, z) { const g = this.g; return x > g.x && z > g.z && square(this, Math.min(g.nx - 2, (x - g.x) / g.s | 0), Math.min(g.nz - 2, (z - g.z) / g.s | 0)) ? .02 : Math.min(.5, this.slope(x, z) * .9); } // how far a street is drawn above the land
  lift(x, z) { return .13 + this.up(x, z); }
  // Land cover seen from above, 20 m apart: kind 0 built-up, 1 sand, 2 bare, 3 grass, 4 scrub, 5 trees, 6 dry grass or mud; level 0-7 of greenness.
  cover(i, j) { const c = this.green[j]?.charCodeAt(i) || 48, v = c < 58 ? c - 48 : c < 91 ? c - 55 : c - 61; return [v >> 3, v & 7]; }
  coverAt(x, z) { return this.cover(Math.round((x - this.g.x) / this.g.s), Math.round((z - this.g.z) / this.g.s)); }
  // What is underfoot, half a metre fine: 0 open ground, 1 street, 2 pavement, 3 planted median. Known only near the player.
  code(x, z) { const ch = this.chunks.get(this.ck(x, z)); return ch?.surf ? ch.surf[((z - ch.z0) * 2 | 0) * 440 + ((x - ch.x0) * 2 | 0)] : 1; }
  top(x, z) { if (this.pads && x < -640 && x > -970 && z < -730) { const p = padAt(this, x, z, this.land(x, z)); if (p !== null) return p + .015; } const ch = this.chunks.get(this.ck(x, z)), i = ch?.surf ? ((z - ch.z0) * 2 | 0) * 440 + ((x - ch.x0) * 2 | 0) : -1, c = i < 0 ? 1 : ch.surf[i], h = this.height(x, z); if (c === 0 && ch.apr?.[i]) return h + (this.up(x, z)) * ch.apr[i] / 27 + ch.apr[i] / 100; if (c === 0 && !ch.foot[i]) return h + .015; return h + this.up(x, z) + (c === 1 ? .12 : c === 2 ? .27 : c === 3 ? .3 : .075); } // streets are drawn a little above the land, more so on slopes; open ground is not
  within(x, z) { return x > this.x0 + 60 && x < this.x1 - 60 && z > this.z0 + 60 && z < this.z1 - 60; }

  // ---------- collision grid ----------
  put(x, z, kind, o) { const k = Math.floor((x - this.x0) / CELL) * 4096 + Math.floor((z - this.z0) / CELL); let c = this.cells.get(k); if (!c) this.cells.set(k, c = { s: [], c: [] }); if (c[kind].at(-1) === o) return; c[kind].push(o); o.h?.keys.add(k); }
  addWall(ax, az, bx, bz, top) { const s = { ax, az, bx, bz, top, h: this.cur }, n = Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL / 3)); for (let q = 0; q <= n; q++) this.put(ax + (bx - ax) * q / n, az + (bz - az) * q / n, 's', s); }
  addPost(x, z, r) { this.put(x, z, 'c', { x, z, r, h: this.cur }); }
  unpost(x, z) { const i0 = Math.floor((x - this.x0) / CELL), j0 = Math.floor((z - this.z0) / CELL); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const c = this.cells.get(i * 4096 + j); if (c) c.c = c.c.filter(o => Math.abs(o.x - x) > .01 || Math.abs(o.z - z) > .01); } }
  pullPost(x, z) { const i0 = Math.floor((x - this.x0) / CELL), j0 = Math.floor((z - this.z0) / CELL); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const c = this.cells.get(i * 4096 + j), n = c ? c.c.findIndex(o => Math.abs(o.x - x) < .02 && Math.abs(o.z - z) < .02) : -1; if (n >= 0) return c.c.splice(n, 1)[0]; } return null; }
  putPost(o, x, z) { o.x = x; o.z = z; this.put(x, z, 'c', o); }
  movable(k, x, z, a, c, r, y = this.top(x, z), ch = null) { const t = { k, x, y, z, a, c, x0: x, y0: y, z0: z, a0: a, posts: [[x, z]], mov: true, ch, i: -1 }; this.mov.push(t); this.addPost(x, z, r); return t; } // light furniture, drawn and pushed about by xoday.js
  // Parked vehicles belong to somebody: they stay put until the player drives one away with its own key.
  parkedNear(x, z, r, test) { let b = null; for (const ch of this.chunks.values()) if (ch.stage === 2 && Math.abs(ch.x - x) < CHUNK / 2 + r + 9 && Math.abs(ch.z - z) < CHUNK / 2 + r + 9) for (const p of ch.parked || []) { if (this.taken.has(p.id) || (test && !test(p))) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < r) { r = d; b = p; } } return b; }
  takeParked(p) { this.taken.add(p.id); if (p.mesh?.parent) { p.mesh.setMatrixAt(p.i, new THREE.Matrix4().makeScale(0, 0, 0)); p.mesh.instanceMatrix.needsUpdate = true; } for (const [x, z] of p.posts) this.unpost(x, z); }
  drop(ch) { ch.loose = null; if (ch.parked) this.mov = this.mov.filter(t => t.ch !== ch || !(t.dead = true)); for (const k of ch.keys) { const c = this.cells.get(k); if (!c) continue; c.s = c.s.filter(o => o.h !== ch); c.c = c.c.filter(o => o.h !== ch); if (!c.s.length && !c.c.length) this.cells.delete(k); } ch.keys.clear(); }
  resolve(p, r) { // push a circle out of walls and posts; returns the push direction, or null
    let hx = 0, hz = 0, hit = false; const i0 = Math.floor((p.x - this.x0) / CELL), j0 = Math.floor((p.z - this.z0) / CELL);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const c = this.cells.get(i * 4096 + j); if (!c) continue;
      for (const s of c.s) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.min(1, Math.max(0, ((p.x - s.ax) * dx + (p.z - s.az) * dz) / (dx * dx + dz * dz))), ex = p.x - s.ax - dx * t, ez = p.z - s.az - dz * t, d = Math.hypot(ex, ez); if (d < r && d > 1e-5) { p.x += ex / d * (r - d); p.z += ez / d * (r - d); hx += ex / d; hz += ez / d; hit = true; } }
      for (const s of c.c) { const ex = p.x - s.x, ez = p.z - s.z, d = Math.hypot(ex, ez), R = r + s.r; if (d < R && d > 1e-5) { p.x += ex / d * (R - d); p.z += ez / d * (R - d); hx += ex / d; hz += ez / d; hit = true; } }
    }
    if (!hit) return null; const l = Math.hypot(hx, hz) || 1; return [hx / l, hz / l];
  }
  lowBarrierAt(p, rad = 0.72, maxH = 1.35) {
    const i0 = Math.floor((p.x - this.x0) / CELL), j0 = Math.floor((p.z - this.z0) / CELL);
    const fx = Math.sin(p.a || 0), fz = Math.cos(p.a || 0);
    const gH = this.height(p.x, p.z);
    let best = null, bd = rad + 0.45;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const c = this.cells.get(i * 4096 + j); if (!c) continue;
      for (const s of c.s) {
        const dx = s.bx - s.ax, dz = s.bz - s.az, len2 = dx * dx + dz * dz;
        if (len2 < 0.04) continue;
        const t = Math.min(1, Math.max(0, ((p.x - s.ax) * dx + (p.z - s.az) * dz) / len2));
        const cx = s.ax + dx * t, cz = s.az + dz * t;
        const ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
        if (d >= bd || d < 0.05) continue;
        const h = s.top - gH;
        if (h < 0.35 || h > maxH) continue;
        const nx = -ex / d, nz = -ez / d;
        if (fx * nx + fz * nz < 0.25) continue;
        const landX = cx + nx * 1.15, landZ = cz + nz * 1.15;
        if (!this.within(landX, landZ)) continue;
        const landY = this.height(landX, landZ);
        if (landY < -0.25) continue;
        const probe = { x: landX, z: landZ };
        if (this.resolve(probe, 0.32)) continue;
        bd = d;
        best = { cx, cz, topY: s.top, h, landX, landZ, landY };
      }
    }
    return best;
  }
  clear(a, b) { // how far along a -> b the view stays clear of buildings (0..1)
    let best = 1; const seen = new Set(), n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 5) || 1;
    for (let q = 0; q <= n; q++) { const i = Math.floor((a.x + (b.x - a.x) * q / n - this.x0) / CELL), j = Math.floor((a.z + (b.z - a.z) * q / n - this.z0) / CELL);
      for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = this.cells.get((i + di) * 4096 + j + dj); if (!c || seen.has(c)) continue; seen.add(c);
        for (const s of c.s) { const rx = b.x - a.x, rz = b.z - a.z, sx = s.bx - s.ax, sz = s.bz - s.az, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-6) continue; const t = ((s.ax - a.x) * sz - (s.az - a.z) * sx) / den, w = ((s.ax - a.x) * rz - (s.az - a.z) * rx) / den; if (t > 0 && t < best && w > -.02 && w < 1.02 && a.y + (b.y - a.y) * t < s.top) best = t; } } }
    return best;
  }

  // ---------- streets ----------
  ck(x, z) { return Math.floor((x - this.x0) / CHUNK) * 1000 + Math.floor((z - this.z0) / CHUNK); }
  indexRoads() {
    const node = new Map(), key = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); this.roadAt = new Map(); this.cross = new Map();
    for (const r of this.roads) if (!FOOT.has(r.k)) r.pts.forEach((p, i) => node.set(key(p), (node.get(key(p)) || 0) + (i && i < r.pts.length - 1 ? 2 : 1)));
    for (const [k, n] of node) if (n > 2) { const c = k.split(',').map(v => v / 2), q = Math.floor(c[0] / 30) + ',' + Math.floor(c[1] / 30); (this.cross.get(q) || this.cross.set(q, []).get(q)).push(c); }
    for (const r of this.roads) {
      const P = [], V = []; for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let q = 0; q < n; q++) { P.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); V.push(q === 0); } }
      P.push(r.pts.at(-1)); V.push(true); r.fine = P; r.vert = V;
      r.nor = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
      for (let i = 0; i < P.length - 1; i++) { const k = this.ck((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); (this.roadAt.get(k) || this.roadAt.set(k, []).get(k)).push([r, i]); }
    }
  }
  lane(x, z, m = 0) { // is this spot on a carriageway, or closer than m metres to one?
    const i0 = Math.floor((x - this.x0) / CHUNK), j0 = Math.floor((z - this.z0) / CHUNK); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { if (x < this.x0 + i * CHUNK - 14 || x > this.x0 + i * CHUNK + CHUNK + 14 || z < this.z0 + j * CHUNK - 14 || z > this.z0 + j * CHUNK + CHUNK + 14) continue;
      for (const [r, s] of this.roadAt.get(i * 1000 + j) || []) { if (FOOT.has(r.k)) continue; const a = r.fine[s], w = r.w / 2 + m, ax = x - a[0], az = z - a[1]; if (ax > w + 7 || ax < -w - 7 || az > w + 7 || az < -w - 7) continue; const b = r.fine[s + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, (ax * dx + az * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(ax - dx * t, az - dz * t) < w) return true; } } return inBend(this, x, z, m);
  }
  kerbside(r, i, e) { // a place for a pole or lamp beside the street: never in a lane, never between two carriageways
    const a = r.fine[i], n = r.nor[i], P = q => [a[0] + n[0] * q * e, a[1] + n[1] * q * e]; if (r.o || MAIN.has(r.k)) for (let q = 3; q < 13; q += 2) if (this.lane(...P(r.w / 2 + q), -.2)) return null;
    for (const q of [Math.max(.7, Math.min(1.1, r.sw * .4)), 1.3]) { const p = P(r.w / 2 + q); if (!this.lane(p[0], p[1], .55)) return p; } return null;
  }
  poleSide(r) { if (r.ps === undefined) { const c = e => { let k = 0, n = 0; for (let i = 2; i < r.fine.length; i += 10) { n++; if (this.kerbside(r, i, e)) k++; } return k / (n || 1); }, sd = r.n === 'Hạ Long' ? seaSide(this, r) : 0, e = r.id === KE.road ? -1 : sd ? -sd : r.id & 1 ? 1 : -1; r.ps = r.id === KE.road || sd || c(e) >= c(-e) ? e : -e; } return r.ps; }
  nearCross(x, z, r) { const i = Math.floor(x / 30), j = Math.floor(z / 30); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const c of this.cross.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(c[0] - x, c[1] - z) < r) return true; return false; }
  nearestRoad(x, z, foot = false, reach = 1) {
    let best = null, bd = 1e9; const i0 = Math.floor((x - this.x0) / CHUNK), j0 = Math.floor((z - this.z0) / CHUNK);
    for (let i = i0 - reach; i <= i0 + reach; i++) for (let j = j0 - reach; j <= j0 + reach; j++) for (const [r, s] of this.roadAt.get(i * 1000 + j) || []) {
      if (!foot && (FOOT.has(r.k) || r.k === 'service')) continue; const a = r.fine[s], b = r.fine[s + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz, a: Math.atan2(dx, dz), d, r, i: s }; }
    }
    return best || reach > 6 ? best : this.nearestRoad(x, z, foot, reach * 2 + 1);
  }
  streets(ch) { // what is seen from afar: flat strips
    const C = this.tone ??= { main: rgb('#59595c'), lane: rgb('#6b6966'), foot: rgb('#b9a68a'), walk: rgb('#a9a196'), white: rgb('#efece2'), yellow: rgb('#e9b93c'), kerb: rgb('#c2bdb2'), pave: rgb('#b8a897'), pave2: rgb('#a89a90'), bed: rgb('#6d8a46'), plaza: rgb('#cbbfae'), gran: rgb('#d6d1c6'), cube: rgb('#d3cfc6') }, G = ch.road, H = (x, z, o) => this.height(x, z) + o + this.up(x, z);
    if (!this.bend) buildCorners(this); bendRoad(this, ch, G, H, C);
    const list = this.roadAt.get(ch.k) || []; ch.lamps = []; ch.poles = []; ch.lit = [];
    for (const [r, i] of list) {
      const P = r.fine, a = P[i], b = P[i + 1], ea = r.nor[i], eb = r.nor[i + 1], f = FOOT.has(r.k), main = MAIN.has(r.k), col = f ? r.g ? C.gran : C.foot : main ? C.main : C.lane, o = f ? .07 : main ? .13 : .1; if (f && this.flight && a[0] < -399 && a[0] > -455 && a[1] < -3283 && a[1] > -3304 && this.flight.some(t => Math.hypot(t[0] - (a[0] + b[0]) / 2, t[1] - (a[1] + b[1]) / 2) < 2.4)) continue;
      const strip = (w, off, c) => { const W = w / 2, V = (p, e, q) => { const x = p[0] + e[0] * q, z = p[1] + e[1] * q; return [x, H(x, z, off), z]; }; for (const [l, q] of w > 5 ? [[-W, 0], [0, W]] : [[-W, W]]) G.quad(V(a, ea, q), V(b, eb, q), V(b, eb, l), V(a, ea, l), c); };
      const cube = main && r.n === 'Lê Hồng Phong' && pale(a[0], a[1]); G.L = cube ? 6 : f ? r.g ? 6 : 1 : main ? 3 : 2; const own = G.L; strip(r.w, o, cube ? C.cube : col); if (cube) { const m = this.middle(r, i); if (m) { const V = (p, e, q) => { const x = p[0] + e[0] * q * m[0], z = p[1] + e[1] * q * m[0]; return [x, H(x, z, o - .004), z]; }, A = V(a, ea, r.w / 2), B = V(b, eb, r.w / 2), D = V(b, eb, r.w / 2 + m[1]), E = V(a, ea, r.w / 2 + m[1]); m[0] > 0 ? G.quad(E, D, B, A, C.cube) : G.quad(A, B, D, E, C.cube); } } if (r.sw) { G.L = 4; const w0 = r.w / 2 - .3, w1 = r.w / 2 + r.sw, low = .04 - this.up(a[0], a[1]) * .7, V = (p, e, q) => { const x = p[0] + e[0] * q, z = p[1] + e[1] * q; return [x, H(x, z, low), z]; }; for (const [l, q] of [[-w1, -w0], [w0, w1]]) G.quad(V(a, ea, q), V(b, eb, q), V(b, eb, l), V(a, ea, l), C.walk); G.L = own; }
      if (!f) for (const [p, v] of [[a, r.vert[i]], ...(i === P.length - 2 ? [[b, true]] : [])]) if (v) { const c = [p[0], H(p[0], p[1], o), p[1]], Q = t => { const x = p[0] + Math.cos(t) * r.w / 2, z = p[1] + Math.sin(t) * r.w / 2; return [x, H(x, z, o), z]; }; for (let q = 0; q < 8; q++) G.tri(c, Q((q + 1) * .7854), Q(q * .7854), cube ? C.cube : col); }
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
      if (!f && r.k !== 'service' && r.k !== 'trunk' && r.w > 3.5 && i % 5 === 2 && !BURIED.test(r.n)) { const e = this.poleSide(r), q = this.kerbside(r, i, e), n = Math.min(P.length - 1, i + 5); if (q) ch.poles.push([q[0], q[1], Math.atan2(ux, uz), n - i > 3 && n % 5 === 2 ? this.kerbside(r, n, e) : null]); }
      if (main) {
        if (i % 6 === 3) { let e = i % 12 === 3 ? 1 : -1, q = this.kerbside(r, i, e) || this.kerbside(r, i, e = -e); if (q) ch.lamps.push([q[0], q[1], Math.atan2(uz * e, -ux * e)]); }
        if (cube || this.nearCross(x, z, r.w * .75 + 2)) continue;
        const dash = (off, len, wd, c) => { const V = (u, v) => { const X = x + ux * u - uz * (off + v), Z = z + uz * u + ux * (off + v); return [X, H(X, Z, .165), Z]; }; G.L = 5; G.quad(V(-len / 2, wd), V(len / 2, wd), V(len / 2, -wd), V(-len / 2, -wd), c); };
        const wide = r.w >= 11, half = r.w / 2, solid = !r.o && wide; // lanes: a double yellow line down the big streets, a single one on the others (one may overtake across it here), white between lanes and at the edge
        if (r.w >= 6.4) { if (r.o) { const n = Math.max(2, Math.round(r.w / 3.5)); if (i % 2 === 0) for (let q = 1; q < n; q++) dash(-half + r.w * q / n, 2.6, .07, C.white); } else if (solid) { dash(-.14, l, .06, C.yellow); dash(.14, l, .06, C.yellow); if (i % 2 === 0) for (const e of [-1, 1]) dash(e * half / 2, 2.6, .07, C.white); } else dash(0, l + .1, .07, C.yellow); }
        for (const e of [-1, 1]) dash(e * (half - .3), l, .06, C.white);
      } else if (!f && r.w >= 5.6 && !r.o && !this.nearCross(x, z, r.w * .75 + 3)) { const V = (u, v) => { const X = x + ux * u - uz * v, Z = z + uz * u + ux * v; return [X, H(X, Z, .14), Z]; }, h = l / 2 + .05; G.L = 5; G.quad(V(-h, .05), V(h, .05), V(h, -.05), V(-h, -.05), C.yellow); }
    }
  }
  middle(r, i) { // Lê Hồng Phong lost its planted middle: [side, metres to pave] between its two carriageways
    if (!r.o || r.n !== 'Lê Hồng Phong' || !pale(...r.fine[i])) return null; const L = this.twins ??= this.roads.filter(q => q.o && q.n === 'Lê Hồng Phong'), [x, z] = r.fine[i], e = r.nor[i]; let b = null; for (const q of L) if (q !== r) for (const p of q.fine) { const d = (p[0] - x) * e[0] + (p[1] - z) * e[1], t = Math.abs((p[0] - x) * e[1] - (p[1] - z) * e[0]); if (t < 4 && Math.abs(d) < 26 && Math.abs(d) > q.w / 2 && (!b || Math.abs(d) < Math.abs(b[0]))) b = [d, q.w]; } return b && [Math.sign(b[0]), Math.max(0, (Math.abs(b[0]) - r.w / 2 - b[1] / 2) / 2 + .8)]; }
  surface(ch) { // half-metre map of what lies where: a street always cuts through the pavement of another
    const n = 440, c = this.sc ??= Object.assign(document.createElement('canvas'), { width: n, height: n }), g = this.sg ??= c.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.setTransform(2, 0, 0, 2, -ch.x0 * 2, -ch.z0 * 2);
    const seg = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [r, s] of this.roadAt.get(ch.k + i * 1000 + j) || []) { const a = r.fine[s], b = r.fine[s + 1]; if (Math.abs(a[0] - ch.x) < 130 && Math.abs(a[1] - ch.z) < 130) seg.push([r, a, b]); }
    const draw = (test, col, w, cap) => { g.strokeStyle = col; g.lineCap = cap; for (const [r, a, b] of seg) if (test(r)) { g.lineWidth = w(r); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } };
    draw(r => r.sw > 0, '#f00', r => r.w + r.sw * 2, 'round'); g.fillStyle = '#f00'; for (const m of ch.region.z) { if (Math.abs(m[0] / 10 - ch.x) > 150 || Math.abs(m[1] / 10 - ch.z) > 150) continue; g.beginPath(); for (let i = 0; i < m.length; i += 2) g[i ? 'lineTo' : 'moveTo'](m[i] / 10, m[i + 1] / 10); g.closePath(); g.fill(); } draw(r => !FOOT.has(r.k), '#00f', r => r.w, 'round'); g.fillStyle = '#00f'; for (const [r, a, b] of seg) { const i = r.n === 'Lê Hồng Phong' && r.o ? r.fine.indexOf(a) : -1, m = i >= 0 && this.middle(r, i); if (m) { const n = r.nor[i], k = m[0] * (r.w / 2 + m[1]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(b[0] + n[0] * k, b[1] + n[1] * k); g.lineTo(a[0] + n[0] * k, a[1] + n[1] * k); g.fill(); } } paintBend(this, ch, g); g.fillStyle = '#0f0'; for (const m of ch.region.m) { if (Math.abs(m[0] / 10 - ch.x) > 170 || Math.abs(m[1] / 10 - ch.z) > 170) continue; g.beginPath(); for (let i = 0; i < m.length; i += 2) g[i ? 'lineTo' : 'moveTo'](m[i] / 10, m[i + 1] / 10); g.fill(); }
    const d = g.getImageData(0, 0, n, n).data, o = ch.surf = new Uint8Array(n * n); for (let i = 0, k = 0; i < o.length; i++, k += 4) o[i] = d[k + 1] > 127 ? 3 : d[k + 2] > 127 ? 1 : d[k] > 127 ? 2 : 0;
    ch.foot = new Uint8Array(n * n); if (seg.some(q => FOOT.has(q[0].k))) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.setTransform(2, 0, 0, 2, -ch.x0 * 2, -ch.z0 * 2); draw(r => FOOT.has(r.k), '#fff', r => r.w, 'butt'); const e = g.getImageData(0, 0, n, n).data; for (let i = 0; i < o.length; i++) ch.foot[i] = e[i * 4] > 127 ? 1 : 0; }
  }
  *kerbs(ch) { // raised pavements, kerbs, planted medians, crossings: only near the player
    const C = this.tone, G = ch.walk, Y = (x, z, o) => this.floor(x, z) + o + this.up(x, z), U = .27, D = .1, inn = (x, z) => x >= ch.x0 && z >= ch.z0 && x < ch.x0 + CHUNK && z < ch.z0 + CHUNK, open = (x, z) => { const c = inn(x, z) ? ch.surf[((z - ch.z0) * 2 | 0) * 440 + ((x - ch.x0) * 2 | 0)] : this.chunks.get(this.ck(x, z))?.surf ? this.code(x, z) : 2; return c === 2 || c === 0; };
    begin(this, ch); bendWalk(this, ch, G, Y, C); const home = this.built(ch, 12); let work = 0;
    for (const [r, i] of this.roadAt.get(ch.k) || []) {
      if (r.sw && ++work % 24 === 0) yield;
      if (!r.sw) continue; const a = r.fine[i], b = r.fine[i + 1], ea = r.nor[i], eb = r.nor[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.2)), col = r.id % 3 ? C.pave : C.pave2;
      for (const s of [-1, 1]) {
        const at = (t, q) => { const ex = ea[0] + (eb[0] - ea[0]) * t, ez = ea[1] + (eb[1] - ea[1]) * t; return [a[0] + (b[0] - a[0]) * t + ex * q * s, a[1] + (b[1] - a[1]) * t + ez * q * s]; }, w0 = r.w / 2, w1 = w0 + r.sw, S = cum(r)[i], cut = cuts(r, s).filter(c => c.b > S && c.a < S + l), ts = Array.from({ length: n + 1 }, (_, k) => k / n), ok = k => { const t = (k + .5) / n, d = S + t * l; return !cut.some(c => d > c.i - .1 && d < c.j + .1) && open(...at(t, w0 + r.sw * .5)) && open(...at(t, w1 - .2)) && (cut.length || open(...at(t, w0 + .5))); };
        for (const c of cut) for (const e of [c.a, c.b]) { const t = (e - S) / l; if (t > .001 && t < .999) ts.push(t); } ts.sort((p, q) => p - q); const m = ts.length - 1, good1 = k => { const t = (ts[k] + ts[k + 1]) / 2, d = S + t * l; return !cut.some(c => d > c.a && d < c.b) && open(...at(t, w0 + .5)) && open(...at(t, w0 + r.sw * .5)) && open(...at(t, w1 - .2)); }, joint = t => cut.some(c => Math.abs(S + t * l - c.a) < .02 || Math.abs(S + t * l - c.b) < .02);
        let from = -1; for (let k = 0; k <= m; k++) { const good = k < m && good1(k); if (good && from < 0) from = k; if (!good && from >= 0) {
          const t0 = ts[from], t1 = ts[k], P = (t, q, y) => { const p = at(t, q); return [p[0], Y(p[0], p[1], y), p[1]]; }, quad = (A, B, E, F, c, L) => { G.L = L; s > 0 ? G.quad(A, B, E, F, c) : G.quad(B, A, F, E, c); };
          quad(P(t0, w0 + .22, U), P(t0, w1, U), P(t1, w1, U), P(t1, w0 + .22, U), col, 6); quad(P(t0, w0, U), P(t0, w0 + .22, U), P(t1, w0 + .22, U), P(t1, w0, U), C.kerb, 7); quad(P(t1, w0, D), P(t0, w0, D), P(t0, w0, U), P(t1, w0, U), C.kerb, 7);          if (from > 0 && !joint(t0)) quad(P(t0, w0, D), P(t0, w1, D), P(t0, w1, U), P(t0, w0, U), C.kerb, 7); if (k < m && !joint(t1)) quad(P(t1, w1, D), P(t1, w0, D), P(t1, w0, U), P(t1, w1, U), C.kerb, 7); from = -1; } }
        if (r.id !== KE.road || s !== KE.sea) apron(this, G, at, l, n, s, w1, ok, home, r, C.bed);
      }
    }
    ch.hedges = []; ch.shrubs = []; const R = rng(ch.k + 5); ch.benches = [];
    for (const m of ch.region.z) { // paved squares and promenades
      const Q = pairs(m); let cx = 0, cz = 0; for (const p of Q) { cx += p[0] / Q.length; cz += p[1] / Q.length; } if (!inn(cx, cz)) continue; G.L = 6; const A = Q.map(p => [p[0], Y(p[0], p[1], U + .02), p[1]]);
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(p[0], p[1])), [])) { const cut = (a, b, c, n) => { const m = (p, q) => [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a), L = [a, b, c, ab, bc, ca, m(ab, c), m(ab, bc), m(bc, ca), m(ca, ab)], on = L.filter(p => this.code(p[0], p[2]) === 1).length; if (on === L.length) return; if (on && n < 9) { const d = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]), [x, y, z] = d(a, b) >= d(b, c) && d(a, b) >= d(c, a) ? [a, b, c] : d(b, c) >= d(c, a) ? [b, c, a] : [c, a, b]; if (d(x, y) > 1) { const h = m(x, y); h[1] = Y(h[0], h[2], U + .02); cut(x, h, z, n + 1); cut(h, y, z, n + 1); return; } } if (on > 3) return; (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0 ? G.tri(a, c, b, C.plaza) : G.tri(a, b, c, C.plaza); }; cut(A[i], A[j], A[k], 0); }
      G.L = 7; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .3) continue; const nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, s = inside(Q, mx + nx * .3, mz + nz * .3) ? -1 : 1; if (this.code(mx + nx * .8 * s, mz + nz * .8 * s) !== 0) continue;
        const y = (v, o) => [v[0], Y(v[0], v[1], o), v[1]]; G.quad(y(q, -.1), y(p, -.1), y(p, U + .02), y(q, U + .02), C.kerb); G.quad(y(p, -.1), y(q, -.1), y(q, U + .02), y(p, U + .02), C.kerb); if (l > 5 && R() < .5) ch.benches.push([mx - nx * s * .9, 0, mz - nz * s * .9, Math.atan2(nx * s, nz * s), 1]); }
    }
    for (const m of ch.region.m) { const cx = m[0] / 10, cz = m[1] / 10; if (!inn(cx, cz)) continue; const Q = pairs(m), A = Q.map(p => [p[0], Y(p[0], p[1], .3), p[1]]), theme = MEDIAN_THEMES[Math.abs(Math.round(cx / 90) * 3 + Math.round(cz / 90) * 5) % MEDIAN_THEMES.length], hPts = [], sPts = []; G.L = 8;
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(p[0], p[1])), [])) { const a = A[i], b = A[j], c = A[k]; (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0 ? G.tri(a, c, b, C.bed) : G.tri(a, b, c, C.bed); }
      G.L = 7; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], y = (v, o) => [v[0], Y(v[0], v[1], o), v[1]]; G.quad(y(q, D), y(p, D), y(p, .34), y(q, .34), C.kerb); const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1.5) continue;
        const tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l, nx = tz, nz = -tx, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, sgn = inside(Q, mx + nx * .35, mz + nz * .35) ? 1 : inside(Q, mx - nx * .35, mz - nz * .35) ? -1 : 0; if (!sgn) continue;
        const inx = nx * sgn, inz = nz * sgn, ang = Math.atan2(tx, tz), span = (x, z) => { let w = .5; for (const d of [.8, 1.2, 1.7, 2.3, 3.0]) { if (!inside(Q, x + inx * d, z + inz * d)) return w; w = d + .25; } return w; };
        for (let t = 1.05; t < l - .85; t += 1.75) { const x = p[0] + tx * t, z = p[1] + tz * t, w = span(x, z), off = w < 2.0 ? w * .5 : .68, ix = x + inx * off, iz = z + inz * off; if (w >= .75 && inside(Q, ix + tx * .48, iz + tz * .48) && inside(Q, ix - tx * .48, iz - tz * .48) && !hPts.some(o => Math.hypot(o[0] - ix, o[1] - iz) < 1.35)) { hPts.push([ix, iz]); ch.hedges.push([ix, Y(ix, iz, .29), iz, ang, .9]); } }
        for (let t = 1.1; t < l - .7; t += 2.05) { const x = p[0] + tx * t, z = p[1] + tz * t, w = span(x, z), off = w < 2.0 ? w * .5 : Math.min(1.25, w * .52), ix = x + inx * off, iz = z + inz * off; if (w >= .65 && inside(Q, ix, iz) && !sPts.some(o => Math.hypot(o[0] - ix, o[1] - iz) < 1.65)) { sPts.push([ix, iz]); ch.shrubs.push([ix, Y(ix, iz, .31), iz, R() * 6.28, .86 + R() * .26, theme[R() < .72 ? 0 : 1]]); } } } }
    ch.signals = []; ch.stops = [];
    for (const [k, X, Z] of ch.region.p) { const x = X / 10, z = Z / 10; if (!inn(x, z) || (k !== 'z' && k !== 'b')) continue; if (k === 'z' && this.lights?.list.some(J => Math.hypot(J.x - x, J.z - z) < J.r + 16)) continue; const n = this.nearestRoad(x, z), r = n?.r; if (!r || n.d > (k === 'b' ? 14 : 4)) continue; const ux = Math.sin(n.a), uz = Math.cos(n.a);
      if (k === 'b') { const e = (x - n.x) * -uz + (z - n.z) * ux > 0 ? 1 : -1, q = r.w / 2 + .6; continue; }
      const band = (u, v, lu, lv) => { const V = (p, q) => { const X = n.x + ux * p - uz * q, Z = n.z + uz * p + ux * q; return [X, Y(X, Z, .17), Z]; }; G.L = 5; G.quad(V(u, v + lv), V(u + lu, v + lv), V(u + lu, v), V(u, v), C.white); };
      if (r.w > 4.5) for (let v = -r.w / 2 + .5; v < r.w / 2 - .5; v += .95) band(-1.5, v, 3, .48); }
    for (const a of this.lights?.at.get('z' + ch.k) || []) { // junctions with lights: a zebra on every arm, a stop line where traffic comes in
      const w = a.r.w, band = (u, v, lu, lv) => { const V = (p, q) => { const X = a.zebra[0] + a.dx * p - a.dz * q, Z = a.zebra[1] + a.dz * p + a.dx * q; return [X, Y(X, Z, .17), Z]; }; G.L = 5; G.quad(V(u, v + lv), V(u + lu, v + lv), V(u + lu, v), V(u, v), C.white); }; for (let v = -w / 2 + .5; v < w / 2 - .5; v += .95) band(-1.5, v, 3, .48); if (a.in) band(-2.9, a.r.o ? -w / 2 + .3 : .1, .34, a.r.o ? w - .6 : w / 2 - .4);
    }
    for (const a of this.lights?.at.get(ch.k) || []) ch.signals.push([a.pole[0], 0, a.pole[1], a.a + Math.PI, 1, null, a]);
  }

  // ---------- houses ----------
  house(ch, x, z, w, d, a, code, full, part) { // a real footprint; wide ones in the dense streets are rows of narrow town houses
    if (!part && this.vt3dTaken(x, z, Math.min(1.6, Math.min(w, d) * 0.35))) return;
    if (!part) {
      const nr = this.nearestRoad(x, z, true);
      if (nr && nr.d < nr.r.w / 2 + d / 2 + 8) {
        const dot = (nr.x - x) * Math.sin(a) + (nr.z - z) * Math.cos(a);
        if (dot < -0.35 * Math.hypot(nr.x - x, nr.z - z)) a += Math.PI;
      }
      const sfx = Math.sin(a), sfz = Math.cos(a);
      for (let step = 0; step < 3; step++) {
        const fx0 = x + sfx * (d / 2 + 0.35), fz0 = z + sfz * (d / 2 + 0.35);
        if (!this.lane(fx0, fz0, 0.55)) break;
        const bx0 = x - sfx * (d / 2 + 0.65), bz0 = z - sfz * (d / 2 + 0.65);
        if (this.lane(bx0, bz0, 0.3)) break;
        x -= sfx * 0.65; z -= sfz * 0.65;
      }
    }
    let n = code & 15; if (this.cable && z < -770) n = this.cable.under(n, x, z, this.height(x, z), Math.max(w, d) / 2); const roofC = code >> 4, R = rng((x * 73 | 0) ^ (z * 179 | 0)), pick = q => q[R() * q.length | 0], fx = Math.sin(a), fz = Math.cos(a), rx = fz, rz = -fx, P = (u, y, v) => [x + rx * u + fx * v, y, z + rz * u + fz * v], W = w / 2, D = d / 2;
    if (full && !part && w > 7.6 && d > 6 && n < 7 && this.coverAt(x, z)[0] === 0) { const k = Math.min(9, Math.round(w / (4.3 + R() * 1.4))), u = w / k; for (let i = 0; i < k; i++) { const o = -W + u * (i + .5), m = n + (R() < .16 ? 1 : 0); this.house(ch, x + rx * o, z + rz * o, u - .02, d, a, m + (roofC << 4), true, true); } return; }
    const q0 = P(-W, 0, D), q1 = P(W, 0, -D), gd = (u, v) => { const q = P(u, 0, v); return this.height(q[0], q[2]); }, hs = [-1, -.5, 0, .5, 1].map(e => { const q = P(e * W, 0, D + .5); return Math.max(gd(e * W, D + .1), gd(e * W, D + 1.3), gd(e * W, D + .5) + this.up(q[0], q[2])); }), h0 = Math.max(...hs), h1 = Math.max(gd(-W, -D), gd(W, -D)), up = this.hill(x + fx * D, z + fz * D), hi = Math.max(h0, up ? Math.min(h1, h0 + .9) : h0, h1 - n * 3.4 + 2.6) + (up ? .34 : this.sill(x + fx * (D + .4), z + fz * (D + .4))), y0 = Math.min(...hs, gd(-W, -D), gd(W, -D)) - .5, fh = 3.4, /* the floor lies above the street all along the front, so on a hill the house stands on a plinth and the door is never buried */ top = hi + n * fh, col = pick(WALL), bare = pick(FLAT).map(v => Math.min(1, v * 1.2)), side = R() < .55 ? col : bare, bays = Math.max(1, Math.round(w / 3.1)), front = pick(['door', 'window', 'iron', 'door', 'glass', 'shutter']), T = R(), S = full ? ch.far : ch.lod, V = k => new View(S, LAYER[k]), G = V('plain'), deep = Math.max(1, Math.round(d / 4.5));
    const tileC = pick(TILE), kind = roofC === 1 ? 'tile' : roofC ? 'sheet' : n === 1 ? (T < .22 ? 'tile' : T < .86 ? 'sheet' : 'flat') : T < .1 ? 'tile' : T < .42 ? 'sheet' : 'flat', rc = roofC === 1 ? tileC : roofC === 2 ? rgb('#4f7fb0') : roofC === 3 ? rgb('#5b8a72') : roofC === 4 ? rgb('#6e6a66') : kind === 'tile' ? tileC : kind === 'sheet' ? pick(SHEET) : pick(FLAT);
    if (!full) {
      V(front).quad(P(-W, y0, D), P(W, y0, D), P(W, top, D), P(-W, top, D), col, bays, n); G.quad(P(W, y0, D), P(W, y0, -D), P(W, top, -D), P(W, top, D), side); G.quad(P(-W, y0, -D), P(-W, y0, D), P(-W, top, D), P(-W, top, -D), side); V('side').quad(P(W, y0, -D), P(-W, y0, -D), P(-W, top, -D), P(W, top, -D), side, bays, n);
      if (kind === 'tile') { const r = Math.min(1.1 + w * .16, 3); G.quad(P(W, top, D), P(W, top, -D), P(0, top + r, -D), P(0, top + r, D), rc); G.quad(P(-W, top, -D), P(-W, top, D), P(0, top + r, D), P(0, top + r, -D), rc); } else G.quad(P(-W, top, D), P(W, top, D), P(W, top, -D), P(-W, top, -D), rc); return;
    }
    if (hi - y0 > .75) G.quad(P(-W, y0, D), P(W, y0, D), P(W, hi, D), P(-W, hi, D), rgb('#a89c8a')); const small = !this.broad(x + fx * D, z + fz * D), bal = small ? .16 : 1; this.stoop(ch, (u, v) => [x + fx * (D + v) + rx * u, z + fz * (D + v) + rz * u], -W, W, a, hi); const street = this.nearShop(x + fx * (D + 3), z + fz * (D + 3)), shop = street ? pick(['shop', 'open', 'open', 'iron']) : pick(['iron', 'iron', 'shop', 'door']);
    V(shop).quad(P(-W, hi, D), P(W, hi, D), P(W, hi + fh, D), P(-W, hi + fh, D), col, shop === 'iron' || shop === 'door' ? bays : Math.max(1, Math.round(w / 5)), 1); if (n > 1) V(front).quad(P(-W, hi + fh, D), P(W, hi + fh, D), P(W, top, D), P(-W, top, D), col, bays, n - 1);
    const sd = V('side'); sd.quad(P(W, y0, D), P(W, y0, -D), P(W, top, -D), P(W, top, D), side, deep, n); sd.quad(P(-W, y0, -D), P(-W, y0, D), P(-W, top, D), P(-W, top, -D), side, deep, n); sd.quad(P(W, y0, -D), P(-W, y0, -D), P(-W, top, -D), P(W, top, -D), side, bays, n);
    const N = new View(ch.near, 0), thin = new View(ch.thin, 0), fp = (v, u = 0) => [x + fx * v + rx * u, z + fz * v + rz * u], box = (v, u, y, ww, hh, dd, c, G0 = N) => { const [X, Z] = fp(v, u); G0.box(X, y, Z, ww, hh, dd, a, c, true); };
    if (kind === 'tile') { const r = Math.min(1.1 + w * .16, 3), t = V('tile'), o = small ? .1 : .35; t.quad(P(W + o, top - .12, D + o), P(W + o, top - .12, -D - o), P(0, top + r, -D - o), P(0, top + r, D + o), rc, d / 2.4, W / 2); t.quad(P(-W - o, top - .12, -D - o), P(-W - o, top - .12, D + o), P(0, top + r, D + o), P(0, top + r, -D - o), rc, d / 2.4, W / 2); G.quad(P(0, top + r, D + o), P(0, top + r, -D - o), P(W + o, top - .22, -D - o), P(W + o, top - .22, D + o), bare); G.quad(P(-W - o, top - .22, D + o), P(-W - o, top - .22, -D - o), P(0, top + r, -D - o), P(0, top + r, D + o), bare); G.tri(P(-W, top, D), P(W, top, D), P(0, top + r, D), col); G.tri(P(W, top, -D), P(-W, top, -D), P(0, top + r, -D), side); }
    else if (kind === 'sheet') { const r = .5 + d * .05, t = V('sheet'), o = small ? .12 : .5; t.quad(P(-W - .1, top + .2, D + o), P(W + .1, top + .2, D + o), P(W + .1, top + r, -D - .2), P(-W - .1, top + r, -D - .2), rc, w / 2, d / 4); t.quad(P(-W - .1, top + r - .05, -D - .2), P(W + .1, top + r - .05, -D - .2), P(W + .1, top + .15, D + o), P(-W - .1, top + .15, D + o), rc, w / 2, d / 4); for (const e of [-1, 1]) { const A = P(e * W, top, D), B = P(e * W, top, -D), C = P(e * W, top + r, -D), E = P(e * W, top + .22, D); e > 0 ? G.quad(A, B, C, E, side) : G.quad(B, A, E, C, side); } G.quad(P(W, top, -D), P(-W, top, -D), P(-W, top + r, -D), P(W, top + r, -D), side); if (n > 1) { box(D + .02, 0, top - .1, w, 1.1, .16, col); } }
    else { G.quad(P(-W, top, D), P(W, top, D), P(W, top, -D), P(-W, top, -D), rc); const hP = .85; for (const [p, q] of [[P(W, 0, D), P(W, 0, -D)], [P(W, 0, -D), P(-W, 0, -D)], [P(-W, 0, -D), P(-W, 0, D)]]) { const u = (p, y) => [p[0], y, p[2]]; G.quad(u(p, top), u(q, top), u(q, top + hP), u(p, top + hP), side); G.quad(u(q, top), u(p, top), u(p, top + hP), u(q, top + hP), side); } if (R() < .5) { G.quad(P(-W, top, D), P(W, top, D), P(W, top + hP, D), P(-W, top + hP, D), col); G.quad(P(W, top, D), P(-W, top, D), P(-W, top + hP, D), P(W, top + hP, D), col); } else for (const y of [.45, .85]) box(D - .05, 0, top + y, w, .05, .05, rgb('#c9ccc9'), thin);
      const tl = Math.min(4.2, d * .36), [bx, bz] = fp(-d * .22); G.box(bx, top, bz, w * .9, 2.6, tl, a, col); new View(S, LAYER.sheet).quad(P(-W * .95, top + 2.72, -d * .22 + tl / 2 + .3), P(W * .95, top + 2.72, -d * .22 + tl / 2 + .3), P(W * .95, top + 2.95, -d * .22 - tl / 2 - .2), P(-W * .95, top + 2.95, -d * .22 - tl / 2 - .2), pick(SHEET), w / 2, 1);
      if (R() < .75) { const [tx, tz] = fp(-d * .22 + tl / 2 + 1.0, w * .18), st = R() < .7; N.add(new THREE.CylinderGeometry(.52, .52, 1.5, 10), at(tx, top + (st ? 1.15 : .95), tz, 0, a, Math.PI / 2), st ? rgb('#d3d8da') : rgb('#3f6fa8')); for (const e of [-.45, .45]) { const [lx, lz] = fp(-d * .22 + tl / 2 + 1.0, w * .18 + e); N.box(lx, top, lz, .08, .7, .8, a, rgb('#8b9496')); } } }
    if (n > 1 && front !== 'glass') { const rail = pick([rgb('#3c4a4a'), rgb('#8b8f8d'), rgb('#e3dccd')]), solid = R() < .28; for (let q = 1; q < n; q++) { const y = hi + q * fh; box(D + bal / 2, 0, y - .14, w - .06, .16, bal, rgb('#e6dfd1')); if (solid) box(D + bal - .05, 0, y, w - .1, .8, .1, col); else { box(D + bal - .05, 0, y + .84, w - .1, .06, .06, rail, thin); box(D + bal - .05, 0, y + .1, w - .1, .04, .04, rail, thin); const k = Math.max(3, Math.round(w / .5)); for (let i = 0; i <= k; i++) box(D + bal - .05, -W + .08 + (w - .16) * i / k, y, .03, .85, .03, rail, thin); } if (R() < .45) box(D + .3, W * (R() < .5 ? -.62 : .62), y + 1.9, .8, .3, .32, rgb('#e9e9e4')); if (R() < .3 && !small) { const u = (R() - .5) * w * .6; box(D + .85, u, y + .84, .5, .22, .26, rgb('#8a5a3c')); N.add(new THREE.IcosahedronGeometry(.27, 0), at(fp(D + .85, u)[0], y + 1.2, fp(D + .85, u)[1]), rgb(R() < .5 ? '#5f9440' : '#c9567f')); } } }
    else if (n > 1) for (let q = 1; q <= n; q++) box(D + .06, 0, hi + q * fh - .18, w, .2, .18, rgb('#e9e6df'));
    if (full && street) { const [X, Z] = fp(D + (n > 1 && front !== 'glass' ? bal : .05), W * (.55 + (x * 7 & 3) * .08)); ch.flags.push([X, hi + fh + (n > 1 ? front !== 'glass' ? .75 : .3 : -.25), Z, a, 1]); }
    if (R() < .5) box(D + .32, W * (R() < .5 ? -.6 : .6), hi + fh * .72, .78, .5, .3, rgb('#dfe0da')); if (street) { if (R() < .62 && !ch.named?.has((x * 7 | 0) + ',' + (z * 7 | 0))) { box(D + .12, 0, hi + fh - .92, w - .25, .74, .14, pick(SIGN)); const [X, Z] = fp(D + .2); (ch.gen ||= []).push([X, hi + fh - .9, Z, a, Math.min(w - .35, 5.6), .7, (x * 31 + z * 17 | 0) & 1023]); } if (R() < .16 && !small && n > 1) box(D + .75, W * .7, hi + fh + .4, .1, 1.7, .75, pick(SIGN)); if (R() < .55 && !small) { const c = pick(AWN), c2 = c.map(v => v * .72), y = hi + fh - .17, o = 1.5; N.quad(P(-W, y - .3, D + o), P(W, y - .3, D + o), P(W, y, D), P(-W, y, D), c); N.quad(P(-W, y, D), P(W, y, D), P(W, y - .34, D + o), P(-W, y - .34, D + o), c2); N.quad(P(-W, y - .48, D + o), P(W, y - .48, D + o), P(W, y - .3, D + o), P(-W, y - .3, D + o), c2); const g = ch.gen?.at(-1), [X0, Z0] = fp(D + .2); if (g && g[0] === X0 && g[2] === Z0) { [g[0], g[2]] = fp(D + o + .02); g[1] = y - .96; g[5] = .5; } } } // under an awning the sign hangs from its front edge, where it can be read
    else if (R() < .5 && d > 7 && !small) box(D + .02, 0, hi + fh - .35, w * .92, .12, 1.5, rgb('#d8d1c3'));
    if (ch.faces && this.facing(x + fx * D, z + fz * D, fx, fz)) ch.faces.push({ x: x + fx * D, z: z + fz * D, a, w, n, hi, fh, front, shop, bays, col, bal: n > 1 ? bal : 0, flat: kind === 'flat', roof: top, d: d * .5 });
    const A = P(-W, 0, D), B = P(W, 0, D), C = P(W, 0, -D), E = P(-W, 0, -D); for (const [p, q] of [[A, B], [B, C], [C, E], [E, A]]) this.addWall(p[0], p[2], q[0], q[2], top); if (oldTown(x, z)) (ch.homes ||= []).push({ x, z, w, d, a, hi, n, col, bare: side, fh });
  }
  nearShop(x, z) { const c = this.code(x, z), d = this.code(x + 2.5, z), e = this.code(x, z + 2.5); return c === 2 || d === 2 || e === 2 || (c === 1 || d === 1 || e === 1) && oldTown(x, z); }
  building(ch, b, full) {
    if (b.sc) return schoolHouse(this, ch, b, full);
    const Q = pairs(b, 4); if (Q.length < 3) return; let hi = -1e9, lo = 1e9, cx = 0, cz = 0, area = 0;
    for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], h = this.height(p[0], p[1]); hi = Math.max(hi, h); lo = Math.min(lo, h); cx += p[0] / Q.length; cz += p[1] / Q.length; area += (p[0] * q[1] - q[0] * p[1]) / 2; }
    if (this.vt3dTaken(cx, cz)) return;
    for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.floor(l / 4); for (let k = 1; k < m; k++) hi = Math.max(hi, this.height(p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m)); } if (this.hill(cx, cz)) hi += .34; else { let bd = 1e9, e = null; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 3) continue; const r = this.nearestRoad((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, true), d = r ? r.d - r.r.w / 2 - Math.min(l, 12) * .1 : 1e8; if (d < bd) { bd = d; e = [p, q, l]; } } if (e) { const [p, q, l] = e, s = area > 0 ? 1 : -1, ox = (q[1] - p[1]) / l * s, oz = (p[0] - q[0]) / l * s; let f = -1e9; for (let k = 0; k <= 8; k++) { const x = p[0] + (q[0] - p[0]) * k / 8 + ox * .6, z = p[1] + (q[1] - p[1]) * k / 8 + oz * .6; f = Math.max(f, this.height(x, z) + this.up(x, z)); } hi = Math.max(f, hi - 2.2) + this.sill((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } else hi += .15; } const LK = lookAt(cx, cz, b[1]), R = rng((cx * 73 | 0) ^ (cz * 179 | 0)), pick = q => q[R() * q.length | 0], fh = 3.4, f = Math.max(1, b[0]), top = hi + f * fh, big = area > 700 || f >= 8, col = LK?.col ? rgb(LK.col) : big ? pick([WALL[2], WALL[8], WALL[10], WALL[5], WALL[0]]) : pick(WALL), ty = b[3], RC = LK?.roof ?? b[2], shed = ty === 2, st = LK?.st ? LK.st : shed ? 'side' : f >= 9 ? pick(['tower', 'tower', 'glass']) : big ? pick(['glass', 'window', 'window']) : pick(['window', 'shutter', 'door', 'window']), sh = shed ? 'side' : area < 420 && hi < 60 && this.nearShop(Q[0][0], Q[0][1]) ? pick(['shop', 'open']) : pick(['door', 'window']), n = this.cable && cz < -770 ? this.cable.under(Math.max(1, Math.round(f)), cx, cz, hi, Math.sqrt(Math.abs(area)) * .6) : Math.max(1, Math.round(f)), tiled = ty > 2 || RC === 1 || (!RC && !shed && n < 3 && area < 500 && R() < .4), sheet = !tiled && (shed || RC > 1 || (area < 600 && n < 4 && R() < .6)), roof = RC === 2 ? rgb('#4f7fb0') : RC === 3 ? rgb('#5b8a72') : RC === 4 ? rgb('#6e6a66') : tiled ? pick(TILE) : sheet ? pick(SHEET) : pick(FLAT), S = full ? ch.far : ch.lod, V = k => new View(S, LAYER[k]), G = V('plain'), F = V(st), D = V(sh), homes = !ty && !b[1] && !LK && f < 7 && area < 2600;
    let long = -1; if (full && !homes) { let bd = 1e9; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 6) continue; const r = this.nearestRoad((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, true); if (r && r.d < bd) { bd = r.d; long = i; } } } // the side towards the street carries the flag
    const flat = !(Q.length === 4 && n < 4 && (tiled || sheet));
    for (let i = 0; i < Q.length; i++) {
      const p = Q[i], q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / 3.3)), U = (r, y) => [r[0], y, r[1]]; if (full) this.addWall(p[0], p[1], q[0], q[1], top);
      if (hi - lo > .3) G.quad(U(q, lo - .3), U(p, lo - .3), U(p, hi), U(q, hi), rgb('#a89c8a')); if (l < 1.6) { G.quad(U(q, hi), U(p, hi), U(p, top), U(q, top), col); continue; }
      if (!full) { F.quad(U(q, hi), U(p, hi), U(p, top), U(q, top), col, m, n); continue; }
      if (homes && l > 5) { const ox = (q[1] - p[1]) / l, oz = (p[0] - q[0]) / l, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; if (this.nearShop(mx + ox * 3, mz + oz * 3) || this.code(mx + ox * 4, mz + oz * 4) === 1) { this.fronts(ch, q, p, l, ox, oz, hi, fh, n, R, flat && area > 90); continue; } }
      if (!shed && !LK && l > 5 && ch.faces) { const ox = (q[1] - p[1]) / l, oz = (p[0] - q[0]) / l, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; if (this.facing(mx, mz, ox, oz, 45)) ch.faces.push({ x: mx, z: mz, a: Math.atan2(ox, oz), w: l, n, hi, fh, front: st, shop: sh, bays: m, col, bal: 0, flat: flat && area > 90, roof: top, d: Math.min(12, Math.sqrt(area) * .6), big: l > 8 || n > 3, own: true }); }
      if (!homes && !shed && l > 6 && i === long) { const ox = (q[1] - p[1]) / l, oz = (p[0] - q[0]) / l; ch.flags.push([(p[0] + q[0]) / 2 + ox * .06, hi + fh + .3, (p[1] + q[1]) / 2 + oz * .06, Math.atan2(ox, oz), 1.25]); }
      D.quad(U(q, hi), U(p, hi), U(p, hi + fh), U(q, hi + fh), col, m, 1); if (n > 1) F.quad(U(q, hi + fh), U(p, hi + fh), U(p, top), U(q, top), col, m, n - 1);
      if (area > 60 && !tiled) { G.quad(U(q, top), U(p, top), U(p, top + .9), U(q, top + .9), col); G.quad(U(p, top), U(q, top), U(q, top + .9), U(p, top + .9), col); }
      if (n > 1 && !shed && l > 3) { const N = new View(f >= 9 ? ch.far : ch.near, 0), ang = Math.atan2(q[1] - p[1], p[0] - q[0]), ox = -(q[1] - p[1]) / l * -.12, oz = (q[0] - p[0]) / l * -.12, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; for (let k = 1; k < n; k += f > 16 ? 2 : 1) N.box(mx + ox, hi + k * fh - .12, mz + oz, l, .18, .5, ang, rgb('#ece8de')); }
    }
    if (Q.length === 4 && (n < 4 || ty > 2) && area < 9000 && Math.abs(area) > .75 * Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]) * Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1])) { const e = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), g = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]), L = e > g ? [Q[0], Q[1]] : [Q[1], Q[2]]; const an = Math.atan2(L[1][0] - L[0][0], L[1][1] - L[0][1]), mn = Math.min(e, g), mx = Math.max(e, g), TX = V(shed || sheet ? 'sheet' : 'tile'); if (tiled || shed || sheet) { TX.roof(cx, top, cz, mn, (shed ? .6 : 1) + mn * (shed ? .1 : ty === 3 ? .55 : .24), mx, an, roof, shed || ty === 3 ? 0 : 1, .5, 3); if (ty === 4 && full) { G.box(cx, top + mn * .2, cz, mn * .6, 1.8, mx * .6, an, col); TX.roof(cx, top + mn * .2 + 1.8, cz, mn * .62, 1 + mn * .2, mx * .62, an, roof, 1, 1, 3); } if (ty === 3 && full) { const [px, pz] = [cx + Math.sin(an) * mx / 2, cz + Math.cos(an) * mx / 2]; G.box(px, hi, pz, mn * .3, top - hi + mn * .7, mn * .3, an, col); new View(S, 0).add(new THREE.ConeGeometry(mn * .22, mn * .6, 4), at(px, top + mn, pz, 0, an + .785), roof); G.box(px, top + mn * 1.3, pz, .16, 2, .16, an, rgb('#efece2')); G.box(px, top + mn * 1.3 + 1.2, pz, 1, .16, .16, an, rgb('#efece2')); } } else this.cap(G, Q, top, roof); }
    else { this.cap(G, Q, top, roof); if (full && !shed && area > 160 && inside(Q, cx, cz)) { const an = Math.atan2(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]); G.box(cx, top, cz, 5, 2.8, 6, an, col); for (let q = 0; q < Math.min(6, area / 150); q++) { const x = cx + (R() - .5) * 14, z = cz + (R() - .5) * 14; if (inside(Q, x, z)) new View(ch.near, 0).box(x, top, z, 1.4, 1.1, 1.1, an, rgb('#d3d8da')); } } }
    if (full && (LK?.n || b[1])) ch.names.push([LK?.n || b[1], cx, top + (LK?.hip ? 5 : 2.5), cz]); if (LK?.trim) this.dress(ch, Q, LK, hi, fh, n, top, col, roof, full);
  }
  dress(ch, Q, K, hi, fh, n, top, col, roof, full) { // what gives a known building its face: arcade, balconies, sun screens, cornice, tiled edge
    const trim = rgb(K.trim), N = new View(full ? ch.near : ch.lod, 0), F = new View(full ? ch.far : ch.lod, 0), T = new View(full ? ch.far : ch.lod, LAYER.tile), rail = rgb('#5d6b6b'), c = Q.length;
    if (K.hip) { const out = Q.map((p, i) => { const a = Q[(i + c - 1) % c], b = Q[(i + 1) % c], d = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[1] - u[1]) / l, (u[0] - v[0]) / l]; }, m = d(a, p), k = d(p, b), x = m[0] + k[0], z = m[1] + k[1], q = Math.max(.5, (x * x + z * z) / 2), o = r => [p[0] + x / q * r, p[1] + z / q * r]; return [o(.6), o(-3)]; }), ok = out.every(([, q]) => inside(Q, q[0], q[1])); const H = ok ? 2.7 : 0; if (ok) { for (let i = 0; i < c; i++) { const [a, a2] = out[i], [b, b2] = out[(i + 1) % c], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3) continue; T.quad([b[0], top - .1, b[1]], [a[0], top - .1, a[1]], [a2[0], top + H, a2[1]], [b2[0], top + H, b2[1]], roof, Math.max(1, Math.round(l / 3)), 1); F.quad([a[0], top - .12, a[1]], [b[0], top - .12, b[1]], [Q[(i + 1) % c][0], top - .12, Q[(i + 1) % c][1]], [Q[i][0], top - .12, Q[i][1]], trim); } this.cap(new View(full ? ch.far : ch.lod, 0), out.map(q => q[1]), top + H, roof); } }
    if (!full) return; for (let i = 0; i < c; i++) {
      const p = Q[i], q = Q[(i + 1) % c], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 4) continue; const ox = (q[1] - p[1]) / l, oz = (p[0] - q[0]) / l, ang = Math.atan2(ox, oz), P = (t, o) => [p[0] + (q[0] - p[0]) * t / l + ox * o, p[1] + (q[1] - p[1]) * t / l + oz * o], box = (G, t, o, y, w, h, d, k) => { const [x, z] = P(t, o); G.box(x, y, z, w, h, d, ang, k); }, m = Math.max(1, Math.round(l / 3.3)), w = l / m, edge = P(l / 2, 4), free = !inside(Q, edge[0], edge[1]);
      if (K.corn) { box(F, l / 2, .25, top - .5, l + .5, .3, .7, trim); box(F, l / 2, .15, hi + fh - .25, l + .2, .34, .5, trim); } if (!free) continue;
      if (K.fins) for (let k = 0; k <= m; k++) box(F, k * w, .3, hi + fh, .22, top - hi - fh, .7, trim);
      if (K.balc) for (let f = 1; f < n; f++) for (let k = 0; k < m; k++) { if (K.balc > 1 && (k + f * 0) % K.balc) continue; const t = (k + .5) * w, y = hi + f * fh; box(N, t, .55, y - .12, w * .8, .16, 1.1, trim); box(N, t, 1.06, y + .82, w * .8, .07, .07, rail); box(N, t, 1.06, y + .04, w * .8, .5, .05, K.arc ? rail : trim); for (const s of [-.4, .4]) box(N, t + s * w, 1.06, y, .06, .86, .06, rail); }
      if (K.arc && l > 7 && this.code(...P(l / 2, 1.6)) !== 1) { const h = fh - .35, a = w / 2 - .28, s = new THREE.Shape(); s.moveTo(-w / 2, 0).lineTo(-a, 0).lineTo(-a, h - a * .75 - .25).absellipse(0, h - a * .75 - .25, a, a * .75, Math.PI, 0, true).lineTo(a, 0).lineTo(w / 2, 0).lineTo(w / 2, h).lineTo(-w / 2, h).closePath(); const g = new THREE.ShapeGeometry(s, 5), back = g.clone().rotateY(Math.PI); for (let k = 0; k < m; k++) { const [x, z] = P((k + .5) * w, 1.5); N.add(g, at(x, hi, z, 0, ang), col); N.add(back, at(x - ox * .3, hi, z - oz * .3, 0, ang), col); } for (let k = 0; k <= m; k++) { box(N, k * w, 1.35, hi - .5, .56, h + .1, .36, col); const [x, z] = P(k * w, 1.35); this.addPost(x, z, .3); } box(N, l / 2, .75, hi + h - .02, l + .3, .22, 1.75, trim); }
    }
  }
  fronts(ch, q, p, l, ox, oz, hi0, fh0, n0, R, flat) { // a long street side is many narrow houses, each with its own colour, shop and balcony
    const pick = L => L[R() * L.length | 0], k = Math.max(1, Math.round(l / 4.7)), w = l / k, small = !this.broad((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), bal = small ? .16 : 1, dx = (p[0] - q[0]) / l, dz = (p[1] - q[1]) / l, a = Math.atan2(ox, oz), hilly = this.hill((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), sill = this.sill((p[0] + q[0]) / 2 + ox * .4, (p[1] + q[1]) / 2 + oz * .4), seen = ch.faces && this.facing((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, ox, oz), F = i => new View(ch.far, LAYER[i]), N = new View(ch.near, 0), thin = new View(ch.thin, 0), G = F('plain'), at2 = (t, y, v = 0) => [q[0] + dx * t + ox * v, y, q[1] + dz * t + oz * v], box = (t, y, v, ww, hh, dd, c, G0 = N) => { const A = at2(t, y, v); G0.box(A[0], y, A[2], ww, hh, dd, a, c, true); };
    for (let i = 0; i < k; i++) {
      const t0 = i * w, t1 = t0 + w, tm = t0 + w / 2, gr = [0, .25, .5, .75, 1].map(e => { const A = at2(t0 + w * e, 0, .2), B = at2(t0 + w * e, 0, 1.3); return Math.max(this.height(A[0], A[2]) + this.up(A[0], A[2]), this.height(B[0], B[2]) + this.up(B[0], B[2])); }), hi = Math.max(...gr) + (hilly ? .33 : sill), n = Math.max(1, Math.round((hi0 + n0 * fh0 - hi) / fh0)), fh = (hi0 + n0 * fh0 - hi) / n, /* on a hill every house has its own floor, just above the street */ col = pick(WALL), front = pick(['door', 'window', 'iron', 'door', 'glass', 'shutter']), shop = pick(['shop', 'open', 'open', 'iron', 'door']), top = hi + n * fh + (R() * 3 | 0) * .2, bays = Math.max(1, Math.round(w / 3.1)), trade = shop === 'shop' || shop === 'open'; { const u = n > 1 && front !== 'glass', A = at2(t0 + w * .78, hi, u ? bal : .06); ch.flags.push([A[0], hi + fh + (n > 1 ? u ? .75 : .3 : -.25), A[2], a, 1]); }
      this.stoop(ch, (u, v) => { const A = at2(tm + u, 0, v); return [A[0], A[2]]; }, -w / 2, w / 2, a, hi); F(shop).quad(at2(t0, hi), at2(t1, hi), at2(t1, hi + fh), at2(t0, hi + fh), col, trade ? 1 : bays, 1); if (n > 1) F(front).quad(at2(t0, hi + fh), at2(t1, hi + fh), at2(t1, hi + n * fh), at2(t0, hi + n * fh), col, bays, n - 1);
      G.quad(at2(t0, hi + n * fh), at2(t1, hi + n * fh), at2(t1, top + .5), at2(t0, top + .5), col); G.quad(at2(t1, hi + n * fh), at2(t0, hi + n * fh), at2(t0, top + .5), at2(t1, top + .5), col); box(tm, top + .45, .05, w - .04, .12, .3, rgb('#e9e4d8')); box(t0, hi, .02, .12, n * fh, .14, col.map(v => v * .82));
      if (n > 1 && front !== 'glass') { const rail = pick([rgb('#3c4a4a'), rgb('#8b8f8d'), rgb('#e3dccd')]), solid = R() < .3, o = bal; for (let f = 1; f < n; f++) { const y = hi + f * fh; box(tm, y - .14, o / 2, w - .1, .16, o, rgb('#e6dfd1')); if (solid) box(tm, y, o - .06, w - .16, .82, .1, col); else { box(tm, y + .84, o - .05, w - .16, .06, .06, rail, thin); const c = Math.max(4, Math.round(w / .5)); for (let j = 0; j <= c; j++) box(t0 + .1 + (w - .2) * j / c, y, o - .05, .03, .85, .03, rail, thin); } if (R() < .4) box(tm + w * (R() < .5 ? -.32 : .32), y + 1.9, .18, .8, .3, .32, rgb('#e9e9e4')); } }
      else for (let f = 1; f < n; f++) box(tm, hi + f * fh - .16, .05, w - .1, .2, .16, rgb('#e9e6df'));
      if (seen) ch.faces.push({ x: (q[0] + p[0]) / 2 + dx * (tm - l / 2), z: (q[1] + p[1]) / 2 + dz * (tm - l / 2), a, w, n, hi, fh, front, shop, bays, col, bal: n > 1 ? bal : 0, flat: flat, roof: hi + n * fh, d: 8, own: true });
      if (trade) { if (R() < .7) { box(tm, hi + fh - .92, .1, w - .3, .74, .14, pick(SIGN)); const A = at2(tm, hi + fh - .9, .18); (ch.gen ||= []).push([A[0], A[1], A[2], a, Math.min(w - .4, 5.6), .7, (A[0] * 31 + A[2] * 17 | 0) & 1023]); } if (R() < .16 && !small && n > 1) box(t0 + .4, hi + fh + .4, .6, .1, 1.7, .75, pick(SIGN)); if (R() < .6 && !small) { const c = pick(AWN), c2 = c.map(v => v * .72), y = hi + fh - .17, o = 1.5, A = at2(t0 + .05, y - .3, o), B = at2(t1 - .05, y - .3, o), C = at2(t1 - .05, y), E = at2(t0 + .05, y); N.quad(A, B, C, E, c); N.quad(E, C, at2(t1 - .05, y - .34, o), at2(t0 + .05, y - .34, o), c2); N.quad(at2(t0 + .05, y - .48, o), at2(t1 - .05, y - .48, o), B, A, c2); const g = ch.gen?.at(-1), G0 = at2(tm, 0, .18); if (g && g[0] === G0[0] && g[2] === G0[2]) { const M = at2(tm, 0, o + .02); g[0] = M[0]; g[2] = M[2]; g[1] = y - .96; g[5] = .5; } } }
    }
  }
  facing(x, z, ox, oz, reach = 24) { const q = this.nearestRoad(x, z); return !!q && q.d < q.r.w / 2 + reach && (q.r.w >= 8 || /^(trunk|primary|secondary|tertiary)/.test(q.r.k)) && (q.x - x) * ox + (q.z - z) * oz > q.d * .55; } // a front that looks onto a big street gets the full detail of mattien.js
  broad(x, z) { const q = this.nearestRoad(x, z, true); return !!q && q.d < q.r.w / 2 + 14 && (q.r.w >= 8 || /^(trunk|primary|secondary|tertiary)/.test(q.r.k)); } // awnings hang only over the bigger streets
  hill(x, z) { return this.floor(x, z) > 16 || this.slope(x, z) > .085; } // only on the roads up the mountains do houses stand on a plinth with steps; in town the door is level with the pavement
  sill(x, z) { const q = this.nearestRoad(x, z, true); return q && q.r.sw > 0 && q.d < q.r.w / 2 + q.r.sw + 7 ? .29 : .15; } // height of a floor over the land: just over the pavement, or over the alley
  stoop(ch, at2, u0, u1, a, hi) { // where the floor lies above the pavement: a plinth, and steps up to the door
    const h = u => { const p = at2(u, .45); return this.top(p[0], p[1]); }, um = (u0 + u1) / 2, d = hi - h(um); if (d < .24 || d > 4) return; const n = Math.min(6, Math.ceil(d / .2)), s = d / n, w = Math.min(u1 - u0 - .3, 2.6), N = new View(ch.near, 0), c = rgb('#c9c0b0'), g = Math.min(h(um - w / 2), h(um + w / 2), h(um)) - .15, t = Math.min(.26, 1.15 / n); for (let i = 0; i < n - 1; i++) { const q = at2(um, (i + 1) * t / 2); N.box(q[0], g, q[1], w, hi - i * s - s - g, (i + 1) * t, a, c, false); }
  }
  cap(G, Q, y, col) { for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(p[0], p[1])), [])) { const A = [Q[i][0], y, Q[i][1]], B = [Q[j][0], y, Q[j][1]], C = [Q[k][0], y, Q[k][1]]; (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]) > 0 ? G.tri(A, C, B, col) : G.tri(A, B, C, col); } }

  // ---------- plants and street furniture ----------
  built(ch, round) { // is there a house at this spot?
    const L = ch.b.map(b => pairs(b, 4)), all = [ch.h]; if (round) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = (i || j) && this.chunks.get(ch.k + i * 1000 + j); if (q?.h) { all.push(q.h); for (const b of q.b) if (Math.abs(b[4] / 10 - ch.x) < 150 && Math.abs(b[5] / 10 - ch.z) < 150) L.push(pairs(b, 4)); } } for (const h of all) for (let i = 0; i < h.length; i += 6) { const c = Math.cos(h[i + 4] / 100), s = Math.sin(h[i + 4] / 100), w = h[i + 2] / 20, d = h[i + 3] / 20; L.push([[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [h[i] / 10 + u * c + v * s, h[i + 1] / 10 - u * s + v * c])); } if (round) { const M = new Map(), K = (x, z) => (x >> 3) * 100003 + (z >> 3); for (const P of L) { const X = P.map(p => p[0]), Z = P.map(p => p[1]); for (let x = Math.min(...X) >> 3; x <= Math.max(...X) >> 3; x++) for (let z = Math.min(...Z) >> 3; z <= Math.max(...Z) >> 3; z++) { const k = x * 100003 + z; (M.get(k) || M.set(k, []).get(k)).push(P); } } return (x, z) => !!M.get(K(x, z))?.some(P => inside(P, x, z)); } return (x, z) => L.some(P => Math.abs(P[0][0] - x) < 90 && Math.abs(P[0][1] - z) < 90 && inside(P, x, z));
  }
  mask(ch) {
    const c = this.mc ??= Object.assign(document.createElement('canvas'), { width: 240, height: 240 }), g = this.mg ??= c.getContext('2d', { willReadFrequently: true }), ox = ch.x0 - 10, oz = ch.z0 - 10; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 240); g.setTransform(1, 0, 0, 1, -ox, -oz); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#f00';
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [r, s] of this.roadAt.get(ch.k + i * 1000 + j) || []) { const a = r.fine[s], b = r.fine[s + 1]; if (Math.abs(a[0] - ch.x0 - 110) > 135 || Math.abs(a[1] - ch.z0 - 110) > 135) continue; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = r.w + .9; g.stroke(); }
    const poly = P => { g.beginPath(); P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](x, z)); g.closePath(); g.fill(); g.lineWidth = 1.4; g.stroke(); };
    for (const b of ch.b) poly(pairs(b, 4)); for (const s of this.sites) if (s.p) poly(pairs(s.p)); const h = ch.h; for (let i = 0; i < h.length; i += 6) { g.save(); g.translate(h[i] / 10, h[i + 1] / 10); g.rotate(-h[i + 4] / 100); const w = h[i + 2] / 10 + 1, d = h[i + 3] / 10 + 1; g.fillRect(-w / 2, -d / 2, w, d); g.restore(); }
    for (const a of ch.region.a) if (['water', 'swimming_pool', 'pitch', 'stadium', 'pier'].includes(a[0])) poly(pairs(a, 2));
    const d = g.getImageData(0, 0, 240, 240).data; return (x, z) => { const i = x - ox | 0, j = z - oz | 0; return i < 0 || j < 0 || i > 239 || j > 239 || d[(j * 240 + i) * 4] > 60; };
  }
  seats(ch, drinks, R) { // a low plastic table and a few stools beside a pavement drinks stall, never on the carriageway
    for (const [x, , z, a] of drinks) { const rx = Math.cos(a), rz = -Math.sin(a), sd = R() < .5 ? 1 : -1, c = ['#c8302a', '#2c62ad', '#2f8a58'][R() * 3 | 0]; for (const e of [sd, -sd]) { const X = x + rx * e * 1.85, Z = z + rz * e * 1.85, ok = (px, pz) => this.code(px, pz) === 2 && !this.lane(px, pz, .4) && !this.resolve({ x: px, z: pz }, .24) && !inGate(px, pz, .5); if (!ok(X, Z)) continue; this.movable('nhua', X, Z, a + R() * .3, c, .34, undefined, ch); for (const t of [.2, 1.9, 3.5, 5]) { const px = X + Math.sin(t + a) * .68, pz = Z + Math.cos(t + a) * .68; if (R() < .85 && ok(px, pz)) this.movable('deo', px, pz, R() * 6, c, .15, undefined, ch); } break; } } }
  instance(ch, geo, list, reach, shadow = true, mat = M.sharedMaterial) {
    if (!list.length) return;
    const vp = this.K?.vtPlants;
    if (vp && mat === M.leaves && (geo === this.K.palm || geo === this.K.tree) && Object.keys(vp.geos).length) {
      const palette = geo === this.K.palm ? VT_PALMS : VT_TREES;
      const buckets = palette.map(p => ({ ...p, list: [] }));
      for (const q of list) { const bi = Math.abs(Math.floor(q[0] * 13 + q[2] * 7)) % buckets.length; const b = buckets[bi]; b.list.push([q[0], q[1], q[2], q[3], q[4] * b.s]); }
      let first = null;
      for (const b of buckets) { const g = vp.geos[b.id]; if (!g || !b.list.length) continue; const m = new THREE.InstancedMesh(g, vp.mat, b.list.length); b.list.forEach((q, i) => m.setMatrixAt(i, at(q[0], q[1], q[2], 0, q[3], 0, q[4]))); m.castShadow = shadow; m.customDepthMaterial = vp.depth; m.computeBoundingSphere(); this.root.add(m); ch.inst.push({ o: m, d: reach, n: b.list.length }); first ||= m; }
      return first;
    }
    const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { m.setMatrixAt(i, at(q[0], q[1], q[2], 0, q[3], 0, q[4])); if (q[5]) m.setColorAt(i, new THREE.Color(q[5])); }); m.castShadow = shadow; m.computeBoundingSphere(); this.root.add(m); ch.inst.push({ o: m, d: reach, n: list.length }); return m;
  }
  forest(ch) { // trees where the picture from above shows them, visible from afar
    const R = rng(ch.k * 7 + 3), L = [], busy = this.mask(ch), g = this.g, i0 = Math.round((ch.x0 - g.x) / g.s), j0 = Math.round((ch.z0 - g.z) / g.s), n = CHUNK / g.s, open = ch.region.a.filter(a => ['golf_course', 'pitch', 'field', 'playground', 'stadium'].includes(a[0])).map(a => a.P ??= pairs(a, 2)), cap = this.low ? 190 : 420;
    const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [k, v] = this.cover(i0 + i, j0 + j); if (k >= 3 && k < 6 && v > 2) cells.push([i, j, k, v]); } const per = Math.min(5, cap / (cells.length || 1));
    for (const [i, j, k, v] of cells) { const want = per * (k === 5 ? 1.1 : k === 4 ? .82 : .45); for (let q = 0; q < want; q++) { if (R() > want - q) continue; const x = ch.x0 + (i - .5 + R()) * g.s, z = ch.z0 + (j - .5 + R()) * g.s, h = this.height(x, z), u = R(); if (this.ck(x, z) !== ch.k || h < .5 || busy(x, z) || busy(x + 2, z) || busy(x - 2, z) || busy(x, z + 2) || busy(x, z - 2) || (open.length && R() < .88 && open.some(P => inside(P, x, z))) || this.sites.some(s => s.clear && Math.hypot(s.x - x, s.z - z) < s.clear)) continue; L.push([x, h - .15, z, R() * 6.28, (h > 14 ? .68 : .60) + u * .65, u < .3 ? '#6f8f4a' : u < .65 ? '#5d8040' : '#86994f']); } }
    for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } /* mixed, so that leaving some out thins the wood evenly */ this.kit();
    const vp = this.K.vtPlants;
    if (vp && Object.keys(vp.geos).length) {
      const fPal = [{ id: 'bang', s: .74 }, { id: 'me', s: .78 }, { id: 'sao', s: .56 }, { id: 'philao', s: .76 }, { id: 'bangdl', s: .82 }, { id: 'muong', s: .74 }, { id: 'su', s: .86 }, { id: 'phuong', s: .72 }];
      const buckets = fPal.map(p => ({ ...p, list: [] }));
      for (const q of L) { const bi = Math.abs(Math.floor(q[0] * 11 + q[2] * 19)) % buckets.length; buckets[bi].list.push([q[0], q[1], q[2], q[3], q[4] * buckets[bi].s]); }
      for (const b of buckets) { const g = vp.geos[b.id]; if (!g || !b.list.length) continue; const m = new THREE.InstancedMesh(g, vp.mat, b.list.length); b.list.forEach((q, i) => m.setMatrixAt(i, at(q[0], q[1], q[2], 0, q[3], 0, q[4]))); m.castShadow = true; m.customDepthMaterial = vp.depth; m.computeBoundingSphere(); this.root.add(m); ch.inst.push({ o: m, d: 9e9, n: b.list.length }); }
    } else this.instance(ch, this.K.bush, L, 9e9, true, M.leaves);
    ch.bush = L;
  }
  props(ch) { // sculptures, fountains, benches and toilets of the parks
    const K = this.K, near = k => ch.region.p.filter(q => q[0] === k && this.ck(q[1] / 10, q[2] / 10) === ch.k && !this.sites.some(s => s.clear && Math.hypot(s.x - q[1] / 10, s.z - q[2] / 10) < s.clear)), put = (q, s, r) => { const x = q[1] / 10, z = q[2] / 10; this.addPost(x, z, r); return [x, this.top(x, z) - .04, z, (q[1] * 7 + q[2]) % 6, s]; };
    near('a').forEach((q, i) => this.instance(ch, K.art[Math.abs(q[1] + q[2]) % K.art.length], [put(q, 1, 1)], 340)); for (const q of near('f')) { const r = Math.max(2, Math.min(9, (q[3] || 30) / 10)); this.instance(ch, K.fountain, [put(q, r / 4, r + .1)], 420); }
    this.instance(ch, K.wc, near('w').map(q => { const o = put(q, 1, 2.3), r = this.nearestRoad(o[0], o[2], true); o[3] = Math.atan2(r.x - o[0], r.z - o[2]); return o; }), 260); ch.benches = ch.benches.filter(b => this.code(b[0], b[2]) !== 1 && !this.lane(b[0], b[2], 1.35) && !this.resolve({ x: b[0], z: b[2] }, .65) && !this.sites.some(s => s.clear && Math.hypot(s.x - b[0], s.z - b[2]) < s.clear)); for (const b of ch.benches) { b[1] = this.top(b[0], b[2]); this.addPost(b[0], b[2], .5); } this.instance(ch, K.bench, ch.benches, 150);
  }
  get carMat() { return M.vehicleMaterial; } get leafMat() { return M.leaves; }
  kit() { return this.K ??= { palm: M.palmGeometry(), tree: M.treeGeometry(), bush: M.bushGeometry(), bushFar: M.bushFarGeometry(), lamp: M.lampGeometry(), so: M.parkedBikeGeometry('so'), ga: M.parkedBikeGeometry('ga'), con: M.parkedBikeGeometry('con'), nho: M.parkedCarGeometry(), suv: M.parkedCarGeometry('suv'), ...Object.fromEntries(['cub', 'evo', 'dapdien'].map(k => [k, M.parkedBikeGeometry(k)])), ...Object.fromEntries(['xichlo', 'xedien', 'bagac', 'vf3', 'vf8'].map(k => [k, M.parkedCarGeometry(k)])), umb: M.umbrellaGeometry(), pole: poleGeometry(), signal: signalGeometry(), stop: busStopGeometry(), tank: tankGeometry(), hedge: M.medianHedgeGeometry(), shrub: M.medianBloomGeometry(), vending: M.vendingGeometry(), drinkStall: M.drinkStallGeometry(), art: M.artGeometries(), fountain: M.fountainGeometry(), wc: M.kioskGeometry(), bench: M.benchGeometry(), vtPlants: vt3dPlants(), vtVeh: vt3dVehicles() }; }
  plants(ch) {
    const busy = this.mask(ch), home = this.built(ch, true), R = rng(ch.k), palms = [], trees = [], lamps = [], parked = ch.parked = [], umb = [], K = this.kit(), put = (L, x, z, s) => { if (sand(x, z) || inGate(x, z, .5) || this.sites.some(q => q.clear && Math.hypot(q.x - x, q.z - z) < q.clear)) return; const y = this.height(x, z); L.push([x, y - .05, z, R() * 6.28, s]); this.addPost(x, z, .2); };
    for (const a of ch.region.a) {
      const den = { park: 145, garden: 125, beach: 280, golf_course: 1200 }[a[0]]; if (!den) continue; const P = a.P ??= pairs(a, 2), X = P.map(p => p[0]), Z = P.map(p => p[1]), x0 = Math.max(ch.x0, Math.min(...X)), x1 = Math.min(ch.x0 + CHUNK, Math.max(...X)), z0 = Math.max(ch.z0, Math.min(...Z)), z1 = Math.min(ch.z0 + CHUNK, Math.max(...Z)); if (x1 <= x0 || z1 <= z0) continue;
      const n = Math.min(360, (x1 - x0) * (z1 - z0) / den); for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), h = this.height(x, z); if (h > 13 || !inside(P, x, z) || busy(x, z)) continue; if (a[0] === 'beach') { if (h > 1.5) put(palms, x, z, .85 + R() * .4); else if (h > .5 && !sand(x, z)) umb.push([x, h, z, R() * 6.28, 1]); } else if (h > .8) put(R() < (h < 4 && x < 60 && x > -420 ? .75 : .2) ? palms : trees, x, z, .8 + R() * .5); }
    }
    { const g = this.g, i0 = Math.round((ch.x0 - g.x) / g.s), j0 = Math.round((ch.z0 - g.z) / g.s), n = CHUNK / g.s; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [k, v] = this.cover(i0 + i, j0 + j); if ((k !== 0 && k !== 6) || v < 2 || R() > v * .38) continue; const x = ch.x0 + (i - .5 + R()) * g.s, z = ch.z0 + (j - .5 + R()) * g.s, h = this.height(x, z); if (this.ck(x, z) === ch.k && h > .8 && !busy(x, z) && !busy(x + 1, z) && !busy(x, z + 1)) put(R() < .32 ? palms : trees, x, z, .58 + R() * .5); } }
    for (const [x, z] of schoolsOf(this, ch.k)?.t || []) if (!busy(x, z)) put(trees, x, z, .8);
    for (const [k, X, Z] of ch.region.p) if (k === 't' && this.ck(X / 10, Z / 10) === ch.k) put(trees, X / 10, Z / 10, .95);
    for (const l of ch.region.l) if (l[0] === 'tree_row') { const P = pairs(l, 1); for (let i = 0; i < P.length - 1; i++) { const n = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 7.5 | 0; for (let q = 0; q < n; q++) { const x = P[i][0] + (P[i + 1][0] - P[i][0]) * q / n, z = P[i][1] + (P[i + 1][1] - P[i][1]) * q / n; if (this.ck(x, z) === ch.k && !busy(x, z)) put(trees, x, z, .9); } } }
    const PAINTS = ['#c8232c', '#2c5da8', '#6a7480', '#e9e6de', '#3f7f6b', '#d98a1f'], clearBox = (X, Z, dx, dz, nx, nz, halfL, halfW, wantCode) => {
      if (Math.hypot(X - 17, Z - 58) < 16 || this.height(X, Z) < .55 || this.nearCross(X, Z, halfL + 7.5) || inGate(X, Z, halfL + .9) || inBend(this, X, Z, halfW + .6)) return false;
      if (Math.abs(this.floor(X + dx * halfL, Z + dz * halfL) - this.floor(X - dx * halfL, Z - dz * halfL)) > .34) return false;
      if (this.sites.some(s => s.clear && Math.hypot(s.x - X, s.z - Z) < s.clear + halfL) || this.boards?.some(b => Math.hypot(b.x - X, b.z - Z) < halfL + 3.5) || this.portals?.some(p => Math.hypot(p.x - X, p.z - Z) < halfL + 3.5)) return false;
      for (const u of [-halfL, 0, halfL]) for (const v of [-halfW, 0, halfW]) {
        const px = X + dx * u + nx * v, pz = Z + dz * u + nz * v;
        if (this.code(px, pz) !== wantCode || home(px, pz) || this.resolve({ x: px, z: pz }, .32)) return false;
        if (wantCode === 2 && this.lane(px, pz, .35)) return false;
      }
      return true;
    }, addParked = (kind, type, c, X, Y, Z, a, posts) => {
      const p = { id: `${ch.k}:${parked.length}`, parked: true, kind, type, c, x: X, y: Y, z: Z, a, posts };
      parked.push(p); if (!this.taken.has(p.id)) for (const [px, pz] of posts) this.addPost(px, pz, kind === 'car' ? .85 : .42);
    };
    // 1. Neat parallel rows of 3-5 motorbikes on wide sidewalks strictly in front of restaurants/eateries
    const eateries = [];
    for (const e of Object.values(EAT)) if (this.ck(e[0], e[1]) === ch.k) eateries.push([e[0], e[1]]);
    for (const k of ['goc-vu-sua', 'cot-dien', 'ca-duoi', 'ganh-hao', 'cay-bang']) { const e = AT[k]; if (e && this.ck(e[0], e[1]) === ch.k) eateries.push([e[0], e[1]]); }
    for (const [X, Z, k] of ch.region.n) if (k === 1 && this.ck(X / 10, Z / 10) === ch.k && eateries.length < 18 && !eateries.some(o => Math.hypot(o[0] - X / 10, o[1] - Z / 10) < 26)) eateries.push([X / 10, Z / 10]);
    for (const [ex, ez] of eateries) {
      const nr = this.nearestRoad(ex, ez, false, 1), r = nr?.r; if (!r || r.br || r.sw < 2.4 || nr.d > r.w / 2 + r.sw + 14) continue;
      const a0 = r.fine[nr.i], b0 = r.fine[nr.i + 1] || a0, sl = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, ux = (b0[0] - a0[0]) / sl, uz = (b0[1] - a0[1]) / sl, e = r.nor[nr.i], s = (ex - nr.x) * e[0] + (ez - nr.z) * e[1] >= 0 ? 1 : -1;
      const fwd = r.o ? 1 : s, tx = ux * fwd, tz = uz * fwd, sx = e[0] * s, sz = e[1] * s, bikeA = Math.atan2(-sx * .78 + tx * .62, -sz * .78 + tz * .62), bdx = Math.sin(bikeA), bdz = Math.cos(bikeA), bnx = bdz, bnz = -bdx, depth = r.w / 2 + Math.min(r.sw * .52, 1.38);
      const row = [];
      for (const m of [-2, -1, 0, 1, 2]) {
        const bx = nr.x + ux * (m * .92) + sx * depth, bz = nr.z + uz * (m * .92) + sz * depth;
        if (this.ck(bx, bz) === ch.k && !parked.some(o => Math.hypot(o.x - bx, o.z - bz) < .78) && clearBox(bx, bz, bdx, bdz, bnx, bnz, .95, .34, 2)) row.push([bx, bz]);
        else if (row.length >= 3) break; else row.length = 0;
      }
      if (row.length >= 3) for (const [bx, bz] of row) addParked('bike', ['ga', 'evo', 'so', 'ga', 'cub', 'dapdien', 'vtbike_city', 'vtbike_retro', 'vtbike_sport', 'vtbike_electric'][R() * 10 | 0], PAINTS[R() * 6 | 0], bx, this.top(bx, bz) - .02, bz, bikeA, [[bx, bz]]);
    }
    // 2. Sidewalk street trees + kerbside carriageway parking (cars & bikes flush against the kerb on asphalt, never climbing kerbs)
    for (const [r, i] of this.roadAt.get(ch.k) || []) { const main = MAIN.has(r.k); if (!r.sw || (!main && r.k !== 'residential' && r.k !== 'unclassified')) continue; const a = r.fine[i], b = r.fine[i + 1] || a, sl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / sl, uz = (b[1] - a[1]) / sl, e = r.nor[i], sea = /Quang Trung|Hạ Long|Trần Phú|Thùy Vân|3 Tháng 2/.test(r.n);
      for (const s of [-1, 1]) { const q = r.w / 2 + Math.min(.95, r.sw * .55), x = a[0] + e[0] * q * s, z = a[1] + e[1] * q * s;
        if (!busy(x, z) && this.code(x, z) === 2 && ((main && r.sw > 1.2) || r.sw > 1.35) && (i + (s > 0 ? 1 : 0)) % (sea ? 2 : main ? 2 : 4) === 0) { put(sea ? palms : trees, x, z, .72 + R() * .35); continue; }
        if (r.br || this.code(a[0] + e[0] * (r.w / 2 + .42) * s, a[1] + e[1] * (r.w / 2 + .42) * s) !== 2) continue;
        const u = R(), c = PAINTS[R() * 6 | 0], fwd = r.o ? 1 : s, dx = ux * fwd, dz = uz * fwd, nx = e[0] * s, nz = e[1] * s, ang = Math.atan2(dx, dz);
        if (u > .935 && (r.o ? r.w >= 7 : r.w >= 9)) {
          const pool = r.w >= 9 ? ['vtsedan', 'vtmpv', 'vthatch', 'vtvan', 'nho', 'suv', 'vf8', 'vtsedan', 'vthatch', 'vf3', 'xedien'] : ['vtsedan', 'vtmpv', 'vthatch', 'nho', 'suv', 'vf3', 'vf8', 'xedien'], type = pool[R() * pool.length | 0], halfW = type === 'vtvan' ? 1.05 : .92, halfL = type === 'vf3' ? 1.68 : type === 'vtvan' ? 2.7 : 2.22, k = r.w / 2 - halfW - .14, X = a[0] + nx * k, Z = a[1] + nz * k;
          if (!parked.some(o => Math.hypot(o.x - X, o.z - Z) < 6.4) && [-1.4, 0, 1.4].every(t => this.code(X + dx * t + nx * (halfW + .55), Z + dz * t + nz * (halfW + .55)) === 2) && clearBox(X, Z, dx, dz, nx, nz, halfL, halfW, 1)) addParked('car', type, c, X, this.height(X, Z) + this.up(X, Z) + .12, Z, ang, [-1.25, 0, 1.25].map(t => [X + dx * t, Z + dz * t]));
        } else if (u < (main ? .09 : .065) && r.w >= 5.8) {
          const type = ['so', 'so', 'ga', 'evo', 'con', 'cub', 'evo', 'dapdien', 'vtbike_city', 'vtbike_retro', 'vtbike_sport', 'vtbike_electric'][R() * 12 | 0], halfW = .36, halfL = 1.02, k = r.w / 2 - halfW - .12, X = a[0] + nx * k, Z = a[1] + nz * k;
          if (!parked.some(o => Math.hypot(o.x - X, o.z - Z) < 2.8) && this.code(X + nx * (halfW + .5), Z + nz * (halfW + .5)) === 2 && clearBox(X, Z, dx, dz, nx, nz, halfL, halfW, 1)) addParked('bike', type, c, X, this.height(X, Z) + this.up(X, Z) + .12, Z, ang, [[X, Z]]);
        } } }
    ch.key = null; if (parked.length && (R() < .42 || Math.hypot(ch.x - 8, ch.z - 60) < 190)) { // somebody dropped the key of one of these on the pavement nearby
      const first = this.ck(8, 60) === ch.k, ours = parked.filter(p => p.type !== 'xichlo' && !p.type.startsWith('vt')), p = ours[R() * ours.length | 0], L = this.roadAt.get(ch.k) || []; if (p) for (let q = 0; q < (first ? 260 : 24) && !ch.key; q++) { const [r, i] = L[R() * L.length | 0], a = r.fine[i], e = r.nor[i], s = R() < .5 ? 1 : -1, k = r.w / 2 + Math.min(.9, Math.max(.4, r.sw * .5)), x = a[0] + e[0] * k * s, z = a[1] + e[1] * k * s, d = Math.hypot(x - p.x, z - p.z); if (d > 18 && d < 130 && (!first || Math.abs(Math.hypot(x - 17, z - 58) - 45) < 25) && this.height(x, z) > .6 && !busy(x, z) && !parked.some(o => Math.hypot(o.x - x, o.z - z) < 3)) ch.key = { x, z, p }; } }
    ch.stood = []; for (const L of [ch.lamps, ch.poles]) for (const q of L) { [q[0], q[1]] = aside(q[0], q[1]); if (q[3]?.length) q[3] = aside(...q[3]); } for (const [x, z, a] of ch.lamps) if (this.code(x, z) !== 1) { ch.stood.push(['lamp', x, z]); ch.flags.push([x, this.top(x, z) + 3.1, z, a, .95]); const y = this.top(x, z) - .05; lamps.push([x, y, z, a + Math.PI / 2, 1]); ch.lit.push([x + Math.cos(a) * 1.7, y + 7.38, z - Math.sin(a) * 1.7]); this.addPost(x, z, .15); }
    const poles = [], dark = rgb('#1f1f21'), wires = new Geo(); for (const [x, z, a, next] of ch.poles) { if (this.code(x, z) === 1 || this.height(x, z) < .4) continue; ch.stood.push(['pole', x, z]); const y = this.top(x, z) - .05; poles.push([x, y, z, a, 1]); this.addPost(x, z, .2); if (next) { const y2 = this.top(...next) - .05, cx = Math.cos(a), cz = -Math.sin(a); for (const [o, h, sag, t] of [[-.66, 8.3, .5, .018], [0, 8.3, .55, .018], [.66, 8.3, .5, .018], [-.25, 6.6, .75, .05], [.2, 6.45, .95, .035], [0, 6.1, 1.1, .06]]) wire(wires, [x + cx * o, y + h, z + cz * o], [next[0] + cx * o, y2 + h, next[1] + cz * o], sag, t, dark); } }
    ch.mWire = this.mesh(ch, wires, M.sharedMaterial, false); if (ch.mWire) { ch.mWire.receiveShadow = false; ch.inst.push({ o: ch.mWire, d: 60 }); }
    ch.signals = ch.signals.filter(q => !this.lane(q[0], q[2], .3)); ch.stops = ch.stops.filter(q => !this.lane(q[0], q[2], .3)); for (const L of [ch.signals, ch.stops]) for (const q of L) { [q[0], q[2]] = aside(q[0], q[2]); q[1] = this.top(q[0], q[2]) - .05; this.addPost(q[0], q[2], .15); } this.instance(ch, K.pole, poles, 230); for (const a of this.lights?.at.get(ch.k) || []) a.pole[3] = null; for (const q of ch.signals) q[6].pole[3] = q; this.instance(ch, K.signal, ch.signals, 260); this.instance(ch, K.stop, ch.stops, 160); this.instance(ch, K.hedge, ch.hedges || [], 170, false, M.leaves); this.instance(ch, K.shrub, ch.shrubs || [], 170, false, M.flowerMaterial());
    const machines = ch.vends = [], drinks = ch.drinkStalls = []; for (const [r, i] of this.roadAt.get(ch.k) || []) { if (r.sw < 1.2) continue; const roll = R(); if (roll > (MAIN.has(r.k) ? .16 : .07)) continue; const s = R() < .5 ? 1 : -1, q = r.w / 2 + Math.max(.7, r.sw * .58), x = r.fine[i][0] + r.nor[i][0] * q * s, z = r.fine[i][1] + r.nor[i][1] * q * s; if (this.code(x, z) !== 2 || busy(x, z) || inGate(x, z, .6) || Math.hypot(x - 17, z - 58) < 9 || this.boards?.some(b => Math.hypot(b.x - x, b.z - z) < 10) || parked.some(o => Math.hypot(o.x - x, o.z - z) < 2.2) || machines.some(o => Math.hypot(o[0] - x, o[2] - z) < 120) || drinks.some(o => Math.hypot(o[0] - x, o[2] - z) < 100)) continue; const y = this.top(x, z), ang = Math.atan2(-r.nor[i][0] * s, -r.nor[i][1] * s); if (roll < .045) { machines.push([x, y, z, ang, 1]); this.addPost(x, z, .52); } else if (roll < .095) { drinks.push([x, y, z, ang, 1]); this.addPost(x, z, .72); } } /* carts come with their sellers: core/vn-life.js */ this.instance(ch, K.vending, machines, 220); this.instance(ch, K.drinkStall, drinks, 75); /* no further than its seller can be seen */ this.seats(ch, drinks, R);
    this.instance(ch, K.tank, ch.region.p.filter(q => q[0] === 'k' && this.ck(q[1] / 10, q[2] / 10) === ch.k).map(q => { this.addPost(q[1] / 10, q[2] / 10, q[3] / 10); return [q[1] / 10, this.height(q[1] / 10, q[2] / 10) - .2, q[2] / 10, 0, q[3] / 10]; }), 900);
    for (const q of ch.bush || []) this.addPost(q[0], q[2], .5); this.props(ch); this.leaf = M.leaves; shoreThings(this, ch);
    (ch.shades ||= []).push(...umb.map(q => [q[0], q[2]]));
    const vp = K.vtPlants;
    if (vp && Object.keys(vp.geos).length) {
      const pBuckets = VT_PALMS.map(p => ({ ...p, list: [] }));
      for (const q of palms) { const bi = Math.abs(Math.floor(q[0] * 13 + q[2] * 7)) % pBuckets.length; const b = pBuckets[bi]; b.list.push([q[0], q[1], q[2], q[3], q[4] * b.s]); }
      for (const b of pBuckets) { const g = vp.geos[b.id]; if (g && b.list.length) { const m = this.instance(ch, g, b.list, 520, true, vp.mat); if (m) m.customDepthMaterial = vp.depth; } }
      const tBuckets = VT_TREES.map(t => ({ ...t, list: [] }));
      for (const q of trees) { const bi = Math.abs(Math.floor(q[0] * 17 + q[2] * 11)) % tBuckets.length; const b = tBuckets[bi]; b.list.push([q[0], q[1], q[2], q[3], q[4] * b.s]); }
      for (const b of tBuckets) { const g = vp.geos[b.id]; if (g && b.list.length) { const m = this.instance(ch, g, b.list, 460, true, vp.mat); if (m) m.customDepthMaterial = vp.depth; } }
    } else {
      this.instance(ch, K.palm, palms, 520, true, M.leaves); this.instance(ch, K.tree, trees, 460, true, M.leaves);
    }
    this.instance(ch, K.lamp, lamps, 260, false);
    for (const k of ['so', 'ga', 'con', 'cub', 'evo', 'dapdien', 'nho', 'suv', 'vf3', 'vf8', 'xichlo', 'xedien', 'bagac']) { const L = parked.filter(p => p.type === k), m = this.instance(ch, K[k], L.map(p => [p.x, p.y, p.z, p.a, this.taken.has(p.id) ? 0 : 1, p.c]), M.CARS.some(q => q.id === k) ? 220 : 110, true, M.vehicleMaterial); L.forEach((p, i) => { p.mesh = m; p.i = i; }); }
    const vv = K.vtVeh;
    if (vv) for (const [k, g] of Object.entries(vv.geos)) { const L = parked.filter(p => p.type === k); if (!L.length) continue; const reach = k.startsWith('vtbike_') ? 110 : 240; const m = this.instance(ch, g, L.map(p => [p.x, p.y, p.z, p.a, this.taken.has(p.id) ? 0 : 1, p.c]), reach, true, vv.mat); L.forEach((p, i) => { p.mesh = m; p.i = i; }); }
    this.instance(ch, K.umb, umb, 260);
  }

  // ---------- streaming ----------
  loadRegion(k) {
    if (this.regions.has(k)) return; const e = { k, state: 'wait' }; this.regions.set(k, e);
    const row = k.split('_')[1]; this.rows ??= new Map(); let f = this.rows.get(row); if (!f) this.rows.set(row, f = fetch(`data/r${row}.json`).then(r => { if (!r.ok) throw r.status; return r.json(); })); f.then(all => { const d = all[k]; e.a = d[0].a; e.l = d[0].l; e.m = d[0].m.filter(m => !pale(m[0] / 10, m[1] / 10)); e.z = d[0].z || []; e.p = d[0].p; e.n = d[0].n; e.by = new Map(); const g = c => e.by.get(c) || e.by.set(c, { b: [], h: [] }).get(c); for (const b of d.slice(1, -1)) { let x = 0, z = 0, n = 0; for (let i = 4; i < b.length - 1; i += 2) { x += b[i]; z += b[i + 1]; n++; } g(this.ck(x / n / 10, z / n / 10)).b.push(b); } const h = d.at(-1).h; for (let i = 0; i < h.length; i += 6) g(this.ck(h[i] / 10, h[i + 1] / 10)).h.push(h[i], h[i + 1], h[i + 2], h[i + 3], h[i + 4], h[i + 5]); e.state = 'ready'; this.paint(e); { const [i, j] = k.split('_').map(Number); let n = 0; for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const q = this.regions.get((i + a) + '_' + (j + b)); if (q?.pic) setTimeout(() => q.pic && this.paint(q, [-a, -b]), 500 + 400 * n++); } } }).catch(() => { this.rows.delete(row); setTimeout(() => this.regions.delete(k), 4000); });
  }
  paint(e, edge) { // a sharp ground picture for one region; edge: only the side towards a neighbour that has just come in
    const [i, j] = e.k.split('_').map(Number), g0 = this.g, S = this.low ? 512 : 1024, X = g0.x + i * g0.r, Z = g0.z + j * g0.r, c = e.pic ? e.pic.image : document.createElement('canvas'); if (!e.pic) c.width = c.height = S; const g = c.getContext('2d'); g.save(); if (edge) { const [a, b] = edge, w = Math.ceil(24 / g0.r * S); g.beginPath(); g.rect(a > 0 ? S - w : 0, b > 0 ? S - w : 0, a ? w : S, b ? w : S); g.clip(); } g.imageSmoothingEnabled = true; const n = g0.r / g0.s; g.drawImage(this.hue, i * n, j * n, n + 1, n + 1, -S / n / 2, -S / n / 2, S + S / n, S + S / n);
    const s = S / g0.r, by = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => this.regions.get((i + a) + '_' + (j + b))); paveYards(g, [e, ...by.filter(q => q?.by)], X, Z, s, g0.r, (x, z) => this.raw(x, z)); for (const k of AREAS) if (!['wood', 'scrub', 'grass', 'grassland', 'heath', 'industrial', 'military', 'wetland', 'field', 'sandlot', 'cemetery'].includes(k)) for (const a of e.a) if (a[0] === k) { const P = a.P ??= pairs(a, 2); g.beginPath(); P.forEach(([x, z], q) => g[q ? 'lineTo' : 'moveTo']((x - X) * s, (z - Z) * s)); g.closePath(); g.fillStyle = AREA[k]; g.fill(); if (k === 'pitch') { g.strokeStyle = '#eaf2dc'; g.lineWidth = .8; g.stroke(); } }
    schoolGround(g, X, Z, s, g0.r);
    const r = rng(i * 31 + j); for (let q = 0; q < 3200; q++) { g.fillStyle = r() < .5 ? 'rgba(255,240,200,.07)' : 'rgba(50,50,20,.07)'; const w = 1 + r() * 4; g.fillRect(r() * S, r() * S, w, w); }
    g.fillStyle = '#c3b7a6'; for (const m of e.z) { g.beginPath(); for (let q = 0; q < m.length; q += 2) g[q ? 'lineTo' : 'moveTo']((m[q] / 10 - X) * s, (m[q + 1] / 10 - Z) * s); g.closePath(); g.fill(); }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#6a696b'; for (const r of this.roads) { if (FOOT.has(r.k)) continue; const p = r.pts; let on = false; for (const q of p) if (q[0] > X - 200 && q[0] < X + g0.r + 200 && q[1] > Z - 200 && q[1] < Z + g0.r + 200) { on = true; break; } if (!on) continue; g.lineWidth = Math.max(1, (r.w + .4) * s); g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - X) * s, (q[1] - Z) * s)); g.stroke(); } // so no bare earth shows through a street
    g.restore(); if (e.pic) { e.pic.needsUpdate = true; return; } const t = e.pic = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = this.groundMesh(i, j, 1, groundMaterial(t), true); m.receiveShadow = true; e.mesh = m; this.root.add(m); const f = this.farGround.get(e.k); if (f) f.visible = false;
  }
  groundMesh(i, j, step, mat, own) {
    if (own) { const o = new THREE.Group(); o.patches = ground(this, i, j).map(q => { const m = new THREE.Mesh(q.G, mat); m.receiveShadow = true; o.add(m); return { ...q, m }; }); return o; }
    const g = this.g, n = g.r / g.s / step, P = [], U = [], I = [], X = i * g.r / g.s, Z = j * g.r / g.s; for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const u = X + a * step, v = Z + b * step; P.push(g.x + u * g.s, this.H[v * g.nx + u] - (own ? 0 : .6), g.z + v * g.s); own ? U.push(a / n, 1 - b / n) : U.push((u + .5) / g.nx, 1 - (v + .5) / g.nz); if (a < n && b < n) { const k = b * (n + 1) + a; I.push(k, k + n + 1, k + 1, k + n + 2, k + 1, k + n + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return new THREE.Mesh(G, mat);
  }
  begin(low) {
    this.low = low; const { nx, nz } = this.g, c = this.hue = document.createElement('canvas'); c.width = nx; c.height = nz; const g = c.getContext('2d'), im = g.createImageData(nx, nz), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), st = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    const KIND = [[158, 148, 132], [222, 197, 148], [186, 160, 124], [146, 150, 92], [112, 126, 70], [84, 108, 56], [150, 142, 102]];
    for (let i = 0; i < nx * nz; i++) { const h = this.H[i], [k, v] = this.cover(i % nx, i / nx | 0); let q = KIND[k]; q = mix(q, [94, 118, 62], k > 2 || k === 0 ? v * .05 : 0); q = mix([96, 118, 104], q, st(-3, .3, h)); if (h > 14 && k > 1) q = mix(q, [104, 104, 66], .3); im.data.set([q[0], q[1], q[2], 255], i * 4); } g.putImageData(im, 0, 0);
    const far = document.createElement('canvas'); far.width = nx * 2; far.height = nz * 2; const f = far.getContext('2d'); f.drawImage(c, 0, 0, nx * 2, nz * 2); const P = (x, z) => [(x - this.x0) / this.g.s * 2 + 1, (z - this.z0) / this.g.s * 2 + 1]; for (const a of this.mapAreas) if (['water', 'golf_course', 'park'].includes(a[0])) { f.beginPath(); for (let i = 1; i < a.length; i += 2) f[i > 1 ? 'lineTo' : 'moveTo'](...P(a[i], a[i + 1])); f.fillStyle = AREA[a[0]] || '#86a452'; f.fill(); }
    f.strokeStyle = 'rgba(196,186,170,.55)'; f.lineWidth = 3; for (const r of this.roads) if (!FOOT.has(r.k) && r.k !== 'service') { f.beginPath(); r.pts.forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](...P(p[0], p[1]))); f.stroke(); }
    const t = new THREE.CanvasTexture(far); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshLambertMaterial({ map: t }); this.farGround = new Map(); for (const k of this.regs) { const [i, j] = k.split('_').map(Number), o = this.groundMesh(i, j, 4, m, false); this.farGround.set(k, o); this.root.add(o); }
    const T = new Geo(), v = new View(T, LAYER.glass); this.tall = this.tall.filter(([x, z]) => !(x === 772 && z === -1900 || x === 1522 && z === -3482)); /* two schools, not towers */ for (const [x, z, w, n] of this.tall) v.box(x, this.height(x, z), z, w * .78, n * 3.4 - 1, w * .78, .3, WALL[(x & 3) * 3]); this.towers = new THREE.Mesh(T.build(), this.mat); this.root.add(this.towers);
    this.sky(); this.fleet(); this.cur = null; buildLandmarks(this);
  }
  chunk(k) {
    const i = Math.floor(k / 1000), j = k % 1000, x0 = this.x0 + i * CHUNK, z0 = this.z0 + j * CHUNK, rk = Math.floor(i * CHUNK / this.g.r) + '_' + Math.floor(j * CHUNK / this.g.r), region = this.regions.get(rk); if (region?.state !== 'ready') return null;
    const d0 = region.by.get(k) || { b: [], h: [] }, d = { b: d0.b.filter(b => { let x = 0, z = 0, n = 0; for (let i = 4; i < b.length - 1; i += 2) { x += b[i]; z += b[i + 1]; n++; } x /= n * 10; z /= n * 10; return !drawn(x, z) && !inRing(x, z) && !inSchool(x, z) && !cleared(x, z) && !gone(x, z); }), h: [] }; for (let i = 0; i < d0.h.length; i += 6) if (!inRing(d0.h[i] / 10, d0.h[i + 1] / 10) && !drawn(d0.h[i] / 10, d0.h[i + 1] / 10) && !inSchool(d0.h[i] / 10, d0.h[i + 1] / 10) && !cleared(d0.h[i] / 10, d0.h[i + 1] / 10)) d.h.push(...d0.h.slice(i, i + 6)); { const t = tidy(this, k, d); d.b = t.b; d.h = t.h; } d.b = apart(d.b); d.b.push(...schoolsOf(this, k)?.b || []); const ch = { k, x0, z0, x: x0 + CHUNK / 2, z: z0 + CHUNK / 2, region, b: d.b, h: d.h, keys: new Set(), inst: [], names: [], stage: 0 }; this.chunks.set(k, ch); return ch;
  }
  mesh(ch, g, mat, cast) { if (g.empty) return null; const m = new THREE.Mesh(g.build(), mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; this.root.add(m); return m; }
  stage1(ch) { ch.lod = new Geo(); ch.road = new Geo(); for (let i = 0, h = ch.h; i < h.length; i += 6) this.house(ch, h[i] / 10, h[i + 1] / 10, h[i + 2] / 10, h[i + 3] / 10, h[i + 4] / 100, h[i + 5], false); for (const b of ch.b) this.building(ch, b, false); this.streets(ch); ch.mLod = this.mesh(ch, ch.lod, this.mat, false); ch.mRoad = this.mesh(ch, ch.road, this.roadMat, false); ch.lod = ch.road = null; this.forest(ch); ch.stage = 1; }
  *stage2(ch) { ch.flags = []; ch.mFlag = null; schoolPlans(this, ch); this.surface(ch); yield; ch.walk = new Geo(); yield* this.kerbs(ch); yield; ch.mWalk = this.mesh(ch, ch.walk, this.roadMat, false); ch.walk = null; yield; this.shopSigns(ch); yield; ch.faces = []; ch.far = new Geo(); ch.near = new Geo(); ch.thin = new Geo(); for (let i = 0, h = ch.h; i < h.length; i += 6) this.house(ch, h[i] / 10, h[i + 1] / 10, h[i + 2] / 10, h[i + 3] / 10, h[i + 4] / 100, h[i + 5], true), i % 48 === 0 && (yield); { let n = 0; for (const b of ch.b) { this.building(ch, b, true); if (++n % 6 === 0) yield; } } for (const l of ch.region.l) if (l[0] === 'pier') { const P = pairs(l, 1); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (this.ck(a[0], a[1]) === ch.k) new View(ch.far, 0).box((a[0] + b[0]) / 2, -1, (a[1] + b[1]) / 2, 4, 2.6, Math.hypot(b[0] - a[0], b[1] - a[1]), Math.atan2(b[0] - a[0], b[1] - a[1]), rgb('#a39a8c')); } } yield; this.seawall(ch); this.mapped(ch); yield; shoreWalls(this, ch); schoolYard(this, ch); yield; ch.i1 = ch.inst.length; dressWard(this, ch); yield; yield* faces(this, ch); yield; ch.mFar = this.mesh(ch, ch.far, this.mat, true); ch.mFar && (ch.mFar.visible = false); yield; ch.mNear = this.mesh(ch, ch.near, this.mat, true); ch.mNear && (ch.mNear.visible = false); ch.mThin = this.mesh(ch, ch.thin, this.mat, false); ch.mThin && (ch.mThin.visible = false); ch.far = ch.near = ch.thin = null; yield; this.plants(ch); hang(this, ch); ch.tags = ch.names.slice(0, 4).map(n => this.label(n[0], n[1], n[2], n[3], 130)); ch.stage = 2; }
  work(left) { // one block at a time, a slice per frame, so a new street never makes the picture stumble
    const J = this.job; if (!J) return; this.cur = J.ch; do { if (J.it.next().done) { this.job = null; break; } } while (left()); this.cur = null;
  }
  // The sea wall of Trần Phú: a continuous concrete parapet with a sloping apron and boulders, open only at a few stairs and jetties.
  seawall(ch) { ch.shut = this.built(ch);
    const N = new View(ch.far, 0), con = rgb('#d3cec2'), cap = rgb('#efebe0'), face = rgb('#a9a396'), dark = rgb('#8d8a82'), R = rng(ch.k + 91), top = (x, z) => this.height(x, z) + this.up(x, z) + .27;
    for (const L of KE.walls) for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; if (this.ck((ax + bx) / 2, (az + bz) / 2) !== ch.k) continue; const l = Math.hypot(bx - ax, bz - az); if (l < .05) continue; if (L.soft !== 0 && [-1.5, 1.5, 5].some(o => ch.shut((ax + bx) / 2 - (bz - az) / l * o, (az + bz) / 2 + (bx - ax) / l * o))) continue; const dx = (bx - ax) / l, dz = (bz - az) / l, nx = -dz * KE.sea, nz = dx * KE.sea, P = (t, o, y) => [ax + dx * t + nx * o, y, az + dz * t + nz * o];
      const ya = top(ax, az) + .9, yb = top(bx, bz) + .9, q = (A, B, C, D, c) => { N.quad(A, B, C, D, c); N.quad(B, A, D, C, c); }, la = Math.min(ya - 1.1, this.height(ax + nx * 3, az + nz * 3) - .3), lb = Math.min(yb - 1.1, this.height(bx + nx * 3, bz + nz * 3) - .3);
      q(P(0, -.16, ya - 1.3), P(l, -.16, yb - 1.3), P(l, -.16, yb), P(0, -.16, ya), con); q(P(0, .16, ya - 1.6), P(l, .16, yb - 1.6), P(l, .16, yb), P(0, .16, ya), face); for (const [o, h] of [[-.24, .02], [.24, .02]]) q(P(0, o, ya - .1), P(l, o, yb - .1), P(l, o, yb + h), P(0, o, ya + h), cap); q(P(0, -.24, ya + .02), P(l, -.24, yb + .02), P(l, .24, yb + .02), P(0, .24, ya + .02), cap);
      q(P(0, .16, ya - 1.0), P(l, .16, yb - 1.0), P(l, 2.6, lb), P(0, 2.6, la), face); { const [x, y, z] = P(0, 0, ya - 1.2); N.box(x, y, z, .42, 1.34, .42, Math.atan2(dx, dz), cap); }
      for (let t = R() * 2; t < l; t += 2.1) { const o = 3 + R() * 2.4, [x, , z] = P(t, o, 0), h = this.height(x, z); if (h > .9 || h < -2.5) continue; const s = .5 + R() * .55; N.add(new THREE.IcosahedronGeometry(s, 0), at(x, Math.max(h, -.5) + s * .3, z, R() * 3, R() * 3), R() < .5 ? dark : face); }
      this.addWall(ax, az, bx, bz, Math.max(ya, yb)); }
    for (const o of KE.stairs) { if (this.ck(o[0], o[1]) !== ch.k || [2, 6, 10].some(k => ch.shut(o[0] + o[2] * k, o[1] + o[3] * k))) continue; const [x, z, nx, nz, len] = o, a = Math.atan2(nx, nz), W = 3.4, y0 = top(x, z), rail = rgb('#6d7b7f'); let y = y0; for (let t = 0; t < len; t += .42) { const X = x + nx * t, Z = z + nz * t, h = this.height(X, Z); y = Math.max(y - (o[6] ? .08 : .17), h + .1); if (y < .1) break; N.box(X, y - .5, Z, W, .5, .44, a, t % .84 < .42 ? con : cap); if (Math.round(t / .42) % 6 === 0) for (const e of [-1, 1]) { N.box(X + nz * e * W / 2, y, Z - nx * e * W / 2, .07, .95, .07, a, rail); } } for (const e of [-1, 1]) { const px = x + nz * e * (W / 2 + .35), pz = z - nx * e * (W / 2 + .35); N.box(px, y0 - .4, pz, .55, 1.75, .55, a, cap); this.addPost(px, pz, .3); } if (o[5]) ch.names.push([o[5], x, y0 + 3, z]); }
  }
  // Walls, railings, hedges, stairs and rocks that people have mapped in OpenStreetMap, at their real places.
  mapped(ch) {
    const N = new View(ch.far, 0), R = rng(ch.k + 17), C = [rgb('#e6dcc4'), rgb('#bdb6a8'), rgb('#5d6f78'), rgb('#9c8f7c'), rgb('#5f8f3f')], cap = rgb('#efe9da'), rocks = [rgb('#8d8378'), rgb('#a39685'), rgb('#776f68')], near = L => { for (let i = 0; i < L.length; i += 2) if (L[i] > ch.x0 - 260 && L[i] < ch.x0 + CHUNK + 260 && L[i + 1] > ch.z0 - 260 && L[i + 1] < ch.z0 + CHUNK + 260) return true; return false; };
    const along = (L, step, f) => { for (let i = 0; i < L.length - 3; i += 2) { const [ax, az, bx, bz] = L.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step)); if (l < .1) continue; for (let k = 0; k < n; k++) { const p = [ax + (bx - ax) * k / n, az + (bz - az) * k / n], q = [ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n]; if (this.ck((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) === ch.k) f(p, q, (bx - ax) / l, (bz - az) / l); } } };
    const stone = (x, z, s) => { const h = this.height(x, z); if (h < -1.5 || this.code(x, z) === 1) return; N.add(new THREE.IcosahedronGeometry(s, 0), at(x, h + s * .15, z, R() * 3, R() * 3), rocks[R() * 3 | 0]); if (s > .8 && h > .2) this.addPost(x, z, s * .7); };
    for (const [k, h, ...L] of OSM.walls) if (near(L)) along(L, 2.4, (a, b, dx, dz) => { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, r = this.nearestRoad(mx, mz), foot = this.nearestRoad(mx, mz, true); if (r && r.d < r.r.w / 2 + 1.1 || foot && foot.d < foot.r.w / 2 + (k === 2 ? 0 : .3)) return; const g = this.height(a[0], a[1]), e = this.height(b[0], b[1]), y0 = Math.min(g, e) - .4, y1 = Math.max(g, e) + h, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(dx, dz);
      if (k === 2) { for (const y of [h * .5, h - .06]) N.box(mx, Math.max(g, e) + y - .03, mz, .05, .06, l, t, C[2]); N.box(a[0], y0, a[1], .08, y1 - y0, .08, t, C[2]); N.box(mx, y0, mz, .05, y1 - y0 - .05, .05, t, C[2]); } else { const w = k === 4 ? .8 : k === 0 ? .2 : .4; N.box(mx, y0, mz, w, y1 - y0, l + .02, t, C[k]); if (k < 2) N.box(mx, y1, mz, w + .12, .1, l + .02, t, cap); } this.addWall(a[0], a[1], b[0], b[1], y1); });
    for (const [w, rail, ...L] of OSM.steps) if (near(L)) { let n = 0; along(L, .42, (a, b, dx, dz) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, sx = dz * w / 2, sz = -dx * w / 2, t = Math.atan2(dx, dz), y = this.top(x, z) + .07, yl = this.top(x - sx, z - sz) + .07, yr = this.top(x + sx, z + sz) + .07, A = [a[0] - sx, yl, a[1] - sz], B = [a[0] + sx, yr, a[1] + sz], D = [b[0] + sx, yr, b[1] + sz], E = [b[0] - sx, yl, b[1] - sz], lo = p => [p[0], p[1] - .5, p[2]], c = n % 2 ? C[1] : cap;
        N.quad(A, B, D, E, c); N.quad(E, D, B, A, c); for (const [p, q] of [[A, B], [D, E], [B, D], [E, A]]) { N.quad(lo(p), lo(q), q, p, C[3]); N.quad(lo(q), lo(p), p, q, C[3]); } if (rail && n % 5 === 0) for (const s of [-1, 1]) { N.box(x + dz * s * w / 2, y, z - dx * s * w / 2, .06, 1, .06, t, C[2]); N.box(x + dz * s * w / 2 + dx * 1.05, y + .92, z - dx * s * w / 2 + dz * 1.05, .05, .06, 2.15, t, C[2]); } n++; }); }
    for (const [s, ...L] of OSM.rocks) if (near(L)) { const Q = []; for (let i = 0; i < L.length; i += 2) Q.push([L[i], L[i + 1]]); for (let x = ch.x0 + 2; x < ch.x0 + CHUNK; x += 4.5) for (let z = ch.z0 + 2; z < ch.z0 + CHUNK; z += 4.5) { const X = x + R() * 3 - 1.5, Z = z + R() * 3 - 1.5; if (R() < .6 && inside(Q, X, Z)) stone(X, Z, (.5 + R() ** 2 * 1.5) * s); } }
    for (const [, ...L] of OSM.cliffs) if (near(L)) along(L, 3.2, (a, b) => stone(a[0] + R() * 1.6 - .8, a[1] + R() * 1.6 - .8, .9 + R() * 1.3));
  }
  shopSigns(ch) { // signs with general words only: small private shops are not named after real ones
    const L = [], put = ch.signs = []; ch.named = new Set(); const taken = (x, z) => { for (const c of this.chunks.values()) for (const q of c.signs || []) if (Math.hypot(q[0] - x, q[1] - z) < 3.2) return true; }; /* two signs on one front lie in one plane and flicker */ for (const [X, Z, k] of ch.region.n) { const words = TRADE[k] || TRADE[0], n = words[Math.abs(X * 7 + Z * 13) % words.length];
      const x = X / 10, z = Z / 10; if (this.ck(x, z) !== ch.k || L.length > 60) continue; let best = null, bd = 24; const h = ch.h; for (let i = 0; i < h.length; i += 6) { const a = h[i + 4] / 100, D = h[i + 3] / 20, fx = h[i] / 10 + Math.sin(a) * D, fz = h[i + 1] / 10 + Math.cos(a) * D, d = Math.hypot(fx - x, fz - z); if (d < bd && h[i + 2] > 26 && !taken(fx, fz) && !ch.named.has((h[i] / 10 * 7 | 0) + ',' + (h[i + 1] / 10 * 7 | 0))) { bd = d; best = { i, a, fx, fz, w: h[i + 2] / 10 }; } }
      for (const b of ch.b) { const Q = pairs(b, 4); for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], w = Math.hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, d = Math.hypot(mx - x, mz - z); if (w < 3.4 || d >= bd || taken(mx, mz)) continue; const nx = -(q[1] - p[1]) / w, nz = (q[0] - p[0]) / w, e = inside(Q, mx + nx * .6, mz + nz * .6) ? -1 : 1; if (this.code(mx + nx * e * 3, mz + nz * e * 3) === 0 && d > 10) continue; bd = d; best = { i: -1, a: Math.atan2(nx * e, nz * e), fx: mx, fz: mz, w }; } }
      if (!best) continue; put.push([best.fx, best.fz]); if (best.i >= 0) ch.named.add((h[best.i] / 10 * 7 | 0) + ',' + (h[best.i + 1] / 10 * 7 | 0)); const { a, fx, fz } = best, w = Math.min(best.w - .2, 6.4, 2.2 + n.length * .28), H = w / 8, sx = Math.sin(a), sz = Math.cos(a), y = this.height(fx - sx, fz - sz) + 3.05 + H * .4, P = (u, v) => [fx + sx * .24 + sz * u, v, fz + sz * .24 - sx * u]; L.push({ n, k, q: [P(-w / 2, y), P(w / 2, y), P(w / 2, y + H), P(-w / 2, y + H)] });
    }
    if (L.length) { const m = ch.mSign = signBoard(L, this.low); m.matrixAutoUpdate = false; this.root.add(m); }
  }
  free(o) { if (!o) return; o.removeFromParent(); if (o.isInstancedMesh) o.dispose(); else o.geometry.dispose(); }
  strip2(ch) { this.drop(ch); this.free(ch.mFar); this.free(ch.mNear); this.free(ch.mThin); this.free(ch.mWalk); if (ch.mSign) { ch.mSign.material.map.dispose(); ch.mSign.material.dispose(); this.free(ch.mSign); } ch.surf = ch.signs = null; ch.mFar = ch.mNear = ch.mThin = ch.mWalk = ch.mSign = null; for (const q of ch.inst.splice(ch.i1)) this.free(q.o); for (const l of ch.tags) this.unlabel(l); ch.tags = []; ch.names = []; ch.stage = 1; }
  // Loads what is near (x, z) and lets go of what is far. Works within a time budget, so frames stay smooth.
  stream(x, z, view, budget) {
    const R = this.g.r, far = view.far, near = view.near; for (let i = Math.floor((x - far - this.x0) / R); i <= Math.floor((x + far - this.x0) / R); i++) for (let j = Math.floor((z - far - this.z0) / R); j <= Math.floor((z + far - this.z0) / R); j++) { const k = i + '_' + j; if (this.regs.has(k)) this.loadRegion(k); }
    const n = Math.ceil(far / CHUNK), ci = Math.floor((x - this.x0) / CHUNK), cj = Math.floor((z - this.z0) / CHUNK), want = []; let waiting = false;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { if (ci + i < 0 || cj + j < 0) continue; const k = (ci + i) * 1000 + cj + j, d = Math.hypot(this.x0 + (ci + i + .5) * CHUNK - x, this.z0 + (cj + j + .5) * CHUNK - z); if (d > far) continue; const c = this.chunks.get(k); if (!c || c.stage < 1) want.push([d + 250, k, 1]); if (d < near && (!c || c.stage < 2)) want.push([d, k, 2]); }
    want.sort((a, b) => a[0] - b[0]); const t0 = performance.now(), left = () => performance.now() - t0 < budget; let done = 0; this.work(left); if (this.job) return false; if (this.lod && !this.lod.build(x, z, left)) waiting = true;
    for (const [, k, s] of want) { const rk = Math.floor(Math.floor(k / 1000) * CHUNK / R) + '_' + Math.floor(k % 1000 * CHUNK / R); if (!this.regs.has(rk)) continue; if (done && performance.now() - t0 > budget) { waiting = true; break; } const c = this.chunks.get(k) || this.chunk(k); if (!c) { waiting = true; continue; } if (c.stage < 1) { this.stage1(c); done++; } if (s === 2 && c.stage < 2) { this.job = { ch: c, it: this.stage2(c) }; this.work(left); done++; if (this.job) { waiting = true; break; } } }
    for (const [k, c] of this.chunks) { const d = Math.hypot(c.x - x, c.z - z); if (c.stage === 2 && d > near + 110) this.strip2(c); if (d > far + 330) { for (const q of c.inst) this.free(q.o); this.free(c.mLod); this.free(c.mRoad); this.chunks.delete(k); } }
    for (const [k, r] of this.regions) if (r.state === 'ready') { const [i, j] = k.split('_').map(Number); if (Math.hypot(this.x0 + (i + .5) * R - x, this.z0 + (j + .5) * R - z) > far + 1500) { const m = r.mesh.patches[0].m.material; m.map.dispose(); m.dispose(); for (const q of r.mesh.patches) q.G.dispose(); r.mesh.removeFromParent(); this.farGround.get(k).visible = true; this.regions.delete(k); } }
    return !waiting;
  }

  label(text, x, y, z, reach = 520) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), f = '700 44px "Be Vietnam Pro", system-ui, sans-serif'; g.font = f; const w = Math.ceil(g.measureText(text).width) + 56; c.width = w; c.height = 84; g.font = f; g.fillStyle = reach > 200 ? 'rgba(16,58,74,.9)' : 'rgba(28,95,168,.85)'; g.beginPath(); g.roundRect(0, 0, w, 72, 36); g.fill(); g.beginPath(); g.moveTo(w / 2 - 10, 71); g.lineTo(w / 2, 84); g.lineTo(w / 2 + 10, 71); g.fill(); g.fillStyle = '#fff6df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 38);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, fog: false, toneMapped: false, transparent: true })), q = reach > 200 ? .00042 : .00034; s.center.set(.5, 0); s.scale.set(w * q, 84 * q, 1); s.position.set(x, y, z); s.renderOrder = 5; s.reach = reach; this.root.add(s); this.labels.push(s); return s;
  }
  unlabel(s) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); this.labels.splice(this.labels.indexOf(s), 1); }
  fleet() { const B = M.boatGeometry(), R = rng(21); this.boats = []; for (const [X, Z, r, n] of [[-430, 40, 260, 30], [-650, 0, 420, 12], [-1700, -3700, 500, 10], [600, -4300, 500, 14], [-900, 1900, 500, 6], [3400, 500, 700, 8], [2200, -5900, 500, 10], [6600, -2600, 700, 6]]) for (let i = 0; i < n; i++) { const x = X + (R() - .5) * 2 * r, z = Z + (R() - .5) * 2 * r; if (this.height(x, z) > -2.4) continue; const m = new THREE.Mesh(B, M.sharedMaterial); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; m.scale.setScalar(.7 + R() * .6); m.userData.p = R() * 6; this.root.add(m); this.boats.push(m); } }

  sky() {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3800, 64, 40), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: SUN }, t: { value: 0 }, m: AIR.moon, ni: AIR.night, du: AIR.dusk, cl: AIR.cloud, fl: AIR.flash, hz: AIR.haze, pa: AIR.pa, pb: AIR.pb, pc: AIR.pc, pg: AIR.pg, pk: AIR.pk, ve: AIR.veil, sh: AIR.show, rn: AIR.rain },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.9999,p.w);}',
      fragmentShader: `precision highp float;
      varying vec3 d;uniform vec3 s,m,hz,pa,pb,pc,pg,pk,sh;uniform float t,ni,du,cl,fl,ve,rn;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
      const mat2 ROT=mat2(.80,.60,-.60,.80);
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=ROT*p*2.03+vec2(17.3,9.2);a*=.5;}return v;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.),a=max(dot(v,s),0.);
      vec3 c=mix(mix(vec3(.66,.83,.88),vec3(1.,.85,.60),pow(a,2.8)),vec3(.24,.58,.86),smoothstep(0.,.34,y));c=mix(c,vec3(.045,.25,.64),smoothstep(.18,.96,y));
      c+=vec3(1.,.56,.24)*pow(a,7.)*.30;
      if(du>.003){vec2 hv=normalize(v.xz+1e-5),hs=normalize(s.xz+1e-5);float f=dot(hv,hs)*.5+.5,f2=f*f; /* f: 1 towards the sun, 0 at its back */
      vec3 E=mix(mix(mix(pb*.8+vec3(.16,.08,.10),pa,f2),pb,smoothstep(0.,.2+.2*f2,y)),pc,smoothstep(.16,.8,y));
      E=mix(E,mix(vec3(.93,.55,.60),pa,.3),(1.-f2)*exp(-pow((y-.17)*9.,2.))*.42);E=mix(E,vec3(.24,.28,.44),(1.-f2)*smoothstep(.13,.0,y)*.55);
      E+=pg*(pow(a,5.)*.5+pow(a,24.)*.5)+vec3(1.,.8,.5)*pow(a,90.)*.35;
      vec3 r=normalize(cross(vec3(0.,1.,0.),s)),u=cross(s,r);float q=atan(dot(v,u),dot(v,r)),ry=fbm(vec2(q*5.+3.,t*.02))*.6+n(vec2(q*13.,t*.03+7.))*.4;E+=pg*smoothstep(.42,.85,ry)*pow(a,7.)*(1.-pow(a,60.))*smoothstep(-.02,.12,s.y+.07)*.42;
      c=mix(c,E,du*.95*(1.-cl*cl*.7));}
      vec3 K=mix(vec3(.028,.050,.122),vec3(.005,.011,.042),smoothstep(0.,.6,y));c=mix(c,K,ni*(1.-du*.45*(1.-y)));
      if(ni>.05&&y>.01){vec3 q=v*195.;vec3 i=floor(q);float r=h31(i);vec3 fp=fract(q)-(.25+.5*vec3(h31(i+1.7),h31(i+3.1),h31(i+5.3)));c+=smoothstep(.9935,.9995,r)*smoothstep(.38,.02,length(fp))*(.4+.6*fract(r*913.))*(.78+.22*sin(t*2.+r*900.))*ni*smoothstep(.02,.25,y)*1.15;
        float mo=dot(v,m);c+=vec3(.92,.94,1.)*(smoothstep(.99935,.99968,mo)*(.78+.22*fbm(v.xy*65.))+pow(max(mo,0.),380.)*.18)*ni;}
      if(v.y>.015){vec2 p=v.xz/(v.y+.14)*1.65+vec2(t*.0055,t*.0022);float q=fbm(p);float hi=0.;if(du>.003){vec2 z=v.xz/(v.y+.22);z=vec2(dot(z,vec2(.8,.6)),dot(z,vec2(-.6,.8)));z=z*vec2(.9,4.6)+fbm(z*1.7)*1.1;hi=smoothstep(.45,.92,fbm(z*1.3))*du*ve*(1.-smoothstep(.45,.86,v.y));}float thr=max(smoothstep(.48-cl*.52-du*ve*.14,.76-cl*.32,q),hi*.82)*smoothstep(.015-cl*.08,.19-cl*.12,v.y);vec3 W=mix(vec3(.90,.94,.98),vec3(1.,.96,.88),.35+.65*a);if(du>.003){float o=fbm(p+s.xz*.12),under=clamp((q-o)*3.6+.44,0.,1.);W=mix(W,mix(mix(pb,pc,.35)*.82,mix(pk,vec3(1.,.93,.74),pow(a,14.)*.8)*(1.+.35*pow(a,5.)),under*(.45+.55*smoothstep(-.4,.7,dot(v,s)))),du*.92);}W=mix(W,mix(vec3(.54,.59,.64),vec3(.30,.34,.39),fbm(p*1.5)*.7+cl*.3),cl*cl)*(1.-rn*.5);W=mix(W,vec3(.045,.06,.11),ni*.93);c=mix(c,W+fl*vec3(.55,.6,.8)*(.4+n(p*2.)),thr*(.9+.1*cl));}
      c=mix(c,hz,smoothstep(.16,.0,y)*(.35+.6*max(cl*cl,ni))*(1.-du*.7*(1.-cl*cl)));c+=sh*(.10+.5*pow(1.-y,4.));
      {vec3 w=v;w.y=s.y+(v.y-s.y)*(1.+du*.12);float b=dot(normalize(w),s),k=mix(.9991,.99785,du),dk=smoothstep(k-.0001,k+.00025,b);vec3 S=mix(vec3(1.,.91,.68),mix(vec3(1.,.42,.16),vec3(1.,.86,.5),clamp((v.y-s.y)*22.+.5,0.,1.)),du);c=mix(c,S*1.25,dk*(1.-ni*.45)*(1.-cl*cl)*step(0.,v.y+.004));c+=S*pow(a,mix(210.,380.,du))*.45*(1.-ni)*(1.-cl*cl);}
      c+=(h21(gl_FragCoord.xy+fract(t)*17.)-.5)*.004;
      gl_FragColor=vec4(max(c,0.),1.);
      #include <colorspace_fragment>
      }` }));
    dome.renderOrder = -10; this.dome = dome; this.root.add(dome);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(7600, 7600, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, s: { value: SUN }, f: { value: HAZE }, d: { value: .0006 }, ni: AIR.night, du: AIR.dusk, cl: AIR.cloud, wi: AIR.wind, m: AIR.moon, pa: AIR.pa, pb: AIR.pb, pc: AIR.pc, pg: AIR.pg, sh: AIR.show, uReflMap: { value: null }, uReflMatrix: { value: new THREE.Matrix4() }, uHasRefl: { value: 0 } },
      vertexShader: 'uniform mat4 uReflMatrix;varying vec3 w;varying vec4 vReflUv;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vReflUv=uReflMatrix*p;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;varying vec4 vReflUv;uniform float t,d,ni,du,cl,wi,uHasRefl;uniform vec3 s,f,m,pa,pb,pc,pg,sh;uniform sampler2D uReflMap;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      float fp;vec2 g(vec2 p,vec2 d,float k,float v){float a=dot(p,d)*k+t*v;return d*cos(a)*(1.-smoothstep(.5,2.2,k*fp));}
      void main(){vec3 V=cameraPosition-w;float L=length(V);V/=L;vec2 p=w.xz;fp=length(fwidth(p));p+=vec2(sin(p.y*.05),cos(p.x*.045))*3.;
      vec2 q=g(p,vec2(.8,.6),.21,1.1)*.9+g(p,vec2(-.5,.86),.37,1.5)*.7+g(p,vec2(.96,-.28),.83,2.1)*.5+g(p,vec2(.2,.98),1.7,2.9)*.4+g(p,vec2(-.77,.64),3.1,3.6)*.3;
      q*=.8+wi*1.6;vec3 N=normalize(vec3(q.x*.075,1.,q.y*.075));float F=pow(1.-max(dot(N,V),0.),4.);
      vec3 skyRefl=mix(vec3(.45,.74,.86),vec3(1.,.82,.55),pow(max(dot(-V,s),0.),3.));
      if(uHasRefl>.5&&vReflUv.w>.001){vec2 ruv=vReflUv.xy/vReflUv.w+N.xz*.042;if(ruv.x>.002&&ruv.x<.998&&ruv.y>.002&&ruv.y<.998){skyRefl=mix(skyRefl,texture2D(uReflMap,ruv).rgb,.72*(1.-cl*.5));}}
      vec3 c=mix(vec3(.0,.22,.34),vec3(.02,.44,.50),N.x*2.+.5);c=mix(c,skyRefl,clamp(F,.0,.85));
      c=mix(c,mix(vec3(.10,.17,.20),vec3(.40,.46,.50),clamp(F,0.,.8)),cl*cl*.8);if(du>.003){vec3 R=reflect(-V,N);float y=abs(R.y),k=max(dot(R,s),0.),g=dot(normalize(R.xz+1e-5),normalize(s.xz+1e-5))*.5+.5;vec3 E=mix(mix(mix(pb*.8+vec3(.16,.08,.10),pa,g*g),pb,smoothstep(0.,.2+.2*g*g,y)),pc,smoothstep(.16,.8,y))+pg*pow(k,6.)*.5;c=mix(c,mix(pc*.5+vec3(.0,.03,.05),E*.92,clamp(F*1.15+.12,0.,1.)),du*.9*(1.-cl*cl*.7));}c=mix(c,vec3(.006,.020,.042)+vec3(.03,.045,.08)*clamp(F,0.,1.),ni);
      c+=mix(.75,.12,ni)*smoothstep(.62,.95,wi)*smoothstep(.55,1.1,q.x*.35+g(p,vec2(.5,.86),.53,1.9).y*.5+.35);
      vec3 H=normalize(V+s);c+=vec3(1.,.74,.42)*pow(max(dot(N,H),0.),240.)*1.6*(1.-ni)*(1.-cl*cl);if(du>.003&&cl<.98){vec2 e=normalize(-V.xz),z=normalize(s.xz+1e-5);float az=e.x*z.y-e.y*z.x,fw=max(0.,dot(e,z)),wd=mix(.10,.028,smoothstep(20.,900.,L)),b=exp(-az*az/(wd*wd))*fw,b2=exp(-az*az/(wd*wd*9.))*fw; /* the road of light on the water */
      float sc=clamp(L*.02,.5,16.);vec2 q2=vec2(dot(w.xz,vec2(-z.y,z.x))*.35,dot(w.xz,z)*1.1)/sc;vec2 i=floor(q2+vec2(sin(t*.7),t*.55)),r=fract(q2+vec2(sin(t*.7),t*.55));float sp=smoothstep(.45,1.,h(i)+.35*sin(t*3.+h(i+3.)*40.))*smoothstep(.5,.1,abs(r.y-.5));vec3 G=mix(pg,vec3(1.,.86,.58),.55);c+=G*(b*(.34+.95*sp)+b2*.16*sp+b2*.07)*du*smoothstep(-.09,.03,s.y)*(1.-cl*cl);}
      c+=sh*(.25+.5*F);H=normalize(V+m);c+=vec3(.7,.8,1.)*pow(max(dot(N,H),0.),160.)*.55*ni*(1.-cl);
      c=mix(c,f,min(.88,1.-exp(-L*L*d*d)));gl_FragColor=vec4(c,mix(.72,.97,smoothstep(4.,60.,L)));
      #include <colorspace_fragment>
      }` })); sea.renderOrder = 1; this.sea = sea; this.root.add(sea);
  }

  update(t, cam, view) {
    const up = cam.y > 70 ? Math.max(0, cam.y - Math.max(0, this.height(cam.x, cam.z)) - 50) : 0; /* seen from the air, height is distance too */ this.eye = cam; this.lod?.update(cam, view.k * (cam.y > 70 ? Math.max(.75, 1.6 - up / 260) : 1));
    this.sea.material.uniforms.t.value = t; this.dome.material.uniforms.t.value = t; this.dome.position.set(cam.x, 0, cam.z); this.sea.position.set(cam.x, 0, cam.z);
    for (const b of this.boats) { b.visible = Math.hypot(b.position.x - cam.x, b.position.z - cam.z) < 1500; if (!b.visible) continue; b.position.y = Math.sin(t * .9 + b.userData.p) * (.16 + AIR.wind.value * .3); b.rotation.z = Math.sin(t * .7 + b.userData.p) * (.05 + AIR.wind.value ** 2 * .12); b.rotation.x = Math.sin(t * .6 + b.userData.p * 2) * .03; }
    for (const r of this.spin) r.rotation.y = t * .5; for (const f of this.anim) f(t);
    const fine = cam.y > 70 ? 260 : view.near; for (const e of this.regions.values()) for (const q of e.mesh?.patches || []) { const n = Math.hypot(q.x - cam.x, q.z - cam.z) < 600 * Math.max(1, view.k), [a, l] = n ? q.near : q.far; q.G.setDrawRange(a, l); }
    for (const c of this.chunks.values()) { const d = cam.y > 70 || view.ax === undefined ? Math.hypot(c.x - cam.x, c.z - cam.z, up) : Math.min(Math.hypot(c.x - cam.x, c.z - cam.z), Math.hypot(c.x - view.ax, c.z - view.az) + 12), on = (was, r) => d < r + (was ? 14 : 0), f = c.fine = c.stage === 2 && on(c.fine, fine + 60); if (c.mFar) c.mFar.visible = f; if (c.mWalk) c.mWalk.visible = f; if (c.mSign) c.mSign.visible = f && on(c.mSign.visible, 170); if (c.mNear) c.mNear.visible = f && on(c.mNear.visible, 180); if (c.mThin) c.mThin.visible = f && on(c.mThin.visible, 140); if (c.mLod) c.mLod.visible = !f; if (c.mRoad) c.mRoad.visible = f || on(c.mRoad.visible, 380 * Math.max(1, view.k)); /* further off the ground picture shows the streets */ c.inst.forEach((q, i) => { q.o.visible = i >= c.i1 ? f && on(q.o.visible, q.d * view.k + 110) : true; if (!(i >= c.i1)) { const K = this.K, isBlob = q.o.geometry === K.bush || q.o.geometry === K.bushFar, close = d < (isBlob && q.o.geometry === K.bush ? 250 : 225) * Math.max(.7, view.k); if (isBlob) q.o.geometry = close ? K.bush : K.bushFar; q.o.castShadow = close; q.o.count = Math.ceil(q.n * (d < 330 ? 1 : d < 560 ? .6 : .34)); } }); } // a little slack, so a swaying camera never flips a block back and forth
    const dt = Math.min(.1, Math.max(0, t - (this.labT ?? t))), E = view.cam?.matrixWorldInverse.elements; this.labT = t; const row = [];
    for (const l of this.labels) { const d = l.position.distanceTo(cam), near = l.reach > 200 ? (d - 12) / 8 : d > 1 ? 1 : 0; l.far = d; l.want = view.labels ? Math.max(0, Math.min(1, (l.reach - d) / (l.reach * .25), near)) : 0; if (l.want > 0) row.push(l); else { l.show = 0; l.visible = false; } }
    row.sort((a, b) => a.far + (a.free ? 0 : 8) - b.far - (b.free ? 0 : 8)); // name plates that cover each other: the nearer stays, the other fades out, instead of both fighting for the same spot
    row.forEach((l, i) => { const p = l.position; l.free = true; if (E) { const z = -(E[2] * p.x + E[6] * p.y + E[10] * p.z + E[14]); if (z < .5) l.free = false; else { l.sx = (E[0] * p.x + E[4] * p.y + E[8] * p.z + E[12]) / z; l.sy = (E[1] * p.x + E[5] * p.y + E[9] * p.z + E[13]) / z; for (let j = 0; j < i; j++) { const m = row[j]; if (m.free && Math.abs(m.sx - l.sx) < (m.scale.x + l.scale.x) * .5 && l.sy < m.sy + m.scale.y && m.sy < l.sy + l.scale.y) { l.free = false; break; } } } } l.show = Math.max(0, Math.min(1, (l.show ?? 0) + (l.free ? 1 : -1) * dt * 4)); l.material.opacity = l.want * l.show; l.visible = l.material.opacity > .01; });
  }
}
