/* SÖZLEŞME (22 Ara 2026). TASARIM-SISTEMLER-22ARA.md parça 3. Kullanıcı: "sözleşme tam sistem" + "hepsi bulunsun ama karışıklık olmasın".
   Var olanla çakışmaz: maaş tek kapıdan (ekonomi.maas → maasZamCarpani, yenilemede sozlesme.carpan); moral tek defterden (çağıran verir);
   bırakma waiver.oyuncuBirak'tan (en az kadro ve son kaleci korumaları orada); bot kadrolarında sözleşme TUTULMAZ, kendiliğinden
   yenilenmiş sayılır (16 Ara kararı: botlar pazara karışmaz, sözleşmesi biten bot oyuncusu pazara düşmez).
   Alan: oyuncu.sozlesme = { son: <son sezonun başlangıç yılı>, carpan: <maaş çarpanı>, yenilendi?: <sezon adı> }.
   Örnek: 2026-27 sezonunda son 2027 → 2027-28 son sezonu, ekranda "2028 yazına kadar".
   KARAR (kaynaksız, işaretli): yaşa göre ilk süre bantları, istek çarpanları, uyarı haftası. Gerçek dünyada sözleşmeler çoğunlukla 1-5 yıl. */
import { uretec, tohumla } from './simulasyon.js?v=1797972897';
import { piyasaMaasi, maas, maasZamCarpani } from './ekonomi.js?v=1797972897';
import { karakter } from './kisilik.js?v=1797972897';
import { oyuncuBirak } from './waiver.js?v=1797972897';
import { oynayabilirler } from './ceza.js?v=1797972897';

export const VARSAYILAN_SOZLESME = {
  acik: true,
  /* 22 Ara (E3, ARASTIRMA-22ARA/sozlesme-suresi-imza.md): 17 ve altı bandı eklendi. 18 yaşından küçük en çok 3 yıl GERÇEK KURAL (FIFA RSTP 18.2) [2K];
     önceden 16-17 yaşındakilere 40'ta 28 kez 4-5 sezon yazılıyordu (ölçüldü). En az 2 KARAR. */
  ilkSure: [[17, 2, 3], [21, 3, 5], [29, 2, 4], [32, 1, 2], [200, 1, 1]],   // KARAR: [yaş üst sınırı, en az, en çok sezon] (bu sezon dahil)
  /* İMZADA SÜRE SEÇİMİ (22 Ara). imzaTavan: [yaş üst sınırı, en çok sezon] (bu sezon dahil); 17- 3 ve 18-29 5 GERÇEK KURAL [2K], 30-32 2 ve 33+ 1 KARAR (uzatmayla aynı).
     imzaSureKat: oyuncunun istediği bitişten her sezon fark maaşı bu oranda değiştirir; yön gerçek [2K], büyüklük KARAR (uzunSure ile aynı). */
  imzaTavan: [[17, 3], [29, 5], [32, 2], [200, 1]],
  imzaSureKat: 0.04,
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
/** İMZA SÜRESİ (22 Ara, ARASTIRMA-22ARA/sozlesme-suresi-imza.md 3a-3d): imza adımında seçilebilecek bitişler.
    En erken: sezon öncesi bu sezonun sonu, sezon içinde gelecek sezonun sonu (KARAR; bugünkü kural: yeni gelen aynı yaz gitmez). En geç: yıl + yaş tavanı − 1.
    istenen = tembel ilk sözleşmenin bitişi (aralığa kırpılır) ve çarpanı tam 1: dokunulmazsa bugünkü sonuç birebir.
    Çarpan = 1 + imzaSureKat × (seçilen − istenen), 0,5-3. maas: ekonomi.maas KAPISINDAN, ikna adımında anlaşılan zam dahil (imzadan sonra ödenecek sayının aynısı).
    @returns {{istenen:number, enErken:number, enGec:number, tavan:number, not:string|null, secenek:{son:number, carpan:number, maas:number, bitisYazi:string}[]}|null} */
export function imzaSecenekleri(lig, oyuncu, kurallar, { zam = 0 } = {}) {
  const yil = sezonYili(lig); if (yil === null || !oyuncu || !sozlesmeAcikMi(kurallar)) return null;
  const a = sozlesmeAyar(kurallar), yas = sayi(oyuncu.yas, 25), orta = sayi(lig.oynananHafta, 0) > 0, T = a.imzaTavan || VARSAYILAN_SOZLESME.imzaTavan;
  const tv = (T.find(x => yas <= x[0]) || T[T.length - 1])[1], enErken = orta ? yil + 1 : yil, enGec = Math.max(enErken, yil + tv - 1);
  const istenen = Math.min(enGec, Math.max(enErken, ilkSozlesme(oyuncu, yil, kurallar, orta).son)), kat = sayi(a.imzaSureKat, 0.04), e = (kurallar && kurallar.ekonomi) || {};
  const zc = Number(zam) > 0 ? Math.round((1 + Number(zam)) * 100) / 100 : 0, imza = lig.sezon || String(yil), secenek = [];
  for (let son = enErken; son <= enGec; son++) {
    const carpan = Math.round(Math.min(3, Math.max(0.5, 1 + kat * (son - istenen))) * 100) / 100;
    /* önizleme: aynı maas() kapısı; katılış işareti imzadan sonrakiyle aynı ilişkide (zam bu katılışa ait) */
    const hayali = Object.assign({}, oyuncu, { sozlesme: { son, carpan, imza }, katildigiHafta: -1, katildigiSezon: '__imza__', maasZammi: zc ? { carpan: zc, hafta: -1, sezon: '__imza__' } : null });
    secenek.push({ son, carpan, maas: maas(hayali, e), bitisYazi: (son + 1) + ' yazına kadar' });
  }
  const not = yas <= 17 ? 'On sekiz yaşından küçük oyuncu en çok 3 sezon imzalar.' : tv === 1 ? `${yas} yaşında yalnız tek sezon imzalar.` : tv < 5 ? `${yas} yaşında en çok ${tv} sezon imzalar.` : null;
  return { istenen, enErken, enGec, tavan: tv, not, secenek };
}
/** İmzada seçilen bitişi yazar: yalnız insan takımına, yalnız imzaSecenekleri'nin sunduğu bitişle. 'yenilendi' YAZILMAZ (o alan bu sezon uzatmayı kapatır). */
export function imzaSozlesmesiYaz(lig, takimId, oyuncuId, son, kurallar) {
  const t = (lig.takimlar || []).find(x => x.id === takimId), o = t && (t.kadro || []).find(x => x.id === oyuncuId);
  if (!o) return { tamam: false, sebep: 'Oyuncu kadroda değil.' }; if (!insanMi(t)) return { tamam: false, sebep: 'Yapay takımlarda sözleşme tutulmaz.' };
  const s = imzaSecenekleri(lig, o, kurallar); if (!s) return { tamam: false, sebep: 'Sözleşme kuralı kapalı ya da sezon bilinmiyor.' };
  const x = s.secenek.find(q => q.son === Number(son)); if (!x) return { tamam: false, sebep: 'Bu bitiş sunulmadı.' };
  o.sozlesme = { son: x.son, carpan: x.carpan, imza: lig.sezon || String(sezonYili(lig)) };
  return { tamam: true, son: x.son, carpan: x.carpan, bitisYazi: x.bitisYazi };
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
      /* 22 Ara (P6): imzada seçilmiş sözleşme (imza alanı) taşınır; yoksa zorunlu uzatmada imza zammı düşerdi (maasZamCarpani imza dalı) */
      else { o.sozlesme = Object.assign({ son: yil, carpan: sayi(o.sozlesme.carpan, 1), yenilendi: lig.sezon || null, zorunlu: true }, o.sozlesme.imza ? { imza: o.sozlesme.imza } : {}); sonuc.uzayan.push({ takim: t.id, id: o.id, ad: o.ad, sebep: b.sebep }); }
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
  { /* 22 Ara İMZA SÜRESİ (ARASTIRMA-22ARA/sozlesme-suresi-imza.md 4c T1-T5, T10-T12) */
    const bas = { sezon: '2030-31', oynananHafta: 0, takimlar: [] }, ort = { sezon: '2030-31', oynananHafta: 5, takimlar: [] }, sonlar = (L, yas) => imzaSecenekleri(L, oy('s' + yas, yas), K).secenek.map(x => x.son).join();
    const genc17 = [16, 17].flatMap(y => Array.from({ length: 40 }, (_, i) => ilkSozlesme(oy('c' + y + i, y), 2030, K).son - 2030 + 1));
    t('T5: 16-17 yaş tembel sözleşme 2-3 sezon (18 altı en çok 3 yıl, gerçek kural)', genc17.every(n => n >= 2 && n <= 3) && new Set(genc17).size === 2, genc17.join(''));
    t('T1: sezon öncesi seçenekler: 17 → 3, 25 → 5, 31 → 2, 34 → 1', sonlar(bas, 17) === '2030,2031,2032' && sonlar(bas, 25) === '2030,2031,2032,2033,2034' && sonlar(bas, 31) === '2030,2031' && sonlar(bas, 34) === '2030', [17, 25, 31, 34].map(y => sonlar(bas, y)).join(' | '));
    t('T2: sezon içi en erken gelecek sezon; 31 ve 34 yaşta tek seçenek', sonlar(ort, 17) === '2031,2032' && sonlar(ort, 25) === '2031,2032,2033,2034' && sonlar(ort, 31) === '2031' && sonlar(ort, 34) === '2031', [17, 25, 31, 34].map(y => sonlar(ort, y)).join(' | '));
    const t3 = [19, 25, 31, 34].flatMap(y => Array.from({ length: 40 }, (_, i) => { const o = oy('t' + y + i, y), s = imzaSecenekleri(bas, o, K); return s.istenen === ilkSozlesme(o, 2030, K).son && s.secenek.find(x => x.son === s.istenen).carpan === 1; }));
    t('T3: istenen bitiş = tembel sözleşme ve çarpanı tam 1 (160 oyuncu)', t3.every(Boolean), t3.filter(x => !x).length + ' tutmayan');
    const s25 = imzaSecenekleri(bas, oy('g7', 25), K), adim = s25.secenek.every((x, i, L) => !i || Math.abs(x.carpan - L[i - 1].carpan - 0.04) < 1e-9);
    t('T4a: çarpan her sezon +0,04, 0,5-3 arası', adim && s25.secenek.every(x => x.carpan >= 0.5 && x.carpan <= 3), s25.secenek.map(x => x.carpan).join());
    const L4 = { sezon: '2030-31', oynananHafta: 0, takimlar: [{ id: 'ben', kadro: [Object.assign(oy('m1', 25), { katildigiHafta: 7, katildigiSezon: '2030-31', maasZammi: { carpan: 1.25, hafta: 7, sezon: '2030-31' } }), oy('m2', 25)] }, { id: 'bot', kadro: [oy('m3', 25)] }] };
    const [M1, M2] = L4.takimlar[0].kadro, p1 = imzaSecenekleri(L4, M1, K, { zam: 0.25 }), p2 = imzaSecenekleri(L4, M2, K), u1 = p1.secenek[p1.secenek.length - 1], u2 = p2.secenek[0];
    const y1 = imzaSozlesmesiYaz(L4, 'ben', 'm1', u1.son, K), y2 = imzaSozlesmesiYaz(L4, 'ben', 'm2', u2.son, K);
    t('T4b: önizleme maaşı = imzadan sonra ekonomi.maas (zamlı en uzun, zamsız en kısa)', y1.tamam && y2.tamam && maas(M1, K.ekonomi) === u1.maas && maas(M2, K.ekonomi) === u2.maas, [maas(M1, K.ekonomi), u1.maas, maas(M2, K.ekonomi), u2.maas].join(' / '));
    t('T6a: imza yazımı: son seçilen, imza bu sezon, yenilendi YOK', M1.sozlesme.son === u1.son && M1.sozlesme.imza === '2030-31' && !M1.sozlesme.yenilendi, JSON.stringify(M1.sozlesme));
    t('T8a: sunulmayan bitiş ve yapay takım reddedilir', imzaSozlesmesiYaz(L4, 'ben', 'm2', 2045, K).tamam === false && imzaSozlesmesiYaz(L4, 'bot', 'm3', 2030, K).tamam === false && !L4.takimlar[1].kadro[0].sozlesme);
    t('T11: en kısa imzadan sonra aynı sezon uzatma kapanmaz', uzatmaIstegi(L4, M2, K, { moral: 60 }).olur === true);
    const Z = Array.from({ length: 11 }, (_, i) => Object.assign(oy('z' + i, 25), { mevki: i ? 'OS' : 'KL', sozlesme: { son: 2029, carpan: 1 } })); Object.assign(Z[3], { sozlesme: { son: 2029, carpan: 1.08, imza: '2029-30' }, katildigiHafta: 4, katildigiSezon: '2029-30', maasZammi: { carpan: 1.25, hafta: 4, sezon: '2029-30' } });
    const LZ = { sezon: '2030-31', oynananHafta: 0, takimlar: [{ id: 'ben', kadro: Z }] }; sozlesmeSezonu(LZ, { ekonomi: {}, kadro: { ilkOnbir: 11, enAz: 11 } });
    t('T12: zorunlu uzatmada imza çarpanı × zam korunur (1,08 × 1,25)', Z[3].sozlesme.zorunlu && Z[3].sozlesme.imza === '2029-30' && Math.abs(maasZamCarpani(Z[3]) - 1.35) < 1e-9, JSON.stringify(Z[3].sozlesme) + ' ' + maasZamCarpani(Z[3]));
    const eski = o => { const sz = o.sozlesme; if (sz && sz.yenilendi && Number(sz.carpan) > 0 && Number(sz.carpan) !== 1) return Math.min(3, Math.max(0.5, Number(sz.carpan))); const z = o.maasZammi; if (!z || !(Number(z.carpan) > 1)) return 1; if (Number(z.hafta) !== Number(o.katildigiHafta)) return 1; if ((z.sezon || null) !== (o.katildigiSezon || null)) return 1; return Math.min(3, Number(z.carpan)); };
    const ornek = [{ sozlesme: { son: 2031, carpan: 1.09, yenilendi: '2029-30' } }, { sozlesme: { son: 2030, carpan: 1, yenilendi: '2030-31', zorunlu: true }, katildigiHafta: 2, maasZammi: { carpan: 1.2, hafta: 2, sezon: null } }, { katildigiHafta: 3, katildigiSezon: 'x', maasZammi: { carpan: 1.5, hafta: 3, sezon: 'x' } }, { katildigiHafta: 3, maasZammi: { carpan: 1.5, hafta: 9 } }, {}];
    t('T10: imza alanı olmayan sözleşmede maaş çarpanı eskisiyle aynı (5 örnek)', ornek.every(o => maasZamCarpani(o) === eski(o)), ornek.map(o => maasZamCarpani(o) + '/' + eski(o)).join(' '));
  }
  t('kapalı kural: hazırlık ve sezon işi boş', sozlesmeHazirla(lig, { sozlesme: { acik: false } }) === 0 && sozlesmeSezonu(lig, { sozlesme: { acik: false } }).ayrilan.length === 0);
  return s;
}
