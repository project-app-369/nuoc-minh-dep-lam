// The city seen from above (drone, overview, lookouts): steady picture, bounded memory. Used by every city.
// 1. One centre of loading: where the camera is while it flies, the player otherwise. Two centres in one frame build and throw away each other's houses.
// 2. The near plane moves away with the height, so that streets, pavements and ground keep apart in the depth buffer.
// 3. Beyond the loaded blocks the whole city stands as light boxes: 16 bytes a house (data/trencao.bin, made by tools/trencao-du-lieu.mjs), one draw call a region.
import * as THREE from 'three';
import { AIR } from '../air.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = t => t * t * (3 - 2 * t), TW = 128, TH = 64;
const MOST = { phone: [16000, 32000], tablet: [30000, 50000], desktop: [45000, 72000] }; // houses drawn at most: low level, other levels
const HEIGHT = { phone: 60, tablet: 60, desktop: 60 };

// A box without a bottom; x, z from -.5 to .5, y from 0 to 1.
function unit() {
  const P = [], N = [], I = [], q = (a, b, c, d, n) => { const k = P.length / 3; P.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) N.push(...n); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }, h = .5;
  q([-h, 1, h], [h, 1, h], [h, 1, -h], [-h, 1, -h], [0, 1, 0]); q([-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h], [0, 0, 1]); q([h, 0, -h], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [0, 0, -1]); q([h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h], [1, 0, 0]); q([-h, 0, -h], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-1, 0, 0]);
  return { p: new THREE.Float32BufferAttribute(P, 3), n: new THREE.Float32BufferAttribute(N, 3), i: new THREE.Uint16BufferAttribute(I, 1) };
}

export class Above {
  constructor({ G, W, camera, scene, device = 'desktop', level = () => 'mid', file = '' }) {
    Object.assign(this, { G, W, camera, scene, device, level, file }); this.k = 0; this.h = 0; this.on = false; this.at = { x: 0, z: 0 }; this.view = {}; this.state = ''; this.list = []; this.grow = { value: 0 }; this.near = 0; this.drawn = 0;
  }
  // Is the picture taken from the air? The ground below counts, so a street on a mountain is still a street.
  flying() { const G = this.G; return !!(G.drone?.on || G.muot?.adm?.on); }
  measure(dt) {
    const c = this.camera.position, g = Math.max(0, this.W.height?.(c.x, c.z) ?? 0), play = G => G.mode !== 'map' && G.mode !== 'title' && !G.room && !G.set; this.h = play(this.G) ? Math.max(0, c.y - g) : 0; const high = this.h > (this.on ? 50 : HEIGHT[this.device]) && (this.flying() || !!this.G.perch || this.h > 90); this.on = high;
    const to = high ? 1 : 0; this.k += clamp(to - this.k, -dt / .6, dt / 1.2);
  }
  // Where to load, and how much: from high up fine detail is smaller than a pixel, so less of it is kept.
  spot(dt, V) {
    this.measure(dt); const fly = this.flying() && this.G.mode === 'play', c = this.camera.position, s = this.at; s.x = fly ? c.x : V.ax ?? c.x; s.z = fly ? c.z : V.az ?? c.z; s.fly = fly;
    if (!fly) { s.view = V; return s; } const near = this.h < 60 ? V.near : Math.max(0, V.near * (1 - (this.h - 60) / 160)); s.view = Object.assign(this.view, V, { near: Math.round(near / 20) * 20, far: V.far }); return s;
  }
  // After everything else of the frame has been placed.
  tick(dt) {
    if (!this.file) this.measure(dt); const { G, camera: c, scene } = this, V = G.view || {}; if (G.mode === 'map') return;
    // depth: a 24 bit buffer tells d*d/(near*2^24) metres apart; with .3 m that is 20 cm at 1 km, with 10 m it is 6 mm
    const n = this.flying() ? clamp(Math.max(this.h * .03, (this.h - 45) * .06), c.near, 60) : this.on ? clamp((this.h - 45) * .06, c.near, 60) : 0; if (n > c.near * 1.001) { c.near = n; c.updateProjectionMatrix(); } this.near = c.near; { const e = this.W.sea, k = this.on ? 2.6 : 1; if (e?.scale && e.scale.x !== k) e.scale.set(k, 1, k); } // the water reaches the horizon
    const fog = scene.fog; if (fog) { const far = V.far || 1600; if (fog.density !== this.set) this.own = fog.density; const base = this.W.sea ? 1.12 / far : this.own, q = this.k > 0 ? soft(this.k) : 0; if (q || this.hazy) { const thin = 1.12 / (far + 900 + this.h * 3.4) * (this.W.sea ? 1 : Math.max(1, base / .0014)); /* mist and rain stay visible */ this.set = fog.density = base + (Math.min(base, thin) - base) * q; const d = this.W.sea?.material?.uniforms?.d; if (d) d.value = fog.density; this.hazy = q > 0; } }
    if (!this.file) return; if (this.on && !this.state) this.load(); if (this.state !== 'ready') return;
    this.grow.value = soft(this.k); const show = this.k > 0; this.root.visible = show; if (!show) { this.drawn = 0; return; } this.slots(); this.choose();
  }
  async load() {
    this.state = 'wait'; try { const r = await fetch(this.file); if (!r.ok) throw new Error(r.status); this.build(await r.arrayBuffer()); this.state = 'ready'; } catch (e) { console.warn('above', e); setTimeout(() => this.state = '', 15000); this.state = 'late'; }
  }
  build(buf) {
    const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let o = 4 + hl; o += (8 - o % 8) % 8; const pos = new Uint16Array(buf, o, H.n * 4); o += H.n * 8; const dim = new Uint8Array(buf, o, H.n * 4); o += H.n * 4; const col = new Uint8Array(buf, o, H.n * 4);
    this.head = H; this.seen = new Uint8Array(TW * TH).fill(255); this.tex = new THREE.DataTexture(this.seen, TW, TH, THREE.RedFormat, THREE.UnsignedByteType); this.tex.needsUpdate = true; this.sites = new Map(H.sites.map((s, i) => [s, 3600 + i]));
    const pal = Array.from({ length: 32 }, (_, i) => new THREE.Vector3(...(H.pal[i] || H.pal[0]))), U = { aSeen: { value: this.tex }, aPal: { value: pal }, aGrow: this.grow, aNight: AIR.night, aLit: AIR.lit || { value: .7 }, aCell: { value: H.cell } };
    const m = this.mat = new THREE.MeshLambertMaterial(); m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = `attribute vec4 iPos,iDim,iCol;uniform sampler2D aSeen;uniform vec3 aPal[32];uniform float aGrow,aCell;varying vec3 vA;varying vec3 vW;\n` + s.vertexShader.replace('#include <beginnormal_vertex>', `float aa=iDim.w*.012271846;vec2 af=vec2(sin(aa),cos(aa));vec3 objectNormal=vec3(normal.x*af.y+normal.z*af.x,normal.y,-normal.x*af.x+normal.z*af.y);`)
        .replace('#include <begin_vertex>', `vec3 aS=vec3(iDim.x*.5,iDim.z*.8,iDim.y*.5);int aI=int(iPos.w+.5);float aV=texelFetch(aSeen,ivec2(aI%${TW},aI/${TW}),0).r*aGrow;vec2 aL=vec2(position.x*aS.x,position.z*aS.z);
        vec3 transformed=aV<.01?vec3(0.,-400.,0.):vec3(aL.x*af.y+aL.y*af.x+iPos.x/65535.*(aCell+80.)-40.,position.y*aS.y*aV+iPos.z/16.-100.,-aL.x*af.x+aL.y*af.y+iPos.y/65535.*(aCell+80.)-40.);
        vec3 aR=iCol.rgb*iCol.rgb;vA=normal.y>.5?aR:aPal[int(iCol.a*255.+.5)];vW=normal.y>.5?vec3(0.):vec3((abs(normal.x)>.5?aL.y:aL.x)/3.1+50.5,position.y*aS.y/3.4,1.+fract(iPos.x*.0137+iPos.y*.0071));`);
      s.fragmentShader = `uniform float aNight,aLit;varying vec3 vA;varying vec3 vW;\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float aw=0.;vec2 ac=vec2(0.);if(vW.z>.5){vec2 f=fract(vW.xy),e=fwidth(vW.xy);ac=floor(vW.xy);float clear=1.-smoothstep(.18,.5,max(e.x,e.y));vec2 b=smoothstep(vec2(.22),vec2(.22)+e+.02,f)*(1.-smoothstep(vec2(.72),vec2(.72)+e+.02,f));aw=mix(.25,b.x*b.y,clear);} /* windows turn into their own average before they get smaller than a pixel */
        diffuseColor.rgb=mix(vA,vec3(.10,.14,.17),aw*.62);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif(aNight>.01&&aw>0.){float r=fract(sin(dot(ac+floor(vW.z*977.),vec2(12.99,78.23)))*43758.5);totalEmissiveRadiance+=vec3(1.,.72,.38)*aw*aNight*mix(aLit*.15,step(1.-aLit*.5,r),smoothstep(.9,.3,fwidth(vW.y)))*.8;}`); };
    const u = unit(), R = H.cell, root = this.root = new THREE.Group(); root.name = 'above'; root.visible = false; root.userData.noOcclude = true; let at = 0;
    for (const [i, j, n] of H.regs) {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', u.p); g.setAttribute('normal', u.n); g.setIndex(u.i); const P = pos.subarray(at * 4, (at + n) * 4), D = dim.subarray(at * 4, (at + n) * 4), C = col.subarray(at * 4, (at + n) * 4); at += n;
      g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iDim', new THREE.InstancedBufferAttribute(D, 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(C, 4, true)); let lo = 1e9, hi = -1e9; const size = new Float32Array(n); for (let q = 0; q < n; q++) { const y = P[q * 4 + 2] / 16 - 100, h = D[q * 4 + 2] * .8; lo = Math.min(lo, y); hi = Math.max(hi, y + h); size[q] = Math.max(h, Math.sqrt(D[q * 4] * D[q * 4 + 1]) * .5); } size.sort().reverse();
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(R / 2, (lo + hi) / 2, R / 2), Math.hypot(R * .75, (hi - lo) / 2 + 1)); g.instanceCount = 0; const o = new THREE.Mesh(g, m); o.position.set(this.W.x0 + i * R, 0, this.W.z0 + j * R); o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.noOcclude = true; o.castShadow = o.receiveShadow = false; root.add(o); this.list.push({ o, g, n, size, x: o.position.x + R / 2, z: o.position.z + R / 2, y: (lo + hi) / 2, c: 0 });
    }
    (this.W.root || this.scene).add(root);
  }
  // A block that is loaded, or a place with its own model, takes the spot of its boxes at once.
  slots() {
    const W = this.W, S = this.seen; let key = W.chunks?.size || 0; for (const [k, c] of W.chunks || []) key = (key * 31 + k * 2 + (c.stage > 0 ? 1 : 0)) % 9007199254; key += '/' + (W.vtBuilt?.size || 0) + '/' + [...W.vtBuilt || []].at(-1); if (key === this.key) return; this.key = key; S.fill(255);
    for (const [k, c] of W.chunks || []) if (c.stage > 0) { const i = Math.floor(k / 1000), j = k % 1000; if (i < 60 && j < 60) S[i * 60 + j] = 0; } for (const id of W.vtBuilt || []) { const q = this.sites.get(id); if (q !== undefined) S[q] = 0; } this.tex.needsUpdate = true;
  }
  // Houses smaller than about two pixels only shimmer: left out, and more of them when there would be too many for this device.
  choose() {
    const c = this.camera.position, H = innerHeight || 720, px = 2 * Math.tan(this.camera.fov * Math.PI / 360) / H, most = MOST[this.device][this.level() === 'low' ? 0 : 1]; this.more ??= 1; let sum = 0;
    for (const e of this.list) { const d = Math.max(80, Math.hypot(e.x - c.x, e.z - c.z, e.y - c.y) - this.head.cell * .7), t = d * px * 2.2 * this.more; if (!e.t || t > e.t * 1.12 || t < e.t / 1.12) { e.t = t; let a = 0, b = e.n; while (a < b) { const m = a + b >> 1; e.size[m] >= t ? a = m + 1 : b = m; } e.c = a; } e.g.instanceCount = e.c; e.o.visible = e.c > 0; sum += e.c; }
    if (sum > most) this.more *= 1.15; else if (sum < most * .7 && this.more > 1) this.more = Math.max(1, this.more / 1.15); this.drawn = sum;
  }
  // Coming back from far away: the streets around the player are made again behind a short fade.
  away(me) { return !!this.file && Math.hypot(this.at.x - me.x, this.at.z - me.z) > Math.max(160, (this.G.view?.near || 200) * .8); }
  stat() { return { on: this.on, k: +this.k.toFixed(2), h: Math.round(this.h), near: +this.near.toFixed(2), houses: this.drawn, state: this.state }; }
}
