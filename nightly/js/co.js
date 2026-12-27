// National holidays by the real calendar of Việt Nam: every house and lamp post hangs out the flag.
// Days off by the labour code; 24/11 (Culture Day) and 27/7 were added in 2026 and 2027. Lunar dates worked out for UTC+7.
import { now as time } from './gio.js';
import * as THREE from 'three';
import { AIR } from './air.js';

const VN = 7 * 3600e3, DAY = 864e5, day = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY);
const TET = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28] }, GIO = { 2026: [4, 26], 2027: [4, 16], 2028: [4, 4], 2029: [4, 23], 2030: [4, 12], 2031: [4, 1], 2032: [4, 19], 2033: [4, 9], 2034: [4, 28], 2035: [4, 17], 2036: [4, 6] };
const list = y => [['Tết Dương lịch', day(y, 1, 1)], ...(TET[y] ? [['Tết Nguyên đán', day(y, ...TET[y]) - 2, 7]] : []), ...(GIO[y] ? [['Giỗ Tổ Hùng Vương', day(y, ...GIO[y])]] : []), ['Ngày Giải phóng miền Nam', day(y, 4, 30)], ['Quốc tế Lao động', day(y, 5, 1)], ...(y > 2026 ? [['Ngày Thương binh, Liệt sĩ', day(y, 7, 27)]] : []), ['Quốc khánh', day(y, 9, 1), 3], ['Ngày Văn hóa Việt Nam', day(y, 11, 24)]].map(([n, d, k = 1]) => ({ n, d, k }));
export function holiday(now = time()) { const d = Math.floor((now + VN) / DAY), y = new Date(now + VN).getUTCFullYear(); return list(y).find(q => d >= q.d && d < q.d + q.k) || null; }
export function nextHoliday(now = time()) { const d = Math.floor((now + VN) / DAY), y = new Date(now + VN).getUTCFullYear(), q = [...list(y), ...list(y + 1)].find(q => q.d > d), t = new Date(q.d * DAY); return { ...q, in: q.d - d, at: `${t.getUTCDate()}/${t.getUTCMonth() + 1}` }; }

// ---------- one flag on a slanted pole; x sideways, z away from the wall ----------
let geo, mat;
function kit() {
  if (geo) return; const c = document.createElement('canvas'); c.width = 160; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#da251d'; g.fillRect(0, 0, 144, 96); g.fillStyle = '#e9dfc4'; g.fillRect(144, 0, 16, 96); g.fillStyle = '#ffdd00'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 29 * .382 : 29, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](72 + Math.cos(a) * r, 48 + Math.sin(a) * r); } g.fill(); // field 144 x 96, star a fifth of its length
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const P = [], U = [], F = [], I = [], S = Math.SQRT1_2, L = 2.1, pole = 5, quad = (a, b, c2, d) => { I.push(a, b, c2, a, c2, d); }; for (const h of [0, L]) for (let i = 0; i < pole; i++) { const a = i / pole * 6.283, r = .02, x = Math.cos(a) * r, y = Math.sin(a) * r; P.push(x, h * S + y * S, h * S - y * S); U.push(.96, .5); F.push(0); } for (let i = 0; i < pole; i++) quad(i, (i + 1) % pole, pole + (i + 1) % pole, pole + i);
  const n = 8, m = 3, o = P.length / 3, H = .74, W = 1.11; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, s = L - .04 - H * (1 - v); P.push(-u * W * .93, s * S - u * W * .3, s * S + u * W * .16); U.push(u * .9, v); F.push(u); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i; quad(a, a + 1, a + n + 2, a + n + 1); }
  geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('fly', new THREE.Float32BufferAttribute(F, 1)); geo.setIndex(I); geo.computeVertexNormals();
  mat = new THREE.MeshLambertMaterial({ map: t, side: 2, emissive: '#3a0a06', emissiveIntensity: .5 }); mat.onBeforeCompile = s => { s.uniforms.airT = AIR.t; s.uniforms.wind = AIR.wind; s.vertexShader = 'attribute float fly;uniform float airT,wind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float q=airT*(3.+wind*5.)+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.z+=sin(q-fly*5.)*fly*(.07+.12*wind);transformed.y+=(sin(q*.8-fly*4.)*.05+wind*.25)*fly; }`); };
}
export function flagKit() { kit(); return mat; } // the same waving cloth for flags that people carry
export function hang(W, ch) { // put out this block's flags, if it is a day for them
  if (!W.flags || !ch.flags?.length || ch.mFlag) return; kit(); ch.mFlag = W.instance(ch, geo, ch.flags, 190, false, mat);
}
export function setFlags(W, on) {
  if (!!W.flags === !!on) return; W.flags = !!on; for (const ch of W.chunks.values()) { if (on) { if (ch.stage === 2) hang(W, ch); } else if (ch.mFlag) { ch.inst = ch.inst.filter(q => q.o !== ch.mFlag); W.free(ch.mFlag); ch.mFlag = null; } }
}
export class Holidays {
  constructor(A) { this.A = A; this.t = 0; this.show = false; this.told = ''; }
  tick(dt) { // asks the calendar twice a minute, so that midnight is not missed
    if ((this.t -= dt) > 0) return; this.t = 5; const h = holiday(), A = this.A; setFlags(A.G.world, !!h || this.show || !!this.party); if (h && this.told !== h.n && A.G.mode === 'play' && !A.G.room) { this.told = h.n; A.toast(`Hôm nay là ${h.n}. Nhà nhà treo cờ`); }
  }
  toggle() { const A = this.A, h = holiday(); if (h) { A.toast(`Hôm nay là ${h.n}, cờ đang treo khắp phố`); return; } this.show = !this.show; this.t = 0; this.tick(0); A.toast(this.show ? 'Phố xá đã treo cờ như ngày lễ' : 'Đã cất cờ, phố như ngày thường'); }
  row() { const h = holiday(), n = nextHoliday(); return h ? [`Hôm nay: ${h.n}`, 'Nhà nhà đang treo cờ'] : [this.show ? 'Cất cờ' : 'Xem phố treo cờ ngày lễ', `Tự treo vào ngày lễ. Gần nhất: ${n.n}, ${n.at}${n.in === 1 ? ', ngày mai' : `, còn ${n.in} ngày`}`]; }
}
