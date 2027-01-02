// Reusable Vietnamese walk-in venues & street facades (extracted & generalized from rooms.js, rooms2.js, tiem.js, tiem2.js, eats.js).
// Gives EVERY city built on Core:
// - Walk-in Traditional Market (Chợ) with customizable regional stalls & vendor dialogues
// - Walk-in Cafe (Quán Cà phê) + street facade
// - Open-front Vietnamese Eatery (Quán Ăn) with tables, stools, awning & menu ordering
// - Walk-in Shops (do: Quần áo/Đồ len, toc: Tiệm tóc, sieu: Siêu thị mini) wired straight to Shop (shop.js)
// - VenueManager handling portal rings, proximity prompts, fade transitions, and indoor walking/interaction
import * as THREE from 'three';
import { Geo, View, rgb, rng, at } from '../geo.js';
import { Person } from '../person.js';
import { icon } from '../icons.js';

const PI = Math.PI;
const Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const Sp = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

export function makeSignMesh(text, w, h, bg, fg = '#fff6df', px = 128) {
  const t = canvasTex(Math.max(128, Math.round(px * w / h)), px, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = fg; g.globalAlpha = .35; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); g.globalAlpha = 1;
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = H * .52;
    do { g.font = `700 ${s}px "Be Vietnam Pro",system-ui,sans-serif`; s *= .92; } while (g.measureText(text).width > W * .9 && s > 10);
    g.fillText(text, W / 2, H * .53);
  });
  const grp = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide });
  const front = new THREE.Mesh(geo, mat);
  front.position.z = 0.015;
  const back = new THREE.Mesh(geo, mat);
  back.position.z = -0.015;
  back.rotation.y = PI;
  grp.add(front, back);
  return grp;
}

function makeTilesTex(a, b, line = 'rgba(70,60,50,.28)', n = 4) {
  return canvasTex(256, 256, (g, W) => {
    const s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 ? a : b;
      g.fillRect(i * s, j * s, s, s);
      g.strokeStyle = line; g.lineWidth = 2;
      g.strokeRect(i * s, j * s, s, s);
    }
  });
}

function makeWoodPlankTex(a = '#8b5f3c', b = '#734b2e') {
  return canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = a; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? a : b;
      g.fillRect(0, i * 32, W, 31);
      g.fillStyle = 'rgba(30,18,10,.25)';
      g.fillRect(0, i * 32 + 30, W, 2);
    }
  });
}

function makeMirrorTex() {
  return canvasTex(128, 256, (g, w, h) => {
    const k = g.createLinearGradient(0, 0, w, h);
    k.addColorStop(0, '#dcecef'); k.addColorStop(.5, '#b7d0d6'); k.addColorStop(1, '#e8f3f4');
    g.fillStyle = k; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.moveTo(w * .1, h); g.lineTo(w * .5, 0); g.lineTo(w * .72, 0); g.lineTo(w * .32, h); g.fill();
  });
}

// Lightweight standalone indoor room with collision walls/posts (independent of Vũng Tàu's World.prototype)
class BaseRoom {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#2c241f');
    this.g = new Geo();
    this.G = new View(this.g, 0);
    this.walls = [];
    this.posts = [];
    this.people = [];
    this.spots = [];
    this.anim = [];
    this.box = [-8, 8, -10, 4];
    this.start = { x: 0, z: 2, a: PI };
    this.door = { x: 0, z: 3.3 };
    this.high = 3.6;
    this.room = true;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  }
  height() { return 0; }
  slope() { return 0; }
  addWall(ax, az, bx, bz) { this.walls.push([ax, az, bx, bz]); }
  addPost(x, z, r) { this.posts.push([x, z, r]); }
  block(x, z, w, d) {
    const hw = w / 2, hd = d / 2;
    this.walls.push([x - hw, z - hd, x + hw, z - hd], [x + hw, z - hd, x + hw, z + hd], [x + hw, z + hd, x - hw, z + hd], [x - hw, z + hd, x - hw, z - hd]);
  }
  both(a, b, c, d, col, u = 1, v = 1) {
    this.G.quad(a, b, c, d, col, u, v);
    this.G.quad(b, a, d, c, col, u, v);
  }
  shell(x0, x1, z0, z1, h, col) {
    const q = (ax, az, bx, bz) => {
      this.both([ax, 0, az], [bx, 0, bz], [bx, h, bz], [ax, h, az], col, 1, 1);
      this.addWall(ax, az, bx, bz);
    };
    q(x0, z0, x1, z0); q(x1, z0, x1, z1); q(x1, z1, x0, z1); q(x0, z1, x0, z0);
    this.box = [x0 + .35, x1 - .35, z0 + .35, z1 - .35];
  }
  floor(tex, rx, rz) {
    const [x0, x1, z0, z1] = this.box;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, rz);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0 + .8, z1 - z0 + .8).rotateX(-PI / 2),
      new THREE.MeshLambertMaterial({ map: tex })
    );
    m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    m.receiveShadow = true;
    this.scene.add(m);
  }
  light(sky = '#fff7e8', ground = '#8c7456', k = 1.65, sun = '#ffe9c6', sk = 1.1, pos = [8, 16, 10]) {
    this.scene.add(new THREE.HemisphereLight(sky, ground, k));
    const d = new THREE.DirectionalLight(sun, sk);
    d.position.set(...pos);
    this.scene.add(d);
  }
  lamp(x, y, z, c = '#ffe2b0', i = 18, r = 15) {
    const l = new THREE.PointLight(c, i, r, 1.5);
    l.position.set(x, y, z);
    this.scene.add(l);
    return l;
  }
  add(o, x, y, z, a = 0) {
    o.position.set(x, y, z);
    o.rotation.y = a;
    this.scene.add(o);
    return o;
  }
  resolve(p, r = .4) {
    p.x = clamp(p.x, this.box[0] + r, this.box[1] - r);
    p.z = clamp(p.z, this.box[2] + r, this.box[3] - r);
    for (const [x, z, pr] of this.posts) {
      const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), lim = pr + r;
      if (d < lim && d > 1e-4) { p.x = x + dx / d * lim; p.z = z + dz / d * lim; }
    }
    for (const [ax, az, bx, bz] of this.walls) {
      const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1;
      const t = clamp(((p.x - ax) * vx + (p.z - az) * vz) / l2, 0, 1);
      const qx = ax + t * vx, qz = az + t * vz;
      const dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
      if (d < r && d > 1e-4) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; }
    }
  }
  spawnPeople() {
    this.folk = [];
    for (const o of this.people) {
      const look = o.look || {
        m: o.seller ? 'nu4' : 'nam1',
        age: 'lon',
        f: o.seller ? 1 : 0,
        build: 'vua',
        ao: o.ao || (o.shop === 'do' ? 'aolen' : 'somi'),
        topC: o.topC || (o.seller ? '#2f7a5c' : '#d87a4a'),
        botC: o.botC || '#2b323c',
        hat: o.hat || '',
        scale: o.seller ? .95 : .98,
      };
      const doll = new Person(look, true);
      doll.root.position.set(o.x, 0, o.z);
      doll.root.rotation.y = o.a || 0;
      if (o.mood) doll.setMood(o.mood);
      this.scene.add(doll.root);
      this.folk.push({ ...o, p: doll, look, t: 0, ri: 0 });
    }
  }
  done() {
    const m = new THREE.Mesh(this.g.build(), this.mat);
    m.receiveShadow = true;
    this.scene.add(m);
    this.g = this.G = null;
    this.spawnPeople();
    return this;
  }
}

// ---------- 1. Walk-in Traditional Vietnamese Market ----------
export function createMarketRoom(opts = {}) {
  const id = opts.id || 'market';
  const name = opts.name || 'Chợ truyền thống';
  const R = new BaseRoom(id, name);
  const G = R.G, r = rng(opts.seed || 77);
  const post = rgb(opts.postColor || '#4f7f86');
  const wall = rgb(opts.wallColor || '#efe0bd');
  const C = ['#e4572e', '#f3a712', '#76b041', '#c8232c', '#f4d03f', '#8e4585', '#f08a24'].map(rgb);

  R.shell(-14, 14, -18, 18, 5.8, wall);
  R.floor(makeTilesTex('#b9b3a4', '#aca593', 'rgba(60,60,50,.35)', 3), 8, 10);
  R.start = { x: 0, z: 13.8, a: PI };
  R.door = { x: 0, z: 17.1 };
  R.high = 4.2;

  // Sloped corrugated market roof & steel trusses
  for (const e of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = -18 + i * 4;
      const tin = rgb(i % 4 === 2 ? '#f6eecb' : i % 2 ? '#9c4a36' : '#a8523c');
      R.both([e * 14, 5.8, z], [0, 9.2, z], [0, 9.2, z + 4], [e * 14, 5.8, z + 4], tin);
    }
  }
  for (let z = -16; z <= 16; z += 8) {
    G.box(0, 5.7, z, 28, .18, .18, 0, post);
    for (const e of [-1, 1]) {
      G.box(e * 4.8, 0, z, .28, 7.8, .28, 0, post);
      R.addPost(e * 4.8, z, .24);
    }
  }
  // Exit door frame
  G.box(0, 0, 17.85, 4.4, 3.8, .18, 0, rgb('#f8e7b0'));
  R.add(makeSignMesh('LỐI RA', 2.4, .52, '#2d5a4e'), 0, 3.1, 17.65, PI);

  const defaultStalls = [
    { kind: 'trai', name: 'TRÁI CÂY TƯƠI', item: 'duahau', price: 35000, hp: 42, say: ['Trái cây mới hái hồi sáng nè!'] },
    { kind: 'rau', name: 'RAU CỦ TƯƠI', item: 'duahau', price: 25000, hp: 32, say: ['Rau sạch xanh mướt luôn bạn ơi!'] },
    { kind: 'hoa', name: 'HOA TƯƠI', item: 'hoa', price: 40000, hp: 0, say: ['Mua bó hoa tặng người thương đi bạn!'] },
    { kind: 'ao', name: 'QUẦN ÁO · ĐỒ ẤM', shop: 'do', say: ['Mời vô thử đồ thoải mái nha!'] },
    { kind: 'an', name: 'QUẦY ẨM THỰC', item: 'banhmi', price: 25000, hp: 50, say: ['Đồ ăn nóng hổi vừa thổi vừa ăn!'] },
    { kind: 'kho', name: 'ĐẶC SẢN KHÔ', item: 'cafe', price: 25000, hp: 38, say: ['Đặc sản mua về làm quà hết sẩy!'] },
  ];
  const stalls = opts.stalls?.length ? opts.stalls : defaultStalls;

  let k = 0;
  for (const [x, f] of [[-11.2, 1], [-2.5, -1], [2.5, 1], [11.2, -1]]) {
    for (let i = 0; i < 5; i++) {
      if (Math.abs(x) < 4 && i === 2) continue;
      const z = -13 + i * 6.2;
      const st = stalls[k % stalls.length];
      const a = f * PI / 2;
      const P = (u, y, v) => [x + f * v, y, z - f * u];
      const box = (u, y, v, w, h, d, c) => { const p = P(u, y, v); G.box(p[0], p[1], p[2], w, h, d, a, c); };
      const ball = (u, y, v, s, c) => { const p = P(u, y, v); G.add(Sp(s, 7, 5), at(p[0], p[1], p[2]), c); };

      R.block(x, z, 1.7, 4, 0);
      box(0, 0, 0, 4, .75, 1.5, rgb(['#8a5a38', '#7b8d93', '#a9713f'][k % 3]));
      const sg = makeSignMesh(st.name, 3.4, .48, ['#b5322a', '#1f6fb0', '#1f7a4d', '#7d3c8c'][k % 4]);
      const sp = P(0, 2.45, 1.25);
      R.add(sg, sp[0], sp[1], sp[2], a);
      for (const u of [-1.95, 1.95]) box(u, .75, .55, .07, 2.5, .07, post);
      const aw = rgb(['#d8463a', '#2f7fb5', '#3c8d5f', '#e8a02e'][k % 4]);
      const wt = rgb('#fbf4e2');
      for (let q = 0; q < 8; q++) {
        const u = -2 + q * .5;
        R.both(P(u, 3.3, -.75), P(u + .5, 3.3, -.75), P(u + .5, 2.68, 1.25), P(u, 2.68, 1.25), q % 2 ? aw : wt);
      }

      if (st.kind === 'trai' || st.kind === 'rau') {
        for (let q = 0; q < 4; q++) {
          const u = -1.4 + q * .92;
          const col = st.kind === 'trai' ? C[(q + k) % 7] : rgb(['#4f8f3a', '#77b04a', '#d8452e', '#e8893a'][(q + k) % 4]);
          box(u, .75, .05, .82, .16, 1.2, rgb('#c89a5c'));
          for (let n = 0; n < 12; n++) ball(u + (r() - .5) * .56, .96 + (n > 7 ? .12 : 0), .05 + (r() - .5) * .8, .095, col);
        }
      } else if (st.kind === 'hoa') {
        for (let q = 0; q < 5; q++) {
          const u = -1.4 + q * .7, c = C[(q + k) % 7], p = P(u, .96, .08);
          G.add(Cy(.19, .14, .42, 8), at(...p), rgb('#5f7f8f'));
          for (let n = 0; n < 7; n++) ball(u + (r() - .5) * .36, 1.38 + r() * .25, .08 + (r() - .5) * .36, .085, n % 3 ? c : rgb('#4f8f3a'));
        }
      } else if (st.kind === 'ao') {
        box(0, 2.35, .28, 3.6, .05, .05, post);
        for (let q = 0; q < 9; q++) box(-1.6 + q * .4, 1.48, .28, .07, .82, .48, C[(q * 2 + k) % 7]);
      } else {
        for (let q = 0; q < 5; q++) box(-1.5 + q * .75, .75, 0, .62, .38, .9, rgb(q % 2 ? '#c58a55' : '#e2b98a'));
      }

      if (k % 2 === 0) {
        R.people.push({ x: x - f * 1.2, z, a, name: st.vendor || 'Cô bán hàng', seller: 1, mood: 'vui', topC: ['#4f8f6b', '#b85a4c', '#456fa3'][k % 3], ao: 'aolen', say: st.say });
      }
      R.spots.push({
        x: x + f * 1.9, z, r: 2.3,
        n: st.shop ? `Mở ${st.name}` : `Mua ${st.name} (${(st.price || 20000).toLocaleString('vi-VN')}đ)`,
        shop: st.shop || null,
        item: st.item || null,
        price: st.price || 20000,
        hp: st.hp || 0,
        say: st.say?.[0] || 'Cảm ơn bạn đã ủng hộ!',
      });
      k++;
    }
  }

  for (const e of [-1, 1]) for (const z of [-10, 0, 10]) R.lamp(e * 6.5, 4.4, z, '#ffe2b0', 22, 16);
  R.light('#fff4dc', '#9a8a6a', 1.75, '#ffe6bc', 1.35, [-10, 22, 10]);
  R.people.push(
    { x: -6.8, z: 11, a: 0, roam: [[-6.8, 12], [-6.8, -13], [6.8, -13], [6.8, 12]], ao: 'mangto', topC: '#8b4c3d' },
    { x: 6.8, z: -8, a: PI, roam: [[6.8, -13], [-6.8, -13], [-6.8, 12], [6.8, 12]], ao: 'phao', topC: '#345a78' }
  );
  return R.done();
}

// ---------- 2. Walk-in Vietnamese Cafe ----------
export function createCafeRoom(opts = {}) {
  const id = opts.id || 'cafe';
  const name = opts.name || 'Quán cà phê';
  const R = new BaseRoom(id, name);
  const G = R.G;
  const wall = rgb(opts.wall || '#e7dcc9');
  const trim = rgb(opts.trim || '#5a3921');
  const acc = rgb(opts.acc || '#2e6f56');
  const wood = rgb('#8a5a38');
  const dk = rgb('#3b2a20');

  R.shell(-7.5, 7.5, -11, 4, 4.0, wall);
  R.floor(makeWoodPlankTex(opts.floor?.[0] || '#9c6e46', opts.floor?.[1] || '#7d5536'), 4, 5);
  R.start = { x: 0, z: 2.0, a: PI };
  R.door = { x: 0, z: 3.3 };
  R.high = 3.5;

  // Ceiling beams & exit door
  R.both([-7.5, 4, -11], [7.5, 4, -11], [7.5, 4, 4], [-7.5, 4, 4], rgb('#efe4d2'));
  for (let z = -9; z < 4; z += 3) G.box(0, 3.78, z, 15, .2, .22, 0, trim);
  G.box(0, 0, 3.88, 2.4, 2.7, .14, 0, dk);
  R.add(makeSignMesh('LỐI RA', 1.5, .38, '#2d5a4e'), 0, 3.0, 3.75, PI);

  // Coffee bar counter & espresso machine
  G.box(0, 0, -8.2, 7.6, 1.05, .85, 0, acc);
  G.box(0, 1.05, -8.2, 7.9, .08, 1.05, 0, wood);
  R.block(0, -8.2, 8, 1.1);
  G.box(-2.2, 1.13, -8.2, 1.2, .56, .56, 0, rgb('#c3c9cc'));
  G.box(1.4, 1.13, -8.2, 2.2, .52, .62, 0, rgb('#d9eef2'));
  R.add(makeSignMesh(name.toUpperCase(), 4.2, .68, opts.trim || '#4b311d'), 0, 3.15, -10.82, 0);

  // Seating tables & wooden chairs
  for (const [tx, tz] of [[-4.8, -1.5], [-4.8, -5.0], [4.8, -1.5], [4.8, -5.0], [-2.0, 0.2], [2.2, -3.2]]) {
    G.box(tx, .72, tz, 1.05, .05, 1.05, 0, wood);
    G.add(Cy(.06, .08, .72, 8), at(tx, .36, tz), dk);
    R.block(tx, tz, 1.2, 1.2);
    for (const s of [-.78, .78]) G.box(tx + s, 0, tz, .38, .44, .38, 0, trim);
  }
  // Potted plants
  for (const [px, pz] of [[-6.5, 2.5], [6.5, 2.5], [-6.5, -9.8], [6.5, -9.8]]) {
    G.add(Cy(.26, .2, .45, 10), at(px, .225, pz), rgb('#a85d3c'));
    G.add(Sp(.42, 8, 6), at(px, .72, pz), rgb('#3a7a4f'));
  }

  const item = opts.item || 'cafe';
  const price = opts.price || 25000;
  R.people.push(
    { x: 0, z: -9.2, a: 0, name: opts.barista || 'Anh pha chế', seller: 1, mood: 'vui', ao: 'colo', topC: '#4a3525', say: opts.say || ['Mời bạn ly cà phê nóng giữa trời se lạnh nhé!'] },
    { x: -4.8, z: -2.3, a: 0, mood: 'vui', ao: 'aolen', topC: '#b86248' }
  );
  R.spots.push({
    x: 0, z: -6.9, r: 2.8,
    n: opts.orderLabel || `Gọi món (${price.toLocaleString('vi-VN')}đ)`,
    item, price, hp: opts.hp || 42,
    say: opts.drinkSay || 'Thơm ngon, ấm bụng quá!',
  });

  R.lamp(-3.5, 3.2, -3, '#ffd9a0', 22, 15);
  R.lamp(3.5, 3.2, -3, '#ffd9a0', 22, 15);
  R.lamp(0, 3.0, -8.2, '#ffe8be', 26, 12);
  R.light('#fff4e0', '#9c7d5c', 1.7, '#ffe7bc', .95, [6, 12, 8]);
  return R.done();
}

// ---------- 3. Walk-in Shops (do: Clothing/Sweaters, toc: Hair Salon, sieu: Minimart) ----------
export function createShopRoom(opts = {}) {
  const k = opts.k || 'do';
  const id = opts.id || `sh-${k}`;
  const name = opts.name || (k === 'do' ? 'Tiệm thời trang' : k === 'toc' ? 'Tiệm tóc' : 'Siêu thị mini');
  const R = new BaseRoom(id, name);
  const G = R.G;
  const wl = rgb(opts.wall || '#f3ead9');
  const tr = rgb(opts.trim || '#3e5c6b');
  const ac = rgb(opts.acc || '#d98a4a');
  const wood = rgb('#a9794c');
  const steel = rgb('#b9bec4');
  const dk = rgb('#2b3034');
  const many = ['#e4316b', '#0b8f9c', '#f7b118', '#25399a', '#1f9d63', '#e8703a', '#9447a8', '#8fbf4a'].map(rgb);

  const X = k === 'sieu' ? 7.5 : 6.0;
  const Z0 = k === 'toc' ? -8.5 : -10.5;
  R.shop = k;
  R.shell(-X, X, Z0, 4, 3.8, wl);
  R.floor(makeTilesTex(opts.floor?.[0] || '#eee5d5', opts.floor?.[1] || '#e0d3be', 'rgba(80,60,40,.18)', 4), 4, 5);
  R.start = { x: 0, z: 2.0, a: PI };
  R.door = { x: 0, z: 3.3 };
  R.high = 3.3;

  R.both([-X, 3.8, Z0], [X, 3.8, Z0], [X, 3.8, 4], [-X, 3.8, 4], rgb('#fbf8f0'));
  G.box(0, 0, 3.88, 2.3, 2.6, .14, 0, dk);
  R.add(makeSignMesh('LỐI RA', 1.5, .36, '#2d5a4e'), 0, 2.95, 3.74, PI);
  R.add(makeSignMesh(name.toUpperCase(), 4.2, .65, opts.trim || '#3e5c6b'), 0, 3.05, Z0 + .12, 0);

  // Cashier counter
  G.box(0, 0, Z0 + 1.5, 2.8, 1.0, .72, 0, tr);
  G.box(0, 1.0, Z0 + 1.5, 3.0, .06, .88, 0, wood);
  R.block(0, Z0 + 1.5, 3.1, .95);

  if (k === 'do') {
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = e * (X - .6), z = .8 - i * 3.0;
      G.box(x, 1.35, z, .06, .06, 2.4, 0, steel);
      for (let q = 0; q < 10; q++) G.box(x, .55, z - 1.05 + q * .23, .45, .78, .08, 0, many[(q + i * 3) % many.length]);
      R.block(x, z, .7, 2.5);
    }
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), new THREE.MeshLambertMaterial({ map: makeMirrorTex() }));
    R.add(mirror, -X + .14, 1.25, -7.2, PI / 2);
    R.people.push({ x: 0, z: Z0 + .75, a: 0, name: opts.seller || 'Cô chủ tiệm', seller: 1, shop: 'do', mood: 'vui', ao: 'aolen', topC: '#a84e62', say: ['Mời vào thử đồ ấm phố núi thoải mái nha!'] });
    R.spots.push({ x: 0, z: Z0 + 2.8, r: 2.6, n: 'Mở tủ đồ & thử trang phục', shop: 'do' });
  } else if (k === 'toc') {
    for (let i = 0; i < 3; i++) {
      const z = .2 - i * 2.5, x = -X + .3;
      G.box(x, .78, z, .48, .06, 1.6, 0, wood);
      R.add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.25), new THREE.MeshLambertMaterial({ map: makeMirrorTex() })), x - .12, 1.68, z, PI / 2);
      G.box(x + 1.2, .45, z, .52, .14, .52, 0, i % 2 ? ac : tr);
      G.box(x + 1.44, .65, z, .1, .6, .5, 0, i % 2 ? ac : tr);
      R.block(x + .5, z, 1.6, 1.6);
    }
    R.people.push({ x: 2.0, z: -2.2, a: -1.3, name: opts.seller || 'Thợ tóc', seller: 1, shop: 'toc', mood: 'vui', ao: 'colo', topC: '#2b323d', say: ['Vào ngồi ghế chọn kiểu tóc mới nha bạn!'] });
    R.spots.push({ x: -X + 2.2, z: -2.3, r: 2.6, n: 'Chọn kiểu tóc mới', shop: 'toc' });
  } else {
    for (const x of [-3.4, 0.2, 3.8]) {
      G.box(x, 0, -4.6, .88, 1.7, 5.2, 0, rgb('#f4f1ea'));
      for (let q = 0; q < 14; q++) G.box(x + (q % 2 ? .32 : -.32), .45 + (q % 3) * .45, -6.7 + q * .34, .22, .24, .22, 0, many[q % many.length]);
      R.block(x, -4.6, 1.0, 5.3);
    }
    R.people.push({ x: 0, z: Z0 + .75, a: 0, name: opts.seller || 'Thu ngân', seller: 1, shop: 'sieu', mood: 'vui', ao: 'somi', topC: '#1f7a5c', say: ['Xin chào! Đồ ăn vặt, nón, kính đều có đủ nha!'] });
    R.spots.push({ x: 0, z: Z0 + 2.8, r: 2.6, n: 'Mua phụ kiện & đồ dùng', shop: 'sieu' });
  }

  R.lamp(-2.6, 3.2, -1, '#fff1d6', 20, 14);
  R.lamp(2.6, 3.2, -5.5, '#fff1d6', 20, 14);
  R.light('#fffaf0', '#b7a894', 1.85, '#fff3dc', 1.05, [8, 14, 6]);
  return R.done();
}

// ---------- 4. Street Facades (Cafe / Eatery / Shop Exteriors) ----------
function makeAwning(w, d, colA, colB = '#fbf4e2') {
  const g = new THREE.Group();
  const n = Math.max(4, Math.round(w * 2));
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(Bx(sw, .07, d), new THREE.MeshLambertMaterial({ color: i % 2 ? colA : colB }));
    m.position.set(-w / 2 + (i + .5) * sw, 0, 0);
    m.castShadow = true;
    g.add(m);
  }
  g.rotation.x = .28;
  return g;
}

export function createShopExterior(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w || 7.2, h = opts.h || 4.8, d = opts.d || 5.6;
  const wall = new THREE.Mesh(Bx(w, h + 1.8, d), new THREE.MeshLambertMaterial({ color: opts.wall || '#f2e3c8' }));
  wall.position.y = (h - 1.8) / 2; wall.castShadow = wall.receiveShadow = true; g.add(wall);
  const roof = new THREE.Mesh(Bx(w + .4, .35, d + .4), new THREE.MeshLambertMaterial({ color: opts.trim || '#3e5c6b' }));
  roof.position.y = h + .12; g.add(roof);
  const door = new THREE.Mesh(Bx(2.1, 2.55, .12), new THREE.MeshBasicMaterial({ color: '#d7edf2' }));
  door.position.set(0, 1.28, d / 2 + .04); g.add(door);
  const frame = new THREE.Mesh(Bx(2.35, 2.75, .09), new THREE.MeshLambertMaterial({ color: '#2b3034' }));
  frame.position.set(0, 1.38, d / 2 + .01); g.add(frame);
  const awn = makeAwning(w * .94, 1.6, opts.acc || '#c84b3a');
  awn.position.set(0, 3.05, d / 2 + .78); g.add(awn);
  const sg = makeSignMesh(opts.name || 'CỬA HÀNG', w * .86, .82, opts.trim || '#3e5c6b');
  sg.position.set(0, 3.92, d / 2 + .08); g.add(sg);

  if (opts.k === 'toc') {
    const pole = new THREE.Mesh(Cy(.09, .09, .78, 10), new THREE.MeshBasicMaterial({ color: '#d8342b' }));
    pole.position.set(w / 2 - .35, 2.1, d / 2 + .22); g.add(pole);
  }
  return g;
}

export function createCafeExterior(opts = {}) {
  const g = createShopExterior({ ...opts, acc: opts.acc || '#2e6f56', trim: opts.trim || '#4b311d' });
  const d = opts.d || 5.6;
  for (const tx of [-1.9, 1.9]) {
    const top = new THREE.Mesh(Cy(.42, .42, .05, 12), new THREE.MeshLambertMaterial({ color: '#8a5a38' }));
    top.position.set(tx, .64, d / 2 + 1.45); g.add(top);
    const leg = new THREE.Mesh(Cy(.04, .05, .64, 6), new THREE.MeshLambertMaterial({ color: '#2b3034' }));
    leg.position.set(tx, .32, d / 2 + 1.45); g.add(leg);
    for (const s of [-.56, .56]) {
      const st = new THREE.Mesh(Bx(.28, .34, .28), new THREE.MeshLambertMaterial({ color: '#a05d38' }));
      st.position.set(tx + s, .17, d / 2 + 1.45); g.add(st);
    }
  }
  return g;
}

export function createEateryExterior(opts = {}) {
  const g = new THREE.Group();
  const w = opts.w || 6.4, h = opts.h || 4.0, d = opts.d || 4.4;
  const body = new THREE.Mesh(Bx(w, h + 1.6, d), new THREE.MeshLambertMaterial({ color: opts.wall || '#f5e6c8' }));
  body.position.y = (h - 1.6) / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const awn = makeAwning(w * .98, 2.0, opts.acc || '#d8452e');
  awn.position.set(0, 2.75, d / 2 + .95); g.add(awn);
  const sg = makeSignMesh(opts.name || 'QUÁN ĂN', w * .9, .8, opts.trim || '#a83226');
  sg.position.set(0, 3.55, d / 2 + .08); g.add(sg);
  // Glass food counter + plastic stools outside
  const counter = new THREE.Mesh(Bx(2.2, 1.0, .65), new THREE.MeshLambertMaterial({ color: '#8a5a38' }));
  counter.position.set(-1.3, .5, d / 2 + .4); g.add(counter);
  const glass = new THREE.Mesh(Bx(2.0, .55, .48), new THREE.MeshLambertMaterial({ color: '#d7edf2', transparent: true, opacity: .6 }));
  glass.position.set(-1.3, 1.25, d / 2 + .4); g.add(glass);
  for (const tx of [.9, 2.2]) {
    const tbl = new THREE.Mesh(Bx(.72, .04, .56), new THREE.MeshLambertMaterial({ color: '#1f6fb0' }));
    tbl.position.set(tx, .46, d / 2 + 1.35); g.add(tbl);
    for (const s of [-.42, .42]) {
      const stool = new THREE.Mesh(Bx(.26, .3, .26), new THREE.MeshLambertMaterial({ color: s > 0 ? '#d8342b' : '#1f6fb0' }));
      stool.position.set(tx + s, .15, d / 2 + 1.35); g.add(stool);
    }
  }
  return g;
}

// Glowing portal ground ring for walk-in doors
function makePortalRing(color = '#ffd27a') {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(.95, 1.3, 24).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .78, side: THREE.DoubleSide })
  );
  return m;
}

/**
 * VenueManager: registers outdoor eateries, walk-in cafes, markets & shops for any locality.
 * Provides offer() proximity prompt, smooth enter()/exit() transitions, and tick() for indoor rooms.
 */
export class VenueManager {
  constructor(A, opts = {}) {
    this.A = A;
    this.venues = new Map();
    this.rooms = new Map();
    this.root = new THREE.Group();
    this.root.name = opts.name || 'vn-venues';
    A.scene.add(this.root);
    this.heightAt = opts.heightAt || ((x, z) => A.G.world?.top?.(x, z) ?? A.G.world?.height?.(x, z) ?? 0);
    this.rings = [];

    for (const v of opts.list || []) this.register(v);
  }

  register(v) {
    const y = this.heightAt(v.x, v.z);
    const a = v.a || 0;
    const ext = v.mesh ? v.mesh
      : v.kind === 'cafe' ? createCafeExterior(v)
      : v.kind === 'eatery' ? createEateryExterior(v)
      : v.kind === 'shop' ? createShopExterior(v)
      : null;
    if (ext) {
      ext.position.set(v.x, y, v.z);
      ext.rotation.y = a;
      this.root.add(ext);
    }

    const dist = v.doorDist ?? (v.kind === 'market' ? 0 : (v.d || 5.2) / 2 + 2.2);
    const dx = v.doorX ?? (v.x + Math.sin(a) * dist);
    const dz = v.doorZ ?? (v.z + Math.cos(a) * dist);
    const dy = this.heightAt(dx, dz);

    const ring = makePortalRing(v.kind === 'market' ? '#ffe082' : v.kind === 'shop' ? '#9be7ff' : '#ffd2a1');
    ring.position.set(dx, dy + .12, dz);
    this.root.add(ring);
    this.rings.push(ring);

    const rec = { ...v, dx, dy, dz, y };
    this.venues.set(v.id, rec);
  }

  getRoom(v) {
    if (!this.rooms.has(v.id)) {
      const r = v.buildRoom ? v.buildRoom(v)
        : v.kind === 'market' ? createMarketRoom(v)
        : v.kind === 'cafe' ? createCafeRoom(v)
        : v.kind === 'shop' ? createShopRoom(v)
        : null;
      if (r) this.rooms.set(v.id, r);
    }
    return this.rooms.get(v.id);
  }

  enter(id) {
    const v = this.venues.get(id);
    if (!v || v.kind === 'eatery') return false;
    const R = this.getRoom(v);
    if (!R) return false;
    const A = this.A, G = A.G, me = A.me;
    if (G.ride) { A.toast('Xuống xe trước khi vào bên trong nhé'); return false; }
    G.back = { x: me.x, y: me.y, z: me.z, a: me.a };
    G.room = R;
    G.folk = R.folk || [];
    me.x = R.start.x; me.z = R.start.z; me.y = 0; me.a = R.start.a; me.v = 0;
    A.cam.yaw = R.start.a;
    R.scene.add(me.doll.root);
    if (A.camera) {
      const dist = 2.8;
      const cx = clamp(me.x - Math.sin(me.a) * dist, R.box[0] + .5, R.box[1] - .5);
      const cz = clamp(me.z - Math.cos(me.a) * dist, R.box[2] + .5, R.box[3] - .5);
      A.camera.position.set(cx, 2.0, cz);
      A.camera.lookAt(me.x, 1.45, me.z);
    }
    A.sound?.chime?.();
    A.toast(`Đã vào ${v.name}`);
    return true;
  }

  exit() {
    const A = this.A, G = A.G, me = A.me;
    if (!G.room) return false;
    const b = G.back || { x: 0, z: 0, y: 0, a: 0 };
    G.room = null;
    G.folk = null;
    A.scene.add(me.doll.root);
    me.x = b.x; me.z = b.z; me.y = this.heightAt(b.x, b.z); me.a = b.a; me.v = 0;
    A.cam.yaw = b.a;
    if (A.camera) {
      A.camera.position.set(me.x - Math.sin(me.a) * 5.6, me.y + 2.6, me.z - Math.cos(me.a) * 5.6);
      A.camera.lookAt(me.x, me.y + 1.45, me.z);
    }
    A.toast('Đã ra ngoài phố');
    return true;
  }

  orderEatery(v) {
    const A = this.A, K = A.kit?.();
    if (!K) return;
    const price = v.price || 30000;
    if (K.money < price) { A.toast(`Bạn không đủ ${price.toLocaleString('vi-VN')}đ`); return; }
    K.pay(-price, `Ăn tại ${v.name}`);
    if (v.item) K.add?.(v.item);
    A.health?.()?.restore(v.hp || 50, v.say || `Thưởng thức món ngon tại ${v.name} (+${v.hp || 50}% SK)`);
    A.me.doll?.emote?.('an', 'vui');
    A.audio?.()?.sfx?.('coin');
    setTimeout(() => A.audio?.()?.sfx?.('eat'), 180);
  }

  offer() {
    const A = this.A, G = A.G, me = A.me;
    if (G.room) {
      const R = G.room;
      if (Math.hypot(me.x - R.door.x, me.z - R.door.z) < 2.2) {
        return { n: `Rời khỏi ${R.name}`, go: () => this.exit() };
      }
      for (const s of R.spots || []) {
        if (Math.hypot(me.x - s.x, me.z - s.z) < (s.r || 2.4)) {
          return {
            n: s.n,
            go: () => {
              if (s.shop) { A.shop?.()?.open?.(s.shop); return; }
              const K = A.kit?.();
              const price = s.price || 20000;
              if (K && K.money < price) { A.toast(`Bạn không đủ ${price.toLocaleString('vi-VN')}đ`); return; }
              if (K) { K.pay(-price, s.n); if (s.item) K.add?.(s.item); }
              if (s.hp) A.health?.()?.restore(s.hp, s.say || `+${s.hp}% sức khỏe`);
              else A.toast(s.say || 'Cảm ơn bạn đã ủng hộ!');
              A.me.doll?.emote?.('an', 'vui');
              A.audio?.()?.sfx?.('coin');
            },
          };
        }
      }
      return null;
    }

    if (G.ride || G.set || G.trip || G.perch) return null;
    for (const v of this.venues.values()) {
      const d = Math.hypot(me.x - v.dx, me.z - v.dz);
      if (d < (v.radius || 4.0)) {
        if (v.kind === 'eatery') {
          return { n: `${v.orderLabel || 'Gọi món'} · ${v.name} (${(v.price || 30000).toLocaleString('vi-VN')}đ)`, go: () => this.orderEatery(v) };
        }
        return { n: `Vào ${v.name}`, go: () => this.enter(v.id) };
      }
    }
    return null;
  }

  tick(dt, t) {
    const pulse = .55 + Math.sin(t * 2.8) * .25;
    for (const r of this.rings) r.material.opacity = pulse;
    const R = this.A.G.room;
    if (!R) return;
    for (const f of R.folk || []) {
      f.t += dt;
      if (f.roam?.length) {
        const tg = f.roam[f.ri % f.roam.length];
        const dx = tg[0] - f.x, dz = tg[1] - f.z, d = Math.hypot(dx, dz);
        if (d < .5) f.ri++;
        else {
          const sp = 1.2 * dt;
          f.x += dx / d * sp; f.z += dz / d * sp;
          f.a = Math.atan2(dx, dz);
          f.p.root.position.set(f.x, 0, f.z);
          f.p.root.rotation.y = f.a;
        }
        f.p.update(dt, { v: 1.2 });
      } else {
        f.p.update(dt, { v: 0 });
      }
    }
  }

  listLabels() {
    return [...this.venues.values()].map(v => ({ id: v.id, n: v.name, x: v.dx, z: v.dz, k: v.kind }));
  }
}

export { icon };
