 
 
 
 
 
 
 

import { gucCarpani, moralAcikMi } from './moral.js?v=143066390915068';

export const VARSAYILAN_TAVIR = {
  acik: true,
  

  sezonunMaciGuc: 0.10, sezonunMaciMoral: 5, sezonunMaciMac: 3, sezonunMaciHak: 2,
  

  rahatGuc: 0.04, rahatMoral: 7, rahatMac: 2,
  

  rahatYorgunlukAzaltma: 1.0, rahatSakatlikAzaltma: 0.30,
  

  rahatYorgunEsik: 95, rahatYorgunAralik: 30,
};

 
export function yorgunlukPayi(kondisyon, a) {
  const k = Number(kondisyon), e = Number(a && a.rahatYorgunEsik), r = Number(a && a.rahatYorgunAralik);
  if (!Number.isFinite(k)) return 0;
  return Math.max(0, Math.min(1, ((Number.isFinite(e) ? e : 95) - k) / Math.max(1, Number.isFinite(r) ? r : 30)));
}
export const TAVIRLAR = {
  normal: { ad: 'Normal' },
  sezonunMaci: { ad: 'Sezonun maçı' },
  rahat: { ad: 'Rahat oyna' },
};

export function tavirAyari(kurallar) {
  const a = Object.assign({}, VARSAYILAN_TAVIR, (kurallar && kurallar.tavir) || {});
  for (const k of ['rahatYorgunlukAzaltma', 'rahatSakatlikAzaltma']) a[k] = Math.min(1, Math.max(0, Number(a[k]) || 0));    
  return a;
}

function defter(lig) {
  lig.tavirDefteri = lig.tavirDefteri || { secim: {}, gecmis: [] };
  lig.tavirDefteri.secim = lig.tavirDefteri.secim || {};
  lig.tavirDefteri.gecmis = lig.tavirDefteri.gecmis || [];
  return lig.tavirDefteri;
}



export function tavirAcikMi(kurallar) { return !!tavirAyari(kurallar).acik && moralAcikMi(kurallar); }

 
export function tavirKalanHak(lig, takimId, kurallar) {
  const a = tavirAyari(kurallar);
  const g = ((lig && lig.tavirDefteri && lig.tavirDefteri.gecmis) || [])
    .filter(x => x.takim === takimId && x.tavir === 'sezonunMaci' && (x.sezon || null) === ((lig && lig.sezon) || null)).length;
  return Math.max(0, (Number(a.sezonunMaciHak) || 0) - g);
}

 
export function tavirSecimi(lig, takimId) {
  const s = lig && lig.tavirDefteri && lig.tavirDefteri.secim && lig.tavirDefteri.secim[takimId];
  return (s && s.hafta === (Number(lig.oynananHafta) || 0) + 1) ? s.tavir : 'normal';
}

export function tavirSec(lig, takimId, tavir, kurallar) {
  const a = tavirAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Maç tavrı kapalı.' };
  if (typeof tavir !== 'string' || !Object.prototype.hasOwnProperty.call(TAVIRLAR, tavir)) return { tamam: false, sebep: 'Böyle bir tavır yok.' };    
  if (!lig || !(lig.takimlar || []).some(t => t.id === takimId)) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const hafta = (Number(lig.oynananHafta) || 0) + 1;
  if (hafta > (lig.fikstur || []).length) return { tamam: false, sebep: 'Sezon bitti; tavır seçilecek maç yok.' };
   
  { const hf = lig.fikstur[hafta - 1]; const ml = Array.isArray(hf) ? hf : (hf && hf.maclar) || [];
    if (tavir !== 'normal' && ml.length && !ml.some(m => m && (m.ev === takimId || m.dep === takimId))) return { tamam: false, sebep: 'Bu hafta maçın yok (BAY); tavır seçilemez.' }; }
  const d = defter(lig);
  if (tavir === 'normal') { delete d.secim[takimId]; return { tamam: true, tavir, hafta }; }
  if (!tavirAcikMi(kurallar)) return { tamam: false, sebep: 'Moral kapalı olduğu için maç tavrı seçilemez; takım Normal oynar.' };    
  if (tavir === 'sezonunMaci' && tavirKalanHak(lig, takimId, kurallar) <= 0) return { tamam: false, sebep: 'Bu sezon Sezonun maçı hakkın bitti.' };
  d.secim[takimId] = { hafta, tavir };
  return { tamam: true, tavir, hafta };
}

const yeniden = (d, kurallar) => {
  const taban = gucCarpani(d, kurallar);
  d.gucCarpani = Math.round(taban * (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1) * 10000) / 10000;
};

 
export function tavirMoraliniIsle(lig, kurallar) {
  const a = tavirAyari(kurallar);
  if (!tavirAcikMi(kurallar) || !lig || !lig.tavirDefteri || !lig.moralDefteri || !lig.moralDefteri.durumlar) return 0;
  const durumlar = lig.moralDefteri.durumlar, enAz = Number(((kurallar || {}).moral || {}).moralEnAz) || 25,
    enCok = Number(((kurallar || {}).moral || {}).moralEnCok) || 95;
  const oynanan = Number(lig.oynananHafta) || 0;
  let n = 0;
  for (const t of lig.takimlar || []) {
    let delta = 0;
    for (const g of lig.tavirDefteri.gecmis || []) {
      if (g.takim !== t.id || (g.sezon || null) !== (lig.sezon || null)) continue;
      

      const geride = (lig.sonuclar || []).filter(m => m && (m.ev === t.id || m.dep === t.id) && (Number(m.hafta) || 0) > g.hafta && (Number(m.hafta) || 0) <= oynanan).length;
      if (g.tavir === 'sezonunMaci' && geride >= 0 && geride < a.sezonunMaciMac) delta -= a.sezonunMaciMoral;
      if (g.tavir === 'rahat' && geride >= 0 && geride < a.rahatMac) delta += a.rahatMoral;
    }
    if (!delta) continue;
    for (const o of t.kadro || []) {
      const d = o && durumlar[o.id];
      if (!d || d.tavirMoralIslendi) continue;
      d.moral = Math.max(enAz, Math.min(enCok, Math.round(((Number(d.moral) || 60) + delta) * 10) / 10));
      yeniden(d, kurallar);
      d.tavirMoralIslendi = true; n++;
    }
  }
  return n;
}

 
export function tavirGucunuIsle(lig, kurallar) {
  const a = tavirAyari(kurallar);
  if (!tavirAcikMi(kurallar) || !lig || !lig.tavirDefteri || !lig.moralDefteri || !lig.moralDefteri.durumlar) return 0;
  const durumlar = lig.moralDefteri.durumlar;
  let n = 0;
  for (const t of lig.takimlar || []) {
    const tv = tavirSecimi(lig, t.id);
    const k = tv === 'sezonunMaci' ? 1 + a.sezonunMaciGuc : tv === 'rahat' ? 1 - a.rahatGuc : 1;
    if (k === 1) continue;
     
    { const sec = lig.tavirDefteri.secim && lig.tavirDefteri.secim[t.id]; if (sec) sec.gucIslendi = true; }
    for (const o of t.kadro || []) {
      const d = o && durumlar[o.id];
      if (!d || d.tavirGucIslendi) continue;
      d.gucCarpani = Math.round((Number(d.gucCarpani) || 1) * k * 10000) / 10000;
      d.tavirGucIslendi = true; n++;
    }
  }
  return n;
}

 
export function tavirHaftasiniKapat(lig, haftaSonuclari, kurallar) {
  if (!lig || !lig.tavirDefteri) return 0;
  const a = tavirAyari(kurallar);
  const d = lig.tavirDefteri, h = Number(lig.oynananHafta) || 0;
  let n = 0;
  

  if (!tavirAcikMi(kurallar)) { for (const [takim, x] of Object.entries(d.secim || {})) if (x && x.hafta === h) delete d.secim[takim]; return 0; }
  for (const [takim, s] of Object.entries(d.secim || {})) {
    if (!s || s.hafta !== h) continue;
    d.gecmis.push({ takim, hafta: h, tavir: s.tavir, sezon: lig.sezon || null });
    const guc = !s.gucIslendi ? 0 : s.tavir === 'sezonunMaci' ? a.sezonunMaciGuc : -a.rahatGuc;    
     
    const ka = (kurallar && kurallar.kondisyon) || {}, kondAcik = ka.acik === undefined ? true : !!ka.acik;
    const fayda = (s.tavir === 'rahat' && kondAcik) ? { yorgunlukAzaltma: Number(a.rahatYorgunlukAzaltma) || 0, sakatlikAzaltma: Number(a.rahatSakatlikAzaltma) || 0 } : {};
    for (const m of haftaSonuclari || []) {
      if (m.ev === takim) m.evTavir = Object.assign({ tavir: s.tavir, guc }, fayda);
      if (m.dep === takim) m.depTavir = Object.assign({ tavir: s.tavir, guc }, fayda);
    }
    delete d.secim[takim]; n++;
  }
   
  const buS = lig.sezon || null;
  d.gecmis = d.gecmis.filter(x => (x.sezon || null) !== buS).slice(-200).concat(d.gecmis.filter(x => (x.sezon || null) === buS));
  return n;
}

 
export function tavirSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = {};
  const L = { sezon: 'S', oynananHafta: 3, fikstur: new Array(14).fill([]), takimlar: [{ id: 'A', kadro: [{ id: 'a1' }, { id: 'a2' }] }, { id: 'B', kadro: [{ id: 'b1' }] }] };
   
  { const dene = x => { try { return tavirSec(L, 'A', x, kur).tamam; } catch (e) { return 'HATA'; } };
    const sonuc = ['constructor', 'toString', '__proto__', ['rahat'], { toString: 1 }, null, 7, ''].map(dene);
    ok('Ö-7a: yalniz kendi tavir adlari (metin) kabul edilir; nesne, dizi, constructor reddedilir, hata atmaz', sonuc.every(x => x === false) && !(L.tavirDefteri && L.tavirDefteri.secim && L.tavirDefteri.secim.A), JSON.stringify(sonuc)); }
   
  { const tk = Array.from({ length: 20 }, (_, i) => ({ id: 'T' + i, kadro: [] }));
    const C = { sezon: 'C', oynananHafta: 0, fikstur: new Array(38).fill([]), takimlar: tk };
    for (let hf = 0; hf < 14; hf++) { for (const t of tk) tavirSec(C, t.id, hf < 2 ? 'sezonunMaci' : 'rahat', kur); C.oynananHafta++; tavirHaftasiniKapat(C, [], kur); }
    const kalan = tavirKalanHak(C, 'T0', kur), adet = C.tavirDefteri.gecmis.length;
    C.sezon = 'C2'; C.oynananHafta = 0; tavirSec(C, 'T0', 'rahat', kur); C.oynananHafta = 1; tavirHaftasiniKapat(C, [], kur);
    ok('Ö-7j: 20 takim x 14 hafta: kullanilan Sezonun maci hakki geri GELMEZ (0); eski sezon kayitlari 200 ile sinirli', kalan === 0 && C.tavirDefteri.gecmis.length <= 201, JSON.stringify({ kalan, adet, yeniSezon: C.tavirDefteri.gecmis.length })); }
   
  { const a = tavirAyari({ tavir: { rahatYorgunlukAzaltma: 1.5, rahatSakatlikAzaltma: -2 } });
    ok('Ö-7l: rahat fayda oranlari tek kapida 0-1 arasina kirpilir (1,5 -> 1, -2 -> 0)', a.rahatYorgunlukAzaltma === 1 && a.rahatSakatlikAzaltma === 0, a.rahatYorgunlukAzaltma + ' / ' + a.rahatSakatlikAzaltma); }
  ok('sezonun maci secilir, siradaki hafta icin', tavirSec(L, 'A', 'sezonunMaci', kur).tamam && tavirSecimi(L, 'A') === 'sezonunMaci');
  L.moralDefteri = { durumlar: { a1: { moral: 60, gucCarpani: 1 }, a2: { moral: 60, gucCarpani: 1 }, b1: { moral: 60, gucCarpani: 1 } } };
  tavirGucunuIsle(L, kur); tavirGucunuIsle(L, kur);
  ok('bu macin gucu +%10 (yalniz secen takim, bir kez)', L.moralDefteri.durumlar.a1.gucCarpani === 1.1 && L.moralDefteri.durumlar.b1.gucCarpani === 1,
     JSON.stringify(L.moralDefteri.durumlar));
  L.oynananHafta = 4; const mac = { ev: 'A', dep: 'B', hafta: 4 };
  tavirHaftasiniKapat(L, [mac], kur);
  ok('oynaninca gecmise ve mac kaydina yazilir, secim silinir', L.tavirDefteri.gecmis.length === 1 && mac.evTavir && mac.evTavir.tavir === 'sezonunMaci'
     && tavirSecimi(L, 'A') === 'normal');
  L.moralDefteri = { durumlar: { a1: { moral: 60, gucCarpani: 1 }, a2: { moral: 60, gucCarpani: 1 }, b1: { moral: 60, gucCarpani: 1 } } };
  tavirMoraliniIsle(L, kur); tavirMoraliniIsle(L, kur);
  ok('sonraki maclarda moral -5 (bir kez), oteki takim etkilenmez', L.moralDefteri.durumlar.a1.moral === 55 && L.moralDefteri.durumlar.b1.moral === 60,
     JSON.stringify(L.moralDefteri.durumlar.a1));
   
  L.sonuclar = [5, 6, 7].map(h => ({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 0 }));
  L.oynananHafta = 7; L.moralDefteri = { durumlar: { a1: { moral: 60, gucCarpani: 1 } } };
  tavirMoraliniIsle(L, kur);
  ok('3 mac sonra etki biter', L.moralDefteri.durumlar.a1.moral === 60);
  L.tavirDefteri.gecmis.push({ takim: 'A', hafta: 5, tavir: 'sezonunMaci', sezon: 'S' });
  ok('hak sinirli: 2 kullanimdan sonra secilemez', tavirKalanHak(L, 'A', kur) === 0 && !tavirSec(L, 'A', 'sezonunMaci', kur).tamam);
  ok('rahat oyna her zaman secilebilir, normal secimi siler', tavirSec(L, 'A', 'rahat', kur).tamam && tavirSec(L, 'A', 'normal', kur).tamam && tavirSecimi(L, 'A') === 'normal');
  L.sezon = 'S2';
  ok('yeni sezonda hak yenilenir (gecen sezonun kaydi sayilmaz)', tavirKalanHak(L, 'A', kur) === 2);
  

  { const mk = h => ({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 0 });
    const L3 = { sezon: 'S', oynananHafta: 8, fikstur: new Array(14).fill([]), takimlar: [{ id: 'A', kadro: [{ id: 'a1' }] }, { id: 'B', kadro: [] }],
      sonuclar: [mk(5), mk(7), mk(8)], tavirDefteri: { secim: {}, gecmis: [{ takim: 'A', hafta: 5, tavir: 'sezonunMaci', sezon: 'S' }] },
      moralDefteri: { durumlar: { a1: { moral: 60, gucCarpani: 1 } } } };
    tavirMoraliniIsle(L3, kur);
    ok('D: BAY haftasi pencereyi yutmaz — SM sonrasi 3. MAC (9. hafta) hala moral -5', L3.moralDefteri.durumlar.a1.moral === 55, String(L3.moralDefteri.durumlar.a1.moral)); }
  

  const L2 = { sezon: 'S', oynananHafta: 0, fikstur: [{ hafta: 1, maclar: [{ ev: 'A', dep: 'B' }] }, { hafta: 2, maclar: [{ ev: 'C', dep: 'A' }] }],
    takimlar: [{ id: 'A', kadro: [] }, { id: 'B', kadro: [] }, { id: 'C', kadro: [] }] };
  const bay = tavirSec(L2, 'C', 'sezonunMaci', kur), var1 = tavirSec(L2, 'A', 'sezonunMaci', kur);
  ok('N-6h: BAY haftasinda (maci yok) tavir SECILEMEZ, maci olan secer', !bay.tamam && /maç/.test(bay.sebep || '') && var1.tamam, JSON.stringify([bay, var1.tamam]));
  const kapali = { tavir: { acik: false } };
  L2.oynananHafta = 1; const m2 = { ev: 'A', dep: 'B', hafta: 1 };
  tavirHaftasiniKapat(L2, [m2], kapali);
  ok('N-6h: tavir KAPALIYKEN bekleyen secim kayda yazilmaz, hak dusmez, secim temizlenir',
    !m2.evTavir && (L2.tavirDefteri.gecmis || []).length === 0 && tavirKalanHak(L2, 'A', kur) === 2 && !(L2.tavirDefteri.secim || {}).A,
    JSON.stringify({ kayit: m2.evTavir || null, gecmis: L2.tavirDefteri.gecmis, secim: L2.tavirDefteri.secim }));
  

  { const yap = md => ({ sezon: 'S', oynananHafta: 0, fikstur: [{ hafta: 1, maclar: [{ ev: 'A', dep: 'B' }] }],
      takimlar: [{ id: 'A', kadro: [{ id: 'a1' }] }, { id: 'B', kadro: [] }], moralDefteri: md });
    const oyna = L => { tavirSec(L, 'A', 'sezonunMaci', kur); tavirGucunuIsle(L, kur); L.oynananHafta = 1; const m = { ev: 'A', dep: 'B', hafta: 1 }; tavirHaftasiniKapat(L, [m], kur); return m.evTavir || null; };
    const kap = oyna(yap(null)), L6 = yap({ durumlar: { a1: { moral: 60, gucCarpani: 1 } } }), ac = oyna(L6);
    ok('0a: moral KAPALIYKEN sezonun maci kaydi guc 0 yazar (guc islenmedi)', !!kap && kap.tavir === 'sezonunMaci' && kap.guc === 0, JSON.stringify(kap));
    ok('0a (degismeyen): moral acikken kayit 0,10 ve oyuncu gucu 1,1', !!ac && ac.guc === 0.1 && L6.moralDefteri.durumlar.a1.gucCarpani === 1.1, JSON.stringify([ac, L6.moralDefteri.durumlar.a1])); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}



