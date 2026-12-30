

import { kadrajSec } from './kamera.js?v=210180800431376';

export function zamanKur({ bas, son, agirHiz = .3 }) {
  let hiz = 1;
  const Z = { t: bas, bas, son, durdu: true, basladi: false, agir: false, bitti: false,
    adim(dt) { if (Z.durdu || Z.bitti) return Z.t; dt = Math.min(Math.max(dt, 0), .1); const h = Z.agir ? agirHiz : 1; hiz += (h - hiz) * (1 - Math.exp(-dt * 9)); if (Math.abs(h - hiz) < .002) hiz = h; Z.t = Math.min(Z.son, Z.t + dt * hiz); if (Z.t >= Z.son) Z.bitti = true; return Z.t; }, kur(b, s) { Z.bas = Z.t = b; Z.son = s; Z.bitti = false; },
    basla() { Z.basladi = true; Z.durdu = false; }, duraklat(v = !Z.durdu) { if (!Z.bitti) Z.durdu = v; },
    agirCekim(v = !Z.agir) { Z.agir = v; },
    yenidenIzle() { Z.t = Z.bas; Z.bitti = false; Z.basladi = true; Z.durdu = false; hiz = Z.agir ? agirHiz : 1; } };
  return Z;
}

const el = (ad, sinif, yazi, ozellik = {}) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; for (const [k, v] of Object.entries(ozellik)) e.setAttribute(k, v); return e; };
const dugme = (yazi, is, sinif = '') => { const d = el('button', 'dg ' + sinif, yazi, { type: 'button' }); d.addEventListener('click', is); return d; };
const saatYaz = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

export function ekranKur(kok, { zaman: Z, takimlar: T, skor = [0, 0], goller = [], dakikaSn = 0, kadraj = 'a', kadrajDegis, ses = null, sesDegis }) {
  let acik = 0, soruAcik = false, ayarAcik = false, yuklu = false, B = null, son = {}, tut = false;  
   
  const kutu = el('div', 'skor'), sKap = el('button', 'skor-ic', null, { type: 'button', 'aria-expanded': 'false' }), sSaat = el('span', 'saat'), sE = el('b', 'gol'), sR = el('b', 'gol');
  const ad = (t) => { const a = el('span', 'ad', t.ad), r = el('i', 'renk'); r.style.background = t.renk; return [r, a]; }, [rE, aE] = ad(T.e), [rR, aR] = ad(T.r);
  sKap.append(sSaat, aE, sE, el('span', 'cizgi', '-'), sR, aR); aE.append(rE); aR.append(rR); kutu.append(sKap);
   
  const alt = el('div', 'alt gizli'), dDur = dugme('Duraklat', () => { Z.duraklat(); goster(); }), dAgir = dugme('Ağır çekim', () => { Z.agirCekim(); goster(); }, 'ikili'), dYeni = dugme('Yeniden izle', () => { Z.yenidenIzle(); gizle(); }); alt.append(dDur, dAgir, dYeni);
  const soruK = el('div', 'soru', null, { role: 'dialog', hidden: '' }), ayar = el('div', 'ayar', null, { hidden: '' });
   
  const yuk = el('div', 'yukleme', null, { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Maç yükleniyor' }), yBas = el('p', 'yk-mac'), yCiz = el('div', 'yk-yol'), yDol = el('i'), ySoz = el('p', 'yk-soz', 'Stat hazırlanıyor');
  yBas.append(T.e.ad, el('span', null, '-'), T.r.ad); yCiz.append(yDol); yuk.append(yBas, yCiz, ySoz);
  const ipucu = el('p', 'ipucu', 'Telefonu yan çevir', { hidden: '' });
  kok.append(kutu, alt, soruK, ayar, ipucu, yuk);

  const yaz = (k, e, v) => { if (son[k] !== v) { son[k] = v; e.textContent = v; } };
  const goster = () => { if (!yuklu || soruAcik) return; acik = performance.now() + 3500; duzen(); };
  const gizle = () => { acik = 0; duzen(); };
  function duzen() {    
    const bt = Z.bitti && !Z.macSuruyor  , v = yuklu && !soruAcik && !ayarAcik && (bt || (Z.durdu && Z.basladi) || performance.now() < acik), a = [v, bt, Z.durdu, Z.agir].join(); if (son.duzen === a) return; son.duzen = a;
    alt.classList.toggle('gizli', !v); alt.inert = !v; dDur.hidden = dAgir.hidden = bt; dYeni.classList.toggle('ana', bt); dYeni.hidden = !!Z.gomulu;   dDur.textContent = Z.durdu ? 'Devam et' : 'Duraklat'; dDur.classList.toggle('ana', Z.durdu && !bt); dAgir.setAttribute('aria-pressed', Z.agir);
  }
   
  function ayarDoldur() {
    ayar.replaceChildren(); const satir = (b, S) => { const g = el('div', 'secim', null, { role: 'group', 'aria-label': b }); for (const [y, secili, is] of S) { const d = dugme(y, () => { is(); ayarKapat(); }); d.setAttribute('aria-pressed', secili); g.append(d); } ayar.append(el('p', null, b), g); };
    if (dikEkran()) satir('Görüntü', [['Dik', kadraj === 'a', () => sec('a')], ['Yan', kadraj === 'b', () => sec('b')]]);
    if (sesDegis) satir('Ses', [['Açık', !!ses, () => sesDegis(ses = true)], ['Kapalı', !ses, () => sesDegis(ses = false)]]);
    return ayar.childElementCount > 0;
  }
  const ayarKapat = () => { ayarAcik = false; ayar.hidden = true; sKap.setAttribute('aria-expanded', 'false'); duzen(); };
  const dikEkran = () => innerHeight > innerWidth, sec = (k) => { kadraj = k; olc(); kadrajDegis?.(k); };
  sKap.addEventListener('click', () => { if (ayarAcik) return ayarKapat(); if (soruAcik || !ayarDoldur()) return goster(); ayarAcik = true; ayar.hidden = false; sKap.setAttribute('aria-expanded', 'true'); duzen(); });

  let ipZ = 0;
  function olc() {    
    const k = kadrajSec(innerWidth, innerHeight, kadraj); B = { W: k.W, H: k.H, kadraj: k.ad }; kok.style.width = k.W + 'px'; kok.style.height = k.H + 'px'; kok.classList.toggle('don', k.dondur); kok.classList.toggle('dar', k.W < 600); kok.classList.toggle('alcak', k.H < 500);
    clearTimeout(ipZ); ipucu.hidden = !(k.dondur && yuklu); if (!ipucu.hidden) ipZ = setTimeout(() => { ipucu.hidden = true; }, 3000); return B;
  }
  olc(); addEventListener('resize', () => { olc(); kadrajDegis?.(kadraj); });

  kok.addEventListener('pointerdown', (o) => { if (o.target.closest('button,.ayar,.soru')) return goster(); if (ayarAcik) return ayarKapat(); if (acik > performance.now() && !Z.durdu && !Z.bitti) gizle(); else goster(); });
  kok.addEventListener('pointermove', (o) => { if (o.pointerType === 'mouse' && Math.abs(o.movementX) + Math.abs(o.movementY) > 2) goster(); });
  addEventListener('keydown', (o) => { if (!yuklu || soruAcik || o.ctrlKey || o.metaKey || o.altKey) return; if (o.key === 'Escape' && ayarAcik) return ayarKapat(); if (o.key === 'Tab') return goster(); if (o.target.closest?.('button')) return; if (o.key === ' ') { o.preventDefault(); Z.duraklat(); goster(); } else if ((o.key === 'r' || o.key === 'R') && !Z.gomulu) { Z.yenidenIzle(); gizle(); } });

  const API = { boy: () => B, parca(v) { tut = !!v.tut; skor = v.skor; goller = v.goller; dakikaSn = v.dakikaSn; }, saat: () => dakikaSn + (tut ? 0 : Z.t - Z.bas), kadrajYaz: sec,
    yukle(o, soz) { const y = Math.round(Math.min(Math.max(o, 0), 1) * 100); yDol.style.transform = `scaleX(${y / 100})`; yuk.setAttribute('aria-valuenow', y); if (soz) yaz('soz', ySoz, soz); },
    hata(soz) { yuk.hidden = false; yuk.classList.remove('bitti'); yuk.classList.add('hatali'); ySoz.textContent = soz; if (!yuk.querySelector('button')) yuk.append(dugme('Yeniden dene', () => location.reload(), 'ana')); },
    hazir: () => new Promise((tamam) => { API.yukle(1); API.kare(); yuk.classList.add('bitti'); setTimeout(() => { yuk.hidden = true; yuklu = true; olc(); duzen(); tamam(); }, 260); }),
    kare() {
      let e = skor[0], r = skor[1]; for (const g of goller) if (Z.t >= g.t + .9) g.taraf === 'e' ? e++ : r++;
      yaz('saat', sSaat, saatYaz(API.saat())); const k = e + ' ' + r; if (son.sk !== k) { const geri = son.sk == null || e + r < son.top; son.sk = k; son.top = e + r; sE.classList.toggle('yeni', !geri && +sE.textContent !== e); sR.classList.toggle('yeni', !geri && +sR.textContent !== r); sE.textContent = e; sR.textContent = r; sKap.setAttribute('aria-label', `${T.e.ad} ${e}, ${T.r.ad} ${r}`); }
      duzen(); },
    soru(metin, secenekler) { return new Promise((tamam) => { API.soruKapat(); soruAcik = true; ayarKapat(); const g = el('div', 'soru-dg'); secenekler.forEach((s, i) => g.append(dugme(s, () => { API.soruKapat(); tamam(i); }, i ? '' : 'ana'))); soruK.replaceChildren(el('p', null, metin), g); soruK.setAttribute('aria-label', metin); soruK.hidden = false; duzen(); }); },
    soruKapat() { soruAcik = false; soruK.hidden = true; son.duzen = null; duzen(); } };
  API.kare(); return API;
}
