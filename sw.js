/* TAZE AL -- `cache.add`/`addAll` KULLANMA.
   Istek TARAYICININ HTTP onbelleginden karsilanabilir; yeni damgayla
   kurulan isci ESKI index.html'i gomer, o index eski `?v=` adreslerini
   ister ve kullanici surum artsa da ESKI kodu calistirir. Damga
   denetleyicileri bunu goremez: kaynagin tutarliligina bakarlar,
   iscinin ne gomdugune degil.
   Arsa oturumu buldu (08.09.2026). `{cache:"reload"}` HTTP onbellegini
   atlar; `c.ok` denetimi 404 govdesinin gomulmesini engeller -- `add`
   bunu kendisi yapar, `put` yapmaz.
   ATAR (throw): boylece eski `add` davranisi korunur -- cagri
   yerlerindeki `.catch(...)` ve `try/catch` oldugu gibi calisir. */
const tazeAl = async (k, u) => {
    const c = await fetch(u, { cache: "reload" });
    if (!c || !c.ok) throw new Error("alinamadi: " + u);
    await k.put(u, c);
};

/* 🏠 PORTAL — SERVİS İŞÇİSİ (ana sayfa)
   ==================================================================
   BU DOSYA ALT UYGULAMALARA KARIŞMAZ. En önemli tasarım kararı bu.

   Kökte kayıtlı bir servis işçisinin kapsamı `/` olur ve teoride bütün
   siteyi kapsar. Ama alt uygulamaların kendi işçileri daha DAR kapsamda
   (`/arsa/`, `/hesap/`, `/mobil/` …) ve tarayıcı bir sayfayı, kapsamı
   EN UZUN eşleşen işçiye verir. Yani `/arsa/` sayfasını `/arsa/sw.js`
   yönetir, bu dosya değil.

   Yine de garantiye alıyoruz: bu işçi, yolu bir alt uygulama klasörüyle
   başlayan hiçbir isteğe DOKUNMAZ. Kapsam kuralına güvenip geçmek
   yerine açıkça reddediyoruz — çünkü yedi uygulamanın çevrimdışı
   davranışını bozmak, portalın çevrimdışı çalışmasından çok daha
   pahalıdır.

   Diğer kurallar kardeş uygulamalardan alındı (K-69):
     · yalnız kendi origin, yalnız GET
     · başarısız isteğe index.html DÖNMEZ (yalnız sayfa gezintisinde)
     · hata cevabı (404/500) önbelleğe ALINMAZ
     · damga TEK yerden türetilir
   ================================================================== */

const SURUM = 'portal-v37';
/* ONBELLEK ADI ONEKI -- YALNIZ KENDI ONBELLEKLERIMIZI SILIYORUZ.

   `caches` (CacheStorage) KOKEN basinadir, kapsam basina DEGIL.
   meteotr06.github.io uzerindeki dokuz uygulama ayni onbellek
   listesini paylasir.

   Buradaki temizlik eskiden "adi SURUM olmayan her onbellegi sil"
   diyordu -- yani BUTUN KARDES UYGULAMALARIN onbellegini siliyordu:
   portal, Hesap Araclari, Muhasebe, Kur Pusulasi, Planlayici, Arsa,
   RoastMate, Hava Durumu, Goz Molasi.

   Kullanicinin gordugu sey: ucakta kurulu bir kardes uygulamayi
   aciyor, BOS SAYFA geliyor. Simetrik olduğu icin ailenin cevrimdisi
   vaadi topluca cokuyordu. Hicbir hata mesaji yok; cevrimiciyken her
   sey kusursuz calistigi icin sebep bulunamiyor.

   Sinifi 05 Goz Molasi oturumu buldu ve olctu (`hesap-v95` ile
   `portal-v8` onbellekleri kuruldu; ONCE ikisi de siliniyordu, SONRA
   ikisi de duruyor). Buraya tasindi (K-69).

   ONEK SABITTEN TURETILIR ki ikisi ayrisamasin. Elle yazilsaydi,
   surum adi degistiginde onek geride kalir ve temizlik SESSIZCE
   hicbir seyi silmez olurdu -- eski onbellekler birikirdi. */
const ONEK = SURUM.replace(/v\d+$/, '');

/* Alt uygulama klasörleri — bu yollara BAŞLAYAN hiçbir isteğe karışılmaz.
   Yeni uygulama eklenince buraya da eklenmeli; unutulursa portal onun
   isteklerine karışmaya başlar. */
const ALT_UYGULAMALAR = [
    '/arsa/', '/hesap/', '/kur-pusulasi/', '/muhasebe/',
    '/mobil/', '/planlayici/', '/goz-molasi/', '/kahve/',
    /* 22.12.2026: ikisi listede yoktu. /dunya-ligi/ kok sayfasi kendi iscisinin
       kapsami (/dunya-ligi/tasarim-9/) DISINDA kaldigi icin her ziyarette bu isci
       onu '/index.html' anahtarina yazip portalin cevrimdisi sayfasini ezecekti. */
    '/repertuar/', '/dunya-ligi/', '/kelime-avi/',
    /* '/oyunlar/' 29.12.2026'da asagidaki OYUNLAR kuralina tasindi. */
    /* 25.12.2026 */
    '/gokkubbe/',
    /* 28.12.2026: uc klasor listede yoktu. */
    '/muhittin/', '/insaat-yeni/', '/fifty-words/', '/video/'
];

/* PORTALIN ODUNC ALDIGI VARLIKLAR.
   Portal kendi stilini ve betiklerini /hesap/ altindan aliyor. Bunlar
   alt uygulamanin SAYFALARI degil; portalin kendi govdesi.

   Asagidaki ALT_UYGULAMALAR kurali `/hesap/` ile baslayan her istegi
   erken `return` ediyor -- dogru bir kural, alt uygulamalarin kendi
   servis calisanlarina karismamak icin. Ama bu uc dosyayi da kapsayinca
   portalin KENDI cevrimdisi vaadini kesiyordu.

   OLCULDU (04.09.2026, tarayicida, portal-v9 onbellegi):
       onbellekte : / · index.html · manifest.json · 3 ikon
       istenen    : /hesap/stil.css · /hesap/hesap.js · /hesap/sayfa.js
   Yani cevrimdisi acilan portal BICIMLENMEMIS bir baglanti listesiydi.
   Kurulabilir bir uygulama olarak cevrimdisi calismayi vaat ediyordu.

   DAMGA, hesap'in SURUM'uyle ELLE eslesmek zorunda ve kayabilir --
   bugun v93/v42 ile isteniyordu, hesap v96'daydi. Onbellek anahtari
   TAM URL oldugu icin (bu sw `ignoreSearch` kullanmiyor) kaymis damga
   sessizce ISKALAR. Bu yuzden esitligi `ON-ONBELLEK-EKSIGI.py`
   denetliyor; elle hatirlanacak bir kural degil. */
const HESAP_DAMGA = '?v=115';
const ODUNC = [
    '/hesap/stil.css' + HESAP_DAMGA,
    '/hesap/hesap.js' + HESAP_DAMGA,
    '/hesap/sayfa.js' + HESAP_DAMGA
];
const ODUNC_YOLLARI = ODUNC.map((u) => u.split('?')[0]);

const CEKIRDEK = [
    '/',
    '/index.html',
    '/manifest.json',
    '/portal-192.png',
    '/portal-512.png',
    '/portal-maskeli.png',
    '/vitrin/i-muhittin.svg', '/vitrin/i-video.svg', '/vitrin/i-hava.svg', '/vitrin/i-hesap.svg', '/vitrin/i-kur.svg', '/vitrin/i-planlayici.svg', '/vitrin/i-goz.svg', '/vitrin/i-muhasebe.svg', '/vitrin/i-repertuar.svg', '/vitrin/i-kahve.svg', '/vitrin/i-arsa.svg',
    /* 30.12.2026: yeni on yuz. Obur sahnelerin resimleri goruldukce saklanir. */
    '/varlik/sahne.css?v=1', '/varlik/plus-jakarta-sans-latin.woff2', '/varlik/plus-jakarta-sans-latin-ext.woff2',
    '/varlik/dunya-ligi-dik.webp', '/varlik/dunya-ligi.webp', '/varlik/soz-sandigi-dik.webp', '/varlik/gokkubbe-dik.webp', '/varlik/insaat-dik.webp',
    '/kurulum.js?v=4',
    '/guncelle.js?v=4'
].concat(ODUNC);

/* OYUNLAR SAYFASI (29.12.2026). Kendi iscisi yok; kurulu uygulamada internet
   kopukken "Oyunlar" sekmesi tarayicinin hata sayfasina dusuyordu. Yalniz sayfanin
   kendisi ve k/ altindaki gorseller saklanir. surumler.json hep agdan gelmeli
   (eski surum yazmasin), mp4 parcali istenir: ikisine DOKUNULMAZ. */
const OYUNLAR = '/oyunlar/';
CEKIRDEK.push(OYUNLAR);

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(SURUM)
            /* TEK TEK EKLENIR, `addAll` DEGIL. `addAll` hep-ya-hictir:
               listedeki tek bir dosya inmezse HICBIRI onbellege girmez
               ve cevrimdisi katman komple duser -- ustelik cevrimiciyken
               hicbir belirti vermez. Odunc varliklar BASKA bir klasorden
               geldigi ve damgalari kayabilecegi icin bu risk simdi daha
               yuksek. (Desen 06 Planlayici'dan geldi, K-69.) */
            .then((o) => Promise.all(
                CEKIRDEK.map((u) => tazeAl(o, u).catch(() => null))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((adlar) => Promise.all(
                adlar.filter(a => a !== SURUM && a.startsWith(ONEK)).map((a) => caches.delete(a))
            ))
            .then(() => self.clients.claim())
    );
});

/* ZAYIF INTERNET (28.12.2026). Internet kopuk degil ama cevap gelmiyorsa
   sayfa SURESIZ bekliyordu: kurulu uygulama bos ekranda kaliyordu.
   Simdi 2,5 saniyede gelmezse eldeki kopya acilir; ag cevabi gelince
   onbellek arkada yine tazelenir. Elde kopya yoksa beklemeye devam. */
const BEKLEME_MS = 2500;
function gecikirse(olay, ag, yedek) {
  olay.waitUntil(ag.then(() => {}, () => {}));
  return new Promise((ver, hata) => {
    const z = setTimeout(() => yedek().then((y) => { if (y) ver(y); }, () => {}), BEKLEME_MS);
    ag.then((y) => { clearTimeout(z); ver(y); }, (h) => { clearTimeout(z); hata(h); });
  });
}

self.addEventListener('fetch', (e) => {
    const istek = e.request;
    if (istek.method !== 'GET') return;

    let adres;
    try { adres = new URL(istek.url); } catch (x) { return; }
    if (adres.origin !== self.location.origin) return;

    /* ALT UYGULAMALARA DOKUNMA. Kapsam kuralı zaten koruyor ama
       açıkça reddetmek, bir gün kapsam yanlış kurulursa
       ALT_UYGULAMALAR listesindeki her uygulamanın çevrimdışı
       davranışını kurtarır. (Önce "yedi uygulama" yazıyordu; liste
       sekize çıktı, yorum geride kaldı. Yoruma SAYI yazmak, sayının
       değişeceğini unutmaktır.) */
    for (const yol of ALT_UYGULAMALAR) {
        /* PORTALIN KENDI ODUNC VARLIKLARI HARIC. Onlar alt uygulamanin
           sayfasi degil, portalin govdesi; buradan gecerlerse portal
           cevrimdisi acildiginda bicimlenmemis kalir. */
        if (adres.pathname.indexOf(yol) === 0
            && ODUNC_YOLLARI.indexOf(adres.pathname) < 0) return;
    }

    if (adres.pathname.indexOf(OYUNLAR) === 0) {
        const sayfa = adres.pathname === OYUNLAR || adres.pathname === OYUNLAR + 'index.html';
        if (istek.mode === 'navigate' && sayfa) {
            e.respondWith(gecikirse(e,
                fetch(istek).then((c) => {
                    if (c && c.ok && !c.redirected) { const kopya = c.clone(); caches.open(SURUM).then((o) => o.put(OYUNLAR, kopya)); }
                    return c;
                }).catch(() => caches.match(OYUNLAR).then((y) => y || Response.error())),
                () => caches.match(OYUNLAR)));
            return;
        }
        if (adres.pathname.indexOf(OYUNLAR + 'k/') !== 0) return;
    }

    if (istek.mode === 'navigate') {
        e.respondWith(gecikirse(e,
            fetch(istek)
                .then((c) => {
                    /* YALNIZ ana sayfanin kendisi '/index.html' anahtarina yazilir.
                       Kosulsuzken, ALT_UYGULAMALAR'a eklenmesi unutulan bir
                       uygulamanin sayfasi portalin cevrimdisi sayfasini eziyordu. */
                    if (c && c.ok && !c.redirected
                        && (adres.pathname === '/' || adres.pathname === '/index.html')) {
                        const kopya = c.clone();
                        caches.open(SURUM).then((o) => o.put('/index.html', kopya));
                    }
                    return c;
                })
                .catch(() => caches.match('/index.html')),
            () => (adres.pathname === '/' || adres.pathname === '/index.html') ? caches.match('/index.html') : Promise.resolve()
        ));
        return;
    }

    e.respondWith(
        caches.match(istek).then((bulunan) => {
            if (bulunan) return bulunan;
            return fetch(istek).then((cevap) => {
                if (cevap && cevap.ok && cevap.type === 'basic') {
                    const kopya = cevap.clone();
                    caches.open(SURUM).then((o) => o.put(istek, kopya));
                }
                return cevap;
            });
        })
    );
});
