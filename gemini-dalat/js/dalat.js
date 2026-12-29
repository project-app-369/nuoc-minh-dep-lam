// Real-world Da Lat 3D world powered by Overture Maps 2026-12-16.0 + AWS Terrain Tiles DEM.
// Follows 0-framework-chung.md & 7-spec-da-dia-phuong.md:
// - Reuses shared assets & systems: Person, vt3dPlants, hoa.js InstancedMesh, makeBike/makeCar,
//   PBR textures, coldwear.js (high-collar turtleneck, no scarves), Smooth (muot.js), shared wallet & vehicles.
// - Minimal HUD (no extra floating pill bars); all city actions live in #drawer & #menu.
// - Spatial alignment: cleared landmark footprints, road/building-checked trees, building & lake collisions.
import * as THREE from 'three';
import { AIR } from './air.js';
import { gameTime } from './gio.js';
import { Person, randomLook } from './person.js';
import { makeBike, makeCar } from './vehicles.js';
import { vt3dPlants } from './vt3d-plants.js';
import { medianBloomGeometry, flowerMaterial } from './hoa.js';
import { attachColdWear, coldLevel } from './coldwear.js';
import { loadDaLatRealMap } from './dalat-realmap.js';
import { CITY_PROFILES, STARTER_MONEY, tempAt, mountAirChip } from './city-profile.js';
import { createDaLatPassport } from './dalat-passport.js';
import { createDaLatAudio } from './dalat-audio.js';
import { createDaLatStars } from './dalat-sao.js';
import { createDaLatSliceOfLife, dalatSeasonFlowerPalette } from './dalat-doithuong.js';
import { createDaLatQuests } from './dalat-nhiemvu.js';
import { createDaLatExperiences } from './dalat-trai-nghiem.js';
import { AudioPlus } from './voice.js';
import { Smooth } from './muot.js';

const PROFILE = CITY_PROFILES.dalat;
export const DALAT_PLACES = PROFILE.landmarks;

const MOODS = [
  { id: 'auto', n: 'Giờ thực', temp: null, cloud: 0.25, rain: 0, mist: 0.9, wind: 0.45, bg: '#b8d1e2', fog: '#c7dce8', fogD: 0.0020, skyTop: '#5b8bb8', skyMid: '#b9d4e6', skyLow: '#f2e8dc', sunCol: '#ffe8c7', sunInt: 2.7, hemiSky: '#bcd8f2', hemiGround: '#5d735c', hemiInt: 1.25, sunPos: [-160, 140, 120], lamp: 0.25, night: 0.1 },
  { id: 'morning', n: 'Sương sớm', temp: 14, cloud: 0.4, rain: 0, mist: 1.05, wind: 0.45, bg: '#b8d1e2', fog: '#c7dce8', fogD: 0.0024, skyTop: '#5b8bb8', skyMid: '#b9d4e6', skyLow: '#f2e8dc', sunCol: '#ffe8c7', sunInt: 2.6, hemiSky: '#bcd8f2', hemiGround: '#5d735c', hemiInt: 1.25, sunPos: [-160, 130, 110], lamp: 0.2, night: 0.1 },
  { id: 'sunny', n: 'Nắng nhẹ', temp: 21, cloud: 0.08, rain: 0, mist: 0.22, wind: 0.3, bg: '#9fd0ee', fog: '#cde3ef', fogD: 0.0012, skyTop: '#3e84c4', skyMid: '#8bc4e8', skyLow: '#eef5f8', sunCol: '#fff3d6', sunInt: 3.3, hemiSky: '#cde6ff', hemiGround: '#788f68', hemiInt: 1.35, sunPos: [-110, 190, 120], lamp: 0.0, night: 0.0 },
  { id: 'drizzle', n: 'Mưa phùn', temp: 13, cloud: 0.86, rain: 1, mist: 1.25, wind: 0.85, bg: '#8fa3b3', fog: '#9eb0be', fogD: 0.0031, skyTop: '#566877', skyMid: '#8598a8', skyLow: '#b8c4ce', sunCol: '#d5e0eb', sunInt: 1.4, hemiSky: '#a8b8c8', hemiGround: '#4a5c50', hemiInt: 1.15, sunPos: [-90, 150, 90], lamp: 0.9, night: 0.45 },
  { id: 'sunset', n: 'Hoàng hôn', temp: 17, cloud: 0.35, rain: 0, mist: 0.55, wind: 0.4, bg: '#d6a48a', fog: '#d9b19a', fogD: 0.0018, skyTop: '#3e537d', skyMid: '#c48379', skyLow: '#f7c98b', sunCol: '#ffbe7d', sunInt: 3.1, hemiSky: '#ffd7b8', hemiGround: '#4c594b', hemiInt: 1.0, sunPos: [-220, 62, 60], lamp: 0.85, night: 0.55 },
  { id: 'night', n: 'Đêm sương', temp: 11, cloud: 0.55, rain: 0.35, mist: 1.15, wind: 0.55, bg: '#162436', fog: '#1b2b3f', fogD: 0.0029, skyTop: '#0a1220', skyMid: '#18283e', skyLow: '#2b4057', sunCol: '#9dbce6', sunInt: 0.82, hemiSky: '#4a688c', hemiGround: '#1a241d', hemiInt: 0.6, sunPos: [120, 170, -130], lamp: 2.0, night: 1.0 },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const vnd = n => Math.round(n).toLocaleString('vi-VN') + '\u00a0đ';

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

export async function startDaLat({ $, scene, camera, renderer, sun, hemi, me, mine, cam, input, sound, store, toast, coarse, device = coarse ? 'phone' : 'desktop', G, LEVEL, setLevel, level, show, wait, switchCity, onlineSetup }) {
  const root = new THREE.Group();
  root.name = 'dalat-world';
  scene.add(root);

  show('Tải dữ liệu bản đồ thật Đà Lạt (Overture 2026-12)', 0.12);
  await wait(0);
  const realMap = await loadDaLatRealMap(PROFILE.dataUrl);
  const heightAt = (x, z) => realMap.heightAt(x, z);
  const { x0, x1, z0, z1 } = PROFILE.bounds;

  // ---------- Shared Wallet, Health, Home-by-City & Persistent State ----------
  let money = store.get('tien', null);
  if (!Number.isFinite(money)) { money = STARTER_MONEY; store.set('tien', money); }
  let health = clamp(Number(store.get('suckhoe', 100)) || 100, 10, 100);
  const visited = new Set(store.get('dalat.visited', []));
  let moodIdx = Math.max(0, MOODS.findIndex(m => m.id === store.get('dalat.mood', 'morning')));
  let wearMode = store.get('dalat.wearMode', 'auto');
  let photosTaken = Number(store.get('dalat.photos', 0)) || 0;
  const homeByCity = store.get('homeByCity', {}) || {};
  let home = homeByCity.dalat || store.get('home.dalat', null);
  let skySpotId = store.get('dalat.skySpot', PROFILE.skySpots[0].id);
  const isPremium = () => !!store.get('premium', false);

  function addMoney(delta) {
    money = Math.max(0, Math.round(money + delta));
    store.set('tien', money);
    syncCashUI();
  }
  function addHealth(delta) {
    health = clamp(health + delta, 5, 100);
    store.set('suckhoe', Math.round(health));
  }

  // ---------- Shared Textures ----------
  const texAsphalt = loadSharedTex('./tex/streets/asphalt.webp', 1, 1);
  const texFootpath = loadSharedTex('./tex/streets/footpath.webp', 1, 1);
  const texGrass = loadSharedTex('./tex/streets/grass.webp', 40, 40);
  const texPlaster = loadSharedTex('./tex/buildings/plaster.webp', 2, 2);
  const texRoofTile = loadSharedTex('./tex/buildings/roof_tile.webp', 3, 2);

  // ---------- Sky Dome ----------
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
  const realGroup = realMap.build3D({ texGrass, texAsphalt, texPlaster, texRoofTile, waterMat });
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

  // ---------- Ambient Soundscape (daLat-audio.js) ----------
  const dlAudio = createDaLatAudio();
  dlAudio.setEnabled(sound.on);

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

  // ---------- Shared trees from vt3d-plants.js (checked against lake, roads & buildings) ----------
  show('Trồng rừng thông & hoa Đà Lạt', 0.55);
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
  while (planted < maxTrees && tries++ < 6000) {
    const x = -1400 + rand() * 2800;
    const z = -1150 + rand() * 2150;
    if (realMap.inLake(x, z)) continue;
    if (realMap.nearRoad(x, z, 2.4)) continue;
    if (realMap.inBuilding(x, z, 1.6)) continue;
    if (Math.hypot(x - 11, z - 321) < 62) continue;
    if (Math.hypot(x + 839, z + 100) < 42) continue;
    const y = heightAt(x, z);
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

  // ---------- Instanced Highland Flowers via shared hoa.js (Vườn hoa TP + Lâm Viên + bờ hồ) ----------
  {
    const flowerSpots = [];
    const dalatFlowerColors = dalatSeasonFlowerPalette(new Date().getMonth());
    // Vườn hoa Thành phố Đà Lạt (359, -763)
    for (let i = 0; i < 64; i++) {
      const a = rand() * Math.PI * 2, r = 6 + rand() * 34;
      const fx = 359 + Math.cos(a) * r, fz = -763 + Math.sin(a) * r;
      if (realMap.inLake(fx, fz) || realMap.nearRoad(fx, fz, 1.4)) continue;
      flowerSpots.push({ x: fx, z: fz, s: 1.0 + rand() * 0.65, a: rand() * Math.PI * 2, c: dalatFlowerColors[i % dalatFlowerColors.length] });
    }
    // Viền hoa quanh Quảng trường Lâm Viên (11, 321)
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const fx = 11 + Math.cos(a) * 48, fz = 321 + Math.sin(a) * 48;
      if (realMap.inLake(fx, fz) || realMap.nearRoad(fx, fz, 1.2)) continue;
      flowerSpots.push({ x: fx, z: fz, s: 0.95 + rand() * 0.35, a, c: dalatFlowerColors[(i + 2) % dalatFlowerColors.length] });
    }
    if (flowerSpots.length) {
      const bloomGeo = medianBloomGeometry();
      const bloomMat = flowerMaterial();
      const im = new THREE.InstancedMesh(bloomGeo, bloomMat, flowerSpots.length);
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      flowerSpots.forEach((f, i) => {
        dummy.position.set(f.x, heightAt(f.x, f.z), f.z);
        dummy.rotation.set(0, f.a, 0);
        dummy.scale.setScalar(f.s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, col.set(f.c));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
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
  const winGlassMat = new THREE.MeshStandardMaterial({ color: '#2b4052', roughness: 0.18, metalness: 0.45, emissive: '#ffdf9a', emissiveIntensity: 0.16 });
  const winTrimMat = new THREE.MeshStandardMaterial({ color: '#f5efe4', roughness: 0.72 });
  const addShadow = (grp) => { grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); };
  const addWindows = (grp, w, h, d, rows, cols, y0 = 0, wScale = 0.48, hScale = 0.56) => {
    const cw = w / (cols + 1), ch = h / (rows + 0.8);
    const pw = Math.max(0.7, cw * wScale), ph = Math.max(0.9, ch * hScale);
    const gWin = new THREE.BoxGeometry(pw, ph, 0.16);
    const gTrim = new THREE.BoxGeometry(pw + 0.24, ph + 0.24, 0.12);
    for (let r = 0; r < rows; r++) {
      const wy = y0 - h / 2 + ch * (r + 0.9);
      for (let c = 0; c < cols; c++) {
        const wx = -w / 2 + cw * (c + 1);
        for (const sz of [-1, 1]) {
          const t = new THREE.Mesh(gTrim, winTrimMat); t.position.set(wx, wy, sz * (d / 2 + 0.04)); grp.add(t);
          const m = new THREE.Mesh(gWin, winGlassMat); m.position.set(wx, wy, sz * (d / 2 + 0.09)); grp.add(m);
        }
      }
    }
  };
  const addSideWindows = (grp, w, h, d, rows, cols, y0 = 0, wScale = 0.48, hScale = 0.56) => {
    const cd = d / (cols + 1), ch = h / (rows + 0.8);
    const pw = Math.max(0.7, cd * wScale), ph = Math.max(0.9, ch * hScale);
    const gWin = new THREE.BoxGeometry(0.16, ph, pw);
    const gTrim = new THREE.BoxGeometry(0.12, ph + 0.24, pw + 0.24);
    for (let r = 0; r < rows; r++) {
      const wy = y0 - h / 2 + ch * (r + 0.9);
      for (let c = 0; c < cols; c++) {
        const wz = -d / 2 + cd * (c + 1);
        for (const sx of [-1, 1]) {
          const t = new THREE.Mesh(gTrim, winTrimMat); t.position.set(sx * (w / 2 + 0.04), wy, wz); grp.add(t);
          const m = new THREE.Mesh(gWin, winGlassMat); m.position.set(sx * (w / 2 + 0.09), wy, wz); grp.add(m);
        }
      }
    }
  };

  // 1) Quảng trường Lâm Viên (11, 321) — Atiso & Dã Quỳ
  {
    const cx = 11, cz = 321, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(52, 54, 1.4, 48), new THREE.MeshStandardMaterial({ map: texFootpath, color: '#d8d2c6', roughness: 0.92 }));
    plaza.position.y = -0.45; plaza.receiveShadow = true; g.add(plaza);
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
    addShadow(g);
    plaza.castShadow = false;
    root.add(g);
    addCylCollider(cx - 18, cz + 14, 8.8);
    addCylCollider(cx + 18, cz + 16, 6.4);
  }

  // 2) Hồ Xuân Hương swan boats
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
    addShadow(b);
    b.position.set(bx, 0.35, bz); b.rotation.y = ba;
    b.userData = { ph: rand() * Math.PI * 2 };
    root.add(b); boats.push(b);
  }

  // 3) Thủy Tạ (-512, 66)
  {
    const x = -512, z = 66, y = Math.max(0.5, heightAt(x, z));
    const g = new THREE.Group(); g.position.set(x, y, z);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 3.2, 20), whiteMat);
    deck.position.y = 0.5; g.add(deck);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 6.2, 20), whiteMat);
    top.position.y = 5.2; g.add(top);
    // Panoramic window ring & railing pillars
    const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(12.16, 12.16, 3.1, 20, 1, true), winGlassMat);
    glassBand.position.y = 5.3; g.add(glassBand);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.2, 8), winTrimMat);
      pil.position.set(Math.cos(a) * 12.2, 5.2, Math.sin(a) * 12.2); g.add(pil);
    }
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 1.0, 20), new THREE.MeshStandardMaterial({ color: '#39705b', roughness: 0.6 }));
    roof.position.y = 8.6; g.add(roof);
    const parapet = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 16.2, 0.45, 20, 1, true), winTrimMat);
    parapet.position.y = 2.3; g.add(parapet);
    addShadow(g);
    root.add(g);
    addCylCollider(x, z, 13.5);
  }

  // 4) Chợ Đà Lạt (-839, -100)
  {
    const cx = -839, cz = -100, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(42, 12.5, 22), plasterCream);
    body.position.y = 6.25; g.add(body);
    addWindows(g, 42, 11.2, 22, 2, 8, 6.4, 0.56, 0.52);
    addSideWindows(g, 42, 11.2, 22, 2, 4, 6.4, 0.54, 0.52);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(34, 5.5, 18), plasterCream);
    upper.position.y = 15.2; g.add(upper);
    addWindows(g, 34, 4.6, 18, 1, 7, 15.2, 0.56, 0.62);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(20, 0.65, 4.2), roofTileMat);
    awning.position.set(0, 4.4, 12.8); g.add(awning);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(25, 6.4, 4), roofTileMat);
    roof.scale.set(1.2, 1, 0.7); roof.rotation.y = Math.PI / 4; roof.position.y = 20.7; g.add(roof);
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 21, 11);
  }

  // 5) Nhà thờ Con Gà (-860, 575)
  {
    const cx = -860, cz = 575, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.85;
    const pink = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#d47f78', roughness: 0.85 });
    const slate = new THREE.MeshStandardMaterial({ map: texRoofTile, color: '#5b535e', roughness: 0.82 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 13.5, 34), pink); nave.position.y = 6.75; g.add(nave);
    addSideWindows(g, 16, 11.2, 34, 1, 6, 7.2, 0.36, 0.72);
    const nr = new THREE.Mesh(new THREE.ConeGeometry(12.2, 6.8, 4), slate); nr.rotation.y = Math.PI / 4; nr.scale.set(1, 1, 2.15); nr.position.y = 16.7; g.add(nr);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7, 30.5, 7), pink); tower.position.set(0, 15.25, 15.5); g.add(tower);
    // Belfry clock & arched louvre
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.25, 16), new THREE.MeshStandardMaterial({ color: '#f7f1de', roughness: 0.45 }));
    clock.rotation.x = Math.PI / 2; clock.position.set(0, 22.8, 19.05); g.add(clock);
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.35), new THREE.MeshStandardMaterial({ color: '#4d3228', roughness: 0.82 }));
    door.position.set(0, 2.7, 19.02); g.add(door);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 12.5, 4), slate); spire.rotation.y = Math.PI / 4; spire.position.set(0, 36.5, 15.5); g.add(spire);
    const rooster = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), new THREE.MeshStandardMaterial({ color: '#f5cb42', metalness: 0.7, roughness: 0.25 }));
    rooster.position.set(0, 43.3, 15.5); g.add(rooster);
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 12, 18);
  }

  // 6) Ga Đà Lạt (1056, -11) — 3 iconic triangular gables
  {
    const cx = 1056, cz = -11, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = -Math.PI / 2;
    const yellow = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#f2cf78', roughness: 0.84 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(36, 10.5, 14), yellow); body.position.y = 5.25; g.add(body);
    addWindows(g, 36, 8.8, 14, 1, 7, 5.6, 0.5, 0.62);
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.3, 16), new THREE.MeshStandardMaterial({ color: '#f7f1de', roughness: 0.4 }));
    emblem.rotation.x = Math.PI / 2; emblem.position.set(0, 12.2, 7.1); g.add(emblem);
    for (const gx of [-11, 0, 11]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(6.8, 11, 4), roofTileMat);
      peak.rotation.y = Math.PI / 4; peak.scale.set(1.0, 1.0, 1.45);
      peak.position.set(gx, 15.7, 0); g.add(peak);
    }
    // Vintage steam locomotive & wooden coach parked at Ga Đà Lạt
    const darkIron = new THREE.MeshStandardMaterial({ color: '#272b30', roughness: 0.45, metalness: 0.6 });
    const coachWood = new THREE.MeshStandardMaterial({ color: '#784830', roughness: 0.78 });
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 6.2, 12), darkIron);
    boiler.rotation.z = Math.PI / 2; boiler.position.set(-7, 3.8, 12); g.add(boiler);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 2.8), darkIron);
    cab.position.set(-11, 4.1, 12); g.add(cab);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.2, 8), darkIron);
    stack.position.set(-4.6, 5.7, 12); g.add(stack);
    for (const wx of [-9.5, -7.2, -5.0, 1.2, 7.8]) {
      for (const wz of [10.65, 13.35]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.22, 12), darkIron);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 2.15, wz); g.add(wh);
      }
    }
    const coach = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.3, 2.8), coachWood);
    coach.position.set(4.5, 3.8, 12); g.add(coach);
    for (let i = 0; i < 4; i++) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 2.95), winGlassMat);
      cw.position.set(1.2 + i * 2.2, 4.15, 12); g.add(cw);
    }
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 10, 18);
  }

  // 7) Cao đẳng Sư phạm Đà Lạt (1133, -310) — red brick arc & bell tower
  {
    const cx = 1133, cz = -310, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const brick = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#b85341', roughness: 0.86 });
    const arc = new THREE.Mesh(new THREE.BoxGeometry(54, 13.5, 12), brick); arc.position.y = 6.75; g.add(arc);
    addWindows(g, 54, 12.2, 12, 2, 12, 6.8, 0.56, 0.56);
    const arcRoof = new THREE.Mesh(new THREE.BoxGeometry(55, 1.2, 13), roofTileMat); arcRoof.position.y = 14.0; g.add(arcRoof);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.5, 37.5, 7.5), brick); tower.position.set(27, 18.75, 0); g.add(tower);
    for (const tz of [-3.82, 3.82]) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.5, 0.2), winGlassMat);
      lv.position.set(27, 30.5, tz); g.add(lv);
    }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(5.5, 9, 4), roofTileMat); cap.rotation.y = Math.PI / 4; cap.position.set(27, 41.5, 0); g.add(cap);
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 28, 7);
  }

  // 8) Crazy House — Biệt thự Hằng Nga (-1612, 796) — organic tree-trunk towers & sky bridges
  {
    const cx = -1612, cz = 796, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const barkMat = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#8a6b52', roughness: 0.9 });
    const mossMat = new THREE.MeshStandardMaterial({ color: '#58784c', roughness: 0.88 });
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 16, 10), barkMat); t1.position.set(-7, 8, 0); g.add(t1);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 5.4, 19, 10), barkMat); t2.position.set(7, 9.5, -3); g.add(t2);
    for (const [wx, wy, wz] of [[-7, 6.5, 5.2], [-7, 12.0, 4.6], [7, 7.2, 1.8], [7, 13.5, 1.1]]) {
      const ow = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.4, 10), winGlassMat);
      ow.rotation.x = Math.PI / 2; ow.position.set(wx, wy, wz); g.add(ow);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(15, 1.4, 2.6), barkMat); bridge.position.set(0, 11, -1.5); bridge.rotation.z = 0.14; g.add(bridge);
    const dome = new THREE.Mesh(new THREE.DodecahedronGeometry(4.5, 1), mossMat); dome.position.set(7, 19.5, -3); g.add(dome);
    addShadow(g);
    root.add(g);
    addCylCollider(cx - 7, cz, 6.5);
    addCylCollider(cx + 7, cz - 3, 5.8);
  }

  // 9) Dinh III — Dinh Bảo Đại (-1742, 1305) — yellow French Art Deco villa on pine hill
  {
    const cx = -1742, cz = 1305, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.35;
    const villaMat = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#f2dea8', roughness: 0.84 });
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(34, 3.2, 18), plasterCream); terrace.position.y = 1.6; g.add(terrace);
    const main = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 14), villaMat); main.position.y = 7.6; g.add(main);
    addWindows(g, 28, 8.2, 14, 2, 6, 7.6, 0.56, 0.56);
    addSideWindows(g, 28, 8.2, 14, 2, 3, 7.6, 0.52, 0.56);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 12), villaMat); wing.position.set(-8, 14.1, 0); g.add(wing);
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 16, 10);
  }

  // 10) Nhà thờ Domaine de Marie (-1590, -918) — deep pink facade & steep Highland roof
  {
    const cx = -1590, cz = -918, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.5;
    const roseMat = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#c86a72', roughness: 0.84 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(15, 11.5, 28), roseMat); nave.position.y = 5.75; g.add(nave);
    addSideWindows(g, 15, 9.6, 28, 1, 5, 6.2, 0.36, 0.68);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 0.45), winTrimMat); crossV.position.set(0, 8.5, 14.2); g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.45), winTrimMat); crossH.position.set(0, 9.2, 14.2); g.add(crossH);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 9.5, 4), roofTileMat);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.0, 1.0, 1.85); roof.position.y = 16.2; g.add(roof);
    addShadow(g);
    root.add(g);
    addBoxCollider(cx, cz, 10, 15);
  }

  // World labels for landmarks inside currently loaded bounds
  for (const p of DALAT_PLACES) {
    if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) continue;
    const sp = makeLabelSprite(p.n, 'rgba(20, 44, 52, 0.86)', '#fff7e6', 22, false);
    sp.position.set(p.x, heightAt(p.x, p.z) + (p.id === 'nha-tho-con-ga' || p.id === 'su-pham' ? 46 : 24), p.z);
    root.add(sp);
  }

  // ---------- Street Vendors & Dog Photo Spot at Lam Vien Square ----------
  function spawnNPC(x, z, a, opts = {}) {
    const look = opts.look || randomLook(rand, opts.age || 'lon');
    const p = new Person(look, coarse, false);
    const py = Math.max(heightAt(x, z), Math.hypot(x - 11, z - 321) < 52 ? heightAt(11, 321) + 0.25 : -1e9);
    p.root.position.set(x, py, z);
    p.root.rotation.y = a;
    root.add(p.root);
    const cold = attachColdWear(p, { seed: Math.floor(rand() * 100) + npcs.length });
    coldRefs.push(cold);
    npcs.push({
      person: p, cold, x, z, a,
      patrol: !!opts.patrol,
      bx: x, bz: z,
      pr: opts.patrolR || 5.5,
      ph: rand() * Math.PI * 2,
      ps: 0.22 + rand() * 0.14,
    });
  }

  const vendorSpecs = [
    { id: 'banh-trang', title: 'Bánh tráng nướng', price: 25000, heal: 18, toast: 'Đã mua 1 bánh tráng nướng nóng giòn (25.000 đ) — thơm lừng hành lá & trứng!', x: -10, z: 304, a: 2.9, col: '#c83e37', steam: true },
    { id: 'sua-dau-nanh', title: 'Sữa đậu nành nóng', price: 15000, heal: 14, toast: 'Đã uống ly sữa đậu nành nóng (15.000 đ) — ấm bụng giữa tiết trời Đà Lạt!', x: 2, z: 300, a: 3.1, col: '#d99a2b', steam: true },
    { id: 'khoai-nuong', title: 'Khoai nướng · Bắp nướng', price: 20000, heal: 16, toast: 'Đã mua khoai lang mật nướng than hồng (20.000 đ) — ngọt thơm khó cưỡng!', x: 18, z: 300, a: -3.0, col: '#7a4f38', steam: true },
    { id: 'dau-hoa', title: 'Gánh dâu tây & hoa tươi', price: 60000, heal: 10, toast: 'Đã mua hộp dâu tây Đà Lạt & bó cẩm tú cầu nhỏ (60.000 đ)!', x: 30, z: 306, a: -2.5, col: '#3a845d', steam: false },
  ];
  const cartWood = new THREE.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.85 });
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#2b6fa8', roughness: 0.6 });
  const plazaTopY = heightAt(11, 321) + 0.25;
  for (const v of vendorSpecs) {
    const vy = Math.max(heightAt(v.x, v.z), Math.hypot(v.x - 11, v.z - 321) < 52 ? plazaTopY : -1e9);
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
    interactables.push({
      id: v.id, x: v.x, z: v.z, r: 6.5,
      label: `Mua: ${v.title} (${vnd(v.price)})`,
      action: () => {
        if (money < v.price) { toast(`Chưa đủ tiền (${vnd(v.price)}). Hiện có ${vnd(money)}.`); return; }
        addMoney(-v.price);
        addHealth(v.heal);
        sound.chime?.();
        quests?.notify('buy_vendor', { id: v.id });
        toast(`${v.toast} (+${v.heal}% sức khỏe, còn ${vnd(money)})`);
      },
    });
  }

  // Fluffy dog photo spot (Alaska & Samoyed) at Lam Vien Square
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
        quests?.notify('take_dog_photo', { count: photosTaken });
        if (!store.get('noflash', false)) {
          const fl = document.createElement('div');
          fl.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0.85;z-index:99;pointer-events:none;transition:opacity 0.45s ease';
          document.body.append(fl);
          requestAnimationFrame(() => { fl.style.opacity = '0'; setTimeout(() => fl.remove(), 480); });
        }
        toast(`Tách! Ảnh kỷ niệm với Alaska & Samoyed ở Quảng trường Lâm Viên #nuocminhdeplam #dalat (${photosTaken} ảnh).`);
      },
    });
  }

  // Extra strolling visitors near Lam Vien & southern lake shore
  spawnNPC(0, 314, 1.4, { patrol: true, patrolR: 6.5 });
  spawnNPC(20, 312, -1.6, { patrol: true, patrolR: 6.0 });
  spawnNPC(-106, 240, Math.PI - 0.5, { patrol: true, patrolR: 5.5 });

  // ---------- Multi-route Real Traffic across central Da Lat arteries ----------
  const targetStreets = ['Trần Quốc Toản', 'Nguyễn Thị Minh Khai', 'Trần Phú', 'Lê Đại Hành', 'Yersin', 'Hồ Tùng Mậu'];
  const pickedRoads = [];
  for (const sName of targetStreets) {
    const r = realMap.data.roads.find(q => q.n && q.n.includes(sName) && q.p.length >= 12);
    if (r) pickedRoads.push(r);
  }
  if (!pickedRoads.length) {
    const fallback = realMap.data.roads.find(r => (r.k === 'primary' || r.k === 'secondary') && r.p.length >= 12);
    if (fallback) pickedRoads.push(fallback);
  }
  const trafficSpecs = [
    { kind: 'bike', c: '#c8232c', k: 'evo', spd: 0.065 },
    { kind: 'bike', c: '#f0a81e', k: 'so', spd: -0.06 },
    { kind: 'car', c: '#3f7f6b', k: 'vf3', spd: 0.042 },
    { kind: 'bike', c: '#2f6ea8', k: 'ga', spd: 0.058 },
    { kind: 'car', c: '#d9d9d4', k: 'vf3', spd: -0.038 },
    { kind: 'bike', c: '#3e8c57', k: 'evo', spd: 0.052 },
  ];
  pickedRoads.forEach((road, ri) => {
    const pts = [];
    for (let i = 0; i < road.p.length; i += 2) pts.push([road.p[i], road.p[i + 1]]);
    const perRoad = coarse ? 1 : 2;
    for (let k = 0; k < perRoad; k++) {
      const vc = trafficSpecs[(ri * 2 + k) % trafficSpecs.length];
      try {
        const m = (vc.kind === 'bike' ? makeBike : makeCar)(vc.c, vc.k);
        m.root.rotation.order = 'YXZ';
        root.add(m.root);
        roadCars.push({ veh: m, pts, t: (0.15 + k * 0.45 + ri * 0.1) % 1, spd: vc.spd * (k % 2 ? -1 : 1), off: k % 2 ? -2.0 : 2.1, pitch: 0, px: null, pz: null });
      } catch (e) { console.warn('vehicle', e); }
    }
  });

  // ---------- Player's Shared Vehicles (carried from Vung Tau / owned_veh) ----------
  let activeRide = null; // null | { kind, mesh, x, y, z, a, v, pitch, steer, lean, maxSpd }
  let dollHome = null;
  const playerVeh = { bike: null, car: null };
  function summonMyVehicle(kind) {
    if (droneOn) toggleDrone(false);
    if (activeRide) dismountRide();
    const spec = kind === 'car' ? (mine.veh?.car || { c: '#3f7f6b', k: 'vf3' }) : (mine.veh?.bike || { c: '#c8232c', k: 'evo' });
    if (!playerVeh[kind]) {
      const m = (kind === 'bike' ? makeBike : makeCar)(spec.c, spec.k);
      m.root.rotation.order = 'YXZ';
      m.root.visible = false;
      root.add(m.root);
      playerVeh[kind] = { kind, mesh: m, x: me.x, y: me.y, z: me.z, a: me.a, v: 0, pitch: 0, steer: 0, lean: 0, maxSpd: kind === 'car' ? 22 : 17 };
    }
    const v = playerVeh[kind];
    v.x = me.x + Math.sin(me.a) * 1.6;
    v.z = me.z + Math.cos(me.a) * 1.6;
    resolve(v, kind === 'car' ? 1.4 : 0.9);
    v.y = heightAt(v.x, v.z) + 0.02;
    v.a = me.a;
    v.v = 0;
    v.pitch = 0;
    v.steer = 0;
    v.lean = 0;
    v.mesh.root.visible = true;
    v.mesh.root.position.set(v.x, v.y, v.z);
    v.mesh.root.rotation.set(0, v.a, 0);
    if (v.mesh.lean) v.mesh.lean.rotation.z = 0;
    if (v.mesh.fork) v.mesh.fork.rotation.y = 0;
    // Mount the player avatar onto the vehicle seat (bike uses lean.userData.hold IK automatically!)
    if (!dollHome) dollHome = me.doll.root.parent || scene;
    const seatParent = v.mesh.lean || v.mesh.root;
    const seat = v.mesh.seat || [0, 0.02, -0.14];
    seatParent.add(me.doll.root);
    me.doll.root.position.set(seat[0], seat[1], seat[2]);
    me.doll.root.rotation.set(0, 0, 0);
    me.doll.root.visible = !firstPerson && (kind === 'bike' || !!v.mesh.open);
    me.doll.update?.(0.016, { v: 0, mode: kind === 'bike' ? 'bike' : 'seat', air: false });
    activeRide = v;
    document.body.dataset.ride = kind;
    const spEl = $('#speed'); if (spEl) spEl.hidden = false;
    sound.chime?.();
    toast(kind === 'car' ? 'Đã lên ô tô của bạn (bấm E để xuống xe).' : 'Đã lên xe máy của bạn (bấm E để xuống xe).');
  }
  function dismountRide() {
    if (!activeRide) return;
    const v = activeRide;
    if (dollHome && me.doll.root.parent !== dollHome) dollHome.add(me.doll.root);
    me.x = v.x - Math.cos(v.a) * 1.8;
    me.z = v.z + Math.sin(v.a) * 1.8;
    resolve(me, 0.7);
    me.y = heightAt(me.x, me.z);
    me.a = v.a;
    me.v = 0;
    activeRide = null;
    me.doll.root.visible = !firstPerson;
    me.doll.root.position.set(me.x, me.y, me.z);
    me.doll.root.rotation.set(0, me.a, 0);
    me.doll.update?.(0.016, { v: 0, air: false });
    delete document.body.dataset.ride;
    const spEl = $('#speed'); if (spEl) spEl.hidden = true;
    toast('Đã xuống xe.');
  }

  // ---------- VR Drone Mode (shared key U) ----------
  let droneOn = false;
  const dronePos = { x: 11, y: 45, z: 321, yaw: Math.PI, pitch: 0.35 };
  function toggleDrone(force) {
    const next = typeof force === 'boolean' ? force : !droneOn;
    if (next === droneOn) return;
    droneOn = next;
    if (droneOn) {
      dronePos.x = me.x;
      dronePos.z = me.z;
      dronePos.y = Math.max(heightAt(me.x, me.z) + 28, me.y + 28);
      dronePos.yaw = cam.yaw;
      dronePos.pitch = 0.35;
      toast('Đã bật Drone VR Đà Lạt (WASD bay, Space lên, Shift xuống, U để thoát).');
    } else {
      toast('Đã hạ cánh Drone VR.');
    }
  }

  // ---------- Guidance Target (non-Premium route guidance) ----------
  let guideTarget = null;
  function setGuide(p, fromPremiumHint = false) {
    guideTarget = p;
    const rEl = $('#route');
    if (rEl && p) {
      rEl.hidden = false;
      const b = rEl.querySelector('b'); if (b) b.textContent = p.n;
      const say = rEl.querySelector('.say'); if (say) say.textContent = p.sub || 'Đà Lạt';
    }
    if (fromPremiumHint) {
      toast(`"Đến ngay" chỉ dành cho Premium. Đã ghim chỉ đường tới ${p.n} — bạn có thể gọi xe (1/2) để chạy tới!`);
    } else if (p) {
      toast(`Đang chỉ đường tới ${p.n}. Mở bản đồ (M) để xem toàn tuyến.`);
    }
  }
  function clearGuide() {
    guideTarget = null;
    const rEl = $('#route'); if (rEl) rEl.hidden = true;
  }
  const stopRouteBtn = $('#stop');
  if (stopRouteBtn) stopRouteBtn.onclick = clearGuide;

  // ---------- Passport, 12 Quests, 20 Stars & Slice-of-Life/Events ----------
  const passport = createDaLatPassport({
    places: DALAT_PLACES,
    visited,
    isPremium,
    onGuide: (p, fromPremium) => setGuide(p, fromPremium),
    onTeleport: p => teleportTo(p),
  });
  const quests = createDaLatQuests({
    store, sound, toast, addMoney,
    onGuide: g => g && setGuide(g, false),
  });
  const stars = createDaLatStars({
    root, heightAt, store, sound, toast, addMoney, gameTime, coarse,
    onMeet: (star, won) => quests.notify('star_meet', { id: star.id, won }),
  });
  const slice = createDaLatSliceOfLife({
    root, heightAt, realMap, store, sound, toast, addMoney, addHealth, me, cam, coarse,
    onEvent: (ev, payload) => quests.notify(ev, payload),
  });
  const exp = createDaLatExperiences({
    root, heightAt, realMap, profile: PROFILE, store, sound, dlAudio, toast, addMoney, me, cam,
    onEvent: (ev, payload) => quests.notify(ev, payload),
  });

  // ---------- Unified #air HUD Chip (identical to Vung Tau & all future cities) ----------
  const airChip = mountAirChip(() => {
    applyMood(moodIdx + 1);
    toast(`${MOODS[moodIdx].n} · ${currentTemp()}°C`);
  });

  // ---------- Mood, Real-Clock Temperature & Coldwear ----------
  function currentTemp() {
    const m = MOODS[moodIdx];
    if (m.temp !== null) return m.temp;
    return tempAt(PROFILE, gameTime().h, new Date().getUTCMonth(), m.rain, m.cloud);
  }
  function currentClock() {
    const gh = gameTime().h;
    const m5 = Math.floor(gh * 12) * 5;
    return `${String(Math.floor(m5 / 60) % 24).padStart(2, '0')}:${String(m5 % 60).padStart(2, '0')}`;
  }
  function currentIconKind() {
    const m = MOODS[moodIdx];
    if (m.rain >= 0.35) return 'mua';
    if (m.night >= 0.7 || (m.id === 'auto' && (gameTime().h >= 19 || gameTime().h < 5.5))) return 'dem';
    if (m.mist >= 0.9 || m.cloud >= 0.5) return 'may';
    return 'nang';
  }
  function updateColdWearUI() {
    const m = MOODS[moodIdx];
    const tmp = currentTemp();
    const lv = wearMode === 'on'
      ? { jacket: true, neckLayer: true, beanie: true }
      : wearMode === 'off'
        ? { jacket: false, neckLayer: false, beanie: false }
        : coldLevel(tmp, PROFILE.climate.coldThresholds);
    const pAo = mine.look?.ao || '';
    const hasWarmTop = pAo === 'aolen' || pAo === 'mangto' || pAo === 'colo' || pAo === 'phao';
    const hasHat = !!mine.look?.hat;
    for (const c of coldRefs) {
      if (c === playerCold) {
        c.update({
          jacket: lv.jacket && !hasWarmTop,
          neckLayer: lv.neckLayer && pAo !== 'colo',
          beanie: lv.beanie && !hasHat,
        }, 'auto', PROFILE.climate.coldThresholds);
      } else {
        c.update(lv, 'auto', PROFILE.climate.coldThresholds);
      }
    }
    airChip.render({
      iconKind: currentIconKind(),
      clock: currentClock(),
      degrees: tmp,
      own: m.id !== 'auto',
      word: m.n.toLowerCase(),
    });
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
    dlAudio.update(m.wind, m.rain);
    updateColdWearUI();
  }

  // ---------- Player Spawn (Per-city Home or Lam Vien Square) ----------
  const sp0 = home && Number.isFinite(home.x) ? home : PROFILE.spawn;
  me.x = sp0.x; me.z = sp0.z; me.a = sp0.a ?? Math.PI; me.v = 0; me.vy = 0; me.air = false;
  me.y = heightAt(me.x, me.z);
  cam.yaw = me.a; cam.pitch = 0.2; cam.zoom = 1;
  scene.add(me.doll.root);
  me.doll.root.position.set(me.x, me.y, me.z);
  me.doll.root.rotation.y = me.a;
  const playerCold = attachColdWear(me.doll, { seed: 0, jacketColor: '#7a2f32', neckColor: '#d8ccb8', beanieColor: '#2c3d59' });
  coldRefs.push(playerCold);
  applyMood(moodIdx);

  function resolve(p, rad = 0.65) {
    const prevX = p.x, prevZ = p.z;
    p.x = clamp(p.x, x0 + 40, x1 - 40);
    p.z = clamp(p.z, z0 + 40, z1 - 40);
    // 1) Custom landmark & vendor colliders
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
    // 2) Real Overture 5,860 buildings (spatial-hash O(1))
    realMap.resolveBuildings(p, rad);
    // 3) Prevent walking/driving into deep Ho Xuan Huong water
    if (realMap.inLake(p.x, p.z)) {
      if (!realMap.inLake(prevX, prevZ)) { p.x = prevX; p.z = prevZ; }
      else { p.x = 11; p.z = 300; }
    }
  }

  // ---------- Real 2D Mini-map & Full Map ----------
  const miniCanvas = $('#mini canvas'), mapCanvas = $('#mapc');
  function drawRealMap(g, w, h, cx, cz, k, isMini) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#dde9d7'; g.fillRect(0, 0, w, h);
    realMap.draw2D(g, w, h, cx, cz, k);
    // Draw guidance line if active
    if (guideTarget) {
      const x1m = w / 2 + (me.x - cx) * k, y1m = h / 2 + (me.z - cz) * k;
      const x2m = w / 2 + (guideTarget.x - cx) * k, y2m = h / 2 + (guideTarget.z - cz) * k;
      g.save();
      g.strokeStyle = '#1c5fa8'; g.lineWidth = isMini ? 2.2 : 3.5; g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(x1m, y1m); g.lineTo(x2m, y2m); g.stroke();
      g.restore();
    }
    // Home pin
    if (home && Number.isFinite(home.x)) {
      const hx = w / 2 + (home.x - cx) * k, hy = h / 2 + (home.z - cz) * k;
      g.fillStyle = '#1c5fa8';
      g.beginPath(); g.arc(hx, hy, isMini ? 3.5 : 6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
    }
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
    const cur = activeRide || me;
    const px = w / 2 + (cur.x - cx) * k, py = h / 2 + (cur.z - cz) * k;
    g.save(); g.translate(px, py); g.rotate(-cur.a);
    g.fillStyle = '#d8342b'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, isMini ? 7 : 10); g.lineTo(isMini ? -5 : -7, isMini ? -5 : -7); g.lineTo(isMini ? 5 : 7, isMini ? -5 : -7); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }

  let mapOpen = false, firstPerson = false, activePrompt = null;
  function sizeMap() {
    const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
    const d = Math.min(2, devicePixelRatio || 1);
    mapCanvas.width = w * d; mapCanvas.height = h * d;
    if (miniCanvas) {
      const r = miniCanvas.getBoundingClientRect();
      miniCanvas.width = Math.max(100, Math.round((r.width || 112) * d));
      miniCanvas.height = Math.max(100, Math.round((r.height || 112) * d));
    }
  }
  function drawFullMap() {
    const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
    const d = mapCanvas.width / Math.max(1, w);
    const g = mapCanvas.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    drawRealMap(g, w, h, 0, -90, Math.min(w / 2550, h / 1750), false);
  }
  function openMap(on) {
    mapOpen = on; $('#map').hidden = !on; $('#hud').hidden = on; input.on = !on; input.release?.();
    if (on) { sizeMap(); drawFullMap(); $('#mapx').focus({ preventScroll: true }); }
    else $('#view').focus({ preventScroll: true });
  }
  const teleportTo = p => {
    if (activeRide) dismountRide();
    me.x = p.x; me.z = p.z; me.a = p.a ?? Math.PI; me.v = 0; me.y = heightAt(p.x, p.z); cam.yaw = me.a;
    openMap(false);
    toast(`Đã tới ${p.n}`);
  };
  $('#mini').onclick = () => openMap(true);
  $('#mapx').onclick = () => openMap(false);
  mapCanvas.onclick = e => {
    const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
    const k = Math.min(w / 2550, h / 1750);
    const wx = (e.clientX - w / 2) / k;
    const wz = (e.clientY - h / 2) / k - 90;
    let best = null, bd = 140;
    for (const p of DALAT_PLACES) { const d = Math.hypot(p.x - wx, p.z - wz); if (d < bd) { bd = d; best = p; } }
    if (best) {
      openMap(false);
      if (isPremium()) teleportTo(best);
      else setGuide(best, false);
    }
  };

  // ---------- Minimal HUD & Standardized Drawer (NO extra floating #dl-bar) ----------
  for (const sel of ['#phoneb', '#bagb', '#meb', '#chatb', '#huntb', '#lift']) {
    const el = document.querySelector(sel); if (el) el.hidden = true;
  }
  for (const q of document.querySelectorAll('.nav .side')) q.remove();

  // Reuse standard #act button for interactions, boat exit & vehicle dismount
  const actBtn = $('#act');
  const actSpan = actBtn?.querySelector('span');
  if (actBtn) {
    actBtn.onclick = () => {
      if (exp.isCloudMode) { exp.exitCloudHunt(); return; }
      if (exp.isOnTrain) { exp.exitTrain(); return; }
      if (exp.isRidingCarriage) { exp.exitCarriage(); return; }
      if (slice.isBoating) { slice.exitBoat(); return; }
      if (activeRide) { dismountRide(); return; }
      activePrompt?.action();
    };
  }

  // Wallet & health readout inside standard #drawer .t (clock + temp live in shared #air chip under #mini)
  const drawerTop = $('#drawer .t');
  let cashEl = $('#cash');
  if (!cashEl && drawerTop) {
    cashEl = document.createElement('div');
    cashEl.id = 'cash';
    cashEl.style.cssText = 'font-weight:700;font-size:13px;color:#ffe69b;margin-top:2px';
    drawerTop.append(cashEl);
  }
  function syncCashUI() {
    if (cashEl) cashEl.textContent = `${vnd(money)} · SK ${Math.round(health)}%`;
  }
  syncCashUI();
  $('#street').textContent = 'Quảng trường Lâm Viên, Đà Lạt';

  // Wire standard vehicle summon buttons in #drawer .g
  const bikeBtn = document.querySelector('#drawer [data-key="Digit1"]');
  const carBtn = document.querySelector('#drawer [data-key="Digit2"]');
  if (bikeBtn) bikeBtn.onclick = () => summonMyVehicle('bike');
  if (carBtn) carBtn.onclick = () => summonMyVehicle('car');

  // Add Da Lat standardized drawer icons (no emojis — flat SVG paths only)
  const drawerGrid = $('#drawer .g');
  if (drawerGrid) {
    const items = [
      ['bookb', 'M6 3h12v18H6zM12 7.5a3.2 3.2 0 1 0 .01 0M9.5 17h5', 'Hộ chiếu', () => passport.open()],
      ['saob', 'M12 3l2.6 5.4 6 .8-4.3 4.2 1 6L12 16.5 6.7 19.4l1-6-4.3-4.2 6-.8z', '20 Sao Đà Lạt', () => stars.open()],
      ['questb', 'M5 5h14v14H5zM9 9h6M9 13h4M9 17h6', 'Nhiệm vụ', () => quests.open()],
      ['sliceb', 'M12 3l4 6h-3l4 6h-3.5l3 5H7.5l3-5H7l4-6H8z', 'Săn quả thông', () => slice.openStatus()],
      ['homeb', 'M3 11l9-8 9 8M5.5 9.5V21h13V9.5M10 21v-6h4v6', 'Đặt Home', () => {
        const cur = activeRide || me;
        home = { x: Math.round(cur.x), z: Math.round(cur.z), a: +cur.a.toFixed(2), n: $('#street').textContent || 'Đà Lạt' };
        homeByCity.dalat = home;
        store.set('homeByCity', homeByCity);
        store.set('home.dalat', home);
        sound.chime?.();
        toast(`Đã đặt Home Đà Lạt tại: ${home.n}`);
      }],
      ['skyb', 'M4 16a4 4 0 0 1 1-7.8A5.5 5.5 0 0 1 16 7a3.5 3.5 0 0 1 3 6.5H4z', 'Săn mây 05:00', () => {
        exp.openCloudHunt(skySpotId);
      }],
      ['moodb', 'M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'Thời tiết', () => {
        applyMood(moodIdx + 1);
        toast(`${MOODS[moodIdx].n} · ${currentTemp()}°C`);
      }],
      ['wearb', 'M8 4l4 2 4-2 3 4-2 2v10H7V10L5 8z', 'Đồ lạnh', () => {
        wearMode = wearMode === 'auto' ? 'on' : wearMode === 'on' ? 'off' : 'auto';
        store.set('dalat.wearMode', wearMode);
        updateColdWearUI();
        toast(wearMode === 'auto' ? `Đồ lạnh tự động (${currentTemp()}°C)` : wearMode === 'on' ? 'Đang mặc đủ áo khoác, cổ lọ & nón len' : 'Đã tắt lớp đồ lạnh');
      }],
      ['droneb', 'M4 8h16M8 8v8M16 8v8M6 16h12M12 12a2 2 0 1 0 .01 0', 'Drone VR', () => toggleDrone()],
      ['cityb', 'M3 20h18M5 20V8l5-3v15M12 20V4l7 3v13', 'Đổi thành phố', () => switchCity()],
    ];
    for (const [id, d, label, fn] of items) {
      if (document.getElementById(id)) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.dataset.n = label;
      b.setAttribute('aria-label', label);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      b.onclick = () => { $('#drawer').hidden = true; fn(); };
      drawerGrid.append(b);
    }
  }
  updateColdWearUI();

  // ---------- Pause Menu (NO teleport list in Settings — adheres to 6-hoc-hoi-vungtau-3d.md #6) ----------
  function updateCountUI() {
    const cnt = $('#count');
    if (cnt) cnt.textContent = `${visited.size}/${DALAT_PLACES.length}`;
  }
  updateCountUI();

  const setMenu = open => {
    if (open) updateCountUI();
    $('#menu').hidden = !open;
    if (G) G.mode = open ? 'menu' : 'play';
    input.on = !open && !mapOpen; input.release?.();
    if (open) $('#resume').focus({ preventScroll: true }); else $('#view').focus({ preventScroll: true });
  };
  $('#open').onclick = () => setMenu(true);
  $('#resume').onclick = () => setMenu(false);
  const mapGoBtn = $('#mapgo'); if (mapGoBtn) mapGoBtn.onclick = () => { setMenu(false); openMap(true); };
  const bookGoBtn = $('#bookgo'); if (bookGoBtn) bookGoBtn.onclick = () => { setMenu(false); passport.open(); };
  const freeBtn = $('#free'); if (freeBtn) freeBtn.onclick = () => { setMenu(false); teleportTo(PROFILE.landmarks[0]); };
  $('#more').onclick = () => {
    const d = $('#drawer');
    d.hidden = !d.hidden;
    $('#more').setAttribute('aria-expanded', String(!d.hidden));
  };
  addEventListener('pointerdown', e => {
    const d = $('#drawer');
    if (d && !d.hidden && !e.target.closest('#drawer,#more')) {
      d.hidden = true;
      $('#more').setAttribute('aria-expanded', 'false');
    }
  }, true);

  const townBtn = $('#town');
  if (townBtn) { townBtn.hidden = false; const b = townBtn.querySelector('b'); if (b) b.textContent = 'Đà Lạt'; townBtn.onclick = () => switchCity(); }

  // Sync #sound & #quality controls with Da Lat audio & Smooth (muot.js)
  const sd = $('#sound');
  if (sd) {
    sd.checked = sound.on;
    sd.onchange = () => { sound.set(sd.checked); dlAudio.setEnabled(sd.checked); store.set('sound', sd.checked); };
  }
  const qSel = $('#quality');
  if (qSel && G && setLevel) {
    qSel.value = G.quality;
    qSel.onchange = () => {
      G.quality = qSel.value; store.set('quality', qSel.value);
      setLevel(qSel.value === 'auto' ? 'mid' : qSel.value);
      G.muot?.reset();
      toast(`Đã chuyển đồ họa: ${qSel.options[qSel.selectedIndex]?.text || qSel.value}`);
    };
  }

  // ---------- Shared AudioPlus (BGM + 3-Region Voice) & Smooth (muot.js) ----------
  const audioPlus = new AudioPlus({ store, sound, toast, me, G: G || { mode: 'play' }, get sky() { return { h: gameTime().h }; } });
  if (G) G.audio = audioPlus;
  if (G && LEVEL && setLevel && level) {
    G.world = { root, sea: { material: { uniforms: { d: { value: 0.002 } } } } };
    G.muot = new Smooth({ G, W: G.world, renderer, camera, store, coarse, LEVEL, setLevel, level });
  }

  // ---------- Keyboard Shortcuts ----------
  let dogSpinT = 0;
  const anyModalOpen = () => passport.isOpen || stars.isOpen || quests.isOpen || slice.isOpen;
  addEventListener('keydown', e => {
    if ($('#title') && !$('#title').hidden) return;
    if (e.code === 'Escape') {
      if (exp.isCloudMode) { exp.exitCloudHunt(); return; }
      if (passport.isOpen) { passport.close(); return; }
      if (stars.isOpen) { stars.close(); return; }
      if (quests.isOpen) { quests.close(); return; }
      if (slice.isOpen) { slice.closeStatus(); return; }
      if (mapOpen) { openMap(false); return; }
      if (!$('#drawer').hidden) { $('#drawer').hidden = true; return; }
      setMenu($('#menu').hidden);
      return;
    }
    if (!$('#menu').hidden || anyModalOpen()) return;
    if (e.code === 'KeyM') { openMap(!mapOpen); return; }
    if (mapOpen) return;
    if (e.code === 'KeyV') { firstPerson = !firstPerson; toast(firstPerson ? 'Góc nhìn thứ nhất' : 'Góc nhìn thứ ba'); }
    else if (e.code === 'KeyE') {
      if (exp.isCloudMode) exp.exitCloudHunt();
      else if (exp.isOnTrain) exp.exitTrain();
      else if (exp.isRidingCarriage) exp.exitCarriage();
      else if (slice.isBoating) slice.exitBoat();
      else if (activeRide) dismountRide();
      else if (activePrompt) activePrompt.action();
    }
    else if (e.code === 'KeyQ') {
      if (Math.hypot(me.x - 11, me.z - 324) < 16) {
        dogSpinT = 2.4;
        sound.chime?.();
        toast('Gâu gâu! Hai bé cún Alaska & Samoyed nghe tiếng huýt sáo liền xoay vòng mừng rỡ!');
      }
    }
    else if (e.code === 'Digit1') summonMyVehicle('bike');
    else if (e.code === 'Digit2') summonMyVehicle('car');
    else if (e.code === 'KeyU') toggleDrone();
    else if (e.code === 'KeyH' && activeRide) sound.horn?.(activeRide.kind);
  });

  // ---------- Title Start ----------
  const view = $('#view');
  let started = false;
  function begin() {
    started = true;
    if (G) G.mode = 'play';
    $('#title').hidden = true; $('#credit').hidden = true; $('#hud').hidden = false;
    input.on = true;
    sound.start?.();
    dlAudio.start();
    dlAudio.update(MOODS[moodIdx].wind, MOODS[moodIdx].rain);
    view.focus({ preventScroll: true }); sizeMap();
    toast('Chào mừng tới Đà Lạt! Bấm 1/2 gọi xe, U bay Drone, M mở bản đồ.');
  }
  $('#ready').onsubmit = e => { e.preventDefault(); begin(); };

  function resize() {
    const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
    view.style.width = w + 'px'; view.style.height = h + 'px';
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < h ? (device === 'tablet' ? 68 : 74) : 60;
    camera.updateProjectionMatrix();
    sizeMap();
    if (mapOpen) drawFullMap();
  }
  addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, device === 'phone' ? 1.25 : 1.5));
  sun.castShadow = device !== 'phone';
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 20, far: 420 });
  }
  resize();

  // ---------- Main Loop ----------
  let t = 0, last = 0, lastMini = 0, lastClock = 0, curZone = '';
  function step(dt) {
    t += dt; AIR.t.value = t;
    for (const m of mists) m.position.x = m.userData.x0 + Math.sin(t * m.userData.spd + m.userData.ph) * 24;
    for (const s of steams) { const cy = (t * 0.55 + s.userData.ph) % 1; s.position.y = s.userData.y0 + cy * 1.9; s.scale.setScalar(0.85 + cy * 0.8); s.lookAt(camera.position); }
    for (const b of boats) { b.position.y = 0.35 + Math.sin(t * 1.6 + b.userData.ph) * 0.14; b.rotation.z = Math.sin(t * 1.1 + b.userData.ph) * 0.04; }
    for (const d of dogs) {
      if (d.userData.tail) d.userData.tail.rotation.z = Math.sin(t * 5.2) * 0.25;
      if (dogSpinT > 0) d.rotation.y += dt * 7.5;
    }
    if (dogSpinT > 0) dogSpinT = Math.max(0, dogSpinT - dt);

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

    const tmp = currentTemp();
    for (const n of npcs) {
      let walkV = 0;
      if (n.patrol) {
        const tx = n.bx + Math.sin(t * n.ps + n.ph) * n.pr;
        const tz = n.bz + Math.cos(t * n.ps * 0.72 + n.ph) * (n.pr * 0.65);
        const dx = tx - n.x, dz = tz - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.01) {
          walkV = clamp(dist / Math.max(dt, 0.016), 0, 2.2);
          n.a += wrap(Math.atan2(dx, dz) - n.a) * ease(6, dt);
          n.x = tx; n.z = tz;
          n.person.root.position.set(n.x, heightAt(n.x, n.z), n.z);
          n.person.root.rotation.y = n.a;
        }
      }
      n.person.update?.(dt, { v: walkV, air: false });
      if (!n.cold.state.mounted) n.cold.update(tmp, wearMode, PROFILE.climate.coldThresholds);
    }
    if (!playerCold.state.mounted) updateColdWearUI();
    if (t - lastClock > 4) { lastClock = t; updateColdWearUI(); }

    // Update 20 Stars & Slice-of-Life (boating, night market, acoustic, rainbow, breath, pinecones)
    const curMood = MOODS[moodIdx];
    stars.update(dt, tmp, wearMode);
    slice.update(dt, { hour: gameTime().h, temp: tmp, rain: curMood.rain, night: curMood.night });
    exp.update(dt);
    if (started) audioPlus.tick?.(dt);

    for (const rc of roadCars) {
      const N = rc.pts.length - 1;
      rc.t += rc.spd * dt;
      if (rc.t >= 1) { rc.t = 1; rc.spd = -Math.abs(rc.spd); rc.off = -Math.abs(rc.off); }
      else if (rc.t <= 0) { rc.t = 0; rc.spd = Math.abs(rc.spd); rc.off = Math.abs(rc.off); }
      const fi = Math.min(N - 0.0001, rc.t * N), i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1), fr = fi - i0;
      const x0r = rc.pts[i0][0], z0r = rc.pts[i0][1], x1r = rc.pts[i1][0], z1r = rc.pts[i1][1];
      let dx = x1r - x0r, dz = z1r - z0r; const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      const cx = x0r + (x1r - x0r) * fr - dz * rc.off, cz = z0r + (z1r - z0r) * fr + dx * rc.off;
      const sgn = Math.sign(rc.spd) || 1;
      const fx = dx * sgn, fz = dz * sgn;
      const cy = heightAt(cx, cz) + 0.04;
      const slope = heightAt(cx + fx * 1.4, cz + fz * 1.4) - heightAt(cx - fx * 1.4, cz - fz * 1.4);
      const tPitch = clamp(-Math.atan2(slope, 2.8), -0.32, 0.32);
      rc.pitch += (tPitch - rc.pitch) * ease(8, dt);
      rc.veh.root.position.set(cx, cy, cz);
      rc.veh.root.rotation.set(rc.pitch, Math.atan2(fx, fz), 0);
      if (rc.px !== null) {
        const dMove = Math.hypot(cx - rc.px, cz - rc.pz);
        const dRoll = dMove / (rc.veh.wr || 0.32);
        for (const w of rc.veh.wheels || []) w.rotation.x += dRoll;
      }
      rc.px = cx; rc.pz = cz;
    }

    if (started && !mapOpen && $('#menu').hidden && !anyModalOpen()) {
      input.read();
      if (input.lookX || input.lookY) {
        if (droneOn) { dronePos.yaw -= input.lookX * 0.0055; dronePos.pitch = clamp(dronePos.pitch + input.lookY * 0.004, -0.5, 1.1); }
        else { cam.yaw -= input.lookX * 0.0055; cam.pitch = clamp(cam.pitch + input.lookY * 0.004, 0.04, 0.85); }
      }
      if (input.zoom && !droneOn) cam.zoom = clamp(cam.zoom + input.zoom * 0.12, 0.55, 1.85);

      if (droneOn) {
        const spd = 48;
        const fx = Math.sin(dronePos.yaw), fz = Math.cos(dronePos.yaw), rx = -fz, rz = fx;
        dronePos.x = clamp(dronePos.x + (fx * input.my + rx * input.mx) * spd * dt, x0 + 60, x1 - 60);
        dronePos.z = clamp(dronePos.z + (fz * input.my + rz * input.mx) * spd * dt, z0 + 60, z1 - 60);
        if (input.keys?.has('Space')) dronePos.y += 26 * dt;
        if (input.run) dronePos.y -= 26 * dt;
        dronePos.y = clamp(dronePos.y, heightAt(dronePos.x, dronePos.z) + 6, 260);
        input.clearFrame();
      } else if (slice.isBoating) {
        slice.stepBoat(dt, input);
        input.clearFrame();
      } else if (activeRide) {
        const v = activeRide;
        const gas = input.my;
        const turn = input.mx;
        const boost = input.run ? 1.35 : 1.0;
        const braking = gas !== 0 && Math.abs(v.v) > 0.6 && Math.sign(gas) !== Math.sign(v.v);
        const targetV = braking ? 0 : (gas * v.maxSpd * (gas > 0 ? boost : 0.48));
        v.v += (targetV - v.v) * ease(braking ? 9.0 : (gas ? 4.2 : 2.8), dt);
        if (Math.abs(v.v) < 0.05 && gas === 0) v.v = 0;
        if (Math.abs(v.v) > 0.2) v.a -= turn * Math.sign(v.v) * (v.kind === 'bike' ? 2.15 : 1.75) * dt;
        const fx = Math.sin(v.a), fz = Math.cos(v.a);
        v.x += fx * v.v * dt;
        v.z += fz * v.v * dt;
        resolve(v, v.kind === 'car' ? 1.4 : 0.9);
        const gy = heightAt(v.x, v.z) + 0.02;
        v.y += (gy - v.y) * ease(18, dt);
        const slope = heightAt(v.x + fx * 1.4, v.z + fz * 1.4) - heightAt(v.x - fx * 1.4, v.z - fz * 1.4);
        const tPitch = clamp(-Math.atan2(slope, 2.8), -0.35, 0.35);
        v.pitch += (tPitch - v.pitch) * ease(10, dt);
        v.steer += (-turn * (v.kind === 'bike' ? 0.32 : 0.36) - v.steer) * ease(10, dt);
        v.lean += ((v.kind === 'bike' ? clamp(turn * Math.abs(v.v) * 0.032, -0.32, 0.32) : 0) - v.lean) * ease(8, dt);
        v.mesh.root.position.set(v.x, v.y, v.z);
        v.mesh.root.rotation.set(v.pitch, v.a, 0);
        if (v.mesh.lean) v.mesh.lean.rotation.z = v.lean;
        if (v.mesh.fork) v.mesh.fork.rotation.y = v.steer;
        if (v.mesh.front) for (const h of v.mesh.front) h.rotation.y = v.steer;
        const dRoll = (v.v * dt) / (v.mesh.wr || 0.3);
        for (const w of v.mesh.wheels || []) w.rotation.x += dRoll;
        me.doll.root.visible = !firstPerson && (v.kind === 'bike' || !!v.mesh.open);
        me.doll.update?.(dt, { v: Math.abs(v.v), mode: v.kind === 'bike' ? 'bike' : 'seat', air: false });
        me.x = v.x; me.y = v.y; me.z = v.z; me.a = v.a;
        cam.yaw += wrap(v.a - cam.yaw) * ease(3.5, dt);
        const kmhEl = $('#kmh'); if (kmhEl) kmhEl.textContent = String(Math.round(Math.abs(v.v) * 3.6));
        input.clearFrame();
      } else {
        const mx = input.mx, my = input.my, spd = input.run ? 13 : 7.2, mag = Math.min(1, Math.hypot(mx, my));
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
      }

      // Zone / Street readout + Passport auto-stamp + Church bell
      let near = null, nd = 1e9;
      for (const p of DALAT_PLACES) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < p.r && d < nd) { nd = d; near = p; } }
      const streetName = near ? near.n : (realMap.roadNameAt(me.x, me.z) || 'Đà Lạt');
      if (streetName !== curZone) {
        curZone = streetName; $('#street').textContent = curZone;
        if (near?.id === 'nha-tho-con-ga') dlAudio.ringBell();
        else if (near?.id === 'ga-da-lat') dlAudio.playTrainWhistle();
      }
      if (near && !visited.has(near.id)) {
        visited.add(near.id); store.set('dalat.visited', [...visited]);
        let reward = 20000;
        if (visited.size === 5 || visited.size === 15 || visited.size === DALAT_PLACES.length) reward += 100000;
        addMoney(reward);
        updateCountUI();
        quests.notify('visit_landmark', { id: near.id });
        sound.chime?.();
        toast(`Đóng dấu hộ chiếu: ${near.n} (+${vnd(reward)}) — ${near.sub}`);
      }
      if (guideTarget) {
        const gd = Math.hypot(guideTarget.x - me.x, guideTarget.z - me.z);
        const sm = $('#route small');
        if (sm) sm.textContent = `Còn ${Math.round(gd)} m`;
        if (gd < 35) { toast(`Đã tới ${guideTarget.n}!`); clearGuide(); }
      }

      // Action prompt on standard #act button (vendors, dogs, 20 stars, slice-of-life, experiences)
      let bestAct = null, bd = 1e9;
      if (!activeRide && !droneOn && !slice.isBoating && !exp.isBusy) {
        const allActs = [...interactables, ...(stars.getInteractables() || []), ...(slice.getInteractables() || []), ...(exp.getInteractables() || [])];
        for (const it of allActs) { const d = Math.hypot(it.x - me.x, it.z - me.z); if (d < it.r && d < bd) { bd = d; bestAct = it; } }
      }
      activePrompt = bestAct;
      if (actBtn) {
        if (exp.isCloudMode) {
          actBtn.hidden = true;
        } else if (exp.isOnTrain) {
          actBtn.hidden = false; delete actBtn.dataset.i;
          if (actSpan) actSpan.textContent = 'Xuống toa tàu cổ (E)';
        } else if (exp.isRidingCarriage) {
          actBtn.hidden = false; delete actBtn.dataset.i;
          if (actSpan) actSpan.textContent = 'Xuống xe ngựa (E)';
        } else if (slice.isBoating) {
          actBtn.hidden = false;
          delete actBtn.dataset.i;
          if (actSpan) actSpan.textContent = 'Trả thuyền lên bờ (E)';
        } else if (activeRide) {
          actBtn.hidden = false;
          actBtn.dataset.i = 'xuong';
          if (actSpan) actSpan.textContent = 'Xuống xe';
        } else if (bestAct) {
          actBtn.hidden = false;
          delete actBtn.dataset.i;
          if (actSpan) actSpan.textContent = bestAct.label;
        } else {
          actBtn.hidden = true;
          delete actBtn.dataset.i;
        }
      }
    }

    // Camera positioning
    if (!started) {
      const a = 0.6 + t * 0.04;
      camera.position.set(11 + Math.sin(a) * 240, 82, 321 + Math.cos(a) * 220);
      camera.lookAt(-120, 8, -40);
    } else if (exp.applyCamera(camera)) {
      // handled by Cloud Hunt / Vintage Train / Horse Carriage
    } else if (droneOn) {
      camera.position.set(dronePos.x, dronePos.y, dronePos.z);
      camera.lookAt(
        dronePos.x + Math.sin(dronePos.yaw) * 40,
        dronePos.y - Math.sin(dronePos.pitch) * 32,
        dronePos.z + Math.cos(dronePos.yaw) * 40
      );
    } else if (firstPerson) {
      camera.position.set(me.x, me.y + 1.65, me.z);
      camera.lookAt(me.x + Math.sin(cam.yaw) * 12, me.y + 1.65 - Math.sin(cam.pitch) * 6, me.z + Math.cos(cam.yaw) * 12);
    } else {
      const dist = (activeRide || slice.isBoating ? 13 : 11) * cam.zoom;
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
    G?.muot?.frame(now);
    const dt = Math.min(0.08, (now - last) / 1000 || 0.016);
    last = now;
    step(dt);
    renderer.render(scene, camera);
    G?.muot?.done();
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
  window.__dalat = {
    PROFILE, DALAT_PLACES, MOODS, realMap, me, cam,
    passport, dlAudio, stars, slice, quests, exp, audioPlus,
    teleportTo, applyMood, openMap, heightAt, interactables, coldRefs,
    summonMyVehicle, dismountRide, toggleDrone, setGuide, clearGuide,
    get money() { return money; },
    get health() { return health; },
    get visited() { return visited; },
  };
}
