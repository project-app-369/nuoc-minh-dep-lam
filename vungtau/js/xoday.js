// Everything loose gives way: plastic stools fly off, tables slide, bins and flower pots roll over, parked motorbikes fall on their side, parked cars budge,
// people on foot stagger. Houses, poles and trees stay hard. Only what is near the player is worked out. Things go back to their place when nobody looks. Nobody is hurt.
import * as THREE from 'three';
import { Geo, rgb, at } from './geo.js';
import { sharedMaterial } from './models.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0], PI = Math.PI, Cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const BUMP_NPC = ['Ối, nhẹ tay thôi bạn ơi!', 'Ủa va vô tui chi vậy!', 'Đi đứng nhìn đường nha!', 'Ê, suýt nữa rơi bánh mì!'], TABLE = ['Ê ê, cái bàn của tui!', 'Ghế bay kìa trời!', 'Từ từ, ly cà phê tui còn ở trển!'];
// r: size, give: how much of the speed it takes over, fr: how fast it stops, tip: speed that turns it over, lie: height of its middle when it lies, heavy: what the one who runs into it loses
const KIND = {
  deo: { r: .2, give: 1.05, fr: 2.6, tip: 2.2, lie: .15, heavy: .01, hop: .5 }, ghe: { r: .26, give: .95, fr: 3, tip: 3, lie: .2, heavy: .02, hop: .35 }, ban: { r: .42, give: .6, fr: 5, tip: 5.5, lie: .38, heavy: .07, hop: .1 }, nhua: { r: .42, give: .75, fr: 4, tip: 4.5, lie: .34, heavy: .04, hop: .2 },
  rac: { r: .36, give: .6, fr: 4.5, tip: 4, lie: .3, heavy: .06, hop: .1 }, pot: { r: .26, give: .45, fr: 6, tip: 4.5, lie: .2, heavy: .05, hop: 0 }, bike: { r: .55, give: .34, fr: 6.5, tip: 2.6, lie: .2, heavy: .16, hop: 0, side: 1 }, car: { r: 1, give: .1, fr: 8, tip: 99, lie: 0, heavy: 1, hop: 0 } };
const GEO = {
  deo: g => { const w = rgb('#ffffff'); g.add(Cy(.13, .18, .3, 8), at(0, .15, 0), w).add(Cy(.165, .165, .035, 10), at(0, .315, 0), w); },
  ghe: g => { const w = rgb('#ffffff'), n = rgb('#33363a'); g.add(Bx(.44, .06, .46), at(0, .42, 0), w).add(Bx(.44, .5, .05), at(0, .73, -.21), w); for (const a of [-.18, .18]) for (const b of [-.18, .18]) g.add(Bx(.035, .4, .035), at(a, .2, b), n); },
  ban: g => { const n = rgb('#33363a'); g.add(Cy(.42, .42, .05, 14), at(0, .74, 0), rgb('#ffffff')).add(Cy(.04, .05, .7, 6), at(0, .37, 0), n).add(Cy(.24, .24, .03, 10), at(0, .02, 0), n).add(Cy(.05, .04, .14, 8), at(.13, .83, 0), rgb('#7a4a2a')).add(Cy(.05, .04, .12, 8), at(-.14, .82, .1), rgb('#f4f1ea')); },
  nhua: g => { const w = rgb('#ffffff'); g.add(Bx(.66, .04, .66), at(0, .54, 0), w); for (const a of [-.27, .27]) for (const b of [-.27, .27]) g.add(Cy(.025, .035, .53, 5), at(a, .265, b), w); g.add(Cy(.035, .03, .12, 6), at(.12, .62, .08), rgb('#c99a5a')).add(Cy(.035, .03, .12, 6), at(-.1, .62, -.1), rgb('#5b3a24')); } };
const MAX = 220, SEE = 110, NEAR = 11, UPV = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color();

export class Push {
  constructor(A) { this.A = A; this.G = A.G; this.on = new Map(); this.nudgeT = new WeakMap(); this.scanT = this.drawT = this.nearT = 0; this.near = []; this.was = 0; this.sets = null; }
  // ---------- tables and chairs: one drawing for each kind, for whatever stands within sight ----------
  build() { this.sets = {}; for (const k in GEO) { const g = new Geo(); GEO[k](g); const o = this.sets[k] = new THREE.InstancedMesh(g.build(), sharedMaterial, MAX); o.count = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.setColorAt(0, C.set('#fff')); this.A.scene.add(o); } }
  matrix(t) { // where a thing stands or lies now
    const K = KIND[t.k], s = t.s ?? 1, e = Math.sin(Math.min(t.tilt || 0, PI / 2)); Q.setFromAxisAngle(UPV, t.a); if (t.tilt) Q.premultiply(Q2.setFromAxisAngle(V.set(t.tz, 0, -t.tx), t.tilt)); return M.compose(V.set(t.x, t.y + (t.up || 0) + e * K.lie, t.z), Q, S.set(s, s, s)); }
  draw(x, z) {
    if (!this.sets) this.build(); const n = {}; for (const k in this.sets) n[k] = 0; for (const t of this.G.world.mov) { if (Math.abs(t.x - x) > SEE || Math.abs(t.z - z) > SEE || n[t.k] >= MAX) { t.i = -1; continue; } if (!t.fit) { const W = this.G.world, h = W.chunks.get(W.ck(t.x0, t.z0)); if (h?.stage === 2) { t.fit = 1; t.y = t.y0 = Math.max(t.y0, W.top(t.x0, t.z0)); t.g0 = undefined; } } const o = this.sets[t.k]; t.o = o; t.i = n[t.k]++; o.setMatrixAt(t.i, this.matrix(t)); o.setColorAt(t.i, C.set(t.c)); }
    for (const k in this.sets) { const o = this.sets[k]; o.count = n[k]; o.visible = n[k] > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; }
  }
  // ---------- what stands around ----------
  wrap(k, src, o, i, x, y, z, a, s, posts) { return src.loose ??= { k, src, o, i, x, y, z, a, s, x0: x, y0: y, z0: z, a0: a, posts: posts.map(([px, pz]) => [px, pz]) }; }
  look(x, z) { // every loose thing within reach of the player
    const W = this.G.world, L = this.near, far = (q, w) => Math.abs(q - w) > NEAR; L.length = 0; for (const t of W.mov) if (!far(t.x, x) && !far(t.z, z)) L.push(t);
    for (const ch of W.chunks.values()) { if (ch.stage !== 2 || Math.abs(ch.x - x) > 125 || Math.abs(ch.z - z) > 125) continue;
      for (const p of ch.parked || []) if (!far(p.x, x) && !far(p.z, z) && !W.taken.has(p.id) && p.mesh?.parent) { const t = this.wrap(p.kind, p, p.mesh, p.i, p.x, p.y, p.z, p.a, 1, p.posts); t.o = p.mesh; L.push(t); }
      for (const b of ch.loose || []) for (let i = 0; i < b.L.length; i++) { const q = b.L[i], t = q.t; if (far(t ? t.x : q[0], x) || far(t ? t.z : q[2], z)) continue; L.push(q.t ??= { k: b.k, o: b.o, i, x: q[0], y: q[1], z: q[2], a: q[3], s: q[4] ?? 1, x0: q[0], y0: q[1], z0: q[2], a0: q[3], posts: [[q[0], q[2]]] }); } }
  }
  // ---------- one push ----------
  kick(t, nx, nz, k, by) { // k: speed of whoever ran into it
    const K = KIND[t.k], g = K.give * (by === 'car' ? 1.15 : by === 'foot' ? (t.k === 'car' ? .1 : .8) : 1), v = clamp(k * g, 0, 9), j = (Math.random() - .5) * .5, W = this.G.world; if (v < .04) return 0;
    t.vx = nx * v + nz * j * v * .5; t.vz = nz * v - nx * j * v * .5; t.w = j * v * (K.side || t.k === 'car' ? .12 : 1.6); t.rest = 0; t.live = true; t.hopv = K.hop * Math.min(3.2, v * .7); if (!t.tx) { t.tx = nx; t.tz = nz; }
    if (k * (by === 'foot' ? .62 : 1) > K.tip && !t.to) { if (K.side) { const sx = Math.cos(t.a), sz = -Math.sin(t.a), d = sx * nx + sz * nz < 0 ? -1 : 1; t.tx = sx * d; t.tz = sz * d; t.to = 1.3; } else { t.tx = nx; t.tz = nz; t.to = PI / 2; } }
    if (!t.held) { t.held = t.posts.map(p => W.pullPost(p[0], p[1])); } this.on.set(t, 1); t.hitT = this.G.t; return K.heavy;
  }
  set(t) { if (t.i < 0 || !t.o?.parent) return; t.o.setMatrixAt(t.i, this.matrix(t)); t.o.instanceMatrix.needsUpdate = true; }
  down(t) { // it has come to rest: solid again, where it is now
    const W = this.G.world; if (t.held) { const d = t.posts.map(p => [p[0] - t.px, p[1] - t.pz]); t.posts.forEach((p, i) => { if (!t.held[i]) return; p[0] = t.x + d[i][0]; p[1] = t.z + d[i][1]; W.putPost(t.held[i], p[0], p[1]); }); t.held = null; if (t.src) { t.src.posts = t.posts; t.src.x = t.x; t.src.z = t.z; } } }
  back(t) { const W = this.G.world; if (!t.held) t.held = t.posts.map(p => W.pullPost(p[0], p[1])); t.px ??= t.x; t.pz ??= t.z; const ox = t.x0 - t.x, oz = t.z0 - t.z; t.px = t.x; t.pz = t.z; t.x += ox; t.z += oz; t.y = t.y0; t.a = t.a0; t.tilt = t.to = t.up = t.vx = t.vz = t.w = 0; t.tx = t.tz = 0; t.live = false; this.down(t); this.set(t); this.on.delete(t); }
  gone(t) { return t.src ? this.G.world.taken.has(t.src.id) || !t.o?.parent : t.mov ? t.dead : !t.o?.parent; }
  move(t, dt) {
    const K = KIND[t.k], W = this.G.world; t.px ??= t.x; t.pz ??= t.z; const l = Math.hypot(t.vx, t.vz); if (t.up > 0 || t.hopv > 0) { t.up = Math.max(0, (t.up || 0) + t.hopv * dt); t.hopv -= 9.8 * dt; if (t.up <= 0) t.hopv = t.hopv < -1.2 ? -t.hopv * .35 : 0; }
    if (l > .05) { const fr = t.up > 0 ? .4 : K.fr, nl = Math.max(0, l - (fr * .38 + l * fr * .24) * dt), q = nl / l, x0 = t.x, z0 = t.z; t.x += t.vx * dt; t.z += t.vz * dt; t.vx *= q; t.vz *= q; const h = W.resolve(t, K.r * .8); if (h) { const into = t.vx * h[0] + t.vz * h[1]; if (into < 0) { t.vx -= 1.35 * into * h[0]; t.vz -= 1.35 * into * h[1]; } } if (!W.within(t.x, t.z) || W.height(t.x, t.z) < .05) { t.x = x0; t.z = z0; t.vx = t.vz = 0; } t.a += t.w * dt; t.w *= Math.exp(-2.5 * dt); }
    else t.vx = t.vz = 0; if (t.to) t.tilt = (t.tilt || 0) + (t.to - (t.tilt || 0)) * (1 - Math.exp(-(K.side ? 6 : 9) * dt)); else if (!K.side && l > .6 && t.k !== 'car') t.tilt = Math.min(.16, l * .05) * Math.abs(Math.sin(this.G.t * 17)); else t.tilt = (t.tilt || 0) * Math.exp(-9 * dt);
    const off = t.y0 - (t.g0 ??= W.top(t.x0, t.z0)), home = Math.hypot(t.x - t.x0, t.z - t.z0) < 1.6; t.y += (W.top(t.x, t.z) + (home ? off : Math.min(0, off)) - t.y) * (1 - Math.exp(-12 * dt)); this.set(t);
    if (l <= .05 && !(t.up > 0) && Math.abs((t.to || 0) - t.tilt) < .02) { t.live = false; t.rest = 0; this.down(t); t.px = t.x; t.pz = t.z; }
  }
  // ---------- people on foot ----------
  hit(o, vx, vz, strength = 1) { // somebody or something ran into them: they stagger away
    const G = this.G, W = G.world, now = G.t, L = G.crowd?.list; if (!L || G.room) return;
    for (const w of L) { if (w.lead || w.state === 'follow' || w.push > 0 || Math.abs(w.x - o.x) > 2.2 || Math.abs(w.z - o.z) > 2.2) continue; let ex = w.x - o.x, ez = w.z - o.z, R = .62; if (o.spec?.hit) { const s = Math.sin(o.a), c = Math.cos(o.a), h = o.spec.hit, f = clamp(ex * s + ez * c, h[0], h.at(-1)); ex -= s * f; ez -= c * f; R = o.spec.r + .3; } /* only those it touches */ const d = Math.hypot(ex, ez); if (d > R || d < .01 || now < (this.nudgeT.get(w) || -99) + 2.2) continue; this.nudgeT.set(w, now); const sp = clamp(strength * .55, .35, 2.2); w.kick = { x: ex / d * sp * 2.2, z: ez / d * sp * 2.2 }; this.pushed ??= new Set(); this.pushed.add(w); if (strength > 1.4) { w.p?.setMood('ngac'); if (Math.random() < .55) this.A.bubble(w, pick(BUMP_NPC)); } }
  }
  stagger(dt) { for (const w of this.pushed || []) { const K = w.kick; w.x += K.x * dt; w.z += K.z * dt; const q = Math.exp(-5 * dt); K.x *= q; K.z *= q; this.G.world.resolve(w, .32); if (Math.hypot(K.x, K.z) < .12) { w.kick = null; this.pushed.delete(w); } } }
  // ---------- every frame ----------
  tick(dt) {
    const G = this.G, W = G.world, me = this.A.me; if (!W || G.room) return; const v = G.ride, o = v || me, spd = Math.abs(o.v || 0), dir = (o.v || 0) < 0 ? -1 : 1, s = Math.sin(o.a || 0) * dir, c = Math.cos(o.a || 0) * dir, k = Math.max(spd, this.was * .9), by = v ? v.kind : 'foot'; this.was = spd;
    if ((this.drawT -= dt) < 0) { this.drawT = .8; this.draw(o.x, o.z); } if ((this.nearT -= dt) < 0) { this.nearT = spd > 9 ? .12 : .25; this.look(o.x, o.z); }
    if (spd > .7 && !G.fall) for (const t of this.near) { if (this.gone(t) || G.t - (t.hitT ?? -9) < (v ? .5 : .16)) continue; const K = KIND[t.k], ahead = v ? .12 + spd * Math.max(dt, .03) * 1.6 : .14; let hit = null; // whatever the next step would run into
      const side = t.k === 'bike' || t.k === 'car', P = side ? t.posts : [[t.x, t.z]], tr = t.k === 'car' ? .85 : t.k === 'bike' ? .42 : K.r; for (const f of v ? v.spec.hit : [0]) { const bx = o.x + s * f * dir, bz = o.z + c * f * dir, R = (v ? v.spec.r : .34) + tr; for (const q of P) { const dx = q[0] - bx, dz = q[1] - bz, al = dx * s + dz * c, ac = Math.abs(dx * c - dz * s); if (al > -.1 && ac < R * .96 && Math.hypot(dx, dz) < R + ahead && !(hit?.[2] < al)) hit = [dx, dz, al]; } } if (!hit) continue;
      if (t.k === 'car' && by === 'foot' && spd < 3.5 || t.k === 'bike' && by === 'foot' && spd < 2.2) continue; const d = Math.hypot(hit[0], hit[1]) || 1, nx = hit[0] / d * .7 + s * .5, nz = hit[1] / d * .7 + c * .5, l = Math.hypot(nx, nz) || 1, hv = this.kick(t, nx / l, nz / l, k, by); if (!hv) continue;
      if (t.k === 'car' || t.k === 'bike' && by === 'bike') { t.held?.forEach((h, i) => h && W.putPost(h, t.posts[i][0], t.posts[i][1])); t.hard = 1; } else if (v) v.v *= 1 - hv; if (k > 2.5) this.A.sound.thud(clamp(k / 14, .08, .5) * (K.heavy > .05 ? 1 : .5)); if (t.mov && k > 3 && !(this.saidT > G.t)) { this.saidT = G.t + 14; const w = G.crowd?.nearest(o.x, o.z, 9); if (w && !w.peer) this.A.bubble(w, pick(TABLE)); } }
    for (const t of this.on.keys()) { if (this.gone(t)) { this.on.delete(t); continue; } if (t.live) { if (t.hard) { t.hard = 0; t.held = t.posts.map(p => W.pullPost(p[0], p[1])); } this.move(t, dt); const q = Math.hypot(t.vx, t.vz); if (q > .9 && t.k !== 'car') for (const u of this.near) if (u !== t && !u.live && u.k !== 'car' && !this.gone(u)) { const dx = u.x - t.x, dz = u.z - t.z, d = Math.hypot(dx, dz), R = KIND[t.k].r + KIND[u.k].r; if (d < R && d > .01) { this.kick(u, dx / d, dz / d, q * (KIND[t.k].heavy > KIND[u.k].heavy ? .8 : .35), 'bike'); t.vx *= .6; t.vz *= .6; } } if (q > 2.5) this.hit(t, t.vx, t.vz, q * .4); }
      else if ((t.rest += dt) > 25) { const cam = this.A.camera, dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz); cam.getWorldDirection(V); const seen = (x, z) => (x - cam.position.x) * V.x + (z - cam.position.z) * V.z > -2; if (d > 90 || d > 14 && !seen(t.x, t.z) && !seen(t.x0, t.z0)) this.back(t); } }
    this.stagger(dt); if ((this.scanT -= dt) <= 0) { this.scanT = .12; if (spd > 2.2) this.hit(o, s * spd, c * spd, spd * .65); }
  }
}
