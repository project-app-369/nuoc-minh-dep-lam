// All 12 bespoke 3D Đà Lạt landmarks built on open data + AWS DEM coordinates.
// Built cleanly on top of LocalityWorld (uses W.height, W.texPlaster, W.texRoofTile, W.addPost).
import * as THREE from 'three';

function makeLabelSprite(text, bg = 'rgba(20, 44, 52, 0.86)', fg = '#fff7e6', scaleW = 22) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(10, 14, 492, 68, 22);
  g.fill();
  g.fillStyle = fg;
  g.font = '700 32px "Be Vietnam Pro", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text.slice(0, 32), 256, 49);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: true }));
  sp.scale.set(scaleW, scaleW * 96 / 512, 1);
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

  // 1) Quảng trường Lâm Viên (11, 321) — Atiso & Dã Quỳ (khớp nền đường ven hồ, giảm bê tông hóa)
  {
    const cx = 11, cz = 321, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const grassRing = new THREE.Mesh(new THREE.CylinderGeometry(45, 46, 0.08, 48), new THREE.MeshStandardMaterial({ color: '#618f54', roughness: 0.94 }));
    grassRing.position.y = 0.01; grassRing.receiveShadow = true; g.add(grassRing);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(33, 34, 0.12, 48), new THREE.MeshStandardMaterial({ color: '#ddd7ca', roughness: 0.9 }));
    plaza.position.y = 0.04; plaza.receiveShadow = true; g.add(plaza);
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(15, 16.5, 40), new THREE.MeshStandardMaterial({ color: '#b8aa90', roughness: 0.92, side: THREE.DoubleSide }));
    innerRing.rotation.x = -Math.PI / 2; innerRing.position.y = 0.11; g.add(innerRing);
    const atiso = new THREE.Mesh(new THREE.IcosahedronGeometry(11, 1), new THREE.MeshStandardMaterial({ color: '#398e62', roughness: 0.22, metalness: 0.25, emissive: '#16452e', emissiveIntensity: 0.28 }));
    atiso.scale.set(0.9, 1.42, 0.9); atiso.position.set(-18, 12.8, 14); g.add(atiso);
    const atisoBase = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 8.6, 3.0, 10), new THREE.MeshStandardMaterial({ color: '#2b5e42', roughness: 0.6 }));
    atisoBase.position.set(-18, 1.5, 14); g.add(atisoBase);
    const flowerG = new THREE.Group(); flowerG.position.set(18, 9.2, 16); flowerG.rotation.set(0.32, -0.5, -0.22);
    const petalMat = new THREE.MeshStandardMaterial({ color: '#f3be2b', roughness: 0.28, emissive: '#6e4e08', emissiveIntensity: 0.22 });
    const center = new THREE.Mesh(new THREE.SphereGeometry(5.8, 18, 12), new THREE.MeshStandardMaterial({ color: '#4f3812', roughness: 0.18, metalness: 0.5 }));
    center.scale.set(1, 0.55, 1); flowerG.add(center);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(2.7, 8.5, 5), petalMat);
      petal.rotation.z = -Math.PI / 2; petal.rotation.y = -a;
      petal.position.set(Math.cos(a) * 8.6, 0, Math.sin(a) * 8.6); petal.scale.set(1, 1, 0.48); flowerG.add(petal);
    }
    g.add(flowerG);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.8, 8.2, 12), new THREE.MeshStandardMaterial({ color: '#4d7a47', roughness: 0.75 }));
    stem.position.set(18, 4.1, 16); g.add(stem);
    addShadow(g); grassRing.castShadow = false; plaza.castShadow = false; root.add(g);
    W.addPost(cx - 18, cz + 14, 8.8);
    W.addPost(cx + 18, cz + 16, 6.4);
  }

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

  // 3) Thủy Tạ (-512, 66) — đặt sát mặt nước Hồ Xuân Hương trên cọc mảnh
  {
    const x = -512, z = 66, y = 0.35;
    const g = new THREE.Group(); g.position.set(x, y, z);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 0.55, 20), whiteMat); deck.position.y = 0.6; g.add(deck);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 1.8, 8), winTrimMat);
      pile.position.set(Math.cos(a) * 11.5, -0.3, Math.sin(a) * 11.5); g.add(pile);
    }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 5.8, 20), whiteMat); top.position.y = 3.7; g.add(top);
    const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(11.66, 11.66, 3.0, 20, 1, true), winGlassMat); glassBand.position.y = 3.8; g.add(glassBand);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 5.8, 8), winTrimMat);
      pil.position.set(Math.cos(a) * 11.7, 3.7, Math.sin(a) * 11.7); g.add(pil);
    }
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(14.0, 14.0, 0.9, 20), new THREE.MeshStandardMaterial({ color: '#39705b', roughness: 0.6 }));
    roof.position.y = 6.9; g.add(roof);
    addShadow(g); root.add(g); W.addPost(x, z, 13.0);
  }

  // 4) Chợ Đà Lạt (-839, -100)
  {
    const cx = -839, cz = -100, by = heightAt(cx, cz) - 0.15;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(42, 12.5, 22), plasterCream); body.position.y = 6.25; g.add(body);
    addWindows(g, 42, 11.2, 22, 2, 8, 6.4, 0.56, 0.52);
    addSideWindows(g, 42, 11.2, 22, 2, 4, 6.4, 0.54, 0.52);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(34, 5.5, 18), plasterCream); upper.position.y = 15.2; g.add(upper);
    addWindows(g, 34, 4.6, 18, 1, 7, 15.2, 0.56, 0.62);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(20, 0.65, 4.2), roofTileMat); awning.position.set(0, 4.4, 12.8); g.add(awning);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(25, 6.4, 4), roofTileMat);
    roof.scale.set(1.2, 1, 0.7); roof.rotation.y = Math.PI / 4; roof.position.y = 20.7; g.add(roof);
    addShadow(g); root.add(g); W.addPost(cx, cz, 14);
  }

  // 5) Nhà thờ Con Gà (-860, 575) — Bệ tam cấp, tháp chuông đa tầng, cửa hoa hồng, trụ đỡ & gà đồng vàng
  {
    const cx = -860, cz = 575, by = heightAt(cx, cz) - 0.15;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.85;
    const pink = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#d47f78', roughness: 0.85 });
    const trimPink = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#e6b2aa', roughness: 0.8 });
    const slate = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#534b57', roughness: 0.82 });
    const stone = new THREE.MeshStandardMaterial({ color: '#8f8983', roughness: 0.9 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f5cb42', metalness: 0.72, roughness: 0.24 });
    const stainedMat = new THREE.MeshStandardMaterial({ color: '#456b96', emissive: '#e5a44d', emissiveIntensity: 0.28, roughness: 0.35 });

    // Bệ đá mỏng & bậc tam cấp khớp nền
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(20, 0.7, 38), stone); plinth.position.y = 0.35; g.add(plinth);
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(10 - s * 1.1, 0.25, 2.2), stone);
      step.position.set(0, 0.12 + s * 0.22, 20.1 - s * 0.65); g.add(step);
    }

    // Gian chính & hai cánh ngang (transept)
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 13.5, 34), pink); nave.position.y = 7.45; g.add(nave);
    const transept = new THREE.Mesh(new THREE.BoxGeometry(24, 11.8, 9), pink); transept.position.set(0, 6.6, -6); g.add(transept);
    const trRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 5.2, 4), slate);
    trRoof.rotation.y = Math.PI / 4; trRoof.scale.set(2.4, 1, 1); trRoof.position.set(0, 15.1, -6); g.add(trRoof);
    addSideWindows(g, 16, 11.2, 34, 1, 6, 7.7, 0.34, 0.72);

    // Trụ đỡ (buttress) hai bên gian giữa
    for (let i = -2; i <= 2; i++) {
      const bz = i * 5.8 + 1;
      for (const sx of [-1, 1]) {
        const but = new THREE.Mesh(new THREE.BoxGeometry(1.1, 11.2, 1.2), trimPink);
        but.position.set(sx * 8.4, 6.8, bz); g.add(but);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 4), slate);
        cap.rotation.y = Math.PI / 4; cap.position.set(sx * 8.4, 13.2, bz); g.add(cap);
      }
    }

    const nr = new THREE.Mesh(new THREE.ConeGeometry(12.2, 6.8, 4), slate);
    nr.rotation.y = Math.PI / 4; nr.scale.set(1, 1, 2.15); nr.position.y = 17.9; g.add(nr);

    // Tháp chuông 3 tầng thu gọn dần
    const tower1 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 16, 7.6), pink); tower1.position.set(0, 9.2, 15.5); g.add(tower1);
    const belt1 = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.65, 8.1), trimPink); belt1.position.set(0, 17.3, 15.5); g.add(belt1);
    const tower2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 13.5, 6.6), pink); tower2.position.set(0, 24.3, 15.5); g.add(tower2);
    const belt2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 7.2), trimPink); belt2.position.set(0, 31.2, 15.5); g.add(belt2);

    // Cửa chính & cửa sổ hoa hồng kính màu
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.2, 0.5), trimPink);
    doorFrame.position.set(0, 4.3, 19.3); g.add(doorFrame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.35), new THREE.MeshStandardMaterial({ color: '#4d3228', roughness: 0.82 }));
    door.position.set(0, 3.9, 19.48); g.add(door);
    const roseOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.35, 20), trimPink);
    roseOuter.rotation.x = Math.PI / 2; roseOuter.position.set(0, 11.8, 19.32); g.add(roseOuter);
    const roseGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.42, 18), stainedMat);
    roseGlass.rotation.x = Math.PI / 2; roseGlass.position.set(0, 11.8, 19.36); g.add(roseGlass);

    // Mặt đồng hồ & ô cửa chuông 4 mặt
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.28, 18), new THREE.MeshStandardMaterial({ color: '#f7f1de', roughness: 0.45 }));
    clock.rotation.x = Math.PI / 2; clock.position.set(0, 21.8, 18.88); g.add(clock);
    const louverMat = new THREE.MeshStandardMaterial({ color: '#392e33', roughness: 0.85 });
    for (const [lx, lz, ry] of [[0, 3.35, 0], [0, -3.35, 0], [3.35, 0, Math.PI / 2], [-3.35, 0, Math.PI / 2]]) {
      const lv = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.6, 0.22), louverMat);
      lv.position.set(lx, 26.8, 15.5 + lz); lv.rotation.y = ry; g.add(lv);
    }

    // Chóp tháp bát giác & tượng Con Gà đồng vàng
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.5, 13.5, 8), slate);
    spire.position.set(0, 38.2, 15.5); g.add(spire);
    const crossPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.2, 8), goldMat);
    crossPole.position.set(0, 45.8, 15.5); g.add(crossPole);
    const roosterGrp = new THREE.Group(); roosterGrp.position.set(0, 47.0, 15.5);
    const rBody = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), goldMat); rBody.scale.set(0.7, 0.85, 1.35); roosterGrp.add(rBody);
    const rNeck = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.75, 8), goldMat); rNeck.position.set(0, 0.48, 0.48); roosterGrp.add(rNeck);
    const rComb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.35), new THREE.MeshStandardMaterial({ color: '#d9483b', roughness: 0.4 }));
    rComb.position.set(0, 0.9, 0.55); roosterGrp.add(rComb);
    const rTail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 6), goldMat);
    rTail.rotation.x = -0.85; rTail.position.set(0, 0.45, -0.75); roosterGrp.add(rTail);
    g.add(roosterGrp);

    addShadow(g); root.add(g); W.addPost(cx, cz, 12);
  }

  // 6) Ga Đà Lạt (1056, -11) — Art-Deco 3 LangBiang gables, clock, stained glass, rails & detailed steam locomotive
  {
    const cx = 1056, cz = -11, by = heightAt(cx, cz) - 0.85;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = -Math.PI / 2;
    const yellow = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f2cf78', roughness: 0.84 });
    const trim = new THREE.MeshStandardMaterial({ color: '#f7f0df', roughness: 0.72 });
    const glassGlow = new THREE.MeshStandardMaterial({ color: '#3b5878', emissive: '#ffd27a', emissiveIntensity: 0.34, roughness: 0.2, metalness: 0.35 });
    const darkIron = new THREE.MeshStandardMaterial({ color: '#272b30', roughness: 0.45, metalness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d9b148', roughness: 0.3, metalness: 0.72 });
    const coachWood = new THREE.MeshStandardMaterial({ color: '#784830', roughness: 0.78 });

    // Raised stone platform & steps
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(40, 2.6, 18), new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#c9bfb0', roughness: 0.9 }));
    plinth.position.y = 0.2; g.add(plinth);
    const step = new THREE.Mesh(new THREE.BoxGeometry(14, 0.7, 2.4), trim);
    step.position.set(0, 1.3, 9.6); g.add(step);

    // Main Art-Deco body
    const body = new THREE.Mesh(new THREE.BoxGeometry(36, 9.8, 14), yellow);
    body.position.y = 6.2; g.add(body);
    addWindows(g, 36, 8.2, 14, 1, 7, 6.4, 0.52, 0.62);

    // Front portico canopy & pillars
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 4.4), roofTileMat);
    canopy.position.set(0, 5.1, 8.6); g.add(canopy);
    for (const px of [-5.8, -2.0, 2.0, 5.8]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.9, 0.65), trim);
      pil.position.set(px, 3.1, 10.2); g.add(pil);
    }

    // 3 iconic LangBiang triangular gables with cream bargeboard trim & stained glass
    for (let i = 0; i < 3; i++) {
      const gx = [-11, 0, 11][i];
      const h = i === 1 ? 12.2 : 10.6;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(6.8, h, 4), roofTileMat);
      peak.rotation.y = Math.PI / 4; peak.scale.set(1.0, 1.0, 1.48); peak.position.set(gx, 11.1 + h / 2, 0); g.add(peak);
      const face = new THREE.Mesh(new THREE.ConeGeometry(5.6, h - 1.2, 4), yellow);
      face.rotation.y = Math.PI / 4; face.scale.set(0.95, 1.0, 0.14); face.position.set(gx, 10.8 + (h - 1.2) / 2, 6.7); g.add(face);
      const stained = new THREE.Mesh(new THREE.CircleGeometry(i === 1 ? 1.7 : 1.35, 14), glassGlow);
      stained.position.set(gx, i === 1 ? 14.5 : 13.6, 7.22); g.add(stained);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(i === 1 ? 1.78 : 1.42, 0.16, 6, 16), trim);
      ring.position.set(gx, i === 1 ? 14.5 : 13.6, 7.25); g.add(ring);
    }
    // Iconic central station clock above entrance
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 16), trim);
    clockFace.rotation.x = Math.PI / 2; clockFace.position.set(0, 9.5, 7.22); g.add(clockFace);
    const clockHandH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), darkIron);
    clockHandH.position.set(0, 9.7, 7.36); g.add(clockHandH);
    const clockHandM = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.08), darkIron);
    clockHandM.position.set(0.22, 9.5, 7.36); g.add(clockHandM);

    // Steel rail tracks & sleepers in front
    for (const rz of [12.1, 13.9]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 0.2), darkIron);
      rail.position.set(-1.5, 1.6, rz); g.add(rail);
    }
    const sleeperMat = new THREE.MeshStandardMaterial({ color: '#4c3828', roughness: 0.92 });
    for (let sx = -17; sx <= 14; sx += 2.2) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 2.8), sleeperMat);
      sl.position.set(sx, 1.5, 13.0); g.add(sl);
    }

    // Detailed vintage steam locomotive
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 6.4, 14), darkIron);
    boiler.rotation.z = Math.PI / 2; boiler.position.set(-7, 4.1, 13.0); g.add(boiler);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), brassMat);
    dome.position.set(-6.4, 5.45, 13.0); g.add(dome);
    const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.35, 10), new THREE.MeshStandardMaterial({ color: '#fff3b8', emissive: '#ffdf78', emissiveIntensity: 0.9 }));
    headlight.rotation.z = Math.PI / 2; headlight.position.set(-3.7, 4.4, 13.0); g.add(headlight);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.8, 3.0), darkIron);
    cab.position.set(-11.1, 4.4, 13.0); g.add(cab);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 3.4), darkIron);
    cabRoof.position.set(-11.1, 6.38, 13.0); g.add(cabRoof);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.1, 10), darkIron);
    stack.position.set(-4.6, 6.0, 13.0); g.add(stack);
    const cow = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 4), darkIron);
    cow.rotation.z = -Math.PI / 2; cow.position.set(-3.1, 2.55, 13.0); g.add(cow);
    for (const wx of [-10.8, -8.8, -6.6, -4.6]) {
      for (const wz of [11.95, 14.05]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.24, 12), darkIron);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 2.35, wz); g.add(wh);
      }
    }

    // Vintage wooden passenger carriage
    const coach = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.4, 2.9), coachWood);
    coach.position.set(4.5, 4.1, 13.0); g.add(coach);
    const coachRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.55, 3.15), darkIron);
    coachRoof.position.set(4.5, 5.95, 13.0); g.add(coachRoof);
    for (let i = 0; i < 5; i++) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.1, 3.04), glassGlow);
      cw.position.set(0.3 + i * 2.1, 4.5, 13.0); g.add(cw);
    }
    for (const wx of [0.2, 1.8, 7.2, 8.8]) {
      for (const wz of [12.0, 14.0]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 10), darkIron);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 2.2, wz); g.add(wh);
      }
    }

    const sp = makeLabelSprite('Ga Đà Lạt', 'rgba(42, 32, 22, 0.86)', '#fff4d6', 20);
    sp.position.set(0, 26.5, 0); g.add(sp);
    addShadow(g); root.add(g); W.addPost(cx, cz, 12.5);
  }

  // 7) Cao đẳng Sư phạm Đà Lạt (1133, -310) — signature sweeping curved crescent arc & tall bell tower
  {
    const cx = 1133, cz = -310, by = heightAt(cx, cz) - 0.25;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const brick = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#b85341', roughness: 0.86 });
    const trim = new THREE.MeshStandardMaterial({ color: '#f3ead9', roughness: 0.78 });
    const R = 52;
    const segs = 9;
    const startA = -0.58, endA = 0.58;
    const segLen = (R * (endA - startA) / segs) + 1.0;

    // Articulated crescent-arc brick wing
    for (let i = 0; i < segs; i++) {
      const a = startA + (i + 0.5) * (endA - startA) / segs;
      const sx = Math.sin(a) * R;
      const sz = Math.cos(a) * R - R + 12;
      const seg = new THREE.Group();
      seg.position.set(sx, 0, sz);
      seg.rotation.y = a;

      const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 13.0, 9.6), brick);
      wall.position.y = 6.5; seg.add(wall);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.4, 0.65, 10.6), trim);
      cornice.position.y = 13.1; seg.add(cornice);

      // Pitched terracotta roof along each arc segment
      const roofP = new THREE.Mesh(new THREE.ConeGeometry(segLen * 0.76, 4.4, 4), roofTileMat);
      roofP.rotation.y = Math.PI / 4; roofP.scale.set(1.0, 1.0, 1.02); roofP.position.y = 15.3; seg.add(roofP);

      // Arched corridor windows (2 levels)
      for (const wy of [4.2, 9.2]) {
        for (const wx of [-segLen * 0.25, segLen * 0.25]) {
          for (const szSide of [-1, 1]) {
            const wt = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.55, 0.16), trim);
            wt.position.set(wx, wy, szSide * 4.86); seg.add(wt);
            const wg = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.2), winGlassMat);
            wg.position.set(wx, wy, szSide * 4.92); seg.add(wg);
          }
        }
      }
      // Courtyard colonnade pillar on front side
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 12.6, 8), trim);
      col.position.set(-segLen * 0.48, 6.3, 5.15); seg.add(col);
      g.add(seg);
    }

    // Tall iconic brick bell tower anchored at east end of the arc
    const ta = endA + 0.08;
    const tx = Math.sin(ta) * R;
    const tz = Math.cos(ta) * R - R + 12;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.8, 38.5, 7.8), brick);
    tower.position.set(tx, 19.25, tz); g.add(tower);
    for (const ty of [14, 26, 33, 38.2]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.6, 8.5), trim);
      band.position.set(tx, ty, tz); g.add(band);
    }
    // Belfry arches & clock circles
    for (let side = 0; side < 4; side++) {
      const sa = side * Math.PI / 2;
      const ar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 0.25), winGlassMat);
      ar.position.set(tx + Math.sin(sa) * 3.92, 35.4, tz + Math.cos(sa) * 3.92);
      ar.rotation.y = sa; g.add(ar);
    }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(5.8, 9.8, 4), roofTileMat);
    cap.rotation.y = Math.PI / 4; cap.position.set(tx, 43.2, tz); g.add(cap);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 3.2, 6), new THREE.MeshStandardMaterial({ color: '#e5be4f', metalness: 0.7, roughness: 0.25 }));
    finial.position.set(tx, 49.0, tz); g.add(finial);

    const sp = makeLabelSprite('Cao đẳng Sư phạm', 'rgba(84, 34, 28, 0.86)', '#fff4e6', 24);
    sp.position.set(0, 26, 12); g.add(sp);
    addShadow(g); root.add(g);
    W.addPost(cx, cz + 10, 11);
    W.addPost(cx + tx, cz + tz, 5.2);
  }

  // 8) Crazy House (-1612, 796) — organic fairytale tree-trunk towers, root buttresses & sinuous bridges
  {
    const cx = -1612, cz = 796, by = heightAt(cx, cz) - 0.35;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const barkMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#8a6649', roughness: 0.92 });
    const barkDark = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#614632', roughness: 0.94 });
    const mossMat = new THREE.MeshStandardMaterial({ color: '#537a47', roughness: 0.88 });
    const warmWin = new THREE.MeshStandardMaterial({ color: '#ffd98e', emissive: '#ffab42', emissiveIntensity: 0.55, roughness: 0.2 });

    // Central giant tree-trunk tower
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 6.8, 17, 10), barkMat);
    t1.position.set(-6.5, 8.5, 0); t1.rotation.z = -0.06; g.add(t1);
    const t1Bulge = new THREE.Mesh(new THREE.DodecahedronGeometry(5.1, 1), barkMat);
    t1Bulge.scale.set(1.05, 0.85, 0.95); t1Bulge.position.set(-6.8, 15.8, 0.2); g.add(t1Bulge);
    const t1Moss = new THREE.Mesh(new THREE.DodecahedronGeometry(4.7, 1), mossMat);
    t1Moss.scale.set(1.15, 0.42, 1.05); t1Moss.position.set(-6.9, 18.8, 0.2); g.add(t1Moss);

    // Tall twisted spire tower
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.8, 22, 10), barkDark);
    t2.position.set(7.2, 11.0, -3.2); t2.rotation.z = 0.08; g.add(t2);
    const t2Dome = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), mossMat);
    t2Dome.scale.set(1.12, 0.72, 1.08); t2Dome.position.set(7.6, 22.0, -3.2); g.add(t2Dome);

    // Third lower mushroom-like pavilion tower
    const t3 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 12.5, 9), barkMat);
    t3.position.set(1.2, 6.2, 9.2); t3.rotation.x = 0.07; g.add(t3);
    const t3Cap = new THREE.Mesh(new THREE.SphereGeometry(4.8, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: '#b85c3a', roughness: 0.85 }));
    t3Cap.position.set(1.2, 11.8, 9.6); g.add(t3Cap);

    // Flaring root buttresses hugging the terrain
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rootB = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8.5, 6), barkDark);
      rootB.position.set(-6.5 + Math.cos(a) * 5.8, 2.2, Math.sin(a) * 5.8);
      rootB.rotation.set(Math.sin(a) * 0.58, 0, -Math.cos(a) * 0.58);
      g.add(rootB);
    }

    // Sinuous curving elevated walkways connecting the 3 towers
    const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.35, 2.5), barkMat);
    bridge1.position.set(0.3, 12.4, -1.6); bridge1.rotation.set(0.08, 0.22, 0.16); g.add(bridge1);
    const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 2.2), barkDark);
    bridge2.position.set(-2.8, 8.6, 5.2); bridge2.rotation.set(-0.08, -0.82, -0.14); g.add(bridge2);

    // Whimsical glowing oval/arched windows
    for (const [wx, wy, wz, wr] of [
      [-6.5, 7.2, 5.2, 0.95], [-7.2, 12.2, 4.3, 0.8], [-5.2, 16.0, 4.7, 0.85],
      [7.1, 8.0, 2.1, 0.85], [7.8, 15.2, 1.6, 0.78], [1.2, 7.2, 13.0, 0.9],
    ]) {
      const win = new THREE.Mesh(new THREE.SphereGeometry(wr, 8, 8), warmWin);
      win.scale.set(0.85, 1.18, 0.35); win.position.set(wx, wy, wz); g.add(win);
    }

    const sp = makeLabelSprite('Crazy House', 'rgba(64, 42, 30, 0.86)', '#ffe9c6', 20);
    sp.position.set(0, 28.5, 0); g.add(sp);
    addShadow(g); root.add(g);
    W.addPost(cx - 6.5, cz, 6.2);
    W.addPost(cx + 7.2, cz - 3.2, 5.4);
    W.addPost(cx + 1.2, cz + 9.2, 4.2);
  }

  // 9) Dinh III (-1742, 1305) — Biệt thự Art-Deco trắng kem, ban công bo cong, cánh đối xứng, pergola & tam cấp
  {
    const cx = -1742, cz = 1305, by = heightAt(cx, cz) - 0.45;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.35;
    const villaMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f3e3b8', roughness: 0.84 });
    const stone = new THREE.MeshStandardMaterial({ color: '#9c9487', roughness: 0.9 });
    const darkWood = new THREE.MeshStandardMaterial({ color: '#5b3f2f', roughness: 0.78 });

    // Sân nền & bậc tam cấp mặt tiền
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(36, 2.8, 20), plasterCream); terrace.position.y = 1.4; g.add(terrace);
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(9.5 - s * 0.6, 0.42, 1.4), stone);
      step.position.set(0, 0.21 + s * 0.42, 11.4 - s * 0.45); g.add(step);
    }

    // Khối chính 2 tầng & 2 cánh đối xứng
    const main = new THREE.Mesh(new THREE.BoxGeometry(28, 9.0, 14), villaMat); main.position.y = 7.3; g.add(main);
    addWindows(g, 28, 8.0, 14, 2, 6, 7.3, 0.56, 0.56);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.4, 11.5), villaMat);
      side.position.set(sx * 16.5, 6.5, -0.5); g.add(side);
      const sideParapet = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.8, 11.8), winTrimMat);
      sideParapet.position.set(sx * 16.5, 10.6, -0.5); g.add(sideParapet);
    }

    // Ban công bán nguyệt bo cong & hàng cột sảnh trước
    const bay = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 8.6, 16, 1, false, -Math.PI / 2, Math.PI), villaMat);
    bay.position.set(0, 7.1, 7.0); g.add(bay);
    const balcFloor = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.3, 0.35, 18, 1, false, -Math.PI / 2, Math.PI), winTrimMat);
    balcFloor.position.set(0, 7.2, 7.0); g.add(balcFloor);
    const balcRail = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, 1.0, 18, 1, true, -Math.PI / 2, Math.PI), winTrimMat);
    balcRail.position.set(0, 7.85, 7.0); g.add(balcRail);
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.42;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.2, 8), winTrimMat);
      col.position.set(Math.sin(a) * 4.9, 4.9, 7.0 + Math.cos(a) * 4.9); g.add(col);
    }

    // Khối sân thượng tầng 3 & giàn pergola
    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 11), villaMat); penthouse.position.set(-5.5, 13.9, -0.5); g.add(penthouse);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.85, 14.6), winTrimMat); parapet.position.set(0, 12.2, 0); g.add(parapet);
    for (let i = 0; i < 6; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 6.2), darkWood);
      beam.position.set(3.0 + i * 1.4, 14.5, 1.5); g.add(beam);
    }
    for (const sx of [2.8, 10.2]) for (const sz of [-1.2, 4.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.5, 0.32), winTrimMat);
      post.position.set(sx, 13.3, sz); g.add(post);
    }

    addShadow(g); root.add(g); W.addPost(cx, cz, 14);
  }

  // 10) Nhà thờ Domaine de Marie (-1590, -918) — Cầu thang đôi hai bên, mặt tiền hồng tam giác, hoa hồng & mái nhà rông hai tầng
  {
    const cx = -1590, cz = -918, by = heightAt(cx, cz) - 0.45;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.5;
    const roseMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#c86a72', roughness: 0.84 });
    const darkRoof = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#7a3328', roughness: 0.82 });
    const stone = new THREE.MeshStandardMaterial({ color: '#9c9288', roughness: 0.9 });
    const stainedMat = new THREE.MeshStandardMaterial({ color: '#5678a6', emissive: '#ffbe6b', emissiveIntensity: 0.24, roughness: 0.35 });

    // Bệ sảnh cao & cầu thang đôi uốn hai bên
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(19, 2.2, 32), stone); plinth.position.y = 1.1; g.add(plinth);
    const porch = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 5.2), stone); porch.position.set(0, 1.1, 17.5); g.add(porch);
    for (const sx of [-1, 1]) {
      for (let s = 0; s < 5; s++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 3.2), stone);
        st.position.set(sx * (6.6 + (4 - s) * 0.72), 0.21 + s * 0.42, 17.5); g.add(st);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 0.25), winTrimMat);
      rail.position.set(sx * 7.8, 1.8, 19.0); rail.rotation.z = -sx * 0.42; g.add(rail);
    }

    // Chính điện màu hồng đặc trưng
    const nave = new THREE.Mesh(new THREE.BoxGeometry(15.5, 11.5, 28), roseMat); nave.position.y = 7.95; g.add(nave);
    addSideWindows(g, 15.5, 9.6, 28, 1, 5, 8.2, 0.34, 0.68);

    // Tam giác đầu hồi mặt tiền, cửa chính, cửa sổ hoa hồng & thánh giá
    const gable = new THREE.Mesh(new THREE.ConeGeometry(8.6, 6.2, 3), roseMat);
    gable.rotation.y = Math.PI / 2; gable.scale.set(0.25, 1, 1.15); gable.position.set(0, 16.5, 13.8); g.add(gable);
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.2, 0.35), new THREE.MeshStandardMaterial({ color: '#4d3228', roughness: 0.82 }));
    door.position.set(0, 4.8, 14.1); g.add(door);
    const roseTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.32, 20), winTrimMat);
    roseTrim.rotation.x = Math.PI / 2; roseTrim.position.set(0, 11.4, 14.08); g.add(roseTrim);
    const roseGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.38, 18), stainedMat);
    roseGlass.rotation.x = Math.PI / 2; roseGlass.position.set(0, 11.4, 14.12); g.add(roseGlass);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.2, 0.42), winTrimMat); crossV.position.set(0, 20.6, 14.0); g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.42), winTrimMat); crossH.position.set(0, 21.3, 14.0); g.add(crossH);

    // Mái nhà rông Tây Nguyên dốc đứng hai tầng
    const roofLower = new THREE.Mesh(new THREE.ConeGeometry(13.2, 7.2, 4), darkRoof);
    roofLower.rotation.y = Math.PI / 4; roofLower.scale.set(1.02, 1.0, 1.9); roofLower.position.y = 16.8; g.add(roofLower);
    const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(9.6, 9.2, 4), darkRoof);
    roofUpper.rotation.y = Math.PI / 4; roofUpper.scale.set(0.95, 1.0, 1.82); roofUpper.position.y = 21.2; g.add(roofUpper);

    addShadow(g); root.add(g); W.addPost(cx, cz, 12);
  }

  // 11) Thiền viện Trúc Lâm (-1000, 1280) — hilltop curved multi-tier temple, tam quan gate & bell tower
  {
    const cx = -1000, cz = 1280, by = heightAt(cx, cz) - 0.6;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const stoneMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#cbc3b4', roughness: 0.92 });
    const templeYellow = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f0cf72', roughness: 0.85 });
    const templeRoof = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#a83b28', roughness: 0.78 });
    const teakMat = new THREE.MeshStandardMaterial({ color: '#5b3622', roughness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#dfb13e', metalness: 0.65, roughness: 0.28 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: '#9c7834', metalness: 0.72, roughness: 0.32 });

    // Stone courtyard plinth (compact & flush with leveled hilltop pad)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(46, 2.6, 38), stoneMat);
    plinth.position.set(0, 1.3, 2); plinth.receiveShadow = true; g.add(plinth);
    // Front courtyard steps
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(11, 0.55, 2.2 - s * 0.55), stoneMat);
      step.position.set(0, 4.15 - s * 0.5, 21.8 + s * 0.8); g.add(step);
    }

    // Chánh điện (Main Hall) centered at (0, 4.4, -2)
    const hall = new THREE.Group(); hall.position.set(0, 4.4, -2);
    const hallBase = new THREE.Mesh(new THREE.BoxGeometry(24, 1.6, 17), stoneMat);
    hallBase.position.y = 0.8; hall.add(hallBase);
    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(20, 7.2, 13), templeYellow);
    hallBody.position.y = 5.2; hall.add(hallBody);
    addWindows(hall, 20, 5.4, 13, 1, 4, 5.4, 0.44, 0.58);
    addSideWindows(hall, 20, 5.4, 13, 1, 3, 5.4, 0.44, 0.58);

    // Front double wooden door
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 0.36), teakMat);
    doorFrame.position.set(0, 4.0, 6.6); hall.add(doorFrame);
    // Veranda wooden pillars
    for (const px of [-8.8, -5.2, -2.5, 2.5, 5.2, 8.8]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 7.0, 8), teakMat);
      pil.position.set(px, 5.1, 7.9); hall.add(pil);
    }

    // Lower curved multi-tier temple roof
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(18.5, 4.6, 4), templeRoof);
    lowerRoof.rotation.y = Math.PI / 4; lowerRoof.scale.set(1.18, 1, 0.82); lowerRoof.position.y = 10.7; hall.add(lowerRoof);
    // Corner upturned eave tips (subtle curved Vietnamese temple silhouette)
    for (const [ex, ez] of [[-13.8, -9.2], [13.8, -9.2], [-13.8, 9.2], [13.8, 9.2]]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, 0.8), templeRoof);
      tip.position.set(ex, 9.1, ez);
      tip.rotation.y = Math.atan2(ex, ez) + Math.PI / 4;
      tip.rotation.z = ex > 0 ? 0.32 : -0.32;
      hall.add(tip);
    }
    // Upper clerestory & second roof tier
    const clerestory = new THREE.Mesh(new THREE.BoxGeometry(13.5, 2.8, 8.4), templeYellow);
    clerestory.position.y = 12.6; hall.add(clerestory);
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 4.2, 4), templeRoof);
    upperRoof.rotation.y = Math.PI / 4; upperRoof.scale.set(1.22, 1, 0.82); upperRoof.position.y = 15.8; hall.add(upperRoof);
    // Gold roof ridge & center finial
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.5, 0.65), goldMat);
    ridge.position.y = 17.8; hall.add(ridge);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), goldMat);
    finial.position.y = 18.6; hall.add(finial);
    g.add(hall);

    // Tháp chuông (Bell Tower) at east-front (14.5, 4.4, 10)
    const bt = new THREE.Group(); bt.position.set(14.5, 4.4, 10);
    const btBase = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 6.2), stoneMat);
    btBase.position.y = 1.1; bt.add(btBase);
    for (const [px, pz] of [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.8, 8), teakMat);
      col.position.set(px, 5.6, pz); bt.add(col);
    }
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.35, 2.4, 14), bronzeMat);
    bell.position.y = 6.0; bt.add(bell);
    const btRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.4, 4), templeRoof);
    btRoof1.rotation.y = Math.PI / 4; btRoof1.position.y = 9.8; bt.add(btRoof1);
    const btCore = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 3.4), templeYellow);
    btCore.position.y = 11.2; bt.add(btCore);
    const btRoof2 = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.6, 4), templeRoof);
    btRoof2.rotation.y = Math.PI / 4; btRoof2.position.y = 13.0; bt.add(btRoof2);
    const btTop = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.3, 6), goldMat);
    btTop.position.y = 14.8; bt.add(btTop);
    g.add(bt);

    // Cổng Tam Quan (Courtyard Gate) at front (0, 4.4, 16.5)
    const gate = new THREE.Group(); gate.position.set(0, 4.4, 16.5);
    const pierPositions = [
      [-6.8, 6.2, 1.5], [-2.8, 8.2, 1.7], [2.8, 8.2, 1.7], [6.8, 6.2, 1.5],
    ];
    for (const [px, ph, pw] of pierPositions) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pw), templeYellow);
      pier.position.set(px, ph / 2, 0); gate.add(pier);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(pw * 0.95, 1.1, 4), templeRoof);
      cap.rotation.y = Math.PI / 4; cap.position.set(px, ph + 0.55, 0); gate.add(cap);
    }
    // Center gate lintel & roof
    const lintelC = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.3, 1.9), templeYellow);
    lintelC.position.set(0, 6.6, 0); gate.add(lintelC);
    const roofC = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), templeRoof);
    roofC.rotation.y = Math.PI / 4; roofC.scale.set(1.25, 1, 0.58); roofC.position.set(0, 8.2, 0); gate.add(roofC);
    // Side gate lintels & mini roofs
    for (const sx of [-4.8, 4.8]) {
      const lintelS = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.5), templeYellow);
      lintelS.position.set(sx, 5.1, 0); gate.add(lintelS);
      const roofS = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.5, 4), templeRoof);
      roofS.rotation.y = Math.PI / 4; roofS.scale.set(1.18, 1, 0.62); roofS.position.set(sx, 6.2, 0); gate.add(roofS);
    }
    g.add(gate);

    addShadow(g); root.add(g);
    const tlLabel = makeLabelSprite('Thiền viện Trúc Lâm');
    tlLabel.position.set(cx, by + 25.5, cz - 2);
    root.add(tlLabel);
    W.addPost(cx, cz - 2, 11.5);          // Main hall collision
    W.addPost(cx + 14.5, cz + 10, 3.6);   // Bell tower collision
    W.addPost(cx - 5.2, cz + 16.5, 1.4);  // Gate left piers
    W.addPost(cx + 5.2, cz + 16.5, 1.4);  // Gate right piers
  }

  // 12) Hồ Tuyền Lâm scenic pier / lookout deck (300, 222) — wooden deck over Hồ Lắng water edge (wy = 6.19)
  const lanterns = [];
  {
    const cx = 300, cz = 222;
    const waterY = 6.19;
    const deckY = 6.75;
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

    addShadow(g); root.add(g);
    const htLabel = makeLabelSprite('Hồ Tuyền Lâm');
    htLabel.position.set(cx, deckY + 10.5, cz);
    root.add(htLabel);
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
