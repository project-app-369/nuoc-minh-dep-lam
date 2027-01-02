// A wallet on the pavement and somebody short of money: never the same sum, never the same answer. Some look away, some thank you and that is that,
// and a few remember. Those keep your number (store key 'nhoon'): they ring with news, and help when you meet again.
import { PLACES } from './landmarks.js';
import { ITEMS, vnd } from './bag.js';
import { gameTime, until, minutes, now } from './gio.js';
import { calendar } from './sukien.js';

const R = Math.random, pick = a => a[R() * a.length | 0], round = (n, k = 10000) => Math.max(k, Math.round(n / k) * k), VN = 7 * 3600e3;
export const KEEP = 8; // this many people are remembered at once
export const turn = (u = R()) => u < .27 ? 'lo' : u < .72 ? 'on' : 'nho'; // looks away, thanks and goes, remembers
export const inWallet = (u = R()) => round(40000 * Math.pow(60, u * u * .9 + u * .1)); // 40.000 to 2.400.000 đ, mostly small
const INSIDE = ['một tấm hình con mèo', 'ba cái hóa đơn cà phê', 'thẻ giữ xe của bãi biển', 'hình chụp cả nhà ở Bãi Sau', 'tờ vé số chưa dò', 'danh sách đi chợ có gạch chân chữ "ĐỪNG QUÊN HÀNH"', 'một lá thư tay gấp tư'];
// [what they say, sums, is it a loan, what they say when you cannot]
const NEED = [
  ['Bạn ơi, xe mình hết xăng mà ví để ở nhà. Cho mượn %s nha, mình trả!', [20000, 30000, 50000], 1, 'Hông sao, mình dắt bộ. Coi như tập thể dục.'],
  ['Bạn có %s không? Mình cá với nhỏ bạn là sẽ có người lạ cho mượn!', [10000, 20000, 50000], 1, 'Thua cược rồi. Thôi, bài học nhân sinh.'],
  ['Xe mình lủng bánh, tiệm vá đòi %s mà mình chỉ có thẻ. Giúp mình với!', [30000, 50000, 70000], 1, 'Ừ không sao, để mình hỏi chú vá xe cho thiếu.'],
  ['Mình lỡ chuyến xe về quê, còn thiếu %s tiền vé.', [60000, 90000, 120000, 150000], 0, 'Dạ không sao, mình đợi chuyến tối.'],
  ['Con mua thuốc cho ngoại mà thiếu %s. Cô chú giúp con được không?', [30000, 80000, 140000, 200000], 0, 'Dạ con cảm ơn, con chạy về nhà lấy thêm.'],
  ['Từ sáng giờ mình chưa ăn gì, bạn giúp mình %s mua ổ bánh mì nha.', [20000, 25000, 30000], 0, 'Ừ, không sao đâu. Chúc bạn một ngày vui.'],
];
const SAY = {
  lo: ['Ờ.', 'Rồi, cảm ơn.', 'Ừ. Mình đang vội.', '…'], loVi: ['Ví của tui. Để đếm lại coi… đủ. Ờ.', 'Đưa đây. Sao bạn biết của tui? Thôi, tui đi.', 'Ờ, của tui đó.'],
  on: ['Trời ơi cảm ơn, cảm ơn nhiều lắm nha! Cảm ơn bạn!', 'Cảm ơn bạn nha! Không có bạn chắc mình khóc ở đây luôn rồi!', 'Quý hóa quá, cảm ơn, cảm ơn nghen!'], onVi: ['Ví của tui! Còn nguyên luôn! Cảm ơn, cảm ơn bạn nhiều lắm!', 'May quá trời! Cảm ơn nha, cảm ơn nha!'],
  nho: ['Mình không quên đâu. Cho mình xin số, có gì hay mình báo liền!', 'Bạn tốt thiệt. Mình nhớ mặt bạn rồi, mai mốt cần gì cứ kêu mình!', 'Ơn này mình ghi lại rồi đó. Lưu số nhau nha!'],
};
const AGAIN = ['%n ơi! Nhớ mình không? Bữa đó may có bạn!', 'A, ân nhân đây rồi! Đứng lại mình gửi cái này!', 'Gặp lại rồi nè! Mình cứ mong gặp bạn hoài!'];

export class Grateful {
  constructor(A) { this.A = A; const L = A.store.get('nhoon', []); this.L = Array.isArray(L) ? L.filter(f => f && f.n && f.l).slice(-KEEP) : []; this.t = 200 + R() * 160; }
  save() { this.A.store.set('nhoon', this.L); }
  get known() { const F = this.A.kit().friends; return this.L.filter(f => F.some(q => q.n === f.n)); } // taken out of the phone book: no more calls
  remember(w, why) { const f = this.L.find(f => f.n === w.name); if (f) { f.k++; f.why = why; } else { this.L.push({ n: w.name, l: { ...w.look }, why, k: 1, at: now(), met: now() }); if (this.L.length > KEEP) this.L.shift(); this.A.kit().addFriend(w); } this.save(); }
  owner() { // whoever walks by may be the owner; with nobody about, one comes along
    const A = this.A, C = A.G.crowd, w = A.life().walker(); return w && C.list.includes(w) ? w : null;
  }
  react(w, k, vi, why) { // k: lo, on, nho
    const A = this.A, me = A.me; w.keep = 0; w.p.emote(k === 'lo' ? 'noi' : k === 'on' ? 'mung' : 'vo', k === 'lo' ? 'thuong' : 'vui'); A.bubble(w, pick(k === 'nho' ? SAY.nho : vi ? SAY[k + 'Vi'] : SAY[k])); const d = Math.atan2(me.x - w.x, me.z - w.z);
    if (k === 'lo') { w.a = d + Math.PI; w.shy = 9; w.state = 'walk'; w.t = 30; if (!w.path) { w.state = 'look'; w.t = 1.5; } return; }
    w.a = d; w.state = 'look'; w.t = k === 'on' ? 5 : 8; A.addLike(w, k === 'on' ? 3 : 7); if (k === 'nho') this.remember(w, why);
  }
  // ---------- the wallet ----------
  found(force) {
    const A = this.A, K = A.kit(), n = inWallet(), L = A.life(); L.ask('Nhặt được cái ví', `Trong ví có ${vnd(n)}, ${pick(INSIDE)} và tờ giấy "ai nhặt được xin trả lại".`, [
      ['Trả lại', () => { const w = this.owner(), k = force || turn(); A.civic?.()?.change(1, 'Trả lại của rơi'); if (!w) { A.toast('Bạn gửi ví ở quán gần đó, chủ ví sẽ quay lại lấy'); return; } this.react(w, k, 1, 'trả lại cái ví'); const gift = k === 'lo' ? 0 : k === 'on' ? (R() < .5 ? round(n * (.05 + R() * .1)) : 0) : round(n * (.1 + R() * .15)); if (gift) setTimeout(() => K.pay(gift, `${w.name} hậu tạ`), 1600); }],
      ['Giữ lại', () => { K.pay(n, 'Giữ ví'); setTimeout(() => { const b = round(n / 2); if (K.pay(-b)) A.toast(`Nghĩ tới người mất ví, bạn gửi lại một nửa: −${vnd(b)}`); }, 4000); }]]);
  }
  // ---------- somebody in need ----------
  need(w, force) {
    const A = this.A, K = A.kit(), [s, M, loan, no] = pick(NEED), n = pick(M); A.life().ask(w.name, s.replace('%s', vnd(n)), [
      [`${loan ? 'Cho mượn' : 'Giúp'} ${vnd(n)}`, () => { w.keep = 0; if (!K.pay(-n, loan ? 'Cho mượn' : 'Giúp người ta')) { A.bubble(w, 'Ủa bạn cũng hết tiền hả? Đồng cảnh ngộ!'); return; } const k = force || turn(); this.react(w, k, 0, loan ? 'cho mượn tiền' : 'giúp lúc ngặt'); if (loan && k !== 'lo') (this.due ||= []).push({ t: A.G.t + 60 + R() * 90, n: n + (k === 'nho' ? round(n * .3, 5000) : 0), who: w.name }); }],
      ['Để khi khác', () => { w.keep = 0; A.bubble(w, no); }]]);
  }
  // ---------- later: a call, or meeting again ----------
  news(f) {
    const A = this.A, h = gameTime().h, N = [], hi = pick(['Alo, mình nè!', 'Alo! Nhớ giọng mình không?', 'Rảnh không, mình báo cái này hay lắm.']); if (A.kit().money < 60000) { const n = 50000 + (R() * 4 | 0) * 10000; return [`${hi} Nghe nói bạn đang kẹt tiền, mình chuyển qua ${vnd(n)}, khỏi trả nha. Bữa ${f.why} mình còn nhớ.`, () => A.kit().pay(n, `${f.n} chuyển khoản`)]; }
    if (h > 8 && h < 17) N.push(`${hi} Còn ${minutes(until(17.5))} nữa là hoàng hôn, ra biển coi đi, trời đẹp lắm.`); if (h > 20 || h < 4.5) N.push(`${hi} Còn ${minutes(until(5.2))} nữa là bình minh. Mai dậy sớm ra Bãi Sau không?`);
    const e = calendar(now(), 2)[0]; if (e) { const d = new Date(e.at + VN); N.push(`${hi} ${e.n} ở Tháp Tam Thắng bắt đầu lúc ${d.getUTCHours()} giờ ngày ${d.getUTCDate()}/${d.getUTCMonth() + 1} đó, nhớ đi nha!`); }
    const o = A.G.ride || A.me, P = PLACES.filter(p => p.c !== 'an' && Math.hypot(p.x - o.x, p.z - o.z) > 200 && Math.hypot(p.x - o.x, p.z - o.z) < 2200); if (P.length) N.push(`${hi} Mình mới ghé ${pick(P).n}, gần chỗ bạn đó, rảnh thì tới chơi.`); return [pick(N), null];
  }
  ring() { const f = pick(this.known); if (!f) return false; const [s, pay] = this.news(f); this.A.kit().incoming([f.n, [s], pay]); return true; }
  get ready() { return this.known.some(f => now() - f.met > 300e3); }
  meet() { // one of them is standing a little way ahead
    const A = this.A, G = A.G, L = A.life(), f = pick(this.known.filter(f => now() - f.met > 300e3)), p = f && L.spotNear(10, 20); if (!p) return null; const w = G.crowd.put({ ...f.l }, f.n, p.x, p.z, { keep: 1, state: 'look', t: 60, like: 6 }); if (!G.crowd.join(w)) { w.dead = 1; return null; } w.state = 'look'; w.t = 60; w.a = Math.atan2(A.me.x - w.x, A.me.z - w.z); w.p.emote('vay', 'vui'); A.bubble(w, `${A.mine.name || 'Bạn'} ơi! Mình nè!`);
    return { t: 45, w, m: L.mark(w, 'Người quen'), f: (dt, E) => { E.m(w.x, w.y, w.z, w.p.h + .5); const o = G.ride || A.me; if (Math.hypot(o.x - w.x, o.z - w.z) > (G.ride ? 5 : 3.2) || Math.abs(o.v || 0) > 3) return; L.clear(); w.state = 'look'; w.t = 9; w.a = Math.atan2(o.x - w.x, o.z - w.z); f.met = now(); this.save(); w.p.emote('vo', 'vui'); A.bubble(w, pick(AGAIN).replace('%n', A.mine.name || 'Bạn')); setTimeout(() => this.help(w, f), 1500); } };
  }
  help(w, f) { const A = this.A, K = A.kit(), c = ['cafe', 'banhmi', 'nuocmia', 'banhkhot', 'nuoc'].filter(i => ITEMS[i]), i = pick(c); if (K.money > 60000 && R() < .6 && K.add(i)) { A.toast(`${w.name} dúi cho bạn ${ITEMS[i].n.toLowerCase()}`); A.sound.chime(); } else K.pay(round(30000 + R() * 70000), `${w.name} giúp lại bạn`); A.addLike(w, 1); }
  tick(dt) {
    const A = this.A, G = A.G, K = A.kit(); if (this.due?.length && G.t > this.due[0].t) { const d = this.due.shift(); K.pay(d.n, `${d.who} trả tiền`); }
    if ((this.t -= dt) > 0) return; this.t = 20; if (G.room || G.perch || G.busy || K.line || K.mode || A.life().busy || !K.ring.hidden) return; if (this.ring()) this.t = 330 + R() * 300;
  }
}
