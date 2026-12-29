// Ambient seaside BGM, extra synthesized SFX, and 3-region Vietnamese Voice (Web Speech API
// with melodic Animal-Crossing-style regional syllable fallback when no vi-VN TTS voice exists).
// Persists user preferences under store keys: am_bgm, am_voice, am_region.

const REGION_CFG = {
  bac: { label: 'Miền Bắc (Hà Nội)', rate: 1.0, pitchM: 0.98, pitchF: 1.18, chatterF: 360, tempo: 1.02 },
  trung: { label: 'Miền Trung (Huế / Nghệ An)', rate: 0.9, pitchM: 0.92, pitchF: 1.08, chatterF: 280, tempo: 0.9 },
  nam: { label: 'Miền Nam (Vũng Tàu / Sài Gòn)', rate: 1.04, pitchM: 0.96, pitchF: 1.12, chatterF: 320, tempo: 1.0 },
  tay: { label: 'Miền Tây', rate: 0.96, pitchM: 0.95, pitchF: 1.14, chatterF: 300, tempo: 0.95 },
  vk: { label: 'Việt kiều', rate: 0.95, pitchM: 1.0, pitchF: 1.15, chatterF: 340, tempo: 0.98 },
};

function regionOf(o, defaultRegion) {
  if (!o) return defaultRegion;
  const from = o.soul?.from || o.from || '';
  if (/Hà Nội|Nam Định/i.test(from)) return 'bac';
  if (/Huế|Nghệ An/i.test(from)) return 'trung';
  if (/miền Tây/i.test(from)) return 'tay';
  if (/Việt kiều/i.test(from)) return 'vk';
  if (/Vũng Tàu|Sài Gòn/i.test(from)) return 'nam';
  return defaultRegion;
}

const CHORDS = {
  // Bright coastal major-7 / add9 progressions by time of day
  morning: [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [196.0, 246.9, 293.7, 392.0]],
  sunset:  [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 329.6, 392.0]],
  night:   [[196.0, 246.9, 293.7, 370.0], [164.8, 196.0, 246.9, 293.7], [130.8, 164.8, 196.0, 246.9], [146.8, 185.0, 220.0, 293.7]],
};

export class AudioPlus {
  constructor(A) {
    this.A = A;
    this.bgmOn = !!A.store.get('am_bgm', 1);
    this.voiceOn = !!A.store.get('am_voice', 1);
    this.region = A.store.get('am_region', 'nam') || 'nam';
    if (!REGION_CFG[this.region]) this.region = 'nam';

    this.stepIdx = 0;
    this.bgmT = 0;
    this.lastSay = 0;
    this.duck = 0;
    this.viVoices = [];
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (this.synth) {
      const loadV = () => {
        try {
          this.viVoices = this.synth.getVoices().filter(v => /^vi\b/i.test(v.lang));
        } catch { this.viVoices = []; }
      };
      loadV();
      try { this.synth.addEventListener?.('voiceschanged', loadV); } catch {}
    }

    this.mountUI();
  }

  mountUI() {
    const st = document.createElement('style');
    st.textContent = `#audbar{pointer-events:auto;display:flex;align-items:center;gap:4px;margin-top:6px;flex-wrap:wrap}
#audbar button,#audbar select{min-height:28px;padding:0 8px;border-radius:8px;border:0;background:rgba(16,58,74,.74);color:#fff6df;font:700 11.5px/1 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,246,223,.24);cursor:pointer}
#audbar button[aria-pressed="false"]{opacity:.55}
#audbar select{max-width:118px}`;
    document.head.append(st);
    const bar = this.bar = document.createElement('div');
    bar.id = 'audbar';
    bar.innerHTML = `<button type="button" data-k="bgm" aria-pressed="${this.bgmOn}" title="Nhạc nền">♫ Nhạc</button>`
      + `<button type="button" data-k="voice" aria-pressed="${this.voiceOn}" title="Giọng nói nhân vật & NPC">🗣 Voice</button>`
      + `<select data-k="reg" title="Giọng vùng miền nhân vật chính">`
      + `<option value="nam">Miền Nam</option><option value="tay">Miền Tây</option><option value="bac">Miền Bắc</option><option value="trung">Miền Trung</option>`
      + `</select>`;
    const sel = bar.querySelector('select');
    sel.value = this.region;
    bar.onclick = e => {
      const k = e.target.closest('button')?.dataset.k;
      if (!k) return;
      this.A.sound?.start?.();
      this.sfx('ui');
      if (k === 'bgm') {
        this.bgmOn = !this.bgmOn;
        this.A.store.set('am_bgm', this.bgmOn ? 1 : 0);
        e.target.setAttribute('aria-pressed', String(this.bgmOn));
      } else if (k === 'voice') {
        this.voiceOn = !this.voiceOn;
        this.A.store.set('am_voice', this.voiceOn ? 1 : 0);
        if (!this.voiceOn) try { this.synth?.cancel(); } catch {}
        e.target.setAttribute('aria-pressed', String(this.voiceOn));
      }
    };
    sel.onchange = () => {
      this.region = sel.value;
      this.A.store.set('am_region', this.region);
      this.sfx('ui');
      this.say(this.A.me, this.region === 'bac' ? 'Xin chào, hôm nay trời đẹp thế.' : this.region === 'trung' ? 'Chào ni, bữa ni biển êm quá trời.' : this.region === 'tay' ? 'Chào bạn nha, ra biển mát dữ thần luôn.' : 'Chào bạn nha, Vũng Tàu nay gió mát quá!', true);
    };
    const host = document.querySelector('#top > div');
    if (host) host.append(bar);
  }

  // ---------- Extra synthesized SFX ----------
  sfx(kind) {
    const s = this.A.sound, c = s?.ctx;
    if (!c || !s.on) return;
    const t = c.currentTime;
    if (kind === 'ui') {
      s.blip(760, 0, .04, 'triangle', .05);
    } else if (kind === 'step') {
      s.blip(115 + Math.random() * 25, 0, .03, 'triangle', .022);
    } else if (kind === 'coin') {
      s.blip(988, 0, .06, 'sine', .09); s.blip(1319, .055, .14, 'sine', .09);
    } else if (kind === 'eat') {
      s.blip(420, 0, .05, 'sine', .06); s.blip(580, .06, .06, 'sine', .06);
    } else if (kind === 'heart') {
      [523, 659, 784, 1047].forEach((f, i) => s.blip(f, i * .055, .18, 'triangle', .06));
    } else if (kind === 'dog') {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(190, t + .11);
      const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 620;
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .13);
      o.connect(fl).connect(g).connect(s.master); o.start(t); o.stop(t + .15);
    } else if (kind === 'shutter') {
      s.blip(2200, 0, .025, 'square', .045); s.blip(1400, .03, .03, 'triangle', .035);
    }
  }

  // ---------- Regional melodic chatter fallback (if browser has no vi-VN TTS voice) ----------
  chatter(text, reg, female, kid) {
    const s = this.A.sound, c = s?.ctx;
    if (!c || !s.on) return;
    const cfg = REGION_CFG[reg] || REGION_CFG.nam;
    const base = (cfg.chatterF || 320) * (kid ? 1.35 : female ? 1.18 : .9);
    const words = Math.min(7, Math.max(2, text.split(/\s+/).length));
    for (let i = 0; i < words; i++) {
      const f = base * (.88 + ((text.charCodeAt(i % text.length) * 17 + i * 31) % 28) / 100);
      s.blip(f, i * (.085 / cfg.tempo), .06, 'sine', .032);
    }
  }

  // ---------- 3-Region Vietnamese Voice ----------
  say(o, text, isMe = false) {
    if (!this.voiceOn || !this.A.sound?.on || !text) return;
    const clean = String(text).replace(/[“”"«»]/g, '').trim();
    if (!clean || clean.length < 2) return;
    const now = performance.now();
    if (!isMe && now - this.lastSay < 1900) return;
    if (!isMe && o && this.A.me && Math.hypot((o.x ?? this.A.me.x) - this.A.me.x, (o.z ?? this.A.me.z) - this.A.me.z) > 18) return;
    this.lastSay = now;
    this.duck = 2.6;

    const reg = isMe ? this.region : regionOf(o, this.region);
    const cfg = REGION_CFG[reg] || REGION_CFG.nam;
    const look = isMe ? this.A.mine?.look : o?.look;
    const female = !!look?.f, kid = look?.age === 'be', aged = look?.age === 'gia' || !!look?.old;

    if (this.synth && this.viVoices.length) {
      try {
        this.synth.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'vi-VN';
        // Pick female/male Vietnamese voice when multiple exist
        const wantF = female ? /female|hoai|my|linh|lan|nu/i : /male|nam|minh|an|hung/i;
        u.voice = this.viVoices.find(v => wantF.test(v.name)) || this.viVoices[0];
        u.rate = Math.max(.75, Math.min(1.25, cfg.rate * (aged ? .9 : kid ? 1.08 : 1)));
        u.pitch = Math.max(.7, Math.min(1.5, (female ? cfg.pitchF : cfg.pitchM) * (kid ? 1.25 : aged ? .92 : 1)));
        u.volume = isMe ? .85 : .72;
        this.synth.speak(u);
        return;
      } catch {}
    }
    this.chatter(clean, reg, female, kid);
  }

  // ---------- Synthesized coastal acoustic / lo-fi BGM ----------
  playChord() {
    const s = this.A.sound, c = s?.ctx;
    if (!c || !s.on || !this.bgmOn) return;
    const h = this.A.sky?.h ?? 16;
    const mood = h >= 19.5 || h < 5.2 ? 'night' : h >= 16.5 ? 'sunset' : 'morning';
    const prog = CHORDS[mood];
    const chord = prog[this.stepIdx % prog.length];
    this.stepIdx++;

    const vol = (this.duck > 0 ? .012 : .03) * (this.A.G?.fest?.on ? .25 : 1);
    const t = c.currentTime;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = mood === 'night' ? 780 : 1280;
    lp.connect(s.master);

    // Warm pad chord
    chord.forEach((f, idx) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = idx === 0 ? 'triangle' : 'sine';
      o.frequency.value = f * (idx === 0 ? 0.5 : 1);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * (idx === 0 ? .9 : .55), t + .38);
      g.gain.exponentialRampToValueAtTime(.0001, t + 3.6);
      o.connect(g).connect(lp);
      o.start(t); o.stop(t + 3.7);
    });

    // Soft plucked acoustic arpeggio note
    const note = chord[(this.stepIdx * 3) % chord.length] * 2;
    const p = c.createOscillator(), pg = c.createGain();
    p.type = 'triangle';
    p.frequency.value = note;
    pg.gain.setValueAtTime(.0001, t + .7);
    pg.gain.exponentialRampToValueAtTime(vol * .75, t + .74);
    pg.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
    p.connect(pg).connect(lp);
    p.start(t + .7); p.stop(t + 2.0);
  }

  tick(dt) {
    if (this.duck > 0) this.duck -= dt;
    const A = this.A, G = A.G;
    if (G.mode === 'title' || G.busy) return;
    // Gentle footsteps when walking on foot
    if (!G.ride && !G.room && !G.trip && A.me.v > 1.4 && !A.me.air) {
      if ((this.footT = (this.footT || 0) - dt) <= 0) {
        this.footT = A.me.v > 3.2 ? .27 : .44;
        this.sfx('step');
      }
    }
    if (!this.bgmOn || !A.sound?.ctx || !A.sound.on) return;
    if ((this.bgmT -= dt) <= 0) {
      this.bgmT = 3.5;
      this.playChord();
    }
  }
}
