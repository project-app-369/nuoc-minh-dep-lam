// The festival band. Songs written for this game and played live by the browser: drums, bass, chords, a singing lead, all from oscillators.
const PENT = { min: [0, 3, 5, 7, 10], maj: [0, 2, 4, 7, 9] }, hz = m => 440 * 2 ** ((m - 69) / 12);
// Melody: eighth notes, a number is a step of the five-note scale, - holds, . rests. Chords: [root in semitones from the key, minor?] per bar.
export const SONGS = {
  gio: { n: 'Gió Về Bãi Sau', bpm: 124, key: 57, scale: 'min', chords: [[0, 1], [-4, 0], [3, 0], [-2, 0]], parts: [
    { bars: 4, e: .35, p: 'dh' }, { bars: 8, e: .5, p: 'kbcv', m: 'a' }, { bars: 4, e: .7, p: 'khsbc+' }, { bars: 8, e: 1, p: 'khsbcav', m: 'b' }, { bars: 8, e: .6, p: 'khbcv', m: 'a' }, { bars: 4, e: .75, p: 'hsc+' }, { bars: 8, e: 1, p: 'khsbcav', m: 'b' }, { bars: 4, e: .9, p: 'khsba' }],
    mel: { a: ['4 - 5 - 4 3 2 -', '. 2 3 4 3 - . .', '4 - 5 - 7 5 4 -', '. 4 3 2 3 - . .'], b: ['7 - 7 8 7 5 4 5', '7 - - . 5 7 8 -', '9 - 8 7 5 - 7 -', '5 4 5 - - . 4 5'] } },
  ghe: { n: 'Đèn Ghe Ngoài Khơi', bpm: 84, key: 62, scale: 'maj', soft: 1, chords: [[0, 0], [-3, 1], [5, 0], [7, 0]], parts: [
    { bars: 2, e: .2, p: 'c' }, { bars: 8, e: .3, p: 'cv', m: 'a' }, { bars: 8, e: .65, p: 'khsbcv', m: 'b' }, { bars: 4, e: .4, p: 'kbca' }, { bars: 8, e: .8, p: 'khsbcav', m: 'b' }, { bars: 2, e: .2, p: 'c' }],
    mel: { a: ['3 - - 4 5 - 4 3', '2 - - - . . 1 2', '3 - 4 - 5 - 7 -', '5 - - - . . . .'], b: ['7 - - 8 7 5 4 -', '5 - - - . 4 5 7', '8 - 7 5 4 - 5 -', '4 3 4 - - - . .'] } },
  dep: { n: 'Nước Mình Đẹp Lắm', bpm: 132, key: 64, scale: 'min', chords: [[0, 1], [3, 0], [-2, 0], [-4, 0]], parts: [
    { bars: 4, e: .6, p: 'kd+' }, { bars: 8, e: .6, p: 'khbcv', m: 'a' }, { bars: 4, e: .8, p: 'khsbc+' }, { bars: 16, e: 1, p: 'khsbcav', m: 'b' }, { bars: 4, e: .5, p: 'dc' }, { bars: 16, e: 1, p: 'khsbcav', m: 'b' }],
    mel: { a: ['2 4 5 4 5 7 5 -', '4 5 4 2 4 - . .', '5 7 8 7 5 7 5 4', '2 4 5 - - . . .'], b: ['7 - 5 7 9 - 8 7', '8 - 7 5 7 - - .', '5 - 4 5 7 - 8 9', '7 - - - 5 7 8 9'] } }
};
for (const s of Object.values(SONGS)) { s.beat = 60 / s.bpm; s.bar = s.beat * 4; s.bars = s.parts.reduce((n, p) => n + p.bars, 0); s.len = s.bars * s.bar; for (const k in s.mel) s.mel[k] = s.mel[k].map(l => l.split(' ')); }

export class Band {
  constructor(sound) { this.sound = sound; this.song = null; this.vol = 0; }
  get ctx() { return this.sound.ctx; }
  bus() { // everything goes through one volume and one filter: far away only the bass is left
    const c = this.ctx; if (!c || this.out) return !!c; this.out = c.createGain(); this.out.gain.value = 0; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 900; const k = c.createDynamicsCompressor(); this.out.connect(this.lp).connect(k).connect(this.sound.master);
    this.air = c.createGain(); this.air.gain.value = .0; this.air.connect(this.sound.master); this.crowd = c.createBufferSource(); this.crowd.buffer = this.sound.buf; this.crowd.loop = true; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 1050; b.Q.value = .8; this.cheerG = c.createGain(); this.cheerG.gain.value = .02; this.crowd.connect(b).connect(this.cheerG).connect(this.air); this.crowd.start(); return true;
  }
  play(id, at = 0) { this.song = SONGS[id]; this.id = id; this.t = at; this.done = Math.ceil(at / this.song.bar - .02); }
  stop() { this.song = null; if (this.out) { const t = this.ctx.currentTime; this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(0, t, .4); this.vol = 0; } }
  calm(on) { this.soft = on; }
  // now: seconds into the song. Returns nothing; read beat, bar, energy, part.
  tick(now, dist, away) {
    const s = this.song; if (!this.bus()) { this.t = now; return; } const c = this.ctx, t = c.currentTime, near = away ? .1 : 1 / (1 + (dist / 48) ** 2), v = s ? 1.1 * near : 0; if (Math.abs(v - this.vol) > .01 || !v) { this.vol = v; this.out.gain.setTargetAtTime(v, t, .25); } this.lp.frequency.setTargetAtTime(500 + 15000 * near * near, t, .3); this.air.gain.setTargetAtTime(this.on ? .8 * Math.min(1, near * 1.6) : 0, t, .4);
    if (!s) return; this.t = now; const k = Math.floor((now + .35) / s.bar); if (k >= this.done && k < s.bars && k >= 0) { this.done = k + 1; const T = t + k * s.bar - now; if (T > t - .08) this.write(s, k, Math.max(T, t + .01)); }
  }
  get state() { const s = this.song; if (!s) return { beat: 0, bar: 0, e: 0, pulse: 0, sing: false }; let n = Math.max(0, Math.floor(this.t / s.bar)), i = 0; while (i < s.parts.length - 1 && n >= s.parts[i].bars) n -= s.parts[i++].bars; const p = s.parts[i], b = this.t / s.beat, o = this.t < 0 || this.t > s.len; return { beat: b, bar: Math.floor(b / 4), e: o ? 0 : p.e, pulse: o ? 0 : Math.exp(-(b - Math.floor(b)) * 4), sing: !o && p.p.includes('v'), i, up: p.p.includes('+'), k: n / p.bars, soft: s.soft }; }
  cheer(k = 1) { if (!this.bus()) return; const t = this.ctx.currentTime, g = this.cheerG.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.02 + .22 * k, t, .18); g.setTargetAtTime(.035, t + 1 + k, 1.1); for (let i = 0; i < 4 * k; i++) this.tone('sine', 1500 + Math.random() * 900, t + Math.random() * 1.2, .28, .012, this.air, 2300 + Math.random() * 700); }
  tone(type, f, t, l, v, to = this.out, f2, a = .006) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + l * .7); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(to); o.start(t); o.stop(t + l + .03); return o; }
  hiss(f, t, l, v, type = 'highpass', to = this.out, q = .7) { const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.sound.buf; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 2); s.stop(t + l + .03); }
  voice(m, t, l, v, from) { // a sung "a": a saw through three throat bands, sliding in, with vibrato on long notes
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = hz(m); o.type = 'sawtooth'; o2.type = 'triangle'; for (const x of [o, o2]) { x.frequency.setValueAtTime(from ? hz(from) : f * .97, t); x.frequency.exponentialRampToValueAtTime(f, t + .06); } if (l > .45) { const w = c.createOscillator(), d = c.createGain(); w.frequency.value = 5.4; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * .012, t + l * .6); w.connect(d); d.connect(o.frequency); d.connect(o2.frequency); w.start(t); w.stop(t + l + .1); }
    for (const [q, k, r] of [[760, 1, 5], [1240, .55, 7], [2700, .3, 8]]) { const b = c.createBiquadFilter(), h = c.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = r; h.gain.value = k; o.connect(b).connect(h).connect(g); } const d2 = c.createGain(); d2.gain.value = .22; o2.connect(d2).connect(g); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .035); g.gain.setValueAtTime(v, t + Math.max(.04, l - .09)); g.gain.exponentialRampToValueAtTime(.0001, t + l); g.connect(this.out); for (const x of [o, o2]) { x.start(t); x.stop(t + l + .05); }
  }
  write(s, k, T) { // one bar, a third of a second ahead
    let n = k, i = 0; while (n >= s.parts[i].bars) n -= s.parts[i++].bars; const P = s.parts[i], has = q => P.p.includes(q), b = s.beat, [r, minor] = s.chords[k % 4], root = s.key + r, last = n === P.bars - 1;
    if (has('k')) for (let q = 0; q < 4; q++) if (!s.soft || q % 2 === 0) this.tone('sine', 150, T + q * b, .26, .85, this.out, 42); if (has('s')) for (const q of [1, 3]) { this.hiss(1700, T + q * b, .17, .4, 'bandpass'); this.tone('triangle', 210, T + q * b, .1, .25, this.out, 130); }
    if (has('h')) for (let q = 0; q < 8; q++) this.hiss(q % 2 ? 7500 : 10000, T + q * b / 2, q % 2 && !s.soft ? .09 : .035, q % 2 ? .13 : .07); if (has('d')) [0, .75, 1.5, 2, 2.75, 3.25, 3.5].forEach((q, j) => this.tone('sine', j % 3 ? 190 : 120, T + q * b, .3, j % 3 ? .3 : .5, this.out, j % 3 ? 120 : 62)); if (has('+')) for (let q = 0; q < (last ? 16 : 8); q++) this.hiss(1400 + n * 300 + q * 60, T + q * b * (last ? .25 : .5), .08, .1 + .2 * (n + q / 16) / P.bars, 'bandpass');
    if (has('b')) for (const q of s.soft ? [0, 1.5, 2, 3] : [.5, .75, 1.5, 1.75, 2.5, 2.75, 3.5, 3.75]) { const f = hz(root - 24 + (q === 3.75 || q === 3 ? 7 : 0)); this.tone('sawtooth', f, T + q * b, s.soft ? .5 : .16, .13); this.tone('sine', f, T + q * b, s.soft ? .6 : .2, .4); }
    if (has('c')) { const C = [0, minor ? 3 : 4, 7, 12]; if (s.soft || P.e < .55) for (let q = 0; q < 8; q++) this.tone('triangle', hz(root + C[[0, 1, 2, 3, 2, 1, 2, 1][q]]), T + q * b / 2, .7, .11); else for (const q of [0, 1.5, 2.5]) for (const h of C.slice(0, 3)) this.tone('sawtooth', hz(root + h), T + q * b, .32, .055); }
    if (has('a')) for (let q = 0; q < 16; q += s.soft ? 2 : 1) this.tone('square', hz(s.key + 24 + PENT[s.scale][(q * 3 + k) % 5]), T + q * b / 4, .11, .026);
    if (has('v')) { const L = s.mel[P.m][n % 4], sc = PENT[s.scale], up = P.bars > 8 && n >= 8 ? 0 : 0; let was = 0; for (let q = 0; q < 8; q++) { const x = L[q]; if (x === '-' || x === '.') continue; let l = 1; while (q + l < 8 && L[q + l] === '-') l++; const m = s.key + (s.key > 60 ? 0 : 12) + up + sc[(x - 1) % 5] + 12 * ((x - 1) / 5 | 0) - (s.key > 60 ? 12 : 12); this.voice(m + (m < 55 ? 12 : 0), T + q * b / 2, l * b / 2 * .96, .34, was); if (P.e > .9) this.voice(m + (m < 55 ? 12 : 0) + 12, T + q * b / 2, l * b / 2 * .9, .09, 0); was = m + (m < 55 ? 12 : 0); } }
    if (n === 0 && P.e > .7) { this.hiss(5200, T, 1.6, .22); this.cheer(P.e); }
  }
  // ---- fireworks: a thud that arrives late, a crackle, a whistle ----
  boom(d, k, crackle) { if (!this.bus()) return; const c = this.ctx, t = c.currentTime + Math.min(3, d / 343), v = Math.min(.9, .8 * k * 90 / (90 + d)); this.tone('sine', 95, t, .9, v, this.sound.master, 30); this.hiss(420, t, .8, v * .8, 'lowpass', this.sound.master); this.hiss(1500, t, .16, v * .35, 'bandpass', this.sound.master); if (crackle) for (let i = 0; i < 26; i++) this.hiss(3200 + Math.random() * 2500, t + .5 + Math.random() * 1.3, .03, v * .16 * Math.random() + .001, 'bandpass', this.sound.master, 3); }
  whistle(d) { if (!this.bus()) return; const t = this.ctx.currentTime + d / 343; this.tone('sine', 900, t, 1.1, .018, this.sound.master, 2400, .2); }
}
