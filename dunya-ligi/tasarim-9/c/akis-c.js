


export const BUYUK = .16;  
const SUT = new Set(['direk', 'penkacti', 'kurtaris', 'disari', 'sut0']);
 
const AN = { gol: [6800, 2900, 10, 1], direk: [6800, 900, 8, 1], poz: [6800, 900, 6, 1], kirmizi: [3600, 1500, 9, 1], sakat: [3200, 900, 7, 1], sari: [2900, 500, 3.2, 0], degisik: [2500, 200, 3.8, 0],
  atak: [5600, 600, 1, 0], korner: [4300, 200, .5, 0], basla: [3400, 0, 7.5, 1], ikinci: [2800, 0, 5, 0], devre: [0, 4800, 8, 1], bitis: [0, 1700, 8, 1] };
const SESSIZ = 22000;  
export const TEKRAR = 4300;  
const KORNER_ARA = 35;  
 
export const oynaKat = (hiz) => (hiz >= 4 ? .42 : hiz >= 2 ? .62 : 1);
const sabitKat = (hiz) => (hiz >= 4 ? .55 : hiz >= 2 ? .78 : 1);
 
const dakikaOf = (c, yr, sn) => (yr === 1 ? Math.min(c.b1 - 1, Math.floor(sn / 60)) : Math.min(c.dak.length - 1, c.b1 + Math.floor(sn / 60)));



export function akisPlan(c, { bas = 0, butce, top = butce, hiz = 1, biz = -1 }) {
  const n = c.dak.length, P = Array.from({ length: n }, () => ({ ms: 0, an: [] })), kal = n - bas; if (kal <= 0) return { P, x: 0, k: 1, toplam: 0, gercek: false, hizli: false };
  const ort = top / n, gercek = ort > 12000, hizli = ort < 450, y = oynaKat(hiz), ys = sabitKat(hiz), taban = butce / kal;
  const aday = [], ekle = (o, tur, ek = 0, t = o.t) => { if (t < bas) return null; const [oyna, dur, onem, z] = AN[tur], a = { o, L: null, t, tur, oyna: oyna * y, dur: dur * ys, onem: onem + ek, z: !!z && !(tur === 'poz' && hiz >= 4), tekrar: tur === 'gol' && hiz < 2 && !hizli && !gercek ? TEKRAR : 0 }; aday.push(a); return a; };
  const sutlu = (o) => c.ol.some((q) => q.yr === o.yr && (q.tip === 'gol' || SUT.has(q.tip)) && q.sn >= o.sn && q.sn < o.sn + KORNER_ARA + 15);
  for (const o of c.ol) {
    const x = Number(o.xg) || 0, bizim = o.s === biz ? .15 : 0;
    if (o.tip === 'gol') ekle(o, 'gol');
    else if (o.tip === 'direk' || o.tip === 'penkacti') ekle(o, 'direk');
    else if (SUT.has(o.tip)) { if (x >= BUYUK && o.tip !== 'sut0') ekle(o, 'poz', x); else ekle(o, 'atak', x * 4 + bizim + (o.tip === 'kurtaris' ? .7 : o.tip === 'disari' ? .2 : 0)); }
    else if (o.tip === 'kirmizi' || o.tip === 'sakat') ekle(o, o.tip);
    else if (o.tip === 'sari') ekle(o, 'sari', o.s === biz ? .8 : 0);
    else if (o.tip === 'degisiklik') { if (o.s !== biz) continue; const v = aday.find((a) => a.tur === 'degisik' && a.t === o.t); if (v) v.L.push(o); else { const a = ekle(o, 'degisik'); if (a) a.L = [o]; } }
    else if (o.tip === 'korner') { if (!sutlu(o)) ekle(o, 'korner', bizim, dakikaOf(c, o.yr, o.sn + KORNER_ARA)); }
    else if (o.tip === 'basla' || o.tip === 'devre' || o.tip === 'bitis') ekle(o, o.tip);
  }
  if (!hizli) ekle({ t: c.b1, tip: 'ikinci', yr: 2, sn: 0 }, 'ikinci');
   
  if (hizli) for (let i = aday.length - 1; i >= 0; i--) if (!['gol', 'poz', 'direk'].includes(aday[i].tur)) aday.splice(i, 1);
   
  const x0 = hizli ? Math.max(40, ort) : Math.min(2000, Math.max(330, 1000 * Math.sqrt(top / 300000)));
  let kalan = butce - kal * x0; const dolu = new Set(), sec = [];
  aday.sort((a, b) => b.z - a.z || b.onem - a.onem || a.t - b.t);
  for (const a of aday) { const m = a.oyna + a.dur + a.tekrar, mal = m - (dolu.has(a.t) ? 0 : x0); if (!gercek && !a.z && kalan < mal) continue; sec.push(a); dolu.add(a.t); kalan -= mal; }
   
  for (let i = sec.length - 1; i >= 0 && kalan < 0; i--) if (sec[i].tekrar) { kalan += sec[i].tekrar; sec[i].tekrar = 0; }
   
  const S = sec.reduce((s, a) => s + a.oyna, 0), bos = kal - dolu.size; let k = 1, x = x0;
  if (!hizli && kalan > 0 && S) { k = Math.min(2.2, 1 + kalan / S); kalan -= S * (k - 1); }
  for (const a of sec) P[a.t].an.push(a);
   
  const kosu = []; for (let t = bas, m = 0; t <= n; t++) if (t < n && !P[t].an.length) m++; else { if (m) kosu.push([t - m, m]); m = 0; }
  if (!hizli && bos) { const hedef = bos * x0 + Math.max(0, kalan); for (let i = 0; i < 12; i++) { const dar = kosu.filter((q) => q[1] * x > SESSIZ), acik = kosu.reduce((s, q) => s + (q[1] * x > SESSIZ ? 0 : q[1]), 0); const y2 = acik ? Math.max(300, Math.min(3000, (hedef - dar.length * SESSIZ) / acik)) : x; if (Math.abs(y2 - x) < 1) break; x = y2; } }
  const bosMs = new Map(); for (const [t, m] of kosu) for (let i = 0; i < m; i++) bosMs.set(t + i, Math.min(x, SESSIZ / m));
  const sira = (a) => (a.tur === 'devre' || a.tur === 'bitis' ? 1e6 : a.tur === 'korner' ? a.o.sn + KORNER_ARA : a.o.sn ?? 0);
  let toplam = 0;
  for (let t = bas; t < n; t++) { const p = P[t]; p.an.sort((a, b) => sira(a) - sira(b)); for (const a of p.an) a.oyna *= k; p.ms = gercek ? taban : p.an.length ? p.an.reduce((s, a) => s + a.oyna + a.dur + a.tekrar, 0) : bosMs.get(t); toplam += p.ms; }
   
  if (!gercek) for (let t = bas; t < n; t++) { if (P[t].an.length) continue; const xt = P[t].ms; let m = 1; while (t + m < n && !P[t + m].an.length && t + m !== c.b1 && m < 6 && (m + 1) * xt <= 5200) m++; P[t].grup = { n: m, ms: m * xt }; for (let i = 1; i < m; i++) P[t + i].devam = 1; t += m - 1; }
  return { P, x, k, toplam, gercek, hizli };
}
