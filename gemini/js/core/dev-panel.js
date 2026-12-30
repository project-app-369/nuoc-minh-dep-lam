// Unified Dev Mode Switch (on #ready home screen & HUD) + Dev Control Panel.
// Controls: All Premium bypass, Elevation Admin View (separate from Drone VR), and Special Events.
import { isDevMode, hasPremium } from './storage.js';
import { eventsForCity, NATIONAL_EVENTS, CITY_EVENTS } from './vn-events.js';

const CSS = `
#dev-switch-wrap{display:flex;gap:8px;align-items:center;justify-content:center;width:100%;margin-top:8px;flex-wrap:wrap}
.dev-pill{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 12px;border-radius:999px;border:2px solid #103a4a;background:#fff6df;color:#103a4a;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}
.dev-pill[aria-pressed="true"]{background:#103a4a;color:#ffe08a;border-color:#ffe08a}
.dev-ctrl-btn{min-height:38px;padding:0 12px;border-radius:999px;border:2px solid #ffe08a;background:#1a4b5c;color:#fff6df;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}
#dev-hud-btn{position:fixed;z-index:56;left:10px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 4px);min-height:34px;padding:0 11px;border-radius:8px;border:1px solid rgba(255,214,102,.85);background:rgba(14,38,52,.9);color:#ffe69b;font:700 12px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#dev-panel{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:14px;background:rgba(8,26,36,.72);font-family:"Be Vietnam Pro",system-ui,sans-serif}
#dev-panel[hidden]{display:none}
#dev-panel>div{width:min(520px,100%);max-height:86vh;overflow-y:auto;padding:16px;border-radius:18px;background:#fff6df;color:#103a4a;box-shadow:0 12px 36px rgba(0,0,0,.45);display:grid;gap:12px}
#dev-panel h3{margin:0;font-size:18px;display:flex;align-items:center;justify-content:space-between}
#dev-panel .sec{display:grid;gap:6px;padding:10px;border-radius:12px;background:#f6e6c2}
#dev-panel .sec b{font-size:13.5px;color:#103a4a}
#dev-panel .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
#dev-panel button.act{min-height:40px;padding:6px 10px;border-radius:10px;border:1.5px solid rgba(16,58,74,.25);background:#fff;color:#103a4a;font:700 12.5px/1.25 inherit;text-align:left;cursor:pointer}
#dev-panel button.act[aria-pressed="true"]{background:#103a4a;color:#ffe08a;border-color:#103a4a}
#dev-panel button.act small{display:block;font-weight:500;font-size:11px;opacity:.8;margin-top:2px}
#dev-panel .foot{display:flex;gap:8px;justify-content:flex-end}
@media(max-width:460px){#dev-panel .grid{grid-template-columns:1fr}}
`;

export class DevPanel {
  constructor(opts = {}) {
    this.store = opts.store;
    this.getCtx = opts.getCtx || (() => ({}));
    this.cityId = opts.cityId || 'vungtau';
    this.cityName = opts.cityName || 'Vũng Tàu';
    this._mounted = false;
    this._mount();
  }

  _mount() {
    if (this._mounted) return;
    this._mounted = true;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);

    // 1) Công tắc Dev Mode ngay trên màn hình chính (#ready)
    const ready = document.getElementById('ready');
    if (ready && !document.getElementById('dev-switch-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'dev-switch-wrap';
      wrap.innerHTML = `
        <button type="button" id="dev-home-toggle" class="dev-pill" aria-pressed="false">Dev Mode: Tắt</button>
        <button type="button" id="dev-home-open" class="dev-ctrl-btn" hidden>Bảng Control Dev</button>
      `;
      ready.append(wrap);
      this.homeToggle = wrap.querySelector('#dev-home-toggle');
      this.homeOpen = wrap.querySelector('#dev-home-open');
      this.homeToggle.onclick = () => this.toggle();
      this.homeOpen.onclick = () => this.open(true);
    }

    // 2) Nút mở Bảng Control Dev ở góc HUD khi đang chơi
    const hudBtn = this.hudBtn = document.createElement('button');
    hudBtn.id = 'dev-hud-btn';
    hudBtn.type = 'button';
    hudBtn.textContent = 'Dev Control';
    hudBtn.hidden = true;
    hudBtn.onclick = () => this.open(true);
    document.body.append(hudBtn);

    // 3) Bảng Control riêng
    const box = this.box = document.createElement('div');
    box.id = 'dev-panel';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.onclick = e => { if (e.target === box) this.open(false); };
    document.body.append(box);

    this.sync();
  }

  isOn() {
    return isDevMode(this.store);
  }

  set(on) {
    const val = on ? 1 : 0;
    this.store?.set?.('dev_fps', val);
    const ctx = this.getCtx();
    const G = ctx.G || window.__game?.G || window.__dalat?.G;
    if (G?.muot) {
      G.muot.showFps = !!on;
      if (G.muot.fpsHud) G.muot.fpsHud.hidden = !on;
      if (G.muot.admBtn) G.muot.admBtn.hidden = !on;
      if (!on && G.muot.adm?.on) G.muot.toggleAdmin?.(false);
    }
    G?.goi?.syncButtons?.();
    if (G?.muaxe && !G.muaxe.box?.hidden) G.muaxe.draw?.();
    this.sync();
    if (!on) this.open(false);
    ctx.toast?.(on ? 'Dev Mode: ĐÃ BẬT (All Premium + Elevation + Events)' : 'Dev Mode: ĐÃ TẮT');
  }

  toggle() {
    this.set(!this.isOn());
  }

  sync() {
    const on = this.isOn();
    if (this.homeToggle) {
      this.homeToggle.setAttribute('aria-pressed', String(on));
      this.homeToggle.textContent = on ? 'Dev Mode: BẬT' : 'Dev Mode: Tắt';
    }
    if (this.homeOpen) this.homeOpen.hidden = !on;
    if (this.hudBtn) this.hudBtn.hidden = !on;
    if (this.box && !this.box.hidden) this.render();
  }

  open(show = true) {
    if (!this.box) return;
    if (show) this.render();
    this.box.hidden = !show;
  }

  render() {
    const ctx = this.getCtx();
    const G = ctx.G || window.__game?.G || window.__dalat?.G;
    const evMgr = G?.events || ctx.events;
    const activeEv = evMgr?.active || (G?.dip?.own ? 'di_bao' : G?.fest?.on ? 'vt_concert' : null);
    const admOn = !!G?.muot?.adm?.on;
    const cityList = CITY_EVENTS[this.cityId] || [];

    this.box.innerHTML = `
      <div>
        <h3>
          <span>Bảng Control Dev (${this.cityName})</span>
          <button type="button" id="dev-close" class="dev-pill">Đóng</button>
        </h3>
        <div class="sec">
          <b>Quyền & Chế độ nhà phát triển</b>
          <div class="grid">
            <button type="button" class="act" data-act="toggle-dev" aria-pressed="${this.isOn()}">
              Dev Mode: ${this.isOn() ? 'ĐANG BẬT' : 'ĐANG TẮT'}
              <small>All Premium: ${hasPremium(this.store) ? 'Đã mở khóa toàn bộ' : 'Đang khóa'}</small>
            </button>
            <button type="button" class="act" data-act="elevation" aria-pressed="${admOn}">
              Mode Elevation (Toàn cảnh)
              <small>Tách khỏi Flycam Drone VR</small>
            </button>
            <button type="button" class="act" data-act="cash">
              +5.000.000 đ (Test)
              <small>Cộng tiền nhanh để test cửa hàng & vé du lịch</small>
            </button>
            <button type="button" class="act" data-act="stop-ev">
              Tắt toàn bộ sự kiện
              <small>Trả phố về trạng thái bình thường</small>
            </button>
          </div>
        </div>

        <div class="sec">
          <b>Sự kiện đặc biệt Toàn quốc</b>
          <div class="grid">
            ${NATIONAL_EVENTS.map(e => `
              <button type="button" class="act" data-ev="${e.id}" aria-pressed="${activeEv === e.id}">
                ${e.n}
                <small>${e.desc}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="sec">
          <b>Sự kiện riêng ${this.cityName}</b>
          <div class="grid">
            ${cityList.map(e => `
              <button type="button" class="act" data-ev="${e.id}" aria-pressed="${activeEv === e.id}">
                ${e.n}
                <small>${e.desc}</small>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    this.box.querySelector('#dev-close').onclick = () => this.open(false);
    this.box.onclick = e => {
      if (e.target === this.box) { this.open(false); return; }
      const b = e.target.closest('button');
      if (!b) return;
      const act = b.dataset.act;
      const ev = b.dataset.ev;
      if (act === 'toggle-dev') { this.toggle(); return; }
      if (act === 'elevation') {
        if (!G?.muot?.toggleAdmin) {
          ctx.toast?.('Vào thành phố xong mới bật được Mode Elevation.');
          return;
        }
        this.open(false);
        G.muot.toggleAdmin();
        return;
      }
      if (act === 'cash') {
        if (G?.kit?.pay) {
          G.kit.pay(5000000, 'Dev Test');
          ctx.toast?.('Đã cộng +5.000.000 đ');
        } else {
          ctx.toast?.('Vào game xong mới cộng tiền được.');
        }
        return;
      }
      if (act === 'stop-ev') {
        evMgr?.stop?.();
        ctx.toast?.('Đã tắt sự kiện đặc biệt.');
        this.render();
        return;
      }
      if (ev) {
        if (!evMgr?.trigger) {
          ctx.toast?.('Vào thành phố xong mới kích hoạt được sự kiện 3D.');
          return;
        }
        this.open(false);
        evMgr.trigger(ev, { teleport: true });
      }
    };
  }
}
