// The egg hunt: ten eggs hidden at random spots in the city, a deadline, and a race to find them all.
// Nothing on the map or on screen points at an egg: each one sits behind a prop (js/hide.js), and the only help is three hints, the last two of which cost time.
// Every player gets the same ten spots in the same round, because they are picked from the round number. A new round opens by itself when one ends.
import { now as time } from './gio.js';
import * as THREE from 'three';
import { rng } from './geo.js';
import { HIDE } from './hunt-at.js';
import { Hides, behind, KIND } from './hide.js';
import { PLACES } from './landmarks.js';

// Change the event here. end: deadline of round 1. days: length of every round after it. online/hunt.sql holds the same dates for the server.
export const EVENT = { end: '2027-01-03T21:00:00+07:00', days: 7, eggs: 10, apart: 1100, cost: [0, 3, 5] /* minutes added for hint 1, 2, 3 */ };
const FIRST = Date.parse(EVENT.end), SPAN = EVENT.days * 864e5;
export const roundAt = t => { const n = Math.max(0, Math.floor((t - FIRST) / SPAN) + 1); return { n: n + 1, end: FIRST + n * SPAN }; };
export function spotsOf(n) { // ten spots well apart from each other
  const R = rng(7000 + n * 131), L = HIDE.map((p, i) => i); for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; }
  const out = []; for (let gap = EVENT.apart; out.length < EVENT.eggs && gap > 0; gap -= 200) for (const i of L) if (out.length < EVENT.eggs && !out.includes(i) && out.every(k => Math.hypot(HIDE[k][0] - HIDE[i][0], HIDE[k][1] - HIDE[i][1]) >= gap)) out.push(i);
  return out.map(i => { const [x, z] = behind(HIDE[i]); return { x, z, kind: HIDE[i][3], street: HIDE[i][4] }; });
}

const EGGS = [ // [name, what it says, drawing on a 256 x 256 sheet that wraps round the egg, top at y = 0]
  ['Trứng Sóng Biển', 'Áp tai vào nghe tiếng sóng. Nghe tiếng rao bánh mì là bạn áp nhầm bên.', g => { fill(g, '#1487b0'); for (let k = 0; k < 7; k++) { g.strokeStyle = k % 2 ? '#fff6df' : '#7fd3de'; g.lineWidth = 13; g.beginPath(); for (let x = -8; x <= 264; x += 8) g.lineTo(x, 22 + k * 36 + Math.sin(x / 256 * Math.PI * 12 + k * 1.6) * 9); g.stroke(); } }],
  ['Trứng Hải Đăng', 'Để cạnh giường là khỏi cần đèn ngủ. Chỉ sợ tàu cá ghé nhầm phòng.', g => { fill(g, '#fff6df'); for (const y of [50, 118, 186]) band(g, y, 32, '#d8342b'); band(g, 0, 26, '#103a4a'); for (let x = 10; x < 256; x += 32) { g.fillStyle = '#ffd24a'; g.fillRect(x, 88, 14, 22); } }],
  ['Trứng Nón Lá', 'Trời nắng tự đội nón, trời mưa cũng tự đội nón. Trứng biết lo thân.', g => { fill(g, '#f2dca6'); g.strokeStyle = '#b88a46'; g.lineWidth = 4; for (let y = 14; y < 256; y += 17) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.lineWidth = 2; for (let x = 0; x < 256; x += 13) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } band(g, 122, 26, '#c33a5c'); }],
  ['Trứng Đông Sơn', 'Gõ nhẹ nghe như trống đồng. Gõ mạnh thì thành trứng ốp la.', g => { fill(g, '#8a5a2b'); for (const y of [34, 88, 168, 222]) band(g, y, 5, '#f0c56a'); g.fillStyle = '#f0c56a'; for (let x = 0; x < 256; x += 32) { tri(g, x, 84, 32, -40); tri(g, x, 176, 32, 40); star(g, x + 16, 130, 15, 6.5, 8); } }],
  ['Trứng Hoa Sen', 'Gần bùn mà chẳng hôi tanh mùi bùn, chỉ hơi tanh mùi trứng.', g => { fill(g, '#2f8a63'); for (const [y, o] of [[78, 0], [178, 32]]) for (let x = o - 64; x < 320; x += 64) { for (const [r, c] of [[-1.05, '#f7a3bd'], [1.05, '#f7a3bd'], [-.55, '#f47fa3'], [.55, '#f47fa3'], [0, '#ffd3df']]) { g.save(); g.translate(x, y + 26); g.rotate(r); g.fillStyle = c; g.beginPath(); g.ellipse(0, -24, 10, 25, 0, 0, 7); g.fill(); g.restore(); } dot(g, x, y + 20, 7, '#ffd24a'); } }],
  ['Trứng Bánh Khọt', 'Giòn rụm, có tôm. Nhìn thôi nhé, cắn là đi nha sĩ.', g => { fill(g, '#f7b733'); for (const [y, o] of [[54, 0], [124, 32], [194, 0]]) for (let x = o; x <= 256; x += 64) { dot(g, x, y, 25, '#fff0c4'); g.strokeStyle = '#e8603a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 11, .5, 4.6); g.stroke(); dot(g, x + 13, y - 12, 4, '#4f8a3a'); dot(g, x - 15, y + 13, 4, '#4f8a3a'); } }],
  ['Trứng Đèn Lồng', 'Tối tự phát sáng, sáng tự đi ngủ. Giờ giấc giống nhiều người mình quen.', g => { fill(g, '#c8232c'); g.strokeStyle = '#8f1420'; g.lineWidth = 5; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } band(g, 24, 16, '#ffd24a'); band(g, 214, 16, '#ffd24a'); for (let x = 32; x < 256; x += 64) { dot(g, x, 126, 24, '#ffd24a'); star(g, x, 126, 17, 7, 5, '#c8232c'); } }],
  ['Trứng Cá Ông', 'Ngư dân tin cá Ông cứu người đi biển. Trứng này thì đang cần người cứu.', g => { fill(g, '#22557f'); g.fillStyle = '#d9ecf2'; g.fillRect(0, 170, 256, 86); for (let x = 0; x < 256; x += 32) dot(g, x + 16, 172, 17, '#d9ecf2'); for (const x of [64, 192]) { dot(g, x - 22, 118, 6, '#fff6df'); dot(g, x + 22, 118, 6, '#fff6df'); g.strokeStyle = '#fff6df'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(x, 128, 17, .5, 2.64); g.stroke(); g.strokeStyle = '#7fd3de'; g.beginPath(); g.moveTo(x, 78); g.quadraticCurveTo(x - 4, 50, x - 20, 52); g.moveTo(x, 78); g.quadraticCurveTo(x + 4, 50, x + 20, 52); g.stroke(); } }],
  ['Trứng Khăn Rằn', 'Quấn khăn rằn sẵn, chỉ thiếu ly cà phê đá là thành dân miền Tây.', g => { fill(g, '#fff6df'); g.fillStyle = 'rgba(27,34,42,.62)'; for (let k = 0; k < 256; k += 32) { g.fillRect(k, 0, 16, 256); g.fillRect(0, k, 256, 16); } }],
  ['Trứng Hoàng Hôn', 'Đẹp nhất lúc 5 giờ rưỡi chiều. Các giờ khác cũng đẹp mà không ai chụp.', g => { const q = g.createLinearGradient(0, 0, 0, 256); [[0, '#5b2a6e'], [.35, '#e0486a'], [.58, '#ff9a3c'], [.66, '#ffd76a'], [.67, '#1f6f8f'], [1, '#103a4a']].forEach(s => q.addColorStop(...s)); fill(g, q); for (const x of [64, 192]) { g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(x, 170, 30, Math.PI, 0); g.fill(); for (let k = 0; k < 4; k++) g.fillRect(x - 24 + k * 5, 182 + k * 13, 48 - k * 10, 5); } }],
];
function fill(g, c) { g.fillStyle = c; g.fillRect(0, 0, 256, 256); } function band(g, y, h, c) { g.fillStyle = c; g.fillRect(0, y, 256, h); } function dot(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function tri(g, x, y, w, h) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y + h); g.lineTo(x + w, y); g.fill(); } function star(g, x, y, R, r, n, c) { if (c) g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
const sheets = []; function sheet(i) { if (!sheets[i]) { const c = sheets[i] = document.createElement('canvas'); c.width = c.height = 256; EGGS[i][2](c.getContext('2d')); } return sheets[i]; }
function shell(g, x, y, s) { g.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40 * Math.PI * 2, v = -Math.cos(t); g.lineTo(x + Math.sin(t) * s * .37 * (1 + v * .16), y + v * s * .47); } g.closePath(); }
function icon(g, i, x, y, s, found) { // a flat egg, for buttons and the map
  g.save(); shell(g, x, y, s); if (found) { g.save(); g.clip(); g.drawImage(sheet(i), 40, 0, 176, 256, x - s * .5, y - s * .5, s, s); const q = g.createRadialGradient(x - s * .13, y - s * .2, s * .05, x, y, s * .6); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(16,40,60,.4)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); g.restore(); } else { g.fillStyle = '#d9c08c'; g.fill(); } g.lineWidth = Math.max(1.5, s * .045); g.strokeStyle = '#103a4a'; g.stroke();
  if (!found) { g.fillStyle = '#103a4a'; g.font = `700 ${s * .36}px "Be Vietnam Pro",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y + s * .04); } g.restore();
}

const profile = Array.from({ length: 25 }, (_, k) => { const t = k / 24 * Math.PI, v = -Math.cos(t); return new THREE.Vector2(Math.max(.0001, Math.sin(t) * .37 * (1 - v * .16)), v * .47); }), eggGeo = new THREE.LatheGeometry(profile, 28), INK = new THREE.MeshBasicMaterial({ color: '#1b2a33', side: THREE.BackSide });
function makeEgg(i) {
  const map = new THREE.CanvasTexture(sheet(i)); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.anisotropy = 4; const o = new THREE.Group(), e = o.egg = new THREE.Mesh(eggGeo, new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .06 })), ink = new THREE.Mesh(eggGeo, INK); ink.scale.setScalar(1.055); e.add(ink); e.castShadow = true; e.scale.setScalar(.38); e.position.y = .17; e.rotation.set(.12, i * 1.7, .2); o.add(e); o.free = () => { o.removeFromParent(); map.dispose(); e.material.dispose(); }; return o;
}
const CONFETTI = ['#d8342b', '#ffd24a', '#1487b0', '#2f9e62', '#fff6df', '#f47fa3'].map(c => new THREE.Color(c));
function burst(scene, x, y, z) {
  const n = 60, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), P = Array.from({ length: n }, () => { const a = Math.random() * 6.283, s = 1 + Math.random() * 2.6; return { x, y: y + .6, z, vx: Math.cos(a) * s, vy: 2.6 + Math.random() * 3.4, vz: Math.sin(a) * s, r: Math.random() * 6 }; }), D = new THREE.Object3D(); P.forEach((p, i) => m.setColorAt(i, CONFETTI[i % CONFETTI.length])); m.frustumCulled = false; scene.add(m); let t = 0;
  return dt => { t += dt; P.forEach((p, i) => { p.vy -= 6 * dt; const k = Math.exp(-1.6 * dt); p.vx *= k; p.vz *= k; p.vy = Math.max(p.vy, -1.6); p.x += p.vx * dt; p.y = Math.max(y + .04, p.y + p.vy * dt); p.z += p.vz * dt; D.position.set(p.x, p.y, p.z); D.rotation.set(p.r + t * 5, p.r * 2 + t * 4, 0); D.scale.setScalar(Math.max(.001, Math.min(1, (3 - t) * 1.6))); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; if (t < 3) return true; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); return false; };
}

const two = v => String(v).padStart(2, '0'); export const clock = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60); };
const left = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `${d} ngày${h ? ` ${h} giờ` : ''}` : h ? `${h} giờ${m % 60 ? ` ${m % 60} phút` : ''}` : `${m} phút`; };
const when = t => { const f = o => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ...o }).format(t); return `${f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })} ${f({ weekday: 'long' })}, ${f({ day: 'numeric', month: 'numeric', year: 'numeric' })}`; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), road = n => /^(Hẻm|Đường|Ngõ|Đê|Quốc)/.test(n) ? n : 'đường ' + n;
const SIDE = ['đông', 'đông nam', 'nam', 'tây nam', 'tây', 'tây bắc', 'bắc', 'đông bắc'], CLOSE = [b => `Mình nghe rõ tiếng khách chụp hình ở ${b}. Không ai chụp mình, buồn ghê.`, b => `Hàng xóm của mình là ${b}. Sang chơi mà chưa thấy mình thì đừng dỗi.`, b => `Đứng ở ${b} mà hắt hơi thật to, có khi mình giật mình lăn ra.`, b => `Mình trốn quanh ${b}. Bảo vệ đi ngang ba lần rồi vẫn chưa thấy.`, b => `Ai hỏi thì mình ở gần ${b}. Mà đừng nói ai nha.`], FAR = [b => `Từ ${b} đi bộ tới chỗ mình cũng hơi mỏi chân, nhưng chưa tới mức gọi xe ôm.`, b => `Chỗ nổi tiếng gần mình nhất là ${b}. Gần theo kiểu người lạc quan.`, b => `Mình từng định dọn tới sát ${b}, mà tiền thuê cao quá nên ở xa xa một chút.`, b => `Qua khỏi ${b} một đoạn, chỗ khách du lịch bắt đầu quay đầu, là tới xóm mình.`, b => `Mình cách ${b} vừa đủ xa để ngủ trưa không ai phá.`];

const CSS = `#huntb{pointer-events:auto;display:flex;align-items:center;gap:6px;margin-top:8px;min-height:44px;padding:2px 14px 2px 6px;border-radius:12px;background:var(--cream);font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;box-shadow:0 2px 8px rgba(16,58,74,.3);white-space:nowrap}#huntb canvas{width:32px;height:36px}#huntb:active{background:var(--ink);color:var(--cream)}.talking #huntb{display:none}
#hunt{left:50%;bottom:calc(20px + var(--b));transform:translateX(-50%);width:min(560px,calc(100vw - 24px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto}#hunt p{margin:4px 0 10px;font-size:15px;line-height:1.45}#hunt h3{margin:14px 0 6px;font-size:16px}
#eggs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 0 10px}#eggs button{background:transparent;border-radius:12px;padding:4px 0;border:3px solid transparent}#eggs button:enabled:hover{background:#f6e2b9}#eggs [aria-pressed=true]{border-color:#1c5fa8;background:#f6e2b9}#eggs canvas{display:block;width:min(58px,100%);aspect-ratio:1;margin:auto}
#eggsay{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:#f6e2b9;line-height:1.4;font-size:15px}#eggsay b{display:block;font-size:16px}#eggsay .go{flex:none}#hunt>.go{width:100%;min-height:50px}#eggsay>div{flex:1}#eggsay ul{margin:4px 0 0;padding:0;list-style:none}#eggsay li+li{margin-top:6px;padding-top:6px;border-top:1px solid rgba(16,58,74,.2)}#eggsay .alt{flex:none;line-height:1.2}
#race{list-style:none;margin:0;padding:0;display:grid;gap:4px}#race li{display:flex;gap:10px;padding:7px 12px;border-radius:10px;background:#f6e2b9;font-size:15px;font-variant-numeric:tabular-nums}#race li.me{background:#1c5fa8;color:#fff}#race b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:560px){#eggsay{flex-direction:column;align-items:stretch}#huntb{font-size:14px}}@media(max-height:460px){#huntb{min-height:40px;margin-top:6px}}`;

export class Hunt {
  // o: scene, W, store, sound, toast, closeSheets, me() -> { x, y, z, ride, away, name, cheer() }, live() -> players online, net() -> live connection, server -> { on(), save(run), mine(round), board(round) }
  constructor(o) {
    Object.assign(this, o); this.bits = []; this.sel = 0; this.wait = 0; this.saveT = 0; this.rows = []; this.last = performance.now();
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const b = this.btn = document.createElement('button'); b.type = 'button'; b.id = 'huntb'; b.title = 'Săn trứng (N)'; b.innerHTML = '<canvas width="64" height="72"></canvas><span></span>'; icon(b.firstChild.getContext('2d'), 4, 32, 36, 66, true); b.onclick = () => this.toggle(); document.querySelector('#top>div').append(b);
    const s = this.box = document.createElement('div'); s.className = 'sheet'; s.id = 'hunt'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Săn trứng'); s.onclick = e => this.tap(e); document.querySelector('#hud').append(s);
    this.hides = new Hides(this.scene, this.W); this.all = (v => v && typeof v === 'object' && !Array.isArray(v) ? v : {})(this.store.get('trung', {})); for (const k in this.all) if (this.all[k]?.v !== 2) delete this.all[k]; /* runs from the first day, when the map still showed the way */ this.open(time());
  }
  open(now) { // start the round that is on now
    for (const e of this.eggs || []) e.o?.free(); const R = roundAt(now); this.n = R.n; this.end = R.end; this.rows = []; this.synced = false; const S = this.all[R.n]; this.run = S && Array.isArray(S.got) ? { v: 2, tips: S.tips && typeof S.tips === 'object' ? S.tips : {}, ms: Math.max(0, +S.ms || 0), got: [...new Set(S.got.filter(i => Number.isInteger(i) && i >= 0 && i < EVENT.eggs))] } : null;
    this.sel = 0; this.eggs = spotsOf(R.n).map((p, i) => ({ ...p, i }));
  }
  tips(e) { return Math.min(3, Math.max(1, this.run?.tips[e.i] | 0)); }
  hint(e, k) { // k: 0 a riddle, 1 which way from the nearest well-known place, 2 the street and what it hides behind
    if (k === 2) return `${e.street ? `Gần ${road(e.street)}` : 'Bên một con đường nhỏ không tên'}. Mình nấp sau ${KIND[e.kind]}, phía khuất mặt đường.`;
    let b = null, d = 1e9; for (const p of PLACES) { const q = Math.hypot(p.x - e.x, p.z - e.z); if (q < d) { d = q; b = p; } } if (!k) return (d < 350 ? CLOSE : FAR)[(e.i * 3 + this.n) % 5](b.n);
    return `Từ ${b.n}, đi về hướng ${SIDE[Math.round(Math.atan2(e.z - b.z, e.x - b.x) / (Math.PI / 4) + 8) % 8]} khoảng ${Math.max(50, Math.round(d / 50) * 50)} m.`;
  }
  more() { const e = this.eggs[this.sel], k = this.tips(e); if (!this.run || k > 2 || this.has(e)) return; this.run.tips[e.i] = k + 1; this.run.ms += EVENT.cost[k] * 6e4; this.keep(); this.draw(); }
  get found() { return this.run ? this.run.got.length : 0; } get done() { return this.found >= EVENT.eggs; } has(e) { return !!this.run?.got.includes(e.i); }
  keep() { if (this.run) this.all[this.n] = this.run; const K = Object.keys(this.all).map(Number).sort((a, b) => b - a); for (const k of K.slice(12)) delete this.all[k]; this.store.set('trung', this.all); this.dirty = true; }
  start() { this.run = { v: 2, ms: 0, got: [], tips: {} }; this.sel = 0; this.keep(); this.tell(); this.toast('Đồng hồ chạy rồi! Đọc gợi ý rồi đi tìm nhé'); this.sound.chime(); this.draw(); }
  tell() { if (this.run) this.net()?.egg({ r: this.n, n: this.found, ms: Math.round(this.run.ms) }); }
  heard(p) { if (p.egg.r === this.n && p.egg.n > (p.eggs || 0)) this.toast(p.egg.n >= EVENT.eggs ? `${p.name} đã tìm đủ ${EVENT.eggs} trứng!` : `${p.name} vừa có ${p.egg.n}/${EVENT.eggs} trứng`); p.eggs = p.egg.r === this.n ? p.egg.n : 0; if (!this.box.hidden) this.draw(); }
  take(e) {
    if (this.has(e) || !this.run) return; this.run.got.push(e.i); this.keep(); const m = this.me(), y = e.o ? e.o.position.y : m.y; e.o?.free(); e.o = null; this.bits.push(burst(this.scene, e.x, y, e.z)); this.sound.chime(); m.cheer(); this.sel = e.i; this.tell();
    this.toast(this.done ? `Đủ ${EVENT.eggs} trứng trong ${clock(this.run.ms)}! Quá đỉnh` : `Nhặt được ${EGGS[e.i][0]}, ${this.found}/${EVENT.eggs}`); this.saveT = 0; if (this.done) { this.closeSheets(); this.draw(); this.box.hidden = false; } else if (!this.box.hidden) this.draw();
  }
  tick(dt) {
    const now = performance.now(), real = Math.min(1500, now - this.last); this.last = now; this.bits = this.bits.filter(f => f(dt)); const t = time();
    if (t >= this.end) { const had = this.run, n = this.found; if (had) this.keep(); this.open(t); this.toast(had ? `Hết giờ! Bạn tìm được ${n}/${EVENT.eggs} trứng. Vòng mới bắt đầu` : 'Vòng săn trứng mới bắt đầu'); if (!this.box.hidden) this.draw(); }
    if (this.run && !this.done) this.run.ms += real; const m = this.me(); this.hides.update(m, dt);
    if (this.run) for (const e of this.eggs) {
      if (this.has(e)) continue; const d = m.away ? 1e9 : Math.hypot(e.x - m.x, e.z - m.z);
      if (d < 60 && !e.o) { e.o = makeEgg(e.i); this.scene.add(e.o); } else if (d > 80 && e.o) { e.o.free(); e.o = null; } if (!e.o) continue; e.o.position.set(e.x, this.W.top(e.x, e.z), e.z);
      if (d < 1.15 && !m.ride && Math.abs(m.y - e.o.position.y) < 1.5) { this.take(e); break; }
    }
    if ((this.wait -= real) > 0) return; this.wait = 250; this.label(); if (this.run && !this.done && (this.slow = (this.slow || 0) + 1) % 20 === 0) { this.all[this.n] = this.run; this.store.set('trung', this.all); } if (this.server.on()) this.sync(t);
  }
  label() {
    const s = this.btn.children[1], T = this.run ? `${this.found}/${EVENT.eggs}, ${clock(this.run.ms)}` : `Săn trứng, còn ${left(this.end - time()).replace(/ \d+ (giờ|phút)$/, '')}`; if (s.textContent !== T) s.textContent = T; const c = this.box.querySelector('#ends'); if (c && !this.box.hidden) c.textContent = left(this.end - time());
  }
  async sync(t) { // the shared table, once accounts are switched on
    if (this.busy || t < this.saveT) return; this.busy = true; this.saveT = t + (this.box.hidden ? 60000 : 12000); const n = this.n;
    try { if (!this.synced) { const s = await this.server.mine(n); if (n !== this.n) return; if (s) { const got = [...new Set([...(this.run?.got || []), ...s.got])]; this.run = { v: 2, tips: this.run?.tips || {}, got, ms: Math.max(this.run?.ms || 0, s.ms) }; this.keep(); } this.synced = true; } if (this.dirty && this.run) { this.dirty = false; try { await this.server.save({ round: n, got: this.run.got, ms: Math.round(this.run.ms) }); } catch (e) { this.dirty = true; throw e; } } if (!this.box.hidden || !this.rows.length) { const r = await this.server.board(n); if (n === this.n) this.rows = r; } if (!this.box.hidden) this.draw(); } catch (e) { console.warn('hunt', e.message); } finally { this.busy = false; }
  }
  toggle() { const h = this.box.hidden; this.closeSheets(); if (h) { this.saveT = 0; this.draw(); this.box.hidden = false; this.box.scrollTop = 0; } }
  tap(e) {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (k === 'x') this.closeSheets(); else if (k === 'go') this.start(); else if (k === 'tip') this.more(); else if (b.dataset.i) { this.sel = +b.dataset.i; this.draw(); this.box.querySelector(`[data-i="${this.sel}"]`).focus({ preventScroll: true }); }
  }
  standings() { const m = new Map(this.rows.map(r => [r.id, { ...r }])); for (const p of this.live()) if (p.egg?.r === this.n && !((m.get(p.uid)?.n || 0) > p.egg.n)) m.set(p.uid, { id: p.uid, name: p.name, n: p.egg.n, ms: p.egg.ms }); const me = this.me(); m.delete(me.id); if (this.run) m.set(me.id, { id: me.id, name: me.name, n: this.found, ms: this.run.ms, me: 1 }); return [...m.values()].sort((a, b) => b.n - a.n || a.ms - b.ms).slice(0, 20); }
  draw() {
    const e = this.eggs[this.sel], on = !!this.run, got = on && this.has(e), L = this.standings(), old = Object.keys(this.all).map(Number).filter(k => k < this.n && this.all[k]?.got).sort((a, b) => b - a).slice(0, 5), y = this.box.scrollTop;
    this.box.innerHTML = `<button type="button" class="x" data-k="x" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Săn trứng quanh phố</h2><p>Hạn chót ${when(this.end)}. Còn <span id="ends">${left(this.end - time())}</span>.${on ? '' : ` ${EVENT.eggs} quả trứng nằm rải rác khắp thành phố. Không có chỉ đường: mỗi quả chỉ có gợi ý, và luôn nấp sau một món đồ, nhìn từ đường không thấy. Gợi ý đầu miễn phí, hai gợi ý sau cộng thêm ${EVENT.cost[1]} và ${EVENT.cost[2]} phút vào đồng hồ. Ai nhặt được nhiều trứng nhất thắng, bằng nhau thì ai tốn ít thời gian chơi hơn thắng. Hết hạn sẽ có ${EVENT.eggs} chỗ giấu mới.`}</p>
<div id="eggs">${EGGS.map((q, i) => `<button type="button" data-i="${i}" aria-pressed="${on && i === this.sel}" ${on ? '' : 'disabled'} aria-label="${on && this.has(this.eggs[i]) ? q[0] : 'Trứng số ' + (i + 1)}"><canvas width="116" height="116"></canvas></button>`).join('')}</div>
${!on ? '<button type="button" class="go" data-k="go">Bắt đầu đua</button>' : `<div id="eggsay"><div>${got ? `<b>${EGGS[e.i][0]}</b>${EGGS[e.i][1]}` : `<b>Trứng số ${e.i + 1}</b><ul>${Array.from({ length: this.tips(e) }, (_, k) => `<li>${esc(this.hint(e, k))}</li>`).join('')}</ul>`}</div>${got || this.tips(e) > 2 ? '' : `<button type="button" class="alt" data-k="tip">Gợi ý thêm (+${EVENT.cost[this.tips(e)]} phút)</button>`}</div>`}
${L.length ? `<h3>Bảng đua</h3><ol id="race">${L.map((r, i) => `<li class="${r.me ? 'me' : ''}"><span>${i + 1}</span><b>${esc(r.name)}</b><span>${r.n}/${EVENT.eggs}</span><span>${clock(r.ms)}</span></li>`).join('')}</ol>` : ''}${on && !this.server.on() && L.length < 2 ? '<p style="margin:8px 0 0">Đua với người chơi khác chưa bật. Thành tích của bạn lưu trên máy này.</p>' : ''}
${old.length ? `<h3>Các vòng trước</h3>${old.map(k => `<p style="margin:0">Vòng ${k}: ${this.all[k].got.length}/${EVENT.eggs} trứng, ${clock(this.all[k].ms)}</p>`).join('')}` : ''}`;
    this.box.querySelectorAll('#eggs canvas').forEach((c, i) => icon(c.getContext('2d'), i, 58, 58, 110, !on || this.has(this.eggs[i]))); this.box.scrollTop = y;
  }
  map(g, X, Y, k, mini) { // only eggs already found; the map never shows where the others are
    if (this.run && !mini) for (const e of this.eggs) if (this.has(e)) icon(g, e.i, X(e.x), Y(e.z), k < .12 ? 20 : 28, true);
  }
  things() { const m = this.me(); return this.run ? this.eggs.filter(e => e.o && !this.has(e) && Math.hypot(e.x - m.x, e.z - m.z) < 3) : []; }
}
