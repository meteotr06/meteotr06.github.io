/* gorunum.js — bir şarkı satırının ekran karşılığı
   Ayrı dosya, çünkü bu parça SINANABİLİR olmalı: sınama sayfası bunu
   çağırıp gerçek ölçüyle bakıyor (akor hecenin üstünde mi), arayüzü
   çalıştırmak zorunda kalmadan.

   TASARIM KARARI: hizalama BOŞLUK SAYISINA dayanmaz. Akor ile ait olduğu
   hece tek bir satır içi kutuda (`.parca`) durur. Kullanıcı yazı boyunu
   büyütse de, satır sarsa da, akor hecesinden ayrılamaz — çünkü fiziksel
   olarak aynı kutunun içindedir. Boşlukla hizalanan çözümler tam burada
   sessizce kayar ve göze "duruyor gibi" görünür. */

'use strict';

function kacir(s) {
  return String(s).replace(/[&<>"']/g, function (k) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[k];
  });
}

/* Akor, yalnız kendi hecesinden sözcük sonuna kadar olan parçayla kutudadır;
   gerisi düz yazıdır. Böylece satır her boyda sözcük arasından kırılır ve
   ortasında akor değişen sözcük (`.kel`) ikiye bölünmez.
   `.sz` parçaları art arda okununca söz harfi harfine geri gelir. */
function satirHtml(blok, ikincilAkorlar) {
  var harfler = Array.from(blok.soz);
  var akorlar = blok.akorlar.map(function (a, i) { return { a: a, i: i }; })
    .sort(function (x, y) { return x.a.sutun - y.a.sutun || x.i - y.i; });
  var p = [], sozcuk = [], kutulu = false, duz = '';

  function duzBitir() {
    if (duz) (kutulu ? sozcuk : p).push('<span class="sz">' + kacir(duz) + '</span>');
    duz = '';
  }
  function sozcukBitir() {
    duzBitir();
    if (kutulu) p.push(sozcuk.length > 1 ? '<span class="kel">' + sozcuk.join('') + '</span>' : sozcuk[0]);
    sozcuk = []; kutulu = false;
  }
  function yaz(metin) {
    metin.split(/(\s+)/).forEach(function (m) {
      if (!m) return;
      if (/^\s/.test(m) && kutulu) sozcukBitir();
      duz += m;
    });
  }
  function kutu(a, sira, hece) {
    var ikincil = ikincilAkorlar && ikincilAkorlar[sira] ? ikincilAkorlar[sira].akor : null;
    var ek = ikiliAkorMetni(a.akor, ikincil).slice(a.akor.length);     // " (F#)", küçük yazılır
    if (!kutulu) {                               // sözcüğün başı düz yazıdaysa onu da yanına al
      var bas = /\S*$/.exec(duz)[0];
      duz = duz.slice(0, duz.length - bas.length);
      duzBitir(); kutulu = true; duz = bas;
    }
    duzBitir();
    sozcuk.push('<span class="parca"><span class="ak' + (a.gecerli === false
      ? ' gecersiz" title="Bu akor tanınmadı, olduğu gibi bırakıldı' : '') + '">' +
      kacir(a.akor) + (ek ? '<small>' + kacir(ek) + '</small>' : '') + '</span><span class="sz">' + kacir(hece) + '</span></span>');
  }

  yaz(harfler.slice(0, akorlar.length ? akorlar[0].a.sutun : harfler.length).join(''));
  for (var i = 0; i < akorlar.length; i++) {
    var son = (i + 1 < akorlar.length) ? akorlar[i + 1].a.sutun : harfler.length;
    var metin = harfler.slice(akorlar[i].a.sutun, son).join('');
    var hece = /^\S*/.exec(metin)[0];
    kutu(akorlar[i].a, akorlar[i].i, hece);
    yaz(metin.slice(hece.length));
  }
  sozcukBitir();
  return '<div class="satir">' + p.join('') + '</div>';
}

/* --- liste suzgecleri ---
   Etiket secilmemisse HICBIR SEY gizlenmez: bos suzgec bos liste demek degil
   (K-96). Birden fazla etiket secilince liste DARALIR (hepsini tasiyanlar). */

function etiketleSuz(sarkilar, secilenler) {
  if (!secilenler || secilenler.length === 0) return sarkilar.slice();
  return sarkilar.filter(function (s) {
    var kendi = s.etiketler || [];
    for (var i = 0; i < secilenler.length; i++) {
      if (kendi.indexOf(secilenler[i]) === -1) return false;
    }
    return true;
  });
}

function tumEtiketler(sarkilar) {
  var havuz = [];
  sarkilar.forEach(function (s) {
    (s.etiketler || []).forEach(function (e) {
      if (e && havuz.indexOf(e) === -1) havuz.push(e);
    });
  });
  return havuz.sort(function (a, b) { return a.localeCompare(b, 'tr'); });
}

/* TURKCE ARAMA KATLAMASI
   `toLocaleLowerCase('tr')` yetmez: Turkcede buyuk I'nin kucugu NOKTASIZ
   "ı"dir. Yani "IsIk" -> "ısık" olur ve kullanicinin yazdigi "isik" ile
   ESLESMEZ. Olculdu (07.09.2026): sinama tam bunu dusurdu.

   Dahasi, telefonda kimse "Işık" diye yazmaz -- "isik" yazar. O yuzden
   yalniz kucultmuyoruz, TURKCE HARFLERI DE KATLIYORUZ. Katlama ARAMAYA
   ozeldir; sarkinin kendi yazimina dokunulmaz. */
var TR_KATLAMA = {
  'İ': 'i', 'I': 'i', 'ı': 'i', 'i': 'i',
  'Ş': 's', 'ş': 's',
  'Ğ': 'g', 'ğ': 'g',
  'Ü': 'u', 'ü': 'u',
  'Ö': 'o', 'ö': 'o',
  'Ç': 'c', 'ç': 'c',
  'Â': 'a', 'â': 'a', 'Î': 'i', 'î': 'i', 'Û': 'u', 'û': 'u'
};

function turkceKatla(metin) {
  return Array.from(String(metin === null || metin === undefined ? '' : metin))
    .map(function (h) { return TR_KATLAMA[h] || h; })
    .join('')
    .toLowerCase();
}


/* Metin aramasi — ad, sanatci ve etiketlerde gecer. */
function metinleSuz(sarkilar, arama) {
  var a = turkceKatla(String(arama || '').trim());
  if (!a) return sarkilar.slice();
  return sarkilar.filter(function (s) {
    // Not da aranir: "kapo 3" diye arayip o şarkıyı bulabilmek gerek.
    var havuz = [s.ad, s.sanatci, s.notlar || '']
      .concat(s.etiketler || []).join(' ');
    havuz = turkceKatla(havuz);
    return havuz.indexOf(a) !== -1;
  });
}

/* IKILI AKOR GOSTERIMI
   Kapo takiliyken gitarist "D sekli" tutar ama "E" duyulur; klavyeci E
   gormek ister. Ayni kagitta iki beklenti catisir. OnSong'un cozumu:
   ikisini BIRDEN goster, biri parantez icinde.

   Ikisi ayni ciktiginda (kapo 0) parantez ACILMAZ -- "D (D)" gibi bir sey
   ekrani kalabaliklastirir ve hicbir sey soylemez. */
function ikiliAkorMetni(birincil, ikincil) {
  if (!birincil) return '';
  if (!ikincil || ikincil === birincil) return birincil;
  return birincil + ' (' + ikincil + ')';
}
