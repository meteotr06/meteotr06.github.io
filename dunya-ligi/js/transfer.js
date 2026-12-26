 
 
 
 
 
 

import { ulkeAnahtari, ulkeAdi, ulkeSayisi, kulupSayimi } from './ulke.js?v=143066390915068';
import { uretec, tohumla, ilkOnbir, takimGucu } from './simulasyon.js?v=143066390915068';
import { harcanabilirKasa } from './sezonprimi.js?v=143066390915068';
import { sakatlikKalanHafta } from './kondisyon.js?v=143066390915068';
import { borcDurumu } from './borc.js?v=143066390915068';
import { mevkiGrubu } from './veri.js?v=143066390915068';
import { nakitDenetle, haftalikMaas, fiyat, VARSAYILAN_EKONOMI } from './ekonomi.js?v=143066390915068';

 
const virgul = x => String(Math.round((Number(x) || 0) * 1000) / 1000).replace('.', ',');    



export function pencereDurumu(lig, kurallar) {
  const t = (kurallar && kurallar.transfer) || {}, p = t.pencere, n = ((lig && lig.fikstur) || []).length, h = Number(lig && lig.oynananHafta) || 0;
  if (!p || p.acik === false || n < 4) return { acik: true, tur: null, h };    
  const oran = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x <= 0.5 ? x : d; };
  const yazSon = Math.round(n * oran(p.yaz, 0.12)), araVar = t.sezonIciPencere !== false, araBas = Math.floor(n / 2), araSon = araBas + Math.round(n * oran(p.ara, 0.06));
  if (h >= n || h <= yazSon) return { acik: true, tur: 'yaz', h, son: h >= n ? null : yazSon };
  if (araVar && h >= araBas && h <= araSon) return { acik: true, tur: 'ara', h, son: araSon };
  const ara = araVar && h < araBas;
  return { acik: false, tur: null, h, sonraki: ara ? araBas : n, sonrakiTur: ara ? 'ara' : 'yaz' };
}
 
export function pencereMetni(d) {
  if (!d || d.acik) return '';
  const k = d.sonraki - d.h;
  return d.sonrakiTur === 'ara' ? `Transfer dönemi kapalı: ara transfer dönemi ${k === 1 ? 'gelecek hafta' : k + ' hafta sonra'} açılır.` : 'Transfer dönemi kapalı: yaz transfer dönemi sezon bitince açılır.';
}

 
export function teklifiDenetle(teklif, lig, kurallar) {
  const k = kurallar.kadro;
  const t = kurallar.transfer;
  const hatalar = [];

  if (!t.acik) hatalar.push('Transfer dönemi kapalı.');
  else { const pd = pencereDurumu(lig, kurallar); if (!pd.acik) hatalar.push(pencereMetni(pd)); }

  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!veren || !alan) { hatalar.push('Takım bulunamadı.'); return hatalar; }

  if (!teklif.verilen.length && !teklif.istenen.length) {
    hatalar.push('Teklif boş: en az bir oyuncu seç.');
  }
  

  for (const tk of [veren, alan]) {
    if (tk.donuk) hatalar.push(tk.ad + ' donuk (yöneticisi ayrıldı): transfer yapılamaz.');
  }
  

  for (const tk of [veren, alan]) {
    const bd = borcDurumu(tk, kurallar);
    if (bd.kademe >= 2) hatalar.push('Transfer kilidi: ' + tk.ad + ' borç yüzünden transfer yapamaz.');
  }
  {
    const nk = Number(teklif.nakit) || 0;
    const odeyen = nk > 0 ? veren : (nk < 0 ? alan : null);
    if (odeyen && borcDurumu(odeyen, kurallar).kademe === 1) {
      hatalar.push('Kasa açığı: ' + odeyen.ad + ' nakitle ödeme yapamaz.');
    }
  }

   
   
   
  const odeyenKadro = (Number(teklif.nakit) || 0) < 0 ? alan.kadro : veren.kadro;
  const nakitSonuc = nakitDenetle(teklif.nakit, odeyenKadro, kurallar);
  if (!nakitSonuc.tamam) hatalar.push(nakitSonuc.sebep);
  const e = kurallar.ekonomi;


  

  const nakitHam = Number(teklif.nakit) || 0;
  if ((!e || !e.acik) && nakitHam !== 0) {
    hatalar.push('Ekonomi kapalı: nakit 0 olmalı (yazılan ' + nakitHam + ').');
  }
  if (e && e.acik && nakitHam !== 0) {
    const oder = nakitHam > 0 ? veren : alan;
    const tutar = Math.abs(nakitHam);
    const serbest = harcanabilirKasa(lig, oder);
    if (serbest < tutar) {
      const ham = Number(oder.kasa) || 0;
      const bloke = Math.round((ham - serbest) * 1000) / 1000;
      hatalar.push((oder === veren ? 'Kasanda' : oder.ad + ' kasasında')
        + ' yeterli para yok: harcanabilir ' + virgul(serbest)
        + ', gereken ' + virgul(tutar)
        + (bloke > 0 ? ' (sezon primi için bloke: ' + virgul(bloke) + ')' : '') + '.');
    }
  }

   
   
  const asil = o => !(o && o.altyapi), gencler = new Set([veren, alan].flatMap(t => t.kadro.filter(o => !asil(o)).map(o => o.id)));
  if ([...(teklif.verilen || []), ...(teklif.istenen || [])].some(x => gencler.has(x && x.id ? x.id : x))) hatalar.push('Altyapıdan çağrılan oyuncu satılamaz; maçtan sonra altyapıya döner.');
  const yeniVeren = sonrakiKadro(veren, teklif.verilen, teklif.istenen).filter(asil);
  const yeniAlan = sonrakiKadro(alan, teklif.istenen, teklif.verilen).filter(asil);

  for (const [takim, kadro] of [[veren, yeniVeren], [alan, yeniAlan]]) {
    if (kadro.length > k.toplam) {
      hatalar.push(`${takim.ad} kadrosu ${kadro.length} olur, sınır ${k.toplam}.`);
    }
    if (kadro.length < k.ilkOnbir) {
      hatalar.push(`${takim.ad} kadrosu ${kadro.length} kişiye düşer, ilk 11 çıkmaz.`);
    }
    const kaleci = kadro.filter(o => o.mevki === 'KL').length;
    if (kaleci < k.enAzKaleci) {
      hatalar.push(`${takim.ad} kalecisiz kalır (${kaleci}).`);
    }
    if (kaleci > k.enCokKaleci) {
      hatalar.push(`${takim.ad} ${kaleci} kaleciye çıkar, sınır ${k.enCokKaleci}.`);
    }
    if (Number(k.enCokAyniUlkeden) > 0) {    
      const gorulen = new Set();
      for (const o of kadro) { const u = ulkeAnahtari(o.ulke); if (!u || gorulen.has(u)) continue; gorulen.add(u); const n = ulkeSayisi(kadro, u); if (n > k.enCokAyniUlkeden && n > ulkeSayisi(takim.kadro, u)) hatalar.push(`${takim.ad}: ${ulkeAdi(u)} ülkesinden ${n} oyuncu olur, sınır ${k.enCokAyniUlkeden}.`); }
    }
    if (k.enCokAyniKulupten > 0) {
      const say = kulupSayimi(kadro);    
      for (const kulup of Object.keys(say)) {
        if (say[kulup] > k.enCokAyniKulupten) {
          hatalar.push(`${takim.ad}: ${kulup} kulübünden ${say[kulup]} oyuncu olur, `
                     + `sınır ${k.enCokAyniKulupten}.`);
        }
      }
    }
  }
  return hatalar;
}

function sonrakiKadro(takim, cikanlar, girenler) {
  const cikan = new Set(cikanlar.map(o => o.id));
  const kalan = takim.kadro.filter(o => !cikan.has(o.id));
  return kalan.concat(girenler);
}



export const VARSAYILAN_DEGERLENDIRME = {
  prim: 1.05,              
  oynaklik: 0.08,          
  gencYas: 23, gencCarpan: 1.05,
  yasliYas: 32, yasliCarpan: 0.92,
  ihtiyacTavan: 0.10,      
  fazlaOyuncuOrani: 0.6,   
   
   
   
  grupEnAz: { DEF: 4, OS: 3, FOR: 2 },
  dengeAlt: 0.92,          
  dengeUst: 1.15,
  kademe: { cokYakin: 0.95, yakin: 0.85, uzak: 0.60 },
};

function degerlendirmeAyari(kurallar) {
  const u = (kurallar && kurallar.transfer && kurallar.transfer.degerlendirme) || {};
  const d = Object.assign({}, VARSAYILAN_DEGERLENDIRME, u);
  d.kademe = Object.assign({}, VARSAYILAN_DEGERLENDIRME.kademe, u.kademe || {});
  d.grupEnAz = Object.assign({}, VARSAYILAN_DEGERLENDIRME.grupEnAz, u.grupEnAz || {});
  return d;
}

 
function listeDegeri(liste, karsiSayi, e, oran, birimDeger) {
  const v = (liste || []).map(o => birimDeger ? birimDeger(o) : fiyat(o, e)).sort((a, b) => b - a);
   
   
  const tam = karsiSayi > 0 ? karsiSayi : Infinity;
  let toplam = 0, indirim = 0;
  v.forEach((x, i) => {
    if (i < tam) toplam += x;
    else { toplam += x * oran; indirim += x * (1 - oran); }
  });
  return { toplam, indirim };
}

const y2 = x => Math.round(x * 100) / 100;



export function saglikKatsayisi(o, lig) {
  if (!lig || !o) return 1;
  const sakat = sakatlikKalanHafta(lig, o.id);
  const cd = ((lig.cezaDefteri) || {})[o.id];
  const ceza = cd && Number(cd.kalanMac) > 0 ? Number(cd.kalanMac) : 0;
  if (!sakat && !ceza) return 1;
  const toplamHafta = Array.isArray(lig.fikstur) && lig.fikstur.length ? lig.fikstur.length : 14;
  const kalan = Math.max(1, toplamHafta - (Number(lig.oynananHafta) || 0));
  return Math.max(0, 1 - Math.min(1, (sakat + ceza) / kalan));
}



export function piyasaDengesi(teklif, kurallar, lig) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const d = degerlendirmeAyari(kurallar);
  const birim = o => fiyat(o, e) * saglikKatsayisi(o, lig);    
  const ver = listeDegeri(teklif.verilen, (teklif.istenen || []).length, e, d.fazlaOyuncuOrani, birim);
  const al = listeDegeri(teklif.istenen, (teklif.verilen || []).length, e, d.fazlaOyuncuOrani, birim);
  const nakit = Number(teklif.nakit) || 0;
  

  const vOran = Number(e && e.transferVergisi) || 0;
  const verdigim = ver.toplam + Math.max(0, nakit) * (1 - vOran);
  const aldigim = al.toplam + Math.max(0, -nakit);
  const oran = aldigim > 0 ? verdigim / aldigim : null;
  let durum;
  if (oran === null) durum = verdigim > 0 ? 'aleyhte' : 'dengeli';
  else if (oran < d.dengeAlt) durum = 'lehte';
  else if (oran > d.dengeUst) durum = 'aleyhte';
  else durum = 'dengeli';
  return { verdigim: y2(verdigim), aldigim: y2(aldigim), fark: y2(aldigim - verdigim),
    oran: oran === null ? null : Math.round(oran * 1000) / 1000, durum,
    indirimVerilen: y2(ver.indirim), indirimIstenen: y2(al.indirim), fazlaOran: d.fazlaOyuncuOrani,
     
    saglikVerilen: y2((teklif.verilen || []).reduce((t, o) => t + fiyat(o, e) * (1 - saglikKatsayisi(o, lig)), 0)),
    saglikIstenen: y2((teklif.istenen || []).reduce((t, o) => t + fiyat(o, e) * (1 - saglikKatsayisi(o, lig)), 0)) };
}

 
export function teklifIcerikAnahtari(teklif, lig) {
  const idler = l => (l || []).map(o => String(o && o.id)).sort().join(',');
  return ['deg-v1', teklif.kimden, teklif.kime, idler(teklif.verilen), idler(teklif.istenen),
    Number(lig && lig.oynananHafta) || 0].join('|');
}

const KADEME_METNI = {
  cokYakin: 'Çok yaklaştın; küçük bir iyileştirme yeter.',
  yakin: 'Yakın ama yetmiyor.',
  uzak: 'Teklif yetersiz, karşı taraf epey uzak görüyor.',
  cokUzak: 'Bu teklif çok düşük, yakınından bile geçmiyor.',
};



export function teklifiDegerlendir(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!alan) return { kabul: false, sebep: 'Takım yok.' };

  const hatalar = teklifiDenetle(teklif, lig, kurallar);
  if (hatalar.length) {
    return { kabul: false, sebep: hatalar[0], kuralHatasi: true };
  }
  

  const engel = yapayKadroEngeli(teklif, lig, kurallar);
  if (engel) return { kabul: false, kademe: 'kadro', sebep: engel };
  const h = yapayHesap(teklif, lig, kurallar);
  const { oran, skor } = h;
  if (oran >= 1) return { kabul: true, sebep: 'Teklif kabul edildi.', skor, kademe: 'kabul' };
  const kademe = kademeBul(oran, degerlendirmeAyari(kurallar));
  return { kabul: false, skor, kademe, sebep: KADEME_METNI[kademe] };
}



export function yapayKadroEngeli(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!alan) return null;
  const dK = degerlendirmeAyari(kurallar);
  const yeniAlan = sonrakiKadro(alan, teklif.istenen || [], teklif.verilen || []);
  const grupSay = (kadro, g) => kadro.filter(o => mevkiGrubu(o.mevki) === g).length;
  for (const g of Object.keys(dK.grupEnAz || {})) {
    const once = grupSay(alan.kadro, g), sonra = grupSay(yeniAlan, g);
    if (sonra < once && sonra < (Number(dK.grupEnAz[g]) || 0)) {
      const hat = { DEF: 'savunma hattımı', OS: 'orta sahamı', FOR: 'forvet hattımı' }[g] || 'kadromu';
      return 'Bu takas ' + hat + ' boşaltır; kabul edemem.';
    }
  }
  return null;
}

 
export function kademeBul(oran, d) {
  const k = (d && d.kademe) || VARSAYILAN_DEGERLENDIRME.kademe;
  return oran >= k.cokYakin ? 'cokYakin' : (oran >= k.yakin ? 'yakin' : (oran >= k.uzak ? 'uzak' : 'cokUzak'));
}
export { KADEME_METNI };



export function yapayHesap(teklif, lig, kurallar) {
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const d = degerlendirmeAyari(kurallar);
  const ihtiyac = alan ? bolgeIhtiyaci(alan, kurallar) : {};
  const oznel = o => {
    const yas = Number(o.yas) || 26;
    const yc = yas <= d.gencYas ? d.gencCarpan : (yas >= d.yasliYas ? d.yasliCarpan : 1);
    const ih = Math.max(0, Math.min(0.6, ihtiyac[mevkiGrubu(o.mevki)] || 0)) / 0.6;
    return fiyat(o, e) * yc * (1 + d.ihtiyacTavan * ih) * saglikKatsayisi(o, lig);
  };
   
  const aldigi = listeDegeri(teklif.verilen, (teklif.istenen || []).length, e, d.fazlaOyuncuOrani, oznel).toplam;
  const verdigi = listeDegeri(teklif.istenen, (teklif.verilen || []).length, e, d.fazlaOyuncuOrani, oznel).toplam;
  const nakit = Number(teklif.nakit) || 0;
  

  const vOran = Number(e && e.transferVergisi) || 0;
  const gelen = aldigi + Math.max(0, nakit) * (1 - vOran);
  const giden = verdigi + Math.max(0, -nakit);
  const rast = uretec(tohumla(teklifIcerikAnahtari(teklif, lig)));
  const istek = giden * d.prim * (1 + (rast() - 0.5) * d.oynaklik);
  const oran = istek > 0 ? gelen / istek : (gelen > 0 ? Infinity : 0);
  const skor = Number.isFinite(oran) ? Math.round(oran * 100) : 999;
  return { gelen, giden, istek, oran, skor };
}

 
function bolgeIhtiyaci(takim, kurallar) {
  const onbir = ilkOnbir(takim.kadro, kurallar.kadro.ilkOnbir);
  const g = takimGucu(onbir, kurallar.simulasyon);
  const ort = (g.hucum + g.orta + g.defans) / 3;
  const agirlik = x => Math.max(0, Math.min(0.6, (ort - x) / 100));
  return {
    FOR: agirlik(g.hucum),
    OS: agirlik(g.orta),
    DEF: agirlik(g.defans),
    KL: agirlik(g.kaleci),
  };
}



export function teklifiUygula(teklif, lig, kurallar) {
  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  if (!veren || !alan) return false;

   
   
  

   
  const ekonomiAcik = !!(kurallar && kurallar.ekonomi && kurallar.ekonomi.acik);
  const nakit = ekonomiAcik ? (Number(teklif.nakit) || 0) : 0;
  const hesap = nakitDenetle(nakit, nakit < 0 ? alan.kadro : veren.kadro, kurallar);
  const vergi = hesap.tamam ? (hesap.vergi || 0)
    : Math.round(Math.abs(nakit) * (Number(kurallar.ekonomi && kurallar.ekonomi.transferVergisi) || 0) * 100) / 100;

  

  const katilim = (Number(lig.oynananHafta) || 0) + 1;
  

  const katil = liste => (liste || []).map(o => { const k = Object.assign({}, o, { katildigiHafta: katilim, katildigiSezon: lig.sezon || null });
    delete k.maasZammi; delete k.soz; delete k.sozlesme;    
     
    k.katilisReyting = Number(o.reyting) || null; k.katilisYasi = Number(o.yas) || null; k.katilisDegeri = Math.round(fiyat(o, (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI) * 100) / 100;
    return k; });
  veren.kadro = sonrakiKadro(veren, teklif.verilen, katil(teklif.istenen));
  alan.kadro = sonrakiKadro(alan, teklif.istenen, katil(teklif.verilen));

  const parayiAlan = nakit >= 0 ? alan : veren;
  veren.kasa = Math.round(((Number(veren.kasa) || 0) - nakit) * 1000) / 1000;
  alan.kasa = Math.round(((Number(alan.kasa) || 0) + nakit) * 1000) / 1000;
  parayiAlan.kasa = Math.round(((Number(parayiAlan.kasa) || 0) - vergi) * 1000) / 1000;
  lig.ligHavuzu = Math.round(((Number(lig.ligHavuzu) || 0) + vergi) * 1000) / 1000;

  lig.transferler = lig.transferler || [];
  lig.transferler.push({
    

    hafta: lig.oynananHafta,
    sezon: lig.sezon || null,    
    etkiHafta: (Number(lig.oynananHafta) || 0) + 1,
    toplamHafta: Array.isArray(lig.fikstur) ? lig.fikstur.length : null,
    kimden: veren.ad, kime: alan.ad,
    giden: teklif.verilen.map(o => o.ad),
    gelen: teklif.istenen.map(o => o.ad),
     
    kimdenId: veren.id, kimeId: alan.id,
    gidenId: teklif.verilen.map(o => o.id),
    gelenId: teklif.istenen.map(o => o.id),
    nakit, vergi,
     
    degerVerilen: Math.round(teklif.verilen.reduce((a, o) => a + fiyat(o, (kurallar || {}).ekonomi || VARSAYILAN_EKONOMI), 0) * 1000) / 1000,
    degerIstenen: Math.round(teklif.istenen.reduce((a, o) => a + fiyat(o, (kurallar || {}).ekonomi || VARSAYILAN_EKONOMI), 0) * 1000) / 1000,
  });
  return true;
}




export function transferKasaEtkisi(teklif, lig, kurallar) {
  const veren = lig.takimlar.find(x => x.id === teklif.kimden);
  const alan = lig.takimlar.find(x => x.id === teklif.kime);
  const ekonomiAcik = !!(kurallar && kurallar.ekonomi && kurallar.ekonomi.acik);
  const nakit = ekonomiAcik ? (Number(teklif.nakit) || 0) : 0;
  const hesap = nakitDenetle(nakit, nakit < 0 ? (alan && alan.kadro) : (veren && veren.kadro), kurallar);
  const vergi = !nakit ? 0 : (hesap.tamam ? (hesap.vergi || 0)
    : Math.round(Math.abs(nakit) * (Number(kurallar.ekonomi && kurallar.ekonomi.transferVergisi) || 0) * 100) / 100);
  const r3 = x => Math.round(x * 1000) / 1000;
  const vk = Number(veren && veren.kasa) || 0, ak = Number(alan && alan.kasa) || 0;
  const vergiyiOdeyen = !nakit ? null : (nakit > 0 ? 'alan' : 'veren');
  return {
    nakit, vergi, vergiyiOdeyen,
    veren: { once: r3(vk), sonra: r3(vk - nakit - (vergiyiOdeyen === 'veren' ? vergi : 0)) },
    alan: { once: r3(ak), sonra: r3(ak + nakit - (vergiyiOdeyen === 'alan' ? vergi : 0)) },
  };
}



export function transferSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = {
    kadro: { toplam: 18, ilkOnbir: 11, enAzKaleci: 1, enCokKaleci: 2, enCokAyniKulupten: 3 },
    transfer: { acik: true },
    ekonomi: Object.assign({}, VARSAYILAN_EKONOMI, { acik: true }),
  };
  const oy = (id, r, deger, mevki) => ({ id, ad: 'O' + id, reyting: r, deger, mevki: mevki || 'OS', kulup: 'K' + id, yas: 26 });
  const temel = i => Array.from({ length: 16 }, (_, j) => oy(i * 100 + j, 60, 1, j === 0 ? 'KL' : 'OS'));
  const senaryo = isaret => {
    const yildiz = oy(9001, 90, 120, 'FOR'), ucuz = oy(9002, 70, 2, 'FOR');
    const lig = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'Veren', kasa: 500, kadro: temel(1).concat([yildiz]) },
      { id: 'b', ad: 'Alan', kasa: 500, kadro: temel(2).concat([ucuz]) }] };
    const oran = Number(kur.ekonomi.transferTavaniOrani) || 10;
    const eski = haftalikMaas(lig.takimlar[0].kadro, kur.ekonomi) * oran;
    const yeni = haftalikMaas(lig.takimlar[0].kadro.filter(o => o.id !== 9001).concat([ucuz]), kur.ekonomi) * oran;
    const nakit = isaret * Math.round(((eski + yeni) / 2) * 100) / 100;
    const teklif = { id: 'sinama', kimden: 'a', kime: 'b', verilen: [yildiz], istenen: [ucuz], nakit };
    const once = lig.takimlar[0].kasa + lig.takimlar[1].kasa + lig.ligHavuzu;
    const hata = teklifiDenetle(teklif, lig, kur);
    teklifiUygula(teklif, lig, kur);
    const sonra = lig.takimlar[0].kasa + lig.takimlar[1].kasa + lig.ligHavuzu;
    const beklenen = Math.round(Math.abs(nakit) * (Number(kur.ekonomi.transferVergisi) || 0) * 100) / 100;
    return { eski, yeni, nakit, hata, vergi: lig.transferler[0].vergi, beklenen, lig, fark: Math.round((sonra - once) * 1000) / 1000 };
  };
  const p = senaryo(1);
  ok('senaryo gercekten tavan arasinda (yeni < nakit <= eski)', p.yeni < p.nakit && p.nakit <= p.eski,
     'yeni ' + p.yeni.toFixed(2) + ' < ' + p.nakit + ' <= eski ' + p.eski.toFixed(2));
  ok('denetim teklifi geciriyor', p.hata.length === 0, p.hata.join('; ') || 'gecti');
  ok('vergi 0 KESILMIYOR (eski kadroyla hesap)', p.vergi === p.beklenen && p.vergi > 0, p.vergi + ' / beklenen ' + p.beklenen);
  ok('para korunur (kasalar + havuz)', p.fark === 0, String(p.fark));
  ok('vergiyi parayi alan oder (nakit artiyken alan)', Math.abs(p.lig.takimlar[1].kasa - (500 + p.nakit - p.vergi)) < 0.001,
     String(p.lig.takimlar[1].kasa));
  const n = senaryo(-1);
  ok('nakit eksiyken vergiyi veren (parayi alan) oder', Math.abs(n.lig.takimlar[0].kasa - (500 - n.nakit - n.vergi)) < 0.001
     && Math.abs(n.lig.takimlar[1].kasa - (500 + n.nakit)) < 0.001,
     'veren ' + n.lig.takimlar[0].kasa + ' alan ' + n.lig.takimlar[1].kasa);
  ok('nakit eksiyken de para korunur', n.fark === 0, String(n.fark));

  

  const yoksul = () => {
    const lig = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'Veren', kasa: 500, kadro: temel(1) },
      { id: 'b', ad: 'Alan', kasa: 1, kadro: temel(2) }] };
    const teklif = { id: 'yoksul', kimden: 'a', kime: 'b', verilen: [lig.takimlar[0].kadro[5]], istenen: [], nakit: -2 };
    return { lig, teklif, hata: teklifiDenetle(teklif, lig, kur) };
  };
  const y = yoksul();
  ok('nakit eksi + alanin kasasi yetmez -> denetim REDDEDER', y.hata.some(h => /Alan kasas/.test(h)), y.hata.join('; ') || 'gecti');

  

  const kapali = Object.assign({}, kur, { ekonomi: Object.assign({}, kur.ekonomi, { acik: false }) });
  const lk = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'Veren', kasa: 50, kadro: temel(1) },
    { id: 'b', ad: 'Alan', kasa: 50, kadro: temel(2) }] };
  const tk = { id: 'kapali', kimden: 'a', kime: 'b', verilen: [lk.takimlar[0].kadro[5]], istenen: [], nakit: 5 };
  const hk = teklifiDenetle(tk, lk, kapali);
  ok('ekonomi kapaliyken nakitli teklif REDDEDILIR ve sebebi soylenir', hk.some(h => /Ekonomi kapal/.test(h)), hk.join('; ') || 'gecti');
  teklifiUygula(tk, lk, kapali);
  ok('ekonomi kapaliyken uygulama parayi TASIMAZ (denetimi atlayan yol)', lk.takimlar[0].kasa === 50 && lk.takimlar[1].kasa === 50
     && lk.transferler[0].nakit === 0, 'veren ' + lk.takimlar[0].kasa + ' alan ' + lk.takimlar[1].kasa);

  

  const zenginK = Array.from({ length: 16 }, (_, j) => oy(5000 + j, 88, 60, j === 0 ? 'KL' : 'OS'));
  const yoksulK = Array.from({ length: 16 }, (_, j) => oy(6000 + j, 62, 1, j === 0 ? 'KL' : 'OS'));
  const ligT2 = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'z', ad: 'Zengin', kasa: 9999, kadro: zenginK }, { id: 'y', ad: 'Yoksul', kasa: 9999, kadro: yoksulK }] };
  const tavanY = haftalikMaas(yoksulK, kur.ekonomi) * (Number(kur.ekonomi.transferTavaniOrani) || 10);
  const tavanZ = haftalikMaas(zenginK, kur.ekonomi) * (Number(kur.ekonomi.transferTavaniOrani) || 10);
  const istekT2 = -Math.round(((tavanY + tavanZ) / 2) * 100) / 100;    
  const hT2 = teklifiDenetle({ id: 't2', kimden: 'z', kime: 'y', verilen: [zenginK[3]], istenen: [], nakit: istekT2 }, ligT2, kur);
  ok('eksi nakitte tavan ODEYENIN maasindan (yoksuldan tavanini asan para istenemez)', tavanY < -istekT2 && -istekT2 < tavanZ
     && hT2.some(h => /Nakit sınırı/.test(h)), 'tavan yoksul ' + tavanY.toFixed(2) + ' zengin ' + tavanZ.toFixed(2)
     + ' istek ' + istekT2 + ' -> ' + (hT2.join('; ') || 'gecti'));

   
  for (const isaret of [1, -1]) {
    const ligS = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
      { id: 'a', ad: 'A', kasa: 500, kadro: temel(31) }, { id: 'b', ad: 'B', kasa: 500, kadro: temel(32) }] };
    const tS = { id: 's2', kimden: 'a', kime: 'b', verilen: [ligS.takimlar[0].kadro[4]], istenen: [ligS.takimlar[1].kadro[5]], nakit: isaret * 0.5 };
    const tahmin = transferKasaEtkisi(tS, ligS, kur);
    teklifiUygula(tS, ligS, kur);
    ok('ekranin kasa etkisi = motorun uyguladigi (nakit ' + (isaret > 0 ? 'arti' : 'eksi') + ')',
       Math.abs(tahmin.veren.sonra - ligS.takimlar[0].kasa) < 0.001 && Math.abs(tahmin.alan.sonra - ligS.takimlar[1].kasa) < 0.001
       && tahmin.vergi > 0, JSON.stringify(tahmin) + ' gercek ' + ligS.takimlar[0].kasa + '/' + ligS.takimlar[1].kasa);
  }

  

  const ligE1 = { oynananHafta: 3, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'Borclu', kasa: -500, kadro: temel(41) }, { id: 'b', ad: 'Temiz', kasa: 50, kadro: temel(42) }] };
  const hE1 = teklifiDenetle({ id: 'e1', kimden: 'a', kime: 'b', verilen: [ligE1.takimlar[0].kadro[4]], istenen: [ligE1.takimlar[1].kadro[5]], nakit: 0 }, ligE1, kur);
  ok('E1: borc kademesi 2+ iken takas reddedilir (ekranin "transfer kilidi" vaadi)', hE1.some(h => /Transfer kilidi/.test(h)), hE1.join('; ') || 'gecti');

  

  const p2 = senaryo(1);
  const gelenV = p2.lig.takimlar[0].kadro.find(o => o.id === 9002);
  const gelenA = p2.lig.takimlar[1].kadro.find(o => o.id === 9001);
  ok('takasta iki yone de katildigiHafta = oynanan + 1', !!gelenV && !!gelenA && gelenV.katildigiHafta === 4 && gelenA.katildigiHafta === 4,
     (gelenV && gelenV.katildigiHafta) + ' / ' + (gelenA && gelenA.katildigiHafta));
  const kay = p2.lig.transferler[0];
  ok('transfer kaydi takim ve oyuncu KIMLIGI saklar', kay.kimdenId === 'a' && kay.kimeId === 'b'
     && JSON.stringify(kay.gidenId) === '[9001]' && JSON.stringify(kay.gelenId) === '[9002]', JSON.stringify(kay));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}



export function degerSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const e = Object.assign({}, VARSAYILAN_EKONOMI, { acik: true, transferTavaniOrani: 100000 });
  const kur = { kadro: { toplam: 30, ilkOnbir: 1, enAzKaleci: 0, enCokKaleci: 9, enCokAyniKulupten: 0 },
    transfer: { acik: true }, ekonomi: e };
  const rast = uretec(tohumla('deger-sinama-v1'));
  const MV = ['KL', 'STP', 'OS', 'SNT'];
  let no = 0;
  const oy = () => ({ id: 'v' + (no++), ad: 'V', reyting: 58 + Math.floor(rast() * 34), yas: 19 + Math.floor(rast() * 15),
    mevki: MV[Math.floor(rast() * 4)], kulup: 'K' + no, deger: 1 });
  

   
  const YAPI = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SNT', 'SNT'];
  const kadroUret = () => YAPI.map(m => Object.assign(oy(), { mevki: m }));
  const ligKur = (A, B) => ({ oynananHafta: 2, ligHavuzu: 0, takimlar: [
    { id: 'a', ad: 'A', kasa: 1e7, kadro: A }, { id: 'b', ad: 'B', kasa: 1e7, kadro: B }] });

  let dengeli = 0, dengeliKabul = 0, dengeliCokUzak = 0, sayiliRet = 0, sira = 0, siraFark = 0, monoton = 0, monotonBozuk = 0;
  for (let i = 0; i < 10000; i++) {
    const A = kadroUret(), B = kadroUret();
    const lig = ligKur(A, B);
    const ver = A.filter(() => rast() < 0.1).slice(0, 3), al = B.filter(() => rast() < 0.1).slice(0, 3);
    if (!ver.length && !al.length) continue;
    const pd0 = piyasaDengesi({ verilen: ver, istenen: al, nakit: 0 }, kur);
    const eksik = Math.max(0, pd0.aldigim - pd0.verdigim);
    const nakit = rast() < 0.4 ? 0 : Math.round(eksik * (0.7 + rast() * 0.6) * 10) / 10;
    const t = { id: 'x' + i, kimden: 'a', kime: 'b', verilen: ver, istenen: al, nakit };
    const pd = piyasaDengesi(t, kur);
    const c = teklifiDegerlendir(t, lig, kur);
    if (pd.durum === 'dengeli') { dengeli++; if (c.kabul) dengeliKabul++; if (c.kademe === 'cokUzak') dengeliCokUzak++; }
     
     
    if (!c.kabul && !c.kuralHatasi && /\d/.test(c.sebep)) sayiliRet++;
    if (i % 5 === 0) {    
      sira++;
      const c2 = teklifiDegerlendir({ id: 'baska-' + i, kimden: 'a', kime: 'b', verilen: ver.slice().reverse(),
        istenen: al.slice().reverse(), nakit: Number(String(nakit) + '') }, lig, kur);
      if (c2.kabul !== c.kabul || c2.kademe !== c.kademe) siraFark++;
    }
    if (i % 5 === 1 && c.kabul) {    
      monoton++;
      const c3 = teklifiDegerlendir(Object.assign({}, t, { nakit: nakit + 1 }), lig, kur);
      if (!c3.kabul) monotonBozuk++;
    }
  }
  ok('ekran "dengeli" dedi, yapay "cok uzak" dedi: 0 olmali', dengeliCokUzak === 0,
     dengeliCokUzak + ' / ' + dengeli + ' dengeli (kabul ' + dengeliKabul + ')');
  ok('"dengeli" tekliflerin anlamli kismi kabul ediliyor (en az %25)', dengeli > 0 && dengeliKabul / dengeli >= 0.25,
     Math.round(100 * dengeliKabul / Math.max(1, dengeli)) + '%');
  ok('degerlendirme reddinde SAYI yok (alt sinir sizmaz)', sayiliRet === 0, String(sayiliRet));
  ok('secim sirasi / teklif.id ayni icerikte cevabi degistirmez (yeniden zar yok)', siraFark === 0, siraFark + ' / ' + sira);
  ok('nakit EKLEMEK kabul edilen teklifi reddettirmez', monotonBozuk === 0, monotonBozuk + ' / ' + monoton);

   
  let k13 = 0, k085 = 0, n = 0;
  for (let i = 0; i < 400; i++) {
    const B = kadroUret(), A = kadroUret();
    const hedef = B[2 + Math.floor(rast() * 14)];           
    hedef.reyting = 80 + Math.floor(rast() * 8);
    const lig = ligKur(A, B);
    const f = fiyat(hedef, e);
    n++;
    if (teklifiDegerlendir({ id: 'n' + i, kimden: 'a', kime: 'b', verilen: [], istenen: [hedef], nakit: y2(f * 1.3) }, lig, kur).kabul) k13++;
    if (teklifiDegerlendir({ id: 'n' + i, kimden: 'a', kime: 'b', verilen: [], istenen: [hedef], nakit: y2(f * 0.85) }, lig, kur).kabul) k085++;
  }
  ok('saf nakitle 80+ oyuncu: fiyatin 1,3 kati ile alinabiliyor (>= %95)', k13 / n >= 0.95, k13 + ' / ' + n);
  ok('saf nakitle 80+ oyuncu: fiyatin 0,85 kati ile cogunlukla alinamiyor (<= %25)', k085 / n <= 0.25, k085 + ' / ' + n);
  

  let kabulSay = 0, zarar = 0, enKotu = 9;
  for (let i = 0; i < 4000; i++) {
    const A = kadroUret(), B = kadroUret();
    const lig = ligKur(A, B);
    const ver = A.filter(() => rast() < 0.12).slice(0, 2), al = B.filter(() => rast() < 0.08).slice(0, 1);
    if (!ver.length) continue;
    const nakit = -Math.round(rast() * 20 * 10) / 10;            
    const t = { id: 'k2' + i, kimden: 'a', kime: 'b', verilen: ver, istenen: al, nakit };
    const c = teklifiDegerlendir(t, lig, kur);
    if (!c.kabul) continue;
    kabulSay++;
    const aldigi = ver.reduce((s0, o) => s0 + fiyat(o, e), 0);
    const verdigi = al.reduce((s0, o) => s0 + fiyat(o, e), 0) - nakit;
    const r = aldigi / verdigi; enKotu = Math.min(enKotu, r);
    if (r < 0.85) zarar++;
  }
  ok('K2: eksi nakitle yapay takima zararli takas kabul ettirilemez (piyasa olceginde %85 alti 0)', zarar === 0,
     zarar + ' / ' + kabulSay + ' kabul · en kotu oran ' + enKotu.toFixed(3));

  

  const kadroK6 = [].concat(
    Array.from({ length: 2 }, () => Object.assign(oy(), { mevki: 'KL' })),
    Array.from({ length: 5 }, () => Object.assign(oy(), { mevki: 'STP', reyting: 66 })),
    Array.from({ length: 5 }, () => Object.assign(oy(), { mevki: 'OS', reyting: 66 })),
    Array.from({ length: 2 }, () => Object.assign(oy(), { mevki: 'SNT', reyting: 70, yas: 27 })));
  const benimK6 = Array.from({ length: 16 }, () => Object.assign(oy(), { mevki: 'OS', reyting: 72, yas: 27 }));
  const ligK6 = ligKur(benimK6, kadroK6);
  const cK6 = teklifiDegerlendir({ id: 'k6', kimden: 'a', kime: 'b', verilen: [benimK6[0]], istenen: [kadroK6[12]], nakit: 0 }, ligK6, kur);
  ok('K6: yapay son forvetlerinden birini (2 -> 1) piyasa degeri yuksek orta sahaya bile VERMEZ', !cK6.kabul && cK6.kademe === 'kadro',
     JSON.stringify({ kabul: cK6.kabul, kademe: cK6.kademe, sebep: cK6.sebep }));

  

  let k3Kabul = 0;
  for (let i = 0; i < 50; i++) {
    const A = kadroUret(), B = kadroUret();
    [2, 3, 9].forEach(j => { A[j].reyting = 75; A[j].yas = 27; });
    B[14].reyting = 90; B[14].yas = 27; B[3].reyting = 60; B[10].reyting = 60;
    const lig = ligKur(A, B);
    const c = teklifiDegerlendir({ id: 'k3-' + i, kimden: 'a', kime: 'b', verilen: [A[2], A[3], A[9]],
      istenen: [B[14], B[3], B[10]], nakit: 0 }, lig, kur);
    if (c.kabul) k3Kabul++;
  }
  ok('K3: uc orta oyuncuya (3x75) yildiz + iki yedek (90+60+60) VERILMEZ (50 tohum)', k3Kabul === 0, k3Kabul + ' / 50 kabul');

  

  let k4Kabul = 0, k4Saglam = 0;
  for (let i = 0; i < 40; i++) {
    const A = kadroUret(), B = kadroUret();
    A[14].reyting = 85; A[14].yas = 27; B[14].reyting = 84; B[14].yas = 27;
    const lig = ligKur(A, B);
    lig.fikstur = Array.from({ length: 14 }, () => []); lig.oynananHafta = 4;
    const t = { id: 'k4-' + i, kimden: 'a', kime: 'b', verilen: [A[14]], istenen: [B[14]], nakit: 0 };
    if (teklifiDegerlendir(t, lig, kur).kabul) k4Saglam++;           
    lig.kondisyonDefteri = { oyuncu: { [A[14].id]: { kalanHafta: 6 } } };
    if (teklifiDegerlendir(t, lig, kur).kabul) k4Kabul++;
  }
  ok('K4: 6 hafta sakat 85lik, saglam 84luge takas EDILEMEZ (40 tohum)', k4Kabul === 0,
     k4Kabul + ' / 40 kabul (saglamken ' + k4Saglam + ' / 40)');

  const o92 = { id: 'p92', reyting: 92, yas: 26, mevki: 'SNT' }, o81 = { id: 'p81', reyting: 81, yas: 26, mevki: 'SNT' };
  const pd = piyasaDengesi({ verilen: [o92], istenen: [o81], nakit: 0 }, kur);
  ok('92/81 deger orani ekranda ve fiyat egrisinde ayni', Math.abs(pd.oran - fiyat(o92, e) / fiyat(o81, e)) < 0.01,
     pd.oran + ' / ' + (fiyat(o92, e) / fiyat(o81, e)).toFixed(3));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
