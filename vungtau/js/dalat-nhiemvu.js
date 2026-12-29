// 12 Nhiệm vụ Đà Lạt theo 8-dalat-master-plan.md.
// Lưu tiến độ tại khóa dalat.quests, tự động hoàn thành khi nhận notify(eventType, payload).
// Không dùng emoji (chỉ chữ Việt tự nhiên & icon SVG phẳng), không đổi quà thật.

const vnd = n => Math.round(n).toLocaleString('vi-VN') + '\u00a0đ';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const DALAT_QUESTS = [
  {
    id: 'sua-dau-nanh',
    num: 1,
    title: 'Ly sữa đậu nành đầu tiên',
    tag: 'Hướng dẫn, nhập môn',
    summary: 'Từ trung tâm dạo ra Quảng trường Lâm Viên, thưởng thức ly sữa đậu nành nóng và làm quen phố núi.',
    reward: 40000,
    guide: { x: 2, z: 300, n: 'Hàng sữa đậu nành Lâm Viên', sub: 'Quảng trường Lâm Viên' },
    objectives: [
      { event: 'buy_vendor', match: { id: 'sua-dau-nanh' }, anyMatchFallback: true, target: 1, label: 'Mua sữa đậu nành nóng (hoặc món hàng rong) tại Lâm Viên' },
    ],
  },
  {
    id: 'vong-ho-suong-som',
    num: 2,
    title: 'Vòng hồ sương sớm',
    tag: 'Khám phá, tính giờ',
    summary: 'Dạo một vòng Hồ Xuân Hương qua Thủy Tạ và bến bờ nam đón làn sương sớm cao nguyên.',
    reward: 80000,
    guide: { x: -512, z: 66, n: 'Thủy Tạ — Hồ Xuân Hương', sub: 'Bờ tây Hồ Xuân Hương' },
    objectives: [
      { event: 'visit_landmark', match: { id: 'thuy-ta' }, target: 1, label: 'Ghé Thủy Tạ ven bờ tây Hồ Xuân Hương' },
      { event: 'visit_landmark', match: { id: 'ho-xuan-huong' }, target: 1, label: 'Ghé bến bờ nam Hồ Xuân Hương' },
    ],
  },
  {
    id: 'san-may-da-phu',
    num: 3,
    title: 'Săn biển mây Đồi Đa Phú',
    tag: 'Ngủ dậy, săn mây',
    summary: 'Chọn điểm đón sáng săn mây 05:00 (Đồi Đa Phú / Thiên Phúc Đức / Cầu Đất) để ngắm biển mây bình minh.',
    reward: 100000,
    guide: { x: -327, z: -509, n: 'Đồi Cù & Điểm săn mây', sub: 'Mở mục Săn mây trong ngăn kéo' },
    objectives: [
      { event: 'sky_spot', target: 1, label: 'Chọn điểm đón sáng săn mây 05:00' },
    ],
  },
  {
    id: 'chuyen-tau-co',
    num: 4,
    title: 'Chuyến tàu cổ đi Trại Mát',
    tag: 'Du lịch, trải nghiệm',
    summary: 'Ghé thăm Ga Đà Lạt với 3 chóp mái Art Deco nổi tiếng và đóng dấu hộ chiếu tuyến tàu cổ.',
    reward: 110000,
    guide: { x: 1056, z: -11, n: 'Ga Đà Lạt', sub: 'Nhà ga 3 chóp mái cổ kính' },
    objectives: [
      { event: 'visit_landmark', match: { id: 'ga-da-lat' }, target: 1, label: 'Tới tham quan và đóng dấu tại Ga Đà Lạt' },
    ],
  },
  {
    id: 'cap-treo-tuyen-lam',
    num: 5,
    title: 'Hành trình Cáp treo Tuyền Lâm',
    tag: 'Khám phá, ngắm cảnh',
    summary: 'Trải nghiệm ngắm cảnh từ mặt nước Hồ Xuân Hương bằng thuyền thiên nga và nhìn về đồi thông phía nam.',
    reward: 120000,
    guide: { x: -109, z: 245, n: 'Bến đạp vịt Hồ Xuân Hương', sub: 'Thuê thuyền thiên nga ngắm cảnh' },
    objectives: [
      { event: 'boat_ride', target: 1, label: 'Thuê thuyền thiên nga đạp vịt trên Hồ Xuân Hương' },
    ],
  },
  {
    id: 'giao-dau-cho-dem',
    num: 6,
    title: 'Giao giỏ dâu tây Chợ đêm',
    tag: 'Thu thập, giao hàng',
    summary: 'Mua hộp dâu tây Đà Lạt tươi rồi mang tới khu vực Chợ Đà Lạt – Chợ đêm Âm Phủ.',
    reward: 130000,
    guide: { x: -839, z: -100, n: 'Chợ Đà Lạt & Chợ đêm Âm Phủ', sub: 'Khu Hòa Bình' },
    objectives: [
      { event: 'buy_vendor', target: 1, label: 'Mua dâu tây hoặc đặc sản tại gánh hàng rong' },
      { event: 'visit_landmark', match: { id: 'cho-da-lat' }, target: 1, label: 'Mang tới Chợ Đà Lạt / Chợ đêm Âm Phủ' },
    ],
  },
  {
    id: 'do-deo-prenn',
    num: 7,
    title: 'Đổ Đèo Prenn an toàn',
    tag: 'Lái xe đường đèo',
    summary: 'Lái xe giữ làn an toàn qua trục đồi tây Nhà thờ Con Gà hướng cửa ngõ Đèo Prenn.',
    reward: 140000,
    guide: { x: -860, z: 575, n: 'Nhà thờ Con Gà — Trục hướng Đèo Prenn', sub: 'Đồi tây trung tâm' },
    objectives: [
      { event: 'visit_landmark', match: { id: 'nha-tho-con-ga' }, target: 1, label: 'Chạy qua Nhà thờ Con Gà trên trục đồi tây' },
    ],
  },
  {
    id: 'tim-be-samoyed',
    num: 8,
    title: 'Tìm bé Samoyed đi lạc',
    tag: 'Đối thoại, chụp ảnh',
    summary: 'Tìm gặp hai chú cún bông Alaska & Samoyed tại Quảng trường Lâm Viên và chụp ảnh kỷ niệm.',
    reward: 90000,
    guide: { x: 11, z: 324, n: 'Góc chụp hình với cún', sub: 'Quảng trường Lâm Viên' },
    objectives: [
      { event: 'take_dog_photo', target: 1, label: 'Chụp hình cùng cún Alaska & Samoyed tại Lâm Viên' },
    ],
  },
  {
    id: 'bi-mat-ba-mua-hoa',
    num: 9,
    title: 'Bí mật 3 mùa hoa',
    tag: 'Chụp ảnh, sưu tầm',
    summary: 'Ghé Vườn hoa Thành phố và Đồi Cù để chiêm ngưỡng sắc hoa 4 mùa của cao nguyên Đà Lạt.',
    reward: 150000,
    guide: { x: 359, z: -763, n: 'Vườn hoa TP Đà Lạt', sub: 'Cổng hoa & vườn cẩm tú cầu' },
    objectives: [
      { event: 'visit_landmark', match: { id: 'vuon-hoa-tp' }, target: 1, label: 'Tham quan Vườn hoa Thành phố Đà Lạt' },
      { event: 'visit_landmark', match: { id: 'doi-cu' }, target: 1, label: 'Ngắm cảnh hoa & rừng thông tại Đồi Cù' },
    ],
  },
  {
    id: 'vuot-suoi-cu-lan',
    num: 10,
    title: 'Vượt suối vào Làng Cù Lần',
    tag: 'Thám hiểm ngoại ô',
    summary: 'Khám phá rừng thông phía đông Cao đẳng Sư phạm và sưu tầm ít nhất 1 Quả thông vàng Đà Lạt.',
    reward: 160000,
    guide: { x: 1133, z: -310, n: 'Cao đẳng Sư phạm Đà Lạt', sub: 'Dãy nhà gạch đỏ giữa rừng thông' },
    objectives: [
      { event: 'visit_landmark', match: { id: 'su-pham' }, target: 1, label: 'Ghé Cao đẳng Sư phạm Đà Lạt' },
      { event: 'pinecone_find', target: 1, label: 'Nhặt 1 Quả thông vàng trên đường dạo bộ' },
    ],
  },
  {
    id: 'dem-nhac-duoi-suong',
    num: 11,
    title: 'Đêm nhạc dưới sương',
    tag: 'Kết nối, sự kiện',
    summary: 'Ghé góc sân khấu gỗ Quảng trường Lâm Viên nghe nhạc Acoustic hoặc giao lưu cùng nhân vật đặc biệt.',
    reward: 130000,
    guide: { x: 28, z: 336, n: 'Sân khấu Acoustic Lâm Viên', sub: 'Quảng trường Lâm Viên' },
    objectives: [
      { event: 'acoustic_listen', altEvents: ['star_meet'], target: 1, label: 'Ngồi nghe nhạc Acoustic Lâm Viên (hoặc gặp 1 nhân vật đặc biệt)' },
    ],
  },
  {
    id: 'noc-nha-langbiang',
    num: 12,
    title: 'Nóc nhà Cao nguyên LangBiang',
    tag: 'Kết truyện',
    summary: 'Hành trình trọn vẹn tại Đà Lạt: gặp một nhân vật nổi tiếng phố núi, chọn điểm săn mây và đạp vịt trên Hồ Xuân Hương.',
    reward: 250000,
    guide: { x: 11, z: 321, n: 'Trung tâm Quảng trường Lâm Viên', sub: 'Hành trình kết truyện Đà Lạt' },
    objectives: [
      { event: 'star_meet', target: 1, label: 'Giao lưu với 1 nhân vật nổi tiếng ghé Đà Lạt' },
      { event: 'sky_spot', target: 1, label: 'Chọn điểm đón sáng săn mây 05:00' },
      { event: 'boat_ride', target: 1, label: 'Đạp vịt ngắm Hồ Xuân Hương' },
    ],
  },
];

const CSS = `
#dl-quests{position:fixed;inset:0;z-index:14;display:grid;place-items:center;padding:calc(16px + var(--t)) 14px calc(16px + var(--b));background:rgba(12,30,38,.76)}
#dl-quests[hidden]{display:none}
#dl-quests .box{width:min(580px,100%);max-height:86vh;overflow:auto;padding:18px;border-radius:18px;background:#fff7e6;color:#18333a;box-shadow:0 12px 38px rgba(0,0,0,.48)}
#dl-quests header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
#dl-quests h3{margin:0;font:400 21px/1.2 "Dela Gothic One",sans-serif;display:flex;align-items:center;gap:8px}
#dl-quests h3 svg{width:22px;height:22px;flex:none}
#dl-quests .x{min-height:38px;min-width:38px;border-radius:10px;border:0;background:#e5d8bc;color:#18333a;font-weight:800;cursor:pointer;font-size:18px}
#dl-quests .sum{margin:0 0 10px;font-size:13.5px;color:#4a6066;line-height:1.45}
#dl-quests .filters{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
#dl-quests .flt{min-height:32px;padding:0 11px;border-radius:999px;border:1px solid #dccdb0;background:#fffdf6;color:#354e54;font-weight:700;font-size:12.5px;cursor:pointer}
#dl-quests .flt.on{background:#18333a;color:#fff7e6;border-color:#18333a}
#dl-quests .list{display:grid;gap:9px}
#dl-quests .qcard{padding:12px 13px;border-radius:12px;background:#fffdf6;border:1px solid #e3d6b8}
#dl-quests .qcard.active{border-color:#1c5fa8;box-shadow:0 0 0 2px rgba(28,95,168,.16)}
#dl-quests .qcard.done{border-color:#2f8a5b;background:#f3faf6}
#dl-quests .row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
#dl-quests .qtitle{font-size:15px;font-weight:800}
#dl-quests .tag{font-size:12px;color:#566c72;margin:3px 0 6px}
#dl-quests .desc{margin:0 0 8px;font-size:13.5px;line-height:1.45}
#dl-quests .objs{list-style:none;margin:0 0 9px;padding:0;display:grid;gap:5px}
#dl-quests .objs li{display:flex;align-items:center;gap:7px;font-size:13px;color:#2c474f}
#dl-quests .objs li.ok{color:#23734a;text-decoration:line-through}
#dl-quests .objs svg{width:16px;height:16px;flex:none}
#dl-quests .acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#dl-quests .btn-go{min-height:34px;padding:0 13px;border-radius:8px;border:0;background:#1c5fa8;color:#fff;font-weight:700;font-size:13px;cursor:pointer}
#dl-quests .btn-sub{min-height:34px;padding:0 12px;border-radius:8px;border:0;background:#e8dec6;color:#2a4047;font-weight:700;font-size:13px;cursor:pointer}
#dl-quests .badge{padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:#e8dec6;color:#465a60;white-space:nowrap}
#dl-quests .badge.ok{background:#2f8a5b;color:#fff}
#dl-quests .badge.on{background:#1c5fa8;color:#fff}
`;

const LIST_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>';
const CHECK_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#23734a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3 4.8-5"/></svg>';
const CHECK_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#9aa8ac" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>';

function sanitizeState(raw) {
  const validIds = new Set(DALAT_QUESTS.map(q => q.id));
  const d = raw && typeof raw === 'object' ? raw : {};
  const done = Array.isArray(d.done) ? [...new Set(d.done.filter(id => validIds.has(id)))] : [];
  const activeId = validIds.has(d.activeId) ? d.activeId : (done.length === 0 ? DALAT_QUESTS[0].id : null);
  const progress = (d.progress && typeof d.progress === 'object') ? { ...d.progress } : {};
  return { activeId, done, progress };
}

function matchesObjective(obj, eventType, payload) {
  const eventMatch = obj.event === eventType || (Array.isArray(obj.altEvents) && obj.altEvents.includes(eventType));
  if (!eventMatch) return false;
  if (!obj.match) return true;
  let exact = true;
  for (const [k, v] of Object.entries(obj.match)) {
    if (payload?.[k] !== v) { exact = false; break; }
  }
  return exact || !!obj.anyMatchFallback;
}

export function createDaLatQuests({ store, sound, toast, addMoney, onGuide } = {}) {
  if (!document.getElementById('dl-quests-css')) {
    const st = document.createElement('style');
    st.id = 'dl-quests-css';
    st.textContent = CSS;
    document.head.append(st);
  }
  let el = document.getElementById('dl-quests');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dl-quests';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Sổ Nhiệm vụ Đà Lạt');
    document.body.append(el);
  }

  const state = sanitizeState(store?.get('dalat.quests', null));
  const save = () => store?.set('dalat.quests', state);
  let filter = 'all'; // 'all' | 'active' | 'todo' | 'done'

  function getProgressFor(questId) {
    if (!state.progress[questId] || typeof state.progress[questId] !== 'object') {
      state.progress[questId] = {};
    }
    return state.progress[questId];
  }

  function start(questId) {
    const q = DALAT_QUESTS.find(x => x.id === questId);
    if (!q) return;
    state.activeId = q.id;
    state.progress[q.id] = {};
    save();
    sound?.chime?.();
    toast?.(`Đã nhận nhiệm vụ Đà Lạt: ${q.title}`);
    if (q.guide) onGuide?.(q.guide);
    if (!el.hidden) render();
  }

  function abandon() {
    if (!state.activeId) return;
    const q = DALAT_QUESTS.find(x => x.id === state.activeId);
    state.activeId = null;
    save();
    if (q) toast?.(`Đã tạm dừng nhiệm vụ: ${q.title}`);
    if (!el.hidden) render();
  }

  function completeQuest(q) {
    const firstTime = !state.done.includes(q.id);
    if (firstTime) state.done.push(q.id);
    state.activeId = null;
    save();
    const reward = firstTime ? q.reward : Math.round(q.reward * 0.35);
    addMoney?.(reward);
    sound?.chime?.();
    toast?.(`Hoàn thành nhiệm vụ "${q.title}"! Nhận +${vnd(reward)}.`);
    if (!el.hidden) render();
  }

  function notify(eventType, payload = {}) {
    if (!eventType || !state.activeId) return false;
    const q = DALAT_QUESTS.find(x => x.id === state.activeId);
    if (!q) return false;

    const prog = getProgressFor(q.id);
    let changed = false;
    for (let i = 0; i < q.objectives.length; i++) {
      const obj = q.objectives[i];
      const cur = Number(prog[i]) || 0;
      if (cur >= obj.target) continue;
      if (matchesObjective(obj, eventType, payload)) {
        prog[i] = Math.min(obj.target, cur + 1);
        changed = true;
      }
    }
    if (!changed) return false;

    const allDone = q.objectives.every((obj, i) => (Number(prog[i]) || 0) >= obj.target);
    if (allDone) {
      completeQuest(q);
    } else {
      save();
      toast?.(`Tiến độ nhiệm vụ "${q.title}" vừa được cập nhật.`);
      if (!el.hidden) render();
    }
    return true;
  }

  function render() {
    const doneSet = new Set(state.done);
    const list = DALAT_QUESTS.filter(q => {
      if (filter === 'active') return state.activeId === q.id;
      if (filter === 'done') return doneSet.has(q.id);
      if (filter === 'todo') return !doneSet.has(q.id);
      return true;
    });

    const cards = list.map(q => {
      const isActive = state.activeId === q.id;
      const isDone = doneSet.has(q.id);
      const prog = state.progress[q.id] || {};
      const objsHtml = q.objectives.map((o, i) => {
        const cur = isDone && !isActive ? o.target : Math.min(o.target, Number(prog[i]) || 0);
        const ok = cur >= o.target;
        return `<li class="${ok ? 'ok' : ''}">${ok ? CHECK_ON : CHECK_OFF}<span>${esc(o.label)} (${cur}/${o.target})</span></li>`;
      }).join('');

      let statusBadge = '';
      if (isActive) statusBadge = '<span class="badge on">Đang làm</span>';
      else if (isDone) statusBadge = '<span class="badge ok">Đã xong</span>';
      else statusBadge = `<span class="badge">+${vnd(q.reward)}</span>`;

      let acts = '';
      if (isActive) {
        acts = `<button type="button" class="btn-go" data-act="guide" data-id="${q.id}">Chỉ đường</button>
                <button type="button" class="btn-sub" data-act="drop">Tạm dừng</button>`;
      } else if (isDone) {
        acts = `<button type="button" class="btn-sub" data-act="start" data-id="${q.id}">Làm lại</button>`;
      } else {
        acts = `<button type="button" class="btn-go" data-act="start" data-id="${q.id}">Nhận nhiệm vụ</button>`;
      }

      return `<article class="qcard ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}">
        <div class="row"><span class="qtitle">#${q.num}. ${esc(q.title)}</span>${statusBadge}</div>
        <div class="tag">${esc(q.tag)} · Thưởng ${vnd(q.reward)}</div>
        <p class="desc">${esc(q.summary)}</p>
        <ul class="objs">${objsHtml}</ul>
        <div class="acts">${acts}</div>
      </article>`;
    }).join('');

    el.innerHTML = `<div class="box">
      <header><h3>${LIST_SVG}Sổ Nhiệm vụ Đà Lạt</h3><button type="button" class="x" aria-label="Đóng">×</button></header>
      <p class="sum">Đã hoàn thành <strong>${doneSet.size}/${DALAT_QUESTS.length}</strong> nhiệm vụ Đà Lạt. Tiền thưởng chỉ dùng trong game, không đổi quà ngoài đời.</p>
      <div class="filters">
        <button type="button" class="flt ${filter === 'all' ? 'on' : ''}" data-flt="all">Tất cả (${DALAT_QUESTS.length})</button>
        <button type="button" class="flt ${filter === 'active' ? 'on' : ''}" data-flt="active">Đang làm</button>
        <button type="button" class="flt ${filter === 'todo' ? 'on' : ''}" data-flt="todo">Chưa xong</button>
        <button type="button" class="flt ${filter === 'done' ? 'on' : ''}" data-flt="done">Đã xong (${doneSet.size})</button>
      </div>
      <div class="list">${cards || '<p class="sum">Không có nhiệm vụ nào trong mục lọc này.</p>'}</div>
    </div>`;
  }

  el.onclick = e => {
    if (e.target === el || e.target.closest('.x')) { el.hidden = true; return; }
    const flt = e.target.closest('[data-flt]')?.dataset.flt;
    if (flt) { filter = flt; render(); return; }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const id = btn.dataset.id;
    if (act === 'start' && id) {
      start(id);
    } else if (act === 'drop') {
      abandon();
    } else if (act === 'guide' && id) {
      const q = DALAT_QUESTS.find(x => x.id === id);
      el.hidden = true;
      if (q?.guide) onGuide?.(q.guide);
    }
  };

  return {
    open() { render(); el.hidden = false; },
    close() { el.hidden = true; },
    get isOpen() { return !el.hidden; },
    notify,
    start,
    abandon,
    getActive() { return DALAT_QUESTS.find(x => x.id === state.activeId) || null; },
    getState() { return state; },
  };
}
