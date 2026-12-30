// Bảng tin sự kiện: đăng ảnh chụp sự kiện (hoặc cảnh thường), chia sẻ để tăng tương tác (+35% tim), nhận tiền theo độ hiếm & lượt tim.
import { Out, esc, LINK } from './out.js';
import { getCityProfile } from './city-profile.js';

const vnd = n => Math.round(n).toLocaleString('vi-VN') + '\u00a0đ';
const pick = a => a[Math.random() * a.length | 0];
const cityOf = A => getCityProfile(A?.store?.get('city', 'vungtau') || 'vungtau');
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;fill:currentColor;vertical-align:-2px"><path d="M12 21s-7.2-4.6-9.5-9C.6 8.3 2.5 4.5 6.4 4.5c2 0 3.6 1 5.6 3.1 2-2.1 3.6-3.1 5.6-3.1 3.9 0 5.8 3.8 3.9 7.5-2.3 4.4-9.5 9-9.5 9z"/></svg>';

export const RARITY = {
  huyen: { label: 'Huyền thoại', color: '#8f1f2d', bg: '#ffe3e6', rate: 2500, min: 90, max: 180 },
  rat:   { label: 'Rất hiếm',    color: '#7b4a9e', bg: '#efe2ff', rate: 1500, min: 55, max: 120 },
  hiem:  { label: 'Hiếm',        color: '#1c5fa8', bg: '#dcecff', rate: 800,  min: 30, max: 75 },
  thuong:{ label: 'Thường gặp',  color: '#23794a', bg: '#def5e6', rate: 400,  min: 15, max: 40 },
  nho:   { label: 'Đời thường',  color: '#5a636a', bg: '#eceae2', rate: 150,  min: 6,  max: 18 },
};

const captionsFor = city => ({
  huyen: [`Khoảnh khắc cực hiếm ở ${city} hôm nay!`, 'Cả phố xôn xao, may quá kịp giơ máy!', 'Huyền thoại là có thật, ai cũng phải ngước nhìn.'],
  rat:   ['Gặp đúng lúc hiếm có khó tìm luôn nè!', 'Đứng gần mà tim đập thình thịch!', 'Đưa máy lên chụp liền kẻo lỡ!'],
  hiem:  ['Khung cảnh đẹp đến nao lòng.', 'Đi dạo mà gặp đúng khoảnh khắc này là hên cả ngày!', `Giữ lại một chút nắng gió ${city}.`],
  thuong:['Chuyện nhỏ đáng yêu ngoài phố biển.', `${city} lúc nào cũng nhộn nhịp ghê!`, 'Ghé ngang thấy hay hay nên chụp lại.'],
  nho:   [`Một góc bình yên ở ${city}.`, 'Đi dạo hóng gió biển chút xíu.', 'Check-in nhanh rồi đi ăn bánh khọt!'],
});

// Phát hiện sự kiện hiếm nhất đang diễn ra gần người chơi lúc bấm máy
export function detectEvent(A) {
  const G = A.G, me = A.me, near = (x, z, r) => Math.hypot(x - me.x, z - me.z) < r;
  const hit = [];
  // Huyền thoại
  if (G.flyers?.on?.size) {
    for (const q of G.flyers.on.values()) {
      if (q.e?.k === 'ufo' && q.g?.visible) hit.push({ k: 'ufo', n: 'Đĩa bay UFO trên bầu trời', tier: 'huyen' });
    }
  }
  if (G.fest?.playing || G.fest?.pill?.hidden === false) hit.push({ k: 'demnhac', n: 'Đêm nhạc & pháo hoa Tam Thắng', tier: 'huyen' });
  if (G.dip?.cur) hit.push({ k: 'dip', n: G.dip.cur.title || 'Dịp đặc biệt toàn thành phố', tier: 'huyen' });
  // Rất hiếm
  if (G.sao?.force?.at && near(G.sao.force.at[0], G.sao.force.at[1], 32)) {
    hit.push({ k: 'sao', n: `Bắt gặp ${G.sao.force.n || 'người nổi tiếng'}`, tier: 'rat' });
  }
  // Hiếm
  if (G.doithuong?.live?.size) {
    for (const s of G.doithuong.live.values()) {
      if (!near(s.sp.x, s.sp.z, 26)) continue;
      if (s.sp.kind === 'cauhon') hit.push({ k: 'cauhon', n: 'Cầu hôn trên biển', tier: 'hiem' });
      else if (s.sp.kind === 'cuoi') hit.push({ k: 'cuoi', n: 'Chụp ảnh cưới ngoài trời', tier: 'hiem' });
      else if (s.sp.kind === 'giandoi') hit.push({ k: 'giandoi', n: 'Cặp đôi giận dỗi công viên', tier: 'thuong' });
      else if (s.sp.kind === 'cho') hit.push({ k: 'cho', n: 'Cún cưng chơi đùa công viên', tier: 'thuong' });
      else if (s.sp.kind === 'rong') hit.push({ k: 'rong', n: 'Gánh hàng rong ven đường', tier: 'thuong' });
      else if (s.sp.kind === 'veso') hit.push({ k: 'veso', n: 'Bán vé số dạo phố biển', tier: 'thuong' });
    }
  }
  if (G.watch?.active || (A.sky && (A.sky.h >= 5.2 && A.sky.h <= 6.4 || A.sky.h >= 17.0 && A.sky.h <= 18.4))) {
    hit.push({ k: 'troi', n: A.sky.h < 12 ? 'Bình minh rực rỡ trên biển' : 'Hoàng hôn vàng trên phố biển', tier: 'hiem' });
  }
  if (A.sky?.now?.rain > .65) hit.push({ k: 'mua', n: 'Mưa dông trên thành phố biển', tier: 'hiem' });
  // Thường gặp
  if (G.tap?.active) hit.push({ k: 'tapthe', n: 'Tập dưỡng sinh công viên', tier: 'thuong' });
  if (G.jams?.busy) hit.push({ k: 'ketxe', n: 'Giờ cao điểm phố biển', tier: 'thuong' });
  if (G.crowd?.list?.some(w => w.state === 'argue' || w.say && /cãi|đụng/.test(w.say))) {
    hit.push({ k: 'cainhau', n: 'Tình huống va chạm ngoài phố', tier: 'thuong' });
  }
  if (G.flyers?.on?.size && !hit.some(e => e.k === 'ufo')) {
    hit.push({ k: 'maybay', n: 'Máy bay bay ngang bầu trời', tier: 'thuong' });
  }

  const order = { huyen: 5, rat: 4, hiem: 3, thuong: 2, nho: 1 };
  hit.sort((a, b) => order[b.tier] - order[a.tier]);
  const city = cityOf(A);
  const top = hit[0] || { k: 'checkin', n: `Dạo phố ${A.here() || city.name}`, tier: 'nho' };
  const R = RARITY[top.tier];
  return { ...top, label: R.label, rate: R.rate };
}

const CSS = `
#feed .sum{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:#f6e2b9;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:14px}
#feed .sum b{color:var(--ink)}
#feed .sum .go{min-height:40px;padding:0 14px;border-radius:10px;background:#2f7d4d;color:#fff;font-weight:700}
#feed .sum .go:disabled{opacity:.45;cursor:default}
#feed .pickbar{display:flex;gap:8px;overflow:auto;padding:2px 0 10px;margin-bottom:6px;border-bottom:1px solid rgba(16,58,74,.14)}
#feed .pickbar button{flex:none;width:76px;padding:4px;border-radius:8px;background:#fff;border:2px solid transparent;text-align:center;font-size:11px;font-weight:600;line-height:1.2}
#feed .pickbar button:hover{border-color:var(--ink)}
#feed .pickbar img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:5px;margin-bottom:3px}
#feed .cards{display:grid;gap:10px}
#feed .post{display:grid;grid-template-columns:88px 1fr;gap:10px;background:#fff;border-radius:12px;padding:8px;box-shadow:0 2px 8px rgba(16,58,74,.14);position:relative}
#feed .post img{width:88px;aspect-ratio:3/4;object-fit:cover;border-radius:8px;display:block}
#feed .post .badge{display:inline-block;padding:2px 7px;border-radius:99px;font-size:11px;font-weight:700;margin-bottom:3px}
#feed .post .ti{font-weight:700;font-size:14px;line-height:1.25;padding-right:26px}
#feed .post .cap{font-size:12.5px;color:#41565e;margin:3px 0 6px;line-height:1.3}
#feed .post .meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12.5px;font-weight:700;color:var(--red)}
#feed .post .meta .earn{color:#23794a}
#feed .post .bar{height:5px;background:#eee4cf;border-radius:99px;overflow:hidden;margin:5px 0 7px}
#feed .post .bar i{display:block;height:100%;background:var(--red);transition:width .35s}
#feed .post .acts{display:flex;flex-wrap:wrap;gap:6px}
#feed .post .acts button{min-height:36px;padding:0 11px;border-radius:8px;background:#f6e2b9;font-weight:700;font-size:12.5px}
#feed .post .acts .sh{background:#1c5fa8;color:#fff}
#feed .post .acts .sh:disabled{background:#b8cddf;color:#eef4f9}
#feed .post .acts .cl{background:#2f7d4d;color:#fff}
#feed .post .acts .cl:disabled{opacity:.45}
#feed .post .del{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:50%;background:rgba(255,246,223,.9);display:grid;place-items:center;padding:0}
#feed .post .del svg{width:15px;height:15px;stroke:var(--ink);stroke-width:2.5;fill:none}
`;

export class Feed extends Out {
  constructor(A) {
    super(A, 'feed', 'Bảng tin');
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);
    this.posts = A.store.get('baidang', []);
    this.t = 0;
  }
  save() {
    this.A.store.set('baidang', this.posts.slice(0, 15));
  }
  detectEvent() {
    return detectEvent(this.A);
  }
  postPic(idx) {
    const K = this.A.kit();
    const pic = K.pics[idx];
    if (!pic) return false;
    if (pic.posted) {
      this.A.toast('Tấm ảnh này đã đăng lên Bảng tin rồi');
      this.open();
      return false;
    }
    const ev = pic.ev || detectEvent(this.A);
    const R = RARITY[ev.tier] || RARITY.nho;
    const baseTarget = Math.round(R.min + Math.random() * (R.max - R.min));
    const id = 'p' + Date.now() + (Math.random() * 999 | 0);
    const city = cityOf(this.A);
    const caps = captionsFor(city.name);
    const post = {
      id,
      at: Date.now(),
      dur: 60000 + Math.random() * 45000, // tim tăng dần trong 60–105 giây
      img: pic.d,
      place: pic.p || pic.n || city.name,
      ev,
      cap: pick(caps[ev.tier] || caps.nho),
      likes: Math.max(1, Math.round(baseTarget * 0.08)),
      target: baseTarget,
      shared: false,
      claimed: 0, // số tiền đã nhận
      saidHalf: false,
      saidDone: false,
    };
    pic.posted = id;
    K.save('anh');
    this.posts.unshift(post);
    if (this.posts.length > 15) this.posts.length = 15;
    this.save();
    this.A.sound?.chime?.();
    this.A.toast(`Đã đăng "${ev.n}" (${R.label})! Tim đang lên dần...`);
    this.open();
    return true;
  }
  pending(p) {
    const rate = RARITY[p.ev?.tier]?.rate || RARITY.nho.rate;
    return Math.max(0, p.likes * rate - (p.claimed || 0));
  }
  claimOne(id) {
    const p = this.posts.find(x => x.id === id);
    if (!p) return;
    const due = this.pending(p);
    if (due <= 0) return;
    p.claimed = (p.claimed || 0) + due;
    this.save();
    this.A.kit().pay(due, `Tiền tim bài "${p.ev?.n || p.place}"`);
    this.A.audio?.sfx?.('coin');
    this.draw();
  }
  claimAll() {
    let sum = 0;
    for (const p of this.posts) {
      const due = this.pending(p);
      if (due > 0) {
        p.claimed = (p.claimed || 0) + due;
        sum += due;
      }
    }
    if (sum <= 0) return;
    this.save();
    this.A.kit().pay(sum, 'Nhận tất cả tiền tim');
    this.A.audio?.sfx?.('coin');
    this.draw();
  }
  async sharePost(id) {
    const p = this.posts.find(x => x.id === id);
    if (!p) return;
    const text = `${p.ev?.n || p.place} (${RARITY[p.ev?.tier]?.label || 'Đời thường'}) — ${p.cap} #nuocminhdeplam ${LINK}`;
    let ok = false;
    try {
      if (navigator.share) {
        const blob = await (await fetch(p.img)).blob();
        const city = cityOf(this.A);
        const file = new File([blob], `${city.id}-sukien.jpg`, { type: 'image/jpeg' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Nước mình đẹp lắm', text });
          ok = true;
        } else {
          await navigator.share({ title: 'Nước mình đẹp lắm', text });
          ok = true;
        }
      }
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
    if (!ok) {
      try {
        await navigator.clipboard?.writeText(text);
        this.A.toast('Đã chép nội dung để bạn chia sẻ!');
      } catch {
        this.A.toast('Đã chia sẻ bài đăng lên kênh bạn bè!');
      }
    }
    if (!p.shared) {
      p.shared = true;
      p.target = Math.round(p.target * 1.35);
      p.dur = Math.max(p.dur, Date.now() - p.at + 35000);
      p.saidDone = false;
      this.save();
      this.A.sound?.chime?.();
      this.A.toast('Đã chia sẻ! Tăng tương tác +35% tim');
    }
    this.draw();
  }
  deletePost(id) {
    this.posts = this.posts.filter(x => x.id !== id);
    this.save();
    this.draw();
  }
  tick(dt) {
    if (!this.posts.length) return;
    this.t += dt;
    if (this.t < 1.2) return;
    this.t = 0;
    const now = Date.now();
    let changed = false;
    for (const p of this.posts) {
      if (p.likes >= p.target) continue;
      const frac = Math.min(1, Math.max(0, (now - p.at) / (p.dur || 75000)));
      const eased = 1 - Math.pow(1 - frac, 1.8);
      const want = Math.max(p.likes, Math.round(p.target * (0.08 + 0.92 * eased)));
      if (want > p.likes) {
        p.likes = Math.min(p.target, want);
        changed = true;
        if (!p.saidHalf && p.likes >= Math.ceil(p.target * 0.5) && p.likes < p.target) {
          p.saidHalf = true;
          this.A.toast(`Bài "${p.ev?.n || p.place}" vừa đạt ${p.likes} tim!`);
        }
        if (!p.saidDone && p.likes >= p.target) {
          p.saidDone = true;
          this.A.toast(`Bài "${p.ev?.n || p.place}" chốt ${p.likes} tim (+${vnd(this.pending(p))}) — vào Bảng tin nhận nhé!`);
        }
      }
    }
    if (changed) {
      this.save();
      if (!this.box.hidden) this.draw();
    }
  }
  open() {
    this.show();
    this.draw();
  }
  tap(k, v) {
    if (k === 'x') this.shut();
    else if (k === 'post') this.postPic(+v);
    else if (k === 'share') this.sharePost(v);
    else if (k === 'claim') this.claimOne(v);
    else if (k === 'all') this.claimAll();
    else if (k === 'del') this.deletePost(v);
    else if (k === 'cam') { this.shut(); this.A.kit().photo('canh'); }
    else if (k === 'album') { this.shut(); this.A.kit().open('album'); }
  }
  draw() {
    const pics = this.A.kit().pics || [];
    const unposted = pics.map((q, i) => ({ q, i })).filter(x => !x.q.posted);
    const totalLikes = this.posts.reduce((s, p) => s + p.likes, 0);
    const totalDue = this.posts.reduce((s, p) => s + this.pending(p), 0);

    const sumHtml = `<div class="sum">
      <span><b>${this.posts.length}</b> bài · <b>${totalLikes}</b> tim · chờ nhận <b>${vnd(totalDue)}</b></span>
      <button type="button" class="go" data-k="all" ${totalDue > 0 ? '' : 'disabled'}>Nhận hết</button>
    </div>`;

    const pickHtml = unposted.length
      ? `<h3>Chọn ảnh trong Album để đăng</h3><div class="pickbar">${unposted.map(({ q, i }) => {
          const ev = q.ev || { tier: 'nho', n: q.n };
          const R = RARITY[ev.tier] || RARITY.nho;
          return `<button type="button" data-k="post" data-v="${i}" title="Đăng ảnh này"><img alt="${esc(q.n)}" src="${q.d}"><span style="color:${R.color}">${esc(R.label)}</span></button>`;
        }).join('')}</div>`
      : '';

    const cardsHtml = this.posts.length
      ? `<div class="cards">${this.posts.map(p => {
          const ev = p.ev || { tier: 'nho', n: p.place };
          const R = RARITY[ev.tier] || RARITY.nho;
          const pct = Math.min(100, Math.round(p.likes / Math.max(1, p.target) * 100));
          const due = this.pending(p);
          return `<article class="post">
            <img alt="${esc(ev.n)}" src="${p.img}">
            <div>
              <button type="button" class="del" data-k="del" data-v="${p.id}" aria-label="Xóa bài"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
              <span class="badge" style="background:${R.bg};color:${R.color}">${esc(R.label)} · ${vnd(R.rate)}/tim</span>
              <div class="ti">${esc(ev.n)}</div>
              <div class="cap">${esc(p.cap)}</div>
              <div class="meta"><span>${HEART} ${p.likes}/${p.target} tim</span><span class="earn">${vnd(p.likes * R.rate)}</span></div>
              <div class="bar"><i style="width:${pct}%"></i></div>
              <div class="acts">
                <button type="button" class="sh" data-k="share" data-v="${p.id}" ${p.shared ? 'disabled' : ''}>${p.shared ? 'Đã chia sẻ (+35%)' : 'Chia sẻ (+35% tim)'}</button>
                <button type="button" class="cl" data-k="claim" data-v="${p.id}" ${due > 0 ? '' : 'disabled'}>${due > 0 ? `Nhận ${vnd(due)}` : 'Đã nhận'}</button>
              </div>
            </div>
          </article>`;
        }).join('')}</div>`
      : `<p>Chưa có bài đăng nào. Chụp ảnh sự kiện (UFO, pháo hoa, người nổi tiếng, cầu hôn, chụp ảnh cưới, hoàng hôn, hàng rong...) rồi đăng lên để nhận tim kiếm tiền!</p>
         <div class="chips"><button type="button" data-k="cam">Mở máy ảnh</button><button type="button" data-k="album">Mở Album</button></div>`;

    this.page(
      'Bảng tin',
      `<div class="list">${sumHtml + pickHtml + cardsHtml}</div>`,
      '<div class="r"><button type="button" data-k="cam">Chụp ảnh mới</button><button type="button" data-k="x">Đóng</button></div>',
      true
    );
  }
}
