/* ══════════════════════════════════════════════════════════════════
   HABER KAPISI — 26 Kasim 2026 (DERINLIK-PLANI Sira 1a)

   NEDEN: Gelen kutusu (7 kalip) ve hafta gazetesi (6 kalip) sayiyi ve
   adi kayittan okuyordu ama hicbir cumle ikinci bir yoldan denetlenmiyordu.
   Uretici `sayi()` bozuk alani sessizce 0 yapar: bozuk bir skor
   "Berabere kaldik · 0-0" diye kutuya dusebiliyordu (K-22: sessiz yanlis sayi).

   KURAL: Her ileti `kanit` tasir (kaydin HANGI satirindan geldigi). Kapi o
   satiri KENDISI okur, beklenen sayilari ve adlari BAGIMSIZ hesaplar, metindeki
   sayilari SIRASIYLA karsilastirir. Tutmayan cumle hic cikmaz; atilan sayi
   gunluge yazilir. Kapi `kanit`i siler (kayda girmez).

   Bu dosya uretici modulleri IMPORT ETMEZ: ikinci yol ayni kodu kosarsa
   denetim olmaz. Olasilik hesabi da kendi (ayri kesme sinirli) Poisson'u.
   ══════════════════════════════════════════════════════════════════ */
/* 22 Ara: kural kaynagi (uretici degil). Gosterilen olasiligin lambda katsayisi (simulasyon.beklentiKati) buradan KENDI okunur. */
import { VARSAYILAN_KURALLAR } from './kurallar.js?v=1797972897';

export const KALIPLAR = ['mac', 'sakatlik', 'iyilesme', 'ceza', 'kasa', 'odul', 'borc', 'olay',
  'skor', 'surpriz', 'hattrick', 'sonDakika', 'kart', 'transfer', 'lider', 'hoca'];

const GUNLUK = { gecen: 0, atilan: 0, son: [] };
/** Bu oturumda kapidan gecen / atilan cumle sayisi ve son 20 atilma nedeni. */
export function kapiGunlugu() { return { gecen: GUNLUK.gecen, atilan: GUNLUK.atilan, son: GUNLUK.son.slice() }; }
export function kapiGunluguSifirla() { GUNLUK.gecen = 0; GUNLUK.atilan = 0; GUNLUK.son.length = 0; }

const tam = x => typeof x === 'number' && Number.isInteger(x) && x >= 0;
const say = x => typeof x === 'number' && Number.isFinite(x);
const yazi = x => typeof x === 'string' && x.trim().length > 0;
const bos = x => x === undefined || x === null || x === '';
const dizi = x => (Array.isArray(x) ? x : []);
const T = v => ({ c: 'T', v }), Y = v => ({ c: 'Y', v }), P = v => ({ c: 'P', v });

/** Metindeki sayilar, soldan saga. Turkce bicim: binlik nokta, ondalik virgul.
 *  Skor tiresi isaret sayilmaz ("2-1" -> 2, 1); bosluktan sonra gelen eksi isarettir. k = ondalik basamak. */
export function metinSayilari(m) {
  const o = [], re = /(?<![\d,.])(-?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?/g;
  let r;
  while ((r = re.exec(String(m)))) {
    const isaret = r[1] && !/\d/.test(String(m).charAt(r.index - 1)) ? -1 : 1;
    o.push({ v: isaret * Number(r[2].replace(/\./g, '') + (r[3] ? '.' + r[3] : '')), k: r[3] ? r[3].length : 0 });
  }
  return o;
}

/** Beklenen {sayilar, adlar, desen} metne uyuyor mu? Uymuyorsa neden, uyuyorsa null. */
export function metniDenetle(metin, b) {
  if (!b) return 'kayit okunamadi';
  const adlar = b.adlar || [];
  for (const a of adlar) { if (!yazi(a) || !/\p{L}/u.test(a)) return 'ad bos: ' + a; if (metin.indexOf(a) < 0) return 'ad yok: ' + a; }   // '-' gibi yer tutucu ad degildir (motor-1 golcusuz gol)
  for (const d of b.desen || []) if (!(typeof d === 'function' ? d(metin) : d.test(metin))) return 'kalip tutmadi: ' + String(d).slice(0, 60);
  let m = metin;
  for (const a of adlar.slice().sort((x, y) => y.length - x.length)) m = m.split(a).join(' # ');
  const t = metinSayilari(m), s = b.sayilar || [];
  if (t.length !== s.length) return 'sayi adedi ' + t.length + ' / ' + s.length;
  for (let i = 0; i < s.length; i++) {
    const x = t[i], y = s[i];
    if (!say(y.v)) return 'beklenen sayi bozuk';
    const tut = y.c === 'T' ? x.k === 0 && x.v === y.v
      : y.c === 'Y' ? x.k === 0 && Math.abs(x.v - y.v) <= 0.5 + 1e-4
        : x.k >= 1 && Math.abs(x.v - y.v) <= 0.5 * Math.pow(10, -x.k) + 1e-6;
    if (!tut) return 'sayi ' + (i + 1) + ': metin ' + x.v + ', kayit ' + y.v;
  }
  return null;
}

function takimAd(lig, id) {
  const t = dizi(lig && lig.takimlar).find(x => x && x.id === id);
  return t && yazi(t.ad) ? t.ad : null;
}
/** Bos ya da yazi; baska bir sey (sayi, nesne) bozuk kayittir. */
function secmeli(x, adlar) { if (bos(x)) return true; if (!yazi(x)) return false; adlar.push(x); return true; }

/* Kendi Poisson'u: 0..40 gol (uretici 0..30; fark 1e-12 altinda). Esit gucte (fark < 1e-9) taraf favori sayilir.
   22 Ara (kalibrasyon): lambda x kurallar.simulasyon.beklentiKati (kural yoksa 1); uretici gelenkutusu.macBeklentisi ile ayni kural, ayri okuma. */
const beklentiKatsayisi = () => { const k = Number(((VARSAYILAN_KURALLAR || {}).simulasyon || {}).beklentiKati); return Number.isFinite(k) && k > 0 ? k : 1; };
function kazanmaIhtimali(e, q, evde) {
  const p = l => { const o = []; let v = Math.exp(-l); for (let k = 0; k <= 40; k++) { o.push(v); v = v * l / (k + 1); } return o; };
  const c = beklentiKatsayisi(), a = p(e * c), b = p(q * c); let ev = 0, ber = 0, dep = 0;
  a.forEach((x, i) => b.forEach((z, j) => { if (i > j) ev += x * z; else if (i < j) dep += x * z; else ber += x * z; }));
  const top = ev + ber + dep, kaz = (evde ? ev : dep) / top, kay = (evde ? dep : ev) / top;
  return { kaz, ber: ber / top, kay };
}
function hukumBul(k, fark) {
  const fav = k.kaz >= k.kay - 1e-9;
  const kuyruk = fav ? (fark > 0 ? 1 : fark === 0 ? k.ber + k.kay : k.kay) : (fark < 0 ? 1 : fark === 0 ? k.ber + k.kaz : k.kaz);
  return kuyruk >= .45 ? 'Beklenen sonuç.' : kuyruk >= .30 ? 'Olağan sonuç.' : kuyruk >= .20 ? 'Beklenmedik sonuç.' : 'Büyük sürpriz.';
}
const sonunda = s => m => m.slice(-s.length) === s;
/* Sezon neti, merkez.sezonNeti'den BAGIMSIZ: kasaDefteri bu sezonun 1..n haftasi eksiksiz ve sirali degilse null. */
function sezonNetiBagimsiz(lig, id) {
  const n = lig && lig.oynananHafta; if (!tam(n) || !n) return null;
  const l = dizi(lig.kasaDefteri).filter(x => x && (x.sezon === undefined || x.sezon === (lig.sezon || null))); if (l.length < n) return null;
  let t = 0; const son = l.slice(l.length - n);
  for (let i = 0; i < n; i++) { if (son[i].hafta !== i + 1) return null; const x = dizi(son[i].hareket).find(y => y && y.takim === id); if (!x || !say(x.net)) return null; t += x.net; }
  return t;
}
const sirali = (a, b) => m => { const i = m.indexOf(a); return i >= 0 && m.indexOf(b, i + a.length) >= 0; };

/* ─────────── KAYITTAN BAGIMSIZ BEKLENTI (kalip basina) ─────────── */
const KUTU = {
  mac(i, h, c) {
    const m = dizi(h.sonuclar)[i.kanit.i];
    if (!m || (m.ev !== c.benimId && m.dep !== c.benimId) || !tam(m.evGol) || !tam(m.depGol)) return null;
    const ev = m.ev === c.benimId, b = ev ? m.evGol : m.depGol, o = ev ? m.depGol : m.evGol, rakip = takimAd(c.lig, ev ? m.dep : m.ev);
    if (!rakip) return null;
    const r = { sayilar: [T(b), T(o)], adlar: [rakip], desen: [new RegExp('^' + (b > o ? 'Kazandık' : b < o ? 'Kaybettik' : 'Berabere kaldık') + ' · '), new RegExp('\\| ' + (ev ? 'Sahamızda' : 'Deplasmanda') + ' oynandı\\. ')] };
    const st = m.istatistik || {}, e = st.evGucBeklenen, q = st.depGucBeklenen;
    if (!bos(e) || !bos(q)) {
      if (!(say(e) && say(q) && e > 0 && q > 0)) return null;   // beklenti alani var ama bozuk: cumle cikmaz
      const k = kazanmaIhtimali(e, q, ev);
      r.sayilar.push(Y(k.kaz * 100)); r.desen.push(sonunda(' idi. ' + hukumBul(k, b - o)));
      return r;
    }
    if (b === 0) { r.desen.push(sonunda('Gol atamadık.')); return r; }
    const n = new Map();
    for (const x of dizi(m.olaylar)) if (x && x.tur === 'gol' && x.takim === c.benimId && yazi(x.oyuncu)) n.set(x.oyuncu, (n.get(x.oyuncu) || 0) + 1);
    if (!n.size) { r.sayilar.push(T(b)); r.desen.push(sonunda(' gol attık.')); return r; }
    if ([...n.values()].reduce((x, y) => x + y, 0) > b) return null;   // olaydaki gol skoru asiyor: kayit kendi icinde tutmuyor
    for (const [a, k] of n) { r.adlar.push(a); if (k > 1) r.sayilar.push(T(k)); }
    r.desen.push(/Gollerimiz: /);
    return r;
  },
  sakatlik(i, h, c) {
    const s = dizi(h.kondisyon && h.kondisyon.yeniSakatlar)[i.kanit.i], adlar = [];
    if (!s || s.takim !== c.benimId || !yazi(s.ad) || !tam(s.hafta)) return null;
    adlar.push(s.ad);
    if (!secmeli(s.mevki, adlar) || !secmeli(s.bant, adlar) || !secmeli(s.sebep, adlar)) return null;
    return { adlar, sayilar: s.hafta > 0 ? [T(s.hafta)] : [], desen: [new RegExp(s.bant === 'hastalık' ? '^.* hastalandı \\| ' : '^.* sakatlandı \\| '), s.hafta > 0 ? sonunda(' hafta yok') : (m => !/hafta yok/.test(m))] };
  },
  olay(i, h) {   /* olay-motoru: ileti kayittaki olayin kendisi mi, metindeki sayi kayittaki etki mi */
    const s = h.olay;
    if (!s || !s.ileti || s.olay !== i.kanit.kod || !yazi(s.ileti.baslik) || !(tam(s.etki) && s.etki > 0)) return null;
    return { adlar: [], sayilar: [T(s.etki)], desen: [x => x.indexOf(s.ileti.baslik + ' | ') === 0] };
  },
  iyilesme(i, h, c) {
    const s = dizi(h.kondisyon && h.kondisyon.iyilesenler)[i.kanit.i], adlar = [];
    if (!s || s.takim !== c.benimId || !yazi(s.ad)) return null;
    adlar.push(s.ad); if (!secmeli(s.mevki, adlar)) return null;
    if (!bos(s.sure) && !(tam(s.sure) && s.sure > 0)) return null; if (!bos(s.kondisyon) && !tam(s.kondisyon)) return null;
    const sayilar = [], desen = [/ iyileşti \| /];
    if (!bos(s.sure)) { sayilar.push(T(s.sure)); desen.push(/ hafta sonra yeniden kadroda/); } else desen.push(x => /yeniden kadroda/.test(x) && !/hafta sonra/.test(x));
    if (!bos(s.kondisyon)) { sayilar.push(T(s.kondisyon)); desen.push(sonunda(' · kondisyon ' + s.kondisyon)); } else desen.push(x => !/kondisyon/.test(x));
    return { adlar, sayilar, desen };
  },
  ceza(i, h, c) {
    const s = dizi(h.yeniCezalar)[i.kanit.i], adlar = [];
    if (!s || s.takim !== c.benimId || !yazi(s.ad) || !tam(s.mac)) return null;
    adlar.push(s.ad); if (!secmeli(s.sebep, adlar)) return null;
    return { adlar, sayilar: s.mac > 0 ? [T(s.mac)] : [], desen: [/ cezalı \| /, s.mac > 0 ? sonunda(' maç') : (m => !/ maç$/.test(m))] };
  },
  kasa(i, h, c) {
    const s = dizi(h.kasaHareketi)[i.kanit.i];
    if (!s || s.takim !== c.benimId || !say(s.gelir) || !say(s.gider) || !say(s.net) || !say(s.kasa)) return null;
    if (Math.abs(s.net - (s.gelir - s.gider)) > 0.0011) return null;   // kasa satiri kendi icinde tutmuyor (lig.js kasayiIsle: net = gelir - gider)
    if (!bos(s.kasaSon) && !say(s.kasaSon)) return null;
    const son = bos(s.kasaSon) ? s.kasa : s.kasaSon, ek = Math.round((son - s.kasa) * 1000) / 1000;
    const sayilar = [P(son), P(s.gelir), P(s.gider), P(s.net)];
    if (Math.abs(ek) >= 0.005) sayilar.push(P(ek));
    const sn = sezonNetiBagimsiz(c.lig, c.benimId), desen = [/^Hafta kapanışı · kasa /, /\| Gelir .* · Gider .* · Net /];
    if (sn === null) desen.push(x => !/Sezon maç neti/.test(x)); else { sayilar.push(P(sn)); desen.push(/ · Sezon maç neti /); }
    return { adlar: [], sayilar, desen };
  },
  odul(i, h, c) {
    const s = dizi(h.odulSonucu && h.odulSonucu.secilen)[i.kanit.i];
    if (!s || s.takim !== c.benimId || !yazi(s.ad) || !tam(s.gol) || !tam(s.asist) || !say(s.odul)) return null;
    const m = dizi(h.sonuclar).find(x => x && (x.ev === s.takim || x.dep === s.takim)), rakip = m ? takimAd(c.lig, m.ev === s.takim ? m.dep : m.ev) : null, adlar = [s.ad];
    if (rakip) adlar.push(rakip);
    return { adlar, sayilar: [T(s.gol), T(s.asist), P(s.odul)], desen: [/ maçın oyuncusu \| /, rakip ? (x => x.indexOf('| ' + rakip + ' maçında ') >= 0) : (x => !/ maçında /.test(x))] };
  },
  borc(i, h, c) {
    const s = dizi(h.borcSonucu && h.borcSonucu.olaylar)[i.kanit.i], z = s && dizi(s.zorlaSatilan);
    if (!s || s.takim !== c.benimId || !z.length || !say(s.yeniKasa) || !z.every(x => x && yazi(x.ad) && say(x.tutar))) return null;
    return { adlar: z.map(x => x.ad), sayilar: z.map(x => P(x.tutar)).concat([P(s.yeniKasa)]), desen: [/^Zorunlu satış · /, /karşılığında satıldı\. Yeni kasa /] };
  },
};

const GAZETE = {
  _mac(i, lig, c) { const m = dizi(lig.sonuclar)[i.kanit.i]; return m && m.hafta === c.hafta && tam(m.evGol) && tam(m.depGol) && takimAd(lig, m.ev) && takimAd(lig, m.dep) ? m : null; },
  skor(i, lig, c) {
    const m = GAZETE._mac(i, lig, c); if (!m || m.evGol === m.depGol) return null;
    const fark = Math.abs(m.evGol - m.depGol), top = m.evGol + m.depGol;
    /* "Haftanin skoru" iddiasi: o hafta daha buyuk farkli (esitse daha cok gollu) mac yok */
    if (dizi(lig.sonuclar).some(x => x && x.hafta === c.hafta && (Math.abs(x.evGol - x.depGol) > fark || (Math.abs(x.evGol - x.depGol) === fark && x.evGol + x.depGol > top)))) return null;
    const evK = m.evGol > m.depGol, k = takimAd(lig, evK ? m.ev : m.dep), kb = takimAd(lig, evK ? m.dep : m.ev);
    return { adlar: [k, kb], sayilar: [T(Math.max(m.evGol, m.depGol)), T(Math.min(m.evGol, m.depGol))], desen: [/^Haftanın skoru: /, sirali(k, kb)] };
  },
  surpriz(i, lig, c) {
    const m = GAZETE._mac(i, lig, c); if (!m) return null;
    const st = m.istatistik || {}, e = st.evGucBeklenen, q = st.depGucBeklenen;
    if (!(say(e) && say(q) && e > 0 && q > 0)) return null;
    const k = kazanmaIhtimali(e, q, true), f = m.evGol - m.depGol, hk = hukumBul(k, f);
    if (!/^(Beklenmedik|Büyük)/.test(hk)) return null;   // surpriz olmayan mac surpriz diye yazilmaz
    const A = takimAd(lig, m.ev), B = takimAd(lig, m.dep), kaz = f > 0 ? A : f < 0 ? B : null, p = f > 0 ? k.kaz : f < 0 ? k.kay : k.ber;
    return { adlar: [A, B], sayilar: [T(m.evGol), T(m.depGol), Y(p * 100)], desen: [new RegExp('^' + hk.replace('.', '') + ': '), sirali(A + ' ', ' ' + B), x => x.indexOf('maç öncesi ' + (kaz ? kaz + ' için kazanma' : 'beraberlik') + ' ihtimali %') >= 0] };
  },
  hattrick(i, lig, c) {
    const m = GAZETE._mac(i, lig, c), id = i.kanit.o; if (!m || bos(id)) return null;
    const g = dizi(m.olaylar).filter(x => x && x.tur === 'gol' && x.oyuncuId === id);
    if (g.length < 3 || !yazi(g[0].oyuncu)) return null;
    const takimGol = g[0].takim === m.ev ? m.evGol : g[0].takim === m.dep ? m.depGol : -1;
    if (g.length > takimGol) return null;   // oyuncu takiminin attigindan cok gol: kayit tutmuyor
    return { adlar: [g[0].oyuncu, takimAd(lig, m.ev), takimAd(lig, m.dep)], sayilar: [T(g.length), T(m.evGol), T(m.depGol)], desen: [/ gol attı \(/] };
  },
  sonDakika(i, lig, c) {
    const m = GAZETE._mac(i, lig, c); if (!m || m.evGol === m.depGol || !tam(c.sonDakika)) return null;
    const kaz = m.evGol > m.depGol ? m.ev : m.dep, g = dizi(m.olaylar).filter(x => x && x.tur === 'gol');
    if (!g.every(x => tam(x.dakika) && (x.takim === m.ev || x.takim === m.dep))) return null;
    const s = g.map((x, j) => [x, j]).sort((a, b) => a[0].dakika - b[0].dakika || a[1] - b[1]).map(x => x[0]);
    /* Bagimsiz tanim: kazananin farki SON KEZ 0 ya da eksi oldugu andan sonraki gol (ondan sonra hep onde). */
    let fark = 0, son = -1;
    s.forEach((x, j) => { fark += x.takim === kaz ? 1 : -1; if (fark <= 0) son = j; });
    const k = s[son + 1];
    if (!k || k.takim !== kaz || k.dakika < c.sonDakika || !yazi(k.oyuncu)) return null;
    return { adlar: [k.oyuncu, takimAd(lig, kaz)], sayilar: [T(k.dakika)], desen: [/\. dakikada kazandırdı \(/] };
  },
  kart(i, lig, c) {
    if (Array.isArray(i.kanit.liste)) {   // birden cok kirmizi tek satir: o haftanin BUTUN kirmizilari, sirayla
      if (i.kanit.liste.length < 2) return null;
      const adlar = [], sayilar = [];
      for (const x of i.kanit.liste) {
        const m = Array.isArray(x) ? GAZETE._mac({ kanit: { i: x[0] } }, lig, c) : null, o = m && dizi(m.olaylar)[x[1]];
        if (!o || o.tur !== 'kirmizi' || !yazi(o.oyuncu) || !tam(o.dakika) || (o.takim !== m.ev && o.takim !== m.dep)) return null;
        adlar.push(o.oyuncu, takimAd(lig, o.takim)); sayilar.push(T(o.dakika));
      }
      const hepsi = dizi(lig.sonuclar).reduce((t, m) => t + (m && m.hafta === c.hafta ? dizi(m.olaylar).filter(o => o && o.tur === 'kirmizi').length : 0), 0);
      if (hepsi !== i.kanit.liste.length) return null;   // eksik liste "kartlar" diye sunulmaz
      return { adlar, sayilar, desen: [/^Kırmızı kartlar: /] };
    }
    const m = GAZETE._mac(i, lig, c), o = m && dizi(m.olaylar)[i.kanit.j];
    if (!o || o.tur !== 'kirmizi' || !yazi(o.oyuncu) || !tam(o.dakika) || (o.takim !== m.ev && o.takim !== m.dep)) return null;
    return { adlar: [o.oyuncu, takimAd(lig, o.takim)], sayilar: [T(o.dakika)], desen: [/^Kırmızı kart: /] };
  },
  transfer(i, lig, c) {
    const t = dizi(lig.transferler)[i.kanit.i];
    if (!t || t.tur === 'serbest' || t.etkiHafta !== c.hafta || !yazi(t.kimden) || !yazi(t.kime)) return null;
    const gelen = dizi(t.gelen), giden = bos(t.giden) ? [] : t.giden;
    if (!gelen.length || !Array.isArray(giden) || !gelen.concat(giden).every(yazi) || !(bos(t.nakit) || say(t.nakit))) return null;
    const n = Number(t.nakit) || 0;
    return { adlar: [t.kimden, t.kime].concat(gelen, giden), sayilar: n ? [P(Math.abs(n))] : [], desen: [/^Transfer: /, sirali(t.kimden + ', ' + t.kime, ' takımından ')] };
  },
  lider(i, lig, c) {
    const p = c.kurallar && c.kurallar.puan, id = i.kanit.id, ad = takimAd(lig, id);
    if (!p || !say(p.galibiyet) || !say(p.beraberlik) || !say(p.maglubiyet) || !ad) return null;
    const P_ = n => { const o = {}; for (const t of dizi(lig.takimlar)) if (t) o[t.id] = 0;
      for (const m of dizi(lig.sonuclar)) { if (!m || !(m.hafta <= n) || !(m.ev in o) || !(m.dep in o)) continue; if (!tam(m.evGol) || !tam(m.depGol)) return null;
        o[m.ev] += m.evGol > m.depGol ? p.galibiyet : m.evGol < m.depGol ? p.maglubiyet : p.beraberlik; o[m.dep] += m.depGol > m.evGol ? p.galibiyet : m.depGol < m.evGol ? p.maglubiyet : p.beraberlik; }
      return o; };
    const simdi = P_(c.hafta); if (!simdi || !(id in simdi)) return null;
    const enCok = Math.max(...Object.values(simdi)); if (simdi[id] !== enCok) return null;   // adi gecen takim zirvede degil
    const yeni = /^Yeni lider: /.test(i.metin || '');
    if (c.hafta > 1) {
      const once = P_(c.hafta - 1); if (!once) return null;
      const m0 = Math.max(...Object.values(once)), ortak = Object.values(once).filter(x => x === m0).length;
      if (yeni && once[id] === m0 && ortak === 1) return null;   // gecen hafta tek basina liderdi: "yeni" yalan
      if (!yeni && once[id] !== m0) return null;                   // gecen hafta zirvede degildi: "yeni" denmeliydi
    } else if (yeni) return null;
    return { adlar: [ad], sayilar: [T(simdi[id])], desen: [/^(Yeni lider|Lider): /, sonunda(' puan).')] };
  },
  /* RAKIP HOCA (DERINLIK 15): defter satiri + KENDI donem penceresi ve KENDI Poisson'u; esik ust uste tutmuyorsa cumle cikmaz. */
  hoca(i, lig, c) {
    const k = i.kanit || {}, l = dizi(lig.hocaDefteri && lig.hocaDefteri[k.takim]), e = l[k.j], y = l[k.j + 1], ad = takimAd(lig, k.takim);
    const p = c.kurallar && c.kurallar.puan, A = c.hoca || {}, sz = lig.sezon || null;
    if (!e || !y || !ad || !yazi(e.ad) || !yazi(y.ad) || e.ad === y.ad || !e.cikis || e.cikis.hafta !== c.hafta || (e.cikis.sezon || null) !== sz) return null;
    if (!y.basla || y.basla.hafta !== c.hafta || (y.basla.sezon || null) !== sz) return null;
    if (!p || !say(p.galibiyet) || !say(p.beraberlik) || !say(p.maglubiyet) || !say(A.esik) || !tam(A.ustUste) || !tam(A.pencere) || !tam(A.enAz)) return null;
    const sezonYolu = say(A.sezonEsik) && tam(A.sezonEnAz), b = e.basla, pencere = (n, P_, E_) => {
      const l2 = dizi(lig.sonuclar).filter(m => m && (m.ev === k.takim || m.dep === k.takim) && m.hafta <= n && (!b || (b.sezon || null) !== sz || m.hafta > b.hafta)).sort((x, z) => x.hafta - z.hafta);
      const o = [];
      for (const m of l2) {
        if (!tam(m.evGol) || !tam(m.depGol)) return null;
        const st = m.istatistik || {}, ev = m.ev === k.takim; if (!say(st.evGucBeklenen) || !say(st.depGucBeklenen) || !(st.evGucBeklenen > 0) || !(st.depGucBeklenen > 0)) continue;
        const q = kazanmaIhtimali(st.evGucBeklenen, st.depGucBeklenen, ev), a = ev ? m.evGol : m.depGol, z = ev ? m.depGol : m.evGol;
        o.push([a > z ? p.galibiyet : a === z ? p.beraberlik : p.maglubiyet, p.galibiyet * q.kaz + p.beraberlik * q.ber + p.maglubiyet * q.kay]);
      }
      const s = o.slice(-(P_ || A.pencere)); if (s.length < (E_ || A.enAz)) return null;
      const al = s.reduce((t, x) => t + x[0], 0), bek = s.reduce((t, x) => t + x[1], 0);
      return { n: s.length, al, bek, fark: (al - bek) / s.length };
    };
    const sonK = n => { const w = pencere(n); return !!(w && w.fark <= A.esik + 1e-9); }, sezK = n => { if (!sezonYolu) return false; const w = pencere(n, 1e9, A.sezonEnAz); return !!(w && w.fark <= A.sezonEsik + 1e-9); };
    for (let d = 0; d < A.ustUste; d++) if (!sonK(c.hafta - d) && !sezK(c.hafta - d)) return null;   // iki yolun hicbiri ust uste tutmadi: gerekce yalan
    const sezonMu = / \(bu sezon \d/.test(i.metin || '');
    if (sezonMu ? (sonK(c.hafta) || !sezK(c.hafta)) : !sonK(c.hafta)) return null;   // yazilan gerekce o haftanin gercek tetigi degil
    const w = sezonMu ? pencere(c.hafta, 1e9, A.sezonEnAz) : pencere(c.hafta);
    return { adlar: [ad, e.ad, y.ad], sayilar: [T(w.n), T(w.al), P(w.bek)], desen: [/^Hoca değişti · /, sirali(e.ad + ' gitti, ', y.ad + ' geldi'), sonunda(').'), sezonMu ? / \(bu sezon \d/ : / \(son \d/] };
  },
};

/**
 * Iletileri kapidan gecirir. Tutmayan cumle ATILIR (gunluge yazilir); gecenlerin `kanit` alani silinir.
 * tur kutu ise kaynak = haftaOynat donusu, ctx = {benimId, lig}; tur gazete ise kaynak = lig, ctx = {hafta, kurallar, sonDakika}.
 * ctx.defter: true ise atilan sayi lig.haberDefteri.atilan alanina eklenir (yalniz atilan varsa; temiz kayda alan eklenmez).
 */
export function haberKapisi(iletiler, kaynak, ctx, tur) {
  const c = ctx || {}, tablo = tur === 'gazete' ? GAZETE : KUTU, cikti = [];
  let atilan = 0;
  for (const i of Array.isArray(iletiler) ? iletiler : []) {
    let neden = null;
    try {
      const f = i && i.kanit && i.tur !== '_mac' && Object.prototype.hasOwnProperty.call(tablo, i.tur) ? tablo[i.tur] : null;
      const metin = tur === 'gazete' ? String((i && i.metin) || '') : String((i && i.baslik) || '') + ' | ' + String((i && i.metin) || '');
      neden = !f ? 'kanit yok' : metniDenetle(metin, f(i, kaynak || {}, c));
    } catch (e) { neden = 'hata: ' + (e && e.message); }
    if (neden) {
      atilan++; GUNLUK.atilan++; GUNLUK.son.push(((i && i.tur) || '?') + ': ' + neden); if (GUNLUK.son.length > 20) GUNLUK.son.shift();
      try { console.warn('[haber kapısı] atıldı', (i && i.tur) || '?', neden); } catch (e) { /* konsol yok */ }
      continue;
    }
    GUNLUK.gecen++;
    const o = Object.assign({}, i); delete o.kanit; cikti.push(o);
  }
  if (atilan && c.defter && c.lig && typeof c.lig === 'object') {
    const d = c.lig.haberDefteri = (c.lig.haberDefteri && typeof c.lig.haberDefteri === 'object') ? c.lig.haberDefteri : {};
    d.atilan = (Number(d.atilan) || 0) + atilan;
  }
  return cikti;
}

/* ─────────────────────────── SINAMA ─────────────────────────── */
export function haberKapisiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const J = x => JSON.stringify(x);
  ok('sayilar: skor tiresi isaret degil, eksi isaret, binlik nokta, sira', J(metinSayilari('Kaybettik · 2-4 Ege | Net -1,36 M · kasa 1.234,56 M · 90. dakika · %45')) === J([{ v: 2, k: 0 }, { v: 4, k: 0 }, { v: -1.36, k: 2 }, { v: 1234.56, k: 2 }, { v: 90, k: 0 }, { v: 45, k: 0 }]), J(metinSayilari('Kaybettik · 2-4 Ege | Net -1,36 M · kasa 1.234,56 M · 90. dakika · %45')));
  ok('sayilar: "10-2" iki sayi, "12,5" bir ondalikli', J(metinSayilari('10-2 ve 12,5')) === J([{ v: 10, k: 0 }, { v: 2, k: 0 }, { v: 12.5, k: 1 }]));

  const lig = { takimlar: [{ id: 'ben', ad: 'Takımım' }, { id: 'r', ad: 'Ege 1907' }] };
  const h = { hafta: 3, sonuclar: [{ hafta: 3, ev: 'ben', dep: 'r', evGol: 2, depGol: 1, olaylar: [] }],
    kasaHareketi: [{ takim: 'ben', gelir: 0.04, gider: 1.4, net: -1.36, kasa: 13.64 }] };
  const ctx = { benimId: 'ben', lig };
  const mac = (baslik, metin, kanit) => ({ tur: 'mac', baslik, metin, kanit: kanit === undefined ? { i: 0 } : kanit });
  const gec = l => haberKapisi(l, h, ctx, 'kutu').length;
  ok('dogru mac cumlesi gecer; rakip adindaki 1907 sayi sanilmaz; kanit silinir', gec([mac('Kazandık · 2-1 Ege 1907', 'Sahamızda oynandı. 2 gol attık.')]) === 1 && !('kanit' in haberKapisi([mac('Kazandık · 2-1 Ege 1907', 'Sahamızda oynandı. 2 gol attık.')], h, ctx, 'kutu')[0]));
  ok('ters skor, yanlis fiil, yanlis rakip, yanlis yer, kanitsiz: hepsi atilir', gec([mac('Kazandık · 1-2 Ege 1907', 'Sahamızda oynandı. 2 gol attık.'), mac('Berabere kaldık · 2-1 Ege 1907', 'Sahamızda oynandı. 2 gol attık.'),
    mac('Kazandık · 2-1 Takımım', 'Sahamızda oynandı. 2 gol attık.'), mac('Kazandık · 2-1 Ege 1907', 'Deplasmanda oynandı. 2 gol attık.'), mac('Kazandık · 2-1 Ege 1907', 'Sahamızda oynandı. 2 gol attık.', null)]) === 0);
  ok('bozuk skor (yazi, eksi, NaN) cumle vermez ve patlamaz', [['2', 1], [-1, 1], [NaN, 0], [null, 0]].every(([a, b]) => haberKapisi([mac('Berabere kaldık · 0-0 Ege 1907', 'Sahamızda oynandı. Gol atamadık.')], { sonuclar: [{ ev: 'ben', dep: 'r', evGol: a, depGol: b }] }, ctx, 'kutu').length === 0));
  { const be = { sonuclar: [{ ev: 'ben', dep: 'r', evGol: 1, depGol: 0, olaylar: [], istatistik: { evGucBeklenen: 2.4, depGucBeklenen: 0.7 } }] };
    const k = kazanmaIhtimali(2.4, 0.7, true), pc = Math.round(k.kaz * 100);
    const gecti = (y, hk) => haberKapisi([mac('Kazandık · 1-0 Ege 1907', 'Sahamızda oynandı. Maç öncesi kazanma ihtimalimiz %' + y + ' idi. ' + hk)], be, ctx, 'kutu').length;
    ok('beklenti: dogru yuzde ve hukum gecer; 1 puan kaymis yuzde ya da yanlis hukum atilir', gecti(pc, 'Beklenen sonuç.') === 1 && gecti(pc + 1, 'Beklenen sonuç.') === 0 && gecti(pc, 'Büyük sürpriz.') === 0, pc); }
  const kasa = (b, m) => haberKapisi([{ tur: 'kasa', baslik: b, metin: m, kanit: { i: 0 } }], h, ctx, 'kutu').length;
  ok('kasa: dogru satir gecer; isaret kaybi, gelir-gider yer degisimi atilir', kasa('Hafta kapanışı · kasa 13,64 M', 'Gelir 0,04 M · Gider 1,40 M · Net -1,36 M') === 1
    && kasa('Hafta kapanışı · kasa 13,64 M', 'Gelir 0,04 M · Gider 1,40 M · Net 1,36 M') === 0 && kasa('Hafta kapanışı · kasa 13,64 M', 'Gelir 1,40 M · Gider 0,04 M · Net -1,36 M') === 0);
  ok('kasa: net gelir-giderle tutmayan kayit cumle vermez', haberKapisi([{ tur: 'kasa', baslik: 'Hafta kapanışı · kasa 13,64 M', metin: 'Gelir 0,04 M · Gider 1,40 M · Net -1,00 M', kanit: { i: 0 } }], { kasaHareketi: [{ takim: 'ben', gelir: 0.04, gider: 1.4, net: -1, kasa: 13.64 }] }, ctx, 'kutu').length === 0);
  ok('baskasinin satiri ve bilinmeyen tur atilir', haberKapisi([{ tur: 'kasa', baslik: 'Hafta kapanışı · kasa 13,64 M', metin: 'Gelir 0,04 M · Gider 1,40 M · Net -1,36 M', kanit: { i: 0 } }], h, { benimId: 'r', lig }, 'kutu').length === 0
    && haberKapisi([{ tur: 'uydurma', baslik: 'x', metin: 'y', kanit: { i: 0 } }, { tur: '_mac', metin: 'x', kanit: { i: 0 } }], lig, { hafta: 3 }, 'gazete').length === 0);

  /* Gazete: lider iddiasi */
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  const L = { takimlar: [{ id: 'a', ad: 'Alfa' }, { id: 'b', ad: 'Beta' }, { id: 'c', ad: 'Gama' }, { id: 'd', ad: 'Delta' }],
    sonuclar: [{ hafta: 1, ev: 'a', dep: 'b', evGol: 2, depGol: 0 }, { hafta: 1, ev: 'c', dep: 'd', evGol: 1, depGol: 1 }, { hafta: 2, ev: 'b', dep: 'c', evGol: 0, depGol: 3 }, { hafta: 2, ev: 'd', dep: 'a', evGol: 0, depGol: 0 }] };
  const lid = (metin, id, hf) => haberKapisi([{ tur: 'lider', metin, kanit: { id } }], L, { hafta: hf, kurallar: kur }, 'gazete').length;
  /* 2. hafta: Alfa 4, Gama 4 (esit zirve), Delta 2, Beta 0; 1. hafta tek lider Alfa (3). */
  ok('lider: zirvedeki takim ve puani gecer; yanlis takim, yanlis puan, yalan "yeni", eksik "yeni" atilir', lid('Lider: Alfa (4 puan).', 'a', 2) === 1 && lid('Yeni lider: Gama (4 puan).', 'c', 2) === 1 && lid('Lider: Beta (4 puan).', 'b', 2) === 0
    && lid('Lider: Alfa (5 puan).', 'a', 2) === 0 && lid('Yeni lider: Alfa (4 puan).', 'a', 2) === 0 && lid('Yeni lider: Alfa (3 puan).', 'a', 1) === 0 && lid('Lider: Gama (4 puan).', 'c', 2) === 0 && lid('Lider: Alfa (3 puan).', 'a', 1) === 1);
  const sk = (metin, i) => haberKapisi([{ tur: 'skor', metin, kanit: { i } }], L, { hafta: 2, kurallar: kur }, 'gazete').length;
  ok('skor: en buyuk farkli mac gecer, galip once; ters sira ya da kucuk fark atilir', sk('Haftanın skoru: Gama 3-0 Beta.', 2) === 1 && sk('Haftanın skoru: Beta 0-3 Gama.', 2) === 0 && sk('Haftanın skoru: Beta 3-0 Gama.', 2) === 0 && sk('Haftanın skoru: Delta 0-0 Alfa.', 3) === 0);
  { const LK = { takimlar: L.takimlar, sonuclar: [{ hafta: 1, ev: 'a', dep: 'b', evGol: 0, depGol: 0, olaylar: [{ tur: 'kirmizi', oyuncu: '-', takim: 'a', dakika: 2 }, { tur: 'kirmizi', oyuncu: 'Kemal', takim: 'a', dakika: 2 }] }] };
    const kr = (metin, j) => haberKapisi([{ tur: 'kart', metin, kanit: { i: 0, j } }], LK, { hafta: 1 }, 'gazete').length;
    const krl = (metin, liste) => haberKapisi([{ tur: 'kart', metin, kanit: { liste } }], LK, { hafta: 1 }, 'gazete').length;
    const LK2 = JSON.parse(JSON.stringify(LK)); LK2.sonuclar[0].olaylar[0].oyuncu = 'Veli';
    const krl2 = (metin, liste) => haberKapisi([{ tur: 'kart', metin, kanit: { liste } }], LK2, { hafta: 1 }, 'gazete').length;
    ok('kartlar (tek satir): hepsi ve dakikalar dogruysa gecer; yanlis dakika, eksik liste, adsiz oyuncu atilir', krl2('Kırmızı kartlar: Veli (Alfa, 2. dakika), Kemal (Alfa, 2. dakika).', [[0, 0], [0, 1]]) === 1
      && krl2('Kırmızı kartlar: Veli (Alfa, 2. dakika), Kemal (Alfa, 3. dakika).', [[0, 0], [0, 1]]) === 0 && krl2('Kırmızı kartlar: Kemal (Alfa, 2. dakika).', [[0, 1]]) === 0 && krl('Kırmızı kartlar: - (Alfa, 2. dakika), Kemal (Alfa, 2. dakika).', [[0, 0], [0, 1]]) === 0);
    ok('kart: adsiz (-) oyuncu cumle vermez; adli oyuncu ve dakika gecer, yanlis dakika atilir', kr('Kırmızı kart: - (Alfa, 2. dakika).', 0) === 0 && kr('Kırmızı kart: Kemal (Alfa, 2. dakika).', 1) === 1 && kr('Kırmızı kart: Kemal (Alfa, 3. dakika).', 1) === 0); }
  { const LS = { takimlar: L.takimlar, sonuclar: [{ hafta: 1, ev: 'a', dep: 'b', evGol: 0, depGol: 2, olaylar: [], istatistik: { evGucBeklenen: 2.6, depGucBeklenen: 0.6 } }, { hafta: 1, ev: 'c', dep: 'd', evGol: 2, depGol: 0, olaylar: [], istatistik: { evGucBeklenen: 2.6, depGucBeklenen: 0.6 } }] };
    const k = kazanmaIhtimali(2.6, 0.6, true), hk = hukumBul(k, -2).replace('.', ''), pc = Math.round(k.kay * 100);
    const sp = (metin, i) => haberKapisi([{ tur: 'surpriz', metin, kanit: { i } }], LS, { hafta: 1 }, 'gazete').length;
    ok('surpriz: favori yenilince dogru hukum ve kazananin yuzdesi gecer; yuzde, hukum, kazanan yanlissa ya da mac surpriz degilse atilir', sp(hk + ': Alfa 0-2 Beta; maç öncesi Beta için kazanma ihtimali %' + pc + ' idi.', 0) === 1
      && sp(hk + ': Alfa 0-2 Beta; maç öncesi Beta için kazanma ihtimali %' + (pc + 2) + ' idi.', 0) === 0 && sp('Beklenen sonuç: Alfa 0-2 Beta; maç öncesi Beta için kazanma ihtimali %' + pc + ' idi.', 0) === 0
      && sp(hk + ': Alfa 0-2 Beta; maç öncesi Alfa için kazanma ihtimali %' + pc + ' idi.', 0) === 0 && sp(hk + ': Gama 2-0 Delta; maç öncesi Gama için kazanma ihtimali %' + Math.round(k.kaz * 100) + ' idi.', 1) === 0, hk + ' ' + pc); }
  { /* 1c: tekrar yerine gercek degisen bilgi (sezon neti, rakip, donus suresi) de denetli */
    const LT = { sezon: 's1', oynananHafta: 2, takimlar: lig.takimlar, kasaDefteri: [{ hafta: 1, sezon: 's1', hareket: [{ takim: 'ben', net: 0.5 }] }, { hafta: 2, sezon: 's1', hareket: [{ takim: 'ben', net: -1.36 }] }] };
    const HT = { sonuclar: [{ hafta: 2, ev: 'r', dep: 'ben', evGol: 0, depGol: 1, olaylar: [] }], kasaHareketi: h.kasaHareketi, kondisyon: { iyilesenler: [{ ad: 'Can', takim: 'ben', sure: 3, kondisyon: 60 }] }, odulSonucu: { secilen: [{ ad: 'Can', takim: 'ben', gol: 1, asist: 0, odul: 0.15 }] } };
    const g = (tur, baslik, metin) => haberKapisi([{ tur, baslik, metin, kanit: { i: 0 } }], HT, { benimId: 'ben', lig: LT }, 'kutu').length;
    const kb = 'Hafta kapanışı · kasa 13,64 M', km = 'Gelir 0,04 M · Gider 1,40 M · Net -1,36 M';
    ok('1c kasa: sezon neti kayittan (0,5 - 1,36 = -0,86) gecer; yanlis neti ya da defter varken yazilmamasi atilir', g('kasa', kb, km + ' · Sezon maç neti -0,86 M') === 1 && g('kasa', kb, km + ' · Sezon maç neti -1,36 M') === 0 && g('kasa', kb, km) === 0);
    ok('1c iyilesme: kac hafta ve kondisyon kayittan; yanlis sure ya da eksik bilgi atilir', g('iyilesme', 'Can iyileşti', '3 hafta sonra yeniden kadroda · kondisyon 60') === 1 && g('iyilesme', 'Can iyileşti', '2 hafta sonra yeniden kadroda · kondisyon 60') === 0 && g('iyilesme', 'Can iyileşti', 'yeniden kadroda') === 0);
    ok('1c odul: rakip adi o haftanin macindan; yanlis rakip atilir', g('odul', 'Can maçın oyuncusu', 'Ege 1907 maçında 1 gol · 0 asist · ödül 0,15 M') === 1 && g('odul', 'Can maçın oyuncusu', 'Takımım maçında 1 gol · 0 asist · ödül 0,15 M') === 0); }
  ok('kalip listesi 16 (kutu 8 + gazete 8: hoca 26 Kas, olay 29 Kas) ve her birinin denetcisi var', KALIPLAR.length === 16 && KALIPLAR.every(k => typeof (KUTU[k] || GAZETE[k]) === 'function'));
  { const h = { olay: { olay: 'otel', etki: 6, ileti: { baslik: 'Otelde uykusuz gece', metin: 'Kadronun kondisyonu 6 puan düştü.' } } };
    const iy = { tur: 'olay', kanit: { kod: 'otel' }, baslik: 'Otelde uykusuz gece', metin: 'Kadronun kondisyonu 6 puan düştü.' };
    const gecen = haberKapisi([iy], h, { benimId: 'ben' }, 'kutu').length, yanlis = haberKapisi([Object.assign({}, iy, { metin: 'Kadronun kondisyonu 9 puan düştü.' })], h, { benimId: 'ben' }, 'kutu').length, baska = haberKapisi([Object.assign({}, iy, { kanit: { kod: 'seyahat' } })], h, { benimId: 'ben' }, 'kutu').length;
    ok('olay kalibi: kayittaki etkiyle ayni ileti gecer; metindeki sayi farkliysa ya da olay kodu tutmazsa atilir', gecen === 1 && yanlis === 0 && baska === 0, [gecen, yanlis, baska].join(',')); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
