// Blank side and rear walls of landmarks that a rider can see: the photos do not show them, so they get what the side of an ordinary house has in this town,
// rain streaks, a down pipe and a column of small barred windows here and there. A guess, like the sides of the ordinary houses.
// The walls are found by scripts/plain_walls.mjs. Row: x0, z0, x1, z1 (seen from outside, left to right), y0, y1 in metres from the foot of the landmark, colour, 1 where no windows are guessed (seen from a main road, shrines, halls).
import { WALLS } from './plainwalls-data.js';

const TILE = 3.3, OUT = .05;
const streaks = (g, w, h, seed) => {
  g.fillStyle = '#ffffff'; g.fillRect(-3, -3, w + 6, h + 6);
  for (let i = 0; i < 9; i++) { const x = (i * 37 + seed * 53) % w, l = h * (.25 + (i * 29 + seed * 17) % 60 / 100); g.fillStyle = '#5a564c1c'; g.fillRect(x, -3, 2 + i % 4, l); }
  g.fillStyle = '#4b483f24'; g.fillRect(-3, h - 2, w + 6, 5);
};
export function plainCells(kit) {
  return {
    bare: kit.paint(96, 96, (g, w, h) => streaks(g, w, h, 1)),
    pipe: kit.paint(96, 96, (g, w, h) => { streaks(g, w, h, 2); g.fillStyle = '#d9d9d4'; g.fillRect(70, -3, 5, h + 6); g.fillStyle = '#00000038'; g.fillRect(75, -3, 2, h + 6); }),
    window: kit.paint(128, 128, (g, w, h) => {
      streaks(g, w, h, 3); g.fillStyle = '#0000002e'; g.fillRect(38, 34, 56, 58); g.fillStyle = '#f4f4f0'; g.fillRect(36, 30, 56, 58); g.fillStyle = '#39464e'; g.fillRect(41, 35, 46, 48);
      g.fillStyle = '#5d6f79'; g.fillRect(41, 35, 21, 20); g.fillStyle = '#e4e4de'; for (const x of [52, 63, 74]) g.fillRect(x, 35, 2, 48); g.fillRect(41, 58, 46, 2);
      g.fillStyle = '#dcdcd6'; g.fillRect(31, 24, 66, 6); g.fillRect(33, 88, 62, 5); g.fillStyle = '#4b483f30'; g.fillRect(34, 93, 5, 30); g.fillRect(88, 93, 4, 24);
    }),
  };
}
// kit: of the landmark `id`; root: what its build.js returned; cells: a function that gives the three pictures, drawn once per sheet. Returns the root to use.
export function plainWalls(kit, id, root, cells = () => plainCells(kit)) {
  const rows = WALLS[id]; if (!rows) return root;
  const { THREE } = kit, both = new THREE.Group().add(root), P = {}, U = {}, C = {}, col = new THREE.Color(), pics = cells();
  rows.forEach(([x0, z0, x1, z1, y0, y1, color, blind], r) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = -uz * OUT, nz = ux * OUT, n = Math.max(1, Math.round(L / TILE)), m = Math.max(1, Math.round((y1 - y0) / TILE));
    col.set(color);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const k = (i + r) % 5, name = !blind && (k === 1 || k === 3 || n < 3 && i === 0) ? 'window' : k === 4 ? 'pipe' : 'bare', a = L * i / n, b = L * (i + 1) / n, c = y0 + (y1 - y0) * j / m, d = y0 + (y1 - y0) * (j + 1) / m;
      const q = [[a, c, 0, 0], [b, c, 1, 0], [b, d, 1, 1], [a, d, 0, 1]];
      for (const t of [0, 1, 2, 0, 2, 3]) { const [s, y, u, v] = q[t]; (P[name] ??= []).push(x0 + ux * s + nx, y, z0 + uz * s + nz); (U[name] ??= []).push(u, v); (C[name] ??= []).push(col.r, col.g, col.b); }
    }
  });
  for (const name in P) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P[name], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U[name], 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C[name], 3)); g.computeVertexNormals();
    both.add(kit.mesh(g, '#ffffff', { cell: pics[name] }));
  }
  return both;
}
