// Other players. The game talks to a transport with send(message) and onmessage; which one is used can change without touching the game.
import { cleanGear, DYES } from './gear.js';
import { CUTS } from './toc.js';
import { HERO, FOLK, PRINTS, BUILDS, HATS, SKINS, HAIRS, MOODS, EMOTES, OUTFITS } from './person.js';
const num = (v, d = 0) => Number.isFinite(v) ? v : d, one = (v, L, d) => L.includes(v) ? v : d, hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : d, text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n), id = v => /^[\w-]{4,40}$/.test(v || '') ? v : null;
export const cleanName = v => text(v, 18) || 'Khách', cleanChat = v => text(v, 140);
export function cleanLook(o) { const h = HERO, k = L => L.map(q => q.id); if (!o || typeof o !== 'object') o = h; const m = FOLK[o.m] ? o.m : o.f ? 'nu1' : 'nam1', own = !!FOLK[o.m], [f, age] = FOLK[m]; return { m, f, age, old: age === 'gia' ? 1 : 0, build: one(o.build, k(BUILDS), 'vua'), skin: own ? one(o.skin, SKINS, '') : '', hairC: own ? one(o.hairC, [...HAIRS, ...DYES], '') : '', topC: own ? hex(o.topC, '') : '', botC: own ? hex(o.botC, '') : '', toc: CUTS.some(c => c.id === o.toc && c.f === f) ? o.toc : '', hat: own ? one(o.hat, k(HATS), '') : '', hatC: hex(o.hatC, h.hatC), bag: hex(o.bag, ''), print: one(o.print, PRINTS, ''), printC: hex(o.printC, h.printC), ao: one(o.ao, k(OUTFITS), ''), mat: o.mat ? 1 : 0, glasses: o.glasses ? 1 : 0, gear: cleanGear(o.gear), scale: Math.min(1.09, Math.max(.85, num(o.scale, 1))) }; }

export class TabTransport { // connects game tabs that are open in the same browser
  constructor() { this.c = new BroadcastChannel('dao-pho-vung-tau'); this.c.onmessage = e => this.onmessage?.(e.data); }
  send(m) { this.c.postMessage(m); } close() { this.c.close(); }
}
const PAIR = ['bat', 'dapTay', 'om', 'nhay', 'xe'];
export class Net {
  constructor(transport, me, on) { this.muted = new Set(); this.T = transport; this.id = me.id; this.me = me; this.on = on; this.peers = new Map(); this.next = 0; this.last = ''; this.chatAt = []; transport.onmessage = m => { try { this.take(m); } catch (e) { console.warn('net', e); } }; transport.onready = () => this.hi(true); if (!transport.move) this.hi(true); }
  mute(p) { this.muted.add(p.id); this.peers.delete(p.id); this.on.leave(p); }
  send(t, o = {}) { this.T.send({ t, id: this.id, ...o }); }
  hi(ask) { this.send('hi', { name: this.me.name, look: { ...this.me.look, mat: 0 }, ask: ask ? 1 : 0 }); }
  take(m) {
    if (!m || typeof m !== 'object') return; const i = id(m.id); if (!i || i === this.id || this.muted.has(i)) return; let p = this.peers.get(i); const now = performance.now();
    if (p) { p.seen = now; p.n = p.n * .9 + 1; }
    if (m.t === 'hi') { const name = cleanName(m.name), look = { ...cleanLook(m.look), mat: 0 }; if (!p) { if (this.peers.size >= 60) return; this.peers.set(i, p = { id: i, name, look, seen: now, n: 0, st: null }); this.next = this.idle = 0; this.last = ''; this.on.join(p); } else { p.name = name; p.look = look; this.on.look(p); } if (m.ask) this.hi(false); return; }
    if (m.t === 'bye') { if (p) { this.peers.delete(i); this.on.leave(p); } return; } if (!p) { if (now > (this.askAt || 0)) { this.askAt = now + 1500; this.hi(true); } return; }
    if (m.t === 'st') { const s = { x: num(m.x), y: num(m.y), z: num(m.z), a: num(m.a), v: Math.min(35, Math.max(-9, num(m.v))), m: one(m.m, [0, 1, 2, 3], 0), mood: one(m.mood, MOODS.map(q => q.id), 'thuong'), room: text(m.room, 12), by: id(m.by) }; if (Math.abs(s.x) < 2e4 && Math.abs(s.z) < 2e4 && Math.abs(s.y) < 500) { p.st = s; p.at = now; this.on.state(p); } }
    else if (m.t === 'say') { const s = cleanChat(m.s); p.talk = (p.talk || []).filter(q => now - q < 10000); if (s && p.talk.length < 6 && (!m.to || m.to === this.id)) { p.talk.push(now); this.on.say(p, s, !!m.to); } }
    else if (m.t === 'egg') { const w = (v, a) => Math.min(a, Math.max(0, Math.floor(num(v)))); p.egg = { r: w(m.r, 1e5), n: w(m.n, 10), ms: w(m.ms, 6048e5) }; this.on.egg?.(p); }
    else if (m.t === 'emo') { if (Object.hasOwn(EMOTES, m.k)) this.on.emote(p, m.k); }
    else if (m.t === 'ask') { if (m.to === this.id && PAIR.includes(m.k) && !(now < (p.askNext || 0))) { p.askNext = now + 2500; this.on.ask(p, m.k); } }
    else if (m.t === 'ans') { if (m.to === this.id && this.asked?.to === i && this.asked.k === m.k) { this.asked = null; this.on.answer(p, m.k, !!m.yes); } }
  }
  state(s, now) { // five times a second while something changes, once every two seconds otherwise
    if (now < this.next) return; const m = { x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2), a: +s.a.toFixed(2), v: +s.v.toFixed(1), m: s.m, mood: s.mood, room: s.room || '', by: s.by || '' }, k = JSON.stringify(m); if (k === this.last && now < (this.idle || 0)) return; this.last = k; const n = this.peers.size + 1, far = this.T.move; this.next = now + (!far ? 200 : n === 1 ? 15000 : Math.max(250, n * n * 16)); this.idle = now + (far ? n === 1 ? 15000 : 5000 : 2000); this.send('st', m);
    for (const [i, p] of this.peers) if (performance.now() - p.seen > 20000) { this.peers.delete(i); this.on.leave(p); }
  }
  say(s, to) { s = cleanChat(s); const now = performance.now(); this.chatAt = this.chatAt.filter(q => now - q < 10000); if (!s || this.chatAt.length >= 6) return null; this.chatAt.push(now); this.send('say', to ? { s, to } : { s }); return s; }
  egg(o) { this.send('egg', o); }
  ask(p, k) { this.asked = { to: p.id, k }; this.send('ask', { to: p.id, k }); } answer(p, k, yes) { this.send('ans', { to: p.id, k, yes: yes ? 1 : 0 }); }
  reset() { for (const p of [...this.peers.values()]) this.on.leave(p, true); this.peers.clear(); this.next = this.idle = 0; this.last = ''; }
  close() { this.send('bye'); this.T.close(); for (const p of this.peers.values()) this.on.leave(p); this.peers.clear(); }
}
