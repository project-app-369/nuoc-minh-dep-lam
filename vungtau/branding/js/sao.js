// The special people of the town: when each one comes, where they stand with their small crowd, the rumours about them and the book of autographs.
// When: worked out from the shared clock alone, so every player finds the same person at the same place at the same time and nothing is sent over the network.
import * as THREE from 'three';
import { Geo, rgb } from './geo.js';
import { Person, randomLook } from './person.js';
import { SUN, AIR } from './air.js';
import { now, when, gameTime, minutes } from './gio.js';
import { calendar } from './sukien.js';
import { Out, esc, BODY } from './out.js';
import { CAST, TIERS } from './sao-loi.js';
import { SAO } from './sao-do.js';
import { Stage } from './sao-choi.js';

export const ALL = 20, MEET = 3; // places in the book; meetings until the keepsake
const SEE = 220, GONE = 280, near = (a, b) => { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; }, ease = (k, dt) => 1 - Math.exp(-k * dt), pick = L => L[Math.random() * L.length | 0];
const mix = (a, b) => { let x = Math.imul(a ^ b * 0x9e3779b1, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0; }, num = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) >>> 0; return h; };
const dice = n => () => (n = Math.imul(n ^ n >>> 15, 1 | n) + 0x6D2B79F5 >>> 0) / 4294967296;

// ---------- the timetable ----------
const kept = new Map();
export function visit(q, c) { // the one visit of this person in cycle c: { q, c, day, at, end }, times in milliseconds
  const key = q.id + c; if (kept.has(key)) return kept.get(key); let v = null; const r = mix(num(q.id), c); for (let j = 0; j < q.every && !v; j++) { const day = c * q.every + q.off + (r + j) % q.every, at = when(day, q.h[0]), end = when(day, q.h[1]); if (!calendar(at, 3).some(e => e.at < end)) v = { q, c, day, at, end }; } // never while the concert or the fireworks are on
  if (kept.size > 400) kept.clear(); kept.set(key, v); return v;
}
const cycle = (q, ms) => Math.floor((gameTime(ms).day - q.off) / q.every);
export const present = (ms = now()) => CAST.map(q => visit(q, cycle(q, ms))).filter(v => v && v.at <= ms && ms < v.end);
export function coming(q, ms = now()) { for (let c = cycle(q, ms), k = 0; k < 4; k++, c++) { const v = visit(q, c); if (v && v.end > ms) return v; } return null; }

// ---------- what stands around them, in their own measure: x to their left, z in front ----------
const C = Object.fromEntries(Object.entries({ ink: '#23262d', steel: '#9aa5ad', white: '#fbf6ea', wood: '#9a6a3c', woodD: '#6b4526', red: '#d8342b', gold: '#ffc23d', green: '#3f8f4f', orange: '#f2892b', sky: '#7fc1ea', pink: '#f0a0b4', purple: '#7b4a9e' }).map(([k, v]) => [k, rgb(v)]));
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z), rod = (r, l, n = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n), disc = (r, h, n = 24) => new THREE.CylinderGeometry(r, r, h, n), ball = r => new THREE.SphereGeometry(r, 12, 9), ring = (r, t) => new THREE.TorusGeometry(r, t, 7, 30);
const legs = (g, x, y, z, k = C.ink) => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; g.add(rod(.012, y * 1.03, 6), M4(x + Math.sin(a) * y * .16, y / 2, z + Math.cos(a) * y * .16, -Math.cos(a) * .32, 0, Math.sin(a) * .32), k); } };
const PROPS = {
  ti(g) { // a folding table full of plates, a phone in a ring of light
    g.box(0, .7, .95, 1.5, .04, .62, 0, C.white, true); for (const x of [-.66, .66]) for (const z of [.7, 1.2]) g.add(rod(.016, .7, 6), M4(x, .35, z), C.steel); g.box(0, .52, 1.262, 1.5, .2, .01, 0, C.red, true);
    const dish = (x, z, r, k) => g.add(disc(r, .02), M4(x, .752, z), C.white).add(disc(r * .72, .024), M4(x, .757, z), k); dish(-.52, .88, .14, C.gold); for (let i = 0; i < 6; i++) g.add(ball(.03), M4(-.52 + Math.cos(i) * .07, .785, .88 + Math.sin(i) * .07), C.orange); dish(-.14, 1.06, .15, C.red); g.add(rod(.12, .09, 20, .15), M4(.26, .79, .9), C.steel).add(disc(.135, .01), M4(.26, .835, .9), C.orange); dish(.58, 1.04, .13, C.green); for (let i = 0; i < 4; i++) g.add(rod(.018, .16, 8), M4(.52 + i * .04, .785, 1.04, 1.57, 0, .2), C.white); g.add(rod(.03, .16, 10), M4(-.3, .83, .78), C.red).add(rod(.012, .05, 8), M4(-.3, .93, .78), C.gold);
    legs(g, 1.25, 1.3, 1.5); g.add(ring(.17, .018), M4(1.25, 1.5, 1.5, 0, .6), C.white).box(1.25, 1.42, 1.5, .08, .16, .012, Math.PI + .6, C.ink, true);
  },
  lam(g) { // a post whose arrows disagree, a camera that films the wrong side
    g.add(rod(.04, 2.3, 8), M4(-1.25, 1.15, -.3), C.wood); [[2.05, .5, C.orange], [1.75, 2.6, C.sky], [1.45, -.9, C.gold], [1.15, 3.9, C.green]].forEach(([y, a, k]) => { const s = Math.sin(a), c = Math.cos(a); g.box(-1.25 + s * .28, y, -.3 + c * .28, .035, .17, .62, a, k, true); g.add(new THREE.ConeGeometry(.13, .17, 4).rotateY(Math.PI / 4).scale(.28, 1, 1).rotateX(Math.PI / 2), M4(-1.25 + s * .67, y + .085, -.3 + c * .67, 0, a), k); });
    legs(g, 1.2, 1.25, 1); g.box(1.2, 1.25, 1, .13, .1, .2, 2.2, C.ink, true); g.add(rod(.04, .1, 12), M4(1.31, 1.3, .92, 1.57, 2.2), C.ink); g.box(.62, 0, -.55, .42, .3, .28, .4, C.orange, true); g.box(.62, .3, -.55, .3, .12, .2, .4, C.sky, true);
  },
  gio(g) { // two boxes of sound and a crate to stand on
    for (const s of [1, -1]) { g.box(s * 1.35, 0, -.35, .6, 1.12, .42, -s * .18, C.ink, true); const n = -s * .18, X = s * 1.35 + Math.sin(n) * .215, Z = -.35 + Math.cos(n) * .215; for (const [y, r] of [[.33, .21], [.82, .14]]) g.add(disc(r, .02), M4(X, y, Z, 1.57, 0, -n), C.steel).add(ring(r, .018), M4(X, y, Z + .012, 0, n), C.gold).add(ball(r * .4).scale(1, 1, .4), M4(X, y, Z + .01, 0, n), C.purple); }
    g.box(.75, 0, .5, .5, .34, .36, .3, C.wood, true); for (const y of [.09, .22]) g.box(.75, y, .5, .52, .02, .38, .3, C.woodD, true); g.add(ball(.08).scale(1.3, .5, 1.6), M4(.75, .38, .5), C.gold);
  },
  my(g) { // a round reflector on its stand, a case of clothes, flat shoes for the way home
    legs(g, 1.5, 1.1, -.1, C.steel); g.add(disc(.5, .02, 30), M4(1.5, 1.45, -.1, 1.2, 0, .5), C.gold).add(rod(.012, .5, 6), M4(1.5, 1.2, -.1), C.steel); g.box(-1.3, .05, -.5, .5, .68, .24, .3, C.pink, true); for (const y of [.2, .36, .52]) g.box(-1.3, y, -.5, .515, .018, .25, .3, C.white, true); g.add(rod(.01, .3, 6), M4(-1.4, .87, -.47), C.steel).add(rod(.01, .3, 6), M4(-1.2, .87, -.53), C.steel).add(rod(.012, .22, 6), M4(-1.3, 1.02, -.5, 0, .3, 1.57), C.ink); for (const s of [0, .13]) g.box(-.85 + s, 0, -.25, .09, .05, .22, .2, C.orange, true);
  },
  suong(g, lit) { // a microphone on its stand, a stool, a string of yellow bulbs
    g.add(disc(.17, .03), M4(0, .015, .52), C.ink).add(rod(.012, 1.32, 8), M4(0, .67, .52), C.gold).add(rod(.024, .1, 10), M4(0, 1.36, .5, -.5), C.ink).add(ball(.042), M4(0, 1.42, .465), C.steel); g.add(disc(.19, .05), M4(.95, .62, -.1), C.red); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; g.add(rod(.014, .62, 6), M4(.95 + Math.sin(a) * .13, .31, -.1 + Math.cos(a) * .13), C.woodD); } g.add(rod(.03, .12, 12, .036), M4(.95, .71, -.1), C.sky);
    for (const s of [1, -1]) g.add(rod(.022, 2.5, 8), M4(s * 1.75, 1.25, -.9), C.woodD).add(disc(.16, .04), M4(s * 1.75, .02, -.9), C.woodD); for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1, y = 2.46 - .32 * (1 - t * t), t2 = (i + .5) / 6 - 1; lit.add(ball(.042), M4(t * 1.75, y - .06, -.9), C.gold); if (i < 12) g.add(rod(.005, .3, 4), M4(t2 * 1.75, 2.46 - .32 * (1 - t2 * t2), -.9, 0, 0, 1.571 + t2 * .35), C.ink); }
  },
};
function board(q) { // the stand-up poster with the name, so nobody walks past
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 512; g.fillStyle = q.hue; g.fillRect(0, 0, 256, 512); g.fillStyle = 'rgba(255,246,223,.16)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(128, 330); g.arc(128, 330, 520, i * .698, i * .698 + .35); g.fill(); } g.fillStyle = '#fff6df'; g.fillRect(14, 14, 228, 6); g.fillRect(14, 492, 228, 6); g.textAlign = 'center'; g.textBaseline = 'middle';
  const W = q.n.toUpperCase().split(' '), L = W.length > 3 ? [W.slice(0, 2).join(' '), W.slice(2).join(' ')] : W; let px = 74; do { g.font = `800 ${px}px ${BODY}`; px -= 2; } while (L.some(s => g.measureText(s).width > 222)); L.forEach((s, i) => g.fillText(s, 128, 176 + (i - (L.length - 1) / 2) * px * 1.18)); g.fillStyle = '#ffc23d'; g.font = `700 25px ${BODY}`; g.fillText(q.r, 128, 330); g.fillStyle = '#fff6df'; g.font = `600 21px ${BODY}`; g.fillText('Ký tặng tại đây', 128, 440); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

let shine; const glow = () => { if (shine) return shine; const c = document.createElement('canvas'), g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 64); c.width = c.height = 128; f.addColorStop(0, '#fff'); f.addColorStop(.45, '#777'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); return shine = new THREE.CanvasTexture(c); };

// ---------- the autograph ----------
export function sign(q, w = 300, h = 150) { // the name as a quick hand would write it, with a flourish of its own
  const c = document.createElement('canvas'), g = c.getContext('2d'), R = dice(num(q.id)); c.width = w; c.height = h; g.strokeStyle = g.fillStyle = q.hue; g.lineCap = 'round'; g.translate(w / 2, h * .46); g.rotate(-.07 - R() * .05); g.transform(1, 0, -.22, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; let px = h * .42; do { g.font = `italic 700 ${px}px "Segoe Script","Snell Roundhand","Brush Script MT","Dancing Script",cursive`; px -= 2; } while (g.measureText(q.n).width > w * .82); g.fillText(q.n, 0, 0);
  const u = w * .42, y = h * .27, k = 1 + (R() * 3 | 0); g.beginPath(); g.moveTo(u, -h * .1); g.bezierCurveTo(u * 1.15, y * 1.3, -u * .4, y * .7, -u, y * 1.15); for (let i = 0; i < k; i++) { const x = -u + (i + 1) * u * .5; g.bezierCurveTo(x - u * .7, y * 1.75, x - u * .1, y * 1.9, x, y * (1.05 + R() * .3)); } g.quadraticCurveTo(u * .5, y * .95, u * .92, y * 1.35); g.lineWidth = Math.max(1.6, w / 130); g.stroke(); return c;
}

const CSS = `#saoso .sq{align-self:stretch;width:100%;max-width:760px;overflow:auto;display:grid;gap:10px;align-content:start}#saoso h3{margin:6px 0 0;font-size:16px}.srum{display:grid;gap:6px}.srum p{padding:10px 12px;border-radius:12px;background:#12465a;color:#fff6df;font-size:15px}.srum p.on{background:#8f1f2d}.srum small{display:block;font-size:13px;font-weight:600;color:#ffd98a;margin-bottom:2px}.srum button{margin-top:8px;min-height:44px;padding:0 14px;border-radius:10px;background:#ffc23d;color:#103a4a;font-weight:700}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:8px}.sgrid button{display:grid;justify-items:center;align-content:start;gap:3px;min-height:176px;padding:10px 8px;border-radius:12px;background:#fffaf0;box-shadow:inset 0 0 0 1px #e3d3a9;font-size:14px;font-weight:700;line-height:1.2;text-align:center;color:#103a4a}.sgrid button.no{background:#f3e7c6;color:#5a5140;font-weight:600;font-size:13px}.sgrid canvas{width:76px;height:76px}.sgrid small{font-size:12px;font-weight:600;color:#6d5c33}.sdot{display:flex;gap:5px;margin-top:2px}.sdot i{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 2px #c98f1c}.sdot i.y{background:#ffc23d}.slater{padding:12px;border-radius:12px;border:2px dashed #d9c797;color:#5a5140;font-weight:600;font-size:14px;line-height:1.4}
.sone{align-self:stretch;width:100%;max-width:640px;overflow:auto;display:grid;gap:10px;align-content:start}.sone .top{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}.sone .top canvas{width:96px;height:96px}.sone h3{margin:0;font-size:21px}.sone .auto{background:#fffaf0;border-radius:14px;box-shadow:inset 0 0 0 1px #e3d3a9;padding:8px;display:grid;place-items:center}.sone .auto canvas{width:min(300px,100%);height:auto}.sone p{font-size:16px;line-height:1.5}`;

export class Stars extends Out {
  constructor(A) {
    super(A, 'saoso', 'Tin đồn và sổ chữ ký'); const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); this.d = A.store.get('sao', {}) || {}; this.L = new Map(); this.t = 0; this.talkT = 30; this.told = new Set(); this.stage = new Stage(A, this);
    const m = /[?&]sao=(\w+)/.exec(location.search)?.[1]; if (m && /\/(nightly|gemini)\/|^\/(index\.html)?$/.test(location.pathname) && !/claude/.test(location.hostname)) this.force = CAST.find(q => q.id === m); // ?sao=ti brings one person at once on nightly/gemini
  }
  here(ms = now()) { const L = present(ms); if (this.force && !L.some(v => v.q === this.force)) L.push(this.trial ??= { q: this.force, c: 'thu', day: 0, at: ms, end: ms + 9e8 }); return L; }
  of(id) { return this.d[id] || { n: 0 }; }
  key(v) { return v.q.id + ':' + v.c; }
  done(s) { return this.of(s.q.id).last === this.key(s.v); } // the autograph of this visit is in the book
  save() { this.A.store.set('sao', this.d); }
  // ---------- the scene ----------
  put(s, u, v) { const c = Math.cos(s.a), n = Math.sin(s.a); return [s.x + c * u + n * v, s.z - n * u + c * v]; }
  man(s, look, name, x, z, a) { const p = new Person(look, true), w = { npc: true, p, look, name, x, z, y: this.A.G.world.top(x, z), a, fa: a, v: 0, sp: 1.3 }; p.setMood('vui'); p.root.position.set(x, w.y, z); s.o.add(p.root); return w; }
  mesh(s, g, mat) { const m = new THREE.Mesh(g.build ? g.build() : g, mat || this.A.G.world.mat); m.castShadow = m.receiveShadow = true; s.box.add(m); return m; }
  build(v) {
    const A = this.A, W = A.G.world, q = v.q, [x, z] = q.at, R = dice(mix(num(q.id), v.day)), r = W.nearestRoad(x, z, true, 3) || W.nearestRoad(x, z), s = { v, q, x, z, o: new THREE.Group(), box: new THREE.Group(), t: 0, next: 4, fans: [], own: [] }; s.a = q.id === 'my' ? Math.atan2(SUN.x, SUN.z) : q.a ?? (r ? Math.atan2(r.x - x, r.z - z) : 0); s.o.add(s.box); s.box.position.set(x, W.top(x, z), z); s.box.rotation.y = s.a;
    const g = new Geo(), lit = new Geo(); PROPS[q.id]?.(g, lit); g.box(-2.05, 0, -.55, .74, .06, .3, .22, C.ink, true); this.mesh(s, g); if (!lit.empty) { const m = new THREE.MeshBasicMaterial({ color: '#ffd98a' }); s.own.push(m); this.mesh(s, lit, m).castShadow = false; }
    const tx = board(q), mt = new THREE.MeshLambertMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .3 }); s.own.push(tx, mt); const b = this.mesh(s, new THREE.PlaneGeometry(.74, 1.48), mt); b.position.set(-2.05, .8, -.55); b.rotation.y = .22; const back = new Geo(); back.box(-2.055, .05, -.567, .76, 1.51, .025, .22, C.ink, true); this.mesh(s, back);
    if (q.h[1] > 18) { const m = s.pool = new THREE.MeshBasicMaterial({ map: glow(), color: '#ffcf87', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 }); s.own.push(m); const p = this.mesh(s, new THREE.PlaneGeometry(7.6, 7.6).rotateX(-Math.PI / 2), m); p.position.set(0, .04, .5); p.castShadow = p.receiveShadow = false; }
    { const t = new Geo(); for (const u of [-1.9, 1.9]) for (const w of [-1.15, 1.75]) t.add(rod(.025, 2.6, 8), M4(u, 1.3, w), C.white); t.roof(0, 2.55, .3, 3.9, .5, 3, 0, rgb(q.hue), 1, .15); s.tent = this.mesh(s, t); s.tent.visible = false; } // put up when it rains
    s.w = this.man(s, q.look, q.n, x, z, s.a); s.w.star = q; if (q.id === 'suong') s.w.arm = undefined;
    const N = A.level() === 'low' ? 2 : 4; for (let i = 0; i < N; i++) { const k = (i & 1 ? 1 : -1) * (.98 + (i >> 1) * .42), d = 3.1 + R() * .5, X = this.put(s, Math.sin(k) * d, Math.cos(k) * d), o = { x: X[0], z: X[1] }; W.resolve(o, .35); if (Math.hypot(o.x - X[0], o.z - X[1]) > .3) continue; const L = randomLook(R, ['thieu', 'lon', 'lon', 'gia'][R() * 4 | 0], i & 1); L.gear = []; L.bag = ''; const w = this.man(s, L, 'Người hâm mộ', o.x, o.z, Math.atan2(x - o.x, z - o.z)); w.k = k; w.r = d; s.fans.push(w); }
    A.scene.add(s.o); this.L.set(q.id, s); return s;
  }
  end(s) { this.stage.gone(s); s.w.p.dispose(); for (const w of s.fans) w.p.dispose(); s.box.traverse(m => m.geometry?.dispose()); s.own.forEach(m => m.dispose()); s.o.removeFromParent(); this.L.delete(s.q.id); }
  walk(w, dt, d) { // go where one wants to be, turn, breathe
    if (w.to) { const dx = w.to[0] - w.x, dz = w.to[1] - w.z, l = Math.hypot(dx, dz); if (l < .1) { w.to = null; w.v = 0; } else { const g = Math.min(l, w.sp * dt); w.x += dx / l * g; w.z += dz / l * g; w.v = w.sp; } } else w.v = 0; w.a += near(w.v ? Math.atan2(w.to[0] - w.x, w.to[1] - w.z) : w.fa, w.a) * ease(7, dt); w.y += (this.A.G.world.top(w.x, w.z) - w.y) * ease(14, dt);
    w.p.root.position.set(w.x, w.y, w.z); w.p.root.rotation.set(0, w.a, 0); w.p.root.visible = d < 150; w.acc = (w.acc || 0) + dt; if (d < 150 && (d < 40 || w.acc > .06)) { w.p.update(Math.min(.12, w.acc), { v: w.v }); w.acc = 0; }
  }
  // ---------- every frame ----------
  tick(dt) {
    const A = this.A, G = A.G, me = A.me; if ((this.t -= dt) < 0) { this.t = 1; this.look(); } this.stage.tick(dt); if (!this.L.size) return; const hide = !!G.room || !!G.set;
    for (const s of [...this.L.values()]) {
      const w = s.w, d = s.d = Math.hypot(s.x - me.x, s.z - me.z); s.o.visible = !hide && d < SEE + 20; if (d > GONE || s.off && (d > 60 || hide || (s.off += dt) > 14)) { this.end(s); continue; } if (hide) continue; s.t += dt;
      if (s.pool) s.pool.opacity = AIR.lamps * .5; s.tent.visible = (A.sky?.now?.rain || 0) > .3; const busy = G.talk === w || this.stage.s === s, shot = A.kit().mode === 'selfie' && Math.hypot(w.x - me.x, w.z - me.z) < 5;
      if (s.off) { if (!w.to) w.to = this.put(s, -1, -16); } else if (shot && s.pal) { const c = Math.cos(me.a), n = Math.sin(me.a); w.to = null; w.x = me.x + c * .5 - n * .2; w.z = me.z - n * .5 - c * .2; w.v = 0; w.a = w.fa = me.a - .5; if (!w.p.em && s.t > s.next) { s.next = s.t + 4; w.p.emote(pick(['anh', 'vay']), 'vui'); } }
      else { if (s.pal && A.kit().mode !== 'selfie') s.pal = 0; if (!s.pal && !w.to && Math.hypot(w.x - s.x, w.z - s.z) > .25) w.to = [s.x, s.z]; const sun = Math.atan2(SUN.x, SUN.z); w.fa = s.q.id === 'my' ? sun : busy || d < 7 && Math.abs(near(Math.atan2(me.x - w.x, me.z - w.z), s.a)) < 1.9 ? Math.atan2(me.x - w.x, me.z - w.z) : s.a; if (s.q.id === 'my') { s.a += near(sun, s.a) * ease(.5, dt); s.box.rotation.y = s.a; } if (s.q.id === 'my' && Math.abs(near(sun, s.sun ??= s.a)) > .2) { s.sun = sun; for (const f of s.fans) f.to = this.put(s, Math.sin(f.k) * f.r, Math.cos(f.k) * f.r); }
        const gap = Math.hypot(w.x - me.x, w.z - me.z); if (gap < .62 && gap > .01 && !G.ride) { me.x += (me.x - w.x) / gap * (.62 - gap); me.z += (me.z - w.z) / gap * (.62 - gap); }
        if (!busy && s.t > s.next) { s.next = s.t + 6 + Math.random() * 5; w.p.emote(pick({ gio: ['nhay', 'mung', 'vay'], suong: ['noi', 'noi', 'chao'], my: ['anh', 'vay', 'vuon'], ti: ['noi', 'mung', 'selfie'] }[s.q.id] || ['noi', 'vay', 'chao']), 'vui'); if (d < 26) A.bubble(w, pick(s.q.idle)); const f = pick(s.fans); if (f) f.p.emote(pick(['vo', 'mung', 'anh', 'vay']), 'vui'); if (f && d < 16 && Math.random() < .3) setTimeout(() => this.L.has(s.q.id) && A.bubble(f, pick([`${s.q.n} kìa! Ngoài đời còn dễ thương hơn!`, 'Cho em xin chữ ký với!', 'Đứng im coi, tui chụp mờ hoài.', 'Trời ơi, tay tui run quá!'])), 1800); } }
      this.walk(w, dt, d); for (const f of s.fans) { if (!f.to && !s.off) f.fa = Math.atan2(w.x - f.x, w.z - f.z); this.walk(f, dt, d); }
    }
  }
  look() { // once a second: who is in town, who has to be built or sent home, what people whisper
    const A = this.A, G = A.G, me = A.me, L = this.here(); for (const s of this.L.values()) if (!s.off && !L.some(v => v.q === s.q) && this.stage.s !== s) { s.off = .01; if (s.d < 40) { A.bubble(s.w, pick(s.q.bye)); s.w.p.emote('vay', 'vui'); } }
    if (G.room || G.set || G.mode === 'title') return; for (const v of L) { if (!this.L.has(v.q.id) && Math.hypot(v.q.at[0] - me.x, v.q.at[1] - me.z) < SEE && v.end - now() > 4000) { this.build(v); break; } }
    for (const v of L) { const k = this.key(v); if (this.told.has(k) || G.mode !== 'play' || A.kit().mode || G.fest?.on || A.life().job) continue; this.told.add(k); if ((this.L.get(v.q.id)?.d ?? 1e3) < 40) continue; this.A.toast(`Tin đồn: ${this.hint(v)}`); break; }
    if ((this.talkT -= 1) < 0) { const v = L.filter(v => !this.L.has(v.q.id) || this.L.get(v.q.id).d > 60)[0], w = v && G.crowd.list.filter(w => w.d < 12 && !w.keep && !w.say && (w.state === 'walk' || w.state === 'look') && w.look.age !== 'be')[0]; if (w && G.mode === 'play' && !G.ride) { A.bubble(w, this.hint(v, 1)); w.p.emote('noi', 'vui'); this.talkT = 50 + Math.random() * 40; } else this.talkT = 4; }
  }
  hint(v, k = 0) { return v.q.hint[(k + v.day) % v.q.hint.length] || v.q.hint[0]; }
  offer() {
    const G = this.A.G, me = this.A.me, on = this.stage.offer(); if (on) return on; if (G.room || G.set || G.ride || G.trip || G.perch || this.stage.s) return null; for (const s of this.L.values()) if (!s.off && Math.hypot(s.w.x - me.x, s.w.z - me.z) < 3.4) return { n: (this.of(s.q.id).n ? 'Chào ' : 'Làm quen với ') + s.q.n, go: () => this.stage.open(s) }; return null;
  }
  // ---------- the autograph goes into the book ----------
  award(s, won) { // returns what to tell the player
    const PAY = { thuong: [30000, 10000], thinh: [60000, 20000], hiem: [120000, 40000], rat: [250000, 80000], huyen: [500000, 150000] };
    const A = this.A, id = s.q.id, b = this.d[id] ??= { n: 0, first: now() }; if (this.done(s)) return ''; b.n++; b.last = this.key(s.v); if (won) b.win = (b.win || 0) + 1; this.save(); const p = PAY[s.q.tier] || PAY.thuong; A.kit().pay(won ? p[0] : p[1], 'Chơi cùng ' + s.q.n); A.sound.chime(); A.mark?.('sao', s.q.n);
    let t = b.n === 1 ? 'Chữ ký đã nằm trong sổ, mở mục Tin đồn trong điện thoại để xem.' : `Lần gặp thứ ${b.n}, chữ ký mới đã vào sổ.`; if (b.n >= MEET) { const g = SAO.find(g => g.id === s.q.gift), S = A.shop(); if (g && !S.own.has(g.id)) { S.own.add(g.id); A.store.set('tudo', [...S.own]); t = `Gặp đủ ${MEET} lần, ${s.q.n} tặng bạn ${g.n}! Mở Tiệm đồ để mang thử.`; } } return t;
  }
  // ---------- the page in the phone ----------
  open() { this.at = null; this.show(); this.draw(); }
  shade(c, look) { const f = this.A.face(c, look, 'thuong'); return Promise.resolve(f).then(() => { const g = c.getContext('2d'), W = c.width, I = g.getImageData(0, 0, W, W), D = I.data, o = ((W * .04 | 0) * W + (W / 2 | 0)) * 4, b = [D[o], D[o + 1], D[o + 2]]; for (let i = 0; i < D.length; i += 4) { if (!D[i + 3]) continue; const bg = Math.abs(D[i] - b[0]) + Math.abs(D[i + 1] - b[1]) + Math.abs(D[i + 2] - b[2]) < 46, k = bg ? [226, 211, 170] : [60, 90, 102]; D[i] = k[0]; D[i + 1] = k[1]; D[i + 2] = k[2]; } g.putImageData(I, 0, 0); }); }
  draw() {
    const ms = now(), on = this.here(ms), soon = CAST.filter(q => !on.some(v => v.q === q)).map(q => coming(q, ms)).filter(Boolean).sort((a, b) => a.at - b.at)[0], got = CAST.filter(q => this.of(q.id).n).length;
    this.page('Tin đồn và sổ chữ ký', `<div class="sq"><div class="srum">${on.map(v => `<p class="on"><small>${v.c === 'thu' ? 'Bản thử, đang có mặt' : `Đang có mặt, còn ${minutes((v.end - ms) / 1000)}`}</small>${esc(this.hint(v))}${v.c === 'thu' ? '<br><button type="button" data-k="toi">Tới đó luôn</button>' : ''}</p>`).join('') || '<p><small>Lúc này</small>Thành phố đang yên, chưa ai đồn gì.</p>'}${soon ? `<p><small>Nghe phong thanh, ${minutes((soon.at - ms) / 1000)} nữa</small>${esc(this.hint(soon, 1))}</p>` : ''}</div><h3>Sổ chữ ký ${got}/${ALL}</h3><div class="sgrid">${CAST.map(q => { const n = this.of(q.id).n; return n ? `<button type="button" data-k="one" data-v="${q.id}"><canvas width="152" height="152" data-f="${q.id}"></canvas>${esc(q.n)}<small>${esc(q.r)}</small>${this.dots(n)}</button>` : `<button type="button" class="no" data-k="one" data-v="${q.id}"><canvas width="152" height="152" data-s="${q.id}"></canvas>${esc(q.see)}<small>${TIERS[q.tier]}</small></button>`; }).join('')}</div><div class="slater">Còn ${ALL - CAST.length} trang trống. Những người nổi tiếng khác đang trên đường tới Vũng Tàu.</div></div>`, `<p>Đây là nhân vật hư cấu của game. Ai trong thành phố cũng gặp cùng một người, cùng lúc, cùng chỗ.</p>`, true);
    for (const c of this.box.querySelectorAll('[data-f]')) this.A.face(c, CAST.find(q => q.id === c.dataset.f).look, 'vui'); for (const c of this.box.querySelectorAll('[data-s]')) this.shade(c, CAST.find(q => q.id === c.dataset.s).look);
  }
  dots(n) { return `<span class="sdot" role="img" aria-label="${Math.min(n, MEET)} trên ${MEET} lần gặp">${Array.from({ length: MEET }, (_, i) => `<i class="${i < n ? 'y' : ''}"></i>`).join('')}</span>`; }
  one(id) {
    const q = CAST.find(q => q.id === id), b = this.of(id), g = SAO.find(g => g.id === q.gift); this.at = id; if (!b.n) { this.page('Chưa gặp', `<div class="sone"><div class="top"><canvas width="192" height="192"></canvas><div><h3>${esc(q.see)}</h3><p>${TIERS[q.tier]}. Hay tới khoảng ${q.h[0]} đến ${q.h[1]} giờ trong game.</p></div></div>${q.hint.map(h => `<p>“${esc(h)}”</p>`).join('')}</div>`, '<div class="r"><button type="button" data-k="book">Xem cả sổ</button></div>', true); this.shade(this.box.querySelector('canvas'), q.look); return; }
    this.page(q.n, `<div class="sone"><div class="top"><canvas width="192" height="192"></canvas><div><h3>${esc(q.n)}</h3><p>${esc(q.r)}, ${TIERS[q.tier].toLowerCase()}. Gặp lần đầu ${new Date(b.first).toLocaleDateString('vi-VN')}.</p>${this.dots(b.n)}</div></div><div class="auto"></div>${q.more.slice(0, b.n).map(t => `<p>“${esc(t)}”</p>`).join('')}<p>${b.n < MEET ? `Gặp thêm ${MEET - b.n} lần nữa để nghe hết chuyện và nhận ${esc(g.n)}.` : `Bạn đã có ${esc(g.n)}, xem trong Tiệm đồ.`}</p></div>`, '<div class="r"><button type="button" data-k="book">Xem cả sổ</button></div>', true); this.A.face(this.box.querySelector('.top canvas'), q.look, 'vui'); this.box.querySelector('.auto').append(sign(q, 600, 300));
  }
  tap(k, v) { if (k === 'x') this.shut(); if (k === 'one') this.one(v); if (k === 'book') { this.at = null; this.draw(); } if (k === 'toi') { this.shut(); const [x, z] = this.force.at, r = this.A.G.world.nearestRoad(x, z, true, 3), b = r ? Math.atan2(r.x - x, r.z - z) : 0; this.A.goTo(this.force.n, x + Math.sin(b) * 5, z + Math.cos(b) * 5, b + Math.PI); } }
}
