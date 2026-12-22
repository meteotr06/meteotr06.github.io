/* DİSK YEDEĞİ (22 Ara 2026). Kariyer yalnız tarayıcının deposundaydı (localStorage): tarayıcı verisi silinirse ya da başka
   tarayıcıda açılırsa kariyer görünmezdi (geçmişte kayıt üç kez kayboldu; 8098 yedek kapısı yalnız ESKİ kabuğa bağlıydı).
   PC uygulaması oyunu sunarken (yayin.js DISK) kayıt değiştikçe kariyer dosyası aynı kökene gönderilir; uygulama onu
   <oyun klasörü>/yedek-kariyer/ içine yazar (son.json + seyrek anlık görüntüler). Geri yükleme: giriş ekranı (giris.js diskBak).
   Kurallar: takım kurulmadan (boş lig) gönderilmez · kariyer değişirken (UI.yazma) gönderilmez · en sık dakikada bir ·
   hata sessizdir, sonra yeniden denenir; oyunun kendisine hiçbir etkisi yoktur.
   İki pencere (22 Ara, kayit-kapisi9.js): bayat ya da kilitli pencere yedek YOLLAMAZ. Paketin başlığı (ad, sezon, hafta) o pencerenin
   bayat belleğinden gelir: diskteki yedek kartı yanlış hafta yazardı; güncel pencere kendi yedeğini zaten yollar. */
import { S, UI } from './motor.js';
import { DISK } from './yayin.js';
import { kariyerPaketi } from './giris.js';
import { kapiBayat } from './kayit-kapisi9.js';

const DURUM = 'dl7-durum-v1', EN_SIK = 60000, BAKIS = 15000;
let sonGiden = null, sonZaman = 0, gidiyor = false, hata = 0;

export async function diskYedekAl(zorla = false) {
  if (!DISK || gidiyor || !S?.takimKuruldu || UI?.yazma || kapiBayat()) return false;
  let d; try { d = localStorage.getItem(DURUM); } catch { return false; }
  if (!d || d === sonGiden) return false;
  if (!zorla && Date.now() - sonZaman < EN_SIK) return false;
  gidiyor = true;
  try {
    const p = kariyerPaketi();
    if (p.anahtar[DURUM] !== d) return false; /* okurken değişti: bir sonraki bakışta */
    const r = await fetch('/__yedek', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p), cache: 'no-store' });
    if (!r.ok) { hata++; sonZaman = Date.now(); if (r.status >= 400 && r.status < 500) sonGiden = d; /* reddedilen aynı içerik yeniden gönderilmez */ return false; }
    sonGiden = d; sonZaman = Date.now(); hata = 0; return true;
  } catch { hata++; sonZaman = Date.now(); return false; } finally { gidiyor = false; }
}

if (DISK) {
  setTimeout(() => diskYedekAl(true), 5000);
  setInterval(() => diskYedekAl(false), BAKIS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') diskYedekAl(true); });
}
window.DL_DISK = { acik: DISK, al: diskYedekAl, durum: () => ({ sonZaman, hata }) };
