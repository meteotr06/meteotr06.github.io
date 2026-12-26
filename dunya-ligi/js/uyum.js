 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { DIZILISLER, dizilisBul } from './dizilis.js?v=143066390915068';
import { MEVKILER, mevkiAdi, mevkiGrubu } from './veri.js?v=143066390915068';



export const MEVKI_KONUM = {
  KL:  { hat: 0,    kanat: 0  },
  STP: { hat: 1,    kanat: 0  },
  SLB: { hat: 1,    kanat: -1 },
  SGB: { hat: 1,    kanat: 1  },
  DOS: { hat: 1.75, kanat: 0  },
  OS:  { hat: 2,    kanat: 0  },
  OOS: { hat: 2.25, kanat: 0  },
  SLK: { hat: 3,    kanat: -1 },
  SGK: { hat: 3,    kanat: 1  },
  SNT: { hat: 3,    kanat: 0  },
};



export const VARSAYILAN_UYUM = {
  acik: true,

   
  tamUyum: 1,

   
   
  ikinciMevki: 0.97,

   
  yakinMevki: 0.9,

   
  uzakMevki: 0.78,

   
  kaleciDisi: 0.55,

   
   
   
  yakinEsik: 1,

   
   
  enAzKat: 0.05,
  enCokKat: 1,

   
   
   
   
   
  etkilenenAlanlar: ['hucum', 'orta', 'defans', 'kaleci', 'reyting'],

   
   
  mevkiYuvadanGelir: true,

   
   
   
   
   
   
  grupDisiEkKat: 1,

   
   
   
   
  enAzAtamaKat: 0,

   
   
   
   
  yuvasizKat: 1,

   
  otoDizilis: '442',

   
  otoDizilisSec: true,
};

 
const EN_AZ_KAT = 0.05;
const EN_COK_KAT = 1;



function sayiAl(v, varsayilan) {
  const x = Number(v);
  return Number.isFinite(x) ? x : varsayilan;
}



export function gercekMevki(o) {
  if (!o) return undefined;
  return o._gercekMevki || o.mevki;
}



export function kalecisizKaleciDegeri(kurallar) {
  const v = Number(((kurallar || {}).simulasyon || {}).kalecisizKaleci);
  return Number.isFinite(v) ? v : null;
}



export function uyumAyari(kurallar) {
  const u = Object.assign({}, VARSAYILAN_UYUM, (kurallar || {}).uyum || {});
  if (!Array.isArray(u.etkilenenAlanlar) || !u.etkilenenAlanlar.length) {
    u.etkilenenAlanlar = VARSAYILAN_UYUM.etkilenenAlanlar.slice();
  }
  return u;
}



 
function ogrenmeyiUygula(kat, tam, ogrenme) {
  const o = Number(ogrenme);
  if (!Number.isFinite(o) || o <= 0) return kat;
  const t = Number.isFinite(tam) ? tam : 1;
  if (kat >= t) return kat;
  return Math.round((kat + (t - kat) * Math.max(0, Math.min(1, o))) * 1000) / 1000;
}

function sinirla(x, varsayilan, u) {
  const enAz = sayiAl((u || {}).enAzKat, EN_AZ_KAT);
  const enCok = sayiAl((u || {}).enCokKat, EN_COK_KAT);
  const alt = Math.min(enAz, enCok), ust = Math.max(enAz, enCok);
  return Math.max(alt, Math.min(ust, sayiAl(x, varsayilan)));
}



export function mevkiUzakligi(a, b) {
  if (a === b) return 0;
  const A = MEVKI_KONUM[a], B = MEVKI_KONUM[b];
   
   
  if (!A || !B) return 2;
  if ((a === 'KL') !== (b === 'KL')) return Infinity;
  return Math.abs(A.hat - B.hat) + Math.abs(A.kanat - B.kanat) * 0.5;
}



export function yakinlikTablosu() {
  const kodlar = Object.keys(MEVKI_KONUM);
  const t = {};
  for (const a of kodlar) {
    t[a] = {};
    for (const b of kodlar) t[a][b] = mevkiUzakligi(a, b);
  }
  return t;
}





export function uyumKatsayisi(oyuncuMevki, yuva, kurallar, ayar, ogrenme) {
  const u = ayar || uyumAyari(kurallar);
  const ister = Array.isArray(yuva && yuva.ister) && yuva.ister.length
    ? yuva.ister
    : [(yuva && yuva.ad) || 'OS'];
  const hedef = ister[0];
  const uzaklik = mevkiUzakligi(oyuncuMevki, hedef);

  if (!u.acik) {
    return { kat: 1, sinif: 'kapali', hedef, uzaklik,
      sebep: 'Mevki uyumu kapalı.' };
  }

  const sira = ister.indexOf(oyuncuMevki);
  if (sira === 0) {
    return { kat: sinirla(u.tamUyum, 1, u), sinif: 'tam', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)} kendi yuvasında.` };
  }
  if (sira > 0) {
    return { kat: ogrenmeyiUygula(sinirla(u.ikinciMevki, 0.97, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'ikincil', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)}, ${mevkiAdi(hedef)} yuvasının kabul `
           + 'ettiği ikinci mevki.' };
  }
  if (!Number.isFinite(uzaklik)) {
    const kaleciOyuncu = oyuncuMevki === 'KL';
    return { kat: ogrenmeyiUygula(sinirla(u.kaleciDisi, 0.55, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'kaleci', hedef, uzaklik,
      sebep: kaleciOyuncu
        ? `Kaleci, ${mevkiAdi(hedef)} yuvasında oynuyor.`
        : `${mevkiAdi(oyuncuMevki)} kaleye geçmiş.` };
  }
   
  if (uzaklik <= sayiAl(u.yakinEsik, 1)) {
    return { kat: ogrenmeyiUygula(sinirla(u.yakinMevki, 0.9, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'yakin', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)}, komşu mevki ${mevkiAdi(hedef)} `
           + `yuvasında (uzaklık ${sayiTR(uzaklik)}).` };
  }
  return { kat: ogrenmeyiUygula(sinirla(u.uzakMevki, 0.78, u), sinirla(u.tamUyum, 1, u), ogrenme),
    sinif: 'uzak', hedef, uzaklik,
    sebep: `${mevkiAdi(oyuncuMevki)}, uzak mevki ${mevkiAdi(hedef)} `
         + `yuvasında (uzaklık ${sayiTR(uzaklik)}).` };
}



export function yuvayiIsaretle(onbir, dizilis) {
  const yuvalar = Array.isArray(dizilis) ? dizilis : ((dizilis || {}).yuvalar || []);
  return (onbir || []).map((o, i) => {
    if (!o) return o;
    const kopya = Object.assign({}, o);
    if (yuvalar[i]) kopya._yuva = yuvalar[i];
    return kopya;
  });
}



let sonDizilis = null;
 
export function motorDizilisi(onbir, kurallar) { sonDizilis = null; sahayaDiz(onbir, kurallar); return sonDizilis; }

export function sahayaDiz(onbir, kurallar, dizilis, ogrenmeBul) {
  const u = uyumAyari(kurallar);
  const liste = (onbir || []).filter(Boolean);
  const isaretli = liste.filter(o => o._yuva);
  const serbest = liste.filter(o => !o._yuva);
  const isaretliYuvalar = isaretli.map(o => o._yuva);

   
   
  

  const damgaKodu = (isaretli.find(o => o && o._dizilisKod) || {})._dizilisKod;
  const d = dizilis
    || (damgaKodu && DIZILISLER.some(x => x.kod === damgaKodu) ? dizilisBul(damgaKodu) : null)
    || (isaretli.length ? isaretiKapsayanDizilis(isaretliYuvalar, u)
                        : dizilisSec(serbest, kurallar, u));
  sonDizilis = d || null;
  const yuvalar = ((d || {}).yuvalar || []).slice();

   
  const satirlar = yuvalar.map((y, i) => katliSatir(y, null, kurallar, i, u, ogrenmeBul));
  const kullanildi = new Array(yuvalar.length).fill(false);

   
  const disari = [];
  for (const o of isaretli) {
    const i = yuvaIndeksiBul(yuvalar, kullanildi, o._yuva);
    if (i < 0) { disari.push(o); continue; }
    kullanildi[i] = true;
    satirlar[i] = katliSatir(yuvalar[i], o, kurallar, i, u, ogrenmeBul);
  }

   
  const havuzIndeks = [];
  for (let i = 0; i < yuvalar.length; i++) if (!kullanildi[i]) havuzIndeks.push(i);
  if (serbest.length && havuzIndeks.length) {
    const atama = greedyAta(serbest, havuzIndeks.map(i => yuvalar[i]), kurallar, u);
    for (let j = 0; j < atama.length; j++) {
      if (!atama[j].oyuncu) continue;
      const i = havuzIndeks[j];
      satirlar[i] = katliSatir(yuvalar[i], atama[j].oyuncu, kurallar, i, u, ogrenmeBul);
    }
  }

   
   
   
  for (const o of disari) {
    satirlar.push(katliSatir(o._yuva, o, kurallar, null, u, ogrenmeBul));
  }
  return satirlar;
}



function yuvaIndeksiBul(yuvalar, kullanildi, yuva) {
  if (!yuva) return -1;
  for (let i = 0; i < yuvalar.length; i++) {
    const h = yuvalar[i];
    if (!kullanildi[i] && h && h.ad === yuva.ad
        && h.x === yuva.x && h.y === yuva.y) return i;
  }
  for (let i = 0; i < yuvalar.length; i++) {
    if (!kullanildi[i] && yuvalar[i] && yuvalar[i].ad === yuva.ad) return i;
  }
  return -1;
}

 
function katliSatir(yuva, oyuncu, kurallar, yuvaIndeksi, ayar, ogrenmeBul) {
  const u = ayar || uyumAyari(kurallar);
  if (!oyuncu) {
    return { yuva, oyuncu: null, kat: 0, sinif: 'bos', yuvaIndeksi,
      sebep: `${yuva && yuva.ad ? mevkiAdi(yuva.ad) : 'Yuva'} boş.` };
  }
   
   
  const gercek = gercekMevki(oyuncu);
  

  const hedefMevki = (Array.isArray(yuva && yuva.ister) && yuva.ister[0])
    || (yuva && yuva.ad) || null;
  let ogrenme = 0;
  if (typeof ogrenmeBul === 'function' && oyuncu && oyuncu.id && hedefMevki) {
    try { ogrenme = Number(ogrenmeBul(oyuncu.id, hedefMevki)) || 0; }
    catch (e) { ogrenme = 0; }
  }
  const k = uyumKatsayisi(gercek, yuva, kurallar, u, ogrenme);

   
   
   
  let kat = k.kat;
  let grupDisi = false;
  if (u.acik && u.mevkiYuvadanGelir
      && mevkiGrubu(gercek) !== mevkiGrubu(k.hedef)) {
    grupDisi = true;
    const ek = sayiAl(u.grupDisiEkKat, 1);
    if (ek !== 1) kat = sinirla(kat * ek, kat, u);
  }
  return { yuva, oyuncu, kat, sinif: k.sinif, sebep: k.sebep,
    hedef: k.hedef, uzaklik: k.uzaklik, grupDisi, yuvaIndeksi };
}



function isaretiKapsayanDizilis(isaretliYuvalar, u) {
  let enIyi = dizilisBul(u.otoDizilis), enSkor = -1;
  for (const d of DIZILISLER) {
    const havuz = d.yuvalar.slice();
    let skor = 0;
    for (const y of isaretliYuvalar) {
      if (!y) continue;
      const i = havuz.findIndex(h => h.ad === y.ad && h.x === y.x && h.y === y.y);
      if (i >= 0) { skor++; havuz.splice(i, 1); }
    }
    if (skor > enSkor) { enSkor = skor; enIyi = d; }
  }
  return enIyi;
}

 
function dizilisSec(oyuncular, kurallar, u) {
  if (!u.otoDizilisSec) return dizilisBul(u.otoDizilis);
  let enIyi = dizilisBul(u.otoDizilis), enPuan = -Infinity;
  for (const d of DIZILISLER) {
    let puan = 0;
    for (const s of greedyAta(oyuncular, d.yuvalar, kurallar, u)) {
      if (!s.oyuncu) continue;
       
      puan += uyumKatsayisi(gercekMevki(s.oyuncu), s.yuva, kurallar, u).kat
            * sayiAl(s.oyuncu.reyting, 50);
    }
     
    if (puan > enPuan + 1e-9) { enPuan = puan; enIyi = d; }
  }
  return enIyi;
}



function greedyAta(oyuncular, yuvalar, kurallar, ayar) {
  const u = ayar || uyumAyari(kurallar);
  const kalan = (oyuncular || []).map((o, i) => ({ o, i }));
  const sonuc = (yuvalar || []).map(y => ({ yuva: y, oyuncu: null }));
  const esik = sayiAl(u.enAzAtamaKat, 0);

  const sira = sonuc
    .map((s, i) => {
      const ister = ((s.yuva || {}).ister) || [];
      let aday = 0;
      for (const k of kalan) if (ister.includes(gercekMevki(k.o))) aday++;
      return { i, adaysiz: aday === 0 ? 1 : 0, aday };
    })
    .sort((a, b) => (a.adaysiz - b.adaysiz) || (a.aday - b.aday) || (a.i - b.i))
    .map(x => x.i);

  for (const i of sira) {
    if (!kalan.length) break;
    const y = sonuc[i].yuva;
    let enIyi = null, enPuan = -Infinity, enKat = 0;
    for (const k of kalan) {
      const kat = uyumKatsayisi(gercekMevki(k.o), y, kurallar, u).kat;
      const p = kat * sayiAl(k.o.reyting, 50);
      if (p > enPuan + 1e-9) { enPuan = p; enIyi = k; enKat = kat; }
      else if (Math.abs(p - enPuan) <= 1e-9 && enIyi && dahaKucukKimlik(k, enIyi)) {
        enIyi = k; enKat = kat;
      }
    }
     
    if (enIyi && enKat >= esik) {
      sonuc[i].oyuncu = enIyi.o;
      kalan.splice(kalan.indexOf(enIyi), 1);
    }
  }
  takaslaIyilestir(sonuc, kalan, kurallar, u, esik);
  return sonuc;
}



function takaslaIyilestir(sonuc, kalan, kurallar, u, esik) {
  const n = sonuc.length, hepsi = sonuc.map(s => s.oyuncu).concat(kalan.map(k => k.o));
  if (!hepsi.some(Boolean)) return;
  const kat = sonuc.map(s => hepsi.map(o => o ? uyumKatsayisi(gercekMevki(o), s.yuva, kurallar, u).kat : 0));
  const puan = (y, p) => {
    if (y >= n || !hepsi[p]) return 0;
    return kat[y][p] >= esik ? kat[y][p] * sayiAl(hepsi[p].reyting, 50) : -1e6;
  };
  const yer = hepsi.map((_, i) => i);           
  for (let tur = 0; tur < 30; tur++) {
    let oldu = false;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < yer.length; b++) {
      const kazanc = puan(a, yer[b]) + puan(b, yer[a]) - puan(a, yer[a]) - puan(b, yer[b]);
      if (kazanc > 1e-9) { const x = yer[a]; yer[a] = yer[b]; yer[b] = x; oldu = true; }
    }
    if (!oldu) break;
  }
  for (let i = 0; i < n; i++) sonuc[i].oyuncu = hepsi[yer[i]] || null;
}



function dahaKucukKimlik(a, b) {
  const ai = a.o.id, bi = b.o.id;
  const aVar = ai !== undefined && ai !== null;
  const bVar = bi !== undefined && bi !== null;
  if (aVar && bVar) {
    if (String(ai) !== String(bi)) return String(ai) < String(bi);
    return a.i < b.i;
  }
  if (aVar !== bVar) return aVar;
  return a.i < b.i;
}



export function uyumuUygula(onbir, kurallar, dizilis, ogrenmeBul) {
  const u = uyumAyari(kurallar);
  if (!u.acik || !Array.isArray(onbir) || !onbir.length) return onbir || [];

  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenmeBul);
  const cikti = [];
  const girenler = new Set();           
  for (const s of satirlar) {
    if (!s.oyuncu) continue;            
    cikti.push(olcekle(s, u));
    girenler.add(s.oyuncu);
  }
   
   
   
  const yuvasiz = sinirla(u.yuvasizKat, 1, u);
  for (const o of onbir) {
    if (!o || girenler.has(o)) continue;
    const kopya = Object.assign({}, o);
    kopya._gercekMevki = gercekMevki(o);
    kopya._yuvaIndeksi = null;
    if (!o._uyum && yuvasiz !== 1) {
      for (const alan of u.etkilenenAlanlar) {
        const v = Number(o[alan]);
        if (Number.isFinite(v)) kopya[alan] = Math.round(v * yuvasiz * 10) / 10;
      }
    }
    kopya._uyum = o._uyum || { kat: yuvasiz, sinif: 'yuvasiz',
      sebep: 'Dizilişte yuva kalmadı.', yuva: '?' };
    cikti.push(kopya);
  }
  return cikti;
}





export function yuvaHizaliOnbir(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  return satirlar
    .filter(s => s.yuvaIndeksi !== null)
    .map(s => (s.oyuncu ? olcekle(s, u) : null));
}

function olcekle(satir, u) {
  const o = satir.oyuncu;
  const kopya = Object.assign({}, o);
  kopya._gercekMevki = gercekMevki(o);
  kopya._yuvaIndeksi = satir.yuvaIndeksi;
   
   
   
   
   
  if (o._uyum) return kopya;

  const kat = satir.kat;
  for (const alan of u.etkilenenAlanlar) {
    const v = Number(o[alan]);
    if (Number.isFinite(v)) kopya[alan] = Math.round(v * kat * 10) / 10;
  }
  if (u.mevkiYuvadanGelir) {
    const ister = (satir.yuva || {}).ister;
    kopya.mevki = (Array.isArray(ister) && ister[0]) || (satir.yuva || {}).ad || o.mevki;
  }
  kopya._uyum = { kat, sinif: satir.sinif, sebep: satir.sebep,
    grupDisi: !!satir.grupDisi, yuva: (satir.yuva || {}).ad || '?' };
  return kopya;
}





export function uyumYuzdesi(kat) {
  if (kat === null || kat === undefined || !Number.isFinite(kat)) return null;
  const y = Math.round(kat * 100);
  return kat < 1 ? Math.min(99, y) : y;
}



export function uyumNoktaEsikleri(kurallar, ayar) {
  const u = ayar || uyumAyari(kurallar);
  const t = sinirla(u.tamUyum, 1, u), i2 = sinirla(u.ikinciMevki, 0.97, u), y = sinirla(u.yakinMevki, 0.9, u), z = sinirla(u.uzakMevki, 0.78, u);
  return [(t + i2) / 2, (i2 + y) / 2, (y + z) / 2];
}
 
export function uyumNoktasi(kat, esik) {
  const k = Number(kat);
  if (kat == null || kat === '' || !Number.isFinite(k)) return null;
  const e = Array.isArray(esik) && esik.length === 3 ? esik : uyumNoktaEsikleri(null);
  return k >= e[0] ? 3 : k >= e[1] ? 2 : k >= e[2] ? 1 : 0;
}
export function noktaYazisi(n) { return n == null ? '' : '●'.repeat(n) + '○'.repeat(3 - n); }

export function takimUyumu(onbir, kurallar, dizilis, ogrenme) {
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  const dolu = satirlar.filter(s => s.oyuncu);
  const sayim = { tam: 0, ikincil: 0, yakin: 0, uzak: 0, kaleci: 0, kapali: 0 };
  let toplam = 0, grupDisiSayisi = 0;
  for (const s of dolu) {
    toplam += s.kat;
    if (sayim[s.sinif] !== undefined) sayim[s.sinif]++;
    if (s.grupDisi) grupDisiSayisi++;
  }
  const kat = dolu.length ? toplam / dolu.length : null;
  const esik = uyumNoktaEsikleri(kurallar);
  let nokta = 0;
  for (const s of dolu) { s.nokta = uyumNoktasi(s.kat, esik); nokta += s.nokta || 0; }
  return {
    kat: kat === null ? null : Math.round(kat * 1000) / 1000,
    yuzde: uyumYuzdesi(kat),
    nokta: dolu.length ? nokta : null, noktaEnCok: dolu.length ? 3 * dolu.length : null,    
    bosYuva: satirlar.filter(s => s.yuvaIndeksi !== null && !s.oyuncu).length,
    oyuncuSayisi: dolu.length,
    sayim, satirlar, grupDisiSayisi,
  };
}



export function grupDokumu(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const bos = () => ({ KL: 0, DEF: 0, OS: 0, FOR: 0 });
  const once = bos(), sonra = bos();
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  for (const s of satirlar) {
    if (!s.oyuncu) continue;
    const g1 = mevkiGrubu(gercekMevki(s.oyuncu));
    if (once[g1] !== undefined) once[g1]++;
    const g2 = u.mevkiYuvadanGelir ? mevkiGrubu(s.hedef) : g1;
    if (sonra[g2] !== undefined) sonra[g2]++;
  }
  const bosalan = [], dolan = [];
  for (const g of Object.keys(once)) {
    if (once[g] > 0 && sonra[g] === 0) bosalan.push(g);
    if (once[g] === 0 && sonra[g] > 0) dolan.push(g);
  }
  return { once, sonra, bosalan, dolan,
    yonBelirsiz: bosalan.length > 0 || dolan.length > 0 };
}



export function uyumUyarilari(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const satirlar = [];
  if (!u.acik) {
    return { uyariVar: false, kat: 1, yuzde: 100,
      ozet: 'Mevki uyumu kapalı: yanlış mevkide oynatmanın bedeli yok.',
      satirlar: [{ tur: 'kapali', agirlik: 'bilgi', kat: 1,
        metin: 'Mevki uyumu kapalı.' }] };
  }

  const t = takimUyumu(onbir, kurallar, dizilis, ogrenme);

   
  if (t.oyuncuSayisi === 0) {
    return { uyariVar: true, kat: null, yuzde: null,
      ozet: 'Sahada oyuncu yok; takım uyumu hesaplanamaz.',
      satirlar: [{ tur: 'bos', agirlik: 'agir', kat: 0,
        metin: 'Sahada oyuncu yok. Önce ilk on biri diz.' }] };
  }

  if (t.bosYuva > 0) {
    satirlar.push({ tur: 'bos', agirlik: 'agir', kat: 0,
      metin: `${t.bosYuva} yer boş; sahaya ${t.oyuncuSayisi} oyuncu çıkıyor.` });
  }

   
  const kalede = t.satirlar.filter(s => s.oyuncu && s.hedef === 'KL');
  if (!kalede.length) {
     
     
     
    const kk = kalecisizKaleciDegeri(kurallar);
    satirlar.push({ tur: 'kaleci', agirlik: 'agir', kat: 0,
      metin: kk === null
        ? 'Kalede kimse yok. Takımın savunması belirgin biçimde zayıflar.'
        : `Kalede kimse yok. Kaleci gücü ${sayiTR(kk)} sayılır.` });
  }

   
  const sirali = t.satirlar
    .filter(s => s.oyuncu && s.sinif !== 'tam' && s.sinif !== 'ikincil')
    .sort((a, b) => (a.kat - b.kat)
      || String(a.oyuncu.id).localeCompare(String(b.oyuncu.id)));
  for (const s of sirali) {
     
    const kayip = Math.max(1, Math.round((1 - s.kat) * 100));
    satirlar.push({
      tur: s.sinif,
      agirlik: s.sinif === 'kaleci' ? 'agir' : (s.sinif === 'uzak' ? 'dikkat' : 'bilgi'),
      kat: s.kat,
      metin: `${kisaAd(s.oyuncu)} (${mevkiAdi(gercekMevki(s.oyuncu))}) `
           + `${mevkiAdi(s.hedef)} yuvasında: gücü %${kayip} düşük (×${katYazisi(s.kat)}).`,
    });
  }

   
  const eksik = {};
  for (const s of t.satirlar) {
    if (!s.oyuncu || !s.hedef) continue;
    if (gercekMevki(s.oyuncu) !== s.hedef) eksik[s.hedef] = (eksik[s.hedef] || 0) + 1;
  }
  for (const mevki of Object.keys(eksik).sort()) {
    const gercekVar = t.satirlar.some(s => s.oyuncu && gercekMevki(s.oyuncu) === mevki);
    if (!gercekVar && MEVKILER[mevki]) {
      satirlar.push({ tur: 'eksikMevki', agirlik: 'dikkat', kat: 1,
        metin: `Gerçek ${mevkiAdi(mevki).toLocaleLowerCase('tr')} yok, yerinde başkası var.` });
    }
  }

   
   
  const gd = grupDokumu(onbir, kurallar, dizilis, ogrenme);
  if (gd.yonBelirsiz) {
    satirlar.push({ tur: 'grupDisi', agirlik: 'dikkat', kat: 1,
      metin: 'Bu dizilişte savunma, orta saha ya da hücumdan biri kendi oyuncusuyla '
           + 'dolu değil. Takımın gücü beklediğin yönde değişmeyebilir.' });
  }

  if (!satirlar.length) {
    satirlar.push({ tur: 'iyi', agirlik: 'bilgi', kat: 1,
      metin: 'Herkes kendi mevkisinde — uyum kaybı yok.' });
  }

   
   
   
   
   
   
   
   
  const ozet = t.yuzde >= 100
    ? `Takım uyumu ${t.nokta != null ? t.nokta + '/' + t.noktaEnCok : '%' + t.yuzde} — ceza yok.`
    : `Takım uyumu ${t.nokta != null ? t.nokta + '/' + t.noktaEnCok : '%' + t.yuzde}. Yerinde oynamayan oyuncunun hücum, orta, defans, `
      + 'kaleci ve reyting değeri kendi katsayısıyla çarpılır.';

  return { uyariVar: t.yuzde < 100 || t.bosYuva > 0 || gd.yonBelirsiz,
    kat: t.kat, yuzde: t.yuzde, nokta: t.nokta, noktaEnCok: t.noktaEnCok, ozet, satirlar };    
}



export function uyumSinamasi() {
  const k = { uyum: Object.assign({}, VARSAYILAN_UYUM) };
  const s = [];
  const ekle = (ad, beklenen, bulunan) => s.push({
    ad, beklenen: String(beklenen), bulunan: String(bulunan),
    gecti: String(beklenen) === String(bulunan),
  });
  const d442 = dizilisBul('442');

  ekle('uzaklik STP-SLB (kanat farki)', 0.5, mevkiUzakligi('STP', 'SLB'));
  ekle('uzaklik SLB-SGB (iki kanat)', 1, mevkiUzakligi('SLB', 'SGB'));
  ekle('uzaklik STP-SNT (iki hat)', 2, mevkiUzakligi('STP', 'SNT'));
  ekle('uzaklik DOS-OS (alt kademe)', 0.25, mevkiUzakligi('DOS', 'OS'));
  ekle('uzaklik KL-SNT (en uzak)', Infinity, mevkiUzakligi('KL', 'SNT'));
  ekle('uzaklik OS-OS (ayni)', 0, mevkiUzakligi('OS', 'OS'));

  ekle('kat STP -> [STP]', VARSAYILAN_UYUM.tamUyum,
    uyumKatsayisi('STP', { ad: 'STP', ister: ['STP'] }, k).kat);
  ekle('kat STP -> [SLB,STP] ikincil', VARSAYILAN_UYUM.ikinciMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB', 'STP'] }, k).kat);
  ekle('kat STP -> [SLB] yakin', VARSAYILAN_UYUM.yakinMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, k).kat);
  ekle('kat STP -> [SNT] uzak', VARSAYILAN_UYUM.uzakMevki,
    uyumKatsayisi('STP', { ad: 'SNT', ister: ['SNT'] }, k).kat);
  ekle('kat KL -> [SNT] kaleci disi', VARSAYILAN_UYUM.kaleciDisi,
    uyumKatsayisi('KL', { ad: 'SNT', ister: ['SNT'] }, k).kat);
  ekle('kat SNT -> [KL] kaleci disi', VARSAYILAN_UYUM.kaleciDisi,
    uyumKatsayisi('SNT', { ad: 'KL', ister: ['KL'] }, k).kat);

   
  const stoper = { id: 'x1', ad: 'Sınama Stoper', mevki: 'STP', reyting: 80,
    hucum: 80, orta: 80, defans: 80, kaleci: 10, hiz: 80, deger: 10 };
  const olcek = uyumuUygula(
    [Object.assign({}, stoper, { _yuva: { ad: 'SNT', ister: ['SNT'] } })], k)[0];
  ekle('olcek: hucum 80 x 0,78', 62.4, olcek.hucum);
  ekle('olcek: hiz degismez', 80, olcek.hiz);
  ekle('olcek: deger degismez', 10, olcek.deger);
  ekle('olcek: mevki yuvadan gelir', 'SNT', olcek.mevki);
  ekle('olcek: gercek mevki saklanir', 'STP', olcek._gercekMevki);

   
  const kapali = { uyum: Object.assign({}, VARSAYILAN_UYUM, { acik: false }) };
  const ayni = uyumuUygula([stoper], kapali)[0];
  ekle('kapali: hucum degismez', 80, ayni.hucum);
  ekle('kapali: ayni nesne doner', true, ayni === stoper);

   
  const kadro = ornekOnbir();
  const a = uyumuUygula(kadro, k).map(o => o._uyum.kat).join(',');
  const b = uyumuUygula(kadro, k).map(o => o._uyum.kat).join(',');
  ekle('belirlenimci (iki kosu ayni)', a, b);

   
  const onbirStoper = [];
  for (let i = 0; i < 11; i++) {
    onbirStoper.push({ id: 'st' + i, ad: 'Stoper ' + i, mevki: 'STP',
      reyting: 80, hucum: 55, orta: 65, defans: 80, kaleci: 10, hiz: 74, deger: 8 });
  }
  const gd = grupDokumu(onbirStoper, k, d442);
  ekle('K1 11 stoper: DEF grubu KAPALIYKEN 11', 11, gd.once.DEF);
  ekle('K1 11 stoper: OS grubu bos -> dolar', true, gd.dolan.indexOf('OS') >= 0);
  ekle('K1 11 stoper: yon belirsiz isareti', true, gd.yonBelirsiz);
  const st442 = uyumUyarilari(onbirStoper, k, d442);
  ekle('K1 ozet "azalir" DEMIYOR', false, /azalır/.test(st442.ozet));
  ekle('K1 grupDisi uyarisi var', true,
    st442.satirlar.some(x => x.tur === 'grupDisi'));
  ekle('K1 grupDisiEkKat varsayilani kapali', 1, uyumAyari(k).grupDisiEkKat);
  const ekKapali = uyumuUygula(onbirStoper, k, d442);
  const ekAcik = uyumuUygula(onbirStoper,
    { uyum: Object.assign({}, VARSAYILAN_UYUM, { grupDisiEkKat: 0.8 }) }, d442);
  ekle('K1 ek kirpma kolu caliyor (0,8)', true,
    ekAcik.some((o, i) => o.orta < ekKapali[i].orta));

   
  const kalecisiz = [
    { id: 'p1', ad: 'A Stoper', mevki: 'STP', reyting: 88 },
    { id: 'p2', ad: 'B Stoper', mevki: 'STP', reyting: 85 },
    { id: 'p3', ad: 'C Bek', mevki: 'SLB', reyting: 82 },
    { id: 'p4', ad: 'D Bek', mevki: 'SGB', reyting: 81 },
    { id: 'p5', ad: 'E Orta', mevki: 'OS', reyting: 84 },
    { id: 'p6', ad: 'F Orta', mevki: 'OS', reyting: 83 },
    { id: 'p7', ad: 'G Ofansif', mevki: 'OOS', reyting: 86 },
    { id: 'p8', ad: 'H Kanat', mevki: 'SLK', reyting: 87 },
    { id: 'p9', ad: 'I Kanat', mevki: 'SGK', reyting: 89 },
    { id: 'p10', ad: 'J Santrafor', mevki: 'SNT', reyting: 92 },
  ];
  const kSatir = sahayaDiz(kalecisiz, k, d442);
  const klSatir = kSatir.find(x => x.yuva && x.yuva.ad === 'KL') || {};
  ekle('K2 KL yuvasina yildiz KONMAZ', true,
    !klSatir.oyuncu || klSatir.oyuncu.reyting !== 92);
  ekle('K2 kalecisiz 10 oyuncu: KL yuvasi bos', 'bos',
    klSatir.oyuncu ? String(klSatir.oyuncu.id) : 'bos');
  ekle('K2 SNT 92 kendi yuvasinda (kat 1)', 1,
    (kSatir.find(x => x.oyuncu && x.oyuncu.id === 'p10') || {}).kat);
  ekle('K2 10 oyuncunun 10u yerlesti', 10, kSatir.filter(x => x.oyuncu).length);

   
  const kalesizUyari = uyumUyarilari(kalecisiz, k, d442);
  const klMetin = (kalesizUyari.satirlar.find(x => x.tur === 'kaleci') || {}).metin || '';
  ekle('K3 kalecisiz metni 25 YAZMIYOR', false, /25/.test(klMetin));
  ekle('K3 kalecisiz metni hic sayi yazmiyor, sade soyluyor', true, /^Kalede kimse yok/.test(klMetin) && !/\d/.test(klMetin));
  ekle('K3 anahtar yoksa deger null', null, kalecisizKaleciDegeri({ simulasyon: {} }));
  ekle('K3 anahtar varsa o deger okunur', 33,
    kalecisizKaleciDegeri({ simulasyon: { kalecisizKaleci: 33 } }));

   
  const hamStoper = Object.assign({}, stoper, { id: 'mx0' });
  const birKezOlcek = uyumuUygula(
    [Object.assign({}, hamStoper, { _yuva: { ad: 'SNT', ister: ['SNT'] } })], k)[0];
  const karisik = [Object.assign({}, birKezOlcek)];
  for (let i = 1; i < 11; i++) {
    karisik.push({ id: 'mx' + i, ad: 'Ham ' + i, mevki: 'STP', reyting: 70,
      hucum: 70, orta: 70, defans: 70, kaleci: 10, hiz: 70, deger: 5 });
  }
  const ikinciGecis = uyumuUygula(karisik, k, d442);
  const tekrar = ikinciGecis.find(o => o.id === 'mx0') || {};
  ekle('K4 olceklenmis oyuncu TEKRAR carpilmaz', 62.4, tekrar.hucum);
  ekle('K4 sinifi hala uzak', 'uzak', (tekrar._uyum || {}).sinif);
  ekle('K4 dagitim GERCEK mevkiyi okuyor', 'STP', gercekMevki(tekrar));
  ekle('K4 karisik dizi uzunlugu korunur', 11, ikinciGecis.length);

   
  const damgali = yuvayiIsaretle(ornekOnbir(), d442);
  const sirali11 = uyumuUygula(damgali, k, d442);
  ekle('K5 cikti yuva sirasinda (11/11)', true,
    sirali11.length === 11 && sirali11.every((o, i) => o._yuvaIndeksi === i
      && o._uyum.yuva === d442.yuvalar[i].ad));
   
  const eksikDamgali = damgali.filter((o, i) => i !== 3);
  const serbestOyuncu = { id: 'yedek1', ad: 'Yedek Stoper', mevki: 'STP',
    reyting: 75, hucum: 60, orta: 60, defans: 75, kaleci: 10, hiz: 70, deger: 4 };
  const karma = eksikDamgali.concat([serbestOyuncu]);
  const karmaCikti = uyumuUygula(karma, k, d442);
  ekle('K5 serbest oyuncu 3. yuvada (indeks 3)', 'yedek1',
    (karmaCikti[3] || {}).id);
  ekle('K5 karma cikti uzunlugu 11', 11, karmaCikti.length);
  ekle('K5 yuvaHizali bos yuvayi gosterir', null,
    yuvaHizaliOnbir(eksikDamgali, k, d442)[3]);

   
  ekle('K6 bos kadro: kat null', null, takimUyumu([], k).kat);
  ekle('K6 bos kadro: yuzde null', null, takimUyumu([], k).yuzde);
  ekle('K6 bos kadro: ozette yuzde isareti yok', false,
    /%/.test(uyumUyarilari([], k).ozet));

   
  ekle('K8 0,9973 -> %99 (yuvarlama %100 yapmaz)', 99, uyumYuzdesi(0.9973));
  ekle('K8 tam uyum 1 -> %100', 100, uyumYuzdesi(1));
  ekle('K8 0,874 -> %87 (normal yuvarlama surer)', 87, uyumYuzdesi(0.874));
  ekle('K8 null -> null', null, uyumYuzdesi(null));
  ekle('K8 kat yazisi: 0,996 -> 0,99 (1 olmaz)', '0,99', katYazisi(0.996));
  ekle('K8 kat yazisi: 0,9 -> 0,9; 0,75 -> 0,75; 1 -> 1', '0,9|0,75|1', [katYazisi(0.9), katYazisi(0.75), katYazisi(1)].join('|'));

   
  const esik0 = { uyum: Object.assign({}, VARSAYILAN_UYUM, { yakinEsik: 0 }) };
  ekle('K7 yakinEsik=0 -> STP/SLB uzak', VARSAYILAN_UYUM.uzakMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, esik0).kat);
  ekle('K7 yakinEsik=1 -> STP/SLB yakin', VARSAYILAN_UYUM.yakinMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, k).kat);
   
   
   
   
  ekle('K7 enAzKat kuraldan okunur (0,7)', 0.7,
    uyumKatsayisi('SNT', { ad: 'KL', ister: ['KL'] },
      { uyum: Object.assign({}, VARSAYILAN_UYUM, { enAzKat: 0.7 }) }).kat);
  ekle('K7 enCokKat kuraldan okunur (0,8)', 0.8,
    uyumKatsayisi('STP', { ad: 'STP', ister: ['STP'] },
      { uyum: Object.assign({}, VARSAYILAN_UYUM, { enCokKat: 0.8 }) }).kat);
  ekle('K7 reyting 0 artik 50 sayilmaz', true, reytingSifirDenetimi());

   
  const idsiz = [];
  for (let i = 0; i < 12; i++) {
    idsiz.push({ ad: 'Idsiz ' + i, mevki: 'STP', reyting: 70, hucum: 70,
      orta: 70, defans: 70, kaleci: 10, hiz: 70, deger: 5 });
  }
  ekle('K8 12 idsiz oyuncu -> cikti 12', 12, uyumuUygula(idsiz, k, d442).length);

  

  {
    const d433 = dizilisBul('433');
    const MEV = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'OS', 'OS', 'OS', 'SNT', 'SNT', 'SNT', 'OS', 'SNT', 'STP'];
    const kadro = MEV.map((m, i) => ({ id: 'z' + i, ad: 'Z' + i, mevki: m, reyting: 70, hucum: 70, orta: 70, defans: 70, kaleci: m === 'KL' ? 80 : 10, hiz: 70 }));
    const damgali = kadro.slice(0, 5).map((o, i) => Object.assign({}, o, { _yuva: d433.yuvalar[i], _dizilisKod: '433' }));
    const on = damgali.concat(kadro.slice(5, 11));
    const satir = sahayaDiz(on, k);
    const adlar = l => l.map(y => y.ad + '@' + y.x + ',' + y.y).sort().join(' ');
    ekle('A: yarim dizilis (yalniz arka besli damgali) kullanicinin sectigi 4-3-3 yuvalariyla dizilir', adlar(d433.yuvalar), adlar(satir.map(x => x.yuva).filter(Boolean)));
  }

  return s;
}



function reytingSifirDenetimi() {
  const k = { uyum: Object.assign({}, VARSAYILAN_UYUM) };
  const iki = [
    { id: 'z0', ad: 'Sifir', mevki: 'STP', reyting: 0 },
    { id: 'z1', ad: 'Bir', mevki: 'STP', reyting: 1 },
  ];
   
  const satirlar = sahayaDiz(iki, k, { yuvalar: [{ ad: 'STP', ister: ['STP'] }] });
  return !!satirlar[0].oyuncu && satirlar[0].oyuncu.id === 'z1';
}

 
function ornekOnbir() {
  const mevkiler = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'SLK', 'OS', 'OS',
    'SGK', 'SNT', 'SNT'];
  return mevkiler.map((m, i) => ({
    id: 's' + i, ad: 'Sınama ' + i, mevki: m, reyting: 70 + (i % 7),
    hucum: 60 + i, orta: 60 + i, defans: 60 + i,
    kaleci: m === 'KL' ? 75 : 10, hiz: 70, deger: 5,
  }));
}

function kisaAd(o) {
  const ad = String((o && o.ad) || '-');
  const parcalar = ad.split(' ');
  return parcalar[parcalar.length - 1];
}

 
 
export function katYazisi(kat) {
  const v = Number(kat); if (!Number.isFinite(v)) return '∞';
  const r = Math.round(v * 100) / 100;
  return String(v < 1 && r >= 1 ? 0.99 : r).replace('.', ',');
}

function sayiTR(x) {
  const v = Number(x);
  if (!Number.isFinite(v)) return '∞';
  return (Math.round(v * 100) / 100).toString().replace('.', ',');
}
