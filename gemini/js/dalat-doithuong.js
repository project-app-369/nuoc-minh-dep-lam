// Đời thường, Sự kiện & Easter Eggs Đà Lạt theo 8-dalat-master-plan.md:
// - Bảng màu hoa 4 mùa Đà Lạt theo tháng thật (dalatSeasonFlowerPalette).
// - Đạp vịt Hồ Xuân Hương (tự lái thuyền thiên nga trên mặt hồ, 30.000 đ/lượt).
// - Chợ đêm Âm Phủ (18:00–23:00 quanh Chợ Đà Lạt).
// - Đêm nhạc Acoustic Lâm Viên ở Lâm Viên (+10% sức khỏe).
// - Easter Eggs: hơi thở khói trắng (< 12°C), cầu vồng sau mưa phùn, Săn 20 quả thông vàng (dalat.pinecones).
// Không dùng emoji, tối ưu tam giác/InstancedMesh, không cấp phát rác trong update(dt).
import { carried } from './core/camera.js';
import * as THREE from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
const vnd = n => Math.round(n).toLocaleString('vi-VN') + '\u00a0đ';

const SEASON_PALETTES = [
  { name: 'Mùa Mai Anh Đào', months: [0, 1], colors: ['#f59bb4', '#f8b4c8', '#ee7d9f', '#fbd0dd', '#e86f93'] },
  { name: 'Mùa Phượng Tím', months: [2, 3], colors: ['#8f6ed5', '#a688e3', '#7a58c4', '#bda5ec', '#9974db'] },
  { name: 'Mùa Cẩm Tú Cầu', months: [4, 5, 6, 7], colors: ['#6ea8e5', '#8abdf0', '#7c8ee6', '#a49be8', '#5c98d9'] },
  { name: 'Mùa Hoa Dã Quỳ', months: [8, 9, 10], colors: ['#f4be2a', '#ffd038', '#e8a81c', '#ffe066', '#f0b422'] },
  { name: 'Mùa Lễ hội Hoa Đà Lạt', months: [11], colors: ['#f49cb5', '#78aee6', '#f4c030', '#a084dc', '#f07c6b'] },
];

/**
 * Returns hex color palette array for Da Lat seasonal flowers given 0-based monthIdx (0=Jan .. 11=Dec).
 */
export function dalatSeasonFlowerPalette(monthIdx = new Date().getMonth()) {
  const m = ((Math.floor(monthIdx) % 12) + 12) % 12;
  const found = SEASON_PALETTES.find(s => s.months.includes(m)) || SEASON_PALETTES[4];
  return found.colors.slice();
}

export function dalatSeasonInfo(monthIdx = new Date().getMonth()) {
  const m = ((Math.floor(monthIdx) % 12) + 12) % 12;
  const found = SEASON_PALETTES.find(s => s.months.includes(m)) || SEASON_PALETTES[4];
  return { name: found.name, colors: found.colors.slice(), month: m + 1 };
}

// 20 curated golden pinecone spots around central Da Lat (no GPS arrows; riddle hints only)
export const DALAT_PINECONES = [
  { id: 'pc-01', x: -101, z: 363, hint: 'Gần bậc thang Quảng trường Lâm Viên nhìn ra hồ.' },
  { id: 'pc-02', x: -43, z: 347, hint: 'Bên rìa phía đông Quảng trường Lâm Viên.' },
  { id: 'pc-03', x: -114, z: 261, hint: 'Gần bến thuyền thiên nga bờ nam Hồ Xuân Hương.' },
  { id: 'pc-04', x: -239, z: 252, hint: 'Dọc lối đi bộ ven bờ nam đường Trần Quốc Toản.' },
  { id: 'pc-05', x: -364, z: 239, hint: 'Gần mỏm đất trắng bên Thủy Tạ.' },
  { id: 'pc-06', x: -792, z: 232, hint: 'Đầu Cầu Ông Đạo nối Chợ Đà Lạt ra bờ hồ.' },
  { id: 'pc-07', x: -900, z: -148, hint: 'Góc bậc thang khu Chợ Đà Lạt.' },
  { id: 'pc-08', x: -772, z: -22, hint: 'Ven phố đi bộ Nguyễn Thị Minh Khai.' },
  { id: 'pc-09', x: -835, z: 626, hint: 'Khoảng sân gần tháp chuông Nhà thờ Con Gà.' },
  { id: 'pc-10', x: -871, z: 654, hint: 'Sau bức tường hồng đất hướng đồi tây.' },
  { id: 'pc-11', x: -110, z: -500, hint: 'Rìa thảm cỏ xanh trên sườn Đồi Cù.' },
  { id: 'pc-12', x: -60, z: -555, hint: 'Dưới tán thông cao phía bắc Đồi Cù.' },
  { id: 'pc-13', x: 422, z: -871, hint: 'Trước cổng hoa Vườn hoa Thành phố Đà Lạt.' },
  { id: 'pc-14', x: 462, z: -905, hint: 'Góc bồn hoa cẩm tú cầu phía đông vườn hoa.' },
  { id: 'pc-15', x: 960, z: 23, hint: 'Sân trước 3 chóp mái cổ Ga Đà Lạt.' },
  { id: 'pc-16', x: 997.2, z: 60.2, hint: 'Cuối sân ga phía đường ray cũ.' },
  { id: 'pc-17', x: 788, z: -339, hint: 'Trước dãy hành lang gạch đỏ cong Cao đẳng Sư phạm.' },
  { id: 'pc-18', x: 748, z: -392, hint: 'Dưới bóng tháp chuông Cao đẳng Sư phạm.' },
  { id: 'pc-19', x: 244, z: 272, hint: 'Bờ đông nam Hồ Xuân Hương dưới hàng thông.' },
  { id: 'pc-20', x: -177, z: -256, hint: 'Bờ bắc Hồ Xuân Hương nhìn thẳng sang Lâm Viên.' },
];

const CSS = `
#dl-life{position:fixed;inset:0;z-index:13;display:grid;place-items:center;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(12,30,38,.74)}
#dl-life[hidden]{display:none}
#dl-life .box{width:min(540px,100%);max-height:84vh;overflow:auto;padding:18px;border-radius:18px;background:#fff7e6;color:#18333a;box-shadow:0 12px 36px rgba(0,0,0,.45)}
#dl-life header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
#dl-life h3{margin:0;font:400 20px/1.2 "Dela Gothic One",sans-serif;display:flex;align-items:center;gap:8px}
#dl-life h3 svg{width:21px;height:21px;flex:none}
#dl-life .x{min-height:38px;min-width:38px;border-radius:10px;border:0;background:#e5d8bc;color:#18333a;font-weight:800;cursor:pointer;font-size:18px}
#dl-life .sec{padding:11px 12px;border-radius:12px;background:#fffdf6;border:1px solid #e3d6b8;margin-bottom:9px}
#dl-life .sec h4{margin:0 0 5px;font-size:14.5px;display:flex;justify-content:space-between;align-items:center}
#dl-life .sec p{margin:0;font-size:13px;color:#4a6167;line-height:1.45}
#dl-life .swatches{display:flex;gap:6px;margin-top:7px}
#dl-life .sw{width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.22)}
#dl-life .badge{padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#e8dec6;color:#465a60}
#dl-life .badge.on{background:#2f8a5b;color:#fff}
#dl-life .hints{margin:8px 0 0;padding-left:18px;font-size:12.5px;color:#52676d;line-height:1.5}
`;

const LEAF_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3C7 6 5 11 5 15a7 7 0 0 0 14 0c0-4-2-9-7-12z"/><path d="M12 21V9"/></svg>';

function makeSignSprite(text, bg = 'rgba(22, 46, 54, 0.88)', scaleW = 4.2) {
  const c = document.createElement('canvas');
  c.width = 420; c.height = 80;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(14, 12, 392, 56, 26); g.fill();
  g.strokeStyle = 'rgba(255,244,218,0.5)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#fff7e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 24px "Be Vietnam Pro", system-ui, sans-serif';
  g.fillText(text, 210, 40);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(scaleW, scaleW * (80 / 420), 1);
  return sp;
}

function makeSwanBoat() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.42, metalness: 0.05 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#2b6fa8', roughness: 0.55 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#e88b25', roughness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b2024', roughness: 0.4 });

  // Hull
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10), whiteMat);
  hull.scale.set(0.88, 0.52, 1.55);
  hull.position.set(0, 0.36, 0);
  hull.castShadow = true;
  g.add(hull);

  // Side wings
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 1.45), whiteMat);
    wing.position.set(sx * 0.92, 0.68, -0.15);
    wing.rotation.z = sx * 0.22;
    g.add(wing);
  }

  // Seat bench + canopy bar
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.65), accentMat);
  seat.position.set(0, 0.65, -0.2);
  g.add(seat);

  // Swan neck + head + beak
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 10), whiteMat);
  neck.position.set(0, 1.25, 1.38);
  neck.rotation.x = 0.22;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), whiteMat);
  head.position.set(0, 1.92, 1.54);
  g.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 1.88, 1.82);
  g.add(beak);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), darkMat);
    eye.position.set(sx * 0.14, 1.96, 1.68);
    g.add(eye);
  }

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 6), whiteMat);
  tail.rotation.x = -0.75;
  tail.position.set(0, 0.85, -1.65);
  g.add(tail);

  return g;
}

export function createDaLatSliceOfLife({ root, heightAt, realMap, store, sound, toast, addMoney, money, addHealth, me, cam, coarse, onEvent } = {}) {
  if (!document.getElementById('dl-life-css')) {
    const st = document.createElement('style');
    st.id = 'dl-life-css';
    st.textContent = CSS;
    document.head.append(st);
  }
  let statusEl = document.getElementById('dl-life');
  if (!statusEl) {
    statusEl = document.createElement('div');
    statusEl.id = 'dl-life';
    statusEl.hidden = true;
    statusEl.setAttribute('role', 'dialog');
    statusEl.setAttribute('aria-modal', 'true');
    statusEl.setAttribute('aria-label', 'Đời thường và Sự kiện Đà Lạt');
    document.body.append(statusEl);
  }

  const group = new THREE.Group();
  group.name = 'dalat-slice-of-life';
  root?.add(group);

  // ============================================================================
  // 1. Đạp vịt Hồ Xuân Hương — Bến bờ nam (-109, 245)
  // ============================================================================
  const DOCK = { x: -109, z: 257.5 }; // head of the steps, on the bank
  const dockY = heightAt ? heightAt(DOCK.x, DOCK.z) : 0;
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a5234', roughness: 0.86 });
  { // steps down the bank to a low landing stage: planks on posts, rails, mooring posts; the ticket hut stands on the bank
    const top = dockY, low = 1, run = 11, n = Math.max(4, Math.ceil((top - low) / 0.3)), put = (w, h, d, x, y, z, m = woodMat) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(DOCK.x + x, y, DOCK.z + z); q.castShadow = q.receiveShadow = true; group.add(q); return q; };
    const plank = new THREE.MeshStandardMaterial({ color: '#a88058', roughness: 0.86 }), white = new THREE.MeshStandardMaterial({ color: '#f2efe4', roughness: 0.7 }), green = new THREE.MeshStandardMaterial({ color: '#4c7f6b', roughness: 0.75 }), M = new THREE.Matrix4();
    const many = (geo, m, list) => { const q = new THREE.InstancedMesh(geo, m, list.length); list.forEach((p, i) => q.setMatrixAt(i, M.makeTranslation(DOCK.x + p[0], p[1], DOCK.z + p[2]))); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; group.add(q); };
    many(new THREE.BoxGeometry(3, 0.12, run / n + 0.06), plank, Array.from({ length: n }, (_, i) => [0, top - (i + 1) * (top - low) / n, -(i + 0.5) * run / n]));
    many(new THREE.BoxGeometry(5.5, 0.12, 0.44), plank, Array.from({ length: 18 }, (_, i) => [0, low, -run - 0.25 - i * 0.48])); put(5.3, 0.16, 8.6, 0, low - 0.14, -run - 4.3);
    const L = Math.hypot(run, top - low), A = -Math.atan2(top - low, run), posts = []; for (const e of [-1, 1]) { const side = put(0.14, 0.3, L, e * 1.5, (top + low) / 2 - 0.2, -run / 2); side.rotation.x = A; const rail = put(0.1, 0.1, L, e * 1.5, (top + low) / 2 + 1, -run / 2, white); rail.rotation.x = A; for (let i = 0; i <= 5; i++) posts.push([e * 1.5, top - i * (top - low) / 5 + 0.1, -i * run / 5]); for (let i = 0; i < 5; i++) posts.push([e * 2.65, low + 0.1, -run - 0.3 - i * 2]); put(0.1, 0.1, 8.2, e * 2.65, low + 1.1, -run - 4.3, white); put(0.08, 0.08, 8.2, e * 2.65, low + 0.65, -run - 4.3, white); put(0.26, 1.4, 0.26, e * 1.5, low + 0.3, -run - 8.5); }
    many(new THREE.BoxGeometry(0.16, 2, 0.16), white, posts);
    const hy = heightAt(DOCK.x + 5, DOCK.z + 2.5); put(2.2, 3, 1.8, 5, hy + 0.9, 2.5, white); put(1.5, 0.9, 0.1, 5, hy + 1.55, 3.42, new THREE.MeshStandardMaterial({ color: '#3c5a66', roughness: 0.4 })); put(2.3, 0.12, 0.5, 5, hy + 1, 3.6, plank); const roof = new THREE.Mesh(new THREE.ConeGeometry(2, 1, 4).rotateY(Math.PI / 4), green); roof.position.set(DOCK.x + 5, hy + 2.9, DOCK.z + 2.5); roof.castShadow = true; group.add(roof);
  }

  const dockSign = makeSignSprite('Bến đạp vịt · 30.000 đ', 'rgba(26, 78, 98, 0.9)', 4.5);
  dockSign.position.set(DOCK.x, dockY + 3.2, DOCK.z);
  group.add(dockSign);

  // Find a valid water start position just north of the dock
  let boatStartX = DOCK.x, boatStartZ = DOCK.z - 34;
  if (realMap?.inLake) {
    for (let dz = 32; dz <= 80; dz += 4) {
      if (realMap.inLake(DOCK.x, DOCK.z - dz)) {
        boatStartZ = DOCK.z - dz;
        break;
      }
    }
  }
  const swanBoat = makeSwanBoat();
  const boatState = {
    x: boatStartX,
    z: boatStartZ,
    a: Math.PI,
    v: 0,
    active: false,
  };
  swanBoat.position.set(boatState.x, 0.12, boatState.z);
  swanBoat.rotation.y = boatState.a;
  group.add(swanBoat);

  function startBoat() {
    if (boatState.active) return;
    const cash = Number(money?.() ?? store?.get('tien', 0)) || 0;
    if (cash < 30000) {
      toast?.(`Cần 30.000 đ để thuê thuyền thiên nga (hiện có ${vnd(cash)}).`);
      return;
    }
    addMoney?.(-30000);
    boatState.active = true;
    boatState.x = boatStartX;
    boatState.z = boatStartZ;
    boatState.a = Math.PI;
    boatState.v = 0;
    if (me) {
      me.x = boatState.x; me.y = 0.65; me.z = boatState.z; me.a = boatState.a; me.v = 0;
      if (me.doll?.root) me.doll.root.visible = false;
    }
    if (cam) { cam.yaw = boatState.a; cam.veh = null; }
    sound?.chime?.();
    onEvent?.('boat_ride', { action: 'start' });
    toast?.('Đang đạp vịt trên Hồ Xuân Hương! Dùng WASD để lái, bấm E để trả thuyền lên bờ.');
  }

  function exitBoat() {
    if (!boatState.active) return;
    boatState.active = false;
    boatState.x = boatStartX;
    boatState.z = boatStartZ;
    boatState.a = Math.PI;
    boatState.v = 0;
    swanBoat.position.set(boatState.x, 0.12, boatState.z);
    swanBoat.rotation.y = boatState.a;
    if (me) {
      me.x = DOCK.x;
      me.z = DOCK.z + 2;
      me.y = heightAt ? heightAt(me.x, me.z) : 0;
      me.a = 0;
      me.v = 0;
      if (me.doll?.root) {
        me.doll.root.visible = true;
        me.doll.root.position.set(me.x, me.y, me.z);
      }
    }
    sound?.chime?.();
    toast?.('Đã trả thuyền thiên nga lên bờ Hồ Xuân Hương.');
  }

  function stepBoat(dt, input) {
    if (!boatState.active) return;
    const gas = input?.my || 0;
    const turn = input?.mx || 0;
    const targetV = gas * 7.5;
    boatState.v += (targetV - boatState.v) * ease(3.5, dt);
    boatState.a -= turn * (Math.abs(boatState.v) > 0.2 ? Math.sign(boatState.v) : 1) * 1.45 * dt;

    const nx = boatState.x + Math.sin(boatState.a) * boatState.v * dt;
    const nz = boatState.z + Math.cos(boatState.a) * boatState.v * dt;

    const insideLake = realMap?.inLake ? realMap.inLake(nx, nz) : true;
    if (insideLake) {
      boatState.x = nx;
      boatState.z = nz;
    } else {
      // Gently slide along X or Z if possible, otherwise dampen velocity
      if (realMap?.inLake?.(nx, boatState.z)) boatState.x = nx;
      else if (realMap?.inLake?.(boatState.x, nz)) boatState.z = nz;
      boatState.v *= -0.25;
    }

    const bob = Math.sin(animT * 2.1) * 0.1;
    swanBoat.position.set(boatState.x, 0.12 + bob, boatState.z);
    swanBoat.rotation.y = boatState.a;
    swanBoat.rotation.z = Math.sin(animT * 1.5) * 0.04 - turn * 0.06;

    if (me) {
      me.x = boatState.x;
      me.y = 0.72 + bob;
      me.z = boatState.z;
      me.a = boatState.a;
    }
    if (cam) carried(cam, boatState, dt, cam.manual === 0, 9);
  }

  // ============================================================================
  // 2. Chợ đêm Âm Phủ (18:00–23:00) trên phố đi bộ Nguyễn Thị Minh Khai
  // ============================================================================
  const MARKET = { x: -914, z: 38 };
  const nightMarketGroup = new THREE.Group();
  nightMarketGroup.name = 'cho-dem-am-phu';
  group.add(nightMarketGroup);

  const nmPoleMat = new THREE.MeshStandardMaterial({ color: '#3b3532', roughness: 0.75 });
  const nmRoofColors = ['#b83b36', '#d68928', '#2d6c5a', '#7c4b78'];
  const nmLanternMat = new THREE.MeshStandardMaterial({
    color: '#ffe3a3',
    emissive: '#ff9d2e',
    emissiveIntensity: 0.2,
    roughness: 0.35,
  });

  const stallOffsets = [
    { dx: -11, dz: 10, a: 0.4, c: 0 },
    { dx: -4, dz: 13, a: 0.2, c: 1 },
    { dx: 5, dz: 13, a: -0.2, c: 2 },
    { dx: 12, dz: 9, a: -0.5, c: 3 },
  ];
  const stallBodyGeo = new THREE.BoxGeometry(3.4, 1.05, 1.5);
  const stallRoofGeo = new THREE.ConeGeometry(2.3, 0.8, 4);
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.07, 3.8, 6);

  const lanternPositions = [];
  const wireVerts = [];
  for (let i = 0; i < stallOffsets.length; i++) {
    const s = stallOffsets[i];
    const sx = MARKET.x + s.dx;
    const sz = MARKET.z + s.dz;
    const sy = heightAt ? heightAt(sx, sz) : 0;

    const sg = new THREE.Group();
    sg.position.set(sx, sy, sz);
    sg.rotation.y = s.a;
    const body = new THREE.Mesh(stallBodyGeo, woodMat);
    body.position.y = 0.55;
    sg.add(body);
    const roof = new THREE.Mesh(stallRoofGeo, new THREE.MeshStandardMaterial({ color: nmRoofColors[s.c], roughness: 0.78 }));
    roof.position.y = 2.75;
    roof.rotation.y = Math.PI / 4;
    sg.add(roof);
    const p1 = new THREE.Mesh(poleGeo, nmPoleMat);
    p1.position.set(-1.5, 1.9, 0);
    sg.add(p1);
    const p2 = new THREE.Mesh(poleGeo, nmPoleMat);
    p2.position.set(1.5, 1.9, 0);
    sg.add(p2);
    nightMarketGroup.add(sg);

    // String lanterns hanging between stalls
    if (i > 0) {
      const prev = stallOffsets[i - 1];
      const ax = MARKET.x + prev.dx, az = MARKET.z + prev.dz, ay = (heightAt ? heightAt(ax, az) : 0) + 3.6;
      const bx = sx, bz = sz, by = sy + 3.6;
      wireVerts.push(ax, ay, az, bx, by, bz);
      const steps = coarse ? 4 : 6;
      for (let k = 1; k < steps; k++) {
        const f = k / steps;
        const sag = Math.sin(f * Math.PI) * 0.55;
        lanternPositions.push([ax + (bx - ax) * f, ay + (by - ay) * f - sag, az + (bz - az) * f]);
      }
    }
  }
  const nmSign = makeSignSprite('Chợ đêm Âm Phủ (18h–23h)', 'rgba(116, 46, 26, 0.92)', 4.8);
  nmSign.position.set(MARKET.x, (heightAt ? heightAt(MARKET.x, MARKET.z + 12) : 0) + 4.4, MARKET.z + 12);
  nightMarketGroup.add(nmSign);

  // Instanced lanterns for Chợ đêm
  const lanternGeo = new THREE.SphereGeometry(0.19, 8, 6);
  const nmLanternMesh = new THREE.InstancedMesh(lanternGeo, nmLanternMat, Math.max(1, lanternPositions.length));
  const dummy = new THREE.Object3D();
  lanternPositions.forEach(([lx, ly, lz], idx) => {
    dummy.position.set(lx, ly, lz);
    dummy.scale.set(1, 1.2, 1);
    dummy.updateMatrix();
    nmLanternMesh.setMatrixAt(idx, dummy.matrix);
  });
  nmLanternMesh.instanceMatrix.needsUpdate = true;
  nightMarketGroup.add(nmLanternMesh);

  if (wireVerts.length) {
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));
    nightMarketGroup.add(new THREE.LineSegments(wGeo, new THREE.LineBasicMaterial({ color: '#2b2420' })));
  }

  let nightMarketOpen = false;

  // ============================================================================
  // 3. Đêm nhạc Acoustic Lâm Viên — Sân khấu gỗ + đèn dây ở Lâm Viên
  // ============================================================================
  const STAGE = { x: -61, z: 365 };
  const stageY = heightAt ? heightAt(STAGE.x, STAGE.z) : 0;
  const stageGroup = new THREE.Group();
  stageGroup.name = 'acoustic-lam-vien';
  stageGroup.position.set(STAGE.x, stageY, STAGE.z);
  stageGroup.rotation.y = -2.75;
  group.add(stageGroup);

  const deckMat = new THREE.MeshStandardMaterial({ color: '#8f623e', roughness: 0.85 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 3.8), deckMat);
  deck.position.y = 0.21;
  stageGroup.add(deck);

  // Wooden backdrop frame + string bulbs
  for (const sx of [-2.5, 2.5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 6), woodMat);
    post.position.set(sx, 1.7, -1.6);
    stageGroup.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.14), woodMat);
  topBeam.position.set(0, 3.35, -1.6);
  stageGroup.add(topBeam);

  // Guitar prop on stand + cajon box
  const guitarMat = new THREE.MeshStandardMaterial({ color: '#c4833f', roughness: 0.55 });
  const guitarBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), guitarMat);
  guitarBody.scale.set(0.85, 1.15, 0.35);
  guitarBody.position.set(-0.9, 0.92, -0.4);
  stageGroup.add(guitarBody);
  const guitarNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.06), woodMat);
  guitarNeck.position.set(-0.9, 1.58, -0.4);
  stageGroup.add(guitarNeck);
  const cajon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.42), deckMat);
  cajon.position.set(0.95, 0.71, -0.45);
  stageGroup.add(cajon);

  const acousticBulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe8a8',
    emissive: '#ffaa38',
    emissiveIntensity: 1.0,
    roughness: 0.3,
  });
  const bulbCount = 9;
  const acousticBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 7, 6), acousticBulbMat, bulbCount);
  for (let i = 0; i < bulbCount; i++) {
    const f = i / (bulbCount - 1);
    const bx = -2.3 + f * 4.6;
    const by = 3.22 - Math.sin(f * Math.PI) * 0.45;
    dummy.position.set(bx, by, -1.55);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    acousticBulbs.setMatrixAt(i, dummy.matrix);
  }
  acousticBulbs.instanceMatrix.needsUpdate = true;
  stageGroup.add(acousticBulbs);

  const stageSign = makeSignSprite('Đêm nhạc Acoustic Lâm Viên', 'rgba(84, 52, 34, 0.9)', 4.6);
  stageSign.position.set(0, 4.15, -1.3);
  stageGroup.add(stageSign);

  let lastAcousticTime = -999;

  // ============================================================================
  // 4. Easter Egg A: Hơi thở khói trắng mỏng khi temp < 12°C
  // ============================================================================
  const breathCanvas = document.createElement('canvas');
  breathCanvas.width = 64; breathCanvas.height = 64;
  const bg = breathCanvas.getContext('2d');
  const bGrad = bg.createRadialGradient(32, 32, 3, 32, 32, 30);
  bGrad.addColorStop(0, 'rgba(240, 248, 255, 0.52)');
  bGrad.addColorStop(0.55, 'rgba(235, 245, 252, 0.18)');
  bGrad.addColorStop(1, 'rgba(235, 245, 252, 0)');
  bg.fillStyle = bGrad; bg.fillRect(0, 0, 64, 64);
  const breathTex = new THREE.CanvasTexture(breathCanvas);

  const breathPuffs = [];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.SpriteMaterial({ map: breathTex, transparent: true, opacity: 0, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    group.add(sp);
    breathPuffs.push({ sp, mat, phase: i * 0.25 });
  }

  // ============================================================================
  // 5. Easter Egg B: Cầu vồng mờ bắc ngang Hồ Xuân Hương sau mưa phùn
  // ============================================================================
  const rbCanvas = document.createElement('canvas');
  rbCanvas.width = 32; rbCanvas.height = 256;
  const rg = rbCanvas.getContext('2d');
  const rGrad = rg.createLinearGradient(0, 0, 0, 256);
  rGrad.addColorStop(0.00, 'rgba(255, 90, 90, 0)');
  rGrad.addColorStop(0.15, 'rgba(255, 110, 95, 0.34)');
  rGrad.addColorStop(0.30, 'rgba(255, 196, 82, 0.34)');
  rGrad.addColorStop(0.45, 'rgba(248, 238, 108, 0.32)');
  rGrad.addColorStop(0.60, 'rgba(116, 224, 148, 0.30)');
  rGrad.addColorStop(0.75, 'rgba(112, 186, 255, 0.30)');
  rGrad.addColorStop(0.88, 'rgba(166, 128, 245, 0.28)');
  rGrad.addColorStop(1.00, 'rgba(166, 128, 245, 0)');
  rg.fillStyle = rGrad; rg.fillRect(0, 0, 32, 256);
  const rbTex = new THREE.CanvasTexture(rbCanvas);
  rbTex.colorSpace = THREE.SRGBColorSpace;

  const rainbowMat = new THREE.MeshBasicMaterial({
    map: rbTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const rainbowGeo = new THREE.TorusGeometry(240, 16, 6, 36, Math.PI);
  const rainbowMesh = new THREE.Mesh(rainbowGeo, rainbowMat);
  rainbowMesh.position.set(-40, 4, -55);
  rainbowMesh.rotation.y = 0.25;
  rainbowMesh.visible = false;
  group.add(rainbowMesh);

  let prevRain = 0;
  let rainbowTimer = 0;
  let sawRainbow = false;

  // ============================================================================
  // 6. Easter Egg C: Săn 20 Quả thông vàng Đà Lạt (lưu dalat.pinecones)
  // ============================================================================
  const savedPines = store?.get('dalat.pinecones', []);
  const collectedPines = new Set(Array.isArray(savedPines) ? savedPines : []);
  const pineY = DALAT_PINECONES.map(p => (heightAt ? heightAt(p.x, p.z) : 0) + 0.55);

  const pineGeo = new THREE.ConeGeometry(0.28, 0.62, 7);
  const pineMat = new THREE.MeshStandardMaterial({
    color: '#f2b830',
    emissive: '#c87f14',
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.55,
  });
  const pineMesh = new THREE.InstancedMesh(pineGeo, pineMat, DALAT_PINECONES.length);
  pineMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(pineMesh);

  function syncPinecones(t) {
    for (let i = 0; i < DALAT_PINECONES.length; i++) {
      const p = DALAT_PINECONES[i];
      if (collectedPines.has(p.id)) {
        dummy.position.set(0, -500, 0);
        dummy.scale.setScalar(0.001);
      } else {
        dummy.position.set(p.x, pineY[i] + Math.sin(t * 2.4 + i) * 0.14, p.z);
        dummy.rotation.set(0.15, t * 1.4 + i, 0);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      pineMesh.setMatrixAt(i, dummy.matrix);
    }
    pineMesh.instanceMatrix.needsUpdate = true;
  }
  syncPinecones(0);

  // ============================================================================
  // Status Modal (#dl-life)
  // ============================================================================
  function renderStatus() {
    const season = dalatSeasonInfo();
    const uncollected = DALAT_PINECONES.filter(p => !collectedPines.has(p.id)).slice(0, 4);
    statusEl.innerHTML = `<div class="box">
      <header><h3>${LEAF_SVG}Đời thường &amp; Sự kiện Đà Lạt</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
      <div class="sec">
        <h4><span>${season.name} (Tháng ${season.month})</span><span class="badge on">Theo tháng thật</span></h4>
        <p>Thảm hoa trung tâm Đà Lạt tự chuyển màu theo mùa thật trong năm.</p>
        <div class="swatches">${season.colors.map(c => `<span class="sw" style="background:${c}"></span>`).join('')}</div>
      </div>
      <div class="sec">
        <h4><span>Chợ đêm Âm Phủ (18:00–23:00)</span><span class="badge ${nightMarketOpen ? 'on' : ''}">${nightMarketOpen ? 'Đang mở đèn' : 'Chờ tối'}</span></h4>
        <p>Quanh Chợ Đà Lạt bật đèn lồng vàng ấm và mở sạp ăn vặt từ 18:00 đến 23:00 giờ game.</p>
      </div>
      <div class="sec">
        <h4><span>Đêm nhạc Acoustic Lâm Viên</span><span class="badge on">Đang sáng đèn</span></h4>
        <p>Ghé sân khấu gỗ góc Quảng trường Lâm Viên bấm E ngồi nghe nhạc hồi +10% sức khỏe.</p>
      </div>
      <div class="sec">
        <h4><span>Đạp vịt Hồ Xuân Hương</span><span class="badge ${boatState.active ? 'on' : ''}">${boatState.active ? 'Đang trên hồ' : '30.000 đ/lượt'}</span></h4>
        <p>Tới bến bờ nam Hồ Xuân Hương bấm E thuê thuyền thiên nga tự lái trên mặt hồ.</p>
      </div>
      <div class="sec">
        <h4><span>Săn Quả thông vàng Đà Lạt</span><span class="badge ${collectedPines.size >= 20 ? 'on' : ''}">${collectedPines.size}/${DALAT_PINECONES.length}</span></h4>
        <p>Đi bộ lại gần quả thông vàng để tự nhặt (+15.000 đ/quả, không chỉ đường trực tiếp, không đổi quà thật).</p>
        ${uncollected.length ? `<ul class="hints">${uncollected.map(p => `<li>${p.hint}</li>`).join('')}</ul>` : '<p style="margin-top:6px;color:#2f8a5b;font-weight:700">Bạn đã thu thập trọn bộ 20 quả thông vàng Đà Lạt!</p>'}
      </div>
    </div>`;
  }
  statusEl.onclick = e => {
    if (e.target === statusEl || e.target.closest('.x')) statusEl.hidden = true;
  };

  let animT = 0;
  let lastBreathTemp = 16;

  return {
    get isBoating() { return boatState.active; },
    get isOpen() { return !statusEl.hidden; },
    openStatus() { renderStatus(); statusEl.hidden = false; },
    closeStatus() { statusEl.hidden = true; },
    exitBoat,
    stepBoat,
    getInteractables() {
      const list = [
        {
          id: 'dalat-boat-dock',
          x: DOCK.x,
          z: DOCK.z,
          r: 7.5,
          label: 'Thuê đạp vịt Hồ Xuân Hương (30.000 đ)',
          action: startBoat,
        },
        {
          id: 'dalat-acoustic',
          x: STAGE.x,
          z: STAGE.z,
          r: 7.5,
          label: 'Ngồi nghe nhạc Acoustic (+10% SK)',
          action: () => {
            if (animT - lastAcousticTime < 25) {
              toast?.('Bạn đang thả lỏng nghe giai điệu acoustic dịu êm giữa Quảng trường Lâm Viên.');
              return;
            }
            lastAcousticTime = animT;
            addHealth?.(10);
            sound?.chime?.();
            onEvent?.('acoustic_listen', {});
            toast?.('Nghe một bản acoustic mộc dưới ánh đèn vàng Lâm Viên (+10% sức khỏe).');
          },
        },
      ];
      if (nightMarketOpen) {
        list.push({
          id: 'dalat-night-market',
          x: MARKET.x,
          z: MARKET.z + 12,
          r: 8.5,
          label: 'Ăn vặt Chợ đêm Âm Phủ (20.000 đ)',
          action: () => {
            const cash = Number(money?.() ?? store?.get('tien', 0)) || 0;
            if (cash < 20000) { toast?.(`Chưa đủ 20.000 đ (hiện có ${vnd(cash)}).`); return; }
            addMoney?.(-20000);
            addHealth?.(18);
            sound?.chime?.();
            onEvent?.('buy_vendor', { id: 'cho-dem-am-phu' });
            toast?.('Thưởng thức sữa đậu nành & bánh tráng nướng tại Chợ đêm Âm Phủ (+18% sức khỏe)!');
          },
        });
      }
      return list;
    },
    update(dt, ctx = {}) {
      animT += dt;
      const hour = ctx.hour ?? 12;
      const temp = ctx.temp ?? 16;
      const rain = ctx.rain ?? 0;
      const night = ctx.night ?? 0;
      lastBreathTemp = temp;

      // 1. Idle bobbing of parked swan boat
      if (!boatState.active) {
        swanBoat.position.y = 0.12 + Math.sin(animT * 1.7) * 0.08;
        swanBoat.rotation.z = Math.sin(animT * 1.1) * 0.03;
      }

      // 2. Chợ đêm Âm Phủ lighting (18:00–23:00 or night >= 0.45)
      nightMarketOpen = (hour >= 18 && hour < 23) || night >= 0.45;
      nmLanternMat.emissiveIntensity = nightMarketOpen
        ? 1.55 + Math.sin(animT * 2.4) * 0.22
        : 0.12;

      // 3. Acoustic Lâm Viên warm bulb glow pulse
      acousticBulbMat.emissiveIntensity = (night > 0.25 || hour >= 17 || hour < 6 ? 1.55 : 0.65) + Math.sin(animT * 3.1) * 0.25;

      // 4. Cold breath wisps when temp < 12°C
      const showBreath = temp < 12 && me && !boatState.active;
      if (showBreath) {
        const fx = Math.sin(me.a || 0);
        const fz = Math.cos(me.a || 0);
        for (let i = 0; i < breathPuffs.length; i++) {
          const b = breathPuffs[i];
          const cy = (animT * 0.55 + b.phase) % 1;
          b.sp.visible = true;
          b.sp.position.set(
            me.x + fx * (0.28 + cy * 0.48),
            me.y + 1.48 + cy * 0.36,
            me.z + fz * (0.28 + cy * 0.48)
          );
          const sc = 0.22 + cy * 0.42;
          b.sp.scale.set(sc, sc, 1);
          b.mat.opacity = Math.sin(cy * Math.PI) * 0.48;
        }
      } else {
        for (let i = 0; i < breathPuffs.length; i++) breathPuffs[i].sp.visible = false;
      }

      // 5. Rainbow arch over Hồ Xuân Hương right after drizzle stops
      if ((prevRain > 0.25 && rain <= 0.05) || ctx.forceRainbow) {
        rainbowTimer = 75;
        if (!sawRainbow) {
          sawRainbow = true;
          toast?.('Mưa phùn vừa tạnh — một cầu vồng mờ đang bắc ngang Hồ Xuân Hương!');
        }
      }
      prevRain = rain;
      if (rainbowTimer > 0) {
        rainbowTimer = Math.max(0, rainbowTimer - dt);
        rainbowMesh.visible = true;
        const fade = rainbowTimer > 65 ? (75 - rainbowTimer) / 10 : Math.min(1, rainbowTimer / 12);
        rainbowMat.opacity = fade * 0.72;
      } else {
        rainbowMesh.visible = false;
      }

      // 6. Golden pinecones animation & auto-pickup (<= 3.5m on foot)
      if (collectedPines.size < DALAT_PINECONES.length) {
        syncPinecones(animT);
        if (me && !boatState.active) {
          for (let i = 0; i < DALAT_PINECONES.length; i++) {
            const p = DALAT_PINECONES[i];
            if (collectedPines.has(p.id)) continue;
            const dx = p.x - me.x;
            const dz = p.z - me.z;
            if (dx * dx + dz * dz <= 3.5 * 3.5) {
              collectedPines.add(p.id);
              store?.set('dalat.pinecones', [...collectedPines]);
              addMoney?.(15000);
              sound?.chime?.();
              onEvent?.('pinecone_find', { id: p.id, count: collectedPines.size, total: DALAT_PINECONES.length });
              toast?.(`Nhặt được Quả thông vàng Đà Lạt (${collectedPines.size}/${DALAT_PINECONES.length})! +15.000 đ`);
              syncPinecones(animT);
              break;
            }
          }
        }
      }
    },
  };
}
