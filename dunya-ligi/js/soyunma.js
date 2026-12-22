/* SOYUNMA ODASI (15 Ara 2026; KAYNASMA LISTESI 25). Kaptan + uc lider + uc grup, hepsi mac kaydindan ve kisilikten hesaplanir.
   HUZURSUZLUK BASAMAKLIDIR: 1 Sikildi -> 2 Konusmak istiyor -> 3 Ayrilmak istiyor. Kurallar (olcum: tasarim-7/olcum/soyunma.py):
   - ayrilma isteginden once en az 2 hafta uyari (1 -> 2 en az 2 hafta, 2 -> 3 en az 2 hafta ve konusma sorulmus olmali);
   - takimda haftada en cok 1 yeni istek (2 ya da 3'e cikan);  - morali RAHAT ve ustunde olan oyuncu hic basamak cikmaz.
   Sorular karar.js'ten gecer (tek karar motoru). Kayit lig.soyunma = { sezon, hafta, kisi:{id:{b,h,ilk,neden,iyi,sor}}, kaptan, degisim }. SAF. */
import { karakter } from './kisilik.js?v=1797972897';
import { oynayanlar } from './mac-oynayan.js?v=1797972897';

export const BASAMAK = ['', 'Sıkıldı', 'Konuşmak istiyor', 'Ayrılmak istiyor'], RAHAT = 60, KAPTAN_HAK = 2;
export const ESIK = 47; const SIRA = 14, PEN = 5;
const benT = lig => (lig.takimlar || []).find(t => t && t.id === 'ben'), haf = lig => Number(lig.oynananHafta) || 0;
/* dakika TEK KAPIDAN (mac-oynayan.js): dakika yazılmamış eski maçta ilk on bir 90 dk sayılır; eskiden herkes 'hiç oynamadı' sayılıyordu (denetim 15 Ara) */
export const dkHarita = (m, taraf) => { const d = m && m[taraf + 'Dakika']; if (d && typeof d === 'object') return d; const o = {}; for (const id of oynayanlar(m, taraf) || []) o[id] = 90; return o; };
/* eks: o maçta sakat/cezalı olduğu için kadroya giremeyenler (lig.js maç kaydı evEksikId/depEksikId; soz.js T-2b ve moral.js Ö-45a ile aynı kaynak) */
const maclar = lig => (lig.sonuclar || []).filter(m => m && (m.ev === 'ben' || m.dep === 'ben')).sort((a, b) => a.hafta - b.hafta).map(m => { const tr = m.ev === 'ben' ? 'ev' : 'dep', e = m[tr + 'EksikId']; return { dk: dkHarita(m, tr), g: m.ev === 'ben' ? m.evGol > m.depGol : m.depGol > m.evGol, eks: new Set(Array.isArray(e) ? e : []) }; });

/** Kaptan, uc lider ve uc grup. Pay = bu sezon oynadigi mac orani (kayittan). */
export function hiyerarsi(lig) {
  const t = benT(lig); if (!t) return null; const M = maclar(lig), n = M.length, D = lig.soyunma && lig.soyunma.sezon === (lig.sezon || null) ? lig.soyunma : null;
  const L = (t.kadro || []).filter(Boolean).map(o => { const k = karakter(o), oyn = M.filter(m => m.dk[o.id] > 0).length, pay = n ? oyn / n : 0; return { id: o.id, oyn, pay, puan: k.sadakat + k.profesyonellik + Math.min(33, Number(o.yas) || 25) * .8 + pay * 12 + ((Number(o.reyting) || 60) - 60) * .3 }; }).sort((a, b) => b.puan - a.puan || (a.id < b.id ? -1 : 1));
  const sec = D && L.find(x => x.id === D.kaptan), kap = sec || L.find(x => n < 3 || x.pay >= .4) || L[0], lider = L.filter(x => x !== kap).slice(0, 3), ust = new Set([kap, ...lider].filter(Boolean).map(x => x.id)), G = L.filter(x => !ust.has(x.id)).sort((a, b) => b.pay - a.pay || b.puan - a.puan);
  return { n, kaptan: kap ? kap.id : null, secili: !!sec, hak: KAPTAN_HAK - ((D && D.degisim) || 0), lider: lider.map(x => x.id), oyn: Object.fromEntries(L.map(x => [x.id, x.oyn])), grup: [['Değişmezler', G.filter(x => n && x.pay >= .6)], ['Sırası gelenler', G.filter(x => !n || (x.pay >= .2 && x.pay < .6))], ['Kenarda bekleyenler', G.filter(x => n && x.pay < .2)]].map(([ad, l]) => ({ ad, l: l.map(x => x.id) })) };
}

/** Oyuncu neden mutsuz: 'sure' | 'sonuc' | 'moral' | null. Moral RAHAT ve ustundeyse her zaman null. */
export function neden(lig, o, moral, M = maclar(lig), tavan = RAHAT) {
  if (!(moral < RAHAT) || M.length < 3) return null; const t = benT(lig), def = ((lig.kondisyonDefteri || {}).oyuncu || {})[o.id] || {}; if (Number(def.kalanHafta) > 0) return null;
  /* 22 Ara (K-043): süre payı yalnız OYNAYABİLECEĞİ maçlardan (uy). Eskiden sakat/cezalı kaçırdığı maç da "oynamadı" sayılıyordu: 3 maç sakat kalıp
     döndüğü 2 maçın ikisinde de oynayan oyuncu "Son 5 maçın 2 tanesinde oynadı, daha çok süre istiyor" diyordu (taze sezon, 34 hafta: 28 hükmün 28’i).
     Oynayabileceği maç 3’ten azsa süre hükmü verilmez (yukarıdaki "3 maçtan az kayıtta hüküm yok" kuralı). Ekrana giden sayılar aynı: son 5 takım maçı, oynadığı maç */
  const son = M.slice(-PEN), uy = son.filter(m => !(m.eks && m.eks.has(o.id))), oyn = son.filter(m => m.dk[o.id] > 0).length, sira = t.kadro.filter(x => x && Number(x.reyting) > Number(o.reyting)).length + 1, k = karakter(o);
  if (o.mevki !== 'KL' && sira <= SIRA && uy.length >= 3 && oyn <= Math.floor(uy.length * .4) && moral < RAHAT - 4) return { kod: 'sure', oyn, mac: son.length };
  if (moral >= ESIK || moral > tavan) return null; /* butun takim coktuyse yalniz en mutsuz 4 kisi: takim sorunu kisi sorunu degildir */ const g = son.filter(m => m.g).length; return g <= 1 && son.length >= 4 && k.hirs >= 11 ? { kod: 'sonuc', g, mac: son.length } : { kod: 'moral', moral: Math.round(moral) };
}

function defter(lig) { const D = lig.soyunma = lig.soyunma || {}; if (D.sezon !== (lig.sezon || null)) { for (const a of Object.keys(D)) delete D[a]; Object.assign(D, { sezon: lig.sezon || null, hafta: -1, kisi: {}, kaptan: null, degisim: 0, gecmis: [] }); } return D; }

/** Haftada BIR kez. moralAl(id) taze moral verir. sorulur: karar motoru aciksa true (kapaliysa basamaklar soru sormadan ilerler).
    @returns {{istek:{kod,o,v}|null, yeni:[{id,b}]}} istek: bu hafta sorulacak konusma */
export function haftayiIsle(lig, moralAl, sorulur) {
  const t = benT(lig); if (!t) return { istek: null, yeni: [] }; const D = defter(lig), h = haf(lig), M = maclar(lig), yeni = [], kadro = new Map(t.kadro.filter(Boolean).map(o => [o.id, o])), tavan = [...kadro.keys()].map(id => Number(moralAl(id))).sort((a, b) => a - b)[3] ?? RAHAT;
  if (D.hafta !== h) {
    D.hafta = h; for (const id of Object.keys(D.kisi)) if (!kadro.has(id)) delete D.kisi[id];
    for (const o of kadro.values()) {
      const m = Number(moralAl(o.id)), nd = neden(lig, o, m, M, D.kisi[o.id] ? RAHAT : tavan), x = D.kisi[o.id];
      if (!x) { if (nd) { D.kisi[o.id] = { b: 1, h, ilk: h, neden: nd, iyi: 0 }; yeni.push({ id: o.id, b: 1 }); } continue; }
      if (nd) { x.neden = nd; x.iyi = 0; } else { x.iyi = (x.iyi || 0) + 1; if (x.iyi >= 2 || m >= RAHAT) { D.gecmis.push({ id: o.id, h, b: 0, on: x.b }); delete D.kisi[o.id]; } }
    }
    const sabir = o => { const k = karakter(o); return 2 + (k.sadakat >= 14 ? 2 : 0) + (k.profesyonellik >= 14 ? 1 : 0); };
    const ad = Object.entries(D.kisi).filter(([id, x]) => !x.iyi && ((x.b === 1 && h - x.h >= 2) || (x.b === 2 && h - x.h >= sabir(kadro.get(id)) && (!x.sor || !sorulur)))).sort((a, b) => b[1].b - a[1].b || Number(kadro.get(b[0]).reyting) - Number(kadro.get(a[0]).reyting))[0];
    if (ad) { const [id, x] = ad; x.b++; x.h = h; x.sor = 1; yeni.push({ id, b: x.b }); D.gecmis.push({ id, h, b: x.b, ilk: x.ilk, moral: Math.round(Number(moralAl(id))) }); }
  }
  const s = Object.entries(D.kisi).filter(([, x]) => x.sor && !x.iyi).sort((a, b) => b[1].b - a[1].b)[0]; if (!s || !sorulur) return { istek: null, yeni };
  const [id, x] = s; return { istek: { kod: x.b === 3 ? 'ayril' : x.neden.kod === 'sure' ? 'huzurSure' : 'huzur', o: id, v: { nd: x.neden, hf: h - x.ilk, kez: D.gecmis.filter(g => g.id === id && g.b === x.b).length } }, yeni };
}
/** Soru cikinca karar motoru cagirir: ayni basamak icin ikinci kez sorulmaz. */
export function soruldu(lig, id) { const x = lig.soyunma && lig.soyunma.kisi && lig.soyunma.kisi[id]; if (x) x.sor = 0; }
export function kaptanYap(lig, id) {
  const D = defter(lig), H = hiyerarsi(lig); if (!H || !H.oyn || !(id in H.oyn)) return { tamam: false, sebep: 'Oyuncu kadroda değil.' }; if (H.kaptan === id) return { tamam: false, sebep: 'Zaten kaptan.' };
  if (H.hak <= 0) return { tamam: false, sebep: `Kaptan bir sezonda en çok ${KAPTAN_HAK} kez değişir.` }; const eski = H.kaptan; D.kaptan = id; D.degisim = (D.degisim || 0) + 1; return { tamam: true, eski, yeni: id };
}

/* SINAMA (ana_sinama, 22 Ara): sentetik lig, elle hesaplanmis beklenenler. Kisilik gercek-veri kapisina (globalThis.DL_KISILIK_GERCEK)
   gecici olarak sabit nitelik yazilir ve sonunda eski haline donulur. */
export function soyunmaSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) }); const J = x => JSON.stringify(x);
  const eskiG = globalThis.DL_KISILIK_GERCEK;
  try {
    const nit = (h, sd, pf) => ({ hirs: h, sadakat: sd, profesyonellik: pf, mizac: 10 });
    const G = globalThis.DL_KISILIK_GERCEK = {};
    for (let i = 0; i < 16; i++) G['sy' + i] = nit(10, 10, 10);
    G.sya = nit(10, 10, 10); G.syb = nit(10, 15, 15); G.syc = nit(10, 5, 5); G.syd = nit(10, 12, 8); G.sye = nit(10, 8, 8); G.syf = nit(10, 1, 1); G.syg = nit(10, 1, 1); G.syh = nit(10, 1, 1);

    t('sabitler: basamaklar, rahat 60, eşik 47, kaptan hakkı 2', J(BASAMAK) === '["","Sıkıldı","Konuşmak istiyor","Ayrılmak istiyor"]' && RAHAT === 60 && ESIK === 47 && KAPTAN_HAK === 2);

    /* ---- dkHarita ---- */
    t('dkHarita: dakika kaydı varsa olduğu gibi döner', J(dkHarita({ evDakika: { a: 30, b: 90 } }, 'ev')) === '{"a":30,"b":90}');
    t('dkHarita: dakika yoksa ilk on bir 90 dk sayılır (kimlik dizisi ve nesne dizisi)', J(dkHarita({ evOnbirId: ['a', 'b'] }, 'ev')) === '{"a":90,"b":90}' && J(dkHarita({ depOnbirId: [{ id: 'x' }, { id: 'y' }] }, 'dep')) === '{"x":90,"y":90}');
    t('dkHarita: kayıt hiç yoksa ya da maç boşsa boş harita (çökmez)', J(dkHarita({}, 'ev')) === '{}' && J(dkHarita(null, 'dep')) === '{}' && J(dkHarita({ evDakika: 'x', evOnbirId: ['a'] }, 'ev')) === '{"a":90}');
    t('dkHarita: ev ve deplasman ayrı okunur', J(dkHarita({ evDakika: { a: 10 }, depDakika: { b: 20 } }, 'dep')) === '{"b":20}');

    /* ---- sentetik lig ---- */
    const GOL = { G: [2, 0], B: [1, 1], M: [0, 1] };
    const mkW = (res, oynar, ek) => {
      const kadro = Array.from({ length: 16 }, (_, i) => ({ id: 'sy' + i, ad: 'Oyuncu ' + i, mevki: i === 15 ? 'KL' : 'OS', yas: 26, reyting: 90 - i }));
      return { sezon: '2030-31', oynananHafta: 5, takimlar: [{ id: 'ben', kadro }, { id: 'x' }], kondisyonDefteri: { oyuncu: {} }, ...(ek || {}),
        sonuclar: [...res || 'MMBMM'].map((r, mi) => { const dk = {}; for (const o of kadro) if (!oynar || oynar(o.id, mi)) dk[o.id] = 90; return { hafta: mi + 1, ev: 'ben', dep: 'x', evGol: GOL[r][0], depGol: GOL[r][1], evDakika: dk }; }) };
    };
    const kadroSil = (L, id) => { L.takimlar[0].kadro = L.takimlar[0].kadro.filter(o => o.id !== id); };

    /* ---- neden ---- */
    const oyn = (id, mi) => !(id === 'sy13' || id === 'sy14') && !(id === 'sy12' && mi > 1) && !(id === 'sy11' && mi > 2);
    const N = mkW('MMBMG', oyn), o = id => N.takimlar[0].kadro.find(x => x.id === id);
    G.sy5 = nit(15, 10, 10); G.sy7 = nit(11, 10, 10); G.sy8 = nit(10, 10, 10); G.sy6 = nit(10, 10, 10);
    t('neden: moral rahat (60 ve üstü) ya da sayı değilse her zaman null', neden(N, o('sy5'), 60) === null && neden(N, o('sy5'), 75) === null && neden(N, o('sy13'), 60) === null && neden(N, o('sy5'), NaN) === null && neden(N, o('sy5'), undefined) === null);
    t('neden: 1 galibiyet + hırs 15 → sonuç (g 1, 5 maç); hırs 11 sınır sonuç, hırs 10 moral', J(neden(N, o('sy5'), 40)) === '{"kod":"sonuc","g":1,"mac":5}' && neden(N, o('sy7'), 40).kod === 'sonuc' && J(neden(N, o('sy8'), 40)) === '{"kod":"moral","moral":40}', J([neden(N, o('sy5'), 40), neden(N, o('sy7'), 40), neden(N, o('sy8'), 40)]));
    t('neden: moral kod yuvarlanır (40,4 → 40; 40,6 → 41)', neden(N, o('sy8'), 40.4).moral === 40 && neden(N, o('sy8'), 40.6).moral === 41);
    t('neden: eşik 47 — 47 ve üstü null, 46,9 mutsuz', neden(N, o('sy5'), 47) === null && neden(N, o('sy5'), 46.9) !== null && neden(N, o('sy5'), 50) === null);
    t('neden: takım tavanı — moral tavandan büyükse null, eşitse mutsuz (takım sorunu kişi sorunu değil)', neden(N, o('sy5'), 40, undefined, 35) === null && neden(N, o('sy5'), 35, undefined, 35) !== null && neden(N, o('sy5'), 40, undefined, 40) !== null);
    const N2 = mkW('MM'); const N3 = mkW('MMB'), N4 = mkW('GGMMM'); const N5 = mkW('MGGMM');
    t('neden: 3 maçtan az kayıt varsa hüküm verilmez (null)', neden(N2, N2.takimlar[0].kadro[5], 40) === null && neden(N3, N3.takimlar[0].kadro[5], 40) !== null);
    t('neden: sonuç yalnız >= 4 maçta ve <= 1 galibiyette (3 maçta moral; 2 galibiyette moral)', neden(N3, N3.takimlar[0].kadro[5], 40).kod === 'moral' && neden(N5, N5.takimlar[0].kadro[5], 40).kod === 'moral' && neden(N4, N4.takimlar[0].kadro[5], 40).kod === 'moral' && neden(mkW('GMMMM'), mkW('GMMMM').takimlar[0].kadro[5], 40).kod === 'sonuc', J([neden(N4, N4.takimlar[0].kadro[5], 40)]));
    t('neden: sakat oyuncu mutsuz sayılmaz', (() => { const S = mkW('MMBMG'); S.kondisyonDefteri.oyuncu.sy5 = { kalanHafta: 2 }; return neden(S, S.takimlar[0].kadro[5], 40) === null && neden((() => { const q = mkW('MMBMG'); q.kondisyonDefteri.oyuncu.sy5 = { kalanHafta: 0 }; return q; })(), o('sy5'), 40) !== null; })());
    t('neden: süre — hiç oynamayan sıra 14 oyuncu (sy13, moral 50 < 56) → sure, oyn 0, mac 5', J(neden(N, o('sy13'), 50)) === '{"kod":"sure","oyn":0,"mac":5}', J(neden(N, o('sy13'), 50)));
    t('neden: süre sınırı — moral 56 sure değil (eşiğin üstü, null); 55,9 sure', neden(N, o('sy13'), 56) === null && neden(N, o('sy13'), 55.9) && neden(N, o('sy13'), 55.9).kod === 'sure');
    t('neden: 5 maçın 2sinde oynayan sure (oyn 2), 3ünde oynayan değil', J(neden(N, o('sy12'), 50)) === '{"kod":"sure","oyn":2,"mac":5}' && neden(N, o('sy11'), 50) === null, J([neden(N, o('sy12'), 50), neden(N, o('sy11'), 50)]));
    t('neden: sıra 15 ve aşağısı için süre sorunu yok (sy14 → moral 50 null, moral 40 moral)', neden(N, o('sy14'), 50) === null && neden(N, o('sy14'), 40).kod === 'moral');
    const NK = mkW('MMBMG', oyn); NK.takimlar[0].kadro[13].mevki = 'KL';
    t('neden: kaleci için süre sorunu yok (yedek kaleci sure sayılmaz)', neden(NK, NK.takimlar[0].kadro[13], 50) === null);
    /* 22 Ara (K-043): sakat/cezalı kaçırılan maç (EksikId) süre payına girmez. sy5: 3 maç eksik, döndüğü 2 maçta oynadı; sy6: 1 maç eksik, kalan 4 maçta oynamadı;
       sy7: 1 maç eksik, kalan 4 maçın 2sinde oynadı; sy8: 5 maçın 5inde eksik (sakatlıktan yeni döndü, kalanHafta 0) */
    const NE = mkW('MMBMG', (id, mi) => !(id === 'sy5' && mi < 3) && id !== 'sy6' && !(id === 'sy7' && mi < 3) && id !== 'sy8'); NE.sonuclar.forEach((m, mi) => { m.evEksikId = ['sy8', ...(mi === 0 ? ['sy5', 'sy6', 'sy7'] : mi < 3 ? ['sy5'] : [])]; });
    const oe = id => NE.takimlar[0].kadro.find(x => x.id === id);
    t('neden (K-043): sakatken kaçırdığı 3 maç sayılmaz — döndüğü 2 maçta oynayan sure değil; 5 maçın 5inde eksik olan da sure değil (oynayabileceği maç 3ten az)', neden(NE, oe('sy5'), 50) === null && neden(NE, oe('sy8'), 50) === null, J([neden(NE, oe('sy5'), 50), neden(NE, oe('sy8'), 50)]));
    t('neden (K-043): 1 maç eksik + kalan 4 maçta hiç oynamayan sure (sayılar son 5 takım maçından: oyn 0, mac 5); kalan 4 maçın 2sinde oynayan sure değil (eskiden 2/5 sure)', J(neden(NE, oe('sy6'), 50)) === '{"kod":"sure","oyn":0,"mac":5}' && neden(NE, oe('sy7'), 50) === null, J([neden(NE, oe('sy6'), 50), neden(NE, oe('sy7'), 50)]));
    t('neden (K-043): eksik kaydı olmayan eski maç sayılır (alan yoksa davranış değişmez)', J(neden(N, o('sy12'), 50)) === '{"kod":"sure","oyn":2,"mac":5}');

    /* ---- hiyerarsi ---- */
    const ham = (i, ad, yas, reyt) => ({ id: 'sy' + ad, ad: 'Oyuncu ' + ad, mevki: 'OS', yas, reyting: reyt });
    const mkH = (oynayan) => {
      const kadro = [ham(0, 'a', 30, 70), ham(0, 'b', 33, 65), ham(0, 'c', 20, 60), ham(0, 'd', 40, 80), ham(0, 'e', 25, 55), ham(0, 'f', 18, 50), ham(0, 'g', 18, 51), ham(0, 'h', 18, 49)];
      return { sezon: '2030-31', takimlar: [{ id: 'ben', kadro }, { id: 'x' }], sonuclar: (oynayan || []).map((l, i) => ({ hafta: i + 1, ev: 'ben', dep: 'x', evGol: 0, depGol: 0, evDakika: Object.fromEntries(l.map(k => ['sy' + k, 90])) })) };
    };
    t('hiyerarşi: benim takımım yoksa null', hiyerarsi({ takimlar: [] }) === null);
    const H0 = hiyerarsi(mkH());
    t('hiyerarşi: maç yokken puan sırası (b 57,9 d 52,4 a 47): kaptan b, liderler d a e, hepsi "sırası gelenler"', H0.kaptan === 'syb' && J(H0.lider) === '["syd","sya","sye"]' && J(H0.grup.map(g => g.l)) === '[[],["syc","syg","syf","syh"],[]]' && H0.hak === 2 && H0.secili === false && H0.n === 0, J(H0));
    const H4L = mkH([['c', 'a', 'f'], ['c', 'a', 'f', 'd'], ['c', 'f', 'g'], ['c']]), H4 = hiyerarsi(H4L);
    t('hiyerarşi: kaptan oynama oranı >= %40 olmalı — puan lideri b hiç oynamadığı için a (2/4) kaptan', H4.kaptan === 'sya' && J(H4.lider) === '["syb","syd","syc"]' && H4.n === 4, J([H4.kaptan, H4.lider]));
    t('hiyerarşi: gruplar oynama oranından (f 0,75 değişmez, g 0,25 sırası gelen, e ve h kenarda)', J(H4.grup.map(g => [g.ad, g.l])) === '[["Değişmezler",["syf"]],["Sırası gelenler",["syg"]],["Kenarda bekleyenler",["sye","syh"]]]', J(H4.grup));
    t('hiyerarşi: oynanan maç sayıları kayıttan', Object.keys(H4.oyn).sort().map(k => k + ':' + H4.oyn[k]).join(',') === 'sya:2,syb:0,syc:4,syd:1,sye:0,syf:3,syg:1,syh:0', J(H4.oyn));
    const H2 = hiyerarsi(mkH([['c'], ['c']]));
    t('hiyerarşi: 3 maçtan az varsa oynama koşulu aranmaz (puan lideri b kaptan)', H2.kaptan === 'syb' && H2.n === 2, J([H2.kaptan, H2.n]));
    const HN = hiyerarsi(mkH([[], [], [], []]));
    t('hiyerarşi: kimse oynamamışsa en yüksek puanlı kaptan olur (çökmez)', HN.kaptan === 'syb' && HN.grup[2].l.length === 4, J(HN.grup.map(g => g.l.length)));
    const KL = mkH([['c', 'a', 'f'], ['c', 'a', 'f', 'd'], ['c', 'f', 'g'], ['c']]);
    const k1 = kaptanYap(KL, 'zzz'), k2 = kaptanYap(KL, 'sya'), dg0 = KL.soyunma.degisim, k3 = kaptanYap(KL, 'sye');
    t('kaptanYap: kadroda olmayan ve zaten kaptan olan reddedilir, hak yanmaz', k1.tamam === false && k1.sebep === 'Oyuncu kadroda değil.' && k2.tamam === false && k2.sebep === 'Zaten kaptan.' && dg0 === 0, J([k1, k2]));
    const HK = hiyerarsi(KL);
    t('kaptanYap: değişim yapılır (eski sya → yeni sye), seçili kaptan kalıcı, hak 1, liderler yeniden dizilir', k3.tamam === true && k3.eski === 'sya' && k3.yeni === 'sye' && HK.kaptan === 'sye' && HK.secili === true && HK.hak === 1 && J(HK.lider) === '["syb","syd","sya"]', J([k3, HK.kaptan, HK.hak, HK.lider]));
    const k4 = kaptanYap(KL, 'syh'), k5 = kaptanYap(KL, 'syc'), HS = hiyerarsi(KL);
    t('kaptanYap: sezonda en çok 2 değişiklik; üçüncü reddedilir ve kaptan değişmez', k4.tamam === true && HS.hak === 0 && k5.tamam === false && k5.sebep === 'Kaptan bir sezonda en çok 2 kez değişir.' && HS.kaptan === 'syh', J([k4, k5, HS.kaptan, HS.hak]));
    KL.sezon = '2031-32'; const HY = hiyerarsi(KL);
    t('yeni sezonda seçilmiş kaptan ve değişim hakkı sıfırlanır (otomatik kaptan, hak 2)', HY.secili === false && HY.hak === 2 && HY.kaptan === 'sya', J([HY.secili, HY.hak, HY.kaptan]));
    const KG = mkH([['c', 'a', 'f'], ['c', 'a', 'f', 'd'], ['c', 'f', 'g'], ['c']]); KG.soyunma = { sezon: '2030-31', kaptan: 'kadroda-yok', degisim: 1 };
    t('seçilmiş kaptan kadrodan gittiyse otomatik kaptana dönülür; hak yine de 1 kayıtlı kalır', hiyerarsi(KG).kaptan === 'sya' && hiyerarsi(KG).secili === false && hiyerarsi(KG).hak === 1);
    t('kaptanYap: benim takımım yoksa reddeder, çökmez', kaptanYap({ takimlar: [] }, 'a').tamam === false);

    /* ---- haftayiIsle: basamaklar ---- */
    const gun = (L, h, moral, sor) => { L.oynananHafta = h; return haftayiIsle(L, id => (moral && id in moral ? moral[id] : 70), sor); };
    t('haftayiIsle: benim takımım yoksa boş döner', J(haftayiIsle({ takimlar: [] }, () => 70, true)) === '{"istek":null,"yeni":[]}');
    const W = mkW('MMBMM'), DW = () => W.soyunma;
    const w5 = gun(W, 5, { sy5: 40 }, true);
    t('basamak 1: mutsuz oyuncu "sıkıldı" olur (b 1, ilk hafta 5); istek yok', J(w5.yeni) === '[{"id":"sy5","b":1}]' && DW().kisi.sy5.b === 1 && DW().kisi.sy5.ilk === 5 && DW().kisi.sy5.neden.kod === 'sonuc' && w5.istek === null, J([w5, DW().kisi]));
    const w5b = gun(W, 5, { sy5: 70 }, true);
    t('aynı hafta ikinci çağrı yeniden işlemez (moral düzelse de kayıt kalır, yeni boş)', w5b.yeni.length === 0 && DW().kisi.sy5 && DW().kisi.sy5.b === 1 && DW().kisi.sy5.iyi === 0);
    const W2 = mkW('MMBMM'); gun(W2, 5, { sy5: 40 }, true);
    const w6 = gun(W2, 6, { sy5: 40 }, true), w7 = gun(W2, 7, { sy5: 40 }, true);
    t('basamak 1 → 2 en az 2 hafta sonra (6. hafta bekler, 7. hafta konuşmak ister)', w6.yeni.length === 0 && W2.soyunma.kisi.sy5.b === 2 && J(w7.yeni) === '[{"id":"sy5","b":2}]', J([w6.yeni, w7.yeni]));
    t('basamak 2: istek kodu huzur, neden/hafta/kez ile; geçmişe yazılır', w7.istek && w7.istek.kod === 'huzur' && w7.istek.o === 'sy5' && w7.istek.v.hf === 2 && w7.istek.v.kez === 1 && w7.istek.v.nd.kod === 'sonuc' && J(W2.soyunma.gecmis.slice(-1)[0]) === '{"id":"sy5","h":7,"b":2,"ilk":5,"moral":40}', J([w7.istek, W2.soyunma.gecmis]));
    const w7b = gun(W2, 7, { sy5: 40 }, true);
    t('aynı hafta ikinci çağrı aynı isteği verir, yeni basamak çıkmaz', w7b.istek && w7b.istek.o === 'sy5' && w7b.yeni.length === 0 && W2.soyunma.kisi.sy5.b === 2);
    soruldu(W2, 'sy5');
    t('soruldu: aynı basamak için ikinci kez sorulmaz (istek null)', gun(W2, 7, { sy5: 40 }, true).istek === null && W2.soyunma.kisi.sy5.sor === 0);
    const w8 = gun(W2, 8, { sy5: 40 }, true), w9 = gun(W2, 9, { sy5: 40 }, true);
    t('basamak 2 → 3: 2 hafta ve konuşma sorulmuş olmalı; 9. haftada ayrılmak ister, istek ayril', w8.yeni.length === 0 && J(w9.yeni) === '[{"id":"sy5","b":3}]' && w9.istek && w9.istek.kod === 'ayril' && w9.istek.v.hf === 4 && w9.istek.v.kez === 1, J([w9.yeni, w9.istek]));
    const W3 = mkW('MMBMM'); gun(W3, 5, { sy5: 40 }, true); gun(W3, 6, { sy5: 40 }, true); gun(W3, 7, { sy5: 40 }, true); gun(W3, 8, { sy5: 40 }, true); const x9 = gun(W3, 9, { sy5: 40 }, true), x12 = gun(W3, 12, { sy5: 40 }, true);
    t('konuşma SORULMADIYSA (sor hâlâ 1) ayrılma basamağına çıkmaz, aylar geçse de', x9.yeni.length === 0 && x12.yeni.length === 0 && W3.soyunma.kisi.sy5.b === 2, J(W3.soyunma.kisi.sy5));
    const W4 = mkW('MMBMM'); for (const h of [5, 6, 7, 8, 9]) gun(W4, h, { sy5: 40 }, false); const u4 = W4.soyunma.kisi.sy5, i4 = gun(W4, 9, { sy5: 40 }, false).istek;
    t('soru kapalıyken (sorulur false) basamaklar soru sormadan ilerler: 9. haftada b 3, istek yok', u4.b === 3 && i4 === null, J(u4));
    G.sy5 = nit(10, 15, 15);
    const W5 = mkW('MMBMM'); for (const h of [5, 6, 7]) gun(W5, h, { sy5: 40 }, true); soruldu(W5, 'sy5'); for (const h of [8, 9, 10, 11]) gun(W5, h, { sy5: 40 }, true); const b11 = W5.soyunma.kisi.sy5.b; gun(W5, 12, { sy5: 40 }, true);
    t('sabır: sadık (15) ve profesyonel (15) oyuncu 5 hafta bekler (11. hafta hâlâ 2, 12. hafta 3)', b11 === 2 && W5.soyunma.kisi.sy5.b === 3, J([b11, W5.soyunma.kisi.sy5.b]));
    G.sy5 = nit(10, 10, 14);
    const W5b = mkW('MMBMM'); for (const h of [5, 6, 7]) gun(W5b, h, { sy5: 40 }, true); soruldu(W5b, 'sy5'); for (const h of [8, 9]) gun(W5b, h, { sy5: 40 }, true); const b10 = W5b.soyunma.kisi.sy5.b; gun(W5b, 10, { sy5: 40 }, true);
    t('sabır: yalnız profesyonel (14) 3 hafta bekler (9. hafta hâlâ 2, 10. hafta 3)', b10 === 2 && W5b.soyunma.kisi.sy5.b === 3, J([b10, W5b.soyunma.kisi.sy5.b]));
    G.sy5 = nit(15, 10, 10);
    const W6 = mkW('MMBMM'); gun(W6, 5, { sy5: 40 }, true); const r61 = gun(W6, 6, { sy5: 61 }, true);
    t('moral 60 ve üstüne çıkan oyuncu hemen kayıttan düşer, geçmişe "iyileşti" yazılır', W6.soyunma.kisi.sy5 === undefined && J(W6.soyunma.gecmis.slice(-1)[0]) === '{"id":"sy5","h":6,"b":0,"on":1}', J(W6.soyunma.gecmis));
    const W7 = mkW('MMBMM'); gun(W7, 5, { sy5: 40 }, true); gun(W7, 6, { sy5: 50 }, true); const iy1 = W7.soyunma.kisi.sy5 && W7.soyunma.kisi.sy5.iyi; gun(W7, 7, { sy5: 50 }, true);
    t('moral 47-59 arası iki hafta üst üste sakin geçerse kayıttan düşer (ilk hafta iyi = 1, kayıt durur)', iy1 === 1 && W7.soyunma.kisi.sy5 === undefined && W7.soyunma.gecmis.some(g => g.id === 'sy5' && g.b === 0 && g.on === 1), J([iy1, W7.soyunma.gecmis]));
    const W8 = mkW('MMBMM'); gun(W8, 5, { sy5: 40 }, true); gun(W8, 6, { sy5: 50 }, true); const w8c = gun(W8, 7, { sy5: 40 }, true);
    t('bir iyi hafta ardından yine mutsuzluk: sayaç sıfırlanır ve süre dolduysa basamak çıkar', J(w8c.yeni) === '[{"id":"sy5","b":2}]' && W8.soyunma.kisi.sy5.iyi === 0, J([w8c.yeni, W8.soyunma.kisi.sy5]));
    const W9 = mkW('GGGMM'); const M9 = {}; for (let i = 0; i < 16; i++) M9['sy' + i] = 30 + i;
    const w9a = gun(W9, 5, M9, true);
    t('tüm takım çökerse yalnız en mutsuz 4 kişi kayda girer (30,31,32,33; 34 ve üstü kişi sorunu sayılmaz)', J(w9a.yeni) === '[{"id":"sy0","b":1},{"id":"sy1","b":1},{"id":"sy2","b":1},{"id":"sy3","b":1}]' && Object.keys(W9.soyunma.kisi).length === 4, J(w9a.yeni));
    const W10 = mkW('MMBMM'); const M10 = {}; for (let i = 0; i < 16; i++) M10['sy' + i] = 65 + i;
    t('moral rahat (60+) olan takımda hiç basamak çıkmaz', J(gun(W10, 5, M10, true)) === '{"istek":null,"yeni":[]}' && Object.keys(W10.soyunma.kisi).length === 0);
    G.sy5 = nit(10, 10, 10);
    const W11 = mkW('MMBMM'), M11 = { sy5: 40, sy6: 40 };
    const a5 = gun(W11, 5, M11, true), a7 = gun(W11, 7, M11, true), a8 = gun(W11, 8, M11, true);
    t('takımda haftada en çok 1 yeni konuşma/ayrılma isteği: 7. haftada yalnız daha iyi reytingli sy5 (b 2), 8. haftada sy6', a5.yeni.length === 2 && J(a7.yeni) === '[{"id":"sy5","b":2}]' && J(a8.yeni) === '[{"id":"sy6","b":2}]', J([a5.yeni, a7.yeni, a8.yeni]));
    const W12 = mkW('MMBMG', (id, mi) => id !== 'sy13'); const a12 = gun(W12, 5, { sy13: 50 }, true); gun(W12, 6, { sy13: 50 }, true); const a12c = gun(W12, 7, { sy13: 50 }, true);
    t('süre nedeni: oynamayan oyuncuda istek kodu huzurSure, neden sure (oyn 0, mac 5), hf 2', J(a12.yeni) === '[{"id":"sy13","b":1}]' && a12c.istek && a12c.istek.kod === 'huzurSure' && J(a12c.istek.v.nd) === '{"kod":"sure","oyn":0,"mac":5}' && a12c.istek.v.hf === 2, J(a12c.istek));
    const W13 = mkW('MMBMM'); gun(W13, 5, { sy5: 40 }, true); kadroSil(W13, 'sy5'); gun(W13, 6, {}, true);
    t('kadrodan çıkan oyuncunun kaydı silinir', W13.soyunma.kisi.sy5 === undefined);
    const W14 = mkW('MMBMM'); gun(W14, 5, { sy5: 40 }, true); gun(W14, 7, { sy5: 40 }, true); soruldu(W14, 'sy5'); gun(W14, 8, { sy5: 65 }, true); gun(W14, 9, { sy5: 40 }, true); const k11 = gun(W14, 11, { sy5: 40 }, true);
    t('aynı basamağa ikinci çıkışta kez 2 olur, hafta sayacı yeni ilk haftadan (hf 2)', k11.istek && k11.istek.kod === 'huzur' && k11.istek.v.kez === 2 && k11.istek.v.hf === 2, J(k11.istek));
    const W15 = mkW('MMBMM'); gun(W15, 5, { sy5: 40 }, true); W15.sezon = '2031-32'; const y15 = gun(W15, 5, { sy5: 70 }, true);
    t('yeni sezonda defter sıfırlanır (eski mutsuzlar taşınmaz)', y15.yeni.length === 0 && Object.keys(W15.soyunma.kisi).length === 0 && W15.soyunma.sezon === '2031-32' && W15.soyunma.gecmis.length === 0);
    t('soruldu: kayıtsız oyuncu ya da defter yokken çökmez', (() => { try { soruldu({}, 'x'); soruldu({ soyunma: {} }, 'x'); soruldu(W15, 'yok'); return true; } catch (e) { return false; } })());
  } catch (e) {
    t('sınama kendi içinde çöktü', false, e && (e.stack || e.message));
  } finally {
    if (eskiG === undefined) delete globalThis.DL_KISILIK_GERCEK; else globalThis.DL_KISILIK_GERCEK = eskiG;
  }
  return s;
}
