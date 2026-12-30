

import '../kayit-kapisi9.js?v=210180800431376';
import './ayarlar.js?v=210180800431376';  
import * as M from '../motor.js?v=210180800431376';
import { LOGO_PAKET, armaUrl, formaUrl, formaVar, formaHazirla, armaHazirla, numara } from '../gorsel.js?v=210180800431376';
import { macGoster } from './mac-c.js?v=210180800431376';
import './ses-bagla.js?v=210180800431376';
import './hareket.js?v=210180800431376';
import { transferGoster } from './transfer.js?v=210180800431376';
import { para as paraYaz, paraSayi, metin as yazi, mektup, takimHal, sonMaclar, ek } from './dil.js?v=210180800431376';  
import { DISK, YAYIN } from '../yayin.js?v=210180800431376';
import { kur as kariyerKur } from './kariyer-c.js?v=210180800431376';
import { formaGoster, haritaVar, ISKELET as FORMA_ISKELET } from './forma-c.js?v=210180800431376';
import { kur as kulupIciKur } from './kulup-ici.js?v=210180800431376';
import '../disk-yedek.js?v=210180800431376';  

const C = window.C;
const K = M.K;
Object.assign(C, { paraYaz, paraSayi, yazi, takimHal, sonMaclar, ek });
kulupIciKur(M);
const tr1 = (x) => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });


const FK = YAYIN ? {} : await fetch('foto-kes.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
 
 
const YUZ_HIZA = {};   const yuzHizaGeldi = YAYIN ? Promise.resolve() : fetch('yuz-hiza.json').then((r) => (r.ok ? r.json() : {})).then((v) => { Object.assign(YUZ_HIZA, v); }).catch(() => {});
C.yuzHizaBekle = () => Promise.race([yuzHizaGeldi, new Promise((r) => setTimeout(r, 1200))]);
const YUZ_YUV = new Set(FK.yuvarlak || []), YUZ_BOZUK = new Set(FK.bozuk || []), YUZ_ORTA = FK.orta || {};
C.yuz = (p, sinif = '') => {
  if (YAYIN) { const u = p && LOGO_PAKET && LOGO_PAKET.foto(p.id); if (!u) return ''; const h = /yuz-saha/.test(sinif) && LOGO_PAKET.hiza(p.id); return `<span class="yuz${sinif ? ' ' + sinif : ''}" aria-hidden="true"><img src="${u}" alt="" decoding="async" loading="lazy"${h ? ` style="--yb:${h[0]};--yx:${h[1]};--yy:${h[2]}"` : ''}></span>`; }  
  if (!p || !M.DEKUPE.has(p.id) || (YUZ_BOZUK.has(p.id) && (!YUZ_YUV.has(p.id) || /yuz-(gol|vit)/.test(sinif)))) return ''; const d = YUZ_ORTA[p.id], hz = /yuz-saha/.test(sinif) && YUZ_HIZA[p.id];
  return `<span class="yuz${sinif ? ' ' + sinif : ''}" aria-hidden="true"><img src="${C.kacis(M.fotoUrl(p))}" alt="" decoding="async" loading="lazy"${hz ? ` style="--yb:${hz[0]};--yx:${hz[1]};--yy:${hz[2]}"` : d ? ` style="--kay:${(d / 2).toFixed(1)}%"` : ''}></span>`;
};
 
 
C.vitrin = (L) => `<div class="vitrin">${L.map(({ p, ki, ust, alt }) => `<${ust.dugme ? `button type="button" data-oy="${C.kacis(p.id)}"` : 'div'} class="vit">${C.yuz(p, 'yuz-vit') || `<span class="yuz yuz-vit vit-forma"><img src="${C.formaUrl(ki, p.mevki === 'KL' ? 'kl' : undefined)}" alt=""></span>`}<img class="vit-arma" src="${C.arma(ki)}" alt=""><b class="vit-ad">${C.kacis(C.soyad(p.ad))}</b><span class="vit-ust">${ust.yazi}</span><span class="vit-alt e13">${alt}</span></${ust.dugme ? 'button' : 'div'}>`).join('')}</div>`;
C.yuzNo = (p, yedek, no = p.numara, sinif = '') => { const y = C.yuz(p, sinif); return y ? `<span class="yuz-ar">${y}${no ? `<b class="yuz-no">${no}</b>` : ''}</span>` : yedek; };
const acilisYaz = (t) => { const e = document.getElementById('c-acilis-yazi'); if (e) e.textContent = t; };

 
M.setS(M.yukle() || M.yeniOyun());
if (!M.S.takim) { M.S.takim = { ad: 'Dünya XI', kisa: 'DXI', renk: ['#0B6E5B', '#F2C14E'] }; M.kaydet(); }
M.S.takim.forma ??= 9; for (const x of ['nakis', 'sekil', 'desen7', 'sembol', 'armaS', 'koyu', 'buyuk']) delete M.S.takim[x];
Object.assign(K[M.S.biz], M.S.takim, { renk: [...M.S.takim.renk] });

 
Object.assign(M.UI, {
  odaAc: (oda) => C.git(oda === 'mac' ? 'mac.html?hal=canli' : 'merkez.html'),
  adim: (yeni) => C.macAdim && C.macAdim(yeni),
  gol: (g, c) => C.macGol && C.macGol(g, c),
  bitti: () => C.macBitti && C.macBitti(),
  hafta: () => C.git('merkez.html'),
  kayitHatasi: () => C.bildir('Kayıt yapılamadı', 'Bu cihazda yer kalmamış olabilir. Oyun sürüyor; kayıt her adımda yeniden denenir.', 6000),
});

 


const acikArma = new Map();
C.armaUrl = (ki) => { const u = armaUrl(ki); return acikArma.get(u) || u; };
const armaAc = (u) => new Promise((coz) => {
  const im = new Image(); im.onerror = () => coz(); im.onload = () => {
    const w = im.naturalWidth, h = im.naturalHeight, z = document.createElement('canvas'), q = z.getContext('2d', { willReadFrequently: true }); z.width = w; z.height = h; q.drawImage(im, 0, 0);
    const v = q.getImageData(0, 0, w, h), d = v.data, L = (x) => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; let n = 0, kayip = 0, renk = 0, kir = 0, gizli = 0;
     
    for (let i = 3; i < d.length; i += 4) if (d[i] && d[i] < 28) { d[i] = 0; kir++; } if (kir) q.putImageData(v, 0, 0);
    for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 128) continue; n++; renk += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); const l = .2126 * L(d[i]) + .7152 * L(d[i + 1]) + .0722 * L(d[i + 2]); if (l < .059) kayip++; if (l < .024) gizli++; }
     
    if (!n || (kayip / n < .62 && gizli / n < .33)) { if (kir < w * h * .02) return coz(); }
    else if (kayip / n > .95 && renk / n < 25) { for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; } q.putImageData(v, 0, 0); }
    else { const im = document.createElement('canvas'); im.width = w; im.height = h; im.getContext('2d').drawImage(z, 0, 0); const s = document.createElement('canvas'), g = s.getContext('2d'), k = document.createElement('canvas'), p = k.getContext('2d'), r = Math.max(1.5, w * .018); s.width = k.width = w; s.height = k.height = h; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#E9EEF3'; g.fillRect(0, 0, w, h); const o = 1 - 2 * r / Math.min(w, h), x = w * (1 - o) / 2, y = h * (1 - o) / 2; for (let a = 0; a < 16; a++) p.drawImage(s, x + r * Math.cos(a * Math.PI / 8), y + r * Math.sin(a * Math.PI / 8), w * o, h * o); p.drawImage(im, x, y, w * o, h * o); q.clearRect(0, 0, w, h); q.drawImage(k, 0, 0); }
    const yeni = z.toDataURL('image/png'); acikArma.set(u, yeni); document.querySelectorAll('img').forEach((e) => { if (e.getAttribute('src') === u) e.src = yeni; }); coz();
  }; im.src = u;
});
const kare = () => new Promise((r) => { if (document.hidden) setTimeout(r, 0); else requestAnimationFrame(() => setTimeout(r, 0)); });
C.armaHazirla = async (i) => { await kare(); await armaHazirla(i); };
const armalariAc = async () => { for (let i = 0; i < K.length; i++) { await C.armaHazirla(i); const u = armaUrl(i); if (!acikArma.has(u)) await armaAc(u); } };
C.armalariAc = armalariAc;
 
const BOS = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', fzB = new Map(); let fzNo = 0, fzSira = Promise.resolve();
const fzYaz = (yer, url) => { for (const e of document.querySelectorAll('img[src$="' + yer + '"], [data-forma$="' + yer + '"], [style*="' + yer + '"]')) {
  if (e.getAttribute('src')?.endsWith(yer)) e.src = url;
  const st = e.getAttribute('style'); if (st && st.includes(yer)) e.setAttribute('style', st.split(BOS + yer).join(url));
  if (e.dataset.forma?.endsWith(yer)) { e.dataset.forma = url; const k = e.parentElement; if (k) C.kimlikleriBoya(k); } } };
const gecForma = (ki, o) => {
  const var_ = formaVar(ki, o); if (var_) return var_;
  const an = ki + '|' + JSON.stringify(o); let k = fzB.get(an);
  if (!k) { const yer = '#fz' + (++fzNo) + 'z'; k = { yer }; fzB.set(an, k);
    k.is = fzSira = fzSira.then(() => formaHazirla(ki, o)).then((url) => { fzB.delete(an); fzOldu.set(yer, url); fzYaz(yer, url); requestAnimationFrame(() => fzYaz(yer, url)); return url; }).catch((h) => { console.warn(h); fzB.delete(an); const u = formaUrl(ki, o); fzYaz(yer, u); return u; });
    fzBekle[yer] = k.is; }
  return BOS + k.yer;
};
const fzBekle = {}, fzOldu = new Map(), renk0 = C.formaRengi, FZ = '[src*="#fz"], [data-forma*="#fz"], [style*="#fz"]';
new MutationObserver((L) => { if (!fzOldu.size) return; const yerler = new Set(); for (const m of L) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue;
  for (const e of [...(n.matches(FZ) ? [n] : []), ...n.querySelectorAll(FZ)]) for (const x of (e.outerHTML.slice(0, 4000).match(/#fz\d+z/g) || [])) yerler.add(x); }
  for (const y of yerler) if (fzOldu.has(y)) fzYaz(y, fzOldu.get(y)); }).observe(document.body, { childList: true, subtree: true });
C.formaRengi = (url) => { const m = /#fz\d+z$/.exec(url); return m && fzBekle[m[0]] ? fzBekle[m[0]].then((u) => renk0(u)) : renk0(url); };
C.gecForma = gecForma;
C.formaUrl = (ki, tur) => gecForma(ki, { kl: tur === 'kl', w: 120 });  
C.formaSirt = (ki, tur) => gecForma(ki, { kl: tur === 'kl', arka: true, w: 150 });  



const PAY_AD = { kond: 'yorgunluk', kes: 'maç ritmi', moral: 'moral', form: 'form', ek: 'prim ve konuşma', yer: 'yerinde oynamayanlar' };
const gucDokumu = (xi) => {
  const T = { kond: 0, kes: 0, moral: 0, form: 0, ek: 0, yer: 0 }; let b = 0, h = 0;
  xi.forEach((s) => { if (!s.p) return; const d = M.dokum(s.p); b += d.taban; h += d.ham * s.k; T.yer += d.taban * (s.k - 1); for (const a of ['kond', 'kes', 'moral', 'form', 'ek']) T[a] += d[a] * s.k; });
  const on = (x) => Math.round(Number((x / 11).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false })) * 10), L = Object.entries(T).map(([a, x]) => { const q = x / 11 * 10, t = Math.floor(q + 1e-9); return { a, t, k: q - t }; });
  let fark = on(h) - on(b) - L.reduce((n, x) => n + x.t, 0); const S = L.slice().sort((x, y) => y.k - x.k);
  for (let i = 0; fark > 0; i = (i + 1) % S.length, fark--) S[i].t++; for (let i = S.length - 1; fark < 0; i = (i - 1 + S.length) % S.length, fark++) S[i].t--;
  const son = L.filter((x) => x.t).sort((x, y) => Math.abs(y.t) - Math.abs(x.t)).map((x) => ({ kod: x.a, ad: PAY_AD[x.a], v: x.t / 10, yazi: `${PAY_AD[x.a]} ${x.t > 0 ? '+' : '−'}${tr1(Math.abs(x.t) / 10)}` })), bas = son.slice(0, 2), art = Math.round(son.slice(2).reduce((n, x) => n + x.v * 10, 0)) / 10;
   
  const kisa = son.length < 4 ? son.map((x) => x.yazi) : [...bas.map((x) => x.yazi), ...(art ? [`diğer ${art > 0 ? '+' : '−'}${tr1(Math.abs(art))}`] : [])];
  return { normal: on(b) / 10, bugun: on(h) / 10, pay: son, kisa };
};

 
const xiOf = (ki) => (ki === M.S.biz ? M.bizXI() : M.aiXI(ki));
const gucOf = (ki) => M.guc(xiOf(ki), M.anlikHam);  
const tarih = (h) => {
  const d = M.macTarihi(h); if (!d || Number.isNaN(d.getTime())) return null;
  return { tam: d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }), gun: d.toLocaleDateString('tr-TR', { weekday: 'long' }), gunAy: d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) };
};
const bizSonuc = (h) => {
  const L = M.S.sonuclar && M.S.sonuclar[h]; if (!L) return null;
  const r = L.find((x) => x.ev === M.S.biz || x.dep === M.S.biz); if (!r) return null;
  const [a, b] = r.ev === M.S.biz ? [r.eg, r.dg] : [r.dg, r.eg];
  return a > b ? 'G' : a === b ? 'B' : 'M';
};
const haftaAnahtari = () => `${M.S.sezonNo}-${M.S.hafta}`;
const cevapOku = () => { try { const x = JSON.parse(sessionStorage.getItem('yonC-cevap-v1')); return x && x.anah === haftaAnahtari() ? x : null; } catch (e) { return null; } };
const cevapYaz = (x) => { try { sessionStorage.setItem('yonC-cevap-v1', JSON.stringify({ ...x, anah: haftaAnahtari() })); } catch (e) {   } };
const ortKond = () => { const L = M.bizXI().filter((s) => s.p).map((s) => M.durum(s.p).kond); return L.reduce((a, b) => a + b, 0) / (L.length || 1); };
 
const antDene = () => M.antrenman.dene(() => {
  const A = M.antrenman, h = A.hal(), r = {}; A.sec(null); const g0 = M.guc(M.bizXI(), M.anlikHam), k0 = ortKond();
  for (const s of ['hazirlik', 'dinlenme']) { A.sec(s); r[s] = { g: M.guc(M.bizXI(), M.anlikHam), k: ortKond() }; A.sec(null); }
  if (h.sec) A.sec(h.sec, h.kisi); if (h.sec === 'gelisim') r.gelisim = { g: M.guc(M.bizXI(), M.anlikHam) }; return { g0, k0, ...r };
});
const ANT_AD = { gelisim: 'Gelişim', hazirlik: 'Maç hazırlığı', dinlenme: 'Dinlenme' };
 
const KARAR_AD = { basin: 'Basın', yonetim: 'Yönetim', taraftar: 'Taraftar', saglik: 'Sağlık ekibi', personel: 'Teknik ekip', oyuncu: 'Oyuncu' };
 
C.antrenmanOnizleme = () => {
  if (!(M.antrenman.acik() && M.S.asama === 'hazirlik')) return null;
  const D = antDene();
  return { k0: D.k0, notlar: [
    `Bu maçta ilk 11 gücü ${tr1(D.g0)} → ${tr1(D.hazirlik.g)}; herkesin kondisyonu ${M.antrenman.PLAN.HAZIR_KOND} puan düşer`,
    Math.round(D.k0) === Math.round(D.dinlenme.k) && tr1(D.g0) === tr1(D.dinlenme.g) ? `Takım zaten dinlenmiş: kondisyon %${Math.round(D.k0)}, güç ${tr1(D.g0)} olarak kalır` : `Kondisyon %${Math.round(D.k0)} → %${Math.round(D.dinlenme.k)}, ilk 11 gücü ${tr1(D.g0)} → ${tr1(D.dinlenme.g)}`,
    `En çok ${M.antrenman.hak()} oyuncu seçersin; gücü ve bir özelliği artar${D.gelisim && tr1(D.gelisim.g) !== tr1(D.g0) ? `. Çalışma yorar: bu maçta ilk 11 gücü ${tr1(D.g0)} → ${tr1(D.gelisim.g)}` : ''}`] };
};

 
const pazarOku = () => {
  if (M.S.asama === 'canli') return { karar: 0, ilk: '', son: null };
  const P = M.pazar, b = P.bekleyen(), g = P.gelen.liste().slice().sort((x, y) => x.kalan - y.kalan), bp = b && b.t.istenen[0];
  const yaz = (x) => `${x.al.ad}, ${C.soyad(x.Y.ad)} için ${paraSayi(x.nakit)}`, anlas = bp ? `${C.soyad(bp.ad)} ${b.adim === 'oyuncu' ? 'ikna' : 'imza'} bekliyor` : '';
  const son = M.S.asama !== 'hazirlik' ? null : bp ? { ad: b.adim === 'oyuncu' ? 'Oyuncuyu ikna et' : 'İmzayı at', alt: `${C.soyad(bp.ad)} · bu hafta son` } : g[0] && g[0].kalan <= 1 ? { ad: 'Teklife cevap ver', alt: `${g[0].al.ad} · ${C.soyad(g[0].Y.ad)} · bu hafta son` } : null;
  return { karar: g.length + (bp ? 1 : 0), ilk: anlas || (g[0] ? yaz(g[0]) : ''), son };
};
 
let fizikV = null;
C.fizik = async (id) => {
  if (YAYIN) return ''; fizikV = fizikV || fetch('gercek/oyuncu-ek.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const x = (await fizikV)?.o?.[id]; return x ? [['sağ ayaklı', 'sol ayaklı', 'iki ayağını da kullanır'][x[1]] || '', x[0] ? `${x[0]} cm` : ''].filter(Boolean).join(' · ') : '';
};
 
C.oyuncuDosya = (id) => {
  const p = M.OYUNCU.get(id); if (!p) return null;
  const L = M.macPuanlari(id), o = M.sezonPuani(id), sz = M.sozlesme(p), u = sz && sz.kalan <= 1 ? (M.S.asama === 'canli' ? { olur: false, sebep: 'Maç bitince uzatabilirsin.' } : M.uzatmaIstegi(p)) : null;
  return { bedel: paraSayi(M.pazar.fiyat(p)), puan: o ? { n: o.n, ort: o.ort, son: L.slice(-5).map((x) => ({ h: x.h, rakip: K[x.rk].ad, rakipId: x.rk, v: x.v })) } : null,
    sozlesme: sz ? { yazi: sz.bitisYazi, kalan: sz.kalan } : null, uzat: u ? { olur: u.olur, sebep: u.sebep || '', secenek: (u.secenek || []).map((x) => ({ sure: x.sure, yaz: x.son + 1, maas: M.maasYaz(x.maas) })) } : null };
};


const tasiGeri = [];
const tasiBak = (a, b) => {
  const xi = M.bizXI(), i = xi.findIndex((s) => s.p && s.p.id === a), j = xi.findIndex((s) => s.p && s.p.id === b); if (a === b || (i < 0 && j < 0)) return { olmaz: '' };
  if (M.S.asama === 'canli') return { olmaz: 'Maç sürüyor. Değişikliği maç ekranından yap.' };
  for (const [id, n] of [[a, i], [b, j]]) { const p = M.OYUNCU.get(id), d = M.durum(p); if (n < 0 && d.sakat > 0) return { olmaz: `${C.Soyad(p.ad)} ${d.ceza > 0 ? `${d.ceza} maç cezalı` : `${d.sakat} hafta ${d.hasta ? 'hasta' : 'sakat'}`}, oynayamaz.` }; if (n >= 0 && (i < 0 || j < 0) && d.soz) return { olmaz: `${C.Soyad(p.ad)} için bu maçta oynatma sözü verdin.` }; }
  const ids = xi.map((s) => (s.p ? s.p.id : null)); if (i >= 0) ids[i] = b; if (j >= 0) ids[j] = a;
  return { xi, ids, i, j };
};
const yeniGuc = (t) => M.guc(t.xi.map((s, n) => { const p = t.ids[n] ? M.OYUNCU.get(t.ids[n]) : null; return { ...s, p, k: p ? M.uyum(s.slot, p.mevki, n, p) : 0 }; }), M.anlikHam);
C.tasiOnizle = (a, b) => { const t = tasiBak(a, b); return t.ids ? { once: tr1(M.guc(t.xi, M.anlikHam)), sonra: tr1(yeniGuc(t)) } : t; };
C.tasi = (a, b) => {
  const t = tasiBak(a, b); if (!t.ids) return { tamam: false, sebep: t.olmaz };
  const once = tr1(M.guc(t.xi, M.anlikHam)), eski = M.S.elle && M.S.elle.diz === M.S.takt.diz ? M.S.elle.ids : null;
  geriKoy();
   
  const sakli = t.ids.map((id, n) => { const e = eski && eski[n]; return e && e !== id && n !== t.i && n !== t.j && !t.ids.includes(e) && M.OYUNCU.get(e) && M.durum(M.OYUNCU.get(e)).sakat > 0 ? e : id; });
  M.S.elle = { diz: M.S.takt.diz, ids: sakli }; if (M.bizXI().some((s, n) => (s.p ? s.p.id : null) !== t.ids[n])) M.S.elle.ids = t.ids;
  M.kaydet(); return { tamam: true, once, sonra: tr1(M.guc(M.bizXI(), M.anlikHam)) };
};
C.tasiGeriVar = () => { const g = tasiGeri[tasiGeri.length - 1]; return !!g && g.anah === haftaAnahtari() && M.S.asama !== 'canli'; };
 
const kolVar = (s) => M.stil.KOLLAR.some((x) => s[x.kod]);
const stilAd = () => { const s = M.stil.ben(); return s.kod ? M.stil.STILLER[s.kod].ad : kolVar(s) ? 'Özel ayar' : 'Dengeli oyun'; };
const canliYok = () => (M.S.asama === 'canli' ? { tamam: false, sebep: 'Maç sürüyor. Değişikliği maç ekranından yap.' } : null);
C.stilBak = () => { const s = M.stil.ben(), sr = C.motorVeri && M.siradaki(), o = sr ? M.stil.ozet(sr.rakip) : null; return { ad: stilAd(), kod: s.kod, bos: !kolVar(s), kartlar: M.stil.kartlar(), savunma: M.stil.savunma(), rakip: sr ? { ad: K[sr.rakip].ad, stil: (M.stil.STILLER[M.stil.rakip(sr.rakip).kod] || { ad: 'dengeli oyun' }).ad, iyi: o.iyi, kotu: o.kotu } : null }; };
C.stilSec = (kod) => { const y = canliYok(); if (y) return y; if (kod) M.stil.sec(kod); else M.stil.sifirla(); return { tamam: true, ad: stilAd() }; };
C.savunmaSec = (tip) => { const y = canliYok(); if (y) return y; M.stil.yaz({ tip }); return { tamam: true }; };
C.macKarar = () => { const t = M.kararlar.tavir(), p = M.kararlar.prim(); return { tavir: t, prim: p, para: (x) => paraSayi(x) }; };
C.tavirSec = (k) => canliYok() || M.kararlar.tavirSec(k); C.primSec = (k) => canliYok() || M.kararlar.primSec(k);



const yerDisi = (xi) => xi.filter((s) => s.p && s.k < .995).length;
const geriKoy = () => { tasiGeri.push({ anah: haftaAnahtari(), diz: M.S.takt.diz, elle: M.S.elle ? JSON.parse(JSON.stringify(M.S.elle)) : null }); if (tasiGeri.length > 20) tasiGeri.shift(); };
 
C.haftaMaclari = (h) => ({ h, toplam: M.FIK.length, son: Math.max(0, ...Object.keys(M.S.sonuclar || {}).map(Number)), maclar: (M.FIK[h - 1] || []).map(([ev, dep]) => { const r = (M.S.sonuclar[h] || []).find((x) => x.ev === ev && x.dep === dep); return { ev, dep, evAd: M.K[ev].ad, depAd: M.K[dep].ad, ben: ev === M.S.biz || dep === M.S.biz, skor: r ? [r.eg, r.dg] : null }; }) });
const enKisi = (x) => ({ id: x.p.id, ad: x.p.ad, mevki: x.p.mevki, ki: x.ki, takim: M.K[x.ki].ad, ben: x.ki === M.S.biz, p: x.p, puan: tr1(x.v), gol: x.gol, asist: x.asist, mac: x.n });
C.haftaEnIyi = (h) => M.haftanin11(h).map((L) => L.map(enKisi));
C.sezonEnIyi = (n = 10) => M.sezonEnIyi(n).map(enKisi);
C.dizilisler = () => Object.keys(M.DIZ).map((ad) => { const xi = M.ilk11(M.S.biz, ad); return { ad, secili: ad === M.S.takt.diz, noktalar: M.DIZ[ad].map(([, x, y]) => [x, y]), hamGuc: M.guc(xi, M.anlikHam), guc: tr1(M.guc(xi, M.anlikHam)), disi: yerDisi(xi) }; });
C.dizilisSec = (ad, enIyi) => {
  if (M.S.asama === 'canli') return { tamam: false, sebep: 'Maç sürüyor. Değişikliği maç ekranından yap.' }; if (!M.DIZ[ad]) return { tamam: false, sebep: 'Bu diziliş yok.' };
  const once = tr1(M.guc(M.bizXI(), M.anlikHam)); geriKoy();
  if (enIyi) { M.S.takt.diz = ad; M.S.elle = null; }
  else if (M.S.elle) { const ids = M.bizXI().filter((s) => s.p).map((s) => s.p.id); const y = M.ilk11(M.S.biz, ad, M.anlik, ids).map((s) => (s.p ? s.p.id : null)); M.S.takt.diz = ad; M.S.elle = { diz: ad, ids: y }; }
  else M.S.takt.diz = ad;
  M.kaydet(); const xi = M.bizXI(); return { tamam: true, once, sonra: tr1(M.guc(xi, M.anlikHam)), disi: yerDisi(xi) };
};
C.tasiGeriAl = () => { if (!C.tasiGeriVar()) return null; const once = tr1(M.guc(M.bizXI(), M.anlikHam)), g = tasiGeri.pop(); M.S.takt.diz = g.diz; M.S.elle = g.elle; M.kaydet(); return { once, sonra: tr1(M.guc(M.bizXI(), M.anlikHam)) }; };
C.sozlesmeUzat = (id, sure) => { const p = M.OYUNCU.get(id), r = p ? M.sozlesmeUzat(p, sure) : { tamam: false, sebep: 'Oyuncu kadronda değil.' }; return { ...r, maasYazi: r.tamam ? M.maasYaz(r.maas) : '' }; };
 
C.canliOku = () => {
  const c = M.S.canli; if (!c || c.bitti || M.S.asama !== 'canli') return null; const dk = c.t >= 0 ? String(c.dak[c.t]).replace(/'/g, '’') : 'başlıyor', sk = M.skorAn(c, c.t), biz = M.S.biz, f = (c.ev === biz ? 1 : -1) * (sk[0] - sk[1]), rk = c.ev === biz ? c.dep : c.ev;
  return { dakika: dk, skorYazi: sk.join('–'), evId: c.ev, depId: c.dep, skorAd: `${K[c.ev].kisa} ${sk.join('–')} ${K[c.dep].kisa}`, durum: `${K[rk].ad} karşısında ${f > 0 ? 'öndesin' : f < 0 ? 'geridesin' : 'durum berabere'}`, yazi: `${dk} · ${K[c.ev].kisa} ${sk.join('–')} ${K[c.dep].kisa}` };
};
C.motorVeri = () => {
  const S = M.S, biz = S.biz, sr = M.siradaki(), bas = M.baslangicOzet();
  const satir = (i) => { const r = S.tablo[i]; return { id: i, ad: K[i].ad, kisa: K[i].kisa, O: r.o, G: r.g, B: r.b, M: r.m, AG: r.a, YG: r.y, AV: r.a - r.y, P: r.p, form: r.form.slice(), renk: K[i].renk }; };
  const tablo = M.siralama().map((i, n) => { const g = gucOf(i); return { sira: n + 1, ...satir(i), guc: g, gucYaz: tr1(g) }; });
  const xi = M.bizXI(), yer = new Map(xi.filter((s) => s.p).map((s) => [s.p.id, s]));
  const kadro = K[biz].kadro.map((p) => {
    const d = M.durum(p), s = yer.get(p.id);
    return { id: p.id, ad: p.ad, mevki: p.mevki, mevkiAd: C.MEVKI[p.mevki] || p.mevki, yas: p.yas, ulke: M.ulke(p.ulke), numara: numara(p),
      kondisyon: Math.round(d.kond), kondHam: d.kond, moral: d.moral, form: d.form, formAd: M.formAd(d.form), moralAd: M.moralAd(d.moral), mac: d.mac, gol: d.gol, asist: d.asist, hasta: !!d.hasta, sakat: d.sakat, ceza: d.ceza, ilk11: !!s,
      reytingAnlik: M.anlik(p), reytingYuvada: s ? Math.round(M.anlikHam(p) * s.k) : M.anlik(p), reytingTaban: p.reyting };
  });
  const t = sr && tarih(sr.h);
  const siradaki = sr ? { h: sr.h, hafta: sr.h, hAd: sr.hAd, kupa: sr.kupa || null, ev: sr.ev, dep: sr.dep, rakipId: sr.rakip, rakip: K[sr.rakip].ad, rakipKisa: K[sr.rakip].kisa,
    icSaha: sr.ic, gun: t ? t.gun : 'veri yok', tarihGun: t ? t.gunAy : 'veri yok', hava: (!sr.kupa && M.macHavasi && M.macHavasi(sr.h)?.yazi) || '', tarih: t ? t.tam : 'veri yok', rakipSira: M.siraNo(sr.rakip), rakipIlk11Guc: gucOf(sr.rakip) } : null;
   
  if (siradaki && !sr.kupa && S.asama === 'hazirlik') {
    const P = (i) => S.tablo[i].p, h3 = P(biz) + 3; let ust = P(sr.rakip) >= h3 ? 1 : 0;
    for (const [a, c] of M.FIK[sr.h - 1] || []) { if (a === biz || c === biz) continue; const say = (x, y) => (P(a) + x >= h3 ? 1 : 0) + (P(c) + y >= h3 ? 1 : 0); ust += Math.min(say(3, 0), say(1, 1), say(0, 3)); }
    siradaki.enIyi = 1 + ust;
  }
  const fikstur = [];
  for (let h = S.asama === 'bitti' ? S.hafta + 1 : S.hafta; h <= M.HAFTA_SAYI && fikstur.length < 5; h++) {
    const f = M.FIK[h - 1] && M.FIK[h - 1].find(([a, b]) => a === biz || b === biz); if (!f) continue;
    const r = f[0] === biz ? f[1] : f[0], tt = tarih(h);
    fikstur.push({ hafta: h, rakipId: r, rakip: K[r].ad, rakipKisa: K[r].kisa, icSaha: f[0] === biz, gun: tt ? tt.tam : 'veri yok', rakipSira: M.siraNo(r), rakipGuc: gucOf(r) });
  }
  const sm = S.sonMac ? { hafta: S.sonMac.hafta, evId: S.sonMac.ev, depId: S.sonMac.dep, ev: K[S.sonMac.ev].ad, dep: K[S.sonMac.dep].ad, evKisa: K[S.sonMac.ev].kisa, depKisa: K[S.sonMac.dep].kisa,
    evGol: S.sonMac.skor[0], depGol: S.sonMac.skor[1], bizEvMi: S.sonMac.ev === biz, sonuc: S.sonMac.sonuc, etiket: S.sonMac.etiket || '', olaylar: S.sonMac.olaylar || [] } : null;
  const krr = S.mesajlar.find((m) => m.id.startsWith('krr-')), kay = cevapOku();
  const acik = krr ? { id: krr.id, tur: KARAR_AD[krr.tur] || krr.kim || 'Karar', basinMi: krr.tur === 'basin', baslik: yazi(krr.baslik), metin: yazi(krr.metin), sec: krr.secenek.map((x) => yazi(x.ad)), cevap: null }
    : kay ? { id: null, tur: kay.tur, basinMi: !!kay.basinMi, baslik: yazi(kay.baslik), metin: '', sec: [], cevap: yazi(kay.cevap) } : null;
  const antAcik = M.antrenman.acik() && S.asama === 'hazirlik', ah = M.antrenman.hal();
  

  const ant = { acik: antAcik, sec: ah.sec, secAd: ah.sec ? ANT_AD[ah.sec] : null,
    secenekler: antAcik ? [{ kod: 'hazirlik', ad: ANT_AD.hazirlik }, { kod: 'dinlenme', ad: ANT_AD.dinlenme }, { kod: 'gelisim', ad: ANT_AD.gelisim }] : [] };
   
  const om = M.ortMoral(), huzursuz = Object.entries(M.soyunma.kisi() || {}).filter(([id]) => M.OYUNCU.has(id)).map(([id, x]) => ({ id, ad: M.OYUNCU.get(id).ad, b: x.b, hal: C.kucuk(M.soyunma.AD[x.b] || '') })).sort((x, y) => y.b - x.b);
  const mutsuz = K[biz].kadro.filter((p) => ['Küskün', 'İsyanda'].includes(M.moralAd(M.durum(p).moral))).length, dokum = gucDokumu(xi);
  const c = S.canli;
  return {
    asama: S.asama, haftaSay: M.HAFTA_SAYI, hafta: S.hafta, _uretim: { sezon: S.sezon },
    biz: { id: biz, ad: K[biz].ad, kisa: K[biz].kisa, renkler: K[biz].renk, sira: M.siraNo(biz), puan: S.tablo[biz].p, form: S.tablo[biz].form.slice(),
      O: S.tablo[biz].o, G: S.tablo[biz].g, B: S.tablo[biz].b, M: S.tablo[biz].m,
      sezonYolu: Array.from({ length: M.HAFTA_SAYI }, (_, i) => bizSonuc(i + 1)),
      ilk11Guc: gucOf(biz), ilk11GucYazi: tr1(gucOf(biz)), gucNormal: dokum.normal, gucPay: dokum.pay, gucNeden: dokum.pay.length ? `Normalde ${tr1(dokum.normal)} · ${dokum.pay.map((x) => x.yazi).join(' · ')}` : 'Takım normal gücünde', gucKisa: dokum.pay.length ? `Normalde ${tr1(dokum.normal)} · ${dokum.kisa.join(' · ')}` : '', kasa: M.pazar.kasa(), kasaYazi: paraSayi(M.pazar.kasa()),
      dizilis: S.takt.diz, taktik: `${S.takt.diz} · ${stilAd()}`,
      ilk11: xi.map((s, i) => ({ yuva: i, yer: (M.DIZ[M.S.takt.diz]?.[i] || []).slice(1), mevkiYuvasi: s.slot, oyuncuId: s.p ? s.p.id : null, ad: s.p ? s.p.ad : null })) },
    siradaki, tablo: { liste: tablo }, fikstur: { liste: fikstur }, sonMac: sm, kadro: { liste: kadro },
    kararlar: { acik }, antrenman: ant,
    hedefler: { ad: bas ? bas.hedef : null, beklenenSira: bas ? bas.sira : null },
    moral: { deger: om, ad: M.moralAd(om), huzursuz, mutsuz, kisi: K[biz].kadro.length },
    haberler: { gelenKutusu: S.mesajlar.filter((m) => !m.id.startsWith('krr-')).map((m) => mektup({ id: m.id, tur: m.tur, kim: m.kim, baslik: m.baslik, metin: m.metin || '' })) },
     
    sezonSonu: S.asama === 'sezonsonu' ? (() => {
      const kg = M.kupaGorunum && M.kupaGorunum(), g = K[biz].kadro.map((p) => ({ ad: p.ad, gol: M.durum(p).gol || 0 })).sort((x, y) => y.gol - x.gol)[0], y = /^(\d{4})/.exec(S.sezon || '');
      return { sampiyon: tablo[0].ad, sampiyonPuan: tablo[0].P, kupa: kg && kg.sampiyon != null ? `${K[kg.sampiyon].ad} kazandı` : '', golcu: g && g.gol > 0 ? g : null, yeni: y ? `${+y[1] + 1}-${String((+y[1] + 2) % 100).padStart(2, '0')}` : 'yeni sezon' };
    })() : null,
    canli: C.canliOku(),
    takimKuruldu: !!S.takimKuruldu, pazar: pazarOku(),
  };
};

 
C.eylem = {
   
  basin(i) {
    const m = M.S.mesajlar.find((x) => x.id.startsWith('krr-')); if (!m || !m.secenek[i]) return null;
    const o0 = M.ortMoral(), sec = m.secenek[i], ozet = M.etkiUygula(sec.etki), o1 = M.ortMoral();
    M.S.mesajlar = M.S.mesajlar.filter((x) => x !== m); M.kaydet();
    cevapYaz({ tur: KARAR_AD[m.tur] || m.kim || 'Karar', basinMi: m.tur === 'basin', baslik: m.baslik, cevap: sec.ad });
    return { cevap: yazi(sec.ad), ozet: [].concat(ozet || []).map(yazi), moral0: o0, moral1: o1 };
  },
   
  antrenman(kod) { if (!M.antrenman.acik() || M.S.asama !== 'hazirlik') return null; const r = M.antrenman.sec(kod); M.kaydet(); return r; },
   
  async yeniSezon() { try { await M.yeniSezon(); } catch (e) { console.warn(e); } if (M.S.asama === 'sezonsonu') { C.git('merkez.html'); C.bildir('Yeni sezon açılamadı', 'Kaydın duruyor. Biraz sonra yeniden dene.', 5200); } },
  hazirTakim() { M.S.takimKuruldu = true; M.kaydet(); },
};

 
 
const KUNYE = '<p class="kunye"><button class="kunye-ac" type="button" data-kunye>Kaynaklar ve lisanslar</button></p>', AYAR = '<p class="kunye"><button class="kunye-ac" type="button" data-ayarlar>Ayarlar</button></p>';  
C.KUNYE = KUNYE; C.surum = '11.2';
const WK = 'https://commons.wikimedia.org/wiki/File:', LS = { 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/' };
 
const dis = (u, x) => `<a class="atif" href="${u}" target="_blank" rel="noopener noreferrer">${x}</a>`;
const VERI_ATIF = `<div class="cizgili"><div class="satir"><span class="satir-orta"><span class="satir-ad">Oyuncu bilgileri</span><span class="satir-alt e13">${dis('https://github.com/dcaribou/transfermarkt-datasets', 'transfermarkt-datasets')} (CC0, 5 Eylül 2026). Güncel kulüpler ve bu listede olmayanlar ${dis('https://openfootballbase.org/', 'OpenFootballBase')} 2026-27 ile ${dis('https://www.wikipedia.org/', 'Wikipedia')} kadrolarından (CC BY-SA 4.0; oyunun kulüp adlarına bağlandı, aynı lisansla paylaşılır), doğum tarihleri ${dis('https://www.wikidata.org/', 'Wikidata')} kayıtlarından (CC0).</span><span class="satir-alt e13">Oyuncu güçlerini oyun hesaplar; resmî bir puan değildir.</span></span></div>
  <div class="satir"><span class="satir-orta"><span class="satir-ad">Gol sahnesi</span><span class="satir-alt e13">İnsan modelleri ve sevinç hareketi: ${dis('https://github.com/microsoft/Microsoft-Rocketbox', 'Microsoft Rocketbox')} (MIT, Copyright 2020 Microsoft). Koşu ve vuruş: ${dis('http://mocap.cs.cmu.edu', 'CMU Graphics Lab Motion Capture Database')}. Kalecinin yan adımı: ${dis('https://www.ianxmason.com/100style/', 'The 100STYLE Dataset')}, Ian Mason (${dis('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}; kendi iskeletimize çevrildi, kısaltıldı, dalış eklendi). Çizim: three.js (MIT).</span></span></div>
  <div class="satir"><span class="satir-orta"><span class="satir-ad">Yazı tipleri</span><span class="satir-alt e13">Big Shoulders: Copyright 2019 The Big Shoulders Project Authors. Plus Jakarta Sans: Copyright 2020 The Plus Jakarta Sans Project Authors.</span></span><a class="e13 ince atif" href="c/fonts/OFL.txt" target="_blank" rel="noopener">OFL 1.1</a></div></div>`;
const ATIF = [[YAYIN ? 'Merkez, maç önü ve gol ekranı' : 'Merkez', 'CampNouPano2010', 'Niels Elgaard Larsen', 'CampNouPano2010.jpg', 'CC BY-SA 3.0', 'kırpıldı, aydınlatıldı, pano yazıları kapatıldı'],
  ['Açılış', 'CampNouPano2010', 'Niels Elgaard Larsen', 'CampNouPano2010.jpg', 'CC BY-SA 3.0', 'kırpıldı, yazılar kapatıldı, tribün aydınlatıldı, çim bilgisayarda çizildi'], ['Açılış, tünel', 'The Tunnel of Hope', 'Udit Kapoor', 'The_Tunnel_of_Hope.jpg', 'CC BY-SA 4.0', 'kırpıldı, gece rengine çevrildi, ağzı saydam yapıldı'],
  ['Akşam stadı', 'Signal Iduna Park, Dortmund, Germany (Unsplash)', 'Marvin Ronsdorf', 'Signal_Iduna_Park,_Dortmund,_Germany_(Unsplash).jpg', 'CC0 1.0', 'kırpıldı, yazılar kapatıldı'],
  ['Maçın çimi ve tribünü', 'Estádio Nilton Santos 2017', 'Phill ad', 'Est%C3%A1dio_Nilton_Santos_2017.jpg', 'CC BY-SA 4.0', 'kırpıldı, renklendirildi, yazı ve armalar kapatıldı']];
document.addEventListener('click', (e) => {
  const kapat = (el) => { el.classList.remove('acik'); setTimeout(() => el.remove(), 260); }, k = document.querySelector('.kunye-kutu');
  if (k && e.target.closest('.kunye-kutu [data-kapat]')) { kapat(k); return; } if (!e.target.closest('[data-kunye]')) return;
  const el = document.createElement('div'); el.className = 'k-kart-kutu kunye-kutu';
  el.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart" role="dialog" aria-modal="true" aria-label="Kaynaklar ve lisanslar"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Kaynaklar ve lisanslar</span><span class="e13 ince">Fotoğraflar: Wikimedia Commons</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
    <div class="cizgili">${ATIF.map(([a, eser, yazar, sayfa, l, deg]) => `<div class="satir"><span class="satir-orta"><span class="satir-ad">${a}</span><span class="satir-alt e13">“<a class="atif" href="${WK}${sayfa}" target="_blank" rel="noopener noreferrer">${eser}</a>”, ${yazar}</span><span class="satir-alt e13">Uyarlandı: ${deg}</span></span><a class="e13 ince atif" href="${LS[l]}" target="_blank" rel="noopener noreferrer">${l}</a></div>`).join('')}</div>
    <p class="e13 ince">CC BY-SA fotoğrafların uyarlanmış halleri de aynı lisansla paylaşılır. Formalar oyunun kendi çizimi. ${YAYIN ? 'Armalar oyunun kendi çizimidir; gerçek logo ve fotoğraf yalnız senin yüklediğin dosyadan gelir.' : 'Kulüp logosu yoksa oyunun kendi arması görünür.'}</p></div>`;
  el.querySelector('.k-kart').insertAdjacentHTML('beforeend', VERI_ATIF);
  document.body.appendChild(el); el.getBoundingClientRect(); el.classList.add('acik'); el.querySelector('.k-kapat').focus({ preventScroll: true });
});
C.yuzSor = !!YAYIN && !LOGO_PAKET;  
const LOGO_YOK = C.yuzSor ? `<section class="bolum" aria-label="Gerçek logolar ve fotoğraflar"><div class="cizgili"><button class="satir dokunur" type="button" data-logosec><span class="satir-orta"><span class="satir-ad">Oyuncu yüzlerini ve gerçek logoları aç</span><span class="satir-alt e13">Fotoğraf dosyanı seç, yalnız bu cihazda durur</span></span><span class="ok-k">${C.simge.ileri}</span></button></div></section>` : '';
const ISKELET = {
  merkez: { sinif: '', ust: 'ust ust-saydam', html: `<section class="sahne sahne-merkez" data-foto aria-label="Sıradaki maç"><img class="sahne-foto" src="c/stad/gece-dolu-stat.webp" alt="" fetchpriority="high"><div class="sahne-perde"></div><div class="sahne-ic" id="sahne-ic"></div></section>
    <section class="bolum yol" id="yol" aria-label="Maça giden yol"></section><section class="bolum hedef" id="hedef" aria-label="Sezon hedefi"></section><section class="bolum" id="kulup" aria-label="Kulüp"></section>
    ${LOGO_YOK}${AYAR}${KUNYE}<div class="alt-bosluk"></div>` },
  lig: { sinif: 'lig', ust: 'ust', html: `<section class="lig-bas" id="lig-bas" aria-label="Puan durumu"></section><section class="tablo" id="tablo" aria-live="polite"></section><section class="bolum" id="fikstur" aria-label="Önündeki maçlar"></section>
    ${KUNYE}<div class="alt-bosluk"></div>` },
  kadro: { sinif: 'kadro', ust: 'ust', html: `<section class="kadro-bas" id="kadro-bas" aria-label="Kadro özeti"></section>${LOGO_YOK}<section class="k-saha-kutu" id="k-saha" aria-label="İlk 11 sahada"></section><section class="bolum" id="k-liste" aria-label="Oyuncular"></section>
    <p class="kunye">Büyük sayı bugünkü gücü, küçük sayı normal gücü.</p>${KUNYE}<div class="alt-bosluk"></div>` },
  transfer: { sinif: 'transfer', ust: 'ust', html: `<section class="kadro-bas" id="tr-bas" aria-label="Transfer özeti"></section><section class="bolum" id="tr-karar" aria-label="Bekleyen kararlar" hidden></section><section class="bolum tr-profil" id="tr-profil" aria-label="Seçilen oyuncu" hidden></section><section class="bolum" id="tr-oneri" aria-label="Yardımcının önerisi"><div class="bolum-bas"><span class="etiket">Paranın yettiği en iyiler</span></div><p class="tr-bos" role="status">Yardımcın kadroyu inceliyor.</p></section>
    <section class="bolum" id="tr-piyasa" aria-label="Piyasa"><div class="bolum-bas"><span class="etiket" id="tr-say">Piyasa</span><span class="etiket" id="tr-sag">güç · bedeli</span></div><div id="tr-ust"></div><div id="tr-liste"></div></section>
    <p class="kunye">≈ işareti, bedelin ya da gücün tahmin olduğunu gösterir.</p>${KUNYE}<div class="alt-bosluk"></div>` },
  ...(haritaVar() ? { forma: FORMA_ISKELET } : {}),
  mac: { sinif: 'mac', ust: 'ust', html: '<div id="mac"></div>' },
};
let temizlik = [];
C.temizle = (f) => { temizlik.push(f); };
C.aralik = (f, ms) => { const h = setInterval(f, ms); temizlik.push(() => clearInterval(h)); return h; };
const rotaOku = () => {
  const h = decodeURIComponent(location.hash.replace(/^#/, '')), [ad, alt] = h.split('/');
  return ISKELET[ad] ? { ad, alt: alt || null } : { ad: 'merkez', alt: null };
};
C.yonlendir = (url) => {
  const [yer, hedef] = String(url).split('#'), [sayfa, q] = yer.split('?'), ad = sayfa.replace(/\.html$/, '') || 'merkez';
  const hal = q ? new URLSearchParams(q).get('hal') : null, yeni = '#' + ad + (hal ? '/' + hal : hedef ? '/' + hedef : '');
  if (location.hash === yeni) ac(); else location.hash = yeni;
};
C.rota = () => rotaOku();
let acilisBitti = false, oyunAcik = false;
function ac() {
  oyunAcik = true;
  temizlik.splice(0).forEach((f) => { try { f(); } catch (e) { console.warn(e); } });
  const r = rotaOku(), sk = ISKELET[r.ad], ana = document.getElementById('c-ana'), ust = document.querySelector('header');
   
  document.body.dataset.sayfa = r.ad; delete document.body.dataset.hal;
  ust.className = sk.ust; ust.innerHTML = '';
  ana.className = sk.sinif; ana.innerHTML = sk.html; ana.id = 'c-ana';
  document.querySelectorAll('.ana-alan, .tepsi, .k-kart-kutu, #gol-ekran').forEach((e) => e.remove());
  window.scrollTo(0, 0);
  let is;
  if (r.ad === 'merkez') is = C.merkez(r.alt);
  else if (r.ad === 'lig') is = C.lig();
  else if (r.ad === 'kadro') is = C.kadro();
  else if (r.ad === 'transfer') is = transferGoster(r.alt);
  else if (r.ad === 'forma') is = formaGoster(r.alt);
  else is = macGoster(r.alt || 'onu');
  Promise.resolve(is).catch(C.hata).finally(() => { if (!acilisBitti) { acilisBitti = true; const a = document.getElementById('c-acilis'); const kapat = () => a && a.remove(); if (a && window.Acilis) window.Acilis.hazir(C, kapat); else kapat(); } });  
}
 
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href'); if (!/^(merkez|lig|kadro|transfer|forma|mac)\.html/.test(h)) return;
  e.preventDefault(); C.yonlendir(h);
});
document.addEventListener('click', (e) => { const b = e.target.closest('[data-forma-git]'); if (b) C.yonlendir('forma.html#' + b.dataset.formaGit); });
C.formaOdasi = haritaVar();  
addEventListener('hashchange', () => (C.hareket ? C.hareket.gecis(ac) : ac()));
 
addEventListener('dl-arma', () => { if (oyunAcik && M.S.asama !== 'canli' && rotaOku().ad !== 'mac' && !document.querySelector('.k-kart-kutu.acik, .tr-geldi')) ac(); });    

 
(window.requestIdleCallback || setTimeout)(armalariAc);
 
const OY = window.OyunYukle;
if (YAYIN && OY) OY.basla({ id: 'dunya-ligi', ad: 'Dünya Ligi', surum: C.surum, renk: '#d8a94c', mesgul: () => M.S.asama === 'canli' || !!document.querySelector('.k-kart-kutu.acik'), ayni: () => fetch('sw.js', { cache: 'no-store' }).then((r) => r.text()).then((y) => { const m = /const DAMGA = '([0-9a-f]{12})'/.exec(y), v = new URL(import.meta.url).searchParams.get('v'); return !!m && !!v && String(parseInt(m[1], 16)) === v; }) });  
if (YAYIN && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then((r) => { if (OY) OY.izle(r); }).catch((e) => console.warn('servis işçisi kurulamadı:', e));
 
{
  let yut = false; const acikKart = () => document.querySelector('.k-kart-kutu'), isaret = () => !!(history.state && history.state.kart);
  if (isaret()) history.replaceState(null, '');
  new MutationObserver(() => { const k = acikKart(); if (k && !isaret()) history.pushState({ kart: 1 }, ''); else if (!k && isaret() && !yut) { yut = true; history.back(); } }).observe(document.body, { childList: true });
  addEventListener('popstate', () => { if (yut) { yut = false; return; } const k = [...document.querySelectorAll('.k-kart-kutu.acik')].pop(), b = k && k.querySelector('[data-kapat]'); if (b) b.click(); });
}
window.CB = { M, S: () => M.S, veri: () => C.motorVeri(), rota: rotaOku };
const kariyerAc = kariyerKur(M, C); if (M.kayitUyari) setTimeout(kariyerAc, 900);  
if (!M.S.takimKuruldu) {
  C.kariyer.acilis(ac); if (window.Acilis) window.Acilis.yeni();
} else {
  if (M.S.asama === 'canli' && M.S.canli && !M.S.canli.bitti) { if (rotaOku().ad !== 'mac') history.replaceState(null, '', '#mac/canli'); M.basla(); }
  ac();
}
