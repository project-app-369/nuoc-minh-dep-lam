// Da Lat signature experiences (Stage 4):
// 1. Horse-drawn tourist carriage (xe ngựa) looping along Tran Quoc Toan lakeside road (25.000 đ/ride).
// 2. Vintage steam train coach seating at Ga Da Lat (1056, -11) with whistle trigger.
// 3. 3D 05:00 Cloud-Hunting Scenic Mode (Đồi Đa Phú / Đồi Thiên Phúc Đức / Đồi chè Cầu Đất)
//    with drifting cloud sea, sunrise tint, photo scoring (+25.000 đ) & quest hook.
import * as THREE from 'three';

const CLOUD_CSS = `
#dl-cloud-ui{position:fixed;inset:0;z-index:11;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:calc(18px + var(--t)) 16px calc(22px + var(--b))}
#dl-cloud-ui[hidden]{display:none}
#dl-cloud-ui .top{align-self:center;padding:10px 18px;border-radius:14px;background:rgba(16,42,56,.78);color:#fff6df;text-align:center;backdrop-filter:blur(6px);pointer-events:auto;max-width:min(460px,92vw)}
#dl-cloud-ui .top h3{margin:0 0 2px;font:400 20px/1.2 "Dela Gothic One",sans-serif}
#dl-cloud-ui .top p{margin:0;font-size:13px;opacity:.92}
#dl-cloud-ui .bot{align-self:center;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;pointer-events:auto}
#dl-cloud-ui button{min-height:44px;padding:0 18px;border-radius:999px;border:0;font:700 14px "Be Vietnam Pro",sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}
#dl-cloud-ui .snap{background:#e59d2c;color:#182b33}
#dl-cloud-ui .next{background:rgba(16,58,74,.86);color:#fff6df;border:1px solid rgba(255,246,223,.4)}
#dl-cloud-ui .exit{background:#c8463e;color:#fff7e6}
`;

function buildHorseCarriage() {
  const g = new THREE.Group();
  const horseMat = new THREE.MeshStandardMaterial({ color: '#6b4228', roughness: 0.85 });
  const maneMat = new THREE.MeshStandardMaterial({ color: '#2b1d14', roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a4b2a', roughness: 0.8 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#285c48', roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d6a442', metalness: 0.55, roughness: 0.35 });

  // Horse (front, +Z direction)
  const horse = new THREE.Group();
  horse.position.set(0, 0, 2.35);
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 1.55), horseMat);
  hBody.position.set(0, 1.18, 0); horse.add(hBody);
  const hNeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 0.36), horseMat);
  hNeck.position.set(0, 1.62, 0.72); hNeck.rotation.x = 0.45; horse.add(hNeck);
  const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.58), horseMat);
  hHead.position.set(0, 1.92, 1.02); hHead.rotation.x = 0.25; horse.add(hHead);
  const hTail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.72, 6), maneMat);
  hTail.position.set(0, 1.02, -0.82); hTail.rotation.x = 0.28; horse.add(hTail);
  const legs = [];
  for (const [lx, lz] of [[-0.2, 0.55], [0.2, 0.55], [-0.2, -0.55], [0.2, -0.55]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.92, 6), horseMat);
    leg.position.set(lx, 0.46, lz);
    horse.add(leg);
    legs.push(leg);
  }
  g.add(horse);

  // Wooden carriage cabin (back)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 2.2), woodMat);
  cab.position.set(0, 1.08, -0.45); g.add(cab);
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 2.35, 10, 1, false, 0, Math.PI), canopyMat);
  canopy.rotation.z = Math.PI / 2; canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 1.56, -0.45); g.add(canopy);
  for (const sx of [-0.65, 0.65]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6), woodMat);
    shaft.rotation.x = Math.PI / 2; shaft.position.set(sx, 1.05, 1.35); g.add(shaft);
  }
  const wheels = [];
  for (const [wx, wz, r] of [[-0.86, -1.05, 0.56], [0.86, -1.05, 0.56], [-0.82, 0.35, 0.42], [0.82, 0.35, 0.42]]) {
    const wh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 6, 14), brassMat);
    wh.rotation.y = Math.PI / 2;
    wh.position.set(wx, r, wz);
    g.add(wh);
    wheels.push(wh);
  }
  g.userData = { legs, wheels };
  return g;
}

export function createDaLatExperiences({ root, heightAt, realMap, profile, store, sound, dlAudio, toast, addMoney, me, cam, onEvent }) {
  // ---------- 1. Horse-drawn tourist carriage looping Tran Quoc Toan lakeside ----------
  const lakeRoad = realMap.data.roads.find(r => r.n && r.n.includes('Trần Quốc Toản') && r.p.length >= 20)
    || realMap.data.roads.find(r => (r.k === 'primary' || r.k === 'secondary') && r.p.length >= 16);
  const carriagePts = [];
  if (lakeRoad) {
    for (let i = 0; i < lakeRoad.p.length; i += 2) carriagePts.push([lakeRoad.p[i], lakeRoad.p[i + 1]]);
  } else {
    carriagePts.push([-120, 260], [0, 275], [140, 240], [260, 140]);
  }
  const carriage = buildHorseCarriage();
  root.add(carriage);
  const carState = { t: 0.25, spd: 0.018, x: 0, y: 0, z: 0, a: 0, riding: false };

  // ---------- 2. Vintage Train Coach Seat at Ga Da Lat (1056, -11) ----------
  let onTrain = false;
  let trainSavedPos = null;
  function boardTrain() {
    if (onTrain) return;
    trainSavedPos = { x: me.x, y: me.y, z: me.z, a: me.a };
    onTrain = true;
    dlAudio?.playTrainWhistle?.();
    onEvent?.('visit_landmark', { id: 'ga-da-lat' });
    toast('Đã lên toa tàu cổ Ga Đà Lạt! Nghe tiếng còi tàu và ngắm nhà ga 3 chóp mái (bấm E để xuống).');
  }
  function exitTrain() {
    if (!onTrain) return;
    onTrain = false;
    if (trainSavedPos) {
      me.x = trainSavedPos.x; me.y = trainSavedPos.y; me.z = trainSavedPos.z; me.a = trainSavedPos.a;
    }
    toast('Đã xuống khỏi toa tàu cổ Ga Đà Lạt.');
  }

  // ---------- 3. 3D 05:00 Cloud-Hunting Scenic Mode ----------
  if (!document.getElementById('dl-cloud-css')) {
    const st = document.createElement('style');
    st.id = 'dl-cloud-css';
    st.textContent = CLOUD_CSS;
    document.head.append(st);
  }
  let cloudUi = document.getElementById('dl-cloud-ui');
  if (!cloudUi) {
    cloudUi = document.createElement('div');
    cloudUi.id = 'dl-cloud-ui';
    cloudUi.hidden = true;
    document.body.append(cloudUi);
  }

  // Drifting 3D cloud sea layer (visible only during Cloud-Hunting Mode)
  const cloudGroup = new THREE.Group();
  cloudGroup.visible = false;
  const puffCanvas = document.createElement('canvas');
  puffCanvas.width = 128; puffCanvas.height = 128;
  const pg = puffCanvas.getContext('2d');
  const gr = pg.createRadialGradient(64, 64, 8, 64, 64, 60);
  gr.addColorStop(0, 'rgba(255, 248, 242, 0.85)');
  gr.addColorStop(0.55, 'rgba(246, 232, 224, 0.45)');
  gr.addColorStop(1, 'rgba(240, 225, 218, 0)');
  pg.fillStyle = gr; pg.fillRect(0, 0, 128, 128);
  const puffTex = new THREE.CanvasTexture(puffCanvas);
  const puffMat = new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const puffs = [];
  for (let i = 0; i < 42; i++) {
    const ang = (i / 42) * Math.PI * 2 + (i % 3) * 0.4;
    const rad = 28 + (i % 7) * 34;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(75 + (i % 4) * 28, 48 + (i % 3) * 20), puffMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(Math.cos(ang) * rad, -8 + (i % 5) * 2.8, Math.sin(ang) * rad);
    m.userData = { x0: m.position.x, ph: i * 0.7, spd: 0.12 + (i % 4) * 0.05 };
    cloudGroup.add(m);
    puffs.push(m);
  }
  root.add(cloudGroup);

  const cloudSpots = (profile?.skySpots || []).filter(s => s.kind === 'cloudHunt' || s.kind === 'sunrise');
  let cloudMode = false;
  let cloudSpotIdx = 0;
  let cloudPhotos = Number(store.get('dalat.cloudPhotos', 0)) || 0;

  function renderCloudUI() {
    const sp = cloudSpots[cloudSpotIdx] || { n: 'Đồi Đa Phú', desc: 'Biển mây 05:00 trên cao nguyên Đà Lạt' };
    cloudUi.innerHTML = `
      <div class="top"><h3>Săn mây 05:00 · ${sp.n}</h3><p>${sp.desc} · Biển mây bồng bềnh dưới ánh bình minh Đà Lạt</p></div>
      <div class="bot">
        <button type="button" class="snap">Chụp ảnh Săn mây</button>
        <button type="button" class="next">Đổi đồi săn mây</button>
        <button type="button" class="exit">Về phố</button>
      </div>`;
  }

  cloudUi.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('exit')) { exitCloudHunt(); return; }
    if (b.classList.contains('next')) {
      cloudSpotIdx = (cloudSpotIdx + 1) % Math.max(1, cloudSpots.length);
      renderCloudUI();
      const sp = cloudSpots[cloudSpotIdx];
      if (sp) onEvent?.('sky_spot', { id: sp.id });
      return;
    }
    if (b.classList.contains('snap')) {
      cloudPhotos += 1;
      store.set('dalat.cloudPhotos', cloudPhotos);
      const score = 88 + Math.floor(Math.random() * 13);
      addMoney?.(25000);
      sound?.chime?.();
      const sp = cloudSpots[cloudSpotIdx];
      if (sp) onEvent?.('sky_spot', { id: sp.id, photo: true });
      if (!store.get('noflash', false)) {
        const fl = document.createElement('div');
        fl.style.cssText = 'position:fixed;inset:0;background:#fff7e8;opacity:0.8;z-index:99;pointer-events:none;transition:opacity 0.45s ease';
        document.body.append(fl);
        requestAnimationFrame(() => { fl.style.opacity = '0'; setTimeout(() => fl.remove(), 480); });
      }
      toast(`Ảnh Săn mây ${sp?.n || 'Đà Lạt'} đạt ${score}/100 điểm! (+25.000 đ · #nuocminhdeplam #dalat)`);
    }
  };

  function openCloudHunt(spotId) {
    if (carState.riding) exitCarriage();
    if (onTrain) exitTrain();
    const idx = cloudSpots.findIndex(s => s.id === spotId);
    if (idx >= 0) cloudSpotIdx = idx;
    cloudMode = true;
    cloudGroup.visible = true;
    const baseH = Math.max(68, heightAt(-327, -509) + 52);
    cloudGroup.position.set(-327, baseH, -509);
    renderCloudUI();
    cloudUi.hidden = false;
    const sp = cloudSpots[cloudSpotIdx];
    if (sp) onEvent?.('sky_spot', { id: sp.id });
  }
  function exitCloudHunt() {
    if (!cloudMode) return;
    cloudMode = false;
    cloudGroup.visible = false;
    cloudUi.hidden = true;
  }

  function boardCarriage() {
    const fare = 25000;
    const curMoney = store.get('tien', 0);
    if (curMoney < fare) { toast('Cần 25.000 đ để đi xe ngựa dạo quanh Hồ Xuân Hương.'); return; }
    addMoney?.(-fare);
    carState.riding = true;
    sound?.chime?.();
    toast('Đã lên xe ngựa dạo quanh Hồ Xuân Hương (-25.000 đ · bấm E để xuống xe).');
  }
  function exitCarriage() {
    if (!carState.riding) return;
    carState.riding = false;
    me.x = carState.x - Math.cos(carState.a) * 2.2;
    me.z = carState.z + Math.sin(carState.a) * 2.2;
    me.y = heightAt(me.x, me.z);
    toast('Đã xuống xe ngựa.');
  }

  let animT = 0;
  function update(dt) {
    animT += dt;
    // Advance horse carriage along Tran Quoc Toan
    if (carriagePts.length >= 2) {
      const N = carriagePts.length - 1;
      carState.t = (carState.t + carState.spd * dt) % 1;
      const fi = carState.t * N, i0 = Math.floor(fi) % N, i1 = (i0 + 1) % N, fr = fi - Math.floor(fi);
      const ax = carriagePts[i0][0], az = carriagePts[i0][1];
      const bx = carriagePts[i1][0], bz = carriagePts[i1][1];
      let dx = bx - ax, dz = bz - az; const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      carState.x = ax + (bx - ax) * fr + dz * 2.4;
      carState.z = az + (bz - az) * fr - dx * 2.4;
      carState.y = heightAt(carState.x, carState.z) + 0.25;
      carState.a = Math.atan2(dx, dz);
      carriage.position.set(carState.x, carState.y, carState.z);
      carriage.rotation.y = carState.a;
      // Animate horse legs & rotating wheels
      carriage.userData.legs.forEach((lg, idx) => {
        lg.rotation.x = Math.sin(animT * 5.2 + (idx % 2 ? Math.PI : 0)) * 0.28;
      });
      for (const wh of carriage.userData.wheels) wh.rotation.x += dt * 2.4;
      if (carState.riding) {
        me.x = carState.x - Math.sin(carState.a) * 0.6;
        me.z = carState.z - Math.cos(carState.a) * 0.6;
        me.y = carState.y + 1.1;
        me.a = carState.a;
        me.doll.root.visible = false;
      }
    }
    if (cloudMode) {
      for (const p of puffs) {
        p.position.x = p.userData.x0 + Math.sin(animT * p.userData.spd + p.userData.ph) * 26;
      }
    }
  }

  function applyCamera(camera) {
    if (cloudMode) {
      const cx = cloudGroup.position.x + Math.sin(animT * 0.08) * 32;
      const cy = cloudGroup.position.y + 22;
      const cz = cloudGroup.position.z + Math.cos(animT * 0.08) * 32;
      camera.position.set(cx, cy, cz);
      camera.lookAt(cloudGroup.position.x, cloudGroup.position.y - 6, cloudGroup.position.z);
      return true;
    }
    if (onTrain) {
      camera.position.set(1056 + Math.sin(animT * 0.12) * 4, heightAt(1056, -11) + 5.8, -11 + 8);
      camera.lookAt(1056, heightAt(1056, -11) + 6, -11);
      return true;
    }
    if (carState.riding) {
      const dist = 9.5;
      const yaw = carState.a + Math.sin(animT * 0.15) * 0.35;
      camera.position.set(carState.x - Math.sin(yaw) * dist, carState.y + 4.2, carState.z - Math.cos(yaw) * dist);
      camera.lookAt(carState.x, carState.y + 1.6, carState.z);
      return true;
    }
    return false;
  }

  function getInteractables() {
    if (carState.riding || onTrain || cloudMode) return [];
    return [
      {
        id: 'horse-carriage', x: carState.x, z: carState.z, r: 8.5,
        label: 'Đi xe ngựa quanh hồ (25.000 đ)',
        action: boardCarriage,
      },
      {
        id: 'ga-train-seat', x: 1056, z: -11, r: 16,
        label: 'Lên toa tàu cổ Ga Đà Lạt (E)',
        action: boardTrain,
      },
    ];
  }

  return {
    update, applyCamera, getInteractables,
    openCloudHunt, exitCloudHunt, exitCarriage, exitTrain,
    get isRidingCarriage() { return carState.riding; },
    get isOnTrain() { return onTrain; },
    get isCloudMode() { return cloudMode; },
    get isBusy() { return carState.riding || onTrain || cloudMode; },
  };
}
