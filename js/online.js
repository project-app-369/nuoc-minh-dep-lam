// Accounts, saved progress and the live connection, all through Supabase.
import { ONLINE } from './config.js';
export const enabled = !!(ONLINE.url && ONLINE.key);
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';
let db = null, user = null;
const SAY = { invalid_credentials: 'Email hoặc mật khẩu chưa đúng.', user_already_exists: 'Email này đã có tài khoản. Bạn chọn Đăng nhập nhé.', weak_password: 'Mật khẩu cần ít nhất 8 ký tự.', email_not_confirmed: 'Bạn mở email xác nhận rồi đăng nhập lại nhé.', over_request_rate_limit: 'Bạn thử lại sau ít phút nhé.', over_email_send_rate_limit: 'Hệ thống đang gửi quá nhiều email, bạn thử lại sau nhé.', email_address_invalid: 'Email này chưa đúng.', validation_failed: 'Email này chưa đúng.' };
const why = e => SAY[e?.code] || 'Chưa kết nối được máy chủ. Bạn thử lại nhé.';

export async function open() { // returns the signed-in user, if any
  if (!enabled) return null; const { createClient } = await import(LIB); db = createClient(ONLINE.url, ONLINE.key); const { data } = await db.auth.getSession(); db.auth.onAuthStateChange((_, s) => { user = s?.user || null; }); return user = data.session?.user || null;
}
export async function sign(make, email, password) {
  if (!db) return { error: why() }; if (make && password.length < 8) return { error: SAY.weak_password };
  const { data, error } = await (make ? db.auth.signUp({ email, password }) : db.auth.signInWithPassword({ email, password })); if (error) return { error: why(error) }; if (!data.session) return { error: 'Đã tạo tài khoản. Bạn mở email xác nhận rồi đăng nhập nhé.' }; user = data.user; return { user };
}
export async function signOut() { await db?.auth.signOut({ scope: 'local' }); user = null; }
export const who = () => user;
export async function load() { if (!user) return null; const { data, error } = await db.from('profiles').select('name,save').eq('id', user.id).maybeSingle(); if (error) throw error; return data; }
let timer = 0, waiting = null;
export function save(name, data) { if (!user) return; waiting = { name, data }; if (!timer) timer = setTimeout(flush, 4000); }
export async function flush() { clearTimeout(timer); timer = 0; if (!waiting || !user) return; const w = waiting; waiting = null; const { error } = await db.from('profiles').upsert({ id: user.id, name: w.name, save: w.data, updated_at: new Date().toISOString() }); if (error) console.warn('save', error.message); }

// The egg hunt's shared table (online/hunt.sql).
const HUNT = 'hunt_runs', sure = ({ data, error }) => { if (error) throw error; return data; };
export async function huntMine(round) { return sure(await db.from(HUNT).select('got,ms').eq('round', round).eq('user_id', user.id).maybeSingle()); }
export async function huntSave(r, name) { sure(await db.from(HUNT).upsert({ round: r.round, user_id: user.id, name, got: r.got, ms: r.ms })); }
export async function huntBoard(round) { return sure(await db.from(HUNT).select('user_id,name,found,ms').eq('round', round).order('found', { ascending: false }).order('ms').limit(20)).map(q => ({ id: q.user_id, name: q.name, n: q.found, ms: q.ms })); }

const SIZE = 1200;
export function topic(x, z, room, old) { // players share a channel with others in the same part of town
  if (room) return 'vt:' + room; const m = /^vt:z(-?\d+)_(-?\d+)$/.exec(old || ''); if (m) { const i = +m[1], j = +m[2]; if (x > i * SIZE - 120 && x < (i + 1) * SIZE + 120 && z > j * SIZE - 120 && z < (j + 1) * SIZE + 120) return old; } return `vt:z${Math.floor(x / SIZE)}_${Math.floor(z / SIZE)}`;
}
export class CityTransport {
  constructor() { this.topic = ''; this.ready = false; }
  move(t) { // true when the channel changed
    if (t === this.topic) return false; this.leave(); this.topic = t; const c = this.c = db.channel(t, { config: { private: true, broadcast: { self: false, ack: false } } });
    c.on('broadcast', { event: 'm' }, ({ payload }) => { if (c === this.c) this.onmessage?.(payload); }).subscribe(s => { if (c !== this.c) return; const was = this.ready; this.ready = s === 'SUBSCRIBED'; if (this.ready && !was) this.onready?.(); this.onstatus?.(this.ready); }); return true;
  }
  send(m) { if (this.ready) this.c.send({ type: 'broadcast', event: 'm', payload: m }); }
  leave() { if (this.c) { db.removeChannel(this.c); this.c = null; } this.ready = false; } close() { this.leave(); this.topic = ''; }
}
