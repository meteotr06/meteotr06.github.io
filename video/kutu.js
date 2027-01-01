// Soru seçeneklerinin resmi: kullanıcının kendi karesi ve kendi sesi üstünde, seçilirse ne olacağını gösterir.
let A, D; const VURGU = '#ff6a4d', ACIK = '#f5f5f7', SONUK = '#4b4e57';
export const kutuKur = (a) => { A = a; D = a.D; };
const gecici = (o, f) => { const eski = {}; for (const k in o) { eski[k] = D[k]; D[k] = o[k]; } try { return f(); } finally { Object.assign(D, eski); } };
// O andaki karenin verilen ayarla çizilmiş hâli, kutuyu dolduracak biçimde kırpılır.
function kareCiz(c, w, h, o = {}) { const [G, Y] = A.olcu(), k = Math.max(w / G, h / Y), q = document.createElement('canvas'); q.width = Math.ceil(G * k); q.height = Math.ceil(Y * k); const x = q.getContext('2d', { alpha: false }); x.scale(k, k); gecici({ gecis: 'kesme', karar: false, imza: '', dizi: '', soz: [], baslik: '', ...o }, () => A.kare(x, A.zaman())); c.drawImage(q, (q.width - w) / 2, Math.max(0, Math.min(q.height - h, q.height * (o.baslik && ['sahne', 'anlat'].includes(D.stil) ? .2 : .42) - h / 2)), w, h, 0, 0, w, h); q.width = 0; }
const kaynak = (m) => m?.tur === 'foto' ? m.res : m?.el?.videoWidth ? A.donuk(m) : null, olc = (k) => [k.videoWidth || k.width, k.videoHeight || k.height];
// z: 1 bütün kare, büyüdükçe yüze yaklaşır.
function yakinCiz(c, w, h, m, z) { const k = kaynak(m); if (!k) return kareCiz(c, w, h); const [a, b] = olc(k), y = m.yuz?.[0], o = w / h, kw = Math.min(a, b * o) / z, kh = kw / o, x0 = (y ? y[1] : .5) * a - kw / 2, y0 = (y ? y[2] : .42) * b - kh * .45; c.drawImage(k, Math.max(0, Math.min(a - kw, x0)), Math.max(0, Math.min(b - kh, y0)), kw, kh, 0, 0, w, h); }
const yuzBoy = (m) => m.yuz?.[0]?.[3] || .2;
// Kaydın gerçek ses çubukları (0–1); ses yoksa düz çizgi.
const SES = new WeakMap(); function cubuk(ses, n = 34) { if (!ses) return Array(n).fill(.5); if (SES.has(ses)) return SES.get(ses); const k = ses.getChannelData(0), adim = Math.floor(k.length / n), L = []; for (let i = 0; i < n; i++) { let t = 0, s = 0; for (let j = i * adim; j < (i + 1) * adim; j += 37) { t += k[j] * k[j]; s++; } L.push(Math.sqrt(t / Math.max(1, s))); } const e = Math.max(...L, 1e-6), S = L.map((v) => Math.max(.06, v / e)); SES.set(ses, S); return S; }
function cubukCiz(c, w, h, L, renk, boy = 1, y = .4) { const a = w * .86 / L.length; L.forEach((v, i) => { if (v <= 0) return; const q = Math.max(3, h * .56 * v * boy); c.fillStyle = typeof renk === 'function' ? renk(i / L.length) : renk; c.beginPath(); c.roundRect(w * .07 + i * a, h * y - q / 2, Math.max(2, a * .58), q, 2); c.fill(); }); }
// Üst kenardaki ritim çizgisi: her parça bir kesimdir.
function ritimCiz(c, w, n) { const a = (w - 24) / n; c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < n; i++) c.fillRect(12 + i * a, 12, a - 6, 7); }
const zemin = (c, w, h) => { c.fillStyle = '#1d1f24'; c.fillRect(0, 0, w, h); };
const CIZ = {
  his: (c, w, h, o) => { kareCiz(c, w, h, { renk: o.renk }); ritimCiz(c, w, { sakin: 2, olagan: 4, hizli: 8 }[o.ritim]); },
  renk: (c, w, h, o) => kareCiz(c, w, h, { renk: o.renk }),
  yBoy: (c, w, h, o) => kareCiz(c, w, h, { yBoy: o.yBoy, soz: D.soz, baslik: D.baslik || D.soz[0]?.m || '' }),
  kadraj: (c, w, h, o) => { const m = D.med.find((x) => x.tur === 'video') || D.med[0], z = Math.max(1.35, Math.min(3, .34 / yuzBoy(m))); if (o.kadraj === 'yakin') yakinCiz(c, w, h, m, z); else if (o.kadraj === '') { yakinCiz(c, w, h, m, 1); c.save(); c.beginPath(); c.rect(w / 2, 0, w / 2, h); c.clip(); c.translate(w / 4, 0); yakinCiz(c, w, h, m, z); c.restore(); c.fillStyle = '#0b0b0d'; c.fillRect(w / 2 - 2, 0, 4, h); } else { yakinCiz(c, w, h, m, 1); if (o.kadraj === 'tek') ritimCiz(c, w, 1); } },
  son: (c, w, h, o) => { kareCiz(c, w, h); if (!o.karar) return; const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(.1, 'rgba(0,0,0,0)'); g.addColorStop(.95, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  gecis: (c, w, h, o) => { const [a, b] = D.med; if (!kaynak(a) || !kaynak(b)) return false; yakinCiz(c, w, h, b, 1); const q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d'); yakinCiz(x, w, h, a, 1); x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, w, 0), y = o.gecis === 'yumusak' ? .3 : .005; g.addColorStop(.5 - y, '#000'); g.addColorStop(.5 + y, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); c.drawImage(q, 0, 0); },
  sure: (c, w, h, o, ek, b) => { zemin(c, w, h); const L = cubuk(D.muz?.ses || D.med.find((m) => m.ses)?.ses), e = [...L].sort((x, y) => y - x)[Math.floor(L.length * .45)], n = o.sure ? o.sure / Math.max(o.sure, b.muzSn || b.sure || o.sure) : 1; let i = 0; cubukCiz(c, w, h, L, (p) => { const v = L[i++]; return ek === 'iyi' && !b.muzSn ? v >= e ? VURGU : SONUK : p < n ? VURGU : SONUK; }); },
  sus: (c, w, h, o) => { zemin(c, w, h); const L = cubuk(D.med.find((m) => m.ses)?.ses); let i = 0; cubukCiz(c, w, h, L, () => L[i++] < .2 && o.sus ? '#33363e' : VURGU); },
  ses: (c, w, h, o) => { zemin(c, w, h); cubukCiz(c, w, h, cubuk(D.med.find((m) => m.ses)?.ses), o.duzelt ? VURGU : SONUK, o.duzelt ? 1 : .5); },
  muzik: (c, w, h, o) => { zemin(c, w, h); cubukCiz(c, w, h, cubuk(D.med.find((m) => m.ses)?.ses), SONUK, .6); cubukCiz(c, w, h, cubuk(D.muz.ses), VURGU, { kisik: .3, orta: .6, acik: 1 }[o.muzDuz]); },
  klip: (c, w, h, o) => { zemin(c, w, h); cubukCiz(c, w, h, cubuk(D.muz.ses), VURGU, .8, o.klipSes ? .28 : .4); if (o.klipSes) cubukCiz(c, w, h, cubuk(D.med.find((m) => m.ses)?.ses), ACIK, .6, .58); },
};
export const resimli = (id) => id in CIZ;
export function kutuCiz(tuval, q, o, b) { const c = tuval.getContext('2d'); try { return CIZ[q.id](c, tuval.width, tuval.height, o[1], o[2], b) !== false; } catch (h) { console.warn('kutu', q.id, h); return false; } }
export function buyukCiz(tuval, baslik) { const [G, Y] = A.olcu(), k = 640 / Math.max(G, Y); tuval.width = Math.round(G * k); tuval.height = Math.round(Y * k); tuval.style.aspectRatio = `${G} / ${Y}`; kareCiz(tuval.getContext('2d'), tuval.width, tuval.height, { baslik, soz: [] }); }
