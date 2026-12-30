

import * as M from '../motor.js?v=210180800431376';

const tr1 = (x) => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const tr2 = (x) => (globalThis.C && globalThis.C.fmt ? globalThis.C.fmt(x, 2) : x.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));  
const isr = (x) => `${x > 0 ? '+' : '−'}${tr1(Math.abs(x))}`;
const yuv = (x) => Math.round(x * 10) / 10;
const BEN = 'ben';
const YER = { KL: 'kaleci', SLB: 'sol bek', STP: 'stoper', SGB: 'sağ bek', DOS: 'defansif orta saha', OS: 'orta saha', OOS: 'ofansif orta saha', SLK: 'sol kanat', SGK: 'sağ kanat', SNT: 'santrfor' };

 
let nedenler = null, nedenSoz = null;
export const nedenAc = () => nedenSoz || (nedenSoz = import(`../../js/mac-neden.js?v=${M._ic.DAMGA}`).then((x) => { nedenler = x.macNedenleri; }).catch((e) => { nedenSoz = null; console.warn('maç nedeni okunamadı:', e); }));



export function nedenSec(mac, sut) {
  const n = nedenler && mac && sut ? nedenler(mac, BEN) : null; if (!n || n.olculemedi || n.sans == null) return null;
  const ev = mac.ev === BEN, i = mac.istatistik, g = (a) => Number(i[(ev ? 'ev' : 'dep') + a]), r = (a) => Number(i[(ev ? 'dep' : 'ev') + a]);
  const f = ev ? mac.evGol - mac.depGol : mac.depGol - mac.evGol, guc = g('GucBeklenen') - r('GucBeklenen');
  const kartli = Number.isFinite(g('BeklenenKart')) && (mac.olaylar || []).some((o) => o && o.tur === 'kirmizi'), kart = kartli ? g('BeklenenKart') - r('BeklenenKart') - g('Beklenen') + r('Beklenen') : 0;
  const bek = sut, pay = { guc, gun: bek[0] - bek[1] - guc - kart, kart, sans: f - (bek[0] - bek[1]) };
  const yon = f > 0 ? 1 : f < 0 ? -1 : n.ustunluk === 'biz' ? -1 : n.ustunluk === 'rakip' ? 1 : 0;
  if (!yon) return { tur: 'denk', pay, f, bek };
   
  const L = Object.entries(pay).filter(([k, x]) => x * yon >= .25 && (k !== 'guc' || (f && n.ustunluk === (yon > 0 ? 'biz' : 'rakip')))).sort((a, b) => b[1] * yon - a[1] * yon);
  if (!L.length) return null; const tur = L[0][0], K = tur === 'kart' ? (mac.olaylar || []).find((o) => o.tur === 'kirmizi' && (o.takim === BEN) === (yon < 0)) : null; if (tur === 'kart' && !K) return null;
  return { tur, yon, pay, f, bek, ustunluk: n.ustunluk, dk: K ? K.dakika : null };
}
const nedenYazi = (n) => {
  if (n.tur === 'denk') { const d = n.bek[0] - n.bek[1]; return Math.abs(d) < .5 ? 'Maç öncesinde güçler denkti' : d > 0 ? 'Daha iyi fırsatlar senindi; bitiricilik ve şans rakipten yanaydı' : 'Daha iyi fırsatlar rakibindi; bitiricilik ve şans senden yanaydı'; }  
  const s = { guc: ['Maça favori çıktın', 'Rakip maça favori çıktı'], gun: ['Takımın gününde oynadı', 'Takımın gününde değildi'], kart: [`Rakip ${n.dk}. dakikada kırmızı kart gördü`, `${n.dk}. dakikada kırmızı kart gördün`], sans: ['Bitiricilik ve şans senden yanaydı', 'Bitiricilik ve şans rakipten yanaydı'] }[n.tur][n.yon > 0 ? 0 : 1];
  return n.f ? s : `${n.yon > 0 ? 'Rakip' : 'Sen'} favoriydi${n.yon > 0 ? '' : 'n'}; ${s.charAt(0).toLocaleLowerCase('tr-TR')}${s.slice(1)}`;
};

 
export function hamleSec(n) {
  const S = M.S, tb = (p) => Number(p.reyting) || 0, xi = M.bizXI();
  if (S.elle) { const s = M.guc(xi, tb), y = M.guc(M.ilk11(S.biz, S.takt.diz, tb), tb); if (yuv(y) - yuv(s) >= .5) return { tur: 'onbir', once: yuv(s), sonra: yuv(y), yazi: `Kadro’da daha güçlü bir 11 kurabilirsin: güç ${tr1(yuv(s))} yerine ${tr1(yuv(y))}.`, git: 'kadro.html' }; }
  if (n && n.f < 0 && n.tur === 'guc' && M.pazar.donem().acik) { const z = xi.filter((s) => s.p).map((s) => ({ slot: s.slot, g: tb(s.p) * s.k })).sort((a, b) => a.g - b.g)[0]; if (z) return { tur: 'zayif', slot: z.slot, guc: Math.round(z.g), yazi: `En zayıf yerin ${YER[z.slot] || z.slot}, gücü ${Math.round(z.g)}. Transfer’de daha iyisini ara.`, git: 'transfer.html' }; }
  return null;
}

 
export function enCokDegisen() {
  const S = M.S, x = S.onceki; if (S.asama !== 'bitti' || !x || x.h !== S.hafta + 1) return null;
  const L = M.K[S.biz].kadro.filter((p) => x.o[p.id]).map((p) => { const d = M.dokum(p), e = x.o[p.id], form = yuv(d.form) - e[2], moral = yuv(d.moral) - e[3], guc = yuv(d.taban) - e[1]; return { id: p.id, ad: p.ad, form: yuv(form), moral: yuv(moral), guc: yuv(guc), v: yuv(form + moral + guc) }; });
  const y = L.sort((a, b) => Math.abs(b.v) - Math.abs(a.v) || (a.id < b.id ? -1 : 1))[0]; return y && Math.abs(y.v) >= .3 ? y : null;
}

 
export function siradakiYazi() {
  const S = M.S, n = M.siradaki(); if (!n) return { ad: 'Sezonun özetini gör', alt: M.kupaGorunum()?.bitti ? 'Lig ve kupa bitti' : 'Lig bitti' };
  const ad = M.K[n.rakip].ad; if (n.kupa) return { ad: `Sıradaki: ${ad}, kupada`, alt: `${n.kupa} · kazanan ${n.kupa === 'Final' ? 'kupayı alır' : 'tur atlar'}`, n };
  const f = S.tablo[n.rakip].p - S.tablo[S.biz].p;
  return { ad: `Sıradaki: ${ad}`, alt: `${n.ic ? 'İç saha' : 'Dış saha'} · ${f > 0 ? `senden ${f} puan önde` : f < 0 ? `senden ${-f} puan geride` : 'seninle aynı puanda'}`, n, fark: f };
}

 
const AN = new Set(['gol', 'kirmizi', 'penkacti']);
const ozet = (c) => ({ sz: M.S.sezonNo || 0, h: c.h, ev: c.ev, dep: c.dep, ist: M.istatAn(c, c.dak.length - 1), puan: (c.puan || []).map((x) => [x.id, x.ki === c.dep ? 1 : 0, x.v, x.gol || 0, x.asist || 0, x.ad || '']),
  ol: c.ol.filter((o) => AN.has(o.tip)).map((o) => ({ dk: c.dak[o.t], s: o.s, tip: o.tip, ad: o.ad, id: o.id || undefined, asist: o.asist || undefined, pen: o.pen ? 1 : undefined, cins: o.cins || undefined, sk: o.sk || undefined })) });
const bitenMac = () => { const S = M.S; return S.asama === 'bitti' && S.canli && S.canli.bitti ? S.canli : null; };
 
export function macOzeti() {
  const S = M.S, c = bitenMac(), x = S.onceki, m = S.sonMac; if (c) { const r = ozet(c); if (x && x.h === S.hafta + 1) x.son = r; return r; }
  const r = x && x.son; return r && r.ist && m && r.sz === (S.sezonNo || 0) && r.ev === m.ev && r.dep === m.dep && r.h === m.hafta ? r : null;
}

 
export function macSonuVeri() {
  const S = M.S, biz = S.biz, c = bitenMac(), sm = S.sonMac, r = macOzeti(); if (!c && !sm) return null;
  const ev = c ? c.ev : sm.ev, dep = c ? c.dep : sm.dep, kup = sm && sm.etiket && (!c || c.kupa) ? sm : null;  
  const sk = kup ? kup.skor : c ? M.skorAn(c, c.dak.length - 1) : sm.skor, bizEv = ev === biz, [a, b] = bizEv ? sk : [sk[1], sk[0]], final = !!kup && / · Final( |$)/.test(kup.etiket);
  const sonuc = kup ? (kup.sonuc === 'G' ? (final ? 'Kupa senin' : 'Tur atladın') : final ? 'Finali kaybettin' : 'Elendin') : a > b ? 'Galibiyet' : a === b ? 'Beraberlik' : 'Mağlubiyet';
  const v = { c, r, sm, kup, ev, dep, sk, bizEv, a, b, sonuc, final, sira: null, tur: null, oyuncu: null, neden: null, hamle: null, dugme: S.asama === 'bitti' ? siradakiYazi() : null };
  if (kup) {  
    const T = (M.kupaGorunum()?.turlar || []), i = T.map((t) => t.maclar.some((m) => m.s && (m.ev === biz || m.dep === biz))).lastIndexOf(true), m = i >= 0 ? T[i].maclar.find((q) => q.ev === biz || q.dep === biz) : null;
    if (m) { const s = m.s, cift = (x) => (x ? [x.ev, x.dep] : null);
      v.tur = { ad: T[i].ad, gecti: m.gecen === biz, doksan: [s.evGol, s.depGol], uzatma: cift(s.uzatma), penalti: cift(s.penalti), sonraki: T[i + 1] ? T[i + 1].ad : null }; }
    return v;
  }
  const o = S.oncekiSira ? S.oncekiSira.indexOf(biz) + 1 : 0, s = M.siraNo(biz), t = S.tablo[biz]; v.sira = { once: o || null, simdi: s, puan: t.p, mac: t.o, son: t.o >= M.HAFTA_SAYI };
  v.oyuncu = enCokDegisen();
  const mac = M._ic.lig().sonuclar.filter((m) => m.ev === BEN || m.dep === BEN).pop(); v.mac = mac; { const x = r && r.ist.xg; v.neden = nedenSec(mac, x && (bizEv ? [x[0], x[1]] : [x[1], x[0]])); v.kisa = nedenler && mac ? nedenler(mac, BEN, { oyuncuAd: (id) => (M.OYUNCU.get(id) || {}).ad }) : null; } if (S.asama === 'bitti') v.hamle = hamleSec(v.neden);
  return v;
}

 
export function satirlar(v) {
  const L = [];
  if (v.tur) {
    const t = v.tur, y = t.penalti ? `90 dakika ${t.doksan.join('–')}${t.uzatma ? `, uzatma ${t.uzatma.join('–')}` : ''}, penaltılar ${t.penalti.join('–')}` : t.uzatma ? `90 dakika ${t.doksan.join('–')}, uzatma ${t.uzatma.join('–')}` : '';
    L.push({ simge: 'yildiz', ad: t.gecti ? (t.sonraki ? `Kupada yeni tur: ${t.sonraki}` : 'Kupayı kazandın') : v.final ? 'Kupayı finalde kaybettin' : `Kupaya veda ettin: ${t.ad}`, alt: y || `Maç 90 dakikada bitti`, git: 'lig.html', renk: t.gecti ? 'iyi' : 'kotu' });
  }
  if (v.sira) {
    const { once: o, simdi: s, puan, mac, son } = v.sira;
    L.push({ simge: 'gazete', ad: son ? `Ligi ${s}. sırada bitirdin` : !o ? `İlk hafta bitti: ${s}. sıradasın` : s < o ? `${o}. sıradan ${s}. sıraya çıktın` : s > o ? `${o}. sıradan ${s}. sıraya indin` : `Yerin değişmedi: ${s}. sıradasın`, alt: `${mac} maçta ${puan} puan`, git: 'lig.html', renk: !o || s === o ? '' : s < o ? 'iyi' : 'kotu' });
  }
  if (v.oyuncu) { const y = v.oyuncu, P = [['form', y.form], ['moral', y.moral], ['gelişim', y.guc]].filter(([, x]) => x); L.push({ simge: 'yildiz', oyuncu: y.id, ad: `${soyad(y.ad)} ${y.v > 0 ? 'yükselişte' : 'düşüşte'}: güç ${isr(y.v)}`, alt: P.map(([a, x]) => `${a} ${isr(x)}`).join(' · '), git: 'kadro.html', renk: y.v > 0 ? 'iyi' : 'kotu' }); }
  const N = v.kisa && v.kisa.nedenler, h = v.hamle || (S0() && v.kisa && v.kisa.hamle ? { yazi: v.kisa.hamle.metin, git: v.kisa.hamle.yer === 'kadro' ? 'kadro.html' : null } : null);
  if (N && N.length) L.push({ simge: N[0].yon > 0 ? 'tik' : 'dikkat', ad: N[0].baslik, alt: [N[0].alt, ...N.slice(1).map((x) => `${x.baslik}.`), h ? h.yazi : ''].filter(Boolean).join(' '), git: h ? h.git : null, renk: '' });
  else if (v.neden && v.neden.tur === 'denk') { const n = v.neden; L.push({ simge: 'dikkat', ad: nedenYazi(n), alt: `Beklenen gol: sen ${tr2(n.bek[0])} · rakip ${tr2(n.bek[1])}${v.hamle ? `. ${v.hamle.yazi}` : ''}`, git: v.hamle ? v.hamle.git : null, renk: '' }); }
  else if (h) L.push({ simge: 'dikkat', ad: 'Bir hamlen var', alt: h.yazi, git: h.git, renk: '' });
  return L.slice(0, 3);
}
const S0 = () => M.S.asama === 'bitti';
const soyad = (ad) => (globalThis.C && globalThis.C.Soyad ? globalThis.C.Soyad(ad) : String(ad).split(' ').pop());

 
const CINS = { kontra: 'kontratak', korner: 'korner', penalti: 'penaltı', serbest: 'serbest vuruş' };
const kisa = (ki) => M.K[ki].kisa || M.K[ki].ad;
const kesme = (t) => String(t || '').replace(/'/g, '’');
export function goller(v) {
  const n = new Map(), ozel = (o) => (o.tip === 'kirmizi' ? 'kırmızı kart' : o.tip === 'penkacti' ? 'penaltıyı kaçırdı' : '');
  const say = (o) => { const a = o.id || o.ad; if (o.tip !== 'gol' || !a) return ''; const k = (n.get(a) || 0) + 1; n.set(a, k); return k > 1 ? `maçtaki ${k}. golü` : ''; };
  const C = window.C, kay = v.r ? v.r.ol : v.sm.olaylar || [], uz = v.tur && v.tur.uzatma ? v.tur.uzatma : [0, 0];
  const L = kay.filter((o) => AN.has(o.tip)).map((o) => ({ dk: kesme(v.r ? o.dk : o.lab), takim: o.s ? v.dep : v.ev, ad: o.ad, tip: o.tip, alt: ozel(o) || [say(o), o.asist ? `asist ${C.soyad(o.asist)}` : '', o.pen ? 'penaltı' : CINS[o.cins] || ''].filter(Boolean).join(' · '), sk: o.tip === 'gol' && o.sk ? `${o.sk[0]}–${o.sk[1]}` : '' }));
  uz.forEach((a, i) => { if (a) L.push({ dk: '', takim: i ? v.dep : v.ev, tip: 'gol', sk: '', ad: `${M.K[i ? v.dep : v.ev].ad} uzatmada ${a > 1 ? `${a} gol` : 'gol'} attı`, alt: a > 1 ? 'Gol atanların adı kayıtta yok' : 'Golü atanın adı kayıtta yok' }); });  
  return L;
}
 
function atanlar(v, G) {
  const C = window.C, L = [v.ev, v.dep].map((ki) => { const n = new Map(); for (const g of G) if (g.takim === ki && g.dk && g.tip !== 'penkacti') { const a = g.tip + '|' + g.ad; if (!n.has(a)) n.set(a, { ad: g.ad, tip: g.tip, dk: [] }); n.get(a).dk.push(g.dk + (/(^| )penaltı/.test(g.alt) && g.tip === 'gol' ? ' P' : '')); } return [...n.values()]; }), uz = v.tur && v.tur.uzatma ? v.tur.uzatma : [0, 0], KK = ' (kendi kalesine)';
  return L[0].length + L[1].length + uz[0] + uz[1] ? `<div class="ms-atan">${L.map((q, i) => `<ul>${q.map((x) => `<li>${x.tip === 'kirmizi' ? '<i class="kart-k" role="img" aria-label="kırmızı kart"></i>' : ''}<b>${C.kacis(C.soyad(x.ad.replace(KK, '')))}</b> <span>${C.kacis(x.dk.join(', '))}${x.ad.endsWith(KK) ? ', kendi kalesine' : ''}</span></li>`).join('')}${uz[i] ? `<li><span>uzatmada ${uz[i] > 1 ? `${uz[i]} gol` : 'gol'}</span></li>` : ''}</ul>`).join('')}</div>` : '';
}
function istatistik(v) {
  const C = window.C, { r, ev, dep } = v; if (!r) return '';
  const s = r.ist, R = C.ikiRenk(M.K[ev].renk, M.K[dep].renk).map((x) => C.renkCss(x)), T = s.top[0] + s.top[1], pay = T > 0 ? Math.round(s.top[0] / T * 100) : 0;
  const L = [T > 0 ? ['Topla oynama %', pay, 100 - pay, 0] : null, ['Şut', ...s.sut, 0], ['İsabetli şut', ...s.isabet, 0], ['Beklenen gol', ...s.xg, 2], ['Korner', ...s.korner, 0], ['Faul', ...s.faul, 0], ['Sarı kart', ...s.sari, 0], s.kirmizi[0] + s.kirmizi[1] ? ['Kırmızı kart', ...s.kirmizi, 0] : null].filter(Boolean);
  const cub = (a, b) => `<span class="kars-cubuk${a + b > 0 ? '' : ' bos'}" aria-hidden="true"><i style="width:${(a + b > 0 ? a / (a + b) * 100 : 50).toFixed(1)}%;background:${R[0]}"></i><i style="background:${R[1]}"></i></span>`;
  return `<section class="bolum mo-ist" aria-label="İstatistik"><div class="kars-bas"><span class="kars-takim"><img src="${C.arma(ev)}" alt=""><b>${C.kacis(kisa(ev))}</b></span><span class="etiket">İstatistik</span><span class="kars-takim sag"><b>${C.kacis(kisa(dep))}</b><img src="${C.arma(dep)}" alt=""></span></div>
    <div class="cizgili kars">${L.map(([ad, e, d, k]) => `<div class="kars-satir"><b class="kars-d">${C.fmt(e, k)}</b><span class="kars-ad">${ad}</span><b class="kars-d sag">${C.fmt(d, k)}</b>${cub(e, d)}</div>`).join('')}</div></section>`;
}
const puanL = (v) => (v.r ? v.r.puan.map(([id, s, puan, gol, asist, ad]) => ({ id, ki: s ? v.dep : v.ev, v: puan, gol, asist, ad })) : []);
function puanlar(v) {
  const C = window.C, { ev, dep } = v, P = puanL(v); if (!P.length) return '';
  const sut = (ki) => P.filter((x) => x.ki === ki).sort((a, b) => b.v - a.v).map((x) => { const p = M.OYUNCU.get(x.id), ek = [x.gol ? `${x.gol} gol` : '', x.asist ? `${x.asist} asist` : ''].filter(Boolean).join(' · '); return `<li><span><b>${C.kacis(C.soyad(p ? p.ad : x.ad || ''))}</b><small>${ek || C.kacis(p ? C.MEVKI[p.mevki] || '' : '')}</small></span><strong class="${x.v >= 7 ? 'iyi-yazi' : x.v < 6 ? 'uyari-yazi' : ''}">${tr1(x.v)}</strong></li>`; }).join('');
  return `<section class="bolum mo-puanlar ms-puan" id="ms-puan" aria-label="Oyuncu puanları" hidden><div class="bolum-bas"><span class="etiket">Oyuncu puanları</span><span class="etiket">10 üzerinden</span></div><div class="mo-iki">${[ev, dep].map((ki) => `<div><p class="mo-tk"><img src="${C.arma(ki)}" alt=""><b>${C.kacis(kisa(ki))}</b></p><ol>${sut(ki)}</ol></div>`).join('')}</div></section>`;
}
export async function macSonuCiz() {
  const C = window.C, S = M.S, k = document.getElementById('mac'), ust = document.querySelector('header'); C.vurguKur(M.K[S.biz].renk[0]);
  const bas = (sag) => { ust.className = 'ust mac-ust'; ust.innerHTML = `<a class="geri" href="merkez.html" aria-label="Merkeze dön">${C.simge.geri}</a><span class="ust-ad">Maç sonu</span><span class="etiket ust-sag">${C.kacis(sag)}</span>`; };
  await nedenAc(); const v = macSonuVeri(); if (C.rota && C.rota().ad !== 'mac') return;  
  if (!v) { bas(''); k.innerHTML = '<section class="bolum"><p class="ince">Henüz oynanmış maç yok.</p></section>'; C.anaKur('Merkeze dön', '', () => C.git('merkez.html')); C.hazir(); return; }
  bas(v.kup ? 'Kupa' : `${v.c ? v.c.h : v.sm.hafta}. hafta`);
  const G = goller(v), L = satirlar(v), { ev, dep, sk, bizEv } = v, takimlar = [ev, dep], P = puanL(v);
  const yb = P.length ? P.slice().sort((a, b) => b.v - a.v)[0] : null, yp = yb ? M.OYUNCU.get(yb.id) || { id: yb.id, ad: yb.ad || '', ki: yb.ki } : null, yki = yb ? yb.ki ?? yp.ki : 0;
  const yildiz = yp && yp.ad ? `<section class="bolum mo-yildiz" aria-label="Maçın oyuncusu"><div class="satir">${C.yuz(yp, 'yuz-b') || `<img class="t-arma" src="${C.arma(yki)}" alt="">`}<span class="satir-orta"><span class="etiket">Maçın oyuncusu</span><span class="satir-ad">${C.kacis(yp.ad)}</span><span class="satir-alt e13">${[C.kacis(M.K[yki].ad), yb.gol ? `${yb.gol} gol` : '', yb.asist ? `${yb.asist} asist` : ''].filter(Boolean).join(' · ')}</span></span><span class="mo-puan"><b>${tr1(yb.v)}</b><small class="e13 ince">maç puanı</small></span></div></section>` : '';
  const satir = (x) => { const p = x.oyuncu && M.OYUNCU.get(x.oyuncu), im = (p && C.yuz(p)) || `<span class="satir-simge ${x.renk}">${C.simge[x.simge]}</span>`, ic = `${im}<span class="satir-orta"><span class="satir-ad">${C.kacis(x.ad)}</span><span class="satir-alt e13">${C.kacis(x.alt)}</span></span>`; return x.git ? `<a class="satir dokunur" href="${x.git}">${ic}<span class="ok-k">${C.simge.ileri}</span></a>` : `<div class="satir">${ic}</div>`; };
  k.innerHTML = `
    <section class="sahne sahne-son" data-foto>
      <picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="sahne-foto" src="c/stad/gece-dolu-genis-dik.webp" alt="" fetchpriority="high"></picture>
      <div class="sahne-perde"></div>
      <div class="sahne-ic ms-ic">
        <p class="etiket acik sahne-ust">${v.kup ? C.kacis(v.kup.etiket) : bizEv ? 'İç saha' : 'Dış saha'}</p>
        <h1 class="sahne-yazi ms-sonuc">${C.kacis(C.buyuk(v.sonuc))}</h1>
        <div class="ms-skor" role="img" aria-label="${C.kacis(M.K[ev].ad)} ${sk[0]}, ${C.kacis(M.K[dep].ad)} ${sk[1]}">${takimlar.map((x, i) => `<div class="ms-takim${i ? ' sag' : ''}"><img src="${C.arma(x)}" alt=""><b>${C.kacis(M.K[x].ad)}</b></div>`).join(`<div class="ms-sayi"><span>${sk[0]}</span><i>–</i><span>${sk[1]}</span></div>`)}</div>
        ${atanlar(v, G)}
      </div>
    </section>
    ${v.r || P.length ? `<div class="lg-sec ms-sec" role="group" aria-label="Maç sonu görünümü"><button type="button" data-ms="ozet" aria-pressed="true">Özet</button>${v.r ? '<button type="button" data-ms="ist" aria-pressed="false">İstatistik</button>' : ''}${P.length ? '<button type="button" data-ms="puan" aria-pressed="false">Puanlar</button>' : ''}</div>` : ''}
    ${L.length ? `<section class="bolum ms-uc" aria-label="Bu maçtan sonra"><div class="cizgili">${L.map(satir).join('')}</div></section>` : ''}
    ${yildiz}
    ${G.length ? `<section class="bolum mo-gol ms-gol" aria-label="Goller"><div class="bolum-bas"><span class="etiket">${G.some((g) => g.tip !== 'gol') ? 'Goller ve önemli anlar' : 'Goller'}</span></div>
      <div class="cizgili">${G.map((g) => `<div class="satir gol-satir"><b class="gol-dk sayi">${C.kacis(g.dk)}</b><img class="t-arma" src="${C.arma(g.takim)}" alt=""><span class="satir-orta"><span class="satir-ad">${C.kacis(g.ad)}</span>${g.alt ? `<span class="satir-alt e13">${C.kacis(g.alt)}</span>` : ''}</span>${g.sk ? `<b class="sayi-k gol-skor">${g.sk}</b>` : g.tip === 'kirmizi' ? '<i class="kart-k" aria-hidden="true"></i>' : ''}</div>`).join('')}</div></section>` : ''}
    ${istatistik(v)}
    ${P.length ? `<section class="bolum ms-ac"><button class="satir dokunur" type="button" aria-expanded="false" aria-controls="ms-puan"><span class="satir-simge">${C.simge.yildiz}</span><span class="satir-orta"><span class="satir-ad">Oyuncu puanları</span></span><span class="ok-k">${C.simge.asagi}</span></button></section>` : ''}
    ${puanlar(v)}
    ${C.KUNYE}<div class="alt-bosluk"></div>`;
  k.dataset.ms = 'ozet'; k.querySelectorAll('.ms-sec button').forEach((b) => b.addEventListener('click', () => { k.dataset.ms = b.dataset.ms; k.querySelectorAll('.ms-sec button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  const pa = k.querySelector('.ms-ac button'); if (pa) pa.addEventListener('click', () => { const e = document.getElementById('ms-puan'); e.hidden = !e.hidden; pa.setAttribute('aria-expanded', String(!e.hidden)); pa.querySelector('.ok-k').classList.toggle('acik', !e.hidden); if (!e.hidden) e.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  if (v.dugme) C.anaKur(v.dugme.ad, v.dugme.alt, (e, b) => { b.disabled = true; b.classList.add('gidiyor'); setTimeout(() => M.sonrakiHafta(), 0); });
  else C.anaKur('Merkeze dön', '', () => C.git('merkez.html'));
  C.hazir();
}
export function kur(_, C) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'c/mac-sonu.css'; document.head.append(l); C.macSonuCiz = macSonuCiz;
  const eski = M.UI.bitti; M.UI.bitti = (...a) => { try { if (macOzeti()) M.kaydet(); } catch (e) { console.warn('maç özeti yazılamadı:', e); } return eski && eski(...a); };  
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => nedenAc(), { timeout: 8000 }); }
