// Real-world Da Lat map loader & 3D/2D renderer from Overture Maps 2026-12-16.0 + AWS Terrain Tiles DEM.
import * as THREE from 'three';

function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

/**
 * Loads ./data/dalat.json and builds terrain, real water polygons, real road ribbons,
 * and merged real building blocks with shared plaster textures.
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

  function build3D({ texGrass, texAsphalt, texPlaster, waterMat }) {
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
    const mainKinds = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian']);
    for (const r of roads) {
      if (!mainKinds.has(r.k) || r.p.length < 4) continue;
      const half = Math.max(2.2, (r.w || 5.5) * 0.5);
      let dist = 0;
      for (let i = 0; i < r.p.length - 2; i += 2) {
        const ax = r.p[i], az = r.p[i + 1];
        const bx = r.p[i + 2], bz = r.p[i + 3];
        if (Math.abs(ax) > 1650 && Math.abs(bx) > 1650) continue;
        if (Math.abs(az) > 1250 && Math.abs(bz) > 1250) continue;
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
      rg.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
      rg.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
      rg.setIndex(rIdx);
      const rm = new THREE.Mesh(
        rg,
        new THREE.MeshStandardMaterial({ map: texAsphalt, color: '#6b7278', roughness: 0.86, side: THREE.DoubleSide })
      );
      rm.receiveShadow = true;
      group.add(rm);
    }

    // 4) Real buildings merged into one fast colored BufferGeometry (skipping plaza center around Lam Vien)
    const bPos = [], bCol = [], bIdx = [];
    const palette = ['#f0dfc0', '#e8ccb0', '#e4d8c5', '#d9c3ae', '#f4ebd6', '#d8cfd0'].map(c => new THREE.Color(c));
    const roofPal = ['#a8462c', '#8c3d2e', '#6f4f3f', '#5a6168'].map(c => new THREE.Color(c));
    for (let bi = 0; bi < bld.length; bi++) {
      const b = bld[bi];
      const pts = b.p;
      if (pts.length < 6) continue;
      // Compute center to check bounds & base elevation
      let cx = 0, cz = 0;
      const n = pts.length / 2;
      for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cz += pts[i + 1]; }
      cx /= n; cz /= n;
      // Leave room for detailed Lam Vien Square sculptures & vendors
      if (Math.hypot(cx - 11, cz - 321) < 58) continue;
      if (inLake(cx, cz)) continue;
      const base = heightAt(cx, cz) - 1.2; // embed foundation slightly into sloped hills
      const top = base + b.h + 1.2;
      const wc = palette[bi % palette.length];
      const rc = roofPal[bi % roofPal.length];
      // Walls
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = pts[i * 2], az = pts[i * 2 + 1];
        const bx = pts[j * 2], bz = pts[j * 2 + 1];
        const k = bPos.length / 3;
        bPos.push(ax, base, az, bx, base, bz, bx, top, bz, ax, top, az);
        for (let q = 0; q < 4; q++) bCol.push(wc.r, wc.g, wc.b);
        bIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      // Simple flat/fan roof cap
      const kc = bPos.length / 3;
      bPos.push(cx, top, cz); bCol.push(rc.r, rc.g, rc.b);
      for (let i = 0; i < n; i++) {
        bPos.push(pts[i * 2], top, pts[i * 2 + 1]);
        bCol.push(rc.r, rc.g, rc.b);
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        bIdx.push(kc, kc + 1 + j, kc + 1 + i);
      }
    }
    if (bIdx.length) {
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      bg.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
      bg.setIndex(bIdx);
      bg.computeVertexNormals();
      const bm = new THREE.Mesh(
        bg,
        new THREE.MeshStandardMaterial({ map: texPlaster, vertexColors: true, roughness: 0.88, side: THREE.DoubleSide })
      );
      bm.castShadow = false; // keep frame rates high on phones
      bm.receiveShadow = true;
      group.add(bm);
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

  return { data, meta, heightAt, inLake, build3D, draw2D };
}
