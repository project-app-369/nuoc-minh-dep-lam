// Reusable cold-weather layers (jacket/coat, high-collar knit turtleneck, knit beanie) attached to any Person rig.
// Complies with 2-specs.md line 168 (no scarves or hanging neck cloths): uses a fitted high-collar turtleneck instead.
// Driven by local temperature (°C): <= 18°C jacket, <= 16°C high-collar turtleneck (neckLayer), <= 14°C beanie.
import * as THREE from 'three';

const JACKET_COLORS = ['#7a2f32', '#2f5241', '#2c3d59', '#9c7850', '#5e433a', '#4a5568'];
const COLLAR_COLORS = ['#d8ccb8', '#3a5566', '#6b3e42', '#4c5b4b', '#5d4a5e', '#c9a66b'];
const BEANIE_COLORS = ['#3b4f6b', '#b8463e', '#d69f3a', '#3f6b53', '#6b4d63', '#2e2e33'];

const matCache = new Map();
function sharedMat(color, roughness = 0.85, metalness = 0.03) {
  const key = `${color}|${roughness}|${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    matCache.set(key, m);
  }
  return m;
}

let sharedGeos = null;
function getGeos() {
  if (sharedGeos) return sharedGeos;
  sharedGeos = {
    torso: new THREE.CylinderGeometry(0.19, 0.215, 0.44, 10),
    collar: new THREE.TorusGeometry(0.105, 0.026, 6, 14),
    zip: new THREE.BoxGeometry(0.022, 0.41, 0.018),
    shoulder: new THREE.SphereGeometry(0.088, 8, 6),
    turtleNeck: new THREE.CylinderGeometry(0.082, 0.106, 0.125, 12),
    turtleRib: new THREE.TorusGeometry(0.084, 0.018, 6, 14),
    cap: new THREE.SphereGeometry(0.122, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
    cuff: new THREE.TorusGeometry(0.118, 0.024, 6, 14),
    pom: new THREE.SphereGeometry(0.036, 7, 6),
  };
  return sharedGeos;
}

function pick(arr, seed) {
  return arr[Math.abs(seed) % arr.length];
}

/**
 * Returns which cold-weather pieces fit a temperature (°C) given optional CityProfile thresholds.
 */
export function coldLevel(tempC, thresholds = null) {
  const jT = thresholds?.jacket ?? 18;
  const nT = thresholds?.neckLayer ?? 16;
  const bT = thresholds?.beanie ?? 14;
  return {
    jacket: tempC <= jT,
    neckLayer: tempC <= nT,
    beanie: tempC <= bT,
  };
}

/**
 * Attaches removable jacket, high-collar knit turtleneck and beanie meshes onto a Person instance.
 * Uses shared geometries and cached materials to stay lightweight across all NPCs.
 */
export function attachColdWear(person, opts = {}) {
  const seed = opts.seed ?? 1;
  const jacketCol = opts.jacketColor || pick(JACKET_COLORS, seed);
  const collarCol = opts.neckColor || opts.collarColor || pick(COLLAR_COLORS, seed + 2);
  const beanieCol = opts.beanieColor || pick(BEANIE_COLORS, seed + 4);

  const g = getGeos();
  const jacketMat = sharedMat(jacketCol, 0.78, 0.04);
  const trimMat = sharedMat('#e9dfd1', 0.88, 0);
  const neckMat = sharedMat(collarCol, 0.9, 0);
  const beanieMat = sharedMat(beanieCol, 0.92, 0);

  const state = {
    jacket: new THREE.Group(),
    neckLayer: new THREE.Group(),
    beanie: new THREE.Group(),
    mounted: false,
    want: { jacket: false, neckLayer: false, beanie: false },
  };
  state.jacket.name = 'cold-jacket';
  state.neckLayer.name = 'cold-turtleneck';
  state.beanie.name = 'cold-beanie';

  // Jacket shell (fitted highland coat + collar trim + zipper + shoulders)
  const torsoShell = new THREE.Mesh(g.torso, jacketMat);
  torsoShell.scale.set(1.08, 1, 0.78);
  torsoShell.position.set(0, 0.06, 0);
  torsoShell.castShadow = true;
  state.jacket.add(torsoShell);

  const collar = new THREE.Mesh(g.collar, trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.28, 0.01);
  state.jacket.add(collar);

  const zip = new THREE.Mesh(g.zip, trimMat);
  zip.position.set(0, 0.06, 0.165);
  state.jacket.add(zip);

  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(g.shoulder, jacketMat);
    sh.scale.set(1, 1.05, 0.95);
    sh.position.set(sx * 0.2, 0.21, 0);
    state.jacket.add(sh);
  }

  // Fitted high-collar knit turtleneck (no dangling tails, complies with 2-specs.md line 168)
  const turtle = new THREE.Mesh(g.turtleNeck, neckMat);
  turtle.position.set(0, 0.035, 0.005);
  state.neckLayer.add(turtle);
  const rib = new THREE.Mesh(g.turtleRib, neckMat);
  rib.rotation.x = Math.PI / 2;
  rib.position.set(0, 0.095, 0.005);
  state.neckLayer.add(rib);

  // Knit beanie + cuff + pom-pom
  const cap = new THREE.Mesh(g.cap, beanieMat);
  cap.scale.set(0.98, 1.06, 1.08);
  cap.position.set(0, 0.075, -0.01);
  cap.castShadow = true;
  state.beanie.add(cap);

  const cuff = new THREE.Mesh(g.cuff, trimMat);
  cuff.rotation.x = Math.PI / 2 + 0.12;
  cuff.position.set(0, 0.078, -0.01);
  state.beanie.add(cuff);

  const pom = new THREE.Mesh(g.pom, trimMat);
  pom.position.set(0, 0.215, -0.035);
  state.beanie.add(pom);

  function tryMount() {
    if (state.mounted || !person?.bones || person.bones.length < 5) return;
    const chest = person.bones[2];
    const neck = person.bones[3];
    const head = person.bones[4];
    if (chest) {
      state.jacket.position.set(0, 0.03, 0);
      chest.add(state.jacket);
    }
    if (neck) {
      state.neckLayer.position.set(0, 0.01, 0.005);
      neck.add(state.neckLayer);
    }
    if (head) {
      state.beanie.position.set(0, 0.09, -0.01);
      state.beanie.scale.setScalar(0.92);
      head.add(state.beanie);
    }
    state.mounted = true;
    apply(state.want);
  }

  function apply(want) {
    state.want = {
      jacket: !!want?.jacket,
      neckLayer: !!(want?.neckLayer ?? want?.scarf),
      beanie: !!want?.beanie,
    };
    state.jacket.visible = state.want.jacket;
    state.neckLayer.visible = state.want.neckLayer;
    state.beanie.visible = state.want.beanie;
  }

  function update(tempOrWant, forceMode = 'auto', thresholds = null) {
    if (!state.mounted) tryMount();
    if (forceMode === 'on') apply({ jacket: true, neckLayer: true, beanie: true });
    else if (forceMode === 'off') apply({ jacket: false, neckLayer: false, beanie: false });
    else if (typeof tempOrWant === 'number') apply(coldLevel(tempOrWant, thresholds));
    else if (tempOrWant && typeof tempOrWant === 'object') apply(tempOrWant);
  }

  tryMount();
  return { state, update, apply, tryMount };
}
