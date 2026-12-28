// Day and night, sun, rain and storm. The game clock runs faster than life; the temperature follows the hour, the month and the rain.
import * as THREE from 'three';
import { AIR, SUN, LIT, HAZE } from './air.js';
import { Out } from './out.js';
import { icon } from './icons.js';
import { shine } from './denxe.js';
import { now as time, gameTime, skyAt, until, minutes, MINUTES } from './gio.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
// Long-term averages for Vũng Tàu, month by month (weather2travel.com): warmest and coolest of the day, wet days in the month.
const MONTH = [[29, 22, 7], [29, 23, 5], [30, 24, 5], [32, 26, 8], [32, 25, 15], [31, 25, 16], [31, 25, 18], [30, 24, 18], [30, 24, 20], [30, 24, 19], [29, 24, 14], [29, 22, 11]];
export const KIND = { nang: { n: 'Nắng', cloud: .05, rain: 0, wind: .15 }, may: { n: 'Nhiều mây', cloud: .62, rain: 0, wind: .3 }, mua: { n: 'Mưa', cloud: .86, rain: .55, wind: .4 }, bao: { n: 'Bão', cloud: 1, rain: 1, wind: 1 } };
// Skies of dawn and dusk. n: name, w: how often, then low band, middle, top, glow, lit cloud, veil of high cloud.
export const DAWN = [
  { id: 'vang', n: 'Vàng mật', w: 30, c: ['#ffb255', '#c98a86', '#3b5a98', '#ff9a2e', '#ffd08a'], v: .35 }, { id: 'cam', n: 'Hồng cam', w: 26, c: ['#ff8658', '#b0648c', '#2c3f83', '#ff6a2a', '#ff9f7c'], v: .6 },
  { id: 'sen', n: 'Hồng sen', w: 18, c: ['#ff9c9c', '#cf6fa6', '#4c4f9e', '#ff7a6a', '#ffb0b8'], v: .75 }, { id: 'tim', n: 'Tím than', w: 13, c: ['#f0776a', '#7c4a9c', '#201f5c', '#ff5a4a', '#e88ac0'], v: .7 },
  { id: 'ngoc', n: 'Xanh ngọc', w: 8, c: ['#ffc56e', '#6fb0a8', '#12466f', '#ffa23c', '#ffe0a0'], v: .5 }, { id: 'lua', n: 'Đỏ lửa', w: 5, c: ['#ff5226', '#c22f3a', '#3a1c4e', '#ff3a10', '#ff6a3a'], v: 1 }];
export const dawnOf = (day, am) => { let r = Math.abs(Math.sin(day * 12.9898 + (am ? 4.1 : 78.2)) * 43758.5453) % 1 * 100; return DAWN.find(q => (r -= q.w) < 0) || DAWN[0]; };
const TIMES = { sang: ['Sáng sớm', 6.4], trua: ['Trưa', 11.5], chieu: ['Chiều', 15.75], hoang: ['Hoàng hôn', 17.55], dem: ['Đêm', 20.5] };
const DAY = 120, NIGHT = 60, OWN = 180; // seconds for one hour of daylight and of darkness in a private scene; how long such a scene lasts
export const SAY = { mua: ['Mưa rồi, ai phơi đồ chạy vô lẹ!', 'Mưa Vũng Tàu á, ào cái rồi tạnh, đứng trú chút đi.', 'Áo mưa mười ngàn, mặc một lần nhớ một đời.', 'Trời mưa vầy là thèm bánh khọt nóng dữ thần.', 'Mưa cho mát, chứ hôm qua nóng muốn xỉu.'], bao: ['Gió vầy đi xe máy là bay luôn đó, vô nhà đi!', 'Biển động rồi, ghe vô bờ hết chưa ta?', 'Cột cái bảng hiệu lại coi chừng nó bay!', 'Bão vầy mà còn đi dạo, gan dữ ta.'], dem: ['Đêm xuống gió biển mát rượi ha.', 'Giờ này hải sản nướng mới đúng bài.', 'Đi dạo đêm mà không ăn kem là thiếu.', 'Đèn đường lên cái thấy thành phố lãng mạn liền.'], nang: ['Nắng muốn bể đầu, đội nón vô con ơi.', 'Trưa nắng vầy chỉ có mèo mới ra đường.', 'Nắng kiểu này phơi khô cá một buổi là xong.'] };

const NEWS = { nang: 'Trời hửng nắng rồi', may: 'Mây kéo tới', mua: 'Trời đổ mưa', bao: 'Bão tới. Đường trơn, chạy xe chậm thôi' };
const C = s => new THREE.Color(s), SKY = [ // height of the sun, then: sky light, ground light, how strong, sunlight, how strong, haze
  [-.2, C('#4a68b0'), C('#4a5070'), 1.7, C('#a9c0ff'), 1.0, C('#17223f')], [-.08, C('#6d78b8'), C('#64566e'), 1.75, C('#a9c0ff'), .6, C('#3b4869')], [0, C('#a898c0'), C('#a07a68'), 1.75, C('#ff9a58'), 1.2, C('#c79a92')],
  [.1, C('#b7bbdc'), C('#b88a66'), 1.45, C('#ffa659'), 3.6, C('#ecc6a4')], [.3, C('#a9cbf6'), C('#c39764'), 1.28, C('#ffd9a6'), 4.3, C('#dce0d8')], [.47, C('#a9cfff'), C('#c99a63'), 1.32, C('#ffe4bd'), 4.6, C('#d3e6e8')], [.95, C('#b4d6ff'), C('#cfa878'), 1.4, C('#fff2dc'), 4.7, C('#d5e9ee')]
];
const GREY = C('#8d99a6'), DARK = C('#4b5663'), INK = C('#0b1224'), T1 = new THREE.Color(), WARM = C('#ffcf87');
const glowPicture = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); f(g); return new THREE.CanvasTexture(c); };

const T3 = new THREE.Vector3();
export class Weather extends Out {
  constructor(A, { sun, hemi, scene, world, paint, coarse, contact }) {
    super(A, 'troi', 'Thời tiết và giờ'); Object.assign(this, { sun, hemi, scene, W: world, paint, coarse });
    this.own = 0; this.slip = 0; this.set = ''; this.stay = false; this.left = 9; this.month = new Date(time() + 252e5).getUTCMonth(); const q = gameTime(); this._h = q.h; this.day = q.day; this.kind = skyAt(time(), MONTH[this.month][2]); this.bolt = 8; this.fl = 0;
    this.now = { ...KIND[this.kind] }; this.wet = this.now.rain; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.noFlash = !!A.store?.get('noflash', false); this.x = new THREE.Vector3(); this.y = new THREE.Vector3(); this.z = new THREE.Vector3(); this.old = new THREE.Vector3();
    this.lights = Array.from({ length: coarse ? 1 : 2 }, () => { const l = new THREE.PointLight('#ffcf87', 0, 22, 1.4); scene.add(l); return l; });
    this.pools(); this.drops(); this.lightning(); this.gear(); this.chip(); this.light(true);
  }
  setNoFlash(v) { this.noFlash = !!v; if (v) { this.fl = 0; if (this.streak) this.streak.visible = false; } }
  // The hour is everybody's (gio.js). Whoever writes to `h` (a bench at sunrise, a show, a photo at noon) gets a private scene: only this player's sky changes, and it goes back by itself.
  get h() { return this._h; }
  set h(v) { this.solo(OWN); this._h = ((v % 24) + 24) % 24; }
  solo(s) { this.own = s; this.slip = 0; }
  back() { if (!this.own) return; this.own = 0; this.set = ''; this.stay = false; this.rate = 1; const q = gameTime(); this.slip = ((this._h - q.h + 36) % 24) - 12; this.day = q.day; this.kind = skyAt(time(), MONTH[this.month][2]); this.lampT = 0; } // the sky runs over to the common hour
  get held() { return !!(this.watch || this.A.G.fest?.on); }
  run(dt, play) {
    if (this.own) { if (play && !this.stay) { this._h += dt * (this.rate ?? 1) / (this._h > 6 && this._h < 18 ? DAY : NIGHT); if (this._h >= 24) { this._h -= 24; this.day++; } } if (!this.held && play && (this.own -= dt) <= 0) { this.own = 1; this.back(); this.A.toast(`Về lại giờ chung của cả phố, ${this.say(gameTime().h)}`); } return; }
    const q = gameTime(); this.slip = Math.abs(this.slip) < .004 ? 0 : this.slip * Math.exp(-dt * 1.6); this._h = (q.h + this.slip + 24) % 24; this.day = q.day; const k = skyAt(time(), MONTH[this.month][2]); if (k !== this.kind) { this.kind = k; if (this.A.G.mode === 'play') this.A.toast(NEWS[k]); }
  }
  say(h) { const m = Math.floor(h * 12) * 5; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  get dawn() { return this.pal || dawnOf(this.day, this.h < 12); } // today's sky at sunrise or sunset
  tint() { const q = this.dawn; if (this.tinted === q) return; this.tinted = q; ['pa', 'pb', 'pc', 'pg', 'pk'].forEach((k, i) => AIR[k].value.set(q.c[i])); AIR.veil.value = q.v; }
  get dark() { return AIR.night.value; }
  get storm() { return smooth(.6, 1, this.now.rain); }
  get degrees() { // coolest a little before sunrise, warmest at one in the afternoon
    const [hi, lo] = MONTH[this.month], h = this.h, k = h >= 5.5 && h < 13 ? Math.sin((h - 5.5) / 7.5 * Math.PI / 2) : Math.cos(((h < 5.5 ? h + 24 : h) - 13) / 16.5 * Math.PI / 2); return Math.round(mix(lo, hi + 1.5 - this.now.cloud * 2.5, k) - this.now.rain * 3 * (.35 + .65 * k));
  }
  get clock() { return this.say(this._h); }
  line() { const k = this.now.rain > .75 ? 'bao' : this.now.rain > .25 ? 'mua' : this.dark > .6 ? 'dem' : this.now.cloud < .3 && this.h > 10 && this.h < 14.5 ? 'nang' : null, L = k && SAY[k]; return L && Math.random() < .45 ? L[Math.random() * L.length | 0] : null; }

  // ---------- light ----------
  light(first) {
    const a = (this.h - 12) * Math.PI / 12, d = -.34, q = .1795, cd = Math.cos(d); SUN.set(-cd * Math.sin(a), Math.sin(q) * Math.sin(d) + Math.cos(q) * cd * Math.cos(a), Math.sin(q) * cd * Math.cos(a) - Math.cos(q) * Math.sin(d)).normalize(); // Vũng Tàu, 10.3 degrees north, in the dry season
    const m = AIR.moon.value.set(Math.sin(a) * .8, Math.max(.42, -Math.cos(a) * .8), -.45).normalize(), e = SUN.y, n = this.now, up = e > -.015;
    let i = 0; while (i < SKY.length - 2 && e > SKY[i + 1][0]) i++; const A = SKY[i], B = SKY[i + 1], k = clamp((e - A[0]) / (B[0] - A[0])), day = smooth(-.1, .2, e), grey = n.cloud * n.cloud;
    this.hemi.color.copy(A[1]).lerp(B[1], k).lerp(T1.copy(GREY).multiplyScalar(.45 + .65 * day), grey * .75); this.hemi.groundColor.copy(A[2]).lerp(B[2], k).lerp(T1.copy(GREY).multiplyScalar(.3 + .4 * day), grey * .7); this.hemi.intensity = mix(A[3], B[3], k) * (1 + grey * .55 * day - this.storm * .35 * day) + this.fl * 3;
    this.sun.color.copy(A[4]).lerp(B[4], k); this.sun.intensity = Math.max(.0001, mix(A[5], B[5], k) * (1 - grey * .93) * smooth(0, .035, Math.abs(e + .015)));
    this.tint(); { const du = smooth(-.2, 0, e) * (1 - smooth(.05, .34, e)) * (1 - grey); this.hemi.color.lerp(AIR.pb.value, du * .3); this.sun.color.lerp(AIR.pg.value, du * .35); }
    HAZE.copy(A[6]).lerp(B[6], k).lerp(T1.copy(GREY).lerp(DARK, this.storm * .6).lerp(INK, (1 - day) * .86), grey * .85); if (this.fl) HAZE.lerp(T1.set('#c8d4f0'), this.fl * .5); { const du = smooth(-.2, 0, e) * (1 - smooth(.05, .34, e)) * (1 - grey); HAZE.lerp(T1.copy(AIR.pa.value).lerp(AIR.pb.value, .45).multiplyScalar(.35 + .65 * smooth(-.16, .02, e)), du * .55); } HAZE.add(T1.copy(AIR.show.value).multiplyScalar(.12)); this.scene.fog.color.copy(HAZE); AIR.sheen.value.copy(HAZE).lerp(this.hemi.color, .4);
    AIR.night.value = 1 - smooth(-.16, .07, e); AIR.dusk.value = smooth(-.2, 0, e) * (1 - smooth(.05, .34, e)); AIR.cloud.value = n.cloud; AIR.wet.value = this.wet; AIR.wind.value = n.wind; AIR.flash.value = this.fl; AIR.lamps = smooth(.35, .7, Math.max(AIR.night.value, this.storm * .8)); AIR.lit.value = this.h > 5 && this.h < 16 ? .45 : this.h >= 16 && this.h < 22 ? .72 : this.h >= 22 ? .72 - .6 * smooth(22, 23.6, this.h) : .1;
    T3.copy(up ? SUN : m); if (T3.y < .17) { T3.y = .17; T3.normalize(); } this.paint.envMapIntensity = .75 * (.12 + .88 * day) * (1 - grey * .45); for (const g of AIR.glow) g.emissiveIntensity = (g.userData.dim ??= g.emissiveIntensity) + AIR.lamps * .55; this.lampMat.uniforms.on.value = AIR.lamps; this.poolMat.color.copy(WARM).multiplyScalar(.2 * AIR.lamps); this.beamMat.color.set('#fff1cf').multiplyScalar(.34 * AIR.lamps);
    if (first || this.old.dot(T3) < .999986) { LIT.copy(T3); this.old.copy(T3); /* the light moves in small steps (0.3 degrees): moving it every frame made all shadow edges crawl */ new THREE.Matrix4().lookAt(LIT, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).extractBasis(this.x, this.y, this.z); }
  }

  // ---------- lamps, their light on the ground, headlights ----------
  pools() {
    const pool = glowPicture(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#b4b4b4'); q.addColorStop(.6, '#3c3c3c'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
    const beam = glowPicture(64, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); const o = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const v = (y + .5) / 128, w = .12 + v * .4, u = Math.abs((x + .5) / 64 - .5) / w, k = clamp(1 - u * u) ** 1.5 * smooth(0, .1, v) * (1 - smooth(.25, 1, v)), i = (y * 64 + x) * 4; o.data[i] = o.data[i + 1] = o.data[i + 2] = 255 * k; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); });
    const mat = map => { const m = new THREE.MeshBasicMaterial({ map, color: '#000', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, fog: false, toneMapped: false }); return m; }, inst = (m, n) => { const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, n); o.frustumCulled = false; o.renderOrder = 2; o.count = 0; this.scene.add(o); return o; };
    this.pool = inst(this.poolMat = mat(pool), 64); this.beam = inst(this.beamMat = mat(beam), 40); this.lampMat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { on: { value: 0 }, h: { value: 800 }, fog: { value: .0009 } },
      vertexShader: 'attribute vec4 c;varying vec3 vC;uniform float h,on,fog;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z-=.0004*gl_Position.w;float d=-p.z;gl_PointSize=clamp(c.w*h/max(d,1.),2.,130.);vC=c.rgb*on*exp(-d*d*fog*fog)*smoothstep(1.,4.,d);}',
      fragmentShader: 'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-r),2.4)*.8,q=smoothstep(.2,.08,r);gl_FragColor=vec4(vC*k+(vC*.6+.4*max(vC.r,vC.b))*q*vC.r,1.);\n#include <colorspace_fragment>\n}' });
    const pts = n => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('c', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setDrawRange(0, 0); const o = new THREE.Points(g, this.lampMat); o.frustumCulled = false; o.renderOrder = 3; o.max = n; this.scene.add(o); return o; };
    this.dots = pts(900); this.cars = pts(360); this.lampT = 0;
  }
  lie(o, i, x, z, w, l, a, f = 0) { // lay a picture on the ground, following the slope
    const W = this.W, s = Math.sin(a), c = Math.cos(a), cx = x + s * f, cz = z + c * f, d = Math.min(3, l * .35), e = Math.min(3, w * .35), h = W.top(cx, cz), t = v => clamp(v, -.6, .6), F = t((W.top(cx + s * d, cz + c * d) - W.top(cx - s * d, cz - c * d)) / (2 * d)), R = t((W.top(cx + c * e, cz - s * e) - W.top(cx - c * e, cz + s * e)) / (2 * e)), Z = V1.set(s, F, c).normalize(), X = V2.set(c, R, -s).normalize(), Y = V3.crossVectors(Z, X).normalize(); M4.makeBasis(X, Y, Z).scale(V4.set(w, 1, l)).setPosition(cx, h + .06, cz); o.setMatrixAt(i, M4);
  }
  lampsNear(x, z) {
    const L = []; for (const c of [{ x, z, lit: this.W.lit }, ...this.W.chunks.values()]) if (c.lit && Math.hypot(c.x - x, c.z - z) < 620) for (const q of c.lit) { const d = Math.hypot(q[0] - x, q[2] - z); if (d < 520) L.push([d, q]); } L.sort((a, b) => a[0] - b[0]); this.near = L; const P = this.dots.geometry.attributes.position, K = this.dots.geometry.attributes.c, n = Math.min(L.length, this.dots.max);
    for (let i = 0; i < n; i++) { const q = L[i][1]; P.setXYZ(i, q[0], q[1], q[2]); K.setXYZW(i, 1, .62, .25, q[3] || 1.5); } P.needsUpdate = K.needsUpdate = true; this.dots.geometry.setDrawRange(0, n); let k = 0; for (const [d, q] of L) { if (k >= 64 || d > 230) break; if (q[4]) continue; this.lie(this.pool, k++, q[0], q[2], 19, 19, 0); } this.pool.count = k; this.pool.instanceMatrix.needsUpdate = true;
  }
  traffic() {
    const G = this.A.G, me = this.A.me, P = this.cars.geometry.attributes.position, K = this.cars.geometry.attributes.c; let n = 0, b = 0; const dot = (x, y, z, r, g, l, s) => { if (n < this.cars.max) { P.setXYZ(n, x, y, z); K.setXYZW(n++, r, g, l, s); } }, L = [], seen = new Set();
    const pushV = v => { if (!v || seen.has(v) || !v.root?.visible) return; const d = v === G.ride ? 0 : Math.hypot(v.x - me.x, v.z - me.z); if (d < 230) { seen.add(v); L.push([v, d]); } };
    if (G.ride) pushV(G.ride); for (const v of G.vehicles || []) pushV(v); for (const v of G.crowd?.traffic || []) pushV(v); L.sort((p, q) => p[1] - q[1]);
    const eye = this.A.camera.position, blink = G.t % .8 < .45;
    for (const [v, d] of L) { const car = v.kind === 'car', h = shine(v, G, eye, dot, blink); if (h && !v.down && d < 75 && b < 40) this.lie(this.beam, b++, h.hx, h.hz, car ? 6.5 : 4.6, car ? 15 : 11.5, h.ang, car ? 6.9 : 5.2); }
    P.needsUpdate = K.needsUpdate = true; this.cars.geometry.setDrawRange(0, n); this.beam.count = b; this.beam.instanceMatrix.needsUpdate = true;
  }

  // ---------- rain ----------
  drops() {
    const N = this.max = this.coarse ? 1300 : 2600, g = new THREE.BufferGeometry(), p = new Float32Array(N * 6), k = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); p.set([x, y, z, x, y, z], i * 6); k[i * 2 + 1] = 1; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
    this.rainMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { e: { value: new THREE.Vector3() }, t: { value: 0 }, w: { value: new THREE.Vector2() }, c: { value: new THREE.Color() }, a: { value: 0 } },
      vertexShader: 'attribute float k;uniform vec3 e;uniform float t;uniform vec2 w;varying float o;void main(){vec3 B=vec3(26.,18.,26.),v=vec3(w.x,-17.,w.y),q=position*B+v*t*(.85+.3*fract(position.x*37.));q=mod(q-e,B)-B*.5+e;o=smoothstep(13.,7.,length(q.xz-e.xz))*smoothstep(.6,2.2,length(q-e))*(1.-k*.75);q-=v*k*.035;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
      fragmentShader: 'uniform vec3 c;uniform float a;varying float o;void main(){gl_FragColor=vec4(c,a*o);\n#include <colorspace_fragment>\n}' }); this.rain = new THREE.LineSegments(g, this.rainMat); this.rain.frustumCulled = false; this.rain.visible = false; this.rain.renderOrder = 4; this.scene.add(this.rain);
    const S = this.splash = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: glowPicture(32, 32, g => { const q = g.createRadialGradient(16, 16, 1, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }), color: '#cfdde6', size: .09, transparent: true, opacity: .5, depthWrite: false })); S.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(360), 3)); S.frustumCulled = false; S.visible = false; this.scene.add(S); this.si = 0;
  }
  wetness(dt, cam, me) {
    const r = this.now.rain, on = r > .02 && !this.A.G.room; this.rain.visible = this.splash.visible = on; if (!on) return; const u = this.rainMat.uniforms, w = this.now.wind; u.e.value.copy(cam); u.t.value = (u.t.value + dt) % 520; u.w.value.set(-w * w * 9 - .6, w * w * 5 + .3); u.a.value = .18 + .34 * r; u.c.value.copy(this.hemi.color).lerp(T1.set('#ffffff'), .35).multiplyScalar(.55 + .45 * (1 - this.dark)); this.rain.geometry.setDrawRange(0, 2 * Math.round(this.max * (.35 + .65 * r)));
    const P = this.splash.geometry.attributes.position; for (let k = Math.ceil(dt * 260 * r); k-- > 0;) { const a = Math.random() * 6.28, d = 1 + Math.random() * 11, x = me.x + Math.sin(a) * d, z = me.z + Math.cos(a) * d; P.setXYZ(this.si = (this.si + 1) % 120, x, Math.max(this.W.top(x, z), 0) + .05 + Math.random() * .07, z); } P.needsUpdate = true;
  }
  // ---------- lightning bolt ----------
  lightning() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 6), 3));
    this.streakMat = new THREE.LineBasicMaterial({ color: '#eef6ff', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
    this.streak = new THREE.LineSegments(g, this.streakMat); this.streak.frustumCulled = false; this.streak.visible = false; this.streak.renderOrder = 5; this.scene.add(this.streak);
  }
  strike(me) {
    const P = this.streak.geometry.attributes.position, a = Math.random() * Math.PI * 2, d = 180 + Math.random() * 150, bx = me.x + Math.sin(a) * d, bz = me.z + Math.cos(a) * d, base = Math.max(0, this.W.height(bx, bz));
    let x = bx + (Math.random() - .5) * 40, y = base + 240, z = bz + (Math.random() - .5) * 40;
    for (let i = 0; i < 8; i++) { const nx = x + (Math.random() - .5) * 26, ny = y - 28 - Math.random() * 8, nz = z + (Math.random() - .5) * 26; P.setXYZ(i * 2, x, y, z); P.setXYZ(i * 2 + 1, nx, ny, nz); x = nx; y = ny; z = nz; }
    // two short side branches from the upper half
    for (let b = 0; b < 2; b++) { const k = (2 + b * 2) * 2, sx = P.getX(k + 1), sy = P.getY(k + 1), sz = P.getZ(k + 1); const mx = sx + (Math.random() - .5) * 32, my = sy - 22, mz = sz + (Math.random() - .5) * 32; P.setXYZ(16 + b * 4, sx, sy, sz); P.setXYZ(17 + b * 4, mx, my, mz); P.setXYZ(18 + b * 4, mx, my, mz); P.setXYZ(19 + b * 4, mx + (Math.random() - .5) * 28, my - 26, mz + (Math.random() - .5) * 28); }
    P.needsUpdate = true; this.streak.visible = true;
  }

  // ---------- umbrellas and rain capes ----------
  gear() {
    const g = [], q = new THREE.ConeGeometry(.62, .24, 10, 1, true).translate(0, .1, 0), inst = (geo, n, o) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }), n); m.setColorAt(0, T1.set('#fff')); m.count = 0; m.frustumCulled = false; m.castShadow = true; this.scene.add(m); return m; };
    this.umb = inst(q, 48, {}); this.pole = inst(new THREE.CylinderGeometry(.011, .011, .95, 5).translate(0, -.3, 0), 48, { color: '#3b4148' });
    // rain capes are lofted from the neck down, ring by ring: [drop, half width, reach forward, reach back]
    const loft = (R, hem) => { const N = 28, P = [], I = []; R.forEach(([y, w, f, b], q) => { const k = q / (R.length - 1); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), e = 1 + .06 * k * k * Math.sin(a * 8), p = v => Math.sign(v) * Math.abs(v) ** .78; P.push(p(s) * w * e, -y - (q === R.length - 1 ? hem(c) : 0), p(c) * (c > 0 ? f : b) * e); if (q && i < N) { const o = q * (N + 1) + i, u = o - N - 1; I.push(u, o, u + 1, u + 1, o, o + 1); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    this.cape = inst(loft([[-.06, .1, .1, .11], [0, .16, .14, .16], [.05, .25, .18, .2], [.12, .34, .31, .23], [.21, .41, .46, .26], [.34, .45, .54, .3], [.55, .47, .55, .37], [.76, .48, .55, .46]], c => c > 0 ? 0 : -c * .06 + .0), 44, {}); // over the arms and the handlebar of a motorbike
    this.coat = inst(loft([[-.06, .1, .1, .11], [0, .16, .14, .16], [.05, .25, .17, .19], [.13, .33, .21, .22], [.38, .44, .26, .26], [.62, .5, .31, .31], [.98, .52, .37, .36]], () => 0), 44, {}); // for someone on foot or sitting behind
    { // the hood: closed over the crown, the ears and the nape, open only at the face
      const N = 26, M = 13, P = [], I = []; for (let j = 0; j <= M; j++) { const t = j / M, y = -.13 + t * .425, face = Math.max(0, Math.sin(clamp((t - .2) / .52) * Math.PI)) ** .6 * .98, up = clamp((y - .13) / .165), w = t < .3 ? mix(.15, .134, t / .3) : .134 * Math.sqrt(Math.max(0, 1 - up * up)) + .002; for (let i = 0; i <= N; i++) { const a = face + (Math.PI * 2 - 2 * face) * i / N, c = Math.cos(a), lip = i === 0 || i === N ? 1.05 : 1; P.push(Math.sin(a) * w * lip, y, c * w * 1.2 * lip + (c > 0 ? .012 : -.012)); if (j && i < N) { const o = j * (N + 1) + i, u = o - N - 1; I.push(u, u + 1, o, u + 1, o + 1, o); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); this.hood = inst(g, 88, {}); }
  }
  dress() {
    const G = this.A.G, me = this.A.me, wet = this.now.rain > .2 && !G.room, TONE = ['#d8342b', '#1c5fa8', '#ffc23d', '#23794a', '#7b4a9e', '#f0567d', '#103a4a', '#f2692b'], CAPE = ['#8fd3e8', '#f3b3c8', '#bfe3a8', '#ffe08a', '#c9b6ea', '#9fc0e8']; let n = 0, k = 0; this.id ??= new WeakMap(); const id = o => { let v = this.id.get(o); if (v === undefined) this.id.set(o, v = Math.random()); return v; };
    const hold = (o, doll) => { const has = wet && doll.root.visible && !doll.em && !o.leap && o.state !== 'follow' && !(o === me && (G.ride || G.fall || G.sea?.on)) && (o === me ? this.storm < .5 && me.v < 3.6 : id(o) < (this.storm > .5 ? .3 : .72)); doll.umb = has; if (!has || n >= 48 || (o.d || 0) > 90) return; const s = Math.sin(o.a), c = Math.cos(o.a), H = doll.h || 1.65, x = o.x + s * .2 - c * .13, z = o.z + c * .2 + s * .13, y = o.y + H + .13; M4.makeRotationFromEuler(E1.set(.12 * c, 0, -.12 * s)).setPosition(x, y, z); this.umb.setMatrixAt(n, M4); this.umb.setColorAt(n, T1.set(TONE[(o === me ? 0 : id(o) * 97) % TONE.length | 0])); this.pole.setMatrixAt(n++, M4); };
    if (me.doll.root) hold(me, me.doll); for (const w of G.crowd.list) if (w.p?.root) hold(w, w.p); this.umb.count = this.pole.count = n;
    let c = 0, hd = 0; if (wet) { // capes: riders always, people on foot when they have no umbrella and it storms or they run
      const wrap = (doll, frame, own, bike) => { const B = doll?.bones?.[4]; if (!B || !doll.mesh || !doll.root.visible || (bike ? k : c) >= 44 || hd >= 88) return; frame.updateWorldMatrix(true, false); B.updateWorldMatrix(true, false); const K = doll.k || 1, tone = T1.set(CAPE[own * 97 % CAPE.length | 0]); P1.setFromMatrixPosition(B.matrixWorld).applyMatrix4(M5.copy(frame.matrixWorld).invert()); const fs = E2.setFromMatrixScale(frame.matrixWorld).x || 1; M4.makeScale(K / fs, K / fs, K / fs).setPosition(P1).premultiply(frame.matrixWorld); const m = bike ? this.cape : this.coat, i = bike ? k++ : c++; m.setMatrixAt(i, M4); m.setColorAt(i, tone); if (doll.look?.hat === 'nonla') return; this.hood.setMatrixAt(hd, B.matrixWorld); this.hood.setColorAt(hd++, tone); };
      const B = v => v.kind === 'bike' && !/bagac|xichlo/.test(v.type); for (const v of G.crowd.traffic) if (v.rider?.root && B(v) && v.root.visible && Math.hypot(v.x - me.x, v.z - me.z) < 90 && id(v) < .9) { wrap(v.rider, v.lean || v.root, id(v), 1); if (v.rider2) wrap(v.rider2, v.lean || v.root, id(v) * .7, 0); } if (G.ride && B(G.ride) && !G.ride.hired) wrap(me.doll, G.ride.lean, .01, 1); if (G.pass && B(G.pass.v)) wrap(G.pass.w.p, G.pass.v.lean, id(G.pass.w), 0);
      if (!G.ride && !G.fall && !me.doll.umb && !G.trip && !G.sea?.on) wrap(me.doll, me.doll.root, .01, 0); if (this.storm > .5) for (const w of G.crowd.list) if (w.p?.root && !w.p.umb && (w.d || 0) < 60 && id(w) < .92) wrap(w.p, w.p.root, id(w), 0);
    } this.cape.count = k; this.coat.count = c; this.hood.count = hd;
    for (const m of [this.umb, this.pole, this.cape, this.coat, this.hood]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  // ---------- every frame ----------
  tick(dt, camera) {
    const { G, me, sound } = this.A, play = G.mode !== 'title' && G.mode !== 'menu', n = this.now; this.run(dt, play); const K = KIND[this.set || this.kind];
    const e = 1 - Math.exp(-dt / 5); for (const k of ['cloud', 'rain', 'wind']) n[k] += (K[k] - n[k]) * e; this.wet = clamp(this.wet + (n.rain > .12 ? dt * n.rain / 14 : -dt / 60)); AIR.t.value += dt * (1 + n.wind * 1.5);
    this.fl *= Math.exp(-dt * 5); if (this.storm > .5 && (this.bolt -= dt) < 0) { this.bolt = 9 + Math.random() * 15; const far = .5 + Math.random() * 3; if (!this.calm && !this.noFlash) { this.fl = .55 + Math.random() * .35; if (!G.room && this.streak) this.strike(me); } sound.thunder?.(far, 1.2 - far * .25); }
    if (this.streak) { const show = this.fl > .08 && !G.room && !this.calm && !this.noFlash; this.streak.visible = show; if (show) this.streakMat.opacity = clamp(this.fl * 1.4); }
    this.light(); const c = camera.position; this.lampMat.uniforms.h.value = this.A.renderer.domElement.height * .8; const lamp = AIR.lamps > .01; this.dots.visible = this.pool.visible = this.cars.visible = this.beam.visible = lamp && !G.room; if (lamp) { if ((this.lampT -= dt) < 0) { this.lampT = .5; this.lampsNear(me.x, me.z); } if (play || G.crowd.traffic.length) this.traffic(); }
    const o = G.ride || me, L = lamp ? (this.near || []).slice(0, 5).map(([, q]) => [Math.hypot(q[0] - o.x, q[2] - o.z), q]).sort((a, b) => a[0] - b[0]) : []; const ST = this.W.spot; this.lights.forEach((l, i) => { if (!i && ST && !G.room) { l.position.set(...ST.p); l.color.set('#ffe6c4').lerp(ST.c, .25); l.distance = 30; l.intensity = 105; return; } if (l.distance > 22) { l.distance = 22; l.color.set('#ffcf87'); } const q = L[i]; if (!q) { l.intensity = 0; return; } const lim = L[this.lights.length]?.[0] ?? 40; l.position.set(q[1][0], q[1][1] - .3, q[1][2]); l.intensity = 34 * AIR.lamps * smooth(0, 5, lim - q[0]) * (1 - smooth(16, 24, q[0])); });
    this.wetness(dt, c, me); this.dress(); sound.weather?.(G.room ? n.rain * .25 : n.rain, G.room ? 0 : n.wind); G.wet = this.wet; const s = `${this.clock} ${this.degrees}°${this.own ? ' r' : ''}`; if (s !== this.txt || this.ic !== this.kindNow) { this.txt = s; this.ic = this.kindNow; this.chipE.innerHTML = `${SHAPE[this.ic]}<b>${this.clock}</b><span>${this.degrees}°</span>${this.own ? '<span>cảnh riêng</span>' : ''}`; this.chipE.setAttribute('aria-label', `${this.clock}, ${this.degrees} độ, ${this.word}. Mở thời tiết`); }
  }
  get kindNow() { const k = this.set || this.kind; return k === 'nang' && this.dark > .5 ? 'dem' : k; }
  get word() { return this.kindNow === 'dem' ? 'trời quang' : KIND[this.set || this.kind].n.toLowerCase(); }

  // ---------- the small clock, and the page in the phone ----------
  chip() { const b = this.chipE = document.createElement('button'); b.type = 'button'; b.id = 'air'; b.title = 'Giờ, nhiệt độ, thời tiết'; const s = document.createElement('style'); s.textContent = '#air{position:absolute;left:0;top:calc(100% + 5px);display:flex;align-items:center;gap:4px;height:24px;padding:0 8px 0 5px;border-radius:12px;background:rgba(16,58,74,.62);color:#fff6df;font-size:12.5px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto}#air::after{content:"";position:absolute;inset:-6px -8px -12px}#air b{font-weight:700}#air svg{width:15px;height:15px}'; document.head.append(s); const m = document.querySelector('#mini'); const h = document.createElement('div'); h.style.cssText = 'position:relative;flex:none'; m.before(h); h.append(m, b); b.onclick = () => this.open(); this.txt = ''; }
  open() { this.show(); this.draw(); }
  draw() {
    const on = (a, b) => a === b ? ' aria-pressed="true"' : '', b = this.box; this.page('Thời tiết và giờ', `<div class="list"><div class="row" style="background:#fff">${`<i style="width:52px;height:52px;display:block">${icon('troi')}</i>`}<span>${this.clock}, ${this.degrees}°C<small>${this.word[0].toUpperCase() + this.word.slice(1)}. Nhiệt độ theo giờ, theo mưa và theo mức trung bình tháng ${this.month + 1} ở Vũng Tàu.</small></span></div><p>${this.own ? `Bạn đang ở cảnh riêng, chỉ mình bạn thấy. Giờ chung của cả phố là ${this.say(gameTime().h)}.` : `Mọi người chơi đang thấy cùng giờ và cùng trời với bạn. Một ngày trong game dài khoảng ${MINUTES} phút.`}</p><p>Bình minh sau ${minutes(until(5.6))}, hoàng hôn sau ${minutes(until(17.4))}.</p>${this.own ? '<div class="r"><button type="button" data-k="chung">Về giờ chung</button></div>' : ''}<p><b>Cảnh riêng để chụp hình</b><br>Đổi giờ hoặc đổi trời trong 3 phút, chỉ trên máy bạn.</p><div class="r">${Object.entries(TIMES).map(([k, [n]]) => `<button type="button" data-k="hour" data-v="${k}">${n}</button>`).join('')}</div><div class="r">${Object.entries(KIND).map(([k, v]) => `<button type="button" data-k="kind" data-v="${k}"${on(k, this.set)}>${v.n}</button>`).join('')}</div></div>`, `<div class="r"><button type="button" class="go" data-k="x">Ra phố</button></div>`, true); b.querySelectorAll('.r [aria-pressed]').forEach(q => { q.style.outline = '3px solid #1c5fa8'; q.style.background = '#fff'; });
  }
  tap(k, v) { if (k === 'x') return this.shut(); if (this.held) { this.A.toast('Xem xong cảnh này rồi hãy đổi trời nhé'); return; } if (k === 'chung') this.back(); if (k === 'kind') { this.solo(OWN); this.stay = true; this.set = this.kind = v; Object.assign(this.now, KIND[v], { n: undefined }); this.wet = this.now.rain > .1 ? 1 : 0; } if (k === 'hour') { this.h = TIMES[v][1]; this.stay = true; } this.light(); this.lampT = 0; this.draw(); }
}
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), P1 = new THREE.Vector3(), E2 = new THREE.Vector3(), E1 = new THREE.Euler();
const sv = s => `<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`, CL = '<path fill="#e8eef0" d="M7 17.500a4.200 4.200 0 0 1-.3-8.400A5.800 5.800 0 0 1 17.800 10a3.800 3.800 0 0 1-.3 7.500z"/>', SHAPE = {
  nang: sv('<circle cx="12" cy="12" r="5" fill="#ffc23d"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700" stroke="#ffc23d" stroke-width="2" stroke-linecap="round" fill="none"/>'), dem: sv('<path fill="#ffe08a" d="M14.500 3a9 9 0 1 0 6.500 13A8 8 0 0 1 14.500 3z"/>'), may: sv(CL),
  mua: sv(CL.replace('M7 17.5', 'M7 15.5') + '<path d="M8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3" stroke="#8fd3e8" stroke-width="2" stroke-linecap="round"/>'), bao: sv(CL.replace('M7 17.5', 'M7 15.5') + '<path fill="#ffc23d" d="M13 13l-4 6h3l-1 4 5-6.500h-3z"/>') };
