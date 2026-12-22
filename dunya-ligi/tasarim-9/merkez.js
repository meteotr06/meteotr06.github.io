/* MERKEZ — Seçenek 1 "Yayın Gecesi" (22 Ara). Tek ana odak: SIRADAKİ MAÇ (iki forma, VS, sıra/puan, son 5, takım gücü, Maç önü).
   Yanında YAPILACAKLAR (karar mesajları seçenekleriyle + gündem), altta SON MAÇ (skor şeridi + goller; maçta giyilen forma, deplasmanda bizim deplasman formamız) ve PUAN DURUMU kesiti.
   Arka plan: gece stadı (s1-ortak.css .s1-ar[data-ar=merkez]). Ekrandaki her sayı motordan okunur; bu dosyada sayı üretilmez.
   Eski merkezden kalkan parçalar ve işlevlerinin yeni yeri: _kurulum/merkez.md */
import { HAFTA_SAYI, K, S, aiXI, avYaz, bizXI, durum, esc, guc, kisaAd, moralAd, ortMoral, siradaki, siralama, siraNo, tr1 } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { arma, forma, macKiti, macRenk } from './gorsel.js';
import { ortam } from './ortam.js';
import { riskli } from './akis.js';
import { $, E, EY, adBoy, formHtml, foto, ligAdi, sayfaAc, tamAnlik, tamAnlikHam, ui, yak, yokTur } from './ekran.js';

/* ekranın geçici durumu (kayda girmez): Yapılacaklar listesi açık mı, pencere boyu değişince sığdırma */
let yapAcik = false, rz = 0;

/* takım gücü: ilk 11’in motor gücü (guc). 11’de gücü tahmin edilen oyuncu varsa toplam da tahmindir: ≈ (Maç önü mac.js ve lig.js ile aynı kural).
   (22 Ara düzeltme: oynananHafta / takimSat / terazi dışa aktarımları hiçbir dosyada içe alınmıyordu, kaldırıldı; eski hali _eski/merkez.js.duzeltme-oncesi) */
const xiOf = ki => (ki === S.biz ? bizXI() : aiXI(ki));
const gucu = ki => guc(xiOf(ki), tamAnlikHam);
const gucTahmin = ki => xiOf(ki).some(s => s.p && s.p.reytingTahmini);
/* sayaç (app.js data-say) yalnız sayıyı yazar; ≈ işareti sayının dışında kalır, yoksa sayaç işareti düz yazıya çevirirdi */
const gucYazi = (v, z) => yak(`<span data-say="">${tr1(v)}</span>`, z, 'güç');
/* motorun dakika etiketi 23' ya da 90+2': ekranda tipografik kesme (mac.js ile aynı) */
const kesme = s => String(s).replace(/\u0027/g, '\u2019');
/* eksik oyuncunun kalan süresi, kısaltmasız */
const kalan = d => (d.ceza ? `${d.ceza} maç` : `${d.sakat} hafta`);

const SONUC = { G: 'Kazandık', B: 'Berabere', M: 'Kaybettik' };
const siraYaz = ki => { const t = S.tablo[ki]; return t.o ? `<b>${siraNo(ki)}.</b> sıra · <b>${t.p}</b> puan` : 'Sezon başı'; };
/* dakika etiketi "27'" ya da "90+2'": sıralama için sayıya */
const dakika = lab => { const [a, b] = String(lab).split('+'); return (parseInt(a, 10) || 0) + (parseInt(b, 10) || 0) / 100; };

/* ================= SIRADAKİ MAÇ (ana odak) ================= */
function taraf(ki, kt) {
  return `<div class="mk-taraf${ki === S.biz ? ' mk-biz' : ''}">${forma(ki, { w: 300, kt }, 'mk-forma')}<h3 class="mk-ad ${adBoy(K[ki].ad)}">${esc(K[ki].ad)}</h3><p class="mk-sira">${siraYaz(ki)}</p>${S.tablo[ki].o ? formHtml(S.tablo[ki].form) : ''}</div>`;   /* sezon başında boş form kutuları gösterilmez */
}
function macPanel() {
  const n = siradaki(); if (!n) return sezonSonu();
  const o = ortam(n.h), kt = macKiti(n.ev, n.dep), a = gucu(n.ev), b = gucu(n.dep), za = gucTahmin(n.ev), zb = gucTahmin(n.dep), bizEv = n.ev === S.biz;
  const zaman = o ? `${o.gun} · ${E.saatYazi?.(n.h) || o.saat} · ${o.havaAd}` : '';
  return `<article class="s1-panel mk-mac" aria-labelledby="mk-mac-b">
    <header class="mk-mac-ust"><h2 class="s1-etiket" id="mk-mac-b">Sıradaki maç</h2><p class="mk-yan"><b>${esc(n.hAd || n.h + '. hafta')}</b> · ${n.kupa ? 'Sezon sonu kupası' : ligAdi} · ${n.ic ? 'İç saha' : 'Deplasman'}${zaman ? `<span class="mk-zaman">${zaman}</span>` : ''}</p>${E.macSaatHap?.() || ''}</header>
    <div class="mk-karsi formalar">${taraf(n.ev, kt[0])}<span class="mk-vs" aria-hidden="true">–</span>${taraf(n.dep, kt[1])}</div>
    <div class="mk-guc" role="group" aria-label="Takım gücü, ilk 11: ${esc(K[n.ev].ad)} ${za ? 'yaklaşık ' : ''}${tr1(a)}, ${esc(K[n.dep].ad)} ${zb ? 'yaklaşık ' : ''}${tr1(b)}"><small>Takım gücü · ilk 11</small>
      <b>${gucYazi(a, za)}</b><span class="mk-cubuk" aria-hidden="true"><i class="${bizEv ? 'biz' : ''}" style="flex-grow:${a.toFixed(2)}"></i><i class="${bizEv ? '' : 'biz'}" style="flex-grow:${b.toFixed(2)}"></i></span><b>${gucYazi(b, zb)}</b></div>
    <div class="mk-eylem"><button class="s1-dugme ana" data-e="oda:mac">Maç önü${IK.sag}</button><button class="s1-dugme ikincil" data-e="oda:kadro">İlk 11’i gör</button></div>
  </article>`;
}
/* sezon bitti (sıradaki maç yok): şampiyon ve kupa şampiyonu, formalarıyla */
function sezonSonu() {
  const s = siralama(), y = siraNo(S.biz), k = M.kupaGorunum?.(), iki = !!(k && k.sampiyon != null), sp = (ki, alt) => `<div class="mk-taraf${ki === S.biz ? ' mk-biz' : ''}">${forma(ki, { w: 300 }, 'mk-forma')}<h3 class="mk-ad ${adBoy(K[ki].ad)}">${esc(K[ki].ad)}</h3><p class="mk-sira">${alt}</p></div>`;
  return `<article class="s1-panel mk-mac mk-bitti" aria-labelledby="mk-mac-b">
    <header class="mk-mac-ust"><h2 class="s1-etiket" id="mk-mac-b">Sezon bitti</h2><p class="mk-yan">${esc(K[S.biz].ad)} <b>${y}.</b> oldu · <b>${S.tablo[S.biz].p}</b> puan</p></header>
    <div class="mk-karsi formalar${iki ? '' : ' mk-tek'}">${sp(s[0], `Lig şampiyonu · <b>${S.tablo[s[0]].p}</b> puan`)}${iki ? sp(k.sampiyon, 'Sezon sonu kupası şampiyonu') : ''}</div>
    <div class="mk-eylem"><button class="s1-dugme ana" data-e="oda:lig">Puan durumu${IK.sag}</button></div>
  </article>`;
}

/* ================= YAPILACAKLAR: kararlar önce, sonra gündem ve haberler. Her satır kayıttan hesaplanır, dokununca ilgili yere gider ================= */
function kararKart(id) {
  const m = S.mesajlar.find(x => x.id === id); if (!m) return '';
  return `<article class="mk-kr" aria-label="Karar: ${esc(m.baslik)}"><span class="gi" aria-hidden="true">${IK[m.tur] || IK.kutu}</span><div class="mk-kr-ic"><p class="mk-kr-kim">${esc(m.kim)}</p><h3>${esc(m.baslik)}</h3><p class="mk-kr-m">${esc(m.metin)}</p>
    <div class="mk-kr-sec">${m.secenek.map((x, i) => `<button class="s1-dugme kucuk ikincil" data-e="kararsec:${m.id}:${i}">${esc(x.ad)}</button>`).join('')}</div></div></article>`;
}
function yapilacaklar() {
  const kr = E.kararlar(), bl = E.bilgiler(), kd = K[S.biz].kadro, L = [], hazir = S.asama === 'hazirlik';
  const sat = (e, ik, b, alt, sag = '', cls = '') => L.push(`<button class="gs ${cls}" data-e="${e}"><span class="gi">${ik}</span><span class="gm"><b>${b}</b><small>${alt}</small></span>${sag}<i class="ok">${IK.sag}</i></button>`);
  /* 1. cevap bekleyenler: mesaj kararı seçenekleriyle burada, transfer kararı satır olarak */
  kr.forEach(x => L.push(x.e.startsWith('mesaj:') ? kararKart(x.e.slice(6)) : E.kuyrukSat(x)));
  /* 2. bu hafta yapılacaklar */
  const an = E.antrenmanOzet?.(); if (an && !an.secili) sat('antrenman', IK.saat || IK.oyuncu, 'Antrenman seç', esc(an.not), '<em class="kr">Seç</em>');
  const rs = hazir ? riskli() : [];
  if (rs.length) sat('riskac', IK.saglik, `Riskli ${rs.length} oyuncu`, rs.map(x => `${esc(kisaAd(x.p.ad))} %${tr1(x.r * 100)}`).join(' · '), '<em class="kr">Risk</em>');
  else { const yr = bizXI().filter(s => s.p && durum(s.p).kond < 75); if (yr.length) sat('kadrosirala:kond', IK.oyuncu, `İlk 11’de ${yr.length} yorgun oyuncu`, yr.slice(0, 3).map(s => `${esc(kisaAd(s.p.ad))} %${Math.round(durum(s.p).kond)}`).join(' · '), '<em class="kr">Yorgun</em>'); }
  const sk = kd.filter(p => durum(p).sakat > 0), skT = sk.every(p => yokTur(durum(p)) === 'Sakat');
  /* tek oyuncu: "Ruiz hasta" / "2 hafta yok"; birden çok: hepsi sakatsa "Ruiz 2 hafta", karışıksa "Piotrowski cezalı, 1 maç" (kısaltma yok) */
  if (sk.length) sat('kadrosirala:sakat', IK.saglik, sk.length === 1 ? `${esc(kisaAd(sk[0].ad))} ${yokTur(durum(sk[0])).toLocaleLowerCase('tr-TR')}` : `${sk.length} oyuncu ${skT ? 'sakat' : 'eksik'}`,
    sk.length === 1 ? `${kalan(durum(sk[0]))} yok` : sk.map(p => { const d = durum(p); return `${esc(kisaAd(p.ad))} ${skT ? '' : `${yokTur(d).toLocaleLowerCase('tr-TR')}, `}${kalan(d)}`; }).join(' · '), `<em class="sM">${skT ? 'Sakat' : 'Eksik'}</em>`);
  /* SÖZLEŞME (22 Ara): son sezonu olanlar, sezonun son haftalarında; dokununca oyuncu kartı (uzatma orada) */
  const bt = M.bitecekler ? M.bitecekler().map(o => kd.find(p => p.id === o.id)).filter(Boolean) : [];
  if (bt.length && S.hafta > HAFTA_SAYI - M.sozlesmeUyariHaftasi()) sat(`oyuncu:${bt[0].id}`, IK.kutu, bt.length === 1 ? `${esc(kisaAd(bt[0].ad))}: sözleşmesi bitiyor` : `${bt.length} oyuncunun sözleşmesi bitiyor`, `${bt.slice(0, 4).map(p => esc(kisaAd(p.ad))).join(' · ')} · uzatmazsan sezon sonunda ayrılır`, '<em class="sM">Sözleşme</em>');
  /* söylenti 22 Ara akşam Gündem’e taşındı (haber, yapılacak iş değil) */
  /* 3. haberler (tek seçenekli mesajlar), sonra bilgi satırları */
  bl.forEach(x => L.push(E.kuyrukSat(x)));
  if (an && an.secili) sat('antrenman', IK.saat || IK.oyuncu, `Antrenman: ${an.ad.toLocaleLowerCase('tr-TR')}`, esc(an.not));
  const mo = ortMoral(); sat(M.soyunma ? 'soyunma' : 'kadrosirala:moral', IK.kadro, `Takım morali ${moralAd(mo).toLocaleLowerCase('tr-TR')}`, M.soyunma ? E.huzurOzet() : 'Oyuncu oyuncu gör', `<span class="olcek" style="--d:${Math.round(mo)}%"><b>${Math.round(mo)}</b><i></i></span>`);
  return `<aside class="s1-panel mk-yap${yapAcik ? ' acik' : ''}" aria-labelledby="mk-yap-b"><div class="s1-panel-bas"><h2 id="mk-yap-b">Yapılacaklar</h2>${kr.length ? `<span class="s1-sayac" title="Cevap bekleyen karar" aria-label="${kr.length} karar bekliyor">${kr.length}</span>` : ''}</div>
    ${karsila()}<ul class="mk-yap-l">${L.map(h => `<li>${h}</li>`).join('')}</ul><button class="s1-dugme kucuk ikincil mk-daha" data-e="mkdaha" aria-expanded="${yapAcik}" hidden></button></aside>`;
}
/* KARŞILAMA: ilk sezonun ilk haftasında, yardımcı antrenör durumu üç cümleyle anlatır. Sayılar kayıttan (M.baslangicOzet) */
function karsila() {
  if (S.karsilandi || (S.sezonNo || 0) > 0 || S.hafta !== 1 || S.asama !== 'hazirlik' || !M.baslangicOzet) return ''; const o = M.baslangicOzet(); if (!o) return '';
  const para = o.kasa != null && M.kararlar?.para ? M.kararlar.para(o.kasa) : null;
  return `<section class="karsila" aria-label="Yardımcı antrenör"><div class="ks-ust"><span class="ks-yz" aria-hidden="true">YA</span><span><small>Yardımcı antrenör</small><b>Hoş geldin hocam</b></span></div>
    <p>${o.sira && o.sira > o.n / 2 ? 'Kadromuz zayıf başlıyor' : 'Kadromuz'}: <b>${o.A} altın</b>, <b>${o.G} gümüş</b>, <b>${o.B} bronz</b> oyuncu.${o.sira ? ` Bu kadroyla beklenen sıramız <b>${o.sira}.</b> (${o.n} takım). Yönetimin hedefi: ${esc(o.hedef)}.` : ''}</p>
    <p>Önce kadroya bak, sonra Maç önü düğmesiyle maç gününe geç.${para ? ` Kasada <b>${para}</b> var; transferle güçlenebiliriz.` : ''}</p>
    <div class="ks-d"><button class="s1-dugme kucuk ikincil" data-e="oda:kadro">Kadroya bak</button><button class="s1-dugme kucuk ikincil" data-e="karsila">Tamam</button></div></section>`;
}
EY.karsila = () => { S.karsilandi = true; M.kaydet ? M.kaydet() : 0; const e = document.querySelector('.karsila'); if (e) e.remove(); sigdir(); };

/* ================= SON MAÇ: skor şeridi (iki satır, tam adlar) + goller. Forma: o maçta giyilen (macKiti) ================= */
function skorSerit(m, kt, cls = '') {
  const [ra, rb] = macRenk(m.ev, m.dep), kaz = m.skor[0] > m.skor[1] ? 0 : m.skor[1] > m.skor[0] ? 1 : -1;
  const sat = (ki, s, r) => `<span class="mk-sk-s${kaz === s ? ' kazanan' : ''}${ki === S.biz ? ' mk-biz' : ''}" style="--r:${r}">${forma(ki, { w: 120, kt: kt[s] }, 'mk-sk-f')}<span class="mk-sk-ad">${esc(K[ki].ad)}</span><b class="mk-sk-n">${m.skor[s]}</b></span>`;
  return `<span class="mk-skor ${cls}" role="img" aria-label="Maç sonu: ${esc(K[m.ev].ad)} ${m.skor[0]}, ${esc(K[m.dep].ad)} ${m.skor[1]}"><span class="mk-sk-d" aria-hidden="true">Maç sonu</span><span class="mk-sk-ic" aria-hidden="true">${sat(m.ev, 0, ra)}${sat(m.dep, 1, rb)}</span></span>`;
}
function olayListe(m, kt) {
  const L = m.olaylar.map((o, i) => ({ ...o, i, dk: dakika(o.lab) })).sort((a, b) => a.dk - b.dk || a.i - b.i);
  return L.map(o => { const ki = o.s ? m.dep : m.ev; return `<li class="${ki === S.biz ? 'mk-biz' : ''}"><span class="mk-dk">${esc(kesme(o.lab))}</span><span class="mk-ol-ik" aria-hidden="true">${o.tip === 'gol' ? IK.top : IK.kirmizi}</span><span class="mk-ol-ad"><span class="s1-gizli">${o.tip === 'gol' ? 'Gol' : 'Kırmızı kart'}: </span>${esc(o.ad)}${o.pen ? ' (penaltı)' : ''}</span>${forma(ki, { w: 60, kt: kt[o.s] }, 's1-forma-k')}<span class="s1-gizli"> · ${esc(K[ki].ad)}</span></li>`; }).join('');
}
function sonMacPanel() {
  const m = S.sonMac;
  if (!m) return `<section class="s1-panel mk-son" aria-labelledby="mk-son-b"><div class="s1-panel-bas"><h2 id="mk-son-b">Son maç</h2></div><p class="bos">Sezonun ilk maçı henüz oynanmadı.</p><button class="s1-dugme kucuk ikincil" data-e="ligfikstur">Fikstür${IK.sag}</button></section>`;
  const kt = macKiti(m.ev, m.dep), biz = m.ev === S.biz ? 0 : 1, n = m.olaylar.length;
  return `<section class="s1-panel mk-son" aria-labelledby="mk-son-b"><div class="s1-panel-bas"><h2 id="mk-son-b">Son maç</h2><span class="mk-son-yan">${m.etiket ? esc(m.etiket) : `${m.hafta}. hafta`} · ${biz ? 'Deplasman' : 'İç saha'} <em class="s1-rozet ${{ G: 'iyi', B: 'notr', M: 'kotu' }[m.sonuc]}">${SONUC[m.sonuc]}</em></span></div>
    <button class="mk-son-d" data-e="sonmac" aria-label="Son maçın ayrıntısı: ${esc(K[m.ev].ad)} ${m.skor[0]}, ${esc(K[m.dep].ad)} ${m.skor[1]}">${skorSerit(m, kt)}
      ${n ? `<ol class="mk-olay">${olayListe(m, kt)}</ol><span class="mk-olay-daha" hidden></span>` : '<span class="mk-olay-yok">Golsüz bitti</span>'}</button></section>`;
}

/* ================= PUAN DURUMU KESİTİ: ilk üç ve bizim çevremiz; en az altı takım ================= */
function puanKesit() {
  const s = siralama(), n = s.length, b = s.indexOf(S.biz) + 1, G = new Set([1, 2, 3]);
  const bas = `<section class="s1-panel mk-tablo" aria-labelledby="mk-tablo-b"><div class="s1-panel-bas"><h2 id="mk-tablo-b">Puan durumu</h2><span class="mk-bag"><button data-e="ligfikstur">Fikstür</button><button data-e="oda:lig">Tam tablo${IK.sag}</button></span></div>`;
  /* sezon başı (hiçbir takım oynamadı): sıra yok; alfabetik sıra numarası "8." gibi yanlış izlenim veriyordu */
  if (!s.some(ki => S.tablo[ki].o)) return `${bas}<p class="bos mk-pt-bos">Henüz maç oynanmadı. <b>${n}</b> takımın hepsi <b>0</b> puanla başlıyor; sıralama ilk haftadan sonra çıkar.</p></section>`;
  if (b <= 5) for (let i = 1; i <= Math.min(n, 6); i++) G.add(i); else { for (let i = b - 1; i <= Math.min(n, b + 1); i++) G.add(i); if (b === n) G.add(n - 2); }
  let once = 0; const satir = [];
  s.forEach((ki, i) => { const r = i + 1; if (!G.has(r)) return; if (r - once > 1) satir.push('<tr class="mk-ara" aria-hidden="true"><td colspan="5">⋯</td></tr>'); once = r; const t = S.tablo[ki];
    satir.push(`<tr class="${ki === S.biz ? 's1-biz' : ''}"><td class="mk-sr">${r}</td><td class="sl"><span class="mk-tk">${forma(ki, { w: 60 }, 's1-forma-k')}<span>${esc(K[ki].ad)}</span></span></td><td>${t.o}</td><td>${avYaz(t.a - t.y)}</td><td class="s1-n">${t.p}</td></tr>`); });
  return `${bas}
    <table class="s1-tablo mk-pt"><thead><tr><th scope="col" title="Sıra">#</th><th scope="col" class="sl">Takım</th><th scope="col">Maç</th><th scope="col">Averaj</th><th scope="col">Puan</th></tr></thead><tbody>${satir.join('')}</tbody></table></section>`;
}

/* ================= GÜNDEM (22 Ara akşam, kullanıcı: "gerçek bir dünya", "ana ekran spor gazetesi gibi, sayı tablosu değil"): ligin kendi olaylarından
   haber. HABER UYDURULMAZ: her cümle motorun kaydındaki sayıdan kurulur (S.tablo + siralama, S.sonuclar, FIK, ilk 11 gücü, soylenti.js). Olmayan haber
   yazılmaz; en çok üç haber: 1) ligin durumu (sezon başında: favori), 2) haftanın oyuncusu, gerçek yüzüyle (sezon başında: bu haftanın büyük maçı),
   3) geçen haftanın en çarpıcı maçı (yoksa söylenti; o da yoksa bu haftanın büyük maçı). Rakipler transfer yapmadığı için söylenti şimdilik çıkmaz. Puan durumu kesiti buradan kalktı (tam tablo Lig odasında; başlıktaki "Tam tablo"). Ölçüm: _olcum-22ara/karisiklik/gundem_olc.py */
const adK = ki => esc(K[ki].ad);
const gucS = ki => `${gucTahmin(ki) ? '≈ ' : ''}${tr1(gucu(ki))}`;
function buHafta(oynandi) {
  const h = S.hafta; if (S.asama !== 'hazirlik' || !(h >= 1 && h <= HAFTA_SAYI) || !M.FIK[h - 1]) return null;
  const R = M.FIK[h - 1].filter(([a, b]) => a !== S.biz && b !== S.biz); if (!R.length) return null;
  const sn = oynandi ? Object.fromEntries(siralama().map((ki, i) => [ki, i + 1])) : null;
  const deger = ([a, b]) => (oynandi ? -(sn[a] + sn[b]) : gucu(a) + gucu(b));
  const [a, b] = R.slice().sort((x, y) => deger(y) - deger(x))[0];
  return { e: `ligfikstur:${h}`, g: arma(a, 'mk-gd-g'), k: `${h}. hafta`, b: `Haftanın büyük maçı: ${adK(a)} – ${adK(b)}`,
    alt: oynandi ? `${sn[a]}. sıra ${S.tablo[a].p} puan · ${sn[b]}. sıra ${S.tablo[b].p} puan` : `İlk 11 gücü ${gucS(a)} ve ${gucS(b)}` };
}
export function gundemHaber() {
  const H = [], s = siralama(), oynandi = s.some(ki => S.tablo[ki].o);
  if (oynandi) {
    const l = s[0], tl = S.tablo[l], tb = S.tablo[S.biz], ik = s[1] != null ? S.tablo[s[1]] : null, fark = tl.p - tb.p;
    H.push({ e: 'oda:lig', g: arma(l, 'mk-gd-g'), k: 'Ligden',
      b: l === S.biz ? `Zirvedeyiz: ${tl.o} maçta ${tl.p} puan` : `${adK(l)} zirvede: ${tl.o} maçta ${tl.p} puan`,
      alt: l === S.biz ? (ik ? `İkinci ${adK(s[1])}, ${tl.p - ik.p} puan geride` : '') : fark > 0 ? `Biz ${siraNo(S.biz)}. sıradayız, ${fark} puan gerideyiz` : `Biz de ${tb.p} puandayız, averajla ${siraNo(S.biz)}. sıradayız` });
  } else {
    const G = Object.keys(K).map(Number).sort((a, b) => gucu(b) - gucu(a)), f = G[0], bs = G.indexOf(S.biz) + 1;
    if (f != null) H.push({ e: 'oda:lig', g: arma(f, 'mk-gd-g'), k: 'Sezon önü',
      b: f === S.biz ? `Sezonun favorisi biziz: ilk 11 gücü ${gucS(f)}` : `Sezonun favorisi ${adK(f)}: ilk 11 gücü ${gucS(f)}`,
      alt: f === S.biz ? `En yakın rakip ${adK(G[1])}, ${gucS(G[1])}` : `Bizim gücümüz ${gucS(S.biz)}, ${G.length} takım içinde ${bs}. sırada` });
  }
  let son = null; const hs = Object.keys(S.sonuclar || {}).map(Number).filter(h => (S.sonuclar[h] || []).length).sort((a, b) => b - a)[0];
  if (hs) {
    const T = S.sonuclar[hs], R = T.filter(m => m.ev !== S.biz && m.dep !== S.biz), gol = T.reduce((t, m) => t + m.eg + m.dg, 0);
    if (R.length) {
      const m = R.slice().sort((a, b) => Math.abs(b.eg - b.dg) - Math.abs(a.eg - a.dg) || (b.eg + b.dg) - (a.eg + a.dg))[0], kaz = m.eg > m.dg ? m.ev : m.dg > m.eg ? m.dep : null;
      son = { e: 'ligfikstur', g: arma(kaz ?? m.ev, 'mk-gd-g'), k: `${hs}. haftanın maçı`,
        b: kaz == null ? `${adK(m.ev)} ile ${adK(m.dep)} ${m.eg}-${m.dg} berabere` : `${adK(kaz)}, ${kaz === m.dep ? 'deplasmanda ' : ''}${adK(kaz === m.ev ? m.dep : m.ev)} karşısında ${Math.max(m.eg, m.dg)}-${Math.min(m.eg, m.dg)} kazandı`,
        alt: `Haftanın ${T.length} maçında ${gol} gol atıldı` };
    }
  }
  /* HAFTANIN OYUNCUSU: son oynanan haftada en az 45 dakika oynayanlar içinde en yüksek maç puanı (Lig odası "haftanın 11’i" ile aynı kaynak, M.haftanin11;
     eşitlikte gol, asist). Gerçek yüz: oyuncunun portresi (yoksa silüet). Dokununca oyuncu kartı */
  let oy = null; if (hs && M.KOPRU && M.haftanin11) { const x = M.haftanin11(hs).flat().sort((a, b) => b.v - a.v || b.gol - a.gol || b.asist - a.asist || (a.p.id < b.p.id ? -1 : 1))[0];
    if (x) oy = { e: `oyuncu:${x.p.id}`, g: foto(x.p, 'mk-gd-f'), k: `${hs}. haftanın oyuncusu`, b: `${esc(x.p.ad)} · ${adK(x.ki)}`, alt: `Maç puanı ${tr1(x.v)}${x.gol ? ` · ${x.gol} gol` : ''}${x.asist ? ` · ${x.asist} asist` : ''}` }; }
  const sy = E.soylentiHaber?.(), sh = sy ? { e: sy.e, g: sy.p ? foto(sy.p, 'mk-gd-f') : '', k: 'Söylenti', b: sy.b, alt: sy.alt } : null, bh = buHafta(oynandi);
  H.push(oy || bh, son || sh || (oy ? bh : null));
  return H.filter(Boolean).slice(0, 3);
}
function gundem() {
  const H = gundemHaber(); if (!H.length) return '';
  return `<section class="s1-panel mk-gd" aria-labelledby="mk-gd-b"><div class="s1-panel-bas"><h2 id="mk-gd-b">Gündem</h2><span class="mk-bag"><button data-e="oda:lig">Tam tablo${IK.sag}</button></span></div>
    <ul class="mk-gd-l">${H.map(x => `<li><button data-e="${x.e}"><span class="mk-gd-r" aria-hidden="true">${x.g}</span><span class="mk-gd-m"><small>${x.k}</small><b>${x.b}</b>${x.alt ? `<em>${x.alt}</em>` : ''}</span></button></li>`).join('')}</ul></section>`;
}
export const merkezOda = () => `<div class="oda oda-merkez"><h1 class="s1-gizli">Merkez</h1><div class="mk-izgara">${macPanel()}${gundem()}${yapilacaklar()}${sonMacPanel()}</div></div>`;   /* puanKesit (22 Ara akşam) kullanılmıyor: Gündem’in yerini aldı */

/* ================= SIĞDIRMA: masaüstünde panel yüksekliği sabit; sığmayan satır yarım görünmez, "N … daha" düğmesine/satırına geçer. Telefonda ilk 3 madde ================= */
function sig(L, d, ad, sinir) {
  if (!L) return 0; const ch = [...L.children]; ch.forEach(x => { x.hidden = false; }); if (d) d.hidden = true; L.scrollTop = 0;   /* açıkken kaydırılmış liste kapanınca baştan başlar (yoksa ilk maddeler üstte gizli kalıyordu) */
  let gizli = 0;
  if (sinir) { ch.slice(sinir).forEach(x => { x.hidden = true; }); gizli = Math.max(0, ch.length - sinir); }
  else {
    const alt = () => L.getBoundingClientRect().bottom - parseFloat(getComputedStyle(L).paddingBottom || 0) + .5, tas = () => ch.findIndex(x => x.getBoundingClientRect().bottom > alt());
    if (tas() < 0) return 0; if (d) d.hidden = false;
    const i = Math.max(1, tas()); ch.slice(i).forEach(x => { x.hidden = true; }); gizli = ch.length - i;
  }
  if (d) { d.hidden = !gizli; if (gizli) d.textContent = `${gizli} ${ad} daha`; }
  return gizli;
}
function sigdir() {
  const yap = $('#oda .mk-yap'); if (!yap) return; const L = yap.querySelector('.mk-yap-l'), d = yap.querySelector('.mk-daha'), tel = innerWidth < 1000, iz = yap.parentElement;
  /* masaüstü üç sütun (≥ 1280 px), liste açık: panelin içinde kaydırma yok (en alttaki madde yarım kalıyordu, çubuk görünmüyordu).
     İki satır kapalı hâldeki boylarında sabitlenir (--mk-r1, --mk-r2), Yapılacaklar aşağı uzar, sayfa kayar (s1-merkez.css .mk-yap-acik) */
  iz.classList.remove('mk-yap-acik');
  if (yapAcik && matchMedia('(min-width: 1280px)').matches) { const [r1, r2] = getComputedStyle(iz).gridTemplateRows.split(' ').map(parseFloat);
    if (r1 > 0 && r2 > 0) { iz.style.setProperty('--mk-r1', `${Math.round(r1)}px`); iz.style.setProperty('--mk-r2', `${Math.round(r2)}px`); iz.classList.add('mk-yap-acik'); } }
  if (yapAcik) { [...L.children].forEach(x => { x.hidden = false; }); d.hidden = false; d.textContent = 'Daha az göster'; d.setAttribute('aria-expanded', 'true'); }
  else { sig(L, d, 'madde', tel ? 3 : getComputedStyle(L).overflowY === 'hidden' ? 0 : 5); d.setAttribute('aria-expanded', 'false'); }   /* yüksekliği sabit liste ölçülerek, serbest liste sayıyla kısalır */
  const son = $('#oda .mk-son'); if (son) sig(son.querySelector('.mk-olay'), son.querySelector('.mk-olay-daha'), 'olay', 0);
}
EY.mkdaha = () => { yapAcik = !yapAcik; const y = $('#oda .mk-yap'); if (y) y.classList.toggle('acik', yapAcik); sigdir(); if (!yapAcik && y && innerWidth < 1000) y.scrollIntoView({ block: 'nearest' }); };
E.sonra = E.sonra || {}; E.sonra.merkez = giris => { if (giris && yapAcik) { yapAcik = false; $('#oda .mk-yap')?.classList.remove('acik'); } sigdir(); requestAnimationFrame(sigdir); };   /* odaya girince liste kapalı başlar; karar kapanınca (aynı oda) açık kalır */
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (ui.oda === 'merkez') sigdir(); }); }, { passive: true });
document.fonts?.ready.then(() => { if (ui.oda === 'merkez') sigdir(); });

/* ================= SON MAÇ AYRINTISI (açılan sayfa): aynı skor şeridi, iki takımın olayları ================= */
EY.sonmac = () => {
  const m = S.sonMac; if (!m) return; const kt = macKiti(m.ev, m.dep), biz = m.ev === S.biz ? 0 : 1;
  const L = s => m.olaylar.filter(o => o.s === s).map(o => `<li>${o.tip === 'gol' ? IK.top : IK.kirmizi}<span><span class="s1-gizli">${o.tip === 'gol' ? 'Gol' : 'Kırmızı kart'}: </span><b>${esc(o.ad)}</b>${o.pen ? ' (penaltı)' : ''}</span><em>${esc(kesme(o.lab))}</em></li>`).join('') || '<li class="yok">Gol yok</li>';
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Son maç</h2><small>${m.etiket ? esc(m.etiket) : m.hafta + '. hafta'} · ${biz ? 'Deplasman' : 'İç saha'} · ${SONUC[m.sonuc]}</small></div>
    <div class="sy-ic">${skorSerit(m, kt, 'mk-skor-b')}<div class="iki mk-sy-iki">${[0, 1].map(s => `<div><h3><span class="mk-tk">${forma(s ? m.dep : m.ev, { w: 60, kt: kt[s] }, 's1-forma-k')}<span>${esc(K[s ? m.dep : m.ev].ad)}</span></span></h3><ul class="olay-l">${L(s)}</ul></div>`).join('')}</div></div>`, 'kisa mk-sonmac-s');
};
EY.mesaj = id => E.mesajAc(id);
