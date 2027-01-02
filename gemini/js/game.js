// Game loop: walking, riding, driving, camera, people, map and on-screen text.
import { setThin } from './hoa.js';
import { carried } from './core/camera.js';
import { onArc, keepOn } from './thangtam.js';
import { MatDung, feet, STEP } from './core/matdung.js';
import * as THREE from 'three';
import { World, SUN, HAZE } from './world.js';
import { LIT } from './air.js';
import { Weather } from './weather.js';
import { PLACES } from './landmarks.js';
import { KINDS } from './spots.js';
import { sign, kindSign, signOf } from './dau.js';
import { makeBike, makeCar, makeKey, BIKES, CARS, PAINTS, vehicleMaterial } from './models.js';
import { Contact } from './contact.js';
import { limitAt, EASY, HARD, KMH } from './speed.js';
import { Pass } from './vuot.js';
import { Lights } from './den.js';
import { Jams } from './ket.js';
import { Reach } from './tamnhin.js';
import { Bumps } from './vacham.js';
import { shield, unshield } from './gan.js';
import { Ne, laneOf, pullIn } from './ne.js';
import { Hitch } from './quagiang.js';
import { Whistle } from './huytgio.js';
import { Flyers } from './troibay.js';
import { Transit } from './cong.js';
import { Home } from './nha.js';
import { CUTS } from './toc.js';
import { KIT } from './avatar.js';
import { PRESETS, presetsOf } from './presets.js';
import { Person, HERO, FOLK, PRINTS, INKS, MOODS, EMOTES, BUILDS, TALL, SKINS, HAIRS, HATS, OUTFITS, portrait, randomLook, TUMBLE_T } from './person.js';
import { Crowd, ACTS, bond, nameOf, sit } from './people.js';
import { getRoom, ROOMS } from './rooms.js';
import { CityMap } from './mapview.js';
import { Nav } from './nav.js';
import { Net, TabTransport, cleanLook, cleanName, LEAD } from './net.js';
import * as Online from './online.js';
import * as T from './talk.js';
import { Hunt } from './hunt.js';
import { Kit, ITEMS } from './bag.js';
import { Life } from './life.js';
import { Shop } from './shop.js';
import { item as thing } from './gear.js';
import { Duo } from './duo.js'; import { FaceFit } from './facefit.js';
import { Quote } from './quote.js';
import { Clip } from './clip.js';
import { Watch } from './ngamtroi.js';
import { toi, theoGio } from './dodem.js';
import { gameTime } from './gio.js';
import { Night } from './ngu.js';
import { VaultSystem } from './core/vn-vault.js';
import { Eye } from './fp.js';
import { Health } from './suckhoe.js';
import { Drone } from './drone.js';
import { StreetLife } from './phovt.js';
import { EverydayLife } from './doithuong.js';
import { AudioPlus } from './voice.js';
import { Dealership } from './muaxe.js';
import { Feed } from './feed.js';
import { Civic } from './congdan.js';
import { Fest } from './sukien.js';
import { Rides } from './goi.js';
import { Sea } from './bien.js';
import { Bai } from './baibien.js';
import { Tap } from './tapthe.js';
import { Holidays } from './co.js'; import { Friends } from './ban.js'; import { Occasions } from './dip.js';
import { Checkin } from './checkin.js';
import { Passport, inBook } from './hochieu.js';
import { Stars } from './sao.js';
import { CITIES, chooseCity, cityConfig, cityName } from './cities.js';
import { createStore, recordFirstCity } from './core/storage.js';
import { ExpressionSystem } from './core/vn-expressions.js';
import { SpecialEventManager } from './core/vn-events.js';
import { DevPanel } from './core/dev-panel.js';
import { voice, about, want, life as story, opinion, around } from './souls.js';
import { Input } from './input.js';
import { Sound } from './sound.js';
import { spot, pickItem, path } from './mouse.js';
import { Smooth } from './muot.js';
import { reach } from './chat.js';
import { Push } from './xoday.js';
import { Quests } from './nhiemvu.js';
import { SPEC, TUNE, drive as roll, ride, shove } from './drive.js';

const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k, dt) => 1 - Math.exp(-k * dt), pick = a => a[Math.random() * a.length | 0], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PREFIX = 'baitruoc-gemini.';
const _bootStore = createStore(PREFIX, '');
const _qCity = new URLSearchParams(location.search).get('city');
if (_qCity && cityConfig(_qCity).id === _qCity) _bootStore.set('city', _qCity);
const activeCity = cityConfig(_bootStore.get('city', ''));
const _coreStore = createStore(PREFIX, activeCity.id);
const store = {
  get prefix() { return _coreStore.prefix; },
  get cityId() { return _coreStore.cityId; },
  isGlobal: k => _coreStore.isGlobal(k),
  keyOf: k => _coreStore.keyOf(k),
  remove: k => _coreStore.remove(k),
  getGlobal: (k, d) => _coreStore.getGlobal(k, d),
  setGlobal: (k, v) => _coreStore.setGlobal(k, v),
  exportCityKeys: ks => _coreStore.exportCityKeys(ks),
  get(k, d) { return _coreStore.get(k, d); },
  set(k, v) { _coreStore.set(k, v); if (Online.who() && ['name', 'look', 'likes', 'visited', 'mood', 'tien', 'tui', 'congdan', 'hochieu', 'nhiemvu'].includes(k)) Online.save(mine.name || 'Khách', saved()); },
};
// The shadow map covers the area around the player: let shadows fade at its rim instead of ending in a line that sweeps along the street.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll('return mix( 1.0, shadow, shadowIntensity );', 'vec2 rim = abs( shadowCoord.xy - .5 ) * 2.; return mix( 1.0, shadow, shadowIntensity * ( 1. - smoothstep( .8, .98, max( rim.x, rim.y ) ) ) );');
// The look of a sunny afternoon: fuller colours, a little more contrast, cool shade, and highlights that roll off instead of clipping.
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );', 'float fogFactor = min( .84, 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth ) );'); // a light haze: hills far away stay visible as pale shapes
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { vec3 c = color * toneMappingExposure; float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = max( mix( vec3( l ), c, 1.26 ), 0. ); c = pow( c / .2, vec3( 1.08 ) ) * .2; c += vec3( -.004, .002, .016 ) * ( 1. - smoothstep( 0., .22, l ) ); return mix( c, .62 + .38 * ( 1. - exp( -( c - .62 ) / .38 ) ), step( .62, c ) ); }`);
const canvas = $('#view'), coarse = matchMedia('(pointer: coarse)').matches;
const minDim = Math.min(screen.width || innerWidth, screen.height || innerHeight);
const isIPad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const device = (coarse || isIPad) ? (minDim >= 600 || isIPad ? 'tablet' : 'phone') : 'desktop';
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: device === 'desktop' || devicePixelRatio < 2, powerPreference: device === 'desktop' ? 'high-performance' : 'default' }); }
catch { $('#load').textContent = 'Trình duyệt này chưa bật đồ họa 3D (WebGL). Bạn thử mở bằng Chrome hoặc Safari mới hơn nhé.'; throw new Error('no webgl'); }
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  if (G?.mode === 'play') toast('Máy đang thiếu bộ nhớ đồ họa — tạm hạ xuống mức Thấp để giữ game.');
  try { G.quality = 'low'; store.set('quality', 'low'); setLevel('low'); } catch {}
}, false);
canvas.addEventListener('webglcontextrestored', () => {
  try { setLevel('low'); resize(true); if (G.world) render(); } catch {}
}, false);
renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(HAZE, .00062);
const camera = new THREE.PerspectiveCamera(62, 1, .55, 6000);
const hemi = new THREE.HemisphereLight('#a9cfff', '#c99a63', 1.32); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe4bd', 4.6); scene.add(sun, sun.target);
{ // reflections for paint, chrome and glass: a small picture of sky, street and horizon
  const e = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { s: { value: SUN } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 s;void main(){vec3 v=normalize(d);float y=v.y;vec3 c=y>0.?mix(vec3(1.,.82,.62),vec3(.36,.58,.78),smoothstep(0.,.5,y))*1.25:mix(vec3(.5,.45,.4),vec3(.2,.19,.18),smoothstep(0.,-.3,y));float b=step(y,.13+.09*sin(atan(v.x,v.z)*9.)*sin(atan(v.x,v.z)*4.+1.))*step(0.,y);c=mix(c,vec3(.62,.54,.45),b*.8);c+=vec3(1.,.8,.5)*pow(max(dot(v,s),0.),90.)*14.;gl_FragColor=vec4(c,1.);}' });
  e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m)); const P = new THREE.PMREMGenerator(renderer); vehicleMaterial.envMap = P.fromScene(e, .01).texture; P.dispose(); }
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll('interleavedGradientNoise( gl_FragCoord.xy ) * PI2', '.6'); // a fixed filter: the noise three.js uses per screen pixel shimmers along the edges when the camera moves
const SH = device === 'phone' ? 44 : device === 'tablet' ? 54 : 60; Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 10, far: 420 }); sun.shadow.bias = -.00035; sun.shadow.normalBias = .035;

const G = { mode: 'title', t: 0, world: null, room: null, perch: null, vehicles: [], ride: null, route: null, auto: false, busy: false, visited: new Set(store.get('visited', [])), quality: store.get('quality', 'auto'), device, view: { far: 1200, near: 200, k: 1, labels: true }, peers: new Map() };
const input = new Input(canvas, $('#stick'), document.querySelectorAll('[data-key]'), $('#wheel'), document.querySelectorAll('[data-foot]')), sound = new Sound(); sound.on = store.get('sound', true);
const mine = { id: store.get('id', null) || crypto.randomUUID().slice(0, 13), name: store.get('name', ''), look: cleanLook((o => o.m === 'nam1' && o.print === undefined && !o.topC && !o.botC && !o.skin && !o.hairC ? { ...o, ...HERO, scale: o.scale, build: o.build } : o)(store.get('look', HERO))), likes: store.get('likes', {}), veh: store.get('xe', null) }; { const v = mine.veh || {}, ok = (o, L, d) => ({ k: L.some(q => q.id === o?.k) ? o.k : d[0], c: PAINTS.includes(o?.c) ? o.c : d[1] }); mine.veh = { bike: ok(v.bike, BIKES, ['evo', '#c8232c']), car: ok(v.car, CARS, ['vf3', '#3f7f6b']) }; }
if (!store.get('boquai', 0)) { // the starting backpack and shirt: the red straps and the tall collar looked like a scarf
  const L = mine.look; store.set('boquai', 1); if (L.bag === '#f2692b') L.bag = ''; if (!L.ao && L.topC === HERO.topC && L.print === HERO.print) L.ao = HERO.ao; if (store.get('look', null)) store.set('look', L);
}
 store.set('id', mine.id);
const me = { x: 0, y: 0, z: 0, vy: 0, a: 0, v: 0, air: false, doll: new Person(mine.look, false, true) }, cam = { yaw: 0, pitch: .2, manual: 9, clear: 1, zoom: 1, x: 0, z: 0, dx: 0, dz: 1 };

const TIERS = {
  phone:   { low: { pr: 1, sh: 0, far: 560, near: 110, k: .55, npc: 12, cars: 8 }, mid: { pr: 1.25, sh: 1024, far: 780, near: 140, k: .72, npc: 18, cars: 12 }, high: { pr: 1.5, sh: 1536, far: 1050, near: 180, k: .9, npc: 26, cars: 17 } },
  tablet:  { low: { pr: 1, sh: 0, far: 680, near: 130, k: .65, npc: 16, cars: 10 }, mid: { pr: 1.5, sh: 1536, far: 1000, near: 175, k: .88, npc: 28, cars: 18 }, high: { pr: 1.75, sh: 2048, far: 1350, near: 230, k: 1.15, npc: 38, cars: 23 } },
  desktop: { low: { pr: 1, sh: 0, far: 720, near: 140, k: .7, npc: 18, cars: 11 }, mid: { pr: 1.5, sh: 2048, far: 1200, near: 200, k: 1, npc: 38, cars: 23 }, high: { pr: 2, sh: 3072, far: 1750, near: 270, k: 1.35, npc: 46, cars: 28 } },
};
const LEVEL = TIERS[device];
const autoLevel = () => (device === 'phone' && (!navigator.deviceMemory || navigator.deviceMemory <= 4) ? 'low' : 'mid');
setThin((G.quality === 'auto' ? autoLevel() : G.quality) === 'low'); // also for a phone that runs on the low setting by itself
let level = autoLevel();
function setLevel(l) {
  level = l; const q = LEVEL[l]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.pr)); sun.castShadow = !!q.sh; if (q.sh && sun.shadow.mapSize.x !== q.sh) { sun.shadow.mapSize.set(q.sh, q.sh); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  Object.assign(G.view, { far: q.far, near: q.near, k: q.k, cam: camera }); if (G.crowd) { G.crowd.n = q.npc; G.crowd.cars = q.cars; } scene.fog.density = 1.12 / q.far; if (G.world?.sea?.material?.uniforms?.d) G.world.sea.material.uniforms.d.value = scene.fog.density; resize(true); G.muot?.apply(); /* the haze is thick enough where the light models begin and end */
}
let lastRW = 0, lastRH = 0, resizeT = 0;
function resize(force = false) {
  const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
  if (!force && lastRW && w === lastRW && Math.abs(h - lastRH) < 40) return;
  lastRW = w; lastRH = h;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.fov = w < h ? (device === 'tablet' ? 68 : 74) : 62; camera.updateProjectionMatrix(); sizeMap();
}
const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(() => { resize(false); if (G.world) render(); }, 150); };
addEventListener('resize', onResize);
addEventListener('orientationchange', () => setTimeout(() => { resize(true); if (G.world) render(); }, 180));
window.visualViewport?.addEventListener('resize', onResize);
const solid = () => G.crowd ? [...G.vehicles, ...G.crowd.traffic] : G.vehicles;
function addVehicle(kind, colour, x, z, a, type) {
  const m = (kind === 'bike' ? makeBike : makeCar)(colour, type), v = { ...m, own: true, spec: { ...SPEC[kind], ...TUNE[type] }, x, z, a, y: 0, v: 0, st: 0, slip: 0, tilt: 0 };
  scene.add(m.root); G.vehicles.push(v); settle(v, 0, true); return v;
}
function settle(v, dt, now) { // put wheels on the ground, follow the slope
  const W = G.world, s = Math.sin(v.a), c = Math.cos(v.a), h = v.spec.half, g = (f, r) => matAt(v.x + s * f - c * r, v.z + c * f + s * r, now ? W.top(v.x, v.z) : v.y, .35), F = g(h, 0), B = g(-h, 0), y = (F + B) / 2 ;
  const pitch = -Math.atan2(F - B, h * 2), roll = v.kind === 'car' ? Math.atan2(g(0, -.8) - g(0, .8), 1.6) : 0, k = now ? 1 : ease(14, dt);
  v.y += (y - v.y) * (now ? 1 : ease(22, dt)); v.root.position.set(v.x, v.y, v.z); v.root.rotation.order = 'YXZ'; v.root.rotation.y = v.a; v.root.rotation.x += (pitch - v.root.rotation.x) * k; v.root.rotation.z += (roll - v.root.rotation.z) * k;
}
function resolveVungTauLifeObstacles(obj, pad = 0.45) {
  let hit = false;
  for (const list of [G.phovt?.getObstacles?.(), G.doithuong?.getObstacles?.()]) {
    if (!list?.length) continue;
    for (let i = 0; i < list.length; i++) {
      const o = list[i], minR = o.r + pad;
      const dx = obj.x - o.x, dz = obj.z - o.z, d2 = dx * dx + dz * dz;
      if (d2 >= minR * minR) continue;
      const d = Math.sqrt(d2);
      const nx = d > 1e-4 ? dx / d : Math.sin((obj.a || 0) + Math.PI / 2);
      const nz = d > 1e-4 ? dz / d : Math.cos((obj.a || 0) + Math.PI / 2);
      const push = minR - d;
      obj.x += nx * push;
      obj.z += nz * push;
      hit = true;
    }
  }
  return hit;
}
function drive(v, gas, turn, hand, dt, boost) { v.boost = !!boost && gas > 0; v.top = (limitAt(G.world, v, dt) + (v.boost ? HARD : EASY)) / KMH; roll(v, { gas: Math.max(0, gas), brake: Math.max(0, -gas), turn, hand }, dt, { W: G.world, solid, crash, bump: (o, k) => { if (k > .8) G.bumps.meet(v, o, k); } }); if (!G.room && resolveVungTauLifeObstacles(v, v.kind === 'car' ? 1.15 : .68)) { if (Math.abs(v.v) > 2.5) sound.thud(Math.min(.6, Math.abs(v.v) / 14)); v.v *= .45; } }
function crash(v, k) { // k: how fast we met it, m/s
  if (G.t < (G.hurt || 0)) return; G.hurt = G.t + .35; G.life?.crash(k); sound.thud(Math.min(1, k / 12)); G.shake = Math.min(1, k / 11); navigator.vibrate?.(Math.min(120, k * 12)); if (v.kind === 'bike' && k > 7.5 && v === G.ride) tumble(v, k); }
function tumble(v, k) { // thrown off the motorbike
  if (v.hired) return;
  G.clip?.mark('nga');
  const s = Math.sin(v.a), c = Math.cos(v.a), dir = G.t % 2 < 1 ? 1 : -1; dismount(true); v.fell = dir; const u = Math.min(6.5, 1.5 + k * .36), a = v.a + dir * .55; me.x = v.x + c * dir * .5; me.z = v.z - s * dir * .5; me.a = a; me.y = ground(me.x, me.z) + .35; G.fell = G.t; G.fall = { t: 0, vx: Math.sin(a) * u, vz: Math.cos(a) * u, vy: 1.7 + k * .08, dir }; toast('Ui da! Té xe rồi, chạy chậm lại nhé'); me.doll.em = null; me.doll.setMood('ngac'); }
function falling(dt) { // rolls over, lies for a moment, scrambles up on hands and knees; pushing the stick gets up sooner
  const F = G.fall, D = me.doll.root, hurry = F.t > 1.5 && Math.hypot(input.mx, input.my) > .3 ? 1.7 : 1; F.t += dt * hurry; const g = ground(me.x, me.z); F.vy -= 9.81 * dt; me.y += F.vy * dt; if (me.y < g) { me.y = g; F.vy = 0; const k = Math.exp((F.t < 1.3 ? -2.6 : -9) * dt); F.vx *= k; F.vz *= k; } const cr = F.t > 2.6 && F.t < 3.5 ? .35 * hurry : 0; me.x += (F.vx + Math.sin(me.a) * cr) * dt; me.z += (F.vz + Math.cos(me.a) * cr) * dt; G.world.resolve(me, .32); me.v = 0;
  D.position.set(me.x, me.y, me.z); D.rotation.set(0, me.a, 0); if (F.t > 1.7 && !F.sad) { F.sad = 1; me.doll.setMood('buon'); } if (F.t > TUMBLE_T) { G.fall = null; me.doll.upright(F.dir); me.doll.setMood(mood); me.doll.fg = { id: 'phui', t: 0 }; } }
// ---------- on foot ----------
const place = () => G.room || G.world;
function ground(x, z) { if (G.room) return G.room.height(x, z, me.y); if (G.perch) return G.perch.y; const b = onArc(G.world, { x, z, y: me.y }); if (b) return b.y; const t = G.world.top(x, z); return G.world.dung ? G.world.dung.stand(x, z, me.y, t, me.air ? .15 : STEP) : t; }
const matAt = (x, z, y, up) => { const t = G.world.top(x, z); return G.world.dung ? G.world.dung.stand(x, z, y, t, up) : t; };
function walk(dt, bot) {
  const W = place(); let mx = input.mx, my = input.my, l = Math.hypot(mx, my), want = null; if (l > 1) { mx /= l; my /= l; l = 1; } if (bot) { want = bot.a; l = bot.go; }
  const wantRun = input.run && !G.health?.tired;
  const top = (bot ? bot.pace : wantRun ? 6.4 : 2.9) * l * (G.room?.tight ? .72 : G.kit?.pep > 0 ? 1.2 : 1) * (G.room || G.perch ? 1 : G.sea?.pace(bot ? bot.pace > 4 : wantRun) ?? 1) * (G.health?.pace(wantRun) ?? 1), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); if (want === null) want = Math.atan2(s * my - c * mx, c * my + s * mx);
  me.v += (top - me.v) * ease(top > me.v ? 9 : 13, dt); if (l > .08) me.a = wrap(me.a + wrap(want - me.a) * ease(12, dt));
  const n = Math.max(1, Math.ceil(me.v * dt / .2));
  for (let q = 0; q < n; q++) {
    const ox = me.x, oz = me.z; me.x += Math.sin(me.a) * me.v * dt / n; me.z += Math.cos(me.a) * me.v * dt / n;
    if (G.perch) { const P = G.perch, d = Math.hypot(me.x - P.x, me.z - P.z); if (d > P.r) { me.x = P.x + (me.x - P.x) / d * P.r; me.z = P.z + (me.z - P.z) / d * P.r; } else if (P.r0 && d < P.r0) { const k = d > .01 ? P.r0 / d : 0; me.x = P.x + (k ? (me.x - P.x) * k : P.r0); me.z = P.z + (me.z - P.z) * k; } continue; } { const b = !G.room && onArc(W, me); if (b) { keepOn(b, me); continue; } } W.resolve(me, .32); if (!G.room && resolveVungTauLifeObstacles(me, .42)) W.resolve(me, .32);
    if (!G.room) for (const o of solid()) { const s = Math.sin(o.a), c = Math.cos(o.a), ex = me.x - o.x, ez = me.z - o.z, f = clamp(ex * s + ez * c, -o.spec.half, o.spec.half), qx = ex - s * f, qz = ez - c * f, d = Math.hypot(qx, qz), R = .3 + (o.kind === 'car' ? .85 : .3); if (d < R && d > .01) { me.x += qx / d * (R - d); me.z += qz / d * (R - d); } }
    for (const o of G.room ? G.folk : G.crowd.list) { const d = Math.hypot(me.x - o.x, me.z - o.z); if (d < .5 && d > .01 && Math.abs((o.y || 0) - me.y) < 2) { me.x += (me.x - o.x) / d * (.5 - d); me.z += (me.z - o.z) / d * (.5 - d); } }
    if (!W.within(me.x, me.z) || (!G.room && !G.sea.may(me.x, me.z))) { me.x = ox; me.z = oz; me.v *= .5; }
    if (!G.room && !G.perch && G.world.dung && feet(G.world.dung, me, { x: ox, z: oz }, W.top(me.x, me.z), me.v > .5)) { if (!me.air) me.v *= .5; break; }
  }
  let g = ground(me.x, me.z); if (!G.room && !G.perch) g = G.sea.level(g); const jumpHit = input.hit('Space'); const vh = !G.room && !G.perch && (jumpHit || me.v > 1.6) ? G.vault?.find() : null; if (vh && G.vault.start(vh)) return; if (jumpHit) { if (G.sea.on) G.sea.dive(); else if (!me.air) { me.vy = 4.6; me.air = true; } }
  if (me.air) { me.vy -= 13 * dt; me.y += me.vy * dt; if (me.y <= g && me.vy < 0) { me.y = g; me.air = false; me.vy = 0; } } else if (!G.room && !G.perch && G.world.dung && me.y - g > .6) { me.air = true; me.vy = 0; } else me.y += (g - me.y) * ease(G.room?.tight ? 11 : g > me.y && !G.room ? 30 : 20, dt);
  me.doll.root.position.set(me.x, me.y, me.z); me.doll.root.rotation.set(0, me.a, 0);
}
// ---------- point and click ----------
const mark = new THREE.Mesh(new THREE.RingGeometry(.34, .46, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); mark.visible = false; mark.renderOrder = 3;
function things() { // what a click can act on, with the distance at which it works
  const L = [], add = (o, h, r, use, act, n, y = o.y || 0, door) => L.push({ o, x: o.x, y, z: o.z, h, r, use, act, n, door }); for (const p of G.peers.values()) if (p.here && !p.veh) add(p, 1.75, .4, 2.2, () => talkTo(p), `Gặp ${p.name}`);
  if (G.room) { const R = G.room; if (R.door2) add(R.door2, 2, .9, 1.5, across, 'Lên phía bên kia đường', 0, true); add(R.door, 2, R.tight ? .4 : .9, 1.5, exit, 'Ra ngoài', 0, true); for (const w of G.folk) add(w, 1.75, .4, 2, () => talkTo(w), `Nói chuyện với ${w.name}`); return L; }
  for (const e of G.hunt?.things() || []) add({ x: e.x, z: e.z, y: e.o.position.y }, .4, .2, .7, () => { }, 'Nhặt trứng'); for (const w of G.crowd.list) add(w, 1.75, .4, 2.1, () => talkTo(w), `Nói chuyện với ${w.name}`); for (const v of G.vehicles) if (v.own) add(v, v.kind === 'bike' ? 1.2 : 1.5, v.kind === 'bike' ? .8 : 1.7, v.kind === 'bike' ? 1.6 : 2.4, () => mount(v), v.kind === 'bike' ? 'Lên xe máy' : 'Lên ô tô'); const pk = G.world.parkedNear(me.x, me.z, 45, hasKey); if (pk) add(pk, 1.3, pk.kind === 'bike' ? .8 : 1.7, 2.4, () => useParked(pk), `Lên ${vname(pk)}, bạn có chìa`); for (const d of G.world.portals) if (Math.hypot(d.x - me.x, d.z - me.z) < 90) add(d, 2.6, 1.2, 1.4, () => enter(d.go, d), `Vào ${d.name}`, G.world.height(d.x, d.z), true); return L;
}
const flat = () => G.room?.tight ? (x, z) => G.room.height(x, z, me.y + 1.1) : G.room || G.perch ? me.y : undefined, round = q => { const a = Math.atan2(me.x, me.z), d = wrap(Math.atan2(q.x, q.z) - a), n = Math.ceil(Math.abs(d) / .3) || 1; return Array.from({ length: n }, (_, i) => [Math.sin(a + d * (i + 1) / n) * 1.9, Math.cos(a + d * (i + 1) / n) * 1.9]); }, // the spiral stairs: walk round the pillar
  wayFree = (x, z) => { const W = place(); if (!W.within(x, z) || W.resolve({ x, z }, .36)) return false; if (G.room) return true; if (W.height(x, z) < -.6) return false; for (const o of G.vehicles) { const s = Math.sin(o.a), c = Math.cos(o.a), ex = x - o.x, ez = z - o.z, f = clamp(ex * s + ez * c, -o.spec.half, o.spec.half); if (Math.hypot(ex - s * f, ez - c * f) < (o.kind === 'car' ? 1.2 : .66)) return false; } return true; };
function plan(g) { const q = g.item?.o || g; g.px = q.x; g.pz = q.z; g.i = 0; g.t = 0; g.way = G.room?.tight ? round(q) : G.perch ? [[q.x, q.z]] : path(place(), me, q, wayFree); return !!g.way?.length; }
function clicked(c) {
  if (G.ride) { if (c.touch || G.ride.hired) return; const p = spot(c.x, c.y, camera, G.world, undefined, 600); if (p && setRoute({ x: p.x, z: p.z, n: 'điểm bạn bấm' }, true)) { G.auto = true; guideT = 0; showMark(p); } return; }
  if (c.touch && Math.hypot(input.sx, input.sy) > .1) return; const item = pickItem(c.x, c.y, camera, place(), things()), p = item || spot(c.x, c.y, camera, place(), flat(), 140); if (!p) return;
  const g = { x: p.x, z: p.z, item, run: c.run || (G.go?.run && Math.hypot(G.go.x - p.x, G.go.z - p.z) < 2), still: 0, tries: 0 }; if (item && Math.hypot(item.x - me.x, item.z - me.z) < item.use) { G.go = null; mark.visible = false; item.act(); return; }
  if (!plan(g)) { G.go = null; mark.visible = false; toast('Chỗ này không đi tới được'); return; } G.auto = false; G.go = g; const e = item ? p : { x: g.way.at(-1)[0], z: g.way.at(-1)[1] }; showMark(e);
}
function showMark(p) { (G.room?.scene || scene).add(mark); mark.position.set(p.x, (G.room?.tight ? G.room.height(p.x, p.z, me.y + 1.1) : G.room || G.perch ? me.y : G.world.height(p.x, p.z) + .16 + G.world.up(p.x, p.z)) + .03, p.z); mark.scale.setScalar(1.7); mark.t = 0; mark.visible = true; }
function stopGo() { G.go = null; mark.visible = false; }
function stroll(dt) { // follow the clicked path; any key or the stick takes over
  const g = G.go; if (Math.hypot(input.mx, input.my) > .2) { stopGo(); return null; } const o = g.item?.o, d = Math.hypot((o || g).x - me.x, (o || g).z - me.z);
  if (o && d < g.item.use) { const f = g.item.act; stopGo(); if (!G.world.portals.includes(o) && !(G.room ? G.folk : G.crowd.list).includes(o) && !G.vehicles.includes(o) && !o.parked && o !== G.room?.door && o !== G.room?.door2 && !G.peers.has(o.id)) return null; f(); return null; }
  g.t += dt; if (o && g.t > .5 && Math.hypot(o.x - g.px, o.z - g.pz) > .6) { if (!plan(g)) { stopGo(); return null; } mark.position.x = o.x; mark.position.z = o.z; }
  g.still = me.v < .5 || Math.hypot(me.x - (g.ox ?? 1e9), me.z - (g.oz ?? 0)) < dt * .4 ? g.still + dt : 0; g.ox = me.x; g.oz = me.z; if (g.still > .9) { g.still = 0; if (++g.tries > 2 || !plan(g)) { stopGo(); return null; } }
  let w = g.way[g.i]; while (w && Math.hypot(w[0] - me.x, w[1] - me.z) < (g.i < g.way.length - 1 ? .45 : .22)) w = g.way[++g.i]; if (!w) { stopGo(); return null; }
  const l = g.way.slice(g.i + 1).reduce((s, q, i) => s + Math.hypot(q[0] - g.way[g.i + i][0], q[1] - g.way[g.i + i][1]), Math.hypot(w[0] - me.x, w[1] - me.z)), fast = g.run || (!G.room && l > 14) || input.run; return { a: Math.atan2(w[0] - me.x, w[1] - me.z), go: Math.min(1, .35 + l * .6), pace: fast ? 6 : 3.2 };
}
let hoverT = 0; function hover(dt) { // show what a click would do
  if (mark.visible) { mark.t += dt; mark.scale.setScalar(1 + .7 * Math.exp(-mark.t * 7)); if (G.ride && mark.t > 1.2) mark.visible = false; } if ((hoverT -= dt) > 0) return; hoverT = .1; const h = input.hover, q = h && G.mode === 'play' && !G.ride && !G.busy ? pickItem(h[0], h[1], camera, place(), things()) : null; const c = q ? 'pointer' : ''; if (canvas.style.cursor !== c) canvas.style.cursor = c; const e = $('#tip'); e.hidden = !q; if (q) { if (e.textContent !== q.n) e.textContent = q.n; e.style.transform = `translate(${Math.min(innerWidth - 190, h[0] + 16)}px,${h[1] + 18}px)`; }
}
function near() { let b = null, bd = 3.4; for (const v of G.vehicles) { const d = Math.hypot(v.x - me.x, v.z - me.z); if (v.own && d < bd) { bd = d; b = v; } } return b; }
function stow(v) { const i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1); v.kept = true; v.v = 0; v.root.visible = false; const h = G.nha?.at || store.get('home', null); if (h) { v.x = h.x; v.z = h.z; } } // your own vehicle stands inside your house: not on the street, not in anybody's way
function unstow(v) { if (!v.kept) return; v.kept = false; v.root.visible = true; if (!G.vehicles.includes(v)) G.vehicles.push(v); }
function mount(v) { if (!v.own) return; unstow(v); stopGo(); G.ride = v; v.root.visible = true; v.v = v.vy = v.r = v.phi = v.dphi = 0; v.air = false; v.gy = undefined; v.up = 0; v.dip = -1.2; v.fell = 0; const D = me.doll; if (D.em) { D.em = null; D.setMood(mood); } if (v.open) { v.lean.add(D.root); sit(D, v.seat); } else if (v.kind === 'bike') { v.lean.add(D.root); sit(D, v.seat); if (mine.look.hat !== 'baohiem') D.setLook({ ...mine.look, hat: 'baohiem' }); } else D.root.visible = false; cam.manual = 9; cam.zoom = 1; me.v = 0; }
function dismount(force) {
  const v = G.ride, D = me.doll; if (force !== true && Math.abs(v.v) > 2.5) { if (!G.offing) toast('Đang dừng xe để bạn xuống'); G.offing = G.t + 7; G.auto = false; return; } G.offing = 0; if (G.pass) alight(false); v.v = v.vy = v.r = 0; v.lean.position.y = v.sag = v.dip = 0; v.lean.rotation.x = 0; G.ride = null; G.auto = false; scene.add(D.root); D.root.visible = true; if (D.look.hat !== mine.look.hat) D.setLook(mine.look);
  const s = Math.sin(v.a), c = Math.cos(v.a), o = v.kind === 'car' ? 1.7 : .95; let p; const kerb = G.world.code(v.x - c * (o + .3), v.z + s * (o + .3)) === 2 && G.world.code(v.x + c * (o + .3), v.z - s * (o + .3)) !== 2; for (const e of kerb ? [-1, 1, 0] : [1, -1, 0]) { p = e ? { x: v.x + c * o * e, z: v.z - s * o * e } : { x: v.x - s * 3, z: v.z - c * 3 }; const q = { ...p }; if (!G.world.resolve(q, .32)) break; p = q; }
  me.x = p.x; me.z = p.z; me.y = ground(p.x, p.z); me.a = v.a; me.v = 0; me.air = false; v.lean.rotation.z = v.kind === 'bike' ? .1 : 0; v.tilt = 0; document.documentElement.dataset.ride = ''; hudT = 0; cam.clear = .6; input.release?.();
}
function call(kind, quiet) { // bring your own bike or car to the nearest street, free of charge: what it costs is settled in goi.js
  if (G.room || G.perch) { toast('Ra ngoài rồi hãy gọi xe'); return; } if (G.ride) { toast('Xuống xe trước đã'); return; } const v = G.mine[kind], r = G.world.nearestRoad(me.x, me.z); if (!r || r.d > 90) { toast('Ở đây xa đường quá, xe không vào được'); return; }
  unstow(v); const s = Math.sin(r.a), c = Math.cos(r.a), e = Math.max(0, r.r.w / 2 - 1.6); v.x = r.x - c * e; v.z = r.z + s * e; if (Math.hypot(v.x - me.x, v.z - me.z) < 2.2) { v.x += s * 3; v.z += c * 3; } v.a = r.a; v.v = 0; settle(v, 0, true);
  if (!quiet) toast(`${[...BIKES, ...CARS].find(q => q.id === v.type)?.n || 'Xe'} của bạn đang chờ trên đường ${r.r.n || 'gần đây'}`); return true;
}
function unstick() { stopGo(); if (G.trip) { endTrip(true); return; } if (G.room) { me.x = G.room.start.x; me.z = G.room.start.z; me.y = 0; return; } G.perch = null; const o = G.ride || me, r = G.world.nearestRoad(o.x, o.z); o.x = r.x; o.z = r.z; o.a = r.a; o.v = 0; if (G.ride) settle(o, 0, true); else me.y = ground(r.x, r.z); cam.yaw = r.a; }

// ---------- moving between places, with a fade ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fade(text, work) {
  if (G.busy) return; G.busy = true; stopGo(); const f = $('#fade'); f.querySelector('b').textContent = text || ''; f.classList.add('on'); input.release?.();
  try { await wait(380); try { await work(); } catch (e) { console.error(e); toast('Chưa vào được nơi này, bạn thử lại nhé'); } cam.clear = 1; await wait(120); }
  finally { f.classList.remove('on'); G.busy = false; }
}
async function settleWorld(x, z, max = 9000) { const t = performance.now(); while (!G.world.stream(x, z, G.view, 45) && performance.now() - t < max) await wait(0); }
function leaveRoom() { if (!G.room) return; for (const w of G.folk) w.p.root.visible = false; G.room = null; scene.add(me.doll.root); $('#mini').classList.remove('off'); }
function goTo(name, x, z, a, then) { return fade(name, async () => { stopRoute(); leaveRoom(); if (G.trip) endTrip(true); G.perch = null; if (G.ride) dismount(true); await settleWorld(x, z); const q = { x, z }; G.world.resolve(q, .4); Object.assign(me, { x: q.x, z: q.z, a, v: 0, vy: 0, air: false }); me.y = ground(q.x, q.z); cam.yaw = a; cam.pitch = .12; await then?.(); }); }
function travel(id) {
  const p = PLACES.find(q => q.id === id); if (!p) return; return fade(p.n, async () => {
    const W = G.world; stopRoute(); leaveRoom(); G.trip = G.perch = null; if (G.ride) dismount(true); await settleWorld(p.at ? p.at[6] : p.x, p.at ? p.at[7] : p.z); let best = p.at ? { x: p.at[6], z: p.at[7] } : null, bs = 1e9; // a spot on a street or path with a clear view of the place
    const G0 = W.portals.find(o => o.go === p.go && p.go); if (G0 && !p.at) for (const R of [13, 10, 7, 4]) { const q = { x: G0.x - Math.sin(G0.a) * R, z: G0.z - Math.cos(G0.a) * R }; if (p.h || W.resolve({ ...q }, .7)) continue; best = q; break; }
    if (!best) for (const R of p.h ? [40, 50, 60, 72] : [26, 34, 42, 52, 70]) for (let i = 0; i < 32; i++) {
      const t = i * Math.PI / 16, q = W.nearestRoad(p.x + Math.cos(t) * R, p.z + Math.sin(t) * R, true); if (!q || q.d > 9) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z), y = W.height(q.x, q.z) + 1.6; if (d < 20 || y < 2 || W.resolve({ x: q.x, z: q.z }, .9)) continue;
      const u = (d - 13) / d, open = W.clear({ x: q.x, y, z: q.z }, { x: q.x + (p.x - q.x) * u, y: y + 4, z: q.z + (p.z - q.z) * u }), back = W.clear({ x: q.x, y, z: q.z }, { x: q.x - (p.x - q.x) / d * 5, y: y + .8, z: q.z - (p.z - q.z) / d * 5 });
      const side = p.face === undefined ? 0 : 1 - Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - p.face), sc = Math.abs(d - (p.h ? 24 + p.h * .9 : 33)) * .05 + (1 - open) * 6 + (1 - back) * 3 + side * 1.6; if (sc < bs) { bs = sc; best = q; }
    }
    let r = best; if (!r) { let bh = 1e9; for (let i = 0; i < 24; i++) for (const D of p.h ? [p.h * 1.1, 26 + p.h * .6] : [24, 40]) { const f = (p.face ?? 0) + i * .2618, q = { x: p.x + Math.sin(f) * D, z: p.z + Math.cos(f) * D }, h = W.height(q.x, q.z); if (h < 1 || W.resolve({ ...q }, .8)) continue; const c = W.slope(q.x, q.z) * 8 + Math.abs(h - W.height(p.x, p.z)) * .25 + (p.face === undefined ? 0 : (1 - Math.cos(f - p.face)) * 4); if (c < bh) { bh = c; r = q; } } r ??= W.nearestRoad(p.x, p.z, true); } if (r && (W.height(r.x, r.z) < 0.8 || W.resolve({ ...r }, .65))) { const rd = W.nearestRoad(p.x, p.z, true); if (rd && W.height(rd.x, rd.z) >= 0.8) r = rd; } me.x = r.x; me.z = r.z; W.resolve(me, .55); me.y = ground(me.x, me.z); me.v = 0; { const q = p.at ? { x: p.at[8] ?? p.at[0], z: p.at[9] ?? p.at[1] } : p; me.a = cam.yaw = Math.atan2(q.x - me.x, q.z - me.z); if (p.h && p.at) cam.yaw += .13; } cam.pitch = p.at ? (p.h ? -clamp(Math.atan2(W.height(p.at[0], p.at[1]) + p.h * .62 - me.y - 2, Math.hypot(p.at[0] - me.x, p.at[1] - me.z)), 0, .36) : .04) : p.h ? -clamp(Math.atan2(W.height(p.x, p.z) + p.h * .55 - me.y - 2, Math.hypot(p.x - me.x, p.z - me.z)), 0, .33) : .02; G.crowd.clear(); await settleWorld(me.x, me.z); const road = W.nearestRoad(me.x, me.z); if (road && road.d < 90) call('bike', true); G.follow = null;
  });
}
function enter(id, from) {
  return fade(ROOMS[id], async () => {
    if (G.ride) dismount(true); G.auto = false; if (from) G.back = from; const R = getRoom(id, G.world); const h = gameTime().h; if (R.folk && R.dem !== toi(h)) { for (const f of R.folk) f.p.dispose(); R.folk = null; } R.dem = toi(h); if (!R.folk) R.folk = R.people.map(q => { const look = q.look ? { mark: '', bag: '', hatC: '#2f6f8f', ...q.look } : { ...randomLook(Math.random, q.seller ? pick(['lon', 'gia']) : null), ...(q.seller ? { hat: Math.random() < .5 ? 'nonla' : '' } : {}) }, wear = q.look?.top === 'aodai' ? look : theoGio(look, h, true), p = new Person(wear, coarse); p.setMood(q.mood || 'thuong'); R.scene.add(p.root); return { ...q, npc: true, p, look: wear, name: q.name || nameOf(look), y: 0, v: 0, a0: q.a, t: Math.random() * 8, i: 0, like: 0 }; });
    G.folk = R.folk; for (const w of G.folk) w.p.root.visible = true; G.room = R; R.scene.add(me.doll.root); Object.assign(me, { x: R.start.x, z: R.start.z, y: 0, a: R.start.a, v: 0, air: false }); cam.yaw = me.a; cam.pitch = R.tight ? .12 : .1; cam.zoom = 1; renderer.compile(R.scene, camera); $('#mini').classList.add('off'); stick(R.name); await wait(30);
  }).then(() => { const h = G.room?.spots.find(s => s.hint); if (h) toast(h.hint); });
}
function across() { if (G.back?.over) G.back = G.back.over; return exit(); }
function exit() { const q = G.back; return fade('Vũng Tàu', async () => { leaveRoom(); const W = G.world; if (q) { me.x = q.x - Math.sin(q.a) * 2.4; me.z = q.z - Math.cos(q.a) * 2.4; W.resolve(me, .4); me.a = cam.yaw = q.a + Math.PI; } me.y = ground(me.x, me.z); me.v = 0; cam.pitch = .1; await settleWorld(me.x, me.z); }); }
function lookout() { const P = G.world.lookouts[G.room?.id || 'christ'], o = P.r0 ? 1.85 : 0; return fade(P.n, async () => { leaveRoom(); G.perch = P; Object.assign(me, { x: P.x + Math.sin(P.a) * o, z: P.z + Math.cos(P.a) * o, y: P.y, v: 0, a: P.a, air: false }); cam.yaw = P.a; cam.pitch = .12; cam.zoom = 1; await settleWorld(me.x, me.z); }); }
function backInside() { const id = G.perch?.room || 'christ'; return fade(ROOMS[id], async () => { G.perch = null; const R = getRoom(id, G.world), e = R.end; G.folk = R.folk || (R.folk = []); G.room = R; R.scene.add(me.doll.root); Object.assign(me, { x: Math.sin(e.a) * 1.9, z: Math.cos(e.a) * 1.9, y: e.y, a: e.a - Math.PI / 2, v: 0 }); cam.yaw = me.a; $('#mini').classList.add('off'); stick(R.name); }); }

// ---------- camera ----------
function camera3(dt) {
  G.eye?.reset(); if (G.muot?.adminView?.(camera, dt)) { aimCam(); return; } if (G.drone?.view(camera, dt)) { aimCam(); return; } if (G.kit?.view(camera) || G.watch?.view(camera) || G.night?.view(camera) || G.fest?.view(camera, dt)) return; const v = G.ride, W = place(), k = input.touch ? .0062 : .0046; if (input.lookX || input.lookY) cam.manual = 0; else cam.manual += dt;
  if (G.eye?.view(dt)) { aimCam(); return; } cam.yaw = wrap(cam.yaw - input.lookX * k); cam.pitch = clamp(cam.pitch + input.lookY * k, -.35, 1.25); cam.zoom = clamp(cam.zoom + input.zoom * .16, .55, 2.6);
  carried(cam, v, dt, input.lookX || input.lookY); // on foot nothing turns the view but the player
  const o = v || me; let yaw = cam.yaw, pitch = cam.pitch, d = (v ? v.spec.cam[0] + Math.abs(v.v) * .06 : G.trip ? G.trip.far : G.room?.tight ? 2 : G.room ? 3.6 : 4.3) * cam.zoom, up = v ? v.spec.cam[1] * .62 : 1.55 + (G.room ? 0 : G.sea?.up || 0); const T = G.talk; if (T) { yaw = cam.yaw = wrap(cam.yaw + wrap(Math.atan2(T.x - me.x, T.z - me.z) + .75 - cam.yaw) * ease(4, dt)); pitch = .06; d = 2.5; }
  const LK = G.mode === 'look', sv = LK && G.show && !G.room && !G.perch ? G.mine[G.show] : null; if (LK) { // whoever or whatever is being changed fills the space the panel leaves free
    const w = innerWidth, h = innerHeight, p = $('#lpanel').getBoundingClientRect(), t = $('#ltop').getBoundingClientRect(), side = p.left > w * .3, x1 = side ? p.left : w, y1 = side ? h : p.top, y0 = Math.min(t.bottom, y1 - 60), H = me.doll.h, shop = G.shop?.on, close = shop ? G.shop.close : tab === 2 || tab === 0 && part === 2, car = G.show === 'car', [sh, sw, mid] = sv ? (car ? [2.1, 4.9, .72] : [1.45, 2.1, .6]) : close ? shop ? [.74, .62, H - .1] : [.56, .5, H - .13] : [H * 1.16, .9, H * .53];
    yaw = (sv ? sv.a + Math.PI - .75 : me.a + Math.PI - .25) + G.turn; pitch = sv ? .16 : .04; d = Math.max(sh * h / Math.max(60, y1 - y0), sw * h / x1) * 1.06 / (2 * Math.tan(camera.fov * Math.PI / 360)) + (car ? 1.6 : sv ? .5 : .1); up = mid - .15;
    const X = w / 2 - x1 / 2, Y = h / 2 - (y0 + y1) / 2, V = camera.view; if (!V?.enabled || V.offsetX !== X || V.offsetY !== Y || V.fullWidth !== w || V.fullHeight !== h) camera.setViewOffset(w, h, X, Y, w, h);
  } else if (camera.view?.enabled) camera.clearViewOffset();
  const oo = sv || o; const a = new THREE.Vector3(oo.x + (T ? (T.x - me.x) * .5 : 0), oo.y + up - (T ? clamp(1.7 - (T.p?.h || 1.7), 0, .8) * .45 : 0), oo.z + (T ? (T.z - me.z) * .5 : 0));
  const cp = Math.cos(pitch), b = new THREE.Vector3(a.x - Math.sin(yaw) * cp * d, a.y + Math.sin(pitch) * d + (G.mode === 'look' ? 0 : .25), a.z - Math.cos(yaw) * cp * d);
  const q = Math.max(.12, G.perch && !G.trip ? 1 : W.clear(a, b) - .05); if (q < cam.clear - .01) { cam.clear += (q - cam.clear) * ease(22, dt); cam.held = .45; } else if ((cam.held = (cam.held || 0) - dt) < 0) cam.clear += (q - cam.clear) * ease(3, dt); b.lerpVectors(a, b, cam.clear);
  if (G.room) b.y = clamp(b.y, me.y + .35, me.y + G.room.high); else if (G.trip) b.y = Math.max(b.y, W.height(b.x, b.z) + .5); else if (G.perch) b.y = Math.max(b.y, me.y + .5); else b.y = Math.max(b.y, G.world.height(b.x, b.z) + .45, G.world.dung ? G.world.dung.stand(b.x, b.z, me.y, 0) + .35 : 0, .5); if (G.shake > .01) { const k = G.shake * .22; b.x += Math.sin(G.t * 61) * k; b.y += Math.sin(G.t * 73) * k; b.z += Math.cos(G.t * 67) * k; G.shake *= Math.exp(-7 * dt); } const eye = (!!G.perch?.r0 || G.trip && cam.zoom < .6) && !LK; me.doll.root.visible = !eye && !(v && v.kind === 'car' && !v.open); // too narrow up there for a camera behind the back
  if (eye) { b.set(me.x, me.y + (G.trip ? 1.42 : 1.6), me.z); a.set(b.x + Math.sin(yaw) * cp * 5, b.y - .15 - Math.sin(pitch) * 5, b.z + Math.cos(yaw) * cp * 5); } camera.position.copy(b); camera.lookAt(a.x, a.y + (T ? -.42 : .15), a.z); aimCam();
  const f = (innerWidth < innerHeight ? 74 : 62) + (v ? Math.abs(v.v) * .35 : 0); if (Math.abs(camera.fov - f) > .05) { camera.fov += (f - camera.fov) * ease(4, dt); camera.updateProjectionMatrix(); }
}
const dirV = new THREE.Vector3(); function aimCam() { camera.getWorldDirection(dirV); const l = Math.hypot(dirV.x, dirV.z) || 1; cam.x = camera.position.x; cam.z = camera.position.z; cam.dx = dirV.x / l; cam.dz = dirV.z / l; }
function titleCam(t) { const a = 1.95 + Math.sin(t * .05) * .28; camera.position.set(-75 - Math.sin(a) * 200, 46 + Math.sin(t * .08) * 6, 120 - Math.cos(a) * 200 + 40); camera.lookAt(40, 16, -30); aimCam(); }

// ---------- finding the way ----------
const ribbon = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(58,136,238,.36)'; g.fillRect(10, 0, 44, 128); g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(20, 82); g.lineTo(32, 46); g.lineTo(44, 82); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .62, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; return m; })();
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 72, 20, 1, true).translate(0, 36, 0), new THREE.MeshBasicMaterial({ color: '#4d98ff', transparent: true, opacity: .16, depthWrite: false, side: 2, fog: false })); beacon.visible = false; scene.add(ribbon, beacon);
function drawRibbon(R) {
  const W = G.world, P = [], U = [], I = []; if (!G.auto && !R.tail) { const o = G.ride || me; if (ne.R !== R || Math.hypot(o.x - (ne.rx ?? 1e9), o.z - (ne.rz ?? 0)) > 3.5 || ne.i > 20) { ne.rx = o.x; ne.rz = o.z; ne.plan(R, o, G.ride); } else ne.near(o, 1); if (R.len - R.s < 14) ne.tail(R, o, G.ride); }
  const L = ne.ribbon(R, 7.2); let s = 0; while (L.length > 2 && s < 1.5) { s += Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]); L.shift(); } let acc = 0; const short = []; for (let i = 0; i < L.length; i++) { if (i) acc += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); short.push(L[i]); if (acc >= 4.8) break; } if (short.length < 2) { ribbon.geometry.setIndex([]); return; } s = R.s; short.forEach((p, i) => { const a = short[Math.max(0, i - 1)], b = short[Math.min(short.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; if (i) s += Math.hypot(p[0] - short[i - 1][0], p[1] - short[i - 1][1]); for (const e of [-1, 1]) { const x = p[0] - dz / l * e * .36, z = p[1] + dx / l * e * .36; P.push(x, W.top(x, z) + .065, z); U.push(e < 0 ? 0 : 1, s / 2.2); } if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); ribbon.geometry.dispose(); ribbon.geometry = g; R.drawn = R.s; R.shown = true; R.at0 = G.t;
}
function setRoute(dest, quiet) { // dest: { x, z, n }
  if (dest.at) dest = { x: dest.at[6], z: dest.at[7], n: dest.n };
  const o = G.ride || (G.room || G.perch ? G.back || me : me), R = G.nav.route(o.x, o.z, dest.x, dest.z, !!G.ride, G.ride?.a); if (!R) { toast('Chưa tìm được đường tới đó'); return false; } R.n = dest.n || 'điểm đã chọn'; R.drive = !!G.ride; G.route = R; ne.reset(); beacon.position.set(dest.x, G.world.height(dest.x, dest.z), dest.z); if (!quiet) toast(`Chỉ đường tới ${R.n}`); $('#route').hidden = false; guideT = 0; return true;
}
function stopRoute() { G.route = null; G.auto = false; ribbon.visible = beacon.visible = false; $('#route').hidden = true; }
let guideT = 0;
function guide(dt) {
  if (passer.jam && !(G.auto && G.ride && G.route)) passer.off();
  const R = G.route, on = !!R && !G.room && !G.perch; ribbon.visible = beacon.visible = on; if (!on) return; ribbon.material.map.offset.y = -(G.t * .65 % 1); if ((guideT -= dt) > 0) return; guideT = .14; const o = G.ride || me; if (R.drive !== !!G.ride && !G.auto) { const d = { x: R.x, z: R.z, n: R.n }; setRoute(d, true); return; }
  const off = G.nav.follow(R, o.x, o.z), direct = Math.hypot(R.x - o.x, R.z - o.z); if (G.ride ? G.auto ? R.docked : direct < 9 || R.len - R.s < 9 : R.tail ? direct < 1.6 || R.done : direct < 3 || R.len - R.s < 2.5 && (R.tail === null || !G.auto)) { const far = direct > 25; toast(far ? `Hết đường xe. ${R.n} ở ngay phía trước` : `Đã tới ${R.n}`); sound.chime(); if (far && G.ride) { G.auto = false; stopRoute(); } else stopRoute(); return; }
  if (off > 32 && !R.tail && G.t > (R.retry || 0)) { const a = G.auto; if (!setRoute({ x: R.x, z: R.z, n: R.n }, true)) R.retry = G.t + 4; else { G.route.retry = G.t + 4; G.auto = a; } return; }
  if (!R.shown || Math.abs(R.s - (R.drawn || 0)) > .6 || G.t - R.at0 > .22) drawRibbon(R); const q = G.nav.say(R); $('#route b').textContent = q.big; $('#route .say').textContent = q.text; $('#route small').textContent = `${R.n}, còn ${q.left}`; $('#route svg').style.transform = `rotate(${[0, 90, 180][Math.abs(q.dir)] * (q.dir < 0 ? -1 : 1)}deg)`; $('#auto').textContent = G.auto ? 'Tự lái: bật' : G.ride ? 'Tự lái' : 'Tự đi'; $('#auto').classList.toggle('on', G.auto);
}
function pilot(dt) { // steer along the route: returns controls for the vehicle, or a heading for walking
  const R = G.route, v = G.ride, o = v || me; if (!v?.hired && (Math.hypot(input.mx, input.my) > .35 || input.brake)) { G.auto = false; toast('Bạn cầm lái rồi nhé'); guideT = 0; return null; } G.nav.follow(R, o.x, o.z);
  if (!v) { const q = ne.walk(dt, R, me), p = q.p; if (q.end) R.done = true; if (q.closed && closed(R)) return null; stuck(dt, ne.fails > 6 ? 0 : 9, R); return { a: Math.atan2(p.x - me.x, p.z - me.z), go: 1, pace: 5 }; }
  const r = G.world.nearestRoad(v.x, v.z), base = r ? laneOf(r.r, v.kind) : 0, end = R.len - R.s < 60 ? pullIn(G.world, R, v) : R.len;
  let want = v.cap || (v.kind === 'bike' ? 11.5 : 12.5); if (v.lim) want = Math.min(want, (v.lim + EASY * .8) / KMH); for (const t of R.turns) if (t.s > R.s - 2 && t.s < R.s + 60) want = Math.min(want, Math.max(3.6, (t.s - R.s) * .28 + 3.2)); want = Math.min(want, R.len - R.s < 60 ? Math.max(0, (end - R.s) * .42) + (end - R.s > .5 ? .5 : 0) : 99); if (R.len - R.s < 60 && (end - R.s < .6 || end - R.s < 7 && (R.idle = Math.abs(v.v) < .35 ? (R.idle || 0) + dt : 0) > 3)) { if (Math.abs(v.v) < .4) R.docked = true; return { gas: clamp(-v.v * 1.2, -1, 1), turn: 0, stop: 1 }; } if (v.pause > 0) return { gas: clamp(-v.v * 1.2, -1, 1), turn: 0, stop: 1 }; if (v.halt) want = Math.min(want, v.rest > 0 ? 0 : Math.max(.6, (v.halt - R.s - 1) * .42));
  if (passer.v !== v) { passer.off(); passer.v = v; } const all = solid(), P = passer.step(dt, v, R, r, base, want, all.filter(o => !o.red)), N = ne.drive(dt, R, v, P.lane, [...all, ...G.crowd.list], P.jam, want), da = wrap(Math.atan2(N.p.x - v.x, N.p.z - v.z) - v.a); if (N.closed && closed(R)) return { gas: 0, turn: 0 };
  want = Math.min(P.go ? want + 1.2 : want, P.max, N.max) * (1 - Math.min(.65, Math.abs(da) * .8)); if (Math.abs(da) > .5) want = Math.min(want, 3); ne.dbg = [want, P.max, N.max]; const lit = G.den.limit(v), held = lit < 99 || ne.block?.red; want = Math.min(want, lit); const rest = v.rest > 0 || v.halt && want < .3 || held;
  if (v.hired && !R.faced && R.s < 4 && Math.abs(v.v) < 3) { R.faced = true; if (Math.abs(da) > 1.5) { const f = R.along(Math.min(R.len, R.s + 3)), e = R.along(R.s); v.a = Math.atan2(f[0] - e[0], f[1] - e[1]); v.v = 0; } } // the driver has already turned round when you get on
  if (Math.hypot(v.x - (ne.ax ?? 1e9), v.z - (ne.az ?? 0)) > 2.5 || rest || ne.block && ne.held < 25) { ne.ax = v.x; ne.az = v.z; ne.sat = 0; } else if ((ne.sat += dt) > 8) { ne.sat = 0; ne.back = 0; still = 99; stuck(dt, 0, R); return { gas: 0, turn: 0 }; }
  if (ne.back > 0) { ne.back -= dt; return { gas: clamp((-2.2 - v.v) * .9, -1, 1), turn: clamp(da * 2.1, -1, 1) }; } ne.jam = !rest && !ne.block && Math.abs(v.v) < .4 ? (ne.jam || 0) + dt : 0; if (ne.jam > (Math.abs(da) > .9 ? .5 : 1.4)) { ne.jam = 0; ne.back = 1.6 + Math.random() * 1.2; ne.t = 2.9; } // nose against something: back out and try again
  return { gas: clamp((want - v.v) * .7, -1, 1), turn: clamp(-da * 2.1, -1, 1) };
}
const ne = G.ne = new Ne({ G, me, bubble: (w, t) => bubble(w, t), horn: k => sound.horn(k) });
function closed(R) { // this street is shut: remember it and go another way
  const q = ne.blockedAt(), a = G.auto; ne.wall = 0; if (!q || (R.closed = (G.shuts || 0)) > 40 || !G.nav.close(q.x, q.z, R.drive)) return false; G.shuts = R.closed + 1; const ok = setRoute({ x: R.x, z: R.z, n: R.n }, true); G.auto = ok && a; return ok; }
const passer = G.passer = new Pass(() => G.world); let still = 0; function stuck(dt, v, R) { still = v < .5 ? still + dt : 0; if (still < 9) return; still = 0; const o = G.ride || me, p = R.along(Math.min(R.len, R.s + 7)), q = R.along(Math.min(R.len, R.s + 9)); o.x = p[0]; o.z = p[1]; o.a = Math.atan2(q[0] - p[0], q[1] - p[1]); o.v = 1; if (G.ride) settle(o, 0, true); }

// ---------- keys: only your own vehicles, or one whose key you found ----------
const VT_VNAME = { vtcart: 'xe điện du lịch', vtcyclo: 'xích lô', vtbus: 'xe buýt', vtvan: 'xe 16 chỗ', vtsedan: 'sedan', vtmpv: 'xe 7 chỗ', vthatch: 'hatchback', vttruck: 'xe tải', vtbike_city: 'xe tay ga', vtbike_retro: 'xe cổ', vtbike_sport: 'xe thể thao', vtbike_electric: 'xe máy điện' };
const HUE = { '#c8232c': 'đỏ', '#2c5da8': 'xanh dương', '#6a7480': 'xám', '#e9e6de': 'trắng', '#3f7f6b': 'xanh lá', '#d98a1f': 'cam' }, vname = p => `${VT_VNAME[p.type] || [...BIKES, ...CARS].find(q => q.id === p.type)?.n.toLowerCase() || 'xe'} ${HUE[p.c] || ''}`.trim(), cap = s => s[0].toUpperCase() + s.slice(1);
G.keys = (Array.isArray(store.get('khoa', [])) ? store.get('khoa', []) : []).filter(k => k && k.id && Number.isFinite(k.x) && Number.isFinite(k.z) && HUE[k.c]); G.finds = new Map(); let keyT = 0;
const hasKey = p => G.keys.some(k => k.id === p.id);
function useParked(p) { // the action beside somebody's parked vehicle
  if (!hasKey(p)) { sound.locked(); toast(`${cap(vname(p))} này khóa rồi, cần đúng chìa khóa của nó`); me.doll.emote('khoa'); return; }
  G.world.takeParked(p); const v = addVehicle(p.kind, p.c, p.x, p.z, p.a, p.type); v.pid = p.id; sound.unlock(); mount(v); toast(`Mở khóa được ${vname(p)} rồi!`);
}
function pickKey(id, f) {
  const p = f.key.p; G.finds.delete(id); f.o.removeFromParent(); G.keys.push({ id: p.id, kind: p.kind, type: p.type, c: p.c, x: +p.x.toFixed(1), z: +p.z.toFixed(1) }); if (G.keys.length > 40) G.keys.shift(); store.set('khoa', G.keys); sound.unlock(); me.doll.emote('mung');
  toast(`Nhặt được chìa khóa ${vname(p)}, xe đỗ cách đây ${Math.round(Math.hypot(p.x - me.x, p.z - me.z))} m`); if (!G.route) setRoute({ x: p.x, z: p.z, n: vname(p) }, true); listKeys();
}
function keysTick(dt) {
  const W = G.world; if ((keyT -= dt) < 0) { keyT = .4; const near = new Set(); if (!G.room && !G.perch) for (const ch of W.chunks.values()) { const q = ch.stage === 2 && ch.key; if (!q || hasKey(q.p) || W.taken.has(q.p.id) || Math.hypot(q.x - me.x, q.z - me.z) > 120) continue; near.add(q.p.id); if (!G.finds.has(q.p.id)) { const o = makeKey(q.p.c); o.position.set(q.x, W.height(q.x, q.z) + .14 + W.up(q.x, q.z), q.z); scene.add(o); G.finds.set(q.p.id, { key: q, o }); } } for (const [id, f] of G.finds) if (!near.has(id)) { f.o.removeFromParent(); f.o.key.geometry.dispose(); G.finds.delete(id); } }
  for (const [id, f] of G.finds) { f.o.key.rotation.y = G.t * 2.4; f.o.key.position.y = .1 + Math.abs(Math.sin(G.t * 2.6)) * .16; if (!G.ride && !G.room && Math.hypot(f.key.x - me.x, f.key.z - me.z) < 1.25) pickKey(id, f); }
}
const keyPins = () => [...G.finds.values()].map(f => f.key);
function listKeys() { $('#keys').innerHTML = G.keys.length ? G.keys.map((k, i) => `<button type="button" data-i="${i}">${cap(vname(k))}<small>${G.vehicles.some(v => v.pid === k.id) ? 'Bạn đang dùng xe này' : 'Đang đỗ, bấm để chỉ đường'}</small></button>`).join('') : '<p>Chưa nhặt được chìa nào. Chìa khóa rơi trên vỉa hè, hiện thành ô vàng trên bản đồ nhỏ.</p>'; }
$('#keys').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = G.keys[b.dataset.i], v = G.vehicles.find(v => v.pid === k.id); menu(false); setRoute({ x: (v || k).x, z: (v || k).z, n: vname(k) }); };

// ---------- giving someone a lift ----------
G.pass = null;
const REFUSE = w => w.look.age === 'be' ? 'Mẹ dặn con không đi xe với người lạ ạ!' : w.local ? 'Mình phải ở đây, lúc khác nha!' : w.p.mood === 'gian' ? 'Thôi, đang bực, để mình đi bộ.' : w.lead || G.crowd.list.some(q => q.lead === w) ? 'Mình đang đi chung với người ta, bỏ giữa đường kỳ lắm.' : (w.luck ??= Math.random()) < goes(w) ? null : (w.nope ??= pick(T.NOPE));
const goes = w => { const v = likes(w); return (v >= 8 ? 1 : v >= 5 ? .8 : v >= 2 ? .5 : .25) * (G.civic?.low ? .5 : 1) + (w.p.mood === 'vui' ? .05 : 0); }; // strangers mostly say no, friends mostly say yes
function invite(w) { // returns what they say
  const no = REFUSE(w); if (no) { w.shy = likes(w); return no; } if (G.pass) return 'Xe bạn hết chỗ rồi mà!'; if (G.follow && G.follow !== w) { G.follow.t = 0; } G.follow = w; w.state = 'follow'; w.t = 150; if (!G.ride && !G.vehicles.some(v => v.own && Math.hypot(v.x - me.x, v.z - me.z) < 45)) setTimeout(() => toast('Xe bạn đang ở xa. Bấm Gọi xe máy để có người chạy tới'), 2600); return pick(T.YES);
}
function board(w) {
  const v = G.ride, C = G.crowd; if (!v || G.pass || G.follow !== w) return false; C.list.splice(C.list.indexOf(w), 1); G.follow = null; const p = w.p; if (v.kind === 'bike') p.setLook({ ...w.look, hat: 'baohiem', cane: 0 }); v.lean.add(p.root); sit(p, v.seat2); p.root.visible = v.kind === 'bike' || v.open; if (p.mesh) p.mesh.castShadow = true; p.sqv = -2.5; v.dip = (v.dip || 0) - 1.6;
  const L = PLACES.filter(q => { const d = Math.hypot(q.x - v.x, q.z - v.z); return d > 350 && d < 5000; }).sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z)).slice(0, 7); G.pass = { w, v, dest: pick(L.length ? L : PLACES), t: 0, x0: v.x, z0: v.z }; { const D = G.pass.dest, r = G.world.nearestRoad(D.x, D.z); G.pass.reach = Math.max(D.r, 55, r ? Math.hypot(r.x - D.x, r.z - D.z) + 30 : 0); } w.x = v.x; w.z = v.z; bubble(w, `Cho mình tới ${G.pass.dest.n} nhé!`); setRoute(G.pass.dest, true); $('#lift').hidden = false; $('#lift span').textContent = `Đang chở ${w.name} tới ${G.pass.dest.n}`; return true;
}
function alight(done) { // the passenger steps off beside the vehicle
  const P = G.pass; if (!P) return; const { w, v } = P, s = Math.sin(v.a), c = Math.cos(v.a), o = v.kind === 'car' ? 1.9 : 1.15; G.pass = null; $('#lift').hidden = true; scene.add(w.p.root); w.p.setLook(w.look); w.p.root.visible = true; let q; for (const e of [-1, 1]) { q = { x: v.x + c * o * e, z: v.z - s * o * e }; if (!G.world.resolve({ ...q }, .3)) break; } G.world.resolve(q, .3); Object.assign(w, { x: q.x, z: q.z, y: v.y, a: v.a, v: 0, lead: null, path: null, k: 0 }); w.p.root.position.set(w.x, w.y, w.z); w.p.root.rotation.set(0, w.a, 0); w.p.sqv = -3; G.crowd.list.push(w);
  if (done) { w.state = 'look'; w.t = 5; G.lifts = (store.get('cuoc', 0) || 0) + 1; store.set('cuoc', G.lifts); addLike(w, 3); w.p.setMood('vui'); w.p.emote('vay'); bubble(w, pick(T.DONE)); sound.chime(); toast(`Đã chở ${w.name} tới ${P.dest.n}. Tổng cộng ${G.lifts} chuyến`); G.hush = G.t + 3; if (G.route?.n === P.dest.n) stopRoute(); G.life.fare({ ...P, w }); }
  else { w.state = 'follow'; w.t = 60; G.follow = w; }
}
function dropOff() { const w = G.pass?.w; if (!w) return; if (Math.abs(G.ride?.v || 0) > 2) { toast('Dừng xe rồi hãy cho người ta xuống'); return; } const n = G.pass.dest.n; alight(false); G.follow = null; w.state = 'look'; w.t = 4; bubble(w, 'Ừ, mình xuống đây cũng được.'); if (G.route?.n === n) stopRoute(); }
$('#drop').onclick = dropOff;
function stall() { // somewhere to buy something right here
  if (G.room?.shop && G.room.shop !== 'sieu') return { n: G.room.shop === 'toc' ? 'Làm tóc' : 'Mua quần áo', go: () => G.shop.open(G.room.shop) };
  if (!G.room && G.world?.chunks) {
    for (const ch of G.world.chunks.values()) {
      if (ch.stage !== 2 || Math.hypot(ch.x - me.x, ch.z - me.z) > 160) continue;
      for (const m of ch.vends || []) if (Math.hypot(m[0] - me.x, m[2] - me.z) < 3.8) return { n: 'Mua nước tự động', go: () => G.kit.shop('tunuoc', null, 'Tủ nước tự động') };
      for (const d of ch.drinkStalls || []) if (Math.hypot(d[0] - me.x, d[2] - me.z) < 4.2) return { n: 'Quán nước vỉa hè', go: () => G.kit.shop('vianhe', null, 'Quán nước vỉa hè') };
    }
  }
  const p = G.room ? /^cf-|market|^sh-/.test(G.room.id || '') && { n: ROOMS[G.room.id] || 'Quầy hàng' } : PLACES.find(p => p.c === 'an' && Math.hypot(...(p.at ? [p.at[0] - me.x, p.at[1] - me.z] : [p.x - me.x, p.z - me.z])) < 14); return p ? { n: 'Mua đồ ăn, thức uống', go: () => G.kit.shop('an', null, p.n) } : null;
}
function lift(dt) {
  for (const o of solid()) if (shove(o, dt, G.world)) settle(o, dt); for (const o of G.vehicles) if (o.fell && o !== G.ride) o.lean.rotation.z += (1.32 * o.fell - o.lean.rotation.z) * ease(6, dt); const v = G.ride;
  G.can2 = null; if (v?.hired?.bus) { G.can2 = G.cong.second(v); return; } if (v?.hired) { if (G.route) G.can2 = { n: 'Tới nơi luôn', go: () => G.goi.skip() }; return; } if (v && !G.pass && Math.abs(v.v) < 2.5) { let b = null, bd = 3.6; for (const w of G.crowd.list) { const d = Math.hypot(w.x - v.x, w.z - v.z); if (d < bd && w.look.age !== 'be' && !w.local && !w.keep && w.state !== 'follow' && !(w.shy >= likes(w))) { bd = d; b = w; } } if (b) G.can2 = { n: `Chở ${b.name}`, go: () => bubble(b, invite(b)) }; }
  if (!v && !G.can2) G.can2 = !G.room && !G.perch && !G.trip && G.mode === 'play' && (G.sao.offer() || (G.hitch.offer() || G.book.offer())) || G.nha.offer() || G.cong.offer() || G.bai.offer() || G.tap.offer() || G.sea.offer() || G.doithuong?.offer() || stall(); const P = G.pass; if (!P) return; const w = P.w; Object.assign(w, { x: P.v.x, z: P.v.z, y: P.v.y + (P.v.kind === 'bike' ? .25 : -.2), a: P.v.a }); P.t += dt; w.p.update(dt, { mode: P.v.kind === 'bike' ? 'pill' : 'seat' }); const d = Math.hypot(P.dest.x - w.x, P.dest.z - w.z), ends = d < P.reach || (P.near && !G.route); if (G.route?.n === P.dest.n) P.near = G.route.len - G.route.s < 40; if (ends && Math.abs(P.v.v) < 1.6) alight(true); else if (ends && !P.said) { P.said = 1; bubble(w, 'Tới nơi rồi, dừng ở đây nha!'); } else if (P.t > 22 && Math.random() < dt / 24) bubble(w, pick(T.RIDE)); if (Math.abs(P.v.v) > 17 && !P.fast) { P.fast = 1; w.p.setMood('ngac'); bubble(w, pick(T.FAST)); }
}

// ---------- words over heads ----------
const bubbles = new Map(), tmp = new THREE.Vector3();
function bubble(o, text, kind = 'say') { if (kind === 'say' && G.mode === 'play') G.quote?.heard(o, text); if (kind === 'say' && (G.mode === 'play' || G.mode === 'talk')) G.audio?.say(o, text, o === me); let b = bubbles.get(o); if (!b) { b = { e: document.createElement('div') }; $('#bubbles').append(b.e); bubbles.set(o, b); } b.e.className = kind; b.e.textContent = text; b.t = Math.max(2.4, text.length * .075 + 1.4); }
function drawBubbles(dt) { for (const [o, b] of bubbles) { b.t -= dt; if (b.t < 0 || (o.p && !o.p.root.parent)) { b.e.remove(); bubbles.delete(o); continue; } tmp.set(o.x, o.y + (o === me && G.ride ? 2.25 : ((o.p || o.doll)?.h ?? 1.7) + .32), o.z).project(camera); const v = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.hypot(o.x - me.x, o.z - me.z) < 45; b.e.hidden = !v; if (v) b.e.style.transform = `translate(-50%,-100%) translate(${(tmp.x * .5 + .5) * innerWidth}px,${(.5 - tmp.y * .5) * innerHeight}px)`; } }

// ---------- feelings, talking ----------
let mood = store.get('mood', 'thuong');
function setMood(m) { if (G.expr) { mood = G.expr.setMood(m); return; } mood = m; store.set('mood', m); if (me.doll.em) me.doll.em.back = m; me.doll.setMood(m); face($('#meface'), mine.look, m); for (const b of document.querySelectorAll('#moods button')) b.setAttribute('aria-pressed', b.dataset.id === m); }
function face(c, look, m) { const run = c.run = (c.run || 0) + 1; return portrait(renderer, look, m, c.width).then(q => { if (!q || run !== c.run) return; const g = c.getContext('2d'), W = c.width; g.putImageData(q, 0, 0); g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }); }
function act(id) { if (G.expr) { G.expr.act(id); return; } if (G.ride) { toast('Xuống xe rồi hãy làm động tác nhé'); return; } me.v = 0; me.doll.emote(id); G.net?.send('emo', { k: id }); if (id === 'vay') for (const w of G.room ? G.folk : G.crowd.list) if (Math.hypot(w.x - me.x, w.z - me.z) < 9 && w.p.mood !== 'gian') setTimeout(() => w.p.emote('vay'), 350 + Math.random() * 500); }
const likeKey = w => w.peer ? 'p:' + w.uid : w.local ? 'l:' + w.local : null, likes = w => { const k = likeKey(w); return k ? mine.likes[k] || 0 : w.like || 0; }, addLike = (w, n) => { const v = clamp(likes(w) + n, -5, 20), k = likeKey(w); if (k) { mine.likes[k] = v; store.set('likes', mine.likes); } else w.like = v; return v; };
function talkTo(w) { stopGo(); G.talk = w; w.p.upgrade(1); if (w.npc && !G.room) w.state = 'talk'; G.mode = 'talk'; input.on = false; input.keys.clear(); G.auto = false; me.v = 0; me.a = Math.atan2(w.x - me.x, w.z - me.z); closeSheets(); $('#talk').hidden = false; $('#hud').classList.add('talking'); $('#talk h2').textContent = w.name; { const r = w.npc && !w.say ? [T.title(w), about(w)].filter(Boolean).join(', ') : w.npc ? T.title(w) : ''; $('#role').textContent = r; $('#role').hidden = !r; } w.gap = 1.25; if (w.peer) line('', w); else { w.p.emote('noi', w.p.mood); line(w.say ? w.say[0] : ACTS.chao.say(w, null, mine.look), w); } choices(w); }
function line(s, w) { if (w.npc && !w.say) s = voice(w, s); $('#said').textContent = s; G.quote?.heard(w, s, true); face($('#talkface'), w.look, w.p.mood); const v = likes(w); $('#bond').textContent = bond(v); $('#bar2').style.width = clamp(v / 12, 0, 1) * 100 + '%'; }
const ROLE = { banhang: 'rong', veso: 'veso' }, FUN = ['cuoi', 'khen', 'treu', 'bat', 'dapTay', 'nhay', 'om'];
function choices(w, more) {
  const v = likes(w), B = [], buy = w.seller ? 'an' : ROLE[w.vai], need = want(w);
  if (more) { for (const k of FUN) { const a = ACTS[k]; if (!(a.only && a.only !== w.p.mood) && !(a.need && v < a.need)) B.push([k, a.n]); } B.push(['lui', 'Quay lại']); $('#choices').innerHTML = B.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); return; }
  else if (!w.peer && !w.say) { for (const k of ['anui', 'xinloi']) if (ACTS[k].only === w.p.mood) B.push([k, ACTS[k].n]); if (need && G.kit.bag[need]) B.push(['can', `Đưa ${ITEMS[need].n.toLowerCase()}`]); if (buy) B.push(['mua', 'Mua hàng']); B.push(['doi', 'Hôm nay sao rồi?'], ['chuyen', 'Hỏi chuyện'], ['ykien', 'Hỏi ý kiến'], ['quanh', 'Quanh đây có gì?'], ['duong', 'Hỏi đường']); if (!G.room) B.push(['cho', 'Chở đi chơi'], ['giang', 'Xin quá giang']); B.push(['vui', 'Đùa giỡn, động tác'], ['tang', 'Tặng đồ']); if (v >= 2 && w.look.age !== 'be') B.push(['so', 'Xin số điện thoại']); }
  else if (w.peer) for (const [k, n] of [['bat', 'Bắt tay'], ['dapTay', 'Đập tay'], ['nhay', 'Nhảy cùng'], ['om', 'Ôm']]) B.push([`ask:${k}`, n]); else { for (const [k, a] of Object.entries(ACTS)) if (!(a.only && a.only !== w.p.mood) && !(a.need && v < a.need)) B.push([k, a.n]); B.splice(2, 0, ['duong', 'Hỏi đường']); if (!G.room) B.splice(3, 0, ['cho', 'Chở đi chơi']); if (w.shop) B.unshift(['tiem', w.shop === 'toc' ? 'Làm tóc' : w.shop === 'do' ? 'Xem quần áo' : 'Xem đồ đội, đồ đeo']); if (buy && (!w.shop || w.shop === 'sieu')) B.unshift(['mua', w.shop ? 'Mua đồ ăn' : 'Mua hàng']); }
  if (w.peer) B.push(...(G.ban.F.has(w.uid) ? [] : [['banbe', 'Kết bạn']]), ['chat', 'Nhắn tin'], ['theo', 'Chỉ đường tới bạn này'], ['an', 'Ẩn người này'], ['baocao', 'Báo cáo']); B.push(['bye', 'Tạm biệt']); $('#choices').innerHTML = B.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
}
function endTalk() { const w = G.talk; if (!w) return; if (w.npc && !G.room && w.state !== 'follow') { w.state = w.local ? 'stay' : w.path || w.lead ? 'walk' : 'look'; w.t = 6 + Math.random() * 14; } G.talk = null; G.mode = 'play'; input.on = true; input.release?.(); $('#talk').hidden = true; $('#hud').inert = false; $('#hud').classList.remove('talking'); cam.clear = .6; }
$('#choices').onclick = e => {
  const b = e.target.closest('button'), w = G.talk; if (!b || !w) return; const k = b.dataset.k; if (k === 'bye') { if (!w.peer) { bubble(w, T.bye(w)); w.p.emote('vay', w.p.mood); } endTalk(); return; }
  if (k === 'vui' || k === 'lui') { choices(w, k === 'vui'); return; } if (k === 'tang') { G.kit.giveTo(w); return; } if (k === 'can') { G.kit.to = w; G.kit.give(want(w)); return; } if (k === 'tiem') { endTalk(); G.shop.open(w.shop); return; } if (k === 'mua') { endTalk(); G.kit.shop(w.seller ? 'an' : ROLE[w.vai], w); return; } if (k === 'selfie') { endTalk(); w.t = 12; G.kit.photo('selfie'); return; } if (k === 'so') { const s = G.kit.addFriend(w); me.doll.emote('noi'); w.p.emote('noi', w.p.mood); line(s, w); return; }
  if (k === 'doi' || k === 'ykien' || k === 'quanh') { let s; me.doll.emote('noi'); if (k === 'doi') { const n = (w.soul?.part || 0), q = story(w), i = want(w); s = q + (i && !G.kit.bag[i] ? ` (Đang thèm ${ITEMS[i].n.toLowerCase()}.)` : ''); if (n < 3) addLike(w, 1); } else if (k === 'ykien') { const o = opinion(w); bubble(me, o.ask); s = o.s; } else s = around(w, G.room ? [] : G.crowd.list, { low: G.civic.low, fell: G.fell > G.t - 60, money: G.kit.money }); w.p.emote('noi', w.p.mood); line(s, w); choices(w); return; }
  if (k === 'an') { const n = w.name; endTalk(); G.net.mute(w); toast(`Đã ẩn ${n}`); return; }
  if (k === 'baocao') { const uid = w.uid, n = w.name; endTalk(); G.life.ask(`Báo cáo ${n}`, 'Chọn lý do gửi cho chủ game (người kia không biết):', [['Ngôn từ không phù hợp', () => sendReport(uid, n, 'ngon-tu')], ['Làm phiền / spam', () => sendReport(uid, n, 'spam')], ['Tên không phù hợp', () => sendReport(uid, n, 'ten')], ['Hủy', null]]); return; } if (k === 'chat') { endTalk(); openChat(w); return; } if (k === 'banbe') { endTalk(); G.ban.add(w.uid, w.name); return; } if (k === 'theo') { endTalk(); setRoute({ x: w.x, z: w.z, n: w.name }); return; } if (k.startsWith('ask:')) { G.net.ask(w, k.slice(4)); line(`Đang chờ ${w.name} trả lời…`, w); return; }
  if (k === 'giang') { const [t, ok] = G.hitch.beg(w); line(t, w); w.p.emote('noi', w.p.mood); if (ok) { endTalk(); G.hitch.go(w); } return; }
  if (k === 'cho') { const s = invite(w); line(s, w); w.p.emote('noi', w.p.mood); if (G.follow === w) { endTalk(); bubble(w, s); toast(`${w.name} đi cùng bạn. Lên xe là chở được`); } return; }
  if (k === 'duong') { const L = PLACES.map(p => [Math.hypot(p.x - me.x, p.z - me.z), p]).filter(q => q[0] > 120).sort((a, b) => a[0] - b[0]), out = [...L.filter(q => !G.visited.has(q[1].id)).slice(0, 4), ...L.filter(q => G.visited.has(q[1].id))].slice(0, 5); line('Bạn muốn tới đâu? Mình chỉ cho.', w); w.p.emote('noi', w.p.mood); $('#choices').innerHTML = out.map(([d, p]) => `<button type="button" data-k="to:${p.id}">${esc(p.n)}</button>`).join('') + '<button type="button" data-k="lai">Để sau</button>'; return; }
  if (k === 'lai') { line('Ừ, cần gì cứ hỏi nha.', w); choices(w); return; } if (k.startsWith('to:')) { const p = PLACES.find(q => q.id === k.slice(3)); addLike(w, 1); endTalk(); bubble(w, 'Cứ theo vạch xanh trên đường là tới!'); if (G.room) G.pending = p; else setRoute(p); return; }
  const a = ACTS[k], here = placeAt(me.x, me.z); w.used = w.used || {}; w.used[k] = (w.used[k] || 0) + 1; let r = k === 'chuyen' && w.say ? w.say[w.used[k] % w.say.length] : a.say(w, here, mine.look), it = a.it, mo = a.mood, like = a.like, s = r; if (r.s) { s = r.s; if (r.mine) bubble(me, r.mine); if (!r.fun) [it, mo, like] = a.flop; } const bored = w.used[k] > 3 && k !== 'chuyen' && k !== 'cuoi'; if (bored) s = pick(T.CHUYEN); me.doll.emote(a.me); w.p.emote(it, mo || w.p.mood); if (mo && w.p.em) w.p.em.back = mo; if (k === 'nhay') sound.chime(); addLike(w, bored ? 0 : like); line(s, w); choices(w, FUN.includes(k) && !w.say);
};

// ---------- other players ----------
const JOIN = { bat: 'bắt tay', dapTay: 'đập tay', nhay: 'nhảy cùng', om: 'ôm' };
const link = {
  join(p) { p.peer = true; p.p = new Person(p.look, coarse); p.x = p.z = p.y = p.a = p.v = 0; p.tag = null; G.peers.set(p.id, p); note(`${p.name} đang ở gần bạn`); online(); G.hunt?.tell(); }, egg(p) { G.hunt?.heard(p); }, look(p) { p.p.setLook(p.look); if (p.tag) { G.world.unlabel(p.tag); p.tag = null; } }, leave(p, quiet) { p.p.dispose(); if (p.veh) p.veh.root.removeFromParent(); if (p.tag) G.world.unlabel(p.tag); G.peers.delete(p.id); if (G.talk === p) endTalk(); if (!quiet && !G.net?.T.shared) note(`${p.name} đã rời thành phố`); online(); },
  state(p) { if (!p.live) { p.live = true; Object.assign(p, { x: p.st.x, y: p.st.y, z: p.st.z, a: p.st.a }); } p.p.em || p.p.setMood(p.st.mood); if (p.p.em) p.p.em.back = p.st.mood; }, say(p, s, priv) { bubble(p, s); note(s, p.name, priv); }, emote(p, k) { p.p.emote(k); },
  ask(p, k) { if (Math.hypot(p.x - me.x, p.z - me.z) > 14 || G.ride) { G.net.answer(p, k, false); return; } const e = $('#invite'); e.querySelector('span').textContent = `${p.name} muốn ${JOIN[k] || k} với bạn`; e.hidden = false; clearTimeout(e.t); const done = yes => { e.hidden = true; clearTimeout(e.t); G.net.answer(p, k, yes); if (yes) together(p, k, false); }; $('#yes').onclick = () => done(true); $('#no').onclick = () => done(false); e.t = setTimeout(() => done(false), 12000); },
  answer(p, k, yes) { if (yes) { if (G.talk === p) endTalk(); together(p, k, true); } else if (G.talk === p) line(`${p.name} chưa sẵn sàng`, p); else toast(`${p.name} chưa sẵn sàng`); },
};
function together(p, k, first) { const d = Math.hypot(p.x - me.x, p.z - me.z) || 1, gap = { om: .42, bat: .85, dapTay: .8, nhay: 1.6 }[k]; if (first) { me.x = p.x + (me.x - p.x) / d * gap; me.z = p.z + (me.z - p.z) / d * gap; } me.a = Math.atan2(p.x - me.x, p.z - me.z); me.v = 0; me.hold = 1.2; setTimeout(() => { me.doll.emote(k); p.p.emote(k); addLike(p, 2); }, first ? 450 : 250); }
function peers(dt) {
  for (const p of G.peers.values()) {
    if (!p.st) continue; const S = p.st, here = S.room === (G.room?.id || ''), R = place(), e = ease(9, dt); if (Math.hypot(S.x - p.x, S.z - p.z) > 40) Object.assign(p, { x: S.x, z: S.z, y: S.y }); const lead = Math.min(G.net?.T.shared ? LEAD : .25, (performance.now() - p.at) / 1000); p.x += (S.x + Math.sin(S.a) * S.v * lead - p.x) * e; p.z += (S.z + Math.cos(S.a) * S.v * lead - p.z) * e; p.y += (S.y - p.y) * e; p.a = wrap(p.a + wrap(S.a - p.a) * e); p.v += (S.v - p.v) * e; p.here = here && p.live; const kind = [null, 'bike', 'car'][S.m] || null;
    if (kind !== (p.veh?.kind || null)) { if (p.veh) { scene.add(p.p.root); p.veh.root.removeFromParent(); p.veh = null; } if (kind) { p.veh = { ...(kind === 'bike' ? makeBike : makeCar)('#2c5da8'), spec: SPEC[kind], v: 0 }; scene.add(p.veh.root); if (kind === 'bike') { p.veh.lean.add(p.p.root); sit(p.p, p.veh.seat); } } }
    const near = Math.hypot(p.x - me.x, p.z - me.z) < G.view.near; if (p.veh) { p.p.root.visible = kind === 'bike'; p.veh.root.visible = p.here && near; if (near) { p.veh.x = p.x; p.veh.z = p.z; p.veh.a = p.a; p.veh.y = p.y; settle(p.veh, dt); for (const w of p.veh.wheels) w.rotation.x += p.v * dt / p.veh.wr; p.p.update(dt, { mode: 'bike' }); } }
    else { const sc = G.room ? G.room.scene : scene; if (p.p.root.parent !== sc) sc.add(p.p.root); p.p.root.visible = p.here && near; if (p.p.root.visible) { p.p.root.position.set(p.x, p.y, p.z); p.p.root.rotation.set(0, p.a, 0); p.p.update(dt, { v: Math.abs(p.v) }); } } if (!p.tag && !G.room) p.tag = G.world.label(p.name, 0, 0, 0, 90); if (p.tag) p.tag.position.set(p.x, p.here ? p.y + (p.veh ? 2.2 : 2.05) : -99, p.z);
  }
}
async function connect(on) { // everyone plays online as a guest; an account only adds a saved copy
  if (!on) { if (G.net) { G.net.close(); G.net = null; } online(); return; } if (G.net || G.joining) return;
  G.joining = true; G.alone = ''; online(); try { if (Online.enabled && !Online.who()) await Online.guest(); const T = Online.enabled ? new Online.CityTransport() : new TabTransport(); if (Online.enabled) mine.id = T.pid; T.onstatus = () => { clearTimeout(G.lateT); if (T.ready) { G.alone = ''; G.hunt?.tell(); } else late(); online(); if (T.ready && !$('#chat').hidden) channels(); }; G.net = new Net(T, mine, link); if (T.shared) late(); } catch (e) { console.warn('online', e.message); G.alone = 'Chưa vào được mạng chơi chung. Bạn vẫn chơi một mình được.'; if (Online.enabled) setTimeout(() => connect(true), 60000); } G.joining = false; online();
}
function late() { clearTimeout(G.lateT); G.lateT = setTimeout(() => { if (G.net && !G.net.T.ready) { G.alone = 'Chưa vào được mạng chơi chung: mất mạng hoặc đang đủ người. Bạn vẫn chơi một mình được.'; online(); } }, 15000); }
function online() { const n = [...G.peers.values()], T = G.net?.T; $('#who').textContent = n.length ? `${n.length} người chơi ở gần: ${n.map(p => p.name).join(', ')}` : !Online.enabled ? 'Chơi online với người khác chưa bật ở bản này. Bạn vẫn nói chuyện được với người trên phố.' : T?.ready ? 'Đã kết nối. Chưa có ai khác quanh đây.' : G.alone || 'Đang kết nối…'; $('#dot').hidden = !n.length; $('#kenh').hidden = !T?.ready || !T.shared; }
async function channels() { const T = G.net?.T, q = $('#kenh select'); if (!T?.ready || !T.shared) return; try { const L = await T.channels(); if (!L.some(c => c.id === T.number)) L.push({ id: T.number, n: 0 }); q.innerHTML = L.map(c => `<option value="${c.id}" ${c.id === T.number ? 'selected' : ''}>Kênh ${c.id}, ${c.n + (c.id === T.number ? 1 : 0)} người</option>`).join(''); } catch (e) { console.warn('online', e.message); } }
$('#kenh select').onchange = e => G.net?.T.join?.(+e.target.value).then(() => toast(`Đã sang kênh ${G.net.T.number}`)).catch(() => toast('Chưa đổi được kênh, bạn thử lại nhé'));
function note(s, who, priv) { const e = document.createElement('p'); if (who) { const b = document.createElement('b'); b.textContent = who + (priv ? ' (riêng)' : '') + ': '; e.append(b); } else e.className = 'sys'; e.append(s); const L = $('#log'); L.append(e); while (L.children.length > 60) L.firstChild.remove(); L.scrollTop = 1e6; }
let whisper = null; function openChat(p) { whisper = p || null; closeSheets(); $('#chat').hidden = false; channels(); $('#msg').placeholder = p ? `Nhắn riêng ${p.name}` : 'Nói gì đó'; $('#msg').focus(); }
function speak(s) { s = G.net ? G.net.say(s, whisper?.id) : s.trim().slice(0, 140); if (!s) return; bubble(me, s); note(s, 'Bạn', !!whisper); if (!G.ride) me.doll.emote('noi', mood); if (!whisper) { const w = G.room ? null : G.crowd.nearest(me.x, me.z, 5); if (w && /chào|hello|hi\b|ơi/i.test(s)) setTimeout(() => { bubble(w, ACTS.chao.say(w)); w.p.emote('vay', w.p.mood); }, 900); } }
$('#say').onsubmit = e => { e.preventDefault(); const m = $('#msg'); speak(m.value); m.value = ''; if (!input.touch) { m.blur(); canvas.focus(); } };

// ---------- the character editor ----------
const cutsOf = f => [{ id: '', n: 'Tóc gốc' }, ...CUTS.filter(c => c.f === f)], SW = 1, PICS = Object.keys(FOLK), own = mine.veh, TABS = [ // [tab, [[part, rows of [name, key, options, colour swatches?, vehicle?]]]]: every part fits on a phone without scrolling
  ['Nhân vật', [['Nam', [['Mẫu nhân vật Nam', 'preset', presetsOf(0), 4]]], ['Nữ', [['Mẫu nhân vật Nữ', 'preset', presetsOf(1), 4]]], ['Mặt của bạn', [['Mặt của bạn', 'mat', [{ id: 'anh', n: 'Ghép ảnh mặt' }, { id: 1, n: 'Mặt thật' }, { id: 0, n: 'Mặt vẽ' }]]]]]],
  ['Dáng', [['Dáng', [['Vóc dáng', 'build', BUILDS], ['Chiều cao', 'scale', TALL]]], ['Màu da', [['Màu da', 'skin', SKINS, SW]]]]],
  ['Tóc, mũ', [['Kiểu tóc', [['Kiểu tóc', 'toc', () => cutsOf(mine.look.f), 3]]], ['Màu tóc', [['Màu tóc', 'hairC', HAIRS, SW]]], ['Mũ', [['Mũ', 'hat', HATS], ['Màu mũ', 'hatC', ['#2f6f8f', '#d8342b', '#f0b429', '#3c8d5f', '#f4efe4', '#22252b'], SW]]], ['Thêm', [['Đeo thêm', 'x', [{ id: 'glasses', n: 'Kính' }, { id: 'bag', n: 'Ba lô' }]]]]]],
  ['Quần áo', [['Kiểu', [['Kiểu quần áo', 'ao', ['aolen', 'mangto', 'colo', 'phao', 'parka', 'dahat', 'jean', 'somi', 'hiphop', 'hocsinh', ''].map(id => OUTFITS.find(o => o.id === id))]]], ['Màu áo', [['Màu áo', 'topC', ['', '#0b8f9c', '#e8442e', '#1685c9', '#f7b118', '#1f9d63', '#fff3da', '#9447a8', '#f0567d', '#25399a', '#262a33'], SW]]], ['Họa tiết', [['Họa tiết áo', 'print', PRINTS.slice(0, 6).map((id, i) => ({ id, n: ['Trơn', 'Sóng biển', 'Hoa', 'Sọc', 'Ca rô', 'Chấm bi'][i] }))], ['Màu họa tiết', 'printC', INKS, SW]]], ['Quần', [['Kiểu quần', 'quan', [['', 'Theo bộ'], ['dai', 'Jeans dài'], ['rong', 'Ống rộng'], ['lung', 'Lửng'], ['sot', 'Sọt']].map(([id, n]) => ({ id, n }))], ['Màu quần, váy', 'botC', ['', '#f0dfbd', '#2b5c9c', '#262a33', '#8a6a45', '#4f7040', '#8b95a3', '#c4543a'], SW]]], ['Giày', [['Giày dép', 'giay', [['', 'Theo bộ'], ['dep', 'Dép lào'], ['trang', 'Giày trắng'], ['den', 'Giày đen'], ['do', 'Giày đỏ'], ['nau', 'Giày nâu'], ['xanh', 'Giày xanh']].map(([id, n]) => ({ id, n }))]]], ['Cổ truyền', [['Đồ truyền thống', 'ao', ['aodai', 'baba', 'codo'].map(id => OUTFITS.find(o => o.id === id))]]]]],
  ['Xe', [['Xe máy', [['Xe máy của bạn', 'k', BIKES, 0, 'bike'], ['Màu xe máy', 'c', PAINTS, SW, 'bike']]], ['Ba, bốn bánh', [['Xe của bạn', 'k', CARS, 0, 'car'], ['Màu xe', 'c', PAINTS, SW, 'car']]]]],
], ROWS = TABS.map(([, S]) => S.flatMap(([, R], s) => R.map(r => ({ r, s }))));
let tab = 0, part = 0, activePreset = '';
const presetMatch = L => PRESETS.find(p => p.id === activePreset)?.id || PRESETS.find(p => p.f === L.f && p.look.m === L.m && p.look.ao === L.ao && p.look.build === L.build && (p.look.toc || '') === (L.toc || '') && (p.look.hat || '') === (L.hat || '') && (p.look.bag || '') === (L.bag || '') && !!p.look.glasses === !!L.glasses && (p.look.gear || []).join() === (L.gear || []).join())?.id || '';
const STARTER_HAIR = new Set(['', 'gon', 'ngoi', 'duoi', 'bob']);
const STARTER_AO = new Set(['', 'jean', 'somi']);
const STARTER_GIAY = new Set(['', 'dep']);
const STARTER_HAT = new Set(['', 'luoitrai']);
function isStarterAllowed(k, v) {
  if (!G.intro) return true;
  if (k === 'skin') return SKINS.slice(0, 4).includes(v);
  if (k === 'toc') return STARTER_HAIR.has(v);
  if (k === 'hairC') return HAIRS.slice(0, 3).includes(v);
  if (k === 'ao') return STARTER_AO.has(v);
  if (k === 'print') return !v;
  if (k === 'giay') return STARTER_GIAY.has(v);
  if (k === 'hat') return STARTER_HAT.has(v);
  if (k === 'x') return false;
  return true;
}
function drawLook() {
  const L = mine.look, pm = presetMatch(L); $('#rand').hidden = !G.intro; $('#homepick').hidden = !!G.intro; $('#ltabs').innerHTML = TABS.map(([n], i) => !G.intro && (i === 2 || i === 3) ? '' : `<button type="button" data-t="${i}" aria-pressed="${i === tab}">${n}</button>`).join(''); $('#lparts').innerHTML = TABS[tab][1].map(([n], i) => `<button type="button" data-p="${i}" aria-pressed="${i === part}">${n}</button>`).join('');
  $('#rows').innerHTML = ROWS[tab].map(({ r: [n, k, O_, c, veh], s }, i) => { const O = typeof O_ === 'function' ? O_() : O_; return `<fieldset class="${s === part ? 'on' : ''}"><legend>${n}</legend><div class="opts${c === 4 ? ' presets' : c === 2 ? ' pics' : c === 3 ? ' cuts' : c ? ' dots' : k === 'mat' ? ' few' : ''}">${O.map((o, j) => { const v = c === SW ? o : o.id, locked = !veh && !isStarterAllowed(k, v), on = c === 4 ? pm === o.id : veh ? own[veh][k] === v : k === 'x' ? !!L[v] : k === 'scale' ? tallOf(L) === v : (L[k] || '') === (v || ''), lAttr = locked ? ' data-locked="1" style="opacity:.48"' : '', lTag = locked ? ' (Cửa hàng)' : ''; return c === 4 ? `<button type="button" class="preset" data-i="${i}" data-j="${j}" title="${esc(o.tag)}" aria-pressed="${on}"><canvas width="112" height="112"></canvas><span>${esc(o.n)}</span><small>${esc(o.tag)}</small></button>` : c === 3 ? `<button type="button" class="cut" data-i="${i}" data-j="${j}" aria-pressed="${on}"${lAttr}><canvas width="120" height="120"></canvas><span>${o.n}${lTag}</span></button>` : c === 2 ? `<button type="button" class="pic" data-i="${i}" data-j="${j}" style="--n:${PICS.indexOf(v)}" aria-label="${o.n}" title="${o.n}" aria-pressed="${on}"></button>` : c ? `<button type="button" class="sw${o ? '' : ' own'}" data-i="${i}" data-j="${j}" style="--c:${o || 'none'}${locked ? ';opacity:.38' : ''}" aria-label="${o ? `${n} ${j + 1}` : `${n} tự nhiên`}" aria-pressed="${on}"${locked ? ' data-locked="1"' : ''}></button>` : `<button type="button" data-i="${i}" data-j="${j}" aria-pressed="${on}"${lAttr}>${o.n}${lTag}</button>`; }).join('')}</div></fieldset>`; }).join('');
  const vehNote = tab === 0 ? `<fieldset class="on" style="margin-top:6px"><legend>Xe đi kèm</legend><div class="opts" style="align-items:center"><span style="font-size:13px;font-weight:700;padding:4px 8px">🏍 ${esc(BIKES.find(q => q.id === own.bike.k)?.n || own.bike.k)} · 🚗 ${esc(CARS.find(q => q.id === own.car.k)?.n || own.car.k)}</span><button type="button" id="goVehTab" class="alt" style="margin-left:auto">Đổi mẫu xe →</button></div></fieldset>` : '';
  if (vehNote) { $('#rows').insertAdjacentHTML('beforeend', vehNote); $('#goVehTab').onclick = () => { tab = 4; part = 0; G.show = 'bike'; nearMine(); drawLook(); $('#rows').scrollTop = 0; }; }
  for (const b of document.querySelectorAll('#rows .preset')) { const O = ROWS[tab][b.dataset.i].r[2]; dressed(b.firstChild, O[b.dataset.j].look, 'body'); }
  for (const b of document.querySelectorAll('#rows .cut')) { const L = { ...mine.look, toc: cutsOf(mine.look.f)[b.dataset.j].id, hat: '', glasses: 0, bag: '', mat: 0, gear: [] }; dressed(b.firstChild, L, 'toc'); }
}
const tallOf = L => TALL.reduce((a, b) => Math.abs(b.id - L.scale) < Math.abs(a.id - L.scale) ? b : a).id;
function wear(L) { mine.look = cleanLook(L); store.set('look', mine.look); me.doll.setLook(mine.look); me.doll.setMood(mood); me.doll.sqv = -1.8; face($('#meface'), mine.look, mood); }
$('#ltabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = +b.dataset.t; part = tab ? 0 : mine.look.f; G.show = tab === 4 ? 'bike' : null; if (G.show) nearMine(); drawLook(); $('#rows').scrollTop = 0; $(`#ltabs [data-t="${tab}"]`).focus({ preventScroll: true }); };
$('#lparts').onclick = e => { const b = e.target.closest('button'); if (!b) return; part = +b.dataset.p; if (tab === 4) { G.show = part ? 'car' : 'bike'; nearMine(); } drawLook(); $(`#lparts [data-p="${part}"]`).focus({ preventScroll: true }); };
$('#rows').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.locked === '1') { toast('Mẫu này sẽ được mở bán tại Cửa hàng trong game!'); return; }
  const [, k, O, c, veh] = ROWS[tab][b.dataset.i].r, o = (typeof O === 'function' ? O() : O)[b.dataset.j], L = { ...mine.look };
  if (k === 'mat' && (o.id === 'anh' || o.id && !G.fit.has)) { G.fit.open(); return; }
  if (veh) { own[veh][k] = c ? o : o.id; store.set('xe', own); G.show = veh; repaint(veh); nearMine(); }
  else if (k === 'preset') { activePreset = o.id; wear({ ...o.look, mat: mine.look.mat, gear: [...(o.look.gear || [])] }); if (o.veh) { for (const vk of ['bike', 'car']) if (o.veh[vk]) { own[vk] = { ...o.veh[vk] }; repaint(vk); } store.set('xe', own); } }
  else { activePreset = ''; if (k === 'x') L[o.id] = L[o.id] ? (o.id === 'glasses' ? 0 : '') : { bag: '#f2692b', glasses: 1 }[o.id]; else L[k] = c === SW ? o : o.id; if ((k === 'quan' || k === 'giay') && !KIT[L.ao]) { L.ao = 'jean'; if (k === 'giay') L.quan ||= 'dai'; } if (k === 'toc') { L.hat = ''; L.gear = (L.gear || []).filter(id => thing(id)?.slot !== 'toc'); } if (k === 'ao') { const was = OUTFITS.find(q => q.id === mine.look.ao); Object.assign(L, { topC: '', botC: '', print: '', quan: '', giay: '' }); if (o.hat) L.hat = o.hat; else if (was?.hat && L.hat === was.hat) L.hat = ''; } if (k === 'm') { if (FOLK[o.id][0] !== L.f) L.scale = TALL[FOLK[o.id][0] ? 1 : 3].id; Object.assign(L, { skin: '', hairC: '', topC: '', botC: '' }); } wear(L); }
  const y = $('#rows').scrollTop; drawLook(); $('#rows').scrollTop = y; $(`#rows [data-i="${b.dataset.i}"][data-j="${b.dataset.j}"]`)?.focus({ preventScroll: true });
};
$('#rand').onclick = () => { activePreset = ''; const L = randomLook(Math.random, pick(['lon', 'lon', 'lon', 'lon', 'gia'])); wear({ ...L, mat: mine.look.mat, skin: pick(SKINS.slice(0, 4)), hairC: pick(HAIRS.slice(0, 3)), ao: pick(['', 'jean', 'somi']), giay: pick(['', 'dep']), hat: pick(['', 'luoitrai']) }); if (tab === 4) for (const k of ['bike', 'car']) { own[k] = { k: pick(k === 'bike' ? BIKES : CARS).id, c: pick(PAINTS) }; repaint(k); } store.set('xe', own); drawLook(); me.doll.emote(pick(['mung', 'vay', 'nhay'])); };
function repaint(kind) { const o = G.mine[kind]; if (G.ride === o) return; const preview = G.mode === 'look' && G.show === kind, i = G.vehicles.indexOf(o), v = addVehicle(kind, own[kind].c, o.x, o.z, o.a, own[kind].k); G.vehicles.pop(); if (i >= 0) G.vehicles[i] = v; G.mine[kind] = v; scrap(o); if (o.kept && !preview) stow(v); else { v.kept = false; v.root.visible = true; v.y += .16; settle(v, 0, true); } }
function scrap(o) { o.root.removeFromParent(); o.root.traverse(m => m.isMesh && !m.isSkinnedMesh && !m.userData.keep && m.geometry.dispose()); }
function nearMine() { if (G.room || G.perch || !G.show) return; const k = G.show, v = G.mine[k]; if (!v) return; if (v.kept || Math.hypot(v.x - me.x, v.z - me.z) > 16) { (G.lent ??= {})[k] ??= [v.x, v.z, v.a, v.kept]; if (!call(k, true)) { unstow(v); v.x = me.x + 2.2; v.z = me.z; v.a = me.a; settle(v, 0, true); } } v.root.visible = true; } // always unstow and show the previewed vehicle; it goes back afterwards
// nobody walks in front of the mirror
function alone() { if (G.mode !== 'look') return; const s = (G.show && G.mine?.[G.show]) || me; for (const w of G.room ? G.folk || [] : [...(G.crowd?.list || []), ...(G.crowd?.traffic || [])]) { const r = w.p?.root || w.root; if (r && Math.hypot(w.x - s.x, w.z - s.z) < 9) r.visible = false; } }
function editLook(open, intro) {
  if (open) { if (G.ride) { menu(false); toast('Xuống xe rồi thay đồ nhé'); return; } closeSheets(); $('#menu').hidden = true; $('#hud').inert = false; input.release?.(); G.mode = 'look'; G.intro = !!intro; G.turn = 0; G.show = null; if (intro && !store.get('made', 0)) { activePreset = PRESETS[0].id; wear({ ...PRESETS[0].look, gear: [...(PRESETS[0].look.gear || [])] }); if (activeCity.id === 'vungtau' && PRESETS[0].veh) { for (const vk of ['bike', 'car']) if (PRESETS[0].veh[vk]) { own[vk] = { ...PRESETS[0].veh[vk] }; repaint(vk); } store.set('xe', own); } } tab = 0; part = mine.look.f; input.on = false; me.v = 0; cam.clear = 1; $('#hud').hidden = true; $('#look').hidden = false; $('#look h2').textContent = intro ? 'Bạn là ai?' : 'Nhân vật của bạn'; $('#lookok').textContent = intro ? 'Hoàn tất nhân vật' : 'Xong'; $('#name').value = mine.name === 'Khách' ? '' : mine.name; drawLook(); me.doll.emote('vay'); }
  else { G.shop?.shut(); for (const k in G.lent || {}) { const v = G.mine?.[k]; if (!v) continue; let kept; [v.x, v.z, v.a, kept] = G.lent[k]; if (kept) stow(v); else settle(v, 0, true); } G.lent = null; if (G.room) for (const w of G.folk || []) w.p?.root && (w.p.root.visible = true); const rawN = $('#name').value.trim(); if (rawN) mine.name = cleanName(rawN); else if (!mine.name) mine.name = 'Khách'; store.set('name', mine.name); store.set('named', 1); store.set('made', 1); const hw = $('#hiwho'); if (hw) hw.innerHTML = `Xin chào, <b>${esc(mine.name)}</b>`; $('#who0').value = mine.name === 'Khách' ? '' : mine.name; G.show = null; G.net?.hi(false); $('#menu').hidden = true; $('#look').hidden = true; $('#hud').hidden = false; $('#hud').inert = false; G.mode = 'play'; input.on = true; input.release?.(); canvas.focus({ preventScroll: true }); if (activeCity.id === 'vungtau') setMood(mood); if (G.intro) { G.intro = false; const openCount = CITIES.filter(c => c.open).length; if (openCount >= 2 && activeCity.id === 'vungtau') { $('#hud').hidden = true; G.mode = 'city'; input.on = false; chooseCity(store.get('city', ''), id => { const prev = cityConfig(store.get('city', '')).id; store.set('city', id); recordFirstCity(store, id); if (id !== prev) { const u = new URL(location.href); u.searchParams.delete('city'); location.href = u.href; return; } $('#hud').hidden = false; $('#hud').inert = false; G.mode = 'play'; input.on = true; canvas.focus({ preventScroll: true }); G.nha?.first?.(); }, { store, kit: G.kit, toast }); } else { recordFirstCity(store, activeCity.id); G.nha?.first?.(); } } }
}
{ let px = null; canvas.addEventListener('pointerdown', e => px = e.clientX); canvas.addEventListener('pointermove', e => { if (G.mode === 'look' && e.buttons && px !== null) G.turn -= (e.clientX - px) * .01; px = e.clientX; }); }
$('#lookok').onclick = () => editLook(false); $('#editlook').onclick = () => editLook(true); $('#shopgo').onclick = () => { if (G.ride) menu(false); G.shop.open(); };
$('#name')?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); editLook(false); } });
$('#who0')?.addEventListener('keydown', e => { if (e.key === 'Enter' && e.isComposing) e.preventDefault(); });
const switchCityNow = () => chooseCity(store.get('city', ''), id => { const prev = cityConfig(store.get('city', '')).id; store.set('city', id); $('#town b').textContent = cityName(id); if (id !== prev) { const u = new URL(location.href); u.searchParams.delete('city'); location.href = u.href; return; } $('#go').focus({ preventScroll: true }); }, { store, kit: G.kit, toast });
$('#town').onclick = switchCityNow;
// a small still of someone wearing something, one at a time so the shop opens at once
let stillQ = Promise.resolve(); function dressed(c, look, view) { stillQ = stillQ.then(async () => { if (!c.isConnected) return; const q = await portrait(renderer, cleanLook(look), 'vui', c.width, view); if (q) c.getContext('2d').putImageData(q, 0, 0); await new Promise(r => setTimeout(r)); }).catch(e => console.warn(e)); }

// ---------- the big map ----------
const M = { x: 0, z: 0, k: .1, pick: null }, mc = $('#mapc'); let mapDirty = false;
function sizeMap() { const d = Math.min(2, devicePixelRatio || 1); mc.width = innerWidth * d; mc.height = innerHeight * d; mapDirty = true; }
function openMap(open) { closeSheets(); if (!open && M.ask) { const q = M.ask; M.ask = null; $('#map').classList.remove('asking'); $('#asktop').hidden = true; if (!M.said) q.no?.(); M.said = 0; } if (open) { if (G.room) { toast('Ra ngoài rồi xem bản đồ nhé'); return; } G.mode = 'map'; input.on = false; input.release?.(); $('#map').hidden = false; $('#hud').hidden = true; $('#hud').inert = false; M.x = me.x; M.z = me.z; M.k = .32; M.pick = null; $('#dest').hidden = $('#plist').hidden = true; listPlaces(); sizeMap(); drawMap(); $('#mapx').focus({ preventScroll: true }); } else { G.mode = 'play'; input.on = true; input.release?.(); $('#map').hidden = true; $('#hud').hidden = false; $('#hud').inert = false; canvas.focus({ preventScroll: true }); } }
function drawMap() { mapDirty = false; const d = mc.width / innerWidth, g = mc.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); G.map.draw(g, innerWidth, innerHeight, M.x, M.z, M.k, { route: G.route, me: { x: me.x, z: me.z, a: G.ride ? G.ride.a : me.a }, visited: G.visited, kind: M.ask?.kind || M.kind, pick: M.pick, pin: M.pick, keys: keyPins(), extra: eggPins, peers: [...G.peers.values()].filter(p => p.live) }); }
const eggPins = (g, X, Y, k, mini) => { G.cong?.map(g, X, Y, k, mini, M.ask ? M.ask.kind : !mini && (M.kind === 'bus' || M.kind === 'dap') ? M.kind : null); G.nha?.map(g, X, Y, k, mini); G.hunt?.map(g, X, Y, k, mini); };
function pickMap(o) { // ask for a point on the map: o.list = only these, otherwise anywhere on land
  openMap(true); if (G.mode !== 'map') { o.no?.(); return; } M.ask = o; M.said = 0; M.kind = null; $('#map').classList.add('asking'); $('#asktop').hidden = false; $('#asktop b').textContent = o.title; $('#asktop span').textContent = o.sub || (o.list ? 'Bấm vào một trạm trên bản đồ' : ''); $('#goask').textContent = o.btn; if (o.now) { M.x = o.now.x; M.z = o.now.z; M.k = .5; choose(o.now); } else M.k = .2; mapDirty = true;
}
$('#goask').onclick = () => { const q = M.ask, p = M.pick; if (!q || !p) return; M.said = 1; openMap(false); q.ok(p); };
function zoomMap(f, px = innerWidth / 2, py = innerHeight / 2) { const k = clamp(M.k * f, .035, 3), x = M.x + (px - innerWidth / 2) / M.k, z = M.z + (py - innerHeight / 2) / M.k; M.x = x - (px - innerWidth / 2) / k; M.z = z - (py - innerHeight / 2) / k; M.k = k; mapDirty = true; }
function choose(p) { M.pick = p; $('#dest').hidden = false; $('#dest b').textContent = p.n; const e = p.at ? { x: p.at[6], z: p.at[7] } : p, R = G.nav.route(me.x, me.z, e.x, e.z, !!G.ride); $('#dest p').textContent = p.t || ''; $('#dest p').hidden = !p.t || !!M.ask; $('#plist').hidden = true; $('#dest small').textContent = M.ask ? M.ask.text?.(p) || '' : R ? `${p.c ? KINDS.find(k => k[0] === p.c)[1] + ', ' : ''}${(R.len / 1000).toFixed(1).replace('.', ',')} km theo đường ${G.ride ? 'xe' : 'đi bộ'}` : 'Chưa có đường tới đây'; $('#jump').hidden = !p.id || !p.c; const y = (p.z - M.z) * M.k + innerHeight / 2, x = (p.x - M.x) * M.k + innerWidth / 2; if (y > innerHeight - 230 || y < 70 || x < 30 || x > innerWidth - 80) { M.x = p.x; M.z = p.z + 60 / M.k; } mapDirty = true; }
{ const pts = new Map(); let moved = 0, gap = 0; mc.addEventListener('pointerdown', e => { mc.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; gap = 0; });
  mc.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.hypot(dx, dy); M.x -= dx / M.k / pts.size; M.z -= dy / M.k / pts.size; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoomMap(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; } const W = G.world; M.x = clamp(M.x, W.x0, W.x1); M.z = clamp(M.z, W.z0, W.z1); mapDirty = true; });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved < 8 && !pts.size) { const x = M.x + (e.clientX - innerWidth / 2) / M.k, z = M.z + (e.clientY - innerHeight / 2) / M.k; let b = null, bd = M.ask?.list ? 44 : 24; for (const p of M.ask ? M.ask.list || [] : [...PLACES, ...(M.kind === 'bus' || M.kind === 'dap' || M.k > .42 ? G.cong.all(M.kind === 'bus' || M.kind === 'dap' ? M.kind : null) : [])]) { if (M.kind && (p.c || p.kind) !== M.kind) continue; const d = Math.hypot((p.x - x) * M.k, (p.z - z) * M.k); if (d < bd) { bd = d; b = p; } } if (b) choose(b); else if (M.ask?.list) toast('Bấm gần một trạm hơn nhé'); else if (M.ask) { if (G.world.height(x, z) < .3) toast('Chỗ này là biển, bạn chọn điểm trên đất liền nhé'); else choose(M.ask.snap({ x, z })); } else if (G.world.height(x, z) < .3) toast('Chỗ này là biển, bạn chọn điểm trên đất liền nhé'); else { const r = G.nav.snap(x, z, false); choose({ x, z, n: r?.r.n && r.d < 60 ? (/^(Hẻm|Đường)/.test(r.r.n) ? r.r.n : 'Đường ' + r.r.n) : 'Điểm đã chọn' }); } } }; mc.addEventListener('pointerup', up); mc.addEventListener('pointercancel', up); mc.addEventListener('wheel', e => { e.preventDefault(); zoomMap(Math.exp(-Math.sign(e.deltaY) * .22), e.clientX, e.clientY); }, { passive: false }); }
const spotOf = p => ({ x: p.at ? p.at[6] : p.x, z: p.at ? p.at[7] : p.z, n: p.n });
const MOVE = [['bus', 'Trạm xe bus', '#1f6fb0'], ['dap', 'Thuê xe máy, xe điện', '#2f8f4e']], hue = p => p.c ? KINDS.find(k => k[0] === p.c)[2] : MOVE.find(k => k[0] === p.kind)[2];
const button = p => `<button type="button" data-id="${p.id}" style="--k:${KINDS.find(k => k[0] === p.c)[2]}">${p.n}${p.go ? '<small>Vào được bên trong</small>' : ''}</button>`;
function listPlaces() { // the places of one kind, nearest first
  $('#kinds').innerHTML = [['', 'Tất cả', '#103a4a'], ...KINDS, ...MOVE].map(([k, n, c]) => `<button type="button" data-k="${k}" aria-pressed="${(M.kind || '') === k}" style="--k:${c}">${k ? kindSign(k) : ''}${n}</button>`).join('');
  $('#plist div').innerHTML = (M.kind === 'bus' || M.kind === 'dap' ? G.cong.all(M.kind) : PLACES.filter(p => !M.kind || p.c === M.kind)).map(p => [Math.hypot(p.x - me.x, p.z - me.z), p]).sort((a, b) => a[0] - b[0]).map(([d, p]) => `<button type="button" data-id="${p.id}" class="${G.visited.has(p.id) ? 'done' : ''}" style="--k:${hue(p)}">${sign(p.c ? signOf(p) : p.kind)}<span>${p.n.replace(/^Thuê xe, /, '')}<small>${d < 950 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'}${G.visited.has(p.id) ? ', đã ghé' : ''}</small></span></button>`).join('');
}
$('#kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; M.kind = b.dataset.k || null; listPlaces(); $('#plist').hidden = false; $('#plist div').scrollTop = 0; $('#dest').hidden = true; M.pick = null; mapDirty = true; };
$('#plist div').onclick = e => { const b = e.target.closest('button'); if (b) { const p = PLACES.find(q => q.id === b.dataset.id) || G.cong.all().find(q => q.id === b.dataset.id); M.x = p.x; M.z = p.z; M.k = Math.max(M.k, .3); choose(p); } }; $('#plistx').onclick = () => { $('#plist').hidden = true; };
$('#mapx').onclick = () => openMap(false); $('#zin').onclick = () => zoomMap(1.6); $('#zout').onclick = () => zoomMap(1 / 1.6); $('#zme').onclick = () => { M.x = me.x; M.z = me.z; mapDirty = true; }; $('#zall').onclick = () => { M.x = 3500; M.z = -3300; M.k = Math.min(innerWidth / 12800, innerHeight / 12600); mapDirty = true; };
$('#go2').onclick = () => { const p = M.pick; if (p && setRoute(p)) openMap(false); }; $('#go3').onclick = () => { const p = M.pick; if (p && setRoute(p)) { openMap(false); G.auto = true; guideT = 0; } }; $('#jump').onclick = () => { const p = M.pick; openMap(false); G.goi.to(spotOf(p), () => travel(p.id), true); }; $('#go4').onclick = () => { const p = M.pick; openMap(false); G.goi.to(spotOf(p)); };
$('#auto').onclick = () => { if (!G.route) return; G.auto = !G.auto; still = 0; guideT = 0; }; $('#stop').onclick = () => stopRoute(); $('#mini').onclick = () => openMap(true);
const mini = $('#mini canvas'); let miniT = 0; function drawMini(dt) { if (G.room || (miniT -= dt) > 0) return; miniT = .14; const w = mini.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (mini.width !== Math.round(w * d)) mini.width = mini.height = Math.round(w * d); const g = mini.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); G.map.draw(g, w, w, me.x, me.z, G.ride ? .2 : .3, { mini: true, extra: eggPins, route: G.route, keys: keyPins(), me: { x: me.x, z: me.z, a: G.ride ? G.ride.a : me.a }, visited: G.visited, peers: [...G.peers.values()].filter(p => p.live) }); }

// ---------- words on screen ----------
let toastT = 0; function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('show'); toastT = Math.max(3.4, Math.min(6.5, s.length * .065) || 4.6); }
// only the map stays on the screen; everything else waits behind one button
function drawer(open) { $('#drawer').hidden = !open; $('#more').setAttribute('aria-expanded', open); if (!open) $('#more').blur(); }
new MutationObserver(() => $('#more').classList.toggle('new', !$('#dot').hidden)).observe($('#dot'), { attributes: true, attributeFilter: ['hidden'] });
let hudT = 0, street = ''; const stick = s => { if (s !== street) $('#street').textContent = street = s; };
const placeAt = (x, z) => { let b = null, bd = 1e9; for (const p of PLACES) { const d = Math.hypot(p.x - x, p.z - z), e = p.at ? Math.min(d, Math.hypot(p.at[0] - x, p.at[1] - z)) : d; if (d < p.r && e < bd) { bd = e; b = p; } } return b; };
// Rides that carry the player along a line: the cable car, the zipline, the slide.
function startTrip(T) { G.world.sitHip = me.doll.hipY; stopRoute(); stopGo(); closeSheets(); G.trip = T; G.back = { x: me.x, z: me.z, a: me.a }; T.t0 = G.t; G.perch = { x: me.x, z: me.z, y: me.y, a: me.a, r: 99, n: T.n, trip: 1 }; me.v = me.vy = 0; me.air = false; G.auto = false; if (G.follow) { G.follow.state = 'look'; G.follow.t = 8; bubble(G.follow, 'Bạn đi đi, tui đứng dưới này coi!'); G.follow = null; } const p = T.at(G.t); cam.yaw = p.a + (T.turn ?? .7); cam.pitch = .16; cam.zoom = 1; cam.manual = 9; sound.chime(); }
function trip() { const T = G.trip, p = T.at(G.t), da = wrap(p.a - me.a); Object.assign(me, { x: p.x, y: p.y, z: p.z, a: p.a }); Object.assign(G.perch, { x: p.x, y: p.y, z: p.z }); if (T.follow && cam.manual > .8 || Math.abs(da) < .3) cam.yaw = wrap(cam.yaw + da); me.doll.root.position.set(p.x, p.y, p.z); me.doll.root.rotation.set(p.pitch || 0, p.a, p.roll || 0, 'YXZ'); if (T.over(G.t)) endTrip(); }
function endTrip(quiet) { const T = G.trip; if (!T) return; const o = T.out; G.trip = G.perch = G.back = null; Object.assign(me, { x: o.x, z: o.z, a: o.a, v: 0, vy: 0, air: false }); me.y = ground(o.x, o.z); cam.yaw = o.a; cam.clear = .6; me.doll.root.rotation.set(0, o.a, 0, 'XYZ'); me.doll.root.position.set(me.x, me.y, me.z); if (!quiet) toast(T.done); }
function target() { // what the action button would do here
  if (G.ride?.hired) return { n: 'Xuống xe', i: 'xuong', go: () => G.goi.leave() }; if (G.ride) return { n: G.offing ? 'Đang dừng' : 'Xuống xe', i: 'xuong', go: () => dismount() }; if (G.trip?.watch) return null; if (G.trip) return { n: 'Tới nơi luôn', go: () => fade(G.trip.n, async () => { const o = G.trip.out; endTrip(true); await settleWorld(o.x, o.z); }) }; if (G.perch) return { n: G.perch.room === 'christ' ? 'Vào lại trong tượng' : 'Vào lại trong tháp', go: backInside };
  if (G.room) { const R = G.room, d = Math.hypot(R.door.x - me.x, R.door.z - me.z); if (d < 1.9 && me.y < 1.2) return { n: 'Ra ngoài', go: exit }; if (R.door2 && Math.hypot(R.door2.x - me.x, R.door2.z - me.z) < 1.9) return { n: 'Lên phía bên kia đường', go: across }; const w = G.folk.map(w => [Math.hypot(w.x - me.x, w.z - me.z), w]).filter(q => q[0] < 2.6).sort((a, b) => a[0] - b[0])[0]; const p = [...G.peers.values()].find(p => p.here && Math.hypot(p.x - me.x, p.z - me.z) < 2.6); if (p) return { n: `Gặp ${p.name}`, go: () => talkTo(p) }; if (w) return { n: `Nói chuyện với ${w[1].name}`, go: () => talkTo(w[1]) }; const s = R.spots.find(s => !s.hint && Math.hypot(s.x - me.x, s.z - me.z) < s.r && (s.y === undefined || Math.abs(s.y - me.y) < 1.5)); if (s?.shop) return { n: s.n, go: () => G.shop.open(s.shop) }; return s ? { n: s.act ? s.n : `Xem ${s.n[0].toLowerCase() + s.n.slice(1)}`, go: s.act ? lookout : () => { $('#info h2').textContent = s.n; $('#info p').textContent = s.t; $('#info').hidden = false; } } : null; }
  if (G.sea.on && !G.sea.ring) return { n: 'Lặn', go: () => G.sea.dive() }; { let q = null; for (const f of G.world.trips || []) if ((q = f(me.x, me.z, G.t))) break; if (q) return { n: q.n, go: () => q.go ? startTrip(q.go) : toast('Cabin sắp tới, đứng cạnh vạch vàng chờ chút nhé') }; }
  const d = G.world.portals.find(p => Math.hypot(p.x - me.x, p.z - me.z) < 2.3); if (d) return { n: `Vào ${d.name}`, go: () => enter(d.go, d) }; const p = [...G.peers.values()].find(p => p.here && !p.veh && Math.hypot(p.x - me.x, p.z - me.z) < 3); if (p) return { n: `Gặp ${p.name}`, go: () => talkTo(p) }; const w = G.crowd.nearest(me.x, me.z, 2.7), v = near(); if (v && (!w || Math.hypot(v.x - me.x, v.z - me.z) < Math.hypot(w.x - me.x, w.z - me.z) + .3)) return { n: v.rent ? 'Lên xe đạp điện' : v.kind === 'bike' ? 'Lên xe máy' : 'Lên ô tô', go: () => mount(v) }; const pk = G.world.parkedNear(me.x, me.z, 2.5); if (pk && (!w || hasKey(pk))) return { n: hasKey(pk) ? `Lên ${vname(pk)}` : `${cap(vname(pk))}, đã khóa`, go: () => useParked(pk) }; if (w) return { n: `Nói chuyện với ${w.name}`, go: () => talkTo(w) }; const q = G.world.boards.find(q => Math.hypot(q.x - me.x, q.z - me.z) < 3.4); return q ? { n: 'Đọc bảng giới thiệu', go: () => { if (inBook(q.o.id)) { G.book.read(q.o); return; } closeSheets(); $('#info h2').textContent = q.o.n; $('#info p').textContent = q.o.t; $('#info').hidden = false; G.read = q; } } : G.vault?.offer() || null;
}
function hud(dt) {
  if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').classList.remove('show'); if ((hudT -= dt) > 0) return; hudT = .15; const o = G.ride || me;
  $('#speed').hidden = !G.ride; if (G.ride) { const s = Math.round(Math.abs(G.ride.v) * 3.6), l = G.ride.lim || 0; $('#kmh').textContent = s; if ($('#lim').textContent !== `${l || ''}`) $('#lim').textContent = l || ''; $('#lim').hidden = !l; $('#speed').classList.toggle('over', !!l && s > l + EASY + 1); } G.can = target(); const a = $('#act'); a.hidden = !G.can; if (G.can) { a.querySelector('span').textContent = G.can.n; a.dataset.i = G.can.i || ''; } $('#act2').hidden = !G.can2; if (G.can2) $('#act2 span').textContent = G.can2.n; document.documentElement.dataset.ride = G.ride ? G.ride.kind : ''; document.documentElement.classList.toggle('inside', !!(G.room || G.perch)); if (!G.room && $('#info').hidden === false && !(G.read && Math.hypot(G.read.x - me.x, G.read.z - me.z) < 6)) { $('#info').hidden = true; G.read = null; } if (G.room) return;
  const here = placeAt(o.x, o.z), r = G.world.nearestRoad(o.x, o.z), n = G.perch ? G.perch.n : r && r.d < 26 && r.r.n ? r.r.n : r && r.d < 14 ? 'Đường nhỏ' : here ? here.n : 'Vũng Tàu'; stick(here?.n === n || G.perch || /^(Hẻm|Bùng binh|Đường|Bãi|Quốc lộ|Vũng)/.test(n) ? n : 'Đường ' + n);
  for (const p of PLACES) if (!G.visited.has(p.id) && Math.hypot(p.x - o.x, p.z - o.z) < p.r) { G.visited.add(p.id); store.set('visited', [...G.visited]); if (G.t > (G.hush || 0)) toast(`Đã ghé ${p.n}`); sound.chime(); count(); }
  let sh = 0; for (let i = 0; i < 8; i++) for (const d of [15, 45, 90]) if (G.world.height(o.x + Math.cos(i * .785) * d, o.z + Math.sin(i * .785) * d) < -.2) sh += d === 15 ? .1 : .06; G.shore = Math.min(1, sh);
}
function count() { const n = PLACES.filter(p => G.visited.has(p.id)).length; $('#count').textContent = `${n}/${PLACES.length}`; }
function closeSheets() { for (const s of ['#feel', '#chat', '#info', '#hunt', '#kit']) { const e = $(s); if (e) e.hidden = true; } G.kit?.hang(); } const sheet = s => { const e = $(s), h = e.hidden; closeSheets(); e.hidden = !h; };
$('#meb').onclick = () => sheet('#feel'); $('#chatb').onclick = () => { $('#chat').hidden ? openChat() : closeSheets(); }; $('#infox').onclick = $('#chatx').onclick = $('#feelx').onclick = closeSheets;

function folk(dt) { // people inside a room
  for (const w of G.folk) { w.t -= dt; const d = Math.hypot(w.x - me.x, w.z - me.z); let go = 0, face = w.a0; if (G.talk === w || (d < 2.6 && !w.roam)) face = Math.atan2(me.x - w.x, me.z - w.z); else if (w.roam) { const p = w.roam[w.i % w.roam.length], ex = p[0] - w.x, ez = p[1] - w.z, l = Math.hypot(ex, ez); if (w.t < 0) { w.rest = 2 + Math.random() * 4; w.t = 8 + Math.random() * 9; if (Math.random() < .5) w.p.emote('noi', w.p.mood); } w.rest = (w.rest || 0) - dt; if (l < .7) w.i++; face = Math.atan2(ex, ez); go = w.rest > 0 || d < 1 ? 0 : 1.1; } else if (w.t < 0) { w.t = 6 + Math.random() * 9; if (w.seller || w.say) { w.p.emote(pick(['noi', 'vay']), w.p.mood); if (d < 9 && w.say && G.mode === 'play') bubble(w, pick(w.say)); } }
    w.a = wrap(w.a + wrap(face - w.a) * ease(6, dt)); w.v += (go - w.v) * ease(7, dt); if (w.v > .05) { w.x += Math.sin(w.a) * w.v * dt; w.z += Math.cos(w.a) * w.v * dt; G.room.resolve(w, .28); } w.p.root.position.set(w.x, 0, w.z); w.p.root.rotation.y = w.a; w.p.update(dt, { v: w.v }); }
}
const contact = new Contact(scene), topOf = (x, z) => G.world.top(x, z);
function contacts() {
  if (G.room || G.perch) return; contact.begin(); const foot = (o, D, k) => { if (o === me && G.sea?.on) return; const y = topOf(o.x, o.z), up = Math.max(0, o.y + (o.leap?.hop || 0) - y), R = D.rot; if (R[0][0] > .6) { contact.put(topOf, o.x + Math.sin(o.a) * .1, o.z + Math.cos(o.a) * .1, .8, 1.9, o.a, k * .8, up); return; } contact.put(topOf, o.x, o.z, .95, .8, o.a, k, up); if (o === me) for (const [b, e] of [[11, 1], [14, -1]]) { const f = -Math.sin(R[b][0]) * .42 - Math.sin(R[b][0] + R[b + 1][0]) * .4, q = Math.max(0, .84 - Math.cos(R[b][0]) * .42 - Math.cos(R[b][0] + R[b + 1][0]) * .42); contact.put(topOf, o.x + Math.sin(o.a) * (f + .06) + Math.cos(o.a) * .1 * e, o.z + Math.cos(o.a) * (f + .06) - Math.sin(o.a) * .1 * e, .3, .44, o.a, .55, up + q * 1.6); } };
  const car = v => { const up = Math.max(0, v.y - topOf(v.x, v.z)); if (v.kind === 'car') contact.put(topOf, v.x, v.z, 2.5, v.spec.half * 3.7, v.a, .82, up); else contact.put(topOf, v.x, v.z, .8, v.spec.half * 3.4, v.a, .68, up); };
  if (!G.ride && me.doll.mesh && me.doll.root.visible) foot(me, me.doll, .62); for (const w of G.crowd.list) if (w.d < 55 && w.p.root.visible) foot(w, w.p, .62); for (const L of [G.vehicles, G.crowd.traffic]) for (const v of L) if (v.root.visible && Math.hypot(v.x - me.x, v.z - me.z) < 90) car(v); for (const p of G.peers.values()) if (p.here && !p.veh && p.p.mesh && p.p.root.visible) foot(p, p.p, .6); contact.end();
}
// Move the shadow map in whole texels of its own grid, so shadow edges stay put while the player moves.
const sunP = new THREE.Vector3();
function snapSun(o) { const t = SH * 2 / (sun.shadow.mapSize.x || 1024), r = v => Math.round(v / t) * t; const sunX = G.sky.x, sunY = G.sky.y, SUN = LIT; sunP.set(o.x, o.y, o.z); const a = sunP.dot(sunX), b = sunP.dot(sunY), c = sunP.dot(SUN); return sunP.set(0, 0, 0).addScaledVector(sunX, r(a)).addScaledVector(sunY, r(b)).addScaledVector(SUN, Math.round(c / 4) * 4); }
function gazeAt() { if (G.ride || G.mode === 'look') return null; const w = G.talk || (G.room ? G.folk : G.crowd.list).find(w => Math.hypot(w.x - me.x, w.z - me.z) < 3.6 && Math.abs(wrap(Math.atan2(w.x - me.x, w.z - me.z) - me.a)) < 1.2); return w ? [wrap(Math.atan2(w.x - me.x, w.z - me.z) - me.a), clamp((me.doll.h - (w.p?.h || 1.7)) / Math.max(1, Math.hypot(w.x - me.x, w.z - me.z)) * .8, -.45, .5)] : null; }
function step(dt) {
  G.t += dt; const W = G.world; if (G.mode === 'look' && !G.ride && !G.room && !G.perch && !me.air) me.y = ground(me.x, me.z); if (G.mode !== 'title' && !G.busy) { G.hunt?.tick(Math.min(dt, .1)); G.kit?.tick(Math.min(dt, .1)); G.health?.tick(Math.min(dt, .1)); G.life?.tick(Math.min(dt, .1)); if (G.mode === 'play') G.civic?.tick(Math.min(dt, .1)); G.watch?.tick(Math.min(dt, .1)); G.fest?.tick(Math.min(dt, .1)); G.night?.tick(Math.min(dt, .1)); G.goi?.tick(Math.min(dt, .1)); G.cong?.tick(Math.min(dt, .1)); G.jams?.tick(Math.min(dt, .1)); G.phovt?.tick(Math.min(dt, .1)); G.doithuong?.tick(Math.min(dt, .1)); G.events?.tick(Math.min(dt, .1)); G.audio?.tick(Math.min(dt, .1)); G.feed?.tick(Math.min(dt, .1)); G.nha?.tick(dt); if (G.mode === 'play') G.hitch?.tick(Math.min(dt, .1)); G.flyers?.tick(Math.min(dt, .1)); G.sea?.tick(Math.min(dt, .1)); G.bai?.tick(Math.min(dt, .1)); G.tap?.tick(Math.min(dt, .1)); G.le?.tick(dt); G.ban?.tick(dt); G.dip?.tick(Math.min(dt, .1)); G.sao?.tick(Math.min(dt, .1)); G.xoday?.tick(Math.min(dt, .1)); G.nhiemvu?.tick(Math.min(dt, .1)); if (G.set) { camera3(dt); } } input.read(); const S = Math.min(dt, .1), live = G.mode === 'play' || G.mode === 'talk' || G.mode === 'look';
  if (G.mode === 'title') titleCam(G.t);
  else if (G.mode === 'map') { if (mapDirty) drawMap(); }
  else if (live) {
    if (G.mode === 'play' && !G.busy && !G.drone?.on) {
      if (input.hit('KeyE') || input.hit('KeyF')) { const t = target(); t ? t.go() : toast('Lại gần xe, người hoặc cửa có vòng vàng nhé'); } if (input.hit('KeyG') && G.can2) { G.can2.go(); G.can2 = null; } if (input.hit('Digit1')) G.goi.own('bike'); if (input.hit('Digit2')) G.goi.own('car'); if (input.hit('KeyR')) unstick(); if (input.hit('KeyH') && G.ride) sound.horn(G.ride.kind); if (input.hit('KeyQ') && G.ride) G.whistle.go(); if (input.hit('KeyM')) { openMap(true); input.clearFrame(); return; } if (input.hit('KeyT') || input.hit('Enter')) openChat(); if (input.hit('KeyB')) sheet('#feel'); if (input.hit('KeyC')) act('vay'); if (input.hit('KeyN')) G.hunt.toggle(); if (input.hit('KeyP')) G.kit.open('phone'); if (input.hit('KeyI')) G.kit.open('bag'); MOODS.forEach((m, i) => { if (i < 5 && input.hit('Digit' + (i + 5))) setMood(m.id); });
      if (input.click) clicked(input.click); me.hold = Math.max(0, (me.hold || 0) - S); if (G.offing) { const v = G.ride; if (!v || v.hired || G.fall || input.my > .3 || input.boost) G.offing = 0; else if (Math.abs(v.v) < 2.5) dismount(true); else if (G.t > G.offing) dismount(true); else input.my = -Math.sign(v.v), input.brake = Math.abs(v.v) > 5, input.boost = false; } const n = Math.ceil(S / .0334), P = G.auto && G.route && !G.room ? pilot(S) : G.go && !G.ride && !G.trip && !me.hold ? stroll(S) : null; for (let i = 0; i < n; i++) { if (G.ride) { P ? drive(G.ride, P.gas, P.turn, false, S / n) : G.ride.hired ? drive(G.ride, 0, 0, true, S / n) : drive(G.ride, input.boost ? Math.max(input.my, 1) : input.my, input.mx, input.brake, S / n, input.boost); if (G.ride) { me.x = G.ride.x; me.y = G.ride.y; me.z = G.ride.z; me.a = G.ride.a; } } else if (G.vault?.on) { G.vault.step(S / n); } else if (G.trip) { if (!i) trip(); } else if (G.fall) falling(S / n); else if (!me.hold) walk(S / n, P); else { me.doll.root.position.set(me.x, me.y, me.z); me.doll.root.rotation.set(0, me.a, 0); } }
      if (input.hit('Escape')) menu(true);
    } else if (!G.ride) { me.v *= .8; if (G.talk) { const w = G.talk, d = Math.hypot(w.x - me.x, w.z - me.z), a = Math.atan2(w.x - me.x, w.z - me.z); me.a = wrap(me.a + wrap(a - me.a) * ease(8, S)); if (d < 1.05 && d > .05 && !me.doll.em) { me.x -= Math.sin(a) * S; me.z -= Math.cos(a) * S; place().resolve(me, .3); } } me.doll.root.position.set(me.x, me.y, me.z); me.doll.root.rotation.set(0, me.a, 0); }
    me.doll.update(S, { v: G.ride ? 0 : me.v, air: me.air && !G.fall && !G.vault?.on, mode: G.vault?.on ? 'vault' : G.trip ? G.trip.pose : G.ride ? G.ride.pose || (G.ride.open ? 'seat' : 'bike') : G.fall ? 'fall' : G.bai?.pose || G.tap?.pose || G.sea?.pose, q: G.vault?.on ? G.vault.q : G.fall ? G.fall.t : G.sea?.p, up: !!G.trip, back: G.sea?.back, side: G.fall?.dir, look: gazeAt() }); if (G.talk && G.t % .3 < S) face($('#talkface'), G.talk.look, G.talk.p.mood); lift(S); keysTick(S); camera3(S); hover(S); hud(S); drawMini(S); if (G.pending && !G.room && !G.busy) { setRoute(G.pending); G.pending = null; } guide(S);
    if (G.room) { folk(S); G.room.follow?.(me); for (const f of G.room.anim) f(G.t); } else { G.den.tick(S, me.x, me.z); const r = G.ride; if (r) { const q = G.den.ahead(r, 12), k = q && q.d > -.9 && G.den.show(q.a.J, q.a.ph)[0]; r.red = Math.abs(r.v) < 3 && (k === 'r' || k === 'y') ? 1 : 0; } G.crowd.update(S, me, cam, G.ride, G.hooks); G.bumps?.tick(S); } peers(S); contacts(); drawBubbles(S); const v = G.ride; G.net?.T.at?.(me.x, me.z, G.room?.id); G.net?.state({ x: me.x, y: me.y, z: me.z, a: me.a, v: v ? v.v : me.v, m: v ? (v.kind === 'bike' ? 1 : 2) : 0, mood, room: G.room?.id }, G.t * 1000);
  }
  if (G.mode !== 'map' && !G.room) { const o = G.mode === 'title' ? { x: -20, y: 3, z: 60 } : me, f = G.mode === 'play' || G.mode === 'talk' ? SH * .42 : 0, p = snapSun({ x: o.x + cam.dx * f, y: o.y, z: o.z + cam.dz * f }); // more of the shadow map ahead than behind
    sun.target.position.copy(p); sun.position.copy(p).addScaledVector(LIT, 200); (G.reach ??= new Reach(coarse)).tick(S, G, level, LEVEL[level], o, scene); if (!G.busy) { W.dung?.update(me.x, me.z, dt); W.stream(G.view.ax, G.view.az, G.view, G.mode === 'title' ? 10 : coarse ? 3 : 4); W.vt3dTick?.(G.view.ax, G.view.az); } W.update(G.t, camera.position, G.mode === 'look' ? { ...G.view, labels: false } : G.view); }
  if (G.sky) { G.sky.tick(S, camera); W.wet = G.sky.wet; }
  sound.skid(G.mode === 'play' && G.ride ? clamp((G.ride.slide - .13) * 3, 0, 1) * Math.min(1, Math.abs(G.ride.v) / 6) : 0); sound.update(G.mode === 'play' && G.ride && (G.ride.spec.quiet ? (/xichlo/.test(G.ride.type) ? null : 'dien') : G.ride.kind), Math.abs(G.ride?.v || 0), Math.abs(input.gas || (input.boost ? 1 : Math.max(0, input.my))), G.room ? 0 : G.mode === 'title' ? .4 : G.shore || 0, G.t); input.clearFrame();
}
const render = () => { alone(); if (G.mode === 'map') return; const S = G.set ? G.set.scene : G.room ? G.room.scene : scene; if (!G.set) shield(G, me, camera, S); renderer.render(S, camera); unshield(); };

// Watch the frame rate and pick a level the device can hold.
let last = 0;
function loop(now) {
  if (!window.__manual) requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
  G.muot?.frame(now); reach(G.scale ?? 1, coarse); // js/muot.js: picks what this device can hold
  if (G.mode !== 'menu') step(dt); render(); G.clip?.grab(canvas, now / 1000); G.muot?.done(); // after any size change: resizing empties the canvas
}

function menu(open) { closeSheets(); G.mode = open ? 'menu' : 'play'; input.on = !open; input.release?.(); $('#menu').hidden = !open; $('#hud').inert = !!open; if (open) { online(); listKeys(); $('#menu').scrollTop = 0; $('#resume').focus({ preventScroll: true }); } else { if ($('#menu').contains(document.activeElement)) document.activeElement.blur(); canvas.focus?.({ preventScroll: true }); } }
function begin() {
  const lbl = $('#ready label');
  if (lbl && !lbl.hidden) {
    const raw = $('#who0').value.trim();
    if (raw) { mine.name = cleanName(raw); store.set('name', mine.name); store.set('named', 1); }
    else if (!mine.name) { mine.name = 'Khách'; store.set('name', mine.name); }
  } else if (!mine.name) {
    mine.name = cleanName(store.get('name', 'Khách'));
  }
  $('#title').hidden = true; $('#hud').hidden = false; $('#credit').hidden = true; G.mode = 'play'; input.on = true; sound.start(); canvas.focus?.(); hudT = 0; setMood(mood); connect(true); if (!G.back0) toast(`Chào ${mine.name}! Xe của bạn ở trong nhà`); if (!G.back0 && G.wantLook) { G.wantLook = false; editLook(true, !store.get('made', 0)); $('#toast').classList.remove('show'); }
}

// ---------- account ----------
let making = false;
function showAccount() {
  const u = Online.who(), real = !!u && !u.guest;
  $('#account').hidden = true; $('#ready').hidden = false; $('#signed').hidden = !real; $('#signin').hidden = !Online.enabled || real;
  const made = !!store.get('made', 0), named = !!(store.get('named', 0) || (mine.name && mine.name !== 'Khách'));
  const askName = !made && !named;
  const cc = cityConfig(store.get('city', ''));
  $('#ready label').hidden = !askName;
  const hw = $('#hiwho');
  if (hw) { hw.hidden = askName; if (!askName) hw.innerHTML = `Xin chào, <b>${esc(mine.name || 'Khách')}</b>`; }
  $('#remake').hidden = !made;
  $('#town').hidden = CITIES.filter(c => c.open).length < 2;
  $('#town b').textContent = cc.n;
  const tp = $('#title p'); if (tp && cc.desc) tp.textContent = cc.desc;
  $('#go').textContent = made ? `Vào ${cc.n}` : 'Tạo nhân vật';
  if (real) $('#signed span').textContent = u.email;
}
const saved = () => { const base = { look: { ...mine.look, mat: 0 }, likes: mine.likes, visited: [...G.visited], mood }; const tien = store.get('tien', null), tui = store.get('tui', null), congdan = store.get('congdan', null), hochieu = store.get('hochieu', null), nhiemvu = store.get('nhiemvu', null); const full = { ...base, ...(Number.isFinite(tien) ? { tien: Math.round(tien) } : {}), ...(tui && typeof tui === 'object' ? { tui } : {}), ...(Number.isFinite(congdan) ? { congdan: Math.max(0, Math.min(100, Math.round(congdan))) } : {}), ...(hochieu && typeof hochieu === 'object' ? { hochieu } : {}), ...(nhiemvu && typeof nhiemvu === 'object' ? { nhiemvu } : {}) }; return JSON.stringify(full).length < 15500 ? full : base; };
async function sendReport(uid, n, why) { const ok = Online.who() ? await Online.report(uid, n, why) : false; if (!ok) { const L = store.get('reports_local', []); L.push({ to: uid, n, why, t: Date.now() }); store.set('reports_local', L.slice(-20)); } toast(ok ? `Đã gửi báo cáo về ${n}. Cảm ơn bạn!` : `Đã ghi nhận báo cáo cục bộ (chưa kết nối máy chủ).`); }
function takeSave(d) { if (!d) return; const s = d.save || {}; mine.name = cleanName(d.name); store.set('name', mine.name); store.set('named', 1); if (s.look) { mine.look = cleanLook(s.look); store.set('look', mine.look); store.set('made', 1); } if (s.likes && typeof s.likes === 'object') mine.likes = Object.fromEntries(Object.entries(s.likes).filter(([k, v]) => k.length < 60 && Number.isFinite(v)).slice(0, 300)); for (const v of Array.isArray(s.visited) ? s.visited : []) if (PLACES.some(p => p.id === v)) G.visited.add(v); if (MOODS.some(m => m.id === s.mood)) mood = s.mood; if (Number.isFinite(s.tien)) { const tv = Math.max(0, Math.round(s.tien)); store.set('tien', tv); if (G.kit) { G.kit.money = tv; G.kit.show(); } } if (s.tui && typeof s.tui === 'object') { store.set('tui', s.tui); if (G.kit) G.kit.bag = s.tui; } if (Number.isFinite(s.congdan)) { const cd = Math.max(0, Math.min(100, Math.round(s.congdan))); store.set('congdan', cd); if (G.civic) { G.civic.points = cd; G.civic.draw(); } } if (s.hochieu && typeof s.hochieu === 'object') { store.set('hochieu', s.hochieu); if (G.book) G.book.d = s.hochieu; } if (s.nhiemvu && typeof s.nhiemvu === 'object') { store.set('nhiemvu', s.nhiemvu); if (G.nhiemvu) { G.nhiemvu.data = G.nhiemvu.clean(s.nhiemvu); G.nhiemvu.drawBar(); } } me.doll.setLook(mine.look); $('#who0').value = mine.name === 'Khách' ? '' : mine.name; count(); }
async function signedIn() { try { const d = await Online.load(); if (d) takeSave(d); else if (store.get('made', 0)) Online.save(mine.name || 'Khách', saved()); } catch (e) { console.warn(e); toast('Chưa tải được dữ liệu đã lưu'); } showAccount(); }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; making = b.dataset.k === 'new'; for (const q of $('#tabs').children) q.setAttribute('aria-pressed', q === b); $('#signgo').textContent = making ? 'Tạo tài khoản' : 'Đăng nhập'; $('#pass').autocomplete = making ? 'new-password' : 'current-password'; $('#signerr').textContent = ''; };
$('#account').onsubmit = async e => { e.preventDefault(); const b = $('#signgo'); b.disabled = true; $('#signerr').textContent = ''; const r = await Online.sign(making, $('#email').value.trim(), $('#pass').value).catch(() => ({ error: 'Chưa kết nối được máy chủ. Bạn thử lại nhé.' })); b.disabled = false; if (r.error) { $('#signerr').textContent = r.error; return; } $('#pass').value = ''; await signedIn(); $('#go').focus(); };
$('#guest').onclick = showAccount; $('#google').onclick = async () => { const b = $('#google'); b.disabled = true; $('#signerr').textContent = ''; const r = await Online.google(); b.disabled = false; if (r.error) $('#signerr').textContent = r.error; else { await signedIn(); $('#go').focus(); } }; $('#signin').onclick = () => { $('#account').hidden = false; $('#ready').hidden = true; $('#email').focus(); }; $('#forgot').onclick = async () => { const r = await Online.forgot($('#email').value.trim()); $('#signerr').textContent = r.error || 'Đã gửi email đặt lại mật khẩu, bạn mở hộp thư nhé.'; }; $('#signout').onclick = async () => { await Online.flush(); await Online.signOut(); showAccount(); };

async function start(saved) {
  const bar = $('#bar'), msg = $('#load'), show = (t, p) => { msg.textContent = t; bar.style.width = Math.round(p * 100) + '%'; window.__bootSplash?.set(t, p); };
  try {
    if (activeCity.id === 'dalat') {
      const tp = $('#title p'); if (tp && activeCity.desc) tp.textContent = activeCity.desc;
      canvas.setAttribute('aria-label', 'Khung cảnh 3D thành phố Đà Lạt');
      const { startDaLat } = await import('./dalat.js');
      await startDaLat({ $, scene, camera, renderer, sun, hemi, me, mine, cam, input, sound, store, toast, coarse, device, G, LEVEL, setLevel, level: () => level, show, wait, switchCity: switchCityNow, onlineSetup: showAccount, editLook, face });
      return;
    }
    show('Tải bản đồ Vũng Tàu', .03); const get = async (f) => { const r = await fetch('data/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }, early = saved?.x || (store.get('home', null)?.c && store.get('made', 0)) ? null : get('r11.json'), files = Promise.all([get('base.json'), get('roads.json'), get('vt3d-manifest.json').catch(() => [])]), light = fetch('data/low.json').then(r => r.ok ? r.json() : null).then(s => s && Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer).catch(() => null); early?.catch(() => { }); files.catch(() => { }); await Promise.race([document.fonts?.load('700 44px "Be Vietnam Pro"', 'Bãi Trước ợ'), wait(2500)]).catch(() => { });
    const [base, roads, vt3dManifest] = await files; show('Trải đường phố', .25); await wait(0);
    const W = G.world = new World(base, roads, vt3dManifest); W.dung = new MatDung(() => [W.root], o => o === W.sea || o === W.dome); G.nav = new Nav(W); G.den = new Lights(W, G.nav); G.den.build(scene); await wait(0); show('Dựng núi, biển và tượng đài', .4); await wait(0); if (early) W.rows = new Map([['11', early]]); W.begin(coarse); if (W.readyVt3d) await W.readyVt3d; { const q = await light; if (q) try { W.lod.load(q); } catch (e) { console.warn('low', e); } } show('Vẽ bản đồ', .55); await wait(0); G.map = new CityMap(W); scene.add(W.root); setLevel(G.quality === 'auto' ? autoLevel() : G.quality);
    const s = saved?.x ? saved : null, hm = (h => h?.c && Number.isFinite(h.x) && Number.isFinite(h.z) && W.within(h.x, h.z) && store.get('made', 0) ? h : null)(store.get('home', null)), X = s ? s.x : hm ? hm.x : 8, Z = s ? s.z : hm ? hm.z : 60; /* who has a home starts at its door */ let n = 0; show('Dựng nhà cửa', .62); const t0 = performance.now(); const first = { ...G.view, far: Math.min(G.view.far, 420), near: 110 }; while (!W.stream(X, Z, first, 40) && performance.now() - t0 < 25000) { show('Dựng nhà cửa', .62 + Math.min(.33, ++n * .006)); await wait(0); }
    const r = W.nearestRoad(8, 60), w = r.r.w / 2, sea = Math.cos(r.a) > 0 ? -1 : 1, off = d => [r.x - Math.cos(r.a) * d * sea, r.z + Math.sin(r.a) * d * sea]; [me.x, me.z] = off(w + 1.2); G.crowd = new Crowd(scene, W, G.nav, LEVEL[level].npc, LEVEL[level].cars, coarse, settle, SPEC); G.hooks = { parked: G.vehicles, board, lost: w => { if (G.follow === w) G.follow = null; }, scare: (w, near) => { bubble(w, voice(w, pick(T.SCARE))); G.life.scared(near); }, say: (w, s) => { if (G.mode === 'play') bubble(w, voice(w, s)); }, rev: v => { if (G.mode !== 'play' || v.spec.quiet || Math.hypot(v.x - me.x, v.z - me.z) > 32) return; [95, 130, 175].forEach((f, i) => sound.blip(f, i * .12, .2, 'sawtooth', .035)); }, horn: v => { if (G.mode !== 'play') return; sound.horn(v.kind); if (v.rider) bubble(v, pick(T.HORN)); } };
    if (Online.enabled) { const d = (Math.random() - .5) * 14; me.x += Math.sin(r.a) * d; me.z += Math.cos(r.a) * d; /* players who arrive together do not stand inside each other */ } W.resolve(me, .6); me.y = ground(me.x, me.z); cam.yaw = me.a = r.a; scene.add(me.doll.root);
    const S = Math.sin(r.a), C = Math.cos(r.a), [kx, kz] = off(w - 1.1); G.mine = { bike: addVehicle('bike', mine.veh.bike.c, kx + S * 3.4, kz + C * 3.4, r.a, mine.veh.bike.k), car: addVehicle('car', mine.veh.car.c, kx - S * 6, kz - C * 6, r.a, mine.veh.car.k) }; stow(G.mine.bike); stow(G.mine.car); if (!s && hm) { Object.assign(me, { x: hm.x, z: hm.z, a: hm.a || 0 }); W.resolve(me, .4); me.y = ground(me.x, me.z); cam.yaw = me.a; }
    if (s) { Object.assign(me, { x: s.x, z: s.z, a: s.a }); W.resolve(me, .4); me.y = ground(me.x, me.z); cam.yaw = s.a; G.back0 = true; }
    count(); $('#who0').value = mine.name === 'Khách' ? '' : mine.name;
    G.hunt = new Hunt({ scene, W, store, sound, toast, closeSheets, me: () => { const o = G.ride || me; return { id: Online.who()?.id || mine.id, name: mine.name || 'Bạn', x: o.x, y: o.y, z: o.z, ride: !!G.ride, away: !!(G.room || G.perch), cheer: () => me.doll.emote('mung') }; }, live: () => [...G.peers.values()], net: () => G.net, server: { on: () => !!Online.who(), mine: Online.huntMine, board: Online.huntBoard, save: r => Online.huntSave(r, mine.name || 'Khách') } });
    const A = { cityId: 'vungtau', cityName: 'Vũng Tàu', places: PLACES, mount, stow, unstow, tumble, addVehicle, scrap, settleWorld, goi: () => G.goi, home: () => G.nha, health: () => G.health, audio: () => G.audio, muaxe: () => G.muaxe, feed: () => G.feed, repaintVeh: repaint, pickMap, G, me, mine, cam, input, scene, store, sound, toast, bubble, closeSheets, openMap, setRoute, stopRoute, stopGo, settle, call, face, likes, addLike, line, choices, wear, still: dressed, editLook, dress: L => { me.doll.setLook(cleanLook(L)); me.doll.setMood('vui'); }, shop: () => G.shop, duo: () => G.duo, cau: () => G.quote, clip: () => G.clip, checkin: () => G.checkin, troi: () => G.sky, ngam: () => G.watch, sukien: () => G.fest, ban: () => G.ban, dip: () => G.dip, sao: () => G.sao, nhiemvu: () => G.nhiemvu, openChat, note, get sky() { return G.sky; }, get fest() { return G.fest; }, camera, fade, startTrip, endTrip, goTo, dismount, leaveRoom, watch: () => G.watch, night: () => G.night, renderer, mark: (k, s) => G.clip?.mark(k, s), level: () => level, civic: () => G.civic, kit: () => G.kit, life: () => G.life, role: w => [T.title(w), w.look.age === 'be' || w.say ? '' : about(w)].filter(Boolean).join(', '), here: () => G.room ? ROOMS[G.room.id] : placeAt(me.x, me.z)?.n || street, shot: () => { render(); return canvas; }, summon: f => { const p = G.life.spotNear(12, 26, false); if (!p) return null; const w = G.crowd.put(f.l, f.n, p.x, p.z, { state: 'follow', t: 150, like: 4 }); w.p.setMood('vui'); G.follow = w; bubble(w, `${mine.name || 'Bạn'} ơi! Tui tới rồi nè!`); return w; } };
    G.sky = new Weather(A, { sun, hemi, scene, world: W, paint: vehicleMaterial, coarse }); G.crowd.sky = G.sky;
    G.xoday = new Push(A); G.bumps = new Bumps(A); G.life = new Life(A); G.kit = new Kit(A); G.shop = new Shop(A); G.duo = new Duo(A); G.quote = new Quote(A, renderer); G.clip = new Clip(A); G.checkin = new Checkin(A); G.book = new Passport(A); G.watch = new Watch(A); G.fest = new Fest(A); G.night = new Night(A); G.vault = new VaultSystem(A); G.goi = new Rides(A); G.cong = new Transit(A); G.nha = new Home(A); G.sea = new Sea(A); G.bai = new Bai(A); G.tap = new Tap(A); G.le = new Holidays(A); G.ban = new Friends(A); G.dip = new Occasions(A); G.sao = new Stars(A); G.nhiemvu = new Quests(A); G.hitch = new Hitch(A); G.whistle = new Whistle(A); G.jams = new Jams(A); G.flyers = new Flyers(A); G.eye = new Eye(A); G.health = new Health(A); G.drone = new Drone(A); G.phovt = new StreetLife(A); G.doithuong = new EverydayLife(A); G.expr = new ExpressionSystem(A, { cityId: 'vungtau', cityName: 'Vũng Tàu', onChange: m => { mood = m; } }); G.events = new SpecialEventManager(A); G.audio = new AudioPlus(A); G.muaxe = new Dealership(A); G.feed = new Feed(A); G.goi?.syncButtons?.(); G.muot = new Smooth({ G, W, renderer, camera, store, coarse, LEVEL, setLevel, level: () => level }); G.devPanel = new DevPanel({ store, cityId: activeCity.id, cityName: activeCity.n, getCtx: () => ({ G, toast }) });  $('#drawer .t').append($('#cash')); G.civic = new Civic(A); $('#drawer .g').prepend($('#bagb'), $('#phoneb'), $('#meb'), $('#chatb')); for (const [id, k, n, f] of [['shopb', 'M9.500 7a2.500 2.500 0 1 1 2.500 2.500V12L3 18h18l-9-6', 'Tủ đồ', () => G.shop.open()], ['muaxeb', 'M3 16v-4l3-1 3-4h6l3 4 3 1v4M9 16h6M6.5 16.5a2 2 0 1 0 .01 0M17.5 16.5a2 2 0 1 0 .01 0', 'Cửa hàng xe', () => G.muaxe.open()], ['homeb', 'M3 11l9-8 9 8M5.5 9.5V21h13V9.5M10 21v-6h4v6', 'Nhà', () => G.nha.open()], ['bookb', 'M6 3h12v18H6zM12 7.500a3.200 3.200 0 1 0 .01 0M9.500 17h5', 'Hộ chiếu', () => G.book.open()], ['giangb', 'M4 20l5-5M9 15l3-9a1.600 1.600 0 0 1 3 1l-1.500 5h5.500a1.800 1.800 0 0 1 1.700 2.400l-2 5a2.500 2.500 0 0 1-2.300 1.600H11', 'Quá giang', () => G.hitch.start()]]) { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.dataset.n = n; b.setAttribute('aria-label', n); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k}"/></svg>`; b.onclick = () => setTimeout(f); if (id === 'giangb') b.className = 'onfoot'; $('#drawer .g').append(b); } $('#drawer .g').append($('#huntb')); if ($('#open')?.parentElement === $('#drawer .g')) $('#drawer .g').append($('#open')); for (const [id, n] of [['#phoneb', 'Điện thoại'], ['#bagb', 'Túi đồ']]) $(id).dataset.n = n; for (const q of document.querySelectorAll('.nav .side')) q.remove(); G.fit = new FaceFit({ store, renderer, toast, look: () => mine.look, wear, redraw: drawLook, happy: () => { me.doll.emote('mung', 'vui'); sound.chime(); } }); G.fit.wake().then(ok => { if (mine.look.mat) wear({ ...mine.look, mat: ok ? 1 : 0 }); });
    window.claude?.hot?.snapshot(() => { const o = G.room || G.perch ? G.back || me : me; return { x: o.x, z: o.z, a: cam.yaw, on: G.mode !== 'title' }; });
    show('Mời nhân vật của bạn ra phố', .97); await Promise.race([me.doll.ready, wait(20000)]); show('Sẵn sàng', 1); if (Online.enabled) { const u = await Promise.race([Online.open().catch(() => null), wait(8000)]); if (u && !u.guest) await Promise.race([signedIn(), wait(6000)]); } $('#boot').hidden = true; showAccount(); if (s?.on) begin(); else $('#go').focus({ preventScroll: true });
    if (!window.__manual) requestAnimationFrame(loop); window.__game = { addVehicle, invite, G, me, mine, cam, input, step, render, renderer, setLevel, travel, enter, exit, lookout, backInside, mount, dismount, call, begin, camera, W, scene, menu, setRoute, stopRoute, openMap, choose, talkTo, endTalk, setMood, act, editLook, settle, settleWorld, target, M, drawMap, speak, PLACES, connect, useParked, hasKey, keysTick, invite, dropOff, target2: () => G.can2, talkKey: k => $(`#choices [data-k="${k}"]`)?.click(), bubble, tumble, unstick, store };
  } catch (e) { console.error(e); window.__bootSplash?.done(); msg.textContent = 'Chưa tải được thành phố. Bạn kiểm tra mạng rồi tải lại trang nhé.'; }
}
$('#ready').onsubmit = e => { e.preventDefault(); G.wantLook = !store.get('made', 0); begin(); }; $('#remake').onclick = () => { G.wantLook = true; begin(); }; $('#open').onclick = () => menu(true); $('#more').onclick = () => drawer($('#drawer').hidden); addEventListener('pointerdown', e => { if (!$('#drawer').hidden && !e.target.closest('#drawer,#more')) drawer(false); }, true); $('#drawer').addEventListener('click', e => { if (e.target.closest('button')) drawer(false); }); $('#resume').onclick = () => menu(false); $('#free').onclick = () => { menu(false); unstick(); }; if ($('#mapgo')) $('#mapgo').onclick = () => { menu(false); openMap(true); }; if ($('#bookgo')) $('#bookgo').onclick = () => { menu(false); G.book?.open(); };
addEventListener('keydown', e => { if (activeCity.id !== 'vungtau') return; if (e.code !== 'Escape' && !(e.code === 'KeyM' && G.mode === 'map')) return; if (e.code === 'Escape' && !$('#drawer').hidden) { input.tap.delete('Escape'); drawer(false); return; } if (G.mode === 'menu') { e.preventDefault(); setTimeout(() => menu(false)); } else if (G.mode === 'map') setTimeout(() => openMap(false)); else if (G.mode === 'talk') setTimeout(endTalk); else if (G.fit && !G.fit.box.hidden) setTimeout(() => G.fit.shut()); else if (G.mode === 'look') setTimeout(() => editLook(false)); else if (!G.duo.box.hidden) setTimeout(() => G.duo.tap('x')); else if (!$('#chat').hidden || !$('#feel').hidden || !$('#info').hidden || !$('#hunt').hidden || !$('#kit')?.hidden || G.kit?.mode) { if (G.kit?.mode) G.kit.photo(null); input.tap.delete('Escape'); closeSheets(); canvas.focus(); } });
const q = $('#quality'); q.value = G.quality; const QNAME = { auto: 'Tự động', low: 'Thấp', mid: 'Trung bình', high: 'Cao' }; q.onchange = () => { G.quality = q.value; store.set('quality', q.value); setLevel(q.value === 'auto' ? autoLevel() : q.value); G.muot?.reset(); render(); toast(`Đã chuyển đồ họa: ${QNAME[q.value] || q.value}`); };
const sd = $('#sound'); sd.checked = sound.on; sd.onchange = () => { sound.set(sd.checked); store.set('sound', sd.checked); };
const nf = $('#noflash'); if (nf) { nf.checked = !!store.get('noflash', false); nf.onchange = () => { store.set('noflash', nf.checked); G.sky?.setNoFlash?.(nf.checked); }; }
const encSave = () => btoa(unescape(encodeURIComponent(JSON.stringify({ name: mine.name || 'Khách', save: saved() }))));
const decSave = str => JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
const be = $('#bakexp'), bi = $('#bakimp');
if (be) be.onclick = async () => { const code = encSave(); try { await navigator.clipboard.writeText(code); toast('Đã chép mã sao lưu vào bộ nhớ tạm'); } catch { prompt('Chép mã sao lưu này để giữ tiến độ:', code); } };
if (bi) bi.onclick = () => { const raw = prompt('Dán mã sao lưu tiến độ:'); if (!raw) return; try { const d = decSave(raw); if (!d || typeof d !== 'object' || !d.save) throw new Error(); takeSave(d); store.set('name', mine.name); store.set('look', mine.look); store.set('likes', mine.likes); store.set('visited', [...G.visited]); store.set('mood', mood); toast('Đã khôi phục tiến độ thành công!'); } catch { toast('Mã sao lưu chưa đúng.'); } };
addEventListener('pagehide', () => { G.net?.send('bye'); Online.flush(); });
document.addEventListener('visibilitychange', () => sound.ctx && (document.hidden ? sound.ctx.suspend() : sound.ctx.resume()));
const hot = window.claude?.hot; hot?.ready ? hot.ready(start) : start(hot?.data);
