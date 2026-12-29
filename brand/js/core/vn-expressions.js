// Unified Vietnamese Core Expression System (moods, 3D portrait previews, emotes, NPC wave-back, shortcuts).
// Reused across Vũng Tàu (game.js), Đà Lạt, and all future localities (core/locality-runtime.js).
import { MOODS, EMOTES } from '../person.js';

const HIDDEN_EMOTES = new Set(['om', 'bat', 'dapTay']);

export const DEFAULT_CITY_EMOTE_LABELS = {
  vungtau: {
    checkin: 'Check-in biển',
    chill: 'Chill gió biển',
    chao_vt: 'Chào Vũng Tàu',
  },
  dalat: {
    checkin: 'Check-in phố núi',
    chill: 'Chill sương sớm',
    chao_vt: 'Chào Đà Lạt',
  },
};

export class ExpressionSystem {
  constructor(A, opts = {}) {
    this.A = A;
    this.cityId = opts.cityId || A.cityId || 'vungtau';
    this.cityName = opts.cityName || A.cityName || 'Thành phố';
    this.emoteLabels = {
      ...(DEFAULT_CITY_EMOTE_LABELS[this.cityId] || {}),
      ...(opts.emoteLabels || {}),
    };
    this.mood = this._loadMood();
    this.onChange = opts.onChange || null;
    this.feelEl = document.getElementById('feel');
    this.moodsEl = document.getElementById('moods');
    this.emotesEl = document.getElementById('emotes');
    this.mebEl = document.getElementById('meb');
    this.mefaceEl = document.getElementById('meface');
    this._mounted = false;
    this._mount();
  }

  _loadMood() {
    const saved = this.A.store?.get('mood', 'thuong');
    return MOODS.some(m => m.id === saved) ? saved : 'thuong';
  }

  _mount() {
    if (this._mounted) return;
    this._mounted = true;

    // Ensure #meb button is wired and visible inside #drawer .g if present
    const drawerGrid = document.querySelector('#drawer .g');
    if (drawerGrid && this.mebEl && !drawerGrid.contains(this.mebEl)) {
      this.mebEl.dataset.n = 'Biểu cảm';
      drawerGrid.prepend(this.mebEl);
    }

    if (this.moodsEl) {
      this.moodsEl.innerHTML = MOODS.map(m =>
        `<button type="button" data-id="${m.id}" aria-pressed="${m.id === this.mood}"><canvas width="96" height="96"></canvas>${m.n}</button>`
      ).join('');
      this.moodsEl.onclick = e => {
        const b = e.target.closest('button');
        if (b) this.setMood(b.dataset.id);
      };
    }

    if (this.emotesEl) {
      const list = Object.entries(EMOTES)
        .filter(([k, e]) => e.n && !HIDDEN_EMOTES.has(k))
        .map(([k, e]) => {
          const label = this.emoteLabels[k] || (k === 'chao_vt' ? `Chào ${this.cityName}` : e.n);
          return `<button type="button" data-id="${k}">${label}</button>`;
        });
      this.emotesEl.innerHTML = list.join('');
      this.emotesEl.onclick = e => {
        const b = e.target.closest('button');
        if (b) {
          this.act(b.dataset.id);
          this.close();
        }
      };
    }

    if (this.mebEl) {
      this.mebEl.onclick = () => {
        this.toggle();
      };
    }

    const feelx = document.getElementById('feelx');
    if (feelx) feelx.onclick = () => this.close();

    // Defer portrait rendering briefly so avatar assets are ready
    setTimeout(() => this.refreshFaces(), 3500);
    this.setMood(this.mood, { silent: true });
  }

  get listMoods() {
    return MOODS;
  }

  get listEmotes() {
    return Object.entries(EMOTES)
      .filter(([k, e]) => e.n && !HIDDEN_EMOTES.has(k))
      .map(([id, e]) => ({
        id,
        n: this.emoteLabels[id] || (id === 'chao_vt' ? `Chào ${this.cityName}` : e.n),
        t: e.t,
        m: e.m || null,
      }));
  }

  refreshFaces() {
    const face = this.A.face;
    const look = this.A.mine?.look;
    if (!face || !look) return;
    if (this.mefaceEl) {
      try { face(this.mefaceEl, look, this.mood); } catch {}
    }
    if (this.moodsEl) {
      this.moodsEl.querySelectorAll('button').forEach(b => {
        const c = b.querySelector('canvas');
        if (c) try { face(c, look, b.dataset.id); } catch {}
      });
    }
  }

  setMood(id, opts = {}) {
    if (!MOODS.some(m => m.id === id)) return this.mood;
    this.mood = id;
    this.A.store?.set('mood', id);
    const doll = this.A.me?.doll;
    if (doll) {
      if (doll.em) doll.em.back = id;
      doll.setMood?.(id);
    }
    if (this.mefaceEl && this.A.face && this.A.mine?.look) {
      try { this.A.face(this.mefaceEl, this.A.mine.look, id); } catch {}
    }
    if (this.moodsEl) {
      for (const b of this.moodsEl.querySelectorAll('button')) {
        b.setAttribute('aria-pressed', String(b.dataset.id === id));
      }
    }
    if (!opts.silent) {
      this.onChange?.(id);
      const label = MOODS.find(m => m.id === id)?.n;
      if (label && opts.toast) this.A.toast?.(`Biểu cảm: ${label}`);
    }
    return id;
  }

  act(id) {
    const A = this.A;
    if (A.G?.ride) {
      A.toast?.('Xuống xe rồi hãy làm động tác nhé');
      return false;
    }
    const spec = EMOTES[id];
    if (!spec) return false;
    A.me.v = 0;
    A.me.doll?.emote?.(id, spec.m || undefined);
    A.G?.net?.send?.('emo', { k: id });
    if (spec.m && this.mefaceEl && A.face && A.mine?.look) {
      try { A.face(this.mefaceEl, A.mine.look, spec.m); } catch {}
    }
    // Nearby NPCs wave back when player waves
    if (id === 'vay') {
      const list = A.G?.room ? (A.G.folk || []) : (A.G?.crowd?.list || []);
      for (const w of list) {
        if (!w || !w.p) continue;
        if (Math.hypot((w.x ?? 0) - A.me.x, (w.z ?? 0) - A.me.z) < 9 && w.p.mood !== 'gian') {
          setTimeout(() => { try { w.p.emote?.('vay'); } catch {} }, 350 + Math.random() * 500);
        }
      }
    }
    A.sound?.chime?.();
    return true;
  }

  open() {
    if (!this.feelEl) return;
    this.A.closeSheets?.();
    this.feelEl.hidden = false;
    this.refreshFaces();
  }

  close() {
    if (this.feelEl) this.feelEl.hidden = true;
  }

  toggle() {
    if (!this.feelEl) return;
    if (this.feelEl.hidden) this.open();
    else this.close();
  }

  get isOpen() {
    return !!this.feelEl && !this.feelEl.hidden;
  }

  handleKey(e) {
    if (!e || e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return false;
    if (e.code === 'KeyB') { this.toggle(); return true; }
    if (e.code === 'KeyC') { this.act('vay'); return true; }
    const digitMatch = /^Digit([5-9])$/.exec(e.code);
    if (digitMatch) {
      const idx = Number(digitMatch[1]) - 5;
      const m = MOODS[idx];
      if (m) { this.setMood(m.id, { toast: true }); return true; }
    }
    return false;
  }
}
