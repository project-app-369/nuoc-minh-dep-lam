// The speed limit of the street under the wheels, and how far each foot may go past it.
import { POSTED } from './speed-at.js';
const USUAL = { trunk: 60, primary: 60, secondary: 50, tertiary: 50, unclassified: 50, residential: 40, living_street: 30, service: 30 };
export const EASY = 10, HARD = 40, KMH = 3.6; // km/h over the limit: just driving, and with the boost held down
export const limitOf = r => POSTED[`${(r.n || '').replace(/^Đường /, '')}|${r.k}`] || USUAL[r.k] || 30;
export function limitAt(W, v, dt) { // km/h; a street that is only crossed does not count
  if ((v.limT = (v.limT ?? 0) - dt) > 0 && v.lim) return v.lim; v.limT = .2; const n = W.nearestRoad(v.x, v.z); if (!n || n.d > n.r.w / 2 + 12) return v.lim ||= 40; const L = limitOf(n.r); if (!v.lim) return v.lim = L;
  if (L === v.lim) { v.limN = 0; return L; } const along = Math.abs(Math.cos(n.a - v.a)); v.limN = (v.limN || 0) + (along > .8 ? 1 : .34); if (v.limN >= 3) { v.lim = L; v.limN = 0; } return v.lim;
}
