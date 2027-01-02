// Shared Vietnamese everyday life & street culture core (extracted from Vũng Tàu's doithuong.js & phovt.js).
// Reused by Vũng Tàu, Đà Lạt and every future locality:
// - Lottery sellers (veso: em bé, cụ già, người đi xe lăn) -> 10.000 đ, 45s draw via Kit
// - Street peddlers (rong: đòn gánh + 2 thúng + bàn ghế nhựa) -> local food + health
// - Park dogs (cho), marriage proposals (cauhon), wedding shoots (cuoi), pouting couples (giandoi)
// - 6 mobile vendor carts (caphe, banhmi, bunthit, bap, traicay, raucu)
// - 7 standard Vietnamese traffic signs (toc40, toc50, cam_do, cam_di, truong, stop, re_phai)
// - Rush-hour / school dismissal hotspot controller
import * as THREE from 'three';
import { Geo, at, rgb } from '../geo.js';
import { Person } from '../person.js';
import { gameTime } from '../gio.js';
import { theoGio } from '../dodem.js';
import { studentLook } from '../people.js';
import { limitOf } from '../speed.js';

const pick = a => a[Math.random() * a.length | 0];
const hash = (a, b) => { let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };

const C = Object.fromEntries(Object.entries({
  ink: '#22262e', wood: '#9c6b3d', woodD: '#6c4724', white: '#fffbf2', cream: '#f7efd8',
  red: '#d8342b', pink: '#f07898', pinkL: '#ffc6d6', gold: '#ffc93c', green: '#3f8f4f',
  blue: '#226cb5', sky: '#7fc1ea', orange: '#f2892b', bamboo: '#d4b26a', fur1: '#d99a4e',
  fur2: '#7a4f2d', fur3: '#f2ece0', steel: '#99a3ad',
}).map(([k, v]) => [k, rgb(v)]));

const ball = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
const rod = (r, l, n = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// ---------- reusable Vietnamese everyday prop builders ----------
export function stoolGeo(col) {
  const g = new Geo();
  g.add(box(.28, .035, .28), at(0, .31, 0), col);
  for (const sx of [-.11, .11]) for (const sz of [-.11, .11]) {
    g.add(rod(.016, .31, 6), at(sx, .155, sz, sz * .25, 0, -sx * .25), col);
  }
  return g;
}

export function benchGeo() {
  const g = new Geo();
  g.add(box(1.5, .06, .42), at(0, .44, 0), C.wood);
  g.add(box(1.5, .28, .05), at(0, .72, -.2, -.16), C.wood);
  for (const sx of [-.6, .6]) {
    g.add(box(.06, .44, .38), at(sx, .22, 0), C.ink);
    g.add(box(.06, .36, .06), at(sx, .66, -.18, -.16), C.ink);
  }
  return g;
}

export function archGeo() {
  const g = new Geo();
  for (const s of [-1, 1]) g.add(rod(.038, 2.25, 8), at(s * 1.15, 1.125, 0), C.white);
  g.add(new THREE.TorusGeometry(1.15, .042, 8, 28, Math.PI), at(0, 2.2, 0), C.white);
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    const x = Math.cos(a) * 1.15, y = 2.2 + Math.sin(a) * 1.15;
    g.add(ball(.11 + (i % 2) * .035, 8, 6), at(x, y, .03), i % 3 === 0 ? C.pink : i % 3 === 1 ? C.white : C.pinkL);
  }
  for (const s of [-1, 1]) {
    g.add(ball(.14, 8, 6), at(s * 1.14, 1.72, .05), C.green);
    g.add(ball(.11, 8, 6), at(s * 1.14, 1.84, .08), C.pinkL);
  }
  return g;
}

export function peddlerGeo() {
  const g = new Geo();
  g.add(rod(.024, 1.55, 8).rotateZ(Math.PI / 2), at(0, .58, 0), C.bamboo);
  for (const s of [-.66, .66]) {
    g.add(new THREE.CylinderGeometry(.28, .21, .28, 16), at(s, .14, 0), C.bamboo);
    g.add(new THREE.TorusGeometry(.285, .018, 6, 16), at(s, .28, 0, Math.PI / 2), C.woodD);
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094;
      g.add(rod(.008, .35, 4), at(s + Math.cos(a) * .16, .43, Math.sin(a) * .16, Math.sin(a) * .45, 0, -Math.cos(a) * .45), C.woodD);
    }
    g.add(ball(.13, 10, 8).scale(1.5, .5, 1.5), at(s, .29, 0), s < 0 ? C.orange : C.green);
  }
  g.add(box(.62, .035, .44), at(0, .38, .55), C.blue);
  for (const sx of [-.26, .26]) for (const sz of [.38, .72]) g.add(rod(.015, .38, 6), at(sx, .19, sz), C.blue);
  g.add(rod(.06, .22, 10), at(-.18, .51, .52), C.red);
  g.add(new THREE.CylinderGeometry(.08, .055, .06, 12), at(.1, .43, .55), C.white);
  g.add(new THREE.CylinderGeometry(.065, .05, .055, 12), at(.2, .43, .62), C.cream);
  return g;
}

export function ticketStackGeo() {
  const g = new Geo();
  g.add(box(.28, .025, .18), at(0, 0, 0), C.wood);
  for (let i = 0; i < 4; i++) {
    g.add(box(.11, .012, .16), at(-.06 + i * .038, .018 + i * .004, 0, 0, (i - 1.5) * .16), i % 2 ? C.red : C.gold);
  }
  return g;
}

export function wheelchairGeo() {
  const g = new Geo();
  g.add(box(.46, .05, .44), at(0, .46, 0), C.ink);
  g.add(box(.46, .38, .04), at(0, .68, -.2, -.08), C.blue);
  for (const s of [-1, 1]) {
    g.add(box(.04, .03, .36), at(s * .25, .64, -.02), C.ink);
    g.add(rod(.015, .18, 6), at(s * .25, .55, -.18), C.steel);
    g.add(rod(.015, .18, 6), at(s * .25, .55, .14), C.steel);
    g.add(new THREE.TorusGeometry(.27, .028, 7, 18).rotateY(Math.PI / 2), at(s * .29, .28, -.06), C.ink);
    g.add(new THREE.TorusGeometry(.21, .012, 6, 16).rotateY(Math.PI / 2), at(s * .31, .28, -.06), C.steel);
    g.add(new THREE.TorusGeometry(.085, .02, 6, 12).rotateY(Math.PI / 2), at(s * .21, .09, .24), C.ink);
    g.add(rod(.016, .28, 6), at(s * .21, .82, -.24, -.45), C.steel);
  }
  g.add(box(.4, .025, .14), at(0, .14, .32), C.ink);
  return g;
}

export function makeDog(furCol, earCol, scale = 1) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.125, .26, 6, 10).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: furCol }));
  body.position.y = .29; body.castShadow = true; root.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.118, 12, 9), new THREE.MeshLambertMaterial({ color: furCol }));
  head.position.set(0, .41, .21); head.castShadow = true; root.add(head);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 7).scale(.95, .72, 1.25), new THREE.MeshLambertMaterial({ color: '#f4ead8' }));
  snout.position.set(0, .385, .31); root.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.02, 7, 5), new THREE.MeshLambertMaterial({ color: '#1b1e24' }));
  nose.position.set(0, .4, .372); root.add(nose);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.016, 6, 5), new THREE.MeshLambertMaterial({ color: '#1b1e24' }));
    eye.position.set(s * .045, .44, .305); root.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.04, .09, 6), new THREE.MeshLambertMaterial({ color: earCol }));
    ear.position.set(s * .078, .505, .18); ear.rotation.set(-.25, 0, -s * .35); root.add(ear);
  }
  const legs = [];
  for (const [lx, lz] of [[-.08, .12], [.08, .12], [-.08, -.12], [.08, -.12]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.032, .026, .21, 7), new THREE.MeshLambertMaterial({ color: furCol }));
    l.position.set(lx, .12, lz); l.castShadow = true; root.add(l); legs.push(l);
  }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.018, .026, .18, 6), new THREE.MeshLambertMaterial({ color: earCol }));
  tail.position.set(0, .39, -.23); tail.rotation.x = -.65; root.add(tail);
  root.scale.setScalar(scale);
  return { root, legs, tail, head };
}

export const DEFAULT_VN_LINES = {
  cauhon: [
    ['Anh run quá... Làm vợ anh nha!', 'Trời ơi! Em đồng ý! Em đồng ý!'],
    ['Khoảnh khắc này, anh thương em cả đời!', 'Chụp hình giùm tụi em với nha!'],
    ['Anh giấu nhẫn trong túi nãy giờ đó!', 'Đẹp quá trời, anh mua ở đâu vậy?'],
  ],
  cuoi: [
    ['Cô dâu nghiêng mặt qua trái chút nha!', 'Nắng này đẹp xỉu, giữ nụ cười ba giây!'],
    ['Chú rể nhìn cô dâu đừng nhìn máy nha!', 'Một, hai, ba… tách!'],
    ['Gió thổi bay voan đẹp quá trời!', 'Mỏi má chưa em? Còn mười tám tấm nữa thôi!'],
  ],
  giandoi: [
    ['Thôi mà, anh sai rồi, đừng dỗi nữa!', 'Không thèm! Anh trễ tận nửa tiếng!'],
    ['Mua đồ ăn vặt với ly trà sữa chuộc lỗi nha?', '…Phải thêm topping đầy ắp mới tha.'],
    ['Đừng khoanh tay nữa, cảnh đẹp lắm kìa!', 'Cảnh đẹp chứ anh đâu có đẹp… mà thôi kệ.'],
  ],
  cho: [
    ['Đừng chạy xa quá nha Mít!', 'Gâu gâu!'],
    ['Bông ơi, đem trái banh lại đây!', 'Khôn ghê, ngoắc đuôi liền kìa!'],
    ['Sáng nào cũng ra công viên chạy mới chịu.', 'Cưng quá trời luôn!'],
  ],
  rong: [
    ['Cho con một phần nóng hổi nha cô!', 'Có liền con ơi, ngồi ghế nhựa đi con.'],
    ['Bữa nay bán đắt không cô?', 'Cũng lai rai con, khách dạo phố cuối tuần đông lắm.'],
    ['Ngồi đây hóng gió ăn vặt là hết sảy!', 'Thêm ly trà đá miễn phí nha con!'],
  ],
  veso: [
    ['Cô chú anh chị mua ủng hộ con tờ vé số chiều xổ nha!', 'Số đẹp hôm nay may mắn lắm ạ!'],
    ['Vé số đây, mua một tờ lấy hên nha con!', 'Biết đâu chiều nay trúng đặc biệt 50 triệu!'],
    ['Anh chị lựa số đẹp đi, mười ngàn một tờ thôi ạ.', 'Cảm ơn nhiều, chúc anh chị phát tài!'],
  ],
};

function meshOf(geo, mat) {
  const m = new THREE.Mesh(geo.build ? geo.build() : geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Reusable Vietnamese Everyday Life manager (lottery sellers, peddlers, park dogs, couples, weddings).
 */
// Safely dispose owned geometries/materials (never touch shared world materials)
function disposeObject3D(root, sharedMat = null) {
  if (!root) return;
  root.traverse(o => {
    if (!o.isMesh && !o.isSprite) return;
    o.geometry?.dispose?.();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || m === sharedMat || m.userData?.shared) continue;
      if (m.map && !m.map.userData?.shared) m.map.dispose?.();
      m.dispose?.();
    }
  });
}

export class VietnameseEverydayLife {
  constructor(A, opts = {}) {
    this.A = A;
    const isPhone = A.G?.device === 'phone';
    this.spots = opts.spots || [];
    this.lines = { ...DEFAULT_VN_LINES, ...(opts.lines || {}) };
    this.showDist = opts.showDist || (isPhone ? 72 : 95);
    this.dropDist = opts.dropDist || (isPhone ? 94 : 120);
    this.maxLive = opts.maxLive || (isPhone ? 3 : 5);
    this.peddlerItem = opts.peddlerItem || null;
    this.peddlerLabel = opts.peddlerLabel || 'Ủng hộ cô hàng rong (10.000đ)';
    this.peddlerWarm = opts.peddlerWarm || 'Ăn vặt hàng rong ngon lành (+18% sức khỏe)';
    this.groundY = opts.heightAt || ((x, z) => A.G.world.top(x, z));
    this.live = new Map();
    this.done = new Set();
    this.t = 0;
    this._obs = [];
    this._obsDirty = false;
  }

  put(s, u, v) {
    const c = Math.cos(s.a), n = Math.sin(s.a);
    return [s.x + c * u + n * v, s.z - n * u + c * v];
  }

  addPerson(s, look, name, u, v, fa, dy = 0) {
    const [x, z] = this.put(s, u, v);
    const y = this.groundY(x, z) + dy;
    if (look.ao !== 'aodai') look = theoGio(look, gameTime().h, true); // no sun hats after dusk
    const p = new Person(look, true);
    p.root.position.set(x, y, z);
    p.root.rotation.y = fa;
    s.root.add(p.root);
    const w = { npc: true, p, look, name, x, y, z, a: fa, u, v, emT: 1 + Math.random() * 4 };
    s.people.push(w);
    return w;
  }

  build(sp) {
    const A = this.A;
    const mat = A.G.world?.mat || new THREE.MeshLambertMaterial({ vertexColors: true });
    const y0 = this.groundY(sp.x, sp.z);
    const s = { sp, x: sp.x, z: sp.z, y: y0, a: sp.a, root: new THREE.Group(), props: new THREE.Group(), people: [], dogs: [], nextSay: 2 + Math.random() * 3, flashT: 2.5, t: 0 };
    s.props.position.set(sp.x, y0, sp.z);
    s.props.rotation.y = sp.a;
    s.root.add(s.props);

    if (sp.kind === 'cauhon') {
      const heart = new Geo();
      for (let i = 0; i < 20; i++) {
        const t = (i / 20) * Math.PI * 2;
        const hx = 0.08 * (16 * Math.sin(t) ** 3);
        const hz = -0.08 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        heart.add(ball(.065, 6, 4).scale(1.2, .25, 1.2), at(hx * .85, .025, hz * .85), i % 2 ? C.red : C.pink);
      }
      heart.add(box(.12, .08, .12), at(-.28, .66, .02), C.red);
      heart.add(new THREE.OctahedronGeometry(.032, 0), at(-.28, .725, .02), C.white);
      s.props.add(meshOf(heart, mat));
      const man = this.addPerson(s, { m: 'nam1', age: 'lon', f: 0, build: 'vua', ao: 'somi', topC: '#ffffff', botC: '#232833', scale: .99 }, 'Chàng trai cầu hôn', -.7, 0, sp.a + Math.PI / 2);
      man.pose = 'quy';
      man.p.setMood('vui');
      const woman = this.addPerson(s, { m: 'nu1', age: 'lon', f: 1, build: 'gay', ao: 'aodai', topC: '#f7c6d4', botC: '#fff6ee', scale: .96 }, 'Cô gái hạnh phúc', .72, 0, sp.a - Math.PI / 2);
      woman.p.setMood('ngac');
    } else if (sp.kind === 'cuoi') {
      s.props.add(meshOf(archGeo(), mat));
      const cam = new Geo();
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + .4;
        cam.add(rod(.014, 1.22, 6), at(Math.sin(a) * .24, .6, 2.75 + Math.cos(a) * .24, -Math.cos(a) * .28, 0, Math.sin(a) * .28), C.ink);
      }
      cam.add(box(.18, .13, .22), at(0, 1.24, 2.75), C.ink);
      cam.add(rod(.055, .11, 10).rotateX(Math.PI / 2), at(0, 1.24, 2.6), C.steel);
      s.props.add(meshOf(cam, mat));
      const flash = new THREE.Mesh(ball(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fffef0', transparent: true, opacity: 0 }));
      flash.position.set(0, 1.32, 2.52);
      s.props.add(flash);
      s.flash = flash;
      this.addPerson(s, { m: 'nam6', age: 'lon', f: 0, build: 'vua', ao: 'somi', topC: '#1f2530', botC: '#1f2530', scale: 1.01 }, 'Chú rể', -.36, .18, sp.a);
      this.addPerson(s, { m: 'nu4', age: 'lon', f: 1, build: 'gay', ao: 'aodai', topC: '#fffdf7', botC: '#fffdf7', gear: ['vonghoa'], scale: .96 }, 'Cô dâu', .36, .18, sp.a);
      this.addPerson(s, { m: 'nam3', age: 'lon', f: 0, build: 'vua', ao: 'lung', topC: '#3a424d', botC: '#2b2f36', hat: 'luoitrai', hatC: '#22262e', scale: .98 }, 'Thợ ảnh cưới', .55, 2.95, sp.a + Math.PI);
    } else if (sp.kind === 'giandoi') {
      s.props.add(meshOf(benchGeo(), mat));
      const g1 = this.addPerson(s, { m: 'nu4', age: 'lon', f: 1, build: 'vua', ao: 'sot', topC: '#f07898', botC: '#2b3f5c', scale: .95 }, 'Cô bạn gái đang dỗi', -.42, .08, sp.a - .85, -.34);
      g1.pose = 'seat'; g1.p.setMood('gian');
      const g2 = this.addPerson(s, { m: 'nam5', age: 'lon', f: 0, build: 'gay', ao: 'sot', topC: '#7fc1ea', botC: '#323842', scale: .98 }, 'Anh bạn trai dỗ dành', .42, .08, sp.a - .45, -.34);
      g2.pose = 'seat'; g2.p.setMood('buon');
    } else if (sp.kind === 'cho') {
      const ballMesh = new THREE.Mesh(ball(.13, 12, 10), new THREE.MeshLambertMaterial({ color: '#e8443a' }));
      ballMesh.position.set(0, .13, 1.3); ballMesh.castShadow = true;
      s.props.add(ballMesh); s.ball = ballMesh;
      this.addPerson(s, { m: 'nu5', age: 'lon', f: 1, build: 'vua', ao: 'lung', topC: '#58b368', botC: '#2b3f5c', scale: .96 }, 'Chủ bé cún', -1.8, -1.1, sp.a + .5);
      const specs = sp.dogs || [['#d99a4e', '#8c5627', 1.05], ['#f2ece0', '#3a2f28', .88], ['#8c5a34', '#4d2f1a', .96]];
      specs.forEach(([f, e, sc], i) => {
        const d = makeDog(f, e, sc);
        d.phase = i * 2.1;
        d.rad = 1.65 + i * .6;
        d.speed = 1.15 + i * .22;
        s.props.add(d.root);
        s.dogs.push(d);
      });
    } else if (sp.kind === 'rong') {
      s.props.add(meshOf(peddlerGeo(), mat));
      s.props.add(meshOf(stoolGeo(C.red), mat).translateZ(-.48));
      s.props.add(meshOf(stoolGeo(C.blue), mat).translateX(-.58).translateZ(.88));
      s.props.add(meshOf(stoolGeo(C.red), mat).translateX(.58).translateZ(.88));
      const v = this.addPerson(s, sp.vendorLook || { m: 'nu6', age: 'gia', f: 1, build: 'map', ao: 'baba', topC: '#4d9078', botC: '#23262d', hat: 'nonla', scale: .94 }, sp.vendorName || 'Cô bán hàng rong', 0, -.48, sp.a);
      v.pose = 'xom'; v.p.setMood('vui');
      const c1 = this.addPerson(s, { m: 'nam1', age: 'lon', f: 0, build: 'vua', ao: 'sot', topC: '#f7b118', botC: '#2b3f5c', scale: .98 }, 'Khách ngồi ăn', -.58, .88, sp.a + Math.PI - .4);
      c1.pose = 'xom'; c1.p.setMood('vui');
      const c2 = this.addPerson(s, { m: 'nu6', age: 'lon', f: 1, build: 'gay', ao: 'sot', topC: '#6fa8dc', botC: '#2a2e38', scale: .95 }, 'Khách ngồi ghế bên cạnh', .58, .88, sp.a + Math.PI + .4);
      c2.pose = 'xom'; c2.p.setMood('vui');
    } else if (sp.kind === 'veso') {
      const tray = meshOf(ticketStackGeo(), mat);
      if (sp.who === 'be') {
        tray.position.set(.18, .72, .26);
        s.props.add(tray);
        const kid = this.addPerson(s, { m: 'nam1', age: 'be', f: 0, build: 'gay', ao: 'sot', topC: '#6ec6ff', botC: '#2b3f5c', hat: 'luoitrai', hatC: '#d8342b', scale: .78 }, 'Em bé bán vé số', 0, 0, sp.a);
        kid.p.setMood('vui');
      } else if (sp.who === 'xe') {
        s.props.add(meshOf(wheelchairGeo(), mat));
        tray.position.set(0, .62, .34);
        s.props.add(tray);
        const seller = this.addPerson(s, { m: 'nam6', age: 'lon', f: 0, build: 'gay', ao: 'somi', topC: '#d9e3ea', botC: '#2b3038', hat: 'nonla', scale: .96 }, 'Cô chú bán vé số', 0, -.02, sp.a, -.28);
        seller.pose = 'seat'; seller.p.setMood('vui');
      } else {
        s.props.add(meshOf(stoolGeo(C.red), mat).translateZ(-.18));
        tray.position.set(.2, .68, .26);
        s.props.add(tray);
        const elder = this.addPerson(s, { m: 'nu6', age: 'gia', f: 1, build: 'gay', ao: 'baba', topC: '#8ab19c', botC: '#23262d', hat: 'nonla', scale: .91 }, 'Cụ già bán vé số', 0, -.18, sp.a, -.2);
        elder.pose = 'seat'; elder.p.setMood('vui');
      }
    }

    A.scene.add(s.root);
    this.live.set(sp.id, s);
    this._obsDirty = true;
  }

  drop(s) {
    s.people.forEach(w => w.p.dispose());
    disposeObject3D(s.props, this.A.G.world?.mat);
    s.root.removeFromParent();
    this.live.delete(s.sp.id);
    this._obsDirty = true;
  }

  getObstacles() {
    if (this._obsDirty) {
      const out = [];
      for (const s of this.live.values()) {
        const k = s.sp.kind;
        if (k === 'rong') {
          out.push({ x: s.x, z: s.z, r: 1.1 });
        } else if (k === 'veso') {
          out.push({ x: s.x, z: s.z, r: s.sp.who === 'xe' ? 0.7 : 0.45 });
        } else if (k === 'cuoi') {
          out.push({ x: s.x, z: s.z, r: 0.85 });
          const [cx, cz] = this.put(s, 0, 2.75);
          out.push({ x: cx, z: cz, r: 0.4 });
        }
      }
      this._obs = out;
      this._obsDirty = false;
    }
    return this._obs;
  }

  offer() {
    const G = this.A.G, me = this.A.me;
    if (G.room || G.set || G.ride || G.trip || G.perch) return null;
    for (const s of this.live.values()) {
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      if (d < 4.5) {
        const k = s.sp.kind;
        if (k === 'cauhon' && !this.done.has(s.sp.id)) return { n: 'Vỗ tay chúc phúc cặp đôi', go: () => this.interact(s) };
        if (k === 'cuoi' && !this.done.has(s.sp.id)) return { n: 'Chúc mừng cô dâu chú rể', go: () => this.interact(s) };
        if (k === 'giandoi' && !this.done.has(s.sp.id)) return { n: 'Nói giúp một câu làm hòa', go: () => this.interact(s) };
        if (k === 'cho') return { n: s.sp.act || 'Vuốt ve bé cún', go: () => this.interact(s) };
        if (k === 'rong') return { n: s.sp.act || this.peddlerLabel, go: () => this.interact(s) };
        if (k === 'veso') return { n: 'Mua vé số dạo (10.000đ)', go: () => this.interact(s) };
      }
    }
    return null;
  }

  interact(s) {
    const A = this.A, k = s.sp.kind;
    if (k === 'cauhon') {
      this.done.add(s.sp.id);
      A.me.doll.emote('vo', 'vui');
      s.people[1]?.p.emote('mung', 'vui');
      A.kit().pay(10000, 'Chúc phúc cặp đôi');
      A.audio?.()?.sfx?.('heart');
      A.sound.chime();
      A.toast('Cặp đôi hạnh phúc rạng rỡ! Chúc hai bạn trăm năm hạnh phúc');
      A.bubble(s.people[1], 'Cảm ơn bạn nhiều nha! Mời đám cưới sau nhé!');
    } else if (k === 'cuoi') {
      this.done.add(s.sp.id);
      A.me.doll.emote('anh', 'vui');
      s.people[0]?.p.emote('vay', 'vui');
      s.people[1]?.p.emote('vay', 'vui');
      A.audio?.()?.sfx?.('shutter');
      A.sound.chime();
      A.toast('Bạn chúc mừng cô dâu chú rể — ảnh cưới thêm rạng rỡ!');
      A.bubble(s.people[1], 'Cảm ơn bạn nhé!');
    } else if (k === 'giandoi') {
      this.done.add(s.sp.id);
      s.people[0]?.p.setMood('vui');
      s.people[1]?.p.setMood('vui');
      A.me.doll.emote('noi', 'vui');
      A.audio?.()?.sfx?.('heart');
      A.sound.chime();
      A.bubble(s.people[0], 'Thôi nể bạn nói đỡ, em tha đó!');
      A.toast('Bạn giúp cặp đôi làm hòa!');
    } else if (k === 'cho') {
      A.me.doll.emote('vay', 'vui');
      A.health?.()?.restore(6, 'Vuốt ve cún cưng — tâm trạng vui vẻ (+6% sức khỏe)');
      A.bubble(s.people[0], 'Nó thích bạn lắm kìa!');
      A.audio?.()?.sfx?.('dog');
    } else if (k === 'rong') {
      const K = A.kit();
      const price = s.sp.price || 10000;
      if (K.money < price) { A.toast(`Bạn không đủ ${price.toLocaleString('vi-VN')}đ để mua hàng rong`); return; }
      K.pay(-price, s.sp.payLabel || 'Mua hàng rong');
      const itemId = s.sp.item || this.peddlerItem;
      if (itemId) K.add?.(itemId);
      A.me.doll.emote('chao', 'vui');
      A.health?.()?.restore(18, s.sp.warm || this.peddlerWarm);
      A.bubble(s.people[0], s.sp.thanks || 'Cảm ơn con ủng hộ cô nha! Ngon miệng nghe!');
      A.audio?.()?.sfx?.('coin');
      setTimeout(() => A.audio?.()?.sfx?.('eat'), 180);
    } else if (k === 'veso') {
      const K = A.kit();
      if (K.money < 10000) { A.toast('Bạn không đủ 10.000đ để mua vé số'); return; }
      if (!K.add('veso')) return;
      K.pay(-10000, 'Mua vé số dạo');
      A.me.doll.emote('dua', 'vui');
      s.people[0]?.p.emote('chao', 'vui');
      const thanks = s.sp.who === 'be' ? 'Con cảm ơn anh chị nhiều ạ! Chúc trúng đặc biệt 50 triệu!' : s.sp.who === 'xe' ? 'Cảm ơn bạn ủng hộ! Số này may lắm đó!' : 'Bà cảm ơn con nha! Chúc con chiều nay trúng lớn!';
      A.bubble(s.people[0], thanks);
      A.toast('Đã mua 1 tờ vé số! Chờ 45 giây để xem kết quả (Đặc biệt 50 triệu!)');
      A.audio?.()?.sfx?.('coin');
    }
  }

  tick(dt) {
    const A = this.A, G = A.G, me = A.me;
    if (G.room || G.set) return;
    if ((this.t -= dt) <= 0) {
      this.t = 1.2;
      for (const [id, s] of this.live) {
        if (Math.hypot(s.x - me.x, s.z - me.z) > this.dropDist) this.drop(s);
      }
      if (this.live.size < this.maxLive) {
        const candidates = [];
        for (const sp of this.spots) {
          if (this.live.has(sp.id)) continue;
          const d = Math.hypot(sp.x - me.x, sp.z - me.z);
          if (d < this.showDist) candidates.push([d, sp]);
        }
        candidates.sort((a, b) => a[0] - b[0]);
        for (const [, sp] of candidates) {
          if (this.live.size >= this.maxLive) break;
          this.build(sp);
        }
      }
    }

    for (const s of this.live.values()) {
      s.t += dt;
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      for (const w of s.people) {
        w.p.update(dt, { v: 0, mode: w.pose || '' });
        if ((w.emT -= dt) <= 0) {
          w.emT = 3.5 + Math.random() * 4;
          if (s.sp.kind === 'cauhon' && w === s.people[1]) w.p.emote(pick(['mung', 'vay']), 'vui');
          else if (s.sp.kind === 'cuoi' && w !== s.people[2]) w.p.emote(pick(['anh', 'vay']), 'vui');
          else if (s.sp.kind === 'giandoi' && w === s.people[1]) w.p.emote('noi', this.done.has(s.sp.id) ? 'vui' : 'buon');
          else if (s.sp.kind === 'cho') w.p.emote(pick(['vay', 'vo']), 'vui');
          else if (s.sp.kind === 'rong') w.p.emote(pick(['noi', 'chao']), 'vui');
          else if (s.sp.kind === 'veso') w.p.emote(pick(['vay', 'chao']), 'vui');
        }
      }
      if (s.flash) {
        if ((s.flashT -= dt) <= 0) {
          s.flashT = 3.8 + Math.random() * 2.5;
          s.flash.material.opacity = 1;
          if (d < 22) A.sound.blip(2200, 0, .035, 'square', .03);
        } else if (s.flash.material.opacity > 0) {
          s.flash.material.opacity = Math.max(0, s.flash.material.opacity - dt * 6);
        }
      }
      if (s.dogs.length) {
        const bx = Math.sin(s.t * .9) * 1.45, bz = 1.2 + Math.cos(s.t * .9) * .8;
        if (s.ball) s.ball.position.set(bx, .13 + Math.abs(Math.sin(s.t * 3.5)) * .16, bz);
        for (const dog of s.dogs) {
          const ang = s.t * dog.speed + dog.phase;
          const x = bx * .45 + Math.cos(ang) * dog.rad * .72;
          const z = .9 + Math.sin(ang) * dog.rad * .68;
          const dx = -Math.sin(ang) * dog.rad * .72, dz = Math.cos(ang) * dog.rad * .68;
          dog.root.position.set(x, Math.abs(Math.sin(s.t * 9 + dog.phase)) * .06, z);
          dog.root.rotation.y = Math.atan2(dx, dz);
          dog.tail.rotation.z = Math.sin(s.t * 16 + dog.phase) * .55;
          dog.legs.forEach((l, li) => { l.rotation.x = Math.sin(s.t * 12 + dog.phase + (li % 2 ? Math.PI : 0)) * .45; });
        }
      }
      if (d < 18 && (s.nextSay -= dt) <= 0) {
        s.nextSay = 6 + Math.random() * 6;
        const pair = pick(s.sp.lines || this.lines[s.sp.kind] || [['Xin chào!', 'Chào bạn!']]);
        if (s.people[0]) A.bubble(s.people[0], pair[0]);
        if (s.people[1]) setTimeout(() => this.live.has(s.sp.id) && A.bubble(s.people[1], pair[1]), 2200);
      }
    }
  }
}

// ---------- Vietnamese traffic signs & 6 mobile vendor pushcarts ----------
const texCache = new Map();
export const SIGN_KINDS = ['toc40', 'toc50', 'cam_do', 'cam_di', 'truong', 'stop', 're_phai'];
export const VENDOR_TYPES = [
  { id: 'caphe', label: 'CÀ PHÊ MANG ĐI', body: '#6b4226', awning: '#2f6f4e', accent: '#f5d08a', item: 'cafe', price: 25000, hp: 35 },
  { id: 'banhmi', label: 'BÁNH MÌ NÓNG', body: '#e5a91a', awning: '#c8231c', accent: '#fff3da', item: 'banhmi', price: 25000, hp: 48 },
  { id: 'bunthit', label: 'BÚN THỊT NƯỚNG', body: '#d85028', awning: '#1f7a6a', accent: '#fff6e0', item: 'banhmi', price: 35000, hp: 58 },
  { id: 'bap', label: 'BẮP NƯỚNG · LUỘC', body: '#7c5333', awning: '#d98a1f', accent: '#ffd23f', item: 'khoainuong', price: 20000, hp: 40 },
  { id: 'traicay', label: 'TRÁI CÂY TƯƠI', body: '#3f8f4e', awning: '#f0567d', accent: '#ffb703', item: 'duahau', price: 35000, hp: 42 },
  { id: 'raucu', label: 'RAU CỦ SẠCH', body: '#2f7a44', awning: '#52b788', accent: '#e9c46a', item: 'duahau', price: 25000, hp: 30 },
];

const MAT = {};
const mat = (c, rough = .7, metal = .05) => {
  const k = `${c}_${rough}_${metal}`;
  return MAT[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
};
const GLASS_MAT = new THREE.MeshStandardMaterial({ color: '#cce6f0', transparent: true, opacity: .45, roughness: .15, metalness: .1 });
const METAL_MAT = mat('#9aa2aa', .35, .7);
const WHEEL_MAT = mat('#222428', .85, .05);

function makeSignTex(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  if (kind === 'cam_di') {
    g.fillStyle = '#d8231c'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.fillRect(22, 52, 84, 24);
  } else if (kind === 'cam_do') {
    g.fillStyle = '#1859b0'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.strokeStyle = '#d8231c'; g.lineWidth = 14; g.stroke();
    g.beginPath(); g.moveTo(28, 28); g.lineTo(100, 100); g.moveTo(100, 28); g.lineTo(28, 100); g.stroke();
  } else if (kind === 'toc40' || kind === 'toc50') {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.strokeStyle = '#d8231c'; g.lineWidth = 13; g.stroke();
    g.fillStyle = '#17181a'; g.font = 'bold 52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(kind === 'toc40' ? '40' : '50', 64, 68);
  } else if (kind === 'truong') {
    g.beginPath(); g.moveTo(64, 10); g.lineTo(118, 110); g.lineTo(10, 110); g.closePath();
    g.fillStyle = '#ffd23f'; g.fill(); g.strokeStyle = '#d8231c'; g.lineWidth = 12; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#17181a'; g.beginPath(); g.arc(54, 64, 8, 0, 7); g.arc(76, 68, 7, 0, 7); g.fill();
    g.fillRect(49, 73, 10, 20); g.fillRect(72, 76, 8, 17);
  } else if (kind === 'stop') {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); }
    g.closePath(); g.fillStyle = '#d8231c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 31px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 64, 66);
  } else {
    g.fillStyle = '#1859b0'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(46, 94); g.lineTo(46, 48); g.lineTo(86, 48); g.moveTo(72, 34); g.lineTo(88, 48); g.lineTo(72, 62); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.userData = { shared: true };
  texCache.set(kind, t);
  return t;
}

export function makeSignMesh(kind) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.032, .036, 2.5, 8), METAL_MAT);
  pole.position.y = 1.25; pole.castShadow = true; g.add(pole);
  const geo = kind === 'truong' ? new THREE.PlaneGeometry(.76, .76) : new THREE.CircleGeometry(.36, 20);
  const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: makeSignTex(kind), transparent: true, side: THREE.DoubleSide }));
  face.position.set(0, 2.38, .04); g.add(face);
  const back = new THREE.Mesh(new THREE.CircleGeometry(.34, 16), METAL_MAT);
  back.position.set(0, 2.38, -.01); g.add(back);
  return g;
}

function makeVendorLabel(text, bg, fg = '#fff') {
  const k = `lbl_${text}_${bg}`;
  if (!texCache.has(k)) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = '#fff6df'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56);
    g.fillStyle = fg; g.font = 'bold 28px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(text).width; if (w > 232) g.font = `bold ${Math.floor(28 * 232 / w)}px system-ui, sans-serif`; g.fillText(text, 128, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(k, t);
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(1.18, .28), new THREE.MeshBasicMaterial({ map: texCache.get(k), side: THREE.DoubleSide }));
}

export function makeCartMesh(typeId, customLabel = '') {
  const spec = VENDOR_TYPES.find(t => t.id === typeId) || VENDOR_TYPES[0];
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, .82, .68), mat(spec.body, .55, .1));
  base.position.y = .62; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.34, .06, .76), METAL_MAT);
  counter.position.y = 1.04; counter.castShadow = true; g.add(counter);
  for (const sx of [-.52, .52]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .08, 12).rotateZ(Math.PI / 2), WHEEL_MAT);
    w.position.set(sx, .22, 0); g.add(w);
  }
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .22, 6), METAL_MAT);
  stand.position.set(0, .11, .24); g.add(stand);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .52), METAL_MAT);
  handle.position.set(.74, .98, 0); g.add(handle);
  if (typeId === 'caphe' || typeId === 'banhmi' || typeId === 'bunthit') {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.12, .56, .52), GLASS_MAT);
    glass.position.set(0, 1.35, -.02); g.add(glass);
  }
  for (const sx of [-.58, .58]) for (const sz of [-.3, .3]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1.05, 6), METAL_MAT);
    p.position.set(sx, 1.56, sz); g.add(p);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, .08, 1.0), mat(spec.awning, .75, .02));
  roof.position.set(0, 2.08, .04); roof.rotation.x = .08; roof.castShadow = true; g.add(roof);
  const sign = makeVendorLabel(customLabel || spec.label, spec.awning);
  sign.position.set(0, 2.02, .55); g.add(sign);

  if (typeId === 'caphe') {
    for (let i = 0; i < 4; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(.045, .035, .11, 8), mat(i % 2 ? '#fffaf0' : '#f29a1c'));
      cup.position.set(-.36 + i * .22, 1.13, .1); g.add(cup);
    }
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .26, 12), METAL_MAT);
    urn.position.set(.38, 1.2, -.05); g.add(urn);
  } else if (typeId === 'banhmi') {
    for (let i = 0; i < 6; i++) {
      const loaf = new THREE.Mesh(new THREE.SphereGeometry(.065, 8, 6).scale(1.9, .72, .8), mat('#d99544'));
      loaf.position.set(-.38 + (i % 3) * .32, 1.15 + Math.floor(i / 3) * .11, -.04); g.add(loaf);
    }
  } else if (typeId === 'bunthit') {
    const grill = new THREE.Mesh(new THREE.BoxGeometry(.54, .18, .32), mat('#2d3138', .6, .4));
    grill.position.set(-.28, 1.14, 0); g.add(grill);
    const coal = new THREE.Mesh(new THREE.BoxGeometry(.46, .04, .22), new THREE.MeshBasicMaterial({ color: '#ff5d1a' }));
    coal.position.set(-.28, 1.24, 0); g.add(coal);
    for (const sx of [-.75, .75]) {
      const stool = new THREE.Mesh(new THREE.BoxGeometry(.28, .32, .28), mat('#1f9d63'));
      stool.position.set(sx, .16, .62); g.add(stool);
    }
  } else if (typeId === 'bap') {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .2, .34, 14), METAL_MAT);
    pot.position.set(-.22, 1.22, 0); g.add(pot);
    for (let i = 0; i < 5; i++) {
      const cob = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .22, 7).rotateZ(Math.PI / 2), mat('#ffd23f'));
      cob.position.set(.26, 1.12 + (i % 2) * .06, -.16 + Math.floor(i / 2) * .14); g.add(cob);
    }
  } else if (typeId === 'traicay') {
    const cols = ['#e63946', '#ff9f1c', '#2a9d8f', '#f4d35e', '#d62828', '#8338ec'];
    for (let i = 0; i < 10; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat(cols[i % cols.length], .45));
      f.position.set(-.45 + (i % 5) * .22, 1.15 + Math.floor(i / 5) * .14, (i % 2 ? .08 : -.08)); g.add(f);
    }
  } else if (typeId === 'raucu') {
    const cols = ['#2d6a4f', '#52b788', '#e76f51', '#f4a261', '#74c69d'];
    for (let i = 0; i < 5; i++) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(.22, .16, .42), mat('#b08968'));
      crate.position.set(-.46 + i * .23, 1.14, 0); g.add(crate);
      const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(.11, 0), mat(cols[i % cols.length]));
      veg.position.set(-.46 + i * .23, 1.24, 0); g.add(veg);
    }
  }
  return g;
}

/**
 * Reusable Vietnamese Street Life manager: vendor carts, traffic signs, rush hours.
 * Supports both dynamic road-cell population (Vũng Tàu) and explicit curated spots (Đà Lạt / new cities).
 */
export class VietnameseStreetLife {
  constructor(A, opts = {}) {
    this.A = A;
    this.root = new THREE.Group();
    this.root.name = opts.name || 'vn-street-life';
    A.scene.add(this.root);
    this.carts = new Map();
    this.signs = new Map();
    this.cartSpots = opts.cartSpots || null;
    this.hotspots = opts.hotspots || [];
    this.peakStreetsRe = opts.peakStreetsRe || null;
    this.peakLabel = opts.peakLabel || 'Cuối tuần đông xe';
    this.schoolRe = opts.schoolRe || /Trường|Đại học|Lê Lợi|Trần Phú/i;
    this.isDry = opts.isDry || ((x, z) => (A.G.world?.inWater ? !A.G.world.inWater(x, z) : (A.G.world?.height?.(x, z) ?? 1) >= .6));
    this.heightAt = opts.heightAt || ((x, z) => A.G.world?.top?.(x, z) ?? A.G.world?.height?.(x, z) ?? 0);
    const isPhone = A.G?.device === 'phone';
    this.maxCarts = opts.maxCarts ?? (isPhone ? 2 : 3); // few, each on a real pavement and each with its seller
    this.maxSigns = opts.maxSigns ?? 4;
    this.tk = 0;
    this.lastX = 1e9;
    this.lastZ = 1e9;
    this.again = 0;
    this.status = '';
    this.jamMult = 1;
    this.sellers = new Map(); // place -> the person who sells there
  }

  // ---------- where things may stand ----------
  paved(r) { return r.sw ?? (r.w >= 6 ? 1.45 : .95); } // width of the pavement; the same numbers as the drawing in locality-world.js
  onPavement(x, z, rad, r) { // really on the pavement: not on any carriageway, not in a wall, pole or the water
    const W = this.A.G.world;
    return this.isDry(x, z) && !W.lane(x, z, rad) && (r.sw === undefined || W.code(x, z) === 2) && !W.resolve({ x, z }, rad);
  }
  // a cart beside point i of road r, on side e (1 = right of the way the road is drawn); null where there is no room
  pitch(r, i, e) {
    const W = this.A.G.world, sw = this.paved(r), p = r.fine[i], q = r.fine[i + 1] || r.fine[i - 1]; if (sw < 1.4 || !p || !q) return null;
    const f = r.fine[i + 1] ? 1 : -1, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / l * f, tz = (q[1] - p[1]) / l * f, nx = -tz * e, nz = tx * e, half = Math.max(2.2, r.w / 2), off = half + Math.min(Math.max(.9, sw * .5), 1.5), x = p[0] + nx * off, z = p[1] + nz * off;
    if (W.nearCross(x, z, r.w / 2 + 8)) return null; for (const d of [-.7, 0, .7]) if (!this.onPavement(x + tx * d, z + tz * d, .42, r)) return null; const a = Math.atan2(-nx, -nz); // the front looks at the street
    for (const [b, c] of sw >= 2.4 ? [[.95, 0], [0, 1.25], [0, -1.25]] : [[0, 1.25], [0, -1.25]]) { const sx = x + nx * b + tx * c, sz = z + nz * b + tz * c; if (this.onPavement(sx, sz, .3, r)) return { x, z, a, seller: { x: sx, z: sz, a: b ? a : a + (Math.sin(a - Math.atan2(tx, tz)) * c > 0 ? .5 : -.5) } }; }
    return null;
  }
  beside(x, z, far = 90) { // the best pitch near a wished place
    const W = this.A.G.world, L = []; for (const dx of [-60, 0, 60]) for (const dz of [-60, 0, 60]) for (const q of this.roadsAt(x + dx, z + dz)) if (!L.includes(q)) L.push(q);
    let best = null, bd = far; for (const [r, i] of L) { const A = r.fine[i], B = r.fine[i + 1]; if (!B || !this.street(r)) continue; const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(l / 5)); for (let k = 0; k < n; k++) { const P = [A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n], d = Math.hypot(P[0] - x, P[1] - z); if (d >= bd) continue; for (const e of [1, -1]) { const s = this.pitch({ w: r.w, sw: r.sw, fine: [P, B] }, 0, e); if (s) { best = s; bd = d; break; } } } } return best;
  }
  roadsAt(x, z) { const W = this.A.G.world; return W.roadAt.get(W.roadKey ? W.roadKey(x, z) : W.ck(x, z)) || []; }
  street(r) { return /^(trunk|primary|secondary|tertiary|unclassified|residential)$/.test(r.k) && r.w >= 5; }

  // ---------- the plan for the whole city, made once ----------
  plan() {
    const W = this.A.G.world; this.plots = []; this.posts = []; const apart = (L, x, z, d, k) => !L.some(o => (!k || o.kind === k) && Math.hypot(o.x - x, o.z - z) < d);
    if (this.cartSpots) for (const [i, sp] of this.cartSpots.entries()) { const s = this.beside(sp.x, sp.z); if (s && apart(this.plots, s.x, s.z, 60)) this.plots.push({ ...s, id: sp.id || `c_${i}`, type: sp.type, label: sp.label, item: sp.item, price: sp.price }); }
    const post = (r, i, e, kind, turn) => { // e: side of the road, turn: seen by those who go the way the road is drawn (1) or against it (-1)
      const p = r.fine[i], q = r.fine[i + 1] || r.fine[i - 1], f = r.fine[i + 1] ? 1 : -1; if (!p || !q) return; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / l * f, tz = (q[1] - p[1]) / l * f, off = Math.max(2.2, r.w / 2) + .5, x = p[0] - tz * e * off, z = p[1] + tx * e * off; if (W.lane(x, z, .3) || !this.isDry(x, z) || !apart(this.posts, x, z, 90) || !apart(this.posts, x, z, 380, kind)) return; this.posts.push({ x, z, kind, a: Math.atan2(tx, tz) + (turn > 0 ? Math.PI : 0) }); };
    for (const p of (this.A.places || []).filter(p => p.school || /^(Trường|Đại học|Cao đẳng)/.test(p.n || ''))) { const n = W.nearestRoad(p.rx ?? p.x, p.rz ?? p.z); if (!n || n.d > 90) continue; let b = null, bd = 70; for (const [r, i] of this.roadsAt(n.x, n.z)) { if (!this.street(r)) continue; const q = r.fine[i], d = Math.hypot(q[0] - n.x, q[1] - n.z); if (d > 22 && d < bd) { const m = r.fine[i + 1]; if (!m) continue; bd = d; b = [r, i, (m[0] - q[0]) * (n.x - q[0]) + (m[1] - q[1]) * (n.z - q[1]) > 0 || r.o ? 1 : -1]; } } if (b) post(b[0], b[1], b[2], 'truong', b[2]); } // some way before the gate
    for (const r of W.roads) { if (!this.street(r) || !r.fine || r.fine.length < 2) continue; const P = r.fine, main = /^(trunk|primary|secondary|tertiary)$/.test(r.k), lim = limitOf(r);
      if (r.o && main && r.n) { const i = P.length - 1, e = P[i]; if (W.nearCross(e[0], e[1], 9) && !W.roads.some(q => q !== r && q.n === r.n && q.fine?.length && Math.hypot(q.fine[0][0] - e[0], q.fine[0][1] - e[1]) < 14)) post(r, i, -1, 'cam_di', -1); } // the wrong end of a one-way street
      if (main && (lim === 40 || lim === 50)) { let s = 0, next = 45; for (let i = 1; i < P.length - 1; i++) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s < next || W.nearCross(P[i][0], P[i][1], r.w / 2 + 8)) continue; post(r, i, 1, 'toc' + lim, 1); if (!r.o) post(r, i, -1, 'toc' + lim, -1); next = s + 400; } } } // what the street really allows (speed.js)
  }

  getObstacles() { return this._obs ||= [...this.carts.values()].map(o => ({ x: o.x, z: o.z, r: .7 })); }

  // ---------- sellers ----------
  hire(key, s, label) {
    const C = this.A.G.crowd; if (!C?.put) return; const h = hash(s.x, s.z), f = h < .68 ? 1 : 0, look = { m: f ? pick(['nu3', 'nu4', 'nu6']) : pick(['nam2', 'nam4', 'nam6']), age: h % .2 < .07 ? 'gia' : 'lon', f, build: pick(['vua', 'map', 'gay']), ao: f ? 'baba' : 'somi', topC: pick(['#4d9078', '#8a5a9c', '#c06a4a', '#456fa3']), botC: '#23262d', hat: 'nonla', scale: .95 };
    const w = C.put(look, `${f ? 'Cô' : 'Chú'} bán hàng`, s.x, s.z, { local: 'ban', state: 'stay', keep: 1, a: s.a, sells: label }); w.p.root.rotation.y = s.a; w.p.setMood?.('vui'); this.sellers.set(key, { w, x: s.x, z: s.z, s, label });
  }
  fire(key) { const q = this.sellers.get(key), L = this.A.G.crowd?.list; this.sellers.delete(key); const i = L ? L.indexOf(q?.w) : -1; if (i >= 0) { L.splice(i, 1); q.w.p.dispose(); } }

  offer() {
    const G = this.A.G, me = this.A.me;
    if (G.room || G.set || G.ride || G.trip || G.perch) return null;
    for (const o of this.carts.values()) {
      if (Math.hypot(o.x - me.x, o.z - me.z) < 3.6) {
        const spec = VENDOR_TYPES.find(t => t.id === o.type) || VENDOR_TYPES[0];
        const price = o.price || spec.price || 20000;
        return {
          n: `Mua tại ${o.label} (${price.toLocaleString('vi-VN')}đ)`,
          go: () => this.buyCart(o, spec, price),
        };
      }
    }
    return null;
  }

  buyCart(o, spec, price) {
    const A = this.A, K = A.kit?.();
    if (!K) return;
    if (K.money < price) { A.toast(`Bạn không đủ ${price.toLocaleString('vi-VN')}đ`); return; }
    K.pay(-price, `Mua ${o.label.toLowerCase()}`);
    if (o.item || spec.item) K.add?.(o.item || spec.item);
    A.health?.()?.restore(spec.hp || 35, `Thưởng thức ${o.label.toLowerCase()} (+${spec.hp || 35}% SK)`);
    A.me.doll?.emote?.('an', 'vui');
    A.audio?.()?.sfx?.('coin');
    setTimeout(() => A.audio?.()?.sfx?.('eat'), 180);
  }

  populate(cx, cz) {
    const W = this.A.G.world, G = this.A.G; if (!W?.roadAt || !G.crowd) return; if (!this.plots) this.plan(); const D = o => Math.hypot(o.x - cx, o.z - cz), clear = (x, z, d) => ![...this.carts.values()].some(o => Math.hypot(o.x - x, o.z - z) < d), stands = [...(W.chunks?.values?.() || [])].flatMap(c => c.drinkStalls || []);
    for (const [k, o] of this.carts) if (D(o) > 125) { disposeObject3D(o.m); this.root.remove(o.m); this.carts.delete(k); this.fire(k); this._obs = null; }
    const add = s => { const spec = VENDOR_TYPES.find(t => t.id === s.type) || VENDOR_TYPES[Math.floor(hash(s.x, s.z) * VENDOR_TYPES.length) % VENDOR_TYPES.length], m = makeCartMesh(spec.id, s.label || ''), up = this.A.G.world.nearestRoad(s.x, s.z)?.r.sw === undefined ? .1 : 0, label = s.label || spec.label; m.position.set(s.x, this.heightAt(s.x, s.z) + up, s.z); m.rotation.y = s.a; this.root.add(m); this.carts.set(s.id, { x: s.x, z: s.z, r: .7, m, type: spec.id, label, item: s.item || spec.item, price: s.price || spec.price, pitch: s }); this.hire(s.id, s.seller, label); this._obs = null; };
    if (this.cartSpots) { for (const s of this.plots.filter(s => D(s) < 105 && !this.carts.has(s.id)).sort((a, b) => D(a) - D(b))) if (this.carts.size < this.maxCarts) add(s); }
    else if (this.carts.size < this.maxCarts) { // in a city without chosen places: one here and there, always at the same spot
      const L = []; for (const dx of [-90, 0, 90]) for (const dz of [-90, 0, 90]) for (const q of this.roadsAt(cx + dx, cz + dz)) if (!L.includes(q)) L.push(q);
      for (const [r, i] of L) { const p = r.fine[i]; if (!this.street(r) || this.paved(r) < 1.8 || this.carts.size >= this.maxCarts || Math.hypot(p[0] - cx, p[1] - cz) > 105 || hash(Math.round(p[0]), Math.round(p[1])) < .9 || !clear(p[0], p[1], 75) || stands.some(q => Math.hypot(q[0] - p[0], q[2] - p[1]) < 45)) continue; const s = this.pitch(r, i, hash(p[1], p[0]) > .5 ? 1 : -1); if (s) add({ ...s, id: `c_${Math.round(s.x)}_${Math.round(s.z)}` }); } }
    // the drinks stalls on the pavement belong to the houses; somebody serves there too, when one is near enough to see it
    const near = stands.map(q => ({ x: q[0], z: q[2], a: q[3], id: `q_${Math.round(q[0])}_${Math.round(q[2])}` })).filter(q => D(q) < 62).sort((a, b) => D(a) - D(b)).slice(0, 2); for (const k of this.sellers.keys()) if (k[0] === 'q' && !near.some(q => q.id === k)) { const o = this.sellers.get(k); if (D(o) > 75 || near.length > 1) this.fire(k); }
    for (const q of near) if (!this.sellers.has(q.id)) { const s = Math.sin(q.a), c = Math.cos(q.a); for (const [f, e] of [[-.95, 0], [0, 1.25], [0, -1.25]]) { const x = q.x + s * f + c * e, z = q.z + c * f - s * e; if (W.lane(x, z, .3) || W.resolve({ x, z }, .26)) continue; this.hire(q.id, { x, z, a: q.a }, 'nước'); break; } }
    for (const [k, o] of this.signs) if (D(o) > 130) { disposeObject3D(o.m); this.root.remove(o.m); this.signs.delete(k); }
    for (const s of this.posts.filter(s => D(s) < 115).sort((a, b) => D(a) - D(b)).slice(0, this.maxSigns)) { const k = `s_${Math.round(s.x)}_${Math.round(s.z)}`; if (this.signs.has(k) || this.signs.size >= this.maxSigns) continue; const m = makeSignMesh(s.kind); m.position.set(s.x, this.heightAt(s.x, s.z), s.z); m.rotation.y = s.a; this.root.add(m); this.signs.set(k, { x: s.x, z: s.z, r: .2, m, kind: s.kind }); }
    G.crowd.obstacles = [...this.carts.values(), ...this.signs.values()].map(o => ({ x: o.x, z: o.z, r: o.r }));
  }

  updateJam(cx, cz) {
    const G = this.A.G, W = G.world, C = G.crowd;
    if (!W) return;
    const t = gameTime(), h = t.h, dow = (t.day || 0) % 7;
    const isWeekend = dow === 5 || dow === 6;
    const road = W.nearestRoad?.(cx, cz);
    const rName = road?.r?.n || road?.name || '';
    let mult = 1, rush = (h >= 6.5 && h < 8.5) || (h >= 16.5 && h < 19.0), label = '', wantStudents = false;

    if (isWeekend && this.peakStreetsRe?.test(rName) && ((h >= 8 && h < 11) || (h >= 15.5 && h < 19.5))) {
      mult = 1.55; rush = true; label = `${this.peakLabel} (${rName})`;
    } else {
      for (const H of this.hotspots) {
        if (H.re.test(rName) && H.hrs.some(([a, b]) => h >= a && h < b)) {
          mult = Math.max(mult, H.mult);
          rush = true;
          label = `Giờ cao điểm: ${H.n}`;
          if (H.students) wantStudents = true;
        }
      }
    }
    this.jamMult = mult;
    this.status = label;
    if (C) {
      C.rush = rush;
      C.busy = mult;
      if (wantStudents && C.list && C.locals && C.list.length - C.locals.size < (C.n || 16) + 6 && Math.random() < .25 && C.addWalker) {
        const look = studentLook();
        C.addWalker(cx, cz, this.A.cam, false);
        const last = C.list.at(-1);
        if (last && !last.local) { last.look = look; last.p?.setLook?.(look); }
      }
    }
  }

  tick(dt) {
    if (this.A.G.room || this.A.G.perch) return;
    this.tk -= dt;
    if (this.tk > 0) return;
    this.tk = 1.1;
    const o = this.A.G.ride || this.A.me;
    for (const [k, q] of this.sellers) if (!this.A.G.crowd?.list.includes(q.w)) { this.sellers.delete(k); this.hire(k, q.s, q.label); } // everybody was cleared away: back to work
    if (Math.hypot(o.x - this.lastX, o.z - this.lastZ) > 22 || (this.again -= 1.1) <= 0) {
      this.lastX = o.x; this.lastZ = o.z; this.again = 6;
      this.populate(o.x, o.z);
    }
    this.updateJam(o.x, o.z);
  }
}
