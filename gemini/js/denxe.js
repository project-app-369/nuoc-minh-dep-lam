// The lamps of every vehicle, taken from the lamps modelled on its own body, so that what shines at night sits exactly on the glass.
import * as THREE from 'three';
const V = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Matrix4();
// Noted by Kit.put() for each lamp part: what it is by its colour, its middle and its size. w white, r red, a amber.
export function note(g, m, c) { g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox.clone(); if (m) b.applyMatrix4(m); const o = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); return { k: c[2] > c[0] * .6 ? 'w' : c[1] < c[0] * .2 ? 'r' : 'a', x: o.x, y: o.y, z: o.z, sx: s.x, sz: s.z, size: s.x * s.y + s.y * s.z + s.x * s.z }; }
// Which of them shine: [{ o: the part it hangs on, p: place on that part, k: 'head' | 'tail' | 'turn', side: 1 left, -1 right, f: 1 front, -1 back }]
export function lampsOf(v) {
  if (v.lamps) return v.lamps; const A = [], inv = new THREE.Matrix4(); v.root.updateWorldMatrix(true, true); inv.copy(v.root.matrixWorld).invert();
  v.root.traverse(o => { const L = o.isMesh && o.geometry.userData.lamps; if (!L || o.parent?.isMesh) return; M.multiplyMatrices(inv, o.matrixWorld); for (const q of L) { V.set(q.x, q.y, q.z).applyMatrix4(M); if (V.y > 1.4 || v.kind !== 'car' && Math.abs(V.x) > .3) continue; A.push({ ...q, o, rx: V.x, ry: V.y, rz: V.z }); } });
  const out = [], put = (L, k, f, side, x = null) => { const S = L.reduce((s, q) => s + q.size, 0); if (!S) return; const c = { x: 0, y: 0, z: 0 }; for (const q of L) { c.x += (x ?? q.x) * q.size / S; c.y += q.y * q.size / S; c.z += (q.z + f * (q.sz / 2 + .015)) * q.size / S; } out.push({ o: L[0].o, p: new THREE.Vector3(c.x, c.y, c.z), k, f, side }); };
  for (const [c, k, f] of [['w', 'head', 1], ['r', 'tail', -1], ['a', 'turn', 1], ['a', 'turn', -1]]) {
    const L = A.filter(q => q.k === c && q.rz * f > .1), edge = v.kind === 'car' ? .25 : .05, S = [1, -1].map(s => L.filter(q => q.rx * s > edge)), C = L.filter(q => Math.abs(q.rx) <= edge);
    if (v.kind !== 'car' && k !== 'turn' && C.length && Math.max(...C.map(q => q.size)) > Math.max(0, ...S.flat().map(q => q.size))) put(C, k, f, 0); else if (S[0].length || S[1].length) { for (const i of [0, 1]) if (S[i].length) { const far = Math.max(...S[i].map(q => q.rz * f)); put(S[i].filter(q => q.o === S[i][0].o && q.rz * f > far - .35), k, f, i ? -1 : 1); } }
    else if (C.length && k !== 'turn') { const w = Math.max(...C.map(q => q.sx)); if (w > .6) for (const s of [1, -1]) put(C, k, f, s, s * w * .42); else put(C, k, f, 0); }
  }
  if (v.kind === 'car') for (const f of [1, -1]) if (!out.some(q => q.k === 'turn' && q.f === f)) for (const q of out.filter(q => q.k !== 'turn' && q.f === f && q.side)) out.push({ ...q, p: q.p.clone().add(V.set(q.side * .09, 0, 0)), k: 'turn' }); // built into the same glass
  return v.lamps = out;
}
export function signal(v, G) { // 1 left, -1 right, 0 none
  if (v === G.ride) { const R = G.route; if (G.auto && R) { if (R.pull !== undefined && R.pull - R.s < 26) return -1; const t = R.turns.find(t => t.s > R.s - 4 && t.s < R.s + 24); if (t) return t.d > 0 ? 1 : -1; } return Math.abs(v.r || 0) > .32 && Math.abs(v.v) > 1 ? Math.sign(v.r) : 0; }
  const p = v.path, n = p?.nx; if (v.sig) return v.sig; if (!n || n.back || p.end - p.s > 22 || !n.e) return 0; const [dx, dz] = p.way(p.a, p.e), [ex, ez] = p.way(p.e[0], n.e), c = dx * ez - dz * ex; return Math.abs(c) > .5 ? c > 0 ? -1 : 1 : 0;
}
export function shine(v, G, eye, dot, blink) { // puts a light on each lamp; returns headlight origin and angle aligned with vehicle motion
  const L = lampsOf(v), car = v.kind === 'car', push = /xichlo/.test(v.type), slow = (v.acc || 0) < -1 || Math.abs(v.v || 0) < .5, turn = blink ? signal(v, G) : 0, steer = !car && v.fork ? v.fork.rotation.y : 0, ang = v.a + steer * .65, s = Math.sin(v.a), c = Math.cos(v.a);
  if (v.root) v.root.updateMatrixWorld(true);
  let ahead = 0, hCount = 0, hx = 0, hz = 0;
  for (const q of L) {
    if (q.k === 'turn' && q.side !== turn) continue;
    V.copy(q.p).applyMatrix4(q.o.matrixWorld);
    if (q.k === 'head') { ahead = Math.max(ahead, (V.x - v.x) * s + (V.z - v.z) * c); hx += V.x; hz += V.z; hCount++; }
    N.subVectors(eye, V).normalize(); const see = Math.min(1, Math.max(0, (N.x * s + N.z * c) * q.f * 1.25 + .3)); if (see <= 0) continue;
    if (push) { if (q.k === 'tail') dot(V.x, V.y, V.z, .4 * see, .03, .02, .14); } // pedalled by hand: only a reflector
    else if (q.k === 'head') dot(V.x, V.y, V.z, see, .93 * see, .76 * see, car ? .72 : .62); else if (q.k === 'tail') dot(V.x, V.y, V.z, (slow ? 1 : .5) * see, .05 * see, .03 * see, slow ? .5 : .3); else dot(V.x, V.y, V.z, see, .5 * see, .06 * see, .34);
  }
  return push || !ahead ? null : { ahead, hx: hCount ? hx / hCount : v.x + s * ahead, hz: hCount ? hz / hCount : v.z + c * ahead, ang };
}
