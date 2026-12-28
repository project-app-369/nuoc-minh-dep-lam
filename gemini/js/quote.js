// "Câu hay": something a passer-by said, turned into a card with the name of the game. Only lines written for the game: never what another player typed.
import { tags } from './nhan.js';
import { Out, esc, slug, wrap, fit, TAG, INK, CREAM, GOLD, HEAD, BODY } from './out.js';
import { portrait } from './person.js';

const INKS = [['#f2692b', '#ffb648'], ['#1f8a8c', '#7fd0c4'], ['#d8342b', '#ff9b6b'], ['#1c5fa8', '#7fc1ea'], ['#7b4a9e', '#d49be0'], ['#23794a', '#a5dc7a']], W = 1080, H = 1350, KEEP = 14;
export class Quote extends Out {
  constructor(A, renderer) {
    super(A, 'cau', 'Câu hay'); this.r = renderer; this.L = []; this.c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const b = this.b = document.createElement('button'); b.type = 'button'; b.id = 'quote'; b.textContent = 'Chia sẻ câu này'; b.hidden = true; b.onclick = () => this.quick(); document.querySelector('#said').after(b); const s = document.createElement('style'); s.textContent = '#quote{margin-top:6px;min-height:36px;padding:0 12px;border-radius:10px;background:#f6e2b9;font-weight:700;font-size:14px}#quote[hidden]{display:none}'; document.head.append(s);
  }
  heard(w, text, talk) { // called for every line a stranger says
    const ok = w && !w.peer && w.look && w.npc && text && text.length > 14; if (talk) { this.b.hidden = !ok; this.now = null; } if (!ok) return; if (this.L[0]?.s === text) { if (talk) this.now = this.L[0]; return; }
    const { mat, ...look } = w.look, q = { s: text, n: w.name || 'Người qua đường', r: (r => r && r[0].toUpperCase() + r.slice(1))(this.A.role(w) || ''), look, m: w.p?.mood || 'vui', p: this.A.here() || 'Vũng Tàu' }; this.L = [q, ...this.L.filter(o => o.s !== text)].slice(0, KEEP); if (talk) this.now = q;
  }
  open() { this.show(); this.list(); }
  list() {
    this.page('Câu hay nghe được', `<div class="list">${this.L.map((q, i) => `<button type="button" class="row" data-k="pick" data-v="${i}"><canvas width="96" height="96"></canvas><span>${esc(q.s)}<small>${esc(q.n)}, ${esc(q.p)}</small></span><span></span></button>`).join('') || '<p>Chưa nghe được câu nào. Đi một vòng, bắt chuyện với người trên phố rồi quay lại đây.</p>'}</div>`, `<p>${this.L.length ? 'Bấm vào một câu để làm thẻ ảnh.' : ''}</p>`, true);
    this.box.querySelectorAll('.row canvas').forEach((c, i) => this.A.face(c, this.L[i].look, this.L[i].m));
  }
  async quick() { const q = this.now; if (!q) return; this.show(); this.solo = true; await this.card(q); if (this.canShare()) this.share(); }
  async card(q) { await this.paint(q); const b = await new Promise(r => this.c.toBlob(r, 'image/jpeg', .92)); if (!b || this.box.hidden) return; this.give(b, `${slug('nuoc minh dep lam ' + q.s)}.jpg`, `"${q.s}"`, q.p); this.page('Thẻ của bạn đây', `<img alt="${esc(q.s)}" src="${this.out.url}">`, `<p>${this.hold('ảnh')}</p><div class="r">${this.buttons()}<button type="button" data-k="${this.solo ? 'x' : 'list'}">${this.solo ? 'Nói chuyện tiếp' : 'Chọn câu khác'}</button></div>`); this.A.sound.blip(880, 0, .08, 'triangle', .1); }
  shut() { this.solo = false; super.shut(); }
  tap(k, v) { if (k === 'x') this.shut(); if (k === 'pick') { this.solo = false; this.card(this.L[+v]); } if (k === 'list') this.list(); if (k === 'share') this.share(); if (k === 'save') this.save(); }
  async paint(q) {
    await Promise.race([Promise.all([document.fonts?.load(`40px "Dela Gothic One"`, q.s), document.fonts?.load('700 40px "Be Vietnam Pro"', q.r)]), new Promise(r => setTimeout(r, 1500))]).catch(() => { }); const g = this.c.getContext('2d'); let h = 0; for (const c of q.s) h = h * 31 + c.codePointAt(0) >>> 0; const [a, b] = INKS[h % INKS.length], S = 560, face = await portrait(this.r, q.look, q.m, S).catch(() => null);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.save(); g.translate(330, 960); for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(1700, -140); g.lineTo(1700, 140); g.fill(); } g.restore(); g.fillStyle = 'rgba(16,58,74,.16)'; for (let y = 0; y < 26; y++) for (let x = 0; x < 43; x++) { const r = 8 * (1 - y / 26); g.beginPath(); g.arc(x * 26 + (y % 2) * 13, y * 22, r, 0, 7); g.fill(); }
    // the words: as large as they fit
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const bw = 960, bh = 610, bx = 60, by = 66; let px = 104, L; do { px -= 3; g.font = `${px}px ${HEAD}`; L = wrap(g, q.s, bw - 110); } while ((L.length * px * 1.3 > bh - 90 || L.some(l => g.measureText(l).width > bw - 110)) && px > 26);
    const bubble = (dx, dy, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(bx + dx, by + dy, bw, bh, 56); g.fill(); g.beginPath(); g.moveTo(330 + dx, by + bh - 6 + dy); g.lineTo(390 + dx, by + bh + 104 + dy); g.lineTo(520 + dx, by + bh - 6 + dy); g.fill(); }; bubble(12, 16, 'rgba(16,58,74,.45)'); bubble(0, 0, CREAM); g.fillStyle = INK; g.font = `${px}px ${HEAD}`; const y0 = by + (bh - L.length * px * 1.3) / 2 + px * 1.02; L.forEach((l, i) => g.fillText(l, bx + 55, y0 + i * px * 1.3));
    // who said it
    const cx = 300, cy = 972, R = 226; g.fillStyle = INK; g.beginPath(); g.arc(cx + 8, cy + 10, R + 12, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(cx, cy, R + 12, 0, 7); g.fill(); if (face) { const t = Object.assign(document.createElement('canvas'), { width: S, height: S }); t.getContext('2d').putImageData(face, 0, 0); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.drawImage(t, cx - R, cy - R, R * 2, R * 2); g.restore(); }
    const tag = (s, y, z, f, bg, fg) => { let p = z; do { g.font = `${p}px ${f}`; p -= 2; } while (g.measureText(s).width > 420 && p > 18); const w = g.measureText(s).width; g.fillStyle = bg; g.fillRect(566, y - z, w + 40, z * 1.44); g.fillStyle = fg; g.fillText(s, 586, y); }; tag(q.n, 930, 58, HEAD, INK, CREAM); if (q.r) { g.font = `600 32px ${BODY}`; const M = wrap(g, q.r, 440).slice(0, 2), w = Math.max(...M.map(l => g.measureText(l).width)); g.fillStyle = CREAM; g.fillRect(566, 974, w + 40, M.length * 42 + 16); g.fillStyle = INK; M.forEach((l, i) => g.fillText(l, 586, 1014 + i * 42)); }
    g.fillStyle = INK; g.fillRect(0, H - 128, W, 128); g.fillStyle = CREAM; fit(g, 'Nước mình đẹp lắm', 50, H - 50, 560, 50, HEAD); g.textAlign = 'right'; g.fillStyle = GOLD; fit(g, tags(q.p).slice(0, 3).join(' '), W - 50, H - 72, 440, 30, BODY); g.fillStyle = CREAM; fit(g, `Nghe được ở ${q.p}`, W - 50, H - 30, 420, 27, BODY); g.textAlign = 'left';
  }
}
