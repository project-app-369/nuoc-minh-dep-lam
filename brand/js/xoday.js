// Push and nudge physics for light props, parked bikes/cars, pedestrians and NPC vehicles.
// Houses, poles and trees stay solid; nobody is hurt. Light props and tipped bikes return to their spot once nobody is nearby.
const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BUMP_NPC = ['Ối, nhẹ tay thôi bạn ơi!', 'Ủa va vô tui chi vậy!', 'Đi đứng nhìn đường nha!', 'Ê, suýt nữa rơi bánh mì!'];
const pick = a => a[Math.random() * a.length | 0];

export class Push {
  constructor(A) {
    this.A = A; this.G = A.G;
    this.props = []; // optional registered light props: { mesh, x, z, y, a, ox, oz, oa, vx, vz, r, mass, moved, rest }
    this.parked = new Map(); // parked vehicle id -> { ox, oz, oa, vx, vz, tip, dt, wait }
    this.nudgeT = new WeakMap();
    this.scanT = 0;
  }
  addProp(mesh, x, z, r = .45, mass = 1) {
    if (!mesh) return null;
    const p = { mesh, x, z, y: mesh.position.y, a: mesh.rotation.y || 0, ox: x, oz: z, oy: mesh.position.y, oa: mesh.rotation.y || 0, vx: 0, vz: 0, r, mass: Math.max(.3, mass), moved: false, rest: 0 };
    this.props.push(p); return p;
  }
  hit(actor, vx, vz, strength = 1) { // apply a push impulse from a player/vehicle onto nearby light things
    const G = this.G, W = G.world, now = G.t;
    for (const p of this.props) {
      const dx = p.x - actor.x, dz = p.z - actor.z, d = Math.hypot(dx, dz), reach = p.r + .9;
      if (d >= reach) continue;
      const nx = d > .01 ? dx / d : Math.sin(actor.a || 0), nz = d > .01 ? dz / d : Math.cos(actor.a || 0), k = clamp(strength / p.mass, .4, 6);
      p.vx += nx * k + vx * .35 / p.mass; p.vz += nz * k + vz * .35 / p.mass; p.moved = true; p.rest = 0;
    }
    const list = G.crowd?.list;
    if (list && !G.room) {
      for (const w of list) {
        if (w.keep || w.lead || w.state === 'follow' || Math.abs(w.x - actor.x) > 2.2 || Math.abs(w.z - actor.z) > 2.2) continue;
        const d = D(w, actor); if (d > 1.25 || d < .01) continue;
        const last = this.nudgeT.get(w) || -99; if (now < last + 2.2) continue;
        this.nudgeT.set(w, now);
        const nx = (w.x - actor.x) / d, nz = (w.z - actor.z) / d, sp = clamp(strength * .55, .35, 2.2);
        w.x += nx * sp * .45; w.z += nz * sp * .45; W?.resolve(w, .32);
        w.push = Math.max(w.push || 0, .55);
        if (strength > 1.4) { w.p?.setMood('ngac'); if (Math.random() < .55) this.A.bubble(w, pick(BUMP_NPC)); }
      }
    }
  }
  tick(dt) {
    const G = this.G, W = G.world, me = this.A.me; if (!W || G.room) return;
    const o = G.ride || me, spd = Math.abs(o.v || 0), oa = o.a || 0, ovx = Math.sin(oa) * spd, ovz = Math.cos(oa) * spd;
    // 1. Update light props (friction + return home when far away and nobody watches)
    for (const p of this.props) {
      if (!p.moved) continue;
      if (Math.abs(p.vx) > .02 || Math.abs(p.vz) > .02) {
        const k = Math.exp(-4.2 * dt); p.vx *= k; p.vz *= k;
        p.x += p.vx * dt; p.z += p.vz * dt; W.resolve(p, p.r * .8);
        p.a += (p.vx * .5 - p.vz * .4) * dt;
        p.mesh.position.set(p.x, W.top(p.x, p.z), p.z); p.mesh.rotation.y = p.a; p.rest = 0;
      } else {
        p.vx = p.vz = 0; p.rest += dt;
        if (p.rest > 20 || D(p, me) > 36) {
          p.x = p.ox; p.z = p.oz; p.a = p.oa; p.moved = false; p.rest = 0;
          p.mesh.position.set(p.ox, p.oy, p.oz); p.mesh.rotation.y = p.oa;
        }
      }
    }
    // 2. Nudge parked/owned bikes & cars gently when player runs or drives into them
    const vehs = G.vehicles;
    if (vehs?.length && spd > 1.2) {
      for (const v of vehs) {
        if (v === G.ride || v.kept || !v.root?.visible || Math.abs(v.x - o.x) > 3.5 || Math.abs(v.z - o.z) > 3.5) continue;
        const d = D(v, o), reach = (v.spec?.r || .8) + (G.ride ? (G.ride.spec?.r || .9) : .45);
        if (d >= reach || d < .01) continue;
        const nx = (v.x - o.x) / d, nz = (v.z - o.z) / d, clos = ovx * nx + ovz * nz;
        if (clos < .8) continue;
        let st = this.parked.get(v.id);
        if (!st) this.parked.set(v.id, st = { ox: v.x, oz: v.z, oa: v.a, vx: 0, vz: 0, tip: 0, wait: 0 });
        if (v.kind === 'bike') {
          const push = clamp(clos * .28, .25, 2.2);
          st.vx += nx * push; st.vz += nz * push;
          if (clos > 2.8) st.tip = Math.sign((nx * Math.cos(v.a) - nz * Math.sin(v.a)) || 1) * 1.15;
          else st.tip = clamp(st.tip + Math.sign((nx * Math.cos(v.a) - nz * Math.sin(v.a)) || 1) * .25, -.45, .45);
          this.A.sound.thud(clamp(clos / 10, .1, .5));
        } else {
          // Cars only budge slightly and never tip over
          const nudge = clamp(clos * .04, .03, .16);
          st.vx += nx * nudge; st.vz += nz * nudge;
          this.A.sound.thud(.12);
        }
        st.wait = 0;
      }
    }
    // 3. Apply parked vehicle slide/tip decay and reset once far away
    for (const [id, st] of this.parked) {
      const v = vehs?.find(q => q.id === id);
      if (!v) { this.parked.delete(id); continue; }
      const moving = Math.abs(st.vx) > .01 || Math.abs(st.vz) > .01;
      if (moving) {
        const k = Math.exp(-5.5 * dt); st.vx *= k; st.vz *= k;
        v.x += st.vx * dt; v.z += st.vz * dt; W.resolve(v, v.spec?.r || .6);
        v.y = W.top(v.x, v.z); v.root.position.set(v.x, v.y, v.z); st.wait = 0;
      } else { st.vx = st.vz = 0; st.wait += dt; }
      if (v.lean && st.tip !== 0) {
        v.lean.rotation.z += (st.tip - v.lean.rotation.z) * (1 - Math.exp(-6 * dt));
      }
      if (!moving && (st.wait > 22 || D(v, me) > 38)) {
        v.x = st.ox; v.z = st.oz; v.a = st.oa; v.y = W.top(v.x, v.z);
        v.root.position.set(v.x, v.y, v.z); v.root.rotation.y = v.a;
        if (v.lean) v.lean.rotation.z = 0;
        this.parked.delete(id);
      }
    }
    // 4. Gently stagger nearby NPCs on foot when bumped while walking/running/riding fast
    if ((this.scanT -= dt) <= 0) {
      this.scanT = .12;
      if (spd > 2.2) this.hit(o, ovx, ovz, spd * .65);
    }
  }
}
