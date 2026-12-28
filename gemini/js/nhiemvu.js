// Quest framework and the first three quests from tai-lieu/3-plan.md.
// Progress is stored in localStorage under baitruoc.nhiemvu (no real-world rewards or vouchers).
import { Out, esc } from './out.js';
import { vnd } from './bag.js';
import { PLACES } from './landmarks.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const byId = id => PLACES.find(p => p.id === id);

const QUESTS = [
  {
    id: 'chia-chu-bay',
    title: 'Chìa khóa của chú Bảy',
    tag: 'Tìm đồ, hướng dẫn',
    summary: 'Tìm chìa khóa xe rơi quanh Công viên Bãi Trước và mang trả lại cho chú Bảy.',
    reward: 80000,
    steps: [
      { kind: 'reach', label: 'Đi tới khu Công viên Bãi Trước gặp chú Bảy', spot: { x: -45, z: 160, n: 'Công viên Bãi Trước' }, r: 35, say: 'Chú Bảy: "Ối, chú rớt chùm chìa khóa xe quanh bụi cây phía trước rồi!"' },
      { kind: 'reach', label: 'Nhặt chùm chìa khóa rơi gần lối đi công viên', spot: { x: -58, z: 184, n: 'Chìa khóa rơi' }, r: 8, say: 'Bạn nhặt được chùm chìa khóa có móc hình con ghẹ của chú Bảy.' },
      { kind: 'reach', label: 'Quay lại trả chìa khóa cho chú Bảy', spot: { x: -45, z: 160, n: 'Chú Bảy' }, r: 16, say: 'Chú Bảy: "Trời ơi hên quá! Cảm ơn con nhiều nha, đi chơi vui vẻ!"' },
    ],
  },
  {
    id: 'me-banh-khot',
    title: 'Mẻ bánh khọt đầu ngày',
    tag: 'Thu thập, tính giờ',
    summary: 'Gom nguyên liệu tươi ở Chợ Vũng Tàu rồi mang kịp về quán gần Bãi Trước.',
    reward: 120000,
    limit: 240,
    steps: [
      { kind: 'reach', label: 'Chạy ra Chợ Vũng Tàu lấy tôm tươi và bột gạo', spot: { x: 1218, z: -411, n: 'Chợ Vũng Tàu' }, r: 50, say: 'Đã nhận đủ tôm tươi và bột gạo từ cô hàng chợ!' },
      { kind: 'reach', label: 'Mang nguyên liệu về trước giờ mở cửa ở Bãi Trước', spot: { x: -18, z: 112, n: 'Quán bánh khọt Bãi Trước' }, r: 32, say: 'Nguyên liệu còn tươi roi rói, mẻ bánh khọt đầu ngày kịp giờ rồi!' },
    ],
  },
  {
    id: 'mot-vong-hai-dang',
    title: 'Một vòng hải đăng',
    tag: 'Khám phá, chụp ảnh',
    summary: 'Lên Hải đăng Vũng Tàu và chụp một tấm hình lưu niệm bằng máy ảnh điện thoại.',
    reward: 150000,
    steps: [
      { kind: 'reach', label: 'Đi lên tới Hải đăng Vũng Tàu', spot: byId('hai-dang') || { x: 311, z: 1150, n: 'Hải đăng Vũng Tàu' }, r: 55, say: 'Tới Hải đăng rồi! Mở Điện thoại → Selfie hoặc Chụp cảnh để lưu lại một tấm.' },
      { kind: 'photo', label: 'Chụp một tấm ảnh tại Hải đăng Vũng Tàu', spot: byId('hai-dang') || { x: 311, z: 1150, n: 'Hải đăng Vũng Tàu' }, r: 75, say: 'Góc chụp đẹp tuyệt! Bạn đã hoàn thành một vòng hải đăng.' },
    ],
  },
];

const CSS = `#nvbar{position:fixed;z-index:3;left:50%;top:calc(62px + var(--t));transform:translateX(-50%);pointer-events:auto;max-width:min(420px,calc(100vw - 140px));padding:6px 12px;border-radius:10px;background:rgba(16,58,74,.78);color:#fff6df;font-size:13.5px;font-weight:600;line-height:1.3;display:flex;align-items:center;gap:8px;box-shadow:0 2px 10px rgba(16,58,74,.3)}
#nvbar[hidden]{display:none}#nvbar button{flex:none;min-height:28px;padding:0 9px;border-radius:7px;background:rgba(255,255,255,.18);color:#fff;font-size:12px;font-weight:700}
.talking #nvbar,.snapping #nvbar{display:none}
#nhiemvu .qcard{background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:8px;box-shadow:0 1px 4px rgba(16,58,74,.14)}
#nhiemvu .qcard h3{margin:0 0 3px;font-size:16px}#nhiemvu .qcard small{color:#4d6570;font-weight:600}
#nhiemvu .qcard p{margin:5px 0 8px;font-size:14px}#nhiemvu .qcard .done{color:#2f7d4d;font-weight:700}`;

export class Quests extends Out {
  constructor(A) {
    super(A, 'nhiemvu', 'Sổ nhiệm vụ');
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    this.data = this.clean(A.store.get('nhiemvu', null));
    this.bar = document.createElement('div'); this.bar.id = 'nvbar'; this.bar.hidden = true;
    this.bar.innerHTML = '<span></span><button type="button" data-k="guide">Chỉ đường</button><button type="button" data-k="open">Xem</button>';
    this.bar.onclick = e => {
      const k = e.target.closest('button')?.dataset.k;
      if (k === 'guide') this.guide();
      else if (k === 'open') this.open();
    };
    document.querySelector('#hud')?.append(this.bar);
    this.drawBar();
  }
  clean(raw) {
    const d = raw && typeof raw === 'object' ? raw : {};
    const done = Array.isArray(d.done) ? d.done.filter(id => QUESTS.some(q => q.id === id)) : [];
    const active = d.active && QUESTS.some(q => q.id === d.active.id)
      ? { id: d.active.id, step: Math.max(0, Math.min(QUESTS.find(q => q.id === d.active.id).steps.length - 1, d.active.step | 0)), left: Number.isFinite(d.active.left) ? d.active.left : null }
      : null;
    return { done: [...new Set(done)], active };
  }
  save() { this.A.store.set('nhiemvu', this.data); }
  get current() { return this.data.active ? QUESTS.find(q => q.id === this.data.active.id) : null; }
  open() { this.show(); this.draw(); }
  start(id) {
    const q = QUESTS.find(x => x.id === id); if (!q) return;
    this.data.active = { id: q.id, step: 0, left: q.limit ?? null };
    this.save(); this.drawBar(); this.guide();
    this.A.toast(`Bắt đầu: ${q.title}`); this.A.sound.chime();
    if (!this.box.hidden) this.draw();
  }
  abandon() {
    if (!this.data.active) return;
    const q = this.current; this.data.active = null; this.save(); this.drawBar();
    if (q) this.A.toast(`Đã bỏ nhiệm vụ: ${q.title}`);
    this.A.stopRoute?.();
    if (!this.box.hidden) this.draw();
  }
  guide() {
    const q = this.current; if (!q) return;
    const s = q.steps[this.data.active.step]; if (!s?.spot) return;
    this.A.setRoute?.(s.spot);
  }
  drawBar() {
    const q = this.current;
    if (!q || this.A.G.mode !== 'play') { this.bar.hidden = true; return; }
    const s = q.steps[this.data.active.step], t = this.data.active.left !== null ? ` (${Math.max(0, Math.ceil(this.data.active.left))}s)` : '';
    this.bar.hidden = false;
    this.bar.children[0].textContent = `${q.title}: ${s.label}${t}`;
  }
  draw() {
    const A = this.data.active, done = new Set(this.data.done);
    const body = `<p>Hoàn thành <b>${done.size}/${QUESTS.length}</b> nhiệm vụ đầu tiên. Tiền thưởng là tiền trong game, không đổi quà ngoài đời.</p>` +
      QUESTS.map(q => {
        const isOn = A?.id === q.id, isDone = done.has(q.id), s = isOn ? q.steps[A.step] : null;
        return `<div class="qcard"><h3>${esc(q.title)}</h3><small>${esc(q.tag)} · Thưởng ${vnd(q.reward)}${q.limit ? ` · Giới hạn ${q.limit} giây` : ''}</small><p>${esc(isOn ? `Đang làm (${A.step + 1}/${q.steps.length}): ${s.label}` : q.summary)}</p><div class="r">${
          isOn
            ? `<button type="button" class="go" data-k="guide">Chỉ đường</button><button type="button" data-k="drop">Bỏ nhiệm vụ</button>`
            : isDone
              ? `<span class="done">Đã xong</span><button type="button" data-k="start" data-v="${q.id}">Làm lại</button>`
              : `<button type="button" class="go" data-k="start" data-v="${q.id}">Nhận nhiệm vụ</button>`
        }</div></div>`;
      }).join('');
    this.page('Sổ nhiệm vụ', body, `<div class="r"><button type="button" class="go" data-k="x">Đóng</button></div>`, true);
  }
  tap(k, v) {
    if (k === 'x') return this.shut();
    if (k === 'start') { this.start(v); this.shut(); }
    if (k === 'drop') this.abandon();
    if (k === 'guide') { this.guide(); this.shut(); }
  }
  advance(q) {
    const A = this.data.active, step = q.steps[A.step];
    if (step?.say) this.A.toast(step.say);
    if (A.step + 1 < q.steps.length) {
      A.step++; this.save(); this.A.sound.unlock(); this.drawBar(); this.guide();
    } else {
      const first = !this.data.done.includes(q.id);
      if (first) this.data.done.push(q.id);
      this.data.active = null; this.save(); this.drawBar();
      this.A.stopRoute?.();
      this.A.kit().pay(first ? q.reward : Math.round(q.reward * .35), first ? `Xong nhiệm vụ: ${q.title}` : `Làm lại: ${q.title}`);
      this.A.sound.chime(); this.A.me.doll.emote?.('mung');
    }
    if (!this.box.hidden) this.draw();
  }
  snapped() {
    const q = this.current; if (!q || !this.data.active) return;
    const s = q.steps[this.data.active.step]; if (s?.kind !== 'photo') return;
    const o = this.A.G.ride || this.A.me;
    if (D(o, s.spot) <= s.r) this.advance(q);
    else this.A.toast(`Chụp gần ${s.spot.n} hơn một chút nhé`);
  }
  tick(dt) {
    const q = this.current; if (!q || !this.data.active) { if (!this.bar.hidden) this.bar.hidden = true; return; }
    if (this.data.active.left !== null && this.A.G.mode === 'play') {
      this.data.active.left -= dt;
      if (this.data.active.left <= 0) {
        this.data.active = null; this.save(); this.drawBar();
        this.A.toast(`Hết giờ nhiệm vụ "${q.title}". Bạn có thể nhận lại trong Điện thoại → Nhiệm vụ.`);
        return;
      }
    }
    const s = q.steps[this.data.active.step], o = this.A.G.ride || this.A.me;
    if (s?.kind === 'reach' && this.A.G.mode === 'play' && !this.A.G.room && D(o, s.spot) <= s.r) {
      this.advance(q);
      return;
    }
    if ((this.barT = (this.barT || 0) - dt) <= 0) { this.barT = .5; this.drawBar(); }
  }
}
