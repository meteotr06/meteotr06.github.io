/* arayuz.js — Repertuar arayüzü
   Kural: burada doğrulama YAPILMAZ. Veri kapısı depo.js'te, akor bilgisi
   akor.js/sarki.js'te. Arayüz sadece gösterir ve o kapıları çağırır (K-102).

   Ekranda hangi akorun gösterildiği (tutulan mı duyulan mı) HER ZAMAN yazar;
   karıştırılırsa her akor yanlış olur (K-22). */

'use strict';

var UYGULAMA_SURUM = '0.2.0';

var acilis = depoAc();
var DEPO = acilis.depo;
var KALICI = acilis.kalici;

var sarkilar = [];
var bozuklar = [];
var secili = null;

var adim = 0;                 // transpoze: MUTLAK, orijinalden
var kapo = 0;
var istenenYazim = 'duyulan'; // ekranda hangi yazım gösteriliyor
var ikiliAcik = false;        // tutulan ve duyulan BİRLİKTE
var setler = [];
var setBozuklar = [];
var acikSet = null;           // düzenlenen set
var setTaban = null;          // setin açıldığı andaki hâli (yeni set: null)
var sonImza = null;           // diskte en son gördüğümüz ham metin
var calanSet = null;          // sahne sırası: {idler, sira, ad}
var seciliEtiketler = [];
var etiketAcik = false;       // etiketler, aramaya dokununca gelir
var uyanikKilit = null;
var suankiEkran = 'liste';
var listeKonumu = 0;          // şarkıdan dönünce liste başa sıçramasın

function $(id) { return document.getElementById(id); }
function simge(ad) { return '<svg aria-hidden="true"><use href="#i-' + ad + '"/></svg>'; }
function isaretli(n) { return n > 0 ? '+' + n : (n < 0 ? '\u2212' + (-n) : '0'); }

/* Bilgisayarda liste ve şarkı yan yana durur (stil.css ile aynı eşik). */
var GENIS = window.matchMedia('(min-width: 1200px)');

var bildirimZamani = 0;
function bildir(metin) {
  var e = $('bildirim');
  e.textContent = metin;
  e.classList.add('var');
  clearTimeout(bildirimZamani);
  bildirimZamani = setTimeout(function () { e.classList.remove('var'); }, 3200);
}

/* ---------- yükleme ---------- */

function diskiAl() {
  sonImza = DEPO.imza();
  var o = DEPO.oku();
  sarkilar = o.sarkilar;
  bozuklar = o.bozuklar || [];
  var so = DEPO.setleriOku();
  setler = so.setler;
  setBozuklar = so.bozuklar || [];
}

function yukle() {
  diskiAl();
  eskiSurumBak();

  // Örnek yalnızca İLK açılışta gelir. Kullanıcı hepsini silerse geri gelmez.
  if (sarkilar.length === 0 && bozuklar.length === 0 && !DEPO.tohumlandiMi()) {
    // Önce ezgiler, sonra alıştırmalar; yazım örneği en sonda
    var gelen = typeof BASLANGIC_PAKETI !== 'undefined' ? BASLANGIC_PAKETI : [];
    var ezgi = function (s) { return s.id.indexOf('p-anonim') === 0; };
    var paket = gelen.filter(ezgi).concat(gelen.filter(function (s) { return !ezgi(s); }), ORNEK_SARKILAR);
    if (DEPO.tohumla(paket).tamam) sarkilar = paket;
  }
}

/* ---------- kapanmayan uyarı şeridi ---------- */

function seritGoster(id, metin, dugmeMetni, islev) {
  var e = $(id);
  if (!e) {
    e = document.createElement('div');
    e.id = id;
    e.className = 'uyari-kutu surum-serit';
    e.setAttribute('role', 'alert');
    document.body.appendChild(e);
  }
  e.textContent = metin + ' ';
  var d = document.createElement('button');
  d.type = 'button';
  d.textContent = dugmeMetni;
  d.addEventListener('click', function () { islev(e); });
  e.appendChild(d);
  e.classList.remove('gizli');
}

var gosterilenEskiIz = null;

function eskiSurumBak() {
  var iz = DEPO.eskiIz();
  if (!iz || iz === gosterilenEskiIz) return;
  gosterilenEskiIz = iz;
  seritGoster('eskiSurumSerit', 'Repertuarın eski sürümü başka bir sekmede ya da kurulu uygulamada açık ' +
    've kayıt yaptı. Orada kaydedilen şarkı ya da set, burada yaptığın değişikliği geri almış olabilir: ' +
    'kontrol et, o sekmeyi kapat ya da yenile.', 'Tamam', function (e) { e.classList.add('gizli'); });
}

/* ---------- başka sekme yazdı ----------
   Yalnız OKUR. Açık formdaki yarım iş ellenmez, kaydederken birleştirilir. */
function disTazele() {
  if (!KALICI) return;
  var imza = DEPO.imza();
  if (imza === undefined || imza === sonImza) return;
  diskiAl();
  eskiSurumBak();
  listeyiTazele();
  setleriCiz();
  if (secili) {
    var taze = sarkiBul(secili.id);
    if (taze) {
      var degisti = !ayniMi(taze, secili);
      secili = taze;
      if (degisti && suankiEkran === 'sarki') sarkiCiz();   // kapo/ton seçimi korunur
    }
  }
  if (suankiEkran === 'set' && acikSet) setIcerikCiz();
}

/* ---------- liste ---------- */

function listeyiTazele() { etiketSeridiCiz(); listeCiz(); depoUyarisiCiz(); }

function etiketSeridiCiz() {
  var hepsi = tumEtiketler(sarkilar);
  seciliEtiketler = seciliEtiketler.filter(function (e) { return hepsi.indexOf(e) !== -1; });
  var kutu = $('etiketler');
  var kayma = kutu.scrollLeft;      // dokununca şerit başa sıçramasın
  kutu.innerHTML = hepsi.map(function (e) {
    var s = seciliEtiketler.indexOf(e) !== -1;
    return '<button' + (s ? ' class="secili"' : '') + ' aria-pressed="' + s + '" data-etiket="' + kacir(e) + '">' + kacir(e) + '</button>';
  }).join('');
  kutu.classList.toggle('gizli', !hepsi.length || !(etiketAcik || seciliEtiketler.length));
  kutu.scrollLeft = kayma;
}

function etiketSec(e) {
  var i = seciliEtiketler.indexOf(e);
  if (i === -1) seciliEtiketler.push(e); else seciliEtiketler.splice(i, 1);
  etiketSeridiCiz();
  listeCiz();
}

function listeCiz() {
  var arama = $('arama').value;
  var gosterilecek = etiketleSuz(metinleSuz(sarkilar, arama), seciliEtiketler);

  if (gosterilecek.length === 0) {
    $('liste').innerHTML = '<div class="bos-durum">' + ((arama || seciliEtiketler.length)
      ? 'Bu aramaya uyan şarkı yok. Defterde ' + sarkilar.length + ' şarkı var.<br><button data-is="temizle">Aramayı temizle</button>'
      : 'Defterin boş. İlk şarkını ekle ya da yedeğini geri yükle.<br><button data-is="yedek">Yedekten yükle</button>') + '</div>';
    return;
  }
  $('liste').innerHTML = gosterilecek.map(function (s) {
    var alt = [s.sanatci, s.calgi === 'gitar' ? '' : s.calgi, s.kapo ? 'kapo ' + s.kapo : '']
      .filter(function (x) { return x; }).join(' · ');
    var acik = secili && s.id === secili.id;
    return '<button class="kart' + (acik ? ' acik' : '') + '" data-id="' + kacir(s.id) + '"><span class="ton">' + kacir(s.ton || '') +
      '</span><span class="ad">' + kacir(s.ad) + '</span><span class="alt">' + kacir(alt) + '</span></button>';
  }).join('');
}

function acikSarkiyiIsaretle() {
  Array.prototype.forEach.call($('liste').querySelectorAll('.kart'), function (k) {
    k.classList.toggle('acik', !!secili && k.getAttribute('data-id') === secili.id);
  });
}

function depoUyarisiCiz() {
  var p = [];
  if (!KALICI) {
    p.push('<div class="uyari-kutu"><h3>Kayıt kalıcı değil</h3>Tarayıcı deposu kapalı (gizli sekme olabilir). ' +
      '<b>Kapatınca şarkılar kaybolur.</b></div>');
  }
  if (bozuklar.length) {
    p.push('<div class="uyari-kutu"><h3>' + bozuklar.length + ' kayıt okunamadı, silinmedi</h3><ul>' +
      bozuklar.map(function (b) {
        return '<li>' + kacir((b.ham && b.ham.ad) ? b.ham.ad : 'adsız kayıt') + ': ' + kacir(b.sebep) + '</li>';
      }).join('') + '</ul></div>');
  }
  $('uyariDepo').innerHTML = p.join('');
}

/* ---------- şarkı görünümü ---------- */

function sarkiAc(id, kendiliginden) {
  secili = sarkiBul(id);
  if (!secili) return;

  adim = 0;
  kapo = secili.kapo || 0;
  istenenYazim = secili.yazim;

  // Şarkının kendi temposu varsa metronom onunla açılır.
  var tempolu = Number.isFinite(secili.tempo) && secili.tempo;
  if (tempolu) metronomBpm = secili.tempo;
  $('mNot').textContent = tempolu ? 'şarkıya özel' : 'yazılı değil';
  metronomCiz();

  ekranGoster('sarki', kendiliginden);
  acikSarkiyiIsaretle();
  setSeridiCiz();
  sarkiCiz();
  $('sarkiKap').scrollTop = 0;
}

/* Aktarma hep ORİJİNALDEN yapılır, üst üste değil; yoksa Eb → E → D# olur. */
function otekiYazim() {
  return istenenYazim === 'tutulan' ? 'duyulan' : 'tutulan';
}

function yazimAdimi(hangiYazim) {
  var kapoAdim = 0;
  if (hangiYazim !== secili.yazim) {
    kapoAdim = (secili.yazim === 'tutulan') ? kapo : -kapo;
  }
  return adim + kapoAdim;
}

/* Adım 0 ise kullanıcının yazımı değişmez: "Bb" yazan "A#" görmez. Aktarımda
   önce hedef tona, o yoksa çalgı alışkanlığına uyulur; hangisi, ekranda yazar. */
function yazimSecenegi(toplam) {
  if (toplam === 0) return null;
  var tonTercihi = secili.ton ? hedefTonTercihi(secili.ton, toplam) : null;
  if (tonTercihi !== null) {
    return { bemol: tonTercihi, kaynak: 'ton', hedefTon: akorAktar(secili.ton, toplam, { bemol: tonTercihi }) };
  }
  return { bemol: yazimTercihi(secili.calgi), kaynak: 'calgi' };
}

function toplamAdim() { return yazimAdimi(istenenYazim); }

/* Yazı boyu ya da akorlar değişince okunan satır yerinde kalsın. */
function yeriKoru(is) {
  var kap = $('sarkiKap'), govde = $('sarkiGovde'), y = kap.scrollTop, sira = -1, fark = 0;
  if (y > 0) {
    for (var i = 0; i < govde.children.length; i++) {
      var c = govde.children[i];
      if (govde.offsetTop + c.offsetTop + c.offsetHeight > y) { sira = i; fark = c.offsetTop - y; break; }
    }
  }
  is();
  if (sira !== -1 && govde.children[sira]) kap.scrollTop = govde.children[sira].offsetTop - fark;
  kaydirmaSonunuOlc();
}

function kumandaCiz(secenek) {
  var ton = secili.ton && akorCozumle(secili.ton) ? (secenek ? secenek.hedefTon : secili.ton) : '';
  $('tonDeger').textContent = ton || (adim ? isaretli(adim) : '–');
  $('tonFark').textContent = ton && adim ? isaretli(adim) : 'ton';
  $('tonSifir').setAttribute('aria-label', 'Özgün tona dön. Şimdi ' + (ton ? ton + ', ' : '') + 'fark ' + isaretli(adim));
  $('kapoDeger').textContent = String(kapo);
  [['yazimTutulan', istenenYazim === 'tutulan'], ['yazimDuyulan', istenenYazim === 'duyulan'], ['yazimIkili', ikiliAcik]].forEach(function (x) {
    $(x[0]).className = x[1] ? 'secili' : '';
    $(x[0]).setAttribute('aria-pressed', String(x[1]));
  });
  var sureli = !!sarkiSuresi();
  $('hiz').classList.toggle('gizli', sureli);
  $('hizYazi').textContent = sureli ? 'Hız, şarkının süresine göre: ' + sureYaz(secili.sure) : 'Hız ' + $('hiz').value;
}

function sarkiCiz() {
  $('sarkiAd').innerHTML = kacir(secili.ad) + (secili.sanatci ? ' <span class="sanatci" id="sarkiSanatci">' + kacir(secili.sanatci) + '</span>' : '');

  var cozum = metinCozumle(secili.govde);
  var toplam = toplamAdim();
  var secenek = yazimSecenegi(toplam);
  var g = govdeAktar(cozum, toplam, secenek);

  // İkili: aynı şarkı bir de öteki yazımla aktarılır. Kapo 0 ise ikisi aynıdır.
  var ikincil = (ikiliAcik && kapo > 0)
    ? govdeAktar(cozum, yazimAdimi(otekiYazim()), yazimSecenegi(yazimAdimi(otekiYazim()))).bloklar : null;

  var p = [], kullanilan = [], uyarilar = [];
  g.bloklar.forEach(function (b, i) {
    if (b.tur === 'satir') {
      b.akorlar.forEach(function (a) {
        if (kullanilan.indexOf(a.akor) === -1) kullanilan.push(a.akor);
        if (a.gecerli === false) uyarilar.push('Tanınmayan akor: ' + a.akor);
      });
      p.push(satirHtml(b, ikincil ? ikincil[i].akorlar : null));
    } else if (b.tur === 'bos')   { p.push('<div class="satir bos"></div>'); }
    else if (b.tur === 'bolum')   { p.push('<div class="bolum">' + kacir(b.ad) + '</div>'); }
    else if (b.tur === 'yorum')   { p.push('<div class="yorum">' + kacir(b.metin) + '</div>'); }
    else if (b.tur === 'tab') {
      var en = b.satirlar.reduce(function (m, s) { return Math.max(m, s.length); }, 12);
      p.push('<div class="tab" style="--k:' + en + '">' + kacir(b.satirlar.join('\n')) + '</div>');
    } else if (b.tur === 'bozuk') {
      p.push('<div class="bozuk-satir">satır ' + b.no + ' okunamadı: ' + kacir(b.ham) + '</div>');
      uyarilar.push('Satır ' + b.no + ': ' + b.sebep);
    } else if (b.tur === 'bilinmeyenKomut') {
      p.push('<div class="bozuk-satir">bilinmeyen komut: {' + kacir(b.ad) + '}</div>');
      uyarilar.push('Satır ' + b.no + ': bilinmeyen komut “' + b.ad + '”');
    }
  });

  // Hangi yazım gösteriliyor: şarkının adının altında HER ZAMAN yazar.
  var ikisi = ikiliAcik && kapo > 0;
  $('sarkiDurum').textContent = (istenenYazim === 'tutulan' ? 'Tutulan' : 'Duyulan') +
    (ikisi ? ' (' + otekiYazim() + '), ' : ' akorlar, ') + (kapo ? 'kapo ' + kapo : 'kapo yok') +
    (adim ? ', ton ' + isaretli(adim) : '');

  var ek = [];
  if (secenek) ek.push((secenek.bemol ? 'Bemol' : 'Diyez') + ' yazım: ' +
    (secenek.kaynak === 'ton' ? secenek.hedefTon + ' tonuna göre.' : secili.calgi + ' alışkanlığına göre.'));
  if (ikiliAcik && !kapo) ek.push('Kapo yokken tutulan ve duyulan aynıdır.');
  if (secili.yazim !== istenenYazim) ek.push('Kayıtlı akorlar: ' + secili.yazim + '.');

  // Kendi şeması yanlışsa yine gösterilir ama uyarı çıkar (K-89).
  var calgi = secili.calgi || 'gitar';
  if (calgi !== 'piyano') (g.tanimlar || []).forEach(function (t) {
    var sebep = semaDogrula(t.perdeler, t.ad, calgi);
    if (sebep) uyarilar.push('Kendi şeman “' + t.ad + '” akorunu vermiyor: ' + sebep);
  });

  var not = (secili.notlar || '').trim();
  yeriKoru(function () {
    $('sarkiGovde').innerHTML = p.join('');
    $('sarkiNot').textContent = not;
    $('sarkiNot').classList.toggle('gizli', not === '');
    $('yazimSerit').textContent = ek.join(' ');
    $('uyariSarki').innerHTML = uyarilar.length
      ? '<div class="uyari-kutu"><h3>' + uyarilar.length + ' uyarı</h3><ul>' +
        uyarilar.map(function (u) { return '<li>' + kacir(u) + '</li>'; }).join('') + '</ul></div>' : '';
    $('semalar').innerHTML = kullanilan.map(function (ad) {
      var svg = semaSvg(ad, calgi, g.tanimlar);
      return '<div class="sema' + (svg ? '' : ' yok') + '"><div class="ad">' + kacir(ad) + '</div>' + (svg || 'şeması yok') + '</div>';
    }).join('');
    document.querySelector('.sema-baslik').classList.toggle('gizli', !kullanilan.length);
    $('sarkiBilgi').textContent = kullanilan.length + ' farklı akor, çalgı ' + calgi + (secili.ton ? ', kayıtlı ton ' + secili.ton : '');
  });
  kumandaCiz(secenek);
}

/* ---------- otomatik kaydırma ----------
   Süre yazılıysa geri sayar, sonra hız = kalan mesafe / kalan süre: elle
   ileri geri alınsa da şarkı zamanında biter. Süre yoksa hız kademesiyle.
   AKICILIK: her karede yalnız kutunun kendi kaydırması yazılır, o da ancak
   ekranın bir noktası kadar yol birikince. Bitiş noktası bir kez ölçülür;
   karede yerleşim okunmaz. Dururken hiç kare istenmez. */

var KAY = { acik: false, y: 0, yazilan: 0, birikim: 0, son: 0, once: 0, basla: 0, elBitis: 0, parmak: false, metin: '' };

function sarkiSuresi() {
  return (secili && Number.isFinite(secili.sure) && secili.sure > 0) ? secili.sure : null;
}

/* Son dizenin rahat okunduğu nokta. Altındaki şemalar yola katılmaz; katılsa
   sözler şarkıdan erken biterdi. Şarkı ekrana sığıyorsa 0. */
function kaydirmaSonunuOlc() {
  var kap = $('sarkiKap'), g = $('sarkiGovde'), alt = g.offsetTop + g.offsetHeight;
  KAY.son = alt <= kap.clientHeight ? 0
    : Math.max(0, Math.min(kap.scrollHeight - kap.clientHeight, Math.ceil(alt - kap.clientHeight * 0.7)));
}

function kaydirmaDurumuYaz(metin, alt) {
  if (KAY.metin === metin + alt) return;
  KAY.metin = metin + alt;
  $('kaydirmaDurum').textContent = metin;
  $('kaydirmaAlt').textContent = alt;
}

function kaydirmaCevir() { if (KAY.acik) kaydirmaDur(); else kaydirmaBasla(); }

function kaydirmaBasla() {
  var kap = $('sarkiKap'), sure = sarkiSuresi(), simdi = performance.now();
  kaydirmaSonunuOlc();
  if (!KAY.son) { bildir('Şarkı ekrana sığıyor, kaydırmaya gerek yok.'); return; }
  if (kap.scrollTop >= KAY.son - 2) kap.scrollTop = 0;       // sondaysa baştan
  KAY.y = KAY.yazilan = kap.scrollTop;
  KAY.birikim = KAY.once = KAY.elBitis = 0;
  KAY.parmak = false;
  /* Ortadan sürdürünce süre baştan başlamaz: geçilen yol kadarı düşülür. */
  KAY.basla = simdi - (sure && KAY.y > 20
    ? (PREROLL_VARSAYILAN + Math.max(0, sure - PREROLL_VARSAYILAN) * KAY.y / KAY.son) * 1000 : 0);
  KAY.acik = true;
  $('ekranSarki').classList.add('kayiyor');
  $('hizGrup').classList.toggle('sureli', !!sure);
  $('kaydirma').innerHTML = simge('dur') + '<span>Dur</span>';
  if (!sure) kaydirmaDurumuYaz($('hiz').value, 'hız');
  uyanikTut(true);
  requestAnimationFrame(kaydirmaAdimi);
}

function kaydirmaDur() {
  KAY.acik = false;
  $('ekranSarki').classList.remove('kayiyor');
  $('kaydirma').innerHTML = simge('kaydir') + '<span>Kaydır</span>';
}

function kaydirmaAdimi(zaman) {
  if (!KAY.acik) return;
  var gecen = KAY.once ? zaman - KAY.once : 0;
  KAY.once = zaman;
  var gecenSaniye = (zaman - KAY.basla) / 1000, sure = sarkiSuresi(), hiz;

  if (sure) {
    var kalanPre = prerollKalan(PREROLL_VARSAYILAN, gecenSaniye);
    if (kalanPre > 0) {
      kaydirmaDurumuYaz(String(kalanPre), 'başlıyor');
      requestAnimationFrame(kaydirmaAdimi);
      return;
    }
    var kalanSaniye = kaydirmaKalanSure(sure, gecenSaniye);
    if (kalanSaniye <= 0) { kaydirmaDur(); return; }          // şarkı bitti
    kaydirmaDurumuYaz(sureYaz(kalanSaniye) || '0:00', 'kaldı');
    hiz = sureliHiz(KAY.son - KAY.y, kalanSaniye);
  } else {
    hiz = Number($('hiz').value) * KAYDIRMA_TABAN;
  }

  /* Parmak ekrandayken ya da el kaydırması sürerken yol kullanıcınındır. */
  if (!KAY.parmak && zaman >= KAY.elBitis) {
    var nokta = window.devicePixelRatio || 1;
    var s = pikselMiktari(hiz * nokta, gecen, KAY.birikim);
    KAY.birikim = s.birikim;
    if (s.piksel > 0) {
      KAY.y = KAY.yazilan = Math.min(KAY.son, KAY.y + s.piksel / nokta);
      $('sarkiKap').scrollTop = KAY.y;
      /* Hız kipinde sona gelince durur. Süre kipinde durmaz: kullanıcı geri
         alabilir, kalan sürede yeniden ilerlemesi gerekir. */
      if (KAY.y >= KAY.son && !sure) { kaydirmaDur(); return; }
    }
  }
  requestAnimationFrame(kaydirmaAdimi);
}

function elKaydirdi(ms) { KAY.elBitis = performance.now() + ms; KAY.birikim = 0; }

function kaydirmaDinle() {
  var kap = $('sarkiKap'), ed = { passive: true };
  kap.addEventListener('scroll', function () {
    if (!KAY.acik) return;
    var y = kap.scrollTop;
    if (KAY.parmak || Math.abs(y - KAY.yazilan) > 1.5) { KAY.y = KAY.yazilan = y; elKaydirdi(180); }
  }, ed);
  kap.addEventListener('touchstart', function () { KAY.parmak = true; }, ed);
  ['touchend', 'touchcancel'].forEach(function (o) {
    kap.addEventListener(o, function (e) { if (!e.touches.length) { KAY.parmak = false; elKaydirdi(120); } }, ed);
  });
  kap.addEventListener('wheel', function () { elKaydirdi(200); }, ed);
  kap.addEventListener('click', function (e) {               // sözün her yeri "Dur" düğmesi
    if (KAY.acik && !e.target.closest('button')) kaydirmaDur();
  });
  if (window.ResizeObserver) new ResizeObserver(kaydirmaSonunuOlc).observe(kap);
}

function hizAyarla(v) {
  $('hiz').value = String(Math.min(10, Math.max(1, v)));
  $('hizYazi').textContent = 'Hız ' + $('hiz').value;
  if (KAY.acik && !sarkiSuresi()) kaydirmaDurumuYaz($('hiz').value, 'hız');
}

function uyanikBirak() {
  if (uyanikKilit) { try { uyanikKilit.release(); } catch (h) {} uyanikKilit = null; }
}

/* ---------- düzenleme ---------- */

var duzenlenen = null;
var duzenTaban = null;     // şarkının form açıldığı andaki hâli (yeni şarkı: null)
var duzenHam = {};         // form kutularının açılıştaki değerleri

var DUZEN_ALANLARI = {
  ad: ['dAd', 'ad'], sanatci: ['dSanatci', 'sanatçı'], calgi: ['dCalgi', 'çalgı'],
  kapo: ['dKapo', 'kapo'], yazim: ['dYazim', 'yazım'], etiketler: ['dEtiketler', 'etiketler'],
  govde: ['dGovde', 'söz ve akorlar'], notlar: ['dNotlar', 'notlar'],
  sure: ['dSure', 'süre'], ton: ['dTon', 'ton']
};

function duzenHamOku() {
  var h = {};
  for (var alan in DUZEN_ALANLARI) h[alan] = $(DUZEN_ALANLARI[alan][0]).value;
  return h;
}

/* Bu formda GERÇEKTEN değiştirilen alanlar. */
function duzenDegisenler() {
  var simdi = duzenHamOku();
  return Object.keys(DUZEN_ALANLARI).filter(function (a) { return simdi[a] !== duzenHam[a]; });
}

function duzenAc(sarki) {
  duzenlenen = sarki;
  duzenTaban = sarkiBul(sarki.id) ? kopyala(sarki) : null;
  $('dAd').value = sarki.ad;
  $('dSanatci').value = sarki.sanatci || '';
  $('dCalgi').value = sarki.calgi || 'gitar';
  $('dKapo').value = String(sarki.kapo || 0);
  $('dYazim').value = sarki.yazim || 'duyulan';
  $('dEtiketler').value = (sarki.etiketler || []).join(', ');
  $('dGovde').value = sarki.govde || '';
  $('dNotlar').value = sarki.notlar || '';
  $('dSure').value = sureYaz(sarki.sure) || '';
  $('dTon').value = sarki.ton || '';
  $('dSil').className = duzenTaban ? 'tehlike' : 'tehlike gizli';
  duzenHam = duzenHamOku();
  $('dHata').textContent = '';
  $('dAyrinti').open = window.innerWidth >= 900;
  $('duzenBaslik').textContent = duzenTaban ? 'Şarkıyı düzenle' : 'Yeni şarkı';
  ekranGoster('duzen');
}

/* Hata, düğmenin hemen üstünde yazar; ilgili kutu kapalıysa açılır. */
function duzenHata(metin, kutu) {
  $('dHata').textContent = metin;
  if (!kutu) return;
  if ($('dAyrinti').contains($(kutu))) $('dAyrinti').open = true;
  $(kutu).focus();
}

/* Boş olabilir; yazılmışsa anlaşılmalı, sessizce 0 olmaz. */
function sureAlaniniOku() {
  var ham = $('dSure').value.trim();
  if (ham === '') return null;
  var s = sureCozumle(ham);
  if (!Number.isFinite(s)) {
    duzenHata('Süre anlaşılmadı: “' + ham + '”. Örnek: 3:35 ya da 215', 'dSure');
    return undefined;                       // kaydetmeyi durdurur
  }
  return s;
}

function duzenKaydet() {
  $('dHata').textContent = '';
  var kapoDeger = tamSayiOku($('dKapo').value);   // "3,5" sessizce 3 olmaz
  var taslak = {
    id: duzenlenen.id,
    ad: $('dAd').value.trim(),
    sanatci: $('dSanatci').value.trim(),
    yazim: $('dYazim').value,
    kapo: Number.isInteger(kapoDeger) ? kapoDeger : NaN,
    calgi: $('dCalgi').value,
    akort: duzenlenen.akort || 'standart',
    ton: $('dTon').value.trim(),
    tempo: duzenlenen.tempo || null,
    etiketler: $('dEtiketler').value.split(',')
      .map(function (e) { return e.trim(); }).filter(function (e) { return e; }),
    govde: $('dGovde').value,
    notlar: $('dNotlar').value,
    sure: sureAlaniniOku(),
    eklendi: duzenlenen.eklendi || new Date().toISOString()
  };
  if (taslak.sure === undefined) return;

  // Doğrulama kapıda yapılır; arayüz sadece sebebi gösterir.
  var sebep = sarkiDogrula(taslak);
  if (sebep) { duzenHata('Kaydedilemedi: ' + sebep, !taslak.ad ? 'dAd' : (Number.isInteger(taslak.kapo) ? null : 'dKapo')); return; }

  // Yalnız bu formda değişen alanlar, diskteki GÜNCEL kaydın üstüne yazılır.
  var diskteki = DEPO.oku().sarkilar.filter(function (s) { return s.id === taslak.id; })[0] || null;
  if (duzenTaban && !diskteki) {
    if (!confirm('Bu şarkı başka sekmede silindi. Yazdıkların yeni şarkı olarak eklensin mi?')) return;
    var yeniKopya = kopyala(taslak);
    delete yeniKopya.id;                          // yeniSarki taze kimlik versin
    taslak = yeniSarki(yeniKopya);
  } else if (duzenTaban) {
    var b = kayitBirlestir(diskteki, taslak, duzenDegisenler(), duzenTaban);
    if (b.cakisan.length && !confirm('Bu şarkı sen düzenlerken başka sekmede de değişti: ' +
        b.cakisan.map(function (a) { return DUZEN_ALANLARI[a][1]; }).join(', ') +
        '. Senin yazdıkların geçerli olsun mu?')) return;
    taslak = b.kayit;
  }

  var sonuc = diskteki ? DEPO.guncelle(taslak) : DEPO.ekle(taslak);
  if (!sonuc.tamam) { duzenHata('Kaydedilemedi: ' + sonuc.sebep); return; }

  yukle();
  listeyiTazele();
  sarkiAc(taslak.id);
  bildir('Kaydedildi');
}

function duzenSil() {
  if (!confirm('“' + duzenlenen.ad + '” silinsin mi? Bu geri alınamaz.')) return;
  var sonuc = DEPO.sil(duzenlenen.id);
  if (!sonuc.tamam) { duzenHata('Silinemedi: ' + sonuc.sebep); return; }
  secili = null;
  yukle(); listeyiTazele(); ekranGoster('liste');
  bildir('Şarkı silindi');
}

/* Yazılan kaybolmasın: değişiklik varsa çıkmadan önce sorulur. */
function duzendenCik() {
  if (duzenDegisenler().length && !confirm('Yazdıkların kaydedilmedi. Yine de çıkılsın mı?')) return false;
  if (secili && sarkiBul(secili.id)) ekranGoster('sarki'); else ekranGoster('liste');
  return true;
}

/* Hazır parça ekler; "|" imlecin duracağı yerdir. */
function parcaEkle(kalip) {
  var ta = $('dGovde'), a = ta.selectionStart, z = ta.selectionEnd, p = kalip.split('|');
  var bas = (kalip.charAt(0) === '{' && a > 0 && ta.value.charAt(a - 1) !== '\n' ? '\n' : '') + p[0];
  var orta = ta.value.slice(a, z);
  ta.focus();
  ta.setRangeText(bas + orta + p[1], a, z, 'end');
  ta.selectionStart = ta.selectionEnd = a + bas.length + orta.length;
}

/* ---------- baskı ----------
   Kurallar TEK YERDE: stil.css içindeki `.baski` sınıfı (K-102). */

function baskiKipi(acik) { document.body.classList.toggle('baski', !!acik); semaYeri(!!acik); }

function baskiyaHazirla() {
  kaydirmaDur();                         // kayarken yazdırma
  if (METRONOM.calisiyorMu()) { METRONOM.dur(); metronomCiz(); }
  baskiKipi(true);
}

function baskidanDon() { baskiKipi(false); }

window.addEventListener('beforeprint', baskiyaHazirla);
window.addEventListener('afterprint', baskidanDon);
var _bs = window.matchMedia('print');    // Safari 'beforeprint' yerine bunu kullanır
if (_bs.addEventListener) {
  _bs.addEventListener('change', function (o) { if (o.matches) baskiyaHazirla(); else baskidanDon(); });
}

/* ---------- metronom ---------- */

var METRONOM = MetronomKur();
var metronomBpm = 100;

function metronomCiz() {
  var calar = METRONOM.calisiyorMu();
  $('mBpm').textContent = String(metronomBpm);
  $('mCal').textContent = calar ? 'Metronomu durdur' : 'Metronom';
  $('mCal').setAttribute('aria-pressed', String(calar));
  $('ayarAc').classList.toggle('vuruyor', calar);      // panel kapalıyken de çaldığı belli olsun
}

function metronomAyarla() {
  metronomBpm = METRONOM.ayarla(metronomBpm, parseInt($('mOlcu').value, 10)).bpm;
  metronomCiz();
}

/* ---------- set listeleri (sahne sırası) ---------- */

function sarkiBul(id) {
  for (var i = 0; i < sarkilar.length; i++) if (sarkilar[i].id === id) return sarkilar[i];
  return null;
}
function setBul(id) { return setler.filter(function (s) { return s.id === id; })[0] || null; }

function setleriCiz() {
  var p = [];
  if (setBozuklar.length) p.push('<div class="uyari-kutu"><h3>' + setBozuklar.length + ' set okunamadı, silinmedi</h3></div>');
  if (setler.length === 0) {
    p.push('<div class="bos-durum">Set, sahnede çalacağın şarkıların sırasıdır. Aşağıya adını yazıp ekle.</div>');
  }
  setler.forEach(function (st) {
    var eksik = st.sarkiIdleri.filter(function (i) { return !sarkiBul(i); }).length;
    p.push('<div class="cift"><button class="kart" data-set="' + kacir(st.id) + '"><span class="ad">' + kacir(st.ad) +
      '</span><span class="alt">' + st.sarkiIdleri.length + ' şarkı' + (eksik ? ', ' + eksik + ' eksik' : '') + '</span></button>' +
      (st.sarkiIdleri.length > eksik ? '<button class="simge" data-cal="' + kacir(st.id) + '" aria-label="' + kacir(st.ad) + ' setini çal">' + simge('cal') + '</button>' : '') + '</div>');
  });
  $('setListesi').innerHTML = p.join('');
}

function setAc(st) {
  acikSet = kopyala(st);                          // kopya üstünde çalış
  setTaban = setBul(st.id) ? kopyala(st) : null;
  $('sAd').value = acikSet.ad;
  $('sAra').value = '';
  setIcerikCiz();
  ekranGoster('set');
}

function setIcerikCiz() {
  $('setIcerik').innerHTML = acikSet.sarkiIdleri.map(function (id, i) {
    var s = sarkiBul(id);
    // Silinmiş şarkı sessizce DÜŞÜRÜLMEZ: sahnede eksiği fark etmen gerekir.
    return '<div class="cift' + (s ? '' : ' eksik') + '"><span class="no">' + (i + 1) + '</span><span class="ad">' +
      (s ? kacir(s.ad) : 'Silinmiş şarkı') + '</span>' +
      '<button class="simge" data-yukari="' + i + '" aria-label="Yukarı al"' + (i ? '' : ' disabled') + '>' + simge('ust') + '</button>' +
      '<button class="simge" data-asagi="' + i + '" aria-label="Aşağı al"' + (i < acikSet.sarkiIdleri.length - 1 ? '' : ' disabled') + '>' + simge('alt') + '</button>' +
      '<button class="simge" data-cikar="' + i + '" aria-label="Setten çıkar">' + simge('kapat') + '</button></div>';
  }).join('') || '<p class="ince">Henüz şarkı yok. Listeden dokun, sıraya girsin.</p>';

  $('sEklenecek').innerHTML = metinleSuz(sarkilar, $('sAra').value).map(function (s) {
    return '<button class="ekle-satir" data-ekle="' + kacir(s.id) + '">' + kacir(s.ad) + simge('arti') + '</button>';
  }).join('') || '<p class="ince">Uyan şarkı yok.</p>';
}

function setIcerikTikla(o) {
  var b = o.target.closest('button');
  if (!b) return;
  var d = acikSet.sarkiIdleri, k = b.dataset, i;
  if (k.ekle) {
    /* Sıra uzayınca aşağıdaki liste parmağın altından kaymasın. */
    var kap = $('ekranSet').querySelector('.kap'), once = $('sEklenecek').getBoundingClientRect().top;
    d.push(k.ekle);
    setIcerikCiz();
    kap.scrollTop += $('sEklenecek').getBoundingClientRect().top - once;
    bildir(d.length + '. sıraya eklendi');
    return;
  }
  if (k.yukari) { i = +k.yukari; d.splice(i - 1, 0, d.splice(i, 1)[0]); }
  else if (k.asagi) { i = +k.asagi; d.splice(i + 1, 0, d.splice(i, 1)[0]); }
  else if (k.cikar) d.splice(+k.cikar, 1);
  else return;
  setIcerikCiz();
}

function setiKaydet() {
  acikSet.ad = $('sAd').value.trim();
  var sebep = setDogrula(acikSet);
  if (sebep) { bildir('Kaydedilemedi: ' + sebep); return false; }

  var diskteki = DEPO.setleriOku().setler.filter(function (x) { return x.id === acikSet.id; })[0] || null;
  var yazilacak = acikSet;
  if (setTaban && !diskteki) {
    if (!confirm('Bu set başka sekmede silindi. Yeniden eklensin mi?')) return false;
  } else if (setTaban) {
    var b = setBirlestir(diskteki, acikSet, setTaban);
    if (b.cakisan.length && !confirm('Bu set sen düzenlerken başka sekmede de değişti: ' +
        b.cakisan.map(function (a) { return a === 'ad' ? 'adı' : 'şarkı sırası'; }).join(', ') +
        '. Senin yaptığın geçerli olsun mu?')) return false;
    yazilacak = b.kayit;
  }
  var sonuc = DEPO.setKaydet(yazilacak);
  if (!sonuc.tamam) { bildir('Kaydedilemedi: ' + sonuc.sebep); return false; }
  acikSet = kopyala(yazilacak);
  setTaban = kopyala(yazilacak);
  yukle(); setleriCiz();
  return true;
}

function setiCal(st) {
  var calinabilir = st.sarkiIdleri.filter(function (i) { return sarkiBul(i); });
  if (calinabilir.length === 0) { bildir('Önce sete şarkı ekle.'); return; }
  calanSet = { idler: calinabilir, sira: 0, ad: st.ad };
  sarkiAc(calanSet.idler[0]);
}

function setCal() { if (setiKaydet()) setiCal(acikSet); }

function settenCik() {
  acikSet.ad = $('sAd').value.trim();
  var degisti = !setTaban || !ayniMi(acikSet.ad, setTaban.ad) || !ayniMi(acikSet.sarkiIdleri, setTaban.sarkiIdleri);
  if (degisti && !confirm('Set kaydedilmedi. Yine de çıkılsın mı?')) return false;
  ekranGoster('setler');
  return true;
}

function setSeridiCiz() {
  var acikMi = !!calanSet, sonra = acikMi ? sarkiBul(calanSet.idler[calanSet.sira + 1]) : null;
  $('setSerit').classList.toggle('gizli', !acikMi);
  $('sonrakiBuyuk').classList.toggle('gizli', !sonra);
  if (sonra) $('sonrakiBuyuk').textContent = 'Sıradaki: ' + sonra.ad;
  if (!acikMi) return;
  $('setKonum').textContent = (calanSet.sira + 1) + ' / ' + calanSet.idler.length + ' · ' + calanSet.ad;
  $('setOnceki').disabled = (calanSet.sira === 0);
  $('setSonraki').disabled = (calanSet.sira >= calanSet.idler.length - 1);
}

function setteGit(yon) {
  if (!calanSet) return;
  var yeni = calanSet.sira + yon;
  if (yeni < 0 || yeni >= calanSet.idler.length) return;
  calanSet.sira = yeni;
  sarkiAc(calanSet.idler[yeni]);
}

/* ---------- yedek / aktarım ---------- */

function dosyayaVer(adSonu, tur, icerik) {
  var damga = new Date().toISOString().slice(0, 10);
  var u = URL.createObjectURL(new Blob([icerik], { type: tur + ';charset=utf-8' }));
  var a = document.createElement('a');
  a.href = u;
  a.download = 'repertuar-' + damga + adSonu;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  bildir(sarkilar.length + ' şarkı indirildi');
}

function yedekRaporu(baslik, gelen, sonuc) {
  var temiz = sonuc && sonuc.tamam && !gelen.uyarilar.length;
  var p = [gelen.sarkilar.length + ' şarkı okundu' + (sonuc ? ', ' + sonuc.eklenen + ' tanesi eklendi' : '')];
  if (sonuc && sonuc.ayni) p.push(sonuc.ayni + ' şarkı defterinde zaten aynen vardı, ikinci kez eklenmedi');
  if (sonuc && sonuc.set) p.push(sonuc.set + ' set eklendi');
  p = p.concat(gelen.uyarilar);
  if (sonuc && !sonuc.tamam) p.push('KAYDEDİLEMEDİ: ' + sonuc.sebep);
  $('yRapor').innerHTML = '<div class="' + (temiz ? 'not-kutu' : 'uyari-kutu') + '"><h3>' + kacir(baslik) + '</h3><ul>' +
    p.map(function (u) { return '<li>' + kacir(u) + '</li>'; }).join('') + '</ul></div>';
}

function iceAl(metin) {
  if (!metin || !metin.trim()) { bildir('Alınacak bir şey yok.'); return; }
  var gelen = (metin.trim().charAt(0) === '{' && metin.indexOf('"sarkilar"') !== -1)
    ? iceAktarJson(metin)
    : iceAktarMetin(metin);
  if (gelen.sarkilar.length === 0) { yedekRaporu('Hiçbir şarkı alınamadı', gelen, null); return; }

  var sonuc = iceAktarDepoyaKat(DEPO, gelen.sarkilar, gelen.setler);
  yukle();
  listeyiTazele();
  yedekRaporu(sonuc.tamam ? (sonuc.eklenen || sonuc.set ? 'Şarkılar alındı' : 'Yeni bir şey yok') : 'Sorun var', gelen, sonuc);
}

/* ---------- pedal / klavye ----------
   Bluetooth pedal klavye tuşu gönderir. Yarım sayfa ilerler, göz yerini bulur. */

function yumusak() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }

/* Yumuşak kaydırma çalışmayan yerde doğrudan atlanır. */
function yarimSayfaGit(yon) {
  var kap = $('sarkiKap'), miktar = yon * yarimSayfaMiktari(kap.clientHeight, 0), once = kap.scrollTop;
  elKaydirdi(600);
  kap.scrollBy({ top: miktar, behavior: yumusak() });
  setTimeout(function () { if (kap.scrollTop === once) kap.scrollTop = once + miktar; }, 250);
}

function pedalDinle(olay) {
  if (suankiEkran !== 'sarki' || $('menu').open) return;
  var odak = document.activeElement;
  // Klavyeyle bir düğmeye gelinmişse boşluk ve giriş o düğmenindir.
  if ((olay.key === ' ' || olay.key === 'Enter') && odak && odak.matches('button:focus-visible, a:focus-visible, summary')) return;
  var eylem = tusEylemi(olay.key, { yaziliyor: yaziKutusundaMi(odak), sette: !!calanSet });
  if (!eylem) return;
  olay.preventDefault();

  if (eylem === 'ileri') yarimSayfaGit(1);
  else if (eylem === 'geri') yarimSayfaGit(-1);
  else if (eylem === 'sonrakiSarki') setteGit(1);
  else if (eylem === 'oncekiSarki') setteGit(-1);
  else if (eylem === 'kaydirmaCevir') kaydirmaCevir();
  else {
    elKaydirdi(600);
    $('sarkiKap').scrollTo({ top: eylem === 'basa' ? 0 : $('sarkiKap').scrollHeight, behavior: yumusak() });
  }
}

document.addEventListener('keydown', pedalDinle);

/* ---------- ekran geçişleri ---------- */

/* Şarkı ekranında telefon kararmaz. Arkaya alınınca kilit düşer, dönünce yeniden istenir. */
function uyanikTut(istensin) {
  if (!istensin) { uyanikBirak(); return; }
  if (uyanikKilit || !navigator.wakeLock) return;
  navigator.wakeLock.request('screen').then(function (k) {
    if (suankiEkran !== 'sarki') { k.release(); return; }
    uyanikKilit = k;
    k.addEventListener('release', function () { uyanikKilit = null; });
  }).catch(function () { /* izin yok ya da pil düşük; uygulama yine çalışır */ });
}

document.addEventListener('visibilitychange', function () {
  if (document.visibilityState !== 'visible') return;
  if (suankiEkran === 'sarki') uyanikTut(true);
  disTazele();
});

// Dondurulan sekmeye storage olayı gelmeyebilir; öne gelince ayrıca bakılır.
window.addEventListener('storage', function (o) {
  if (o.key === null || o.key === DEPO.anahtar) disTazele();
});
window.addEventListener('pageshow', disTazele);
window.addEventListener('focus', disTazele);

function ekranGoster(hangi, kendiliginden) {
  if (hangi === 'liste' && GENIS.matches && secili && sarkiBul(secili.id)) hangi = 'sarki';
  if (suankiEkran === 'liste') listeKonumu = $('listeKap').scrollTop;
  if (KAY.acik) kaydirmaDur();
  if (hangi !== 'sarki') {
    if (METRONOM.calisiyorMu()) { METRONOM.dur(); metronomCiz(); }
    ayarPaneli(false);
  }
  $('bildirim').classList.remove('var');
  suankiEkran = hangi;
  document.body.setAttribute('data-ekran', hangi);
  if (hangi === 'liste') $('listeKap').scrollTop = listeKonumu;
  else if (hangi !== 'sarki') document.querySelector('[data-ekran="' + hangi + '"] #ekran' + hangi.charAt(0).toUpperCase() + hangi.slice(1) + ' .kap').scrollTop = 0;
  ustRengi();
  uyanikTut(hangi === 'sarki' && !kendiliginden);
  if (hangi !== 'liste' && !kendiliginden) gecmiseYaz();
}

/* TELEFONUN GERİ TUŞU: şarkıdan listeye döner, uygulamayı kapatmaz.
   Geçmişte tek kayıt tutulur; o kayıt varken geri tuşu bir üst ekrana gider. */
var derin = !!(history.state && history.state.repertuar);

function gecmiseYaz() {
  if (derin) return;
  try { history.pushState({ repertuar: 1 }, ''); derin = true; } catch (h) { /* düğmeler yine çalışır */ }
}

function geriGit() {
  if ($('menu').open) { $('menu').close(); return; }
  if (suankiEkran === 'sarki' && !$('ayarPanel').hidden && !GENIS.matches) { ayarPaneli(false); return; }
  if (suankiEkran === 'duzen') duzendenCik();
  else if (suankiEkran === 'set') settenCik();
  else ekranGoster('liste');
}

window.addEventListener('popstate', function (o) {
  if (o.state && o.state.repertuar) { derin = true; return; }
  derin = false;
  geriGit();
  if (suankiEkran !== 'liste') gecmiseYaz();
});

function geriDugmesi() { if (derin) history.back(); else geriGit(); }

/* ---------- görünüm ve yazı boyu (kişisel tercih) ---------- */

var KOYU = window.matchMedia('(prefers-color-scheme: dark)');

function gorunumOku() {
  try { var v = localStorage.getItem('repertuar.gorunum'); return v === 'acik' || v === 'koyu' ? v : 'cihaz'; } catch (h) { return 'cihaz'; }
}
function gorunumUygula(v) {
  document.documentElement.setAttribute('data-tema', v === 'cihaz' ? (KOYU.matches ? 'koyu' : 'acik') : v);
  Array.prototype.forEach.call(document.querySelectorAll('[data-gorunum]'), function (b) {
    var s = b.getAttribute('data-gorunum') === v;
    b.className = s ? 'secili' : '';
    b.setAttribute('aria-pressed', String(s));
  });
  ustRengi();
}
function ustRengi() {
  var koyu = document.documentElement.getAttribute('data-tema') === 'koyu', bant = suankiEkran === 'liste' || GENIS.matches;
  document.querySelector('meta[name="theme-color"]').content = koyu ? (bant ? '#281d0d' : '#14110c') : (bant ? '#f3a722' : '#fffdf9');
}

/* Eski sürüm, kullanıcı dokunmasa da açılışta 18 yazıyordu: seçildi işareti
   olmayan 18 seçim sayılmaz, ekrana göre başlanır. Başka her değer geçerlidir. */
var YAZI_EN_AZ = 12, YAZI_EN_COK = 48;
function yaziBoyuOku() {
  var v = NaN, secildi = null;
  try {
    v = parseInt(localStorage.getItem('repertuar.yaziBoyu'), 10);
    secildi = localStorage.getItem('repertuar.yaziSecildi');
  } catch (h) {}
  if (Number.isInteger(v) && (v !== 18 || secildi)) return Math.min(YAZI_EN_COK, Math.max(YAZI_EN_AZ, v));
  return Math.min(window.innerWidth, window.innerHeight) >= 600 ? 28 : 22;
}
var yaziBoyu = yaziBoyuOku();

function yaziBoyuUygula(boy) {
  document.documentElement.style.setProperty('--sarki-boy', boy + 'px');
  $('yaziDeger').textContent = String(boy);
}
function yaziBoyuDegistir(fark) {
  yaziBoyu = Math.min(YAZI_EN_COK, Math.max(YAZI_EN_AZ, yaziBoyu + fark));
  yeriKoru(function () { yaziBoyuUygula(yaziBoyu); });
  try { localStorage.setItem('repertuar.yaziBoyu', String(yaziBoyu)); localStorage.setItem('repertuar.yaziSecildi', '1'); } catch (h) {}
}

function ayarPaneli(acik) {
  $('ayarPanel').hidden = !acik;
  $('ayarAc').setAttribute('aria-expanded', String(acik));
}

/* ---------- bağlama ---------- */

function baglantilariKur() {
  function tik(id, is) { $(id).addEventListener('click', is); }

  $('arama').addEventListener('input', listeCiz);
  $('arama').addEventListener('focus', function () { if (!etiketAcik) { etiketAcik = true; etiketSeridiCiz(); } });
  // Etiketler yalnız ararken açık: başka yere dokununca ya da Esc ile kapanır
  function etiketKapat() { if (etiketAcik) { etiketAcik = false; etiketSeridiCiz(); } }
  document.addEventListener('click', function (o) { if (o.target !== $('arama') && o.target.isConnected && !$('etiketler').contains(o.target)) etiketKapat(); });
  $('arama').addEventListener('keydown', function (o) { if (o.key === 'Escape') { etiketKapat(); this.blur(); } });
  tik('etiketler', function (o) { var b = o.target.closest('button'); if (b) etiketSec(b.getAttribute('data-etiket')); });
  tik('liste', function (o) {
    var b = o.target.closest('button');
    if (!b) return;
    if (b.dataset.id) { calanSet = null; sarkiAc(b.dataset.id); }
    else if (b.dataset.is === 'yedek') yedekAc();
    else { $('arama').value = ''; seciliEtiketler = []; etiketSeridiCiz(); listeCiz(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('.geri'), function (b) { b.addEventListener('click', geriDugmesi); });
  tik('duzenle', function () { duzenAc(secili); });
  tik('yeni', function () { duzenAc(yeniSarki()); });

  tik('tonAsagi', function () { adim--; sarkiCiz(); });
  tik('tonYukari', function () { adim++; sarkiCiz(); });
  tik('tonSifir', function () { adim = 0; sarkiCiz(); });
  tik('kapoAzalt', function () { if (kapo > 0) { kapo--; sarkiCiz(); } });
  tik('kapoArtir', function () { if (kapo < 12) { kapo++; sarkiCiz(); } });
  tik('yazimTutulan', function () { istenenYazim = 'tutulan'; sarkiCiz(); });
  tik('yazimDuyulan', function () { istenenYazim = 'duyulan'; sarkiCiz(); });
  tik('yazimIkili', function () { ikiliAcik = !ikiliAcik; sarkiCiz(); });
  tik('yaziBuyut', function () { yaziBoyuDegistir(2); });
  tik('yaziKucult', function () { yaziBoyuDegistir(-2); });
  tik('kaydirma', kaydirmaCevir);
  tik('hizAzalt', function () { hizAyarla(Number($('hiz').value) - 1); });
  tik('hizArtir', function () { hizAyarla(Number($('hiz').value) + 1); });
  $('hiz').addEventListener('input', function () { hizAyarla(Number($('hiz').value)); });
  tik('ayarAc', function () { ayarPaneli($('ayarPanel').hidden); });
  kaydirmaDinle();

  tik('dKaydet', duzenKaydet);
  tik('dVazgec', geriDugmesi);
  tik('dSil', duzenSil);
  document.querySelector('.ekler').addEventListener('click', function (o) {
    var k = o.target.closest('button');
    if (k) parcaEkle(k.getAttribute('data-ek'));
  });

  tik('menuAc', function () { $('menu').showModal(); });
  tik('menuKapat', function () { $('menu').close(); });
  tik('menu', function (o) {
    if (o.target === $('menu')) $('menu').close();            // dışına dokununca kapanır
    var g = o.target.getAttribute('data-gorunum');
    if (!g) return;
    try { if (g === 'cihaz') localStorage.removeItem('repertuar.gorunum'); else localStorage.setItem('repertuar.gorunum', g); } catch (h) {}
    gorunumUygula(g);
  });
  tik('bilgi', function () { $('menu').close(); ekranGoster('bilgi'); });
  tik('yedek', function () { $('menu').close(); yedekAc(); });

  tik('yDisaMetin', function () { dosyayaVer('.txt', 'text/plain', disaAktarMetin(sarkilar)); });
  tik('yDisaJson', function () { dosyayaVer('.json', 'application/json', disaAktarJson(sarkilar, DEPO.setleriOku().setler)); });
  tik('yIceAl', function () { iceAl($('yMetin').value); });
  $('yDosya').addEventListener('change', function (o) {
    var d = o.target.files && o.target.files[0];
    if (!d) return;
    var okuyucu = new FileReader();
    okuyucu.onload = function () { iceAl(String(okuyucu.result)); $('yDosya').value = ''; };
    okuyucu.onerror = function () { bildir('Dosya okunamadı.'); };
    okuyucu.readAsText(d, 'utf-8');
  });

  tik('setlerAc', function () { setleriCiz(); ekranGoster('setler'); });
  $('sYeniForm').addEventListener('submit', function (o) {
    o.preventDefault();
    var ad = $('sYeniAd').value.trim();
    if (!ad) { bildir('Önce sete bir ad yaz.'); $('sYeniAd').focus(); return; }
    var st = yeniSet({ ad: ad }), sonuc = DEPO.setKaydet(st);
    if (!sonuc.tamam) { bildir('Kaydedilemedi: ' + sonuc.sebep); return; }
    $('sYeniAd').value = '';
    yukle(); setleriCiz(); setAc(st);
  });
  tik('setListesi', function (o) {
    var b = o.target.closest('button');
    if (!b) return;
    if (b.dataset.cal) setiCal(setBul(b.dataset.cal)); else setAc(setBul(b.dataset.set));
  });
  tik('setIcerik', setIcerikTikla);
  tik('sEklenecek', setIcerikTikla);
  $('sAra').addEventListener('input', setIcerikCiz);
  tik('sKaydet', function () { if (setiKaydet()) { ekranGoster('setler'); bildir('Set kaydedildi'); } });
  tik('sCal', setCal);
  tik('sSil', function () {
    if (!confirm('“' + acikSet.ad + '” seti silinsin mi? Şarkılar silinmez.')) return;
    DEPO.setSil(acikSet.id);
    yukle(); setleriCiz();
    ekranGoster('setler');
  });
  tik('setOnceki', function () { setteGit(-1); });
  tik('setSonraki', function () { setteGit(1); });
  tik('sonrakiBuyuk', function () { setteGit(1); });
  tik('setCik', function () { calanSet = null; setSeridiCiz(); });

  tik('yazdir', function () {
    baskiyaHazirla();
    window.print();
    setTimeout(baskidanDon, 1000);       // 'afterprint' gelmezse ekran geri dönsün
  });
  tik('mCal', function () {
    if (METRONOM.calisiyorMu()) { METRONOM.dur(); metronomCiz(); return; }
    METRONOM.ayarla(metronomBpm, parseInt($('mOlcu').value, 10));
    var s = METRONOM.basla();
    if (!s.tamam) { $('mNot').textContent = s.sebep; return; }
    metronomCiz();
  });
  tik('mAzalt', function () { metronomBpm = Math.max(40, metronomBpm - 4); metronomAyarla(); });
  tik('mArtir', function () { metronomBpm = Math.min(240, metronomBpm + 4); metronomAyarla(); });
  $('mOlcu').addEventListener('change', metronomAyarla);

  /* Tanıtım videosu: yalnız dokununca istenir, sessiz. */
  tik('tanitimKutu', function () {
    var d = $('tanitimKutu'), k = document.createElement('div'), v = document.createElement('video');
    k.className = 'tanitim-kutu'; v.muted = true; v.controls = true; v.preload = 'none';
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-label', 'Tanıtım videosu: şarkı listesi açılır, ton değişince akorlar yenilenir, sözler kendi kayar.');
    v.poster = '/tanitim/repertuar-kapak.webp'; v.src = '/tanitim/repertuar.mp4';
    v.onended = function () { k.replaceWith(d); d.focus({ preventScroll: true }); };
    k.appendChild(v); d.replaceWith(k); v.focus({ preventScroll: true });
    var o = v.play(); if (o && o.catch) o.catch(function () {});
  });

  if (KOYU.addEventListener) KOYU.addEventListener('change', function () { gorunumUygula(gorunumOku()); });
  if (GENIS.addEventListener) GENIS.addEventListener('change', function () { ilkSarki(); ustRengi(); });
}

function yedekAc() {
  $('yRapor').innerHTML = ''; $('yMetin').value = '';
  ekranGoster('yedek');
}

/* Bilgisayarda şarkı bölmesi boş durmaz: ilk şarkı görünür. */
/* Şemalar bilgisayarda sağda, hep göz önünde; telefonda ve kâğıtta sözün altında. */
function semaYeri(baskida) {
  $(GENIS.matches && !baskida ? 'ayarPanel' : 'sarkiKap').appendChild($('akorlar'));
}
function ilkSarki() {
  semaYeri();
  if (GENIS.matches && suankiEkran === 'liste' && sarkilar.length) sarkiAc((secili || sarkilar[0]).id, true);
}

/* ---------- açılış ---------- */

yaziBoyuUygula(yaziBoyu);
gorunumUygula(gorunumOku());
yukle();
baglantilariKur();
listeyiTazele();
ekranGoster('liste');
ilkSarki();
requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add('canli'); }); });

if ('serviceWorker' in navigator) {
  // Dinleyici kayıttan ÖNCE kurulur, yoksa devralma anı kaçar.
  try { new Guncelle({ sakin: true }); } catch (h) { /* parça gelmediyse uygulama yine çalışır */ }
  navigator.serviceWorker.register('sw.js')
    .catch(function () { /* çevrimdışı olmaz, uygulama yine çalışır */ });
}

/* Kurulum şeridi kendiliğinden ÇIKMAZ; listenin altında tek düğme durur. */
try {
  new Kurulum({
    anahtar: 'repertuar-kurulum-ertelendi',
    kendiliginden: false,
    kapiMetni: 'Ana ekrana ekle',
    baslik: 'Ana ekranına ekle',
    metin: 'Simgeden tek dokunuşla açılır, sahnede internetsiz de çalışır.'
  });
} catch (h) { /* parça gelmediyse uygulama yine çalışır */ }
