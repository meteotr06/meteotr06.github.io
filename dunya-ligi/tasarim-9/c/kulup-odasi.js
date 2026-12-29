

const L1 = (v) => String(v).replace('.', ',');
 
export const tamPara = (v, isaretli) => { const C = globalThis.C; if (C && C.paraRakam && C.paraRakam()) { const r = Math.round(Math.abs(v) * 1e6); return (v < 0 && r ? '−' : isaretli && r ? '+' : '') + r.toLocaleString('tr-TR') + '\u00a0₺'; } const n = Math.round(Math.abs(v) * 1000) / 1000, t = `${n < 1 ? L1(Math.round(n * 1000)) + '\u00a0bin' : L1(n) + '\u00a0milyon'}\u00a0₺`; return (v < 0 && n ? '−' : isaretli && n ? '+' : '') + (n ? t : '0\u00a0₺'); };

 
export function odaVerisi(lig, kur, ar, kupa) {
  const kopya = { ...lig, basarimDefteri: { ben: { ...((lig.basarimDefteri || {}).ben || {}) } } }; ar.BS.basarimlariDenetle(kopya, 'ben', kur);
  const d = kopya.basarimDefteri.ben, L = ar.BS.BASARIMLAR.map((b) => ({ kod: b.kod, ad: b.ad, aciklama: b.aciklama, al: d[b.kod] || null }));
  return { sezon: lig.sezon || '', hafta: Number(lig.oynananHafta) || 0, haftaSay: (lig.fikstur || []).length, kasa: ar.KD.kasaAkisi(lig, 'ben'), kupa: kupa || null, dolap: ar.KT.kupaDolabi(lig, 'ben').slice().reverse(), tarih: ar.KT.kulupTarihi(lig, 'ben'),
    basarim: { alinan: L.filter((x) => x.al).sort((a, b) => (a.al.sezon === b.al.sezon ? b.al.hafta - a.al.hafta : String(a.al.sezon) < String(b.al.sezon) ? 1 : -1)), kalan: L.filter((x) => !x.al), hepsi: L.length }, defter: d };
}

export async function kur(M) {
  const C = window.C, k = C.kacis, D = M._ic.DAMGA, [KD, KT, BS] = await Promise.all(['kasa-dokumu', 'kulup-tarihi', 'basarimlar'].map((x) => import(`../../js/${x}.js?v=${D}`))), ar = { KD, KT, BS };
  if (!document.getElementById('ko-css')) { const l = document.createElement('link'); l.id = 'ko-css'; l.rel = 'stylesheet'; l.href = new URL(`./kulup-odasi.css?v=${D}`, import.meta.url).href; document.head.appendChild(l); }
  const BOLUM = [['kasa', 'Kasa'], ['kupa', 'Kupa'], ['tarih', 'Tarih'], ['basarim', 'Başarım']], SON = { G: 'Galibiyet', B: 'Beraberlik', M: 'Yenilgi' };
  let kutu = null, sec = 'kasa', acik = 0, hepsi = false, donus = null;
  const kalemler = (K) => `<dl class="tr-ozet">${K.map(([, ad, v]) => `<div><dt>${ad}</dt><dd${v < 0 ? '' : ' class="iyi-yazi"'}>${tamPara(v, true)}</dd></div>`).join('')}</dl>`;

   
  const cizgi = (A) => {
    const Y = [A.acilis, ...A.haftalar.map((h) => h.sonra)]; if (A.acilis == null || Y.length < 4) return ''; if (A.sonrasi.length) Y.push(A.simdi); const a = Math.min(0, ...Y), b = Math.max(...Y), u = b - a || 1, X = (i) => (i / (Y.length - 1) * 316 + 2).toFixed(1), Z = (y) => (74 - (y - a) / u * 66).toFixed(1), P = Y.map((y, i) => `${X(i)},${Z(y)}`);
    return `<figure class="ko-cizgi"><svg viewBox="0 0 320 80" role="img" aria-label="Kasa sezon başında ${tamPara(A.acilis)}, bugün ${tamPara(A.simdi)}"><polygon points="${X(0)},${Z(a)} ${P.join(' ')} ${X(Y.length - 1)},${Z(a)}"/><polyline points="${P.join(' ')}"/><circle cx="${X(Y.length - 1)}" cy="${Z(Y[Y.length - 1])}" r="4"/></svg><figcaption><span>sezon başı</span><span>bugün</span></figcaption></figure>`;
  };
   
  const girdi = (K) => { const g = K.reduce((t, x) => t + Math.max(0, x[2]), 0), c = -K.reduce((t, x) => t + Math.min(0, x[2]), 0), m = Math.max(g, c) || 1, b = (ad, v, s) => `<div class="ko-gc ${s}"><span>${ad}</span><b>${tamPara(v)}</b><i style="transform:scaleX(${(v / m).toFixed(3)})"></i></div>`; return K.length ? `<div class="ko-gcler">${b('Giren', g, 'gir')}${b('Çıkan', c, 'cik')}</div>` : ''; };

  function kasa(v) {
    const A = v.kasa; if (!A) return `<p class="ko-bos">Bu sezonun hafta hafta kasa kaydı eksik; döküm yazılamıyor. Kasan ${tamPara(M.pazar.kasa())}.</p>`;
    if (!A.haftalar.length && !A.sonrasi.length) return `<p class="ko-rakam"><b>${tamPara(A.simdi)}</b><span class="e13 ince">kasa</span></p><p class="ko-bos">İlk maçtan sonra gelir ve gider burada hafta hafta yazılır.</p>`;
    const H = A.haftalar.slice().reverse(), G = hepsi ? H : H.slice(0, 6);
    return `<div class="ko-rakam"><b>${tamPara(A.simdi)}</b><span class="e13 ince">${A.acilis == null ? 'kasa' : `sezona ${tamPara(A.acilis)} ile başladın`}</span></div>${cizgi(A)}
      <section><h3 class="etiket">Bu sezon</h3>${girdi(A.toplam)}${kalemler(A.toplam)}<div class="ko-toplam"><span>Kasadaki değişim</span><b>${tamPara(A.degisim, true)}</b></div></section>
      ${A.sonrasi.length && H.length ? `<section><h3 class="etiket">Son maçtan beri</h3>${kalemler(A.sonrasi)}</section>` : ''}
      ${H.length ? `<section><h3 class="etiket">Hafta hafta</h3><div class="cizgili">${G.map((h) => `<div><button class="satir dokunur" type="button" data-ko="hafta" data-v="${h.hafta}" aria-expanded="${acik === h.hafta}"><span class="cip ${h.sonuc}" aria-label="${SON[h.sonuc] || ''}">${h.sonuc}</span><span class="satir-orta"><span class="satir-ad">${h.hafta}. hafta</span><span class="satir-alt e13">kasa ${tamPara(h.sonra)}</span></span><b class="ko-sayi${h.degisim < 0 ? '' : ' iyi-yazi'}">${tamPara(h.degisim, true)}</b></button>${acik === h.hafta ? kalemler(h.kalem) : ''}</div>`).join('')}</div>${H.length > G.length ? `<button class="tr-ikincil" type="button" data-ko="hepsi">Bütün haftaları göster</button>` : ''}</section>` : ''}`;
  }
   
  function kupaYolu(v) {
    if (!v.hafta || v.hafta >= v.haftaSay) return ''; const n = M.K.length >= 8 ? 8 : 4, S = M.K.map((_, i) => i).sort((a, b) => M.siraNo(a) - M.siraNo(b)), s = M.siraNo(M.S.biz), p = (i) => M.S.tablo[i].p, son = S[n - 1], f = p(son) - p(M.S.biz);
    const kim = s === n ? `${n}. sıradasın${S[n] === undefined ? '' : `, hemen arkanda ${k(M.K[S[n]].ad)}`}` : `${s}. sıradasın, ${n}. sırada ${k(M.K[son].ad)}`;
    return `<section><h3 class="etiket">Bugün bitseydi</h3><div class="ko-rakam"><b>${s <= n ? 'Kupadasın' : f > 0 ? `${f} puan eksik` : 'Averajla dışarıda'}</b><span class="e13 ince">${kim}</span></div><ol class="ko-kl">${[...S.slice(0, n), ...(s > n ? [M.S.biz] : [])].map((i) => `<li class="${i === M.S.biz ? 'biz' : ''}${s > n && i === M.S.biz ? ' ayri' : ''}"><span class="ko-ks">${M.siraNo(i)}</span><img src="${C.arma(i)}" alt=""><b>${k(M.K[i].ad)}</b><span>${p(i)} puan</span></li>`).join('')}</ol></section>`;
  }
  function kupa(v) {
    const Q = v.kupa; if (!Q) return `<p class="ko-bos">Kupa kurası lig bitince çekilir. Ligi ilk ${M.K.length >= 8 ? 'sekizde' : 'dörtte'} bitiren kulüpler oynar.${v.haftaSay > v.hafta ? ` Lig ${v.haftaSay - v.hafta} hafta sonra bitiyor.` : ''}</p>${kupaYolu(v)}`;
    const tk = (i, gol, gecti, bitti) => `<span class="ko-tk${bitti && !gecti ? ' giden' : ''}${i === M.S.biz ? ' biz' : ''}"><img src="${C.arma(i)}" alt=""><span>${k(M.K[i].ad)}</span><b>${gol}</b></span>`;
    return `${Q.bitti && Q.sampiyon != null ? `<div class="ko-rakam"><b>${k(M.K[Q.sampiyon].ad)}</b><span class="e13 ince">kupanın sahibi</span></div>` : ''}${Q.turlar.slice().reverse().map((t) => `<section><h3 class="etiket">${k(t.ad)}</h3><div class="ko-tur">${t.maclar.map((m) => { const s = m.s, b = !!s, u = (s && s.uzatma) || { ev: 0, dep: 0 };  
      return `<div class="ko-mac">${tk(m.ev, b ? s.evGol + u.ev : '', m.gecen === m.ev, b)}${tk(m.dep, b ? s.depGol + u.dep : '', m.gecen === m.dep, b)}<small class="e13 ince">${!b ? 'Oynanacak' : s.penalti ? `Penaltılarla ${s.penalti.ev}–${s.penalti.dep}` : s.uzatma ? 'Uzatmada' : ''}</small></div>`; }).join('')}</div></section>`).join('')}`;
  }
  const SIMGE = { sampiyonluk: 'Lig', kupa: 'Kupa', golKrali: 'Gol', asistKrali: 'Asist' };
  function buSezon(v) { const t = M.S.tablo[M.S.biz], F = Object.keys(M.S.sonuclar || {}).map((h) => { const r = M.S.sonuclar[h].find((x) => x.ev === M.S.biz || x.dep === M.S.biz); return r && (r.ev === M.S.biz ? { b: r.eg, r: r.dg, kim: r.dep, h: +h } : { b: r.dg, r: r.eg, kim: r.ev, h: +h }); }).filter((m) => m && m.b > m.r).sort((a, b) => b.b - b.r - (a.b - a.r) || b.b - a.b || a.h - b.h)[0];   return v.hafta ? `<section><h3 class="etiket">Bu sezon, şimdilik</h3><div class="cizgili"><div class="satir ko-sezon"><b class="ko-sira">${M.siraNo(M.S.biz)}.</b><span class="satir-orta"><span class="satir-ad">${k(v.sezon)} · ${t.p} puan</span><span class="satir-alt e13">${v.hafta} maç · gol ${t.a}–${t.y}</span></span></div></div></section>${F ? `<section><h3 class="etiket">En farklı galibiyetin</h3><div class="ko-rakam"><b>${F.b}–${F.r}</b><span class="e13 ince">${k(M.K[F.kim].ad)}, ${F.h}. hafta</span></div></section>` : ''}` : ''; }
  function tarih(v) {
    const T = v.tarih, S = T.satirlar.slice().reverse(), r = T.rekorlar, g = r.enBuyukGalibiyet; if (!S.length) return `<p class="ko-bos">Kulübün ilk sezonu. ${v.haftaSay && v.hafta >= v.haftaSay ? 'Yeni sezona geçince' : 'Sezon bitince'} sıran, puanın ve kazandığın kupalar buraya yazılır.</p>${buSezon(v)}`;
    return `<section><h3 class="etiket">Kupa dolabı</h3>${v.dolap.length ? `<div class="cizgili">${v.dolap.map((x) => `<div class="satir"><span class="ko-tur-ad e13">${SIMGE[x.tur] || ''}</span><span class="satir-orta"><span class="satir-ad">${k(x.metin.replace(`${x.sezon} `, '').replace(/^./, (h) => h.toLocaleUpperCase('tr-TR')))}</span><span class="satir-alt e13">${k(x.sezon)}</span></span></div>`).join('')}</div>` : '<p class="ko-bos">Henüz kupa yok.</p>'}</section>
      <section><h3 class="etiket">Sezonlar</h3><div class="cizgili">${S.map((s) => `<div class="satir ko-sezon"><b class="ko-sira">${s.sira}.</b><span class="satir-orta"><span class="satir-ad">${k(s.sezon)} · ${s.P} puan</span><span class="satir-alt e13">${s.G} galibiyet, ${s.B} beraberlik, ${s.M} yenilgi · gol ${s.A}–${s.Y}</span>${s.muze.map((m) => `<span class="satir-alt e13">${k(C.yazi(m.metin || ''))}</span>`).join('')}</span></div>`).join('')}</div></section>
      <section><h3 class="etiket">Rekorlar</h3><dl class="tr-ozet">${r.enIyiSira ? `<div><dt>En iyi derece</dt><dd>${r.enIyiSira}. sıra</dd></div>` : ''}${g ? `<div><dt>En farklı galibiyet</dt><dd>${g.atilan}–${g.yenilen} ${k(g.rakip)}</dd></div>` : ''}${r.enUzunGalibiyetSerisi > 1 ? `<div><dt>Üst üste galibiyet</dt><dd>${r.enUzunGalibiyetSerisi} maç</dd></div>` : ''}</dl></section>`;
  }
  function basarim(v) {
    const B = v.basarim, sat = (x) => `<div class="satir"><span class="ko-nok${x.al ? ' var' : ''}" aria-hidden="true">${x.al ? C.simge.yildiz : ''}</span><span class="satir-orta"><span class="satir-ad">${k(x.ad.replace(/'/g, '’'))}</span><span class="satir-alt e13">${k(x.aciklama.replace(/'/g, '’'))}</span>${x.al ? ` <span class="satir-alt e13 ko-ne">${k(x.al.sezon || '')} · ${x.al.hafta}. hafta</span>` : ''}</span></div>`;
    return `<div class="ko-rakam"><b>${B.alinan.length}/${B.hepsi}</b><span class="e13 ince">başarım kazandın</span><i class="ko-dolu"><em style="transform:scaleX(${(B.alinan.length / B.hepsi).toFixed(3)})"></em></i></div>${B.alinan.length ? `<section><h3 class="etiket">${B.alinan.length > 3 && !hepsi ? 'Son kazandıkların' : 'Kazandıkların'}</h3><div class="cizgili">${B.alinan.slice(0, hepsi ? 99 : 3).map(sat).join('')}</div></section>` : ''}${B.kalan.length ? `<section><h3 class="etiket">Seni bekleyenler</h3><div class="cizgili">${B.kalan.slice(0, hepsi ? 99 : 4).map(sat).join('')}</div></section>` : ''}${hepsi || B.hepsi <= 7 ? '' : `<button class="tr-ikincil" type="button" data-ko="hepsi">${B.hepsi} başarımın hepsi</button>`}`;
  }
  const CIZ = { kasa, kupa, tarih, basarim }, veri = () => odaVerisi(M._ic.lig(), M._ic.kur, ar, M.kupaGorunum ? M.kupaGorunum() : null);
   
  const isle = () => { const lig = M._ic.lig(); if (!lig || M.S.asama === 'canli') return []; return BS.basarimlariDenetle(lig, 'ben', M._ic.kur); };
  const kapat = () => { const e = kutu; kutu = null; if (e) { e.classList.remove('acik'); setTimeout(() => e.remove(), 260); } if (donus && donus.isConnected) donus.focus({ preventScroll: true }); };
  function ciz(basa) {
    const eski = kutu.querySelector('.k-kart'), y = eski && !basa ? eski.scrollTop : 0, v = veri();
    kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart ko-kart" role="dialog" aria-modal="true" aria-label="Kulüp odası"><div class="k-kart-bas"><img class="ko-arma" src="${C.arma(M.S.biz)}" alt=""><span class="satir-orta"><span class="k-kart-ad">Kulüp odası</span><span class="e13 ince">${k(M.K[M.S.biz].ad)} · ${k(v.sezon)}</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
      <div class="lg-sec ko-dilim" role="group" aria-label="Bölüm">${BOLUM.map(([a, b]) => `<button type="button" data-ko="bolum" data-v="${a}" aria-pressed="${sec === a}">${b}</button>`).join('')}</div><div class="ko-ic" data-b="${sec}">${CIZ[sec](v)}</div></div>`;
    const kr = kutu.querySelector('.k-kart'); if (eski) { kr.style.transition = 'none'; kr.scrollTop = y; }
  }
  function ac(b) {
    sec = CIZ[b] ? b : 'kasa'; acik = 0; hepsi = false; donus = document.activeElement; isle(); document.querySelectorAll('.k-kart-kutu.ki-kutu').forEach((e) => e.remove());
    kutu = document.createElement('div'); kutu.className = 'k-kart-kutu ki-kutu'; ciz(true); document.body.appendChild(kutu); kutu.getBoundingClientRect(); kutu.classList.add('acik'); kutu.querySelector('.k-kapat').focus({ preventScroll: true }); if (C.temizle) C.temizle(() => { if (kutu) kapat(); });
    kutu.addEventListener('click', (e) => { if (e.target.closest('[data-kapat]')) { kapat(); return; } const x = e.target.closest('[data-ko]'); if (!x) return; const v = x.dataset.v, is = x.dataset.ko;
      if (is === 'bolum') { if (sec === v) return; sec = v; hepsi = false; acik = 0; ciz(true); kutu.querySelector('.ko-ic').classList.add('gel'); } else if (is === 'hafta') { acik = acik === +v ? 0 : +v; ciz(); } else { hepsi = true; ciz(); } const y = kutu.querySelector(is === 'hepsi' ? '.ko-kart' : `[data-ko="${is}"][data-v="${v}"]`); if (y && y.focus) y.focus({ preventScroll: true }); });
    kutu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } });
  }
  C.kulupOdasi = { ac, kapat, veri, isle };
}
