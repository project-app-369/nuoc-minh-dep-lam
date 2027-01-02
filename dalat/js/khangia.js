// The crowd in front of the stage. Three cuts of party clothes, six ways of enjoying a song (arms in the air, jumping, filming, waving a light stick,
// clapping along, dancing), every person with their own colours, height, hair and timing. All of it moves on the graphics card: five drawings in total.
import * as THREE from 'three';
import { Geo, rgb, at } from './geo.js';

const Cy = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n, 1, true), R = Math.random, pick = a => a[R() * a.length | 0], K = new THREE.Color(), PI = Math.PI;
const SH = .2, SY = 1.34, UP = .27, FO = .25; // shoulder half width and height, upper arm, forearm
// part: 0 body, 1 head, 2/3 upper arms, 4/5 forearms, 6/7 legs, 8 held in the right hand. tone: 0 as painted, 1 top, 2 bottom, 3 skin, 4 hair
function figure(kind) {
  const g = new Geo(), P = [], W = rgb('#ffffff'), put = (geo, m, part, tone, c = W) => { const k = g.p.length / 3; g.add(geo, m, c); for (let i = k; i < g.p.length / 3; i++) P.push(part, tone); }, f = kind > 0;
  put(new THREE.CylinderGeometry(f ? .165 : .2, f ? .15 : .19, .54, 8).scale(1, 1, .68), at(0, 1.11, 0), 0, 1); put(Cy(.05, .055, .1), at(0, 1.42, 0), 1, 3);
  put(new THREE.SphereGeometry(.118, 9, 7).scale(.9, 1.12, 1), at(0, 1.56, 0), 1, 3); put(new THREE.SphereGeometry(.134, 9, 6, 0, 6.3, 0, 1.9).scale(.97, 1.1, 1.02), at(0, 1.575, -.012, -.5), 1, 4);
  for (const e of [-1, 1]) put(new THREE.PlaneGeometry(.022, .03), at(e * .04, 1.57, .121), 1, 0, rgb('#1c1512')); put(new THREE.CircleGeometry(.024, 5), at(0, 1.505, .117, .2), 1, 0, rgb('#8c2f2a')); // singing along
  if (kind === 1) put(Cy(.1, .13, .3, 7).scale(1, 1, .5), at(0, 1.42, -.085), 1, 4); if (kind === 2) put(Cy(.045, .015, .3, 5), at(0, 1.5, -.17, .45), 1, 4);
  if (kind === 1) put(Cy(.13, .27, .46, 9).scale(1, 1, .8), at(0, .74, 0), 0, 1); else put(new THREE.CylinderGeometry(f ? .12 : .15, f ? .145 : .16, .16, 7).scale(1, 1, .62), at(0, .84, 0), 0, 2);
  for (const s of [-1, 1]) { put(kind === 2 ? Cy(.06, .12, .8) : Cy(kind ? .062 : .074, kind ? .042 : .062, .8), at(s * .085, .45, 0), s < 0 ? 6 : 7, kind === 1 ? 3 : 2); put(new THREE.BoxGeometry(.09, .07, .22), at(s * .085, .035, .03), s < 0 ? 6 : 7, 0, rgb(kind === 1 ? '#d8c6a8' : '#e9ecee'));
    put(Cy(.052, .044, UP), at(s * SH, SY - UP / 2, 0), s < 0 ? 2 : 3, kind === 1 ? 3 : 1); put(Cy(.036, .028, FO), at(s * SH, SY - UP - FO / 2, 0), s < 0 ? 4 : 5, 3); put(new THREE.IcosahedronGeometry(.042, 0), at(s * SH, SY - UP - FO - .02, 0), s < 0 ? 4 : 5, 3); }
  return finish(g, P);
}
function finish(g, P) { const b = g.build(); b.deleteAttribute('layer'); b.setAttribute('pt', new THREE.Float32BufferAttribute(P, 2)); return b; }
const held = phone => { const g = new Geo(), P = [], y = SY - UP - FO - .06, w = rgb('#ffffff'); if (phone) { g.add(new THREE.BoxGeometry(.17, .095, .012), at(SH - .05, y, .0, -.57), rgb('#20242c')); g.add(new THREE.PlaneGeometry(.155, .08), at(SH - .05, y + .005, .0075, -.57), w); } else g.add(new THREE.CylinderGeometry(.02, .02, .32, 6), at(SH, y - .12, 0), w); for (let i = 0; i < g.p.length / 3; i++) P.push(8, 1); return finish(g, P); };

const HEAD = `#include <common>
attribute vec2 pt;attribute vec4 who;attribute vec3 low;attribute vec2 kin;uniform float bt,en;uniform vec3 me;
vec3 turn(vec3 d,float a){float c=cos(a),s=sin(a);return vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);}`;
const TINT = `vColor=vec4(color,1.);{float t=pt.y;if(t>.5){if(t<1.5)vColor.rgb*=instanceColor*(1.+low.z*0.+step(.86,fract(sin(dot(position.xy,vec2(91.7,47.3))+who.x*40.+floor(bt*2.))*437.5))*.9*step(.6,who.w));else if(t<2.5)vColor.rgb*=low;else if(t<3.5)vColor.rgb*=mix(vec3(.72,.43,.27),vec3(.93,.7,.53),kin.x);else vColor.rgb*=mix(vec3(.02,.016,.014),vec3(.25,.12,.06),step(.72,kin.y)*kin.y);}}`;
// who: x timing 0..1, y way of moving 0..5, z liveliness, w glitter
const MOVE = `float ph=who.x,mv=who.y,part=pt.x,pb=bt*3.14159,live=en*(.55+who.z*.6),on=smoothstep(.12,.7,en+ph*.3-.1),s1=sin(pb*.5+ph*1.3),s2=sin(pb+ph),hop=abs(sin(pb*.5+ph*.5));
float aL=.12,aR=.12,eL=.3,eR=.35,oL=.1,oR=.1,hopK=.05,sway=.06,nod=.08*s2*live;
if(mv<.5){aL=mix(aL,2.85+.15*s2,on);aR=mix(aR,2.85-.15*s2,on);oL=.18+.28*s1*on;oR=.18-.28*s1*on;eL=eR=.2;sway=.1;}
else if(mv<1.5){aR=mix(aR,2.5+.45*s2,on);eR=mix(.35,.9-.6*s2,on);aL=mix(aL,.45,on);eL=mix(.3,1.7,on);hopK=.26;}
else if(mv<2.5){aR=mix(.9,2.15,max(on,.35));eR=.42;aL=mix(.3,2.0,step(.5,ph));eL=mix(.5,.55,step(.5,ph));oL=-.12;oR=-.08;hopK=.0;sway=.025;nod=0.;}
else if(mv<3.5){aR=mix(.6,2.75,on);oR=.1+.5*s1*on;eR=.25;aL=.25;eL=.9;sway=.12;}
else if(mv<4.5){float c=abs(s2);aL=aR=mix(.3,1.15+.7*step(.6,ph),on);eL=eR=mix(.5,1.15,on);oL=oR=-.34+.36*c*on;hopK=.03;nod=.14*s2*live;}
else{aL=.55+.5*s2*live;aR=.55-.5*s2*live;eL=1.55+.3*s1*live;eR=1.55-.3*s1*live;oL=oR=.25;sway=.17;hopK=.07;}
vec3 q=transformed;float twist=mv>4.5?.35*s1*live:.08*s1*live;
if(part>1.5&&part<5.5||part>7.5){float sd=part>7.5?1.:(mod(part,2.)>.5?1.:-1.),a=sd<0.?aL:aR,e=sd<0.?eL:eR,o=sd<0.?oL:oR;vec3 sh=vec3(sd*${SH},${SY},0.),d=q-sh;if(part>3.5){d.y+=${UP};d=turn(d,e);d.y-=${UP};}d=turn(d,a);d.x+=sd*abs(d.y)*sin(o);d.y*=cos(o);q=sh+d;}
else if(part>.5&&part<1.5){vec3 d=q-vec3(0.,1.44,0.);q=vec3(0.,1.44,0.)+turn(d,-nod);}
else if(part>5.5){float sd=part>6.5?1.:-1.,st=sd*s1*live*(mv>4.5?.3:.1);vec3 d=q-vec3(0.,.85,0.);q=vec3(0.,.85,0.)+turn(d,st);}
if(q.y>.8){float c=cos(twist),s=sin(twist);q.xz=vec2(q.x*c+q.z*s,q.z*c-q.x*s);}
q.x+=s1*sway*(.3+live)*smoothstep(0.,1.2,q.y);q.y+=hop*hopK*live;transformed=q;`;
const END = `vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);if(length((modelMatrix*ip).xz-cameraPosition.xz)<2.2)transformed*=0.;vec2 aw=ip.xz-me.xz;float al=length(aw);vec2 mvv=al<2.3?aw/max(al,.05)*(2.3-al):vec2(0.);vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xz+=mvv;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`;

const TOP = ['#e4316b', '#f7b118', '#19b5a5', '#fbf6ea', '#1c7fd0', '#d8231c', '#8a5cc7', '#3fae6b', '#262a33', '#f2692b', '#c9ced6', '#f2a7c3', '#12151c'], LOW = ['#2b303c', '#31486b', '#4d6f9c', '#16181d', '#d9d3c4', '#6b5a48', '#7a2f4f'], GLOW = ['#ff5a9a', '#ffd23f', '#4fe0ff', '#9aff7a', '#c79bff'];
export const MOVES = [.2, .16, .2, .2, .1, .14]; // how many do what
const move = (u = R()) => { for (let i = 0; i < MOVES.length; i++) if ((u -= MOVES[i]) < 0) return i; return 0; };

export function crowd(C, n) { // C: the stage; puts the crowd on it
  const u = C.cu = { bt: { value: 0 }, en: { value: 0 }, me: { value: new THREE.Vector3(0, 0, 99) } }, L = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const mat = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', HEAD).replace('#include <color_vertex>', TINT).replace('#include <project_vertex>', MOVE + '\n' + END); }; return m; };
  for (let i = 0; i < n; i++) { const row = Math.sqrt((i + .5) / n), w = 9 + row * 9, k = R(), kind = k < .44 ? 0 : k < .74 ? 1 : 2; let x = 0, z = 0; for (let t = 0; t < 9; t++) { x = (R() * 2 - 1) * w; z = -6.6 - row * 21 - R() * .8; if (!L.some(o => Math.abs(o.x - x) < .46 && Math.abs(o.z - z) < .42)) break; } L.push({ x, z, kind, mv: move(), ph: R(), live: R(), glit: kind ? R() : R() * .7, skin: R(), hair: R(), h: (kind ? .93 : 1) * (.94 + R() * .12), top: pick(TOP), low: pick(LOW), a: (R() - .5) * (R() < .12 ? 2.2 : .5) - x * .02 }); }
  const draw = (geo, m, L, tint) => { if (!L.length) return null; const o = C.add(new THREE.InstancedMesh(geo, mat(m), L.length)), who = [], low = [], kin = []; o.frustumCulled = false; L.forEach((q, i) => { const [wx, wz] = C.to(q.x, q.z), y = C.W.top(wx, wz) - C.y; o.setMatrixAt(i, M.compose(V.set(q.x, y, q.z), Q.setFromEuler(E.set(0, q.a, 0)), S.setScalar(q.h))); o.setColorAt(i, K.set(tint(q, i))); who.push(q.ph, q.mv, q.live, q.glit); K.set(q.low); low.push(K.r, K.g, K.b); kin.push(q.skin, q.hair); }); geo.setAttribute('who', new THREE.InstancedBufferAttribute(new Float32Array(who), 4)); geo.setAttribute('low', new THREE.InstancedBufferAttribute(new Float32Array(low), 3)); geo.setAttribute('kin', new THREE.InstancedBufferAttribute(new Float32Array(kin), 2)); return o; };
  C.cr = [0, 1, 2].map(k => draw(figure(k), new THREE.MeshLambertMaterial({ vertexColors: true }), L.filter(q => q.kind === k), q => q.top)); C.crowdL = L;
  C.ph = draw(held(true), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), L.filter(q => q.mv === 2), q => q.ph < .8 ? '#9fc4ff' : '#ffd9ec'); C.st = draw(held(false), new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, toneMapped: false }), L.filter(q => q.mv === 3), (q, i) => GLOW[i % GLOW.length]);
}
