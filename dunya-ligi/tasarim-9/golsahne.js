/* GOL — tek çekim: golcü kameraya koşar, döner, adını ve numarasını gösterir; arkadaşları gelir, tribünde meşaleler yanar, altta gerçek portresiyle yayın bandı açılır.
   Ad, numara, dakika, asist ve skor maç kaydından okunur. YALNIZ GÖRÜNÜŞ: hiçbir sonuç burada üretilmez. WebGL2 yoksa ya da hareket azaltılmışsa eski duran pano çıkar (mac.js). */
import { HAT, K, OYUNCU, S, bizXI, esc } from './motor.js';
import { arma, formaTuval, klMi, macKiti, macRenk, numara } from './gorsel.js';
import { ortam } from './ortam.js';
import { adBoy, dil, foto, sahneKunye, soyad } from './ekran.js';
import { CEKIM, cikis, kar, resim, sahneKur, sinemaVar, yumus } from './sinema.js';
import { isikRengi } from './salon.js';

const G = CEKIM.saha, ORAN = 900 / 780;
let tuval = null, s = null, an = '', ver = null, sahK = null;   /* sahK: saha dokusuna verilen resim (künye satırı onun adresinden okunur) */
function birak() { try { s?.bit(); } catch { /* bağlam kapalı */ } tuval = s = sahK = null; an = ''; }
/* maç açılınca boş anda hazırlanır: gol anında yalnız golcünün sırtı çizilir. Aynı bağlam bütün gollerde kullanılır */
export async function golHazirla(c) {
  if (!sinemaVar()) return false; const k = [S.sezon, c.h, c.ev, c.dep].join(); if (s && an === k) return true; const sah = await resim('gercek-s1/gece-stadi-dortmund.webp'); await document.fonts?.load('900 60px Genis', 'GOL').catch(() => 0);
  if (!s) { tuval = document.createElement('canvas'); tuval.className = 'gl-tv'; tuval.addEventListener('webglcontextlost', () => { if (s) birak(); }); s = sahneKur(tuval); s.doku('saha', sah, false); sahK = sah; }
  const MK = macKiti(c.ev, c.dep), cv = document.createElement('canvas'); [c.ev, c.dep].forEach((ki, i) => s.doku('on' + i, formaTuval(cv, ki, { w: 420, kt: MK[i] }), true));
  const y = document.createElement('canvas'), g = y.getContext('2d'); y.width = 1100; y.height = 330; g.font = '900 400px Genis,Impact,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const o = g.measureText('GOL'), bk = Math.min(1040 / o.width, 270 / o.actualBoundingBoxAscent); g.translate(550, 300); g.scale(bk, bk); const gr = g.createLinearGradient(0, -o.actualBoundingBoxAscent, 0, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#f3f7f8'); gr.addColorStop(1, '#aebfc6'); g.fillStyle = gr; g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 22; g.fillText('GOL', 0, 0); s.doku('yazi', y, true);
  an = k; return true;
}
export const golBirak = birak;

export function golSahnesi(g, c, hiz = 1) {
  const p = OYUNCU.get(g.id); if (!p || !sinemaVar()) return null;
  const yan = g.s, ki = yan ? c.dep : c.ev, biz = ki === S.biz, MK = macKiti(c.ev, c.dep), no = numara(p) || 0, kl = klMi(p), o = ortam(c.h), ren = isikRengi([macRenk(c.ev, c.dep)[yan], K[ki].renk[1]]), son = (biz ? [3.5, 3, 2.5] : [2.5, 2.2, 1.8])[hiz >= 4 ? 2 : hiz >= 2 ? 1 : 0];
  const as = g.asist && !g.kk ? `asist ${esc(soyad(g.asist))}` : g.pen ? 'penaltı' : '', sk = [0, 1].map(i => `<b>${i === yan ? `<s>${g.sk[i] - 1}</s><u>${g.sk[i]}</u>` : g.sk[i]}</b>`);
  const el = document.createElement('div'); el.className = `gol gs3 ${biz ? 'biz' : 'rakip'}`; el.setAttribute('role', 'status'); el.style.setProperty('--tr', '#' + ren.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')); el.style.setProperty('--ac', biz ? '.95s' : '.45s');
  el.innerHTML = `<div class="gol-b"><span class="gl-p">${foto(p)}</span><span class="gl-a"><b class="${adBoy(g.ad)}" lang="${dil(p)}">${esc(g.ad)}</b><em>${c.dak[g.t]}${as ? ` · ${as}` : ''}</em><small>${c.dak[g.t]} · ${esc(K[c.ev].kisa)} ${g.sk[0]}–${g.sk[1]} ${esc(K[c.dep].kisa)}</small></span><span class="gl-s" aria-hidden="true">${arma(c.ev)}${sk[0]}<i>–</i>${sk[1]}${arma(c.dep)}</span></div>`;
  let kr = 0, t0 = 0, bitti = false; document.body.append(el);
  const ciz = t => {
    const W = el.clientWidth, H = el.clientHeight, dik = W < H, od = dik ? 1.26 : .95, bak = Math.min((1169 - G.c[0]) / G.f, (G.b[0] - 12 - G.c[0]) / G.f - .512 / od), D = Math.max(.78 * od / .88, .9 * od * W / (.66 * H)), ks = dik ? 0 : .17, sar = Math.max(0, 1 - t * 2.2) * .012, ileri = 2.9 + t * .12;
    const uf = dik ? .52 : .5, kam = [bak * ileri, -.02, ileri], kay = [bak + Math.sin(t * 47) * sar, (.5 - uf) * H / (od * W) + Math.cos(t * 39) * sar], x = (z, e) => kam[0] + bak * z + e * z / od, don = biz ? yumus(.82, 1.38, t) * Math.PI : 0, gel = biz ? cikis(t / 1.05) : 0, L = [];
    const z = biz ? kar(D * 4.6, D * (1.04 - .04 * yumus(1.2, son, t)), gel) : kar(D * 1.16, D * 1.5, yumus(0, son, t)), kos = biz ? 1 - yumus(.7, 1.25, t) : .45, ad = t * Math.PI * 3.1, arka = biz ? don > Math.PI / 2 : true;
    L.push({ resim: arka ? 'golcu' : 'on' + yan, yer: [x(z, ks + (biz ? (1 - gel) * (dik ? .30 : .22) : 0)) + Math.sin(ad) * .05 * kos, kam[1] + (G.g - 1.0) * z / D * .55 + (dik ? -.01 : -.02) * z - Math.abs(Math.sin(ad)) * .07 * kos, kam[2] + z], en: .78, boy: ORAN, don: (biz ? (arka ? don - Math.PI : don) : .12 * Math.sin(t * 1.5)) + Math.sin(ad) * .12 * kos + (biz ? 0 : -.1), yat: Math.sin(ad) * .05 * kos, isik: biz ? [1.08, 1.06, 1.06] : [.86, .9, .98], arka: biz ? .75 : .35, golge: .9, sal: 1 });
    /* takım arkadaşları: arkadan iki yana koşar, netlik golcüde kalır */
    if (biz) [[-.37, 1.42, .0], [.38, 1.55, .1], [-.16, 2.2, .2], [.20, 2.45, .28]].forEach(([e, m, g_], i) => { const q = cikis((t - .55 - g_) / 1.25), a = t * Math.PI * 2.9 + i * 1.7, zz = kar(D * (m + 3.6), D * m, q), ka = 1 - .75 * q; if (t < .55 + g_) return; L.push({ resim: 'on' + yan, yer: [x(zz, ks + e * (dik ? 1 : .5) * kar(1.5, 1, q)) + Math.sin(a) * .04, kam[1] + (G.g - 1.0) * .55 * zz / D - .03 * zz - Math.abs(Math.sin(a)) * .08 * ka, kam[2] + zz], en: .78, boy: ORAN, don: -e * .9 + Math.sin(a) * .12, yat: Math.sin(a) * .06 * ka, faz: i * 2.1, isik: [.8, .82, .86], arka: .5, golge: .8, sal: yumus(0, .2, t - .55 - g_) }); });
    const yz = 15, yb = cikis((t - (biz ? .16 : .1)) / .34), en = (dik ? (biz ? .9 : .62) : biz ? .42 : .32) * yz / od; L.push({ duz: 1, resim: 'yazi', yer: [x(yz, dik ? 0 : -.25), kam[1] + ((dik ? (biz ? .185 : .2) : .30) - uf) * H / (od * W) * yz, kam[2] + yz], en: en * kar(1.35, 1, yb), boy: .3, isik: biz ? [1, 1, 1] : [.82, .86, .92], sal: Math.min(1, yb * 1.6) });
    s.ciz({ cekim: 'saha', resim: 'saha', kam, odak: od, kay, yat: Math.sin(t * 43) * sar * .6, t, net: z, bul: 3.4, poz: kar(biz ? 2.6 : 1, biz ? 1 : .74, yumus(0, .42, t)), flas: biz ? 9 : 2, tribun: biz ? 1 : .2, mesale: biz ? [...ren, yumus(.1, .8, t)] : [0, 0, 0, 0], yagmur: o?.hava === 'yagmur' ? 1 : 0, sis: o?.hava === 'sis' ? 1 : 0, aksam: o?.an === 'aksam' ? (o.hava === 'acik' ? 1 : .4) : 0 }, L);
  };
  const soz = new Promise((tamam, olmadi) => {
    const bit = () => { if (bitti) return; bitti = true; clearTimeout(sure); tamam(); const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }); el.style.pointerEvents = 'none'; a.onfinish = () => { cancelAnimationFrame(kr); el.remove(); if (window.__gol === ver) window.__gol = null; }; }; /* ~240 ms daha çizer: sahne kararırken donmaz */
    let sure = setTimeout(bit, son * 1000 + 1500); setTimeout(() => el.addEventListener('pointerdown', bit), 150);
    golHazirla(c).then(v => {
      if (!v) throw new Error('gol sahnesi kurulamadı'); if (bitti) return; s.doku('golcu', formaTuval(document.createElement('canvas'), ki, { arka: 1, ad: soyad(p.ad), no, w: 640, dil: dil(p), kt: kl ? MK.kl[yan] : MK[yan], kl }), true); el.prepend(tuval); el.classList.add('hazir'); sahneKunye(el, sahK, 'Gol sahnesi'); t0 = performance.now();
      const don = () => { if (!el.isConnected || !s) return; kr = requestAnimationFrame(don); const t = ver.dur ?? (performance.now() - t0) / 1000; try { ciz(t); } catch (e) { console.warn(e); bit(); } if (t >= son) bit(); }; window.__gol = ver = { el, son, dur: null, bit }; don();
    }).catch(e => { console.warn(e); clearTimeout(sure); bitti = true; el.remove(); olmadi(e); });
  });
  return { el, soz };
}
