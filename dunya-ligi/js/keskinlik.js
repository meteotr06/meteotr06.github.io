/* MAÇ KESKİNLİĞİ (22 Ara 2026). TASARIM-SISTEMLER-22ARA.md parça 2. Kullanıcı: "oyuncunun burun akmasına kadar" + "karışıklık olmasın".
   Oynadıkça yükselir, oynamayınca düşer, sakatken daha hızlı düşer. Güce KÜÇÜK bir çarpan olarak girer (kondisyon.kondisyonluKadro, tek kapı);
   bütün takımlara aynı kural (bot takımlar dahil). Ayrı defter: lig.keskinlikDefteri = { oyuncu: {id: 0-100}, islenen: {'sezon|hafta': 1} }.
   KAYNAK: FM'de keskinlik kondisyondan ayrı bir değer, "3 maçın 2'si" kabaca yeterli [ÖZET, topluluk: ARASTIRMA-21ARA/oyuncu-modeli-derin.md 1.5].
   KARAR (resmi sayı yok, işaretli): artış/düşüş hızları ve etki büyüklüğü. Seçim ölçüldü: her hafta oynayan 100'de kalır, 3 maçın 2'si yükselir,
   3 maçın 1'i yavaş düşer, uzun sakatlıktan dönen ~5 maçta toparlanır; en düşük keskinlik gücü %3,5 azaltır (kondisyon en çok %15). */
import { oynayanlar, oynananDk } from './mac-oynayan.js?v=1797966499';

export const VARSAYILAN_KESKINLIK = {
  acik: true,
  baslangic: 100,     // KARAR: kaydı olmayan oyuncu ve her yeni sezon (hazırlık kampı). 85 ölçüldü (22 Ara): ilk hafta HERKES %0,75 zayıflıyordu — gizli genel kayma, motor sınamaları da ayrışır
  artis: 15,          // KARAR: 90 dakika oynayan +15 (oynadığı dakika kadar)
  dusus: 9,           // KARAR: sağlıklı ama oynamayan −9
  sakatDusus: 12,     // KARAR: sakat/hasta (oynayamayan) −12
  taban: 30,
  etki: 0.05,         // KARAR: güç çarpanı = 1 − etki × (1 − keskinlik/100) → en düşükte (30) %3,5
};
const sayi = (x, v) => (Number.isFinite(Number(x)) ? Number(x) : v);
export function keskinlikAyar(kurallar) { return Object.assign({}, VARSAYILAN_KESKINLIK, (kurallar && kurallar.keskinlik) || {}); }
/** Kondisyon kapalıysa keskinlik de kapalı (aynı "fiziksel durum" anahtarı). */
export function keskinlikAcikMi(kurallar) { const k = (kurallar && kurallar.kondisyon) || {}; return k.acik !== false && !!keskinlikAyar(kurallar).acik; }
function defter(lig) { lig.keskinlikDefteri = lig.keskinlikDefteri || {}; const d = lig.keskinlikDefteri; d.oyuncu = d.oyuncu || {}; d.islenen = d.islenen || {}; return d; }
/** Okuma kapısı: 0-100. Kaydı yoksa başlangıç. */
export function keskinlikAl(lig, oyuncu, kurallar) {
  const a = keskinlikAyar(kurallar), id = typeof oyuncu === 'string' ? oyuncu : oyuncu && oyuncu.id;
  const v = lig && lig.keskinlikDefteri && lig.keskinlikDefteri.oyuncu ? lig.keskinlikDefteri.oyuncu[id] : undefined;
  return Math.max(a.taban, Math.min(100, sayi(v, a.baslangic)));
}
/** Güç çarpanı (kapalıyken 1). */
export function keskinlikCarpani(lig, oyuncu, kurallar) {
  if (!keskinlikAcikMi(kurallar)) return 1;
  const a = keskinlikAyar(kurallar), v = keskinlikAl(lig, oyuncu, kurallar);
  return Math.round((1 - Math.max(0, Math.min(0.5, sayi(a.etki, 0))) * (1 - v / 100)) * 10000) / 10000;
}
/** Haftanın maçları işlendikten SONRA (lig.haftaOynat, kondisyondan sonra): oynayan dakikası kadar yükselir; oynamayan düşer, sakat/hasta daha çok.
    Aynı sezon|hafta iki kez işlenmez. Sakatlık bilgisi kondisyon defterinden (kalanHafta > 0) okunur; döngüsel içe aktarma yok. */
export function keskinlikHaftasiniIsle(lig, kurallar, haftaSonuclari) {
  if (!lig || !keskinlikAcikMi(kurallar)) return null;
  const a = keskinlikAyar(kurallar), d = defter(lig), an = String(lig.sezon || '') + '|' + ((haftaSonuclari && haftaSonuclari[0] && Number(haftaSonuclari[0].hafta)) || Number(lig.oynananHafta) || 0);   /* kondisyonla aynı hafta anahtarı */
  if (d.islenen[an]) return null;
  const dk = {};
  for (const s of haftaSonuclari || []) for (const trf of ['ev', 'dep']) {
    const liste = s && s[trf + 'OnbirId']; if (!Array.isArray(liste) || !liste.length) continue;
    const dkVar = !!s[trf + 'Dakika'];
    for (const id of dkVar ? oynayanlar(s, trf) : liste) if (id) dk[String(id)] = Math.max(dk[String(id)] || 0, dkVar ? Math.max(0, Math.min(90, oynananDk(s, trf, id))) : 90);
  }
  if (!Object.keys(dk).length) return null;   // kadro kaydı olmayan hafta (eski sonuç biçimi): dokunma
  const ko = (lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {}, sonuc = { yukselen: 0, dusen: 0 };
  for (const t of lig.takimlar || []) for (const o of t.kadro || []) {
    if (!o) continue; const id = String(o.id), once = keskinlikAl(lig, o, kurallar); let v;
    if (dk[id] > 0) v = once + a.artis * dk[id] / 90;
    else v = once - (ko[id] && ko[id].kalanHafta > 0 ? a.sakatDusus : a.dusus);
    v = Math.round(Math.max(a.taban, Math.min(100, v)) * 10) / 10; d.oyuncu[id] = v; if (v > once) sonuc.yukselen++; else if (v < once) sonuc.dusen++;
  }
  d.islenen = { [an]: 1 };   // yalnız son hafta tutulur (kayıt büyümesin); sezon|hafta anahtarı geriye gitmez
  return sonuc;
}
/** Yeni sezon: herkes hazırlık maçlarıyla başlangıç seviyesine gelir (kimse avantajlı/dezavantajlı başlamaz). */
export function keskinlikSezonuSifirla(lig, kurallar) {
  if (!lig || !lig.keskinlikDefteri) return; const a = keskinlikAyar(kurallar), d = defter(lig);
  for (const id of Object.keys(d.oyuncu)) d.oyuncu[id] = a.baslangic;
}
/** Ekran metni */
export function keskinlikYazi(v) { return v >= 95 ? 'Maça tam hazır' : v >= 80 ? 'Maç temposunda' : v >= 60 ? 'Biraz paslı' : 'Maç eksiği var'; }

/* SINAMA (ana_sinama, 22 Ara): sentetik lig, elle hesaplanmış beklenenler. Tarayıcı ölçümü ayrıca: tasarim-7/olcum/keskinlik_olc.py */
export function keskinlikSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) });
  const K = { kondisyon: { acik: true } };
  const lig = () => ({ sezon: '2030-31', oynananHafta: 1, takimlar: [{ id: 'a', kadro: [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }] }], kondisyonDefteri: { oyuncu: { p3: { kalanHafta: 2 } } } });
  const hafta = (n, ids) => [{ hafta: n, ev: 'a', dep: 'b', evOnbirId: ids, depOnbirId: [] }];
  const L = lig();
  t('kaydı olmayan oyuncu başlangıçta (100), çarpan 1', keskinlikAl(L, 'p1', K) === 100 && keskinlikCarpani(L, 'p1', K) === 1);
  L.keskinlikDefteri = { oyuncu: { p1: 70, p2: 70, p3: 70, p4: 31 }, islenen: {} };
  const r = keskinlikHaftasiniIsle(L, K, hafta(1, ['p1']));
  const o = L.keskinlikDefteri.oyuncu;
  t('90 dk oynayan +15 (70 → 85)', o.p1 === 85, o.p1);
  t('sağlıklı oynamayan −9 (70 → 61)', o.p2 === 61, o.p2);
  t('sakat oynamayan −12 (70 → 58)', o.p3 === 58, o.p3);
  t('taban 30 (31 → 30)', o.p4 === 30, o.p4);
  t('sayım: 1 yükselen 3 düşen', r && r.yukselen === 1 && r.dusen === 3, JSON.stringify(r));
  t('aynı hafta ikinci kez işlenmez', keskinlikHaftasiniIsle(L, K, hafta(1, ['p1'])) === null && o.p1 === 85);
  t('çarpan en düşükte 0,965 (30)', keskinlikCarpani(L, 'p4', K) === 0.965, keskinlikCarpani(L, 'p4', K));
  keskinlikHaftasiniIsle(L, K, hafta(2, ['p1'])); keskinlikHaftasiniIsle(L, K, hafta(3, ['p1']));
  t('her hafta oynayan 100 seviyesinde durur (85 → 100 → 100)', o.p1 === 100, o.p1);
  t('kadro kaydı olmayan hafta dokunmaz', keskinlikHaftasiniIsle(L, K, [{ hafta: 9, ev: 'a', dep: 'b' }]) === null && o.p2 === 43, o.p2);
  const KP = { kondisyon: { acik: false } };
  t('kondisyon kapalıysa keskinlik de kapalı (çarpan 1, işlenmez)', keskinlikCarpani(L, 'p4', KP) === 1 && keskinlikHaftasiniIsle(lig(), KP, hafta(1, ['p1'])) === null);
  keskinlikSezonuSifirla(L, K);
  t('yeni sezon herkes 100', ['p1', 'p2', 'p3', 'p4'].every(id => o[id] === 100));
  t('yazı bantları', keskinlikYazi(100) === 'Maça tam hazır' && keskinlikYazi(85) === 'Maç temposunda' && keskinlikYazi(61) === 'Biraz paslı' && keskinlikYazi(30) === 'Maç eksiği var');
  return s;
}
