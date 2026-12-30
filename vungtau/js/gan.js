// Nobody is ever seen from the inside: whoever the camera would cut into is left out of that one picture.
import * as THREE from 'three';
import { LIVE } from './person.js';

const p = new THREE.Vector3(), q = new THREE.Vector3(), out = [];
const _ray = new THREE.Raycaster(), _dir = new THREE.Vector3(), _tgt = new THREE.Vector3(), _camPos = new THREE.Vector3();
const _occSaved = [], _occSet = new Set();
let _occTick = 0, _occCached = [];

const gap = (c, r, h) => { r.updateWorldMatrix(true, false); p.setFromMatrixPosition(r.matrixWorld); q.setFromMatrixColumn(r.matrixWorld, 1).normalize(); p.sub(c); const t = Math.min(h, Math.max(0, -p.dot(q))); return p.addScaledVector(q, t).length(); }; // from the camera to the line through a body, feet to crown
const hide = o => { if (o.visible) { o.visible = false; out.push(o); } };
let mine = false;

function _skipOcclude(obj, playerRoot) {
  let cur = obj;
  while (cur) {
    if (!cur.visible || cur.userData?.noOcclude || cur === playerRoot) return true;
    cur = cur.parent;
  }
  return false;
}

function _applyFade(mesh) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const m of mats) {
    if (!m || m.isShaderMaterial || m.isSpriteMaterial || _occSet.has(m)) continue;
    _occSet.add(m);
    _occSaved.push({ m, t: m.transparent, o: m.opacity, dw: m.depthWrite });
    m.transparent = true;
    m.opacity = Math.min(m.opacity ?? 1, 0.28);
    m.depthWrite = false;
  }
}

export function shield(G, me, c, scene) {
  const near = c.near < .2, own = near && G.eye?.on, v = G.ride, D = me.doll; // own: the eyes are in the player's head
  for (const o of LIVE) { const r = o.root; if (!o.mesh || !r.visible || o === D) continue; let t = r; while (t.parent) { if (!t.visible) break; t = t.parent; } if (t !== scene) continue; if (own && G.eye.seen?.includes(o)) continue; const g = gap(c.position, r, o.h || 1.7), big = o.look?.build === 'map'; if (g < (own ? big ? .36 : .27 : (near ? .34 : .5) + (big ? .26 : .2))) hide(r); } // through one's own eyes only somebody one stands inside of is left out
  if (own || G.mode === 'look' || G.kit?.mode || !D.mesh) { mine = false; return; }
  if (v) { const s = Math.sin(v.a), k = Math.cos(v.a), x = c.position.x - v.x, z = c.position.z - v.z, h = v.spec.half + .35, f = Math.min(h, Math.max(-h, x * s + z * k)); mine = Math.hypot(x - s * f, z - k * f) < (v.kind === 'car' ? 1.15 : .75) + (mine ? .15 : 0) && c.position.y - v.y < 2.3; if (mine) hide(v.root); }
  else if (D.root.visible) { mine = gap(c.position, D.root, D.h || 1.7) < (mine ? 1.08 : .92); if (mine) { hide(D.root); const w = G.sea?.board || null; if (w?.isObject3D) hide(w); } }

  // Core camera-to-player occlusion transparency:
  // 1) O(1) segment sampling against spatial bldGrid for merged city buildings (zero CPU stall on mobile)
  // 2) Throttled raycast ONLY against explicit landmark/prop occluders if provided
  if (G.mode === 'play' && !G.drone?.on && D.root?.visible && scene) {
    const W = G.world;
    if (W?.inBuilding && W.bldMesh) {
      let blocked = false;
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const sx = c.position.x + (me.x - c.position.x) * t;
        const sz = c.position.z + (me.z - c.position.z) * t;
        if (W.inBuilding(sx, sz, 0.25)) { blocked = true; break; }
      }
      if (blocked) {
        _applyFade(W.bldMesh);
        if (W.roofMesh) _applyFade(W.roofMesh);
      }
    }
    const pool = W?.occluders;
    if (pool?.length) {
      const now = performance.now();
      if (now - _occTick > 120) {
        _occTick = now;
        _occCached = [];
        _camPos.copy(c.position);
        _tgt.set(me.x, me.y + (v ? 1.15 : 1.05), me.z);
        _dir.subVectors(_tgt, _camPos);
        const dist = _dir.length();
        if (dist > 1.2 && dist < 35) {
          _dir.divideScalar(dist);
          _ray.set(_camPos, _dir);
          _ray.near = 0.25;
          _ray.far = dist - 0.45;
          const hits = _ray.intersectObjects(pool, true);
          const seen = new Set();
          for (const h of hits) {
            const obj = h.object;
            if (!obj.isMesh || seen.has(obj) || _skipOcclude(obj, D.root)) continue;
            if (v && (obj === v.root || v.root?.children?.includes?.(obj))) continue;
            seen.add(obj);
            _occCached.push(obj);
            if (_occCached.length >= 6) break;
          }
        }
      }
      for (const m of _occCached) _applyFade(m);
    } else {
      _occCached = [];
    }
  } else {
    _occCached = [];
  }
}

export function unshield() {
  for (const o of out) o.visible = true;
  out.length = 0;
  if (_occSaved.length) {
    for (const s of _occSaved) {
      s.m.transparent = s.t;
      s.m.opacity = s.o;
      s.m.depthWrite = s.dw;
    }
    _occSaved.length = 0;
    _occSet.clear();
  }
}
