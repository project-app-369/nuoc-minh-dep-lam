// Mapillary 489397810402391, 7971047002933224 (3/8/2024), from the westbound lane across the median.
// Seen: four floors, thick white frames, dark floor bands, large and small black windows staggered, a shop below whose lettering cannot be read (left plain).
// Guessed: the exact footprint (the two mapped lots), the window sizes, the front face repeating the east side, the rear.
import { white } from '../front.js';
import { street } from '../streetfront.js';

export default kit => {
  const { box, panel, at, stop, pack } = street(kit), wall = '#e9eae6', band = '#3d4147';
  box(-5.2, 5.2, -.6, 14.4, -10.2, 0, wall); stop(-5.2, -10.2, 5.2, -10.2, 5.2, 0, -5.2, 0);
  // three upper floors, 320 px wide: a narrow column of small windows, the large ones, a medium column; each floor shifted
  const cell = kit.paint(320, 320, g => {
    g.fillStyle = wall; g.fillRect(-3, -3, 326, 326);
    const pane = (x, y, w, h) => { g.fillStyle = '#f7f7f3'; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = '#15191e'; g.fillRect(x, y, w, h); g.fillStyle = '#ffffff1c'; g.fillRect(x + w * .5 - 1, y, 2, h); };
    [[30, 100, 150, 236], [34, 92, 136, 242], [24, 96, 160, 232]].forEach(([a, b, w, c], i) => { const y = i * 106.7; pane(a, y + 34, 26, 48); pane(b, y + 22, w - 30, 66); pane(c + 8, y + 30, i === 2 ? 56 : 42, i === 2 ? 30 : 58); });
    g.fillStyle = band; g.fillRect(74, -3, 5, 326); g.fillRect(228, -3, 5, 326);
  });
  // one face, x over -h..h on the wall plane z = 0
  const face = h => {
    panel(-h, h, 4, 14, .03, white, { cell, su: 2 * h, sv: 10 });
    for (const y of [3.85, 7.2, 10.55, 13.85]) box(-h, h, y, y + .3, 0, .14, band);
    for (const x of [-h, h - .34]) box(x, x + .34, 3.85, 14.9, 0, .26, white); box(-h, h, 14.5, 14.9, 0, .26, white);
    // shop: dark opening, shutter lines, plain board over it
    panel(-h + .4, h - .4, .05, 3, .04, '#24272a', { glow: .15 }); for (let x = -h + .4; x <= h - .35; x += (2 * h - .8) / 4) box(x - .06, x + .06, -.4, 3, .03, .09, '#77797c');
    box(-h, h, 3, 3.75, 0, .5, '#4a3b37');
  };
  at(0, 0, 0, 0, () => face(5.2)); at(-5.2, 0, -5.1, -Math.PI / 2, () => face(5.1));
  return pack();
};
