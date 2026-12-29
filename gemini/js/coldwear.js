// Reusable cold-weather layers (jacket/coat, scarf, knit beanie) attached to any Person rig.
// Driven by local temperature (°C): <= 18°C jacket, <= 16°C scarf, <= 14°C beanie.
import * as THREE from 'three';

const JACKET_COLORS = ['#7a2f32', '#2f5241', '#2c3d59', '#9c7850', '#5e433a', '#4a5568'];
const SCARF_COLORS = ['#c43b3b', '#e2b24e', '#3a6f8f', '#d97a4a', '#7c4d6e', '#e8e0d0'];
const BEANIE_COLORS = ['#3b4f6b', '#b8463e', '#d69f3a', '#3f6b53', '#6b4d63', '#2e2e33'];

function pick(arr, seed) {
  return arr[Math.abs(seed) % arr.length];
}

function findBone(root, names) {
  let found = null;
  root.traverse(o => {
    if (found || !o.isBone) return;
    const n = o.name || '';
    if (names.some(k => n === k || n.endsWith(k))) found = o;
  });
  return found;
}

/**
 * Returns which cold-weather pieces fit a temperature (°C).
 */
export function coldLevel(tempC) {
  return {
    jacket: tempC <= 18,
    scarf: tempC <= 16,
    beanie: tempC <= 14,
  };
}

/**
 * Attaches removable jacket, scarf and beanie meshes onto a Person instance.
 * Works gracefully even before the Rocketbox rig finishes loading by re-checking on update().
 */
export function attachColdWear(person, opts = {}) {
  const seed = opts.seed ?? 1;
  const jacketCol = opts.jacketColor || pick(JACKET_COLORS, seed);
  const scarfCol = opts.scarfColor || pick(SCARF_COLORS, seed + 2);
  const beanieCol = opts.beanieColor || pick(BEANIE_COLORS, seed + 4);

  const jacketMat = new THREE.MeshStandardMaterial({ color: jacketCol, roughness: 0.78, metalness: 0.04 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#e9dfd1', roughness: 0.88 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfCol, roughness: 0.9 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: beanieCol, roughness: 0.92 });

  const state = {
    jacket: new THREE.Group(),
    scarf: new THREE.Group(),
    beanie: new THREE.Group(),
    mounted: false,
    want: { jacket: false, scarf: false, beanie: false },
  };
  state.jacket.name = 'cold-jacket';
  state.scarf.name = 'cold-scarf';
  state.beanie.name = 'cold-beanie';

  // Jacket shell (lightweight sculpted coat torso + raised collar)
  const torsoShell = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.44, 12), jacketMat);
  torsoShell.scale.set(1.08, 1, 0.78);
  torsoShell.position.set(0, 0.06, 0);
  torsoShell.castShadow = true;
  state.jacket.add(torsoShell);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.028, 7, 16), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.28, 0.01);
  state.jacket.add(collar);
  // Front zipper strip
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.41, 0.018), trimMat);
  zip.position.set(0, 0.06, 0.165);
  state.jacket.add(zip);
  // Short shoulder puffs
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), jacketMat);
    sh.scale.set(1, 1.05, 0.95);
    sh.position.set(sx * 0.2, 0.21, 0);
    state.jacket.add(sh);
  }

  // Knit scarf wrap + dangling tail
  const wrapRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.036, 8, 18), scarfMat);
  wrapRing.rotation.x = Math.PI / 2;
  wrapRing.position.set(0, 0.02, 0.01);
  state.scarf.add(wrapRing);
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.028), scarfMat);
  tail1.position.set(0.05, -0.11, 0.125);
  tail1.rotation.z = -0.08;
  state.scarf.add(tail1);
  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.026), scarfMat);
  tail2.position.set(-0.04, -0.085, 0.13);
  tail2.rotation.z = 0.1;
  state.scarf.add(tail2);

  // Knit beanie + cuff + pom-pom
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), beanieMat);
  cap.scale.set(0.98, 1.06, 1.08);
  cap.position.set(0, 0.075, -0.01);
  cap.castShadow = true;
  state.beanie.add(cap);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.026, 7, 18), trimMat);
  cuff.rotation.x = Math.PI / 2 + 0.12;
  cuff.position.set(0, 0.078, -0.01);
  state.beanie.add(cuff);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), trimMat);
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
      state.scarf.position.set(0, 0.03, 0.01);
      neck.add(state.scarf);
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
    state.want = { ...want };
    state.jacket.visible = !!want.jacket;
    state.scarf.visible = !!want.scarf;
    state.beanie.visible = !!want.beanie;
  }

  function update(tempOrWant, forceMode = 'auto') {
    if (!state.mounted) tryMount();
    if (forceMode === 'on') apply({ jacket: true, scarf: true, beanie: true });
    else if (forceMode === 'off') apply({ jacket: false, scarf: false, beanie: false });
    else if (typeof tempOrWant === 'number') apply(coldLevel(tempOrWant));
    else if (tempOrWant && typeof tempOrWant === 'object') apply(tempOrWant);
  }

  tryMount();
  return { state, update, apply, tryMount };
}
