// Hẻm 107–109 Trần Phú (Bãi Dâu): the alley down to the sand where people queue for a picture. Footprints of the map leave a gap of 3.5 m between the two houses.
// Local x runs along the front from south to north, z from the sea up to the street; z = 0 is the line of the front walls.
const at = [-2856.96, -3965.95], turn = 2.281, c = Math.cos(turn), s = Math.sin(turn);
export const world = (x, z) => [at[0] + c * x + s * z, at[1] - s * x + c * z].map(v => Math.round(v * 100) / 100);
const ring = (l, r, b, f) => [[l, b], [r, b], [r, f], [l, f]].flatMap(p => world(...p));
export const HALF = 1.75, END = -20, OLD = [-12.3, -3, -9.6, -2.2], VILLA = [1.95, 12, -21, -3.6];
export default {
  name: 'Hẻm 107 Trần Phú', at, turn, r: 45, up: 11, look: 1.6, off: [4.5, 1.8, -3.9], ride: world(0, 6.5), chunk: 400, reach: 260, lightReach: 110, shade: false,
  houses: [
    { ring: ring(...OLD), h: 6.4, wall: '#e8cfb4', roof: '#8d8a86', rise: 1.6 },
    { ring: ring(...VILLA), h: 4, wall: '#ece6d6', roof: '#b9564f', rise: 3 },
  ],
  clear: [ring(-14, 19, -22, .3)],
  paved: [ring(-HALF, HALF, END, 0), ring(-12.3, 18.5, 0, 3.8)],
  garden: [[-2.7, -1.3, 1.3, null, 'gian', 1.7], [-10.9, .45, .45, null, 'bui'], [-9.6, .45, .38, null, 'bui'], [-3, -21.2, .95, null, 'keo']],
  // Who stands where for a photograph: see `people` in people-places.js. Seen in the pictures: one faces the sea with a phone, two on the sand at the foot of the slope, others wait above.
  people: [{ at: world(0, -12.5), turn: turn + Math.PI, r: 1.2, slots: [
    [.15, -2.2, 0, 'photo', 'visitor', 'phone'], [-.4, 3.2, Math.PI, 'pose', 'visitress', 0], [.35, 3.3, Math.PI - .2, 'hips', 'visitor', 0, .75],
    [-.6, -5.6, .5, 'talk', 'visitress', 0], [0, -5.1, -2.2, 'stand', 'visitor', 0, .8]] },
  { at: world(.2, .9), turn: turn + Math.PI, r: .8, slots: [[1, -1.6, -.2, 'photo', 'visitor', 'phone', .7], [-.7, .3, Math.PI - .4, 'pose', 'visitress', 0]] }],
};
