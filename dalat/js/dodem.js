// Clothes for a night out: gowns, party dresses, suits, leather jackets, silk shirts, bomber jackets; and who wears what at which hour.
// Cuts and colours go into the tables of avatar.js, prices into the shop (gear.js). To add one: a line in CUT, one in ITEM, and its drawing in PAINT under its own number.
// CUT: [shirt colour, trouser colour], the cut (as KIT in avatar.js; vay: the skirt's hem, as the share of the leg left bare; flare: how far it stands off at the hem), the cloth (as STUFF)
export const CUT = {
  dahoi: [['#7d1238', '#7d1238'], { neck: 0, sleeve: .32, leg: .4, knee: .06, hem: .06, foot: '#d9b25c', vay: .07, flare: .12 }, [2, 2, .1]],
  tiec: [['#1f2f6e', '#1f2f6e'], { neck: 0, sleeve: .3, leg: .34, knee: .062, hem: .062, foot: '#26282d', vay: .46, flare: .075 }, [2, 2, .1]],
  vest: [['#232a3f', '#232a3f'], { neck: 1, sleeve: 1, leg: 1, knee: .067, hem: .063, loose: .018, foot: '#1d1a19' }, [3, 4, .1]],
  khoacda: [['#2b2523', '#1f232b'], { neck: 1, sleeve: 1, leg: 1, knee: .063, hem: .058, loose: .022, foot: '#26282d' }, [2, 1, .22]],
  lua: [['#1d6b62', '#23252e'], { neck: 1, sleeve: .55, leg: 1, knee: .066, hem: .062, foot: '#3a241a', print: 'hoa', ink: '#e9c46a' }, [2, 4, .2]],
  bomber: [['#3b2a6b', '#23252e'], { neck: 0, sleeve: 1, leg: 1, knee: .07, hem: .06, loose: .03, foot: '#f4f1e8', ink: '#57e6c8' }, [2, 0, .3]],
  parka: [['#3f5a3c', '#252b34'], { neck: 2, sleeve: 1, leg: 1, knee: .07, hem: .064, loose: .03, puff: .033, coat: 1, vay: .4, flare: .04, foot: '#3a241a' }, [3, 4, .4]],
  dahat: [['#8b2f3c', '#23262d'], { neck: 1, sleeve: 1, leg: 1, knee: .066, hem: .062, loose: .02, puff: .02, coat: 1, vay: .18, flare: .06, foot: '#3a241a' }, [3, 4, .36]],
  // swimming and holidays; the numbers of their drawing follow their place here (see LOW)
  coitran: [['#f3b08a', '#1685c9'], { neck: 0, sleeve: 0, loose: -.007, leg: .36, knee: .084, hem: .086, foot: 'dep', print: 'song', ink: '#fff3da' }, [0, 0, .04]],
  boilien: [['#e8356d', '#e8356d'], { neck: 0, sleeve: 0, leg: .1, knee: .06, hem: .06, foot: 'dep', ink: '#ffd23f' }, [0, 0, .05]],
  aoboi: [['#0b8f9c', '#1c2c4f'], { neck: 0, sleeve: 1, leg: .42, knee: .07, hem: .068, foot: 'dep' }, [0, 0, .05]],
  bienhoa: [['#f2763f', '#1d6fa5'], { neck: 1, sleeve: .5, leg: .46, knee: .086, hem: .086, loose: .012, foot: 'dep', print: 'hoa', ink: '#fff3da' }, [2, 0, .2]],
  maxi: [['#1fa7b8', '#1fa7b8'], { neck: 0, sleeve: 0, leg: .36, knee: .06, hem: .06, foot: 'dep', vay: .06, flare: .13, print: 'hoa', ink: '#ffe08a' }, [2, 2, .12]],
  chambi: [['#f0567d', '#f0567d'], { neck: 0, sleeve: .3, leg: .36, knee: .062, hem: .062, foot: 'dep', vay: .42, flare: .11, print: 'bi', ink: '#fffaf0' }, [2, 2, .12]],
  songbien: [['#f7b118', '#0f6f74'], { neck: 0, sleeve: .45, leg: .46, knee: .084, hem: .084, loose: .012, foot: 'dep', print: 'song', ink: '#0b8f9c' }, [2, 0, .2]],
  cauvong: [['#fffaf0', '#25407a'], { neck: 0, sleeve: .42, leg: .46, knee: .086, hem: .086, loose: .014, foot: '#f4f1e8' }, [0, 0, .15]],
  thocam: [['#1c1b22', '#1c1b22'], { neck: 0, sleeve: .5, leg: .5, knee: .07, hem: .07, foot: '#3a241a', vay: .34, flare: .03, print: 'thocam', ink: '#d9362b' }, [2, 2, .25]],
  taybac: [['#f4efe6', '#1b1a20'], { neck: 1, sleeve: 1, leg: .5, knee: .062, hem: .06, foot: '#26282d', vay: .24, flare: .08, coat: 1 }, [2, 2, .1]],
  tuthan: [['#6b3b22', '#17151b'], { neck: 1, sleeve: 1, leg: 1, knee: .068, hem: .066, foot: '#26282d', vay: .16, flare: .09, coat: 1 }, [2, 2, .12]],
};
export const ITEM = [['dahoi', 'Đầm dạ hội', 650000, 1], ['tiec', 'Đầm tiệc', 420000, 1], ['vest', 'Bộ vest', 780000], ['khoacda', 'Áo khoác da', 520000], ['lua', 'Sơ mi lụa', 260000], ['bomber', 'Áo bomber', 340000], ['coitran', 'Cởi trần, quần bơi', 70000, 0], ['boilien', 'Đồ bơi liền', 160000, 1], ['aoboi', 'Đồ bơi dài tay', 180000], ['bienhoa', 'Sơ mi hoa đi biển', 170000], ['maxi', 'Váy maxi đi biển', 290000, 1], ['chambi', 'Váy chấm bi du lịch', 250000, 1], ['songbien', 'Bộ đi biển sóng nước', 150000], ['cauvong', 'Áo cầu vồng du lịch', 150000], ['thocam', 'Thổ cẩm Tây Nguyên', 380000], ['taybac', 'Váy áo Tây Bắc', 420000, 1], ['tuthan', 'Áo tứ thân Kinh Bắc', 450000, 1], ['aolen', 'Áo len', 220000], ['mangto', 'Áo măng tô', 650000], ['colo', 'Áo cổ lọ', 190000], ['phao', 'Áo khoác phao', 480000], ['parka', 'Áo parka dài', 620000], ['dahat', 'Măng tô dạ dài', 680000]];
export const col = i => Object.fromEntries(Object.entries(CUT).map(([k, v]) => [k, v[i]]));

const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// the skirt: one closed tube from the waist to the hem that hangs on both thighs. at(y) = half sizes [side, front, back] of the clothes there; put(x, y, z, pulls) adds a corner
export function skirt(J, K, q, lite, at, put, face) {
  const hip = J[11].y, top = J[1].y + .02, hem = J[13].y + (hip - J[13].y) * K.vay, N = lite ? 20 : 32, U = lite ? 3 : 5, D = lite ? 7 : 12, yh = hip - .07, rows = Array.from({ length: 9 }, (_, i) => at(top + (yh - top) * i / 8)), most = [0, 1, 2].map(k => Math.max(...rows.map(o => o[k]))), first = [0, 1, 2].map(k => Math.max(rows[0][k], rows[1][k])); let wide, b0 = -1;
  for (let r = 0; r <= U + D; r++) {
    const low = r <= U ? 0 : (r - U) / D, y = r <= U ? top + (hip - .07 - top) * r / U : hip - .07 + (hem - hip + .07) * low; if (r <= U) { const t = r / U, o = at(y); wide = first.map((v, k) => Math.max(v + (most[k] - v) * Math.sin(t * 1.5708), o[k])); }
    for (let n = 0; n <= N; n++) {
      const a = n % N / N * 6.2832, s = Math.sin(a), c = Math.cos(a), f = low * K.flare * q, wave = 1 + .05 * low * low * Math.cos(a * 8), x = s * (wide[0] + .012 + f * .8) * wave, z = Math.sign(c) * Math.abs(c) ** .9 * ((c > 0 ? wide[1] : wide[2]) + .015 + f * (c > 0 ? .9 : 1)) * wave;
      const L = sm(-.07, .07, x), k = 1 - sm(hip - .16, hip + .03, y), up = sm(hip - .02, top, y), kn = sm(J[12].y + .08, J[12].y - .14, y) * .7, P = [[0, (1 - k) * (1 - up)], [1, (1 - k) * up], [11, k * L * (1 - kn)], [14, k * (1 - L) * (1 - kn)], [12, k * L * kn], [15, k * (1 - L) * kn]].sort((a, b) => b[1] - a[1]).slice(0, 4), t = P.reduce((u, v) => u + v[1], 0);
      const i = put(x, y, z, P.map(([b, g]) => [b, g / t])); if (b0 < 0) b0 = i; if (r < U + D && n < N) face(i, i + N + 1, i + 1, i + N + 2);
    }
  }
}
// the drawing, inside the cloth program of avatar.js. c: colour so far, r: place on the body at rest, yc: height from the collar, w: size of a screen dot there
export const FUNC = `float glint(vec3 r, vec3 n, float much) { vec2 p = (abs(n.x) > .75 ? r.zy : r.xy) / .0078; p.x += .5 * mod(floor(p.y), 2.); float w = length(fwidth(p)), h = fract(sin(dot(floor(p), vec2(12.98, 78.23))) * 4375.5), l = length(fract(p) - .5); return step(1. - much, h) * (1. - smoothstep(.3, .44, l)) * (1. - smoothstep(.35, 1.1, w)); }`;
export const TOP = `if (uAo == 16) { float g = glint(r, vRestN, mix(.1, .62, smoothstep(uJ.y - .22, uJ.y + .12, r.y))); c = mix(c, c * 1.4 + vec3(.2, .13, .07), g * .75); if (vay && abs(r.y - uJ.y - .006) < .016) c = mix(c, vec3(.86, .66, .3), .9); }
  else if (uAo == 17) { c = mix(c, c * 1.5 + vec3(.13, .15, .22), glint(r, vRestN, .5) * .75); if (vay && abs(r.y - uJ.y - .006) < .013) c = vec3(.8, .82, .88); }
  else if (uAo == 18 || uAo == 19) { float open = uAo == 18 ? .34 : .6, half1 = uAo == 18 ? .074 * clamp((yc + open) / (open - .05), 0., 1.) : .05 + .02 * smoothstep(-.3, -.03, yc), ed = ax - half1, lap = uAo == 18 ? .03 * smoothstep(-open, -.16, yc) + .004 : .024 * smoothstep(-.3, -.12, yc);
    c = uTop.rgb; if (torso && front > .5) { if (ed < 0. && yc > -open) { c = uAo == 18 ? vec3(.93, .92, .89) : vec3(.8, .78, .74); if (uAo == 18) { float tie = ax - (.008 + .011 * smoothstep(-.06, -.3, yc)), knot = max(ax - .0155, abs(yc + .05) - .014); if (yc < -.05 && tie < 0. || knot < 0.) c = vec3(.42, .06, .1); c = mix(c, c * .6, (1. - smoothstep(.0012, .0012 + w, abs(min(tie, knot)))) * step(yc, -.03)); } }
      else if (ed < lap) c = uTop.rgb * (uAo == 18 ? .62 : 1.5); c = mix(c, uAo == 18 ? dk * .7 : vec3(.62, .62, .6), (1. - smoothstep(.0015, .0015 + w, abs(ed))) * step(-open, yc)); c = mix(c, dk * .7, 1. - smoothstep(.0013, .0013 + w, abs(ed - lap)));
      if (uAo == 18) { if (yc < -open) c = mix(c, dk * .7, 1. - smoothstep(.0013, .0013 + w, abs(r.x))); for (int j = 0; j < 2; j++) c = mix(c, vec3(.1, .09, .09), 1. - smoothstep(.0075, .0075 + w, length(vec2(r.x + .012, yc + open + .03 + .09 * float(j))))); vec2 k = abs(vec2(r.x - .1, yc + .17)); if (k.x < .024 && k.y < .0075) c = vec3(.92, .9, .86); }
      else { vec2 k = vec2(ax - .115, yc + .36); c = mix(c, vec3(.62, .62, .6), 1. - smoothstep(.0016, .0016 + w, max(abs(k.x + k.y * .4), abs(k.y) - .05))); } } }
  else if (uAo == 20) { c *= .93 + .16 * smoothstep(.2, .9, sin(r.y * 21. + r.x * 15. + sin(r.x * 23.) * .7)); }
  else if (uAo == 21) { float b = abs(yc + .2), s = ax > uJ.x + .02 ? abs(ax - mix(uJ.x, uKit.x, .52)) : 9.; if (torso) { c = mix(c, uInk.rgb, 1. - smoothstep(.015, .015 + w, b)); c = mix(c, uTop.rgb * .45, 1. - smoothstep(.003, .003 + w, abs(b - .021))); } c = mix(c, uInk.rgb, 1. - smoothstep(.015, .015 + w, s));
    if (uKit.x - ax < .045 || yc > -.012) c = uTop.rgb * .5; if (torso && front > .5) { c = mix(c, vec3(.75, .76, .74), 1. - smoothstep(.0028, .0028 + w, ax)); vec2 k = vec2(ax - .11, yc + .37); c = mix(c, uTop.rgb * .4, 1. - smoothstep(.0016, .0016 + w, max(abs(k.x + k.y * .35), abs(k.y) - .05))); } }
  else if (uAo == 12 || uAo == 14) { float rib = .5 + .5 * sin(r.x * 420.) ; c = uTop.rgb * (.9 + .13 * mix(rib, .5, smoothstep(.002, .006, w))); if (uAo == 12 && torso) { c *= 1. - .18 * step(abs(fract((r.y + .01 * sin(r.x * 60.)) / .085) - .5), .06); if (abs(yc + .012) < .016) c = uTop.rgb * .72; } }
  else if (uAo == 15 || uAo == 22) { float q = abs(fract(r.y / .085) - .5) * .085; c = uTop.rgb * (.8 + .34 * smoothstep(0., .03, q)); if (front > .5 && ax < .006) c = vec3(.78, .8, .83); if (yc > -.028) c = uTop.rgb * .7; if (uAo == 22 && abs(r.y - uJ.y - .01) < .02) c = uTop.rgb * .55; }
  else if (uAo == 13 || uAo == 23) { c = uTop.rgb; if (torso && front > .5) { float v = ax - .075 * clamp((yc + .25) / .2, 0., 1.); if (v < 0. && yc > -.25) c = vec3(.9, .87, .8); c = mix(c, uTop.rgb * .55, 1. - smoothstep(.003, .003 + w, abs(v) - .002) * step(-.25, yc)); if (yc < -.25) c = mix(c, uTop.rgb * .55, 1. - smoothstep(.0018, .0018 + w, ax));
      for (int j = 0; j < 3; j++) c = mix(c, vec3(.16, .12, .09), 1. - smoothstep(.012, .012 + w, length(vec2(ax - (uAo == 23 ? .0 : .055), yc + .31 + .085 * float(j))))); }
    if (abs(r.y - uJ.y - .01) < .018 && uAo == 13) c = uTop.rgb * .6; }
  if (uAo == 24) { c = uFlesh; gMask = vec3(0., 0., 1.); if (torso && front > .5) { float k = 1. - smoothstep(.0012, .004, length(vec2(ax - .075, yc + .155))); c = mix(c, uFlesh * vec3(.72, .5, .5), k); float mid = (1. - smoothstep(.0, .004, ax)) * step(-.36, yc) * step(yc, -.1), pec = (1. - smoothstep(.0, .006, abs(yc + .185 - .9 * pow(ax - .07, 2.)))) * step(ax, .13) * step(.012, ax), nav = 1. - smoothstep(.004, .009, length(vec2(r.x, (r.y - uCut.y - .085) * .7))); c *= 1. - .09 * max(mid, pec) - .22 * nav; } }
              if (uAo == 25 && torso && abs(r.y - uCut.y - .02) < .02) c = uInk.rgb;
              if (uAo == 31 && (torso || ax >= uJ.x)) { float s = (torso ? yc + .09 : yc) ; if (s < 0. && s > -.3) { int k = int(floor(-s / .05)); c = k == 0 ? vec3(.86, .08, .07) : k == 1 ? vec3(.95, .35, .02) : k == 2 ? vec3(1., .74, .02) : k == 3 ? vec3(.06, .5, .16) : k == 4 ? vec3(.03, .3, .72) : vec3(.34, .1, .55); } }
              if (uAo == 32 && torso) { float b = abs(yc + .2); if (b < .045) { float z = abs(fract(r.x / .045) - .5) * 2.; c = mix(vec3(.72, .05, .04), vec3(.95, .68, .05), step(z, b / .045)); if (abs(b - .036) < .004) c = vec3(.9, .88, .8); } }
              if (uAo == 33) { if (torso && front > .5 && ax < .012) c = vec3(.75, .04, .08); if (torso && front > .5 && abs(fract(r.y / .045) - .5) < .17 && abs(ax - .018) < .008) c = vec3(.86, .87, .9); if (torso && abs(r.y - uCut.y - .015) < .028) c = vec3(.05, .55, .28); }
              if (uAo == 34) { if (torso && front > .5) { float v = ax - .085 * clamp((yc + .36) / .32, 0., 1.); if (v < 0. && yc > -.34) c = yc > -.1 ? vec3(.93, .9, .82) : vec3(.72, .05, .07); } if (torso && abs(r.y - uCut.y - .015) < .03) c = vec3(.07, .38, .2); }`;
export const LOW = `if ((uAo == 13 || uAo == 22 || uAo == 23) && vay) c = mix(c, uTop.rgb * .55, (1. - smoothstep(.0018, .0018 + w, abs(r.x))) * step(0., r.z));
              if (uAo == 21 && out1 > .5) c = mix(c, uInk.rgb, 1. - smoothstep(.008, .008 + w, abs(r.z)));`;

// ---------- who wears what when ----------
export const toi = h => h >= 18.25 || h < 4.75;
const pick = a => a[Math.random() * a.length | 0], GO = {
  dahoi: ['#7d1238', '#15543f', '#232a5c', '#5b2a7a', '#b8862f', '#26242b'], tiec: ['#1f2f6e', '#a3164a', '#26242b', '#0f6f74', '#8a5cc7', '#c9a24a'], vest: ['#232a3f', '#3a3532', '#5b2132', '#38506b', '#d8cdb8'], khoacda: ['#2b2523', '#5a3322', '#35383f'], lua: ['#1d6b62', '#7a1f3d', '#26282d', '#27407d', '#b3562a'], bomber: ['#3b2a6b', '#262a33', '#8c1f4b', '#14545c', '#3f5233'] };
const INK = ['#57e6c8', '#ffd23f', '#ff6fae', '#f4f1e8'], PLAIN = { 1: ['jean', 'sot', 'lung', 'bo', 'somi'], 0: ['jean', 'somi', 'sot', 'lung', 'hiphop'] }, DAY = new Set(['aodai', 'baba', 'hocsinh']), SUN = new Set(['nonla', 'coi', 'taibeo']), NIGHT_ONLY = new Set(['dahoi', 'tiec', 'vest', 'khoacda', 'lua', 'bomber']), seen = new WeakMap();
export const lac = (L, h) => toi(h) ? ngay(L) : NIGHT_ONLY.has(L.ao); // dressed for the other half of the day
export const ngay = L => DAY.has(L.ao) || DAY.has(L.top) || SUN.has(L.hat); // dressed for the day
export function party(L, of = null) { // the same person, dressed up
  const ao = of || (L.age === 'thieu' ? pick(['bomber', 'bomber', 'lua']) : L.f ? pick(['dahoi', 'tiec', 'tiec', 'tiec', 'khoacda', 'bomber', 'vest']) : pick(['vest', 'khoacda', 'khoacda', 'lua', 'lua', 'bomber', 'bomber'])), N = { ...L, ao, topC: pick(GO[ao]), botC: '', print: '', printC: ao === 'bomber' ? pick(INK) : '', hat: '', bag: '', quan: '', giay: '' }; if (ao === 'dahoi' || ao === 'tiec') N.botC = N.topC; if (ao === 'vest') N.botC = N.topC; return N;
}
// the look for this hour: after dusk no áo dài, no bà ba, no school uniform, no sun hat; part of the grown-ups are dressed up. mild: only takes the day things off, for people at work. Each look keeps one evening look, so the same few bodies are shared
export function theoGio(L, h, mild = false) {
  if (!toi(h)) return L; let o = seen.get(L); if (!o) seen.set(L, o = {}); const k = mild ? 'm' : 'p'; if (o[k]) return o[k]; const grown = L.age === 'lon' || L.age === 'thieu'; let N = L;
  if (!mild && grown && L.hat !== 'baohiem' && Math.random() < (L.age === 'lon' ? .5 : .35)) N = party(L); else if (!mild && grown && L.hat === 'baohiem' && Math.random() < .35) N = { ...party(L, L.f ? pick(['khoacda', 'bomber', 'vest']) : null), hat: 'baohiem' }; // nobody rides in a gown
  else if (ngay(L)) { N = { ...L }; if (SUN.has(N.hat)) N.hat = ''; if (DAY.has(N.ao)) Object.assign(N, { ao: N.age === 'gia' ? (N.f ? 'bo' : 'somi') : N.age === 'be' ? 'sot' : pick(PLAIN[N.f ? 1 : 0]), botC: '', print: '', topC: N.ao === 'hocsinh' || N.ao === 'aodai' ? pick(['#e8442e', '#1685c9', '#f7b118', '#1f9d63', '#9447a8', '#f0567d', '#16b3a6']) : N.topC }); if (N.ao === 'bo') { N.botC = N.topC; N.print = 'hoa'; N.printC = '#fff6e0'; } }
  seen.set(N, { [k]: N }); return o[k] = N;
}
