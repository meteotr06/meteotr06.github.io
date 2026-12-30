 
 
 
 
 
 
 
 

import { ligKur, kadroCek, haftaOynat, puanDurumu } from './lig.js?v=163160239982226';
import { primSozVer, primAyari } from './prim.js?v=163160239982226';
import { VARSAYILAN_KURALLAR } from './kurallar.js?v=163160239982226';
import { uretec, tohumla } from './simulasyon.js?v=163160239982226';

const kopya = x => JSON.parse(JSON.stringify(x));



export function primOlcumu(havuz, kurallar, s) {
  const S = (s && s.sezon) || 35, kademe = (s && s.kademe) || 'yuksek', T = (s && s.takimSayisi) || 8;
  const top = { mac: 0, puanA: 0, puanB: 0, galA: 0, galB: 0, golFarkA: 0, golFarkB: 0, primOdenen: 0, kasaA: 0, kasaB: 0, sezon: 0, eslesmeyenZar: 0 };
  const sezonFark = [], dizA = [], dizB = [];
  for (let i = 0; i < S; i++) {
    const kur = Object.assign({}, kurallar, { sezon: 'prim-olc-' + i });
    const rast = uretec(tohumla('prim-olc-kadro-' + i));
    const benKadro = kadroCek(havuz.oyuncular, new Set(), kur, rast);
    let A;
    try { A = ligKur({ ad: 'Olcum FK', kisa: 'OLC' }, benKadro, havuz, kur, T); }
    catch (e) { return { hata: 'ligKur: ' + e.message }; }
    const hedef = A.takimlar[i % A.takimlar.length].id;    
     
    const ht = A.takimlar.find(t => t.id === hedef); ht.kasa = (Number(ht.kasa) || 0) + 200;
    const B = kopya(A);
    const haftaSayisi = (A.fikstur || A.takvim || []).length || 14;
    for (let h = 0; h < haftaSayisi; h++) {
      const sb = primSozVer(B, hedef, kademe, kur);
      if (!sb || !sb.tamam) return { hata: 'primSozVer: ' + (sb && sb.sebep) };
      const ra = haftaOynat(A, kur), rb = haftaOynat(B, kur);
      if (!ra && !rb) break;
    }
    const mA = (A.sonuclar || []).filter(m => m.ev === hedef || m.dep === hedef);
    const mB = (B.sonuclar || []).filter(m => m.ev === hedef || m.dep === hedef);
    const p = (m, id) => { const b = m.ev === id ? m.evGol : m.depGol, r = m.ev === id ? m.depGol : m.evGol; return { puan: b > r ? 3 : b === r ? 1 : 0, gal: b > r ? 1 : 0, fark: b - r }; };
    let fa = 0, fb = 0;
    for (const m of mA) { const x = p(m, hedef); top.puanA += x.puan; top.galA += x.gal; top.golFarkA += x.fark; fa += x.puan; top.mac++; }
    for (const m of mB) { const x = p(m, hedef); top.puanB += x.puan; top.galB += x.gal; top.golFarkB += x.fark; fb += x.puan; }
    if (mA.length !== mB.length) top.eslesmeyenZar++;
    const kA = A.takimlar.find(t => t.id === hedef).kasa, kB = B.takimlar.find(t => t.id === hedef).kasa;
    top.kasaA += kA; top.kasaB += kB;
    sezonFark.push(fb - fa); dizA.push(fa); dizB.push(fb);
    top.sezon++;
  }
  const n = top.mac || 1;
  const ort = sezonFark.reduce((a, b) => a + b, 0) / (sezonFark.length || 1);
  const sd = Math.sqrt(sezonFark.reduce((a, b) => a + (b - ort) * (b - ort), 0) / Math.max(1, sezonFark.length - 1));
  return {
    sezon: top.sezon, mac: top.mac, kademe, primGucEtkisi: primAyari(kurallar).primGucEtkisi,
    puanMacA: Math.round(top.puanA / n * 1000) / 1000, puanMacB: Math.round(top.puanB / n * 1000) / 1000,
    galibiyetA: Math.round(top.galA / n * 1000) / 10, galibiyetB: Math.round(top.galB / n * 1000) / 10,
    golFarkiMacA: Math.round(top.golFarkA / n * 1000) / 1000, golFarkiMacB: Math.round(top.golFarkB / n * 1000) / 1000,
    sezonPuanFarki: Math.round(ort * 100) / 100, sezonPuanFarkiSH: Math.round(sd / Math.sqrt(sezonFark.length || 1) * 100) / 100,
    kasaFarkiSezon: Math.round((top.kasaB - top.kasaA) / (top.sezon || 1) * 1000) / 1000,
    eslesmeyen: top.eslesmeyenZar, eslesme: eslesmeKaniti(dizA, dizB),
  };
}



export function eslesmeKaniti(a, b) {
  const n = Math.min(a.length, b.length); if (n < 3) return { r: null, shOrani: null };
  const ort = x => x.reduce((t, q) => t + q, 0) / n, ma = ort(a), mb = ort(b);
  let sa = 0, sb = 0, sab = 0; for (let i = 0; i < n; i++) { sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; sab += (a[i] - ma) * (b[i] - mb); }
  if (!(sa > 0) || !(sb > 0)) return { r: null, shOrani: null };
  return { r: Math.round(sab / Math.sqrt(sa * sb) * 1000) / 1000, shOrani: Math.round(Math.sqrt(Math.max(0, sa + sb - 2 * sab) / (sa + sb)) * 1000) / 1000 };
}

 
export function sentetikHavuz(tohum) {
  const MEV = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SGK', 'SNT', 'SNT', 'SNT', 'OS'];
  const r = uretec(tohumla(String(tohum || 'sentetik')));
  const oyuncular = [];
  

  const grupDeger = (m, rt) => {
    const kl = m === 'KL', def = ['STP', 'SLB', 'SGB'].includes(m), os = ['OS', 'OOS', 'DOS'].includes(m);
    const v = x => Math.max(5, Math.min(95, Math.round(x + (r() - 0.5) * 10)));
    return { hucum: v(kl ? 10 : def ? rt - 30 : os ? rt - 10 : rt), orta: v(kl ? 15 : def ? rt - 20 : os ? rt : rt - 15),
      defans: v(kl ? 20 : def ? rt : os ? rt - 15 : rt - 35), kaleci: v(kl ? rt : 8), hiz: v(rt - 10) };
  };
  for (let i = 0; i < 600; i++) {
    const m = MEV[i % MEV.length], rt = 60 + Math.floor(r() * 25);
    oyuncular.push(Object.assign({ id: 'po' + i, ad: 'Po' + i, mevki: m, reyting: rt, yas: 20 + Math.floor(r() * 13),
      kulup: 'K' + (i % 90), lig: 'S1', ulke: 'U' + (i % 40), deger: Math.round(Math.pow(2, (rt - 60) / 6) * 100) / 100 }, grupDeger(m, rt)));
  }
  return { oyuncular };
}

 
export function primOlcumSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const MEV = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OOS', 'DOS', 'SLK', 'SGK', 'SNT', 'SNT', 'SNT', 'OS'];
  const havuz = sentetikHavuz('prim-olc-sinama');
  const bos = primOlcumu(havuz, VARSAYILAN_KURALLAR, { sezon: 2, kademe: 'yok' });
  ok('duzenek temiz: prim YOK iken iki kopya birebir ayni (fark 0)', !bos.hata && bos.mac > 0 && bos.puanMacA === bos.puanMacB && bos.kasaFarkiSezon === 0,
     JSON.stringify(bos));
  const y = primOlcumu(havuz, VARSAYILAN_KURALLAR, { sezon: 6, kademe: 'yuksek' });
  ok('yuksek prim puani artirir ve kasadan oder (bedava degil)', !y.hata && y.puanMacB > y.puanMacA && y.kasaFarkiSezon < 0, JSON.stringify(y));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
