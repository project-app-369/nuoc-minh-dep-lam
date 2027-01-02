// Near: the full model. Far: a light copy with a few hundred triangles (data/low.json, made by tools/lowpoly.mjs).
// At the start only walls, doors and signs of a place are worked out; its picture is drawn when somebody comes near.
import * as THREE from 'three';
import { Geo, DRY, REG } from './geo.js';

const none = () => { };
export class Lod {
  constructor(W) { this.W = W; this.items = []; this.low = null; this.k = 1; this.n = 0; }
  // make() draws the model and returns { G, P }; it runs once dry for its walls and doors, and again when the picture is needed.
  add(x, z, reach, make, o = {}) {
    const st = REG.map(r => r.at()), was = DRY.on; DRY.on = true; let q; try { q = make(); } finally { DRY.on = was; } this.items.push({ x, z, reach, make, st, rs: REG.slice(), cast: true, ...o }); return q.P;
  }
  // a model that is drawn already, only swapped for its light copy when far
  own(mesh, reach = 1e9) { const s = mesh.geometry.boundingSphere; this.items.push({ x: s.center.x, z: s.center.z, reach, full: mesh, kept: true, cast: true }); return mesh; }
  key(e) { return `${Math.round(e.x)}_${Math.round(e.z)}_${this.items.indexOf(e)}`; }
  geometry(e) { // the second run may not leave anything behind in the world
    const W = this.W, keep = {}, now = REG.length, st = e.rs.map(r => r.at()); for (const k of ['sites', 'portals', 'boards', 'keep', 'anim', 'spin', 'labels', 'lookouts']) { keep[k] = W[k]; W[k] = k === 'lookouts' ? {} : []; } keep.root = W.root; W.root = new THREE.Group(); for (const k of ['addWall', 'addPost', 'label']) W[k] = none; DRY.mute = true; e.rs.forEach((r, i) => r.at(e.st[i]));
    try { return e.make().G.build(); } finally { DRY.mute = false; Object.assign(W, keep); for (const k of ['addWall', 'addPost', 'label']) delete W[k]; e.rs.forEach((r, i) => r.at(st[i])); REG.length = now; }
  }
  draw(e) { const m = e.full = new THREE.Mesh(this.geometry(e), this.W.mat); m.castShadow = e.cast; m.receiveShadow = true; m.matrixAutoUpdate = false; e.r = m.geometry.boundingSphere.radius; this.W.root.add(m); }
  load(buf) { // [length of the list][list as text][for each: points, colours, corners]
    const n = new DataView(buf).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), by = new Map(this.items.map(e => [this.key(e), e])); let o = 4 + n + (4 - n % 4) % 4;
    for (const [k, nv, ni, x, y, z, s, r] of L) {
      const p = new Uint16Array(buf, o, nv * 3); o += nv * 6 + nv * 6 % 4; const c = new Uint8Array(buf, o, nv * 3); o += nv * 3 + (4 - nv * 3 % 4) % 4; const ix = new Uint16Array(buf, o, ni); o += ni * 2 + ni * 2 % 4; const e = by.get(k); if (!e) continue; e.r = r;
      const P = new Float32Array(ni * 3), C = new Float32Array(ni * 3), q = [x, y, z]; for (let i = 0; i < ni; i++) for (let j = 0; j < 3; j++) { P[i * 3 + j] = q[j] + p[ix[i] * 3 + j] * s; C[i * 3 + j] = (c[ix[i] * 3 + j] / 255) ** 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(ni * 2).fill(.5), 2)); g.setAttribute('layer', new THREE.BufferAttribute(new Uint8Array(ni), 1)); g.computeVertexNormals(); g.computeBoundingSphere();
      const m = e.low = new THREE.Mesh(g, this.W.mat); m.matrixAutoUpdate = false; m.visible = false; m.receiveShadow = false; this.W.root.add(m);
    }
    this.low = true;
  }
  near(e) { return e.low ? Math.min(e.reach, (55 + Math.min(e.r, 60) * 2.1) * Math.max(.75, this.k)) : e.r < 7 ? Math.min(e.reach, 160) : e.reach; } // from here on the full model is shown
  build(x, z, left) { // draws what is near and still missing, nearest first; false when the time ran out
    let L = null; for (const e of this.items) if (!e.full && !(e.twin && e.low)) { const d = Math.hypot(e.x - x, e.z - z); if (d < this.near(e) + 40) (L ??= []).push([d, e]); } if (!L) return true; L.sort((a, b) => a[0] - b[0]); let n = 0; for (const [, e] of L) { if (n && !left()) return false; this.draw(e); n++; } return true;
  }
  update(c, k) {
    this.k = k; const seen = this.W.vtBuilt; for (const e of this.items) { if (e.twin === undefined) e.twin = this.W.twin?.(e.x, e.z) || null; if (e.twin && seen?.has(e.twin)) { if (e.full) e.full.visible = false; if (e.low) e.low.visible = false; continue; } const d = Math.hypot(e.x - c.x, e.z - c.z), f = e.full, on = !!f && d < this.near(e) + (f.visible ? 15 : 0); if (f) { f.visible = on; if (!e.kept && d > this.near(e) + 320) { f.removeFromParent(); f.geometry.dispose(); e.full = null; } } if (e.low) e.low.visible = !on && d < Math.max(e.reach, e.r > 14 ? 3000 : 0) + (e.low.visible ? 15 : 0); }
  }
}
