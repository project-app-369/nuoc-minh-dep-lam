// Reusable full gameplay chassis for ANY locality plugin built on the Vietnamese Core.
// Connects: LocalityWorld, Kit (bag.js 12-app phone + wallet + 45s lottery + camera + album),
// Shop (shop.js wardrobe/clothing/hair/minimart), Dealership (muaxe.js), Health (suckhoe.js),
// Civic (congdan.js), Feed (feed.js), Home (nha.js), Drone (drone.js), AudioPlus (voice.js),
// Smooth (muot.js), Weather/gio.js/tempAt/#air chip/coldwear.js, VietnameseEverydayLife,
// VietnameseStreetLife, VenueManager (walk-in Chợ/Cafe/Quán Ăn/Cửa hàng), slope-aware YXZ driving,
// NPC pedestrians, traffic, Pause Menu, Map (M), #drawer, and Name-Once onboarding.
import * as THREE from 'three';
import { Person } from '../person.js';
import { makeBike, makeCar, vehicleMaterial } from '../vehicles.js';
import { Kit } from '../bag.js';
import { Shop } from '../shop.js';
import { Dealership } from '../muaxe.js';
import { Health } from '../suckhoe.js';
import { Civic } from '../congdan.js';
import { Feed } from '../feed.js';
import { Home } from '../nha.js';
import { Drone } from '../drone.js';
import { Eye } from '../fp.js';
import { AudioPlus } from '../voice.js';
import { Smooth } from '../muot.js';
import { attachColdWear } from '../coldwear.js';
import { LocalityWorld } from './locality-world.js';
import { VietnameseEverydayLife, VietnameseStreetLife } from './vn-life.js';
import { VenueManager } from './vn-venues.js';
import { ExpressionSystem } from './vn-expressions.js';
import { CoreWeather } from './vn-weather.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const coldTopSet = new Set(['aolen', 'mangto', 'colo', 'phao', 'khoac']);

const LOCAL_CSS = `
#loc-prompt{position:fixed;z-index:5;left:50%;bottom:calc(104px + var(--b));transform:translateX(-50%);padding:10px 18px;border:0;border-radius:14px;background:rgba(16,58,74,.92);color:#fff6df;font:700 14px/1.25 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35);cursor:pointer;max-width:calc(100vw - 32px)}
#loc-prompt[hidden]{display:none}
#loc-badge{position:fixed;z-index:3;left:50%;top:calc(10px + var(--t));transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:rgba(16,58,74,.78);color:#fff6df;font:700 13px/1.2 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;white-space:nowrap}
#loc-badge[hidden]{display:none}
#loc-map-btn{margin-left:6px}
`;

export async function runLocality(env, plugin) {
  const { $, scene, camera, renderer, sun, hemi, me, mine, cam, input, sound, store, toast, coarse, device, G, LEVEL, setLevel, level, show, wait, switchCity, onlineSetup, editLook, face: envFace } = env;
  const P = plugin.profile;
  const cityId = P.id;
  const cityName = P.name;

  if (!document.getElementById('loc-css')) {
    const st = document.createElement('style');
    st.id = 'loc-css';
    st.textContent = LOCAL_CSS;
    document.head.append(st);
  }

  // Ensure sky dome is never clipped and apply device-aware initial quality tier
  if (camera.far < 6000) { camera.far = 6000; camera.updateProjectionMatrix(); }
  const autoLvlInit = device === 'phone' && (!navigator.deviceMemory || navigator.deviceMemory <= 4) ? 'low' : 'mid';
  setLevel(G.quality === 'auto' ? autoLvlInit : G.quality);

  show(`Tải bản đồ ${cityName}`, 0.08);
  const res = await fetch(P.dataUrl);
  if (!res.ok) throw new Error(`${P.dataUrl} HTTP ${res.status}`);
  const mapData = await res.json();

  show(`Dựng địa hình, đường phố và nhà cửa ${cityName}`, 0.30);
  await wait(0);

  const W = G.world = new LocalityWorld(mapData, {
    profile: P,
    clearZones: plugin.clearZones || [],
    mainWaterName: plugin.mainWaterName || '',
    waterColor: plugin.waterColor || '#2f7c96',
    floraZones: plugin.floraZones || [],
    flowerBeds: plugin.flowerBeds || [],
    parkedCount: plugin.parkedCount ?? 26,
  });
  scene.add(W.root);
  scene.add(W.skyDome.mesh);
  G.fog = scene.fog = new THREE.FogExp2('#c7dce8', 0.0014);

  // Build landmarks
  show(`Dựng địa danh đặc trưng ${cityName}`, 0.50);
  await wait(0);
  const landmarkRes = plugin.buildLandmarks ? plugin.buildLandmarks(W, scene) : null;

  // Optional ext chunk streamer (Band 2/3)
  let extStreamer = null;
  if (plugin.extIndexUrl) {
    fetch(plugin.extIndexUrl).then(r => r.ok ? r.json() : null).then(idx => {
      if (idx) extStreamer = W.attachChunkStreamer(idx, { baseUrl: plugin.extBaseUrl || './data/ext/' });
    }).catch(() => {});
  }

  // Build spawn position
  const sp = P.spawn || { x: 0, z: 0, a: 0 };
  if (sp.exact && !W.inWater(sp.x, sp.z)) {
    me.x = sp.x;
    me.z = sp.z;
  } else {
    const spawnRoad = W.nearestRoad(sp.x, sp.z);
    me.x = spawnRoad.x + Math.sin(spawnRoad.a + Math.PI / 2) * (spawnRoad.r.w * 0.5 + 1.2);
    me.z = spawnRoad.z + Math.cos(spawnRoad.a + Math.PI / 2) * (spawnRoad.r.w * 0.5 + 1.2);
    if (W.inWater(me.x, me.z)) { me.x = sp.x; me.z = sp.z; }
  }
  W.resolve(me, 0.5);
  me.y = W.height(me.x, me.z);
  me.a = sp.a ?? 0;
  cam.yaw = me.a;
  scene.add(me.doll.root);

  // Helper state for driving / crowd / UI
  G.vehicles = [];
  G.ride = null;
  G.room = null;
  G.route = null;
  G.trip = null;
  G.perch = null;
  G.crowd = { list: [], locals: new Set(), obstacles: [], n: 18, rush: false, busy: 1 };
  let curSheet = null;
  let sky = null, expr = null;
  const closeSheets = () => {
    for (const el of document.querySelectorAll('.sheet')) el.hidden = true;
    curSheet = null;
    G.kit?.close?.();
    G.shop?.shut?.();
    G.muaxe?.box && (G.muaxe.box.hidden = true);
    G.feed?.box && (G.feed.box.hidden = true);
    if (passport?.box) passport.box.hidden = true;
    if (stars?.box) stars.box.hidden = true;
    if (quests?.box) quests.box.hidden = true;
    sky?.close?.();
    expr?.close?.();
  };

  // Rain/drizzle particle lines
  const rainCount = coarse ? 350 : 650;
  const rainPos = new Float32Array(rainCount * 6);
  const rainSeeds = Array.from({ length: rainCount }, () => [(Math.random() - 0.5) * 44, Math.random() * 24, (Math.random() - 0.5) * 44]);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d8e8f5', transparent: true, opacity: 0.42 }));
  rainLines.visible = false;
  scene.add(rainLines);

  // Bubble overlay (lightweight)
  const bubbleEl = document.createElement('div');
  bubbleEl.id = 'loc-badge';
  bubbleEl.hidden = true;
  document.body.append(bubbleEl);
  let bubbleTimer = 0;
  const bubble = (who, text) => {
    if (!text) return;
    const n = who?.name ? `${who.name}: ` : '';
    bubbleEl.textContent = `${n}${text}`;
    bubbleEl.hidden = false;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { bubbleEl.hidden = true; }, 3400);
  };

  // Use real 3D character portrait renderer from game.js when available, else simple fallback
  const face = envFace || ((canvasEl) => {
    if (!canvasEl?.getContext) return;
    const g = canvasEl.getContext('2d');
    const w = canvasEl.width || 96;
    g.clearRect(0, 0, w, w);
    g.fillStyle = '#f3d9b8'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.42, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2b2320'; g.beginPath(); g.arc(w * 0.36, w * 0.44, w * 0.05, 0, Math.PI * 2); g.arc(w * 0.64, w * 0.44, w * 0.05, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#a5483a'; g.lineWidth = Math.max(2, w * 0.04); g.beginPath(); g.arc(w / 2, w * 0.58, w * 0.14, 0.2, 2.9); g.stroke();
  });

  // Spawnable player vehicles (isolated per city via store!)
  const vehState = store.get('xe', null) || {};
  const bikeType = vehState.bike?.k || 'evo';
  const bikeColor = vehState.bike?.c || '#c8232c';
  const carType = vehState.car?.k || 'vf3';
  const carColor = vehState.car?.c || '#3f7f6b';

  function buildVehicleObj(kind, color, type) {
    const built = (kind === 'bike' ? makeBike : makeCar)(color, type);
    const root = built.root || built;
    root.rotation.order = 'YXZ';
    scene.add(root);
    const v = {
      kind, type, color, root, mesh: built,
      x: me.x, y: me.y, z: me.z, a: me.a, v: 0, steer: 0, lean: 0, wheelAngle: 0,
      spec: { quiet: type === 'evo' || type === 'dapdien' || type === 'vf3', max: kind === 'car' ? 19 : 16, accel: kind === 'car' ? 9 : 10 },
      open: kind === 'bike',
      pose: kind === 'bike' ? 'bike' : 'seat',
    };
    G.vehicles.push(v);
    return v;
  }

  function stow(v) { if (v?.root) v.root.visible = false; }
  function unstow(v) { if (v?.root) v.root.visible = true; }
  G.mine = {
    bike: buildVehicleObj('bike', bikeColor, bikeType),
    car: buildVehicleObj('car', carColor, carType),
  };
  stow(G.mine.bike);
  stow(G.mine.car);

  function repaintVeh(kind, color, type) {
    const old = G.mine[kind];
    if (old?.root) scene.remove(old.root);
    G.vehicles = G.vehicles.filter(v => v !== old);
    G.mine[kind] = buildVehicleObj(kind, color, type);
    if (G.ride === old) mount(G.mine[kind]);
    else stow(G.mine[kind]);
    const savedXe = store.get('xe', {});
    store.set('xe', { ...savedXe, [kind]: { k: type, c: color } });
  }

  function updateVehicleSlope(v, dt) {
    const fwdX = Math.sin(v.a), fwdZ = Math.cos(v.a);
    const hF = W.height(v.x + fwdX * 1.15, v.z + fwdZ * 1.15);
    const hB = W.height(v.x - fwdX * 1.15, v.z - fwdZ * 1.15);
    const pitch = -Math.atan2(hF - hB, 2.3);
    v.y = W.height(v.x, v.z) + (W.nearRoad(v.x, v.z, 0.5) ? 0.32 : 0.06);
    v.root.position.set(v.x, v.y, v.z);
    v.root.rotation.set(clamp(pitch, -0.35, 0.35), v.a, v.lean || 0);
    if (v.mesh?.wheels?.length) {
      v.wheelAngle += (v.v * dt) / 0.32;
      for (const w of v.mesh.wheels) w.rotation.x = v.wheelAngle;
    }
    if (v.mesh?.fork) v.mesh.fork.rotation.y = v.steer * 0.45;
    if (v.mesh?.lean) v.mesh.lean.rotation.z = v.lean || 0;
  }

  function resolveLifeObstacles(obj, pad = 0.5) {
    let hit = false, pushX = 0, pushZ = 0;
    const sources = [streetLife?.getObstacles?.(), evLife?.getObstacles?.()];
    for (const list of sources) {
      if (!list?.length) continue;
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        const minR = o.r + pad;
        const dx = obj.x - o.x, dz = obj.z - o.z;
        const d2 = dx * dx + dz * dz;
        if (d2 >= minR * minR) continue;
        const d = Math.sqrt(d2);
        let nx, nz;
        if (d > 1e-4) {
          nx = dx / d; nz = dz / d;
        } else {
          const a = (obj.a || 0) + Math.PI / 2;
          nx = Math.sin(a); nz = Math.cos(a);
        }
        const push = minR - d;
        const tx = obj.x + nx * push, tz = obj.z + nz * push;
        if (!W.inWater(tx, tz)) {
          obj.x = tx; obj.z = tz;
        }
        pushX += nx; pushZ += nz;
        hit = true;
      }
    }
    if (hit) {
      const len = Math.hypot(pushX, pushZ) || 1;
      return { hit: true, nx: pushX / len, nz: pushZ / len };
    }
    return null;
  }

  function mount(v) {
    if (!v || G.room) return;
    G.ride = v;
    unstow(v);
    v.x = me.x; v.z = me.z; v.a = me.a; v.v = 0;
    const vPad = v.kind === 'car' ? 1.25 : 0.72;
    W.resolve(v, vPad);
    if (resolveLifeObstacles(v, vPad)) W.resolve(v, vPad);
    updateVehicleSlope(v, 0);
    // Keep rider visible with automatic handlebar IK via lean.userData.hold in Person.update()
    const holder = v.mesh?.lean || v.root;
    if (v.open && holder) {
      me.doll.root.visible = true;
      me.doll.riding = true;
      holder.add(me.doll.root);
      const seat = v.mesh?.seat || [0, 0.04, -0.18];
      me.doll.root.position.set(seat[0], seat[1], seat[2]);
      me.doll.root.rotation.set(0, 0, 0);
    } else {
      me.doll.riding = false;
      me.doll.root.visible = false;
    }
    document.documentElement.dataset.ride = v.kind;
    const spEl = document.getElementById('speed');
    if (spEl) spEl.hidden = false;
    toast(`Đã lên ${v.kind === 'bike' ? 'xe máy' : 'ô tô'} (bấm E để xuống xe)`);
  }

  function dismount() {
    if (!G.ride) return;
    const v = G.ride;
    G.ride = null;
    G.auto = false;
    v.v = 0;
    me.doll.riding = false;
    scene.add(me.doll.root);
    me.doll.root.visible = true;
    me.x = v.x + Math.cos(v.a) * 1.4;
    me.z = v.z - Math.sin(v.a) * 1.4;
    W.resolve(me, 0.5);
    me.y = W.height(me.x, me.z);
    me.a = v.a;
    me.doll.root.position.set(me.x, me.y, me.z);
    me.doll.root.rotation.set(0, me.a, 0);
    document.documentElement.dataset.ride = '';
    const spEl = document.getElementById('speed');
    if (spEl) spEl.hidden = true;
    toast('Đã xuống xe');
  }

  function summonVehicle(kind) {
    if (G.room) { toast('Ra ngoài đường mới gọi xe được nhé'); return; }
    if (kind === 'bike' && !G.muaxe?.ownsAnyBike?.()) { toast('Bạn chưa có xe máy — mở Cửa hàng xe nhé'); return; }
    if (kind === 'car' && !G.muaxe?.ownsAnyCar?.()) { toast('Bạn chưa có ô tô — mở Cửa hàng xe nhé'); return; }
    const v = G.mine[kind];
    if (!v) return;
    if (G.ride === v) { dismount(); return; }
    if (G.ride) dismount();
    mount(v);
  }

  // City places array for map, passport, and shop
  const PLACES = (P.landmarks || []).map(lm => ({
    id: lm.id, n: lm.n, x: lm.x, z: lm.z, k: lm.k || 'noi', t: lm.desc || '', r: lm.r || 18,
  }));

  // Simple jobs adapter for Kit phone app
  const lifeAdapter = {
    busy: false,
    jobs: () => [
      ['giao', 'Giao đồ đặc sản', 'Chạy quanh phố giao hàng (+45.000đ)'],
      ['don', 'Dọn rác công viên', 'Góp phần giữ phố sạch đẹp (+30.000đ)'],
      ['chup', 'Chụp ảnh check-in', 'Bấm máy ảnh lưu lại khoảnh khắc (+25.000đ)'],
    ],
    start(k) {
      const amt = k === 'giao' ? 45000 : k === 'don' ? 30000 : 25000;
      G.kit?.pay?.(amt, k === 'giao' ? 'Thưởng giao hàng' : k === 'don' ? 'Thưởng dọn rác' : 'Thưởng ảnh đẹp');
      G.civic?.change?.(2, 'Làm việc tốt cho phố');
      A.audio?.()?.sfx?.('coin');
    },
    snapped() {},
    spotNear(r0 = 10, r1 = 22) {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2, d = r0 + Math.random() * (r1 - r0);
        const x = me.x + Math.cos(a) * d, z = me.z + Math.sin(a) * d;
        if (!W.inWater(x, z) && !W.inBuilding(x, z, 0.8)) return { x, z };
      }
      return null;
    },
  };

  let venues = null, evLife = null, streetLife = null, passport = null, stars = null, quests = null, specials = null, locAudio = null;

  // Unified A adapter compatible with EVERY core module
  const wear = L => {
    const clean = { ...mine.look, ...L };
    mine.look = clean;
    store.set('look', clean);
    me.doll.setLook(clean);
  };

  const A = {
    cityId,
    cityName,
    places: PLACES,
    G, me, mine, cam, input, scene, store, sound, toast, bubble, closeSheets, camera, renderer, face, wear,
    get sky() { return sky; },
    troi: () => sky,
    kit: () => G.kit,
    shop: () => G.shop,
    muaxe: () => G.muaxe,
    health: () => G.health,
    civic: () => G.civic,
    feed: () => G.feed,
    home: () => G.nha,
    audio: () => G.audio,
    life: () => lifeAdapter,
    sao: () => stars,
    nhiemvu: () => quests,
    book: () => passport,
    dip: () => null,
    duo: () => ({ open: () => toast('Chụp ảnh trong Máy ảnh điện thoại nhé!') }),
    cau: () => ({ open: () => toast('Câu nói hay đang đồng bộ ở phiên bản tới.') }),
    clip: () => ({ open: () => toast('Clip 15 giây đang đồng bộ ở phiên bản tới.') }),
    checkin: () => ({ open: () => passport?.open?.() }),
    ban: () => ({ open: () => toast('Chế độ chơi đơn an toàn trên kênh này.') }),
    goi: () => ({ open: () => summonVehicle('bike'), syncButtons: () => {} }),
    sukien: () => ({ open: () => stars?.open?.() }),
    ngam: () => ({ open: () => sky?.open?.() }),
    watch: () => ({ open: () => sky?.open?.() }),
    fest: () => null,
    night: () => null,
    editLook: editLook || (() => toast('Tính năng đổi nhân vật sẵn sàng ở màn hình chính.')),
    dress: L => { me.doll.setLook({ ...mine.look, ...L }); },
    still: () => {},
    mark: () => {},
    level: () => level(),
    likes: () => 0,
    addLike: () => {},
    role: () => 'Người dân địa phương',
    here: () => G.room ? G.room.name : (W.roadNameAt(me.x, me.z, 22) || nearestPlaceName(me.x, me.z) || cityName),
    shot: () => { renderer.render(G.room ? G.room.scene : scene, camera); return renderer.domElement; },
    mount, dismount, stow, unstow, repaintVeh,
    setRoute: p => setRoute(p),
    stopRoute: () => stopRoute(),
    stopGo: () => {},
    openMap: on => toggleMap(on),
    pickMap: () => toggleMap(true),
    fade: async fn => { await fn?.(); },
    goTo: async (x, z, a = 0) => {
      if (G.room) venues?.exit();
      if (G.ride) dismount();
      me.x = x; me.z = z; me.a = a; me.v = 0;
      W.resolve(me, 0.5);
      me.y = W.height(me.x, me.z);
      cam.yaw = a;
    },
    summon: () => null,
    settle: () => {},
    settleWorld: () => {},
    addVehicle: () => null,
    scrap: () => {},
    tumble: () => {},
    call: () => {},
    line: () => {},
    choices: () => {},
    openChat: () => {},
    note: () => {},
    leaveRoom: () => venues?.exit(),
    startTrip: () => {},
    endTrip: () => {},
  };

  function nearestPlaceName(x, z) {
    let best = '', bd = 95;
    for (const p of PLACES) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bd) { bd = d; best = p.n; }
    }
    return best;
  }

  // Instantiate ALL shared Vietnamese core systems!
  show(`Khởi tạo điện thoại, túi đồ, cửa hàng & đời sống Việt`, 0.72);
  await wait(0);

  G.kit = new Kit(A);
  G.shop = new Shop(A);
  G.muaxe = new Dealership(A);
  G.health = new Health(A);
  G.civic = new Civic(A);
  G.feed = new Feed(A);
  G.nha = new Home(A);
  G.drone = new Drone(A);
  G.eye = new Eye(A);
  G.audio = new AudioPlus(A);
  G.muot = new Smooth({ G, W, renderer, camera, store, coarse, LEVEL, setLevel, level });

  // Build standardized #drawer
  const drawerTop = document.querySelector('#drawer .t');
  const cashEl = document.getElementById('cash');
  if (drawerTop && cashEl) drawerTop.append(cashEl);
  const drawerGrid = document.querySelector('#drawer .g');
  if (drawerGrid) {
    const phoneB = document.getElementById('phoneb');
    const bagB = document.getElementById('bagb');
    if (phoneB) { phoneB.dataset.n = 'Điện thoại'; drawerGrid.prepend(phoneB); }
    if (bagB) { bagB.dataset.n = 'Túi đồ'; drawerGrid.prepend(bagB); }
    for (const [id, d, n, fn] of [
      ['shopb', 'M9.5 7a2.5 2.5 0 1 1 2.5 2.5V12L3 18h18l-9-6', 'Tủ đồ', () => G.shop.open()],
      ['muaxeb', 'M3 16v-4l3-1 3-4h6l3 4 3 1v4M9 16h6M6.5 16.5a2 2 0 1 0 .01 0M17.5 16.5a2 2 0 1 0 .01 0', 'Cửa hàng xe', () => G.muaxe.open()],
      ['bookb', 'M6 3h12v18H6zM12 7.5a3.2 3.2 0 1 0 .01 0M9.5 17h5', 'Hộ chiếu', () => passport?.open?.()],
      ['homeb', 'M3 11l9-8 9 8M5.5 9.5V21h13V9.5M10 21v-6h4v6', 'Nhà', () => G.nha.open()],
    ]) {
      if (document.getElementById(id)) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.dataset.n = n; b.setAttribute('aria-label', n);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      b.onclick = () => setTimeout(fn);
      drawerGrid.append(b);
    }
    for (const [id, d, n, fn] of plugin.extraDrawerButtons || []) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.dataset.n = n; b.setAttribute('aria-label', n);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      b.onclick = () => setTimeout(() => fn(A));
      drawerGrid.append(b);
    }
    expr = new ExpressionSystem(A, {
      cityId,
      cityName,
      emoteLabels: plugin.emoteLabels || {},
    });
    G.expr = expr;
    // Standardize #drawer order across all localities (personal -> gear/home -> explore -> special -> Settings last)
    const order = ['bagb', 'phoneb', 'meb', 'shopb', 'muaxeb', 'homeb', 'bookb', 'dl_quest', 'dl_star', 'dl_cloud'];
    for (const id of order) {
      const el = document.getElementById(id);
      if (el && el.parentElement === drawerGrid) drawerGrid.append(el);
    }
    for (const child of [...drawerGrid.children]) {
      if (child.id !== 'open' && !order.includes(child.id)) drawerGrid.append(child);
    }
    const settingsBtn = document.getElementById('open');
    if (settingsBtn && settingsBtn.parentElement === drawerGrid) drawerGrid.append(settingsBtn);
    for (const q of document.querySelectorAll('.nav .side')) q.remove();
  }

  // Synchronized time, weather, and locality temperature-range engine (gio.js + CityProfile.climate)
  const playerCold = attachColdWear(me.doll, { seed: 7 });
  const syncColdWear = tVal => {
    const wearingCold = coldTopSet.has(mine.look?.ao);
    const hasHat = !!mine.look?.hat;
    if (wearingCold) playerCold?.apply?.(0);
    else playerCold?.update?.(tVal, { skipBeanie: hasHat });
  };
  sky = new CoreWeather(A, {
    profile: P,
    sun,
    hemi,
    scene,
    world: W,
    rainLines,
    onTemp: syncColdWear,
  });
  G.sky = sky;
  syncColdWear(sky.degrees);

  // Instantiate Venues (walk-in Chợ, Quán Cafe, Quán Ăn, Cửa hàng thời trang/tóc/siêu thị)
  venues = new VenueManager(A, { list: plugin.buildVenues ? plugin.buildVenues(W) : [], heightAt: (x, z) => W.height(x, z) });

  // Instantiate Vietnamese Everyday Life (vé số, hàng rong, chó, cưới/cầu hôn) & Street Life (xe đẩy, biển báo VN)
  const lifeCfg = plugin.buildLife ? plugin.buildLife(W) : {};
  evLife = new VietnameseEverydayLife(A, {
    spots: lifeCfg.spots || [],
    lines: lifeCfg.lines || {},
    peddlerItem: lifeCfg.peddlerItem,
    peddlerLabel: lifeCfg.peddlerLabel,
    peddlerWarm: lifeCfg.peddlerWarm,
    heightAt: (x, z) => W.height(x, z),
  });
  streetLife = new VietnameseStreetLife(A, {
    name: `street-${cityId}`,
    cartSpots: lifeCfg.cartSpots || [],
    signSpots: lifeCfg.signSpots || [],
    hotspots: lifeCfg.hotspots || [],
    peakStreetsRe: lifeCfg.peakStreetsRe,
    peakLabel: lifeCfg.peakLabel,
    heightAt: (x, z) => W.height(x, z),
  });

  // Locality-specific content (Passport, Stars, Quests, Audio, Specials)
  passport = plugin.createPassport ? plugin.createPassport(A, PLACES) : null;
  stars = plugin.createStars ? plugin.createStars(A, W) : null;
  quests = plugin.createQuests ? plugin.createQuests(A, PLACES) : null;
  locAudio = plugin.createAudio ? plugin.createAudio(A) : null;
  specials = plugin.createSpecials ? plugin.createSpecials(A, W, scene) : null;

  // Ambient NPC walkers around city center
  const walkers = [];
  const walkerLooks = [
    { m: 'nu1', age: 'lon', f: 1, build: 'vua', ao: 'aolen', topC: '#c96f5f', botC: '#2a3340', scale: .95 },
    { m: 'nam2', age: 'lon', f: 0, build: 'vua', ao: 'mangto', topC: '#4a5568', botC: '#232830', scale: .98 },
    { m: 'nu4', age: 'lon', f: 1, build: 'gay', ao: 'colo', topC: '#e2d5bf', botC: '#3c4554', scale: .94 },
    { m: 'nam5', age: 'lon', f: 0, build: 'vua', ao: 'phao', topC: '#2f6a5c', botC: '#262d36', scale: .99 },
  ];
  for (let i = 0; i < (coarse ? 6 : 12); i++) {
    const lm = PLACES[i % Math.max(1, PLACES.length)] || { x: sp.x, z: sp.z };
    const r0 = W.nearestRoad(lm.x, lm.z);
    const look = walkerLooks[i % walkerLooks.length];
    const doll = new Person(look, true);
    const wx = r0.x + Math.cos(r0.a) * (r0.r.w * 0.5 + 1.0);
    const wz = r0.z - Math.sin(r0.a) * (r0.r.w * 0.5 + 1.0);
    if (!W.inWater(wx, wz) && Math.hypot(wx - me.x, wz - me.z) >= 16) {
      doll.root.position.set(wx, W.height(wx, wz), wz);
      scene.add(doll.root);
      walkers.push({ p: doll, look, x: wx, z: wz, a: r0.a, sp: 1.0 + (i % 3) * 0.2, t: i * 1.3 });
    }
  }
  G.crowd.list = walkers;

  // Interactive proximity prompt button
  const promptBtn = document.createElement('button');
  promptBtn.type = 'button';
  promptBtn.id = 'loc-prompt';
  promptBtn.hidden = true;
  document.getElementById('hud').append(promptBtn);
  let activeOffer = null;
  promptBtn.onclick = () => { if (activeOffer?.go) activeOffer.go(); };

  // Live #route HUD & smart auto-drive ("Tự lái")
  const routeEl = document.getElementById('route');
  const routeTitle = routeEl?.querySelector('b');
  const routeSay = routeEl?.querySelector('.say');
  const routeSmall = routeEl?.querySelector('small');
  const routeArrow = routeEl?.querySelector('svg');
  const autoBtn = document.getElementById('auto');
  const stopBtn = document.getElementById('stop');
  const kmhEl = document.getElementById('kmh');
  const speedEl = document.getElementById('speed');
  let routeT = 0;

  function formatDist(m) {
    return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
  }
  function setRoute(p, auto = false) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return false;
    G.route = { x: p.x, z: p.z, n: p.n || 'điểm đến', r: p.r || 16 };
    G.auto = !!auto;
    syncRouteHud(true);
    toast(auto ? `Đang tự lái tới ${G.route.n}` : `Đang chỉ đường tới ${G.route.n}`);
    return true;
  }
  function stopRoute(silent = false) {
    const had = !!G.route;
    G.route = null;
    G.auto = false;
    if (routeEl) routeEl.hidden = true;
    if (autoBtn) autoBtn.textContent = 'Tự lái';
    if (had && !silent) toast('Đã dừng chỉ đường');
  }
  function syncRouteHud(force = false) {
    if (!routeEl) return;
    if (!G.route) { routeEl.hidden = true; return; }
    routeEl.hidden = false;
    const dx = G.route.x - me.x, dz = G.route.z - me.z;
    const dist = Math.hypot(dx, dz);
    const refYaw = G.ride ? G.ride.a : cam.yaw;
    const rel = wrap(Math.atan2(dx, dz) - refYaw);
    if (routeTitle) routeTitle.textContent = G.route.n || 'Điểm đến';
    if (routeSay) {
      const road = W.nearestRoad(me.x, me.z);
      const offRoad = road && road.d > 14;
      routeSay.textContent = G.auto
        ? (offRoad ? 'Đang ra đường lớn rồi tới đích…' : 'Đang tự động di chuyển…')
        : 'Đi theo mũi tên';
    }
    if (routeSmall) routeSmall.textContent = `Còn ${formatDist(dist)}`;
    if (routeArrow) routeArrow.style.transform = `rotate(${Math.round(-rel * 180 / Math.PI)}deg)`;
    if (autoBtn) autoBtn.textContent = G.auto ? 'Dừng tự lái' : 'Tự lái';
    if (force && speedEl) speedEl.hidden = !G.ride;
  }
  if (autoBtn) autoBtn.onclick = () => {
    if (!G.route) return;
    G.auto = !G.auto;
    syncRouteHud(true);
    toast(G.auto ? `Bật tự lái tới ${G.route.n}` : 'Đã tắt tự lái');
  };
  if (stopBtn) stopBtn.onclick = () => stopRoute();

  // Map overlay toggle
  const mapEl = document.getElementById('map');
  const mapC = document.getElementById('mapc');
  const mapX = document.getElementById('mapx');
  let mapZoom = 0.28;
  function drawCityMap() {
    if (!mapC || !mapEl || mapEl.hidden) return;
    const w = mapC.width = mapEl.clientWidth || 720;
    const h = mapC.height = mapEl.clientHeight || 520;
    const g = mapC.getContext('2d');
    g.fillStyle = '#dde9dc';
    g.fillRect(0, 0, w, h);
    W.draw2D(g, w, h, me.x, me.z, mapZoom);
    // Draw venues
    for (const v of venues.listLabels()) {
      const sx = w / 2 + (v.x - me.x) * mapZoom, sz = h / 2 + (v.z - me.z) * mapZoom;
      g.fillStyle = v.k === 'market' ? '#d98a1f' : v.k === 'shop' ? '#1c5fa8' : '#2f7d4d';
      g.beginPath(); g.arc(sx, sz, 6, 0, Math.PI * 2); g.fill();
    }
    // Draw landmarks
    g.font = '700 12px "Be Vietnam Pro",system-ui,sans-serif';
    for (const p of PLACES) {
      const sx = w / 2 + (p.x - me.x) * mapZoom, sz = h / 2 + (p.z - me.z) * mapZoom;
      if (sx < -40 || sx > w + 40 || sz < -20 || sz > h + 20) continue;
      g.fillStyle = '#c8232c'; g.beginPath(); g.arc(sx, sz, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#103a4a'; g.fillText(p.n, sx + 8, sz + 4);
    }
    // Draw player
    g.fillStyle = '#1c5fa8'; g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, 8, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  function toggleMap(open) {
    if (!mapEl) return;
    closeSheets();
    mapEl.hidden = !open;
    G.mode = open ? 'map' : 'play';
    input.on = !open;
    if (open) drawCityMap();
  }
  if (mapX) mapX.onclick = () => toggleMap(false);
  if (mapC) mapC.onclick = e => {
    const r = mapC.getBoundingClientRect();
    const sx = e.clientX - r.left, sz = e.clientY - r.top;
    const wx = me.x + (sx - mapC.clientWidth / 2) / mapZoom;
    const wz = me.z + (sz - mapC.clientHeight / 2) / mapZoom;
    let best = null, bd = 28 / mapZoom;
    for (const p of PLACES) {
      const d = Math.hypot(p.x - wx, p.z - wz);
      if (d < bd) { bd = d; best = p; }
    }
    const target = best || { x: wx, z: wz, n: W.roadNameAt(wx, wz, 28) || 'Điểm trên bản đồ', r: 16 };
    setRoute(target, false);
    toggleMap(false);
  };
  const zin = document.getElementById('zin'), zout = document.getElementById('zout');
  if (zin) zin.onclick = () => { mapZoom = clamp(mapZoom * 1.35, 0.08, 1.5); drawCityMap(); };
  if (zout) zout.onclick = () => { mapZoom = clamp(mapZoom / 1.35, 0.08, 1.5); drawCityMap(); };

  // Minimap draw
  const miniBox = document.getElementById('mini');
  const miniC = document.querySelector('#mini canvas');
  const streetEl = document.getElementById('street');
  if (miniBox) miniBox.onclick = () => toggleMap(true);
  function drawMini() {
    if (!miniC || G.mode !== 'play') return;
    const cw = miniC.clientWidth || 128, ch = miniC.clientHeight || 128;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
    if (miniC.width !== pw || miniC.height !== ph) { miniC.width = pw; miniC.height = ph; }
    const g = miniC.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.fillStyle = '#dde9dc';
    g.fillRect(0, 0, cw, ch);
    const px = G.room && G.back ? G.back.x : me.x;
    const pz = G.room && G.back ? G.back.z : me.z;
    W.draw2D(g, cw, ch, px, pz, 0.24);
    g.fillStyle = '#1c5fa8'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.arc(cw / 2, ch / 2, 4.5, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Pause menu & controls wiring
  function menu(open) {
    closeSheets();
    G.mode = open ? 'menu' : 'play';
    input.on = !open;
    const m = document.getElementById('menu');
    const h = document.getElementById('hud');
    if (m) m.hidden = !open;
    if (h) h.inert = !!open;
    if (open) document.getElementById('resume')?.focus({ preventScroll: true });
  }

  const ready = document.getElementById('ready');
  const remake = document.getElementById('remake');
  const openBtn = document.getElementById('open');
  const moreBtn = document.getElementById('more');
  const drawerEl = document.getElementById('drawer');
  const resumeBtn = document.getElementById('resume');
  const freeBtn = document.getElementById('free');
  const mapgoBtn = document.getElementById('mapgo');
  const bookgoBtn = document.getElementById('bookgo');

  const begin = () => {
    const lbl = document.querySelector('#ready label');
    const who0 = document.getElementById('who0');
    if (lbl && !lbl.hidden && who0) {
      const n = who0.value.trim().slice(0, 18) || 'Khách';
      mine.name = n;
      store.set('name', n);
      store.set('named', 1);
    }
    document.getElementById('title').hidden = true;
    document.getElementById('hud').hidden = false;
    document.getElementById('credit').hidden = true;
    G.mode = 'play';
    input.on = true;
    camera.position.set(me.x - Math.sin(me.a) * 5.6, me.y + 2.6, me.z - Math.cos(me.a) * 5.6);
    camera.lookAt(me.x, me.y + 1.45, me.z);
    if (streetEl) streetEl.textContent = A.here();
    drawMini();
    sound.start?.();
    if (!store.get('made', 0) && G.wantLook) {
      G.wantLook = false;
      editLook?.(true, true);
    } else {
      toast(`Chào ${mine.name || 'bạn'} đến với ${cityName}!`);
    }
  };

  if (ready) ready.onsubmit = e => { e.preventDefault(); G.wantLook = !store.get('made', 0); begin(); };
  if (remake) remake.onclick = () => { G.wantLook = true; editLook?.(true, false); };
  if (openBtn) openBtn.onclick = () => menu(true);
  if (moreBtn && drawerEl) moreBtn.onclick = () => { drawerEl.hidden = !drawerEl.hidden; };
  if (drawerEl) drawerEl.addEventListener('click', e => { if (e.target.closest('button')) drawerEl.hidden = true; });
  if (resumeBtn) resumeBtn.onclick = () => menu(false);
  if (freeBtn) freeBtn.onclick = () => { menu(false); const r = W.nearestRoad(me.x, me.z); me.x = r.x; me.z = r.z; me.y = W.height(r.x, r.z); };
  if (mapgoBtn) mapgoBtn.onclick = () => { menu(false); toggleMap(true); };
  if (bookgoBtn) bookgoBtn.onclick = () => { menu(false); passport?.open?.(); };

  // Quality selector
  const qEl = document.getElementById('quality');
  if (qEl) {
    qEl.value = G.quality;
    qEl.onchange = () => {
      G.quality = qEl.value;
      store.set('quality', qEl.value);
      const autoLvl = device === 'phone' && (!navigator.deviceMemory || navigator.deviceMemory <= 4) ? 'low' : 'mid';
      setLevel(qEl.value === 'auto' ? autoLvl : qEl.value);
      G.muot?.reset?.();
    };
  }

  // City switch helper inside pause menu (if present)
  const swBtn = document.getElementById('switchcity');
  if (swBtn && switchCity) swBtn.onclick = () => { menu(false); switchCity(); };

  addEventListener('keydown', e => {
    if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
    if (e.code === 'Escape') {
      if (sky?.isOpen) sky.close();
      else if (expr?.isOpen) expr.close();
      else if (G.feed?.box && !G.feed.box.hidden) G.feed.shut?.();
      else if (G.muaxe?.box && !G.muaxe.box.hidden) G.muaxe.shut?.();
      else if (passport?.box && !passport.box.hidden) passport.shut?.();
      else if (stars?.box && !stars.box.hidden) stars.shut?.();
      else if (quests?.box && !quests.box.hidden) quests.shut?.();
      else if (G.mode === 'menu') menu(false);
      else if (G.mode === 'map') toggleMap(false);
      else if (drawerEl && !drawerEl.hidden) drawerEl.hidden = true;
      else if (G.mode === 'play') menu(true);
    } else if (G.mode === 'play' && expr?.handleKey?.(e)) {
      return;
    } else if (e.code === 'KeyM' && (G.mode === 'play' || G.mode === 'map')) {
      toggleMap(G.mode !== 'map');
    } else if (e.code === 'KeyE' && G.mode === 'play') {
      if (activeOffer?.go) activeOffer.go();
      else if (G.ride) dismount();
    } else if (e.code === 'Digit1' && G.mode === 'play') {
      summonVehicle('bike');
    } else if (e.code === 'Digit2' && G.mode === 'play') {
      summonVehicle('car');
    } else if (e.code === 'KeyU' && G.mode === 'play') {
      G.drone?.toggle?.();
    } else if (e.code === 'KeyH' && G.mode === 'play' && G.ride) {
      sound.horn?.(G.ride.kind);
    }
  });

  // Main step & render loop
  let last = 0, miniT = 0, streamT = 0, lastRoomId = null;
  cam.zoom = cam.zoom || 1;
  cam.manual = cam.manual || 0;
  function step(dt) {
    G.t += dt;
    const curRoomId = G.room?.id || null;
    if (curRoomId !== lastRoomId) {
      lastRoomId = curRoomId;
      if (streetEl) streetEl.textContent = A.here();
    }
    if (G.mode === 'title') {
      const ang = G.t * 0.08;
      const cx = sp.x + Math.sin(ang) * 90, cz = sp.z + Math.cos(ang) * 90;
      camera.position.set(cx, W.height(sp.x, sp.z) + 46, cz);
      camera.lookAt(sp.x, W.height(sp.x, sp.z) + 6, sp.z);
      return;
    }
    if (G.mode === 'map') return;

    // Update synchronized time, weather, and temperature range continuously
    sky?.tick?.(dt);
    if ((streamT -= dt) <= 0) { streamT = 2.0; extStreamer?.stream?.(me.x, me.z, 880); }

    // Core movement input (keyboard WASD/Arrows, touch joystick, pedals, sprint, jump)
    input.read?.();
    const mx = input.mx || 0, my = input.my || 0;
    const lookK = input.touch ? 0.0062 : 0.0046;
    if (input.lookX || input.lookY) cam.manual = 0; else cam.manual += dt;
    const yaw = cam.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw);

    if (!G.eye?.on) {
      cam.yaw = wrap(cam.yaw - (input.lookX || 0) * lookK);
      cam.pitch = clamp((cam.pitch || 0.22) + (input.lookY || 0) * lookK, -0.35, 1.15);
      cam.zoom = clamp((cam.zoom || 1) + (input.zoom || 0) * 0.16, 0.55, 2.6);
    }

    if (G.room) {
      const speed = (input.run ? 5.2 : 3.4);
      const vx = (fx * my + rx * mx) * speed;
      const vz = (fz * my + rz * mx) * speed;
      me.x += vx * dt; me.z += vz * dt;
      G.room.resolve(me, 0.45);
      me.v = Math.hypot(vx, vz);
      if (me.v > 0.1) me.a = Math.atan2(vx, vz);
      me.y = 0; me.vy = 0; me.air = false;
      me.doll.root.position.set(me.x, 0, me.z);
      me.doll.root.rotation.set(0, G.eye?.on ? cam.yaw : me.a, 0);
      me.doll.update(dt, { v: me.v });
    } else if (G.ride) {
      const v = G.ride;
      let gas = input.gas || my;
      let steer = clamp(mx, -1, 1);
      if (Math.abs(mx) > 0.15 || Math.abs(gas) > 0.15) {
        if (G.auto) { G.auto = false; syncRouteHud(true); toast('Đã tắt tự lái (bạn đang tự điều khiển)'); }
      } else if (G.auto && G.route) {
        const distDest = Math.hypot(G.route.x - v.x, G.route.z - v.z);
        if (distDest < (G.route.r || 16)) {
          const destName = G.route.n;
          stopRoute(true);
          v.v = 0;
          toast(`Đã tới ${destName}!`);
        } else {
          // If off-road (> 14 m from any road), steer smoothly to nearest road first
          const road = W.nearestRoad(v.x, v.z);
          let tx = G.route.x, tz = G.route.z;
          if (road && road.d > 14 && distDest > 28 && !W.inWater(road.x, road.z)) {
            tx = road.x; tz = road.z;
          }
          const wantA = Math.atan2(tx - v.x, tz - v.z);
          const diff = wrap(wantA - v.a);
          steer = clamp(-diff * 1.8, -1, 1);
          gas = Math.abs(diff) > 1.25 ? 0.38 : 0.72;
          cam.yaw = wrap(cam.yaw + wrap(v.a - cam.yaw) * ease(2.2, dt));
        }
      }
      v.steer = steer;
      const maxSp = v.spec.max || 16;
      const acc = v.spec.accel || 9;
      if (gas > 0.05) v.v = Math.min(maxSp, v.v + acc * gas * dt);
      else if (gas < -0.05) {
        if (v.v > 0.8) v.v = Math.max(0, v.v - acc * 1.9 * dt); // brake before reverse
        else v.v = Math.max(-5, v.v + acc * 0.65 * gas * dt);
      } else {
        v.v *= Math.pow(0.25, dt);
      }
      if (Math.abs(v.v) > 0.25) v.a -= steer * clamp(v.v / 5, -1, 1) * 1.9 * dt;
      v.lean = v.kind === 'bike' ? clamp(-steer * Math.abs(v.v) * 0.032, -0.35, 0.35) : 0;
      const nx = v.x + Math.sin(v.a) * v.v * dt;
      const nz = v.z + Math.cos(v.a) * v.v * dt;
      if (!W.inWater(nx, nz)) { v.x = nx; v.z = nz; }
      else if (G.auto) { v.a = wrap(v.a + 0.55 * dt); v.v *= 0.6; }
      const vPad = v.kind === 'car' ? 1.25 : 0.72;
      W.resolve(v, vPad);
      const lifeHit = resolveLifeObstacles(v, vPad);
      if (lifeHit) {
        W.resolve(v, vPad);
        v.v *= 0.88;
        if (G.auto) {
          const fwdX = Math.sin(v.a), fwdZ = Math.cos(v.a);
          const cross = fwdX * lifeHit.nz - fwdZ * lifeHit.nx;
          const turnDir = cross >= 0 ? -1 : 1;
          v.a = wrap(v.a + turnDir * 1.1 * dt);
        }
      }
      updateVehicleSlope(v, dt);
      me.x = v.x; me.y = v.y; me.z = v.z; me.a = v.a; me.air = false; me.vy = 0;
      if (kmhEl) kmhEl.textContent = String(Math.round(Math.abs(v.v) * 3.6));
      if (v.open && me.doll.root.visible) me.doll.update(dt, { v: 0, mode: 'bike' });
    } else {
      let speed = (input.run ? 6.8 : 4.2) * (G.kit?.pep > 0 ? 1.25 : 1);
      let vx = (fx * my + rx * mx) * speed;
      let vz = (fz * my + rz * mx) * speed;
      if (Math.abs(mx) > 0.15 || Math.abs(my) > 0.15) {
        if (G.auto) { G.auto = false; syncRouteHud(true); }
      } else if (G.auto && G.route) {
        const dx = G.route.x - me.x, dz = G.route.z - me.z;
        const distDest = Math.hypot(dx, dz);
        if (distDest < (G.route.r || 12)) {
          const destName = G.route.n;
          stopRoute(true);
          toast(`Đã tới ${destName}!`);
        } else {
          const a = Math.atan2(dx, dz);
          speed = 5.4;
          vx = Math.sin(a) * speed;
          vz = Math.cos(a) * speed;
          cam.yaw = wrap(cam.yaw + wrap(a - cam.yaw) * ease(2.0, dt));
        }
      }
      const nx = me.x + vx * dt, nz = me.z + vz * dt;
      if (!W.inWater(nx, nz)) { me.x = nx; me.z = nz; }
      W.resolve(me, 0.5);
      if (resolveLifeObstacles(me, 0.5)) W.resolve(me, 0.5);
      me.v = Math.hypot(vx, vz);
      if (me.v > 0.1) me.a = Math.atan2(vx, vz);
      const gH = W.height(me.x, me.z) + (W.nearRoad(me.x, me.z, 0.4) ? 0.32 : 0.02);
      if (input.hit?.('Space') && !me.air) { me.vy = 4.6; me.air = true; }
      if (me.air) {
        me.vy -= 13 * dt;
        me.y += me.vy * dt;
        if (me.y <= gH && me.vy < 0) { me.y = gH; me.air = false; me.vy = 0; }
      } else {
        me.y += (gH - me.y) * ease(20, dt);
      }
      me.doll.root.position.set(me.x, me.y, me.z);
      me.doll.root.rotation.set(0, G.eye?.on ? cam.yaw : me.a, 0);
      me.doll.update(dt, { v: me.v, air: me.air });
    }

    // Update camera (Reset Eye -> Drone override -> Kit camera -> First-Person Eye -> Third-Person chase)
    G.eye?.reset?.();
    if (!G.drone?.view?.(camera) && !G.kit?.view?.(camera) && !G.eye?.view?.(dt)) {
      if (G.room) {
        const dist = 2.6 * clamp(cam.zoom || 1, 0.65, 1.4), hOff = 1.9;
        const bx = G.room.box || [-14, 14, -18, 18];
        const maxH = (G.room.high || 3.6) - 0.35;
        const cx = clamp(me.x - Math.sin(cam.yaw) * dist, bx[0] + 0.45, bx[1] - 0.45);
        const cz = clamp(me.z - Math.cos(cam.yaw) * dist, bx[2] + 0.45, bx[3] - 0.45);
        const cy = clamp(hOff + Math.sin(cam.pitch) * dist * 0.35, 1.45, Math.max(1.5, maxH));
        camera.position.set(cx, cy, cz);
        camera.lookAt(me.x, 1.45, me.z);
      } else {
        const dist = (G.ride ? (G.ride.kind === 'car' ? 8.2 : 6.0) : 5.4) * (cam.zoom || 1);
        const hOff = G.ride ? 3.0 : 2.3;
        const cx = me.x - Math.sin(cam.yaw) * dist;
        const cz = me.z - Math.cos(cam.yaw) * dist;
        const baseH = Math.max(W.height(cx, cz), me.y - 0.5);
        const cy = Math.max(baseH + 1.4, me.y + hOff + Math.sin(cam.pitch) * dist * 0.4);
        camera.position.lerp(new THREE.Vector3(cx, cy, cz), ease(10, dt));
        camera.lookAt(me.x, me.y + (G.ride ? 1.2 : 1.45), me.z);
      }
    }

    // Rain follow
    if (rainLines.visible) {
      const attr = rainGeo.attributes.position;
      for (let i = 0; i < rainCount; i++) {
        const s = rainSeeds[i];
        s[1] -= 18 * dt;
        if (s[1] < -2) s[1] = 22;
        const rx = me.x + s[0], ry = me.y + s[1], rz = me.z + s[2];
        attr.setXYZ(i * 2, rx, ry, rz);
        attr.setXYZ(i * 2 + 1, rx - 0.12, ry - 0.85, rz);
      }
      attr.needsUpdate = true;
    }

    // Walkers idle sway
    for (const wk of walkers) wk.p.update(dt, { v: 0 });

    // Core modules tick
    G.kit?.tick?.(dt);
    G.health?.tick?.(dt);
    G.civic?.tick?.(dt);
    G.feed?.tick?.(dt);
    G.audio?.tick?.(dt);
    venues?.tick(dt, G.t);
    evLife?.tick(dt);
    streetLife?.tick(dt);
    specials?.tick?.(dt, G.t);
    passport?.tick?.(dt, me);
    stars?.tick?.(dt, me);
    quests?.tick?.(dt, me);
    locAudio?.tick?.(dt, sky);
    W.update(G.t);

    // Evaluate contextual interaction prompt (passport stamp, venues, everyday/street life, specials)
    activeOffer = venues?.offer() || passport?.offer?.() || evLife?.offer() || streetLife?.offer() || specials?.offer?.() || null;
    if (activeOffer) {
      promptBtn.textContent = `${activeOffer.n} [E]`;
      promptBtn.hidden = false;
    } else if (G.ride) {
      promptBtn.textContent = 'Xuống xe [E]';
      promptBtn.hidden = false;
    } else {
      promptBtn.hidden = true;
    }

    if ((routeT -= dt) <= 0 && G.route) {
      routeT = 0.12;
      syncRouteHud(false);
    }
    if ((miniT -= dt) <= 0) {
      miniT = 0.25;
      drawMini();
      if (streetEl) { const s = A.here(); if (streetEl.textContent !== s) streetEl.textContent = s; }
    }
    input.clearFrame?.();
  }

  function loop(now) {
    if (!window.__manual) requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.08, (now - last) / 1000 || 0.016);
    last = now;
    G.muot?.frame?.(now);
    if (G.mode !== 'menu') step(dt);
    renderer.render(G.room ? G.room.scene : scene, camera);
    G.muot?.done?.();
  }

  // Finalize boot
  sky.applyLighting();
  show('Sẵn sàng', 1);
  await Promise.race([me.doll.ready, wait(12000)]);
  document.getElementById('boot').hidden = true;
  window.__bootSplash?.done?.();
  onlineSetup?.();
  document.getElementById('go')?.focus({ preventScroll: true });

  window.__game = {
    G, me, mine, cam, input, step, render: () => renderer.render(G.room ? G.room.scene : scene, camera),
    renderer, scene, camera, W, store, A, PLACES, landmarkRes,
    begin, menu, openMap: toggleMap, setLevel, mount, dismount, summonVehicle,
    setRoute, stopRoute,
    venues, life: evLife, street: streetLife, passport, stars, quests, specials,
    expr, sky, eye: G.eye,
    setMood: id => expr?.setMood?.(id),
    act: id => expr?.act?.(id),
    setFirstPerson: on => G.eye?.set?.(on),
    enterVenue: id => venues?.enter(id),
    exitVenue: () => venues?.exit(),
    interact: () => activeOffer?.go?.(),
  };

  if (!window.__manual) requestAnimationFrame(loop);
}
