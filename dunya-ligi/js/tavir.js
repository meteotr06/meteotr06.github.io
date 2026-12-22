// MAC TAVRI — Sezonun Maci / Normal / Rahat Oyna. ARASTIRMA-EN-IYILER ilk 10'un 3. maddesi (Hattrick 'maç tavrı'
// emsali, HT4 [D+]). 24 Kas 2026. Olcut: baskin secenek YOK (prim.js'in 13 Kas'ta yasadigi "her zaman en iyisi"
// kusuru tekrarlanmasin) — tavir-olcum.js 1.960 macla olcer.
//   sezonunMaci : bu mac guc +sezonunMaciGuc, sonraki sezonunMaciMac mac moral -sezonunMaciMoral, sezonda sezonunMaciHak kez
//   rahat       : bu mac guc -rahatGuc, sonraki rahatMac mac moral +rahatMoral (dinlenme)
// SAF + KAYITTAN: secim lig.tavirDefteri.secim'de, oynanan tavirlar gecmis'te; sonraki etkiler her hafta GECMISTEN
// hesaplanir (moral defteri her hafta bastan kuruldugu icin biriktirme yok). Yapay takimlar tavir kullanmaz.

import { gucCarpani, moralAcikMi } from './moral.js?v=1797966499';

export const VARSAYILAN_TAVIR = {
  acik: true,
  /* 0,06 -> 0,10 (24 Kas, gol orani 1,19 kalibrasyonundan sonra OLCULDU): 0,06 ile 'en guclu rakibe SM' +0,20 puan/sezon,
     'ilk firsat' +0,23 — secim onemini yitirmisti. 0,10 ile +0,63 / +0,20 (SH ~0,4; ayrim zayif ama yonu dogru). */
  sezonunMaciGuc: 0.10, sezonunMaciMoral: 5, sezonunMaciMac: 3, sezonunMaciHak: 2,
  /* R-2 (24 Kas aksam): 35 sezonluk olcumler YETERSIZDI (SH ~0,5; '+0,2 basa bas' ve '-0,71' hukumleri 105 sezonda degisti) -> hepsi
     105 sezonla yeniden ayarlandi, fayda yorgunluga oranli (yorgunlukPayi). Secilen: guc -0,04 · moral +7 (2 mac) · yorgunluk %100 · sakatlik %30
     (en cok, yorgunlukta). DIKKAT: bu ayar AYNI 105 tohumda denenen 8 ayar arasindan secildi; o veride -0,19 / -0,81 puan ve sakatlik
     -%12 / -%19 gorunuyordu (secim yanliligi). BAGIMSIZ DOGRULAMA (secimde kullanilmayan 'dogrulama-A' ve 'dogrulama-B' havuzlari, 2 x 105 sezon):
     kadro yorgunken -0,32 +- 0,25 ve +0,03 +- 0,23 (ort. -0,15 +- 0,17), sakatlik ~-%9; her hafta rahat -0,88 +- 0,29 ve -0,66 +- 0,27
     (ort. -0,77 +- 0,20), sakatlik ~-%15. Puan hukumu tutuyor, sakatlik faydasi secim verisinde abartiliydi.
     29 Kas 2026 YENIDEN OLCULDU (varsayilan motor-2 + K-DL18 gercekci kondisyon, 2 x 105 sezon): her hafta rahat -1,35 +- 0,63 ve
     -1,05 +- 0,70 (birlesik -1,21 +- 0,47), sakatlik -%8 / -%13. Ara olcum: eski kondisyonla motor-2'de rahat BASKINDI (+1,14 +- 0,46). */
  rahatGuc: 0.04, rahatMoral: 7, rahatMac: 2,
  /* R-1 (24 Kas aksam, kullanici karari K-DL1 'fayda ekle'; ARASTIRMA-DINLENME-SAKATLIK.md): yogun takvim performanstan cok
     SAKATLIGI (cogu kas) etkiler; yorgunlugu en cok yuksek siddetli eylemler belirler (Nedelec 2014). Rahat oynanan macta
     oynayanlarin mac yorgunlugu ve sakatlik riski azalir. Sayilar TAHMIN, olcumle ayarlanir (tavir-olcum.js). */
  rahatYorgunlukAzaltma: 1.0, rahatSakatlikAzaltma: 0.30,
  /* R-2 (24 Kas aksam, 105 sezon olcumu): fayda YORGUNLUGA oranli. Eskiden dinc oyuncuda da tam isliyordu -> her hafta rahat
     oynamak neredeyse bedavaydi (0,03 gucle +0,13 +- 0,29 puan, sakatlik -%27). Kondisyon rahatYorgunEsik (95) ve ustunde pay 0,
     rahatYorgunEsik - rahatYorgunAralik (65) ve altinda pay 1, arada dogrusal. */
  rahatYorgunEsik: 95, rahatYorgunAralik: 30,
};

/** R-2: oyuncunun Rahat oyna faydasindan alacagi pay (0-1); yalniz yorgunluga bagli. */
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
  for (const k of ['rahatYorgunlukAzaltma', 'rahatSakatlikAzaltma']) a[k] = Math.min(1, Math.max(0, Number(a[k]) || 0));   // Ö-7l: motor, kart ve mac kaydi ayni degeri okur
  return a;
}

function defter(lig) {
  lig.tavirDefteri = lig.tavirDefteri || { secim: {}, gecmis: [] };
  lig.tavirDefteri.secim = lig.tavirDefteri.secim || {};
  lig.tavirDefteri.gecmis = lig.tavirDefteri.gecmis || [];
  return lig.tavirDefteri;
}

/** TEK KAPI (8 Ara 2026, iki kullanici karari: SM-MORAL + TV-MORAL 'o da gizlensin'): mac tavri yalniz tavir VE moral acikken var.
    Sezonun maci ve Rahat oynanin gucu ve moral etkisi moral defteri uzerinden isler; moral kapaliyken Rahat yalniz kondisyon faydasi
    veren bedelsiz (baskin) secenek olurdu. Kapaliyken: secilemez, bekleyen secim islenmez (hak dusmez, kayda yazilmaz), ekranda kart yok. */
export function tavirAcikMi(kurallar) { return !!tavirAyari(kurallar).acik && moralAcikMi(kurallar); }

/** Bu sezon kalan 'Sezonun maci' hakki. */
export function tavirKalanHak(lig, takimId, kurallar) {
  const a = tavirAyari(kurallar);
  const g = ((lig && lig.tavirDefteri && lig.tavirDefteri.gecmis) || [])
    .filter(x => x.takim === takimId && x.tavir === 'sezonunMaci' && (x.sezon || null) === ((lig && lig.sezon) || null)).length;
  return Math.max(0, (Number(a.sezonunMaciHak) || 0) - g);
}

/** Bu takimin siradaki mac icin secili tavri ('normal' ise kayit yok). */
export function tavirSecimi(lig, takimId) {
  const s = lig && lig.tavirDefteri && lig.tavirDefteri.secim && lig.tavirDefteri.secim[takimId];
  return (s && s.hafta === (Number(lig.oynananHafta) || 0) + 1) ? s.tavir : 'normal';
}

export function tavirSec(lig, takimId, tavir, kurallar) {
  const a = tavirAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Maç tavrı kapalı.' };
  if (typeof tavir !== 'string' || !Object.prototype.hasOwnProperty.call(TAVIRLAR, tavir)) return { tamam: false, sebep: 'Böyle bir tavır yok.' };   // Ö-7a
  if (!lig || !(lig.takimlar || []).some(t => t.id === takimId)) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const hafta = (Number(lig.oynananHafta) || 0) + 1;
  if (hafta > (lig.fikstur || []).length) return { tamam: false, sebep: 'Sezon bitti; tavır seçilecek maç yok.' };
  /* N-6h: BAY haftasi — haftanin mac listesi varsa ve takim yoksa secim yapilamaz (liste yoksa bilinmiyor, engellenmez). */
  { const hf = lig.fikstur[hafta - 1]; const ml = Array.isArray(hf) ? hf : (hf && hf.maclar) || [];
    if (tavir !== 'normal' && ml.length && !ml.some(m => m && (m.ev === takimId || m.dep === takimId))) return { tamam: false, sebep: 'Bu hafta maçın yok (BAY); tavır seçilemez.' }; }
  const d = defter(lig);
  if (tavir === 'normal') { delete d.secim[takimId]; return { tamam: true, tavir, hafta }; }
  if (!tavirAcikMi(kurallar)) return { tamam: false, sebep: 'Moral kapalı olduğu için maç tavrı seçilemez; takım Normal oynar.' };   // SM/TV-MORAL (Normal yukarida: bekleyeni siler)
  if (tavir === 'sezonunMaci' && tavirKalanHak(lig, takimId, kurallar) <= 0) return { tamam: false, sebep: 'Bu sezon Sezonun maçı hakkın bitti.' };
  d.secim[takimId] = { hafta, tavir };
  return { tamam: true, tavir, hafta };
}

const yeniden = (d, kurallar) => {
  const taban = gucCarpani(d, kurallar);
  d.gucCarpani = Math.round(taban * (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1) * 10000) / 10000;
};

/** Defter tazelendikten SONRA, primlerden ONCE: gecmis tavirlarin moral etkisi (bir kez). */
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
      /* D (aksam denetimi): pencere MAC sayar (hafta degil) — BAY haftasi cezayi/faydayi yutmasin. geride = SM/rahat macindan
         sonra bu takimin OYNADIGI mac sayisi (bu sezonun sonuclari; sonraki maca etki: geride < N). */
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

/** Primlerden SONRA (son carpan): bu haftanin secili tavri tum oyuncularin guc carpanina biner (bir kez). */
export function tavirGucunuIsle(lig, kurallar) {
  const a = tavirAyari(kurallar);
  if (!tavirAcikMi(kurallar) || !lig || !lig.tavirDefteri || !lig.moralDefteri || !lig.moralDefteri.durumlar) return 0;
  const durumlar = lig.moralDefteri.durumlar;
  let n = 0;
  for (const t of lig.takimlar || []) {
    const tv = tavirSecimi(lig, t.id);
    const k = tv === 'sezonunMaci' ? 1 + a.sezonunMaciGuc : tv === 'rahat' ? 1 - a.rahatGuc : 1;
    if (k === 1) continue;
    /* 0a (8 Ara): kayit ISLENEN gucu yazsin diye isaret. Moral kapaliyken (moralDefteri yok) buraya gelinmez -> kayit guc 0. */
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

/** Maclardan SONRA (oynananHafta artmis): oynanan secimi gecmise ve mac kaydina yazar. */
export function tavirHaftasiniKapat(lig, haftaSonuclari, kurallar) {
  if (!lig || !lig.tavirDefteri) return 0;
  const a = tavirAyari(kurallar);
  const d = lig.tavirDefteri, h = Number(lig.oynananHafta) || 0;
  let n = 0;
  /* N-6h: tavir KAPALIYKEN guc/moral hic islenmedi -> bekleyen secim kayda yazilmaz, hak dusmez; secim temizlenir.
     SM/TV-MORAL: moral kapaliyken de ayni (tek kapi tavirAcikMi) — Rahat kaydi kondisyonun yorgunluk/sakatlik faydasini da acardi. */
  if (!tavirAcikMi(kurallar)) { for (const [takim, x] of Object.entries(d.secim || {})) if (x && x.hafta === h) delete d.secim[takim]; return 0; }
  for (const [takim, s] of Object.entries(d.secim || {})) {
    if (!s || s.hafta !== h) continue;
    d.gecmis.push({ takim, hafta: h, tavir: s.tavir, sezon: lig.sezon || null });
    const guc = !s.gucIslendi ? 0 : s.tavir === 'sezonunMaci' ? a.sezonunMaciGuc : -a.rahatGuc;   // 0a: islenmeyen guc kayda yazilmaz
    /* B: rahat faydasi kayda — yalniz kondisyon acikken uygulanir (kondisyon.js R-1); metin bunu kayittan okur. */
    const ka = (kurallar && kurallar.kondisyon) || {}, kondAcik = ka.acik === undefined ? true : !!ka.acik;
    const fayda = (s.tavir === 'rahat' && kondAcik) ? { yorgunlukAzaltma: Number(a.rahatYorgunlukAzaltma) || 0, sakatlikAzaltma: Number(a.rahatSakatlikAzaltma) || 0 } : {};
    for (const m of haftaSonuclari || []) {
      if (m.ev === takim) m.evTavir = Object.assign({ tavir: s.tavir, guc }, fayda);
      if (m.dep === takim) m.depTavir = Object.assign({ tavir: s.tavir, guc }, fayda);
    }
    delete d.secim[takim]; n++;
  }
  /* Ö-7j: bu sezonun kayitlari KESILMEZ (hak buradan sayilir); yalniz eski sezonlar son 200 kayitla sinirli. */
  const buS = lig.sezon || null;
  d.gecmis = d.gecmis.filter(x => (x.sezon || null) !== buS).slice(-200).concat(d.gecmis.filter(x => (x.sezon || null) === buS));
  return n;
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function tavirSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = {};
  const L = { sezon: 'S', oynananHafta: 3, fikstur: new Array(14).fill([]), takimlar: [{ id: 'A', kadro: [{ id: 'a1' }, { id: 'a2' }] }, { id: 'B', kadro: [{ id: 'b1' }] }] };
  /* Ö-7a: dis veriden gelen tavir (cevrimici karar) turune bakilmadan okunuyordu: 'constructor' gecerli sayiliyor, {toString:1} TypeError atiyordu. */
  { const dene = x => { try { return tavirSec(L, 'A', x, kur).tamam; } catch (e) { return 'HATA'; } };
    const sonuc = ['constructor', 'toString', '__proto__', ['rahat'], { toString: 1 }, null, 7, ''].map(dene);
    ok('Ö-7a: yalniz kendi tavir adlari (metin) kabul edilir; nesne, dizi, constructor reddedilir, hata atmaz', sonuc.every(x => x === false) && !(L.tavirDefteri && L.tavirDefteri.secim && L.tavirDefteri.secim.A), JSON.stringify(sonuc)); }
  /* Ö-7j: gecmis butun takimlar icin ortak son 200 kayda kesiliyordu; 20 takimli ligde Sezonun maci hakki sezon icinde geri geliyordu. */
  { const tk = Array.from({ length: 20 }, (_, i) => ({ id: 'T' + i, kadro: [] }));
    const C = { sezon: 'C', oynananHafta: 0, fikstur: new Array(38).fill([]), takimlar: tk };
    for (let hf = 0; hf < 14; hf++) { for (const t of tk) tavirSec(C, t.id, hf < 2 ? 'sezonunMaci' : 'rahat', kur); C.oynananHafta++; tavirHaftasiniKapat(C, [], kur); }
    const kalan = tavirKalanHak(C, 'T0', kur), adet = C.tavirDefteri.gecmis.length;
    C.sezon = 'C2'; C.oynananHafta = 0; tavirSec(C, 'T0', 'rahat', kur); C.oynananHafta = 1; tavirHaftasiniKapat(C, [], kur);
    ok('Ö-7j: 20 takim x 14 hafta: kullanilan Sezonun maci hakki geri GELMEZ (0); eski sezon kayitlari 200 ile sinirli', kalan === 0 && C.tavirDefteri.gecmis.length <= 201, JSON.stringify({ kalan, adet, yeniSezon: C.tavirDefteri.gecmis.length })); }
  /* Ö-7l: motor 0-1 arasina kirpiyordu, kart ve mac kaydi ham degeri yaziyordu (yuzde 150). */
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
  /* D sonrasi pencere MAC sayar: SM (4. hafta) sonrasi A nin 3 maci oynandi (5, 6, 7) -> etki biter. */
  L.sonuclar = [5, 6, 7].map(h => ({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 0 }));
  L.oynananHafta = 7; L.moralDefteri = { durumlar: { a1: { moral: 60, gucCarpani: 1 } } };
  tavirMoraliniIsle(L, kur);
  ok('3 mac sonra etki biter', L.moralDefteri.durumlar.a1.moral === 60);
  L.tavirDefteri.gecmis.push({ takim: 'A', hafta: 5, tavir: 'sezonunMaci', sezon: 'S' });
  ok('hak sinirli: 2 kullanimdan sonra secilemez', tavirKalanHak(L, 'A', kur) === 0 && !tavirSec(L, 'A', 'sezonunMaci', kur).tamam);
  ok('rahat oyna her zaman secilebilir, normal secimi siler', tavirSec(L, 'A', 'rahat', kur).tamam && tavirSec(L, 'A', 'normal', kur).tamam && tavirSecimi(L, 'A') === 'normal');
  L.sezon = 'S2';
  ok('yeni sezonda hak yenilenir (gecen sezonun kaydi sayilmaz)', tavirKalanHak(L, 'A', kur) === 2);
  /* D (aksam denetimi, 2 mercek): moral penceresi HAFTA sayiyordu; BAY haftasi 'sonraki 3 mac' cezasinin birini yutuyordu.
     5. hafta SM, 6. hafta BAY, 7 ve 8 oynandi -> 9. hafta maci hala cezali olmali (3. mac). */
  { const mk = h => ({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 0 });
    const L3 = { sezon: 'S', oynananHafta: 8, fikstur: new Array(14).fill([]), takimlar: [{ id: 'A', kadro: [{ id: 'a1' }] }, { id: 'B', kadro: [] }],
      sonuclar: [mk(5), mk(7), mk(8)], tavirDefteri: { secim: {}, gecmis: [{ takim: 'A', hafta: 5, tavir: 'sezonunMaci', sezon: 'S' }] },
      moralDefteri: { durumlar: { a1: { moral: 60, gucCarpani: 1 } } } };
    tavirMoraliniIsle(L3, kur);
    ok('D: BAY haftasi pencereyi yutmaz — SM sonrasi 3. MAC (9. hafta) hala moral -5', L3.moralDefteri.durumlar.a1.moral === 55, String(L3.moralDefteri.durumlar.a1.moral)); }
  /* N-6h (24 Kas ogle denetimi): (a) BAY haftasinda (takimin maci yok) tavir secilebiliyordu; (b) tavir KAPALIYKEN bekleyen
     secim oynaninca kayda "guc %10 arttı" diye yaziliyor ve Sezonun maci hakki dusuyordu (oysa guc hic islenmedi). */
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
  /* 0a (8 Ara gece, psikoloji sentezi Adim 0): MORAL KAPALI + tavir acik -> moralDefteri yok, guc HIC islenmiyor; ama mac kaydi
     guc 0,10 yaziyor, mac nedeni 'guc yuzde 10 artti' diyordu. Kayit artik ISLENEN gucu yazar. Degismeyen: moral acikken 0,10. */
  { const yap = md => ({ sezon: 'S', oynananHafta: 0, fikstur: [{ hafta: 1, maclar: [{ ev: 'A', dep: 'B' }] }],
      takimlar: [{ id: 'A', kadro: [{ id: 'a1' }] }, { id: 'B', kadro: [] }], moralDefteri: md });
    const oyna = L => { tavirSec(L, 'A', 'sezonunMaci', kur); tavirGucunuIsle(L, kur); L.oynananHafta = 1; const m = { ev: 'A', dep: 'B', hafta: 1 }; tavirHaftasiniKapat(L, [m], kur); return m.evTavir || null; };
    const kap = oyna(yap(null)), L6 = yap({ durumlar: { a1: { moral: 60, gucCarpani: 1 } } }), ac = oyna(L6);
    ok('0a: moral KAPALIYKEN sezonun maci kaydi guc 0 yazar (guc islenmedi)', !!kap && kap.tavir === 'sezonunMaci' && kap.guc === 0, JSON.stringify(kap));
    ok('0a (degismeyen): moral acikken kayit 0,10 ve oyuncu gucu 1,1', !!ac && ac.guc === 0.1 && L6.moralDefteri.durumlar.a1.gucCarpani === 1.1, JSON.stringify([ac, L6.moralDefteri.durumlar.a1])); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}

/* SM/TV-MORAL sinamasi (8 Ara 2026) tavir-olcum.js'te: tavirMoralSinamasi. Burada degil, cunku dinamik ice aktarmalari
   (prim-olcum.js) sunucu motor paketine (araclar/sunucu-paketi.py) giriyordu. */
