// What lies between the pavement and the front doors: poured concrete, and tiles close to each house. No lawns there.
// The kind of ground travels in the picture's alpha: 1 open ground, .9 concrete, .8 tiles; detail.js draws the joints.
const CONCRETE = ['#aaa49a', '#b1aa9e', '#a39e96'], TILE = ['#b58b74', '#aca69b', '#c9b799', '#9da5a4', '#b9a58f', '#a87866'];
const hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let mask = null;
export function paveYards(g, regions, X, Z, s, r, height) {
  const S = g.canvas.width, m = mask ??= document.createElement('canvas'); if (m.width !== S) m.width = m.height = S; const k = m.getContext('2d'), L = [], far = 24;
  const see = (x, z) => x > X - far - 30 && x < X + r + far + 30 && z > Z - far - 30 && z < Z + r + far + 30;
  for (const e of regions) for (const q of e.by.values()) {
    for (let i = 0; i < q.h.length; i += 6) { const x = q.h[i] / 10, z = q.h[i + 1] / 10; if (see(x, z)) L.push({ x, z, w: q.h[i + 2] / 10, d: q.h[i + 3] / 10, a: q.h[i + 4] / 100 }); }
    for (const b of q.b) if (see(b[4] / 10, b[5] / 10)) L.push({ x: b[4] / 10, z: b[5] / 10, b });
  }
  const paint = (o, wide) => { k.beginPath(); if (o.b) { for (let i = 4; i < o.b.length - 1; i += 2) k[i > 4 ? 'lineTo' : 'moveTo']((o.b[i] / 10 - X) * s, (o.b[i + 1] / 10 - Z) * s); k.closePath(); k.lineWidth = wide * 2 * s; k.stroke(); k.fill(); } else { k.save(); k.translate((o.x - X) * s, (o.z - Z) * s); k.rotate(-o.a); const w = (o.w + wide * 2) * s, d = (o.d + wide * 2) * s; k.fillRect(-w / 2, -d / 2, w, d); k.restore(); } };
  const lay = (alpha, each) => { k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, S, S); k.lineJoin = 'miter'; k.miterLimit = 3; for (const o of L) each(o); g.globalCompositeOperation = 'source-over'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1 - alpha; g.drawImage(m, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  if (!L.length) return; for (const o of L) o.up = height(o.x, o.z) > 22; // houses up the hills keep the slope green round them
  lay(.9, o => { k.fillStyle = k.strokeStyle = CONCRETE[hash(Math.round(o.x / 45), Math.round(o.z / 45)) * 3 | 0]; paint(o, o.up ? 11 : 18); });
  lay(.8, o => { const h = hash(o.x, o.z); if (h < .3) return; k.fillStyle = k.strokeStyle = TILE[h * 97 % 6 | 0]; paint(o, o.up ? 3 : 4.2); });
}
