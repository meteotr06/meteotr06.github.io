/* MAÇ ÖNÜ — tünelden sahaya çıkış, eşleşme kartı, ilk 11'in hat hat dizilmesi. Adlar, numaralar, formalar, sıra ve puan kayıttan; hiçbir şey üretilmez. Dokununca geçer, maç saati bu sırada durur. */
import { HAT, K, S, bizXI, aiXI, esc, siraNo } from './motor.js';
import * as M from './motor.js';
import { arma, formaTuval, formaUrl, macKiti, numara } from './gorsel.js';
import { ortam } from './ortam.js';
import { $, E, EY, bildir, dil, sahneIzle, soyad } from './ekran.js';
import { tribun, tik } from './ses.js';
import { CEKIM, cikis, kar, oynat, resim, sinemaVar, yumus } from './sinema.js';

const YER = 'dl7-macgiris', SEC = { onemli: ['Önemli maçta tam', 'İlk maçında, rakiplik ve sezon sonu maçlarında tam sahne; ötekilerde kısa'], tam: ['Her maçta tam', 'Tünel, eşleşme kartı ve ilk 11, yaklaşık 12 saniye'], yok: ['Kapalı', 'Maç hemen başlar'] };
const zorla = new URLSearchParams(location.search).get('macgiris'); /* yalnız ölçüm: ?macgiris=tam */
export const secim = () => { if (zorla) return zorla; if (navigator.webdriver) return 'yok'; /* kendi kendine koşan sınamalar maça doğrudan girer; sahnenin ayrı sınaması var: olcum/macgiris.py */ try { const k = localStorage.getItem(YER); return SEC[k] ? k : 'onemli'; } catch { return 'onemli'; } };
E.macGirisSec = () => `<h3>Maç girişi</h3>${Object.entries(SEC).map(([k, [ad, y]]) => `<button class="ak-s" data-e="girisver:${k}" aria-pressed="${k === secim()}"><span><b>${ad}</b><small>${y}</small></span>${E.tamamIk || ''}</button>`).join('')}`;
EY.girisver = (k, b) => { try { localStorage.setItem(YER, k); } catch { bildir('Seçim saklanamadı', 'Bu cihazda yer kalmamış.'); } b.parentElement.querySelectorAll('[data-e^="girisver:"]').forEach(x => x.setAttribute('aria-pressed', x === b)); tik(620); };

const HATLAR = [['HUC', 'Hücum'], ['OS', 'Orta saha'], ['DEF', 'Savunma'], ['KL', 'Kaleci']];
/* sahnenin planı: hangi bölüm kaçıncı saniyede */
export function plan(tur) { const tun = tur === 'kart' ? 0 : 2.9, kart = tun ? tun + .1 : .25, dizi = kart + 2.95, hat = 1.12, tablo = dizi + 4 * hat; return { tun, kart, dizi, hat, tablo, son: tur === 'tam' ? tablo + 1.75 : dizi + .1, tur }; }
export function tur(c = S.canli) { const s = secim(); if (s === 'yok' || !c) return null; if (['tam', 'orta', 'kart'].includes(s)) return s; const o = M.onem ? M.onem(c, -1) : null; return !S.sonMac || o?.duzey === 2 ? 'tam' : 'orta'; }

const ekAd = (ki, c) => (S.tablo[ki]?.o ? `${siraNo(ki)}. sıra, ${S.tablo[ki].p} puan` : '');
function kartHtml(c, o) {
  const MK = macKiti(c.ev, c.dep), n = M.onem ? M.onem(c, -1)?.neden || (c.h === 1 ? 'sezonun ilk maçı' : '') : '', yan = (ki, i) => `<div class="sn-y ${i ? 'sag' : 'sol'}"><span class="sn-k" style="background-image:url(${formaUrl(ki, { kt: MK[i], w: 540 })})"></span>${arma(ki)}</div>`, ad = ki => { const a = K[ki].ad; return `<b class="${a.length > 14 ? 'uz' : ''}">${esc(a)}</b><small>${ekAd(ki, c)}</small>`; };
  return `<div class="sn-kart"><p class="sn-ust">${c.kupa ? 'Kupa · ' + (c.kupa.tur || c.kupa) : c.h + '. hafta'}${o ? ` · ${o.gun}, ${o.saat}` : ''}</p><div class="sn-iki">${yan(c.ev, 0)}${yan(c.dep, 1)}</div><div class="sn-adlar"><span>${ad(c.ev)}</span><span>${ad(c.dep)}</span></div>${n && !/^(skor|fark)/.test(n) ? `<p class="sn-n">${esc(n[0].toLocaleUpperCase('tr-TR') + n.slice(1))}</p>` : ''}</div>`;
}

export function macGirisi(c = S.canli, t_ = tur(c)) {
  if (!t_ || !sinemaVar()) return Promise.resolve(false); const P = plan(t_), o = ortam(c.h), xi = bizXI().filter(q => q.p), rk = c.ev === S.biz ? c.dep : c.ev, MK = macKiti(c.ev, c.dep), yan = c.ev === S.biz ? 0 : 1, hat = h => xi.filter(q => HAT[q.slot] === h).sort((a, b) => a.x - b.x);
  const html = `${kartHtml(c, o)}<div class="sn-hat" aria-hidden="true"><b></b><small></small></div>${t_ === 'tam' ? `<div class="sn-ad">${xi.map((q, i) => `<span data-i="${i}" lang="${dil(q.p)}">${esc(soyad(q.p.ad))}</span>`).join('')}</div>` : ''}`;
  return oynat('sn-' + t_, `${K[c.ev].ad} – ${K[c.dep].ad} maçı başlıyor`, html, async (el, s) => {
    sahneIzle(s, el, { tunel: 'Maç girişi · tünel', saha: 'Maç girişi · saha' });   /* künye satırı: o karede zemine çizilen fotoğrafın adresinden (ekran.js sahneKunye) */
    const dik = s.oran < 1, ek = o && !(o.an === 'gece' && o.hava === 'acik') ? `-${o.an}-${o.hava}` : '', T = CEKIM[dik ? 'dik' : 'genis'], G = CEKIM.saha, [tun, sah] = await Promise.all([P.tun ? resim(`gercek/mekan/stadium-${dik ? 'mobile' : 'desktop'}${ek}.webp`) : null, resim('gercek/gece-stadi.webp')]);
    if (tun) s.doku('tunel', tun, false); s.doku('saha', sah, false); const cv = document.createElement('canvas'), F = (ad, ki, q, kt) => { const kl = q.slot === 'KL'; s.doku(ad, formaTuval(cv, ki, { arka: 1, ad: soyad(q.p.ad), no: numara(q.p) || 0, w: 360, dil: dil(q.p), kt: kl ? MK.kl[kt] : MK[kt], kl }), true); };
    xi.forEach((q, i) => F('b' + i, S.biz, q, yan)); const kar6 = tun ? aiXI(rk).filter(q => q.p).slice(0, 3) : []; kar6.forEach((q, i) => F('r' + i, rk, q, 1 - yan));
    const hava = { yagmur: o?.hava === 'yagmur' ? 1 : 0, sis: o?.hava === 'sis' ? 1 : 0, aksam: o?.an === 'aksam' ? (o.hava === 'acik' ? 1 : .4) : 0 }, boy = cv.height / cv.width, $k = $('.sn-kart', el), $h = $('.sn-hat', el), adlar = [...el.querySelectorAll('.sn-ad span')]; let evre = '';
    const evreYaz = e => { if (e === evre) return; evre = e; const [ad, ...y] = e.split('|'); $h.classList.remove('gor'); if (ad) { $('b', $h).textContent = ad; $('small', $h).textContent = y.join('|'); void $h.offsetWidth; $h.classList.add('gor'); } };
    /* tünel: omuz kamerası, saniyede iki adım; oyuncular önümüzde ışığa yürür */
    const tunel = t => {
      const e = Math.pow(yumus(-.5, P.tun + .35, t), 1.3), W = el.clientWidth, H = el.clientHeight, q = Math.max(W / T.b[0], H / T.b[1]), ad = Math.sin(t * Math.PI * 1.9), cik = T.a === 2 ? 6.2 : 6.9, kam = [ad * .022, -Math.abs(ad) * .028, kar(-.12, 2.75, e)], kx = (T.b[0] / 2 - T.c[0]) / T.f, ky = kar((T.b[1] / 2 - T.c[1]) / T.f, dik ? -.16 : -.07, e), v = { cekim: dik ? 'dik' : 'genis', resim: 'tunel', kam, odak: T.f * q / W * kar(1.02, 1.3, e), kay: [kx, ky], yat: ad * .0035, t, net: kar(3.2, 14, yumus(.2, 1.7, t)), bul: 3, poz: kar(.35, 1, yumus(0, .5, t)) * kar(1, 2.6, yumus(P.tun - .42, P.tun, t)), cikis: yumus(.5, P.tun, t), ...hava }, L = [];
      const oy = (ad_, yan_, i) => { const z = 2.25 + i * 1.02 + t * (.86 + .3 * t), a = Math.sin(t * Math.PI * 1.9 + i * 1.3 + yan_), dis = yumus(cik - .8, cik + .5, z); L.push({ resim: ad_, yer: [yan_ * (dik ? .46 : .78) + a * .02, T.g - 1.04 - Math.abs(a) * .04, z], en: .74, boy, yat: a * .035, don: a * .10, faz: i * 1.7 + yan_, isik: [kar(.30, 1.05, dis), kar(.27, 1.05, dis), kar(.25, 1.1, dis)], arka: kar(1.15, .4, dis), golge: .9, sal: 1 }); };
      const ben = [10, 7, 4].map(n => Math.min(n, xi.length - 1)); ben.forEach((n, i) => oy('b' + n, yan ? 1 : -1, i)); kar6.forEach((_, i) => oy('r' + (2 - i), yan ? -1 : 1, i)); return [v, L];
    };
    /* görüş açısı fotoğrafın sağ kenarını aşmaz: aynalanan yer görünmesin */
    const D0 = dik ? 1.26 : .95, bak = Math.min((1169 - G.c[0]) / G.f, (G.b[0] - 12 - G.c[0]) / G.f - .512 / D0), Z0 = () => Math.max(5, 2.57 * D0 * el.clientWidth / (.55 * el.clientHeight)), HW = () => Math.min(9, (.5 / D0 * (Z0() + 1.9) - .55) / .74), uzakl = n => Math.max(2.35, D0 * Math.max(1.5, (n - 1) * .86 + .98) / .95, .9 * D0 * el.clientWidth / (.36 * el.clientHeight));
    const netl = t => { const k = (t - P.dizi) / P.hat, a = Math.max(0, Math.min(3, Math.floor(k))), D = i => uzakl(hat(HATLAR[Math.min(3, Math.max(0, i))][0]).length); return kar(D(a - 1), D(a), yumus(0, .4, k - a)); };
    const saha = t => {
      const u = t - P.tun, tabl = t_ === 'tam' ? yumus(P.tablo - .5, P.tablo + 1.1, t) : 0, H = el.clientHeight, W = el.clientWidth, od = D0 * kar(1, 1.06, yumus(0, 9, u)), ileri = 2.9 + u * .30 + .5 * yumus(0, 2.2, u), kam = [bak * ileri, -.05 * Math.sin(u * .9) - tabl * 2.1, ileri], uf = kar(dik ? .52 : .56, dik ? .33 : .34, tabl), ky = (.5 - uf) * H / (od * W);
      return [{ cekim: 'saha', resim: 'saha', kam, odak: od, kay: [bak + .012 * Math.sin(u * .5), ky], yat: Math.sin(u * .7) * .004, t, net: t_ === 'tam' && t > P.dizi - .4 ? kar(netl(t), 7, tabl) : 9, bul: kar(1.6, 3.2, yumus(P.dizi - .4, P.dizi + .4, t)) * (1 - tabl * .75), poz: P.tun ? kar(2.5, 1, yumus(0, .7, u)) : yumus(0, .5, t), flas: 1, tribun: .5, ...hava }, dizi(t, kam, od, uf), kam, od, tabl];
    };
    function dizi(t, kam, od) {
      if (t_ !== 'tam' || t < P.dizi - .1) return []; const L = [];
      HATLAR.forEach(([h], k) => { const Q = hat(h), n = Q.length, t0 = P.dizi + k * P.hat, g = cikis((t - t0) / .62), c_ = yumus(P.hat - .12, P.hat + .75, t - t0); if (t < t0) return;
        Q.forEach((q, i) => { const ix = xi.indexOf(q), D = uzakl(n), x1 = (i - (n - 1) / 2) * .86, gec = cikis((t - t0 - i * .05) / .62), z1 = kar(.32, D, gec), zx = Z0() + (92 - q.y) / 80 * 8.6, xs = kar(x1 * (1.5 - .5 * gec), (q.x - 50) / 50 * HW(), c_), z = kar(z1, zx, c_), yur = Math.sin(t * 7 + i * 1.4), h_ = (1 - gec) + (c_ > 0 && c_ < 1 ? .8 : 0);
          L.push({ i: ix, hat: h, gec, c_, resim: 'b' + ix, yer: [kam[0] + bak * z + xs, G.g - 1.02 - Math.abs(yur) * .05 * h_ + (1 - gec) * .12, kam[2] + z], en: kar(.78, 1.02, c_), boy, yat: yur * .03 * h_, don: (1 - gec) * (i % 2 ? .5 : -.5) + Math.sin(t * 1.3 + ix) * .05, faz: ix * .9, isik: hava.aksam > .5 ? [1.08, 1.0, .96] : [1.02, 1.04, 1.08], arka: .55, golge: .95, sal: Math.min(1, gec * 2.2) }); }); });
      return L;
    }
    tribun(.2);
    return t => {
      if (t >= P.son) return false; const tn = t < P.tun; el.classList.toggle('kart', t >= P.kart && t < P.dizi - .28); if (!tn && !el.dataset.dis) { el.dataset.dis = 1; tribun(.8); }
      if (tn) { const [v, L] = tunel(t); s.ciz(v, L); return; }
      const [v, L, , , tabl] = saha(t); s.ciz(v, L); if (t_ !== 'tam') return; const k = Math.floor((t - P.dizi) / P.hat);
      evreYaz(t < P.dizi ? '' : t >= P.tablo - .12 ? `${K[S.biz].ad}|${S.takt.diz}` : `${HATLAR[Math.min(3, k)][1]}|`);
      for (const e of L) { const a = adlar[e.i], [x, y, b] = s.izdus(v, [e.yer[0], e.yer[1] + e.en * boy * .5, e.yer[2]]), gor = e.c_ > .02 ? 1 - yumus(0, .25, e.c_) : yumus(.55, .95, e.gec); a.style.opacity = gor.toFixed(2); a.style.transform = `translate(${x.toFixed(1)}px,${(y + 4).toFixed(1)}px) translateX(-50%)`; if (!a.style.maxWidth) a.style.maxWidth = Math.max(64, b * .9) + 'px'; }
    };
  }).then(() => true);
}
E.macGirisi = macGirisi;
