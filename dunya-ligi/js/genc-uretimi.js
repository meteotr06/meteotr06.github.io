

import { uretec, tohumla } from './simulasyon.js?v=145276521864060';
import { gelisimKurallari, egriDegeri, degerHesapla } from './gelisim.js?v=145276521864060';



export const VARSAYILAN_GENC = {
  acik: false,
  oran: 0.25,           
  sablonYasi: 19,       
  yasEnAz: 16,
  yasEnCok: 17,
  gurultu: 2,           
  reytingGurultu: 1,
  enAzReyting: 40,
  adDenemesi: 12,
};

const SAYI_ALANLAR = ['oran', 'sablonYasi', 'yasEnAz', 'yasEnCok', 'gurultu', 'reytingGurultu', 'enAzReyting', 'adDenemesi'];

 
export function gencAyari(kurallar) {
  const u = kurallar && kurallar.gelisim && kurallar.gelisim.gencUretimi;
  const a = Object.assign({}, VARSAYILAN_GENC, (u && typeof u === 'object') ? u : {});
  for (const k of SAYI_ALANLAR) { const v = Number(a[k]); a[k] = Number.isFinite(v) ? v : VARSAYILAN_GENC[k]; }
  a.acik = a.acik === true;
  a.oran = Math.max(0, a.oran);
  a.yasEnAz = Math.round(a.yasEnAz); a.yasEnCok = Math.max(a.yasEnAz, Math.round(a.yasEnCok));
  a.adDenemesi = Math.max(1, Math.round(a.adDenemesi));
  return a;
}

 
function taban(o, alan) {
  const t = o && o.gelisimTaban;
  const v = Number(t && t[alan] !== undefined ? t[alan] : o && o[alan]);
  return Number.isFinite(v) ? v : NaN;
}

 
export function egriFarki(yasA, yasB, g, kaleciMi) {
  let d = 0;
  if (yasA < yasB) for (let y = yasA; y < yasB; y++) d += egriDegeri(y, g, kaleciMi);
  else for (let y = yasB; y < yasA; y++) d -= egriDegeri(y, g, kaleciMi);
  return d;
}

 
export const KUSAK_EN_AZ = 30;



export function kusakIstatistigi(oyuncular, enAz, enCok) {
  const k = {}, m = {};
  for (const o of (Array.isArray(oyuncular) ? oyuncular : [])) {
    if (!o || o.kurgu) continue;
    const y = taban(o, 'yas'), r = taban(o, 'reyting'), dg = taban(o, 'deger');
    if (!Number.isFinite(y) || !Number.isFinite(r) || y < enAz || y > enCok) continue;
    const x = k[y] || (k[y] = { n: 0, t: 0, t2: 0, ln: 0, nd: 0 });
    x.n++; x.t += r; x.t2 += r * r;
    if (Number.isFinite(dg) && dg > 0) { x.ln += Math.log(dg); x.nd++; }
  }
  for (const y of Object.keys(k)) {
    const x = k[y]; if (x.n < KUSAK_EN_AZ || x.nd < KUSAK_EN_AZ) continue;
    const ort = x.t / x.n, sd = Math.sqrt(Math.max(0, x.t2 / x.n - ort * ort));
    m[y] = { n: x.n, ort, sd, lnDeger: x.ln / x.nd };
  }
  return m;
}

 
export function kusakOrtalamalari(oyuncular, enAz, enCok) {
  const m = {}, k = kusakIstatistigi(oyuncular, enAz, enCok);
  for (const y of Object.keys(k)) m[y] = k[y].ort;
  return m;
}

 
export function gencSablonlari(oyuncular, a) {
  const ay = a || gencAyari(null);
  return (Array.isArray(oyuncular) ? oyuncular : []).filter(o => {
    if (!o || o.kurgu || !o.mevki) return false;
    const y = taban(o, 'yas');
    return Number.isFinite(y) && y >= ay.yasEnAz && y <= ay.sablonYasi && Number.isFinite(taban(o, 'reyting'));
  });
}

 
const kucuk = s => String(s).replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();

function adParcalari(oyuncular) {
  const ulke = new Map(), genel = { ad: [], soyad: [] }, tam = new Set();
  for (const o of oyuncular) {
    if (!o) continue;
    const ad = String(o.ad || '').trim();
    if (ad) tam.add(kucuk(ad));
    if (o.kurgu) continue;
    const p = ad.split(/\s+/);
    if (p.length < 2) continue;
    const u = String(o.ulke || '');
    let k = ulke.get(u);
    if (!k) { k = { ad: [], soyad: [] }; ulke.set(u, k); }
    k.ad.push(p[0]); k.soyad.push(p[p.length - 1]);
    genel.ad.push(p[0]); genel.soyad.push(p[p.length - 1]);
  }
  return { ulke, genel, tam };
}

function adSec(r, parca, ulke, kullanilan, deneme) {
  const k = parca.ulke.get(String(ulke || ''));
  const kaynaklar = (k && k.ad.length >= 5) ? [k, parca.genel] : [parca.genel];
  for (const h of kaynaklar) {
    if (h.ad.length < 2) continue;
    for (let d = 0; d < deneme; d++) {
      const i = Math.floor(r() * h.ad.length);
      let j = Math.floor(r() * (h.soyad.length - 1));
      if (j >= i) j++;
      const ilk = h.ad[i], son = h.soyad[j];
      if (kucuk(ilk) === kucuk(son)) continue;
      const ad = ilk + ' ' + son, anahtar = kucuk(ad);
      if (parca.tam.has(anahtar) || kullanilan.has(anahtar)) continue;
      kullanilan.add(anahtar);
      return ad;
    }
  }
  return null;
}



 
export function gencHazirlik(oyuncular, kurallar) {
  const a = gencAyari(kurallar);
  return { sablon: gencSablonlari(oyuncular, a), parca: adParcalari(oyuncular), kusak: kusakIstatistigi(oyuncular, a.yasEnAz, Math.max(a.sablonYasi, a.yasEnCok)) };
}
 
export function donmusHazirlik(D) {
  const boz = (s) => (s ? s.split('|') : []);
  return { sablon: D.sablon.map(x => { const o = { ulke: D.ulkeler[x[0]], mevki: D.mevkiler[x[1]] }; D.alan.forEach((a, i) => { if (x[i + 2] !== null) o[a] = x[i + 2]; }); return o; }), kusak: D.kusak,
    parca: { ulke: new Map(D.ad.map(([u, a, s]) => [u, { ad: boz(a), soyad: boz(s) }])), genel: { ad: boz(D.genel[0]), soyad: boz(D.genel[1]) }, tam: new Set(boz(D.yasak)) }, kurallar: { gelisim: D.gelisim } };
}
export function gencUret(oyuncular, secenek) {
  const s = secenek || {}, a = gencAyari((s.hazir && s.hazir.kurallar) || s.kurallar), sonuc = [], hz = s.hazir || null;
  const sablon = hz ? hz.sablon : gencSablonlari(oyuncular, a);
  if (!sablon.length) return sonuc;
  const adet = Number.isFinite(Number(s.adet)) && s.adet !== null && s.adet !== ''
    ? Math.max(0, Math.floor(Number(s.adet))) : Math.round(sablon.length * a.oran);
  const g = gelisimKurallari((s.hazir && s.hazir.kurallar) || s.kurallar);
  const sezon = String(s.sezon == null ? '' : s.sezon), kod = sezon.replace(/[^0-9A-Za-z]/g, '') || '0';
  const r = uretec(tohumla(String(s.tohum || 'genc') + '|' + sezon));
  const parca = hz ? hz.parca : adParcalari(oyuncular), kullanilan = (s.kullanilanAdlar instanceof Set) ? s.kullanilanAdlar : new Set();
  const dogumGecen = Math.max(0, Math.floor(Number(s.dogumGecen) || 0));
  const kusak = hz ? hz.kusak : kusakIstatistigi(oyuncular, a.yasEnAz, Math.max(a.sablonYasi, a.yasEnCok));
  const katPuan = Number(g.degerKatPuan) > 0 ? Number(g.degerKatPuan) : 3;
  const gur = n => (r() * 2 - 1) * n;
  const kirp = (x, en, cok) => Math.max(en, Math.min(cok, x));
  for (let i = 0; i < adet; i++) {
    const t = sablon[Math.floor(r() * sablon.length)], kaleciMi = t.mevki === 'KL';
    const yas = a.yasEnAz + Math.floor(r() * (a.yasEnCok - a.yasEnAz + 1));
    const tYas = taban(t, 'yas'), tRey = taban(t, 'reyting');
    const kY = kusak[yas], kT = kusak[tYas], kusakVar = !!(kY && kT && kT.sd > 0);
    

    const hedef = kusakVar ? kY.ort + (tRey - kT.ort) * (kY.sd / kT.sd) : tRey - egriFarki(yas, tYas, g, kaleciMi);
    const reyting = Math.round(kirp(hedef + gur(a.reytingGurultu), a.enAzReyting, 99));
    const fark = reyting - tRey;
    const ozellik = (alan, kayar) => {
      const v = taban(t, alan);
      return Number.isFinite(v) ? Math.round(kirp(v + (kayar ? fark : 0) + gur(a.gurultu), 1, 99)) : 0;
    };
    const id = 'g' + kod + '-' + (i + 1);
    const ad = adSec(r, parca, t.ulke, kullanilan, a.adDenemesi) || ('Genç ' + kod + '-' + (i + 1));
    const tDeger = taban(t, 'deger');
    

    let deger = 0.05;
    if (Number.isFinite(tDeger) && tDeger > 0) {
      deger = kusakVar
        ? Math.max(0.01, Math.round(tDeger * Math.exp(kY.lnDeger - kT.lnDeger) * Math.pow(2, (fark - (kY.ort - kT.ort)) / katPuan) * 100) / 100)
        : degerHesapla(tDeger, tYas, fark, tYas, g);
    }
    sonuc.push({
      id, ad, kulup: '', lig: '', mevki: t.mevki, ulke: String(t.ulke || ''), yas, reyting,
      hucum: ozellik('hucum', true), orta: ozellik('orta', true), defans: ozellik('defans', true),
      kaleci: kaleciMi ? ozellik('kaleci', true) : (Number.isFinite(taban(t, 'kaleci')) ? taban(t, 'kaleci') : 10),
      hiz: ozellik('hiz', false), deger, foto: '', kurgu: true, uretimSezon: sezon, dogumGecen,
    });
  }
  if (hz) for (const o of sonuc) hz.parca.tam.add(kucuk(o.ad));    
  return sonuc;
}
