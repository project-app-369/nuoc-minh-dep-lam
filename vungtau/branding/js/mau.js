// Branding build: ride-hailing and food-delivery fleets with full Vietnamese brand names (text only, no raster logo files).
export const TEAMS = [
  { w: 50, brand: 'Xanh SM', bikeName: 'Xanh SM Bike', carName: 'Xanh SM Car', top: '#12b3ae', hat: '#12b3ae', bot: '#24303a', bike: '#16b3b0', car: '#16b8b4' },
  { w: 40, brand: 'Grab', bikeName: 'GrabBike', carName: 'GrabCar', top: '#1fa84f', hat: '#1fa84f', bot: '#2c3138', bike: '#1f9d4d', car: '#2fa65a' },
  { w: 4, brand: 'Gojek', bikeName: 'GoRide', carName: 'GoCar', top: '#0c7a3d', hat: '#17201b', bot: '#17201b', bike: '#1c2a22', car: '#155c36' },
  { w: 6, brand: 'Be', bikeName: 'beBike', carName: 'beCar', top: '#ffc91f', hat: '#ffc91f', bot: '#1d3a6b', bike: '#f2bd17', car: '#f4c21d' },
];
export const SHIPPER_TEAMS = [
  { w: 42, brand: 'ShopeeFood', color: '#ee4d2d' },
  { w: 40, brand: 'GrabFood', color: '#00b14f' },
  { w: 9, brand: 'Xanh SM Ngon', color: '#12b3ae' },
  { w: 6, brand: 'beFood', color: '#ffc91f' },
  { w: 3, brand: 'GoFood', color: '#0c7a3d' },
];
export const team = (q = Math.random()) => { q *= 100; for (const t of TEAMS) if ((q -= t.w) < 0) return t; return TEAMS[0]; };
export const dressed = (look, t, bike) => ({ ...look, ao: 'jean', set: '', topC: t.top, botC: t.bot, print: '', hat: bike ? 'baohiem' : '', hatC: t.hat, gear: [], bag: '', cane: 0 });
