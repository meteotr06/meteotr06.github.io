

const GOL = (e) => e.tur === 'gol' || (e.tur === 'sut' && (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine'));
export const SURE = { on: 9.2, gecis: .9, haber: 5, devre: 7, son: 6, paket: [17, 4.3, -.2] };  
export function golleri(m) {  
  const L = m.olaylar, v = L.some((e) => e.tur === 'gol'), S = []; L.forEach((e, i) => { if (v ? e.tur === 'gol' : GOL(e)) S.push({ i, e }); }); return S;
}
export const EN_ATLAMA = 420;  
const macSn = (e) => (e.yari === 2 ? 2700 : 0) + e.sn;
export function akisKur(m, cikar, { sure = 5, parca = null, sakat = null, bas = null, kafa = true   } = {}) {  
  const S0 = bas ? (bas.yari === 2 ? 2700 : 0) + bas.sn : 0, gecti = (e) => !!bas && (e.yari < bas.yari || macSn(e) < S0);
  const L = m.olaylar, G = golleri(m), skor = (i) => { const z = [0, 0]; for (const g of G) if (g.i <= i) z[g.e.takim === m.ev ? 0 : 1]++; return z; };
  const golu = (i) => { const e = L[i]; if (!GOL(e)) return -1; const g = G.find((q) => q.i >= i && q.e.yari === e.yari && Math.abs(q.e.sn - e.sn) < 12); return g ? g.i : -1; };
   
   
  const fark = (i, tk) => { const z = skor(i - 1); return tk === m.ev ? z[0] - z[1] : z[1] - z[0]; }, durum = (e, i) => (e.cins === 'kontra' ? 160 : 0) + (e.yari === 2 && e.sn >= 2520 ? ({ [-1]: 220, 0: 120 }[fark(i, e.takim)] || 0) : 0);
  const A = []; L.forEach((e, i) => { if (e.tur !== 'sut' || gecti(golu(i) >= 0 ? L[golu(i)] : e)) return; const g = golu(i); A.push({ i, g, e, onem: g >= 0 ? 1e4 : (e.cins === 'penalti' ? 900 : 0) + ({ direk: 300, kurtaris: 100, blok: 30, auta: 60 }[e.sonuc] || 0) + 400 * (e.xg || 0) + durum(e, i) }); });
  for (const g of G) if (!gecti(g.e) && !A.some((a) => a.g === g.i)) A.push({ i: g.i, g: g.i, e: g.e, onem: 1e4, yok: 'şut kaydı yok' });
  A.sort((a, b) => b.onem - a.onem || a.i - b.i); const hedef = (Math.min(sure, 20) * 60 - SURE.on - SURE.devre - SURE.son) * Math.max(.02, 1 - S0 / 5400), sec = [], ELE = new Set(); let top = 0;
  const cak = (e, pay = 40) => sec.some((s) => s.e.yari === e.yari && Math.abs(s.e.sn - e.sn) < pay);
  const sutKoy = (a) => { if (ELE.has(a.i)) return false; ELE.add(a.i); if (a.g < 0 && (a.e.vucut === 'kafa' || cak(a.e))) return false; let J = null, sebep = a.yok || (a.e.vucut === 'kafa' && !kafa ? 'kafa vuruşu' : ''); if (!sebep) try { J = cikar(a.i); } catch (h) { sebep = 'hareket çıkmadı: ' + String(h.message || h).slice(0, 60); }
    if (!J && a.g < 0) return false; const uz = J ? J.sure[1] - J.sure[0] + SURE.gecis + (a.g >= 0 ? SURE.paket[0] : 0)   : SURE.haber; sec.push({ ...a, J, sebep, uz }); top += uz; return true; };
  for (const a of A) if (a.g >= 0) sutKoy(a);    
   
  if (sakat) { let n = 0; L.forEach((e, i) => { if (e.tur !== 'sakatlik' || n > 1 || gecti(e) || cak(e, 25)) return; let J; try { J = sakat(i); } catch { return; } const uz = J.sure[1] - J.sure[0] + SURE.gecis; n++; sec.push({ i, g: -1, e: { ...e, sn: J.bag.sn, takim: J.bag.takim }, J, sebep: '', uz, parca: true, cesit: 'sakatlık', onem: 5e3 }); top += uz; }); }
   
  const sureKac = (e, i) => e.yari === 2 && e.sn >= 2520 && fark(i, e.takim) === 1;  
  const CESIT = {}, tur = (i) => { const e = L[i]; if (sureKac(e, i)) return 'süre geçirme'; const ev = e.takim === m.ev, x = ev ? e.x2 : 105 - e.x2, x0 = ev ? e.x : 105 - e.x; let k = i; while (k > 0 && L[k - 1].tur === 'pas' && L[k - 1].takim === e.takim && L[k - 1].iyi && e.sn - L[k - 1].sn < 25) k--; const o = L[k - 1]?.tur; if (o === 'faul' || o === 'ofsayt') return 'duran top'; if (o === 'uzaklastirma' || o === 'kapma' || o === 'kesme') return 'top kazanma'; if (x < 18) return 'kaleciye dönüş'; if (x < x0 - 6) return 'geri pas'; if (e.y2 < 13 || e.y2 > 55) return 'kanat'; return 'orta saha'; };
    const havaAl = (k) => { for (let j = k - 1; j >= Math.max(0, k - 3); j--) { const q = L[j]; if (q.tur === 'hava' && q.takim === L[k].takim && q.id === L[k].id && L[k].sn - q.sn < 8) { const d = Math.hypot(L[k].x2 - L[k].x, L[k].y2 - L[k].y); return d >= 4 && d <= 17; } const g = L[j - 1]; if (q.tur === 'uzaklastirma' && q.takim === L[k].takim && q.id !== L[k].id && L[k].sn - q.sn < 8 && g?.tur === 'pas' && !g.iyi && g.takim !== q.takim && Math.abs(g.sn - q.sn) < 2) { const d = Math.hypot(L[k].x - q.x, L[k].y - q.y); return d >= 8 && d <= 22; } } return false; };
    const calAl = (i) => { const e = L[i]; for (let j = i - 1; j >= Math.max(0, i - 3); j--) { const q = L[j]; if (q.tur === 'calim' && q.iyi && q.id === e.id && q.yari === e.yari && e.sn - q.sn < 8) { const d = Math.hypot(e.x - q.x, e.y - q.y); return d >= 2.4 && d <= 12 && L[j - 1]?.tur === 'pas' && L[j - 1].iyi && L[j - 1].digerId === e.id; } } return false; };
    const kapAl = (i) => { const e = L[i]; for (let j = i - 1; j >= Math.max(1, i - 2); j--) { const q = L[j], c = L[j - 1]; if (q.tur === 'kapma' && q.id === e.id && q.yari === e.yari && e.sn - q.sn < 7) return c.tur === 'calim' && !c.iyi && c.digerId === e.id; } return false; };
  const oyunKoy = (a, z) => { if (!parca) return false; const or = (a + z) / 2, C = []; L.forEach((e, i) => { if (e.tur !== 'pas' || !e.iyi || !e.digerId || gecti(e)) return; const v = macSn(e); const pay = Math.min(45, (z - a) * .22); if (v < a + pay || v > z - pay || (e.yari === 1 && v > 2690) || cak(e, 25)) return; let n = 0, ilk = -1; for (let k = i; k >= 0 && e.sn - L[k].sn < 25; k--) if (L[k].tur === 'pas') { if (L[k].takim !== e.takim || !L[k].iyi) break; n++; ilk = k; } const hv = n < 3 && ilk >= 0 && havaAl(ilk), cl = !hv && calAl(i), kp = !hv && !cl && kapAl(i); if (n < 3 && !hv && !cl && !kp) return; const t = hv ? 'hava topu' : kp ? 'ikili mücadele' : cl ? 'çalım' : tur(i); C.push({ i, e, t, p: (t === 'süre geçirme' ? 1.5 : hv ? 2.6 : cl || kp ? 2.4 : 0) + Math.min(n, 5) * .6 - (CESIT[t] || 0) * 1.6 - Math.abs(v - or) / (z - a) * 7 }); });
    C.sort((x, y) => y.p - x.p); for (const c of C.slice(0, 10)) { let J; try { J = parca(c.i); } catch { continue; } if ((c.t === 'çalım' && !J.calim) || (c.t === 'ikili mücadele' && !J.kapma)) continue; const uz = J.sure[1] - J.sure[0] + SURE.gecis; if (uz < (c.t === 'hava topu' || c.t === 'çalım' || c.t === 'ikili mücadele' ? 3.3 : 4.5) || uz > 16) continue; CESIT[c.t] = (CESIT[c.t] || 0) + 1; sec.push({ i: c.i, g: -1, e: c.e, J, sebep: '', uz, parca: true, cesit: c.t }); top += uz; return true; } return false; };
  const uclar = [S0, ...[2700, 5400].filter((x) => x > S0)], bosluk = (en, kotu) => { const N = [...uclar, ...sec.map((s) => macSn(s.e))].sort((a, b) => a - b), B = []; for (let k = 1; k < N.length; k++) if (N[k] - N[k - 1] > en && !kotu.has(N[k - 1] + '-' + N[k])) B.push([N[k - 1], N[k]]); return B.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0]; };
  const doldur = (en, sinir) => { const kotu = new Set(); for (let k = 0; k < 80 && top < sinir; k++) { const b = bosluk(en, kotu); if (!b) break; const [a, z] = b, pay = (z - a) * .25, s = A.find((q) => !ELE.has(q.i) && macSn(q.e) > a + pay && macSn(q.e) < z - pay && q.onem > 60); if (!(s && sutKoy(s)) && !oyunKoy(a, z)) { if (!s) kotu.add(a + '-' + z); } } };
   
  for (const [ad, uygun, var_, en, oran] of [['çalım', calAl, 'calim', 6, .6], ['ikili mücadele', kapAl, 'kapma', 5, .4]]) if (parca && !globalThis.CALIM_KAPALI) { const C = []; L.forEach((e, i) => { if (e.tur === 'pas' && e.iyi && e.digerId && !gecti(e) && uygun(i) && !(e.yari === 1 && macSn(e) > 2690)) C.push(i); }); let n = Math.min(en, Math.round(sure * oran)) - sec.filter((s) => s.J?.[var_]).length;
    while (n > 0 && C.length && top < hedef) { const uzk = (i) => Math.min(...sec.map((s) => Math.abs(macSn(s.e) - macSn(L[i]))), 1e4); C.sort((a, b) => uzk(b) - uzk(a)); const i = C.shift(), e = L[i]; if (cak(e, 25)) break; let J; try { J = parca(i); } catch { continue; } if (!J[var_]) continue; const uz = J.sure[1] - J.sure[0] + SURE.gecis; if (uz < 3.3 || uz > 16) continue; CESIT[ad] = (CESIT[ad] || 0) + 1; sec.push({ i, g: -1, e, J, sebep: '', uz, parca: true, cesit: ad, onem: 2e3 }); top += uz; n--; } }
  doldur(EN_ATLAMA, Infinity);    
  for (const a of A) if (top < hedef) sutKoy(a);    
  doldur(240, hedef); doldur(150, hedef); doldur(100, hedef);    
   
  const enUst = hedef + sure * 60 * .07, bozar = (s) => { const N = [...uclar, ...sec.filter((q) => q !== s).map((q) => macSn(q.e))].sort((a, b) => a - b); for (let k = 1; k < N.length; k++) if (N[k] - N[k - 1] > EN_ATLAMA + 40) return true; return false; };
  const goller = sec.filter((s) => s.g >= 0 && s.J).sort((a, b) => a.i - b.i); for (const boy of [1, 2]) for (const s of goller) { if (top <= enUst) break; if (s === goller.at(-1) && boy === 2 && sure > 3) continue; top -= SURE.paket[s.boy || 0] - SURE.paket[boy]; s.uz -= SURE.paket[s.boy || 0] - SURE.paket[boy]; s.boy = boy; }
   
  for (const en of [11, 9, 7.5, 6, 4.5, 4]) for (const s of sec.filter((q) => q.J).sort((a, b) => b.uz - a.uz)) { if (top <= enUst) break; const [a, b] = s.J.sure, son = s.parca ? b : Math.min(b, s.J.bag.sutT), y = Math.max(a, son - en); if (y - a < .4) continue; s.J = { ...s.J, sure: [y, b] }; s.uz -= y - a; top -= y - a; }
  for (const olur of [(s) => s.parca, (s) => s.g < 0 && !s.parca]) { const C = sec.filter(olur).sort((a, b) => (a.onem || 0) - (b.onem || 0)); for (const s of C) { if (top <= enUst) break; if (bozar(s)) continue; sec.splice(sec.indexOf(s), 1); top -= s.uz; } }
  sec.sort((a, b) => a.i - b.i); const P = []; let t = 0, saat = 0; const koy = (o, uz) => { P.push({ ...o, bas: t, son: t + uz }); t += uz; };
  koy({ tur: 'on', yari: 1, saat0: 0, saat1: 0, skor0: [0, 0], skor1: [0, 0] }, SURE.on); let yari = 1;
  const devre = () => { const y = L.findIndex((e) => e.yari === 2), z = skor(y < 0 ? L.length : y - 1); koy({ tur: 'devre', yari: 1, saat0: Math.max(2700, saat), saat1: 2700, skor0: z, skor1: z }, SURE.devre); yari = 2; saat = 2700; };
  for (const s of sec) {
    if (s.e.yari === 2 && yari === 1) devre(); const v = macSn(s.e), sutT = s.J ? s.J.bag.sutT - s.J.sure[0] : 0, son = s.g >= 0 ? s.g : s.i, s0 = Math.max(saat, v - sutT), s1 = Math.max(s0, s.J ? s0 + (s.J.sure[1] - s.J.sure[0]) + (s.g >= 0 ? SURE.paket[s.boy || 0] : 0) : v);
    koy({ boy: s.boy || 0, cesit: s.cesit || null, ters: (s.e.takim === m.ev) !== (yari === 1),   tur: s.parca ? 'oyun' : s.J ? 'atak' : 'haber', yari, i: s.i, gol: s.g >= 0, J: s.J, saat0: s0, saat1: s1, skor0: skor(s.i - 1), skor1: skor(son), sebep: s.sebep }, s.uz); saat = s1;
  }
  if (yari === 1) devre(); const z = skor(L.length); koy({ tur: 'son', yari: 2, saat0: Math.max(saat, 5400), saat1: Math.max(saat, 5400), skor0: z, skor1: z }, SURE.son);
  return { parca: P, toplam: t, son: z };
}
