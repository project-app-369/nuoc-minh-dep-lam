// Friends: find people by name, become friends when both agree, see which friends are playing, go to them. Only friends ever learn where somebody is; nobody is ever shown an email. Rules: online/firebase/database.rules.json.
import { Out, esc, LINK } from './out.js';
import { icon } from './icons.js';
import * as Online from './online.js';
import { cleanName, cleanLook, cleanChat, base } from './net.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), MAX = 100;
export const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 18);
const CSS = `#banbe form{display:flex;gap:8px}#banbe input[type=search]{flex:1;min-width:0;min-height:48px;padding:0 14px;border-radius:12px;border:2px solid var(--ink);background:#fff;font:inherit;font-size:16px;-webkit-user-select:text;user-select:text}#banbe form button{min-height:48px;padding:0 18px;border-radius:12px;background:var(--ink);color:var(--cream);font-weight:700}#banbe .row{grid-template-columns:auto 1fr}#banbe .row .r{grid-column:1/-1}#banbe .row .r>button{background:#fff;min-height:44px;flex:1 1 110px}#banbe .on::before{content:"";display:inline-block;width:9px;height:9px;margin-right:6px;border-radius:50%;background:#2f9e62}#banbe label{display:flex;gap:10px;align-items:center;min-height:44px;font-size:15px}#banbe label input{width:22px;height:22px}#banbe h3{margin:6px 0 0;font-size:16px}`;

export class Friends extends Out {
  constructor(A) {
    super(A, 'banbe', 'Bạn online'); const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); this.F = new Map(); this.asks = new Map(); this.sent = new Set(); this.blocked = new Set(); this.found = null; this.q = ''; this.t = 0; this.offs = []; this.cards = new Map(); this.seen = new Set();
    this.box.addEventListener('submit', e => { e.preventDefault(); this.search(e.target.elements.q.value); }); this.box.addEventListener('change', e => { const k = e.target.dataset.set; if (k) { A.store.set(k, e.target.checked ? 0 : 1); this.card = ''; this.last = null; this.t = 0; this.tick(0); } });
    const u = new URL(location.href), who = u.searchParams.get('ban'); if (who && /^[\w-]{20,40}$/.test(who)) { this.guest = who; u.searchParams.delete('ban'); history.replaceState(null, '', u); } // came by a friend's link
    Online.hooks.add((T, on) => on ? this.enter(T) : this.leave());
  }
  get me() { return Online.who()?.id; }
  set(p, v) { const { F, R } = Online.fb(); return v === null ? F.remove(R(p)) : F.set(R(p), v); }
  // ---------- while connected ----------
  enter(T) {
    const { F, R } = Online.fb(), me = this.me; this.T = T; this.card = ''; this.last = null; F.onDisconnect(R('st/' + me)).remove(); this.t = 0; if (this.uid === me) return; this.leave(); this.T = T; this.uid = me; T.far = (i, m) => this.hear(i, m); const no = e => { console.warn('ban', e.message); this.broken = true; this.redraw(); };
    this.offs.push(F.onValue(R('friends/' + me), s => { this.broken = false; const L = Object.keys(s.val() || {}).slice(0, MAX); for (const [i, f] of this.F) if (!L.includes(i)) { f.off(); this.F.delete(i); } for (const i of L) if (!this.F.has(i)) this.watch(i); this.redraw(); }, no),
      F.onValue(R('req/' + me), async s => { const L = Object.keys(s.val() || {}).slice(0, 30); for (const i of this.asks.keys()) if (!L.includes(i)) this.asks.delete(i); for (const i of L) if (!this.asks.has(i)) { const c = await this.who(i); if (c) this.asks.set(i, c); } this.redraw(); }, no),
      F.onValue(R('block/' + me), s => { this.blocked = new Set(Object.keys(s.val() || {})); for (const i of this.blocked) this.A.G.net?.muted.add(i); this.redraw(); }, no));
  }
  watch(i) { const { F, R } = Online.fb(), f = { id: i, name: '…', look: null, st: null, off: () => { } }; this.F.set(i, f); this.sent.delete(i); this.who(i).then(c => { if (c) { Object.assign(f, c); this.redraw(); } }); f.off = F.onValue(R('st/' + i), s => { const was = f.st; f.st = s.val(); if (f.st && !was && this.warm) this.A.toast(`${f.name} vừa vào chơi`); this.redraw(); }, () => { }); }
  leave() { if (this.uid && this.T) this.set('st/' + this.uid, null).catch(() => { }); for (const f of this.offs) f(); for (const f of this.F.values()) f.off(); this.offs = []; this.F.clear(); this.asks.clear(); this.uid = null; this.T = null; this.warm = 0; }
  async who(i) { if (this.cards.has(i)) return this.cards.get(i); const { F, R } = Online.fb(); try { const c = this.clean(i, (await F.get(R('users/' + i))).val()); if (c) this.cards.set(i, c); return c; } catch { return null; } }
  clean(i, v) { if (!v) return null; let l = null; try { l = JSON.parse(v.l); } catch { } return { id: i, name: cleanName(v.n), look: { ...cleanLook(l), mat: 0 } }; }
  tick(dt) {
    if ((this.t -= dt) > 0) return; this.t = 2; const A = this.A, G = A.G, T = this.T; if (!T?.ready || !this.uid || this.broken) return; this.warm = (this.warm || 0) + 1; const quiet = A.store.get('banan', 0), n = T.me.n, l = T.me.l, hide = A.store.get('timan', 0), s = hide || n === 'Khách' ? '' : plain(n), card = [n, l, s].join('|');
    if (card !== this.card) { this.card = card; const { F } = Online.fb(); this.set('users/' + this.me, { n, l: l || '{}', ...(s ? { s } : {}), t: F.serverTimestamp() }).catch(() => { }); }
    const o = G.room || G.perch ? G.back || A.me : G.ride || A.me, L = this.last; if (quiet) { if (L !== 'an') { this.last = 'an'; this.set('st/' + this.me, null).catch(() => { }); } } else if (!L || L === 'an' || L.k !== T.channel || D(L, o) > 40) { const q = this.last = { k: T.channel, p: T.pid, x: Math.round(o.x), z: Math.round(o.z) }; this.set('st/' + this.me, q).catch(() => { this.last = null; }); }
    const c = A.life().card; if (G.mode !== 'play' || G.busy || !c.hidden) return; if (this.guest) { const i = this.guest; this.guest = null; if (i !== this.me && !this.F.has(i)) this.who(i).then(q => { if (q && c.hidden) A.life().ask('Lời mời kết bạn', `Bạn vào bằng link của ${q.name}. Kết bạn nhé?`, [['Kết bạn', () => this.add(i, q.name)], ['Thôi', null]]); }); return; }
    for (const [i, q] of this.asks) if (!this.seen.has(i)) { this.seen.add(i); A.sound.chime(); A.life().ask('Lời mời kết bạn', `${q.name} muốn kết bạn với bạn. Bạn bè thấy được bạn đang chơi ở đâu trong game.`, [['Đồng ý', () => this.accept(i)], ['Để sau', null]]); break; }
  }
  hear(i, m) { // word from a friend who is somewhere else in town
    const A = this.A, f = this.F.get(base(i)); if (!f || A.G.net?.muted.has(f.id)) return; const now = performance.now(); f.talk = (f.talk || []).filter(q => now - q < 10000); if (f.talk.length > 5) return; f.talk.push(now); if (m.t === 'say') { const s = cleanChat(m.s); if (s) { A.note(s, f.name, true); A.toast(`${f.name}: ${s}`); A.sound.blip(1400, 0, .06, 'triangle', .1); } } else if (m.t === 'moi') A.G.mode !== 'play' || !A.life().card.hidden ? A.toast(`${f.name} rủ bạn tới chơi. Mở Bạn online trong điện thoại`) : A.life().ask(f.name, `${f.name} rủ bạn tới chơi cùng`, [['Tới luôn', () => setTimeout(() => this.go(f.id))], ['Để sau', null]]);
  }
  // ---------- what one can do ----------
  async add(i, name) {
    if (this.asks.has(i)) return this.accept(i); if (this.F.has(i)) { this.A.toast(`Bạn và ${name} đã là bạn`); return; } if (this.F.size >= MAX) { this.A.toast(`Danh sách đã đủ ${MAX} bạn`); return; } if (!this.ok()) return; const { F } = Online.fb(); this.blocked.has(i) && await this.set(`block/${this.me}/${i}`, null).catch(() => { });
    try { await this.set(`req/${i}/${this.me}`, F.serverTimestamp()); this.sent.add(i); this.A.toast(`Đã gửi lời mời tới ${name}`); } catch { this.A.toast('Chưa gửi được lời mời này'); } this.redraw();
  }
  async many(o) { const { F, R } = Online.fb(); await F.update(R(), o); }
  async accept(i) { const q = this.asks.get(i), me = this.me; try { await this.many({ [`friends/${me}/${i}`]: true, [`friends/${i}/${me}`]: true, [`req/${me}/${i}`]: null }); this.A.sound.chime(); this.A.toast(`Bạn và ${q?.name || 'người này'} đã là bạn`); } catch { this.A.toast('Chưa kết bạn được, bạn thử lại nhé'); } }
  async drop(i, block) { const me = this.me; await this.many({ [`friends/${me}/${i}`]: null, [`friends/${i}/${me}`]: null, [`req/${me}/${i}`]: null, ...(block ? { [`block/${me}/${i}`]: true } : {}) }).catch(() => this.A.toast('Chưa làm được, bạn thử lại nhé')); if (block) for (const p of [...this.A.G.peers.values()]) if (p.uid === i) this.A.G.net?.mute(p); this.sel = null; this.redraw(); }
  async go(i) {
    const A = this.A, f = this.F.get(i), S = f?.st; if (!S) { A.toast(`${f?.name || 'Bạn này'} không còn online`); return; } if (S.k[0] !== this.T?.channel[0]) { A.toast(`${f.name} đang chơi ở bản khác của game`); return; } if (S.k !== this.T.channel) { try { await this.T.join(+S.k.slice(1)); A.toast(`Đã sang kênh ${S.k.slice(1)} với ${f.name}`); } catch { A.toast('Chưa sang được kênh của bạn ấy'); return; } }
    const p = { x: S.x, z: S.z, n: f.name }, o = A.G.ride || A.me; if (D(p, o) < 60) { A.toast(`${f.name} ở ngay gần bạn`); A.setRoute(p); return; } A.goi().to(p, () => A.goTo(f.name, p.x + 1.5, p.z + 1.5, 0));
  }
  ok() { if (this.T?.ready && this.uid && !this.broken) return true; this.A.toast('Chưa vào được mạng chơi chung'); return false; }
  async search(q) {
    this.q = q; const s = plain(q); if (s.length < 2) { this.A.toast('Gõ ít nhất 2 chữ cái nhé'); return; } if (!this.ok()) return; const { F, R } = Online.fb(); this.found = 'wait'; this.redraw();
    try { const L = []; (await F.get(F.query(R('users'), F.orderByChild('s'), F.startAt(s), F.endAt(s + '\uf8ff'), F.limitToFirst(20)))).forEach(v => { const c = this.clean(v.key, v.val()); if (c && c.id !== this.me) { this.cards.set(c.id, c); L.push(c); } }); this.found = L; } catch (e) { console.warn('ban', e.message); this.found = null; this.A.toast('Chưa tìm được, bạn thử lại nhé'); } this.redraw();
  }
  get link() { return `${LINK}?ban=${this.me}`; }
  async invite() { const text = `Vào "Nước mình đẹp lắm" dạo Vũng Tàu với ${this.A.mine.name || 'mình'} nhé!`; try { if (navigator.share) await navigator.share({ title: 'Nước mình đẹp lắm', text, url: this.link }); else { await navigator.clipboard.writeText(this.link); this.A.toast('Đã chép link kết bạn, bạn dán gửi cho bạn bè nhé'); } } catch (e) { if (e?.name !== 'AbortError') this.A.toast('Máy này chưa chia sẻ được link'); } }
  // ---------- the page ----------
  open() { this.sel = null; this.found = null; this.q = ''; this.show(); this.draw(); }
  redraw() { if (!this.box.hidden) { const i = this.box.querySelector('input[type=search]'), typing = i && document.activeElement === i; if (typing) this.q = i.value; this.draw(); if (typing) { const n = this.box.querySelector('input[type=search]'); n?.focus({ preventScroll: true }); n?.setSelectionRange(9e3, 9e3); } } }
  draw() {
    const A = this.A, y = this.box.querySelector('.list')?.scrollTop || 0, faces = [], B = (k, v, n) => `<button type="button" data-k="${k}" data-v="${v}">${n}</button>`, row = (c, small, bt) => { faces.push(c.look); return `<div class="row"><canvas width="96" height="96"></canvas><span>${esc(c.name)}<small>${small}</small></span>${bt ? `<div class="r">${bt}</div>` : ''}</div>`; }, L = [...this.F.values()].sort((a, b) => !!b.st - !!a.st || a.name.localeCompare(b.name, 'vi')), on = L.filter(f => f.st).length;
    if (!Online.enabled || !this.T?.ready || this.broken) { this.page('Bạn online', `<div class="list"><p>${!Online.enabled ? 'Bản này chưa có chơi online.' : 'Chưa vào được mạng chơi chung. Bạn thử lại sau ít phút nhé.'}</p></div>`, '<div class="r"><button type="button" class="go" data-k="x">Ra phố</button></div>', true); return; }
    const near = [...A.G.peers.values()].filter(p => !this.F.has(p.uid)), state = c => this.F.has(c.id) ? 'Đã là bạn' : this.sent.has(c.id) ? 'Đã gửi lời mời' : '';
    this.page('Bạn online', `<div class="list"><form><input type="search" name="q" maxlength="18" autocomplete="off" placeholder="Tìm theo tên trong game" aria-label="Tìm theo tên trong game" value="${esc(this.q)}"><button>Tìm</button></form>
${this.found === 'wait' ? '<p>Đang tìm…</p>' : this.found ? this.found.length ? this.found.map(c => row(c, state(c) || 'Người chơi', state(c) ? '' : B('add', c.id, 'Kết bạn'))).join('') : '<p>Không có ai tên như vậy. Bạn gửi link kết bạn cho người ấy nhé.</p>' : ''}
${this.asks.size ? `<h3>Lời mời kết bạn</h3>${[...this.asks.values()].map(c => row(c, 'Muốn kết bạn với bạn', B('yes', c.id, 'Đồng ý') + B('no', c.id, 'Từ chối') + B('block', c.id, 'Chặn'))).join('')}` : ''}
<h3>Bạn bè${L.length ? `, ${on} người đang chơi` : ''}</h3>${L.length ? L.map(f => row(f, f.st ? `<span class="on">Đang chơi, kênh ${esc(f.st.k.slice(1))}${f.st.k === this.T.channel ? ', cùng kênh' : ''}</span>` : 'Không online', this.sel === f.id ? B('sure', f.id, 'Hủy kết bạn') + B('block', f.id, 'Chặn') + B('keep', '', 'Thôi') : (f.st ? B('go', f.id, 'Tới chỗ bạn') + B('chat', f.id, 'Nhắn tin') + B('call', f.id, 'Rủ tới đây') : '') + B('more', f.id, 'Khác'))).join('') : '<p>Chưa có ai. Tìm theo tên, gặp trên phố rồi chọn Kết bạn, hoặc gửi link cho bạn bè.</p>'}
${near.length ? `<h3>Đang ở gần bạn</h3>${near.map(p => row({ name: p.name, look: p.look }, state({ id: p.uid }) || 'Người chơi', state({ id: p.uid }) ? '' : B('add', p.uid, 'Kết bạn'))).join('')}` : ''}
<h3>Riêng tư</h3><label><input type="checkbox" data-set="timan"${A.store.get('timan', 0) ? '' : ' checked'}>Cho người khác tìm thấy mình theo tên</label><label><input type="checkbox" data-set="banan"${A.store.get('banan', 0) ? '' : ' checked'}>Cho bạn bè thấy mình đang chơi và ở đâu</label>
${A.mine.name && A.mine.name !== 'Khách' ? '' : '<p>Bạn chưa đặt tên nên người khác chưa tìm thấy bạn được.</p>'}${Online.who()?.guest ? '<p>Bạn đang chơi với tư cách khách. Đăng nhập ở màn hình đầu để đổi máy vẫn còn danh sách bạn.</p>' : ''}${this.blocked.size ? `<div class="r">${B('free', '', `Bỏ chặn ${this.blocked.size} người`)}</div>` : ''}</div>`, '<div class="r"><button type="button" data-k="link">Gửi link kết bạn</button><button type="button" class="go" data-k="x">Ra phố</button></div>', true);
    this.box.querySelectorAll('.row canvas').forEach((c, i) => faces[i] && A.face(c, faces[i], 'vui')); this.box.querySelector('.list').scrollTop = y;
  }
  tap(k, v) {
    const A = this.A, f = this.F.get(v); if (k === 'x') this.shut(); else if (k === 'link') this.invite(); else if (k === 'add') this.add(v, this.cards.get(v)?.name || [...A.G.peers.values()].find(p => p.uid === v)?.name || 'bạn ấy'); else if (k === 'yes') this.accept(v); else if (k === 'no') this.drop(v); else if (k === 'block') this.drop(v, true); else if (k === 'more' || k === 'keep') { this.sel = v || null; this.draw(); } else if (k === 'sure') this.drop(v); else if (k === 'free') { for (const i of this.blocked) A.G.net?.muted.delete(i); this.set('block/' + this.me, null).catch(() => { }); } else if (k === 'go') { this.shut(); setTimeout(() => this.go(v)); }
    else if (k === 'chat' && f?.st) { this.shut(); A.openChat({ id: f.st.p, name: f.name }); } else if (k === 'call' && f?.st) { this.T.send({ t: 'moi', to: f.st.p }); A.toast(`Đã rủ ${f.name} tới chỗ bạn`); }
  }
}
