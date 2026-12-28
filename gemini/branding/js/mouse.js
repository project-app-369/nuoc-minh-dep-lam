// Point and click: turns a click into a spot, a person, a vehicle or a door, and finds a short way there on foot.
import * as THREE from 'three';

const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(), v = new THREE.Vector3();

// Where the line of sight through (px, py) meets the ground, or the foot of the wall it runs into.
export function spot(px, py, camera, W, flat, max = 260) {
  P2.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); ray.setFromCamera(P2, camera); const o = ray.ray.origin, d = ray.ray.direction, H = typeof flat === 'function' ? flat : (x, z) => flat ?? W.height(x, z);
  let t = null; if (typeof flat === 'number') { if (d.y < -.01) t = (flat - o.y) / d.y; } else for (let a = 0, s = .5; a < max; a += s, s = Math.min(4, (flat ? .1 : .4) + a * .03)) if (o.y + d.y * (a + s) < H(o.x + d.x * (a + s), o.z + d.z * (a + s))) { let l = a, h = a + s; for (let q = 0; q < 12; q++) { const m = (l + h) / 2; o.y + d.y * m < H(o.x + d.x * m, o.z + d.z * m) ? h = m : l = m; } t = h; break; }
  const far = Math.min(t ?? max, max), k = W.clear(o, { x: o.x + d.x * far, y: o.y + d.y * far, z: o.z + d.z * far }); if (k >= .995 && (t === null || t > max)) return null;
  const e = k < .995 ? Math.max(0, far * k - .6) : far, x = o.x + d.x * e, z = o.z + d.z * e; return W.within(x, z) ? { x, z, y: H(x, z), wall: k < .995, d: e } : null;
}

// The nearest thing under the pointer. Each item: { x, y, z, h (height), r (half width), ... }
export function pickItem(px, py, camera, W, items, max = 60) {
  let best = null, bs = 1; const f = innerHeight / 2 / Math.tan(camera.fov * Math.PI / 360);
  for (const q of items) {
    const d = Math.hypot(q.x - camera.position.x, q.z - camera.position.z); if (d > max || d < 1.5) continue; v.set(q.x, q.y + q.h / 2, q.z).project(camera); if (v.z > 1) continue;
    const s = f / Math.max(1, d), ex = Math.abs((v.x + 1) / 2 * innerWidth - px) / Math.max(16, q.r * s), ey = Math.abs((1 - v.y) / 2 * innerHeight - py) / Math.max(18, q.h / 2 * s + 4), e = Math.max(ex, ey) + d * .002;
    if (e < bs && (q.door || W.clear(camera.position, { x: q.x, y: q.y + q.h * .6, z: q.z }) > .97)) { bs = e; best = q; }
  }
  return best;
}

// Short-range path on a one-metre grid; ends at the reachable cell closest to the goal.
export function path(W, a, b, free, limit = 9000) {
  const line = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / .3); for (let i = 1; i <= n; i++) if (!free(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false; return true; }, A = [a.x, a.z], B = [b.x, b.z]; if (line(A, B)) return [B];
  const S = .8, K = 4096, key = (i, j) => (i + 2048) * K + j + 2048, G = new Map([[key(0, 0), 0]]), from = new Map(), shut = new Set(), heap = [], ok = new Map(), at = (i, j) => [a.x + i * S, a.z + j * S], H = (i, j) => Math.hypot(a.x + i * S - b.x, a.z + j * S - b.z), open = (i, j) => { const k = key(i, j); let o = ok.get(k); if (o === undefined) ok.set(k, o = free(...at(i, j))); return o; };
  const push = e => { let i = heap.push(e) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; }, pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return r; };
  push([H(0, 0), 0, 0]); let best = [0, 0], bh = H(0, 0), n = 0;
  while (heap.length && n++ < limit) { const [, i, j] = pop(), k = key(i, j); if (shut.has(k)) continue; shut.add(k); const h = H(i, j); if (h < bh) { bh = h; best = [i, j]; if (h < S) break; }
    for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) { if (!x && !z || Math.abs(i + x) > 2000 || Math.abs(j + z) > 2000 || !open(i + x, j + z) || (x && z && !(open(i + x, j) && open(i, j + z)))) continue; const q = key(i + x, j + z), g = G.get(k) + (x && z ? 1.414 : 1) * S; if (g < (G.get(q) ?? 1e9) && free(a.x + (i + x / 2) * S, a.z + (j + z / 2) * S)) { // the point halfway too, or a step would slip through a thin wall
        G.set(q, g); from.set(q, [i, j]); push([g + H(i + x, j + z) * 1.05, i + x, j + z]); } } }
  if (!best[0] && !best[1]) return null; const L = []; for (let c = best; c; c = from.get(key(...c))) L.push(at(...c)); L.push(A); L.reverse(); if (bh < S && line(L.at(-1), B)) L.push(B);
  const out = []; for (let i = 0; i < L.length - 1;) { let j = Math.min(L.length - 1, i + 40); while (j > i + 1 && !line(L[i], L[j])) j--; out.push(L[j]); i = j; } return out;
}
