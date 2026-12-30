/* UCAK YAKIN GORUNUSU: boyada panel cizgisi, sebepli kir, mat/parlak ayrimi, kenarda isik; cam kanopide gok yansimasi ve sicak parlama; lulede isi rengi; kanat ucunda nem izi.
   Iki govdede de calisir (calisma kopyasi: ust/alt/orta/kuy atlaslari; yayin paketi: tek f16 atlasi): leke DOKU YERINE degil, UCAK YERINE gore konur (metre; burun -z, yukari +y, sag kanat +x), atlasin acilimina bakmaz.
   ucak.js'in malzemeleri degistirilmez, ustune eklenir: kesik kanat, esneme, golge oldugu gibi calisir. Yeni dosya inmez; leke dokusu burada uretilir.
   Miktarlar OYUN KARARI (gozle), olculmus boya degeri degil. Adres ayari: ?ucakyuz=0 kapali | 1 telefon | 2 tam */
import { CATLAK, catU } from "./kokpit.js"; import * as THREE from "three";

/* ---- leke dokusu (tekrarlanan kare). R: genis leke, G: akinti (v boyunca uzun), B: ince toz, A: dokulmus boya benegi ---- */
function lekeDokusu(n) {
  const v = new Uint8Array(n * n * 4), tohum = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /* a x b gozlu, kenarlari birlesen deger gurultusu; T'ye g agirligiyla eklenir */
  const ekle = (T, a, b, s, g) => {
    const I = new Float32Array(a * b); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) I[j * a + i] = tohum(i, j, s);
    const X = new Int32Array(n * 2), W = new Float32Array(n); for (let x = 0; x < n; x++) { const u = x / n * a, i = Math.floor(u), f = u - i; X[x * 2] = i % a; X[x * 2 + 1] = (i + 1) % a; W[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < n; y++) { const u = y / n * b, j = Math.floor(u), f = u - j, w = f * f * (3 - 2 * f), p = (j % b) * a, q = ((j + 1) % b) * a;
      for (let x = 0; x < n; x++) { const i = X[x * 2], k = X[x * 2 + 1], m = W[x], c = I[p + i] * (1 - m) + I[p + k] * m, d = I[q + i] * (1 - m) + I[q + k] * m; T[y * n + x] += (c * (1 - w) + d * w) * g; } }
  };
  const K = [0, 1, 2, 3].map(() => new Float32Array(n * n));
  ekle(K[0], 5, 5, 1, .5); ekle(K[0], 11, 11, 2, .28); ekle(K[0], 27, 27, 3, .14); ekle(K[0], 61, 61, 4, .08);
  ekle(K[1], 23, 2, 5, .45); ekle(K[1], 57, 4, 6, .35); ekle(K[1], 111, 9, 7, .2);
  ekle(K[2], 43, 43, 8, .45); ekle(K[2], 97, 97, 9, .55);
  ekle(K[3], 9, 9, 10, .35); ekle(K[3], 31, 31, 11, .3); ekle(K[3], 83, 83, 12, .35);
  for (let c = 0; c < 4; c++) { const T = K[c]; let a = 1e9, b = -1e9; for (const x of T) { if (x < a) a = x; if (x > b) b = x; } const o = 255 / (b - a); for (let i = 0; i < T.length; i++) v[i * 4 + c] = (T[i] - a) * o; }
  const t = new THREE.DataTexture(v, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const tak = (s, a, b) => s.includes(a) ? s.replace(a, () => a + "\n" + b) : s;   /* satirin ARKASINA ekler; satir yoksa dokunmaz */

const KOSE_BAS = "varying vec3 vYp; varying vec3 vYn;";

/* boya: roughnessFactor, metalnessFactor ve diffuseColor hazirken. texelRoughness.r = dokudaki kose golgesi (mentese, kapak kenari) */
const BOYA = (tam, n) => `
#if defined( USE_MAP ) && defined( USE_ROUGHNESSMAP )
{
  vec3 yn = normalize(vYn), ya = abs(yn); float yw = smoothstep(.45, .75, ya.y), ypx = max(length(fwidth(vYp)), 1e-4);
  /* 1) PANEL CIZGISI: boyanin kendi cizgisi. Nokta, cevresinin ortalamasindan koyuysa cizgidir; isaretlerin renkli kenarina dokunulmaz */
  vec3 yb = texture2D(map, vMapUv, 2.4).rgb; float yo = dot(yb, vec3(.3333)), yr = max(yb.r, max(yb.g, yb.b)) - min(yb.r, min(yb.g, yb.b));
  float yc = clamp(1. - dot(sampledDiffuseColor.rgb, vec3(.3333)) / max(yo, .004), 0., .5) * (1. - smoothstep(.05, .14, yr)) * (1. - smoothstep(.015, .06, ypx));
  /* 2) KIR: sebepli yerlerde. alt: karinda yag; is: lulenin onunde isinmis sac; me: mentese ve kapak dibi. Hava akisiyla geriye uzar */
  ${tam
    ? `vec4 k1 = mix(textureLod(yLeke, vYp.yz / 2.6 + .37, log2(ypx * ${n}. / 2.6)), textureLod(yLeke, vYp.xz / 2.6, log2(ypx * ${n}. / 2.6)), yw);
  float ak = mix(textureLod(yLeke, vYp.yz * vec2(1.05, .26) + .11, log2(ypx * ${n}. * .7)).g, textureLod(yLeke, vYp.xz * vec2(1.05, .26), log2(ypx * ${n}. * .7)).g, yw);`
    : `vec4 k1 = textureLod(yLeke, (yw > .5 ? vYp.xz : vYp.yz + 1.) * vec2(.8, .22), log2(ypx * ${n}. * .5)); float ak = k1.g;`}
  float go = (1. - smoothstep(.55, 1.15, abs(vYp.x))), alt = (1. - smoothstep(-.65, .15, yn.y)) * go * smoothstep(-5.5, -1.5, vYp.z), is = smoothstep(yLu.x - 1.7, yLu.x - .1, vYp.z) * go * (1. - smoothstep(.7, 1.1, abs(vYp.y))), me = (1. - smoothstep(.55, .84, texelRoughness.r));
  float kir = ((.10 + .55 * alt + .32 * me + .40 * is) * smoothstep(.34, .78, ak) + yc * (.35 + .8 * k1.r) + .10 * smoothstep(.55, .9, k1.r)) * yAy.y;
  /* 3) MAT / PARLAK: sac sac ayri zamanda boyanir; her panel biraz baska ton ve parlaklikta (saskin dizi, cizgisi yok) */
  ${tam
    ? `vec2 yh = vec2((yw > .5 ? vYp.x : vYp.y + 9.) / .58, vYp.z / .92); yh.y += .5 * mod(floor(yh.x), 2.); vec3 yq = fract(vec3(floor(yh).xyx) * .1031); yq += dot(yq, yq.yzx + 33.33); float yama = fract((yq.x + yq.y) * yq.z) - .5;`
    : `float yama = k1.r - .5;`}
  /* 4) KENAR: keskin donen sacta boya asinir ve isigi yakalar. Yuzeyin egriligi ekran turevinden okunur (1/m) */
  ${tam
    ? `vec3 dpx = dFdx(vYp), dpy = dFdy(vYp); float kv = (dot(dFdx(yn), dpx) + dot(dFdy(yn), dpy)) / max(dot(dpx, dpx) + dot(dpy, dpy), 1e-9), ke = smoothstep(7., 26., kv) * (1. - smoothstep(.012, .05, ypx)) * smoothstep(.30, .62, k1.a * .7 + k1.b * .3) * yAy.w;`
    : `float ke = 0.;`}
  /* bayrak ve kokart: parlak gunes altinda ton esleme kirmiziyi pembeye ceviriyordu; boyanin kendisi doygun ve koyu tutulur (Turk bayragi kirmizisi) */
  float kz = smoothstep(.15, .33, diffuseColor.r - max(diffuseColor.g, diffuseColor.b)) * step(diffuseColor.g, diffuseColor.r * .62);
  /* gri boya: gercek F-16 grileri (FS 36118 / 36270) gun isiginda %10-25 yansitir; doku bundan acikti, gunes altinda kum rengine doyuyordu (kisma orani gozle). 92: gercek ucus fotografinda ust yuzey gokten belirgin koyu; gri sac daha koyu, beyaz yazi ve isaret oldugu gibi */
  diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(.40, .43, .465), vec3(.70, .735, .77), smoothstep(.30, .55, dot(sampledDiffuseColor.rgb, vec3(.3333)))), vec3(.36, .002, .008), kz * .86); yKiz = kz;
  /* SECILEN BOYA (Ayarlar > F-16 boyasi): yalniz gri sac boyanir. Beyaz yazi, bayrak, kokart, tekerlek ve motor parcalari dokudaki yeri ve rengiyle ayrilir; iki ton gri farki ve sac cizgileri kalir. Kanat ucu ve dumenin tepesi ikinci renk */
  if (yBoy.w > .5) { vec2 bu = vec2(fract(vMapUv.x), 1. - fract(vMapUv.y));   /* doku ters cevrilerek yuklenir (flipY): resmin ustu v = 1 */ float bl = dot(sampledDiffuseColor.rgb, vec3(.3333)), bk = sampledDiffuseColor.r - max(sampledDiffuseColor.g, sampledDiffuseColor.b);
    float bm = (1. - smoothstep(.36, .55, bl)) * (1. - smoothstep(.02, .08, bk)) * (1. - step(.79, bu.y)) * (1. - step(bu.x, .14) * step(.59, bu.y)) * (1. - step(bu.x, .29) * step(.72, bu.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(yBoy.rgb, yBoy2, max(smoothstep(4.12, 4.14, abs(vYp.x)), smoothstep(2.58, 2.60, vYp.y))) * clamp(bl / .15, .6, 1.4), bm); }
  diffuseColor.rgb *= (1. - clamp(yc * 2.1 * yAy.x, 0., .68)) * (1. + yama * .10 * yAy.x) * (1. + (k1.r - .5) * .12 * yAy.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.034, .029, .023), clamp(kir * .55, 0., .55));
  diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .93, .80), is * .55 * yAy.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .35, .36), ke * .5);
  roughnessFactor = clamp(roughnessFactor * (.86 + .20 * (k1.b - .5) * yAy.x) + (yama * .20 + yc * .25) * yAy.x + kir * .30 - ke * .16 - .10 * (1. - kir), .24, .96);
  metalnessFactor = clamp(metalnessFactor + ke * .35, 0., 1.);
}
#endif`;

/* lule: tavlanmis titan ve nikel, uca dogru saman - bronz - mor - celik mavisi - is. Yaprak yaprak ton farki. vKes: ucak yeri (ucak.js: kesli) */
const LULE = `
{
  float t = clamp((vKes.z - yLu.x) / max(yLu.y - yLu.x, .05), 0., 1.), ac = atan(vKes.y, vKes.x), yp = floor(ac * 3.8197 + .5), yh = fract(sin(yp * 12.9898 + 4.1) * 43758.5453);
  float q = clamp(t + (yh - .5) * .15 + .025 * sin(ac * 61.), 0., 1.);
  /* 94: gercek F-16 lulesi (Commons: "F-16 Exhaust", "F-16 reactor", "F-16 Outlet nozzle Rear View"): yapraklar gri celik, agza dogru kahverengimsi, dudakta is; is yaprak boyunca cizgi cizgi iner. Bakir ve mor yok. Renkler fotografa bakilarak, goz karari */
  float cz = fract(sin(floor(ac * 22.) * 7.31) * 9371.7), is9 = smoothstep(.45, 1., q) * (.45 + .55 * smoothstep(.35, .8, cz));
  vec3 r = mix(vec3(.47, .47, .46), vec3(.40, .38, .35), smoothstep(.05, .4, q)); r = mix(r, vec3(.33, .28, .23), smoothstep(.40, .75, q) * (.5 + .5 * yh)); r = mix(r, vec3(.085, .078, .072), is9);
  float l = dot(diffuseColor.rgb, vec3(.3333)); diffuseColor.rgb = mix(diffuseColor.rgb, r * (.35 + 1.5 * l), .88 * yAy.y); metalnessFactor *= .75; roughnessFactor = clamp(roughnessFactor + (yh - .5) * .16 + .14 * smoothstep(.75, 1., q), .26, .9);
}`;
/* agzin kizarmasi: motor calisirken ic yuz ve dudak. kor: 0 sonuk, .3-.8 kuru guc, 1.7 art yakici */
const KOR = (ic) => `
{
  float t = clamp((vKes.z - yLu.x) / max(yLu.y - yLu.x, .05), 0., 1.), icyuz = step(dot(cross(dFdx(vKes), dFdy(vKes)).xy, vKes.xy), 0.), ab = max(0., yKor - 1.), kd = min(yKor, 1.);
  vec3 sicak = kd * kd * vec3(.045, .010, .002) + ab * vec3(1.9, .50, .06); totalEmissiveRadiance += sicak * smoothstep(.72, 1., t) * ${ic ? "(.25 + .75 * icyuz)" : ".25 * (1. - icyuz)"} * yAy.y;
}`;

/* ISIK: gunese bakan yan siyirma acisinda parlar, obur yan gogun soguk rengine duser. directLight burada son yonlu isiktir (gunes), rengi golgeyle carpilmis gelir */
const ISIK = `
#if NUM_DIR_LIGHTS > 0
{
  float yDb = max(material.diffuseColor.r, max(material.diffuseColor.g, material.diffuseColor.b)), yDs = min(material.diffuseColor.r, min(material.diffuseColor.g, material.diffuseColor.b)), yDoy = smoothstep(.32, .44, (yDb - yDs) / max(yDb, .004)) * (1. - yKiz);   /* renkli boya mi: 0 gri sac, 1 kamuflaj */
  /* goz (ve kamera) isigin rengine uyar: gunesin sarisi ve gogun mavisi gri sacta yarisi kadar kalir */
  vec3 yG = pow(max(yGun, vec3(.02)) / max(dot(yGun, vec3(.3, .59, .11)), .02), vec3(-.76)), yH = pow(max(yGok, vec3(.02)) / max(dot(yGok, vec3(.3, .59, .11)), .02), vec3(-.60)); reflectedLight.directDiffuse *= yG * mix(.60, .82, yKiz); { float gr = (1. - yKiz) * .55; vec3 yB = max(material.diffuseColor, vec3(.002)), yE = reflectedLight.indirectDiffuse / yB; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(.3, .59, .11))) * vec3(.97, 1., 1.04), gr); yE = mix(yE, vec3(dot(yE, vec3(.3, .59, .11))) * vec3(.97, 1., 1.03), gr) * yB; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, yE, yDoy); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, vec3(dot(reflectedLight.indirectSpecular, vec3(.3, .59, .11))) * vec3(.97, 1., 1.04), gr); } reflectedLight.directSpecular *= mix(vec3(1.), yG, .7) * (1. - .85 * yKiz); reflectedLight.indirectSpecular *= 1. - .6 * yKiz; reflectedLight.indirectDiffuse *= yH; reflectedLight.indirectSpecular *= mix(vec3(1.), yH, .5);
  /* 92: mat boya siyirma acisinda cam gibi parlamaz; arkadan ve gunese karsi bakista ust yuzey bembeyaz oluyordu. Dik bakista yansima oldugu gibi, siyirmada yariya iner (oran gozle, gercek fotografla karsilastirildi) */
  { float yS = mix(1., .38, 1. - smoothstep(.12, .55, saturate(dot(normal, geometryViewDir))) ); reflectedLight.directSpecular *= yS; reflectedLight.indirectSpecular *= yS; }
  float yc = dot(normal, directLight.direction), yf = pow(1. - saturate(dot(normal, geometryViewDir)), 5.); vec3 yg = directLight.color * mix(vec3(1.), yG, .7) * RECIPROCAL_PI * yAy.z * (1. - .95 * yKiz);
  reflectedLight.directSpecular += yg * (yf * mix(.20, .16, yDoy) /* mat kamuflaj siyirmada az parlar: TASARIM SECIMI */ * smoothstep(0., .45, yc) + (.040 * pow(saturate(dot(normal, normalize(directLight.direction + geometryViewDir))), 9.) + .22 * pow(saturate(dot(normal, normalize(directLight.direction + geometryViewDir))), 60.)) * saturate(yc));
  reflectedLight.indirectDiffuse *= mix(vec3(1.), mix(vec3(.90, .92, .97), vec3(1.05, 1., .95), smoothstep(-.35, .55, yc)), min(yAy.z, 1.));
}
#endif`;

/* ---- kanopi: keskin gok yansimasi (gok haritasinin kendisi), ince altin kaplama, gunesin camdaki izi ---- */
const CAM_KOSE = `varying vec3 vW; varying vec3 vN; varying vec3 vY; void main(){ vY = position; vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`;
const CAM_PARCA = `varying vec3 vW; varying vec3 vN; varying vec3 vY; ${CATLAK} uniform sampler2D gok; uniform sampler2D ufuk; uniform vec3 gunYon; uniform vec3 gunR; uniform vec4 ay;
void main(){
  vec3 v = normalize(cameraPosition - vW), n = normalize(vN); if (dot(n, v) < 0.) n = -n; float c = clamp(dot(n, v), 0., 1.); vec3 r = reflect(-v, n);
  float F = .11 + .89 * pow(1. - c, 5.); vec2 u = vec2(atan(r.z, r.x) / 6.2831853 + .5, asin(clamp(r.y, -1., 1.)) / 3.14159265 + .5);
  vec3 g = min(textureLod(gok, u, ay.x).rgb, vec3(5.)), y = texture2D(ufuk, vec2(u.x, .5)).rgb * vec3(.34, .35, .36); vec3 e = mix(y, g, smoothstep(-.05, .03, r.y));
  float s = dot(r, gunYon), p = max(s, 0.); vec3 par = gunR * (pow(p, 2600.) * 60. + pow(p, 320.) * 3.2 + pow(p, 26.) * .16) * ay.y;
  /* altin kaplama: dik bakista sicak, siyirmada renksiz */ vec3 k = mix(vec3(1., .84, .56), vec3(1.), smoothstep(.1, .6, F));
  float a = .13 + .10 * pow(1. - c, 2.); vec3 ton = vec3(.050, .038, .016) * dot(y, vec3(.6)); vec3 o = (e * F * k + par * (F + .10)) * ay.z + ton * a;
  vec2 ct = catlak(vY); o += vec3(.80, .86, .92) * ct.x * (dot(y, vec3(.5)) + gunR * .30);
  gl_FragColor = vec4(o, clamp(max(a + F * .75 * ay.z + dot(par, vec3(.02)), ct.y), 0., 1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* ---- nem izi: kanat ucundan (ve koklerden) cikan girdap. Tek cizim: dort serit, kameraya donuk; yolu hucum acisi ve donusle bukulur ---- */
const IZ_KOSE = `attribute vec3 uc; attribute vec4 bil; uniform vec4 hal; uniform vec4 guc; uniform vec3 gunYon; varying vec4 vB; varying float vI; varying float vG;
void main(){ float s = bil.x, k = bil.y, tur = bil.z, L = bil.w, m = s * L; vG = tur < .5 ? guc.x : guc.y; float bk = hal.y * m * m * .5;
  vec3 p = uc + vec3(0., (tur < .5 ? hal.w : 0.) + sin(hal.x) * m + bk, cos(hal.x) * m), y = normalize(vec3(0., sin(hal.x) + hal.y * m, cos(hal.x))); vec4 w = modelMatrix * vec4(p, 1.); vec3 yd = mat3(modelMatrix) * y, b = normalize(cameraPosition - w.xyz), q = cross(yd, b); float l = length(q); q = l > 1e-3 ? q / l : vec3(0., 1., 0.);
  float g = (tur < .5 ? .03 + .14 * sqrt(s) : .05 + .24 * sqrt(s)); w.xyz += q * k * g; vB = vec4(k, m, tur, s); float o = max(dot(-b, gunYon), 0.); vI = .55 + .45 * max(gunYon.y, 0.) + 1.5 * pow(o, 6.) + 2.5 * pow(o, 40.); gl_Position = projectionMatrix * viewMatrix * w; }`;
const IZ_PARCA = `varying vec4 vB; varying float vI; varying float vG; uniform vec4 hal; uniform vec3 gunR; uniform vec3 gokR; uniform sampler2D yLeke;
void main(){ float x = vB.x, s = vB.w, m = vB.y; float d = 1. - x * x; float n = texture2D(yLeke, vec2(x * .12 + m * .05 + vB.z * .3, m * .11 - hal.z * 1.7)).r;
  float don = .5 + .5 * sin(m * 5.2 - hal.z * 34. + x * 2.6 + n * 3.), oz = exp(-x * x * 9.); float a = (oz * .75 + d * .45 * mix(.35, 1., don)) * mix(.55, 1.15, n);
  a *= smoothstep(0., .035, s) * pow(1. - s, 1.35) * smoothstep(0., .25, d) * vG; if (a < .004) discard;
  gl_FragColor = vec4(gokR * 1.7 + gunR * .62 * vI, min(a, .85));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const kis = (x, a, b) => Math.max(a, Math.min(b, x));

/* F: f16Kur ciktisi · UN: dunya.js'in ortak degerleri · az: telefon · kademe: 0 kapali, 1 telefon, 2 tam (verilmezse adres, o da yoksa cihaz) · iz: nem izi kurulsun mu (rakipte hayir) */
export function yuzeyKur(F, { UN, az = false, kademe, iz = true } = {}) {
  const adres = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("ucakyuz"), K = kademe !== undefined ? kademe : adres !== null && /^[012]$/.test(adres) ? +adres : az ? 1 : 2, bos = { kademe: 0, guncelle() {}, ayar() {}, boya() {} };
  if (!K || !F || !F.grup) return bos;
  const tam = K > 1, N = tam ? 512 : 256, leke = yuzeyKur["l" + N] || (yuzeyKur["l" + N] = lekeDokusu(N)), v3 = (a) => ({ value: new THREE.Vector3(...a) });
  const gunR = UN.gunR || v3([1.01, .89, .70]), gokR = UN.gokR || v3([.30, .34, .42]), kor = F.kor || { value: 0 };
  /* yAy: x cizgi ve panel tonu, y kir ve isi rengi, z isik, w kenar */ const yBoy = { value: new THREE.Vector4(0, 0, 0, 0) }, yBoy2 = { value: new THREE.Vector3() }, yAy = { value: new THREE.Vector4(1, 1, 1, 1) }, yLu = { value: new THREE.Vector4(4.6, 5.9, .5, 0) }, B = new THREE.Box3(), B1 = new THREE.Box3();
  /* lulenin yeri modelden okunur: iki govdede baska */
  F.grup.updateMatrixWorld(true); B.makeEmpty(); for (const n of F.grup.children) if (n.isMesh && n.name === "lule") { n.geometry.computeBoundingBox(); B.union(B1.copy(n.geometry.boundingBox).applyMatrix4(n.matrix)); } if (!B.isEmpty()) yLu.value.set(B.min.z, B.max.z, (B.max.x - B.min.x) / 2, 0);

  const tur = (n, m) => /nozzle|^motor$/.test(n.name) || n.name === "lule" ? 2 : m.map && m.roughnessMap ? 1 : 0;
  const ekKur = (t, m) => { const kizgin = /kor/.test(String(m.ilk || "")), T = "|yuz" + K + t + (kizgin ? "k" : ""); const f = (s) => {
    s.uniforms.yAy = yAy; s.uniforms.yLu = yLu; s.uniforms.yLeke = { value: leke }; s.uniforms.yKor = kor; s.uniforms.yGun = gunR; s.uniforms.yGok = gokR; s.uniforms.yBoy = yBoy; s.uniforms.yBoy2 = yBoy2;
    s.vertexShader = tak(tak(s.vertexShader, "#include <common>", KOSE_BAS), "#include <begin_vertex>", "vYp = position; vYn = normal;");
    let p = tak(s.fragmentShader, "#include <common>", "varying vec3 vYp; varying vec3 vYn; uniform vec4 yAy; uniform vec4 yLu; uniform float yKor; uniform sampler2D yLeke; uniform vec3 yGun; uniform vec3 yGok; uniform vec4 yBoy; uniform vec3 yBoy2; float yKiz = 0.;");
    if (t === 1) p = tak(p, "#include <metalnessmap_fragment>", BOYA(tam, N)); if (t === 2) p = tak(tak(p, "#include <metalnessmap_fragment>", LULE), "#include <emissivemap_fragment>", KOR(!kizgin));
    s.fragmentShader = tak(p, "#include <aomap_fragment>", ISIK); }; f.T = T; return f; };
  /* asil islevin metni anahtardir (ucak.js: "kes" + o.toString()): sarilan islev ayni metni ve kendi adini verir ki baska malzemenin programi kullanilmasin */
  const sar = (o, ek) => { const y = function (s, r) { o.call(this, s, r); ek(s); }; y.toString = () => String(o) + ek.T; return y; };
  const gorulen = new Set(); F.grup.traverse((n) => {
    const m = n.material; if (!n.isMesh || !m || !m.isMeshStandardMaterial || gorulen.has(m) || n.renderOrder === 3 || /^isik|^pilot|^yaka/.test(n.name) || m.transparent) return; gorulen.add(m);
    const ek = ekKur(tur(n, m), m), ad = m.customProgramCacheKey(); if (m.ilk) m.ilk = sar(m.ilk, ek); m.onBeforeCompile = sar(m.onBeforeCompile, ek); m.customProgramCacheKey = () => ad + ek.T; m.needsUpdate = true; });

  /* ---- kanopi ---- */
  const cam = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { cat: catU, gok: UN.gok, ufuk: UN.ufuk, gunYon: UN.gunYon, gunR, ay: { value: new THREE.Vector4(az ? 3 : 1.5, 1, 1, 0) } }, vertexShader: CAM_KOSE, fragmentShader: CAM_PARCA }), eskiCam = F.cam.map((n) => n.material);
  for (const n of F.cam) n.material = cam; B.makeEmpty(); for (const n of F.cam) { n.geometry.computeBoundingBox(); B.union(B1.copy(n.geometry.boundingBox).applyMatrix4(n.matrix)); }
  const kutu = B.isEmpty() ? null : { o: [(B.min.x + B.max.x) / 2, B.min.y, (B.min.z + B.max.z) / 2], r: [(B.max.x - B.min.x) / 2, B.max.y - B.min.y, (B.max.z - B.min.z) / 2] }, KAT = F.cam.length ? F.cam[0].layers : null;
  /* camdaki gunes: kubbede yari yon vektorunun degdigi nokta. Tek kucuk kare, toplamali */
  let par = null; if (kutu && typeof document !== "undefined") {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.05, "rgba(255,244,222,.75)"); r.addColorStop(.16, "rgba(255,214,160,.20)"); r.addColorStop(.45, "rgba(255,190,120,.05)"); r.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    /* yatay ince cizgi: kameranin merceginde olan uzama */ g.globalCompositeOperation = "lighter"; const q = g.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, "rgba(255,200,130,0)"); q.addColorStop(.5, "rgba(255,225,180,.45)"); q.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = q; g.fillRect(0, 63, 128, 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; par = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); par.renderOrder = 8; par.name = "camGunes"; par.visible = false; F.grup.add(par); }

  /* ---- nem izi ---- */
  let nem = null; if (iz) {
    const S = tam ? 22 : 12, L = [tam ? 26 : 18, tam ? 5.5 : 4.5], P = [], Q = [], I = [], uclar = [], ku = new THREE.Box3(); for (const i of [0, 1]) { ku.makeEmpty(); for (const n of (F.fuze[i] || [])) { n.geometry.computeBoundingBox(); ku.union(B1.copy(n.geometry.boundingBox).applyMatrix4(n.matrix)); } uclar.push(ku.isEmpty() ? [i ? 4.75 : -4.75, .03, 2.4, 0] : [(ku.min.x + ku.max.x) / 2, (ku.min.y + ku.max.y) / 2, ku.max.z - .3, 0]); }
    /* kok girdabi: govdeyle kanadin birlestigi keskin kenardan, yalniz yuksek hucum acisinda */ for (const s of [-1, 1]) uclar.push([s * .92, .34, -1.6, 1]);
    for (const [x, y, z, t] of uclar) { const o = P.length / 3; for (let i = 0; i <= S; i++) for (const k of [-1, 1]) { P.push(x, y, z); Q.push(Math.pow(i / S, 1.4), k, t, L[t]); } for (let i = 0; i < S; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uc", g.attributes.position); g.setAttribute("bil", new THREE.Float32BufferAttribute(Q, 4)); g.setIndex(I);
    nem = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { hal: { value: new THREE.Vector4() }, guc: { value: new THREE.Vector4() }, gunYon: UN.gunYon, gunR, gokR, yLeke: { value: leke } }, vertexShader: IZ_KOSE, fragmentShader: IZ_PARCA })); nem.name = "nem"; nem.frustumCulled = false; nem.castShadow = nem.receiveShadow = false; nem.renderOrder = 5; nem.visible = false; F.grup.add(nem); }
  if (KAT) for (const n of [par, nem]) if (n) n.layers.mask = KAT.mask;

  const q = new THREE.Quaternion(), h = new THREE.Vector3(), g = new THREE.Vector3(), yer = new THREE.Vector3(), A = { cam: 1, iz: 1, parlama: 1 }, yum = { u: 0, k: 0 };
  return {
    kademe: K, yAy, yLu, cam, nem, par,
    /* canli ayar: { cizgi, kir, isik, kenar, cam, parlama, iz } 0 = kapali, 1 = tasarim */
    boya(a, b) { a ? yBoy.value.set(...a, 1) : yBoy.value.set(0, 0, 0, 0); if (b) yBoy2.value.fromArray(b); },
    ayar(o) { const Y = yAy.value; if (o.cizgi !== undefined) Y.x = o.cizgi; if (o.kir !== undefined) Y.y = o.kir; if (o.isik !== undefined) Y.z = o.isik; if (o.kenar !== undefined) Y.w = o.kenar; if (o.parlama !== undefined) A.parlama = cam.uniforms.ay.value.y = o.parlama; if (o.iz !== undefined) A.iz = o.iz; if (o.cam !== undefined) { cam.uniforms.ay.value.z = o.cam || 1; F.cam.forEach((n, i) => { n.material = o.cam ? cam : eskiCam[i]; }); } },
    /* her kare, kamera yerlestikten sonra. kam: kamera · ic: kokpitte mi · nz: yuk (g) · alfa: hucum acisi (rad) · h: yukseklik (m) · V: hiz (m/sn) · t: saat · dt · yerde · sus: acilis ekrani icin en az iz (0..1) */
    guncelle({ kam, ic = false, nz = 1, alfa = 0, h: yuk = 0, V = 200, t = 0, dt = 1 / 60, yerde = false, sus = 0 }) {
      F.grup.getWorldQuaternion(q); const G = UN.gunYon.value, en = Math.max(gunR.value.x, gunR.value.y, gunR.value.z);
      if (par) { par.visible = false; if (!ic && A.parlama > 0 && en > .2) {
        yer.set(kutu.o[0], kutu.o[1] + kutu.r[1] * .6, kutu.o[2]); F.grup.localToWorld(yer); g.copy(kam.position).sub(yer); const uz = g.length(); g.divideScalar(uz); h.copy(g).add(G); if (h.lengthSq() > .02 && uz < 160) { h.normalize(); const acik = h.dot(g); h.applyQuaternion(q.invert());
          const R = kutu.r, d = Math.sqrt(R[0] * R[0] * h.x * h.x + R[1] * R[1] * h.y * h.y + R[2] * R[2] * h.z * h.z) || 1, k = kis((h.y - .02) / .25, 0, 1); par.position.set(kutu.o[0] + R[0] * R[0] * h.x / d, kutu.o[1] + R[1] * R[1] * h.y / d, kutu.o[2] + R[2] * R[2] * h.z / d).addScaledVector(h, .06);
          const f = .10 + .90 * Math.pow(1 - kis(acik, 0, 1), 5), w = k * kis(.30 + 1.6 * f, 0, 1) * kis((160 - uz) / 60, 0, 1) * A.parlama; if (w > .01) { par.visible = true; par.scale.setScalar((.75 + .045 * uz) * (.6 + .5 * w)); const e = 1.5 * w / en; par.material.color.setRGB(gunR.value.x * e, gunR.value.y * e, gunR.value.z * e); } } } }
      if (nem) { const nemli = kis(1.15 - yuk / 6500, .12, 1), yk = Math.abs(nz), a = yerde ? 0 : Math.max(kis((yk - 2.2) / 4.5, 0, 1) * nemli, sus), b = yerde ? 0 : kis((yk - 4) / 4, 0, 1) * kis((alfa * 57.3 - 9) / 10, 0, 1) * nemli, s = Math.min(1, dt * 6); yum.u += (a - yum.u) * s; yum.k += (b - yum.k) * s;
        const U = nem.material.uniforms; U.guc.value.set(yum.u * .8 * A.iz, yum.k * .6 * A.iz, 0, 0); U.hal.value.set(kis(alfa, -.3, .6), kis((nz - 1) * 9.81 / Math.max(3600, V * V), -.004, .02), t % 1000, .0155 * kis(nz, -3, 9.5)); nem.visible = !ic && (yum.u + yum.k) * A.iz > .02; }
    }
  };
}
