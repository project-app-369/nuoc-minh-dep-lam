// Turns the web build into an installable app: service worker, install help, update button, screen kept awake.
const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
// Browsers inside other apps (Zalo, Facebook...) cannot install anything: the page has to move to the real browser first.
const inApp = !installed && (/FBAN|FBAV|FB_IAB|Instagram|Zalo|Messenger|TikTok|Bytedance|musical_ly|trill|MicroMessenger| Line\/|; wv\)/i.test(ua) || (ios && /iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua)));
const samsung = /SamsungBrowser/.test(ua), android = /Android/.test(ua), APP = 'Gemini';
const box = document.createElement('div'); box.id = 'pwa'; document.querySelector('#title > div').append(box);
const ver = document.createElement('div'); ver.id = 'ver'; ver.textContent = 'gemini 29/12 12:35'; document.querySelector('#title').append(ver);

const state = { prompt: window.__bip || null, done: false, waiting: null, offline: false };
function draw() {
  box.replaceChildren();
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = fn; box.append(b); };
  const line = text => { const p = document.createElement('p'); p.textContent = text; box.append(p); };
  if (state.waiting) button('Có bản mới, bấm để cập nhật', () => state.waiting.postMessage('update'));
  if (!installed) button('Cài app vào máy', install);
  if (state.offline) line('Đã tải xong, từ giờ chơi được cả khi không có mạng.');
}

// ---------- installing ----------
// Chrome offers its own install window only after a tap and half a minute on the page, and never for nightly on a phone that has stable. So the button is always there, and shows the way by hand when there is no such window.
const I = { // our own flat drawings of the buttons to look for
  share: 'M12 15V3M8 6.500L12 2.500l4 4M7 10H5v11h14V10h-2', dots: 'M5 12h.01M12 12h.01M19 12h.01', dotsV: 'M12 5h.01M12 12h.01M12 19h.01', plus: 'M4 4h16v16H4zM12 8v8M8 12h8', tick: 'M4 12.500l5 5L20 6.500', bars: 'M4 6h16M4 12h16M4 18h16', app: 'M5 3h14v18H5zM10 18h4' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"${/dots/.test(n) ? ' stroke-width="4"' : ''}/></svg>`;
const here = () => { const u = new URL(location.href); u.search = '?caidat=1'; u.hash = ''; return u; };
const LOST = 'Không thấy biểu tượng ở màn hình chính? Mở danh sách tất cả ứng dụng (thường là vuốt từ dưới lên), tìm “' + APP + '”, rồi giữ và kéo ra màn hình chính.';
function steps() {
  if (inApp) return { t: 'Mở bằng ' + (ios ? 'Safari' : 'Chrome') + ' để cài', p: 'Bạn đang mở game bên trong một ứng dụng khác, ở đây không cài được.', open: 1, L: [[ios ? 'dots' : 'dotsV', 'Nếu nút trên không chạy: bấm nút ba chấm ở góc màn hình, chọn “Mở bằng trình duyệt”. Hoặc chép link rồi dán vào ' + (ios ? 'Safari' : 'Chrome') + '.']] };
  if (ios) return { t: 'Cài lên iPhone, iPad', p: 'Làm ba bước này trong trình duyệt, chưa tới 10 giây.', L: [['share', 'Bấm nút <b>Chia sẻ</b>. Không thấy thì bấm nút ba chấm cạnh thanh địa chỉ, rồi chọn Chia sẻ.'], ['plus', 'Kéo xuống, chọn <b>Thêm vào MH chính</b> (có máy ghi “Thêm vào Màn hình chính”). Không thấy thì bấm “Xem thêm” hoặc nút ba chấm trong bảng đó.'], ['tick', 'Giữ bật “Mở dưới dạng ứng dụng web” nếu có, rồi bấm <b>Thêm</b>.']], end: 'Xong thì mở game từ biểu tượng mới. Nhân vật tạo trong trình duyệt không theo sang app, nên bạn cài trước rồi hãy tạo.' };
  if (samsung) return { t: 'Cài lên máy Samsung', p: '', L: [['bars', 'Bấm nút ba gạch ở góc dưới bên phải.'], ['plus', 'Chọn <b>Thêm trang vào</b>, rồi chọn <b>Màn hình chờ</b> hoặc “Màn hình chính”.'], ['tick', 'Bấm <b>Thêm</b> hoặc <b>Cài đặt</b>.']], end: LOST };
  if (android) return { t: 'Cài lên máy Android', p: '', L: [['dotsV', 'Bấm nút ba chấm ở góc trên bên phải của trình duyệt.'], ['plus', 'Chọn <b>Thêm vào màn hình chính</b> (có máy ghi “Cài đặt ứng dụng”).'], ['tick', 'Chọn <b>Cài đặt</b> nếu được hỏi, rồi bấm <b>Thêm</b>.']], end: LOST };
  return { t: 'Cài lên máy tính', p: '', L: [['app', 'Chrome, Edge: bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc mở trình đơn và chọn cài trang này thành ứng dụng.'], ['share', 'Safari trên Mac: bấm Chia sẻ, chọn “Thêm vào Dock”.']] };
}
const sheet = document.createElement('dialog'); sheet.id = 'caidat'; sheet.setAttribute('aria-labelledby', 'cdt'); document.body.append(sheet);
for (const t of ['keydown', 'keyup', 'pointerdown', 'wheel', 'touchstart']) sheet.addEventListener(t, e => e.stopPropagation()); // the game does not hear what is pressed here
function help(done) {
  const s = done ? { t: state.done === 2 ? 'Đã cài xong' : 'Máy đang cài', p: (state.done === 2 ? '' : 'Chờ vài giây. ') + 'Từ giờ bạn mở game bằng biểu tượng “' + APP + '”.', L: [], end: android ? LOST : '' } : steps(), u = here();
  sheet.innerHTML = `<h2 id="cdt">${s.t}</h2>${s.p ? `<p>${s.p}</p>` : ''}<div class="cd1"></div>${s.L.length ? `<ol>${s.L.map(([i, x]) => `<li>${svg(i)}<span>${x}</span></li>`).join('')}</ol>` : ''}${s.end ? `<p class="cde">${s.end}</p>` : ''}<button type="button" class="cdx">Đóng</button>`;
  const top = sheet.querySelector('.cd1'); sheet.querySelector('.cdx').onclick = () => sheet.close();
  if (s.open) {
    const a = document.createElement('a'); a.className = 'cdb'; a.textContent = 'Mở bằng ' + (ios ? 'Safari' : 'Chrome'); a.href = ios ? 'x-safari-' + u.href : `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u.href)};end`; top.append(a);
    const c = document.createElement('button'); c.type = 'button'; c.className = 'cdc'; c.textContent = 'Chép link'; c.onclick = async () => { try { await navigator.clipboard.writeText(u.href); } catch { const t = document.createElement('textarea'); t.value = u.href; sheet.append(t); t.select(); document.execCommand('copy'); t.remove(); } c.textContent = 'Đã chép link'; }; top.append(c);
  } else if (!done && state.prompt) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cdb'; b.textContent = 'Cài ngay'; b.onclick = install; top.append(b); }
  if (!sheet.open) sheet.showModal();
}
async function install() {
  const e = state.prompt; if (!e) { help(state.done); return; } state.prompt = window.__bip = null; if (sheet.open) sheet.close();
  try { await e.prompt(); if ((await e.userChoice).outcome === 'accepted') { state.done ||= 1; help(true); } } catch { help(); }
}
addEventListener('bip', () => { state.prompt = window.__bip; if (sheet.open && !state.done) help(); });
addEventListener('appinstalled', () => { state.prompt = null; state.done = 2; if (sheet.open) help(true); });
draw();
if (!installed) { // also in the pause menu: many start playing before Chrome is ready to install
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.id = 'caiapp'; b.textContent = 'Cài app vào máy'; b.onclick = install; document.querySelector('#menu .row')?.append(b);
  if (new URLSearchParams(location.search).has('caidat')) { history.replaceState(null, '', location.pathname); if (!inApp) help(); } // came here from inside Zalo or Facebook
}

if ('serviceWorker' in navigator) {
  // The stable app's worker also covers the nightly folder until nightly has its own: only our own counts.
  const mine = () => navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href;
  const had = mine(); let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || reloading) return;
    if (window.__game?.G?.mode === 'play') { state.waiting = navigator.serviceWorker.controller; try { draw(); } catch {} return; }
    reloading = true;
    location.reload();
  });
  const start = async () => {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const watch = w => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && mine()) { state.waiting = w; draw(); }
      if (w.state === 'activated' && !had) { state.offline = true; draw(); }
    });
    if (reg.waiting && mine()) { state.waiting = reg.waiting; draw(); }
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  };
  // Wait for the game to finish loading, so saving the files for offline use does not slow the first start.
  const ready = () => window.__game ? (sessionStorage.removeItem('nuoc-minh-dep-lam-gemini-lai'), start()).catch(e => console.warn('sw', e)) : setTimeout(ready, 500); ready();
}
navigator.storage?.persist?.().catch(() => {});

let lock = null, playing = false;
const awake = async () => { if (playing && !document.hidden && !lock) try { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } catch { lock = null; } };
document.querySelector('#go').addEventListener('click', () => { playing = true; awake(); });
document.addEventListener('visibilitychange', awake);
