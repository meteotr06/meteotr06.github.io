/* F-4E 2020 ve TYPHOON KOKPITI: kendi cizimimiz, dis dosya yok. HUD, radar ekrani ve malzeme F-16 ile ortak (kokpit.js).
   F-4E gosterge yerleri ve boylari: FGMEMBERS/F4E panel dosyasindaki koordinatlar (yalniz sayilar okundu). On ekran ve HUD: 2020 yenilemesi (TWZ); ekranin paneldeki yeri OYUN KARARI.
   Typhoon: uc adet 150 mm ekran, sag siperde 75 mm yedek ekran (Flight International 1999), HUD 30 x 25 derece (eurofighter.airpower.at). Ekran ici yerlesim, koltuk ve cerceve OYUN KARARI. */
import * as THREE from "three";
import { camMal } from "./ucak.js";
import { GOZ, tuval, malKur, hudMalKur, tusBulKur, ekranKur } from "./kokpit.js";
const kis = (x, a, b) => x < a ? a : x > b ? b : x, R = 180 / Math.PI, PI = Math.PI, DON = PI * 2, V3 = (q) => new THREE.Vector3(...q);
const vir = (x, n = 1) => x.toFixed(n).replace(".", ",");
/* ekranda gorunen sayilar: HUD ile ayni yuvarlama tek yerden */
export const SAYI = { hiz: (o) => Math.round(Math.max(0, o.kt)), irt: (o) => Math.round(o.ft / 10) * 10, yon: (o) => (Math.round(o.yon) % 360 + 360) % 360 };

/* parcalari tek geometride toplar; renk dogrusal, alfa ortam isigi payi */
function yapi() {
  const P = [], N = [], C = [], el = new THREE.Matrix4();
  const ek = (g, r, M) => { g = g.index ? g.toNonIndexed() : g; if (M) g.applyMatrix4(M); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i); P.push(p.getX(i), y, p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(r[0], r[1], r[2], kis(.25 + (y + .1) * .85, .25, 1)); } };
  const yer = (x, y, z, a = 0, b = 0, c = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a, b, c)).setPosition(x, y, z);
  /* kenari pahli kutu */
  const kutu = (x, y, z, w, h, d, r, a, b, c, pah = .004) => { const q = Math.min(pah, w * .3, h * .3, d * .3), s = new THREE.Shape(), X = w / 2 - q, Y = h / 2 - q; s.moveTo(-X, -Y); s.lineTo(X, -Y); s.lineTo(X, Y); s.lineTo(-X, Y); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * q, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: 2 }); g.translate(0, 0, -(d - 2 * q) / 2); ek(g, r, yer(x, y, z, a, b, c)); };
  const boru = (L, k, r, n = 24) => ek(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(V3)), n, k, 8), r);
  const mil = (x, y, z, k, h, r, a, b, c, n = 14) => ek(new THREE.CylinderGeometry(k, k, h, n), r, yer(x, y, z, a, b, c));
  /* kesitler dizisinden yuzey */
  const yuzey = (S, r) => { const p = []; for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < S[i].length - 1; j++) { const a = S[i][j], b = S[i][j + 1], c = S[i + 1][j], d = S[i + 1][j + 1]; p.push(...a, ...b, ...c, ...b, ...d, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); ek(g, r); };
  const bitir = () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 4)); g.computeBoundingSphere(); return g; };
  return { ek, yer, kutu, boru, mil, yuzey, bitir };
}
const RENK = { f4: { duvar: [.006, .0065, .007], panel: [.045, .050, .054], siyah: [.006, .0065, .007], metal: [.05, .052, .055] }, typhoon: { panel: [.022, .025, .028], siyah: [.006, .0065, .007], metal: [.045, .048, .05] }, gripen: { panel: [.030, .034, .036], siyah: [.006, .0065, .007], metal: [.05, .053, .055] } };   /* Gripen C'de de uc renkli ekran ve genis HUD var; yerlesim Typhoon ciziminden, olculmedi */

/* ortak govde: yan duvar, konsol, siperlik, cerceve, koltuk. t: "f4" | "typhoon" */
function govdeKur(t) {
  const Y = yapi(), K = RENK[t], F4 = t === "f4", ES = F4 ? .43 : .46, EY = F4 ? .70 : .66;
  for (const s of [1, -1]) {
    /* yan duvar ve kanopi esigi: goz hizasinin altinda, one dogru daralir */
    const Z = [-5.0, -4.7, -4.4, -4.0, -3.5, -3.0], G = Z.map((z) => kis(ES + (z + 4.4) * .10, ES - .07, ES + .03));
    Y.yuzey(Z.map((z, i) => [[s * (G[i] - .10), -.25, z], [s * (G[i] - .01), .10, z], [s * G[i], .42, z], [s * (G[i] - .01), EY - .03, z], [s * (G[i] + .015), EY, z], [s * (G[i] + .09), EY - .01, z]]), K.duvar || K.panel);   /* F-4: yan duvar goge yakin parlakti (136/255), koyultuldu: TASARIM SECIMI */
    Y.boru(Z.map((z, i) => [s * (G[i] + .02), EY + .004, z]), .007, K.siyah);
    /* yan konsol ve ustundeki paneller */
    Y.kutu(s * (ES - .10), .20, -4.02, .17, .34, .92, K.panel, 0, 0, 0, .008);
    for (let i = 0; i < 5; i++) { const z = -4.38 + i * .165; Y.kutu(s * (ES - .10), .374, z, .145, .008, .15, K.siyah); for (let k = 0; k < 6; k++) Y.mil(s * (ES - .145 + (k % 3) * .045), .386, z - .035 + (k > 2 ? .07 : 0), k % 2 ? .008 : .0035, .02, k % 2 ? K.metal : [.12, .12, .12], 0, 0, k % 2 ? 0 : .3, 10); }
  }
  Y.kutu(0, -.22, -4.2, .8, .02, 1.7, K.siyah);
  /* panelin alti: orta kaide, iki ayak boslugu, pedallar */ Y.kutu(0, .06, -4.80, .92, .50, .04, K.siyah); Y.kutu(0, .10, -4.70, .17, .36, .14, K.panel, 0, 0, 0, .01); for (const s of [1, -1]) Y.kutu(s * .19, .02, -4.66, .11, .09, .02, K.metal, -.5);
  /* koltuk ve basin arkasi: F-4'te arka govde kapali, geri gorus kotu (Pearl Harbor muzesi) */
  Y.kutu(0, .12, -3.66, .40, .62, .10, [.020, .022, .018], -.24); Y.kutu(0, .80, -3.62, .30, .28, .10, K.siyah, -.18, 0, 0, .02); Y.kutu(0, .0, -3.95, .40, .10, .46, [.020, .022, .018], .06, 0, 0, .02);
  if (F4) { Y.kutu(0, .52, -3.36, .84, 1.02, .05, K.duvar, 0, 0, 0, .01); Y.kutu(0, 1.02, -3.34, .52, .20, .06, K.panel, 0, 0, 0, .02); }
  /* siperlik: ustu mat siyah, ortada HUD kutusu */
  const SY = F4 ? .728 : .698, SG = F4 ? .37 : .41, egri = (x) => SY - .055 * Math.pow(Math.abs(x) / SG, 2.6), X = Array.from({ length: 17 }, (_, i) => (i / 8 - 1) * SG);
  Y.yuzey([-4.595, -4.60, -4.72, -4.95, -5.25].map((z, i) => X.map((x) => [x, egri(x) - (i === 0 ? .014 : 0) - (i > 2 ? (i - 2) * .02 : 0), z])), K.siyah); Y.boru(X.map((x) => [x, egri(x) - .006, -4.597]), .0065, K.siyah, 40);
  Y.kutu(0, SY - .012, -4.63, F4 ? .15 : .26, .035, .12, K.siyah, 0, 0, 0, .006);
  /* cam cercevesi: F-4 uc parca on cam (iki egik direk) + kemer; Typhoon tek kemer */
  const kemer = (z, g, y0, yT, k) => { const L = []; for (let i = 0; i <= 14; i++) { const a = PI * i / 14; L.push([Math.cos(a) * g, y0 + Math.pow(Math.sin(a), .8) * (yT - y0), z + .05 * (1 - Math.sin(a))]); } Y.boru(L, k, K.siyah, 48); };
  if (F4) { kemer(-4.42, .44, EY, 1.13, .017); for (const s of [1, -1]) { Y.boru([[s * .20, .70, -5.12], [s * .225, .88, -4.80], [s * .24, 1.085, -4.44]], .012, K.siyah); /* aynalar */ Y.kutu(s * .235, 1.045, -4.40, .11, .045, .015, K.siyah, -.25, s * -.25); for (const [dx, dy, w, h, r, k] of [[0, .006, .098, .022, [.050, .066, .085], 0], [0, -.0095, .098, .015, [.014, .016, .015], 0], [s * -.012, -.004, .026, .020, [.006, .007, .007], 1]]) Y.kutu(s * .235 + dx, 1.045 + dy, -4.391 - dy * .25 + k * .001, w, h, .003, r, -.25, s * -.25, 0, .001);   /* aynada yansiyan: ustte gok, altta arka govde ve koltuk basligi. Duragan resim: TASARIM SECIMI */ } }
  else kemer(-4.38, .47, EY, 1.18, .015);
  return { Y, K, SY };
}
/* cubuk: ortada, kendi ekseninde yatar */
function cubukKur(K, F4) { const Y = yapi(); Y.boru([[0, 0, 0], [0, .16, .01], [0, .28, -.01]], .013, K.metal, 14); Y.kutu(0, .345, -.008, .036, .12, .046, K.siyah, F4 ? .10 : .2, 0, 0, .012); Y.kutu(0, .412, -.018, .05, .032, .05, K.siyah, .2, 0, 0, .01); for (const x of [-.013, .013]) Y.mil(x, .432, -.012, .006, .012, x < 0 ? [.25, .02, .015] : [.1, .1, .1]); return Y.bitir(); }
function gazKur(K) { const Y = yapi(); for (const x of [-.021, .021]) { Y.kutu(x, .055, 0, .010, .11, .02, K.metal, -.15); Y.kutu(x, .118, -.004, .034, .036, .078, K.siyah, 0, 0, 0, .010); } return Y.bitir(); }

/* F-4 GOSTERGELERI. FG panel koordinati (px) -> metre: ADI 125 px = 125 mm sayildi (ADI tipik 5 inc), ADI ortada */
const F4P = { X: (x) => (x - 564) * .001, Y: (y) => .505 + (y - 185) * .001, Z: -4.72 };
const DEL = { saat: [320, 230, 85], aoa: [320, 140, 85], g: [320, 45, 85], hiz: [432, 185, 122], radalt: [432, 55, 110], ufuk: [564, 185, 125], yon: [564, 55, 125], irt: [678, 230, 85], vvi: [678, 139, 85], pist: [678, 45, 85], yak: [775, 246, 51], ak1: [754, 194, 60], ak2: [819, 194, 60], dv1: [754, 133, 64], dv2: [819, 133, 64], is1: [754, 72, 55], is2: [819, 72, 55], lu1: [754, 19, 50], lu2: [819, 19, 50] };
const A0 = -2.35, A1 = 2.35;   /* yay kadranlarin basi ve sonu (rad, tepeden saat yonunde) */
/* kadran: en az, en cok, buyuk aralik, kucuk aralik, yazi carpani, ad */
export const KADRAN = {
  hiz: (m) => m ? { a: 150, b: 1600, k: 200, i: 50, c: .01, ad: "KM/SA x100", s: .25, e: 6.05 } : { a: 80, b: 850, k: 100, i: 20, c: .01, ad: "KNOT x100", s: .25, e: 6.05 },
  irt: () => ({ a: 0, b: 1000, k: 100, i: 20, c: .01, ad: "", s: 0, e: DON }),
  vvi: (m) => m ? { a: -30, b: 30, k: 10, i: 5, c: 1, ad: "M/SN", s: -PI / 2 - 2.8, e: -PI / 2 + 2.8 } : { a: -6, b: 6, k: 2, i: 1, c: 1, ad: "x1000 FT/DK", s: -PI / 2 - 2.8, e: -PI / 2 + 2.8 },
  aoa: () => ({ a: 0, b: 30, k: 10, i: 2, c: 1, ad: "HÜCUM °", s: A0, e: A1, y: [11, 15] }), g: () => ({ a: -4, b: 10, k: 2, i: 1, c: 1, ad: "G", s: A0, e: A1, kir: 7.5 }),
  radalt: (m) => m ? { a: 0, b: 1500, k: 300, i: 100, c: .01, ad: "YERDEN M x100", s: A0, e: A1 } : { a: 0, b: 5000, k: 1000, i: 200, c: .001, ad: "YERDEN x1000", s: A0, e: A1 },
  dv: () => ({ a: 0, b: 110, k: 50, i: 10, c: .1, ad: "DEVİR", s: A0, e: A1, kir: 104 }), is: () => ({ a: 0, b: 1100, k: 500, i: 100, c: .01, ad: "ISI", s: A0, e: A1, kir: 970 }), ak: () => ({ a: 0, b: 16000, k: 8000, i: 2000, c: .001, ad: "AKIŞ", s: A0, e: A1 }), lu: () => ({ a: 0, b: 1, k: .5, i: .25, c: 10, ad: "LÜLE", s: A0, e: A1 })
};
/* deger -> ibre acisi (tepeden saat yonunde) ve tersi (sinama icin) */
export const aci = (D, x) => D.s + (kis(x, D.a, D.b) - D.a) / (D.b - D.a) * (D.e - D.s), acidan = (D, a) => D.a + (a - D.s) / (D.e - D.s) * (D.b - D.a);
const UFUK = { v: "varying vec2 p; void main(){ p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", f: `varying vec2 p; uniform float yat,yun,isik; void main(){ float r=length(p); if(r>1.) discard; vec2 n=vec2(-sin(yat),cos(yat)), e=vec2(cos(yat),sin(yat)); float a=dot(p,n)*42.+yun, x=dot(p,e), w=fwidth(a)*1.2; vec3 c=a>0.?vec3(.36,.45,.52):vec3(.035,.030,.026); float b=abs(mod(a+5.,10.)-5.), g=mod(floor((a+5.)/10.),3.)==0.?.42:.22; c=mix(c,vec3(.85),smoothstep(w*1.6,w*.4,b)*step(abs(x),g)); c=mix(c,vec3(.95),smoothstep(w*2.2,w*.8,abs(a))); vec2 q=abs(p); float u=step(abs(p.y),.028)*step(.22,q.x)*step(q.x,.62)+step(r,.045); c=mix(c,vec3(.95,.55,.08),min(u,1.)); float t=atan(p.x,p.y), m=smoothstep(.02,.008,abs(mod(t+.2618,.5236)-.2618))*step(.90,r)*step(abs(t),1.1); c=mix(c,vec3(.9),m); float i=atan(e.y*-1.,e.x); c=mix(c,vec3(.95,.55,.08),smoothstep(.05,.03,abs(t-i))*step(.80,r)*step(r,.90)); gl_FragColor=vec4(c*isik*(1.-.35*r*r),1.); }` };

export async function kokpit2Kur({ az, tip }) {
  const F4 = tip === "f4", { Y, K, SY } = govdeKur(tip), grup = new THREE.Group(), { malzeme } = malKur(az), kabuk = malzeme("", 1), lamba = {}, D = {}, goz = { value: new THREE.Vector3(...GOZ) };
  const HX = F4 ? .15 : Math.tan(15 / R), HY0 = F4 ? -.262 : -Math.tan(17 / R), HY1 = F4 ? .055 : Math.tan(8 / R), HB = Math.round(kis(innerHeight * Math.min(devicePixelRatio || 1, 2) * (F4 ? .5 : .7), 320, 1024));
  const E = { mfd1: tuval(512, 512), mfd2: tuval(512, 512), orta: tuval(512, 512), yedek: tuval(256, 256), sayi: tuval(256, 128), hud: tuval(HB, HB) }; E.hud.t.generateMipmaps = false; E.hud.t.minFilter = THREE.LinearFilter;
  const ort = ekranKur({ az, E, HX, HY0, HY1 }), ekle = (g, m, ad, s) => { const n = new THREE.Mesh(g, m); n.name = ad; n.matrixAutoUpdate = false; n.castShadow = n.receiveShadow = !!s; grup.add(n); return n; };
  const ekranM = (t, k = 1.05) => new THREE.MeshStandardMaterial({ color: 0x050607, roughness: .22, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: k, envMapIntensity: .35 });
  const levha = (x, y, z, w, h) => { const g = new THREE.PlaneGeometry(w, h); g.translate(x, y, z); return g; };
  /* bir ekran: cerceve, dort kenarda tuslar */
  const ekran = (ad, x, y, w, k) => { const z = -4.705; for (const s of [1, -1]) { Y.kutu(x + s * (w / 2 + .010), y, z, .020, w + .04, .016, K.siyah); Y.kutu(x, y + s * (w / 2 + .010), z, w + .04, .020, .016, K.siyah); for (let i = 0; i < 5; i++) { const q = (i - 2) * w * .19; Y.kutu(x + s * (w / 2 + .010), y + q, z + .010, .009, .011, .006, K.metal, 0, 0, 0, .001); Y.kutu(x + q, y + s * (w / 2 + .010), z + .010, .011, .009, .006, K.metal, 0, 0, 0, .001); } } ekle(levha(x, y, z - .001, w, w), ekranM(E[k].t), "ekran_" + ad); };
  const PW = F4 ? .74 : .84, PY0 = .26, PY1 = F4 ? .705 : .675, PZ = F4P.Z;
  /* HUD cami: goz konisini kaplar, kenari ince cerceve */
  { const z = -4.615, u = GOZ[2] - z, w = 2 * HX * u + .012, y0 = Math.max(SY + .004, GOZ[1] + HY0 * u), y1 = GOZ[1] + HY1 * u + .006, n = ekle(levha(0, (y0 + y1) / 2, z, w, y1 - y0), hudMalKur(E.hud.t, goz, HX, HY0, HY1), "ekran_hud"); n.renderOrder = 6; const c = ekle(levha(0, (y0 + y1) / 2, z - .004, w, y1 - y0), camMal({ color: 0x2a4a38, opacity: .025, specularIntensity: .10 }), "hudcam"); c.renderOrder = 5; for (const s of [1, -1]) Y.kutu(s * (w / 2 + .002), (y0 + y1) / 2, z, .005, y1 - y0, .012, K.siyah, 0, 0, 0, .001); if (!F4) Y.kutu(0, y1, z, w, .005, .010, K.siyah, 0, 0, 0, .001); }
  const TUS = [["İniş farı", -.30, .40, -4.68, .022, "far"], ["Hava freni", -.36, .41, -4.18, .03, "fren"], ["Motoru çalıştır", .33, .41, -4.18, .03, "jfs"], ["Uyarıyı söndür", -.20, SY - .045, -4.69, .022, "uyari"]];
  const isik = (ad, x, y, z, w, h, renk) => { lamba[ad] = new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0, roughness: .5 }); lamba[ad].color.multiplyScalar(.12); ekle(levha(x, y, z, w, h), lamba[ad], "lamba_" + ad); };
  isik("master_caution", -.20, SY - .045, -4.698, .036, .018, 0xffa020); isik("eng_fire", .20, SY - .045, -4.698, .036, .018, 0xff2a18);
  { const x = F4 ? -.098 : -.175; isik("aoa_down", x, SY + .075, -4.61, .011, .013, 0x35ff70); isik("aoa_steady", x, SY + .057, -4.61, .011, .013, 0xffb020); isik("aoa_up", x, SY + .039, -4.61, .011, .013, 0xff4030); }
  let yuz = null, kip = -1; const IBRE = [], ibreler = {};
  if (F4) {
    TUS.push(["Radar menzili", 0, .642, -4.70, .055, "menzil"], ["Tekerlek kolu", -.345, .40, -4.69, .04, "teker"]);
    for (const [ad, k] of [["Hız saati", "hiz"], ["Yapay ufuk", "ufuk"], ["Pusula", "yon"], ["Yükseklik saati", "irt"], ["Tırmanma hızı", "vvi"], ["Hücum açısı", "aoa"], ["G saati", "g"], ["Yerden yükseklik", "radalt"], ["Saat", "saat"], ["Piste yön", "pist"], ["Yakıt", "yak"], ["Sol motor devri", "dv1"], ["Sağ motor devri", "dv2"], ["Sol türbin sıcaklığı", "is1"], ["Sağ türbin sıcaklığı", "is2"]]) TUS.push([ad, F4P.X(DEL[k][0]), F4P.Y(DEL[k][1]), PZ, DEL[k][2] * .0005]);
    ekran("mfd1", 0, .637, .105, "mfd1"); yuz = tuval(1536, 924); const pg = new THREE.PlaneGeometry(PW, PY1 - PY0, 24, 16); pg.translate(0, (PY0 + PY1) / 2, PZ); { const p = pg.attributes.position, U = pg.attributes.uv; for (let i = 0; i < p.count; i++) { const y = Math.min(p.getY(i), SY - .055 * Math.pow(Math.abs(p.getX(i)) / .37, 2.6) - .012); p.setY(i, y); U.setY(i, (y - PY0) / (PY1 - PY0)); } }   /* ust koseler siperligin altinda kalir */ ekle(pg, new THREE.MeshStandardMaterial({ map: yuz.t, roughness: .7, emissive: 0xffffff, emissiveMap: yuz.t, emissiveIntensity: .10 }), "panel", 1);
    for (const k in DEL) Y.ek(new THREE.TorusGeometry(DEL[k][2] * .0005, .0032, 8, 40), K.siyah, Y.yer(F4P.X(DEL[k][0]), F4P.Y(DEL[k][1]), PZ + .002));
    /* tekerlek kolu, panelin solunda */ Y.mil(-.345, .40, -4.69, .006, .06, K.metal, PI / 2); Y.mil(-.345, .40, -4.655, .020, .014, [.35, .03, .02], 0, 0, PI / 2, 20);
    const im = new THREE.MeshStandardMaterial({ color: 0xf2f2ea, emissive: 0xf2f2ea, emissiveIntensity: .30, roughness: .6 }), ibre = (k, ad, b, w, m = im) => { const r = DEL[k][2] * .0005, s = new THREE.Shape(); s.moveTo(-w * r, -.18 * r); s.lineTo(w * r, -.18 * r); s.lineTo(w * .35 * r, b * r); s.lineTo(-w * .35 * r, b * r); s.closePath(); const n = ekle(new THREE.ShapeGeometry(s), m, "ibre_" + ad); n.position.set(F4P.X(DEL[k][0]), F4P.Y(DEL[k][1]), PZ + .004); IBRE.push(n); ibreler[ad] = n; return n; };
    for (const k of ["hiz", "irt", "vvi", "aoa", "g", "radalt", "pist", "dv1", "dv2", "is1", "is2", "ak1", "ak2", "lu1", "lu2"]) ibre(k, k, .78, .055); ibre("saat", "saat_s", .5, .07); ibre("saat", "saat_d", .76, .05);
    /* yapay ufuk ve donen pusula karti */
    const um = new THREE.ShaderMaterial({ uniforms: { yat: { value: 0 }, yun: { value: 0 }, isik: { value: .62 } }, vertexShader: UFUK.v, fragmentShader: UFUK.f }); { const g = new THREE.PlaneGeometry(.116, .116); g.translate(F4P.X(564), F4P.Y(185), PZ + .003); ekle(g, um, "ufuk"); ibreler.ufuk = um.uniforms; }
    { const p = tuval(256, 256), g = p.g; g.fillStyle = "#07090a"; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = "#e8ecec"; for (let a = 0; a < 360; a += 5) { g.save(); g.rotate(a / R); g.lineWidth = a % 10 ? 1.5 : 3; g.beginPath(); g.moveTo(0, -118); g.lineTo(0, a % 10 ? -110 : -104); g.stroke(); if (a % 30 === 0) { g.font = '600 26px "Consolas",monospace'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText({ 0: "K", 90: "D", 180: "G", 270: "B" }[a] || a / 10, 0, -84); } g.restore(); } p.t.needsUpdate = true; const n = ekle(new THREE.CircleGeometry(.058, 48), new THREE.MeshStandardMaterial({ map: p.t, roughness: .6, emissive: 0xffffff, emissiveMap: p.t, emissiveIntensity: .12 }), "pusula"); n.position.set(F4P.X(564), F4P.Y(55), PZ + .003); IBRE.push(n); ibreler.yon = n; Y.ek(new THREE.ConeGeometry(.005, .013, 3), [.9, .5, .06], Y.yer(0, F4P.Y(55) + .055, PZ + .006, 0, 0, PI)); }
    /* hiz, irtifa ve yakit penceresi: tek tuval, uc dilim. Gercek saatte hiz penceresi yok, okunsun diye OYUN KARARI */
    const pen = (x, y, w, h, i) => { const g = levha(x, y, PZ + .0035, w, h), U = g.attributes.uv; for (let k = 0; k < 4; k++) U.setY(k, 1 - (i + 1 - U.getY(k)) / 3); ekle(g, ekranM(E.sayi.t, .75), "pencere" + i); };
    pen(F4P.X(432), F4P.Y(185) - .026, .060, .021, 0); pen(F4P.X(678), F4P.Y(230) - .018, .050, .0175, 1); pen(F4P.X(775), F4P.Y(246), .044, .0165, 2);
  } else {
    TUS.push(["Radar menzili", -.20, .485, -4.70, .08, "menzil"], ["Tekerlek kolu", -.375, .40, -4.69, .04, "teker"], ["Motor sayfası", .20, .485, -4.70, .08, "sayfa"], ["Durum ekranı", 0, .455, -4.70, .08], ["Yedek göstergeler", .30, .612, -4.70, .05]);
    { const X = Array.from({ length: 25 }, (_, i) => (i / 24 - .5) * PW), ust = (x) => Math.min(PY1, SY - .055 * Math.pow(Math.abs(x) / .41, 2.6) - .012); Y.yuzey([0, .34, .67, 1].map((k) => X.map((x) => [x, PY0 + (ust(x) - PY0) * k, PZ - .002])), K.panel); }   /* ust koseler siperligin altinda kalir */ ekran("mfd1", -.20, .485, .15, "mfd1"); ekran("orta", 0, .455, .15, "orta"); ekran("mfd2", .20, .485, .15, "mfd2"); ekran("yedek", .30, .612, .068, "yedek");
    /* sol siper: veri giris tuslari (tuslar calismaz, etiketi yok) */ for (let i = 0; i < 12; i++) Y.kutu(-.325 + (i % 4) * .017, .635 - Math.floor(i / 4) * .017, PZ + .004, .013, .013, .008, K.metal, 0, 0, 0, .002);
    Y.mil(-.375, .40, -4.69, .006, .06, K.metal, PI / 2); Y.mil(-.375, .40, -4.655, .020, .014, [.35, .03, .02], 0, 0, PI / 2, 20);
  }
  const tx = F4 ? -.345 : -.375; for (const i of [0, 1, 2]) isik("t" + i, tx - .022 + i * .022, .452, PZ + .0045, .013, .013, 0x35ff60); isik("tkol", tx, .432, PZ + .0045, .03, .009, 0xff3020);
  ekle(Y.bitir(), kabuk, "govde", 1);
  const cubuk = ekle(cubukKur(K, F4), kabuk, "kol", 1), gazk = ekle(gazKur(K), kabuk, "gazkolu", 1); cubuk.position.set(0, -.10, -4.40); gazk.position.set(F4 ? -.33 : -.36, .378, -4.2);

  /* F-4 panel yuzu: boya, vida, kadranlar. Birim degisince (kolay/gercek kip) yeniden cizilir */
  function yuzCiz(m) {
    kip = m; const { g, w, h, t } = yuz, O = w / PW, X = (x) => (x + PW / 2) * O, Yp = (y) => (PY1 - y) * O; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#555b5e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const q = Math.sin(i * 91.7) * 43758.5, a = q - Math.floor(q), b = Math.sin(i * 17.3) * 9631.7, c = b - Math.floor(b); g.fillStyle = i % 3 ? "rgba(20,22,24,.07)" : "rgba(190,196,198,.06)"; g.fillRect(a * w, c * h, 2 + a * 22, 1.5); }
    const kad = (k, D) => { const [x, y, d] = DEL[k], cx = X(F4P.X(x)), cy = Yp(F4P.Y(y)), r = d * .0005 * O; g.save(); g.translate(cx, cy); g.fillStyle = "#1c1f21"; g.beginPath(); g.arc(0, 0, r * 1.12, 0, DON); g.fill(); g.fillStyle = "#07090a"; g.beginPath(); g.arc(0, 0, r, 0, DON); g.fill(); if (D) { const yay = (a, b, c) => { g.strokeStyle = c; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .93, aci(D, a) - PI / 2, aci(D, b) - PI / 2); g.stroke(); }; if (D.y) yay(D.y[0], D.y[1], "#38c060"); if (D.kir !== undefined) yay(D.kir, D.b, "#e04028"); g.strokeStyle = g.fillStyle = "#eef0ea"; const n = Math.round((D.b - D.a) / D.i), buyuk = (v) => Math.abs(v / D.k - Math.round(v / D.k)) < 1e-6; for (let i = 0; i <= n; i++) { const v = Math.ceil(D.a / D.i) * D.i + i * D.i; if (v > D.b + 1e-9 || (D.e - D.s > 6.28 && v >= D.b)) continue; const a = aci(D, v), B = buyuk(v); g.lineWidth = r * (B ? .045 : .022); g.beginPath(); g.moveTo(Math.sin(a) * r * .95, -Math.cos(a) * r * .95); g.lineTo(Math.sin(a) * r * (B ? .80 : .87), -Math.cos(a) * r * (B ? .80 : .87)); g.stroke(); if (B) { g.font = `600 ${r * .25}px "Consolas",monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(Math.round(v * D.c * 10) / 10), Math.sin(a) * r * .62, -Math.cos(a) * r * .62); } } if (D.ad) { g.font = `600 ${r * .16}px "Consolas",monospace`; g.fillStyle = "#aeb6b8"; g.textAlign = "center"; g.fillText(D.ad, 0, r * (k === "hiz" ? .22 : .40)); } } g.restore(); };
    for (const k in DEL) { const ad = k.replace(/[12]$/, ""); kad(k, KADRAN[ad] ? KADRAN[ad](m) : null); }
    { const [x, y, d] = DEL.saat, cx = X(F4P.X(x)), cy = Yp(F4P.Y(y)), r = d * .0005 * O; g.strokeStyle = g.fillStyle = "#eef0ea"; for (let i = 0; i < 12; i++) { const a = i / 12 * DON; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * .95, cy - Math.cos(a) * r * .95); g.lineTo(cx + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8); g.stroke(); } }
    { const [x, y, d] = DEL.pist, cx = X(F4P.X(x)), cy = Yp(F4P.Y(y)), r = d * .0005 * O; g.strokeStyle = g.fillStyle = "#eef0ea"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * DON; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * .95, cy - Math.cos(a) * r * .95); g.lineTo(cx + Math.sin(a) * r * .84, cy - Math.cos(a) * r * .84); g.stroke(); } g.font = `600 ${r * .2}px "Consolas",monospace`; g.textAlign = "center"; g.fillText("PİST", cx, cy + r * .5); }
    g.font = '600 15px "Consolas",monospace'; g.textAlign = "center"; g.fillStyle = "#e6e9ea"; for (const [s, k] of [["SOL", "ak1"], ["SAĞ", "ak2"]]) g.fillText(s, X(F4P.X(DEL[k][0])), Yp(F4P.Y(DEL[k][1])) - .036 * O);
    for (let i = 0; i < 22; i++) for (const y of [12, h - 12]) { const x = 14 + i * (w - 28) / 21; g.fillStyle = "#2b2f31"; g.beginPath(); g.arc(x, y, 6, 0, DON); g.fill(); g.strokeStyle = "#878d90"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x + 4, y + 2); g.stroke(); }
    t.needsUpdate = true;
  }
  /* son gosterilen degerler: ibre acisindan geri okunabilir (olcum/78a/kokpit2.mjs) */
  const cevir = (ad, a) => { const n = ibreler[ad]; n.rotation.z = -a; };
  function ibreCiz(o) {
    const m = !!o.metrik; if (kip !== m) yuzCiz(m); const T = o.tb, dik = (D.vvi || 0) * (m ? .3048 : .06);
    const kd = (k, ad, x) => cevir(k, aci(KADRAN[ad](m), x)); kd("hiz", "hiz", o.kt); cevir("irt", (Math.max(0, o.ft) % 1000) / 1000 * DON); kd("vvi", "vvi", dik); kd("aoa", "aoa", o.alfa); kd("g", "g", o.g);
    ibreler.radalt.visible = o.agl !== undefined; if (o.agl !== undefined) kd("radalt", "radalt", m ? o.agl : o.agl * 3.28084);
    for (const i of [1, 2]) { kd("dv" + i, "dv", T.devir); kd("is" + i, "is", T.ftit); kd("ak" + i, "ak", T.ff * 1800); kd("lu" + i, "lu", T.lule); }   /* ucus modeli iki motoru birlikte hesaplar: iki saat ayni degeri, akis yarisini gosterir */
    ibreler.yon.rotation.z = o.yon / R; ibreler.pist.visible = D.tcn !== undefined; cevir("pist", (D.tcn || 0) / R); const s = D.saat || 0; cevir("saat_s", s / 43200 * DON); cevir("saat_d", s % 3600 / 3600 * DON); ibreler.ufuk.yat.value = o.yatis / R; ibreler.ufuk.yun.value = o.yunus;
    for (const n of IBRE) { n.updateMatrix(); n.matrixWorldNeedsUpdate = true; }
  }
  let sonS = ""; function pencere(o) { const L = [SAYI.hiz(o), SAYI.irt(o), Math.round(o.yakit)], k = L.join(); if (k === sonS) return; sonS = k; const { g, w, h, t } = E.sayi; g.fillStyle = "#030404"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4f4ec"; g.font = '600 44px "Consolas",monospace'; g.textAlign = "center"; g.textBaseline = "middle"; L.forEach((s, i) => g.fillText(s, w / 2, (i + .5) * h / 3 + 2)); t.needsUpdate = true; }

  /* TYPHOON ekranlari */
  const yz = (g, s, x, y, b, h, r) => { g.font = `600 ${b}px "Consolas","Roboto Mono",monospace`; g.textAlign = h || "center"; g.textBaseline = "middle"; if (r) g.fillStyle = r; g.fillText(s, x, y); };
  function ufukCiz(g, cx, cy, r, o) { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, DON); g.clip(); g.translate(cx, cy); g.rotate(-o.yatis / R); const p = r / 40, y0 = o.yunus * p; g.fillStyle = "#2b6f9e"; g.fillRect(-2 * r, -99 * r, 4 * r, 99 * r + y0); g.fillStyle = "#5a4128"; g.fillRect(-2 * r, y0, 4 * r, 99 * r); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(-2 * r, y0); g.lineTo(2 * r, y0); for (let a = Math.ceil((o.yunus - 35) / 10) * 10; a <= o.yunus + 35; a += 10) if (a) { const y = y0 - a * p, q = a % 30 ? .2 : .36; g.moveTo(-q * r, y); g.lineTo(q * r, y); } g.stroke(); g.restore(); g.strokeStyle = "#ffb030"; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - r * .6, cy); g.lineTo(cx - r * .2, cy); g.moveTo(cx + r * .2, cy); g.lineTo(cx + r * .6, cy); g.stroke(); }
  function ortaCiz(o) {
    const { g, w, h, t } = E.orta; g.fillStyle = "#020504"; g.fillRect(0, 0, w, h); ufukCiz(g, 256, 262, 128, o); yz(g, String(SAYI.yon(o)).padStart(3, "0") + "°", 256, 44, 66, "center", "#fff");
    yz(g, "HIZ", 62, 178, 44, "center", "#9fd6e8"); yz(g, SAYI.hiz(o), 62, 234, 54, "center", "#fff"); yz(g, "İRT", 448, 178, 44, "center", "#9fd6e8"); yz(g, SAYI.irt(o), 446, 234, SAYI.irt(o) > 9999 ? 42 : 50, "center", "#fff");
    const v = D.vvi || 0; yz(g, "TIRMANMA", 24, 460, 44, "left", "#9fd6e8"); yz(g, (v >= 0 ? "+" : "−") + (o.metrik ? Math.abs(Math.round(v * .3048)) + " m/sn" : Math.abs(Math.round(v * .6) * 100) + " ft/dk"), 488, 460, o.metrik ? 54 : 44, "right", "#fff"); t.needsUpdate = true;
  }
  function sistemCiz(o) {
    const { g, w, h, t } = E.mfd2, T = o.tb; g.fillStyle = "#020504"; g.fillRect(0, 0, w, h);
    for (const [x, ad] of tip === "gripen" ? [[256, "MOTOR"]] : [[136, "SOL"], [376, "SAĞ"]]) {   /* Gripen tek motorlu */ const a = PI * .75, b = PI * 2.25, q = a + (b - a) * kis(T.devir / 110, 0, 1); g.lineCap = "butt"; g.lineWidth = 22; g.strokeStyle = "#17323c"; g.beginPath(); g.arc(x, 128, 96, a, b); g.stroke(); g.strokeStyle = T.a > .02 ? "#ff8b2e" : "#46d37a"; g.beginPath(); g.arc(x, 128, 96, a, q); g.stroke(); yz(g, Math.round(T.devir), x, 122, 80, "center", "#fff"); yz(g, ad + " %", x, 204, 44, "center", "#9fd6e8"); }
    const sat = (y, a, b, c) => { yz(g, a, 24, y, 48, "left", "#9fd6e8"); yz(g, b, 488, y, 54, "right", c || "#fff"); }; sat(278, "YAKIT", Math.round(o.yakit) + " kg", o.yakit < 700 ? "#ffb030" : 0); sat(344, "HÜCUM", vir(o.alfa) + "°"); sat(410, "G", vir(o.g)); if (o.detay) sat(476, "ISI", Math.round(T.ftit) + "°"); else sat(476, o.frenAc > .03 ? "FREN AÇIK" : "İTKİ", o.frenAc > .03 ? "" : Math.round(o.itkiKN) + " kN"); t.needsUpdate = true;
  }
  function yedekCiz(o) { const { g, w, h, t } = E.yedek; g.fillStyle = "#020403"; g.fillRect(0, 0, w, h); ufukCiz(g, 128, 60, 52, o); yz(g, "HIZ", 14, 146, 34, "left", "#9fd6e8"); yz(g, SAYI.hiz(o), 244, 146, 50, "right", "#fff"); yz(g, "İRT", 14, 194, 34, "left", "#9fd6e8"); yz(g, SAYI.irt(o), 244, 194, 50, "right", "#fff"); yz(g, "ÜS", 14, 236, 34, "left", "#9fd6e8"); yz(g, D.tcn === undefined ? "—" : String(Math.round(D.tcn + o.yon) % 360).padStart(3, "0") + "°", 244, 236, 42, "right", "#fff"); t.needsUpdate = true; }

  function guncelle(d) { Object.assign(D, d); cubuk.rotation.set((D.kolP || 0) * -.16, 0, (D.kolR || 0) * -.18); gazk.position.z = -4.10 - .20 * kis(D.gaz || 0, 0, 1); for (const n of [cubuk, gazk]) { n.updateMatrix(); n.matrixWorldNeedsUpdate = true; } }
  return { tip, TUS, tusBul: tusBulKur(TUS), grup, guncelle, lamba, goz, E, D, serit: [], ibreler, hudCiz: (o) => { ort.hudCiz(o); if (F4) { ibreCiz(o); pencere(o); } }, radarCiz: ort.radarCiz, motorCiz: F4 ? () => {} : (o) => { sistemCiz(o); ortaCiz(o); }, kucukCiz: F4 ? () => {} : yedekCiz };
}
