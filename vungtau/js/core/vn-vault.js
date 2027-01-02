// Shared low-fence / chest-high barrier vaulting system (leo qua hàng rào ngắn, thấp dưới ngực).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);

export class VaultSystem {
  constructor(A) {
    this.A = A;
    this.active = null;
    this.cooldown = 0;
  }

  get on() {
    return !!this.active;
  }

  get q() {
    return this.active ? clamp(this.active.t / this.active.dur) : 0;
  }

  // Find a chest-high or lower fence/railing directly ahead of the player
  find(maxH = 1.35) {
    const { G, me } = this.A;
    const W = G.world;
    if (!W?.lowBarrierAt || G.ride || G.room || G.fall || G.trip || G.sea?.on || this.active || this.cooldown > 0) return null;
    return W.lowBarrierAt(me, 0.72, maxH);
  }

  start(hit) {
    if (!hit || this.active) return false;
    const { G, me, sound, toast } = this.A;
    this.active = {
      sx: me.x,
      sz: me.z,
      sy: me.y,
      ex: hit.landX,
      ez: hit.landZ,
      ey: hit.landY,
      topY: hit.topY,
      a: Math.atan2(hit.landX - me.x, hit.landZ - me.z),
      t: 0,
      dur: 0.56,
    };
    me.v = 0;
    me.air = false;
    me.vy = 0;
    me.a = this.active.a;
    G.auto = false;
    this.A.stopGo?.();
    this.A.health?.()?.restore?.(-0.25);
    sound?.thud?.(0.18);
    if (!this._told) {
      this._told = true;
      toast?.('Đang leo qua hàng rào thấp');
    }
    return true;
  }

  offer() {
    const hit = this.find();
    if (!hit) return null;
    return { n: 'Leo qua hàng rào', go: () => this.start(hit), hit };
  }

  step(dt) {
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
    const v = this.active;
    if (!v) return false;
    const { me } = this.A;
    v.t += dt;
    const u = clamp(v.t / v.dur);
    const s = smooth(u);
    me.x = v.sx + (v.ex - v.sx) * s;
    me.z = v.sz + (v.ez - v.sz) * s;
    const baseLine = v.sy + (v.ey - v.sy) * s;
    const peak = Math.max(0.45, v.topY - Math.min(v.sy, v.ey) + 0.16);
    me.y = baseLine + Math.sin(u * Math.PI) * peak;
    me.a = v.a;
    me.v = 2.6;
    me.doll.root.position.set(me.x, me.y, me.z);
    me.doll.root.rotation.set(0, me.a, 0);
    if (u >= 1) {
      me.x = v.ex;
      me.z = v.ez;
      me.y = v.ey;
      me.v = 0;
      this.active = null;
      this.cooldown = 0.28;
    }
    return true;
  }
}
