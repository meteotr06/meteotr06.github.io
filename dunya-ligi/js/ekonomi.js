 
 
 
 
 
 
 
 
 
 
 
 

export const VARSAYILAN_EKONOMI = {
  acik: true,
  birim: '₺M',               
   
   
   
   
   
  

  butce: 120,
  fiyatTabanRey: 60,         
  fiyatKatPuan: 6,           
   
   
   
   
  maasOrani: 0.0145,
  maasYasliCarpan: 1.25,     
  maasGencCarpan: 0.75,      
   
   
  baslangicKasa: 15,
   
  kulupGideriOrani: 0.25,
  galibiyetGeliri: 3,
  beraberlikGeliri: 1,
  maglubiyetGeliri: 0,
  siralamaGeliri: 12,        
  transferVergisi: 0.10,     
  transferTavaniOrani: 10,   
  serbestAlisCarpan: 1.15,
  serbestSatisCarpan: 0.70,  
  bosYuvaRezervi: 1,         
   
   
   
   
   
  yayinGeliri: 'oto',
  

  yayinEsitPay: 0.37, yayinBasariPay: 0.46, yayinGecmisPay: 0.11, yayinZirvePay: 0.06,
  haftalikNetHedef: 0,         
  beraberlikVarsayimi: 0.25,   
  eksiKasaSiniri: -20,         
  

  formaPay: 0.15, formaUs: 1.3, formaYildizEsik: 78, formaYildizKat: 0.04,
  taraftarYeni: 25, taraftarUst: 95, taraftarAlt: 55, taraftarG: 1.6, taraftarB: 0.4, taraftarM: -1, taraftarSira: 0.4, taraftarDonus: 0.03,
};



function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}

 
export function fiyat(oyuncu, ek) {
  if (oyuncu && oyuncu.altyapi) return 0;    
  const e = ek || VARSAYILAN_EKONOMI;
  const r = Number(oyuncu && oyuncu.reyting) || 60;
  const taban = Number(e.fiyatTabanRey) || 60;
  const kat = Number(e.fiyatKatPuan) || 6;
  return Math.round(Math.pow(2, (r - taban) / kat) * 100) / 100;
}

 
 
export function piyasaMaasi(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  let m = fiyat(oyuncu, e) * sayi(e.maasOrani, 0.01);
  const y = Number(oyuncu && oyuncu.yas) || 25;
  if (y >= 33) m *= sayi(e.maasYasliCarpan, 1);
  else if (y <= 21) m *= sayi(e.maasGencCarpan, 1);
  return Math.round(m * 1000) / 1000;
}



export function maasZamCarpani(oyuncu) {
   
  const sz = oyuncu && oyuncu.sozlesme, zc = imzaZammi(oyuncu);
   
  if (sz && sz.imza && Number(sz.carpan) > 0) return Math.min(3, Math.max(0.5, Number(sz.carpan) * zc));
  if (sz && sz.yenilendi && Number(sz.carpan) > 0 && Number(sz.carpan) !== 1) return Math.min(3, Math.max(0.5, Number(sz.carpan)));
  return zc;
}
 
function imzaZammi(oyuncu) {
  const z = oyuncu && oyuncu.maasZammi;
  if (!z || !(Number(z.carpan) > 1)) return 1;
  if (Number(z.hafta) !== Number(oyuncu.katildigiHafta)) return 1;
  if ((z.sezon || null) !== (oyuncu.katildigiSezon || null)) return 1;
  return Math.min(3, Number(z.carpan));
}

 
export function maas(oyuncu, ek) {
  const p = piyasaMaasi(oyuncu, ek);
  const c = maasZamCarpani(oyuncu);
  return c === 1 ? p : Math.round(p * c * 1000) / 1000;
}

 
export function haftalikPiyasaMaasi(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + piyasaMaasi(o, ek), 0) * 1000) / 1000;
}

export function kadroDegeri(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + fiyat(o, ek), 0) * 100) / 100;
}

export function haftalikMaas(kadro, ek) {
  return Math.round((kadro || []).reduce((t, o) => t + maas(o, ek), 0) * 1000) / 1000;
}



export function harcanabilir(kadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  const kasa = Number(e.butce) || 0;
  const harcanan = kadroDegeri(kadro, e);
  const bosYuva = Math.max(0, (kurallar.kadro.toplam || 15) - (kadro || []).length);
  const rezerv = Math.max(0, bosYuva - 1) * (Number(e.bosYuvaRezervi) || 0);
  return Math.round((kasa - harcanan - rezerv) * 100) / 100;
}

 
export function paraYeterMi(oyuncu, kadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  if (!e.acik) return null;
  const f = fiyat(oyuncu, e);
  const kalan = harcanabilir(kadro, kurallar);
  if (f > kalan) {
    const bosYuva = Math.max(0, (kurallar.kadro.toplam || 15) - (kadro || []).length);
    const rezerv = Math.max(0, bosYuva - 1) * (Number(e.bosYuvaRezervi) || 0);
    

    return 'Para yetmiyor: fiyat ' + paraYaz(f, e)
      + ', harcanabilir ' + paraYaz(kalan, e)
      + (rezerv > 0 ? ' (boş kadro yerleri için ' + paraYaz(rezerv, e)
                      + ' ayrıldı)' : '') + '.';
  }
  return null;
}



export function dengeliYayinGeliri(kadrolar, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  if (!e.acik) return 0;
  const liste = (kadrolar || []).filter(k => k && k.length);
  if (!liste.length) return 0;
  const ortMaas = liste.reduce((s, k) => s + haftalikMaas(k, e), 0) / liste.length;
  const d = Math.max(0, Math.min(1, Number(e.beraberlikVarsayimi) || 0));
  const G = Number(e.galibiyetGeliri) || 0;
  const M = Number(e.maglubiyetGeliri) || 0;
  const B = Number(e.beraberlikGeliri) || 0;
  const macBeklentisi = (1 - d) * (G + M) / 2 + d * B;
  const hedef = Number(e.haftalikNetHedef) || 0;
  

  return Math.round((ortMaas - macBeklentisi + hedef) * 100) / 100;
}

 


export function yayinDengeRaporu(kadrolar, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  const liste = (kadrolar || []).filter(k => k && k.length);
  if (!e.acik || !liste.length) {
    return { ortMaas: 0, macBeklentisi: 0, yayin: 0, beklenenNet: 0, ligPayiMi: false };
  }
  const ortMaas = liste.reduce((s, k) => s + haftalikMaas(k, e), 0) / liste.length;
  const d = Math.max(0, Math.min(1, Number(e.beraberlikVarsayimi) || 0));
  const G = Number(e.galibiyetGeliri) || 0;
  const M = Number(e.maglubiyetGeliri) || 0;
  const B = Number(e.beraberlikGeliri) || 0;
  const macBeklentisi = (1 - d) * (G + M) / 2 + d * B;
  const yayin = dengeliYayinGeliri(kadrolar, kurallar);
  const yuvarla = x => Math.round(x * 1000) / 1000;
  return {
    ortMaas: yuvarla(ortMaas),
    macBeklentisi: yuvarla(macBeklentisi),
    yayin: yuvarla(yayin),
    beklenenNet: yuvarla(macBeklentisi + yayin - ortMaas),
    ligPayiMi: yayin < 0,
  };
}

export function yayinGeliriniAl(lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || VARSAYILAN_EKONOMI;
  if (!e.acik) return 0;
  const y = e.yayinGeliri;
  if (y !== 'oto' && y !== undefined && y !== null && y !== '') return Number(y) || 0;
  return Number((lig || {}).yayinGeliri) || 0;
}



export function yayinPaylari(haftalik, ids, siraOf, unvanOf, ek) {
  const e = ek || VARSAYILAN_EKONOMI, n = (ids || []).length, r = {};
  if (!n) return r;
  const havuz = (Number(haftalik) || 0) * n;
  const s = k => Math.max(0, Number(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k]) || 0);
  let pe = s('yayinEsitPay'), pb = s('yayinBasariPay'), pg = s('yayinGecmisPay'), pz = s('yayinZirvePay');
  const top = pe + pb + pg + pz;
  if (!(top > 0)) { pe = 1; pb = 0; pg = 0; pz = 0; } else { pe /= top; pb /= top; pg /= top; pz /= top; }
  const unvan = ids.map(id => Math.max(0, Number(unvanOf ? unvanOf(id) : 0) || 0)), uT = unvan.reduce((x, y) => x + y, 0);
  const kac = Math.max(1, Math.round(n / 3)), rT = n * (n + 1) / 2;
  ids.forEach((id, i) => {
    const sira = Math.min(n, Math.max(1, Math.round(Number(siraOf ? siraOf(id) : n)) || n));
    const w = pe / n + pb * (n - sira + 1) / rT + pg * (uT > 0 ? unvan[i] / uT : 1 / n) + pz * (sira <= kac ? 1 / kac : 0);
    r[id] = Math.round(havuz * w * 1000) / 1000;
  });
  return r;
}

 
export function macGeliri(sonuc, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  if (sonuc === 'G') return Number(e.galibiyetGeliri) || 0;
  if (sonuc === 'B') return Number(e.beraberlikGeliri) || 0;
  return Number(e.maglubiyetGeliri) || 0;
}

export function siralamaGeliri(sira, takimSayisi, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  const tavan = Number(e.siralamaGeliri) || 0;
  if (!takimSayisi || takimSayisi < 2) return tavan;
  const pay = (takimSayisi - sira) / (takimSayisi - 1);
  return Math.round(tavan * pay * 100) / 100;
}

 
export function serbestAlisFiyati(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return Math.round(fiyat(oyuncu, e) * sayi(e.serbestAlisCarpan, 1) * 100) / 100;
}

export function serbestSatisFiyati(oyuncu, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return Math.round(fiyat(oyuncu, e) * sayi(e.serbestSatisCarpan, 1) * 100) / 100;
}

 
export function nakitDenetle(nakit, verenKadro, kurallar) {
  const e = kurallar.ekonomi || VARSAYILAN_EKONOMI;
  if (!e.acik || !nakit) return { tamam: true, vergi: 0, net: 0 };
   
   
   
  const tavan = haftalikPiyasaMaasi(verenKadro, e) * sayi(e.transferTavaniOrani, 10);
  if (Math.abs(nakit) > tavan) {
    return { tamam: false,
       
       
      sebep: 'Nakit sınırı aşıldı: bu takasta en çok ' + paraYaz(tavan, e)
        + ' nakit el değiştirebilir (parayı ödeyen takımın zamsız piyasa maaşı toplamının ' + e.transferTavaniOrani + ' katı).' };
  }
  const vergi = Math.round(Math.abs(nakit) * (Number(e.transferVergisi) || 0) * 100) / 100;
  return { tamam: true, vergi, net: Math.abs(nakit) - vergi };
}

 
 
export function paraTam(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  return String(Math.round((Number(x) || 0) * 1000) / 1000).replace('.', ',') + ' ' + (e.birim || 'M');
}

export function paraYaz(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI;
  const v = Number(x) || 0;
  

  return v.toFixed(Math.abs(v) >= 10 ? 1 : 2).replace('.', ',')
    + ' ' + (e.birim || 'M');
}



export function maasYaz(x, ek) {
  const e = ek || VARSAYILAN_EKONOMI, v = Number(x) || 0;
  if ((e.birim || 'M') !== '₺M' || Math.abs(v) >= 1) return paraYaz(v, e);
  const b = Math.round(v * 1000);
  return (b === 0 && v !== 0 ? '1' : String(b)) + ' bin ₺';
}

 
export function paraAraligi(once, sonra, ek) {
  const a = paraYaz(once, ek), b = paraYaz(sonra, ek), x = Number(once) || 0, y = Number(sonra) || 0;
  if (a !== b || x === y) return a + ' → ' + b;
  const birim = ' ' + ((ek || VARSAYILAN_EKONOMI).birim || 'M');
  const h = x.toFixed(2) !== y.toFixed(2) ? 2 : 3;
  return x.toFixed(h).replace('.', ',') + birim + ' → ' + y.toFixed(h).replace('.', ',') + birim;
}



export async function paraAraligiSinamasi() {
  const s = [], ok = (ad, x, not) => s.push({ ad, gecti: !!x, not: String(not == null ? '' : not) });
  const f = typeof paraAraligi === 'function' ? paraAraligi : null;
  const ek = { birim: '₺M' };
  ok('kucuk degisiklik gorunur: 15,00 → 14,99 (ayni gorunmez)', f && f(15, 14.99, ek) === '15,00 ₺M → 14,99 ₺M', f ? f(15, 14.99, ek) : 'yok');
  ok('degisiklik zaten gorunuyorsa bicim ayni kalir', f && f(15, 12.5, ek) === paraYaz(15, ek) + ' → ' + paraYaz(12.5, ek), f ? f(15, 12.5, ek) : 'yok');
  ok('hic degismiyorsa ayni yazar', f && f(15, 15, ek) === paraYaz(15, ek) + ' → ' + paraYaz(15, ek));
  ok('0,005 farkta da gorunur (3 hane)', f && (() => { const r = f(15, 14.995, ek).split(' → '); return r[0] !== r[1]; })(), f ? f(15, 14.995, ek) : 'yok');
  try {
    const m = await fetch('js/uygulama.js?t=' + Date.now()).then(y => y.text());
    const eski = (m.match(/paraYaz\(ke\.veren\.once, e\)\s*\+\s*' → '\s*\+\s*paraYaz\(ke\.veren\.sonra, e\)/g) || []).length;
    ok('takas ozeti ve onayi kasa ciftini paraAraligi ile yazar (eski cift 0)', eski === 0 && (m.match(/paraAraligi\(ke\.veren\.once, ke\.veren\.sonra, e\)/g) || []).length === 2, 'eski ' + eski);
  } catch (e) { ok('kaynak taramasi', false, String(e)); }
  return s;
}



export function taraftarHazirla(takimlar, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]);
  const L = (takimlar || []).filter(t => t && !t.kullanici), sir = L.map(t => [t, kadroDegeri(t.kadro || [], e)]).sort((x, y) => y[1] - x[1]);
  sir.forEach(([t], i) => { if (!Number.isFinite(Number(t.taraftarTaban))) t.taraftarTaban = Math.round((d('taraftarUst') - (d('taraftarUst') - d('taraftarAlt')) * (sir.length > 1 ? i / (sir.length - 1) : 0)) * 100) / 100; });
  for (const t of takimlar || []) if (t && !Number.isFinite(Number(t.taraftar))) t.taraftar = t.kullanici ? d('taraftarYeni') : Number(t.taraftarTaban);
}

 
export function taraftarAdim(t, sonuc, sira, n, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]);
  let v = Number(t && t.taraftar); if (!Number.isFinite(v)) v = 50;
  v += sonuc === 'G' ? d('taraftarG') : sonuc === 'B' ? d('taraftarB') : sonuc === 'M' ? d('taraftarM') : 0;
  const k = Math.max(1, Math.round(n / 3)), s = Number(sira);
  if (sonuc && n > 2 && Number.isFinite(s)) { if (s <= k) v += d('taraftarSira'); else if (s > n - k) v -= d('taraftarSira'); }
  if (t && !t.kullanici && Number.isFinite(Number(t.taraftarTaban))) v += (Number(t.taraftarTaban) - v) * d('taraftarDonus');
  return Math.round(Math.min(100, Math.max(5, v)) * 100) / 100;
}

 
export function formaPaylari(havuz, takimlar, ek) {
  const e = ek || VARSAYILAN_EKONOMI, d = k => sayi(e[k] === undefined ? VARSAYILAN_EKONOMI[k] : e[k], VARSAYILAN_EKONOMI[k]), r = {};
  const L = (takimlar || []).filter(t => t && t.id !== undefined); if (!L.length || !(havuz > 0)) return r;
  const w = L.map(t => { const yil = Math.max(0, ...(t.kadro || []).map(o => Number(o && o.reyting) || 0)); return Math.pow(Math.max(5, Number(t.taraftar) || 5), d('formaUs')) * (1 + d('formaYildizKat') * Math.max(0, yil - d('formaYildizEsik'))); });
  const W = w.reduce((x, y) => x + y, 0);
  L.forEach((t, i) => { r[t.id] = Math.round(havuz * (W > 0 ? w[i] / W : 1 / L.length) * 1000) / 1000; });
  return r;
}
 
export function formaPayOrani(ek) { const e = ek || VARSAYILAN_EKONOMI; return Math.min(0.5, Math.max(0, sayi(e.formaPay === undefined ? VARSAYILAN_EKONOMI.formaPay : e.formaPay, 0))); }
