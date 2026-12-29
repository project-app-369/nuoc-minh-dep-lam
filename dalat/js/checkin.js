// Real visits: stand at the real place, press once, and the game gives something no money can buy.
// The position is asked for only when the button is pressed, compared here on the device, and forgotten. It is never stored or sent.
import { Out, esc } from './out.js';
import { PLACES } from './landmarks.js';
import { item, putOn } from './gear.js';

const LON = 107.0748, LAT = 10.3445, M = [109500, 110600], COAST = /^(cong-vien|bai-|vong-nguyet|o-quan|hon-ba|thuy-tien|long-cung|ru-ri|nghinh-phong|chi-linh|beach-stop)/;
export const toGame = (lat, lon) => [(lon - LON) * M[0], (LAT - lat) * M[1]];
const GIFTS = [
  { id: 'moc-den', t: 'Hải đăng Vũng Tàu', on: p => p.id === 'hai-dang' }, { id: 'moc-phao', t: 'Một bãi biển bất kỳ', on: p => COAST.test(p.id) }, { id: 'moc-khot', t: 'Một quán ăn hoặc cà phê có trên bản đồ', on: p => p.c === 'an' },
  { id: 'moc-may', t: 'Hồ Mây hoặc tượng Chúa Kitô Vua', on: p => ['ho-may', 'cap-treo', 'di-lac', 'chua-kito'].includes(p.id) }, { id: 'moc-oc', t: '3 nơi khác nhau', n: 3 }, { id: 'moc-vuong', t: '7 nơi khác nhau', n: 7 }
];
const OPEN = PLACES.filter(p => !p.school); // schools are left out: nobody should be sent to stand at a school gate
export class Checkin extends Out {
  constructor(A) { super(A, 'checkin', 'Check-in ngoài đời'); this.done = A.store.get('ghe', {}) || {}; this.msg = ''; this.wait = false; }
  can() { try { return isSecureContext && 'geolocation' in navigator && (document.featurePolicy?.allowsFeature?.('geolocation') ?? (window.top === window || !/claude/.test(location.hostname + document.referrer))); } catch { return false; } }
  open() { this.msg = ''; this.fresh = null; this.show(); this.draw(); }
  has(id) { return this.A.shop().own.has(id); }
  count() { return Object.keys(this.done).length; }
  draw() {
    const n = this.count(), ok = this.can(), look = this.A.mine.look; this.page('Check-in ngoài đời', `<div class="list">${GIFTS.map(q => { const h = this.has(q.id), on = (look.gear || []).includes(q.id); return `<button type="button" class="row${h ? ' done' : ''}" data-k="${h ? 'wear' : 'why'}" data-v="${q.id}"><canvas width="108" height="108"></canvas><span>${esc(item(q.id).n)}<small>${esc(q.t)}</small></span><span class="n">${h ? (on ? 'Đang mặc' : 'Mặc vào') : q.n ? `${Math.min(n, q.n)}/${q.n}` : 'Chưa có'}</span></button>`; }).join('')}</div>`,
      `<p role="status">${this.msg || (ok ? `Đến đúng nơi ngoài đời rồi bấm nút. Đã check-in ${n} nơi. Vị trí chỉ được so trên máy bạn rồi bỏ, game chỉ nhớ tên nơi đã đến.` : 'Mở game từ link này thì máy không cho đọc vị trí. Check-in chạy trong bản app web của game.')}</p><div class="r"><button type="button" class="go" data-k="here" ${ok && !this.wait ? '' : 'disabled'}>${this.wait ? 'Đang tìm vị trí' : 'Tôi đang ở đây'}</button>${this.fresh ? '<button type="button" data-k="duo">Ghép ảnh thật ở đây</button>' : ''}</div>`, true);
    this.box.querySelectorAll('.row canvas').forEach((c, i) => { const q = item(GIFTS[i].id); this.A.still(c, putOn({ ...look, gear: [], hat: '', glasses: 0, bag: '' }, q), q.slot === 'dau' ? 'mu' : q.slot === 'lung' ? 'back' : 'body'); });
  }
  tap(k, v) {
    const A = this.A; if (k === 'x') this.shut(); if (k === 'duo') { this.shut(); A.duo().open(); } if (k === 'why') { this.msg = `Món này không bán. Muốn có: ${GIFTS.find(q => q.id === v).t.toLowerCase().replace('hải đăng vũng tàu', 'đến Hải đăng Vũng Tàu').replace('hồ mây hoặc tượng chúa kitô vua', 'đến Hồ Mây hoặc tượng Chúa Kitô Vua').replace(/^một/, 'đến một').replace(/^(\d)/, 'check-in đủ $1')}.`; this.draw(); }
    if (k === 'wear') { A.wear(putOn(A.mine.look, item(v))); this.msg = ''; this.draw(); } if (k === 'here') this.here();
  }
  here() {
    if (this.wait) return; this.wait = true; this.msg = 'Đang tìm vị trí của bạn...'; this.draw(); const end = m => { this.wait = false; this.msg = m; if (!this.box.hidden) this.draw(); };
    navigator.geolocation.getCurrentPosition(p => { const { latitude: a, longitude: o, accuracy: e } = p.coords; end(this.judge(a, o, e)); }, e => end(e.code === 1 ? 'Bạn chưa cho phép đọc vị trí. Bật quyền vị trí cho trang này trong cài đặt của trình duyệt rồi thử lại.' : 'Chưa bắt được vị trí. Ra chỗ thoáng rồi thử lại nhé.'), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }
  judge(lat, lon, acc) {
    if (acc > 200) return `Vị trí còn lệch khoảng ${Math.round(acc)} m, chưa đủ chính xác. Ra chỗ thoáng rồi thử lại nhé.`; const [x, z] = toGame(lat, lon), far = p => Math.min(Math.hypot(p.x - x, p.z - z), p.at ? Math.hypot(p.at[0] - x, p.at[1] - z) : 1e9), L = OPEN.map(p => [far(p), p]).sort((a, b) => a[0] - b[0]), at = L.filter(([d, p]) => d < Math.max(70, Math.min(200, p.r || 70)) + Math.min(60, acc)), [d0, p0] = L[0];
    if (!at.length) return d0 > 30000 ? 'Bạn đang ở xa Vũng Tàu quá. Hẹn gặp ở biển nhé!' : `Chưa tới nơi. Gần bạn nhất là ${esc(p0.n)}, còn khoảng ${d0 < 950 ? Math.round(d0 / 10) * 10 + ' m' : (d0 / 1000).toFixed(1).replace('.', ',') + ' km'}.`;
    const news = at.filter(([, p]) => !this.done[p.id])[0], p = (news || at[0])[1]; if (!news) return `Bạn đã check-in ${esc(p.n)} rồi. Đi thêm nơi khác để mở món mới nhé.`;
    const A = this.A, S = A.shop(); this.done[p.id] = Date.now(); A.store.set('ghe', this.done); this.fresh = p; const n = this.count(), won = GIFTS.filter(q => !S.own.has(q.id) && (q.n ? n >= q.n : q.on(p))); for (const q of won) S.own.add(q.id); if (won.length) A.store.set('tudo', [...S.own]); A.kit().pay(50000); A.sound.chime();
    return `Đã check-in ${esc(p.n)}, thưởng 50.000 đ trong game. ${won.length ? `Mở khóa: ${won.map(q => esc(item(q.id).n)).join(', ')}!` : 'Đi thêm nơi khác để mở món mới nhé.'}`;
  }
}
