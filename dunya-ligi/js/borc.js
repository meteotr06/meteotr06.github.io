 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { haftalikMaas, serbestSatisFiyati, fiyat } from './ekonomi.js?v=143066390915068';
import { tdMaasi } from './teknikdirektor.js?v=143066390915068';
import { mevkiGrubu } from './veri.js?v=143066390915068';

export const VARSAYILAN_BORC = {
  acik: true,
  kademe2Hafta: 4,           
  kademe3Hafta: 8,           
  sureHafta: 2,              
  zorlaSatisCarpani: null,   
};

export function borcAyari(kurallar) {
  const a = Object.assign({}, VARSAYILAN_BORC, (kurallar && kurallar.borc) || {});
  if (kurallar && kurallar.ekonomi && kurallar.ekonomi.acik === false) a.acik = false;    
  return a;
}

 
export function haftalikGider(takim, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || {};
  return Math.round((haftalikMaas(takim.kadro, e) + tdMaasi(takim)) * 1000) / 1000;
}



export function borcDurumu(takim, kurallar, gecenHafta) {
  const a = borcAyari(kurallar);
  const kasa = Number(takim && takim.kasa) || 0;
  const gider = haftalikGider(takim || {}, kurallar);
  const esik2 = -(a.kademe2Hafta * gider);
  const esik3 = -(a.kademe3Hafta * gider);
  const y = x => Math.round(x * 1000) / 1000;
   
  const tr = x => String(y(x)).replace('.', ',');

  if (!a.acik || kasa >= 0) {
    return { kademe: 0, kasa: y(kasa), gider, esik2: y(esik2), esik3: y(esik3),
      toplanacak: 0, ad: 'Kasa açık değil', aciklama: '' };
  }
  if (kasa > esik2) {
    return { kademe: 1, kasa: y(kasa), gider, esik2: y(esik2), esik3: y(esik3),
      toplanacak: y(-kasa), ad: 'Kasa açığı',
      aciklama: 'Nakitle oyuncu alamazsın. Kasayı sıfıra çıkarmak için '
        + tr(-kasa) + ' toplaman gerekiyor.' };
  }
  if (kasa > esik3) {
    return { kademe: 2, kasa: y(kasa), gider, esik2: y(esik2), esik3: y(esik3),
      toplanacak: y(esik2 - kasa), ad: 'Transfer kilidi',
      aciklama: 'Transfer ve draft kapandı. Kilidi açmak için '
        + tr(esik2 - kasa) + ' toplaman gerekiyor.' };
  }
  return { kademe: 3, kasa: y(kasa), gider, esik2: y(esik2), esik3: y(esik3),
    toplanacak: y(esik3 - kasa), ad: 'Zorunlu satış riski',
    aciklama: Math.max(1, (Number(a.sureHafta) || 0) - (Number(gecenHafta) || 0)) + ' hafta süren var. Düzelmezse en pahalı oyuncun '
      + 'düşük fiyata satılır. Riski kaldırmak için '
      + tr(esik3 - kasa) + ' toplaman gerekiyor.' };
}

 
export function nakitAlabilirMi(takim, kurallar) {
  return borcDurumu(takim, kurallar).kademe === 0;
}

 
export function transferAcikMi(takim, kurallar) {
  return borcDurumu(takim, kurallar).kademe < 2;
}



export function borcHaftasiniIsle(lig, kurallar) {
  const a = borcAyari(kurallar);
  if (!a.acik || !lig) return { olaylar: [] };
  const e = (kurallar && kurallar.ekonomi) || {};
  lig.borcDefteri = lig.borcDefteri || { sayac: {}, gecmis: [] };
  const d = lig.borcDefteri;
  const hafta = Number(lig.oynananHafta) || 0;
  const olaylar = [];

  for (const t of lig.takimlar || []) {
    const durum = borcDurumu(t, kurallar);
    if (durum.kademe < 3) {
      if (d.sayac[t.id]) { delete d.sayac[t.id]; }    
      if (durum.kademe > 0) {
        olaylar.push({ takim: t.id, ad: t.ad, kademe: durum.kademe,
          durum: durum.ad, toplanacak: durum.toplanacak });
      }
      continue;
    }
     
    d.sayac[t.id] = (d.sayac[t.id] || 0) + 1;
    const kalan = Math.max(0, (Number(a.sureHafta) || 0) - d.sayac[t.id]);
    if (kalan > 0) {
      olaylar.push({ takim: t.id, ad: t.ad, kademe: 3, durum: durum.ad,
        toplanacak: durum.toplanacak, kalanHafta: kalan });
      continue;
    }
    

    let satilan = [];
    let guvenlik = 0;
    while (borcDurumu(t, kurallar).kademe >= 3 && (t.kadro || []).filter(x => !x.altyapi).length > 11
           && guvenlik++ < 10) {
      const sirali = (t.kadro || []).filter(x => !x.altyapi)    
        .sort((x, y) => serbestSatisFiyati(y, e) - serbestSatisFiyati(x, e));
      

      const enAzKl = Math.max(1, Number(((kurallar || {}).kadro || {}).enAzKaleci) || 1), say = g => t.kadro.filter(x => !x.altyapi && mevkiGrubu(x.mevki) === g).length;
      const asgari = { KL: enAzKl, DEF: 3, OS: 2, FOR: 1 };
      const o = sirali.find(x => { const g = mevkiGrubu(x.mevki); return !(g in asgari) || say(g) > asgari[g]; });
      if (!o) break;
      

      const zc = Number(a.zorlaSatisCarpani);
      const tutar = (a.zorlaSatisCarpani !== null && a.zorlaSatisCarpani !== undefined && Number.isFinite(zc))
        ? Math.round(fiyat(o, e) * zc * 100) / 100 : serbestSatisFiyati(o, e);
      t.kadro = t.kadro.filter(x => x.id !== o.id);
      if (Array.isArray(t.sabitOnbir)) t.sabitOnbir = t.sabitOnbir.filter(x => x && x.id !== o.id);    
      t.kasa = Math.round(((Number(t.kasa) || 0) + tutar) * 1000) / 1000;
      satilan.push({ id: o.id, ad: o.ad, reyting: o.reyting, tutar });
    }
    d.sayac[t.id] = 0;
    olaylar.push({ takim: t.id, ad: t.ad, kademe: 3, durum: 'Zorunlu satış',
      zorlaSatilan: satilan, yeniKasa: t.kasa });
  }

  if (olaylar.length) {
    d.gecmis = (d.gecmis || []).concat([{ hafta, olaylar }]).slice(-30);
  }
  return { olaylar };
}




export function borcSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

  const oyuncu = (i, rey) => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 26,
    reyting: rey || 70, hucum: 60, orta: 70, defans: 55, kaleci: 10,
    hiz: 64, deger: 5 });
  const takimYap = (kasa) => ({ id: 'ben', ad: 'Benim', kasa,
    kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i, 68 + (i % 8))) });

  const t0 = takimYap(10);
  const gider = haftalikGider(t0, ku);
  ok('haftalık gider hesaplandı', gider > 0, gider + '');

   
  ok('kasa artıdayken kademe 0', borcDurumu(takimYap(10), ku).kademe === 0);
  ok('kasa eksideyken kademe 1', borcDurumu(takimYap(-0.5), ku).kademe === 1);
  ok('4 haftalık giderin altında kademe 2',
    borcDurumu(takimYap(-(gider * 5)), ku).kademe === 2,
    borcDurumu(takimYap(-(gider * 5)), ku).kademe + '');
  ok('8 haftalık giderin altında kademe 3',
    borcDurumu(takimYap(-(gider * 9)), ku).kademe === 3);

   
  const d1 = borcDurumu(takimYap(-1), ku);
  ok('eşik 2 = 4 × haftalık gider',
    Math.abs(d1.esik2 + gider * 4) < 0.002, d1.esik2 + '');
  ok('eşik 3 = 8 × haftalık gider',
    Math.abs(d1.esik3 + gider * 8) < 0.002, d1.esik3 + '');

   
  

  const azAcik = -(gider * 0.5);
  const d1k = borcDurumu(takimYap(azAcik), ku);
  ok('kademe 1 kaç birim toplanacağını söylüyor',
    d1k.kademe === 1 && Math.abs(d1k.toplanacak + azAcik) < 0.002,
    'kademe ' + d1k.kademe + ' · ' + d1k.toplanacak);
  ok('kademe 2 kilidi açacak tutarı söylüyor',
    borcDurumu(takimYap(-(gider * 5)), ku).toplanacak > 0);

   
  ok('kademe 1 nakit alımı kapatır', !nakitAlabilirMi(takimYap(-1), ku));
  ok('kademe 1 transferi KAPATMAZ', transferAcikMi(takimYap(-1), ku));
  ok('kademe 2 transferi kapatır', !transferAcikMi(takimYap(-(gider * 5)), ku));

   
  const lig = { oynananHafta: 1, takimlar: [takimYap(-(gider * 9))] };
  const r1 = borcHaftasiniIsle(lig, ku);
  ok('kademe 3 ilk hafta SATMAZ, süre verir',
    r1.olaylar[0] && r1.olaylar[0].kalanHafta === 1 && !r1.olaylar[0].zorlaSatilan,
    JSON.stringify(r1.olaylar[0] || {}).slice(0, 120));
  const kadroOnce = lig.takimlar[0].kadro.length;
  lig.oynananHafta = 2;
  const r2 = borcHaftasiniIsle(lig, ku);
  ok('süre dolunca zorunlu satış yapılır',
    r2.olaylar[0] && Array.isArray(r2.olaylar[0].zorlaSatilan)
      && r2.olaylar[0].zorlaSatilan.length > 0,
    JSON.stringify((r2.olaylar[0] || {}).zorlaSatilan || []).slice(0, 120));
  ok('kadro küçüldü', lig.takimlar[0].kadro.length < kadroOnce,
    kadroOnce + ' → ' + lig.takimlar[0].kadro.length);
  ok('kadro 11 kişinin altına İNMEDİ', lig.takimlar[0].kadro.length >= 11,
    lig.takimlar[0].kadro.length + '');
  ok('en pahalı oyuncu satıldı',
    (r2.olaylar[0].zorlaSatilan[0] || {}).reyting === 75,
    JSON.stringify(r2.olaylar[0].zorlaSatilan[0] || {}));

   
  const lig2 = { oynananHafta: 1, takimlar: [takimYap(-(gider * 9))] };
  borcHaftasiniIsle(lig2, ku);
  lig2.takimlar[0].kasa = 5;                        
  lig2.oynananHafta = 2;
  borcHaftasiniIsle(lig2, ku);
  ok('kademe 3ten çıkınca sayaç sıfırlanır',
    !lig2.borcDefteri.sayac.ben, JSON.stringify(lig2.borcDefteri.sayac));

   
  const lig3 = { oynananHafta: 1, takimlar: [takimYap(20)] };
  ok('kasa artıdayken olay yok', borcHaftasiniIsle(lig3, ku).olaylar.length === 0);

   
  const zorla = c => { const t = takimYap(-(gider * 12)); const L = { oynananHafta: 10, takimlar: [t] };
    const kk = Object.assign({}, ku, { borc: Object.assign({}, (ku || {}).borc || {}, { zorlaSatisCarpani: c, sureHafta: 0 }) });
    borcHaftasiniIsle(L, kk); return { kasaSonra: t.kasa, kadro: t.kadro.length }; };
  const z7 = zorla(0.7), z3 = zorla(0.3);
  ok('E-2: zorla satis carpani okunuyor (0,30 ile kasaya giren 0,70 dekinden az; satis oldu)', z7.kasaSonra > z3.kasaSonra && z7.kadro < 15, z7.kasaSonra + ' / ' + z3.kasaSonra + ' kadro ' + z7.kadro);

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}
