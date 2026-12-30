

import * as I from '../kariyer-islem.js?v=138053098920806';
import { UYARI_METNI } from '../../js/kayit-oku.js?v=138053098920806';
import { DISK, YAYIN } from '../yayin.js?v=138053098920806';
import { kur as takimKur } from './takim-kur.js?v=138053098920806';
import { kur as ayarKur } from './ayarlar.js?v=138053098920806';
import { kur as ilkGunKur } from './ilk-gun.js?v=138053098920806';
import { kur as macSonuKur } from './mac-sonu.js?v=138053098920806';
export function kur(M, C) {
  let kutu = null, onceki = null; const k = C.kacis;
  const kapat = () => { const e = kutu; kutu = null; if (e) { e.classList.remove('acik'); setTimeout(() => e.remove(), 260); } };
  const yenile = () => { M.UI.yazma = true; location.replace('c.html'); };
  const kim = o => [o.ad || 'Kariyer', o.sezon, I.haftaAd(+o.hafta || 1)].filter(Boolean).map(x => k(String(x))).join(' · ');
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
    if (kod === 'takim') { M.kaydet(); C.takimKur.ac('duzenle'); return; }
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
   
  let devam = null, giriyor = false;
  function hazir() {  
    if (giriyor || !devam) return; giriyor = true; const y = document.querySelector('#c-hazir .ana-ad'); if (y) y.textContent = 'Kariyerin hazırlanıyor';
    setTimeout(() => { M.S.takimKuruldu = true; M.kaydet(); C.ilkGun.basla(); gir(); }, 40);  
  }
  function gir() { giriyor = true; history.replaceState(null, '', '#merkez'); devam(); }
  function acilis(ciz) {
    devam = ciz; giriyor = false; const a = document.getElementById('c-acilis'), y = document.getElementById('c-acilis-yazi'), biz = M.K[M.S.biz], kilit = M.kayitUyari === 'kilit'; if (!a) return;
    y.textContent = `Yeni kariyer · ${M.K.length} takım · ${M.HAFTA_SAYI} hafta`; a.classList.add('secim'); a.querySelector('#c-yeniden').hidden = true;
    const guc = M.guc(M.bizXI(), M.anlikHam).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), bag = (kod, ad) => `<button class="c-acilis-bag" type="button" data-ka="${kod}">${ad}</button>`;
    const ana = (kod, ad, alt) => `<button class="ana" type="button" data-ka="${kod}"${kod === 'hazir' ? ' id="c-hazir"' : ''}><span class="ana-yazi"><span class="ana-ad">${ad}</span><span class="ana-alt">${alt}</span></span><span class="ana-ok">${C.simge.ileri}</span></button>`;
    a.querySelector('.c-acilis-ic').insertAdjacentHTML('beforeend', `<div class="c-acilis-arma" role="img" aria-label="Ligdeki rakipler">${M.K.map((x, i) => (i === M.S.biz ? '' : `<img data-arma="${i}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">`)).join('')}</div><div class="c-acilis-sec"></div>`);
    (async () => { for (const e of a.querySelectorAll('.c-acilis-arma img[data-arma]')) { const i = +e.dataset.arma; if (C.armaHazirla) await C.armaHazirla(i); e.src = C.armaUrl(i); } })().catch((h) => console.warn(h));
    const kutucuk = a.querySelector('.c-acilis-sec'); let disk = null, eski = null;
    const yaz = () => { kutucuk.innerHTML = (disk ? ana('disk', 'Kariyerime devam et', kim(disk.d)) : ana('hazir', 'Hazır takımla başla', `${k(biz.ad)} · ilk 11 gücü ${guc}`)) + (kilit ? '' : bag('kur', 'Takımını kendin kur')) + (disk ? bag('hazir', 'Hazır takımla yeni kariyer') : '') + (eski && !disk ? bag('onceki', 'Önceki kariyere dön') : '') + `<button class="c-acilis-bag" type="button" data-kariyer>${eski && disk ? 'Öbür kariyerlerim' : 'Kayıtlı kariyer aç'}</button>`; if (YAYIN && window.OyunYukle && !window.OyunYukle.kurulu()) { const b = document.createElement('button'); b.className = 'c-acilis-bag'; b.type = 'button'; b.textContent = 'Oyunu yükle'; kutucuk.append(b); window.OyunYukle.dugme(b); } };
    yaz();
    a.addEventListener('click', async e => {
      const b = e.target.closest('[data-ka]'); if (!b || b.disabled || M.S.takimKuruldu) return; const kod = b.dataset.ka;
      if (kod === 'hazir') hazir(); else if (kod === 'kur') C.takimKur.ac('yeni', gir); else if (kod === 'onceki') { onceki = eski; is('onceki'); }
      else if (kod === 'disk') { b.disabled = true; try { await I.yukle(disk.A); yenile(); } catch (h) { console.error(h, h.asil || ''); b.disabled = false; C.bildir('Kariyer açılamadı', 'Bu cihazda yer kalmamış olabilir; diskteki kariyerin duruyor.', 6000); } }
    });
    I.oncekiBilgi().then(o => { if (o && !M.S.takimKuruldu) { eski = o; yaz(); } });
     
    if (DISK) fetch('/__yedek/son', { cache: 'no-store' }).then(r => (r.status === 200 ? r.json() : null)).then(d => { if (!d || M.S.takimKuruldu) return; const A = I.kariyerDogrula(d); disk = { d, A }; yaz(); }).catch(e => console.warn('diskteki kariyer açılamadı:', e));
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-kariyer]')) ac(); });
  C.kariyer = { ac, kapat, acilis, hazir };
  takimKur(M, C); ayarKur(M, C); ilkGunKur(M, C); macSonuKur(M, C);
  return ac;
}
