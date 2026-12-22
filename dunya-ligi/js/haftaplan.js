/* HAFTANIN ANTRENMANI (15 Ara 2026; KAYNASMA LISTESI 26). Haftada TEK karar, secilmezse hicbir etkisi yok:
   gelisim   : en cok haftalikSeans (3) oyuncu + her biri icin bir ozellik. Motoru js/antrenman.js (seansYaz); reyting kazanci oranin kendisi.
   hazirlik  : bu macta herkesin gucu x(1+HAZIR_GUC); bedeli kadronun kondisyonu -HAZIR_KOND.
   dinlenme  : kadronun kondisyonu +DIN_KOND (tavan 100).
   Kondisyon etkisi SECILINCE islenir, vazgecince GERCEKTE islenen kadar geri alinir. Kayit lig.haftaPlani = { sezon, hafta, sec, fark:{id:n}, gecmis:[] }. SAF. */
import { seansYaz, seansSil, antrenmanAyari } from './antrenman.js?v=1797972897';
import { kondisyonDefteriHazirla, kondisyonAl } from './kondisyon.js?v=1797972897';

export const PLAN = { HAZIR_GUC: 0.03, HAZIR_KOND: 3, DIN_KOND: 6 };
export const SECENEK = ['gelisim', 'hazirlik', 'dinlenme'], OZELLIK = { hiz: 'Hız', hucum: 'Hücum', orta: 'Orta saha', defans: 'Savunma', kaleci: 'Kalecilik' };
const haf = lig => Number(lig.oynananHafta) || 0, yuv = v => Math.round(v * 1e6) / 1e6;
export const planOku = lig => { const p = lig && lig.haftaPlani; return p && p.sezon === (lig.sezon || null) && p.hafta === haf(lig) ? p : null; };
export const seanslar = (lig, tid) => ((((lig || {}).antrenmanDefteri || {}).seanslar || {})[tid] || []).filter(s => s.tur === 'gelisim');

function kond(lig, tid, fark, kurallar) {   /* her oyuncuya uygular, GERCEKTE degisen miktari dondurur */
  /* Defterde kaydi olmayan oyuncu (yeni oyunun 1. haftasi, yeni gelen) eskiden ATLANIYORDU: hazirlik gucu veriyor, bedeli dusmuyordu (denetim 15 Ara).
     Kayit, kondisyonAl'in okudugu ayni baslangic degeriyle acilir; boylece ekrandaki sayi degismeden bedel islenir. */
  const K = kondisyonDefteriHazirla(lig).oyuncu, t = (lig.takimlar || []).find(x => x && x.id === tid), r = {};
  for (const o of (t && t.kadro) || []) if (o && o.id && !K[o.id]) K[o.id] = { kondisyon: kondisyonAl(lig, o, kurallar), kalanHafta: 0, nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: o.ad || '' };
  for (const o of (t && t.kadro) || []) { const k = o && K[o.id]; if (!k || !Number.isFinite(Number(k.kondisyon))) continue; const a = Number(k.kondisyon), b = Math.max(0, Math.min(100, a + fark)); if (b !== a) { k.kondisyon = b; r[o.id] = b - a; } }
  return r;
}
/** Bu haftanin kararini geri alir (kondisyon ve seanslar dahil). */
export function planSil(lig, tid, kurallar) {
  const p = planOku(lig); if (!p) return false; const K = (lig.kondisyonDefteri || {}).oyuncu || {};
  for (const [id, f] of Object.entries(p.fark || {})) if (K[id]) K[id].kondisyon = yuv(Math.max(0, Math.min(100, Number(K[id].kondisyon) - f)));
  for (const s of seanslar(lig, tid).slice()) seansSil(lig, tid, s.oyuncuId, kurallar);
  p.sec = null; p.fark = {}; p.gecmis = (p.gecmis || []).filter(x => x.hafta !== p.hafta); return true;
}
/** @param {Array<{id:string, oz:string}>} kisi yalniz gelisim icin. @returns {{tamam:boolean, sebep?:string}} */
export function planSec(lig, tid, sec, kurallar, kisi) {
  if (!antrenmanAyari(kurallar).acik) return { tamam: false, sebep: 'Antrenman kapalı.' }; if (sec && !SECENEK.includes(sec)) return { tamam: false, sebep: 'Böyle bir antrenman yok.' };
  /* 22 Ara: ret denetimi SİLMEDEN önce (eskiden planSil önce koşuyordu: oyuncusuz gelişim reddedilirken o haftanın önceki kararı sessizce siliniyordu;
     arayüzde düğme kapalı olduğu için görünmüyordu, kapı yine de arayüze güvenmez). */
  if (sec === 'gelisim' && !(kisi && kisi.length)) return { tamam: false, sebep: 'Önce oyuncu seç.' };
  /* 22 Ara (motor denetimi iş akışı): seansYaz'ın öbür ret yolları (kadroda olmayan, aynı oyuncu iki kez, hak aşımı) da önce planSil'den geçip önceki
     kararı siliyordu → İŞLEM BÜTÜNÜ: değişen üç defterin kopyası alınır, ret olursa aynen geri konur. */
  const DEF = ['haftaPlani', 'kondisyonDefteri', 'antrenmanDefteri'], yedek = DEF.map(k => [k, Object.prototype.hasOwnProperty.call(lig, k), lig[k] === undefined ? undefined : structuredClone(lig[k])]);
  const geriAl = r => { for (const [k, var_, v] of yedek) { if (var_) lig[k] = v; else delete lig[k]; } return r; };
  planSil(lig, tid, kurallar); if (!sec) return { tamam: true };
  const g = lig.haftaPlani && lig.haftaPlani.sezon === (lig.sezon || null) ? lig.haftaPlani.gecmis || [] : [], p = lig.haftaPlani = { sezon: lig.sezon || null, hafta: haf(lig), sec, fark: {}, gecmis: g.filter(x => x.hafta !== haf(lig)) };
  if (sec === 'gelisim') for (const x of kisi) { const r = seansYaz(lig, tid, x.id, 'gelisim', kurallar); if (!r.tamam) return geriAl(r); const s = seanslar(lig, tid).find(q => q.oyuncuId === x.id); if (s && OZELLIK[x.oz]) s.ozellik = x.oz; }
  else p.fark = kond(lig, tid, sec === 'dinlenme' ? PLAN.DIN_KOND : -PLAN.HAZIR_KOND, kurallar);
  p.gecmis.push({ hafta: p.hafta, sec }); return { tamam: true };
}
/** Mac hazirligi: tavirdan SONRA son carpan; defter her tazelendiginde bir kez. */
export function planGucunuIsle(lig) {
  const p = planOku(lig), dur = ((lig || {}).moralDefteri || {}).durumlar; if (!p || p.sec !== 'hazirlik' || !dur) return 0; const t = (lig.takimlar || []).find(x => x && x.id === 'ben'); let n = 0;
  for (const o of (t && t.kadro) || []) { const d = o && dur[o.id]; if (!d || d.planGucIslendi) continue; d.gucCarpani = Math.round((Number(d.gucCarpani) || 1) * (1 + PLAN.HAZIR_GUC) * 10000) / 10000; d.planGucIslendi = true; n++; }
  return n;
}

/* SINAMA (ana_sinama, 22 Ara): sentetik lig, elle hesaplanmis beklenenler. Kondisyon: h1 70, h2 97, h3 kayitsiz (baslangic 100), h4 2, h5 sayi degil. */
export function haftaplanSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) }); const J = x => JSON.stringify(x);
  const mk = () => ({ sezon: '2030-31', oynananHafta: 4, takimlar: [{ id: 'ben', kadro: ['h1', 'h2', 'h3', 'h4', 'h5'].map(id => ({ id, ad: 'Oyuncu ' + id })) }, { id: 'r1', kadro: [{ id: 'q1' }] }],
    kondisyonDefteri: { oyuncu: { h1: { kondisyon: 70 }, h2: { kondisyon: 97 }, h4: { kondisyon: 2 }, h5: { kondisyon: 'abc' } } } });
  const kv = (L, id) => (L.kondisyonDefteri.oyuncu[id] || {}).kondisyon;
  const dur = L => ['h1', 'h2', 'h3', 'h4'].map(id => kv(L, id));

  t('sabitler: hazırlık gücü %3, bedeli 3 puan, dinlenme +6; üç seçenek', PLAN.HAZIR_GUC === 0.03 && PLAN.HAZIR_KOND === 3 && PLAN.DIN_KOND === 6 && J(SECENEK) === '["gelisim","hazirlik","dinlenme"]' && OZELLIK.hiz === 'Hız' && Object.keys(OZELLIK).length === 5);
  t('planOku: lig/plan yoksa null; başka sezon ya da başka hafta null', planOku(null) === null && planOku(mk()) === null && planOku({ sezon: '2030-31', oynananHafta: 4, haftaPlani: { sezon: '2029-30', hafta: 4 } }) === null && planOku({ sezon: '2030-31', oynananHafta: 4, haftaPlani: { sezon: '2030-31', hafta: 3 } }) === null && planOku({ sezon: '2030-31', oynananHafta: 4, haftaPlani: { sezon: '2030-31', hafta: 4, sec: 'x' } }).sec === 'x');

  const D = mk(), r1 = planSec(D, 'ben', 'dinlenme');
  t('dinlenme: herkes +6 tavan 100 (70→76, 97→100, 2→8), kayıtsız oyuncu 100 ile açılır, sayı olmayan atlanır', r1.tamam === true && J(dur(D)) === '[76,100,100,8]' && kv(D, 'h5') === 'abc', J(dur(D)));
  t('dinlenme: yazılan fark GERÇEKTE değişen kadar (h2 +3, kayıtsız h3 hiç yok), seçim ve geçmiş yazılır', J(planOku(D).fark) === '{"h1":6,"h2":3,"h4":6}' && planOku(D).sec === 'dinlenme' && J(planOku(D).gecmis) === '[{"hafta":4,"sec":"dinlenme"}]', J(planOku(D)));
  t('planSil: kondisyon geri alınır (76→70, 100→97, 8→2), plan boşalır, geçmiş satırı silinir', planSil(D, 'ben') === true && J([kv(D, 'h1'), kv(D, 'h2'), kv(D, 'h4')]) === '[70,97,2]' && planOku(D).sec === null && J(planOku(D).fark) === '{}' && planOku(D).gecmis.length === 0, J(planOku(D)));
  t('planSil: ikinci çağrı fazladan geri vermez; plan yoksa false', planSil(D, 'ben') === true && kv(D, 'h1') === 70 && planSil(mk(), 'ben') === false);

  const H = mk(); planSec(H, 'ben', 'hazirlik');
  t('hazırlık: herkesin kondisyonu −3 (70→67, 97→94), 2 → 0 (gerçekte yalnız −2), kayıtsız oyuncuya da bedel işlenir (100→97)', J(dur(H)) === '[67,94,97,0]' && J(planOku(H).fark) === '{"h1":-3,"h2":-3,"h3":-3,"h4":-2}', J([dur(H), planOku(H).fark]));
  planSil(H, 'ben');
  t('hazırlık geri alınınca tabandaki oyuncu gerçekte düştüğü kadar (2) geri kazanır, fazla vermez', J(dur(H)) === '[70,97,100,2]', J(dur(H)));

  const S = mk(); planSec(S, 'ben', 'dinlenme'); planSec(S, 'ben', 'hazirlik');
  t('seçimi değiştirmek üst üste binmez: dinlenme → hazırlık = tek bedel (70→67), geçmişte tek satır', kv(S, 'h1') === 67 && planOku(S).sec === 'hazirlik' && J(planOku(S).gecmis) === '[{"hafta":4,"sec":"hazirlik"}]', J([kv(S, 'h1'), planOku(S).gecmis]));
  const S2 = mk(); planSec(S2, 'ben', 'dinlenme'); planSec(S2, 'ben', 'dinlenme');
  t('aynı seçimi iki kez yapmak iki kez işlemez (dinlenme +6 bir kez: 76)', kv(S2, 'h1') === 76 && J(planOku(S2).fark) === '{"h1":6,"h2":3,"h4":6}');
  const V = mk(); planSec(V, 'ben', 'dinlenme'); const rv = planSec(V, 'ben', null);
  t('vazgeçmek (seçim yok) etkiyi geri alır, tamam döner, plan boş kalır', rv.tamam === true && kv(V, 'h1') === 70 && planOku(V).sec === null);
  const Y = mk(); planSec(Y, 'ben', 'dinlenme'); const ry = planSec(Y, 'ben', 'xyz');
  t('geçersiz seçim reddedilir ve mevcut planı bozmaz', ry.tamam === false && ry.sebep === 'Böyle bir antrenman yok.' && planOku(Y).sec === 'dinlenme' && kv(Y, 'h1') === 76);
  const K = mk(), rk = planSec(K, 'ben', 'dinlenme', { antrenman: { acik: false } });
  t('antrenman kuralı kapalıysa hiçbir şey değişmez (plan oluşmaz, kondisyon aynı)', rk.tamam === false && rk.sebep === 'Antrenman kapalı.' && K.haftaPlani === undefined && kv(K, 'h1') === 70 && kv(K, 'h2') === 97, J([rk, dur(K)]));

  /* ---- gelisim ---- */
  const G0 = mk(), rg0 = planSec(G0, 'ben', 'gelisim', undefined, []);
  t('gelişim: oyuncu seçilmeden reddedilir (Önce oyuncu seç), kondisyon dokunulmaz', rg0.tamam === false && rg0.sebep === 'Önce oyuncu seç.' && kv(G0, 'h1') === 70 && seanslar(G0, 'ben').length === 0);
  { const D = mk(); planSec(D, 'ben', 'dinlenme', undefined); const rd = planSec(D, 'ben', 'gelisim', undefined, []);
    t('gelişim oyuncusuz reddedilince o haftanın önceki kararı (dinlenme) ve kondisyonu KORUNUR', rd.tamam === false && planOku(D).sec === 'dinlenme' && kv(D, 'h1') === 76, J([rd, dur(D)])); }
  { const D = mk(); planSec(D, 'ben', 'dinlenme', undefined); const rd = planSec(D, 'ben', 'gelisim', undefined, [{ id: 'yokboyle', oz: 'hiz' }]);
    t('gelişim kadroda olmayan oyuncuyla reddedilince önceki karar (dinlenme) ve kondisyon KORUNUR', rd.tamam === false && planOku(D).sec === 'dinlenme' && kv(D, 'h1') === 76, J([rd, dur(D)])); }
  { const D = mk(); const r1 = planSec(D, 'ben', 'gelisim', undefined, [{ id: 'h1', oz: 'hiz' }]); const rd = planSec(D, 'ben', 'gelisim', undefined, [{ id: 'h2', oz: 'hiz' }, { id: 'h2', oz: 'hiz' }]);
    t('aynı oyuncu iki kez seçilip reddedilince önceki gelişim seansı (h1) KORUNUR', r1.tamam && rd.tamam === false && planOku(D).sec === 'gelisim' && seanslar(D, 'ben').map(s => s.oyuncuId).join() === 'h1', J([r1, rd, seanslar(D, 'ben')])); }
  const G = mk(), rg = planSec(G, 'ben', 'gelisim', undefined, [{ id: 'h1', oz: 'hiz' }, { id: 'h2', oz: 'xxx' }]);
  t('gelişim: iki oyuncu seans alır, her biri −6 (70→64, 97→91), plan gelişim', rg.tamam === true && seanslar(G, 'ben').length === 2 && kv(G, 'h1') === 64 && kv(G, 'h2') === 91 && planOku(G).sec === 'gelisim', J([dur(G), seanslar(G, 'ben').length]));
  const sg = id => seanslar(G, 'ben').find(q => q.oyuncuId === id);
  t('gelişim: tanımlı özellik seansa yazılır (hız), tanımsız özellik (xxx) yazılmaz', sg('h1').ozellik === 'hiz' && sg('h2').ozellik === undefined, J(seanslar(G, 'ben')));
  planSil(G, 'ben');
  t('gelişim geri alınınca seanslar silinir ve harcanan kondisyon iade edilir (70, 97)', seanslar(G, 'ben').length === 0 && kv(G, 'h1') === 70 && kv(G, 'h2') === 97 && planOku(G).sec === null, J([dur(G), seanslar(G, 'ben').length]));
  const G4 = mk(), rg4 = planSec(G4, 'ben', 'gelisim', undefined, [{ id: 'h1', oz: 'hiz' }, { id: 'h2', oz: 'hucum' }, { id: 'h3', oz: 'orta' }, { id: 'h4', oz: 'defans' }]);
  t('gelişim: haftalık hak 3, dördüncü oyuncuda reddedilir ve hepsi geri sarılır (kondisyon eski, seans 0, plan boş)', rg4.tamam === false && rg4.sebep === 'Bu haftanın antrenman hakkı doldu.' && seanslar(G4, 'ben').length === 0 && J([kv(G4, 'h1'), kv(G4, 'h2'), kv(G4, 'h4')]) === '[70,97,2]' && (planOku(G4) || { sec: null }).sec === null, J([rg4, dur(G4)]));   /* 22 Ara: geri alma öncesi hal = plan YOK (eskiden sec:null boş plan kalırdı) */
  const G5 = mk(), rg5 = planSec(G5, 'ben', 'gelisim', undefined, [{ id: 'h1', oz: 'hiz' }, { id: 'yok', oz: 'hiz' }]);
  t('gelişim: kadroda olmayan oyuncu bütün seçimi geri sarar (h1 seansı kalmaz)', rg5.tamam === false && rg5.sebep === 'Bu oyuncu kadronda değil.' && seanslar(G5, 'ben').length === 0 && kv(G5, 'h1') === 70, J([rg5, kv(G5, 'h1')]));
  const G6 = mk(); G6.antrenmanDefteri = { hafta: -1, seanslar: { r1: [{ oyuncuId: 'q1', tur: 'gelisim', kondisyonDusen: 0 }], ben: [{ oyuncuId: 'h3', tur: 'mevki', hedefMevki: 'OS', kondisyonDusen: 0 }] }, mevki: {}, birikim: {} };
  planSec(G6, 'ben', 'gelisim', undefined, [{ id: 'h1', oz: 'hiz' }]); planSil(G6, 'ben');
  t('planSil yalnız kendi takımının GELİŞİM seanslarını siler (rakip takım ve mevki çalışması kalır)', G6.antrenmanDefteri.seanslar.r1.length === 1 && G6.antrenmanDefteri.seanslar.ben.length === 1 && G6.antrenmanDefteri.seanslar.ben[0].tur === 'mevki' && kv(G6, 'h1') === 70, J(G6.antrenmanDefteri.seanslar));

  /* ---- hafta degisimi ---- */
  const W = mk(); planSec(W, 'ben', 'dinlenme'); W.oynananHafta = 5;
  t('yeni haftada plan sıfırdır (planOku null) ve eski haftanın kondisyonu geri alınmaz', planOku(W) === null && kv(W, 'h1') === 76);
  planSec(W, 'ben', 'hazirlik');
  t('yeni hafta kararı eskinin geçmişine eklenir (2 satır), kondisyon 76 → 73', J(planOku(W).gecmis) === '[{"hafta":4,"sec":"dinlenme"},{"hafta":5,"sec":"hazirlik"}]' && kv(W, 'h1') === 73, J(planOku(W).gecmis));
  planSil(W, 'ben');
  t('yeni haftanın planı geri alınınca yalnız o haftanın etkisi gider (73 → 76), eski hafta kaydı kalır', kv(W, 'h1') === 76 && J(planOku(W).gecmis) === '[{"hafta":4,"sec":"dinlenme"}]', J(planOku(W).gecmis));
  const W2 = mk(); planSec(W2, 'ben', 'dinlenme'); W2.sezon = '2031-32'; planSec(W2, 'ben', 'hazirlik');
  t('yeni sezonda eski sezonun geçmişi taşınmaz (tek satır)', J(planOku(W2).gecmis) === '[{"hafta":4,"sec":"hazirlik"}]', J(planOku(W2).gecmis));

  /* ---- planGucunuIsle ---- */
  const P = mk(); P.moralDefteri = { durumlar: { h1: { gucCarpani: 1.02 }, h2: {}, h4: { gucCarpani: 'x' }, q1: { gucCarpani: 1 } } };
  t('planGucunuIsle: plan yoksa 0 ve hiçbir şey değişmez', planGucunuIsle(P) === 0 && P.moralDefteri.durumlar.h1.gucCarpani === 1.02 && planGucunuIsle(null) === 0 && planGucunuIsle({}) === 0);
  planSec(P, 'ben', 'dinlenme');
  t('planGucunuIsle: yalnız hazırlık planında işler (dinlenmede 0)', planGucunuIsle(P) === 0 && P.moralDefteri.durumlar.h1.gucCarpani === 1.02);
  planSec(P, 'ben', 'hazirlik'); const n1 = planGucunuIsle(P), du = P.moralDefteri.durumlar;
  t('planGucunuIsle: hazırlıkta kendi kadrosunun gücü x1,03 (1,02 → 1,0506; kayıtsız 1 → 1,03; sayı olmayan 1 sayılır); kayıtsız oyuncu atlanır, rakip dokunulmaz, sayı 3', n1 === 3 && du.h1.gucCarpani === 1.0506 && du.h2.gucCarpani === 1.03 && du.h4.gucCarpani === 1.03 && du.q1.gucCarpani === 1 && du.h1.planGucIslendi === true && !du.q1.planGucIslendi && !du.h3, J([n1, du]));
  t('planGucunuIsle: aynı defter ikinci kez çarpılmaz (0 döner, değerler aynı)', planGucunuIsle(P) === 0 && du.h1.gucCarpani === 1.0506 && du.h2.gucCarpani === 1.03);
  const P2 = mk(); planSec(P2, 'ben', 'hazirlik');
  t('planGucunuIsle: moral defteri yoksa 0 (çökmez)', planGucunuIsle(P2) === 0);
  const P3 = mk(); P3.moralDefteri = { durumlar: { h1: { gucCarpani: 1 } } }; planSec(P3, 'ben', 'hazirlik'); P3.oynananHafta = 5;
  t('planGucunuIsle: hafta değişince eski plan işlemez (0)', planGucunuIsle(P3) === 0 && P3.moralDefteri.durumlar.h1.gucCarpani === 1);
  return s;
}
