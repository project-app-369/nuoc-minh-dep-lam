// First-person view: eyes in the head of the player's own body (one sees one's hands on the handlebars), and a dashboard in closed cars.
import * as THREE from 'three';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HEAD = 4, P = new THREE.Vector3(), Q = new THREE.Vector3(), ray = new THREE.Raycaster(), seats = new Map();

export class Eye {
  constructor(A) {
    this.A = A; this.on = !!A.store.get('mat1', 0); this.va = null; this.e = null; this.w = 0; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'eyeb'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'; b.onclick = () => this.set(!this.on); this.b = b; document.querySelector('#more').before(b); this.name(); addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && A.G.mode === 'play' && !A.G.busy && !/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) this.set(!this.on); });
  }
  name() { const n = this.on ? 'Góc nhìn thứ ba' : 'Góc nhìn thứ nhất'; this.b.title = n + ' (V)'; this.b.setAttribute('aria-label', n); this.b.setAttribute('aria-pressed', this.on); }
  set(on, quiet) { if (this.on === on) return; const c = this.A.cam; this.on = on; this.A.store.set('mat1', on ? 1 : 0); this.name(); this.va = this.e = null; if (on) { c.yaw = this.A.G.ride ? this.A.G.ride.a : c.yaw; c.pitch = .04; } else { c.pitch = .16; c.zoom = 1; c.clear = .3; } c.manual = 9; if (!quiet) this.A.toast(on ? 'Góc nhìn thứ nhất' : 'Góc nhìn thứ ba'); }
  mates(v, s) { // whoever shares the closed car: the driver of a hired one, seen from the back seat, or the passenger beside you
    for (const [p, x] of [[v.hired?.w, s.x], [this.A.G.pass?.v === v ? this.A.G.pass.w.p : null, -.34]]) { if (!p?.bones || !p.mesh) continue; const r = p.root, h = p.bones[HEAD]; r.visible = true; p.mesh.visible = true; p.mesh.frustumCulled = false; if (h) h.scale.setScalar(1); this.seen.push(p); r.position.x = x; if (p.fitIn !== v) { p.fitIn = v; p.fy = p.fz = 0; } r.updateWorldMatrix(true, true); h.getWorldPosition(Q); v.root.worldToLocal(Q); r.position.y += s.y - .07 - Q.y; r.position.z += s.z - .16 - Q.z; r.updateWorldMatrix(false, true); }
    if (v.hired || this.seen.length) for (const o of v.lean.children) if (o.isMesh && o.visible) { o.visible = false; this.bare.push(o); } // with company the shell of the body would stand between you: the inside is drawn instead
    this.doors.visible = this.bare.length > 0;
  }
  reset() { // before every picture: whole again, in case somebody else holds the camera
    for (const p of this.seen ||= []) if (!this.A.G.ride || p.root.parent === this.A.G.ride.lean) p.root.visible = false; this.seen.length = 0; for (const o of this.bare ||= []) o.visible = true; this.bare.length = 0;
    const D = this.A.me.doll, h = D.bones?.[HEAD]; if (h && h.scale.x < 1) h.scale.setScalar(1); if (this.dash) this.dash.visible = false; const c = this.A.camera; if (c.near !== .3) { c.near = .3; c.updateProjectionMatrix(); }
  }
  view(dt) {
    const A = this.A, { G, cam, me, input: I, camera: c } = A, v = G.ride, D = me.doll; if (!this.on) { if (I.zoom < 0 && cam.zoom < .57 && G.mode === 'play' && !G.fall) this.set(true); return false; } if ((G.mode !== 'play' && G.mode !== 'talk') || G.fall || !D.bones) return false; if (I.zoom > 0) { this.set(false); return false; }
    const k = I.touch ? .0054 : .0042, T = G.talk, base = v ? v.a : G.trip ? me.a : null; if (base !== null) { if (this.va !== null) cam.yaw = wrap(cam.yaw + wrap(base - this.va)); this.va = base; } else this.va = null; cam.yaw = wrap(cam.yaw - I.lookX * k); cam.pitch = clamp(cam.pitch + I.lookY * k, -1.1, 1.15);
    const soft = r => 1 - Math.exp(-r * dt); if (T) { cam.yaw = wrap(cam.yaw + wrap(Math.atan2(T.x - me.x, T.z - me.z) - cam.yaw) * soft(5)); cam.pitch += (.02 - cam.pitch) * soft(4); }
    else if (v) { const r = wrap(cam.yaw - v.a); cam.yaw = wrap(v.a + clamp(cam.manual > 1.4 && Math.abs(v.v) > 1.5 ? r * (1 - soft(3)) : r, -2.1, 2.1)); if (cam.manual > 1.4 && Math.abs(v.v) > 1.5) cam.pitch += ((v.kind === 'bike' ? .24 : .06) - cam.pitch) * soft(2); }
    else if (cam.manual > 1.2 && (G.auto || G.go) && me.v > .8) cam.yaw = wrap(cam.yaw + wrap(me.a - cam.yaw) * soft(2.4)); else if (I.touch && cam.manual > 1 && me.v > 1 && I.my > -.3) cam.yaw = wrap(cam.yaw - I.mx * dt * 1.2);
    let roll = 0; if (v && v.kind === 'car' && !v.open) { const s = this.seat(v); v.root.updateWorldMatrix(true, false); D.root.visible = false; P.set(s.x, s.y, s.z).applyMatrix4(v.root.matrixWorld); this.board(v, dt, s); this.mates(v, s); if (v.hired) P.set(-.33, s.y + .02, s.z - 1.12).applyMatrix4(v.root.matrixWorld); }
    else { D.root.visible = true; if (!v && !G.trip) D.root.rotation.y = cam.yaw; const h = D.bones[HEAD], s = Math.sin(v || G.trip ? me.a : cam.yaw), n = Math.cos(v || G.trip ? me.a : cam.yaw), y0 = v ? v.y : me.y; D.root.updateWorldMatrix(true, true); h.getWorldPosition(P); const f = v?.kind === 'bike' ? .03 : .13; P.y += f < .1 ? .04 : .1; P.x += s * f; P.z += n * f; const e = P.y - y0; this.e = this.e === null || Math.abs(e - this.e) > .6 ? e : this.e + (e - this.e) * soft(this.still ? 2 : 11); P.y = y0 + this.e; if (G.sea?.on) P.y = Math.max(P.y, .45); h.scale.setScalar(.001); h.updateMatrixWorld(true); if (v) roll = (v.tilt || 0) * (this.still ? 0 : .55); }
    if (G.shake > .01) { const q = G.shake * .06; P.x += Math.sin(G.t * 61) * q; P.y += Math.sin(G.t * 73) * q; G.shake *= Math.exp(-7 * dt); }
    const cp = Math.cos(cam.pitch); c.position.copy(P); c.lookAt(P.x + Math.sin(cam.yaw) * cp, P.y - Math.sin(cam.pitch), P.z + Math.cos(cam.yaw) * cp); if (roll) c.rotateZ(-roll); const f = (innerWidth < innerHeight ? 82 : 70) + (v ? (v.kind === 'bike' ? 6 : 0) + Math.abs(v.v) * .4 : 0); if (c.near !== .1 || Math.abs(c.fov - f) > .05) { c.near = .1; c.fov += (f - c.fov) * soft(6); c.updateProjectionMatrix(); } if (c.view?.enabled) c.clearViewOffset(); cam.clear = 1; return true;
  }
  seat(v) { // just behind the windscreen, found by feeling along the top of the body
    const id = v.type || v.kind; let s = seats.get(id); if (s) return s; v.root.updateWorldMatrix(true, true); const H = [], top = z => { P.set(.32, 4, z).applyMatrix4(v.root.matrixWorld); Q.set(0, -1, 0).transformDirection(v.root.matrixWorld); ray.set(P, Q); ray.near = 0; ray.far = 5; const h = ray.intersectObject(v.root, true).find(q => q.object.isMesh && q.object.visible); return h ? 4 - h.distance : 0; }; for (let z = -1.2; z < 3.2; z += .08) H.push([z, top(z)]); const roof = Math.max(...H.map(h => h[1])), y = roof - .2; let i = H.length - 1; while (i > 0 && H[i][1] < y - .1) i--; s = { x: .32, y, z: H[i][0] + .14, bon: (H[Math.min(H.length - 1, i + 6)][1] || .9) }; seats.set(id, s); return s;
  }
  card() { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 120 }), g = c.getContext('2d'); g.fillStyle = '#123f4c'; g.fillRect(0, 0, 256, 120); g.fillStyle = '#2b7f93'; g.beginPath(); g.moveTo(0, 0); g.lineTo(70, 0); g.quadraticCurveTo(40, 60, 92, 120); g.lineTo(0, 120); g.fill(); g.strokeStyle = '#e8d9b0'; g.lineWidth = 7; g.beginPath(); g.moveTo(96, 0); g.quadraticCurveTo(66, 60, 118, 120); g.moveTo(80, 58); g.lineTo(256, 34); g.moveTo(180, 0); g.lineTo(200, 120); g.stroke(); g.fillStyle = '#f0b93c'; g.beginPath(); g.moveTo(192, 58); g.lineTo(205, 88); g.lineTo(192, 80); g.lineTo(179, 88); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  board(v, dt, s) { // a dashboard, steering wheel and pillars that travel with the eyes
    if (!this.dash) {
      const g = this.dash = new THREE.Group(), M = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o }), box = (x, y, z, w, h, d, m, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; }, dark = M('#2b3036'), mid = M('#3d454d'), trim = M('#c9b48a'); box(-.32, -.43, .5, 1.62, .16, .34, dark, .12); box(-.32, -.53, .4, 1.62, .16, .12, mid); box(-.32, -.452, .335, 1.5, .012, .01, trim); box(-.3, -.36, .5, .3, .15, .02, M('#11161b'), -.25); const scr = this.scr = new THREE.Mesh(new THREE.PlaneGeometry(.27, .125).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: this.card() })); scr.position.set(-.3, -.358, .487); scr.rotation.x = -.25; g.add(scr);
      for (const x of [.56, -1.18]) box(x, .02, .42, .07, .95, .07, dark, -.42, x > 0 ? .1 : -.1); box(-.32, .3, .3, 1.9, .05, .08, dark); box(-.32, .2, .42, .19, .05, .02, dark); const mir = new THREE.Mesh(new THREE.PlaneGeometry(.175, .037).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: '#9fc4d6' })); mir.position.set(-.32, .2, .408); g.add(mir); const w = this.wh = new THREE.Group(), rim = new THREE.Mesh(new THREE.TorusGeometry(.17, .017, 8, 32), M('#1b1f24')); w.add(rim); for (const a of [0, 2.2, -2.2]) { const o = new THREE.Mesh(new THREE.BoxGeometry(.03, .15, .015).translate(0, -.08, 0), M('#4a525a')); o.rotation.z = a; w.add(o); } w.add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .03, 18).rotateX(Math.PI / 2), M('#c23b2e')));
      // Driver hands grip the steering wheel rim (this.wh) while forearms stay anchored to fixed driver shoulders (t)
      this.skinM = M('#d8a684'); this.sleeveM = M('#2f6f8f');
      this.palms = []; this.limbs = [];
      const handG = this.hands = new THREE.Group();
      const t = this.col = new THREE.Group(); t.add(w); t.position.set(0, -.33, .36); t.rotation.x = .38; g.add(t);
      const makeLimb = (r, mat) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r * .86, r, 1, 10), mat); handG.add(o); return o; };
      for (const sd of [-1, 1]) {
        const palm = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8), this.skinM);
        palm.scale.set(.95, 1.05, .8); palm.position.set(sd * .15, .078, -.004);
        w.add(palm); this.palms.push(palm);
        this.limbs.push({
          sd,
          elbow: new THREE.Vector3(sd * .28, -.18, -.22),
          wrist: makeLimb(.023, this.skinM),
          arm: makeLimb(.030, this.sleeveM),
        });
      }
      t.add(handG);
      const S = this.chairs = new THREE.Group(), hide = M('#5b5348'); for (const x of [0, -.66]) for (const [y, z, w2, h2, d2] of [[-.52, -.3, .46, .56, .1], [-.17, -.33, .25, .14, .08], [-.82, -.1, .48, .12, .46]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, d2, 1, 1, 1), hide); o.position.set(x, y, z); S.add(o); } g.add(S); const E = this.doors = new THREE.Group(); for (const [x, y, z, w2, h2, d2] of [[.55, -.68, -.7, .06, .62, 2.1], [-1.21, -.68, -.7, .06, .62, 2.1], [-.33, -1.02, -.5, 1.8, .05, 2.4], [.56, .24, -.75, .05, .05, 2.1], [-1.22, .24, -.75, .05, .05, 2.1], [.55, -.06, -.62, .05, .62, .08], [-1.21, -.06, -.62, .05, .62, .08]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, d2), mid); o.position.set(x, y, z); E.add(o); } g.add(E); g.rotation.order = 'YXZ';
      this.A.scene.add(g); g.traverse(o => { o.frustumCulled = false; });
    }
    const g = this.dash, lk = this.A.mine.look; g.visible = true; this.chairs.visible = !!v.hired;
    const showHands = !v.hired; this.hands.visible = showHands; for (const p of this.palms || []) p.visible = showHands;
    if (this.skinM && lk?.skin) this.skinM.color.set(lk.skin); if (this.sleeveM) this.sleeveM.color.set(lk?.topC || '#2f6f8f');
    g.position.copy(P); g.rotation.copy(v.root.rotation); this.w += ((v.hired || this.A.G.auto ? -(v.st || 0) * 2.4 : this.A.input.mx * 1.7) - this.w) * (1 - Math.exp(-8 * dt)); this.wh.rotation.z = this.w;
    if (showHands && this.limbs) {
      const UP = this._up ||= new THREE.Vector3(0, 1, 0), A = this._va ||= new THREE.Vector3(), B = this._vb ||= new THREE.Vector3(), D = this._vd ||= new THREE.Vector3();
      const place = (m, a, b) => { D.subVectors(b, a); const l = Math.max(.02, D.length()); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, D.divideScalar(l)); };
      this.wh.updateMatrix();
      for (let i = 0; i < 2; i++) {
        const L = this.limbs[i];
        A.copy(this.palms[i].position).applyMatrix4(this.wh.matrix); // palm in column space (t)
        B.copy(L.elbow).lerp(A, .72); // wrist joint
        place(L.wrist, B, A);
        place(L.arm, L.elbow, B);
      }
    }
  }
}
