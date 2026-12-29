// Everyday slice-of-life vignettes around Vũng Tàu:
// - Beach marriage proposal (cầu hôn trên biển)
// - Wedding photoshoot with floral arch & photographer flash (chụp ảnh cưới)
// - Couple pouting & making up (giận dỗi)
// - Dogs playing in the parks with their owners (chó chơi ở công viên)
// - Street peddlers with seated vendor & customers on plastic stools (bán hàng rong)
import * as THREE from 'three';
import { Geo, at, rgb } from './geo.js';
import { Person } from './person.js';

const pick = a => a[Math.random() * a.length | 0];
const SHOW = 135, DROP = 165;
const C = Object.fromEntries(Object.entries({
  ink: '#22262e', wood: '#9c6b3d', woodD: '#6c4724', white: '#fffbf2', cream: '#f7efd8',
  red: '#d8342b', pink: '#f07898', pinkL: '#ffc6d6', gold: '#ffc93c', green: '#3f8f4f',
  blue: '#226cb5', sky: '#7fc1ea', orange: '#f2892b', bamboo: '#d4b26a', fur1: '#d99a4e',
  fur2: '#7a4f2d', fur3: '#f2ece0', steel: '#99a3ad',
}).map(([k, v]) => [k, rgb(v)]));

const ball = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
const rod = (r, l, n = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function stoolGeo(col) {
  const g = new Geo();
  g.add(box(.28, .035, .28), at(0, .31, 0), col);
  for (const sx of [-.11, .11]) for (const sz of [-.11, .11]) {
    g.add(rod(.016, .31, 6), at(sx, .155, sz, sz * .25, 0, -sx * .25), col);
  }
  return g;
}

function benchGeo() {
  const g = new Geo();
  g.add(box(1.5, .06, .42), at(0, .44, 0), C.wood);
  g.add(box(1.5, .28, .05), at(0, .72, -.2, -.16), C.wood);
  for (const sx of [-.6, .6]) {
    g.add(box(.06, .44, .38), at(sx, .22, 0), C.ink);
    g.add(box(.06, .36, .06), at(sx, .66, -.18, -.16), C.ink);
  }
  return g;
}

function archGeo() {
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

function peddlerGeo() {
  const g = new Geo();
  // Traditional bamboo carrying pole (đòn gánh) + 2 woven baskets (gánh hàng)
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
  // Low plastic table + thermos + bowls
  g.add(box(.62, .035, .44), at(0, .38, .55), C.blue);
  for (const sx of [-.26, .26]) for (const sz of [.38, .72]) g.add(rod(.015, .38, 6), at(sx, .19, sz), C.blue);
  g.add(rod(.06, .22, 10), at(-.18, .51, .52), C.red);
  g.add(new THREE.CylinderGeometry(.08, .055, .06, 12), at(.1, .43, .55), C.white);
  g.add(new THREE.CylinderGeometry(.065, .05, .055, 12), at(.2, .43, .62), C.cream);
  return g;
}

function ticketStackGeo() {
  const g = new Geo();
  // Small wooden/plastic tray + colorful lottery ticket fan
  g.add(box(.28, .025, .18), at(0, 0, 0), C.wood);
  for (let i = 0; i < 4; i++) {
    g.add(box(.11, .012, .16), at(-.06 + i * .038, .018 + i * .004, 0, 0, (i - 1.5) * .16), i % 2 ? C.red : C.gold);
  }
  return g;
}

function wheelchairGeo() {
  const g = new Geo();
  // Seat & backrest
  g.add(box(.46, .05, .44), at(0, .46, 0), C.ink);
  g.add(box(.46, .38, .04), at(0, .68, -.2, -.08), C.blue);
  // Armrests & footrest
  for (const s of [-1, 1]) {
    g.add(box(.04, .03, .36), at(s * .25, .64, -.02), C.ink);
    g.add(rod(.015, .18, 6), at(s * .25, .55, -.18), C.steel);
    g.add(rod(.015, .18, 6), at(s * .25, .55, .14), C.steel);
    // Large rear drive wheel + rim
    g.add(new THREE.TorusGeometry(.27, .028, 7, 18).rotateY(Math.PI / 2), at(s * .29, .28, -.06), C.ink);
    g.add(new THREE.TorusGeometry(.21, .012, 6, 16).rotateY(Math.PI / 2), at(s * .31, .28, -.06), C.steel);
    // Small front caster wheel
    g.add(new THREE.TorusGeometry(.085, .02, 6, 12).rotateY(Math.PI / 2), at(s * .21, .09, .24), C.ink);
    // Push handle behind backrest
    g.add(rod(.016, .28, 6), at(s * .21, .82, -.24, -.45), C.steel);
  }
  g.add(box(.4, .025, .14), at(0, .14, .32), C.ink);
  return g;
}

function makeDog(furCol, earCol, scale = 1) {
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

function makeMat(G) {
  return G.world?.mat || new THREE.MeshLambertMaterial({ vertexColors: true });
}

function meshOf(geo, mat) {
  const m = new THREE.Mesh(geo.build ? geo.build() : geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

const SPOTS = [
  // Cầu hôn trên biển
  { id: 'cauhon-sau', kind: 'cauhon', n: 'Cầu hôn trên biển Bãi Sau', x: 2472, z: -118, a: -1.1 },
  { id: 'cauhon-truoc', kind: 'cauhon', n: 'Cầu hôn hoàng hôn Bãi Trước', x: -40, z: 148, a: -1.5 },
  // Chụp ảnh cưới
  { id: 'cuoi-np', kind: 'cuoi', n: 'Chụp ảnh cưới Mũi Nghinh Phong', x: 1188, z: 2224, a: .35 },
  { id: 'cuoi-truoc', kind: 'cuoi', n: 'Chụp ảnh cưới Công viên Bãi Trước', x: -52, z: 228, a: -1.2 },
  // Giận dỗi
  { id: 'doi-truoc', kind: 'giandoi', n: 'Cặp đôi giận dỗi Bãi Trước', x: -62, z: 178, a: -1.55 },
  { id: 'doi-sau', kind: 'giandoi', n: 'Cặp đôi giận dỗi Tam Thắng', x: 2446, z: -86, a: .9 },
  // Chó chơi ở công viên
  { id: 'cho-truoc', kind: 'cho', n: 'Đàn cún chơi Công viên Bãi Trước', x: -66, z: 248, a: -.4 },
  { id: 'cho-sau', kind: 'cho', n: 'Đàn cún chơi Công viên Bãi Sau', x: 2146, z: 290, a: .94 },
  { id: 'cho-tt', kind: 'cho', n: 'Đàn cún chơi gần Tam Thắng', x: 2582, z: -332, a: .94 },
  // Bán hàng rong (người bán + khách ngồi ghế nhựa bên cạnh)
  { id: 'rong-truoc', kind: 'rong', n: 'Gánh hàng rong Bãi Trước', x: -36, z: 128, a: -1.55 },
  { id: 'rong-sau', kind: 'rong', n: 'Gánh hàng rong Thùy Vân', x: 2426, z: -72, a: .92 },
  { id: 'rong-cho', kind: 'rong', n: 'Gánh hàng rong gần Chợ', x: 1166, z: -356, a: .4 },
  // Bán vé số dạo (em bé, cụ già, người khuyết tật đi xe lăn)
  { id: 'veso-be-truoc', kind: 'veso', who: 'be', n: 'Em bé bán vé số Bãi Trước', x: -46, z: 112, a: -1.2 },
  { id: 'veso-gia-sau', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Thùy Vân', x: 2456, z: -102, a: .85 },
  { id: 'veso-xe-cho', kind: 'veso', who: 'xe', n: 'Cô chú bán vé số (xe lăn) gần Chợ', x: 1152, z: -338, a: .3 },
  { id: 'veso-gia-np', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Mũi Nghinh Phong', x: 1172, z: 2212, a: .2 },
];

const LINES = {
  cauhon: [
    ['Anh run quá... Làm vợ anh nha!', 'Trời ơi! Em đồng ý! Em đồng ý!'],
    ['Biển làm chứng, anh thương em cả đời!', 'Chụp hình giùm tụi em với nha!'],
    ['Anh giấu nhẫn trong túi nãy giờ đó!', 'Đẹp quá trời, anh mua ở đâu vậy?'],
  ],
  cuoi: [
    ['Cô dâu nghiêng mặt qua trái chút nha!', 'Nắng này đẹp xỉu, giữ nụ cười ba giây!'],
    ['Chú rể nhìn cô dâu đừng nhìn máy nha!', 'Một, hai, ba… tách!'],
    ['Gió biển thổi bay voan đẹp quá trời!', 'Mỏi má chưa em? Còn mười tám tấm nữa thôi!'],
  ],
  giandoi: [
    ['Thôi mà, anh sai rồi, đừng dỗi nữa!', 'Không thèm! Anh trễ tận nửa tiếng!'],
    ['Mua bánh khọt với ly trà sữa chuộc lỗi nha?', '…Phải thêm tôm đầy ắp mới tha.'],
    ['Đừng khoanh tay nữa, biển đẹp lắm kìa!', 'Biển đẹp chứ anh đâu có đẹp… mà thôi kệ.'],
  ],
  cho: [
    ['Đừng chạy xa quá nha Mít!', 'Gâu gâu!'],
    ['Bông ơi, đem trái banh lại đây!', 'Khôn ghê, ngoắc đuôi liền kìa!'],
    ['Sáng nào cũng ra công viên chạy mới chịu.', 'Cưng quá trời luôn!'],
  ],
  rong: [
    ['Cho con một phần với thêm chén nước mắm nha cô!', 'Có liền con ơi, ngồi ghế nhựa đi con.'],
    ['Bữa nay bán đắt không cô?', 'Cũng lai rai con, khách biển cuối tuần đông lắm.'],
    ['Ngồi đây hóng gió ăn vặt là hết sảy!', 'Thêm ly trà đá miễn phí nha con!'],
  ],
  veso: [
    ['Cô chú anh chị mua ủng hộ con tờ vé số chiều xổ nha!', 'Số đẹp hôm nay may mắn lắm ạ!'],
    ['Vé số đây, mua một tờ lấy hên nha con!', 'Biết đâu chiều nay trúng đặc biệt 50 triệu!'],
    ['Anh chị lựa số đẹp đi, mười ngàn một tờ thôi ạ.', 'Cảm ơn nhiều, chúc anh chị phát tài!'],
  ],
};

export class EverydayLife {
  constructor(A) {
    this.A = A;
    this.live = new Map();
    this.done = new Set();
    this.t = 0;
  }

  put(s, u, v) {
    const c = Math.cos(s.a), n = Math.sin(s.a);
    return [s.x + c * u + n * v, s.z - n * u + c * v];
  }

  addPerson(s, look, name, u, v, fa, dy = 0) {
    const [x, z] = this.put(s, u, v);
    const y = this.A.G.world.top(x, z) + dy;
    const p = new Person(look, true);
    p.root.position.set(x, y, z);
    p.root.rotation.y = fa;
    s.root.add(p.root);
    const w = { npc: true, p, look, name, x, y, z, a: fa, u, v, emT: 1 + Math.random() * 4 };
    s.people.push(w);
    return w;
  }

  build(sp) {
    const A = this.A, W = A.G.world, mat = makeMat(A.G);
    const y0 = W.top(sp.x, sp.z);
    const s = { sp, x: sp.x, z: sp.z, y: y0, a: sp.a, root: new THREE.Group(), props: new THREE.Group(), people: [], dogs: [], nextSay: 2 + Math.random() * 3, flashT: 2.5, t: 0 };
    s.props.position.set(sp.x, y0, sp.z);
    s.props.rotation.y = sp.a;
    s.root.add(s.props);

    if (sp.kind === 'cauhon') {
      // Heart of rose petals + ring box
      const heart = new Geo();
      for (let i = 0; i < 20; i++) {
        const t = (i / 20) * Math.PI * 2;
        const hx = 0.08 * (16 * Math.sin(t) ** 3);
        const hz = -0.08 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        heart.add(ball(.065, 6, 4).scale(1.2, .25, 1.2), at(hx * .85, .025, hz * .85), i % 2 ? C.red : C.pink);
      }
      // Small velvet ring box + diamond in front of kneeling man's hands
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
      // Camera tripod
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
      this.addPerson(s, { m: 'nu2', age: 'lon', f: 1, build: 'gay', ao: 'aodai', topC: '#fffdf7', botC: '#fffdf7', gear: ['vonghoa'], scale: .96 }, 'Cô dâu', .36, .18, sp.a);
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
      const specs = [['#d99a4e', '#8c5627', 1.05], ['#f2ece0', '#3a2f28', .88], ['#8c5a34', '#4d2f1a', .96]];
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
      const v = this.addPerson(s, { m: 'nu6', age: 'gia', f: 1, build: 'map', ao: 'baba', topC: '#4d9078', botC: '#23262d', hat: 'nonla', scale: .94 }, 'Cô bán hàng rong', 0, -.48, sp.a);
      v.pose = 'xom'; v.p.setMood('vui');
      const c1 = this.addPerson(s, { m: 'nam2', age: 'lon', f: 0, build: 'vua', ao: 'sot', topC: '#f7b118', botC: '#2b3f5c', scale: .98 }, 'Khách ngồi ăn', -.58, .88, sp.a + Math.PI - .4);
      c1.pose = 'xom'; c1.p.setMood('vui');
      const c2 = this.addPerson(s, { m: 'nu3', age: 'lon', f: 1, build: 'gay', ao: 'sot', topC: '#6fa8dc', botC: '#2a2e38', scale: .95 }, 'Khách ngồi ghế bên cạnh', .58, .88, sp.a + Math.PI + .4);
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
        const seller = this.addPerson(s, { m: 'nam4', age: 'lon', f: 0, build: 'gay', ao: 'somi', topC: '#d9e3ea', botC: '#2b3038', hat: 'nonla', scale: .96 }, 'Cô chú bán vé số', 0, -.02, sp.a, -.28);
        seller.pose = 'seat'; seller.p.setMood('vui');
      } else {
        s.props.add(meshOf(stoolGeo(C.red), mat).translateZ(-.18));
        tray.position.set(.2, .68, .26);
        s.props.add(tray);
        const elder = this.addPerson(s, { m: 'nu6', age: 'gia', f: 1, build: 'gay', ao: 'baba', topC: '#8ab19c', botC: '#23262d', hat: 'nonla', scale: .91 }, 'Cụ già bán vé số', 0, -.18, sp.a);
        elder.pose = 'xom'; elder.p.setMood('vui');
      }
    }

    A.scene.add(s.root);
    this.live.set(sp.id, s);
  }

  drop(s) {
    s.people.forEach(w => w.p.dispose());
    s.root.traverse(o => { if (o.isMesh) { o.geometry?.dispose?.(); } });
    s.root.removeFromParent();
    this.live.delete(s.sp.id);
  }

  offer() {
    const G = this.A.G, me = this.A.me;
    if (G.room || G.set || G.ride || G.trip || G.perch) return null;
    for (const s of this.live.values()) {
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      if (d < 4.2) {
        const k = s.sp.kind;
        if (k === 'cauhon' && !this.done.has(s.sp.id)) return { n: 'Vỗ tay chúc phúc cặp đôi', go: () => this.interact(s) };
        if (k === 'cuoi' && !this.done.has(s.sp.id)) return { n: 'Chúc mừng cô dâu chú rể', go: () => this.interact(s) };
        if (k === 'giandoi' && !this.done.has(s.sp.id)) return { n: 'Nói giúp một câu làm hòa', go: () => this.interact(s) };
        if (k === 'cho') return { n: 'Vuốt ve bé cún', go: () => this.interact(s) };
        if (k === 'rong') return { n: 'Ủng hộ cô hàng rong (10.000đ)', go: () => this.interact(s) };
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
      A.audio?.sfx('heart');
      A.sound.chime();
      A.toast('Cặp đôi hạnh phúc rạng rỡ! Chúc hai bạn trăm năm hạnh phúc');
      A.bubble(s.people[1], 'Cảm ơn bạn nhiều nha! Mời đám cưới sau nhé!');
    } else if (k === 'cuoi') {
      this.done.add(s.sp.id);
      A.me.doll.emote('anh', 'vui');
      s.people[0]?.p.emote('vay', 'vui');
      s.people[1]?.p.emote('vay', 'vui');
      A.audio?.sfx('shutter');
      A.sound.chime();
      A.toast('Bạn chúc mừng cô dâu chú rể — ảnh cưới thêm rạng rỡ!');
      A.bubble(s.people[1], 'Cảm ơn bạn nhé!');
    } else if (k === 'giandoi') {
      this.done.add(s.sp.id);
      s.people[0]?.p.setMood('vui');
      s.people[1]?.p.setMood('vui');
      A.me.doll.emote('noi', 'vui');
      A.audio?.sfx('heart');
      A.sound.chime();
      A.bubble(s.people[0], 'Thôi nể bạn nói đỡ, em tha đó!');
      A.toast('Bạn giúp cặp đôi làm hòa!');
    } else if (k === 'cho') {
      A.me.doll.emote('vay', 'vui');
      A.health()?.restore(6, 'Vuốt ve cún cưng — tâm trạng vui vẻ (+6% sức khỏe)');
      A.bubble(s.people[0], 'Nó thích bạn lắm kìa!');
      A.audio?.sfx('dog');
    } else if (k === 'rong') {
      const K = A.kit();
      if (K.money < 10000) { A.toast('Bạn không đủ 10.000đ để mua hàng rong'); return; }
      K.pay(-10000, 'Mua hàng rong');
      A.me.doll.emote('chao', 'vui');
      A.health()?.restore(18, 'Ăn vặt hàng rong ngon lành (+18% sức khỏe)');
      A.bubble(s.people[0], 'Cảm ơn con ủng hộ cô nha! Ngon miệng nghe!');
      A.audio?.sfx('coin');
      setTimeout(() => A.audio?.sfx('eat'), 180);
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
      A.audio?.sfx('coin');
    }
  }

  tick(dt) {
    const A = this.A, G = A.G, me = A.me;
    if (G.room || G.set) return;
    if ((this.t -= dt) <= 0) {
      this.t = 1.2;
      for (const sp of SPOTS) {
        const d = Math.hypot(sp.x - me.x, sp.z - me.z);
        if (d < SHOW && !this.live.has(sp.id)) this.build(sp);
        else if (d > DROP && this.live.has(sp.id)) this.drop(this.live.get(sp.id));
      }
    }

    for (const s of this.live.values()) {
      s.t += dt;
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      // Update people animations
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
      // Wedding camera flash
      if (s.flash) {
        if ((s.flashT -= dt) <= 0) {
          s.flashT = 3.8 + Math.random() * 2.5;
          s.flash.material.opacity = 1;
          if (d < 22) A.sound.blip(2200, 0, .035, 'square', .03);
        } else if (s.flash.material.opacity > 0) {
          s.flash.material.opacity = Math.max(0, s.flash.material.opacity - dt * 6);
        }
      }
      // Dogs running around playing with the ball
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
      // Ambient dialogue bubbles
      if (d < 18 && (s.nextSay -= dt) <= 0) {
        s.nextSay = 6 + Math.random() * 6;
        const pair = pick(LINES[s.sp.kind]);
        if (s.people[0]) A.bubble(s.people[0], pair[0]);
        if (s.people[1]) setTimeout(() => this.live.has(s.sp.id) && A.bubble(s.people[1], pair[1]), 2200);
      }
    }
  }
}
