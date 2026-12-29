// Self-contained Da Lat world built with shared Vung Tau models/assets:
// - People: Person + randomLook (person.js) + temperature-driven coldwear (coldwear.js)
// - Trees: vt3dPlants + CC0 foliage atlas (vt3d-plants.js)
// - Vehicles: makeBike / makeCar (vehicles.js) driving around Ho Xuan Huong
// - Textures: shared plaster, roof_tile, asphalt, footpath, grass from tex/
// - Weather: temperature-driven mist, drizzle (mua phun), wind, lamps & outfits
// - Square life: street vendors (hang rong) & fluffy dog photo spot at Lam Vien Square
import * as THREE from 'three';
import { AIR } from './air.js';
import { Person, randomLook } from './person.js';
import { makeBike, makeCar } from './vehicles.js';
import { vt3dPlants } from './vt3d-plants.js';
import { attachColdWear, coldLevel } from './coldwear.js';
import { loadDaLatRealMap } from './dalat-realmap.js';

const BOUNDS = 275;
const LAKE_CX = 0, LAKE_CZ = 6;
const WATER_Y = 0;

export const DALAT_PLACES = [
  { id: 'ho-xuan-huong', n: 'Hồ Xuân Hương', sub: 'Bến thuyền thiên nga & đường ven hồ', x: 0, z: 62, r: 42, a: Math.PI, c: 'canh' },
  { id: 'cho-da-lat', n: 'Chợ Đà Lạt', sub: 'Khu Hòa Bình & phố bậc thang', x: -136, z: -102, r: 34, a: 0.25, c: 'an' },
  { id: 'lam-vien', n: 'Quảng trường Lâm Viên', sub: 'Nụ hoa Atiso, hàng rong & chụp hình với cún', x: 96, z: 96, r: 46, a: -2.5, c: 'canh' },
  { id: 'doi-cu', n: 'Đồi Cù', sub: 'Đồi thông xanh nhìn xuống mặt hồ', x: 32, z: -132, r: 40, a: 0, c: 'canh' },
  { id: 'nha-tho-con-ga', n: 'Nhà thờ Con Gà', sub: 'Chính tòa Đà Lạt trên đồi', x: -196, z: 106, r: 34, a: 1.1, c: 'canh' },
];

const MOODS = [
  { id: 'morning', n: 'Sương sớm', temp: 13, rain: 0, mist: 1.0, wind: 0.45, bg: '#b8d1e2', fog: '#c7dce8', fogD: 0.0031, skyTop: '#5b8bb8', skyMid: '#b9d4e6', skyLow: '#f2e8dc', sunCol: '#ffe8c7', sunInt: 2.7, hemiSky: '#bcd8f2', hemiGround: '#5d735c', hemiInt: 1.25, sunPos: [-120, 110, 90], lamp: 0.2, night: 0.1 },
  { id: 'sunny', n: 'Nắng nhẹ', temp: 21, rain: 0, mist: 0.28, wind: 0.3, bg: '#9fd0ee', fog: '#cde3ef', fogD: 0.0016, skyTop: '#3e84c4', skyMid: '#8bc4e8', skyLow: '#eef5f8', sunCol: '#fff3d6', sunInt: 3.3, hemiSky: '#cde6ff', hemiGround: '#788f68', hemiInt: 1.35, sunPos: [-80, 155, 95], lamp: 0.0, night: 0.0 },
  { id: 'drizzle', n: 'Mưa phùn', temp: 12, rain: 1, mist: 1.25, wind: 0.85, bg: '#8fa3b3', fog: '#9eb0be', fogD: 0.0044, skyTop: '#566877', skyMid: '#8598a8', skyLow: '#b8c4ce', sunCol: '#d5e0eb', sunInt: 1.4, hemiSky: '#a8b8c8', hemiGround: '#4a5c50', hemiInt: 1.15, sunPos: [-60, 120, 60], lamp: 0.9, night: 0.45 },
  { id: 'sunset', n: 'Hoàng hôn', temp: 17, rain: 0, mist: 0.55, wind: 0.4, bg: '#d6a48a', fog: '#d9b19a', fogD: 0.0025, skyTop: '#3e537d', skyMid: '#c48379', skyLow: '#f7c98b', sunCol: '#ffbe7d', sunInt: 3.1, hemiSky: '#ffd7b8', hemiGround: '#4c594b', hemiInt: 1.0, sunPos: [-180, 48, 45], lamp: 0.8, night: 0.55 },
  { id: 'night', n: 'Đêm sương', temp: 10, rain: 0.35, mist: 1.15, wind: 0.55, bg: '#162436', fog: '#1b2b3f', fogD: 0.0038, skyTop: '#0a1220', skyMid: '#18283e', skyLow: '#2b4057', sunCol: '#9dbce6', sunInt: 0.78, hemiSky: '#4a688c', hemiGround: '#1a241d', hemiInt: 0.58, sunPos: [90, 140, -100], lamp: 2.0, night: 1.0 },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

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

function lakeDist(x, z) {
  const dx = x - LAKE_CX;
  const bend = Math.sin(dx / 95) * 14 + Math.cos(dx / 65) * 4;
  const dz = z - (LAKE_CZ + bend);
  const rx = 148, rz = 50 + Math.cos(dx / 100) * 10;
  const d = Math.hypot(dx / rx, dz / rz);
  return (d - 1) * 56;
}

function onBridge(x, z) {
  return x >= -134 && x <= -118 && z >= -42 && z <= 42;
}
function onPier(x, z) {
  return x >= -8 && x <= 8 && z >= 38 && z <= 82;
}

function landHeight(x, z) {
  const ld = lakeDist(x, z);
  const bank = smooth(-10, 14, ld);
  let h = -2.8 + bank * 4.4;
  const outer = smooth(55, 220, ld);
  h += outer * 20;
  h += 13 * Math.exp(-(((x - 28) / 88) ** 2 + ((z + 148) / 62) ** 2));
  h += 15 * Math.exp(-(((x + 198) / 76) ** 2 + ((z - 112) / 68) ** 2));
  h += 8 * Math.exp(-(((x + 138) / 74) ** 2 + ((z + 128) / 64) ** 2));
  h += (Math.sin(x * 0.022 + 0.5) * Math.cos(z * 0.02) * 1.8 + Math.sin((x + z) * 0.015) * 1.2) * smooth(16, 70, ld);
  const lv = smooth(56, 28, Math.hypot((x - 96) / 1.15, z - 102));
  h = h * (1 - lv) + 2.4 * lv;
  const cm = smooth(46, 22, Math.hypot((x + 136) / 1.1, z + 114));
  h = h * (1 - cm) + 4.8 * cm;
  const ch = smooth(36, 16, Math.hypot(x + 196, z - 108));
  h = h * (1 - ch) + 12.2 * ch;
  return h;
}

function heightAt(x, z) {
  if (onBridge(x, z)) return 2.8;
  if (onPier(x, z)) return 1.75;
  return Math.max(WATER_Y - 2.4, landHeight(x, z));
}

function buildLoopPoints(steps = 120) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = Math.cos(t) * 172;
    const bend = Math.sin(x / 95) * 14 + Math.cos(x / 65) * 4;
    const z = LAKE_CZ + bend + Math.sin(t) * (76 + Math.cos(x / 100) * 10);
    pts.push([x, z]);
  }
  return pts;
}

function makeLabelSprite(text, bg = 'rgba(20, 44, 52, 0.84)', color = '#fff7e6', scaleW = 22) {
  const c = document.createElement('canvas');
  c.width = 420; c.height = 84;
  const g = c.getContext('2d');
  g.font = '700 26px "Be Vietnam Pro", system-ui, sans-serif';
  const w = Math.min(404, Math.max(140, g.measureText(text).width + 44));
  const x0 = (420 - w) / 2;
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(x0, 14, w, 54, 27); g.fill();
  g.strokeStyle = 'rgba(255,246,223,0.45)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 210, 42);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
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
  // Sitting fluffy torso
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), furMain);
  body.scale.set(0.95, 1.05, 1.25); body.position.set(0, 0.46, 0); body.castShadow = true; g.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), furBelly);
  chest.position.set(0, 0.56, 0.34); g.add(chest);
  // Head & muzzle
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
  // Fluffy curled tail
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.09, 8, 12, Math.PI * 1.35), furBelly);
  tail.position.set(0, 0.72, -0.45); tail.rotation.y = Math.PI / 2; g.add(tail);
  g.userData.tail = tail;
  return g;
}

export async function startDaLat({ $, scene, camera, renderer, sun, hemi, me, mine, cam, input, sound, store, toast, coarse, show, wait, switchCity, onlineSetup }) {
  const root = new THREE.Group();
  root.name = 'dalat-world';
  scene.add(root);

  const colliders = [];
  const addBoxCollider = (cx, cz, hw, hd) => colliders.push({ t: 'box', x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd });
  const addCylCollider = (cx, cz, r) => colliders.push({ t: 'cyl', x: cx, z: cz, r });
  const lamps = [];
  const boats = [];
  const mists = [];
  const steams = [];
  const dogs = [];
  const npcs = []; // { person, cold, x, z, a, ph, walk? }
  const roadCars = []; // { veh, t, spd, laneOff }
  const interactables = []; // { id, x, z, r, label, action }
  const coldRefs = []; // all attachColdWear handles

  const visited = new Set(store.get('dalat.visited', []));
  let moodIdx = Math.max(0, MOODS.findIndex(m => m.id === store.get('dalat.mood', 'morning')));
  if (moodIdx < 0) moodIdx = 0;
  let wearMode = store.get('dalat.wearMode', 'auto'); // 'auto' | 'on' | 'off'
  let photosTaken = Number(store.get('dalat.photos', 0)) || 0;

  show('Tải bản đồ Đà Lạt', 0.1);
  await wait(0);

  // Shared textures (same PBR/albedo textures used in Vung Tau)
  const texAsphalt = loadSharedTex('./tex/streets/asphalt.webp', 1, 24);
  const texFootpath = loadSharedTex('./tex/streets/footpath.webp', 1, 18);
  const texGrass = loadSharedTex('./tex/streets/grass.webp', 22, 22);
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
  root.add(new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 18), skyMat));

  // ---------- Terrain mesh ----------
  show('Dựng đồi thông & Hồ Xuân Hương', 0.25);
  await wait(0);
  const seg = 116, size = BOUNDS * 2.28;
  const terrGeo = new THREE.PlaneGeometry(size, size, seg, seg);
  terrGeo.rotateX(-Math.PI / 2);
  const pos = terrGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color('#a8ab88');
  const cGrass = new THREE.Color('#7ca36b');
  const cGolf = new THREE.Color('#8aba6f');
  const cForest = new THREE.Color('#577a58');
  const cSoil = new THREE.Color('#9e856c');
  const tmpC = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = landHeight(x, z);
    pos.setY(i, h);
    const ld = lakeDist(x, z);
    if (ld < 3) tmpC.copy(cSand);
    else if (Math.hypot((x - 28) / 88, (z + 148) / 62) < 1.0) tmpC.copy(cGolf);
    else if (h > 13) tmpC.copy(cForest).lerp(cSoil, smooth(24, 34, h) * 0.22);
    else tmpC.copy(cGrass).lerp(cForest, smooth(35, 160, ld) * 0.45);
    cols[i * 3] = tmpC.r; cols[i * 3 + 1] = tmpC.g; cols[i * 3 + 2] = tmpC.b;
  }
  terrGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  terrGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrGeo, new THREE.MeshStandardMaterial({ map: texGrass, vertexColors: true, roughness: 0.94, metalness: 0.0 }));
  terrain.receiveShadow = true;
  root.add(terrain);

  // ---------- Water: Ho Xuan Huong ----------
  const waterGeo = new THREE.PlaneGeometry(360, 175, 48, 24);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({ color: '#2e7d87', roughness: 0.16, metalness: 0.38, transparent: true, opacity: 0.88 });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(LAKE_CX, WATER_Y, LAKE_CZ);
  water.receiveShadow = true;
  root.add(water);

  // Soft radial mist wisps over the lake
  const mistCanvas = document.createElement('canvas');
  mistCanvas.width = 128; mistCanvas.height = 128;
  const mg = mistCanvas.getContext('2d');
  const grad = mg.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(235, 245, 250, 0.38)');
  grad.addColorStop(0.55, 'rgba(235, 245, 250, 0.15)');
  grad.addColorStop(1, 'rgba(235, 245, 250, 0)');
  mg.fillStyle = grad; mg.fillRect(0, 0, 128, 128);
  const mistTex = new THREE.CanvasTexture(mistCanvas);
  const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  const rand = seeded(20261229);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(46 + rand() * 40, 22 + rand() * 18), mistMat);
    m.rotation.x = -Math.PI / 2;
    const x = -115 + rand() * 230;
    const z = LAKE_CZ - 26 + rand() * 52;
    m.position.set(x, 0.65 + rand() * 2.2, z);
    m.userData = { x0: x, ph: rand() * Math.PI * 2, spd: 0.12 + rand() * 0.18 };
    root.add(m); mists.push(m);
  }

  // ---------- 3D Drizzle (Mua phun) using thin slanted streaks ----------
  const rainCount = coarse ? 360 : 750;
  const rainPos = new Float32Array(rainCount * 6);
  const rainSeeds = [];
  for (let i = 0; i < rainCount; i++) {
    const x = (Math.random() - 0.5) * 80;
    const y = Math.random() * 30;
    const z = (Math.random() - 0.5) * 80;
    const len = 0.85 + Math.random() * 0.55;
    rainSeeds.push(len);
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

  // ---------- Roads & Sidewalks ----------
  const roadMat = new THREE.MeshStandardMaterial({ map: texAsphalt, color: '#6b7278', roughness: 0.85, metalness: 0.05 });
  const sideMat = new THREE.MeshStandardMaterial({ map: texFootpath, color: '#d8d2c6', roughness: 0.92 });
  const loopPts = buildLoopPoints(120);

  function addRoadStrip(points, width, closed = false, raise = 0.16) {
    const N = points.length - (closed ? 1 : 0);
    const vp = [], vu = [], vi = [], sp = [], su = [], si = [];
    const half = width / 2, sw = width / 2 + 2.2;
    let dist = 0;
    for (let i = 0; i < points.length; i++) {
      const prev = points[(i - 1 + N) % N], cur = points[i], next = points[(i + 1) % N];
      if (i > 0) dist += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      let dx = next[0] - prev[0], dz = next[1] - prev[1];
      const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      const nx = -dz, nz = dx;
      const y = heightAt(cur[0], cur[1]) + raise;
      vp.push(cur[0] + nx * half, y, cur[1] + nz * half, cur[0] - nx * half, y, cur[1] - nz * half);
      vu.push(0, dist / 18, 1, dist / 18);
      sp.push(cur[0] + nx * sw, y - 0.06, cur[1] + nz * sw, cur[0] - nx * sw, y - 0.06, cur[1] - nz * sw);
      su.push(0, dist / 14, 1, dist / 14);
      if (i < points.length - 1) {
        const k = i * 2;
        vi.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        si.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(vu, 2));
    g.setIndex(vi); g.computeVertexNormals();
    const rm = new THREE.Mesh(g, roadMat); rm.receiveShadow = true; root.add(rm);
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2));
    sg.setIndex(si); sg.computeVertexNormals();
    const sm = new THREE.Mesh(sg, sideMat); sm.receiveShadow = true; root.add(sm);
  }
  addRoadStrip(loopPts, 9.5, true, 0.22);
  const marketStreet = [[-126, -42], [-130, -68], [-134, -92], [-136, -112]];
  addRoadStrip(marketStreet, 10, false, 0.22);
  const lvRoad = [[94, 72], [95, 86], [96, 102]];
  addRoadStrip(lvRoad, 11, false, 0.24);
  const churchRoad = [[-144, 52], [-164, 72], [-182, 90], [-194, 104]];
  addRoadStrip(churchRoad, 8.5, false, 0.22);

  // Cau Ong Dao bridge
  const bridgeMat = new THREE.MeshStandardMaterial({ map: texFootpath, color: '#e2dacb', roughness: 0.8 });
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 86), bridgeMat);
  bridgeDeck.position.set(-126, 2.2, 0); bridgeDeck.receiveShadow = true; bridgeDeck.castShadow = true; root.add(bridgeDeck);
  for (const sx of [-7.5, 7.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.25, 86), bridgeMat);
    rail.position.set(-126 + sx, 3.35, 0); root.add(rail);
  }

  // Wooden lakeside pier connected to southern shore
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a5134', roughness: 0.85 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(15, 0.55, 44), woodMat);
  pier.position.set(0, 1.5, 60); pier.receiveShadow = true; root.add(pier);
  for (const sx of [-6.8, 6.8]) for (let z = 40; z <= 80; z += 8) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.4, 8), woodMat);
    post.position.set(sx, 2.1, z); root.add(post);
  }

  // Swan boats
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.35 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#eb8f2f', roughness: 0.4 });
  for (const [bx, bz, ba] of [[-26, 26, 0.6], [18, 22, -0.8], [46, 12, 2.2]]) {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), whiteMat);
    hull.scale.set(0.85, 0.42, 1.35); hull.position.y = 0.55; b.add(hull);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 8), whiteMat);
    neck.position.set(0, 1.75, 1.85); neck.rotation.x = 0.28; b.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), whiteMat);
    head.position.set(0, 2.85, 2.15); b.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), beakMat);
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 2.8, 2.65); b.add(beak);
    b.position.set(bx, WATER_Y, bz); b.rotation.y = ba;
    b.userData = { x0: bx, z0: bz, a0: ba, ph: rand() * Math.PI * 2 };
    root.add(b); boats.push(b);
  }

  // Lakeside street lamps
  const poleMat = new THREE.MeshStandardMaterial({ color: '#273a38', roughness: 0.5, metalness: 0.4 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff1c9', emissive: '#ffcf7a', emissiveIntensity: 0.2 });
  for (let i = 0; i < loopPts.length; i += 6) {
    const [lx, lz] = loopPts[i];
    const ang = Math.atan2(lz - LAKE_CZ, lx - LAKE_CX);
    const px = lx - Math.cos(ang) * 5.8, pz = lz - Math.sin(ang) * 5.8;
    const py = heightAt(px, pz);
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 5.2, 6), poleMat);
    pole.position.y = 2.6; g.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), bulbMat);
    bulb.position.y = 5.4; g.add(bulb);
    g.position.set(px, py, pz); root.add(g); lamps.push(bulb);
  }

  // ---------- Landmarks (shared plaster & roof_tile textures) ----------
  show('Dựng Chợ Đà Lạt & Quảng trường Lâm Viên', 0.42);
  await wait(0);

  // 1) Cho Da Lat
  {
    const cx = -136, cz = -126, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(58, 0.6, 36), sideMat);
    plaza.position.set(0, -0.1, 14); plaza.receiveShadow = true; g.add(plaza);
    const wallCream = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#f3dfb2', roughness: 0.88 });
    const wallTrim = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#d78442', roughness: 0.82 });
    const roofTile = new THREE.MeshStandardMaterial({ map: texRoofTile, color: '#c4543c', roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(44, 10.5, 22), wallCream);
    body.position.y = 5.25; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(45.2, 1.4, 23.2), wallTrim);
    band.position.y = 5.2; g.add(band);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(36, 5.2, 18), wallCream);
    upper.position.y = 13.1; upper.castShadow = true; g.add(upper);
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(26, 6.2, 4), roofTile);
    roof1.scale.set(1.22, 1, 0.68); roof1.rotation.y = Math.PI / 4; roof1.position.y = 18.2; g.add(roof1);
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512; signCanvas.height = 96;
    const sg = signCanvas.getContext('2d');
    sg.fillStyle = '#9e2b25'; sg.fillRect(0, 0, 512, 96);
    sg.strokeStyle = '#ffd57a'; sg.lineWidth = 6; sg.strokeRect(6, 6, 500, 84);
    sg.fillStyle = '#fff5da'; sg.font = '700 44px "Be Vietnam Pro", sans-serif';
    sg.textAlign = 'center'; sg.textBaseline = 'middle';
    sg.fillText('CHỢ ĐÀ LẠT', 256, 50);
    const signTex = new THREE.CanvasTexture(signCanvas); signTex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(16, 3.0, 0.5), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }));
    sign.position.set(0, 11.4, 11.4); g.add(sign);
    for (const [sx, col] of [[-16, '#d94d42'], [-6, '#398a5f'], [6, '#e0a52d'], [16, '#6256a8']]) {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.1, 3.2), new THREE.MeshStandardMaterial({ color: '#e6d8c3', roughness: 0.9 }));
      stall.position.set(sx, 1.05, 16.5); g.add(stall);
      const awn = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 3.9), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
      awn.position.set(sx, 2.55, 16.8); awn.rotation.x = 0.2; g.add(awn);
    }
    root.add(g);
    addBoxCollider(cx, cz, 22, 11);
  }

  // 2) Quang truong Lam Vien
  {
    const cx = 96, cz = 102, by = 2.4;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(48, 50, 0.5, 48), new THREE.MeshStandardMaterial({ map: texFootpath, color: '#d8d2c6', roughness: 0.92 }));
    plaza.position.y = -0.1; plaza.receiveShadow = true; g.add(plaza);
    // Artichoke Bud (Nu hoa Atiso)
    const atisoMat = new THREE.MeshStandardMaterial({ color: '#398e62', roughness: 0.22, metalness: 0.25, emissive: '#16452e', emissiveIntensity: 0.25 });
    const atiso = new THREE.Mesh(new THREE.IcosahedronGeometry(10.5, 1), atisoMat);
    atiso.scale.set(0.88, 1.38, 0.88); atiso.position.set(-16, 12.2, 12); atiso.castShadow = true; g.add(atiso);
    const atisoBase = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 8.2, 3.4, 10), new THREE.MeshStandardMaterial({ color: '#2b5e42', roughness: 0.6 }));
    atisoBase.position.set(-16, 1.7, 12); g.add(atisoBase);
    // Wild Sunflower (Bong hoa Da Quy)
    const flowerG = new THREE.Group(); flowerG.position.set(18, 8.6, 14); flowerG.rotation.set(0.32, -0.5, -0.22);
    const petalMat = new THREE.MeshStandardMaterial({ color: '#f3be2b', roughness: 0.28, metalness: 0.15, emissive: '#6e4e08', emissiveIntensity: 0.22 });
    const centerGlass = new THREE.Mesh(new THREE.SphereGeometry(5.6, 18, 12), new THREE.MeshStandardMaterial({ color: '#4f3812', roughness: 0.18, metalness: 0.5 }));
    centerGlass.scale.set(1, 0.55, 1); flowerG.add(centerGlass);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8.2, 5), petalMat);
      petal.rotation.z = -Math.PI / 2; petal.rotation.y = -a;
      petal.position.set(Math.cos(a) * 8.4, 0, Math.sin(a) * 8.4); petal.scale.set(1, 1, 0.48); flowerG.add(petal);
    }
    g.add(flowerG);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.8, 7.6, 12), new THREE.MeshStandardMaterial({ color: '#4d7a47', roughness: 0.75 }));
    stem.position.set(18, 3.8, 14); g.add(stem);
    root.add(g);
    addCylCollider(cx - 16, cz + 12, 8.5);
    addCylCollider(cx + 18, cz + 14, 6.2);
  }

  // 3) Nha tho Con Ga
  {
    const cx = -196, cz = 108, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.85;
    const pinkWall = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#d47f78', roughness: 0.85 });
    const slateRoof = new THREE.MeshStandardMaterial({ map: texRoofTile, color: '#5b535e', roughness: 0.82 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 11.5, 34), pinkWall);
    nave.position.y = 5.75; nave.castShadow = true; nave.receiveShadow = true; g.add(nave);
    const naveRoof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 6.8, 4), slateRoof);
    naveRoof.rotation.y = Math.PI / 4; naveRoof.scale.set(1.0, 1.0, 2.15); naveRoof.position.y = 14.8; g.add(naveRoof);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 28, 6.8), pinkWall);
    tower.position.set(0, 14, 15.5); tower.castShadow = true; g.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.6, 12.5, 4), slateRoof);
    spire.rotation.y = Math.PI / 4; spire.position.set(0, 34.2, 15.5); g.add(spire);
    const rooster = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshStandardMaterial({ color: '#f5cb42', metalness: 0.7, roughness: 0.25 }));
    rooster.position.set(0, 40.9, 15.5); g.add(rooster);
    root.add(g);
    addBoxCollider(cx, cz, 12, 18);
  }

  // ---------- Shared trees from vt3d-plants.js (philao, muong, phuong, su) ----------
  show('Trồng rừng thông & cây xanh đồng bộ', 0.56);
  await wait(0);
  let sharedPlants = null;
  try { sharedPlants = vt3dPlants(); } catch (e) { console.warn('vt3dPlants', e); }
  const treeDefs = [
    { id: 'philao', s: 0.85, w: 0.65 },
    { id: 'muong', s: 0.72, w: 0.14 },
    { id: 'phuong', s: 0.68, w: 0.11 },
    { id: 'su', s: 0.82, w: 0.10 },
  ];
  const buckets = new Map();
  const pickTreeId = () => {
    const r = rand();
    let acc = 0;
    for (const d of treeDefs) { acc += d.w; if (r <= acc) return d.id; }
    return 'philao';
  };
  let planted = 0, tries = 0;
  const maxTrees = coarse ? 140 : 220;
  while (planted < maxTrees && tries++ < 1800) {
    const x = -255 + rand() * 510;
    const z = -250 + rand() * 500;
    const ld = lakeDist(x, z);
    if (ld < 18) continue;
    if (Math.hypot(x - 96, z - 102) < 56) continue;
    if (Math.hypot(x + 136, z + 114) < 50) continue;
    if (Math.hypot(x + 196, z - 108) < 36) continue;
    if (Math.abs(x - (-126)) < 16 && z > -100 && z < 60) continue;
    const a = Math.atan2(z - LAKE_CZ, x - LAKE_CX);
    const rx = Math.cos(a) * 172;
    const bend = Math.sin(rx / 95) * 14 + Math.cos(rx / 65) * 4;
    const rz = LAKE_CZ + bend + Math.sin(a) * (76 + Math.cos(rx / 100) * 10);
    if (Math.hypot(x - rx, z - rz) < 12) continue;
    const y = landHeight(x, z);
    if (y < 1.2) continue;
    const id = pickTreeId();
    const def = treeDefs.find(q => q.id === id);
    const sc = (0.78 + rand() * 0.55) * def.s;
    if (!buckets.has(id)) buckets.set(id, []);
    buckets.get(id).push({ x, y, z, a: rand() * Math.PI * 2, s: sc });
    planted++;
  }
  if (sharedPlants?.geos) {
    const dummy = new THREE.Object3D();
    for (const [id, list] of buckets) {
      const geo = sharedPlants.geos[id];
      if (!geo || !list.length) continue;
      const im = new THREE.InstancedMesh(geo, sharedPlants.mat, list.length);
      im.customDepthMaterial = sharedPlants.depth;
      im.castShadow = !coarse;
      im.receiveShadow = true;
      list.forEach((p, i) => {
        dummy.position.set(p.x, p.y - 0.15, p.z);
        dummy.rotation.set(0, p.a, 0);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      root.add(im);
    }
  }

  // ---------- Villas (using shared plaster & roof_tile textures) ----------
  const villaCols = ['#f4e4bc', '#f0d0a2', '#e8c2b0', '#dce4d4'];
  const roofCols = ['#b04b32', '#8c3d2e', '#6e4e3d'];
  const villaSpots = [
    [-68, -162, 0.2], [116, -158, -0.3], [192, -108, -0.8], [218, -28, -1.2],
    [214, 58, -2.0], [182, 168, -2.5], [14, 184, 3.1], [-88, 178, 2.4],
    [-212, -32, 1.4], [-216, -124, 0.9], [160, -148, -0.4], [-18, -196, 0.1],
  ];
  for (const [vx, vz, va] of villaSpots) {
    const vy = landHeight(vx, vz);
    const g = new THREE.Group(); g.position.set(vx, vy, vz); g.rotation.y = va;
    const w = 11 + rand() * 5, d = 8.5 + rand() * 3.5, h = 6.2 + rand() * 2.8;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: texPlaster, color: villaCols[Math.floor(rand() * villaCols.length)], roughness: 0.86 }));
    wall.position.y = h / 2; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.54, 4.4, 4), new THREE.MeshStandardMaterial({ map: texRoofTile, color: roofCols[Math.floor(rand() * roofCols.length)], roughness: 0.8 }));
    roof.rotation.y = Math.PI / 4; roof.scale.set(w / d * 0.72, 1, 0.72); roof.position.y = h + 2.1; g.add(roof);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.1), new THREE.MeshStandardMaterial({ color: '#8a5244', roughness: 0.9 }));
    chim.position.set(w * 0.22, h + 3.0, -d * 0.16); g.add(chim);
    root.add(g);
    addCylCollider(vx, vz, Math.max(w, d) * 0.52);
  }

  // Hydrangea & wild sunflower flowerbeds
  const flowerCols = ['#7fa6e8', '#b594e0', '#f5c43b', '#e88fb0'];
  for (let i = 0; i < 42; i++) {
    const base = i < 20 ? [0, 78, 22] : [96, 102, 34];
    const a = rand() * Math.PI * 2, r = 6 + rand() * base[2];
    const fx = base[0] + Math.cos(a) * r, fz = base[1] + Math.sin(a) * r;
    if (lakeDist(fx, fz) < 4) continue;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + rand() * 0.55, 0), new THREE.MeshStandardMaterial({ color: flowerCols[i % flowerCols.length], roughness: 0.75 }));
    bloom.position.set(fx, heightAt(fx, fz) + 0.55, fz);
    root.add(bloom);
  }

  // ---------- Helper: spawn shared Person NPC with coldwear ----------
  function spawnNPC(x, z, a, opts = {}) {
    const look = opts.look || randomLook(rand, opts.age || 'lon');
    const p = new Person(look, coarse, false);
    const y = heightAt(x, z);
    p.root.position.set(x, y, z);
    p.root.rotation.y = a;
    root.add(p.root);
    const cold = attachColdWear(p, { seed: Math.floor(rand() * 100) + npcs.length });
    coldRefs.push(cold);
    const entry = { person: p, cold, x, z, a, ph: rand() * Math.PI * 2, walk: opts.walk || null };
    npcs.push(entry);
    return entry;
  }

  // ---------- Street vendors (hang rong) & Dog Photo Spot at Lam Vien Square ----------
  show('Mở hàng rong & chụp hình với cún', 0.72);
  await wait(0);

  const vendorSpecs = [
    { id: 'banh-trang', title: 'Bánh tráng nướng', toast: 'Đã mua 1 bánh tráng nướng nóng giòn (25.000đ) — thơm lừng hành lá & trứng!', x: 80, z: 88, a: 2.9, col: '#c83e37', steam: true },
    { id: 'sua-dau-nanh', title: 'Sữa đậu nành nóng', toast: 'Đã uống ly sữa đậu nành nóng (15.000đ) — ấm bụng giữa tiết trời Đà Lạt!', x: 92, z: 84, a: 3.1, col: '#d99a2b', steam: true },
    { id: 'khoai-nuong', title: 'Khoai nướng · Bắp nướng', toast: 'Đã mua khoai lang mật nướng than hồng (20.000đ) — ngọt thơm khó cưỡng!', x: 108, z: 84, a: -3.0, col: '#7a4f38', steam: true },
    { id: 'dau-hoa', title: 'Gánh dâu tây & hoa tươi', toast: 'Đã mua hộp dâu tây Đà Lạt & bó hoa cẩm tú cầu nhỏ (60.000đ)!', x: 118, z: 92, a: -2.5, col: '#3a845d', steam: false },
  ];

  const cartWood = new THREE.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.85 });
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#2b6fa8', roughness: 0.6 });
  for (const v of vendorSpecs) {
    const vy = heightAt(v.x, v.z);
    const g = new THREE.Group(); g.position.set(v.x, vy, v.z); g.rotation.y = v.a;
    // Cart counter & wheels
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.15, 1.45), cartWood);
    body.position.y = 0.92; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 1.65), new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: 0.65 }));
    top.position.y = 1.54; g.add(top);
    // Umbrella canopy & pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6), poleMat);
    pole.position.set(0, 1.4, 0); g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(2.15, 0.85, 8), new THREE.MeshStandardMaterial({ color: v.col, roughness: 0.72 }));
    umb.position.set(0, 3.05, 0); umb.castShadow = true; g.add(umb);
    // Warm lantern hanging from cart
    const lant = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: '#ffdf9e', emissive: '#ff9d3b', emissiveIntensity: 1.2 }));
    lant.position.set(1.2, 2.35, 0.55); g.add(lant);
    lamps.push(lant);
    // Little plastic stools in front
    for (const sx of [-0.9, 0.9]) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.42, 8), stoolMat);
      st.position.set(sx, 0.21, 1.35); g.add(st);
    }
    // Optional charcoal grill / steaming pot
    if (v.steam) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.4, 12), new THREE.MeshStandardMaterial({ color: '#b4bcc2', metalness: 0.6, roughness: 0.35 }));
      pot.position.set(-0.6, 1.78, 0.1); g.add(pot);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), mistMat);
      sm.position.set(v.x, vy + 2.2, v.z);
      sm.userData = { y0: vy + 2.0, ph: rand() * Math.PI * 2 };
      root.add(sm); steams.push(sm);
    } else {
      // Strawberry baskets
      for (const [bx, c] of [[-0.8, '#d43636'], [0, '#e36b9c'], [0.8, '#6e96e3']]) {
        const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.34, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
        basket.position.set(bx, 1.78, 0.1); g.add(basket);
      }
    }
    root.add(g);
    const sp = makeLabelSprite(v.title, 'rgba(92, 42, 28, 0.88)', '#fff5dc', 10.5);
    sp.position.set(v.x, vy + 4.3, v.z); root.add(sp);
    // Vendor NPC standing behind cart
    spawnNPC(v.x - Math.sin(v.a) * 1.35, v.z - Math.cos(v.a) * 1.35, v.a);
    addBoxCollider(v.x, v.z, 1.6, 0.85);
    interactables.push({
      id: v.id, x: v.x, z: v.z, r: 5.5,
      label: `Mua: ${v.title} (E)`,
      action: () => { sound.chime?.(); toast(v.toast); },
    });
  }

  // Fluffy dog photo spot (Alaska + Samoyed) at Lam Vien Square
  {
    const dx = 98, dz = 104, dy = heightAt(dx, dz);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 4.4), new THREE.MeshStandardMaterial({ color: '#9c3d3f', roughness: 0.94 }));
    rug.position.set(dx, dy + 0.06, dz); rug.receiveShadow = true; root.add(rug);
    const dog1 = makeFluffyDog('alaska'); dog1.position.set(dx - 1.3, dy + 0.12, dz); dog1.rotation.y = Math.PI + 0.25; root.add(dog1); dogs.push(dog1);
    const dog2 = makeFluffyDog('samoyed'); dog2.position.set(dx + 1.3, dy + 0.12, dz + 0.2); dog2.rotation.y = Math.PI - 0.2; root.add(dog2); dogs.push(dog2);
    const sp = makeLabelSprite('Chụp hình với cún', 'rgba(42, 74, 92, 0.88)', '#fff6df', 4.2, true);
    sp.position.set(dx, dy + 2.8, dz); root.add(sp);
    spawnNPC(dx + 2.8, dz - 0.8, Math.PI - 0.4);
    interactables.push({
      id: 'dog-photo', x: dx, z: dz, r: 7.0,
      label: 'Chụp hình với cún (E)',
      action: () => {
        photosTaken += 1;
        store.set('dalat.photos', photosTaken);
        sound.chime?.();
        const fl = document.createElement('div');
        fl.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0.85;z-index:99;pointer-events:none;transition:opacity 0.45s ease';
        document.body.append(fl);
        requestAnimationFrame(() => { fl.style.opacity = '0'; setTimeout(() => fl.remove(), 480); });
        toast(`Tách! Bạn đã chụp ảnh kỷ niệm với Alaska & Samoyed (tổng ${photosTaken} ảnh).`);
      },
    });
  }

  // Extra strolling visitors at Lam Vien & lakeside
  spawnNPC(10, 62, Math.PI - 0.6);
  spawnNPC(-4, 68, 0.5);
  spawnNPC(88, 96, 1.2);
  spawnNPC(105, 98, -1.8);
  spawnNPC(-134, -104, 0.2);
  spawnNPC(-128, -98, 2.8);

  // ---------- Shared vehicles (makeBike & makeCar) looping around Tran Quoc Toan ----------
  show('Cho xe chạy quanh Hồ Xuân Hương', 0.82);
  await wait(0);
  const vehConfigs = [
    { kind: 'car', c: '#3f7f6b', k: 'vf3', t: 0.05, spd: 0.011, off: 2.3 },
    { kind: 'car', c: '#d8342b', k: 'nho', t: 0.52, spd: 0.012, off: -2.3 },
    { kind: 'bike', c: '#c8232c', k: 'evo', t: 0.28, spd: 0.018, off: 3.1 },
    { kind: 'bike', c: '#2f6f8f', k: 'ga', t: 0.78, spd: -0.016, off: -3.0 },
    { kind: 'bike', c: '#f0a81e', k: 'so', t: 0.64, spd: 0.017, off: 3.1 },
  ];
  for (const vc of vehConfigs) {
    try {
      const m = (vc.kind === 'bike' ? makeBike : makeCar)(vc.c, vc.k);
      root.add(m.root);
      roadCars.push({ veh: m, t: vc.t, spd: vc.spd, off: vc.off });
    } catch (e) { console.warn('vehicle spawn', e); }
  }

  // World floating labels for major landmarks
  for (const p of DALAT_PLACES) {
    const sp = makeLabelSprite(p.n);
    sp.position.set(p.x, heightAt(p.x, p.z) + (p.id === 'nha-tho-con-ga' ? 32 : p.id === 'cho-da-lat' ? 22 : 17), p.z);
    root.add(sp);
  }

  // ---------- Mood, weather & temperature-driven clothing ----------
  function updateColdWearUI() {
    const m = MOODS[moodIdx];
    const lv = wearMode === 'on' ? { jacket: true, scarf: true, beanie: true } : wearMode === 'off' ? { jacket: false, scarf: false, beanie: false } : coldLevel(m.temp);
    for (const c of coldRefs) c.update(lv, 'auto');
    const wearBtn = $('#dl-wear-btn');
    if (wearBtn) {
      const label = wearMode === 'auto' ? `Đồ lạnh: Tự động (${m.temp}°C)` : wearMode === 'on' ? 'Đồ lạnh: Luôn mặc' : 'Đồ lạnh: Tắt';
      wearBtn.textContent = label;
    }
    const mb = $('#dl-mood-btn');
    if (mb) mb.textContent = `${m.n} · ${m.temp}°C`;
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
    bulbMat.emissiveIntensity = m.lamp;
    mistMat.opacity = 0.85 * m.mist;
    rainMat.opacity = m.rain * 0.72;
    rainPts.visible = m.rain > 0.01;
    roadMat.roughness = m.rain > 0.1 ? 0.36 : 0.85;
    AIR.wind.value = m.wind;
    AIR.night.value = m.night;
    updateColdWearUI();
  }

  // ---------- Player spawn on wooden pier ----------
  const spawn = DALAT_PLACES[0];
  me.x = spawn.x; me.z = spawn.z; me.a = spawn.a; me.v = 0; me.vy = 0; me.air = false;
  me.y = heightAt(me.x, me.z);
  cam.yaw = me.a; cam.pitch = 0.22; cam.zoom = 1;
  scene.add(me.doll.root);
  me.doll.root.position.set(me.x, me.y, me.z);
  me.doll.root.rotation.y = me.a;
  const playerCold = attachColdWear(me.doll, { seed: 0, jacketColor: '#7a2f32', scarfColor: '#e2b24e', beanieColor: '#2c3d59' });
  coldRefs.push(playerCold);
  applyMood(moodIdx);

  // ---------- Collision resolution ----------
  function resolve(p, rad = 0.65) {
    p.x = clamp(p.x, -BOUNDS + 14, BOUNDS - 14);
    p.z = clamp(p.z, -BOUNDS + 14, BOUNDS - 14);
    if (!onBridge(p.x, p.z) && !onPier(p.x, p.z)) {
      const ld = lakeDist(p.x, p.z);
      if (ld < 1.5) {
        const eps = 0.5;
        const gx = (lakeDist(p.x + eps, p.z) - lakeDist(p.x - eps, p.z)) / (2 * eps);
        const gz = (lakeDist(p.x, p.z + eps) - lakeDist(p.x, p.z - eps)) / (2 * eps);
        const gl = Math.hypot(gx, gz) || 1;
        const push = 1.5 - ld;
        p.x += (gx / gl) * push; p.z += (gz / gl) * push;
      }
    }
    for (const c of colliders) {
      if (c.t === 'cyl') {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + rad;
        if (d < min) { const l = d || 1; p.x = c.x + (dx / l) * min; p.z = c.z + (dz / l) * min; }
      } else {
        const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);
        const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d < rad) {
          if (d > 0.001) { p.x = cx + (dx / d) * rad; p.z = cz + (dz / d) * rad; }
          else p.z = c.z1 + rad;
        }
      }
    }
  }

  // ---------- Mini-map & full map ----------
  const miniCanvas = $('#mini canvas'), mapCanvas = $('#mapc');
  function drawMapOn(g, w, h, cx, cz, k, isMini) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#dce8d5'; g.fillRect(0, 0, w, h);
    const sx = x => w / 2 + (x - cx) * k;
    const sz = z => h / 2 + (z - cz) * k;
    g.fillStyle = '#c2d8ba';
    for (const [hx, hz, hr] of [[28, -148, 86], [-198, 112, 74], [-138, -128, 70]]) {
      g.beginPath(); g.arc(sx(hx), sz(hz), hr * k, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#4f9aa6';
    g.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const x = Math.cos(a) * 148;
      const bend = Math.sin(x / 95) * 14 + Math.cos(x / 65) * 4;
      const z = LAKE_CZ + bend + Math.sin(a) * (50 + Math.cos(x / 100) * 10);
      i ? g.lineTo(sx(x), sz(z)) : g.moveTo(sx(x), sz(z));
    }
    g.closePath(); g.fill();
    g.strokeStyle = '#68737b'; g.lineWidth = Math.max(2, 9 * k); g.lineCap = 'round';
    g.beginPath();
    loopPts.forEach(([x, z], i) => i ? g.lineTo(sx(x), sz(z)) : g.moveTo(sx(x), sz(z)));
    g.stroke();
    for (const line of [marketStreet, lvRoad, churchRoad]) {
      g.beginPath();
      line.forEach(([x, z], i) => i ? g.lineTo(sx(x), sz(z)) : g.moveTo(sx(x), sz(z)));
      g.stroke();
    }
    g.strokeStyle = '#dfd7c8'; g.lineWidth = Math.max(4, 14 * k); g.lineCap = 'butt';
    g.beginPath(); g.moveTo(sx(-126), sz(-42)); g.lineTo(sx(-126), sz(42)); g.stroke();
    g.strokeStyle = '#5a636a'; g.lineWidth = Math.max(1.5, 2 * k);
    g.beginPath(); g.moveTo(sx(-133), sz(-42)); g.lineTo(sx(-133), sz(42)); g.moveTo(sx(-119), sz(-42)); g.lineTo(sx(-119), sz(42)); g.stroke();
    for (const p of DALAT_PLACES) {
      const px = sx(p.x), py = sz(p.z);
      g.fillStyle = visited.has(p.id) ? '#2f8a5b' : '#d96b38';
      g.beginPath(); g.arc(px, py, isMini ? 4 : 7.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff6df'; g.lineWidth = isMini ? 1.2 : 2; g.stroke();
      if (!isMini) {
        const dy = p.id === 'lam-vien' ? 22 : p.id === 'ho-xuan-huong' ? -22 : -14;
        g.font = '700 13px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center';
        const tw = g.measureText(p.n).width + 12;
        g.fillStyle = 'rgba(255,248,232,0.88)';
        g.beginPath(); g.roundRect(px - tw / 2, py + dy - 10, tw, 19, 6); g.fill();
        g.fillStyle = '#18333a';
        g.fillText(p.n, px, py + dy + 4);
      }
    }
    const px = sx(me.x), py = sz(me.z);
    g.save(); g.translate(px, py); g.rotate(-me.a);
    g.fillStyle = '#d8342b'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, isMini ? 8 : 11); g.lineTo(isMini ? -6 : -8, isMini ? -6 : -8); g.lineTo(isMini ? 6 : 8, isMini ? -6 : -8); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }

  // Preload real Overture Maps 2026-12-16.0 + AWS DEM dataset (734 KB)
  let realMap = null, showRealMap = false;
  const REAL_PINS = [
    { n: 'Hồ Xuân Hương', x: -108.9, z: 177.0 },
    { n: 'Chợ Đà Lạt', x: -838.5, z: -99.5 },
    { n: 'Quảng trường Lâm Viên', x: 10.9, z: 320.7 },
    { n: 'Nhà thờ Con Gà', x: -860.3, z: 575.1 },
    { n: 'Ga Đà Lạt', x: 1056.3, z: -11.1 },
    { n: 'Đồi Cù', x: -326.7, z: -508.8 },
    { n: 'Vườn hoa TP', x: 359.4, z: -763.1 },
  ];
  loadDaLatRealMap('./data/dalat.json').then(rm => {
    realMap = rm;
    window.__dalatRealMap = rm;
    const rb = $('#dl-realmap-btn');
    if (rb) rb.hidden = false;
    if (mapOpen && showRealMap) drawFullMap();
  }).catch(err => console.warn('dalat realmap', err));

  const mapEl = $('#map');
  const realBtn = document.createElement('button');
  realBtn.type = 'button';
  realBtn.id = 'dl-realmap-btn';
  realBtn.hidden = true;
  realBtn.textContent = 'Xem bản đồ thật (Overture 2026-12)';
  realBtn.style.cssText = "position:fixed;left:50%;top:calc(16px + var(--t));transform:translateX(-50%);z-index:8;min-height:42px;padding:0 16px;border-radius:999px;background:rgba(16,58,74,.9);color:#fff6df;border:1px solid rgba(255,246,223,.4);font:700 13px 'Be Vietnam Pro',sans-serif;cursor:pointer;white-space:nowrap";
  mapEl?.append(realBtn);
  realBtn.onclick = () => {
    showRealMap = !showRealMap;
    realBtn.textContent = showRealMap ? 'Quay lại bản đồ khu chơi' : 'Xem bản đồ thật (Overture 2026-12)';
    drawFullMap();
  };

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
    if (showRealMap && realMap) {
      const w = innerWidth, h = innerHeight;
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#dde9d7'; g.fillRect(0, 0, w, h);
      const k = Math.min(w / 2600, h / 1900);
      realMap.draw2D(g, w, h, 0, -140, k);
      for (const p of REAL_PINS) {
        const px = w / 2 + p.x * k;
        const py = h / 2 + (p.z + 140) * k;
        g.fillStyle = '#b8463e';
        g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#fff6df'; g.lineWidth = 2; g.stroke();
        g.font = '700 12px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center';
        const tw = g.measureText(p.n).width + 10;
        g.fillStyle = 'rgba(255,248,232,0.92)';
        g.beginPath(); g.roundRect(px - tw / 2, py - 24, tw, 18, 6); g.fill();
        g.fillStyle = '#18333a'; g.fillText(p.n, px, py - 11);
      }
      return;
    }
    drawMapOn(g, innerWidth, innerHeight, 0, 0, Math.min(innerWidth, innerHeight) / 560, false);
  }
  function openMap(on) {
    mapOpen = on;
    $('#map').hidden = !on;
    $('#hud').hidden = on;
    input.on = !on;
    input.release?.();
    if (on) { sizeMap(); drawFullMap(); $('#mapx').focus({ preventScroll: true }); }
    else $('#view').focus({ preventScroll: true });
  }
  const teleportTo = p => {
    me.x = p.x; me.z = p.z; me.a = p.a ?? 0; me.v = 0; me.y = heightAt(p.x, p.z); cam.yaw = me.a;
    openMap(false);
    toast(`Đã tới ${p.n}`);
  };
  $('#mini').onclick = () => openMap(true);
  $('#mapx').onclick = () => openMap(false);
  mapCanvas.onclick = e => {
    if (showRealMap) return;
    const k = Math.min(innerWidth, innerHeight) / 560;
    const wx = (e.clientX - innerWidth / 2) / k;
    const wz = (e.clientY - innerHeight / 2) / k;
    let best = null, bd = 38;
    for (const p of DALAT_PLACES) {
      const d = Math.hypot(p.x - wx, p.z - wz);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) teleportTo(best);
  };

  // ---------- Da Lat HUD bar (top-right, clear of mini-map) ----------
  const hudEl = $('#hud');
  const bar = document.createElement('div');
  bar.id = 'dl-bar';
  bar.style.cssText = 'position:fixed;top:calc(16px + var(--t));right:calc(72px + var(--r));z-index:4;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;align-items:center;max-width:calc(100vw - 230px)';
  const pillStyle = "min-height:40px;padding:0 12px;border-radius:999px;background:rgba(16,58,74,.8);color:#fff6df;border:1px solid rgba(255,246,223,.35);font:700 13px 'Be Vietnam Pro',sans-serif;cursor:pointer;white-space:nowrap";
  bar.innerHTML = `<button type="button" id="dl-mood-btn" style="${pillStyle}"></button>`
    + `<button type="button" id="dl-wear-btn" style="${pillStyle}"></button>`
    + `<button type="button" id="dl-city-btn" style="${pillStyle}">Đổi thành phố</button>`;
  hudEl.append(bar);

  const actBtn = document.createElement('button');
  actBtn.type = 'button';
  actBtn.id = 'dl-act';
  actBtn.hidden = true;
  actBtn.style.cssText = "position:fixed;left:50%;bottom:calc(96px + var(--b));transform:translateX(-50%);z-index:5;min-height:46px;padding:0 20px;border-radius:999px;background:#b8463e;color:#fff7e6;border:2px solid #fff2cf;font:700 15px 'Be Vietnam Pro',sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer";
  hudEl.append(actBtn);
  actBtn.onclick = () => activePrompt?.action();

  $('#dl-mood-btn').onclick = () => {
    applyMood(moodIdx + 1);
    const m = MOODS[moodIdx];
    const gear = m.temp <= 14 ? ' (áo khoác, khăn quấn, nón len)' : m.temp <= 16 ? ' (áo khoác, khăn quấn)' : m.temp <= 18 ? ' (áo khoác)' : ' (đồ thoáng nhẹ)';
    toast(`${m.n} · ${m.temp}°C${wearMode === 'auto' ? gear : ''}`);
  };
  $('#dl-wear-btn').onclick = () => {
    wearMode = wearMode === 'auto' ? 'on' : wearMode === 'on' ? 'off' : 'auto';
    store.set('dalat.wearMode', wearMode);
    updateColdWearUI();
    toast(wearMode === 'auto' ? 'Đồ lạnh tự động theo nhiệt độ Đà Lạt' : wearMode === 'on' ? 'Đang mặc đủ áo khoác, khăn quấn & nón len' : 'Đã tắt lớp đồ lạnh');
  };
  $('#dl-city-btn').onclick = () => switchCity();
  updateColdWearUI();

  for (const sel of ['#phoneb', '#bagb', '#meb', '#chatb', '#huntb', '.onride', '#speed', '#cash', '#lift']) {
    const el = document.querySelector(sel); if (el) el.hidden = true;
  }
  $('#street').textContent = 'Hồ Xuân Hương, Đà Lạt';

  const drawPlacesList = () => {
    const el = $('#places');
    if (el) {
      el.innerHTML = DALAT_PLACES.map(p => `<button type="button" data-id="${p.id}" style="display:flex;justify-content:space-between;width:100%;text-align:left">${p.n}<small>${visited.has(p.id) ? 'Đã ghé' : 'Chưa ghé'}</small></button>`).join('');
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const p = DALAT_PLACES.find(q => q.id === b.dataset.id);
        if (p) { setMenu(false); teleportTo(p); }
      };
    }
    const cnt = $('#count');
    if (cnt) cnt.textContent = `Đã ghé ${visited.size}/${DALAT_PLACES.length} địa danh Đà Lạt. Chọn một nơi để đến ngay.`;
  };
  drawPlacesList();

  const setMenu = open => {
    if (open) drawPlacesList();
    $('#menu').hidden = !open;
    input.on = !open && !mapOpen;
    input.release?.();
    if (open) $('#resume').focus({ preventScroll: true });
    else $('#view').focus({ preventScroll: true });
  };
  $('#open').onclick = () => setMenu(true);
  $('#resume').onclick = () => setMenu(false);
  $('#more').onclick = () => { $('#drawer').hidden = !$('#drawer').hidden; };
  const townBtn = $('#town');
  if (townBtn) {
    townBtn.hidden = false;
    const b = townBtn.querySelector('b'); if (b) b.textContent = 'Đà Lạt';
    townBtn.onclick = () => switchCity();
  }

  addEventListener('keydown', e => {
    if (e.code === 'KeyV' && !mapOpen && $('#menu').hidden && $('#title').hidden) {
      firstPerson = !firstPerson;
      toast(firstPerson ? 'Góc nhìn thứ nhất' : 'Góc nhìn thứ ba');
    } else if (e.code === 'KeyE' && !mapOpen && $('#menu').hidden && $('#title').hidden && activePrompt) {
      activePrompt.action();
    } else if (e.code === 'KeyM' && $('#title').hidden && $('#menu').hidden) {
      openMap(!mapOpen);
    } else if (e.code === 'Escape') {
      if (mapOpen) openMap(false);
      else if (!$('#menu').hidden) setMenu(false);
    }
  });

  // ---------- Title start ----------
  const view = $('#view');
  let started = false;
  function begin() {
    started = true;
    $('#title').hidden = true;
    $('#credit').hidden = true;
    $('#hud').hidden = false;
    input.on = true;
    sound.start?.();
    view.focus({ preventScroll: true });
    sizeMap();
    toast('Chào mừng tới Đà Lạt! Ghé Quảng trường Lâm Viên ăn hàng rong & chụp hình với cún nhé.');
  }
  $('#ready').onsubmit = e => { e.preventDefault(); begin(); };

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 70 : 58; camera.updateProjectionMatrix();
    sizeMap();
    if (mapOpen) drawFullMap();
  }
  addEventListener('resize', resize);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.35 : 1.6));
  sun.castShadow = !coarse;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 20, far: 380 });
  }
  resize();

  // ---------- Main loop ----------
  let t = 0, last = 0, lastMini = 0, curZone = '';
  function step(dt) {
    t += dt;
    AIR.t.value = t;
    // Animate lake mist, steam wisps, boats & dogs
    for (const m of mists) m.position.x = m.userData.x0 + Math.sin(t * m.userData.spd + m.userData.ph) * 14;
    for (const s of steams) {
      const cy = (t * 0.55 + s.userData.ph) % 1;
      s.position.y = s.userData.y0 + cy * 1.9;
      s.scale.setScalar(0.85 + cy * 0.8);
      s.lookAt(camera.position);
    }
    for (const b of boats) {
      b.position.y = WATER_Y + Math.sin(t * 1.6 + b.userData.ph) * 0.14;
      b.rotation.z = Math.sin(t * 1.1 + b.userData.ph) * 0.04;
    }
    for (const d of dogs) {
      if (d.userData.tail) d.userData.tail.rotation.z = Math.sin(t * 5.2) * 0.25;
    }
    // Drizzle streaks fall slanted around camera
    if (rainPts.visible) {
      const rp = rainGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        const k = i * 6;
        let x = rp[k] + 2.2 * dt;
        let y = rp[k + 1] - 16.5 * dt;
        let z = rp[k + 2] + 0.7 * dt;
        if (y < 0) y = 30;
        if (x > 40) x = -40;
        if (z > 40) z = -40;
        const len = rainSeeds[i];
        rp[k] = x; rp[k + 1] = y; rp[k + 2] = z;
        rp[k + 3] = x + 0.14; rp[k + 4] = y - len; rp[k + 5] = z + 0.05;
      }
      rainGeo.attributes.position.needsUpdate = true;
      rainPts.position.set(camera.position.x, Math.max(0, camera.position.y - 14), camera.position.z);
    }
    // Animate shared NPCs (idle breathing + coldwear rig mount retry)
    for (const n of npcs) {
      n.person.update?.(dt, { v: 0, air: false });
      if (!n.cold.state.mounted) n.cold.update(MOODS[moodIdx].temp, wearMode);
    }
    if (!playerCold.state.mounted) playerCold.update(MOODS[moodIdx].temp, wearMode);

    // Animate shared vehicles looping around Tran Quoc Toan
    const N = loopPts.length - 1;
    for (const rc of roadCars) {
      rc.t = (rc.t + rc.spd * dt + 1) % 1;
      const fi = rc.t * N;
      const i0 = Math.floor(fi) % N, i1 = (i0 + 1) % N, fr = fi - Math.floor(fi);
      const x0 = loopPts[i0][0], z0 = loopPts[i0][1];
      const x1 = loopPts[i1][0], z1 = loopPts[i1][1];
      let dx = x1 - x0, dz = z1 - z0;
      const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      const nx = -dz, nz = dx;
      const cx = x0 + (x1 - x0) * fr + nx * rc.off;
      const cz = z0 + (z1 - z0) * fr + nz * rc.off;
      rc.veh.root.position.set(cx, heightAt(cx, cz) + 0.22, cz);
      rc.veh.root.rotation.y = Math.atan2(dx * Math.sign(rc.spd), dz * Math.sign(rc.spd));
    }

    if (started && !mapOpen && $('#menu').hidden) {
      input.read();
      if (input.lookX || input.lookY) {
        cam.yaw -= input.lookX * 0.0055;
        cam.pitch = clamp(cam.pitch + input.lookY * 0.004, 0.04, 0.85);
      }
      if (input.zoom) cam.zoom = clamp(cam.zoom + input.zoom * 0.12, 0.55, 1.85);
      const mx = input.mx, my = input.my;
      const spd = input.run ? 11.5 : 6.2;
      const mag = Math.min(1, Math.hypot(mx, my));
      const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
      const rx = -fz, rz = fx;
      const dx = fx * my + rx * mx;
      const dz = fz * my + rz * mx;
      if (mag > 0.05) {
        const len = Math.hypot(dx, dz) || 1;
        me.x += (dx / len) * spd * mag * dt;
        me.z += (dz / len) * spd * mag * dt;
        const targetA = Math.atan2(dx, dz);
        me.a += wrap(targetA - me.a) * ease(12, dt);
        me.v = spd * mag;
      } else {
        me.v = 0;
      }
      resolve(me, 0.7);
      const groundY = heightAt(me.x, me.z);
      if (input.hit('Space') && !me.air) { me.vy = 6.2; me.air = true; }
      if (me.air) {
        me.vy -= 18 * dt; me.y += me.vy * dt;
        if (me.y <= groundY) { me.y = groundY; me.vy = 0; me.air = false; }
      } else {
        me.y += (groundY - me.y) * ease(16, dt);
      }
      input.clearFrame();
      me.doll.root.visible = !firstPerson;
      me.doll.root.position.set(me.x, me.y, me.z);
      me.doll.root.rotation.y = me.a;
      me.doll.update?.(dt, { v: me.v, air: me.air });

      let near = null, nd = 1e9;
      for (const p of DALAT_PLACES) {
        const d = Math.hypot(p.x - me.x, p.z - me.z);
        if (d < p.r && d < nd) { nd = d; near = p; }
      }
      const nextZone = near ? near.n : (lakeDist(me.x, me.z) < 28 ? 'Đường Trần Quốc Toản' : 'Đồi thông Đà Lạt');
      if (nextZone !== curZone) { curZone = nextZone; $('#street').textContent = curZone; }
      if (near && !visited.has(near.id)) {
        visited.add(near.id);
        store.set('dalat.visited', [...visited]);
        sound.chime?.();
        toast(`Khám phá: ${near.n} — ${near.sub}`);
      }

      // Check nearby vendor or dog photo spot
      let bestAct = null, bd = 1e9;
      for (const it of interactables) {
        const d = Math.hypot(it.x - me.x, it.z - me.z);
        if (d < it.r && d < bd) { bd = d; bestAct = it; }
      }
      activePrompt = bestAct;
      actBtn.hidden = !bestAct;
      if (bestAct) actBtn.textContent = bestAct.label;
    }

    if (!started) {
      const a = 0.55 + t * 0.06;
      camera.position.set(Math.sin(a) * 145, 58, Math.cos(a) * 115 + 24);
      camera.lookAt(0, 8, 6);
    } else if (firstPerson) {
      camera.position.set(me.x, me.y + 1.65, me.z);
      camera.lookAt(me.x + Math.sin(cam.yaw) * 12, me.y + 1.65 - Math.sin(cam.pitch) * 6, me.z + Math.cos(cam.yaw) * 12);
    } else {
      const dist = 10.5 * cam.zoom;
      const cx = me.x - Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cz = me.z - Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cy = Math.max(heightAt(cx, cz) + 1.2, me.y + 2.2 + Math.sin(cam.pitch) * dist);
      camera.position.set(cx, cy, cz);
      camera.lookAt(me.x, me.y + 1.65, me.z);
    }

    if (sun.castShadow) {
      sun.target.position.set(me.x, me.y, me.z);
      const m = MOODS[moodIdx];
      sun.position.set(me.x + m.sunPos[0] * 0.4, me.y + m.sunPos[1] * 0.6, me.z + m.sunPos[2] * 0.4);
    }

    if (started && !mapOpen && miniCanvas && t - lastMini > 0.1) {
      lastMini = t;
      const g = miniCanvas.getContext('2d');
      drawMapOn(g, miniCanvas.width, miniCanvas.height, me.x, me.z, miniCanvas.width / 290, true);
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.08, (now - last) / 1000 || 0.016);
    last = now;
    step(dt);
    renderer.render(scene, camera);
  }

  show('Mời bạn tới Đà Lạt', 0.94);
  await Promise.race([me.doll.ready, wait(10000)]);
  show('Sẵn sàng', 1);
  $('#boot').hidden = true;
  if (typeof onlineSetup === 'function') onlineSetup();
  $('#go').textContent = 'Vào Đà Lạt';
  $('#ready label').hidden = false;
  $('#remake').hidden = true;
  $('#town').hidden = false;
  const tb = $('#town b'); if (tb) tb.textContent = 'Đà Lạt';
  requestAnimationFrame(loop);
  window.__dalat = { DALAT_PLACES, MOODS, me, cam, teleportTo, applyMood, openMap, heightAt, interactables, coldRefs };
}
