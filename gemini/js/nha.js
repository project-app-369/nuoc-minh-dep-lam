// Home: every player has a place to live, picked on the map when the character is made and changed later in the profile.
// It stays on this device: other players never get to see where it is.
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { mark, path } from './dau.js';
import { sharedMaterial } from './models.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Cy = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);
const SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8M5.500 9.500V21h13V9.500M10 21v-6h4v6"/></svg>`;
export class Home {
  constructor(A) {
    this.A = A;
    const cid = this.cityId();
    const valid = h => h && Number.isFinite(h.x) && Number.isFinite(h.z) ? h : null;
    const rawMap = A.store.get('homeByCity', null);
    const byCity = rawMap && typeof rawMap === 'object' ? { ...rawMap } : {};
    const legacy = valid(A.store.get('home', null));
    if (!valid(byCity.vungtau) && legacy) { byCity.vungtau = legacy; A.store.set('homeByCity', byCity); }
    this.at = valid(byCity[cid]); this.t = 0; this.asked = 0;
    const b = this.edit = document.createElement('button'); b.type = 'button'; b.className = 'alt'; b.id = 'homepick'; b.innerHTML = `${SVG}<span>Nhà</span>`; b.setAttribute('aria-label', 'Chọn vị trí nhà trên bản đồ'); b.onclick = () => { A.editLook(false); this.pick(); }; document.querySelector('#rand').after(b);
  }
  cityId() { return this.A.cityId || this.A.store?.get('city', 'vungtau') || 'vungtau'; }
  // ---------- choosing ----------
  spot(p) { // a doorstep on the edge of the nearest street or alley, on the side one pointed at
    const r = this.A.G.world.nearestRoad(p.x, p.z, true); if (!r) return null; const ux = Math.sin(r.a), uz = Math.cos(r.a), e = (p.x - r.x) * -uz + (p.z - r.z) * ux > 0 ? 1 : -1, q = r.r.w / 2 + Math.min(1.1, .5 + (r.r.sw || 0) * .5), n = r.r.n; return { kind: 'nha', x: r.x - uz * q * e, z: r.z + ux * q * e, a: Math.atan2(uz * e, -ux * e), n: n ? /^(Hẻm|Đường|Quốc)/.test(n) ? n : `Đường ${n}` : 'Một con hẻm nhỏ' };
  }
  set(s) { this.at = { x: +s.x.toFixed(1), z: +s.z.toFixed(1), a: +s.a.toFixed(2), n: s.n, c: s.c ?? 1 }; const cid = this.cityId(), rawMap = this.A.store.get('homeByCity', null), byCity = rawMap && typeof rawMap === 'object' ? { ...rawMap } : {}; byCity[cid] = this.at; this.A.store.set('homeByCity', byCity); if (cid === 'vungtau') this.A.store.set('home', this.at); for (const v of Object.values(this.A.G.mine || {})) if (v.kept) this.A.stow(v); this.hide(); }
  pick(done, must, sub) { // the map opens; one tap moves the house, the button settles it. must: there is no way round choosing
    const A = this.A, now = this.at || this.spot(A.G.room || A.G.perch ? A.G.back || A.me : A.me); let last = now;
    A.pickMap({ title: this.at?.c ? 'Dời nhà tới đâu?' : 'Nhà của bạn ở đâu?', sub: sub || 'Bấm vào một chỗ trên bản đồ', btn: 'Ở đây', now, snap: p => last = this.spot(p) || last, text: s => s === now && this.at ? 'Nhà bạn đang ở đây' : 'Ngủ dậy là ở đây. Chỉ mình bạn thấy vị trí này', ok: s => { this.set({ ...s, c: 1 }); A.toast(`Nhà của bạn: ${s.n}`); A.sound.chime(); done?.(true); }, no: () => { if (must && !this.at?.c) { setTimeout(() => { A.toast('Chọn một chỗ làm nhà đã nhé'); this.pick(done, must, sub); }, 60); return; } done?.(false); } });
  }
  first() { // right after the character is made
    const A = this.A; this.asked = 1; this.pick(() => { A.toast(`Chào ${A.mine.name}! Nhà của bạn: ${this.at?.n || ''}`); A.me.doll.emote('mung'); for (const v of Object.values(A.G.mine)) if (v.kept) A.stow(v); this.go(false).then?.(() => this.hello()); }, true, 'Bấm vào một chỗ trên bản đồ. Đi ngủ rồi là thức dậy ở đây');
  }
  hello() { const A = this.A; A.cam.yaw = this.at.a + Math.PI - .45; A.cam.manual = 0; /* the first thing seen is the front of one's own house */ A.life().ask('Đây là nhà của bạn', `Trong túi có ${Math.round(A.kit().money / 1000).toLocaleString('vi-VN')}.000 đ để đi chơi. Xe máy và ô tô để trong nhà.`, [['Dắt xe máy ra', () => { this.fetch(false, 'bike'); A.toast('Xe máy của bạn ở trước nhà'); }], ['Lái ô tô ra', () => { this.fetch(false, 'car'); A.toast('Ô tô của bạn ở trước nhà'); }], ['Đi bộ đã', null]]); }
  go(cars) { const A = this.A, h = this.at; return A.goTo('Nhà của bạn', h.x, h.z, h.a, async () => { if (cars) this.fetch(true); }); }
  fetch(both, kind = 'bike') { // your own vehicles wait outside the door
    const A = this.A, G = A.G; for (const k of both ? ['bike', 'car'] : [kind]) { // a motorbike comes up the alley to the door, a car waits on the nearest street
      const v = G.mine[k]; A.unstow(v); const r = G.world.nearestRoad(this.at.x, this.at.z, k === 'bike'), s = Math.sin(r.a), c = Math.cos(r.a), e = (this.at.x - r.x) * -c + (this.at.z - r.z) * s > 0 ? 1 : -1, w = Math.max(0, r.r.w / 2 - (k === 'bike' ? .5 : 1.2)), f = k === 'bike' ? 2.6 : -5; Object.assign(v, { x: r.x - c * w * e + s * f, z: r.z + s * w * e + c * f, a: e > 0 ? r.a : r.a + Math.PI, v: 0 }); A.settle(v, 0, true); }
  }
  // ---------- the drawer button and the doorstep ----------
  open() {
    const A = this.A, h = this.at; if (!h) { this.pick(); return; } A.life().ask('Nhà của bạn', h.n, [['Chỉ đường về nhà', () => A.setRoute({ x: h.x, z: h.z, n: 'nhà' })], ['Gọi xe về nhà', () => setTimeout(() => A.goi().to({ x: h.x, z: h.z, n: 'nhà' }))], ['Dời nhà đi chỗ khác', () => setTimeout(() => this.pick())], ['Thôi', null]]);
  }
  offer() { const A = this.A, G = A.G, h = this.at; return h && !G.room && !G.perch && !G.trip && !G.ride && G.mode === 'play' && D(h, A.me) < 3 ? { n: 'Vào nhà', go: () => this.enter() } : null; }
  out() { return Object.values(this.A.G.mine).filter(v => !v.kept && D(v, this.at) < 25); }
  enter() {
    const A = this.A, Y = A.sky, h = Y.h, dark = h >= 18 || h < 4.8, busy = Y.own || A.fest?.on, L = []; if (dark && !busy) L.push(['Đi ngủ', () => A.night().home()]); // the hour is everybody's, so nobody rests it away
    L.push(['Mở tủ đồ', () => A.shop().open()], ['Dắt xe máy ra', () => { this.fetch(false, 'bike'); A.toast('Xe máy của bạn ở trước nhà'); }], ['Lái ô tô ra', () => { this.fetch(false, 'car'); A.toast('Ô tô của bạn ở trước nhà'); }], ...(this.out().length ? [['Cất xe vào nhà', () => { for (const v of this.out()) A.stow(v); A.toast('Xe đã cất trong nhà'); }]] : []), ['Thôi', null]); A.life().ask('Về tới nhà rồi', h < 11 ? 'Chào buổi sáng! Bạn muốn làm gì?' : dark ? 'Tối rồi, nghỉ thôi. Bạn muốn làm gì?' : 'Bạn muốn làm gì?', L);
  }
  // ---------- how it looks ----------
  map(g, X, Y, k, mini) { if (this.at) mark(g, 'nha', X(this.at.x), Y(this.at.z), mini ? 7 : 14, '#d9552b', '#fff', '#fff'); }
  build() { // a letter box with the player's name, a lamp, a pot of flowers and a mat
    const A = this.A, W = A.G.world, h = this.at, g = new THREE.Group(), G = new Geo(), w = rgb('#8a5a32'), red = rgb('#d9552b');
    G.add(Bx(.09, 1.15, .09), at(.95, .57, 0), w).add(Bx(.62, .42, .34), at(.95, 1.32, 0), red).add(Bx(.7, .06, .42), at(.95, 1.56, 0), rgb('#fff0cf')).add(Bx(.04, .2, .02), at(1.29, 1.42, .08), rgb('#ffc928')); // forward is +z, towards the street
    G.add(Cy(.035, .05, 2.3), at(-1, 1.15, 0), rgb('#3a4248')).add(Cy(.13, .09, .26, 8), at(-1, 2.42, 0), rgb('#ffe6a8')).add(Cy(.02, .19, .13, 8), at(-1, 2.61, 0), rgb('#3a4248')); G.add(Cy(.2, .14, .3, 12), at(-.6, .15, .02), rgb('#b4552f')); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .05 + i % 3 * .055; G.add(new THREE.SphereGeometry(.075, 7, 5), at(-.6 + Math.cos(a) * r, .42 + i % 4 * .05, .02 + Math.sin(a) * r), rgb(i % 3 ? '#3f8a45' : '#f0567d')); } G.add(Bx(1.0, .025, .6), at(0, .02, .15), rgb('#9c4a35')).add(Bx(.86, .03, .46), at(0, .02, .15), rgb('#e2b66a'));
    const m = new THREE.Mesh(G.build(), sharedMaterial); m.castShadow = m.receiveShadow = true; g.add(m);
    const c = Object.assign(document.createElement('canvas'), { width: 256, height: 128 }), q = c.getContext('2d'); q.fillStyle = '#fff6df'; q.fillRect(0, 0, 256, 128); q.save(); q.translate(100, 6); q.scale(2.4, 2.4); q.fillStyle = '#d9552b'; q.fill(path('nha'), 'evenodd'); q.restore(); q.fillStyle = '#103a4a'; q.textAlign = 'center'; q.font = '700 34px system-ui, sans-serif'; q.fillText(`Nhà ${A.mine.name && A.mine.name !== 'Khách' ? A.mine.name : 'mình'}`, 128, 106, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(new THREE.PlaneGeometry(.54, .27), new THREE.MeshBasicMaterial({ map: t })); o.position.set(.95, 1.33, .175); g.add(o);
    const s = Math.sin(h.a), k = Math.cos(h.a); g.position.set(h.x, W.top(h.x, h.z) - .01, h.z); g.rotation.y = h.a; this.posts = [.95, -1].map(a => { const x = h.x + a * k, z = h.z - a * s; W.addPost(x, z, .12); return [x, z]; }); A.scene.add(g); this.g = g; this.name = A.mine.name;
  }
  hide() { const g = this.g; if (!g) return; this.g = null; g.removeFromParent(); g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } } }); for (const [x, z] of this.posts) this.A.G.world.unpost(x, z); }
  tick(dt) {
    const A = this.A, G = A.G, h = this.at; if ((this.t -= dt) > 0) return; this.t = .4; if (!h?.c && !this.asked && G.t > 4 && A.night().free && A.life().card.hidden && (Y => Y < 22.8 && Y > 5)(A.sky.h)) { // a player from before there were homes, or one whose home was only put somewhere
      this.asked = 1; if (!h) this.set({ ...this.spot(A.me), c: 0 }); A.life().ask('Nhà của bạn ở đâu?', `Đang tạm để ở ${this.at.n}. Ngủ nướng là thức dậy ở nhà, nên bạn chọn cho đúng chỗ nhé.`, [['Chọn trên bản đồ', () => setTimeout(() => this.pick(null, true))], ['Đúng chỗ này rồi', () => this.set({ ...this.at, c: 1 })]]); } if (!h) return;
    if (G.room) return; const o = G.ride || A.me, d = D(h, o); if (this.g && (d > 170 || this.name !== A.mine.name)) this.hide(); if (!this.g && d < 120 && (!G.world.chunks.size || G.world.chunks.get(G.world.ck(h.x, h.z))?.stage === 2)) this.build();
  }
}
