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

  // 1) Quảng trường Lâm Viên (11, 321) — Atiso & Dã Quỳ
  {
    const cx = 11, cz = 321, by = heightAt(cx, cz);
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(52, 54, 1.4, 48), new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.92 }));
    plaza.position.y = -0.45; plaza.receiveShadow = true; g.add(plaza);
    const atiso = new THREE.Mesh(new THREE.IcosahedronGeometry(11, 1), new THREE.MeshStandardMaterial({ color: '#398e62', roughness: 0.22, metalness: 0.25, emissive: '#16452e', emissiveIntensity: 0.28 }));
    atiso.scale.set(0.9, 1.42, 0.9); atiso.position.set(-18, 12.8, 14); g.add(atiso);
    const atisoBase = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 8.6, 3.4, 10), new THREE.MeshStandardMaterial({ color: '#2b5e42', roughness: 0.6 }));
    atisoBase.position.set(-18, 1.7, 14); g.add(atisoBase);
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
    addShadow(g); plaza.castShadow = false; root.add(g);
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

  // 3) Thủy Tạ (-512, 66)
  {
    const x = -512, z = 66, y = Math.max(0.5, heightAt(x, z));
    const g = new THREE.Group(); g.position.set(x, y, z);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 3.2, 20), whiteMat); deck.position.y = 0.5; g.add(deck);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 6.2, 20), whiteMat); top.position.y = 5.2; g.add(top);
    const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(12.16, 12.16, 3.1, 20, 1, true), winGlassMat); glassBand.position.y = 5.3; g.add(glassBand);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.2, 8), winTrimMat);
      pil.position.set(Math.cos(a) * 12.2, 5.2, Math.sin(a) * 12.2); g.add(pil);
    }
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 1.0, 20), new THREE.MeshStandardMaterial({ color: '#39705b', roughness: 0.6 }));
    roof.position.y = 8.6; g.add(roof);
    addShadow(g); root.add(g); W.addPost(x, z, 13.5);
  }

  // 4) Chợ Đà Lạt (-839, -100)
  {
    const cx = -839, cz = -100, by = heightAt(cx, cz) - 1.5;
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

  // 5) Nhà thờ Con Gà (-860, 575)
  {
    const cx = -860, cz = 575, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.85;
    const pink = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#d47f78', roughness: 0.85 });
    const slate = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#5b535e', roughness: 0.82 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 13.5, 34), pink); nave.position.y = 6.75; g.add(nave);
    addSideWindows(g, 16, 11.2, 34, 1, 6, 7.2, 0.36, 0.72);
    const nr = new THREE.Mesh(new THREE.ConeGeometry(12.2, 6.8, 4), slate); nr.rotation.y = Math.PI / 4; nr.scale.set(1, 1, 2.15); nr.position.y = 16.7; g.add(nr);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7, 30.5, 7), pink); tower.position.set(0, 15.25, 15.5); g.add(tower);
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.25, 16), new THREE.MeshStandardMaterial({ color: '#f7f1de', roughness: 0.45 }));
    clock.rotation.x = Math.PI / 2; clock.position.set(0, 22.8, 19.05); g.add(clock);
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 0.35), new THREE.MeshStandardMaterial({ color: '#4d3228', roughness: 0.82 }));
    door.position.set(0, 2.7, 19.02); g.add(door);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 12.5, 4), slate); spire.rotation.y = Math.PI / 4; spire.position.set(0, 36.5, 15.5); g.add(spire);
    const rooster = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), new THREE.MeshStandardMaterial({ color: '#f5cb42', metalness: 0.7, roughness: 0.25 }));
    rooster.position.set(0, 43.3, 15.5); g.add(rooster);
    addShadow(g); root.add(g); W.addPost(cx, cz, 12);
  }

  // 6) Ga Đà Lạt (1056, -11) — 3 iconic triangular gables + steam locomotive
  {
    const cx = 1056, cz = -11, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = -Math.PI / 2;
    const yellow = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f2cf78', roughness: 0.84 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(36, 10.5, 14), yellow); body.position.y = 5.25; g.add(body);
    addWindows(g, 36, 8.8, 14, 1, 7, 5.6, 0.5, 0.62);
    for (const gx of [-11, 0, 11]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(6.8, 11, 4), roofTileMat);
      peak.rotation.y = Math.PI / 4; peak.scale.set(1.0, 1.0, 1.45); peak.position.set(gx, 15.7, 0); g.add(peak);
    }
    const darkIron = new THREE.MeshStandardMaterial({ color: '#272b30', roughness: 0.45, metalness: 0.6 });
    const coachWood = new THREE.MeshStandardMaterial({ color: '#784830', roughness: 0.78 });
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 6.2, 12), darkIron);
    boiler.rotation.z = Math.PI / 2; boiler.position.set(-7, 3.8, 12); g.add(boiler);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 2.8), darkIron); cab.position.set(-11, 4.1, 12); g.add(cab);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.2, 8), darkIron); stack.position.set(-4.6, 5.7, 12); g.add(stack);
    const coach = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.3, 2.8), coachWood); coach.position.set(4.5, 3.8, 12); g.add(coach);
    addShadow(g); root.add(g); W.addPost(cx, cz, 12);
  }

  // 7) Cao đẳng Sư phạm Đà Lạt (1133, -310)
  {
    const cx = 1133, cz = -310, by = heightAt(cx, cz) - 1.5;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const brick = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#b85341', roughness: 0.86 });
    const arc = new THREE.Mesh(new THREE.BoxGeometry(54, 13.5, 12), brick); arc.position.y = 6.75; g.add(arc);
    addWindows(g, 54, 12.2, 12, 2, 12, 6.8, 0.56, 0.56);
    const arcRoof = new THREE.Mesh(new THREE.BoxGeometry(55, 1.2, 13), roofTileMat); arcRoof.position.y = 14.0; g.add(arcRoof);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.5, 37.5, 7.5), brick); tower.position.set(27, 18.75, 0); g.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(5.5, 9, 4), roofTileMat); cap.rotation.y = Math.PI / 4; cap.position.set(27, 41.5, 0); g.add(cap);
    addShadow(g); root.add(g); W.addPost(cx, cz, 16);
  }

  // 8) Crazy House (-1612, 796)
  {
    const cx = -1612, cz = 796, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const barkMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#8a6b52', roughness: 0.9 });
    const mossMat = new THREE.MeshStandardMaterial({ color: '#58784c', roughness: 0.88 });
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 16, 10), barkMat); t1.position.set(-7, 8, 0); g.add(t1);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 5.4, 19, 10), barkMat); t2.position.set(7, 9.5, -3); g.add(t2);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(15, 1.4, 2.6), barkMat); bridge.position.set(0, 11, -1.5); bridge.rotation.z = 0.14; g.add(bridge);
    const dome = new THREE.Mesh(new THREE.DodecahedronGeometry(4.5, 1), mossMat); dome.position.set(7, 19.5, -3); g.add(dome);
    addShadow(g); root.add(g); W.addPost(cx, cz, 11);
  }

  // 9) Dinh III (-1742, 1305)
  {
    const cx = -1742, cz = 1305, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.35;
    const villaMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f2dea8', roughness: 0.84 });
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(34, 3.2, 18), plasterCream); terrace.position.y = 1.6; g.add(terrace);
    const main = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 14), villaMat); main.position.y = 7.6; g.add(main);
    addWindows(g, 28, 8.2, 14, 2, 6, 7.6, 0.56, 0.56);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 12), villaMat); wing.position.set(-8, 14.1, 0); g.add(wing);
    addShadow(g); root.add(g); W.addPost(cx, cz, 14);
  }

  // 10) Nhà thờ Domaine de Marie (-1590, -918)
  {
    const cx = -1590, cz = -918, by = heightAt(cx, cz) - 1.8;
    const g = new THREE.Group(); g.position.set(cx, by, cz); g.rotation.y = 0.5;
    const roseMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#c86a72', roughness: 0.84 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(15, 11.5, 28), roseMat); nave.position.y = 5.75; g.add(nave);
    addSideWindows(g, 15, 9.6, 28, 1, 5, 6.2, 0.36, 0.68);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 0.45), winTrimMat); crossV.position.set(0, 8.5, 14.2); g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.45), winTrimMat); crossH.position.set(0, 9.2, 14.2); g.add(crossH);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 9.5, 4), roofTileMat);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.0, 1.0, 1.85); roof.position.y = 16.2; g.add(roof);
    addShadow(g); root.add(g); W.addPost(cx, cz, 12);
  }

  // 11) Thiền viện Trúc Lâm (-1000, 1280) — hilltop curved multi-tier temple, tam quan gate & bell tower
  {
    const cx = -1000, cz = 1280, by = heightAt(cx, cz) - 2.2;
    const g = new THREE.Group(); g.position.set(cx, by, cz);
    const stoneMat = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#cbc3b4', roughness: 0.92 });
    const templeYellow = new THREE.MeshStandardMaterial({ map: W.texPlaster, color: '#f0cf72', roughness: 0.85 });
    const templeRoof = new THREE.MeshStandardMaterial({ map: W.texRoofTile, color: '#a83b28', roughness: 0.78 });
    const teakMat = new THREE.MeshStandardMaterial({ color: '#5b3622', roughness: 0.78 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#dfb13e', metalness: 0.65, roughness: 0.28 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: '#9c7834', metalness: 0.72, roughness: 0.32 });

    // Stone courtyard plinth seated deep into the hill slope
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(46, 6.4, 38), stoneMat);
    plinth.position.set(0, 1.2, 2); plinth.receiveShadow = true; g.add(plinth);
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
