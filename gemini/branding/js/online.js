// Accounts, saved progress and the live connection, all through Firebase (rules: online/firebase/database.rules.json).
import { ONLINE } from './config.js';
import { tell } from './gio.js';
export const enabled = !!(ONLINE.url && ONLINE.key && ONLINE.hosts.test(location.hostname)); // pages on claude.ai cannot reach other hosts
export const LANE = /\/nightly\//.test(location.pathname) ? 'n' : 'k', FULL = 24; // nightly and stable players never meet; a channel takes about this many players
let F = null, auth = null, db = null, user = null;
const SAY = { 'invalid-credential': 'Email hoặc mật khẩu chưa đúng.', 'wrong-password': 'Email hoặc mật khẩu chưa đúng.', 'user-not-found': 'Email hoặc mật khẩu chưa đúng.', 'email-already-in-use': 'Email này đã có tài khoản. Bạn chọn Đăng nhập nhé.', 'credential-already-in-use': 'Email này đã có tài khoản. Bạn chọn Đăng nhập nhé.', 'weak-password': 'Mật khẩu cần ít nhất 8 ký tự.', 'password-does-not-meet-requirements': 'Mật khẩu này chưa đủ mạnh.', 'too-many-requests': 'Bạn thử lại sau ít phút nhé.', 'invalid-email': 'Email này chưa đúng.', 'missing-email': 'Bạn điền email trước nhé.', 'operation-not-allowed': 'Đăng nhập bằng email chưa bật. Bạn cứ vào chơi với tư cách khách nhé.', 'popup-closed-by-user': 'Bạn chưa chọn tài khoản Google.', 'cancelled-popup-request': 'Bạn chưa chọn tài khoản Google.', 'popup-blocked': 'Trình duyệt đang chặn cửa sổ đăng nhập. Bạn cho phép rồi thử lại, hoặc dùng email.', 'operation-not-supported-in-this-environment': 'Máy này không mở được cửa sổ Google. Bạn dùng email nhé.', 'user-disabled': 'Tài khoản này đang bị khóa.' };
const why = e => SAY[String(e?.code || '').replace('auth/', '')] || 'Chưa kết nối được máy chủ. Bạn thử lại nhé.', take = u => user = u ? { id: u.uid, email: u.email || '', guest: u.isAnonymous } : null;

let opening = null;
export function open() { // returns the player signed in on this device, if any
  if (!enabled) return Promise.resolve(null);
  return opening ||= (async () => {
    F = await import('../../vendor/firebase.js'); const app = F.initializeApp({ apiKey: ONLINE.key, appId: ONLINE.app, projectId: ONLINE.project, authDomain: ONLINE.project + '.firebaseapp.com', databaseURL: ONLINE.url }, LANE === 'n' ? 'nightly' : 'game'); auth = F.initializeAuth(app, { persistence: F.KEEP }); db = F.getDatabase(app);
    if (ONLINE.emu) { F.connectAuthEmulator(auth, ONLINE.emu.auth, { disableWarnings: true }); F.connectDatabaseEmulator(db, ONLINE.emu.host, ONLINE.emu.port); }
    F.goOffline(db); /* no connection is used up before someone plays */ await auth.authStateReady(); return take(auth.currentUser);
  })().catch(e => { opening = null; throw e; });
}
export async function guest() { await open(); if (!auth.currentUser) await F.signInAnonymously(auth); return take(auth.currentUser); } // plays online at once, without an account
export async function sign(make, email, password) {
  try {
    await open(); if (make && password.length < 8) return { error: SAY['weak-password'] }; const u = auth.currentUser;
    if (!make) await F.signInWithEmailAndPassword(auth, email, password); else if (u?.isAnonymous) await F.linkWithCredential(u, F.EmailAuthProvider.credential(email, password)); else await F.createUserWithEmailAndPassword(auth, email, password); return { user: take(auth.currentUser) };
  } catch (e) { return { error: why(e) }; }
}
export async function google() { // a guest keeps the same player; an account that exists already is opened instead
  try {
    await open(); const G = new F.GoogleAuthProvider(), u = auth.currentUser, P = F.browserPopupRedirectResolver; G.setCustomParameters({ prompt: 'select_account' });
    if (u?.isAnonymous) try { await F.linkWithPopup(u, G, P); } catch (e) { const c = e.code === 'auth/credential-already-in-use' && F.GoogleAuthProvider.credentialFromError(e); if (!c) throw e; await F.signInWithCredential(auth, c); } else await F.signInWithPopup(auth, G, P);
    return { user: take(auth.currentUser) };
  } catch (e) { return { error: why(e) }; }
}
export async function forgot(email) { try { await open(); await F.sendPasswordResetEmail(auth, email); return { ok: true }; } catch (e) { return { error: why(e) }; } }
export async function signOut() { if (auth) await F.signOut(auth); user = null; }
export const who = () => user;

const R = p => F.ref(db, p); let uses = 0; export const fb = () => ({ F, R, live }), hooks = new Set(); // hooks: called with (connection, true) after every connection and with (connection, false) when it closes; used by ban.js and dip.js
async function awake(f) { uses++; F.goOnline(db); try { let t; return await Promise.race([f(), new Promise((_, no) => { t = setTimeout(() => no(new Error('timeout')), 12000); })]).finally(() => clearTimeout(t)); } finally { if (!--uses && !live) F.goOffline(db); } } // a short visit to the database while not playing
export async function load() { if (!user || user.guest) return null; const s = (await awake(() => F.get(R(`profiles/${user.id}/${LANE}`)))).val(); return s && { name: s.name, save: JSON.parse(s.save) }; }
let timer = 0, waiting = null;
export function save(name, data) { if (!user || user.guest) return; waiting = { name, data }; if (!timer) timer = setTimeout(flush, 4000); }
export async function flush() { clearTimeout(timer); timer = 0; if (!waiting || !user) return; const w = waiting; waiting = null; try { await awake(() => F.set(R(`profiles/${user.id}/${LANE}`), { name: w.name, save: JSON.stringify(w.data), t: F.serverTimestamp() })); } catch (e) { console.warn('save', e.message); } }
export async function report(targetUid, name, reason, note = '') {
  if (!user || !targetUid) return false;
  const rid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await awake(() => F.set(R(`report/${user.id}/${rid}`), { to: String(targetUid).slice(0, 40), n: String(name || '').slice(0, 18), why: String(reason || '').slice(0, 40), msg: String(note || '').slice(0, 140), lane: LANE, t: F.serverTimestamp() }));
    return true;
  } catch (e) { console.warn('report', e.message); return false; }
}

// The egg hunt's shared table. Nightly has the same eggs and the same table as stable.
export async function huntMine(round) { const s = (await awake(() => F.get(R(`hunt/r${round}/${user.id}`)))).val(); return s && { got: [...s.got].flatMap((c, i) => c === '1' ? [i] : []), ms: s.ms }; }
export async function huntSave(r, name) { const n = r.got.length; await awake(() => F.set(R(`hunt/r${r.round}/${user.id}`), { name, got: Array.from({ length: 10 }, (_, i) => r.got.includes(i) ? 1 : 0).join(''), n, ms: r.ms, r: n * 1e9 - r.ms, i: r.round, t: F.serverTimestamp() })); }
export async function huntBoard(round) { const L = []; (await awake(() => F.get(F.query(R('hunt/r' + round), F.orderByChild('r'), F.limitToLast(20))))).forEach(s => { const v = s.val(); L.push({ id: s.key, name: v.name, n: v.n, ms: v.ms }); }); return L.reverse(); }

// ---------- live play ----------
// on/<player>: who is connected and in which channel.  live/<channel>/<cell>/<player>: n name, l look, s state, e the last things said or done.  box/<to>/<from>: private messages.
// A player listens to the 9 cells around them (or to the room they are in), so people far away cost nothing.
const CELL = 300; let live = null;
const encode = m => [m.x, m.y, m.z, m.a, m.v, m.m, m.mood, m.room, m.by].join(), decode = s => { const [x, y, z, a, v, m, mood, room, by] = String(s).split(','); return { x: +x, y: +y, z: +z, a: +a, v: +v, m: +m, mood, room, by }; }, parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
export function cellAt(x, z, room, old) { // stays in the old cell until clearly out of it
  if (room) return room; const m = /^z(-?\d+)_(-?\d+)$/.exec(old || ''); if (m && Math.abs(x / CELL - m[1] - .5) < .65 && Math.abs(z / CELL - m[2] - .5) < .65) return old; return `z${Math.floor(x / CELL)}_${Math.floor(z / CELL)}`;
}
const around = c => { const m = /^z(-?\d+)_(-?\d+)$/.exec(c); if (!m) return [c]; const L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) L.push(`z${+m[1] + i}_${+m[2] + j}`); return L; };
export class CityTransport {
  constructor() {
    this.shared = true; this.ready = false; this.pid = `${user.id}-${Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]).join('')}`; this.cell = ''; this.channel = ''; this.me = {}; this.subs = new Map(); this.near = new Map(); this.heard = new Map(); this.out = new Map(); this.seq = 0; live = this;
    this.off = [F.onValue(R('.info/connected'), s => this.link(s.val())), F.onValue(R('.info/serverTimeOffset'), s => { if (this.up !== undefined && this.ready || s.val()) tell(s.val() || 0); })]; this.boxed = false; F.goOnline(db);
    this.hide = () => { clearTimeout(this.nap); if (document.hidden) this.nap = setTimeout(() => F.goOffline(db), 180000); else F.goOnline(db); }; document.addEventListener('visibilitychange', this.hide); // a forgotten tab gives its place back
  }
  async link(on) {
    this.up = on; if (!on) { this.set(false); return; } const run = this.run = (this.run || 0) + 1;
    try { if (!this.channel) { const C = await this.channels(); if (run !== this.run) return; this.channel = LANE + (C.find(c => c.n && c.n < FULL) || C.find(c => c.n < FULL) || C.at(-1)).id; } await this.enter(); if (run === this.run) this.set(true); } catch (e) { console.warn('online', e.message); this.set(false); if (live === this && run === this.run) setTimeout(() => { if (this.up && run === this.run && live === this) this.link(true); }, 15000); }
  }
  set(v) { if (v !== this.ready) { this.ready = v; this.onstatus?.(v); } }
  async channels() { const n = {}; let top = 1; (await F.get(R('on'))).forEach(s => { const k = s.val().k; if (k[0] === LANE && s.key !== this.pid) { n[k.slice(1)] = (n[k.slice(1)] || 0) + 1; top = Math.max(top, +k.slice(1)); } }); return Array.from({ length: Math.min(top + 1, 9) }, (_, i) => ({ id: i + 1, n: n[i + 1] || 0 })); } // the channels in use and one empty one
  get number() { return +this.channel.slice(1) || 0; }
  async enter() { // after every (re)connection: the server has forgotten this player
    const on = R('on/' + this.pid), box = R('box/' + this.pid); F.onDisconnect(on).remove(); F.onDisconnect(box).remove(); const ok = F.set(on, { k: this.channel, n: this.me.n || 'Khách' });
    if (!this.boxed) { this.boxed = true; const f = s => this.hear(s.key, s.val()?.q, true); this.off.push(F.onChildAdded(box, f, e => this.fail(e)), F.onChildChanged(box, f, () => { })); } if (this.cell) this.settle(); await ok; for (const h of hooks) try { h(this, true); } catch (e) { console.warn('hook', e); }
  }
  fail(e) { console.warn('online', e.message); this.set(false); }
  path(c = this.cell) { return `live/${this.channel}/${c}/${this.pid}`; }
  settle() { const r = R(this.path()), o = {}; for (const k of 'nls') if (this.me[k]) o[k] = this.me[k]; F.onDisconnect(r).remove(); F.set(r, o).catch(e => this.fail(e)); for (const c of around(this.cell)) this.listen(c); }
  gone() { const r = R(this.path()); F.onDisconnect(r).cancel(); F.remove(r).catch(() => { }); }
  at(x, z, room) { const c = cellAt(x, z, room, this.cell); if (c === this.cell) return; const old = this.cell, was = this.channel && old ? this.path() : ''; this.cell = c; if (!this.up || !this.channel) return; this.settle(); if (was) { const r = R(was); F.onDisconnect(r).cancel(); F.remove(r).catch(() => { }); } const L = around(c); for (const k of [...this.subs.keys()]) if (!L.includes(k)) this.unlisten(k); }
  async join(n) { if (!this.up || n === this.number) return; if (this.cell) this.gone(); for (const k of [...this.subs.keys()]) this.unlisten(k); this.channel = LANE + n; await this.enter(); this.onstatus?.(this.ready); }
  listen(c) {
    if (this.subs.has(c)) return; const r = R(`live/${this.channel}/${c}`), f = s => { if (s.key !== this.pid) this.seen(c, s.key, s.val()); };
    this.subs.set(c, [F.onChildAdded(r, f, e => { this.subs.delete(c); this.fail(e); }), F.onChildChanged(r, f, () => { }), F.onChildRemoved(r, s => { const p = this.near.get(s.key); if (p?.c === c) { clearTimeout(p.t); p.t = setTimeout(() => this.lose(s.key), 1500); } }, () => { })]); // someone crossing into the next cell leaves one just after entering the other
  }
  unlisten(c) { for (const f of this.subs.get(c) || []) f(); this.subs.delete(c); for (const [i, p] of this.near) if (p.c === c) this.lose(i); }
  lose(i) { clearTimeout(this.near.get(i)?.t); this.near.delete(i); this.onmessage?.({ t: 'bye', id: i }); }
  seen(c, i, v) {
    if (!v || typeof v !== 'object') return; let p = this.near.get(i); if (!p) { if (!v.n) return; this.near.set(i, p = { c }); this.hear(i, v.e?.q, false, true); } p.c = c; clearTimeout(p.t);
    if (v.n !== p.n || v.l !== p.l) { p.n = v.n; p.l = v.l; this.onmessage?.({ t: 'hi', id: i, name: v.n, look: parse(v.l, null) }); } if (v.s && v.s !== p.s) { p.s = v.s; this.onmessage?.({ ...decode(v.s), t: 'st', id: i }); } if (v.e?.q) this.hear(i, v.e.q);
  }
  hear(i, q, priv, skip) { const k = (priv ? '>' : '') + i, L = parse(q || '[]', []); let n = this.heard.get(k) || 0; if (Array.isArray(L)) for (const e of L.slice(0, 6)) if (Array.isArray(e) && Number.isFinite(e[0]) && e[0] > n) { n = e[0]; if (!skip && e[1] && typeof e[1] === 'object') if (priv && (e[1].t === 'moi' || !this.near.has(i))) this.far?.(i, e[1]); else this.onmessage?.({ ...e[1], id: i, ...(priv ? { to: this.pid } : { to: undefined }) }); } this.heard.set(k, n); }
  send(m) {
    if (m.t === 'hi') { const l = Object.fromEntries(Object.entries(m.look).filter(([, v]) => v !== '' && v !== 0 && v !== null)); let s = JSON.stringify(l); if (s.length > 900) { delete l.gear; s = JSON.stringify(l); } const old = this.me.n; if (this.me.l === s && old === m.name) return; Object.assign(this.me, { n: m.name, l: s }); if (this.ready) { if (old !== m.name) F.update(R('on/' + this.pid), { n: m.name }).catch(() => { }); if (this.cell) F.update(R(this.path()), { n: m.name, l: s }).catch(() => { }); } return; }
    if (m.t === 'st') { this.me.s = encode(m); if (this.ready && this.cell) F.set(R(this.path() + '/s'), this.me.s).catch(() => { }); return; } if (m.t === 'bye' || !this.ready) return;
    const { id, to, ...o } = m, k = to || '', b = this.out.get(k) || { q: [], next: 0, t: 0 }; this.out.set(k, b); b.q.push([++this.seq, o]); if (b.q.length > 5) b.q.shift(); b.left = 3; this.post(k, b);
  }
  post(k, b) { // several things within a moment go out together; the last five are repeated, so none is lost when two writes come close
    if (b.t) return; b.t = setTimeout(async () => { b.t = 0; b.next = Date.now() + 320; while (b.q.length > 1 && JSON.stringify(b.q).length > 1200) b.q.shift(); try { if (this.cell) await F.set(R(k ? `box/${k}/${this.pid}` : this.path() + '/e'), { q: JSON.stringify(b.q), t: F.serverTimestamp() }); } catch { if (b.left-- > 0 && live === this) this.post(k, b); } }, Math.max(0, b.next - Date.now()));
  }
  close() { if (live !== this) return; for (const h of hooks) try { h(this, false); } catch (e) { console.warn('hook', e); } live = null; this.run++; clearTimeout(this.nap); document.removeEventListener('visibilitychange', this.hide); if (this.cell && this.channel) this.gone(); F.remove(R('on/' + this.pid)).catch(() => { }); for (const c of [...this.subs.keys()]) for (const f of this.subs.get(c)) f(); this.subs.clear(); for (const p of this.near.values()) clearTimeout(p.t); this.near.clear(); for (const f of this.off) f(); this.set(false); setTimeout(() => { if (!live && !uses) F.goOffline(db); }, 500); }
}
