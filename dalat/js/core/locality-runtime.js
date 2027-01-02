// Reusable full gameplay chassis for ANY locality plugin built on the Vietnamese Core.
// Connects: LocalityWorld, Kit (bag.js 12-app phone + wallet + 45s lottery + camera + album),
// Shop (shop.js wardrobe/clothing/hair/minimart), Dealership (muaxe.js), Health (suckhoe.js),
// Civic (congdan.js), Feed (feed.js), Home (nha.js), Drone (drone.js), AudioPlus (voice.js),
// Smooth (muot.js), Weather/gio.js/tempAt/#air chip/coldwear.js, VietnameseEverydayLife,
// VietnameseStreetLife, VenueManager (walk-in Chợ/Cafe/Quán Ăn/Cửa hàng), slope-aware YXZ driving,
// NPC pedestrians, traffic, Pause Menu, Map (M), #drawer, and Name-Once onboarding.
import { carried } from './camera.js';
import { MatDung, feet, STEP } from './matdung.js';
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
import { reach } from '../chat.js';
import { attachColdWear } from '../coldwear.js';
import { LocalityWorld } from './locality-world.js';
import { WideWorld } from './locality-wide.js';
import { VietnameseEverydayLife, VietnameseStreetLife } from './vn-life.js';
import { VenueManager } from './vn-venues.js';
import { ExpressionSystem } from './vn-expressions.js';
import { CoreWeather } from './vn-weather.js';
import { SpecialEventManager } from './vn-events.js';
import { DevPanel } from './dev-panel.js';
import { VaultSystem } from './vn-vault.js';
import { Nav } from '../nav.js';
import { Ne, laneOf, pullIn } from '../ne.js';
import { Pass } from '../vuot.js';
import { spot, pickItem, path } from '../mouse.js';
import { KMH, EASY } from '../speed.js';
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
const coldTopSet = new Set(['aolen', 'mangto', 'colo', 'phao', 'parka', 'dahat', 'khoac']);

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
  const grab = async (u, as) => { const q = await fetch(u); if (!q.ok) throw new Error(`${u} HTTP ${q.status}`); return q[as](); };
  const [mapData, wide, houses] = await Promise.all([res.json(), P.wideUrl ? grab(P.wideUrl, 'json') : null, P.houseUrl ? grab(P.houseUrl, 'arrayBuffer') : null]);

  show(`Dựng địa hình, đường phố và nhà cửa ${cityName}`, 0.30);
  await wait(0);

  const W = G.world = new (wide ? WideWorld : LocalityWorld)(mapData, {
    wide, houses,
    profile: P,
    clearZones: plugin.clearZones || [],
    mainWaterName: plugin.mainWaterName || '',
    waterColor: plugin.waterColor || '#2f7c96',
    floraZones: plugin.floraZones || [],
    flowerBeds: plugin.flowerBeds || [],
    parkedCount: plugin.parkedCount ?? 26,
  });
  scene.add(W.root);
  const doll = new Set(); W.dung = new MatDung(() => { doll.clear(); doll.add(me.doll?.root); for (const v of G.vehicles || []) doll.add(v.root); for (const w of G.crowd?.list || []) doll.add(w.p?.root); return scene.children; }, o => doll.has(o) || o === W.skyDome.mesh); W.dung.exact = true;
  const landAt = (x, z, near = .4) => W.height(x, z) + (W.nearRoad(x, z, near) ? W.roadLift ?? .32 : .02), standAt = (x, z, y, up) => { const g = landAt(x, z); return W.dung.stand(x, z, y, g, up); };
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
  W.scene ??= scene; W.settle?.(me.x, me.z, 2500);
  me.a = sp.a ?? 0;
  const byCity = store.get('homeByCity', null), ownDoor = store.get('made', 0) ? byCity?.[cityId] : null;
  if (ownDoor?.c && Number.isFinite(ownDoor.x) && Number.isFinite(ownDoor.z) && W.within(ownDoor.x, ownDoor.z) && !W.inWater(ownDoor.x, ownDoor.z)) { // whoever has a home here starts at its door
    me.x = ownDoor.x; me.z = ownDoor.z; me.a = ownDoor.a || 0;
    W.resolve(me, 0.5);
    me.y = W.height(me.x, me.z);
  }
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
  G.ne = new Ne({ G, me, bubble: (w, t) => bubble(w, t), horn: k => sound.horn?.(k) });
  G.passer = new Pass(() => W);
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

  // kept: standing inside the player's house, not in the street
  function stow(v) { if (v?.root) { v.root.visible = false; v.kept = true; v.v = 0; } }
  function unstow(v) { if (v?.root) { v.root.visible = true; v.kept = false; } }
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
    const land = W.height(v.x, v.z) + (W.nearRoad(v.x, v.z, 0.5) ? (W.roadLift ?? 0.32) : 0.06); const near = Math.hypot(v.x - (v.lx ?? 1e9), v.z - (v.lz ?? 1e9)) < 4; v.lx = v.x; v.lz = v.z; // brought here from elsewhere: the old height says nothing
    v.y = near ? W.dung.stand(v.x, v.z, v.y, land, .35) : W.dung.lid(v.x, v.z, land, land, .35) ?? W.dung.stand(v.x, v.z, land, land, .35);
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
    if (specials?.busy) specials.leave?.();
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
    G.ride = null; cam.veh = null;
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
  if (!document.getElementById('core-deal-css')) {
    const st = document.createElement('style');
    st.id = 'core-deal-css';
    st.textContent = `#deal{position:fixed;z-index:5;left:50%;bottom:calc(150px + var(--b));transform:translateX(-50%);width:min(440px,calc(100vw - 24px));padding:14px 16px;border-radius:16px;background:var(--cream);box-shadow:0 6px 26px rgba(16,58,74,.45)}#deal[hidden]{display:none}#deal b{font-size:18px}#deal p{margin:4px 0 10px}#deal div{display:flex;flex-wrap:wrap;gap:8px}#deal div button{flex:1 1 100%;display:flex;align-items:center;gap:10px;min-height:46px;padding:4px 14px;border-radius:11px;background:#f6e2b9;color:var(--ink);font-weight:700;text-align:left}#deal i{flex:none;width:20px;height:20px;box-sizing:border-box;border-radius:50%;border:2px solid var(--ink)}#deal [aria-checked=true]{background:#fff;box-shadow:inset 0 0 0 2px var(--ink)}#deal [aria-checked=true] i{border-width:6px}#deal .ok{display:block;width:100%;min-height:48px;margin-top:12px;border-radius:11px;background:#2f9e62;color:#fff;font-weight:700}#deal .ok:disabled{background:rgba(16,58,74,.16);color:rgba(16,58,74,.6)}@media(max-height:460px){#deal{bottom:calc(12px + var(--b));max-height:calc(100vh - 24px);overflow:auto;padding:10px 14px}#deal p{margin:2px 0 8px}#deal div{flex-wrap:nowrap}#deal:has(button:nth-child(4)) div{flex-wrap:wrap}#deal div button{flex:1 1 0}#deal .ok{margin-top:8px}}`;
    document.head.append(st);
  }
  const lifeCard = document.getElementById('deal') || (() => {
    const c = document.createElement('div');
    c.id = 'deal';
    c.hidden = true;
    c.setAttribute('role', 'dialog');
    (document.getElementById('hud') || document.body).append(c);
    return c;
  })();

  const lifeAdapter = {
    busy: false,
    card: lifeCard,
    unask: null,
    ask(who, text, B) {
      const c = lifeCard, L = [];
      let on = -1;
      c.innerHTML = '<b></b><p></p><div role="radiogroup"></div><button type="button" class="ok" disabled>Xác nhận</button>';
      c.children[0].textContent = who;
      c.children[1].textContent = text;
      c.children[2].setAttribute('aria-label', text);
      const ok = c.children[3];
      const pick = i => { on = i; L.forEach((b, k) => b.setAttribute('aria-checked', k === i)); ok.disabled = false; };
      const done = () => { if (on < 0 || c.hidden) return; const f = B[on][1]; this.unask?.(); c.hidden = true; f?.(); };
      B.forEach(([n], i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', false);
        b.innerHTML = '<i></i><span></span>'; b.children[1].textContent = n;
        b.onclick = () => pick(i); L.push(b); c.children[2].append(b);
      });
      ok.onclick = done;
      this.unask?.();
      const key = e => {
        if (c.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
        const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] || 0);
        if (n && n <= B.length) pick(n - 1);
        else if (/Enter$/.test(e.code) && on >= 0 && !c.contains(e.target)) done();
        else return;
        e.preventDefault(); e.stopImmediatePropagation();
      };
      addEventListener('keydown', key, true);
      this.unask = () => { removeEventListener('keydown', key, true); this.unask = null; };
      c.classList.remove('two');
      c.hidden = false;
    },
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

  const watchBook = store.get('ngam_at', {});
  const watchApi = {
    book: { at: watchBook },
    open: () => sky?.open?.(),
    visit: async (spotObj, _dawn, cb) => {
      if (spotObj) {
        const sSpot = W.findSafeSpot ? W.findSafeSpot(spotObj.x, spotObj.z, 26) : { x: spotObj.x, z: spotObj.z };
        me.x = sSpot.x; me.z = sSpot.z; me.y = W.height(me.x, me.z); me.v = 0;
        if (spotObj.id) { watchBook[spotObj.id] = 1; store.set('ngam_at', watchBook); }
      }
      cb?.();
      toast(`Chào bình minh tại ${spotObj?.n || cityName}!`);
    },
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
    goi: () => G.goi,
    sukien: () => ({ open: () => stars?.open?.() }),
    ngam: () => watchApi,
    watch: () => watchApi,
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
    stopGo: () => stopGo(),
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
      if (specials?.busy) specials.leave?.();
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
  G.vault = new VaultSystem(A);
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
      ['sleepb', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', 'Về ngủ', () => G.night?.home?.()],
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
  // Your own motorbike or car standing within a step: get on it where it stands.
  function ownRideOffer() {
    if (G.ride || G.room || G.mode !== 'play') return null;
    for (const k of ['bike', 'car']) {
      const v = G.mine[k];
      if (!v || v.kept || !v.root.visible || Math.hypot(v.x - me.x, v.z - me.z) > (k === 'car' ? 3.4 : 2.4)) continue;
      return { n: k === 'bike' ? 'Lên xe máy' : 'Lên ô tô', go: () => { me.x = v.x; me.z = v.z; me.a = v.a; mount(v); } };
    }
    return null;
  }
  promptBtn.onclick = () => { if (activeOffer?.go) activeOffer.go(); };

  // Live #route HUD, 3D ahead guide (ribbon + beacon), click-to-move, & smart obstacle-avoiding pilot
  const routeEl = document.getElementById('route');
  const routeTitle = routeEl?.querySelector('b');
  const routeSay = routeEl?.querySelector('.say');
  const routeSmall = routeEl?.querySelector('small');
  const routeArrow = routeEl?.querySelector('svg');
  const autoBtn = document.getElementById('auto');
  const stopBtn = document.getElementById('stop');
  const kmhEl = document.getElementById('kmh');
  const speedEl = document.getElementById('speed');
  const tipEl = document.getElementById('tip');
  let routeT = 0, guideT = 0, hoverT = 0, still = 0;

  // Click target ring + 3D navigation ribbon + destination beacon
  const clickMark = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.48, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#4d98ff', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })
  );
  clickMark.visible = false;
  clickMark.t = 0;
  scene.add(clickMark);

  const ribbon = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(58,136,238,.36)'; g.fillRect(10, 0, 44, 128);
    g.strokeStyle = 'rgba(255,255,255,.78)'; g.lineWidth = 8; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(20, 82); g.lineTo(32, 46); g.lineTo(44, 82); g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    const m = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.65, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
    );
    m.frustumCulled = false; m.visible = false; m.renderOrder = 2;
    return m;
  })();
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 72, 20, 1, true).translate(0, 36, 0),
    new THREE.MeshBasicMaterial({ color: '#4d98ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })
  );
  beacon.visible = false;
  scene.add(ribbon, beacon);

  function formatDist(m) {
    return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
  }
  const place = () => G.room || W;
  const flat = () => G.room ? 0 : undefined;
  const groundAt = (x, z) => G.room ? 0 : W.height(x, z);
  const solid = () => G.crowd?.all ? G.crowd.all() : G.vehicles;

  function wayFree(x, z) {
    const P = place();
    if (!P.within(x, z) || P.resolve({ x, z }, 0.36)) return false;
    if (G.room) return true;
    if (W.inWater(x, z)) return false;
    for (const o of G.vehicles) {
      if (!o.spec) continue;
      const s = Math.sin(o.a || 0), c = Math.cos(o.a || 0), ex = x - o.x, ez = z - o.z;
      const f = clamp(ex * s + ez * c, -(o.spec.half || 1), o.spec.half || 1);
      if (Math.hypot(ex - s * f, ez - c * f) < (o.kind === 'car' ? 1.2 : 0.66)) return false;
    }
    return true;
  }

  function planClick(g) {
    const q = g.item?.o || g;
    g.px = q.x; g.pz = q.z; g.i = 0; g.t = 0;
    if (G.room?.tight) { g.way = [[q.x, q.z]]; return true; }
    g.way = path(place(), me, q, wayFree);
    if (!g.way?.length && Math.hypot(q.x - me.x, q.z - me.z) < 40) g.way = [[q.x, q.z]];
    return !!g.way?.length;
  }

  function showMark(p) {
    (G.room?.scene || scene).add(clickMark);
    const y = G.room ? 0.04 : W.height(p.x, p.z) + 0.14;
    clickMark.position.set(p.x, y, p.z);
    clickMark.scale.setScalar(1.7);
    clickMark.t = 0;
    clickMark.visible = true;
  }

  function stopGo() {
    G.go = null;
    clickMark.visible = false;
  }

  function unstick() {
    stopGo();
    if (G.trip) { G.trip = null; return; }
    if (G.room) { me.x = G.room.start?.x || 0; me.z = G.room.start?.z || 0; me.y = 0; return; }
    G.perch = null;
    const o = G.ride || me, r = W.nearestRoad(o.x, o.z);
    if (r) { o.x = r.x; o.z = r.z; o.a = r.a; }
    o.v = 0;
    if (G.ride) updateVehicleSlope(o, 0.016);
    else me.y = W.height(o.x, o.z);
    cam.yaw = o.a;
  }

  function things() {
    const L = [];
    const add = (o, h, r, use, act, n, y = o.y ?? groundAt(o.x, o.z), door = false) => L.push({ o, x: o.x, y, z: o.z, h, r, use, act, n, door });
    for (const w of G.room ? (G.folk || []) : (G.crowd?.list || [])) {
      add(w, 1.75, 0.45, 2.2, () => talkTo(w), `Nói chuyện với ${w.name || 'Người dân'}`);
    }
    for (const v of G.vehicles) {
      if (v.own && !v.kept) add(v, v.kind === 'bike' ? 1.2 : 1.5, v.kind === 'bike' ? 0.8 : 1.7, v.kind === 'bike' ? 1.7 : 2.5, () => mount(v), v.kind === 'bike' ? 'Lên xe máy' : 'Lên ô tô');
    }
    for (const d of venues?.list || []) {
      if (Math.hypot(d.x - me.x, d.z - me.z) < 90) add(d, 2.6, 1.4, 2.4, () => venues.enter(d.id), `Vào ${d.name}`, W.height(d.x, d.z), true);
    }
    return L;
  }

  function clicked(c) {
    if (G.ride) {
      if (c.touch || G.ride.hired) return;
      const p = spot(c.x, c.y, camera, W, undefined, 600);
      if (p && setRoute({ x: p.x, z: p.z, n: 'điểm bạn bấm' }, true)) {
        G.auto = true; guideT = 0; showMark(p);
      }
      return;
    }
    if (c.touch && Math.hypot(input.sx, input.sy) > 0.1) return;
    const list = things();
    const item = pickItem(c.x, c.y, camera, place(), list);
    const p = item || spot(c.x, c.y, camera, place(), flat(), 140);
    if (!p) return;
    const g = { x: p.x, z: p.z, item, run: c.run || (G.go?.run && Math.hypot(G.go.x - p.x, G.go.z - p.z) < 2), still: 0, tries: 0 };
    if (item && Math.hypot(item.x - me.x, item.z - me.z) < item.use) {
      stopGo(); item.act(); return;
    }
    if (!planClick(g)) { stopGo(); toast('Chỗ này không đi tới được'); return; }
    G.auto = false; G.go = g;
    const e = item ? p : { x: g.way.at(-1)[0], z: g.way.at(-1)[1] };
    showMark(e);
  }

  function stroll(dt) {
    const g = G.go;
    if (!g) return null;
    if (Math.hypot(input.mx || 0, input.my || 0) > 0.2) { stopGo(); return null; }
    const o = g.item?.o, d = Math.hypot((o || g).x - me.x, (o || g).z - me.z);
    if (o && d < g.item.use) {
      const f = g.item.act; stopGo(); f?.(); return null;
    }
    g.t += dt;
    if (o && g.t > 0.5 && Math.hypot(o.x - g.px, o.z - g.pz) > 0.6) {
      if (!planClick(g)) { stopGo(); return null; }
      clickMark.position.x = o.x; clickMark.position.z = o.z;
    }
    g.still = me.v < 0.5 || Math.hypot(me.x - (g.ox ?? 1e9), me.z - (g.oz ?? 0)) < dt * 0.4 ? g.still + dt : 0;
    g.ox = me.x; g.oz = me.z;
    if (g.still > 0.9) { g.still = 0; if (++g.tries > 2 || !planClick(g)) { stopGo(); return null; } }
    let w = g.way[g.i];
    while (w && Math.hypot(w[0] - me.x, w[1] - me.z) < (g.i < g.way.length - 1 ? 0.45 : 0.25)) w = g.way[++g.i];
    if (!w) { stopGo(); return null; }
    const l = g.way.slice(g.i + 1).reduce((s, q, i) => s + Math.hypot(q[0] - g.way[g.i + i][0], q[1] - g.way[g.i + i][1]), Math.hypot(w[0] - me.x, w[1] - me.z));
    const fast = g.run || (!G.room && l > 14) || input.run;
    return { a: Math.atan2(w[0] - me.x, w[1] - me.z), go: Math.min(1, 0.35 + l * 0.6), pace: fast ? 6 : 3.4 };
  }

  function hover(dt) {
    if (clickMark.visible) {
      clickMark.t += dt;
      clickMark.scale.setScalar(1 + 0.7 * Math.exp(-clickMark.t * 7));
      if (G.ride && clickMark.t > 1.2) clickMark.visible = false;
    }
    if ((hoverT -= dt) > 0) return;
    hoverT = 0.1;
    const h = input.hover;
    const q = h && G.mode === 'play' && !G.ride && !G.busy ? pickItem(h[0], h[1], camera, place(), things()) : null;
    const cur = q ? 'pointer' : '';
    if (renderer.domElement.style.cursor !== cur) renderer.domElement.style.cursor = cur;
    if (tipEl) {
      tipEl.hidden = !q;
      if (q) {
        if (tipEl.textContent !== q.n) tipEl.textContent = q.n;
        tipEl.style.transform = `translate(${Math.min(innerWidth - 190, h[0] + 16)}px,${h[1] + 18}px)`;
      }
    }
  }

  function drawRibbon(R) {
    if (!R?.P || R.P.length < 2) { ribbon.geometry.setIndex([]); return; }
    const P = [], U = [], I = [];
    const L = G.ne && R.at ? G.ne.ribbon(R, 7.2) : R.P.slice(0, 8);
    let s = 0;
    while (L.length > 2 && s < 1.5) { s += Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]); L.shift(); }
    let acc = 0;
    const short = [];
    for (let i = 0; i < L.length; i++) {
      if (i) acc += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
      short.push(L[i]);
      if (acc >= 5.2) break;
    }
    if (short.length < 2) { ribbon.geometry.setIndex([]); return; }
    s = R.s || 0;
    short.forEach((p, i) => {
      const a = short[Math.max(0, i - 1)], b = short[Math.min(short.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      if (i) s += Math.hypot(p[0] - short[i - 1][0], p[1] - short[i - 1][1]);
      for (const e of [-1, 1]) {
        const x = p[0] - (dz / l) * e * 0.36, z = p[1] + (dx / l) * e * 0.36;
        P.push(x, W.height(x, z) + 0.08, z);
        U.push(e < 0 ? 0 : 1, s / 2.2);
      }
      if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    ribbon.geometry.dispose();
    ribbon.geometry = g;
    R.drawn = R.s; R.shown = true; R.at0 = G.t;
  }

  function makeFallbackRoute(ox, oz, dest) {
    const dist = Math.hypot(dest.x - ox, dest.z - oz);
    const P = [[ox, oz], [dest.x, dest.z]], at = [0, dist];
    return {
      x: dest.x, z: dest.z, n: dest.n || 'điểm đến', r: dest.r || 14,
      P, at, len: dist, s: 0, turns: [], fallback: true,
      along: s => {
        const t = dist > 0.01 ? clamp(s / dist, 0, 1) : 1;
        return [ox + (dest.x - ox) * t, oz + (dest.z - oz) * t];
      },
    };
  }

  function setRoute(p, auto = false) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return false;
    const o = G.ride || (G.room || G.perch ? G.back || me : me);
    let R = G.nav?.route?.(o.x, o.z, p.x, p.z, !!G.ride, G.ride?.a);
    if (!R) R = makeFallbackRoute(o.x, o.z, p);
    R.x = p.x; R.z = p.z; R.n = p.n || 'điểm đến'; R.r = p.r || 14; R.drive = !!G.ride;
    G.route = R;
    G.auto = !!auto;
    G.ne?.reset?.();
    beacon.position.set(p.x, W.height(p.x, p.z), p.z);
    guideT = 0;
    syncRouteHud(true);
    toast(auto ? `Đang tự lái tới ${R.n}` : `Đang chỉ đường tới ${R.n}`);
    return true;
  }
  function stopRoute(silent = false) {
    const had = !!G.route;
    G.route = null;
    G.auto = false;
    ribbon.visible = beacon.visible = false;
    if (routeEl) routeEl.hidden = true;
    if (autoBtn) autoBtn.textContent = 'Tự lái';
    if (had && !silent) toast('Đã dừng chỉ đường');
  }
  function closed(R) {
    const q = G.ne?.blockedAt?.(), a = G.auto;
    if (G.ne) G.ne.wall = 0;
    if (!q || (R.closed = (G.shuts || 0)) > 40 || !G.nav?.close?.(q.x, q.z, R.drive)) return false;
    G.shuts = R.closed + 1;
    const ok = setRoute({ x: R.x, z: R.z, n: R.n }, true);
    G.auto = ok && a;
    return ok;
  }
  function stuck(dt, v, R) {
    still = v < 0.5 ? still + dt : 0;
    if (still < 9 || !R?.along) return;
    still = 0;
    const o = G.ride || me, p = R.along(Math.min(R.len, (R.s || 0) + 7)), q = R.along(Math.min(R.len, (R.s || 0) + 9));
    o.x = p[0]; o.z = p[1]; o.a = Math.atan2(q[0] - p[0], q[1] - p[1]); o.v = 1;
    if (G.ride) updateVehicleSlope(o, 0.016);
  }
  function syncRouteHud(force = false) {
    if (!routeEl) return;
    if (!G.route) { routeEl.hidden = true; return; }
    routeEl.hidden = false;
    const R = G.route, o = G.ride || me;
    if (!R.fallback && G.nav?.follow && G.nav?.say) {
      G.nav.follow(R, o.x, o.z);
      const q = G.nav.say(R);
      if (routeTitle) routeTitle.textContent = q.big || R.n || 'Điểm đến';
      if (routeSay) routeSay.textContent = q.text || (G.auto ? 'Đang tự động di chuyển…' : 'Đi theo mũi tên');
      if (routeSmall) routeSmall.textContent = `${R.n}, còn ${q.left}`;
      if (routeArrow) routeArrow.style.transform = `rotate(${[0, 90, 180][Math.abs(q.dir || 0)] * ((q.dir || 0) < 0 ? -1 : 1)}deg)`;
    } else {
      const dx = R.x - me.x, dz = R.z - me.z, dist = Math.hypot(dx, dz);
      const refYaw = G.ride ? G.ride.a : cam.yaw, rel = wrap(Math.atan2(dx, dz) - refYaw);
      if (routeTitle) routeTitle.textContent = R.n || 'Điểm đến';
      if (routeSay) routeSay.textContent = G.auto ? 'Đang tự động di chuyển…' : 'Đi theo mũi tên';
      if (routeSmall) routeSmall.textContent = `Còn ${formatDist(dist)}`;
      if (routeArrow) routeArrow.style.transform = `rotate(${Math.round(-rel * 180 / Math.PI)}deg)`;
    }
    if (autoBtn) {
      autoBtn.textContent = G.auto ? (G.ride ? 'Tự lái: bật' : 'Tự đi: bật') : (G.ride ? 'Tự lái' : 'Tự đi');
      autoBtn.classList.toggle('on', G.auto);
    }
    if (force && speedEl) speedEl.hidden = !G.ride;
  }
  function guide(dt) {
    if (G.passer?.jam && !(G.auto && G.ride && G.route)) G.passer.off();
    const R = G.route, on = !!R && !G.room && !G.perch;
    ribbon.visible = beacon.visible = on;
    if (!on) return;
    if (ribbon.material.map) ribbon.material.map.offset.y = -((G.t * 0.65) % 1);
    if ((guideT -= dt) > 0) return;
    guideT = 0.14;
    const o = G.ride || me;
    if (R.drive !== !!G.ride && !G.auto) { setRoute({ x: R.x, z: R.z, n: R.n }, false); return; }
    const off = !R.fallback && G.nav?.follow ? G.nav.follow(R, o.x, o.z) : 0;
    const direct = Math.hypot(R.x - o.x, R.z - o.z);
    if (G.ride ? (G.auto ? R.docked : direct < 9 || (R.len - (R.s || 0)) < 9) : (R.tail ? direct < 1.6 || R.done : direct < 3.2 || ((R.len - (R.s || 0)) < 2.5 && (R.tail === null || !G.auto)))) {
      const far = direct > 25;
      toast(far ? `Hết đường xe. ${R.n} ở ngay phía trước` : `Đã tới ${R.n}`);
      sound.chime?.();
      stopRoute(true);
      return;
    }
    if (off > 32 && !R.tail && !R.fallback && G.t > (R.retry || 0)) {
      const a = G.auto;
      if (!setRoute({ x: R.x, z: R.z, n: R.n }, a)) R.retry = G.t + 4;
      else R.retry = G.t + 4;
      return;
    }
    if (!R.shown || Math.abs((R.s || 0) - (R.drawn || 0)) > 0.6 || G.t - (R.at0 || 0) > 0.22) drawRibbon(R);
    syncRouteHud(false);
  }
  function pilot(dt) {
    const R = G.route, v = G.ride, o = v || me;
    if (!R) return null;
    if (!v?.hired && (Math.hypot(input.mx || 0, input.my || 0) > 0.35 || input.brake)) {
      G.auto = false; toast('Bạn cầm lái rồi nhé'); guideT = 0; syncRouteHud(true); return null;
    }
    if (!R.fallback && G.nav?.follow) G.nav.follow(R, o.x, o.z);
    if (!v) {
      if (R.fallback || !G.ne) {
        const dx = R.x - me.x, dz = R.z - me.z;
        return { a: Math.atan2(dx, dz), go: 1, pace: 5 };
      }
      const q = G.ne.walk(dt, R, me), p = q.p;
      if (q.end) R.done = true;
      if (q.closed && closed(R)) return null;
      stuck(dt, G.ne.fails > 6 ? 0 : 9, R);
      return { a: Math.atan2(p.x - me.x, p.z - me.z), go: 1, pace: 5 };
    }
    if (R.fallback || !G.ne || !G.passer) {
      const wantA = Math.atan2(R.x - v.x, R.z - v.z), diff = wrap(wantA - v.a);
      return { gas: Math.abs(diff) > 1.25 ? 0.38 : 0.72, turn: clamp(-diff * 1.8, -1, 1) };
    }
    const r = W.nearestRoad(v.x, v.z), base = r ? laneOf(r.r, v.kind) : 0, end = R.len - R.s < 60 ? pullIn(W, R, v) : R.len;
    let want = v.cap || (v.kind === 'bike' ? 11.5 : 12.5);
    if (v.lim) want = Math.min(want, (v.lim + EASY * 0.8) / KMH);
    for (const t of R.turns || []) if (t.s > R.s - 2 && t.s < R.s + 60) want = Math.min(want, Math.max(3.6, (t.s - R.s) * 0.28 + 3.2));
    want = Math.min(want, R.len - R.s < 60 ? Math.max(0, (end - R.s) * 0.42) + (end - R.s > 0.5 ? 0.5 : 0) : 99);
    if (R.len - R.s < 60 && (end - R.s < 0.6 || (end - R.s < 7 && (R.idle = Math.abs(v.v) < 0.35 ? (R.idle || 0) + dt : 0) > 3))) {
      if (Math.abs(v.v) < 0.4) R.docked = true;
      return { gas: clamp(-v.v * 1.2, -1, 1), turn: 0, stop: 1 };
    }
    if (v.pause > 0) return { gas: clamp(-v.v * 1.2, -1, 1), turn: 0, stop: 1 };
    if (v.halt) want = Math.min(want, v.rest > 0 ? 0 : Math.max(0.6, (v.halt - R.s - 1) * 0.42));
    if (G.passer.v !== v) { G.passer.off(); G.passer.v = v; }
    const all = solid(), P = G.passer.step(dt, v, R, r, base, want, all.filter(q => !q.red));
    const N = G.ne.drive(dt, R, v, P.lane, [...all, ...(G.crowd?.list || [])], P.jam, want);
    const da = wrap(Math.atan2(N.p.x - v.x, N.p.z - v.z) - v.a);
    if (N.closed && closed(R)) return { gas: 0, turn: 0 };
    want = Math.min(P.go ? want + 1.2 : want, P.max, N.max) * (1 - Math.min(0.65, Math.abs(da) * 0.8));
    if (Math.abs(da) > 0.5) want = Math.min(want, 3);
    const lit = W.lights?.limit?.(v) ?? 99, held = lit < 99 || G.ne.block?.red;
    want = Math.min(want, lit);
    const rest = v.rest > 0 || (v.halt && want < 0.3) || held;
    if (v.hired && !R.faced && R.s < 4 && Math.abs(v.v) < 3) {
      R.faced = true;
      if (Math.abs(da) > 1.5) { const f = R.along(Math.min(R.len, R.s + 3)), e = R.along(R.s); v.a = Math.atan2(f[0] - e[0], f[1] - e[1]); v.v = 0; }
    }
    if (Math.hypot(v.x - (G.ne.ax ?? 1e9), v.z - (G.ne.az ?? 0)) > 2.5 || rest || (G.ne.block && G.ne.held < 25)) {
      G.ne.ax = v.x; G.ne.az = v.z; G.ne.sat = 0;
    } else if ((G.ne.sat += dt) > 8) {
      G.ne.sat = 0; G.ne.back = 0; still = 99; stuck(dt, 0, R); return { gas: 0, turn: 0 };
    }
    if (G.ne.back > 0) { G.ne.back -= dt; return { gas: clamp((-2.2 - v.v) * 0.9, -1, 1), turn: clamp(da * 2.1, -1, 1) }; }
    G.ne.jam = !rest && !G.ne.block && Math.abs(v.v) < 0.4 ? (G.ne.jam || 0) + dt : 0;
    if (G.ne.jam > (Math.abs(da) > 0.9 ? 0.5 : 1.4)) { G.ne.jam = 0; G.ne.back = 1.6 + Math.random() * 1.2; G.ne.t = 2.9; }
    return { gas: clamp((want - v.v) * 0.7, -1, 1), turn: clamp(-da * 2.1, -1, 1) };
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
    G.nha?.map?.(g, X, Y, M.k, false);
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
    M.k = clamp(M.k * factor, W.meta.step > 60 ? 0.012 : 0.04, 1.8);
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
  function askCard() { // the card under the map while it asks for a spot: its name and what choosing it means
    if (!destEl || !M.ask || !M.pick) return;
    destEl.hidden = false;
    const b = destEl.querySelector('b'), s = destEl.querySelector('small'), p = destEl.querySelector('p');
    if (b) b.textContent = M.pick.n || 'Nhà của bạn';
    if (s) s.textContent = M.ask.text?.(M.pick) || '';
    if (p) p.hidden = true;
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
      askCard();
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
    W.settle?.(me.x, me.z, 500); // a place far away: lay its ground before standing there
    me.y = W.height(safe.x, safe.z) + (W.nearRoad(safe.x, safe.z, 0.4) ? (W.roadLift ?? 0.32) : 0.02);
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
    M.k = clamp(Math.min((mapEl.clientWidth || 720) / (b.x1 - b.x0), (mapEl.clientHeight || 520) / (b.z1 - b.z0)) * 0.92, W.meta.step > 60 ? 0.012 : 0.04, 1.5);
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
        if (pinchD > 0) M.k = clamp(M.k * (d / pinchD), W.meta.step > 60 ? 0.012 : 0.04, 1.8);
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
            askCard();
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
    G.nha?.map?.(g, x => cw / 2 + (x - px) * 0.24, z => ch / 2 + (z - pz) * 0.24, 0.24, true);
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
      // The first time in this city: choose where to live here, then start from that door.
      if (!G.nha?.at?.c) setTimeout(() => { if (G.mode === 'play' && !G.nha.at?.c) G.nha.first(); }, 400);
      else toast(`Chào ${mine.name || 'bạn'} đến với ${cityName}!`);
    }
  };

  if (ready) ready.onsubmit = e => { e.preventDefault(); G.wantLook = !store.get('made', 0); begin(); };
  if (remake) remake.onclick = () => { G.wantLook = true; editLook?.(true, false); };
  if (openBtn) openBtn.onclick = () => menu(true);
  if (moreBtn && drawerEl) moreBtn.onclick = () => { drawerEl.hidden = !drawerEl.hidden; };
  if (drawerEl) drawerEl.addEventListener('click', e => { if (e.target.closest('button')) drawerEl.hidden = true; });
  if (resumeBtn) resumeBtn.onclick = () => menu(false);
  if (freeBtn) freeBtn.onclick = () => { menu(false); unstick(); };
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
    } else if (e.code === 'KeyR' && G.mode === 'play') {
      unstick();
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
    if (G.set) {
      G.set.play?.(dt);
      input.clearFrame?.();
      return;
    }
    if ((streamT -= dt) <= 0) { streamT = 2.0; extStreamer?.stream?.(me.x, me.z, 880); }

    // Core movement input (keyboard WASD/Arrows, touch joystick, pedals, sprint, jump, click-to-move)
    input.read?.();
    if (G.mode === 'play' && !G.busy && input.click) clicked(input.click);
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

    if (specials?.busy) {
      specials.drive?.(dt, input); // a boat, a carriage: it moves the player
    } else if (G.room) {
      const hpMul = G.health?.pace ? G.health.pace(input.run) : 1;
      const P = G.go && !G.trip && !me.hold ? stroll(dt) : null;
      let vx = (fx * my + rx * mx) * (input.run ? 5.2 : 3.4) * hpMul;
      let vz = (fz * my + rz * mx) * (input.run ? 5.2 : 3.4) * hpMul;
      if (P) {
        const spP = P.pace * hpMul * P.go;
        vx = Math.sin(P.a) * spP;
        vz = Math.cos(P.a) * spP;
      }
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
      const P = G.auto && G.route ? pilot(dt) : null;
      let gas = P ? P.gas : (input.gas || my);
      let steer = P ? clamp(-P.turn, -1, 1) : clamp(mx, -1, 1);
      if (!G.eye?.on) carried(cam, v, dt, input.lookX || input.lookY);
      if (!P && (Math.abs(mx) > 0.15 || Math.abs(gas) > 0.15)) {
        if (G.auto) { G.auto = false; syncRouteHud(true); toast('Đã tắt tự lái (bạn đang tự điều khiển)'); }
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
      // a platform higher than a kerb stops a vehicle, unless it already stands in it
      const high = (x, z) => W.dung.lid(x, z, v.y, v.y, .4, 1.3) !== null;
      if (high(nx, nz) && !high(v.x, v.z)) v.v *= -.2; else if (!W.inWater(nx, nz)) { v.x = nx; v.z = nz; }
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
      const wantRun = input.run || false;
      const hpMul = G.health?.pace ? G.health.pace(wantRun) : 1;
      let speed = (wantRun ? 6.8 : 4.2) * (G.kit?.pep > 0 ? 1.25 : 1) * hpMul;
      let vx = (fx * my + rx * mx) * speed;
      let vz = (fz * my + rz * mx) * speed;
      if (Math.abs(mx) > 0.15 || Math.abs(my) > 0.15) {
        if (G.auto) { G.auto = false; syncRouteHud(true); }
        stopGo();
      } else {
        const P = G.auto && G.route ? pilot(dt) : (G.go && !G.trip && !me.hold ? stroll(dt) : null);
        if (P) {
          const pSpeed = P.pace * P.go * (G.kit?.pep > 0 ? 1.2 : 1) * (G.health?.pace ? G.health.pace(P.pace > 4.5) : 1);
          vx = Math.sin(P.a) * pSpeed;
          vz = Math.cos(P.a) * pSpeed;
        }
      }
      if (G.vault?.on) {
        G.vault.step(dt);
        me.doll.update(dt, { v: me.v, mode: 'vault', q: G.vault.q });
      } else {
        const from = { x: me.x, z: me.z }, nx = me.x + vx * dt, nz = me.z + vz * dt;
        if (!W.inWater(nx, nz)) { me.x = nx; me.z = nz; }
        W.resolve(me, 0.5);
        if (resolveLifeObstacles(me, 0.5)) W.resolve(me, 0.5);
        me.v = Math.hypot(vx, vz);
        if (me.v > 0.1) me.a = Math.atan2(vx, vz);
        feet(W.dung, me, from, landAt(me.x, me.z), me.v > .5);
        const gH = standAt(me.x, me.z, me.y, me.air ? .15 : STEP);
        const jumpHit = input.hit?.('Space') || (input.brake && !prevJump);
        prevJump = !!input.brake;
        const lowFence = (jumpHit || me.v > 1.6) ? G.vault?.find() : null;
        if (lowFence && G.vault.start(lowFence)) {
          me.doll.update(dt, { v: me.v, mode: 'vault', q: G.vault.q });
        } else {
          if (jumpHit && !me.air) { me.vy = 4.6; me.air = true; }
          if (me.air) {
            me.vy -= 13 * dt;
            me.y += me.vy * dt;
            if (me.y <= gH && me.vy < 0) { me.y = gH; me.air = false; me.vy = 0; }
          } else if (me.y - gH > .6) { me.air = true; me.vy = 0; } else {
            me.y += (gH - me.y) * ease(gH > me.y ? 30 : 20, dt);
          }
          me.doll.root.position.set(me.x, me.y, me.z);
          me.doll.root.rotation.set(0, G.eye?.on ? cam.yaw : me.a, 0);
          me.doll.update(dt, { v: me.v, air: me.air });
        }
      }
    }

    // Update camera (Reset Eye -> Drone override -> Kit camera -> First-Person Eye -> Third-Person chase)
    G.eye?.reset?.();
    if (!G.muot?.adminView?.(camera, dt) && !specials?.camera?.(camera) && !G.drone?.view?.(camera, dt) && !G.kit?.view?.(camera) && !G.eye?.view?.(dt)) {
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
        const baseH = Math.max(standAt(cx, cz, me.y), me.y - 0.5);
        const cy = Math.max(baseH + 1.4, me.y + hOff + Math.sin(cam.pitch) * dist * 0.4);
        camera.position.lerp(new THREE.Vector3(cx, cy, cz), ease(10, dt));
        camera.lookAt(me.x, me.y + (G.ride ? 1.2 : 1.45), me.z);
      }
    }

    // Rain follow
    if (rainLines.visible) {
      const attr = rainGeo.attributes.position, lean = 0.12 + Math.max(0, (sky?.gust ?? 0) - 0.3) * 0.6;
      rainLines.material.opacity = 0.3 + 0.3 * (sky?.rain ?? 0.4);
      for (let i = 0; i < rainCount; i++) {
        const s = rainSeeds[i];
        s[1] -= 18 * dt;
        if (s[1] < -2) s[1] = 22;
        const rx = me.x + s[0], ry = me.y + s[1], rz = me.z + s[2];
        attr.setXYZ(i * 2, rx, ry, rz);
        attr.setXYZ(i * 2 + 1, rx - lean, ry - 0.85, rz);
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
    G.nha?.tick?.(dt);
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
    W.update(G.t, G.room ? null : camera.position); if (!G.room) W.dung.update(me.x, me.z, dt);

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
    activeOffer = specials?.busy ? specials.offer() : venues?.offer() || specials?.offer?.() || G.hitch?.offer?.() || G.cong?.offer?.() || passport?.offer?.() || evLife?.offer() || streetLife?.offer() || G.vault?.offer?.() || G.nha?.offer?.() || personOffer || ownRideOffer() || null;
    if (activeOffer) {
      promptBtn.textContent = `${activeOffer.n} [E]`;
      promptBtn.hidden = false;
    } else if (G.ride) {
      promptBtn.textContent = 'Xuống xe [E]';
      promptBtn.hidden = false;
    } else {
      promptBtn.hidden = true;
    }

    guide(dt);
    hover(dt);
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
    if (G.set) {
      if (!G.set.view?.(camera)) return;
      renderer.render(G.set.scene, camera);
      return;
    }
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
    G.muot?.frame?.(now); reach(G.scale ?? 1, coarse);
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
