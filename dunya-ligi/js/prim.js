 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { haftalikMaas, paraTam } from './ekonomi.js?v=143066390915068';
import { gucCarpani, moralAcikMi } from './moral.js?v=143066390915068';
const MORAL_KAPALI = 'Moral kapalı: prim takımın gücünü moral üzerinden değiştirir, şu an etkisi olmaz. Söz verilemez.';
import { harcanabilirKasa } from './sezonprimi.js?v=143066390915068';

export const VARSAYILAN_PRIM = {
  acik: true,
  

  

  kademeler: [
    { kod: 'yok',    ad: 'Prim yok',    oran: 0.00 },
    { kod: 'dusuk',  ad: 'Düşük prim',  oran: 0.30 },
    { kod: 'orta',   ad: 'Orta prim',   oran: 0.70 },
    { kod: 'yuksek', ad: 'Yüksek prim', oran: 1.20 },
  ],
  beraberlikPayi: 1 / 3,      
  

  maglubiyetPayi: 1 / 3,
  

  primGucEtkisi: 0.05,
  

  primMoralEtkisi: 8,
  enCokMoral: 95,
};

export function primAyari(kurallar) {
  const k = (kurallar && kurallar.prim) || {};
  const a = Object.assign({}, VARSAYILAN_PRIM, k);
  if (kurallar && kurallar.ekonomi && kurallar.ekonomi.acik === false) a.acik = false;    
  return a;
}

 
export function kademeOrani(kod, kurallar) {
  const a = primAyari(kurallar);
  const k = a.kademeler.find(x => x.kod === kod);
  return k ? Number(k.oran) || 0 : 0;
}



export function primSozVer(lig, takimId, kademeKod, kurallar) {
  const a = primAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Prim kapalı.' };
  if (!moralAcikMi(kurallar)) return { tamam: false, sebep: MORAL_KAPALI };    
  if (!lig || !Array.isArray(lig.takimlar)) return { tamam: false, sebep: 'Lig yok.' };
  const t = lig.takimlar.find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const oran = kademeOrani(kademeKod, kurallar);
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const tutar = Math.round(maas * oran * 1000) / 1000;

  

  const kasa = harcanabilirKasa(lig, t);    
  if (oran > 0 && tutar > kasa) {
    return { tamam: false, oran, tahminiTutar: tutar,
       
      sebep: 'Harcanabilir paran ' + paraTam(kasa, (kurallar || {}).ekonomi) + ', bu prim kazanırsan '
        + paraTam(tutar, (kurallar || {}).ekonomi) + ' tutar. Söz veremezsin.' };
  }

  lig.primDefteri = lig.primDefteri || { sozler: {}, gecmis: [] };
  const hafta = (Number(lig.oynananHafta) || 0) + 1;    
  lig.primDefteri.sozler[takimId] = { hafta, kademe: kademeKod, oran };
  return { tamam: true, oran, tahminiTutar: tutar, hafta };
}

 
export function primSozu(lig, takimId) {
  const d = (lig || {}).primDefteri;
  if (!d || !d.sozler) return null;
  const s = d.sozler[takimId];
  if (!s) return null;
  const hafta = (Number(lig.oynananHafta) || 0) + 1;
  return s.hafta === hafta ? s : null;        
}



export function primiMoraleIsle(lig, kurallar) {
  const a = primAyari(kurallar);
  const bos = { islenen: 0, takim: 0, ayrinti: [] };
  if (!a.acik || !lig || !lig.moralDefteri || !lig.moralDefteri.durumlar) return bos;

  const durumlar = lig.moralDefteri.durumlar;
  let islenen = 0, takimSayisi = 0;
  const ayrinti = [];
  for (const t of lig.takimlar || []) {
    const s = primSozu(lig, t.id);
    if (!s || !(s.oran > 0)) continue;
    takimSayisi++;
    

    const enYuksekKademe = (a.kademeler || [])
      .reduce((en, k) => Math.max(en, Number(k && k.oran) || 0), 0) || 0.5;
    const moralEk = a.primMoralEtkisi * (s.oran / enYuksekKademe);
    const gucEk = 1 + a.primGucEtkisi * (s.oran / enYuksekKademe);
    let n = 0;
    for (const o of t.kadro || []) {
      const d = o && durumlar[o.id];
      if (!d) continue;
      d.moral = Math.min(a.enCokMoral, (Number(d.moral) || 60) + moralEk);
      

      

      d.primGucEk = gucEk;
      const taban = gucCarpani(d, kurallar);
      const toplamEk = (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1);
      d.gucCarpani = Math.round(taban * toplamEk * 10000) / 10000;
      d.primKademe = s.kademe;
      n++; islenen++;
    }
    ayrinti.push({ takim: t.id, kademe: s.kademe, oyuncu: n,
      moralEk: Math.round(moralEk * 10) / 10,
      gucEk: Math.round((gucEk - 1) * 10000) / 100 + '%' });
  }
  return { islenen, takim: takimSayisi, ayrinti };
}



export function primiOde(lig, kurallar, haftaSonuclari) {
  const a = primAyari(kurallar);
  if (!a.acik || !lig || !moralAcikMi(kurallar)) return [];    
  const d = lig.primDefteri;
  if (!d || !d.sozler) return [];
  const ek = (kurallar && kurallar.ekonomi) || {};
  const hafta = Number(lig.oynananHafta) || 0;    
  const odenen = [];

  for (const t of lig.takimlar || []) {
    const s = d.sozler[t.id];
    if (!s || s.hafta !== hafta || !(s.oran > 0)) continue;
    let sonuc = null;
    for (const m of (haftaSonuclari || [])) {
      if (m.ev === t.id) sonuc = m.evGol > m.depGol ? 'G' : (m.evGol < m.depGol ? 'M' : 'B');
      else if (m.dep === t.id) sonuc = m.depGol > m.evGol ? 'G' : (m.depGol < m.evGol ? 'M' : 'B');
    }
    if (!sonuc) continue;
    const pay = sonuc === 'G' ? 1
      : (sonuc === 'B' ? (Number(a.beraberlikPayi) || 0)
        : (Number(a.maglubiyetPayi) || 0));
    if (pay <= 0) {
      odenen.push({ takim: t.id, ad: t.ad, kademe: s.kademe, sonuc, tutar: 0, kasa: t.kasa });
      continue;
    }
    const tutar = Math.round(haftalikMaas(t.kadro, ek) * s.oran * pay * 1000) / 1000;
    t.kasa = Math.round(((Number(t.kasa) || 0) - tutar) * 1000) / 1000;
    odenen.push({ takim: t.id, ad: t.ad, kademe: s.kademe, sonuc, tutar, kasa: t.kasa });
  }

  if (odenen.length) {
    d.gecmis = (d.gecmis || []).concat([{ hafta, odenen }]).slice(-30);
  }
   
  for (const o of odenen) delete d.sozler[o.takim];
  return odenen;
}

 
export function primDokumu(lig, takimId, kurallar) {
  const a = primAyari(kurallar);
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return null;
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const soz = primSozu(lig, takimId);
  

  const enYuksek = (a.kademeler || [])
    .reduce((en, k) => Math.max(en, Number(k && k.oran) || 0), 0) || 0.5;
  const mAcik = moralAcikMi(kurallar);    
  return {
    acik: a.acik && mAcik,
    moralKapali: !!a.acik && !mAcik,
    haftalikMaas: Math.round(maas * 1000) / 1000,
    kasa: Number(t.kasa) || 0,
    soz,
    kademeler: a.kademeler.map(k => ({
      kod: k.kod, ad: k.ad, oran: k.oran,
      galibiyette: Math.round(maas * k.oran * 1000) / 1000,
      beraberlikte: Math.round(maas * k.oran * a.beraberlikPayi * 1000) / 1000,
      maglubiyette: Math.round(maas * k.oran * (Number(a.maglubiyetPayi) || 0) * 1000) / 1000,
      gucEtkisi: Math.round(a.primGucEtkisi * (k.oran / enYuksek) * 10000) / 100,
       
      kasayaSigar: !(k.oran > 0) || Math.round(maas * k.oran * 1000) / 1000 <= harcanabilirKasa(lig, t),
    })),
    beraberlikPayi: a.beraberlikPayi,
  };
}




export function primSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

   
  const oyuncu = (i) => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 25,
    reyting: 70, hucum: 60, orta: 70, defans: 55, kaleci: 10, hiz: 64, deger: 5 });
  const lig = {
    oynananHafta: 3,
    takimlar: [
      { id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i)) },
      { id: 'r0', ad: 'Rakip', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(100 + i)) },
    ],
    moralDefteri: { durumlar: {} },
  };
  for (const t of lig.takimlar) {
    for (const o of t.kadro) {
      lig.moralDefteri.durumlar[o.id] = { id: o.id, form: 50, moral: 60, gucCarpani: 1 };
    }
  }

   
  ok('kademe oranları', kademeOrani('yuksek', ku) === 1.20 && kademeOrani('yok', ku) === 0,
    kademeOrani('yuksek', ku) + '');
  ok('bilinmeyen kademe 0 döner', kademeOrani('uydurma', ku) === 0);

   
  const s1 = primSozVer(lig, 'ben', 'orta', ku);
  ok('söz verilebildi', s1.tamam, s1.sebep || '');
  ok('söz GELECEK haftaya yazıldı', s1.hafta === 4, s1.hafta + '');
  ok('eski haftanın sözü geçersiz',
    (() => { const eski = { hafta: 1, oran: 0.3 };
      lig.primDefteri.sozler.r0 = eski; return primSozu(lig, 'r0') === null; })());

   
  const yoksul = { ...lig, takimlar: [{ id: 'z', ad: 'Yoksul', kasa: 0.01,
    kadro: lig.takimlar[0].kadro }] };
  const s2 = primSozVer(yoksul, 'z', 'yuksek', ku);
  ok('kasa yetmezse söz verilmez', !s2.tamam && /Söz veremezsin/.test(s2.sebep || ''),
    s2.sebep || '');

   
  const once = lig.moralDefteri.durumlar.p0.gucCarpani;
  const r = primiMoraleIsle(lig, ku);
  const sonraKat = lig.moralDefteri.durumlar.p0.gucCarpani;
  ok('prim morale işlendi', r.islenen === 15 && r.takim === 1,
    r.islenen + ' oyuncu / ' + r.takim + ' takım');
  ok('güç çarpanı yükseldi', sonraKat > once, once + ' → ' + sonraKat);
  ok('moral yükseldi', lig.moralDefteri.durumlar.p0.moral > 60,
    lig.moralDefteri.durumlar.p0.moral + '');
  ok('rakibin çarpanı DEĞİŞMEDİ',
    lig.moralDefteri.durumlar.p100.gucCarpani === 1,
    lig.moralDefteri.durumlar.p100.gucCarpani + '');

   
  lig.oynananHafta = 4;
  const gal = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 2, depGol: 1 }]);
  ok('galibiyette prim ödendi', gal.length === 1 && gal[0].tutar > 0,
    JSON.stringify(gal[0] || {}));
  ok('kasa düştü', lig.takimlar[0].kasa < 20, lig.takimlar[0].kasa + '');
  ok('söz işlendikten sonra silindi', !lig.primDefteri.sozler.ben);

   
  { const kuK = Object.assign({}, ku, { ekonomi: Object.assign({}, ku.ekonomi || {}, { acik: false }) });
    const lk = JSON.parse(JSON.stringify(lig)); lk.oynananHafta = 3; lk.takimlar[0].kasa = 20;
    const rk = primSozVer(lk, 'ben', 'yuksek', kuK);
    lk.primDefteri = { sozler: { ben: { hafta: 4, kademe: 'yuksek', oran: 1.2 } }, gecmis: [] }; lk.oynananHafta = 4;
    const ok2 = primiOde(lk, kuK, [{ ev: 'ben', dep: 'r0', evGol: 2, depGol: 1 }]);
    ok('Ö-7q: ekonomi kapaliyken prim sozu verilmez, bekleyen soz kasadan DUSMEZ', !rk.tamam && ok2.length === 0 && lk.takimlar[0].kasa === 20 && primAyari(kuK).acik === false, JSON.stringify({ rk: rk.tamam, odenen: ok2.length, kasa: lk.takimlar[0].kasa })); }
   
  lig.oynananHafta = 4;
  lig.takimlar[0].kasa = 20;
  primSozVer(lig, 'ben', 'yuksek', ku);
  lig.primDefteri.sozler.ben.hafta = 4;
  const mag = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 0, depGol: 2 }]);
  

  const beklenenMag = Math.round(haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {})
    * 1.20 * (1 / 3) * 1000) / 1000;
  ok('mağlubiyette üçte bir ödenir',
    mag.length === 1 && Math.abs(mag[0].tutar - beklenenMag) < 0.002,
    (mag[0] || {}).tutar + ' ≈ ' + beklenenMag);
  ok('kasa mağlubiyette de düştü', lig.takimlar[0].kasa < 20,
    lig.takimlar[0].kasa + '');

   
  lig.takimlar[0].kasa = 20;
  primSozVer(lig, 'ben', 'yuksek', ku);
  lig.primDefteri.sozler.ben.hafta = 4;
  const ber = primiOde(lig, ku, [{ ev: 'ben', dep: 'r0', evGol: 1, depGol: 1 }]);
  const beklenen = Math.round(haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {})
    * 1.20 * (1 / 3) * 1000) / 1000;
  ok('beraberlikte tam üçte bir ödenir',
    Math.abs(ber[0].tutar - beklenen) < 0.002, ber[0].tutar + ' ≈ ' + beklenen);

  

  { const kk = Object.assign({}, ku, { moral: Object.assign({}, ku.moral || {}, { acik: false }) });
    const L0 = { oynananHafta: 3, takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(200 + i)) }] };
    const sv = primSozVer(L0, 'ben', 'orta', kk);
    ok('0c: moral kapaliyken prim sozu verilmez (etkisi yok), nedeni soylenir', !sv.tamam && /[Mm]oral kapalı/.test(sv.sebep || ''), JSON.stringify(sv));
    L0.primDefteri = { sozler: { ben: { hafta: 4, kademe: 'orta', oran: kademeOrani('orta', ku) } }, gecmis: [] }; L0.oynananHafta = 4;
    const od = primiOde(L0, kk, [{ ev: 'ben', dep: 'x', evGol: 2, depGol: 0, hafta: 4 }]);
    ok('0c: moral kapaliyken eski soz icin prim ODENMEZ, kasa 20 kalir', od.length === 0 && L0.takimlar[0].kasa === 20, JSON.stringify({ od, kasa: L0.takimlar[0].kasa }));
    const dk = primDokumu(L0, 'ben', kk);
    ok('0c: moral kapaliyken dokum kapali ve moralKapali der (ekran "+%5" yazmaz)', !!dk && dk.acik === false && dk.moralKapali === true, JSON.stringify(dk && { acik: dk.acik, mk: dk.moralKapali }));
    const L1 = { oynananHafta: 3, takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20, kadro: Array.from({ length: 15 }, (_, i) => oyuncu(300 + i)) }] };
    const sv1 = primSozVer(L1, 'ben', 'orta', ku), dk1 = primDokumu(L1, 'ben', ku);
    ok('0c (degismeyen): moral acikken soz verilir, dokum acik', sv1.tamam && dk1.acik !== false && !dk1.moralKapali, JSON.stringify({ sv1, acik: dk1.acik })); }

  return { toplam: sonuc.length, gecen: sonuc.filter(s => s.gecti).length, sonuc };
}
