// Procedural Web Audio API soundscape for Da Lat:
// - Pine forest wind (filtered noise modulated by wind strength)
// - Gentle drizzle patter (soft high-band noise when rain > 0)
// - Nha tho Con Ga church bell chime (harmonic metallic bell)

export function createDaLatAudio() {
  let ctx = null, master = null, windGain = null, rainGain = null, on = true, started = false;

  function makeNoiseBuffer(ac, secs = 3) {
    const len = ac.sampleRate * secs;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      d[i] = last * 2.8;
    }
    return buf;
  }

  function start() {
    if (started) { if (ctx?.state === 'suspended') ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = on ? 0.45 : 0;
      master.connect(ctx.destination);

      const noiseBuf = makeNoiseBuffer(ctx, 4);

      // Pine wind (low-mid bandpass noise)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf; windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass'; windFilter.frequency.value = 340; windFilter.Q.value = 0.7;
      windGain = ctx.createGain(); windGain.gain.value = 0.12;
      windSrc.connect(windFilter).connect(windGain).connect(master);
      windSrc.start();

      // Drizzle patter (soft highpass noise)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf; rainSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'highpass'; rainFilter.frequency.value = 1800;
      rainGain = ctx.createGain(); rainGain.gain.value = 0;
      rainSrc.connect(rainFilter).connect(rainGain).connect(master);
      rainSrc.start();

      started = true;
    } catch { /* audio unavailable */ }
  }

  function update(wind = 0.4, rain = 0) {
    if (!started || !ctx) return;
    const t = ctx.currentTime;
    if (windGain) windGain.gain.setTargetAtTime(0.06 + wind * 0.18, t, 0.4);
    if (rainGain) rainGain.gain.setTargetAtTime(rain * 0.22, t, 0.4);
  }

  function ringBell() {
    if (!on) return;
    if (!started) start();
    if (!ctx || !master) return;
    const t0 = ctx.currentTime;
    // Deep cathedral bell harmonics (D4-ish fundamental)
    const freqs = [293.66, 587.33, 704.0, 880.0];
    const gains = [0.22, 0.1, 0.06, 0.04];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gains[idx], t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.8 - idx * 0.5);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 4.0);
    });
  }

  function playTrainWhistle() {
    if (!on) return;
    if (!started) start();
    if (!ctx || !master) return;
    const t0 = ctx.currentTime;
    // Warm vintage steam-train dual-tone whistle
    for (const [f, gainVal] of [[311.13, 0.14], [392.0, 0.12], [466.16, 0.08]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * 0.96, t0);
      osc.frequency.linearRampToValueAtTime(f, t0 + 0.18);
      osc.frequency.setValueAtTime(f, t0 + 1.3);
      osc.frequency.linearRampToValueAtTime(f * 0.94, t0 + 1.9);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainVal, t0 + 0.12);
      g.gain.setValueAtTime(gainVal, t0 + 1.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.0);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 2.05);
    }
  }

  function setEnabled(v) {
    on = !!v;
    if (master && ctx) master.gain.setTargetAtTime(on ? 0.45 : 0, ctx.currentTime, 0.15);
  }

  return { start, update, ringBell, playTrainWhistle, setEnabled, get enabled() { return on; } };
}
