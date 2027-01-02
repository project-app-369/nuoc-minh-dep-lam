// The everyday traffic of a Vietnamese street: twenty-four kinds of motorbike and thirteen kinds of car that only passers-by drive.
// Shapes are our own reading of what is on the road; there is no maker's name, badge or model name anywhere.
// One shape is built once and shared; the colour comes with each vehicle, and far away one light copy stands in for all the parts.
import * as THREE from 'three';
import { INK as LINE } from './avatar.js';
import { rgb, at } from './geo.js';
import { thin } from './thua.js';
import { LITE } from './dangxe.js';
import { A, carGeo } from './otopho.js';
import { B, body, front, dimsOf } from './xemaypho.js';
import { Kit, wheelGeo, vehicleMaterial, MATTE, parkedBikeGeometry, parkedCarGeometry } from './vehicles.js';

// ---------- putting one together ----------
export const PHO2 = Object.keys(B), PHO4 = Object.keys(A);
const shapes = {}, one = new THREE.Matrix4();
const part = (g, c, line) => { const m = new THREE.InstancedMesh(g, vehicleMaterial, 1); m.setMatrixAt(0, one); m.setColorAt(0, new THREE.Color(c)); m.castShadow = true; m.userData.keep = 1; if (line) { const l = new THREE.Mesh(g, LINE); l.userData.keep = 1; m.add(l); } return m; };
const coarse = f => { LITE.far = true; try { return f(); } finally { LITE.far = false; } }, INK = rgb('#17181a'), RIM = rgb('#8d9298'); // the far copy is drawn again with few triangles: thinning the full one out tears lamps and glass off the curved skin
const disc = (G, R, w, x, z) => { const c = (r, l, n) => new THREE.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2); G.put(MATTE, INK, c(R, w, 11), at(x, R, z)).put(MATTE, RIM, c(R * .62, w + .012, 8), at(x, R, z)); };
function shapeOf(k) {
  let s = shapes[k]; if (s) return s; const S = B[k]; if (S) { const { R, tw, st, rz } = dimsOf(S), all = coarse(() => front(body(new Kit(), S), S, .52)); s = { body: body(new Kit(), S).build(), fork: front(new Kit(), S).build(), wf: wheelGeo(new Kit(), R, tw, st, null, 18).build(), wr: wheelGeo(new Kit(), R, tw * 1.15, st, null, 18).build(), R, rz }; disc(all, R, tw, 0, .66); disc(all, R, tw * 1.15, 0, rz); s.far = all.build(); s.half = [.98, .36]; }
  else { const q = A[k], all = coarse(() => carGeo(new Kit(), q)), R = q.R, x = q.w - .055; s = { body: carGeo(new Kit(), q).build(), wf: wheelGeo(new Kit(), R, .2, 'car', null, 18).build(), R }; for (const [a, b] of [[-x, q.ax], [x, q.ax], [-x, -q.ax], [x, -q.ax]]) disc(all, R, .2, a, b); s.far = all.build(); s.half = [q.L, q.w]; }
  return shapes[k] = s;
}
const farOf = {}; export const farGeometry = (kind, type) => shapes[type]?.far || (farOf[type] ??= thin((kind === 'bike' ? parkedBikeGeometry : parkedCarGeometry)(type), kind === 'bike' ? .06 : .09)); // the light copy, for the older kinds too
export function makePho(c, k) { // a vehicle of one of the new kinds, ready for the street
  const s = shapeOf(k), S = B[k], root = new THREE.Group(), lean = new THREE.Group(); root.add(lean); lean.add(part(s.body, c, 1));
  if (S) {
    const fork = new THREE.Group(), f = part(s.wf, c), r = part(s.wr, c); fork.position.set(0, 0, .52); lean.add(fork); fork.add(part(s.fork, c, 1)); f.position.set(0, s.R, .14); fork.add(f); r.position.set(0, s.R, s.rz); lean.add(r); const ga = S.k === 'ga' || S.k === 'ton'; lean.userData.hold = { fork, grip: [.285, 1.03, -.1], peg: ga ? [.12, .34, .06] : S.k === 'mui' || S.k === 'con' ? [.19, .36, -.12] : S.low ? [.18, .34, .12] : [.17, .31, -.06] };
    return { kind: 'bike', type: k, paint: c, root, lean, fork, wheels: [f, r], wr: s.R, seat: [0, S.low ? -.02 : .02, -.14], seat2: [0, S.k === 'mui' ? .14 : S.k === 'con' ? .09 : .06, -.58], pho: 1 };
  }
  const q = A[k], x = q.w - .055, hubs = [[-x, q.ax], [x, q.ax], [-x, -q.ax], [x, -q.ax]].map(([a, b]) => { const h = new THREE.Group(), m = part(s.wf, c); h.position.set(a, s.R, b); h.add(m); h.spin = m; root.add(h); return h; });
  return { kind: 'car', type: k, paint: c, root, lean, hubs, front: hubs.slice(0, 2), wheels: hubs.map(h => h.spin), wr: s.R, open: false, seat: [.36, -.2, -.35], seat2: [-.36, -.2, -.35], pho: 1 };
}
const size = {}; export function sizeOf(v) { // half length and half width as it stands on the street
  if (size[v.type]) return size[v.type]; if (shapes[v.type]) return size[v.type] = shapes[v.type].half; const b = new THREE.Box3(), t = new THREE.Box3(); v.lean.updateWorldMatrix(true, false); const inv = v.root.matrixWorld.clone().invert(); v.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry || o.parent?.isBone) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); if (o.geometry.attributes.position.count < 60) return; o.updateWorldMatrix(true, false); b.union(t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv)); }); return size[v.type] = v.kind === 'bike' ? [Math.min(1.1, (b.max.z - b.min.z) / 2), .36] : [(b.max.z - b.min.z) / 2, Math.min(1.15, (b.max.x - b.min.x) / 2 - .08)];
}
export const TUNE2 = { so5: { max: 15, acc: 3 }, con1: { max: 28, acc: 6 }, con2: { max: 28, acc: 6 }, ga9: { max: 26, acc: 5 }, rai: { max: 28, acc: 6 }, dien1: { max: 21, acc: 5, quiet: 1 }, kla: { max: 20, acc: 5, quiet: 1 }, mui: { max: 30, acc: 6.4 }, thap: { max: 27, acc: 5, m: 230 }, tai: { max: 18, acc: 3 }, ...Object.fromEntries(Object.entries(A).map(([k, q]) => [k, { half: q.L - .75, m: 1100 + q.L * 200, ...(q.ev ? { quiet: 1 } : {}) }])) };
export const PAINT2 = ['#c8232c', '#23262b', '#e9e6de', '#2c5da8', '#8b1f2a', '#6a7480', '#2f6b52', '#b9c0c4'], PAINT4 = ['#e9e6de', '#e9e6de', '#23262b', '#b9c0c4', '#6a7480', '#8b1f2a', '#27466e', '#5b4636']; // what is really common: white, black, silver, grey, some red and blue
