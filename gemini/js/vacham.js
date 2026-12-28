// Two vehicles touch: gently, and both stop, say something and drive on; hard, and both motorbikes go down, their riders roll, get up, dust themselves off and ride away. Nobody is hurt; cars only stop.
import { TUMBLE_T } from './person.js';
import { sit } from './people.js';
export const HARD = 6; // m/s of closing speed that throws people off (about 22 km/h)
const pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), UP = TUMBLE_T + .1;
const SOFT = ['Ối, chạm nhẹ thôi, không sao!', 'Xin lỗi nha, mải ngó biển!', 'Trầy có xíu, về lau là hết!', 'Đi từ từ thôi bạn ơi!', 'Hú hồn, may mà thắng kịp!'], DOWN = ['Ui da, ê cái mông quá!', 'Té mà vẫn đẹp trai nha!', 'Không sao, tập thể dục chút!', 'Đất ở đây cứng ghê!', 'Dậy được, còn chạy tốt!'], CAR = ['Trời ơi, có sao không bạn?', 'Xe tui đứng im mà cũng dính!', 'Từ từ đứng dậy nha, tui chờ!'];
export class Bumps {
  constructor(A) { this.A = A; this.G = A.G; this.hot = 0; this.calm = 0; this.soft = this.hard = 0; }
  bare(v) { return v.kind === 'bike' && v.rider?.mesh && !v.picks && !v.hired; } // somebody who can be thrown off
  stop(v, t) { if (!v.bot) return; v.shock = Math.max(v.shock || 0, t); v.v *= .25; }
  meet(a, b, k) { // a may be the player's vehicle, b never is; k: how fast they closed in, m/s
    const G = this.G, P = a === G.ride, now = G.t; if ((b.bruise || 0) > now || !P && (a.bruise || 0) > now) return; const hard = k >= (P && G.auto ? 10 : HARD); if (!P) { if (hard ? now < this.hot : now < this.calm) return; if (hard) this.hot = now + 45; else this.calm = now + 9; } a.bruise = P ? a.bruise : now + 14; b.bruise = now + (hard ? 14 : 5);
    if (P && !G.fall) a.pause = hard ? 0 : 1.3; if (hard) { this.hard++; if (P) { this.mine = (this.mine || 0) + 1; if (a.kind === 'bike' && !a.hired && !G.fall) this.A.tumble(a, k); } G.xoday?.hit(b, Math.sin(a.a) * k, Math.cos(a.a) * k, Math.min(4, k * .45)); for (const v of [a, b]) { if (v === a && P) continue; if (this.bare(v)) this.fall(v, k); else { this.stop(v, 4.6); if (v.kind === 'bike' && !v.bot) v.fell = Math.random() < .5 ? 1 : -1; if (v.rider && Math.random() < .7 || v.kind === 'car' && v.bot) this.A.bubble(v, pick(CAR)); } } this.A.sound.thud(Math.min(1, k / 12)); }
    else { this.soft++; G.xoday?.hit(b, Math.sin(a.a) * k * .5, Math.cos(a.a) * k * .5, .9); this.stop(a, 1.5); this.stop(b, 2.4); if (b.bot) this.A.bubble(b, pick(SOFT)); this.A.sound.thud(.16); }
  }
  fall(v, k) {
    const s = Math.sin(v.a), c = Math.cos(v.a), u = Math.min(4, 1 + k * .28), A = []; for (const [r, d] of [[v.rider, 1], [v.rider2, -1]]) if (r?.mesh) { r.root.removeFromParent(); this.A.scene.add(r.root); r.root.traverse(o => { if (o.userData.tiny) o.visible = true; }); r.em = null; r.setMood('ngac'); const a = v.a + d * .5; r.root.rotation.set(0, a, 0); A.push({ r, d, x: v.x + c * d * .5, z: v.z - s * d * .5, a, vx: Math.sin(a) * u, vz: Math.cos(a) * u }); }
    v.down = { t: 0, d: Math.random() < .5 ? 1 : -1, A, say: rnd(1.6, 2.6) }; v.v = 0; v.shock = UP + 1.2; v.dodge = null; v.wait = 0; v.kx = v.kz = v.kr = 0;
  }
  mount(v) { const D = v.down; v.down = null; for (const q of D.A) { q.r.root.removeFromParent(); q.r.upright(q.d); sit(q.r, q.r === v.rider ? v.seat : v.seat2); v.lean.add(q.r.root); q.r.setMood('thuong'); } v.lean.rotation.z = 0; }
  tick(dt) {
    const G = this.G, L = G.crowd?.traffic; if (!L || G.room) return; const me = this.A.me;
    for (const v of L) { if (v.shock > 0) v.shock -= dt; const D = v.down; if (!D) continue; D.t += dt; v.wait = 0; v.jt = 0; const up = D.t > UP - .6; v.lean.rotation.z += ((up ? 0 : 1.3 * D.d) - v.lean.rotation.z) * (1 - Math.exp(-(up ? 5 : 7) * dt)); if (D.say && D.t > D.say) { D.say = 0; this.A.bubble(v, pick(DOWN)); for (const q of D.A) q.r.setMood('buon'); }
      for (const q of D.A) { const K = Math.exp((D.t < 1.3 ? -2.6 : -9) * dt); q.vx *= K; q.vz *= K; q.x += q.vx * dt; q.z += q.vz * dt; G.world.resolve(q, .3); if (up) { q.x += (v.x + Math.cos(v.a) * q.d * .55 - q.x) * dt * 3; q.z += (v.z - Math.sin(v.a) * q.d * .55 - q.z) * dt * 3; } q.r.root.visible = v.root.visible; q.r.root.position.set(q.x, G.world.top(q.x, q.z), q.z); q.r.update(dt, { mode: 'fall', q: Math.min(D.t, TUMBLE_T), side: q.d }); }
      if (D.t > UP) this.mount(v); }
    if (G.ride?.pause > 0) G.ride.pause -= dt; if ((this.tk = (this.tk || 0) - dt) > 0) return; this.tk = .1;
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.down || a.way > 0 || Math.abs(a.x - me.x) > 70 || Math.abs(a.z - me.z) > 70) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.down || b.way > 0 || Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6) continue; const as = Math.sin(a.a), ac = Math.cos(a.a), bs = Math.sin(b.a), bc = Math.cos(b.a); let m = 9, nx = 0, nz = 0; for (const f of a.spec.hit) for (const g of b.spec.hit) { const ex = a.x + as * f - b.x - bs * g, ez = a.z + ac * f - b.z - bc * g, d = Math.hypot(ex, ez); if (d < m) { m = d; nx = ex / (d || 1); nz = ez / (d || 1); } } if (m > (a.spec.r + b.spec.r) * .82) continue; if (m < .25) { const ex = a.x - b.x, ez = a.z - b.z, d = Math.hypot(ex, ez) || 1; nx = ex / d; nz = ez / d; }
      const k = -((as * a.v - bs * b.v) * nx + (ac * a.v - bc * b.v) * nz); if (k > 1) this.meet(a, b, k); } }
  }
}
