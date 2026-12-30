

import { cal, tribun, tribunDurum, tribunSimdi, kukreme, ah, islik, duduk, sesAcik, sesDegis, sesDinle, sesHazir, sesKurulu } from '../ses.js?v=115173675145253';

const C = window.C || (window.C = {}), BUYUK = .16;  
const S = () => (window.CB && window.CB.S ? window.CB.S() : null);
const canliMi = () => document.body.dataset.sayfa === 'mac' && document.body.dataset.hal === 'canli';

 
function sar(cizer) {
  if (!cizer || cizer.sesli) return cizer; const asil = cizer.kare, en = { 1: -1, 2: -1 }; let yr = 0, sn = -1; cizer.sesli = true;
  cizer.kare = function (A, ek) {
    const r = asil.apply(this, arguments);
    try {
      if (A && ek && ek.vur) {
        const y = ek.yr, s = ek.sn, d = s - sn; if (y === yr && d > 0 && d < .7 && s > en[y] && sesAcik()) { const ara = (v) => v.sn > sn && v.sn <= s && v.sn > en[y]; for (const v of ek.vur) if (ara(v)) vurus(v); if ((ek.olay || []).some((e) => (e.tur === 'faul' || e.tur === 'ofsayt') && ara(e))) cal('duduk-kisa', { guc: .85 }); }
        if (y !== yr || d > 0 || d < -1) { yr = y; sn = s; } if (s > en[y]) en[y] = s;
      }
    } catch (e) { console.warn('ses', e); } return r;
  };
  return cizer;
}
const yonu = (v) => Math.max(-.6, Math.min(.6, (v.x / 105 - .5) * 1.1));
function vurus(v) { const yon = yonu(v); if (v.sut) cal(v.kafa ? 'kafa' : 'sut', { guc: v.kafa ? 1.1 : .75 + Math.min(.45, v.uz / 60), yon }); else if (v.kafa) cal('kafa', { guc: .7, yon }); else cal('pas', { guc: Math.min(1, .34 + v.uz / 48), yon }); }

 
function olay(o, biz, sessiz) {
  if (!o || !sesAcik()) return; const x = Number(o.xg) || 0, yon = o.x == null ? 0 : yonu(o);
  if (o.tip === 'gol') { cal('file', { guc: biz ? 1 : .7, yon }); kukreme(!!biz); }
  else if (o.tip === 'direk') { cal('direk', { yon }); ah(biz ? 1.1 : .75); }
  else if (o.tip === 'kurtaris') { cal('kurtaris', { yon }); if (x >= BUYUK) ah(biz ? 1 : .6); if (!biz) cal('alkis', { guc: x >= BUYUK ? 1 : .5 }); }
  else if (o.tip === 'penkacti') { if (o.isb) cal('kurtaris', { yon }); ah(biz ? 1.1 : .6); if (!biz) cal('alkis', { guc: 1.2 }); }
  else if (o.tip === 'disari') { if (x >= BUYUK) ah(biz ? .95 : .55); }
  else if (o.tip === 'sut0') cal('kafa', { guc: .7, yon });
  else if (o.tip === 'sari') { if (sessiz) cal('duduk-kisa', { guc: .7 }); else duduk(1); cal('kart', { guc: sessiz ? .45 : .7 }); }  
  else if (o.tip === 'kirmizi') { if (!sessiz) duduk(1); cal('kart', { guc: 1.1 }); islik(biz ? 1.1 : .7); }
  else if (o.tip === 'sakat') { if (!sessiz) duduk(1); }
  else if (o.tip === 'degisiklik') { if (biz) cal('alkis', { guc: .55 }); }
}

 
tribunDurum(() => {
  const s = S(), c = s && s.canli, M = window.CB && window.CB.M; if (!c || c.bitti || !canliMi() || !M || !M.skorAn) return { gergin: 0, tezahurat: false };
  const n = c.dak.length, k = M.skorAn(c, c.t - 1), biz = c.ev === s.biz ? 0 : 1, fark = k[biz] - k[1 - biz], kal = n - 1 - c.t; return { gergin: Math.abs(fark) <= 1 ? Math.max(0, Math.min(1, (13 - kal) / 9)) : 0, tezahurat: fark >= -1 };
});
 
const BOS = 45000; let bosta = false, sonDok = 0, bosZ = 0;
const ZEMIN = { merkez: .06, kadro: .03, lig: .03, transfer: .03, forma: .03 };
function zeminYaz() { const { sayfa, hal } = document.body.dataset; if (sayfa === 'mac' && hal === 'canli') return; tribun(bosta ? 0 : sayfa === 'mac' ? (hal === 'son' ? .1 : .16) : ZEMIN[sayfa] || 0); }
const bosBak = () => { const k = BOS - (performance.now() - sonDok); bosZ = 0; if (k > 0) bosZ = setTimeout(bosBak, k); else { bosta = true; zeminYaz(); } };
const canlandi = () => { sonDok = performance.now(); if (!bosZ) bosZ = setTimeout(bosBak, BOS); if (bosta) { bosta = false; zeminYaz(); } };
for (const k of ['pointerdown', 'keydown', 'wheel', 'touchmove']) document.addEventListener(k, canlandi, { capture: true, passive: true });
new MutationObserver(() => { canlandi(); zeminYaz(); }).observe(document.body, { attributes: true, attributeFilter: ['data-sayfa', 'data-hal'] });

 
const SEC = 'button, a[href], [role="button"], .dokunur, summary';
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest(SEC); if (!b || b.disabled || b.dataset.ses !== undefined || b.classList.contains('c-ses')) return; cal(b.matches('.ana') ? 'onay' : 'dokun'); }, true);

 
const yaz = (b) => { const a = sesAcik(); b.setAttribute('aria-pressed', String(a)); b.setAttribute('aria-label', a ? 'Ses açık. Dokun: kapat' : 'Ses kapalı. Dokun: aç'); b.innerHTML = C.simge ? (a ? C.simge.ses : C.simge.sessiz) : ''; };
function dugme() {
  const u = document.querySelector('header.ust'); if (!u || !u.firstElementChild) return; let b = u.querySelector('.c-ses'); if (canliMi()) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'geri c-ses'; b.addEventListener('click', () => sesDegis()); yaz(b); u.appendChild(b); }
}
document.body.classList.add('c-sesli');
const ust = document.querySelector('header.ust'); if (ust) { new MutationObserver(dugme).observe(ust, { childList: true }); dugme(); }
sesDinle((a) => { document.querySelectorAll('.c-ses').forEach(yaz); document.querySelectorAll('[data-ses][role="switch"]').forEach((b) => b.setAttribute('aria-checked', String(a))); if (a) { canlandi(); zeminYaz(); } });

C.ses = { cal: (ad, guc) => cal(ad, guc), sar, olay, tribun, acik: sesAcik, degis: sesDegis, hazir: sesHazir, kurulu: sesKurulu, hal: tribunSimdi };
