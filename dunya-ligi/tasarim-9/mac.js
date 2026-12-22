/* MAÇ — tasarim-9 · Seçenek 1 "Yayın Gecesi" (22 Ara): maç önü (iki takım karşılaştırması, bizim taraf · kadro notları, kadrolar, son maç)
   → canlı (yayın kamerası / 2B saha, momentum, akış) → maç sonu (TV skor şeridi, 0–90 zaman çizgisi, goller ve ara skor).
   Ekrandaki her sayı motordan (motor.js → motor-asil.js) gelir; burada hesap yok, yalnız okunur ve yazılır. Takım kimliği forma resmidir (gorsel.js), logo yok.
   Eski düzen: _eski/mac.js.tasarim7. */
import { ANLAYIS, HAT, K, MEVKI_AD, OYUNCU, PRES, ROL_GOL, S, TEMPO, UI, aiXI, basla, beklenen, bizXI, durum, esc, istatAn, kaydet, kirp, kisaAd, siradaki, skorAn, tr1 } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { forma, klMi, macKiti, macRenk, numara } from './gorsel.js';
import { sahneAc, sahneDur } from './macsahne.js';
import { saha2bAc, saha2bDur } from './saha2b.js';
import { adBoy, $, $$, E, EY, ITIS, az, canlandir, etkin, dil, foto, soyad, titre, ui, formHtml, puanR, sayfaAc, sayfaKapat, yak, tamAnlik, yokTur, yokUzun } from './ekran.js';
import { duduk, kukreme, tribun, ah, islik } from './ses.js';
import { ONCE, anlat } from './spiker.js';
import { seritKur } from './mudahale.js';
import { haritaCiz, haritaVar, macHarita } from './harita.js';
import { ortam } from './ortam.js';
import { golBirak, golHazirla, golSahnesi } from './golsahne.js';

const xiOf = ki => (ki === S.biz ? bizXI() : aiXI(ki));
/* maç kiti: iç sahadaki takım kendi formasıyla, deplasmandaki takım (biz dahil) deplasman formasıyla (gorsel.js macKiti) */
const kitOf = (ki, ev, dep) => macKiti(ev, dep)[ki === ev ? 0 : 1];
const kitK = (ki, ev, dep, cls = 's1-forma-k') => forma(ki, { w: 96, kt: kitOf(ki, ev, dep) }, cls);
const tahminli = L => L.some(s => s.p && s.p.reytingTahmini);
const mvAd = k => MEVKI_AD[k] || k || '';
const kesme = s => String(s).replace(/\u0027/g, '\u2019'); /* motorun dakika etiketi 23' → ekranda 23’ */

/* ---------- maç önü: rakibe tek bakış (kayıttan ya da motorun gol ağırlığından) ---------- */
const HATLAR = [['KL', 'Kaleci'], ['DEF', 'Savunma'], ['OS', 'Orta saha'], ['HUC', 'Hücum']];
const hatL = (xi, h) => xi.filter(s => s.p && HAT[s.slot] === h);
const hatOrt = (xi, h) => { const L = hatL(xi, h); return L.length ? L.reduce((t, s) => t + etkin(s), 0) / L.length : 0; };
export const aramiz = (a, b) => Object.entries(S.sonuclar).flatMap(([h, L]) => L.filter(m => (m.ev === a && m.dep === b) || (m.ev === b && m.dep === a)).map(m => ({ h: +h, ...m }))).sort((x, y) => x.h - y.h);
export function golPayi(xi) { const L = xi.filter(s => s.p).map(s => ({ p: s.p, w: (ROL_GOL[s.slot] ?? .1) * Math.pow(s.p.hucum / 70, 2) })), t = L.reduce((x, y) => x + y.w, 0) || 1; return L.map(x => ({ p: x.p, pay: x.w / t })).sort((x, y) => y.pay - x.pay); }
const kararOzet = () => { const t = M.kararlar.tavir(), p = M.kararlar.prim(); return `${t.liste.find(x => x.kod === t.secili).ad} tavır · ${(p.soz && p.soz.oran ? p.kademeler.find(x => x.kod === p.soz.kademe).ad : 'Prim yok').toLocaleLowerCase('tr-TR')}`; };
const stilAd = i => { const s = M.stil.ben && (i ? M.stil.rakip(i) : M.stil.ben()); return s.kod ? M.stil.STILLER[s.kod].ad : M.stil.KOLLAR.some(k => s[k.kod]) ? 'Özel ayar' : 'Dengeli oyun'; };
/* iki oyun stili yan yana: hangi yanımız işe yarar, nerede açık veririz (motorun en büyük iki terimi) */
E.stilKotu = n => { const x = M.stil.ozet(n.rakip).kotu[0]; return x && Math.abs(x.oran) >= 4 ? `${x.yazi}: ${x.hedef === 'at' ? 'attığın' : 'yediğin'} gol ${x.oran > 0 ? '+' : '−'}%${Math.abs(Math.round(x.oran))}` : null; };
function stilKars(n) { const o = M.stil.ozet(n.rakip), y = v => `${v > 0 ? '+' : '−'}%${Math.abs(Math.round(v))}`, s = (x, c) => (x ? `<li class="${c}"><span>${x.yazi}</span><b>${x.hedef === 'at' ? 'attığımız' : 'yediğimiz'} gol ${y(x.oran)}</b></li>` : ''); return `<div class="m1-stil"><p><b>${stilAd(n.ev)}</b><small>oyun stilleri</small><b>${stilAd(n.dep)}</b></p>${o.iyi.length + o.kotu.length ? `<ul>${s(o.iyi[0], 'iyi')}${s(o.kotu[0], 'kotu')}</ul>` : ''}</div>`; }

/* kıyas satırı: iki sayı, ortada ad, altta paylı çubuk (bizim pay sarı). Sayılar motordan; çubuk yalnız a/(a+b) */
function kyas(ad, a, b, ya, yb, n) {
  const t = a + b, pa = t > 0 ? a / t * 100 : 50, biz = n.ev === S.biz ? 0 : 1;
  return `<div class="m1-ky"><b>${ya}</b><span>${ad}</span><b>${yb}</b><div class="m1-bar" aria-hidden="true"><i class="${biz === 0 ? 'biz' : ''}" style="flex-grow:${pa.toFixed(2)}"></i><i class="${biz === 1 ? 'biz' : ''}" style="flex-grow:${(100 - pa).toFixed(2)}"></i></div></div>`;
}
function taraf(ki, n, yan) {
  const t = S.tablo[ki], biz = ki === S.biz, uz = adBoy(K[ki].ad);
  return `<div class="m1-taraf ${yan}"><button class="m1-fb" data-e="${biz ? 'takimkur' : 'takim:' + ki}" aria-label="${biz ? 'Formanı değiştir' : esc(K[ki].ad) + ' takım sayfası'}">${forma(ki, { w: 440, kt: kitOf(ki, n.ev, n.dep) }, 'm1-forma')}</button>
    <button class="m1-ad" data-e="takim:${ki}" aria-label="${esc(K[ki].ad)} takım sayfası"><b class="${uz}">${esc(K[ki].ad)}</b><small>${t.o ? `${M.siraNo(ki)}. sıra · ${t.p} puan` : 'Sezon başı'}${biz ? ' · sen' : ''}</small></button></div>`;
}
/* BİZİM TARAF · KADRO NOTLARI (hakem önerisi, Seçenek 2’den): yerinde oynamayan, sakat/cezalı/hasta, ayrılmak ya da konuşmak isteyen */
function notlar() {
  const L = [], xi = bizXI().filter(s => s.p), kis = M.soyunma?.kisi?.() || {};
  xi.filter(s => s.k < 1).forEach(s => L.push({ p: s.p, r: ['uyari', 'Yeri değil'], y: `${mvAd(s.slot)} oynuyor, kendi yeri ${mvAd(s.p.mevki).toLocaleLowerCase('tr-TR')}`, v: `${yak(Math.round(tamAnlik(s.p)), !!s.p.reytingTahmini, 'güç')} → ${yak(etkin(s), !!s.p.reytingTahmini, 'güç')}` }));
  K[S.biz].kadro.forEach(p => { const d = durum(p); if (d.sakat > 0) L.push({ p, r: ['kotu', yokTur(d)], y: yokUzun(d) }); });
  Object.entries(kis).filter(([, x]) => x.b >= 2).sort((a, b) => b[1].b - a[1].b).forEach(([id, x]) => { const p = OYUNCU.get(id); if (p) L.push({ p, r: [x.b >= 3 ? 'kotu' : 'uyari', M.soyunma.AD[x.b]], y: `Moral ${Math.round(durum(p).moral)}` }); });
  return L;
}
function brifing() {
  const L = notlar(), G = 4, g = L.slice(0, G);
  return `<section class="s1-panel m1-brif" aria-labelledby="m1-brif-b"><div class="s1-panel-bas"><h2 id="m1-brif-b">Bizim taraf</h2><span class="m1-ipucu">Kadro notları</span></div>
    ${L.length ? `<ul class="m1-not">${g.map(x => `<li><button data-e="oyuncu:${x.p.id}">${foto(x.p, 's1-yuz')}<span class="m1-not-m"><b lang="${dil(x.p)}">${esc(x.p.ad)}</b><small>${x.y}</small></span><span class="m1-not-s"><em class="s1-rozet ${x.r[0]}">${x.r[1]}</em>${x.v ? `<small>${x.v}</small>` : ''}</span></button></li>`).join('')}</ul>` : '<p class="m1-bos">Not yok: ilk 11’de herkes kendi yerinde, sakat ya da ayrılmak isteyen yok.</p>'}
    <button class="s1-dugme ikincil kucuk m1-genis" data-e="oda:kadro">${L.length > G ? `Kadroya git · ${L.length - G} not daha` : 'Kadroya git'}${IK.sag}</button></section>`;
}
function rakibe(n) {
  const xr = xiOf(n.rakip), A = aramiz(n.ev, n.dep), T = M.KOPRU ? M.tehlikeli(n.rakip) : golPayi(xr).map(x => ({ p: x.p, n: '%' + Math.round(x.pay * 100), alt: 'gol payı' }))[0];
  return `<section class="s1-panel m1-rakip" aria-labelledby="m1-rk-b"><div class="s1-panel-bas"><h2 id="m1-rk-b">Rakibe bakış</h2><span class="m1-ipucu">${esc(K[n.rakip].ad)}</span></div>
    ${T ? `<button class="m1-tehlike" data-e="oyuncu:${T.p.id}">${foto(T.p, 's1-yuz')}<span><small>En tehlikelisi</small><b lang="${dil(T.p)}">${esc(T.p.ad)}</b></span><strong>${T.alt === 'hücum gücü' ? yak(T.n, !!T.p.reytingTahmini, 'hücum gücü') : T.n}<small>${T.alt}</small></strong></button>` : ''}
    <p class="m1-aramiz">${A.length ? A.map(m => `${m.h}. hafta: ${esc(K[m.ev].ad)} <b>${m.eg}–${m.dg}</b> ${esc(K[m.dep].ad)}`).join('<br>') : 'Bu sezon ilk karşılaşmanız'}</p>${M.KOPRU ? stilKars(n) : ''}</section>`;
}
function plan(n) {
  return `<div class="m1-plan"><button class="gs" data-e="oda:taktik"><span class="gi">${IK.taktik}</span><span class="gm"><b>Taktik: ${S.takt.diz}${M.KOPRU ? ` · ${stilAd(0)}` : ''}</b><small>${M.KOPRU ? kararOzet() : `${ANLAYIS[S.takt.anlayis].ad} · ${PRES[S.takt.pres].ad.toLocaleLowerCase('tr-TR')} pres · ${TEMPO[S.takt.tempo].ad.toLocaleLowerCase('tr-TR')} tempo`}</small></span><i class="ok">${IK.sag}</i></button>
    <button class="gs" data-e="akis"><span class="gi">${IK.atla}</span><span class="gm"><b>Hafta akışı: ${E.akisAd()}</b><small>${E.sade() ? 'Yayın açılmadan sonuç gelir' : 'Kaç dokunuşta maça çıkacağını seç'}</small></span><i class="ok">${IK.sag}</i></button>
    ${sureSec()}${E.sade() ? '<button class="s1-dugme ikincil kucuk m1-izle" data-e="macoyna">Bu maçı canlı izle</button>' : ''}</div>${n.kupa ? '<p class="s1-dipnot">Kupa maçı: berabere biterse uzatma ve penaltılar.</p>' : ''}`;
}
function karsi(n) {
  const B = beklenen(n.ev, n.dep), te = S.tablo[n.ev], td = S.tablo[n.dep], xe = xiOf(n.ev), xd = xiOf(n.dep), o = ortam(n.h), ze = tahminli(xe), zd = tahminli(xd);
  const gy = (v, z) => yak(tr1(v), z, 'güç');
  return `<section class="s1-panel m1-p m1-kars" id="m1-once" role="tabpanel" aria-labelledby="m1-s-once">
    <div class="m1-pbas"><span class="s1-etiket">${esc(n.hAd || n.h + '. hafta')}</span><span class="m1-yan">${n.ic ? 'İç saha' : 'Deplasman'}${o ? ` · ${o.gun}, ${E.saatYazi?.(n.h) || o.saat} · ${o.havaAd}` : ''}</span></div>
    <div class="m1-kz"><div class="formalar">${taraf(n.ev, n, 'ev')}
      <div class="m1-kiyas">
        ${kyas('Takım gücü <small>ilk 11</small>', B.ge, B.gd, gy(B.ge, ze), gy(B.gd, zd), n)}
        ${kyas('Puan', te.p, td.p, te.p, td.p, n)}${kyas('Galibiyet', te.g, td.g, te.g, td.g, n)}${kyas('Atılan gol', te.a, td.a, te.a, td.a, n)}${kyas('Yenilen gol', te.y, td.y, te.y, td.y, n)}
        ${kyas('Beklenen gol', B.lev, B.ldep, yak(tr1(B.lev), ze || zd, 'beklenen gol'), yak(tr1(B.ldep), ze || zd, 'beklenen gol'), n)}
        <div class="m1-form"><span>${formHtml(te.form)}</span><small>Son 5 maç · en yeni sağda</small><span>${formHtml(td.form)}</span></div>
      </div>${taraf(n.dep, n, 'dep')}</div></div>
    ${plan(n)}${o && o.hava !== 'acik' ? `<p class="s1-dipnot">${o.hava === 'sis' ? 'Sis' : 'Yağmur'} yalnız görüntüde; oyunu ve oyuncuları etkilemez.</p>` : ''}${ze || zd ? '<p class="s1-dipnot"><span>≈ işareti: ilk 11’de gücü tahmini oyuncu var; takım gücü ve ondan hesaplanan beklenen gol de yaklaşıktır.</span></p>' : ''}</section>`;
}
function kadrolar(n) {
  const xe = xiOf(n.ev), xd = xiOf(n.dep);
  const sat = (s) => `<li><button data-e="oyuncu:${s.p.id}">${foto(s.p, 's1-yuz')}<span class="m1-oy"><b lang="${dil(s.p)}">${esc(s.p.ad)}</b><small>${mvAd(s.slot)}${s.k < 1 ? ' · yeri değil' : ''}</small></span><em class="${s.k < 1 ? 'kotu' : ''}">${yak(etkin(s), !!s.p.reytingTahmini, 'güç')}</em></button></li>`;
  const kol = (ki, xi) => `<div class="m1-kol"><button class="m1-kol-bas" data-e="takim:${ki}" aria-label="${esc(K[ki].ad)} takım sayfası">${kitK(ki, n.ev, n.dep)}<b>${esc(K[ki].ad)}</b><small>${xi.find(s => s.diz)?.diz || (ki === S.biz ? S.takt.diz : '')}</small></button><ol>${xi.filter(s => s.p).map(sat).join('')}</ol></div>`;
  const hat = HATLAR.map(([h, ad]) => { const a = hatOrt(xe, h), b = hatOrt(xd, h); return kyas(ad, a, b, yak(Math.round(a), tahminli(hatL(xe, h)), 'güç'), yak(Math.round(b), tahminli(hatL(xd, h)), 'güç'), n); }).join('');
  return `<section class="m1-p m1-kad" id="m1-kadro" role="tabpanel" aria-labelledby="m1-s-kadro">
    <div class="s1-panel m1-hat"><div class="s1-panel-bas"><h2>Hat hat</h2><span class="m1-ipucu">ortalama güç, yerinde</span></div>
      <div class="m1-hat-ad"><span>${kitK(n.ev, n.ev, n.dep)}${esc(K[n.ev].ad)}</span><span>${esc(K[n.dep].ad)}${kitK(n.dep, n.ev, n.dep)}</span></div>${hat}
      <p class="s1-dipnot">Her oyuncunun bu haftaki gücü, oynadığı yerdeki uyumuyla. Yeri değilse kırmızı.</p></div>
    <div class="s1-panel m1-11"><div class="s1-panel-bas"><h2>Muhtemel 11’ler</h2></div><div class="m1-iki">${kol(n.ev, xe)}${kol(n.dep, xd)}</div></div></section>`;
}

/* ---------- son maç (maç önünde S.sonMac; maç bitince S.canli): skor şeridi, sonuç, 0–90 zaman çizgisi, goller ve ara skor ---------- */
const dkSay = lab => { const m = /^(\d+)/.exec(String(lab)); return m ? Math.min(90, +m[1]) : 0; };
function serit(ev, dep, sk, durum, id) {
  const [re, rd] = macRenk(ev, dep), tk = (ki, r, sag) => `<span class="s1-skor-takim" style="--r:${r}" title="${esc(K[ki].ad)}">${sag ? '' : kitK(ki, ev, dep, '')}<b>${esc(K[ki].kisa)}</b>${sag ? kitK(ki, ev, dep, '') : ''}</span>`;
  return `<div class="s1-skor m1-serit"${id ? ' id="bant"' : ''} role="img" aria-label="${esc(durum)}: ${esc(K[ev].ad)} ${sk[0]}, ${esc(K[dep].ad)} ${sk[1]}"><span class="s1-skor-durum"${id ? ' id="dk"' : ''}>${durum}</span>${tk(ev, re, 0)}<span class="s1-skor-sayi"><b class="r">${sk[0]}</b><i>–</i><b class="r">${sk[1]}</b></span>${tk(dep, rd, 1)}</div>`;
}
const SONUC_AD = { G: 'galibiyet', B: 'beraberlik', M: 'mağlubiyet' };
/* G: [{ s, tip: gol|kirmizi, ad, lab, pen, ara, id, asist }] — sıra motorun olay sırası */
function zaman(G, ev, dep) {
  const gl = G.filter(o => o.tip === 'gol'), seviye = [[], []];
  const an = gl.map(o => { const x = dkSay(o.lab) / 90 * 100, Ls = seviye[o.s]; let l = 0; while (Ls.some(q => q.l === l && Math.abs(q.x - x) < 9)) l++; Ls.push({ x, l }); return `<span class="m1-an ${o.s ? 'dep' : 'ev'}${(o.s ? dep : ev) === S.biz ? ' bizim' : ''}" style="left:${x.toFixed(2)}%;--l:${Math.min(l, 3)}"><i></i><span>${kesme(o.lab)}</span></span>`; }).join('');
  const kr = G.filter(o => o.tip === 'kirmizi').map(o => `<span class="m1-kr ${o.s ? 'dep' : 'ev'}" style="left:${(dkSay(o.lab) / 90 * 100).toFixed(2)}%" title="Kırmızı kart ${esc(o.ad)} ${kesme(o.lab)}"></span>`).join('');
  const L = Math.max(0, ...seviye[0].map(q => q.l)) , A = Math.max(0, ...seviye[1].map(q => q.l));
  return `<div class="m1-zaman" style="--lu:${Math.min(L, 3)};--la:${Math.min(A, 3)}" role="img" aria-label="Gol dakikaları: ${gl.length ? gl.map(o => `${kesme(o.lab)} ${esc(K[o.s ? dep : ev].ad)}`).join(', ') : 'gol yok'}"><div class="m1-cizgi"><span class="m1-yari"></span>${an}${kr}</div><span class="m1-uc" style="left:0">0’</span><span class="m1-uc" style="left:50%">45’</span><span class="m1-uc" style="left:100%">90’</span></div>
    <p class="m1-zaman-et" aria-hidden="true"><span>Üstte: ${esc(K[ev].ad)} golleri</span><span>Altta: ${esc(K[dep].ad)} golleri</span></p>`;
}
function golListe(G, ev, dep, araVar) {
  if (!G.length) return '<p class="m1-bos m1-golyok">Golsüz maç.</p>';
  return `<ol class="m1-gol${G.length > 4 ? ' cok' : ''}" style="--sat:${Math.ceil(G.length / 2)}">${G.map(o => { const ki = o.s ? dep : ev, ic = `<span class="m1-dk">${kesme(o.lab)}</span>${kitK(ki, ev, dep)}<span class="m1-gad"><b>${esc(o.ad)}</b><small>${esc(K[ki].ad)}${o.pen ? ' · penaltı' : ''}${o.asist ? ` · asist ${esc(o.asist)}` : ''}</small></span>${o.tip === 'kirmizi' ? '<span class="m1-ara krm"><i aria-hidden="true"></i>Kırmızı kart</span>' : `<span class="m1-ara">${araVar && o.ara ? `${o.ara[0]}–${o.ara[1]}` : ''}</span>`}`;
    return `<li class="${ki === S.biz ? 'bizim' : ''} ${o.tip}">${o.id && OYUNCU.get(o.id) ? `<button data-e="oyuncu:${o.id}">${ic}</button>` : `<div>${ic}</div>`}</li>`; }).join('')}</ol>`;
}
function sonPanel(m) {
  /* m: { ev, dep, skor, sonuc, ust, yan, G, araVar, hk (hüküm), ek (kupa sonu), id, adlar } — adlar: şeritteki kısa adların tam hali (başlık bandı aynı maçı yazmıyorsa) */
  return `<div class="m1-pbas"><span class="s1-etiket">${m.ust}</span><span class="m1-yan">${m.yan}</span></div>
    <div class="m1-son-ust">${serit(m.ev, m.dep, m.skor, 'Maç sonu', m.id)}${m.adlar ? `<p class="m1-adlar"><b>${esc(K[m.ev].ad)}</b> ${m.skor[0]} – ${m.skor[1]} <b>${esc(K[m.dep].ad)}</b></p>` : ''}<div class="m1-sonuc-sat">${m.sonuc ? `<span class="m1-sonuc ${m.sonuc}">${esc(K[S.biz].ad)} için ${SONUC_AD[m.sonuc]}</span>` : ''}${m.hk || ''}</div></div>
    ${m.ek || ''}${zaman(m.G, m.ev, m.dep)}${golListe(m.G, m.ev, m.dep, m.araVar)}${m.not || ''}`;
}
/* maç önündeki "Son maç" sekmesi: kayıttaki son maçımız (lig ya da kupa) */
function sonMacOnce() {
  const m = S.sonMac; if (!m) return '';
  /* kayıtta oyuncu kimliği yok, adı var: iki takımın kadrosunda adla bulunursa satır oyuncu kartını açar (ayrılan oyuncu bulunmaz, satır yazı kalır) */
  const bul = ad => [m.ev, m.dep].map(ki => K[ki].kadro.find(p => p.ad === ad)).find(Boolean);
  let e = 0, d = 0; const G = m.olaylar.map(o => { if (o.tip === 'gol') { if (o.s) d++; else e++; } return { ...o, id: bul(o.ad)?.id, ara: o.tip === 'gol' ? [e, d] : null }; }), tutar = e === m.skor[0] && d === m.skor[1];
  return `<section class="s1-panel m1-p m1-sonp" id="m1-son" role="tabpanel" aria-labelledby="m1-s-son">${sonPanel({ ev: m.ev, dep: m.dep, skor: m.skor, sonuc: m.sonuc, ust: m.etiket ? 'Kupa' : `${m.hafta}. hafta`, yan: `Maç sonu · ${m.ev === S.biz ? 'İç saha' : 'Deplasman'}${m.etiket ? ' · ' + esc(m.etiket.replace(/^Kupa · /, '')) : ''}`, G, araVar: tutar, adlar: 1, not: tutar ? '' : '<p class="s1-dipnot"><span>Uzatma golleri bu listede yok; skor uzatma sonucudur.</span></p>' })}</section>`;
}
const SEK = [['once', 'Maç önü'], ['kadro', 'Kadrolar'], ['son', 'Son maç']];
function onu() {
  const n = siradaki(), varS = !!S.sonMac;
  if (!n) return `<div class="oda mac m1 m1-onu" data-sek="son"><div class="m1-ust"><div class="s1-bant"><h1>Maç</h1><p><span>Sezon bitti · yeni sezon düğmesiyle devam et</span></p></div></div>${sonMacOnce()}</div>`;
  const sek = ui.macSek === 'son' && !varS ? 'once' : (ui.macSek || 'once');
  return `<div class="oda mac m1 m1-onu" data-sek="${sek}"><div class="m1-ust"><div class="s1-bant"><h1>Maç</h1><p><span>${n.kupa ? 'Kupa maçı' : `${n.h}. hafta hazırlığı`} · <b>${esc(K[n.ev].ad)} – ${esc(K[n.dep].ad)}</b></span></p></div>
      <div class="s1-sekmeler m1-sek" role="tablist" aria-label="Maç görünümü">${SEK.filter(([k]) => k !== 'son' || varS).map(([k, ad]) => `<button class="s1-sekme" role="tab" id="m1-s-${k}" aria-controls="m1-${k}" aria-selected="${sek === k}" tabindex="${sek === k ? 0 : -1}" data-e="macsek:${k}">${ad}</button>`).join('')}</div></div>
    ${karsi(n)}<aside class="m1-yanK" aria-label="Maç öncesi notlar">${brifing()}${rakibe(n)}</aside>${kadrolar(n)}${sonMacOnce()}</div>`;
}
EY.macsek = k => { ui.macSek = k; const o = $('.oda.mac.m1-onu'); if (!o) return; o.dataset.sek = k; $$('.m1-sek [role=tab]').forEach(b => { const a = b.dataset.e === 'macsek:' + k; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; }); canlandir($(`#m1-${k}`), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); window.scrollTo({ top: 0 }); };
/* sekmeler ok tuşlarıyla da geçer */
document.addEventListener('keydown', e => { const b = e.target.closest?.('.m1-sek [role=tab]'); if (!b || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const L = $$('.m1-sek [role=tab]'), i = L.indexOf(b), y = L[(i + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; e.preventDefault(); y.focus(); y.click(); });

/* ---------- canlı ---------- */
const ONEMLI = new Set(['gol', 'kirmizi', 'direk', 'penkacti', 'sakat', 'devre', 'bitis', 'basla']);
const gorunur = o => !!o.akis && (ui.akisTumu || ONEMLI.has(o.tip) || (o.tip === 'kurtaris' && o.onem));
/* canlı skor şeridi (TV): dakika | ev forma + ad | skor | deplasman ad + forma. Formalar maç kiti: deplasmandaki takım deplasman formasıyla */
const bant = c => { const tk = (ki, r, sag) => `<span class="s1-skor-takim" style="--r:${r}" title="${esc(K[ki].ad)}">${sag ? '' : kitK(ki, c.ev, c.dep, '')}<b>${esc(K[ki].kisa)}</b>${sag ? kitK(ki, c.ev, c.dep, '') : ''}</span>`; return `<div class="s1-skor m1-serit m1-canli-s" id="bant"><span class="s1-skor-durum" id="dk"></span>${tk(c.ev, 'var(--re)', 0)}<span class="s1-skor-sayi"><b class="r">0</b><i>–</i><b class="r">0</b></span>${tk(c.dep, 'var(--rd)', 1)}</div>`; };
const akisIk = { gol: IK.top, kurtaris: IK.eldiven, direk: IK.sut, disari: IK.sut, korner: IK.korner, sari: IK.sari, kirmizi: IK.kirmizi, penkacti: IK.sut, sakat: IK.sakat, degisiklik: IK.degis, basla: IK.duduk, devre: IK.duduk, bitis: IK.duduk };
function olay(o, c) {
  const tk = s => esc(K[s === 0 ? c.ev : c.dep].ad), sk = o.sk ? `${o.sk[0]}–${o.sk[1]}` : '', biz = o.s !== undefined && (o.s === 0 ? c.ev : c.dep) === S.biz;
  const m = { basla: ['Maç başladı', ''], gol: [`Gol! <span lang="${dil(OYUNCU.get(o.id) || { ad: o.ad })}">${esc(o.ad)}</span>`, `${tk(o.s)} ${sk}${o.pen ? ' · penaltı' : ''}${o.asist ? ` · asist ${esc(kisaAd(o.asist))}` : ''}`], kurtaris: [`${esc(o.kl || 'Kaleci')} kurtardı`, `Şut: ${esc(o.ad)}`], direk: ['Direkten döndü', esc(o.ad)], disari: ['Dışarı', esc(o.ad)], korner: ['Korner', tk(o.s)], sari: [`Sarı kart: ${esc(o.ad)}`, tk(o.s)], kirmizi: [`Kırmızı kart: ${esc(o.ad)}`, `${o.ikinci ? 'İkinci sarıdan' : 'Doğrudan'} · ${tk(o.s)} ${11 - c.ol.filter(x => x.tip === 'kirmizi' && x.s === o.s && (x.t < o.t || x === o)).length} kişi`], penkacti: ['Penaltı kaçtı', esc(o.ad)], sakat: [`${esc(o.ad)} sakatlandı`, 'Oyuna devam edemiyor'], degisiklik: [`${esc(o.ad)} girdi`, `${esc(o.cikan)} çıktı · ${tk(o.s)}`], devre: ['İlk yarı bitti', sk], bitis: ['Maç bitti', sk] }[o.tip] || ['', ''];
  return `<li class="${o.tip} ${biz ? 'biz' : ''}"><em>${kesme(c.dak[o.t])}</em><span class="oi">${akisIk[o.tip] || ''}</span><span><b>${m[0]}</b>${m[1] ? `<small>${m[1]}</small>` : ''}</span></li>`;
}
function istat(c, t) {
  const r = istatAn(c, t), [re, rd] = macRenk(c.ev, c.dep), tp = r.top[0] + r.top[1], a = tp ? Math.round(r.top[0] / tp * 100) : 50;
  const s = (ad, x, y, yz = '', f = String) => { const n = x + y || 1; return `<div class="is"><b class="${x > y ? 'on' : ''}">${yz}${f(x)}</b><span><small>${ad}</small><i><u style="flex-grow:${x / n};background:${re}"></u><u style="flex-grow:${y / n};background:${rd}"></u></i></span><b class="${y > x ? 'on' : ''}">${yz}${f(y)}</b></div>`; };
  return s('Topa sahip olma', a, 100 - a, '%') + (r.xg ? s('Beklenen gol', ...r.xg, '', v => v.toFixed(2).replace('.', ',')) : '') + s('Şut', ...r.sut) + s('İsabetli şut', ...r.isabet) + s('Korner', ...r.korner) + s('Faul', ...r.faul) + s('Sarı kart', ...r.sari) + (r.kirmizi[0] + r.kirmizi[1] ? s('Kırmızı kart', ...r.kirmizi) : '');
}
const sirt = (p, w, c = S.canli) => forma(p.ki, { kt: c && (p.ki === c.ev || p.ki === c.dep) ? (m => (klMi(p) ? m.kl : m)[p.ki === c.ev ? 0 : 1])(macKiti(c.ev, c.dep)) : null, arka: 1, ad: soyad(p.ad), dil: dil(p), no: numara(p) || '', kl: klMi(p), w }, 'sirt'); /* sırtında adı; numara yalnız bizim takımda */
/* KUPA maç sonu: maç yayını 90. dakikada biter; uzatma ve penaltılar js/kupa.js sonucundan (motorun 90 dakikasındaki gol beklentisiyle) */
function kupaSon(c) {
  const k = c.kupa; if (!k) return ''; const s = k.s, kaz = s.kazanan === 'ev' ? c.ev : c.dep, biz = kaz === S.biz, fin = k.tur === 'Final';
  const uz = s.uzatma ? `<p class="kp-uz">Uzatma sonu <b>${s.evGol + s.uzatma.ev}–${s.depGol + s.uzatma.dep}</b>${s.uzatma.ev || s.uzatma.dep ? '' : ' · uzatmada gol yok'}</p>` : '';
  const pen = s.penalti ? `<div class="kp-pen" role="img" aria-label="Penaltılar ${s.penalti.ev}–${s.penalti.dep}"><p>Penaltılar <b>${s.penalti.ev}–${s.penalti.dep}</b></p>${['ev', 'dep'].map(y => `<div class="kp-sira"><span>${esc(K[y === 'ev' ? c.ev : c.dep].ad)}</span>${s.penalti.atislar.map((a, g) => [a, g]).filter(([a]) => a[0] === y).map(([a, g]) => `<i class="${a[1] ? 'gol' : 'kac'}" style="--g:${g}"></i>`).join('')}</div>`).join('')}</div>` : '';
  return `<div class="kp-son ${biz ? 'iyi' : 'kotu'}"><small>Kupa · ${esc(k.tur)}</small>${uz}${pen}<b class="kp-kaz">${esc(K[kaz].ad)} ${fin ? 'kupayı kazandı' : 'turu geçti'}</b></div>`;
}
/* maçta oynayıp hafta kapanırken kulüpten ayrılan oyuncu (zorunlu satış, transfer): OYUNCU haritasında artık yok. Maç kaydındaki ad/mevkiyle gösterilir
   (16 Ara: kasa açığı zorunlu satışı maç sonu ekranını çökertiyordu). Eski kayıtta ad yoksa "Ayrılan oyuncu". Ayrılan oyuncunun kartı açılmaz: düğme değil, yazı */
const oyn = x => OYUNCU.get(x.id) || { id: x.id, ad: x.ad || 'Ayrılan oyuncu', mevki: x.mv || '', ki: x.ki, ayrildi: 1 };
function yildizKart(c) {
  const y = c.puan.slice().sort((a, b) => b.v - a.v)[0]; if (!y) return ''; const p = oyn(y), ic = `${p.ayrildi ? '' : sirt(p, 300)}<span class="m1-y-m"><small>Maçın oyuncusu</small><b class="${adBoy(p.ad)}" lang="${dil(p)}">${esc(p.ad)}</b><em>${[y.gol && `${y.gol} gol`, y.asist && `${y.asist} asist`, esc(K[p.ki]?.ad || '')].filter(Boolean).join(' · ')}</em></span><strong>${tr1(y.v)}<small>maç puanı</small></strong>`;
  return `<section class="s1-panel m1-yildiz">${p.ayrildi ? `<div class="m1-y">${ic}</div>` : `<button class="m1-y" data-e="oyuncu:${p.id}">${ic}</button>`}</section>`;
}
/* 22 Ara (K-034): rakibin adı m1-pn-tk sınıfıyla büyük harfe çevrilmez (s1-mac.css); yoksa PARİS SAİNT-GERMAİN */
const puanlar = c => [S.biz, c.ev === S.biz ? c.dep : c.ev].map(ki => `<h2${ki === S.biz ? '' : ' class="m1-pn-tk"'}>${ki === S.biz ? 'Oyuncu puanları' : esc(K[ki].ad)}</h2><ul class="m1-pn">${c.puan.filter(x => x.ki === ki).sort((a, b) => b.v - a.v).map(x => { const p = oyn(x), ic = `${foto(p, 's1-yuz')}<span><b lang="${dil(p)}">${esc(p.ad)}</b><small>${mvAd(p.mevki)}${x.gol ? ` · ${x.gol} gol` : ''}${x.asist ? ` · ${x.asist} asist` : ''}${p.ayrildi ? ' · kulüpten ayrıldı' : ''}</small></span>${puanR(x.v)}`; return `<li>${p.ayrildi ? `<div>${ic}</div>` : `<button data-e="oyuncu:${p.id}">${ic}</button>`}</li>`; }).join('')}</ul>`).join('');
/* maç sonu hükmü: iki takımın pozisyonlarının gol beklentisi ile skor kıyaslanır. 0,30'dan küçük fark denge sayılır */
export function hukum(c) {
  const r = istatAn(c, c.dak.length - 1); if (!r.xg) return ''; const b = c.ev === S.biz ? 0 : 1, f = Math.round((r.xg[b] - r.xg[1 - b]) * 100) / 100, s = Math.sign(c.skor[b] - c.skor[1 - b]), y = f >= .3 ? 1 : f <= -.3 ? -1 : 0;
  const H = { '1,1': 'Hak edilmiş galibiyet', '1,0': 'Dengeli maçta galibiyet', '1,-1': 'Şans bizden yanaydı', '0,1': 'Daha fazlasını hak ettik', '0,0': 'Adil bir beraberlik', '0,-1': 'Bu puan bizim için kâr', '-1,1': 'Şanssız bir yenilgi', '-1,0': 'Dengeli maçta yenilgi', '-1,-1': 'Rakip daha iyiydi' };
  return `<p class="hukum"><b>${H[[s, y]]}</b><span>Gol beklentisi ${r.xg.map(v => v.toFixed(2).replace('.', ',')).join('–')}</span></p>`;
}
const KIPLER = c => [['akis', 'Akış'], ['istat', 'İstatistik'], ...(haritaVar(c) ? [['har', 'Harita']] : []), ...(c.bitti ? [['puan', 'Puanlar']] : [])];
const kipSec = (c, kip) => `<div class="pano mk-k"><div class="ikili mk-kip" role="group" aria-label="Bölüm">${KIPLER(c).map(([k, a]) => `<button data-e="mackip:${k}" aria-pressed="${kip === k}">${a}</button>`).join('')}</div></div>`;
const akisBol = () => `<section class="pano m-akis"><div class="h2s"><h2>Maç akışı</h2><button class="yazi" data-e="akistumu" aria-pressed="${ui.akisTumu}">${ui.akisTumu ? 'Önemlileri göster' : 'Hepsini göster'}</button></div><ul class="akis" id="akis"></ul></section>`;
const momHtml = c => `<div class="mom" id="mom" role="img" aria-label="Momentum: yukarı ${esc(K[c.ev].ad)}, aşağı ${esc(K[c.dep].ad)}">${c.dak.map((_, t) => `<i data-t="${t}"><u></u></i>`).join('')}</div>`;
/* MAÇ SONU (Seçenek 1 "Son maç"): solda skor şeridi + sonuç + hüküm + 0–90 çizgisi + goller ve ara skor; sağda maçın oyuncusu ve bölümler */
function macSonu(c, kip) {
  const [re, rd] = macRenk(c.ev, c.dep), b = c.ev === S.biz ? 0 : 1, k = c.kupa, sn = k ? ((k.s.kazanan === 'ev' ? c.ev : c.dep) === S.biz ? 'G' : 'M') : Math.sign(c.skor[b] - c.skor[1 - b]) > 0 ? 'G' : c.skor[0] === c.skor[1] ? 'B' : 'M';
  const G = c.ol.filter(o => o.tip === 'gol' || o.tip === 'kirmizi').map(o => ({ s: o.s, tip: o.tip, ad: o.ad, lab: c.dak[o.t], pen: o.pen, ara: o.sk, id: o.id, asist: o.asist ? kisaAd(o.asist) : null }));
  const son = G.filter(o => o.tip === 'gol').at(-1), tutar = !son || (son.ara && son.ara[0] === c.skor[0] && son.ara[1] === c.skor[1]);
  return `<div class="oda mac m1 m1-bitti" data-kip="${kip}" style="--re:${re};--rd:${rd}"><div class="m1-ust"><div class="s1-bant"><h1>Maç sonu</h1><p><span>${k ? `Kupa · ${esc(k.tur)}` : `${c.h}. hafta`} · <b>${esc(K[c.ev].ad)} – ${esc(K[c.dep].ad)}</b></span></p></div></div>
    <section class="s1-panel m1-sonp m1-sonA">${sonPanel({ ev: c.ev, dep: c.dep, skor: c.skor, sonuc: sn, ust: k ? 'Kupa' : `${c.h}. hafta`, yan: `Maç sonu · ${c.ev === S.biz ? 'İç saha' : 'Deplasman'}`, G, araVar: tutar, id: 1, hk: hukum(c), ek: kupaSon(c) })}</section>
    <div class="m1-sag">${yildizKart(c)}${kipSec(c, kip)}${akisBol()}
      <section class="pano m-ist"><h2>İstatistik</h2><h3 class="m1-mom-b">Baskı · dakika dakika</h3>${momHtml(c)}<div class="mom-alt"><p id="momB">Çubuklara dokun, o dakikayı gör</p></div><div id="ist"></div><p class="dip">Oyunun kendi maç simülasyonu.</p></section>${macHarita(c)}<section class="pano m-puan">${puanlar(c)}</section></div></div>`;
}
function canli() {
  const c = S.canli, [re, rd] = macRenk(c.ev, c.dep), kip = KIPLER(c).some(([k]) => k === ui.macKip) ? ui.macKip : 'akis'; /* seçili bölüm bu halde yoksa akış: puanlar yalnız maç sonunda, harita yalnız haritaVar(c) iken */
  if (c.bitti) return macSonu(c, kip);
  return `<div class="oda mac canli m1-canli" data-kip="${kip}" style="--re:${re};--rd:${rd}">
    <section class="tv${ikiB() ? ' iki' : ''}"><canvas id="tv" role="img" aria-label="${ikiB() ? 'Üstten 2B saha' : 'Maç yayını'}"></canvas><canvas id="radar" aria-hidden="true"></canvas><b class="soz" id="soz"></b><div class="gor-s" role="group" aria-label="Maç görünüşü"><button data-e="gorunum:2b" aria-pressed="${ikiB()}">2B saha</button><button data-e="gorunum:yayin" aria-pressed="${!ikiB()}">TV yayını</button></div>${bant(c)}</section>
    <section class="pano ms">${M.oburMaclar ? '<button class="obr" id="obr" data-e="obur"></button>' : ''}
      <p class="spk" id="spk" aria-live="polite"></p>${momHtml(c)}
      <div class="mom-alt"><p id="momB"></p><div class="ikili hiz" role="group" aria-label="Hız">${[1, 2, 4].map(h => `<button data-e="hiz:${h}" aria-pressed="${(c.hiz || 1) === h}" aria-label="${h} kat hız">${h}×</button>`).join('')}</div></div></section>${seritKur()}
    ${kipSec(c, kip)}${akisBol()}
    <section class="pano m-ist"><h2>İstatistik</h2><div id="ist"></div><p class="dip">Oyunun kendi maç simülasyonu. Şutun yeri ve sonucu kayıttan; öbür oyuncuların sahadaki yeri temsilîdir.</p></section>${macHarita(c)}</div>`;
}
export const macOda = () => (S.canli && S.asama !== 'hazirlik' ? canli() : onu());

const POP = { gol: 'Gol!', kurtaris: 'Kurtarış', direk: 'Direk!', korner: 'Korner', sari: 'Sarı kart', kirmizi: 'Kırmızı kart', penkacti: 'Penaltı kaçtı', sakat: 'Sakatlık', devre: 'Devre' };
/* maç yalnız izlenirken akar: başka odada, açık sayfada, telefon kilitliyken ve sahne oynarken saat durur */
const perdeler = new Set(); E.macMesgul = () => perdeler.size > 0; /* saati durduran işler: her iş kendi kaydını açar, kendi kapatır */ const acikSayfa = () => ['#sayfa', '#karar'].some(q => $(q)?.classList.contains('acik'));
E.macPerde = () => { const is = {}; perdeler.add(is); return () => perdeler.delete(is); };
Object.defineProperty(UI, 'perde', { get: () => perdeler.size > 0 || ui.oda !== 'mac' || document.hidden || acikSayfa() });
let sonT = -9, sahne = null, ysSantra = null; E.macDakika = () => sonT;   /* ysSantra: devre arası düdüğü çalan maç; sonraki dakika ikinci yarı santrayla başlar */
function sozYaz(m, o) { const z = $('#soz'); if (!z) return; z.textContent = m; z.className = 'soz' + (o?.tip === 'kirmizi' ? ' krm' : o?.tip === 'sari' ? ' sr' : ''); if ((o?.tip === 'kirmizi' || o?.tip === 'sakat') && o.ad) z.insertAdjacentHTML('beforeend', `<small>${esc(o.ad)}</small>`); canlandir(z, [{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .18 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-6px)' }], { duration: o?.tip === 'kirmizi' ? 2600 : 1250, fill: 'none' }); if (az()) { z.style.opacity = 1; setTimeout(() => { z.style.opacity = ''; }, 900); } }
/* sahnede oynanacak pozisyon: gol ve penaltı her zaman; gerisi maçın önemine ve hıza göre. Eşik = pozisyonun gol ihtimali */
const ESIK = [{ direk: 0, kurtaris: .3, disari: .3 }, { direk: 0, kurtaris: .12, disari: .16 }, { direk: 0, kurtaris: .05, disari: .07 }];
const HEP = o => o.tip === 'gol' || o.tip === 'penkacti';
export const sahnelik = (o, hiz, duzey = 1) => { if (HEP(o)) return true; const e = ESIK[duzey - (hiz === 2 ? 1 : 0)]; return hiz < 4 && !!e && e[o.tip] != null && (o.xg ?? 0) >= e[o.tip]; };
export const dakikaSahne = (yeni, hiz, duzey) => { const h = yeni.filter(HEP); if (h.length) return h; const q = yeni.filter(o => sahnelik(o, hiz, duzey)).sort((a, b) => (b.xg ?? 0) - (a.xg ?? 0))[0]; return q ? [q] : []; };
const POP_SIRA = ['kirmizi', 'devre', 'sakat', 'penkacti', 'direk', 'kurtaris', 'sari', 'korner'];
const onemYaz = () => { const e = $('#momB'), c = S.canli, o = M.onem && !c.bitti && M.onem(c, sonT); if (!e || !o) return; const y = `<b>${o.ad}</b>${o.neden}`; if (e.dataset.y !== y) { e.dataset.y = y; e.innerHTML = y; } };
const IZ = ['gol', 'kirmizi', 'sari', 'degisiklik'];
function skorYaz(sk, tam) { $$('#bant .r').forEach((el, i) => { if (el.textContent === String(sk[i])) return; el.textContent = sk[i]; if (!tam) canlandir(el, [{ transform: 'translateY(-60%) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: ITIS }); }); }
/* öbür sahalar şeridi: anlık sıran + skorlar; son gol öne geçer. Dokununca tam liste (o sırada maç durur) */
/* spiker satırı: son cümle; önemli olan önemsizi hemen indirir, yoksa cümle en az 1,7 sn okunur */
let spk = { z: 0, x: null }, spkS = 0;
function spkYaz(c, t, tam) {
  const el = $('#spk'); if (!el || t < 0) return; clearTimeout(spkS); const L = anlat(c).filter(x => x.t <= t), an = L.filter(x => x.t === t).sort((a, b) => ONCE[b.tip] - ONCE[a.tip])[0] || L.at(-1); if (!an || (an === spk.x && !tam)) return;
  const g = performance.now() - spk.z, kalan = 1700 / Math.max(1, (c.hiz || 1) / 2) - g; if (!tam && spk.x && kalan > 0 && ONCE[an.tip] <= ONCE[spk.x.tip]) { spkS = setTimeout(() => { if (S.canli === c && !c.bitti) spkYaz(c, sonT, false); }, kalan + 20); return; }
  spk = { z: performance.now(), x: an }; el.className = 'spk' + (an.s === undefined ? '' : an.s ? ' d' : ' e') + (an.tip === 'gol' ? ' gl' : ''); el.innerHTML = `<i>${kesme(c.dak[an.t])}</i><span>${esc(an.y)}</span>`; if (!tam) canlandir(el.lastChild, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
}
/* tribün: baskı, tehlike ve maçın önemi arttıkça uğultu yükselir */
const stadSesi = (c, t) => { const i = Math.max(0, t); return Math.min(.95, .22 + Math.abs(c.mom[i] || 0) * .34 + (c.topIz[i][3] ? .22 : 0) + (M.onem ? M.onem(c, t).duzey : 1) * .07); };
let oburSon = '';
const gizli = () => !!S.skorGizli;
/* öbür maçların küçük formaları: her takım kendi iç saha forması (yalnız tanıma içindir) */
const minik = ki => forma(ki, { w: 64 }, 'm1-minik');
function oburYaz(tam) {
  const o = $('#obr'), c = S.canli; if (!o || c.bitti) return; if (gizli()) { if (oburSon !== 'g' || tam) o.innerHTML = '<span class="obr-s"><small>Öbür maçlar</small><b>Gizli</b></span><i class="ok">' + IK.sag + '</i>'; oburSon = 'g'; o.setAttribute('aria-label', 'Öbür maçların skoru gizli'); return; }
  const L = M.oburMaclar(sonT), an = JSON.stringify(L.map(x => x.skor)) + skorAn(c, sonT); if (an === oburSon && !tam && o.firstChild) return; const ilk = oburSon === '' || oburSon === 'g' || tam; oburSon = an;
  const R = M.canliSira(sonT), sg = x => { const g = x.gol.at(-1); return g ? (g.y2 ? 100 : 0) + g.n : -1; }, yeni = Math.max(...L.map(sg)); const fk = R?.once ? R.once - R.sira : 0; /* kupa maçında lig sırası yok (canliSira null): şerit yalnız öbür kupa maçlarını gösterir */
  o.innerHTML = `${R ? `<span class="obr-s"><small>Anlık sıran</small><b>${R.sira}.${fk ? `<em class="${fk > 0 ? 'iyi' : 'kotu'}">${fk > 0 ? '▲' : '▼'}${Math.abs(fk)}</em>` : ''}</b></span>` : '<span class="obr-s"><small>Kupa</small><b>Öbür maçlar</b></span>'}<span class="obr-l">${L.slice().sort((a, b) => sg(b) - sg(a)).map((x, i) => `<span class="${!ilk && !i && sg(x) === yeni && yeni >= 0 ? 'yeni' : ''}">${minik(x.ev)}<b>${x.skor[0]}–${x.skor[1]}</b>${minik(x.dep)}</span>`).join('')}</span><i class="ok">${IK.sag}</i>`;
  o.setAttribute('aria-label', R ? `Anlık sıran ${R.sira}. Öbür maçları aç` : 'Öbür kupa maçlarını aç'); obrSigdir(o);
}
/* öbür maçlar şeridi: sağa sığmayan ilk skor ve sonrası gizlenir; yarım kesik skor görünmez. Tam liste şeride dokununca açılan sayfada (EY.obur) */
function obrSigdir(o) {
  const l = o?.querySelector('.obr-l'); if (!l) return; const L = [...l.children]; L.forEach(x => x.classList.remove('m1-sigmaz'));
  const sag = l.getBoundingClientRect().right, i = L.findIndex(x => x.getBoundingClientRect().right > sag + .5);
  if (i >= 0) L.slice(i).forEach(x => x.classList.add('m1-sigmaz')); l.classList.toggle('m1-tasti', i >= 0);
}
window.addEventListener('resize', () => obrSigdir($('#obr')));
const golcu = (x, s) => { const o = new Map(); x.gol.filter(q => q.s === s).forEach(q => { const k = q.ad + (q.kk ? '|k' : ''); o.set(k, [...(o.get(k) || []), kesme(q.yazi)]); }); return `<small>${[...o].map(([k, d]) => `${esc(kisaAd(k.split('|')[0]))} ${d.join(', ')}${k.endsWith('|k') ? ' (kendi kalesine)' : ''}`).join('<br>')}</small>`; };
EY.obur = () => {
  const c = S.canli; if (!c || c.bitti) return; const g = gizli(), L = M.oburMaclar(sonT), R = M.canliSira(sonT) /* ekrana çizilen dakika: pozisyon oynarken gol önceden belli olmaz */, dg = `<button class="hap ince" data-e="oburgizle">${g ? 'Skorları göster' : 'Skorları gizle'}</button>`;
  /* 22 Ara (K-035): maç saatinde (UI.duvar) maç bu pencere açıkken de sürüyor (ölçüm: 25 sn’de 3 dakika), pencere ise açıldığı dakikada kalıyor; “bekler” yalnız olağan maçta doğru */
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic obr-p"><h2>Öbür maçlar</h2><p class="dip">${g ? 'Skorlar maçın bitince açılır.' : UI.duvar?.() ? 'Maç gerçek saatle oynanıyor: bu pencere açıkken de sürer, skorlar açtığın dakikada kalır.' : 'Bu pencere açıkken maçın bekler.'}</p>${g ? '' : `<div class="obr-m">${L.map(x => `<div><span>${esc(K[x.ev].ad)}${minik(x.ev)}</span><b>${x.skor[0]} – ${x.skor[1]}</b><span>${minik(x.dep)}${esc(K[x.dep].ad)}</span>${x.gol.length ? golcu(x, 0) + golcu(x, 1) : ''}</div>`).join('')}</div>${R ? `<h3>Anlık puan durumu</h3><ol class="obr-t">${R.L.map((x, i) => `<li class="${x.ki === S.biz ? 'biz' : ''}"><i>${i + 1}</i>${minik(x.ki)}<b>${esc(K[x.ki].ad)}</b><em>${x.av > 0 ? '+' : x.av < 0 ? '−' : ''}${Math.abs(x.av)}</em><strong>${x.p}</strong></li>`).join('')}</ol>` : ''}`}${dg}</div>`, 'obur');
};
EY.oburgizle = () => { S.skorGizli = !S.skorGizli; kaydet(); oburSon = ''; sayfaKapat(); oburYaz(true); };
function cizAn(yeni, tam) {
  const c = S.canli; if (!c || ui.oda !== 'mac' || !$('#bant')) return; const t = c.t, sk = skorAn(c, t);
  skorYaz(sk, tam);
  $('#dk').textContent = c.bitti ? 'Maç sonu' : t < 0 ? 'Başlıyor' : kesme(c.dak[t]);
  if (!c.bitti) spkYaz(c, t, tam);
  if (sahne && !c.bitti) { sahne.dakika(t); tribun(stadSesi(c, t)); if (yeni?.some(o => o.tip === 'direk' || o.tip === 'penkacti' || (o.xg >= .3 && o.tip !== 'gol'))) ah(); if (yeni?.some(o => o.tip === 'kirmizi')) { islik(); titre([120]); } const o = yeni?.filter(o => POP[o.tip] && o.tip !== 'gol').sort((a, b) => POP_SIRA.indexOf(a.tip) - POP_SIRA.indexOf(b.tip))[0]; if (o) sozYaz(POP[o.tip], o); }
  sonT = t; oburYaz(tam); onemYaz(); haritaCiz(t, tam);
  const cb = i => { const el = $(`#mom i[data-t="${i}"]`); if (!el) return; const v = c.mom[i] || 0, u = el.firstElementChild; u.style.cssText = `height:${Math.min(50, Math.abs(v) * 50).toFixed(1)}%;${v >= 0 ? 'bottom:50%' : 'top:50%'};background:var(--${v >= 0 ? 're' : 'rd'})`; const L = c.ol.filter(o => o.t === i && IZ.includes(o.tip)); [...el.querySelectorAll('b')].forEach(b => b.remove()); [0, 1].forEach(s => { const o = L.filter(x => x.s === s).sort((x, y) => IZ.indexOf(x.tip) - IZ.indexOf(y.tip))[0]; if (o) el.insertAdjacentHTML('beforeend', `<b class="${o.tip} ${s ? 'd' : 'e'}"></b>`); }); };
  if (tam) for (let i = 0; i <= t; i++) cb(i); else if (t >= 0) cb(t);
  $('#ist').innerHTML = istat(c, t); const ak = $('#akis');
  if (tam) ak.innerHTML = c.ol.filter(o => o.t <= t && gorunur(o)).reverse().map(o => olay(o, c)).join(''); else yeni?.filter(gorunur).forEach(o => { ak.insertAdjacentHTML('afterbegin', olay(o, c)); canlandir(ak.firstElementChild, [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); });
}
/* canlı karar maçı yeniden oynattı: süre değiştiyse momentum çubukları da yenilenir */
E.kararSonrasi = () => { const c = S.canli, m = $('#mom'); if (!m || !c) return; if (m.children.length !== c.dak.length) m.innerHTML = c.dak.map((_, t) => `<i data-t="${t}"><u></u></i>`).join(''); cizAn(null, true); };
E.macAdim = yeni => {
  const c = S.canli; E.seritTazele?.(yeni);
  /* 22 Ara (Opus): ikinci yarı da santrayla başlar (deplasman yapar); önceden oyuncular devre düdüğündeki yerlerinden sürüyordu (santra_olc.py: 5/22 rakip yarıda) */
  if (ysSantra && ysSantra === c) { ysSantra = null; sahne?.santra(1); } if (yeni.some(o => o.tip === 'devre')) ysSantra = c;
  if (yeni.some(o => o.tip === 'basla')) duduk(1); if (yeni.some(o => o.tip === 'devre')) duduk(2); if (yeni.some(o => o.tip === 'bitis')) { duduk(3); titre([30, 60, 30, 60, 90]); }
  if (ui.oda !== 'mac') { if (yeni.some(o => o.tip === 'gol')) E.ust(); return; }
  yeni.forEach(o => { if (o.tip === 'degisiklik') sahne?.gir(o.s, o.ad, o.cikan); if (o.tip === 'kirmizi') sahne?.at(o.s, o.ad); });
  const sh = sahne, oynar = sh && !az(), gl = yeni.filter(x => x.tip === 'gol'), L = oynar ? dakikaSahne(yeni, c.hiz || 1, M.onem ? M.onem(c, sonT).duzey : 1) : gl;
  if (!L.length) { cizAn(yeni, false); return; }
  /* saat durur, pozisyonlar sırayla oynanır, skor top ağlara gidince değişir. Aynı dakikada iki gol varsa ikisi de görülür */
  const is = {}; perdeler.add(is); $('#dk').textContent = kesme(c.dak[c.t]); tribun(.85);
  (async () => {
    for (const [i, o] of L.entries()) {
      if (oynar && sahne === sh) await sh.oynat(o);
      if (S.canli !== c || c.bitti) return;
      if (sahne === sh) { if (i === L.length - 1) cizAn(yeni, false); else if (o.sk) skorYaz(o.sk); } /* oda bu arada yeniden çizildiyse liste zaten tam */
      if (o.tip === 'gol') await golGoster(o, c);
    }
  })().finally(() => perdeler.delete(is));
};
/* görünüm (16 Ara kararı: "üstten 2B canlı saha, FM gibi"): varsayılan 2B saha; yayın kamerası düğmeyle seçilir, seçim kayıtta kalır */
const ikiB = () => (S.gorunum || '2b') === '2b';
/* 22 Ara akşam (kullanıcı, iki görünüş yan yana gösterilince: "ikisi de olsun, seçenek sun"): tek "Yayın" düğmesi yerine iki seçenekli anahtar, seçili olan belli.
   "gorunum:2b" / "gorunum:yayin" seçer; argümansız (eski ölçüm araçları) eskisi gibi değiştirir. Varsayılan 2B (16 Ara) değişmedi. */
EY.gorunum = k => { const y = k === '2b' || k === 'yayin' ? k : ikiB() ? 'yayin' : '2b'; if (y === (S.gorunum || '2b')) return; S.gorunum = y; kaydet(); E.ciz(); };
/* maç süresi: 90 dakika seçilen gerçek sürede oynanır (kullanıcı 16 Ara: 3/5/10/90, varsayılan 5) */
export const sureSec = () => (!M.macSure ? '' : `<div class="ms-sure"><span>Maç süresi</span><div class="ikili" role="group" aria-label="Maç süresi">${M.MAC_SURE.map(d => `<button data-e="macsure:${d}" aria-pressed="${M.macSure() === d}" aria-label="${d} dakika">${d} dk</button>`).join('')}</div></div>`);
EY.macsure = d => { S.macSure = +d; kaydet(); $$('.ms-sure button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'macsure:' + d)); if (S.canli && !S.canli.bitti) basla(); };
E.sonra = E.sonra || {}; E.sonra.mac = () => {
  sonT = -9; sahneDur(); saha2bDur(); sahne = null; const c = S.canli; if (!c) return;
  const cv = $('#tv'); if (cv && !c.bitti && ikiB()) { const cs = getComputedStyle(cv.parentElement), bn = $('#bant'); sahne = saha2bAc(cv, c, { ust: parseFloat(cs.getPropertyValue('--ust')) || 56, alt: bn ? bn.offsetHeight + 14 : 60, dur: () => acikSayfa() || document.documentElement.classList.contains('gol-an') }); }
  else if (cv && !c.bitti) { const kz = [0, 1].map(s => c.ol.filter(o => o.s === s && o.t <= c.t)); sahne = sahneAc(cv, $('#radar'), c, xiOf, { ortam: ortam(S.hafta), stil: M.stil?.sahne ? [c.ev, c.dep].map((ki, s) => M.stil.sahne(ki, xiOf(ki))) : null, hiz: () => c.hiz || 1, renk: macRenk(c.ev, c.dep), dur: () => acikSayfa() || document.documentElement.classList.contains('gol-an') }); kz.forEach((L, s) => L.forEach(o => { if (o.tip === 'degisiklik') sahne.gir(s, o.ad, o.cikan); if (o.tip === 'kirmizi') sahne.at(s, o.ad); })); }
  cizAn(null, true); window.__sahne = sahne; E.macOdasi?.(); if (!c.bitti) (window.requestIdleCallback || setTimeout)(() => golHazirla(c).catch(() => 0)); else golBirak();
};

/* GOL: golcü sahneye girer, saat durur, stat patlar; dokununca geçer */
E.golAni = () => {}; /* golleri macAdim sırayla gösterir */
function golGoster(g, c) {
  if (ui.oda !== 'mac') return; const q = golSahnesi(g, c, c.hiz || 1); if (!q) return golPano(g, c); const d = document.documentElement, biz = (g.s ? c.dep : c.ev) === S.biz; kukreme(biz); titre(biz ? [40, 60, 90] : 60); d.classList.add('gol-an');
  return q.soz.then(() => { d.classList.remove('gol-an'); sahne?.santra(1 - g.s); }, () => golPano(g, c));
}
/* duran pano: kendi kalesine gol, WebGL2 yok ya da hareket azaltılmış. Takım kimliği maç forması (deplasmandaki takım deplasman formasıyla) */
function golPano(g, c) {
  const ki = g.s === 0 ? c.ev : c.dep, biz = ki === S.biz, p = OYUNCU.get(g.id), [re, rd] = macRenk(c.ev, c.dep);
  kukreme(biz); titre(biz ? [40, 60, 90] : 60); const d = document.documentElement; d.classList.add('gol-an');
  const el = document.createElement('div'); el.className = 'gol ' + (biz ? 'biz' : 'rakip'); el.style.setProperty('--tr', g.s === 0 ? re : rd); el.setAttribute('role', 'status');
  el.innerHTML = `<b class="gol-y">Gol</b>${p ? sirt(p, 540) : ''}<div class="gol-b">${kitK(ki, c.ev, c.dep, 'arma')}<span><b class="${adBoy(g.ad)}" lang="${p ? dil(p) : 'tr'}">${esc(g.ad)}</b><small>${kesme(c.dak[g.t])} · ${esc(K[c.ev].ad)} ${g.sk[0]}–${g.sk[1]} ${esc(K[c.dep].ad)}</small></span></div>`;
  document.body.append(el); return new Promise(tamam => { let b = false; const son = () => { if (b) return; b = true; tamam(); d.classList.remove('gol-an'); sahne?.santra(1 - g.s); if (az()) el.remove(); else { const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); a.onfinish = () => el.remove(); } };
  setTimeout(() => el.addEventListener('pointerdown', son), 150); setTimeout(son, biz ? 2300 : 1700); });
}

EY.hiz = h => { const c = S.canli; if (!c || c.bitti) return; c.hiz = S.hiz = +h; kaydet(); basla(); $$('.hiz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'hiz:' + h)); };
EY.mackip = k => { ui.macKip = k; $('.oda.mac').dataset.kip = k; $$('.mk-kip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'mackip:' + k)); canlandir($({ akis: '.m-akis', istat: '.m-ist', har: '.m-har', puan: '.m-puan' }[k]), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); };
EY.akistumu = (_, b) => { ui.akisTumu = !ui.akisTumu; b.setAttribute('aria-pressed', ui.akisTumu); b.textContent = ui.akisTumu ? 'Önemlileri göster' : 'Hepsini göster'; cizAn(null, true); };
/* momentum: parmağı gezdir, o dakikayı oku */
let tr = false; const oku = e => { const m = $('#mom'), c = S.canli; if (!m || !c || c.t < 0) return; const r = m.getBoundingClientRect(), t = kirp(Math.floor((e.clientX - r.left) / r.width * c.dak.length), 0, c.t), v = c.mom[t] || 0; $$('#mom .sc').forEach(x => x.classList.remove('sc')); $(`#mom i[data-t="${t}"]`).classList.add('sc');
  const AD = { gol: o => `gol, ${kisaAd(o.ad)}`, kurtaris: () => 'şut, kaleci kurtardı', direk: () => 'direk', disari: () => 'şut dışarı', sut0: () => 'şut savunmadan döndü', korner: () => 'korner', faul: () => 'faul', sari: o => `sarı kart, ${kisaAd(o.ad)}`, kirmizi: o => `kırmızı kart, ${kisaAd(o.ad)}`, penkacti: () => 'penaltı kaçtı', sakat: o => `sakatlık, ${kisaAd(o.ad)}`, degisiklik: o => `${kisaAd(o.ad)} girdi` }, L = c.ol.filter(o => o.t === t && AD[o.tip]).map(o => `${K[o.s ? c.dep : c.ev].ad} ${AD[o.tip](o)}`);
  $('#momB').innerHTML = `<b>${kesme(c.dak[t])}</b> ${esc(L.length ? L.join(' · ') : Math.abs(v) < .12 ? 'oyun dengede' : `${K[v > 0 ? c.ev : c.dep].ad} ${Math.abs(v) > .5 ? 'bastırıyor' : 'üstün'}`)}`; };
document.addEventListener('pointerdown', e => { if (e.target.closest('#mom')) { tr = true; oku(e); } }); window.addEventListener('pointermove', e => { if (tr) oku(e); }, { passive: true }); ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => { tr = false; }));
