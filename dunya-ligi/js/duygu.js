// DUYGU — oyuncunun bugunku duygusu ve SEBEBI (Ö-44, kullanici 24 Kasim 2026: "psikoloji ve duygulara da gel").
//
// KURAL: duygu URETILMEZ, KAYITTAN okunur (moral defteri, mac olaylari, soz, sakatlik, ceza, kondisyon, karakter). Ayni kayit ayni duygu.
// Her duygunun yaninda sebebi ve (varsa) yapilabilecek is yazar. Bu katman GUC DEGISTIRMEZ: guc etkisi moralde (moral.js) zaten var;
// burada ikinci bir carpan olsaydi sayi iki kez sayilirdi. EKRAN METNINDE KESME YOK.

import { oynayanlar } from './mac-oynayan.js?v=1797966499';
import { karakter } from './kisilik.js?v=1797966499';
import { sozDurumu } from './soz.js?v=1797966499';
import { mevkiGrubu } from './veri.js?v=1797966499';
import { rehavetBilgisi } from './moral.js?v=1797966499';

/* kod -> [ad, ton (iyi | orta | kotu), yuz] */
export const DUYGULAR = {
  coskulu: ['Coşkulu', 'iyi', 'cosku'], ozguvenli: ['Özgüvenli', 'iyi', 'keyif'], neseli: ['Neşeli', 'iyi', 'keyif'], keyifli: ['Keyifli', 'iyi', 'keyif'],
  sakin: ['Sakin', 'orta', 'sakin'], alisiyor: ['Alışıyor', 'orta', 'sakin'], temkinli: ['Temkinli', 'orta', 'sakin'], sabirli: ['Sabırlı', 'orta', 'sakin'], yorgun: ['Yorgun', 'orta', 'yorgun'], rehavette: ['Rehavette', 'orta', 'sakin'],
  endiseli: ['Endişeli', 'kotu', 'gergin'], golArayan: ['Gol arıyor', 'kotu', 'gergin'], baskida: ['Baskı altında', 'kotu', 'gergin'], gergin: ['Gergin', 'kotu', 'gergin'],
  huzursuz: ['Huzursuz', 'kotu', 'kirgin'], kirgin: ['Kırgın', 'kotu', 'kirgin'], ofkeli: ['Öfkeli', 'kotu', 'ofke'], uzgun: ['Üzgün', 'kotu', 'uzgun'], durgun: ['Durgun', 'kotu', 'uzgun'],
};

/** Yuz simgesi (ozgun cizim, yuvarlak yuz + kas + goz + agiz). Renk: currentColor. */
export function yuzSvg(yuz, boyut) {
  const A = { cosku: 'M7 13.5c1.2 3 8.8 3 10 0z', keyif: 'M8 14c1.6 2.2 6.4 2.2 8 0', sakin: 'M8.5 15h7', yorgun: 'M9 15.6c1.8-.8 4.2-.8 6 0', gergin: 'M8.5 15.5c1-1 2-1 3 0s2 1 3 0 1-.6 1.2-.8', kirgin: 'M8.5 16c1.6-1.8 5.4-1.8 7 0', ofke: 'M8.5 16.2c1.6-2 5.4-2 7 0', uzgun: 'M8.2 16.5c1.8-2.6 5.8-2.6 7.6 0' }[yuz] || 'M8.5 15h7';
  const K = { ofke: 'M7 7.6l3 1.6M17 7.6l-3 1.6', kirgin: 'M7 8.6l3-.8M17 8.6l-3-.8', uzgun: 'M7 9l3-1.4M17 9l-3-1.4', gergin: 'M7 7.8h3M14 7.8h3', cosku: 'M7 7.4c.8-.8 2.2-.8 3 0M14 7.4c.8-.8 2.2-.8 3 0' }[yuz] || '';
  const G = yuz === 'yorgun' ? '<path d="M7.6 11h3M13.4 11h3"/>' : '<circle cx="9" cy="10.8" r="1.05" fill="currentColor" stroke="none"/><circle cx="15" cy="10.8" r="1.05" fill="currentColor" stroke="none"/>';
  return '<svg viewBox="0 0 24 24" width="' + (boyut || 20) + '" height="' + (boyut || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/>' + G + (K ? '<path d="' + K + '"/>' : '') + '<path d="' + A + '"' + (yuz === 'cosku' ? ' fill="currentColor"' : '') + '/></svg>';
}

const kimlikler = x => Array.isArray(x) ? x.map(o => (o && o.id) || o) : null;
const takimMaclari = (lig, id) => ((lig && lig.sonuclar) || []).filter(m => m && (m.ev === id || m.dep === id)).sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
const oynadiMi = (m, tid, oid) => { const l = m.evDakika ? oynayanlar(m, m.ev === tid ? 'ev' : 'dep') : kimlikler(m.ev === tid ? (m.evOnbirId || m.evOnbir) : (m.depOnbirId || m.depOnbir)); return l ? l.indexOf(oid) >= 0 : null; };

/** Takim serisi: sondan geriye ayni sonucun uzunlugu {tur: 'G'|'B'|'M', n}. */
export function seri(lig, tid) {
  const l = takimMaclari(lig, tid).map(m => { const b = m.ev === tid ? m.evGol : m.depGol, r = m.ev === tid ? m.depGol : m.evGol; return b > r ? 'G' : b === r ? 'B' : 'M'; });
  if (!l.length) return null;
  const t = l[l.length - 1]; let n = 0; for (let i = l.length - 1; i >= 0 && l[i] === t; i--) n++;
  return { tur: t, n };
}

/** Oynadigi son maclarda gol/asist: {golsuz: gol ve asist olmadan gecen ust uste OYNANAN mac, sonMacGol, sonMacHafta}. */
export function katki(lig, tid, oid) {
  let golsuz = 0, sonMacGol = 0, sonMacHafta = null, say = true, ilk = true;
  for (const m of takimMaclari(lig, tid).reverse()) {
    if (oynadiMi(m, tid, oid) !== true) { if (ilk) ilk = false; continue; }
    const g = (m.olaylar || []).filter(o => o.tur === 'gol' && o.takim === tid && o.oyuncuId === oid).length;
    const a = (m.olaylar || []).filter(o => o.tur === 'gol' && o.takim === tid && o.asistId === oid).length;
    if (ilk) { sonMacGol = g; sonMacHafta = Number(m.hafta) || null; ilk = false; }
    if (g + a > 0) say = false;
    if (say) golsuz++; else break;
  }
  return { golsuz, sonMacGol, sonMacHafta };
}

/**
 * Oyuncunun duygusu.
 * @param {object} y { durum: moral defteri satiri | null, sakatKalan, nuks, cezaMac, kondisyon, dinlenmeEsigi, kadroSirasi } — motorun kendi degerleri
 * @returns {{kod, ad, ton, yuz, siddet:1|2|3, nedenler:string[], oneri:string}}
 */
export function duygu(lig, takim, oyuncu, kurallar, y) {
  const Y = y || {}, d = Y.durum || null, k = karakter(oyuncu), tid = takim && takim.id, s = [];
  const ekle = (onem, kod, neden, oneri) => s.push({ onem, kod, neden, oneri: oneri || '' });
  const kt = katki(lig, tid, oyuncu.id), sr = seri(lig, tid), g = mevkiGrubu(oyuncu.mevki);
  const oynadigi = d ? Number(d.oynanan) || 0 : 0, pencere = d ? Number(d.pencereMac) || 0 : 0;
  const soz = sozDurumu(lig, tid, oyuncu, kurallar);

  if (soz && soz.durum === 'bozuldu' && soz.cezaAktif) ekle(100, 'kirgin', 'İlk on bir sözü tutulmadı.', 'Etkisi ' + soz.cezaKalan + ' maç sonra geçer.');
  else if (soz && soz.durum === 'suruyor' && soz.gereken - soz.ilk >= soz.kalanMac && soz.gereken > soz.ilk) ekle(80, 'endiseli', 'İlk on bir sözü tehlikede: kalan ' + soz.kalanMac + ' maçın hepsinde oynaması gerek.', 'Sıradaki maçta ilk on bire koy.');
  if (Y.sakatKalan > 0) ekle(Y.sakatKalan >= 3 ? 95 : 85, 'uzgun', 'Sakat: ' + Y.sakatKalan + ' hafta sahada olamayacak.', '');
  if (Y.cezaMac > 0) ekle(90, k.mizac >= 14 ? 'ofkeli' : 'uzgun', 'Cezalı: ' + Y.cezaMac + ' maç oynayamaz.', '');
  if (kt.sonMacGol >= 3) ekle(78, 'coskulu', 'Son maçında ' + kt.sonMacGol + ' gol attı.', '');
  else if (kt.sonMacGol === 2) ekle(72, 'coskulu', 'Son maçında 2 gol attı.', '');
  if (d && pencere >= 4 && d.sureBileseni !== null && Number(d.sureBileseni) < 0.34 && Number(Y.kadroSirasi) <= 13 && !(Y.sakatKalan > 0)) {
    if (k.sadakat >= 15 || k.profesyonellik >= 17) ekle(60, 'sabirli', 'Az oynuyor ama ' + (k.sadakat >= 15 ? 'kulübüne bağlı' : 'profesyonel') + '; sırasını bekliyor.', 'Yine de süre bulması moralini yükseltir.');
    else ekle(76, 'huzursuz', 'Son ' + pencere + ' maçta ' + oynadigi + ' kez oynadı; kadronun en iyi ' + Y.kadroSirasi + '. oyuncusu.', 'İlk on birde süre ver ya da takasta değerlendir.');
  }
  if (g === 'FOR' && kt.golsuz >= 5 && oynadigi >= 3) ekle(66, 'golArayan', 'Oynadığı son ' + kt.golsuz + ' maçta gol ve asist yok.', 'Antrenmanda hücum çalışması düşünülebilir.');
  if (d && !d.formTemel && oynadigi >= 3 && Number(d.z) <= -0.8) ekle(62, 'baskida', 'Formu kendi bölgesindeki oyuncuların altında.', 'Bir maç dinlenmek iyi gelebilir.');
  if (d && !d.formTemel && oynadigi >= 3 && Number(d.z) >= 0.8) ekle(58, 'ozguvenli', 'Formu kendi bölgesindeki oyuncuların üstünde.', '');
  if (Y.nuks > 0 && !(Y.sakatKalan > 0)) ekle(56, 'temkinli', 'Sakatlıktan yeni döndü; nüks riski ' + Y.nuks + ' hafta daha var.', 'Dakikasını azalt.');
  if (Number.isFinite(Number(Y.kondisyon)) && Number.isFinite(Number(Y.dinlenmeEsigi)) && Y.kondisyon < Y.dinlenmeEsigi) ekle(54, 'yorgun', 'Kondisyonu %' + Math.round(Y.kondisyon) + '.', 'Dinlendir ya da kondisyon çalışması ver.');
  if (sr && sr.n >= 3 && sr.tur === 'M') ekle(52, 'gergin', 'Takım üst üste ' + sr.n + ' maç kaybetti.', '');
  if (sr && sr.n >= 3 && sr.tur === 'G') ekle(50, 'neseli', 'Takım üst üste ' + sr.n + ' maç kazandı.', '');
  const kh = Number(oyuncu.katildigiHafta), sz = !oyuncu.katildigiSezon || oyuncu.katildigiSezon === (lig && lig.sezon);
  if (Number.isFinite(kh) && kh > 0 && sz && (Number(lig && lig.oynananHafta) || 0) - kh < 3 && (Number(lig && lig.oynananHafta) || 0) >= kh - 1) ekle(48, 'alisiyor', 'Kulübe yeni katıldı (' + kh + '. hafta).', '');
  const m = d && Number.isFinite(Number(d.moral)) ? Number(d.moral) : null;
  /* REHAVET (8 Ara 2026, kullanici karari): moral tatli noktayi asinca Keyifli degil Rehavette; sebep ve oneri yazar. Hesap moral.js rehavetBilgisi (gucCarpani ile ayni kapi). */
  const rh = m !== null && !d.moralTemel ? rehavetBilgisi(d, kurallar) : null;
  if (rh && rh.rehavette) ekle(57, 'rehavette', 'Morali ' + Math.round(m) + ', tatlı noktası ' + String(rh.esik).replace('.', ',') + ': fazla rahat, gücü düşüyor.', 'Bir süre prim ve ödül verme; moral tatlı noktaya inince gücü geri gelir.');
  else if (m !== null && !d.moralTemel) { if (m >= 62) ekle(20, 'keyifli', 'Morali ' + Math.round(m) + '.', ''); else if (m < 45) ekle(46, 'durgun', 'Morali ' + Math.round(m) + '.', 'Kazanmak ve oynamak morali yükseltir.'); else ekle(10, 'sakin', 'Morali ' + Math.round(m) + '.', ''); }
  if (!s.length) ekle(0, 'sakin', 'Henüz ölçülecek maç yok.', '');

  s.sort((a, b) => b.onem - a.onem);
  const ana = s[0], D = DUYGULAR[ana.kod];
  let siddet = ana.onem >= 85 ? 3 : ana.onem >= 55 ? 2 : 1;
  if (D[1] !== 'orta') { if (k.mizac >= 16) siddet++; if (k.profesyonellik >= 17 && D[1] === 'kotu') siddet--; }
  return { kod: ana.kod, ad: D[0], ton: D[1], yuz: D[2], siddet: Math.max(1, Math.min(3, siddet)), nedenler: s.slice(0, 3).map(x => x.neden), oneri: ana.oneri };
}

/** Soyunma odasi: kadronun duygu dokumu. {baslik, ton, ortMoral|null, iyi, orta, kotu, oyuncular:[{oyuncu, duygu}]} (kotuler once). */
export function takimHavasi(liste) {
  const l = (liste || []).filter(x => x && x.duygu), say = t => l.filter(x => x.duygu.ton === t).length;
  const iyi = say('iyi'), orta = say('orta'), kotu = say('kotu'), mo = l.map(x => x.moral).filter(x => Number.isFinite(x)), n = l.length;
  const ortMoral = mo.length ? Math.round(mo.reduce((a, b) => a + b, 0) / mo.length * 10) / 10 : null;
  const p = n ? (iyi - kotu) / n : 0, agir = l.filter(x => x.duygu.ton === 'kotu' && x.duygu.siddet === 3).length;
  const [baslik, ton] = !n ? ['Henüz bilinmiyor', 'orta'] : p >= 0.4 ? ['Coşkulu', 'iyi'] : p >= 0.12 ? ['İyi', 'iyi'] : p > -0.12 ? ['Dengeli', 'orta'] : p > -0.4 ? ['Gergin', 'kotu'] : ['Kırılgan', 'kotu'];
  const sira = { kotu: 0, iyi: 1, orta: 2 };
  return { baslik, ton, ortMoral, iyi, orta, kotu, agir, oyuncular: l.slice().sort((a, b) => sira[a.duygu.ton] - sira[b.duygu.ton] || b.duygu.siddet - a.duygu.siddet || String(a.oyuncu.id).localeCompare(String(b.oyuncu.id))) };
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function duyguSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const M = (h, b, r, ids, ol) => ({ hafta: h, ev: 'ben', dep: 'x', evGol: b, depGol: r, evOnbirId: ids, depOnbirId: [], olaylar: ol || [] });
  const gol = (id, n) => Array.from({ length: n }, () => ({ tur: 'gol', takim: 'ben', oyuncuId: id }));
  const T = { id: 'ben', kadro: [] }, o = (id, ek) => Object.assign({ id, ad: id, mevki: 'SNT', reyting: 80, yas: 25 }, ek);
  const L = sn => ({ sezon: 'S', oynananHafta: sn.length, sonuclar: sn, takimlar: [T] });
  const bul = (kosul) => { for (let i = 0; i < 4000; i++) { const x = o('k' + i); if (kosul(karakter(x))) return x; } return null; };
  const D = ek => Object.assign({ moral: 55, moralTemel: false, formTemel: false, z: 0, oynanan: 4, pencereMac: 6, sureBileseni: 0.7 }, ek);
  ok('kayit yoksa duygu uydurulmaz: Sakin, sebebi yazili', (() => { const r = duygu(L([]), T, o('a'), {}, {}); return r.kod === 'sakin' && /ölçülecek maç yok/.test(r.nedenler[0]); })());
  const hat = duygu(L([M(1, 3, 0, ['a'], gol('a', 3))]), T, o('a'), {}, { durum: D() });
  ok('son macinda 3 gol: Coskulu ve sayisi yazili; sonraki macta oynayip atamazsa coskusu biter', hat.kod === 'coskulu' && /3 gol/.test(hat.nedenler[0]) && duygu(L([M(1, 3, 0, ['a'], gol('a', 3)), M(2, 0, 0, ['a'])]), T, o('a'), {}, { durum: D() }).kod !== 'coskulu');
  ok('son mactan sonra OYNAMADIYSA eski golu bugunku cosku sayilmaz', duygu(L([M(1, 3, 0, ['a'], gol('a', 3)), M(2, 1, 0, ['b'])]), T, o('a'), {}, { durum: D() }).kod !== 'coskulu');
  const sakat = duygu(L([M(1, 1, 0, ['b'])]), T, o('a'), {}, { durum: D({ sureBileseni: 0, oynanan: 0 }), sakatKalan: 5, kadroSirasi: 2 });
  ok('sakat oyuncu Huzursuz DEGIL (oynayamadigi icin), Uzgun; hafta sayisi yazar', sakat.kod === 'uzgun' && /5 hafta/.test(sakat.nedenler[0]) && !sakat.nedenler.some(x => /kez oynadı/.test(x)));
  const hz = bul(k => k.sadakat < 12 && k.profesyonellik < 14), sb = bul(k => k.sadakat >= 16);
  const yedek = x => duygu(L(Array.from({ length: 6 }, (_, i) => M(i + 1, 1, 1, ['b']))), T, x, {}, { durum: D({ sureBileseni: 0.1, oynanan: 1 }), kadroSirasi: 4 });
  ok('iyi oyuncu oynamiyorsa Huzursuz; kulubune bagli olan ayni durumda Sabirli (karakter)', yedek(hz).kod === 'huzursuz' && yedek(sb).kod === 'sabirli', yedek(hz).kod + ' ' + yedek(sb).kod);
  ok('kadronun 20. oyuncusu oynamiyor diye huzursuz olmaz', duygu(L([M(1, 1, 1, ['b'])]), T, hz, {}, { durum: D({ sureBileseni: 0.1 }), kadroSirasi: 20 }).kod !== 'huzursuz');
  const kuru = Array.from({ length: 6 }, (_, i) => M(i + 1, 1, 1, ['a']));
  ok('forvet oynadigi 6 macta golsuz: Gol ariyor; defans oyuncusu ayni durumda degil', duygu(L(kuru), T, o('a'), {}, { durum: D() }).kod === 'golArayan' && duygu(L(kuru), T, o('a', { mevki: 'STP' }), {}, { durum: D() }).kod !== 'golArayan');
  ok('asist de kurakligi bitirir', katki(L(kuru.concat([M(7, 1, 0, ['a'], [{ tur: 'gol', takim: 'ben', oyuncuId: 'z', asistId: 'a' }])])), 'ben', 'a').golsuz === 0 && katki(L(kuru), 'ben', 'a').golsuz === 6);
  ok('seri sondan sayilir (GGM = 1 maglubiyet)', (() => { const r = seri(L([M(1, 1, 0, []), M(2, 2, 0, []), M(3, 0, 1, [])]), 'ben'); return r.tur === 'M' && r.n === 1; })());
  const soz = { tur: 'ilkOnbir', takim: 'ben', sezon: 'S', hafta: 1, mac: 5, enAz: 4 };
  const tehlike = duygu(L([M(1, 1, 0, ['b'])]), T, o('a', { soz, katildigiHafta: 1 }), {}, { durum: D() });
  ok('ilk on bir sozu tehlikedeyse Endiseli ve ne yapilacagi yazar', tehlike.kod === 'endiseli' && /ilk on bire koy/.test(tehlike.oneri), tehlike.kod);
  const iki = [duygu(L(kuru), T, o('a'), {}, { durum: D() }), duygu(JSON.parse(JSON.stringify(L(kuru))), T, o('a'), {}, { durum: D() })];
  ok('ayni kayit ayni duygu; kayda dokunmaz', JSON.stringify(iki[0]) === JSON.stringify(iki[1]));
  const hv = takimHavasi([{ oyuncu: o('a'), duygu: hat, moral: 60 }, { oyuncu: o('b'), duygu: sakat, moral: 50 }, { oyuncu: o('c'), duygu: hat, moral: 70 }]);
  ok('soyunma odasi: sayilar dokumden, ortalama moral 60, kotuler once', hv.iyi === 2 && hv.kotu === 1 && hv.ortMoral === 60 && hv.oyuncular[0].duygu.ton === 'kotu' && takimHavasi([]).baslik === 'Henüz bilinmiyor');
  const metin = JSON.stringify(DUYGULAR) + [hat, sakat, tehlike, yedek(hz), yedek(sb)].map(x => x.nedenler.join() + x.oneri).join();
  ok('metinlerde kesme yok; her duygunun tonu ve yuzu var, yuz cizimi farkli', !/['’]/.test(metin) && Object.values(DUYGULAR).every(x => ['iyi', 'orta', 'kotu'].includes(x[1])) && new Set(['cosku', 'keyif', 'sakin', 'yorgun', 'gergin', 'kirgin', 'ofke', 'uzgun'].map(x => yuzSvg(x))).size === 8);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
