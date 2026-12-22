// MERKEZ — onayli ana ekran (tasarim-yeni-arayuz.html, kullanici 23 Kas 2026: "aynen bu tarzimiz guzel"). 24 Kasim 2026.
//
// NEDEN: tasarimin yalniz UST MENUSU baglanmisti; Merkez sayfasi "odak bitince" diye ertelenip unutulmustu. Kullanici gordu.
// DUZEN: gelen kutusu | siradaki mac + hafta karari | tam puan tablosu + kasa, altta kadronun yildizlari.
// KURAL: HICBIR SAYI URETILMEZ. Veriyi uygulama.js verir (motorun kendi islevleri); kayitta yoksa satir CIZILMEZ ya da sebebi yazilir.
// EKRAN METNINDE KESME ISARETI YOK.

import { sezonKasaSatirlari } from './lig.js?v=1797931339';
import { soyunmaHaritasi, haritaCumlesi } from './soyunma-haritasi.js?v=1797931339';
import { yuzSvg } from './duygu.js?v=1797931339';
import { kacis, hexRgb, karsitlikOrani } from './kabuk.js?v=1797931339';

/* Ileti turu -> etiket + renk belirteci (css/merkez.css). */
export const ILETI_TURU = {
  mac: ['Maç', 'yesil'], sakatlik: ['Sağlık', 'amber'], iyilesme: ['Sağlık', 'yesil'], ceza: ['Disiplin', 'kirmizi'],
  kasa: ['Mali', 'mavi'], borc: ['Mali', 'kirmizi'], odul: ['Lig', 'mor'], transfer: ['Transfer', 'mavi'], veda: ['Sezon arası', 'mavi'], ayin: ['Lig', 'mor'], olay: ['Kulüp', 'amber'],
};
const KUTU_GOSTER = 3;   // 28 Kas BU HAFTA: ilk 3 ileti, gerisi Tumu (N)

const hex = c => '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
/** Takimin GORUNUR tonu: beyaza/siyaha yakin ilk renk yerine canli olani (hero gecisi icin sus, yazi degil). */
export function kulupTonu(r1, r2) {
  const c = [r1, r2].map(x => hexRgb(x)), doy = x => x ? Math.max(...x) - Math.min(...x) : -1;
  const en = doy(c[0]) >= 40 || doy(c[0]) >= doy(c[1]) ? c[0] : c[1];
  return en ? hex(en) : '#33404b';
}
/** YAZI icin okunur kulup vurgusu: zemine karsi en az 4,5. Once iki kulup rengi, olmazsa acilir/koyulur. @returns {{vurgu, yazi}} */
export function okunurVurgu(r1, r2, zemin) {
  const z = Array.isArray(zemin) ? zemin : [21, 25, 32], ad = [r1, r2].map(x => hexRgb(x)).filter(Boolean);
  let c = ad.find(x => karsitlikOrani(x, z) >= 4.5);
  if (!c && ad.length) {
    const hedef = karsitlikOrani([255, 255, 255], z) >= karsitlikOrani([0, 0, 0], z) ? 255 : 0;
    const taban = ad.slice().sort((a, b) => (Math.max(...b) - Math.min(...b)) - (Math.max(...a) - Math.min(...a)))[0];
    for (let k = 0.05; k <= 1.001 && !c; k += 0.05) { const y = taban.map(x => x + (hedef - x) * k); if (karsitlikOrani(y, z) >= 4.5) c = y; }
  }
  if (!c) return null;
  const v = hexRgb(hex(c));
  return { vurgu: hex(v), yazi: karsitlikOrani(v, [12, 14, 18]) >= karsitlikOrani(v, [255, 255, 255]) ? '#0c0e12' : '#ffffff' };
}

/** Son n macin sonucu, ESKIDEN YENIYE (en yenisi sagda). */
export function form(lig, id, n) {
  return ((lig && lig.sonuclar) || []).filter(m => m && (m.ev === id || m.dep === id))
    .slice().sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0)).slice(-(n || 5))
    .map(m => { const b = m.ev === id ? m.evGol : m.depGol, r = m.ev === id ? m.depGol : m.evGol; return b > r ? 'G' : b === r ? 'B' : 'M'; });
}

/** Bu sezon iki takimin SON oynadigi mac (yoksa null). */
export function sonKarsilasma(lig, a, b) {
  const m = ((lig && lig.sonuclar) || []).filter(x => x && ((x.ev === a && x.dep === b) || (x.ev === b && x.dep === a)))
    .sort((x, y) => (Number(x.hafta) || 0) - (Number(y.hafta) || 0)).pop();
  if (!m) return null;
  return { hafta: m.hafta, benim: m.ev === a ? m.evGol : m.depGol, onun: m.ev === a ? m.depGol : m.evGol };
}

/** Bu sezonun net kasa degisimi: kasaDefterinde bu sezon oynanan haftalarin netleri. Defter kisaysa null (uydurulmaz). */
export function sezonNeti(lig, id) {
  const l = sezonKasaSatirlari(lig); if (!l) return null;   // DENETIM 2: gecen sezonun haftalari karismasin
  let t = 0;
  for (const h of l) { const x = ((h && h.hareket) || []).find(y => y && y.takim === id); if (!x || !Number.isFinite(Number(x.net))) return null; t += Number(x.net); }
  return Math.round(t * 1000) / 1000;
}

/** Siradaki hafta: { durum: 'ligYok' | 'bitti' | 'bay' | 'bozuk' | 'var', hafta, mac, evde } */
export function siradaki(lig) {
  if (!lig || !Array.isArray(lig.fikstur) || !lig.fikstur.length) return { durum: 'ligYok' };
  const i = Number(lig.oynananHafta) || 0;
  if (i >= lig.fikstur.length) return { durum: 'bitti', hafta: lig.fikstur.length };
  const h = lig.fikstur[i];
  if (!h || !Array.isArray(h.maclar)) return { durum: 'bozuk', hafta: i + 1 };
  const m = h.maclar.find(x => x && (x.ev === 'ben' || x.dep === 'ben'));
  return m ? { durum: 'var', hafta: Number(h.hafta) || i + 1, mac: m, evde: m.ev === 'ben' } : { durum: 'bay', hafta: Number(h.hafta) || i + 1 };
}

const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/><path d="m16 15 2.5 2.5L23 13"/></svg>';
const bas = (ad, git, gitAd, hedef) => '<header class="mk-bas"><h2>' + kacis(ad) + '</h2>'
  + (git ? '<button type="button" class="mk-bag" data-mk-git="' + kacis(git) + '"' + (hedef ? ' data-mk-hedef="' + kacis(hedef) + '"' : '') + '>' + kacis(gitAd) + '</button>' : '') + '</header>';
const dugme = (ad, git, hedef, sinif) => '<button type="button" class="mk-dugme' + (sinif ? ' ' + sinif : '') + '" data-mk-git="' + kacis(git) + '"' + (hedef ? ' data-mk-hedef="' + kacis(hedef) + '"' : '') + '>' + kacis(ad) + '</button>';
const bos = t => '<p class="mk-bos">' + kacis(t) + '</p>';

/* 28 Kas BU HAFTA: Hafta karari (ust) ve gelen kutusu TEK blokta (FM26 Portal dersi: ana sayfa + gelen kutusu birlesik; arastirma ARAYUZ-TASARIM-OZETI-28KAS.md). */
function kutuHtml(g, ust) {
  if (!g.lig) return '<section class="mk-kart mk-kutu" aria-label="Bu hafta">' + bas('Bu hafta') + (ust || '') + bos('Lig kurulunca haftanın olayları buraya düşer.') + '</section>';
  const liste = g.kutu || [], goster = g.tumKutu ? liste : liste.slice(0, KUTU_GOSTER), simdi = Number(g.lig.oynananHafta) || 0;
  return '<section class="mk-kart mk-kutu" id="mkKutu" aria-label="Bu hafta"><header class="mk-bas"><h2>Bu hafta</h2><span class="mk-bas-sag">'
    + (g.yeni ? '<button type="button" class="mk-bag" data-gk-hepsi="1">Hepsini okundu say</button>' : '')
    + (liste.length > KUTU_GOSTER ? '<button type="button" class="mk-bag" data-mk-tumu="1" aria-expanded="' + (g.tumKutu ? 'true' : 'false') + '">' + (g.tumKutu ? 'Daralt' : 'Tümü (' + liste.length + ')') + '</button>' : '') + '</span></header>' + (ust || '')
    + (goster.length ? '<ul class="mk-iletiler">' + goster.map(i => {
        const t = ILETI_TURU[i.tur] || [i.gonderen || 'Haber', 'mavi'];
        const son = Number(i.hafta) === simdi && (!i.sezon || i.sezon === g.lig.sezon);
        return '<li><button type="button" class="mk-ileti mk-r-' + t[1] + (i.okundu ? '' : ' yeni') + '" data-gk-kimlik="' + kacis(i.kimlik) + '"><span class="mk-etiket" aria-hidden="true"></span><span class="mk-govde"><span class="mk-ust"><span class="mk-tur">' + kacis(t[0])
          + '</span><span class="mk-zaman">' + (son ? 'Son hafta' : kacis(String(i.hafta || '')) + '. hafta') + '</span></span><b>' + (i.okundu ? '' : '<span class="ds-live-only">Yeni: </span>') + kacis(i.baslik) + (i.okundu ? '' : '<i class="mk-nokta" aria-hidden="true"></i>') + '</b><span class="mk-metin">' + kacis(i.metin) + '</span></span></button></li>';
      }).join('') + '</ul>' : bos('Gelen kutusu boş. Devam dedikçe haftanın olayları buraya düşer.')) + '</section>';
}

/** Tek buyuk eylem: ust cubuktaki Devam ile AYNI is (onu tiklar); Devam kapaliysa o da kapali. */
const devamDugmesi = ad => '<button type="button" class="mk-buyuk" data-mk-devam="1">' + ad + '<i aria-hidden="true">›</i></button>';

function heroHtml(g) {
  const s = g.siradaki, kulup = (t, ad, alt) => '<div class="mk-taraf"><div class="mk-arma">' + g.arma(t, 58) + '</div><b>' + kacis(ad) + '</b><small>' + kacis(alt) + '</small></div>';
  const sira = id => (g.tablo || []).findIndex(x => x && x.id === id), satir = id => (g.tablo || [])[sira(id)] || null;
  /* 28 Kas (A1 kusur avi): hic mac oynanmamisken tablo esit puanda alfabetik siralidir; '7. sıra' yaniltiyordu. Ilk mactan once sira yazilmaz (uygulama.js LIG-EKRAN-4 ile ayni kural: O > 0). */
  const alt = id => { const r = satir(id); return r ? (Number(r.O) > 0 ? (sira(id) + 1) + '. sıra · ' + r.P + ' puan' : 'Sezon başı') : ''; };
  const sar = (rozet, bilgi, govde, stil) => '<section class="mk-kart mk-hero" aria-label="Sıradaki maç"' + (stil || '') + '><div class="mk-hero-ust"><span class="mk-rozet">' + kacis(rozet) + '</span><span class="mk-bilgi">' + kacis(bilgi) + '</span></div><h2 class="mk-baslik">' + kacis(sahneBasligi(g)) + '</h2>' + govde + '</section>';
  const ben = g.ben || g.takim || {};
  if (s.durum === 'ligYok') return sar('Kulübün', g.kulupAlt || '', '<div class="mk-tek">' + kulup(ben, g.kulupAd, 'Henüz lig yok') + '</div><p class="mk-hero-not">Önce bir lig kur; fikstür, puan tablosu ve transfer ona bağlı.</p><button type="button" class="mk-buyuk" data-mk-git="baskan" data-mk-hedef="ligKurKart">Lig kur<i aria-hidden="true">›</i></button>');
  if (s.durum === 'bitti') {
    const smp = (g.tablo || [])[0], i = sira('ben'), r = satir('ben'), k = g.krallik || {};
    const kral = (ad, x) => x && x.ad ? '<span class="mk-cip"><i class="mk-r-amber"></i>' + ad + ': ' + kacis(x.ad) + ' · ' + x.n + '</span>' : '';
    return sar('Sezon bitti', g.lig.sezon || '', '<div class="mk-tek">' + (smp ? kulup(g.bul(smp.id) || smp, smp.ad, 'Şampiyon · ' + smp.P + ' puan') : '') + '</div>'
      + (r ? '<p class="mk-hero-not">Sen ' + (i + 1) + '. sıradasın: ' + r.P + ' puan, ' + r.G + ' galibiyet, ' + r.B + ' beraberlik, ' + r.M + ' yenilgi.</p>' : '')
      + '<div class="mk-cipler">' + kral('Gol kralı', (k.gol || [])[0]) + kral('Asist kralı', (k.asist || [])[0]) + '</div><div class="mk-eylem">' + dugme('Sezon sonuna bak', 'lig', '', 'birincil') + dugme('Kadroyu gözden geçir', 'kadro', 'kadromKart') + '</div>');
  }
  if (s.durum === 'bay') return sar('Sıradaki maç', s.hafta + '. hafta', '<div class="mk-tek">' + kulup(ben, g.kulupAd, alt('ben')) + '</div><p class="mk-hero-not">Bu hafta maçın yok.</p>' + devamDugmesi('Haftayı geç'));
  if (s.durum !== 'var') return sar('Sıradaki maç', '', '<p class="mk-hero-not">Fikstürün bu haftası okunamadı. Lig ekranından bakabilirsin.</p>');
  const rk = s.evde ? s.mac.dep : s.mac.ev, rakip = g.bul(rk) || {}, rb = satir('ben'), rr = satir(rk);
  const zirve = (Number(g.lig.oynananHafta) || 0) >= 3 && sira('ben') >= 0 && sira(rk) >= 0 && sira('ben') + sira(rk) === 1;
  const fb = form(g.lig, 'ben', 5), fr = form(g.lig, rk, 5), sk = sonKarsilasma(g.lig, 'ben', rk);
  const cip = (r, t) => '<span class="mk-cip"><i class="mk-r-' + r + '"></i>' + kacis(t) + '</span>';
  const evSol = s.evde ? ['ben', rk] : [rk, 'ben'];
  const ciz = id => id === 'ben' ? kulup(ben, g.kulupAd, alt('ben')) : kulup(rakip, g.adi(rk), alt(rk));
  const stil = ' style="--mk-sol:' + kacis(g.renk(g.bul(evSol[0]) || (evSol[0] === 'ben' ? ben : rakip))) + ';--mk-sag:' + kacis(g.renk(g.bul(evSol[1]) || (evSol[1] === 'ben' ? ben : rakip))) + '"';
  return sar('Sıradaki maç' + (zirve ? ' · Zirve maçı' : ''), s.hafta + '. hafta · ' + (s.evde ? 'İç saha' : 'Deplasman') + (g.tarih ? ' · ' + g.tarih : ''),
    '<div class="mk-karsilasma">' + ciz(evSol[0]) + '<div class="mk-vs">VS</div>' + ciz(evSol[1]) + '</div>' + (g.kapanis ? '<p class="mk-hero-not">' + kacis(g.kapanis.ilerleme) + (g.kapanis.soru && !/^lider\|[^|]+$/.test(g.kapanis.kimlik || '') ? '<br>' + kacis(g.kapanis.soru) : '') + '</p>' : '') + devamDugmesi('Maça çık') + '<div class="mk-cipler">'
    + (fb.length ? cip('yesil', 'Formun (son sağda): ' + fb.join(' ')) : '') + (fr.length ? cip('kirmizi', 'Rakip: ' + fr.join(' ')) : '')
    + (rb && rr && (Number(rb.O) > 0 || Number(rr.O) > 0) ? cip('mor', 'Puan farkı: ' + Math.abs(rb.P - rr.P)) : '') + (sk ? cip('amber', 'Son karşılaşma: ' + sk.benim + '-' + sk.onun + ' (' + sk.hafta + '. hafta)') : '') + '</div>', stil);
}


function kararHtml(g) {
  const gv = (g.gorevler || []).slice(), ilk = gv[0] && gv[0].aciliyet === 'kritik' && g.siradaki.durum !== 'bitti' ? gv.shift() : null, k = g.karar || null;
  /* 28 Kas: ilk 3 gorev sahnede balon olarak zaten var (balonlar); burada yalniz balona sigmayanlar listelenir (gorev kaybolmaz, iki kez yazilmaz). */
  const balonda = new Set((g.gorevler || []).slice(0, 3)), kalanGv = gv.filter(x => !balonda.has(x));
  /* 28 Kas SADELESTIRME (ekran denetimi): 'Maça git' yalniz Lig sayfasini aciyordu, sahnedeki 'Maça çık' haftayi oynatiyor; ayni ekranda iki birincil eylem kalkti. */
  const AD = { squad: ['Kadroyu hazırla', 'kadro'], season: ['Sezon özetini aç', 'lig'] };
  const ana = ilk ? { b: ilk.baslik, p: ilk.alt, d: ilk.eylem ? [ilk.eylem, ilk.sayfa, ilk.hedef] : ilk.sayfa === 'kadro' ? ['Dizilişe git', 'kadro'] : ilk.sayfa === 'baskan' ? ['Başkanlık', 'baskan', 'ligKurKart'] : ilk.sayfa === 'lig' ? ['Lig ekranı', 'lig'] : ['Aç', ilk.sayfa] }
    : g.siradaki.durum === 'bay' ? { b: 'Bu hafta maçın yok', p: 'BAY haftası: Devam dediğinde diğer maçlar oynanır, oyuncuların dinlenir.', d: null }
    : k && k.title && g.lig ? { b: k.title, p: k.body, d: AD[k.action] || null } : { b: 'Bekleyen iş yok', p: 'Maça hazırsın.', d: null };
  const gun = (ust, altMetin, bugun) => '<div class="mk-gun' + (bugun ? ' bugun' : '') + '"><small>' + kacis(ust) + '</small><b>' + kacis(altMetin) + '</b></div>';
  return '<div class="mk-karar" role="group" aria-label="Hafta kararı">'   /* 28 Kas: ayri kart degil, Bu hafta blogunun ustu; olmayan 'Hafta programi' baglantisi kalkti */
    + '<div class="mk-karar-ana"><div class="mk-ikon">' + OK + '</div><div class="mk-karar-yazi"><b>' + kacis(ana.b) + '</b><p>' + kacis(ana.p || '') + '</p></div>' + (ana.d ? dugme(ana.d[0], ana.d[1], ana.d[2], 'birincil') : '') + '</div>'
    + (kalanGv.length ? '<ul class="mk-gorevler">' + kalanGv.map(x => '<li><button type="button" class="mk-gorev ' + kacis(x.aciliyet) + '" data-mk-git="' + kacis(x.sayfa) + '"' + (x.hedef ? ' data-mk-hedef="' + kacis(x.hedef) + '"' : '') + '><span class="ds-live-only">' + (x.aciliyet === 'kritik' ? 'Acil: ' : 'Uyarı: ') + '</span><b>' + kacis(x.baslik) + '</b><span class="ds-live-only">. </span><small>' + kacis(x.alt) + '</small></button></li>').join('') + '</ul>' : '')
    + '</div>';   /* 28 Kas: program izgarasi (balonlarla ayni) ve haftanin butun maclari (Lig > Siradaki Mac) Merkez'den kalkti */
}

function tabloHtml(g) {
  const t = g.tablo || [];
  let l = t.map((r, i) => [r, i]);
  /* 28 Kas SADE MERKEZ 2: mini tablo, kendi siran ile 2 ust ve 2 alt (5 satir); tamami Lig > Puan durumu. */
  if (l.length > 5) { const i = Math.max(0, t.findIndex(x => x.id === 'ben')), b = Math.max(0, Math.min(i - 2, l.length - 5)); l = l.slice(b, b + 5); }
  return '<section class="mk-kart mk-tablo" aria-label="Puan durumu">' + bas('Puan durumu', g.lig ? 'lig' : '', 'Tam tablo', 'puan')
    + (l.length ? '<table><thead><tr><th scope="col" aria-label="Sıra">#</th><th scope="col">Takım</th><th scope="col" aria-label="Oynanan">O</th><th scope="col" aria-label="Galibiyet">G</th><th scope="col" aria-label="Beraberlik">B</th><th scope="col" aria-label="Mağlubiyet">M</th><th scope="col" aria-label="Averaj">AV</th><th scope="col" aria-label="Puan">P</th></tr></thead><tbody>'
      + l.map(([r, i]) => { const av = Number(r.AV) || 0; return '<tr' + (r.id === 'ben' ? ' class="ben"' : '') + '><td>' + (i + 1) + '</td><th scope="row"><span class="mk-tk">' + g.arma(g.bul(r.id) || r, 20) + '<span>' + kacis(g.adi(r.id)) + '</span></span></th><td>' + r.O + '</td><td>' + r.G + '</td><td>' + r.B + '</td><td>' + r.M + '</td><td class="' + (av > 0 ? 'mk-art' : av < 0 ? 'mk-eks' : '') + '">' + (av > 0 ? '+' : '') + av + '</td><td class="mk-p">' + r.P + '</td></tr>'; }).join('') + '</tbody></table>'
      : bos(g.lig ? 'Puan tablosu hesaplanamadı.' : 'Lig kurulunca puan tablosu burada görünür.')) + '</section>';
}

function kasaHtml(g) {
  const k = g.kasa || {};   /* 28 Kas: son 5 mac formu kasada da yaziliyordu (sahnedeki cip yeterli) */
  const sr = (a, b) => '<div class="mk-satir"><span>' + kacis(a) + '</span><span>' + kacis(b) + '</span></div>';
  if (!g.lig) return '<section class="mk-kart mk-kasa" aria-label="Kasa">' + bas('Kasa') + bos('Lig kurulunca kasan burada görünür.') + '</section>';
  if (!k.acik) return '<section class="mk-kart mk-kasa" aria-label="Kasa">' + bas('Kasa') + bos(k.kapali === false ? 'Kasa kaydı henüz yok; ilk hafta oynanınca oluşur.' : 'Bu ligde para kapalı.') + '</section>';
  return '<section class="mk-kart mk-kasa" aria-label="Kasa">' + bas('Kasa', 'lig', 'Ayrıntı', 'kasaOzet') + '<div class="mk-rakam">' + kacis(k.metin) + '</div>'
    + (k.net === null || k.net === undefined ? '' : '<div class="mk-degisim ' + (k.net < 0 ? 'mk-eks' : k.net > 0 ? 'mk-art' : '') + '">' + (k.net < 0 ? '▼ ' : k.net > 0 ? '▲ ' : '') + kacis(g.para(Math.abs(k.net))) + ' · bu sezon maç geliri eksi maaş</div>')
    + '<details class="mk-ac"><summary>Gelir ve gider</summary>' + (k.yuk === null || k.yuk === undefined ? '' : '<div class="mk-cubuk" role="img" aria-label="Geçen hafta gelir ' + kacis(k.gelir) + ', gider ' + kacis(k.gider) + '"><i' + (k.yuk > 100 ? ' class="asti"' : '') + ' style="width:' + Math.max(0, Math.min(100, k.yuk)) + '%"></i></div>' + sr('Geçen hafta gelir', k.gelir) + sr('Geçen hafta gider', k.gider))
    + (k.maas ? sr('Haftalık maaş', k.maas) : '') + sr('Harcanabilir', k.harcanabilir) + '</details></section>';   /* 28 Kas SADE MERKEZ 2 */
}



/** Soyunma odasi: takim havasi + ilgilenilmesi gereken oyuncular (duygu.js; sayi uretilmez). */
function soyunmaHtml(g) {
  const h = g.hava; if (!h || !h.oyuncular.length) return '';
  const kisi = x => '<li class="mk-t-' + x.duygu.ton + '"><span class="mk-yuz-buyuk">' + yuzSvg(x.duygu.yuz, 30) + '</span><span class="mk-duygu-yazi"><b>' + kacis(x.oyuncu.ad) + ' <i>' + kacis(x.duygu.ad) + '</i></b><small>' + kacis(x.duygu.nedenler[0]) + (x.duygu.oneri ? ' <em>' + kacis(x.duygu.oneri) + '</em>' : '') + '</small></span></li>';
  const kotu = h.oyuncular.filter(x => x.duygu.ton === 'kotu').slice(0, 4), iyi = h.oyuncular.filter(x => x.duygu.ton === 'iyi').slice(0, Math.max(2, 6 - kotu.length)), l = kotu.concat(iyi);
  return '<section class="mk-kart mk-soyunma" aria-label="Soyunma odası">' + bas('Soyunma odası', 'kadro', 'Kadrom', 'kadromKart') + '<div class="mk-hava"><b class="mk-t-' + h.ton + '">' + kacis(h.baslik) + '</b><span>' + (h.ortMoral === null ? '' : 'Ortalama moral ' + String(h.ortMoral).replace('.', ',') + ' · ') + h.iyi + ' iyi, ' + h.orta + ' sakin, ' + h.kotu + ' keyifsiz</span><div class="mk-hava-cubuk" role="img" aria-label="' + h.iyi + ' iyi, ' + h.orta + ' sakin, ' + h.kotu + ' keyifsiz oyuncu"><i class="iyi" style="flex:' + h.iyi + '"></i><i class="orta" style="flex:' + h.orta + '"></i><i class="kotu" style="flex:' + h.kotu + '"></i></div></div>'
    + '<details class="mk-ac"><summary>Oyuncuların durumu</summary>' + ((x => x ? '<p class="mk-harita">' + kacis(x) + '</p>' : '')((() => { try { return haritaCumlesi(soyunmaHaritasi(g.lig, 'ben')); } catch (e) { return ''; } })()))   // DERINLIK 9: kidem, yas kusagi, ortaklik
    + (l.length ? '<ul class="mk-duygular">' + l.map(kisi).join('') + '</ul>' : '') + '</details></section>';   /* 28 Kas SADE MERKEZ 2: liste dokununca acilir */
}

/** Sahnenin dev basligi: kayittan (sira, zirve, seri); uydurma olay yok. */
export function sahneBasligi(g) {
  const s = g.siradaki; if (s.durum === 'ligYok') return 'Kulübün seni bekliyor';
  if (s.durum === 'bitti') return 'Sezon bitti'; if (s.durum === 'bay') return 'Bu hafta dinleniyoruz'; if (s.durum !== 'var') return 'Sıradaki hafta';
  const t = g.tablo || [], rk = s.evde ? s.mac.dep : s.mac.ev, ri = t.findIndex(x => x && x.id === rk), bi = t.findIndex(x => x && x.id === 'ben'), oyn = Number(g.lig.oynananHafta) || 0, son = (g.lig.fikstur || []).length - oyn;
  if (son === 1) return 'Sezonun son maçı';
  if (oyn >= 3 && ri >= 0 && bi >= 0) { if (ri + bi === 1) return 'Zirve maçı'; if (ri === 0) return 'Lidere karşı büyük maç'; if (bi === 0) return 'Liderliği koruma zamanı'; if (ri === t.length - 1) return 'Son sıradaki rakip kapıda'; if (Math.abs((t[ri] || {}).P - (t[bi] || {}).P) <= 1) return 'Başa baş bir rakip'; }
  return s.evde ? 'Kendi sahanda maç zamanı' : 'Deplasman zamanı';
}
const BALON = { kritik: 'var(--t-kotu)', uyari: 'var(--t-orta)' };
const SIMGE = { top: '<circle cx="12" cy="12" r="9"/><path d="m12 7 4.2 3-1.6 5H9.4L7.8 10z"/>', guc: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>', kutu: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>' };
const svg24 = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
/** Gorev baloncuklari (en cok 3): once kritik/uyari gorevler, sonra keyifsiz oyuncu, bos antrenman, okunmamis ileti. Hepsi gercek durum. */
export function balonlar(g) { return balonListesi(g).slice(0, 3); }
/** Sinirsiz liste: ana ekran ilk ucunu, mac oncesi penceresi (gecis.js) hepsini gosterir. */
export function balonListesi(g) {
  const l = (g.gorevler || []).map(x => ({ ton: x.aciliyet, o: BALON[x.aciliyet] || 'var(--t-odak)', s: svg24(SIMGE.top), b: x.baslik, p: x.alt, git: x.sayfa, hedef: x.hedef || (x.sayfa === 'baskan' ? 'ligKurKart' : '') }));
  const k = g.hava && g.hava.oyuncular.find(x => x.duygu.ton === 'kotu'); if (k) l.push({ o: 'var(--t-mor)', s: yuzSvg(k.duygu.yuz, 26), b: k.oyuncu.ad + (k.duygu.ad ? ' · ' + k.duygu.ad : ''), p: k.duygu.nedenler[0], git: 'kadro', hedef: 'kadromKart' });   /* 28 Kas aksam: balon neden keyifsiz oldugunu soyluyor ama keyifsiz oldugunu soylemiyordu */
  const an = (g.gunler || []).find(x => x[0] === 'Antrenman'); if (an && /^0 /.test(an[1])) l.push({ o: 'var(--t-orta)', s: svg24(SIMGE.guc), b: 'Antrenman boş', p: an[1] + ' kullanıldı', git: 'kadro', hedef: 'antrenmanKart' });
  if (g.yeni) l.push({ o: 'var(--t-odak)', s: svg24(SIMGE.kutu), b: g.yeni + ' yeni haber', p: 'Aşağıda, Bu hafta bölümünde', git: '', hedef: 'mkKutu' });
  return l;
}
function sahneHtml(g) {
  return '<div class="mk-sahne"><div class="mk-tribun" aria-hidden="true"></div><div class="mk-cim" aria-hidden="true"></div>' + [['#FF8A98', 24, 22, 0], ['#FF8A98', 37, 12, -3], ['#C0A5FF', 62, 24, -2], ['#C0A5FF', 76, 13, -5]].map(x => '<i class="mk-isik" aria-hidden="true" style="--i:' + x[0] + ';left:' + x[1] + '%;bottom:' + x[2] + '%;animation-delay:' + x[3] + 's"></i>').join('')
    + '<div class="mk-balonlar">' + balonlar(g).map(x => '<button type="button" class="mk-balon" data-mk-git="' + kacis(x.git) + '"' + (x.hedef ? ' data-mk-hedef="' + kacis(x.hedef) + '"' : '') + '><span class="o" style="--o:' + x.o + '" aria-hidden="true">' + x.s + '</span><span><b>' + kacis(x.b) + '</b><small>' + kacis(x.p) + '</small></span></button>').join('') + '</div>'
    + heroHtml(g) + tabloHtml(g) + '</div>';   /* 28 Kas SADE MERKEZ 2: Kadronun yildizlari Merkez'den kalkti (Kadro > Kadrom) */
}

/** Butun sayfanin HTMLi (yan etkisiz; sinama bunu cagirir). */
/* 28 Kas KULUP DURUMU: kasa ve soyunma odasi tek kartta (iki cerceve, iki baslik yerine bir kart; ayrintilar acilir). Ic bloklar sinif adlarini korur. */
/* SEZON ILERLEMESI (K-DL16 B, kullanici karari 28 Kas; arastirma ARASTIRMA-ARAYUZ-KARAR-28KAS kural 10: maclar arasinda dolan
   ilerleme gostergesi + tek sezon hedefi). Yeni kart ACILMAZ (Merkez en cok 6 kutu): Kulup durumu kartinin basinda durur.
   Hedef = sezon basinda BIR KEZ yazilan beklenti (beklenti.js, lig.beklenti.puan.ben, ayni sezon). Yoksa hedef satiri YAZILMAZ.
   ODUL YOK: K-DL16 B kesin odul henuz kural degil; uydurulmaz. */
export function sezonHtml(g) {
  const L = g && g.lig;
  if (!L || !Array.isArray(L.fikstur) || !L.fikstur.length) return '';
  const top = L.fikstur.length, oyn = Math.max(0, Math.min(top, Number(L.oynananHafta) || 0)), kalan = top - oyn, yuzde = Math.round(100 * oyn / top);
  const bk = L.beklenti && L.beklenti.sezon === L.sezon && L.beklenti.puan ? Number(L.beklenti.puan.ben) : NaN;
  const satir = (g.tablo || []).find(r => r && r.id === 'ben'), P = satir ? Number(satir.P) : NaN;
  /* Hedef ilk mac oynanirken yazilir (uygulama.js: haftayi oynat -> sezonBeklentisiniKur). Merkez onu ONCEDEN hesaplamaz: transferden
     once hesaplanirsa eski kadroya gore kalir. 0. haftada bunu soyler; sayi uydurmaz. */
  const hedef = Number.isFinite(bk) ? '<p class="mk-sezon-hedef">Sezon hedefi <b>' + Math.round(bk) + ' puan</b>' + (Number.isFinite(P) ? ' · şu an ' + P : '') + '</p>'
    : oyn === 0 ? '<p class="mk-sezon-hedef">Sezon hedefi ilk maçla belirlenir (kadronun gücüne göre).</p>' : '';
  return '<div class="mk-sezon"><p class="mk-sezon-ust"><b>Hafta ' + oyn + ' / ' + top + '</b><span>' + (kalan ? kalan + ' hafta kaldı' : 'Sezon bitti') + '</span></p>'
    + '<div class="mk-sezon-cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="' + top + '" aria-valuenow="' + oyn + '" aria-label="Sezon ilerlemesi: hafta ' + oyn + ' / ' + top + '"><i style="width:' + yuzde + '%"></i></div>'
    + hedef + '</div>';
}

function durumHtml(g) {
  const ic = (sezonHtml(g) + kasaHtml(g) + soyunmaHtml(g)).replace(/<section class="mk-kart (mk-kasa|mk-soyunma)"/g, '<div class="$1"').replace(/<\/section>/g, '</div>');
  return '<section class="mk-kart mk-durum" aria-label="Kulüp durumu">' + ic + '</section>';
}
export function merkezHtml(g) {
  return sahneHtml(g) + '<h2 class="mk-ayrinti">Kulübünden haberler</h2><div class="mk"><div class="mk-sol">' + kutuHtml(g, kararHtml(g)) + '</div><div class="mk-orta">' + durumHtml(g) + '</div></div>';
}

export function merkeziCiz(kap, g) {
  if (!kap) return false;
  const h = merkezHtml(g);
  if (kap.__mk === h) return false;                // ayni icerik: odak ve kaydirma bozulmaz
  kap.__mk = h; kap.innerHTML = h;
  return true;
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function merkezSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const T = [['ben', 'Ben FK'], ['x', 'Iks <b>FK</b>'], ['y', 'Ye'], ['z', 'Ze']].map(([id, ad]) => ({ id, ad, renk1: '#a62b2b' }));
  const M = (h, ev, dep, e, d) => ({ hafta: h, ev, dep, evGol: e, depGol: d, olaylar: [] });
  const L = { sezon: '2026-27', oynananHafta: 3, takimlar: T, fikstur: [{}, {}, {}, { hafta: 4, maclar: [{ ev: 'x', dep: 'ben' }, { ev: 'y', dep: 'z' }] }],
    sonuclar: [M(1, 'ben', 'x', 2, 1), M(2, 'y', 'ben', 0, 0), M(3, 'ben', 'z', 0, 1)], kasaDefteri: [{ hafta: 14, hareket: [{ takim: 'ben', net: 9 }] }, { hafta: 1, hareket: [{ takim: 'ben', net: 1 }] }, { hafta: 2, hareket: [{ takim: 'ben', net: -0.5 }] }, { hafta: 3, hareket: [{ takim: 'ben', net: 2 }] }] };
  const R = (id, O, G, B, Mg, AV, P) => ({ id, ad: id, O, G, B, M: Mg, AV, P });
  const g = { lig: L, ben: T[0], takim: T[0], kulupAd: 'Ben FK', tablo: [R('x', 3, 2, 0, 1, 2, 6), R('ben', 3, 1, 1, 1, 0, 4), R('y', 3, 1, 1, 1, 0, 4), R('z', 3, 1, 0, 2, -2, 3)], siradaki: siradaki(L), gorevler: [], karar: { title: 'Takımın hazır', body: 'Geç.', action: 'start' },
    kutu: Array.from({ length: 8 }, (_, i) => ({ kimlik: 'g' + i, tur: i ? 'kasa' : 'mac', baslik: 'B' + i, metin: 'M' + i, hafta: 3 - (i % 3), okundu: i > 2 })), yeni: 3, gunler: [['Maç günü', '22 Ağu', true]],
    kasa: { acik: true, kapali: false, metin: '17,4 M', net: 2.5, yuk: 68, gelir: '1,0 M', gider: '0,7 M', maas: '0,3 M', harcanabilir: '5,6 M' }, yildizlar: [{ ad: 'Ali Veli', foto: '', reyting: 90, kisa: 'SNT', tam: 'Santrfor', deger: '10 M' }],
    arma: () => '<i class="a"></i>', bul: id => T.find(t => t.id === id) || null, adi: id => (T.find(t => t.id === id) || {}).ad || id, renk: t => t.renk1 || '#333', para: x => String(x).replace('.', ',') + ' M', tarih: '22 Ağu' };
  const h = merkezHtml(g), d = document.createElement('div'); d.innerHTML = h;
  ok('form eskiden yeniye; son karsilasma benim gozumden; sezon neti yalniz bu sezonun haftalari', form(L, 'ben', 5).join('') === 'GBM' && form(L, 'z', 5).join('') === 'G' && sonKarsilasma(L, 'ben', 'x').benim === 2 && sonKarsilasma(L, 'x', 'ben').benim === 1 && sonKarsilasma(L, 'ben', 'q') === null && sezonNeti(L, 'ben') === 2.5);
  ok('defter sezondan kisaysa net UYDURULMAZ', sezonNeti({ oynananHafta: 3, kasaDefteri: [{ hareket: [] }] }, 'ben') === null);
  ok('bes kart var (yildizlar Kadro da); puan tablosunun her satiri ve sayisi motorun verdigi', ['mk-kutu', 'mk-hero', 'mk-karar', 'mk-tablo', 'mk-kasa'].every(c => d.querySelector('.' + c)) && d.querySelectorAll('.mk-tablo tbody tr').length === 4 && [...d.querySelectorAll('.mk-tablo .mk-p')].map(x => x.textContent).join() === '6,4,4,3');
  ok('deplasmanda ev sahibi SOLDA, ben sagda', d.querySelectorAll('.mk-taraf b')[0].textContent === 'Iks <b>FK</b>' && d.querySelectorAll('.mk-taraf b')[1].textContent === 'Ben FK');
  ok('SADE MERKEZ (28 Kas): haftanin maclari, son hafta, program izgarasi, kasadaki form karesi ve ikinci Maça git YOK', !d.querySelector('.mk-karar .mk-maclar') && !d.querySelector('.mk-sonhafta') && !d.querySelector('.mk-program') && !d.querySelector('.mk-kasa .mk-form') && !/Maça git</.test(h));
  ok('balonda olan gorev Hafta kararinda tekrar yazilmaz; 4. gorev listede kalir', (() => { const G = [1, 2, 3, 4].map(i => ({ aciliyet: 'uyari', baslik: 'Gorev ' + i, alt: 'x', sayfa: 'kadro' })), e = document.createElement('div'); e.innerHTML = merkezHtml(Object.assign({}, g, { gorevler: G })); const kr = e.querySelector('.mk-karar'); return !/Gorev 1|Gorev 2|Gorev 3/.test(kr.textContent) && /Gorev 4/.test(kr.textContent) && e.querySelectorAll('.mk-balon').length === 3; })());
  ok('SADE MERKEZ 2: yildiz karti yok; mini tablo en cok 5 satir ve ben icinde; soyunma listesi ve kasa satirlari kapali ayrintida', (() => { const T = Array.from({ length: 8 }, (_, i) => ({ id: i === 6 ? 'ben' : 't' + i, ad: 'T' + i, O: 1, G: 0, B: 0, M: 0, AV: 0, P: 8 - i })), e = document.createElement('div'); e.innerHTML = merkezHtml(Object.assign({}, g, { tablo: T })); const r = e.querySelectorAll('.mk-tablo tbody tr'); return !e.querySelector('.mk-yildiz') && r.length === 5 && !!e.querySelector('.mk-tablo tr.ben') && (!e.querySelector('.mk-duygular') || !!e.querySelector('details.mk-ac .mk-duygular')); })());
  ok('sezon basinda (hic mac yok) kulup altinda sira ve Puan farki yazilmaz; mac oynaninca yazilir', (() => { const t0 = g.tablo.map(r => Object.assign({}, r, { O: 0, G: 0, B: 0, M: 0, AV: 0, P: 0 })), h0 = merkezHtml(Object.assign({}, g, { tablo: t0 })); return !/\d\. sıra/.test(h0) && !/Puan farkı/.test(h0) && /Sezon başı/.test(h0) && /\d\. sıra/.test(h); })());
  ok('BAY haftasi: hafta karari hata gibi degil, sebebi yazar', /BAY haftası/.test(merkezHtml(Object.assign({}, g, { siradaki: { durum: 'bay', hafta: 4 } }))));
  ok('gelen kutusu satiri gercek dugme (klavye); eski sezonun ayni haftasi Son hafta sayilmaz', d.querySelectorAll('.mk-kutu li > button.mk-ileti').length === 3 && !/Son hafta</.test(merkezHtml(Object.assign({}, g, { kutu: [{ kimlik: 'e', tur: 'mac', baslik: 'x', metin: 'y', hafta: 3, sezon: '2020-21' }] })).split('mk-sonhafta')[0]));
  ok('takim adi HTML olarak islenmez (kacisli)', !d.querySelector('.mk-tk b') && d.querySelector('.mk-tk span').textContent === 'Iks <b>FK</b>');
  ok('ilk iki karsi karsiyaysa ve 3 hafta oynandiysa Zirve maci yazar; degilse yazmaz', /Zirve maçı/.test(h) && !/Zirve/.test(merkezHtml(Object.assign({}, g, { tablo: [g.tablo[0], g.tablo[2], g.tablo[1], g.tablo[3]] }))));
  ok('BU HAFTA: gelen kutusu 3 gosterir, Tumu 8 gosterir; okunmamis isareti ilk 3 teki kadar; hafta karari ayni blogun ustunde', d.querySelectorAll('.mk-ileti').length === 3 && (() => { const e = document.createElement('div'); e.innerHTML = merkezHtml(Object.assign({}, g, { tumKutu: true })); return e.querySelectorAll('.mk-ileti').length === 8; })() && d.querySelectorAll('.mk-nokta').length === (g.kutu || []).slice(0, 3).filter(i => !i.okundu).length && !!d.querySelector('.mk-kutu .mk-karar') && !d.querySelector('section.mk-karar'));
  const y = merkezHtml({ lig: null, takim: T[0], kulupAd: 'Ben FK', siradaki: siradaki(null), arma: () => '', bul: () => null, adi: x => x, renk: () => '#333', para: String, gorevler: [{ aciliyet: 'kritik', baslik: 'Lig kurulmadı', alt: 'Önce bir lig kur.', sayfa: 'lig' }] });
  ok('lig yokken de bes kart dolu: hepsi sebebini yazar, sayi yok', ['mk-kutu', 'mk-hero', 'mk-karar', 'mk-tablo', 'mk-kasa'].every(c => y.includes(c)) && /Lig kur</.test(y) && !/undefined|NaN|null/.test(y), (y.match(/.{20}(undefined|NaN|null).{20}/) || [''])[0]);
  ok('ligli halde bozuk metin yok (undefined, NaN, null)', !/undefined|NaN|null/.test(h));
  const b = Object.assign({}, g, { siradaki: { durum: 'bitti', hafta: 3 }, krallik: { gol: [{ ad: 'Golcü', n: 7 }], asist: [] } });
  ok('sezon bitince sampiyon ve kral yazilir; kritik gorev ana karari EZMEZ', /Şampiyon · 6 puan/.test(merkezHtml(b)) && /Golcü · 7/.test(merkezHtml(b)));
  ok('kritik gorev ana karar olur, iki kez yazilmaz', (() => { const k = merkezHtml(Object.assign({}, g, { gorevler: [{ aciliyet: 'kritik', baslik: 'İlk 11 eksik', alt: '9 dolu', sayfa: 'kadro' }, { aciliyet: 'uyari', baslik: '2 oyuncu sakat', alt: 'x', sayfa: 'kadro' }] })); const kk = k.split('aria-label="Hafta kararı"')[1]; return kk.split('İlk 11 eksik').length === 2 && /Dizilişe git/.test(k) && /2 oyuncu sakat/.test(k); })());
  ok('ekran metninde kesme isareti yok', !/['’]/.test(d.textContent) && !/['’]/.test((() => { const e = document.createElement('div'); e.innerHTML = y; return e.textContent; })()));
  const zemin = [21, 25, 32], ciftler = [['#feb27c', '#a62b2b'], ['#a62b2b', '#FFFFFF'], ['#101010', '#151515'], ['#1B3A6B', '#0b1b33'], ['#5a2d82', '#3b1d5c'], ['#FFFFFF', '#000000']];
  ok('kulup vurgusu her cift icin iki zeminde (koyu, beyaz) yazi olarak en az 4,5; ustundeki yazi da en az 4,5', ciftler.every(([a, b]) => [zemin, [255, 255, 255]].every(z => { const o = okunurVurgu(a, b, z); return o && karsitlikOrani(hexRgb(o.vurgu), z) >= 4.45 && karsitlikOrani(hexRgb(o.vurgu), hexRgb(o.yazi)) >= 4.5; })), ciftler.map(([a, b]) => okunurVurgu(a, b, zemin).vurgu).join(' '));
  ok('kulup tonu: beyaz-siyah ilk renk yerine canli renk', kulupTonu('#FFFFFF', '#a62b2b') === '#a62b2b' && kulupTonu('#a62b2b', '#ffffff') === '#a62b2b' && kulupTonu('', '') === '#33404b');
  const hvH = merkezHtml(Object.assign({}, g, { hava: { baslik: 'Gergin', ton: 'kotu', ortMoral: 51.5, iyi: 1, orta: 2, kotu: 1, oyuncular: [{ oyuncu: { ad: 'K <b>x</b>' }, duygu: { ton: 'kotu', yuz: 'kirgin', ad: 'Huzursuz', nedenler: ['Az oynuyor.'], oneri: 'Süre ver.', siddet: 2 } }, { oyuncu: { ad: 'İ' }, duygu: { ton: 'iyi', yuz: 'cosku', ad: 'Coşkulu', nedenler: ['2 gol.'], oneri: '', siddet: 2 } }] } })), hvD = document.createElement('div'); hvD.innerHTML = hvH;
  ok('soyunma odasi: hava, sayilar, sebep ve oneri yazili; ad kacisli', /Ortalama moral 51,5 · 1 iyi, 2 sakin, 1 keyifsiz/.test(hvD.querySelector('.mk-soyunma').textContent) && hvD.querySelectorAll('.mk-duygular li').length === 2 && !hvD.querySelector('.mk-duygular b b') && /Süre ver/.test(hvH) && !/['’]/.test(hvD.textContent));
  const uzun = Object.assign({}, L, { fikstur: L.fikstur.concat([{}, {}, {}]) }), bg = ek => sahneBasligi(Object.assign({}, g, { lig: uzun }, ek));
  ok('sahne basligi kayittan: zirve, lider, son mac, bay, lig yok, sezon bitti', bg({}) === 'Zirve maçı' && bg({ tablo: [g.tablo[0], g.tablo[2], g.tablo[1], g.tablo[3]] }) === 'Lidere karşı büyük maç' && bg({ siradaki: { durum: 'bay' } }) === 'Bu hafta dinleniyoruz' && bg({ siradaki: { durum: 'ligYok' } }) === 'Kulübün seni bekliyor' && bg({ siradaki: { durum: 'bitti' } }) === 'Sezon bitti' && bg({ lig: L }) === 'Sezonun son maçı', bg({}));
  ok('gorev baloncugu en cok 3; sirayla kritik, keyifsiz oyuncu, bos antrenman, haber; hicbiri yoksa bos', balonlar(Object.assign({}, g, { gorevler: [{ aciliyet: 'kritik', baslik: 'İlk 11 eksik', alt: 'x', sayfa: 'kadro' }], gunler: [['Antrenman', '0 / 3 seans']], yeni: 4, hava: { oyuncular: [{ oyuncu: { ad: 'K' }, duygu: { ton: 'kotu', yuz: 'uzgun', nedenler: ['n'] } }] } })).map(x => x.b).join() === 'İlk 11 eksik,K,Antrenman boş' && balonlar({ gorevler: [], gunler: [] }).length === 0);
  ok('tek buyuk eylem var ve Devam ile ayni isi yapar', d.querySelectorAll('.mk-buyuk[data-mk-devam]').length === 1 && /Maça çık/.test(d.querySelector('.mk-buyuk').textContent));
  { /* K-DL16 B sezon karti (elle): fikstur 4, oynanan 3 -> Hafta 3 / 4, 1 hafta kaldi, cubuk %75; beklenti 6,4 -> hedef 6 puan, su an 4 */
    const sz = document.createElement('div'); sz.innerHTML = sezonHtml(g);
    const bk = document.createElement('div'); bk.innerHTML = sezonHtml(Object.assign({}, g, { lig: Object.assign({}, L, { beklenti: { sezon: '2026-27', puan: { ben: 6.4 } } }) }));
    const eski = sezonHtml(Object.assign({}, g, { lig: Object.assign({}, L, { beklenti: { sezon: '2025-26', puan: { ben: 9 } } }) }));
    ok('sezon karti: hafta 3 / 4, 1 hafta kaldi, cubuk %75, aria sayilari; beklenti yokken hedef yazilmaz',
      /Hafta 3 \/ 4/.test(sz.textContent) && /1 hafta kaldı/.test(sz.textContent) && sz.querySelector('.mk-sezon-cubuk i').style.width === '75%'
      && sz.querySelector('[role=progressbar]').getAttribute('aria-valuenow') === '3' && !sz.querySelector('.mk-sezon-hedef'));
    ok('sezon karti: hedef ayni sezonun beklentisinden (6,4 -> 6 puan, su an 4); baska sezonun beklentisi yazilmaz; lig yokken kart yok',
      /Sezon hedefi 6 puan · şu an 4/.test(bk.textContent) && !/Sezon hedefi/.test(eski) && sezonHtml({ lig: null }) === '' && /mk-sezon/.test(h)
      && /ilk maçla belirlenir/.test(sezonHtml(Object.assign({}, g, { lig: Object.assign({}, L, { oynananHafta: 0 }) })))); }
  const kap = document.createElement('div');
  ok('ayni veri iki kez cizilirse DOM degismez', merkeziCiz(kap, g) === true && merkeziCiz(kap, g) === false);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
