/* SÖZLEŞME (22 Ara 2026). TASARIM-SISTEMLER-22ARA.md parça 3. Kullanıcı: "sözleşme tam sistem" + "hepsi bulunsun ama karışıklık olmasın".
   Var olanla çakışmaz: maaş tek kapıdan (ekonomi.maas → maasZamCarpani, yenilemede sozlesme.carpan); moral tek defterden (çağıran verir);
   bırakma waiver.oyuncuBirak'tan (en az kadro ve son kaleci korumaları orada); bot kadrolarında sözleşme TUTULMAZ, kendiliğinden
   yenilenmiş sayılır (16 Ara kararı: botlar pazara karışmaz, sözleşmesi biten bot oyuncusu pazara düşmez).
   Alan: oyuncu.sozlesme = { son: <son sezonun başlangıç yılı>, carpan: <maaş çarpanı>, yenilendi?: <sezon adı> }.
   Örnek: 2026-27 sezonunda son 2027 → 2027-28 son sezonu, ekranda "2028 yazına kadar".
   KARAR (kaynaksız, işaretli): yaşa göre ilk süre bantları, istek çarpanları, uyarı haftası. Gerçek dünyada sözleşmeler çoğunlukla 1-5 yıl. */
import { uretec, tohumla } from './simulasyon.js?v=1797931339';
import { piyasaMaasi } from './ekonomi.js?v=1797931339';
import { karakter } from './kisilik.js?v=1797931339';
import { oyuncuBirak } from './waiver.js?v=1797931339';
import { oynayabilirler } from './ceza.js?v=1797931339';

export const VARSAYILAN_SOZLESME = {
  acik: true,
  ilkSure: [[21, 3, 5], [29, 2, 4], [32, 1, 2], [200, 1, 1]],   // KARAR: [yaş üst sınırı, en az, en çok sezon] (bu sezon dahil)
  yenilemeSure: [1, 2, 3],                                       // sunulan uzatma seçenekleri (sezon)
  uyariHafta: 12,                                                // KARAR: son sezonun son 12 haftasında gündemde
  istek: { taban: 1.05, hirsYuksek: 0.15, sadakatYuksek: -0.08, yasli: -0.15, uzunSure: 0.04, moralEsik: 30 },   // KARAR
};
const sayi = (x, v) => (Number.isFinite(Number(x)) ? Number(x) : v);
const karis = metin => { let h = tohumla(metin); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
export function sozlesmeAyar(kurallar) { const a = Object.assign({}, VARSAYILAN_SOZLESME, (kurallar && kurallar.sozlesme) || {}); a.istek = Object.assign({}, VARSAYILAN_SOZLESME.istek, a.istek || {}); return a; }
export function sozlesmeAcikMi(kurallar) { return !!sozlesmeAyar(kurallar).acik; }
/** '2026-27' → 2026. Ad yoksa null. */
export function sezonYili(lig) { const m = /^(\d{4})/.exec(String((lig && lig.sezon) || '')); return m ? Number(m[1]) : null; }

/** İlk sözleşme (yazılmamışsa): yaş bandından, oyuncu kimliğiyle tohumlu; aynı oyuncu aynı sezonda hep aynı sonucu verir.
    ortaSezon: sezon başladıktan sonra gelen (transfer, serbest) ya da eski kayıtta ilk kez yazılan oyuncu aynı sezon sonunda gitmez (en az gelecek sezon). */
export function ilkSozlesme(oyuncu, yil, kurallar, ortaSezon = false) {
  const a = sozlesmeAyar(kurallar), yas = sayi(oyuncu && oyuncu.yas, 25), b = a.ilkSure.find(x => yas <= x[0]) || a.ilkSure[a.ilkSure.length - 1];
  const r = uretec(karis('sozlesme|' + String(oyuncu && oyuncu.id))); r();
  const sure = b[1] + Math.floor(r() * (b[2] - b[1] + 1));
  return { son: Math.max(yil + sure - 1, ortaSezon ? yil + 1 : yil), carpan: 1 };
}
/** Okuma kapısı: kayıtlı sözleşme ya da (yazılmamışsa) hesaplanan ilk sözleşme. kalan 0 = bu son sezonu. */
export function sozlesmeAl(lig, oyuncu, kurallar) {
  const yil = sezonYili(lig); if (yil === null || !oyuncu) return null;
  const s = oyuncu.sozlesme || ilkSozlesme(oyuncu, yil, kurallar, sayi(lig.oynananHafta, 0) > 0);
  return { son: s.son, carpan: sayi(s.carpan, 1), yenilendi: s.yenilendi || null, kalan: s.son - yil, bitisYazi: (s.son + 1) + ' yazına kadar' };
}
/** Kullanıcının (ve çevrimiçinde insan yönetimli) takımlarının oyuncularına sözleşme yazar. Bot takımlara yazmaz. */
export function sozlesmeHazirla(lig, kurallar) {
  if (!lig || !sozlesmeAcikMi(kurallar)) return 0; const yil = sezonYili(lig); if (yil === null) return 0; let n = 0;
  for (const t of lig.takimlar || []) { if (!insanMi(t)) continue; for (const o of t.kadro || []) if (o && !o.sozlesme) { o.sozlesme = ilkSozlesme(o, yil, kurallar, sayi(lig.oynananHafta, 0) > 0); n++; } }
  return n;
}
const insanMi = t => !!t && (t.id === 'ben' || t.kullanici === true || typeof t.kullanici === 'string');

/** Uzatma isteği: oyuncunun istediği maaş çarpanı (kişilik + yaş), seçenekler ve yeni haftalık maaş. moral çağırandan (moral.js tek defter).
    @returns {{olur:boolean, sebep?:string, secenek:{sure:number, son:number, carpan:number, maas:number}[]}} */
export function uzatmaIstegi(lig, oyuncu, kurallar, { moral } = {}) {
  const a = sozlesmeAyar(kurallar), s = sozlesmeAl(lig, oyuncu, kurallar); if (!s) return { olur: false, sebep: 'Sezon bilinmiyor.', secenek: [] };
  if (!sozlesmeAcikMi(kurallar)) return { olur: false, sebep: 'Sözleşme kuralı kapalı.', secenek: [] };
  if (s.kalan > 1) return { olur: false, sebep: `Sözleşmesi ${s.bitisYazi} sürüyor; son iki sezonda uzatılır.`, secenek: [] };
  /* 22 Ara (denetim S3): sezonda bir uzatma; yoksa 33 yaş '1 sezon' sınırı art arda iki tıklamayla 2 sezona çıkıyordu. Kendiliğinden uzayan (zorunlu) sayılmaz. */
  if (oyuncu.sozlesme && oyuncu.sozlesme.yenilendi && oyuncu.sozlesme.yenilendi === lig.sezon && !oyuncu.sozlesme.zorunlu) return { olur: false, sebep: 'Bu sezon zaten uzatıldı; yeni görüşme gelecek sezon.', secenek: [] };
  if (Number.isFinite(Number(moral)) && Number(moral) < a.istek.moralEsik) return { olur: false, sebep: 'Morali çok düşük, şu an uzatmak istemiyor. Morali düzelince yeniden konuş.', secenek: [] };
  const k = karakter(oyuncu), yas = sayi(oyuncu.yas, 25), e = (kurallar && kurallar.ekonomi) || {}, pm = piyasaMaasi(oyuncu, e);
  let c = a.istek.taban + (k.hirs >= 16 ? a.istek.hirsYuksek : 0) + (k.sadakat >= 16 ? a.istek.sadakatYuksek : 0) + (yas >= 32 ? a.istek.yasli : 0);
  const yil = sezonYili(lig);
  const secenek = a.yenilemeSure.filter(n => !(yas >= 33 && n > 1) && !(yas >= 30 && n > 2)).map(n => { const cc = Math.round(Math.min(3, Math.max(0.5, c + a.istek.uzunSure * (n - 1))) * 100) / 100; return { sure: n, son: Math.max(s.son, yil) + n, carpan: cc, maas: Math.round(pm * cc * 1000) / 1000 }; });
  return { olur: true, secenek, piyasa: pm, kisilik: k };
}
/** Uzat: seçilen süreyle yeni son yıl ve maaş çarpanı yazılır (maaş ekonomi.maas kapısından okunur). */
export function sozlesmeUzat(lig, takimId, oyuncuId, sure, kurallar, secenek = {}) {
  const t = (lig.takimlar || []).find(x => x.id === takimId), o = t && (t.kadro || []).find(x => x.id === oyuncuId);
  if (!o) return { tamam: false, sebep: 'Oyuncu kadronda değil.' };
  const ist = uzatmaIstegi(lig, o, kurallar, secenek); if (!ist.olur) return { tamam: false, sebep: ist.sebep };
  const x = ist.secenek.find(q => q.sure === Number(sure)); if (!x) return { tamam: false, sebep: 'Bu süre sunulmadı.' };
  o.sozlesme = { son: x.son, carpan: x.carpan, yenilendi: lig.sezon || null };
  return { tamam: true, son: x.son, carpan: x.carpan, maas: x.maas, bitisYazi: (x.son + 1) + ' yazına kadar' };
}
/** Bu sezon sözleşmesi bitecek (kalan 0) oyuncular — gündem ve uyarı için. */
export function bitecekler(lig, takimId, kurallar) {
  const t = (lig.takimlar || []).find(x => x.id === takimId); if (!t || !sozlesmeAcikMi(kurallar)) return [];
  return (t.kadro || []).filter(o => { const s = sozlesmeAl(lig, o, kurallar); return s && s.kalan <= 0; });
}
/** YENİ SEZON (sezon-zinciri.yeniSezonuAc, lig.sezon yeni sezona geçtikten SONRA): süresi biten oyuncu takımdan ayrılır (waiver'a düşer).
    Bırakılamıyorsa (en az kadro / son kaleci) bir sezon kendiliğinden uzar ve bu yazılır. Bot takımlara dokunmaz. */
export function sozlesmeSezonu(lig, kurallar) {
  const sonuc = { ayrilan: [], uzayan: [] }; if (!lig || !sozlesmeAcikMi(kurallar)) return sonuc; const yil = sezonYili(lig); if (yil === null) return sonuc;
  for (const t of lig.takimlar || []) {
    if (!insanMi(t)) continue;
    for (const o of (t.kadro || []).slice()) {
      if (!o || !o.sozlesme || o.sozlesme.son >= yil) continue;
      /* 22 Ara (denetim S2): cezası yeni sezona geçen oyuncu sahaya çıkamaz; bırakma onu saymadan 11'in altına inmemeli (yoksa ilk maç 10 kişi) */
      const ilk = sayi(((kurallar || {}).kadro || {}).ilkOnbir, 11), oyn = oynayabilirler(lig, (t.kadro || []).filter(x => x && x.id !== o.id)).length;
      const b = oyn < ilk ? { tamam: false, sebep: `Cezası yeni sezona geçen oyuncular sayılınca ilk 11 çıkmaz (sahaya çıkabilecek ${oyn} kişi kalırdı).` } : oyuncuBirak(lig, t.id, o.id, kurallar);
      if (b.tamam) sonuc.ayrilan.push({ takim: t.id, id: o.id, ad: o.ad, mevki: o.mevki, yas: o.yas, reyting: o.reyting });
      else { o.sozlesme = { son: yil, carpan: sayi(o.sozlesme.carpan, 1), yenilendi: lig.sezon || null, zorunlu: true }; sonuc.uzayan.push({ takim: t.id, id: o.id, ad: o.ad, sebep: b.sebep }); }
    }
  }
  return sonuc;
}
export function sozlesmeIletisi(lig, s) {
  const ben = x => x.takim === 'ben', a = (s.ayrilan || []).filter(ben), u = (s.uzayan || []).filter(ben), out = [];
  if (a.length) out.push({ tur: 'sozlesme', gonderen: 'Kulüp', onem: 2, hafta: 0, baslik: a.length === 1 ? `${a[0].ad} sözleşmesi bittiği için ayrıldı` : `${a.length} oyuncu sözleşmesi bittiği için ayrıldı`, metin: a.map(x => `${x.ad} (${x.mevki}, ${x.yas} yaş)`).join(', ') + '. Serbest oyuncu listesine düştüler.' });
  if (u.length) out.push({ tur: 'sozlesme', gonderen: 'Kulüp', onem: 2, hafta: 0, baslik: 'Sözleşme kendiliğinden bir sezon uzadı', metin: u.map(x => `${x.ad}: ${x.sebep}`).join(' · ') });
  return out;
}

/* SINAMA (ana_sinama, 22 Ara): sentetik lig. Sezon geçişindeki ayrılma tarayıcıda ölçülür: tasarim-7/olcum/sozlesme_olc.py */
export function sozlesmeSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) });
  const K = { ekonomi: {} }, oy = (id, yas) => ({ id, ad: 'Oyuncu ' + id, yas, mevki: 'OS', reyting: 70, deger: 2 });
  t('sezon yılı', sezonYili({ sezon: '2030-31' }) === 2030 && sezonYili({}) === null);
  const genc = Array.from({ length: 40 }, (_, i) => ilkSozlesme(oy('g' + i, 20), 2030, K)), yasli = Array.from({ length: 40 }, (_, i) => ilkSozlesme(oy('y' + i, 33), 2030, K));
  t('20 yaş: ilk sözleşme 3-5 sezon (son 2032-2034)', genc.every(x => x.son >= 2032 && x.son <= 2034), genc.map(x => x.son).join(','));
  t('20 yaş: üç süre de çıkıyor (tohum tek değere yapışmıyor)', new Set(genc.map(x => x.son)).size === 3);
  t('33 yaş: tek sezon; sezon ortası gelen en az gelecek sezon', yasli.every(x => x.son === 2030) && ilkSozlesme(oy('y1', 33), 2030, K, true).son === 2031);
  t('aynı oyuncu aynı sonuç', ilkSozlesme(oy('g5', 20), 2030, K).son === genc[5].son);
  const lig = { sezon: '2030-31', oynananHafta: 0, takimlar: [{ id: 'ben', kadro: [oy('a', 25), oy('b', 31), oy('c', 34)] }, { id: 'bot', kadro: [oy('d', 25)] }] };
  t('yalnız insan takımına yazılır', sozlesmeHazirla(lig, K) === 3 && !lig.takimlar[1].kadro[0].sozlesme);
  const [A, B, C] = lig.takimlar[0].kadro; A.sozlesme = { son: 2033, carpan: 1 };
  t('son iki sezondan önce uzatma yok', uzatmaIstegi(lig, A, K).olur === false);
  A.sozlesme = { son: 2030, carpan: 1 }; B.sozlesme = { son: 2030, carpan: 1 }; C.sozlesme = { son: 2031, carpan: 1 };
  const ia = uzatmaIstegi(lig, A, K, { moral: 60 }), ib = uzatmaIstegi(lig, B, K, { moral: 60 }), ic = uzatmaIstegi(lig, C, K, { moral: 60 });
  t('yaşa göre seçenek: 25 → 1/2/3, 31 → 1/2, 34 → 1', ia.secenek.map(x => x.sure).join() === '1,2,3' && ib.secenek.map(x => x.sure).join() === '1,2' && ic.secenek.map(x => x.sure).join() === '1', [ia, ib, ic].map(x => x.secenek.map(y => y.sure).join('/')).join(' '));
  t('uzun süre daha pahalı, çarpan 0,5-3', ia.secenek.every((x, i, L) => x.carpan >= 0.5 && x.carpan <= 3 && (!i || x.carpan > L[i - 1].carpan)), ia.secenek.map(x => x.carpan).join());
  t('yeni son yıl: sözleşme bitişi + süre (34 yaş, son 2031 → 2032)', ic.secenek[0].son === 2032, ic.secenek[0].son);
  t('moral 30 altı: uzatmak istemez', uzatmaIstegi(lig, A, K, { moral: 20 }).olur === false);
  const u = sozlesmeUzat(lig, 'ben', 'a', 2, K, { moral: 60 });
  t('uzatma yazılır: son 2032, yenilendi bu sezon', u.tamam && A.sozlesme.son === 2032 && A.sozlesme.yenilendi === '2030-31' && u.bitisYazi === '2033 yazına kadar', JSON.stringify(A.sozlesme));
  t('sunulmayan süre reddedilir', sozlesmeUzat(lig, 'ben', 'c', 3, K, { moral: 60 }).tamam === false);
  t('bitecekler: yalnız kalan 0', bitecekler(lig, 'ben', K).map(o => o.id).join() === 'b');
  { /* 22 Ara denetim S3: sezonda bir uzatma (34 yaş 1 sezon sınırı zincirle aşılmaz) */
    const L = { sezon: '2030-31', oynananHafta: 3, takimlar: [{ id: 'ben', kadro: [Object.assign(oy('z', 34), { sozlesme: { son: 2030, carpan: 1 } })] }] }, Z = L.takimlar[0].kadro[0];
    const u1 = sozlesmeUzat(L, 'ben', 'z', 1, K, { moral: 60 }), i2 = uzatmaIstegi(L, Z, K, { moral: 60 });
    t('S3: aynı sezonda ikinci uzatma yok (34 yaş: 2030 → 2031, sonra kapalı)', u1.tamam && Z.sozlesme.son === 2031 && i2.olur === false && /zaten uzatıldı/.test(i2.sebep), JSON.stringify([Z.sozlesme, i2.sebep]));
    Z.sozlesme = { son: 2030, carpan: 1, yenilendi: '2030-31', zorunlu: true };
    t('S3: kendiliğinden uzayan (zorunlu) sözleşme o sezon yine görüşülebilir', uzatmaIstegi(L, Z, K, { moral: 60 }).olur === true);
  }
  { /* 22 Ara denetim S2: cezası devreden oyuncu varken bırakma ilk 11'i bozmaz */
    const kd = Array.from({ length: 13 }, (_, i) => Object.assign(oy('k' + i, 25), { mevki: i ? 'OS' : 'KL', sozlesme: { son: 2029, carpan: 1 } }));
    const L = { sezon: '2030-31', oynananHafta: 0, takimlar: [{ id: 'ben', kadro: kd }], cezaDefteri: { k12: { kalanMac: 2 }, k11: { kalanMac: 1 } } };
    const KK = { ekonomi: {}, kadro: { ilkOnbir: 11, enAz: 11 } }, r = sozlesmeSezonu(L, KK), kal = L.takimlar[0].kadro, oyn = kal.filter(o => !(L.cezaDefteri[o.id] && L.cezaDefteri[o.id].kalanMac > 0)).length;
    t('S2: 13 kişi, 2 cezalı, hepsinin sözleşmesi bitti → sahaya çıkabilecek en az 11 kalır', oyn >= 11 && r.uzayan.some(x => /Cezası yeni sezona/.test(x.sebep)), JSON.stringify({ kalan: kal.length, oyn, ayrilan: r.ayrilan.length, uzayan: r.uzayan.map(x => x.id + ':' + x.sebep.slice(0, 30)) }));
  }
  t('kapalı kural: hazırlık ve sezon işi boş', sozlesmeHazirla(lig, { sozlesme: { acik: false } }) === 0 && sozlesmeSezonu(lig, { sozlesme: { acik: false } }).ayrilan.length === 0);
  return s;
}
