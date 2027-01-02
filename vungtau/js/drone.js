// VR Drone Overview mode (controllable aerial camera, preview of upcoming Premium feature).
// Hotkey: U, or HUD button with PRO badge. Supports keyboard (WASD/arrows, E/Space up, Q/Shift down),
// mouse/touch drag to look, wheel to zoom FOV, and touch flight controls.
const CSS = `#droneb{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;border:0;background:var(--glass);color:var(--cream);box-shadow:inset 0 0 0 1.5px rgba(255,216,102,.85);cursor:pointer;pointer-events:auto}
#droneb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px rgba(16,58,74,.75))}
#droneb em{position:absolute;top:-5px;right:-6px;padding:1px 4px;border-radius:5px;background:linear-gradient(135deg,#ffd54f,#e69a1e);color:#102530;font:800 8.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;letter-spacing:.4px;box-shadow:0 1px 4px rgba(0,0,0,.4)}
#droneb:hover,#droneb[aria-pressed=true]{background:rgba(255,246,223,.9);color:var(--ink)}
#drone-hud{position:fixed;inset:0;z-index:5;pointer-events:none;font:600 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#eaf9ff;text-shadow:0 1px 3px rgba(0,0,0,.8);font-variant-numeric:tabular-nums}
#drone-hud[hidden]{display:none}
#drone-hud .frame{position:absolute;inset:14px;border:1.5px solid rgba(132,235,255,.32);border-radius:18px;box-shadow:inset 0 0 42px rgba(0,22,34,.35)}
#drone-hud .cross{position:absolute;left:50%;top:50%;width:34px;height:34px;transform:translate(-50%,-50%)}
#drone-hud .cross::before,#drone-hud .cross::after{content:"";position:absolute;background:rgba(132,235,255,.78)}
#drone-hud .cross::before{left:0;right:0;top:50%;height:1.5px;transform:translateY(-50%)}
#drone-hud .cross::after{top:0;bottom:0;left:50%;width:1.5px;transform:translateX(-50%)}
#drone-hud .top{position:absolute;left:24px;right:24px;top:calc(22px + var(--t));display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#drone-hud .pill{display:inline-flex;align-items:center;gap:8px;padding:5px 11px;border-radius:999px;background:rgba(6,28,38,.7);border:1px solid rgba(132,235,255,.35)}
#drone-hud .badge{padding:2px 6px;border-radius:5px;background:linear-gradient(135deg,#ffd54f,#e69a1e);color:#102530;font-weight:800;font-size:10px;letter-spacing:.5px;text-shadow:none}
#drone-hud .rec{width:8px;height:8px;border-radius:50%;background:#ff4b4b;animation:drRec 1.1s ease-in-out infinite}
@keyframes drRec{0%,100%{opacity:1}50%{opacity:.25}}
#drone-hud .stats{position:absolute;left:24px;bottom:calc(26px + var(--b));display:flex;gap:10px;flex-wrap:wrap;padding:7px 12px;border-radius:12px;background:rgba(6,28,38,.7);border:1px solid rgba(132,235,255,.32)}
#drone-hud .stats b{color:#7eeeff;font-weight:800;margin-left:3px}
#drone-hud .hint{position:absolute;left:50%;top:calc(62px + var(--t));transform:translateX(-50%);padding:4px 10px;border-radius:999px;background:rgba(6,28,38,.55);font-size:11.5px;white-space:nowrap;opacity:.9}
#drone-hud .ctrls{position:absolute;right:24px;bottom:calc(24px + var(--b));display:flex;gap:8px;pointer-events:auto;flex-wrap:wrap;justify-content:flex-end}
#drone-hud .ctrls button{min-height:42px;padding:0 13px;border-radius:12px;border:1px solid rgba(132,235,255,.55);background:rgba(6,28,38,.78);color:#fff6df;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}
#drone-hud .ctrls button:active,#drone-hud .ctrls button.on{background:#7eeeff;color:#0a2230}
#drone-hud .ctrls .exit{border-color:#ff7e6e;background:rgba(150,36,28,.82)}
.drone-on #hud #top,.drone-on #hud .pad,.drone-on #hud #act,.drone-on #hud #act2,.drone-on #hud #speed,.drone-on #hud #wheel,.drone-on #hud #pedals,.drone-on #hud #horn,.drone-on #hud #stick{visibility:hidden!important}
@media(max-width:600px){#drone-hud .hint{display:none}}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Drone {
  constructor(A) {
    this.A = A;
    this.on = false;
    this.x = 0; this.y = 40; this.z = 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.yaw = 0; this.pitch = -0.35; this.fov = 66;
    this.roll = 0; this.altBtn = 0; this.bat = 100;
    this.t = 0;

    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);

    const b = this.b = document.createElement('button');
    b.type = 'button'; b.id = 'droneb';
    b.title = 'Drone VR toàn cảnh (U) · Dự kiến Premium';
    b.setAttribute('aria-label', 'Bật Drone VR toàn cảnh');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="5.5" r="2.5"/><circle cx="18.5" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M7.5 7.5L10 10M16.5 7.5L14 10M7.5 16.5L10 14M16.5 16.5L14 14"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.2"/></svg><em>PRO</em>';
    b.onclick = () => this.toggle();
    const icons = document.querySelector('#top .right .icons');
    if (icons) icons.prepend(b);

    const h = this.hud = document.createElement('div');
    h.id = 'drone-hud'; h.hidden = true;
    h.innerHTML = `<div class="frame"></div><div class="cross"></div>
      <div class="top">
        <div class="pill"><i class="rec"></i><span>DRONE VR</span><span class="badge">PREMIUM PREVIEW</span></div>
        <div class="pill"><span id="dr-zone">Vũng Tàu</span> · <span id="dr-bat">BAT 100%</span></div>
      </div>
      <div class="hint">WASD bay · E/Space lên · Q/Shift xuống · Kéo chuột xoay gimbal · Lăn chuột zoom · U/Esc thoát</div>
      <div class="stats">
        <span>ALT<b id="dr-alt">0 m</b></span>
        <span>SPD<b id="dr-spd">0 km/h</b></span>
        <span>HDG<b id="dr-hdg">0°</b></span>
        <span>SIG<b id="dr-sig">99%</b></span>
      </div>
      <div class="ctrls">
        <button type="button" data-d="up">▲ Lên</button>
        <button type="button" data-d="dn">▼ Xuống</button>
        <button type="button" data-d="home">Về nhân vật</button>
        <button type="button" class="exit" data-d="exit">Thoát (U)</button>
      </div>`;
    document.body.append(h);
    this.elAlt = h.querySelector('#dr-alt');
    this.elSpd = h.querySelector('#dr-spd');
    this.elHdg = h.querySelector('#dr-hdg');
    this.elSig = h.querySelector('#dr-sig');
    this.elBat = h.querySelector('#dr-bat');
    this.elZone = h.querySelector('#dr-zone');

    const hold = (sel, val) => {
      const btn = h.querySelector(sel);
      const on = () => { this.altBtn = val; btn.classList.add('on'); };
      const off = () => { if (this.altBtn === val) this.altBtn = 0; btn.classList.remove('on'); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
    };
    hold('[data-d="up"]', 1);
    hold('[data-d="dn"]', -1);
    h.querySelector('[data-d="home"]').onclick = () => this.recenter();
    h.querySelector('[data-d="exit"]').onclick = () => this.set(false);

    addEventListener('keydown', e => {
      if (e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return;
      if (e.code === 'KeyU' && !A.G.busy && (A.G.mode === 'play' || this.on)) this.toggle();
      if (e.code === 'Escape' && this.on) { e.preventDefault(); e.stopPropagation(); this.set(false); }
    }, true);
  }

  toggle() { this.set(!this.on); }

  recenter() {
    const { me, G } = this.A;
    const baseY = G.world?.height(me.x, me.z) ?? me.y;
    this.x = me.x - Math.sin(me.a) * 14;
    this.z = me.z - Math.cos(me.a) * 14;
    this.y = baseY + 46;
    this.vx = this.vy = this.vz = 0;
    this.yaw = me.a;
    this.pitch = -0.42;
    this.fov = 66;
    this.A.toast('Drone VR đã quay về phía trên nhân vật');
  }

  set(on, now = false) {
    const { A } = this, { G } = A;
    if (this.on === on || this.leaving) return;
    if (!on && !now && G.cao?.away(A.me) && A.fade && A.settleWorld && !G.busy && G.mode === 'play') { this.leaving = true; A.fade('Về chỗ nhân vật', async () => { this.leaving = false; this.set(false, true); await A.settleWorld(A.me.x, A.me.z); }).finally(() => { this.leaving = false; }); return; }
    if (on && (G.room || G.perch || G.mode !== 'play' || G.busy)) {
      A.toast('Ra ngoài đường rồi mới bay Drone VR được nhé');
      return;
    }
    if (on && G.muaxe && !G.muaxe.hasDrone()) {
      A.toast('Bạn chưa sở hữu Drone VR (4.500.000đ · Premium có sẵn)');
      G.muaxe.open();
      return;
    }
    this.on = on;
    this.b.setAttribute('aria-pressed', String(on));
    this.hud.hidden = !on;
    document.documentElement.classList.toggle('drone-on', on);
    if (on) {
      A.closeSheets?.();
      this.recenter();
      this.prevNear = A.camera.near;
      this.bat = 100;
      A.sound?.chime?.();
      A.toast('Drone VR (bản xem trước Premium) — WASD bay, E/Q nâng hạ, U thoát');
    } else {
      const c = A.camera;
      c.near = this.prevNear || 0.3;
      c.fov = innerWidth < innerHeight ? 74 : 62;
      c.updateProjectionMatrix();
      A.cam.clear = 1;
      A.toast('Đã hạ cánh Drone VR');
    }
  }

  view(c, dt) {
    if (!this.on) return false;
    const { A } = this, { G, input: I } = A, W = G.world;
    if (!this.leaving && (G.mode !== 'play' || G.room || G.busy)) { this.set(false, true); return false; }
    dt = Number.isFinite(dt) && dt > 0 ? Math.min(0.1, dt) : 0.016;

    this.t += dt;
    const sens = I.touch ? 0.0052 : 0.004;
    this.yaw = wrap(this.yaw - (I.lookX || 0) * sens);
    this.pitch = clamp(this.pitch - (I.lookY || 0) * sens, -1.45, 0.35);
    this.fov = clamp(this.fov + (I.zoom || 0) * 4, 42, 82);

    const k = I.keys;
    const fwd = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + (I.touch ? I.my : 0);
    const str = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + (I.touch ? I.mx : 0);
    const up = (k.has('KeyE') || k.has('Space') ? 1 : 0) - (k.has('KeyQ') || k.has('ShiftLeft') || k.has('ShiftRight') ? 1 : 0) + this.altBtn;

    const maxSpd = 52;
    const s = Math.sin(this.yaw), cs = Math.cos(this.yaw);
    const tvx = (s * fwd + cs * str) * maxSpd;
    const tvz = (cs * fwd - s * str) * maxSpd;
    const tvy = up * 26;
    const ease = 1 - Math.exp(-5.5 * dt);
    this.vx += (tvx - this.vx) * ease;
    this.vz += (tvz - this.vz) * ease;
    this.vy += (tvy - this.vy) * ease;

    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.y += this.vy * dt;

    // Gentle distance soft limit so drone stays over active city map
    const dx = this.x - A.me.x, dz = this.z - A.me.z, dist = Math.hypot(dx, dz);
    if (dist > 2600) {
      const f = 2600 / dist;
      this.x = A.me.x + dx * f;
      this.z = A.me.z + dz * f;
    }

    const groundY = W?.height(this.x, this.z) ?? 0;
    this.y = clamp(this.y, groundY + 4, groundY + 320);

    // Subtle drone banking roll while strafing
    const targetRoll = clamp(-str * 0.085, -0.1, 0.1);
    this.roll += (targetRoll - this.roll) * (1 - Math.exp(-7 * dt));

    c.position.set(this.x, this.y, this.z);
    const cp = Math.cos(this.pitch);
    c.lookAt(this.x + Math.sin(this.yaw) * cp, this.y + Math.sin(this.pitch), this.z + Math.cos(this.yaw) * cp);
    if (Math.abs(this.roll) > 0.001) c.rotateZ(this.roll);
    if (Math.abs(c.fov - this.fov) > 0.05 || c.near !== 0.8) { // .8: the height moves it further, see core/trencao.js
      c.fov = this.fov;
      c.near = 0.8;
      c.updateProjectionMatrix();
    }

    // What is loaded follows the drone: see core/trencao.js

    // Update VR telemetry HUD
    const spd = Math.hypot(this.vx, this.vz, this.vy) * 3.6;
    const hdg = Math.round(((-this.yaw * 180 / Math.PI) % 360 + 360) % 360);
    const sig = Math.round(clamp(100 - dist / 45, 38, 100));
    this.bat = Math.max(15, this.bat - dt * 0.08);
    this.elAlt.textContent = `${Math.round(this.y - groundY)} m`;
    this.elSpd.textContent = `${Math.round(spd)} km/h`;
    this.elHdg.textContent = `${hdg}°`;
    this.elSig.textContent = `${sig}%`;
    this.elBat.textContent = `BAT ${Math.round(this.bat)}%`;
    this.elZone.textContent = A.here?.() || A.cityName || 'Vũng Tàu';
    A.me.hold = 0.1;
    A.me.doll.root.visible = true;
    return true;
  }
}
