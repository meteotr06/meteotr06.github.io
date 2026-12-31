

import * as M from '../motor.js?v=46167438648147';
import { YAYIN } from '../yayin.js?v=46167438648147';
 
const YENI_MAC = true;
import { formaUrl, haritaTuval, macKiti, macRenk, numara, parcaKit } from '../gorsel.js?v=46167438648147';
import { saha2bAc, saha2bDur } from './saha2b-c.js?v=46167438648147';
import { cizerAc } from './saha-ciz.js?v=46167438648147';
import { EN_COK, golAnBit, golAnHedef, golAnKur, golAnOynat, golAnSec3, golAnSira, golAtakAcik, uyar, uyarAtak } from './gol-an.js?v=46167438648147';
import { akisPlan, BUYUK, oynaKat } from './akis-c.js?v=46167438648147';
const YM = YENI_MAC ? await import('./mac-yeni.js?v=46167438648147') : null; if (YM && YAYIN) YM.yuzsuz();
const MG = YM ? await import('./mac-giris.js?v=46167438648147') : null;
import { sesAcik, sesDegis, tribun, duduk, kukreme, ah, islik } from '../ses.js?v=46167438648147';

const C = window.C;
 
if (!document.querySelector('link[href*="mac-ekran.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./mac-ekran.css' + new URL(import.meta.url).search, import.meta.url).href; document.head.appendChild(l); }
const K = M.K;
const tr1 = (x) => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const kisa = (ki) => K[ki].kisa || K[ki].ad;
const iki = (a, b) => { const t = a + b; return t > 0 ? (a / t) * 100 : 50; };
 
const cubuk = (a, b, ra, rb) => `<span class="kars-cubuk${a + b > 0 ? '' : ' bos'}" aria-hidden="true"><i style="width:${iki(a, b).toFixed(1)}%;background:${C.renkCss(ra)}"></i><i style="background:${C.renkCss(rb)}"></i></span>`;
const formHtml = (f) => `<span class="form">${f.map((r) => `<span class="cip ${r}" title="${r === 'G' ? 'galibiyet' : r === 'B' ? 'beraberlik' : 'mağlubiyet'}">${r}</span>`).join('')}</span>`;
const gucHtml = (b, k) => `<span class="guc"><b>${b}</b><small>${k}</small></span>`;
const CINS = { kontra: 'kontratak', korner: 'korner', penalti: 'penaltı', serbest: 'serbest vuruş' };
 
const NEDEN = { 'taze guc': 'taze güç', hucum: 'hücum', sakat: 'sakatlık', 'skoru koru': 'skoru koru', 'devre arasi': 'devre arası', kartli: 'kartlı oyuncu', 'kaleci atildi': 'kaleci atıldı', emir: 'teknik direktör kararı' };
 
const dkYaz = (c, t) => String(c.dak[t] || '').replace(/'/g, '’');
 
const OYUN_SIRA = ['savunma', 'dengeli', 'hucum'];
const yz = (v) => { const n = Math.round((v - 1) * 1000) / 10; return n ? `${n > 0 ? '+' : '−'}%${String(Math.abs(Math.abs(n) >= 10 ? Math.round(n) : n)).replace('.', ',')}` : 'aynı'; };
const etkiDuz = ([a, b]) => `gol şansımız ${yz(a)}, rakibinki ${yz(b)}`;
const etkiYaz = ([a, b]) => `Gol şansımız <b class="${a > 1.0005 ? 'iyi' : a < 0.9995 ? 'kotu' : ''}">${yz(a)}</b>, rakibinki <b class="${b < 0.9995 ? 'iyi' : b > 1.0005 ? 'kotu' : ''}">${yz(b)}</b>`;
const etkin = (s) => Math.round((M.anlikHam || M.anlik)(s.p) * s.k);  
const kok = () => document.getElementById('mac');
const ustEl = () => document.querySelector('header');

function ustBaslik(baslik, sag) {
  const u = ustEl(); u.className = 'ust mac-ust';
  u.innerHTML = `<a class="geri" href="merkez.html" aria-label="Merkeze dön">${C.simge.geri}</a><span class="ust-ad">${C.kacis(baslik)}</span><span class="etiket ust-sag">${C.kacis(sag)}</span>`;
}

export function macGoster(hal) {
  const S = M.S;
  if (S.asama === 'canli' && S.canli && !S.canli.bitti) hal = 'canli';
  else if (hal === 'canli') hal = S.asama === 'bitti' ? 'son' : 'onu';
  if (hal === 'onu' && S.asama === 'bitti') hal = 'son';
  document.body.dataset.hal = hal;
  return hal === 'canli' ? canli() : hal === 'son' ? macSonu() : macOnu();
}

 
async function macOnu() {
  const v = C.motorVeri(), s = v.siradaki, biz = v.biz, k = kok();
  C.vurguKur(biz.renkler[0]);
  if (!s) { ustBaslik('Maç önü', ''); k.innerHTML = '<section class="bolum"><p class="ince">Sıradaki maç yok.</p></section>'; C.anaKur('Merkeze dön', '', () => C.git('merkez.html')); C.hazir(); return; }
  ustBaslik('Maç önü', s.hAd);
  const tb = v.tablo.liste.find((t) => t.id === biz.id), tr = v.tablo.liste.find((t) => t.id === s.rakipId);
  const kit = macKiti(s.ev, s.dep), bizS = s.ev === biz.id ? 0 : 1, rakS = 1 - bizS;
  const fUrl = (ki, si, kl) => C.gecForma(ki, { kt: kl ? kit.kl[si] : kit[si], w: 280 });
  const bek = M.beklenen(s.ev, s.dep), [bG, rG] = bizS === 0 ? [bek.lev, bek.ldep] : [bek.ldep, bek.lev];
  const ilk11 = biz.ilk11.map((y) => ({ y, p: v.kadro.liste.find((p) => p.id === y.oyuncuId) })).filter((x) => x.p);
  const ilkSet = new Set(ilk11.map((x) => x.p.id));
  const bizForma = fUrl(biz.id, bizS), bizKaleci = fUrl(biz.id, bizS, 1);  
  const yerDisi = ilk11.filter((x) => x.p.reytingYuvada < x.p.reytingAnlik);
  const yorgun = ilk11.filter((x) => x.p.kondHam < 70).sort((a, b) => a.p.kondHam - b.p.kondHam).slice(0, 3);
   
  const eksiR = (n) => `−${n}`;
  const uyarilar = [
    yerDisi.length ? `Kendi yerinde oynamayanlar (güç kaybı): ${yerDisi.map((x) => `${C.soyad(x.p.ad)} ${eksiR(x.p.reytingAnlik - x.p.reytingYuvada)}`).join(', ')}` : '',
    yorgun.length ? `Yorgun (kondisyon): ${yorgun.map((x) => `${C.soyad(x.p.ad)} ${x.p.kondisyon}`).join(', ')}` : '',
  ].filter(Boolean);
  const yedekler = v.kadro.liste.filter((p) => !ilkSet.has(p.id)).sort((a, b) => (a.sakat > 0) - (b.sakat > 0) || b.reytingAnlik - a.reytingAnlik);
  const oynayamaz = (p) => (p.ceza > 0 ? `cezalı · ${p.ceza} maç` : `${p.hasta ? 'hasta' : 'sakat'} · ${p.sakat} hafta`);
  const yedekHtml = yedekler.map((p) => `<div class="satir oyuncu${p.sakat > 0 ? ' sakat' : ''}">${C.yuzNo(p, C.kimlikHtml(p.numara || '', p.mevki === 'KL' ? bizKaleci : bizForma))}<span class="satir-orta"><span class="satir-ad">${C.kacis(p.ad)}</span><span class="satir-alt e13${p.sakat > 0 ? ' uyari-yazi' : ''}">${C.MEVKI[p.mevki] || p.mevki} · ${p.sakat > 0 ? oynayamaz(p) : `kondisyon ${p.kondisyon}`}</span></span>${gucHtml(p.reytingAnlik, p.reytingTaban)}</div>`).join('');
  const rakipXI = M.aiXI(s.rakipId).filter((x) => x.p);
  const saha11 = sahaKur([
    ...ilk11.map((x) => ({ p: x.p, m: x.y.mevkiYuvasi, x: x.y.yer[0], y: x.y.yer[1], biz: 1, sol: bizS === 0, guc: x.p.reytingYuvada, kotu: x.p.reytingYuvada < x.p.reytingAnlik, kond: x.p.kondHam, no: x.p.numara, f: x.y.mevkiYuvasi === 'KL' ? bizKaleci : bizForma })),
    ...rakipXI.map((x) => ({ p: x.p, m: x.slot, x: x.x, y: x.y, biz: 0, sol: bizS === 1, guc: Math.round(M.anlikHam(x.p) * x.k), kotu: false, kond: null, no: '', f: fUrl(s.rakipId, rakS, x.slot === 'KL') }))], [biz.dizilis, (rakipXI[0] || {}).diz]);
  const sakatSay = yedekler.filter((p) => p.sakat > 0).length;
  const renk2 = bizS === 0 ? C.ikiRenk(biz.renkler, K[s.rakipId].renk) : C.ikiRenk(K[s.rakipId].renk, biz.renkler), bizR = renk2[bizS], rakR = renk2[1 - bizS];  
  const sure = M.macSure();
   
  const yan = (b, r) => (bizS === 0 ? [b, r] : [r, b]);
  const [T1, T2] = yan({ id: biz.id, ad: biz.ad, kisa: biz.kisa, diz: biz.dizilis, guc: biz.ilk11GucYazi, g: biz.ilk11Guc, bek: bG, renk: bizR, t: tb, f: fUrl(biz.id, bizS), y: 'biz' }, { id: s.rakipId, ad: s.rakip, kisa: s.rakipKisa, diz: (rakipXI[0] || {}).diz || '', on: 'muhtemel ', guc: tr1(s.rakipIlk11Guc), g: s.rakipIlk11Guc, bek: rG, renk: rakR, t: tr, f: fUrl(s.rakipId, rakS), y: 'rak' });
   
  const formaKart = (t, ic) => `<button type="button" class="forma-kart" data-yan="${t.y}" aria-pressed="${t.y === 'biz'}" aria-label="${C.kacis(t.ad)}, ${ic ? 'iç saha' : 'deplasman'}, güç ${t.guc}, ilk 11’i göster"><img src="${t.f}" alt=""><span class="forma-yazi" style="--uz:${Math.max(...String(t.ad).split(/[\s-]+/).map((s) => s.length))}"><b>${C.kacis(t.ad)}</b><span class="e13"><span class="onu-ic">${ic ? 'iç saha' : 'deplasman'}</span><span class="onu-guc">güç ${t.guc}</span></span></span><span class="onu-sec">${t.y === 'biz' ? 'Bizim 11' : 'Rakip 11'}</span></button>`;
  k.innerHTML = `
    <section class="sahne sahne-onu" data-foto>
      <picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="sahne-foto" src="c/stad/gece-dolu-genis-dik.webp" alt="" fetchpriority="high"></picture>
      <div class="sahne-perde"></div>
      <div class="formalar">
        ${formaKart(T1, true)}
        <h1 class="onu-saat"><span class="sahne-yazi">${C.kacis(s.gun)}</span><span class="etiket acik">${C.kacis(s.tarihGun)}</span><span class="etiket acik onu-yer">${s.icSaha ? 'iç saha' : 'deplasman'}</span></h1>
        ${formaKart(T2, false)}
      </div>
      <div class="sahne-ic">
        <p class="etiket acik sahne-ust"><span class="canli-nokta" aria-hidden="true"></span>${C.kacis(s.hAd)} · ${s.icSaha ? 'iç saha' : 'deplasman'}</p>
        <p class="sahne-alt">Maç sen başlatınca başlar, ${sure.toLocaleString('tr-TR')} dakika sürer</p>
      </div>
    </section>
    <section class="mo-kadrolar" aria-label="İki takımın ilk 11’i">
      <div class="mo-kad-bas"><span><img src="${C.arma(T1.id)}" alt=""><b>${C.kacis(T1.kisa)}</b><small>${T1.on || ''}${C.kacis(T1.diz)}</small></span><span class="etiket">İlk 11 · bugünkü güç</span><span class="sag"><small>${T2.on || ''}${C.kacis(T2.diz)}</small><b>${C.kacis(T2.kisa)}</b><img src="${C.arma(T2.id)}" alt=""></span></div>
      ${saha11}
      ${uyarilar.length ? `<div class="yardimci onu-yardimci"><span class="etiket">Yardımcı</span><span>${uyarilar.map((u) => `<span>${C.kacis(u)}</span>`).join('')}</span></div>` : ''}
    </section>
    <div class="sutun"><section class="bolum" aria-label="Karşılaştırma">
      <div class="kars-bas"><span class="kars-takim"><img src="${C.arma(T1.id)}" alt=""><b>${C.kacis(T1.kisa)}</b></span><span class="etiket">Karşılaştırma</span><span class="kars-takim sag"><b>${C.kacis(T2.kisa)}</b><img src="${C.arma(T2.id)}" alt=""></span></div>
      <div class="cizgili kars">
        <div class="kars-satir"><b class="kars-d">${T1.guc}</b><span class="kars-ad">İlk 11 gücü</span><b class="kars-d sag">${T2.guc}</b>
          ${cubuk(T1.g, T2.g, T1.renk, T2.renk)}
          ${biz.gucKisa ? `<p class="e13 ince guc-neden">${C.kacis(biz.gucKisa)}</p>` : ''}</div>
        <div class="kars-satir"><b class="kars-d">${C.fmt(T1.bek, 2)}</b><span class="kars-ad">Beklenen gol</span><b class="kars-d sag">${C.fmt(T2.bek, 2)}</b>
          ${cubuk(T1.bek, T2.bek, T1.renk, T2.renk)}</div>
        ${C.ligBasladi(v) ? `<div class="kars-satir"><b class="kars-d">${T1.t.sira}.</b><span class="kars-ad">Sıra</span><b class="kars-d sag">${T2.t.sira}.</b></div>` : ''}
        <div class="kars-satir"><b class="kars-d">${T1.t.P}</b><span class="kars-ad">Puan</span><b class="kars-d sag">${T2.t.P}</b></div>
        <div class="kars-satir"><b class="kars-d">${T1.t.AG} · ${T1.t.YG}</b><span class="kars-ad">Attığı · yediği</span><b class="kars-d sag">${T2.t.AG} · ${T2.t.YG}</b></div>
        ${T1.t.form.length + T2.t.form.length ? `<div class="kars-satir"><span class="kars-d">${formHtml(T1.t.form)}</span><span class="kars-ad">${Math.max(T1.t.form.length, T2.t.form.length) === 1 ? 'Son maç' : `Son ${Math.max(T1.t.form.length, T2.t.form.length)} maç`}</span><span class="kars-d sag">${formHtml(T2.t.form)}</span></div>` : ''}
      </div>
    </section>
    <section class="bolum" aria-label="Maç süresi">
      <div class="bolum-bas"><span class="etiket">Maç süresi · gerçek dakika</span></div>
      <div class="dilim" role="group" aria-label="Maç süresi">${M.MAC_SURE.map((d) => `<button type="button" data-sure="${d}" aria-pressed="${d === sure}">${d} dk</button>`).join('')}</div>
      <button class="dg-oto" type="button" data-ses role="switch" aria-checked="${sesAcik()}"><span><b>Stat sesi</b><small class="e13">Tribün uğultusu, düdük ve gol sesi</small></span><i aria-hidden="true"></i></button>
    </section></div>
    <div class="sutun"><section class="bolum" aria-label="Maç kararları" id="mac-karar">${kararHtml(s.kupa)}</section></div>
    <div class="sutun"><section class="bolum" aria-label="Rakibe bakış"><div class="bolum-bas"><span class="etiket">${C.kacis(s.rakip)}</span></div>${rakipBak(s.rakipId)}</section>
    <section class="bolum" aria-label="Yedekler">
      <div class="bolum-bas"><span class="etiket">Yedekler · ${yedekler.length} oyuncu${sakatSay ? ` · ${sakatSay} oynayamaz` : ''}</span><span class="etiket">bugün · normal</span></div>
      <div class="cizgili ilk11">${yedekHtml}</div>
    </section></div>
    ${C.KUNYE}
    <div class="alt-bosluk"></div>`;
  C.kimlikleriBoya(k);
  const FK = [...k.querySelectorAll('.forma-kart')], genis = matchMedia('(min-width: 1000px)'), kilit = () => FK.forEach((b) => { b.disabled = genis.matches; }); kilit(); genis.onchange = kilit; FK[0].medya = genis;
  FK.forEach((b) => b.addEventListener('click', () => { k.querySelector('.mo-saha').dataset.yan = b.dataset.yan; FK.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  k.querySelectorAll('[data-sure]').forEach((b) => b.addEventListener('click', () => {
    M.S.macSure = Number(b.dataset.sure); M.kaydet();
    k.querySelectorAll('[data-sure]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const alt = k.querySelector('.sahne-alt'); if (alt) alt.textContent = `Maç sen başlatınca başlar, ${M.macSure().toLocaleString('tr-TR')} dakika sürer`;
  }));
   
  k.querySelector('#mac-karar').addEventListener('click', (e) => { const b = e.target.closest('[data-tv],[data-pr]'); if (!b || b.disabled) return; const r = b.dataset.tv ? C.tavirSec(b.dataset.tv) : C.primSec(b.dataset.pr); if (!r.tamam) { C.bildir('Seçilemedi', r.sebep); return; } const q = b.dataset.tv ? `[data-tv="${b.dataset.tv}"]` : `[data-pr="${b.dataset.pr}"]`, ky = window.scrollY; macOnu(); window.scrollTo(0, ky); k.querySelector(q)?.focus({ preventScroll: true }); });
  k.querySelector('[data-ses]').addEventListener('click', (e) => e.currentTarget.setAttribute('aria-checked', String(sesDegis())));
   
  if (yeniIste() && !YM.telefonMu()  ) { const kz = setTimeout(() => { YM.isit(); const g = Math.max(320, innerWidth - (GENIS.matches ? 400 : 0)); YM.onHazirla({ anahtar: onAnahtar(s.ev, s.dep, kit), kit: kitDizi(kit), kisa: [kisa(s.ev), kisa(s.dep)], W: g, H: Math.max(240, innerHeight - 56) }); }, 900); C.temizle(() => { clearTimeout(kz); setTimeout(() => { if (M.S.asama !== 'canli' && !yuruyor && !document.querySelector('.mo-saha')) YM.onBirak(); }, 50); }); }
  C.anaKur('Maça çık', `${s.gun} · ${sure.toLocaleString('tr-TR')} dakikalık maç`, () => yuruyus(s));
  C.hazir();
}



const daral = (t) => .84 + .16 * t / 100, sahaNk = (x, y) => [50 + (x - 50) * daral(y), y];
function sahaKur(L, diz) {
  const yol = (P, k) => `<path d="M${P.map(([x, y]) => sahaNk(x, y).map((n) => n.toFixed(2)).join(' ')).join('L')}${k ? 'Z' : ''}"/>`;
  const cember = (rx, ry) => yol(Array.from({ length: 41 }, (_, i) => [50 + rx * Math.cos(i * Math.PI / 20), 50 + ry * Math.sin(i * Math.PI / 20)]), 1), don = (P) => P.map(([x, y]) => [y, x]);
  const cizgi = (cv) => { const g = cv ? don : (P) => P; return yol([[1, 1], [99, 1], [99, 99], [1, 99]], 1) + yol(g([[1, 50], [99, 50]])) + [[[21, 1], [21, 16], [79, 16], [79, 1]], [[37, 1], [37, 6], [63, 6], [63, 1]], [[21, 99], [21, 84], [79, 84], [79, 99]], [[37, 99], [37, 94], [63, 94], [63, 99]]].map((P) => yol(g(P))).join('') + (cv ? cember(9, 14) : cember(14, 9)); };
  const yari = yol([[1, 1], [99, 1], [99, 99], [1, 99]], 1) + yol([[21, 99], [21, 68], [79, 68], [79, 99]]) + yol([[37, 99], [37, 88], [63, 88], [63, 99]]) + yol(Array.from({ length: 21 }, (_, i) => [50 + 14 * Math.cos(i * Math.PI / 20), 1 + 17 * Math.sin(i * Math.PI / 20)]));  
  const nokta = L.map((o) => { const u = Math.max(0, Math.min(1, (96 - o.y) / 84)); return { o, a: sahaNk(...(o.sol ? [5 + u * 41, 7 + o.x * .86] : [95 - u * 41, 7 + (100 - o.x) * .86])), b: sahaNk(6 + o.x * .88, 91 - u * 81) }; });
   
  const ac = (P, n, kw, kh, ust, alt) => { for (let tur = 0; tur < 40; tur++) { let v = 0; for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const p = P[i][n], q = P[j][n], dx = p[0] - q[0], dy = p[1] - q[1], ex = kw - Math.abs(dx), ey = kh - Math.abs(dy); if (ex <= .05 || ey <= .05) continue; v = 1; if (ey / kh <= ex / kw) { const g = (dy < 0 ? -1 : 1) * ey / 2; p[1] += g; q[1] -= g; } else { const g = (dx < 0 ? -1 : 1) * ex / 2; p[0] += g; q[0] -= g; } } P.forEach((k) => { k[n][0] = Math.max(kw / 2 + 1, Math.min(99 - kw / 2, k[n][0])); k[n][1] = Math.max(ust, Math.min(alt, k[n][1])); }); if (!v) break; } };
  ac(nokta, 'a', 6.4, 19.8, 11, 89); ac(nokta.filter((k) => k.o.biz), 'b', 24, 16.6, 9, 91); ac(nokta.filter((k) => !k.o.biz), 'b', 24, 16.6, 9, 91);
  const yer = (o) => { const { a, b } = nokta.find((k) => k.o === o); return `--x:${a[0].toFixed(2)}%;--y:${a[1].toFixed(2)}%;--dx:${b[0].toFixed(2)}%;--dy:${b[1].toFixed(2)}%`; };
  return `<div class="mo-saha" data-yan="biz" role="list"><span class="mo-diz" role="presentation">${C.kacis(diz[0] || '')}</span><span class="mo-diz rakip" role="presentation">${C.kacis(diz[1] || '')}<small>muhtemel</small></span><svg class="k-zemin yatay" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${cizgi(1)}</svg><svg class="k-zemin dikey" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${yari}</svg>
    ${L.map((o) => { const y = C.yuz(o.p, 'yuz-saha'), k = o.kond === null ? 0 : Math.max(0, Math.min(100, Math.round(o.kond))); return `<div class="mo-oy${o.biz ? '' : ' rakip'}" role="listitem" style="${yer(o)}" aria-label="${C.kacis(o.p.ad)}, ${C.kacis(C.MEVKI[o.m] || o.m)}, bugünkü güç ${o.guc}${o.kond === null ? '' : `, kondisyon ${k}`}"><span class="k-karo${y ? '' : ' formali'}">${y || C.kimlikHtml(o.no || '', o.f, null, 'sirt')}<span class="k-oy-guc${o.kotu ? ' uyari-yazi' : ''}">${o.guc}</span>${o.kond === null ? '' : `<span class="k-karo-kond${k < 70 ? ' dusuk' : ''}"><i style="width:${k}%"></i></span>`}</span><span class="k-oy-alt"><span class="k-oy-ad${C.Soyad(o.p.ad).length > 9 ? ' uzun' : ''}">${C.kacis(C.Soyad(o.p.ad))}</span></span></div>`; }).join('')}</div>`;
}
 
const yz1 = (v) => `%${String(Math.round(v * 10) / 10).replace('.', ',')}`;
const TAVIR_YAZI = { normal: () => 'Olağan güçle oynarsın, sonraki maçlara etkisi yok.', sezonunMaci: (a) => `Bu maç güç +${yz1(a.sezonunMaciGuc * 100)}. Karşılığında sonraki ${a.sezonunMaciMac} maç moral −${a.sezonunMaciMoral}.`, rahat: (a) => `Bu maç güç −${yz1(a.rahatGuc * 100)}. Yorgunlar daha az yorulur, sonraki ${a.rahatMac} maç moral +${a.rahatMoral}.` };
 
function rakipBak(r) {
  const T = M.tehlikeli(r), b = M.S.biz, G = Object.entries(M.S.sonuclar || {}).flatMap(([h, L]) => L.filter((x) => (x.ev === b && x.dep === r) || (x.ev === r && x.dep === b)).map((x) => ({ h: +h, ...x }))).sort((x, y) => x.h - y.h);
  return `<div class="cizgili rk-bak">${T && T.p ? `<div class="satir">${C.yuz(T.p, 'yuz-k') || `<img class="t-arma" src="${C.arma(r)}" alt="">`}<span class="satir-orta"><span class="etiket">En tehlikelisi</span><span class="satir-ad">${C.kacis(T.p.ad)}</span></span><span class="guc"><b>${Math.round(T.n)}</b><small>${C.kacis(T.alt)}</small></span></div>` : ''}
    ${G.map((x) => `<div class="satir"><span class="satir-simge">${C.simge.duduk}</span><span class="satir-orta"><span class="satir-ad">${C.kacis(kisa(x.ev))} ${x.eg}–${x.dg} ${C.kacis(kisa(x.dep))}</span><span class="satir-alt e13">${x.h}. hafta · bu sezon aranızda</span></span></div>`).join('')}</div>`;
}
 
function oburHtml(c) {
  const t = gor.t === c.t ? c.t - 1 : c.t, L = t >= 0 ? M.oburMaclar(t) : []; if (!L.length) return ''; const sr = M.canliSira(t);
  return `<div class="bolum-bas c-olay-bas"><span class="etiket">Öbür maçlar</span>${sr ? `<span class="etiket">böyle biterse ${sr.sira}. sıradayız</span>` : ''}</div>
    <ol class="t-liste hafta-mac">${L.map((x) => `<li class="hm"><span class="hm-ev">${C.kacis(kisa(x.ev))}<img src="${C.arma(x.ev)}" alt=""></span><b class="hm-skor">${x.skor[0]}–${x.skor[1]}</b><span class="hm-dep"><img src="${C.arma(x.dep)}" alt="">${C.kacis(kisa(x.dep))}</span></li>`).join('')}</ol>`;
}
 
function puanHtml(c, ev, dep) {
  if (!c || !c.puan || !c.puan.length) return ''; const sut = (ki) => c.puan.filter((x) => x.ki === ki).sort((a, b) => b.v - a.v).map((x) => { const p = M.OYUNCU.get(x.id), ek = [x.gol ? `${x.gol} gol` : '', x.asist ? `${x.asist} asist` : ''].filter(Boolean).join(' · '); return `<li><span><b>${C.kacis(C.soyad(p ? p.ad : x.ad || ''))}</b><small>${ek || C.kacis(p ? C.MEVKI[p.mevki] || '' : '')}</small></span><strong class="${x.v >= 7 ? 'iyi-yazi' : x.v < 6 ? 'uyari-yazi' : ''}">${tr1(x.v)}</strong></li>`; }).join('');
  return `<section class="bolum mo-puanlar" aria-label="Oyuncu puanları"><div class="bolum-bas"><span class="etiket">Oyuncu puanları</span><span class="etiket">10 üzerinden</span></div><div class="mo-iki">${[ev, dep].map((ki) => `<div><p class="mo-tk"><img src="${C.arma(ki)}" alt=""><b>${C.kacis(kisa(ki))}</b></p><ol>${sut(ki)}</ol></div>`).join('')}</div></section>`;
}
function kararHtml(kupa) {
  const { tavir: t, prim: p, para } = C.macKarar(), ps = (p.soz && p.soz.kademe) || 'yok', x = p.kademeler.find((q) => q.kod === ps), AD = { yok: 'Yok', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' };
   
  return `${kupa ? '' : `<div class="bolum-bas"><span class="etiket">Maç tavrı</span><span class="etiket">sezonun maçı hakkın ${t.hak}</span></div>
    <div class="dilim" role="group" aria-label="Maç tavrı">${t.liste.map((q) => `<button type="button" data-tv="${q.kod}" aria-pressed="${t.secili === q.kod}"${q.kod === 'sezonunMaci' && !t.hak && t.secili !== q.kod ? ' disabled' : ''}>${C.kacis(q.ad)}</button>`).join('')}</div><p class="e13 ince">${TAVIR_YAZI[t.secili](t.ayar)}</p>`}
    <div class="bolum-bas"><span class="etiket">Galibiyet primi</span><span class="etiket">kasa ${C.kacis(para(p.kasa))}</span></div>
    <div class="dilim" role="group" aria-label="Galibiyet primi">${p.kademeler.map((q) => `<button type="button" data-pr="${q.kod}" aria-pressed="${ps === q.kod}"${q.kasayaSigar ? '' : ' disabled'}>${AD[q.kod] || C.kacis(q.ad)}</button>`).join('')}</div><p class="e13 ince">${x && x.oran ? `Bu maç güç +${yz1(x.gucEtkisi)}. Kazanırsan ${C.kacis(para(x.galibiyette))}, kazanamazsan ${C.kacis(para(x.beraberlikte))} ödersin.` : 'Prim sözü yok, kasadan para çıkmaz.'}${p.kademeler.some((q) => !q.kasayaSigar) ? ' Soluk seçeneği kasan karşılamıyor.' : ''}</p>`;
}

 
let yuruyor = false;
 
const yardimciUygula = () => { const c = M.S.canli; if (c && !c.bitti && c.t < 0 && !yardimciAcik() && !c.emirler.some((x) => x.eylem === 'otomatik')) M.mudahale.uygula({ eylem: 'otomatik', ac: false }); };
function yuruyus(s) {
  if (M.S.asama !== 'hazirlik') { C.git('mac.html?hal=canli'); return; }
  const eski = document.querySelector('.ana-alan'); if (eski) eski.remove();
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = document.createElement('div'); o.className = 'yuruyus';
  o.innerHTML = `<picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img src="c/stad/gece-dolu-genis-dik.webp" alt=""></picture><div class="yuruyus-yazi"><p class="etiket">${C.kacis(s.hAd)}</p><div class="yuruyus-takim">${[s.ev, s.dep].map((i) => `<p class="yuruyus-ad"><img src="${C.arma(i)}" alt="">${C.kacis(K[i].ad)}</p>`).join('')}</div><p class="yuruyus-alt">Takımlar sahaya çıkıyor.</p></div>`;
  document.body.appendChild(o); o.getBoundingClientRect(); o.classList.add('acik');
   
  yuruyor = true; const z0 = performance.now(), ac = () => { yuruyor = false; C.git('mac.html?hal=canli'); setTimeout(() => { o.classList.add('bitti'); setTimeout(() => o.remove(), 500); }, az ? 200 : 500); }, bit = () => setTimeout(ac, Math.max(0, (az ? 250 : 1600) - (performance.now() - z0)));
  setTimeout(async () => { try { await M.macaCikParcali(() => new Promise((r) => setTimeout(r)), true, yardimciAcik() ? null : { eylem: 'otomatik', ac: false }); } catch (e) { console.error(e); bit(); return; } setTimeout(() => { try { yardimciUygula(); } finally { bit(); } }, 30); }, az ? 60 : 380);
}

 
const RAKIP_GOL = true;   let golAnTaraf = -1, golAnNo = null, golAnKurtaris = 0;  
 
function sahadaki(c, s, o) {
  const ki = s ? c.dep : c.ev, L = (ki === M.S.biz ? M.bizXI() : M.aiXI(ki)).filter((x) => x.p).map((x) => ({ id: x.p.id, kl: x.slot === 'KL' }));
  for (const e of c.ol) { if (e.s !== s || e.t > o.t || (e.t === o.t && (e.sn ?? 1e9) > (o.sn ?? 1e9))) continue; const i = L.findIndex((x) => x.id === (e.tip === 'degisiklik' ? e.cikanId : e.id)); if (i < 0) continue; if (e.tip === 'degisiklik') L[i].id = e.id; else if (e.tip === 'kirmizi' || (e.tip === 'sakat' && !c.ol.some((x) => x.tip === 'degisiklik' && x.s === s && x.cikanId === e.id))) L.splice(i, 1); }
  if (!L.some((x) => x.kl)) { const y = L.find((x) => o.kl && (M.OYUNCU.get(x.id) || {}).ad === o.kl) || L.find((x) => (M.OYUNCU.get(x.id) || {}).mevki === 'KL'); if (y) y.kl = true; }
  return L;
}
 
const golAnYer = (o) => { if (typeof o.x !== 'number' || typeof o.y !== 'number') return null; const u = o.x > 52.5, z = u ? 105 - o.x : o.x, x = u ? o.y - 34 : 34 - o.y; return z >= 0 && Math.hypot(x, z) < 40 ? [+x.toFixed(2), +z.toFixed(2)] : null; };
 
function golAnKisi(c, o) {
  const kisi = (id, bizim) => { const p = M.OYUNCU.get(id); return p ? { ad: C.soyad(p.ad), no: (bizim ? numara(p) : golAnNo && golAnNo(id)) || '' } : null; };
  const takim = [o.s, 1 - o.s].map((s, sav) => { const L = sahadaki(c, s, o), R = Array(11).fill(null), b = (s ? c.dep : c.ev) === M.S.biz, al = (id) => { const i = L.findIndex((x) => x.id === id); return i < 0 ? null : L.splice(i, 1)[0].id; }, kl = L.find((x) => x.kl); if (kl) R[0] = kisi(al(kl.id), b);
    if (!sav) { al(o.id); R[8] = kisi(o.id, b); if (o.asistId && al(o.asistId)) R[3] = kisi(o.asistId, b); } for (const i of [3, 5, 6, 4, 7, 9, 10, 1, 2, 8]) if (!R[i] && L.length) R[i] = kisi(L.shift().id, b); return R; });
  let h = 0; for (const x of String(o.id)) h = (h * 31 + x.charCodeAt(0)) >>> 0;  
   
  const kor = o.tip === 'kurtaris' && c.ol.some((x) => x.tip === 'korner' && x.s === o.s && x.yr === o.yr && x.sn >= o.sn && x.sn - o.sn < 5.3);
  return { tur: o.tip === 'kurtaris' ? 'kurtaris' : o.tip === 'disari' ? 'aut' : 'gol', hedef: o.tip === 'gol' ? null : golAnHedef(o), atak: uyarAtak(o) && (c.hiz || 1) < 2 && golAtakAcik() ? 1 : 0, tut: o.tip === 'kurtaris' && !kor ? 1 : 0, yon: h % 4 === 0 ? 1 : 0, rakip: o.s === golAnTaraf ? 0 : 1, yer: o.pen ? [0, 11] : golAnYer(o), pen: o.pen ? 1 + (h + o.t * 3) % 8 : 0, takim, ad: takim[0][8]?.ad, no: takim[0][8]?.no };
}
let sahne = null, cizer = null, golAcik = false;
 
const GENIS = window.matchMedia('(min-width: 1000px) and (min-height: 600px)');
 
let dgAcik = false, oyAcik = false, soruAcik = false, dg = { c: null, g: null, etki: null, son: '' };
const perdeKur = () => { M.UI.perde = dgAcik || oyAcik || soruAcik; };
const OLAY_AD = { gol: 'Gol', sari: 'Sarı kart', kirmizi: 'Kırmızı kart', degisiklik: 'Değişiklik', devre: 'Devre arası', bitis: 'Maç bitti', direk: 'Direk', kurtaris: 'Kurtarış', disari: 'Dışarı', penkacti: 'Penaltı kaçtı', sakat: 'Sakatlık' };
const ONEMLI = new Set(['gol', 'sari', 'kirmizi', 'degisiklik', 'devre', 'bitis', 'sakat', 'penkacti', 'direk']);
const POZ_SON = { kurtaris: 'vurdu, kaleci kurtardı', disari: 'vurdu, top dışarı gitti', direk: 'vurdu, top direkten döndü', penkacti: 'penaltıyı kaçırdı', sut0: 'vurdu, savunma önledi' };  
const olayMetni = (c, o) => {
  const t = o.s === undefined ? '' : `${kisa(o.s ? c.dep : c.ev)} · `;
  if (o.tip === 'gol') return `${t}${o.ad}${o.asist ? ` (asist ${C.soyad(o.asist)})` : ''}${o.pen ? ' · penaltı' : ''} · ${o.sk[0]}–${o.sk[1]}`;
  if (o.tip === 'degisiklik') return `${t}${C.soyad(o.ad)} girdi, ${C.soyad(o.cikan)} çıktı${o.neden ? ` · ${NEDEN[o.neden] || o.neden}` : ''}`;
  if (o.tip === 'devre' || o.tip === 'bitis') return `${o.sk[0]}–${o.sk[1]}`;
  if (POZ_SON[o.tip]) return `${C.soyad(o.ad || '')} ${POZ_SON[o.tip]}`;
  return `${t}${o.ad || ''}`;
};
const bizS = (c) => (c.ev === M.S.biz ? 0 : c.dep === M.S.biz ? 1 : -1);
const titre = (d) => { try { if (navigator.vibrate) navigator.vibrate(d); } catch {   } };



const gor = { t: -1, sn: -1 };
let yeni = null;  
const gorunur = (c) => (yeni ? YM.gorduKur(c, yeni.durum()) : (o) => o.t < c.t || (o.t === c.t && (gor.t !== c.t || (o.tip === 'basla' ? -1 : o.sn ?? 1e9) <= gor.sn)));
const skorGor = (c) => { const g = gorunur(c); let s = [0, 0]; for (const o of c.ol) if (o.tip === 'gol' && g(o)) s = o.sk; return s; };
const istatGor = (c) => (yeni || gor.t === c.t ? M.istatAn({ ...c, ol: c.ol.filter(gorunur(c)) }, c.t) : M.istatAn(c, Math.max(0, c.t)));



const saat = { kal: 0, z: 0, T: 0, harc: 0, t: -2, mac: '', an: '', plan: null, bek: 0 };
const sira = { no: 0, acik: false, gecen: 0, tavan: 0, gec: false };
const ekranda = () => !!(sahne && document.getElementById('c-tv'));
let carpan = 1;  
const kayit = (tur, o, ek) => { if (Array.isArray(window.__anKayit)) window.__anKayit.push({ z: performance.now(), tur, tip: o && o.tip, t: o && o.t, sn: o && o.sn, id: o && o.id, ...ek }); };  
function planla(c) {
  const top = M.macSure() * 60000, hiz = c.hiz || 1, n = c.dak.length, mac = [M.S.sezonNo, c.h, c.ev, c.dep, c.kupa ? 1 : 0].join('|');
  if (saat.mac !== mac || c.t < saat.t) { saat.mac = mac; saat.harc = top * (c.t + 1) / n; saat.plan = null; } saat.t = c.t;  
  const an = [mac, c.emirler.length, hiz, top, c.ol.length].join('|'); if (saat.plan && saat.an === an) return saat.plan;
  const taban = Math.min(340, top / n / hiz);  
  saat.plan = akisPlan(c, { bas: c.t + 1, butce: Math.max((n - c.t - 1) * taban, (top - saat.harc) / hiz), top: top / hiz, hiz, biz: bizS(c) }); saat.an = an; if (ekranda()) { formaHazirla(c); golAnSirala(c); } return saat.plan;
}
const bosta = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 200);
let formaIs = 0;
const golAnSirala = (c) => { if (golAnTaraf < 0) return; try { const S = golAnSec3(c.ol); golAnSira(c.ol.filter((o) => o.t > c.t && o.id && (uyar(o) || S.has(o))).map((o) => { const { tur, yon, tut, yer, pen, hedef, atak } = golAnKisi(c, o); return { tur, yon, tut, yer, pen, hedef, atak }; })); } catch (h) { console.warn('gol sahnesi sırası:', h); } };
function formaHazirla(c) { const no = ++formaIs, L = c.ol.filter((o) => o.tip === 'gol' && o.t > c.t), bir = () => { if (no !== formaIs || !ekranda() || !L.length) return; golForma(L.shift(), c); bosta(bir); }; bosta(bir); }
 
let bekMod = '', giris = null;  
function bekKart(mod, c) {
  const kap = document.getElementById('saha-kap'); let e = document.getElementById('bek-kart'); if (mod === bekMod && (!mod || e)) return; bekMod = mod; if (giris && mod !== 'bekle') { giris.bit(!kap); giris = null; } if (!mod || !kap) { if (e) e.remove(); return; }
  if (mod === 'bekle' && yeni && c.t <= 1) { if (!giris) try { giris = MG.girisAc({ kap, C, M, c }); } catch (h) { console.error('giriş açılamadı', h); } if (giris) return; }
  if (!document.getElementById('bek-stil')) { const st = document.createElement('style'); st.id = 'bek-stil'; st.textContent = `.bek-kart{position:absolute;z-index:3;left:50%;top:50%;width:min(420px,calc(100% - 24px));transform:translate(-50%,-50%);padding:16px 18px;border-radius:18px;background:#0B1116;box-shadow:0 0 0 1px rgba(255,255,255,.1);color:#E9EDF1}.bek-kart.yazi{padding:14px 16px;text-align:center}.bek-kart>p{margin:0;font-weight:600}.bek-iki{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin:12px 0 0}.bek-iki div{min-width:0}.bek-iki b{display:flex;align-items:center;gap:8px;margin-bottom:6px}.bek-iki img{width:22px;height:22px;object-fit:contain}.bek-iki span{display:block;font-size:14px;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bek-cubuk{position:relative;height:4px;margin-top:14px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}.bek-cubuk i{position:absolute;inset:0 65% 0 0;border-radius:2px;background:#E9EDF1;animation:bek-git 1.4s ease-in-out infinite alternate}@keyframes bek-git{to{transform:translateX(186%)}}@media (prefers-reduced-motion:reduce){.bek-cubuk i{animation:none;right:0;opacity:.5}}`; document.head.appendChild(st); }
  if (!e) { e = document.createElement('div'); e.id = 'bek-kart'; e.setAttribute('role', 'status'); kap.appendChild(e); } e.className = 'bek-kart' + (mod === 'yazi' ? ' yazi' : c.t > 1 ? ' kisa' : '');
  if (mod === 'yazi') { e.innerHTML = '<p>Saha görüntüsü gelmedi, maç yazıyla sürüyor</p>'; return; }
    e.innerHTML = `<p>${c.t > 1 ? (([a, b]) => `${C.kacis(K[c.ev].kisa || K[c.ev].ad)} ${a}–${b} ${C.kacis(K[c.dep].kisa || K[c.dep].ad)}, ${c.t + 1}. dakikadan sürüyor`)(M.skorAn(c, c.t)) : 'Takımlar sahaya çıkıyor'}</p><div class="bek-cubuk"><i></i></div>`; if (c.t > 1) return;
  Promise.resolve(M.sahaIz(.02)).then((r) => { if (!r || bekMod !== 'bekle' || !e.isConnected || e.querySelector('.bek-iki')) return; const ad = (o) => { const q = M.OYUNCU.get(o.id); return q ? C.soyad(q.ad) : ''; }, L = [c.ev, c.dep].map((ki) => r.m2.oyuncular.filter((o) => o.basladi && (o.takim === r.m2.ev) === (ki === c.ev)).map(ad).filter(Boolean)); if (L.some((l) => l.length !== 11)) return;
    const k = document.createElement('div'); k.className = 'bek-iki'; k.innerHTML = [c.ev, c.dep].map((ki, i) => `<div><b><img src="${C.arma(ki)}" alt="">${C.kacis(K[ki].kisa || K[ki].ad)}</b>${L[i].map((x) => `<span>${C.kacis(x)}</span>`).join('')}</div>`).join(''); e.querySelector('p').after(k); }).catch(() => {});
}
function nabiz() {
  const c = M.S.canli, s = performance.now(), dt = Math.min(1000, s - saat.z); saat.z = s; if (!c || c.bitti || M.UI.perde || document.hidden || yuruyor) return;
  if (yeni) { bekKart(yeni.hazir() ? '' : 'bekle', c); return; }  
  if (sira.acik) { sira.gecen += dt; if (sira.gecen > sira.tavan) { kayit('takildi'); siraBoz(); } return; }  
   
  if (ekranda() && !sahne.hazir()) { saat.bek += dt; bekKart(saat.bek > 60000 ? 'yazi' : saat.bek > 700 ? 'bekle' : '', c); if (saat.bek <= 60000) return; } else { saat.bek = 0; bekKart('', c); }
  saat.kal -= dt; if (saat.kal <= 0) { planla(c); M.adim(true); }
  if (!sira.acik && saat.kal > 0 && saat.kal < 250) { clearTimeout(saat.T); saat.T = setTimeout(nabiz, saat.kal); }
}
M.UI.duvar = () => !!M.S.canli && !M.S.canli.bitti; M.UI.duvarAdim = nabiz;
 
function siraBoz() { sira.no++; if (cizer) cizer.odak(null); if (sira.acik) saat.kal = 800; sira.acik = false; sira.gec = false; gor.t = -1; isik(0); }

function canli() {
  const S = M.S, c = S.canli, k = kok(), biz = S.biz;
  C.vurguKur(K[biz].renk[0]); siraBoz(); yardimciUygula();
   
  const u = ustEl(), tkR = C.ikiRenk(K[c.ev].renk, K[c.dep].renk).map((r) => C.renkCss(r)), takimHtml = (ki, i) => `<span class="tabela-takim${i ? ' dep' : ''}" style="--tk:${tkR[i]}"><img src="${C.arma(ki)}" alt=""><b>${C.kacis(kisa(ki))}</b><span class="me-kk" id="me-kk${i}" aria-hidden="true"></span></span>`; u.className = 'ust mac-ust tabela-ust me-ust';
  u.innerHTML = `<a class="geri" href="merkez.html" aria-label="Merkeze dön; maç sürer">${C.simge.geri}</a>
    <div class="tabela" aria-live="polite">${takimHtml(c.ev, 0)}<b class="tabela-skor" id="skor"></b>${takimHtml(c.dep, 1)}</div>
    <b class="dakika" id="dakika"><span id="dk-yazi"></span></b>`;
  k.innerHTML = `
    <section class="canli-ekran me">
      <div class="saha-kap" id="saha-kap"><canvas id="c-tv" role="img" aria-label="Maç sahası. Dokun: oynayan anı geç"></canvas>
        <i class="me-isik" id="me-isik" aria-hidden="true"></i>
        <div class="saha-katman" aria-hidden="true"><span class="o-etiket" id="topcu"></span></div><div class="kesme" id="kesme"></div>
        <p class="tekrar-yazi" aria-hidden="true">Tekrar</p><p class="gec-yazi" aria-hidden="true">Geç${C.simge.atla}</p>
        <div class="ara-kart" id="ara-kart" hidden></div></div>
      <div class="canli-alt me-dok" id="me-dok" style="--ev:${tkR[0]};--dep:${tkR[1]}">
        <div class="me-hat">
          <button type="button" class="me-baski" data-k="olay" aria-label="Maçın gidişi. Dokun: istatistik, olaylar, ses, sonuca atla">
            <span class="me-egri"><svg id="me-egri" viewBox="0 0 ${c.dak.length} 24" preserveAspectRatio="none" aria-hidden="true"><path class="ev"/><path class="dep"/></svg><b class="me-yari" style="left:${(c.b1 / c.dak.length * 100).toFixed(1)}%"></b><i class="me-simdi" id="k-sure"></i><span id="z-olay"></span></span>
            <span class="me-ok">${C.simge.asagi}</span></button>
          <div class="an-bant" id="an-bant" role="status" aria-live="polite"></div>
        </div>
        <div class="me-kol" role="group" aria-label="Maç yönetimi">
          ${kolHtml('oyun', 'Oyun planı', C.simge.baski)}
          ${kolHtml('degis', 'Değişiklik', C.simge.degis)}
          <button class="kontrol" type="button" id="arac-hiz"></button>
        </div>
        <div class="me-karar" id="me-karar" role="group" aria-label="Yardımcının önerisi" aria-hidden="true"><p aria-live="polite"></p><div class="me-iki"></div></div>
        <div class="me-karar" id="c-sakat" role="group" aria-label="Sakatlık: yerine kim girsin" aria-hidden="true"></div>
      </div>
    </section>
    <div class="tepsi me-t" id="c-tepsi" role="dialog" aria-modal="false" aria-label="Olaylar ve istatistik" aria-hidden="true">
      <div class="tepsi-bas"><button class="tepsi-kapat" type="button" aria-label="Kapat">${C.simge.kapat}</button></div>
      <div class="me-kay"><div class="c-tepsi-ic" id="c-tepsi-ic"></div>${C.KUNYE}</div>
      <div class="me-arac" role="group" aria-label="Maç araçları"><button type="button" id="arac-ses"></button><button type="button" data-k="atla">${C.simge.atla}<span>Sonuca atla</span></button></div>
    </div>
    <div class="tepsi tepsi-oyun me-t" id="c-oyun" role="dialog" aria-modal="false" aria-label="Oyun planı" aria-hidden="true">
      <div class="tepsi-bas"><p class="dg-bas"><b>Oyun planı</b><span>saat durdu · seçince maç sürer</span></p><button class="tepsi-kapat" type="button" aria-label="Kapat">${C.simge.kapat}</button></div>
      <div class="oyun-sec" id="oyun-sec" role="group" aria-label="Oyun planı"></div>
    </div>
    <div class="tepsi me-t" id="c-degis" role="dialog" aria-modal="false" aria-label="Değişiklik" aria-hidden="true">
      <div class="tepsi-bas"><p class="dg-bas" id="dg-bas"></p><button class="tepsi-kapat" type="button" aria-label="Kapat">${C.simge.kapat}</button></div>
      <div class="dg-govde" id="dg-govde"></div>
    </div>`;
  let golEl = document.getElementById('gol-ekran');
  if (!golEl) { golEl = document.createElement('div'); golEl.id = 'gol-ekran'; golEl.className = 'gol-ekran'; golEl.setAttribute('role', 'alert'); golEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(golEl); }
  golEl.onclick = () => { if (sira.acik) sira.gec = true; else golKapat(); };
  const cv = document.getElementById('c-tv');
  const kit = macKiti(c.ev, c.dep), bizL = K[biz].kadro.filter((p) => numara(p)), ilk = new Set(M.bizXI().map((x) => (x.p || x).id));
   
  const yerNo = (() => { const N = { KL: [1], SGB: [2], SLB: [3], STP: [4, 5, 6], DOS: [6, 8], OS: [8, 6, 10], OOS: [10, 8], SGK: [7], SLK: [11], SNT: [9, 10, 11] }, m = new Map(), dolu = new Set(), X = M.aiXI(c.ev === biz ? c.dep : c.ev).filter((s) => s.p); let son = 12;
    for (const s of X) { const n = (N[s.slot] || []).find((x) => !dolu.has(x)); if (n) { m.set(s.p.id, n); dolu.add(n); } } for (const s of X) if (!m.has(s.p.id)) { let n = 2; while (dolu.has(n)) n++; m.set(s.p.id, n); dolu.add(n); }
    return (id) => { const p = M.OYUNCU.get(id); if (!p || p.ki === biz) return 0; if (!m.has(id)) m.set(id, son++); return m.get(id); }; })();
  const ustten = () => {
  cizer = cizerAc(cv, { c, biz, no: yerNo, kit, renk: macRenk(c.ev, c.dep), gorunum: 'ustten', bant: () => 6, etiket: document.getElementById('topcu'), kesme: document.getElementById('kesme'),
    ad: (id) => { const p = M.OYUNCU.get(id); return p ? C.soyad(p.ad) : ''; }, sirt: bizL.sort((a, b) => ilk.has(b.id) - ilk.has(a.id)).map((p) => ({ id: p.id, no: numara(p), kl: p.mevki === 'KL' })) });
  C.ses?.sar(cizer); golAnNo = yerNo; golAnKurtaris = 0;
   
  golAnTaraf = bizS(c); golAnKur(() => { const b = bizS(c), r = 1 - b, tam = (u) => (u ? new URL(u, document.baseURI).href : null), ki = [c.ev, c.dep]; return { kit: [kit[b], kit[r], kit.kl[b], kit.kl[r]], arma: [tam(C.arma(ki[b])), tam(C.arma(ki[r]))] }; }); golAnSirala(c);
  sahne = saha2bAc(cv, c, { dur: () => !!M.UI.perde || (golAcik && !(saat.plan && saat.plan.gercek)), cizer, an: anYaz }); if (Array.isArray(window.__anKayit)) window.__sahne = () => sahne && sahne.durum();
  };
  const gorKur = () => { if (yeniIste()) { golAnTaraf = -1; yeniKur(c, kit, () => { ustten(); aracYaz(); }); } else { if (YM) YM.onBirak(); ustten(); } }; gorKur();
  cv.addEventListener('click', () => { if (oyAcik) { oyKapat(); return; } if (!sira.acik || M.UI.perde) return; sira.gec = true; sahne.gec(); });
  document.getElementById('me-karar').addEventListener('click', kararTik); isik(0);
  C.temizle(() => { golAnBit(); yeniKapat(); if (giris) { giris.bit(true); giris = null; } bekMod = ''; siraBoz(); krr.an = null; dgAcik = oyAcik = false; soruKapat(); perdeKur(); golKapat(true); saha2bDur(); if (cizer) cizer.bit(); cizer = null; sahne = null; tribun(0); clearTimeout(bantZ); bantB = 0; const g = document.getElementById('gol-ekran'); if (g) g.remove(); });
   
  const tepsi = document.getElementById('c-tepsi'), dgT = document.getElementById('c-degis'), oyT = document.getElementById('c-oyun');
  const yerles = () => { const y = GENIS.matches, icte = tepsi.classList.contains('yanda'); if (y === icte) return; tepsi.classList.remove('acik'); tepsi.classList.toggle('yanda', y); (y ? k.querySelector('.canli-ekran') : k).appendChild(tepsi); tepsi.setAttribute('aria-hidden', String(!y)); if (y) tepsiYaz(); };
  yerles(); GENIS.addEventListener('change', yerles); C.temizle(() => GENIS.removeEventListener('change', yerles));
  const yerYaz = () => { const k = M.S.canli; if (k && !k.bitti && k.t >= 0) M.kaydet(); };  
  const gizli = () => { if (document.hidden) { tribun(0); yerYaz(); } else { saat.z = performance.now(); tribunYaz(); } }; document.addEventListener('visibilitychange', gizli); window.addEventListener('pagehide', yerYaz); C.temizle(() => { document.removeEventListener('visibilitychange', gizli); window.removeEventListener('pagehide', yerYaz); });
  const tepsiAc = (ac) => { if (tepsi.classList.contains('yanda') || (ac && soruAcik)) return; if (ac) { dgKapat(); oyKapat(); } tepsi.classList.toggle('acik', ac); tepsi.setAttribute('aria-hidden', String(!ac)); if (ac) tepsiYaz(); };
  k.querySelector('[data-k="olay"]').addEventListener('click', () => tepsiAc(!tepsi.classList.contains('acik')));
  tepsi.querySelector('.tepsi-kapat').addEventListener('click', () => tepsiAc(false));
  k.querySelector('[data-k="oyun"]').addEventListener('click', () => { if (soruAcik) return; if (oyAcik) { oyKapat(); return; } tepsiAc(false); dgKapat(); oyAc(); });
  oyT.querySelector('.tepsi-kapat').addEventListener('click', oyKapat);
  oyT.querySelector('#oyun-sec').addEventListener('click', (e) => { const b = e.target.closest('[data-plan]'); if (b) oyunUygula(b.dataset.plan); });
  k.querySelector('[data-k="degis"]').addEventListener('click', () => { if (soruAcik) return; if (dgAcik) { dgKapat(); return; } tepsiAc(false); oyKapat(); dgAc(); });
  dgT.querySelector('.tepsi-kapat').addEventListener('click', dgKapat);
  dgT.querySelector('#dg-govde').addEventListener('click', dgTik);
  document.getElementById('c-sakat').addEventListener('click', sakatTik);
   
  const hizB = document.getElementById('arac-hiz'), sesB = document.getElementById('arac-ses'), atlaB = k.querySelector('[data-k="atla"]');
  const aracYaz = () => {
    const h = c.hiz || 1, ses = sesAcik();
    hizB.dataset.hiz = h === 1 ? 2 : h === 2 ? 4 : 1; hizB.setAttribute('aria-label', `Maç hızı ${h} kat. Dokun: ${hizB.dataset.hiz} kat`); hizB.innerHTML = `<span class="k-simge">${C.simge.tempo}</span><span class="k-deger">${h}×</span><span class="k-ad">Hız</span>`;
    sesB.setAttribute('aria-pressed', String(ses)); sesB.setAttribute('aria-label', ses ? 'Stat sesi açık. Dokun: kapat' : 'Stat sesi kapalı. Dokun: aç'); sesB.innerHTML = `${ses ? C.simge.ses : C.simge.sessiz}<span>${ses ? 'Ses açık' : 'Ses kapalı'}</span>`;
  };
  hizB.addEventListener('click', () => { const cc = M.S.canli; if (!cc || cc.bitti) return; const e = cc.hiz || 1; cc.hiz = +hizB.dataset.hiz; if (sira.acik) { carpan *= oynaKat(e) / oynaKat(cc.hiz); sahne.hiz(carpan); } else saat.kal *= e / cc.hiz; M.basla(); aracYaz(); yan(hizB); });
  sesB.addEventListener('click', () => { sesDegis(); aracYaz(); tribunYaz(); yan(sesB); });
   
  let atlaZ = 0; const atlaSil = () => { clearTimeout(atlaZ); delete atlaB.dataset.emin; atlaB.querySelector('span').textContent = 'Sonuca atla'; atlaB.setAttribute('aria-label', 'Sonuca atla: maç hemen biter'); }; atlaSil();
  atlaB.addEventListener('click', () => { if (!atlaB.dataset.emin) { atlaB.dataset.emin = '1'; atlaB.querySelector('span').textContent = 'Maç bitsin mi?'; atlaB.setAttribute('aria-label', 'Maç hemen bitsin mi? Dokun: bitir'); atlaZ = setTimeout(atlaSil, 3000); return; } atlaSil(); siraBoz(); dgKapat(); oyKapat(); soruKapat(); golKapat(true); M.UI.perde = false; const d = M.mudahale.durum(); if (d && !d.oto) M.mudahale.uygula({ eylem: 'otomatik', ac: true }); M.sonucaAtla(); });
  C.temizle(() => clearTimeout(atlaZ));
  saat.z = performance.now(); aracYaz(); yaz(); kararYaz(); tribunYaz();
}
const kolHtml = (k, ad, simge) => `<button class="kontrol" type="button" data-k="${k}"><span class="k-simge">${simge}</span><span class="k-deger"></span><span class="k-ad">${ad}</span></button>`;
function tepsiYaz() {
  const c = M.S.canli, el = document.getElementById('c-tepsi-ic'); if (!c || !el) return;
  const ist = istatGor(c), g = gorunur(c), ol = c.ol.filter((o) => g(o) && ONEMLI.has(o.tip) && o.tip !== 'bitis').reverse();
  const [evR, depR] = C.ikiRenk(K[c.ev].renk, K[c.dep].renk);
  const satir = (ad, e, d, kk = 0) => `<div class="kars-satir"><b class="kars-d">${C.fmt(e, kk)}</b><span class="kars-ad">${ad}</span><b class="kars-d sag">${C.fmt(d, kk)}</b>${cubuk(e, d, evR, depR)}</div>`;
  const topT = ist.top[0] + ist.top[1];
  el.innerHTML = `<div class="kars-bas"><span class="kars-takim"><img src="${C.arma(c.ev)}" alt=""><b>${C.kacis(kisa(c.ev))}</b></span><span class="etiket">${yeni ? yeniDk(c) : dkYaz(c, Math.max(0, c.t))}</span><span class="kars-takim sag"><b>${C.kacis(kisa(c.dep))}</b><img src="${C.arma(c.dep)}" alt=""></span></div>
    <div class="cizgili kars">${topT > 0 ? satir('Topla oynama %', Math.round(ist.top[0] / topT * 100), 100 - Math.round(ist.top[0] / topT * 100)) : ''}${satir('Şut', ist.sut[0], ist.sut[1])}${satir('İsabetli şut', ist.isabet[0], ist.isabet[1])}${satir('Beklenen gol', ist.xg[0], ist.xg[1], 2)}${satir('Korner', ist.korner[0], ist.korner[1])}${satir('Faul', ist.faul[0], ist.faul[1])}${satir('Sarı kart', ist.sari[0], ist.sari[1])}${ist.kirmizi[0] + ist.kirmizi[1] ? satir('Kırmızı kart', ist.kirmizi[0], ist.kirmizi[1]) : ''}</div>
    <div class="bolum-bas c-olay-bas"><span class="etiket">Olaylar</span><span class="etiket">${ol.length}</span></div>
    <div class="cizgili">${ol.length ? ol.map((o) => `<div class="satir gol-satir"><b class="gol-dk sayi">${dkYaz(c, o.t)}</b>${o.s === undefined ? `<span class="satir-simge">${C.simge.duduk}</span>` : `<img class="t-arma" src="${C.arma(o.s ? c.dep : c.ev)}" alt="">`}<span class="satir-orta"><span class="satir-ad">${OLAY_AD[o.tip] || o.tip}</span><span class="satir-alt e13">${C.kacis(olayMetni(c, o))}</span></span></div>`).join('') : '<p class="ince e13 c-bos">Henüz önemli olay yok.</p>'}</div>${oburHtml(c)}`;
}
function yaz() {
  const c = M.S.canli, skorEl = document.getElementById('skor'); if (!c || !skorEl) return;
  const sk = skorGor(c), yazi = `${sk[0]}–${sk[1]}`, n = c.dak.length, g = gorunur(c); if (skorEl.textContent && skorEl.textContent !== yazi) { skorEl.classList.remove('oynadi'); void skorEl.offsetWidth; skorEl.classList.add('oynadi'); } skorEl.textContent = yazi;
  document.getElementById('dk-yazi').textContent = yeni ? yeniDk(c) : c.t < 0 ? '0’' : dkYaz(c, c.t);
   
  const zo = document.getElementById('z-olay'); baskiYaz(c); [0, 1].forEach((i) => { const e = document.getElementById('me-kk' + i), m = c.ol.filter((o) => o.tip === 'kirmizi' && o.s === i && g(o)).length; if (e && +(e.dataset.n || 0) !== m) { e.dataset.n = m; e.innerHTML = '<i></i>'.repeat(m); } });
  if (zo) { const L = c.ol.filter((o) => (o.tip === 'gol' || o.tip === 'kirmizi') && g(o)), an = L.length + '|' + (L.length ? L[L.length - 1].t : ''); if (zo.dataset.an !== an) { zo.dataset.an = an; zo.innerHTML = L.map((o) => `<i class="z-${o.tip}" style="left:${((o.t + .5) / n * 100).toFixed(1)}%${o.tip === 'gol' ? `;background:${C.renkCss(C.ikiRenk(K[c.ev].renk, K[c.dep].renk)[o.s ? 1 : 0])}` : ''}"></i>`).join(''); } }
  const tp = document.getElementById('c-tepsi'); if (tp && (tp.classList.contains('acik') || tp.classList.contains('yanda'))) tepsiYaz();
}
const kararYaz = () => { const d = mdDurum(); kolYaz(d); kararBak(d); };
 
function baskiYaz(c) {
  const el = document.getElementById('me-egri'); if (!el) return; const son = gor.t === c.t ? c.t - 1 : c.t, an = son + '|' + c.emirler.length; if (el.dataset.an === an) return; el.dataset.an = an; const Y = ['', ''];
  for (let i = 0; i <= son; i++) { const m = Math.max(-1, Math.min(1, c.mom[i] || 0)); if (Math.abs(m) > .04) Y[m > 0 ? 0 : 1] += `M${i + .5} ${m > 0 ? 11.5 : 12.5}v${(-Math.sign(m) * Math.sqrt(Math.abs(m)) * 11).toFixed(1)}`; }
  el.children[0].setAttribute('d', Y[0]); el.children[1].setAttribute('d', Y[1]); document.getElementById('k-sure').style.transform = `translateX(${(Math.max(0, Math.min(1, (son + 1) / c.dak.length)) * 100).toFixed(2)}%)`;
}
 
function isik(n, c, s) { const e = document.getElementById('me-isik'); if (!e) return; if (n) e.style.setProperty('--takim', C.renkCss(C.ikiRenk(K[c.ev].renk, K[c.dep].renk)[s ? 1 : 0])); if (e.dataset.n !== String(n)) e.dataset.n = n; }

 
function tribunYaz(ek = 0) { const c = M.S.canli; if (!sesAcik() || !c || !ekranda() || document.hidden) return; tribun(Math.min(.95, .26 + Math.abs(c.mom[Math.max(0, c.t)] || 0) * .3 + ek)); }

 
 
function kisaBant(c, t, s, metin) {
  const el = document.getElementById('an-bant'); if (!el || !metin || performance.now() < bantB) return false; const ki = s === undefined ? null : s ? c.dep : c.ev;
  el.style.setProperty('--takim', ki === null ? 'var(--vurgu)' : C.renkCss(C.ikiRenk(K[c.ev].renk, K[c.dep].renk)[s ? 1 : 0])); el.innerHTML = `<span class="an-sol">${ki === null ? `<span class="an-duduk">${C.simge.duduk}</span>` : `<img src="${C.arma(ki)}" alt="">`}</span><span class="an-orta"><span class="an-satir">${C.kacis(metin)}</span></span>`;
  bantAc(el, 'kisa', 2400); return true;
}
function akisYaz(c, o) { if (o.tip === 'devre') return; kisaBant(c, o.t, o.s, `${OLAY_AD[o.tip] || o.tip}: ${olayMetni(c, o)}`); }
function bantAc(el, sinif, ms) { el.className = `an-bant ${sinif}`; void el.offsetWidth; el.classList.add('acik'); bantB = performance.now() + ms; clearTimeout(bantZ); bantZ = setTimeout(bantKapat, ms); }
let bantZ = 0, bantB = 0;
const KART_S = { sari: '<i class="kart-i"></i>', kirmizi: '<i class="kart-i k"></i>', sakat: '<i class="arti-i"></i>', degisik: '<i class="gir-i"></i>' };
function bantYaz(c, o, { tur, ad, alt = '', p = null, simge = '', sinif = '', ms = 2600, kim = o.s }) {  
  const el = document.getElementById('an-bant'); if (!el) return; const s = kim, ki = s === undefined ? null : s ? c.dep : c.ev;
  el.style.setProperty('--takim', ki === null ? 'var(--vurgu)' : C.renkCss(C.ikiRenk(K[c.ev].renk, K[c.dep].renk)[s ? 1 : 0]));
  const yz_ = p ? C.yuz(p, 'yuz-k') : '', arma = ki === null ? '' : `<img src="${C.arma(ki)}" alt="">`;
  el.innerHTML = `<span class="an-sol">${yz_ || (ki === null ? `<span class="an-duduk">${C.simge.duduk}</span>` : arma)}</span><span class="an-orta"><span class="an-tur">${simge}${yz_ && arma ? arma : ''}${C.kacis(tur)}</span><span class="an-satir"><b>${C.kacis(ad)}</b>${alt ? ` <span>${C.kacis(alt)}</span>` : ''}</span></span>`;
  bantAc(el, sinif, ms);
}
function bantKapat() { if (M.UI.perde) { bantZ = setTimeout(bantKapat, 400); return; } bantB = 0; const el = document.getElementById('an-bant'); if (el) el.classList.remove('acik'); }
 
const yerAdi = (e, dep, x, y) => { const d = dep ? x : 105 - x, u = Math.abs(y - 34); return d <= 16.5 && u <= 20.2 ? 'ceza sahasında' : d <= 32 ? (u <= 20 ? 'ceza sahasının önünde' : 'kanatta') : d <= 50 ? 'rakip yarı sahada' : d <= 70 ? 'orta sahada' : 'kendi sahasında'; };
 
const SOZ = {
  faul: ['faul yaptı', 'rakibine faul yaptı', 'faule başvurdu'], kesme: ['araya girdi', 'pası kesti', 'pas arasına girdi'], kapma: ['topu kaptı', 'topu rakibinden aldı', 'ikili mücadeleyi kazandı'],
  uzaklastirma: ['topu uzaklaştırdı', 'topu savunmadan çıkardı'], hava: ['kafa topunu kazandı', 'hava topunu aldı'], topKaybi: ['topu kaptırdı', 'topu kaybetti'], ofsayt: ['ofsaytta kaldı', 'ofsayta yakalandı'],
};
const sozNo = (e, n) => { let h = Math.floor((e.sn || 0) * 7); for (const k of String(e.id || '')) h = (h * 31 + k.charCodeAt(0)) % 9973; return h % n; };
function anCumle(c, e) {
  const s = K[c.dep].id === e.takim ? 1 : 0, ad = (id, y) => { const p = id && M.OYUNCU.get(id); return p ? C.soyad(p.ad) : C.soyad(y || ''); }, a = ad(e.id, e.ad), k = kisa(s ? c.dep : c.ev);
  if (e.tur === 'korner') return [s, `${k} korner kazandı`]; if (!a) return null;
  if (e.tur === 'sut') return e.sonuc === 'gol' ? null : [s, `${a} ${e.sonuc === 'kurtaris' ? POZ_SON.kurtaris : e.sonuc === 'direk' ? POZ_SON.direk : e.sonuc === 'blok' ? POZ_SON.sut0 : POZ_SON.disari}`];
  const L = SOZ[e.tur]; if (L) return [s, `${a} ${L[sozNo(e, L.length)]}`];
  if (e.tur === 'pas' && e.iyi && e.digerId && e.x2 != null) { const b = ad(e.digerId), y = yerAdi(e, s, e.x2, e.y2); return [s, [`${b} ${y} topla buluştu`, `${b} ${y} pası aldı`, `${a}, topu ${y} ${b} ile buluşturdu`][sozNo(e, 3)]]; }
  return null;
}
const SOZ_VAR = new Set(['sut', 'korner', 'faul', 'ofsayt']);  
function anYaz(t, e, sor) {
  const c = M.S.canli, r = c && SOZ_VAR.has(e.tur) && anCumle(c, e); if (sor || !r) return !!r; if (sira.acik) return true;
  if (kisaBant(c, t, r[0], r[1])) kayit('anlatim', { t, sn: e.sn, tip: e.tur, id: e.id }, { y: r[1] }); return true;
}

 
C.macAdim = () => {
  const c = M.S.canli; if (!c) return; if (yeni && ekranda()) { saat.t = c.t; saat.kal = 800; saat.plan = null; saat.harc = M.macSure() * 60000 * (c.t + 1) / c.dak.length; tribunYaz(); return; }
  const plan = saat.plan, P = plan && plan.P[c.t], ms = P ? P.ms : M.dakikaMs(c);
  saat.kal = ms + Math.max(-250, Math.min(0, saat.kal)); saat.harc += ms * (c.hiz || 1); saat.t = c.t; gor.t = -1; carpan = 1; if (sahne) sahne.hiz(1);
  if (!ekranda()) {
     
    const cn = C.canliOku(), tut = (sec, y) => { const e = document.querySelector(sec); if (e && e.textContent !== y) e.textContent = y; };
    if (cn) { tut('.gs-yazi', cn.dakika); tut('.gs-skor', cn.skorAd); tut('.gs-durum', cn.durum); tut('.ana[data-canli] .ana-alt', cn.yazi); tut('#adim-canli .adim-cevap', cn.yazi); }
    return;
  }
  tribunYaz();
  if (plan && plan.gercek) gercekDakika(c, ms); else if (P && P.an.length) siraOyna(c, P); else sessizDakika(c, P);
};
C.macGol = () => { };  
 
function sessizDakika(c, P) {
  sahneKur(false); yaz(); kararYaz();
  if (P && P.grup) sahne.dakika(c.t, { ms: P.grup.ms }); else if (!P || !P.devam) sahne.dakika(c.t, { ms: P ? P.ms : undefined });
  const o = c.ol.filter((x) => x.t === c.t && ONEMLI.has(x.tip)).pop(); if (o) akisYaz(c, o);
}
 
function gercekDakika(c, ms, arasiz) {
  gor.t = c.t; gor.sn = -1; yaz(); kararYaz(); const L = [];
  if (c.t === c.b1 && !arasiz) { const no = sira.no; sira.gec = false; saat.kal += 9000; duduk(2); araKart(c); bekle(6000, no).then(() => { sira.gec = false; araKapat(); if (no === sira.no && M.S.canli === c && ekranda()) { duduk(1); saat.kal = ms; gercekDakika(c, ms, true); } }); return; }
  for (const o of c.ol) { if (o.t !== c.t || o.sn == null) continue; const sut = o.xg !== undefined, v = sut ? sahne.varis(o) : 0, yakin = o.tip === 'gol' || o.tip === 'direk' || o.tip === 'penkacti' || (sut && o.tip !== 'sut0' && o.xg >= BUYUK);
    if (yakin) L.push([o.sn - 6, () => { sahneKur(true); atakYaz(c, o); }], [o.sn + v + 3.4, () => sahneKur(false)]);
    L.push([o.sn + v, () => { gor.sn = Math.max(gor.sn, o.sn); anSonuc(c, o); yaz(); kararYaz(); if (o.tip === 'sakat' && o.s === bizS(c)) setTimeout(() => sakatSor(c, o), 900); }]);
    if (o.tip === 'gol') L.push([o.sn + v + 1.6, () => { golAfisi(o, c); setTimeout(() => golKapat(), 2900); }]); }
  sahne.dakika(c.t, { ms, tam: true, kanca: L });
}



const SESSIZ = { hazir: () => true, hiz() {}, gec() {}, durum: () => null, dakika() {}, varis: () => 0, oynat: async () => true };
const yeniIste = () => yeniOlur() && YM.yeniSecili();  
const yeniOlur = () => !!YM && (M.macSure() <= 20 || M.macSure() >= 90) && YM.cizebilir();
let yn = null, yeniOl = [];  
const kitDizi = (kit) => [kit[0], kit[1], kit.kl[0], kit.kl[1]].map((k) => ({ ...k, p: parcaKit(k) })), onAnahtar = (ev, dep, kit) => JSON.stringify([ev, dep, kitDizi(kit)]);
const yeniKapat = () => { if (yeni) yeni.bit(); yeni = null; yn = null; };
const yeniDk = (c) => { const d = yeni.durum(); return !d && c.t >= 0 ? dkYaz(c, c.t) : !d || d.tur === 'on' ? 'başlıyor' : d.tur === 'devre' ? 'devre arası' : d.tur === 'son' ? 'maç bitti' : dkYaz(c, YM.dakikaT(c, d.yari, d.sn)); };
const olayIm = (o) => [o.yr, o.sn, o.tip, o.id || '', o.cikanId || '', o.t].join('|');
function yeniKur(c, kit, ustten) {
  const tam = (u) => (u ? new URL(u, document.baseURI).href : null), kt = kitDizi(kit);
  sahne = SESSIZ; cizer = null; saat.plan = null;
  yeni = YM.yeniMacAc({ anahtar: onAnahtar(c.ev, c.dep, kit), kap: document.getElementById('saha-kap'), c, hava: !c.kupa && M.macHavasi ? M.macHavasi(c.h) : null, kayit: () => Promise.resolve(M.sahaIz(.02)).then((r) => { yeniOl = (r && r.m2 && r.m2.olaylar) || []; return r && r.m2; }), hareket: new URL(`../../js/hareket2.js?v=${M._ic.DAMGA}`, import.meta.url).href, sure: M.macSure(),
    adlar: [K[c.ev].ad, K[c.dep].ad], kisa: [kisa(c.ev), kisa(c.dep)], kit: kt, arma: [tam(C.arma(c.ev)), tam(C.arma(c.dep))], no: YM.numaraKur([K[c.ev].kadro, K[c.dep].kadro], numara), foto: (id) => { const p = M.OYUNCU.get(id); return !YAYIN && p && M.DEKUPE.has(id) ? tam(M.fotoUrl(p)) : null; },
    bittiMi: () => M.S.canli !== c || !!c.bitti, dur: () => M.S.canli !== c || !!M.UI.perde || document.hidden || yuruyor, kare: (d) => yeniKare(c, d), hazir: () => bekKart('', c),
    bitti: () => { if (M.S.canli !== c || c.bitti) return; while (c.t < c.dak.length - 1) M.adim(true); M.adim(true); },
    yavas: () => C.bildir('Maç görüntüsü', 'Maç hafifletildi. İstersen üstten görünüme geçebilirsin.', 8000),
     
    tel: () => { if (YM.elleAcik()) { if (!C.zorNot) { C.zorNot = true; C.bildir('Maç görüntüsü', 'Telefonun zorlanıyor, ayarlardan kapatabilirsin', 3500); } return; } YM.yavasNot(); yeniKapat(); sahne = null; ustten(); yaz(); kararYaz(); C.bildir('Maç görüntüsü', 'Telefonun için maç üstten gösteriliyor. Ayarlardan değiştirebilirsin.', 8000); },
    hata: (h, sessiz) => { yeniKapat(); sahne = null; ustten(); yaz(); kararYaz(); if (!sessiz) C.bildir('Maç görüntüsü', 'Saha içi görüntü açılamadı, maç üstten görünümle sürüyor.'); } });
  bekKart('bekle', c);  
}
 
const ANLAT = { kesme: 3, kapma: 3, faul: 3, ofsayt: 3, korner: 3, uzaklastirma: 2, hava: 2, topKaybi: 2, pas: 1 };
let akisZ = 0; const anlatSoz = (c, t, y, s) => { if (kisaBant(c, t, s, y)) akisZ = performance.now() + 2600; };
 
const DURUM_SOZ = { sakatlik: (k, a) => `${a ? a + ' sakatlandı' : 'Bir oyuncu sakatlandı'}, ${k} topu dışarı attı`, kaleci: (k) => `${k} kalecisi de rakip ceza sahasında`, kontra: (k) => `${k} hızlı hücuma çıktı`, sure: (k) => `${k} önde, acele etmiyor` };
function durumSoz(c, d) {
  const a = d.an; if (!a || yn.durum === a.no || !DURUM_SOZ[a.tur] || performance.now() < bantB) return false; yn.durum = a.no; const p = a.id && M.OYUNCU.get(a.id), s = K[c.dep].id === a.takim ? c.dep : c.ev;
  anlatSoz(c, YM.dakikaT(c, d.yari, d.sn), DURUM_SOZ[a.tur](kisa(s), p ? C.soyad(p.ad) : C.soyad(a.ad || '')), s === c.dep ? 1 : 0); return true;
}
function yeniAnlat(c, d) {
  if (durumSoz(c, d)) return;
  if (d.ara || d.bekle || (d.tur !== 'oyun' && d.tur !== 'atak') || performance.now() < Math.max(akisZ, bantB)) return; let en = null;
  const z = d.sn - (d.yari === 2 ? 2700 : 0);   for (const e of yeniOl) { if (e.yari !== d.yari || e.sn > z || e.sn < z - 3.5 || !ANLAT[e.tur]) continue; if (!en || ANLAT[e.tur] >= ANLAT[en.tur]) en = e; }
  if (!en || en === yn.soz || !anYaz(Math.max(0, c.t), en, true)) return; yn.soz = en; anYaz(YM.dakikaT(c, d.yari, en.sn + (d.yari === 2 ? 2700 : 0)), en); akisZ = performance.now() + 2600;
}
function yeniKare(c, d) {
  if (d.vur && C.ses?.cal) for (const v of d.vur) { if (v.tur === 'duduk') { C.ses.cal('duduk-kisa', { guc: .85 }); continue; } const yon = Math.max(-.6, Math.min(.6, (v.x / 105 - .5) * 1.1)); C.ses.cal(v.kafa ? 'kafa' : v.tur === 'sut' ? 'sut' : 'pas', { yon, guc: v.kafa ? 1 : v.tur === 'sut' ? .75 + Math.min(.45, v.uz / 60) : v.tur === 'pas' ? Math.min(1, .34 + v.uz / 48) : .22 }); }  
  if (M.S.canli !== c || c.bitti) return; if (!yn) yn = { an: '', tur: '', sordu: new Set(), gordu: new Set(c.t >= 0 ? c.ol.filter((o) => o.t <= c.t).map(olayIm) : []) };
  const h = YM.hedefDakika(c, d); while (c.t < h && !M.UI.perde) { if (sakatBak(c, c.ol.find((o) => o.tip === 'sakat' && o.t === c.t && o.s === bizS(c)))) return; M.adim(true); }
  const an = [Math.floor(d.sn / 60), d.yari, d.tur, d.gol, d.oldu, c.t, c.emirler.length].join('|'), kucuk = Math.floor(d.sn); if (an === yn.an && kucuk === yn.sn) return; yn.sn = kucuk; yeniAnlat(c, d);
  if (d.tur !== yn.tur) { const once = yn.tur; yn.tur = d.tur; if (once === 'on' || once === 'devre') { duduk(1); anlatSoz(c, once === 'on' ? 0 : c.b1, once === 'on' ? 'Maç başladı' : 'İkinci yarı başladı'); } else if (d.tur === 'devre') duduk(2); else if (d.tur === 'son') { duduk(3); kararKapat();   } }
  const g = gorunur(c), Y = c.ol.filter((o) => g(o) && !yn.gordu.has(olayIm(o))); Y.forEach((o) => yn.gordu.add(olayIm(o))); if (an === yn.an && !Y.length) return; yn.an = an; yaz(); kararYaz();
   
  const SIRA_ = ['gol', 'kirmizi', 'sakat', 'penkacti', 'degisiklik', 'direk', 'sari', 'kurtaris', 'disari', 'sut0'], L = Y.filter((o) => SIRA_.includes(o.tip) && (!['direk', 'kurtaris', 'disari', 'sut0'].includes(o.tip) || !d.ara)).sort((a, b) => SIRA_.indexOf(a.tip) - SIRA_.indexOf(b.tip)); if (!L.length) return;
  const o = L[0]; anSonuc(c, o, o.tip === 'degisiklik' ? L.filter((x) => x.tip === 'degisiklik' && x.s === o.s && x.t === o.t) : undefined); sakatBak(c, L.find((x) => x.tip === 'sakat' && x.s === bizS(c)));
}
 
function sakatBak(c, o) { if (!o || !yn || yn.sordu.has(olayIm(o))) return false; yn.sordu.add(olayIm(o)); sakatSor(c, o); return soruAcik; }

 
const dondur = (o) => o && o.pen || o.tip === 'penkacti' || o.cins === 'penalti';
const ATAK_AD = { kontra: 'Kontratak', korner: 'Korner', serbest: 'Serbest vuruş', penalti: 'Penaltı' };
 
const bekle = (ms, no) => new Promise((coz) => { let kal = ms, z = performance.now(); const bak = () => { const s = performance.now(); if (no !== sira.no || sira.gec) { coz(); return; } if (!M.UI.perde && !document.hidden) kal -= Math.min(250, s - z) * carpan; z = s; if (kal <= 0) coz(); else setTimeout(bak, Math.max(16, Math.min(80, kal))); }; bak(); });
function sahneKur(ac, yakin) { const k = document.getElementById('saha-kap'); if (cizer) cizer.sahne(ac, yakin); if (k) k.dataset.sahne = ac ? '1' : ''; if (!ac) isik(0); }
async function siraOyna(c, P) {
  const no = ++sira.no; Object.assign(sira, { acik: true, gecen: 0, tavan: P.ms * 2.5 + 15000, gec: false }); gor.t = c.t; gor.sn = -1; yaz(); kararYaz(); document.getElementById('saha-kap').dataset.an = '1';
  for (let i = 0; i < P.an.length; i++) { sira.gec = false; if (cizer) cizer.odak(null); kayit('bas', P.an[i].o, { an: P.an[i].tur }); await anOyna(c, P.an[i], P.an[i + 1], no); if (no !== sira.no || M.S.canli !== c) return; kayit('bit', P.an[i].o, { an: P.an[i].tur }); }
  if (cizer) cizer.odak(null); sira.acik = false; sira.gec = false; gor.t = -1; saat.kal = 0; saat.z = performance.now(); const k = document.getElementById('saha-kap'); if (k) k.dataset.an = ''; isik(0); yaz(); kararYaz(); setTimeout(nabiz, 0);  
}
 
const atakYaz = (c, o) => { isik(document.getElementById('saha-kap')?.dataset.sahne === '1' ? 2 : 1, c, o.s); atakBant(c, o); };
const atakBant = (c, o) => bantYaz(c, o, { tur: dondur(o) ? 'Penaltı' : ATAK_AD[o.cins] || 'Atak', ad: K[o.s ? c.dep : c.ev].ad, sinif: 'atak', ms: 12000 });
 
function anSonuc(c, o, L) {
  const s = o.s, ki = s === undefined ? null : s ? c.dep : c.ev, p = o.id ? M.OYUNCU.get(o.id) : null, biz = s === bizS(c), so = (x) => C.soyad(x || ''); kayit('sonuc', o); C.ses?.olay(o, biz); if (o.tip !== 'gol') isik(0);
  const kl = o.kl ? K[s ? c.ev : c.dep].kadro.find((x) => x.ad === o.kl && x.mevki === 'KL') || null : null, tk = ki === null ? '' : K[ki].ad;
  if (o.tip === 'gol') { if (!yeni)   bantYaz(c, o, { tur: 'Gol', ad: o.ad, alt: o.asist ? `asist ${so(o.asist)}` : '', p, sinif: 'gol', ms: 5000 }); kukreme(biz); tribun(sesAcik() ? .95 : 0); titre(biz ? [40, 60, 90] : 60); }
  else if (o.tip === 'kurtaris') { bantYaz(c, o, { tur: 'Kurtarış', ad: so(o.kl) || 'Kaleci', alt: `· vuran ${so(o.ad)}`, p: kl, kim: s ? 0 : 1 }); if (o.xg >= BUYUK) ah(); }
  else if (o.tip === 'disari') { bantYaz(c, o, { tur: 'Dışarı', ad: so(o.ad), alt: 'vurdu', p }); if (o.xg >= BUYUK) ah(); }
  else if (o.tip === 'direk') { bantYaz(c, o, { tur: 'Direk', ad: so(o.ad), alt: 'vurdu', p, sinif: 'direk' }); ah(); titre(40); }
  else if (o.tip === 'penkacti') { bantYaz(c, o, { tur: 'Penaltı kaçtı', ad: so(o.ad), alt: o.isb ? `· kurtaran ${so(o.kl) || 'kaleci'}` : '', p, sinif: 'direk' }); ah(); }
  else if (o.tip === 'sut0') bantYaz(c, o, { tur: 'Savunma önledi', ad: so(o.ad), alt: 'vurdu', p });
  else if (o.tip === 'sari') { bantYaz(c, o, { tur: `Sarı kart · ${tk}`, ad: so(o.ad), p, simge: KART_S.sari, sinif: 'kart' }); if (cizer) cizer.isaret(o.id, 'sari'); duduk(1); }
  else if (o.tip === 'kirmizi') { bantYaz(c, o, { tur: `Kırmızı kart · ${tk}`, ad: so(o.ad), alt: `${o.ikinci ? 'ikinci sarı, ' : ''}${kisiSay(c, s)} kişi kaldılar`, p, simge: KART_S.kirmizi, sinif: 'kirmizi', ms: 3600 }); if (cizer) cizer.isaret(o.id, 'kirmizi'); duduk(1); islik(); titre(60); }
  else if (o.tip === 'sakat') { const y = c.ol.find((x) => x.tip === 'degisiklik' && x.s === s && x.cikanId === o.id); bantYaz(c, o, { tur: `Sakatlık · ${tk}`, ad: so(o.ad), alt: y ? 'devam edemiyor' : `çıktı, ${kisiSay(c, s)} kişi kaldılar`, p, simge: KART_S.sakat, sinif: 'sakat', ms: 3200 }); if (cizer) cizer.isaret(o.id, 'sakat'); duduk(1); }
  else if (o.tip === 'degisiklik') { const Q = L || [o], kim = biz ? (o.neden === 'emir' ? 'senin kararın' : o.neden === 'sakat' ? 'sakatlık' : o.neden === 'kaleci atildi' ? 'kaleci atıldı' : 'yardımcının kararı') : tk; bantYaz(c, o, { tur: `${Q.length > 1 ? `${Q.length} değişiklik` : 'Değişiklik'} · ${kim}`, ad: Q.length > 1 ? Q.map((q) => so(q.ad)).join(', ') : so(o.ad), alt: Q.length > 1 ? 'girdi' : `girdi, ${so(o.cikan)} çıktı`, p, simge: KART_S.degisik, sinif: 'degisik', ms: 3000 }); if (cizer) for (const q of Q) cizer.isaret(q.id, 'giris'); }
}
 
const kisiSay = (c, s) => { const g = gorunur(c); return 11 - c.ol.filter((o) => o.s === s && g(o) && (o.tip === 'kirmizi' || (o.tip === 'sakat' && !c.ol.some((x) => x.tip === 'degisiklik' && x.s === s && x.cikanId === o.id)))).length; };
async function anOyna(c, a, sonraki, no) {
  const o = a.o, surer = () => no === sira.no, k = Math.max(1, saat.plan ? saat.plan.k : 1), hizli = (c.hiz || 1) >= 2, goster = (L) => () => { if (!surer()) return; gor.sn = Math.max(gor.sn, o.sn ?? -1); anSonuc(c, o, L); yaz(); kararYaz(); };
   
  const pen = (once, sonra) => { const w0 = once + sonra, hz = Math.max(hizli ? 1.2 : 1, w0 / (a.oyna / k / 1000) / Math.sqrt(k)), w = a.oyna / 1000 * hz; return { ms: a.oyna, once: Math.max(.8, w - sonra), sonra }; };
  if (['gol', 'direk', 'poz', 'atak'].includes(a.tur)) {
    const yakin = a.tur !== 'atak', v = sahne.varis(o); sahneKur(yakin); atakYaz(c, o); tribunYaz(yakin ? .24 : .1);
    await sahne.oynat(o, { ...pen(dondur(o) ? 3.4 : yakin ? 6 : 5.2, yakin ? 2.5 : 2.1), kanca: [[v, goster()]] }); if (!surer()) return; if (gor.sn < o.sn) goster()();
    if (a.tur === 'gol') {
      sira.gec = false; let golAnOldu = false; if (uyar(o) && (RAKIP_GOL || o.s === golAnTaraf) && golAnTaraf >= 0 && o.id && M.OYUNCU.get(o.id)) { golAcik = true; golAnOldu = !!(await golAnOynat(() => sira.gec || !surer(), golAnKisi(c, o))); golAcik = false; if (!surer()) return; sira.gec = false; }
      golAfisi(o, c); await bekle(a.dur, no); golKapat(!surer()); if (!surer()) return;
      if (a.tekrar && !golAnOldu && !sira.gec && !document.hidden) { const kp = document.getElementById('saha-kap'); kp.dataset.tekrar = '1'; sahneKur(true, true); await sahne.oynat(o, { tekrar: true, once: 1.9, sonra: v + .6, ms: a.tekrar }); kp.dataset.tekrar = ''; if (surer()) sahneKur(true); }
      return;
    }
    const yakinda = sonraki && sonraki.o.yr === o.yr && sonraki.o.sn - o.sn < 10;
     
    if (!yakinda && !hizli && golAnTaraf >= 0 && golAnKurtaris < EN_COK && M.OYUNCU.get(o.id) && golAnSec3(c.ol).has(o)) { sira.gec = false; golAcik = true; if (await golAnOynat(() => sira.gec || !surer(), golAnKisi(c, o))) golAnKurtaris++; golAcik = false; if (!surer()) return; sira.gec = false; }
    if (!yakinda) await bekle(a.dur, no); return;
  }
  if (a.tur === 'sari' || a.tur === 'kirmizi' || a.tur === 'sakat') {
    if (cizer) cizer.odak(o.id); sahneKur(a.tur !== 'sari'); await sahne.oynat(o, { ...pen(3, a.tur === 'sari' ? 1 : 1.5), kanca: [[0, goster()]] }); if (!surer()) return; if (gor.sn < o.sn) goster()();
    await bekle(a.dur, no); if (surer() && a.tur === 'sakat' && o.s === bizS(c)) await sakatSor(c, o); return;
  }
  if (a.tur === 'degisik') { sahneKur(false); await sahne.oynat(o, { ...pen(1, 2.4), kanca: [[0, goster(a.L)]] }); if (surer() && gor.sn < o.sn) goster(a.L)(); await bekle(a.dur, no); return; }
  if (a.tur === 'korner') { sahneKur(false); gor.sn = Math.max(gor.sn, o.sn); yaz(); if (await sahne.oynat(o, { ...pen(2, 3.6), korner: true, kanca: [[-1.6, () => { if (surer()) { kayit('sonuc', o); bantYaz(c, o, { tur: 'Korner', ad: K[o.s ? c.dep : c.ev].ad, sinif: 'atak', ms: 3000 }); tribunYaz(.12); } }]] })) await bekle(a.dur, no); return; }
  if (a.tur === 'basla' || a.tur === 'ikinci') {
    const ik = a.tur === 'ikinci'; sahneKur(false); gor.sn = Math.max(gor.sn, 0); duduk(1); kayit('sonuc', o); yaz();
    bantYaz(c, { t: c.t }, { tur: ik ? 'İkinci yarı' : 'İlk düdük', ad: ik ? 'Takımlar yer değiştirdi' : `${K[c.ev].ad} – ${K[c.dep].ad}`, ms: a.oyna }); await sahne.oynat({ yr: ik ? 2 : 1, sn: 0, t: c.t }, { ms: a.oyna, once: 0, sonra: a.oyna / 1000 * (hizli ? 2 : 1.3) }); return;
  }
  if (a.tur === 'devre') { gor.sn = 1e9; duduk(2); kayit('sonuc', o); yaz(); kararYaz(); araKart(c); kararBak(undefined, true); await bekle(a.dur, no); araKapat(); return; }
  if (a.tur === 'bitis') { gor.sn = 1e9; duduk(3); kayit('sonuc', o); yaz(); kararYaz(); bantYaz(c, { t: c.t }, { tur: 'Maç bitti', ad: `${K[c.ev].ad} ${o.sk[0]}–${o.sk[1]} ${K[c.dep].ad}`, ms: 4000 }); await bekle(a.dur, no); }
}
 
function araKart(c) {
  const el = document.getElementById('ara-kart'); if (!el) return; const i = M.istatAn(c, c.b1 - 1), s = M.skorAn(c, c.b1 - 1), t = i.top[0] + i.top[1], top = t ? Math.round(i.top[0] / t * 100) : 50, d = M.mudahale.durum();
  const satir = (ad, x, y) => `<div class="ara-satir"><b>${x}</b><span>${ad}</span><b>${y}</b></div>`;
  el.innerHTML = `<p class="etiket">Devre arası</p><div class="ara-skor"><img src="${C.arma(c.ev)}" alt=""><b>${s[0]}–${s[1]}</b><img src="${C.arma(c.dep)}" alt=""></div>${satir('Şut', i.sut[0], i.sut[1])}${satir('İsabetli şut', i.isabet[0], i.isabet[1])}${satir('Topla oynama %', top, 100 - top)}${d && d.hak ? '<p class="ara-not">Şimdi oyuncu değiştirmek maçı durdurma hakkından gitmez.</p>' : ''}`;
  el.hidden = false; el.onclick = () => { sira.gec = true; };
}
function araKapat() { const el = document.getElementById('ara-kart'); if (el) el.hidden = true; }
 
function golForma(g, c) {
  const ti = g.s, ki = ti ? c.dep : c.ev, p = g.id && M.OYUNCU.get(g.id), kit = macKiti(c.ev, c.dep), kl = !!p && p.mevki === 'KL', kt = kl ? kit.kl[ti] : kit[ti], no = p && ki === M.S.biz ? numara(p) : 0;
  return formaUrl(ki, no ? { kt, kl, arka: true, ad: C.soyad(p.ad), no, w: 360 } : { kt, w: 360 });
}
 
function ligGolu(g, c) {
  const p = g.id && !c.kupa && M.OYUNCU.get(g.id); if (!p) return 0; const i = c.ol.indexOf(g), L = i >= 0 ? c.ol.slice(0, i + 1) : c.ol.filter((o) => o.t < g.t || (o.t === g.t && (o.sn ?? 0) <= g.sn));
  return (M.durum(p).gol || 0) + L.filter((o) => o.tip === 'gol' && o.id === g.id).length;
}
function golAfisi(g, c) {
  const el = document.getElementById('gol-ekran'); if (!el) return;
  const ti = g.s, takim = ti ? c.dep : c.ev, ng = ligGolu(g, c);
  el.style.setProperty('--takim', C.renkCss(C.ikiRenk(K[c.ev].renk, K[c.dep].renk)[ti ? 1 : 0]));
  el.innerHTML = `<div class="gol-bant">
      <p class="gol-kelime">Gol</p>
      <div class="gol-ikili">${C.yuz(g.id && M.OYUNCU.get(g.id), 'yuz-gol')}<img class="gol-forma" src="${golForma(g, c)}" alt=""></div>
      <p class="gol-ust"><img src="${C.arma(takim)}" alt=""><span class="etiket">${dkYaz(c, g.t)} · ${C.kacis(K[takim].ad)}</span></p>
      <p class="gol-atan">${C.kacis(g.ad)}</p>
      <p class="gol-asist">${[g.asist ? `asist ${C.kacis(g.asist)}` : '', g.pen ? 'penaltı' : CINS[g.cins] || '', ng ? (ng === 1 ? 'ligdeki ilk golü' : `ligdeki ${ng}. golü`) : ''].filter(Boolean).join(' · ')}</p>
      <div class="gol-tabela" aria-label="Skor ${g.sk[0]}–${g.sk[1]}">
        <span class="gt-takim"><img src="${C.arma(c.ev)}" alt=""><b>${C.kacis(kisa(c.ev))}</b></span>
        <b class="gt-sayi${ti === 0 ? ' sarsil' : ''}">${g.sk[0]}</b><span class="gt-tire">–</span><b class="gt-sayi${ti === 1 ? ' sarsil' : ''}">${g.sk[1]}</b>
        <span class="gt-takim"><b>${C.kacis(kisa(c.dep))}</b><img src="${C.arma(c.dep)}" alt=""></span>
      </div>
      <p class="gol-not e13">Sahaya dönmek için dokun</p>
    </div>`;
  golAcik = true; el.classList.remove('kapan'); el.setAttribute('aria-hidden', 'false'); el.classList.remove('acik'); void el.offsetWidth; el.classList.add('acik'); isik(0);
}
function golKapat(hemen) {
  const el = document.getElementById('gol-ekran'); golAcik = false; if (!el || !el.classList.contains('acik')) return;
  if (hemen === true) { el.classList.remove('acik', 'kapan'); el.setAttribute('aria-hidden', 'true'); return; }
  el.classList.add('kapan'); setTimeout(() => { if (golAcik) return; el.classList.remove('acik', 'kapan'); el.setAttribute('aria-hidden', 'true'); }, 320);
}


let soru = null;
function sakatSor(c, o) {
  const bs = bizS(c), giren = c.ol.find((x) => x.tip === 'degisiklik' && x.s === bs && x.cikanId === o.id && x.neden === 'sakat'), d = giren && giren.t > c.t && !soruAcik ? mdDurum() : null, i = d ? d.saha.findIndex((s) => s.p && s.p.id === o.id) : -1, el = document.getElementById('c-sakat');
  if (i < 0 || !el) return Promise.resolve(); const yer = d.saha[i], uygun = (y) => y.k >= .995, H = M.mudahale.durum().yedek(i), Y = H.filter((y) => !d.emir.some((q) => q.id === y.p.id)).sort((a, b) => uygun(b) - uygun(a) || etkin(b) - etkin(a)).slice(0, 3); if (Y.length < 2) return Promise.resolve();
   
  dgKapat(); oyKapat(); kararKapat(); const tp = document.getElementById('c-tepsi'); if (tp && !tp.classList.contains('yanda')) { tp.classList.remove('acik'); tp.setAttribute('aria-hidden', 'true'); }
  const yg = H.find((y) => y.p.id === giren.id), iki_ = [Y[0], Y[0].p.id === giren.id || !yg ? Y[1] : yg];
  el.innerHTML = `<p><b>${C.kacis(C.soyad(o.ad))}</b> sakatlandı. Yerine kim girsin? Saat durdu.</p><div class="me-iki">${iki_.map((y, n) => `<button type="button" class="${n ? 'me-b' : 'me-a'}" data-sakat="${y.p.id}"><b>${C.kacis(C.soyad(y.p.ad))}</b><small>${uygun(y) ? '' : `${C.kacis(C.MEVKI[y.p.mevki] || y.p.mevki)} · `}güç ${etkin(y)}</small></button>`).join('')}</div>`;
  soruAcik = true; perdeKur(); el.dataset.ac = '1'; el.setAttribute('aria-hidden', 'false'); dokYuz(el); kayit('soru', o);
  return new Promise((coz) => { soru = { c, o, giren, coz }; });
}
function sakatTik(e) {
  const b = e.target.closest('[data-sakat]'); if (!b || !soru) return; const { c, o, giren } = soru, id = b.dataset.sakat; yan(b);
  setTimeout(() => {
    if (id && id !== giren.id) { const r = M.mudahale.uygula({ eylem: 'sakat', cikanId: o.id, girenId: id }); if (!r.oldu) C.bildir('Değişiklik', `Olmadı: ${r.neden}. ${C.soyad(giren.ad)} giriyor.`); }
    soruKapat(); kararSonrasi(); if (M.S.canli === c) { const p = M.OYUNCU.get(id || giren.id); bantYaz(c, { t: c.t, s: o.s }, { tur: 'Kenarda hazırlanıyor', ad: p ? C.soyad(p.ad) : C.soyad(giren.ad), alt: `${C.soyad(o.ad)} çıkıyor`, p, simge: KART_S.degisik, sinif: 'degisik' }); }
  }, 60);
}
function soruKapat() { const el = document.getElementById('c-sakat'); soruAcik = false; perdeKur(); if (el) { el.dataset.ac = ''; el.setAttribute('aria-hidden', 'true'); const dk = document.getElementById('me-dok'); if (dk && !krr.an) dk.dataset.yuz = ''; } const s = soru; soru = null; if (s) s.coz(); }
 


function mdDurum() {
  const d = M.mudahale.durum(); if (!d) return null;
  const c = M.S.canli, b = bizS(c), sakatlanan = new Set(c.ol.filter((o) => o.tip === 'sakat' && o.s === b && o.t <= c.t).map((o) => o.id));
  const bek = c.ol.filter((o) => o.tip === 'degisiklik' && o.s === b && o.t > c.t && (o.neden === 'emir' || (o.neden === 'sakat' && sakatlanan.has(o.cikanId)))), emir = bek.filter((o) => o.neden === 'emir');
  if (!bek.length) return Object.assign(d, { bek, emir });
  const cik = new Map(bek.map((o) => [o.cikanId, o.id])), gir = new Set(bek.map((o) => o.id)), yedek = d.yedek;
  return Object.assign(d, {
    bek, emir, hak: d.hak - bek.length, pencere: Math.max(0, d.pencere - (emir.some((o) => o.t !== c.b1) ? 1 : 0)),
    saha: d.saha.map((s) => (s.p && cik.has(s.p.id) ? { ...s, cikiyor: cik.get(s.p.id) } : s)),
    yedek: (i) => yedek(i).filter((y) => !gir.has(y.p.id)),
  });
}
function yan(el) { if (!el) return; el.classList.remove('yandi'); void el.offsetWidth; el.classList.add('yandi'); }
function dgBos(d) { return !d.hak ? 'Beş değişiklik hakkının beşi de kullanıldı.' : !d.pencere && d.dk !== 'Devre arası' && !d.emir.length ? 'Kural: değişiklik için maç en çok üç kez durdurulur. Üçü de kullanıldı.' : ''; }
const OYUN_AD = { savunma: 'Savun', dengeli: 'Dengeli', hucum: 'Saldır' };
function kolYaz(d = mdDurum()) {
  const ko = document.querySelector('[data-k="oyun"]'), kd = document.querySelector('[data-k="degis"]'); if (!ko || !kd) return;
  ko.disabled = kd.disabled = !d; if (!d) return;
  const ad = OYUN_AD[d.tempo];
  ko.querySelector('.k-deger').textContent = ad; ko.dataset.durum = d.tempo === 'dengeli' ? '' : 'yuksek';
  ko.setAttribute('aria-label', `Oyun planı: ${ad}. Dokun: seçenekleri gör.`);
  const bos = dgBos(d);
  kd.querySelector('.k-deger').textContent = !d.hak ? 'hak bitti' : bos ? 'kapandı' : `${d.hak} hak`; kd.dataset.durum = bos ? 'bitti' : '';
  kd.setAttribute('aria-label', `Değişiklik: ${d.hak} hak kaldı. Dokun: oyuncu seç.`);
}


const krr = { mac: '', son: -99, say: 0, oy: 0, red: new Set(), ret: {}, an: null };
const KRR = { cok: 5, ara: 8, ayni: 20, oyCok: 2, SAYI: ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı'], ise: { hucum: 'Saldırırsak', savunma: 'Savunursak', dengeli: 'Dengeye dönersek' }, evet: { hucum: 'Saldır', savunma: 'Savun', dengeli: 'Dengeye dön' }, kal: { hucum: 'Saldırmaya devam', savunma: 'Savunmaya devam', dengeli: 'Dengeli kal' } };
const krrHal = (d, c) => { const b = bizS(c), [x, y] = skorGor(c); return { b, f: b ? y - x : x - y, dk: c.t < c.b1 ? Math.min(45, c.t + 1) : 45 + c.t - c.b1 + 1, devre: c.t === c.b1 - 1, tempo: d.tempo }; };
function kararAday(d, c, H) {
  const { b, f, dk, devre, tempo } = H, g = gorunur(c), T = M.TEMPOLAR, kb = kisiSay(c, b), kr = kisiSay(c, 1 - b), sut = (s) => c.ol.filter((o) => o.s === s && o.xg !== undefined && o.t > c.t - 15 && g(o)).length, bS = sut(b), rS = sut(1 - b), fark = `${KRR.SAYI[Math.abs(f)] || Math.abs(f)} farkla`;
  const plan = (tur, k, neden, acil) => { const e = [T[k].kat[0] / T[tempo].kat[0], T[k].kat[1] / T[tempo].kat[1]]; return { tur, an: tur === 'baski' ? tur : `${tur}|${f}|${tempo}`, acil, f, tempo, eylem: k, metin: `${neden} ${KRR.ise[k]} ${etkiYaz(e).replace('Gol', 'gol')}.`, evet: KRR.evet[k], hayir: KRR.kal[tempo] }; };
  const L = [];
  if (kr < kb && f < 2 && tempo !== 'hucum') L.push(plan('rakipeksik', 'hucum', `Rakip ${kr} kişi kaldı.`, 1));
  if (kb < kr && f >= 0 && tempo !== 'savunma') L.push(plan('eksik', 'savunma', `${kb} kişi kaldık.`, 1));
  if (f < 0 && dk >= (f < -1 ? 46 : 60) && tempo !== 'hucum') L.push(plan('geri', 'hucum', `${fark} gerideyiz.`));
  if (f > 0 && tempo === 'hucum') L.push(plan('onsal', 'dengeli', 'Öndeyiz ama hâlâ saldırıyoruz.'));
  if (f > 0 && dk >= 70 && tempo === 'dengeli') L.push(plan('on', 'savunma', `${fark} öndeyiz.`));
  if (f === 0 && dk >= 75 && tempo === 'dengeli' && bS + rS >= 3 && bS !== rS) L.push(bS > rS ? plan('ust', 'hucum', `Son 15 dakikada ${bS} şut attık.`) : plan('alt', 'savunma', `Son 15 dakikada rakip ${rS} şut attı.`));
  if (f >= 0 && dk >= 20 && dk < 70 && tempo !== 'savunma' && rS - bS >= 4) L.push(plan('baski', 'savunma', `Son 15 dakikada rakip ${rS} şut attı.`));
  if ((dk >= 55 || devre) && krr.oy < KRR.oyCok && d.hak && (d.pencere || devre) && !d.emir.length) { const o = kararOyuncu(d, devre); if (o) L.splice(devre ? 0 : L.length, 0, o); }
  return L.find((q) => !krr.red.has(q.an) && (q.acil || !(c.t - (krr.ret[q.eylem] ?? -99) < KRR.ayni)) && (q.acil || c.t - krr.son >= KRR.ara || devre)) || null;
}
 
function kararOyuncu(d, devre) {
  let en = null; for (const s of d.saha) { if (!s.p || s.yok || s.cikiyor || s.yeni || s.slot === 'KL' || krr.red.has('oy|' + s.p.id)) continue; const y = d.yedek(s.i).filter((q) => q.k >= .995).sort((p, q) => etkin(q) - etkin(p))[0]; if (!y) continue;
    const e1 = etkin(s), e2 = etkin(y), kond = Math.round(M.durum(s.p).kond), pu = e2 - e1 + (s.sari ? 3 : 0) + (kond < 70 ? 2 : 0); if (e2 - e1 < -3 || pu < 2 || (en && pu <= en.pu)) continue; en = { pu, s, y, e1, e2, kond }; }
  if (!en) return null; const { s, y, e1, e2, kond } = en, cik = C.kacis(C.soyad(s.p.ad)), gir = C.kacis(C.soyad(y.p.ad)), renk = e2 > e1 ? 'iyi' : e2 < e1 ? 'kotu' : '';
  return { tur: 'oyuncu', an: 'oy|' + s.p.id, cik: s.p.id, gir: y.p.id, metin: `${s.sari ? `${cik} sarı kartlı.` : kond < 70 ? `${cik} maça ${kond} kondisyonla çıktı.` : `${C.kacis(C.MEVKI[s.slot] || s.slot)} için kulübede daha güçlüsü var.`} ${gir} girerse güç ${e1} yerine <b class="${renk}">${e2}</b> olur.`, evet: `${gir} girsin`, hayir: `${cik} kalsın`, devre };
}
const kararGecer = (k, d, H) => (k.eylem ? k.f === H.f && k.tempo === H.tempo : !!d.hak && !!(d.pencere || H.devre) && d.saha.some((s) => s.p && s.p.id === k.cik && !s.yok && !s.cikiyor));
 
function kararBak(d = mdDurum(), ara = false) {
  const c = M.S.canli, el = document.getElementById('me-karar'); if (!el || !c || soruAcik) return; const mac = [M.S.sezonNo, c.h, c.ev, c.dep, c.kupa ? 1 : 0].join('|'); if (krr.mac !== mac) Object.assign(krr, { mac, son: -99, say: 0, oy: 0, red: new Set(), ret: {}, an: null });
  if (!d) { kararKapat(); return; } const H = krrHal(d, c); if (krr.an) { if (kararGecer(krr.an, d, H)) { if (el.dataset.ac !== '1') kararAc(el); return; } kararKapat(); }
  if (c.t < 0 || c.bitti || (sira.acik && !ara) || M.UI.perde || krr.say >= KRR.cok || H.dk > 88) return; const y = kararAday(d, c, H); if (!y) return;
  krr.an = y; krr.son = c.t; krr.say++; kayit('oneri', { tip: y.tur, t: c.t }); kararAc(el);
}
function kararAc(el) { const k = krr.an; el.querySelector('p').innerHTML = k.metin; el.querySelector('.me-iki').innerHTML = `<button type="button" class="me-a" data-karar="evet"><b>${k.evet}</b></button><button type="button" class="me-b" data-karar="hayir"><b>${k.hayir}</b></button>`; el.dataset.ac = '1'; el.setAttribute('aria-hidden', 'false'); dokYuz(el); }
 
function dokYuz(el) { const dk = document.getElementById('me-dok'), h = dk.querySelector('.me-hat'); dk.style.setProperty('--bant', `${dk.offsetHeight - el.offsetHeight - h.offsetHeight}px`); dk.dataset.yuz = 'karar'; }
function kararKapat() { krr.an = null; const el = document.getElementById('me-karar'); if (!el || el.dataset.ac !== '1') return; el.dataset.ac = ''; el.setAttribute('aria-hidden', 'true'); document.getElementById('me-dok').dataset.yuz = ''; }
function kararTik(e) {
  const b = e.target.closest('[data-karar]'), k = krr.an, c = M.S.canli; if (!b || !k || !c) return; krr.red.add(k.an); krr.son = c.t; if (k.tur === 'oyuncu') krr.oy++; kayit('karar', { tip: k.tur, t: c.t }, { sec: b.dataset.karar }); kararKapat(); if (b.dataset.karar !== 'evet') { if (k.eylem) krr.ret[k.eylem] = c.t; return; }
  if (k.eylem) { const y = document.querySelector('[data-k="oyun"] .k-deger'); if (y) y.textContent = OYUN_AD[k.eylem]; oyunUygula(k.eylem); return; }
  const P = M.OYUNCU.get(k.gir), Q = M.OYUNCU.get(k.cik); bantYaz(c, { t: c.t, s: bizS(c) }, { tur: 'Kenarda hazırlanıyor', ad: C.soyad(P.ad), alt: `· ${C.soyad(Q.ad)} çıkıyor`, p: P, simge: KART_S.degisik, sinif: 'degisik' });
  setTimeout(() => { if (M.S.canli !== c || c.bitti) return; const r = M.mudahale.uygula({ eylem: 'degisiklik', cikanId: k.cik, girenId: k.gir }); if (!r.oldu) { bantKapat(); C.bildir('Değişiklik', `Olmadı: ${r.neden}.`); } kararSonrasi(); }, 60);  
}
 
function kararSonrasi() { const d = mdDurum(); yaz(); kolYaz(d); kararBak(d); if (oyAcik) oyunYaz(d); }
 
function oyunYaz(d = mdDurum()) {
  const el = document.getElementById('oyun-sec'); if (!el || !d) return;
  el.innerHTML = OYUN_SIRA.map((k) => `<button type="button" class="oyun-b" data-plan="${k}" aria-pressed="${d.tempo === k}"><b>${OYUN_AD[k]}</b><span>${k === 'dengeli' ? 'Takım kendi planında kalır' : etkiYaz(M.TEMPOLAR[k].kat)}</span></button>`).join('');
}
function oyAc() { const d = mdDurum(), t = document.getElementById('c-oyun'); if (!d || !t) return; oyAcik = true; perdeKur(); oyunYaz(d); t.classList.add('acik'); t.setAttribute('aria-hidden', 'false'); }
function oyKapat() { const t = document.getElementById('c-oyun'); oyAcik = false; perdeKur(); if (t) { t.classList.remove('acik'); t.setAttribute('aria-hidden', 'true'); } }
let oyIs = 0;
function oyunUygula(k) {
  if (oyIs) return; const el = document.getElementById('oyun-sec'); if (el) el.querySelectorAll('[data-plan]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.plan === k)); if (b.dataset.plan === k) yan(b); });
  oyIs = setTimeout(() => {
    oyIs = 0; const d = M.mudahale.durum(), c = M.S.canli; if (!d) { oyKapat(); return; } let r = null;
    if (d.tempo !== k) { r = M.mudahale.uygula({ eylem: k }); if (!r.oldu) C.bildir('Oyun planı', `Olmadı: ${r.neden}.`); }
    oyKapat(); kararSonrasi(); yan(document.querySelector('[data-k="oyun"]'));
    if (r && r.oldu) bantYaz(c, { t: c.t }, { tur: 'Oyun planı', ad: OYUN_AD[k], alt: k === 'dengeli' ? 'takım kendi planına döndü' : etkiDuz(M.TEMPOLAR[k].kat), sinif: 'karar', ms: 3000 });
  }, 60);  
}
 
const YRD = 'dl7-c-yardimci';
const yardimciAcik = () => { try { return localStorage.getItem(YRD) === '1'; } catch { return false; } };
const yardimciYazTercih = (ac) => { try { localStorage.setItem(YRD, ac ? '1' : '0'); } catch {   } };


function dgAc() { if (!mdDurum()) return; dg = { c: null, g: null, etki: null, son: '' }; dgAcik = true; perdeKur(); const t = document.getElementById('c-degis'); if (!t) return; t.classList.add('acik'); t.setAttribute('aria-hidden', 'false'); dgYaz(); }
function dgKapat() { const t = document.getElementById('c-degis'); dgAcik = false; perdeKur(); if (t) { t.classList.remove('acik'); t.setAttribute('aria-hidden', 'true'); } }
const dgEmir = () => ({ eylem: 'degisiklik', cikanId: mdDurum().saha[dg.c].p.id, girenId: dg.g });
const yerinde = (y) => y.k >= .995;  
function dgYaz() {
  const t = document.getElementById('c-degis'), d = mdDurum(), c = M.S.canli; if (!t) return; if (!d) { dgKapat(); return; }
  const bs = bizS(c), kit = macKiti(c.ev, c.dep), fo = (kl) => formaUrl(M.S.biz, { kt: kl ? kit.kl[bs] : kit[bs], w: 120 });
  const satir = (tur, anah, p, kl, guc, mevki, durum, dTur, secili, kapali) => `<button class="oy-satir${kapali ? ' kapali' : ''}" type="button" data-${tur}="${anah}" aria-pressed="${secili}"${kapali ? ' aria-disabled="true"' : ''}>${C.yuzNo(p, C.kimlikHtml(numara(p) || '', fo(kl), false, 'kucuk'), numara(p), 'yuz-k')}<span class="oy-orta"><span class="oy-ad">${C.kacis(C.soyad(p.ad))}</span><span class="oy-bilgi"><span class="guc">${guc}</span><span class="oy-mevki">${C.kacis(mevki)}</span></span>${durum ? `<span class="oy-durum${dTur ? ' ' + dTur : ''}">${C.kacis(durum)}</span>` : ''}</span></button>`;
  t.querySelector('#dg-bas').innerHTML = `<b>Değişiklik</b><span>${d.hak} hak kaldı · saat durdu</span>`;
  const bos = dgBos(d), cs = dg.c !== null ? d.saha[dg.c] : null;
  if (cs && (!cs.p || cs.yok || cs.cikiyor)) { dg.c = null; dg.g = null; dg.etki = null; return dgYaz(); }
   
  const Y = cs ? d.yedek(dg.c).slice().sort((a, b) => yerinde(b) - yerinde(a) || etkin(b) - etkin(a)) : [], gs = Y.find((y) => y.p.id === dg.g) || null; if (!gs) { dg.g = null; dg.etki = null; }
  const adAl = (id) => { const p = M.OYUNCU.get(id); return p ? C.soyad(p.ad) : ''; };
  const cikHtml = d.saha.filter((s) => s.p).map((s) => satir('cik', s.i, s.p, s.slot === 'KL', `<b>${etkin(s)}</b>`, C.MEVKI[s.slot] || s.slot,
    s.cikiyor ? `çıkıyor · ${adAl(s.cikiyor)} giriyor` : s.yok ? s.yok : s.sari ? 'sarı kartlı' : s.yeni ? 'oyuna sonradan girdi' : '',
    s.cikiyor || s.yok ? 'uyari' : s.sari ? 'sari' : '', dg.c === s.i, !!(s.yok || s.cikiyor || bos))).join('');
  const girSatir = (y) => { const f = etkin(y) - etkin(cs); return satir('gir', y.p.id, y.p, y.p.mevki === 'KL', `<b>${etkin(y)}</b><small class="${f > 0 ? 'iyi' : f < 0 ? 'kotu' : ''}">${f > 0 ? '+' : f < 0 ? '−' : '±'}${Math.abs(f)}</small>`, C.MEVKI[y.p.mevki] || y.p.mevki, '', '', dg.g === y.p.id, false); };
  const uy = Y.filter(yerinde), dis = Y.filter((y) => !yerinde(y));
  const girHtml = !cs ? '<p class="ince e13 c-bos">Önce çıkacak oyuncuyu seç.</p>' : !Y.length ? '<p class="ince e13 c-bos">Bu yere girebilecek yedek yok.</p>'
    : `${uy.length ? `<p class="dg-kume">Bu yerin oyuncusu</p>${uy.map(girSatir).join('')}` : ''}${dis.length ? `<p class="dg-kume uyari">${C.simge.dikkat}Başka mevkiden</p>${dis.map(girSatir).join('')}` : ''}`;
  const hazir = !!(cs && gs && dg.etki && dg.etki.oldu);
  const not = bos ? bos : cs && gs && dg.etki ? (dg.etki.oldu ? (dg.etki.etki ? etkiYaz(dg.etki.etki) : 'Değişiklik yapılabilir.') : `Yapılamıyor: ${C.kacis(dg.etki.neden)}.`)
    : cs && gs ? 'Etkisi hesaplanıyor.' : dg.son ? C.kacis(dg.son) : d.pencere === 1 && d.dk !== 'Devre arası' ? 'Kural gereği maçı yalnız bir kez daha durdurabilirsin. Değişikliklerini bir arada yap.' : '';
  t.querySelector('#dg-govde').innerHTML = `
    <div class="tepsi-izgara" data-adim="${cs ? 2 : 1}"${dg.son ? ' data-son="1"' : ''}>
      <div class="tepsi-sutun" role="group" aria-label="Çıkacak oyuncu"><p class="etiket tepsi-sutun-bas">Çıkacak<span>güç</span></p>${cikHtml}</div>
      <div class="tepsi-sutun" role="group" aria-label="Girecek oyuncu"><p class="etiket tepsi-sutun-bas">Girecek<span>güç · fark</span></p>${girHtml}</div>
    </div>
    <p class="tepsi-not e13${bos || (dg.etki && !dg.etki.oldu) ? ' uyari-yazi' : ''}" id="dg-not" role="status" aria-live="polite">${not}</p>
    <button class="dg-oto" type="button" data-dgoto role="switch" aria-checked="${d.oto}"><span><b>Yardımcı antrenör de değiştirsin</b><small class="e13">${d.oto ? 'Senin yapmadığın değişiklikleri o yapar, şeritte söyler' : 'Bütün değişiklikleri sen yaparsın'}</small></span><i aria-hidden="true"></i></button>
    <button class="ana" type="button" data-dgana="${hazir ? 'yap' : 'don'}" ${cs && gs && !hazir ? 'disabled' : ''}><span class="ana-yazi"><span class="ana-ad">${hazir || (cs && gs) ? 'Değişikliği yap' : 'Maça dön'}</span><span class="ana-alt">${cs && gs ? `${C.kacis(C.soyad(gs.p.ad))} girer, ${C.kacis(C.soyad(cs.p.ad))} çıkar` : 'saat yeniden işler'}</span></span><span class="ana-ok">${hazir ? C.simge.degis : C.simge.ileri}</span></button>`;
}
let dgIs = 0;
function dgTik(e) {
  const b = e.target.closest('button'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
  if (b.dataset.cik !== undefined) { const i = +b.dataset.cik; dg = { c: dg.c === i ? null : i, g: null, etki: null, son: '' }; dgYaz(); return; }
  if (b.dataset.gir !== undefined) {  
    dg.g = dg.g === b.dataset.gir ? null : b.dataset.gir; dg.etki = null; dgYaz(); if (!dg.g) return; const g = dg.g, cik = dg.c;
    clearTimeout(dgIs); dgIs = setTimeout(() => { if (!dgAcik || dg.g !== g || dg.c !== cik) return; dg.etki = M.mudahale.dene(dgEmir()); dgYaz(); }, 40); return;
  }
  if (b.dataset.dgoto !== undefined) { const d = M.mudahale.durum(); if (d && M.mudahale.uygula({ eylem: 'otomatik', ac: !d.oto }).oldu) { yardimciYazTercih(!d.oto); kararSonrasi(); if (dg.g) dg.etki = M.mudahale.dene(dgEmir()); } dgYaz(); return; }
  if (b.dataset.dgana === 'don') { dgKapat(); return; }
  if (b.dataset.dgana === 'yap') {
    const d = mdDurum(), cs = d.saha[dg.c], gs = d.yedek(dg.c).find((y) => y.p.id === dg.g); if (!cs || !gs) { dgYaz(); return; }
    const r = M.mudahale.uygula(dgEmir()); if (!r.oldu) { dg.etki = r; dgYaz(); return; }
    const d2 = mdDurum();
    dg = { c: null, g: null, etki: null, son: `Yapıldı: ${C.soyad(gs.p.ad)} giriyor, ${C.soyad(cs.p.ad)} çıkıyor.${d2 && d2.hak ? ' Başka değişiklik yapacaksan şimdi yap: maç yine bir kez durmuş sayılır.' : ''}` };
    kararSonrasi(); dgYaz(); yan(document.querySelector('[data-k="degis"]'));
  }
}
 
C.macBitti = () => {
  siraBoz(); dgAcik = oyAcik = false; clearTimeout(oyIs); oyIs = 0; soruKapat(); golKapat(true); M.UI.perde = false; tribun(0);
  if (C.rota().ad === 'mac') C.git('mac.html?hal=son'); else C.yonlendir(location.hash.replace(/^#/, '').split('/')[0] + '.html');
};

 
async function macSonu() {
  const S = M.S, v = C.motorVeri(), k = kok(), biz = S.biz;
  C.vurguKur(K[biz].renk[0]);
  const c = S.asama === 'bitti' && S.canli && S.canli.bitti ? S.canli : null;
  const sm = S.sonMac;
  if (!c && !sm) { ustBaslik('Maç sonu', ''); k.innerHTML = '<section class="bolum"><p class="ince">Henüz oynanmış maç yok.</p></section>'; C.anaKur('Merkeze dön', '', () => C.git('merkez.html')); C.hazir(); return; }
  const ev = c ? c.ev : sm.ev, dep = c ? c.dep : sm.dep, kup = sm && sm.etiket && (!c || c.kupa) ? sm : null, sk = kup ? kup.skor : c ? M.skorAn(c, c.dak.length - 1) : sm.skor, bizEv = ev === biz;  
  const [a, b] = bizEv ? sk : [sk[1], sk[0]], sonuc = kup ? (kup.sonuc === 'G' ? (/Final/.test(kup.etiket) && !/Yarı|Çeyrek/i.test(kup.etiket) ? 'Kupa senin' : 'Tur atladın') : 'Elendin') : a > b ? 'Galibiyet' : a === b ? 'Beraberlik' : 'Mağlubiyet';
  ustBaslik('Maç sonu', c ? (c.kupa ? 'Kupa' : `${c.h}. hafta`) : kup ? 'Kupa' : `${sm.hafta}. hafta`);
   
  const kacGol = new Map(), ANLAR = new Set(['gol', 'kirmizi', 'penkacti']), ozel = (o) => (o.tip === 'kirmizi' ? 'kırmızı kart' : o.tip === 'penkacti' ? 'penaltıyı kaçırdı' : '');
  const say = (o) => { if (o.tip !== 'gol' || !o.id) return ''; const n = (kacGol.get(o.id) || 0) + 1; kacGol.set(o.id, n); return n > 1 ? `maçtaki ${n}. golü` : ''; };
  const goller = c ? c.ol.filter((o) => ANLAR.has(o.tip)).map((o) => ({ dk: dkYaz(c, o.t), takim: o.s ? dep : ev, ad: o.ad, alt: ozel(o) || [say(o), o.asist ? `asist ${C.soyad(o.asist)}` : '', o.pen ? 'penaltı' : CINS[o.cins] || ''].filter(Boolean).join(' · '), sk: o.tip === 'gol' ? `${o.sk[0]}–${o.sk[1]}` : '', kart: o.tip === 'kirmizi' }))
    : (sm.olaylar || []).filter((o) => ANLAR.has(o.tip)).map((o) => ({ dk: String(o.lab).replace(/'/g, '’'), takim: o.s ? dep : ev, ad: o.ad, alt: ozel(o) || [say(o), o.pen ? 'penaltı' : ''].filter(Boolean).join(' · '), sk: '', kart: o.tip === 'kirmizi' }));
   
  const yb = c && c.puan && c.puan.length ? c.puan.slice().sort((a, b) => b.v - a.v)[0] : null, yp = yb ? M.OYUNCU.get(yb.id) || { id: yb.id, ad: yb.ad || '', ki: yb.ki } : null;
  const yildiz = yp && yp.ad ? `<section class="bolum mo-yildiz" aria-label="Maçın oyuncusu"><div class="satir">${C.yuz(yp, 'yuz-b') || `<img class="t-arma" src="${C.arma(yb.ki ?? yp.ki)}" alt="">`}<span class="satir-orta"><span class="etiket">Maçın oyuncusu</span><span class="satir-ad">${C.kacis(yp.ad)}</span><span class="satir-alt e13">${[C.kacis(K[yb.ki ?? yp.ki].ad), yb.gol ? `${yb.gol} gol` : '', yb.asist ? `${yb.asist} asist` : ''].filter(Boolean).join(' · ')}</span></span><span class="mo-puan"><b>${tr1(yb.v)}</b><small class="e13 ince">maç puanı</small></span></div></section>` : '';
  let istHtml = '';
  if (c) {
    const ist = M.istatAn(c, c.dak.length - 1), [evR, depR] = C.ikiRenk(K[ev].renk, K[dep].renk), topT = ist.top[0] + ist.top[1];
    const satirlar = [topT > 0 ? ['Topla oynama %', Math.round(ist.top[0] / topT * 100), 100 - Math.round(ist.top[0] / topT * 100), 0] : null, ['Şut', ist.sut[0], ist.sut[1], 0], ['İsabetli şut', ist.isabet[0], ist.isabet[1], 0], ['Beklenen gol', ist.xg[0], ist.xg[1], 2], ['Korner', ist.korner[0], ist.korner[1], 0], ['Faul', ist.faul[0], ist.faul[1], 0], ['Sarı kart', ist.sari[0], ist.sari[1], 0], ['Kırmızı kart', ist.kirmizi[0], ist.kirmizi[1], 0]].filter(Boolean);
    istHtml = `<section class="bolum mo-ist" aria-label="İstatistik">
      <div class="kars-bas"><span class="kars-takim"><img src="${C.arma(ev)}" alt=""><b>${C.kacis(kisa(ev))}</b></span><span class="etiket">İstatistik</span><span class="kars-takim sag"><b>${C.kacis(kisa(dep))}</b><img src="${C.arma(dep)}" alt=""></span></div>
      <div class="cizgili kars">${satirlar.map(([ad, e, d, kk]) => `<div class="kars-satir"><b class="kars-d">${C.fmt(e, kk)}</b><span class="kars-ad">${ad}</span><b class="kars-d sag">${C.fmt(d, kk)}</b>
        ${cubuk(e, d, evR, depR)}</div>`).join('')}</div></section>`;
  }
  const oyn = v.tablo.liste.find((t) => t.id === biz);
  k.innerHTML = `
    <section class="sahne sahne-son" data-foto>
      <picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="sahne-foto" src="c/stad/gece-dolu-genis-dik.webp" alt="" fetchpriority="high"></picture>
      <div class="sahne-perde"></div>
      <div class="sahne-ic">
        <p class="etiket acik sahne-ust">${kup ? C.kacis(kup.etiket) : 'Maç sonu'} · ${bizEv ? 'iç saha' : 'deplasman'}</p>
        <h1 class="sahne-yazi">${C.kacis(C.buyuk(sonuc))}</h1>
        <div class="skor-tablo">
          <div class="skor-satir"><img src="${C.arma(ev)}" alt=""><b>${C.kacis(K[ev].ad)}${bizEv ? ' <span class="e13 vurgu-yazi">sen</span>' : ''}</b><span class="skor-sayi">${sk[0]}</span></div>
          <div class="skor-satir"><img src="${C.arma(dep)}" alt=""><b>${C.kacis(K[dep].ad)}${!bizEv ? ' <span class="e13 vurgu-yazi">sen</span>' : ''}</b><span class="skor-sayi">${sk[1]}</span></div>
        </div>
      </div>
    </section>
    ${yildiz}
    <section class="bolum mo-gol" aria-label="Goller">
      <div class="bolum-bas"><span class="etiket">${goller.some((g) => g.kart) ? 'Goller ve kırmızı kartlar' : 'Goller'}</span><span class="etiket">${sk[0]}–${sk[1]}</span></div>
      <div class="cizgili">${goller.length ? goller.map((g) => `<div class="satir gol-satir"><b class="gol-dk sayi">${C.kacis(g.dk)}</b><img class="t-arma" src="${C.arma(g.takim)}" alt=""><span class="satir-orta"><span class="satir-ad">${C.kacis(g.ad)}</span>${g.alt ? `<span class="satir-alt e13">${C.kacis(g.alt)}</span>` : ''}</span>${g.sk ? `<b class="sayi-k gol-skor">${g.sk}</b>` : g.kart ? '<i class="kart-k" aria-hidden="true"></i>' : ''}</div>`).join('') : '<p class="ince e13 c-bos">Gol yok.</p>'}</div>
    </section>
    <section class="bolum mo-sira" aria-label="Puan durumu">
      <div class="cizgili"><a class="satir dokunur" href="lig.html"><span class="satir-simge">${C.simge.gazete}</span><span class="satir-orta"><span class="satir-ad">Puan durumu · ${oyn.sira}. sıra</span><span class="satir-alt e13">${oyn.P} puan · ${oyn.O} maç</span></span><span class="ok-k">${C.simge.ileri}</span></a></div>
    </section>
    ${puanHtml(c, ev, dep)}
    ${istHtml}
    ${C.KUNYE}
    <div class="alt-bosluk"></div>`;
  if (S.asama === 'bitti') C.anaKur('Sonraki haftaya geç', 'Kasa, sakatlar ve haberler işlenir', (e, b) => { b.disabled = true; M.sonrakiHafta(); });
  else C.anaKur('Merkeze dön', v.siradaki ? `Sıradaki: ${v.siradaki.rakipKisa} · ${v.siradaki.gun}` : '', () => C.git('merkez.html'));
  C.hazir();
}
