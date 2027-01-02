// Keepsakes from the special people: each is theirs in shape, given after three meetings, never for sale. gear.js puts them on the wardrobe's shelves.
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { GEAR } from './avatar.js';
const c = Object.fromEntries(Object.entries({ red: '#e0402c', redD: '#a5261f', cream: '#fff1d6', ink: '#1b1e24', gold: '#ffc93c', goldD: '#c98f1c', green: '#3f8f4f', sky: '#7fc1ea', purple: '#7b4a9e', orange: '#f2892b', rose: '#c2183c', roseD: '#8e0f2c', steel: '#aeb9c2' }).map(([k, v]) => [k, rgb(v)]));
const ball = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), ring = (r, t, n = 24) => new THREE.TorusGeometry(r, t, 7, n), rod = (r, l, n = 14) => new THREE.CylinderGeometry(r, r, l, n), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
Object.assign(GEAR, {
  'sao-ghe': [[4, q => { // a crab sitting on the head, claws up
    const g = new Geo(), y = q.T + .03, z = q.z0; g.add(ball(.1, 18, 12).scale(1.18, .52, .95), at(0, y, z), c.red).add(ball(.085, 14, 8).scale(1.1, .4, .9), at(0, y - .022, z), c.cream);
    for (const s of [1, -1]) { g.add(rod(.007, .05, 8), at(s * .035, y + .06, z + .05), c.red).add(ball(.017), at(s * .035, y + .09, z + .05), c.cream).add(ball(.009), at(s * .035, y + .092, z + .064), c.ink); g.add(ball(.03).scale(1.5, .7, .8), at(s * .14, y + .02, z + .05), c.redD).add(ball(.034).scale(.8, 1.25, .7), at(s * .175, y + .075, z + .055), c.red).add(ball(.018).scale(.7, 1.5, .7), at(s * .15, y + .115, z + .055), c.redD); for (let i = 0; i < 3; i++) g.add(ball(.014).scale(2.6, .8, .8), at(s * .135, y - .018, z - .055 + i * .035), c.redD); } return g; }]],
  'sao-laban': [[2, q => { // a big compass on a cord; the needle is never quite right
    const g = new Geo(), y = q.d.h * .7 - q.d.J[2].y, z = q.d.J[2].z * 0 + .155, F = (x, h, k) => at(x, y + h, z + k, 1.571); g.add(rod(.056, .022, 26), F(0, 0, 0), c.goldD).add(rod(.047, .024, 26), F(0, 0, .002), c.cream).add(ring(.052, .006, 28), at(0, y, z + .012), c.gold).add(rod(.011, .03, 10), at(0, y + .064, z), c.gold);
    for (const [s, k] of [[1, c.red], [-1, c.ink]]) g.add(new THREE.ConeGeometry(.009, .038, 6).applyMatrix4(at(0, .019, 0)).rotateZ(s > 0 ? -.6 : Math.PI - .6), at(0, y, z + .019), k); for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const t = i / 8; g.add(ball(.0065, 6, 5), at(s * (.004 + t * .088), y + .075 + t * .14, z - .004 - t * t * .06), c.goldD); } return g; }]],
  'sao-loa': [[2, q => { // a boom box carried on the back
    const g = new Geo(), y = q.d.h * .7 - q.d.J[2].y, z = -.19, F = (x, h, k) => at(x, y + h, z - k, 1.571); g.add(slab(.4, .22, .11), at(0, y, z), c.purple).add(slab(.41, .03, .115), at(0, y + .1, z), c.ink); for (const s of [1, -1]) g.add(rod(.075, .02, 24), F(s * .11, -.015, .055), c.ink).add(ring(.072, .007, 26), at(s * .11, y - .015, z - .064), c.gold).add(rod(.032, .03, 18), F(s * .11, -.015, .057), c.steel); g.add(slab(.07, .05, .01), at(0, y + .02, z - .058), c.sky); for (let i = 0; i < 3; i++) g.add(ball(.009, 8, 6), at(-.024 + i * .024, y - .05, z - .058), [c.red, c.gold, c.sky][i]); g.add(ring(.1, .009, 20), at(0, y + .1, z), c.steel); return g; }]],
  'sao-nang': [[4, q => { // a small sun rising behind the hair
    const g = new Geo(), y = q.T + .035, z = q.z0 - .05; g.add(ring(.108, .008, 28).scale(1, 1.15, 1), at(0, q.ey + .07, q.z0, 1.57), c.gold).add(rod(.075, .016, 28), at(0, y, z, 1.571), c.gold).add(rod(.056, .02, 26), at(0, y, z, 1.571), c.orange); for (let i = 0; i < 11; i++) { const a = -1.75 + i * .35, l = i % 2 ? .035 : .055; g.add(new THREE.ConeGeometry(.012, l, 6).rotateZ(-a), at(Math.sin(a) * (.083 + l / 2), y + Math.cos(a) * (.083 + l / 2), z), i % 2 ? c.orange : c.gold); } return g; }]],
  'sao-hong': [[4, q => { // a velvet rose over the left ear
    const g = new Geo(), x = .1, y = q.ey + .055, z = q.z0 + .03; for (const [n, r, s, k] of [[7, .036, .03, c.roseD], [5, .021, .026, c.rose], [3, .009, .02, c.roseD]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + n; g.add(ball(s, 9, 7).scale(.45, 1, 1), at(x + .014 + (7 - n) * .004, y + Math.sin(a) * r, z + Math.cos(a) * r), k); } g.add(ball(.014), at(x + .038, y, z), c.rose); for (const a of [2.3, 3.6]) g.add(ball(.03, 9, 6).scale(.25, .5, 1.25), at(x, y + Math.sin(a) * .03 - .03, z + Math.cos(a) * .055), c.green); return g; }]],
  // thinh / hiem / rat / huyen keepsakes
  'sao-phin': [[4, q => new Geo().add(rod(.055, .06, 16), at(0, q.T + .03, q.z0), c.steel).add(rod(.075, .01, 16), at(0, q.T + .002, q.z0), c.cream).add(ball(.02, 8, 6), at(0, q.T + .07, q.z0), c.gold)]],
  'sao-non': [[4, q => new Geo().add(new THREE.ConeGeometry(.24, .14, 24, 1, true), at(0, q.T + .03, q.z0), c.cream).add(ring(.16, .006, 20), at(0, q.T + .01, q.z0, 1.571), c.red)]],
  'sao-van': [[2, q => new Geo().add(slab(.16, .58, .02), at(0, q.d.h * .7 - q.d.J[2].y, -.15, 0, 0, .35), c.orange).add(slab(.12, .5, .025), at(0, q.d.h * .7 - q.d.J[2].y, -.152, 0, 0, .35), c.gold)]],
  'sao-co': [[4, q => new Geo().add(rod(.01, .28, 6), at(.07, q.ey + .09, q.z0 - .02, 0, 0, -.55), c.goldD).add(new THREE.ConeGeometry(.026, .05, 8), at(.15, q.ey + .19, q.z0 - .02, 0, 0, -.55), c.red)]],
  'sao-phao': [[4, q => new Geo().add(ball(.05, 10, 8), at(0, q.T + .05, q.z0), c.red).add(rod(.01, .11, 6), at(0, q.T + .12, q.z0), c.cream)]],
  'sao-chuoi': [[4, q => { const g = new Geo(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.add(ball(.024, 7, 5), at(Math.sin(a) * .11, q.ey + .065, q.z0 + Math.cos(a) * .12), i % 2 ? c.sky : c.cream); } return g; }]],
  'sao-dieu': [[2, q => new Geo().add(new THREE.ConeGeometry(.19, .36, 4).scale(1.1, 1, .14), at(0, q.d.h * .74 - q.d.J[2].y, -.15), c.sky).add(ring(.09, .012, 16), at(0, q.d.h * .74 - q.d.J[2].y, -.16), c.gold)]],
  'sao-chao': [[4, q => new Geo().add(rod(.075, .025, 16), at(0, q.T + .02, q.z0), c.ink).add(slab(.025, .015, .14), at(0, q.T + .025, q.z0 - .11), c.red)]],
  'sao-phim': [[4, q => new Geo().add(ring(.11, .01, 20), at(0, q.ey + .07, q.z0, 1.571), c.gold).add(ball(.026, 8, 6), at(0, q.T + .03, q.z0 + .1), c.purple)]],
  'sao-kinh': [[4, q => { const g = new Geo(); for (const s of [-1, 1]) g.add(ring(.032, .009, 16), at(s * .042, q.ey + .005, q.ez + .02), c.sky); return g.add(slab(.03, .01, .01), at(0, q.ey + .005, q.ez + .02), c.ink); }]],
  'sao-tai': [[4, q => { const g = new Geo(); for (const s of [-1, 1]) g.add(ball(.036, 10, 8), at(s * .115, q.ey, q.z0), c.purple).add(ring(.03, .006, 14), at(s * .135, q.ey, q.z0, 0, 1.571), c.gold); return g.add(new THREE.TorusGeometry(.115, .009, 6, 24, Math.PI).scale(1, (q.T + .014 - q.ey) / .115, 1), at(0, q.ey, q.z0), c.ink); }]],
  'sao-den': [[4, q => new Geo().add(rod(.055, .13, 12), at(0, q.T + .06, q.z0), c.red).add(rod(.04, .035, 12), at(0, q.T + .14, q.z0), c.gold).add(ball(.03, 8, 6), at(0, q.T + .11, q.z0), c.cream)]],
  'sao-ngoc': [[2, q => new Geo().add(ball(.11, 14, 10).scale(1.1, .9, .5), at(0, q.d.h * .72 - q.d.J[2].y, -.15), c.sky).add(ring(.115, .012, 20), at(0, q.d.h * .72 - q.d.J[2].y, -.155), c.gold)]],
  'sao-sao': [[4, q => new Geo().add(ring(.11, .01, 20), at(0, q.ey + .07, q.z0, 1.571), c.gold).add(new THREE.OctahedronGeometry(.042, 0), at(0, q.T + .06, q.z0 + .06), c.sky)]],
  'sao-dan': [[2, q => new Geo().add(slab(.16, .34, .05), at(0, q.d.h * .68 - q.d.J[2].y, -.16, 0, 0, .4), c.purple).add(slab(.04, .42, .03), at(.12, q.d.h * .85 - q.d.J[2].y, -.16, 0, 0, .4), c.gold)]],
});
export const SAO = [
  ['sao-ghe', 'dau', 'Mũ con ghẹ', 'Tí Ăn Sập Chợ'],
  ['sao-laban', 'nguoi', 'La bàn đi lạc', 'Lâm Lạc Lối'],
  ['sao-loa', 'lung', 'Loa Gió Chướng', 'MC Gió Chướng'],
  ['sao-nang', 'dau', 'Cài tóc mặt trời', 'My My Bình Minh'],
  ['sao-hong', 'dau', 'Hoa hồng nhung', 'Hoài Sương'],
  ['sao-phin', 'dau', 'Mũ phin cà phê', 'Khải Cà Phê Phin'],
  ['sao-non', 'dau', 'Nón lá múa', 'Nhi Nón Lá'],
  ['sao-van', 'lung', 'Ván trượt cam', 'Bắp Skateboard'],
  ['sao-co', 'dau', 'Cọ vẽ cài tóc', 'Trâm Ký Họa'],
  ['sao-phao', 'dau', 'Phao câu đêm', 'Khoa Câu Đêm'],
  ['sao-chuoi', 'dau', 'Vòng hoa biển', 'Vy Vòng Hoa'],
  ['sao-dieu', 'lung', 'Diều sáo gió', 'Duy Diều Sáo'],
  ['sao-chao', 'dau', 'Kẹp chảo bánh khọt', 'Cô Hoa Bánh Khọt'],
  ['sao-phim', 'dau', 'Trâm đàn tranh', 'Tân Đàn Tranh'],
  ['sao-kinh', 'mat', 'Kính sóng thần', 'Lộc Sóng Thần'],
  ['sao-tai', 'dau', 'Tai nghe tím vàng', 'Mimi Vũ Điệu'],
  ['sao-den', 'dau', 'Mũ hải đăng', 'Chú Sáu Hải Đăng'],
  ['sao-ngoc', 'lung', 'Ngọc Cá Ông', 'Bác Hai Cá Ông'],
  ['sao-sao', 'dau', 'Vương miện sao biển', 'Linh Sao Biển'],
  ['sao-dan', 'lung', 'Đàn phố đêm', 'Vinh Vô Danh'],
].map(([id, slot, n, who]) => ({ id, slot, n, p: 0, real: 1, how: `Xin chữ ký ${who} đủ 3 lần để có` }));
