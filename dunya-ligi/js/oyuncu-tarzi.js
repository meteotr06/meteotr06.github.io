/* OYUNCU TARZI (22 Ara 2026). TASARIM-SISTEMLER-22ARA.md parça 4, ARASTIRMA-21ARA/oynanis-tarzlari.md §3 (19 özgün tarz, PES benzeri ama kopya değil).
   Atama YALNIZ gerçek kayıtlı veriyle (tasarim-7/arac/tarz_uret.py → gercek/tarz.json, yalnız yerel): gol/90, asist/90, kart/90 (kendi mevkisinde
   yüzdelik), boy, ayak, dakika/maç. Hız/orta/defans alanları reytingden türetilmiş (ölçüldü R² 0,83-0,94) olduğu için KULLANILMAZ; bu yüzden
   4 tarz şimdilik hiç atanmaz (veri yok): Boşluk Açan, Çapa, Süpürücü Kaleci, Çizgi Kalecisi. Tarzı olmayan oyuncu "belirgin tarzı yok" sayılır.
   ŞİMDİLİK MOTORA ETKİ YOK (kimlik + ekran). Etki ölçülerek eklenecek (35+ sezon, |etki| ≥ 2×SH; TASARIM kuralı 2 ve 9). Ekran "etkisi var" demez. */
export const TARZLAR = {
  avci: { ad: 'Ceza Sahası Avcısı', mevki: ['SNT'], kisa: 'Gol kokusu alır; doksan dakikada attığı gol mevkisinin üst çeyreğinde.' },
  hedef: { ad: 'Hedef Forvet', mevki: ['SNT'], kisa: 'Uzun boylu (190 cm ve üstü); havadan gelen topun adresi.' },
  geri: { ad: 'Geri Gelen Forvet', mevki: ['SNT', 'OOS'], kisa: 'Gol kadar pas da verir; asisti mevkisinin üst çeyreğinde.' },
  bosluk: { ad: 'Boşluk Açan', mevki: ['SNT', 'OOS', 'SLK', 'SGK'], kisa: 'Koşularıyla alan açar.', veriYok: true },
  kesici: { ad: 'Kanat Kesici', mevki: ['SLK', 'SGK'], kisa: 'Ters ayaklı kanat; içeri kat edip şut çeker, golü mevkisinin üst çeyreğinde.' },
  cizgi: { ad: 'Çizgi Kanadı', mevki: ['SLK', 'SGK'], kisa: 'Çizgiye iner, orta açar; asisti mevkisinin üst çeyreğinde.' },
  onnumara: { ad: 'Klasik On Numara', mevki: ['OOS'], kisa: 'Oyunu kurar, golden çok pas verir.' },
  yaratici: { ad: 'Yaratıcı Oyun Kurucu', mevki: ['OOS', 'OS', 'SLK', 'SGK'], kisa: 'Pozisyon üretir; asisti golünden ağır basar.' },
  alan: { ad: 'Alan Koşucusu', mevki: ['OOS', 'OS'], kisa: 'Ceza alanına geç girer; orta saha olarak golü üst çeyrekte.' },
  heryer: { ad: 'Her Yerde Oynayan', mevki: ['OS', 'DOS'], kisa: 'Yorulmaz; yüz maçtan çok, maç başına 80 dakikadan fazla oynadı.' },
  derin: { ad: 'Derin Oyun Kurucu', mevki: ['OS', 'DOS'], kisa: 'Geriden oyunu yönetir; tecrübeli, asisti mevkisinde yüksek.' },
  capa: { ad: 'Çapa', mevki: ['DOS'], kisa: 'Savunmanın önünde yerini korur.', veriYok: true },
  yikici: { ad: 'Yıkıcı', mevki: ['DOS', 'OS', 'STP'], kisa: 'Sert müdahale eder; kart sayısı mevkisinin en üst onda birinde.' },
  cikis: { ad: 'Çıkış Yapan Stoper', mevki: ['STP'], kisa: 'Geriden pasla çıkar; asisti stoperler arasında yüksek ya da iki ayaklı.' },
  ilericikan: { ad: 'İleri Çıkan Stoper', mevki: ['STP'], kisa: 'Duran toplarda gol tehdidi; golü stoperlerin en üst onda birinde.' },
  hucumbek: { ad: 'Hücum Beki', mevki: ['SGB', 'SLB'], kisa: 'Hücuma katılır; asisti beklerin üst çeyreğinde.' },
  savunmabek: { ad: 'Savunma Beki', mevki: ['SGB', 'SLB'], kisa: 'Önce savunur, temiz oynar; kartı en az onda birde.' },
  supurucu: { ad: 'Süpürücü Kaleci', mevki: ['KL'], kisa: 'Kalesinden çıkıp arkaya atılan topu keser.', veriYok: true },
  cizgikaleci: { ad: 'Çizgi Kalecisi', mevki: ['KL'], kisa: 'Çizgisinde kalır, refleksle kurtarır.', veriYok: true },
};
/* Ortak yer globalThis (kisilik.js ile aynı yol): modül iki adresten yüklense de aynı veri. Yüklenmezse (yayın, sınama) hiç kimsenin tarzı yok. */
const veri = () => globalThis.DL_TARZ || null;
export function tarzYukle(j) { globalThis.DL_TARZ = j && Array.isArray(j.tarzlar) && j.oyuncu ? j : null; }
/** Oyuncunun tarz kodu ya da null */
export function tarzKodu(oyuncu) {
  const v = veri(), i = v && oyuncu ? v.oyuncu[oyuncu.id] : undefined;
  const k = Number.isInteger(i) ? v.tarzlar[i] : null;
  return k && TARZLAR[k] ? k : null;
}
/** { kod, ad, kisa, mevki, etkin } — slot verilirse o yerde etkin mi (PES kuralı: yalnız kendi yerinde); verilmezse kendi mevkisine göre */
export function tarzAl(oyuncu, slot) {
  const k = tarzKodu(oyuncu); if (!k) return null; const t = TARZLAR[k], yer = slot || (oyuncu && oyuncu.mevki);
  return { kod: k, ad: t.ad, kisa: t.kisa, mevki: t.mevki.slice(), etkin: t.mevki.includes(yer) };
}

/* SINAMA (ana_sinama, 22 Ara): sentetik veri; yüklü gerçek veri sınamadan sonra geri konur. Gerçek atama ölçümü: tasarim-7/olcum/tarz_olc.py */
export function oyuncuTarziSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) });
  const once = globalThis.DL_TARZ, MEVKI = ['KL', 'SGB', 'STP', 'SLB', 'DOS', 'OS', 'OOS', 'SGK', 'SLK', 'SNT'], K = Object.keys(TARZLAR);
  try {
    t('19 tarz, 4\u00fc verisiz', K.length === 19 && K.filter(k => TARZLAR[k].veriYok).length === 4);
    t('her tarzın mevkileri geçerli', K.every(k => TARZLAR[k].mevki.length && TARZLAR[k].mevki.every(m => MEVKI.includes(m))));
    tarzYukle(null);
    t('veri yokken kimsenin tarzı yok', tarzKodu({ id: 'x' }) === null && tarzAl({ id: 'x' }) === null);
    tarzYukle({ tarzlar: ['avci', 'derin', 'uydurma'], oyuncu: { a: 0, b: 1, c: 2 } });
    t('kayıtlı tarz okunur', tarzKodu({ id: 'a' }) === 'avci' && tarzAl({ id: 'b', mevki: 'DOS' }).ad === 'Derin Oyun Kurucu');
    t('listede olmayan kod yok sayılır', tarzKodu({ id: 'c' }) === null && tarzKodu({ id: 'z' }) === null);
    t('kendi yerinde etkin, başka yerde sönük', tarzAl({ id: 'a', mevki: 'SNT' }).etkin === true && tarzAl({ id: 'a', mevki: 'SNT' }, 'SGB').etkin === false && tarzAl({ id: 'b', mevki: 'OS' }, 'DOS').etkin === true);
    t('bozuk dosya reddedilir', (tarzYukle({ tarzlar: 'x' }), globalThis.DL_TARZ === null));
  } finally { globalThis.DL_TARZ = once; }
  t('sınama yüklü veriyi bozmadı', globalThis.DL_TARZ === once);
  return s;
}
