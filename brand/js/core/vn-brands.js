// Reusable real-brand signboard builder for ANY locality on the isolated `brand` branch.
// Places crisp kerb-snapped fascia boards & freestanding pylons with night emissive glow synced to AIR.night.
// Never imported on commercial channels (/, /gemini, /vungtau, /dalat).
import * as THREE from 'three';
import { AIR } from '../air.js';
import { loadLogoMap } from '../vt3d-brands.js';

export async function buildLocalityBrands(W, scene, specs = [], opts = {}) {
  if (!Array.isArray(specs) || !specs.length) return null;
  const files = [...new Set(specs.map(s => s.logo).filter(Boolean))];
  const art = await loadLogoMap(files);
  if (!art.size) return null;

  const group = new THREE.Group();
  group.name = opts.name || 'locality-brands';
  const postMat = new THREE.MeshStandardMaterial({ color: '#465058', roughness: 0.55, metalness: 0.35 });
  const backingCache = new Map();
  const getBackMat = bg => {
    if (!backingCache.has(bg)) {
      backingCache.set(bg, new THREE.MeshStandardMaterial({ color: bg, roughness: 0.45 }));
    }
    return backingCache.get(bg);
  };

  let count = 0;
  for (const s of specs) {
    const im = art.get(s.logo);
    if (!im) continue;

    // Snap neatly alongside nearest road edge (never in carriageway or water)
    const r0 = W.nearestRoad(s.x, s.z);
    const side = s.side || 1;
    const roadA = r0.a || 0;
    const nx = Math.sin(roadA + (Math.PI / 2) * side);
    const nz = Math.cos(roadA + (Math.PI / 2) * side);
    const off = (r0.r?.w || 6) * 0.5 + (s.off ?? 2.6);
    const bx = r0.x + nx * off;
    const bz = r0.z + nz * off;
    if (W.inWater?.(bx, bz)) continue;

    const by = W.height(bx, bz);
    const w = s.w || 4.8;
    const h = s.h || 1.35;
    const lift = s.y || 3.4;

    const holder = new THREE.Group();
    holder.position.set(bx, by, bz);
    // Face back toward the road centerline
    holder.rotation.y = Math.atan2(-nx, -nz);

    // Backing fascia box
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), getBackMat(s.bg || '#1a2430'));
    box.position.y = lift;
    box.castShadow = false;
    box.receiveShadow = true;
    holder.add(box);

    // Two slender support posts seated into the ground
    const postGeo = new THREE.CylinderGeometry(0.065, 0.075, lift + h * 0.25, 6);
    for (const sx of [-w * 0.36, w * 0.36]) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(sx, (lift + h * 0.25) * 0.5 - 0.15, -0.06);
      holder.add(post);
    }

    // Crisp logo texture with aspect-ratio fit & night glow
    const tex = new THREE.Texture(im);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.anisotropy = 4;

    const aspect = im.width / Math.max(1, im.height);
    const maxW = w * 0.86, maxH = h * 0.78;
    const lw = Math.min(maxW, maxH * aspect);
    const lh = lw / aspect;

    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    faceMat.userData.dim = 0.92;
    if (AIR.glow) AIR.glow.push(faceMat);

    const front = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), faceMat);
    front.position.set(0, lift, 0.125);
    holder.add(front);

    // Opposite side so passersby reading from either direction see the brand
    const back = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), faceMat);
    back.position.set(0, lift, -0.125);
    back.rotation.y = Math.PI;
    holder.add(back);

    group.add(holder);
    count++;
  }

  scene.add(group);
  return { group, count };
}
