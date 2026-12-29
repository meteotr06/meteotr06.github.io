/* sw.js — çevrimdışı çalışma (sahnede internet yoktur)

   DAMGA ŞART: bu numara değişmezse, düzelttiğin dosya kullanıcıya ESKİ hâliyle
   gider. Bu ekip bu tuzağa bir günde üç kez düştü. Herhangi bir dosyayı
   değiştirdiğinde AŞAĞIDAKİ SÜRÜMÜ DE ARTIR. */

var SURUM = 'repertuar-v27';

/* ONEK, SURUM'den TURETILIYOR, elle yazilmiyor: elle yazilsaydi surum adi
   degistiginde onek geride kalir ve temizlik SESSIZCE hicbir seyi silmez
   olurdu -- eski onbellekler birikirdi. */
var ONEK = SURUM.replace(/v\d+$/, '');

var DOSYALAR = [
  './',
  './index.html',
  './stil.css',
  './akor.js',
  './sarki.js',
  './depo.js',
  './sema.js',
  './kaydirma.js',
  './gorunum.js',
  './aktarim.js',
  './metronom.js',
  './gezinme.js',
  './baslangic-paketi.js',
  './ornek-repertuar.js',
  './guncelle.js',
  './kurulum.js',
  './arayuz.js',
  './gizlilik.html',
  './manifest.json',
  './simge.svg',
  './ikon-192.png',
  './ikon-512.png',
  './ikon-maskeli.png'
];

/* Kurulumda dosyalar TARAYICI ONBELLEGINDEN degil, agdan taze cekilir.
   NIYE: `cache.addAll()` varsayilan olarak tarayicinin HTTP onbellegini
   kullanir. Yeni damgayla kurulan servis calisani, ESKI dosyayi onbellegine
   gomer ve duzeltme kullaniciya hic ulasmaz. Bu tuzak burada bizzat yasandi:
   diskte dogru olan `sarki.js`, uygulamada eski haliyle kosuyordu.
   `cache: 'reload'` bunu keser. */
self.addEventListener('install', function (o) {
  o.waitUntil(
    caches.open(SURUM).then(function (k) {
      return Promise.all(DOSYALAR.map(function (d) {
        return fetch(new Request(d, { cache: 'reload' })).then(function (cevap) {
          if (!cevap || cevap.status !== 200) throw new Error('indirilemedi: ' + d);
          return k.put(d, cevap);
        });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (o) {
  o.waitUntil(
    caches.keys().then(function (adlar) {
      /* YALNIZ KENDI KOVALARIMIZ. Onceden `ad !== SURUM` deniyordu ve
         `caches` KOKEN genelindedir, klasore ozel degil: meteotr06.github.io
         uzerinde portal, hesap, kahve, muhasebe, arsa, kur-pusulasi da var.
         Bu yuzden Repertuar her surum degisiminde KARDES UYGULAMALARIN
         cevrimdisi onbellegini siliyordu. Hicbir hata gorunmez; kullanici
         sonra Hava Durumu'nu internetsiz acar ve calismaz. Sekiz uygulamada
         kapatilan sinif (02 ve hesap boyle yapiyor), 13 atlanmis. */
      return Promise.all(adlar
        .filter(function (ad) { return ad !== SURUM && ad.indexOf(ONEK) === 0; })
        .map(function (ad) { return caches.delete(ad); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* Önbellekten ver, ARKADA tazele (stale-while-revalidate).
   Neden: sadece "önbellekten ver" dersek, damgayı artırmayı unuttuğumuz gün
   kullanıcı düzelttiğimiz dosyayı ESKİ hâliyle görür ve bunu kimse fark etmez.
   Böyle yapınca sayfa anında açılır (çevrimdışı da çalışır) ve dosya bir
   sonraki açılışta kendiliğinden düzelir. Damga yine de artırılır — bu ikinci
   emniyet kemeri, birincisinin yerine geçmez. */
/* Sadece uygulamanin kendi dosyalari onbellege girer.
   NIYE: bu liste disindaki her seyi de onbellege alan ilk surum, sinama
   sayfasinin betiklerini de tutuyordu ve olcum IKI KEZ bayat dosyayla
   yapildi -- duzeltilmis kod "hala bozuk" gorundu. Olcum aracini kirleten
   onbellek, olcumu yalanci yapar (K-95 ile ayni sebep). */
var KAPSAM = DOSYALAR.map(function (d) { return new URL(d, self.location).href; });

self.addEventListener('fetch', function (o) {
  if (o.request.method !== 'GET') return;
  if (new URL(o.request.url).origin !== self.location.origin) return;

  var istek = new URL(o.request.url);

  // OLCUM KAPISI: `?olcum=1` tasiyan hicbir istek onbellege ugramaz.
  // Sinama sayfasi butun betikleri boyle cagirir. Sebep: bu onbellek
  // olcumu DORT kez yanilttti -- duzeltilmis dosya eski haliyle geldi ve
  // sinama "hala bozuk" gosterdi. Olcum her zaman diskten okumali.
  if (istek.searchParams.has('olcum')) return;
  // Gezinme istekleri icin de AYNI kural: kapsam disi sayfa onbellege girmez.
  // Bu istisna aciktiyken sinama.html'in kendisi bayat sunuldu ve olcum
  // ucuncu kez yalan soyledi. Uygulamanin cevrimdisi acilisi zaten '/' ve
  // '/index.html' kapsamda oldugu icin calisiyor.
  if (KAPSAM.indexOf(istek.origin + istek.pathname) === -1) return;

  o.respondWith(
    caches.open(SURUM).then(function (k) {
      return k.match(o.request).then(function (bulunan) {
        var agdan = fetch(o.request).then(function (cevap) {
          if (cevap && cevap.status === 200 && cevap.type === 'basic') {
            k.put(o.request, cevap.clone());
          }
          return cevap;
        }).catch(function () {
          return bulunan || k.match('./index.html');
        });
        return bulunan || agdan;
      });
    })
  );
});
