/* KARŞILAŞTIRMA — iki oyuncu tek radarda. Her eksen ligdeki en düşükten en yükseğe; kaleciler kendi eksenlerinde. Altında en çok üç fark */
import { HAT, K, MEVKI_AD, OYUNCU, S, anlik, bizXI, esc, kisaAd } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { arma } from './gorsel.js';
import { $, E, EY, canlandir, dil, foto, sayfaAc, titre } from './ekran.js';
import { tik } from './ses.js';

const kl = p => p.mevki === 'KL', bul = id => OYUNCU.get(id) || M.pazar?.bul(id) || null, biz = p => OYUNCU.has(p.id) && p.ki === S.biz;
const EKS = { saha: [['Güç', 'reyting'], ['Hız', 'hiz'], ['Hücum', 'hucum'], ['Orta saha', 'orta'], ['Savunma', 'defans']], kl: [['Kalecilik', 'kaleci'], ['Hız', 'hiz'], ['Savunma', 'defans'], ['Orta saha', 'orta']] };
const uc = {}; function aralik(tur, al) { const k = tur + al; if (!uc[k] || uc[k].n !== OYUNCU.size) { let a = 999, b = 0; OYUNCU.forEach(p => { if (kl(p) === (tur === 'kl')) { a = Math.min(a, p[al]); b = Math.max(b, p[al]); } }); uc[k] = { a, b, n: OYUNCU.size }; } return uc[k]; }
export const eksenler = p => EKS[kl(p) ? 'kl' : 'saha'];
/* kendiliğinden gelen rakip: aynı yerde bizim en güçlümüz (ilk 11'dekiler önce) */
export function esBul(p) { const xi = new Set(bizXI().map(s => s.p && s.p.id)), L = K[S.biz].kadro.filter(q => q.id !== p.id && kl(q) === kl(p)), puan = q => (q.mevki === p.mevki ? 200 : HAT[q.mevki] === HAT[p.mevki] ? 100 : 0) + (xi.has(q.id) ? 40 : 0) + q.reyting / 10; return L.sort((a, b) => puan(b) - puan(a))[0] || null; }
export function farklar(p, q) { const t = kl(p) ? 'kl' : 'saha'; return eksenler(p).map(([ad, al]) => { const r = aralik(t, al); return { ad, f: p[al] - q[al], o: Math.abs(p[al] - q[al]) / Math.max(1, r.b - r.a) }; }).filter(x => x.f).sort((a, b) => b.o - a.o).slice(0, 3); }
export function radar(p, q) {
  const L = eksenler(p), t = kl(p) ? 'kl' : 'saha', n = L.length, X = 160, Y = n === 4 ? 106 : 118, R = n === 4 ? 66 : 76, yer = (i, o) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [X + Math.cos(a) * R * o, Y + Math.sin(a) * R * o]; }, f = v => v.toFixed(1), oran = (x, al) => { const r = aralik(t, al); return .12 + .88 * Math.max(0, Math.min(1, (x[al] - r.a) / Math.max(1, r.b - r.a))); };
  const cok = o => L.map((_, i) => yer(i, o).map(f).join()).join(' '), sekil = x => L.map(([, al], i) => yer(i, oran(x, al)).map(f).join()).join(' ');
  const yazi = L.map(([ad, al], i) => { const [x, y] = yer(i, 1.2), ank = Math.abs(x - X) < 4 ? 'middle' : x > X ? 'start' : 'end', dy = y < Y - 60 ? -12 : y > Y + 40 ? 8 : -2; return `<text x="${f(x)}" y="${f(y + dy)}" text-anchor="${ank}"><tspan class="e">${ad}</tspan><tspan class="a" x="${f(x)}" dy="16">${p[al]}</tspan><tspan class="o"> – </tspan><tspan class="b">${q[al]}</tspan></text>`; }).join('');
  return `<svg class="rdr" viewBox="0 0 320 ${n === 4 ? 210 : 226}" role="img" aria-label="${L.map(([ad, al]) => `${ad} ${p[al]}, ${q[al]}`).join('; ')}">${[1, .66, .34].map(o => `<polygon class="ag" points="${cok(o)}"/>`).join('')}${L.map((_, i) => { const [x, y] = yer(i, 1); return `<line class="ag" x1="${X}" y1="${Y}" x2="${f(x)}" y2="${f(y)}"/>`; }).join('')}<polygon class="sb" points="${sekil(q)}"/><polygon class="sa" points="${sekil(p)}"/>${yazi}</svg>`;
}
let z = null; /* {a, b, geri, yan} */
const kart = (p, c, i) => { const s = OYUNCU.has(p.id), g = s ? anlik(p) : p.reyting; return `<button class="kr-o ${c}" data-e="karssec:${i}" aria-label="${esc(p.ad)}. Değiştir">${foto(p)}<span><b lang="${dil(p)}">${esc(kisaAd(p.ad))}</b><small>${p.mevki} · ${p.yas} yaş</small><em>${g}<i>${p.reyting}</i>${s ? arma(p.ki) : ''}</em></span></button>`; };
function ciz(ilk) {
  const p = bul(z.a), q = bul(z.b); if (!p || !q) { E.sayfaKapat?.(); return; } const F = farklar(p, q);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic krs"><button class="geri" data-e="karsgeri">${IK.sol} Geri</button><h2>Karşılaştır</h2><div class="kr-i">${kart(p, 'a', 0)}${kart(q, 'b', 1)}</div>${radar(p, q)}<ul class="kr-f">${F.length ? F.map(x => `<li><span>${x.ad}</span><b class="${x.f > 0 ? 'a' : 'b'}">${esc(kisaAd((x.f > 0 ? p : q).ad))} ${Math.abs(x.f)} önde</b></li>`).join('') : '<li><span>Bütün özellikleri aynı</span></li>'}</ul><p class="dip">Eksenler ${kl(p) ? 'ligdeki kaleciler arasında' : 'ligde'} en düşükten en yükseğe.</p></div>`, 'kars');
  if (ilk) ['.rdr .sa', '.rdr .sb'].forEach(k => canlandir($(k), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460 }));
}
function secim(i) {
  z.yan = i; const sabit = bul(i ? z.a : z.b), su = bul(i ? z.b : z.a), yakin = (a, b) => (b.mevki === sabit.mevki) - (a.mevki === sabit.mevki) || (HAT[b.mevki] === HAT[sabit.mevki]) - (HAT[a.mevki] === HAT[sabit.mevki]) || b.reyting - a.reyting, uy = p => kl(p) === kl(sabit) && p.id !== sabit.id;
  const L1 = K[S.biz].kadro.filter(uy).sort(yakin), L2 = [...OYUNCU.values()].filter(p => p.ki !== S.biz && uy(p) && p.mevki === sabit.mevki).sort((a, b) => b.reyting - a.reyting).slice(0, 30), sat = p => `<button class="ms-o" data-e="karsver:${p.id}" ${p.id === su.id ? 'aria-current="true"' : ''}>${foto(p)}<span><b lang="${dil(p)}">${esc(p.ad)}</b><small>${MEVKI_AD[p.mevki]} · ${p.yas} yaş${biz(p) ? '' : ` · ${esc(K[p.ki].ad)}`}</small></span><strong>${p.reyting}</strong></button>`;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic krs"><button class="geri" data-e="karsver:">${IK.sol} Geri</button><h2>Kiminle?</h2>${L1.length ? `<h3>Kadron</h3><div class="ms-l">${L1.map(sat).join('')}</div>` : ''}<h3>Ligdeki ${esc(MEVKI_AD[sabit.mevki].toLocaleLowerCase('tr-TR'))} oyuncuları <small>en güçlü ${L2.length}</small></h3><div class="ms-l">${L2.map(sat).join('')}</div></div>`, 'kars');
}
E.kars = (id, geri) => { const p = bul(id), q = p && esBul(p); if (!q) return; z = { a: id, b: q.id, geri }; ciz(true); titre(8); tik(700); };
EY.kars = id => E.kars(id, () => EY.oyuncu(id)); EY.karssec = i => { secim(+i); tik(700); }; EY.karsver = id => { if (id) z[z.yan ? 'b' : 'a'] = id; ciz(!!id); }; EY.karsgeri = () => z.geri();
