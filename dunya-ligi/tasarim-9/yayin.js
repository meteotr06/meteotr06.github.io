/* YAYIN KİPİ (22 Ara 2026). Oyun yerel adres dışında (telefon yayını, meteotr06.github.io) açıldığında:
   gerçek oyuncu portresi, gerçek kulüp logosu ve Transfermarkt türevi ek veri (kartın "Gerçek dünyada" bölümü, kariyer toplamları)
   GÖSTERİLMEZ ve İSTENMEZ — üçüncü taraf sunucuya tek istek gitmez (kişilik hakkı / FSEK 86; kullanıcı kararı: bunlar yalnız yerel).
   Kural js/veri.js yayinKipiMi ile AYNI (o modül burada ayrı örnek olarak yüklenmesin diye kopya; ikisinin uyuşması yayın sınamasında ölçülür). */
export const yayinKipiMi = host => !/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(String(host == null ? '' : host));
export const YAYIN = (() => { try { return yayinKipiMi(location.hostname); } catch { return false; } })();
/* DİSK YEDEĞİ (22 Ara): oyunu PC uygulaması (masaustu/dunya_ligi.py) sunuyorsa her yanıtta "Server-Timing: dlsunucu" gelir.
   Yalnız o zaman kariyer diske de yazılır (disk-yedek.js). Telefonda (yayın) ve ölçüm sunucularında bu başlık yok: hiçbir istek gitmez. */
export const DISK = (() => { if (YAYIN) return false; try { return !!performance.getEntriesByType('navigation')[0]?.serverTiming?.some(t => t.name === 'dlsunucu'); } catch { return false; } })();
