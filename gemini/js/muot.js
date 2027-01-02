// Keeps the game smooth on the device it runs on. Watches the real time between frames and gives way step by step where it is noticed least:
// first the shadow map is redrawn every other frame and the clip buffer rests, then sharpness (pixels) or crowd (processor), at last the light level without sun shadows.
// Goes back up when there is room again. Also holds the hidden measuring panel (five taps on "Cài đặt" in the menu, or ?do=1). Nothing measured leaves the device.
import { devButton } from './core/dev-panel.js';
const SHARP = [1, .87, .76, .66, .6, .52], FOLKS = [1, .8, .6, 1, .7, .5], REACH = [1, .95, .85, .8, .75, .7], MAX = 5; // from FOLKS[3] on the numbers count from the low level
const mid = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0, top = (a, k) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, a.length * k | 0)] : 0;
export class Smooth {
  constructor(A) {
    this.A = A; this.ways = []; this.D = []; this.J = []; this.wait = 3000; this.last = 0; this.n = 0; this.ban = new Map(); this.good = this.poor = this.dull = 0; this.hist = []; this.mins = []; this.min = []; this.slow = 0; A.G.scale = 1;
    const s = A.store.get('muot', ''); if (/^[pc]{0,10}$/.test(s)) this.ways = [...s].slice(0, -1); // start near where this device ended last time, one step up
    // Crash guard: if the previous tab died without firing pagehide (< 10 min ago), start gently in lean mode.
    const prevOpen = +A.store.get('dangmo', 0);
    if (prevOpen && Date.now() - prevOpen < 600000 && A.G.quality === 'auto') {
      this.ways = ['p', 'p', 'p', 'c'];
      this.lean = true;
    }
    const beat = () => A.store.set('dangmo', Date.now());
    beat();
    this.beatId = setInterval(beat, 20000);
    addEventListener('pagehide', () => { clearInterval(this.beatId); A.store.set('dangmo', 0); });
    const clip = A.G.clip; if (clip) { const grab = clip.grab.bind(clip); clip.grab = (c, t) => { if (!this.on() || !this.ways.length || clip.cur) grab(c, t); }; }
    this.beams(); this.apply(); this.panel(); this.mountFps();
  }
  on() { return this.A.G.quality === 'auto'; }
  count(k) { return this.on() ? this.ways.filter(w => w === k).length : 0; }
  // ---------- giving way ----------
  apply() { // brings level, sharpness and crowd in line with the steps taken
    if (this.in) return; const { A } = this, G = A.G, p = this.count('p'), c = this.count('c'); if (this.on()) { const isLowPhone = G.device === 'phone' && (!navigator.deviceMemory || navigator.deviceMemory <= 4); const low = isLowPhone || p > 3 || c > 2, L = A.level(); if (low ? L !== 'low' : L === 'low') { this.in = 1; A.setLevel(low ? 'low' : 'mid'); this.in = 0; } } // setLevel comes back here
    const q = A.LEVEL[A.level()], pr = Math.min(devicePixelRatio || 1, p || c ? A.LEVEL.mid.pr : q.pr) * SHARP[p]; if (Math.abs(A.renderer.getPixelRatio() - pr) > .001) { A.renderer.setPixelRatio(pr); this.wait = Math.max(this.wait, 1200); }
    G.scale = REACH[Math.max(c, p > 3 ? 3 : 0)]; this.folk = c; this.crowd(); if (!p && !c) A.renderer.shadowMap.autoUpdate = true;
  }
  crowd() { const { A } = this, G = A.G, C = G.crowd, q = A.LEVEL[A.level()]; if (!C) return; const f = FOLKS[this.folk], near = this.on() ? [...G.peers.values()].filter(p => p.here && p.p.root.visible).length : 0; C.n = Math.max(Math.min(6, q.npc), Math.round(q.npc * f) - near); C.cars = Math.round(q.cars * f); } // a real player near by takes the place of a passer-by
  down(cpu) {
    const { A } = this; if (A.level() === 'high') { A.setLevel('mid'); this.wait = 3000; return 'mức vừa'; } let k = cpu ? 'c' : 'p'; if (!cpu && this.count(k) >= MAX) k = 'c'; /* fewer pixels do not help a busy processor */ if (this.count(k) >= MAX) return ''; this.ways.push(k); this.apply(); this.keep(); this.wait = A.level() === 'low' && this.lv !== 'low' ? 3500 : 1500; this.lv = A.level(); return k; }
  up() { const k = this.ways.pop(); this.apply(); this.keep(); this.wait = Math.max(this.wait, settle(this.lv, this.A.level())); this.lv = this.A.level(); return k; }
  keep() { this.A.store.set('muot', this.ways.join('')); }
  reset() { this.ways = []; this.keep(); this.ban.clear(); this.tried = false; this.capped = 0; this.before = 0; this.D = []; this.J = []; this.wait = 2500; this.apply(); }
  // ---------- once a frame ----------
  frame(now) { // now: the time given to requestAnimationFrame; call before the world moves
    const G = this.A.G, dt = now - this.last, js = this.js || 0; this.last = now; this.t0 = performance.now(); this.n++;
    if (this.on() && this.ways.length) { const m = this.A.renderer.shadowMap; m.autoUpdate = false; if (this.n & 1) m.needsUpdate = true; } // shadows one frame late: not seen, and a pass over the crowd saved
    if (this.n % 20 === 0) { this.near(); if (G.peers.size) this.crowd(); }
    const live = (G.mode === 'play' || G.mode === 'talk') && !G.busy; if (!live || dt > 1000 || dt <= 0) { this.wait = Math.max(this.wait, 800); return; }
    this.hist.push([now, dt, js]); while (this.hist.length && now - this.hist[0][0] > 10000) this.hist.shift(); if (dt > 50) this.slow++; this.min.push(dt); if (!this.m0) this.m0 = now; if (now - this.m0 > 60000) { this.mins.push(Math.round(1000 / mid(this.min))); this.mins.splice(0, this.mins.length - 12); this.min = []; this.m0 = now; }
    if (this.test) { this.test.D.push(dt); this.test.J.push(js); if (now > this.test.end) this.report(); }
    if (this.showFps && this.n % 15 === 0) this.drawFps();
    if (this.box && !this.box.hidden && this.n % 30 === 0) this.draw(); if (!this.on() || this.test) return; if (this.wait > 0) { this.wait -= dt; this.D = []; this.J = []; return; }
    this.D.push(dt); this.J.push(js); this.sum = (this.sum || 0) + dt; if (this.sum > 2000) { this.sum = 0; this.judge(mid(this.D), mid(this.J), now); this.D = []; this.J = []; }
  }
  done() { this.js = performance.now() - this.t0; }
  judge(m, j, now) { // m: ms between frames, j: ms of it spent in our own code
    const s = this.ways.length, L = this.A.level(); if (this.capped > now) return; if (this.capped) { this.capped = 0; }
    if (this.before) { // did the last step help? A phone that saves power holds 30 pictures a second whatever we do
      if (m > this.before * .94) this.dull++; else this.dull = 0; this.before = 0; if (this.dull >= 3 && j < m * .5 && Math.abs(m - 33.3) < 2) { this.ways.splice(-3); this.apply(); this.keep(); this.dull = 0; this.capped = now + 90000 * 2 ** Math.min(5, this.caps = (this.caps ?? -1) + 1); this.poor = 0; this.note = 'máy đang giữ cố định khoảng ' + Math.round(1000 / m) + ' hình/giây'; return; } }
    if (m > (s < 4 ? 23.5 : 36)) { this.good = 0; this.poor++; if (this.poor > 1 || m > 42) { this.poor = 0; if (this.rose && now - this.rose.t < 15000) { const n = (this.ban.get(this.rose.s)?.n || 0) + 1; this.ban.set(this.rose.s, { n, t: now + 45000 * 2 ** Math.min(n, 5) }); } this.rose = null; if (this.down(j > m * .6)) { this.before = m; this.note = ''; } } return; }
    this.poor = 0; if (!(m < 18.6 || (s > 3 && m < 24))) { this.good = 0; return; } this.good++;
    if (s) { const b = this.ban.get(s); if (this.good >= 4 && !(b && b.t > now)) { this.good = 0; this.rose = { s, t: now }; this.up(); } }
    else if (!this.A.coarse && L === 'mid' && !this.tried && j < 9 && this.good >= 2) { this.tried = true; this.A.setLevel('high'); this.wait = 3000; this.good = 0; }
  }
  // ---------- things too small to see from afar ----------
  beams() { this.B = []; const by = new Map(); for (const o of this.A.W.root.children) if (o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent && o.geometry.parameters && o.matrixAutoUpdate) { (by.get(o.geometry) || by.set(o.geometry, []).get(o.geometry)).push(o); } for (const [g, L] of by) if (L.length > 4 && /Torus|Cylinder/.test(g.type)) { this.B.push(...L); for (const o of L) o.material.forceSinglePass = true; } } // the light rings at doors; one flat colour, so drawing back and front apart changes nothing
  near() { const c = this.A.camera.position; for (const o of this.B) { const d = Math.hypot(o.position.x - c.x, o.position.y - c.y, o.position.z - c.z); o.visible = d < (o.visible ? 270 : 250); } }
  // ---------- developer FPS / refresh-rate overlay ----------
  mountFps() {
    this.showFps = !!this.A.store.get('dev_fps', 0);
    const hud = this.fpsHud = document.createElement('div');
    hud.id = 'fpshud';
    hud.hidden = !this.showFps;
    hud.style.cssText = 'position:fixed;z-index:55;right:10px;bottom:max(10px,env(safe-area-inset-bottom));padding:5px 9px;border-radius:8px;background:rgba(10,30,40,.82);color:#ffe69b;font:700 11.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.35);white-space:pre';
    document.body.append(hud);

    // Admin panoramic aerial camera (completely separate from player Drone VR — Dev Mode only)
    this.adm = { on: false, x: 0, z: 0, alt: 280, yaw: 0, pitch: -0.78, prevFov: 62, prevNear: 0.55, prevFar: 6000, prevFog: 0.001 };
    const ab = this.admBtn = devButton('admvb', 'Nhìn toàn cảnh (F8)', '<path d="M3 19l6-9 4 5 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>', () => this.toggleAdmin());
    ab.hidden = !this.showFps;

    const bar = this.admBar = document.createElement('div');
    bar.id = 'adm-bar'; bar.hidden = true;
    bar.style.cssText = 'position:fixed;z-index:57;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;max-width:calc(100vw - 20px);padding:6px 10px;border-radius:12px;background:rgba(10,30,42,.9);border:1px solid rgba(255,214,102,.55);color:#fff6df;font:700 12px/1.2 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4)';
    bar.innerHTML = '<span id="adm-lbl" style="color:#ffd866;margin-right:4px">ADMIN · 280m</span>';
    const addB = (txt, fn, red) => {
      const e = document.createElement('button');
      e.type = 'button'; e.textContent = txt;
      e.style.cssText = `min-height:32px;padding:0 9px;border-radius:7px;border:1px solid ${red ? '#ff7e6e' : 'rgba(255,246,223,.35)'};background:${red ? 'rgba(155,36,28,.85)' : 'rgba(255,246,223,.12)'};color:#fff6df;font:700 11.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer`;
      e.onclick = fn; bar.append(e);
    };
    addB('+ Cao', () => { this.adm.alt = Math.min(1800, Math.round(this.adm.alt * 1.4)); });
    addB('− Thấp', () => { this.adm.alt = Math.max(30, Math.round(this.adm.alt / 1.4)); });
    addB('Thẳng xuống', () => { this.adm.pitch = -1.48; });
    addB('Toàn cảnh', () => { this.adm.pitch = -0.58; this.adm.alt = Math.max(this.adm.alt, 260); });
    addB('Về nhân vật', () => { const m = this.A.G?.me || this.A.me; if (m) { this.adm.x = m.x; this.adm.z = m.z; } });
    addB('Thoát (F8)', () => this.toggleAdmin(false), true);
    document.body.append(bar);
    this.admLbl = bar.querySelector('#adm-lbl');

    // Dedicated pointer drag / wheel controls while Admin Overview is open
    const cv = this.A.renderer?.domElement;
    let dragging = false, lx = 0, ly = 0;
    const onDown = e => { if (!this.adm.on || e.target !== cv) return; dragging = true; lx = e.clientX; ly = e.clientY; };
    const onMove = e => {
      if (!this.adm.on || !dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      if (e.buttons === 2) {
        this.adm.yaw -= dx * 0.005;
        this.adm.pitch = Math.max(-1.5, Math.min(-0.18, this.adm.pitch - dy * 0.005));
      } else {
        const s = Math.max(0.25, this.adm.alt * 0.0022);
        const sy = Math.sin(this.adm.yaw), cy = Math.cos(this.adm.yaw);
        this.adm.x -= (cy * dx + sy * dy) * s;
        this.adm.z -= (-sy * dx + cy * dy) * s;
      }
    };
    const onUp = () => { dragging = false; };
    const onWheel = e => {
      if (!this.adm.on) return;
      e.preventDefault();
      this.adm.alt = Math.max(30, Math.min(1800, this.adm.alt * (e.deltaY > 0 ? 1.18 : 1 / 1.18)));
    };
    addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', e => {
      if (e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
      if (e.code === 'F8' && this.showFps) { e.preventDefault(); this.toggleAdmin(); }
      else if (e.code === 'Escape' && this.adm.on) { e.preventDefault(); e.stopPropagation(); this.toggleAdmin(false); }
    }, true);

    const anchor = document.querySelector('#audset') || document.querySelector('#sound')?.closest('.row');
    if (anchor && !document.getElementById('dev_fps')) {
      const lbl = document.createElement('label');
      lbl.htmlFor = 'dev_fps';
      lbl.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-weight:600;cursor:pointer';
      lbl.innerHTML = `<input type="checkbox" id="dev_fps" ${this.showFps ? 'checked' : ''}> Chế độ Dev (FPS + Premium)`;
      const cb = lbl.querySelector('input');
      cb.onchange = () => {
        this.showFps = cb.checked;
        this.A.store.set('dev_fps', this.showFps ? 1 : 0);
        hud.hidden = !this.showFps;
        ab.hidden = !this.showFps;
        if (!this.showFps && this.adm.on) this.toggleAdmin(false);
        if (this.showFps) this.drawFps();
        const prem = !!(this.showFps || this.A.store.get('premium', 0) === 1);
        document.querySelector('#jump')?.classList.toggle('free', prem);
        this.A.G?.goi?.syncButtons?.();
        if (!this.showFps) this.A.G?.devPanel?.open?.(false);
        this.A.G?.devPanel?.sync?.();
        if (this.A.G?.muaxe?.box && !this.A.G.muaxe.box.hidden) this.A.G.muaxe.draw();
      };
      anchor.append(lbl);
    }
  }
  toggleAdmin(on = !this.adm.on, now = false) {
    const a = this.adm, { G, camera } = this.A;
    if (on && !this.showFps) return;
    if (a.on === on || a.leaving) return;
    if (!on && !now && G.cao?.away(G.me || this.A.me) && this.A.fade && this.A.settleWorld && !G.busy) { const m = G.me || this.A.me; a.leaving = true; this.A.fade('Về chỗ nhân vật', async () => { a.leaving = false; this.toggleAdmin(false, true); await this.A.settleWorld(m.x, m.z); }).finally(() => { a.leaving = false; }); return; }
    if (on && G.drone?.on) G.drone.set(false);
    a.on = on;
    this.admBar.hidden = !on;
    this.admBtn.setAttribute('aria-pressed', on);
    if (on) {
      const m = G.me || this.A.me;
      a.x = m?.x || 0; a.z = m?.z || 0;
      a.alt = 280; a.yaw = G.cam?.yaw ?? 0; a.pitch = -0.78;
      a.prevFov = camera.fov; a.prevNear = camera.near; a.prevFar = camera.far;
      a.prevFog = G.scene?.fog?.density ?? this.A.scene?.fog?.density ?? 0.0012;
      camera.far = Math.max(camera.far, 7500); camera.near = 2; camera.fov = 60;
      camera.updateProjectionMatrix();
      this.A.toast?.('Chế độ Admin Toàn cảnh (tách khỏi Drone) · Kéo để di chuyển, cuộn để đổi cao độ, F8 thoát');
    } else {
      camera.fov = a.prevFov || 62; camera.near = a.prevNear || 0.55; camera.far = Math.max(6000, a.prevFar || 6000);
      camera.updateProjectionMatrix();
      const fog = this.A.scene?.fog || G.fog;
      if (!G.cao && fog?.isFogExp2) fog.density = a.prevFog;
      this.A.toast?.('Đã thoát chế độ Admin Toàn cảnh');
    }
  }
  adminView(c, dt) {
    const a = this.adm;
    if (!a?.on) return false;
    const { G, W } = this.A;
    if (G.mode !== 'play') return false;
    dt = Number.isFinite(dt) && dt > 0 ? Math.min(0.1, dt) : 0.016;
    const I = this.A.input || G.input, k = I?.keys;
    if (k) {
      const fwd = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
      const str = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      const spd = Math.max(60, a.alt * 0.95);
      const sy = Math.sin(a.yaw), cy = Math.cos(a.yaw);
      a.x += (sy * fwd - cy * str) * spd * dt;
      a.z += (cy * fwd + sy * str) * spd * dt;
      if (k.has('KeyQ')) a.yaw += 1.4 * dt;
      if (k.has('KeyE')) a.yaw -= 1.4 * dt;
      if (k.has('Space')) a.alt = Math.min(1800, a.alt + spd * 0.7 * dt);
      if (k.has('ShiftLeft') || k.has('ShiftRight')) a.alt = Math.max(30, a.alt - spd * 0.7 * dt);
    }
    const gY = (W?.height?.(a.x, a.z) ?? 0);
    const camY = gY + a.alt;
    const horiz = Math.max(10, a.alt / Math.max(0.22, Math.tan(-a.pitch)));
    c.position.set(a.x - Math.sin(a.yaw) * horiz * 0.35, camY, a.z - Math.cos(a.yaw) * horiz * 0.35);
    c.lookAt(a.x, gY, a.z);
    // Reduce haze dynamically so the whole city stays crisp from high altitude
    const fog = this.A.scene?.fog || G.fog;
    if (!G.cao && fog?.isFogExp2) fog.density = Math.min(a.prevFog, 0.00028); // core/trencao.js thins the haze with the height
    if (this.admLbl) this.admLbl.textContent = `ADMIN · ${Math.round(a.alt)} m · (${Math.round(a.x)}, ${Math.round(a.z)})`;
    return true;
  }
  drawFps() {
    if (!this.showFps || !this.fpsHud) return;
    const H = this.hist, D = H.map(h => h[1]), J = H.map(h => h[2]);
    const m = mid(D), fps = m ? Math.round(1000 / m) : 0;
    const freed = (((window.__vt3dFreedBytes || 0) + (window.__texFreedBytes || 0)) / 1048576).toFixed(1);
    const info = this.A.renderer.info.render;
    this.fpsHud.textContent = `${fps} FPS · ${m.toFixed(1)}ms (CPU ${mid(J).toFixed(1)}ms) · ${this.A.G.device || 'auto'}\n${info.calls} calls · ${(info.triangles / 1e3).toFixed(0)}k tri · freed ${freed}MB`;
  }
  // ---------- the hidden panel ----------
  panel() {
    const h = [...document.querySelectorAll('#menu h3')].find(e => e.textContent.trim() === 'Cài đặt'); let n = 0, t = 0; h?.addEventListener('click', e => { n = e.timeStamp - t < 900 ? n + 1 : 1; t = e.timeStamp; if (n >= 5) { n = 0; this.toggle(); } });
    if (/[?&]do=1/.test(location.search)) this.toggle(true);
  }
  toggle(on = !this.box || this.box.hidden) {
    if (!this.box) { const b = this.box = document.createElement('div'); b.id = 'muot'; b.style.cssText = 'position:fixed;z-index:60;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);width:268px;max-height:calc(100vh - 16px);overflow:auto;padding:9px 11px;border-radius:10px;background:rgba(9,28,38,.86);color:#fff3dc;font:500 12px/1.42 "Be Vietnam Pro",sans-serif;font-variant-numeric:tabular-nums;pointer-events:none'; const p = this.txt = document.createElement('div'); p.style.whiteSpace = 'pre-line'; const r = this.row = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;margin-bottom:6px;pointer-events:auto'; const btn = (n, f) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = n; e.style.cssText = 'flex:1;min-height:40px;border:1px solid #fff3dc;border-radius:8px;background:none;color:inherit;font:inherit'; e.onclick = f; r.append(e); return e; }; this.go = btn('Đo 30 giây', () => this.start()); btn('Đóng', () => this.toggle(false)); b.append(r, p); document.body.append(b); }
    this.box.hidden = !on; this.box.style.display = on ? '' : 'none'; if (on) this.draw();
  }
  start() { if (this.test) return; this.res = ''; this.test = { D: [], J: [], end: performance.now() + 30000 }; this.draw(); }
  report() { const { D, J } = this.test, s = D.reduce((a, b) => a + b, 0); this.test = null; this.res = `KẾT QUẢ 30 GIÂY\nTrung bình ${(D.length / s * 1000).toFixed(0)}, 1% chậm nhất ${(1000 / top(D, .99)).toFixed(0)} hình/giây\nKhựng trên 50 ms: ${D.filter(d => d > 50).length}, trên 100 ms: ${D.filter(d => d > 100).length}\nCPU giữa ${mid(J).toFixed(1)}, 95% ${top(J, .95).toFixed(1)} ms`; this.draw(); }
  draw() {
    const { A } = this, G = A.G, R = A.renderer, i = R.info, H = this.hist, D = H.map(h => h[1]), J = H.map(h => h[2]), m = mid(D); this.row.style.display = this.test ? 'none' : 'flex'; if (this.test) { this.txt.textContent = `Đang đo, còn ${Math.max(0, Math.ceil((this.test.end - this.last) / 1000))} giây. Cứ chơi bình thường\n${m ? Math.round(1000 / m) : '-'} hình/giây`; return; } const cv = R.domElement, gl = R.getContext(); if (this.gpu === undefined) { const x = gl.getExtension('WEBGL_debug_renderer_info'); this.gpu = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60); this.hasGpuTimer = !!gl.getExtension?.('EXT_disjoint_timer_query_webgl2'); }
    const os = (/(Android [\d.]+|OS [\d_]+ like Mac|Windows NT [\d.]+|Mac OS X [\d_.]+)/.exec(navigator.userAgent) || ['?'])[0].replace(' like Mac', '').replace(/_/g, '.'), heap = performance.memory ? `, RAM game ${performance.memory.usedJSHeapSize / 1048576 | 0} MB` : '';
    const freed = (((window.__vt3dFreedBytes || 0) + (window.__texFreedBytes || 0)) / 1048576).toFixed(1);
    this.txt.textContent = `${m ? Math.round(1000 / m) : '-'} hình/giây, 1% chậm nhất ${D.length ? Math.round(1000 / top(D, .99)) : '-'}\nMỗi khung ${m.toFixed(1)} ms, CPU ${mid(J).toFixed(1)} ms${this.hasGpuTimer ? ' (GPU timer OK)' : ''}\nKhựng trên 50 ms: ${this.slow} lần${this.lean ? ' · lean mode' : ''}\nTheo phút: ${this.mins.join(' ') || 'chưa đủ 1 phút'}\nThiết bị: ${G.device || 'auto'} · Đồ họa ${{ low: 'thấp', mid: 'trung bình', high: 'cao' }[A.level()]}, ${this.on() ? `tự động, giảm nét ${this.count('p')}/${MAX}, giảm đông ${this.count('c')}/${MAX}` : 'chọn tay'}${this.note ? '\n' + this.note : ''}\nẢnh ${cv.width}×${cv.height}, màn ${innerWidth}×${innerHeight} ×${(devicePixelRatio || 1).toFixed(2)}\n${i.render.calls} lượt vẽ, ${(i.render.triangles / 1e3).toFixed(0)} nghìn tam giác\nRAM texture đã giải phóng: ${freed} MB (${window.__vt3dFreedCount || 0} atlas)\n${G.crowd?.list.length || 0} người, ${G.crowd?.traffic.length || 0} xe, ${G.peers.size} người chơi${heap}\n${os}, ${navigator.hardwareConcurrency || '?'} nhân${navigator.deviceMemory ? `, RAM từ ${navigator.deviceMemory} GB` : ''}\n${this.gpu}${this.res ? '\n' + this.res : ''}`;
  }
}
const settle = (a, b) => a === b ? 1500 : 3500; // ms before measuring again; a change of level builds new shaders
