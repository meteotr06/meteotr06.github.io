 
 
 
 
 
 
 
 

 
export function defteriHazirla(lig) {
  lig.cezaDefteri = lig.cezaDefteri || {};    
  return lig.cezaDefteri;
}

 
export function cezaliMi(lig, oyuncuId) {
   
   
   
   
  const d = ((lig && lig.cezaDefteri) || {})[oyuncuId];
  return !!(d && d.kalanMac > 0);
}

 
 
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



export function haftayiIsle(lig, kurallar, haftaSonuclari) {
  const defter = defteriHazirla(lig);
  const k = kurallar.ceza || { sariKartSinir: 4, kirmiziCezaMac: 1 };
  const yeni = [];

   
   
   
   
   
   
   
   
   
   
   
   
  const oynayanTakim = new Set();
  for (const mac of (haftaSonuclari || [])) {
    if (mac && mac.ev) oynayanTakim.add(mac.ev);
    if (mac && mac.dep) oynayanTakim.add(mac.dep);
  }
  for (const id of Object.keys(defter)) {
    if (!(defter[id].kalanMac > 0)) continue;
     
     
    const takim = guncelTakim(lig, id, defter[id].takim);
    if (takim) defter[id].takim = takim;
    if (takim && !oynayanTakim.has(takim)) continue;    
    defter[id].kalanMac--;
  }

   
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

 
function guncelTakim(lig, id, yedek) {
  for (const t of (lig && lig.takimlar) || []) if ((t.kadro || []).some(o => o && o.id === id)) return t.id;
  return yedek;
}

 
export function oynayabilirler(lig, kadro) {
  if (!lig || !lig.cezaDefteri) return kadro;
  return kadro.filter(o => !cezaliMi(lig, o.id));
}

 
export function kartDokumu(lig, takimId) {
  const d = lig.cezaDefteri || {};
  return Object.keys(d)
    .filter(id => kadrodaMi(lig, id, takimId, d[id].takim) && (d[id].sari || d[id].kirmizi || d[id].kalanMac))
    .map(id => Object.assign({ id }, d[id]))
    .sort((a, b) => (b.kalanMac - a.kalanMac) || (b.sari - a.sari));
}
