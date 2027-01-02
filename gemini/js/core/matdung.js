// Where feet may stand: floors, platforms, steps and bridges of every model, read from the drawn shapes themselves.
// A new model needs no list of heights: whatever lies flat and can be reached with one step is ground. Shared by every city.
//   stand(x, z, y, g)  the highest flat surface within one step above y, never lower than the land g
//   lid(x, z, y, g)    a broad surface that would cut through a body standing at y (or null)
import * as THREE from 'three';

export const STEP = .5; // one step up, metres
const BODY = 1.45, FLAT = .8, CELL = 2, BIG = 1600, NEAR = 75;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();

// The upward faces of one shape, sorted into squares of 2 m.
function faces(mesh) {
  const g = mesh.geometry, p = g.attributes.position, ix = g.index, n = (ix ? ix.count : p.count) / 3 | 0, M = mesh.matrixWorld, T = [], grid = new Map(), big = [], two = mesh.material.side !== THREE.FrontSide;
  for (let i = 0; i < n; i++) {
    const a = ix ? ix.getX(i * 3) : i * 3, b = ix ? ix.getX(i * 3 + 1) : i * 3 + 1, c = ix ? ix.getX(i * 3 + 2) : i * 3 + 2;
    A.fromBufferAttribute(p, a).applyMatrix4(M); B.fromBufferAttribute(p, b).applyMatrix4(M); C.fromBufferAttribute(p, c).applyMatrix4(M);
    const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = C.x - A.x, vy = C.y - A.y, vz = C.z - A.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (l < 1e-5 || (two ? Math.abs(ny) : ny) < l * FLAT) continue;
    const k = T.length / 9; T.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
    const i0 = Math.floor(Math.min(A.x, B.x, C.x) / CELL), i1 = Math.floor(Math.max(A.x, B.x, C.x) / CELL), j0 = Math.floor(Math.min(A.z, B.z, C.z) / CELL), j1 = Math.floor(Math.max(A.z, B.z, C.z) / CELL);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > BIG) { big.push(k); continue; }
    for (let q = i0; q <= i1; q++) for (let r = j0; r <= j1; r++) { const h = q * 65536 + r, L = grid.get(h); if (L) L.push(k); else grid.set(h, [k]); }
  }
  return { T: new Float64Array(T), grid, big, e: M.elements.slice(12, 15).join() + M.elements[0] };
}

export class MatDung {
  // roots(): the groups that hold buildings and ground; skip(o): a part that is not for standing (people, vehicles, sea)
  constructor(roots, skip = () => false) { this.roots = roots; this.skip = skip; this.made = new WeakMap(); this.moving = new WeakSet(); this.near = []; this.t = 0; this.x = this.z = 1e9; this.out = []; }
  // Which shapes are close; new ones are read a few at a time so that no frame waits.
  update(x, z, dt, all) {
    if ((this.t -= dt) > 0 && !this.late && !all && Math.hypot(x - this.x, z - this.z) < 15) return; this.t = .5; this.x = x; this.z = z; this.late = false;
    const L = [], t0 = performance.now(), look = o => {
      if (!o.visible || this.skip(o) || this.moving.has(o)) return;
      if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial && !o.material.transparent && o.geometry.attributes.position) {
        const G = o.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); const s = A.copy(G.boundingSphere.center).applyMatrix4(o.matrixWorld), e = o.matrixWorld.elements, r = G.boundingSphere.radius * Math.hypot(e[0], e[1], e[2]);
        if (r > .5 && Math.hypot(s.x - x, s.z - z) - r < NEAR) {
          let f = this.made.get(o); if (f && (f.g !== G || f.v !== G.attributes.position.version)) f = null; if (f && f.e !== e.slice(12, 15).join() + e[0]) { this.moving.add(o); return; }
          if (!f) { if (!all && performance.now() - t0 > 3) this.late = true; else { f = faces(o); f.g = G; f.v = G.attributes.position.version; this.made.set(o, f); } }
          if (f?.T.length) { f.x = s.x; f.z = s.z; f.r = r; L.push(f); }
        }
      }
      for (const c of o.children) look(c);
    };
    for (const r of this.roots()) if (r) look(r); this.near = L;
  }
  // All flat surfaces above and below (x, z), not sorted.
  at(x, z) {
    const O = this.out; O.length = 0; const h = Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);
    for (const f of this.near) { const dx = x - f.x, dz = z - f.z; if (dx * dx + dz * dz > f.r * f.r) continue; const L = f.grid.get(h); if (L) for (const k of L) this.hit(f.T, k * 9, x, z); for (const k of f.big) this.hit(f.T, k * 9, x, z); }
    return O;
  }
  hit(T, k, x, z) {
    const ax = T[k], az = T[k + 2], bx = T[k + 3] - ax, bz = T[k + 5] - az, cx = T[k + 6] - ax, cz = T[k + 8] - az, d = bx * cz - bz * cx; if (!d) return; const px = x - ax, pz = z - az, u = (px * cz - pz * cx) / d, v = (bx * pz - bz * px) / d;
    if (u > -.001 && v > -.001 && u + v < 1.001) this.out.push(T[k + 1] + u * (T[k + 4] - T[k + 1]) + v * (T[k + 7] - T[k + 1]));
  }
  // exact: the land g is only a rough number (localities), so the drawn surface wins also where it lies a little lower.
  stand(x, z, y, g, up = STEP) { let b = this.exact ? g - .7 : g, any = !this.exact; const top = Math.max(y, this.exact ? g : y) + up; for (const s of this.at(x, z)) if (s > b && s <= top) { b = s; any = true; } return any ? b : g; }
  // A table or a bench is narrow; a platform goes on for a metre and more at the same height.
  lid(x, z, y, g, up = STEP, body = BODY) { let b = null; for (const s of this.at(x, z)) if (s > y + up && s < y + body && s > g && (b === null || s > b)) b = s; if (b === null) return null; return this.broad(x, z, b) ? b : null; }
  broad(x, z, s) { let n = 0; for (let i = 0; i < 8; i++) { const a = i * .7854; for (const q of this.at(x + Math.sin(a) * 1.1, z + Math.cos(a) * 1.1)) if (Math.abs(q - s) < .12) { n++; break; } } return n > 3; }
}

// One person's feet, used by every city: call after the step has been walked. from = where the step began.
// Lips of up to half a metre are simply stepped on; on higher platforms (to 1.3 m) people without stairs hop up; anything higher stops them.
export function feet(S, p, from, g, moved) {
  const s = S.lid(p.x, p.z, p.y, g); if (s === null) return false;
  const was = S.lid(from.x, from.z, p.y, g); if (was !== null) { if (!p.air) { p.y = was; p.vy = 0; } return false; } // already inside: put on top
  p.x = from.x; p.z = from.z; if (!p.air && moved && s - p.y < 1.3) { p.vy = Math.sqrt(26 * (s - p.y + .12)); p.air = true; } return true;
}
