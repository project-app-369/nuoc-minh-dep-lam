// Vietnamese active construction sites with animated tower cranes, concrete mixers,
// welding sparks, and helmeted workers. Shared Core module for all cities.
import * as THREE from 'three';

function makeHazardTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#e5a91a';
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#1f2328';
  for (let x = -64; x < 160; x += 32) {
    g.beginPath();
    g.moveTo(x, 64);
    g.lineTo(x + 16, 64);
    g.lineTo(x + 48, 0);
    g.lineTo(x + 32, 0);
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSignTex(title) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#164b8a';
  g.fillRect(0, 0, 256, 96);
  g.strokeStyle = '#f5c22c';
  g.lineWidth = 6;
  g.strokeRect(5, 5, 246, 86);
  g.fillStyle = '#f5c22c';
  g.font = '700 20px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('KHU VỰC THI CÔNG', 128, 38);
  g.fillStyle = '#ffffff';
  g.font = '600 16px system-ui, sans-serif';
  g.fillText(title.slice(0, 24), 128, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const CONSTRUCTION_MODELS = [
  { id: 'house3', name: 'Nhà phố đang xây (3–4 tầng)', desc: 'Khung bê tông, giàn giáo, máy trộn & thợ xây' },
  { id: 'mid5', name: 'Tòa nhà đang thi công (5 tầng)', desc: 'Lưới bao che xanh, cẩu tháp nhỏ, thợ hàn & xe rùa' },
  { id: 'tower7', name: 'Cao ốc đang lên tầng (7 tầng)', desc: 'Lõi thang máy, cẩu tháp tầm cao, móc cẩu dầm thép' },
];

export class ConstructionManager {
  constructor(A, opts = {}) {
    this.A = A;
    this.W = opts.world || A?.G?.world;
    this.scene = opts.scene || A?.scene;
    this.store = opts.store || A?.store;
    this.heightAt = opts.heightAt || (this.W ? (x, z) => this.W.height(x, z) : () => 0);
    this.root = new THREE.Group();
    this.root.name = 'vn-construction-sites';
    if (this.scene) this.scene.add(this.root);

    this.sites = [];
    this.obstacles = [];
    this.t = 0;

    // Shared materials
    const hazTex = makeHazardTex();
    this.mats = {
      concrete: new THREE.MeshStandardMaterial({ color: '#a8aaad', roughness: 0.92 }),
      slab: new THREE.MeshStandardMaterial({ color: '#8e9296', roughness: 0.9 }),
      brick: new THREE.MeshStandardMaterial({ color: '#b55b43', roughness: 0.88 }),
      rebar: new THREE.MeshStandardMaterial({ color: '#454a52', roughness: 0.55, metalness: 0.72 }),
      scaffold: new THREE.MeshStandardMaterial({ color: '#6b757d', roughness: 0.5, metalness: 0.65 }),
      net: new THREE.MeshStandardMaterial({ color: '#2b8a78', roughness: 0.85, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }),
      fence: new THREE.MeshStandardMaterial({ color: '#245d9c', roughness: 0.65, metalness: 0.2 }),
      hazard: new THREE.MeshStandardMaterial({ map: hazTex, roughness: 0.7 }),
      craneYellow: new THREE.MeshStandardMaterial({ color: '#e8a317', roughness: 0.45, metalness: 0.25 }),
      craneDark: new THREE.MeshStandardMaterial({ color: '#2d3136', roughness: 0.5, metalness: 0.6 }),
      cable: new THREE.MeshBasicMaterial({ color: '#22252a' }),
      cabinGlass: new THREE.MeshStandardMaterial({ color: '#78b4d8', roughness: 0.18, metalness: 0.35 }),
      sand: new THREE.MeshStandardMaterial({ color: '#cdb07e', roughness: 0.96 }),
      mixerOrange: new THREE.MeshStandardMaterial({ color: '#df6b1f', roughness: 0.5, metalness: 0.25 }),
      vestOrange: new THREE.MeshStandardMaterial({ color: '#f36a1d', roughness: 0.7 }),
      vestLime: new THREE.MeshStandardMaterial({ color: '#b8db2b', roughness: 0.7 }),
      helmetYellow: new THREE.MeshStandardMaterial({ color: '#f5c22c', roughness: 0.4 }),
      helmetWhite: new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.4 }),
      skin: new THREE.MeshStandardMaterial({ color: '#d7a178', roughness: 0.75 }),
      pants: new THREE.MeshStandardMaterial({ color: '#2f455c', roughness: 0.85 }),
      spark: new THREE.MeshBasicMaterial({ color: '#ffd97a' }),
      beacon: new THREE.MeshStandardMaterial({ color: '#ff7b00', emissive: '#ff6600', emissiveIntensity: 1.4, roughness: 0.3 }),
    };

    const specs = opts.sites || [];
    for (const spec of specs) {
      this.addSite(spec);
    }
  }

  _safePosition(sx, sz, halfSpan) {
    const W = this.W;
    let x = sx, z = sz;
    if (W?.nearestRoad) {
      const nr = W.nearestRoad(x, z);
      if (nr && nr.r) {
        const minClear = (nr.r.w || 8) * 0.5 + halfSpan + 3.2;
        const dx = x - nr.x, dz = z - nr.z;
        const dist = Math.hypot(dx, dz);
        if (dist < minClear) {
          const nx = dist > 0.01 ? dx / dist : Math.cos(nr.a || 0);
          const nz = dist > 0.01 ? dz / dist : Math.sin(nr.a || 0);
          x = nr.x + nx * minClear;
          z = nr.z + nz * minClear;
        }
      }
    }
    if (W?.inWater?.(x, z)) return null;
    return { x, z };
  }

  addSite(spec) {
    const kind = spec.kind || 'mid5';
    const w = spec.w || (kind === 'tower7' ? 14 : kind === 'mid5' ? 11.5 : 8.5);
    const d = spec.d || (kind === 'tower7' ? 12 : kind === 'mid5' ? 10 : 9);
    const floors = spec.floors || (kind === 'tower7' ? 7 : kind === 'mid5' ? 5 : 3);
    const halfSpan = Math.max(w, d) * 0.5 + 3.5;

    const pos = this._safePosition(spec.x, spec.z, halfSpan);
    if (!pos) return null;

    const { x, z } = pos;
    const y = this.heightAt(x, z);
    const grp = new THREE.Group();
    grp.name = `site-${spec.id || this.sites.length}`;
    grp.position.set(x, y, z);
    grp.rotation.y = spec.a || 0;

    // 1. Concrete pad + deep skirt so sloped Da Lat terrain never shows gaps
    const padW = w + 5.5, padD = d + 5.5;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(padW, 3.2, padD), this.mats.slab);
    pad.position.y = -1.52;
    pad.receiveShadow = true;
    grp.add(pad);

    // 2. Perimeter corrugated fence + hazard stripe + sign
    const fenceH = 1.9;
    const fenceSegments = [
      [0, -padD / 2, padW, 0.14, 0],
      [0, padD / 2, padW, 0.14, 0],
      [-padW / 2, 0, 0.14, padD, 0],
      [padW / 2, 0, 0.14, padD, 0],
    ];
    for (const [fx, fz, fw, fd] of fenceSegments) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(fw, fenceH, fd), this.mats.fence);
      m.position.set(fx, fenceH * 0.5, fz);
      m.castShadow = true;
      grp.add(m);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.04, 0.24, fd + 0.04), this.mats.hazard);
      stripe.position.set(fx, 0.28, fz);
      grp.add(stripe);
    }

    const signMat = new THREE.MeshBasicMaterial({ map: makeSignTex(spec.name || 'Công trình mới') });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.05), signMat);
    sign.position.set(0, 1.35, padD / 2 + 0.11);
    grp.add(sign);

    // 3. Multi-floor concrete skeleton, partial brick walls, rebar & scaffolding
    const floorH = 3.1;
    const colGeo = new THREE.BoxGeometry(0.42, floorH, 0.42);
    const rebarGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.35, 5);
    const slabGeo = new THREE.BoxGeometry(w, 0.26, d);

    for (let f = 0; f < floors; f++) {
      const fy = f * floorH;
      const slab = new THREE.Mesh(slabGeo, this.mats.concrete);
      slab.position.y = fy + 0.13;
      slab.castShadow = true;
      slab.receiveShadow = true;
      grp.add(slab);

      // Columns
      const xs = [-w / 2 + 0.35, 0, w / 2 - 0.35];
      const zs = [-d / 2 + 0.35, d / 2 - 0.35];
      for (const cx of xs) {
        for (const cz of zs) {
          const col = new THREE.Mesh(colGeo, this.mats.concrete);
          col.position.set(cx, fy + floorH * 0.5, cz);
          col.castShadow = true;
          grp.add(col);
          if (f === floors - 1) {
            const rb = new THREE.Mesh(rebarGeo, this.mats.rebar);
            rb.position.set(cx, fy + floorH + 0.55, cz);
            grp.add(rb);
          }
        }
      }

      // Partial brick infill on lower 60% of floors
      if (f < Math.ceil(floors * 0.65)) {
        const wallH = f === 0 ? floorH - 0.3 : (floorH - 0.3) * 0.65;
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(w - 0.9, wallH, 0.22), this.mats.brick);
        backWall.position.set(0, fy + wallH * 0.5 + 0.2, -d / 2 + 0.35);
        backWall.castShadow = true;
        grp.add(backWall);
      }
    }

    // Top unfinished roof slab & elevator core for tower7
    if (kind === 'tower7') {
      const core = new THREE.Mesh(new THREE.BoxGeometry(3.2, floors * floorH + 2.4, 3.0), this.mats.slab);
      core.position.set(0, (floors * floorH + 2.4) * 0.5, 0);
      core.castShadow = true;
      grp.add(core);
    }

    // Scaffolding + green safety netting on front & sides
    const scafH = floors * floorH;
    const postGeo = new THREE.CylinderGeometry(0.045, 0.045, scafH, 6);
    for (let px = -w / 2 - 0.5; px <= w / 2 + 0.55; px += 2.2) {
      for (const pz of [-d / 2 - 0.55, d / 2 + 0.55]) {
        const post = new THREE.Mesh(postGeo, this.mats.scaffold);
        post.position.set(px, scafH * 0.5, pz);
        grp.add(post);
      }
    }
    const netFront = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.1, scafH * 0.82), this.mats.net);
    netFront.position.set(0, scafH * 0.45, d / 2 + 0.58);
    grp.add(netFront);
    const netSide = new THREE.Mesh(new THREE.PlaneGeometry(d + 1.1, scafH * 0.82), this.mats.net);
    netSide.rotation.y = Math.PI * 0.5;
    netSide.position.set(w / 2 + 0.58, scafH * 0.45, 0);
    grp.add(netSide);

    // 4. Tower Crane (animated jib, trolley, cable, swinging load)
    let crane = null;
    if (spec.crane !== false) {
      const mastH = scafH + (kind === 'tower7' ? 10 : 7.5);
      const jibLen = kind === 'tower7' ? 17 : 13.5;
      const craneRoot = new THREE.Group();
      craneRoot.position.set(w * 0.35 + 1.6, 0, -d * 0.25);

      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.15, mastH, 1.15), this.mats.craneYellow);
      mast.position.y = mastH * 0.5;
      mast.castShadow = true;
      craneRoot.add(mast);

      const slew = new THREE.Group();
      slew.position.y = mastH;
      craneRoot.add(slew);

      // Cabin
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.5), this.mats.cabinGlass);
      cabin.position.set(0.9, 0.8, 0.6);
      slew.add(cabin);

      // Main jib + counter-jib + peak
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.4, 4), this.mats.craneYellow);
      peak.position.y = 2.1;
      peak.rotation.y = Math.PI * 0.25;
      slew.add(peak);

      const jib = new THREE.Mesh(new THREE.BoxGeometry(jibLen, 0.72, 0.78), this.mats.craneYellow);
      jib.position.set(jibLen * 0.5 - 0.5, 0.55, 0);
      jib.castShadow = true;
      slew.add(jib);

      const counterJib = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 0.78), this.mats.craneYellow);
      counterJib.position.set(-2.9, 0.55, 0);
      slew.add(counterJib);

      const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 1.3), this.mats.concrete);
      counterWeight.position.set(-4.6, 0.45, 0);
      slew.add(counterWeight);

      // Beacon light at crane peak
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), this.mats.beacon);
      beacon.position.y = 3.9;
      slew.add(beacon);

      // Moving trolley + cable + hook + load
      const trolley = new THREE.Group();
      trolley.position.set(jibLen * 0.55, 0.1, 0);
      const trolleyBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.95), this.mats.craneDark);
      trolley.add(trolleyBox);

      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), this.mats.cable);
      cable.position.y = -0.5;
      trolley.add(cable);

      const hookGrp = new THREE.Group();
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), this.mats.craneDark);
      hookGrp.add(hook);
      const load = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.75), this.mats.rebar);
      load.position.y = -0.75;
      load.castShadow = true;
      hookGrp.add(load);
      trolley.add(hookGrp);

      slew.add(trolley);
      grp.add(craneRoot);

      crane = {
        slew, trolley, cable, hookGrp, beacon,
        jibLen, mastH,
        baseAngle: spec.craneAngle || 0.4,
        phase: Math.random() * Math.PI * 2,
      };
    }

    // 5. Rotating concrete mixer + sand pile
    const sandPile = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.05, 10), this.mats.sand);
    sandPile.position.set(-w * 0.35 - 1.2, 0.52, d * 0.3 + 1.0);
    grp.add(sandPile);

    const mixerGrp = new THREE.Group();
    mixerGrp.position.set(-w * 0.25, 0.05, d * 0.5 + 1.6);
    const mixerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.85), this.mats.craneDark);
    mixerFrame.position.y = 0.35;
    mixerGrp.add(mixerFrame);
    const drumPivot = new THREE.Group();
    drumPivot.position.set(0, 0.95, 0);
    drumPivot.rotation.z = 0.45;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.05, 10), this.mats.mixerOrange);
    drum.castShadow = true;
    drumPivot.add(drum);
    mixerGrp.add(drumPivot);
    grp.add(mixerGrp);

    // 6. Animated construction workers (hammering, welding sparks, walking)
    const workers = [];
    const spawnWorker = (wx, wy, wz, role, vestMat, helmetMat) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), this.mats.pants);
      legL.position.set(-0.11, 0.36, 0);
      const legR = legL.clone(); legR.position.x = 0.11;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.26), vestMat);
      torso.position.y = 1.02;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), this.mats.skin);
      head.position.y = 1.48;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.185, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
      helmet.position.y = 1.52;
      const armR = new THREE.Group();
      armR.position.set(0.29, 1.25, 0);
      const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), vestMat);
      armMesh.position.y = -0.22;
      armR.add(armMesh);
      wg.add(legL, legR, torso, head, helmet, armR);

      let spark = null;
      if (role === 'weld') {
        spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), this.mats.spark);
        spark.position.set(0.32, 1.05, 0.45);
        spark.visible = false;
        wg.add(spark);
      }

      grp.add(wg);
      workers.push({
        wg, armR, legL, legR, spark,
        role, baseX: wx, baseZ: wz,
        phase: Math.random() * Math.PI * 2,
      });
    };

    spawnWorker(-w * 0.2, 0.12, d * 0.5 + 1.1, 'patrol', this.mats.vestOrange, this.mats.helmetYellow);
    spawnWorker(w * 0.22, floorH + 0.26, d * 0.3, 'hammer', this.mats.vestLime, this.mats.helmetWhite);
    spawnWorker(-w * 0.25, Math.min(2, floors - 1) * floorH + 0.26, d * 0.35, 'weld', this.mats.vestOrange, this.mats.helmetYellow);

    this.root.add(grp);
    this.sites.push({
      id: spec.id,
      x, y, z,
      grp,
      crane,
      drum,
      workers,
    });
    this.obstacles.push({ x, z, r: Math.max(padW, padD) * 0.52 });
    return grp;
  }

  getObstacles() {
    return this.obstacles;
  }

  tick(dt) {
    if (!this.sites.length) return;
    this.t += dt;
    const me = this.A?.me;
    const noFlash = !!this.store?.get?.('noflash', false);

    for (const s of this.sites) {
      let d2 = 0;
      if (me) {
        const dx = s.x - me.x, dz = s.z - me.z;
        d2 = dx * dx + dz * dz;
        if (d2 > 600 * 600) continue;
      }

      // 1. Tower crane slew, trolley, cable & load swing (visible across skyline up to 600m)
      if (s.crane) {
        const c = s.crane;
        const p = this.t * 0.24 + c.phase;
        c.slew.rotation.y = c.baseAngle + Math.sin(p) * 0.85;
        const tPos = c.jibLen * (0.48 + 0.26 * Math.sin(p * 1.4));
        c.trolley.position.x = tPos;
        const dropLen = 4.5 + 4.0 * (0.5 + 0.5 * Math.cos(p * 1.9));
        c.cable.scale.y = dropLen;
        c.cable.position.y = -dropLen * 0.5;
        c.hookGrp.position.y = -dropLen;
        c.hookGrp.rotation.z = Math.sin(this.t * 1.7 + c.phase) * 0.08;
        c.beacon.visible = noFlash ? true : (Math.sin(this.t * 4.5 + c.phase) > 0);
      }

      if (me && d2 > 240 * 240) continue;

      // 2. Concrete mixer drum spin
      if (s.drum) s.drum.rotation.y += dt * 3.2;

      // 3. Workers animation
      for (const w of s.workers) {
        const wt = this.t + w.phase;
        if (w.role === 'hammer') {
          w.armR.rotation.x = -0.7 + Math.sin(wt * 6.5) * 0.65;
        } else if (w.role === 'weld') {
          w.armR.rotation.x = -0.95 + Math.sin(wt * 2.2) * 0.08;
          if (w.spark) {
            const on = !noFlash && Math.sin(wt * 23) > 0.55 && Math.sin(wt * 3.1) > -0.2;
            w.spark.visible = on;
            if (on) {
              const sc = 0.65 + (Math.sin(wt * 47) * 0.5 + 0.5) * 0.7;
              w.spark.scale.setScalar(sc);
            }
          }
        } else if (w.role === 'patrol') {
          const walk = Math.sin(wt * 0.7);
          w.wg.position.x = w.baseX + walk * 2.2;
          w.wg.rotation.y = Math.cos(wt * 0.7) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          const stride = Math.sin(wt * 5.2) * 0.35;
          w.legL.rotation.x = stride;
          w.legR.rotation.x = -stride;
          w.armR.rotation.x = -stride * 0.8;
        }
      }
    }
  }
}
