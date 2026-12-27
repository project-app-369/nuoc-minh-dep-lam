// Turns the web build into an installable app: service worker, install help, update button, screen kept awake.
const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Messenger|TikTok|musical_ly|Line\//i.test(ua);
const box = document.createElement('div'); box.id = 'pwa'; document.querySelector('#title > div').append(box);
const ver = document.createElement('div'); ver.id = 'ver'; ver.textContent = 'nightly 27/12 15:08'; document.querySelector('#title').append(ver);

const state = { prompt: null, help: false, waiting: null, offline: false };
function draw() {
  box.replaceChildren();
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = fn; box.append(b); };
  const line = text => { const p = document.createElement('p'); p.textContent = text; box.append(p); };
  if (state.waiting) button('Có bản mới, bấm để cập nhật', () => state.waiting.postMessage('update'));
  if (!installed) {
    if (state.prompt) button('Cài app vào máy', async () => { const e = state.prompt; state.prompt = null; draw(); await e.prompt(); });
    else if (inApp) line(`Muốn cài thành app, bạn mở trang này bằng ${ios ? 'Safari' : 'Chrome'} nhé.`);
    else if (ios && !state.help) button('Cài app vào máy', () => { state.help = true; draw(); });
    else if (ios) line('Bấm nút Chia sẻ của trình duyệt (có thể nằm trong nút ba chấm), chọn “Thêm vào MH chính”, rồi mở game từ biểu tượng mới. Nhân vật tạo ở đây không theo sang app, nên bạn cài trước rồi hãy tạo.');
  }
  if (state.offline) line('Đã tải xong, từ giờ chơi được cả khi không có mạng.');
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); state.prompt = e; draw(); });
addEventListener('appinstalled', () => { state.prompt = null; draw(); });
draw();

if ('serviceWorker' in navigator) {
  // The stable app's worker also covers the nightly folder until nightly has its own: only our own counts.
  const mine = () => navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href;
  const had = mine(); let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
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
  const ready = () => window.__game ? start().catch(e => console.warn('sw', e)) : setTimeout(ready, 500); ready();
}
navigator.storage?.persist?.().catch(() => {});

let lock = null, playing = false;
const awake = async () => { if (playing && !document.hidden && !lock) try { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } catch { lock = null; } };
document.querySelector('#go').addEventListener('click', () => { playing = true; awake(); });
document.addEventListener('visibilitychange', awake);
