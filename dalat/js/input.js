// Keyboard, mouse and touch, folded into one small state.
export class Input {
  constructor(canvas, stick, buttons, wheel, pedals = []) {
    this.keys = new Set(); this.mx = 0; this.my = 0; this.run = false; this.brake = false; this.lookX = 0; this.lookY = 0; this.zoom = 0; this.tap = new Set(); this._on = false; this.click = null; this.hover = null;
    this.held = new Set(); this.sx = 0; this.sy = 0; this.touch = matchMedia('(pointer: coarse)').matches;
    const isField = e => /INPUT|SELECT|TEXTAREA/.test(e.target?.tagName || '');
    const capture = (el, pid) => { try { el.setPointerCapture(pid); } catch {} };
    const drop = (el, pid) => { try { if (el.hasPointerCapture?.(pid)) el.releasePointerCapture(pid); } catch {} };
    addEventListener('keydown', e => { if (!this.on || isField(e)) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat) this.tap.add(e.code); this.keys.add(e.code); });
    addEventListener('keyup', e => this.keys.delete(e.code));
    const looks = new Map(); let pinch = 0, down = null, lastUp = 0, hoverLast = null; // a short press without dragging is a click; moving/dragging turns the view
    const freeCanvas = () => { for (const pid of looks.keys()) drop(canvas, pid); looks.clear(); down = null; pinch = 0; hoverLast = null; };
    const end = e => { looks.delete(e.pointerId); pinch = 0; if (!looks.size) down = null; };
    canvas.addEventListener('pointerdown', e => { if (!this.on) return; capture(canvas, e.pointerId); hoverLast = null; looks.set(e.pointerId, [e.clientX, e.clientY]); down = looks.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, t: e.timeStamp, m: 0 } : null; if (e.pointerType === 'touch') this.showTouch(); });
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') this.hover = [e.clientX, e.clientY];
      const p = looks.get(e.pointerId);
      if (!p) {
        if (this.on && e.pointerType === 'mouse' && !looks.size) {
          if (hoverLast) {
            const dx = e.clientX - hoverLast[0], dy = e.clientY - hoverLast[1];
            if (Math.hypot(dx, dy) < 80) { this.lookX += dx * 0.55; this.lookY += dy * 0.35; }
          }
          hoverLast = [e.clientX, e.clientY];
        }
        return;
      }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (looks.size === 2) { const [a, b] = [...looks.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom += (pinch - d) * .02; pinch = d; } else { if (down) { down.m += Math.hypot(dx, dy); if (down.m < 6) return; if (!down.drag) { down.drag = true; this.lookX += e.clientX - down.x; this.lookY += e.clientY - down.y; return; } } this.lookX += dx; this.lookY += dy; }
    });
    canvas.addEventListener('pointerup', e => { if (down && this.on && looks.size === 1 && !down.drag && e.timeStamp - down.t < 450) { this.click = { x: e.clientX, y: e.clientY, run: e.timeStamp - lastUp < 380, touch: e.pointerType === 'touch' }; lastUp = e.timeStamp; } down = null; end(e); drop(canvas, e.pointerId); });
    canvas.addEventListener('pointerleave', () => { this.hover = null; hoverLast = null; });
    canvas.addEventListener('pointercancel', e => { end(e); down = null; });
    canvas.addEventListener('lostpointercapture', e => { end(e); down = null; });
    canvas.addEventListener('wheel', e => { if (this.on) { e.preventDefault(); this.zoom += Math.sign(e.deltaY) * .6; } }, { passive: false }); canvas.addEventListener('contextmenu', e => e.preventDefault());
    // joystick: starts wherever the thumb lands inside its zone
    const knob = stick.querySelector('i'), base = stick.querySelector('b'); let id = null, ox = 0, oy = 0; const R = 46;
    const set = e => { let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px,${y}px)`; this.sx = x / R; this.sy = -y / R; };
    const freeStick = () => { if (id !== null) drop(stick, id); id = null; this.sx = this.sy = 0; knob.style.transform = ''; base.style.left = base.style.top = ''; stick.classList.remove('live'); };
    stick.addEventListener('pointerdown', e => { id = e.pointerId; capture(stick, id); const r = stick.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.left = ox - r.left + 'px'; base.style.top = oy - r.top + 'px'; stick.classList.add('live'); set(e); e.preventDefault(); });
    stick.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
    const off = e => { if (e.pointerId !== id) return; freeStick(); }; stick.addEventListener('pointerup', off); stick.addEventListener('pointercancel', off); stick.addEventListener('lostpointercapture', off);
    const btnOff = [];
    for (const b of buttons) { const c = b.dataset.key; b.addEventListener('pointerdown', e => { e.preventDefault(); capture(b, e.pointerId); this.tap.add(c); this.held.add(c); b.classList.add('live'); }); const up = () => { this.held.delete(c); b.classList.remove('live'); }; btnOff.push(up); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('click', e => { if (e.detail === 0) this.tap.add(c); }); }
    // Two-handed driving: the left thumb slides left and right, the right thumb works the pedals.
    this.steer = 0; this.foot = { gas: 0, brake: 0, boost: 0 }; this.boost = false; if (wheel) { let w = null; const kn = wheel.querySelector('i'), put = e => { const r = wheel.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .36))); this.steer = Math.sign(x) * Math.abs(x) ** 1.35; kn.style.transform = `translateX(${x * r.width * .3}px)`; wheel.dataset.d = x < -.15 ? 'l' : x > .15 ? 'r' : ''; }, let_ = e => { if (e.pointerId !== w) return; w = null; this.steer = 0; kn.style.transform = ''; wheel.dataset.d = ''; wheel.classList.remove('live'); };
      this.freeWheel = () => { if (w !== null) drop(wheel, w); w = null; this.steer = 0; kn.style.transform = ''; wheel.dataset.d = ''; wheel.classList.remove('live'); this.foot.gas = this.foot.brake = this.foot.boost = 0; for (const b of pedals) b.classList.remove('live'); };
      wheel.addEventListener('pointerdown', e => { e.preventDefault(); w = e.pointerId; capture(wheel, w); wheel.classList.add('live'); put(e); }); wheel.addEventListener('pointermove', e => { if (e.pointerId === w) put(e); }); wheel.addEventListener('pointerup', let_); wheel.addEventListener('pointercancel', let_); wheel.addEventListener('lostpointercapture', let_); }
    for (const b of pedals) { const k = b.dataset.foot; b.addEventListener('pointerdown', e => { e.preventDefault(); capture(b, e.pointerId); this.foot[k] = performance.now(); b.classList.add('live'); }); const up = () => { this.foot[k] = 0; b.classList.remove('live'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); }
    this.release = () => { freeCanvas(); freeStick(); this.freeWheel?.(); this.keys.clear(); this.held.clear(); this.tap.clear(); this.click = null; this.lookX = this.lookY = this.zoom = 0; for (const u of btnOff) u(); };
    addEventListener('blur', () => this.release());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.release(); });
    addEventListener('touchstart', () => this.showTouch(), { passive: true, once: true }); if (this.touch) this.showTouch();
  }
  get on() { return this._on; }
  set on(v) { v = !!v; if (this._on && !v) this.release?.(); this._on = v; }
  showTouch() { this.touch = true; document.documentElement.classList.add('touch'); }
  read() {
    const now = performance.now(), foot = p => this.foot[p] ? Math.min(1, .45 + (now - this.foot[p]) / 500) : 0; // a pedal goes down over a third of a second
    const k = (...c) => c.some(x => this.keys.has(x)) ? 1 : 0;
    this.mx = Math.max(-1, Math.min(1, k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + this.sx + this.steer)); this.my = Math.max(-1, Math.min(1, k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + this.sy + foot('gas') - foot('brake')));
    this.run = !!k('ShiftLeft', 'ShiftRight') || this.held.has('ShiftLeft'); this.boost = !!k('ShiftLeft', 'ShiftRight') && this.my > 0 || !!this.foot.boost; this.brake = !!k('Space') || this.held.has('Space');
  }
  hit(c) { const h = this.tap.has(c); this.tap.delete(c); return h; }
  clearFrame() { this.lookX = this.lookY = this.zoom = 0; this.click = null; this.tap.clear(); }
}
