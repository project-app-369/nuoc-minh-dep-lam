// Da Lat signature experiences (Stage 4):
// 1. Horse-drawn tourist carriage (xe ngựa) looping along Tran Quoc Toan lakeside road (25.000 đ/ride).
// 2. Vintage steam train coach seating at Ga Da Lat (978, 33) with whistle trigger.
// 3. 3D 05:00 Cloud-Hunting Scenic Mode (Đồi Đa Phú / Đồi Thiên Phúc Đức / Đồi chè Cầu Đất)
//    with drifting cloud sea, sunrise tint, photo scoring (+25.000 đ) & quest hook.
import { carried } from './core/camera.js';
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { sharedMaterial } from './models.js';
import { Person } from './person.js';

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

// Joins the lakeside road's pieces (OpenStreetMap splits it at every bridge and junction) into one closed lap around Hồ Xuân Hương.
export function lakeLap(roads) {
  const L = roads.filter(r => /Trần Quốc Toản/.test(r.n || '') && r.p?.length >= 4).map(r => { const q = []; for (let i = 0; i < r.p.length; i += 2) q.push([r.p[i], r.p[i + 1]]); return q; });
  const N = L.flat(), id = new Map(); // nodes: every point; edges: along a piece, or across a gap of a junction
  let k = 0; for (const q of L) for (const p of q) id.set(p, k++);
  const E = N.map(() => []), link = (a, b, w) => { E[a].push([b, w]); E[b].push([a, w]); }, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const q of L) for (let i = 1; i < q.length; i++) link(id.get(q[i - 1]), id.get(q[i]), d(q[i - 1], q[i]));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (const a of [L[i][0], L[i].at(-1)]) for (const b of L[j]) { const g = d(a, b); if (g < 34) link(id.get(a), id.get(b), g * 3 + 0.01); }
  const near = (x, z) => { let b = 0, m = 1e9; N.forEach((p, i) => { const g = Math.hypot(p[0] - x, p[1] - z); if (g < m) { m = g; b = i; } }); return b; };
  const path = (from, to, ban) => { // Dijkstra; few hundred points, so a plain scan is enough
    const D = N.map(() => 1e9), P = N.map(() => -1), seen = new Set(); D[from] = 0;
    for (;;) { let u = -1, m = 1e9; D.forEach((v, i) => { if (!seen.has(i) && v < m) { m = v; u = i; } }); if (u < 0) return null; if (u === to) break; seen.add(u); for (const [v, w] of E[u]) { if (ban.has(v) && v !== to) continue; if (D[u] + w < D[v]) { D[v] = D[u] + w; P[v] = u; } } }
    const out = [to]; while (out[0] !== from) out.unshift(P[out[0]]); return out;
  };
  // Corners of the lap, in order: south bank going east, up the east bank, the far end, back along the north bank, round the west end.
  const stops = [[-60, 262], [267, 157], [440, -268], [792, -974], [424, -810], [-468, 28], [-830, 160], [-744, 281]].map(p => near(...p)), out = [], used = new Set();
  if (!N.length) return [];
  for (let i = 0; i < stops.length; i++) { const q = path(stops[i], stops[(i + 1) % stops.length], used); if (!q) return []; for (const n of q.slice(0, -1)) { out.push(N[n]); used.add(n); } used.delete(stops[0]); }
  out.push(out[0]);
  return out.filter((p, i) => !i || d(p, out[i - 1]) > 0.5);
}

// An open four-wheeled carriage with a folding hood, one horse and a driver in a cone hat.
const SEAT = [0.34, 0.47, -1.12], DRIVER = [0, 0.78, 0.46];
const DRIVER_LOOK = { m: 'nam6', age: 'gia', f: 0, ao: 'somi', topC: '#5b6b4a', botC: '#2a2d33', hat: 'nonla' };
const Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), Ba = (x, y, z) => new THREE.SphereGeometry(1, 12, 9).scale(x, y, z);
const mesh = G => { const m = new THREE.Mesh(G.build(), sharedMaterial); m.castShadow = true; return m; };
const bar = (G, a, b, r0, r1, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); G.add(Cy(r1, r0, L, 9), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c); };
function buildHorseCarriage() {
  const g = new THREE.Group(), coat = rgb('#8a5632'), dark = rgb('#4a2c1a'), mane = rgb('#20160f'), hoof = rgb('#2a2420'), strap = rgb('#3a1f16'), red = rgb('#b23a2e'), cream = rgb('#f3e6c6'), gold = rgb('#d6a442'), hood = rgb('#274f43'), seatC = rgb('#a8402f'), iron = rgb('#2f3236');
  // The horse faces +Z.
  const horse = new THREE.Group(); horse.position.set(0, 0, 2.95); g.add(horse);
  const H = new Geo();
  H.add(Ba(0.3, 0.36, 0.46), at(0, 1.24, 0.38), coat).add(Ba(0.31, 0.35, 0.62), at(0, 1.22, -0.02), coat).add(Ba(0.33, 0.37, 0.42), at(0, 1.27, -0.46), coat); // chest, barrel, rump
  bar(H, [0, 1.36, 0.58], [0, 1.94, 1.02], 0.21, 0.12, coat); // neck
  H.add(Ba(0.125, 0.16, 0.2), at(0, 1.98, 1.06), coat); bar(H, [0, 1.99, 1.1], [0, 1.72, 1.45], 0.12, 0.075, coat); H.add(Ba(0.085, 0.085, 0.1), at(0, 1.71, 1.46), dark); // skull, muzzle, nose
  for (const q of [-1, 1]) { H.add(new THREE.ConeGeometry(0.042, 0.15, 6), at(q * 0.07, 2.17, 1.0, -0.15, 0, -q * 0.15), coat).add(Ba(0.018, 0.022, 0.022), at(q * 0.108, 1.96, 1.19), mane); }
  for (let i = 0; i < 7; i++) { const k = i / 6; H.add(Bx(0.05, 0.2, 0.13), at(0, 1.52 + k * 0.58, 0.48 + k * 0.42, -0.62), mane); } // mane along the neck
  bar(H, [0, 1.42, -0.84], [0, 0.72, -1.06], 0.055, 0.1, mane);
  H.add(new THREE.TorusGeometry(0.34, 0.035, 6, 16), at(0, 1.3, 0.5, 0.35), strap).add(Cy(0.33, 0.33, 0.07, 14).rotateX(Math.PI / 2), at(0, 1.24, -0.06), strap).add(Bx(0.36, 0.05, 0.34), at(0, 1.58, -0.06), red).add(new THREE.ConeGeometry(0.05, 0.2, 6), at(0, 2.22, 1.06), red); // collar, girth, saddle cloth, plume
  horse.add(mesh(H));
  const legs = [[-0.17, 0.5], [0.17, 0.5], [-0.17, -0.56], [0.17, -0.56]].map(([x, z]) => { const l = new THREE.Group(), L = new Geo(); bar(L, [0, 0.06, 0], [0, -0.48, z < 0 ? -0.05 : 0.01], 0.115, 0.065, coat); bar(L, [0, -0.46, z < 0 ? -0.05 : 0.01], [0, -0.96, 0], 0.06, 0.045, dark); L.add(Cy(0.058, 0.07, 0.1, 9), at(0, -1.0, 0.01), hoof); l.position.set(x, 1.05, z); l.add(mesh(L)); horse.add(l); return l; });
  // The carriage.
  const C = new Geo();
  C.add(Bx(1.36, 0.1, 2.1), at(0, 0.66, -0.35), dark).add(Bx(1.42, 0.5, 0.07), at(0, 1.0, -1.42, -0.12), cream);
  for (const q of [-1, 1]) { C.add(Bx(0.07, 0.42, 1.06), at(q * 0.69, 0.92, -0.9), cream).add(Bx(0.07, 0.34, 0.62), at(q * 0.69, 0.88, 0.5), cream).add(Bx(0.09, 0.05, 1.1), at(q * 0.69, 1.15, -0.9), gold).add(Bx(0.09, 0.05, 0.66), at(q * 0.69, 1.07, 0.5), gold).add(Bx(0.34, 0.05, 0.3), at(q * 0.8, 0.42, -0.16), iron).add(Cy(0.05, 0.065, 0.2, 8), at(q * 0.8, 1.2, 0.84), gold); } // sides with an opening for the step; lamps
  C.add(Bx(1.3, 0.16, 0.5), at(0, 0.98, -1.06), seatC).add(Bx(1.3, 0.46, 0.12), at(0, 1.28, -1.33, -0.16), seatC).add(Bx(1.3, 0.3, 0.42), at(0, 0.82, -1.06), cream); // the passengers' bench
  C.add(Bx(1.1, 0.14, 0.42), at(0, 1.3, 0.54), seatC).add(Bx(1.1, 0.56, 0.36), at(0, 0.96, 0.54), cream).add(Bx(1.2, 0.05, 0.5), at(0, 0.82, 1.0, -0.35), dark); // the driver's box
  C.add(Cy(0.04, 0.04, 1.62, 8).rotateZ(Math.PI / 2), at(0, 0.56, -1.05), iron).add(Cy(0.04, 0.04, 1.62, 8).rotateZ(Math.PI / 2), at(0, 0.43, 0.72), iron);
  for (const q of [-1, 1]) bar(C, [q * 0.42, 0.74, 0.9], [q * 0.4, 1.16, 3.3], 0.032, 0.026, dark); // shafts
  for (const q of [-1, 1]) bar(C, [q * 0.1, 1.72, 0.86], [q * 0.1, 1.86, 4.05], 0.009, 0.009, strap); // reins
  g.add(mesh(C));
  const top = new Geo(), R = 1.28; // the hood, folded down behind the bench, so the whole lake is in view
  top.add(new THREE.CylinderGeometry(R, R, 1.5, 10, 1, true, 2.62, 0.98).rotateZ(Math.PI / 2), at(0, 1.14, -0.52), hood).add(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 1.48, 10, 1, true, 2.62, 0.98).scale(-1, 1, 1).rotateZ(-Math.PI / 2), at(0, 1.14, -0.52), rgb('#1b382f'));
  const shell = new THREE.Mesh(top.build(), hoodMaterial()); shell.castShadow = true; g.add(shell);
  const wheels = [[-0.8, -1.05, 0.56], [0.8, -1.05, 0.56], [-0.8, 0.72, 0.43], [0.8, 0.72, 0.43]].map(([x, z, r]) => { const W = new Geo(); W.add(new THREE.TorusGeometry(r - 0.035, 0.035, 6, 22).rotateY(Math.PI / 2), at(0, 0, 0), iron).add(new THREE.TorusGeometry(r - 0.085, 0.025, 5, 20).rotateY(Math.PI / 2), at(0, 0, 0), red).add(Cy(0.07, 0.07, 0.14, 10).rotateZ(Math.PI / 2), at(0, 0, 0), gold); for (let i = 0; i < 5; i++) W.add(Bx(0.03, (r - 0.08) * 2, 0.035), at(0, 0, 0, i * Math.PI / 5), red); const m = mesh(W); m.position.set(x, r, z); g.add(m); return { mesh: m, r }; });
  g.userData = { legs, wheels, horse };
  return g;
}
let hoodMat = null;
const hoodMaterial = () => hoodMat ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

export function createDaLatExperiences({ root, heightAt, realMap, profile, store, sound, dlAudio, toast, addMoney, money, setHour, me, cam, onEvent }) {
  // ---------- 1. Horse-drawn tourist carriage looping Tran Quoc Toan lakeside ----------
  // The whole lakeside road joined end to end: a closed lap of about 5 km, walked by distance so the horses keep one pace on every stretch.
  const lap = lakeLap(realMap.data?.roads || []);
  const cum = [0];
  for (let i = 1; i < lap.length; i++) cum.push(cum[i - 1] + Math.hypot(lap[i][0] - lap[i - 1][0], lap[i][1] - lap[i - 1][1]));
  const LAP = cum[cum.length - 1] || 1;
  const along = s => {
    s = ((s % LAP) + LAP) % LAP;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const k = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1), A = lap[lo], B = lap[hi];
    return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
  };
  const nearestS = (x, z) => { let bs = 0, bd = 1e9; for (let s = 0; s < LAP; s += 8) { const [px, pz] = along(s), d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; bs = s; } } return bs; };
  const PACE = 3.6, KERB = 2.3; // a horse's trot; metres to the right of the centre line
  const first = nearestS(-60, 262); // one of them waits by the swan-boat pier
  const carts = lap.length < 2 ? [] : Array.from({ length: 4 }, (_, i) => {
    const mesh = buildHorseCarriage();
    root.add(mesh);
    return { mesh, s: first + LAP * i / 4, v: 0, x: 0, y: 0, z: 0, a: 0, step: i, rest: i ? 0 : 20 };
  });
  let riding = null; // the carriage the player sits in
  function place(c) {
    const p = along(c.s), q = along(c.s + 2.6), b = along(c.s - 2.6);
    const a = Math.atan2(q[0] - b[0], q[1] - b[1]);
    c.a = a;
    c.x = p[0] - Math.cos(a) * KERB; c.z = p[1] + Math.sin(a) * KERB;
    c.y = heightAt(c.x, c.z) + 0.3;
    c.pitch = Math.atan2(heightAt(q[0], q[1]) - heightAt(b[0], b[1]), 5.2);
    c.mesh.position.set(c.x, c.y, c.z);
    c.mesh.rotation.set(-c.pitch, a, 0, 'YXZ');
  }
  carts.forEach(place);

  // ---------- 2. Vintage Train Coach Seat at Ga Da Lat (978, 33) ----------
  let onTrain = false;
  let trainSavedPos = null;
  function boardTrain() {
    if (onTrain) return;
    trainSavedPos = { x: me.x, y: me.y, z: me.z, a: me.a };
    onTrain = true;
    me.doll.root.visible = false;
    dlAudio?.playTrainWhistle?.();
    onEvent?.('visit_landmark', { id: 'ga-da-lat' });
    toast('Đã lên toa tàu cổ Ga Đà Lạt! Nghe tiếng còi tàu và ngắm nhà ga 3 chóp mái (bấm E để xuống).');
  }
  function exitTrain() {
    if (!onTrain) return;
    onTrain = false;
    me.doll.root.visible = true;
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
  gr.addColorStop(0, 'rgba(255, 246, 238, 1)');
  gr.addColorStop(0.55, 'rgba(250, 234, 224, 0.72)');
  gr.addColorStop(1, 'rgba(240, 225, 218, 0)');
  pg.fillStyle = gr; pg.fillRect(0, 0, 128, 128);
  const puffTex = new THREE.CanvasTexture(puffCanvas);
  const puffMat = new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const puffs = [];
  for (let i = 0; i < 140; i++) {
    const ang = i * 2.39996;
    const rad = 30 + Math.sqrt(i / 140) * 400;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(120 + (i % 4) * 40, 84 + (i % 3) * 30), puffMat);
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
    if (riding) exitCarriage();
    if (onTrain) exitTrain();
    const idx = cloudSpots.findIndex(s => s.id === spotId);
    if (idx >= 0) cloudSpotIdx = idx;
    cloudMode = true;
    setHour?.(6.2);
    cloudGroup.visible = true;
    const baseH = Math.max(68, heightAt(-96, -539) + 52);
    cloudGroup.position.set(-96, baseH, -539);
    renderCloudUI();
    cloudUi.hidden = false;
    const sp = cloudSpots[cloudSpotIdx];
    if (sp) onEvent?.('sky_spot', { id: sp.id });
  }
  function exitCloudHunt() {
    if (!cloudMode) return;
    cloudMode = false;
    setHour?.(null);
    cloudGroup.visible = false;
    cloudUi.hidden = true;
  }

  function boardCarriage(c) {
    const fare = 25000;
    if ((money?.() ?? store.get('tien', 0)) < fare) { toast('Cần 25.000 đ để đi xe ngựa dạo quanh Hồ Xuân Hương.'); return; }
    addMoney?.(-fare);
    riding = c;
    c.rest = 1.2;
    me.v = 0;
    c.mesh.add(me.doll.root);
    me.doll.root.visible = true;
    me.doll.root.position.set(...SEAT);
    me.doll.root.rotation.set(0, 0, 0);
    if (cam) { cam.yaw = c.a; cam.veh = null; } // a new ride starts from behind
    sound?.chime?.();
    onEvent?.('carriage_ride', { action: 'start' });
    toast('Đã lên xe ngựa dạo quanh Hồ Xuân Hương (-25.000 đ)');
  }
  function exitCarriage() {
    if (!riding) return;
    const c = riding;
    riding = null;
    c.rest = 3;
    me.x = c.x - Math.cos(c.a) * 2.3;
    me.z = c.z + Math.sin(c.a) * 2.3;
    realMap.resolveBuildings?.(me, 0.5);
    if (realMap.inLake?.(me.x, me.z)) { me.x = c.x + Math.cos(c.a) * 2.3; me.z = c.z - Math.sin(c.a) * 2.3; }
    me.y = heightAt(me.x, me.z); me.a = c.a; me.v = 0;
    root.add(me.doll.root);
    me.doll.root.visible = true;
    me.doll.root.position.set(me.x, me.y, me.z);
    me.doll.root.rotation.set(0, me.a, 0);
    toast('Đã xuống xe ngựa.');
  }

  let animT = 0;
  function update(dt) {
    animT += dt;
    for (const c of carts) {
      const away = Math.hypot(c.x - me.x, c.z - me.z);
      c.mesh.visible = away < 420 || c === riding;
      // The driver pulls up for somebody standing at the kerb, and never runs anyone over.
      if (c !== riding && away < 9) c.rest = Math.max(c.rest, 0.6);
      c.rest = Math.max(0, c.rest - dt);
      c.v += ((c.rest > 0 ? 0 : PACE) - c.v) * (1 - Math.exp(-dt * (c.rest > 0 ? 3.2 : 1.1)));
      if (c.v < 0.02) c.v = 0;
      c.s = (c.s + c.v * dt) % LAP;
      c.step += c.v * dt;
      if (c.mesh.visible) {
        place(c);
        const u = c.mesh.userData, go = Math.min(1, c.v / 1.5);
        u.legs.forEach((lg, i) => { lg.rotation.x = Math.sin(c.step * 2.1 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42 * go; });
        u.horse.position.y = Math.abs(Math.sin(c.step * 2.1)) * 0.05 * go;
        if (away < 90 && !c.man) { c.man = new Person(DRIVER_LOOK, true); c.man.root.position.set(...DRIVER); c.mesh.add(c.man.root); }
        if (c.man) { c.man.root.visible = away < 110; if (away < 60) c.man.update(dt, { v: 0, mode: 'seat' }); }
        for (const w of u.wheels) w.mesh.rotation.x = c.step / w.r;
      } else { const p = along(c.s); c.x = p[0]; c.z = p[1]; }
    }
    if (riding) {
      me.x = riding.x; me.z = riding.z; me.y = riding.y; me.a = riding.a;
      me.doll.update(dt, { v: 0, mode: 'seat' });
    }
    if (cloudMode) {
      for (const p of puffs) {
        p.position.x = p.userData.x0 + Math.sin(animT * p.userData.spd + p.userData.ph) * 26;
      }
    }
  }

  function applyCamera(camera) {
    if (cloudMode) {
      const o = cloudGroup.position, a = Math.PI / 2 + Math.sin(animT * 0.05) * 0.5; // facing east, where the sun comes up
      camera.position.set(o.x - 30, o.y + 11 + Math.sin(animT * 0.3) * 0.6, o.z);
      camera.lookAt(o.x - 30 + Math.sin(a) * 100, o.y + 7, o.z + Math.cos(a) * 100);
      return true;
    }
    if (onTrain) {
      const u = Math.sin(animT * 0.14) * 9, y = heightAt(978, 33); // from across the track: engine and coach, the three gables behind
      camera.position.set(1010 + u * 0.54, y + 4.4, 12.5 + u * 0.84);
      camera.lookAt(990.5 + u * 0.18, y + 5.4, 25 + u * 0.28);
      return true;
    }
    if (riding && cam) { // behind the carriage, and the player may still look around
      carried(cam, riding, 1 / 60, cam.manual === 0, 9);
      const dist = 7.6 * (cam.zoom || 1), h = Math.max(1.2, 2.6 + Math.sin(cam.pitch || 0) * dist * 0.5);
      const x = riding.x - Math.sin(cam.yaw) * dist, z = riding.z - Math.cos(cam.yaw) * dist;
      camera.position.set(x, Math.max(heightAt(x, z) + 1, riding.y + h), z);
      camera.lookAt(riding.x, riding.y + 1.7, riding.z);
      return true;
    }
    return false;
  }

  function getInteractables() {
    if (riding || onTrain || cloudMode) return [];
    return [
      ...carts.map(c => ({
        id: 'horse-carriage', x: c.x, z: c.z, r: 7,
        label: 'Đi xe ngựa quanh hồ (25.000 đ)',
        action: () => boardCarriage(c),
      })),
      {
        id: 'ga-train-seat', x: 992, z: 24, r: 15,
        label: 'Lên toa tàu cổ Ga Đà Lạt',
        action: boardTrain,
      },
    ];
  }

  return {
    update, applyCamera, getInteractables,
    openCloudHunt, exitCloudHunt, exitCarriage, exitTrain,
    get isRidingCarriage() { return !!riding; },
    get carts() { return carts; },
    get isOnTrain() { return onTrain; },
    get isCloudMode() { return cloudMode; },
    get isBusy() { return !!riding || onTrain || cloudMode; },
  };
}
