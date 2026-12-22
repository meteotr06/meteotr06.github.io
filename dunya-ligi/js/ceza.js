// KART CEZASI ve SAKATLIK
//
// Motor zaten sari/kirmizi kart uretiyordu ama hicbir sonucu yoktu:
// kurallar.ceza ayarlari duruyor, kimse cezali olmuyordu. Burasi o eksigi kapatir.
//
//  · Sari kart birikir; sinira gelince oyuncu BIR mac cezali olur ve sayac sifirlanir.
//  · Kirmizi kart dogrudan ceza verir (kurallar.ceza.kirmiziCezaMac kadar).
//  · Cezali oyuncu ilk 11'e yazilamaz; motor onu saha disinda tutar.

/** Lig icinde ceza defterini hazirlar. */
export function defteriHazirla(lig) {
  lig.cezaDefteri = lig.cezaDefteri || {};   // oyuncuId -> {sari, kirmizi, kalanMac, ad, takim}
  return lig.cezaDefteri;
}

/** Oyuncu su an cezali mi? */
export function cezaliMi(lig, oyuncuId) {
  // lig null/undefined gelebilir: sahayaCikabilirler(null, kadro) bu yoldan
  // patliyordu (olculdu 11 Kas 2026, 223 sinamanin dusen tekiydi).
  // Komsu kapi sakatMi(null, ...) sessizce false donuyordu — iki kapi
  // tutarsizdi. Artik ikisi de ayni davraniyor: lig yoksa ceza da yok.
  const d = ((lig && lig.cezaDefteri) || {})[oyuncuId];
  return !!(d && d.kalanMac > 0);
}

/** Bir takimin cezali oyuncularinin listesi. */
/** Denetim 16: kadrodan cikan oyuncu listede senin oyuncunmus gibi kaliyordu. Kadro biliniyorsa BUGUNKU kadro; yoksa eski kural. */
function kadrodaMi(lig, id, takimId, kayitli) {
  const t = ((lig && lig.takimlar) || []).find(x => x && x.id === takimId);
  if (t && Array.isArray(t.kadro) && t.kadro.length) return t.kadro.some(o => o && String(o.id) === String(id));
  return guncelTakim(lig, id, kayitli) === takimId;
}
export function cezalilar(lig, takimId) {
  const d = (lig && lig.cezaDefteri) || {};
  return Object.keys(d)
    .filter(id => d[id].kalanMac > 0 && kadrodaMi(lig, id, takimId, d[id].takim))
    .map(id => Object.assign({ id }, d[id]));
}

/**
 * Hafta oynandiktan SONRA calisir.
 *  1. O hafta sahada olup cezali olmayanlarin ceza sayaci bir azalir.
 *  2. Maclardaki kartlar deftere islenir, sinir dolunca ceza verilir.
 * @returns {Array} yeni cezalilar — ekranda gosterilmek uzere
 */
export function haftayiIsle(lig, kurallar, haftaSonuclari) {
  const defter = defteriHazirla(lig);
  const k = kurallar.ceza || { sariKartSinir: 4, kirmiziCezaMac: 1 };
  const yeni = [];

  // 1) cezalar bir mac azalir — AMA YALNIZ TAKIMI O HAFTA OYNADIYSA.
  //
  // NE YANLISTI (olculdu 12 Kas 2026): burada butun defter kosulsuz
  // azaltiliyordu. Tek sayida takim varsa her hafta bir takim BAY gecer,
  // yani o hafta hic mac oynamaz. Cezali oyuncunun sayaci yine de
  // dusuyordu: ceza, takimin oynamadigi haftada "cekilmis" sayiliyordu.
  // Somut sonuc: `kirmiziCezaMac = 1` iken kirmizi kart goren oyuncu,
  // takimi ertesi hafta BAY gecerse HIC MAC KACIRMIYORDU. Ceza vardi,
  // bedeli yoktu — ekranda "ceza 1 mac" yaziyor, oyuncu hicbir maci
  // kacirmiyor (K-22).
  // Islevin kendi yorumu zaten "O hafta SAHADA OLUP..." diyordu; kod
  // yorumu tutmuyordu.
  const oynayanTakim = new Set();
  for (const mac of (haftaSonuclari || [])) {
    if (mac && mac.ev) oynayanTakim.add(mac.ev);
    if (mac && mac.dep) oynayanTakim.add(mac.dep);
  }
  for (const id of Object.keys(defter)) {
    if (!(defter[id].kalanMac > 0)) continue;
    // Takimi bilinmeyen eski kayitlarda eski davranis korunur; yoksa
    // ceza sonsuza kadar donar, bu daha kotu olurdu.
    const takim = guncelTakim(lig, id, defter[id].takim);
    if (takim) defter[id].takim = takim;
    if (takim && !oynayanTakim.has(takim)) continue;   // BAY: ceza erimez
    defter[id].kalanMac--;
  }

  // 2) bu haftanin kartlari
  for (const mac of (haftaSonuclari || [])) {
    for (const o of (mac.olaylar || [])) {
      if (o.tur !== 'sari' && o.tur !== 'kirmizi') continue;
      if (!o.oyuncuId) continue;
      const kayit = defter[o.oyuncuId] = defter[o.oyuncuId]
        || { sari: 0, kirmizi: 0, kalanMac: 0, ad: o.oyuncu, takim: o.takim };
      kayit.ad = o.oyuncu;
      kayit.takim = o.takim;

      if (o.tur === 'kirmizi') {
        kayit.kirmizi++;
        kayit.kalanMac += Math.max(1, Number(k.kirmiziCezaMac) || 1);
        yeni.push({ id: o.oyuncuId, ad: o.oyuncu, takim: o.takim,
          sebep: 'kırmızı kart', mac: kayit.kalanMac });
      } else {
        kayit.sari++;
        const sinir = Math.max(1, Number(k.sariKartSinir) || 4);
        if (kayit.sari >= sinir) {
          kayit.sari = 0;
          kayit.kalanMac += 1;
          yeni.push({ id: o.oyuncuId, ad: o.oyuncu, takim: o.takim,
            sebep: sinir + '. sarı kart', mac: kayit.kalanMac });
        }
      }
    }
  }
  return yeni;
}

/* Ö-45c (24 Kas): sari kart birikimi sezon basinda sifirlanir (kalan mac cezasi TASINIR). Eskiden sayac yeni sezona geciyor,
   ilk sarida ceza cikiyordu; kart dokumu gecen sezonun kartlarini bu sezonmus gibi gosteriyordu. */
export function sezonuSifirla(lig) {
  const dft = (lig && lig.cezaDefteri) || {};
  let n = 0;
  for (const id of Object.keys(dft)) {
    if (dft[id].sari || dft[id].kirmizi) n++;
    dft[id].sari = 0; dft[id].kirmizi = 0;
    if (!(dft[id].kalanMac > 0)) delete dft[id];
  }
  return n;
}

/* Ö-45j: oyuncunun BUGUNKU takimi (transfer sonrasi defterdeki takim eskiyordu: BAY erimesi ve liste yanlis takima bakiyordu). */
function guncelTakim(lig, id, yedek) {
  for (const t of (lig && lig.takimlar) || []) if ((t.kadro || []).some(o => o && o.id === id)) return t.id;
  return yedek;
}

/** Cezali oyuncular sahaya cikamaz — kadroyu suzer. */
export function oynayabilirler(lig, kadro) {
  if (!lig || !lig.cezaDefteri) return kadro;
  return kadro.filter(o => !cezaliMi(lig, o.id));
}

/** Takimin kart dokumu — ekranda gostermek icin. */
export function kartDokumu(lig, takimId) {
  const d = lig.cezaDefteri || {};
  return Object.keys(d)
    .filter(id => kadrodaMi(lig, id, takimId, d[id].takim) && (d[id].sari || d[id].kirmizi || d[id].kalanMac))
    .map(id => Object.assign({ id }, d[id]))
    .sort((a, b) => (b.kalanMac - a.kalanMac) || (b.sari - a.sari));
}
