// ARAMA KAPISI (24 Kasim 2026 aksam) — oyuncu / kulup aramasinin TEK yolu.
//
// OLCULDU (50.034 oyuncu): eski arama metni toLocaleLowerCase('tr') ile kuculturdu; Turkcede I -> ı oldugu icin "ivan" yazinca
// 368 eslesmeden yalniz 22'si, "ibrahim" 158'den 9'u, "odegaard" ve "modric" 0 cikiyordu. Telefonda herkes kucuk ve aksansiz yazar.
// Ayrica her tusta 50.034 metin yeniden kuruluyordu (masaustunde 76 ms, telefonda 4-6 kati).
//
// Anahtar: kucuk harf (I ve İ -> i), aksansiz, ozel harfler acilir (ø->o, ł->l, ß->ss, æ->ae ...). Iki tarafa da AYNI islem uygulanir.

const OZEL = { 'ı': 'i', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'þ': 'th', 'ŋ': 'n', 'ə': 'e', '’': '', '‘': '', "'": '', '‑': '-' };
const DUZ = /^[a-z0-9 .\-]*$/;

/** Metni arama anahtarina cevirir. */
export function aramaAnahtari(metin) {
  let s = String(metin == null ? '' : metin).replace(/[Iİ]/g, 'i').toLowerCase();
  if (DUZ.test(s)) return s;
  s = s.normalize('NFD').replace(/[̀-ͯ‎‏]/g, '');
  let c = '';
  for (const h of s) c += OZEL[h] !== undefined ? OZEL[h] : h;
  return c;
}

const onbellek = new WeakMap();
/** Oyuncunun arama metni (ad + kulup); bir kez kurulur. Ad ya da kulup degisirse yeniden kurulur. */
export function oyuncuMetni(o) {
  const ham = (o.ad || '') + ' ' + (o.kulup || '');
  const k = onbellek.get(o);
  if (k && k[0] === ham) return k[1];
  const m = aramaAnahtari(ham);
  onbellek.set(o, [ham, m]);
  return m;
}

/** Sorgudan oyuncu suzgeci uretir. Bos sorgu = null (suzgec yok). Birden cok sozcuk: HEPSI gecmeli, sira onemli degil. */
export function oyuncuSuzgeci(sorgu) {
  const parca = aramaAnahtari(sorgu).split(/\s+/).filter(Boolean);
  if (!parca.length) return null;
  return o => { const m = oyuncuMetni(o); for (const p of parca) if (!m.includes(p)) return false; return true; };
}

/** Yazarken her tusta degil, duraklayinca calistir. */
export function gecikmeli(f, ms) {
  let z = null;
  return function () { clearTimeout(z); z = setTimeout(() => { z = null; f(); }, ms || 140); };
}

/** Acilistan sonra bos zamanda anahtarlari kurar (ilk arama takilmasin). */
export function aramayiIsit(oyuncular) {
  let i = 0;
  const is = son => { const bit = (son && son.timeRemaining) ? () => son.timeRemaining() > 4 : (() => { const t = performance.now(); return () => performance.now() - t < 8; })();
    while (i < oyuncular.length && bit()) oyuncuMetni(oyuncular[i++]);
    if (i < oyuncular.length) sira(); };
  const sira = () => (window.requestIdleCallback ? window.requestIdleCallback(is, { timeout: 4000 }) : setTimeout(is, 60));
  sira();
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function aramaSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const K = (ad, kulup) => ({ ad, kulup: kulup || '' });
  const l = [K('Ivan Perišić', 'Inter'), K('İbrahim Şahin', 'Iğdır FK'), K('Martin Ødegaard', 'Arsenal'), K('Luka Modrić'), K('Thomas Müller', 'Bayern'), K('Robert Lewandowski', 'Łódź'), K('Isco'), K('Kevin Großkreutz'), K('Arda Güler'), K("N'Golo Kanté")];
  const ara = q => { const f = oyuncuSuzgeci(q); return l.filter(f || (() => true)).map(o => o.ad); };
  ok('kucuk harf ve aksansiz yazinca bulunur (ivan, ibrahim, odegaard, modric, muller, isco, grosskreutz, guler, ngolo)',
    ['ivan:Ivan', 'ibrahim:İbrahim', 'odegaard:Martin', 'modric:Luka', 'muller:Thomas', 'isco:Isco', 'grosskreutz:Kevin', 'guler:Arda', 'ngolo kante:N'].every(x => { const [q, b] = x.split(':'); const r = ara(q); return r.length === 1 && r[0].startsWith(b); }),
    JSON.stringify(['ivan', 'ibrahim', 'odegaard', 'modric', 'muller', 'isco', 'grosskreutz', 'guler', 'ngolo kante'].map(q => q + '=' + ara(q).length)));
  ok('buyuk harf, Turkce harf ve aksanli yazinca da ayni sonuc', ['IVAN', 'İVAN', 'ivan'].every(q => ara(q).length === 1) && ara('Müller').length === 1 && ara('şahin').length === 1 && ara('SAHIN').length === 1 && ara('ığdır').length === 1 && ara('IGDIR').length === 1);
  ok('sozcuk sirasi onemli degil, hepsi gecmeli', ara('perisic inter').length === 1 && ara('inter perisic').length === 1 && ara('ivan arsenal').length === 0);
  ok('kulup adiyla da bulunur', ara('lodz').length === 1 && ara('bayern').length === 1);
  ok('bos sorgu suzmez', oyuncuSuzgeci('') === null && oyuncuSuzgeci('   ') === null);
  const o = K('Ivan'); oyuncuMetni(o); o.ad = 'Mario'; ok('ad degisince onbellek yenilenir', oyuncuMetni(o).startsWith('mario'));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
