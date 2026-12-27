// Nobody is ever seen from the inside: whoever the camera would cut into is left out of that one picture.
import * as THREE from 'three';
import { LIVE } from './person.js';

const p = new THREE.Vector3(), q = new THREE.Vector3(), out = [];
const gap = (c, r, h) => { r.updateWorldMatrix(true, false); p.setFromMatrixPosition(r.matrixWorld); q.setFromMatrixColumn(r.matrixWorld, 1).normalize(); p.sub(c); const t = Math.min(h, Math.max(0, -p.dot(q))); return p.addScaledVector(q, t).length(); }; // from the camera to the line through a body, feet to crown
const hide = o => { if (o.visible) { o.visible = false; out.push(o); } };
let mine = false;
export function shield(G, me, c, scene) {
  const near = c.near < .2, own = near && G.eye?.on, v = G.ride, D = me.doll; // own: the eyes are in the player's head
  for (const o of LIVE) { const r = o.root; if (!o.mesh || !r.visible || o === D) continue; let t = r; while (t.parent) { if (!t.visible) break; t = t.parent; } if (t !== scene) continue; const g = gap(c.position, r, o.h || 1.7); if (g < 3 && g < (near ? .34 : .5) + (o.look?.build === 'map' ? .26 : .2)) hide(r); }
  if (own || G.mode === 'look' || G.kit?.mode || !D.mesh) { mine = false; return; } if (v) { const s = Math.sin(v.a), k = Math.cos(v.a), x = c.position.x - v.x, z = c.position.z - v.z, h = v.spec.half + .35, f = Math.min(h, Math.max(-h, x * s + z * k)); mine = Math.hypot(x - s * f, z - k * f) < (v.kind === 'car' ? 1.15 : .75) + (mine ? .15 : 0) && c.position.y - v.y < 2.3; if (mine) hide(v.root); return; }
  if (D.root.visible) { mine = gap(c.position, D.root, D.h || 1.7) < (mine ? 1.08 : .92); if (mine) { hide(D.root); const w = G.sea?.board || null; if (w?.isObject3D) hide(w); } }
}
export function unshield() { for (const o of out) o.visible = true; out.length = 0; }
