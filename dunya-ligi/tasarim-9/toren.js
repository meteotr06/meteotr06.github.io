/* TÖREN — iki sahne: yeni transferin forması gece stadında tanıtılır; sezon sonunda kupa çimin üstünde durur. Aynı kamera motoru (sinema.js), dokununca geçer.
   Kupa kendi özgün tasarımımızdır (arac/kupa.html, yol izleme; dönüşü 24 gerçek açıdan). Ad, sıra ve puan kayıttan okunur. YALNIZ GÖRÜNÜŞ. */
import { K, MEVKI_AD, S, UI, ULKE, esc, siralama, siraNo } from './motor.js';
import * as MO from './motor.js';
import { arma, formaTuval, kit, klMi, macKiti, macRenk, numara } from './gorsel.js';
import { E, adBoy, dil, foto, sahneIzle, soyad, titre } from './ekran.js';
import { CEKIM, cikis, kar, oynat, resim, sinemaVar, yumus } from './sinema.js';
import { isikRengi } from './salon.js';
import { kukreme, tribun } from './ses.js';

const G = CEKIM.saha, BOY = 900 / 780, N = 24, boyaHex = r => '#' + r.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
/* sahnedeki büyük yazı: ışığı alan metal harf */
async function yaziDoku(s, soz, ad = 'yazi') { await document.fonts?.load('900 60px Genis', soz).catch(() => 0); const y = document.createElement('canvas'), g = y.getContext('2d'); y.width = 1600; y.height = 340; g.font = '900 300px Genis,Impact,sans-serif'; g.textAlign = 'center'; const o = g.measureText(soz), k = Math.min(1530 / o.width, 250 / o.actualBoundingBoxAscent); g.translate(800, 170 + o.actualBoundingBoxAscent * k / 2); g.scale(k, k); const gr = g.createLinearGradient(0, -o.actualBoundingBoxAscent, 0, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#f3f7f8'); gr.addColorStop(1, '#aebfc6'); g.fillStyle = gr; g.shadowColor = 'rgba(255,255,255,.5)'; g.shadowBlur = 20; g.fillText(soz, 0, 0); s.doku(ad, y, true); }
const aci = (od) => Math.min((1169 - G.c[0]) / G.f, (G.b[0] - 12 - G.c[0]) / G.f - .512 / od);

/* ---------- yeni transfer: forma karanlıktan döner gelir, adı ve numarasında durur ---------- */
/* 21 Ara WALKOUT (ARASTIRMA-21ARA/walkout-sahne-sureleri.md, pes-fifa-2): FC 26 sırası mevki → ülke → lig/kulüp → kart → sayan reyting.
   Kademe motordaki paket eşikleriyle aynı: altın 75+ üç kesme, gümüş 65-74 tek kesme, bronz doğrudan forma. Kesme 0,62 sn (saniyede 3 ışık çakmasının altında, WCAG 2.3.1).
   Güç bantta sayarak gelir ve TAM değerde durur (sahne bitince ya da 'Geç' ile kapanır; ara sayı kayda yazılmaz). Toplam en çok 3,4 + 1,86 = 5,3 sn (FC 24 ~6 sn beğenildi, FC 25 ~12 sn şikâyet aldı). */
export const walkoutKademe = r => (r >= 75 ? 3 : r >= 65 ? 1 : 0);
export function imzaSahnesi(p, baslik = 'Yeni transfer') {   /* 16 Ara: başlık değişebilir (ilk kurulumda 'Kadronun yıldızı') */
  if (!sinemaVar()) return Promise.resolve(false); const kl = klMi(p), kt = kit(S.biz, kl), ren = isikRengi(K[S.biz].renk), KES = .62, kd = walkoutKademe(Number(p.reyting) || 0), T0 = kd * KES, SON = 3.4 + T0, BAS = Math.max(40, (Number(p.reyting) || 0) - 20);
  const html = `<div class="gol-b"><span class="gl-p">${foto(p)}</span><span class="gl-a"><b class="${adBoy(p.ad)}" lang="${dil(p)}">${esc(p.ad)}</b><em>${MEVKI_AD[p.mevki]} · ${p.yas} yaş</em></span><span class="gl-s tr-g"><b data-r="${p.reyting}">${BAS}</b><small>güç</small></span></div>`;
  return oynat('trn' + (kd ? ' wo' + kd : ''), `${baslik}: ${p.ad}`, html, async (el, s) => {
    sahneIzle(s, el, 'İmza töreni');   /* künye satırı: zemine çizilen fotoğrafın adresinden (ekran.js sahneKunye) */
    el.style.setProperty('--tr', boyaHex(ren)); el.style.setProperty('--ac', (1.15 + T0).toFixed(2) + 's'); el.dataset.kademe = kd; const cv = document.createElement('canvas'); s.doku('saha', await resim('gercek-s1/gece-stadi-dortmund.webp'), false); s.doku('on', formaTuval(cv, S.biz, { w: 640, kt, kl }), true); s.doku('arka', formaTuval(cv, S.biz, { arka: 1, ad: soyad(p.ad), no: numara(p) || '', w: 640, dil: dil(p), kt, kl }), true); await yaziDoku(s, baslik.toLocaleUpperCase('tr-TR'));
    const tr = x => String(x || '').toLocaleUpperCase('tr-TR'), rb = el.querySelector('.gl-s b');
    if (kd) await yaziDoku(s, tr(MEVKI_AD[p.mevki] || p.mevki), 'b0');
    if (kd > 1) { await yaziDoku(s, tr(ULKE[p.ulke] || p.ulke || '—'), 'b1'); await yaziDoku(s, tr(K[S.biz].ad), 'b2');   /* 21 Ara gece: logolar kalktı, üçüncü kesme kulübün adı */ }
    return t0 => {
      if (t0 >= SON) return false;
      if (t0 < T0) { /* kesmeler: karanlık stat, her kesmede kısa ışık, öğe büyüyerek oturur */
        const i = Math.min(kd - 1, Math.floor(t0 / KES)), u = t0 - i * KES, W = el.clientWidth, H = el.clientHeight, dik = W < H, od = dik ? 1.26 : .95, bak = aci(od), uf = dik ? .52 : .5, kam = [bak * 2.9, -.02, 2.9], kay = [bak, (.5 - uf) * H / (od * W)], yz = 15, g = cikis(u / .28), ar = i === 2, en = (ar ? (dik ? .46 : .2) : (dik ? .8 : .42)) * yz / od;
        if (el.dataset.c !== String(i)) { el.dataset.c = i; titre([8]); }
        if (rb) rb.textContent = BAS;
        s.ciz({ cekim: 'saha', resim: 'saha', kam, odak: od, kay, t: t0, net: yz, bul: 3.4, poz: .22 + .05 * i, flas: 1 + 5 * (1 - yumus(0, .2, u)), tribun: .15, mesale: [...ren, .25 + .1 * i] }, [{ duz: 1, resim: 'b' + i, yer: [kam[0] + bak * yz, kam[1] + ((ar ? .42 : .44) - uf) * H / (od * W) * yz, kam[2] + yz], en: en * kar(1.22, 1, g), boy: ar ? 1 : 340 / 1600, sal: yumus(0, .1, u) * (1 - yumus(KES - .14, KES, u)) }]);
        return;
      }
      const t = t0 - T0;
      if (rb) { const v = t < 1.5 ? BAS : t >= 2.3 ? Number(p.reyting) : Math.round(kar(BAS, Number(p.reyting), yumus(1.5, 2.3, t))); if (rb.textContent !== String(v)) rb.textContent = v; }
      if (t > 1.1 && !el.dataset.k) { el.dataset.k = 1; titre([14, 40, 22]); } const W = el.clientWidth, H = el.clientHeight, dik = W < H, od = dik ? 1.26 : .95, bak = aci(od), D = Math.max(.78 * od / .86, .9 * od * W / (.60 * H)), uf = dik ? .52 : .5, ileri = 2.9 + t * .10, kam = [bak * ileri, -.02, ileri], kay = [bak, (.5 - uf) * H / (od * W)], q = cikis(t / 1.5), don = (1 - q) * Math.PI * 3, on = Math.cos(don) < 0, z = D * kar(1.5, 1, q) * (1 - .03 * yumus(1.5, SON - T0, t)), ks = dik ? 0 : .12;
      const L = [{ resim: on ? 'on' : 'arka', yer: [kam[0] + bak * z + ks * z / od, kam[1] - .02 * z + (1 - q) * -.12, kam[2] + z], en: .78, boy: BOY, don: Math.atan(Math.tan(don)) + Math.sin(t * 1.1) * .05 * q, isik: [kar(.25, 1.07, yumus(.1, 1.2, t)), kar(.25, 1.06, yumus(.1, 1.2, t)), kar(.3, 1.06, yumus(.1, 1.2, t))], arka: .8, golge: .8, sal: yumus(0, .2, t) }];
      const yz = 15, yb = cikis((t - .95) / .4), en = (dik ? .84 : .36) * yz / od;   /* 16 Ara: dik ekranda .92 × açılış büyümesi 1,15 = %106 → harfler kenardan taşıyordu; .84 × 1,15 = %97 */ L.push({ duz: 1, resim: 'yazi', yer: [kam[0] + bak * yz + (dik ? 0 : -.28) * yz / od, kam[1] + ((dik ? .16 : .30) - uf) * H / (od * W) * yz, kam[2] + yz], en: en * kar(1.15, 1, yb), boy: 340 / 1600, sal: yb });
      s.ciz({ cekim: 'saha', resim: 'saha', kam, odak: od, kay, t, net: z, bul: 3.4, poz: kar(.12, .95, yumus(.2, 1.4, t)), flas: 1 + 9 * yumus(1.1, 1.4, t), tribun: yumus(1, 1.6, t), mesale: [...ren, .55 * yumus(1.1, 1.9, t)] }, L);
    };
  });
}

/* ---------- sezon sonu: kupa ---------- */
/* 21 Ara (kupa_kalan.py): sezon sonu töreni LİG şampiyonunundur; kupa (sezon sonu eleme) kazananının töreni ayrıdır (fin = final maçı).
   Eskiden kupayı kazanan için hiç tören yoktu; lig törenini kupa sanma riski vardı. */
export function kupaSahnesi(ki = siralama()[0], fin = null) {
  if (!sinemaVar()) return Promise.resolve(false); const biz = ki === S.biz, t0 = S.tablo[ki], bt = S.tablo[S.biz], ren = isikRengi(K[ki].renk), SON = biz ? 6.2 : 4.4;
  const fs = fin && fin.s ? (u => { const a = fin.s.evGol + (u ? u.ev : 0), d = fin.s.depGol + (u ? u.dep : 0); return (fin.ev === ki ? `${a}–${d}` : `${d}–${a}`) + (fin.s.penalti ? ' (pen.)' : u ? ' (uz.)' : ''); })(fin.s.uzatma) : '';
  const html = fin ? `<div class="gol-b tr-k"><span class="gl-p">${arma(ki)}</span><span class="gl-a"><b class="${adBoy(K[ki].ad)}">${esc(K[ki].ad)}</b><em>${S.sezon} kupa şampiyonu${fs ? ' · finalde ' + fs : ''}</em></span><span class="gl-s tr-g"><b>${esc(K[fin.ev === ki ? fin.dep : fin.ev].kisa)}</b><small>finalde yendi</small></span></div>`
    : `<div class="gol-b tr-k"><span class="gl-p">${arma(ki)}</span><span class="gl-a"><b class="${adBoy(K[ki].ad)}">${esc(K[ki].ad)}</b><em>${S.sezon} şampiyonu · ${t0.p} puan</em></span><span class="gl-s tr-g"><b>${biz ? t0.g : siraNo(S.biz)}</b><small>${biz ? 'galibiyet' : `sıran · ${bt.p} puan`}</small></span></div>`;
  return oynat('trn kupa' + (biz ? ' biz' : '') + (fin ? ' kupa2' : ''), `${K[ki].ad} ${fin ? 'kupa şampiyonu' : 'şampiyon'}`, html, async (el, s) => {
    sahneIzle(s, el, 'Kupa töreni');
    el.style.setProperty('--tr', boyaHex(ren)); el.style.setProperty('--ac', biz ? '1.5s' : '.9s'); const cv = document.createElement('canvas'), [sah, kp] = await Promise.all([resim('gercek-s1/gece-stadi-dortmund.webp'), resim('gercek/kupa/kupa-24.webp')]); s.doku('saha', sah, false); const kw = kp.width / 6, kh = kp.height / 4, z_ = document.createElement('canvas'); z_.width = kw; z_.height = kh; const zg = z_.getContext('2d'); for (let i = 0; i < N; i++) { zg.clearRect(0, 0, kw, kh); zg.drawImage(kp, (i % 6) * kw, Math.floor(i / 6) * kh, kw, kh, 0, 0, kw, kh); s.doku('k' + i, z_, true); }
    s.doku('on', formaTuval(cv, ki, { w: 420, kt: kit(ki) }), true); await yaziDoku(s, fin ? 'KUPA' : 'ŞAMPİYON'); const kn = document.createElement('canvas'); kn.width = 32; kn.height = 48; const kg = kn.getContext('2d'); kg.fillStyle = '#fff'; kg.fillRect(3, 3, 26, 42); s.doku('kon', kn, true);
    const R = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, KN = biz ? Array.from({ length: 110 }, (_, i) => ({ e: R(i) * 2 - 1, z: 1.1 + 5.5 * R(i + 400), h: R(i + 800), v: .42 + .4 * R(i + 90), f: R(i + 33) * 6.3, r: i % 3 ? ren.map(v => v * 1.15) : i % 2 ? [1.1, 1.1, 1.1] : [1.15, .86, .34] })) : [];
    if (biz) { kukreme(true); titre([40, 60, 90, 60, 120]); } tribun(biz ? 1 : .4);
    let ust = 0, uh = 0; const bant = el.querySelector('.gol-b'); /* kaide bandın hemen üstünde durur */
    return t => {
      if (t >= SON) return false; const W = el.clientWidth, H = el.clientHeight, dik = W < H, od = dik ? 1.26 : .95, bak = aci(od), q = cikis(t / 2.2); if (uh !== H) { uh = H; ust = bant.offsetTop; } const D = Math.max(.66 * od / (dik ? .74 : .3), dik ? .8 * od * W / (ust - 16 - .30 * H) : .80 * od * W / (.50 * H)) * kar(1.9, 1, q) * (1 - .035 * yumus(2, SON, t)), ileri = 2.9, kam = [bak * ileri, kar(.10, .42, q), ileri], F = od * W, uf = (ust - 16 - (G.g - .42) / (Math.max(.66 * od / (dik ? .74 : .3), dik ? .8 * od * W / (ust - 16 - .30 * H) : .80 * od * W / (.50 * H)) * .97) * F) / H, kay = [bak, (.5 - uf) * H / F], kx = kam[0] + bak * D + (dik ? 0 : .13) * D / od, L = [];
      /* kupa çimde durur; iki komşu açı arasında geçerek pürüzsüz döner */
      const a = (N - 1) * (.5 - .5 * Math.cos(Math.PI * Math.min(1, t / (SON - .4)))), i = Math.min(N - 2, Math.floor(a)), f = a - i, yer = [kx, G.g - .8 / 2 + .012, kam[2] + D], isk = [1.04, 1.04, 1.04]; L.push({ duz: 1, resim: 'k' + i, yer, en: .667, boy: 1.2, isik: isk, golge: .95, sal: yumus(0, .25, t) }, { duz: 1, resim: 'k' + (i + 1), yer: [yer[0], yer[1], yer[2] - .0005], en: .667, boy: 1.2, isik: isk, sal: yumus(0, .25, t) * f });
      /* şampiyonun formaları arkada, omuz omuza */
      [-2.5, -1.5, -.5, .5, 1.5, 2.5].forEach((n, j) => { const g = cikis((t - .5 - Math.abs(n) * .12) / .9), z = D + kar(dik ? 5.2 : 7.5, dik ? 2.2 : 4.6, g) + .1 * Math.abs(n), zp = Math.sin(t * 5.2 + j * 1.9) * (biz ? .055 : .008) * g; L.push({ resim: 'on', yer: [kam[0] + bak * z + (dik ? 0 : .13) * z / od + n * .72, G.g - 1.02 - Math.abs(zp), kam[2] + z], en: .8, boy: BOY, yat: zp * .7, don: -n * .08, faz: j, isik: biz ? [.78, .8, .84] : [.5, .53, .6], arka: .6, golge: .85, sal: Math.min(1, g * 1.8) }); });
      for (const k of KN) { const y = -1.5 + ((k.h + t * k.v * .33) % 1) * 2.5, u = t * 3 + k.f; if (t < .5) break; L.push({ resim: 'kon', yer: [kam[0] + bak * k.z + k.e * k.z * .62 / od + Math.sin(u * .7) * .06, kam[1] + y * Math.max(.55, k.z * .32), kam[2] + k.z], en: .022, boy: 1.5, don: Math.sin(u) * 1.45, yat: u * .6, isik: k.r, sal: yumus(.5, 1.1, t) }); }
      const yz = 15, yb = cikis((t - .7) / .45), en = (dik ? .80 : .33) * yz / od;   /* 21 Ara: .92 × açılış 1,2 = %110 taşıyordu (imza başlığıyla aynı kusur); .80 × 1,2 = %96 */ L.push({ duz: 1, resim: 'yazi', yer: [kam[0] + bak * yz + (dik ? 0 : -.31) * yz / od, kam[1] + ((dik ? .155 : .30) - uf) * H / (od * W) * yz, kam[2] + yz], en: en * kar(1.2, 1, yb), boy: 340 / 1600, isik: biz ? [1, 1, 1] : [.85, .88, .94], sal: yb });
      s.ciz({ cekim: 'saha', resim: 'saha', kam, odak: od, kay, t, net: D, bul: 3.2, poz: kar(biz ? 2.4 : .3, biz ? 1 : .82, yumus(0, .7, t)), flas: biz ? 10 : 2, tribun: biz ? 1 : .4, mesale: [...ren, (biz ? 1 : .35) * yumus(.2, 1, t)] }, L);
    };
  });
}
E.imzaToren = imzaSahnesi; E.kupaToren = async () => { await kupaSahnesi(); const g = MO.kupaGorunum?.(); if (g?.bitti && g.sampiyon != null) { const f = g.turlar[g.turlar.length - 1]?.maclar?.[0]; await kupaSahnesi(g.sampiyon, f || { ev: g.sampiyon, dep: g.sampiyon, s: null }); } };
