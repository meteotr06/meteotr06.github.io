/* LİG — Seçenek 1 “Yayın Gecesi” (tasarim-9, 22 Ara). Tek ana odak: tam puan durumu (18 takım; O G B M A Y Av P ve son 5).
   Görünüm: Puan durumu | Fikstür | Oyuncular | Kupa (kupa yalnız sezon sonunda). Puan durumunda tablo seçici: Puan · Son 5 maç · Sıradaki rakipler · Sıra geçmişi; yanında maç seçici: Tüm · İç saha · Dış saha.
   Sayılar: “tüm maçlar” tablosu motorun KENDİ tablosudur (S.tablo + siralama(): puan, averaj, atılan gol, ikili averaj).
   İç saha, dış saha ve son 5 bakışı hafta arşivinden (S.sonuclar) yeniden toplanır. Takım kimliği forma resmidir (gorsel.js arma = iç saha forması), logo yok.
   Eski tasarim-7 kodu: _eski/lig.js.tasarim7. Kaldırılan kupa vitrininin (ilk üç forma) işlevi = tablo satırı (takım sayfası). */
import { FIK, HAFTA_SAYI, HAT, HAT_SIRA, K, MEVKI_AD, S, aiXI, avYaz, bizXI, deger, esc, guc, kirp, siralama, siraNo, tr1 } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { arma, depKit, forma, klMi, macKiti } from './gorsel.js';
import { $, $$, E, EY, YAY, az, canlandir, dil, foto, formHtml, gucYaz, ligAdi, puanR, sayfaAc, soyad, tamAnlik, tamAnlikHam, ui, yak, yasYaz } from './ekran.js';

/* oynanan hafta: merkez.js ile aynı tanım (kupa haftaları ligin son haftasında kalır). Kardeş odaya bağlanmasın diye burada */
const oynananHafta = () => (S.asama === 'bitti' || S.asama === 'sezonsonu' ? Math.min(HAFTA_SAYI, S.hafta) : Math.min(HAFTA_SAYI, S.hafta - 1));
/* forma resmi: alt yazısı boş (yanında takım adı yazılı; ekran okuyucu adı iki kez okumasın) */
const fk = (ki, cls = 's1-forma-k') => arma(ki, cls).replace(/ alt="[^"]*"/, ' alt=""');
const sizR = ki => (ki === S.biz ? ' <span class="s1-rozet biz lg-siz" aria-hidden="true">Siz</span><span class="s1-gizli">, sizin takımınız</span>' : '');

/* ---------- PUAN TABLOSU: aynı tabloya dört bakış ---------- */
const bos = () => K.map(() => ({ o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] }));
function ekle(r, at, ye) { r.o++; r.a += at; r.y += ye; const s = at > ye ? 'G' : at < ye ? 'M' : 'B'; r[s.toLowerCase()]++; r.p += s === 'G' ? 3 : s === 'B' ? 1 : 0; r.form.push(s); }
/* kapsam: tum | ic | dis · son: yalnız her takımın son n maçı · kadar: o haftaya kadar */
export function tabloHesap(kapsam = 'tum', son = 0, kadar = oynananHafta()) {
  const L = K.map(() => []); for (let h = 1; h <= kadar; h++) (S.sonuclar[h] || []).forEach(r => { if (kapsam !== 'dis') L[r.ev].push([r.eg, r.dg]); if (kapsam !== 'ic') L[r.dep].push([r.dg, r.eg]); });
  const T = bos(); L.forEach((m, ki) => (son ? m.slice(-son) : m).forEach(x => ekle(T[ki], ...x))); return T;
}
/* resmî sıra, geçmiş haftalar için (seyir). Motorun puanDurumu adımlarıyla aynı (js/kurallar.js puan.siralama: puan, averaj, atılan gol, aralarındaki maçların averajı; sonra ad):
   eşit kalan grup bir sonraki ölçüte geçer, ikili averaj yalnız o grubun kendi aralarındaki maçlardan (o haftaya kadar). Motor bu sırayı yalnız son iki hafta için verir (siralama, S.oncekiSira).
   22 Ara düzeltme: eskiden alt tablo sırası (siralama(T): puan, averaj, gol, sonra ALFABE) kullanılıyordu; eşitlik ikili averaja inince geçmiş haftanın sırası yanlış çiziliyordu */
export function resmiSira(T, kadar) {
  const ikili = g => { const ic = new Set(g), f = new Map(g.map(i => [i, 0])); for (let h = 1; h <= kadar; h++) (S.sonuclar[h] || []).forEach(r => { if (ic.has(r.ev) && ic.has(r.dep) && r.ev !== r.dep) { f.set(r.ev, f.get(r.ev) + r.eg - r.dg); f.set(r.dep, f.get(r.dep) + r.dg - r.eg); } }); return i => f.get(i); };
  const OLC = [() => i => T[i].p, () => i => T[i].a - T[i].y, () => i => T[i].a, ikili];
  const diz = (g, k) => { if (g.length < 2) return g; if (k >= OLC.length) return g.slice().sort((a, b) => K[a].ad.localeCompare(K[b].ad, 'tr')); const f = OLC[k](g), s = g.slice().sort((a, b) => f(b) - f(a)), c = []; for (let j = 0; j < s.length;) { let q = j + 1; while (q < s.length && f(s[q]) === f(s[j])) q++; c.push(...diz(s.slice(j, q), k + 1)); j = q; } return c; };
  return diz(K.map((_, i) => i), 0);
}
let seyirB = { z: '' };
export function seyir() { /* her hafta sonunda kaçıncı sıradaydı: son hafta motorun kendi sırası (tablo ve çizginin ucu aynı), öncekiler resmiSira */
  const o = oynananHafta(), z = S.sezonNo + '-' + o + '-' + S.tohum; if (seyirB.z !== z) { const Y = K.map(() => []); for (let h = 1; h <= o; h++) (h === o ? siralama() : resmiSira(tabloHesap('tum', 0, h), h)).forEach((ki, i) => Y[ki].push(i + 1)); seyirB = { z, Y }; } return seyirB.Y;
}
export function siradaki(ki, n = 3) { const L = []; for (let h = S.hafta + (S.asama === 'bitti' ? 1 : 0); h <= HAFTA_SAYI && L.length < n; h++) { const m = FIK[h - 1].find(x => x.includes(ki)); if (m) L.push({ h, r: m[0] === ki ? m[1] : m[0], ic: m[0] === ki }); } return L; }
/* takım gücü: ilk 11’in motor gücü; 11’de gücü tahmin edilen oyuncu varsa toplam da tahmindir (≈) */
const gucT = ki => { const xi = ki === S.biz ? bizXI() : aiXI(ki); return { v: guc(xi, tamAnlikHam), tah: xi.some(s => s.p && s.p.reytingTahmini) }; };
const ort = L => L.reduce((t, x) => t + x, 0) / (L.length || 1);
/* 22 Ara gece (Opus, kullanıcı: "çok karışık, kimse bir şey anlamıyor"): dört sekmelik ikinci sıra yerine TEK seçici, adlar düz Türkçe (Zorluk, Seyir anlaşılmıyordu) */
const MERCEK = { puan: ['Puan', 'Puan durumu'], form: ['Son 5 maç', 'Son beş maçın tablosu'], zorluk: ['Sıradaki rakipler', 'Sıradaki üç rakibin gücü'], seyir: ['Sıra geçmişi', 'Haftalara göre sıra'] };
const KAPSAM = { tum: 'Tüm maçlar', ic: 'İç saha', dis: 'Dış saha' };
/* sütun başlığı: dar ekranda harf, geniş ekranda tam ad; ekran okuyucu her zaman tam adı okur */
const bas = (kisa, uzun, tam, cls = '') => `<th scope="col" class="${cls}" title="${tam}"><span class="kz" aria-hidden="true">${kisa}</span><span class="uz" aria-hidden="true">${uzun}</span><span class="s1-gizli">${tam}</span></th>`;
const sraH = (i, e) => `<td class="sr"><span>${i + 1}</span>${e > i ? `<span class="lg-ok yuk" aria-hidden="true" title="${e - i} sıra yükseldi"></span><span class="s1-gizli">, ${e - i} sıra yükseldi</span>` : e < i ? `<span class="lg-ok dus" aria-hidden="true" title="${i - e} sıra düştü"></span><span class="s1-gizli">, ${i - e} sıra düştü</span>` : ''}</td>`;
const takimH = (ki, alt = '') => `<td class="sl"><button class="lg-tk" data-e="takim:${ki}">${fk(ki)}<span class="lg-ad"><b>${esc(K[ki].ad)}</b>${sizR(ki)}</span>${alt ? `<span class="lg-alt">${alt}</span>` : ''}</button></td>`;
const satir = (ki, i, ic, ek = '') => `<tr data-ki="${ki}" data-e="takim:${ki}" class="${ki === S.biz ? 's1-biz' : ''}" style="--i:${i}" ${ek}>${ic}</tr>`;
const tbl = (cap, kafa, govde, cls = '', ek = '') => `<div class="lg-tablo-kap"><table class="s1-tablo lg-t ${cls}" id="puan"><caption class="s1-gizli">${cap}</caption><thead><tr><th scope="col" class="sr" title="Sıra"><span aria-hidden="true">#</span><span class="s1-gizli">Sıra</span></th><th scope="col" class="sl">Takım${ek}</th>${kafa}</tr></thead><tbody>${govde}</tbody></table></div>`;
/* 22 Ara akşam (Opus, kullanıcı: "karışıklığı gider"): Tüm · İç saha · Dış saha artık ayrı bir sekme sırası değil, tablonun Takım başlığındaki küçük seçici (FM'deki gibi). Telefonda sekme sırası 3'ten 2'ye indi */
const kapsamSec = kp => `<select class="lg-sec lg-kapsam-sec" aria-label="Hangi maçlar">${Object.entries(KAPSAM).map(([k, a]) => `<option value="${k}"${kp === k ? ' selected' : ''}>${a}</option>`).join('')}</select>`;
const yok = m => `<p class="lg-bos">${m}</p>`;
/* dar ekranda (1280 px altı) başlıklar tek harf: anlamları dipnotta yazılı (dokunmatikte title açılmaz). Telefonda gizli sütunların (G B M A Y) açıklaması da gizli */
const HARF_PUAN = '<span class="lg-harf" aria-hidden="true">O: oynadığı maç<span class="lg-gz">, G: galibiyet, B: beraberlik, M: mağlubiyet, A: attığı gol, Y: yediği gol</span>, Av: averaj, P: puan.</span>';
const HARF_FORM = '<span class="lg-harf" aria-hidden="true">Av: averaj, P: puan.</span>';
function cizgi(y, w, h, N = K.length) { const x = i => (y.length < 2 ? w / 2 : 3 + i / (y.length - 1) * (w - 6)), q = v => 3 + (v - 1) / (N - 1) * (h - 6); return { d: y.map((v, i) => `${x(i).toFixed(1)},${q(v).toFixed(1)}`).join(' '), x: x(y.length - 1), y: q(y[y.length - 1]), q }; }
function seyirBuyuk() {
  const y = seyir()[S.biz], o = y.length, w = Math.max(300, Math.min(760, innerWidth - 72)), h = 132, c = cizgi(y, w - 40, h);
  return `<figure class="lg-sy"><figcaption><b>${esc(K[S.biz].ad)}</b> <span>${o > 1 ? `en iyi ${Math.min(...y)}., en kötü ${Math.max(...y)}. sıra` : `${o}. hafta sonunda ${y[0]}. sıra`}</span></figcaption><svg width="${w}" height="${h + 12}" viewBox="0 -6 ${w} ${h + 12}" role="img" aria-label="Haftalara göre sıra: ${y.join(', ')}">${[1, 6, 12, K.length].map(v => `<line x1="0" x2="${w - 36}" y1="${c.q(v)}" y2="${c.q(v)}"/><text x="${w - 30}" y="${c.q(v) + 5}">${v}.</text>`).join('')}<polyline points="${c.d}"/><circle cx="${c.x}" cy="${c.y}" r="5"/></svg></figure>`;
}
function tablo() {
  const o = oynananHafta(), mr = MERCEK[ui.mercek] ? ui.mercek : 'puan', kp = (mr === 'puan' || mr === 'form') && KAPSAM[ui.kapsam] ? ui.kapsam : 'tum';
  const arac = `<div class="lg-arac"><select class="lg-sec lg-bakis-sec" aria-label="Tablo">${Object.entries(MERCEK).map(([k, [a, t]]) => `<option value="${k}"${mr === k ? ' selected' : ''} title="${t}">${a}</option>`).join('')}</select>${mr === 'puan' || mr === 'form' ? kapsamSec(kp) : ''}</div>`;
  if (mr === 'puan') {
    const T = kp === 'tum' ? S.tablo : tabloHesap(kp), s = kp === 'tum' ? siralama() : siralama(T), on = kp === 'tum' && o > 1 && S.oncekiSira ? S.oncekiSira : null;
    const kafa = bas('O', 'Maç', 'Oynadığı maç') + bas('G', 'Galibiyet', 'Galibiyet', 'lg-gz') + bas('B', 'Beraberlik', 'Beraberlik', 'lg-gz') + bas('M', 'Mağlubiyet', 'Mağlubiyet', 'lg-gz') + bas('A', 'Attığı gol', 'Attığı gol', 'lg-gz') + bas('Y', 'Yediği gol', 'Yediği gol', 'lg-gz') + bas('Av', 'Averaj', 'Averaj') + bas('P', 'Puan', 'Puan', 'p') + bas('Son 5', 'Son 5 maç', 'Son 5 maç, soldan sağa eskiden yeniye', 'fr');
    const govde = s.map((ki, i) => { const r = T[ki], e0 = on ? on.indexOf(ki) : i, e = e0 < 0 ? i : e0, f = formHtml(r.form.slice(-5)); return satir(ki, i, `${sraH(i, e)}${takimH(ki, f)}<td>${r.o}</td><td class="lg-gz">${r.g}</td><td class="lg-gz">${r.b}</td><td class="lg-gz">${r.m}</td><td class="lg-gz">${r.a}</td><td class="lg-gz">${r.y}</td><td class="av">${avYaz(r.a - r.y)}</td><td class="p" data-say="${r.p}">${r.p}</td><td class="fr">${f}</td>`, `data-d="${e - i}"`); }).join('');
    return arac + tbl(`${ligAdi} puan durumu, ${KAPSAM[kp].toLowerCase()}, ${o}. hafta sonunda`, kafa, govde, 'lg-t-puan') + `<p class="s1-dipnot lg-dip"><span>${kp === 'tum' ? 'Puan eşitse averaja, sonra atılan gole, sonra aralarındaki maçların averajına bakılır.' : 'Yalnız ' + (kp === 'ic' ? 'iç saha' : 'dış saha') + ' maçları sayılır; eşitlikte averaj, sonra atılan gol.'}</span><span class="lg-dar">Galibiyet, beraberlik ve goller için takıma dokun.</span><span class="lg-s5">Son 5: soldan sağa eskiden yeniye.</span>${HARF_PUAN}</p>`;
  }
  if (mr === 'form') {
    if (!o) return arac + yok('Son 5 maç tablosu ilk maçtan sonra görünür.'); const T = tabloHesap(kp, 5);
    const kafa = bas('Son 5', 'Son 5 maç', 'Son 5 maç, soldan sağa eskiden yeniye', 'fr fr5') + bas('Av', 'Averaj', 'Son 5 maçta averaj') + bas('P', 'Puan', 'Son 5 maçta puan', 'p');
    return arac + tbl(`Son beş ${kp === 'ic' ? 'iç saha maçı' : kp === 'dis' ? 'dış saha maçı' : 'maç'} tablosu`, kafa, siralama(T).map((ki, i) => { const f = formHtml(T[ki].form); return satir(ki, i, `${sraH(i, i)}${takimH(ki, f)}<td class="fr fr5">${f}</td><td class="av">${avYaz(T[ki].a - T[ki].y)}</td><td class="p">${T[ki].p}</td>`); }).join(''), 'lg-t-form') + `<p class="s1-dipnot lg-dip"><span>Yalnız son beş ${kp === 'ic' ? 'iç saha maçı' : kp === 'dis' ? 'dış saha maçı' : 'maç'} sayılır.</span><span>Soldan sağa eskiden yeniye.</span>${HARF_FORM}</p>`;
  }
  if (mr === 'zorluk') {
    const G = K.map((_, ki) => gucT(ki)), Z = K.map((_, ki) => { const L = siradaki(ki); return { ki, L, z: ort(L.map(x => G[x.r].v)), tah: L.some(x => G[x.r].tah) }; }).filter(x => x.L.length).sort((a, b) => b.z - a.z);
    if (!Z.length) return arac + yok('Sezonun bütün maçları oynandı.');
    const kafa = bas('Sıradaki rakipler', 'Sıradaki rakipler', 'Sıradaki üç rakip', 'r3') + bas('Güç', 'Ortalama güç', 'Rakiplerin ortalama ilk 11 gücü', 'p');
    return arac + tbl('Sıradaki üç rakip, en zor fikstür üstte', kafa, Z.map((x, i) => satir(x.ki, i, `${sraH(i, i)}${takimH(x.ki)}<td class="r3">${x.L.map(q => `<span class="lg-rk" title="${esc(K[q.r].ad)}, ${q.ic ? 'iç saha' : 'dış saha'}, güç ${G[q.r].tah ? '≈ ' : ''}${tr1(G[q.r].v)}">${fk(q.r)}<small aria-hidden="true">${q.ic ? 'İç' : 'Dış'}</small><span class="s1-gizli">${esc(K[q.r].ad)}, ${q.ic ? 'iç saha' : 'dış saha'}</span></span>`).join('')}</td><td class="p">${yak(tr1(x.z), x.tah, 'güç')}</td>`)).join(''), 'lg-t-zor') + `<p class="s1-dipnot lg-dip"><span>Güç: sıradaki üç rakibin ilk 11 gücünün ortalaması. En zor fikstür üstte.</span><span>İç: o maç kendi sahasında · Dış: deplasmanda.</span>${Z.some(x => x.tah) ? '<span>≈ tahmini: rakibin 11’inde gücü tahmin edilen oyuncu var.</span>' : ''}</p>`;
  }
  if (!o) return arac + yok('Sıra geçmişi ilk maçtan sonra çizilir.'); const Y = seyir();
  const kafa = bas('Haftalar', 'Hafta hafta sıra', 'Haftalara göre sıra', 'cz') + bas('Aralık', 'En iyi – en kötü', 'En iyi ve en kötü sıra', 'ar');
  return arac + seyirBuyuk() + tbl('Haftalara göre sıra', kafa, siralama().map((ki, i) => { const c = cizgi(Y[ki], 96, 30); return satir(ki, i, `${sraH(i, i)}${takimH(ki)}<td class="cz"><svg viewBox="0 0 96 30" aria-hidden="true"><polyline points="${c.d}"/><circle cx="${c.x}" cy="${c.y}" r="2.6"/></svg></td><td class="ar">${Math.min(...Y[ki])}–${Math.max(...Y[ki])}</td>`); }).join(''), 'lg-t-sey') + '<p class="s1-dipnot lg-dip"><span>Çizgi yukarı çıktıkça sıra yükselir.</span></p>';
}
const tabloYenile = () => { const p = $('.oda-lig .lg-pd'); if (!p) return; p.innerHTML = tablo(); canlandir($('#puan') || $('.oda-lig .lg-bos'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); };
EY.mercek = k => { ui.mercek = k; tabloYenile(); $('.oda-lig .lg-bakis-sec')?.focus({ preventScroll: true }); };
EY.kapsam = k => { if (!KAPSAM[k]) return; ui.kapsam = k; tabloYenile(); $('.oda-lig .lg-kapsam-sec')?.focus({ preventScroll: true }); };
document.addEventListener('change', e => { const t = e.target; if (t && t.classList && t.classList.contains('lg-kapsam-sec')) EY.kapsam(t.value); if (t && t.classList && t.classList.contains('lg-bakis-sec')) EY.mercek(t.value); });

/* ---------- FİKSTÜR: haftanın dokuz maçı; uçta olmayan ok gösterilmez (ölü düğme yok) ---------- */
function fikstur() {
  const h = ui.ligH, sn = S.sonuclar[h], bu = h === S.hafta && S.asama !== 'bitti' && S.asama !== 'sezonsonu';
  const ok = (d, ad, ik) => ((d < 0 ? h > 1 : h < HAFTA_SAYI) ? `<button class="ikon" data-e="ligh:${d}" aria-label="${ad}">${ik}</button>` : '<span class="lg-okbos" aria-hidden="true"></span>');
  const oy = sn ? sn.length : 0;
  return `<div class="lg-hf">${ok(-1, 'Önceki hafta', IK.sol)}<div class="lg-hf-ad"><h2>${h}. hafta</h2><span>${bu ? '<span class="s1-rozet uyari">Bu hafta</span> ' : ''}${oy ? `${oy} maç oynandı` : 'Oynanmadı'}</span></div>${ok(1, 'Sonraki hafta', IK.sag)}</div>
    <ul class="lg-fk-l">${FIK[h - 1].map(([a, b]) => { const r = sn?.find(x => x.ev === a && x.dep === b), biz = a === S.biz || b === S.biz; return `<li class="lg-mac${biz ? ' s1-biz' : ''}"><button class="ev" data-e="takim:${a}"><span><b>${esc(K[a].ad)}</b>${sizR(a)}</span>${fk(a)}</button><b class="lg-skor${r ? '' : ' yok'}">${r ? `${r.eg}<i aria-hidden="true">–</i><span class="s1-gizli"> – </span>${r.dg}` : '<span aria-hidden="true">–</span><span class="s1-gizli">oynanmadı</span>'}</b><button class="dep" data-e="takim:${b}">${fk(b)}<span><b>${esc(K[b].ad)}</b>${sizR(b)}</span></button></li>`; }).join('')}</ul>
    <p class="s1-dipnot lg-dip"><span>Solda ev sahibi, sağda konuk takım.</span><span>Takıma dokun: kadrosu ve puanı.</span></p>`;
}

/* ---------- OYUNCULAR: haftanın 11’i ve sezonun en iyileri (ikisi de maç ekranındaki puandan) ---------- */
/* haftanın 11’i: oyuncu o hafta sahaya hangi formayla çıktıysa o (maç ekranıyla aynı kural, gorsel.js macKiti: iç saha takımı kendi formasıyla, deplasmandaki takım
   biz isek deplasman formasıyla, rakipse yalnız renkler karışırsa; kaleci .kl). Maç bulunamazsa iç saha forması (kimlik). 22 Ara düzeltme: eskiden herkes iç saha formalıydı */
const h11Forma = (x, h) => { const m = (S.sonuclar[h] || []).find(r => r.ev === x.ki || r.dep === x.ki), kl = klMi(x.p); if (!m) return forma(x.ki, { w: 220, kl }); const MK = macKiti(m.ev, m.dep), y = m.ev === x.ki ? 0 : 1; return forma(x.ki, { w: 220, kt: kl ? MK.kl[y] : MK[y] }); };
function oyuncular() {
  const h = oynananHafta(); if (!h) return `<div class="lg-bos"><b>Henüz puan yok</b><span>İlk haftadan sonra haftanın 11’i burada.</span></div>`;
  const az0 = M.enAzMac();
  return `<div class="lg-oy2"><section aria-labelledby="lgH11"><div class="s1-panel-bas"><h2 id="lgH11">${h}. haftanın 11’i</h2></div><div class="lg-h11">${M.haftanin11(h).map(L => `<div>${L.map(x => `<button data-e="oyuncu:${x.p.id}" aria-label="${esc(x.p.ad)}, ${esc(K[x.ki].ad)}, maç puanı ${tr1(x.v)}" title="${esc(x.p.ad)}, ${esc(K[x.ki].ad)}">${h11Forma(x, h)}${puanR(x.v)}<b lang="${dil(x.p)}">${esc(soyad(x.p.ad))}</b></button>`).join('')}</div>`).join('')}</div><p class="s1-dipnot"><span>En az 45 dakika oynayanlar arasından maç puanı en yüksekler: hücum, orta saha, savunma, kaleci.</span><span>Forma: oyuncunun o maçta giydiği.</span></p></section>
    <section aria-labelledby="lgEi"><div class="s1-panel-bas"><h2 id="lgEi">Sezonun en iyileri</h2></div><p class="s1-dipnot lg-ei-not">${az0 > 1 ? `En az ${az0} maçta puan alanlar, maç puanı ortalamasıyla.` : 'Maç puanı ortalamasıyla.'}</p><ol class="lg-ei">${M.sezonEnIyi(10).map((x, i) => `<li><button data-e="oyuncu:${x.p.id}" class="${x.ki === S.biz ? 's1-biz' : ''}"><i class="no">${i + 1}</i>${foto(x.p, 's1-yuz')}<span class="lg-ei-ad"><b lang="${dil(x.p)}">${esc(x.p.ad)}</b><small>${esc(K[x.ki].ad)}${x.ki === S.biz ? '<span class="s1-gizli">, sizin oyuncunuz</span>' : ''} · ${x.n} maçta puan${x.gol ? `, ${x.gol} gol` : ''}${x.asist ? `, ${x.asist} asist` : ''}</small></span>${puanR(x.v, 2)}</button></li>`).join('')}</ol></section></div>`;
}
/* 22 Ara (denetim odalar B2): n puanın ortalandığı maç sayısıdır (oyuncu sayfasındaki "sezon ortalaması, N maç"), "maçta puan" diye yazılır; gol ve asist motorda
   bütün maçlardan (puansız kısa maç dahil) sayılır. Eskiden "16 maç, 4 asist" yazıyordu: oyuncu 17 maçta oynamış, 5 asist yapmıştı */

/* ---------- KUPA AĞACI: sezon sonu kupası (ilk 8), turlar soldan sağa; uzatma ve penaltı ayrı yazılır ---------- */
function kupaAgaci() {
  const g = M.kupaGorunum?.(); if (!g) return yok('Kupa, lig bitince oynanır.');
  const sk = s => (s ? `${s.evGol + (s.uzatma ? s.uzatma.ev : 0)}–${s.depGol + (s.uzatma ? s.uzatma.dep : 0)}${s.penalti ? `<small>penaltılar ${s.penalti.ev}–${s.penalti.dep}</small>` : s.uzatma ? '<small>uzatmada</small>' : ''}` : '–');
  const sat = (x, i) => `<button data-e="takim:${i}" class="${x.gecen === i ? 'lg-gec' : x.gecen != null ? 'lg-ele' : ''}">${fk(i)}<span><b>${esc(K[i].ad)}</b>${sizR(i)}</span>${x.gecen === i ? '<span class="s1-gizli">, turu geçti</span>' : ''}</button>`;
  const n = g.turlar[0].maclar.length * 2;
  return `<div class="s1-panel-bas"><h2>Sezon sonu kupası</h2></div><p class="s1-dipnot lg-kp-not"><span>Ligi ilk ${n} sırada bitirenler oynar.</span><span>Berabere biten maçta uzatma, sonra penaltı atışları.</span><span>Lig tablosunu etkilemez.</span></p><div class="lg-kp">${g.turlar.map(t => `<section class="lg-kp-tur"><h3>${t.ad}</h3>${t.maclar.map(x => `<div class="lg-kp-mac" role="group" aria-label="${esc(K[x.ev].ad)} – ${esc(K[x.dep].ad)}${x.s ? `, ${sk(x.s).replace(/<[^>]+>/g, ' ')}` : ', oynanmadı'}${x.gecen != null ? `, ${esc(K[x.gecen].ad)} geçti` : ''}">${sat(x, x.ev)}<em>${sk(x.s)}</em>${sat(x, x.dep)}</div>`).join('')}</section>`).join('')}${g.sampiyon != null ? `<section class="lg-kp-tur lg-kp-sm"><h3>Şampiyon</h3><button data-e="takim:${g.sampiyon}">${fk(g.sampiyon, 's1-forma-b')}<b>${esc(K[g.sampiyon].ad)}</b></button></section>` : ''}</div>`;
}

/* ---------- ODA ---------- */
const kipler = () => [['puan', 'Puan durumu'], ['fikstur', 'Fikstür'], ...(M.KOPRU ? [['oyuncu', 'Oyuncular']] : []), ...(M.kupaGorunum?.() ? [['kupa', 'Kupa']] : [])];
const kipGecerli = () => { const L = kipler().map(x => x[0]); if (!L.includes(ui.ligKip)) ui.ligKip = 'puan'; return ui.ligKip; };
const govde = () => { const k = kipGecerli(); return k === 'fikstur' ? `<div id="fk">${fikstur()}</div>` : k === 'oyuncu' ? `<div class="lg-oy">${oyuncular()}</div>` : k === 'kupa' ? `<div class="lg-kp-k">${kupaAgaci()}</div>` : `<div class="lg-pd">${tablo()}</div>`; };
export function ligOda() {
  if (ui.ligH === null) ui.ligH = kirp(oynananHafta() || 1, 1, HAFTA_SAYI);
  const k = kipGecerli(), o = oynananHafta();
  const bilgi = `<span>${esc(S.sezon)} · ${o ? `<b>${o}</b>/${HAFTA_SAYI} hafta oynandı` : 'Sezon başlamadı'}<span class="lg-genis"> · ${K.length} takım</span>${S.hafta > HAFTA_SAYI && S.asama !== 'sezonsonu' ? ' · Sezon sonu kupası' : ''}</span>`;
  return `<div class="oda oda-lig" data-kip="${k}"><header class="lg-ust"><div class="s1-bant lg-bant"><h1>Lig</h1><p>${bilgi}</p></div><div class="s1-sekmeler lg-gor" role="group" aria-label="Görünüm">${kipler().map(([x, a]) => `<button class="s1-sekme" data-e="ligkip:${x}" aria-pressed="${k === x}">${a}</button>`).join('')}</div></header><section class="s1-panel lg-pn" id="lgGovde">${govde()}</section></div>`;
}
EY.ligkip = k => {
  ui.ligKip = k; const g = $('#lgGovde'); if (!g) { E.odaAc('lig'); return; }
  g.innerHTML = govde(); $('.oda-lig').dataset.kip = ui.ligKip;
  $$('.oda-lig .lg-gor button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.e === 'ligkip:' + ui.ligKip)));
  canlandir(g.firstElementChild, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]);
};
/* Merkez’den “fikstür”: Lig odası fikstür görünümünde, oynanan son haftada açılır */
EY.ligfikstur = h => { ui.ligKip = 'fikstur'; ui.ligH = +h > 0 ? kirp(Math.round(+h), 1, HAFTA_SAYI) : null; E.odaAc('lig', ui.oda === 'lig'); };   /* 22 Ara akşam: "ligfikstur:7" fikstürü 7. haftada açar (Gündem: bu haftanın büyük maçı); argümansız: son oynanan hafta */
EY.ligh = d => { const y = kirp(ui.ligH + +d, 1, HAFTA_SAYI); if (y === ui.ligH) return; ui.ligH = y; const f = $('#fk'); if (!f) return; f.innerHTML = fikstur(); canlandir($('.oda-lig .lg-fk-l'), [{ opacity: 0, transform: `translateX(${+d * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 220 }); ($(`.oda-lig [data-e="ligh:${d}"]`) || $(`.oda-lig [data-e="ligh:${-d}"]`))?.focus({ preventScroll: true }); };
/* Oyuncular paneli görünmezken DOM’a girmez; boşta formaları önceden çizilir (telefonda ilk açılış 0,9 sn donuyordu, 15 Ara ölçüm) */
const bostaIsit = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => { try { if (M.KOPRU && oynananHafta()) M.haftanin11(oynananHafta()).forEach(L => L.forEach(x => h11Forma(x, oynananHafta()))); } catch (e) { /* ısıtma yalnız hız içindir */ } }, { timeout: 2500 });
/* sıra değişimi: satırlar eski yerlerinden kayar (haftada bir kez) */
let kaydi = ''; E.sonra = E.sonra || {};
E.sonra.lig = () => { bostaIsit(); const z = S.sezonNo + '-' + oynananHafta(); if (kaydi === z || !S.oncekiSira || az() || !$('.oda-lig .lg-t-puan')) return; kaydi = z; const L = $$('#puan tbody tr'), y = L[0]?.offsetHeight || 0; L.forEach(t => { const d = +t.dataset.d; if (d) t.animate([{ transform: `translateY(${d * y}px)` }, { transform: 'none' }], { duration: 620, delay: 260, easing: YAY, fill: 'backwards' }); }); };

/* ---------- TAKIM SAYFASI: iç saha ve deplasman forması, tablo satırı, kadro ---------- */
const HATAD = { KL: 'Kaleciler', DEF: 'Savunma', OS: 'Orta saha', HUC: 'Hücum' };
EY.takim = (ki, _, e) => {
  e?.stopPropagation?.(); ki = +ki; const k = K[ki]; if (!k) return;
  const t = S.tablo[ki], g = gucT(ki), sira = t && t.o ? siraNo(ki) : 0, kd = k.kadro.slice().sort((a, b) => HAT_SIRA[HAT[a.mevki]] - HAT_SIRA[HAT[b.mevki]] || tamAnlik(b) - tamAnlik(a));
  const say = (ad, v, cls = '') => `<div class="${cls}"><dt>${ad}</dt><dd>${v}</dd></div>`;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button>
    <header class="lgt-bas" style="--t1:${esc(k.renk?.[0] || '#8d9ab8')};--t2:${esc(k.renk?.[1] || '#e9edf5')}"><div class="lgt-formalar"><figure>${forma(ki, { w: 440 }, 'lgt-ic')}<figcaption>İç saha</figcaption></figure><figure>${forma(ki, { w: 300, kt: depKit(ki) }, 'lgt-dep')}<figcaption>Deplasman</figcaption></figure></div>
    <div class="lgt-ad"><h2>${esc(k.ad)}</h2>${ki === S.biz ? '<span class="s1-rozet biz">Sizin takımınız</span>' : ''}<p>${sira ? `${sira}. sıra · ${t.p} puan · ` : ''}ilk 11 gücü ${yak(tr1(g.v), g.tah, 'güç')}</p></div></header>
    ${t ? `<dl class="lgt-sayi">${say('Maç', t.o)}${say('Galibiyet', t.g)}${say('Beraberlik', t.b)}${say('Mağlubiyet', t.m)}${say('Attığı gol', t.a)}${say('Yediği gol', t.y)}${say('Averaj', avYaz(t.a - t.y))}${say('Puan', t.p, 'p')}</dl><div class="lgt-form"><span>Son 5 maç <small>(soldan sağa eskiden yeniye)</small></span>${formHtml(t.form)}</div>` : ''}
    <div class="sy-ic lgt-kadro">${Object.keys(HATAD).map(h => { const L = kd.filter(p => HAT[p.mevki] === h); return L.length ? `<h3>${HATAD[h]} <span class="lgt-n">${L.length}</span></h3><ul class="lgt-oy">${L.map(p => `<li><button data-e="oyuncu:${p.id}">${foto(p, 's1-yuz')}<span><b lang="${dil(p)}">${esc(p.ad)}</b><small>${esc(MEVKI_AD[p.mevki] || p.mevki)} · ${yasYaz(p)} yaş · ${yak(deger(p.deger), !!p.reytingTahmini && !!p.deger, 'değer')}</small></span><strong title="Güç">${gucYaz(p, tamAnlik(p))}</strong></button></li>`).join('')}</ul>` : ''; }).join('')}${g.tah || kd.some(p => p.reytingTahmini || p.yasTahmini) ? '<p class="s1-dipnot">≈ tahmini değer: oyuncu açık veride yok; gücü, yaşı ya da değeri kulübünün ve liginin düzeyinden tahmin.</p>' : ''}</div>`, 'orta lg-takim-s');
};
