// Overtaking for the vehicle that steers itself: the player's own on autopilot, and every hired ride.
// It passes on the left only, signals first, needs a clear road, and goes back to the right afterwards.
// Double line (11 m and wider): stays on its own half. Single line: may use the other half when nothing comes.
import * as THREE from 'three';

const FASTER = 1.8, ROOM = 1.05, clamp = (x, a, b) => Math.max(a, Math.min(b, x)); // m/s slower than us before it is worth it; metres left between the two
const wide = v => v.kind === 'car' ? 1 : .42, long = v => v.kind === 'car' ? 2.4 : 1.1;
let lamp;
export class Pass {
  constructor(world) { this.world = world; this.off(); this.wait = 0; this.count = 0; }
  off() { this.jam = null; this.state = ''; this.t = 0; this.blink(null); }
  blink(v, side, t) { // an amber lamp on the side it is moving to
    lamp ??= new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff9a1f' })); if (!v) { lamp.removeFromParent(); return; }
    const o = v.root; if (lamp.parent !== o) o.add(lamp); lamp.position.set(side * (v.kind === 'car' ? .72 : .2), v.kind === 'car' ? .78 : .72, -long(v) * .82); lamp.visible = t * 2.8 % 1 < .55;
  }
  // R: the route, n: nearest road, base: usual lane, want: speed we would like, all: traffic. Gives the lane to hold and a speed limit
  step(dt, v, R, n, base, want, all) {
    this.wait -= dt; this.t += dt; const r = n?.r; if (!r) { this.off(); return { lane: base, max: 99 }; }
    const s0 = Math.sin(v.a), c0 = Math.cos(v.a), flip = Math.sin(n.a) * s0 + Math.cos(n.a) * c0 < 0 ? -1 : 1, ux = Math.sin(n.a) * flip, uz = Math.cos(n.a) * flip, half = r.w / 2, me = wide(v), at = o => [(o.x - v.x) * ux + (o.z - v.z) * uz, (o.x - n.x) * -uz + (o.z - n.z) * ux], here = at(v)[1];
    const N = []; for (const o of all) { if (o === v) continue; const [f, w] = at(o); if (f < -30 || f > 170 || Math.abs(w) > half + 1) continue; N.push({ o, f, w, v: (Math.sin(o.a || 0) * ux + Math.cos(o.a || 0) * uz) * (o.v || 0), b: wide(o), l: long(o) }); }
    const oneway = !!r.o, double = !oneway && r.w >= 11, least = oneway ? -half + me + .4 : double ? me + .3 : -half + me + .5;
    const turnIn = (R.turns.find(t => t.s > R.s - 2)?.s ?? R.len) - R.s, last = Math.min(turnIn, R.len - R.s);
    const lane = q => q.w - q.b - ROOM - me, slow = q => q.f > 0 && q.v < want - FASTER && q.v > -.5 && Math.abs(q.w - base) < q.b + me + .5;
    const need = q => (q.f + q.l + long(v) + 5) / Math.max(1.5, want - Math.max(0, q.v)); // seconds to be past it
    const clear = (q, to) => { const T = need(q), far = want * T; if (last < far + 14) return false;
      const over = !oneway && to - me < .1; for (const e of N) { if (e.o === q.o) continue; const near = Math.abs(e.w - to) < e.b + me + .5; if (e.v < -.5) { if (over && e.w - e.b < to + me + .9 && e.w < 1 && e.f > -3 && e.f < far - e.v * T + 12) return false; } else if (near && (e.f > -5 - Math.max(0, e.v - v.v) * 3 && e.f < q.f + q.l + 9)) return false; }
      if (over) for (let d = 0; d < far; d += 9) if (this.world().nearCross(v.x + ux * d, v.z + uz * d, half + 3)) return false; // never across the line at a junction
      return true; };
    if (this.jam) {
      const q = N.find(e => e.o === this.jam); if (!q || this.t > 16 || this.road !== r) { this.off(); this.wait = 1; return { lane: base, max: 99 }; }
      this.to = clamp(lane(q), least, base); const side = q.w - here - q.b - me;
      if (this.state === 'signal') { this.blink(v, 1, this.t); if (!clear(q, this.to)) { this.off(); this.wait = .8; return { lane: base, max: 99 }; } if (this.t > .7) { this.state = 'out'; this.t = 0; this.count++; } return { lane: base, max: 99 }; }
      if (this.state === 'out') { this.blink(v, 1, this.t); const come = !oneway && this.to - me < .1 && N.some(e => e.v < -.5 && e.w < 1 && e.f > 0 && e.f < (v.v - e.v) * 2.2 + 6); if (come && q.f > q.l + long(v)) { this.off(); this.wait = 3; return { lane: base, max: Math.max(0, q.v - 1) }; } // somebody appeared: fall back in behind
        if (q.f < -(q.l + long(v) + 2.5)) { if (N.some(e => e.o !== q.o && Math.abs(e.w - base) < e.b + me + .3 && e.f > -4 && e.f < 6 + v.v * .4 && e.v > -.5)) { const k = N.filter(e => slow(e) && e.f < 22).sort((a, b) => a.f - b.f)[0]; if (k && clear(k, clamp(lane(k), least, base))) { this.jam = k.o; this.t = 0; } if (oneway || double) return { lane: this.to, max: 99, jam: this.jam }; } this.state = 'in'; this.t = 0; }
        return { lane: this.to, max: side > .35 || q.f < q.l ? want + 1.2 : Math.max(q.v + 1.5, (q.f - q.l - long(v)) * .8), jam: side > .25 ? this.jam : null, go: 1 }; }
      this.blink(v, -1, this.t); if (this.t > 1.8) { this.off(); this.wait = .6; } return { lane: base, max: 99 };
    }
    if (this.wait > 0 || v.v < 1.5 && this.t < 2) return { lane: base, max: 99 }; const q = N.filter(e => slow(e) && e.f < 9 + v.v * 1.6).sort((a, b) => a.f - b.f)[0]; if (!q) return { lane: base, max: 99 }; const to = lane(q); if (to < least || !clear(q, Math.min(to, base))) { this.wait = .35; return { lane: base, max: 99 }; }
    this.jam = q.o; this.road = r; this.to = Math.min(to, base); this.state = 'signal'; this.t = 0; return { lane: base, max: 99 };
  }
}
