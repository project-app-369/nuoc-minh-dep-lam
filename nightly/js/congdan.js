// Citizen points: the player starts with 100, loses some for reckless riding and earns them back by riding properly.
// Nobody chases or fines anyone: the game only says what was wrong and gives a piece of advice.

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), pick = a => a[Math.random() * a.length | 0];
// key: [points lost, what happened, advice, seconds before the same thing counts again]
export const RULES = {
  sat: [2, 'Lách sát xe khác', 'Chừa khoảng cách ra, người ta giật mình là té cả hai', 9],
  vong: [5, 'Lạng lách, đánh võng', 'Chạy thẳng cho đẹp, đường này không có ban giám khảo đâu', 14],
  nguoc: [5, 'Đi ngược chiều đường một chiều', 'Quay đầu ở chỗ rộng nha, đừng đấu mắt với cả con đường', 12],
  vach: [5, 'Lấn qua vạch liền đôi', 'Hai vạch liền là không được đè, không được qua', 12],
  lan: [3, 'Chạy mãi bên làn ngược chiều', 'Vạch liền đơn thì được qua để vượt, vượt xong về lại bên phải liền nha', 12],
  den: [5, 'Vượt đèn đỏ', 'Đèn đỏ thì dừng trước vạch, chờ vài giây mà về nhà nguyên vẹn', 10],
  he: [3, 'Leo vỉa hè', 'Vỉa hè để người ta đi bộ và bán bánh khọt', 10],
};
const TIPS = ['Đoạn này có camera phạt nguội, nhớ chạy đúng tốc độ nha', 'Phía trước có cảnh sát giao thông, đội mũ bảo hiểm và giữ đúng làn nha', 'Hãy chấp hành an toàn giao thông, má đang đợi cơm ở nhà', 'Sắp tới ngã tư, giảm ga nhìn hai bên trước đã', 'Đường gần biển hay có cát, ôm cua từ từ thôi', 'Đã uống rượu bia thì gọi xe, đừng lái', 'Muốn rẽ thì xi nhan trước, đừng để người sau phải đoán'];
const WET = 'Đường ướt dễ trượt, giữ khoảng cách và phanh sớm hơn nha';
const QUIZ = [
  ['Trong game này, vạch vàng nào được qua để vượt xe chậm?', ['Vạch đơn, khi phía trước trống', 'Vạch đôi, nếu bấm còi', 'Vạch nào cũng được'], 0],
  ['Hai vạch vàng liền ở giữa đường nghĩa là gì?', ['Không được đè vạch, không được qua', 'Được qua nếu chạy nhanh', 'Chỗ để dựng xe'], 0],
  ['Muốn vượt xe phía trước thì làm sao?', ['Bấm còi rồi lách sát', 'Xi nhan, nhìn trước nhìn sau, vượt khi đủ rộng', 'Leo vỉa hè cho lẹ'], 1],
  ['Đường một chiều, lỡ chạy quá nhà bạn mình thì sao?', ['Quay đầu chạy ngược lại', 'Dắt bộ trên vỉa hè hoặc chạy vòng lại', 'Đi lùi là hợp lệ'], 1],
  ['Kẹt xe, vỉa hè đang trống, bạn làm gì?', ['Chạy lên vỉa hè', 'Chờ tới lượt mình', 'Bấm còi liên tục'], 1],
  ['Đèn vừa chuyển sang vàng mà xe còn xa vạch dừng, bạn làm gì?', ['Giảm ga, dừng trước vạch', 'Tăng ga cho kịp', 'Bấm còi rồi chạy luôn'], 0],
  ['Trời mưa, đường trơn thì nên làm gì?', ['Chạy nhanh cho đỡ ướt', 'Phanh gấp cho chắc', 'Chạy chậm lại, giữ khoảng cách xa hơn'], 2],
];
const CSS = `#toast b.down,#toast b.up{display:block;width:max-content;margin:0 auto 5px;padding:2px 12px;border-radius:9px;background:#c8291f;color:#fff}#toast b.up{background:#2f7d4d}
#drawer .t{flex-wrap:wrap}#civic{box-sizing:border-box;flex:1 1 100%;margin:0;padding:8px 12px;border-radius:11px;background:#f6e2b9;color:var(--ink);font-weight:700;font-size:13.5px;text-align:left}#civic i{display:block;height:6px;margin-top:5px;border-radius:3px;background:rgba(16,58,74,.18);overflow:hidden}#civic i::after{content:"";display:block;height:100%;width:var(--p);background:var(--c)}@media(max-height:460px){#drawer .g{gap:6px}#drawer .g button{min-height:50px;padding:5px 2px}#drawer .t{margin-bottom:6px}#civic{order:-1;flex:1 1 170px;padding:4px 10px;font-size:12.5px}#civic i{height:4px;margin-top:2px}}`;

export class Civic {
  constructor(A) {
    this.A = A; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const v = A.store.get('congdan', 100); this.points = Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 100;
    const b = this.row = document.createElement('div'); b.id = 'civic'; document.querySelector('#drawer .t').append(b); this.last = {}; this.good = 0; this.tip = 70; this.turns = []; this.t = { nguoc: 0, vach: 0, lan: 0, he: 0 }; this.draw();
  }
  get low() { return this.points < 50; }
  get word() { const p = this.points; return p >= 90 ? 'gương mẫu' : p >= 70 ? 'tốt' : p >= 50 ? 'tạm được' : p > 0 ? 'cần sửa' : 'phải ôn luật'; }
  draw() { const p = this.points; this.row.innerHTML = `Điểm công dân ${p}/100, ${this.word}<i style="--p:${p}%;--c:${p >= 70 ? '#2f7d4d' : p >= 50 ? '#d98a1f' : '#c8291f'}"></i>`; }
  change(n, why) { const was = this.points; this.points = Math.max(0, Math.min(100, was + n)); if (this.points === was && n > 0) return; this.A.store.set('congdan', this.points); this.draw(); this.A.toast(''); const t = document.querySelector('#toast'); t.innerHTML = `<b class="${n < 0 ? 'down' : 'up'}">${n < 0 ? '−' : '+'}${Math.abs(n)} điểm công dân, còn ${this.points}</b>`; if (why) t.append(why); }
  fault(k) {
    const [n, what, tip, wait] = RULES[k], t = this.A.G.t; if (t < (this.last[k] ?? -99) + wait || t < (this.any ?? -99) + 2.5) return false; this.last[k] = this.any = t; this.good = 0; this.tip = Math.max(this.tip, 25); this.A.sound.blip(330, 0, .14, 'triangle', .08); this.A.sound.blip(247, .13, .2, 'triangle', .08); this.change(-n, `${what}. ${tip}`); if (this.points <= 0) this.exam = 1; return true;
  }
  warn(s) { const t = this.A.G.t; if (t < (this.said ?? -99) + 12) return; this.said = t; this.A.toast(s); }
  school() { // at zero points: one question about the rules gives twenty back
    const life = this.A.life(), q = this.q = pick(QUIZ.filter(q => q !== this.q)); life.ask('Hết điểm công dân, ôn luật một câu', q[0], q[1].map((a, i) => [a, () => { if (i === q[2]) { this.exam = 0; this.A.sound.chime(); this.change(20, 'Đúng rồi! Nhớ chạy đàng hoàng nha'); } else { this.wait = 1.2; this.A.toast(`Chưa đúng. Đáp án là: ${q[1][q[2]]}`); } }]));
  }
  passing(v) { // beside or just behind something slower going the same way: a proper overtake, whatever time it takes
    const s = Math.sin(v.a), c = Math.cos(v.a); return this.A.G.crowd.traffic.some(o => { const x = o.x - v.x, z = o.z - v.z, f = x * s + z * c, w = x * -c + z * s; return f > -8 && f < 16 && w > .4 && w < 6 && Math.cos(o.a - v.a) > .7 && (o.v || 0) < v.v; });
  }
  near() { return this.fault('sat'); }
  tick(dt) {
    const A = this.A, G = A.G, v = G.ride;
    if (this.exam && !G.busy && A.life().card.hidden && (this.wait = (this.wait || 0) - dt) < 0 && (!v || Math.abs(v.v) < 12)) { this.school(); return; }
    if (!v || v.hired || G.fall || G.room) { this.turns.length = 0; for (const k in this.t) this.t[k] = 0; return; } const s = Math.abs(v.v);
    if (s > 3) { this.good += dt; if (this.good > 45) { this.good = 0; if (this.points < 100) this.change(1, 'Chạy xe đàng hoàng'); } if ((this.tip -= dt) < 0) { this.tip = 150 + Math.random() * 110; this.warn(G.world.wet > .4 ? WET : pick(TIPS)); } } if (G.auto) return;
    const W = G.world, hold = (k, on, need) => { this.t[k] = on ? this.t[k] + dt : Math.max(0, this.t[k] - dt * 2); if (this.t[k] > need && this.fault(k)) this.t[k] = 0; }, n = W.nearestRoad(v.x, v.z), code = W.code(v.x, v.z), fine = v.air || v.v < 3;
    if (n?.r !== this.road) { this.road = n?.r; this.t.nguoc = this.t.vach = this.t.lan = 0; } // start counting afresh on every street, so a junction is never held against anyone
    { // which side of which street
      const r = n?.r, ux = n ? Math.sin(n.a) : 0, uz = n ? Math.cos(n.a) : 0, off = n ? (v.x - n.x) * -uz + (v.z - n.z) * ux : 0, dir = n ? Math.sin(v.a) * ux + Math.cos(v.a) * uz : 0, on = r && !fine && code === 1 && Math.abs(off) < r.w / 2 + .4 && Math.abs(dir) > .8, wrong = on && !r.o && off * Math.sign(dir) < -(r.w >= 11 ? .75 : 1.1);
      hold('nguoc', on && r.o && dir < 0, 1.6); hold('vach', wrong && r.w >= 11, 1.1); hold('lan', wrong && r.w < 11 && r.w >= 6.4 && !this.passing(v), 4.5); hold('he', !fine && code === 2 && r?.sw > .8 && Math.abs(off) > r.w / 2 + .5, 1);
    }
    { // over the stop line on red
      const D = G.den, q = v.v > 1.2 ? D?.ahead(v, 25) : null, p = this.line; this.line = q && { a: q.a, d: q.d }; if (q && p?.a === q.a && p.d > 0 && q.d <= 0) { const [c, left] = D.show(q.a.J, q.a.ph); if (c === 'r' && left < D.held(q.a.ph) - .8) this.fault('den'); }
    }
    { // swinging left and right again and again at speed
      const w = v.r || 0, T = this.turns, side = Math.abs(w) > .42 && s > 7.5 ? Math.sign(w) : 0; if (side && side !== T.at(-1)?.[0]) T.push([side, G.t]); while (T.length && G.t - T[0][1] > 5.5) T.shift(); if (T.length >= 5 && this.fault('vong')) T.length = 0;
    }
  }
}
