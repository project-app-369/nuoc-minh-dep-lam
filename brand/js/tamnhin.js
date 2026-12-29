// How far the city is drawn: a small circle on foot, a wider one on any vehicle, and wider still ahead of it the faster it goes. It opens in a few seconds and closes slowly.
const ON = { low: [1.2, 1.15, 50], mid: [1.35, 1.4, 95], high: [1.25, 1.25, 95] }, PHONE = [1.25, 1.2, 70]; // distance of the haze, of full detail, and how many metres ahead at most
export class Reach {
  constructor(coarse) { this.coarse = coarse; this.k = 0; this.x = this.z = 0; }
  tick(dt, G, level, q, o, scene) { // q: the settings of this device, o: the vehicle or the walker
    const v = G.ride, on = v && G.mode !== 'look' ? 1 : 0; this.k += Math.max(-dt / 9, Math.min(dt / 3.5, on - this.k)); const k = this.k * this.k * (3 - 2 * this.k), [far, near, most] = this.coarse && level !== 'low' ? PHONE : ON[level];
    const s = v ? Math.min(most, Math.max(0, v.v || 0) * 6) : 0; const e = 1 - Math.exp(-1.2 * dt); this.x += (s * Math.sin(o.a || 0) - this.x) * e; this.z += (s * Math.cos(o.a || 0) - this.z) * e;
    const V = G.view, m = G.scale || 1, f = Math.round(q.far * m * (1 + (far - 1) * k)), n = Math.round(q.near * m * (1 + (near - 1) * k)); if (V.far !== f) { V.far = f; scene.fog.density = 1.12 / f; G.world.sea.material.uniforms.d.value = scene.fog.density; } V.near = n; V.ax = o.x + this.x; V.az = o.z + this.z;
  }
}
