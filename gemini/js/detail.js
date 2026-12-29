// Surfaces and small street things: asphalt and pavers, painted walls, power lines, signals, shop signs.
import * as THREE from 'three';
import { Geo, rgb, rng, at } from './geo.js';
import { AIR } from './air.js';

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float seen(float px,float size){return 1.-smoothstep(size*.35,size*1.1,px);}
`; // detail finer than a pixel is faded out, so nothing shimmers

// Rain: darker, and in the puddles the sky shows, more so at a flat angle.
const WET = (k, soft) => `float wT2=wet*${k};if(wT2>.01){vec2 rq=wP.xz;float rp=length(fwidth(rq)),pd=smoothstep(.5,.66,vn(rq*.33+4.)*.7+vn(rq*1.3)*.3)${soft ? '*.3' : ''};vec2 rc=floor(rq*2.2);float ph=fract(airT*1.3+h21(rc)*7.),rr=length(fract(rq*2.2)-.5-(vec2(h21(rc+3.),h21(rc+8.))-.5)*.5),rg=smoothstep(.06,.0,abs(rr-ph*.42))*(1.-ph)*seen(rp,.12)*pd;float fr=pow(1.-clamp(normalize(cameraPosition-wP).y,0.,1.),3.);outgoingLight=mix(outgoingLight*(1.-.42*wT2),sheen,wT2*clamp(.05+(.1+.55*pd)*fr+.1*pd+rg*.5,0.,.72));}`;
function wetten(s, k, soft) { s.uniforms.wet = AIR.wet; s.uniforms.sheen = AIR.sheen; s.uniforms.airT = AIR.t; s.fragmentShader = 'uniform float wet,airT;uniform vec3 sheen;\n' + s.fragmentShader.replace('#include <opaque_fragment>', WET(k, soft) + '\n#include <opaque_fragment>'); }

function addPosition(s) {
  s.vertexShader = 'varying vec3 wP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = 'varying vec3 wP;\n' + NOISE + s.fragmentShader;
}

// Neutral 1x1 white fallback so materials render cleanly before CC0 WebP textures finish loading.
const WHITE_PX = (() => {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
  return t;
})();
const TEX_LOADER = new THREE.TextureLoader();
const loadTex = (url, out) => {
  TEX_LOADER.load(url, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
    out.value = t;
  }, undefined, () => { /* keep neutral fallback */ });
  return out;
};

// Layers: 0 dirt edge, 1 footpath, 2 lane, 3 main street, 4 flat pavement, 5 paint, 6 pavers, 7 kerb, 8 planting
export function roadMaterial() {
  const uAsphalt = loadTex('./tex/streets/asphalt.webp', { value: WHITE_PX });
  const uFoot = loadTex('./tex/streets/footpath.webp', { value: WHITE_PX });
  const uPaver = loadTex('./tex/streets/paver.webp', { value: WHITE_PX });
  const uKerb = loadTex('./tex/streets/kerb.webp', { value: WHITE_PX });
  const uGravel = loadTex('./tex/furniture/gravel.webp', { value: WHITE_PX });
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    addPosition(s);
    s.uniforms.uAsphalt = uAsphalt; s.uniforms.uFoot = uFoot; s.uniforms.uPaver = uPaver; s.uniforms.uKerb = uKerb; s.uniforms.uGravel = uGravel;
    // Streets, pavements and markings lie centimetres apart: far away the depth buffer cannot tell them apart, so each layer is also nudged towards the eye.
    s.vertexShader = 'attribute float layer;varying float rL;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nrL=layer;gl_Position.z-=(min(layer,5.)+3.)*1.2e-6*gl_Position.w;');
    s.fragmentShader = 'uniform sampler2D uAsphalt,uFoot,uPaver,uKerb,uGravel;varying float rL;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec2 q=wP.xz;float px=length(fwidth(q)),L=floor(rL+.5),k=1.;
      if(L==2.||L==3.){
        float big=vn(q*.11),mid=vn(q*.6+7.);k=.86+.18*big+.08*mid;
        float tx=dot(texture2D(uAsphalt,q*.16).rgb,vec3(.3,.55,.15));
        k*=mix(1.,clamp(tx*1.32,.58,1.26),seen(px,.68));
        k*=1.+(vn(q*9.)-.5)*.14*seen(px,.22);
        vec2 c=floor(q/7.3),o=q/7.3-c;float r=h21(c+3.);
        if(r<(L==2.?.2:.09)){vec2 e=abs(o-.5-(vec2(h21(c),h21(c+9.))-.5)*.4)-vec2(.1+.12*h21(c+5.),.08+.12*h21(c+6.));k*=mix(1.,.72+.12*h21(c+2.),smoothstep(.012,-.004,max(e.x,e.y))*seen(px,1.5));}
        float w=abs(vn(q*.55+vn(q*1.7)*.9)-.5);k*=1.-.3*smoothstep(.012,.0,w)*step(.55,vn(q*.05+40.))*seen(px,.12);
      }else if(L==6.||L==4.){
        vec2 b=q/.42;b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float g=smoothstep(.44,.49,max(f.x,f.y));
        float tx=dot(texture2D(uPaver,q*.48).rgb,vec3(.3,.55,.15));
        k=(.92+.1*vn(q*.35))*mix(1.,clamp(tx*1.18,.58,1.26),seen(px,1.0))*(1.-.22*g*seen(px,.25))*(1.+(h21(floor(b))-.5)*.12*seen(px,.4));
      }else if(L==1.){
        float tx=dot(texture2D(uFoot,q*.32).rgb,vec3(.3,.55,.15));
        k=(.89+.14*vn(q*.5))*mix(1.,clamp(tx*1.22,.64,1.24),seen(px,.72));
      }else if(L==7.){
        float tx=dot(texture2D(uKerb,q*.42).rgb,vec3(.3,.55,.15));
        k=(.9+.12*vn(q*.7))*mix(1.,clamp(tx*1.2,.64,1.22),seen(px,.62));
      }else if(L==5.){k=.84+.22*vn(q*3.)*seen(px,.6)+.08;}
      else{
        float tv=dot(texture2D(uGravel,q*.32).rgb,vec3(.3,.55,.15));
        k=(.84+.16*vn(q*.5))*mix(1.,clamp(tv*1.28,.6,1.26),seen(px,.8));
      }
      diffuseColor.rgb*=k;`); wetten(s, '(rL>7.5||rL<.5?.35:1.)');
  };
  return m;
}
// Ground: the regional picture plus real CC0 grass, beach sand and earth grain close to the eye.
export function groundMaterial(map) {
  const uGrass = loadTex('./tex/streets/grass.webp', { value: WHITE_PX });
  const uSand = loadTex('./tex/streets/sand.webp', { value: WHITE_PX });
  const uEarth = loadTex('./tex/streets/earth.webp', { value: WHITE_PX });
  const m = new THREE.MeshLambertMaterial({ map });
  m.onBeforeCompile = s => {
    addPosition(s);
    s.uniforms.uGrass = uGrass; s.uniforms.uSand = uSand; s.uniforms.uEarth = uEarth;
    s.fragmentShader = 'uniform sampler2D uGrass,uSand,uEarth;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 q=wP.xz;float px=length(fwidth(q));
      float green=clamp((diffuseColor.g-diffuseColor.r)*9.,0.,1.);
      float sandy=clamp((diffuseColor.r-diffuseColor.b)*2.8*(1.-green),0.,1.)*step(.45,diffuseColor.r)*step(.4,diffuseColor.g);
      float k=.86+.18*vn(q*.09)+.14*vn(q*.7+3.)*seen(px,2.5);
      k*=1.+(vn(q*vec2(11.,9.))-.5)*mix(.16,.38,green)*seen(px,.16);
      float tg=dot(texture2D(uGrass,q*.22).rgb,vec3(.3,.55,.15));
      float ts=dot(texture2D(uSand,q*.16).rgb,vec3(.3,.55,.15));
      float te=dot(texture2D(uEarth,q*.22).rgb,vec3(.3,.55,.15));
      float gr=mix(te,tg,green); gr=mix(gr,ts,sandy);
      k*=mix(1.,clamp(gr*1.28,.72,1.22),seen(px,.75));
      float e=max(.03,min(.4,px*.5)),p1=smoothstep(.5-e,.5+e,vn(q*.16+vn(q*.5)*.5)),p2=smoothstep(.62-e,.62+e,vn(q*.33+20.+vn(q*.9)*.4));k=mix(k,mix(1.,k,.42)*(.9+.13*p1+.1*p2),green);diffuseColor.rgb*=k;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,1.02,.76),green*p1*.45);
      float kind=diffuseColor.a;diffuseColor.a=1.;if(kind<.96){float T=kind<.85?.4:2.6,w=T<1.?.012:.018;vec2 f=q/T,c=floor(f),d=(.5-abs(fract(f)-.5))*T;float j=1.-smoothstep(w,w+max(.006,px),min(d.x,d.y));diffuseColor.rgb*=T<1.?1.+(h21(c)-.5)*.13*seen(px,.4):1.+(h21(c)-.5)*.07;diffuseColor.rgb*=1.-j*(T<1.?.3:.38)*seen(px,T*.3);}`); wetten(s, '.4', 1);
  };
  return m;
}

// Leaves: soft lumps broken up by clumps of light and shade, so crowns do not read as smooth balls.
export function leafMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    addPosition(s);
    s.vertexShader = s.vertexShader.replace('wP=(modelMatrix*vec4(transformed,1.)).xyz;', '#ifdef USE_INSTANCING\nwP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nwP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
    s.uniforms.wind = AIR.wind; s.uniforms.airT = AIR.t; s.vertexShader = 'uniform float wind,airT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { float hy=max(0.,position.y-1.2),q=airT*1.7+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;transformed.xz+=(vec2(-.8,.45)*wind*wind*.5+vec2(sin(q),cos(q*.83))*(.12+.9*wind)*.12+sin(q*3.1+position.xz*2.)*wind*.05)*min(hy*.22,1.6); }
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      float px=length(fwidth(wP)),leafy=step(diffuseColor.r,diffuseColor.g*1.02);vec3 j=vec3(vn(wP.xz*5.+wP.y*3.),vn(wP.zy*5.+9.),vn(wP.xy*5.+wP.z*3.+4.))-.5;normal=normalize(normal+j*1.5*leafy*seen(px,.4));
      float c=vn(vec2(wP.x+wP.y*.7,wP.z-wP.y*.6)*2.2)*.6+vn(vec2(wP.x-wP.y,wP.z+wP.y*.8)*7.)*.4*seen(px,.3)+.2*(1.-seen(px,.3));float b=c*5.,e=max(.06,min(.5,px*4.));c=(floor(b)+smoothstep(.5-e,.5+e,fract(b)))/5.;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.42,.62,.78),vec3(1.5,1.42,1.0),c),leafy); // cut-paper clumps`);
  };
  return m;
}

// ---------- walls ----------
export const LAYER = { plain: 0, window: 1, shutter: 2, door: 3, glass: 4, shop: 5, open: 6, tile: 7, sheet: 8, side: 9, tower: 10, iron: 11, plaster: 12, paving: 13 };
const S = 256;
const grime = (g, seed) => {
  const r = rng(seed); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + r() * 60 | 0},${78 + r() * 40 | 0},60,${r() * .02})`; g.fillRect(r() * S, r() * S, 4 + r() * 60, 3 + r() * 30); }
  for (let i = 0; i < 22; i++) { const x = r() * S, h = 40 + r() * 190, k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, `rgba(70,62,52,${.03 + r() * .06})`); k.addColorStop(1, 'rgba(70,62,52,0)'); g.fillStyle = k; g.fillRect(x, 0, 1 + r() * 7, h); } // rain streaks
};
const glass = (g, x, y, w, h, seed = 1) => {
  const r = rng(seed), k = g.createLinearGradient(x, y, x + w * .6, y + h); k.addColorStop(0, '#7d98a3'); k.addColorStop(.28, '#3a505b'); k.addColorStop(.6, '#22333c'); k.addColorStop(1, '#51707c'); g.fillStyle = k; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(235,225,205,.35)'; if (r() < .6) g.fillRect(x + 2, y + 2, w * (.2 + r() * .25), h - 4); // curtain
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x + w * .55, y); g.lineTo(x + w * .8, y); g.lineTo(x + w * .45, y + h); g.lineTo(x + w * .2, y + h); g.fill();
};
const frame = (g, x, y, w, h, c, t = 5) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - t + 2, y - t + 4, w + t * 2, h + t * 2); g.fillStyle = c; g.fillRect(x - t, y - t, w + t * 2, h + t * 2); };
const slab = (g, y = 0, c = 'rgba(0,0,0,.2)') => { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y, S, 7); g.fillStyle = c; g.fillRect(0, y + 7, S, 5); };
const bars = (g, x, y, w, h, c = '#d8d6cf') => { g.fillStyle = c; for (let i = 0; i <= 8; i++) g.fillRect(x + w * i / 8 - 1, y, 2, h); for (const t of [.02, .33, .66, .97]) g.fillRect(x, y + h * t, w, 2.5); };
const WALLS = [
  () => { },
  g => { slab(g); frame(g, 60, 64, 136, 132, '#ece6d8'); glass(g, 60, 64, 136, 132, 3); g.fillStyle = '#ece6d8'; g.fillRect(125, 64, 6, 132); g.fillRect(60, 104, 136, 5); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(52, 206, 152, 6); g.fillStyle = '#d5ccba'; g.fillRect(50, 198, 156, 9); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(48, 48, 160, 8); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(48, 56, 160, 5); },
  g => { slab(g); frame(g, 54, 54, 148, 146, '#e9e2d2'); for (const x of [54, 130]) { g.fillStyle = '#47786f'; g.fillRect(x, 54, 72, 146); for (let y = 60; y < 194; y += 7) { g.fillStyle = '#2f564f'; g.fillRect(x + 7, y, 58, 3); g.fillStyle = '#6fa197'; g.fillRect(x + 7, y + 3, 58, 1.5); } } g.fillStyle = '#d5ccba'; g.fillRect(44, 202, 168, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(46, 211, 164, 5); },
  g => { slab(g); frame(g, 40, 40, 176, 216, '#8a8f90', 6); glass(g, 40, 40, 176, 216, 8); g.fillStyle = '#c9cdcb'; for (const x of [82, 126, 170]) g.fillRect(x, 40, 5, 216); g.fillRect(40, 88, 176, 5); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(40, 40, 176, 9); g.fillStyle = '#c9a26a'; g.fillRect(20, 120, 8, 14); },
  g => { g.fillStyle = '#e9e6df'; g.fillRect(0, 0, S, S); slab(g); glass(g, 6, 56, 244, 160, 5); g.fillStyle = '#c4cac9'; for (const x of [6, 86, 168, 246]) g.fillRect(x, 56, 4, 160); g.fillRect(6, 100, 244, 3); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 216, S, 8); },
  g => { frame(g, 14, 46, 228, 210, '#9fa6a6', 4); for (let y = 46; y < S; y += 9) { g.fillStyle = '#b9c0c0'; g.fillRect(14, y, 228, 5); g.fillStyle = '#7f8787'; g.fillRect(14, y + 5, 228, 2); g.fillStyle = '#dbe0df'; g.fillRect(14, y, 228, 1.5); } g.fillStyle = '#6b7272'; g.fillRect(118, 236, 20, 7); g.fillStyle = 'rgba(70,45,25,.25)'; g.fillRect(14, 228, 228, 28); },
  g => { const k = g.createLinearGradient(0, 40, 0, S); k.addColorStop(0, '#f6dfa6'); k.addColorStop(.3, '#a07850'); k.addColorStop(1, '#43342a'); frame(g, 14, 44, 228, 212, '#8a8f90', 5); g.fillStyle = k; g.fillRect(14, 44, 228, 212); g.fillStyle = '#fffbe6'; g.fillRect(40, 54, 70, 5); g.fillRect(150, 54, 70, 5);
    const r = rng(9), c = ['#d9482f', '#e8a51c', '#6fa043', '#4a83b8', '#efe9da', '#8a4a8a', '#2f8f83']; for (let y = 84; y < 156; y += 24) { g.fillStyle = '#6b4a30'; g.fillRect(22, y + 19, 212, 3); for (let x = 24; x < 230; x += 9 + r() * 5) { const h = 9 + r() * 10; g.fillStyle = c[r() * 7 | 0]; g.fillRect(x, y + 19 - h, 7, h); } } g.fillStyle = '#5b4230'; g.fillRect(30, 188, 90, 68); g.fillStyle = '#7d5c42'; g.fillRect(30, 182, 90, 9); g.fillStyle = '#c23a2c'; g.fillRect(150, 206, 22, 50); g.fillRect(180, 206, 22, 50); g.fillStyle = '#2f62a0'; g.fillRect(206, 214, 24, 42); },
  g => { g.fillStyle = '#e8e2da'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 32) for (let x = -16 * (y / 32 % 2); x < S; x += 32) { const k = g.createLinearGradient(x, 0, x + 32, 0); k.addColorStop(0, 'rgba(60,20,10,.42)'); k.addColorStop(.4, 'rgba(255,240,220,.28)'); k.addColorStop(1, 'rgba(60,20,10,.4)'); g.fillStyle = k; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(40,12,6,.5)'; g.fillRect(x, y + 28, 32, 4); } },
  g => { for (let x = 0; x < S; x += 16) { const k = g.createLinearGradient(x, 0, x + 16, 0); k.addColorStop(0, 'rgba(0,0,0,.24)'); k.addColorStop(.5, 'rgba(255,255,255,.5)'); k.addColorStop(1, 'rgba(0,0,0,.24)'); g.fillStyle = k; g.fillRect(x, 0, 16, S); } const r = rng(4); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,64,30,${r() * .2})`; g.fillRect(r() * S, r() * S, 4 + r() * 20, 20 + r() * 90); } g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, S, 3); g.fillRect(0, 128, S, 3); },
  g => { g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < S; y += 64) g.fillRect(0, y, S, 2); slab(g, 0, 'rgba(0,0,0,.1)'); const r = rng(77); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(80,84,70,${.05 + r() * .1})`; g.fillRect(r() * S, S - 30 - r() * 60, 30 + r() * 60, 90); } frame(g, 104, 80, 48, 42, '#d9d2c4', 4); glass(g, 104, 80, 48, 42, 6); bars(g, 104, 80, 48, 42); g.fillStyle = '#cfd3d2'; g.fillRect(222, 0, 6, S); },
  g => { g.fillStyle = '#f1efe9'; g.fillRect(0, 0, S, S); glass(g, 14, 28, 104, 190, 2); glass(g, 150, 70, 92, 104, 7); g.fillStyle = '#d7d9d6'; g.fillRect(64, 28, 4, 190); g.fillRect(195, 70, 4, 104); g.fillStyle = 'rgba(120,160,170,.75)'; g.fillRect(4, 150, 128, 70); g.fillStyle = '#e9ecea'; g.fillRect(2, 144, 132, 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(4, 14, 128, 14); g.fillStyle = '#fff'; g.fillRect(0, 0, S, 14); g.fillRect(2, 220, 132, 10); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 230, S, 5); },
  g => { slab(g); frame(g, 48, 48, 160, 208, '#7c5a3c', 6); for (const x of [48, 130]) { g.fillStyle = '#8f6844'; g.fillRect(x, 48, 78, 208); glass(g, x + 12, 60, 54, 100, x); g.fillStyle = '#6d4c30'; g.fillRect(x + 12, 176, 54, 66); g.fillStyle = '#a57c54'; g.fillRect(x + 17, 181, 44, 56); } bars(g, 48, 48, 160, 118, '#cfcabd'); },
  g => { const r = rng(31); for (let i = 0; i < 46; i++) { const x = r() * S, y = r() * S, q = 12 + r() * 42, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${r() < .5 ? '120,96,66' : '255,255,255'},.09)`); k.addColorStop(1, 'rgba(120,96,66,0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); } g.strokeStyle = 'rgba(84,66,48,.17)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { let x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += (r() - .5) * 26, y += 5 + r() * 12); g.stroke(); } g.fillStyle = 'rgba(70,56,40,.11)'; g.fillRect(0, 126, S, 2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 128, S, 1.5); }, // old plaster
  g => { const r = rng(47); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = y % 2 * 32, v = r(); g.fillStyle = v < .5 ? `rgba(90,74,54,${.03 + v * .16})` : `rgba(255,252,240,${(v - .5) * .4})`; for (const k of [0, -S]) g.fillRect(x * 64 + o + k, y * 64, 64, 64); } g.fillStyle = 'rgba(70,58,44,.3)'; for (let y = 0; y < 4; y++) { g.fillRect(0, y * 64, S, 2); for (let x = 0; x < 4; x++) g.fillRect(x * 64 + y % 2 * 32, y * 64, 2, 64); } }, // stone slabs
];
// Gives plain models a worked surface: old plaster on big walls, slabs on big flat floors, and a soft shade where a wall meets the ground.
export function weather(G, y0) {
  const p = G.p, n = G.n, l = G.l, c = G.c, u = G.u, ix = G.i, done = new Uint8Array(l.length); for (let q = 0; q < ix.length; q += 3) { const T = [ix[q], ix[q + 1], ix[q + 2]], [a, b, d] = T; if (l[a] || l[b] || l[d]) continue; const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[d * 3] - p[a * 3], vy = p[d * 3 + 1] - p[a * 3 + 1], vz = p[d * 3 + 2] - p[a * 3 + 2], A = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2, ny = n[a * 3 + 1], r = c[a * 3], b0 = c[a * 3 + 2]; if (A < 1.6 || b0 > r * 1.05 || c[a * 3 + 1] > r * 1.15) continue; const flat = Math.abs(ny) > .9; if (!flat && Math.abs(ny) > .35 || flat && (A < 5 || ny < 0)) continue;
    const h = Math.hypot(n[a * 3], n[a * 3 + 2]) || 1, tx = n[a * 3 + 2] / h, tz = -n[a * 3] / h; for (const i of T) done[i] = flat ? 2 : 1; for (const i of T) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (flat) { u[i * 2] = x / 3.2; u[i * 2 + 1] = z / 3.2; } else { u[i * 2] = (x * tx + z * tz) / 5; u[i * 2 + 1] = y / 5; } } }
  for (let i = 0; i < l.length; i++) if (done[i]) { l[i] = done[i] === 2 ? LAYER.paving : LAYER.plaster; if (done[i] === 1 && p[i * 3 + 1] < y0 + .7) { c[i * 3] *= .74; c[i * 3 + 1] *= .72; c[i * 3 + 2] *= .7; } } return G;
}
export function wallMaterial() { // one material for every wall and roof: the texture is picked per vertex
  const uPlaster = loadTex('./tex/buildings/plaster.webp', { value: WHITE_PX });
  const uPlasterOld = loadTex('./tex/buildings/plaster_old.webp', { value: WHITE_PX });
  const uTile = loadTex('./tex/buildings/roof_tile.webp', { value: WHITE_PX });
  const uSheet = loadTex('./tex/buildings/corrugated.webp', { value: WHITE_PX });
  const uSheetOld = loadTex('./tex/buildings/corrugated_old.webp', { value: WHITE_PX });
  const uConc = loadTex('./tex/buildings/concrete_wall.webp', { value: WHITE_PX });
  const uBrick = loadTex('./tex/buildings/brick_wall.webp', { value: WHITE_PX });
  const uWallTile = loadTex('./tex/buildings/wall_tile.webp', { value: WHITE_PX });
  const uWood = loadTex('./tex/furniture/wood.webp', { value: WHITE_PX });
  const n = WALLS.length, d = new Uint8Array(S * S * 4 * n), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  WALLS.forEach((f, q) => { g.globalAlpha = 1; grime(g, q + 1); f(g); const s = g.getImageData(0, 0, S, S).data; for (let y = 0; y < S; y++) d.set(s.subarray(y * S * 4, (y + 1) * S * 4), (q * S + S - 1 - y) * S * 4); });
  const t = new THREE.DataArrayTexture(d, S, S, n); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  const bytes = d.byteLength;
  t.onUpdate = () => { t.onUpdate = null; if (t.image?.data) { t.image = { width: S, height: S, depth: n, data: null }; window.__texFreedBytes = (window.__texFreedBytes || 0) + bytes; } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    addPosition(s); s.uniforms.walls = { value: t };
    s.uniforms.uPlaster = uPlaster; s.uniforms.uPlasterOld = uPlasterOld;
    s.uniforms.uTile = uTile; s.uniforms.uSheet = uSheet; s.uniforms.uSheetOld = uSheetOld;
    s.uniforms.uConc = uConc; s.uniforms.uBrick = uBrick; s.uniforms.uWallTile = uWallTile; s.uniforms.uWood = uWood;
    s.vertexShader = 'attribute float layer;varying float vL;varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=layer;vW=uv;');
    s.fragmentShader = 'uniform sampler2DArray walls;uniform sampler2D uPlaster,uPlasterOld,uTile,uSheet,uSheetOld,uConc,uBrick,uWallTile,uWood;varying float vL;varying vec2 vW;\n' + s.fragmentShader.replace('#include <map_fragment>', `float wl=floor(vL+.5);vec4 wT=texture(walls,vec3(vW,wl));diffuseColor*=wT;
      float px=length(fwidth(wP)),n1=vn(wP.xz*.5+wP.y*.7),n2=vn(vec2(wP.x+wP.z,wP.y)*3.1);
      vec2 wallUv=vec2(wP.x+wP.z,wP.y)*.16;
      float age=smoothstep(.35,.72,vn(floor(vColor.rg*31.)*.13+wP.xz*.04));
      float pl=mix(dot(texture2D(uPlaster,wallUv).rgb,vec3(.3,.55,.15)),dot(texture2D(uPlasterOld,wallUv).rgb,vec3(.3,.55,.15)),age);
      if(wl==7.){ float rt=dot(texture2D(uTile,vW*.9).rgb,vec3(.3,.55,.15)); diffuseColor.rgb*=mix(1.,clamp(rt*1.24,.62,1.26),seen(px,1.0)); }
      else if(wl==8.){ float rs=mix(dot(texture2D(uSheet,vW*.8).rgb,vec3(.3,.55,.15)),dot(texture2D(uSheetOld,vW*.8).rgb,vec3(.3,.55,.15)),age*.7); diffuseColor.rgb*=mix(1.,clamp(rs*1.2,.62,1.26),seen(px,.95)); }
      else if(wl==9.){
        float warm=smoothstep(.03,.14,diffuseColor.r-diffuseColor.b)*step(.3,age);
        float rc=dot(texture2D(uConc,wallUv*1.25).rgb,vec3(.3,.55,.15));
        float rb=dot(texture2D(uBrick,wallUv*1.55).rgb,vec3(.3,.55,.15));
        diffuseColor.rgb*=mix(1.,clamp(mix(rc,rb,warm*.8)*1.2,.6,1.24),seen(px,.95));
      }
      else if(wl==10.){ float wt=dot(texture2D(uWallTile,wallUv*1.5).rgb,vec3(.3,.55,.15)); diffuseColor.rgb*=mix(1.,clamp(wt*1.18,.72,1.2),seen(px,.95)); }
      else if(wl==12.){ float po=dot(texture2D(uPlasterOld,wallUv*1.05).rgb,vec3(.3,.55,.15)); diffuseColor.rgb*=mix(1.,clamp(po*1.2,.68,1.22),seen(px,.9)); }
      else if(wl==13.){ float rc=dot(texture2D(uConc,wP.xz*.2).rgb,vec3(.3,.55,.15)); diffuseColor.rgb*=mix(1.,clamp(rc*1.2,.68,1.22),seen(px,.9)); }
      else if(wl==11.){ float wd=dot(texture2D(uWood,wallUv*2.0).rgb,vec3(.3,.55,.15)); diffuseColor.rgb*=mix(1.,clamp(wd*1.22,.7,1.24),seen(px,.7)); }
      else { diffuseColor.rgb*=mix(1.,clamp(pl*1.18,.7,1.2),seen(px,.9)*(1.-step(.5,wl)*.38)); }
      diffuseColor.rgb*=1.+.09*(n1-.4)+.06*(n2-.5)*seen(px,.5);
      if(night>.02){if(wl==6.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.15,.9,.6)*night;else{ // windows with somebody at home
        float gl=step(length(fwidth(wP)),6.*length(fwidth(vW)))*step(.26,(wT.b-wT.r)/(wT.b+.02))*step(wT.g,wT.b)*step(.5,wl),ho=h21(floor(vW)+floor(vColor.rg*61.)*3.+wl*7.),tn=h21(floor(vW)+11.+floor(vColor.b*37.));totalEmissiveRadiance+=gl*step(ho,lit)*night*mix(vec3(1.,.62,.26),vec3(.8,.9,1.),step(.78,tn))*(.42+.4*tn);}}`); s.uniforms.night = AIR.night; s.uniforms.lit = AIR.lit; s.fragmentShader = 'uniform float night,lit;\n' + s.fragmentShader;
  };
  return m;
}

// ---------- poles, wires, signals ----------
const Cy = (a, b, h, s = 8) => new THREE.CylinderGeometry(a, b, h, s), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export function poleGeometry() { // concrete power pole with its cross-arm, transformer box and coils of cable
  const c = rgb('#b9b3a8'), k = rgb('#2a2a2c'); return new Geo().add(Cy(.09, .16, 8.6, 7), at(0, 4.3, 0), c).add(Bx(1.5, .09, .09), at(0, 8.1, 0), rgb('#8d9294')).add(Bx(.9, .07, .07), at(0, 6.6, 0), rgb('#8d9294')).add(Bx(.34, .5, .24), at(.05, 5.5, .2), rgb('#a7aeb0')).add(new THREE.TorusGeometry(.26, .05, 5, 12), at(-.02, 6.0, -.14, 0, .2), k).add(new THREE.TorusGeometry(.2, .04, 5, 12), at(.14, 6.2, -.16, 0, -.2), k)
    .add(Cy(.04, .05, .16, 6), at(-.66, 8.22, 0), rgb('#7a4a3a')).add(Cy(.04, .05, .16, 6), at(0, 8.22, 0), rgb('#7a4a3a')).add(Cy(.04, .05, .16, 6), at(.66, 8.22, 0), rgb('#7a4a3a')).build();
}
export function signalGeometry() {
  const g = new Geo(), k = rgb('#23272a'), p = rgb('#8b9496'); g.add(Cy(.07, .1, 5.4, 8), at(0, 2.7, 0), p).add(Cy(.045, .06, 3.4, 7), at(-1.6, 5.3, 0, 0, 0, Math.PI / 2 - .06), p);
  for (const [x, y] of [[0, 3.3], [-3.1, 5.15]]) { g.add(Bx(.34, .98, .24), at(x, y, .14), k); g.add(Bx(.5, 1.14, .02), at(x, y, .02), rgb('#e8e6de')); [['#3a1512', .31], ['#3a2a10', 0], ['#10301f', -.31]].forEach(([c, u]) => g.add(Cy(.105, .105, .03, 14), at(x, y + u, .27, Math.PI / 2), rgb(c))); } g.add(Bx(.5, .42, .2), at(0, 2.55, .14), k); return g.build();
}
export function busStopGeometry() { return new Geo().add(Cy(.04, .05, 2.7, 7), at(0, 1.35, 0), rgb('#8b9496')).add(Bx(.62, .74, .04), at(0, 2.5, 0), rgb('#1f6fb0')).add(Bx(.46, .3, .06), at(0, 2.56, 0), rgb('#ffffff')).add(Bx(.38, .1, .07), at(0, 2.6, 0), rgb('#1f6fb0')).build(); }
export function tankGeometry() { return new Geo().add(Cy(1, 1, 1, 26), at(0, .5, 0), rgb('#ffffff')).add(new THREE.ConeGeometry(1, .12, 26), at(0, 1.06, 0), rgb('#e4e4e0')).build(); }
export function wire(G, a, b, sag, t, col) { // a cable hanging between two points
  const n = 6, P = i => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; }, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l * t, nz = (b[0] - a[0]) / l * t;
  for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1); G.quad([p[0], p[1] - t, p[2]], [q[0], q[1] - t, q[2]], [q[0], q[1] + t, q[2]], [p[0], p[1] + t, p[2]], col); G.quad([q[0], q[1] - t, q[2]], [p[0], p[1] - t, p[2]], [p[0], p[1] + t, p[2]], [q[0], q[1] + t, q[2]], col); G.quad([p[0] - nx, p[1], p[2] - nz], [p[0] + nx, p[1], p[2] + nz], [q[0] + nx, q[1], q[2] + nz], [q[0] - nx, q[1], q[2] - nz], col); }
}

// ---------- shop signs with the real names ----------
const LOOKS = [['#c8291f', '#fff4d8'], ['#17588f', '#ffffff'], ['#146b46', '#fff6d6'], ['#f2b21c', '#7a1610'], ['#f7f3e8', '#b3231b'], ['#2b2b2e', '#f4d28a'], ['#6b3b22', '#ffe9c4'], ['#f7f3e8', '#1b4f7d'], ['#7a2a58', '#ffeef6']], BY = [[0, 1, 2, 3, 4, 7], [0, 3, 4, 0, 6], [5, 6, 2, 5], [1, 5, 7, 8]];
export function signBoard(list, low) { // one picture for all signs of a block; list: {n, k, q: 4 corners}
  const W = low ? 512 : 1024, rows = Math.ceil(list.length / 2), h = W / 16, H = Math.max(h, 2 ** Math.ceil(Math.log2(rows * h))), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), P = [], U = [], N = [], I = []; g.textBaseline = 'middle'; g.textAlign = 'center';
  list.forEach((s, i) => {
    const x = i % 2 * W / 2, y = (i >> 1) * h, w = W / 2, B = BY[s.k] || BY[0], L = LOOKS[B[(s.n.length * 7 + s.n.charCodeAt(0)) % B.length]]; g.fillStyle = L[0]; g.fillRect(x, y, w, h); g.strokeStyle = L[1]; g.globalAlpha = .55; g.lineWidth = h * .04; g.strokeRect(x + h * .08, y + h * .08, w - h * .16, h * .84); g.globalAlpha = 1; g.fillStyle = L[1]; let z = h * .62; g.font = `700 ${z}px "Be Vietnam Pro",system-ui,sans-serif`; const m = g.measureText(s.n).width; if (m > w * .9) { z *= w * .9 / m; g.font = `700 ${z}px "Be Vietnam Pro",system-ui,sans-serif`; } g.fillText(s.n, x + w / 2, y + h * .54);
    const k = P.length / 3, [a, b, , d] = s.q, nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), l = Math.hypot(nx, ny, nz) || 1; for (const v of s.q) { P.push(...v); N.push(nx / l, ny / l, nz / l); } const u0 = x / W, u1 = (x + w) / W, v0 = 1 - (y + h) / H, v1 = 1 - y / H; U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); return new THREE.Mesh(G, new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12 }));
}
