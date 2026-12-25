

export const KAYIT_LIG = 'dl7-lig-v1', KAYIT_DURUM = 'dl7-durum-v1';
const cevir = x => { try { return JSON.parse(x); } catch { return null; } };
export const ligGecerli = (l, ben = 'ben') => !!(l && typeof l === 'object' && Array.isArray(l.takimlar) && l.takimlar[0]?.id === ben && l.fikstur?.length);

 
export const sifirlanabilir = (host, varMi) => !!varMi && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(host || ''));

 
export function idbSakla(idb, anahtar, deger, sure = 6000) {
  return new Promise(son => {
    let bitti = false; const ver = r => { if (!bitti) { bitti = true; clearTimeout(z); son(r); } }, z = setTimeout(() => ver(false), sure);
    try {
      const a = idb.open('dl7', 1); a.onupgradeneeded = () => a.result.createObjectStore('kariyer'); a.onerror = () => ver(false);
      a.onsuccess = () => { try { const db = a.result, t = db.transaction('kariyer', 'readwrite'); t.objectStore('kariyer').put(deger, anahtar); t.onerror = t.onabort = () => { db.close(); ver(false); };
        t.oncomplete = () => { try { const o = db.transaction('kariyer', 'readonly').objectStore('kariyer').get(anahtar); o.onsuccess = () => { db.close(); ver(o.result?.lig === deger.lig); }; o.onerror = () => { db.close(); ver(false); }; } catch { ver(false); } }; } catch { ver(false); } };
    } catch { ver(false); }
  });
}

 
export async function kayitOku(depo, idb, simdi = Date.now(), ben = 'ben') {
  const al = k => { try { return depo.getItem(k); } catch { return null; } }, hamL = al(KAYIT_LIG), hamD = al(KAYIT_DURUM), l = hamL ? cevir(hamL) : null;
  if (ligGecerli(l, ben)) {
    const d = hamD ? cevir(hamD) : null, tamam = d && typeof d === 'object' && d.no === l.kurulus;
    if (!tamam && hamD) try { depo.setItem('dl7-durum-bozuk', hamD); } catch {   }
    return { lig: l, durum: tamam ? d : null, uyari: tamam ? '' : 'durum', kilit: false };
  }
  if (!hamL) return { lig: null, durum: null, uyari: '', kilit: false };
  let saklandi = idb ? await idbSakla(idb, 'bozuk-' + simdi, { lig: hamL, durum: hamD, z: simdi }) : false;
  if (!saklandi) try { depo.setItem('dl7-lig-bozuk', hamL); saklandi = depo.getItem('dl7-lig-bozuk') === hamL; } catch { saklandi = false; }
  return { lig: null, durum: null, uyari: saklandi ? 'lig' : 'kilit', kilit: !saklandi };
}

 
export const takimLigden = lig => { const b = lig.takimlar[0]; return { ad: b.ad, kisa: b.kisa, renk: [b.renk1, b.renk2] }; };
export const UYARI_METNI = {
  durum: ['Kariyerin açıldı', 'Son ayarların okunamadı; ligin, kadron ve puanların duruyor. Dizilişini bir kez gözden geçir.'],
  lig: ['Eski kariyerin okunamadı', 'Kayıt bozulmuş. Bir kopyası bu cihazda saklandı, yeni bir lig kuruldu. Kariyer dosyan varsa oradan yükleyebilirsin.'],
  kilit: ['Eski kariyerin okunamadı', 'Kopyası da saklanamadı. Eski kaydın silinmesin diye bu oyun kaydedilmiyor. Cihazda yer açıp oyunu yeniden başlat.'],
};
