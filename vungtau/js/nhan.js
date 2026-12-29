// Hashtags of everything that leaves the game: the game's own, the town's, the landmark's, and the one a shop has asked for.
import { PLACES } from './landmarks.js';
export const TOWN = '#vungtau';
// Shops that have registered a hashtag of their own: place id -> '#tag'. Empty until a shop signs up; nothing is ever made up for a real shop.
export const SHOP_TAG = {};
const flat = s => String(s || '').replace(/,.*/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '');
let by = null; const find = q => typeof q === 'object' ? q : (by ??= new Map(PLACES.flatMap(p => [[flat(p.n), p], [p.id, p]]))).get(q) || by.get(flat(q));
const own = p => { const t = SHOP_TAG[p.id]; if (/^#[\p{L}\p{N}_]{2,40}$/u.test(t || '')) return t; const f = flat(p.n); return f.length < 4 || f.length > 30 || f === 'vungtau' || p.school || p.c === 'truong' || p.c === 'mua' || p.c === 'an' && !/^cho/.test(f) ? '' : '#' + f; }; // eating places and shops only with a registered one
export function tags(...where) { const L = ['#nuocminhdeplam', TOWN]; for (const q of where.flat()) { const p = q && find(q), t = p && own(p); if (t && !L.includes(t) && L.length < 6) L.push(t); } return L; }
