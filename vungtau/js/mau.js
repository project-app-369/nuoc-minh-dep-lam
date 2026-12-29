// The colours of the app riders seen on the streets, without any name or logo: teal, green, dark green, yellow.
// Out of a hundred: 50, 40, 4 and 6 (asked for by the owner of the game).
export const TEAMS = [
  { w: 50, top: '#12b3ae', hat: '#12b3ae', bot: '#24303a', bike: '#16b3b0', car: '#16b8b4' },
  { w: 40, top: '#1fa84f', hat: '#1fa84f', bot: '#2c3138', bike: '#1f9d4d', car: '#2fa65a' },
  { w: 4, top: '#0c7a3d', hat: '#17201b', bot: '#17201b', bike: '#1c2a22', car: '#155c36' },
  { w: 6, top: '#ffc91f', hat: '#ffc91f', bot: '#1d3a6b', bike: '#f2bd17', car: '#f4c21d' },
];
export const team = (q = Math.random()) => { q *= 100; for (const t of TEAMS) if ((q -= t.w) < 0) return t; return TEAMS[0]; };
export const dressed = (look, t, bike) => ({ ...look, ao: 'jean', set: '', topC: t.top, botC: t.bot, print: '', hat: bike ? 'baohiem' : '', hatC: t.hat, gear: [], bag: '', cane: 0 });
