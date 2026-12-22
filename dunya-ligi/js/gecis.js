/* HAFTA GECISI (K-G6, kullanici karari 25 Kas 2026): Sade / Dengeli / Kapsamli. Bu CIHAZIN tercihidir, lige ve sonuca etkisi YOK.
   Sade: mac yayini acilmaz, tek dokunusla hafta biter. Dengeli: bugunku yol (varsayilan). Kapsamli: once "Maca cikmadan" listesi, sonra yayin. */
export const GECISLER = [['sade', 'Sade'], ['dengeli', 'Dengeli'], ['kapsamli', 'Kapsamlı']];
export const GECIS_NOT = { sade: 'Tek dokunuş: hafta oynanır, sonuç ana ekrana düşer.', dengeli: 'Maç yayını açılır, istersen sonucu atlarsın.', kapsamli: 'Önce maç öncesi listen, sonra maç yayını.' };
export const AY_GECIS = 'dunyaligi.gecis';
export function gecisOku(depo) { try { const g = (depo || localStorage).getItem(AY_GECIS); return GECISLER.some(x => x[0] === g) ? g : 'dengeli'; } catch (e) { return 'dengeli'; } }
export function gecisYaz(g, depo) { const k = GECISLER.some(x => x[0] === g) ? g : 'dengeli'; try { (depo || localStorage).setItem(AY_GECIS, k); } catch (e) { /* tercih yazilamazsa oyun bozulmaz */ } return k; }
export const yayinGoster = (gecis, yayinTercihi) => gecis !== 'sade' && yayinTercihi !== false;
/** Bu basista once liste mi acilir? */
export const durMu = (gecis, liste) => gecis === 'kapsamli' && Array.isArray(liste) && liste.length > 0;

const kacis = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** "Maca cikmadan" penceresi. liste: [{baslik, alt, git, hedef, ton}]. El verince cagrilanlar: oynat(), git(x). */
export function macOncesiAc(b, el) {
  const eski = document.getElementById('macOncesi'); if (eski) eski.remove();
  const k = document.createElement('dialog'); k.id = 'macOncesi'; k.className = 'gc'; k.setAttribute('aria-labelledby', 'gcBas');
  k.innerHTML = '<h2 id="gcBas" tabindex="-1">Maça çıkmadan</h2>' + (b.ust ? '<p class="gc-ust">' + kacis(b.ust) + '</p>' : '') + '<ul class="gc-liste">' + b.liste.map((x, i) => '<li class="gc-' + (x.ton === 'kritik' ? 'kritik' : x.ton === 'uyari' ? 'uyari' : 'bilgi') + '"><span><b>' + kacis(x.baslik) + '</b><small>' + kacis(x.alt) + '</small></span>'
    + (x.git ? '<button type="button" data-gc-git="' + i + '">Aç</button>' : '') + '</li>').join('') + '</ul><div class="gc-alt"><button type="button" class="gc-oyna" data-gc="oyna">Maçı oynat</button><button type="button" class="gc-kapat" data-gc="kapat">Geri dön</button></div>';
  const kapat = () => { try { k.close(); } catch (e) { /* kapali */ } k.remove(); };
  k.addEventListener('click', e => { const g = e.target.closest('[data-gc-git]'), d = e.target.closest('[data-gc]');
    if (g) { kapat(); el.git(b.liste[Number(g.getAttribute('data-gc-git'))]); } else if (d) { const oyna = d.getAttribute('data-gc') === 'oyna'; kapat(); if (oyna) el.oynat(); else if (el.kapandi) el.kapandi(); } });
  k.addEventListener('cancel', e => { e.preventDefault(); kapat(); if (el.kapandi) el.kapandi(); });
  document.body.appendChild(k); try { k.showModal(); } catch (e) { k.setAttribute('open', ''); }
  const o = k.querySelector('.gc-oyna'); if (o) o.focus(); return k;
}

export function gecisSinamasi() {
  const s = [], ok = (ad, g, not) => s.push({ ad, gecti: !!g, not: String(not == null ? '' : not) }), depo = m => ({ getItem: () => m.v, setItem: (a, v) => { m.v = v; } }), m = { v: null };
  ok('varsayilan Dengeli; bozuk deger ve patlayan depo Dengeli', gecisOku(depo({ v: null })) === 'dengeli' && gecisOku(depo({ v: 'xx' })) === 'dengeli' && gecisOku({ getItem() { throw new Error('x'); } }) === 'dengeli');
  ok('yazilan geri okunur; bozuk yazim Dengeli', gecisYaz('sade', depo(m)) === 'sade' && gecisOku(depo(m)) === 'sade' && gecisYaz('??', depo(m)) === 'dengeli');
  ok('yayin: sadede yok, digerlerinde cihaz tercihi', !yayinGoster('sade', true) && yayinGoster('dengeli', true) && !yayinGoster('dengeli', false) && yayinGoster('kapsamli', true) && !yayinGoster('kapsamli', false));
  ok('durak yalniz kapsamlida ve liste doluyken', durMu('kapsamli', [1]) && !durMu('kapsamli', []) && !durMu('dengeli', [1]) && !durMu('sade', [1]));
  let oyn = 0, gitti = null, kap = 0; const el = { oynat: () => oyn++, git: x => { gitti = x; }, kapandi: () => kap++ }, l = [{ baslik: 'İlk 11 eksik <b>', alt: 'x', git: 'kadro', ton: 'kritik' }, { baslik: 'Prim yok', alt: 'y', git: 'takim', ton: 'bilgi' }];
  let k = macOncesiAc({ ust: '3. hafta', liste: l }, el); const acik = k.open, tek = document.querySelectorAll('#macOncesi').length === 1, odak = document.activeElement === k.querySelector('.gc-oyna') || document.visibilityState === 'hidden', xss = !k.querySelector('li b b'); k.querySelector('[data-gc="oyna"]').click();
  ok('pencere: acilir, odak oynat dugmesinde, html sizmaz, oynat bir kez', acik && tek && odak && xss && oyn === 1 && !document.getElementById('macOncesi'));
  macOncesiAc({ liste: l }, el); k = macOncesiAc({ liste: l }, el); const cift = document.querySelectorAll('#macOncesi').length === 1; k.querySelector('[data-gc-git="1"]').click(); ok('ust uste acilmaz; Ac dugmesi dogru satiri verir ve oynatmaz', cift && gitti === l[1] && oyn === 1);
  k = macOncesiAc({ liste: l }, el); k.dispatchEvent(new Event('cancel', { cancelable: true })); ok('Esc kapatir, oynatmaz', kap === 1 && oyn === 1 && !document.getElementById('macOncesi'));
  return s;
}
