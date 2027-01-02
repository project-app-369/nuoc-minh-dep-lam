// What people are made of: skin that lets a little light through, hair in strands, cloth with folds and a weave. Nothing here shines like plastic.
// One small tile holds every pattern, so a figure costs only a few texture reads and no extra triangles.
import * as THREE from 'three';

const wrapN = (n, seed) => { const v = new Float32Array(n * n); let s = seed; for (let i = 0; i < v.length; i++) { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0; v[i] = ((s ^ (s >>> 13)) >>> 0) / 4294967296; } return (x, y) => { x = (x % n + n) % n; y = (y % n + n) % n; const a = x | 0, b = y | 0, u = x - a, w = y - b, p = u * u * (3 - 2 * u), q = w * w * (3 - 2 * w), c = (a + 1) % n, d = (b + 1) % n; return (v[b * n + a] * (1 - p) + v[b * n + c] * p) * (1 - q) + (v[d * n + a] * (1 - p) + v[d * n + c] * p) * q; }; };
const tile = (n, f) => { const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) f(x / n, y / n).forEach((v, k) => d[(y * n + x) * 4 + k] = Math.max(0, Math.min(255, Math.round(v * 255)))); const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t; };
// folds: ridges that run along v. r, g: slope across and along; b: height; a: broad mottling
const FOLD = (() => { const n = 128, A = wrapN(8, 11), B = wrapN(16, 5), C = wrapN(8, 77), M = wrapN(16, 31), H = new Float32Array(n * n), h = (x, y) => { const u = x * 8 + 1.5 * (C(x * 8, y * 8) - .5) + 1.1 * Math.sin(y * 6.2832 + 2 * C(x * 8, 3)), a = A(u, y * 2 + 7 * A(1, 1)), r = 1 - Math.abs(2 * a - 1); return .75 * r ** 1.6 + .25 * B(x * 16, y * 4); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = h(x / n, y / n);
  const at = (x, y) => H[((y + n) % n) * n + (x + n) % n]; return tile(n, (u, v) => { const x = Math.round(u * n), y = Math.round(v * n); return [.5 + 2.4 * (at(x + 1, y) - at(x - 1, y)), .5 + 2.4 * (at(x, y + 1) - at(x, y - 1)), at(x, y), .55 * M(u * 16, v * 16) + .45 * M(u * 32, v * 32)]; }); })();
// r: plain weave, g: strands of hair running along v, b: fine speckle, a: twill (denim)
const GRAIN = (() => { const n = 128, S = wrapN(128, 3), T = wrapN(32, 9), Q = wrapN(64, 21), P = wrapN(128, 15); return tile(n, (x, y) => { const i = x * 32, j = y * 32, over = (Math.floor(i) + Math.floor(j)) % 2, a = Math.sin((i % 1) * Math.PI), b = Math.sin((j % 1) * Math.PI), t = ((x + y) * 24) % 1; return [over ? .45 + .55 * a * (.6 + .4 * b) : .3 + .5 * b * (.6 + .4 * a), .5 * S(x * 128, y * 4) + .3 * Q(x * 64, y * 2) + .2 * T(x * 32, y * 2), P(x * 128, y * 128), (.35 + .65 * Math.sin(t * Math.PI)) * (.7 + .3 * P(x * 64, y * 128))]; }); })();
export const TILES = { uFold: { value: FOLD }, uGrain: { value: GRAIN }, uNear: { value: 8 } };
// how far away (m) folds, weave and strands are still drawn; the player always has them. scale: G.scale of js/muot.js, below 1 when the device cannot keep up. They fade out, so nothing pops
export const reach = (scale, phone) => { const v = TILES.uNear, to = scale < 1 ? 4 : phone ? 5.5 : 8; if (v.value !== to) v.value = Math.abs(to - v.value) < .05 ? to : v.value + (to - v.value) * .05; };

// How each stuff answers a lamp. gStuff: x cloth, y hair, z skin (they add up to 1); gFuzz: soft edge of cloth; gSilk: how silky; gHairT: which way the strands run; gLit: how hollow the place is
export const PARS = /* glsl */`
uniform sampler2D uFold, uGrain; uniform float uNear; vec3 gStuff = vec3(1., 0., 0.), gHairT = vec3(0., 1., 0.); float gFuzz = .5, gSilk = 0., gHollow = 1., gStrand = .5, gOil = 0.; varying vec3 gUp;
vec3 flesh(vec3 c) { return mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, .68) * vec3(1.13, 1.11, 1.07); } // natural warm sunlit Vietnamese skin tone
`;
export const LIGHT = /* glsl */`
varying vec3 vViewPosition; struct ToonMaterial { vec3 diffuseColor; };
void RE_Direct_Toon(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight o) {
  float nl = dot(N, L.direction), nv = clamp(dot(N, V), 0., 1.); vec3 H = normalize(V + L.direction), c = m.diffuseColor, E = L.color * RECIPROCAL_PI; float nh = clamp(dot(N, H), 0., 1.), lit = max(0., nl);
  if (gStuff.y > .5) c *= .68; vec3 cloth = c * max(0., nl + .12) / 1.12; cloth += (c * .7 + .02) * pow(1. - nv, 3.) * gFuzz * .55 * max(0., nl * .6 + .4); // loose fibres catch light at the edge
  if (gSilk > .01) cloth += (c * .7 + .05) * (pow(nh, 14.) * .55 + pow(nh, 50.) * .3) * lit * gSilk;
  vec3 result = cloth * gStuff.x;
  if (gStuff.z > .01) { vec3 w = vec3(.42, .33, .29), soft = max(vec3(0.), nl + w) / (1. + w); soft *= soft * .35 + .65; float f = .03 + .38 * pow(1. - max(0., dot(V, H)), 5.); // warm subsurface scatter, matte skin without plastic glare
    result += (c * soft * mix(.74, 1., gHollow) + f * (pow(nh, 12.) * .42 + pow(nh, 38.) * (.32 + 3.8 * gOil)) * lit) * gStuff.z; }
  if (gStuff.y > .01) { float sh = (gStrand - .5) * .32; vec3 T1 = normalize(gHairT + N * (sh - .05)), T2 = normalize(gHairT + N * (sh + .12)); float a = dot(T1, H), b = dot(T2, H), s1 = pow(max(0., 1. - a * a), 48.), s2 = pow(max(0., 1. - b * b), 12.), go = smoothstep(-.25, .6, nl); // two soft silky bands across the strands
    result += (c * (.32 + .68 * clamp((nl + .3) / 1.3, 0., 1.)) + (s1 * vec3(.02, .021, .024) * (.35 + 1.2 * gStrand) + s2 * (c * .62 + .004)) * go) * gStuff.y; }
  o.directDiffuse += E * result;
}
void RE_IndirectDiffuse_Toon(const in vec3 E, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight o) {
  float nv = clamp(dot(N, V), 0., 1.); vec3 c = m.diffuseColor; float up = .5 + .5 * dot(N, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
  if (gStuff.y > .5) c *= .7; vec3 a = c * mix(vec3(gHollow), pow(vec3(gHollow), vec3(.6, 1., 1.1)), gStuff.z); a += (c * .6 + .02) * pow(1. - nv, 4.) * up * (gStuff.x * gFuzz * .5 + gStuff.y * .5 + gStuff.z * .16); a *= mix(vec3(1.), vec3(1.3, 1.12, 1.02), gStuff.z); /* blood keeps skin warm in the shade */ o.indirectDiffuse += E * RECIPROCAL_PI * a;
}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
vec3 combed(vec3 N) { vec3 up = normalize(gUp), d = -up + N * .001; d -= N * dot(d, N); return normalize(d + vec3(1e-4)); } // strands run downwards over the surface; one smooth field, so the shine has no corners
vec3 bent(vec3 N, vec3 g, vec3 rx, vec3 ry, float face) { // tilts N by a slope g given in the figure's own space at rest
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1) * face; vec3 q = sign(det) * (dot(g, rx) * r1 + dot(g, ry) * r2); return normalize(abs(det) * N - q); }`;

// the same answers for the light figures of the crowd, with far less arithmetic
export const LIGHT0 = (() => { const a = LIGHT.indexOf('void RE_Direct_Toon('), b = LIGHT.indexOf('#define RE_Direct RE_Direct_Toon'); return LIGHT.slice(0, a) + /* glsl */`void RE_Direct_Toon(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight o) {
  float nl = dot(N, L.direction), rim = 1. - clamp(dot(N, V), 0., 1.); vec3 c = m.diffuseColor, w = vec3(.42, .33, .29), soft = max(vec3(0.), nl + w) / (1. + w), r;
  if (gStuff.z > .5) r = c * soft * (soft * .35 + .65) * gHollow; else if (gStuff.y > .5) { float a = dot(gHairT, normalize(V + L.direction)), s = 1. - a * a; s *= s; s *= s; r = c * (.2 + .46 * clamp((nl + .3) / 1.3, 0., 1.)) + s * s * (c * .5 + .003) * smoothstep(-.25, .6, nl); } else r = c * max(0., nl + .12) / 1.12 + (c * .7 + .02) * rim * rim * rim * (gFuzz * .55 + gSilk * .4) * max(0., nl * .6 + .4);
  o.directDiffuse += L.color * RECIPROCAL_PI * r;
}
void RE_IndirectDiffuse_Toon(const in vec3 E, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight o) { o.indirectDiffuse += E * RECIPROCAL_PI * m.diffuseColor * gHollow * (gStuff.z > .5 ? vec3(1.3, 1.12, 1.02) : gStuff.y > .5 ? vec3(.7) : vec3(1.)); }
` + LIGHT.slice(b); })();
// The body, after its colours are known. uRig: x of the shoulder, y of the shoulder, y of the hip, y of the knee; uRig2: x of the elbow, y of the neck, y of the ankle, z of the head; uWeave: cloth above, cloth below (0 cotton, 1 denim, 2 silk, 3 thick jersey, 4 woven trousers), looseness
export const BODY = tier => /* glsl */`
{ vec3 r = vRest, rx = dFdx(r), ry = dFdy(r); float dist = ${tier === 2 ? '0.' : 'vViewPosition.z'}, fade = 1. - smoothstep(uNear * .75, uNear, dist); bool near = dist < uNear, close = dist < uNear * .7; float ax = abs(r.x), sx = r.x < 0. ? -1. : 1.; gStuff = vec3(1. - gMask.g - gMask.b, gMask.g, gMask.b); gStuff = max(gStuff, 0.); gStuff /= max(.001, gStuff.x + gStuff.y + gStuff.z);
  bool onHead = vMapUv.x < .6667 && vPart < 2.5 && gMask.r < .5, low = vPart > .5 && vPart < 1.5 || vPart > 3.5 && vPart < 4.5, foot = !onHead && r.y < uRig2.z * .95;
${tier ? `  if (gStuff.x > .5 && !onHead) {
    float kind = low ? uWeave.y : uWeave.x, arm = low ? 0. : smoothstep(uRig.x - .03, uRig.x + .05, ax) * step(uRig.z + .1, r.y); if (foot) kind = -1.;
    if (near) {
    vec3 U1, U2; float v1, v2, a1, a2, s1 = 5., s2 = 4.; // two sets of folds: which way each runs, how strong it is here
    if (low) { float knee = exp(-pow((r.y - uRig.w) / .1, 2.)), ank = exp(-pow((r.y - uRig2.z - .06) / .09, 2.)), hip = exp(-pow((r.y - uRig.z + .04) / .09, 2.)); U1 = vec3(sx * .35, 1., 0.); v1 = atan(r.z, ax - .09) * .1; a1 = .25 + .75 * knee + 1.1 * ank * (kind == 1. ? 1.2 : .9); U2 = vec3(sx * .75, -.65, .3); v2 = r.z + r.y * .5; a2 = hip * 1.1; if (kind == 2.) { U1 = vec3(sx * 1., .05, 1.); a1 = .8; v1 = r.y * .4; s1 = 7.; } }
    else if (arm > .5) { float el = exp(-pow((ax - uRig2.x) / .09, 2.)); U1 = vec3(sx, .35, .3); v1 = r.y + r.z; a1 = .35 + 1.0 * el; s1 = 6.; U2 = vec3(sx * .8, .6, 0.); v2 = r.z; a2 = .6 * exp(-pow((ax - uRig.x - .05) / .06, 2.)); }
    else { float pit = exp(-(pow((ax - uRig.x * .95) / .09, 2.) + pow((r.y - uRig.y + .13) / .14, 2.))), waist = smoothstep(uRig.y - .16, uRig.z + .06, r.y); U1 = vec3(sx * .83, -.56, .1); v1 = r.y * .8 + ax * .5; a1 = 1.1 * pit; U2 = vec3(sx * .28, 1., 0.); v2 = atan(r.x, r.z) * .16; a2 = .18 + .8 * waist; s2 = 5.5; if (vPart > 2.5) { U2 = vec3(1., .04, 0.); v2 = r.y * .35; a2 = .8; s2 = 4.5; } }
    vec2 g1 = vec2(dot(U1, rx), 0.), g2 = vec2(dot(U1, ry), 0.), h1 = vec2(dot(U2, rx), 0.), h2 = vec2(dot(U2, ry), 0.); vec4 A = textureGrad(uFold, vec2(dot(U1, r) * s1 + sx * .13, v1 * 1.6), g1 * s1, g2 * s1); vec4 B = vec4(.5, .5, .62, .5); if (a2 * fade > .12) B = textureGrad(uFold, vec2(dot(U2, r) * s2 * .8 + .37, v2 * 1.6 + sx * .2), h1 * s2, h2 * s2);
    float k = (foot ? .1 : 1.) * (.75 + uWeave.z) * (kind == 1. ? 1.15 : kind == 3. ? 1.2 : 1.) * fade; a1 *= k; a2 *= k; vec3 grad = U1 * (A.r - .5) * a1 + U2 * (B.r - .5) * a2; normal = bent(normal, grad * 1.3, rx, ry, faceDirection);
    float deep = a1 * (.62 - A.b) + a2 * (.62 - B.b); gHollow = clamp(1. - .55 * max(0., deep) + .12 * max(0., -deep), .45, 1.12);
    if (close) { vec3 an = abs(vRestN); vec2 p = arm > .5 ? vec2(r.x, an.y > an.z ? r.z : r.y) : an.x > .72 ? r.zy : r.xy; vec2 px = arm > .5 ? vec2(rx.x, an.y > an.z ? rx.z : rx.y) : an.x > .72 ? rx.zy : rx.xy, py = arm > .5 ? vec2(ry.x, an.y > an.z ? ry.z : ry.y) : an.x > .72 ? ry.zy : ry.xy;
    float f = kind == 1. ? 14. : kind == 3. ? 11. : 17.; vec4 G = textureGrad(uGrain, p * f, px * f, py * f), W = textureGrad(uFold, p * 3.1, px * 3.1, py * 3.1); float w = kind == 1. ? G.a : G.r; diffuseColor.rgb *= foot ? 1. : (kind == 2. ? .97 : .86 + .28 * w) * (.93 + .14 * W.a);
    if (kind == 1.) { float worn = clamp(.55 * exp(-pow((r.y - uRig.w - .16) / .17, 2.)) * smoothstep(.1, .8, vRestN.z) + .3 * (W.a - .4) + .25 * max(0., -deep), 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + vec3(.05, .055, .06), worn) + (G.a - .5) * .03; }
    if (kind == 3. || kind == 0.) diffuseColor.rgb += (G.b - .5) * .05 * diffuseColor.rgb; }
    }
    gSilk = kind == 2. ? .55 : foot ? .12 : kind == 4. ? .06 : 0.; gFuzz = kind == 3. ? 1. : kind == 2. ? .15 : kind == 1. ? .45 : foot ? .1 : .65; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))), diffuseColor.rgb, .76); // dyed cloth is never as loud as painted plastic
    if (low && !foot) gHollow *= mix(.62, 1., smoothstep(0., .035, ax + max(0., uRig.w - r.y) * .2)); // between the thighs
    if (!low && arm < .5) gHollow *= 1. - .3 * exp(-(pow((ax - uRig.x) / .035, 2.) + pow((r.y - uRig.y + .1) / .07, 2.)));
  }` : `  if (gStuff.x > .5 && !onHead) { // plainer: one set of folds
    float kind = low ? uWeave.y : uWeave.x, arm = low ? 0. : smoothstep(uRig.x - .03, uRig.x + .05, ax) * step(uRig.z + .1, r.y), k = foot ? .06 : low ? .55 : arm > .5 ? .6 : .2 + .6 * smoothstep(uRig.y - .16, uRig.z + .06, r.y);
    if (near) { k *= fade; vec3 U = arm > .5 ? vec3(sx, .35, .3) : vec3(sx * .3, 1., 0.); float v = arm > .5 ? r.y + r.z : r.x * .55 + r.z * .35; vec4 A = textureGrad(uFold, vec2(dot(U, r) * 5., v * 1.6), vec2(dot(U, rx) * 5., 0.), vec2(dot(U, ry) * 5., 0.)); normal = bent(normal, U * ((A.r - .5) * k * 1.3), rx, ry, faceDirection); gHollow = clamp(1. - .5 * k * (.62 - A.b), .6, 1.08); diffuseColor.rgb *= .95 + .1 * A.a; }
    gSilk = kind == 2. ? .5 : 0.; gFuzz = kind == 3. ? 1. : kind == 2. ? .15 : foot ? .1 : .6; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))), diffuseColor.rgb, .76);
  }`}
  if (gStuff.y > .5 && !near) gHairT = combed(normal); else if (gStuff.y > .5) { vec2 q = vec2(r.x, r.z - uRig2.w), d = vec2(q.y, -q.x) / max(.0009, dot(q, q)); float a = atan(q.x, q.y), gx = dot(d, vec2(rx.x, rx.z)), gy = dot(d, vec2(ry.x, ry.z)), top = smoothstep(.02, .055, length(q)); // strands fall from the crown
    vec2 uv = vec2(a * 1.9099, r.y * 2.5 + sin(a * 5.) * .04), ux = vec2(gx * 1.9099, rx.y * 2.5), uy = vec2(gy * 1.9099, ry.y * 2.5); gStrand = mix(.5, textureGrad(uGrain, uv, ux, uy).g, top * fade); gHairT = combed(normal); diffuseColor.rgb *= .62 + .72 * gStrand; diffuseColor.rgb += vec3(.006, .0045, .004); }
  if (gStuff.z > .5) { vec3 c = diffuseColor.rgb; c = flesh(c); ${tier ? 'if (close) { vec4 W = textureGrad(uFold, (r.xy + r.zz * .7) * 4.3, (rx.xy + rx.zz * .7) * 4.3, (ry.xy + ry.zz * .7) * 4.3); c *= 1. + (W.a - .5) * vec3(.10, .15, .17); }' : ''} // blood and freckles: no two spots alike
    if (onHead) { vec2 q = vec2(vMapUv.x * 1536., (1. - vMapUv.y) * 1024.), f = vec2(abs(q.x - 512.), q.y);
      if (q.x > 340. && q.x < 684. && q.y > 160. && q.y < 560.) { float tip = exp(-(pow(f.x / 20., 2.) + pow((f.y - 344.) / 24., 2.))), mouth = exp(-(pow(f.x / 38., 4.) + pow((f.y - 416.) / 18., 4.))), lowerLip = exp(-(pow(f.x / 24., 2.) + pow((f.y - 425.) / 7., 2.))), cheek = exp(-(pow((f.x - 86.) / 46., 2.) + pow((f.y - 348.) / 34., 2.))), brow = exp(-(pow((f.x - 68.) / 34., 2.) + pow((f.y - 252.) / 10., 2.))); c = mix(c, c * vec3(1.12, .91, .90), cheek * .32); c = mix(c, c * vec3(1.16, .84, .82), mouth * .55); c *= 1. - .07 * brow; gOil = .045 * tip + .06 * mouth + .12 * lowerLip; } // warm cheeks, natural rosy lips, softly shaded brow ridge
      if (q.x < 390. && q.y > 830.) { vec2 e = q - vec2(268., 956.); float l = length(e); if (l < 62.) { gStuff = vec3(0., 0., 1.); float ir = 1. - smoothstep(24., 28., l), pu = 1. - smoothstep(10., 14., l), spec = 1. - smoothstep(2.5, 5.2, length(e - vec2(-8., -8.))), spec2 = 1. - smoothstep(1.5, 3.2, length(e - vec2(8., 7.))); c = diffuseColor.rgb; c = mix(c * vec3(.84, .81, .80), c * .92, ir); c = mix(c, c * .45, pu * .55); c += vec3(.55, .56, .58) * (spec + spec2 * .45); gOil = .42; } } }
    else { float el = exp(-pow((ax - uRig2.x) / .035, 2.)) * step(uRig.z, r.y), kn = exp(-pow((r.y - uRig.w) / .05, 2.)) * step(ax, .4), hand = smoothstep(uRig2.x + .2, uRig2.x + .34, ax); c *= 1. - vec3(.02, .1, .1) * max(max(el, kn), hand * .7); }
    diffuseColor.rgb = c; float nk = r.y - uRig2.y; if (ax < .12) gHollow *= 1. - .42 * smoothstep(-.03, .03, nk) * (1. - smoothstep(.05, .1, nk)) * smoothstep(-.03, .05, r.z - uRig2.w + .02); } // the throat lies under the chin
}`;

export const upright = v => v.replace('#include <common>', '#include <common>\nvarying vec3 gUp;').replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_SKINNING
  gUp = normalMatrix * (skinMatrix * vec4(0., 1., 0., 0.)).xyz;
#else
  gUp = normalMatrix * vec3(0., 1., 0.);
#endif`); // which way is up for the head, however it is held
// Hair that grows from js/toc.js, and hats and bags. For hair, uv holds: x = across the strands (10 and more), y = 0 to 1 along a lock, 2 to 3 down a coat of hair
const cloak = (m, body) => { m.onBeforeCompile = q => { Object.assign(q.uniforms, TILES); q.vertexShader = upright(q.vertexShader); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS).replace('#include <lights_toon_pars_fragment>', LIGHT); body(q); }; return m; };
export const hairStuff = cloak(new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide, alphaTest: .5, alphaToCoverage: true }), q => { q.fragmentShader = q.fragmentShader.replace('#include <alphatest_fragment>', `if (vUv.x > 9.) { float along = fract(vUv.y * .5) * 2., fine = texture2D(uGrain, vec2(vUv.x * .42, .2)).g; gStrand = texture2D(uGrain, vec2(vUv.x, along * .35)).g; gStuff = vec3(0., 1., 0.); float end = vUv.y < 1.5 ? .42 : .12, nv = abs(dot(normalize(vNormal), normalize(vViewPosition))), rim = vUv.y > 3.9 ? .5 : .16; diffuseColor.a = clamp(.5 + (1. - end * clamp((fine - .3) * 2.4, 0., 1.) - along) * 9., 0., 1.) * clamp(.5 + (nv - rim * clamp((texture2D(uGrain, vUv * vec2(.7, .5)).g - .25) * 2.2, 0., 1.)) * 8., 0., 1.); /* loose ends, and stray hairs where the head turns away, seen only from near */ diffuseColor.a = mix(1., diffuseColor.a, 1. - smoothstep(9., 18., length(vViewPosition))); diffuseColor.rgb = diffuseColor.rgb * (.62 + .72 * gStrand) + vec3(.005, .004, .0035); gHollow = .78 + .22 * smoothstep(0., .5, along); } else if (vUv.x > 4.) { gStuff = vec3(0., 0., 1.); diffuseColor.rgb = flesh(diffuseColor.rgb); } else gFuzz = .3;
  #include <alphatest_fragment>`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (vUv.x > 9.) { gHairT = combed(normal); }`); }); hairStuff.defines.USE_UV = '';
export const plainStuff = cloak(new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide }), q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ngFuzz = .35; { float g = texture2D(uGrain, vec2(vAt.x + vAt.z * .6, vAt.y + vAt.z * .4) * 14.).r, w = texture2D(uFold, (vAt.xy + vAt.zz * .5) * 3.).a; diffuseColor.rgb *= (.88 + .24 * g) * (.94 + .12 * w); }'); });
hairStuff.customProgramCacheKey = () => 'toc'; plainStuff.customProgramCacheKey = () => 'mac';
// the hairline of ink round a person: thin and brown, only there to lift them off the street
