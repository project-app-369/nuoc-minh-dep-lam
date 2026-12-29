// Real-world Da Lat map loader & 3D/2D renderer from Overture Maps 2026-12-16.0 + AWS Terrain Tiles DEM.
// Includes landmark footprint clearing, spatial-hash building & road queries, and lake shoreline collision.
import * as THREE from 'three';

function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

// Zones cleared of generic Overture building footprints where custom detailed landmarks stand
const LANDMARK_CLEAR_ZONES = [
  { x: 11, z: 321, r: 58 },      // Quảng trường Lâm Viên
  { x: -512, z: 66, r: 24 },     // Thủy Tạ
  { x: -839, z: -100, r: 34 },   // Chợ Đà Lạt
  { x: -860, z: 575, r: 30 },    // Nhà thờ Con Gà
  { x: 1056, z: -11, r: 32 },    // Ga Đà Lạt + đầu máy hơi nước
  { x: 1133, z: -310, r: 38 },   // Cao đẳng Sư phạm Đà Lạt
  { x: 359, z: -763, r: 42 },    // Vườn hoa TP Đà Lạt
  { x: -1612, z: 796, r: 30 },   // Crazy House (Biệt thự Hằng Nga)
  { x: -1742, z: 1305, r: 34 },  // Dinh III (Bảo Đại)
  { x: -1590, z: -918, r: 30 },  // Nhà thờ Domaine de Marie
];

function distSegSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return (px - ax) * (px - ax) + (pz - az) * (pz - az);
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  const qx = ax + t * dx, qz = az + t * dz;
  return (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
}

/**
 * Loads ./data/dalat.json and builds terrain, real water polygons, real road ribbons,
 * merged real building blocks with slope-embedded foundations, and spatial collision indices.
 */
export async function loadDaLatRealMap(url = './data/dalat.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`dalat.json HTTP ${res.status}`);
  const data = await res.json();
  const { meta, h, water, roads, bld, green } = data;
  const { x0, x1, z0, z1, step, nx, nz } = meta;

  function heightAt(x, z) {
    const u = clamp((x - x0) / step, 0, nx - 1.001);
    const v = clamp((z - z0) / step, 0, nz - 1.001);
    const i = u | 0, j = v | 0;
    const fx = u - i, fz = v - j;
    const k = j * nx + i;
    const h00 = h[k], h10 = h[k + 1], h01 = h[k + nx], h11 = h[k + nx + 1];
    return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
  }

  function pointInPoly(x, z, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
      const xi = pts[i], zi = pts[i + 1], xj = pts[j], zj = pts[j + 1];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  const lakePolys = water.filter(w => w.n === 'Hồ Xuân Hương' && w.p.length >= 6);
  function inLake(x, z) {
    for (const w of lakePolys) if (pointInPoly(x, z, w.p)) return true;
    return false;
  }

  function isClearedLandmark(cx, cz) {
    for (const z of LANDMARK_CLEAR_ZONES) {
      if (Math.hypot(cx - z.x, cz - z.z) < z.r) return true;
    }
    return false;
  }

  // ---------- Spatial hash grids (40m cells) for fast building & road checks ----------
  const CELL = 40;
  const bldGrid = new Map();
  const roadGrid = new Map();
  const keyOf = (gx, gz) => `${gx},${gz}`;

  function insertBox(grid, box) {
    const gx0 = Math.floor(box.x0 / CELL), gx1 = Math.floor(box.x1 / CELL);
    const gz0 = Math.floor(box.z0 / CELL), gz1 = Math.floor(box.z1 / CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        const k = keyOf(gx, gz);
        let arr = grid.get(k);
        if (!arr) { arr = []; grid.set(k, arr); }
        arr.push(box);
      }
    }
  }

  const mainRoadKinds = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian']);
  for (const r of roads) {
    if (!mainRoadKinds.has(r.k) || r.p.length < 4) continue;
    const half = Math.max(2.2, (r.w || 5.5) * 0.5);
    for (let i = 0; i < r.p.length - 2; i += 2) {
      const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3];
      insertBox(roadGrid, {
        ax, az, bx, bz, half, name: r.n || '', k: r.k,
        x0: Math.min(ax, bx) - half - 2, x1: Math.max(ax, bx) + half + 2,
        z0: Math.min(az, bz) - half - 2, z1: Math.max(az, bz) + half + 2,
      });
    }
  }

  function nearRoad(x, z, pad = 1.5) {
    const arr = roadGrid.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!arr) return false;
    for (const s of arr) {
      const lim = s.half + pad;
      if (distSegSq(x, z, s.ax, s.az, s.bx, s.bz) < lim * lim) return true;
    }
    return false;
  }

  function roadNameAt(x, z, maxDist = 18) {
    const arr = roadGrid.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!arr) return '';
    let best = '', bd = maxDist * maxDist;
    for (const s of arr) {
      if (!s.name) continue;
      const d2 = distSegSq(x, z, s.ax, s.az, s.bx, s.bz);
      if (d2 < bd) { bd = d2; best = s.name; }
    }
    return best;
  }

  function inBuilding(x, z, pad = 0.8) {
    const arr = bldGrid.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!arr) return false;
    for (const b of arr) {
      if (x >= b.x0 - pad && x <= b.x1 + pad && z >= b.z0 - pad && z <= b.z1 + pad) return true;
    }
    return false;
  }

  function resolveBuildings(p, rad = 0.65) {
    const gx = Math.floor(p.x / CELL), gz = Math.floor(p.z / CELL);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const arr = bldGrid.get(keyOf(gx + ox, gz + oz));
        if (!arr) continue;
        for (const b of arr) {
          if (p.x < b.x0 - rad || p.x > b.x1 + rad || p.z < b.z0 - rad || p.z > b.z1 + rad) continue;
          const cx = clamp(p.x, b.x0, b.x1);
          const cz = clamp(p.z, b.z0, b.z1);
          const dx = p.x - cx, dz = p.z - cz;
          const d = Math.hypot(dx, dz);
          if (d < rad) {
            if (d > 0.001) {
              p.x = cx + (dx / d) * rad;
              p.z = cz + (dz / d) * rad;
            } else {
              // Inside box: push to nearest edge
              const dl = p.x - b.x0, dr = b.x1 - p.x, dt = p.z - b.z0, db = b.z1 - p.z;
              const m = Math.min(dl, dr, dt, db);
              if (m === dl) p.x = b.x0 - rad;
              else if (m === dr) p.x = b.x1 + rad;
              else if (m === dt) p.z = b.z0 - rad;
              else p.z = b.z1 + rad;
            }
          }
        }
      }
    }
  }

  function build3D({ texGrass, texAsphalt, texPlaster, texRoofTile, waterMat }) {
    const group = new THREE.Group();
    group.name = 'dalat-real-map';

    // 1) Real terrain mesh (x0..x1, z0..z1)
    const segX = nx - 1, segZ = nz - 1;
    const terrGeo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, segX, segZ);
    terrGeo.rotateX(-Math.PI / 2);
    const pos = terrGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color('#6f9660');
    const cMid = new THREE.Color('#5a8453');
    const cHigh = new THREE.Color('#426846');
    const cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + (x0 + x1) / 2;
      const wz = pos.getZ(i) + (z0 + z1) / 2;
      const hy = heightAt(wx, wz);
      pos.setXYZ(i, wx, hy, wz);
      const t = clamp((hy + 2) / 55, 0, 1);
      cTmp.copy(cLow).lerp(cMid, Math.min(1, t * 2)).lerp(cHigh, Math.max(0, t * 2 - 1));
      cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
    }
    terrGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    terrGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(
      terrGeo,
      new THREE.MeshStandardMaterial({ map: texGrass, vertexColors: true, roughness: 0.94, metalness: 0 })
    );
    terrain.receiveShadow = true;
    group.add(terrain);

    // 2) Real water polygons (Ho Xuan Huong & surrounding ponds)
    for (const w of water) {
      if (w.p.length < 6) continue;
      const shape = new THREE.Shape();
      for (let i = 0; i < w.p.length; i += 2) {
        const px = w.p[i], pz = w.p[i + 1];
        if (i === 0) shape.moveTo(px, -pz);
        else shape.lineTo(px, -pz);
      }
      shape.closePath();
      const g = new THREE.ShapeGeometry(shape);
      g.rotateX(-Math.PI / 2);
      const cx = w.p[0], cz = w.p[1];
      const wy = w.n === 'Hồ Xuân Hương' ? 0.3 : Math.max(0.2, heightAt(cx, cz) + 0.15);
      const mesh = new THREE.Mesh(g, waterMat);
      mesh.position.y = wy;
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    // 3) Real roads merged into one fast BufferGeometry draped on real DEM
    const rPos = [], rNorm = [], rUv = [], rIdx = [];
    for (const r of roads) {
      if (!mainRoadKinds.has(r.k) || r.p.length < 4) continue;
      const half = Math.max(2.2, (r.w || 5.5) * 0.5);
      let dist = 0;
      for (let i = 0; i < r.p.length - 2; i += 2) {
        const ax = r.p[i], az = r.p[i + 1];
        const bx = r.p[i + 2], bz = r.p[i + 3];
        if (Math.abs(ax) > 1750 && Math.abs(bx) > 1750) continue;
        if (Math.abs(az) > 1350 && Math.abs(bz) > 1350) continue;
        const dx = bx - ax, dz = bz - az;
        const len = Math.hypot(dx, dz) || 1;
        const nxv = -dz / len, nzv = dx / len;
        const ay = heightAt(ax, az) + 0.32;
        const by = heightAt(bx, bz) + 0.32;
        const k = rPos.length / 3;
        rPos.push(
          ax + nxv * half, ay, az + nzv * half,
          ax - nxv * half, ay, az - nzv * half,
          bx + nxv * half, by, bz + nzv * half,
          bx - nxv * half, by, bz - nzv * half
        );
        for (let q = 0; q < 4; q++) rNorm.push(0, 1, 0);
        rUv.push(0, dist / 16, 1, dist / 16, 0, (dist + len) / 16, 1, (dist + len) / 16);
        rIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        dist += len;
      }
    }
    if (rIdx.length) {
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rg.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
      rg.setIndex(rIdx);
      rg.computeVertexNormals();
      const rm = new THREE.Mesh(
        rg,
        new THREE.MeshStandardMaterial({ map: texAsphalt, color: '#6b7278', roughness: 0.86, side: THREE.DoubleSide })
      );
      rm.receiveShadow = true;
      group.add(rm);
    }

    // 4) Real buildings: textured walls with world-space UVs + separate pitched tiled roofs
    const bPos = [], bUv = [], bCol = [], bIdx = [];
    const rfPos = [], rfUv = [], rfCol = [], rfIdx = [];
    const palette = ['#f4e4c4', '#ebd0b0', '#e6dac8', '#dcc4af', '#f6eee0', '#ded3d0'].map(c => new THREE.Color(c));
    const roofPal = ['#c05336', '#a4432f', '#8d533c', '#746760', '#c86643'].map(c => new THREE.Color(c));
    for (let bi = 0; bi < bld.length; bi++) {
      const b = bld[bi];
      const pts = b.p;
      if (pts.length < 6) continue;
      let cx = 0, cz = 0;
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, minH = 1e9;
      const n = pts.length / 2;
      for (let i = 0; i < pts.length; i += 2) {
        const px = pts[i], pz = pts[i + 1];
        cx += px; cz += pz;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
        const eh = heightAt(px, pz);
        if (eh < minH) minH = eh;
      }
      cx /= n; cz /= n;
      if (isClearedLandmark(cx, cz)) continue;
      if (inLake(cx, cz)) continue;

      // Register in spatial collision grid
      insertBox(bldGrid, { x0: minX, x1: maxX, z0: minZ, z1: maxZ });

      // Embed foundation below the lowest footprint corner so hillside houses never float
      const base = minH - 1.8;
      const top = heightAt(cx, cz) + b.h;
      const wallH = Math.max(2.0, top - base);
      const span = Math.min(maxX - minX, maxZ - minZ);
      const peakY = top + clamp(span * 0.2, 0.9, 3.4);
      const wc = palette[bi % palette.length];
      const rc = roofPal[bi % roofPal.length];
      // Walls with world-space UVs so plaster.webp renders real stucco texture
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = pts[i * 2], az = pts[i * 2 + 1];
        const bx = pts[j * 2], bz = pts[j * 2 + 1];
        const elen = Math.hypot(bx - ax, bz - az) || 1;
        const k = bPos.length / 3;
        bPos.push(ax, base, az, bx, base, bz, bx, top, bz, ax, top, az);
        bUv.push(0, 0, elen / 5, 0, elen / 5, wallH / 5, 0, wallH / 5);
        for (let q = 0; q < 4; q++) bCol.push(wc.r, wc.g, wc.b);
        bIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      // Pitched tiled roof cap with real roof_tile.webp UVs
      const kc = rfPos.length / 3;
      rfPos.push(cx, peakY, cz); rfUv.push(0.5, 0.5); rfCol.push(rc.r, rc.g, rc.b);
      for (let i = 0; i < n; i++) {
        const rx = pts[i * 2], rz = pts[i * 2 + 1];
        rfPos.push(rx, top, rz);
        rfUv.push((rx - cx) / 5 + 0.5, (rz - cz) / 5 + 0.5);
        rfCol.push(rc.r, rc.g, rc.b);
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        rfIdx.push(kc, kc + 1 + j, kc + 1 + i);
      }
    }
    if (bIdx.length) {
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      bg.setAttribute('uv', new THREE.Float32BufferAttribute(bUv, 2));
      bg.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
      bg.setIndex(bIdx);
      bg.computeVertexNormals();
      const bm = new THREE.Mesh(
        bg,
        new THREE.MeshStandardMaterial({ map: texPlaster, vertexColors: true, roughness: 0.88, side: THREE.DoubleSide })
      );
      bm.castShadow = false;
      bm.receiveShadow = true;
      group.add(bm);
    }
    if (rfIdx.length) {
      const rfg = new THREE.BufferGeometry();
      rfg.setAttribute('position', new THREE.Float32BufferAttribute(rfPos, 3));
      rfg.setAttribute('uv', new THREE.Float32BufferAttribute(rfUv, 2));
      rfg.setAttribute('color', new THREE.Float32BufferAttribute(rfCol, 3));
      rfg.setIndex(rfIdx);
      rfg.computeVertexNormals();
      const rfm = new THREE.Mesh(
        rfg,
        new THREE.MeshStandardMaterial({ map: texRoofTile || texPlaster, vertexColors: true, roughness: 0.78, side: THREE.DoubleSide })
      );
      rfm.castShadow = false;
      rfm.receiveShadow = true;
      group.add(rfm);
    }

    return group;
  }

  function draw2D(g, w, h, cx, cz, k) {
    // Green forest cover
    g.fillStyle = '#c4dab8';
    for (const gr of green) {
      if (gr.p.length < 6) continue;
      g.beginPath();
      for (let i = 0; i < gr.p.length; i += 2) {
        const sx = w / 2 + (gr.p[i] - cx) * k;
        const sz = h / 2 + (gr.p[i + 1] - cz) * k;
        i === 0 ? g.moveTo(sx, sz) : g.lineTo(sx, sz);
      }
      g.closePath(); g.fill();
    }
    // Real water polygons
    g.fillStyle = '#4794a2';
    for (const wt of water) {
      if (wt.p.length < 6) continue;
      g.beginPath();
      for (let i = 0; i < wt.p.length; i += 2) {
        const sx = w / 2 + (wt.p[i] - cx) * k;
        const sz = h / 2 + (wt.p[i + 1] - cz) * k;
        i === 0 ? g.moveTo(sx, sz) : g.lineTo(sx, sz);
      }
      g.closePath(); g.fill();
    }
    // Real roads
    g.strokeStyle = '#6d7780';
    g.lineCap = 'round';
    for (const r of roads) {
      if (r.p.length < 4) continue;
      const major = r.k === 'trunk' || r.k === 'primary' || r.k === 'secondary';
      g.lineWidth = Math.max(major ? 2.2 : 0.9, (r.w || 4) * k * (major ? 0.85 : 0.5));
      g.beginPath();
      for (let i = 0; i < r.p.length; i += 2) {
        const sx = w / 2 + (r.p[i] - cx) * k;
        const sz = h / 2 + (r.p[i + 1] - cz) * k;
        i === 0 ? g.moveTo(sx, sz) : g.lineTo(sx, sz);
      }
      g.stroke();
    }
  }

  // Optional dynamic 880m chunk streamer for Band 2/3 expansion (Đèo Prenn, Tuyền Lâm, Làng Cù Lần)
  function attachChunkStreamer(parentGroup, indexData, { baseUrl = './data/dalat-ext/', texPlaster, texAsphalt } = {}) {
    if (!indexData?.chunks?.length) return { stream() {} };
    const loaded = new Map();
    const loading = new Set();
    const bMat = new THREE.MeshStandardMaterial({ map: texPlaster, color: '#eadcc3', roughness: 0.88, side: THREE.DoubleSide });
    const rMat = new THREE.MeshStandardMaterial({ map: texAsphalt, color: '#6b7278', roughness: 0.86, side: THREE.DoubleSide });

    async function loadOne(ch) {
      if (loaded.has(ch.id) || loading.has(ch.id)) return;
      loading.add(ch.id);
      try {
        const resp = await fetch(`${baseUrl}${ch.file}`);
        if (!resp.ok) return;
        const raw = await resp.json();
        const grp = new THREE.Group();
        grp.name = `dalat-chunk-${ch.id}`;
        // Lightweight road ribbons in chunk
        if (raw.roads?.length) {
          const rPos = [], rIdx = [];
          for (const r of raw.roads) {
            if (!r.p || r.p.length < 4) continue;
            const half = Math.max(2.0, (r.w || 5) * 0.5);
            for (let i = 0; i < r.p.length - 2; i += 2) {
              const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3];
              const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
              const nxv = -dz / len, nzv = dx / len;
              const ay = heightAt(ax, az) + 0.3, by = heightAt(bx, bz) + 0.3;
              const k = rPos.length / 3;
              rPos.push(ax + nxv * half, ay, az + nzv * half, ax - nxv * half, ay, az - nzv * half, bx + nxv * half, by, bz + nzv * half, bx - nxv * half, by, bz - nzv * half);
              rIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
            }
          }
          if (rIdx.length) {
            const rg = new THREE.BufferGeometry();
            rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
            rg.setIndex(rIdx); rg.computeVertexNormals();
            grp.add(new THREE.Mesh(rg, rMat));
          }
        }
        // Lightweight buildings in chunk
        if (raw.bld?.length) {
          const bPos = [], bIdx = [];
          for (const b of raw.bld) {
            const pts = b.p; if (!pts || pts.length < 6) continue;
            let cx = 0, cz = 0; const n = pts.length / 2;
            for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cz += pts[i + 1]; }
            cx /= n; cz /= n;
            const base = heightAt(cx, cz) - 1.5, top = base + (b.h || 6) + 1.5;
            for (let i = 0; i < n; i++) {
              const j = (i + 1) % n;
              const k = bPos.length / 3;
              bPos.push(pts[i * 2], base, pts[i * 2 + 1], pts[j * 2], base, pts[j * 2 + 1], pts[j * 2], top, pts[j * 2 + 1], pts[i * 2], top, pts[i * 2 + 1]);
              bIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
            }
          }
          if (bIdx.length) {
            const bg = new THREE.BufferGeometry();
            bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
            bg.setIndex(bIdx); bg.computeVertexNormals();
            grp.add(new THREE.Mesh(bg, bMat));
          }
        }
        parentGroup.add(grp);
        loaded.set(ch.id, grp);
      } catch { /* ignore unavailable ext chunk */ }
      finally { loading.delete(ch.id); }
    }

    return {
      stream(px, pz, radius = 1400) {
        for (const ch of indexData.chunks) {
          const d = Math.hypot((ch.cx || 0) - px, (ch.cz || 0) - pz);
          const grp = loaded.get(ch.id);
          if (d < radius) {
            if (!grp) loadOne(ch);
            else grp.visible = true;
          } else if (grp && d > radius * 1.35) {
            grp.visible = false;
          }
        }
      },
      loaded,
    };
  }

  return { data, meta, heightAt, inLake, nearRoad, roadNameAt, inBuilding, resolveBuildings, build3D, draw2D, attachChunkStreamer };
}
