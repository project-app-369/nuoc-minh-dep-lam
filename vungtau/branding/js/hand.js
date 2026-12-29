// The left hand of the selfie poses, modelled joint by joint. The scanned hand has one bone for all four fingers, so it can neither make a V nor a finger heart.
// Drawn in its own space: y towards the fingertips, z out of the palm, thumb on the side of -x (a left hand seen from the palm). Metres, for a hand of 0.093 from wrist to knuckles.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), KNUCKLE = [[-.0295, .091, 0], [-.0095, .096, .001], [.0105, .092, .001], [.0285, .082, 0]], BONES = [[.043, .026, .021], [.048, .030, .022], [.045, .028, .022], [.035, .021, .019]], THICK = [.0094, .0097, .0092, .0081];
// a finger from its knuckle: bend at each of the three joints in turn (radians, towards the palm) and lean to the side
const finger = (n, [a, b, c], lean) => { const P = [V(...KNUCKLE[n]).add(V(0, -.022, -.001)), V(...KNUCKLE[n])]; let t = 0; [a, b, c].forEach((q, i) => { t += q; const l = BONES[n][i]; P.push(P.at(-1).clone().add(V(Math.sin(lean) * Math.cos(t) * l, Math.cos(lean) * Math.cos(t) * l, Math.sin(t) * l))); }); return [P, THICK[n]]; };
const FIST = [1.48, 1.72, .9], SHAPE = {
  hai: [finger(0, [.06, .07, .05], -.2), finger(1, [.05, .06, .05], .13), finger(2, FIST, -.03), finger(3, [1.32, 1.62, .85], -.08), // V: the other two folded, the thumb across them
    [[V(-.012, .012, .004), V(-.026, .030, .012), V(-.036, .058, .030), V(-.013, .073, .053), V(.012, .076, .060)], .0112]],
  tim: [[[V(-.0295, .069, -.001), V(-.0295, .091, 0), V(-.026, .122, .025), V(-.043, .141, .035), V(-.057, .166, .032)], THICK[0]], finger(1, FIST, 0), finger(2, FIST, -.03), finger(3, [1.32, 1.62, .85], -.08), // finger heart: the tips of thumb and forefinger cross
    [[V(-.012, .012, .004), V(-.026, .030, .012), V(-.054, .068, .032), V(-.061, .112, .051), V(-.029, .160, .055)], .0112]],
};
const made = new Map();
function build(id) {
  let g = made.get(id); if (g) return g; const p = [], ix = [], ring = (n, m, at) => { const b = p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const v = at(i, j / m * Math.PI * 2); p.push(v.x, v.y, v.z); if (i < n) { const a = b + i * m + j, c = b + i * m + (j + 1) % m; ix.push(a, c, a + m, c, c + m, a + m); } } return b; };
  // the palm: rings from the wrist up to the knuckles, [height, middle, half width, half depth, how far forward]
  const S = [[-.036, 0, .0120, .0100, -.001], [-.030, 0, .0225, .0185, -.001], [-.018, 0, .0270, .0215, -.001], [-.004, 0, .0275, .0195, 0], [.012, -.001, .0325, .0190, .001], [.032, -.002, .0375, .0175, .001], [.055, -.0015, .0395, .0150, 0], [.075, -.001, .0395, .0130, 0], [.087, -.001, .0370, .0115, 0], [.094, -.001, .0300, .0080, 0], [.097, -.001, .0100, .0020, 0]];
  ring(S.length - 1, 20, (i, a) => { const [y, x, w, d, z] = S[i], c = Math.cos(a), s = Math.sin(a), e = v => Math.sign(v) * Math.abs(v) ** .8, slope = i > 5 && i < 10 ? -(e(c) * w) * .16 * (i - 5) / 4 : 0; return V(x + e(c) * w, y + slope, z - e(s) * d); });
  const ball = (o, r, sx, sy, sz, turn = 0) => ring(8, 12, (i, a) => { const t = i / 8 * Math.PI, q = V(Math.sin(t) * Math.cos(a) * sx, -Math.cos(t) * sy, -Math.sin(t) * Math.sin(a) * sz).multiplyScalar(r); return q.applyAxisAngle(V(0, 0, 1), turn).add(o); });
  ball(V(-.020, .032, .010), .018, .82, 1.4, .72, .35); ball(V(.021, .030, .008), .016, .75, 1.6, .65); // the pads below the thumb and the little finger
  for (const [P, r] of SHAPE[id]) { // each finger: a tube that narrows a little, with soft knuckles and a round tip
    const C = new THREE.CatmullRomCurve3(P, false, 'centripetal'), n = 26, m = 10, L = P.slice(1).map((q, i) => q.distanceTo(P[i])), all = L.reduce((a, b) => a + b), joints = L.map((_, i) => L.slice(0, i + 1).reduce((a, b) => a + b) / all); let N = null, T0 = null;
    const F = Array.from({ length: n + 1 }, (_, i) => { const u = i <= n - 4 ? i / (n - 4) * (1 - r * .85 / all) : 1 - r * .85 / all * (1 - Math.sin((i - n + 4) / 4 * Math.PI / 2)), o = C.getPointAt(Math.min(1, u)), t = C.getTangentAt(Math.min(1, u)); if (!N) N = V(0, 0, 1).addScaledVector(t, -t.z).normalize(); else { N.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T0, t)); N.addScaledVector(t, -N.dot(t)).normalize(); } T0 = t; const k = i <= n - 4 ? 1 : Math.cos((i - n + 4) / 4 * Math.PI / 2 * .97), swell = joints.slice(1, -1).reduce((a, j) => a + .07 * Math.exp(-(((u - j) * all / .007) ** 2)), 0); return { o, N: N.clone(), B: new THREE.Vector3().crossVectors(t, N), w: r * (1.04 - .17 * u + swell) * k }; });
    ring(n, m, (i, a) => F[i].o.clone().addScaledVector(F[i].N, Math.cos(a) * F[i].w).addScaledVector(F[i].B, Math.sin(a) * F[i].w));
  }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); made.set(id, g); return g;
}
// the spot of the scanned hand whose colour is nearest to the average around the wrist: painted from there, the new hand matches the arm
const spots = new WeakMap();
function spot(d, G) {
  let q = spots.get(d); if (q) return q; const I = G.attributes.skinIndex, P = G.attributes.position, J = d.J[7], U = G.attributes.uv, L = [], im = d.map.image, c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  for (let i = 0; i < I.count; i++) if (I.getX(i) === 7) { const u = U.getX(i), v = U.getY(i), y = d.map.flipY ? 1 - v : v, k = g.getImageData(Math.max(0, Math.min(im.width - 3, u * im.width - 1 | 0)), Math.max(0, Math.min(im.height - 3, y * im.height - 1 | 0)), 3, 3).data; let r = [0, 0, 0]; for (let j = 0; j < 36; j++) if (j % 4 < 3) r[j % 4] += k[j] / 9; L.push([u, v, r, Math.hypot(P.getX(i) - J.x, P.getY(i) - J.y, P.getZ(i) - J.z)]); }
  const H = L.sort((a, b) => a[3] - b[3]).slice(0, 44), mid = [0, 1, 2].map(j => H.map(e => e[2][j]).sort((a, b) => a - b)[H.length * .72 | 0]), far = e => e[2].reduce((a, v, j) => a + (v - mid[j]) ** 2, 0); q = H.sort((a, b) => far(a) - far(b))[0]; spots.set(d, q); return q;
}
// Its resting place lies 15 cm further out than the real hand, beyond the reach of any painted sleeve.
export function hand(id, D, INK) { // D: the person; gives { bone, meshes, dispose }
  const b = D.bones[7], k = D.bones[18].position, base = build(id), s = k.length() / .093 * (D.palm < .92 ? .83 : .92), slim = D.palm < .92 ? .92 : .97, y = k.clone().normalize(), z = V(-1, 0, 0); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V(0, 0, 0).crossVectors(y, z), inv = D.skeleton.boneInverses[7].clone().multiply(new THREE.Matrix4().makeTranslation(-.15, 0, 0)), G = base.clone().applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).scale(V(s * slim, s, s * slim))).applyMatrix4(inv.clone().invert()), n = G.attributes.position.count, [u, v] = spot(D.d, D.mesh.geometry), one = (w, f) => { const a = new Float32Array(n * w); for (let i = 0; i < n; i++) a.set(f, i * w); return new THREE.BufferAttribute(a, w); };
  G.setAttribute('uv', one(2, [u, v])); G.setAttribute('part', one(1, [0])); G.setAttribute('skinWeight', one(4, [1, 0, 0, 0])); G.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(n * 4), 4));
  const bone = new THREE.Bone(); bone.position.copy(b.position); bone.scale.setScalar(D.palm); D.bones[6].add(bone); const sk = new THREE.Skeleton([bone], [inv]), meshes = [D.mesh.material, INK].map((m, i) => { const o = new THREE.SkinnedMesh(G, m); o.bind(sk, new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = !i; D.mesh.add(o); return o; }); b.scale.setScalar(.02); // the scanned hand is folded away into the wrist
  return { bone, s, dispose() { for (const o of meshes) o.removeFromParent(); bone.removeFromParent(); G.dispose(); sk.dispose(); b.scale.setScalar(D.palm); } };
}
