

import { YAYIN as YYN } from './yayin.js?v=163160239982226'; import * as KO9 from '../js/kayit-oku.js?v=163160239982226';  
import * as ESKI from './motor.js?saf=163160239982226';  

export const KOPRU = true;
 
const DAMGA = /\?v=(\d+)/.exec(await (await fetch('../js/motor2-kopru.js', { cache: 'no-store' })).text())[1];
const al = ad => import(`../js/${ad}.js?v=${DAMGA}`);
const [L, KU, VE, DI, UY, MO, KO, CE, ME, BE, GK, HO, MK, SI, TA, PR, AN, KI, KB, EK, SZ, GE, M2, MD, TM, TR, AR, WA, YT, DT, SO, GT, OS, RK, AL, SP, RZ, KR, SD, HP, AT, KP, HS, SL, KS, OT, OE, LD, YK, GU, KT, YA, HA, GN] = await Promise.all(['lig', 'kurallar', 'veri', 'dizilis', 'uyum', 'moral', 'kondisyon', 'ceza', 'merkez', 'beklenti', 'gelenkutusu', 'hafta-ozeti', 'motor2-kopru', 'simulasyon', 'tavir', 'prim', 'antrenman', 'kisilik', 'kabuk-ciz', 'ekonomi', 'sezon-zinciri', 'gelisim', 'motor2', 'mac-depo', 'transfer-masasi', 'transfer', 'arama', 'waiver', 'yapay-transfer', 'deger-takvimi', 'soz', 'gelen-teklif', 'oyun-stili', 'rakiplik', 'anlatim', 'sezonprimi', 'riza', 'karar', 'soyunma', 'haftaplan', 'artirma', 'kupa', 'hastalik', 'sozlesme', 'keskinlik', 'oyuncu-tarzi', 'oyuncu-egilim', 'lig-duzeltme', 'yukselis', 'genc-uretimi', 'kulup-tarihi', 'altyapi', 'hatira', 'genc-sablon'].map(al));
export const ANLATIM = AL.BANKA;  
const kopya = x => JSON.parse(JSON.stringify(x));
 
const ligKopya = l => { const o = {}; for (const k of Object.keys(l)) if (l[k] !== undefined) o[k] = k === 'sonuclar' && Array.isArray(l[k]) ? l[k].slice() : kopya(l[k]); return o; };
const kur = kopya(KU.VARSAYILAN_KURALLAR), BEN = 'ben';


kur.gelisim = { ...(kur.gelisim || {}), gencUretimi: { ...((kur.gelisim || {}).gencUretimi || {}), acik: true }, ligCikisi: true, emeklilikKademe: [22, 24, 27], emeklilikKasaPayi: .8, emeklilikCikisBedeli: .7 };

 
export const { DEKUPE, DILIM, GUC_K, HAT, HAT_RENK, HAT_SIRA, MAC_TEMPO_K, MEVKI_AD, ROL_ASIST, ROL_GOL, ROL_KART, TABAN, UI, ULKE, VERI, avYaz, basHarf, deger, esc, fotoUrl, gamma, isaret, kirp, kisaAd, lum, renkFark, rng, secAgirlik, sinif, tr1, tr2, ulke } = ESKI;
export const { karakter, kisilikEtiketleri, kisilikKaynagi } = KI;
const ERKEN = ['gercek/tarz.json', 'gercek/egilim.json', 'gercek/lig-duzeltme.json'].map((u, i) => (YYN && i < 2) ? null : fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null));   KI.gercekKisilikYukle(YYN ? null : await fetch('gercek/kisilik.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => j && j.oyuncu).catch(() => null));
 
OT.tarzYukle(await ERKEN[0]);
export const tarz = (p, slot) => OT.tarzAl(p, slot);
export const tarzEtkisi = (p, slot) => OT.tarzEtkisi(p, { slot, acik: Number(lig.macKurali) >= 1 }), egilimEtkisi = p => OE.egilimEtkisi(p, Number(kur.simulasyon.gercekEgilim) || 0);
 
OE.egilimYukle(await ERKEN[1]);
LD.duzeltmeYukle(await ERKEN[2]);  
HAT.OOS = 'OS'; MEVKI_AD.OOS = 'Ofansif orta saha'; ROL_GOL.OOS ??= .5;

 
const KULUPLER = [
  ['Sarpkaya', 'SRP', '#16264D', '#C4622D', 0], ['Kıyı Işığı', 'KIY', '#0E5A52', '#E0533B', 1], ['Geceyurdu', 'GCY', '#5A1F45', '#D9A93C', 2], ['Çamdoruk', 'ÇAM', '#1D5233', '#F2F0E8', 3],
  ['Taşhisar', 'THS', '#A8202B', '#1E2126', 4], ['Rüzgarkoy', 'RÜZ', '#4FA6DC', '#F4F6F7', 5], ['Meşedağı', 'MEŞ', '#55702C', '#F0E4C6', 6], ['Dörtnal', 'DÖR', '#6A3522', '#EADFC6', 7],
  ['Çarkspor', 'ÇRK', '#D9682C', '#2F5078', 8], ['Kutupyıldızı', 'KTP', '#1F47A0', '#7A1B2C', 9], ['Ulukemer', 'ULU', '#DDAA42', '#1B4672', 10], ['Kalem Akademi', 'KLM', '#131B3A', '#D8A64A', 11],
  ['Kızılnar', 'NAR', '#D0303C', '#F3EDE0', 12], ['Dalgakıran', 'DLG', '#5B6B78', '#C4602F', 14], ['Altınanahtar', 'ANH', '#1B1E22', '#2458C5', 16], ['Zeytinlik', 'ZYT', '#F1EAD6', '#5D7030', 17], ['Karaşah', 'ŞAH', '#1B1E22', '#EFE7D8', 18],
];


const kalipAl = u => fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null), [KK, DK] = await Promise.all([kalipAl('gercek/kulup/kaliplar.json'), kalipAl('gercek/kulup/dunya-kaliplar.json')]);
 
export const KULUP_KALIP = KK || DK ? { ...(KK || {}), ...(DK || {}) } : null;
export const KULUP_BILGI = new Map(Object.values(KULUP_KALIP || {}).flatMap(v => [...v.kulupler, ...(v.yedek || [])].map(c => [c.id, c])));


const kalipSec = () => { const q = new URLSearchParams(location.search).get('kalip') || 'dunya'; return q !== 'ozgun' && KULUP_KALIP?.[q] ? q : null; };
 
 
const ozgunSakla = t => t.ozgun || (t.ozgun = { ad: t.ad, kisa: t.kisa, renk1: t.renk1, renk2: t.renk2 });
const kimlikYaz = (t, c) => Object.assign(t, c ? { ad: c.ad, kisa: c.kisa, renk1: c.renk[0], renk2: c.renk[1], kulup: c.id, desen: c.desen } : { ...t.ozgun, kulup: null, desen: null });
 
const ayniKulup = (c, id) => !!(c && id && (c.id === id || c.tm === id));
 
export const ayniKulupNo = (a, b) => !!(a && b && (a === b || ayniKulup(KULUP_BILGI.get(a), b) || ayniKulup(KULUP_BILGI.get(b), a)));


function rastgeleRakip(n, benKulup) {
  const H = new Map(); for (const v of Object.values(KULUP_KALIP)) if (!v.dunya) v.kulupler.forEach((c, i) => { const e = H.get(c.id), s = i / v.kulupler.length; if (!e || s < e.s) H.set(c.id, { c, s }); });
  const L = [...H.values()].filter(x => !ayniKulup(x.c, benKulup)); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  return L.slice(0, n).sort((a, b) => a.s - b.s).map(x => x.c);
}
function kimlikPlani(takimlar, kalip, benKulup = S?.takim?.kulup) {
  const g = t => t.kadro.map(p => Number(p.reyting) || 0).sort((a, b) => b - a).slice(0, 11).reduce((a, b) => a + b, 0), rak = takimlar.filter(t => t.id !== BEN).sort((a, b) => g(b) - g(a));
  if (kalip === 'ozgun') return rak.map(t => [t, null]);
  const v = KULUP_KALIP[kalip], C = (kalip === 'dunya' ? rastgeleRakip(rak.length, benKulup) : [...v.kulupler, ...(v.yedek || [])]).filter(c => !ayniKulup(c, benKulup)); return rak.map((t, i) => [t, v.dunya ? C[i] || null : C[i % C.length]]);
}
function kimlikVer(takimlar, kalip) { for (const [t, c] of kimlikPlani(takimlar, kalip)) { ozgunSakla(t); kimlikYaz(t, c); } }
const kacis = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


function metinYenile(degis) {
  const M_ = new Map(degis.filter(([a, b]) => a && a !== b)); if (!M_.size) return 0; let n = 0;
  const re = new RegExp('(?<![\\p{L}])(' + [...M_.keys()].sort((a, b) => b.length - a.length).map(kacis).join('|') + ')(?![\\p{L}])', 'gu'), ben = lig.takimlar.find(t => t.id === BEN);
  const yap = s => s.replace(re, x => { n++; return M_.get(x); }), gez = o => { if (o === ben) return; for (const k of Object.keys(o)) { if (k === 'ozgun' || k === 'kulup') continue;     const v = o[k]; if (typeof v === 'string') o[k] = yap(v); else if (v && typeof v === 'object') gez(v); } };
  gez(lig); return n;
}


function gercegeDon(benKulup) {
  if (!lig || lig.ligKalibi !== 'ozgun' || new URLSearchParams(location.search).get('kalip') || !kalipDegisebilir() || !KULUP_KALIP?.dunya) return false;
  const P = kimlikPlani(lig.takimlar, 'dunya', benKulup); if (!P.length || P.some(([, c]) => !c)) return false;
  P.forEach(([t]) => ozgunSakla(t)); metinYenile(P.map(([t, c]) => [t.ad, c.ad])); P.forEach(([t, c]) => kimlikYaz(t, c)); lig.ligKalibi = 'dunya'; ligKirli = true; return true;
}
 
export const kaliplar = () => [...Object.entries(KULUP_KALIP || {}).filter(([, v]) => !v.dunya).map(([k, v]) => ({ k, ad: v.ad, ornek: v.kulupler.slice(0, 3).map(c => c.id) })), { k: 'ozgun', ad: 'Yeni kulüpler', ornek: [] }];
export const dunyaKaliplari = () => Object.entries(KULUP_KALIP || {}).filter(([, v]) => v.dunya).map(([k, v]) => ({ k, ad: v.ad, ulke: v.ulke, konf: v.konf, n: v.kulupler.length, ornek: v.kulupler.slice(0, 3).map(c => c.id) }));
export const ligKalibi = () => lig.ligKalibi || 'ozgun';
export const kalipDegisebilir = () => !(Number(lig.oynananHafta) > 0) && !(lig.sonuclar || []).length;
export function ligKalibiSec(k) {
  if (!kalipDegisebilir() || (k !== 'ozgun' && !KULUP_KALIP?.[k]) || ligKalibi() === k) return false;
  const P = kimlikPlani(lig.takimlar, k); P.forEach(([t]) => ozgunSakla(t)); metinYenile(P.map(([t, c]) => [t.ad, c ? c.ad : t.ozgun.ad])); P.forEach(([t, c]) => kimlikYaz(t, c));
  lig.ligKalibi = k; kadroDegisti(); return true;
}
 
export function benKulupSec(id) {
  const kal = lig.ligKalibi, v = KULUP_KALIP?.[kal], cak = id && lig.takimlar.find(t => t.id !== BEN && (t.kulup === id || ayniKulup(KULUP_BILGI.get(t.kulup), id))); if (!cak || !v) return null;
  const dolu = new Set(lig.takimlar.map(t => t.kulup)), c = [...v.kulupler, ...(v.yedek || [])].find(x => !ayniKulup(x, id) && !dolu.has(x.id));
   
  if (!c) { ozgunSakla(cak); metinYenile([[cak.ad, cak.ozgun.ad]]); kimlikYaz(cak, null); ligKirli = true; gorunumKur(); return cak.ad; }
  ozgunSakla(cak); metinYenile([[cak.ad, c.ad]]); kimlikYaz(cak, c); ligKirli = true; gorunumKur(); return c.ad;  
}
 
 
function formaTazele() {
  let d = false;
  lig.takimlar.forEach((t, i) => { const kb = i && KULUP_BILGI.get(t.kulup); if (!kb) return; if (t.renk1 !== kb.renk[0] || t.renk2 !== kb.renk[1] || (t.desen ?? null) !== kb.desen) { t.renk1 = kb.renk[0]; t.renk2 = kb.renk[1]; t.desen = kb.desen; d = true; } });
  return d;
}
function gercegeGecir() {
  if (lig.ligKalibi === undefined) lig.ligKalibi = 'ozgun'; return false;    
  if (lig.ligKalibi !== undefined || !KULUP_KALIP?.dunya) return false;
  const rak = lig.takimlar.filter(t => t.id !== BEN); if (!rak.every(t => KULUPLER.some(k => k[0] === t.ad))) { lig.ligKalibi = 'ozgun'; return false; }
  try { if (!localStorage.getItem('dl7-lig-ozgun-yedek')) localStorage.setItem('dl7-lig-ozgun-yedek', JSON.stringify(lig)); } catch (e) { console.warn('kayıt kopyalanamadı, gerçek kulüplere geçilmedi:', e); return false; }
  const eski = new Map(rak.map(t => [t.id, t.ad])); kimlikVer(lig.takimlar, 'dunya');
  let s = JSON.stringify(lig); for (const t of rak) s = s.replace(new RegExp('(?<![\\p{L}])' + kacis(eski.get(t.id)) + '(?![\\p{L}])', 'gu'), t.ad);
  lig = JSON.parse(s); lig.ligKalibi = 'dunya'; ligKirli = true; return true;
}
export const K = [], OYUNCU = new Map();
export let N = 18, HAFTA_SAYI = 34, FIK = [];
export const KAYIT = 'dl7-lig-v1'; const DURUM = 'dl7-durum-v1';
export let S = null; export const setS = x => (S = x);
let lig = null, bekleyen = null, ligKirli = false;
const ki = id => kiB.get(id); let kiB = new Map();
export const parlak = i => { const [a, b] = K[i].renk, v = lum(a) > lum(b) ? a : b; return lum(v) < .06 ? '#e9eef6' : v; };

async function havuzAl() { return (await import('./c/havuz-isci.js?v=163160239982226')).havuzAl(DAMGA, VE, kur);  
  const y = await fetch(`../veri/oyuncular.json?v=${DAMGA}`); if (!y.ok) throw new Error('Oyuncu havuzu bulunamadı: veri/oyuncular.json');
  const h = await y.json(); h.oyuncular.forEach((o, i) => { if (!o.id) o.id = 'o' + i; }); if (h.oyuncular.length < 20000) throw new Error('Oyuncu havuzu eksik: ' + h.oyuncular.length);
  const m = await fetch(`../veri/havuz-yama.json?v=${DAMGA}`); if (m.ok) VE.yamayiUygula(h, await m.json());
  

  if (!(kur.havuz && kur.havuz.yasiTahminiOyuncular === true)) h.oyuncular = h.oyuncular.filter(o => !o.yasTahmini);
  return h;
}
let havuzB = null;  


async function havuzHazir(yeni) {
  if (havuzB && !yeni) return havuzB;
   
  const h = await havuzAl(), ac = yeni ? kur.simulasyon.ligDuzeltme === true : !!(lig && lig.ligDuzeltme);
  const r = LD.havuzuDuzelt(h, Object.assign({}, kur, { simulasyon: Object.assign({}, kur.simulasyon, { ligDuzeltme: ac }) }), yeni ? undefined : LD.kayitVerisi(lig));
  

  if (!yeni && r.uygulandi && lig && !(lig.ligDuzeltmeVeri && lig.ligDuzeltmeVeri.imza === lig.ligDuzeltme)) { const dv = LD.duzeltmeVerisi(); if (dv && dv.imza === lig.ligDuzeltme) { lig.ligDuzeltmeVeri = dv; ligKirli = true; } }
  if (!yeni && ac && !r.uygulandi) { const v = globalThis.DL_LIGDUZ; console.warn('Lig düzeltmesi: kayıt damgalı (' + lig.ligDuzeltme + ') ama uygulanamadı: ' + (lig.ligDuzeltmeVeri ? r.sebep : v ? 'kayıtta tablo yok, yüklü veri başka imzalı (' + v.imza + ')' : 'kayıtta tablo yok, veri yüklenemedi') + '; dünya havuzu ham.'); }
  if (!yeni) gencleriKur(h);
  return (havuzB = h);
}
 
let gencHz = null;
const gencBir = (h, sezon, dogum) => { gencHz = gencHz && gencHz.h === h && gencHz.lig === lig ? gencHz : { h, lig, z: GU.donmusHazirlik(GN.sablonAl((lig.yukselis || {}).sablon || '1')) };   const y = GU.gencUret(h.oyuncular, { sezon, kurallar: kur, dogumGecen: dogum, hazir: gencHz.z }), var_ = gencHz.var ||= new Set(h.oyuncular.map(o => o.id)); for (const o of y) if (!var_.has(o.id)) { var_.add(o.id); h.oyuncular.push(o); } return y; };
function gencleriKur(h) { for (const [sezon, dogum] of (lig && lig.yukselis && lig.yukselis.genc) || []) gencBir(h, sezon, dogum); }


const PAKET = [['A', 75, 999, 3], ['G', 65, 74, 5], ['B', 0, 64, 10]], PAKET_YUVA = ['KL', 'KL', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'DOS', 'DOS', 'OS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT', 'SNT'], PAKET_EK = ['STP', 'SLB', 'SGB', 'OS', 'SLK', 'SGK', 'SNT', 'OOS'];
async function paketCek(havuz, alinan, rast) {
  const k = kur.kadro, ku = {}, ul = {}, kad = [], yuva = [...PAKET_YUVA], kd = PAKET.flatMap(([a, , , n]) => Array(n).fill(a)), sec = l => l[Math.floor(rast() * l.length)];
  while (yuva.length < k.toplam) yuva.push(sec(PAKET_EK));
  for (let i = kd.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [kd[i], kd[j]] = [kd[j], kd[i]]; }
  const kb = new Map(), kucuk = x => { let y = kb.get(x); if (y === undefined) kb.set(x, y = String(x || '').toLocaleLowerCase('tr-TR').trim()); return y; }, kul = o => kucuk(o.kulup), ulk = o => kucuk(o.ulke);
  const uygun = (o, m, alt, ust) => !o.pasif && !alinan.has(o.id) && o.mevki === m && o.reyting >= alt && o.reyting <= ust && !(k.enCokAyniKulupten > 0 && kul(o) && (ku[kul(o)] || 0) >= k.enCokAyniKulupten) && !(k.enCokAyniUlkeden > 0 && ulk(o) && (ul[ulk(o)] || 0) >= k.enCokAyniUlkeden);
  

  const mvk = new Map(); for (const o of havuz) { let q = mvk.get(o.mevki); if (!q) mvk.set(o.mevki, q = []); q.push(o); }  
  const yuz = o => DEKUPE.has(o.id) || (!!o.foto && !String(o.foto).startsWith('default')), tahminsiz = o => !o.reytingTahmini && !o.yasTahmini;
  for (const [i, m] of yuva.entries()) { if (i % 3 === 0) await new Promise(r => setTimeout(r));
    const [, alt, ust] = PAKET.find(x => x[0] === kd[i]), ilk = (mvk.get(m) || []).filter(o => uygun(o, m, alt, ust)); let l = ilk.filter(o => tahminsiz(o) && yuz(o));
    if (!l.length) l = ilk.filter(tahminsiz); if (!l.length) l = ilk;
    if (!l.length) l = (mvk.get(m) || []).filter(o => uygun(o, m, 0, 999));  
    const o = sec(l); kad.push(o); alinan.add(o.id); if (kul(o)) ku[kul(o)] = (ku[kul(o)] || 0) + 1; if (ulk(o)) ul[ulk(o)] = (ul[ulk(o)] || 0) + 1;
  }
  return kad;
}


const RAKIP_YUVA = { STP: 3, SLB: 1, SGB: 1, DOS: 2, OS: 2, OOS: 1, SLK: 1, SGK: 1, SNT: 2 }, RAKIP_BUTCE = .975;
const YILDIZ_YERI = { yildiz: [['SGK', 'OOS', 'SNT'], ['SLK', 'SGB', 'OS'], ['SLB', 'OOS', 'STP'], ['SLK', 'SGK', 'DOS']], ikili: [['SLK', 'SNT'], ['OOS', 'STP'], ['SGK', 'OS'], ['SGB', 'DOS']] };
const rakipYuva = (sekil, i) => { const y = (YILDIZ_YERI[sekil] || [])[Math.floor(i / 4) % 4] || []; return Object.fromEntries([...y, ...Object.keys(RAKIP_YUVA).filter(m => !y.includes(m))].map(m => [m, RAKIP_YUVA[m]])); };
async function ligiKur() {
  const h = await havuzHazir(true), n = KULUPLER.length + 1, alinan = new Set(), q = new URLSearchParams(location.search), tz = q.get('tuz') ?? (KO9.sifirlanabilir(location.hostname, q.has('sifirla')) ? '' : Array.from(crypto.getRandomValues(new Uint8Array(6)), x => (x % 36).toString(36)).join(''));
  const ben = await paketCek(h.oyuncular, alinan, SI.uretec(SI.tohumla('tasarim7-paket|' + tz)));
  const dilim = VE.havuzDilimi(h.oyuncular, kur, n), rast = SI.uretec(SI.tohumla(`lig-${kur.sezon}-${n}`)), carpan = L.duzenCarpanlari('esit', n - 1,     `${kur.sezon}|${n}`);
  const T = [{ id: BEN, ad: 'Takımım', kisa: 'BEN', renk1: '#0B6E5B', renk2: '#F2C14E', renk3: '#ffffff', kullanici: true, kadro: ben }];
  for (const [i, [ad, kisa, r1, r2]] of KULUPLER.entries()) { await new Promise(r => setTimeout(r));    
    const sekil = L.HARCAMA_SIRASI[i % L.HARCAMA_SIRASI.length], kt = { ...kur, kadro: { ...kur.kadro, enAzMevki: rakipYuva(sekil, i) }, ekonomi: { ...kur.ekonomi, butce: (Number(kur.ekonomi.butce) || 0) * carpan[i] * RAKIP_BUTCE } };
    T.push({ id: 'r' + i, ad, kisa, renk1: r1, renk2: r2, renk3: '#ffffff', kullanici: false, kadro: L.kadroCek(dilim, alinan, kt, rast, L.HARCAMA_SEKILLERI[sekil].agirlik) });
  }
  const renk = T.map(t => [t.renk1, t.renk2, t.renk3]); lig = L.ligiTamamla(T, kur); KU.ligeMacKuraliBas(lig); lig.ligDuzeltme = h._ligDuzeltme || null; if (lig.ligDuzeltme) lig.ligDuzeltmeVeri = LD.duzeltmeVerisi(); lig.takimlar.forEach((t, i) => { [t.renk1, t.renk2, t.renk3] = renk[i]; }); const ks = kalipSec(); if (ks) kimlikVer(lig.takimlar, ks); lig.ligKalibi = ks || 'ozgun'; if (tz) lig.macTuzu = tz; lig.yukselis = { surum: 1, bas: kur.sezon, genc: [] };      
  hedefYaz();
}
 
export function baslangicOzet() { const b = BE.sezonBeklentisiniKur(lig, kur), bz = lig.takimlar.find(t => t.id === BEN); if (!bz) return null; const s = b ? lig.takimlar.map(t => t.id).sort((x, y) => b.puan[y] - b.puan[x]) : null, y = s ? s.indexOf(BEN) + 1 : null, r = o => Number(o.reyting) || 0;
  return { A: bz.kadro.filter(o => r(o) >= 75).length, G: bz.kadro.filter(o => r(o) >= 65 && r(o) < 75).length, B: bz.kadro.filter(o => r(o) < 65).length, n: lig.takimlar.length, sira: y, hedef: y ? hedef(y) : null, kasa: bz.kasa ?? null }; }
function hedefYaz() {  
  const b = BE.sezonBeklentisiniKur(lig, kur);
  if (b) { const s = lig.takimlar.map(t => t.id).sort((x, y) => b.puan[y] - b.puan[x]), y = s.indexOf(BEN) + 1; GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: 1, baslik: `Sezon hedefi: ${hedef(y)}`, metin: `Kadromuzun gücüne göre beklenen ${tr1(b.puan[BEN])} puan; bu, ligde ${y}. sıra demek. Yönetim bu sezon ${bekler(y)} bekliyor.${lig.yukselis ? ` Hedef tutarsa gelecek sezonun bütçesine ${para(YK.GUVEN.butce)} eklenir.` : ''}` }]); }
}

 
let surum = 0;  
function kulupleriKur() {
  OYUNCU.clear(); kiB = new Map(); K.length = 0; N = lig.takimlar.length; HAFTA_SAYI = lig.fikstur.length;
  lig.takimlar.forEach((t, i) => {
    kiB.set(t.id, i);    
    const kb = KULUP_BILGI.get(t.kulup); K.push({ id: t.id, ad: t.ad, kisa: t.kisa, renk: [t.renk1, t.renk2], kadro: t.kadro, kulup: kb ? t.kulup : null, desen: t.desen ?? null, koyu: !!kb?.koyu, buyuk: !!kb?.buyuk });
    t.kadro.forEach(p => { Object.defineProperty(p, 'ki', { value: i, writable: true, configurable: true, enumerable: false }); OYUNCU.set(p.id, p); });
  });
  if (S?.takim) Object.assign(K[0], S.takim, { renk: [...S.takim.renk] });
  FIK = lig.fikstur.map(h => h.maclar.map(m => [ki(m.ev), ki(m.dep)]));
}
const satir = (id, T) => { const r = T.find(x => x.id === id); return { o: r.O, g: r.G, b: r.B, m: r.M, a: r.A, y: r.Y, p: r.P, form: ME.form(lig, id, 5).map(x => (typeof x === 'string' ? x : x.s || x.sonuc)) }; };
const puanT = () => L.puanDurumu(lig, kur);
 
function altyapiBak() {
  if (!lig || S?.asama === 'sezonsonu') return; const R = YA.altyapiCagir(lig); if (!R.length) return; ligKirli = true; const b = R.find(x => x.takim === BEN); if (!b) return;
  const H = lig.altyapi7.haber?.s === lig.sezon ? lig.altyapi7.haber : (lig.altyapi7.haber = { s: lig.sezon, l: [] }), yeni = b.gelen.filter(o => !H.l.includes(o.id)); if (!yeni.length) return; H.l.push(...yeni.map(o => o.id));    
  const l = yeni.map(o => `${o.ad} (${o.yas} yaş, güç ${o.reyting})`).join(', ');
  GK.kutuyaEkle(lig, [{ tur: 'kulup', gonderen: 'Altyapı', onem: 1, hafta: Number(lig.oynananHafta) || 0, baslik: yeni.length > 1 ? `Altyapıdan ${yeni.length} genç çağrıldı` : 'Altyapıdan bir genç çağrıldı', metin: `Maça çıkabilecek ${b.saglam} oyuncun kaldığı için A takıma çağrıldı: ${l}. Maça çıkabilecek 11 oyuncun olunca altyapıya geri dönerler. Maaş almazlar, satılamazlar.` }]);
}
let ilkAcilis = true;    
function gorunumKur() {
  if (S?.asama === 'hazirlik' || (ilkAcilis && S?.asama === 'bitti')) altyapiBak(); if (S?.asama) ilkAcilis = false;
  kulupleriKur(); surum++; const T = puanT();
  S.sezon = lig.sezon; S.tablo = lig.takimlar.map(t => satir(t.id, T)); S.sonuclar = {};
  lig.sonuclar.forEach(m => { (S.sonuclar[m.hafta] ||= []).push({ ev: ki(m.ev), dep: ki(m.dep), eg: m.evGol, dg: m.depGol }); });
  const oy = Number(lig.oynananHafta) || 0;
  S.oncekiSira = oy > 1 ? L.puanDurumu({ ...lig, sonuclar: lig.sonuclar.filter(m => m.hafta < oy) }, kur).map(r => ki(r.id)) : null;
  const sm = lig.sonuclar.filter(m => m.ev === BEN || m.dep === BEN).pop(); S.sonMac = sm ? sonMacYap(sm) : null;
   
  const k = lig.kupa; if (k && k.sezon === lig.sezon) { const kb = k.turlar.flat().filter(x => x.sonMac).pop(); if (kb) S.sonMac = { ...kb.sonMac, ev: ki(kb.ev), dep: ki(kb.dep) }; }
}


const dkYaz = (d, taban = 90, ek = 0) => (ek > 0 ? `${d}+${ek}'` : d > taban ? `${taban}+${d - taban}'` : `${d}'`);
function sonMacYap(m) {
  const b = m.ev === BEN ? 0 : 1, sk = [m.evGol, m.depGol];
  return { hafta: m.hafta, ev: ki(m.ev), dep: ki(m.dep), skor: sk, sonuc: sk[b] > sk[1 - b] ? 'G' : sk[0] === sk[1] ? 'B' : 'M', olaylar: m.olaylar.filter(o => o.tur === 'gol' || o.tur === 'kirmizi').map(o => ({ s: o.takim === m.ev ? 0 : 1, tip: o.tur, ad: o.oyuncu, lab: dkYaz(o.dakika, 90, o.ilkYariEk), pen: o.cins === 'penalti' })) };
}
 
const TUR = { sakatlik: 'saglik', iyilesme: 'saglik' };
const bagla = t => String(t || '').replace(/ (?=₺)/g, '\u00a0');  
function mesajKur(kalan) {
  const oy = Number(lig.oynananHafta) || 0;
  S.mesajlar = GK.kutuyuAl(lig).filter(i => { if (i.okundu) return false; const tut = i.tur !== 'mac' && (i.sezon === lig.sezon ? i.hafta >= oy - 1 : !oy) && (!kalan || kalan.has(i.kimlik)); if (!tut) i.okundu = true; return tut; })
    .map(i => ({ id: i.kimlik, tur: TUR[i.tur] || i.tur, kim: i.gonderen, baslik: bagla(i.baslik), metin: bagla(i.metin), secenek: [{ ad: 'Anlaşıldı', ana: 1 }] }));
  const a = lig.kararDefteri?.acik; if (a && a.hafta === oy && S.asama === 'hazirlik') S.mesajlar.unshift({ id: 'krr-' + a.kod, tur: a.tur, kim: a.kim, oid: a.o, baslik: a.baslik, metin: a.metin, secenek: a.sec.map((ad, i) => ({ ad, ana: !i, etki: 'karar:' + i })) });
}
 
const donenler = () => { const h = Number(lig.oynananHafta) || 0, ad = new Set(GK.kutuyuAl(lig).filter(i => i.tur === 'iyilesme' && i.hafta === h && i.sezon === lig.sezon).map(i => String(i.baslik).replace(/ iyileşti$/, ''))); return { donen: benT().kadro.filter(p => ad.has(p.ad)).map(p => p.id) }; };
function kararIsle() { if (S.asama !== 'hazirlik') return; HA.hatiraIsle(lig, kur); const D = lig.kararDefteri, h = Number(lig.oynananHafta) || 0, acik = (D?.siklik || 'normal') !== 'kapali'; let sd = { istek: null };
  if (MO.moralAcikMi(kur)) { const ilk = lig.soyunma?.hafta !== h, dur = (hz = { an: '' }, hazir().G.moralDefteri || {}).durumlar || {}; sd = SD.haftayiIsle(lig, id => Number((dur[id] || {}).moral) || RAHAT_M, acik);
    if (ilk) { const H = SD.hiyerarsi(lig), ust = new Set([H.kaptan, ...H.lider]), L = Object.entries(lig.soyunma.kisi).filter(([, x]) => x.b === 3).flatMap(([id]) => [[[id], -2, 1], ...(ust.has(id) ? [[benT().kadro.map(p => p.id).filter(i => i !== id), -1, 1]] : [])]); if (L.length) KR.etkiEkle(lig, L); hz = { an: '' }; } }
  const k = KR.haftaninKarari(lig, kur, { ...donenler(), istek: sd.istek }); if (k.istek) SD.soruldu(lig, k.acik.o); if (!D || k.acik || k.biten.length) ligKirli = true; if (k.biten.length) GK.kutuyaEkle(lig, k.biten.map(b => ({ tur: 'kulup', gonderen: 'Soyunma odası', onem: 3, hafta: h, baslik: b.baslik, metin: b.metin }))); }
const RAHAT_M = 60;
 
 
 
export const hatira = (id) => HA.anilar(lig, id).reverse().map((e) => ({ kod: e.kod, iyi: e.iyi, metin: HA.aniMetni(lig, e) })).filter((x) => x.metin);
export const altyapidan = (id) => !!benT()?.kadro.some((p) => p.id === id && p.altyapi);
export const soyunma = { hal: () => SD.hiyerarsi(lig), kisi: () => { const v = new Set(benT().kadro.map(p => p.id)); return Object.fromEntries(Object.entries(lig.soyunma?.kisi || {}).filter(([id]) => v.has(id))); }, AD: SD.BASAMAK, ESIK: SD.ESIK, RAHAT: SD.RAHAT, gecmis: () => lig.soyunma?.gecmis || [], kaptanYap(id) { const r = SD.kaptanYap(lig, id); if (r.tamam) { KR.etkiEkle(lig, [[[r.yeni], 6, 3], ...(r.eski ? [[[r.eski], -6, 3]] : [])]); kadroDegisti(); } return r; } };
 
export const antrenman = {
  PLAN: HP.PLAN, OZ: HP.OZELLIK, OZ_KAT: AN.OZ_KAT, acik: () => AN.antrenmanAcikMi(kur), hak: () => AN.antrenmanAyari(kur).haftalikSeans, maliyet: () => AN.antrenmanAyari(kur).kondisyonMaliyeti,
  hal: () => ({ sec: HP.planOku(lig)?.sec || null, kisi: HP.seanslar(lig, BEN).filter(s => benT().kadro.some(p => p.id === s.oyuncuId)).map(s => ({ id: s.oyuncuId, oz: s.ozellik })), gecmis: lig.haftaPlani?.sezon === (lig.sezon || null) ? lig.haftaPlani.gecmis || [] : [] }),  
  aralik: id => { const t = benT(), o = t.kadro.find(x => x.id === id); return o ? AN.kazancAraligi(lig, t, o, kur) : null; },
  rapor: () => { const r = lig.antrenmanDefteri?.sonRapor; return r && r.hafta >= lig.oynananHafta - 1 ? r.satirlar.filter(s => s.takimId === BEN && s.tur === 'gelisim') : []; },
  sec(kod, kisi) { if (kod === 'gelisim' && (kisi || []).some(x => !lig.kondisyonDefteri?.oyuncu?.[x.id])) HP.planSec(lig, BEN, 'dinlenme', kur);   const r = HP.planSec(lig, BEN, kod, kur, kisi); hz = { an: '' }; kadroDegisti(); return r; },
   
  dene(fn) { const once = denemede, DF = ['haftaPlani', 'kondisyonDefteri', 'antrenmanDefteri'], y = once ? null : DF.map(k => lig[k] === undefined ? undefined : JSON.stringify(lig[k])), kirli0 = ligKirli, bel = [hz, bxB, syB, pnB], el0 = S.elle && S.elle.ids; denemede = true; try { return fn(); } finally { denemede = once; if (!once) { DF.forEach((k, i) => { if (y[i] === undefined) delete lig[k]; else if (JSON.stringify(lig[k]) !== y[i]) lig[k] = JSON.parse(y[i]); }); [hz, bxB, syB, pnB] = bel; if (S.elle) S.elle.ids = el0; ligKirli = kirli0; } } } };  
export const olaylar = { siklik: () => lig.kararDefteri?.siklik || 'normal', yaz(s) { if (!KR.siklikYaz(lig, s)) return false; ligKirli = true; mesajKur(); kaydet(); return true; }, defter: () => lig.kararDefteri };
export function mesajEkle(m) { GK.kutuyaEkle(lig, [{ tur: m.tur, gonderen: m.kim, baslik: m.baslik, metin: m.metin, hafta: Number(lig.oynananHafta) || 0 }]); ligKirli = true; mesajKur(); }

 
function yaz(k, v) { if (k.startsWith('dunyaligi.')) throw new Error('Asıl oyunun kaydına yazılmaz: ' + k); localStorage.setItem(k, v); }
let uyarildi = false, kayitKilit = false; export let kayitUyari = ''; const E_YAZMA = () => !!UI.yazma || kayitKilit;  
const durumMetni = () => JSON.stringify({ no: lig.kurulus, hafta: S.hafta, asama: S.asama, sezonNo: S.sezonNo, takt: S.takt, elle: S.elle || null, takim: S.takim, takimKuruldu: !!S.takimKuruldu, z: Date.now(), hiz: S.hiz, macSure: S.macSure || undefined, karsilandi: S.karsilandi ? 1 : undefined, gorunum: S.gorunum || undefined, skorGizli: S.skorGizli ? 1 : undefined, dinlen: S.dinlen || undefined, imzaSay: S.imzaSay || undefined, harita: S.harita || undefined, soylenti: S.soylenti || undefined, t: S.canli && !S.canli.bitti ? S.canli.t : null, emir: S.canli && !S.canli.bitti && S.canli.emirler.length ? S.canli.emirler : undefined, mesaj: S.mesajlar.map(x => x.id), onceki: S.onceki || null });
export const kayitMetni = () => ({ lig: JSON.stringify(lig), durum: durumMetni() });   
export function kaydet() {
  if (!S || !lig || E_YAZMA()) return;
  const b = lig.takimlar[0]; if (S.takim && (b.ad !== S.takim.ad || b.kisa !== S.takim.kisa || b.renk1 !== S.takim.renk[0] || b.renk2 !== S.takim.renk[1])) { Object.assign(b, { ad: S.takim.ad, kisa: S.takim.kisa, renk1: S.takim.renk[0], renk2: S.takim.renk[1] }); ligKirli = true; }
  const m = new Set(S.mesajlar.map(x => x.id)); GK.kutuyuAl(lig).forEach(i => { if (!m.has(i.kimlik)) i.okundu = true; });
  try {
    if (ligKirli) { yaz(KAYIT, KO9.ligMetni(lig)); ligKirli = false; }
    yaz(DURUM, durumMetni());
  } catch (e) { console.error('kayıt:', e); if (!uyarildi) { uyarildi = true; UI.kayitHatasi?.(e); } }
  surum++;
}
const bosS = () => ({ surum: 7, tohum: 0, sezon: lig.sezon, sezonNo: 0, hafta: 1, asama: 'hazirlik', biz: 0, takt: { diz: '4-2-3-1', anlayis: 1, pres: 1, tempo: 1 }, tablo: [], oncekiSira: null, sonuclar: {}, oy: {}, mesajlar: [], sonMac: null, canli: null, hiz: 1, elle: null });
export function yukle() {   return S; }
export const yeniOyun = () => S;

 
const kod = diz => diz.replace(/-/g, ''), dizAd = DI.DIZILISLER.map(d => d.ad);
 
const ARKA4 = [[50, 92], [13, 70], [37, 75], [63, 75], [87, 70]], ARKA3 = [[50, 92], [25, 75], [50, 76], [75, 75]];
const GOR = {
  '4-4-2': [...ARKA4, [12, 43], [37, 50], [63, 50], [88, 43], [36, 15], [64, 15]], '4-3-3': [...ARKA4, [27, 44], [50, 57], [73, 44], [17, 21], [50, 13], [83, 21]],
  '4-2-3-1': [...ARKA4, [34, 56], [66, 56], [15, 32], [50, 36.4], [85, 32], [50, 12.2]], '3-5-2': [...ARKA3, [12, 52], [31, 42], [50, 56], [69, 42], [88, 52], [36, 15], [64, 15]],
  '5-3-2': [[50, 92], [10, 63], [29, 74], [50, 77], [71, 74], [90, 63], [28, 43], [50, 55], [72, 43], [36, 15], [64, 15]], '3-4-3': [...ARKA3, [13, 49], [37, 53], [63, 53], [87, 49], [18, 22], [50, 14], [82, 22]],
};
export const DIZ = Object.fromEntries(DI.DIZILISLER.map(d => [d.ad, d.yuvalar.map((y, i) => [y.ad, ...(GOR[d.ad]?.[i] || [y.x, y.y])])]));
export const DIZ_ETKI = {}, UYUM = Object.fromEntries(DI.DIZILISLER.flatMap(d => d.yuvalar.map(y => [y.ad, y.ister])));
function onbirYaz(G) { const b = G.takimlar.find(t => t.id === BEN); b.sabitOnbir = DI.damgaliOnbir(b.kadro, kod(S.takt.diz), bizXI().map(s => (s.p ? s.p.id : null))); return G; }
let hz = { an: '' };
 
const kupaEvre = () => { const k = lig && lig.kupa; return k && k.sezon === lig.sezon ? k.turlar.length + ':' + k.turlar.flat().filter(x => x && x.sonuc).length : '-'; };
const planAn = () => { const p = HP.planOku(lig); return (p?.sec ? p.sec + (p.sec === 'gelisim' ? HP.seanslar(lig, BEN).map(s => s.oyuncuId).join() : '') : '-') + (S.takt.en11 ? '|11' : ''); };
function hazir() {  
  const an = [lig.kurulus, lig.sezon, lig.oynananHafta, kupaEvre(), TA.tavirSecimi(lig, BEN), PR.primSozu(lig, BEN)?.kademe || '-', planAn()].join('|');
  if (hz.an !== an) { const G = ligKopya(lig); L.moralHazirla(G, kur); hz = { an, G, kat: new Map(), xi: new Map(), bek: new Map() }; }
  return hz;
}
function katlar(p) {  
  const H = hazir(); if (!H.kat.has(p.id)) {
    const t = H.G.takimlar[p.ki], mk = L.macaHazirla(H.G, t, kur), dur = (H.G.moralDefteri || {}).durumlar || {}, var_ = new Map((mk.kadro || []).filter(Boolean).map(o => [o.id, o]));
    t.kadro.forEach(o => { const m = var_.get(o.id), d = dur[o.id] || null; H.kat.set(o.id, { var: !!m, kond: m ? Number(m.kondisyonCarpani) || 1 : KO.kondisyonCarpani(KO.kondisyonAl(H.G, o, kur), kur), kes: m ? Number(m.keskinlikCarpani) || 1 : KS.keskinlikCarpani(H.G, o, kur), guc: d ? Number(d.gucCarpani) || 1 : 1, d }); });
  } return H.kat.get(p.id);
}
const taban = p => Number(p.reyting) || 0;
export function dokum(p) {  
  const k = katlar(p), b = taban(p), d = k.d, m = { ...MO.VARSAYILAN_MORAL, ...(kur.moral || {}) }, mf = d ? MO.gucCarpani(d, kur) : 1, f = d ? (Number(d.form) - Number(m.formTaban)) / 100 * Number(m.formGucEtkisi) || 0 : 0;
  const ks = Number(k.kes) || 1, ham = b * k.kond * ks * k.guc, form = b * f, moral = b * (mf - 1 - f), ek = b * (k.guc - mf), kond = b * k.guc * (k.kond - 1), kes = b * k.guc * k.kond * (ks - 1);
  return { taban: b, form, moral, ek, kond, kes, ham, anlik: Math.round(ham) };
}
 
export function degisim(p) { const x = S.onceki, hf = (Number(lig.oynananHafta) || 0) + 1, e = x && x.h === hf && x.o[p.id]; if (!e) return null; const d = dokum(p); return { once: e[0], simdi: d.anlik, fark: d.anlik - e[0], pay: [['taban', d.taban - e[1]], ['form', d.form - e[2]], ['moral', d.moral - e[3]], ['prim ve tavır', d.ek - e[4]], ['kondisyon', d.kond - e[5]], ['keskinlik', d.kes - (e[6] ?? d.kes)]].map(([a, v]) => [a, Math.round(v * 10) / 10]).filter(y => y[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) }; }
 
export const anlikHam = p => { const k = katlar(p); return taban(p) * k.kond * (Number(k.kes) || 1) * k.guc; };
 
export const anlik = p => Math.round(anlikHam(p));
 
let syB = { an: '' };
function sezonSay() { const an = lig.kurulus + lig.sezon + lig.oynananHafta; if (syB.an !== an) { const m = new Map(), al_ = id => { if (!m.has(id)) m.set(id, { mac: 0, gol: 0, asist: 0 }); return m.get(id); };
  lig.sonuclar.forEach(s => { for (const dk of [s.evDakika, s.depDakika]) for (const id in dk || {}) if (dk[id] > 0) al_(id).mac++; s.olaylar.forEach(o => { if (o.tur !== 'gol') return; if (o.oyuncuId) al_(o.oyuncuId).gol++; if (o.asistId) al_(o.asistId).asist++; }); }); syB = { an, m }; } return syB.m; }
 
let pnB = { an: '' };
function puanDef() { const an = [lig.kurulus, lig.sezon, lig.oynananHafta].join('|'); if (pnB.an !== an) { const m = new Map();
  lig.sonuclar.forEach(s => MD.ozetAc(s.m2)?.oyuncular.forEach(o => { if (o.puan == null) return; const ev = o.taraf === 'ev'; if (!m.has(o.id)) m.set(o.id, []); m.get(o.id).push({ h: s.hafta, ki: ki(ev ? s.ev : s.dep), rk: ki(ev ? s.dep : s.ev), ic: ev, v: o.puan, dk: o.ist.dk, gol: o.ist.gol, asist: o.ist.asist }); })); pnB = { an, m }; } return pnB.m; }
export const macPuanlari = id => puanDef().get(id) || [];
const ortP = L => Math.round(L.reduce((t, x) => t + x.v, 0) / L.length * 100) / 100, topl = (L, a) => L.reduce((t, x) => t + x[a], 0);
export const sezonPuani = id => { const L = macPuanlari(id); return L.length ? { n: L.length, ort: ortP(L) } : null; };
const siraP = (x, y) => y.v - x.v || y.gol - x.gol || y.asist - x.asist || (x.p.id < y.p.id ? -1 : 1);


let ktB = { an: '' };
function katkiDef() { const an = [lig.kurulus, lig.sezon, lig.oynananHafta].join('|'); if (ktB.an !== an) { const m = new Map();
  lig.sonuclar.forEach(s => { const r = new Map(), al_ = id => { if (!r.has(id)) r.set(id, { h: s.hafta, dk: 0, gol: 0, asist: 0 }); return r.get(id); };
    for (const dk of [s.evDakika, s.depDakika]) for (const id in dk || {}) if (dk[id] > 0) al_(id).dk = dk[id];
    s.olaylar.forEach(o => { if (o.tur !== 'gol') return; if (o.oyuncuId) al_(o.oyuncuId).gol++; if (o.asistId) al_(o.asistId).asist++; });
    r.forEach((x, id) => { if (!m.has(id)) m.set(id, []); m.get(id).push(x); }); }); ktB = { an, m }; } return ktB.m; }
const adaylar = (al, enAz) => { const KT = katkiDef(); return [...puanDef()].map(([id, L]) => [OYUNCU.get(id), L.filter(al), KT.get(id) || []]).filter(([p, L]) => p && L.length >= enAz).map(([p, L, T]) => { const G = T.filter(al); return { p, ki: L.at(-1).ki, n: L.length, v: ortP(L), gol: topl(G, 'gol'), asist: topl(G, 'asist') }; }).sort(siraP); };
export const haftanin11 = h => { const L = adaylar(x => x.h === h && x.dk >= 45, 1); return [['HUC', 3], ['OS', 3], ['DEF', 4], ['KL', 1]].map(([g, n]) => L.filter(x => HAT[x.p.mevki] === g).slice(0, n)); };
export const enAzMac = () => Math.max(1, Math.ceil((Number(lig.oynananHafta) || 0) / 2));
export const sezonEnIyi = (n = 10) => adaylar(() => true, enAzMac()).slice(0, n);
function ayinYaz(i) {  
  const ay = h => { const d = KB.haftaTarihi(lig.sezon, h); return d.getFullYear() + '-' + d.getMonth(); }, b = adaylar(x => ay(x.h) === i.kanit.ay, 2)[0]; if (!b) return i;
   
  return { ...i, kanit: { ...i.kanit, oyuncuId: b.p.id }, baslik: i.baslik.replace(/: .*/, ': ' + b.p.ad), metin: `${K[b.ki].ad} · ${b.n} maçta puan, ${b.gol} gol, ${b.asist} asist · maç puanı ortalaması ${tr2(b.v)}.` };
}
const cezaHafta = id => (CE.cezaliMi(lig, id) ? Number(lig.cezaDefteri[id].kalanMac) || 0 : 0);
 
const sozHal = p => { const s = p.ki === 0 && p.soz ? SO.sozDurumu(lig, BEN, p, kur) : null; return { soz: s?.durum === 'suruyor', sozHal: s }; };
 
export const degerGecmisi = id => DT.degerGecmisi(lig, id);
export const degerHaftalari = () => DT.pencereler(lig.fikstur.length);
function degerleriIsle() {
  const r = DT.degerleriGuncelle(lig, id => macPuanlari(id)); if (!r) return; const L = r.satir.filter(x => x.takim === BEN && x.yeni !== x.eski), art = L.filter(x => x.yeni > x.eski).sort((a, b) => b.yeni / b.eski - a.yeni / a.eski), dus = L.filter(x => x.yeni < x.eski).sort((a, b) => a.yeni / a.eski - b.yeni / b.eski), ya = l => l.slice(0, 3).map(x => `${x.ad} ${deger(x.eski)} → ${deger(x.yeni)}`).join(', ');
  GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Piyasa', onem: 3, hafta: r.hafta, baslik: `Piyasa değerleri güncellendi: ${art.length} arttı, ${dus.length} düştü`, metin: [art.length && `Artanlar: ${ya(art)}.`, dus.length && `Düşenler: ${ya(dus)}.`, 'Oyunun tahminidir: maç puanı, oynadığı maç ve yaş.'].filter(Boolean).join(' ') }]);
}
export function durum(p) {
  const d = katlar(p).d || MO.bosDurum(kur, p), y = sezonSay().get(p.id) || { mac: 0, gol: 0, asist: 0 }, sk = KO.sakatlikKalanHafta(lig, p.id), cz = cezaHafta(p.id);
  return { moral: Number(d.moral), form: Number(d.form), kond: KO.kondisyonAl(lig, p, kur), sakat: sk || cz, ceza: sk ? 0 : cz, hasta: HS.hastaDurumu(lig, p.id), kes: KS.keskinlikAl(lig, p, kur), oyn: 0, ...y, ...sozHal(p), sonUyari: -99 };    
}
export const sakat = p => durum(p).sakat > 0;
 
const benO = id => (lig.takimlar.find(t => t.id === BEN)?.kadro || []).find(o => o.id === id);
export const sozlesme = p => { const o = benO(p.id); return o ? SL.sozlesmeAl(lig, o, kur) : null; };
export const uzatmaIstegi = p => { const o = benO(p.id); return o ? SL.uzatmaIstegi(lig, o, kur, { moral: durum(p).moral }) : null; };
export function sozlesmeUzat(p, sure) { const r = SL.sozlesmeUzat(lig, BEN, p.id, +sure, kur, { moral: durum(p).moral }); if (r.tamam) { ligKirli = true; kaydet(); } return r; }
export const bitecekler = () => SL.bitecekler(lig, BEN, kur);
export const maasYaz = v => EK.maasYaz(v, kur.ekonomi);
export const sozlesmeUyariHaftasi = () => SL.sozlesmeAyar(kur).uyariHafta;

 
const ogren = (id, mevki) => AN.mevkiIlerlemesi(lig, id, mevki);
function uyumK(p, yuva) { return UY.uyumKatsayisi(UY.gercekMevki(p), yuva, kur, undefined, ogren(p.id, (yuva.ister || [yuva.ad])[0])).kat; }
export function uyum(slot, mevki, i, p) { const Y = DI.dizilisBul(kod(S.takt.diz)).yuvalar, y = (i !== undefined && Y[i]?.ad === slot ? Y[i] : null) || Y.find(q => q.ad === slot) || { ad: slot, ister: UYUM[slot] || [slot] }; return p ? uyumK(p, y) : UY.uyumKatsayisi(mevki, y, kur).kat; }
const yuvaSatir = (d, i, p) => { const [slot, x, y] = DIZ[d.ad][i]; return { slot, x, y, p: p || null, k: p ? uyumK(p, d.yuvalar[i]) : 0 }; };
const oynar = p => p && !KO.sakatMi(lig, p.id) && !cezaHafta(p.id);
export function ilk11(i, diz, an = anlik, zorunlu = null) {
  const d = DI.dizilisBul(kod(diz)), kd = K[i].kadro.filter(oynar); let id;
  if (zorunlu && S.elle) id = DI.dizilisiTasi(kd, S.elle.ids, kod(S.elle.diz), d.kod);  
  else if (i === 0 && S.takt.en11 && an === anlik && kd.length >= 11) { const g = golOnbiri(d); if (g) return g.ids.map((x, n) => yuvaSatir(d, n, OYUNCU.get(x))); id = otoId(kd, d, an); }  
  else id = otoId(kd, d, an);
  const x = doldur(id, d, kd, an); return zorunlu && S.elle ? x : iyilestir(x, d, kd, an);
}
const otoId = (kd, d, an) => DI.otomatikOnbir(kd.map(p => ({ id: p.id, mevki: p.mevki, reyting: an(p) })), d).map(s => s.oyuncu?.id || null);


function golOnbiri(d) {
  const m = siradaki(), kd = K[0].kadro.filter(oynar); if (!m || kd.length < 11) return null; const H = hazir(), an = d.kod + '|' + m.rakip + '|' + !!m.ic + '|' + kd.map(p => p.id).join(); H.gol ||= new Map(); if (H.gol.has(an)) return H.gol.get(an);
  const T = L.macaHazirla(H.G, { ...H.G.takimlar[0], sabitOnbir: null }, kur), R = L.macaHazirla(H.G, H.G.takimlar[m.rakip], kur), rs = SI.onbirSec(R, kur), ger = kur.kadro.ilkOnbir || 11, guc_ = (l, ham) => { const g = SI.takimGucu(l, kur.simulasyon, ger); g.hamOrt = SI.hamReytingOrtalama(ham); return g; }, rg = guc_(UY.uyumuUygula(rs, kur, undefined, R._ogrenme), rs);
  const o = new Map(T.kadro.map(p => [p.id, p])), y = new Map(T.kadro.map(p => [p.id, []])), N_ = T.kadro.length;
  for (let r = 0; r < N_; r++) for (const c of UY.uyumuUygula(d.yuvalar.map((u, i) => ({ ...T.kadro[(i + r) % N_], _yuva: u, _dizilisKod: d.kod })), kur, undefined, T._ogrenme)) y.get(c.id)[c._yuvaIndeksi] = c;  
  const kop = (id, i) => y.get(id)[i];
  const f = (ids, ham, iki) => { const L11 = ids.map((x, i) => (x && o.has(x) ? [kop(x, i), o.get(x)] : null)).filter(Boolean), g = guc_(L11.map(x => x[0]), L11.map(x => x[1])), b = SI.gucBeklenenHesapla(m.ic ? g : rg, m.ic ? rg : g, kur, ham), yon = m.ic ? 1 : -1; if (ham) return (b.ev - b.dep) * yon;  
    const st = stilOf0(ids.map(x => OYUNCU.get(x)).filter(Boolean)), rk = stilOf(m.rakip), q = OS.stilKati(m.ic ? st : rk, m.ic ? rk : st); const E = b.ev * q[0].gol, P = b.dep * q[1].gol; return iki ? (m.ic ? [E, P] : [P, E]) : (E - P) * yon; };
  const bas = [iyilestir(doldur(otoId(kd, d, anlik), d, kd, anlik), d, kd, anlik), enIyi11(kd, d, anlikHam)].map(x => x.map(s => s.p && s.p.id)).filter(x => x.every(Boolean)).map(x => [f(x, true), x]).sort((a, b) => b[0] - a[0])[0]; if (!bas) { H.gol.set(an, null); return null; }
  let [v, ids] = bas; for (let tur = 0; tur < 12; tur++) { let en = v + 1e-4, is = null; const ic = new Set(ids), bak = z => { const w = f(z, true); if (w > en) { en = w; is = z; } };
    for (let i = 0; i < 11; i++) { if (i) for (let j = i + 1; j < 11; j++) { const z = ids.slice(); z[i] = ids[j]; z[j] = ids[i]; bak(z); } for (const q of kd) if (!ic.has(q.id) && (q.mevki === 'KL') === (i === 0)) { const z = ids.slice(); z[i] = q.id; bak(z); } }
    if (!is) break; ids = is; v = en; }
  const r = { ids, f: x => f(x, false), iki: x => f(x, false, true) }; H.gol.set(an, r); return r;
}
 
function iyilestir(x, d, kd, an) {
  const M_ = new Map(kd.map(p => [p.id, d.yuvalar.map(y => an(p) * uyumK(p, y))])), L11 = x.map(s => s.p), v = (p, i) => (p ? M_.get(p.id)[i] : 0);
  for (let n = 0; n < 20; n++) {
    let en = .25, is = null; const ic = new Set(L11.filter(Boolean).map(p => p.id));
    for (let i = 0; i < 11; i++) { for (let j = i + 1; j < 11; j++) { const f = v(L11[j], i) + v(L11[i], j) - v(L11[i], i) - v(L11[j], j); if (f > en) { en = f; is = [i, L11[j], j, L11[i]]; } }
      for (const q of kd) if (!ic.has(q.id)) { const f = v(q, i) - v(L11[i], i); if (f > en) { en = f; is = [i, q]; } } }
    if (!is) break; L11[is[0]] = is[1]; if (is.length > 2) L11[is[2]] = is[3];
  }
  return L11.map((p, i) => yuvaSatir(d, i, p));
}


let uyB = { an: '', m: new Map() };
function uyumH(p, d, i) { const an = lig.kurulus + '|' + lig.sezon + '|' + lig.oynananHafta; if (uyB.an !== an) uyB = { an, m: new Map() }; const k = p.id + '|' + d.kod; let l = uyB.m.get(k); if (!l) uyB.m.set(k, l = d.yuvalar.map(y => uyumK(p, y))); return l[i]; }
function enIyi11(kd, d, an) {
  const n = d.yuvalar.length, m = kd.length, INF = 1e9, g = kd.map(an), W = kd.map((p, j) => d.yuvalar.map((_, i) => -g[j] * uyumH(p, d, i))), u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), es = Array(m + 1).fill(0), yol = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) { es[0] = i; let j0 = 0; const enAz = Array(m + 1).fill(INF), gor = Array(m + 1).fill(false);
    do { gor[j0] = true; const i0 = es[j0]; let f = INF, j1 = 0; for (let j = 1; j <= m; j++) if (!gor[j]) { const c = W[j - 1][i0 - 1] - u[i0] - v[j]; if (c < enAz[j]) { enAz[j] = c; yol[j] = j0; } if (enAz[j] < f) { f = enAz[j]; j1 = j; } } for (let j = 0; j <= m; j++) if (gor[j]) { u[es[j]] += f; v[j] -= f; } else enAz[j] -= f; j0 = j1; } while (es[j0]);
    do { const j1 = yol[j0]; es[j0] = es[j1]; j0 = j1; } while (j0); }
  const o = Array(n).fill(null); for (let j = 1; j <= m; j++) if (es[j]) o[es[j] - 1] = kd[j - 1];
  return o.map((p, i) => { const [slot, x, y] = DIZ[d.ad][i]; return { slot, x, y, p, k: p ? uyumH(p, d, i) : 0 }; });
}
function doldur(id, d, kd, an) {  
  const kul = new Set(), L11 = d.yuvalar.map((_, i) => { const p = OYUNCU.get(id[i]); if (!p || kul.has(p.id) || !kd.includes(p)) return null; kul.add(p.id); return p; });
  d.yuvalar.forEach((y, i) => { if (L11[i]) return; const a = kd.filter(p => !kul.has(p.id)).sort((p, q) => an(q) * uyumK(q, y) - an(p) * uyumK(p, y))[0]; if (a) { L11[i] = a; kul.add(a.id); } });
  return d.yuvalar.map((_, i) => yuvaSatir(d, i, L11[i]));
}
let bxB = { an: '' };
export function bizXI() {
  const an = JSON.stringify([S.takt.diz, S.elle, lig.oynananHafta, kupaEvre(), lig.sezon, lig.kurulus, TA.tavirSecimi(lig, BEN), planAn()]); if (bxB.an !== an) bxB = { an, xi: S.elle && S.elle.diz === S.takt.diz ? doldur(S.elle.ids, DI.dizilisBul(kod(S.takt.diz)), K[0].kadro.filter(oynar), anlik) : ilk11(0, S.takt.diz) };
  return bxB.xi;
}
 
let rkB = { an: '' };
export const risk = {
  tumu() {
    const an = JSON.stringify([bizXI().map(s => s.p && s.p.id), lig.oynananHafta, kupaEvre(), S.hafta, lig.sezon, lig.kurulus, TA.tavirSecimi(lig, BEN), lig.antrenmanDefteri?.seanslar, planAn()]); if (rkB.an === an) return rkB.r;
    const G = onbirYaz(kopya(lig)), kt = S.hafta > HAFTA_SAYI ? kupaTuru() : null, h = G.fikstur[G.oynananHafta] || (kt && kt.ben ? { maclar: kt.T } : null);     return (rkB = { an, r: (h && KO.macSakatlikRiskleri(G, kur, [].concat(...h.maclar.map(m => [m.ev, m.dep])).map(id => (SI.onbirSec(L.macaHazirla(G, G.takimlar.find(t => t.id === id), kur), kur) || []).map(o => o && o.id).filter(Boolean)))) || {} }).r;
  },
  onbir() {  
    const R = this.tumu(); return bizXI().filter(s => s.p).map(s => { const d = KO.sakatlikOlasiligi(lig, s.p, kur, 11), N = [['kond', d.kondisyonKat], ['yas', d.yasKat], ['nuks', d.nuksKat], ['yapi', d.yatkinlikKat], ['ant', d.antrenmanKat]].sort((a, b) => b[1] - a[1]); return { p: s.p, slot: s.slot, r: R[s.p.id] || 0, neden: N[0][1] > 1.02 ? N[0][0] : 'yok', yorgun: d.kondisyon < 75, nuks: d.nuksKat > 1 }; }).sort((a, b) => b.r - a.r || a.p.id.localeCompare(b.p.id));
  },
  ort() { const L = this.onbir(); return L.reduce((t, x) => t + x.r, 0) / (L.length || 1); },
  yerine(id) {  
    const xi = bizXI(), i = xi.findIndex(s => s.p && s.p.id === id); if (i < 0) return null; const R = this.tumu(), kul = new Set(xi.map(s => s.p && s.p.id)), y = DI.dizilisBul(kod(S.takt.diz)).yuvalar[i], kl = xi[i].slot === 'KL';
    return K[0].kadro.filter(p => oynar(p) && !kul.has(p.id) && (p.mevki === 'KL') === kl && R[p.id] < R[id]).map(p => ({ p, i, g: anlik(p) * uyumK(p, y) })).sort((a, b) => b.g - a.g)[0] || null;
  },
  dinlendir(id) {
    if (S.asama !== 'hazirlik') return null; const y = this.yerine(id); if (!y) return null; const once = this.tumu()[id], ids = bizXI().map(s => (s.p ? s.p.id : null)); ids[y.i] = y.p.id; const eski = S.dinlen && JSON.stringify(S.elle) === S.dinlen.sonra ? S.dinlen.once : S.elle || null; S.elle = { diz: S.takt.diz, ids }; S.dinlen = { once: eski, sonra: JSON.stringify(S.elle) }; kaydet(); return { cikan: OYUNCU.get(id), giren: y.p, once, sonra: this.tumu()[y.p.id] };
  },
};
export function elleKur() { if (!S.elle || S.elle.diz !== S.takt.diz) S.elle = { diz: S.takt.diz, ids: bizXI().map(x => (x.p ? x.p.id : null)) }; }
export const aiMemo = { clear() { hz = { an: '' }; } };
export function aiXI(i) {  
  const H = hazir(); if (!H.xi.has(i)) { const mk = L.macaHazirla(H.G, H.G.takimlar[i], kur), on = L.motorOnbiri ? SI.onbirSec(mk, kur) : [], d = UY.motorDizilisi(on, kur), R = UY.sahayaDiz(on, kur, undefined, mk._ogrenme);
    H.xi.set(i, R.filter(r => r.oyuncu).map(r => { const g = d && DIZ[d.ad] && r.yuvaIndeksi !== null ? DIZ[d.ad][r.yuvaIndeksi] : [r.yuva.ad, r.yuva.x, r.yuva.y]; return { slot: g[0], x: g[1], y: g[2], p: OYUNCU.get(r.oyuncu.id), k: r.kat, diz: d && d.ad }; })); }
  return H.xi.get(i);
}
export function guc(xi, an) { let t = 0; xi.forEach(s => { if (s.p) t += an(s.p) * s.k; }); return t / 11; }
export function beklenen(ev, dep) {  
  const H = hazir(), an = [ev, dep, ev === 0 || dep === 0 ? bxB.an || bizXI() && bxB.an : ''].join('|');
  if (!H.bek.has(an)) { const G = onbirYaz({ ...H.G, takimlar: H.G.takimlar.map(t => ({ ...t })) }), o = SI.macOnizleme(L.macaHazirla(G, G.takimlar[ev], kur), L.macaHazirla(G, G.takimlar[dep], kur), kur); H.bek.set(an, { lev: o.evGucBeklenen, ldep: o.depGucBeklenen, hat: [o.ev, o.dep] }); }
  const sk = OS.stilKati(stilOf(ev), stilOf(dep)), hm = H.bek.get(an);  
  const xe = ev === 0 ? bizXI() : aiXI(ev), xd = dep === 0 ? bizXI() : aiXI(dep); return { ...hm, lev: hm.lev * sk[0].gol, ldep: hm.ldep * sk[1].gol, ge: guc(xe, anlikHam), gd: guc(xd, anlikHam), xe, xd };
}
 
export const ANLAYIS = [{ ad: 'Savunma' }, { ad: 'Dengeli' }, { ad: 'Hücum' }], PRES = [{ ad: 'Düşük' }, { ad: 'Orta' }, { ad: 'Yüksek' }], TEMPO = [{ ad: 'Yavaş' }, { ad: 'Normal' }, { ad: 'Hızlı' }];
export const carpanlar = () => ({ hucum: 1, savunma: 1, top: 0, kond: 0, gecYorgun: 1 });
 
let stB = { an: '' };
const stilH = () => { const an = surum + '|' + lig.takimlar.map(t => t.kadro.length).join(); if (stB.an !== an) { const d = DI.dizilisBul('4231'), T = lig.takimlar.map(t => DI.otomatikOnbir(t.kadro, d).map(s => s.oyuncu).filter(Boolean)), olcu = OS.stilOlcusu(T.flat()); stB = { an, olcu, ai: T.map((l, i) => (i ? OS.yapayStil(l, olcu, `${lig.kurulus}|${lig.sezon}|${lig.takimlar[i].id}`) : null)) }; } return stB; };
const bizKol = () => OS.kolTemizle(S.takt.stil), bizOn = () => bizXI().filter(s => s.p).map(s => s.p);
export const stilOf = i => (i ? stilH().ai[i] : stilOf0(bizOn()));
function stilOf0(on) { const H = stilH(), k = bizKol(), u = OS.takimUyumu(on, k, H.olcu); return { ...k, tip: OS.TIPLER[S.takt.stil?.tip] ? S.takt.stil.tip : 'dengeli', kod: OS.stilKodu(k), uyum: u.pay, n: u.n }; }
function stilleriYaz(G) { G.takimlar.forEach(t => { t.oyunStili = stilOf(ki(t.id)); }); return G; }
export const stil = {
  KOLLAR: OS.KOLLAR, STILLER: OS.STILLER, TIPLER: OS.TIPLER, ben: () => stilOf(0), rakip: i => stilOf(i),
  kartlar: () => { const H = stilH(), on = bizOn(); return Object.entries(OS.STILLER).map(([kod, s]) => { const u = OS.takimUyumu(on, s.kol, H.olcu); return { kod, ad: s.ad, kisa: s.kisa, kol: s.kol, n: u.n, toplam: u.toplam }; }); },
  uyanlar: () => OS.takimUyumu(bizOn(), bizKol(), stilH().olcu),
  sec(kod) { if (OS.STILLER[kod]) this.yaz(OS.STILLER[kod].kol); }, sifirla() { this.yaz(OS.BOS_KOL); },
  yaz(k) { S.takt.stil = { ...bizKol(), tip: stilOf(0).tip, ...k }; kaydet(); },
  savunma: () => { const o = OS.savunmaOnerileri(S.takt.diz), t = stilOf(0).tip; return Object.entries(o).map(([tip, diz]) => ({ tip, diz, ad: OS.TIPLER[tip].ad, secili: tip === t, a: Math.round((Math.exp(OS.TIPLER[tip].a) - 1) * 100), b: Math.round((Math.exp(OS.TIPLER[tip].b) - 1) * 100), yer: OS.SAVUNMA[diz].yer })); },
  diz: (xi, kod) => OS.savunmayaDiz(xi.map(s => ({ x: s.x, y: s.y, ad: s.slot, kaleci: s.slot === 'KL' })), kod || OS.savunmaOnerileri(S.takt.diz)[stilOf(0).tip]),
   
  sahne: (i, xi) => { const s = stilOf(i), d = i ? (aiXI(i)[0] || {}).diz || '4-4-2' : S.takt.diz; return { hat: s.hat, pres: s.pres, gen: s.genislik, sav: OS.savunmayaDiz(xi.map(q => ({ x: q.x, y: q.y, ad: q.slot, kaleci: q.slot === 'KL' })), OS.savunmaOnerileri(d)[s.tip]) }; },
  uyari: () => OS.uyari(bizKol()), ozet: r => OS.stilOzeti(stilOf(0), r == null ? null : stilOf(r)), kat: (ev, dep) => OS.stilKati(stilOf(ev), stilOf(dep)),
};
export const kararlar = {
  tavir: () => ({ secili: TA.tavirSecimi(lig, BEN), hak: TA.tavirKalanHak(lig, BEN, kur), ayar: TA.tavirAyari(kur), liste: Object.entries(TA.TAVIRLAR).map(([k, v]) => ({ kod: k, ad: v.ad })) }),
  tavirSec: k => { const r = TA.tavirSec(lig, BEN, k, kur); if (r.tamam) { ligKirli = true; kaydet(); } return r; },
  prim: () => PR.primDokumu(lig, BEN, kur),
  primSec: k => { const r = PR.primSozVer(lig, BEN, k, kur); if (r.tamam) { ligKirli = true; kaydet(); } return r; },
  kasa: () => Number(lig.takimlar[0].kasa) || 0, para: v => EK.paraYaz(v, kur.ekonomi),
};

 
export function siralama(tablo = S.tablo) {  
  if (tablo === S.tablo) return puanT().map(r => ki(r.id));
  return K.map((k, i) => i).sort((a, b) => { const x = tablo[a], y = tablo[b]; return y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || K[a].ad.localeCompare(K[b].ad, 'tr'); });
}
export const siraNo = i => siralama().indexOf(i) + 1;
export function siradaki() { const h = S.asama === 'bitti' ? S.hafta + 1 : S.hafta; if (S.asama === 'sezonsonu') return null;
  if (h > HAFTA_SAYI) { const tr = kupaTuru(); if (!tr || !tr.ben) return null; const ev = ki(tr.ben.ev), dep = ki(tr.ben.dep), ad = KUPA_TUR(tr.T.length); return { h, ev, dep, rakip: ev === 0 ? dep : ev, ic: ev === 0, kupa: ad, hAd: 'Kupa · ' + ad }; }
  const f = FIK[h - 1].find(([a, b]) => a === 0 || b === 0); return f ? { h, ev: f[0], dep: f[1], rakip: f[0] === 0 ? f[1] : f[0], ic: f[0] === 0, hAd: h + '. hafta' } : null; }




const KUPA_ODUL = { taban: 56.4, giris: .2385, tur: { 4: [.477, 0], 2: [1.06, .53], 1: [2.12, 1.06] } };
function kupaOde(id, gbp) {
  const e = kur.ekonomi, tv = Number(e?.siralamaGeliri) || 0; if (!e?.acik || !tv || !gbp) return 0;
  const v = Math.round(gbp * tv / KUPA_ODUL.taban * 1000) / 1000, t = lig.takimlar.find(x => x.id === id); if (!t || !v) return 0;
  t.kasa = Math.round(((t.kasa || 0) + v) * 1000) / 1000; const o = lig.kupa.odul ||= {}; o[id] = Math.round(((o[id] || 0) + v) * 1000) / 1000; return v;
}
const kupaOdulSay = gbp => { const tv = Number(kur.ekonomi?.siralamaGeliri) || 0; return kur.ekonomi?.acik && tv ? Math.round(gbp * tv / KUPA_ODUL.taban * 1000) / 1000 : 0; };
function KUPA_TUR(n) { return n === 1 ? 'Final' : n === 2 ? 'Yarı final' : n === 4 ? 'Çeyrek final' : `Son ${n * 2}`; }    
function kupaAktif() { const k = lig.kupa; return k && k.sezon === lig.sezon && !k.bitti ? k : null; }
function kupaTuru() { const k = kupaAktif(); if (!k) return null; const i = k.turlar.length - 1, T = k.turlar[i]; if (!T || T.every(m => m.sonuc)) return null; return { k, i, T, ben: T.find(m => m.ev === BEN || m.dep === BEN) || null }; }
function takimAd(id) { return lig.takimlar.find(t => t.id === id)?.ad || id; }
function kupaKur() {
  if (lig.kupa && lig.kupa.sezon === lig.sezon) return lig.kupa; const ka = kur.kupa || {}; if (ka.acik === false) return null;
  const tab = puanT(), n = tab.length >= 8 ? 8 : tab.length >= 4 ? 4 : 0; if (!n) return null;
  const T = tab.slice(0, n), tohum = [lig.sezon, 'kupa', lig.kurulus || ''].join('|'), k = KP.kuraCek(T.map((r, i) => ({ id: r.id, sira: i + 1 })), tohum);
  lig.kupa = { sezon: lig.sezon, tohum, katilan: T.map(r => r.id), turlar: [k.eslesme.map(([ev, dep]) => ({ ev, dep }))], bitti: false, sampiyon: null, finalist: null };
  lig.kupa.ligCeza = lig.cezaDefteri || {}; lig.cezaDefteri = {}; if (lig.primDefteri?.sozler) delete lig.primDefteri.sozler[BEN];    T.forEach(r => kupaOde(r.id, KUPA_ODUL.giris));
  const b = lig.kupa.turlar[0].find(m => m.ev === BEN || m.dep === BEN);
  GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 1, hafta: lig.oynananHafta, baslik: b ? `Kupa kurası: ${KUPA_TUR(n / 2).toLocaleLowerCase('tr-TR')}de rakibimiz ${takimAd(b.ev === BEN ? b.dep : b.ev)}` : 'Kupa bizsiz oynanacak',
    metin: b ? `Ligi ilk ${n}'${n === 4 ? 'te' : 'de'} bitiren kulüpler sezon sonu kupasında eleme usulü oynar. Berabere biten maç uzatmaya, uzatmada da eşitlik bozulmazsa penaltılara gider. Kupa maçları lig tablosunu etkilemez. ${kupaOdulSay(KUPA_ODUL.giris) ? `Ödül kasaya girer: katılım ${EK.paraYaz(kupaOdulSay(KUPA_ODUL.giris), kur.ekonomi)}, kupayı kazanana toplam ${EK.paraYaz(Math.round([KUPA_ODUL.giris, ...(n === 8 ? [KUPA_ODUL.tur[4][0]] : []), KUPA_ODUL.tur[2][0], KUPA_ODUL.tur[1][0]].reduce((t, g) => t + kupaOdulSay(g), 0) * 1000) / 1000, kur.ekonomi)}. ` : ''}Kupada sakatlanan oyuncu sonraki turları kaçırabilir; kupada görülen kart yalnız kupada cezaya döner, ligdeki cezalar gelecek sezona kalır.` : `Sezon sonu kupasına yalnız ligi ilk ${n}'${n === 4 ? 'te' : 'de'} bitiren kulüpler katılır.` }]);
  return lig.kupa;
}
 
function kupaTuruOyna(emir, tr) {
  const C = onbirYaz(kopya(lig)), bz = C.takimlar.find(t => t.id === BEN); if (emir?.length) bz.canliEmir = emir; stilleriYaz(C); BE.sezonBeklentisiniKur(C, kur);
  C.fikstur = [...C.fikstur, { hafta: lig.fikstur.length + 1 + tr.i, maclar: tr.T.map(x => ({ ev: x.ev, dep: x.dep })) }]; C.oynananHafta = lig.fikstur.length;
   
  const antOnce = JSON.parse(JSON.stringify(C.antrenmanDefteri?.seanslar || {}));
  const h = L.haftaOynat(C, kur), ort = id => { const r = (C.takimlar.find(t => t.id === id)?.kadro || []).map(p => Number(p.reyting) || 0).sort((a, b) => b - a).slice(0, 11); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0; };
  const sonuc = h.sonuclar.map(m => { const ist = m.istatistik || {}, s = KP.kupaMaciBitir({ evGol: m.evGol, depGol: m.depGol }, { ev: ist.evBeklenen, dep: ist.depBeklenen }, { ev: ort(m.ev), dep: ort(m.dep) }, [lig.kupa.tohum, tr.i, m.ev, m.dep].join('|')); return { ev: m.ev, dep: m.dep, ...s }; });
  const m = h.sonuclar.find(x => x.ev === BEN || x.dep === BEN) || null; const gel = {}; Object.values(antOnce).flat().forEach(x => { const v = C.gelisimDefteri?.oyuncular?.[x?.oyuncuId]; if (v) gel[x.oyuncuId] = v; });
  return { h, m, m2: m && L.m2Tam.get(m), sonuc, tr, kond: C.kondisyonDefteri, kes: C.keskinlikDefteri || null, ceza: C.cezaDefteri, ant: C.antrenmanDefteri || null, gel };    
}
function kupaOzet(b) { const s = b.sonuc.find(x => x.ev === BEN || x.dep === BEN); return s ? { tur: KUPA_TUR(b.tr.T.length), s } : null; }
 
function kupaSonucYaz(b) {
  const k = lig.kupa, ad = KUPA_TUR(b.tr.T.length); if (b.kond) lig.kondisyonDefteri = b.kond; if (b.kes) lig.keskinlikDefteri = b.kes; if (b.ceza) lig.cezaDefteri = b.ceza; if (b.ant) lig.antrenmanDefteri = b.ant; if (b.gel && Object.keys(b.gel).length) { const g = (lig.gelisimDefteri ||= {}); g.oyuncular ||= {}; Object.assign(g.oyuncular, b.gel); }
   
  try { const IL = GK.iletileriUret(b.h, BEN, lig).filter(x => x.tur === 'sakatlik' || x.tur === 'iyilesme' || x.tur === 'ceza').map(x => ({ ...x, hafta: Number(lig.oynananHafta) || 0, kupa: 1, ...(x.tur === 'ceza' ? { metin: [x.metin, 'kupa cezası, lige taşınmaz'].filter(Boolean).join(' · ') } : {}) })); if (IL.length) GK.kutuyaEkle(lig, IL); } catch (e) { console.error('kupa mektupları:', e); }
  b.tr.T.forEach(x => { const s = b.sonuc.find(y => y.ev === x.ev && y.dep === x.dep); if (!s) return; x.sonuc = { evGol: s.evGol, depGol: s.depGol, uzatma: s.uzatma, penalti: s.penalti ? { ev: s.penalti.ev, dep: s.penalti.dep } : null, kazanan: s.kazanan }; x.gecen = s.kazanan === 'ev' ? x.ev : x.dep; const od = KUPA_ODUL.tur[b.tr.T.length]; if (od) { x.odul = [kupaOde(x.gecen, od[0]), kupaOde(x.gecen === x.ev ? x.dep : x.ev, od[1])]; } });
  const ben = b.tr.T.find(x => x.ev === BEN || x.dep === BEN);
   
  const prim = ben ? PR.primiOde({ takimlar: lig.takimlar, primDefteri: lig.primDefteri, oynananHafta: (Number(lig.oynananHafta) || 0) + 1 }, kur, [{ ev: ben.ev, dep: ben.dep, evGol: ben.gecen === ben.ev ? 1 : 0, depGol: ben.gecen === ben.ev ? 0 : 1 }]).find(x => x.takim === BEN) : null;
  if (ben && b.m) { const s = ben.sonuc, uz = s.uzatma, sm = sonMacYap(b.m); sm.skor = [s.evGol + (uz ? uz.ev : 0), s.depGol + (uz ? uz.dep : 0)]; sm.sonuc = ben.gecen === BEN ? 'G' : 'M'; sm.etiket = `Kupa · ${ad}${s.penalti ? ` · penaltılar ${s.penalti.ev}–${s.penalti.dep}` : uz ? ' · uzatmada' : ''}`; delete sm.ev; delete sm.dep; ben.sonMac = sm; }    
  if (b.tr.T.length > 1) k.turlar.push(KP.sonrakiTur(b.tr.T.map(x => x.gecen), k.tohum, b.tr.i + 1).map(([ev, dep]) => ({ ev, dep })));
  else { k.bitti = true; if ('ligCeza' in k) { lig.cezaDefteri = k.ligCeza; delete k.ligCeza; } k.sampiyon = ben ? ben.gecen : b.tr.T[0].gecen; k.finalist = b.tr.T[0].gecen === b.tr.T[0].ev ? b.tr.T[0].dep : b.tr.T[0].ev; }
  if (ben) { const s = ben.sonuc, biz = ben.ev === BEN, rk = takimAd(biz ? ben.dep : ben.ev), a = s.evGol + (s.uzatma ? s.uzatma.ev : 0), d = s.depGol + (s.uzatma ? s.uzatma.dep : 0), sk = biz ? `${a}–${d}` : `${d}–${a}`, ek = s.penalti ? ` (penaltılar ${biz ? s.penalti.ev + '–' + s.penalti.dep : s.penalti.dep + '–' + s.penalti.ev})` : s.uzatma ? ' (uzatmada)' : '', gec = ben.gecen === BEN;
    GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 1, hafta: lig.oynananHafta, baslik: gec ? (ad === 'Final' ? 'KUPA BİZİM!' : `Kupada ${KUPA_TUR(b.tr.T.length / 2).toLocaleLowerCase('tr-TR')}deyiz`) : `Kupaya ${ad.toLocaleLowerCase('tr-TR')}de veda ettik`, metin: `${ad}: ${rk} karşısında ${sk}${ek}.${ben.odul?.[gec ? 0 : 1] ? ` Tur ödülü ${EK.paraYaz(ben.odul[gec ? 0 : 1], kur.ekonomi)} kasaya girdi; kupadan toplam ${EK.paraYaz(lig.kupa.odul?.[BEN] || 0, kur.ekonomi)}.` : ''}${prim?.tutar ? ` Prim için kasadan ${EK.paraYaz(prim.tutar, kur.ekonomi)} çıktı.` : ''}` }]); }
}
 
function kupaIlerle() {
  let tr; while ((tr = kupaTuru()) && !tr.ben) kupaSonucYaz(kupaTuruOyna([], tr));
  const k = lig.kupa; if (k && k.sezon === lig.sezon && k.bitti && !k.duyuru) { k.duyuru = true; if (k.sampiyon !== BEN) GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 2, hafta: lig.oynananHafta, baslik: `Kupayı ${takimAd(k.sampiyon)} kazandı`, metin: `Finalde ${takimAd(k.finalist)} yenildi.` }]); }
}
 
export function kupaGorunum() { const k = lig.kupa; if (!k || k.sezon !== lig.sezon) return null; return { bitti: k.bitti, sampiyon: k.sampiyon != null ? ki(k.sampiyon) : null, turlar: k.turlar.map(T => ({ ad: KUPA_TUR(T.length), maclar: T.map(x => ({ ev: ki(x.ev), dep: ki(x.dep), s: x.sonuc || null, gecen: x.gecen != null ? ki(x.gecen) : null })) })) }; }
export const mutlakHafta = () => S.sezonNo * 100 + S.hafta, tohumHafta = () => 0;
export const ortMoral = () => { const k = K[0].kadro; return k.reduce((t, p) => t + durum(p).moral, 0) / k.length; };
 
 
export const macHavasi = h => { const f = lig.fikstur[h - 1], m = f && f.maclar.find(x => x.ev === BEN || x.dep === BEN); return m ? L.macHavasi(lig, f.hafta, m.ev, m.dep) : null; };
export const macTarihi = h => KB.haftaTarihi(lig.sezon, h);
export const moralAd = v => MO.moralYazisi({ moral: v }, kur);
export const formAd = v => MO.formYazisi({ form: v }, kur);
 
const hedefi = s => YK.hedefBul(s, lig.takimlar.length);
export function hedef(s) { const h = hedefi(s); return h ? h.ad : null; }
const bekler = s => YK.hedefIster(hedefi(s));
export const gucSirasi = () => K.map((_, i) => ({ i, g: guc(i ? aiXI(i) : bizXI(), anlik) })).sort((a, b) => b.g - a.g).findIndex(x => x.i === 0) + 1;
 
export const sezonHedefi = () => { const h = YK.guvenHesapla(lig, BEN, kur, puanT()); return h ? { ad: h.hedef.ad, sira: h.hedef.sira, beklenenSira: h.beklenenSira, beklenenPuan: h.beklenen, simdikiPay: h.pay, alinan: h.alinan, yerin: h.sira, tutuyor: h.sira ? h.sira <= h.hedef.sira : null, yazi: h.sira ? `${YK.hedefYazi(h.hedef)}, şimdi ${h.sira}. sıradasın` : `${YK.hedefYazi(h.hedef)}, beklenen ${tr1(h.beklenen)} puan` } : null; };
 
export function tehlikeli(i) { const y = sezonSay(), xi = aiXI(i).filter(s => s.p && HAT[s.slot] !== 'KL').map(s => s.p), g = xi.slice().sort((a, b) => (y.get(b.id)?.gol || 0) - (y.get(a.id)?.gol || 0) || b.hucum - a.hucum)[0], n = y.get(g.id)?.gol || 0; return { p: g, n: n || g.hucum, alt: n ? 'gol bu sezon' : 'hücum gücü' }; }

 
const para = v => bagla(globalThis.C?.paraRakam?.() || Math.abs(Number(v) || 0) < 1 ? `${(Number(v) || 0).toFixed(3).replace('.', ',')} ${kur.ekonomi.birim || 'M'}` : EK.paraYaz(v, kur.ekonomi)), benT = () => lig.takimlar.find(t => t.id === BEN);
let dunyaB = null, dunyaS = null, araB = null;
 
 
function* gucSiraUret(L) { const m = new Map(); for (const p of L) { const g = m.get(p.reyting); if (g) g.push(p); else m.set(p.reyting, [p]); } yield; const R = []; for (const k of [...m.keys()].sort((a, b) => b - a)) { const g = m.get(k).sort((a, b) => a.yas - b.yas || (a.id < b.id ? -1 : 1)); for (const p of g) R.push(p); yield; } return R; }
const gucSirali = L => planBitir(gucSiraUret(L));
 
function dunyaBedel(p) { const B = dunyaS.bedel ||= new Map(), x = B.get(p.id); if (x && x[0] === p.reyting && x[1] === p.yas) return x[2]; const v = EK.serbestAlisFiyati(p, kur.ekonomi); B.set(p.id, [p.reyting, p.yas, v]); return v; }
function dunyaSerbest() { const an = lig.sezon + lig.oynananHafta + (lig.transferler || []).length + '|' + (lig.yurtdisi7 || []).length + '|' + lig.takimlar.map(t => t.kadro.length).join();     if (dunyaS?.an !== an) dunyaS = { an, L: WA.serbestOyuncular(lig, dunyaB) }; return dunyaS.L; }
function kadroDegisti() { ligKirli = true; hz = { an: '' }; bxB = { an: '' }; syB = { an: '' }; pnB = { an: '' }; const v = new Set(benT().kadro.map(p => p.id)); if (S.elle) S.elle.ids = S.elle.ids.map(i => (v.has(i) ? i : null));
   
  for (const s of HP.seanslar(lig, BEN).slice()) if (!v.has(s.oyuncuId)) AN.seansSil(lig, BEN, s.oyuncuId, kur); if (denemede) return; gorunumKur(); mesajKur(); kaydet(); }
 
let denemede = false;
 
function pencereIsle() {
  const an = lig.sezon + '|' + (Number(lig.oynananHafta) || 0); if (S.asama !== 'hazirlik' || lig.pencere7 === an || S.hafta > HAFTA_SAYI) return; lig.pencere7 = an; YA.altyapiGeri(lig);    
  const once = new Map([...(lig.dusen7 || []), ...lig.takimlar.flatMap(t => t.kadro)].map(p => [p.id, p])), y = YT.yapayTransferleriIsle(lig, kur), ad = id => lig.takimlar.find(t => t.id === id)?.ad;
  { const z = lig.artirma7; if (z && z.durum === 'acik' && z.an !== an && z.o) { z.rakipler = artRakipler(z.o, z.an); const a = AT.artirmaAc({ oyuncuId: z.o.id, acilis: z.acilis }); artUygula(z, a, AT.yapayCoz(a, z.rakipler, 0), true); } }    
  if (kur.waiver?.acik) { const h = { oyuncular: [...once.values()] }; if (kur.transfer?.yapayTransfer !== false) WA.yapayTalepleriYaz(lig, h, kur); WA.waiverIsle(lig, h, kur);     } else { lig.waiverListesi = []; lig.waiverTalepleri = []; }
  lig.dusen7 = (lig.waiverListesi || []).map(w => once.get(w.oyuncuId)).filter(Boolean);
  if (y.length) GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Transfer haberi', onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik: `Ligde ${y.length} transfer oldu`, metin: y.map(x => `${ad(x.alan)} ${x.gelen} oyuncusunu ${ad(x.satan)} kulübünden aldı (karşılığında ${x.giden}${x.nakit ? ` ve ${EK.paraYaz(x.nakit, kur.ekonomi)}` : ''}).`).join(' ') }]);
  const g = GT.gelenTeklifleriIsle(lig, kur), oy = id => lig.takimlar.flatMap(t => t.kadro).find(p => p.id === id)?.ad || 'Oyuncun';
  if (g.cekilen.length) GK.kutuyaEkle(lig, g.cekilen.map(k => ({ tur: 'transfer', gonderen: ad(k.kime), onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik: `${ad(k.kime)} teklifini geri çekti`, metin: `${oy(k.y)} için verdikleri teklif düştü. ${k.sebep}` })));
  kararIsle(); ligKirli = true;
}
 
export const onizle = {
  yari: () => Math.floor((lig.fikstur || []).length / 2), hafta: () => Number(lig.oynananHafta) || 0,
  kopya(h) { const k = kopya({ ...lig, transferler: [] }); k.oynananHafta = h; return k; },
   
  etken(al, st, y, x, pay) { const t = i => lig.takimlar.find(q => q.id === i), A = t(al), B = t(st), Y = B.kadro.find(o => o.id === y), X = A.kadro.find(o => o.id === x), kd = A.kadro.filter(o => o.mevki === Y.mevki).sort((a, b) => a.reyting - b.reyting)[0], r = (X || kd || Y).reyting; return { fark: Y.reyting - r, xr: r, kasa: Math.round(Math.max(0, SP.harcanabilirKasa(lig, A)) * pay * 100) / 100, ilgi: RZ.ilgi(RZ.rizaGirdisi(lig, Y, B, A, kur)).kademe, yedek: !SI.ilkOnbir(B.kadro, 11).some(o => o.id === y) }; },
  yeri: y => lig.takimlar.find(t => t.kadro.some(o => o.id === y))?.id || null,
  rakipler() { const k = this.kopya(this.yari()); k.yapayTransferDefteri = []; YT.yapayTransferleriIsle(k, kur); return (k.transferler || []).filter(t => t.yapay).map(t => ({ al: t.kimdenId, st: t.kimeId, y: t.gelenId[0], x: t.gidenId[0], nakit: t.nakit, z: this.etken(t.kimdenId, t.kimeId, t.gelenId[0], t.gidenId[0], YT.KASA_PAYI) })); },
  bize(n) { const k = this.kopya(this.hafta()), o = []; for (let i = 1; i <= n; i++) { k.oynananHafta = this.hafta() + i; GT.gelenTeklifleriIsle(k, kur).yeni.forEach(x => o.push({ d: i, al: x.kime, st: BEN, y: x.y, x: x.x, nakit: x.nakit, z: this.etken(x.kime, BEN, x.y, x.x, GT.AYAR.kasaPayi) })); } return o; },
  olan: () => ({ t: (lig.transferler || []).filter(t => t.yapay), g: (lig.gelenTeklif?.l || []).map(x => ({ no: x.no, h: x.hafta, kime: x.kime, y: x.y, d: x.durum })), kurulus: lig.kurulus }),
};


const tabanAn = p => p.reyting;
const tabanTop = x => x.reduce((a, s) => a + (s.p ? s.p.reyting * s.k : 0), 0) / 11;
const tabanXI = (kd, d, bas = null) => { if (kd.length >= 11) return enIyi11(kd, d, tabanAn); const id = bas || DI.otomatikOnbir(kd.map(({ id, mevki, reyting }) => ({ id, mevki, reyting })), d).map(s => s.oyuncu?.id || null); return iyilestir(doldur(id, d, kd, tabanAn), d, kd, tabanAn); };
const tabanGucu = kd => tabanTop(tabanXI(kd, DI.dizilisBul(kod(S.takt.diz))));
const tabanOnceSonra = (kd, yeni) => { const d = DI.dizilisBul(kod(S.takt.diz)), x = tabanXI(kd, d), ys = new Set(yeni.map(p => p.id)), bas = x.map(s => (s.p && ys.has(s.p.id) ? s.p.id : null));
  return [tabanTop(x), yeni.length >= 11 ? tabanTop(tabanXI(yeni, d)) : Math.max(tabanTop(tabanXI(yeni, d)), tabanTop(tabanXI(yeni, d, bas)))]; };


const YD = 'yd', YD_AD = 'Yurt dışından bir kulüp';
const artAn = () => lig.sezon + '|' + (Number(lig.oynananHafta) || 0), artAcik = () => kur.transfer?.acik !== false && kur.ekonomi?.acik !== false;
function artRakipler(o, an) {
  const R = [];
  

  if (kur.transfer?.yapayTransfer === false) { const f = EK.fiyat(o, kur.ekonomi); R.push({ kulup: YD, ad: YD_AD, tavan: AT.yapayTavan(f, YD, o.id, an, 1.05), azami: Math.round(f * 2 * 1000) / 1000, birak: null }); return R; }
  for (const t of lig.takimlar) {
    if (t.id === BEN || t.kullanici || t.donuk || (Number(t.kasa) || 0) < 0) continue;
    const ayni = (t.kadro || []).filter(q => q.mevki === o.mevki).sort((x, y) => x.reyting - y.reyting || (x.id < y.id ? -1 : 1)), xi = SI.ilkOnbir(t.kadro || [], 11).filter(q => q.mevki === o.mevki).sort((x, y) => x.reyting - y.reyting);
    const w = xi[0] || ayni[0], birak = ayni[0]; if (!w || !birak || o.reyting < w.reyting + 2 || WA.kadroyaSigarMi(o, t.kadro.filter(q => q.id !== birak.id), kur)) continue;
    const azami = Math.round((Math.max(0, SP.harcanabilirKasa(lig, t)) + EK.serbestSatisFiyati(birak, kur.ekonomi)) * 1000) / 1000;
    R.push({ kulup: t.id, ad: t.ad, tavan: AT.yapayTavan(EK.fiyat(o, kur.ekonomi), t.id, o.id, an, 1 + Math.min(0.3, (o.reyting - w.reyting) / 30)), azami, birak: birak.id });
  }
  return R;
}
function artLot() {
  const an = artAn(), z = lig.artirma7; if (z && z.an === an) return z;
  if (!dunyaB || S.asama !== 'hazirlik' || !artAcik()) return null;
  const bekl = new Set((lig.waiverListesi || []).map(w => w.oyuncuId)), r = SI.uretec(SI.tohumla(['artirma7', lig.kurulus || '', an].join('|')));
  

  const kasaUst = lig.takimlar.filter(t => t.id !== BEN && !t.kullanici && !t.donuk).map(t => Math.max(0, SP.harcanabilirKasa(lig, t)) + Math.max(0, ...(t.kadro || []).map(q => EK.serbestSatisFiyati(q, kur.ekonomi)))).sort((x, y) => y - x), esik = kur.transfer?.yapayTransfer === false ? ART.azamiIle(null) * 0.85 : (kasaUst[1] || 0) / 0.9;    
  const gecer = o => artRakipler(o, an).filter(x => x.azami >= EK.fiyat(o, kur.ekonomi) * 0.9).length >= (kur.transfer?.yapayTransfer === false ? 1 : 2), aday = [];    
  for (const p of WA.serbestOyuncular(lig, dunyaB).filter(p => !p.pasif && !bekl.has(p.id) && EK.fiyat(p, kur.ekonomi) <= esik).sort((x, y) => y.reyting - x.reyting || (x.id < y.id ? -1 : 1))) { if (gecer(p)) aday.push(p); if (aday.length >= 12) break; }
  lig.artirma7 = { an, durum: 'yok' };
  for (const o of aday.map(p => [r(), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]).slice(0, 1)) { lig.artirma7 = { an, o: kopya(o), acilis: Math.max(0.1, Math.round(EK.fiyat(o, kur.ekonomi) * 5) / 10), durum: 'acik' }; break; }
  ligKirli = true; kaydet(); return lig.artirma7;
}
 
function artUygula(z, a, s, sessiz) {
  const ad = id => (id === BEN ? 'Sen' : id === YD ? YD_AD : lig.takimlar.find(t => t.id === id)?.ad || id), para = v => EK.paraYaz(v, kur.ekonomi), o = z.o;
  let r = { tamam: false, sebep: 'Teklif gelmedi.' };
  const bid = s.kazanan ? (s.kazanan === BEN ? z.birak : (z.rakipler || []).find(x => x.kulup === s.kazanan)?.birak) || undefined : undefined, bo = bid && lig.takimlar.find(t => t.id === s.kazanan)?.kadro.find(q => q.id === bid);
  if (s.kazanan === YD) { r = { tamam: true }; lig.yurtdisi7 = [...new Set([...(lig.yurtdisi7 || []), o.id])]; }    
  else if (s.kazanan) r = WA.serbestAl(lig, s.kazanan, o, bid, kur, undefined, s.fiyat);
  if (r.tamam && bo) lig.dusen7 = [...(lig.dusen7 || []), bo];    
  z.sonuc = { ...s, tamam: r.tamam, sebep: r.tamam ? '' : r.sebep || '' }; z.durum = 'bitti'; z.teklifler = a.teklifler.slice(-12).map(x => ({ kulup: x.kulup, tutar: x.tutar }));
  const baslik = !s.kazanan ? `${o.ad} açık artırmada satılmadı` : !r.tamam ? `${o.ad} için açık artırma sonuçsuz kaldı` : s.kazanan === BEN ? `${o.ad} artık senin` : s.kazanan === YD ? `${o.ad} yurt dışına gitti` : `${o.ad} açık artırmada ${ad(s.kazanan)} kulübüne gitti`;
  const metin = !s.kazanan ? `Açılış fiyatı ${para(z.acilis)} idi, teklif gelmedi.` : `${s.teklifSayisi} teklif verildi, son fiyat ${para(s.fiyat)}.${r.tamam ? '' : ` Transfer olmadı: ${r.sebep}`}`;
  GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Açık artırma', onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik, metin }]);
  ligKirli = true; if (!sessiz) { if (r.tamam) kadroDegisti(); else kaydet(); }
  return z.sonuc;
}
let artC = null;  
const ART = {
  lot: () => artLot(), canli: () => !!artC,
  ilgi() { const z = lig.artirma7; return z?.o && z.durum === 'acik' ? artRakipler(z.o, z.an).length : 0; },
  zaman: () => (artC ? (performance.now() - artC.t0) / 1000 : 0),
  azami() { return this.azamiIle(lig.artirma7?.birak); },
  azamiIle(birak) { const b = birak && benT().kadro.find(q => q.id === birak); return Math.round((Math.max(0, SP.harcanabilirKasa(lig, benT())) + (b ? EK.serbestSatisFiyati(b, kur.ekonomi) : 0)) * 1000) / 1000; },
   
  baslat(birak) {
    const z = artLot(); if (!z || z.durum !== 'acik' || artC) return { tamam: false, sebep: 'Bu hafta açık artırma yok.' };
    const d = WA.serbestAl(kopya(lig), BEN, z.o, birak || undefined, kur, undefined, z.acilis); if (!d.tamam) return d;
    z.birak = birak || null; z.rakipler = artRakipler(z.o, z.an); artC = { a: AT.artirmaAc({ oyuncuId: z.o.id, acilis: z.acilis, zaman: 0 }), t0: performance.now() }; return { tamam: true };
  },
  durum() { const a = artC?.a; if (!a) return null; const t = this.zaman(); return { fiyat: a.fiyat, lider: a.lider, enAz: AT.sonrakiEnAz(a), kalan: Math.max(0, a.bitis - t), azami: this.azami(), teklifler: a.teklifler.slice(-8), bitti: t >= a.bitis }; },
  teklif(tutar) { return artC ? AT.teklifVer(artC.a, { kulup: BEN, tutar, zaman: this.zaman(), azami: this.azami() }) : { tamam: false, sebep: 'Açık artırma başlamadı.' }; },
  yapay() { return artC && !artC.a.kapali && this.zaman() < artC.a.bitis ? AT.yapayTur(artC.a, lig.artirma7.rakipler, this.zaman()) : null; },
   
  bitir(hizli) { if (!artC) return null; const a = artC.a, z = lig.artirma7, s = hizli ? AT.yapayCoz(a, z.rakipler, this.zaman()) : AT.kapat(a, this.zaman()); if (!s) return null; artC = null; return artUygula(z, a, s); },
  ad: id => (id === BEN ? 'Sen' : id === YD ? YD_AD : lig.takimlar.find(t => t.id === id)?.ad || id),
};
export const pazar = {
   
  donem() { const d = TR.pencereDurumu(lig, kur); return Object.assign({}, d, { metin: TR.pencereMetni(d) }); },
   
  gelen: {
    liste: () => GT.acikGelenler(lig, kur), tavan: no => (GT.acikGelenler(lig, kur).some(x => x.no === no) ? GT.istenebilir(lig, kur, no) : 0),  
    iste(no, n) { const r = GT.dahaIste(lig, kur, no, n); ligKirli = true; kaydet(); return r; },
    reddet(no) { const r = GT.reddet(lig, no); ligKirli = true; kaydet(); return r; },
     
    kabul(no) { const r = GT.kabulEt(lig, kur, no); if (r.tamam && !r.istenen) { const i = TM.imzala(lig, kur); if (!i.tamam) { TM.vazgec(lig); r.tamam = false; r.sebep = i.sebep; } else r.imza = true; } if (r.imza) kadroDegisti(); else { ligKirli = true; kaydet(); } return r; },
    etki(Y, X) { const kd = benT().kadro.filter(q => !q.altyapi); return tabanOnceSonra(kd, [...kd.filter(q => q.id !== Y.id), ...(X ? [X] : [])]); },
     
    net(no, n) { const k = GT.acikGelenler(lig, kur).find(x => x.no === no); if (!k) return 0; const e = TR.transferKasaEtkisi({ kimden: BEN, kime: k.al.id, verilen: [k.Y], istenen: k.X ? [k.X] : [], nakit: -(n ?? k.nakit) }, lig, kur).veren; return Math.round((e.sonra - e.once) * 1000) / 1000; },
  },
  para, kasa: () => Number(benT().kasa) || 0, sinir: () => ({ toplam: kur.kadro.toplam, simdi: benT().kadro.filter(q => !q.altyapi).length }),
  fiyat: p => EK.fiyat(p, kur.ekonomi), bedel: p => EK.serbestAlisFiyati(p, kur.ekonomi),
  async dunyaAc() { if (!dunyaB) { const h = await havuzHazir(false); await giydirAra(h); if (!dunyaB) dunyaB = h; } if (araB !== dunyaB) { AR.aramayiIsit(dunyaB.oyuncular); araB = dunyaB; } return true; },
    async isit() { if (!dunyaB) return; const L = dunyaSerbest(), D = dunyaS; if (D.sirali) return; await new Promise(o => setTimeout(o)); if (dunyaS !== D) return; const u = gucSiraUret(L); let r = u.next(), t = performance.now(); while (!r.done) { if (performance.now() - t > 6) { await new Promise(o => setTimeout(o)); if (dunyaS !== D) return; t = performance.now(); } r = u.next(); } D.sirali ||= r.value; t = performance.now(); for (const p of L) { dunyaBedel(p); if (performance.now() - t > 6) { await new Promise(o => setTimeout(o)); if (dunyaS !== D) return; t = performance.now(); } } },
  dunyaHazir: () => !!dunyaB, dunyaOyuncular: () => (dunyaB ? WA.serbestOyuncular(lig, dunyaB) : []),    
   
  liste({ q = '', kaynak = 'lig', hat = '', yas = 0, enCok = 0, sirala = 'guc' } = {}, adet = 250) {
    const ara = AR.oyuncuSuzgeci(q), dn = kaynak === 'dunya'; let L;
    if (dn) { if (!dunyaB) return { toplam: 0, satir: [] }; L = dunyaSerbest(); if (sirala === 'guc') L = dunyaS.sirali ||= gucSirali(L); }
    else L = K.slice(1).flatMap(k => k.kadro);
    const f = p => (dn ? dunyaBedel(p) : this.fiyat(p)), y = L.filter(p => (!hat || HAT[p.mevki] === hat) && (!yas || p.yas <= yas) && (!ara || ara(p)) && (!enCok || f(p) <= enCok));
    const s = { guc: (a, b) => b.reyting - a.reyting || a.yas - b.yas, yas: (a, b) => a.yas - b.yas || b.reyting - a.reyting, fiyat: (a, b) => f(a) - f(b) || b.reyting - a.reyting }[sirala];
    if (!dn || sirala !== 'guc') y.sort((a, b) => s(a, b) || (a.id < b.id ? -1 : 1));
     
    if (dn && sirala === 'guc') { const ek = p => p.reyting + '|' + Number(f(p)).toPrecision(3), S = []; for (let i = 0; i < y.length && i < adet;) { const e = ek(y[i]), G = new Map(); let j = i; for (; j < y.length && ek(y[j]) === e; j++) { const m = y[j].mevki; if (!G.has(m)) G.set(m, []); G.get(m).push(y[j]); } const L2 = [...G.values()]; for (let k = 0, kalan = j - i; kalan > 0; k++) for (const g of L2) if (g[k]) { S.push(g[k]); kalan--; } i = j; } for (let i = 0; i < S.length; i++) y[i] = S[i]; }
    return { toplam: y.length, satir: y.slice(0, adet).map(p => ({ p, ki: dn ? null : p.ki, fiyat: f(p) })) };
  },
  artirma: ART,
  bul: id => OYUNCU.get(id) || dunyaB?.oyuncular.find(p => p.id === id) || null,
  ilgi: id => TM.oyuncuIlgisi(lig, kur, id), ilgiAd: k => ({ reddediyor: 'Gelmek istemiyor', isteksiz: 'İsteksiz', kararsiz: 'Kararsız', istekli: 'İstekli', cokIstekli: 'Çok istekli' })[k] || k,
   
  oneri(p) { const xi = new Set(bizXI().map(s => s.p?.id)), L = benT().kadro.filter(q => !q.altyapi && q.mevki !== 'KL' === (p.mevki !== 'KL')); return (L.filter(q => HAT[q.mevki] === HAT[p.mevki] && !xi.has(q.id)).concat(L.filter(q => !xi.has(q.id)), L)).sort((a, b) => (HAT[b.mevki] === HAT[p.mevki]) - (HAT[a.mevki] === HAT[p.mevki]) || xi.has(a.id) - xi.has(b.id) || a.reyting - b.reyting)[0]?.id; },
  denetle(x) { const t = TM.masaTeklifi(lig, x); return t ? TR.teklifiDenetle(t, lig, kur) : ['Oyuncu artık o kulüpte değil.']; },
  acik(x) { const t = TM.masaTeklifi(lig, x); return t ? TM.acikGorusme(lig, kur, t) : null; },
  teklif(x) { const r = TM.teklifVer(lig, kur, x); ligKirli = true; kaydet(); return r; },
   
  ilkIstek(x) { const t = TM.masaTeklifi(lig, { ...x, nakit: 0 }); return t ? TM.ilkIstek(lig, kur, t) : { tamam: false, sebep: 'Oyuncu artık o kulüpte değil.' }; },
  yakin(x) { const t = TM.masaTeklifi(lig, x); return t ? TM.yakinlik(lig, kur, t) : null; },
   
  katki(p, birak = []) { const kd = benT().kadro.filter(q => !q.altyapi); return tabanOnceSonra(kd, [...kd.filter(q => !birak.includes(q.id)), p]); },
  serbestOzet(p, birak) { const b = benT().kadro.find(q => q.id === birak), bedel = this.bedel(p), satis = b ? EK.serbestSatisFiyati(b, kur.ekonomi) : 0; return { bedel, satis, once: this.kasa(), sonra: Math.round((this.kasa() - bedel + satis) * 1000) / 1000, sozlesme: SL.imzaSecenekleri(lig, p, kur) }; },    
  pencere: () => lig.sezon + '|' + lig.oynananHafta,
  bekleyen: () => TM.bekleyen(lig, kur), acikSayi: () => Object.values(lig.pazarliklar || {}).filter(z => z.durum === 'acik' && z.tur && z.hafta === (Number(lig.oynananHafta) || 0)).length + (TM.bekleyen(lig, kur) ? 1 : 0), secenek: o => TM.iknaSecenekleri(lig, kur, o),
  ikna(x) { const r = TM.iknaDene(lig, kur, x); ligKirli = true; kaydet(); return r; },
  ozet: () => TM.imzaOzeti(lig, kur), imzala(bitis) { const r = TM.imzala(lig, kur, { bitis }); if (r.tamam) kadroDegisti(); else { ligKirli = true; kaydet(); } return r; },
  vazgec() { TM.vazgec(lig); ligKirli = true; kaydet(); },
   
  serbestAl(id, birak, son) { const o = this.bul(id), g = benT().kadro.find(q => q.id === birak); if (son != null) { const sc = o && SL.imzaSecenekleri(lig, o, kur); if (!sc || !sc.secenek.some(q => q.son === Number(son))) return { tamam: false, sebep: 'Bu sözleşme bitişi sunulmadı.' }; }
    const r = WA.serbestAl(lig, BEN, o, birak, kur); if (r.tamam && son != null) r.sozlesme = SL.imzaSozlesmesiYaz(lig, BEN, id, Number(son), kur); if (r.tamam) { if (g) lig.dusen7 = [...(lig.dusen7 || []), g]; if (birak) { const k = birak + '|' + BEN; lig.rizaHafizasi = lig.rizaHafizasi || {}; lig.rizaHafizasi[k] = { ...lig.rizaHafizasi[k], reddedildim: true }; } kadroDegisti(); } return r; },
  gecmis: () => (lig.transferler || []).filter(t => t.kimdenId === BEN || t.kimeId === BEN).slice(-10).reverse().map(t => { const s = t.tur === 'serbest', g = s || t.kimdenId === BEN; return { hafta: (Number(t.etkiHafta) || 1) - 1, sezon: t.sezon, alinan: (g ? t.gelen : t.giden) || [], verilen: (g ? t.giden : t.gelen) || [], tutar: s ? (t.alis || 0) - (t.satis || 0) : (g ? 1 : -1) * (t.nakit || 0), artirma: !!t.artirma, alis: t.alis || 0 }; }),
};


function sezonBasiYaz() { const Y = lig.yukselis, sz = lig.sezon || null; if (!Y || Number(lig.oynananHafta) || (Y.sz && Y.sz.sezon === sz)) return; Y.sz = { sezon: sz, g0: Math.round(tabanGucu(benT().kadro) * 100) / 100, r0: Object.fromEntries(benT().kadro.map(p => [p.id, p.reyting])) }; ligKirli = true; }


const ALTYAPI = 58, KADRO_SABLON = { KL: 2, STP: 3, SLB: 2, SGB: 2, DOS: 2, OS: 3, OOS: 1, SLK: 1, SGK: 1, SNT: 2 };
function altyapiTamamla(genc) {
  const sahip = new Set(lig.takimlar.flatMap(t => t.kadro.map(p => p.id))), L = genc.filter(o => o.reyting <= ALTYAPI).sort((a, b) => b.reyting - a.reyting || (a.id < b.id ? -1 : 1));
  for (const t of lig.takimlar) { const y = []; while (t.kadro.length < kur.kadro.toplam) { const n = {}; for (const p of t.kadro) n[p.mevki] = (n[p.mevki] || 0) + 1; const mv = Object.keys(KADRO_SABLON).sort((a, b) => (n[a] || 0) / KADRO_SABLON[a] - (n[b] || 0) / KADRO_SABLON[b]), o = mv.map(m => (m === 'KL' && (n.KL || 0) >= kur.kadro.enCokKaleci ? null : L.find(q => q.mevki === m && !sahip.has(q.id) && !WA.kadroyaSigarMi(q, t.kadro, kur)))).find(Boolean); if (!o) break; sahip.add(o.id); t.kadro = t.kadro.concat([o]); y.push(o); }
    if (t.id === BEN && y.length) { try { SL.sozlesmeHazirla(lig, kur); } catch (e) { console.error('altyapı sözleşmesi:', e); } GK.kutuyaEkle(lig, [{ tur: 'gelisim', gonderen: 'Altyapı', onem: 1, hafta: 1, baslik: `Altyapıdan ${y.length} oyuncu A takıma çıktı`, metin: `Kadron ${kur.kadro.toplam} kişinin altında kaldı; bedelsiz çıkanlar: ${y.map(o => `${o.ad} (${o.yas}, ${MEVKI_AD[o.mevki] || o.mevki}, güç ${o.reyting})`).join(', ')}. Oyunun kendi oyuncularıdır, gerçek kişi değildir. Aynı kural bütün kulüplere işler.` }]); } }
}
 
const SERI = { enAz: 3, G: [6, 2, 10], B: [3, 1, 7] };
const sonuclarim = () => (lig.sonuclar || []).filter(m => m && (m.ev === BEN || m.dep === BEN)).sort((a, b) => a.hafta - b.hafta).map(m => { const f = (m.evGol - m.depGol) * (m.ev === BEN ? 1 : -1); return f > 0 ? 'G' : f ? 'M' : 'B'; });
function yukselisHaftasi() {
  if (!lig.yukselis) return; const h = Number(lig.oynananHafta) || 0, r = sonuclarim(), son = r[r.length - 1]; let n = 0; while (r[r.length - 2 - n] === 'M') n++;
  if (n >= SERI.enAz && SERI[son]) { const [d0, mac, cok] = SERI[son], d = Math.min(cok, d0 + n - SERI.enAz);   KR.etkiEkle(lig, [[benT().kadro.map(p => p.id), d, mac]]); GK.kutuyaEkle(lig, [{ tur: 'kulup', gonderen: 'Soyunma odası', onem: 2, hafta: h, baslik: `${n} maçlık yenilgi serisi bitti`, metin: `${son === 'G' ? 'Galibiyet' : 'Beraberlik'} takımı ayağa kaldırdı: herkesin morali +${d}, ${mac} maç.` }]); }
  for (const u of YK.guvenHaftasi(lig, kur, puanT())) if (u.id === BEN) { const g = YK.gerekenPuan(u.h), G = YK.GUVEN; GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: h, baslik: `Uyarı: güven ${YK.sayiE(u.h.deger)} indi`, metin: `${h} maçta beklenen ${tr1(u.h.pay)} puan, aldığın ${u.h.alinan}. ${YK.hedefYazi(u.h.hedef)}. Hedef kaçar ve güven sezon sonunda ${YK.sayiIn(G.kesintiEsik)} altında kalırsa gelecek sezonun bütçesinden ${para(G.butce)} kesilir. ${g == null ? '' : `Beklenen puana yetişmek için kalan ${u.h.kalan} maçta maç başına ${tr1(g)} puan gerekiyor.`}`.trim() }]); }
}
 
export function guvenDurumu() {
  const h = YK.guvenHesapla(lig, BEN, kur, puanT()); if (!h) return null; const g = lig.yukselis ? YK.guvenKaydi(lig) : null, G = YK.GUVEN, uy = g ? g.uyari[BEN] || 0 : 0, k = g && g.karar ? g.karar[BEN] : null, ad = YK.guvenAdi(h.deger), b = para(G.butce);
  const uyari = !g || k ? null : uy ? `${uy}. haftada uyarıldın: hedef kaçar ve güven ${YK.sayiIn(G.kesintiEsik)} altında kalırsa bütçenden ${b} kesilir.` : h.deger < G.uyariEsik + 5 && h.hafta ? `Güven ${YK.sayiIn(G.uyariEsik)} altına inerse yönetim uyarır.` : null;
  return { deger: h.deger, ad, basladi: !!g, nedenler: h.nedenler, hedef: h.hedef, beklenen: h.beklenen, pay: h.pay, alinan: h.alinan, sira: h.sira, gereken: YK.gerekenPuan(h), uyari, uyariHaftasi: uy || null, risk: !!uy && h.deger < G.kesintiEsik && !(h.sira <= h.hedef.sira), karar: k ? { ...k, yazi: kararYazi(k) } : null,
    sonuc: g ? { tutarsa: { tutar: G.butce, yazi: `Hedef tutarsa gelecek sezon bütçene ${b} eklenir` }, kacarsa: { tutar: -G.butce, yazi: `Uyarıdan sonra hedef kaçar ve güven ${YK.sayiIn(G.kesintiEsik)} altında kalırsa bütçenden ${b} kesilir` } } : { tutarsa: null, kacarsa: null, yazi: 'Bütçeye etkisi gelecek sezonun başında başlar' },
    cumle: `Güven ${h.deger}, ${ad.toLocaleLowerCase('tr-TR').replace('güven ', '')}. ${h.hafta ? `${h.hafta} maçta beklenen ${tr1(h.pay)} puan, aldığın ${h.alinan}. ` : ''}${YK.hedefYazi(h.hedef)}${h.sira ? `, yerin ${h.sira}.` : '.'}` };
}
 
const PLAN_AYAR = { rezerv: 1.5, enAzKazanc: .25, aday: 14, yorgun: 78, stil: .1, golGuc: .1, onbir: .03 };
 
const bugunGuc = () => guc(bizXI(), anlikHam), farkli = (a, b) => tr1(a) !== tr1(b), GUC_SOZ = 'ilk 11 gücün';
function dizilisGucu(diz) { const a = S.takt.diz, e = S.elle; try { S.takt.diz = diz; S.elle = null; return bugunGuc(); } finally { S.takt.diz = a; S.elle = e; } }
 
function gelirseGucu(p, b, d) { const G = hazir().G, ham = taban(p) * KO.kondisyonCarpani(KO.kondisyonAl(G, p, kur), kur) * (Number(KS.keskinlikCarpani(G, p, kur)) || 1), an = q => (q.id === p.id ? ham : anlikHam(q)), kd = [...benT().kadro.filter(q => oynar(q) && (!b || q.id !== b.id)), p]; return kd.length < 11 ? bugunGuc() : guc(enIyi11(kd, d, an), an); }
 
const golSoz = (a, b) => { const A = b[0] - a[0], Y = b[1] - a[1], az = .01; return A > az && Y < -az ? 'daha çok gol atar, daha az yersin' : A > az && Y > az ? 'daha çok gol atarsın, biraz daha çok yersin; toplamda işine yarar' : Y < -az && A < -az ? 'daha az gol yersin, biraz daha az atarsın; toplamda işine yarar' : A > az ? 'daha çok gol atarsın' : Y < -az ? 'daha az gol yersin' : 'gol dengen biraz iyileşir'; };
const HAZIR = 'herkes hazırken ilk 11 gücü';  
function planTransfer(kd, d, once) {
  if (!pazar.donem().acik) return null; if (!dunyaB && havuzB) { GE.giydir(havuzB.oyuncular, lig, kur); dunyaB = havuzB; }   if (!dunyaB) return null; const kasa = pazar.kasa() - PLAN_AYAR.rezerv; if (kasa <= .5) return null;
  const xi = tabanXI(kd, d), xs = new Set(xi.filter(s => s.p).map(s => s.p.id)), yer = kur.kadro.toplam - kd.length, w = dunyaSerbest(), m = new Map(), zayif = new Map(), L = [];
  xi.forEach((s, i) => { for (const mv of d.yuvalar[i].ister || [d.yuvalar[i].ad]) { const g = s.p ? s.p.reyting * s.k : 0; if (!zayif.has(mv) || g < zayif.get(mv)) zayif.set(mv, g); } });
  const birak = p => { if (yer > 0) return null; const kl = p.mevki === 'KL', Y = kd.filter(q => (q.mevki === 'KL') === kl && !xs.has(q.id)).sort((a, b) => a.reyting - b.reyting || (a.id < b.id ? -1 : 1)); return Y[0] || kd.filter(q => q.mevki === p.mevki).sort((a, b) => a.reyting - b.reyting)[0] || null; }, bO = new Map();
  for (const p of w) { const z = zayif.get(p.mevki); if (z === undefined || p.reyting < z + 2.5) continue; const a = p.mevki + p.reyting, L2 = m.get(a) || (m.set(a, []), m.get(a)); L2.push(p); }
  for (const l of m.values()) { const f = pazar.bedel(l[0]); if (!bO.has(l[0].mevki)) bO.set(l[0].mevki, birak(l[0])); const b = bO.get(l[0].mevki), st = b ? EK.serbestSatisFiyati(b, kur.ekonomi) : 0, net = f - st; if (net > kasa || (yer <= 0 && !b)) continue;
    const tah = (l[0].reyting - zayif.get(l[0].mevki)) / 11; for (const p of l.sort((x, y) => x.yas - y.yas || (x.id < y.id ? -1 : 1)).slice(0, 2)) L.push({ p, b, net, v: tah / Math.max(.5, net) }); }
  let en = null; for (const x of L.sort((a, b) => b.v - a.v || (a.p.id < b.p.id ? -1 : 1)).slice(0, PLAN_AYAR.aday)) {
    if (WA.kadroyaSigarMi(x.p, kd.filter(q => !x.b || q.id !== x.b.id), kur)) continue;
    const s = pazar.katki(x.p, x.b ? [x.b.id] : [])[1], k = s - once; if (k < PLAN_AYAR.enAzKazanc) continue; const v = k / Math.max(.5, x.net); if (!en || v > en.v) en = { ...x, s, k, v }; }
  if (!en) return null; const { p, b, s, k } = en, o = b ? pazar.serbestOzet(p, b.id) : { bedel: pazar.bedel(p), satis: 0, sonra: Math.round((pazar.kasa() - pazar.bedel(p)) * 1000) / 1000 }, mv = (MEVKI_AD[p.mevki] || p.mevki).toLocaleLowerCase('tr-TR'), bg = bugunGuc(), gs = gelirseGucu(p, b, d); if (!(gs > bg && farkli(bg, gs))) return null;
  return { tur: 'transfer', ad: 'Serbest oyuncu al', yazi: `${p.ad} (${mv}, ${p.yas}${p.kurgu ? ', kurgu oyuncu' : ''}) gelirse ${GUC_SOZ} ${YK.okYaz(bg, gs)}`, ekran: [bg, gs], alt: `Bedeli ${para(o.bedel)}${b ? `, yerine ${b.ad} gider ve ${para(o.satis)} döner` : ''}; kasada ${para(o.sonra)} kalır`, once, sonra: s, kazanc: k, olcu: 'normal', id: p.id, birak: b ? b.id : null, kurgu: !!p.kurgu, get bitti() { return `${p.ad} kadronda; ${bizXI().some(s => s.p && s.p.id === p.id) ? `${GUC_SOZ} ${tr1(bugunGuc())}` : 'ilk 11’e Kadro’dan alırsın'}`; }, git: 'transfer', uygula: () => pazar.serbestAl(p.id, b ? b.id : undefined) };
}
function planDizilis(kd, d, once) { const X = DI.DIZILISLER.filter(x => x.kod !== d.kod && DIZ[x.ad]).map(x => ({ s: tabanTop(tabanXI(kd, x)), ad: x.ad })).filter(x => x.s - once >= .15).sort((a, b) => b.s - a.s).slice(0, 3), bg = bugunGuc(); let en = null, bs = 0; for (const x of X) { bs = dizilisGucu(x.ad); if (bs > bg && farkli(bg, bs)) { en = x; break; } } if (!en) return null;  
  return { tur: 'dizilis', ad: `${en.ad} dizilişine geç`, yazi: `${en.ad} ile ${GUC_SOZ} ${YK.okYaz(bg, bs)}`, ekran: [bg, bs], get bitti() { return `${en.ad} kuruldu; ${GUC_SOZ} ${tr1(bugunGuc())}`; }, alt: 'Oyuncuların kendi yerine oturuyor', once, sonra: en.s, kazanc: en.s - once, olcu: 'normal', git: 'kadro', uygula: () => { S.takt.diz = en.ad; S.elle = null; kadroDegisti(); return { tamam: true }; } }; }
function planOnbir() { if (S.takt.en11 && !S.elle) return null; const r = golOnbiri(DI.dizilisBul(kod(S.takt.diz))), m = siradaki(); if (!r || !m) return null; const a = r.f(bizXI().map(s => s.p && s.p.id)), b = r.f(r.ids); if (b - a < PLAN_AYAR.onbir) return null;
  return { tur: 'onbir', ad: `${K[m.rakip].ad} maçına göre ilk 11 diz`, yazi: `Bu 11 ile ${golSoz(r.iki(bizXI().map(s => s.p && s.p.id)), r.iki(r.ids))}`, bitti: 'İlk 11’in rakibe göre dizildi', alt: 'Her hafta sıradaki rakibe en uygun 11 dizilir; istersen Kadro’dan değiştirirsin', once: a, sonra: b, kazanc: b - a, agirlik: (b - a) / PLAN_AYAR.golGuc, olcu: 'gol', git: 'kadro', uygula: () => { S.elle = null; S.takt.en11 = 1; kadroDegisti(); return { tamam: true }; } }; }
const OZ_YER = p => (p.mevki === 'KL' ? 'kaleci' : HAT[p.mevki] === 'DEF' || p.mevki === 'DOS' ? 'defans' : p.mevki === 'OS' ? 'orta' : 'hucum');
function planAntrenman(sec) {  
  if (!antrenman.acik() || S.hafta > HAFTA_SAYI) return null; const xi = bizXI().filter(s => s.p), kd = xi.map(s => KO.kondisyonAl(lig, s.p, kur)), ort = kd.reduce((a, b) => a + b, 0) / (kd.length || 1);
  if (!sec && ort < PLAN_AYAR.yorgun) { const a = bugunGuc(), s = antrenman.dene(() => { antrenman.sec('dinlenme'); const g = bugunGuc(); antrenman.sec(null); return g; }); if (!(s > a && farkli(a, s))) return null;  
    return { tur: 'antrenman', ad: 'Bu hafta takımı dinlendir', yazi: `Dinlenince ${GUC_SOZ} ${YK.okYaz(a, s)}`, ekran: [a, s], get bitti() { return `Takım dinleniyor; ${GUC_SOZ} ${tr1(bugunGuc())}`; }, alt: `Takım yorgun: ortalama kondisyon ${Math.round(ort)}. Dinlenince herkesinki ${HP.PLAN.DIN_KOND} artar`, once: a, sonra: s, kazanc: s - a, olcu: 'bugun', git: 'antrenman', uygula: () => antrenman.sec('dinlenme') }; }
  const L = gelisimAdaylari().filter(x => sifirDegil(x.a.oynar[1])); if (!L.length) return null; const a = tabanTop(xi), art = L.reduce((t, x) => t + (x.a.oynar[0] + x.a.oynar[1]) / 2 * x.k, 0) / 11; if (!(art > 0)) return null;
  return { tur: 'antrenman', ad: 'Gelişim antrenmanı yaptır', yazi: L.map(x => `${x.p.ad} ${artisYaz(x.a.oynar)}`).join(', '), bitti: `Çalışacaklar: ${L.map(x => x.p.ad).join(', ')}`, alt: 'Oynarlarsa güçlerine bu kadar eklenir; her hafta birikir', once: a, sonra: a + art, kazanc: art, olcu: 'gelisim', kisiler: L.map(x => ({ id: x.p.id, ad: x.p.ad, aralik: x.a.oynar })), git: 'antrenman', uygula: () => antrenman.sec('gelisim', L.map(x => ({ id: x.p.id, oz: OZ_YER(x.p) }))) };
}
 
const sifirDegil = v => Math.round(v * 100) > 0, artisYaz = ([a, b]) => (sifirDegil(a) && tr2(a) !== tr2(b) ? `+${tr2(a)}–${tr2(b)}` : sifirDegil(a) ? `+${tr2(b)}` : `en çok +${tr2(b)}`);
function gelisimAdaylari() { return bizXI().filter(s => s.p && !sakat(s.p)).map(s => ({ p: s.p, k: s.k, a: antrenman.aralik(s.p.id) })).filter(x => x.a && x.a.oynar[1] > 0).sort((x, y) => (y.a.oynar[0] + y.a.oynar[1]) - (x.a.oynar[0] + x.a.oynar[1]) || (x.p.id < y.p.id ? -1 : 1)).slice(0, antrenman.hak()); }
function planSozlesme(kd, d, once) { if (lig.fikstur.length - (Number(lig.oynananHafta) || 0) > sozlesmeUyariHaftasi()) return null; let en = null;
  for (const p of bitecekler()) { const s = tabanTop(tabanXI(kd.filter(q => q.id !== p.id), d)), k = once - s; if (k < .1 || (en && k <= en.k)) continue; const u = uzatmaIstegi(p); if (u && u.olur && u.secenek.length) en = { p, s, k, u }; }
  if (!en) return null; const x = en.u.secenek[en.p.yas >= 30 ? 0 : en.u.secenek.length - 1];
  return { tur: 'sozlesme', ad: 'Sözleşme uzat', yazi: `${en.p.ad} sezon sonunda giderse ${GUC_SOZ} ${tr1(en.k)} düşer`, alt: `${x.sure} sezon uzatma, haftalık ${maasYaz(x.maas)}`, once, sonra: en.s, kazanc: en.k, olcu: 'kayip', id: en.p.id, bitti: `${en.p.ad} ${x.sure} sezon daha seninle`, git: 'kadro', uygula: () => sozlesmeUzat(en.p, x.sure) }; }
 
const stilKur = (kol, tip) => { const u = OS.takimUyumu(bizOn(), kol, stilH().olcu); return { ...kol, tip, kod: OS.stilKodu(kol), uyum: u.pay, n: u.n }; };
function planStil() { const s = siradaki(); if (!s) return null; const ic = !!s.ic, b = beklenen(ic ? 0 : s.rakip, ic ? s.rakip : 0), r = stilOf(s.rakip), a0 = OS.stilKati(ic ? stilOf(0) : r, ic ? r : stilOf(0)), ev = b.lev / a0[0].gol, dep = b.ldep / a0[1].gol, once = (b.lev - b.ldep) * (ic ? 1 : -1); let en = null;
  for (const [k, S1] of Object.entries(OS.STILLER)) for (const tip of Object.keys(OS.TIPLER)) { const st = stilKur({ ...OS.BOS_KOL, ...S1.kol }, tip), q = OS.stilKati(ic ? st : r, ic ? r : st), v = (ev * q[0].gol - dep * q[1].gol) * (ic ? 1 : -1); if (!en || v > en.v + 1e-9) en = { v, k, tip, iki: ic ? [ev * q[0].gol, dep * q[1].gol] : [dep * q[1].gol, ev * q[0].gol] }; }
  if (!en || en.v - once < PLAN_AYAR.stil) return null; const iki0 = ic ? [b.lev, b.ldep] : [b.ldep, b.lev];
  return { tur: 'stil', ad: `Stilini ${K[s.rakip].ad} maçına göre seç`, yazi: `${OS.STILLER[en.k].ad}, savunma ${OS.TIPLER[en.tip].ad.toLocaleLowerCase('tr-TR')}: ${golSoz(iki0, en.iki)}`, alt: 'Rakibin oyununa en iyi cevap; yalnız bu maç için', once, sonra: en.v, kazanc: en.v - once, agirlik: (en.v - once) / PLAN_AYAR.golGuc, olcu: 'gol', git: 'kadro',   uygula: () => { stil.yaz({ ...OS.BOS_KOL, ...OS.STILLER[en.k].kol, tip: en.tip }); return { tamam: true }; } }; }
let ypB = { an: '' };


 
async function giydirAra(h) { const L0 = lig, h0 = lig && lig.oynananHafta, s0 = lig && lig.sezon, O = h.oyuncular; for (let i = 0; i < O.length; i += 1500) { GE.giydir(O.slice(i, i + 1500), lig, kur); await new Promise(r => setTimeout(r)); } if (lig !== L0 || lig && (lig.oynananHafta !== h0 || lig.sezon !== s0)) GE.giydir(O, lig, kur); }
 
const planBitir = u => { let r; do r = u.next(); while (!r.done); return r.value; };
export const yukselisPlani = () => planBitir(yukselisUret());
export const yukselisHazirMi = () => !lig || !S || S.asama === 'sezonsonu' || ypB.an === planImza();
export async function yukselisParcali(nefes) { if (lig && S && S.asama === 'hazirlik' && !dunyaB && havuzB && pazar.donem().acik) { const h = havuzB; await giydirAra(h); if (!dunyaB && havuzB === h) dunyaB = h; } for (let k = 0; k < 3; k++) { const im = lig && S ? planImza() : '', u = yukselisUret(); let r = u.next(); while (!r.done) { await nefes(); if ((lig && S ? planImza() : '') !== im) break; r = u.next(); } if (r.done) return r.value; } return yukselisPlani(); }
const planImza = () => JSON.stringify([surum, lig.sezon, lig.oynananHafta, S.hafta, S.asama, S.takt.diz, S.takt.stil, S.takt.en11, S.elle, benT().kasa, benT().kadro.map(p => p.id + p.reyting).join(), planAn(), !!dunyaB]);
function* yukselisUret() {
  if (!lig || !S || S.asama === 'sezonsonu') return { hafta: null, guc: null, isler: [], cumle: '', yazi: '', gelisim: null, bekleyen: null };
  const an = planImza(); if (ypB.an === an) return ypB.r;
  const kd = benT().kadro.filter(q => !q.altyapi), d = DI.dizilisBul(kod(S.takt.diz)), once = tabanGucu(kd), don = pazar.donem(), oyn = S.asama === 'hazirlik', plan = HP.planOku(lig)?.sec || null, Y = lig.yukselis && lig.yukselis.sz && lig.yukselis.sz.sezon === lig.sezon ? lig.yukselis.sz : null;
   
  const mac = lig.fikstur.length, kalan = Math.max(1, mac - (Number(lig.oynananHafta) || 0)), sureli = x => x && Object.assign(x, { mac: x.tur === 'sozlesme' ? mac : ['normal', 'gelisim'].includes(x.olcu) ? kalan : 1 });
  const isL = []; if (oyn) for (const f of [() => planTransfer(kd, d, once), () => planDizilis(kd, d, once), planOnbir, () => planSozlesme(kd, d, once), () => (plan ? null : planAntrenman()), planStil]) { yield; isL.push(f()); } yield;
  const isler = oyn ? YK.planSirala(isL.map(sureli)) : [];
   
  if (oyn && don.acik && !dunyaB && pazar.kasa() - PLAN_AYAR.rezerv > .5) isler.splice(0, isler.length, { tur: 'transfer', ad: 'Serbest oyuncu ara', yazi: `Kasanda ${para(pazar.kasa())} var, transfer dönemi açık`, alt: 'İlk 11’ini en çok güçlendiren oyuncu aranır; para harcanmaz', once: null, sonra: null, kazanc: null, olcu: 'aranacak', mac: kalan, dugme: 'En iyisini bul', git: 'transfer', uygula: () => pazar.dunyaAc().then(() => ({ tamam: true })) }, ...isler.slice(0, 2));
  const rp = antrenman.rapor().filter(x => x.kazanc !== undefined), ga = oyn ? gelisimAdaylari().filter(x => sifirDegil(x.a.oynar[1]))[0] : null, gy = rp.length ? `Geçen haftanın antrenmanı: ${rp.map(x => `${x.ad} +${tr2(Math.max(0, x.ham ?? x.kazanc))}`).join(', ')}.` : ga ? `Bu hafta çalışıp oynarsa en çok ${ga.p.ad} gelişir: ${artisYaz(ga.a.oynar)}.` : '';
  const yol = Y ? `Sezon başından beri ${HAZIR} ${YK.okYaz(Y.g0, once)}.` : `Herkes hazırken ilk 11 gücün ${tr1(once)}.`;
  const yazi = isler[0] ? isler[0].yazi : yol;
  return (ypB = { an, r: { hafta: S.hafta, guc: once, gucBugun: guc(bizXI(), anlikHam), sezonBasi: Y ? Y.g0 : null, isler, donem: { acik: !!don.acik, metin: don.metin || '' }, bekleyen: oyn && don.acik && !dunyaB ? 'Serbest oyuncu listesi açılınca en iyi transfer de hesaplanır' : null, gelisim: { yazi: [yol, gy].filter(Boolean).join(' '), satirlar: rp.map(x => ({ id: x.oyuncuId, ad: x.ad, kazanc: x.ham ?? x.kazanc })) }, get cumle() { return `İlk 11 gücün bugün ${tr1(this.gucBugun)}, herkes hazırken ${tr1(once)}; bugünkü güçle ligin güç sıralamasında ${gucSirasi()}. sıradasın.${isler[0] ? ` En etkili iş: ${isler[0].yazi}.` : ''}`; }, yazi } }).r;
}
export async function yukselisHazirla() { if (pazar.donem().acik) await pazar.dunyaAc(); return yukselisPlani(); }
 
export function sezonOzeti() {
  const T = puanT(), y = T.findIndex(r => r.id === BEN), b = lig.beklenti && lig.beklenti.sezon === (lig.sezon || null) ? Number(lig.beklenti.puan[BEN]) : null, oy = Number(lig.oynananHafta) || 0, n = lig.fikstur.length, m = YK.enIyiMac(lig, BEN), Y = lig.yukselis && lig.yukselis.sz && lig.yukselis.sz.sezon === (lig.sezon || null) ? lig.yukselis.sz : null, simdi = tabanGucu(benT().kadro), g = guvenDurumu();
  const art = Y ? benT().kadro.filter(p => Y.r0[p.id] !== undefined).map(p => ({ id: p.id, ad: p.ad, once: Y.r0[p.id], sonra: p.reyting, fark: Math.round((p.reyting - Y.r0[p.id]) * 10) / 10 })).filter(x => x.fark > 0).sort((p, q) => q.fark - p.fark || (p.id < q.id ? -1 : 1))[0] || null : null;
  const enIyi = m ? { ...m, rakipAd: K[ki(m.rakip)]?.ad || '', skor: `${m.ic ? m.a : m.y}-${m.ic ? m.y : m.a}`, ihtimal: m.ih == null ? null : Math.round(m.ih * 100) } : null, P = T[y].P;
  return { sezon: lig.sezon, bitti: oy >= n, hafta: oy, beklenen: b, beklenenSimdi: b == null ? null : Math.round(b * oy / n * 10) / 10, alinan: P, sira: y + 1, enIyiMac: enIyi, yukselen: art, guc: { once: Y ? Y.g0 : null, sonra: Math.round(simdi * 100) / 100 }, hedef: g ? g.hedef : null, karar: g ? g.karar : null,
    cumle: [b == null ? `${P} puanla ${y + 1}. sıradasın.` : `Beklenen ${tr1(Math.round(b * oy / n * 10) / 10)} puan, aldığın ${P}.`, enIyi ? `En iyi maçın: ${enIyi.hafta}. hafta, ${enIyi.rakipAd} ${enIyi.skor}${enIyi.ihtimal == null ? '' : ` (maçtan önce kazanma ihtimalin %${enIyi.ihtimal})`}.` : '', art ? `Yükselen oyuncun ${art.ad}: ${tr1(art.once)} → ${tr1(art.sonra)}.` : ''].filter(Boolean).join(' ') };
}
 
export const kurguMu = p => !!(p && p.kurgu), KURGU_YAZI = 'Oyunun kendi oyuncusu, gerçek kişi değil';
 
const haftaOyna = emir => { const u = haftaUret(emir); let r; do r = u.next(); while (!r.done); return r.value; };
 
function* haftaUret(emir) { const tr = S.hafta > HAFTA_SAYI ? kupaTuru() : null; if (tr && tr.ben) { const b = kupaTuruOyna(emir, tr); return { G: lig, h: b.h, m: b.m, m2: b.m2, kupa: b }; } const G = onbirYaz(ligKopya(lig)), bz = G.takimlar.find(t => t.id === BEN); if (emir?.length) bz.canliEmir = emir; stilleriYaz(G); yield; BE.sezonBeklentisiniKur(G, kur); yield; const h = yield* L.haftaParcali(G, kur); yield; delete bz.canliEmir; G.takimlar.forEach(t => { delete t.oyunStili; }); const m = h.sonuclar.find(x => x.ev === BEN || x.dep === BEN); return { G, h, m, m2: L.m2Tam.get(m) }; }
const TOPLU = new Set(['pas', 'calim', 'kapma', 'kesme', 'hava', 'uzaklastirma', 'topKaybi', 'sut']);
 
function haritaYaz(c) {
  const s = c.ev === S.biz ? 0 : c.dep === S.biz ? 1 : -1; if (s < 0 || !c.dok) return; const H = S.harita || {}, cv = (x, y) => (s ? [105 - x, 68 - y] : [x, y]), L = {}; const al_ = id => (L[id] ||= { h: c.h, sz: S.sezonNo, rk: s ? c.ev : c.dep, s: [], i: {} });
  c.dok.filter(d => d[1] === s).forEach(([, , id, x, y]) => { const [a, b] = cv(x, y), k = kirp(b / 68 * 14 | 0, 0, 13) * 21 + kirp(a / 105 * 21 | 0, 0, 20), q = al_(id).i; q[k] = (q[k] || 0) + 1; });
  c.ol.filter(o => o.s === s && o.id && o.x != null && ['gol', 'kurtaris', 'direk', 'disari', 'sut0', 'penkacti'].includes(o.tip)).forEach(o => { const [a, b] = cv(o.x, o.y); al_(o.id).s.push([Math.round(a * 10) / 10, Math.round(b * 10) / 10, o.xg, o.tip, c.dak[o.t]]); });
  const ben = new Set(K[S.biz].kadro.map(p => p.id)); S.harita = {}; ben.forEach(id => { const x = [...(H[id] || []), ...(L[id] ? [L[id]] : [])].slice(-5); if (x.length) S.harita[id] = x; });
}
export const harita = id => ((S.harita || {})[id] || []).map(m => ({ h: m.h, sz: m.sz, rk: m.rk, s: m.s.map(([x, y, xg, tip, dk]) => ({ x, y, xg, tip, dk })), i: Object.entries(m.i).map(([k, n]) => [(k % 21 + .5) * 5, ((k / 21 | 0) + .5) * 68 / 14, n]) }));
function canliYap({ m, m2, kupa }) {
  const ev = ki(m.ev), dep = ki(m.dep), [u1, u2] = m2.uzatma, b1 = 45 + u1, SON = b1 + 45 + u2, dak = [], kova = [];
  for (let i = 1; i <= 45; i++) { dak.push(i + "'"); kova.push(i <= 15 ? 0 : i <= 30 ? 1 : 2); } for (let i = 1; i <= u1; i++) { dak.push(`45+${i}'`); kova.push(2); }
  for (let i = 46; i <= 90; i++) { dak.push(i + "'"); kova.push(i <= 60 ? 3 : i <= 75 ? 4 : 5); } for (let i = 1; i <= u2; i++) { dak.push(`90+${i}'`); kova.push(5); }
  const tN = e => (e.yari === 1 ? Math.min(b1 - 1, Math.floor(e.sn / 60)) : Math.min(SON - 1, b1 + Math.floor(e.sn / 60))), yan = id => (id === m2.ev ? 0 : 1), ol = [{ t: 0, tip: 'basla', akis: 1, onem: 1 }], iz = dak.map(() => null), topS = dak.map(() => [0, 0]);
  const kl = id => m2.oyuncular.find(o => o.id === id)?.ad || null; let son = null, sonPas = null, orta = 0, sonSut = null, onD = null; const dok = [], dokEkle = (t, s, id, x, y) => { if (!id || x == null) return; if (onD && onD[2] === id && Math.hypot(onD[3] - x, onD[4] - y) < 4) return; dok.push(onD = [t, s, id, Math.round(x * 10) / 10, Math.round(y * 10) / 10]); };    
  const sahneIcin = (e, pen) => ({ x: e.x ?? null, y: e.y ?? null, cins: e.cins, kafa: e.vucut === 'kafa' ? 1 : 0, orta: pen ? 0 : orta });
  m2.olaylar.forEach(e => {
    const t = tN(e), s = e.takim ? yan(e.takim) : undefined, ek = o => ol.push({ t, s, yr: e.yari, sn: e.sn, ...o });  
    if (TOPLU.has(e.tur)) { dokEkle(t, s, e.id, e.x, e.y); if (e.tur === 'pas' && e.iyi) dokEkle(t, s, e.digerId, e.x2, e.y2); }
    if (e.tur === 'pas') {
      sonPas = e; if (e.x != null) { topS[t][s]++; iz[t] = [e.x2 ?? e.x, e.y2 ?? e.y, s, iz[t]?.[3] || 0]; }
    } else if (e.tur === 'korner') { ek({ tip: 'korner' }); if (iz[t]) iz[t][3] = 1;
    } else if (e.tur === 'sut') {
      const pen = e.cins === 'penalti', g = e.sonuc === 'gol' || e.sonuc === 'kendiKalesine', k = e.sonuc === 'kurtaris'; iz[t] = [e.x, e.y, s, 1]; sonSut = e; orta = sonPas && sonPas.iyi && sonPas.takim === e.takim && sonPas.cins === 'orta' && sonPas.digerId === e.id ? 1 : 0;
      if (!g) ek({ tip: pen ? 'penkacti' : { kurtaris: 'kurtaris', direk: 'direk', auta: 'disari', blok: 'sut0' }[e.sonuc] || 'sut0', ad: e.ad, id: e.id, kl: k ? kl(e.digerId) : null, isb: k ? 1 : 0, xg: e.xg, ...sahneIcin(e, pen), pas: pen || !e.asistId ? null : kl(e.asistId), akis: e.sonuc === 'blok' && !pen ? 0 : 1, onem: pen || e.sonuc === 'direk' || (k && e.xg >= .15) ? 1 : 0 });
    } else if (e.tur === 'gol') { const kk = !!e.kendiKalesine; iz[t] = [s === 0 ? 103 : 2, 34, s, 1]; ek({ tip: 'gol', ad: kk ? `${e.ad} (kendi kalesine)` : e.ad, id: kk ? null : e.id, kk: kk ? 1 : 0, isb: kk ? 0 : 1, asist: e.asist || null, asistId: e.asistId || null, pen: e.cins === 'penalti', ...(kk ? { cins: 'acik', x: sonSut?.x ?? null, y: sonSut?.y ?? null } : sahneIcin(e, e.cins === 'penalti')), pas: e.asist || null, xg: e.xg, sk: e.skor.split('-').map(Number), akis: 1, onem: 1 }); }
    else if (e.tur === 'faul') ek({ tip: 'faul', ad: e.ad, id: e.id });
    else if (e.tur === 'sari') ek({ tip: 'sari', ad: e.ad, id: e.id, akis: 1 });
    else if (e.tur === 'kirmizi') ek({ tip: 'kirmizi', ad: e.ad, id: e.id, ikinci: e.ikinciSari ? 1 : 0, akis: 1, onem: 1 });
    else if (e.tur === 'sakatlik' && !e.devam) ek({ tip: 'sakat', ad: e.ad, id: e.id, akis: 1, onem: 1 });
    else if (e.tur === 'degisiklik' && e.girenId) ek({ tip: 'degisiklik', ad: e.giren, id: e.girenId, cikan: e.cikan, cikanId: e.cikanId, neden: e.neden || null, akis: 1 });
    else if (e.tur === 'devre') ol.push({ t: b1 - 1, tip: 'devre', sk: e.skor.split('-').map(Number), akis: 1, onem: 1 });
    else if (e.tur === 'bitis') ol.push({ t: SON - 1, tip: 'bitis', sk: e.skor.split('-').map(Number), akis: 1, onem: 1 });
  });
  const topIz = iz.map(q => { const r = q || son || [52.5, 34, 0, 0]; son = [r[0], r[1], r[2], 0]; return [+(r[0] / 105).toFixed(3), +(r[1] / 68).toFixed(3), r[2], q ? r[3] : 0]; });
  const bk = m2.baski, mom = dak.map((_, t) => (t < 45 ? bk[t] : t < b1 ? bk[45] : bk[Math.max(46, 45 + t - b1)]) / 100 || 0);
  return { kupa: kupa ? kupaOzet(kupa) : null, ev, dep, dak, b1, kova, skor: [m.evGol, m.depGol], ol: ol.map((o, i) => [o, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]), topIz, topS, dok, mom, xg: [m2.takim.ev.xg, m2.takim.dep.xg],
    ist: { top: [m2.takim.ev.topla, m2.takim.dep.topla], korner: [m2.takim.ev.korner, m2.takim.dep.korner] }, puan: m2.oyuncular.filter(o => o.puan != null).map(o => ({ id: o.id, ki: ki(o.takim), ad: o.ad, mv: o.mevki, v: o.puan, gol: o.ist.gol || 0, asist: o.ist.asist || 0 })).sort((a, b) => b.v - a.v || b.gol - a.gol), h: m.hafta, t: -1, hiz: S.hiz || 1, bitti: false };
}
export function istatAn(c, t) {  
  const r = { sut: [0, 0], isabet: [0, 0], korner: [0, 0], faul: [0, 0], sari: [0, 0], kirmizi: [0, 0], top: [0, 0], xg: [0, 0] }, son = t >= c.dak.length - 1;
  for (const o of c.ol) { if (o.t > t || o.s === undefined) continue; const s = o.s; if (o.xg !== undefined) { r.sut[s]++; r.isabet[s] += o.isb || 0; r.xg[s] += o.xg; } else if (r[o.tip]) r[o.tip][s]++; }
  if (son) r.top = c.ist.top.slice(); else for (let i = 0; i <= t; i++) { r.top[0] += c.topS[i][0]; r.top[1] += c.topS[i][1]; } return r;
}
 
let oburB = { b: null, L: [] };
export function oburMaclar(t = S.canli ? S.canli.t : -1) {
  const c = S.canli; if (!c || !bekleyen) return []; if (oburB.b !== bekleyen) oburB = { b: bekleyen, L: bekleyen.h.sonuclar.filter(x => x !== bekleyen.m).map(x => { const m2 = L.m2Tam.get(x); return { ev: ki(x.ev), dep: ki(x.dep), son: [x.evGol, x.depGol], gol: m2 ? m2.olaylar.filter(e => e.tur === 'gol').map(e => { const dk = Math.floor(e.sn / 60) + 1, y2 = e.yari !== 1; return { y2, n: dk, yazi: (y2 ? dk > 45 ? `90+${dk - 45}` : 45 + dk : dk > 45 ? `45+${dk - 45}` : dk) + "'", s: e.takim === m2.ev ? 0 : 1, ad: e.ad, kk: !!e.kendiKalesine, sk: e.skor.split('-').map(Number) }; }) : [] }; }) };
  const bit = c.bitti || t >= c.dak.length - 1, y2 = t >= c.b1, n = y2 ? t - c.b1 + 1 : t + 1;
  return oburB.L.map(x => { const g = bit ? x.gol : x.gol.filter(q => (q.y2 ? y2 && q.n <= n : y2 || q.n <= n)); return { ev: x.ev, dep: x.dep, gol: g, skor: bit ? x.son : g.length ? g.at(-1).sk : [0, 0], bit }; });
}
 
let onemB = null;
export function onem(c = S.canli, t = c ? c.t : -1) {
  if (!c) return null; const an = S.sezonNo + '|' + c.h + '|' + c.ev + '|' + c.dep;
  if (onemB?.an !== an) { const [a, b] = [c.ev, c.dep].map(i => S.tablo[i]), pf = Math.abs(a.p - b.p), kal = HAFTA_SAYI - c.h, id = i => lig.takimlar.find(q => ki(q.id) === i)?.id; let der = false; try { der = RK.derbiMi(lig, id(c.ev), id(c.dep)); } catch (e) {   } onemB = { an, pf, kal, der, L: c.kupa ? ['eleme maçı'] : [der && 'rakiplik maçı', c.h > 3 && pf <= 3 && (pf ? `puan farkı ${pf}` : 'puanlar eşit'), kal < 6 && (kal ? `bitime ${kal} hafta` : 'son hafta')].filter(Boolean) }; }
  const sk = skorAn(c, t), f = Math.abs(sk[0] - sk[1]), son = t >= c.b1 + 30 && f <= 1;
  return f >= 3 ? { duzey: 0, ad: 'Kısa özet', neden: `fark ${f}`, f } : f <= 1 && (onemB.L.length || son) ? { duzey: 2, ad: 'Uzun özet', neden: onemB.L[0] || 'skor yakın, son çeyrek', f } : { duzey: 1, ad: 'Normal özet', neden: f ? `fark ${f}` : 'skor eşit', f };
}
 
export function canliSira(t = S.canli ? S.canli.t : -1) {
  const c = S.canli; if (!c || c.bitti || c.kupa) return null;   const T = S.tablo.map(r => ({ ...r })), isle = (ev, dep, [a, b]) => { T[ev].a += a; T[ev].y += b; T[dep].a += b; T[dep].y += a; T[ev].p += a > b ? 3 : a === b ? 1 : 0; T[dep].p += b > a ? 3 : a === b ? 1 : 0; }; isle(c.ev, c.dep, skorAn(c, t)); oburMaclar(t).forEach(x => isle(x.ev, x.dep, x.skor)); const s = siralama(T); return { sira: s.indexOf(S.biz) + 1, puan: T[S.biz].p, once: S.tablo[S.biz].o ? siraNo(S.biz) : null, L: s.map(i => ({ ki: i, p: T[i].p, av: T[i].a - T[i].y })) };
}
export const skorAn = (c, t) => { let s = [0, 0]; c.ol.forEach(o => { if (o.tip === 'gol' && o.t <= t) s = o.sk; }); return s; };
export const momentumHesap = c => c.mom;

let saat = null;
function altyapiIlk() { if (S.asama === 'hazirlik') { const n = lig.altyapi7?.no, k = lig.takimlar.reduce((a, t) => a + t.kadro.length, 0); altyapiBak(); if (n !== lig.altyapi7?.no || k !== lig.takimlar.reduce((a, t) => a + t.kadro.length, 0)) gorunumKur(); } }
function macaGir(emir = [], hazir = null) { altyapiIlk(); bekleyen = hazir || haftaOyna(emir); S.canli = Object.assign(canliYap(bekleyen), { emirler: emir }); }
 
export const TEMPOLAR = { savunma: { ad: 'Geri çekil', kat: [M2.SAYI2.planSavKendi, M2.SAYI2.planSavRakip] }, dengeli: { ad: 'Planda kal', kat: [1, 1] }, hucum: { ad: 'Yüklen', kat: [M2.SAYI2.planHucumKendi, M2.SAYI2.planHucumRakip] } };
const macAni = c => (c.t < 0 ? { yari: 1, sn: 0 } : c.t < c.b1 - 1 ? { yari: 1, sn: (c.t + 1) * 60 } : { yari: 2, sn: (c.t - c.b1 + 1) * 60 });  
let sonDene = null;
export const mudahale = {
  durum() {
    const c = S.canli; if (!c || c.bitti) return null; const b = c.ev === 0 ? 0 : 1, y = DI.dizilisBul(kod(S.takt.diz)).yuvalar, kul = new Set(), pen = new Set(); let hak = 5;
    const saha = bizXI().map((s, i) => ({ ...s, i, sari: 0, yok: '' })); saha.forEach(s => s.p && kul.add(s.p.id));
    for (const o of c.ol) { if (o.t > c.t || o.s !== b) continue; const s = saha.find(x => x.p && x.p.id === (o.tip === 'degisiklik' ? o.cikanId : o.id));
      if (o.tip === 'sari' && s) s.sari = 1; else if (o.tip === 'kirmizi' && s) s.yok = 'atıldı'; else if (o.tip === 'sakat' && s) s.yok = 'sakatlandı';
      else if (o.tip === 'degisiklik') { hak--; kul.add(o.id); if (!['sakat', 'devre arasi'].includes(o.neden) && o.t !== c.b1) pen.add(o.t); if (s) { const p = OYUNCU.get(o.id); Object.assign(s, { p, k: uyumK(p, y[s.i]), sari: 0, yok: '', yeni: 1 }); } } }
    return { tempo: c.emirler.filter(e => TEMPOLAR[e.eylem]).pop()?.eylem || 'dengeli', oto: c.emirler.filter(e => e.eylem === 'otomatik').pop()?.ac !== false, hak, pencere: Math.max(0, 3 - pen.size), saha, dk: c.t < 0 ? 'Maç başı' : c.t === c.b1 - 1 ? 'Devre arası' : c.dak[c.t],
      yedek: i => K[0].kadro.filter(p => oynar(p) && !kul.has(p.id) && (p.mevki === 'KL') === (saha[i].slot === 'KL')).map(p => ({ p, slot: saha[i].slot, k: uyumK(p, y[i]) })).sort((x, z) => anlik(z.p) * z.k - anlik(x.p) * x.k) };
  },
  dene(k) {  
    const c = S.canli; if (!c || c.bitti) return { oldu: false, neden: 'maç bitti' };
    const e = { no: c.emirler.length, ...macAni(c), ...k }, l = [...c.emirler, e], b = haftaOyna(l), y = canliYap(b), gor = x => JSON.stringify(x.ol.filter(o => o.t <= c.t)), r = b.m2.emir?.[c.ev === 0 ? 'ev' : 'dep'].rapor.find(x => x.no === e.no);
    if (gor(c) !== gor(y)) { console.error('canlı karar geçmişi değiştirdi', k); return { oldu: false, neden: 'karar işlenemedi' }; }
    sonDene = { an: JSON.stringify([k, c.t, c.emirler.length]), l, b, y, r: r || { oldu: false, neden: 'maç bitti' } }; return sonDene.r;
  },
  uygula(k) {
    const c = S.canli, r = sonDene?.an === JSON.stringify([k, c?.t, c?.emirler?.length]) ? sonDene.r : this.dene(k); if (!r.oldu) return r;
    const { t, hiz } = c; bekleyen = sonDene.b; Object.assign(c, sonDene.y, { t, hiz, emirler: sonDene.l }); sonDene = null; kaydet(); return r;
  },
};
 
let cikiyor = false; const cikImza = () => JSON.stringify([surum, lig.sezon, lig.oynananHafta, S.hafta, S.asama, S.takt, S.elle, lig.altyapi7?.no, benT().kasa, benT().kadro.map(p => p.id + p.reyting).join()]);
export async function macaCikParcali(nefes, sessiz, ilk = null) { if (cikiyor || !siradaki() || S.asama !== 'hazirlik') return; cikiyor = true; try { const l0 = lig; altyapiIlk(); const im = cikImza(), l = ilk ? [{ no: 0, yari: 1, sn: 0, ...ilk }] : [], u = haftaUret(l); let r = u.next(); while (!r.done) { await nefes(); if (lig !== l0 || S.asama !== 'hazirlik') return; r = u.next(); } const v = r.value, iyi = im === cikImza() && (!ilk || !!v.m2.emir?.[v.m.ev === BEN ? 'ev' : 'dep']?.rapor.find(x => x.no === 0)?.oldu); macaCik(sessiz, iyi ? v : null, l); } finally { cikiyor = false; } }
export function macaCik(sessiz, hazir, emir = []) { if (!siradaki() || S.asama !== 'hazirlik') return; macaGir(hazir ? emir : [], hazir); S.asama = 'canli'; S.mesajlar = S.mesajlar.filter(x => !x.id.startsWith('krr-'));   kaydet(); if (sessiz !== true) UI.odaAc('mac', true); basla(); }


export const MAC_SURE = [3, 5, 10, 90];
export function macSure() { const q = parseFloat(new URLSearchParams(location.search).get('macsure')); return q > 0 ? q : MAC_SURE.includes(S.macSure) ? S.macSure : 5; }
export const dakikaMs = (c = S.canli) => Math.max(40, Math.round(macSure() * 60000 / Math.max(1, c?.dak?.length || 95) / (c?.hiz || 1)));


let izB = null, HR2 = null;
export async function sahaIz(hz = 4) { const b = bekleyen; if (!b?.m2) return null; if (izB?.b === b) return izB; HR2 ||= await al('hareket2'); if (bekleyen !== b) return null; if (izB?.b !== b) izB = { b, h: HR2.hareketKur(b.m2, { hz }), m2: b.m2 }; return izB; }
export const sahaIzBayat = () => !!bekleyen && izB?.b !== bekleyen;
export function basla() { clearInterval(saat); const c = S.canli; if (!c || c.bitti) return; if (UI.duvar?.()) { saat = setInterval(UI.duvarAdim, 250); return; }   saat = setInterval(adim, dakikaMs(c)); }
export function adim(zor) {
  const c = S.canli; if (!c || c.bitti) { clearInterval(saat); return; } if (UI.perde && zor !== true) return;
  if (c.t >= c.dak.length - 1) { bitir(); return; } c.t++;
  const yeni = c.ol.filter(o => o.t === c.t); UI.adim(yeni); const g = yeni.find(o => o.tip === 'gol'); if (g) UI.gol(g, c); if (c.t % 6 === 0) kaydet();
}
export function sonucaAtla() { const c = S.canli; if (!c || c.bitti) return; clearInterval(saat); bitir(); }
export function bitir() {
  const c = S.canli; if (!c || c.bitti) return; clearInterval(saat); c.t = c.dak.length - 1; c.bitti = true; haritaYaz(c);
  S.onceki = { h: S.hafta + 1, o: Object.fromEntries(K[0].kadro.map(p => [p.id, dokum(p)]).map(([id, d]) => [id, ['anlik', 'taban', 'form', 'moral', 'ek', 'kond', 'kes'].map(a => Math.round(d[a] * 10) / 10)])) };
  if (bekleyen.kupa) { const b = bekleyen; bekleyen = null; kupaSonucYaz(b.kupa); kupaIlerle(); if (!kupaAktif()) { sezonBitir(); DT.degerleriTasi(lig, true); } ligKirli = true; S.asama = 'bitti'; gorunumKur(); mesajKur(); kaydet(); UI.bitti(); return; }
  const { G, h } = bekleyen; bekleyen = null; lig = G; GK.birimAyarla((kur.ekonomi || {}).birim); GK.kutuyaEkle(lig, GK.iletileriUret(h, BEN, lig)); kulupleriKur(); GK.kutuyaEkle(lig, HO.ayIletileri(lig, kur, KB.haftaTarihi).map(ayinYaz));
  degerleriIsle(); yukselisHaftasi(); if (lig.oynananHafta >= lig.fikstur.length) { kupaKur(); kupaIlerle(); if (!kupaAktif()) { sezonBitir(); DT.degerleriTasi(lig, true); } }
  ligKirli = true; S.asama = 'bitti'; gorunumKur(); mesajKur(); kaydet(); UI.bitti();
}
export function sonrakiHafta() { if (S.asama !== 'bitti') return; S.hafta++; S.canli = null; if (S.dinlen && S.asama === 'bitti') { if (JSON.stringify(S.elle) === S.dinlen.sonra) S.elle = S.dinlen.once; S.dinlen = null; }   S.asama = S.hafta > HAFTA_SAYI && !kupaTuru()?.ben ? 'sezonsonu' : 'hazirlik'; pencereIsle(); if (ligKirli) kadroDegisti(); else kaydet(); UI.hafta(); }
 
const isr = v => (v > 0 ? '+' : '−') + Math.abs(v);
function sezonBitir() { YA.altyapiYenile(lig);
  const z = SZ.sezonuKapat(lig, kur), y = z.tablo.findIndex(r => r.id === BEN), b = z.tablo[y], o = z.gelir && !z.gelir.atlandi && (z.gelir.dagitim || []).find(x => x.takim === BEN), L = [];
  L.push({ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: lig.oynananHafta, baslik: `Sezonu ${y + 1}. sırada bitirdik`, metin: `${b.P} puan, ${b.G} galibiyet, ${b.B} beraberlik, ${b.M} mağlubiyet. ${BE.sezonHedefCumlesi(lig, BEN, kur)}${o ? ` Sıralama ödülü ${EK.paraYaz(o.gelir, kur.ekonomi)}${o.gider > 0 ? `, tesis ve altyapı gideri ${EK.paraYaz(o.gider, kur.ekonomi)}` : ''}; kasada ${EK.paraYaz(o.kasa, kur.ekonomi)} var.` : ''}${(() => { const f = taraftarOzet(); return f && f.sezonForma > 0 ? ` Forma satışından bu sezon ${EK.paraYaz(f.sezonForma, kur.ekonomi)} geldi; taraftar ilgisi ${Math.round(f.v)}/100, ligde ${f.sira}. sırada.` : ''; })()}` });
  const g = (z.gelisim?.satirlar || []).filter(x => x.takim === BEN).map(x => ({ ...x, f: x.yeniReyting - x.eskiReyting })).filter(x => x.f), art = g.filter(x => x.f > 0).sort((p, q) => q.f - p.f), dus = g.filter(x => x.f < 0).sort((p, q) => p.f - q.f), ya = l => l.slice(0, 4).map(x => `${x.ad} ${x.eskiReyting} → ${x.yeniReyting}`).join(', ') + (l.length > 4 ? ` ve ${l.length - 4} oyuncu daha` : '');
  if (g.length) L.push({ tur: 'gelisim', gonderen: 'Teknik ekip', onem: 2, hafta: lig.oynananHafta, baslik: `Gelişim raporu: ${art.length} yükseldi, ${dus.length} düştü`, metin: [art.length && `Yükselenler: ${ya(art)}.`, dus.length && `Düşenler: ${ya(dus)}.`].filter(Boolean).join(' ') });
  { const k = (YK.sezonKarari(lig, kur, z.tablo) || {})[BEN]; if (k) L.push({ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: lig.oynananHafta, baslik: k.tuttu ? `Hedef tuttu: ${k.ad}` : `Hedef kaçtı: ${k.ad}`, metin: kararYazi(k) }); }
  GK.kutuyaEkle(lig, L);
}
const kararYazi = k => { const p = EK.paraYaz(Math.abs(k.tutar), kur.ekonomi); return `${k.hedef === 1 ? 'Hedef şampiyonluktu' : `Hedef ${k.hedef}. sıra ya da üstüydü`}, ${k.sira}. bitirdik. ${k.tutar < 0 ? `${k.uyari}. haftada uyarı almıştık; yönetimin güveni ${k.guven} ile ${YK.sayiIn(YK.GUVEN.kesintiEsik)} altında kaldı. Gelecek sezonun başında bütçeden ${p} kesilecek.` : `Yönetimin güveni 100 üzerinden ${k.guven} oldu. ${k.tutar > 0 ? `Gelecek sezonun başında kasaya ${p} ek bütçe girecek.` : 'Bütçen değişmiyor.'}`}`; };
let acilan = false;
export async function yeniSezon() {
  if (S.asama !== 'sezonsonu' || acilan) return;
  if (kupaAktif()) { kupaIlerle(); const tr = kupaTuru(); if (tr && tr.ben) { S.hafta = HAFTA_SAYI + 1 + tr.i; S.asama = 'hazirlik'; ligKirli = true; gorunumKur(); mesajKur(); kaydet(); UI.hafta(); return; } sezonBitir(); DT.degerleriTasi(lig, true); }    
  acilan = true;
  try {
    const h = await havuzHazir(false); GE.giydir(h.oyuncular, lig, kur);  
    const Y = lig.yukselis || (lig.yukselis = { surum: 1, sablon: GN.SON, bas: KT.sonrakiSezonAdi(lig, kur), genc: [] }), yeniAd = KT.sonrakiSezonAdi(lig, kur), dogum = Number((lig.gelisimDefteri || {}).gecenSezon) || 0, karar = Y.guven && Y.guven.sezon === (lig.sezon || null) ? Y.guven.karar : null;
    if (!Y.genc.length) Y.sablon = GN.SON;  
    const genc = Y.genc.some(x => x[0] === yeniAd) ? [] : gencBir(h, yeniAd, dogum); if (genc.length) Y.genc.push([yeniAd, dogum]);
    SZ.yeniSezonuAc(lig, kur, { havuz: h }); KU.ligeMacKuraliBas(lig); KU.macKuraliYaz(kur, lig); YK.guvenKaydi(lig); { const od = YK.kararOde(lig, karar)[BEN]; if (od) GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: 1, baslik: od > 0 ? `Kasaya ${para(od)} ek bütçe girdi` : `Bütçeden ${para(-od)} kesildi`, metin: od > 0 ? `Geçen sezonun hedefi tuttu (${karar[BEN].ad}). Aynı kural ligdeki bütün kulüplere işler.` : `Geçen sezonun hedefi uyarıya rağmen kaçtı (${karar[BEN].ad}). Aynı kural ligdeki bütün kulüplere işler.` }]); }
    altyapiTamamla(genc);
    if (genc.length) GK.kutuyaEkle(lig, [{ tur: 'gelisim', gonderen: 'Gözlemci', onem: 2, hafta: 1, baslik: `${genc.length} yeni genç oyuncu yetişti`, metin: `Bunlar oyunun kendi oyuncularıdır, gerçek kişi değildir. En güçlüleri: ${genc.slice().sort((a, b) => b.reyting - a.reyting || (a.id < b.id ? -1 : 1)).slice(0, 3).map(o => `${o.ad} (${o.yas}, ${MEVKI_AD[o.mevki] || o.mevki}, güç ${o.reyting})`).join(', ')}. Transfer sayfasında serbest oyuncular arasındalar; rakipler de aynı listeden alır.` }]);
    DT.degerleriTasi(lig, false); hedefYaz(); Object.assign(S, { sezonNo: S.sezonNo + 1, hafta: 1, asama: 'hazirlik', canli: null }); pencereIsle(); ligKirli = true; gorunumKur(); sezonBasiYaz(); mesajKur(); kaydet(); UI.hafta();
  } catch (e) { console.error('yeni sezon:', e); UI.kayitHatasi?.(e); } finally { acilan = false; }
}

 
const yok = ad => () => { throw new Error(`${ad}: köprüde yok`); };
export const macUret = yok('macUret'), tabloIsle = yok('tabloIsle'), fikstur = yok('fikstur'), basinMesaji = yok('basinMesaji'), formaIsteyen = () => {};
export function ikiRenk(ev, dep) { const a = parlak(ev); let b = parlak(dep); if (renkFark(a, b) < 120) b = renkFark(a, '#e9eef6') >= 120 ? '#e9eef6' : '#ff6b6b'; return [a, b]; }
export function etkiUygula(e) { const [tur, i] = String(e || '').split(':'); if (tur !== 'karar') return ''; const r = KR.kararVer(lig, Number(i), donenler()); if (!r) return ''; ligKirli = true; hz = { an: '' }; gorunumKur(); mesajKur(); return r.ozet; }
export const _ic = { KR, SD, HP, AN, OS, stilleriYaz, lig: () => lig, kur, L, UY, SI, MO, KO, CE, DI, BE, haftaOyna, canliYap, hazir, onbirYaz, YK, GU, havuzHazir, dunya: () => dunyaB, tabanGucu, DAMGA };  

 
const P = new URLSearchParams(location.search), SIFIRLA = KO9.sifirlanabilir(location.hostname, P.has('sifirla')); if (SIFIRLA) { localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM); }
{
  let d = null; { const o = await KO9.kayitOku(localStorage, typeof indexedDB === 'undefined' ? null : indexedDB, Date.now(), BEN); lig = o.lig; d = o.durum; kayitUyari = o.uyari; kayitKilit = o.kilit; if (o.uyari) console.warn('kayıt okuma:', o.uyari); }
  const gecti = lig ? (gercegeGecir() || gercegeDon(d?.takim?.kulup)) : false, tazelendi = lig ? formaTazele() : false;
  let yeniT = null; if (!lig) try { yeniT = JSON.parse(localStorage.getItem('dl7-yeni')); } catch {   }  
  let onceki = null; if (!lig && !yeniT && !SIFIRLA) try { const e = JSON.parse(localStorage.getItem('dl-tasarim7-v1')); if (e?.takimKuruldu && e.takim?.ad) onceki = e.takim; } catch {   }  
  const eskiLig = !!lig; if (!lig) { await ligiKur(); lig.kurulus = Date.now(); ligKirli = true; }
  kur.sezon = lig.sezon; KU.macKuraliYaz(kur, lig);
  S = bosS(); if (d) { S.takt = { ...S.takt, ...d.takt }; S.elle = d.elle; S.hiz = d.hiz || 1; S.macSure = d.macSure || null; S.karsilandi = !!d.karsilandi; S.gorunum = d.gorunum || null; S.skorGizli = !!d.skorGizli; S.dinlen = d.dinlen || null; S.imzaSay = d.imzaSay || null; S.harita = d.harita || null; S.soylenti = d.soylenti || null; S.sezonNo = d.sezonNo || 0; S.takim = d.takim || undefined; S.takimKuruldu = d.takimKuruldu; S.sonOynama = d.z || 0; S.onceki = d.onceki || null; } else if (eskiLig) { S.takim = KO9.takimLigden(lig); S.takimKuruldu = true; } else if (yeniT) { S.takim = yeniT; } else if (onceki) { S.takim = onceki; S.takimKuruldu = true; }
  S.tohum = lig.kurulus; const oy = Number(lig.oynananHafta) || 0;
  if (d && d.asama === 'bitti' && d.hafta === oy && oy) { S.hafta = oy; S.asama = 'bitti'; }
  else if (d && oy >= lig.fikstur.length && d.hafta > oy && lig.kupa && lig.kupa.sezon === lig.sezon) { S.hafta = d.hafta; S.asama = d.asama === 'bitti' ? 'bitti' : kupaTuru()?.ben ? 'hazirlik' : 'sezonsonu'; }    
  else { S.hafta = oy + 1; S.asama = S.hafta > lig.fikstur.length ? 'sezonsonu' : 'hazirlik'; }
  gorunumKur(); sezonBasiYaz(); mesajKur(d && d.mesaj ? new Set(d.mesaj) : null);
  if (d && d.asama === 'canli' && S.asama === 'hazirlik' && d.hafta === S.hafta) { macaGir(Array.isArray(d.emir) ? d.emir : []); S.canli.t = Math.min(d.t ?? -1, S.canli.dak.length - 2); S.asama = 'canli'; S.mesajlar = S.mesajlar.filter(x => !x.id.startsWith('krr-')); }  
  else { pencereIsle(); if (ligKirli) { gorunumKur(); mesajKur(); } }
  if (gecti || tazelendi) kaydet();  
}
export async function sinama() { const r = await import('./olcum/kopru-sinama.js?v=163160239982226').catch(() => null); if (r) r.kos(); }


export function taraftarOzet() {
  const t = lig.takimlar.find(x => x.id === BEN); if (!t) return null;
  if (!Number.isFinite(Number(t.taraftar)) && EK.taraftarHazirla) EK.taraftarHazirla(lig.takimlar, kur.ekonomi);    
  if (!Number.isFinite(Number(t.taraftar))) return null;
  const D = lig.kasaDefteri || [], bu = x => (x && (x.hareket || []).find(y => y.takim === BEN)) || {}, sz = lig.sezon || null;
  const son = D.slice(-1)[0], once = D.slice(-2, -1)[0], sezonForma = D.filter(x => (x.sezon || null) === sz).reduce((a, x) => a + (Number(bu(x).forma) || 0), 0);
  const sira = [...lig.takimlar].sort((a, b) => (Number(b.taraftar) || 0) - (Number(a.taraftar) || 0)).findIndex(x => x.id === BEN) + 1;
  const ov = Number(bu(once).taraftar);
  return { v: Number(t.taraftar), fark: Number.isFinite(ov) ? Math.round((Number(t.taraftar) - ov) * 10) / 10 : 0, sira, n: lig.takimlar.length,
    haftaForma: Number(bu(son).forma) || 0, sezonForma: Math.round(sezonForma * 1000) / 1000 };
}


export const sampiyonluk = id => (lig.sezonArsivi || []).filter(s => s && s.sampiyon === id).length;
 
export function enUzunSeri(id) {
  const L = [], gez = x => { if (Array.isArray(x)) x.forEach(gez); else if (x && typeof x === 'object' && (x.ev === id || x.dep === id) && Number.isFinite(Number(x.evGol)) && Number.isFinite(Number(x.depGol))) L.push(x); };
  gez(lig.sonuclar || []); L.sort((a, b) => (Number(a.sezon) || 0) - (Number(b.sezon) || 0) || (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
  let en = 0, s = 0; for (const m of L) { const g = m.ev === id ? Number(m.evGol) > Number(m.depGol) : Number(m.depGol) > Number(m.evGol); s = g ? s + 1 : 0; if (s > en) en = s; }
  return en;
}
