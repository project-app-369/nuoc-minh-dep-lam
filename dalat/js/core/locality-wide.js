// A whole district instead of one square: LocalityWorld on three levels of ground (wide 80 m, town 40 m, landmark patches 20 m),
// with terrain, streets, houses and trees built tile by tile around the traveller and dropped again behind.
// Data: data/<city>-rong.json (heights, cover, roads, water) and data/<city>-nha.bin (one 10-byte record per house).
import { DAY, lift } from '../cities/dalat/mo.js';
import { houseFronts, signMaterial } from './nha-mat-tien.js';
import { pineGeometry as pineGeometry2, pineTrunk, cherryCrown, cherryTrunk } from '../cay.js';
import * as THREE from 'three';
import { LocalityWorld } from './locality-world.js';
import { attachWindSway, multiTierCanopyGeometry, layeredShrubGeometry } from './vn-trees.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = (a, b, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const undo = q => { const h = new Float32Array(q.length); let s = 0; for (let i = 0; i < q.length; i++) { s += q[i]; h[i] = s / 10; } return h; };
const inPoly = (x, z, p) => { let k = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const zi = p[i + 1], zj = p[j + 1]; if ((zi > z) !== (zj > z) && x < (p[j] - p[i]) * (z - zi) / (zj - zi) + p[i]) k = !k; } return k; };
const TILE = 800, WOOD = 200; // terrain and street tile, tree cell (m)
const SEE = { land: 2100, road: 1150, house: 860, wood: 520 }; // how far each layer is built
const DRAWN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian', 'service']);
const ROWS = 8; // rows of the house picture, from the top: shop, windows A, windows B, plain, roof, greenhouse wall, greenhouse roof, flat roof

function houseSheets() {
  const S = 512, H = S / ROWS, make = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const a = make(), b = make(), g = a.getContext('2d'), e = b.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, S, S); e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  const box = (c, x, y, w, h, q = g) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
  // one picture is 8 m wide and one storey high: 64 px to the metre across, about 19 px up
  const win = (x, r, w, lit, frame = '#ffffff') => { const y = r * H + 15, h = 30; box('rgba(60,50,40,.22)', x - 3, y + h + 2, w + 6, 4); box(frame, x - 3, y - 3, w + 6, h + 6); box('#3d5567', x, y, w, h); box('rgba(190,214,226,.45)', x + 2, y + 2, w * .32, h - 4); box(frame, x + w / 2 - 1.5, y, 3, h); if (lit) box(lit, x, y, w, h, e); };
  // shop floor: rolling doors, a glass front, a wooden door
  box('#d8d3c8', 0, 50, S, 14); box('#6a7a80', 18, 12, 150, 52); for (let y = 15; y < 62; y += 5) box('rgba(255,255,255,.16)', 18, y, 150, 2);
  box('#33475a', 196, 14, 130, 50); box('rgba(200,220,230,.35)', 202, 18, 40, 42); box('#ffdf9e', 196, 14, 130, 50, e); box('#8a5a3a', 352, 14, 52, 50); box('#6f452b', 376, 14, 3, 50); win(430, 0, 56, '#c98f45');
  box('#b9523f', 12, 4, 162, 8); box('#3f7a68', 190, 4, 142, 9);
  for (let i = 0; i < 4; i++) { win(28 + i * 128, 1, 62, i % 3 === 1 ? '#ffcf87' : i === 2 ? '#8f6a3c' : 0); win(34 + i * 128, 2, 50, i % 2 ? '#f5bf74' : 0, '#e9e2d2'); }
  box('rgba(70,60,50,.18)', 0, H, S, 4); box('rgba(70,60,50,.18)', 0, 2 * H, S, 4); box('rgba(50,60,60,.5)', 0, 2 * H + 50, S, 2); for (let x = 0; x < S; x += 8) box('rgba(50,60,60,.42)', x, 2 * H + 50, 2, 12); // railing
  for (let x = 0; x < S; x += 16) { box('#e9e4dc', x, 4 * H, 16, H); box('rgba(0,0,0,.2)', x, 4 * H, 3, H); } for (let y = 0; y < H; y += 8) box('rgba(0,0,0,.14)', 0, 4 * H + y, S, 2); // tiles or sheet iron
  box('#e6eeec', 0, 5 * H, S, H); for (let x = 0; x < S; x += 64) box('#9aa8a6', x, 5 * H, 4, H); box('#c2cdc9', 0, 5 * H + 44, S, 20); box('#d9b45c', 0, 5 * H, S, 44, e);
  box('#f1f6f5', 0, 6 * H, S, H); for (let x = 0; x < S; x += 64) box('#bccac8', x, 6 * H, 4, H); box('#b8924a', 0, 6 * H, S, H, e);
  box('#c9c6bf', 0, 7 * H, S, H); for (let i = 0; i < 60; i++) box(i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.12)', i * 83 % S, 7 * H + i * 29 % H, 30, 8);
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  return [tex(a), tex(b)];
}

// Khasi pine of the Langbiang plateau: a tall bare trunk and a loose crown, 26 triangles.
function pineGeometry() {
  const P = [], C = [], I = [], cone = (y0, y1, r0, r1, n, c0, c1, lean = 0) => { const k = P.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 + y0; for (const [y, r, c] of [[y0, r0, c0], [y1, r1, c1]]) { P.push(Math.cos(a) * r + lean * y, y, Math.sin(a) * r); C.push(...c); } } for (let i = 0; i < n; i++) { const q = k + i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } };
  cone(-.6, 9, .3, .17, 4, [.34, .23, .17], [.42, .28, .2]);
  cone(5.6, 9.6, 2.9, .5, 6, [.13, .25, .13], [.24, .4, .2]); cone(8, 12.2, 2.3, .35, 6, [.15, .29, .14], [.29, .47, .23]); cone(10.6, 15, 1.5, 0, 5, [.18, .33, .16], [.36, .54, .27]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function cherryGeometry() {
  const P = [], C = [], N = [], put = (g, c0, c1, y0, y1) => { const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal; for (let i = 0; i < p.count; i++) { const t = clamp((p.getY(i) - y0) / (y1 - y0), 0, 1); P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c0.map((v, k) => v + (c1[k] - v) * t)); } };
  put(new THREE.CylinderGeometry(.11, .2, 2.8, 5, 1, true).translate(0, 1.3, 0), [.3, .2, .17], [.34, .24, .2], 0, 2);
  for (const [x, y, z, r] of [[0, 3.7, 0, 1.6], [1.1, 3.3, .5, 1.1], [-.9, 3.4, -.7, 1.15]]) put(new THREE.IcosahedronGeometry(r, 0).scale(1, .72, 1).translate(x, y, z), [.72, .36, .47], [1, .74, .82], 2.5, 4.8);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}

export class WideWorld extends LocalityWorld {
  _prepare(opts) {
    const D = opts.wide, w = D.wide, m = this.meta;
    this.town = { x0: m.x0, z0: m.z0, x1: m.x1, z1: m.z1, step: m.step, nx: m.nx, nz: m.nz, h: this.h };
    this.land0 = { ...w, h: undo(w.h), x1: w.x0 + w.step * (w.nx - 1), z1: w.z0 + w.step * (w.nz - 1) };
    this.patches = D.patches.map(p => ({ ...p, h: undo(p.h), x1: p.x0 + p.step * (p.nx - 1), z1: p.z0 + p.step * (p.nz - 1) }));
    this.meta = { ...m, x0: w.x0, z0: w.z0, x1: this.land0.x1, z1: this.land0.z1, step: w.step, nx: w.nx, nz: w.nz };
    // which grid answers for each 80 m square
    const nx = w.nx - 1, nz = w.nz - 1, G = this.grids = [this.land0, this.town, ...this.patches], of = this.gridOf = new Uint8Array(nx * nz);
    for (let q = 1; q < G.length; q++) { const g = G[q]; for (let j = Math.round((g.z0 - w.z0) / 80); j < Math.round((g.z1 - w.z0) / 80); j++) for (let i = Math.round((g.x0 - w.x0) / 80); i < Math.round((g.x1 - w.x0) / 80); i++) of[j * nx + i] = q; }
    this.nx1 = nx; this.nz1 = nz;
    const C = D.cover, cov = this.cover = new Uint8Array(C.nx * C.nz); for (let i = 0, k = 0; i < C.rle.length; i += 2) { cov.fill(C.rle[i], k, k + C.rle[i + 1]); k += C.rle[i + 1]; } this.cov = C;
    this.townRoads = this.roads.length; this.roads = this.roads.concat(D.roads); this.water = this.water.concat(D.water);
    this.wetCells = new Map(); // 80 m squares that touch water
    for (const q of this.water) { if (!q.p || q.p.length < 6 || q.c === 'swimming_pool') continue; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < q.p.length; i += 2) { a = Math.min(a, q.p[i]); b = Math.max(b, q.p[i]); c = Math.min(c, q.p[i + 1]); d = Math.max(d, q.p[i + 1]); } q.bb = [a, c, b, d]; for (let i = Math.floor(a / 80); i <= Math.floor(b / 80); i++) for (let j = Math.floor(c / 80); j <= Math.floor(d / 80); j++) { const k = i * 4096 + j; this.wetCells.has(k) ? this.wetCells.get(k).push(q) : this.wetCells.set(k, [q]); } }
    const I = D.houses; this.nha = { ...I, bin: new DataView(opts.houses), at: new Map(), done: new Map() }; let at = 0; for (let i = 0; i < I.ix.length; i += 3) { this.nha.at.set(I.ix[i] * 1000 + I.ix[i + 1], [at, I.ix[i + 2]]); at += I.ix[i + 2] * 11; }
    this.bld = []; this.roadLift = .1; this.treeAt = new Map(); this.built = new Map(); this.jobs = [];
    this.floraZones = opts.floraZones || []; this.decks = []; this.marks = []; this.brooks = new Map(); this.noTree = [];
    for (const q of D.streams || []) for (let i = 0; i < q.p.length - 2; i += 2) { const k = Math.floor((q.p[i] - w.x0) / TILE) * 1000 + Math.floor((q.p[i + 1] - w.z0) / TILE); this.brooks.has(k) ? this.brooks.get(k).push(q, i) : this.brooks.set(k, [q, i]); }
  }

  // ---------- ground ----------
  raw(x, z) {
    const L = this.land0, i = clamp(Math.floor((x - L.x0) / 80), 0, this.nx1 - 1), j = clamp(Math.floor((z - L.z0) / 80), 0, this.nz1 - 1), g = this.grids[this.gridOf[j * this.nx1 + i]];
    const u = clamp((x - g.x0) / g.step, 0, g.nx - 1.0001), v = clamp((z - g.z0) / g.step, 0, g.nz - 1.0001), a = u | 0, b = v | 0, fx = u - a, fz = v - b, k = b * g.nx + a, h = g.h, p = h[k + 1], q = h[k + g.nx];
    if (fx + fz < 1) return h[k] + fx * (p - h[k]) + fz * (q - h[k]); // the same two triangles as the mesh, so nothing sinks or floats
    const r = h[k + g.nx + 1]; return r + (1 - fx) * (q - r) + (1 - fz) * (p - r);
  }
  coverAt(x, z) { const C = this.cov, i = Math.floor((x - C.x0) / C.step), j = Math.floor((z - C.z0) / C.step); return i < 0 || j < 0 || i >= C.nx || j >= C.nz ? 1 : this.cover[j * C.nx + i]; }
  waterAt(x, z) { for (const q of this.wetCells.get(Math.floor(x / 80) * 4096 + Math.floor(z / 80)) || []) if (x >= q.bb[0] && x <= q.bb[2] && z >= q.bb[1] && z <= q.bb[3] && inPoly(x, z, q.p)) return q; return null; }
  inWater(x, z) { return !!this.waterAt(x, z) && !this.deckAt(x, z) && !this.nearRoad(x, z, 0); }
  // floors above the ground or the water: piers, bridges, plazas. {x, z, a, w, d, y} a turned rectangle, or {x, z, r, y}
  deckAt(x, z) { for (const q of this.decks) { const u = x - q.x, v = z - q.z; if (q.r) { if (u * u + v * v <= q.r * q.r) return q; continue; } if (Math.abs(u) > 90 || Math.abs(v) > 90) continue; const c = Math.cos(q.a || 0), s = Math.sin(q.a || 0); if (Math.abs(u * c - v * s) <= q.w / 2 && Math.abs(u * s + v * c) <= q.d / 2) return q; } return null; }
  height(x, z) { const q = this.decks.length && this.deckAt(x, z); return q ? q.y : this.raw(x, z); }
  solid(x, z, w, d, a, top) { const c = Math.cos(a), s = -Math.sin(a), W = w / 2, D = d / 2, ex = Math.abs(c) * W + Math.abs(s) * D, ez = Math.abs(s) * W + Math.abs(c) * D; this._insertBox(this.bldGrid, { x, z, c, s, w: W, d: D, x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez, top }); } // a wall people cannot walk through
  level(q) { return q.y ?? (q.y = q.n === this.mainWaterName ? .3 : Math.max(.2, this.raw(q.p[0], q.p[1]) + .15)); }

  _applyTerrainPads(pads) {
    for (const p of pads) {
      const L = this.land0, g = this.grids[this.gridOf[clamp(Math.floor((p.z - L.z0) / 80), 0, this.nz1 - 1) * this.nx1 + clamp(Math.floor((p.x - L.x0) / 80), 0, this.nx1 - 1)]], y = Number.isFinite(p.elev) ? p.elev : this.raw(p.x, p.z) + (p.up || 0), R = p.rFlat ?? 22, B = Math.max(R + 12, p.rBlend ?? R * 2);
      for (let j = Math.max(1, Math.floor((p.z - B - g.z0) / g.step)); j <= Math.min(g.nz - 2, Math.ceil((p.z + B - g.z0) / g.step)); j++) for (let i = Math.max(1, Math.floor((p.x - B - g.x0) / g.step)); i <= Math.min(g.nx - 2, Math.ceil((p.x + B - g.x0) / g.step)); i++) {
        const x = g.x0 + i * g.step, z = g.z0 + j * g.step, d = Math.hypot(x - p.x, z - p.z); if (d >= B || this.inWater(x, z)) continue; const t = clamp((d - R) / (B - R), 0, 1), s = t * t * (3 - 2 * t), k = j * g.nx + i; g.h[k] = y + (g.h[k] - y) * s;
      }
    }
    // sew the town's 40 m edge to the 80 m land around it
    const g = this.town, L = this.land0, H = g.h, set = (i, j) => { L.h[Math.round((g.z0 + j * 40 - L.z0) / 80) * L.nx + Math.round((g.x0 + i * 40 - L.x0) / 80)] = H[j * g.nx + i]; };
    for (const j of [0, g.nz - 1]) for (let i = 0; i < g.nx; i++) i % 2 ? H[j * g.nx + i] = (H[j * g.nx + i - 1] + H[j * g.nx + i + 1]) / 2 : set(i, j);
    for (const i of [0, g.nx - 1]) for (let j = 0; j < g.nz; j++) j % 2 ? H[j * g.nx + i] = (H[(j - 1) * g.nx + i] + H[(j + 1) * g.nx + i]) / 2 : set(i, j);
  }

  // ---------- houses: turned boxes, read from the file when someone comes near ----------
  _houses(i, j) {
    const N = this.nha, k = i * 1000 + j; let L = N.done.get(k); if (L) return L; L = []; N.done.set(k, L); const at = N.at.get(k); if (!at || i < 0 || j < 0) return L;
    const V = N.bin, X = N.x0 + i * N.tile, Z = N.z0 + j * N.tile;
    for (let n = 0, o = at[0]; n < at[1]; n++, o += 11) {
      const x = X + V.getUint16(o, true) / 100, z = Z + V.getUint16(o + 2, true) / 100, w = V.getUint16(o + 4, true) / 200, d = V.getUint16(o + 6, true) / 200, a = V.getUint8(o + 8) / 128 * Math.PI, q = V.getUint8(o + 9), st = V.getUint8(o + 10), c = Math.cos(a), s = Math.sin(a), ex = Math.abs(c) * w + Math.abs(s) * d, ez = Math.abs(s) * w + Math.abs(c) * d;
      if (this._taken(x, z, c, s, w, d)) continue;
      let low = 1e9, high = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { const y = this.raw(x + c * w * u - s * d * v, z + s * w * u + c * d * v); low = Math.min(low, y); high = Math.max(high, y); }
      const b = { x, z, c, s, w, d, x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez, low: low - .5, floor: q >> 7 ? Math.min((low + high) / 2, low + 2.5) : Math.max(low, high - 1.4), h: q >> 7 ? Math.min(4.5, (q & 127) / 4) : (q & 127) / 4, glass: q >> 7, n: k * 977 + n, style: st & 3, gap: (st >> 2) / 4 }; b.top = b.floor + b.h; L.push(b); this._insertBox(this.bldGrid, b);
    }
    if (L.length < 24 && i >= 0 && j >= 0) {
      const xMin = X, xMax = X + N.tile, zMin = Z, zMax = Z + N.tile;
      for (let ri = 0; ri < this.roads.length && L.length < 40; ri++) {
        const r = this.roads[ri];
        if (!r.p || r.p.length < 4 || !/^(secondary|tertiary|residential|unclassified|living_street)$/.test(r.k || '')) continue;
        const step = 28, off = (r.w || 6) * 0.5 + 5.8;
        for (let pi = 0; pi < r.p.length - 2 && L.length < 40; pi += 2) {
          const ax = r.p[pi], az = r.p[pi + 1], bx = r.p[pi + 2], bz = r.p[pi + 3];
          if (Math.max(ax, bx) < xMin || Math.min(ax, bx) > xMax || Math.max(az, bz) < zMin || Math.min(az, bz) > zMax) continue;
          const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
          if (len < 16) continue;
          const ux = dx / len, uz = dz / len, a = Math.atan2(uz, ux);
          const count = Math.min(4, Math.floor(len / step));
          for (let s = 0; s < count && L.length < 40; s++) {
            const t = (s + 0.5) / count, side = (ri + pi + s) % 2 ? 1 : -1;
            const hx = ax + dx * t - uz * side * off, hz = az + dz * t + ux * side * off;
            if (hx < xMin + 4 || hx >= xMax - 4 || hz < zMin + 4 || hz >= zMax - 4) continue;
            if (this.inWater(hx, hz) || this.isCleared(hx, hz) || this.nearRoad(hx, hz, 4.6) || this.slope(hx, hz) > 0.44) continue;
            const hw = 2.4 + hash(hx, hz, 1) * 1.4, hd = 2.6 + hash(hx, hz, 2) * 1.3;
            const c = Math.cos(a), sn = Math.sin(a);
            if (this._taken(hx, hz, c, sn, hw, hd) || this.inBuilding(hx, hz, 2.2)) continue;
            let low = 1e9, high = -1e9;
            for (const u of [-1, 1]) for (const v of [-1, 1]) { const y = this.raw(hx + c * hw * u - sn * hd * v, hz + sn * hw * u + c * hd * v); low = Math.min(low, y); high = Math.max(high, y); }
            const ex = Math.abs(c) * hw + Math.abs(sn) * hd, ez = Math.abs(sn) * hw + Math.abs(c) * hd;
            const h = 4.2 + hash(hx, hz, 3) * 4.5, floor = Math.max(low, high - 1.2);
            const b = { x: hx, z: hz, c, s: sn, w: hw, d: hd, x0: hx - ex, x1: hx + ex, z0: hz - ez, z1: hz + ez, low: low - 0.5, floor, h, top: floor + h, glass: 0, n: k * 977 + L.length + 500, style: (ri + s) & 3, gap: 0.75 };
            L.push(b); this._insertBox(this.bldGrid, b);
          }
        }
      }
    }
    return L;
  }
  _need(x, z) { const N = this.nha, T = N.tile, a = Math.floor((x - 70 - N.x0) / T), b = Math.floor((x + 70 - N.x0) / T), c = Math.floor((z - 70 - N.z0) / T), d = Math.floor((z + 70 - N.z0) / T); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) if (!N.done.has(i * 1000 + j)) this._houses(i, j); }
  inBuilding(x, z, pad = .7) { this._need(x, z); for (let i = -1; i < 2; i += 2) for (const b of this.bldGrid.get(this.ck(x + i * pad, z + i * pad)) || []) { const p = x - b.x, q = z - b.z; if (b.c === undefined ? x >= b.x0 - pad && x <= b.x1 + pad && z >= b.z0 - pad && z <= b.z1 + pad : Math.abs(p * b.c + q * b.s) <= b.w + pad && Math.abs(q * b.c - p * b.s) <= b.d + pad) return true; } return false; }
  clear(p, o = .6) {
    if (!o || typeof o !== 'object') return !this.inWater(p.x, p.z) && !this.inBuilding(p.x, p.z, o);
    const dx = o.x - p.x, dy = o.y - p.y, dz = o.z - p.z, n = clamp(Math.ceil(Math.hypot(dx, dy, dz) / 1.2), 4, 80);
    for (let i = 1; i < n; i++) { const t = i / n, x = p.x + dx * t, y = p.y + dy * t, z = p.z + dz * t; this._need(x, z); for (const b of this.bldGrid.get(this.ck(x, z)) || []) { const u = x - b.x, v = z - b.z; if (y <= b.top && Math.abs(u * b.c + v * b.s) <= b.w && Math.abs(v * b.c - u * b.s) <= b.d) return t; } }
    return 1;
  }
  resolve(p, rad = .65) {
    this._need(p.x, p.z); const seen = new Set(), X0 = p.x, Z0 = p.z; // returns the push direction, or null where it was free: the drivers ask this
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of this.bldGrid.get(this.ck(p.x + i * 20, p.z + j * 20)) || []) {
      if (seen.has(b)) continue; seen.add(b); const u = p.x - b.x, v = p.z - b.z; let q = u * b.c + v * b.s, r = v * b.c - u * b.s; if (Math.abs(q) > b.w + rad || Math.abs(r) > b.d + rad) continue;
      const a = clamp(q, -b.w, b.w), c = clamp(r, -b.d, b.d), e = q - a, f = r - c, l = Math.hypot(e, f);
      if (l > .001) { if (l >= rad) continue; q = a + e / l * rad; r = c + f / l * rad; } else if (b.w - Math.abs(q) < b.d - Math.abs(r)) q = Math.sign(q || 1) * (b.w + rad); else r = Math.sign(r || 1) * (b.d + rad);
      p.x = b.x + q * b.c - r * b.s; p.z = b.z + q * b.s + r * b.c;
    }
    for (const t of this.treeAt.get(this.ck(p.x, p.z)) || []) { const u = p.x - t[0], v = p.z - t[1], l = Math.hypot(u, v), m = rad + .25; if (l < m && l > .001) { p.x = t[0] + u / l * m; p.z = t[1] + v / l * m; } }
    super.resolve(p, rad); // posts, walls and the edge of the map
    const hx = p.x - X0, hz = p.z - Z0, l = Math.hypot(hx, hz); return l > 1e-5 ? [hx / l, hz / l] : null;
  }
  lowBarrierAt(p, rad, maxH) { const g = this.bldGrid; this.bldGrid = new Map(); try { return super.lowBarrierAt(p, rad, maxH); } finally { this.bldGrid = g; } } // houses are never low enough to climb

  _boxCleared() { return false; }
  _taken(x, z, c, s, w, d) { for (const q of this.clearZones) { const u = q.x - x, v = q.z - z, R = q.r; if (Math.abs(u) > R + w + d || Math.abs(v) > R + w + d) continue; const a = Math.max(0, Math.abs(u * c + v * s) - w), b = Math.max(0, Math.abs(v * c - u * s) - d); if (a * a + b * b < R * R) return true; } return false; }

  // ---------- tiles ----------
  _buildTerrain() {
    this.texGrass.repeat.set(1, 1); this.groundMat = new THREE.MeshLambertMaterial({ map: this.texGrass, vertexColors: true });
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#6a6f74'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(i * 73 % 256, i * 37 % 128, 2, 2); }
    g.fillStyle = 'rgba(246,240,222,.85)'; g.fillRect(62, 8, 4, 50); g.fillStyle = 'rgba(246,246,240,.6)'; g.fillRect(5, 0, 2, 128); g.fillRect(121, 0, 2, 128); // left half with lines, right half plain
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    this.roadMat = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); this.kerbMat = new THREE.MeshLambertMaterial({ color: '#cbc3b4', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    this.brookMat = new THREE.MeshLambertMaterial({ color: '#4a8796', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3, side: THREE.DoubleSide });
    const [map, glow] = houseSheets(); this.houseMat = new THREE.MeshLambertMaterial({ map, vertexColors: true, emissive: '#ffffff', emissiveMap: glow, emissiveIntensity: 0, side: THREE.DoubleSide }); lift(this.houseMat);
    const leaf = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.pineGeo = pineGeometry(); this.cherryGeo = cherryGeometry(); this.pineMat = leaf(); this.cherryMat = leaf();
  }
  _mesh(P, N, U, C, I, mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); N ? g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)) : g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.userData.noOcclude = true; this.root.add(m); return m; }
  _landTile(i, j) {
    const L = this.land0, X = L.x0 + i * TILE, Z = L.z0 + j * TILE, P = [], N = [], U = [], C = [], I = [], c = new THREE.Color(), A = this._tones || (this._tones = { g: ['#9dbb70', '#86a65d'], f: ['#6f8a52', '#5d7a48'], c: ['#a6b06a', '#b58a62'], t: ['#aeb594', '#98a57f'], l: ['#a9cf6e', '#9cc463'], p: ['#a9a89e', '#a9a89e'] });
    if (!A.g[0].isColor) for (const k in A) A[k] = A[k].map(v => new THREE.Color(v)); const kinds = [A.g, A.f, A.c, A.t, A.l];
    for (let b = 0; b < 10; b++) for (let a = 0; a < 10; a++) {
      const gi = i * 10 + a, gj = j * 10 + b; if (gi >= this.nx1 || gj >= this.nz1) continue; const g = this.grids[this.gridOf[gj * this.nx1 + gi]], n = 80 / g.step, k = P.length / 3, x0 = X + a * 80, z0 = Z + b * 80, e = Math.min(g.step, 40) / 2;
      for (let v = 0; v <= n; v++) for (let u = 0; u <= n; u++) {
        const x = x0 + u * g.step, z = z0 + v * g.step, y = this.raw(x, z), q = this.waterAt(x, z), nx = this.raw(x - e, z) - this.raw(x + e, z), nz = this.raw(x, z - e) - this.raw(x, z + e), l = Math.hypot(nx, 2 * e, nz);
        P.push(x, q ? Math.min(y, this.level(q) - 1.1) : y, z); N.push(nx / l, 2 * e / l, nz / l); U.push(x / 11, z / 11);
        const T = kinds[this.coverAt(x, z)], r = hash(x / 20, z / 20, 5); c.copy(T[0]).lerp(T[1], r); if (T === A.t) c.lerp(A.p[0], .75 * Math.exp(-(((x + 900) / 750) ** 2 + ((z + 60) / 750) ** 2))); const s = 1 - Math.min(.28, (1 - 2 * e / l) * 1.4); C.push(c.r * s, c.g * s, c.b * s);
      }
      for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const q = k + v * (n + 1) + u, w = q + n + 1; I.push(q, w, q + 1, w, w + 1, q + 1); }
    }
    return I.length ? [this._mesh(P, N, U, C, I, this.groundMat)] : [];
  }
  _buildRoads() {
    this.streets = new Map(); this.roadGrid.clear();
    for (const r of this.roads) {
      if (!DRAWN.has(r.k) || !r.p || r.p.length < 4) continue; const half = Math.max(1.6, r.w / 2);
      for (let i = 0; i < r.p.length - 2; i += 2) { const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3], k = Math.floor(((ax + bx) / 2 - this.x0) / TILE) * 1000 + Math.floor(((az + bz) / 2 - this.z0) / TILE); this.streets.has(k) ? this.streets.get(k).push(r, i) : this.streets.set(k, [r, i]); this._insertBox(this.roadGrid, { ax, az, bx, bz, half, name: r.n, k: r.k, w: r.w, x0: Math.min(ax, bx) - half - 2, x1: Math.max(ax, bx) + half + 2, z0: Math.min(az, bz) - half - 2, z1: Math.max(az, bz) + half + 2 }); }
    }
  }
  _edge(p, i) { // the sideways direction at a bend, so that pieces of street join without a gap
    const d = (a, b) => { const x = p[b] - p[a], z = p[b + 1] - p[a + 1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }, A = i ? d(i - 2, i) : d(i, i + 2), B = i < p.length - 2 ? d(i, i + 2) : A; let x = A[0] + B[0], z = A[1] + B[1]; const l = Math.hypot(x, z); if (l < .35) return B; x /= l; z /= l; const m = Math.min(1.6, 1 / Math.max(.3, x * B[0] + z * B[1])); return [x * m, z * m];
  }
  _roadTile(i, j) {
    const S = this.streets.get(i * 1000 + j) || [], R = this.brooks.get(i * 1000 + j), water = []; if (R) { const P = [], I = []; for (let q = 0; q < R.length; q += 2) { const p = R[q].p, k = R[q + 1], A = this._edge(p, k), B = this._edge(p, k + 2), n = Math.max(1, Math.ceil(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / 8)), h = R[q].w / 2; for (let s = 0; s <= n; s++) { const t = s / n, x = p[k] + (p[k + 2] - p[k]) * t, z = p[k + 1] + (p[k + 3] - p[k + 1]) * t, o = P.length / 3; for (const e of [1, -1]) { const u = x + (A[0] + (B[0] - A[0]) * t) * h * e, v = z + (A[1] + (B[1] - A[1]) * t) * h * e; P.push(u, this.raw(u, v) + .09, v); } if (s) I.push(o - 2, o, o - 1, o, o + 1, o - 1); } } const m = this._mesh(P, null, null, null, I, this.brookMat); water.push(m); } if (!S.length) return water; const P = [], U = [], C = [], I = [], KP = [], KI = [];
    for (let q = 0; q < S.length; q += 2) {
      const r = S[q], k = S[q + 1], p = r.p, ax = p[k], az = p[k + 1], bx = p[k + 2], bz = p[k + 3], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(len / 7)), A = this._edge(p, k), B = this._edge(p, k + 2), half = Math.max(1.6, r.w / 2), side = half + (r.w >= 6 ? 1.45 : .8), lane = r.w >= 7.2 ? 0 : .5, m = r.w > 9 ? 2 : 1, cr = r.d ? [.78, .52, .36] : r.k === 'service' ? [.92, .9, .87] : [1, 1, 1];
      for (let s = 0; s <= n; s++) {
        const t = s / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, ex = A[0] + (B[0] - A[0]) * t, ez = A[1] + (B[1] - A[1]) * t, o = P.length / 3, c = this.raw(x, z);
        for (const e of [1, 0, -1]) { const u = x + ex * half * e, v = z + ez * half * e; P.push(u, Math.max(this.raw(u, v), e ? -1e9 : c) + .1, v); U.push(lane + .25 - .24 * e, t * len / 8); C.push(...cr); }
        if (s) I.push(o - 3, o, o - 2, o, o + 1, o - 2, o - 2, o + 1, o - 1, o + 1, o + 2, o - 1);
        if (r.d || r.k === 'service') continue; const w = KP.length / 3; for (const e of [1, -1]) for (const f of [side, half - .1]) { const u = x + ex * f * e, v = z + ez * f * e; KP.push(u, this.raw(u, v) + .06, v); }
        if (s) KI.push(w - 4, w, w - 3, w, w + 1, w - 3, w - 1, w + 3, w - 2, w + 3, w + 2, w - 2);
      }
      void m;
    }
    const out = water; if (KI.length) out.push(this._mesh(KP, null, null, null, KI, this.kerbMat)); if (I.length) out.push(this._mesh(P, null, U, C, I, this.roadMat)); return out;
  }
  _buildBuildings() {} // see _houseTile
  _houseTile(i, j) {
    const H = this._houses(i, j); if (!H.length) return []; const P = [], U = [], C = [], I = [], wall = this._wallC || (this._wallC = (this.profile.wallPalette || ['#f4e4c4']).concat('#fbf7ee', '#cfdcd6', '#f2d9a6', '#e9c9c0', '#d6dfe6').map(c => new THREE.Color(c))), roof = this._roofC || (this._roofC = (this.profile.roofPalette || ['#c05336']).concat('#5f7f95', '#6d8b78', '#9c3b30').map(c => new THREE.Color(c))), white = new THREE.Color('#ffffff');
    const eps = .004, row = (r, t) => 1 - (r + 1 - t) / ROWS + (t ? -eps : eps);
    for (const b of H) {
      const at = (u, v, y) => [b.x + u * b.c - v * b.s, y, b.z + u * b.s + v * b.c], quad = (a, d, e, f, u0, u1, r, c, k = 1) => { const o = P.length / 3; P.push(...a, ...d, ...e, ...f); U.push(u0, row(r, 0), u1, row(r, 0), u1, row(r, 1), u0, row(r, 1)); for (let n = 0; n < 4; n++) C.push(c.r * k, c.g * k, c.b * k); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }, tri = (a, d, e, c) => { const o = P.length / 3; P.push(...a, ...d, ...e); for (let n = 0; n < 3; n++) { U.push(.1 + n * .05, row(3, n > 1 ? .9 : .1)); C.push(c.r, c.g, c.b); } I.push(o, o + 1, o + 2); };
      const W = b.w, D = b.d, K = [[-W, -D], [W, -D], [W, D], [-W, D]], r1 = hash(b.n, 1), r2 = hash(b.n, 2), r3 = hash(b.n, 3), wc = wall[r1 * wall.length | 0], rc = roof[r2 * roof.length | 0], y0 = b.floor, y1 = b.top;
      for (let s = 0; s < 4; s++) {
        const [ax, az] = K[s], [bx, bz] = K[(s + 1) % 4], l = s % 2 ? D * 2 : W * 2, n = Math.max(1, Math.round(l / 2)) / 4, q = (r, a, c, k) => quad(at(bx, bz, a), at(ax, az, a), at(ax, az, c), at(bx, bz, c), 0, n, r, wc, k);
        if (b.glass) { quad(at(bx, bz, b.low), at(ax, az, b.low), at(ax, az, y1 - .8), at(bx, bz, y1 - .8), 0, l / 8, 5, white); continue; }
        if (y0 - b.low > .3) q(3, b.low, y0, .72); const fl = Math.max(1, Math.round(b.h / 3.3)), fh = b.h / fl; for (let f = 0; f < fl; f++) q(b.style === 1 ? (s === 2 ? (f ? (r3 < .5 ? 1 : 2) : 0) : s === 0 || D > 4.5 && r3 > .25 ? 1 : 3) : b.style === 3 ? (s === 2 && !f ? 0 : 2) : f ? (r3 < .5 ? 1 : 2) : 1, y0 + f * fh, y0 + (f + 1) * fh, 1);
      }
      if (b.glass) { const sp = Math.max(1, Math.round(W * 2 / 9)), sw = W * 2 / sp; for (let s = 0; s < sp; s++) { const a = -W + s * sw, m = a + sw / 2, c = a + sw, yy = y1 - .8; quad(at(a, D, yy), at(a, -D, yy), at(m, -D, y1 + 1), at(m, D, y1 + 1), 0, D / 4, 6, white); quad(at(c, -D, yy), at(c, D, yy), at(m, D, y1 + 1), at(m, -D, y1 + 1), 0, D / 4, 6, white, .94); } continue; }
      const flat = b.h > 9 ? r2 < .6 : r2 < .14;
      if (flat) { const g = .18; quad(at(-W, D, y1), at(W, D, y1), at(W, -D, y1), at(-W, -D, y1), 0, W / 4, 7, white); for (let s = 0; s < 4; s++) { const [ax, az] = K[s], [bx, bz] = K[(s + 1) % 4]; quad(at(bx, bz, y1), at(ax, az, y1), at(ax, az, y1 + .8), at(bx, bz, y1 + .8), 0, 1, 3, wc, .93); } void g; if (r3 > .4) { const tx = W * .4, tz = D * .3, h = 2.3, a = Math.min(1.6, W * .35), c = Math.min(1.6, D * .35), T = [[tx - a, tz - c], [tx + a, tz - c], [tx + a, tz + c], [tx - a, tz + c]]; for (let s = 0; s < 4; s++) { const A = T[s], B = T[(s + 1) % 4]; quad(at(...B, y1), at(...A, y1), at(...A, y1 + h), at(...B, y1 + h), 0, .3, 3, wc); } quad(at(...T[3], y1 + h), at(...T[2], y1 + h), at(...T[1], y1 + h), at(...T[0], y1 + h), 0, .5, 4, rc); } continue; }
      const o = .55, rise = clamp(D * (.42 + r1 * .3), 1.1, 5.2), yr = y1 + rise, lo = y1 - o * rise / D, hip = W > D * 1.25 && r3 < .45 ? Math.min(D, W * .6) : 0, e = hip ? W - hip : W + o;
      quad(at(-W - o, D + o, lo), at(W + o, D + o, lo), at(e, 0, yr), at(-e, 0, yr), 0, W / 4, 4, rc); quad(at(W + o, -D - o, lo), at(-W - o, -D - o, lo), at(-e, 0, yr), at(e, 0, yr), 0, W / 4, 4, rc, .93);
      if (hip) { const k = P.length / 3; void k; quad(at(W + o, D + o, lo), at(W + o, -D - o, lo), at(e, 0, yr), at(e, 0, yr), 0, D / 4, 4, rc, .96); quad(at(-W - o, -D - o, lo), at(-W - o, D + o, lo), at(-e, 0, yr), at(-e, 0, yr), 0, D / 4, 4, rc, .96); } else { tri(at(W, D, y1), at(W, -D, y1), at(W, 0, yr - .1), wc); tri(at(-W, -D, y1), at(-W, D, y1), at(-W, 0, yr - .1), wc); }
      if (r3 > .8 && W > 3) { const cx = -W * .5, h = yr + .9, a = .45, T = [[cx - a, -a], [cx + a, -a], [cx + a, a], [cx - a, a]]; for (let s = 0; s < 4; s++) { const A = T[s], B = T[(s + 1) % 4]; quad(at(...B, y1), at(...A, y1), at(...A, h), at(...B, h), 0, .1, 3, rc, .8); } } // a chimney, as on the old villas
    }
    const m = this._mesh(P, null, U, C, I, this.houseMat); return [m];
  }
  _frontTile(i, j) { // the fronts of the houses in a square of 100 m
    const X = this.x0 + i * 100, Z = this.z0 + j * 100, H = this._houses(i >> 2, j >> 2).filter(b => !b.glass && b.x >= X && b.x < X + 100 && b.z >= Z && b.z < Z + 100); if (!H.length) return [];
    const W = this._wallC, q = houseFronts(H, hash, (x, z) => this.raw(x, z), b => W ? W[hash(b.n, 1) * W.length | 0] : new THREE.Color('#f4e4c4')), out = [this._mesh(q.P, null, q.U, q.K, q.I, this.houseMat)]; if (q.SI.length) out.push(this._mesh(q.SP, null, q.SU, null, q.SI, this.signMat ||= signMaterial())); return out;
  }
  _nearWood(i, j) { // the same trees as the far ones of this square, with boughs, shrubs and wind sway
    const far = this.built.get('c' + i + ',' + j); if (!far?.trees) return null; const out = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0), T = this._cay ||= { pine: [pineGeometry2(0), pineGeometry2(1)], pt: pineTrunk(), ch: [cherryCrown(0, true), cherryCrown(1, true)], ct: cherryTrunk(true), canopy: multiTierCanopyGeometry(0, true), shrub: layeredShrubGeometry(0, true), leaf: attachWindSway(lift(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), { height: 9.0, bend: 0.34, flutter: 0.055 }), bark: attachWindSway(lift(new THREE.MeshLambertMaterial({ vertexColors: true })), { height: 9.0, bend: 0.22, flutter: 0.01 }), shrubMat: attachWindSway(lift(new THREE.MeshLambertMaterial({ vertexColors: true })), { height: 1.4, bend: 0.16, flutter: 0.045 }) };
    const put = (L, geo, mat, cols, k0) => { if (!L.length) return; const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach(([x, z, k], n) => { m.setMatrixAt(n, M.compose(V.set(x, this.raw(x, z) - .1, z), Q.setFromAxisAngle(Y, hash(x, z, 2) * 6.28), S.set(k * k0, k * k0 * (.85 + hash(x, z, 3) * .35), k * k0))); m.setColorAt(n, c.set(cols[hash(x, z, 5) * cols.length | 0])); }); m.computeBoundingSphere(); m.userData.noOcclude = true; m.castShadow = false; this.root.add(m); out.push(m); };
    for (const e of [0, 1]) { put(far.pines.filter(t => (hash(t[0], t[1], 8) < .5) == e), T.pine[e], T.leaf, ['#2a5f41', '#336c48', '#3d7a4d'], 1.45); put(far.cherries.filter(t => (hash(t[0], t[1], 8) < .5) == e), T.ch[e], T.leaf, ['#ee93b2', '#f4aec4', '#e67fa4'], 1.1); }
    put(far.pines, T.pt, T.bark, ['#6a4a37'], 1.45); put(far.cherries, T.ct, T.bark, ['#5a3d31'], 1.1);
    const canopies = far.pines.filter((_, idx) => idx % 8 === 0), shrubs = far.trees.filter((_, idx) => idx % 3 === 0).map(([x, z, k]) => [x + (hash(x, z, 11) - .5) * 3.8, z + (hash(x, z, 12) - .5) * 3.8, k * .85]).filter(([x, z]) => !this.nearRoad(x, z, 1.5) && !this.inWater(x, z) && !this.inBuilding(x, z, 0.9));
    put(canopies, T.canopy, T.leaf, ['#3d7a42', '#4c8b48', '#5c984e'], 1.15);
    put(shrubs, T.shrub, T.shrubMat, ['#3b7537', '#4b8742', '#5e9b4a'], 0.95);
    for (const m of far) m.visible = false; out.back = () => { for (const m of far) m.visible = true; }; return out;
  }
  _buildFlora() {} // see _woodTile
  _woodTile(i, j) {
    const X = this.x0 + i * WOOD, Z = this.z0 + j * WOOD, pine = [], cherry = [], ok = (x, z) => !this.nearRoad(x, z, 2.6) && !this.inWater(x, z) && !this.isCleared(x, z) && !this.inBuilding(x, z, 1.6) && !(this.noTree || []).some(c => Math.hypot(x - c[0], z - c[1]) < c[2]);
    const N = 15, s = WOOD / N;
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const x = X + (a + hash(i * 31 + a, j * 37 + b, 1)) * s, z = Z + (b + hash(i * 31 + a, j * 37 + b, 2)) * s, r = hash(i * 31 + a, j * 37 + b, 3), k = this.coverAt(x, z), dense = k === 1 ? .93 : k === 0 ? .14 : k === 2 ? .03 : k === 4 ? .006 : .12; if (r < dense && ok(x, z)) (k === 3 && r < .05 || k === 0 && r < .02 ? cherry : pine).push([x, z, .78 + hash(a, b, i * 7 + j) * .55]); }
    for (const z0 of this.floraZones) { if (z0.x < X - z0.r || z0.x > X + WOOD + z0.r || z0.z < Z - z0.r || z0.z > Z + WOOD + z0.r) continue; for (let n = 0; n < z0.n; n++) { const a = hash(n, z0.x, 7) * 6.2832, r = Math.sqrt(hash(n, z0.z, 8)) * z0.r, x = z0.x + Math.cos(a) * r, z = z0.z + Math.sin(a) * r; if (x < X || x >= X + WOOD || z < Z || z >= Z + WOOD || !ok(x, z)) continue; (z0.kind === 'cherry' ? cherry : pine).push([x, z, .85 + hash(n, 9) * .4]); } }
    // rows along the larger streets
    for (let gi = 0; gi < WOOD / 40; gi++) for (let gj = 0; gj < WOOD / 40; gj++) for (const q of this.roadGrid.get(this.ck(X + gi * 40 + 1, Z + gj * 40 + 1)) || []) { if (q.w < 7.4 || q.k === 'motorway') continue; const l = Math.hypot(q.bx - q.ax, q.bz - q.az); for (let t = 12; t < l; t += 26) { const e = Math.floor(t / 26) % 2 ? 1 : -1, x = q.ax + (q.bx - q.ax) * t / l - (q.bz - q.az) / l * e * (q.half + 2.9), z = q.az + (q.bz - q.az) * t / l + (q.bx - q.ax) / l * e * (q.half + 2.9); if (x < X + gi * 40 || x >= X + gi * 40 + 40 || z < Z + gj * 40 || z >= Z + gj * 40 + 40 || !ok(x, z)) continue; (hash(x, z, 4) < .5 ? cherry : pine).push([x, z, .7 + hash(x, z, 6) * .3]); } }
    const out = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
    for (const [L, geo, mat] of [[pine, this.pineGeo, this.pineMat], [cherry, this.cherryGeo, this.cherryMat]]) {
      if (!L.length) continue; const m = new THREE.InstancedMesh(geo, mat, L.length);
      L.forEach(([x, z, k], n) => { m.setMatrixAt(n, M.compose(V.set(x, this.raw(x, z), z), Q.setFromAxisAngle(Y, hash(x, z, 2) * 6.28), S.set(k, k * (.85 + hash(x, z, 3) * .35), k))); const g = .82 + hash(x, z, 5) * .36; m.setColorAt(n, c.setRGB(g, g, g * .96)); const key = this.ck(x, z), T = this.treeAt.get(key); T ? T.push([x, z]) : this.treeAt.set(key, [[x, z]]); });
      m.computeBoundingSphere(); m.userData.noOcclude = true; m.castShadow = false; this.root.add(m); out.push(m);
    }
    out.trees = [...pine, ...cherry]; out.pines = pine; out.cherries = cherry; return out;
  }
  _buildParkedVehicles(n) { const all = this.roads; this.roads = all.slice(0, this.townRoads); try { super._buildParkedVehicles(n); } finally { this.roads = all; } }
  _buildWater() { super._buildWater(); }

  // ---------- streaming ----------
  _wanted(x, z) {
    const J = [], low = this.small ? .75 : 1, ring = (kind, T, R, fn) => { const a = Math.floor((x - R - this.x0) / T), b = Math.floor((x + R - this.x0) / T), c = Math.floor((z - R - this.z0) / T), d = Math.floor((z + R - this.z0) / T); for (let i = Math.max(0, a); i <= b; i++) for (let j = Math.max(0, c); j <= d; j++) { const X = this.x0 + i * T, Z = this.z0 + j * T, D = Math.hypot(Math.max(X - x, 0, x - X - T), Math.max(Z - z, 0, z - Z - T)); if (D < R) J.push([D, kind + i + ',' + j, fn, i, j, R]); } };
    ring('d', TILE, SEE.land, this._landTile); ring('r', TILE, SEE.road, this._roadTile); ring('n', 400, SEE.house * low, this._houseTile); ring('c', WOOD, SEE.wood * low, this._woodTile); ring('f', 100, this.small ? 90 : 150, this._frontTile); ring('w', WOOD, this.small ? 5 : 45, this._nearWood); return J;
  }
  look(x, z, ms = 4) { // build what is near, drop what is far
    if (this._lx === undefined || Math.hypot(x - this._lx, z - this._lz) > 24) {
      this._lx = x; this._lz = z; const J = this._wanted(x, z), keep = new Set(J.map(q => q[1]));
      for (const [k, L] of this.built) if (!keep.has(k) && k[0] !== 'm') { const far = k[0] === 'd' ? 400 : k[0] === 'f' ? 60 : k[0] === 'w' ? 40 : 160; if (Math.hypot(x - L.cx, z - L.cz) < L.R + far) continue; L.back?.(); for (const m of L) { this.root.remove(m); if (!m.isInstancedMesh) m.geometry.dispose(); else m.dispose(); } if (L.trees) for (const t of L.trees) this.treeAt.delete(this.ck(t[0], t[1])); this.built.delete(k); }
      for (const m of this.marks) { const d = Math.hypot(x - m.x, z - m.z) - (m.r || 0); if (m.g) m.g.visible = d < 1500; else if (d < 1100) J.push([Math.max(0, d), 'm' + m.id, () => { m.g = m.make() || new THREE.Group(); this.root.add(m.g); return []; }, 0, 0, 1e9]); }
      this.jobs = J.filter(q => !this.built.has(q[1])).sort((a, b) => b[0] - a[0]);
    }
    const t0 = performance.now(); while (this.jobs.length) { const q = this.jobs.at(-1); if (performance.now() - t0 > (q[0] < 150 ? ms * 3 : ms)) break; this.jobs.pop(); const T = { d: TILE, r: TILE, n: 400, c: WOOD, w: WOOD, f: 100, m: 1 }[q[1][0]]; let L = q[2].call(this, q[3], q[4]); if (!L) { if (q[1][0] === 'w') { this._lx = undefined; continue; } L = []; } L.cx = this.x0 + (q[3] + .5) * T; L.cz = this.z0 + (q[4] + .5) * T; L.R = q[5]; this.built.set(q[1], L); }
  }
  update(t, eye) { super.update(t); if (eye) { this._far(eye); this.look(eye.x, eye.z); this.skyDome.mesh.position.set(eye.x, 0, eye.z); } this.houseMat.emissiveIntensity = this.lit * .9; DAY.value = .2 * (1 - this.lit); }
  // Groups made elsewhere (shops, old landmarks) stay in the scene whole: leave out of the picture those far from the eye.
  _far(eye) {
    const S = this.scene; if (!S || Math.hypot(eye.x - (this._fx ?? 1e9), eye.z - (this._fz ?? 1e9)) < 25 && this._fn === S.children.length) return; this._fx = eye.x; this._fz = eye.z; this._fn = S.children.length;
    for (const g of S.children) if (/^(vn-venues|dalat-landmarks|dalat-slice-of-life|street-dalat)$/.test(g.name)) for (const o of g.children) {
      let c = o.userData.far; if (!c) { const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) continue; c = b.getBoundingSphere(new THREE.Sphere()); c = o.userData.far = [c.center.x, c.center.z, c.radius]; if (o.isSprite) c[2] = 10; }
      const P = o.position, own = P.x || P.z, off = Math.hypot(eye.x - (own ? P.x : c[0]), eye.z - (own ? P.z : c[1])) > Math.max(420, c[2] * 30); if (off && o.visible) { o.visible = false; o.userData.cut = 1; } else if (!off && o.userData.cut) { o.visible = true; o.userData.cut = 0; }
    }
  }
  mark(id, x, z, r, make) { this.marks.push({ id, x, z, r, make }); this._lx = undefined; } // a landmark model, made when someone comes within a kilometre
  settle(x, z, ms = 1e6) { this._lx = undefined; this.look(x, z, ms); }

  // ---------- paper map ----------
  _mapTint(x, z, o) { const k = this.coverAt(x, z); return k === 1 ? [o[0] * .8, o[1] * .93, o[2] * .74] : k === 3 ? [o[0] * .5 + 120, o[1] * .5 + 116, o[2] * .5 + 104] : o; }
}
