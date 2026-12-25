/* Gercek pist: Ataturk 05/23. Uclar uydu fotografindan olculdu (10 m/piksel): GB uc x -19432 z 12330, KD uc x -17157 z 10880; boy 2698 m, yon 57,5 derece. */
export const PIST = { a: [-19432, 12330], b: [-17157, 10880], h: 25.5, yari: 1349, esik: 1209, en: 30 };
PIST.m = [(PIST.a[0] + PIST.b[0]) / 2, (PIST.a[1] + PIST.b[1]) / 2]; { const l = Math.hypot(PIST.b[0] - PIST.a[0], PIST.b[1] - PIST.a[1]); PIST.d = [(PIST.b[0] - PIST.a[0]) / l, (PIST.b[1] - PIST.a[1]) / l]; } PIST.yon = Math.atan2(PIST.d[0], -PIST.d[1]) * 180 / Math.PI;
export const pistte = (x, z) => { const dx = x - PIST.m[0], dz = z - PIST.m[1]; return { s: dx * PIST.d[0] + dz * PIST.d[1], y: -dx * PIST.d[1] + dz * PIST.d[0] }; };
/* Ataturk'un siniri (x, z), uydu goruntusunden elle cikarildi. Icine ev ve sokak uretilmez: sehir tahmini beton apronu mahalle sanip ortasina apartman dikmisti */
export const ALAN = [[-19990, 8650], [-19230, 8650], [-19170, 9330], [-18720, 9330], [-18660, 10290], [-18560, 10560], [-18420, 10760], [-17900, 10790], [-17500, 10780], [-17130, 10480], [-16890, 10520], [-16850, 10820], [-17180, 11180], [-17330, 11420], [-17330, 11640], [-17640, 11840], [-18060, 12080], [-18500, 12270], [-19000, 12450], [-19560, 12400], [-19740, 12160], [-19830, 11900], [-19870, 10950], [-19950, 9700]];
export const alanda = (x, z) => { let ic = false; for (let i = 0, j = ALAN.length - 1; i < ALAN.length; j = i++) { const [a, b] = ALAN[i], [c, d] = ALAN[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) ic = !ic; } return ic; };
export function alanSil(v, n) { for (let j = 0; j < n; j++) { const z = j * 40 - 30700; if (z > 8600 && z < 12500) for (let i = 0; i < n; i++) if (v[j * n + i] && alanda(i * 40 - 30700, z)) v[j * n + i] = 0; } }
/* yukseklik verisi uydudan olculen YUZEYDIR: buyuk hangarlari tepe sanar (Atatürk'te 26 m). Havaalani cevresinde 330 m'den dar cikintilar silinir: once cevrenin en alcagi, sonra onlarin en yuksegi (egim bozulmaz) */
export function supur(I, YARI, ANA) { const n = I.n, h = ANA / (n - 1), X = -18700, Z = 10900, B = 3000, R = Math.max(2, Math.floor(165 / h)), i0 = Math.floor((X - B + YARI) / h) - R, j0 = Math.floor((Z - B + YARI) / h) - R, m = Math.ceil(2 * B / h) + 2 * R + 1; let A = new Float32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) A[j * m + i] = I.H[(j + j0) * n + i + i0];
  const sar = (A, f, dx, dz) => { const C = new Float32Array(m * m); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let e = A[j * m + i]; for (let k = -R; k <= R; k++) { const a = i + k * dx, b = j + k * dz; if (a >= 0 && b >= 0 && a < m && b < m) e = f(e, A[b * m + a]); } C[j * m + i] = e; } return C; };
  A = sar(sar(A, Math.min, 1, 0), Math.min, 0, 1); A = sar(sar(A, Math.max, 1, 0), Math.max, 0, 1);
  for (let j = R; j < m - R; j++) for (let i = R; i < m - R; i++) { const k = (j + j0) * n + i + i0, u = Math.hypot((i + i0) * h - YARI - X, (j + j0) * h - YARI - Z), w = Math.max(0, Math.min(1, (B - 100 - u) / 500)); if (I.S[k] > 127 || w <= 0) continue; let t = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) t += A[(j + b) * m + i + a]; I.H[k] = Math.max(.5, I.H[k] * (1 - w) + Math.min(I.H[k], t / 9 + .3) * w); } }
/* arazi izgarasini pist cevresinde duzle (30 m'lik veri pisti 18-26 m arasinda dalgali gosteriyor) */
export function duzle(I, YARI, ANA) { const n = I.n, h = ANA / (n - 1), i0 = Math.floor((PIST.m[0] - 2100 + YARI) / h), i1 = i0 + Math.ceil(4200 / h), j0 = Math.floor((PIST.m[1] - 2100 + YARI) / h), j1 = j0 + Math.ceil(4200 / h); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = pistte(i * h - YARI, j * h - YARI), u = Math.hypot(Math.max(0, Math.abs(p.s) - PIST.yari - 150), Math.max(0, Math.abs(p.y) - 130)), k = 1 - Math.min(1, Math.max(0, u / 320)), w = k * k * (3 - 2 * k), o = j * n + i; if (w > 0) { I.H[o] = I.H[o] * (1 - w) + PIST.h * w; if (w > .5) I.S[o] = 0; } } }
export const PIST_GLSL = `
uniform vec4 pistM;
float bnt(float x,float a,float b,float w){ return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }
vec4 pistBoya(vec2 p, float g1, float g2, vec2 gx, vec2 gy){   /* gx, gy: yer konumunun ekrandaki degisimi; dal icinde cagrildigi icin disarida hesaplanir */
  vec2 d=p-pistM.xy; float s=dot(d,pistM.zw), y=-d.x*pistM.w+d.y*pistM.z, a=abs(s), b=abs(y), wa=(abs(dot(gx,pistM.zw))+abs(dot(gy,pistM.zw)))*.7+.02, wb=(abs(gx.y*pistM.z-gx.x*pistM.w)+abs(gy.y*pistM.z-gy.x*pistM.w))*.7+.02;
  float ic=(1.-smoothstep(1349.-wa,1349.+wa,a))*(1.-smoothstep(30.-wb,30.+wb,b)); if(ic<=0.) return vec4(0.);
  vec3 c=mix(vec3(.088,.088,.090),vec3(.150,.148,.143),g1)*(.78+.45*g2); c*=.90+.18*step(.5,fract(s/61.))*step(.5,fract((b+4.)/15.));   /* yipranmis asfalt, dokum paftalari */ c=mix(c,vec3(.16,.155,.145)*(.8+.4*g2),smoothstep(22.6,23.4,b)*.8);
  float lastik=exp(-b*b/60.)*(bnt(a,700.,1130.,60.)); c*=1.-.68*lastik; { float ls=bnt(a,620.,1160.,40.)*exp(-pow((b-3.1)/1.1,2.)); c*=1.-.45*ls*(.5+.5*g2); } c*=1.-.12*smoothstep(.96,1.,abs(fract(s/7.5)*2.-1.));
  float m=bnt(b,21.6,22.5,wb)*step(a,1209.); m=max(m,(1.-smoothstep(.45-wb,.45+wb,b))*smoothstep(.0,.02+wa/50.,.6-fract(s/50.))*step(a,1140.));
  float ser=smoothstep(.5-wb*.55,.5+wb*.55,abs(fract(b/3.6)*2.-1.)); m=max(m,bnt(a,1173.,1203.,wa)*bnt(b,1.8,21.,wb)*ser); m=max(m,bnt(a,1206.,1209.,wa)*step(b,22.5));
  m=max(m,bnt(a,765.,812.,wa)*bnt(b,8.5,17.,wb)); float t=max(max(bnt(a,1035.,1058.,wa),bnt(a,890.,913.,wa)),bnt(a,600.,623.,wa)); m=max(m,t*bnt(b,9.,17.,wb)*smoothstep(.4-wb*.6,.4+wb*.6,abs(fract((b-9.)/3.)*2.-1.)));
  c=mix(c,vec3(.62,.62,.60)*(.75+.35*g2),m*.92); return vec4(c,ic); }`;

/* inilebilir yer: pist ve cevresindeki duz havaalani zemini */
export const inilir = (x, z) => { const p = pistte(x, z); return Math.abs(p.s) < 1500 && Math.abs(p.y) < 130; };
