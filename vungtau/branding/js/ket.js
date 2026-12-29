// Traffic that has not moved for half a minute: the drivers bicker for a moment, laugh it off and sort themselves out.
// When that does not work a traffic officer comes, waves everybody through one by one and leaves. Nobody is fined and the player is never touched.
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const ROWS = [ // told in turn by two sides
  ['Anh lùi xíu coi, tui đứng đây từ hồi đường còn chưa trải nhựa!', 'Lùi hả? Sau lưng tui là nguyên cái xóm nè!', 'Vậy ai lùi trước người đó dễ thương nha!', 'Ờ thì tui dễ thương, đi đi!'],
  ['Đi kiểu gì mà nằm ngang như con cua vậy anh ơi!', 'Vũng Tàu mà, không ngang như ghẹ thì ngang như gì!', 'Nói nghe cũng có lý ghê...', 'Thôi né qua bên này nè, ghẹ nhường cua!'],
  ['Bấm còi hoài chi, còi đâu có đẩy xe tui đi được!', 'Tại tui đói bụng, bụng tui nó bấm đó!', 'Trời, sao không nói sớm, đi trước đi rồi ăn!', 'Cảm ơn nha, có gì ghé ăn chung!'],
  ['Kẹt nãy giờ tui thuộc luôn biển số xe anh rồi nè!', 'Thuộc rồi thì mua vé số đi, trúng chia tui nửa!', 'Trúng rồi tui mua luôn cái ngã tư này!', 'Thôi giải tán lẹ để còn đi mua kìa!'],
  ['Chị ơi chị quẹo trái mà xi nhan phải là sao?', 'Tui xi nhan cho công bằng, bên nào cũng có phần!', 'Công bằng quá nên cả đường đứng im luôn!', 'Rồi rồi, chị đi thẳng, khỏi quẹo nữa!'],
  ['Xe đâu mà to như cái nhà vậy trời!', 'Nhà tui đó, ra đường đem theo cho đỡ nhớ!', 'Vậy cho tui xin đi ké qua phòng khách!', 'Mời, nhớ bỏ dép ngoài cửa!'],
], POLICE = ['Bình tĩnh, bình tĩnh, ai cũng về tới nhà hết!', 'Xe này đi trước, xe kia chờ xíu nha!', 'Rồi, mời bác tài, từ từ thôi ạ!', 'Cảm ơn bà con đã nhường nhau!'], THANKS = ['Cảm ơn anh nha!', 'Dạ, em đi liền!', 'Thông rồi, mừng ghê!'];
const WAIT = 30, TALK = 11, TRY = 14;
export class Jams {
  constructor(A) { this.A = A; this.now = null; this.tk = 0; this.rest = 0; this.done = 0; this.called = 0; }
  near(c, r) { return this.A.G.crowd.traffic.filter(v => D(v, c) < r && !(v.rider && !v.rider.mesh)); }
  tick(dt) {
    const G = this.A.G; if (!G.crowd || G.room) return; if (this.now) this.step(dt); this.rest -= dt; if ((this.tk -= dt) > 0) return; const e = .5 - this.tk; this.tk = .5; let worst = null;
    for (const v of G.crowd.traffic) { if (v.rider && !v.rider.mesh) continue; const still = Math.abs(v.v) < .45 && !v.red && !v.picks && !v.way; v.jt = still ? (v.jt || 0) + e : Math.max(0, (v.jt || 0) - e * 3); if (v.jt > WAIT && (!worst || v.jt > worst.jt)) worst = v; }
    if (!worst || this.now || this.rest > 0) return; const L = this.near(worst, 13).filter(v => v.jt > 6).slice(0, 9); this.now = { x: worst.x, z: worst.z, L, st: L.length > 1 ? 'cai' : 'tan', t: 0, i: 0, row: pick(ROWS.filter(r => r !== this.last)) }; this.last = this.now.row;
  }
  say(v, s, mood) { this.A.bubble(v, s); v.rider?.emote('doa', mood || 'gian'); if (Math.random() < .6) this.A.sound.horn(v.kind); }
  step(dt) {
    const J = this.now, G = this.A.G, C = G.crowd; J.t += dt; J.L = J.L.filter(v => C.traffic.includes(v)); for (const v of J.L) if (J.st !== 'xong' && !v.go) v.keep = 1;
    if (D(J, this.A.me) > 120 || !J.L.length) { this.end(); return; }
    if (J.st === 'cai') { const n = Math.floor(J.t / (TALK / 4)); if (n >= J.i && J.i < 4) { this.say(J.L[J.i % 2], J.row[J.i], J.i > 1 ? 'vui' : 'gian'); J.i++; } if (J.t > TALK) { J.st = 'tan'; J.t = 0; J.i = 0; } }
    else if (J.st === 'tan') { // one after another they find a gap
      this.release(J, 2.4); if (this.clear(J)) { this.end(); return; } if (J.t > TRY || J.hard) { J.st = 'goi'; J.t = 0; this.officer(J); } }
    else if (J.st === 'goi') { const w = J.w; if (!w) { J.st = 'dieu'; J.t = 0; return; } const d = Math.hypot(J.px - w.x, J.pz - w.z); if (d < .7 || J.t > 14) { J.st = 'dieu'; J.t = 0; J.i = 0; w.v = 0; w.want = 0; this.A.bubble(w, POLICE[0]); this.whistle(); } else this.stroll(w, J.px, J.pz, dt); }
    else if (J.st === 'dieu') { const w = J.w; this.release(J, 2.6, true); if (w) { w.state = 'stay'; w.t = 9; const v = J.L.find(v => v.go) || J.L[0]; if (v) w.a += wrap(Math.atan2(v.x - w.x, v.z - w.z) - w.a) * Math.min(1, dt * 5); if ((J.wave = (J.wave || 0) - dt) < 0) { J.wave = 2.6; w.p.emote(J.i++ % 2 ? 'vay' : 'anh', 'thuong'); if (J.i % 2) this.whistle(); if (J.i < 7 && J.i % 2 === 0) this.A.bubble(w, POLICE[Math.min(3, J.i / 2)]); } } if (this.clear(J) || J.t > 40) { for (const v of J.L) if (!v.go) this.free(v); this.end(); } }
  }
  whistle() { const s = this.A.sound; s.blip(2500, 0, .16, 'triangle', .05); s.blip(2650, .2, .3, 'triangle', .05); }
  free(v) { v.go = 1; v.way = 9; v.hold = v.hold0 = 0; v.dodge = null; v.wait = 0; v.jt = 0; v.keep = 0; }
  release(J, every, sure) { // whoever has the most room ahead goes first; once waved on, a vehicle no longer waits for the others of this jam
    for (const v of J.L) if (v.go && sure) v.way = Math.max(v.way, 1); if ((J.next = (J.next || 0) - dt0(this)) > 0 && J.L.some(v => v.go)) return; const L = J.L.filter(v => !v.go); if (!L.length) return; J.next = every; const room = v => { const s = Math.sin(v.a), c = Math.cos(v.a); let m = 20; for (const o of J.L) if (o !== v) { const f = (o.x - v.x) * s + (o.z - v.z) * c, w = Math.abs((o.x - v.x) * -c + (o.z - v.z) * s); if (f > 0 && w < 2.2) m = Math.min(m, f); } return m; }, v = L.sort((a, b) => room(b) - room(a))[0]; if (J.test && !sure) { J.hard = 1; return; } this.free(v); if (Math.random() < .5) this.A.bubble(v, pick(THANKS));
  }
  clear(J) { return J.L.every(v => v.go && (D(v, J) > 9 || Math.abs(v.v) > 1.5 && !(v.way > 7))); }
  officer(J) { // on foot from the pavement
    const G = this.A.G, W = G.world, n = W.nearestRoad(J.x, J.z), a = n.a, w = n.r.w / 2 + Math.max(.8, n.r.sw * .5); this.called++; let P = null; for (const f of [12, -12, 18, -18, 7, -7]) for (const s of [1, -1]) { const q = { x: n.x + Math.sin(a) * f - Math.cos(a) * w * s, z: n.z + Math.cos(a) * f + Math.sin(a) * w * s }; if (!P && !W.resolve({ ...q }, .4) && D(q, this.A.me) > 3) P = q; } if (!P) P = { x: n.x, z: n.z };
    let best = null, bd = -1; for (const f of [0, 2.5, -2.5, 4.5, -4.5]) for (const u of [0, 1.4, -1.4, 2.6, -2.6]) { const x = J.x + Math.sin(a) * f - Math.cos(a) * u, z = J.z + Math.cos(a) * f + Math.sin(a) * u, d = Math.min(3, ...J.L.map(v => D(v, { x, z })), D(this.A.me, { x, z })); if (d > bd + .1) { bd = d; best = [x, z]; } } [J.px, J.pz] = best;
    J.w = G.crowd.put({ m: 'nam3', age: 'lon', ao: 'somi', topC: '#e0d3ae', botC: '#cbbb8c', hat: 'luoitrai', hatC: '#cbbb8c' }, 'Anh cảnh sát giao thông', P.x, P.z, { local: 'csgt', state: 'stay', keep: 1, say: undefined });
  }
  stroll(w, x, z, dt) { const a = Math.atan2(x - w.x, z - w.z); w.state = 'stay'; w.t = 9; w.a += wrap(a - w.a) * Math.min(1, dt * 7); w.x += Math.sin(a) * 1.9 * dt; w.z += Math.cos(a) * 1.9 * dt; w.v = 1.9; w.y = this.A.G.world.top(w.x, w.z); }
  end() { const J = this.now; for (const v of this.A.G.crowd.traffic) v.keep = v.go = 0; for (const v of J.L) v.jt = 0; if (J.w) { const w = J.w; w.local = null; w.keep = 0; w.state = 'walk'; w.t = 20; this.A.bubble(w, POLICE[3]); if (!this.A.G.crowd.join(w)) w.dead = 1; } this.now = null; this.rest = 6; this.done++; }
}
let last = 0; const dt0 = o => { const t = o.A.G.t, d = Math.min(.2, Math.max(0, t - last)); last = t; return d; };
