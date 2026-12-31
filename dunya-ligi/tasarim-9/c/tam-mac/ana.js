

import * as T from '../../../tasarim-12-mac/varlik/three.module.min.js?v=27256664412702';
import { atakKur } from '../../../tasarim-12-mac/js/yol.js?v=27256664412702';
import { kameraYolu, yayinAtagi, uygula } from '../../../tasarim-12-mac/js/kamera.js?v=27256664412702';
import { ekranKur, zamanKur } from '../../../tasarim-12-mac/js/ekran.js?v=27256664412702'; import { gostergeKur } from '../../../tasarim-12-mac/js/gosterge.js?v=27256664412702';
import { cimKur, cimHazir } from '../../../tasarim-12-mac/js/cim.js?v=27256664412702';
import { havaKur } from '../../../tasarim-12-mac/js/hava.js?v=27256664412702'; import { otKur } from '../../../tasarim-12-mac/js/ot.js?v=27256664412702';
import { statKur } from '../../../tasarim-12-mac/js/stat.js?v=27256664412702';
import { cizerKur, isikKur, yayinKur, lekeKur } from '../../../tasarim-12-mac/js/isik.js?v=27256664412702';
import { oyuncularKur, armaKoy, ornekKadro, topKur, kaleKur, KITLER } from '../gol-an/oyuncu.js?v=27256664412702';
import { hareketYukle, govde, atakDurum, Akis } from '../../../tasarim-12-mac/js/govde.js?v=27256664412702'; import { hafifKur } from '../../../tasarim-12-mac/js/hafif.js?v=27256664412702'; import { havuzYavas, havuzVar, topsuz, Karma } from '../../../tasarim-12-mac/js/karma.js?v=27256664412702';
import { SIRA, KADRO, ozelKur } from '../../../tasarim-12-mac/js/sahne-ayar.js?v=27256664412702';
import { temasKur } from '../../../tasarim-12-mac/js/temas.js?v=27256664412702';
if (/[?&]temas=0/.test(location.search)) globalThis.TEMAS_KAPALI = true;  
import { paketKur, paketEkran, isikKam } from '../../../tasarim-12-mac/js/paket.js?v=27256664412702';
import { olcerKur } from '../tel-kural.js?v=27256664412702';
import { dkYazi } from '../../../tasarim-12-mac/js/dakika.js?v=27256664412702';
import { dizilisKur } from '../../../tasarim-12-mac/js/dizilis.js?v=27256664412702';
import { devreKur } from '../../../tasarim-12-mac/js/devre.js?v=27256664412702';
import { gecisKur, haberKur, sonKur } from '../../../tasarim-12-mac/js/gecis.js?v=27256664412702';

const KOK = new URL('../../../tasarim-12-mac/', import.meta.url).href, BU = new URL('./', import.meta.url).href, SON = 1 / 60, FILE = 1 / 120;
const al = async (yol) => { const c = await fetch(BU + yol); if (!c.ok) throw new Error(yol + ' ' + c.status); return c.json(); };
const nefes = () => new Promise((r) => setTimeout(r));

const TEL_PAY = .75, TEL_KARE = 1000 / 30;  
export async function basla(tuval, kok) {
  const im_ = (ad) => window.__sure.push([ad, Math.round(performance.now())]); window.__sure = []; im_('kod geldi');  
   
  const KP = new URLSearchParams(location.search).has('oyun') && parent !== window ? parent.__MAC12 : null, EK = KP ? parent : window;
  const S = new URLSearchParams(location.search), sabit = S.has('t') ? +S.get('t') : null, zayif = matchMedia('(pointer: coarse)').matches || Math.min(EK.innerWidth, EK.innerHeight) < 600 || (navigator.deviceMemory || 8) <= 4;
  const tel = S.has('kalite') ? S.get('kalite') === 'tel' : zayif, kademe = tel ? 'telefon' : 'pc';
  if (KP) { kok.classList.add('gomulu'); tuval.addEventListener('webglcontextlost', () => KP.hata('görüntü kartı sahneyi bıraktı')); } 
   
  const ON = KP && KP.on ? await KP.on() : null, macSoz = KP ? KP.paket() : null; macSoz?.catch(() => {});  
  const paketAl = async () => (KP ? macSoz : S.has('mac') ? await al(`veri/${(S.get('mac') || 'mac').replace(/[^\w-]/g, '') || 'mac'}.json`) : null), ornekAl = () => al(S.get('atak') ? `veri/${S.get('atak').replace(/[^\w-]/g, '')}.json` : 'veri/atak1.json');
  let MAC = ON ? null : await paketAl(), J = ON ? null : MAC ? MAC.parca.find((p) => p.J && !p.J.seremoni).J : await ornekAl(), E = null; const KT = (ON || MAC || J).kit || KITLER, kam = new T.PerspectiveCamera(14, 16 / 9, 5, 340); if (!ON) im_('maç paketi geldi');
   
  const ciz = cizerKur(tuval, { kademe }), sahne = new T.Scene(), rk = (k) => [k.govde, k.yaka];
  const stat = statKur({ kademe, ev: rk(KT.ev), dep: rk(KT.dep) }), cim = cimKur({ kademe, pano: stat.pano }), isik = isikKur(sahne, ciz, { kademe }), yayin = yayinKur(ciz, { kademe }), leke = lekeKur({ kademe, isik });
  const donuk = new T.Group(); donuk.add(stat.grup, cim.ag); const ot = tel ? { ag: new T.Group(), acik: false, guncelle() {} }   : otKur({ cim, kademe }); sahne.add(donuk, ot.ag, leke.ag); yayin.once = (k, h) => ot.guncelle(k, h);  
  const yonKoy = (v) => { donuk.rotation.y = v ? Math.PI : 0; donuk.position.set(0, 0, v ? 105 : 0); donuk.updateMatrixWorld(true); cim.U.cimTers.value = v ? 1 : 0; }; await nefes();
  const kale = kaleKur({ yon: 1 }), kale2 = kaleKur({ yon: -1 }), top = topKur(); sahne.add(kale.grup, kale2.grup, top.mesh);
  im_('stat ve çim kuruldu');   const havuzSoz = /[?&]karma=0/.test(location.search) || (tel && !/[?&]karma=1/.test(location.search))   ? Promise.resolve() : fetch(BU + 'havuz.bin').then((r) => (r.ok ? r.arrayBuffer() : null)).then(async (b) => { if (b) { const n = performance.now(); await havuzYavas(b); im_('hareket havuzu açıldı ' + Math.round(performance.now() - n) + ' ms'); } }).catch(() => {}); const ortak = [havuzSoz, hareketYukle(KOK + 'varlik/hareket12.bin'), cimHazir(), stat.hazir(), document.fonts ? document.fonts.ready : Promise.resolve()];
  let ISIT = null;
  if (ON) {  
     
    [ISIT] = await Promise.all([oyuncularKur({ kisiler: KADRO(ornekKadro()), kitler: KT, kalite: tel ? 'tel' : 'pc' }), ...ortak]); sahne.add(ISIT.grup); im_('örnek oyuncular'); await nefes(); const W = Math.max(320, innerWidth), H = Math.max(200, innerHeight); yayin.boyut(W, H, tel ? TEL_PAY : Math.max(1, devicePixelRatio || 1)); uygula(kam, isikKam(.5, H > W), W / H); kam.updateMatrixWorld(); stat.guncelle(0, .3); stat.yan(true); if (ciz.extensions.has('KHR_parallel_shader_compile')) await ciz.compileAsync(sahne, kam).catch(() => {}); yayin.ciz(sahne, kam, 0); await nefes(); ISIT.grup.visible = false; im_('stat önceden çizildi'); KP.sahneHazir?.(); MAC = await paketAl(); im_('maç paketi geldi'); J = MAC.parca.find((p) => p.J && !p.J.seremoni).J; stat.sifirla(); }
 let LP = MAC ? MAC.parca : null;  
  const kisa = (a) => a.replace(/ (SK|FK)$/, '');
  let SKOR1 = MAC ? LP.find((p) => p.J && !p.J.seremoni).skor1 : null;  
  const golSkoru = () => { if (MAC) { if (!SKOR1) throw new Error('gol skoru yok'); return SKOR1; } return [0, 1].map((i) => (J.skor || [0, 0])[i] + ((atak.golcu[0] === 'e' ? 0 : 1) === i ? 1 : 0)); };
   
  const yerKur = (L) => Object.fromEntries(L.map((k, i) => [k.takim === 'hakem' ? 'hakem' : k.oid, i])); let YER = MAC ? yerKur(MAC.kadro) : null; const sira = (J, id) => (MAC ? YER[id === 'hakem' ? id : J.kisiler.find((k) => k.id === id).oid] : SIRA(id));
   
  const parcaHazir = (J, ters = false, boy = 0) => { const A = atakKur(J), atak = yayinAtagi(A), PK = paketKur(A, atak, { oran: innerWidth / innerHeight, boy, ters }), K = A.idler.map((id, i) => { const k = { id, i: sira(J, id), D: atakDurum(A, id), ev: id[0] === 'e', poz: null, dis: 0, bekle: 0 }; k.g = govde.kur((p) => { k.poz = p; }, { tohum: (i * .618) % 1, uzun: O?.kisiler?.[k.i]?.uzun || 1   }); const ar = havuzVar() ? topsuz(A, id, k.D) : [], o = { tohum: (i * .618) % 1, sira: i }; k.km = ar.length ? new Karma(k.g, () => k.poz, k.D, ar, o) : null; if (k.km) k.km.cevik = (J.calim || []).filter((c) => c.rakip === id).map((c) => c.t).concat((J.kapma || []).filter((c) => c.kapan === id).map((c) => c.t - .1)); k.ak = new Akis(k.km || k.g, () => (k.km ? k.km.cikti : k.poz), k.D); return k; }); return { J, A, atak, PK, K, KL: K.find((k) => k.id === A.kaleci.id), OZ: ozelKur(A, J), TM: temasKur(A), ters, yol: {} }; };
  let A = atakKur(J), atak = yayinAtagi(A), PK = paketKur(A, atak, { oran: innerWidth / innerHeight }), ters = false, simdi = null; const Z = zamanKur({ bas: 0, son: PK.sure }), TKM = MAC ? MAC.takimlar : A.takimlar;
  let Y = null, yolIm = '', B = null, kirli = true, kucult = 1; const yakinlik = +S.get('yakinlik') || .9;
  E = ekranKur(kok, { zaman: Z, takimlar: { e: { ad: kisa(TKM.e.ad), renk: KT.ev.govde }, r: { ad: kisa(TKM.r.ad), renk: KT.dep.govde } }, goller: atak.gol < Infinity ? [{ t: PK.golP, taraf: atak.golcu[0] }] : [], skor: J.skor || [0, 0], dakikaSn: J.dakikaSn ?? 67 * 60 + 12, kadraj: S.get('kadraj') || 'a', kadrajDegis: () => olc() });
  let biten = 0; const TOPLAM = 6, bitti = (p) => p.then((v) => { E.yukle(++biten / (TOPLAM + 2)); return v; }); E.yukle(.02);

  let [O] = await Promise.all([bitti(oyuncularKur({ kisiler: (MAC || J).kadro || KADRO(ornekKadro()), kitler: KT, kalite: tel ? 'tel' : 'pc' })), ...ortak.map(bitti)]); im_('dosyalar ve oyuncular'); sahne.add(O.grup); armaKoy(KP ? KP.arma : MAC?.arma).then(() => { kirli = true; });
  function olc() { B = E.boy(); yayin.boyut(B.W, B.H, tel ? Math.max(.6, TEL_PAY * kucult)   : Math.max(1, devicePixelRatio || 1) * kucult); const im = [B.W, B.H, B.kadraj].join(); if (im !== yolIm) { yolIm = im; Y = (simdi && simdi.yol[im]) || kameraYolu(atak, { W: B.W, H: B.H, kadraj: B.kadraj === 'b' ? 'b' : 'a', yakinlik, ters, sabitYon: !!(MAC && MAC.tam) }); }   kirli = true; }

   
  let { K, KL, OZ, TM } = parcaHazir(J); await bitti(nefes());
  let sut = atak.sut, gol = atak.gol; const son = { t: null, file: null, top: null }, q = new T.Vector3();

  function topYeri(t) {    
    if (t < gol) { if (son.file !== null) { kale.sifirla(); son.file = null; } return A.top3(t).p; }
    if (son.file === null || son.file > t + 1e-6) { kale.sifirla(); const a = A.top3(gol - .012); kale.golTopu({ p: a.p, v: a.v }); son.file = gol - .012; }
    while (son.file + FILE <= t + 1e-9) { son.file += FILE; kale.guncelle(FILE); } return kale.top().p;
  }
   
  const GUC0 = stat.U.guc.value;
   
  function levhaKoy() { stat.panoSabit = null; const d = Y.al(Math.min(atak.son, atak.kesme + 2.4)); if (d.plan !== 'yakin') return; const f = Math.atan2(d.bak[0] - d.yer[0], d.bak[2] - d.yer[2]) - Math.atan(Math.tan(d.aci * Math.PI / 360) * B.W / B.H * (tel ? 0 : .5)), c = ters ? -1 : 1; stat.panoOrtala(ters ? [-d.yer[0], 105 - d.yer[2]] : [d.yer[0], d.yer[2]], [Math.sin(f) * c, Math.cos(f) * c]); }
   
  let kamSon = null, kamBas = null; const kamYumus = (d) => { if (kamBas && kamBas.t0 == null) { kamBas.t0 = Z.t; const q = kamBas.d; kamBas.f = { yer: q.yer.map((x, i) => x - d.yer[i]), bak: q.bak.map((x, i) => x - d.bak[i]), aci: q.aci - d.aci }; }   if (kamBas) { const u = (Z.t - kamBas.t0) / 1.4; if (u >= 1 || u < 0 || d.plan !== kamBas.d.plan) kamBas = null; else { const w = 1 - u * u * (3 - 2 * u), f = kamBas.f; d = { ...d, yer: d.yer.map((x, i) => x + f.yer[i] * w), bak: d.bak.map((x, i) => x + f.bak[i] * w), aci: d.aci + f.aci * w }; } } kamSon = d; return d; };
  let kamP = null;  
  let HAVA; const havaTur = () => KP?.hava || (S.get('hava') ? { tur: S.get('hava'), ruzgar: 12 } : null);
  function ilerle(t, sifir = false) {
    if (HAVA === undefined) { const h = havaTur(); HAVA = (h && havaKur({ ...h, kademe, cim })) || null; if (HAVA) sahne.add(HAVA.ag); }
    const dt = sifir ? 0 : Math.max(0, t - son.t), durum = kamYumus(kamP ? kamP(t) : Y.al(t)); uygula(kam, durum, B.W / B.H); kam.updateMatrixWorld(); const yakin = durum.plan === 'yakin', tribun = durum.plan === 'tribun'; stat.yan(durum.plan !== 'yayin' || B.H > B.W);   if (!yakin) stat.panoSabit = null; else if (stat.panoSabit == null || sifir) levhaKoy();
    const TE = TM.etkin(t), temasta = (id) => TE.some((e) => e.sur === id || e.rakip === id), CC = new Map();
    for (const k of K) {
      if (tel && !sifir && k.dis && !OZ[k.id] && !temasta(k.id) && ++k.bekle < 3) continue; k.bekle = 0;    
      let c = k.ak.al(t, sifir);   if (OZ[k.id]) c = OZ[k.id].al(t, c) || c; CC.set(k.id, { k, c, u: O?.kisiler?.[k.i]?.uzun || 1 });
    }
    HAVA?.guncelle(t, kam, ciz.domElement.height); TM.uygula(t, (id) => CC.get(id));  
    for (const { k, c } of CC.values()) {
      O.giy(k.i, c); k.yer = c.P[0];
      if (tel) { q.set(c.P[0][0], 1, c.P[0][2]).project(kam); k.dis = Math.abs(q.x) > 1.2 || Math.abs(q.y) > 1.25 || q.z > 1 ? 1 : 0; }
      if (k.id !== 'hakem') O.yuz(k.i, t > gol + .15 ? (k.id[0] === atak.golcu[0] ? 'sevinc' : 'uzuntu') : 'odak', t > gol ? .2 : k.id === atak.golcu ? .5 : .3);
    }
    if (atak.golcu) O.yumruk(sira(J, atak.golcu), Math.min(1, Math.max(0, (t - gol - .1) / .3)));
    const p = topYeri(t); top.koy(p, sifir ? 0 : dt); O.guncelle(dt, kam, ciz.domElement.height, p);
     
    const G = K.find((k) => k.id === atak.golcu).yer, y = durum.yer, b = durum.bak, u = y[1] / Math.max(1, y[1] - b[1]); if (yakin) isik.golgeYeri(G[0], G[2], 12); else isik.golgeYeri(y[0] + (b[0] - y[0]) * u, y[2] + (b[2] - y[2]) * u);
    leke.guncelle(K.map((k) => { const P = k.dis ? null : CC.get(k.id)?.c?.P; return { x: k.yer[0], z: k.yer[2], ayak: globalThis.AYAK_KAPALI || !P ? null : [12, 20].map((i) => [(P[i][0] + P[i + 1][0]) / 2, P[i + 1][1] - .012, (P[i][2] + P[i + 1][2]) / 2, Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2])]) }; }), p);  
    if (sifir || (son.t !== null && t < son.t)) stat.sifirla(); if (J.seremoni) stat.U.alT.value.set(1000, 1000.8);   const ger = .25 + .75 * Math.min(1, Math.max(0, (t - 3) / Math.max(.5, sut - 3))); if (t >= gol && (sifir || son.t < gol)) { stat.guncelle(gol, ger); stat.olay('gol', atak.golcu[0] === 'r' ? 2 : 1);   } const kacT = gol < Infinity || !(sut < Infinity) || J.bag?.disari ? Infinity : sut + .7; if (t >= kacT && (sifir || son.t < kacT)) { stat.guncelle(kacT, ger); stat.olay('kacti', atak.golcu[0] === 'r' ? 2 : 1); } stat.guncelle(t, ger);
    if (yayin.ayar) { yayin.ayar.acik.value = yakin ? .016 : 0; if (yakin) {   const bx = b[0] - y[0], bz = b[2] - y[2], bn = Math.hypot(bx, bz) || 1; let od = Math.hypot(y[0] - G[0], y[2] - G[2]); for (const k of K) { if (k.id[0] !== atak.golcu[0]) continue; const kx = k.yer[0] - y[0], kz = k.yer[2] - y[2], ile = (kx * bx + kz * bz) / bn, yan = Math.abs(kx * bz - kz * bx) / bn; if (ile > 3 && ile < od && yan < ile * .055) od = ile; } yayin.ayar.acik.value = .026; const o0 = yayin.ayar.odak.value; yayin.ayar.odak.value = dt && son.yakin ? o0 + (od - o0) * (1 - Math.exp(-7 * dt)) : od; } son.yakin = yakin; } stat.U.egim.value = yakin ? (yayin.ayar ? 1.7 : 2.7) : tribun ? 0 : tel ? .8 : .9; stat.U.guc.value = tribun ? GUC0 * 1.3 : yakin ? GUC0 * .62 : GUC0; isik.plan(yakin); son.t = t;
  }
  const peKur = () => (atak.gol < Infinity ? paketEkran(kok, { ad: J.bag?.ad || '', no: J.bag?.no ?? null, dk: J.bag?.dk ?? dkYazi({ yari: 1, sn: J.dakikaSn ?? 0 }), foto: J.bag?.foto || null, kendi: !!J.bag?.kendi, taraf: atak.golcu[0], takimlar: { e: { ad: kisa(TKM.e.ad), renk: KT.ev.govde }, r: { ad: kisa(TKM.r.ad), renk: KT.dep.govde } }, skor: golSkoru(), gec: () => { Z.t = Z.son; Z.bitti = true; kirli = true; } }) : null);
  let PE = MAC ? null : peKur();
  let bolum = 0, sonP = null;
   
  const GS = gostergeKur(kok, { renk: { e: KT.ev.govde, r: KT.dep.govde }, yazi: { e: KT.ev.yazi || '#fff', r: KT.dep.yazi || '#fff' }, kisi: (id, a) => ((MAC || a.J).kadro || [])[sira(a.J, id)] || null });
  let golgeAra = 1, golgeSay = 0; const boya = () => { if (golgeAra > 1) {   ciz.shadowMap.autoUpdate = false; ciz.shadowMap.needsUpdate = kirli || ++golgeSay % golgeAra === 0; } yayin.ciz(sahne, kam, son.t); kirli = false; if (kamP || son.t === null || son.t >= gol || A.J.seremoni) GS.gizle(); else GS.kare(A, son.t, ters); };
   
  function git(t) { t = Math.min(atak.son, Math.max(atak.bas, t)); const a = Math.max(atak.bas, t - .6); ilerle(a, true); for (let n = Math.round((t - a) / SON), i = 1; i <= n; i++) ilerle(a + (t - a) * i / n); Z.t = Math.min(PK.sure, t - atak.bas); E.kare(); boya(); }
   
  function gitP(P) { const q = PK.al(P); kamP = q.kam; const T0 = Z.t; git(q.t); Z.t = P; if (T0 === P) kirli = true; E.kare(); PE?.kare(q.ad, q.bolumde, q.perde); boya(); bolum = q.no; }

  im_('gövdeler'); olc(); E.yukle(.9, 'Takımlar sahaya çıkıyor'); await nefes(); ilerle(atak.bas, true); if (ciz.extensions.has('KHR_parallel_shader_compile')) await ciz.compileAsync(sahne, kam).catch(() => {}); boya(); ilerle(atak.kesme === Infinity ? atak.son : atak.kesme, true); boya(); ilerle(atak.bas, true); boya();    
  if (ISIT) { ISIT.at(); ISIT = null; } im_('ilk çizim'); await E.hazir(); im_('hazır'); const API = { cim, ot, git, K, O, A, Z, Y: () => Y, kam, kale, stat, ciz, yayin, sahne, isik, leke, top, say: () => ({ ...O.say(), kademe, W: ciz.domElement.width, H: ciz.domElement.height }) }; window.MAC = API; API.gitP = gitP; API.PK = PK;
  if (sabit !== null && !MAC) { git(sabit); window.HAZIR = true; addEventListener('resize', () => requestAnimationFrame(() => git(son.t))); return API; }

   
  let no = -1, KART = null, sonraki = null, bekleyen = null; const GC = MAC ? gecisKur(kok, [KT.ev.govde, KT.dep.govde]) : null, skorluk = (p) => ({ skor: p.skor0, goller: [], dakikaSn: 0 });
  const im0 = () => [B.W, B.H, B.kadraj].join();
  const hazirla = (n) => { const p = LP[n]; if (!p?.J || bekleyen === n || KP?.bayat()) return; bekleyen = n; const H = parcaHazir(p.J, p.ters, p.boy || 0); H.yol[im0()] = kameraYolu(H.atak, { W: B.W, H: B.H, kadraj: B.kadraj === 'b' ? 'b' : 'a', yakinlik, ters: p.ters, sabitYon: !!MAC.tam }); H.no = n; sonraki = H; };
  function parcaKoy(H, p) { kamBas = p?.bitisik && kamSon ? { d: { ...kamSon, yer: [...kamSon.yer], bak: [...kamSon.bak] }, t0: null } : null; if (kamBas && !!p.ters !== !!ters) { const d = kamBas.d; for (const v of [d.yer, d.bak]) { v[0] = -v[0]; v[2] = 105 - v[2]; } }   simdi = H; SKOR1 = p?.skor1 || null; ({ J, A, atak, PK, K, KL, OZ, TM, ters } = H); sut = atak.sut; gol = atak.gol; son.t = son.file = son.top = null; son.yakin = false; kamP = null; kale.sifirla(); PE?.K.remove(); PE = peKur(); for (let i = 0; i < O.kisiler.length; i++) O.gizle(i); yonKoy(ters); yolIm = ''; olc(); bolum = 0; sonP = null;
    const s0 = Math.max(p.saat0, p.yari === saatY ? saatSon : 0); saatY = p.yari; Z.kur(0, PK.sure); E.parca({ skor: p.skor0, goller: p.gol && gol < Infinity ? [{ t: PK.golP, taraf: atak.golcu[0] }] : [], dakikaSn: s0, tut: p.tur === 'seremoni' }); ilerle(atak.bas, true); kirli = true; }
  if (MAC) kok.addEventListener('pointerdown', () => { if (LP[no]?.tur === 'seremoni' && !KART && Z.t > .6) { Z.t = Z.son; Z.bitti = true; kirli = true; } });  
  let saatSon = 0, saatY = 1;
   
  let BEKLE = null; const bekleKur = () => { ARA = null; if (KART) KART.K?.remove?.(); KART = null; const B0 = BEKLE = { u: 0, hazir: false, sira: (no + 4) % 4 }; KP.yeni().then(tazele).then(() => { B0.hazir = true; }, (h) => KP.hata(h)); };
  async function tazele(y) {
    if (y.kadro.some((k) => YER[k.takim === 'hakem' ? 'hakem' : k.oid] == null)) { const N = await oyuncularKur({ kisiler: y.kadro, kitler: KT, kalite: tel ? 'tel' : 'pc' }); sahne.remove(O.grup); O.at?.(); O = API.O = N; sahne.add(O.grup); YER = yerKur(y.kadro); }
    EKLE = null;   Object.assign(MAC, { dizilis: y.dizilis, devre: y.devre, sonuc: y.sonuc }); LP = API.LP = [...(no >= 0 ? [LP[no]] : []), ...y.kalan]; no = no >= 0 ? 0 : -1; sonraki = bekleyen = null; }
  function gecis(n) {  
    if (KP?.bayat()) { no = n - 1; bekleKur(); return; }
    no = n; const p = LP[n]; if (!p) return; const bit = () => { KART = null; ileri(); };
    const tabela = (sn) => { E.parca({ ...skorluk(p), dakikaSn: sn - (Z.t - Z.bas) }); E.kare(); };  
    if (p.tur === 'on') { tabela(0); KART = dizilisKur(kok, { takimlar: MAC.dizilis, bitti: bit }); return; }
    if (p.tur === 'devre' && MAC.devre) { tabela(Math.max(2700, saatSon));   KART = devreKur(kok, { ...MAC.devre, skor: p.skor0, bitti: bit }); return; }
    if (p.tur === 'devre') { tabela(Math.max(2700, saatSon)); KART = { kare() { if (!GC.acik) bit(); } }; return; }  
    if (p.tur === 'haber') { E.parca({ skor: p.skor1, goller: [], dakikaSn: p.saat0 - (Z.t - Z.bas) }); E.kare(); KART = haberKur(kok, { ...p.haber, bitti: bit }); return; }
    if (p.tur === 'son') { tabela(p.saat0); KART = sonKur(kok, { ...MAC.sonuc, skor: p.skor1, bitti: () => { KART = null; Z.bitti = true; Z.durdu = true; Z.macSuruyor = false; dispatchEvent(new Event('mac-bitti')); } }); return; }
    if (sonraki?.no !== n) { bekleyen = null; hazirla(n); } parcaKoy(sonraki, p); sonraki = bekleyen = null; Z.basladi = true; Z.durdu = false; }
   
  let ARA = null; const ARA_SN = 1.2, araKam = () => isikKam(ARA.u / ARA_SN, B.H > B.W, ...[[1, 1], [-1, -1], [1, -1], [-1, 1]][ARA.sira % 4]);   const araSira = (n) => { let s = -1; for (let i = 1; i <= n; i++) if (LP[i].J && LP[i - 1].J && LP[i].yari === LP[i - 1].yari && LP[i].saat0 - LP[i - 1].saat1 > 90) s++; return Math.max(0, s); };
  const araKare = (g) => { ARA.u += g; const u = Math.min(1, ARA.u / ARA_SN), w = u * u * (3 - 2 * u); E.parca({ skor: ARA.skor, goller: [], dakikaSn: ARA.a + (ARA.b - ARA.a) * w - (Z.t - Z.bas) }); uygula(kam, araKam(), B.W / B.H); kam.updateMatrixWorld(); stat.guncelle(son.t + ARA.u, .5); if (yayin.ayar) yayin.ayar.acik.value = 0; isik.plan(false); stat.yan(true); stat.U.egim.value = 0; stat.U.guc.value = GUC0 * 1.3; yayin.ciz(sahne, kam, son.t); if (ARA.u >= ARA_SN && !GC.acik) { if (KP?.bayat()) { bekleKur(); return; } const n = ARA.n; GC.ac(() => { ARA = null; gecis(n); }); } };
   
  let EKLE = null; const surdur = () => { if (EKLE || !KP?.devamVar?.() || KP.bayat()) return; const e0 = EKLE = { bitti: false }; KP.devam().then(async (y) => { if (EKLE !== e0 || KP.bayat()) return; if (y.kadro.some((k) => YER[k.takim === 'hakem' ? 'hakem' : k.oid] == null)) e0.kadro = y.kadro; e0.y = y; e0.bitti = true; }, (h) => KP.hata(h)); };
  const ekleKoy = async () => { const e0 = EKLE; if (!e0?.bitti || e0.kondu) return; e0.kondu = true; if (e0.kadro) { const N = await oyuncularKur({ kisiler: e0.kadro, kitler: KT, kalite: tel ? 'tel' : 'pc' }); sahne.remove(O.grup); O.at?.(); O = API.O = N; sahne.add(O.grup); YER = yerKur(e0.kadro); sonraki = bekleyen = null; } Object.assign(MAC, { devre: e0.y.devre || MAC.devre, sonuc: e0.y.sonuc }); LP.push(...e0.y.kalan); EKLE = null; };
  const bekleSurdur = () => { const B0 = BEKLE = { u: 0, hazir: false, sira: (no + 4) % 4 }; const bak = () => { if (BEKLE !== B0) return; if (EKLE?.bitti) ekleKoy().then(() => { B0.hazir = true; }, (h) => KP.hata(h)); else setTimeout(bak, 120); }; bak(); };
  const ileri = () => { if (LP[no] && LP[no].J) { saatSon = E.saat(); } if (KP?.bayat()) { bekleKur(); return; } const n = no + 1, p = LP[n]; if (n >= LP.length) { if (KP?.devamVar && (EKLE || KP.devamVar())) { surdur(); if (!BEKLE) bekleSurdur(); } return; } if (p.bitisik && p.J && LP[no]?.J && sonraki?.no === n) { gecis(n); return; } if (p.J && LP[no]?.J && p.yari === saatY && p.saat0 - saatSon > 90 && B.H <= B.W  ) { ARA = { u: 0, n, sira: araSira(n), a: saatSon, b: p.saat0, skor: LP[no].skor1, z: 34 + (n * 17) % 38 }; hazirla(n); return; } GC.ac(() => gecis(n)); };
  const bekleKare = (g) => { BEKLE.u += g; const w = 1 - Math.exp(-BEKLE.u / 5); uygula(kam, isikKam(w * .98, B.H > B.W, ...[[1, 1], [-1, -1], [1, -1], [-1, 1]][BEKLE.sira]), B.W / B.H); kam.updateMatrixWorld(); stat.guncelle(son.t + BEKLE.u, .4); if (yayin.ayar) yayin.ayar.acik.value = 0; isik.plan(false); stat.yan(true); stat.U.egim.value = 0; stat.U.guc.value = GUC0 * 1.3; yayin.ciz(sahne, kam, son.t); if (BEKLE.hazir && BEKLE.u > 1) { BEKLE = null; ileri(); } };
   
   
  let sesNo = -1, sesT = 0; const vurduMu = (p) => { const t = atak.bas + Z.t, t0 = sesT, ayni = sesNo === no; sesNo = no; sesT = t; if (!ayni || !p.J || KART || BEKLE || ARA || !(t > t0) || t - t0 > .7 || Z.t > PK.golP) return null; const D = p.J.top.dokunuslar, R = []; if ((p.J.bag?.cins === 'penalti' || p.J.bag?.cins === 'serbest') && t0 < .9 && t >= .9) R.push({ tur: 'duduk', x: 52.5, uz: 0 });   for (let i = 0; i < D.length; i++) { const v = D[i], s = D[i + 1]; if (v.t > t0 && v.t <= t && v.kim && ['pas', 'sut', 'kontrol', 'surme'].includes(v.tur)) R.push({ tur: v.tur, kafa: v.top[2] > 1.25, x: v.top[0], uz: s ? Math.hypot(s.top[0] - v.top[0], s.top[1] - v.top[1]) : 20 }); } return R.length ? R : null; };
   
  const anBu = (p) => { const b = p.J?.bag; if (!b || KART || BEKLE || ARA) return null; const vuruldu = Z.t >= sut - atak.bas; if (b.disari) return vuruldu ? { tur: 'sakatlik', no, takim: b.takim, id: b.disari.sakat, ad: b.disari.ad } : null; if (b.kaleciOn) return vuruldu ? null : { tur: 'kaleci', no, takim: b.takim }; if (b.cins === 'kontra') return vuruldu || Z.t < .6 ? null : { tur: 'kontra', no, takim: b.takim }; return p.cesit === 'süre geçirme' && Z.t > .6 ? { tur: 'sure', no, takim: b.takim } : null; };
  const bildir = () => { const p = LP[no]; if (!p) return; const g0 = p.skor0[0] + p.skor0[1], g1 = p.skor1[0] + p.skor1[1], ol = !p.J || (p.gol ? (gol < Infinity ? Z.t >= PK.golP + .9 : Z.bitti) : Z.t >= sut - atak.bas + .8); KP.kare({ yari: p.yari, sn: E.saat(), tur: p.tur === 'seremoni' ? 'on' : p.tur  , i: p.i ?? null, olaySn: p.olaySn ?? null, oldu: ol, gol: ol ? g1 : g0, bekle: !!BEKLE, ara: !!ARA, vur: vurduMu(p), an: anBu(p) }); };
  if (KP) { LP = MAC.kalan; addEventListener('mac-bitti', () => KP.bitti()); API.kopru = () => ({ BEKLE: !!BEKLE, ARA: !!ARA, no, LP }); }
  if (MAC) { API.ara = (n, u) => { gecis(n - 1); KART = null; saatSon = LP[n - 1].saat1; ARA = { u: ARA_SN * u, n, sira: API.araSec ?? araSira(n), a: saatSon, b: LP[n].saat0, skor: LP[n].skor0, z: 34 + (n * 17) % 38 }; araKare(0); E.kare(); ARA = null; }; API.gecis = gecis; API.LP = LP; API.hazirla = hazirla; API.durum = () => ({ no, tur: LP[no]?.tur, t: Z.t, son: Z.son, kart: !!KART }); API.bolumGit = (n, ad, u) => { gecis(n); KART = null; const b = PK.bolum.find((q) => q.ad === ad); if (!b) return null; gitP(b.p0 + (b.p1 - b.p0) * u); return b; }; API.anaGit = (n, P) => { gecis(n); if (LP[n].J) { KART = null; gitP(P); } }; API.sonaGit = () => { Z.t = Z.son; Z.bitti = true; }; API.parcaGit = (n, oran = .7) => { gecis(n); if (LP[n].J) { KART = null; gitP(PK.sure * oran); } }; }

   
  let o = null, boyBekle = null;   const boyUygula = () => { if (boyBekle === null) return; kucult = boyBekle; boyBekle = null; olc(); }; const HA = 'dl7-c-mac-hafif', HB = (() => { try { return Math.max(0, (+localStorage.getItem(HA) || 0) - 1); } catch { return 0; } })();
  const HF = API.hafif = hafifKur({ tel, bas: HB, yavas: () => KP?.yavas?.(), yaz: (n) => { try { localStorage.setItem(HA, n); } catch {   } }, uygula: (a, v) => { if (a === 'boy') { boyBekle = v; } else if (a === 'ot') ot.acik = v; else if (a === 'golge') golgeAra = v; else if (yayin.film) yayin.film[a === 'temas' ? 'temassiz' : 'tasmasiz'] = true; } }); window.HAZIR = true; if (MAC) {   Z.macSuruyor = true; Z.gomulu = !!KP; const tek = Z.yenidenIzle; Z.yenidenIzle = () => { if (Z.macSuruyor) { if (LP[no]?.J) tek(); return; } Z.macSuruyor = true; saatSon = 0; Z.durdu = false; gecis(0); }; if (sabit !== null) return API; gecis(0); } let DZ = null; if (MAC) {   } else if (J.dizilis && !S.has('direk')) DZ = dizilisKur(kok, { takimlar: J.dizilis, bitti: () => { DZ = null; Z.basla(); } }); else Z.basla();
  let OL = tel ? olcerKur() : null; const toren = () => LP?.[no]?.tur === 'seremoni' || !!LP?.[no]?.J?.seremoni;   let cizdi = false;
  const don = (n) => {
     
    if (tel && ((KP && KP.dur()) || (Z.durdu && !GC?.acik && !KART && !BEKLE && !ARA) || (MAC && !Z.macSuruyor && Z.bitti))) setTimeout(() => requestAnimationFrame(don), 200); else requestAnimationFrame(don);
    if (tel && o !== null && n - o < TEL_KARE - 4) return; if (OL && !cizdi) OL.kes(); cizdi = false; if (KART || BEKLE || ARA) GS.gizle(); let g = o === null ? 0 : (n - o) / 1000; o = n; if (tel) g = Math.min(g, .1); if (KP) { const dur = KP.dur(); if (dur && (!GC.acik || GC.bekler())) { GC.sakla(true); bildir(); return; }   if (GC.acik) GC.sakla(false); g = Math.min(g, .1) * KP.hiz(); if (dur) {   GC.kare(Math.min(g, .05)); g = 0; } } if (MAC) { if (g) GC.kare(g); if (KP) { const p = LP[no];   const esk = p && !BEKLE && KP.bayat() && !['son', 'devre', 'on', 'seremoni'].includes(p.tur) && (KP.gecti(p.yari, E.saat()) || (p.olaySn != null && KP.gecti(p.yari, p.olaySn))); if (esk && !GC.acik) bekleKur(); if (!esk || BEKLE) bildir();   } if (BEKLE) { bekleKare(g); return; } if (KART) { KART.kare(Math.min(g, KP ? .4 : .1)); E.kare(); return; } if (ARA) { araKare(Math.min(g, .1)); E.kare(); return; } if (GC.kapali || no < 0 || !LP[no].J) return; if (Z.bitti) { if (!GC.acik) ileri(); return; } if (KP?.devamVar && LP.length - no < 14) surdur(); if (EKLE?.bitti && !EKLE.kadro) ekleKoy(); if (Z.t > Z.son * .45 && bekleyen !== no + 1) hazirla(no + 1); } if (DZ) { DZ.kare(Math.min(g, .1)); return; } const P = Z.adim(g), q = PK.al(P), t = q.t; E.kare(); PE?.kare(q.ad, q.bolumde, q.perde); if (P === sonP && !kirli) return; sonP = P;
    if (q.no !== bolum) { bolum = q.no; kamP = q.kam; if (t < son.t - 1e-6 || t - son.t > .24) { const a = Math.max(atak.bas, t - .3); ilerle(a, true); for (let i = 1; i <= 8; i++) ilerle(a + (t - a) * i / 8); } else ilerle(t); }    
    else ilerle(t, t < son.t - 1e-6 || t - son.t > .24); boyUygula(); boya(); cizdi = true;
    if (OL) { const s = OL.an(n, document.hidden || (OL.oyun && toren())); if (s) { API.telOlcum = s; if (s.yavas && !OL.oyun && s.fps >= 12 && toren()) { OL = olcerKur(); OL.oyun = true; } else if (s.yavas) KP?.tel?.(s.fps); } }
     
    const gz = KP ? g / KP.hiz() : g;   if (g > 0) HF.kare(gz);
  };
  requestAnimationFrame(don); return API;
}
