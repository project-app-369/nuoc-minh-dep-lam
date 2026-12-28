// Player health & stamina system: sprinting and late nights drain energy; food, drinks, cafes,
// vending machines, and sleeping restore it. Low energy slows movement and urges rest.
const CSS = `#health{pointer-events:auto;display:flex;align-items:center;gap:6px;margin-top:34px;padding:3px 9px 3px 7px;border-radius:10px;background:rgba(16,58,74,.78);color:#fff6df;font:700 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;font-variant-numeric:tabular-nums;box-shadow:inset 0 0 0 1px rgba(255,246,223,.26);width:max-content;transition:background .25s}
#health svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#health i{display:block;width:78px;height:7px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden;position:relative}
#health b{display:block;height:100%;border-radius:4px;background:#3cd07d;transition:width .25s,background .25s}
#health.mid b{background:#f5b83d}
#health.low{background:rgba(150,36,28,.88);animation:hpPulse 1.3s ease-in-out infinite}
#health.low b{background:#ff6b57}
#health.heal{background:rgba(36,130,82,.88)}
@keyframes hpPulse{0%,100%{opacity:1}50%{opacity:.78}}`;

export class Health {
  constructor(A) {
    this.A = A;
    const saved = A.store.get('suckhoe', 100);
    this.hp = Number.isFinite(saved) ? Math.max(5, Math.min(100, saved)) : 100;
    this.saveT = 0;
    this.warnT = 0;
    this.nightWarn = 0;
    this.tiredWarn = 0;
    this.tired = this.hp < 25;
    this.lastShown = -1;

    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);

    const el = this.el = document.createElement('div');
    el.id = 'health';
    el.title = 'Sức khỏe — Chạy nhiều hoặc thức khuya sẽ xuống sức; ăn uống hoặc ngủ để hồi sức';
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9-9a5.4 5.4 0 0 1 9-5.8A5.4 5.4 0 0 1 21 12c-2 4.5-9 9-9 9z"/></svg><i><b></b></i><span>100%</span>';
    this.fill = el.querySelector('b');
    this.txt = el.querySelector('span');
    const host = document.querySelector('#top > div');
    if (host) host.append(el);
    this.draw();
  }

  draw() {
    const v = Math.round(this.hp);
    if (v === this.lastShown) return;
    this.lastShown = v;
    this.fill.style.width = `${Math.max(0, Math.min(100, this.hp))}%`;
    this.txt.textContent = `${v}%`;
    this.el.classList.toggle('mid', this.hp >= 25 && this.hp < 55);
    this.el.classList.toggle('low', this.hp < 25);
  }

  restore(amount, msg) {
    const prev = this.hp;
    this.hp = Math.max(0, Math.min(100, this.hp + amount));
    this.tired = this.hp < 25;
    this.A.store.set('suckhoe', Math.round(this.hp));
    this.lastShown = -1;
    this.draw();
    if (amount > 0 && this.hp > prev) {
      this.el.classList.add('heal');
      clearTimeout(this.ht);
      this.ht = setTimeout(() => this.el.classList.remove('heal'), 850);
    }
    if (msg) this.A.toast(msg);
  }

  pace(wantRun) {
    if (this.hp < 25) return wantRun ? 0.56 : 0.68;
    if (this.hp < 45 && wantRun) return 0.85;
    return 1;
  }

  tick(dt) {
    const { A } = this, { G, me, input } = A;
    if (G.mode !== 'play' || G.busy || G.drone?.on) return;

    const hr = A.sky?.h ?? 17;
    const late = hr >= 22 || hr < 5;
    const onFoot = !G.ride && !G.trip && !G.fall;
    const sprinting = onFoot && input.run && me.v > 3.0 && !this.tired;
    const swimming = onFoot && G.sea?.on && me.v > 0.4;

    let d = 0;
    if (sprinting) d -= 4.2;
    else if (swimming) d -= 2.4;
    else if (onFoot && me.v > 1.2) d -= 0.35;
    else if (!late && this.hp < 70) d += 0.45;

    if (late) {
      d -= (hr >= 23.5 || hr < 4.5) ? 1.35 : 0.85;
      if ((this.nightWarn -= dt) <= 0 && this.hp < 65) {
        this.nightWarn = 55;
        A.toast('Đã khuya rồi, sức khỏe giảm nhanh — về ngủ sớm nhé!');
      }
    }

    this.hp = Math.max(4, Math.min(100, this.hp + d * dt));
    const wasTired = this.tired;
    this.tired = this.hp < 25;

    if (this.tired && !wasTired && (this.tiredWarn -= dt) <= 0) {
      this.tiredWarn = 28;
      A.toast('Bạn đang mệt và xuống sức! Uống nước, ăn uống hoặc về ngủ để hồi sức');
    } else if (this.tiredWarn > 0) this.tiredWarn -= dt;

    if (this.hp <= 12 && (this.warnT -= dt) <= 0) {
      this.warnT = 36;
      A.toast('Sức khỏe quá thấp! Ghé quán nước, tủ nước tự động hoặc về nhà ngủ ngay');
    } else if (this.warnT > 0) this.warnT -= dt;

    this.draw();
    if ((this.saveT += dt) >= 4) {
      this.saveT = 0;
      A.store.set('suckhoe', Math.round(this.hp));
    }
  }
}
