// Living street details for Vũng Tàu: 6 mobile street vendor carts, Vietnamese traffic signs,
// rush-hour / shift-change hotspots (schools, Vietsovpetro, PTSC), and weekend beach traffic jams
// (Hoàng Hoa Thám, Thùy Vân, Hạ Long, Trần Phú). Registers static obstacles so NPCs and vehicles steer around them.
import * as THREE from 'three';
import { gameTime } from './gio.js';
import { studentLook } from './people.js';

const pick = a => a[Math.random() * a.length | 0];
const hash = (a, b) => { let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };

// ---------- cached textures for traffic signs & vendor awnings ----------
const texCache = new Map();
function makeSignTex(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  if (kind === 'cam_di') { // red circle, white bar
    g.fillStyle = '#d8231c'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.fillRect(22, 52, 84, 24);
  } else if (kind === 'cam_do') { // blue circle, red border & X
    g.fillStyle = '#1859b0'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.strokeStyle = '#d8231c'; g.lineWidth = 14; g.stroke();
    g.beginPath(); g.moveTo(28, 28); g.lineTo(100, 100); g.moveTo(100, 28); g.lineTo(28, 100); g.stroke();
  } else if (kind === 'toc40' || kind === 'toc50') {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.strokeStyle = '#d8231c'; g.lineWidth = 13; g.stroke();
    g.fillStyle = '#17181a'; g.font = 'bold 52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(kind === 'toc40' ? '40' : '50', 64, 68);
  } else if (kind === 'truong') { // yellow warning triangle with red border
    g.beginPath(); g.moveTo(64, 10); g.lineTo(118, 110); g.lineTo(10, 110); g.closePath();
    g.fillStyle = '#ffd23f'; g.fill(); g.strokeStyle = '#d8231c'; g.lineWidth = 12; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#17181a'; g.beginPath(); g.arc(54, 64, 8, 0, 7); g.arc(76, 68, 7, 0, 7); g.fill();
    g.fillRect(49, 73, 10, 20); g.fillRect(72, 76, 8, 17);
  } else if (kind === 'stop') {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); }
    g.closePath(); g.fillStyle = '#d8231c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 31px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 64, 66);
  } else { // re_phai blue circular arrow
    g.fillStyle = '#1859b0'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(46, 94); g.lineTo(46, 48); g.lineTo(86, 48); g.moveTo(72, 34); g.lineTo(88, 48); g.lineTo(72, 62); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(kind, t);
  return t;
}

const MAT = {};
const mat = (c, rough = .7, metal = .05) => {
  const k = `${c}_${rough}_${metal}`;
  return MAT[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
};
const GLASS_MAT = new THREE.MeshStandardMaterial({ color: '#cce6f0', transparent: true, opacity: .45, roughness: .15, metalness: .1 });
const METAL_MAT = mat('#9aa2aa', .35, .7);
const WHEEL_MAT = mat('#222428', .85, .05);

const SIGN_KINDS = ['toc40', 'toc50', 'cam_do', 'cam_di', 'truong', 'stop', 're_phai'];
function makeSignMesh(kind) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.032, .036, 2.5, 8), METAL_MAT);
  pole.position.y = 1.25; pole.castShadow = true; g.add(pole);
  const geo = kind === 'truong' ? new THREE.PlaneGeometry(.76, .76) : new THREE.CircleGeometry(.36, 20);
  const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: makeSignTex(kind), transparent: true, side: THREE.DoubleSide }));
  face.position.set(0, 2.38, .04); g.add(face);
  const back = new THREE.Mesh(new THREE.CircleGeometry(.34, 16), METAL_MAT);
  back.position.set(0, 2.38, -.01); g.add(back);
  return g;
}

function makeVendorLabel(text, bg, fg = '#fff') {
  const k = `lbl_${text}_${bg}`;
  if (!texCache.has(k)) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = '#fff6df'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56);
    g.fillStyle = fg; g.font = 'bold 28px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 128, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(k, t);
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(1.18, .28), new THREE.MeshBasicMaterial({ map: texCache.get(k), side: THREE.DoubleSide }));
}

const VENDOR_TYPES = [
  { id: 'caphe', label: 'CÀ PHÊ MANG ĐI', body: '#6b4226', awning: '#2f6f4e', accent: '#f5d08a' },
  { id: 'banhmi', label: 'BÁNH MÌ NÓNG', body: '#e5a91a', awning: '#c8231c', accent: '#fff3da' },
  { id: 'bunthit', label: 'BÚN THỊT NƯỚNG', body: '#d85028', awning: '#1f7a6a', accent: '#fff6e0' },
  { id: 'bap', label: 'BẮP NƯỚNG · LUỘC', body: '#7c5333', awning: '#d98a1f', accent: '#ffd23f' },
  { id: 'traicay', label: 'TRÁI CÂY TƯƠI', body: '#3f8f4e', awning: '#f0567d', accent: '#ffb703' },
  { id: 'raucu', label: 'RAU CỦ SẠCH', body: '#2f7a44', awning: '#52b788', accent: '#e9c46a' },
];

function makeCartMesh(typeId) {
  const spec = VENDOR_TYPES.find(t => t.id === typeId) || VENDOR_TYPES[0];
  const g = new THREE.Group();
  // Base frame + wheels
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, .82, .68), mat(spec.body, .55, .1));
  base.position.y = .62; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.34, .06, .76), METAL_MAT);
  counter.position.y = 1.04; counter.castShadow = true; g.add(counter);
  for (const sx of [-.52, .52]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .08, 12).rotateZ(Math.PI / 2), WHEEL_MAT);
    w.position.set(sx, .22, 0); g.add(w);
  }
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .22, 6), METAL_MAT);
  stand.position.set(0, .11, .24); g.add(stand);
  // Handle bar
  const handle = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .52), METAL_MAT);
  handle.position.set(.74, .98, 0); g.add(handle);
  // Glass cabinet (coffee, banhmi, bunthit) or display crates (traicay, raucu, bap)
  if (typeId === 'caphe' || typeId === 'banhmi' || typeId === 'bunthit') {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.12, .56, .52), GLASS_MAT);
    glass.position.set(0, 1.35, -.02); g.add(glass);
  }
  // 4 corner poles + awning roof
  for (const sx of [-.58, .58]) for (const sz of [-.3, .3]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1.05, 6), METAL_MAT);
    p.position.set(sx, 1.56, sz); g.add(p);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, .08, 1.0), mat(spec.awning, .75, .02));
  roof.position.set(0, 2.08, .04); roof.rotation.x = .08; roof.castShadow = true; g.add(roof);
  const sign = makeVendorLabel(spec.label, spec.awning);
  sign.position.set(0, 2.02, .55); g.add(sign);

  // Type-specific goods on counter
  if (typeId === 'caphe') {
    for (let i = 0; i < 4; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(.045, .035, .11, 8), mat(i % 2 ? '#fffaf0' : '#f29a1c'));
      cup.position.set(-.36 + i * .22, 1.13, .1); g.add(cup);
    }
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .26, 12), METAL_MAT);
    urn.position.set(.38, 1.2, -.05); g.add(urn);
  } else if (typeId === 'banhmi') {
    for (let i = 0; i < 6; i++) {
      const loaf = new THREE.Mesh(new THREE.SphereGeometry(.065, 8, 6).scale(1.9, .72, .8), mat('#d99544'));
      loaf.position.set(-.38 + (i % 3) * .32, 1.15 + Math.floor(i / 3) * .11, -.04); g.add(loaf);
    }
  } else if (typeId === 'bunthit') {
    const grill = new THREE.Mesh(new THREE.BoxGeometry(.54, .18, .32), mat('#2d3138', .6, .4));
    grill.position.set(-.28, 1.14, 0); g.add(grill);
    const coal = new THREE.Mesh(new THREE.BoxGeometry(.46, .04, .22), new THREE.MeshBasicMaterial({ color: '#ff5d1a' }));
    coal.position.set(-.28, 1.24, 0); g.add(coal);
    for (const sx of [-.75, .75]) {
      const stool = new THREE.Mesh(new THREE.BoxGeometry(.28, .32, .28), mat('#1f9d63'));
      stool.position.set(sx, .16, .62); g.add(stool);
    }
  } else if (typeId === 'bap') {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .2, .34, 14), METAL_MAT);
    pot.position.set(-.22, 1.22, 0); g.add(pot);
    for (let i = 0; i < 5; i++) {
      const cob = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .22, 7).rotateZ(Math.PI / 2), mat('#ffd23f'));
      cob.position.set(.26, 1.12 + (i % 2) * .06, -.16 + Math.floor(i / 2) * .14); g.add(cob);
    }
  } else if (typeId === 'traicay') {
    const cols = ['#e63946', '#ff9f1c', '#2a9d8f', '#f4d35e', '#d62828', '#8338ec'];
    for (let i = 0; i < 10; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat(cols[i % cols.length], .45));
      f.position.set(-.45 + (i % 5) * .22, 1.15 + Math.floor(i / 5) * .14, (i % 2 ? .08 : -.08)); g.add(f);
    }
  } else if (typeId === 'raucu') {
    const cols = ['#2d6a4f', '#52b788', '#e76f51', '#f4a261', '#74c69d'];
    for (let i = 0; i < 5; i++) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(.22, .16, .42), mat('#b08968'));
      crate.position.set(-.46 + i * .23, 1.14, 0); g.add(crate);
      const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(.11, 0), mat(cols[i % cols.length]));
      veg.position.set(-.46 + i * .23, 1.24, 0); g.add(veg);
    }
  }
  return g;
}

// Rush hour / shift change & weekend beach jam corridors (approximate Vũng Tàu coordinates / street names)
const BEACH_STREETS = /Hoàng Hoa Thám|Thùy Vân|Hạ Long|Trần Phú|Lê Hồng Phong/i;
const HOTSPOTS = [
  { n: 'THPT / THCS (tan học)', re: /Lê Lợi|Thống Nhất|Nguyễn An Ninh|Trương Công Định|Ba Cu/i, hrs: [[6.5, 8.0], [11.0, 12.2], [16.0, 17.5]], mult: 1.38, students: true },
  { n: 'Cảng Vietsov / Dầu khí / PTSC', re: /30 Tháng 4|Nguyễn Thái Học|Lê Lợi|Trần Phú|Ba Tháng Hai/i, hrs: [[6.5, 8.2], [11.3, 12.5], [16.5, 18.8]], mult: 1.42, students: false },
];

export class StreetLife {
  constructor(A) {
    this.A = A;
    this.root = new THREE.Group();
    this.root.name = 'phovt';
    A.scene.add(this.root);
    this.carts = new Map();
    this.signs = new Map();
    this.tk = 0;
    this.lastX = 1e9;
    this.lastZ = 1e9;
    this.status = '';
    this.jamMult = 1;
    A.G.crowd.obstacles = [];
  }

  // Called once player moves > 22m or every 1.2s
  populate(cx, cz) {
    const W = this.A.G.world;
    if (!W?.roadAt) return;
    const seenCarts = new Set(), seenSigns = new Set(), obs = [];

    // Sample nearby road cells within ~110m
    for (let dx = -90; dx <= 90; dx += 30) for (let dz = -90; dz <= 90; dz += 30) {
      const L = W.roadAt.get(W.ck(cx + dx, cz + dz));
      if (!L?.length) continue;
      for (const [r, s] of L) {
        if (!r.fine?.[s] || r.k === 'service' || r.w < 5) continue;
        const p = r.fine[s];
        const dist = Math.hypot(p[0] - cx, p[1] - cz);
        if (dist > 115 || W.height(p[0], p[1]) < .6) continue;
        const next = r.fine[Math.min(r.fine.length - 1, s + 1)];
        const prev = r.fine[Math.max(0, s - 1)];
        const tx = next[0] - prev[0], tz = next[1] - prev[1], tl = Math.hypot(tx, tz) || 1;
        const nx = -tz / tl, nz = tx / tl, a = Math.atan2(tx, tz);
        const hSeed = hash(Math.round(p[0] / 12), Math.round(p[1] / 12));

        // 1) Street vendor cart on sidewalk (offset well outside road lane)
        if (r.sw >= 1.2 && hSeed > .76) {
          const side = hash(s, r.w) > .5 ? 1 : -1;
          const off = r.w / 2 + Math.min(r.sw * .62, 1.35);
          const vx = p[0] + nx * side * off, vz = p[1] + nz * side * off;
          const key = `c_${Math.round(vx / 14)}_${Math.round(vz / 14)}`;
          if (!seenCarts.has(key) && this.carts.size < 22) {
            seenCarts.add(key);
            if (!this.carts.has(key)) {
              const tIdx = Math.floor(hash(vx, vz) * VENDOR_TYPES.length) % VENDOR_TYPES.length;
              const type = VENDOR_TYPES[tIdx].id;
              const m = makeCartMesh(type);
              m.position.set(vx, W.top(vx, vz), vz);
              m.rotation.y = a + (side > 0 ? Math.PI / 2 : -Math.PI / 2);
              this.root.add(m);
              this.carts.set(key, { x: vx, z: vz, r: .88, m, type });
            }
          }
        }

        // 2) Vietnamese traffic sign near kerb
        if (hSeed < .16 && r.w >= 6) {
          const side = hSeed < .08 ? 1 : -1;
          const off = r.w / 2 + .42;
          const sx = p[0] + nx * side * off, sz = p[1] + nz * side * off;
          const key = `s_${Math.round(sx / 18)}_${Math.round(sz / 18)}`;
          if (!seenSigns.has(key) && this.signs.size < 28) {
            seenSigns.add(key);
            if (!this.signs.has(key)) {
              const sKind = /Trường|Lê Lợi|Ba Cu|Nguyễn An Ninh/i.test(r.n || '') && hash(sx, sz) > .45
                ? 'truong'
                : SIGN_KINDS[Math.floor(hash(sz, sx) * SIGN_KINDS.length) % SIGN_KINDS.length];
              const m = makeSignMesh(sKind);
              m.position.set(sx, W.top(sx, sz), sz);
              m.rotation.y = a + (side > 0 ? Math.PI : 0);
              this.root.add(m);
              this.signs.set(key, { x: sx, z: sz, r: .36, m, kind: sKind });
            }
          }
        }
      }
    }

    // Cull far items (> 135m)
    for (const [k, o] of this.carts) {
      if (Math.hypot(o.x - cx, o.z - cz) > 135) { this.root.remove(o.m); this.carts.delete(k); }
      else obs.push({ x: o.x, z: o.z, r: o.r });
    }
    for (const [k, o] of this.signs) {
      if (Math.hypot(o.x - cx, o.z - cz) > 135) { this.root.remove(o.m); this.signs.delete(k); }
      else obs.push({ x: o.x, z: o.z, r: o.r });
    }
    this.A.G.crowd.obstacles = obs;
  }

  // Update rush hour, shift change (schools, Vietsov, PTSC) & weekend beach traffic jam intensity
  updateJam(cx, cz) {
    const G = this.A.G, W = G.world, C = G.crowd;
    if (!W || !C) return;
    const t = gameTime(), h = t.h, dow = (t.day || 0) % 7;
    const isWeekend = dow === 5 || dow === 6; // Sat/Sun
    const road = W.nearestRoad(cx, cz);
    const rName = road?.r?.n || '';
    let mult = 1, rush = (h >= 6.5 && h < 8.5) || (h >= 16.5 && h < 19.0), label = '', wantStudents = false;

    if (isWeekend && BEACH_STREETS.test(rName) && ((h >= 8 && h < 11) || (h >= 15.5 && h < 19.5))) {
      mult = 1.55; rush = true; label = `Cuối tuần đông xe ra biển (${rName})`;
    } else {
      for (const H of HOTSPOTS) {
        if (H.re.test(rName) && H.hrs.some(([a, b]) => h >= a && h < b)) {
          mult = Math.max(mult, H.mult);
          rush = true;
          label = `Giờ cao điểm: ${H.n}`;
          if (H.students) wantStudents = true;
        }
      }
    }
    this.jamMult = mult;
    this.status = label;
    C.rush = rush;
    C.busy = mult;

    // Occasionally add a student walker near school hotspots during dismissal
    if (wantStudents && C.list.length - C.locals.size < C.n + 6 && Math.random() < .25) {
      const look = studentLook();
      C.addWalker(cx, cz, this.A.cam, false);
      const last = C.list.at(-1);
      if (last && !last.local) { last.look = look; last.p?.setLook?.(look); }
    }
  }

  tick(dt) {
    if (this.A.G.room || this.A.G.perch) return;
    this.tk -= dt;
    if (this.tk > 0) return;
    this.tk = 1.1;
    const o = this.A.G.ride || this.A.me;
    if (Math.hypot(o.x - this.lastX, o.z - this.lastZ) > 22) {
      this.lastX = o.x; this.lastZ = o.z;
      this.populate(o.x, o.z);
    }
    this.updateJam(o.x, o.z);
  }
}
