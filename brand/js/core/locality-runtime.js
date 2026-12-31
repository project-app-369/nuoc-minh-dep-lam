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
import { SpecialEventManager } from './vn-events.js';
import { DevPanel } from './dev-panel.js';
import { Nav } from '../nav.js';
import { Crowd } from '../people.js';
import { SPEC } from '../drive.js';
import { Band } from '../nhac.js';
import { Bumps } from '../vacham.js';
import { Rides } from '../goi.js';
import { Transit } from '../cong.js';
import { Hitch } from '../quagiang.js';
import { Friends } from '../ban.js';
import { Night } from '../ngu.js';
import { ACTS } from '../people.js';
import { voice, about, want, life as story, opinion, around } from '../souls.js';
import { hasPremium, recordFirstCity } from './storage.js';
import { shield, unshield } from '../gan.js';
import { KINDS } from '../spots.js';
import { signOf, sign, kindSign, mark } from '../dau.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const coldTopSet = new Set(['aolen', 'mangto', 'colo', 'phao', 'khoac']);

const LOCAL_CSS = `
#loc-prompt{position:fixed;z-index:3;left:50%;bottom:calc(104px + var(--b));transform:translateX(-50%);padding:10px 18px;border:0;border-radius:14px;background:rgba(16,58,74,.92);color:#fff6df;font:700 14px/1.25 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35);cursor:pointer;max-width:calc(100vw - 32px)}
#loc-prompt[hidden]{display:none}
#loc-badge{position:fixed;z-index:3;left:50%;top:calc(10px + var(--t));transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:rgba(16,58,74,.78);color:#fff6df;font:700 13px/1.2 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;white-space:nowrap}
#loc-badge[hidden]{display:none}
#loc-map-btn{margin-left:6px}
#map-elev{position:absolute;left:calc(12px + var(--l));bottom:calc(10px + var(--b));display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:10px;background:rgba(255,246,223,.9);color:#103a4a;font:600 11.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 2px 8px rgba(16,58,74,.25);pointer-events:none}
#map-elev i{display:block;width:64px;height:8px;border-radius:4px;background:linear-gradient(90deg,#c6dea8,#e8e8c4,#f6e8c0,#98b87c)}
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
  const safeSp = W.findSafeSpot(me.x, me.z, 0.75);
  me.x = safeSp.x; me.z = safeSp.z;
  me.y = W.height(me.x, me.z);
  me.a = sp.a ?? 0;
  cam.yaw = me.a;
  scene.add(me.doll.root);

  // Helper state for driving / crowd / UI
  G.vehicles = [];
  G.ride = null;
  document.documentElement.dataset.ride = '';
  G.room = null;
  G.route = null;
  G.trip = null;
  G.perch = null;
  G.nav = new Nav(W);
  if (!W.lights) {
    const jList = [];
    for (const [k, pts] of W.cross || []) {
      for (const [jx, jz] of pts) {
        if (jList.some(q => Math.hypot(q.x - jx, q.z - jz) < 55)) continue;
        jList.push({ id: jList.length, x: jx, z: jz, off: Math.abs(Math.round(jx * 7 + jz * 3)) % 24, arms: [] });
        if (jList.length >= 24) break;
      }
      if (jList.length >= 24) break;
    }
    const ROUND = 24, T0 = 10, YEL = 2;
    W.lights = {
      list: jList,
      near: jList,
      asleep: false,
      show(J, ph, t = G.t) {
        const s = (t + (J?.off || 0)) % ROUND;
        const g = ph ? T0 : T0;
        const u = ph ? (s + T0 + YEL) % ROUND : s;
        return u < g ? ['g', g - u] : u < g + YEL ? ['y', g + YEL - u] : ['r', ROUND - u];
      },
      ahead: () => null,
      limit: () => 99,
      foot: () => true,
      crossing: () => null,
      tick(dt, px, pz) {
        this.near = this.list.filter(J => Math.abs(J.x - px) < 260 && Math.abs(J.z - pz) < 260);
      },
    };
  }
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
      kind, type, color, root, mesh: built, lean: built.lean || root,
      x: me.x, y: me.y, z: me.z, a: me.a, v: 0, steer: 0, tilt: 0, wheelAngle: 0,
      spec: { ...SPEC[kind], quiet: type === 'evo' || type === 'dapdien' || type === 'vf3', max: kind === 'car' ? 19 : 16, accel: kind === 'car' ? 9 : 10 },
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
    v.root.rotation.order = 'YXZ';
    v.root.rotation.set(clamp(pitch, -0.35, 0.35), v.a, v.tilt || 0);
    const wheels = v.mesh?.wheels || v.wheels;
    if (wheels?.length) {
      v.wheelAngle = (v.wheelAngle || 0) + ((v.v || 0) * dt) / 0.32;
      for (const w of wheels) w.rotation.x = v.wheelAngle;
    }
    if (v.mesh?.fork) v.mesh.fork.rotation.y = (v.steer || 0) * 0.45;
    if (v.mesh?.lean) v.mesh.lean.rotation.z = v.tilt || 0;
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
    goi: () => G.goi,
    sukien: () => ({ open: () => stars?.open?.() }),
    ngam: () => ({ open: () => sky?.open?.() }),
    watch: () => ({ open: () => sky?.open?.() }),
    fest: () => null,
    ban: () => G.ban,
    night: () => G.night,
    editLook: editLook || (() => toast('Tính năng đổi nhân vật sẵn sàng ở màn hình chính.')),
    dress: L => { me.doll.setLook({ ...mine.look, ...L }); },
    still: () => {},
    mark: () => {},
    level: () => level(),
    likes,
    addLike,
    role: w => [w?.vai === 'banhang' ? 'Bán hàng rong' : w?.vai === 'veso' ? 'Bán vé số' : 'Người dân', w?.look?.age === 'be' || w?.say ? '' : about(w)].filter(Boolean).join(', '),
    here: () => G.room ? G.room.name : (W.roadNameAt(me.x, me.z, 22) || nearestPlaceName(me.x, me.z) || cityName),
    shot: () => { renderer.render(G.room ? G.room.scene : scene, camera); return renderer.domElement; },
    mount, dismount, stow, unstow, repaintVeh,
    setRoute: (p, autoStart) => setRoute(p, autoStart),
    stopRoute: () => stopRoute(),
    stopGo: () => {},
    openMap: on => toggleMap(on),
    pickMap: o => openPickMap(o),
    fade: async (title, fn) => {
      if (typeof title === 'function') { await title(); return; }
      await fn?.();
    },
    goTo: async (nameOrX, xOrZ, zOrA = 0, aOrFn = 0, maybeFn) => {
      let x = nameOrX, z = xOrZ, a = zOrA, thenFn = aOrFn;
      if (typeof nameOrX === 'string') { x = xOrZ; z = zOrA; a = aOrFn; thenFn = maybeFn; }
      if (G.room) venues?.exit();
      if (G.ride) dismount();
      me.x = x; me.z = z; me.a = a; me.v = 0;
      W.resolve(me, 0.5);
      me.y = W.height(me.x, me.z);
      cam.yaw = a;
      await thenFn?.();
    },
    summon: f => {
      const a = Math.random() * Math.PI * 2;
      const sx = me.x + Math.sin(a) * 14, sz = me.z + Math.cos(a) * 14;
      const p = new Person(f.l, true);
      scene.add(p.root);
      const w = { look: f.l, name: f.n, p, x: sx, y: W.height(sx, sz), z: sz, a: 0, v: 0, state: 'follow', t: 150, like: 4 };
      p.root.position.set(w.x, w.y, w.z);
      p.setMood?.('vui');
      G.crowd?.list?.push(w);
      G.follow = w;
      bubble(w, `${mine.name || 'Bạn'} ơi! Tui tới rồi nè!`);
      return w;
    },
    settle: (v) => { if (v?.root) updateVehicleSlope(v, 0); },
    settleWorld: async () => {},
    addVehicle: (kind, colour, x, z, a, type) => {
      const v = buildVehicleObj(kind, colour || '#2c5da8', type || (kind === 'bike' ? 'evo' : 'vf3'));
      v.x = x; v.z = z; v.a = a; v.v = 0;
      updateVehicleSlope(v, 0);
      return v;
    },
    scrap: o => {
      if (!o?.root) return;
      o.root.removeFromParent();
      G.vehicles = G.vehicles.filter(v => v !== o);
    },
    tumble: () => {},
    call: () => {},
    line,
    choices,
    openChat: () => {
      closeSheets();
      const ch = document.getElementById('chat');
      if (ch) ch.hidden = false;
    },
    note: (s, who, priv) => {
      const log = document.getElementById('log');
      if (!log) return;
      const p = document.createElement('p');
      if (who) { const b = document.createElement('b'); b.textContent = who + (priv ? ' (riêng)' : '') + ': '; p.append(b); }
      else p.className = 'sys';
      p.append(s);
      log.append(p);
      while (log.children.length > 60) log.firstChild.remove();
      log.scrollTop = 1e6;
    },
    leaveRoom: () => venues?.exit(),
    startTrip: () => {},
    endTrip: () => {},
  };

  // --- Nói chuyện làm quen với người lạ (#talk) & mua đồ ăn/uống ---
  const likeKey = w => w?.peer ? 'p:' + w.uid : w?.local ? 'l:' + w.local : w?.name ? 'n:' + w.name : null;
  function likes(w) { const k = likeKey(w); return k ? (mine.likes?.[k] || 0) : (w?.like || 0); }
  function addLike(w, n) {
    const v = clamp(likes(w) + n, -5, 20), k = likeKey(w);
    if (k) { mine.likes = mine.likes || {}; mine.likes[k] = v; store.set('likes', mine.likes); }
    else if (w) w.like = v;
    return v;
  }
  function line(s, w) {
    if (w?.npc && !w.say) s = voice(w, s);
    const said = document.getElementById('said'); if (said) said.textContent = s;
    const tf = document.getElementById('talkface'); if (tf && envFace && w?.look) envFace(tf, w.look, w.p?.mood || 'thuong');
    const v = likes(w);
    const bondEl = document.getElementById('bond'); if (bondEl) bondEl.textContent = v >= 6 ? 'Thân thiết' : v >= 2 ? 'Quen biết' : 'Người lạ';
    const bar2 = document.getElementById('bar2'); if (bar2) bar2.style.width = `${clamp(v / 12, 0, 1) * 100}%`;
  }
  function choices(w, more) {
    const chEl = document.getElementById('choices'); if (!chEl || !w) return;
    const v = likes(w), B = [], buy = w.seller || w.shop || w.vai === 'banhang' || w.vai === 'veso';
    if (more) {
      for (const k of ['cuoi', 'khen', 'treu', 'nhay']) { const a = ACTS[k]; if (a) B.push([k, a.n]); }
      B.push(['lui', 'Quay lại']);
    } else {
      if (buy) B.push(['mua', w.vai === 'veso' ? 'Mua vé số' : 'Mua đồ ăn, nước uống']);
      if (w.shop && (w.shop === 'do' || w.shop === 'toc' || w.shop === 'sieu')) B.push(['tiem', w.shop === 'toc' ? 'Làm tóc' : w.shop === 'do' ? 'Xem quần áo' : 'Vào siêu thị']);
      B.push(['doi', 'Hỏi thăm'], ['chuyen', 'Làm quen, hỏi chuyện'], ['quanh', 'Quanh đây có gì?'], ['duong', 'Hỏi đường']);
      if (!G.room && G.hitch) B.push(['giang', 'Xin quá giang']);
      B.push(['vui', 'Đùa giỡn, động tác']);
      if (v >= 2 && w.look?.age !== 'be') B.push(['so', 'Xin số điện thoại']);
      B.push(['bye', 'Tạm biệt']);
    }
    chEl.innerHTML = B.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
  }
  function talkTo(w) {
    if (!w) return;
    G.talk = w; G.mode = 'talk'; input.on = false; input.release?.(); G.auto = false; me.v = 0;
    me.a = Math.atan2(w.x - me.x, w.z - me.z);
    closeSheets();
    const talkEl = document.getElementById('talk'); if (talkEl) talkEl.hidden = false;
    document.getElementById('hud')?.classList.add('talking');
    const h2 = document.querySelector('#talk h2'); if (h2) h2.textContent = w.name || 'Người dân';
    const roleEl = document.getElementById('role'); if (roleEl) { const r = A.role(w); roleEl.textContent = r; roleEl.hidden = !r; }
    w.p?.emote?.('noi', w.p.mood || 'thuong');
    line(w.say ? w.say[0] : ACTS.chao.say(w, null, mine.look), w);
    choices(w);
  }
  function endTalk() {
    if (!G.talk) return;
    G.talk = null; G.mode = 'play'; input.on = true; input.release?.();
    const talkEl = document.getElementById('talk'); if (talkEl) talkEl.hidden = true;
    document.getElementById('hud')?.classList.remove('talking');
  }
  const choicesEl = document.getElementById('choices');
  if (choicesEl) {
    choicesEl.onclick = e => {
      const b = e.target.closest('button'), w = G.talk;
      if (!b || !w) return;
      const k = b.dataset.k;
      if (k === 'bye') { w.p?.emote?.('vay', 'vui'); endTalk(); return; }
      if (k === 'vui' || k === 'lui') { choices(w, k === 'vui'); return; }
      if (k === 'tiem') { endTalk(); G.shop?.open(w.shop); return; }
      if (k === 'mua') { endTalk(); G.kit?.shop(w.vai === 'veso' ? 'veso' : 'an', w); return; }
      if (k === 'so') { const s = G.kit?.addFriend(w); me.doll.emote('noi'); w.p?.emote?.('noi'); line(s || 'Đây là số của mình nha!', w); return; }
      if (k === 'giang') {
        const res = G.hitch?.beg(w);
        if (res?.[1]) { endTalk(); G.hitch.go(w); }
        else line(res?.[0] || 'Mình đang bận việc chút xíu!', w);
        return;
      }
      if (k === 'duong') { endTalk(); toggleMap(true); return; }
      if (k === 'doi' || k === 'chuyen' || k === 'quanh') {
        me.doll.emote('noi');
        addLike(w, 1);
        const s = k === 'doi' ? story(w) : k === 'quanh' ? around(w, G.room ? [] : (G.crowd?.list || []), { low: G.civic?.low, money: G.kit?.money || 0 }) : ACTS.chao.say(w, null, mine.look);
        w.p?.emote?.('noi', 'vui');
        line(s, w); choices(w); return;
      }
      const actSpec = ACTS[k];
      if (actSpec) {
        me.doll.emote('noi');
        const msg = typeof actSpec.say === 'function' ? actSpec.say(w, null, mine.look) : 'Vui ghê!';
        addLike(w, 1);
        w.p?.emote?.('vui');
        line(msg, w); choices(w);
      }
    };
  }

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
  G.goi = new Rides(A);
  G.cong = new Transit(A);
  G.hitch = new Hitch(A);
  G.ban = new Friends(A);
  G.night = new Night(A);
  G.goi?.syncButtons?.();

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
      ['giangb', 'M4 20l5-5M9 15l3-9a1.6 1.6 0 0 1 3 1l-1.5 5h5.5a1.8 1.8 0 0 1 1.7 2.4l-2 5a2.5 2.5 0 0 1-2.3 1.6H11', 'Quá giang', () => G.hitch.start()],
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
    G.events = new SpecialEventManager(A);
    G.devPanel = new DevPanel({ store, cityId, cityName, getCtx: () => ({ G, toast }) });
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

  // Real traffic + pedestrians (Crowd), traffic bumps (Bumps), and background music (Band)
  G.crowd = new Crowd(scene, W, G.nav, coarse ? 10 : 18, coarse ? 6 : 12, coarse, updateVehicleSlope, SPEC);
  G.crowd.sky = sky;
  G.bumps = new Bumps(A);
  G.band = new Band(sound);
  G.hooks = {
    parked: G.vehicles,
    board: mount,
    lost: w => { if (G.follow === w) G.follow = null; },
    scare: w => bubble(w, voice(w, 'Trời ơi, cẩn thận chút nha!')),
    say: (w, s) => { if (G.mode === 'play') bubble(w, voice(w, s)); },
    rev: () => {},
    horn: v => { if (G.mode === 'play') sound.horn?.(v.kind); },
  };
  let prevJump = false, lawCooldown = 0;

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

  // Map overlay toggle — full Vũng Tàu style (themed icon chips, elevation legend, pan, pinch-zoom, #plist, #dest options)
  const mapEl = document.getElementById('map');
  const mapC = document.getElementById('mapc');
  const mapX = document.getElementById('mapx');
  const kindsEl = document.getElementById('kinds');
  const plistEl = document.getElementById('plist');
  const plistBody = plistEl?.querySelector('div');
  const plistX = document.getElementById('plistx');
  const destEl = document.getElementById('dest');
  const zmeBtn = document.getElementById('zme');
  const zallBtn = document.getElementById('zall');
  const zinBtn = document.getElementById('zin');
  const zoutBtn = document.getElementById('zout');
  const go2Btn = document.getElementById('go2');
  const go3Btn = document.getElementById('go3');
  const go4Btn = document.getElementById('go4');
  const jumpBtn = document.getElementById('jump');

  // Ensure elevation legend exists on big map
  let elevLegend = document.getElementById('map-elev');
  if (mapEl && !elevLegend) {
    elevLegend = document.createElement('div');
    elevLegend.id = 'map-elev';
    mapEl.append(elevLegend);
  }

  const MAP_HUE = Object.fromEntries(KINDS.map(k => [k[0], k[2]]));
  function classifyPlace(p) {
    if (p.c && MAP_HUE[p.c]) return p.c;
    const id = `${p.id || ''} ${p.n || ''}`.toLowerCase();
    if (/nha-tho|chua|thien-vien|domaine|nhà thờ|chùa|thiền viện|đình|miếu/.test(id)) return 'chua';
    if (/su-pham|truong|trường|cao đẳng|đại học/.test(id)) return 'truong';
    if (/dinh-|ga-da-lat|dinh |ga đà lạt|bảo tàng|di tích|cầu ông đạo/.test(id)) return 'ditich';
    if (/ho-|thac-|deo-|doi-|hồ |thác |đèo |đồi |núi |langbiang/.test(id)) return 'bien';
    if (/cho-|pho-di-bo|thuy-ta|chợ |thủy tạ|cafe|cà phê|quán|ăn/.test(id) || p.c === 'an') return 'an';
    if (/shop|thời trang|tóc|siêu thị|mua/.test(id) || p.k === 'shop') return 'mua';
    return 'choi';
  }
  function getAllMapItems() {
    const out = [];
    for (const p of PLACES) {
      out.push({ ...p, c: classifyPlace(p), _src: 'place' });
    }
    for (const v of venues?.listLabels?.() || []) {
      const cat = v.k === 'market' ? 'an' : v.k === 'shop' ? 'mua' : v.k === 'cafe' || v.k === 'eat' ? 'an' : 'choi';
      out.push({ id: `venue-${v.id || v.n}`, n: v.n, sub: v.k === 'market' ? 'Chợ truyền thống' : v.k === 'shop' ? 'Cửa hàng' : 'Quán địa phương', x: v.x, z: v.z, r: 16, c: cat, spot: true, _src: 'venue' });
    }
    return out;
  }

  const M = { x: me.x, z: me.z, k: 0.22, kind: null, pick: null };
  function fmtDist(d) {
    return d < 950 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
  }
  function updateElevLegend() {
    if (!elevLegend) return;
    W._ensureMapBase();
    const er = W.elevRange;
    if (er) elevLegend.innerHTML = `<span>${er.minAbs} m</span><i></i><span>${er.maxAbs} m</span>`;
  }
  function renderKinds() {
    if (!kindsEl) return;
    kindsEl.innerHTML = [['', 'Tất cả', '#103a4a'], ...KINDS]
      .map(([k, n, c]) => `<button type="button" data-k="${k}" aria-pressed="${(M.kind || '') === k}" style="--k:${c}">${k ? kindSign(k) : ''}${n}</button>`)
      .join('');
    if (plistBody) {
      const items = getAllMapItems()
        .filter(p => !M.kind || p.c === M.kind)
        .map(p => [Math.hypot(p.x - me.x, p.z - me.z), p])
        .sort((a, b) => a[0] - b[0]);
      plistBody.innerHTML = items.map(([d, p]) => {
        const done = passport?.has?.(p.id);
        return `<button type="button" data-id="${esc(p.id)}" class="${done ? 'done' : ''}" style="--k:${MAP_HUE[p.c] || '#103a4a'}">${sign(signOf(p))}<span>${esc(p.n)}<small>${fmtDist(d)}${done ? ', đã ghé' : ''}</small></span></button>`;
      }).join('') || '<small style="padding:10px">Chưa có địa điểm trong nhóm này.</small>';
    }
  }
  function chooseMapPlace(p) {
    M.pick = p;
    if (destEl) {
      destEl.hidden = !p;
      if (p) {
        const dist = Math.hypot(p.x - me.x, p.z - me.z);
        const absElev = Math.round((W.meta?.baseElev || 0) + W.raw(p.x, p.z));
        destEl.querySelector('b').textContent = p.n || 'Điểm trên bản đồ';
        destEl.querySelector('small').textContent = `Cách bạn ${fmtDist(dist)} · Cao độ ~${absElev} m`;
        const desc = destEl.querySelector('p');
        if (desc) { desc.textContent = p.sub || ''; desc.hidden = !p.sub; }
      }
    }
    if (jumpBtn) jumpBtn.classList.toggle('free', hasPremium(store));
    drawCityMap();
  }
  function drawCityMap() {
    if (!mapC || !mapEl || mapEl.hidden) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = mapEl.clientWidth || 720, h = mapEl.clientHeight || 520;
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (mapC.width !== pw || mapC.height !== ph) { mapC.width = pw; mapC.height = ph; }
    const g = mapC.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X = x => (x - M.x) * M.k + w / 2;
    const Y = z => (z - M.z) * M.k + h / 2;
    const routePts = G.route ? { P: [[me.x, me.z], [G.route.x, G.route.z]] } : null;
    W.draw2D(g, w, h, M.x, M.z, M.k, { mini: false, route: routePts });

    // Draw themed markers (matching Vũng Tàu dau.js)
    const items = getAllMapItems();
    const taken = [], names = [];
    const shown = items.filter(p => p.id !== M.pick?.id);
    if (M.pick?.id) shown.push(items.find(p => p.id === M.pick.id) || M.pick);
    for (const p of shown) {
      const on = M.pick?.id === p.id;
      if (M.kind && p.c !== M.kind && !on) continue;
      const px = X(p.x), py = Y(p.z);
      if (px < -24 || py < -24 || px > w + 24 || py > h + 24) continue;
      const been = !!passport?.has?.(p.id);
      const hue = MAP_HUE[p.c] || '#103a4a';
      const R = on ? 13 : M.k < 0.08 ? 7 : p.spot && !M.kind ? 9 : 11;
      mark(g, signOf(p), px, py, R, been ? '#fff6df' : hue, been ? hue : '#fff', been ? hue : '#fff');
      names.push([p, px, py, R, on, !!p.spot]);
    }
    for (const [p, px, py, R, on, small] of names.reverse()) {
      if (!on && M.k < (small ? 0.22 : 0.07)) continue;
      g.font = `${small ? '600 11.5px' : '700 12.5px'} "Be Vietnam Pro",system-ui,sans-serif`;
      const tw = g.measureText(p.n).width;
      const bx = px + R + 5 + tw < w - 8 ? px + R + 5 : px - R - 5 - tw;
      if (!on && taken.some(u => bx < u[0] + u[2] + 6 && bx + tw > u[0] - 6 && Math.abs(u[1] - py) < 17)) continue;
      taken.push([bx, py, tw]);
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.lineWidth = 3.8; g.strokeStyle = 'rgba(255,250,235,.95)'; g.strokeText(p.n, bx, py);
      g.fillStyle = '#103a4a'; g.fillText(p.n, bx, py);
    }
    // Custom pin for tapped empty point
    if (M.pick && !M.pick.id) {
      const px = X(M.pick.x), py = Y(M.pick.z);
      g.fillStyle = '#103a4a'; g.beginPath(); g.moveTo(px, py);
      g.bezierCurveTo(px - 14, py - 18, px - 10, py - 32, px, py - 32);
      g.bezierCurveTo(px + 10, py - 32, px + 14, py - 18, px, py); g.fill();
      g.fillStyle = '#fff6df'; g.beginPath(); g.arc(px, py - 21, 4.5, 0, Math.PI * 2); g.fill();
    }
    // Player direction arrow
    g.save();
    g.translate(X(me.x), Y(me.z));
    g.rotate(Math.PI - (me.a || 0));
    g.scale(1.15, 1.15);
    g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath();
    g.fillStyle = '#1f63d0'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    g.restore();
  }
  function zoomMap(factor) {
    M.k = clamp(M.k * factor, 0.04, 1.8);
    drawCityMap();
  }
  function toggleMap(open) {
    if (!mapEl) return;
    closeSheets();
    if (!open && M.ask) {
      const q = M.ask;
      M.ask = null;
      mapEl.classList.remove('asking');
      const askTop = document.getElementById('asktop');
      if (askTop) askTop.hidden = true;
      if (!M.said) q.no?.();
      M.said = 0;
    }
    mapEl.hidden = !open;
    if (open && promptBtn) promptBtn.hidden = true;
    G.mode = open ? 'map' : 'play';
    input.on = !open;
    if (open) {
      M.x = me.x; M.z = me.z;
      M.k = clamp(M.k, 0.14, 0.6);
      updateElevLegend();
      renderKinds();
      if (destEl && !M.pick) destEl.hidden = true;
      drawCityMap();
    }
  }
  function openPickMap(o) {
    if (!o) { toggleMap(true); return; }
    toggleMap(true);
    if (G.mode !== 'map') { o.no?.(); return; }
    M.ask = o; M.said = 0; M.kind = null;
    mapEl.classList.add('asking');
    const askTop = document.getElementById('asktop');
    if (askTop) {
      askTop.hidden = false;
      const b = askTop.querySelector('b'); if (b) b.textContent = o.title || 'Chọn điểm';
      const spEl = askTop.querySelector('span'); if (spEl) spEl.textContent = o.sub || '';
    }
    const goAsk = document.getElementById('goask');
    if (goAsk) {
      goAsk.textContent = o.btn || 'Chọn điểm này';
      goAsk.onclick = () => {
        const q = M.ask, p = M.pick;
        if (!q || !p) { toast('Hãy chạm chọn một điểm trên bản đồ trước nhé'); return; }
        M.said = 1;
        toggleMap(false);
        q.ok?.(p);
      };
    }
    if (o.now) {
      M.x = o.now.x; M.z = o.now.z; M.k = 0.35;
      M.pick = o.now;
      if (destEl) destEl.hidden = false;
    }
    drawCityMap();
  }
  function teleportTo(p) {
    if (!p) return;
    const dist = Math.hypot(p.x - me.x, p.z - me.z);
    if (!hasPremium(store) && dist >= 120) {
      toast('Đến ngay (>120 m) dành cho Premium — bạn dùng Chỉ đường hoặc Tự đi tới nhé!');
      return;
    }
    const pad = G.ride ? (G.ride.kind === 'car' ? 1.25 : 0.85) : 0.75;
    const safe = W.findSafeSpot(p.x, p.z, pad);
    me.x = safe.x; me.z = safe.z;
    me.y = W.height(safe.x, safe.z) + (W.nearRoad(safe.x, safe.z, 0.4) ? 0.32 : 0.02);
    me.v = 0; me.vy = 0; me.air = false;
    const dx = p.x - safe.x, dz = p.z - safe.z;
    if (Math.hypot(dx, dz) > 0.5) {
      me.a = cam.yaw = Math.atan2(dx, dz);
    }
    if (G.ride) {
      G.ride.x = safe.x; G.ride.z = safe.z; G.ride.y = me.y; G.ride.a = me.a; G.ride.v = 0;
      updateVehicleSlope(G.ride, 0);
    }
    toggleMap(false);
    toast(safe.clipped ? `Khu vực ${p.n} đang ở vùng mở rộng — đã đưa bạn tới điểm gần nhất!` : `Đã tới ${p.n}!`);
  }

  if (mapX) mapX.onclick = () => toggleMap(false);
  if (zinBtn) zinBtn.onclick = () => zoomMap(1.45);
  if (zoutBtn) zoutBtn.onclick = () => zoomMap(1 / 1.45);
  if (zmeBtn) zmeBtn.onclick = () => { M.x = me.x; M.z = me.z; drawCityMap(); };
  if (zallBtn) zallBtn.onclick = () => {
    const b = W.bounds;
    M.x = (b.x0 + b.x1) / 2; M.z = (b.z0 + b.z1) / 2;
    M.k = clamp(Math.min((mapEl.clientWidth || 720) / (b.x1 - b.x0), (mapEl.clientHeight || 520) / (b.z1 - b.z0)) * 0.92, 0.04, 1.5);
    drawCityMap();
  };
  if (kindsEl) kindsEl.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    M.kind = b.dataset.k || null;
    renderKinds();
    if (plistEl) { plistEl.hidden = false; if (plistBody) plistBody.scrollTop = 0; }
    if (destEl) destEl.hidden = true;
    M.pick = null;
    drawCityMap();
  };
  if (plistX) plistX.onclick = () => { if (plistEl) plistEl.hidden = true; };
  if (plistBody) plistBody.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const p = getAllMapItems().find(q => q.id === b.dataset.id);
    if (!p) return;
    M.x = p.x; M.z = p.z; M.k = Math.max(M.k, 0.28);
    if (plistEl) plistEl.hidden = true;
    chooseMapPlace(p);
  };
  if (go2Btn) go2Btn.onclick = () => { if (M.pick) { setRoute(M.pick, false); toggleMap(false); } };
  if (go3Btn) go3Btn.onclick = () => { if (M.pick) { setRoute(M.pick, true); toggleMap(false); } };
  if (go4Btn) go4Btn.onclick = () => {
    if (!M.pick) return;
    setRoute(M.pick, true);
    toggleMap(false);
    toast(`Đã đặt xe tự lái tới ${M.pick.n}!`);
  };
  if (jumpBtn) jumpBtn.onclick = () => { if (M.pick) teleportTo(M.pick); };

  // Pointer drag/pan, pinch-to-zoom, wheel zoom, and tap-to-pick on map canvas
  if (mapC) {
    const ptrs = new Map();
    let dragStart = null, moved = 0, pinchD = 0;
    mapC.onpointerdown = e => {
      mapC.setPointerCapture?.(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { dragStart = { x: e.clientX, y: e.clientY, mx: M.x, mz: M.z }; moved = 0; }
      else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        pinchD = Math.hypot(b.x - a.x, b.y - a.y);
      }
    };
    mapC.onpointermove = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (pinchD > 0) M.k = clamp(M.k * (d / pinchD), 0.04, 1.8);
        pinchD = d; moved = 99; drawCityMap();
      } else if (ptrs.size === 1 && dragStart) {
        const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
        moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved > 5) {
          M.x = clamp(dragStart.mx - dx / M.k, W.bounds.x0 - 200, W.bounds.x1 + 200);
          M.z = clamp(dragStart.mz - dy / M.k, W.bounds.z0 - 200, W.bounds.z1 + 200);
          drawCityMap();
        }
      }
    };
    const endPtr = e => {
      const wasTap = ptrs.size === 1 && moved <= 7 && e.type === 'pointerup';
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinchD = 0;
      if (wasTap) {
        const r = mapC.getBoundingClientRect();
        const sx = e.clientX - r.left, sy = e.clientY - r.top;
        const wx = M.x + (sx - mapC.clientWidth / 2) / M.k;
        const wz = M.z + (sy - mapC.clientHeight / 2) / M.k;
        if (M.ask) {
          if (W.inWater(wx, wz)) { toast('Chỗ này là mặt nước, hãy chọn điểm trên đất liền nhé'); return; }
          const snapped = M.ask.snap ? M.ask.snap({ x: wx, z: wz }) : { x: wx, z: wz, n: W.roadNameAt(wx, wz, 28) || 'Điểm đã chọn' };
          if (snapped) {
            M.pick = snapped;
            if (destEl) { destEl.hidden = false; const b = destEl.querySelector('b'); if (b) b.textContent = snapped.n || 'Nhà của bạn'; }
            drawCityMap();
          }
          return;
        }
        let best = null, bd = 26 / M.k;
        for (const p of getAllMapItems()) {
          if (M.kind && p.c !== M.kind) continue;
          const d = Math.hypot(p.x - wx, p.z - wz);
          if (d < bd) { bd = d; best = p; }
        }
        chooseMapPlace(best || { x: wx, z: wz, n: W.roadNameAt(wx, wz, 28) || 'Điểm trên bản đồ', r: 16 });
      }
    };
    mapC.onpointerup = endPtr;
    mapC.onpointercancel = endPtr;
    mapC.addEventListener('wheel', e => {
      e.preventDefault();
      zoomMap(e.deltaY < 0 ? 1.22 : 1 / 1.22);
    }, { passive: false });
  }

  // Minimap draw (Vũng Tàu style elevation-tinted minimap)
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
    const px = G.room && G.back ? G.back.x : me.x;
    const pz = G.room && G.back ? G.back.z : me.z;
    const routePts = G.route ? { P: [[px, pz], [G.route.x, G.route.z]] } : null;
    W.draw2D(g, cw, ch, px, pz, 0.24, { mini: true, route: routePts });
    g.save();
    g.translate(cw / 2, ch / 2);
    g.rotate(Math.PI - (me.a || 0));
    g.scale(0.85, 0.85);
    g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath();
    g.fillStyle = '#1f63d0'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    g.restore();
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
      recordFirstCity(store, cityId);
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
      else if (G.mode === 'talk') endTalk();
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
      v.tilt = v.kind === 'bike' ? clamp(-steer * Math.abs(v.v) * 0.032, -0.35, 0.35) : 0;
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
      const jumpHit = input.hit?.('Space') || (input.brake && !prevJump);
      prevJump = !!input.brake;
      if (jumpHit && !me.air) { me.vy = 4.6; me.air = true; }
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
    if (!G.muot?.adminView?.(camera, dt) && !G.drone?.view?.(camera, dt) && !G.kit?.view?.(camera) && !G.eye?.view?.(dt)) {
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

    // Traffic, pedestrians, traffic lights & traffic law enforcement
    W.lights?.tick?.(dt, me.x, me.z);
    if (!G.room) {
      G.crowd?.update?.(dt, me, cam, G.ride, G.hooks);
      G.bumps?.tick?.(dt);
    }
    if ((lawCooldown = Math.max(0, lawCooldown - dt)) <= 0 && G.ride && G.mode === 'play') {
      const kmh = Math.abs(G.ride.v || 0) * 3.6;
      if (kmh > 54) {
        lawCooldown = 14;
        G.civic?.change?.(-2, 'Quá tốc độ đô thị (>50 km/h)');
        toast('Quá tốc độ đô thị (>50 km/h)! (-2 điểm công dân)');
      } else if (kmh > 22 && !W.nearRoad(G.ride.x, G.ride.z, 0.35)) {
        lawCooldown = 14;
        G.civic?.change?.(-2, 'Chạy xe lên vỉa hè/công viên');
        toast('Không chạy xe lên vỉa hè! (-2 điểm công dân)');
      }
    }
    G.events?.tick(dt);

    // Core modules tick
    G.kit?.tick?.(dt);
    G.health?.tick?.(dt);
    G.civic?.tick?.(dt);
    G.feed?.tick?.(dt);
    G.audio?.tick?.(dt);
    G.goi?.tick?.(dt);
    G.cong?.tick?.(dt);
    G.hitch?.tick?.(dt);
    G.ban?.tick?.(dt);
    G.night?.tick?.(dt);
    venues?.tick(dt, G.t);
    evLife?.tick(dt);
    streetLife?.tick(dt);
    specials?.tick?.(dt, G.t);
    passport?.tick?.(dt, me);
    stars?.tick?.(dt, me);
    quests?.tick?.(dt, me);
    locAudio?.tick?.(dt, sky);
    if (G.band) {
      if (!G.band.song && G.mode === 'play') { G.band.play('ghe', 0); G.band.calm(true); }
      G.band.tick(G.t, 12, !!G.room);
    }
    sound.skid?.(G.mode === 'play' && G.ride ? clamp((Math.abs(G.ride.steer || 0) - 0.5) * 1.2, 0, 1) * Math.min(1, Math.abs(G.ride.v || 0) / 8) : 0);
    sound.update?.(
      G.mode === 'play' && G.ride ? (G.ride.spec?.quiet ? 'dien' : G.ride.kind) : null,
      Math.abs(G.ride?.v || 0),
      Math.abs(input.gas || (input.boost ? 1 : Math.max(0, input.my || 0))),
      G.room ? 0 : (G.mode === 'title' ? 0.35 : 0.25),
      G.t
    );
    W.update(G.t);

    // Evaluate contextual interaction prompt (passport stamp, venues, hitch, transit, street/everyday life, nearby person)
    let nearPerson = null;
    if (!G.ride) {
      let bd = 2.4;
      const list = G.room ? (G.folk || []) : (G.crowd?.list || []);
      for (const wk of list) {
        if (!wk) continue;
        const d = Math.hypot((wk.x || 0) - me.x, (wk.z || 0) - me.z);
        if (d < bd) { bd = d; nearPerson = wk; }
      }
    }
    const personOffer = nearPerson ? { n: (nearPerson.seller || nearPerson.vai === 'banhang') ? `Mua đồ ăn, uống (${nearPerson.name || 'Quán'})` : `Nói chuyện với ${nearPerson.name || 'Người dân'}`, go: () => talkTo(nearPerson) } : null;
    activeOffer = venues?.offer() || G.hitch?.offer?.() || G.cong?.offer?.() || passport?.offer?.() || evLife?.offer() || streetLife?.offer() || specials?.offer?.() || personOffer || null;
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

  function renderFrame() {
    if (G.mode === 'map') return;
    const S = G.room ? G.room.scene : scene;
    shield(G, me, camera, S);
    renderer.render(S, camera);
    unshield();
  }

  function loop(now) {
    if (!window.__manual) requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.08, (now - last) / 1000 || 0.016);
    last = now;
    G.muot?.frame?.(now);
    if (G.mode !== 'menu') step(dt);
    renderFrame();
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
    G, me, mine, cam, input, step, render: renderFrame,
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
