// Core Special Events System — dùng chung cho mọi địa phương (Vũng Tàu, Đà Lạt, ...)
// Bao gồm: Đi bão sau chiến thắng thể thao, Lễ Giáng Sinh ở nhà thờ, Tết Nguyên Đán,
// và các sự kiện đặc trưng từng địa phương (Lễ hội Ẩm thực Bãi Sau, Concert Tam Thắng, Concert Đà Lạt, Lễ hội Hoa Đà Lạt).
import * as THREE from 'three';

export const NATIONAL_EVENTS = [
  { id: 'di_bao', n: 'Đi bão chiến thắng', desc: 'Cờ đỏ sao vàng, kèn trống, pháo giấy mừng chiến thắng thể thao' },
  { id: 'giang_sinh', n: 'Lễ Giáng Sinh ở Nhà thờ', desc: 'Tuyết rơi nhẹ, cây thông Noel phát sáng và ánh đèn ấm tại nhà thờ' },
  { id: 'tet', n: 'Tết Nguyên Đán', desc: 'Hoa mai, hoa đào, đèn lồng đỏ rực rỡ đón năm mới' },
];

export const CITY_EVENTS = {
  vungtau: [
    { id: 'vt_am_thuc', n: 'Lễ hội Ẩm thực Bãi Sau', desc: 'Gian hàng ẩm thực rực rỡ ánh đèn tại Công viên Bãi Sau' },
    { id: 'vt_concert', n: 'Concert & Pháo hoa Tam Thắng', desc: 'Sân khấu âm nhạc & pháo hoa rực sáng tại Tháp Tam Thắng' },
  ],
  dalat: [
    { id: 'dl_concert', n: 'Concert Quảng trường Lâm Viên', desc: 'Sân khấu ánh sáng & đại nhạc hội tại Quảng trường Lâm Viên' },
    { id: 'dl_hoa', n: 'Lễ hội Hoa Đà Lạt', desc: 'Thảm hoa rực rỡ và cánh hoa bay quanh Hồ Xuân Hương' },
  ],
};

// Tọa độ điểm tổ chức theo từng địa phương
const ANCHORS = {
  vungtau: {
    church: { x: 185, z: -260, n: 'Nhà thờ Vũng Tàu' },
    center: { x: 8, z: 60, n: 'Công viên Bãi Trước' },
    food: { x: 1450, z: 220, n: 'Công viên Bãi Sau' },
  },
  dalat: {
    church: { x: -836, z: 601, n: 'Nhà thờ Con Gà' },
    center: { x: -78, z: 318, n: 'Quảng trường Lâm Viên' },
    flower: { x: -78, z: 318, n: 'Quảng trường Lâm Viên & Hồ Xuân Hương' },
  },
};

export function eventsForCity(cityId) {
  return [...NATIONAL_EVENTS, ...(CITY_EVENTS[cityId] || [])];
}

export class SpecialEventManager {
  constructor(A) {
    this.A = A;
    this.cityId = A.cityId || 'vungtau';
    this.active = null;
    this.t = 0;
    this.root = new THREE.Group();
    this.root.name = 'vn-special-events';
    A.scene?.add(this.root);
    this._particles = null;
    this._pData = [];
    this._lights = [];
    this._shoutT = 1.5;
  }

  _ground(x, z) {
    const W = this.A.G?.world;
    return W?.height ? W.height(x, z) : 0;
  }

  _clearProps() {
    while (this.root.children.length) {
      const ch = this.root.children[0];
      this.root.remove(ch);
      ch.traverse?.(o => {
        if (o.isMesh || o.isInstancedMesh) {
          o.geometry?.dispose?.();
          if (Array.isArray(o.material)) o.material.forEach(m => m?.dispose?.());
          else o.material?.dispose?.();
        }
      });
    }
    this._particles = null;
    this._pData = [];
    this._lights = [];
  }

  _makeParticles(count, colors, size = 0.14) {
    const geo = new THREE.PlaneGeometry(size, size * 1.3);
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    const c = new THREE.Color();
    const me = this.A.me || { x: 0, y: 0, z: 0 };
    this._pData = [];
    for (let i = 0; i < count; i++) {
      c.set(colors[i % colors.length]);
      mesh.setColorAt(i, c);
      this._pData.push({
        x: me.x + (Math.random() - 0.5) * 42,
        y: (me.y || 0) + 1 + Math.random() * 14,
        z: me.z + (Math.random() - 0.5) * 42,
        vy: -(0.8 + Math.random() * 1.4),
        vx: (Math.random() - 0.5) * 0.9,
        vz: (Math.random() - 0.5) * 0.9,
        ph: Math.random() * 6.28,
      });
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.root.add(mesh);
    this._particles = mesh;
  }

  _addTree(x, z, kind = 'xmas') {
    const y = this._ground(x, z);
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.48, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.9 })
    );
    trunk.position.y = 1.1;
    grp.add(trunk);

    if (kind === 'xmas') {
      const green = new THREE.MeshStandardMaterial({ color: '#1b5e36', roughness: 0.85 });
      for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2 - i * 0.65, 3.0, 10), green);
        cone.position.y = 2.8 + i * 1.9;
        grp.add(cone);
      }
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({ color: '#ffd84d', emissive: '#ffbe2b', emissiveIntensity: 0.9 })
      );
      star.position.y = 10.6;
      grp.add(star);
      const bulbColors = ['#ff4040', '#ffd23f', '#42d4ff', '#62ff7c'];
      for (let i = 0; i < 16; i++) {
        const h = 2.4 + (i / 16) * 6.6;
        const r = 2.8 * (1 - (h - 2.4) / 8.2);
        const a = i * 1.75;
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 6, 6),
          new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] })
        );
        b.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
        grp.add(b);
      }
    } else {
      // Hoa mai vàng (Vũng Tàu) hoặc hoa đào hồng (Đà Lạt)
      const col = this.cityId === 'dalat' ? '#ff8fb1' : '#ffd23f';
      const blossomMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.7 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rr = i === 0 ? 0 : 1.5;
        const sph = new THREE.Mesh(new THREE.SphereGeometry(1.35, 8, 6), blossomMat);
        sph.position.set(Math.cos(a) * rr, 3.3 + (i % 2) * 0.7, Math.sin(a) * rr);
        grp.add(sph);
      }
      // Đèn lồng đỏ treo dưới tán
      const lanMat = new THREE.MeshStandardMaterial({ color: '#d82820', emissive: '#ff4838', emissiveIntensity: 0.5 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), lanMat);
        lan.position.set(Math.cos(a) * 1.8, 2.3, Math.sin(a) * 1.8);
        grp.add(lan);
      }
    }
    this.root.add(grp);
  }

  _addFoodStalls(cx, cz) {
    const colors = ['#d94234', '#f2a429', '#2b8a6e', '#2b6cb0'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = cx + Math.cos(a) * 14, z = cz + Math.sin(a) * 14;
      const y = this._ground(x, z);
      const st = new THREE.Group();
      st.position.set(x, y, z);
      st.rotation.y = -a + Math.PI / 2;
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.1, 2.2), new THREE.MeshStandardMaterial({ color: '#f5ead6', roughness: 0.85 }));
      base.position.y = 0.55;
      st.add(base);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.5, 4), new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.75 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.1;
      st.add(roof);
      for (const sx of [-1.7, 1.7]) for (const sz of [-0.9, 0.9]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 6), new THREE.MeshStandardMaterial({ color: '#4a3525' }));
        p.position.set(sx, 1.25, sz);
        st.add(p);
      }
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: '#ffe57f' }));
      bulb.position.set(0, 2.25, 0.9);
      st.add(bulb);
      this.root.add(st);
    }
  }

  _addConcertStage(cx, cz) {
    const y = this._ground(cx, cz);
    const st = new THREE.Group();
    st.position.set(cx, y, cz);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 1.4, 10), new THREE.MeshStandardMaterial({ color: '#1b2238', roughness: 0.7 }));
    deck.position.y = 0.7;
    st.add(deck);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(12, 5.5, 0.5), new THREE.MeshStandardMaterial({ color: '#142040', emissive: '#38bdf8', emissiveIntensity: 0.75 }));
    screen.position.set(0, 4.4, -4.2);
    st.add(screen);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ff52a8', transparent: true, opacity: 0.32, side: THREE.DoubleSide });
    for (let i = -2; i <= 2; i++) {
      const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 18, 8, 1, true), beamMat.clone());
      beam.position.set(i * 3.0, 9.5, -2.5);
      beam.rotation.x = 0.35;
      beam.rotation.z = i * 0.14;
      st.add(beam);
      this._lights.push(beam);
    }
    this.root.add(st);
  }

  _addFlowerCarpet(cx, cz) {
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
    const mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.45, 0), mat, 120);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    const palette = ['#ff7eb6', '#ffd23f', '#a78bfa', '#fb7185', '#f97316'];
    for (let i = 0; i < 120; i++) {
      const a = i * 0.45;
      const r = 6 + (i % 15) * 1.4;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      d.position.set(x, this._ground(x, z) + 0.35, z);
      d.scale.setScalar(0.75 + (i % 4) * 0.25);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
      c.set(palette[i % palette.length]);
      mesh.setColorAt(i, c);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.root.add(mesh);
  }

  trigger(id, opts = {}) {
    const A = this.A;
    const info = eventsForCity(this.cityId).find(e => e.id === id);
    if (!info) return false;

    // Nếu là Concert Tam Thắng ở Vũng Tàu → gọi thẳng Fest sân khấu thật
    if (id === 'vt_concert' && A.fest) {
      this.stop();
      const fest = typeof A.fest === 'function' ? A.fest() : A.fest;
      if (fest?.go) {
        import('../sukien.js').then(({ plan }) => {
          fest.go(plan('le', 1, (Date.now() / 1000) | 0), 0, null, true);
        }).catch(() => {});
        A.toast?.('Đang mở Concert & Pháo hoa Tháp Tam Thắng!');
        return true;
      }
    }

    // Nếu là Đi bão ở Vũng Tàu → kích hoạt G.dip.own nếu có
    if (id === 'di_bao' && A.G?.dip) {
      this.stop();
      A.G.dip.own = { k: 'bao', n: 'Việt Nam vô địch!', at: Date.now(), end: Date.now() + 180000 };
      A.G.dip.set();
      A.toast?.('Bật sự kiện: Đi bão ăn mừng chiến thắng!');
      return true;
    }

    this.stop();
    this.active = id;
    this.t = 0;
    const anc = ANCHORS[this.cityId] || ANCHORS.vungtau;
    const me = A.me || { x: 0, z: 0 };

    if (id === 'di_bao') {
      this._makeParticles(120, ['#e0281d', '#ffd61f'], 0.16);
      A.sound?.chime?.();
      A.toast?.('Việt Nam chiến thắng! Cả phố đang đi bão ăn mừng!');
    } else if (id === 'giang_sinh') {
      const p = anc.church;
      this._addTree(p.x + 12, p.z + 12, 'xmas');
      this._addTree(me.x + 6, me.z + 6, 'xmas');
      this._makeParticles(140, ['#ffffff', '#e6f5ff'], 0.11);
      A.sound?.chime?.();
      A.toast?.(`Lễ Giáng Sinh tại ${p.n}! Tuyết đang rơi nhẹ.`);
    } else if (id === 'tet') {
      const p = anc.center;
      this._addTree(p.x + 8, p.z + 8, 'tet');
      this._addTree(me.x + 5, me.z + 5, 'tet');
      this._makeParticles(110, ['#ffd23f', '#ff7eb6', '#e83b2e'], 0.14);
      A.sound?.chime?.();
      A.toast?.('Chúc Mừng Năm Mới! Hoa xuân và đèn lồng đã nở rộ.');
    } else if (id === 'vt_am_thuc') {
      const p = anc.food;
      this._addFoodStalls(p.x, p.z);
      this._makeParticles(90, ['#ffe57f', '#ff784f', '#ffd23f'], 0.13);
      A.sound?.chime?.();
      A.toast?.(`Lễ hội Ẩm thực tại ${p.n} đang mở cửa!`);
      if (opts.teleport && A.goTo) A.goTo(p.n, p.x, p.z + 18, Math.PI);
    } else if (id === 'dl_concert') {
      const p = anc.center;
      this._addConcertStage(p.x, p.z);
      this._makeParticles(100, ['#38bdf8', '#f472b6', '#facc15'], 0.15);
      A.sound?.chime?.();
      A.toast?.(`Concert tại ${p.n} đã sáng đèn!`);
      if (opts.teleport && A.goTo) A.goTo(p.n, p.x, p.z + 22, Math.PI);
    } else if (id === 'dl_hoa') {
      const p = anc.flower;
      this._addFlowerCarpet(p.x, p.z);
      this._makeParticles(140, ['#ff8fb1', '#ffd23f', '#a78bfa', '#fb7185'], 0.14);
      A.sound?.chime?.();
      A.toast?.(`Lễ hội Hoa Đà Lạt tại ${p.n} đang nở rộ!`);
      if (opts.teleport && A.goTo) A.goTo(p.n, p.x, p.z + 18, Math.PI);
    }
    return true;
  }

  stop() {
    if (!this.active && !this.root.children.length) return;
    this.active = null;
    this._clearProps();
    if (this.A.G?.dip?.own) {
      this.A.G.dip.own = null;
      this.A.G.dip.set();
    }
    const festObj = typeof this.A.fest === 'function' ? this.A.fest() : this.A.fest;
    if (festObj?.on) {
      festObj.stop();
    }
  }

  tick(dt) {
    if (!this.active) return;
    this.t += dt;
    const me = this.A.me || { x: 0, y: 0, z: 0 };

    // Cập nhật particle rơi quanh người chơi
    if (this._particles && this._pData.length) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < this._pData.length; i++) {
        const q = this._pData[i];
        q.y += q.vy * dt;
        q.x += (q.vx + Math.sin(this.t * 2.1 + q.ph) * 0.6) * dt;
        q.z += (q.vz + Math.cos(this.t * 1.8 + q.ph) * 0.6) * dt;
        if (q.y < (me.y || 0) - 0.5) {
          q.x = me.x + (Math.random() - 0.5) * 42;
          q.z = me.z + (Math.random() - 0.5) * 42;
          q.y = (me.y || 0) + 12 + Math.random() * 6;
        }
        dummy.position.set(q.x, q.y, q.z);
        dummy.rotation.set(this.t * 2 + q.ph, this.t * 1.5, q.ph);
        dummy.updateMatrix();
        this._particles.setMatrixAt(i, dummy.matrix);
      }
      this._particles.instanceMatrix.needsUpdate = true;
    }

    // Quét đèn sân khấu nếu đang có concert
    for (let i = 0; i < this._lights.length; i++) {
      this._lights[i].rotation.z = Math.sin(this.t * 2.2 + i) * 0.42;
      this._lights[i].rotation.x = 0.35 + Math.cos(this.t * 1.7 + i) * 0.18;
    }

    // NPC reo hò khi Đi bão ở Đà Lạt (khi không dùng G.dip)
    if (this.active === 'di_bao' && !this.A.G?.dip && (this._shoutT -= dt) < 0) {
      this._shoutT = 3.2;
      const list = this.A.G?.crowd?.list || [];
      for (const w of list) {
        if (w?.p && Math.hypot((w.x || 0) - me.x, (w.z || 0) - me.z) < 16) {
          w.p.emote?.('mung', 'vui');
          this.A.bubble?.(w, 'Việt Nam vô địch!');
          break;
        }
      }
    }
  }
}
