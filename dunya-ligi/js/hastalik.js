/* HASTALIK (22 Ara 2026). Kullanici: "oyuncunun burun akmasina kadar en iyi sekilde". TASARIM-SISTEMLER-22ARA.md parca 1.
   KAYNAK: UEFA ECIS hastalik calismasi (Bjorneboe ve ark. 2016, 73 takim, 1.261.367 oyuncu-gunu): 1,5 hastalik / 1000 oyuncu-gunu,
   oyuncu basina sezonda ~0,4 (KAYNAGIN takvimi; oyunda sezonda 37 hafta islenir ve hasta/sakat cekilise girmez -> olculen 0,354/oyuncu,
   22 Ara denetim H5: GUNLUK oran kaynakla tutuyor 0,998; sezonluk sayi hedef DEGIL, sonuc); solunum %58, sindirim %38 (TOPLAM pay, birincilTur); agir (>4 hafta) %2. %66 minimal (<=3 gun) ve %25 hafif (4-7 gun) onceki
   dosyadan [OZET] (ARASTIRMA-DALGA11-HASTALIK.md). Arastirma: ARASTIRMA-21ARA/oyuncu-modeli-derin.md 4.2 (denetlendi).
   KARAR (kaynaksiz, isaretli): bulasma payi, bagisiklik bandi, hafif hastaligin kondisyon dususu, uzun hastaliklarin hafta araligi.
   KURALLAR (catisma yok):
   - HERKESE AYNI: butun takimlara (botlar dahil) ayni oran; yalniz ileti kullanicinin kulubune gider (gelenkutusu).
   - TEK DEFTER: kondisyon defteri. Uzun hastalik = kalanHafta + bant 'hastalık' (sahaya cikma kapisi zaten oradan);
     hafif hastalik = kondisyon dususu (guc kondisyonCarpani'ndan gecer, ekrandaki 'o anki' guc = macta kullanilan).
   - Hastalik SAKATLIK DEGILDIR: sakatlikSayisi artmaz, nuks acilmaz (kondisyon.js donus dalinda bant 'hastalık' denetimi).
   - Kondisyon modulu kapaliysa hastalik da yoktur (kapali modul yok sayilir).
   - Tohumlu: ayni lig tohumu + sezon + hafta -> ayni sonuc. Gizli bagisiklik oyuncu id'sinden, kayda yazilmaz. */
import { kondisyonAcikMi, kondisyonDefteriHazirla } from './kondisyon.js?v=1797931339';
import { uretec, tohumla } from './simulasyon.js?v=1797931339';

export const VARSAYILAN_HASTALIK = {
  acik: true,
  gunlukOran: 0.0015,          // KAYNAK: 1,5 / 1000 oyuncu-gunu (toplam, bulasma dahil)
  bulasma: 0.03,               // KARAR: ayni hafta solunum hastaligi cikan takimda her takim arkadasina ek olasilik
  bagisiklikBandi: 0.3,        // KARAR: gizli bagisiklik carpani [0,7 - 1,3], ortalama 1
  hafifKondisyon: 20,          // KARAR: hafif hastalik kondisyonu 20 dusurur -> kondisyonCarpani 0,85 tabaninda guc ~ -%3
  tur: [['solunum', 58], ['sindirim', 38], ['diger', 4]],                       // KAYNAK
  siddet: [['hafif', 66, 0, 0], ['kisa', 25, 1, 1], ['orta', 7, 2, 4], ['agir', 2, 5, 8]],   // pay %, en az / en cok hafta (orta, agir araligi KARAR)
};
/* ad: ekranda tek kelime-tek cumle. Sayi yok (gizli derinlik kurali). */
export const HASTALIK_AD = {
  solunum: { hafif: 'burnu akıyor (nezle)', kisa: 'grip', orta: 'ağır grip', agir: 'zatürre' },
  sindirim: { hafif: 'midesi bozuk', kisa: 'mide virüsü', orta: 'besin zehirlenmesi', agir: 'bağırsak enfeksiyonu' },
  diger: { hafif: 'hafif ateşi var', kisa: 'yüksek ateş', orta: 'enfeksiyon', agir: 'uzun süren enfeksiyon' },
};

/* TOHUM KARIŞTIRICI (22 Ara, ÖLÇÜLDÜ): tohumla() (FNV-1a) + uretec() (mulberry32) ilk çıktısı, yalnız hafta ve takım adı farklı
   yapılı tohumlarda sapıyor: aynı lig/sezon, hafta 1-34 × 18 takım, u < 0,00807 → 111 / beklenen 88,9 (+%25); hafta 1000+ ile 796 / 784.
   Oyunda hastalık oranı bu yüzden kaynaktan %16-40 yüksek çıktı. Çözüm: murmur3 fmix32 ile karıştır + ilk iki çıktıyı at. */
const karis = metin => { let h = tohumla(metin); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
export const akis = metin => { const r = uretec(karis(metin)); r(); r(); return r; };
const sayi = (x, v) => (Number.isFinite(Number(x)) ? Number(x) : v);
export function hastalikAyar(kurallar) { return Object.assign({}, VARSAYILAN_HASTALIK, (kurallar && kurallar.hastalik) || {}); }
export function hastalikAcikMi(kurallar) { return !!hastalikAyar(kurallar).acik && kondisyonAcikMi(kurallar); }

/** Gizli bagisiklik carpani (oyuncu id'sinden; 1'den buyuk = daha sik hastalanir). Ekranda SAYI olarak gosterilmez. */
export function bagisiklik(oyuncu, kurallar) {
  const id = String(typeof oyuncu === 'string' ? oyuncu : (oyuncu && oyuncu.id) || ''); if (!id) return 1;
  const b = Math.max(0, Math.min(0.9, sayi(hastalikAyar(kurallar).bagisiklikBandi, 0)));
  return Math.round(((1 - b) + 2 * b * akis('bagisiklik|' + id)()) * 10000) / 10000;
}
const agirlikla = (L, u) => { const top = L.reduce((s, x) => s + x[1], 0); let x = u * top; for (const e of L) { x -= e[1]; if (x < 0) return e; } return L[L.length - 1]; };

/** BİRİNCİL TÜR PAYLARI (22 Ara, denetim H4): a.tur KAYNAK payı TOPLAM vakaya aittir (bulaşma dahil). Bulaşma yalnız solunum ekler;
    birincil çekiliş kaynak payıyla yapılırsa toplamda solunum %67-70 çıkıyordu (ölçüldü). E = bulaşma × (kadro − 1) birincil solunum başına ek vaka;
    birincil solunum x = s / (1 + E(1 − s)) seçilince toplam solunum = x(1+E) / (1 + xE) = s; öteki türler (1 + xE) ile ölçeklenir. */
export function birincilTur(a, kadroSayisi) {
  const top = a.tur.reduce((s, t) => s + t[1], 0) || 1, s = (a.tur.find(t => t[0] === 'solunum') || [0, 0])[1] / top;
  const E = Math.max(0, sayi(a.bulasma, 0)) * Math.max(0, (kadroSayisi || 1) - 1), x = s / (1 + E * (1 - s)), k = 1 + x * E;
  return { x, E, tur: a.tur.map(([ad, p]) => [ad, ad === 'solunum' ? x : (p / top) * k]) };
}
/** Haftalik olasilik: gunluk oran 7 gune; bulasmanin getirdigi ek vaka toplamdan ayrilir (toplam kaynakla esit kalsin). */
export function haftalikOlasilik(a, kadroSayisi, bagK = 1) {
  const b = birincilTur(a, kadroSayisi), ek = 1 + b.x * b.E;   // birincil vaka basina beklenen toplam vaka (birincil solunum payıyla)
  const gun = Math.max(0, sayi(a.gunlukOran, 0)) / ek * bagK;
  return 1 - Math.pow(1 - Math.min(1, gun), 7);
}

/** Ekrandaki 'bu hafta': lig haftası; kupa evresinde + biten kupa turu sayısı (kupa turları lig.oynananHafta'yı ilerletmez). */
export function simdikiHafta(lig) {
  const h = Number(lig && lig.oynananHafta) || 0, k = lig && lig.kupa;
  return k && k.sezon === lig.sezon && Array.isArray(k.turlar) ? h + k.turlar.filter(T => Array.isArray(T) && T.length && T.every(m => m && m.sonuc)).length : h;
}
/** Su an hasta mi (bu hafta)? Ekran durum cipi icin. {ad, tur, siddet, kalan} | null */
export function hastaDurumu(lig, oyuncuId) {
  const k = lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu && lig.kondisyonDefteri.oyuncu[oyuncuId];
  if (!k) return null; const kalan = Number(k.kalanHafta) || 0, h = k.hasta || (k.bant === 'hastalık' && kalan > 0 ? { ad: 'hastalık', tur: 'diger', siddet: 'kisa' } : null); if (!h) return null;
  /* 22 Ara (denetim H1/H2): hafif kayıt yalnız AYNI sezonun ŞU ANKİ haftasında geçerli (eskiden önceki sezonun aynı numaralı haftasında hayalet
     'Hasta' çıkıyor, sakat oyuncu 'nezle, 6 hafta yok' görünüyordu); kupada şu anki hafta = 34 + biten kupa turu (kupa kopyası 35, 36... yazar). */
  if (h.siddet === 'hafif' ? (h.hafta !== simdikiHafta(lig) || (h.sezon != null && h.sezon !== lig.sezon)) : !(kalan > 0 && k.bant === 'hastalık')) return null;
  return { ad: h.ad, tur: h.tur, siddet: h.siddet, kalan: h.siddet === 'hafif' ? 0 : kalan };
}

/**
 * Haftanin hastaliklari (lig.js haftaOynat: kondisyon ve olay islendikten SONRA). Ayni hafta iki kez islenmez.
 * Uzun hastalik kondisyon.yeniSakatlar'a bant 'hastalık' ile yazilir (ileti ve haber kanali hazir); hafif olan hafta 0 ile.
 * @returns {{hafta:number, vakalar:object[]}|null}
 */
export function haftaHastaliginiIsle(lig, kurallar, hafta, kondisyon) {
  if (!lig || !hastalikAcikMi(kurallar)) return null;
  const a = hastalikAyar(kurallar), d = kondisyonDefteriHazirla(lig), def = d.oyuncu;
  d.hastalikHaftalari = d.hastalikHaftalari || {};
  const anahtar = (lig.sezon || '') + '|' + hafta; if (d.hastalikHaftalari[anahtar]) return null; d.hastalikHaftalari[anahtar] = true;
  /* 22 Ara (denetim, oyuncu modeli): hafif hastalığın kondisyon düşüşü YALNIZ bir maçı etkiler. Eskiden hiç iade edilmiyordu; her hafta oynayan
     oyuncu (net −2/hafta) bir nezleyi dinlendirilene kadar haftalarca taşıyordu (ECIS: minimal hastalık ≤3 gün). Önceki haftanın hafif vakası
     bu haftanın işlenişinde (maçtan sonra) geri verilir; sezon değişince kayıt zaten silinir. */
  for (const id in def) { const k = def[id], h = k && k.hasta;
    if (h && h.siddet === 'hafif' && !h.iade && Number(h.dusus) > 0 && Number(h.hafta) < Number(hafta) && (h.sezon == null || h.sezon === lig.sezon)) { k.kondisyon = Math.min(100, sayi(k.kondisyon, 100) + Number(h.dusus)); h.iade = true; } }
  const vakalar = [], say = d.hastalikSayac = d.hastalikSayac || { uygun: 0, vaka: 0, bulasma: 0, hafta: 0 }; say.hafta++;   /* gerçekleşen/hedef ölçümü için tek sayaç */
  for (const t of lig.takimlar || []) {
    const kadro = (t.kadro || []).filter(o => o && o.id && def[o.id]); if (!kadro.length) continue;
    const r = akis('hastalik|' + d.tohum + '|' + (lig.sezon || '') + '|' + hafta + '|' + t.id + (lig.macTuzu ? '|' + lig.macTuzu : ''));
    const saglam = o => !(Number(def[o.id].kalanHafta) > 0) && !(def[o.id].hasta && def[o.id].hasta.hafta === hafta && (def[o.id].hasta.sezon == null || def[o.id].hasta.sezon === lig.sezon));
    const yaz = (o, tur, bulasti) => {
      const s = agirlikla(a.siddet, r()), [ad_, , en, ec] = s, k = def[o.id], hf = en + Math.floor(r() * (ec - en + 1)), ad = HASTALIK_AD[tur][ad_];
      k.hasta = { tur, siddet: ad_, ad, hafta, sezon: lig.sezon, bulasti: !!bulasti };
      if (hf > 0) { k.kalanHafta = hf; k.toplamHafta = hf; k.bant = 'hastalık'; }
      else { const taban = sayi(((kurallar || {}).kondisyon || {}).taban, 0), once = sayi(k.kondisyon, 100); k.kondisyon = Math.max(taban, once - sayi(a.hafifKondisyon, 0)); k.hasta.dusus = Math.round((once - k.kondisyon) * 1000) / 1000; }
      const v = { id: o.id, ad: o.ad, mevki: o.mevki, takim: t.id, hafta: hf, bant: 'hastalık', tur, siddet: ad_, sebep: hf > 0 ? ad : ad + ' · oynayabilir, biraz eksik', bulasti: !!bulasti };
      say.vaka++; if (bulasti) say.bulasma++; vakalar.push(v); if (kondisyon && Array.isArray(kondisyon.yeniSakatlar)) kondisyon.yeniSakatlar.push(v);
      return v;
    };
    let solunumVar = false; const turB = birincilTur(a, kadro.length).tur;
    for (const o of kadro.slice().sort((x, y) => String(x.id).localeCompare(String(y.id)))) {
      const u = r(), p = haftalikOlasilik(a, kadro.length, bagisiklik(o, kurallar)), u2 = r();   // iki cekilis her oyuncu icin: sira degismez
      if (!saglam(o)) continue; say.uygun++; say.beklenen = Math.round(((say.beklenen || 0) + p) * 1e6) / 1e6; if (u >= p) continue;   /* beklenen: birincil vaka beklentisi (ölçüm) */
      const tur = agirlikla(turB, u2)[0]; yaz(o, tur, false); if (tur === 'solunum') solunumVar = true;
    }
    if (solunumVar && a.bulasma > 0) for (const o of kadro.slice().sort((x, y) => String(x.id).localeCompare(String(y.id)))) {
      const u = r(); if (!saglam(o) || u >= a.bulasma * bagisiklik(o, kurallar)) continue; yaz(o, 'solunum', true);
    }
  }
  return { hafta, vakalar };
}

/** SINAMA (ana_sinama tarafindan kosulur): oran kaynakla tutuyor mu, herkese ayni mi, tohumlu mu, kapaliyken yok mu. */
export function hastalikSinamasi(ligUret, kurallar) {
  const sonuc = []; const ok = (ad, kosul, ayr) => sonuc.push({ ad, gecti: !!kosul, ayrinti: ayr });
  const a = hastalikAyar(kurallar);
  const p18 = haftalikOlasilik(a, 18), hedef = 1 - Math.pow(1 - a.gunlukOran, 7);
  ok('haftalık olasılık bulaşma payını ayırır (birincil < hedef)', p18 < hedef && p18 > hedef * 0.5, { p18, hedef });
  ok('bağışıklık tohumlu ve bant içinde', bagisiklik('x1') === bagisiklik('x1') && bagisiklik('x1') >= 0.7 && bagisiklik('x1') <= 1.3, bagisiklik('x1'));
  { /* 22 Ara denetim H4: birincil payı bulaşmayla birlikte TOPLAMDA kaynağı verir (analitik) */
    const b = birincilTur(a, 18), top = 1 + b.x * b.E, sol = b.x * (1 + b.E) / top, sin = b.tur.find(x => x[0] === 'sindirim')[1] / top;
    ok('H4: toplam tür payı kaynakla aynı (solunum 0,58, sindirim 0,38)', Math.abs(sol - 0.58) < 1e-9 && Math.abs(sin - 0.38) < 1e-9, { sol, sin, x: b.x }); }
  { /* H1/H2 + hafif iade: elle kurulan defter */
    const L = (sz, h, kupa) => ({ sezon: sz, oynananHafta: h, kupa: kupa || null, takimlar: [{ id: 'ben', kadro: [{ id: 'p1' }] }], kondisyonDefteri: { tohum: 3, oyuncu: { p1: { kondisyon: 80, kalanHafta: 0, hasta: { tur: 'solunum', siddet: 'hafif', ad: 'nezle', hafta: 10, sezon: '2026-27', dusus: 20 } } } } });
    ok('H1: başka sezonun hafif kaydı bu sezon görünmez', hastaDurumu(L('2027-28', 10), 'p1') === null && !!hastaDurumu(L('2026-27', 10), 'p1'));
    const ku = { sezon: '2026-27', turlar: [[{ sonuc: {} }], [{ sonuc: null }]] };
    ok('H2: kupada şu anki hafta = lig haftası + biten tur (34 + 1)', simdikiHafta(Object.assign(L('2026-27', 34, ku))) === 35 && simdikiHafta(L('2026-27', 34)) === 34);
    const Li = L('2026-27', 11), K0 = { kondisyon: { acik: true }, hastalik: { gunlukOran: 0 } };
    haftaHastaliginiIsle(Li, K0, 11, { yeniSakatlar: [] }); const k1 = Li.kondisyonDefteri.oyuncu.p1.kondisyon;
    haftaHastaliginiIsle(Li, K0, 12, { yeniSakatlar: [] }); const k2 = Li.kondisyonDefteri.oyuncu.p1.kondisyon;
    ok('hafif hastalık düşüşü bir maçtan sonra geri verilir, ikinci kez verilmez', k1 === 100 && k2 === 100 && Li.kondisyonDefteri.oyuncu.p1.hasta.iade === true, { k1, k2 });
  }
  return sonuc;
}
