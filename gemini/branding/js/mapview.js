// The big map and the round one in the corner, drawn from the same street data.
import { PLACES } from './landmarks.js';
import { KINDS } from './spots.js';
import { signOf, mark } from './dau.js';
const HUE = Object.fromEntries(KINDS.map(k => [k[0], k[2]])), LAST = { truong: 0, mua: 1, an: 2 };
const ORDER = [...PLACES].sort((a, b) => (LAST[a.c] ?? 3) - (LAST[b.c] ?? 3)); // what matters most is drawn last, on top
const STYLE = { trunk: ['#f2b544', 3.4], primary: ['#f2b544', 3], secondary: ['#f7d27c', 2.5], tertiary: ['#fbe5ae', 2.1], unclassified: ['#ffffff', 1.5], residential: ['#ffffff', 1.3], living_street: ['#ffffff', 1.1], service: ['#f4ead2', .8], pedestrian: ['#e6d3ac', 1], footway: ['#d9c498', .6], path: ['#d9c498', .6], steps: ['#c9a97a', .7] };
const RANK = ['steps', 'path', 'footway', 'service', 'pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk'], GREEN = { park: '#b9d08b', wood: '#a7c47c', water: '#7fb9c4', beach: '#f3dba4', wetland: '#a9c9a4', golf_course: '#c0d894', cemetery: '#cdd3b0', grass: '#c6d69a', scrub: '#b6cb8c', field: '#d4d9a6' };
export class CityMap {
  constructor(W) {
    this.W = W; const g = W.g, S = 10, w = Math.round((W.x1 - W.x0) / S), h = Math.round((W.z1 - W.z0) / S), c = this.base = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), D = im.data, mix = (a, b, t) => a + (b - a) * t; this.S = S;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = W.raw(W.x0 + (i + .5) * S, W.z0 + (j + .5) * S), k = Math.min(1, Math.max(0, (v + .6) / 1.2)), t = Math.min(1, Math.max(0, (v - 9) / 90)), e = W.raw(W.x0 + (i + 1.8) * S, W.z0 + (j + 1.8) * S), s = v > 9 ? Math.max(-22, Math.min(22, (e - v) * 2.6)) : 0, o = (j * w + i) * 4; D[o] = mix(110, mix(247, 158, t) + s, k); D[o + 1] = mix(178, mix(237, 186, t) + s, k); D[o + 2] = mix(192, mix(214, 120, t) + s, k); D[o + 3] = 255; } q.putImageData(im, 0, 0);
    q.globalAlpha = .75; for (const a of W.mapAreas) { q.beginPath(); for (let i = 1; i < a.length; i += 2) q[i > 1 ? 'lineTo' : 'moveTo']((a[i] - W.x0) / S, (a[i + 1] - W.z0) / S); q.fillStyle = GREEN[a[0]] || '#c6d69a'; q.fill(); }
    this.sorted = [...W.roads].sort((a, b) => RANK.indexOf(a.k) - RANK.indexOf(b.k)); for (const r of this.sorted) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } r.bb = [x0, z0, x1, z1]; }
    this.vt3d = [];
    fetch('../data/vt3d-landmarks.json').then(r => r.ok ? r.json() : []).then(d => { if (Array.isArray(d)) this.vt3d = d; }).catch(() => {});
  }
  // k: pixels per metre; cx, cz: the point in the middle of the picture
  draw(g, w, h, cx, cz, k, o = {}) {
    const W = this.W, X = x => (x - cx) * k + w / 2, Y = z => (z - cz) * k + h / 2, x0 = cx - w / 2 / k, x1 = cx + w / 2 / k, z0 = cz - h / 2 / k, z1 = cz + h / 2 / k; g.fillStyle = '#6eb2c0'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.drawImage(this.base, X(W.x0), Y(W.z0), this.base.width * this.S * k, this.base.height * this.S * k); g.lineCap = g.lineJoin = 'round';
    const see = r => r.bb[2] > x0 && r.bb[0] < x1 && r.bb[3] > z0 && r.bb[1] < z1, min = k < .05 ? 8 : k < .11 ? 7 : k < .3 ? 5 : 0, L = this.sorted.filter(r => RANK.indexOf(r.k) >= min && see(r)), line = P => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); };
    if (!o.mini) { g.strokeStyle = 'rgba(150,110,60,.45)'; for (const r of L) { const m = STYLE[r.k]; if (m[1] < 1) continue; g.lineWidth = Math.max(m[1] * .9, r.w * k) + 1.6; line(r.pts); } } for (const r of L) { const m = STYLE[r.k]; g.strokeStyle = m[0]; g.lineWidth = Math.max(m[1] * (k < .06 ? .55 : .9), r.w * k); line(r.pts); }
    if (o.route) { const P = o.route.P; g.strokeStyle = '#fff'; g.lineWidth = o.mini ? 7 : 9; line(P); g.strokeStyle = '#1f63d0'; g.lineWidth = o.mini ? 4.5 : 6; line(P); g.setLineDash([3, 7]); g.lineWidth = 3; if (o.route.tail) line(o.route.tail); g.setLineDash([]); }
    if (!o.mini && k > .13) { g.font = '500 12px "Be Vietnam Pro",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const used = [], done = new Map(); for (let i = L.length - 1; i >= 0 && used.length < 60; i--) { const r = L[i]; if (!r.n) continue; const m = r.pts.length >> 1, a = r.pts[Math.max(0, m - 1)], b = r.pts[m], px = X((a[0] + b[0]) / 2), py = Y((a[1] + b[1]) / 2), l = g.measureText(r.n).width; if (px < 0 || py < 0 || px > w || py > h || Math.hypot(r.bb[2] - r.bb[0], r.bb[3] - r.bb[1]) * k < l * .8 || used.some(u => Math.abs(u[0] - px) < (u[2] + l) / 2 + 6 && Math.abs(u[1] - py) < 17) || (done.get(r.n) || []).some(u => Math.hypot(u[0] - px, u[1] - py) < 260)) continue; used.push([px, py, l]); (done.get(r.n) || done.set(r.n, []).get(r.n)).push([px, py]); let t = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.abs(t) > Math.PI / 2) t += Math.PI; g.save(); g.translate(px, py); g.rotate(t); g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,250,235,.95)'; g.strokeText(r.n, 0, 0); g.fillStyle = '#5a4526'; g.fillText(r.n, 0, 0); g.restore(); } }
    if (!o.mini && k >= .12 && this.vt3d.length) {
      g.font = '500 11px "Be Vietnam Pro",system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      for (const p of this.vt3d) {
        if (o.kind && p.c !== o.kind) continue;
        const px = X(p.x), py = Y(p.z); if (px < -10 || py < -10 || px > w + 10 || py > h + 10) continue;
        const hue = HUE[p.c] || '#103a4a';
        g.fillStyle = hue; g.globalAlpha = .72; g.beginPath(); g.arc(px, py, k > .28 ? 3.2 : 2.3, 0, 7); g.fill();
        g.lineWidth = 1; g.strokeStyle = '#fff6df'; g.stroke();
        if (k > .32) { g.globalAlpha = .88; g.lineWidth = 3; g.strokeStyle = 'rgba(255,250,235,.9)'; g.strokeText(p.n, px + 5, py); g.fillStyle = '#103a4a'; g.fillText(p.n, px + 5, py); }
      }
      g.globalAlpha = 1;
    }
    const taken = [], names = [], shown = ORDER.filter(p => p.id !== o.pick?.id); if (o.pick?.id) shown.push(PLACES.find(p => p.id === o.pick.id) || o.pick);
    for (const p of shown) { // a badge with the sign of its kind; far out, schools and shops shrink to dots
      const on = o.pick?.id === p.id; if (o.kind && p.c !== o.kind && !on) continue; const px = X(p.x), py = Y(p.z); if (px < -20 || py < -20 || px > w + 20 || py > h + 20) continue; const low = (LAST[p.c] ?? 3) < 3 && !o.kind, far = k < .12, been = !o.mini && o.visited?.has(p.id), hue = HUE[p.c] || { bus: '#1f6fb0', dap: '#2f8f4e', nha: '#d9552b' }[p.kind] || '#103a4a';
      const R = on ? 13 : o.mini ? (low ? 6 : 7.5) : low ? (k < .2 ? 0 : 7.5) : far ? 7 : o.kind || !p.spot ? 11 : 9; if (!R) { g.fillStyle = hue; g.beginPath(); g.arc(px, py, far ? 2.2 : 3.4, 0, 7); g.fill(); g.lineWidth = 1; g.strokeStyle = '#fff'; g.stroke(); continue; }
      mark(g, signOf(p), px, py, R, been ? '#fff6df' : hue, been ? hue : '#fff', been ? hue : '#fff'); if (!o.mini) names.push([p, px, py, R, on, low]); }
    for (const [p, px, py, R, on, low] of names.reverse()) { const small = p.spot && !o.kind; if (!on && k < (low ? .42 : small ? .16 : 0)) continue; g.font = (small ? '600 12px' : '700 13px') + ' "Be Vietnam Pro",system-ui,sans-serif'; const l = g.measureText(p.n).width, right = px + R + 5 + l < w, bx = right ? px + R + 5 : px - R - 5 - l; if (!on && (taken.some(u => bx < u[0] + u[2] + 4 && bx + l > u[0] - 4 && Math.abs(u[1] - py) < 17) || names.some(q => q[0] !== p && q[1] > bx - q[3] && q[1] < bx + l + q[3] && Math.abs(q[2] - py) < q[3] + 5))) continue; taken.push([bx, py, l]); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,250,235,.95)'; g.strokeText(p.n, bx, py); g.fillStyle = '#103a4a'; g.fillText(p.n, bx, py); }
    o.extra?.(g, X, Y, k, o.mini);
    if (o.pin) { const px = X(o.pin.x), py = Y(o.pin.z); g.fillStyle = '#103a4a'; g.beginPath(); g.moveTo(px, py); g.bezierCurveTo(px - 16, py - 20, px - 11, py - 36, px, py - 36); g.bezierCurveTo(px + 11, py - 36, px + 16, py - 20, px, py); g.fill(); g.fillStyle = '#fff6df'; g.beginPath(); g.arc(px, py - 24, 5, 0, 7); g.fill(); }
    for (const p of o.peers || []) { const px = X(p.x), py = Y(p.z); g.fillStyle = '#2f9e62'; g.beginPath(); g.arc(px, py, o.mini ? 4 : 6, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); if (!o.mini) { g.font = '700 12px system-ui'; g.textAlign = 'center'; g.fillStyle = '#103a4a'; g.fillText(p.name, px, py - 13); } }
    for (const p of o.keys || []) { const px = X(p.x), py = Y(p.z), R = o.mini ? 5 : 7; g.save(); g.translate(px, py); g.rotate(.7854); g.fillStyle = '#f2c230'; g.strokeStyle = '#103a4a'; g.lineWidth = 2; g.fillRect(-R / 1.3, -R / 1.3, R * 1.5, R * 1.5); g.strokeRect(-R / 1.3, -R / 1.3, R * 1.5, R * 1.5); g.restore(); }
    if (o.me) { g.save(); g.translate(X(o.me.x), Y(o.me.z)); g.rotate(Math.PI - o.me.a); const q = o.mini ? .85 : 1.15; g.scale(q, q); g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#1f63d0'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
  }
}
