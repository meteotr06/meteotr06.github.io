 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { mevkiGrubu } from './veri.js?v=143066390915068';
import { dizilisBul } from './dizilis.js?v=143066390915068';
import { karakter } from './kisilik.js?v=143066390915068';

 
const GRUP_SIRA = ['KL', 'DEF', 'OS', 'FOR'];



export const VARSAYILAN_MORAL = {
   
  acik: true,

   
   
   
   
  pencere: 6,
   
   
   
  sonmeKat: 0.70,
   
   
   
   
  guvenK: 2,

   
  formTaban: 50,        
  formYayilim: 30,      
   
   
   
   
   
   
  formEnAz: 15,
  formEnCok: 95,
   
   
   
   
   
   
   
   
   
   
   
  enAzSapmaKipi: 'oran',    
  enAzSapmaOrani: 0.15,
  enAzSapma: 0.15,          
   
   
   
   
   
   
  enAzGrupOyuncu: 3,

   
   
   
   
   
   
  katkiPuanlari: {
    gol: 1.00,
    asist: 0.60,
    sari: -0.25,
    kirmizi: -1.00,
    galibiyet: 0.50,
    beraberlik: 0.20,
    maglubiyet: 0.00,
     
    temizKale: { KL: 1.00, DEF: 0.70, OS: 0.20, FOR: 0.00 },
     
    yenenGol: { KL: -0.35, DEF: -0.25, OS: -0.08, FOR: 0.00 },
  },

   
  moralTaban: 60,       
  moralYayilim: 35,     
  moralEnAz: 25,
  moralEnCok: 95,
   
   
  agirliklar: { sonuc: 0.45, mevkiUyumu: 0.30, oynamaSuresi: 0.25 },
   
   
   
   
   
   
   
   
   
   
   
   
  enAzBilesenAgirligi: 0.60,
   
   
   
   
  oynamaBeklentisi: 0.55,
   
   
   
   
  uyumPuanlari: { tam: 1.00, ikincil: 0.85, komsu: 0.45, yabanci: 0.20, kaleci: 0.00 },
   
   
   
   
   
   
   
   
   
   
   
   
  uyumVeriYoksaDus: false,
   
   
   
   
   
   
   
   
   
   
  uyumKaynagi: 'oto',

   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  formGucEtkisi: 0.12,
  moralGucEtkisi: 0.06,
  gucCarpanEnAz: 0.88,    
  gucCarpanEnCok: 1.12,

   
   
   
   
   
   
   
   
   
   
   
   
   
  rehavetAcik: true,
  rehavetEsik: 85,
  rehavetKat: 3,
  rehavetProfesyonellik: 0.5,
  ozellikTavan: 99,       

   
   
   
   
   
   
   
   
   
   
   
  formDegerEtkisi: 0.30,
  moralDegerEtkisi: 0.20,
  degerCarpanEnAz: 0.80,
  degerCarpanEnCok: 1.25,

   
   
   
   
  formBantlari: [[80, 'Uçuşta'], [62, 'İyi'], [42, 'Normal'], [28, 'Düşük'], [0, 'Dipte']],
  moralBantlari: [[85, 'Coşkulu'], [70, 'Mutlu'], [52, 'Normal'], [38, 'Küskün'], [0, 'İsyanda']],
};



function sayi(deger, varsayilan) {
  const v = Number(deger);
  if (isFinite(v)) return v;
  const y = Number(varsayilan);
  return isFinite(y) ? y : 0;
}



function sinirla(x, enAz, enCok, yedek) {
  let v = Number(x);
  if (!isFinite(v)) v = Number(yedek);
  if (!isFinite(v)) v = Number(enAz);
  if (!isFinite(v)) return 0;
  const a = Number(enAz), b = Number(enCok);
  if (!isFinite(a) || !isFinite(b)) return v;
   
   
  const alt = Math.min(a, b), ust = Math.max(a, b);
  return v < alt ? alt : (v > ust ? ust : v);
}

 
function yuvarla6(v) { return Math.round(v * 1e6) / 1e6; }
 
function yuvarla3(v) { return Math.round(v * 1000) / 1000; }

 
function kuralAl(kurallar) {
  const m = (kurallar || {}).moral;
  if (!m || typeof m !== 'object') return VARSAYILAN_MORAL;
   
   
  return Object.assign({}, VARSAYILAN_MORAL, m);
}



export function moralAcikMi(kurallar) { return !!kuralAl(kurallar).acik; }



function uyumSahibi(kurallar, m) {
  const k = (m || VARSAYILAN_MORAL).uyumKaynagi || 'oto';
  if (k === 'kendi') return 'kendi';
  if (k === 'uyum') return 'uyum';
  if (k === 'yok') return 'yok';
   
  const u = (kurallar || {}).uyum;
  return (u && typeof u === 'object' && u.acik) ? 'uyum' : 'kendi';
}



export function kuralImzasi(kurallar) {
  const m = kuralAl(kurallar);
  const metin = duzenliJson({ m, uyumSahibi: uyumSahibi(kurallar, m) });
  let h = 0x811c9dc5;                                   
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
}

 
function duzenliJson(d) {
  if (Array.isArray(d)) return '[' + d.map(duzenliJson).join(',') + ']';
  if (d && typeof d === 'object') {
    return '{' + Object.keys(d).sort()
      .map(k => JSON.stringify(k) + ':' + duzenliJson(d[k])).join(',') + '}';
  }
  return JSON.stringify(d === undefined ? null : d);
}



function dizilisYuvalari(kod) {
  if (!kod) return null;
  const d = dizilisBul(kod);
  if (!d || d.kod !== kod || !Array.isArray(d.yuvalar) || !d.yuvalar.length) return null;
  return d.yuvalar;
}



function onbirCozumle(liste, dizilisKodu) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const cetvel = dizilisYuvalari(dizilisKodu);
  const kimlikler = [];
  const yuvalar = {};           
  let yuvaSayisi = 0;
  for (const x of liste) {
    if (x && typeof x === 'object') {
      const id = x.id;
      kimlikler.push(id);
      let y = null;
      const dogrudan = x._yuva || x.yuva;
      if (dogrudan && typeof dogrudan === 'object' && Array.isArray(dogrudan.ister)) {
        y = dogrudan;
      } else {
        const i = Number(x.yuvaIndis !== undefined ? x.yuvaIndis
          : (typeof x.yuva === 'number' ? x.yuva : NaN));
        if (isFinite(i) && cetvel && i >= 0 && i < cetvel.length) y = cetvel[i];
      }
      if (y && id !== undefined && id !== null) { yuvalar[id] = y; yuvaSayisi++; }
    } else {
      kimlikler.push(x);
    }
  }
  return { kimlikler, yuvalar, yuvaBilgisi: yuvaSayisi > 0 };
}



export function yuvaUyumu(oyuncu, yuva, m) {
  const u = (m || VARSAYILAN_MORAL).uyumPuanlari || VARSAYILAN_MORAL.uyumPuanlari;
  if (!oyuncu || !yuva || !Array.isArray(yuva.ister) || !yuva.ister.length) return null;
  const i = yuva.ister.indexOf(oyuncu.mevki);
  if (i === 0) return Number(u.tam);
  if (i > 0) return Number(u.ikincil);
  const a = mevkiGrubu(oyuncu.mevki);
  const b = mevkiGrubu(yuva.ister[0]);
   
  if (a === 'KL' || b === 'KL') return Number(u.kaleci);
  const mesafe = Math.abs(GRUP_SIRA.indexOf(a) - GRUP_SIRA.indexOf(b));
  return mesafe <= 1 ? Number(u.komsu) : Number(u.yabanci);
}



export function macHamKatkisi(mac, oyuncu, evMi, m) {
  const p = (m || VARSAYILAN_MORAL).katkiPuanlari || VARSAYILAN_MORAL.katkiPuanlari;
  const grup = mevkiGrubu(oyuncu.mevki);
  const benim = evMi ? Number(mac.evGol) || 0 : Number(mac.depGol) || 0;
  const rakip = evMi ? Number(mac.depGol) || 0 : Number(mac.evGol) || 0;

  let ham = benim > rakip ? Number(p.galibiyet) || 0
    : (benim < rakip ? Number(p.maglubiyet) || 0 : Number(p.beraberlik) || 0);

  for (const o of (mac.olaylar || [])) {
    if (o.tur === 'gol') {
      if (o.oyuncuId === oyuncu.id) ham += Number(p.gol) || 0;
      if (o.asistId === oyuncu.id) ham += Number(p.asist) || 0;
    } else if (o.oyuncuId === oyuncu.id) {
      if (o.tur === 'sari') ham += Number(p.sari) || 0;
      else if (o.tur === 'kirmizi') ham += Number(p.kirmizi) || 0;
    }
  }

  if (rakip === 0) ham += Number((p.temizKale || {})[grup]) || 0;
  else ham += rakip * (Number((p.yenenGol || {})[grup]) || 0);

   
   
   
   
  return yuvarla6(ham);
}

 
export function bosDurum(kurallar, oyuncu) {
  const m = kuralAl(kurallar);
  return {
    id: oyuncu ? oyuncu.id : null,
    ad: oyuncu ? oyuncu.ad : '',
    takim: null,
    mevki: oyuncu ? oyuncu.mevki : null,
    grup: oyuncu ? mevkiGrubu(oyuncu.mevki) : null,
    form: sayi(m.formTaban, VARSAYILAN_MORAL.formTaban), formTemel: true,
    moral: sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban), moralTemel: true,
    oynanan: 0, pencereMac: 0, katildigiHafta: null,
    ortHam: null, grupOrt: null, grupSapma: null, formOlcek: null,
    z: 0, formGuven: 0,
    sonucBileseni: null, uyumBileseni: null, sureBileseni: null,
    uyumOlculdu: false, uyumSahibi: 'kendi',
    moralSapma: 0, moralGuven: 0, bilesenPayi: 0, moralPaydasi: null,
    gucCarpani: 1, degerCarpani: 1,
  };
}



export function gucCarpani(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durum) return 1;
   
   
   
  const f = (sayi(durum.form, m.formTaban) - sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) / 100;
   
  const o = (rehavetHam(durum, m).etkin - sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) / 100;
  const c = 1 + f * sayi(m.formGucEtkisi, 0) + o * sayi(m.moralGucEtkisi, 0);
  return Math.round(sinirla(c,
    sayi(m.gucCarpanEnAz, VARSAYILAN_MORAL.gucCarpanEnAz),
    sayi(m.gucCarpanEnCok, VARSAYILAN_MORAL.gucCarpanEnCok), 1) * 10000) / 10000;
}



const _profOnbellek = new Map();
function profesyonellikOku(id) {
  if (id === null || id === undefined) return 10;
  const k = String(id);
  let p = _profOnbellek.get(k);
  if (p === undefined) {
    p = Number(karakter({ id }).profesyonellik) || 10;
    if (_profOnbellek.size > 60000) _profOnbellek.clear();
    _profOnbellek.set(k, p);
  }
  return p;
}

 
function rehavetHam(durum, m) {
  const moral = sayi(durum && durum.moral, m.moralTaban);
  const esik = sayi(m.rehavetEsik, VARSAYILAN_MORAL.rehavetEsik)
    + (profesyonellikOku(durum && durum.id) - 10) * sayi(m.rehavetProfesyonellik, VARSAYILAN_MORAL.rehavetProfesyonellik);
  const acik = !!m.acik && !!m.rehavetAcik && !!durum;
  if (!acik || !(moral > esik)) return { acik, esik, moral, etkin: moral, rehavette: false };
  const kat = Math.max(0, sayi(m.rehavetKat, VARSAYILAN_MORAL.rehavetKat));
  const etkin = Math.max(sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz), esik - (moral - esik) * kat);
  return { acik, esik, moral, etkin, rehavette: true };
}



export function rehavetBilgisi(durum, kurallar) {
  const r = rehavetHam(durum, kuralAl(kurallar));
  const y2 = v => Math.round(v * 100) / 100;
  return { rehavette: r.rehavette, esik: y2(r.esik), moral: y2(r.moral), etkinMoral: y2(r.etkin) };
}



export function degerCarpani(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durum) return 1;
   
   
  const f = (sayi(durum.form, m.formTaban) - sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) / 100;
  const o = (sayi(durum.moral, m.moralTaban) - sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) / 100;
  const c = 1 + f * sayi(m.formDegerEtkisi, 0) + o * sayi(m.moralDegerEtkisi, 0);
  return Math.round(sinirla(c,
    sayi(m.degerCarpanEnAz, VARSAYILAN_MORAL.degerCarpanEnAz),
    sayi(m.degerCarpanEnCok, VARSAYILAN_MORAL.degerCarpanEnCok), 1) * 10000) / 10000;
}



export function uclar(kurallar) {
  const m = kuralAl(kurallar);
  const ag = m.agirliklar || VARSAYILAN_MORAL.agirliklar;
  const s = Math.max(0, sayi(ag.sonuc, 0));
  const uy = uyumSahibi(kurallar, m) === 'kendi' ? Math.max(0, sayi(ag.mevkiUyumu, 0)) : 0;
  const sr = Math.max(0, sayi(ag.oynamaSuresi, 0));
  const hepsi = s + uy + sr;
  const fT = sayi(m.formTaban, VARSAYILAN_MORAL.formTaban);
  const fY = sayi(m.formYayilim, VARSAYILAN_MORAL.formYayilim);
  const mT = sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban);
  const mY = sayi(m.moralYayilim, VARSAYILAN_MORAL.moralYayilim);
   
   
  const sapmaEnCok = hepsi > 0 ? s / hepsi : 0;
  const formEnAz = fT - fY, formEnCok = fT + fY;
  const moralEnAz = mT - mY, moralEnCok = mT + mY * sapmaEnCok;
  const d4 = v => Math.round(v * 10000) / 10000;
  const c = (form, moral, fa, ma) => d4(1
    + (form - fT) / 100 * sayi(m[fa], 0)
    + (moral - mT) / 100 * sayi(m[ma], 0));
   
   
   
   
  let gMoralEnCok = moralEnCok, gMoralEnAz = moralEnAz;
  if (m.acik && m.rehavetAcik) {
    const rE = sayi(m.rehavetEsik, VARSAYILAN_MORAL.rehavetEsik), rP = sayi(m.rehavetProfesyonellik, VARSAYILAN_MORAL.rehavetProfesyonellik);
    const rK = Math.max(0, sayi(m.rehavetKat, VARSAYILAN_MORAL.rehavetKat)), taban = sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz);
    const eUst = Math.max(rE + 10 * rP, rE - 9 * rP), eAlt = Math.min(rE + 10 * rP, rE - 9 * rP);
    const etkin = (x, E) => x <= E ? x : Math.max(taban, E - (x - E) * rK);
    gMoralEnCok = Math.min(moralEnCok, eUst);
    gMoralEnAz = Math.min(etkin(moralEnAz, eAlt), etkin(moralEnCok, eAlt));
  }
  return {
    formEnAz: d4(formEnAz), formEnCok: d4(formEnCok),
    moralEnAz: d4(moralEnAz), moralEnCok: d4(moralEnCok),
    gucEnAz: c(formEnAz, gMoralEnAz, 'formGucEtkisi', 'moralGucEtkisi'),
    gucEnCok: c(formEnCok, gMoralEnCok, 'formGucEtkisi', 'moralGucEtkisi'),
    degerEnAz: c(formEnAz, moralEnAz, 'formDegerEtkisi', 'moralDegerEtkisi'),
    degerEnCok: c(formEnCok, moralEnCok, 'formDegerEtkisi', 'moralDegerEtkisi'),
  };
}



export function durumlariHesapla(lig, kurallar) {
  const m = kuralAl(kurallar);
  const sahip = uyumSahibi(kurallar, m);
  const imza = kuralImzasi(kurallar);
  const bos = {
    hafta: 0, durumlar: {}, gruplar: {},
    eksik: { onbirYok: 0, uyumYok: 0, maclar: 0, cifteKayit: 0 },
    notlar: [], uyumSahibi: sahip, kuralImza: imza, acik: !!m.acik,
  };
  if (!lig || !Array.isArray(lig.takimlar)) return bos;

  const sonuclar = (lig.sonuclar || []).slice()
    .sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
  const eksik = { onbirYok: 0, uyumYok: 0, maclar: sonuclar.length, cifteKayit: 0 };
  const notlar = [];
  if (sahip !== 'kendi') {
    notlar.push('Mevki uyumu bu modülde İŞLENMEDİ (uyumKaynagi="' + (m.uyumKaynagi || 'oto')
      + '" → sahip: ' + sahip + '). Sebep: uyum.js aynı uyumsuzluğu doğrudan '
      + 'özelliklere uyguluyor; ikisi birden işlese ceza iki kat inerdi.');
  }
   
   
  const pencere = Math.max(1, Math.round(sayi(m.pencere, VARSAYILAN_MORAL.pencere)));
  const kat = sinirla(m.sonmeKat, 0.01, 1, VARSAYILAN_MORAL.sonmeKat);
  const guvenK = Math.max(0, sayi(m.guvenK, VARSAYILAN_MORAL.guvenK));

   
  const takimMaclari = {};
  for (const t of lig.takimlar) takimMaclari[t.id] = [];
  for (const s of sonuclar) {
    if (takimMaclari[s.ev]) takimMaclari[s.ev].push({ mac: s, evMi: true });
    if (takimMaclari[s.dep]) takimMaclari[s.dep].push({ mac: s, evMi: false });
  }

   
   
   
   
   
  const ara = [];
  const goruldu = new Set();
  for (const t of lig.takimlar) {
    const macesi = takimMaclari[t.id] || [];
     
     
     
     
     
     
     
    const cozumlu = macesi.map(kayit => {
      const mac = kayit.mac;
      const kod = kayit.evMi ? mac.evDizilis : mac.depDizilis;
      

      const onbirKaydi = kayit.evMi
        ? (mac.evOnbir || mac.evOnbirId)
        : (mac.depOnbir || mac.depOnbirId);
      const c = onbirCozumle(onbirKaydi, kod);
      if (!c) eksik.onbirYok++;
      else if (!c.yuvaBilgisi) eksik.uyumYok++;
      const benim = kayit.evMi ? Number(mac.evGol) || 0 : Number(mac.depGol) || 0;
      const rakip = kayit.evMi ? Number(mac.depGol) || 0 : Number(mac.evGol) || 0;
      return {
        mac, evMi: kayit.evMi, hafta: Number(mac.hafta) || 0,
        kimlikler: c ? c.kimlikler : null,
         
        yuvalar: (c && c.yuvaBilgisi) ? c.yuvalar : null,
        sonucPuani: benim > rakip ? 1 : (benim < rakip ? 0 : 0.5),
      };
    });
    for (const oyuncu of (t.kadro || [])) {
      if (!oyuncu || oyuncu.id === undefined || oyuncu.id === null) continue;
       
       
      if (goruldu.has(oyuncu.id)) { eksik.cifteKayit++; continue; }
      goruldu.add(oyuncu.id);

       
       
       
       
       
       
       
       
       
       
      

      const katildiHam = Number(oyuncu.katildigiHafta);
      const sezonUyar = !oyuncu.katildigiSezon || !lig.sezon || oyuncu.katildigiSezon === lig.sezon;
      const gelecekte = isFinite(katildiHam) && katildiHam > (Number(lig.oynananHafta) || 0) + 1;
      const katildi = (sezonUyar && !gelecekte) ? katildiHam : NaN;
      const uygun = (isFinite(katildi) && katildi > 0)
        ? cozumlu.filter(k => k.hafta >= katildi) : cozumlu;
      const son = uygun.slice(-pencere).reverse();    

      let hamTop = 0, hamPay = 0;         
      let sureTop = 0, surePay = 0;       
      let uyumTop = 0, uyumPay = 0;       
      let sonucTop = 0, sonucPay = 0;     
      let oynanan = 0;

      son.forEach((kayit, i) => {
        const w = Math.pow(kat, i);
        const mac = kayit.mac;

         
        sonucTop += w * kayit.sonucPuani;
        sonucPay += w;

         
         
        if (!kayit.kimlikler) return;
        

        const eksikL = kayit.evMi ? mac.evEksikId : mac.depEksikId;
        if (Array.isArray(eksikL) && eksikL.indexOf(oyuncu.id) >= 0) return;
        surePay += w;
        if (kayit.kimlikler.indexOf(oyuncu.id) < 0) return;    

        oynanan++;
        sureTop += w;
        hamTop += w * macHamKatkisi(mac, oyuncu, kayit.evMi, m);
        hamPay += w;

         
         
        if (!kayit.yuvalar) return;
        const yuva = kayit.yuvalar[oyuncu.id];
        if (!yuva) return;
        const u = yuvaUyumu(oyuncu, yuva, m);
        if (u === null) return;
        uyumTop += w * u;
        uyumPay += w;
      });

      ara.push({
        oyuncu, id: oyuncu.id, takim: t.id, grup: mevkiGrubu(oyuncu.mevki),
        pencereMac: son.length, oynanan,
        katildigiHafta: (isFinite(katildi) && katildi > 0) ? katildi : null,
        ortHam: hamPay > 0 ? yuvarla6(hamTop / hamPay) : null,
        sonuc: sonucPay > 0 ? sonucTop / sonucPay : null,
        sure: surePay > 0 ? sureTop / surePay : null,
        uyum: uyumPay > 0 ? uyumTop / uyumPay : null,
      });
    }
  }

   
   
  const gruplar = {};
   
   
  const takimSayisi = lig.takimlar.length || 2;
  const enAzGrup = Math.max(2, Math.min(
    Math.round(sayi(m.enAzGrupOyuncu, VARSAYILAN_MORAL.enAzGrupOyuncu)), takimSayisi));
  for (const grup of GRUP_SIRA) {
    const d = ara.filter(x => x.grup === grup && x.ortHam !== null).map(x => x.ortHam);
    if (d.length < enAzGrup) {
      gruplar[grup] = { n: d.length, enAz: enAzGrup, ort: null, sapma: null,
        olcekTabani: null, olculdu: false };
      continue;
    }
    const ort = d.reduce((a, b) => a + b, 0) / d.length;
    const vary = d.reduce((a, b) => a + (b - ort) * (b - ort), 0) / d.length;
     
     
     
    const olcekTabani = d.reduce((a, b) => a + Math.abs(b), 0) / d.length;
    gruplar[grup] = {
      n: d.length, enAz: enAzGrup,
      ort: yuvarla6(ort),
      sapma: yuvarla6(Math.sqrt(vary)),
      olcekTabani: yuvarla6(olcekTabani),
      olculdu: true,
    };
  }

   
  const durumlar = {};
  const ag = m.agirliklar || VARSAYILAN_MORAL.agirliklar;
  const beklenti = sinirla(m.oynamaBeklentisi, 0.01, 1, VARSAYILAN_MORAL.oynamaBeklentisi);
   
   
  const agEtkin = {
    sonuc: Math.max(0, sayi(ag.sonuc, 0)),
    mevkiUyumu: sahip === 'kendi' ? Math.max(0, sayi(ag.mevkiUyumu, 0)) : 0,
    oynamaSuresi: Math.max(0, sayi(ag.oynamaSuresi, 0)),
  };
  const agHepsi = agEtkin.sonuc + agEtkin.mevkiUyumu + agEtkin.oynamaSuresi;
  const esik = sayi(m.enAzBilesenAgirligi, 0);

  for (const x of ara) {
    const g = gruplar[x.grup] || { olculdu: false };
    const d = bosDurum(kurallar, x.oyuncu);
    d.takim = x.takim;
    d.oynanan = x.oynanan;
    d.pencereMac = x.pencereMac;
    d.katildigiHafta = x.katildigiHafta;
    d.uyumSahibi = sahip;
    d.ortHam = x.ortHam;                   
    d.grupOrt = g.ort === undefined ? null : g.ort;
    d.grupSapma = g.sapma === undefined ? null : g.sapma;

     
    if (x.ortHam !== null && g.olculdu) {
       
       
      const kipOran = (m.enAzSapmaKipi || VARSAYILAN_MORAL.enAzSapmaKipi) !== 'mutlak';
      const taban = kipOran
        ? Math.abs(sayi(m.enAzSapmaOrani, VARSAYILAN_MORAL.enAzSapmaOrani)) * g.olcekTabani
        : Math.abs(sayi(m.enAzSapma, VARSAYILAN_MORAL.enAzSapma));
       
       
      const olcek = Math.max(g.sapma, taban, 1e-9);
      const z = sinirla((x.ortHam - g.ort) / olcek, -1, 1, 0);
      const guven = (x.oynanan + guvenK) > 0 ? x.oynanan / (x.oynanan + guvenK) : 0;
      d.formOlcek = yuvarla6(olcek);
      d.z = yuvarla3(z);
      d.formGuven = yuvarla3(guven);
      d.form = Math.round(sinirla(
        sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)
        + sayi(m.formYayilim, VARSAYILAN_MORAL.formYayilim) * z * guven,
        sayi(m.formEnAz, VARSAYILAN_MORAL.formEnAz),
        sayi(m.formEnCok, VARSAYILAN_MORAL.formEnCok),
        sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) * 10) / 10;
      d.formTemel = false;
    }

     
     
     
     
     
     
     
    const bilesen = [];    
    if (x.sonuc !== null) {
      bilesen.push([agEtkin.sonuc, (x.sonuc - 0.5) / 0.5]);
      d.sonucBileseni = yuvarla3(x.sonuc);
    }
    if (x.uyum !== null) {
       
       
      bilesen.push([agEtkin.mevkiUyumu, x.uyum - 1]);
      d.uyumBileseni = yuvarla3(x.uyum);
      d.uyumOlculdu = true;
    }
    if (x.sure !== null) {
      const oran = Math.min(1, x.sure / beklenti);
      bilesen.push([agEtkin.oynamaSuresi, oran - 1]);
      d.sureBileseni = yuvarla3(x.sure);
    }
     
     
     
     
     
     
    const olculenAg = bilesen.reduce((a, b) => a + b[0], 0);
    const payda = m.uyumVeriYoksaDus ? olculenAg : agHepsi;
    const pay = agHepsi > 0 ? olculenAg / agHepsi : 0;
    d.bilesenPayi = yuvarla3(pay);
    d.moralPaydasi = yuvarla3(payda);
    if (olculenAg > 0 && payda > 0 && pay >= esik) {
      const sapma = sinirla(
        bilesen.reduce((a, b) => a + b[0] * b[1], 0) / payda, -1, 1, 0);
      const macN = x.pencereMac;
      const guven = macN > 0 ? macN / (macN + guvenK) : 0;
      d.moralSapma = yuvarla3(sapma);
      d.moralGuven = yuvarla3(guven);
      d.moral = Math.round(sinirla(
        sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)
        + sayi(m.moralYayilim, VARSAYILAN_MORAL.moralYayilim) * sapma * guven,
        sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz),
        sayi(m.moralEnCok, VARSAYILAN_MORAL.moralEnCok),
        sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) * 10) / 10;
      d.moralTemel = macN === 0;
    }

    d.gucCarpani = gucCarpani(d, kurallar);
    d.degerCarpani = degerCarpani(d, kurallar);
    durumlar[x.id] = d;
  }

  if (eksik.cifteKayit > 0) {
    notlar.push(eksik.cifteKayit + ' oyuncu birden fazla kadroda görünüyor '
      + '("bir oyuncu tek takımda" kuralı kırılmış); ilk kadro kullanıldı.');
  }
  return {
    hafta: Number(lig.oynananHafta) || 0, durumlar, gruplar, eksik, notlar,
    uyumSahibi: sahip, kuralImza: imza, acik: !!m.acik,
  };
}



export function defteriYenile(lig, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik) {
    if (lig) lig.moralDefteri = null;
    return {
      hafta: Number((lig || {}).oynananHafta) || 0, durumlar: null, gruplar: {},
      eksik: { onbirYok: 0, uyumYok: 0, maclar: 0, cifteKayit: 0 },
      notlar: ['kurallar.moral.acik = false: defter yazılmadı, lig.moralDefteri '
        + 'silindi (piyasa.js kendi performans terimini kullanmaya devam etsin).'],
      kapali: true, acik: false, surum: 2, kuralImza: kuralImzasi(kurallar),
    };
  }
  const defter = durumlariHesapla(lig, kurallar);
  defter.surum = 2;
  if (lig) lig.moralDefteri = defter;
  return defter;
}



export function defterTaze(lig, kurallar) {
  const m = kuralAl(kurallar);
  const defter = (lig || {}).moralDefteri;
  if (!m.acik) {
    return defter
      ? { taze: false, sebep: 'moral kapalı ama defter yazılı duruyor.' }
      : { taze: true, sebep: 'moral kapalı, defter yok — doğru hâl.' };
  }
  if (!defter || !defter.durumlar) return { taze: false, sebep: 'defter yok.' };
  const hafta = Number((lig || {}).oynananHafta) || 0;
  if (Number(defter.hafta) !== hafta) {
    return { taze: false, sebep: 'defter ' + defter.hafta + '. haftaya ait, lig '
      + hafta + '. haftada.' };
  }
  const imza = kuralImzasi(kurallar);
  if (defter.kuralImza !== imza) {
    return { taze: false, sebep: 'kurallar değişti (imza ' + defter.kuralImza
      + ' ≠ ' + imza + '): defterdeki çarpanlar ESKİ kuralla hesaplanmış.' };
  }
  return { taze: true, sebep: 'hafta ve kural imzası uyuyor.' };
}



export function oyuncuDurumu(lig, oyuncuId, kurallar, oyuncu) {
  const d = ((lig || {}).moralDefteri || {}).durumlar || {};
  return d[oyuncuId] || bosDurum(kurallar, oyuncu);
}



export function onbiriUygula(onbir, durumlar, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durumlar || !Array.isArray(onbir) || !onbir.length) return onbir;
   
   
   
   
  if (onbir.every(o => o && o.formluKopya)) return onbir;
  const tavan = sayi(m.ozellikTavan, VARSAYILAN_MORAL.ozellikTavan);
  const olcekle = (v, c) => {
    const x = Number(v);
    if (!isFinite(x)) return v;
    return Math.round(Math.min(tavan, Math.max(1, x * c)) * 10) / 10;
  };
  return onbir.map(o => {
    const d = o ? durumlar[o.id] : null;
    const c = d ? sayi(d.gucCarpani, 1) : 1;
    if (!o || c === 1) return o;
    return Object.assign({}, o, {
      hucum: olcekle(o.hucum, c),
      orta: olcekle(o.orta, c),
      defans: olcekle(o.defans, c),
      kaleci: olcekle(o.kaleci, c),
      hiz: olcekle(o.hiz, c),
      reyting: olcekle(o.reyting, c),
      formluKopya: true,
      formCarpani: c,
      hamReyting: Number(o.reyting) || 0,
    });
  });
}



function bant(deger, bantlar, temelMi) {
  if (temelMi) return '—';
  const v = Number(deger);
  if (!isFinite(v)) return '—';
  const cetvel = (Array.isArray(bantlar) ? bantlar : [])
    .filter(b => Array.isArray(b) && b.length >= 2 && isFinite(Number(b[0])))
    .slice().sort((a, b) => Number(b[0]) - Number(a[0]));
  for (const [enAz, yazi] of cetvel) {
    if (v >= Number(enAz)) return yazi;
  }
  return '—';
}

 
export function formYazisi(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!durum) return '—';
  return bant(Number(durum.form), m.formBantlari, durum.formTemel);
}

 
export function moralYazisi(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!durum) return '—';
  return bant(Number(durum.moral), m.moralBantlari, durum.moralTemel);
}



export function takimOzeti(lig, takimId, kurallar) {
  const t = ((lig || {}).takimlar || []).find(x => x.id === takimId);
  const defter = (lig || {}).moralDefteri || {};
  const d = defter.durumlar || {};
  const liste = ((t || {}).kadro || []).map(o => o && d[o.id]).filter(Boolean);
  const bos = {
    n: 0, nForm: 0, nMoral: 0, ortForm: null, ortMoral: null,
    enDusukMoral: null, enYuksekForm: null,
    formOlculdu: false, moralOlculdu: false, olculdu: false,
    defterVar: !!defter.durumlar,
  };
  if (!liste.length) return bos;

  const formlu = liste.filter(x => !x.formTemel);
  const moralli = liste.filter(x => !x.moralTemel);
  const ort = (kayitlar, alan) => kayitlar.length
    ? Math.round(kayitlar.reduce((a, x) => a + sayi(x[alan], 0), 0) / kayitlar.length * 10) / 10
    : null;
   
   
  const enKucuk = moralli.length
    ? moralli.slice().sort((a, b) => sayi(a.moral, 0) - sayi(b.moral, 0))[0] : null;
  const enBuyuk = formlu.length
    ? formlu.slice().sort((a, b) => sayi(b.form, 0) - sayi(a.form, 0))[0] : null;
  return {
    n: liste.length,
    nForm: formlu.length,
    nMoral: moralli.length,
    ortForm: ort(formlu, 'form'),
    ortMoral: ort(moralli, 'moral'),
    enDusukMoral: enKucuk,
    enYuksekForm: enBuyuk,
    formOlculdu: formlu.length > 0,
    moralOlculdu: moralli.length > 0,
    olculdu: formlu.length > 0 || moralli.length > 0,
    defterVar: !!defter.durumlar,
  };
}



export function kuralDenetimi(kurallar) {
  const m = kuralAl(kurallar);
  const uyari = [];

   
   
   
   
  const sayiAlanlari = ['pencere', 'sonmeKat', 'guvenK', 'formTaban', 'formYayilim',
    'formEnAz', 'formEnCok', 'enAzSapma', 'enAzSapmaOrani', 'enAzGrupOyuncu',
    'moralTaban', 'moralYayilim', 'moralEnAz', 'moralEnCok', 'enAzBilesenAgirligi',
    'oynamaBeklentisi', 'formGucEtkisi', 'moralGucEtkisi', 'gucCarpanEnAz',
    'gucCarpanEnCok', 'ozellikTavan', 'formDegerEtkisi', 'moralDegerEtkisi',
    'degerCarpanEnAz', 'degerCarpanEnCok', 'rehavetEsik', 'rehavetKat', 'rehavetProfesyonellik'];
  const bozuk = sayiAlanlari.filter(a => !isFinite(Number(m[a])));
  if (bozuk.length) {
    uyari.push('Şu kural değerleri SAYI DEĞİL, varsayılanları kullanıldı: '
      + bozuk.join(', ') + '. (Ondalık ayırıcı virgül mü yazıldı? Number("0,70") '
      + 'NaN verir.)');
  }
  const agir = m.agirliklar || {};
  for (const a of ['sonuc', 'mevkiUyumu', 'oynamaSuresi']) {
    if (!isFinite(Number(agir[a]))) {
      uyari.push('moral.agirliklar.' + a + ' sayı değil: 0 işlendi.');
    }
  }
  const ters = [['formEnAz', 'formEnCok'], ['moralEnAz', 'moralEnCok'],
    ['gucCarpanEnAz', 'gucCarpanEnCok'], ['degerCarpanEnAz', 'degerCarpanEnCok']]
    .filter(p => Number(m[p[0]]) > Number(m[p[1]]));
  if (ters.length) {
    uyari.push('Sınırlar ters girilmiş: ' + ters.map(p => p[0] + ' > ' + p[1]).join(', ')
      + '. Değerler yine [küçük, büyük] aralığına sıkıştırılıyor (eskiden HERKES '
      + 'üst sınıra oturuyordu) ama kullanıcı niyeti belirsiz.');
  }
  if (!isFinite(Number(m.enAzSapmaOrani)) || Number(m.enAzSapmaOrani) < 0) {
    uyari.push('moral.enAzSapmaOrani negatif ya da sayı değil.');
  }
  if (['oran', 'mutlak'].indexOf(m.enAzSapmaKipi) < 0) {
    uyari.push('moral.enAzSapmaKipi "' + m.enAzSapmaKipi + '": tanınmayan kip, '
      + '"oran" gibi davranılıyor. Geçerli: oran | mutlak.');
  }
  if (m.enAzSapmaKipi === 'mutlak') {
    uyari.push('moral.enAzSapmaKipi = "mutlak": katkiPuanlari\'nı topluca '
      + 'ölçeklemek (hepsini 100\'e bölmek gibi) formları DEĞİŞTİRİR, çünkü '
      + 'taban sapma sabit kalır. Ölçekten bağımsızlık için "oran" kipi.');
  }
  if (['oto', 'kendi', 'uyum', 'yok'].indexOf(m.uyumKaynagi || 'oto') < 0) {
    uyari.push('moral.uyumKaynagi "' + m.uyumKaynagi + '": tanınmayan değer, '
      + '"oto" gibi davranılıyor. Geçerli: oto | kendi | uyum | yok.');
  }
  if (m.uyumVeriYoksaDus) {
    uyari.push('moral.uyumVeriYoksaDus = true (eski davranış): dizilişi '
      + 'bilinmeyen takımların morali daha oynak olur — aynı seriden kullanıcı '
      + 'takımı ile yapay takım FARKLI moral alır.');
  }

   
   
  const u = uclar(kurallar);
  if (Number(m.formEnAz) < u.formEnAz && Number(m.formEnCok) > u.formEnCok) {
    uyari.push('formEnAz/formEnCok (' + m.formEnAz + '/' + m.formEnCok
      + ') formülün doğal aralığının (' + u.formEnAz + ' – ' + u.formEnCok
      + ') dışında: bu iki sınıra ASLA dayanılmaz, denetim()\'in form sınırı '
      + 'maddesi ölü. (Eski yorumdaki +%5,4/−%4,2 de bu yüzden yanlıştı.)');
  }
  if (Number(m.gucCarpanEnAz) < u.gucEnAz && Number(m.gucCarpanEnCok) > u.gucEnCok) {
    uyari.push('gucCarpanEnAz/EnCok (' + m.gucCarpanEnAz + '/' + m.gucCarpanEnCok
      + ') gerçek çarpan aralığının (' + u.gucEnAz + ' – ' + u.gucEnCok
      + ') dışında: erişilemez sınır, çarpan sınırı maddesi ölü.');
  }
  if (Number(m.degerCarpanEnAz) < u.degerEnAz && Number(m.degerCarpanEnCok) > u.degerEnCok) {
    uyari.push('degerCarpanEnAz/EnCok (' + m.degerCarpanEnAz + '/' + m.degerCarpanEnCok
      + ') gerçek değer çarpanı aralığının (' + u.degerEnAz + ' – ' + u.degerEnCok
      + ') dışında: erişilemez sınır. piyasa.js aynı iki sayıyı kendi bandında '
      + 'da tutuyor — tek sahip seçilmeli.');
  }

   
   
  for (const [ad, cetvel] of [['formBantlari', m.formBantlari],
    ['moralBantlari', m.moralBantlari]]) {
    if (!Array.isArray(cetvel) || !cetvel.length) {
      uyari.push('moral.' + ad + ' boş ya da dizi değil: bantlarda "—" görünür.');
      continue;
    }
    const sirali = cetvel.every((b, i) => i === 0
      || Number(cetvel[i - 1][0]) > Number(b[0]));
    if (!sirali) {
      uyari.push('moral.' + ad + ' büyükten küçüğe sıralı değil; bant() kendisi '
        + 'sıralayarak kullanıyor (eskiden HERKES en alt bantta görünürdü), '
        + 'ama cetveli düzeltmek gerekir.');
    }
    if (!cetvel.some(b => Number(b[0]) <= 0)) {
      uyari.push('moral.' + ad + ' cetvelinde en alt bant (0) yok: eşiğin '
        + 'altındaki değerler "—" görünür.');
    }
  }
  return uyari;
}



export function denetim(lig, kurallar) {
  const m = kuralAl(kurallar);
  const uyari = [];
  if (!lig) return ['Lig yok: denetlenecek bir şey bulunamadı.'];

  const defter = durumlariHesapla(lig, kurallar);
  const durumlar = Object.values(defter.durumlar);

  if (!durumlar.length) uyari.push('Hiçbir oyuncunun durumu hesaplanamadı (kadrolar boş?).');

   
  if ((Number(lig.oynananHafta) || 0) === 0) {
    const sapan = durumlar.filter(d =>
      d.form !== Number(m.formTaban) || d.moral !== Number(m.moralTaban)
      || d.gucCarpani !== 1 || d.degerCarpani !== 1);
    if (sapan.length) {
      uyari.push('Hafta 0 olmasına rağmen ' + sapan.length
        + ' oyuncunun formu/morali nötr değil (form ' + m.formTaban
        + ', moral ' + m.moralTaban + ', çarpanlar 1 olmalıydı).');
    }
  }

   
  const sinirdaForm = durumlar.filter(d =>
    d.form === Number(m.formEnAz) || d.form === Number(m.formEnCok));
  if (sinirdaForm.length) {
    uyari.push(sinirdaForm.length + ' oyuncunun formu sert sınıra dayandı ('
      + m.formEnAz + '/' + m.formEnCok + '); formülün oraya ulaşmaması gerekir.');
  }
  const sinirdaCarpan = durumlar.filter(d =>
    d.gucCarpani === Number(m.gucCarpanEnAz) || d.gucCarpani === Number(m.gucCarpanEnCok));
  if (sinirdaCarpan.length) {
    uyari.push(sinirdaCarpan.length + ' oyuncunun güç çarpanı sınıra dayandı; '
      + 'formGucEtkisi/moralGucEtkisi sınırların dışına taşıyor.');
  }
   
  if (defter.eksik.onbirYok > 0) {
    uyari.push(defter.eksik.onbirYok + ' maç-takım kaydında saha bilgisi (evOnbir/'
      + 'depOnbir) yok: o maçlarda form ve oynama süresi ÖLÇÜLEMEDİ. '
      + 'lig.js yaması uygulanmadıysa ya da lig eski kayıttan geldiyse normaldir.');
  }
  const moralYok = durumlar.filter(d => d.moralTemel && d.pencereMac > 0);
  if (moralYok.length) {
    uyari.push(moralYok.length + ' oyuncunun morali ölçülemedi (bileşen payı '
      + m.enAzBilesenAgirligi + ' eşiğinin altında), tabanda bırakıldı — '
      + 'ekranda sayı yerine "—" görünmeli.');
  }
  if (defter.eksik.uyumYok > 0) {
    uyari.push(defter.eksik.uyumYok + ' maç-takımda diziliş bilgisi yok: mevki '
      + 'uyumu ÖLÇÜLEMEDİ. Yapay takımların dizilişi olmadığı için onlar mevki '
      + 'uyumundan moral kaybetmez — kullanıcıyla yapay takım arasında eşitsizlik.');
  }
   
   
   
  for (const grup of (defter.eksik.maclar > 0 ? GRUP_SIRA : [])) {
    const g = defter.gruplar[grup];
    if (g && !g.olculdu) {
      uyari.push(grup + ' grubunda yeterli oynamış oyuncu yok (' + g.n + ' < '
        + g.enAz + '): bu grubun formu tabanda bırakıldı.');
    } else if (g && g.olculdu) {
       
      const kipOran = (m.enAzSapmaKipi || VARSAYILAN_MORAL.enAzSapmaKipi) !== 'mutlak';
      const taban = kipOran
        ? Math.abs(sayi(m.enAzSapmaOrani, VARSAYILAN_MORAL.enAzSapmaOrani)) * g.olcekTabani
        : Math.abs(sayi(m.enAzSapma, VARSAYILAN_MORAL.enAzSapma));
      if (g.sapma < taban) {
        uyari.push(grup + ' grubunun katkı sapması (' + g.sapma + ') ölçek tabanının ('
          + yuvarla3(taban) + ', kip: ' + (kipOran ? 'oran' : 'mutlak')
          + ') altında: formlar birbirine çok yakın, ölçek tabandan geliyor.');
      }
    }
  }
  if (defter.eksik.cifteKayit > 0) {
    uyari.push(defter.eksik.cifteKayit + ' oyuncu birden fazla kadroda görünüyor: '
      + '"bir oyuncu lig genelinde tek takımda" kuralı kırılmış.');
  }

   
  const ag = m.agirliklar || {};
  if (((Number(ag.sonuc) || 0) + (Number(ag.mevkiUyumu) || 0)
      + (Number(ag.oynamaSuresi) || 0)) <= 0) {
    uyari.push('moral.agirliklar toplamı sıfır: moral hiçbir zaman değişmez.');
  }
   
   
  if (defter.uyumSahibi !== 'kendi' && (Number(ag.mevkiUyumu) || 0) > 0) {
    uyari.push('moral.agirliklar.mevkiUyumu = ' + ag.mevkiUyumu + ' yazılı ama '
      + 'uyum sahibi "' + defter.uyumSahibi + '": bu ağırlık 0 işleniyor '
      + '(uyum.js aynı cezayı zaten uyguluyor, çift sayım olmasın). Ekranda '
      + 'kutunun yanında bu not görünmeli.');
  }

   
   
   
   
   
   
  if (lig.moralDefteri) {
    const taze = defterTaze(lig, kurallar);
    if (!taze.taze) uyari.push('lig.moralDefteri BAYAT: ' + taze.sebep
      + ' Maçlardan önce defteriYenile() çağrılmalı.');
  } else if (m.acik && defter.eksik.maclar > 0) {
    uyari.push('lig.moralDefteri hiç yazılmamış (' + defter.eksik.maclar
      + ' maç oynanmış): ekranda form/moral ölçülmüş olarak görünemez, '
      + 'defteriYenile() çağrılmalı.');
  }
  if (!m.acik && lig.moralDefteri) {
    uyari.push('kurallar.moral.acik = false ama lig.moralDefteri yazılı: '
      + 'piyasa.js defteri görüp kendi performans terimini 0 işler ve '
      + 'performansın fiyata etkisi TAMAMEN kaybolur. defteriYenile() çağrılmalı '
      + '(defteri siler).');
  }

   
  for (const n of (defter.notlar || [])) uyari.push('Not: ' + n);

  return uyari;
}

 
 
 
 
 
 
 
 
 
 
 
 
 

 
const SINAMA_MEVKILER = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'SLK', 'OS', 'OS',
  'SGK', 'SNT', 'SNT', 'KL', 'DOS', 'OOS', 'STP'];



function sinamaTakimi(id) {
  return {
    id, ad: 'Takım ' + id,
    kadro: SINAMA_MEVKILER.map((mevki, i) => ({
      id: id + (i + 1), ad: id + ' oyuncu ' + (i + 1), mevki,
      yas: 24, deger: 5, reyting: 70,
      hucum: 60, orta: 60, defans: 60, hiz: 60, kaleci: 50,
    })),
  };
}



function sinamaOnbiri(takim, sec) {
  const s = sec || {};
  let c = takim.kadro.slice(0, 11).map((o, i) => ({ id: o.id, yuvaIndis: i }));
  if (s.kaydir) c = c.slice(s.kaydir).concat(c.slice(0, s.kaydir));
  return s.yuvaYok ? c.map(x => x.id) : c;
}



function sinamaMaci(hafta, ev, dep, evGol, depGol, sec) {
  const s = sec || {};
  return {
    hafta, ev: ev.id, dep: dep.id, evGol, depGol,
    olaylar: s.olaylar || [],
    evOnbir: s.evOnbirYok ? null
      : sinamaOnbiri(ev, { kaydir: s.kaydir, yuvaYok: s.evYuvaYok }),
    depOnbir: s.depOnbirYok ? null
      : sinamaOnbiri(dep, { kaydir: s.kaydir, yuvaYok: s.depYuvaYok }),
    evDizilis: s.dizilis || '442',
    depDizilis: s.dizilis || '442',
  };
}



function katkiOlcekle(p, k) {
  const y = {};
  for (const a of Object.keys(p)) {
    const v = p[a];
    y[a] = (v && typeof v === 'object') ? katkiOlcekle(v, k) : Number(v) * k;
  }
  return y;
}



export function kendiSinamasi() {
  const satirlar = [];
  const ekle = (ad, gecti, beklenen, cikan, not) => satirlar.push({
    sinama: ad,
    sonuc: gecti === null ? 'bilgi' : (gecti ? 'GEÇTİ' : 'KALDI'),
    beklenen: String(beklenen), cikan: String(cikan), not: not || '',
  });
  const dort = () => ['A', 'B', 'C', 'D'].map(sinamaTakimi);
  const yakin = (a, b, tol) => isFinite(a) && isFinite(b)
    && Math.abs(a - b) <= (tol === undefined ? 1e-9 : tol);
  const gol = (t, dk) => ({ tur: 'gol', dk, oyuncuId: t.kadro[9].id, asistId: t.kadro[6].id });

   
  {
    const oyS = (id, m) => ({ id, ad: 'S5' + id, reyting: 70, mevki: m || 'OS', kulup: 'K', yas: 26 });
    const A = Array.from({ length: 16 }, (_, j) => oyS('a' + j, j < 2 ? 'KL' : 'OS'));
    const B = Array.from({ length: 16 }, (_, j) => oyS('b' + j, j < 2 ? 'KL' : 'OS'));
    const ligS = { sezon: '2027-28', oynananHafta: 1, takimlar: [{ id: 'a', ad: 'A', kadro: A }, { id: 'b', ad: 'B', kadro: B }],
      fikstur: Array.from({ length: 14 }, () => []),
      sonuclar: [{ hafta: 1, ev: 'a', dep: 'b', evGol: 1, depGol: 0, olaylar: [],
        evOnbirId: A.slice(1, 12).map(o => o.id), depOnbirId: B.slice(1, 12).map(o => o.id) }] };
    A[5].katildigiHafta = 10; A[5].katildigiSezon = '2026-27';        
    A[6].katildigiHafta = 10;                                          
    A[7].katildigiHafta = 2; A[7].katildigiSezon = '2027-28';          
    const dS = durumlariHesapla(ligS, {}).durumlar;
    const ok5 = dS.a5 && dS.a5.pencereMac === 1 && dS.a6 && dS.a6.pencereMac === 1 && dS.a7 && dS.a7.pencereMac === 0;
    ekle('S5: katilim haftasi yeni sezonda bayatlamaz (gecen sezon / eski kayit / bu sezon)', ok5,
      'pencere 1 · 1 · 0', [dS.a5, dS.a6, dS.a7].map(x => x ? x.pencereMac : '?').join(' · '));
  }

   
  const lig1 = { sezon: '2026-27', oynananHafta: 0, takimlar: dort(), sonuclar: [] };
  const d1 = Object.values(durumlariHesapla(lig1, {}).durumlar);
  const notr = d1.length === 60 && d1.every(x => x.form === 50 && x.moral === 60
    && x.gucCarpani === 1 && x.degerCarpani === 1 && x.formTemel && x.moralTemel);
  ekle('nötr kimlik (hafta 0)', notr, '60 oyuncu · form 50 · moral 60 · çarpan 1,0000',
    d1.length + ' oyuncu · ' + (notr ? 'hepsi nötr' : 'SAPAN VAR'));
  const den1 = denetim(lig1, {});
  ekle('hafta 0 durum denetimi boş', den1.length === 0, '0 uyarı',
    den1.length + ' uyarı', den1.join(' | '));

   
  const t2 = dort();
  const lig2 = { sezon: 's', oynananHafta: 1, takimlar: t2,
    sonuclar: [sinamaMaci(1, t2[0], t2[2], 2, 0, { kaydir: 3, depYuvaYok: true })] };
  const d2 = durumlariHesapla(lig2, {});
  const on2 = t2[0].kadro.slice(0, 11).map(o => d2.durumlar[o.id]);
  const tamSayi = on2.filter(x => x.uyumOlculdu && x.uyumBileseni === 1).length;
  ekle('DÜZELTME 1 · yuva sırası 3 kaydırıldı', tamSayi === 11,
    '11/11 oyuncunun uyumu 1,000',
    tamSayi + '/11 tam · en küçük '
      + Math.min.apply(null, on2.map(x => Number(x.uyumBileseni))),
    'Eski indis eşlemesinde bu sayılar 0,45/0,20 çıkıyordu (sessiz moral kaybı).');

   
  const t2b = dort();
  const lig2b = { sezon: 's', oynananHafta: 1, takimlar: t2b,
    sonuclar: [sinamaMaci(1, t2b[0], t2b[2], 2, 0, { evYuvaYok: true, depYuvaYok: true })] };
  const d2b = durumlariHesapla(lig2b, {});
  const on2b = t2b[0].kadro.slice(0, 11).map(o => d2b.durumlar[o.id]);
  ekle('eşleme yoksa uyum ÖLÇÜLEMEDİ',
    on2b.every(x => !x.uyumOlculdu) && d2b.eksik.uyumYok === 2,
    'uyumOlculdu false · eksik.uyumYok 2',
    'ölçülen ' + on2b.filter(x => x.uyumOlculdu).length + ' · uyumYok ' + d2b.eksik.uyumYok);

   
  const t2c = dort();
  const lig2c = { sezon: 's', oynananHafta: 1, takimlar: t2c,
    sonuclar: [sinamaMaci(1, t2c[0], t2c[2], 2, 0, { dizilis: 'boyle-bir-kod-yok' })] };
  const d2c = durumlariHesapla(lig2c, {});
  const on2c = t2c[0].kadro.slice(0, 11).map(o => d2c.durumlar[o.id]);
  ekle('tanınmayan diziliş kodu', on2c.every(x => !x.uyumOlculdu),
    'uyum ölçülemedi (dizilisBul 4-4-2 döndürse bile)',
    'ölçülen ' + on2c.filter(x => x.uyumOlculdu).length + '/11');

   
  const ligOndalik = () => {
    const t = dort();
    return { sezon: 's', oynananHafta: 3, takimlar: t, sonuclar: [
      sinamaMaci(1, t[0], t[2], 2, 0, { olaylar: [gol(t[0], 20), gol(t[0], 60)] }),
      sinamaMaci(2, t[0], t[3], 0, 2, { olaylar: [gol(t[3], 30), gol(t[3], 70)] }),
      sinamaMaci(3, t[0], t[2], 1, 1, { olaylar: [gol(t[0], 10), gol(t[2], 80)] }),
      sinamaMaci(1, t[1], t[3], 1, 0, { olaylar: [gol(t[1], 25)] }),
      sinamaMaci(2, t[1], t[2], 1, 0, { olaylar: [gol(t[1], 35)] }),
      sinamaMaci(3, t[1], t[3], 2, 0, { olaylar: [gol(t[1], 45), gol(t[1], 85)] }),
    ] };
  };
  const formlari = (lig, k) => {
    const d = durumlariHesapla(lig, k).durumlar;
    return Object.keys(d).sort().map(id => d[id].form);
  };
  const lig3 = ligOndalik();
  const f3dogru = formlari(lig3, { moral: { sonmeKat: 0.70 } });
  const f3tipo = formlari(lig3, { moral: { sonmeKat: '0,70' } });
  const ondalikAyni = JSON.stringify(f3dogru) === JSON.stringify(f3tipo);
  ekle('DÜZELTME 4 · sonmeKat "0,70" (virgüllü)', ondalikAyni,
    '0,70 ile birebir aynı formlar', ondalikAyni ? 'aynı' : 'FARKLI',
    'Eskiden sinirla() NaN girdide 0,01 veriyordu: form yalnız son maçtan geliyordu.');
  const kd3 = kuralDenetimi({ moral: { sonmeKat: '0,70' } });
  const kd3Var = kd3.some(s => s.indexOf('sonmeKat') >= 0);
  ekle('bozuk kural değeri bildiriliyor', kd3Var,
    'kuralDenetimi, sonmeKat alanını yazar', kd3Var ? 'yazdı' : 'YAZMADI');

   
  const esitlikLigi = () => {
    const t = dort();
    return { sezon: 's', oynananHafta: 3, takimlar: t, sonuclar: [
       
      sinamaMaci(1, t[0], t[2], 2, 0, { depYuvaYok: true }),
      sinamaMaci(2, t[0], t[3], 1, 0, { depYuvaYok: true }),
      sinamaMaci(3, t[0], t[2], 2, 1, { depYuvaYok: true }),
       
      sinamaMaci(1, t[1], t[3], 2, 0, { evYuvaYok: true, depYuvaYok: true }),
      sinamaMaci(2, t[1], t[2], 1, 0, { evYuvaYok: true, depYuvaYok: true }),
      sinamaMaci(3, t[1], t[3], 2, 1, { evYuvaYok: true, depYuvaYok: true }),
    ] };
  };
  const lig4 = esitlikLigi();
  const d4yeni = durumlariHesapla(lig4, {});
  const mA = d4yeni.durumlar[lig4.takimlar[0].kadro[0].id];
  const mB = d4yeni.durumlar[lig4.takimlar[1].kadro[0].id];
  ekle('DÜZELTME 7 · aynı seri → aynı moral', mA.moral === mB.moral,
    'kullanıcı morali = yapay morali',
    'kullanıcı ' + mA.moral + ' · yapay ' + mB.moral,
    'payda ' + mA.moralPaydasi + ' / ' + mB.moralPaydasi);
  const d4eski = durumlariHesapla(lig4, { moral: { uyumVeriYoksaDus: true } });
  const eA = d4eski.durumlar[lig4.takimlar[0].kadro[0].id];
  const eB = d4eski.durumlar[lig4.takimlar[1].kadro[0].id];
  ekle('eski davranış (uyumVeriYoksaDus=true) farkı', null,
    'kusur ölçülüyor', 'kullanıcı ' + eA.moral + ' · yapay ' + eB.moral,
    'Fark ' + yuvarla3(eB.moral - eA.moral) + ' puan; düzeltmenin kapattığı makas bu.');

   
  const lig5 = esitlikLigi();
  defteriYenile(lig5, {});
  const vardi = !!(lig5.moralDefteri && lig5.moralDefteri.durumlar);
  const d5 = defteriYenile(lig5, { moral: { acik: false } });
  const piyasaGorur = !!(lig5.moralDefteri && lig5.moralDefteri.durumlar);
  ekle('DÜZELTME 3 · acik=false → defter silinir',
    vardi && !piyasaGorur && d5.kapali === true,
    'önce defter var, acik=false sonrası YOK',
    'önce ' + vardi + ' · sonra ' + piyasaGorur + ' · kapali ' + d5.kapali,
    'piyasa.js:404 koşulu artık false → performansKaynagi "kendi"ye düşer.');

   
  const lig6 = ligOndalik();
  const fNormal = formlari(lig6, {});
  const kucuk = { moral: { katkiPuanlari: katkiOlcekle(VARSAYILAN_MORAL.katkiPuanlari, 0.01) } };
  const fKucuk = formlari(lig6, kucuk);
  const enBuyukFark = Math.max.apply(null, fNormal.map((v, i) => Math.abs(v - fKucuk[i])));
  ekle('DÜZELTME 6 · katkı puanları 100 kat küçültüldü', enBuyukFark <= 0.1,
    'formlar 0,1 duyarlıkla AYNI', 'en büyük fark ' + yuvarla3(enBuyukFark),
    'Ölçek tabanı orana bağlandığı için z değişmiyor.');
  const mutlakKural = Object.assign({}, kucuk.moral, { enAzSapmaKipi: 'mutlak' });
  const fMutlak = formlari(lig6, { moral: mutlakKural });
  const mutlakFark = Math.max.apply(null, fNormal.map((v, i) => Math.abs(v - fMutlak[i])));
  ekle('"mutlak" kipinde ölçek formu değiştirir', null, 'kusur ölçülüyor',
    'en büyük fark ' + yuvarla3(mutlakFark) + ' puan',
    'Eski tek davranış buydu; kuralDenetimi bu kipte uyarı yazıyor.');

   
  const lig7 = esitlikLigi();
  defteriYenile(lig7, {});
  const oz7 = takimOzeti(lig7, 'A', {});
  const o7 = lig7.takimlar[0].kadro.slice(0, 11)
    .map(o => lig7.moralDefteri.durumlar[o.id].form);
  const elle = Math.round(o7.reduce((a, b) => a + b, 0) / o7.length * 10) / 10;
  ekle('DÜZELTME 9 · ortalama yalnız ÖLÇÜLENLERDEN',
    oz7.nForm === 11 && oz7.ortForm === elle, '11 kayıt · ortForm ' + elle,
    oz7.nForm + ' kayıt · ortForm ' + oz7.ortForm,
    'Eskiden hiç oynamayan 4 yedeğin tabanı (50) da ortalamaya giriyordu.');
  const lig7b = { sezon: 's', oynananHafta: 1, takimlar: dort(), sonuclar: [] };
  lig7b.sonuclar = [sinamaMaci(1, lig7b.takimlar[0], lig7b.takimlar[2], 1, 0,
    { evOnbirYok: true, depOnbirYok: true })];
  defteriYenile(lig7b, {});
  const oz7b = takimOzeti(lig7b, 'A', {});
  ekle('DÜZELTME 2 · saha bilgisi yoksa SAYI YOK',
    oz7b.ortForm === null && oz7b.ortMoral === null && oz7b.olculdu === false,
    'ortForm/ortMoral null (ekran "—" basar)',
    'ortForm ' + oz7b.ortForm + ' · ortMoral ' + oz7b.ortMoral,
    'Bugünkü uygulamada tam bu hâl: eskiden 50,0 / 60,0 yazıyordu.');

   
  const lig8 = esitlikLigi();
  defteriYenile(lig8, {});
  const tazeAyni = defterTaze(lig8, {}).taze;
  const kDegisti = { moral: { formGucEtkisi: 0.40 } };
  const tazeDegisik = defterTaze(lig8, kDegisti).taze;
  const den8 = denetim(lig8, kDegisti);
  ekle('DÜZELTME 8 · kural değişince defter bayat',
    tazeAyni === true && tazeDegisik === false
      && den8.some(s => s.indexOf('BAYAT') >= 0),
    'aynı kural: taze · değişik kural: BAYAT',
    'aynı ' + tazeAyni + ' · değişik ' + tazeDegisik + ' · denetim '
      + den8.length + ' uyarı',
    'Eskiden yalnız haftaya bakıyordu: maç, ekranda yazmayan ESKİ çarpanla oynanıyordu.');

   
  const yeniLig = (yaz) => {
    const t = dort();
    const A = t[0], C = t[2];
    if (yaz) A.kadro[12].katildigiHafta = 3;
    const onbirA = (yeniVar) => {
      const c = A.kadro.slice(0, 11).map((o, i) => ({ id: o.id, yuvaIndis: i }));
      if (yeniVar) c[10] = { id: A.kadro[12].id, yuvaIndis: 10 };
      return c;
    };
    const mac = (hafta, yeniVar) => ({
      hafta, ev: A.id, dep: C.id, evGol: 1, depGol: 0, olaylar: [],
      evOnbir: onbirA(yeniVar), depOnbir: sinamaOnbiri(C, {}),
      evDizilis: '442', depDizilis: '442',
    });
    return { sezon: 's', oynananHafta: 3, takimlar: t,
      sonuclar: [mac(1, false), mac(2, false), mac(3, true)] };
  };
  const ligYeni = yeniLig(true);
  const dYeni = durumlariHesapla(ligYeni, {}).durumlar[ligYeni.takimlar[0].kadro[12].id];
  const ligEski = yeniLig(false);
  const dEski = durumlariHesapla(ligEski, {}).durumlar[ligEski.takimlar[0].kadro[12].id];
  ekle('DÜZELTME 5 · 3. haftada gelen oyuncu',
    dYeni.pencereMac === 1 && dYeni.sureBileseni === 1,
    'pencereMac 1 · süre payı 1,000',
    'pencereMac ' + dYeni.pencereMac + ' · süre ' + dYeni.sureBileseni
      + ' · moral ' + dYeni.moral,
    'katildigiHafta yazılmazsa: pencereMac ' + dEski.pencereMac + ' · süre '
      + dEski.sureBileseni + ' · moral ' + dEski.moral + ' — gelmediği maçlar da '
      + 'hesaba giriyor; buradaki seride yön yukarı çıktı, kötü seride aşağı iner.');

   
  const artan = VARSAYILAN_MORAL.formBantlari.slice().reverse();
  const yazi = formYazisi({ form: 85, formTemel: false }, { moral: { formBantlari: artan } });
  ekle('bant cetveli artan sırada girildi', yazi === 'Uçuşta',
    '"Uçuşta"', '"' + yazi + '"',
    'Eskiden ilk eşleşen [0,...] oluyordu: HERKES "Dipte" görünüyordu.');

   
  const ligTers = ligOndalik();
  const kTers = { moral: { formEnAz: 95, formEnCok: 15 } };
  const fTers = formlari(ligTers, kTers);
  const fDuz = formlari(ligTers, {});
  const tersAyni = JSON.stringify(fTers) === JSON.stringify(fDuz);
  ekle('sınırlar ters girildi (95 / 15)',
    tersAyni && kuralDenetimi(kTers).some(s => s.indexOf('ters') >= 0),
    'formlar değişmez + kuralDenetimi uyarır',
    tersAyni ? 'değişmedi' : 'DEĞİŞTİ',
    'Eskiden sinirla(x, 95, 15) herkese 95 veriyordu.');

   
  const lig12 = ligOndalik();
  const a12 = JSON.stringify(durumlariHesapla(lig12, {}));
  const b12 = JSON.stringify(durumlariHesapla(lig12, {}));
  ekle('etkisiz-tekrarlanabilir (idempotent)', a12 === b12,
    'iki çağrı birebir aynı', a12 === b12 ? 'aynı' : 'FARKLI');

   
  const lig13 = ligOndalik();
  const d13 = defteriYenile(lig13, {}).durumlar;
  const bir = onbiriUygula(lig13.takimlar[0].kadro.slice(0, 11), d13, {});
  const iki = onbiriUygula(bir, d13, {});
  const r1 = bir.map(o => o.reyting).join(',');
  const r2 = iki.map(o => o.reyting).join(',');
  ekle('onbiriUygula iki kez uygulanmaz', r1 === r2,
    'ikinci çağrı reytingleri değiştirmez', r1 === r2 ? 'aynı' : 'KATLANDI',
    'uyum.js de aynı kalıbı (_uyum) kullanıyor; sıra lig.js yamasında sabitlenecek.');

   
  const u = uclar({});
  const ucDogru = yakin(u.gucEnCok, 1.0455, 1e-9) && yakin(u.gucEnAz, 0.943, 1e-9)
    && yakin(u.degerEnCok, 1.1215, 1e-9) && yakin(u.degerEnAz, 0.84, 1e-9);
  ekle('çarpan aralığı (yorumdaki sayılar)', ucDogru,
    'güç 0,9430 – 1,0455 · değer 0,8400 – 1,1215',
    'güç ' + u.gucEnAz + ' – ' + u.gucEnCok + ' · değer ' + u.degerEnAz
      + ' – ' + u.degerEnCok,
    'Eski yorum "+%5,4 / −%4,2" yazıyordu: hem rakam hem asimetri yönü yanlıştı.');

   
  const lig15 = esitlikLigi();
  const d15 = durumlariHesapla(lig15, { uyum: { acik: true } });
  const k15 = d15.durumlar[lig15.takimlar[0].kadro[0].id];
  ekle('uyum.js açıkken sahiplik devredilir',
    d15.uyumSahibi === 'uyum' && d15.notlar.length > 0,
    'sahip "uyum" · ekrana not',
    'sahip "' + d15.uyumSahibi + '" · ' + d15.notlar.length + ' not',
    'Aksi hâlde aynı mevki cezası hem uyum.js hem moral üzerinden İKİ KEZ inerdi; '
      + 'oyuncunun uyum sayısı teşhis için yine görünüyor (' + k15.uyumBileseni + ').');

   
  const t16 = ['A', 'B'].map(sinamaTakimi);
  const lig16 = { sezon: 's', oynananHafta: 1, takimlar: t16,
    sonuclar: [sinamaMaci(1, t16[0], t16[1], 2, 1, { olaylar: [gol(t16[0], 10)] })] };
  const g16 = durumlariHesapla(lig16, {}).gruplar.KL;
  ekle('2 takımlık ligde KL grubu', g16.olculdu === true,
    'KL ölçüldü (eşik 2 olur)',
    'KL n=' + g16.n + ' eşik=' + g16.enAz + ' ölçüldü=' + g16.olculdu,
    'Sabit 3 eşiğiyle 2 kaleci < 3 olduğu için KL formu HİÇ ölçülemiyordu.');

  return { gecti: satirlar.every(s => s.sonuc !== 'KALDI'), satirlar };
}
