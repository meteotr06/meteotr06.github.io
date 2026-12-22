/* SECIM SERIDI (25 Kas 2026, kullanici: "bütün arayüzlerle oynayın"). Az secenekli acilir liste yerine secenekler gorunur durur: tek tik, acmaya gerek yok.
   Dayanak: az secenekte acilir liste secenekleri saklar ve bir tik daha ister (NN/g, Baymard); bes-yedi secenege kadar gorunen secim.
   ISLEV DEGISMEZ: <select> yerinde durur (kimlik, secenekler, change olayi); yalniz gorunmez olur ve yanina serit gelir. Kod select.value = x yazinca serit de degisir. */

const DEGER = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');

/** @param {HTMLSelectElement} s  @param {{kisa?:Function, icerik?:Function, azami?:number, sinif?:string}} o  icerik: guvenli HTML doner (kacisi cagiran yapar) */
export function secimSeridi(s, o = {}) {
  if (!s || s.dataset.serit) return null;
  const azami = o.azami || 7, serit = document.createElement('div');
  s.dataset.serit = '1';
  serit.className = 'ss-serit' + (o.sinif ? ' ' + o.sinif : '');
  serit.setAttribute('role', 'radiogroup');
  const et = s.id ? document.querySelector('label[for="' + s.id + '"]') : s.closest('label');
  serit.setAttribute('aria-label', (s.getAttribute('aria-label') || (et && [...et.childNodes].map(n => n === s ? '' : (n.textContent || '')).join(' ').trim()) || 'Seçim'));
  const dugmeler = () => [...serit.children];
  const isaretle = () => {
    const v = DEGER.get.call(s);
    dugmeler().forEach(b => { const sec = b.dataset.deger === v; b.setAttribute('aria-checked', String(sec)); b.tabIndex = sec ? 0 : -1; b.disabled = s.disabled; });
    if (!dugmeler().some(b => b.tabIndex === 0) && dugmeler()[0]) dugmeler()[0].tabIndex = 0;
  };
  const kur = () => {
    const sec = [...s.options], sigar = sec.length > 1 && sec.length <= azami;
    serit.hidden = !sigar; s.classList.toggle('ss-gizli', sigar);
    if (sigar) { s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); } else { s.removeAttribute('tabindex'); s.removeAttribute('aria-hidden'); }
    serit.replaceChildren(...(sigar ? sec.map(x => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ss-dugme'; b.setAttribute('role', 'radio'); b.dataset.deger = x.value;
      const uzun = x.textContent.trim(), kisa = o.kisa ? o.kisa(x) : uzun; if (o.icerik) b.innerHTML = o.icerik(x); else b.textContent = kisa; if (o.icerik || kisa !== uzun) { b.setAttribute('aria-label', uzun); if (!o.icerik) b.title = uzun; }
      return b;
    }) : []));
    isaretle();
  };
  const sec = (b, odak) => {
    if (!b || s.disabled) return;
    const v = b.dataset.deger;
    if (v !== DEGER.get.call(s)) { DEGER.set.call(s, v); isaretle(); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }
    if (odak) { const y = dugmeler().find(x => x.dataset.deger === v); if (y) y.focus(); }
  };
  serit.addEventListener('click', e => { const b = e.target.closest('.ss-dugme'); if (b) sec(b, false); });
  serit.addEventListener('keydown', e => {
    const i = dugmeler().indexOf(e.target), n = dugmeler().length; if (i < 0) return;
    const h = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key]; if (h === undefined) return;
    e.preventDefault(); sec(dugmeler()[(h + n) % n], true);
  });
  Object.defineProperty(s, 'value', { configurable: true, get() { return DEGER.get.call(s); }, set(v) { DEGER.set.call(s, v); isaretle(); } });
  s.addEventListener('change', isaretle);
  new MutationObserver(kur).observe(s, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
  s.insertAdjacentElement('afterend', serit);
  kur();
  return { serit, tazele: isaretle };
}

/** Sayfadaki bilinen listeler. Kimlik -> secenek. Uzun listeler (lig, 15 oyuncu) BILEREK disarida: orada arama kutusu iyidir. */
const KOD = x => x.value || 'Hepsi';
export const SERIT_LISTESI = {
  trGorunum: { sinif: 'ss-sekme' }, trRakip: { azami: 15 }, stMevki: { azami: 11, kisa: KOD, sinif: 'ss-kod' },   /* 28 Kas 2026: stSira cikti — 5 uzun secenek 3 satira yayilip 196 px tutuyordu (375 px), siralama acilir listede kalir */
  dfMevki: {}, hazirlikRakip: { azami: 15 },
  kbTema: {}, kbYogunluk: {}, kbYayin: {}, kbGecis: {}, kbKip: {},
  formaKesim: {}, formaManset: {}, formaYaka: {}, aSekil: {}, aDesen: {}, aYildiz: { sinif: 'ss-kod' }, fYaka: {}, fArma: {},
};

export function seritleriBagla(kok = document) {
  let n = 0;
  for (const [kimlik, o] of Object.entries(SERIT_LISTESI)) { const s = kok.querySelector('#' + kimlik); if (s && s.tagName === 'SELECT' && secimSeridi(s, o)) n++; }
  return n;
}

export async function secimSeridiSinamasi() {
  const r = [], ok = (ad, x, not) => r.push({ ad, gecti: !!x, not: String(not == null ? '' : not) });
  const k = document.createElement('div');
  k.innerHTML = '<label for="ssDene">Sıralama</label><select id="ssDene"><option value="a">Bir</option><option value="b">İki</option><option value="c">Üç</option></select>';
  document.body.appendChild(k);
  const s = k.querySelector('select'); let dg = 0, son = ''; s.addEventListener('change', () => { dg++; son = s.value; });
  const b = secimSeridi(s), d = () => [...b.serit.children], sc = () => d().filter(x => x.getAttribute('aria-checked') === 'true').map(x => x.dataset.deger).join();
  ok('şerit: üç düğme, adı etiketten, ilki seçili, yalnız seçili sekmeyle gezilir', d().length === 3 && b.serit.getAttribute('aria-label') === 'Sıralama' && sc() === 'a' && d().filter(x => x.tabIndex === 0).length === 1);
  d()[1].click(); ok('şerit: tıklama listeyi değiştirir ve bir kez olay yayar', s.value === 'b' && dg === 1 && son === 'b' && sc() === 'b');
  d()[1].click(); ok('şerit: seçiliye basınca olay yok', dg === 1);
  s.value = 'c'; ok('şerit: kod değeri yazınca şerit de değişir, olay yayılmaz', sc() === 'c' && dg === 1);
  d()[2].focus(); d()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); ok('şerit: ok tuşu başa döner', s.value === 'a' && dg === 2);
  d()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })); ok('şerit: End sona gider', s.value === 'c' && dg === 3);
  s.innerHTML = '<option value="x">X</option><option value="y" selected>Y</option>'; await new Promise(f => setTimeout(f, 0));
  ok('şerit: seçenekler yenilenince kendini kurar', d().map(x => x.textContent).join('') === 'XY' && sc() === 'y', d().map(x => x.textContent).join(''));
  s.innerHTML = Array.from({ length: 9 }, (_, i) => '<option value="' + i + '">' + i + '</option>').join(''); await new Promise(f => setTimeout(f, 0));
  ok('şerit: seçenek çoksa liste geri gelir', b.serit.hidden && !s.classList.contains('ss-gizli') && !s.hasAttribute('aria-hidden'));
  s.innerHTML = '<option value="1">Evet</option><option value="0">Hayır</option>'; s.disabled = true; await new Promise(f => setTimeout(f, 0));
  d()[1].click(); ok('şerit: kapalı listede düğmeler de kapalı', d().every(x => x.disabled) && s.value === '1');
  ok('şerit: aynı listeye ikinci kez bağlanmaz', secimSeridi(s) === null);
  k.remove(); return r;
}
