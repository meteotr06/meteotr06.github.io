/* DISARIDAN GELEN VERI KAPISI (25 Kas 2026). OLCULDU (8097, zararsiz isaretle): kayit dosyasindaki takim rengi, logo, forma gorseli, menajer ve oyuncu fotografi alanlarina yazilan
   isaretleme ekranda KOD OLARAK calisiyordu (13 alan). Kayit baskasindan alinabilir, cevrim ici ligde takim baskasinindir. Cizen yerler cok (30+); tek kapi: veri iceri girerken temizlenir.
   Kurallar: renk yalniz #abc / #aabbcc; gorsel yalniz kucuk harfli veri adresi (png, jpeg, webp, gif); foto ayrica https ya da oyunun kendi dosya yolu; oteki metinlerde < ve > ekranda ayni gorunen ‹ › olur.
   Cift tirnak DOKUNULMAZ (gercek kulup adlarinda var); adlar zaten kacis() ile basilir. */

const RENK = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const GORSEL = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;
const ADRES = /^https:\/\/[A-Za-z0-9.-]+(?::\d+)?\/[A-Za-z0-9._~:/?#@!$&()*+,;=%[\]-]*$/;
const YOL = /^(?!.*\.\.)[A-Za-z0-9_][A-Za-z0-9_./-]*\.(?:png|jpe?g|webp|gif|svg)(?:\?[A-Za-z0-9=&._-]*)?$/i;
const RENK_ADI = /^(?:renk\d?|kolRenk|zeminRenk|yaziRenk|r[123])$/;
const YEDEK = { renk1: '#13335C', renk2: '#FFFFFF', renk3: '#1A1A1A' };

export const renkGecerli = x => typeof x === 'string' && RENK.test(x);
export const gorselGecerli = x => typeof x === 'string' && GORSEL.test(x);
export const fotoGecerli = x => typeof x === 'string' && (GORSEL.test(x) || ADRES.test(x) || YOL.test(x));
export const metinTemiz = x => x.indexOf('<') < 0 && x.indexOf('>') < 0 ? x : x.replace(/</g, '‹').replace(/>/g, '›');

function alan(ad, v) {
  if (v === '') return v;
  if (RENK_ADI.test(ad)) return RENK.test(v) ? v : (YEDEK[ad] || '');
  if (ad === 'logo' || ad === 'formaGorsel') return GORSEL.test(v) ? v : '';
  if (ad === 'foto' || ad === 'fotograf') return fotoGecerli(v) ? v : '';
  return metinTemiz(v);
}

/** Yerinde temizler, ayni nesneyi doner. Dongu ve derinlik guvenli; anahtar adlari da temizlenir (nesne anahtari ekrana basilabilir). */
export function veriTemizle(kok) {
  if (typeof kok === 'string') return metinTemiz(kok);
  if (!kok || typeof kok !== 'object') return kok;
  const gorulen = new Set([kok]), yigin = [kok];
  while (yigin.length) {
    const o = yigin.pop();
    if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { const v = o[i]; if (typeof v === 'string') { const t = metinTemiz(v); if (t !== v) o[i] = t; } else if (v && typeof v === 'object' && !gorulen.has(v)) { gorulen.add(v); yigin.push(v); } } continue; }
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (k === '__proto__') { delete o[k]; continue; }
      if (typeof v === 'string') { const t = alan(k, v); if (t !== v) o[k] = t; }
      else if (v && typeof v === 'object' && !gorulen.has(v)) { gorulen.add(v); yigin.push(v); }
      if (k.indexOf('<') >= 0 || k.indexOf('>') >= 0) { const y = metinTemiz(k); if (!(y in o)) o[y] = o[k]; delete o[k]; }
    }
  }
  return kok;
}

export function guvenliVeriSinamasi() {
  const s = [], ok = (ad, k, n) => s.push({ ad, gecti: !!k, not: String(n == null ? '' : n) });
  const P = '"><img src=x onerror=1>', D = 'data:image/png;base64,AAAA==';
  const v = veriTemizle({ renk1: P, renk2: '#abc', renk3: '#A1B2C3', kolRenk: 'red', logo: P, formaGorsel: D, foto: 'https://a.b/c.jpg?lm=1', ad: 'ФК "Локомотив"', kisa: 'A<b>', l: [{ logo: D, foto: 'javascript:alert(1)' }, P] });
  ok('renk: geçersiz varsayılana, geçerli kalır, bilinmeyen boşalır', v.renk1 === '#13335C' && v.renk2 === '#abc' && v.renk3 === '#A1B2C3' && v.kolRenk === '');
  ok('görsel: işaretleme boşalır, veri adresi kalır', v.logo === '' && v.formaGorsel === D && v.l[0].logo === D);
  ok('foto: https kalır, betik adresi boşalır', v.foto === 'https://a.b/c.jpg?lm=1' && v.l[0].foto === '');
  ok('metin: küçük-büyük işareti değişir, tırnaklı kulüp adı kalır', v.kisa === 'A‹b›' && v.ad === 'ФК "Локомотив"' && !/[<>]/.test(v.l[1]));
  ok('foto: oyun yolu kalır; üst klasör, tırnak ve boşluk geçmez', fotoGecerli('gorsel/oyuncu/12.webp?v=3') && !fotoGecerli('../x.png') && !fotoGecerli('https://a.b/c" onerror="x') && !fotoGecerli('https://a.b/c d') && !fotoGecerli('//a.b/c.png') && !fotoGecerli('http://a.b/c.png'));
  ok('görsel: svg ve html verisi geçmez', !gorselGecerli('data:image/svg+xml;base64,AAAA') && !gorselGecerli('data:text/html;base64,AAAA') && !gorselGecerli('data:image/png;base64,AA"A'));
  const d = { a: 1 }; d.kendi = d; ok('döngü ve sayı bozulmaz', veriTemizle(d).kendi === d && d.a === 1 && veriTemizle(null) === null && veriTemizle(5) === 5 && veriTemizle('<') === '‹');
  const a = veriTemizle({ 'x<y': 1, boş: '' }); ok('anahtar adı da temizlenir, boş metin kalır', a['x‹y'] === 1 && !('x<y' in a) && a['boş'] === '');
  const pr = veriTemizle(JSON.parse('{"__proto__":{"k":1},"b":2}')); ok('prototip kirletme anahtarı atılır', pr.b === 2 && !Object.prototype.hasOwnProperty.call(pr, '__proto__') && pr.k === undefined);
  let buyuk = { n: [] }; for (let i = 0; i < 20000; i++) buyuk.n.push({ ad: 'Oyuncu ' + i, renk1: '#111111' }); const t0 = performance.now(); veriTemizle(buyuk); const ms = performance.now() - t0; ok('20.000 nesne 400 ms altında', ms < 400, Math.round(ms) + ' ms');
  return s;
}
