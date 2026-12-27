// Engine, sea and horn, synthesised so there is nothing to download.
export class Sound {
  constructor() { this.on = true; this.ctx = null; }
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const c = this.ctx = new A(), m = this.master = c.createGain(); m.gain.value = this.on ? .5 : 0; m.connect(c.destination);
      const buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = (f, q, type) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(); return { g, b }; };
      this.sea = noise(520, .4, 'lowpass'); this.wind = noise(900, .6, 'bandpass'); this.tyres = noise(1900, 5, 'bandpass'); this.rain = noise(2600, .3, 'highpass'); this.rain2 = noise(700, .5, 'bandpass'); this.gale = noise(320, 1.4, 'bandpass'); this.buf = buf;
      this.o1 = c.createOscillator(); this.o1.type = 'sawtooth'; this.o2 = c.createOscillator(); this.o2.type = 'square'; const f = this.ef = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; const g = this.eg = c.createGain(); g.gain.value = 0; this.o1.connect(f); this.o2.connect(f); f.connect(g).connect(m); this.o1.start(); this.o2.start();
    } catch { this.ctx = null; }
  }
  set(on) { this.on = on; if (this.ctx) this.master.gain.setTargetAtTime(on ? .5 : 0, this.ctx.currentTime, .05); }
  hush(h) { if (this.ctx) this.master.gain.setTargetAtTime(h || !this.on ? 0 : .5, this.ctx.currentTime, .05); }
  update(kind, v, gas, shore, t) {
    if (!this.ctx) return; const n = this.ctx.currentTime, S = (p, x, k = .08) => p.setTargetAtTime(x, n, k);
    S(this.sea.g.gain, shore * (.2 + .13 * Math.sin(t * .7)), .4); S(this.wind.g.gain, Math.min(.1, v * v * .00018));
    if (!kind) { S(this.eg.gain, 0); return; } if (kind === 'dien') { /* an electric motor only hums */ S(this.o1.frequency, 170 + v * 26); S(this.o2.frequency, 85 + v * 13); S(this.ef.frequency, 480 + v * 30); S(this.eg.gain, v < .2 ? 0 : .012 + gas * .016); return; } const T = kind === 'bike' ? [0, 4.5, 8.5, 13, 18, 40] : [0, 6, 11, 17, 25, 60]; let q = 1; while (v > T[q]) q++; const r = v < .4 ? gas * .5 : (.25 + .75 * (v - T[q - 1] * .55) / (T[q] - T[q - 1] * .55)) * (.75 + gas * .3), base = kind === 'bike' ? 62 : 38, f = base * (1 + r * 1.5);
    S(this.o1.frequency, f); S(this.o2.frequency, f * .502); S(this.ef.frequency, 260 + r * 500 + gas * 420); S(this.eg.gain, .05 + gas * .07);
  }
  weather(rain, wind) { if (!this.ctx || !this.rain) return; const n = this.ctx.currentTime, S = (p, x) => p.setTargetAtTime(x, n, .6); S(this.rain.g.gain, rain * .05); S(this.rain2.g.gain, rain * .1); const w = Math.max(0, wind - .3); S(this.gale.g.gain, w * w * .5 * (.7 + .3 * Math.sin(n * .9) * Math.sin(n * .37))); S(this.gale.b.frequency, 300 + 130 * Math.sin(n * .6)); }
  thunder(late, k) { if (!this.ctx || !this.buf) return; const c = this.ctx, t = c.currentTime + late, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; s.loop = true; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(70, t + 3); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.8 * k, t + .06); g.gain.exponentialRampToValueAtTime(.25 * k, t + .5); g.gain.exponentialRampToValueAtTime(.4 * k, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 4); s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 4.1); }
  skid(k) { if (this.ctx) this.tyres.g.gain.setTargetAtTime(k * .16, this.ctx.currentTime, .05); }
  thud(k) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + .18); g.gain.setValueAtTime(.12 + k * .5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(this.master); o.start(t); o.stop(t + .32); this.blip(900 + k * 500, 0, .05, 'sawtooth', .05 * k + .01); }
  horn(kind) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.setValueAtTime(.16, t + .26); g.gain.exponentialRampToValueAtTime(.0001, t + .34); g.connect(this.master); for (const f of kind === 'car' ? [392, 494] : [587, 740]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + .36); } }
  blip(f, at, len, type = 'square', g0 = .06) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + len); }
  splash(k) { if (!this.ctx || !this.buf) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(480, t + .35); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02 + k * .22, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .25 + k * .4); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 2); s.stop(t + .8); }
  locked() { this.blip(180, 0, .09); this.blip(140, .13, .12); }
  unlock() { this.blip(1200, 0, .06, 'triangle', .14); this.blip(1700, .09, .1, 'triangle', .14); }
  chime() { if (!this.ctx) return; const c = this.ctx; [523, 659, 784, 1047].forEach((f, i) => { const t = c.currentTime + i * .09, o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g).connect(this.master); o.start(t); o.stop(t + .55); }); }
}
