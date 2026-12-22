/* Dünya Ligi · tasarim-7 · CANLILIK — kullanıcı 16 Ara 2026: "logo, formalar, oyuncular ve fotoları, temel arayüz ... bütün her türlü varlıkta
   bir etkileşim ve animasyon, hareket, canlılık göreceğim". Bu dosya ekrana çizilmiş her varlığa ortak iki şey ekler:
   1) DOKUNUŞ TEPKİSİ: arma, forma, oyuncu fotoğrafı, kulüp logosu dokununca kısa bir bas-bırak (ölçek + parlaklık) ve hafif titreşim.
      Mevcut tıklama işini engellemez (passive dinleyici, varsayılan davranış korunur).
   2) GÖRÜNÜRKEN CANLILIK: ekranda görünen arma ve formalar yavaşça nefes alır / dalgalanır (CSS, stil.css "canli-" sınıfları).
      Yalnız görünenler canlanır (IntersectionObserver), yüzlerce görünmez öğe işlemciyi yormaz.
   Hareket azaltma açıksa (sistem ayarı ya da oyundaki az-hareket) yalnız dokunuş tepkisinin renk kısmı kalır, hareket olmaz. */
import { az } from './ekran.js';

const VARLIK = 'img.arma, img.forma, .gl-p img, .kb img, .oy img, img.uzak, .foto img, img.foto, .ks-yz';
const sur = new WeakMap();
function tepki(el) {
  if (!el?.animate) return; sur.get(el)?.cancel();
  const k = az() ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.28)' }, { filter: 'brightness(1)' }]
    : [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(.92)', filter: 'brightness(1.3)', offset: .35 }, { transform: 'scale(1.05)', filter: 'brightness(1.12)', offset: .7 }, { transform: 'scale(1)', filter: 'brightness(1)' }];
  sur.set(el, el.animate(k, { duration: 280, easing: 'cubic-bezier(.3,.7,.4,1)', composite: 'add' })); /* add: öğenin kendi transform/filter değeri (konum, gölge) korunur, tepki üstüne eklenir */
}
/* varlığın kendisine ya da onu taşıyan düğmeye/satıra dokunulunca (satırın neresine basılırsa basılsın armas/forması tepki verir) */
addEventListener('pointerdown', e => { const t = e.target; if (!t?.closest) return; const el = t.closest(VARLIK) || t.closest('button, [data-e], [role=option]')?.querySelector(VARLIK); if (el) tepki(el); }, { passive: true, capture: true });

/* görünürken canlılık: arma nefes, forma kumaş dalgası; her öğeye kendi gecikmesi (hepsi aynı anda sallanmasın) */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('canli-gor', x.isIntersecting)), { rootMargin: '40px' }) : null;
let n = 0;
function bagla(kok) {
  if (!io) return; kok.querySelectorAll?.('img.arma, img.forma, .oy img, img.uzak').forEach(el => { if (el.dataset.cnl) return; el.dataset.cnl = 1; el.style.setProperty('--cg', `${-((n++ * 0.73) % 7).toFixed(2)}s`); el.classList.add(el.classList.contains('arma') ? 'canli-a' : el.classList.contains('forma') ? 'canli-f' : 'canli-p'); io.observe(el); });
}
const mo = new MutationObserver(L => { for (const m of L) for (const d of m.addedNodes) if (d.nodeType === 1) { if (d.matches?.('img')) bagla(d.parentNode || d); else bagla(d); } });
mo.observe(document.documentElement, { childList: true, subtree: true }); bagla(document);
/* düğme gibi davranan görsel (img role=button): klavyede Enter/Boşluk da açar */
addEventListener('keydown', e => { const el = e.target; if ((e.key === 'Enter' || e.key === ' ') && el?.matches?.('[role=button][data-e]:not(button)')) { e.preventDefault(); el.click(); } });
export const canliDurum = () => ({ izlenen: document.querySelectorAll('[data-cnl]').length, gorunen: document.querySelectorAll('.canli-gor').length });
