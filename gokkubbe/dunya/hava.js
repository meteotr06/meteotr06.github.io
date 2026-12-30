/* ISIK VE HAVA (altin saat, gece): gok renkleri, uzagin pusa erimesi, gunesin ve ayin halesi, bulut kenarindaki sicak isik, son renk duzeni.
   isik.js'in yanina gelir, onun yerine gecmez: yalniz HAVA_SAAT'te adi gecen saatlerin gogu burada yapilir; ogle, ikindi ve gun batimi isik.js'te kalir.
   Ek cizim cagrisi 0, ek doku 0 MB. Adreste ?hava=0 pus ve haleyi, ?renk=0 son renk duzenini, ?kose=0 kose kararmasini kapatir (baglama: BAGLAMA.md).
   Gunesin yeri uydurma degil: 21 Haziran'da Istanbul'da (41,0 K) gunes 7 derece yukaridayken yonu 295 derecedir. Ayin yeri (14 derece, yon 290) o enlemde mumkun bir yerdir (dik acikligi 24 derece). Parlakliklar OYUN KARARI. */
import * as THREE from "three";
const D2 = Math.PI / 180;
/* alanlar isik.js'teki SAAT ile ayni. hava: [alcak pusun yogunlugu 1/m, 1 / alcak pusun kalinligi 1/m, gunes yonunde pusun parlamasi, gunes ya da ay yuvarlagi] */
export const HAVA_SAAT = {
  altin: { ad: "Altın saat", yuk: 7, az: 295, gunR: [1.75, .88, .34], gokR: [.082, .100, .148], pus: 1 / 24000, gok: 1, gece: 0, isik: 0xffb377, guc: 3.6, yer: [.20, .155, .12], poz: 1.05, dolgu: 4.2, hava: [1 / 20000, 1 / 290, .12, 26] },
  gece: { ad: "Gece", yuk: 14, az: 290, gunR: [.105, .130, .185], gokR: [.024, .034, .060], pus: 1 / 24000, gok: 1, gece: 1, isik: 0xa8bee8, guc: 2.6, yer: [.080, .062, .048], poz: 1.17, dolgu: 7, hava: [1 / 18000, 1 / 260, .40, 1.7] }
};
/* ORTAK icindeki sisle() yerine gecer. havaP sifirken eski sisle ile ayni sonucu verir (ogle, ikindi, gun batimi degismez) */
export const HAVA_GLSL = `
uniform vec4 havaP;
vec3 pusRengi(vec3 V){ vec3 s=ufukAl(V); if(havaP.z>0.){ float m=max(dot(V,gunYon),0.), m4=m*m; m4*=m4; float m16=m4*m4; m16*=m16; float m64=m16*m16; m64*=m64; s+=gunR*havaP.z*(.05*m4+.26*m16+.75*m64); } return s; }
float pusYol(float y0,float y1,float s){ float d=(y1-y0)*s; return abs(d)>.002?(exp(-y0*s)-exp(-y1*s))/d:exp(-y0*s); }   /* us(-y/kalinlik)'in yol ortalamasi */
vec3 sisle(vec3 c, vec3 p){ vec3 e=p-kamP; float L=length(e), y0=max(kamP.y,0.), y1=max(y0+e.y,-60.);
  float o=sisB*L*pusYol(y0,y1,1./1500.); if(havaP.x>0.) o+=havaP.x*L*pusYol(y0,y1,havaP.y);
  o+=pow(smoothstep(38000.,64000.,length(e.xz)),2.)*6.; vec3 f=1.-exp(-o*vec3(.82,1.,1.28)); e/=max(L,.01); vec3 pr=pusRengi(e); { float mv=smoothstep(.10,.42,gunYon.y)*(1.-gece)*smoothstep(.30,.60,max(gunR.r,gunR.g)); if(mv>0.){ float yl=dot(pr,vec3(.3,.59,.11)); pr=mix(pr,mix(pr,yl*vec3(.46,.70,1.10),.90),mv*exp(-o*.42)); } }   /* gunduz pusu: kisa yolda sacilan isik mavidir (Rayleigh), yol uzadikca ufkun rengine doner; oran ucaktan cekilmis Bogaz fotografina gore AYAR; 91: isik kisildi, pus sehri agartmadan mavilestirir */
#ifdef SEH_B
  pr+=sehHale(e);   /* sehirisik.js: o yondeki sehrin isigi. Bina, kopru, agac, zemin ayni pusa erir */
#endif
  return mix(c, pr, f); }`;
/* gok kubbesinde: gunesin (ayin) yuvarlagi ve cevresindeki hale. d: bakis yonu; bulutI: bulutun icinde olma */
export const KUBBE_GLSL = `
vec3 haleEkle(vec3 c, vec3 d, float ic){ if(havaP.w<=0.) return c; float m=dot(d,gunYon); if(m<.9) return c;
  float a=2.*(1.-m), r=mix(.0062,.0088,gece), y=1.-smoothstep(r*r*.80,r*r*1.12,a); vec3 G=gunR/max(gunR.r,.001), ay=vec3(1.);
  if(gece>.5&&y>0.){ vec3 s=normalize(cross(vec3(0.,1.,0.),gunYon)), t=cross(gunYon,s); vec2 u=vec2(dot(d,s),dot(d,t))/r; ay=vec3(.62+.55*smoothstep(.36,.62,texture2D(gurultu,u*.055+.31).r))*(.80+.20*sqrt(max(0.,1.-dot(u,u)))); }   /* ayin koyu lekeleri: bicimi rastgele */
  float h=.10*exp(-a*700.)+.022*exp(-a*110.); return c+(G*(min(havaP.w,3.5)*y+havaP.w*h*.55)*ay*mix(1.,.35,gece*(1.-y)))*(1.-ic); }`;
/* ---- son renk duzeni ---- butun malzemelerin sonundaki ton haritasina eklenir: ek gecis yok. Hafif karsitlik, golgeler soguk, aydinliklar sicak, geceleri gok seritlenmesin diye yarim basamak kum */
export function renkKur(T, R, o = {}) {
  const k = { karsit: .20, soguk: [.955, .995, 1.060], sicak: [1.030, 1.0, .950], ...o }, v = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(",")})`, ad = "tonemapping_pars_fragment", eski = "vec3 CustomToneMapping( vec3 color ) { return color; }", C = T.ShaderChunk[ad];
  if (!C.includes(eski)) return false;   /* three surumu degismis: eski renk duzeni kalir */
  T.ShaderChunk[ad] = C.replace(eski, `vec3 CustomToneMapping( vec3 color ) { vec3 q=sqrt(clamp(ACESFilmicToneMapping(color),0.,1.)); q=mix(q,q*q*(3.-2.*q),${k.karsit.toFixed(3)}); q*=mix(${v(k.soguk)},${v(k.sicak)},smoothstep(.12,.72,dot(q,vec3(.3,.59,.11)))); q=.008+.992*q; q+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.0045; return clamp(q*q,0.,1.); }`);
  R.toneMapping = T.CustomToneMapping; return true;
}
/* kose kararmasi: tuvalin hemen ustunde, yazilarin altinda tek saydam katman */
export function koseKur(tuval, guc = .20) { const e = document.createElement("div"); e.setAttribute("aria-hidden", "true"); e.style.cssText = `position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse 78% 82% at 50% 47%,rgba(6,8,16,0) 58%,rgba(6,8,16,${guc}) 100%)`; tuval.after(e); return e; }
/* saat degisince: pus ve hale degerleri. acik: ?hava=0 ise false; az: telefon (alcak pus kalir, hale kalir: ikisi de yalniz birkac carpma) */
export function havaUygula(UN, ad, acik = true) { const S = HAVA_SAAT[ad]; UN.havaP.value.set(0, 1 / 300, 0, 0); if (!S) return; if (acik) UN.havaP.value.fromArray(S.hava); else UN.havaP.value.w = S.hava[3]; }

/* ---- gok ---- tek sacilim (Rayleigh + Mie + ozon) sayisal toplami + cok kez sacilanin yaklasigi. Katsayilar yayimlanmis standart degerler */
const BR = [5.8e-6, 13.5e-6, 33.1e-6], BO = [.65e-6, 1.881e-6, .085e-6], HR = 8000, HM = 1200, RY = 6371000, RA = RY + 60000;
const boyu = (y, dy) => { const b = y * dy; return -b + Math.sqrt(Math.max(0, b * b - (y * y - RA * RA))); };
function gecir(h, mu, bm, O) { const y = RY + h, b = y * mu; if (b < 0 && y * y - b * b < RY * RY) { O[0] = O[1] = O[2] = 0; return O; } const ds = boyu(y, mu) / 10; let r = 0, m = 0, o = 0; for (let i = 0; i < 10; i++) { const t = (i + .5) * ds, k = Math.sqrt(y * y + t * t + 2 * y * t * mu) - RY; r += Math.exp(-k / HR) * ds; m += Math.exp(-k / HM) * ds; o += Math.max(0, 1 - Math.abs(k - 25000) / 15000) * ds; } for (let i = 0; i < 3; i++) O[i] = Math.exp(-(BR[i] * r + bm * 1.1 * m + BO[i] * o)); return O; }
const faz = (mu, g) => .1194 * (1 - g * g) * (1 + mu * mu) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * mu, 1.5));
function gokIsi(d, g, bm, ck, O) {
  const dy = Math.max(.006, d[1]), y = RY + 2, L = Math.min(boyu(y, dy), 400000), n = 20, mu = d[0] * g[0] + d[1] * g[1] + d[2] * g[2], pR = .0597 * (1 + mu * mu), pM = faz(mu, .76), T = [0, 0, 0]; let r = 0, m = 0, o = 0; O[0] = O[1] = O[2] = 0;
  for (let i = 0, t0 = 0; i < n; i++) { const t1 = L * Math.pow((i + 1) / n, 2.2), ds = t1 - t0, t = (t0 + t1) / 2; t0 = t1; const R = Math.sqrt(y * y + t * t + 2 * y * t * dy), h = R - RY, eR = Math.exp(-h / HR) * ds, eM = Math.exp(-h / HM) * ds; r += eR; m += eM; o += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * ds; gecir(h, (y * g[1] + t * mu) / R, bm, T);
    for (let k = 0; k < 3; k++) { const A = Math.exp(-(BR[k] * (r - eR / 2) + bm * 1.1 * (m - eM / 2) + BO[k] * o)); O[k] += A * (T[k] * (BR[k] * eR * pR + bm * eM * pM) + ck[k] * (BR[k] * eR + bm * .6 * eM)); } } return O;
}
const yum = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/* bir kez: fotograftaki bulut payi (0..1) ve parlakligi. Kirmizi / mavi orani acik gokte 0,3-0,4 (ufka dogru artar), bulutun golgeli yaninda 0,55, aydinliginda 0,85+. Fotograftaki gunesin cevresi sayilmaz */
function bulutPayi(h0, W, H2, ad) {
  const B = new Float32Array(W * H2), P = new Float32Array(W * H2), a = h0.W / W, v = h0.veri, tab = new Float32Array(31745); for (let i = 0; i < 31745; i++) tab[i] = THREE.DataUtils.fromHalfFloat(i); const fh = (x) => tab[x > 31744 ? 0 : x];
  const lo0 = (h0.gunes.u - .5) * 2 * Math.PI, el0 = (.5 - h0.gunes.v) * Math.PI, gx = Math.cos(el0) * Math.cos(lo0), gy = Math.sin(el0), gz = Math.cos(el0) * Math.sin(lo0), c = new Float32Array(W * 2); for (let x = 0; x < W; x++) { const l = ((x + .5) / W - .5) * 2 * Math.PI; c[x * 2] = Math.cos(l); c[x * 2 + 1] = Math.sin(l); }
  for (let y = 0; y < H2; y++) { const el = (.5 - (y + .5) / (2 * H2)) * Math.PI, ce = Math.cos(el), se = Math.sin(el), es = .45 + .13 * Math.exp(-el / .12); for (let x = 0; x < W; x++) { const s = (y * a * h0.W + x * a) * 4, R = fh(v[s]), G = fh(v[s + 1]), M = fh(v[s + 2]), k = y * W + x; let b = M > 0 ? Math.min(1, Math.max(0, (R / M - es) / .23)) : 0; if (b > 0) { b *= b * (3 - 2 * b) * (1 - yum((ce * c[x * 2] * gx + se * gy + ce * c[x * 2 + 1] * gz - .885) / .095)) * Math.min(1, el / .05); } B[k] = b; P[k] = Math.min(1.35, (.2126 * R + .7152 * G + .0722 * M) / .85); } }
  /* isik hesabi icin yumusatilmis pay (yaricap ~5 nokta, iki yonde): keskin pay bulutun icine kenar yankisi basiyordu */
  const Y1 = new Float32Array(W * H2), Y2 = new Float32Array(W * H2), r = Math.max(2, Math.round(5 * W / 2048)), n = 2 * r + 1;
  for (let y = 0; y < H2; y++) { const o = y * W; let t = 0; for (let k = -r; k <= r; k++) t += B[o + (k + W) % W]; for (let x = 0; x < W; x++) { Y1[o + x] = t / n; t += B[o + (x + r + 1) % W] - B[o + (x - r + W) % W]; } }
  for (let x = 0; x < W; x++) { let t = 0; for (let k = -r; k <= r; k++) t += Y1[Math.max(0, k) * W + x]; for (let y = 0; y < H2; y++) { Y2[y * W + x] = t / n; t += Y1[Math.min(H2 - 1, y + r + 1) * W + x] - Y1[Math.max(0, y - r) * W + x]; } }
  return { B, P, Y: Y2 };
}
/* h0: hdrCoz ciktisi. Doner: ayni bicimde yeni gok (gokYap ile ayni alanlar). kucuk: yari boy (doku 21 MB yerine 5 MB) */
export function havaGok(h0, ad, kucuk = false) {
  const S = HAVA_SAAT[ad], W = kucuk ? h0.W >> 1 : h0.W, H = kucuk ? h0.H >> 1 : h0.H, H2 = H >> 1, yh = THREE.DataUtils.toHalfFloat, gc = ad === "gece", e = S.yuk * D2, bo = (S.az - 90) * D2, out = new Uint16Array(W * H * 4), bir = yh(1);
  const g = [Math.cos(e) * Math.cos(bo), Math.sin(e), Math.cos(e) * Math.sin(bo)], uN = bo / (2 * Math.PI) + .5, uS = uN - Math.floor(uN), { B, P, Y: YU } = bulutPayi(h0, W, H2, ad), kay = Math.round((h0.gunes.u - uS) * W), bm = gc ? 7e-6 : 8.5e-6;
  /* kaba izgara: ufka yakin satirlar sik */
  const A = 128, C = 40, K = new Float32Array((A + 1) * (C + 1) * 3), O = [0, 0, 0], T = gecir(0, g[1], bm, [0, 0, 0]), ck = gc ? [.0060, .0075, .0095] : [.0085 + .012 * T[0], .0100 + .010 * T[1], .0125 + .008 * T[2]]; let top = 0, ag = 0;
  for (let j = 0; j <= C; j++) { const el = Math.PI / 2 * Math.pow(j / C, 1.7); for (let i = 0; i <= A; i++) { const lo = (i / A - .5) * 2 * Math.PI; gokIsi([Math.cos(el) * Math.cos(lo), Math.sin(el), Math.cos(el) * Math.sin(lo)], g, bm, ck, O); const o = (j * (A + 1) + i) * 3; K[o] = O[0]; K[o + 1] = O[1]; K[o + 2] = O[2]; if (i < A && j < C) { const w = Math.cos(el) * Math.pow((j + .5) / C, .7); top += (O[0] * .2126 + O[1] * .7152 + O[2] * .0722) * w; ag += w; } } }
  const olc = (gc ? .021 : .235) * S.gok / (top / ag), tm = Math.max(T[0], .02), gr = gc ? [.80, .92, 1.12] : [1, Math.pow(T[1] / tm, .80), Math.pow(T[2] / tm, .80)], alt = S.yer.map(yh), PA = [0, 0, 0], cx = new Float32Array(W), cz = new Float32Array(W); for (let x = 0; x < W; x++) { const l = ((x + .5) / W - .5) * 2 * Math.PI; cx[x] = Math.cos(l); cz[x] = Math.sin(l); }
  const mu0 = (x) => cx[x] * g[0] + cz[x] * g[2], ADIM = [3, 8, 17, 32, 56].map((x) => x * W / 2048), AG = [.22, .34, .50, .55, .45], al = (x, y) => y < 0 || y >= H2 ? 0 : YU[(y | 0) * W + ((((x | 0) + kay) % W + W) % W)];
  for (let y = 0; y < H; y++) {
    const el = (.5 - (y + .5) / H) * Math.PI; if (y >= H2) { for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; out[o] = alt[0]; out[o + 1] = alt[1]; out[o + 2] = alt[2]; out[o + 3] = bir; } continue; }
    const ce = Math.cos(el), se = Math.sin(el), f = Math.pow(Math.max(0, el) / (Math.PI / 2), 1 / 1.7) * C, j = Math.min(C - 1, f | 0), q = f - j, uf = Math.max(.10, 1 - Math.exp(-el / .15)), kb1 = Math.exp(-el / .075), kb2 = Math.exp(-el / .34), kb3 = Math.exp(-el / .7);
    for (let x = 0; x < W; x++) {
      const a = (x + .5) / W * A, i = Math.min(A - 1, a | 0), p = a - i, k0 = (j * (A + 1) + i) * 3, k1 = k0 + (A + 1) * 3; for (let c = 0; c < 3; c++) PA[c] = ((K[k0 + c] * (1 - p) + K[k0 + 3 + c] * p) * (1 - q) + (K[k1 + c] * (1 - p) + K[k1 + 3 + c] * p) * q) * olc;
      if (gc) { PA[0] *= .72; PA[1] *= .90; PA[2] *= 1.12; }   /* ay isigi goze soguk gorunur */
      else { const m = Math.max(0, ce * cx[x] * g[0] + se * g[1] + ce * cz[x] * g[2]), w = Math.min(1, .34 * m * m + .55 * Math.pow(m, 12) + .42 * kb2 * (.35 + .65 * m)); PA[0] *= 1 + .16 * w; PA[1] *= 1 - .15 * w - .05 * kb2; PA[2] *= 1 - .54 * w; const l = .3 * PA[0] + .59 * PA[1] + .11 * PA[2]; if (l > .42) { const k = (.42 + (l - .42) / (1 + (l - .42) * 1.9)) / l; PA[0] *= k; PA[1] *= k * (1 - .10 * (1 - k)); PA[2] *= k * (1 - .35 * (1 - k)); }   /* gunesin cevresi beyaza patlamaz, turuncu kalir */ if (mu0(x) < 0) { const k = -mu0(x) * kb2 * (1 - kb1) * .30; PA[0] *= 1 + k; PA[2] *= 1 + k * .35; } }   /* gunes yani altin, karsisi gul rengi (karsi alacakaranlik kusagi) */
      /* gece: sehrin gokteki isik kubbesi (sodyum ve beyaz lamba karisik) */
      if (gc) { PA[0] += kb1 * .036 + kb2 * .010 + .0028; PA[1] += kb1 * .021 + kb2 * .010 + .0055; PA[2] += kb1 * .011 + kb2 * .014 + .0110;   /* yon yon degisen payi sehirisik.js: sehHale ekler */  }
      const mu = ce * cx[x] * g[0] + se * g[1] + ce * cz[x] * g[2], xk = ((x + kay) % W + W) % W, s = y * W + xk; let b = B[s] * .92; if (mu > .996) b *= 1 - Math.min(1, (mu - .996) / .0025);
      if (b > .004) { /* BULUT: gunese dogru komsu noktalarin kalinligi toplanir. Kenarda yol kisa: isik gecer, kenar parlar; govde kendi golgesinde kalir */
        const X0 = -cz[x] * g[0] + cx[x] * g[2], Y0 = -(ce * g[1] - se * (cx[x] * g[0] + cz[x] * g[2])), m0 = Math.hypot(X0, Y0) || 1, X = X0 / m0 / Math.max(.25, ce), Y = Y0 / m0, m = Math.acos(Math.min(1, Math.max(-1, mu))) * W / (2 * Math.PI); let t = 0; for (let n = 0; n < 5; n++) if (ADIM[n] < m) t += al(x + X * ADIM[n], y + Y * ADIM[n]) * AG[n];
        const pr = P[s], ge = Math.exp(-2.1 * t), ince = 1 - b * b * .75, on = Math.pow(Math.max(0, mu), 5), gu = (.06 + .94 * ge) * (.42 + .46 * pr * pr) * (gc ? .10 : .92) * (.72 + 1.55 * on * (.35 + ince)), or = (.34 + .52 * pr) * (1 - (.42 + .33 * on) * b * (1 - ge));
        for (let c = 0; c < 3; c++) { const cb = gr[c] * gu + PA[c] * or + (gc ? [.030, .022, .017][c] * kb3 : [.010, .012, .020][c]); PA[c] = PA[c] * (1 - b) + (cb * uf + PA[c] * (1 - uf)) * b; } }
      const o = (y * W + x) * 4; out[o] = yh(PA[0]); out[o + 1] = yh(PA[1]); out[o + 2] = yh(PA[2]); out[o + 3] = bir;
    }
  }
  if (gc) { /* YILDIZ: sehir gogunde az gorunur; ufka yakin ve bulutun ustunde yok. Yerleri rastgele */ let t = 20261225; const r = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }, fh = THREE.DataUtils.fromHalfFloat;
    for (let n = 0; n < 900; n++) { const u = r(), se = .12 + .88 * r(), k = r(), w = r(), y = (.5 - Math.asin(se) / Math.PI) * H | 0, x = u * W | 0; if (al(x, y) > .08) continue; const o = (y * W + x) * 4, i = (.05 + .9 * Math.pow(k, 9)) * Math.min(1, (se - .10) * 2.2); [.85 + .3 * w, 1, 1.18 - .3 * w].forEach((c, q) => { out[o + q] = yh(fh(out[o + q]) + i * c); }); } }
  return { W, H, veri: out, ufuk: h0.ufuk, gunes: { u: uS, v: .5 - e / Math.PI, guc: 1 }, yon: g };
}
