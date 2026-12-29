// Things that cross the sky: aeroplanes 4 to 7 times a day of the game, helicopters once or twice a day, a UFO once or twice a month of thirty days.
// When and where comes only from the shared clock, so everybody sees the same one at the same moment. No airline or operator is shown.
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { now, gameTime, timeOf } from './gio.js';

const pick = a => a[Math.random() * a.length | 0], rnd = (n, k) => { let x = Math.imul(n * 7919 + 13 ^ k * 0x9e3779b1, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
const LIFE = { bay: 62, tt: 125, ufo: 95 }, SAY = {
  bay: ['Máy bay kìa! Giơ tay vẫy coi có ai vẫy lại không.', 'Máy bay bay ngang, chắc trên đó đang phát cơm.', 'Nhìn máy bay là lại muốn xách ba lô đi.'], tt: ['Trực thăng kìa! Gió này bay luôn cái nón lá.', 'Trực thăng bay ngang, tóc mới chải coi như bỏ.'], ufo: ['Ủa… cái nồi cơm điện biết bay hả?', 'Trời đất! Đĩa bay thiệt kìa!', 'Chắc người ngoài hành tinh ghé ăn bánh khọt.', 'Má ơi, con thấy đĩa bay! Dạ không, con không có nhậu!']
};
const Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Cy = (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s), Sp = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);

export function planned(day) { // everything that flies on this day of the game: { k, id, h, a, x, z }
  const L = [], n = 4 + Math.floor(rnd(day, 1) * 4), one = (k, i, h, w) => L.push({ k, id: `${k}${day}.${i}`, h, t0: timeOf(day, h), a: rnd(day, w + 1) * 6.2832, x: -300 + rnd(day, w + 2) * 2900, z: -2100 + rnd(day, w + 3) * 3200, r: rnd(day, w + 4) });
  for (let i = 0; i < n; i++) one('bay', i, 6.3 + (i + .1 + rnd(day, 10 + i) * .8) / n * 15.9, 100 + i * 10); const m = 1 + (rnd(day, 2) < .5 ? 1 : 0); for (let i = 0; i < m; i++) one('tt', i, 7 + (i + .1 + rnd(day, 30 + i) * .8) / m * 10, 200 + i * 10);
  const mon = Math.floor(day / 30), c = 1 + (rnd(mon, 3) < .5 ? 1 : 0); for (let i = 0; i < c; i++) if (Math.floor((i + rnd(mon, 40 + i)) / c * 29.99) === day - mon * 30) one('ufo', i, 18.8 + rnd(mon, 50 + i) * 3.4, 300 + i * 10); return L;
}
const MAKE = {
  bay() { // nose to +z
    const G = new Geo(), w = rgb('#f3f1ea'), b = rgb('#2f7fa8'), d = rgb('#39424a'), X = -Math.PI / 2; G.add(new THREE.CylinderGeometry(1.95, 1.95, 25, 14).rotateX(-X), at(0, 0, 0), w).add(Sp(1.95).scale(1, 1, 2.2), at(0, 0, 12.5), w).add(new THREE.CylinderGeometry(1.95, .4, 8, 14).rotateX(-X), at(0, .35, -16.4), w).add(Bx(3.96, .5, 24), at(0, .45, 0), d);
    for (const e of [-1, 1]) { const W = Bx(16, .35, 3.4); { const P = W.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) * e + 8) / 16; P.setZ(i, P.getZ(i) * (1 - u * .62) - u * 6.5); P.setY(i, P.getY(i) + u * 1.1); } W.computeVertexNormals(); } G.add(W, at(e * 9, -.9, 1.5), rgb('#dfe3e2')); G.add(Cy(1.05, .9, 3.6).rotateX(-X), at(e * 6, -2.2, 2), b); const T = Bx(6, .25, 2); { const P = T.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) * e + 3) / 6; P.setZ(i, P.getZ(i) * (1 - u * .5) - u * 2.2); } } G.add(T, at(e * 3.4, .9, -17.6), w); }
    const F = Bx(.35, 6.5, 4); { const P = F.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getY(i) + 3.25) / 6.5; P.setZ(i, P.getZ(i) * (1 - u * .5) - u * 3.4); } } G.add(F, at(0, 4.4, -16), b); return { G, lamp: [[-17, .2, -5, '#ff3b30'], [17, .2, -5, '#3bff6a'], [0, -2.1, 0, '#ffffff']] };
  },
  tt() { const G = new Geo(), r = rgb('#e2552f'), w = rgb('#f3f1ea'), d = rgb('#2f3a42'), X = Math.PI / 2; G.add(Sp(1.7).scale(1, 1.05, 1.75), at(0, 0, .6), r).add(Sp(1.45).scale(1, .9, 1.2), at(0, .1, 2.1), d).add(new THREE.CylinderGeometry(.75, .22, 7.5, 10).rotateX(X), at(0, .5, -5.4), w).add(Bx(.18, 2.2, 1.2), at(0, 1.4, -9), r).add(Bx(2.4, .12, .7), at(0, .6, -7.8), r).add(Cy(.16, .2, .9), at(0, 2, 0), d); for (const e of [-1, 1]) { G.add(Bx(.14, .14, 5), at(e * 1.25, -2.15, .3), d); for (const z of [-1, 1.5]) G.add(Bx(.1, 1, .1), at(e * 1.1, -1.7, z), d); } return { G, lamp: [[0, 1.9, -9.2, '#ff3b30'], [0, -1.8, 1.5, '#ffffff']], rotor: [0, 2.5, 0, 6.2] }; },
  ufo() { const G = new Geo(), s = rgb('#9fb4bd'), d = rgb('#5e7480'); G.add(Sp(8, 28, 12).scale(1, .2, 1), at(0, 0, 0), s).add(Cy(5.4, 7.6, .9, 28), at(0, -.9, 0), d).add(Cy(4.6, 6.4, .8, 28), at(0, 1.1, 0), d); const lamp = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; lamp.push([Math.sin(a) * 7.2, -.55, Math.cos(a) * 7.2, ['#ffd23f', '#4be3c1', '#ff6b9d'][i % 3]]); } return { G, lamp, dome: 1, beam: 1 }; }
};

export class Flyers {
  constructor(A) { this.A = A; this.on = new Map(); this.t = 0; this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }); }
  build(e) {
    const q = MAKE[e.k](), g = new THREE.Group(), geo = q.G.build(); geo.deleteAttribute('layer'); const m = new THREE.Mesh(geo, this.mat); g.add(m); const k = e.k === 'bay' ? 1.5 : e.k === 'tt' ? 1.7 : 2.6; g.scale.setScalar(k); q.dots = q.lamp.map(([x, y, z, c]) => { const o = new THREE.Mesh(Sp(e.k === 'ufo' ? .55 : .42, 8, 6), new THREE.MeshBasicMaterial({ color: c, fog: false })); o.position.set(x, y, z); g.add(o); return o; });
    if (q.rotor) { const [x, y, z, r] = q.rotor, o = new THREE.Mesh(new THREE.BoxGeometry(r * 2, .07, .4), new THREE.MeshBasicMaterial({ color: '#2f3a42', fog: false })), p = o.clone(); p.rotation.y = Math.PI / 2; const h = new THREE.Group(); h.position.set(x, y, z); h.add(o, p); g.add(h); q.spin = h; }
    if (q.dome) { const o = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 10, 0, 6.2832, 0, 1.5708), new THREE.MeshBasicMaterial({ color: '#a8f5e0', transparent: true, opacity: .55, fog: false })); o.position.y = 1.4; g.add(o); } if (q.beam) { const o = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 15, 62, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#b8ffe9', transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); o.position.y = -32; g.add(o); q.ray = o; }
    g.traverse(o => o.frustumCulled = false); this.A.scene.add(g); return Object.assign(q, { e, g, said: 0 });
  }
  drop(q) { q.g.removeFromParent(); q.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== this.mat) o.material.dispose(); } }); if (q.snd) { try { q.snd.src.stop(); q.snd.lfo?.stop(); } catch { } q.snd.out.disconnect(); } }
  place(q, t) { // t: seconds since it came into view
    const { e, g } = q; if (e.k !== 'ufo') { const bay = e.k === 'bay', v = bay ? 125 : 46, s = (t - LIFE[e.k] / 2) * v, x = e.x + Math.sin(e.a) * s, z = e.z + Math.cos(e.a) * s; g.position.set(x, bay ? 400 + e.r * 90 : 330 + e.r * 25, z); g.rotation.set(bay ? 0 : .1, e.a, bay ? 0 : Math.sin(t * .7) * .04, 'YXZ'); return; }
    const X = e.x > 1000 ? 2860 : -520, Z = e.x > 1000 ? 250 + e.r * 700 : -500 + e.r * 700, S = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, hop = S(28, 29.2) * 260 - S(48, 49) * 420 + S(66, 67.3) * 300, up = 900 * (1 - S(0, 6)) + 2600 * S(88, 94) ** 2; g.position.set(X + Math.sin(t * .9) * 5, 105 + Math.sin(t * 1.4) * 4 + up, Z + hop); g.rotation.set(Math.sin(t * 1.1) * .1, t * 1.3, Math.cos(t * .9) * .1); if (q.ray) { q.ray.visible = t > 10 && t < 84 && !(t > 27.5 && t < 30 || t > 47.5 && t < 50 || t > 65.5 && t < 68); q.ray.material.opacity = .13 + Math.sin(t * 5) * .04; }
  }
  voice(q, d) {
    const s = this.A.sound, c = s.ctx; if (!c || !s.buf) return; if (!q.snd) { const out = c.createGain(); out.gain.value = 0; out.connect(s.master); let src, lfo; if (q.e.k === 'ufo') { src = c.createOscillator(); src.type = 'sine'; src.frequency.value = 520; lfo = c.createOscillator(); lfo.frequency.value = 5.5; const k = c.createGain(); k.gain.value = 60; lfo.connect(k).connect(src.frequency); src.connect(out); } else { src = c.createBufferSource(); src.buffer = s.buf; src.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = q.e.k === 'bay' ? 420 : 260; if (q.e.k === 'tt') { const a = c.createGain(); a.gain.value = .5; lfo = c.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 11; const k = c.createGain(); k.gain.value = .5; lfo.connect(k).connect(a.gain); src.connect(f).connect(a).connect(out); } else src.connect(f).connect(out); } src.start(); lfo?.start(); q.snd = { out, src, lfo }; }
    const top = { bay: .34, tt: .4, ufo: .035 }[q.e.k]; q.snd.out.gain.setTargetAtTime(this.A.G.room ? 0 : top / (1 + (d / 520) ** 2), c.currentTime, .3);
  }
  tick(dt) {
    const A = this.A, G = A.G; if ((this.t -= dt) <= 0) { this.t = 1; const T = now(), d = gameTime(T).day; if (d !== this.day) { this.day = d; this.plan = [...planned(d - 1), ...planned(d), ...planned(d + 1)]; } for (const e of this.plan) { const t = (T - e.t0) / 1000; if (t >= 0 && t < LIFE[e.k] && !this.on.has(e.id)) this.on.set(e.id, this.build(e)); } } if (!this.on.size) return;
    const T = now(), storm = A.sky.now.rain > .8, o = G.ride || A.me, dark = A.sky.h > 17.8 || A.sky.h < 6; for (const [id, q] of this.on) {
      const t = (T - q.e.t0) / 1000; if (t < 0 || t >= LIFE[q.e.k]) { this.drop(q); this.on.delete(id); continue; } this.place(q, t); const p = q.g.position, d = Math.hypot(p.x - o.x, p.y - (o.y || 0), p.z - o.z); q.g.visible = !G.room && !G.set && !(storm && q.e.k !== 'ufo'); if (q.spin) q.spin.rotation.y = t * 26 % 6.2832; q.dots.forEach((m, i) => m.visible = q.e.k === 'ufo' ? (t * 6 + i | 0) % 3 !== 0 : dark || (t * 1.4 + i * .3) % 1 < .16); this.voice(q, q.g.visible ? d : 1e5);
      if (!q.said && q.g.visible && d < (q.e.k === 'ufo' ? 2600 : 900) && t > (q.e.k === 'ufo' ? 7 : 0)) { q.said = 1; if (q.e.k === 'ufo') A.toast('Có gì lạ lắm trên trời kìa!'); const L = G.crowd.list.filter(w => w.state === 'walk' && w.p.mesh && Math.hypot(w.x - o.x, w.z - o.z) < 26).slice(0, q.e.k === 'ufo' ? 3 : 1); L.forEach((w, i) => setTimeout(() => { if (!G.crowd.list.includes(w)) return; w.state = 'look'; w.t = 4; w.p.emote(q.e.k === 'ufo' ? 'hoang' : 'vay'); A.bubble(w, pick(SAY[q.e.k])); }, 500 + i * 1800)); }
    }
  }
}
