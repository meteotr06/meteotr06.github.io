/* AÇIK ARTIRMA — yerel motor (16 Ara 2026). Kullanıcı isteği: "çevrimiçi + transfer + AÇIK ARTIRMA" (#61, 211, 234).
   Kurallar kaynaklı (ARASTIRMA-ARAYUZ-14ARA/S3-TRANSFER-ACIK-ARTIRMA-15ARA.md, sayfalar açılarak okundu):
   - Sayaç 30 sn (ESPN 30, Yahoo 20, Ottoneu 15).
   - Son 10 sn içinde gelen teklif sayacı 10 sn'ye çeker; 10 sn'den fazla kala gelen dokunmaz (ESPN, Yahoo, Sleeper üçü de aynı).
   - Azami teklif = kalan kasa − (boş kadro yeri × asgari tutar) (Yahoo): oyuncu kadrosunu dolduramayacak kadar harcayamaz.
   - Satıcıdan %5 kesinti (FUT Transfer Market).
   - Yapay kulüpler vekil teklif verir: gizli tavanına kadar her seferinde asgari artışla (Drafty "Auto Bid").
   ÖNERİ (kaynaksız, bizim seçimimiz): asgari artış = max(0,1 milyon, fiyatın %5'i); tutarlar 0,1 milyon adımla.
   Saf modül: zaman dışarıdan verilir (saniye), rastgelelik tohumdan; aynı girdi aynı sonucu verir. Kasa/kadro işlemi burada YAPILMAZ. */
import { tohumla, uretec } from './simulasyon.js?v=1797972897';

export const ARTIRMA = Object.freeze({ sure: 30, uzatma: 10, artisOran: 0.05, artisEnAz: 0.1, vergi: 0.05, yerAsgari: 0.1 });
const yuv = x => Math.round(x * 10) / 10;

export const asgariArtis = (tutar, A = ARTIRMA) => Math.max(A.artisEnAz, yuv(tutar * A.artisOran));
export const azamiTeklif = (kasa, bosYer, A = ARTIRMA) => Math.max(0, yuv((Number(kasa) || 0) - Math.max(0, bosYer | 0) * A.yerAsgari));
export const sonrakiEnAz = (a, A = ARTIRMA) => (a.lider ? yuv(a.fiyat + asgariArtis(a.fiyat, A)) : a.acilis);

export function artirmaAc({ oyuncuId, satici = null, acilis = 0, zaman = 0 }, A = ARTIRMA) {
  return { oyuncuId, satici, acilis: Math.max(A.artisEnAz, yuv(Number(acilis) || 0)), teklifler: [], lider: null, fiyat: null, bitis: zaman + A.sure, kapali: false, sonuc: null };
}

export function teklifVer(a, { kulup, tutar, zaman, azami = null }, A = ARTIRMA) {
  if (a.kapali || zaman >= a.bitis) return { tamam: false, sebep: 'Açık artırma bitti.' };
  if (kulup === a.satici) return { tamam: false, sebep: 'Kendi oyuncuna teklif veremezsin.' };
  if (kulup === a.lider) return { tamam: false, sebep: 'En yüksek teklif zaten senin.' };
  const t = yuv(Number(tutar)), en = sonrakiEnAz(a, A);
  if (!(t >= en)) return { tamam: false, sebep: `Teklif en az ${en} olmalı.`, enAz: en };
  if (azami != null && t > azami) return { tamam: false, sebep: `Kasan en çok ${azami} vermeye yetiyor (kadroyu doldurmak için pay bırakılır).`, azami };
  a.teklifler.push({ kulup, tutar: t, zaman }); a.lider = kulup; a.fiyat = t;
  if (a.bitis - zaman < A.uzatma) a.bitis = zaman + A.uzatma;
  return { tamam: true, bitis: a.bitis };
}

export function kapat(a, zaman, A = ARTIRMA) {
  if (a.kapali) return a.sonuc;
  if (zaman < a.bitis) return null;
  a.kapali = true;
  a.sonuc = a.lider ? { kazanan: a.lider, fiyat: a.fiyat, saticiyaGecen: yuv(a.fiyat * (1 - A.vergi)), teklifSayisi: a.teklifler.length } : { kazanan: null, fiyat: null, saticiyaGecen: 0, teklifSayisi: 0 };
  return a.sonuc;
}

/* yapay kulübün gizli tavanı: değer × [0,75 … 1,25) × ihtiyaç; tohum + kulüp + oyuncudan, aynı girdi aynı tavan */
export function yapayTavan(deger, kulupId, oyuncuId, tohum, ihtiyac = 1) {
  const r = uretec(tohumla(['artirma', tohum, kulupId, oyuncuId].join('|')));
  return yuv((Number(deger) || 0) * (0.75 + 0.5 * r()) * ihtiyac);
}

/* bir yapay tur: lider olmayan, sonraki asgari tutarı tavanına ve kasasına sığan kulüplerden tavanı en yüksek olan teklif verir */
export function yapayTur(a, rakipler, zaman, A = ARTIRMA) {
  const en = sonrakiEnAz(a, A);
  const aday = rakipler.filter(r => r.kulup !== a.lider && r.kulup !== a.satici && en <= Math.min(r.tavan, r.azami ?? Infinity))
    .sort((x, y) => y.tavan - x.tavan || (x.kulup < y.kulup ? -1 : 1))[0];
  if (!aday) return null;
  return teklifVer(a, { kulup: aday.kulup, tutar: en, zaman, azami: aday.azami ?? null }, A).tamam ? aday.kulup : null;
}

/* kullanıcı katılmıyorsa: yapay turlar biter, sayaç dolar, kapanır. Her tur 1 sn sayılır (sonlu: her teklif fiyatı ≥0,1 artırır) */
export function yapayCoz(a, rakipler, zaman = 0, A = ARTIRMA) {
  let z = zaman;
  while (!a.kapali && yapayTur(a, rakipler, z, A)) z += 1;
  return kapat(a, Math.max(z, a.bitis), A);
}

export function artirmaSinamasi() {
  const s = [], bak = (ad, a, b, not = '') => s.push({ ad, gecti: JSON.stringify(a) === JSON.stringify(b), bekleme: b, gercek: a, not });
  let a = artirmaAc({ oyuncuId: 'p1', satici: 's', acilis: 2, zaman: 0 });
  bak('açılışın altı reddedilir', teklifVer(a, { kulup: 'b', tutar: 1.9, zaman: 1 }).tamam, false);
  bak('açılış kabul', teklifVer(a, { kulup: 'b', tutar: 2, zaman: 1 }).tamam, true);
  bak('asgari artış: 2 -> en az 2,1', sonrakiEnAz(a), 2.1);
  bak('lider kendini geçemez', teklifVer(a, { kulup: 'b', tutar: 3, zaman: 2 }).tamam, false);
  bak('satıcı teklif veremez', teklifVer(a, { kulup: 's', tutar: 3, zaman: 2 }).tamam, false);
  bak('10 sn den fazla kala sayaç değişmez', teklifVer(a, { kulup: 'c', tutar: 2.1, zaman: 5 }).bitis, 30);
  bak('son 10 sn: sayaç 10 sn ye çeker', teklifVer(a, { kulup: 'b', tutar: 2.3, zaman: 25 }).bitis, 35);
  bak('%5 artış: 40 -> 42', asgariArtis(40), 2);
  bak('azami = kasa - boş yer x 0,1', azamiTeklif(10, 3), 9.7);
  bak('azamiyi aşan reddedilir', teklifVer(a, { kulup: 'c', tutar: 9.8, zaman: 26, azami: 9.7 }).tamam, false);
  bak('bitmeden kapanmaz', kapat(a, 34), null);
  bak('bitişte teklif reddedilir', teklifVer(a, { kulup: 'c', tutar: 5, zaman: 35 }).tamam, false);
  bak('kazanan ve satıcıya geçen (%5 kesinti)', kapat(a, 35), { kazanan: 'b', fiyat: 2.3, saticiyaGecen: 2.2, teklifSayisi: 3 });
  const R = [{ kulup: 'x', tavan: 5 }, { kulup: 'y', tavan: 8 }, { kulup: 'z', tavan: 12 }];
  const v = artirmaAc({ oyuncuId: 'p2', acilis: 1 }), r = yapayCoz(v, R, 0);
  bak('vekil: en yüksek tavan kazanır', r.kazanan, 'z');
  bak('vekil: fiyat ikinci tavanı geçer, bir artış payını geçmez', r.fiyat > 8 - asgariArtis(8) && r.fiyat <= 8 + asgariArtis(8), true, String(r.fiyat));
  const w = artirmaAc({ oyuncuId: 'p3', acilis: 1 });
  bak('kasa tavanı kısıtlar', yapayCoz(w, [{ kulup: 'x', tavan: 20, azami: 3 }, { kulup: 'y', tavan: 6 }], 0).kazanan, 'y');
  bak('teklif yoksa satılmaz', yapayCoz(artirmaAc({ oyuncuId: 'p4', acilis: 9 }), R.slice(0, 2), 0).kazanan, null);
  bak('tavan tohumdan: aynı girdi aynı', yapayTavan(10, 'k', 'p', 't1'), yapayTavan(10, 'k', 'p', 't1'));
  bak('tavan tohumdan: başka tohum başka', yapayTavan(10, 'k', 'p', 't1') !== yapayTavan(10, 'k', 'p', 't2'), true);
  const tv = Array.from({ length: 400 }, (_, i) => yapayTavan(10, 'k' + i, 'p', 't'));
  bak('tavan aralığı 7,5 … 12,5', Math.min(...tv) >= 7.5 && Math.max(...tv) <= 12.5, true, `${Math.min(...tv)} … ${Math.max(...tv)}`);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
