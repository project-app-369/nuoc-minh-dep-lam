// Who drives what: the mix of the street, the riders of the apps and the delivery riders with their boxes. Colours only, never a name or a logo.
import * as THREE from 'three';
import { rgb, at } from './geo.js';
import { TEAMS, team } from './mau.js';
import { Kit, vehicleMaterial, PAINT, MATTE } from './vehicles.js';
import { LOAD } from './xeviet.js';
import { BIG, HUES } from './xelon.js';
import { PAINT2, PAINT4 } from './xepho.js';

const pick = a => a[Math.random() * a.length | 0], draw = L => { let s = 0; for (const q of L) s += q[1]; s *= Math.random(); for (const q of L) if ((s -= q[1]) < 0) return q[0]; return L[0][0]; };
const [TEAL, GREEN, DARK, YELLOW] = TEAMS, ORANGE = { top: '#ee5a2c', hat: '#ee5a2c', bot: '#2a2d33', bike: '#e9e6de' };
export const RIDE = .17, SHIP = .15; // of a hundred motorbikes: 17 carry passengers for an app, 15 deliver (our own choice)
export const SHIPPERS = [[ORANGE, 42], [GREEN, 40], [TEAL, 9], [YELLOW, 6], [DARK, 3]]; // two big ones share the food deliveries of the country, the others are small
// how often each kind comes by, out of about a hundred; the last ones are the kinds the game had before
const TWO = [['so1', 13], ['so2', 8], ['so3', 6], ['so4', 5], ['so5', 3], ['con1', 6], ['con2', 4], ['rai', 2], ['ga1', 11], ['ga2', 7], ['ga3', 4], ['ga4', 4], ['ga5', 3], ['ga6', 4], ['ga7', 4], ['ga8', 2], ['ga9', 1.5], ['dien1', 5], ['kla', 3], ['lib', 2], ['mui', .8], ['thap', .7], ['gn', 1], ['tai', 1.5], ['evo', 7], ['dapdien', 4], ['cub', 2], ['so', 3], ['ga', 2], ['con', 1]];
const FOUR = [['sedan', 13], ['sang', 5], ['hat', 10], ['lai', 11], ['bay', 6], ['gam', 11], ['bayg', 7], ['tai2', 8], ['gd', 5], ['cho', 5], ['xl', 5], ['vf5', 8], ['xanh', 6], ['taxi', 5], ['vf3', 7], ['vf8', 6], ['taxidien', 7], ['nho', 2], ['suv', 2], ['xedien', 4], ['xichlo', 5], ['bagac', 3]];
const OLD = ['#c8232c', '#2c5da8', '#e9e6de', '#1f9d63', '#3f7f6b', '#f0a31f', '#16a3b3'], MAY = new Set(['so1', 'so2', 'so4', 'tai', 'so', 'cub']);
export function choose(bike, wide) { // { kind, c, T: whose colours, job: 'khach' | 'giao' | '', load }
  if (bike) {
    const q = Math.random(), job = q < RIDE ? 'khach' : q < RIDE + SHIP ? 'giao' : ''; if (job) { const T = job === 'khach' ? team() : draw(SHIPPERS), kind = T === TEAL ? pick(['evo', 'evo', 'dien1', 'kla']) : pick(['so1', 'so1', 'so2', 'so2', 'so3', 'ga1', 'ga1', 'ga2', 'ga6', 'con2']); return { kind, c: T === ORANGE ? pick(PAINT2) : T.bike, T, job }; }
    const kind = draw(TWO); return { kind, c: OLD_K.has(kind) ? pick(OLD) : pick(PAINT2), T: null, job: '', load: MAY.has(kind) && Math.random() < .28 ? pick(LOAD) : '' };
  }
  if (wide >= 7 && Math.random() < (wide >= 9 ? .3 : .17)) { const kind = pick(wide >= 9 ? ['tai', 'tai', 'khach', 'khach', 'ben', 'bus'] : ['tai', 'khach']); return { kind, c: pick(HUES[kind]), T: null, big: 1 }; }
  if (Math.random() < .24) { const T = team(); return { kind: T === TEAL ? 'taxidien' : pick(['sedan', 'sedan', 'hat', 'lai', 'lai']), c: T.car, T, job: 'khach' }; }
  const kind = draw(FOUR); return { kind, c: kind === 'taxidien' ? '#f4f4ee' : kind === 'xedien' ? pick(['#1f9d63', '#2c5da8', '#f0a31f']) : kind === 'taxi' ? pick(['#f4f4ee', '#e8c21c', '#f4f4ee']) : OLD_K.has(kind) ? pick(OLD) : pick(PAINT4), T: null };
}
const OLD_K = new Set(['evo', 'dapdien', 'cub', 'so', 'ga', 'con', 'vf3', 'vf8', 'nho', 'suv', 'xichlo', 'bagac']);
export const isBig = k => !!BIG[k];

// the box: half a metre each way, rounded edges, a lid, two pale reflecting bands
let box; const one = new THREE.Matrix4();
export function addBox(v, c) {
  const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), W = [1, 1, 1]; box ??= (() => { const G = new Kit(), y = 1.17, z = -.76, D = rgb('#26282b'); G.put(PAINT, W, B(.47, .44, .43), at(0, y, z)).put(PAINT, W, B(.43, .46, .39), at(0, y, z)).put(PAINT, W, B(.495, .05, .455), at(0, y + .235, z)).put(MATTE, D, B(.4, .03, .36), at(0, y - .245, z)).put(MATTE, D, B(.03, .47, .445), at(-.13, y, z)).put(MATTE, D, B(.03, .47, .445), at(.13, y, z)).put(MATTE, rgb('#eef0ea'), B(.48, .035, .44), at(0, y - .09, z)); const g = G.build(); g.userData.box = 1; return g; })();
  const m = new THREE.InstancedMesh(box, vehicleMaterial, 1); m.setMatrixAt(0, one); m.setColorAt(0, new THREE.Color(c)); m.castShadow = true; m.userData.keep = 1; v.lean.add(m); v.load = 'giao'; v.boxC = c;
}
