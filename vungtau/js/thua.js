// People seen from a distance: the same figure with far fewer triangles. Corners that lie close together, on the same bone and the same piece of the picture, become one; the points themselves are shared, only the list of triangles is new.
import * as THREE from 'three';
const done = new Map();
function pieces(X, n) { // which corners hang together in the picture
  const up = new Int32Array(n).map((_, i) => i), f = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let k = 0; k < X.length; k += 3) { const a = f(X[k]); up[f(X[k + 1])] = a; up[f(X[k + 2])] = a; } for (let i = 0; i < n; i++) up[i] = f(i); return up;
}
export function thin(G, cell) { // G is a figure, its flaps, its hair or something it wears
  const id = G.uuid + cell; let r = done.get(id); if (r) return r; const P = G.attributes.position, n = P.count, X = G.index ? G.index.array : Uint32Array.from({ length: n }, (_, i) => i), I = G.attributes.skinIndex, W = G.attributes.skinWeight, part = G.index ? pieces(X, n) : null, C = G.attributes.color, N = G.attributes.normal, cells = new Map(), of = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    let b = 0; if (I) { let w = -1; for (let j = 0; j < 4; j++) if (W.getComponent(i, j) > w) { w = W.getComponent(i, j); b = I.getComponent(i, j); } } const k = ((((Math.round(P.getX(i) / cell) + 128) * 256 + Math.round(P.getY(i) / cell) + 128) * 256 + Math.round(P.getZ(i) / cell) + 128) * 32 + b) * 1048576 + (part ? part[i] : 0) * 81 % 1048576 + (!I && N && N.getY(i) < 0 ? 524288 : 0) + (C ? Math.round(C.getX(i) * 8) * 9 + Math.round(C.getY(i) * 8) : 0);
    let c = cells.get(k); if (!c) cells.set(k, c = { x: 0, y: 0, z: 0, n: 0, L: [] }); c.x += P.getX(i); c.y += P.getY(i); c.z += P.getZ(i); c.n++; c.L.push(i);
  }
  for (const c of cells.values()) { let best = c.L[0], bd = 1e9; const x = c.x / c.n, y = c.y / c.n, z = c.z / c.n; for (const i of c.L) { const d = (P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2 + (P.getZ(i) - z) ** 2; if (d < bd) { bd = d; best = i; } } for (const i of c.L) of[i] = best; }
  const out = [], seen = new Set(); for (let k = 0; k < X.length; k += 3) { const a = of[X[k]], b = of[X[k + 1]], c = of[X[k + 2]]; if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), q = a === m ? [a, b, c] : b === m ? [b, c, a] : [c, a, b], s = (q[0] * 65536 + q[1]) * 65536 + q[2]; if (seen.has(s)) continue; seen.add(s); out.push(a, b, c); }
  r = new THREE.BufferGeometry(); for (const k in G.attributes) r.setAttribute(k, G.attributes[k]); if (G.morphAttributes.position) { r.morphTargetsRelative = G.morphTargetsRelative; r.morphAttributes = G.morphAttributes; } r.setIndex(out); r.boundingSphere = G.boundingSphere; r.boundingBox = G.boundingBox; done.set(id, r); return r;
}
const CELL = [0, .055, .1]; let turn = 0;
export const frame = () => { turn = 1; }; // at most one figure is thinned in one frame
export function far(p, k) { // p: a Person; k: 0 as drawn, 1 from some steps away, 2 across the street and further
  if (!p.mesh || p.thin === k && p.thinOf === p.mesh) return; if (k && turn-- <= 0) return; p.thin = k; p.thinOf = p.mesh;
  p.root.traverse(m => { if (!m.isMesh) return; const u = m.userData; u.fullG ??= m.geometry; if (!k) { m.geometry = u.fullG; if (u.hid) { m.visible = true; u.hid = 0; } return; } const G = u.fullG; if (!m.isSkinnedMesh) { G.boundingSphere || G.computeBoundingSphere(); if (G.boundingSphere.radius < (k > 1 ? .1 : .045)) { if (m.visible) { m.visible = false; u.hid = 1; } return; } } if (u.hid) { m.visible = true; u.hid = 0; } if (!G.isInstancedBufferGeometry && G.attributes.position.count > 60) m.geometry = thin(G, m.isSkinnedMesh ? CELL[k] : CELL[1] * .8); });
}
