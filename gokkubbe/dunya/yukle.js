/* OYNARKEN YUKLEME (1.0, parca 7). Ilk oynanabilir ana gerekmeyen dosyalar oyun acildiktan sonra iner ve kareye bolunerek kurulur:
   (1) kokpitin ici  (2) bilgisayarda buyuk dokular: once telefon boyu iner, uc dort ucus dakikasinda buyugu serit serit karta tasinir  (3) arazinin yakin karolari: satir satir kurulur.
   KURAL: bir karede en cok bir doku seridi (2 MB) ve ADIM_MS islemci isi. Butun adimlar oyunun kendi karesinin sonunda (telefon.js: hizAdim) kosar; oyun durunca is de durur.
   Buyuk doku, eski dokunun YERINE konur: three.js nesnesi ayni kalir, yalniz karttaki kaydi degisir. Boylece dokuyu kullanan hicbir dosya bilmek zorunda degil; goruntu kesilirse (webglcontextlost) kucuk doku geri konur, buyugu yeniden tasinir (kesGeldi). */
import * as THREE from "three";
import { KOPRULER, HALIC } from "./kopru.js";
const KOP = [...KOPRULER, ...HALIC];
export const ADIM_MS = 1.2, SERIT_MB = 2;
const an = () => performance.now(), bekle = (ms) => new Promise((r) => setTimeout(r, ms)), tel = () => document.body.classList.contains("dokunmatik");
let D = null, DOK = false, ara = new URLSearchParams(location.search);

/* ---- hangi dosya once kucuk gelir (yalniz bilgisayar) ---- */
const BUYUK = { "veri/cim.jpg": "veri/cim_k.jpg", "veri/f16/boya.jpg": "veri/f16/boya_k.jpg", "veri/f16/boya_r.jpg": "veri/f16/boya_r_k.jpg", "veri/f16/egim.png": "veri/f16/egim_k.png", "veri/f16/orm.jpg": "veri/f16/orm_k.jpg", "veri/f16/ic.webp": "veri/f16/ic_k.webp" };
const damga = window.DAMGA || ((u) => u);
window.DAMGA = (u) => typeof u === "string" && BUYUK[u] && !tel() ? damga(BUYUK[u]) : damga(u);
/* oyunda sonradan istenecek dosyalar internetsiz saklama listesine simdiden girer (index.html: ISTENEN) */
const sakla = (L) => { try { for (const a of L) if (OZET[a]) ISTENEN.add(a); } catch (e) { /* eski sayfa: liste yok */ } };

/* ---- sirali isler: uretec her yield'de durur ---- */
const isler = []; let suan = null;
/* once: buyuk olan one gecer. kart: isi karttaki yarim resme yazar; goruntu kesilirse o resim yok olur, is de iptal edilir (obur isler kaldigi yerden surer) */
export function sirala(ad, uretec, once = 0, kart = false) { if (D && D.hazir && window.ASAMA) ASAMA("arka plan: " + ad); return new Promise((tamam, hata) => { isler.push({ ad, it: uretec, once, tamam, hata, kart }); isler.sort((a, b) => b.once - a.once); }); }
/* uzun bir async kurulum kendini boldurmek icin: await YUKLE.nefes(). Son nefesten beri ADIM_MS gecmediyse beklemez */
let nefT = 0; const nefB = [];
export function nefes() { if (!D || !D.hazir || an() - nefT < ADIM_MS) return undefined; return new Promise((r) => nefB.push(r)); }
const sayac = { kopya: 0, enAdim: 0, enAd: "", kare: 0, is: 0, serit: 0, enSerit: 0 };
let adimBek = 0; function adim(dt) {
  if (!D || !D.hazir) return; if (!kesB) kesBagla(); const t0 = an(), har = PAYI.har; PAYI.har = 0; sayac.kare++; kokpitKare(); if (zem) zeminAdim(har); if (har > TOP - .6 && !serbest() && ++adimBek < 5) return; adimBek = 0; if (sayac.kopya) { sayac.kopya = 0; return; }   /* bu karede golge resmi karta gitti: doku seridi obur kareye (karede toplam 2 MB) */
  /* cevre bu karede zaten kurulduysa (bina, golge) sirali is bir kare bekler; en cok 3 kare */
  if (nefB.length) { nefT = an(); nefB.shift()(); return; }
  const pay = serbest() ? 7 : Math.max(.3, Math.min(ADIM_MS, TOP - har));   /* menude ve molada akicilik beklenmez: is orada hizla biter */
  while (an() - t0 < pay) { if (!suan) { suan = isler.shift() || null; if (!suan) break; } const a = an(); let r; try { r = suan.it.next(); } catch (e) { suan.hata(e); suan = null; break; } const s = an() - a; sayac.is++; if (s > sayac.enAdim) { sayac.enAdim = s; sayac.enAd = suan.ad; } if (r.done) { suan.tamam(r.value); suan = null; } else if (r.value === "kare") break; }
}

/* ---- ORTAK KARE PAYI: bina, uzak bina, golge, agac, cati ve sirali yukleme ayri ayri sinirliydi ama ayni karede ust uste binince tek kare 20-80 ms'yi buluyordu. Is miktari AYNI kalir (kare basina ortalama 2 ms), yalniz duz yayilir: her karede en cok iki buyuk is, toplam TOP ms.
   Dort karelik sira (cati karede once cagrilir): 0 bina + agac · 1 cati + bina · 2 bina + golge · 3 cati + bir uzak bina, bir agac. Sirasi gelenin isi yoksa kalan sure obur islere gider ---- */
const TOP = 1.6, BINA = .9, PAYI = { har: 0, sarili: false }; const serbest = () => D.hepsi || !D.u || D.mola || D.UN.zaman.value < (D.kurT || 0);
function paySar() {
  if (PAYI.sarili) return; PAYI.sarili = true; let sira = 0, tur = 0; const sar = (o, ad, izin, ms) => { if (!o || !o.guncelle) return; const g = o.guncelle; o.guncelle = (...a) => {
    if (serbest()) return g(...a); if (ad === "bina") { tur++; sira = tur % 4; } if (!izin(PAYI.har)) return 0; const t = an(); if (ms) a[3] = Math.min(a[3], ms(), TOP - PAYI.har); g(...a); PAYI.har += an() - t; return 0; }; };   /* 0 doner: dunya.js "bu karede is yapildi" deyip obur isleri atlamasin, sirayi burasi tutar */
  sar(D.cati, "cati", () => sira % 2 === 0); sar(D.bina, "bina", () => sira !== 3, () => BINA); sar(D.uzakS, "uzak", (h) => sira === 3 ? h < 1.2 && tur % 8 === 3 : h < .5, () => .8); sar(D.golge, "golge", (h) => h < (sira === 2 ? 1.1 : tur % 8 === 7 ? 0 : .5)); sar(D.agac, "agac", (h) => h < (sira === 0 || tur % 8 === 7 ? 1.2 : .6), () => .9);
  /* 1,5 km'den uzak koprulerdeki arabalar iki karede bir yer degistirir (o uzaklikta bir karedeki yol bir noktadan kucuk) */
  const tr = D.trafik; if (tr && tr.guncelle) { const g = tr.guncelle; let sk = 0; tr.guncelle = (t, kam, r) => { if (!serbest() && ++sk % 2 && KOP.every((k) => Math.abs(kam.x - (k.A[0] + k.B[0]) / 2) + Math.abs(kam.z - (k.A[1] + k.B[1]) / 2) > 1500)) return; g(t, kam, r); }; }
}

/* ---- kokpitin ici ---- */
const bos = () => {}, KP = { hazir: false, istendi: false, grup: new THREE.Group(), goz: { value: new THREE.Vector3() }, lamba: {}, serit: [], TUS: [], tusBul: () => null, guncelle: bekleyenKokpit, hudCiz: bos, radarCiz: bos, motorCiz: bos, kucukCiz: bos, yenile: bos }; KP.grup.name = "kokpit";
let kur = null, ilkSoz = null, golgeL = [], golgeA = null, dis = [], acilan = 0;
export function kokpit(kokpitKur, o) { kur = () => kokpitKur(o); if (basladi) kokpitGetir(); return Promise.resolve(KP); }
const kpTamam = () => KP.hazir || !kur;   /* kokpiti olmayan ucak secildiyse beklenmez */
/* oyuncu kokpite gecmek istedi ama hazir degil: gorus disarida kalir, hazir olunca kendiliginden gecer */
function bekleyenKokpit() { if (!D || !D.kamTur || D.kamTur() !== 1) return; KP.istendi = true; D.kamera(0); soyle(kokpitHata ? "Kokpit inmedi. İnternet gelince iner." : "Kokpit hazırlanıyor. Hazır olunca kendiliğinden açılır."); if (kokpitHata) kokpitGetir(); }
let kokpitHata = false, kokpitSuruyor = false; const soyle = (y) => { if (D.G0) D.G0.not = [y, (D.G0.t || 0) + 3.5]; };
async function kokpitGetir() {
  if (KP.hazir || kokpitSuruyor || !kur) return; kokpitSuruyor = true; kokpitHata = false;
  try {
    const K = await kur(); K.grup.traverse((n) => { n.layers.set(n.material && n.material.transparent ? 2 : 1); if (n.castShadow) golgeL.push(n); if (n.isMesh) { dis.push([n, n.visible]); n.visible = false; } }); for (const n of golgeL) n.castShadow = false; golgeA = false;
    try { await Promise.race([D.R.compileAsync(K.grup, D.kam, D.sahne), bekle(15000)]); } catch (e) { /* ilk cizimde derlenir */ }
    KP.grup.add(K.grup); await seritle(K.grup); await sirala("kokpit", ac1(K), 5); for (const a in K) if (!["grup", "lamba", "serit"].includes(a)) KP[a] = K[a]; Object.assign(KP.lamba, K.lamba); KP.serit.push(...(K.serit || [])); KP.ic = K.grup; KP.hazir = true;
    if (KP.istendi && D.u && !D.u.kaza) { KP.istendi = false; D.kamera(1); soyle("Kokpit hazır."); }
    if (KP.yenile !== bos && D.KES && D.KES.say) KP.yenile();
  } catch (e) { kokpitHata = true; D.olcum.kokpitHata = String(e.message || e); if (KP.istendi) soyle("Kokpit inmedi. İnternet gelince iner."); KP.istendi = false; }
  kokpitSuruyor = false;
}
/* 2 MB'den buyuk doku tek karede karta gitmez: bos yer acilir, serit serit dolar, malzemedeki yerine gecer. Eskisi saklanir: goruntu kesilirse geri konur (three.js onu kendisi yeniden yukler) */
const DOKU_AD = ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "alphaMap"], degisen = [];
async function seritle(G) {
  const T = new Map(); G.traverse((n) => { for (const m of n.material ? [].concat(n.material) : []) for (const k of DOKU_AD) { const t = m[k], i = t && t.image; if (t && t.isTexture && !t.isDataTexture && !t.isCanvasTexture && i && i.width * i.height * 4 > SERIT_MB * 1048576) { if (!T.has(t)) T.set(t, []); T.get(t).push([m, k]); } } });
  for (const [t, L] of T) try { const i = t.image, b = await createImageBitmap(i, { colorSpaceConversion: "none", premultiplyAlpha: "none", imageOrientation: t.flipY ? "flipY" : "none" }), y = yeniYer(t, b.width, b.height); y.image.ad = String(i.src || i.currentSrc || i.ad || t.name || ""); y.name = t.name; y.userData = { ...t.userData, ters: t.flipY }; for (const k of ["offset", "repeat", "center"]) y[k].copy(t[k]); y.rotation = t.rotation; y.channel = t.channel; await sirala("doku", resimTasi(y, b, 0, 0), 5, true); b.close(); await sirala("doku", (function* () { const g = gl(); D.R.state.bindTexture(g.TEXTURE_2D, D.R.properties.get(y).__webglTexture); g.generateMipmap(g.TEXTURE_2D); yield "kare"; })(), 5, true); for (const [m, k] of L) { m[k] = y; degisen.push([m, k, t]); } } catch (e) { /* bu doku ilk cizimde butun gider */ }
}
/* once dokular (karede bir), sonra parcalar ucer ucer gorunur olur: kart kose tamponlarini parca parca alir */
function* ac1(K) { const T = new Set(); K.grup.traverse((n) => { if (n.material) for (const k of DOKU_AD) if (n.material[k]) T.add(n.material[k]); }); for (const t of T) { D.R.initTexture(t); yield "kare"; } for (let i = 0; i < dis.length; i += 3) { for (const [n, v] of dis.slice(i, i + 3)) n.visible = v; ilkKare = 2; yield "kare"; } }
let ilkKare = 0;
function kokpitKare() { if (!golgeL.length) return; const ic = D.kamTur() === 1; if (ic !== golgeA) { golgeA = ic; for (const n of golgeL) n.castShadow = ic; } }

/* ---- arazi: yakin karolar satir satir ---- */
let zem = null, zis = null; const kis = (x, a, b) => Math.max(a, Math.min(b, x));
/* dunya.js: ayrintiGuncelle(D.zeminHazir ? D.zeminHazir(parcalar, ESIK, Y, dizin, sahne) : 1). 0 doner: eksik karo o karede KURULMAZ, buradan gelir */
function zeminHazir(parcalar, ESIK, Y, dizin) { if (!zem) { zem = { P: parcalar, E: ESIK, Y, dizin, n: Math.sqrt(parcalar.length), ax: 61440 / (Y.n - 1), h: (Y.n - 1) / Math.sqrt(parcalar.length), blok: null, e0: ESIK.slice() }; } return 0; }
/* dunya.js: izgara() ile ayni sayilar, uretec olarak */
function* izgara(I, i0, j0, hucre, adim1, ax, etek, dizin) {
  const m = hucre / adim1, k = m + 3, P = new Float32Array(k * k * 3), N = new Float32Array(k * k * 3), n = I.n, H = I.H; let o = 0, mn = 1e9, mx = -1e9;
  for (let b = -1; b <= m + 1; b++) { const jb = j0 + kis(b, 0, m) * adim1; for (let a = -1; a <= m + 1; a++) {
    const ia = i0 + kis(a, 0, m) * adim1, h = H[jb * n + ia], dx = (H[jb * n + Math.min(n - 1, ia + 1)] - H[jb * n + Math.max(0, ia - 1)]) / (2 * ax), dz = (H[Math.min(n - 1, jb + 1) * n + ia] - H[Math.max(0, jb - 1) * n + ia]) / (2 * ax), l = Math.sqrt(dx * dx + 1 + dz * dz);
    P[o] = (ia - i0 - hucre / 2) * ax; P[o + 1] = h - (a < 0 || b < 0 || a > m || b > m ? etek * adim1 : 0); P[o + 2] = (jb - j0 - hucre / 2) * ax; N[o] = -dx / l; N[o + 1] = 1 / l; N[o + 2] = -dz / l; o += 3; mn = Math.min(mn, h); mx = Math.max(mx, h); } if (b % 8 === 7) yield; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(dizin(k)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (mn + mx) / 2 - 150, 0), Math.hypot(hucre * ax * .7072, (mx - mn) / 2 + 200)); return g;
}
const uzaklik = (p, m, y) => Math.hypot(Math.max(0, Math.abs(p.x - m.x) - y), Math.max(0, Math.abs(p.z - m.z) - y), p.y * .7);
const kat = (d, E) => d < E[0] ? 0 : d < E[1] ? 1 : d < E[2] ? 2 : 3;
/* AYNI AYRINTIDAKI KOMSU KAROLAR TEK PARCA CIZILIR: 2 x 2 ve 4 x 4. Kose noktalari ayni oldugundan goruntu ayni, cizim sayisi dorte ya da on altida bire iner. cok: bloktaki karolar farkli ayrintidaysa en incesiyle birlestirir (Hafif kademe) */
function blokKur() { const z = zem, B = []; for (const [k, enAz] of [[4, 2], [2, 1]]) for (let j = 0; j < z.n; j += k) for (let i = 0; i < z.n; i += k) { const uye = []; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) uye.push(z.P[(j + b) * z.n + i + a]); const m = new THREE.Mesh(undefined, z.P[0].material); m.geometry = null; m.visible = false; m.position.set((uye[0].position.x + uye.at(-1).position.x) / 2, 0, (uye[0].position.z + uye.at(-1).position.z) / 2); m.matrixAutoUpdate = false; m.updateMatrix(); m.name = "zeminBlok"; m.userData = { i, j, k, enAz, uye, g: [] }; B.push(m); } z.blok = B; z.ek = new Set(); }
/* Birlesik parca yalniz icindeki karolarin hepsi gorus alanindayken cizilir; bir kosesi disaridaysa karolar tek tek cizilir (disarida kalan bosuna boyanmaz). Hafif'te kucuk israf (3000 ucgen) goze alinir: cizim sayisi az kalsin */
const zF = new THREE.Frustum(), zM = new THREE.Matrix4(), zK = new THREE.Sphere(), gorur = (m) => { const s = m.geometry.boundingSphere; zK.center.copy(s.center).add(m.position); zK.radius = s.radius; return zF.intersectsSphere(zK); };
function zeminGorus() { const z = zem, C = D.kam; C.updateMatrixWorld(); zF.setFromProjectionMatrix(zM.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)); const pay = bk.birles > 1 ? 3000 : 0; for (const b of z.blok) { const u = b.userData; if (!u.on) continue; let dis = 0, ic = 0; for (const m of u.uye) if (gorur(m)) ic++; else dis++; const uc = b.geometry.index.count / 3 / u.uye.length, v = ic > 0 && (dis === 0 || (uc < 2500 && dis * uc <= pay)); if (v !== b.visible) { b.visible = v; for (const m of u.uye) m.visible = !v; } } }
const bk = { x: 1e9, y: 0, z: 1e9, ilk: 0, birles: 1 }; let zAz = 0, zBek = 0;
function zeminAdim(har = 0) {
  const z = zem, p = D.kam.position; if (!z.blok) blokKur(); if (z.ip && (har < 1.3 || ++zBek > 3 || serbest())) { zBek = 0; const t0 = an(), pay = Math.max(.25, Math.min(.8, TOP - har)); while (an() - t0 < pay) { const r = z.ip.it.next(); if (r.done) { z.ip.bit(r.value); z.ip = null; bk.x = 1e9; break; } } }
  zeminGorus(); const kay = Math.hypot(p.x - bk.x, p.y - bk.y, p.z - bk.z); if (kay < 60 && ++zAz < 30) return; zAz = 0; bk.x = p.x; bk.y = p.y; bk.z = p.z;
  /* 1) gereken ama kurulmamis en yakin karo; sinira 900 m kala simdiden kurulur */
  let en = null, ed = 1e9; const E = z.E; for (const m of z.P) { const u = m.userData, d = uzaklik(p, m.position, 1920), s = kat(d, E), s1 = kat(Math.max(0, d - 900), E); for (let q = 0; q < 2; q++) { const t = q ? s1 : s, o = d + (q ? 4000 : 0); if (!u.g[t] && o < ed) { ed = o; en = [m, t]; } } }
  /* 2) birlesik parcalar. birles 1 (Dengeli, Güzel): yalniz ayni ayrintidakiler. 2 (Hafif): seyrek 2 x 2 bloklar karisik da olsa birlesir */
  const isle = (b) => { const u = b.userData; let s = -1, ayni = true; for (const m of u.uye) { const q = m.userData.s; if (z.kap.has(m)) return false; if (s === -1) s = q; else if (q !== s) { ayni = false; s = Math.min(s, q); } } if (bk.birles === 0 || s < u.enAz || (!ayni && (bk.birles < 2 || u.k > 2 || s < 2))) return false; if (!u.g[s]) { if (!en) en = [b, s]; return false; } if (b.geometry !== u.g[s]) b.geometry = u.g[s]; for (const m of u.uye) z.kap.add(m); return true; };
  z.kap = z.kap || new Set(); z.kap.clear(); for (const b of z.blok) { b.userData.on = isle(b); if (b.userData.on && !b.parent) D.sahne.add(b); b.visible = false; } for (const m of z.P) m.visible = true; zeminGorus();
  if (!z.ip && en) { const [m, s] = en, u = m.userData, k = u.k || 1; z.ip = { it: izgara(z.Y, u.i * z.h, u.j * z.h, z.h * k, 1 << s, z.ax, 14, z.dizin), bit: (g) => { u.g[s] = g; } }; }
}

/* ---- buyuk doku: karttaki yeri serit serit dolar, dolunca eskisinin yerine gecer ---- */
const gl = () => D.R.getContext();
const yeniYer = (eski, w, h) => { const t = new THREE.DataTexture(null, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.image = { data: null, width: w, height: h }; for (const k of ["wrapS", "wrapT", "magFilter", "anisotropy", "colorSpace"]) t[k] = eski[k]; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.flipY = false; t.unpackAlignment = 4; t.source.dataReady = false; t.needsUpdate = true; D.R.initTexture(t); t.source.dataReady = true; return t; };
function serit(t, x, y, w, h, kaynak, sy) { const g = gl(), h1 = D.R.properties.get(t).__webglTexture; if (!h1) throw new Error("kartta yeri yok"); D.R.state.bindTexture(g.TEXTURE_2D, h1); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.pixelStorei(g.UNPACK_SKIP_ROWS, sy); g.texSubImage2D(g.TEXTURE_2D, 0, x, y, w, h, g.RGBA, g.UNSIGNED_BYTE, kaynak); g.pixelStorei(g.UNPACK_SKIP_ROWS, 0); sayac.serit++; sayac.enSerit = Math.max(sayac.enSerit, w * h * 4 / 1048576); }
function* resimTasi(t, b, x, y) { const n = Math.max(1, Math.floor(SERIT_MB * 1048576 / (b.width * 4))); for (let s = 0; s < b.height; s += n) { serit(t, x, y + s, b.width, Math.min(n, b.height - s), b, s); yield "kare"; } }
function* bitir(t, eskiler) { const g = gl(); D.R.state.bindTexture(g.TEXTURE_2D, D.R.properties.get(t).__webglTexture); g.generateMipmap(g.TEXTURE_2D); yield "kare"; const y = D.R.properties.get(t).__webglTexture, sil = new Set(); for (const e of eskiler) { const q = D.R.properties.get(e); if (q.__webglTexture && q.__webglTexture !== y) sil.add(q.__webglTexture); q.__webglTexture = y; } for (const s of sil) g.deleteTexture(s); }
const resimGetir = async (ad, ters, boy = 0) => { const r = await fetch(ad); if (!r.ok) throw new Error(ad + " " + r.status); return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none", imageOrientation: ters ? "flipY" : "none", ...(boy ? { resizeWidth: boy, resizeHeight: boy, resizeQuality: "medium" } : {}) }); };
/* adresinde "ad" gecen dokular (gorunen malzemelerden) */
function dokuBul(ad) { const S = new Set(), re = new RegExp(ad.replace(/[.]/g, "\\.") + "(\\?|$)"), bak = (t) => { if (!t || !t.isTexture || !t.image) return; const u = String(t.image.src || t.image.currentSrc || t.image.ad || ""); if (re.test(u)) S.add(t); }; for (const G of [D.ucakG, D.KP && D.KP.ic, D.RF && D.RF.grup]) if (G) G.traverse((n) => { const m = n.material; if (m) for (const k of ["map", "normalMap", "aoMap", "roughnessMap", "metalnessMap"]) bak(m[k]); }); bak(D.UN.cim && D.UN.cim.value); return [...S]; }
const FOTO = [0, 1, 2].flatMap((r) => [0, 1, 2].map((s) => `veri/u${r}${s}.jpg`)), PC = ["veri/f16/boya.jpg", "veri/f16/egim.png", "veri/f16/orm.jpg", ...FOTO, "veri/dis.jpg", "veri/f16/boya_r.jpg", "veri/cim.jpg", "veri/f16/ic.webp"];
/* fotograftaki kopru resmi silinir (dunya.js: kopruSil ile ayni hesap); yama kucuk tuvalde hazirlanir, satir satir */
function* kopruYama(t, Yt, boy) {
  const ANA = 61440, YR = ANA / 2, o = boy / ANA, suMu = D.suMu; for (const y of Yt) { const k = y.k, dx = k.B[0] - k.A[0], dz = k.B[1] - k.A[1], L = Math.hypot(dx, dz), sx = dx / L, sz = dz / L, mx = (k.A[0] + k.B[0]) / 2, mz = (k.A[1] + k.B[1]) / 2, G = k.en / 2 + 42, { x0, z0, n } = y; yield; const g = y.g, I = g.getImageData(0, 0, n, n), v = I.data, k0 = v.slice(), al = (x, z) => { const i = kis(Math.round((x + YR) * o - x0 - .5), 0, n - 1), j = kis(Math.round((z + YR) * o - z0 - .5), 0, n - 1); return (j * n + i) * 4; }; yield;
    for (let j = 0; j < n; j++) { if (j % 6 === 5) yield; for (let i = 0; i < n; i++) { const x = (i + x0 + .5) / o - YR, z = (j + z0 + .5) / o - YR, a = x - mx, c = z - mz, s = a * sx + c * sz, q = -a * sz + c * sx; if (Math.abs(q) > G || Math.abs(s) > L / 2 + 30 || !suMu(x, z)) continue; const G2 = G + 14, x1 = mx + sx * s + sz * G2, z1 = mz + sz * s - sx * G2, x2 = mx + sx * s - sz * G2, z2 = mz + sz * s + sx * G2, A = suMu(x1, z1) ? al(x1, z1) : -1, B = suMu(x2, z2) ? al(x2, z2) : A, C = A < 0 ? B : A; if (C < 0) continue; const f = (q + G2) / (2 * G2), p = (j * n + i) * 4; for (let e = 0; e < 3; e++) v[p + e] = k0[C + e] * (1 - f) + k0[(B < 0 ? C : B) + e] * f; } }
    serit(t, x0, z0, n, n, new Uint8Array(v.buffer), 0); yield "kare"; }
}
const yamalar = (boy) => { const ANA = 61440, o = boy / ANA; return [...KOPRULER, ...HALIC].map((k) => { const L = Math.hypot(k.B[0] - k.A[0], k.B[1] - k.A[1]), mx = (k.A[0] + k.B[0]) / 2, mz = (k.A[1] + k.B[1]) / 2, r = L / 2 + 170, n = Math.ceil(2 * r * o), c = document.createElement("canvas"); c.width = c.height = n; return { k, n, x0: Math.floor((mx - r + ANA / 2) * o), z0: Math.floor((mz - r + ANA / 2) * o), g: c.getContext("2d", { willReadFrequently: true }) }; }); };
let buyukS = 0, buyukK = 0; const D0 = { is: "bekliyor", biten: [] };
/* istenir: kademe "tam" doku diyorsa (kalite.js), oyun hazirken. Yarim kalirsa kaldigi dosyadan surer */
async function buyut() {
  /* telefonda yalniz zemin karolari tasinir (86) */ if (buyukS || !D.hazir || (DOK ? D0.biten.includes("zemin") : (window.KALITE && window.KALITE.ayar().doku !== "tam") || !kpTamam()) || (D.KES && (D.KES.var || (!DOK && D.KES.say > 1)))) return; buyukS = 1; const no = buyukK; D0.is = "sürüyor"; const dur = () => no !== buyukK || !DOK && (window.KALITE && window.KALITE.ayar().doku !== "tam");
  try {
    const tek = async (ad, kucuk) => { if (dur() || D0.biten.includes(ad)) return; const E = typeof kucuk === "string" ? dokuBul(kucuk) : kucuk; if (!E.length) { D0.biten.push(ad); return; } const b = await resimGetir(ad, E[0].userData.ters ?? E[0].flipY); if (dur()) return b.close(); const t = yeniYer(E[0], b.width, b.height); await sirala("doku " + ad, resimTasi(t, b, 0, 0), 0, true); b.close(); if (no !== buyukK) return; await sirala("doku " + ad, bitir(t, E), 0, true); D0.biten.push(ad); };
    if (!DOK) { await tek("veri/f16/boya.jpg", "boya_k.jpg"); await tek("veri/f16/egim.png", "egim_k.png"); await tek("veri/f16/orm.jpg", "orm_k.jpg"); }
    const Z = zem && zem.P[0].material.uniforms.foto.value; if (Z && !D0.biten.includes("zemin") && !dur()) { let t = null, boy = 0, Yt = null, px = 0; for (let i = 0; i < 9; i++) { const b = await resimGetir(DOK ? FOTO[i].replace(".jpg", "_k.jpg") : FOTO[i], false, DOK ? D.zeminPx : 0); if (no !== buyukK) return b.close(); if (!t) { px = b.width; boy = px * 3; if (boy > D.R.capabilities.maxTextureSize) throw new Error("doku sığmıyor"); t = yeniYer(Z, boy, boy); Yt = yamalar(boy); } const s = i % 3, r = i / 3 | 0; await sirala("zemin", resimTasi(t, b, s * px, r * px), 0, true); await sirala("zemin", (function* () { for (const y of Yt) { if (y.x0 < (s + 1) * px && y.x0 + y.n > s * px && y.z0 < (r + 1) * px && y.z0 + y.n > r * px) { y.g.drawImage(b, s * px - y.x0, r * px - y.z0); yield; } } })(), 0, true); b.close(); } await sirala("köprü resmi", kopruYama(t, Yt, boy), 0, true); if (no !== buyukK) return; await sirala("zemin", bitir(t, [Z]), 0, true); D0.biten.push("zemin"); } if (DOK) { D0.is = D0.biten.includes("zemin") ? "bitti" : "bekliyor"; return; }
    const dm = D.sahne.children.find((m) => m.isMesh && m.material && m.material.uniforms && m.material.uniforms.disMi && m.material.uniforms.disMi.value === 1); if (dm) await tek("veri/dis.jpg", [dm.material.uniforms.foto.value]);
    await tek("veri/f16/boya_r.jpg", "boya_r_k.jpg"); await tek("veri/cim.jpg", "cim_k.jpg"); await tek("veri/f16/ic.webp", "ic_k.webp"); if (!dur()) { D0.is = "bitti"; return; } D0.is = "bekliyor";
  } catch (e) { if (no === buyukK) { D0.is = "bekliyor"; D0.hata = String(e.message || e); D.olcum.buyukHata = D0.hata; await bekle(30000); } } finally { if (no === buyukK) buyukS = 0; }
}

/* ---- sahneye sonradan giren govde (Typhoon, F-4): boyama programi ve dokulari once hazirlanir, sonra gorunur ---- */
export async function hazirla(G) { if (!D || !D.hazir) return; await seritle(G); const T = new Set(); G.traverse((n) => { n.layers.enableAll && n.layers.set(0); if (n.material) for (const k in n.material) { const t = n.material[k]; if (t && t.isTexture) T.add(t); } }); try { await Promise.race([D.R.compileAsync(G, D.kam, D.sahne), bekle(8000)]); } catch (e) { /* ilk cizimde derlenir */ } await sirala("gövde", (function* () { for (const t of T) { D.R.initTexture(t); yield "kare"; } })(), 6); }

/* ---- uçak secilirken: dosyasi bu cihazda yoksa ne yazacagi ---- */
export const EKSIK = "İnternet gelince iner";
/* adlar: "veri/..." dosyalari. Hepsi saklandiysa ya da internet varsa "" doner */
export async function eksikYazi(adlar) { if (navigator.onLine !== false) return ""; for (const a of [].concat(adlar)) try { if (!(await caches.match(damga(a)))) return EKSIK; } catch (e) { return EKSIK; } return ""; }

/* ---- acilis bitince sira: kokpit, dusman govdeleri (yalniz indirilir), buyuk dokular ---- */
let basladi = false;
function sira() { kesBagla(); if (!D.hazir || document.hidden) return; if (!basladi) { basladi = true; paySar(); D.zeminHazir = zeminHazir; sakla(["veri/f16_ic.bin.gz", ...(DOK ? ["veri/f16/ic_k.webp"] : [...PC])]); kokpitGetir(); } /* obur ucaklarin govdesi acilista inmez: secilince ya da rakip olunca iner; internetsiz surumde servis iscisi saklar */ if (kokpitHata && navigator.onLine !== false) kokpitGetir(); buyut(); }
/* GORUNTU KESILIP GELINCE: serit serit tasinan resimlerin karttaki yeri bosalir. Asil resimler yerine konur (three.js onlari ilk cizimde kendisi yukler), yarim kalan resim isleri iptal olur, buyukler bastan tasinir.
   D.R, bagla() cagrildiginda daha YOK (dunya.js onu sonra kurar): bu yuzden cizici hazir olunca baglanir */
let kesB = false; function kesGeldi() { buyukK++; buyukS = 0; const L = isler.filter((x) => x.kart); if (suan && suan.kart) { L.push(suan); suan = null; } for (let i = isler.length - 1; i >= 0; i--) if (isler[i].kart) isler.splice(i, 1); for (const x of L) x.hata(new Error("görüntü kesildi")); D0.biten.length = 0; for (const [m, k, t] of degisen.splice(0)) m[k] = t; }
function kesBagla() { if (kesB || !D || !D.R) return; kesB = true; D.R.domElement.addEventListener("webglcontextrestored", kesGeldi); }
export function bagla(d, dok) { D = d; DOK = dok; setInterval(sira, 700); kesBagla(); addEventListener("online", () => { if (kokpitHata) kokpitGetir(); }); }
/* sinama icin: bekleyen is kalmadi mi */
export const bitti = () => kpTamam() && !isler.length && !suan && !nefB.length && (!zem || !zem.ip) && (DOK || D0.is === "bitti" || (window.KALITE && window.KALITE.ayar().doku !== "tam"));
/* baska ucak takildi: yeni govdenin dokulari da once kucuk gelir, buyugu yeniden tasinir */
export const ucakDegisti = () => { D0.biten = D0.biten.filter((a) => !/^veri\/f16\/(boya|egim|orm)\./.test(a)); D0.is = "bekliyor"; };
window.YUKLE = { ucakDegisti, kokpit, nefes, sirala, hazirla, adim, bagla, bitti, eksikYazi, EKSIK, sayac, pay: PAYI, durum: D0, KP, birles: (n) => { bk.birles = n; bk.x = 1e9; }, zeminYenile: () => { bk.x = 1e9; }, zemin: () => zem, sira };
