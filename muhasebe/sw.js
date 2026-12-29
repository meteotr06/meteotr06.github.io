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

/* Muhasebe mobil — çevrimdışı katmanı.

   ESKİ HÂLİ NEDEN DEĞİŞTİ (26 Ağustos 2026, ölçülerek):
   Eski sürüm HER İSTEĞİ önce önbellekten veriyordu ("cache-first") ve
   arkadan tazelemiyordu. Bu uygulamanın tamamı tek bir index.html
   olduğu için sonucu şuydu: index.html bir kez önbelleğe girdikten sonra,
   bir hatayı düzeltip yayınlasak bile kullanıcı ESKİ SÜRÜMDE kalıyordu.
   Yani "düzelttik" dediğimiz şey kullanıcıya hiç ulaşmıyordu.

   Ayrıca üç sessiz tuzağı vardı:
     1) Dış alan adlarına giden istekleri de yakalıyordu.
     2) Çevrimdışıyken HER isteğe index.html döndürüyordu — bir .png ya da
        .json isteğine HTML dönmesi sayfayı komple bozar.
     3) Ağdan gelen cevapları önbelleğe hiç yazmıyordu; yalnızca kurulumda
        listelenen 4 dosya vardı, gizlilik.html çevrimdışı hiç açılmıyordu.

   Yeni kurallar (09 Hesap Araçları'nın sınanmış sw.js'i ile aynı):
     1) Sadece kendi alan adımız, sadece GET.
     2) Sayfa (HTML) isteğinde ÖNCE AĞ — düzeltme aynı gün ulaşsın.
     3) Diğer varlıklarda önbellekten ver, ARKADAN tazele.
     4) Yedek sayfa yalnızca gerçek sayfa (navigate) isteğine döner.
*/

const SURUM = "muhasebe-v21";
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
const DOSYALAR = [
  "./",
  "index.html",
  "gizlilik.html",
  "kurulum.js",
  "guncelle.js",
  "manifest.json",
  "simge-192.png",
  "simge-512.png",
  "simge-maskeli-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(SURUM)
      // Tek bir dosya inmezse kurulum komple çökmesin diye tek tek ekliyoruz.
      .then((c) => Promise.all(DOSYALAR.map((u) => tazeAl(c, u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter(k => k !== SURUM && k.startsWith(ONEK)).map((k) => caches.delete(k))))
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

self.addEventListener("fetch", (e) => {
  const istek = e.request;

  // KURAL 1: yalnızca kendi alan adımız, yalnızca GET
  if (istek.method !== "GET") return;
  let url;
  try { url = new URL(istek.url); } catch (h) { return; }
  if (url.origin !== self.location.origin) return;

  const sayfaMi = istek.mode === "navigate" ||
                  (istek.headers.get("accept") || "").indexOf("text/html") >= 0;

  /* SAYFA ANAHTARINDAN SORGUYU DUS.
     Ölçüldü (03.09.2026, canlı): sayfa TAM ADRESLE anahtarlanıyordu.
     Üç farklı sorguyla girildi --
       /muhasebe/?utm_source=whatsapp
       /muhasebe/?kampanya=eylul
       /muhasebe/?x=3
     -- ve önbellek 8 girdiden 11'e çıktı: 8 eşsiz yol, 11 kopya.
     Her biri sayfanın TAM kopyası (52 KB) ve KALICI.

     Kritik olan şu: bu bağlantıları uygulama üretmiyor. WhatsApp,
     Facebook ve reklam araçları paylaşılan adrese kendileri
     `?fbclid=`, `?utm_source=` ekler. Yani uygulamada paylaşım
     özelliği olmasa bile büyüme yaşanır -- paylaşılması yeter.

     Telefonda kota dolunca tarayıcı önbelleğe yazmayı reddeder ve
     ÇEVRİMDIŞI KATMAN SESSİZCE ÖLÜR; ekranda hiçbir şey değişmez.

     VARLIKTA AYNISI YAPILMAZ: `?v=NN` damgası sürümlemenin kendisidir,
     düşürülseydi eski ve yeni dosya aynı anahtara yazılırdı. */
  const sayfaAnahtari = (istek) => {
    const u = new URL(istek.url);
    u.search = "";
    return u.href;
  };

  if (sayfaMi) {
    // KURAL 2: sayfada önce ağ. Düzeltme yayınlandığı gün görünsün.
    e.respondWith(gecikirse(e,
      fetch(istek)
        .then((cevap) => {
          if (cevap && cevap.ok) {
            const kopya = cevap.clone();
            caches.open(SURUM).then((c) => c.put(sayfaAnahtari(istek), kopya))
              .catch(() => {});
          }
          return cevap;
        })
        .catch(() => caches.match(sayfaAnahtari(istek)).then((bulunan) => {
          if (bulunan) return bulunan;
          // KURAL 4: yedek sayfa yalnızca gerçek sayfa isteğine
          if (istek.mode === "navigate") return caches.match("index.html");
          return new Response("", { status: 504, statusText: "Baglanti yok" });
        })),
      () => caches.match(sayfaAnahtari(istek)).then((b) => b || (istek.mode === "navigate" ? caches.match("index.html") : undefined))
    ));
    return;
  }

  // KURAL 3: görsel / manifest: önce önbellek (hızlı açılsın), arkadan tazele
  e.respondWith(
    caches.match(istek).then((bulunan) => {
      const agdan = fetch(istek).then((cevap) => {
        if (cevap && cevap.ok) {
          const kopya = cevap.clone();
          caches.open(SURUM).then((c) => c.put(istek, kopya)).catch(() => {});
        }
        return cevap;
      }).catch(() => bulunan);
      return bulunan || agdan;
    })
  );
});
