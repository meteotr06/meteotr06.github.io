/* F-16 DISINDAKI GOVDELER: rakip de olur, oyuncunun ucagi da. f16Kur ile ayni yuz (grup, guncelle, esne, kir, kanat, kesGuncelle, isik, fuze, pilot, cam, takim, kor): dunya.js farki bilmez.
   Govde: FlightGear FGAddon Eurofighter Typhoon (GPL v2) ve McDonnell F-4 Phantom (Emmanuel Baranger, GPL v2); JAS 39 Gripen (Lionel Adam, Emmanuel Baranger, GPL v2). Boya, panel cizgisi ve kir bizim (uret/3_govde.py); hicbir birlik ya da ulke isareti yok. Kunye: veri/ucaklar/KUNYE.txt */
import * as THREE from "three"; import { binOku, kesli, zincir, camMal, yaraKur, resimAl } from "./ucak.js";
/* lule: alevin ciktigi yer; ucu: kanat ucu izi (m); serit: 'yaklasik' rakibin kuyruk seridi yalniz rakipte */
export const DUSMAN = { typhoon: { dosya: "typhoon_dis.bin", lule: [[-.54, .10, 5.95], [.54, .10, 5.95]], ucu: 5.42, disk: 4.62, r: .40, yap: { x: .5418, y: .0995, z: 5.27, r: .45, boy: .58, ag: .395 } }, f4: { dosya: "f4_dis.bin", lule: [[-.60, -0.35, 4.03], [.60, -0.35, 4.03]], ucu: 5.8, disk: 2.72, r: .41, yap: { x: .60, y: -0.34, z: 3.45, r: .49, boy: .46, ag: .405 } }, gripen: { dosya: "gripen_dis.bin", lule: [[0, .045, 5.26]], ucu: 4.0, disk: 4.15, r: .42, yap: { x: 0, y: .045, z: 4.82, r: .462, boy: .315, ag: .428 } } };
const TEL = () => { const a = new URLSearchParams(location.search).get("k"); return a === "telefon" || (matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 500) && a !== "pc"; };
const DK = new Map(), doku = (ad, renk, an) => { if (!DK.has(ad)) DK.set(ad, new Promise((ok, hata) => resimAl("veri/ucaklar/" + ad, (t) => { if (renk) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; ok(t); }, hata)).catch((e) => { DK.delete(ad); throw e; })); return DK.get(ad); };
/* koseye gomulu gok gorunurlugu (renk alfasi) yalniz ortam isigina uygulanir */
const kapan = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb *= vColor.rgb; /* govde */").replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vColor.a; reflectedLight.indirectSpecular *= vColor.a * vColor.a; reflectedLight.directDiffuse *= .55 + .45 * vColor.a;"); }; return m; };
const DISK = { v: "varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", f: `varying vec2 v; uniform float kor; void main(){ float r=length(v), a=atan(v.y,v.x), h=.5+.5*cos(r*34.), k=.55+.45*cos(a*21.); vec3 c=vec3(.018,.016,.015)*(.6+k*h); float s=smoothstep(1.,.2,r); c+=kor*vec3(1.,.22,.04)*(.18+.5*h*k)*s+max(0.,kor-1.)*vec3(1.6,1.0,.55)*(h*.8+.4)*s; if(r<.16) c*=.4; gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` };
const kis = (x, a, b) => x < a ? a : x > b ? b : x;

/* on kanat kapagi iki kanatta tek parcaydi, tek eksende donunce sol yarisi kanattan kopuyordu: ikiye ayrilir, sola ayna eksen */
export function aynaKapak(bas) {
  for (const g of bas.slice()) {
    if (!g.z.some((z) => z.p === "slat") || g.geo.boundingBox === undefined) continue; g.geo.computeBoundingBox(); const b = g.geo.boundingBox; if (b.min.x > -1 || b.max.x < 1) continue;
    const P = g.geo.attributes.position, I = g.geo.index.array, R = [], L = []; for (let i = 0; i < I.length; i += 3) (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2]) < 0 ? L : R).push(I[i], I[i + 1], I[i + 2]);
    const sol = Object.assign({}, g, { geo: g.geo.clone(), z: g.z.map((z) => Object.assign({}, z, { a: [z.a[0], -z.a[1], -z.a[2]], c: [-z.c[0], z.c[1], z.c[2]] })) }); g.geo.setIndex(R); sol.geo.setIndex(L); bas.push(sol);
  }
  return bas;
}
/* LULE YAPRAKLARI: mentese (z, r) cevresinde birlikte doner. Modeldeki hal kapali (kuru tam guc, lule .08) sayilir; art yakicida (.90) agiz capi 1,22 kat.
   1,22: bogulmus akista kesit sicakligin karekokuyle buyur; 900 K kuru, 2.000 K art yakici TAHMIN: kok(kok(2000/900)) = 1,22. Olculmus lule acisi degildir */
const LULE_GL = "float lr = length(lp), la = luleA * step(luleM.z, position.z), lc = cos(la), ls = sin(la), l1 = lr - luleM.w, l2 = position.z - luleM.z, lR = luleM.w + l1 * lc + l2 * ls, lZ = luleM.z + l2 * lc - l1 * ls;";
export const luleAci = (Y, l) => Math.asin(.22 * Y.ag / Y.boy) * (kis(l, 0, 1) - .08) / .82;
const luleli = (m, Y, aci) => { const o = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { o.call(m, s, r); s.uniforms.luleA = aci; s.uniforms.luleM = { value: new THREE.Vector4(Y.x, Y.y, Y.z, Y.r) }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float luleA; uniform vec4 luleM;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvec2 lp = position.xy - vec2(sign(position.x) * luleM.x, luleM.y); " + LULE_GL + " vec2 lu = lp / max(lr, .001); { float nr = dot(objectNormal.xy, lu), nz = objectNormal.z; objectNormal = vec3(objectNormal.xy + lu * (nr * lc + nz * ls - nr), nz * lc - nr * ls); }").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.xy += lu * (lR - lr); transformed.z = lZ;"); }; return m; };
export const luleMetin = LULE_GL;
/* o: { oyuncu: kendi ucagimiz (takim, pilot, fuze, hareketli yuzey), az: telefon dokusu } */
export async function dusmanKur(ad, { oyuncu = false, az = TEL() } = {}) {
  const T = DUSMAN[ad], ek = az ? "_k" : "", [bas, bo, orm, eg] = await Promise.all([binOku(T.dosya), doku(ad + "_boya" + ek + ".jpg", 1, az ? 4 : 16), doku(ad + "_orm" + ek + ".jpg", 0, az ? 2 : 8), oyuncu || !az ? doku(ad + "_egim" + ek + ".png", 0, az ? 2 : 8) : null]);   /* kabartma: telefonda yalniz kendi ucagimiz */
  const grup = new THREE.Group(), hare = [], cam = [], pilot = [], takim = [], fuze = [[], [], [], []], isik = { k: [], y: [], b: [], f: [] }, kor = { value: 0 }, kes = { kes: { value: new THREE.Vector2() }, gT: { value: new THREE.Matrix4() }, esne: { value: new THREE.Vector2() }, yara: yaraKur(), serit: { value: oyuncu ? 99 : ad === "typhoon" ? 2.95 : ad === "gripen" ? 99 : 2.75 } };
  const S = (o) => kapan(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o)));
  /* her malzeme ayri davranir: boya yari mat, lastik mat, dikme yari parlak metal, lule isinmis celik */
  const mal = { boya: kapan(new THREE.MeshPhysicalMaterial({ map: bo, aoMap: orm, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, vertexColors: true, side: THREE.DoubleSide, clearcoat: az ? 0 : .05, clearcoatRoughness: .5 })), koyu: S({ roughness: .88, metalness: 0 }), takim: S({ roughness: .42, metalness: .25 }), lastik: S({ roughness: .93, metalness: 0 }), egzoz: S({ roughness: .40, metalness: .82 }), cam: camMal({ color: 0x3a3830, opacity: .26, envMapIntensity: .45, clearcoat: 0 }) };
  if (eg) { mal.boya.normalMap = eg; mal.boya.normalScale.set(.22, .22); }
  const luleA = { value: 0 }; luleli(mal.egzoz, T.yap, luleA);
  for (const k in mal) if (k !== "cam") kesli(mal[k], kes);
  if (ad === "typhoon") aynaKapak(bas);
  for (const g of bas) {
    const pl = /^pilot/.test(g.ad), fz = /^fuze/.test(g.ad), is = /^isik/.test(g.ad); if (!oyuncu && (g.ad === "takim" || (fz && az))) continue;
    const m = is ? new THREE.MeshStandardMaterial({ color: 0x222222, emissive: { k: 0xff2010, y: 0x10ff50, b: 0xffffff, f: 0xb8d060 }[g.ad[5]], emissiveIntensity: g.ad[5] === "b" ? .5 : .07, roughness: .2 }) : mal[g.d] || mal.koyu, n = new THREE.Mesh(g.geo, m), sa = g.d === "cam";
    n.castShadow = n.receiveShadow = !sa; n.matrixAutoUpdate = false; n.renderOrder = sa ? 3 : 0; n.name = g.ad || g.d; grup.add(n); hare.push([n, g.z]); if (sa) cam.push(n); if (pl) pilot.push(n); if (g.ad === "takim") takim.push(n); if (fz) fuze[+g.ad[4]].push(n); if (is) isik[g.ad[5]].push(n);
  }
  /* turbin diski: gazla kizarir, art yakicida parlar */
  const dM = new THREE.ShaderMaterial({ uniforms: { kor }, vertexShader: DISK.v, fragmentShader: DISK.f }), dG = new THREE.CircleGeometry(1, 36); for (const L of T.lule) { const d = new THREE.Mesh(dG, dM); d.position.set(L[0], L[1], T.disk); d.scale.set(T.r, T.r, 1); d.name = "disk"; grup.add(d); }
  const dolgu = new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: .9, emissive: 0xff5a18, emissiveIntensity: .35, side: THREE.DoubleSide }), aG = new THREE.CircleGeometry(1, 14).scale(1.7, .085, 1).rotateY(Math.PI / 2), agiz = new THREE.Mesh(aG, dolgu); agiz.visible = false; grup.add(agiz);
  /* D: dunya.js'in F-16 icin verdigi degerler + el, ail, rud (derece). Yuzeylerin aci adlari (elv, kan, ailL...) uret/3_govde.py'deki menteselerdir */
  const D = { t0: 1, t1: 1, t2: 1, lule: .08, lef: 0, fren: 0, el: 0, ail: 0, rud: 0, flapL: 0, flapR: 0 }, ty = ad === "typhoon" || ad === "gripen";   /* on kanatcik + arka kenar yuzeyleri: ayni kumanda duzeni */
  function guncelle(d) {
    Object.assign(D, d); if (d.kor !== undefined) kor.value = d.kor; luleA.value = luleAci(T.yap, D.lule); const fl = kis((D.flapR - D.flapL) / 2, 0, 1), el = D.el, a = D.ail;
    if (ty) { D.kan = -el * .8; D.ailR = kis(el * .55 + a + fl * 8, -30, 30); D.ailL = kis(el * .55 - a + fl * 8, -30, 30); D.slat = kis(D.lef * .8 + fl * 6, 0, 20); D.hfren = D.fren * 50; }
    /* F-4'te kanatcik yalniz asagi iner; yukari payi kanat ustundeki kapaklar verir */
    else { D.elv = el; D.ailR = kis(a, -1, 30); D.ailL = kis(-a, -1, 30); D.spR = kis(-a * 2.2, 0, 45); D.spL = kis(a * 2.2, 0, 45); D.flap = fl * 40; D.slat = fl * 15 + (fl > .02 ? 0 : kis(D.lef - 8, 0, 10)); D.hfren = D.fren * 45; }
    D.dum = D.rud; for (const [n, z] of hare) { zincir(z, D, n.matrix); n.matrixWorldNeedsUpdate = true; } const ac = D.t1 > .01 || D.t0 > .01; for (const n of takim) n.visible = ac;
  }
  /* kopan kanat: ayni parcalar, ters kesimle */
  const KD = new Map(); function kanat(yon) { if (KD.has(yon)) return KD.get(yon); const G = new THREE.Group(), I = new THREE.Group(), U = { kes: { value: new THREE.Vector2(yon, 1) }, gT: { value: new THREE.Matrix4() }, esne: { value: new THREE.Vector2() } }, m = mal.boya.clone(); m.ilk = mal.boya.ilk; kesli(m, U); I.position.set(-3 * yon, -.1, -.6); G.add(I); for (const [n] of hare) if (n.material === mal.boya) { const k = new THREE.Mesh(n.geometry, m); k.matrixAutoUpdate = false; k.matrix.copy(n.matrix); I.add(k); } const o = { G, kes: U.kes, guncelle() { I.updateWorldMatrix(true, false); U.gT.value.copy(I.matrixWorld).invert(); } }; KD.set(yon, o); return o; }
  const kir = (yon, o = 1) => { kes.kes.value.set(yon * (o < 1 ? .704 : 1), 0); agiz.visible = !!yon && !(o < 1); agiz.position.set(1.62 * yon, ad === "gripen" ? -.16 : ty ? .02 : -.55, .98); }, kesGuncelle = () => { grup.updateWorldMatrix(true, false); kes.gT.value.copy(grup.matrixWorld).invert(); };
  const esne = (g, b, t) => kes.esne.value.set(.011 * Math.max(-3, Math.min(9.5, g)) + .010 * b * Math.sin(t * 50.3), .008 * b * Math.sin(t * 69.1 + 1));
  guncelle(oyuncu ? {} : { t0: 0, t1: 0, t2: 0 }); return { ad, yara: kes.yara, grup, guncelle, kir, kanat, kesGuncelle, esne, isik, lule: T.lule, ucu: T.ucu, fuze, pilot, cam, camD: mal.cam, takim, kolOyna() {}, kor, D, govde: mal.boya };
}

/* 1.200 m OTESI: tek parca, renk koseden, doku yok (en cok 2.900 ucgen). Rakip, hayalet ve eslikci icin: UCAKLAR.kademe acar ve kapatir. ad: f16, f4, typhoon */
const UZ = new Map(); let uzM = null;
export function hafifKur(ad) {
  if (!UZ.has(ad)) UZ.set(ad, binOku("ucaklar/" + ad + "_u.bin").then((bas) => { uzM = uzM || kapan(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: .08 })); const n = new THREE.Mesh(bas[0].geo, uzM); n.name = "uzak"; n.castShadow = n.receiveShadow = false; n.ucgen = bas[0].i / 3; return n; }).catch((e) => { UZ.delete(ad); throw e; }));
  return UZ.get(ad);
}
