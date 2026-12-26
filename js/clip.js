// "Clip 15 giây": the last seconds of play are always at hand. When something happens (a fall, a whistle, a rare meeting) they are kept with what follows,
// then cut to our own music into an upright video. Everything stays on this device; nothing is saved between visits.
import { Out, esc, wrap, fit, TAG, INK, CREAM, RED, GOLD, HEAD, BODY } from './out.js';

const W = 720, H = 1280, BPM = 128, BEAT = 60 / BPM, BAR = BEAT * 4, BARS = 8, END = 7 * BAR, TOTAL = BARS * BAR, MAX = 6; // 8 bars at 128 beats a minute are 15 seconds sharp
const PRE = 1.9, POST = 3.6, CUTS = { 1: [7], 2: [3, 4], 3: [2, 2, 3] };
const WORDS = {
  nga: ['Tay lái lụa mà rách', 'Ôm đường cho đỡ nhớ', 'Té có nghệ thuật', 'Mặt đường: ủa quen quen', 'Hạ cánh hơi gấp'], cop: ['Tuýt! Mời tấp vô lề', 'Ra đường quên coi ngày', 'Xe ngon mà gặp chú', 'Hết hồn chưa'], hiem: ['Ủa ai kìa?!', 'Hên hết phần năm sau', 'Nói không ai tin luôn', 'Gặp ngoài đường nha']
}, NAME = { nga: 'Té xe', cop: 'Bị tuýt còi', hiem: 'Gặp nhân vật hiếm' };
const pick = a => a[Math.random() * a.length | 0], ease = t => 1 - (1 - t) ** 3;
export const kindOf = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';

export class Clip extends Out {
  constructor(A) {
    super(A, 'clip', 'Clip 15 giây'); this.pool = []; this.ring = []; this.M = []; this.cur = null; this.last = 0; this.busy = 0; this.on = A.store.get('clip', true) && !!kindOf(); this.told = 0; this.c = Object.assign(document.createElement('canvas'), { width: W, height: H }); this.sel = new Set();
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop('Clip bị ngắt vì bạn rời màn hình. Dựng lại nhé'); });
  }
  size() { const l = this.A.level(); return l === 'high' ? [540, 960, 15] : l === 'mid' ? [432, 768, 12] : [360, 640, 10]; }
  // ---------- keeping the last seconds ----------
  grab(cv, t) { // after each picture of the game
    const G = this.A.G; if (!this.on || (G.mode !== 'play' && G.mode !== 'talk') || G.busy) return; const [w, h, fps] = this.size(); if (t - this.last < 1 / fps - .004) return; if (t - this.last > .8 && !this.cur) this.empty(); this.last = t;
    if (this.wide !== w) { this.empty(); this.pool = []; this.made = 0; this.wide = w; } let c = this.pool.pop(); if (!c) { if (this.made < Math.ceil(PRE * fps) + 10) { this.made++; c = document.createElement('canvas'); c.width = w; c.height = h; c.g = c.getContext('2d', { alpha: false }); } else if (!this.cur && this.ring.length) c = this.ring.shift().c; else return; }
    const k = Math.min(cv.width / w, cv.height / h), sw = w * k, sh = h * k; c.g.drawImage(cv, (cv.width - sw) / 2, (cv.height - sh) / 2, sw, sh, 0, 0, w, h); this.ring.push({ c, t });
    if (this.cur) { if (t > this.cur.until) this.cur.end = 1; } else while (this.ring.length && t - this.ring[0].t > PRE) this.pool.push(this.ring.shift().c); this.pump();
  }
  empty() { for (const f of this.ring) this.pool.push(f.c); this.ring = []; }
  mark(kind, sub = '') { // something worth keeping happens now
    if (!this.on || this.cur || !this.box.hidden) return; const t = this.last || performance.now() / 1000; this.cur = { kind, sub, w: pick(WORDS[kind]), t0: t, until: t + POST, p: this.A.here() || 'Vũng Tàu', F: [] }; this.pump();
  }
  pump() { // pictures become small files one at a time, so the game never waits
    const C = this.cur; if (!C || this.busy) return; const f = this.ring[0]; if (!f) { if (C.end) this.keep(C); return; } if (C.end && f.t > C.until) { this.keep(C); return; } this.busy = 1; this.ring.shift(); f.c.toBlob(b => { this.busy = 0; this.pool.push(f.c); if (b) C.F.push({ b, t: f.t - C.t0 }); if (C === this.cur) this.pump(); }, 'image/jpeg', .84);
  }
  keep(C) { this.cur = null; if (C.F.length < 12) return; C.url = URL.createObjectURL(C.F[C.F.findIndex(f => f.t > .3)]?.b || C.F.at(-1).b); this.M.unshift(C); for (const o of this.M.splice(MAX)) { URL.revokeObjectURL(o.url); this.sel.delete(o); } if (this.told++ < 2) this.A.toast('Đã giữ cảnh này. Mở Điện thoại, chọn Clip để dựng video'); }
  // ---------- the page ----------
  open() { this.sel = new Set(this.M.slice(0, 3)); this.show(); this.list(); }
  shut() { this.stop(); super.shut(); }
  list() {
    const n = this.sel.size, can = !!kindOf(); this.page('Clip 15 giây', this.c, !can ? '<p>Trình duyệt này chưa quay được video. Bạn cập nhật máy, hoặc mở bằng Chrome hay Safari mới nhé.</p>' : `${this.M.length ? `<div class="strip">${this.M.map((m, i) => `<button type="button" data-k="pick" data-v="${i}" aria-pressed="${this.sel.has(m)}"><img alt="" src="${m.url}">${esc(m.sub && m.kind === 'hiem' ? m.sub : NAME[m.kind])}</button>`).join('')}</div>` : ''}<p>${this.M.length ? 'Chọn tối đa 3 cảnh. Dựng mất đúng 15 giây, bạn xem và nghe luôn trong lúc chờ.' : this.on ? 'Chưa có cảnh nào. Cứ chơi đi: té xe, bị tuýt còi hoặc gặp nhân vật hiếm là game tự giữ lại.' : 'Đang tắt tự giữ cảnh.'}</p><div class="r"><button type="button" class="go" data-k="make" ${n ? '' : 'disabled'}>Dựng clip</button><button type="button" data-k="auto">${this.on ? 'Tắt tự giữ cảnh' : 'Bật tự giữ cảnh'}</button></div>`);
    this.cover();
  }
  async cover() { const g = this.c.getContext('2d'), m = [...this.sel][0]; if (!m) { this.end(g, 9); return; } const f = await createImageBitmap(m.F.find(f => f.t > .3)?.b || m.F.at(-1).b); if (!this.run) { this.back(g, f, 1); this.title(g, m, 1, 0); } f.close(); }
  tap(k, v) {
    if (k === 'x') this.shut(); if (k === 'pick') { const m = this.M[+v]; if (this.sel.has(m)) this.sel.delete(m); else { if (this.sel.size > 2) this.sel.delete([...this.sel][0]); this.sel.add(m); } this.list(); } if (k === 'auto') { this.on = !this.on; this.A.store.set('clip', this.on); if (!this.on) { this.empty(); this.pool = []; this.made = 0; this.cur = null; } this.list(); }
    if (k === 'make') this.make(); if (k === 'list') { this.stop(); this.list(); } if (k === 'share') this.share(); if (k === 'save') this.save();
  }
  // ---------- cutting ----------
  plan(L) { // which moment of which scene is on screen at each second
    let b = 0; const B = CUTS[L.length]; return L.map((m, i) => { const a = b * BAR; b += B[i]; const T = B[i] * BAR, t0 = m.F[0].t, t1 = m.F.at(-1).t, F = t1 - t0, S = { m, a, z: a + T }; if (T > F + 2) { const s0 = Math.max(t0, -.5), k = Math.min(1, (t1 - s0) / (T - F)); S.at = t => t < F ? [t0 + t, 0] : [Math.min(t1, s0 + (t - F) * Math.max(.3, k)), 1]; S.hit = -t0; } else { const s = Math.max(t0, Math.min(-.9, t1 - T)), k = Math.min(1, (t1 - s) / T); S.at = t => [s + t * k, 0]; S.hit = -s / k; } return S; });
  }
  async make() {
    const A = this.A, type = kindOf(), L = [...this.sel].sort((a, b) => this.M.indexOf(b) - this.M.indexOf(a)); if (!L.length || this.run) return; A.sound.start(); const ctx = A.sound.ctx; if (!ctx) { A.toast('Máy này chưa phát được nhạc nên chưa dựng clip được'); return; } try { await ctx.resume?.(); } catch { }
    await Promise.race([Promise.all([document.fonts?.load('40px "Dela Gothic One"', 'Nước mình đẹp lắm'), document.fonts?.load('700 40px "Be Vietnam Pro"', 'ấ')]), new Promise(r => setTimeout(r, 1200))]).catch(() => { });
    const P = this.plan(L), run = this.run = { on: 1, P, B: new Map() }, g = this.c.getContext('2d'), out = ctx.createMediaStreamDestination(), bus = run.bus = ctx.createGain(); bus.gain.value = A.sound.on ? .8 : 0; const rec = ctx.createGain(); rec.gain.value = .8; const mix = ctx.createDynamicsCompressor(); mix.connect(bus).connect(ctx.destination); mix.connect(rec).connect(out); A.sound.hush?.(true);
    this.page('Đang dựng clip', this.c, '<p>Giữ màn hình này mở, còn <b id="left">15</b> giây.</p><div class="r"><button type="button" data-k="list">Dừng lại</button></div>');
    await this.feed(run, 0); if (!run.on) return; let S, R; try { S = this.c.captureStream(30); for (const t of out.stream.getAudioTracks()) S.addTrack(t); R = run.R = new MediaRecorder(S, { mimeType: type, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128e3 }); } catch { this.stop(); this.list(); A.toast('Máy này chưa quay được video'); return; }
    const parts = []; R.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; R.onstop = () => { S.getTracks().forEach(t => t.stop()); if (!run.good) return; this.run = null; A.sound.hush?.(false); const t = type.split(';')[0], b = new Blob(parts, { type: t }); this.give(b, `nuoc-minh-dep-lam-clip.${t.endsWith('mp4') ? 'mp4' : 'webm'}`, L.map(m => m.w).join('. ')); this.done(); };
    this.frame(g, run, 0); R.start(); const t0 = run.t0 = ctx.currentTime + .06; run.nodes = music(ctx, mix, t0, P); const left = this.box.querySelector('#left');
    const go = () => { if (!run.on) return; const t = Math.max(0, ctx.currentTime - t0); if (t >= TOTAL) { run.on = 0; run.good = 1; setTimeout(() => R.state !== 'inactive' && R.stop(), 60); return; } this.feed(run, t); this.frame(g, run, t); left.textContent = Math.ceil(TOTAL - t); requestAnimationFrame(go); }; go();
  }
  stop(why) { const r = this.run; if (!r) return; this.run = null; r.on = 0; try { r.R?.state !== 'inactive' && r.R?.stop(); } catch { } r.nodes?.forEach(n => { try { n.stop(); } catch { } }); r.bus?.disconnect(); for (const v of r.B.values()) v?.close?.(); r.B.clear(); this.A.sound.hush?.(false); if (why) { this.list(); this.A.toast(why); } }
  done() { this.page('Clip của bạn đây', `<video src="${this.out.url}" controls playsinline loop autoplay></video>`, `<p>Đăng TikTok, Reels hay Shorts đều vừa khổ. ${this.canSave() || this.canShare() ? '' : this.hold('video')}</p><div class="r">${this.buttons()}<button type="button" data-k="list">Dựng lại</button></div>`); const v = this.box.querySelector('video'); v.volume = this.A.sound.on ? 1 : 0; v.play().catch(() => { }); }
  spot(run, t) { const S = run.P.find(p => t < p.z); if (!S) return null; const [q, slow] = S.at(t - S.a), F = S.m.F; let i = 0, j = F.length - 1; while (i < j) { const m = (i + j + 1) >> 1; F[m].t <= q ? i = m : j = m - 1; } return { S, i, slow }; }
  async feed(run, t) { // unpack the next few pictures, drop those already shown
    const want = new Set(); for (let d = 0; d < .7; d += .05) { const s = this.spot(run, t + d); if (s) want.add(s.S.m.F[s.i]); } for (const [f, v] of run.B) if (!want.has(f) && v !== 1 && run.cur !== v) { v.close(); run.B.delete(f); } const J = []; for (const f of want) if (!run.B.has(f)) { run.B.set(f, 1); J.push(createImageBitmap(f.b).then(v => { if (run.on) run.B.set(f, v); else v.close(); }, () => run.B.delete(f))); } await Promise.all(J);
  }
  // ---------- drawing ----------
  frame(g, run, t) {
    if (t >= END) { this.end(g, t - END); return; } const s = this.spot(run, t), v = run.B.get(s.S.m.F[s.i]); if (v && v !== 1) run.cur = v; const u = t - s.S.a, hit = u - s.S.hit, b = t % BEAT / BEAT; let z = 1.02 + .02 * (1 - b) ** 3 + (hit > 0 && hit < .5 ? .16 * (1 - hit / .5) ** 2 : 0) + (s.slow ? .1 : 0) + (u < .18 ? .22 * (1 - u / .18) : 0);
    if (run.cur) { const q = hit > 0 && hit < .35 ? 14 * (1 - hit / .35) : 0; this.back(g, run.cur, z, Math.sin(t * 90) * q, Math.cos(t * 77) * q); } if (hit > 0 && hit < .09) { g.fillStyle = 'rgba(255,246,223,.75)'; g.fillRect(0, 0, W, H); } this.title(g, s.S.m, Math.min(1, Math.max(0, hit + .25) / .22), t);
    if (s.slow) { g.font = `700 31px ${BODY}`; g.fillStyle = RED; g.fillRect(40, H - 236, g.measureText('CHIẾU CHẬM').width + 32, 54); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('CHIẾU CHẬM', 56, H - 198); }
  }
  back(g, v, z, x = 0, y = 0) { const k = Math.max(W / v.width, H / v.height) * z, w = v.width * k, h = v.height * k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(v, (W - w) / 2 + x, (H - h) / 2 + y, w, h); }
  title(g, m, k, t) {
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (k > 0) { let px = 88, L; do { px -= 2; g.font = `${px}px ${HEAD}`; L = wrap(g, m.w, W - 90); } while ((L.length > 2 || L.some(l => g.measureText(l).width > W - 90)) && px > 40); g.save(); g.translate(W / 2, 216); g.rotate(-.03 + Math.sin(t * 3) * .008); const s = .5 + .5 * ease(k) + (k < 1 ? .12 * Math.sin(k * 3.14) : 0); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2); L.forEach((l, i) => { const y = i * px * 1.22; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(l, 0, y); g.fillStyle = i % 2 ? GOLD : CREAM; g.fillText(l, 0, y); }); const s2 = m.kind === 'hiem' && m.sub ? m.sub : NAME[m.kind]; g.font = `700 36px ${BODY}`; const w = g.measureText(s2).width, y = L.length * px * 1.22 - px * .5; g.fillStyle = RED; g.fillRect(-w / 2 - 22, y - 20, w + 44, 58); g.fillStyle = '#fff'; g.fillText(s2, 0, y + 22); g.restore(); }
    g.fillStyle = 'rgba(16,58,74,.82)'; g.fillRect(0, H - 150, W, 74); g.fillStyle = CREAM; g.textAlign = 'left'; fit(g, 'Nước mình đẹp lắm', 40, H - 101, 380, 34, HEAD); g.textAlign = 'right'; g.fillStyle = GOLD; fit(g, m.p, W - 40, H - 102, 260, 27, BODY); g.textAlign = 'left';
  }
  end(g, t) { // last bar: the name of the game
    g.fillStyle = '#f2692b'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffb648'; g.save(); g.translate(W / 2, H * .42); g.rotate(t * .25); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(1300, -128); g.lineTo(1300, 128); g.fill(); } g.restore(); const k = ease(Math.min(1, t / .3)); g.save(); g.translate(W / 2, H * .4); g.scale(.6 + .4 * k, .6 + .4 * k); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; ['Nước mình', 'đẹp lắm'].forEach((l, i) => { g.font = `104px ${HEAD}`; g.lineWidth = 28; g.strokeStyle = INK; g.strokeText(l, 0, i * 130); g.fillStyle = i ? GOLD : CREAM; g.fillText(l, 0, i * 130); }); g.restore();
    g.textAlign = 'center'; g.fillStyle = INK; g.fillRect(90, H * .62, W - 180, 142); g.fillStyle = CREAM; fit(g, 'Dạo Vũng Tàu 3D trên điện thoại', W / 2, H * .62 + 58, W - 230, 34, BODY); g.fillStyle = GOLD; fit(g, TAG, W / 2, H * .62 + 112, W - 230, 38, BODY); g.textAlign = 'left';
  }
}

// ---------- the music: written for this game, played by the browser. A dance beat under a plucked five-note tune ----------
const N = { G2: 98, A2: 110, C3: 130.81, D3: 146.83, E3: 164.81, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880, C6: 1046.5 };
const BASS = ['A2', 'A2', 'C3', 'G2', 'A2', 'A2', 'D3', 'E3'], TUNE = ['A4 . C5 . D5 E5 . D5 . C5 A4 . C5 . D5 .', 'E5 . G5 . E5 D5 . C5 . D5 E5 . . . E5 G5', 'A5 . G5 . E5 G5 . E5 . D5 C5 . D5 . E5 .', 'D5 . C5 . A4 G4 . A4 . C5 D5 . . . C5 D5', 'E5 . E5 G5 . A5 . G5 E5 . D5 . C5 . D5 .', 'A5 . C6 . A5 G5 . E5 . G5 A5 . . . G5 E5', 'D5 E5 G5 . E5 D5 C5 . D5 C5 A4 . G4 A4 C5 D5', 'A4 . . A4 . . A5 . . . . . . . . .'];
function music(c, to, t0, P) {
  const all = [], keep = n => (all.push(n), n), env = (g, t, v, l, a = .003) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + l); }, out = (n, v, t, l, a) => { const g = c.createGain(); env(g, t, v, l, a); n.connect(g).connect(to); return g; };
  const nb = c.createBuffer(1, c.sampleRate / 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const noise = (t, f, q, v, l, type = 'bandpass') => { const s = keep(c.createBufferSource()), b = c.createBiquadFilter(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); out(b, v, t, l); s.start(t); s.stop(t + l + .02); };
  const osc = (t, type, f, v, l, a) => { const o = keep(c.createOscillator()); o.type = type; o.frequency.setValueAtTime(f, t); out(o, v, t, l, a); o.start(t); o.stop(t + l + .03); return o; }, kick = t => { const o = osc(t, 'sine', 150, .95, .26); o.frequency.exponentialRampToValueAtTime(44, t + .12); };
  const s16 = BEAT / 4; for (let b = 0; b < BARS; b++) {
    const T = t0 + b * BAR, last = b === BARS - 1; for (let k = 0; k < 4; k++) { const t = T + k * BEAT; if (!last || !k) kick(t); if (k % 2 && !last) { noise(t, 1800, .8, .42, .16); noise(t + .012, 2400, .9, .25, .1); } if (!last) { noise(t + BEAT / 2, 8000, .6, .16, .06, 'highpass'); if (b > 1) noise(t + BEAT * .75, 9500, .6, .07, .03, 'highpass'); } }
    const f = N[BASS[b]]; if (!last) for (const k of [2, 3, 6, 7, 10, 11, 14, 15]) { osc(T + k * s16, 'sawtooth', f * (k % 4 === 3 ? 2 : 1), .12, .11); osc(T + k * s16, 'sine', f, .28, .13); } else { osc(T, 'sine', f, .5, 1.5); for (const x of ['A4', 'C5', 'E5', 'A5']) osc(T, 'triangle', N[x], .1, 1.6); }
    TUNE[b].split(' ').forEach((n, k) => { if (n === '.') return; const t = T + k * s16, h = N[n], o = osc(t, 'triangle', h * 1.03, .3, .42); o.frequency.exponentialRampToValueAtTime(h, t + .035); osc(t, 'square', h * 2, .035, .12); if (b > 3) osc(t + s16 * 1.5, 'triangle', h, .08, .3); });
  }
  for (const p of P) { if (p.hit < 0 || p.a + p.hit > p.z) continue; const t = t0 + p.a + p.hit, k = p.m.kind; if (k === 'nga') { noise(t, 300, .5, .9, .4, 'lowpass'); osc(t, 'sine', 190, .7, .35).frequency.exponentialRampToValueAtTime(36, t + .3); noise(t + .05, 3200, 1.5, .4, .25); } if (k === 'cop') for (const e of [0, .22]) { const o = osc(t + e, 'square', 2350, .17, .19, .01), l = keep(c.createOscillator()), g = c.createGain(); l.frequency.value = 34; g.gain.value = 190; l.connect(g).connect(o.frequency); l.start(t + e); l.stop(t + e + .2); } if (k === 'hiem') ['E5', 'A5', 'C6'].forEach((n, i) => osc(t + i * .07, 'triangle', N[n] * 2, .22, .5)); }
  return all;
}
