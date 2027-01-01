// Copied from Stonehenge-Film (shared/glsl/world.mjs) and extended here: stones may have a surveyed outline (up to 8 sides), a colour for the
// evidence, the ground may slope, and the lens may be stereographic (uStereo). With uSlope = 0, uStereo = 0 and no outlines it draws exactly the film's picture.
// Stonehenge film — the picture's shaders: a small ray tracer. The stones are solid shapes (a box, worn by noise) in a tree of boxes; every
// sample sends one ray to a random point of the Sun's (or the Moon's) disc, so shadows have their true soft edge, one into the scene and
// the sky for the soft light, and one to a random point of the morning mist, which draws the shafts of light between the stones.
// SKY is three.js' own sky (examples/jsm/objects/Sky.js r187, MIT, Preetham + clouds) as in SunClock-Film, as a function of direction.
// Copyright © 2010-2026 three.js authors. gradient and h12: "Hash without Sine", MIT, Copyright (c) 2014 David Hoskins. Notices: CREDITS.md
export const SKY = /* glsl */`
uniform vec3 uSun, uBetaR, uBetaM; uniform float uSunE, uMieG, uCloud, uCloudDens, uTime, uDisc, uEl;
const float PI = 3.141592653589793;
vec2 gradient(vec2 i){ vec3 p = fract(i.xyx * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.xx + p.yz) * p.zy) * 2. - 1.; }
float gnoise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(gradient(i), f), dot(gradient(i+vec2(1,0)), f-vec2(1,0)), u.x), mix(dot(gradient(i+vec2(0,1)), f-vec2(0,1)), dot(gradient(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y) * 1.6; }
float fbmDrift(vec2 p, float drift){ float r = 0., a = 1.; for (int i = 0; i < 4; i++) { r += a * gnoise(p); a *= .5; p = p * 2. + drift; } return r; }
float hg(float c, float g){ float g2 = g*g; return .07957747154594767 * ((1. - g2) / pow(1. - 2.*g*c + g2, 1.5)); }
vec3 twilight(vec3 d){
  float k = smoothstep(-19., -1., uEl) * (1. - smoothstep(-2.5, 4., uEl)); if (k <= 0.) return vec3(0.);
  float alt = asin(clamp(d.y, 0., 1.)) * 57.2958, side = clamp(dot(normalize(d.xz + 1e-6), normalize(uSun.xz)) * .5 + .5, 1e-4, 1.), dim = exp2(min(uEl, 0.) / 3.1);
  vec3 glow = vec3(1.0,.42,.13) * exp(-alt / 5.) * pow(side, 3.) * .34 + vec3(.85,.40,.34) * exp(-alt / 13.) * pow(side, 1.6) * .12;
  vec3 blue = vec3(.035,.075,.18) * (.45 + .55 * exp(-alt / 40.)) + vec3(.16,.09,.13) * exp(-pow((alt - 11.) / 7., 2.)) * pow(1. - side, 2.) * .5;
  return (glow + blue) * dim * k;
}
vec3 cap(vec3 c, float m){ return c * min(1., m / max(max(c.r, max(c.g, c.b)), 1e-5)); }   // not brighter than m, in its own hue
vec3 sky(vec3 d, float disc, bool clouds){
  d.y = max(d.y, .0005); d = normalize(d);
  float z = acos(d.y), inv = 1. / (cos(z) + .15 * pow(93.885 - z * 180. / PI, -1.253)), sR = 8.4e3 * inv, sM = 1.25e3 * inv;
  vec3 Fex = exp(-(uBetaR * sR + uBetaM * sM)); float c = dot(d, uSun), rc = c * .5 + .5;
  vec3 scat = uSunE * (uBetaR * .05968310365946075 * (1. + rc*rc) + uBetaM * hg(c, uMieG)) / (uBetaR + uBetaM);
  vec3 Lin = pow(scat * (1. - Fex), vec3(1.5)); Lin *= mix(vec3(1.), sqrt(scat * Fex), clamp(pow(1. - uSun.y, 5.), 0., 1.));
  vec3 L0 = vec3(.1) * Fex, base = vec3(0., .0003, .00075);
  vec3 col = (Lin + L0) * .04 + base + twilight(d);
  float hi = smoothstep(2., 7., uEl); col = mix(col, mix(vec3(9., 6.9, 2.7), vec3(40., 38., 33.), hi), clamp((c - .999989) * 200000., 0., 1.) * disc);   // the disc: gold near the horizon, white glare above
  if (clouds && uCloud > 0.) {
    vec2 uv = d.xz / (d.y * .55) * .0002 + uTime * .00002; float ev = uTime * .006;
    float n = clamp(fbmDrift(uv * 1000., ev) * .7 + .5, 0., 1.), region = gnoise(uv * 300.) * .37 + .5, th = 1. - clamp(uCloud + (region - .5) * .6, 0., 1.);
    float hf = smoothstep(0., .06, d.y), mask = smoothstep(th, th + .3, n) * hf, day = smoothstep(-.08, .3, uSun.y);
    vec3 sunC = uSunE * Fex * .0088, amb = Lin * .04 + base; float dep = max(0., n - th), beer = exp(dep * -4.), pow_ = 1. - beer*beer, sh = mix(.45, 1., clamp(beer * pow_ * 2.6, 0., 1.));
    float silver = clamp(.51 / pow(1.49 - c * 1.4, 1.5), 0., 3.), edge = mask * (1. - mask) * 4.;
    vec3 cc = (amb + sunC * sh + sunC * silver * edge * .6) * max(day, .03) + twilight(d) * .9; float a = (1. - exp(dep * uCloudDens * -12.)) * hf;
    col = mix(col - L0 * .04 * a, mix(col, cc, Fex), a);
  }
  return cap(col, 40.);
}`;

export const PROJECT = /* glsl */`
uniform vec3 uCam, uF, uR, uU; uniform float uA, uE, uX, uShift, uStereo; uniform vec2 uRes;
vec3 rayDir(vec2 px){   // pixel → direction (the inverse of scene.mjs projectDir)
  float x = (px.x / uRes.x * 2. - 1.) * uX, y = (px.y * 2. - uRes.y) / uRes.x * uX + uShift; if (uStereo > .5) { float q = (x * x + y * y) * .25; return (uR * x + uU * y + uF * (1. - q)) / (1. + q); }
  float l = atan(uA * x) / uA, v = y * pow(cos(uA * l), uE);
  return normalize(uR * sin(l) + uF * cos(l) + uU * v);
}`;

// the far edge of the land: low downs, 0.6° high where the solstice Sun rises, 0.5° where it sets, 0.2° under the southern moonrise
export const LAND = /* glsl */`
uniform vec2 uAx;   // the ring's axis on the ground (x, z)
float ridge(vec2 d){ d = normalize(d); float a = dot(d, uAx), b = d.x * -uAx.y + d.y * uAx.x, l = atan(b, a), k = a * a;   // (l: angle from the axis, + to the south-east)
  float base = mix(b > 0. ? .0030 : .0062, a > 0. ? .0105 : .0087, k * k), w = 1. - .9 * smoothstep(.90, .995, abs(a));
  return base + w * (.0022 * gnoise(vec2(l * 5., 2.)) + .0009 * gnoise(vec2(l * 23., 8.))); }`;

export const NODES = /* glsl */`
uniform highp sampler2D uTree, uStones; uniform int uNodes;`;

// the shape of a stone: how far a point in its own frame is from its worn surface
export const SHAPE = /* glsl */`
uniform highp sampler3D uN3;
float n3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f); return texture(uN3, (i + f + .5) / 32.).r; }   // value noise from one texture read
vec4 gX0, gX1, gZ0, gZ1, gC0, gC1; float gPoly;   // the outline of the stone at hand: eight sides, each a direction and a distance
// a stone in its own frame: a box, a little narrower at the top, its edges rounded, its faces worn
float dStone(vec3 q, vec3 h, float sd, float kind){
  if (kind >= 10.) { vec3 e = h; float k = length(q / e), d = (k - 1.) * min(e.x, min(e.y, e.z)); vec3 b = abs(q) - e * .74; float bx = length(max(b, 0.)) + min(max(b.x, max(b.y, b.z)), 0.) - .18 * e.x;
    return mix(d, bx, .62) + (n3(q * .9 + sd) - .5) * .42 + (n3(q * 2.6 + sd * 1.7) - .5) * .13; }
  float ty = q.y / h.y, up = smoothstep(-.3, 1., ty) * step(h.z, h.y); vec3 e = vec3(h.x * (1. - .07 * up), h.y, h.z * (1. - .10 * up)); q.x += (n3(vec3(q.y * .45, sd, 3.)) - .5) * .13 * kind; q.z += (n3(vec3(q.y * .4, sd, 9.)) - .5) * .12 * kind;
  float r = min(.15, .28 * h.y) * (.55 + .45 * kind);
  if (gPoly > 0.) { r *= .6; vec2 p = q.xz / vec2(1. - .05 * up); vec4 u = gX0 * p.x + gZ0 * p.y - gC0, v = gX1 * p.x + gZ1 * p.y - gC1; u = max(u, v); vec2 w = vec2(max(max(u.x, u.y), max(u.z, u.w)), abs(q.y) - h.y) + r;
    return length(max(w, 0.)) + min(max(w.x, w.y), 0.) - r + kind * ((n3(q * vec3(.95, .6, .95) + sd) - .5) * .20 + (n3(q * vec3(2.9, 1.7, 2.9) + sd * 1.7) - .5) * .085); }
  vec3 b = abs(q) - e + r; float d = length(max(b, 0.)) + min(max(b.x, max(b.y, b.z)), 0.) - r;
  return d + kind * ((n3(q * vec3(.95, .6, .95) + sd) - .5) * .20 + (n3(q * vec3(2.9, 1.7, 2.9) + sd * 1.7) - .5) * .085);
}
vec4 S(int i, int k){ return texelFetch(uStones, ivec2(k, i), 0); }
void load(int k){ vec4 t = S(k, 10); gPoly = t.w; if (t.w > 0.) { gX0 = S(k, 4); gX1 = S(k, 5); gZ0 = S(k, 6); gZ1 = S(k, 7); gC0 = S(k, 8); gC1 = S(k, 9); } }`;

// One program, three uses. As it is: the ray tracer. With FAST: the land and the sky without the stones, shadows read from a map.
// With FAST and STONE: a stone's mesh, coloured by the same rules. (renderer.mjs puts the words in front.)
export const TRACE = /* glsl */`#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
out vec4 frag;
${SKY}
${PROJECT}
${LAND}
${NODES}
uniform int uFirst, uCount;
uniform vec2 uSlope; uniform vec3 uLight, uLightL, uMoon, uMoonL, uGrass, uStraw, uChalk, uStone, uNight, uGp, uGc, uGlowC; uniform float uEnv, uMw, uSkyK, uMist, uMistH, uRidges, uBank, uWear, uDark;
const float SUNR = .00465;   // the Sun's (and the Moon's) angular radius

uvec3 pcg(uvec3 v){ v = v * 1664525u + 1013904223u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; v ^= v >> 16u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; return v; }
int gI; uvec2 gP;
vec3 rnd(int dim){ vec3 h = vec3(pcg(uvec3(gP, uint(dim)))) / 4294967295.; return fract(h + float(gI) * vec3(.8191725134, .6710436067, .5497004779)); }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
${SHAPE}

float lie(vec2 m){ return dot(uSlope, m) * min(1., 40. / max(length(m), 1e-3)); }   // the ground's height: it slopes across the ring and levels out beyond
float toGround(vec3 o, vec3 d){ if (d.y > -1e-6) return 1e6; float t = -o.y / d.y; for (int i = 0; i < 4; i++) t = max((lie(o.xz + d.xz * t) - o.y) / d.y, 0.); return t; }
struct Hit { int id; float t; vec3 q; };
bool there(int i, float on){ return on >= 1. || fract(h12(vec2(gP) + float(i) * 7.3) + float(gI) * .618034) < on; }   // (a stone half there is in half of the samples)
// the nearest stone on a ray before t. fine = eye rays; any = the first one found will do (shadows)
bool stones(vec3 o, vec3 d, bool fine, bool any, inout float t, out int id, out vec3 lq){
  id = -1; vec3 inv = 1. / (d + vec3(equal(d, vec3(0.))) * 1e-9); int i = 0;
  for (int g = 0; g < 400; g++) { if (i >= uNodes) break;
    vec4 A = texelFetch(uTree, ivec2(0, i), 0), B = texelFetch(uTree, ivec2(1, i), 0); vec3 a = (A.xyz - o) * inv, b = (B.xyz - o) * inv, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), max(mn.z, 0.)), t1 = min(min(mx.x, mx.y), min(mx.z, t)); if (t0 >= t1) { i = int(A.w); continue; }
    i++; int k = int(B.w); if (k < 0) continue;
    vec4 a0 = S(k, 0), a1 = S(k, 1), a2 = S(k, 2), a3 = S(k, 3); if (a3.z <= 0. || !there(k, a3.z)) continue;
    vec3 ax = a1.xyz, ay = a2.xyz, az = cross(ax, ay), h = vec3(a1.w, a2.w, a3.y), oc = o - a0.xyz, q = vec3(dot(oc, ax), dot(oc, ay), dot(oc, az)), e = vec3(dot(d, ax), dot(d, ay), dot(d, az)), m = h + .15;
    vec3 iv = 1. / (e + vec3(equal(e, vec3(0.))) * 1e-9), p0 = (-m - q) * iv, p1 = (m - q) * iv; mn = min(p0, p1); mx = max(p0, p1); t0 = max(max(mn.x, mn.y), max(mn.z, 1e-3)); t1 = min(min(mx.x, mx.y), min(mx.z, t)); if (t0 >= t1) continue;
    load(k); float eps = fine ? max(.0025, t0 * .00025) : .012; int n = fine ? 90 : 20;
    for (int s = 0; s < n; s++) { vec3 w = q + e * t0; float v = dStone(w, h, a3.x, a0.w); if (v < eps || (fine && s == n - 1 && v < eps * 8.)) { t = t0; id = k; lq = w; if (any) return true; break; } t0 += v * .82 + (fine ? 0. : .01); if (t0 > t1) break; }
  }
  return id >= 0;
}
bool blocked(vec3 p, vec3 l){ float t = 400.; int k; vec3 q; return stones(p, l, false, true, t, k, q); }

// ── the ground ── short chalk grassland; the round bank and its ditch; the two natural ridges on the axis
float keep(float wave, float px){ return smoothstep(.75, .22, px / wave); }
vec2 onAxis(vec2 m){ return vec2(dot(m, uAx), dot(m, vec2(-uAx.y, uAx.x))); }   // (u along the axis, v across it)
float strip(vec2 a){ float w = (abs(abs(a.y) - 7.5) + .7 * gnoise(a * vec2(.05, .2))) / 3.; return smoothstep(1., .35, w) * smoothstep(54., 70., a.x) * (1. - smoothstep(190., 260., a.x)) * uRidges; }
float earth(vec2 m){   // the large shapes, metres
  float r = length(m), g = 0.; if (uBank > 0.) { vec2 a = onAxis(m); float open = smoothstep(6., 9.5, abs(a.y) + step(a.x, 0.) * 99.) * smoothstep(2., 4., length(m - vec2(.2, 1.) * 48.) - .5), w = r + gnoise(m * .08) * 1.2; g = (.85 * exp(-pow((w - 46.) / 2.4, 2.)) - .95 * exp(-pow((w - 51.6) / 2.1, 2.)) + .25 * exp(-pow((w - 56.) / 1.7, 2.))) * open * uBank; }
  if (uRidges > 0. && m.y < 60.) g += strip(onAxis(m)) * .55;
  return g + gnoise(m * .021) * .8 + gnoise(m * .07 + 4.) * .16;
}
float relief(vec2 m, float px){ return earth(m) + gnoise(m * .45 + 9.) * .05 * keep(2.2, px) + gnoise(m * 1.7 + 3.) * .028 * keep(.6, px) + gnoise(m * 5.3) * .016 * keep(.19, px) + gnoise(m * vec2(17., 13.)) * .0075 * keep(.065, px) + gnoise(m * vec2(41., 47.)) * .0042 * keep(.022, px); }
vec3 groundN(vec2 m, float px){ float e = max(.006, px * .7), h = relief(m, px); return normalize(vec3(h - relief(m + vec2(e, 0), px), e, h - relief(m + vec2(0, e), px))); }
vec3 groundC(vec2 m, float px, out float lush){
  float big = gnoise(m * .034 + 5.) * .55 + gnoise(m * .13) * .35 + gnoise(m * .5) * .22, mid = gnoise(m * 1.9 + 8.) * keep(.55, px), fine = gnoise(m * 6.7 + 2.) * keep(.16, px), dot_ = (h12(floor(m * 46.)) - .5) * keep(.024, px) * (1. - uStereo);   // (not for an eye on the ground: too near, it would see squares)
 
  vec3 c = mix(uGrass, uStraw, clamp(.36 + .55 * big + .22 * mid + .20 * fine, 0., 1.)); c *= 1. + .26 * mid + .30 * fine + .55 * dot_; lush = 1.;
  float r = length(m), worn = uWear * smoothstep(19., 12., r + 2.5 * gnoise(m * .22)) * (.72 + .5 * gnoise(m * .8)); c = mix(c, uStraw * vec3(.86, .80, .72), clamp(worn, 0., 1.) * .62); lush -= .5 * worn;
  float g = strip(onAxis(m)); if (g > 0.) { vec2 a = onAxis(m); float ch = clamp(g * (.62 + .5 * gnoise(a * vec2(.35, 1.1)) + .25 * fine), 0., 1.); c = mix(c, uChalk, ch * .72); lush -= .7 * ch; }
  if (uBank > 0.) { float w = r + gnoise(m * .08) * 1.2, ch = exp(-pow((w - 46.) / 2.6, 2.)) * (.42 + .5 * gnoise(m * .7)) * uBank; c = mix(c, uChalk * .9, clamp(ch, 0., 1.) * .5); }
  return max(mix(c, vec3(dot(c, vec3(.3, .5, .2))) * vec3(.80, .98, 1.20), uDark), vec3(.004));
}
vec3 milky(vec3 d){
  if (uMw <= 0.) return vec3(0.); float b = asin(clamp(dot(d, uGp), -1., 1.)) * 57.3, l = atan(dot(d, cross(uGp, uGc)), dot(d, uGc)) * 57.3, c = .32 + .68 * exp(-l * l / 5200.);
  float n = fbmDrift(vec2(l * .055, b * .10) + 20., 3.) * .5 + .5, lane = smoothstep(.42, .68, fbmDrift(vec2(l * .045 + 7., b * .16), 1.) * .5 + .5) * exp(-b * b / 30.);
  float g = exp(-b * b / (90. + 160. * c)) * c * (.45 + .9 * n) * (1. - .72 * lane); return vec3(1., .90, .80) * g * uMw * exp(-.16 / max(d.y, .02)); }
vec3 moonDisc(vec3 d){ float c = dot(d, uMoon); if (uMoonL.r <= 0. || c < .99985) return vec3(0.); vec3 a = normalize(cross(uMoon, vec3(0, 1, 0))), b = cross(a, uMoon); vec2 p = vec2(dot(d, a), dot(d, b)) / SUNR; float r = length(p);
  float seas = smoothstep(.42, .66, n3(vec3(p * 1.7 + 4., 1.)) * .7 + n3(vec3(p * 4.1, 5.)) * .3) * smoothstep(1., .55, r); return uMoonL * 7. * smoothstep(1.02, .97, r) * (1. - .42 * seas) + uMoonL * .10 * exp(-max(r - 1., 0.) * .55); }

float seen(vec3 l){ return smoothstep(-.0006, .0006, l.y - ridge(l.xz)); }
vec3 toward(int dim){ vec3 r = rnd(dim), a = normalize(cross(uLight, vec3(.3, .1, .9))), b = cross(uLight, a); float q = sqrt(r.x) * SUNR, f = r.y * 2. * PI; return normalize(uLight + (a * cos(f) + b * sin(f)) * q); }
#ifdef FAST
// the shadow map: the stones seen from the light. uSa, uSb: its axes across the light, uSl along it; uSc, uSh: middle and half size of the box of stones
uniform highp sampler2DShadow uShadow; uniform sampler2D uFoot; uniform vec3 uSa, uSb, uSl, uSc, uSh; uniform vec2 uJit, uTexel;
float open_(vec3 p, int dim, out vec3 l){
  l = uLight; if (uLightL.r <= 0. || l.y <= 0.) return 0.; float v = seen(l); if (uNodes < 1) return v; vec3 q = (vec3(dot(p, uSa), dot(p, uSb), dot(p, uSl)) - uSc) / uSh; if (max(abs(q.x), abs(q.y)) > 1. || q.z > 1.) return v;
  vec3 t = vec3(q.xy, min(-q.z - .05 / uSh.z, 1.)) * .5 + .5; float s = texture(uShadow, t); for (int i = 0; i < 4; i++) s += texture(uShadow, t + vec3(vec2(i & 1, i >> 1) * 2. - 1., 0.) * vec3(uTexel, 0.)); return v * s / 5.;
}
#else
// how much of the Sun (or the Moon) a point gets: 0 or 1 for one random point of its disc
float open_(vec3 p, int dim, out vec3 l){ l = toward(dim); if (uLightL.r <= 0. || l.y <= 0. || rnd(dim + 20).z > seen(l) || blocked(p, l)) return 0.; return 1.; }
#endif
vec3 skyLight(vec3 d){ vec3 s = min(sky(d, 0., false), vec3(1.6)); float g = dot(s, vec3(.2126,.7152,.0722)); return mix(vec3(g), s, .72) * vec3(1.04, .97, 1.02) * uEnv + uNight; }
// grass stands up: it catches a low Sun that a flat floor would miss, and lets some of it through
vec3 grass(vec3 c, vec3 n, vec3 l, vec3 rd, float lush){ float hor = length(l.xz), thru = pow(max(dot(rd, l), 0.), 3.); return c * (max(dot(n, l), 0.) * (1. - .35 * lush) + lush * hor * (.17 + .20 * max(dot(-rd, l), 0.))) + c * vec3(1.15, 1.10, .45) * lush * hor * thru * .55; }
#ifdef FAST
vec3 ambient(vec3 n){   // the soft light from the sky, and what the grass throws back
  vec3 a = (skyLight(normalize(n + vec3(.7, .5, 0.))) + skyLight(normalize(n + vec3(-.35, .5, .6))) + skyLight(normalize(n + vec3(-.35, .5, -.6)))) / 3.; return mix(mix(uGrass, uStraw, .4) * (uLightL * max(uLight.y, 0.) * .26 / PI + a * .6), a, .5 + .5 * n.y); }
float foot(vec3 p){ return texture(uFoot, p.xz / 48. + .5).r; }   // the ground is darker close to the stones
#define SOFT_GROUND(q, n) ambient(n) * foot(q)
vec3 around(vec3 n){   // a stone sees a third less of the sky than an open field: the other stones stand in the way, and those in the sun throw warm light back
  return ambient(n) * .6 + uStone * (uLightL * smoothstep(-.02, .1, uLight.y) * .3 / PI + skyLight(vec3(0, 1, 0)) * .5) * .42; }
#define SOFT_STONE(q, n) around(n)
#else
#define SOFT_GROUND(q, n) indirect(q, cosDir(n, rnd(4)), 5)
#define SOFT_STONE(q, n) indirect(q, cosDir(n, rnd(4)), 5)
#endif
vec3 glowOf(int k){ return uGlowC * S(k, 3).w; }
vec3 cosDir(vec3 n, vec3 r){ float z = r.x * 2. - 1., a = r.y * 2. * PI; return normalize(n + vec3(sqrt(max(0., 1. - z*z)) * vec2(cos(a), sin(a)), z).xzy * .999); }
vec3 indirect(vec3 p, vec3 d, int dim){   // what one ray into the scene brings back (one bounce, itself lit)
  float t = toGround(p, d); bool g = t < 1e6; int k; vec3 lq; t = min(t, 90.); if (t >= 90.) g = false;
  if (stones(p, d, false, false, t, k, lq)) { vec3 q = p + d * t, n = normalize(vec3(-d.x, .1, -d.z)), l; float v = open_(q + n * .02, dim, l); return uStone * (uLightL * v * max(dot(n, l), 0.) / PI + skyLight(normalize(n + vec3(0, .5, 0))) * .7) + glowOf(k); }
  if (!g) return skyLight(d);
  vec3 q = p + d * t, l; q.y = lie(q.xz) + .02; float v = open_(q, dim, l); return mix(uGrass, uStraw, .4) * (uLightL * v * (l.y + .15) / PI + skyLight(vec3(0, 1, 0)) * .7);
}
vec3 hills(vec3 rd, float rg, vec3 rim){   // the far downs, in two layers of haze
  vec2 h = normalize(rd.xz); float l = atan(h.x, -h.y), near = rg * (.52 + .22 * gnoise(vec2(l * 9., 30.))); bool a = rd.y < near;
  vec3 c = mix(uGrass, uStraw, .35 + .4 * gnoise(vec2(l * 60., rd.y * 900.))) * (a ? .72 : .9); c *= uLightL * (.16 + max(uLight.y, 0.)) / PI * .8 * smoothstep(-.02, .06, uLight.y + .02) + skyLight(vec3(0, 1, 0));
  return mix(c, rim, a ? .50 : .72);
}
// mist lying on the ground: one lit point per sample, and what it hides (seen from above, the point is taken only where the mist is)
vec3 mist(vec3 ro, vec3 rd, float t, vec3 col){
  if (uMist <= 0.) return col; float a = uMist * exp(-ro.y / uMistH), k = rd.y / uMistH, T = min(t, 600.), tau = a * (abs(k) < 1e-5 ? T : (1. - exp(-clamp(k * T, -30., 30.))) / k), tr = exp(-tau);
#ifdef FAST
  float c0 = dot(rd, uLight); return col * tr + uLightL * step(0., uLight.y) * min(.55 * mix(hg(c0, .72), .0796, .35) * 1.15 * (1. - tr), 1.6) + skyLight(normalize(vec3(rd.x, .25, rd.z))) * .62 * (1. - tr);   // even mist, no shafts of light
#endif
  vec3 r = rnd(9); float s0 = ro.y > 3.5 * uMistH ? (rd.y < 0. ? min((ro.y - 3.5 * uMistH) / -rd.y, T * .999) : 0.) : 0., R = T - s0, L = s0 > 0. ? max(55., R) : 55., E = 1. - exp(-R / L), x = -L * log(1. - r.x * E), s = s0 + x, pdf = exp(-x / L) / (L * E); vec3 p = ro + rd * s, l; if (p.y < 0.) p.y = .01;
  float dens = uMist * exp(-p.y / uMistH) * (.55 + .9 * n3(vec3(p.x * .11, p.y * .5, p.z * .11) + uTime * .01)), ts = a * (abs(k) < 1e-5 ? s : (1. - exp(-clamp(k * s, -30., 30.))) / k), v = open_(p, 11, l), c = dot(rd, l), ph = mix(hg(c, .72), .0796, .35);
  return col * tr + uLightL * min(v * ph * 1.15 * dens * exp(-ts) / pdf, 1.6) + skyLight(normalize(vec3(rd.x, .25, rd.z))) * .62 * (1. - tr);
}
#ifdef STONE
in vec3 vP, vQ; flat in int vId;
#endif
vec3 shade(vec3 ro, vec3 rd){
  float t = toGround(ro, rd); int kind = t < 1e6 ? 1 : 0, id = -1; vec3 lq; float ts = min(t, 700.);
#ifdef STONE
  kind = 2; id = vId; t = length(vP - ro); lq = vQ;
#endif
#ifndef FAST
  if (stones(ro, rd, true, false, ts, id, lq)) { kind = 2; t = ts; }
#endif
  float rg = ridge(rd.xz); vec3 rim = cap(sky(vec3(rd.x, .014, rd.z), 0., false) * uSkyK, 1.3) + uNight * .3, col;
  if (kind == 0) { if (rd.y < rg) col = hills(rd, rg, rim); else col = sky(rd, uDisc, true) * uSkyK + uNight * (.17 + .20 * exp(-max(rd.y, 0.) * 7.)) + milky(rd) + moonDisc(rd); return mist(ro, rd, 1e5, col); }
  vec3 p = ro + rd * t, n, c, l, e = vec3(0.);
  if (kind == 1) { float px = t * 2. * uX / uRes.x / max(.06, sqrt(-rd.y)), lush; n = groundN(p.xz, px); c = groundC(p.xz, px, lush); vec3 q = p + vec3(0, .015, 0); float v = open_(q, 3, l);
    col = uLightL / PI * v * grass(c, n, l, rd, lush) + c * SOFT_GROUND(q, n); col = mix(col, rim, 1. - exp(-t / 3800.)); col = mix(col, hills(vec3(rd.x, 0., rd.z), rg, rim), smoothstep(700., 2600., t)); }
  else {
    vec4 a0 = S(id, 0), a1 = S(id, 1), a2 = S(id, 2), a3 = S(id, 3); vec3 h = vec3(a1.w, a2.w, a3.y), ax = a1.xyz, ay = a2.xyz, az = cross(ax, ay); float px = max(.004, t * 2. * uX / uRes.x), w = max(.018, px); vec2 k = vec2(w, 0); load(id); vec4 tint = S(id, 11);
    vec3 g = vec3(dStone(lq + k.xyy, h, a3.x, a0.w) - dStone(lq - k.xyy, h, a3.x, a0.w), dStone(lq + k.yxy, h, a3.x, a0.w) - dStone(lq - k.yxy, h, a3.x, a0.w), dStone(lq + k.yyx, h, a3.x, a0.w) - dStone(lq - k.yyx, h, a3.x, a0.w)); vec3 m = normalize(g);
    vec3 s = lq + a3.x * 3.; float rough = mod(a0.w, 10.);   // sarsen: pitted, streaked by rain, lichen on the weather side
    float f1 = keep(.30, px), f2 = keep(.09, px), f3 = keep(.03, px), e1 = .012; vec3 bump = vec3(0.);
    if (f1 > 0.) { vec3 u = s * vec3(6., 3.2, 6.); float b0 = n3(u); bump += vec3(n3(u + vec3(.12, 0, 0)) - b0, n3(u + vec3(0, .12, 0)) - b0, n3(u + vec3(0, 0, .12)) - b0) * 2.6 * f1; }
    if (f2 > 0.) { vec3 u = s * 19.; float b0 = n3(u); bump += vec3(n3(u + vec3(.15, 0, 0)) - b0, n3(u + vec3(0, .15, 0)) - b0, n3(u + vec3(0, 0, .15)) - b0) * 1.7 * f2; }
    if (f3 > 0.) { vec3 u = s * 57.; float b0 = n3(u); bump += vec3(n3(u + vec3(.2, 0, 0)) - b0, n3(u + vec3(0, .2, 0)) - b0, n3(u + vec3(0, 0, .2)) - b0) * .9 * f3; }
    m = normalize(m - (bump - m * dot(bump, m)) * .55); n = normalize(ax * m.x + ay * m.y + az * m.z);
    float cl = n3(s * vec3(.7, .5, .7)), md = n3(s * 2.3), sm = n3(s * 9.), pit = smoothstep(.62, .78, n3(s * vec3(8.3, 6.1, 8.3) + 5.) * .62 + n3(s * 21. + 2.) * .38) * f1 * min(1., rough * 1.1), streak = n3(vec3(s.x * 3.2, s.y * .35, s.z * 3.2)), top = smoothstep(.2, .9, n.y);
    c = uStone * (.74 + .34 * cl) * (.84 + .30 * md) * (.90 + .20 * sm) * (.82 + .30 * streak); c = mix(c, c * vec3(1.10, .97, .82), smoothstep(.45, .75, n3(s * .9 + 11.)) * .6);
    float li = n3(s * 3.7 + 21.) * .6 + n3(s * 11. + 3.) * .4; c = mix(c, vec3(.46, .47, .37), smoothstep(.56, .74, li) * .36 * f1); c = mix(c, vec3(.50, .38, .16), smoothstep(.62, .76, n3(s * 5.3 + 41.) * .6 + n3(s * 17.) * .4) * .30 * f1); c *= 1. - .5 * pit; c = mix(c, c * vec3(.78, .84, .62), top * .5);
    c = mix(c, tint.rgb * dot(c, vec3(.3, .5, .2)) * 2.1, tint.a);
    float foot = smoothstep(.55, 0., p.y - lie(p.xz) + .3 * md); c = mix(c, c * vec3(.62, .68, .46), foot * .6);
    vec3 q = p + n * .02 + normalize(ax * m.x + ay * m.y + az * m.z) * .01; float nl, v = open_(q, 3, l); nl = max(dot(n, l), 0.); e = uGlowC * a3.w;
    vec3 cn = mix(c, vec3(dot(c, vec3(.3, .5, .2))) * vec3(.86, .98, 1.14), uDark);
    col = cn * (uLightL / PI * v * nl + SOFT_STONE(q, n) * mix(.45, 1., smoothstep(0., .9, p.y))) + e * pow(c / max(uStone.g, .05), vec3(1.5)) * (.35 + .65 * abs(dot(n, rd)));
  }
  return mist(ro, rd, t, col);
}
void main(){
  vec4 sum = vec4(0.); gP = uvec2(gl_FragCoord.xy);
#ifdef FAST
#ifdef STONE
  if (vP.y < lie(vP.xz)) discard; vec3 c = cap(shade(uCam, normalize(vP - uCam)), 40.);
#else
  vec3 c = cap(shade(uCam, rayDir(gl_FragCoord.xy + uJit)), 40.);
#endif
  float w = 1. / (1. + 1.3 * max(c.r, max(c.g, c.b))); frag = vec4(c * w, w); return;
#endif
  for (int i = 0; i < uCount; i++) {
    gI = uFirst + i; vec2 j = fract(vec2(.5) + float(gI) * vec2(.7548776662, .5698402910)), q = fract(vec2(.25) + float(gI) * vec2(.8191725134, .6710436067)); j = j - .5 + .6 * (q - .5);
    vec3 c = cap(shade(uCam, rayDir(gl_FragCoord.xy + j)), 40.); float w = 1. / (1. + 1.3 * max(c.r, max(c.g, c.b))); sum += vec4(c * w, w);
  }
  frag = sum;
}`;

// a stone's mesh. WEAR_V runs once for each set of stones: a corner starts on the plain prism and slides onto the worn surface; vP: where it is, vQ: the same in
// the stone's own frame. STONE_V puts it on the screen, SHADOW_V into the picture seen from the light
export const WEAR_V = /* glsl */`#version 300 es
precision highp float; precision highp int; precision highp sampler3D; in vec3 position; in float stone; out vec3 vP, vQ;
${NODES}
${SHAPE}
void main(){
  int k = int(stone); vec4 a0 = S(k, 0), a1 = S(k, 1), a2 = S(k, 2), a3 = S(k, 3); vec3 h = vec3(a1.w, a2.w, a3.y), q = position; load(k); const vec2 e = vec2(.012, 0.);
  if (a0.w >= 10.) { float lo = .3, hi = 2.2; for (int i = 0; i < 14; i++) { float m = (lo + hi) * .5; if (dStone(position * m, h, a3.x, a0.w) < 0.) lo = m; else hi = m; } q = position * lo; }   // a boulder: straight out from its middle
  else for (int i = 0; i < 6; i++) { float d = dStone(q, h, a3.x, a0.w); vec3 g = (vec3(dStone(q + e.xyy, h, a3.x, a0.w), dStone(q + e.yxy, h, a3.x, a0.w), dStone(q + e.yyx, h, a3.x, a0.w)) - d) / e.x; q -= clamp(d, -.4, .4) * g / max(dot(g, g), .3); }
  vQ = q; vP = a0.xyz + a1.xyz * q.x + a2.xyz * q.y + cross(a1.xyz, a2.xyz) * q.z; gl_Position = vec4(0., 0., 0., 1.); }`;
export const STONE_V = /* glsl */`#version 300 es
precision highp float; precision highp int; in vec3 position, local; in float stone;
uniform vec3 uCam, uF, uR, uU; uniform float uX, uStereo; uniform vec2 uRes, uJit; out vec3 vP, vQ; flat out int vId;
void main(){ vId = int(stone); vP = position; vQ = local; vec3 d = vP - uCam; float z = dot(d, uF), n = length(d), w = uStereo > .5 ? (n + z) * .5 : z;
  gl_Position = vec4(dot(d, uR) / uX - uJit.x * 2. / uRes.x * w, dot(d, uU) / uX * uRes.x / uRes.y - uJit.y * 2. / uRes.y * w, uStereo > .5 ? w - .1 * w / n : w - .1, w); }`;
export const SHADOW_V = /* glsl */`#version 300 es
precision highp float; in vec3 position; uniform vec3 uSa, uSb, uSl, uSc, uSh;
void main(){ vec3 q = (vec3(dot(position, uSa), dot(position, uSb), dot(position, uSl)) - uSc) / uSh; gl_Position = vec4(q.xy, -q.z, 1.); }`;
export const SHADOW_F = /* glsl */`#version 300 es
precision mediump float; void main(){}`;
export const COPY = /* glsl */`#version 300 es
precision highp float; in vec2 vUv; out vec4 frag; uniform sampler2D uTex; void main(){ frag = texture(uTex, vUv); }`;

export const FULL = /* glsl */`#version 300 es
in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

// stars: points on the sky, turned with it; hidden by the land and the stones
export const STAR_V = /* glsl */`#version 300 es
precision highp float; precision highp int; in vec3 position; in vec4 star; out vec4 vC;
uniform vec3 uCam, uF, uR, uU; uniform float uA, uE, uX, uShift, uStereo, uGain, uPx, uWide; uniform vec2 uRes; uniform mat3 uEq;
vec2 gradient(vec2 i){ vec3 p = fract(i.xyx * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.xx + p.yz) * p.zy) * 2. - 1.; }
float gnoise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(gradient(i), f), dot(gradient(i+vec2(1,0)), f-vec2(1,0)), u.x), mix(dot(gradient(i+vec2(0,1)), f-vec2(0,1)), dot(gradient(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y) * 1.6; }
${LAND}
${NODES}
vec4 S(int i, int k){ return texelFetch(uStones, ivec2(k, i), 0); }
void main(){
  vec3 d = uEq * position; float x = dot(d, uR), y = dot(d, uU), z = dot(d, uF), l = atan(x, z), al = uA * l; vC = vec4(0.); gl_Position = vec4(3., 3., 0., 1.); gl_PointSize = 1.;
  if (d.y < ridge(d.xz) || (uStereo > .5 ? z < -.9 : abs(al) > 1.5)) return;
  float vis = 1.; vec3 inv = 1. / d; int i = 0;
  for (int g = 0; g < 400; g++) { if (i >= uNodes) break; vec4 A = texelFetch(uTree, ivec2(0, i), 0), B = texelFetch(uTree, ivec2(1, i), 0); vec3 a = (A.xyz - uCam) * inv, b = (B.xyz - uCam) * inv, mn = min(a, b), mx = max(a, b); if (max(max(mn.x, mn.y), max(mn.z, 0.)) >= min(mx.x, min(mx.y, mx.z))) { i = int(A.w); continue; } i++; int k = int(B.w); if (k < 0) continue;
    vec4 a0 = S(k, 0), a1 = S(k, 1), a2 = S(k, 2), a3 = S(k, 3); vec3 ax = a1.xyz, ay = a2.xyz, az = cross(ax, ay), oc = uCam - a0.xyz, q = vec3(dot(oc, ax), dot(oc, ay), dot(oc, az)), e = vec3(dot(d, ax), dot(d, ay), dot(d, az)), m = vec3(a1.w, a2.w, a3.y) + .03, p0 = (-m - q) / e, p1 = (m - q) / e; mn = min(p0, p1); mx = max(p0, p1); if (max(max(mn.x, mn.y), max(mn.z, 0.)) < min(mx.x, min(mx.y, mx.z))) vis *= 1. - a3.z; }
  float X = tan(al) / uA, Y = y / length(vec2(x, z)) * pow(cos(al), -uE); if (uStereo > .5) { X = x * 2. / (1. + z); Y = y * 2. / (1. + z); }
  gl_Position = vec4(X / uX, (Y - uShift) / uX * uRes.x / uRes.y, 0., 1.);
  float fl = exp2(-(.92 + .22 * uWide) * star.w + 1.9 * uWide), ext = exp(-.22 / max(d.y, .03)); gl_PointSize = clamp((mix(1.8, .9, uWide) + mix(3., 2.4, uWide) * sqrt(fl)) * uPx, mix(1.5, 1.2, uWide), 14.) * 2.;   // uWide = 1, the whole sky in one picture: faint stars small and as faint as they are, or they run together
  vC = vec4(star.rgb * fl * ext * uGain * vis, 1.);
}`;
export const STAR_F = /* glsl */`#version 300 es
precision highp float; in vec4 vC; out vec4 frag; void main(){ vec2 p = gl_PointCoord * 2. - 1.; frag = vec4(vC.rgb * exp(-dot(p, p) * 5.5), 0.); }`;

export const DOWN = /* glsl */`#version 300 es
precision highp float; in vec2 vUv; out vec4 frag; uniform sampler2D uTex; uniform vec2 uPx; uniform float uFirstPass;
void main(){ vec4 s = vec4(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec4 c = texture(uTex, vUv + (vec2(x, y) - .5) * uPx * 2.); if (uFirstPass > .5) { c.rgb /= max(c.a, 1e-3); c.rgb = min(c.rgb, vec3(18.)); } s += c; } frag = vec4(s.rgb * .25, 1.); }`;
export const UP = /* glsl */`#version 300 es
precision highp float; in vec2 vUv; out vec4 frag; uniform sampler2D uTex, uAdd; uniform vec2 uPx;
void main(){ vec3 s = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uTex, vUv + vec2(x, y) * uPx).rgb * float((2 - abs(x)) * (2 - abs(y))); frag = vec4(texture(uAdd, vUv).rgb + s / 16., 1.); }`;
export const POST = /* glsl */`#version 300 es
precision highp float; in vec2 vUv; out vec4 frag; uniform sampler2D uTex, uBloom; uniform float uExp, uBloomK, uGrain, uVig, uSat, uSeed;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 neutral(vec3 c){   // three.js NeutralToneMapping (Khronos PBR Neutral), as in the Viewer
  float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c;
  float d = .24, np = 1. - d * d / (p + d - .76); c *= np / p; return mix(c, vec3(np), 1. - 1. / (.15 * (p - np) + 1.)); }
void main(){
  vec4 a = texture(uTex, vUv); vec3 c = a.rgb / max(a.a, 1e-3); c = mix(c, texture(uBloom, vUv).rgb / 6., uBloomK); c *= uExp;
  vec2 q = vUv - .5; c *= 1. - uVig * smoothstep(.12, .62, dot(q, q) * 1.6);
  c = neutral(max(c, 0.)); float l = dot(c, vec3(.2126, .7152, .0722)); c = clamp(mix(vec3(l), c, uSat), 0., 1.);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (h12(gl_FragCoord.xy + uSeed * 61.7) + h12(gl_FragCoord.yx + uSeed * 23.1 + 9.) - 1.) * uGrain; frag = vec4(c, 1.);
}`;
