/* GELEN TEKLIF (15 Ara 2026, kaynasma satir 3) — rakip kulupler KULLANICININ oyuncusunu ister. Once yalniz kullanici teklif verebiliyordu.
   Kim: en zayif ilk on bir yuvasini bizim oyuncuyla en az 3 guc yukseltecek kulup. Karsiliginda o yuvadaki oyuncusunu + para verir;
   kadrosunda bos yeri varsa yalniz para verir. Tutar, kulubun KENDI hesabinin (pazarlik.js taban) altindan acilir ve ona kadar cikar:
   kimse kendi zararina teklif vermez. Kural burada YAZILMAZ: teklifiDenetle, pazarlikAc, teklifYap, ilgi cagrilir. Zar tohumludur (sezon + hafta).
   SAF: ekran ve depo yok. Kayit: lig.gelenTeklif = { an, l: [{ no, kime, y, x, nakit, hafta, son, durum, sebep?, pz }] }.
   durum: acik | kabul | red | gecti (sure doldu) | cekildi (kulup vazgecti) | koptu (pazarlik bitti). */
import { teklifiDenetle, pencereDurumu } from './transfer.js?v=1797966499';
import { pazarlikAc, teklifYap, karsiTalep, sabirKademesi, VARSAYILAN_PAZARLIK } from './pazarlik.js?v=1797966499';
import { ilgi, rizaGirdisi } from './riza.js?v=1797966499';
import { ilkOnbir, uretec, tohumla } from './simulasyon.js?v=1797966499';
import { harcanabilirKasa } from './sezonprimi.js?v=1797966499';

export const AYAR = { enAzFark: 3, omur: 2, enCokAcik: 4, haftaOlasilik: 0.3, pencereAdet: 2, sonHafta: 3, kucuk: 0.3, acilisAlt: 0.72, acilisUst: 0.92, kasaPayi: 0.6, unut: 8, enCokKayit: 24 };
const hafta = lig => Number(lig && lig.oynananHafta) || 0, bul = (lig, id) => lig.takimlar.find(t => t.id === id), yuv = v => Math.floor(v * 20 + 1e-9) / 20;
const defter = lig => { const d = lig.gelenTeklif = lig.gelenTeklif || {}; d.l = d.l || []; return d; };
/** Kayittan teklif nesnesi (bizim oyuncu verilen, onlarinki istenen, para bize geldigi icin eksi). Taraflar degismisse null. */
export function teklifNesnesi(lig, k, nakit = k.nakit) {
  const al = bul(lig, k.kime), ben = bul(lig, 'ben'), Y = ben && ben.kadro.find(o => o.id === k.y), X = k.x ? al && al.kadro.find(o => o.id === k.x) : null; if (!al || !Y || (k.x && !X)) return null;
  return { id: 'gelen', kimden: 'ben', kime: al.id, verilen: [Y], istenen: X ? [X] : [], nakit: -nakit };
}
/** Kulubun kendi hesabi: bu paket icin en cok odeyecegi (kasasi yetmese bile). */
function enCokOder(lig, kurallar, t) {
  const ac = pazarlikAc({ ...t, nakit: 0 }, lig, kurallar, {}); if (!ac.tamam) return null; const pz = ac.durum, deger = karsiTalep({ talep: 0 }, t, lig, kurallar).tutar;
  if (!t.istenen.length) pz.taban = Math.round(deger * (1 - 1 / 1.05) * 1000) / 1000; /* yalniz para: kulup yine %5 pay ister */
  return { pz, deger, enCok: deger - pz.taban };
}
const ilgisi = (lig, kurallar, Y, al) => ilgi(rizaGirdisi(lig, Y, bul(lig, 'ben'), al, kurallar));

/** Hafta acilirken bir kez: suresi dolan ve gecersizlesen teklifleri kapatir, yenilerini getirir. @returns {{yeni: object[], cekilen: object[]}} */
export function gelenTeklifleriIsle(lig, kurallar) {
  const d = defter(lig), h = hafta(lig), an = (lig.sezon || '') + '|' + h, A = AYAR, bos = { yeni: [], cekilen: [] };
  if ((kurallar && kurallar.transfer || {}).yapayTeklif === false) { for (const k of d.l) if (k.durum === 'acik') { k.durum = 'gecti'; k.sebep = 'Kural: botlar teklif vermez.'; } return bos; }   // 16 Ara kararı
  if (d.an === an) return bos;
  const yeniSezon = d.an && d.an.split('|')[0] !== (lig.sezon || ''); d.an = an; const cekilen = [];
  const pd = pencereDurumu(lig, kurallar);
  for (const k of d.l) { if (k.durum !== 'acik') continue; if (yeniSezon || h >= k.son || !pd.acik) { k.durum = 'gecti'; if (!pd.acik) k.sebep = 'Transfer dönemi kapandı.'; continue; } const s = gecersizMi(lig, kurallar, k); if (s) { k.durum = 'cekildi'; k.sebep = s; cekilen.push(k); } }
  if (yeniSezon) d.l = [];
  const n = (lig.fikstur || []).length, ben = bul(lig, 'ben'); if (!ben || ben.donuk || !(kurallar.transfer || {}).acik || !pd.acik || n - h < A.sonHafta) return { yeni: [], cekilen };
  const r = uretec(tohumla(['gelen-teklif', lig.kurulus || '', an].join('|'))), pencere = h === 0 || h === Math.floor(n / 2), adet = pencere ? A.pencereAdet : r() < A.haftaOlasilik ? 1 : 0, yeni = [];
  for (let i = 0; i < adet; i++) { if (d.l.filter(k => k.durum === 'acik').length >= A.enCokAcik) break; const k = birTeklif(lig, kurallar, r, d); if (!k) break; d.l.push(k); yeni.push(k); }
  if (d.l.length > A.enCokKayit) d.l = d.l.slice(-A.enCokKayit);
  return { yeni, cekilen };
}
/* teklif omru pencere kapanisini gecmez (16 Ara): son acik haftadan sonra 'gecti' olur */
const pdSon = (lig, kurallar, son) => { const p = pencereDurumu(lig, kurallar); return p.acik && p.son != null ? Math.min(son, p.son + 1) : son; };
function birTeklif(lig, kurallar, r, d) {
  const A = AYAR, h = hafta(lig), ben = bul(lig, 'ben'), ekonomi = kurallar.ekonomi || {}, aday = [];
  for (const al of lig.takimlar) {
    if (al.id === 'ben' || al.kullanici || al.donuk || d.l.some(k => k.durum === 'acik' && k.kime === al.id)) continue;
    const ilk = new Set(ilkOnbir(al.kadro, Math.min(11, al.kadro.length)).map(o => o.id)), zayif = al.kadro.filter(o => ilk.has(o.id)).sort((a, b) => a.reyting - b.reyting).slice(0, 4), kasa = Math.max(0, harcanabilirKasa(lig, al)) * A.kasaPayi;
    for (const X of zayif) for (const Y of ben.kadro) {
      if (Y.mevki !== X.mevki || Y.reyting < X.reyting + A.enAzFark || Y.pasif || d.l.some(k => k.y === Y.id && k.kime === al.id && h - k.hafta < A.unut) || d.l.filter(k => k.y === Y.id && k.durum === 'acik').length >= 3) continue;
      aday.push({ al, X, Y, kasa, p: (Y.reyting - X.reyting) * (0.5 + r()) });
    }
  }
  aday.sort((a, b) => b.p - a.p || (a.Y.id + a.al.id < b.Y.id + b.al.id ? -1 : 1));
  for (const { al, X, Y, kasa } of aday.slice(0, 12)) {
    if (ilgisi(lig, kurallar, Y, al).kademe === 'reddediyor') continue; const paraYalniz = al.kadro.length < kurallar.kadro.toplam && ekonomi.acik !== false && r() < 0.5;
    const t = { id: 'gelen', kimden: 'ben', kime: al.id, verilen: [Y], istenen: paraYalniz ? [] : [X], nakit: 0 }, m = enCokOder(lig, kurallar, t); if (!m) continue;
    const pay = A.acilisAlt + (A.acilisUst - A.acilisAlt) * r(); let nakit = ekonomi.acik === false ? 0 : yuv(Math.min(Math.max(0, m.enCok) * pay, kasa)); if (nakit < A.kucuk && ekonomi.acik !== false) continue;
    /* kasasi ya da nakit tavani yetmiyorsa odeyebilecegi kadarini onerir; degerinin cok altina dusen teklif yapilmaz */
    while (nakit > A.kucuk && teklifiDenetle({ ...t, nakit: -nakit }, lig, kurallar).length) nakit = yuv(nakit * 0.9); if (teklifiDenetle({ ...t, nakit: -nakit }, lig, kurallar).length || nakit < m.enCok * 0.55) continue;
    const pz = { ...m.pz, talep: Math.round((m.deger - nakit) * 1000) / 1000 }; pz.acilis = pz.talep;
    d.no = (Number(d.no) || 0) + 1; return { no: d.no, kime: al.id, y: Y.id, x: paraYalniz ? null : X.id, nakit, hafta: h, son: pdSon(lig, kurallar, h + A.omur), durum: 'acik', pz };
  }
  return null;
}
/** Acik teklif hala gecerli mi: taraflar yerinde, kurallar izin veriyor, kulup kendi hesabina gore hala kazaniyor. @returns {null|string} sebep */
export function gecersizMi(lig, kurallar, k) {
  const t = teklifNesnesi(lig, k); if (!t) return 'Oyunculardan biri artık kulübünde değil.'; const h = teklifiDenetle(t, lig, kurallar); if (h.length) return h[0];
  const m = enCokOder(lig, kurallar, t); return !m ? 'Kadroları bu değişime izin vermiyor.' : m.enCok + (Number(k.pay) || 0) + 0.005 < k.nakit ? 'Oyuncun artık onlar için bu parayı etmiyor.' : null;
}
/** Ekran icin acik teklifler; ayni oyuncuya gelenler yan yana. */
export function acikGelenler(lig, kurallar) {
  const d = defter(lig), h = hafta(lig), p = Object.assign({}, VARSAYILAN_PAZARLIK, (kurallar.transfer || {}).pazarlik || {});
  return d.l.filter(k => k.durum === 'acik' && h < k.son && !gecersizMi(lig, kurallar, k)).map(k => { const t = teklifNesnesi(lig, k); return { no: k.no, al: bul(lig, k.kime), Y: t.verilen[0], X: t.istenen[0] || null, nakit: k.nakit, kalan: k.son - h, tur: k.pz.tur, enCokTur: p.enCokTur, sabir: sabirKademesi(k.pz.sabir, p), sabirPay: Math.max(0, Math.min(1, k.pz.sabir / p.sabir)), ilgi: ilgisi(lig, kurallar, t.verilen[0], bul(lig, k.kime)), degisim: k.degisim || null }; });
}
const al_ = (lig, no) => defter(lig).l.find(k => k.no === no && k.durum === 'acik') || null;
/** Istenebilecek en cok para: kulubun kasasi ve nakit tavani (kurallar) neyse o; ilk teklifin iki katini gecmez. */
export function istenebilir(lig, kurallar, no) {
  const k = al_(lig, no); if (!k) return 0; let a = Math.round(k.nakit * 20), b = Math.round(Math.max(k.nakit * 2, k.nakit + 1) * 20); const g = v => !teklifiDenetle(teklifNesnesi(lig, k, v / 20), lig, kurallar).length;
  if (g(b)) return b / 20; while (b - a > 1) { const o = (a + b) >> 1; if (g(o)) a = o; else b = o; } return a / 20;
}
/** Daha cok iste. @returns {{sonuc:'hata'|'kabul'|'artirdi'|'kaldi'|'koptu', sebep:string, nakit?:number}} kabul: istedigin tutarla teklif acik kalir, imza icin kabulEt */
export function dahaIste(lig, kurallar, no, nakit) {
  const k = al_(lig, no); if (!k) return { sonuc: 'hata', sebep: 'Bu teklif artık yok.' }; const s = gecersizMi(lig, kurallar, k); if (s) { k.durum = 'cekildi'; k.sebep = s; return { sonuc: 'koptu', sebep: s }; }
  const ist = Math.round(nakit * 100) / 100; if (!(ist > k.nakit)) return { sonuc: 'hata', sebep: 'Önerdiklerinden fazlasını iste.' }; const t = teklifNesnesi(lig, k, ist), h = teklifiDenetle(t, lig, kurallar); if (h.length) return { sonuc: 'hata', sebep: h[0] };
  lig.pazarlikHafizasi = lig.pazarlikHafizasi || {}; const r = teklifYap({ ...k.pz, hafta: hafta(lig), anahtar: k.pz.anahtar }, t, lig, kurallar, lig.pazarlikHafizasi); k.pz = r.durum;
  if (r.cevap === 'kabul') { k.nakit = ist; k.pz.durum = 'acik'; k.anlasti = true; k.pay = Math.max(0, Math.round((ist - enCokOder(lig, kurallar, t).enCok) * 1000) / 1000); /* son turda 'cok yakin' farki kapatirlar: verdikleri soz ertesi an gecersiz sayilmasin */ return { sonuc: 'kabul', sebep: 'İstediğini kabul ettiler.', nakit: ist }; }
  if (r.cevap !== 'karsiTeklif') { k.durum = r.cevap === 'koptu' ? 'koptu' : 'cekildi'; k.sebep = r.sebep; return { sonuc: 'koptu', sebep: r.sebep }; }
  const once = k.nakit; let y = yuv(Math.max(once, karsiTalep(r.durum, t, lig, kurallar).tutar)); while (y > once && teklifiDenetle(teklifNesnesi(lig, k, y), lig, kurallar).length) y = Math.max(once, yuv(y - 0.05)); k.nakit = y;
  return { sonuc: y > once ? 'artirdi' : 'kaldi', sebep: y > once ? 'Biraz daha artırdılar.' : 'Daha fazlasını vermiyorlar.', nakit: y };
}
/** Kabul: transfer masasinin bekleyen anlasmasina cevirir (gelen oyuncu ikna edilir, sonra imza). */
export function kabulEt(lig, kurallar, no) {
  const k = al_(lig, no); if (!k) return { tamam: false, sebep: 'Bu teklif artık yok.' }; if (lig.bekleyenAnlasma && lig.bekleyenAnlasma.hafta === hafta(lig)) return { tamam: false, sebep: 'Önce imza bekleyen öbür anlaşmanı bitir.' };
  const s = gecersizMi(lig, kurallar, k); if (s) { k.durum = 'cekildi'; k.sebep = s; return { tamam: false, sebep: s }; }
  k.durum = 'kabul'; lig.bekleyenAnlasma = { kime: k.kime, verilenId: [k.y], istenenId: k.x ? [k.x] : [], nakit: -k.nakit, hafta: hafta(lig), sebep: 'Teklifi kabul ettin.', ikna: {}, gelen: no }; return { tamam: true, istenen: k.x };
}
export function reddet(lig, no) { const k = al_(lig, no); if (!k) return false; k.durum = 'red'; return true; }

/* ───────────────────────── SINAMA ───────────────────────── */
export async function gelenTeklifSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' }), KU = await import('./kurallar.js?v=1797966499'), TM = await import('./transfer-masasi.js?v=1797966499'), kur = JSON.parse(JSON.stringify(KU.VARSAYILAN_KURALLAR));
  kur.transfer.yapayTeklif = true;   // aşağıdaki sınamalar teklif DÜZENEĞİNİ ölçer; varsayılan (kapalı) ayrıca ölçülür ↓
  const M = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'SLB', 'DOS', 'DOS', 'OS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT', 'SNT'], takim = (id, r, n = 18) => ({ id, ad: id, kasa: 60, kullanici: id === 'ben', kadro: M.slice(0, n).map((m, i) => ({ id: id + i, ad: id + ' ' + i, mevki: m, reyting: r + (i % 5), yas: 24 + (i % 6), deger: 3, ulke: 'U' + i, kulup: 'K' + i })) });
  const lig = (h = 0, tk = 1) => ({ kurulus: 'x' + tk, sezon: '2026-27', oynananHafta: h, fikstur: Array(34).fill({ maclar: [] }), sonuclar: [], takimlar: [takim('ben', 80), takim('r', 72), takim('q', 70), takim('z', 74, 17)] });
  { const v = JSON.parse(JSON.stringify(KU.VARSAYILAN_KURALLAR)), x = lig(); ok('16 Ara kararı: varsayılan kuralda bot teklif GÖNDERMEZ', v.transfer.yapayTeklif === false && gelenTeklifleriIsle(x, v).yeni.length === 0 && !(x.gelenTeklif.l || []).length);
    const y = lig(); gelenTeklifleriIsle(y, kur); const acik = acikGelenler(y, kur).length; y.oynananHafta = 1; gelenTeklifleriIsle(y, v); ok('kural kapanınca eski kayıttaki açık bot teklifleri kapanır', acik > 0 && !y.gelenTeklif.l.some(k => k.durum === 'acik') && y.gelenTeklif.l.every(k => k.durum !== 'gecti' || k.sebep), acik + ' açıktı'); }
  const l = lig(), g = gelenTeklifleriIsle(l, kur), A = acikGelenler(l, kur); ok('sezon başında teklif gelir', g.yeni.length > 0 && A.length === g.yeni.length, String(g.yeni.length)); ok('aynı hafta ikinci kez üretmez', gelenTeklifleriIsle(l, kur).yeni.length === 0);
  const l2 = lig(); gelenTeklifleriIsle(l2, kur); ok('aynı tohum aynı teklif', JSON.stringify(l2.gelenTeklif) === JSON.stringify(l.gelenTeklif));
  ok('her teklif kurallardan geçer, kulüp kendi hesabının altında önerir', l.gelenTeklif.l.every(k => { const t = teklifNesnesi(l, k); return !teklifiDenetle(t, l, kur).length && k.nakit <= enCokOder(l, kur, t).enCok + 0.005; }));
  ok('istenen oyuncu o yuvadakinden en az 3 güçlü', A.every(a => !a.X || a.Y.reyting >= a.X.reyting + 3)); const a0 = A[0], k0 = l.gelenTeklif.l.find(k => k.no === a0.no), n0 = k0.nakit;
  ok('önerilenden azı istenemez', dahaIste(l, kur, a0.no, n0).sonuc === 'hata'); const tavan = istenebilir(l, kur, a0.no); let r = null, artan = true, once = n0; for (let i = 0; i < 5 && k0.durum === 'acik' && !k0.anlasti; i++) { r = dahaIste(l, kur, a0.no, Math.min(tavan, n0 * 1.6)); if (k0.nakit < once) artan = false; once = k0.nakit; if (r.sonuc === 'hata') break; } ok('pazarlıkta önerileri hiç düşmez ve görüşme biter', artan && r && r.sonuc !== 'hata', JSON.stringify(r) + ' ' + k0.durum);
  { let bozuk = 0, n = 0; for (let i = 0; i < 30; i++) { const x = lig(0, 'p' + i); gelenTeklifleriIsle(x, kur); for (const a of acikGelenler(x, kur)) { const u = istenebilir(x, kur, a.no); for (let j = 0; j < 4; j++) { const q = dahaIste(x, kur, a.no, Math.min(u, a.nakit * (1.4 - j * 0.07))); if (q.sonuc === 'kabul') { n++; if (!acikGelenler(x, kur).some(w => w.no === a.no && w.nakit === q.nakit)) bozuk++; break; } if (q.sonuc !== 'artirdi' && q.sonuc !== 'kaldi') break; } } } ok('kabul ettikleri tutar ertesi an geçersiz sayılmaz', n > 5 && bozuk === 0, bozuk + ' / ' + n); }
  const l3 = lig(0, 2); gelenTeklifleriIsle(l3, kur); const b = acikGelenler(l3, kur).find(x => x.X), kb = kabulEt(l3, kur, b.no); ok('kabul: masada bekleyen anlaşma olur', kb.tamam && TM.bekleyen(l3, kur) && TM.bekleyen(l3, kur).t.nakit === -b.nakit); ok('kabul edilen teklif listeden düşer', !acikGelenler(l3, kur).some(x => x.no === b.no));
  l3.bekleyenAnlasma.ikna[b.X.id] = { imzaPrimi: 0, rolSozu: false, maasZammi: 0 }; const z = TM.imzaOzeti(l3, kur), im = TM.imzala(l3, kur); ok('imza: para kasaya girer, oyuncular yer değiştirir', im.tamam && l3.takimlar[0].kasa > 60 && Math.abs(l3.takimlar[0].kasa - z.sonra) < 0.002 && l3.takimlar[0].kadro.some(o => o.id === b.X.id) && !l3.takimlar[0].kadro.some(o => o.id === b.Y.id), l3.takimlar[0].kasa + ' / ' + z.sonra);
  const l4 = lig(0, 3); gelenTeklifleriIsle(l4, kur); const c = acikGelenler(l4, kur)[0]; l4.takimlar[0].kadro = l4.takimlar[0].kadro.filter(o => o.id !== c.Y.id); ok('oyuncu gidince teklif gösterilmez', !acikGelenler(l4, kur).some(x => x.no === c.no)); l4.oynananHafta = 1; const w = gelenTeklifleriIsle(l4, kur); ok('hafta açılınca sebebiyle çekilir', w.cekilen.some(k => k.no === c.no && k.sebep));
  const l5 = lig(0, 4); gelenTeklifleriIsle(l5, kur); l5.oynananHafta = 2; gelenTeklifleriIsle(l5, kur); ok('iki hafta cevap verilmeyen teklif düşer', l5.gelenTeklif.l.filter(k => k.hafta === 0).every(k => k.durum !== 'acik')); const l6 = lig(32, 5); ok('sezonun son haftalarında teklif gelmez', gelenTeklifleriIsle(l6, kur).yeni.length === 0);
  return { satirlar: s, gecen: s.filter(y => y.gecti).length, toplam: s.length };
}
