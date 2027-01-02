// Older Đà Lạt landmark models, moved to their real footprints on 2027-01-02; the rest is in dia-danh.js.
// Built cleanly on top of LocalityWorld (uses W.height, W.texPlaster, W.texRoofTile, W.addPost).
import * as THREE from 'three';
import { bake } from './mo.js';
import { buildMore } from './dia-danh.js';
import { buildMore2 } from './dia-danh-2.js';

function makeLabelSprite(text, bg = 'rgba(20, 44, 52, 0.86)', fg = '#fff7e6', scaleW = 22) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = '700 32px "Be Vietnam Pro", system-ui, sans-serif';
  c.width = Math.max(300, Math.ceil(g.measureText(text).width * 1.06) + 90); c.height = 96;
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(10, 14, c.width - 20, 68, 22);
  g.fill();
  g.fillStyle = fg;
  g.font = '700 32px "Be Vietnam Pro", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, 49);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: true }));
  sp.scale.set(scaleW * c.width / 512, scaleW * 96 / 512, 1);
  return sp;
}

export function buildDaLatLandmarks(W, scene, landmarks = []) {
  const root = new THREE.Group();
  root.name = 'dalat-landmarks';
  const heightAt = (x, z) => W.height(x, z);
  const addShadow = grp => { grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); };

  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.35 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#eb8f2f', roughness: 0.4 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#be4d36', roughness: 0.8 });
  const plasterCream = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f3dfb2', roughness: 0.86 });
  const winGlassMat = new THREE.MeshStandardMaterial({ color: '#2b4052', roughness: 0.18, metalness: 0.45, emissive: '#ffdf9a', emissiveIntensity: 0.16 });
  const winTrimMat = new THREE.MeshStandardMaterial({ color: '#f5efe4', roughness: 0.72 });

  const addWindows = (grp, w, h, d, rows, cols, y0 = 0, wScale = 0.48, hScale = 0.56) => {
    const cw = w / (cols + 1), ch = h / (rows + 0.8);
    const pw = Math.max(0.7, cw * wScale), ph = Math.max(0.9, ch * hScale);
    const gWin = new THREE.BoxGeometry(pw, ph, 0.16);
    const gTrim = new THREE.BoxGeometry(pw + 0.24, ph + 0.24, 0.12);
    for (let r = 0; r < rows; r++) {
      const wy = y0 - h / 2 + ch * (r + 0.9);
      for (let c = 0; c < cols; c++) {
        const wx = -w / 2 + cw * (c + 1);
        for (const sz of [-1, 1]) {
          const t = new THREE.Mesh(gTrim, winTrimMat); t.position.set(wx, wy, sz * (d / 2 + 0.04)); grp.add(t);
          const m = new THREE.Mesh(gWin, winGlassMat); m.position.set(wx, wy, sz * (d / 2 + 0.09)); grp.add(m);
        }
      }
    }
  };
  const addSideWindows = (grp, w, h, d, rows, cols, y0 = 0, wScale = 0.48, hScale = 0.56) => {
    const cd = d / (cols + 1), ch = h / (rows + 0.8);
    const pw = Math.max(0.7, cd * wScale), ph = Math.max(0.9, ch * hScale);
    const gWin = new THREE.BoxGeometry(0.16, ph, pw);
    const gTrim = new THREE.BoxGeometry(0.12, ph + 0.24, pw + 0.24);
    for (let r = 0; r < rows; r++) {
      const wy = y0 - h / 2 + ch * (r + 0.9);
      for (let c = 0; c < cols; c++) {
        const wz = -d / 2 + cd * (c + 1);
        for (const sx of [-1, 1]) {
          const t = new THREE.Mesh(gTrim, winTrimMat); t.position.set(sx * (w / 2 + 0.04), wy, wz); grp.add(t);
          const m = new THREE.Mesh(gWin, winGlassMat); m.position.set(sx * (w / 2 + 0.09), wy, wz); grp.add(m);
        }
      }
    }
  };

  // 2) Hồ Xuân Hương swan boats (gentle bobbing animation)
  const boats = [];
  for (const [bx, bz, ba] of [[-128, 185, 0.5], [-85, 175, -0.7], [-45, 165, 2.2]]) {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), whiteMat);
    hull.scale.set(0.85, 0.42, 1.35); hull.position.y = 0.55; b.add(hull);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 8), whiteMat);
    neck.position.set(0, 1.75, 1.85); neck.rotation.x = 0.28; b.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), whiteMat);
    head.position.set(0, 2.85, 2.15); b.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 6), beakMat);
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 2.8, 2.65); b.add(beak);
    addShadow(b);
    b.position.set(bx, 0.35, bz); b.rotation.y = ba; b.userData = { ph: Math.random() * Math.PI * 2 };
    root.add(b); boats.push(b);
  }
  W.anim.push(t => {
    for (const b of boats) {
      b.position.y = 0.35 + Math.sin(t * 1.4 + b.userData.ph) * 0.08;
      b.rotation.z = Math.sin(t * 0.9 + b.userData.ph) * 0.04;
    }
  });

  // 3) Thủy Tạ (-379, 222) — đặt sát mặt nước Hồ Xuân Hương trên cọc mảnh
  {
    const x = -379, z = 222, y = 0.35;
    const g = new THREE.Group(); g.position.set(x, y, z);
    // the house itself: dia-danh-2.js. Causeway from the south shore, and the round walk on the water
    const walk = new THREE.Mesh(new THREE.CylinderGeometry(25, 25, 0.4, 32), winTrimMat); walk.position.y = 0.35; g.add(walk);
    const way = new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, 62), winTrimMat); way.position.set(-3, 0.35, 48); g.add(way);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if (Math.abs(Math.sin(a) * 24.6 + 3) < 3.4 && Math.cos(a) > 0) continue; const rl = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.9, 0.14), whiteMat); rl.position.set(Math.sin(a) * 24.6, 1.0, Math.cos(a) * 24.6); rl.rotation.y = a; g.add(rl); }
    W.decks?.push({ x, z, r: 24.2, y: y + 0.56 }, { x: x - 3, z: z + 48, w: 5, d: 62, a: 0, y: y + 0.56 });
    addShadow(g); root.add(bake(g));
  }

  // 5-11) Con Ga church, station, college, Crazy House, Dinh III, Domaine de Marie, Truc Lam: dia-danh-2.js

  // 12) Hồ Tuyền Lâm pier (-1060, 4624) on the north shore, below the monastery
  const lanterns = [];
  {
    const cx = -1060, cz = 4624;
    const waterY = W.level ? W.level(W.waterAt(cx, cz + 8) || { y: heightAt(cx, cz) }) : heightAt(cx, cz);
    const deckY = waterY + 0.9;
    W.decks?.push({ x: cx, z: cz - 13, w: 4.6, d: 24, a: 0, y: deckY + 0.2 }, { x: cx, z: cz, r: 7.4, y: deckY + 0.22 });
    const g = new THREE.Group(); g.position.set(cx, 0, cz);
    const woodDeckMat = new THREE.MeshStandardMaterial({ color: '#8f5f3a', roughness: 0.84 });
    const pilingMat = new THREE.MeshStandardMaterial({ color: '#4d3626', roughness: 0.9 });
    const cedarRoofMat = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#9c432c', roughness: 0.8 });
    const whiteRailMat = new THREE.MeshStandardMaterial({ color: '#f4f4ef', roughness: 0.45 });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffdf88', emissive: '#ff9d2e', emissiveIntensity: 0.85, roughness: 0.35,
    });

    // Walkway extending from dry north shore (local z = -24, world z = 198) to lookout deck (local z = -4, world z = 218)
    const walkDeck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.38, 22), woodDeckMat);
    walkDeck.position.set(0, deckY, -13); g.add(walkDeck);

    // Walkway white railings (left & right)
    for (const sx of [-2.15, 2.15]) {
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 21.6), whiteRailMat);
      topRail.position.set(sx, deckY + 1.12, -13); g.add(topRail);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 21.6), whiteRailMat);
      midRail.position.set(sx, deckY + 0.62, -13); g.add(midRail);
      for (let pz = -23.5; pz <= -2.5; pz += 3.5) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.22, 0.18), whiteRailMat);
        post.position.set(sx, deckY + 0.62, pz); g.add(post);
      }
      // Support pilings going below water surface into lakebed
      for (let pz = -21; pz <= -4; pz += 5.5) {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.8, 8), pilingMat);
        pile.position.set(sx * 0.88, deckY - 1.9, pz); g.add(pile);
      }
    }

    // Wide octagonal lookout deck over open water
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.44, 8), woodDeckMat);
    deck.position.set(0, deckY, 0); g.add(deck);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const rx = Math.cos(a) * 6.8, rz = Math.sin(a) * 6.8;
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.2, 8), pilingMat);
      pile.position.set(rx, deckY - 2.1, rz); g.add(pile);
      // Leave north shore entrance open for players
      if (rz > -5.5) {
        const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.24, 0.2), whiteRailMat);
        rPost.position.set(Math.cos(a) * 7.2, deckY + 0.64, Math.sin(a) * 7.2); g.add(rPost);
      }
    }
    // Perimeter white railing segments (excluding north entrance gap)
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const a2 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const midA = (a1 + a2) / 2;
      if (Math.sin(midA) < -0.75) continue; // open toward walkway
      const segLen = 2 * 7.2 * Math.sin(Math.PI / 8);
      const topSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 0.14), whiteRailMat);
      topSeg.position.set(Math.cos(midA) * 6.65, deckY + 1.12, Math.sin(midA) * 6.65);
      topSeg.rotation.y = -midA + Math.PI / 2; g.add(topSeg);
      const midSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.1, 0.1), whiteRailMat);
      midSeg.position.set(Math.cos(midA) * 6.65, deckY + 0.62, Math.sin(midA) * 6.65);
      midSeg.rotation.y = -midA + Math.PI / 2; g.add(midSeg);
    }

    // Traditional hexagonal pergola / gazebo centered on the lookout deck
    const gz = new THREE.Group(); gz.position.set(0, deckY + 0.2, 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.1, 8), pilingMat);
      pil.position.set(Math.cos(a) * 4.2, 2.05, Math.sin(a) * 4.2); gz.add(pil);
    }
    const gzBeam = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.34, 6), pilingMat);
    gzBeam.position.y = 4.05; gz.add(gzBeam);
    const gzRoof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.8, 6), cedarRoofMat);
    gzRoof.position.y = 5.55; gz.add(gzRoof);
    const gzFinial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), lanternGlowMat);
    gzFinial.position.y = 7.0; gz.add(gzFinial);
    // Low timber benches around inside edge
    for (const ba of [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.58), woodDeckMat);
      bench.position.set(Math.cos(ba) * 3.1, 0.42, Math.sin(ba) * 3.1);
      bench.rotation.y = -ba + Math.PI / 2; gz.add(bench);
    }
    g.add(gz);

    // 6 gently bobbing floating lotus lanterns / buoys on the water surface
    for (const [lx, lz, ph] of [
      [-10.5, -2.5, 0.2], [-9.2, 5.8, 1.4], [-3.8, 10.6, 2.6],
      [4.5, 10.2, 3.8], [9.8, 4.8, 5.0], [10.8, -3.2, 0.9],
    ]) {
      const lan = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.16, 8), whiteRailMat);
      lan.add(base);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), lanternGlowMat);
      glow.position.y = 0.24; lan.add(glow);
      lan.position.set(cx + lx, waterY + 0.06, cz + lz);
      lan.userData = { ph, baseY: waterY + 0.06 };
      root.add(lan); lanterns.push(lan);
    }

    addShadow(g); root.add(bake(g));
    // Collision posts on gazebo outer edges & walkway corners so vehicles can't clip through
    W.addPost(cx - 2.3, cz - 20, 0.7);
    W.addPost(cx + 2.3, cz - 20, 0.7);
    W.addPost(cx - 4.2, cz + 0.5, 0.9);
    W.addPost(cx + 4.2, cz + 0.5, 0.9);
    W.addPost(cx, cz + 4.7, 0.9);
  }

  W.anim.push(t => {
    for (const lan of lanterns) {
      lan.position.y = lan.userData.baseY + Math.sin(t * 1.6 + lan.userData.ph) * 0.09;
      lan.rotation.z = Math.sin(t * 1.1 + lan.userData.ph) * 0.06;
    }
  });

  if (W.mark) { buildMore(W); buildMore2(W); }

  // World floating labels for in-bounds landmarks
  const { x0, x1, z0, z1 } = W.bounds;
  for (const p of landmarks) {
    if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) continue;
    const sp = makeLabelSprite(p.n);
    sp.position.set(p.x, heightAt(p.x, p.z) + (p.id === 'nha-tho-con-ga' || p.id === 'su-pham' ? 46 : 24), p.z);
    root.add(sp);
  }

  scene.add(root);
  return { root, boats, lanterns };
}
