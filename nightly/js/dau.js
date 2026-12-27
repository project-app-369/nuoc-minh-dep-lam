// The signs of the map: one simple shape for every kind of place, drawn by us on a 24 by 24 board.
import { KINDS } from './spots.js';
const D = {
  sao: 'M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.200L12 18l-6.300 3.500L7 14.300l-5.200-5 7.100-.9z', // landmarks and places to have fun
  truong: 'M12 3.500L1 9.200l11 5.700 8-4.200v5.800h1.900V9.200zM5.500 13.400v4.200c3.300 3 9.700 3 13 0v-4.200L12 16.800z', // a graduate's cap
  ditich: 'M12 1.500L2.500 7.300v2.200h19V7.300zM4.500 11h3v6.500h-3zM10.500 11h3v6.500h-3zM16.500 11h3v6.500h-3zM2.500 19h19v3h-19z', // a columned front: heritage
  chua: 'M12 1.500L10.300 5C8 6.900 5 8 2 8.300L4.300 11.500h15.400L22 8.300C19 8 16 6.900 13.700 5zM6 13h12v2H6zM1.500 15.500h21L20.500 18.500h-17zM5.500 19.500h3.700v3H5.500zM14.800 19.500h3.700v3h-3.700z', // two curved roofs
  thanh: 'M10.200 1.500h3.600v5.300h5.400v3.600h-5.400v12.100h-3.600V10.400H4.800V6.800h5.400z', // a cross: churches
  bien: 'M1.500 9.500c2.800-4 5.200-4 7.500-1s4.500 3 6.500 0 4.500-3 7 0v4c-2.500-3-4.700-3-7 0s-4.200 3-6.500 0-4.700-3-7.500 1zM1.500 17c2.800-4 5.200-4 7.500-1s4.500 3 6.500 0 4.500-3 7 0v4c-2.500-3-4.700-3-7 0s-4.200 3-6.500 0-4.700-3-7.500 1z', // waves
  an: 'M5.500 1.500v7.300c0 1.800 1 3.100 2.500 3.600v10.100h2.800V12.400c1.500-.5 2.500-1.800 2.500-3.600V1.500h-1.700v6.300h-1.300V1.500H8.500v6.300H7.200V1.500zM15.500 1.500c3.200 1 4.500 4.600 4.500 8.500 0 2.200-.8 3.400-1.700 3.800v8.700h-2.800z', // fork and knife
  mua: 'M7 7.500V6.200a5 5 0 0 1 10 0v1.300h3.700l1.100 15H2.200l1.100-15zM9.300 7.500h5.400V6.300a2.700 2.700 0 0 0-5.400 0z', // a bag
  nha: 'M12 1.800L1.200 11.300l1.700 2L5 11.500V22h5.300v-6.500h3.400V22H19V11.500l2.100 1.800 1.700-2-3.600-3.200V3.300h-2.900v2.300z', // a house: where the player lives
  bus: 'M5.500 2.500C4 2.500 3 3.500 3 5v12.500h1.700V20.500h3v-3h8.600v3h3v-3H21V5c0-1.500-1-2.500-2.500-2.500zM5.200 5.200h13.600v6H5.200zM7 13.200a1.500 1.500 0 1 0 .01 0zM17 13.200a1.500 1.500 0 1 0 .01 0z', // the front of a bus
  dap: 'M13 1.500L5.500 13H11l-1.500 9.500L18.500 10H13z', // a bolt: electric bicycles for hire
};
const OF = { choi: 'sao', bien: 'bien', ditich: 'ditich', chua: 'chua', an: 'an', mua: 'mua', truong: 'truong' }, CROSS = /^(nha-tho|chua-kito|duc-me|nt-)/;
export const signOf = p => p.kind && D[p.kind] ? p.kind : CROSS.test(p.id) ? 'thanh' : OF[p.c] || 'sao';
export const hueOf = c => KINDS.find(k => k[0] === c)?.[2] || '#103a4a';
const paths = {}; export const path = n => paths[n] ??= new Path2D(D[n]);
export const sign = (n, size = 18) => `<svg class="dau" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${D[n]}"/></svg>`;
export const kindSign = c => sign(OF[c] || (D[c] ? c : 'sao'));
export function mark(g, n, x, y, R, back, front, ring) { // a round badge with its shape
  g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = back; g.fill(); g.lineWidth = Math.max(1.2, R * .17); g.strokeStyle = ring; g.stroke(); const s = R * 1.2 / 24; g.save(); g.translate(x - 12 * s, y - 12 * s); g.scale(s, s); g.fillStyle = front; g.fill(path(n), 'evenodd'); g.restore();
}
