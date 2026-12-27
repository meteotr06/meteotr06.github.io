import { yazJ, okuJ, isSil } from '../kayit.js';
import { PUAN as PN } from '../../veri/vardiya.js';
import { PUAN2 as P2 } from '../../veri/temel.js';
const satir = (a, b, c) => { const e = document.createElement('div'), x = document.createElement('span'), y = document.createElement('b'); x.textContent = a; y.textContent = b + (c ? ' / ' + c : ''); e.append(x, y); return e; };
export function panoKur(vd, KY, d, $, yenile, temel = null) {
  let acikPano = '';
  const pano = () => { const h = vd.hal === 'sonuc' ? 'sonuc' + vd.no : vd.hal === 'son' ? 'son' : ''; if (h === acikPano) return; acikPano = h; const P = $('pano'); P.hidden = !h; if (!h) return; const r = vd.sonuc, z = vd.ozet; if (d.tut) d.birak();
    $('p-ad').textContent = z ? (z.yarim ? 'Vardiya bitti' : 'Çukur tamam') : r.ad; $('p-puan').textContent = z ? z.toplam : r.toplam; $('p-liste').replaceChildren(...(z ? [satir('En iyin', z.rekor ? z.toplam : z.en), satir('Süre', (vd.sn.reduce((a, b) => a + b, 0) / 60).toFixed(1).replace('.', ',') + ' dk')] : [satir(r.yollandi ? 'Kamyon yükü' : 'Kazılan', r.miktar, PN.miktar), satir('Süre', r.sure, PN.sure), satir('Temizlik', r.temizlik, PN.temizlik), ...(r.ek || r.beton ? [satir(r.beton ? { yolda: 'Betondan önce bitti', bekliyor: 'Mikser bekledi', dondu: 'Beton geri döndü' }[r.beton] : 'Beton yetişti mi', (r.ek > 0 ? '+' : '') + r.ek)] : [])]));
    $('p-soz').textContent = z ? (z.zorlasti ? 'Usta sana daha zor bir çukur veriyor.' : z.ilk ? 'İlk puanın yazıldı, sıradakinde geç.' : z.rekor ? 'Kendi en iyini geçtin.' : 'Bir dahakine daha temiz ve hızlı.') + (z.yarin ? ' Yarın: ' + z.yarin + '.' : '') : r.soz; $('p-ek').hidden = !!z || !r.ekVar; $('p-ek').textContent = 'Ek iş: ' + r.ekAd; $('p-sira').textContent = z ? 'Yeni çukur' : r.sirada ? 'Sıradaki iş: ' + r.sirada : 'Çukuru teslim et'; if (z) { const eski = okuJ('vardiya'); if (eski) yazJ('vardiya-yedek', eski); if (temel && !z.yarim && temel(vd.o)) $('p-sira').textContent = 'Sıradaki: temel'; isSil('vardiya-is-'); yazJ('vardiya', { tohum: (KY.tohum || 17) + 1, kademe: z.kademe, en: z.rekor ? z.toplam : z.en, usta: vd.ustaOzet?.() || null   }); } };
  $('p-sira').onclick = () => { if (vd.hal === 'son') { if (acikPano === 'son') yenile(); else pano();   } else vd.sec('sira'); }; $('p-ek').onclick = () => vd.sec('ek');
  return pano;
}
export function temelPanoKur(tm, $, yenile) {
  let acildi = false; $('p-sira').onclick = () => { if (!acildi) return; tm.kapat(); yenile(); };
  return () => { if (acildi || !tm.T.sonuc) return; acildi = true; tm.birak(); const z = tm.ozet(); $('pano').hidden = false; $('p-ad').textContent = 'Temel demiri hazır'; $('p-puan').textContent = z.toplam; $('p-liste').replaceChildren(satir('Malzeme', z.malzeme, P2.malzeme), satir('Usta denetimi', z.denetim, P2.denetim), satir('Süre', (z.sure / 60).toFixed(1).replace('.', ',') + ' dk'), satir('En iyin', z.en)); $('p-soz').textContent = z.geri ? 'Usta ' + z.geri + ' kez geri çevirdi.' : z.malzeme < P2.malzeme * .7 ? 'Beton ya da demir fazla gitti.' : 'Usta bir kez bile geri çevirmedi.'; $('p-ek').hidden = true; $('p-sira').textContent = 'Yeni çukur'; };
}
