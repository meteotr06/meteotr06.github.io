/* TAKTİK ODASI (asıl motorla) — tasarim-9 · Seçenek 1 "Yayın Gecesi" (22 Ara). Solda saha (top bizde / top rakipte), sağda üç sekme
   (oyun stili, diziliş, bu maç) ve "bu maçta" paneli. Bütün sayılar js/oyun-stili.js dosyasından gelir; maç motoru aynı dosyayı okur. Eski hali: _eski/taktik.js.tasarim7 */
import { DIZ, K, S, beklenen, bizXI, esc, siradaki, tr1 } from './motor.js';
import * as M from './motor.js';
import { $, $$, E, EY, soyad, titre, yon } from './ekran.js';
import { TX, TY, adCoz, canliMi, fazSec, kararlar, tahta, tahtaYenile, tebesir } from './kadro.js';
import { tik } from './ses.js';

const T = M.stil, IKONLAR = { /* stilin sahadaki hareketi: küçük kalın çizim */
  topa: '<circle cx="6" cy="17" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="17" r="2"/><path d="M7.4 14.8 10.9 9M13.1 9l3.5 5.8M8.6 17h6.6"/>',
  pres: '<path d="M4 18h16M6 14l3-4 3 4M12 14l3-4 3 4M9 7l3-4 3 4"/>', hizli: '<path d="M4 19c2-7 7-11 15-12M14 4l5 3-3 5M4 11h4M4 7h6"/>',
  kanat: '<path d="M5 20V6l-2 2.5M5 6l2 2.5M19 20V6l-2 2.5M19 6l2 2.5M8 5c3 0 4 2 4 5"/><circle cx="12" cy="13" r="1.6"/>', savun: '<path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.2 7 9 4.1-1.8 7-4.7 7-9V6zM8.5 11.5h7"/>',
};
const sv = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
let kip = 'stil', ince = false;
const yz = v => `${v > 0 ? '+' : '−'}%${String(Math.abs(Math.round(v))).replace('.', ',')}`;

/* ---------- saha: iki faz ---------- */
E.tkBlok = faz => {
  const s = T.ben(), xi = bizXI(); if (faz === 'top') return xi.map(o => (o.slot === 'KL' ? o : { ...o, x: 50 + (o.x - 50) * (1.02 + s.genislik * .07), y: Math.max(7, o.y - 6 - s.hat * 2.2) }));
  const d = T.diz(xi), sv = 70 - s.hat * 4, or = sv - Math.max(15, 17 + s.pres - s.hat), Y = [0, sv, or, or - 18 - s.pres * 1.5]; /* çizgiler arası: pres açar, hat kaydırır */
  return xi.map((o, i) => { if (o.slot === 'KL') return { ...o, y: 95 }; const { x, sira } = d[i], es = d.filter(q => q.sira === sira).sort((a, b) => a.x - b.x), n = es.indexOf(d[i]); return { ...o, x, sira, y: Math.max(8, Y[sira] + (es.length === 5 && n % 2 ? (sira === 1 ? 4 : -5) : 0)) }; });
};
/* top rakipteyken savunma ve orta saha hattı tek çizgiyle birleşir */
E.tkCizgi = (faz, L) => (faz === 'top' ? '' : `<svg class="teb-c t9-hat" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[1, 2, 3].map(h => { const o = L.filter(s => s.sira === h).sort((a, b) => a.x - b.x); return o.length > 1 ? `<path d="M${o.map(s => `${TX(s.x).toFixed(1)} ${TY(s.y).toFixed(1)}`).join('L')}" vector-effect="non-scaling-stroke"/>` : ''; }).join('')}</svg>`);
/* ---------- sahadaki adlar (22 Ara): binme kalırsa uzun adlar kısalır ----------
   kadro.js adCoz her adı binmeyen bir yere koymaya çalışır; dar telefonda "top rakipte" sıkışık dizilişlerde uzun adlar yer bulamayınca
   ad ada ya da yüze biniyordu (360x740 ve 390x844, en uzun 11 adla; tam arama adım sınırına takılıyor). Ad tek satırdır (stil.css: kelime
   ortasından bölünmez, sığmazsa üç noktayla kısalır). adCoz sonrası hâlâ binen ya da saha dışına taşan ad varsa bütün uzun adlara sırayla
   7.5 / 6 / 4.6 / 3.8 em sınır konur (--t9-ak) ve adCoz yeniden koşar; binme bitince durur. Bitmezse en iyi düzen kalır, ama kısaltma
   ancak ad-ad binmesini ya da taşmayı azaltıyorsa veya yüze/rozete binmeyi en az yarıya indiriyorsa; yoksa adlar tam haline döner (1280x710
   4-4-2 top rakipteyken 1.4 px’lik rozet binmesi için gerçek adlar boşuna kısalıyordu). Boy değişince eski sınırlar silinip baştan bakılır.
   Kutular yerleşimden alınır: jeton kayarken de durduğu yere göre ölçülür. Oyuncu yerleri değişmez; tam ad dokununca oyuncu kartında,
   ekran okuyucuda jetonun adında */
const AD_SINIR = [7.5, 6, 4.6, 3.8];
function adBinme(d) { /* px² cinsinden [adın ada binmesi + sahadan taşması, adın başka jetonun yüzüne ya da rozetine binmesi]; [0, 0] = temiz */
  const db = d.getBoundingClientRect(), W = db.width, H = db.height, P = .5;
  const L = $$('.k9-j[data-x]', d).map(j => {
    const a = $('.k9-ad', j); if (!a) return null;
    const jb = j.getBoundingClientRect(), dx = +j.dataset.x / 100 * W - (jb.left + jb.width / 2 - db.left), dy = +j.dataset.y / 100 * H - (jb.top + jb.height / 2 - db.top);
    const kutu = e => { const r = e.getBoundingClientRect(); return { l: r.left - db.left + dx, u: r.top - db.top + dy, r: r.right - db.left + dx, b: r.bottom - db.top + dy }; };
    return { a: kutu(a), g: [...j.children].filter(c => c !== a && !c.classList.contains('k9-fark') && c.offsetWidth && c.offsetHeight).map(kutu) };
  }).filter(Boolean);
  const kes = (p, q) => { const x = Math.min(p.r, q.r) - Math.max(p.l, q.l), y = Math.min(p.b, q.b) - Math.max(p.u, q.u); return x > P && y > P ? x * y : 0; };
  let s = 0, y = 0;
  L.forEach((t, i) => {
    const a = t.a, dis = v => (v > P ? v : 0);
    s += (dis(-a.l) + dis(a.r - W)) * (a.b - a.u) + (dis(-a.u) + dis(a.b - H)) * (a.r - a.l);
    L.forEach((o, k) => { if (k > i) s += kes(a, o.a); if (k !== i) o.g.forEach(g => { y += kes(a, g); }); });
  });
  return [s, y];
}
function adSigdir(d = $('#t9-dkl')) {
  if (!d || !d.isConnected || !d.clientWidth) return;
  const A = $$('.k9-j[data-x] .k9-ad', d), sinir = () => A.map(a => a.style.getPropertyValue('--t9-ak')),
    koy = S => A.forEach((a, i) => { if (S[i]) a.style.setProperty('--t9-ak', S[i]); else a.style.removeProperty('--t9-ak'); }),
    iyi = (p, q) => p[0] < q[0] - .5 || (p[0] < q[0] + .5 && p[1] < q[1] - .5);
  if (sinir().some(Boolean)) { koy([]); adCoz(d); }
  const ilk = adBinme(d); if (!ilk[0] && !ilk[1]) return;
  let en = ilk, enS = [];
  for (const em of AD_SINIR) {
    let degisti = false;
    for (const a of A) { const px = Math.round(em * parseFloat(getComputedStyle(a).fontSize)), once = parseFloat(a.style.getPropertyValue('--t9-ak')) || Infinity; if (px < once - .5 && a.scrollWidth > px + 1) { a.style.setProperty('--t9-ak', `${px}px`); degisti = true; } }
    if (!degisti) continue;
    adCoz(d); const b = adBinme(d);
    if (iyi(b, en)) { en = b; enS = sinir(); if (!en[0] && !en[1]) return; }
  }
  const S = en[0] < ilk[0] - .5 || en[1] <= ilk[1] / 2 ? enS : [];
  if (sinir().some((v, i) => v !== (S[i] || ''))) { koy(S); adCoz(d); }
}
/* tahtaYenile tahtayı baştan yazınca (innerHTML) gözcü adları yeniden denetler; oda açılışı, boy değişimi ve yazı tipi yüklenmesi kadro.js adCoz’dan sonra gelir */
let adGozcu = null, adRz = 0;
const adGozle = () => { adGozcu?.disconnect(); adGozcu = null; const d = $('#t9-dkl'); if (!d) return; adGozcu = new MutationObserver(() => adSigdir(d)); adGozcu.observe(d, { childList: true }); adSigdir(d); };
E.sonra = E.sonra || {};
const sonraKadro = E.sonra.taktik;
E.sonra.taktik = g => { sonraKadro?.(g); adGozle(); };
addEventListener('resize', () => { if (adRz) return; adRz = requestAnimationFrame(() => { adRz = 0; adSigdir(); }); });
document.fonts?.ready.then(() => adSigdir());

const kolVar = s => T.KOLLAR.some(k => s[k.kod]);
E.tkPul = () => { if (kip !== 'stil' || !kolVar(T.ben())) return null; const U = T.uyanlar().oyuncular; return id => { const x = U.find(q => q.o.id === id); return x ? (!x.u || x.u.puan >= 0 ? 'uy' : 'uymaz') : ''; }; };

/* ---------- sekmeler ---------- */
const AL = { hucum: 'hücum', orta: 'pas', defans: 'savunma', hiz: 'hız' };
const stilAd = s => (s.kod ? T.STILLER[s.kod].ad : kolVar(s) ? 'Özel ayar' : 'Dengeli oyun');
function stilS() {
  const s = T.ben(), u = T.uyari(), uy = T.uyanlar(), ky = uy.oyuncular.filter(x => x.u && x.u.puan < 0).sort((a, b) => a.u.puan - b.u.puan);
  const bas = `<div class="st-b"><p><b>${stilAd(s)}</b>${u ? '<small class="kotu">Pres ile savunma hattı birbirinden kopuk</small>' : ''}<small ${u ? 'hidden' : ''}>${kolVar(s) ? `Sahadaki ${uy.toplam} oyuncudan ${uy.n} tanesi uygun` : 'Bir kart seç ya da böyle kalsın'}</small></p><button class="hap ince" data-e="ince" aria-pressed="${ince}">${ince ? 'Kartlar' : 'İnce ayar'}</button></div>`;
  const ic = ince ? T.KOLLAR.map(k => `<div class="kyd" data-k="${k.kod}"><div><span id="kl-${k.kod}">${k.ad}</span><b>${k.ara[s[k.kod] + 2]}</b></div><input type="range" min="-2" max="2" step="1" value="${s[k.kod]}" data-kol="${k.kod}" aria-labelledby="kl-${k.kod}" aria-valuetext="${k.ara[s[k.kod] + 2]}" style="--v:${(s[k.kod] + 2) / 4}"><div class="uc" aria-hidden="true"><span>${k.uc[0]}</span><span>${k.uc[1]}</span></div></div>`).join('')
    : `<div class="st-l" role="group" aria-label="Oyun stili">${T.kartlar().map(k => `<button data-e="stil:${k.kod}" aria-pressed="${s.kod === k.kod}"><i>${sv(IKONLAR[k.kod])}</i><span><b>${k.ad}</b><small>${k.kisa}</small></span><em><b>${k.n}</b>/${k.toplam}<small>uygun</small></em></button>`).join('')}</div>`;
  return `${bas}${ic}${u ? `<p class="serh kotu st-u" role="alert"><b>Dikkat.</b> ${u.yazi}</p>` : ''}${kolVar(s) ? `<p class="st-k">${ky.length ? `Uymayan: ${ky.slice(0, 3).map(x => `${esc(soyad(x.o.ad))} (${AL[x.u.al]})`).join(', ')}${ky.length > 3 ? ` ve ${ky.length - 3} kişi` : ''}. ` : 'Herkes uyuyor. '}<button data-e="stilsifir">Dengeye dön</button></p>` : ''}`;
}
const nokta = (L, kl) => `<svg viewBox="0 0 100 106" aria-hidden="true">${L.map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="6.5"/>`).join('')}${kl ? '<circle cx="50" cy="97" r="6.5"/>' : ''}</svg>`;
function dizS() {
  return `<h3 class="dz-h">Top bizdeyken</h3><div class="dz">${Object.keys(DIZ).map(d => `<button data-e="diz:${d}" aria-pressed="${d === S.takt.diz}">${nokta(DIZ[d].map(([, x, y]) => [x, y]))}<span>${d}</span></button>`).join('')}</div>
    <h3 class="dz-h">Top rakipteyken</h3><div class="dz sv">${T.savunma().map(o => `<button data-e="savdiz:${o.tip}" aria-pressed="${o.secili}">${nokta(o.yer.map(p => [p.x, (p.y - 34) * 1.9 - 4]), 1)}<span>${o.diz}</span><small>${o.ad}</small></button>`).join('')}</div>
    <p class="st-k">${(o => (o.a ? `Attığımız gol ${yz(o.a)}, yediğimiz gol ${yz(o.b)}.` : 'Attığımız ve yediğimiz gol değişmez.'))(T.savunma().find(o => o.secili))}</p>`;
}
const sekme = () => (kip === 'stil' ? stilS() : kip === 'diz' ? dizS() : `<div id="t9-krr">${kararlar()}</div>`);

/* ---------- etki: beklenen gol, güçlü ve zayıf yanlar, hat güçleri ---------- */
E.tkEtki = () => {
  const n = siradaki(); if (!n) return '<p class="dip">Sezon bitti, sıradaki maç yok.</p>';
  const B = beklenen(n.ev, n.dep), a = n.ic ? B.lev : B.ldep, y = n.ic ? B.ldep : B.lev, h = n.ic ? B.hat : [B.hat[1], B.hat[0]], r = T.rakip(n.rakip), o = T.ozet(n.rakip), sat = (x, c) => `<li class="${c}"><span>${x.yazi}</span><b>${x.hedef === 'at' ? 'attığımız' : 'yediğimiz'} ${yz(x.oran)}</b></li>`;
  return `<h2 class="s1-baslik t9-eh">Bu maçta</h2><div class="bek"><span>${esc(K[n.rakip].ad)} maçında beklenen gol</span><b>${tr1(a)}<i>–</i>${tr1(y)}</b><small>attığın · yediğin</small></div><p class="st-r"><i>${sv(IKONLAR[r.kod])}</i><span>${esc(K[n.rakip].ad)}: <b>${T.STILLER[r.kod].ad}</b></span></p>
    ${o.iyi.length + o.kotu.length ? `<ul class="gz">${o.iyi.map(x => sat(x, 'iyi')).join('')}${o.kotu.map(x => sat(x, 'kotu')).join('')}</ul>` : '<p class="dip">Dengeli oyunun artısı da eksisi de yok.</p>'}
    <dl class="etk-l dort">${[['Hücum', 'hucum'], ['Orta saha', 'orta'], ['Savunma', 'defans'], ['Kaleci', 'kaleci']].map(([ad, al]) => `<div><dt>${ad}</dt><dd class="${yon(Math.round(h[0][al]), Math.round(h[1][al]))}">${Math.round(h[0][al])}<small>${Math.round(h[1][al])}</small></dd></div>`).join('')}</dl><p class="dip">Yüzdeler maç motorunun kullandığı sayılardır, gerçek ölçüm değil oyun kuralıdır. Altta büyük sayı sen, küçük sayı ${esc(K[n.rakip].ad)}.</p>`;
};
const bantYaz = () => { const n = siradaki(); return `<b>${esc(S.takt.diz)}</b><span>· ${stilAd(T.ben())}${n ? ` · sıradaki rakip ${esc(K[n.rakip].ad)}` : ''}</span>`; };
E.tkBant = () => { const b = $('#t9-bant'); if (b) b.innerHTML = bantYaz(); };
const dipYaz = () => (E.tkPul() ? '<span><i class="t9-nokta uy" aria-hidden="true"></i>Stile uyuyor</span><span><i class="t9-nokta uymaz" aria-hidden="true"></i>Stile uymuyor</span><span>Oyuncuya dokun: oyuncu kartı</span>' : '<span>Oyuncuya dokun: oyuncu kartı</span>');

/* ---------- oda ---------- */
const SEKME = [['stil', 'Oyun stili'], ['diz', 'Diziliş'], ['mac', 'Bu maç']];
E.tkOda = faz => `<div class="oda oda-taktik"><header class="k9-bas"><div class="s1-bant"><h1>Taktik</h1><p id="t9-bant">${bantYaz()}</p></div></header>
    <div class="t9-izgara"><section class="s1-panel t9-saha-p" aria-labelledby="t9-h1"><div class="s1-panel-bas"><h2 id="t9-h1">Sahada</h2><div class="s1-sekmeler ikili t9-faz" role="group" aria-label="Top kimde">${[['top', 'Top bizde'], ['sav', 'Top rakipte']].map(([k, a]) => `<button type="button" class="s1-sekme" data-e="faz:${k}" aria-pressed="${faz === k}">${a}</button>`).join('')}</div></div>
      <div class="t9-sk"><div class="k9-saha t9-saha" id="t9-saha">${tebesir}<div class="t9-dkl" id="t9-dkl">${tahta()}</div></div></div><p class="s1-dipnot t9-dip" id="t9-dip">${dipYaz()}</p></section>
    <div class="t9-yan"><section class="s1-panel t9-ayar" aria-label="Taktik ayarları"><div class="s1-sekmeler t9-s" role="group" aria-label="Taktik bölümü">${SEKME.map(([k, a]) => `<button type="button" class="s1-sekme" data-e="tkkip:${k}" aria-pressed="${kip === k}">${a}</button>`).join('')}</div><div id="t9-S">${sekme()}</div></section>
    <section class="s1-panel t9-etki" id="t9-etki">${E.tkEtki()}</section></div></div></div>`;
const dipTazele = () => { const d = $('#t9-dip'); if (d) d.innerHTML = dipYaz(); };
const tazele = () => { const o = $('#t9-S'); if (o) o.innerHTML = sekme(); tahtaYenile(); dipTazele(); };
EY.tkkip = k => { kip = k; $$('.t9-s button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'tkkip:' + k)); tazele(); tik(560); };
EY.ince = () => { ince = !ince; const o = $('#t9-S'); if (o) o.innerHTML = sekme(); tik(560); };
EY.stil = k => { if (canliMi()) return; T.sec(k); tazele(); titre(12); tik(700); };
EY.stilsifir = () => { if (canliMi()) return; T.sifirla(); tazele(); titre(8); };
EY.savdiz = t => { if (canliMi()) return; T.yaz({ tip: t }); fazSec('sav'); tazele(); titre(12); tik(620); };
E.tkDiz = () => { const o = $('#t9-S'); if (o && kip === 'diz') o.innerHTML = sekme(); };
document.addEventListener('input', e => {
  const k = e.target.dataset?.kol; if (!k) return; if (S.asama === 'canli') { canliMi(); e.target.value = T.ben()[k]; return; } const v = +e.target.value, s = T.ben(); if (s[k] === v) return;
  T.yaz({ [k]: v }); const d = T.KOLLAR.find(q => q.kod === k), o = e.target.closest('.kyd'); e.target.style.setProperty('--v', (v + 2) / 4); e.target.setAttribute('aria-valuetext', d.ara[v + 2]); $('b', o).textContent = d.ara[v + 2]; titre(10); tik(620 + v * 60);
  const x = document.createElement('div'); x.innerHTML = sekme(); for (const c of ['.st-b', '.st-u', '.st-k']) { const y = $(c, x), z = $('#t9-S ' + c); if (y && z) z.replaceWith(y); else if (z) z.remove(); else if (y) (c === '.st-u' && $('#t9-S .st-k') ? $('#t9-S .st-k').before(y) : $('#t9-S').append(y)); } /* kaydırıcı yeniden çizilmez, parmak altında kalır */
  if (k === 'pres' || k === 'hat') fazSec('sav'); else fazSec('top'); tahtaYenile(); dipTazele();
});
