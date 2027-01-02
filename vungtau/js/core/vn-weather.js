// Unified Vietnamese Core Time & Weather System.
// - Single server-synced clock (gio.js) shared by ALL players across ALL localities.
// - Deterministic 4-minute weather cycle driven by each locality's real monthly rainy days (CityProfile.climate).
// - Temperature strictly follows each locality's configured monthly range [lo, hi] °C (no hardcoded per-mood temps).
// - Supports 3-minute private photo scenes ("Cảnh riêng") with automatic smooth return to shared city time.
import * as THREE from 'three';
import { AIR } from '../air.js';
import { now as serverNow, gameTime, skyAt, until, minutes, MINUTES } from '../gio.js';
import { getCityProfile, tempAt, mountAirChip } from '../city-profile.js';
import { icon } from '../icons.js';
import { RainGear } from './vn-raingear.js';
import { Storm } from '../dong.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const formatClock = h => {
  const m = Math.floor((((h % 24) + 24) % 24) * 12) * 5;
  return `${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export const WEATHER_KINDS = {
  nang: { n: 'Nắng', cloud: 0.05, rain: 0, wind: 0.16 },
  may: { n: 'Nhiều mây', cloud: 0.62, rain: 0, wind: 0.32 },
  mua: { n: 'Mưa', cloud: 0.86, rain: 0.58, wind: 0.42 },
  bao: { n: 'Bão', cloud: 1.0, rain: 1.0, wind: 0.95 },
};

export const TIME_PRESETS = [
  ['sang', 'Sáng sớm', 6.2],
  ['trua', 'Trưa', 12.0],
  ['chieu', 'Chiều', 15.8],
  ['hoang', 'Hoàng hôn', 17.5],
  ['dem', 'Đêm', 20.8],
];

const NEWS = {
  nang: 'Trời hửng nắng rồi',
  may: 'Mây kéo tới',
  mua: 'Trời đổ mưa',
  bao: 'Mưa dông mạnh, có sấm chớp. Đường trơn, chạy xe chậm thôi',
};

const SAY = {
  bao: ['Sấm to quá, vô mái hiên đứng đỡ đi!', 'Mưa dông vầy thôi khỏi chạy xe nha.', 'Gió giật dữ ta, coi chừng bay nón!'],
  mua: ['Mưa vầy làm ly gì nóng nóng là hết sẩy.', 'Quên áo mưa nữa rồi, khổ ghê.', 'Mưa chút xíu cho mát, lát tạnh liền à.'],
  dem: ['Tối rồi, kiếm gì ăn không?', 'Đêm nay trời đẹp ha.'],
  nang: ['Trời đẹp vầy mà ở nhà thì uổng.', 'Nắng lên rồi, phơi đồ lẹ thôi!'],
};

const OWN_SEC = 180; // 3-minute private photo scene

// Returns real Vietnam month index (0..11, UTC+7)
export const vnMonth = (ms = serverNow()) => new Date(ms + 252e5).getUTCMonth();

// Returns { lo, hi, rainyDays, month } for the given CityProfile & month index
export function tempRangeOf(profile, monthIdx = vnMonth()) {
  const p = profile || getCityProfile('vungtau');
  const months = p?.climate?.months || getCityProfile('vungtau').climate.months;
  const m = ((monthIdx % 12) + 12) % 12;
  const [hi, lo, rainyDays] = months[m];
  return { lo, hi, rainyDays, month: m };
}

// Synchronized deterministic temperature (°C) clamped cleanly to locality's monthly range [lo, hi]
export function tempForLocality(profile, hour, monthIdx = vnMonth(), rain = 0, cloud = 0) {
  const { lo, hi } = tempRangeOf(profile, monthIdx);
  const raw = tempAt(profile, hour, monthIdx, rain, cloud);
  return Math.max(lo, Math.min(hi, Math.round(raw)));
}

// Instant synchronized weather snapshot for any locality at timestamp ms
export function weatherAt(ms, profile, monthIdx = vnMonth(ms)) {
  const q = gameTime(ms);
  const range = tempRangeOf(profile, monthIdx);
  const kind = skyAt(ms, range.rainyDays);
  const spec = WEATHER_KINDS[kind] || WEATHER_KINDS.nang;
  const temp = tempForLocality(profile, q.h, monthIdx, spec.rain, spec.cloud);
  return { h: q.h, day: q.day, kind, spec, temp, range };
}

// Sky keyframes by sun elevation sin(e) — legible twilight & natural highland/coastal hues
const SKY_KEYS = [
  [-0.25, '#3b537d', '#3e4858', 1.38, '#a6c0e8', 1.65, '#2b3b52', '#1b2b44', '#465b78'],
  [-0.08, '#6c79a8', '#5c5264', 1.42, '#b0c5ea', 1.25, '#465570', '#2b3f63', '#637697'],
  [0.0,   '#c29ca8', '#8d7160', 1.40, '#ffaa6b', 2.1,  '#c8a196', '#4a6088', '#d9ae95'],
  [0.12,  '#b8c9e6', '#8d9676', 1.35, '#ffc98d', 3.4,  '#d9e2e6', '#5882b4', '#d4e2ea'],
  [0.35,  '#a9ccf6', '#8fa478', 1.38, '#ffe6bd', 4.1,  '#d3e6ec', '#3e84c4', '#cfe6f4'],
  [0.85,  '#b8d8ff', '#9ab082', 1.45, '#fff3dc', 4.4,  '#d6ebf0', '#2f78be', '#d6ecf7'],
];

const cSky = new THREE.Color(), cGnd = new THREE.Color(), cSun = new THREE.Color(), cFog = new THREE.Color();
const cTop = new THREE.Color(), cMid = new THREE.Color(), cGrey = new THREE.Color('#8d99a6'), cFlash = new THREE.Color('#c8d4f0');

const WEATHER_CSS = `
#troi-core{position:fixed;inset:0;z-index:12;display:grid;place-items:center;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(12,34,42,.66)}
#troi-core[hidden]{display:none}
#troi-core>div{position:relative;width:min(480px,100%);max-height:84vh;overflow:auto;padding:18px;border-radius:18px;background:var(--cream,#fff6df);color:var(--ink,#103a4a);box-shadow:0 12px 36px rgba(0,0,0,.4)}
#troi-core header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
#troi-core h2{margin:0;font:400 22px/1.2 "Dela Gothic One",sans-serif}
#troi-core .x{position:static;min-height:38px;min-width:38px;border-radius:10px;border:0;background:#e5d8bc;color:#18333a;display:grid;place-items:center;cursor:pointer;flex:none}
#troi-core .hero{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;background:#fffdf6;border:1px solid #e3d3a9;border-radius:14px;padding:12px;margin-bottom:10px}
#troi-core .hero b{display:block;font-size:20px;line-height:1.2}
#troi-core .hero small{display:block;font-size:13px;color:#465e66;margin-top:2px}
#troi-core .range{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:3px 9px;border-radius:999px;background:#e8f1f5;color:#12465a;font-size:12px;font-weight:700}
#troi-core p{margin:8px 0;font-size:14px;line-height:1.45}
#troi-core .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#troi-core .row button{min-height:38px;padding:0 12px;border-radius:10px;border:0;background:#f2e2be;color:#18333a;font-weight:700;font-size:13px;cursor:pointer}
#troi-core .row button[aria-pressed=true]{background:#1c5fa8;color:#fff}
#troi-core .foot{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
#troi-core .foot button{min-height:40px;padding:0 16px;border-radius:10px;border:0;font-weight:700;font-size:14px;cursor:pointer;background:#1c5fa8;color:#fff}
#troi-core .foot button.alt{background:#e5d8bc;color:#18333a}
`;

export class CoreWeather {
  constructor(A, { profile, sun, hemi, scene, world, rainLines, onTemp }) {
    this.A = A;
    this.profile = profile || getCityProfile(A.cityId || 'vungtau');
    this.sun = sun;
    this.hemi = hemi;
    this.scene = scene;
    this.W = world;
    this.rainLines = rainLines || null;
    this.onTemp = onTemp || null;

    this.month = vnMonth();
    const snap = weatherAt(serverNow(), this.profile, this.month);
    this._h = snap.h;
    this.day = snap.day;
    this.kind = snap.kind;
    this.set = '';
    this.own = 0;
    this.slip = 0;
    this.stay = false;
    this.now = { ...snap.spec };
    this.wet = this.now.rain > 0.1 ? 0.65 : 0;
    this._txt = '';
    this._ic = '';
    this._ui = null;
    this._dlg = null;

    this.kindLabel = id => {
      const k = WEATHER_KINDS[id];
      if (!k) return 'Nắng';
      if (id === 'mua' && this.profile?.climate?.rainKind === 'drizzle') return 'Mưa phùn';
      if (id === 'bao' && this.profile?.climate?.rainKind === 'drizzle') return 'Mưa dông';
      return k.n;
    };

    this.coarse = matchMedia('(pointer: coarse)').matches;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.noFlash = !!A.store?.get?.('noflash', false);
    this.fl = 0; // light of the last lightning, fading
    this.thunder = this.scene && this.A.camera ? new Storm(this.A, this) : null;

    this.airChip = mountAirChip(() => this.open());
    this.rainGear = this.scene && this.A ? new RainGear(this.scene, this.A) : null;
    this.applyLighting();
    this._syncChip();
  }

  get h() { return this._h; }
  set h(v) {
    this.solo(OWN_SEC);
    this._h = ((v % 24) + 24) % 24;
  }

  get range() {
    return tempRangeOf(this.profile, this.month);
  }

  get degrees() {
    return tempForLocality(this.profile, this._h, this.month, this.now.rain, this.now.cloud);
  }

  get clock() {
    return formatClock(this._h);
  }

  get dark() {
    return AIR.night?.value ?? 0;
  }

  get rain() {
    return this.now.rain;
  }

  // How thundery it is: a highland drizzle never thunders, only the heavy downpour does.
  get rage() {
    const r = this.now.rain;
    return this.profile?.climate?.rainKind === 'drizzle' && r < 0.75 ? 0 : r;
  }

  get gust() {
    return Math.max(0, this.now.wind * (this.thunder?.gust ?? 1));
  }

  get wind() {
    return this.now.wind;
  }

  get kindNow() {
    const k = this.set || this.kind;
    return k === 'nang' && this.dark > 0.5 ? 'dem' : k;
  }

  get word() {
    if (this.kindNow === 'dem') return 'trời quang';
    return this.kindLabel(this.set || this.kind).toLowerCase();
  }

  // What people in the street say about the sky, now and then (people.js asks).
  line() {
    const k = this.now.rain > 0.75 ? 'bao' : this.now.rain > 0.25 ? 'mua' : this.dark > 0.6 ? 'dem' : this.now.cloud < 0.3 ? 'nang' : null;
    const L = k && SAY[k];
    return L && Math.random() < 0.45 ? L[(Math.random() * L.length) | 0] : null;
  }

  solo(sec = OWN_SEC) {
    this.own = sec;
    this.slip = 0;
  }

  light() { this.applyLighting(); }
  back() {
    if (!this.own) return;
    this.own = 0;
    this.set = '';
    this.stay = false;
    const q = gameTime();
    this.slip = (((this._h - q.h) + 36) % 24) - 12;
    this.day = q.day;
    this.month = vnMonth();
    this.kind = skyAt(serverNow(), this.range.rainyDays);
    this.applyLighting();
    this._syncChip();
    this.A.toast?.(`Về lại giờ chung của cả phố (${formatClock(q.h)})`);
  }

  setNoFlash(v) {
    this.noFlash = !!v;
    if (v) { this.fl = 0; this.thunder?.hush(); }
  }

  // Legacy preset adapter for compatibility with scripts calling sky.setMood(...)
  setMood(id) {
    if (id === 'auto') { this.back(); return; }
    const map = {
      morning: { h: 6.2, k: 'nang' },
      sunny: { h: 12.0, k: 'nang' },
      drizzle: { h: 14.5, k: 'mua' },
      sunset: { h: 17.5, k: 'nang' },
      night: { h: 20.8, k: 'nang' },
    };
    const m = map[id];
    if (!m) return;
    this.solo(OWN_SEC);
    this.stay = true;
    this._h = m.h;
    this.set = this.kind = m.k;
    Object.assign(this.now, WEATHER_KINDS[m.k]);
    this.wet = this.now.rain > 0.1 ? 0.7 : 0;
    this.applyLighting();
    this._syncChip();
  }

  tick(dt) {
    const play = this.A.G?.mode !== 'title' && this.A.G?.mode !== 'menu';
    const ms = serverNow();
    this.month = vnMonth(ms);

    if (this.own) {
      if (play && !this.stay) {
        this._h += dt / (this._h > 6 && this._h < 18 ? 120 : 60);
        if (this._h >= 24) { this._h -= 24; this.day++; }
      }
      if (play && (this.own -= dt) <= 0) {
        this.back();
      }
    } else {
      const q = gameTime(ms);
      this.slip = Math.abs(this.slip) < 0.004 ? 0 : this.slip * Math.exp(-dt * 1.6);
      this._h = (q.h + this.slip + 24) % 24;
      this.day = q.day;
      const k = skyAt(ms, this.range.rainyDays);
      if (k !== this.kind) {
        this.kind = k;
        if (this.A.G?.mode === 'play') {
          const msg = k === 'mua' && this.profile?.climate?.rainKind === 'drizzle'
            ? `Trời bắt đầu mưa phùn ở ${this.profile.name}`
            : NEWS[k];
          if (msg) this.A.toast?.(msg);
        }
      }
    }

    const target = WEATHER_KINDS[this.set || this.kind] || WEATHER_KINDS.nang;
    const e = 1 - Math.exp(-dt / 4.5);
    this.now.cloud += (target.cloud - this.now.cloud) * e;
    this.now.rain += (target.rain - this.now.rain) * e;
    this.now.wind += (target.wind - this.now.wind) * e;
    this.wet = clamp(this.wet + (this.now.rain > 0.12 ? dt * this.now.rain / 14 : -dt / 60));

    this.fl = this.fl < 0.004 ? 0 : this.fl * Math.exp(-dt * 5);
    this.thunder?.tick(dt);
    const inside = !!this.A.G?.room;
    this.A.sound?.weather?.(this.now.rain * (inside ? 0.25 : 1), inside ? 0 : this.gust);

    this.applyLighting();
    this.rainGear?.update(this.now.rain, (this.set || this.kind) === 'bao' ? 1 : 0);
    this._syncChip();
  }

  applyLighting() {
    const a = (this._h - 12) * Math.PI / 12;
    const elev = Math.cos(a) * 0.85;
    const n = this.now;
    const grey = n.cloud * n.cloud;
    const day = smooth(-0.12, 0.18, elev);

    let i = 0;
    while (i < SKY_KEYS.length - 2 && elev > SKY_KEYS[i + 1][0]) i++;
    const A = SKY_KEYS[i], B = SKY_KEYS[i + 1];
    const k = clamp((elev - A[0]) / (B[0] - A[0]));

    cSky.set(A[1]).lerp(new THREE.Color(B[1]), k).lerp(cGrey, grey * 0.65 * day);
    cGnd.set(A[2]).lerp(new THREE.Color(B[2]), k).lerp(cGrey, grey * 0.45 * day);
    cSun.set(A[4]).lerp(new THREE.Color(B[4]), k);
    cFog.set(A[6]).lerp(new THREE.Color(B[6]), k).lerp(cGrey, grey * 0.65 * day);
    cTop.set(A[7]).lerp(new THREE.Color(B[7]), k).lerp(cGrey, grey * 0.6);
    cMid.set(A[8]).lerp(new THREE.Color(B[8]), k).lerp(cGrey, grey * 0.55);
    const gloom = 1 - smooth(0.6, 1, n.rain) * 0.38 * day; // a downpour darkens the whole sky
    for (const c of [cFog, cTop, cMid]) { c.multiplyScalar(gloom); if (this.fl) c.lerp(cFlash, this.fl * 0.55); }

    this.hemi.color.copy(cSky);
    this.hemi.groundColor.copy(cGnd);
    this.hemi.intensity = mix(A[3], B[3], k) * (1 + grey * 0.25 * day - smooth(0.6, 1, n.rain) * 0.3 * day) + this.fl * 2.4;

    this.sun.color.copy(cSun);
    this.sun.intensity = Math.max(0.25, mix(A[5], B[5], k) * (1 - grey * 0.65 * day));

    const fogBase = this.profile?.climate?.fogBase || 0.0012;
    this.scene.fog.color.copy(cFog);
    this.scene.fog.density = clamp(fogBase * (0.72 + n.cloud * 0.55 + n.rain * 0.45 + (1 - day) * 0.2), 0.0005, 0.0038);

    this.W?.sky?.(cTop.getStyle(), cMid.getStyle(), cFog.getStyle());
    if (this.W) {
      this.W.wet = this.wet;
      this.W.lit = 1 - smooth(-0.1, 0.1, elev);
    }

    if (AIR.night) AIR.night.value = 1 - smooth(-0.16, 0.08, elev);
    if (AIR.dusk) AIR.dusk.value = smooth(-0.2, 0, elev) * (1 - smooth(0.05, 0.34, elev));
    if (AIR.cloud) AIR.cloud.value = n.cloud;
    if (AIR.wet) AIR.wet.value = this.wet;
    if (AIR.wind) AIR.wind.value = this.gust;
    if (AIR.rain) AIR.rain.value = n.rain;
    if (AIR.flash) AIR.flash.value = this.fl;
    if (this.rainLines) this.rainLines.visible = n.rain > 0.08 && !this.A.G?.room;
  }

  _syncChip() {
    const deg = this.degrees;
    const s = `${this.clock} ${deg}°${this.own ? ' r' : ''}`;
    if (s !== this._txt || this._ic !== this.kindNow) {
      this._txt = s;
      this._ic = this.kindNow;
      this.airChip?.render?.({
        iconKind: this._ic,
        clock: this.clock,
        degrees: deg,
        own: !!this.own,
        word: this.word,
      });
      this.onTemp?.(deg, this);
    }
  }

  open() {
    this.A.closeSheets?.();
    if (!document.getElementById('troi-core-css')) {
      const st = document.createElement('style');
      st.id = 'troi-core-css';
      st.textContent = WEATHER_CSS;
      document.head.append(st);
    }
    if (!this._dlg) {
      const d = document.createElement('div');
      d.id = 'troi-core';
      d.hidden = true;
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-label', 'Thời tiết và giờ');
      d.onclick = e => {
        if (e.target === d || e.target.closest('.x')) { this.close(); return; }
        const b = e.target.closest('[data-k]');
        if (b) this._tap(b.dataset.k, b.dataset.v);
      };
      document.body.append(d);
      this._dlg = d;
    }
    this.draw();
    this._dlg.hidden = false;
  }

  close() {
    if (this._dlg) this._dlg.hidden = true;
  }

  get isOpen() {
    return !!this._dlg && !this._dlg.hidden;
  }

  draw() {
    if (!this._dlg) return;
    const r = this.range;
    const deg = this.degrees;
    const city = this.profile?.name || 'Việt Nam';
    const curWord = this.word[0].toUpperCase() + this.word.slice(1);
    const curKind = this.set || '';
    this._dlg.innerHTML = `<div>
      <header>
        <h2>Thời tiết ${esc(city)}</h2>
        <button type="button" class="x" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" fill="none"/></svg></button>
      </header>
      <div class="hero">
        <i style="width:48px;height:48px;display:block">${icon('troi')}</i>
        <span>
          <b>${this.clock} · ${deg}°C</b>
          <small>${esc(curWord)} · Nhiệt độ theo giờ thực, mây, mưa & khí hậu tháng ${r.month + 1}.</small>
          <span class="range">Khoảng nhiệt ${esc(city)} tháng ${r.month + 1}: ${r.lo}°–${r.hi}°C</span>
        </span>
      </div>
      <p>${this.own
        ? `Bạn đang ở <b>cảnh riêng</b> (tự về giờ chung sau ~${Math.max(1, Math.ceil(this.own / 60))} phút). Giờ chung của cả phố là <b>${formatClock(gameTime().h)}</b>.`
        : `Mọi người chơi đang thấy <b>cùng giờ và cùng thời tiết</b>. Một ngày trong game dài khoảng ${MINUTES} phút.`}</p>
      <p>Bình minh sau <b>${minutes(until(5.6, this._h))}</b> · Hoàng hôn sau <b>${minutes(until(17.4, this._h))}</b>.</p>
      <p><b>Cảnh riêng để chụp hình</b> (chỉ trên máy bạn, giữ 3 phút):</p>
      <div class="row">
        ${TIME_PRESETS.map(([id, n]) => `<button type="button" data-k="hour" data-v="${id}">${n}</button>`).join('')}
      </div>
      <div class="row">
        ${Object.keys(WEATHER_KINDS).map(id => `<button type="button" data-k="kind" data-v="${id}" aria-pressed="${id === curKind}">${this.kindLabel(id)}</button>`).join('')}
      </div>
      <div class="foot">
        ${this.own ? '<button type="button" class="alt" data-k="chung">Về giờ chung</button>' : ''}
        <button type="button" data-k="x">Ra phố</button>
      </div>
    </div>`;
  }

  _tap(k, v) {
    if (k === 'x') { this.close(); return; }
    if (k === 'chung') { this.back(); this.draw(); return; }
    if (k === 'hour') {
      const p = TIME_PRESETS.find(q => q[0] === v);
      if (p) { this.h = p[2]; this.stay = true; }
    } else if (k === 'kind') {
      this.solo(OWN_SEC);
      this.stay = true;
      this.set = this.kind = v;
      Object.assign(this.now, WEATHER_KINDS[v]);
      this.wet = this.now.rain > 0.1 ? 0.7 : 0;
    }
    this.applyLighting();
    this._syncChip();
    this.draw();
  }
}
