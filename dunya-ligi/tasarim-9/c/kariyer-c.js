

import * as I from '../kariyer-islem.js?v=143066390915068';
import { UYARI_METNI } from '../../js/kayit-oku.js?v=143066390915068';
import { YAYIN } from '../yayin.js?v=143066390915068';
export function kur(M, C) {
  let kutu = null, onceki = null; const k = C.kacis;
  const kapat = () => { const e = kutu; kutu = null; if (e) { e.classList.remove('acik'); setTimeout(() => e.remove(), 260); } };
  const yenile = () => { M.UI.yazma = true; location.replace('c.html'); };
  const kim = o => `${k(o.ad || 'Kariyer')} · ${k(String(o.sezon || ''))} · ${I.haftaAd(+o.hafta || 1)}`;
  function ciz(ad, alt, ic, is) {
    if (!kutu || !kutu.isConnected) { document.querySelectorAll('.k-kart-kutu').forEach(e => e.remove()); kutu = document.createElement('div'); kutu.className = 'k-kart-kutu kr-kutu'; document.body.appendChild(kutu); }
    kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart" role="dialog" aria-modal="true" aria-label="${ad}"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">${ad}</span><span class="e13 ince">${alt}</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>${ic}</div>`;
    kutu.onclick = e => { if (e.target.closest('[data-kapat]')) { kapat(); return; } const b = e.target.closest('[data-kr]'); if (b && !b.disabled) is(b.dataset.kr, b); };
    kutu.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
    kutu.getBoundingClientRect(); kutu.classList.add('acik'); kutu.querySelector('.k-kapat').focus({ preventScroll: true });
  }
  const satir = (kod, ad, alt) => `<button class="satir dokunur" type="button" data-kr="${kod}"><span class="satir-orta"><span class="satir-ad">${ad}</span><span class="satir-alt e13">${alt}</span></span><span class="ok-k">${C.simge.ileri}</span></button>`;
  const onay = (ad, metin, dugme, is) => ciz(ad, 'Onayın gerekiyor', `<p>${metin}</p><button class="kr-dug" type="button" data-kr="evet">${dugme}</button><button class="kr-dug ikinci" type="button" data-kr="geri">Vazgeç</button>`, async (kod, b) => {
    if (kod !== 'evet') { ac(); return; } b.disabled = true;
    try { await is(); yenile(); } catch (e) { console.error(e, e.asil || ''); ac(); C.bildir('Kariyer değişmedi', e.kod === 'sakla' ? 'Şimdiki kariyerin saklanamadı, hiçbir şey değişmedi.' : 'Bu cihazda yer kalmamış olabilir; şimdiki kariyerin duruyor.', 6000); }
  });
  const yerine = () => (onceki ? ` Daha önce sakladığın kariyerin (${kim(onceki)}) yerini alır.` : '');
  async function is(kod) {
    if (kod === 'indir') { try { const ad = I.indir(); C.bildir('Kariyer dosyası indirildi', `${ad} · Başka cihazda “Dosyadan yükle” ile açılır.`, 6000); } catch (e) { console.error(e); C.bildir('Kariyer dosyası hazırlanamadı', 'Kariyerine dokunulmadı.', 5000); } return; }
    if (kod === 'kur') { kapat(); window.OyunYukle.ac(); return; }
    if (kod === 'guncel') { C.bildir('Güncelleme', await window.OyunYukle.denetle(), 5000); return; }
    if (kod === 'takim') { M.kaydet(); location.href = 'index.html?takim'; return; }
    if (kod === 'yukle') {
      let x; try { x = await I.dosyaSec(); } catch (e) { C.bildir('Kariyer yüklenmedi', e.message, 6000); return; } if (!x) return;
      onay('Dosyadan yükle', `${kim(x.d)} açılacak.${I.kariyerVar() ? ` Şimdiki kariyerin (${kim({ ...M.S, ad: M.S.takim.ad })}) “Önceki kariyer” olarak saklanır.${yerine()}` : ''}${M.kayitUyari === 'kilit' ? ' Okunamayan eski kaydın silinir.' : ''}`, 'Yükle', () => I.yukle(x.A)); return;
    }
    if (kod === 'onceki') { onay('Önceki kariyere dön', `${kim(onceki)} açılacak.${I.kariyerVar() ? ` Şimdiki kariyerin (${kim({ ...M.S, ad: M.S.takim.ad })}) onun yerine saklanır; istediğinde geri dönersin.` : ''}${M.kayitUyari === 'kilit' ? ' Okunamayan eski kaydın silinir.' : ''}`, 'Önceki kariyeri aç', I.oncekine); return; }
    if (kod === 'yeni') onay('Yeni kariyer', `Şimdiki kariyerin (${kim({ ...M.S, ad: M.S.takim.ad })}) “Önceki kariyer” olarak saklanır.${yerine()}`, 'Yeni kariyere başla', I.yeniKariyer);
  }
  async function ac() {
    onceki = await I.oncekiBilgi(); const v = I.kariyerVar(), u = UYARI_METNI[M.kayitUyari];
    ciz('Kariyer', M.S.takimKuruldu ? kim({ ...M.S, ad: M.S.takim.ad }) : 'Henüz kariyer yok', `${u ? `<div class="kr-uyari" role="alert"><b>${u[0]}</b><p>${u[1]}</p></div>` : ''}<div class="cizgili">
      ${v ? satir('indir', 'Dosyaya kaydet', 'Yedek almak ya da başka cihaza taşımak için') : ''}${satir('yukle', 'Dosyadan yükle', 'Kaydettiğin kariyer dosyasını açar')}
      ${v ? satir('takim', 'Takımı düzenle', 'Ad, renk, forma ve arma') : ''}${onceki ? satir('onceki', 'Önceki kariyer', kim(onceki)) : ''}${v ? satir('yeni', 'Yeni kariyer', 'Şimdiki kariyerin saklanır') : ''}${YAYIN && window.OyunYukle ? `${window.OyunYukle.kurulu() ? '' : satir('kur', 'Oyunu yükle', 'Ana ekranından açılır, internetsiz de çalışır')}${satir('guncel', 'Güncellemeyi denetle', `Sürüm ${C.surum}`)}` : ''}</div>`, is);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-kariyer]')) ac(); });
  C.kariyer = { ac, kapat };
  return ac;
}
