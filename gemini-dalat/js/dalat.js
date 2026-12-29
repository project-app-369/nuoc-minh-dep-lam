// Real-world Da Lat 3D world powered by Overture Maps 2026-12-16.0 + AWS Terrain Tiles DEM.
// Reuses shared Vung Tau assets/models: Person, vt3dPlants, makeBike/makeCar, PBR textures & coldwear.
import * as THREE from 'three';
import { AIR } from './air.js';
import { gameTime } from './gio.js';
import { Person, randomLook } from './person.js';
import { makeBike, makeCar } from './vehicles.js';
import { vt3dPlants } from './vt3d-plants.js';
import { attachColdWear, coldLevel } from './coldwear.js';
import { loadDaLatRealMap } from './dalat-realmap.js';
import { CITY_PROFILES, tempAt } from './city-profile.js';
import { createDaLatPassport } from './dalat-passport.js';
import { createDaLatAudio } from './dalat-audio.js';

const PROFILE = CITY_PROFILES.dalat;
export const DALAT_PLACES = PROFILE.landmarks;

const MOODS = [
  { id: 'auto', n: 'Giờ thực', temp: null, rain: 0, mist: 0.9, wind: 0.45, bg: '#b8d1e2', fog: '#c7dce8', fogD: 0.0022, skyTop: '#5b8bb8', skyMid: '#b9d4e6', skyLow: '#f2e8dc', sunCol: '#ffe8c7', sunInt: 2.7, hemiSky: '#bcd8f2', hemiGround: '#5d735c', hemiInt: 1.25, sunPos: [-160, 140, 120], lamp: 0.25, night: 0.1 },
  { id: 'morning', n: 'Sương sớm', temp: 13, rain: 0, mist: 1.05, wind: 0.45, bg: '#b8d1e2', fog: '#c7dce8', fogD: 0.0026, skyTop: '#5b8bb8', skyMid: '#b9d4e6', skyLow: '#f2e8dc', sunCol: '#ffe8c7', sunInt: 2.6, hemiSky: '#bcd8f2', hemiGround: '#5d735c', hemiInt: 1.25, sunPos: [-160, 130, 110], lamp: 0.2, night: 0.1 },
  { id: 'sunny', n: 'Nắng nhẹ', temp: 21, rain: 0, mist: 0.22, wind: 0.3, bg: '#9fd0ee', fog: '#cde3ef', fogD: 0.0012, skyTop: '#3e84c4', skyMid: '#8bc4e8', skyLow: '#eef5f8', sunCol: '#fff3d6', sunInt: 3.3, hemiSky: '#cde6ff', hemiGround: '#788f68', hemiInt: 1.35, sunPos: [-110, 190, 120], lamp: 0.0, night: 0.0 },
  { id: 'drizzle', n: 'Mưa phùn', temp: 12, rain: 1, mist: 1.25, wind: 0.85, bg: '#8fa3b3', fog: '#9eb0be', fogD: 0.0034, skyTop: '#566877', skyMid: '#8598a8', skyLow: '#b8c4ce', sunCol: '#d5e0eb', sunInt: 1.4, hemiSky: '#a8b8c8', hemiGround: '#4a5c50', hemiInt: 1.15, sunPos: [-90, 150, 90], lamp: 0.9, night: 0.45 },
  { id: 'sunset', n: 'Hoàng hôn', temp: 17, rain: 0, mist: 0.55, wind: 0.4, bg: '#d6a48a', fog: '#d9b19a', fogD: 0.0019, skyTop: '#3e537d', skyMid: '#c48379', skyLow: '#f7c98b', sunCol: '#ffbe7d', sunInt: 3.1, hemiSky: '#ffd7b8', hemiGround: '#4c594b', hemiInt: 1.0, sunPos: [-220, 62, 60], lamp: 0.85, night: 0.55 },
  { id: 'night', n: 'Đêm sương', temp: 10, rain: 0.35, mist: 1.15, wind: 0.55, bg: '#162436', fog: '#1b2b3f', fogD: 0.0031, skyTop: '#0a1220', skyMid: '#18283e', skyLow: '#2b4057', sunCol: '#9dbce6', sunInt: 0.82, hemiSky: '#4a688c', hemiGround: '#1a241d', hemiInt: 0.6, sunPos: [120, 170, -130], lamp: 2.0, night: 1.0 },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);

function seeded(seed) {
  let s = seed | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function loadSharedTex(path, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(path);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

function makeLabelSprite(text, bg = 'rgba(20, 44, 52, 0.84)', color = '#fff7e6', scaleW = 14, depthTest = true) {
  const c = document.createElement('canvas');
  c.width = 420; c.height = 84;
  const g = c.getContext('2d');
  g.font = '700 25px "Be Vietnam Pro", system-ui, sans-serif';
  const w = Math.min(404, Math.max(140, g.measureText(text).width + 44));
  const x0 = (420 - w) / 2;
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(x0, 14, w, 54, 27); g.fill();
  g.strokeStyle = 'rgba(255,246,223,0.45)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 210, 42);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest }));
  sp.scale.set(scaleW, scaleW * (84 / 420), 1);
  return sp;
}

function makeFluffyDog(kind = 'samoyed') {
  const g = new THREE.Group();
  const isAlaska = kind === 'alaska';
  const furMain = new THREE.MeshStandardMaterial({ color: isAlaska ? '#4b5058' : '#f7f4ee', roughness: 0.92 });
  const furBelly = new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.92 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.4 });
  const collarMat = new THREE.MeshStandardMaterial({ color: isAlaska ? '#c83b3b' : '#2f72b0', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), furMain);
  body.scale.set(0.95, 1.05, 1.25); body.position.set(0, 0.46, 0); body.castShadow = true; g.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), furBelly);
  chest.position.set(0, 0.56, 0.34); g.add(chest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), furMain);
  head.position.set(0, 0.96, 0.38); head.castShadow = true; g.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furBelly);
  muzzle.scale.set(0.95, 0.78, 1.2); muzzle.position.set(0, 0.9, 0.6); g.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), dark);
  nose.position.set(0, 0.92, 0.74); g.add(nose);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 6), furMain);
    ear.position.set(sx * 0.17, 1.22, 0.36); ear.rotation.z = -sx * 0.18; g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), dark);
    eye.position.set(sx * 0.1, 1.01, 0.62); g.add(eye);
    const paw = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.38, 8), furBelly);
    paw.position.set(sx * 0.16, 0.19, 0.36); g.add(paw);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 6, 14), collarMat);
  collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.77, 0.32); g.add(collar);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.09, 8, 12, Math.PI * 1.35), furBelly);
  tail.position.set(0, 0.72, -0.45); tail.rotation.y = Math.PI / 2; g.add(tail);
  g.userData.tail = tail;
  return g;
}

export async function startDaLat({ $, scene, camera, renderer, sun, hemi, me, mine, cam, input, sound, store, toast, coarse, show, wait, switchCity, onlineSetup }) {
  const root = new THREE.Group();
  root.name = 'dalat-world';
  scene.add(root);

  show('Tải dữ liệu bản đồ thật Đà Lạt (Overture 2026-12)', 0.12);
  await wait(0);
  const realMap = await loadDaLatRealMap(PROFILE.dataUrl);
  const heightAt = (x, z) => realMap.heightAt(x, z);
  const { x0, x1, z0, z1 } = PROFILE.bounds;

  // Shared textures
  const texAsphalt = loadSharedTex('./tex/streets/asphalt.webp', 1, 1);
  const texFootpath = loadSharedTex('./tex/streets/footpath.webp', 1, 1);
  const texGrass = loadSharedTex('./tex/streets/grass.webp', 40, 40);
  const texPlaster = loadSharedTex('./tex/buildings/plaster.webp', 2, 2);
  const texRoofTile = loadSharedTex('./tex/buildings/roof_tile.webp', 3, 2);

  // ---------- Sky dome ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color('#5b8bb8') },
      mid: { value: new THREE.Color('#b9d4e6') },
      low: { value: new THREE.Color('#f2e8dc') },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 low; void main(){ float y = clamp(normalize(vDir).y, 0.0, 1.0); vec3 c = mix(low, mid, smoothstep(0.0, 0.25, y)); c = mix(c, top, smoothstep(0.22, 0.85, y)); gl_FragColor = vec4(c, 1.0); }',
  });
  root.add(new THREE.Mesh(new THREE.SphereGeometry(2900, 32, 18), skyMat));

  // ---------- Real 3D Terrain, Water, Roads & Buildings ----------
  show('Dựng địa hình, Hồ Xuân Hương & 5.860 nhà thật', 0.35);
  await wait(0);
  const waterMat = new THREE.MeshStandardMaterial({ color: '#2b7d88', roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.9 });
  const realGroup = realMap.build3D({ texGrass, texAsphalt, texPlaster, waterMat });
  root.add(realGroup);

  const colliders = [];
  const addBoxCollider = (cx, cz, hw, hd) => colliders.push({ t: 'box', x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd });
  const addCylCollider = (cx, cz, r) => colliders.push({ t: 'cyl', x: cx, z: cz, r });
  const lamps = [];
  const boats = [];
  const mists = [];
  const steams = [];
  const dogs = [];
  const npcs = [];
  const roadCars = [];
  const interactables = [];
  const coldRefs = [];
  const rand = seeded(20261229);

  const visited = new Set(store.get('dalat.visited', []));
  let moodIdx = Math.max(0, MOODS.findIndex(m => m.id === store.get('dalat.mood', 'morning')));
  let wearMode = store.get('dalat.wearMode', 'auto');
  let photosTaken = Number(store.get('dalat.photos', 0)) || 0;
  let home = store.get('home.dalat', null); // per-city Home!
  let skySpotId = store.get('dalat.skySpot', PROFILE.skySpots[0].id);

  // ---------- Soft radial mist wisps over real Ho Xuan Huong ----------
  const mistCanvas = document.createElement('canvas');
  mistCanvas.width = 128; mistCanvas.height = 128;
  const mg = mistCanvas.getContext('2d');
  const grad = mg.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(235, 245, 250, 0.36)');
  grad.addColorStop(0.55, 'rgba(235, 245, 250, 0.14)');
  grad.addColorStop(1, 'rgba(235, 245, 250, 0)');
  mg.fillStyle = grad; mg.fillRect(0, 0, 128, 128);
  const mistTex = new THREE.CanvasTexture(mistCanvas);
  const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 20; i++) {
    const mx = -620 + rand() * 1240;
    const mz = -620 + rand() * 880;
    if (!realMap.inLake(mx, mz)) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(75 + rand() * 65, 42 + rand() * 36), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(mx, 1.3 + rand() * 2.8, mz);
    m.userData = { x0: mx, ph: rand() * Math.PI * 2, spd: 0.08 + rand() * 0.12 };
    root.add(m); mists.push(m);
  }

  // ---------- 3D Drizzle streaks (LineSegments) ----------
  const rainCount = coarse ? 340 : 720;
  const rainPos = new Float32Array(rainCount * 6);
  const rainSeeds = [];
  for (let i = 0; i < rainCount; i++) {
    const x = (Math.random() - 0.5) * 80, y = Math.random() * 30, z = (Math.random() - 0.5) * 80;
    const len = 0.85 + Math.random() * 0.55; rainSeeds.push(len);
    const k = i * 6;
    rainPos[k] = x; rainPos[k + 1] = y; rainPos[k + 2] = z;
    rainPos[k + 3] = x + 0.14; rainPos[k + 4] = y - len; rainPos[k + 5] = z + 0.05;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: '#d7e6f2', transparent: true, opacity: 0, depthWrite: false });
  const rainPts = new THREE.LineSegments(rainGeo, rainMat);
  rainPts.frustumCulled = false;
  root.add(rainPts);

  // ---------- Shared trees from vt3d-plants.js across real green hills ----------
  show('Trồng rừng thông & cây xanh thật', 0.55);
  await wait(0);
  let sharedPlants = null;
  try { sharedPlants = vt3dPlants(); } catch (e) { console.warn('vt3dPlants', e); }
  const treeDefs = Object.entries(PROFILE.flora).map(([id, w]) => ({ id, s: id === 'philao' ? 0.95 : 0.78, w }));
  const pickTreeId = () => {
    const r = rand(); let acc = 0;
    for (const d of treeDefs) { acc += d.w; if (r <= acc) return d.id; }
    return 'philao';
  };
  const buckets = new Map();
  let planted = 0, tries = 0;
  const maxTrees = coarse ? 260 : 420;
  while (planted < maxTrees && tries++ < 3600) {
    const x = -1400 + rand() * 2800;
    const z = -1150 + rand() * 2150;
    if (realMap.inLake(x, z)) continue;
    if (Math.hypot(x - 11, z - 321) < 62) continue; // Lam Vien plaza
    if (Math.hypot(x + 839, z + 100) < 42) continue; // Cho Da Lat
    const y = heightAt(x, z);
    // Prefer hillsides, Doi Cu, parks & lake edges
    const nearDoiCu = Math.hypot(x + 327, z + 509) < 280;
    if (!nearDoiCu && y < 4.5 && rand() < 0.65) continue;
    const id = pickTreeId();
    const def = treeDefs.find(q => q.id === id);
    if (!buckets.has(id)) buckets.set(id, []);
    buckets.get(id).push({ x, y, z, a: rand() * Math.PI * 2, s: (0.85 + rand() * 0.7) * def.s });
    planted++;
  }
  if (sharedPlants?.geos) {
    const dummy = new THREE.Object3D();
    for (const [id, list] of buckets) {
      const geo = sharedPlants.geos[id]; if (!geo || !list.length) continue;
      const im = new THREE.InstancedMesh(geo, sharedPlants.mat, list.length);
      im.customDepthMaterial = sharedPlants.depth;
      im.receiveShadow = true;
      list.forEach((p, i) => {
        dummy.position.set(p.x, p.y - 0.25, p.z);
        dummy.rotation.set(0, p.a, 0);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      root.add(im);
    }
  }

  // ---------- 9 Detailed Da Lat Landmarks at real coordinates ----------
  show('Dựng các địa danh Đà Lạt', 0.72);
  await wait(0);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#273a38', roughness: 0.5, metalness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.35 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#eb8f2f', roughness: 0.4 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: texRoofTile, color: '#be4d36', roughness: 0.8 });
  const plasterCream = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#f3dfb2', roughness: 0.86 });

  // 1) Quang truong Lam Vien (11, 321) — Atiso & Da Quy
  {
    const cx = 11, cz = 321, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(52, 54, 1.2, 48), new THREE.MeshStandardMaterial({ map: texFootpath, color: '#d8d2c6', roughness: 0.92 }));
    plaza.position.y = -0.35; plaza.receiveShadow = true; g.add(plaza);
    const atiso = new THREE.Mesh(new THREE.IcosahedronGeometry(11, 1), new THREE.MeshStandardMaterial({ color: '#398e62', roughness: 0.22, metalness: 0.25, emissive: '#16452e', emissiveIntensity: 0.28 }));
    atiso.scale.set(0.9, 1.42, 0.9); atiso.position.set(-18, 12.8, 14); g.add(atiso);
    const atisoBase = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 8.6, 3.4, 10), new THREE.MeshStandardMaterial({ color: '#2b5e42', roughness: 0.6 }));
    atisoBase.position.set(-18, 1.7, 14); g.add(atisoBase);
    const flowerG = new THREE.Group(); flowerG.position.set(18, 9.2, 16); flowerG.rotation.set(0.32, -0.5, -0.22);
    const petalMat = new THREE.MeshStandardMaterial({ color: '#f3be2b', roughness: 0.28, emissive: '#6e4e08', emissiveIntensity: 0.22 });
    const center = new THREE.Mesh(new THREE.SphereGeometry(5.8, 18, 12), new THREE.MeshStandardMaterial({ color: '#4f3812', roughness: 0.18, metalness: 0.5 }));
    center.scale.set(1, 0.55, 1); flowerG.add(center);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(2.7, 8.5, 5), petalMat);
      petal.rotation.z = -Math.PI / 2; petal.rotation.y = -a;
      petal.position.set(Math.cos(a) * 8.6, 0, Math.sin(a) * 8.6); petal.scale.set(1, 1, 0.48); flowerG.add(petal);
    }
    g.add(flowerG);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.8, 8.2, 12), new THREE.MeshStandardMaterial({ color: '#4d7a47', roughness: 0.75 }));
    stem.position.set(18, 4.1, 16); g.add(stem);
    root.add(g);
    addCylCollider(cx - 18, cz + 14, 8.8);
    addCylCollider(cx + 18, cz + 16, 6.4);
  }

  // 2) Ho Xuan Huong swan boats near southern shore (-109, 245)
  for (const [bx, bz, ba] of [[-128, 185, 0.5], [-85, 175, -0.7], [-45, 165, 2.2]]) {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), whiteMat);
    hull.scale.set(0.85, 0.42, 1.35); hull.position.y = 0.55; b.add(hull);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 8), whiteMat);
    neck.position.set(0, 1.75, 1.85); neck.rotation.x = 0.28; b.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), whiteMat);
    head.position.set(0, 2.85, 2.15); b.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), beakMat);
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 2.8, 2.65); b.add(beak);
    b.position.set(bx, 0.35, bz); b.rotation.y = ba;
    b.userData = { ph: rand() * Math.PI * 2 };
    root.add(b); boats.push(b);
  }

  // 3) Thuy Ta (-512, 66)
  {
    const x = -512, z = 66, y = Math.max(0.5, heightAt(x, z));
    const g = new THREE.Group(); g.position.set(x, y, z);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 2.2, 16), whiteMat);
    deck.position.y = 1.0; g.add(deck);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 6.2, 16), whiteMat);
    top.position.y = 5.2; g.add(top);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 1.0, 16), new THREE.MeshStandardMaterial({ color: '#39705b', roughness: 0.6 }));
    roof.position.y = 8.6; g.add(roof);
    root.add(g);
  }

  // 4) Cho Da Lat (-839, -100)
  {
    const cx = -839, cz = -100, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(42, 11, 22), plasterCream);
    body.position.y = 5.5; g.add(body);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(34, 5.5, 18), plasterCream);
    upper.position.y = 13.7; g.add(upper);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(25, 6.4, 4), roofTileMat);
    roof.scale.set(1.2, 1, 0.7); roof.rotation.y = Math.PI / 4; roof.position.y = 19.2; g.add(roof);
    root.add(g);
    addBoxCollider(cx, cz, 21, 11);
  }

  // 5) Nha tho Con Ga (-860, 575)
  {
    const cx = -860, cz = 575, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.85;
    const pink = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#d47f78', roughness: 0.85 });
    const slate = new THREE.MeshStandardMaterial({ map: texRoofTile, color: '#5b535e', roughness: 0.82 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 34), pink); nave.position.y = 6; g.add(nave);
    const nr = new THREE.Mesh(new THREE.ConeGeometry(12.2, 6.8, 4), slate); nr.rotation.y = Math.PI / 4; nr.scale.set(1, 1, 2.15); nr.position.y = 15.2; g.add(nr);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7, 29, 7), pink); tower.position.set(0, 14.5, 15.5); g.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 12.5, 4), slate); spire.rotation.y = Math.PI / 4; spire.position.set(0, 35, 15.5); g.add(spire);
    const rooster = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), new THREE.MeshStandardMaterial({ color: '#f5cb42', metalness: 0.7, roughness: 0.25 }));
    rooster.position.set(0, 41.8, 15.5); g.add(rooster);
    root.add(g);
    addBoxCollider(cx, cz, 12, 18);
  }

  // 6) Ga Da Lat (1056, -11) — 3 iconic triangular gables
  {
    const cx = 1056, cz = -11, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = -Math.PI / 2;
    const yellow = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#f2cf78', roughness: 0.84 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(36, 9, 14), yellow); body.position.y = 4.5; g.add(body);
    for (const gx of [-11, 0, 11]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(6.8, 11, 4), roofTileMat);
      peak.rotation.y = Math.PI / 4; peak.scale.set(1.0, 1.0, 1.45);
      peak.position.set(gx, 14.2, 0); g.add(peak);
    }
    root.add(g);
    addBoxCollider(cx, cz, 10, 18);
  }

  // 7) Cao dang Su pham Da Lat (1133, -310) — red brick arc & bell tower
  {
    const cx = 1133, cz = -310, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const brick = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#b85341', roughness: 0.86 });
    const arc = new THREE.Mesh(new THREE.BoxGeometry(54, 12, 12), brick); arc.position.y = 6; g.add(arc);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.5, 36, 7.5), brick); tower.position.set(27, 18, 0); g.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(5.5, 9, 4), roofTileMat); cap.rotation.y = Math.PI / 4; cap.position.set(27, 40, 0); g.add(cap);
    root.add(g);
    addBoxCollider(cx, cz, 28, 7);
  }

  // 8) Vuon hoa TP Da Lat (359, -763) — colorful flowerbeds & entrance arch
  {
    const cx = 359, cz = -763, by = heightAt(cx, cz);
    const cols = ['#7fa6e8', '#b594e0', '#f5c43b', '#e88fb0', '#ed704b'];
    for (let i = 0; i < 36; i++) {
      const a = rand() * Math.PI * 2, r = 8 + rand() * 34;
      const fx = cx + Math.cos(a) * r, fz = cz + Math.sin(a) * r;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + rand() * 0.9, 0), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.78 }));
      fl.position.set(fx, heightAt(fx, fz) + 0.8, fz);
      root.add(fl);
    }
  }

  // World labels for all 9 landmarks
  for (const p of DALAT_PLACES) {
    const sp = makeLabelSprite(p.n, 'rgba(20, 44, 52, 0.86)', '#fff7e6', 22, false);
    sp.position.set(p.x, heightAt(p.x, p.z) + (p.id === 'nha-tho-con-ga' || p.id === 'su-pham' ? 46 : 24), p.z);
    root.add(sp);
  }

  // ---------- Street vendors & Dog photo spot at real Lam Vien Square (11, 321) ----------
  function spawnNPC(x, z, a, opts = {}) {
    const look = opts.look || randomLook(rand, opts.age || 'lon');
    const p = new Person(look, coarse, false);
    p.root.position.set(x, heightAt(x, z), z);
    p.root.rotation.y = a;
    root.add(p.root);
    const cold = attachColdWear(p, { seed: Math.floor(rand() * 100) + npcs.length });
    coldRefs.push(cold);
    npcs.push({ person: p, cold, x, z, a });
  }

  const vendorSpecs = [
    { id: 'banh-trang', title: 'Bánh tráng nướng', toast: 'Đã mua 1 bánh tráng nướng nóng giòn (25.000đ) — thơm lừng hành lá & trứng!', x: -10, z: 304, a: 2.9, col: '#c83e37', steam: true },
    { id: 'sua-dau-nanh', title: 'Sữa đậu nành nóng', toast: 'Đã uống ly sữa đậu nành nóng (15.000đ) — ấm bụng giữa tiết trời Đà Lạt!', x: 2, z: 300, a: 3.1, col: '#d99a2b', steam: true },
    { id: 'khoai-nuong', title: 'Khoai nướng · Bắp nướng', toast: 'Đã mua khoai lang mật nướng than hồng (20.000đ) — ngọt thơm khó cưỡng!', x: 18, z: 300, a: -3.0, col: '#7a4f38', steam: true },
    { id: 'dau-hoa', title: 'Gánh dâu tây & hoa tươi', toast: 'Đã mua hộp dâu tây Đà Lạt & bó cẩm tú cầu nhỏ (60.000đ)!', x: 30, z: 306, a: -2.5, col: '#3a845d', steam: false },
  ];
  const cartWood = new THREE.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.85 });
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#2b6fa8', roughness: 0.6 });
  for (const v of vendorSpecs) {
    const vy = heightAt(v.x, v.z);
    const g = new THREE.Group(); g.position.set(v.x, vy, v.z); g.rotation.y = v.a;
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.15, 1.45), cartWood); body.position.y = 0.92; g.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 1.65), new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: 0.65 })); top.position.y = 1.54; g.add(top);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6), poleMat); pole.position.set(0, 1.4, 0); g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(2.15, 0.85, 8), new THREE.MeshStandardMaterial({ color: v.col, roughness: 0.72 })); umb.position.set(0, 3.05, 0); g.add(umb);
    const lant = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: '#ffdf9e', emissive: '#ff9d3b', emissiveIntensity: 1.2 })); lant.position.set(1.2, 2.35, 0.55); g.add(lant); lamps.push(lant);
    for (const sx of [-0.9, 0.9]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.42, 8), stoolMat); st.position.set(sx, 0.21, 1.35); g.add(st); }
    if (v.steam) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.4, 12), new THREE.MeshStandardMaterial({ color: '#b4bcc2', metalness: 0.6, roughness: 0.35 })); pot.position.set(-0.6, 1.78, 0.1); g.add(pot);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), mistMat); sm.position.set(v.x, vy + 2.2, v.z); sm.userData = { y0: vy + 2.0, ph: rand() * Math.PI * 2 }; root.add(sm); steams.push(sm);
    } else {
      for (const [bx, c] of [[-0.8, '#d43636'], [0, '#e36b9c'], [0.8, '#6e96e3']]) { const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.34, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); basket.position.set(bx, 1.78, 0.1); g.add(basket); }
    }
    root.add(g);
    const sp = makeLabelSprite(v.title, 'rgba(92, 42, 28, 0.9)', '#fff5dc', 3.8, true);
    sp.position.set(v.x, vy + 4.1, v.z); root.add(sp);
    spawnNPC(v.x - Math.sin(v.a) * 1.35, v.z - Math.cos(v.a) * 1.35, v.a);
    addBoxCollider(v.x, v.z, 1.6, 0.85);
    interactables.push({ id: v.id, x: v.x, z: v.z, r: 6.5, label: `Mua: ${v.title} (E)`, action: () => { sound.chime?.(); toast(v.toast); } });
  }

  // Fluffy dog photo spot (Alaska & Samoyed) at real Lam Vien Square
  {
    const dx = 11, dz = 324, dy = heightAt(dx, dz);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 4.4), new THREE.MeshStandardMaterial({ color: '#9c3d3f', roughness: 0.94 }));
    rug.position.set(dx, dy + 0.08, dz); root.add(rug);
    const d1 = makeFluffyDog('alaska'); d1.position.set(dx - 1.3, dy + 0.15, dz); d1.rotation.y = Math.PI + 0.25; root.add(d1); dogs.push(d1);
    const d2 = makeFluffyDog('samoyed'); d2.position.set(dx + 1.3, dy + 0.15, dz + 0.2); d2.rotation.y = Math.PI - 0.2; root.add(d2); dogs.push(d2);
    const sp = makeLabelSprite('Chụp hình với cún', 'rgba(42, 74, 92, 0.9)', '#fff6df', 4.2, true);
    sp.position.set(dx, dy + 3.0, dz); root.add(sp);
    spawnNPC(dx + 2.8, dz - 0.8, Math.PI - 0.4);
    interactables.push({
      id: 'dog-photo', x: dx, z: dz, r: 8.0,
      label: 'Chụp hình với cún (E)',
      action: () => {
        photosTaken += 1;
        store.set('dalat.photos', photosTaken);
        sound.chime?.();
        const fl = document.createElement('div');
        fl.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0.85;z-index:99;pointer-events:none;transition:opacity 0.45s ease';
        document.body.append(fl);
        requestAnimationFrame(() => { fl.style.opacity = '0'; setTimeout(() => fl.remove(), 480); });
        toast(`Tách! Ảnh kỷ niệm với Alaska & Samoyed ở Quảng trường Lâm Viên (tổng ${photosTaken} ảnh).`);
      },
    });
  }

  // Extra strolling visitors near Lam Vien & southern lake shore
  spawnNPC(0, 314, 1.4);
  spawnNPC(20, 312, -1.6);
  spawnNPC(-106, 240, Math.PI - 0.5);

  // ---------- Shared vehicles driving along a real road near southern shore ----------
  const sampleRoad = realMap.data.roads.find(r => r.n && r.n.includes('Trần Quốc Toản') && r.p.length >= 16)
    || realMap.data.roads.find(r => (r.k === 'primary' || r.k === 'secondary') && r.p.length >= 16);
  if (sampleRoad) {
    const pts = [];
    for (let i = 0; i < sampleRoad.p.length; i += 2) pts.push([sampleRoad.p[i], sampleRoad.p[i + 1]]);
    for (const vc of [
      { kind: 'car', c: '#3f7f6b', k: 'vf3', t: 0.1, spd: 0.04, off: 2.2 },
      { kind: 'bike', c: '#c8232c', k: 'evo', t: 0.4, spd: 0.07, off: -2.0 },
      { kind: 'bike', c: '#f0a81e', k: 'so', t: 0.72, spd: -0.06, off: 2.0 },
    ]) {
      try {
        const m = (vc.kind === 'bike' ? makeBike : makeCar)(vc.c, vc.k);
        root.add(m.root);
        roadCars.push({ veh: m, pts, t: vc.t, spd: vc.spd, off: vc.off });
      } catch (e) { console.warn('vehicle', e); }
    }
  }

  // ---------- Mood, real-clock temperature & coldwear ----------
  function currentTemp() {
    const m = MOODS[moodIdx];
    if (m.temp !== null) return m.temp;
    return tempAt(PROFILE, gameTime().h, new Date().getUTCMonth(), m.rain);
  }
  function updateColdWearUI() {
    const m = MOODS[moodIdx];
    const tmp = currentTemp();
    const lv = wearMode === 'on' ? { jacket: true, scarf: true, beanie: true } : wearMode === 'off' ? { jacket: false, scarf: false, beanie: false } : coldLevel(tmp);
    for (const c of coldRefs) c.update(lv, 'auto');
    const wearBtn = $('#dl-wear-btn');
    if (wearBtn) wearBtn.textContent = wearMode === 'auto' ? `Đồ lạnh: Tự động (${tmp}°C)` : wearMode === 'on' ? 'Đồ lạnh: Luôn mặc' : 'Đồ lạnh: Tắt';
    const mb = $('#dl-mood-btn');
    if (mb) mb.textContent = `${m.n} · ${tmp}°C`;
  }
  function applyMood(idx) {
    moodIdx = (idx + MOODS.length) % MOODS.length;
    const m = MOODS[moodIdx];
    store.set('dalat.mood', m.id);
    scene.background = new THREE.Color(m.bg);
    scene.fog = new THREE.FogExp2(m.fog, m.fogD);
    skyMat.uniforms.top.value.set(m.skyTop);
    skyMat.uniforms.mid.value.set(m.skyMid);
    skyMat.uniforms.low.value.set(m.skyLow);
    sun.color.set(m.sunCol); sun.intensity = m.sunInt; sun.position.set(...m.sunPos);
    hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemiInt;
    mistMat.opacity = 0.85 * m.mist;
    rainMat.opacity = m.rain * 0.72;
    rainPts.visible = m.rain > 0.01;
    AIR.wind.value = m.wind;
    AIR.night.value = m.night;
    updateColdWearUI();
  }

  // ---------- Player spawn (Home or real Lam Vien Square) ----------
  const sp0 = home && Number.isFinite(home.x) ? home : PROFILE.spawn;
  me.x = sp0.x; me.z = sp0.z; me.a = sp0.a ?? Math.PI; me.v = 0; me.vy = 0; me.air = false;
  me.y = heightAt(me.x, me.z);
  cam.yaw = me.a; cam.pitch = 0.2; cam.zoom = 1;
  scene.add(me.doll.root);
  me.doll.root.position.set(me.x, me.y, me.z);
  me.doll.root.rotation.y = me.a;
  const playerCold = attachColdWear(me.doll, { seed: 0, jacketColor: '#7a2f32', scarfColor: '#e2b24e', beanieColor: '#2c3d59' });
  coldRefs.push(playerCold);
  applyMood(moodIdx);

  function resolve(p, rad = 0.65) {
    p.x = clamp(p.x, x0 + 40, x1 - 40);
    p.z = clamp(p.z, z0 + 40, z1 - 40);
    for (const c of colliders) {
      if (c.t === 'cyl') {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + rad;
        if (d < min) { const l = d || 1; p.x = c.x + (dx / l) * min; p.z = c.z + (dz / l) * min; }
      } else {
        const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);
        const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d < rad) { if (d > 0.001) { p.x = cx + (dx / d) * rad; p.z = cz + (dz / d) * rad; } else p.z = c.z1 + rad; }
      }
    }
  }

  // ---------- Real 2D mini-map & full map ----------
  const miniCanvas = $('#mini canvas'), mapCanvas = $('#mapc');
  function drawRealMap(g, w, h, cx, cz, k, isMini) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#dde9d7'; g.fillRect(0, 0, w, h);
    realMap.draw2D(g, w, h, cx, cz, k);
    for (const p of DALAT_PLACES) {
      const px = w / 2 + (p.x - cx) * k, py = h / 2 + (p.z - cz) * k;
      g.fillStyle = visited.has(p.id) ? '#2f8a5b' : '#c84b36';
      g.beginPath(); g.arc(px, py, isMini ? 3.5 : 6.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff6df'; g.lineWidth = isMini ? 1 : 2; g.stroke();
      if (!isMini) {
        g.font = '700 12px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center';
        const tw = g.measureText(p.n).width + 10;
        g.fillStyle = 'rgba(255,248,232,0.92)';
        g.beginPath(); g.roundRect(px - tw / 2, py - 24, tw, 18, 6); g.fill();
        g.fillStyle = '#18333a'; g.fillText(p.n, px, py - 11);
      }
    }
    const px = w / 2 + (me.x - cx) * k, py = h / 2 + (me.z - cz) * k;
    g.save(); g.translate(px, py); g.rotate(-me.a);
    g.fillStyle = '#d8342b'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, isMini ? 7 : 10); g.lineTo(isMini ? -5 : -7, isMini ? -5 : -7); g.lineTo(isMini ? 5 : 7, isMini ? -5 : -7); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }

  let mapOpen = false, firstPerson = false, activePrompt = null;
  function sizeMap() {
    const d = Math.min(2, devicePixelRatio || 1);
    mapCanvas.width = innerWidth * d; mapCanvas.height = innerHeight * d;
    if (miniCanvas) {
      const r = miniCanvas.getBoundingClientRect();
      miniCanvas.width = Math.max(100, Math.round((r.width || 112) * d));
      miniCanvas.height = Math.max(100, Math.round((r.height || 112) * d));
    }
  }
  function drawFullMap() {
    const d = mapCanvas.width / Math.max(1, innerWidth);
    const g = mapCanvas.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    drawRealMap(g, innerWidth, innerHeight, 0, -90, Math.min(innerWidth / 2550, innerHeight / 1750), false);
  }
  function openMap(on) {
    mapOpen = on; $('#map').hidden = !on; $('#hud').hidden = on; input.on = !on; input.release?.();
    if (on) { sizeMap(); drawFullMap(); $('#mapx').focus({ preventScroll: true }); }
    else $('#view').focus({ preventScroll: true });
  }
  const teleportTo = p => {
    me.x = p.x; me.z = p.z; me.a = p.a ?? Math.PI; me.v = 0; me.y = heightAt(p.x, p.z); cam.yaw = me.a;
    openMap(false);
    toast(`Đã tới ${p.n}`);
  };
  $('#mini').onclick = () => openMap(true);
  $('#mapx').onclick = () => openMap(false);
  mapCanvas.onclick = e => {
    const k = Math.min(innerWidth / 2550, innerHeight / 1750);
    const wx = (e.clientX - innerWidth / 2) / k;
    const wz = (e.clientY - innerHeight / 2) / k - 90;
    let best = null, bd = 140;
    for (const p of DALAT_PLACES) { const d = Math.hypot(p.x - wx, p.z - wz); if (d < bd) { bd = d; best = p; } }
    if (best) teleportTo(best);
  };

  // ---------- HUD Bar & Pause Menu ----------
  const hudEl = $('#hud');
  const bar = document.createElement('div');
  bar.id = 'dl-bar';
  bar.style.cssText = 'position:fixed;top:calc(16px + var(--t));right:calc(72px + var(--r));z-index:4;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;align-items:center;max-width:calc(100vw - 230px)';
  const pillStyle = "min-height:40px;padding:0 12px;border-radius:999px;background:rgba(16,58,74,.82);color:#fff6df;border:1px solid rgba(255,246,223,.35);font:700 13px 'Be Vietnam Pro',sans-serif;cursor:pointer;white-space:nowrap";
  bar.innerHTML = `<button type="button" id="dl-mood-btn" style="${pillStyle}"></button>`
    + `<button type="button" id="dl-wear-btn" style="${pillStyle}"></button>`
    + `<button type="button" id="dl-home-btn" style="${pillStyle}">Đặt Home</button>`
    + `<button type="button" id="dl-city-btn" style="${pillStyle}">Đổi thành phố</button>`;
  hudEl.append(bar);

  const actBtn = document.createElement('button');
  actBtn.type = 'button'; actBtn.id = 'dl-act'; actBtn.hidden = true;
  actBtn.style.cssText = "position:fixed;left:50%;bottom:calc(96px + var(--b));transform:translateX(-50%);z-index:5;min-height:46px;padding:0 20px;border-radius:999px;background:#b8463e;color:#fff7e6;border:2px solid #fff2cf;font:700 15px 'Be Vietnam Pro',sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer";
  hudEl.append(actBtn);
  actBtn.onclick = () => activePrompt?.action();

  $('#dl-mood-btn').onclick = () => { applyMood(moodIdx + 1); const m = MOODS[moodIdx]; toast(`${m.n} · ${currentTemp()}°C`); };
  $('#dl-wear-btn').onclick = () => {
    wearMode = wearMode === 'auto' ? 'on' : wearMode === 'on' ? 'off' : 'auto';
    store.set('dalat.wearMode', wearMode); updateColdWearUI();
    toast(wearMode === 'auto' ? 'Đồ lạnh tự động theo nhiệt độ Đà Lạt' : wearMode === 'on' ? 'Đang mặc đủ áo khoác, khăn quấn & nón len' : 'Đã tắt lớp đồ lạnh');
  };
  $('#dl-home-btn').onclick = () => {
    home = { x: Math.round(me.x), z: Math.round(me.z), a: +me.a.toFixed(2), n: $('#street').textContent || 'Đà Lạt' };
    store.set('home.dalat', home);
    sound.chime?.();
    toast(`Đã đặt Home Đà Lạt tại: ${home.n}`);
  };
  $('#dl-city-btn').onclick = () => switchCity();
  updateColdWearUI();

  for (const sel of ['#phoneb', '#bagb', '#meb', '#chatb', '#huntb', '.onride', '#speed', '#cash', '#lift']) {
    const el = document.querySelector(sel); if (el) el.hidden = true;
  }
  $('#street').textContent = 'Quảng trường Lâm Viên, Đà Lạt';

  const drawPlacesList = () => {
    const el = $('#places');
    if (el) {
      el.innerHTML = '<h4>Địa danh thật (Overture 2026-12)</h4>'
        + DALAT_PLACES.map(p => `<button type="button" data-id="${p.id}" style="display:flex;justify-content:space-between;width:100%;text-align:left">${p.n}<small>${visited.has(p.id) ? 'Đã ghé' : 'Chưa ghé'}</small></button>`).join('')
        + '<h4>Điểm săn mây & đón sáng</h4>'
        + PROFILE.skySpots.map(s => `<button type="button" data-sky="${s.id}" style="display:flex;justify-content:space-between;width:100%;text-align:left">${s.n}<small>${s.id === skySpotId ? 'Đang chọn' : (s.kind === 'cloudHunt' ? 'Săn mây' : 'Ngắm cảnh')}</small></button>`).join('');
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.id) { const p = DALAT_PLACES.find(q => q.id === b.dataset.id); if (p) { setMenu(false); teleportTo(p); } }
        else if (b.dataset.sky) {
          skySpotId = b.dataset.sky; store.set('dalat.skySpot', skySpotId);
          const s = PROFILE.skySpots.find(q => q.id === skySpotId);
          drawPlacesList();
          toast(`Đã hẹn sáng 05:00 tại ${s.n}: ${s.desc}`);
        }
      };
    }
    const cnt = $('#count');
    if (cnt) cnt.textContent = `Đã ghé ${visited.size}/${DALAT_PLACES.length} địa danh thật Đà Lạt. Chọn một nơi để đến ngay.`;
  };
  drawPlacesList();

  const setMenu = open => {
    if (open) drawPlacesList();
    $('#menu').hidden = !open; input.on = !open && !mapOpen; input.release?.();
    if (open) $('#resume').focus({ preventScroll: true }); else $('#view').focus({ preventScroll: true });
  };
  $('#open').onclick = () => setMenu(true);
  $('#resume').onclick = () => setMenu(false);
  $('#more').onclick = () => { $('#drawer').hidden = !$('#drawer').hidden; };
  const townBtn = $('#town');
  if (townBtn) { townBtn.hidden = false; const b = townBtn.querySelector('b'); if (b) b.textContent = 'Đà Lạt'; townBtn.onclick = () => switchCity(); }

  addEventListener('keydown', e => {
    if (e.code === 'KeyV' && !mapOpen && $('#menu').hidden && $('#title').hidden) { firstPerson = !firstPerson; toast(firstPerson ? 'Góc nhìn thứ nhất' : 'Góc nhìn thứ ba'); }
    else if (e.code === 'KeyE' && !mapOpen && $('#menu').hidden && $('#title').hidden && activePrompt) activePrompt.action();
    else if (e.code === 'KeyM' && $('#title').hidden && $('#menu').hidden) openMap(!mapOpen);
    else if (e.code === 'Escape') { if (passport.isOpen) passport.close(); else if (mapOpen) openMap(false); else if (!$('#menu').hidden) setMenu(false); }
  });

  // ---------- Title start ----------
  const view = $('#view');
  let started = false;
  function begin() {
    started = true; $('#title').hidden = true; $('#credit').hidden = true; $('#hud').hidden = false;
    input.on = true; sound.start?.(); dlAudio.start(); dlAudio.update(MOODS[moodIdx].wind, MOODS[moodIdx].rain);
    view.focus({ preventScroll: true }); sizeMap();
    toast('Chào mừng tới Đà Lạt thật (Overture 2026-12 + AWS DEM)! Mở M để bay tới 9 địa danh.');
  }
  $('#ready').onsubmit = e => { e.preventDefault(); begin(); };

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 70 : 58; camera.updateProjectionMatrix();
    sizeMap(); if (mapOpen) drawFullMap();
  }
  addEventListener('resize', resize);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.35 : 1.6));
  sun.castShadow = !coarse;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 20, far: 420 });
  }
  resize();

  // ---------- Main loop ----------
  let t = 0, last = 0, lastMini = 0, curZone = '';
  function step(dt) {
    t += dt; AIR.t.value = t;
    for (const m of mists) m.position.x = m.userData.x0 + Math.sin(t * m.userData.spd + m.userData.ph) * 24;
    for (const s of steams) { const cy = (t * 0.55 + s.userData.ph) % 1; s.position.y = s.userData.y0 + cy * 1.9; s.scale.setScalar(0.85 + cy * 0.8); s.lookAt(camera.position); }
    for (const b of boats) { b.position.y = 0.35 + Math.sin(t * 1.6 + b.userData.ph) * 0.14; b.rotation.z = Math.sin(t * 1.1 + b.userData.ph) * 0.04; }
    for (const d of dogs) if (d.userData.tail) d.userData.tail.rotation.z = Math.sin(t * 5.2) * 0.25;
    if (rainPts.visible) {
      const rp = rainGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        const k = i * 6;
        let x = rp[k] + 2.2 * dt, y = rp[k + 1] - 16.5 * dt, z = rp[k + 2] + 0.7 * dt;
        if (y < 0) y = 30; if (x > 40) x = -40; if (z > 40) z = -40;
        const len = rainSeeds[i];
        rp[k] = x; rp[k + 1] = y; rp[k + 2] = z; rp[k + 3] = x + 0.14; rp[k + 4] = y - len; rp[k + 5] = z + 0.05;
      }
      rainGeo.attributes.position.needsUpdate = true;
      rainPts.position.set(camera.position.x, Math.max(0, camera.position.y - 14), camera.position.z);
    }
    for (const n of npcs) { n.person.update?.(dt, { v: 0, air: false }); if (!n.cold.state.mounted) n.cold.update(currentTemp(), wearMode); }
    if (!playerCold.state.mounted) playerCold.update(currentTemp(), wearMode);

    for (const rc of roadCars) {
      const N = rc.pts.length - 1;
      rc.t = (rc.t + rc.spd * dt + 1) % 1;
      const fi = rc.t * N, i0 = Math.floor(fi) % N, i1 = (i0 + 1) % N, fr = fi - Math.floor(fi);
      const x0r = rc.pts[i0][0], z0r = rc.pts[i0][1], x1r = rc.pts[i1][0], z1r = rc.pts[i1][1];
      let dx = x1r - x0r, dz = z1r - z0r; const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      const cx = x0r + (x1r - x0r) * fr - dz * rc.off, cz = z0r + (z1r - z0r) * fr + dx * rc.off;
      rc.veh.root.position.set(cx, heightAt(cx, cz) + 0.34, cz);
      rc.veh.root.rotation.y = Math.atan2(dx * Math.sign(rc.spd), dz * Math.sign(rc.spd));
    }

    if (started && !mapOpen && $('#menu').hidden) {
      input.read();
      if (input.lookX || input.lookY) { cam.yaw -= input.lookX * 0.0055; cam.pitch = clamp(cam.pitch + input.lookY * 0.004, 0.04, 0.85); }
      if (input.zoom) cam.zoom = clamp(cam.zoom + input.zoom * 0.12, 0.55, 1.85);
      const mx = input.mx, my = input.my, spd = input.run ? 14 : 7.5, mag = Math.min(1, Math.hypot(mx, my));
      const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
      const dx = fx * my + rx * mx, dz = fz * my + rz * mx;
      if (mag > 0.05) {
        const len = Math.hypot(dx, dz) || 1;
        me.x += (dx / len) * spd * mag * dt; me.z += (dz / len) * spd * mag * dt;
        me.a += wrap(Math.atan2(dx, dz) - me.a) * ease(12, dt); me.v = spd * mag;
      } else me.v = 0;
      resolve(me, 0.7);
      const groundY = heightAt(me.x, me.z);
      if (input.hit('Space') && !me.air) { me.vy = 6.2; me.air = true; }
      if (me.air) { me.vy -= 18 * dt; me.y += me.vy * dt; if (me.y <= groundY) { me.y = groundY; me.vy = 0; me.air = false; } }
      else me.y += (groundY - me.y) * ease(16, dt);
      input.clearFrame();
      me.doll.root.visible = !firstPerson;
      me.doll.root.position.set(me.x, me.y, me.z);
      me.doll.root.rotation.y = me.a;
      me.doll.update?.(dt, { v: me.v, air: me.air });

      let near = null, nd = 1e9;
      for (const p of DALAT_PLACES) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < p.r && d < nd) { nd = d; near = p; } }
      const nextZone = near ? near.n : 'Đà Lạt (bản đồ thật)';
      if (nextZone !== curZone) {
        curZone = nextZone; $('#street').textContent = curZone;
        if (near?.id === 'nha-tho-con-ga') dlAudio.ringBell();
      }
      if (near && !visited.has(near.id)) {
        visited.add(near.id); store.set('dalat.visited', [...visited]);
        sound.chime?.();
        toast(`Đóng dấu hộ chiếu: ${near.n} — ${near.sub}`);
      }

      let bestAct = null, bd = 1e9;
      for (const it of interactables) { const d = Math.hypot(it.x - me.x, it.z - me.z); if (d < it.r && d < bd) { bd = d; bestAct = it; } }
      activePrompt = bestAct; actBtn.hidden = !bestAct; if (bestAct) actBtn.textContent = bestAct.label;
    }

    if (!started) {
      const a = 0.6 + t * 0.04;
      camera.position.set(11 + Math.sin(a) * 240, 82, 321 + Math.cos(a) * 220);
      camera.lookAt(-120, 8, -40);
    } else if (firstPerson) {
      camera.position.set(me.x, me.y + 1.65, me.z);
      camera.lookAt(me.x + Math.sin(cam.yaw) * 12, me.y + 1.65 - Math.sin(cam.pitch) * 6, me.z + Math.cos(cam.yaw) * 12);
    } else {
      const dist = 11 * cam.zoom;
      const cx = me.x - Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cz = me.z - Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cy = Math.max(heightAt(cx, cz) + 1.2, me.y + 2.3 + Math.sin(cam.pitch) * dist);
      camera.position.set(cx, cy, cz); camera.lookAt(me.x, me.y + 1.65, me.z);
    }

    if (sun.castShadow) {
      sun.target.position.set(me.x, me.y, me.z);
      const m = MOODS[moodIdx];
      sun.position.set(me.x + m.sunPos[0] * 0.4, me.y + m.sunPos[1] * 0.6, me.z + m.sunPos[2] * 0.4);
    }
    if (started && !mapOpen && miniCanvas && t - lastMini > 0.12) {
      lastMini = t;
      const g = miniCanvas.getContext('2d');
      drawRealMap(g, miniCanvas.width, miniCanvas.height, me.x, me.z, miniCanvas.width / 1100, true);
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.08, (now - last) / 1000 || 0.016);
    last = now; step(dt); renderer.render(scene, camera);
  }

  show('Mời bạn tới Đà Lạt thật', 0.94);
  await Promise.race([me.doll.ready, wait(10000)]);
  show('Sẵn sàng', 1);
  $('#boot').hidden = true;
  if (typeof onlineSetup === 'function') onlineSetup();
  $('#go').textContent = 'Vào Đà Lạt';
  $('#ready label').hidden = false; $('#remake').hidden = true; $('#town').hidden = false;
  const tb = $('#town b'); if (tb) tb.textContent = 'Đà Lạt';
  requestAnimationFrame(loop);
  window.__dalat = { PROFILE, DALAT_PLACES, MOODS, realMap, me, cam, teleportTo, applyMood, openMap, heightAt, interactables, coldRefs };
}
