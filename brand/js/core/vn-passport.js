// Unified Vietnamese Core Passport System: multi-section tabs, custom geometric ink stamps,
// rank progression, proximity stamping, in-game cash rewards, and exportable passport page image.
// Stamps are keepsakes in the game only — never exchanged for real-world vouchers or prizes.
import { tags } from '../nhan.js';
import { Out, esc, slug, wrap, fit, INK, CREAM, GOLD, HEAD, BODY } from '../out.js';
import { signOf, sign, path } from '../dau.js';
import { hasPremium } from './storage.js';

const S = 240;
const DEFAULT_PAY = 20000;
const DEFAULT_BONUS = 100000;

const fmtDay = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const hashStr = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// 4 canonical Vietnamese Passport sub-sections (standardized from Vũng Tàu for ALL localities)
export const STANDARD_STAMP_SHAPES = {
  ditich: 'octagon',
  canh: 'circle',
  chua: 'scallop',
  choi: 'roundRect',
};

export const buildStandardPages = (matchers = {}) => [
  ['ditich', 'Di tích lịch sử', '#9c3f1c', 'ditich', matchers.ditich || (p => p.c === 'ditich'), 'octagon'],
  ['canh', 'Danh lam thắng cảnh', '#0b6a78', 'bien', matchers.canh || (p => p.c === 'canh' || p.c === 'bien'), 'circle'],
  ['chua', 'Chùa, đình, nhà thờ', '#7a2f7a', 'chua', matchers.chua || (p => p.c === 'chua'), 'scallop'],
  ['choi', 'Điểm du lịch', '#c0261e', 'sao', matchers.choi || (p => p.c === 'choi'), 'roundRect'],
];

export const STANDARD_PASSPORT_PAGES = buildStandardPages();

// Distinct ink stamp border shapes per sub-section
export const STAMP_SHAPES = {
  octagon: (g, r) => {
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4;
      g.lineTo(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06);
    }
  },
  circle: (g, r) => g.arc(0, 0, r, 0, Math.PI * 2),
  scallop: (g, r) => {
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const q = r * (0.97 + 0.045 * Math.cos(a * 12));
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
  },
  roundRect: (g, r) => g.roundRect(-r * 0.98, -r * 0.86, r * 1.96, r * 1.72, r * 0.24),
  diamond: (g, r) => {
    g.moveTo(0, -r * 1.04);
    g.lineTo(r * 1.04, 0);
    g.lineTo(0, r * 1.04);
    g.lineTo(-r * 1.04, 0);
  },
  hexagon: (g, r) => {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      g.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
    }
  },
};

const stampCache = new Map();

export function renderStamp(p, t, { cityLabel = 'VIỆT NAM', color = '#0b6a78', shape = 'circle', iconName = null, topLabel = null } = {}) {
  const key = `${p.id}|${t}|${color}|${shape}|${topLabel || cityLabel}`;
  if (stampCache.has(key)) return stampCache.get(key);

  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const h = hashStr(p.id);
  const R = S * 0.465;

  g.translate(S / 2, S / 2);
  g.rotate(((h % 17) - 8) / 48);
  g.strokeStyle = g.fillStyle = color;
  g.lineJoin = 'round';

  const drawEdge = STAMP_SHAPES[shape] || STAMP_SHAPES.circle;
  const rings = topLabel ? [[1, 4], [0.94, 4], [0.86, 1.6]] : [[1, 6], [0.9, 2]];
  for (const [f, w] of rings) {
    g.beginPath();
    drawEdge(g, R * f);
    g.closePath();
    g.lineWidth = w;
    g.stroke();
  }

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const hdr = (topLabel || cityLabel).toUpperCase();
  g.font = `800 ${topLabel ? 11.5 : 13.5}px ${BODY}`;
  g.fillText(hdr, 0, -R * 0.7);

  const ic = iconName || signOf(p);
  const s = 54 / 24;
  g.save();
  g.translate(-27, -R * 0.6);
  g.scale(s, s);
  try { g.fill(path(ic), 'evenodd'); } catch {}
  g.restore();

  const shortName = String(p.n || '').replace(/,.*$/, '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  let px = 21, L = [shortName];
  do {
    g.font = `800 ${px}px ${BODY}`;
    L = wrap(g, shortName, R * 1.52);
    px--;
  } while ((L.length > 2 || L.some(l => g.measureText(l).width > R * 1.56)) && px > 12);
  L.forEach((l, i) => g.fillText(l, 0, R * 0.15 + (i - (L.length - 1) / 2) * (px + 3)));

  g.font = `700 15px ${BODY}`;
  g.fillText(fmtDay(t), 0, R * 0.6);

  // Weathered ink grain
  g.globalCompositeOperation = 'destination-out';
  let q = h;
  const rnd = () => (q = (q * 1103515245 + 12345) >>> 0) / 4294967296;
  for (let i = 0; i < 420; i++) {
    g.globalAlpha = 0.25 + rnd() * 0.6;
    g.beginPath();
    g.arc((rnd() - 0.5) * S, (rnd() - 0.5) * S, (rnd() ** 3) * 2.6 + 0.4, 0, Math.PI * 2);
    g.fill();
  }
  const f = g.createRadialGradient(((h % 5) - 2) * 26, ((h % 7) - 3) * 18, 10, 0, 0, S * 0.62);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(1, 'rgba(0,0,0,0.34)');
  g.globalAlpha = 1;
  g.fillStyle = f;
  g.fillRect(-S, -S, S * 2, S * 2);

  stampCache.set(key, c);
  return c;
}

const PASS_CSS = `
.vn-pass .see{padding:6px 0}
.vn-pass .hq{align-self:stretch;width:100%;max-width:760px;overflow:auto;display:grid;gap:10px;align-content:start}
.vn-pass .hp{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;background:#12465a;color:#fff6df;border-radius:14px;padding:10px 14px}
.vn-pass .hp canvas{width:64px;height:64px;border-radius:10px;background:#fff6df}
.vn-pass .hp b{display:block;font-size:17px;line-height:1.25}
.vn-pass .hp small{font-size:13.5px}
.vn-pass .hp i{display:block;height:8px;border-radius:4px;background:rgba(255,246,223,.25);margin-top:6px;overflow:hidden}
.vn-pass .hp i::after{content:"";display:block;height:100%;width:var(--w);background:#ffc23d;border-radius:4px}
.vn-pass .htab{display:grid;grid-template-columns:repeat(var(--tabs,4),1fr);gap:6px;position:sticky;top:0;z-index:1;background:var(--cream);padding:2px 0 4px}
.vn-pass .htab button{min-height:56px;padding:5px 4px;border-radius:12px;background:#f6e2b9;font-weight:700;font-size:12.5px;line-height:1.15;display:grid;justify-items:center;align-content:center;gap:2px;color:var(--ink)}
.vn-pass .htab .dau{color:var(--k)}
.vn-pass .htab [aria-pressed=true]{background:var(--k);color:#fff}
.vn-pass .htab [aria-pressed=true] .dau{color:#fff}
.vn-pass .hla{display:grid;grid-template-columns:repeat(auto-fill,minmax(106px,1fr));gap:8px;padding:10px;border-radius:12px;background:#fffaf0;box-shadow:inset 0 0 0 1px #e3d3a9}
.vn-pass .hla button{display:grid;justify-items:center;align-content:center;gap:4px;min-height:124px;padding:6px 4px;border-radius:10px;font-size:12.5px;font-weight:600;line-height:1.2;color:#5a5140;text-align:center}
.vn-pass .hla canvas{width:112px;height:112px;max-width:100%;mix-blend-mode:multiply}
.vn-pass .hla .hno{border:2px dashed #d9c797}
.vn-pass .hla .hno .dau{color:#b9a87c}
.vn-pass .hla .hbeen{border-color:var(--k)}
.vn-pass .hla .hbeen .dau{color:var(--k)}
.vn-pass .hla small{font-size:11.5px;font-weight:600;color:var(--k)}
.vn-pass .hbio{align-self:stretch;width:100%;max-width:640px;overflow:auto;display:grid;gap:10px;align-content:start}
.vn-pass .hbio .htop{display:grid;grid-template-columns:1fr 132px;gap:12px;align-items:center;background:#fffaf0;border-radius:14px;padding:12px;box-shadow:inset 0 0 0 1px #e3d3a9}
.vn-pass .hbio .kind{display:flex;align-items:center;gap:7px;font-weight:700;color:var(--k);font-size:14.5px}
.vn-pass .hbio h3{margin:4px 0;font-size:21px;line-height:1.2}
.vn-pass .hbio .tag{font-size:14px;font-weight:600}
.vn-pass .hbio p{font-size:16px;line-height:1.55}
.vn-pass .hbio .src{font-size:13.5px}
.vn-pass .hbio .src a{color:#1c5fa8;font-weight:600}
.vn-pass .hs{width:132px;height:132px;border-radius:12px;border:2px dashed #d9c797;display:grid;place-items:center;text-align:center;font-size:13px;font-weight:600;color:#6d6552;line-height:1.25;padding:6px}
.vn-pass .hs.hin{border-color:transparent;padding:0}
.vn-pass .hs canvas{width:132px;height:132px;mix-blend-mode:multiply}
.vn-pass .hs.hhit canvas{animation:vn-hit .42s cubic-bezier(.3,0,.2,1)}
@keyframes vn-hit{0%{transform:scale(2.3) rotate(-9deg);opacity:0}55%{transform:scale(.93);opacity:1}100%{transform:none}}
@media(max-width:480px){.vn-pass .htab{grid-template-columns:repeat(2,1fr)}.vn-pass .hbio .htop{grid-template-columns:1fr;justify-items:center;text-align:center}}
@media(prefers-reduced-motion:reduce){.vn-pass .hs.hhit canvas{animation:none}}
`;

export class CorePassport extends Out {
  constructor(A, cfg = {}) {
    const cityName = cfg.cityName || A.cityName || 'Việt Nam';
    const title = cfg.title || `Hộ chiếu ${cityName}`;
    super(A, cfg.domId || 'hochieu', title);
    this.box.classList.add('vn-pass');
    this.cityName = cityName;
    this.stampLabel = (cfg.stampLabel || cityName).toUpperCase();
    this.title = title;
    this.pages = cfg.pages || []; // [key, label, hue, icon, matchFn, shape?]
    this.stories = cfg.stories || {};
    this.pay = cfg.pay ?? DEFAULT_PAY;
    this.bonus = cfg.bonus ?? DEFAULT_BONUS;
    this.nationalTest = cfg.nationalTest || (() => false);
    this.onStamp = cfg.onStamp || null;
    this.isPremium = cfg.isPremium || (() => hasPremium(A.store));
    this.stampShapes = cfg.stampShapes || {
      ditich: 'octagon',
      canh: 'circle',
      chua: 'scallop',
      choi: 'roundRect',
    };

    // Map each place to its passport sub-section tab
    this.pageMap = new Map();
    const allPlaces = cfg.places || A.places || [];
    this.book = allPlaces.filter(p => {
      if (p.school) return false;
      const g = this.pages.find(q => q[4](p));
      if (g) this.pageMap.set(p.id, g);
      return !!g;
    });

    this.ranks = cfg.ranks || [
      [0, 'Khách mới tới'],
      [Math.min(5, Math.max(1, this.book.length)), 'Khách quen'],
      [Math.min(15, Math.max(2, this.book.length)), 'Thổ địa tập sự'],
      [Math.min(30, Math.max(3, this.book.length)), `Rành ${cityName}`],
      [this.book.length, `Thuộc lòng ${cityName}`],
    ];

    this.d = A.store?.get('hochieu', {}) || {};
    if (typeof this.d !== 'object' || Array.isArray(this.d)) this.d = {};
    for (const k in this.d) if (!this.pageMap.has(k)) delete this.d[k];
    this.pg = this.pages[0]?.[0] || '';

    if (!document.getElementById('vn-pass-css')) {
      const s = document.createElement('style');
      s.id = 'vn-pass-css';
      s.textContent = PASS_CSS;
      document.head.append(s);
    }
  }

  rank(n) {
    return this.ranks.filter(r => n >= r[0]).at(-1)?.[1] || this.ranks[0]?.[1] || 'Khách mới tới';
  }

  has(id) {
    return !!this.d[id];
  }

  inBook(id) {
    return this.pageMap.has(id);
  }

  count(k) {
    return this.book.filter(p => this.d[p.id] && (!k || this.pageMap.get(p.id)[0] === k)).length;
  }

  stampFor(p, t) {
    const g = this.pageMap.get(p.id);
    if (!g) return renderStamp(p, t, { cityLabel: this.stampLabel });
    const [k, , hue] = g;
    const isTop = this.nationalTest(p);
    return renderStamp(p, t, {
      cityLabel: this.stampLabel,
      color: hue,
      shape: g[5] || this.stampShapes[k] || 'circle',
      iconName: signOf(p),
      topLabel: isTop ? 'DI TÍCH QUỐC GIA' : null,
    });
  }

  dist(p) {
    const m = this.A.me, a = p.at;
    const D = (x, z) => Math.hypot(x - m.x, z - m.z);
    let d = p.spot ? 1e9 : D(p.x, p.z) - Math.min(30, (p.r || 18) * 0.4);
    if (a) {
      d = Math.min(d, D(a[0], a[1]));
      if (a[6] != null) d = Math.min(d, D(a[6], a[7]));
    } else {
      d = Math.min(d, D(p.x, p.z));
    }
    return d;
  }

  near() {
    let b = null, bd = 22;
    for (const p of this.book) {
      if (Math.abs(p.x - this.A.me.x) > 260 || Math.abs(p.z - this.A.me.z) > 260) continue;
      const d = this.dist(p) + (this.d[p.id] ? 8 : 0);
      if (d < bd) { bd = d; b = p; }
    }
    return b;
  }

  offer() {
    if (this.A.G?.room) return null;
    const p = this.near();
    return p && !this.d[p.id] ? { n: `Đóng dấu hộ chiếu · ${p.n}`, go: () => this.read(p) } : null;
  }

  tick(dt, me) {
    // Auto-mark visited when passing within landmark radius
    const vis = this.A.G?.visited;
    if (!vis || !me) return;
    for (const p of this.book) {
      if (vis.has(p.id)) continue;
      if (Math.hypot(p.x - me.x, p.z - me.z) < Math.max(24, (p.r || 20) * 0.7)) {
        vis.add(p.id);
        this.A.store?.set('visited', [...vis]);
      }
    }
  }

  open() {
    this.at = null;
    this.solo = false;
    this.show();
    this.draw();
  }

  draw() {
    const n = this.count(), N = this.book.length;
    const active = this.pages.find(q => q[0] === this.pg) || this.pages[0];
    if (!active) return;
    const [k, name, hue] = active;
    const L = this.book.filter(p => this.pageMap.get(p.id)[0] === k);
    const next = this.ranks.find(r => r[0] > n);
    const y = this.box.querySelector('.hq')?.scrollTop || 0;
    const vis = this.A.G?.visited || new Set();

    this.page(
      this.title,
      `<div class="hq" style="--k:${hue};--tabs:${Math.min(4, this.pages.length)}">
        <div class="hp">
          <canvas width="128" height="128"></canvas>
          <span>
            <b>${esc(this.A.mine.name || 'Khách')}</b>
            <small>${this.rank(n)}, ${n}/${N} dấu${next ? `. Còn ${next[0] - n} dấu nữa là “${next[1]}”` : ' — Đã hoàn thành!'}</small>
            <i style="--w:${N ? (n / N) * 100 : 0}%"></i>
          </span>
        </div>
        <div class="htab" role="group" aria-label="Phân hệ hộ chiếu">
          ${this.pages.map(q => {
            const subTotal = this.book.filter(p => this.pageMap.get(p.id)[0] === q[0]).length;
            return `<button type="button" data-k="pg" data-v="${q[0]}" aria-pressed="${q[0] === k}" style="--k:${q[2]}">${sign(q[3], 20)}${esc(q[1])}<span>${this.count(q[0])}/${subTotal}</span></button>`;
          }).join('')}
        </div>
        <div class="hla">
          ${L.map(p => this.d[p.id]
            ? `<button type="button" data-k="read" data-v="${p.id}" aria-label="${esc(p.n)}, đã đóng dấu"><canvas width="${S}" height="${S}" data-id="${p.id}"></canvas></button>`
            : `<button type="button" class="hno${vis.has(p.id) ? ' hbeen' : ''}" data-k="read" data-v="${p.id}">${sign(signOf(p), 26)}${esc(p.n)}${vis.has(p.id) ? '<small>Đã ghé, chưa đóng dấu</small>' : ''}</button>`
          ).join('')}
        </div>
      </div>`,
      `<p>Đi tới địa danh, bấm “Đóng dấu hộ chiếu”. Chọn từng ô để xem thông tin. Dấu chỉ để lưu kỷ niệm trong game.</p>${this.count(k) ? '<div class="r"><button type="button" class="go" data-k="pic">Làm ảnh trang này</button></div>' : ''}`,
      true
    );

    this.box.querySelectorAll('.hla canvas').forEach(c => {
      const pl = this.book.find(p => p.id === c.dataset.id);
      if (pl) c.getContext('2d').drawImage(this.stampFor(pl, this.d[pl.id]), 0, 0);
    });
    const faceCanvas = this.box.querySelector('.hp canvas');
    if (faceCanvas && this.A.face) {
      try { this.A.face(faceCanvas, this.A.mine.look, 'vui'); } catch {}
    }
    const hq = this.box.querySelector('.hq');
    if (hq) hq.scrollTop = y;
  }

  read(p, hit) {
    if (!p) return;
    if (this.box.hidden) { this.show(); this.solo = true; }
    this.at = p;
    const I = this.stories[p.id] || {};
    const [, name, hue] = this.pageMap.get(p.id) || this.pages[0];
    const t = this.d[p.id];
    const here = !this.A.G?.room && this.dist(p) < 26;
    const facts = [I.hang, I.nam && (/^\d{4}$/.test(I.nam) ? 'Năm ' : 'Xây ') + I.nam].filter(Boolean).join('. ');
    const paras = I.doan || (I.text ? [I.text] : [p.t || p.sub || '']);
    const sources = I.nguon?.length
      ? I.nguon.map(([n, u]) => /^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n)).join(', ')
      : (I.src ? esc(I.src) : '');

    this.page(
      name,
      `<div class="hbio" style="--k:${hue}">
        <div class="htop">
          <div>
            <div class="kind">${sign(signOf(p))}${esc(name)}</div>
            <h3>${esc(p.n)}</h3>
            ${facts ? `<div class="tag">${esc(facts)}</div>` : ''}
          </div>
          <div class="hs${t ? ' hin' : ''}${hit ? ' hhit' : ''}">
            ${t ? `<canvas width="${S}" height="${S}" role="img" aria-label="Dấu ngày ${fmtDay(t)}"></canvas>` : here ? 'Sẵn sàng đóng dấu' : 'Tới nơi mới đóng dấu được'}
          </div>
        </div>
        ${paras.filter(Boolean).map(q => `<p>${esc(q)}</p>`).join('')}
        ${sources ? `<div class="src">Nguồn: ${sources}</div>` : ''}
      </div>`,
      `${hit ? `<p role="status">${esc(hit)}</p>` : ''}<div class="r">${!t && here ? '<button type="button" class="go" data-k="ink">Đóng dấu</button>' : ''}${!here ? '<button type="button" class="go" data-k="way">Chỉ đường tới đây</button>' : ''}${!here && this.isPremium() ? '<button type="button" data-k="jump">Đến ngay</button>' : ''}<button type="button" data-k="book">Xem cả cuốn</button></div>`,
      true
    );

    if (t) {
      const c = this.box.querySelector('.hs canvas');
      if (c) c.getContext('2d').drawImage(this.stampFor(p, t), 0, 0);
    }
  }

  ink() {
    const p = this.at, A = this.A;
    if (!p || this.d[p.id] || this.dist(p) >= 26) return;
    this.d[p.id] = Date.now();
    A.store?.set('hochieu', this.d);
    if (A.G?.visited) {
      A.G.visited.add(p.id);
      A.store?.set('visited', [...A.G.visited]);
    }
    this.pg = this.pageMap.get(p.id)[0];
    const n = this.count();
    const up = this.ranks.find(r => r[0] === n);
    const subTotal = this.book.filter(q => this.pageMap.get(q.id)[0] === this.pg).length;
    const full = this.count(this.pg) === subTotal;
    const won = this.pay + (up || full ? this.bonus : 0);
    A.kit?.()?.pay?.(won, `Đóng dấu hộ chiếu: ${p.n}`);
    A.sound?.thud?.(0.7);
    setTimeout(() => A.sound?.chime?.(), 260);
    this.onStamp?.(p, n);
    const pgLabel = this.pageMap.get(p.id)[1];
    this.read(
      p,
      `Dấu thứ ${n}/${this.book.length}. ${up ? `Bạn lên hạng “${up[1]}”. ` : ''}${full ? `Đủ dấu phân hệ ${pgLabel}! ` : ''}Thưởng ${won.toLocaleString('vi-VN')} đ trong game.`
    );
  }

  tap(k, v) {
    if (k === 'x') {
      if (this.at && !this.solo) { this.at = null; this.draw(); }
      else this.shut();
    } else if (k === 'pg') {
      this.pg = v;
      this.draw();
    } else if (k === 'read') {
      this.read(this.book.find(p => p.id === v));
    } else if (k === 'ink') {
      this.ink();
    } else if (k === 'book') {
      if (this.at) this.pg = this.pageMap.get(this.at.id)[0];
      this.at = null;
      this.solo = false;
      this.draw();
    } else if (k === 'way') {
      const p = this.at, a = p?.at;
      this.shut();
      if (p) this.A.setRoute?.({ x: a?.[6] ?? p.x, z: a?.[7] ?? p.z, n: p.n });
    } else if (k === 'jump') {
      const p = this.at;
      if (p && this.isPremium()) {
        this.shut();
        this.A.goTo?.(p.x, p.z, p.a || 0);
      }
    } else if (k === 'pic') {
      this.pic();
    } else if (k === 'share') {
      this.share();
    } else if (k === 'save') {
      this.save();
    }
  }

  shut() {
    this.solo = false;
    this.at = null;
    super.shut();
  }

  async pic() {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const W = c.width = 1080, H = c.height = 1350;
    const [k, name, hue] = this.pages.find(q => q[0] === this.pg) || this.pages[0];
    const L = this.book.filter(p => this.d[p.id] && this.pageMap.get(p.id)[0] === k);
    const n = this.count();

    await Promise.race([
      Promise.all([
        document.fonts?.load('40px "Dela Gothic One"', name),
        document.fonts?.load('700 40px "Be Vietnam Pro"', name),
      ]),
      new Promise(r => setTimeout(r, 1500)),
    ]).catch(() => {});

    const faceC = document.createElement('canvas');
    faceC.width = faceC.height = 220;
    if (this.A.face) {
      await Promise.race([this.A.face(faceC, this.A.mine.look, 'vui'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    }

    g.fillStyle = '#12465a';
    g.fillRect(0, 0, W, H);
    g.fillStyle = CREAM;
    g.beginPath();
    g.roundRect(40, 40, W - 80, H - 180, 34);
    g.fill();

    g.save();
    g.clip();
    g.strokeStyle = hue;
    g.globalAlpha = 0.08;
    g.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      for (let x = 40; x <= W - 40; x += 12) g.lineTo(x, 250 + i * 42 + Math.sin(x / 74 + i * 0.7) * 16);
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 1;

    g.save();
    g.beginPath();
    g.roundRect(80, 80, 170, 170, 24);
    g.fillStyle = '#f6e2b9';
    g.fill();
    g.clip();
    g.drawImage(faceC, 80, 80, 170, 170);
    g.restore();

    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = hue;
    fit(g, name, 280, 136, W - 360, 50, HEAD);
    g.fillStyle = INK;
    fit(g, this.A.mine.name || 'Khách', 280, 190, W - 360, 38, '"Be Vietnam Pro",system-ui,sans-serif');
    g.font = `600 30px ${BODY}`;
    g.fillText(`${this.rank(n)}, ${n}/${this.book.length} dấu`, 280, 236);

    const cols = L.length <= 4 ? 2 : L.length <= 9 ? 3 : 4;
    const rows = Math.ceil(L.length / cols);
    const bw = (W - 140) / cols;
    const bh = Math.min(bw, (H - 460) / Math.max(rows, 1));
    const y0 = 280 + ((H - 460) - bh * rows) / 2;

    g.globalCompositeOperation = 'multiply';
    L.forEach((p, i) => {
      const s = Math.min(bw, bh) * 1.02;
      const inRow = Math.min(cols, L.length - ((i / cols) | 0) * cols);
      const x = W / 2 + ((i % cols) - (inRow - 1) / 2) * bw;
      g.drawImage(this.stampFor(p, this.d[p.id]), x - s / 2, y0 + ((i / cols) | 0) * bh + (bh - s) / 2, s, s);
    });
    g.globalCompositeOperation = 'source-over';

    g.fillStyle = GOLD;
    g.textAlign = 'center';
    g.font = `44px ${HEAD}`;
    g.fillText(this.title, W / 2, H - 78);
    g.fillStyle = CREAM;
    g.font = `600 28px ${BODY}`;
    const last = [...L].sort((a, b) => this.d[b.id] - this.d[a.id]).slice(0, 3);
    fit(g, `Nước mình đẹp lắm  ${tags(last).slice(0, 4).join(' ')}`, W / 2, H - 34, W - 80, 28, BODY);

    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
    if (!b || this.box.hidden) return;
    this.give(b, `${slug(this.title + ' ' + name)}.jpg`, `${this.title} của mình: ${n}/${this.book.length} dấu.`, last);
    this.page(
      'Trang hộ chiếu của bạn',
      `<img alt="Trang ${esc(name)} với ${L.length} dấu" src="${this.out.url}">`,
      `<p>${this.hold('ảnh')}</p><div class="r">${this.buttons()}<button type="button" data-k="book">Về cuốn hộ chiếu</button></div>`
    );
  }
}
