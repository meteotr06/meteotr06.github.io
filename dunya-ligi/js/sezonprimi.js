 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { gucCarpani, moralAcikMi } from './moral.js?v=143066390915068';

export const VARSAYILAN_SEZON_PRIMI = {
  acik: true,
   
  hedefler: [
    { kod: 'ilkuc',    ad: 'İlk üç',      sira: 3, tutar: 1.714 },
    { kod: 'sampiyon', ad: 'Şampiyonluk', sira: 1, tutar: 3.43 },
  ],
  moralEtkisi: 6,         
  gucEtkisi: 0.03,        
  enCokMoral: 95,
};

export function sezonPrimiAyari(kurallar) {
  const a = Object.assign({}, VARSAYILAN_SEZON_PRIMI,
    (kurallar && kurallar.sezonPrimi) || {});
  if (kurallar && kurallar.ekonomi && kurallar.ekonomi.acik === false) a.acik = false;    
  return a;
}

export function hedefBul(kod, kurallar) {
  const a = sezonPrimiAyari(kurallar);
  return a.hedefler.find(h => h.kod === kod) || null;
}



export function sezonSozuVer(lig, takimId, hedefKod, kurallar) {
  const a = sezonPrimiAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Sezon primi kapalı.' };
   
  if (!moralAcikMi(kurallar)) return { tamam: false, sebep: 'Moral kapalı: sezon primi takımın gücünü moral üzerinden değiştirir, şu an etkisi olmaz. Söz verilemez.' };
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const h = hedefBul(hedefKod, kurallar);
  if (!h) return { tamam: false, sebep: 'Böyle bir hedef yok.' };

  lig.sezonPrimi = lig.sezonPrimi || { sozler: {}, gecmis: [] };
  if (lig.sezonPrimi.sozler[takimId]) {
    return { tamam: false, sebep: 'Bu sezon için zaten söz verdin.' };
  }
  

  const toplam = (lig.fikstur || []).length || 14;
  const sinir = Math.max(1, Math.floor(toplam / 4));
  if ((Number(lig.oynananHafta) || 0) >= sinir) {
    return { tamam: false,
      sebep: 'Sezon primi yalnız ilk ' + sinir + ' haftada söz verilir.' };
  }
  const kasa = Number(t.kasa) || 0;
  if (h.tutar > kasa) {
    return { tamam: false,
      sebep: 'Bloke edilecek tutar ' + String(h.tutar).replace('.', ',')
        + ', kasanda ' + kasa.toFixed(2).replace('.', ',') + ' var.' };
  }
  lig.sezonPrimi.sozler[takimId] = {
    hedef: h.kod, ad: h.ad, sira: h.sira, tutar: h.tutar,
    verildiHafta: Number(lig.oynananHafta) || 0,
  };
  return { tamam: true, soz: lig.sezonPrimi.sozler[takimId] };
}

 
export function blokeTutar(lig, takimId) {
  const s = ((lig || {}).sezonPrimi || {}).sozler || {};
  const v = s[takimId];
  return v ? (Number(v.tutar) || 0) : 0;
}

 
export function harcanabilirKasa(lig, takim) {
  return Math.round((((Number(takim && takim.kasa) || 0)
    - blokeTutar(lig, takim && takim.id)) * 1000)) / 1000;
}



export function sezonPriminiMoraleIsle(lig, kurallar) {
  const a = sezonPrimiAyari(kurallar);
  if (!a.acik || !lig || !lig.moralDefteri || !lig.moralDefteri.durumlar) {
    return { islenen: 0 };
  }
  const durumlar = lig.moralDefteri.durumlar;
  let islenen = 0;
  for (const t of lig.takimlar || []) {
    const soz = ((lig.sezonPrimi || {}).sozler || {})[t.id];
    if (!soz) continue;
    const gucEk = 1 + (Number(a.gucEtkisi) || 0);
    for (const o of t.kadro || []) {
      const d = o && durumlar[o.id];
      if (!d) continue;
      d.moral = Math.min(a.enCokMoral,
        (Number(d.moral) || 60) + (Number(a.moralEtkisi) || 0));
      

      d.sezonPrimGucEk = gucEk;
      const toplamEk = (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1);
      d.gucCarpani = Math.round(gucCarpani(d, kurallar) * toplamEk * 10000) / 10000;
      d.sezonPrimi = soz.hedef;
      islenen++;
    }
  }
  return { islenen };
}



export function sezonPriminiKapat(lig, kurallar, siraliTablo) {
  const a = sezonPrimiAyari(kurallar);
  if (!a.acik || !lig || !lig.sezonPrimi) return [];
  const sozler = lig.sezonPrimi.sozler || {};
  const sonuc = [];
  for (const t of lig.takimlar || []) {
    const soz = sozler[t.id];
    if (!soz) continue;
    const i = (siraliTablo || []).findIndex(x => x.id === t.id);
    const sira = i < 0 ? Infinity : i + 1;
    const tuttu = sira <= soz.sira;
    if (tuttu) {
      t.kasa = Math.round(((Number(t.kasa) || 0) - soz.tutar) * 1000) / 1000;
    }
    sonuc.push({ takim: t.id, ad: t.ad, hedef: soz.ad, sira,
      tuttu, odenen: tuttu ? soz.tutar : 0 });
    delete sozler[t.id];           
  }
  if (sonuc.length) {
    lig.sezonPrimi.gecmis = (lig.sezonPrimi.gecmis || [])
      .concat([{ sezon: lig.sezon, sonuc }]).slice(-10);
  }
  return sonuc;
}

 
export function sezonPrimiDokumu(lig, takimId, kurallar) {
  const a = sezonPrimiAyari(kurallar);
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return null;
  const toplam = (lig.fikstur || []).length || 14;
  const sinir = Math.max(1, Math.floor(toplam / 4));
  const mAcik = moralAcikMi(kurallar);    
  return {
    acik: a.acik && mAcik,
    moralKapali: !!a.acik && !mAcik,
    soz: ((lig.sezonPrimi || {}).sozler || {})[takimId] || null,
    kasa: Number(t.kasa) || 0,
    bloke: blokeTutar(lig, takimId),
    harcanabilir: harcanabilirKasa(lig, t),
    sozSiniri: sinir,
    sozVerilebilir: (Number(lig.oynananHafta) || 0) < sinir,
    hedefler: a.hedefler.map(h => Object.assign({}, h,
      { kasayaSigar: h.tutar <= (Number(t.kasa) || 0) })),
  };
}




export function sezonPrimiSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

  const oyuncu = i => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 25,
    reyting: 70, hucum: 60, orta: 70, defans: 55, kaleci: 10, hiz: 64, deger: 5 });
  const yeni = (kasa, hafta) => ({
    sezon: '2026-27', oynananHafta: hafta || 0,
    fikstur: Array.from({ length: 14 }, (_, i) => ({ hafta: i + 1 })),
    takimlar: [{ id: 'ben', ad: 'Benim', kasa,
      kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i)) }],
    moralDefteri: { durumlar: {} },
  });
  ok('Ö-7q: ekonomi kapaliyken sezon primi de kapali (para hic islemez)', sezonPrimiAyari({ ekonomi: { acik: false } }).acik === false && sezonPrimiAyari({ ekonomi: { acik: true } }).acik !== false && sezonPrimiAyari({}).acik !== false);

   
  ok('ilk üç primi bir lig sırası (1,714)',
    hedefBul('ilkuc', ku).tutar === 1.714);
  ok('şampiyonluk primi iki sıra (3,43)',
    hedefBul('sampiyon', ku).tutar === 3.43);

   
  const lig = yeni(20, 0);
  const r = sezonSozuVer(lig, 'ben', 'sampiyon', ku);
  ok('söz verildi', r.tamam, r.sebep || '');
  ok('tutar bloke edildi', blokeTutar(lig, 'ben') === 3.43,
    blokeTutar(lig, 'ben') + '');
  ok('kasa DEĞİŞMEDİ (bloke, harcama değil)', lig.takimlar[0].kasa === 20);
  ok('harcanabilir kasa düştü',
    harcanabilirKasa(lig, lig.takimlar[0]) === 16.57,
    harcanabilirKasa(lig, lig.takimlar[0]) + '');

   
  ok('ikinci söz reddedilir',
    !sezonSozuVer(lig, 'ben', 'ilkuc', ku).tamam);

   
  const gec = yeni(20, 7);
  const r2 = sezonSozuVer(gec, 'ben', 'sampiyon', ku);
  ok('geç kalınca söz verilemez', !r2.tamam && /ilk 3 haftada/.test(r2.sebep || ''),
    r2.sebep || '');

   
  const fakir = yeni(1, 0);
  ok('kasa yetmezse söz verilemez',
    !sezonSozuVer(fakir, 'ben', 'sampiyon', ku).tamam);

   
  const a = yeni(20, 14);
  a.oynananHafta = 0; sezonSozuVer(a, 'ben', 'sampiyon', ku); a.oynananHafta = 14;
  const k1 = sezonPriminiKapat(a, ku, [{ id: 'ben' }, { id: 'r0' }]);
  ok('şampiyon olunca ödenir', k1[0] && k1[0].tuttu && k1[0].odenen === 3.43,
    JSON.stringify(k1[0] || {}));
  ok('kasa ödeme kadar düştü', a.takimlar[0].kasa === 16.57,
    a.takimlar[0].kasa + '');
  ok('blokaj çözüldü', blokeTutar(a, 'ben') === 0);

   
  const b = yeni(20, 0);
  sezonSozuVer(b, 'ben', 'sampiyon', ku); b.oynananHafta = 14;
  const k2 = sezonPriminiKapat(b, ku, [{ id: 'r0' }, { id: 'ben' }]);
  ok('şampiyon olamayınca ödenmez', k2[0] && !k2[0].tuttu && k2[0].odenen === 0,
    JSON.stringify(k2[0] || {}));
  ok('kasa değişmedi', b.takimlar[0].kasa === 20, b.takimlar[0].kasa + '');
  ok('blokaj yine çözüldü', blokeTutar(b, 'ben') === 0);

   
  const c = yeni(20, 0);
  sezonSozuVer(c, 'ben', 'ilkuc', ku); c.oynananHafta = 14;
  const k3 = sezonPriminiKapat(c, ku, [{ id: 'x' }, { id: 'y' }, { id: 'ben' }]);
  ok('ilk üç hedefi 3. sırada tutar', k3[0] && k3[0].tuttu, JSON.stringify(k3[0] || {}));

   
  const m = yeni(20, 0);
  m.takimlar[0].kadro.forEach(o => { m.moralDefteri.durumlar[o.id] =
    { id: o.id, moral: 60, form: 50, gucCarpani: 1 }; });
  sezonSozuVer(m, 'ben', 'sampiyon', ku);
  const once = m.moralDefteri.durumlar.p0.moral;
  sezonPriminiMoraleIsle(m, ku);
  ok('moral yükseldi', m.moralDefteri.durumlar.p0.moral > once,
    once + ' → ' + m.moralDefteri.durumlar.p0.moral);
  ok('güç çarpanı yükseldi', m.moralDefteri.durumlar.p0.gucCarpani > 1,
    m.moralDefteri.durumlar.p0.gucCarpani + '');

  

  { const kk = Object.assign({}, ku, { moral: Object.assign({}, ku.moral || {}, { acik: false }) });
    const L0 = yeni(20, 0); delete L0.moralDefteri;
    const sv = sezonSozuVer(L0, 'ben', 'sampiyon', kk), dk = sezonPrimiDokumu(L0, 'ben', kk);
    ok('0c: moral kapaliyken sezon primi sozu verilmez, para bloke olmaz', !sv.tamam && /[Mm]oral kapalı/.test(sv.sebep || '') && blokeTutar(L0, 'ben') === 0, JSON.stringify({ sv, bloke: blokeTutar(L0, 'ben') }));
    ok('0c: moral kapaliyken dokum kapali ve moralKapali der', !!dk && dk.acik === false && dk.moralKapali === true, JSON.stringify(dk && { acik: dk.acik, mk: dk.moralKapali }));
    const L1 = yeni(20, 0), sv1 = sezonSozuVer(L1, 'ben', 'sampiyon', ku);
    ok('0c (degismeyen): moral acikken sezon sozu verilir', sv1.tamam, sv1.sebep || ''); }

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}
