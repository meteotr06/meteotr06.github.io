

const SECIM = 'dl7-ses', G = globalThis, oku = () => { try { return localStorage.getItem(SECIM); } catch { return null; } };
 
const VARSAYILAN = false;
let duzey = Number((() => { try { return localStorage.getItem('dl7-ses-duzey'); } catch { return 0; } })()) || 1;
export const sesDuzeyi = () => duzey;
export function sesDuzeyiYaz(v) { duzey = v; try { localStorage.setItem('dl7-ses-duzey', String(v)); } catch {   } if (c && acik) ana.gain.setTargetAtTime(TAM * duzey, T(), .03); }
let secim = oku(), acik = secim === null ? VARSAYILAN : secim === '1', dokundu = false, c = null, ana = null, uykuZ = 0, son = 0; const dinleyen = new Set();

 
export const YUVA = {};

 
export const DUZEY = {
  gol: [.92, .03, 'olay', 2], 'gol-rakip': [.62, .03, 'olay', 1], kacan: [.66, .035, 'olay', 2], kart: [.5, .04, 'olay', 2], islik: [.5, .04, 'olay', 1], alkis: [.5, .04, 'olay', 1],
  'duduk-kisa': [.44, .014, 'olay', 2], 'duduk-uzun': [.46, .012, 'olay', 1], pas: [.42, .07, 'olay', 4], sut: [.62, .05, 'olay', 3], kafa: [.5, .06, 'olay', 2], direk: [.72, .03, 'olay', 2], file: [.75, .05, 'olay', 2], kurtaris: [.66, .05, 'olay', 2],
  dokun: [.3, .05, 'menu', 3], onay: [.34, .012, 'menu', 1], uyari: [.34, .012, 'menu', 1], imza: [.6, .05, 'menu', 2],
  'tek-islik': [.2, .08, 'ortam', 4], 'tek-ses': [.2, .09, 'ortam', 4], tezahurat: [.42, .02, 'ortam', 1],
};
export const DONGU = ['tribun-1', 'tribun-2', 'tribun-coskun', 'tribun-alkis', 'tribun-gergin'], KISIK = .42, TAM = .85;
 
export const katlar = (v, g = 0) => { const s = Math.min(1, Math.max(0, v)), x = Math.max(0, (s - .3) / .65); return s <= 0 ? [0, 0, 0, 0, 0] : [.05 + .27 * s, .04 + .3 * s, .62 * Math.pow(x, 1.3), .035 * s + .12 * x, .2 * g * Math.min(1, s * 2)]; };
 
export const sinir = (x) => { const a = Math.min(1, Math.abs(x)); return Math.sign(x) * (a <= .6 ? a : .6 + .28 * Math.tanh((a - .6) / .28)); };
 
export const susma = (sn) => (sn < 0 || sn > 16 ? 1 : sn < .35 ? 1 - .9 * sn / .35 : sn < 6 ? .1 : .1 + .9 * Math.pow((sn - 6) / 10, 1.4));

 
const HALK = new Set(['tezahurat', 'tek-ses', 'tek-islik', 'gol', 'alkis', 'kacan', 'kart', 'islik']), SARKI = new Set(['tezahurat', 'tek-ses', 'tek-islik']); let suren = [];
const halkSus = (tc, Q = HALK) => { const t = T(), L = suren.filter((x) => Q.has(x.ad)); suren = suren.filter((x) => !Q.has(x.ad)); for (const x of L) { x.g.gain.setTargetAtTime(0, t, tc); x.s.stop(t + tc * 7); } };
const orn = new Map(), kume = {}, sonCe = {}, sonHiz = {}, sonAn = {}, dongu = []; let isci = null, uretilen = null;
const T = () => (c ? c.currentTime : 0), gizli = () => typeof document !== 'undefined' && document.hidden;
export const sesAcik = () => acik;
export const sesHazir = (ad) => (orn.get(ad) || []).some(Boolean);
export const sesDinle = (f) => { dinleyen.add(f); return () => dinleyen.delete(f); };
export const sesKurulu = () => !!c;

 
const koy = (ad, ce, b) => { if (!orn.has(ad)) orn.set(ad, []); orn.get(ad)[ce] = b; if (DONGU.includes(ad)) ortamYaz(); };
const tampon = ({ ad, ce, sr, k }) => { const b = c.createBuffer(k.length, k[0].length, sr); k.forEach((d, i) => b.copyToChannel ? b.copyToChannel(d, i) : b.getChannelData(i).set(d)); koy(ad, ce, b); };
function hepsiniIste() {
  const S = ['dokun', 'onay', 'duduk-kisa', 'pas', 'sut', 'kafa', 'file', 'direk', 'kurtaris', 'duduk-uzun', 'uyari', 'imza', 'tribun-1', 'gol', 'kacan', 'tribun-coskun', 'gol-rakip', 'tribun-2', 'kart', 'islik', 'alkis', 'tribun-alkis', 'tek-ses', 'tribun-gergin', 'tek-islik', 'tezahurat'], is = [];
  for (const ad of S) { const D = YUVA[ad]; if (D && D.length) { D.forEach((y, i) => fetch(new URL(y, import.meta.url)).then((r) => { if (!r.ok) throw new Error(y); return r.arrayBuffer(); }).then((a) => c.decodeAudioData(a)).then((b) => koy(ad, i, b)).catch(() => { if (!i) iste([[ad, 0]]); })); continue; } for (let i = 0; i < (DUZEY[ad] ? DUZEY[ad][3] : 1); i++) is.push([ad, i]); }
  is.sort((a, b) => a[1] - b[1] || 0); iste(is);
}
function iste(is) {
  const yerinde = () => import('./c/ses-uret.js?v=102854611696500').then((U) => { const bir = () => { const s = is.shift(); if (!s || !c) return; tampon({ ad: s[0], ce: s[1], ...U.uret(s[0], s[1]) }); setTimeout(bir, 30); }; bir(); }).catch((e) => console.warn('ses üretilemedi', e));
  try { if (!isci) isci = new Worker(new URL('./c/ses-uret.js?v=102854611696500', import.meta.url), { type: 'module' }); const w = isci; let geldi = 0; w.onmessage = (e) => { if (e.data.bitti) { w.terminate(); isci = null; return; } geldi++; if (c) tampon(e.data); }; w.onerror = () => { isci = null; is = is.slice(geldi); yerinde(); }; w.postMessage({ is }); } catch { yerinde(); }
}
 
export function kur(baglam) {
  if (c) return c; const A = G.AudioContext || G.webkitAudioContext; if (!baglam && !A) return null;
  c = baglam || new A({ latencyHint: 'interactive' }); ana = c.createGain(); ana.gain.value = secim === null ? KISIK : TAM * duzey;
  const e = new Float32Array(2049), w = c.createWaveShaper(); for (let i = 0; i < 2049; i++) e[i] = sinir(i / 1024 - 1); w.curve = e; ana.connect(w); w.connect(c.destination);
  for (const k of ['ortam', 'olay', 'menu']) { kume[k] = c.createGain(); kume[k].connect(ana); } hepsiniIste(); return c;
}
const hazir = () => { if (!acik || !dokundu || gizli() || !kur()) return false; son = Date.now(); if (c.state === 'suspended' && c.resume) c.resume(); clearTimeout(uykuZ); uykuZ = setTimeout(uyu, 20000); return true; };
 
function uyu() { if (!c || hedef > 0 || gizli()) return; if (c.suspend) c.suspend(); }

 
 
export function cal(ad, o = {}) {
  if (typeof o === 'number') o = { guc: o }; const D = DUZEY[ad]; if (!D || !hazir()) return false; const t = T(), once = sonAn[ad];
  if (once !== undefined && !o.gec && t - once < .12) return false;  
  const L = orn.get(ad), var_ = L ? L.map((b, i) => (b ? i : -1)).filter((i) => i >= 0) : []; if (!var_.length) { kayit(ad, null); return false; }
  const sec = var_.length > 1 ? var_.filter((i) => i !== sonCe[ad]) : var_, ce = sec[Math.floor(Math.random() * sec.length)]; let hiz = (o.hiz || 1) * (1 + (Math.random() * 2 - 1) * D[1]);
  if (ce === sonCe[ad] && Math.abs(hiz / sonHiz[ad] - 1) < .004) hiz *= hiz > sonHiz[ad] ? 1.009 : .991; sonCe[ad] = ce; sonHiz[ad] = hiz; sonAn[ad] = t + (o.gec || 0);
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = L[ce]; s.playbackRate.value = hiz; g.gain.value = D[0] * Math.min(1.5, o.guc ?? 1) * (.92 + Math.random() * .12); s.connect(g); let u = g; if (o.yon && c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = Math.max(-1, Math.min(1, o.yon)); g.connect(u); } u.connect(kume[D[2]]); s.start(t + (o.gec || 0)); const hk = HALK.has(ad) ? { ad, s, g } : null; if (hk) suren.push(hk); s.onended = () => { if (hk) suren = suren.filter((x) => x !== hk); try { u.disconnect(); s.disconnect(); } catch {   } };
  kayit(ad, ce, hiz, D[2], o.gec || 0); return true;
}
const kayit = (ad, ce, hiz, tur, gec = 0) => { if (Array.isArray(G.__sesKayit)) G.__sesKayit.push({ z: performance.now() + gec * 1000, ad, ce, hiz, tur }); };  

 
let hedef = 0, ortamZ = 0, susT = -1e9, cosT = -1e9, durumF = null, sirada = { ses: 0, islik: 0, tez: 0 };
const simdi = () => performance.now() / 1000;
 
export const tribunDurum = (f) => { durumF = f; };
export const tribunSimdi = () => { const s = simdi(), d = (durumF && durumF()) || {}, cos = s - cosT < 25 ? .95 * (1 - (s - cosT) / 25) : 0, v = Math.max(hedef, hedef > .1 ? cos : 0) * susma(s - susT); return { v, g: (d.gergin || 0) * susma(s - susT), d }; };
function ortamYaz() {
  clearTimeout(ortamZ); if (!c || !acik) return; const { v, g, d } = tribunSimdi(), K = katlar(v, g), t = T();
  DONGU.forEach((ad, i) => {
    const b = (orn.get(ad) || [])[0]; let q = dongu[i];
    if (!q && b && K[i] > .001) { q = dongu[i] = { s: c.createBufferSource(), g: c.createGain() }; q.s.buffer = b; q.s.loop = true; q.g.gain.value = 0; let u = q.g; if (c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = [-.18, .2, 0, .1, -.1][i]; q.g.connect(u); } q.s.connect(q.g); u.connect(kume.ortam); q.s.start(t, Math.random() * b.duration); }
    if (!q) return; q.g.gain.setTargetAtTime(K[i], t, K[i] < q.son ? (v < hedef * .5 ? .12 : .9) : .28); q.son = K[i]; q.s.playbackRate.setTargetAtTime(1 + (Math.random() - .5) * .024, t, 1.5);  
    if (v <= 0) { const e = q; dongu[i] = null; e.s.stop(t + 1.2); }
  });
  if (hedef < .12) halkSus(.4, hedef < .08 ? HALK : SARKI);  
  if (v > .12) { const s = simdi(), r = Math.random; for (const [k, ad, a, b, gu] of [['ses', 'tek-ses', 5, 14, .5 + v], ['islik', 'tek-islik', 14, 40, .4 + v * .8]]) { if (!sirada[k]) sirada[k] = s + r() * b; else if (s > sirada[k]) { sirada[k] = s + a + r() * (b - a); cal(ad, { guc: gu, yon: r() * 1.6 - .8 }); } }
    if (!sirada.tez) sirada.tez = s + 25 + r() * 40; else if (s > sirada.tez && d.tezahurat && v > .25 && s - cosT > 9) { sirada.tez = s + 70 + r() * 80; cal('tezahurat', { guc: .5 + v * .6, yon: -.3 }); } }
  if (v > 0 || hedef > 0) { hazir(); ortamZ = setTimeout(ortamYaz, s2()); }
}
const s2 = () => (simdi() - susT < 17 ? 260 : 900);
 
export function tribun(v) { hedef = Math.max(0, Math.min(1, +v || 0)); if (!c && !acik) return; if (hedef > 0 && !hazir()) return; ortamYaz(); }
export const rakipGolu = () => { susT = simdi(); cosT = -1e9; if (c) halkSus(.1); ortamYaz(); };

 
export function sesDegis() {
  acik = !acik; secim = acik ? '1' : '0'; try { localStorage.setItem(SECIM, secim); } catch {   } dokundu = true;
  if (acik) { if (hazir()) { ana.gain.cancelScheduledValues(T()); ana.gain.setTargetAtTime(TAM * duzey, T(), .02); tik(); ortamYaz(); } } else if (c) { clearTimeout(ortamZ); ana.gain.setTargetAtTime(0, T(), .015); setTimeout(() => { if (!acik && c.suspend) c.suspend(); }, 120); }
  dinleyen.forEach((f) => { try { f(acik); } catch (e) { console.warn(e); } }); return acik;
}
export function tik(f = 900) { cal('dokun', { hiz: Math.sqrt(Math.max(.4, Math.min(2.2, f / 900))) }); }
export function duduk(n = 1) { if (n <= 1) { cal('duduk-kisa'); return; } for (let i = 0; i < n - 1; i++) cal('duduk-kisa', { gec: i * .46 }); cal('duduk-uzun', { gec: (n - 1) * .46 }); }
export function kukreme(biz) { if (biz) { cosT = simdi(); susT = -1e9; cal('gol'); ortamYaz(); } else { rakipGolu(); cal('gol-rakip'); } }
 
export function ah(guc = 1) { cal('kacan', { guc }); }
 
export function islik(guc = 1) { cal('islik', { guc }); }

 
if (typeof document !== 'undefined' && document.addEventListener) {
  const ilk = () => { dokundu = true; for (const k of ['click', 'keydown', 'touchend']) document.removeEventListener(k, ilk, true); if (acik) { hazir(); if (hedef > 0) ortamYaz(); } };
  for (const k of ['click', 'keydown', 'touchend']) document.addEventListener(k, ilk, true);
  document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) { clearTimeout(ortamZ); if (c.suspend) c.suspend(); } else if (acik) { hazir(); if (hedef > 0) ortamYaz(); } });
}
