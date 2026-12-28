// One clock for everybody. The time comes from the server, never from the device, and the hour and the weather in the game are worked out from it alone: two players always see the same sky, without sending each other anything.
let off = 0, sure = 0, last = Date.now() - performance.now(), busy = false;
export const now = () => { const d = Date.now() - performance.now(); if (Math.abs(d - last) > 2000) { last = d; sync(true); } return Date.now() + off; }; // the device clock was moved, or the device slept: ask again
export function tell(ms) { off = ms; sure = 2; } // from Firebase: how far the server's clock is ahead of this device's
export async function sync(again) { // the web server puts its time in every answer; good to about a second
  if (busy || sure === 2 && !again) return; busy = true; try { const t = Date.now(), r = await fetch('./?gio=' + t, { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date')), e = Date.now(); if (d && e - t < 8000 && (again || sure < 2)) { off = d + 500 - (t + e) / 2; sure = 1; } } catch { } finally { busy = false; }
}
sync(); addEventListener('online', () => sync(true));

// The day of the game: from hour, to hour, seconds of life for one hour. The dead of the night, when the streets are empty and people sleep, goes by quickly.
const PART = [[6, 18, 120], [18, 23, 60], [23, 28.75, 12], [28.75, 30, 60]], ROUND = PART.reduce((s, [a, b, k]) => s + (b - a) * k, 0), START = Date.UTC(2026, 11, 27);
export const MINUTES = Math.round(ROUND / 60), HOUR = PART[0][2];
export function gameTime(ms = now()) { // h: hour of the day, day: number of the day
  const t = (ms - START) / 1000, n = Math.floor(t / ROUND); let s = t - n * ROUND; for (const [a, b, k] of PART) { if (s < (b - a) * k) { const h = a + s / k; return { h: h % 24, day: n + (h >= 24 ? 1 : 0) }; } s -= (b - a) * k; } return { h: 6, day: n + 1 };
}
const into = h => { h = (h - 6 + 48) % 24 + 6; let s = 0; for (const [a, b, k] of PART) { if (h < b) return s + (h - a) * k; s += (b - a) * k; } return s; };
export const timeOf = (day, h) => START + (day * ROUND + into(h)) * 1000; // the moment, in the time of now(), when the game reaches this hour of this day
export const until = (h, from = gameTime().h) => (into(h) - into(from) + ROUND) % ROUND; // seconds of life until that hour
export const when = (day, h) => START + ((h < 6 ? day - 1 : day) * ROUND + into(h)) * 1000; // the moment that hour of that day of the game comes, for everybody
export const minutes = s => s < 60 ? 'chưa tới 1 phút' : `khoảng ${Math.round(s / 60)} phút`;

const SLOT = 240, chance = (n, k) => { let x = Math.imul(n ^ k * 0x9e3779b1, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
export function skyAt(ms, wet) { // wet: rainy days in this month of the real year; the sky holds for four minutes
  const n = Math.floor(ms / 1000 / SLOT), r = chance(n, 1), p = wet / 30 * .3; return r < p ? chance(n, 2) < .15 ? 'bao' : 'mua' : r < p + .2 ? 'may' : 'nang';
}
