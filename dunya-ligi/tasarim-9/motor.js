/* Dünya Ligi · tasarim-7 · MOTOR — motor_ayir.py ile tasarim-6/app.js'ten üretildi, ELLE DÜZENLEME.
   Maç modeli tabanı: ARASTIRMA-G1G2-09ARA/HAKEM.md (Süper Lig 2023-26, iki bağımsız kaynak). */
import { karakter, kisilikEtiketleri } from '../js/kisilik.js';
import { YAYIN } from './yayin.js';

const VERI = await (await fetch('../tasarim-6/veri.json', { cache: 'no-store' })).json();
/* Dekupe (arka planı silinmiş) fotoğraflar: yalnız yerel oyun; liste yoksa uzak fotoğrafa düşer */
const fotoListe = u => (YAYIN ? Promise.resolve([]) : fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : [])).catch(() => [])); /* 22 Ara: yayında yerel portre listeleri istenmez (yayin.js) */
/* yerel kesik portreler: foto-lig (300×390, 15 Ara, onaylı indirme) önce; yoksa eski 139×181 dekupe. YALNIZ YEREL, yayına girmez */
/* foto-dunya: 2025'te oynayan bütün oyuncular (15 Ara onaylı indirme, kes_akis.py ile akarak kesilir; liste büyüdükçe yenilemede gelir) */
const [LIGFOTO, ESKIFOTO, DUNYAFOTO] = (await Promise.all(['foto-lig/liste.json', '../tasarim-6/foto-dekupe/liste.json', 'foto-dunya/liste.json'].map(fotoListe))).map(l => new Set(l)), DEKUPE = new Set([...LIGFOTO, ...ESKIFOTO, ...DUNYAFOTO]);
const fotoUrl = p => LIGFOTO.has(p.id) ? `foto-lig/${p.id}.webp` : DUNYAFOTO.has(p.id) ? `foto-dunya/${p.id}.webp` : DEKUPE.has(p.id) ? `../tasarim-6/foto-dekupe/${p.id}.webp` : (p.foto ? VERI.fotoKok + p.foto : '');
const K = VERI.kulupler, N = K.length, HAFTA_SAYI = (N - 1) * 2;
const KAYIT = 'dl-tasarim7-v1';
const OYUNCU = new Map();
K.forEach((k, ki) => k.kadro.forEach(p => { p.ki = ki; OYUNCU.set(p.id, p); }));

/* ---------- yardımcılar ---------- */
const $ = (s, el = document) => el.querySelector(s);
const kirp = (x, a, b) => Math.max(a, Math.min(b, x));
const tr1 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const tr2 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kisaAd = ad => { const p = String(ad).trim().split(/\s+/); return p[p.length - 1]; };
const basHarf = ad => String(ad).trim().split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
const isaret = x => (x > 0.049 ? '+' : x < -0.049 ? '−' : '±') + tr1(Math.abs(x));
const sinif = x => (x > 0.049 ? 'art' : x < -0.049 ? 'eks' : '');
const avYaz = x => (x > 0 ? '+' + x : x < 0 ? '−' + Math.abs(x) : '0');
const deger = d => !d ? '—' : d >= 1 ? `${d.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} mn €` : `${Math.round(d * 1000).toLocaleString('tr-TR')} bin €`;
function rng(t) { return function () { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
function secAgirlik(R, liste, ag) { let top = 0; for (const x of liste) top += Math.max(0, ag(x)); let r = R() * top; for (const x of liste) { r -= Math.max(0, ag(x)); if (r <= 0) return x; } return liste[liste.length - 1]; }
function lum(hex) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function renkFark(a, b) { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); return Math.abs((x >> 16) - (y >> 16)) + Math.abs((x >> 8 & 255) - (y >> 8 & 255)) + Math.abs((x & 255) - (y & 255)); }
const parlak = ki => { const [a, b] = K[ki].renk; const v = lum(a) > lum(b) ? a : b; return lum(v) < .06 ? '#e9eef6' : v; };
function ikiRenk(ev, dep) { const a = parlak(ev); let b = parlak(dep); if (renkFark(a, b) < 120) { const [x, y] = K[dep].renk; const diger = b === x ? y : x; b = lum(diger) > .06 && renkFark(a, diger) >= 120 ? diger : (renkFark(a, '#e9eef6') >= 120 ? '#e9eef6' : '#ff6b6b'); } return [a, b]; }

const ULKE = { Turkey: 'Türkiye', Nigeria: 'Nijerya', Brazil: 'Brezilya', Germany: 'Almanya', France: 'Fransa', Spain: 'İspanya', Portugal: 'Portekiz', Netherlands: 'Hollanda', Belgium: 'Belçika', Italy: 'İtalya', England: 'İngiltere', Argentina: 'Arjantin', Uruguay: 'Uruguay', Colombia: 'Kolombiya', Senegal: 'Senegal', "Cote d'Ivoire": 'Fildişi Sahili', Ghana: 'Gana', Morocco: 'Fas', Croatia: 'Hırvatistan', Serbia: 'Sırbistan', Poland: 'Polonya', Sweden: 'İsveç', Norway: 'Norveç', Denmark: 'Danimarka', Switzerland: 'İsviçre', Austria: 'Avusturya', Greece: 'Yunanistan', Albania: 'Arnavutluk', Kosovo: 'Kosova', 'Bosnia-Herzegovina': 'Bosna-Hersek', Georgia: 'Gürcistan', Ukraine: 'Ukrayna', Russia: 'Rusya', Czechia: 'Çekya', Slovakia: 'Slovakya', Slovenia: 'Slovenya', Hungary: 'Macaristan', Romania: 'Romanya', Bulgaria: 'Bulgaristan', Japan: 'Japonya', 'Korea, South': 'Güney Kore', Mexico: 'Meksika', Chile: 'Şili', Peru: 'Peru', Ecuador: 'Ekvador', Venezuela: 'Venezuela', Paraguay: 'Paraguay', Cameroon: 'Kamerun', Mali: 'Mali', Gabon: 'Gabon', 'DR Congo': 'Kongo DC', Congo: 'Kongo', Algeria: 'Cezayir', Tunisia: 'Tunus', Egypt: 'Mısır', Guinea: 'Gine', 'The Gambia': 'Gambiya', 'North Macedonia': 'Kuzey Makedonya', Montenegro: 'Karadağ', Iceland: 'İzlanda', Ireland: 'İrlanda', Scotland: 'İskoçya', Wales: 'Galler', Finland: 'Finlandiya', Israel: 'İsrail', Azerbaijan: 'Azerbaycan', Uzbekistan: 'Özbekistan', Iran: 'İran', 'United States': 'ABD', Canada: 'Kanada', Australia: 'Avustralya', Jamaica: 'Jamaika', Angola: 'Angola', 'Cape Verde': 'Yeşil Burun', Mozambique: 'Mozambik', Zambia: 'Zambiya', Zimbabwe: 'Zimbabve', Kenya: 'Kenya', 'South Africa': 'Güney Afrika', 'Burkina Faso': 'Burkina Faso', Togo: 'Togo', Benin: 'Benin', Lithuania: 'Litvanya', Latvia: 'Letonya', Estonia: 'Estonya', Belarus: 'Belarus', Moldova: 'Moldova', Armenia: 'Ermenistan', Kazakhstan: 'Kazakistan', Cyprus: 'Kıbrıs', Luxembourg: 'Lüksemburg', 'Curacao': 'Curaçao', Suriname: 'Surinam', Haiti: 'Haiti', 'Northern Ireland': 'Kuzey İrlanda', 'Equatorial Guinea': 'Ekvator Ginesi', 'Guinea-Bissau': 'Gine-Bissau', Liberia: 'Liberya', 'Sierra Leone': 'Sierra Leone', Sudan: 'Sudan', Libya: 'Libya', Iraq: 'Irak', Syria: 'Suriye', Lebanon: 'Lübnan', Jordan: 'Ürdün', 'Saudi Arabia': 'Suudi Arabistan', Qatar: 'Katar', China: 'Çin' };
const ulke = u => ULKE[u] || u || '—';
const MEVKI_AD = { KL: 'Kaleci', STP: 'Stoper', SLB: 'Sol bek', SGB: 'Sağ bek', DOS: 'Defansif orta saha', OS: 'Orta saha', SLK: 'Sol kanat', SGK: 'Sağ kanat', SNT: 'Santrfor' };
const HAT = { KL: 'KL', STP: 'DEF', SLB: 'DEF', SGB: 'DEF', DOS: 'OS', OS: 'OS', SLK: 'HUC', SGK: 'HUC', SNT: 'HUC' };
const HAT_RENK = { KL: '#f2c14e', DEF: '#4ea8ff', OS: '#2bd47d', HUC: '#ff6b6b' };
const HAT_SIRA = { KL: 0, DEF: 1, OS: 2, HUC: 3 };

/* ---------- diziliş ve taktik ---------- */
const DIZ = {
  '4-2-3-1': [['KL', 50, 92], ['SLB', 13, 70], ['STP', 37, 75], ['STP', 63, 75], ['SGB', 87, 70], ['DOS', 35, 55], ['DOS', 65, 55], ['SLK', 15, 32], ['OS', 50, 37], ['SGK', 85, 32], ['SNT', 50, 13]],
  '4-3-3': [['KL', 50, 92], ['SLB', 13, 70], ['STP', 37, 75], ['STP', 63, 75], ['SGB', 87, 70], ['DOS', 50, 57], ['OS', 27, 44], ['OS', 73, 44], ['SLK', 17, 21], ['SNT', 50, 13], ['SGK', 83, 21]],
  '4-4-2': [['KL', 50, 92], ['SLB', 13, 70], ['STP', 37, 75], ['STP', 63, 75], ['SGB', 87, 70], ['SLK', 12, 43], ['OS', 37, 50], ['OS', 63, 50], ['SGK', 88, 43], ['SNT', 36, 15], ['SNT', 64, 15]],
  '3-5-2': [['KL', 50, 92], ['STP', 25, 75], ['STP', 50, 76], ['STP', 75, 75], ['SLB', 12, 51], ['DOS', 33, 58], ['OS', 50, 39], ['DOS', 67, 58], ['SGB', 88, 51], ['SNT', 36, 15], ['SNT', 64, 15]],
};
const UYUM = { KL: ['KL'], STP: ['STP', 'DOS', 'SGB', 'SLB'], SLB: ['SLB', 'SLK', 'STP', 'SGB'], SGB: ['SGB', 'SGK', 'STP', 'SLB'], DOS: ['DOS', 'OS', 'STP'], OS: ['OS', 'DOS', 'SLK', 'SGK', 'SNT'], SLK: ['SLK', 'SGK', 'OS', 'SNT', 'SLB'], SGK: ['SGK', 'SLK', 'OS', 'SNT', 'SGB'], SNT: ['SNT', 'SLK', 'SGK', 'OS'] };
function uyum(slot, mevki) { if (slot === mevki) return 1; if (slot === 'KL' || mevki === 'KL') return .4; const i = UYUM[slot].indexOf(mevki); return i === 1 ? .95 : i > 1 ? .9 : .85; }
/* Taktik çarpanları: maç modeli BUNLARI kullanır, Taktik odası da AYNISINI gösterir (Kural 13: taktik etkisi görünür). Model varsayımıdır, gerçek ölçüm değil. */
const ANLAYIS = [{ ad: 'Savunma', hucum: .86, savunma: .84, top: -4 }, { ad: 'Dengeli', hucum: 1, savunma: 1, top: 0 }, { ad: 'Hücum', hucum: 1.14, savunma: 1.12, top: 3 }];
const PRES = [{ ad: 'Düşük', hucum: .96, savunma: .97, kond: -7, top: -3 }, { ad: 'Orta', hucum: 1, savunma: 1, kond: -10, top: 0 }, { ad: 'Yüksek', hucum: 1.07, savunma: .95, kond: -15, top: 3, gecYorgun: 1.12 }];
const TEMPO = [{ ad: 'Yavaş', hucum: .95, savunma: .94, top: 2 }, { ad: 'Normal', hucum: 1, savunma: 1, top: 0 }, { ad: 'Hızlı', hucum: 1.06, savunma: 1.07, top: -1 }];
const DIZ_ETKI = { '4-2-3-1': [1, 1], '4-3-3': [1.03, 1.03], '4-4-2': [1, .99], '3-5-2': [1.02, 1.04] };
function carpanlar(t) { const a = ANLAYIS[t.anlayis], p = PRES[t.pres], m = TEMPO[t.tempo], d = DIZ_ETKI[t.diz]; return { hucum: a.hucum * p.hucum * m.hucum * d[0], savunma: a.savunma * p.savunma * m.savunma * d[1], top: a.top + p.top + m.top, kond: p.kond, gecYorgun: p.gecYorgun || 1 }; }

/* ---------- maç modeli tabanı ----------
   TABAN: Süper Lig 2023-24/24-25/25-26 ortalaması; ev maç başı gol 1,58/1,66/1,44 → 1,55; deplasman 1,22/1,27/1,21 → 1,23
          (iki bağımsız siteyle DOĞRULANDI: ARASTIRMA-G1G2-09ARA/HAKEM.md).
   DILIM: gol dakika payı %, 2025-26 tam sezon (tek kaynak; ilk 17 hafta örneği ±1,5 puan içinde tuttu).
   Şut/korner/faul/kart oranları: 2025-26 tek kaynak (FotMob, sustur.org, AA) — yaklaşık. */
const TABAN = { ev: 1.60, dep: 1.20 }, GUC_K = .045;
/* MAC_TEMPO: maç başına ortak çarpan (ortalama 1, varyans 1/7). Bağımsız Poisson 0-0'ı %5,8 veriyordu (gerçek %9,15); ortak tempo bunu düzeltir. */
const MAC_TEMPO_K = 7;
function gamma(R, k) { const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { const u1 = R() || 1e-12, u2 = R(); x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = R(); if (u < 1 - .0331 * x ** 4 || Math.log(u) < .5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
const DILIM = [12.3, 13.5, 17.2, 15.6, 16.6, 24.6];
const ROL_GOL = { SNT: 1, SLK: .62, SGK: .62, OS: .36, DOS: .16, SLB: .12, SGB: .12, STP: .11, KL: 0 };
const ROL_ASIST = { SLK: .85, SGK: .85, OS: .8, SNT: .45, SLB: .5, SGB: .5, DOS: .42, STP: .1, KL: .02 };
const ROL_KART = { STP: 1.3, DOS: 1.35, SLB: 1.1, SGB: 1.1, OS: 1, SLK: .75, SGK: .75, SNT: .8, KL: .25 };

/* ---------- fikstür (çember yöntemi; ilk yarı + ters ikinci yarı) ---------- */
function fikstur(n) {
  const t = [...Array(n).keys()], ilk = [];
  for (let r = 0; r < n - 1; r++) {
    const h = [];
    for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; const evA = i === 0 ? r % 2 === 0 : i % 2 === 1; h.push(evA ? [a, b] : [b, a]); }
    ilk.push(h); t.splice(1, 0, t.pop());
  }
  return ilk.concat(ilk.map(h => h.map(([a, b]) => [b, a])));
}
const FIK = fikstur(N);

/* ---------- durum ---------- */
let S = null; const setS = x => (S = x);
/* Arayüz kancaları: motor ekranı bilmez, yalnız haber verir */
const UI = { perde: false, odaAc() {}, ciz() {}, ust() {}, adim() {}, gol() {}, bitti() {}, hafta() {} };
function mutlakHafta() { return S.sezonNo * 100 + S.hafta; }
function durum(p) { let d = S.oy[p.id]; if (!d) d = S.oy[p.id] = { moral: 68, kond: 100, form: 6.8, sakat: 0, oyn: 0, mac: 0, gol: 0, asist: 0, soz: false, sonUyari: -99 }; return d; }
function sakat(p, ai) { return !ai && p.ki === S.biz && (S.oy[p.id]?.sakat || 0) > 0; }
/* Anlık reyting (FC 27 fikri: dökümü görünür). Büyük sayı = bu, küçük sayı = taban. */
function dokum(p) { const d = durum(p); const moral = (d.moral - 65) / 10, form = (d.form - 6.8) * 1.6, kond = d.kond < 75 ? -(75 - d.kond) / 6 : 0; const ham = p.reyting + moral + form + kond; return { taban: p.reyting, moral, form, kond, ham, anlik: kirp(Math.round(ham), 35, 99) }; }
function anlik(p) { return p.ki === S.biz ? dokum(p).anlik : p.reyting; }
function ilk11(ki, diz, an, zorunlu = [], ai = false) {
  const slotlar = DIZ[diz], kadro = K[ki].kadro.filter(p => !sakat(p, ai)), sec = new Array(slotlar.length).fill(null), kul = new Set();
  for (const id of zorunlu) { const p = OYUNCU.get(id); if (!p || p.ki !== ki || sakat(p, ai)) continue; let en = -1, ed = -1; slotlar.forEach(([m], i) => { if (sec[i]) return; const d = uyum(m, p.mevki); if (d > ed) { ed = d; en = i; } }); if (en >= 0) { sec[en] = p; kul.add(p.id); } }
  slotlar.forEach(([m], i) => { if (sec[i]) return; const ad = kadro.filter(p => !kul.has(p.id) && p.mevki === m).sort((a, b) => an(b) - an(a))[0]; if (ad) { sec[i] = ad; kul.add(ad.id); } });
  slotlar.forEach(([m], i) => { if (sec[i]) return; const ad = kadro.filter(p => !kul.has(p.id)).sort((a, b) => an(b) * uyum(m, b.mevki) - an(a) * uyum(m, a.mevki))[0]; if (ad) { sec[i] = ad; kul.add(ad.id); } });
  return slotlar.map(([m, x, y], i) => ({ slot: m, x, y, p: sec[i], k: sec[i] ? uyum(m, sec[i].mevki) : 0 }));
}
const aiMemo = new Map();
const aiXI = ki => { if (!aiMemo.has(ki)) aiMemo.set(ki, ilk11(ki, '4-2-3-1', p => p.reyting, [], true)); return aiMemo.get(ki); };
/* Elle diziliş (FC 27 dersi: oyuncunun kurduğu 11 ASLA kendiliğinden sıfırlanmaz). Sakat/eksik yer en iyi uyanla dolar; ilk 11 sözü verilen oyuncu en uygun yere girer. */
function bizXI() {
  const soz = Object.keys(S.oy).filter(id => S.oy[id].soz);
  if (!S.elle || S.elle.diz !== S.takt.diz) return ilk11(S.biz, S.takt.diz, anlik, soz);
  const slotlar = DIZ[S.takt.diz], kul = new Set();
  const sec = slotlar.map((sl, i) => { const p = OYUNCU.get(S.elle.ids[i]); if (p && p.ki === S.biz && !sakat(p) && !kul.has(p.id)) { kul.add(p.id); return p; } return null; });
  soz.forEach(id => { const p = OYUNCU.get(id); if (!p || kul.has(id) || sakat(p)) return; let en = -1, ep = -1e9; slotlar.forEach(([m], i) => { const q = sec[i]; if (q && soz.includes(q.id)) return; const puan = uyum(m, p.mevki) * 100 - (q ? anlik(q) * uyum(m, q.mevki) : 0) / 10; if (puan > ep) { ep = puan; en = i; } }); if (en >= 0) { if (sec[en]) kul.delete(sec[en].id); sec[en] = p; kul.add(p.id); } });
  slotlar.forEach(([m], i) => { if (sec[i]) return; const ad = K[S.biz].kadro.filter(p => !kul.has(p.id) && !sakat(p)).sort((a, b) => anlik(b) * uyum(m, b.mevki) - anlik(a) * uyum(m, a.mevki))[0]; if (ad) { sec[i] = ad; kul.add(ad.id); } });
  return slotlar.map(([m, x, y], i) => ({ slot: m, x, y, p: sec[i], k: sec[i] ? uyum(m, sec[i].mevki) : 0 }));
}
function elleKur() { if (!S.elle || S.elle.diz !== S.takt.diz) S.elle = { diz: S.takt.diz, ids: bizXI().map(x => (x.p ? x.p.id : null)) }; }
function guc(xi, an) { let t = 0; xi.forEach(s => { if (s.p) t += an(s.p) * s.k; }); return t / 11; }
function beklenen(ev, dep, ai = false) {
  const xe = !ai && ev === S.biz ? bizXI() : aiXI(ev), xd = !ai && dep === S.biz ? bizXI() : aiXI(dep);
  const an = p => (!ai && p.ki === S.biz ? anlik(p) : p.reyting);
  const ge = guc(xe, an), gd = guc(xd, an);
  let lev = TABAN.ev * Math.exp(GUC_K * (ge - gd)), ldep = TABAN.dep * Math.exp(GUC_K * (gd - ge)), top = 50 + (ge - gd) * .9 + 1.5;
  if (!ai) { const c = carpanlar(S.takt); if (ev === S.biz) { lev *= c.hucum; ldep *= c.savunma; top += c.top; } if (dep === S.biz) { ldep *= c.hucum; lev *= c.savunma; top -= c.top; } }
  return { lev, ldep, ge, gd, xe, xd, top: kirp(top, 32, 68) };
}
function siralama(tablo = S.tablo) { return K.map((k, i) => i).sort((a, b) => { const x = tablo[a], y = tablo[b]; return y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || K[a].ad.localeCompare(K[b].ad, 'tr'); }); }
const siraNo = ki => siralama().indexOf(ki) + 1;
function siradaki() { const h = S.asama === 'bitti' ? S.hafta + 1 : S.hafta; if (h > HAFTA_SAYI || S.asama === 'sezonsonu') return null; const f = FIK[h - 1].find(([a, b]) => a === S.biz || b === S.biz); return { h, ev: f[0], dep: f[1], rakip: f[0] === S.biz ? f[1] : f[0], ic: f[0] === S.biz }; }
const ortMoral = () => { const k = K[S.biz].kadro; return k.reduce((s, p) => s + durum(p).moral, 0) / k.length; };
const moralAd = v => v >= 80 ? 'Çok yüksek' : v >= 68 ? 'Yüksek' : v >= 55 ? 'Normal' : v >= 42 ? 'Düşük' : 'Çok düşük';
function gucSirasi() { const g = K.map((k, i) => ({ i, g: i === S.biz ? guc(bizXI(), anlik) : guc(aiXI(i), p => p.reyting) })).sort((a, b) => b.g - a.g); return g.findIndex(x => x.i === S.biz) + 1; }
function hedef(sira) { return sira === 1 ? 'şampiyonluk' : sira <= 4 ? 'Avrupa kupalarına katılmak' : sira <= 9 ? 'ilk 10' : 'ligde kalmak'; }

function yeniOyun() {
  S = { surum: 1, tohum: 20261214, sezon: '2026-27', sezonNo: 0, hafta: 1, asama: 'hazirlik', biz: 0,
    takt: { diz: '4-2-3-1', anlayis: 1, pres: 1, tempo: 1 },
    tablo: K.map(() => ({ o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] })), oncekiSira: null,
    sonuclar: {}, oy: {}, mesajlar: [], mesajNo: 0, sonMac: null, canli: null, hiz: 1 };
  sezonHedefi();
  return S;
}
function sezonHedefi() {
  const s = gucSirasi();
  mesajEkle({ tur: 'yonetim', kim: 'Yönetim kurulu', baslik: `Sezon hedefi: ${hedef(s)}`, metin: `Kadromuz ilk 11 gücünde ligde ${s}. sırada. Yönetim bu sezon ${hedef(s)} bekliyor.`, secenek: [{ ad: 'Anlaşıldı', ana: 1 }] });
}
function mesajEkle(m) { m.id = 'm' + (++S.mesajNo); S.mesajlar.push(m); }
function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch (e) { /* kayıt yapılamadı */ } }
function yukle() { try { const s = JSON.parse(localStorage.getItem(KAYIT)); if (s && s.surum === 1 && s.tablo && s.tablo.length === N) return s; } catch (e) { /* bozuk kayıt */ } return null; }

/* ---------- maç üretimi (dakika dakika) ---------- */
function macUret(evKi, depKi, tohum, ayrinti = true, ai = false) {
  const R = rng(tohum), B = beklenen(evKi, depKi, ai);
  const s1 = 1 + Math.floor(R() * 4), s2 = 4 + Math.floor(R() * 7), dak = [], kova = [], tempo = gamma(R, MAC_TEMPO_K) / MAC_TEMPO_K;
  for (let m = 1; m <= 45; m++) { dak.push(m + "'"); kova.push(m <= 15 ? 0 : m <= 30 ? 1 : 2); }
  for (let e = 1; e <= s1; e++) { dak.push(`45+${e}'`); kova.push(2); }
  const ilkYariSon = dak.length - 1;
  for (let m = 46; m <= 90; m++) { dak.push(m + "'"); kova.push(m <= 60 ? 3 : m <= 75 ? 4 : 5); }
  for (let e = 1; e <= s2; e++) { dak.push(`90+${e}'`); kova.push(5); }
  const kovaDak = [15, 15, 15 + s1, 15, 15, 15 + s2], L = dak.length;
  const ag = kova.map(k => DILIM[k] / 100 / kovaDak[k]);
  const dkNo = t => { const l = dak[t]; return parseInt(l, 10); };
  const an = p => (!ai && p.ki === S.biz ? anlik(p) : p.reyting);
  const T = [{ ki: evKi, l: B.lev * tempo, xi: B.xe }, { ki: depKi, l: B.ldep * tempo, xi: B.xd }];
  for (const tm of T) {
    tm.saha = tm.xi.filter(s => s.p).map(s => ({ p: s.p, rol: s.slot }));
    const ids = new Set(tm.saha.map(x => x.p.id));
    tm.yedek = K[tm.ki].kadro.filter(p => !ids.has(p.id) && !sakat(p, ai));
    tm.kirmizi = 0; tm.degisim = 0;
    tm.degDak = [0, 1, 2].map(() => 58 + Math.floor(R() * 25)).sort((a, b) => a - b);
  }
  const ol = [], skor = [0, 0], ist = { sut: [0, 0], isabet: [0, 0], korner: [0, 0], faul: [0, 0], sari: [0, 0], kirmizi: [0, 0] };
  const puan = new Map(), kart = new Map(), topIz = [];
  const P = p => { let x = puan.get(p.id); if (!x) { x = { p, v: 6.3 + (R() - .5) * .8, gol: 0, asist: 0 }; puan.set(p.id, x); } return x; };
  T.forEach(tm => tm.saha.forEach(x => P(x.p)));
  const carpBiz = ai ? null : carpanlar(S.takt);
  const sec = (l, f) => secAgirlik(R, l, f);
  const ekle = o => { ol.push(o); return o; };
  const golAgirlik = x => (ROL_GOL[x.rol] ?? .1) * Math.pow(x.p.hucum / 70, 2);
  function degistir(tm, s, t, cik, zorunlu) {
    if (!zorunlu && tm.degisim >= 3) return false;
    const giren = tm.degisim < 5 ? tm.yedek.filter(p => p.mevki !== 'KL').sort((a, b) => an(b) * uyum(cik.rol, b.mevki) - an(a) * uyum(cik.rol, a.mevki))[0] : null;
    if (!giren) { if (zorunlu) tm.saha = tm.saha.filter(x => x !== cik); return false; }
    tm.yedek = tm.yedek.filter(p => p !== giren); tm.saha = tm.saha.map(x => (x === cik ? { p: giren, rol: cik.rol } : x)); tm.degisim++;
    P(giren); ekle({ t, tip: 'degisiklik', s, ad: giren.ad, cikan: cik.p.ad, akis: 1 });
    return true;
  }
  ekle({ t: 0, tip: 'basla', akis: 1, onem: 1 });
  for (let t = 0; t < L; t++) {
    const dk = dkNo(t), uz = dak[t].includes('+');
    let olTaraf = -1, olTip = '';
    for (let s = 0; s < 2; s++) {
      const o = 1 - s, tm = T[s];
      if (!tm.saha.length) continue;
      let l = tm.l * ag[t] * Math.pow(.72, tm.kirmizi) * Math.pow(1.22, T[o].kirmizi);
      if (dk > 60) { const f = skor[s] - skor[o]; if (f < 0) l *= 1.15; else if (f > 0) l *= .92; }
      if (carpBiz && dk > 70 && T[o].ki === S.biz && carpBiz.gecYorgun > 1) l *= carpBiz.gecYorgun;
      if (R() < l) {
        const pen = R() < .081, atan = sec(tm.saha, golAgirlik);
        let asist = null;
        if (!pen && R() < .72) { const dig = tm.saha.filter(x => x !== atan); if (dig.length) asist = sec(dig, x => (ROL_ASIST[x.rol] ?? .2) * Math.pow(x.p.orta / 70, 2)); }
        skor[s]++; ist.sut[s]++; ist.isabet[s]++;
        P(atan.p).gol++; P(atan.p).v += 1.05; if (asist) { P(asist.p).asist++; P(asist.p).v += .65; }
        T[o].saha.forEach(x => { if (x.rol === 'KL' || HAT[x.rol] === 'DEF') P(x.p).v -= .22; });
        ekle({ t, tip: 'gol', s, ad: atan.p.ad, id: atan.p.id, asist: asist ? asist.p.ad : null, pen, sk: [skor[0], skor[1]], akis: 1, onem: 1 });
        olTaraf = s; olTip = 'gol';
      } else if (R() < l * 7.4) {
        ist.sut[s]++;
        const sutcu = sec(tm.saha, x => (x.rol === 'KL' ? 0 : golAgirlik(x) + .03)), kl = T[o].saha.find(x => x.rol === 'KL');
        if (R() < .26) { ist.isabet[s]++; if (kl) P(kl.p).v += .12; ekle({ t, tip: 'kurtaris', s, ad: sutcu.p.ad, kl: kl ? kl.p.ad : null, akis: 1, onem: R() < .35 ? 1 : 0 }); }
        else if (R() < .07) ekle({ t, tip: 'direk', s, ad: sutcu.p.ad, akis: 1, onem: 1 });
        else if (R() < .35) ekle({ t, tip: 'disari', s, ad: sutcu.p.ad, akis: 1 });
        else ekle({ t, tip: 'sut0', s });
        if (olTaraf < 0) { olTaraf = s; olTip = 'sut'; }
      }
      if (R() < (tm.l / 1.39) * 4.72 / L) { ist.korner[s]++; ekle({ t, tip: 'korner', s, akis: R() < .5 ? 1 : 0 }); if (olTaraf < 0) { olTaraf = s; olTip = 'korner'; } }
      if (R() < 13.6 / L) {
        ist.faul[s]++;
        const yapan = sec(tm.saha, x => ROL_KART[x.rol] ?? 1), r = R();
        if (r < .178) {
          if (kart.get(yapan.p.id) && R() < .3) { ist.sari[s]++; ist.kirmizi[s]++; tm.kirmizi++; P(yapan.p).v -= 1.5; tm.saha = tm.saha.filter(x => x !== yapan); ekle({ t, tip: 'kirmizi', s, ad: yapan.p.ad, ikinci: 1, akis: 1, onem: 1 }); }
          else if (kart.get(yapan.p.id)) ekle({ t, tip: 'faul', s }); /* sarılı oyuncu: hakem ikinci sarıyı her faulde vermez */
          else { kart.set(yapan.p.id, 1); ist.sari[s]++; P(yapan.p).v -= .3; ekle({ t, tip: 'sari', s, ad: yapan.p.ad, akis: 1 }); }
        } else if (r < .1824) { ist.kirmizi[s]++; tm.kirmizi++; P(yapan.p).v -= 1.6; tm.saha = tm.saha.filter(x => x !== yapan); ekle({ t, tip: 'kirmizi', s, ad: yapan.p.ad, akis: 1, onem: 1 }); }
        else ekle({ t, tip: 'faul', s });
      }
      if (R() < .29 * .22 / 2 / L) { const atan = sec(tm.saha, x => (x.rol === 'KL' ? 0 : golAgirlik(x) + .05)); ist.sut[s]++; ekle({ t, tip: 'penkacti', s, ad: atan.p.ad, akis: 1, onem: 1 }); }
      if (ayrinti && !ai && tm.ki === S.biz && R() < .12 / L) {
        const adaylar = tm.saha.filter(x => x.rol !== 'KL');
        if (adaylar.length) { const kurban = sec(adaylar, () => 1); ekle({ t, tip: 'sakat', s, ad: kurban.p.ad, id: kurban.p.id, akis: 1, onem: 1 }); degistir(tm, s, t, kurban, true); }
      }
      while (!uz && tm.degisim < 3 && dk >= tm.degDak[tm.degisim]) {
        const cik = tm.saha.filter(x => x.rol !== 'KL').sort((a, b) => P(a.p).v - P(b.p).v)[0];
        if (!cik || !degistir(tm, s, t, cik, false)) { tm.degDak[tm.degisim] = 999; break; }
      }
    }
    const yan = olTaraf >= 0 ? olTaraf : (R() * 100 < B.top ? 0 : 1);
    let x, y = .18 + R() * .64, teh = 0;
    if (olTip === 'gol') { x = .965; y = .5; teh = 1; } else if (olTip === 'sut') { x = .8 + R() * .12; y = .3 + R() * .4; teh = 1; } else if (olTip === 'korner') { x = .985; y = R() < .5 ? .04 : .96; teh = 1; } else x = .3 + R() * .48;
    if (yan === 1) x = 1 - x;
    topIz.push([+x.toFixed(3), +y.toFixed(3), yan, teh]);
    if (t === ilkYariSon) ekle({ t, tip: 'devre', sk: [skor[0], skor[1]], akis: 1, onem: 1 });
  }
  ekle({ t: L - 1, tip: 'bitis', sk: [skor[0], skor[1]], akis: 1, onem: 1 });
  const son = skor[0] > skor[1] ? 0 : skor[0] < skor[1] ? 1 : -1;
  for (const x of puan.values()) { const s = x.p.ki === evKi ? 0 : 1; if (son === s) x.v += .3; else if (son === 1 - s) x.v -= .3; x.v = kirp(x.v, 4.5, 10); }
  return { ev: evKi, dep: depKi, dak, kova, skor, ist, ol, topIz, puan: [...puan.values()].map(x => ({ id: x.p.id, ki: x.p.ki, v: +x.v.toFixed(1), gol: x.gol, asist: x.asist })) };
}
/* Bir dakikaya kadar istatistik — maç sonu değeri macUret'in ist'i ile BİREBİR aynı olmalı (sınamada ölçülür). */
function istatAn(c, t) {
  const r = { sut: [0, 0], isabet: [0, 0], korner: [0, 0], faul: [0, 0], sari: [0, 0], kirmizi: [0, 0], top: [0, 0] };
  for (const o of c.ol) {
    if (o.t > t || o.s === undefined) continue; const s = o.s;
    if (o.tip === 'gol' || o.tip === 'kurtaris') { r.sut[s]++; r.isabet[s]++; }
    else if (o.tip === 'direk' || o.tip === 'disari' || o.tip === 'sut0' || o.tip === 'penkacti') r.sut[s]++;
    else if (o.tip === 'korner') r.korner[s]++;
    else if (o.tip === 'faul') r.faul[s]++;
    else if (o.tip === 'sari') { r.faul[s]++; r.sari[s]++; }
    else if (o.tip === 'kirmizi') { r.faul[s]++; r.kirmizi[s]++; if (o.ikinci) r.sari[s]++; }
  }
  for (let i = 0; i <= t && i < c.topIz.length; i++) r.top[c.topIz[i][2]]++;
  return r;
}
const skorAn = (c, t) => { const s = [0, 0]; c.ol.forEach(o => { if (o.tip === 'gol' && o.t <= t) s[o.s]++; }); return s; };
function momentumHesap(m) {
  const v = new Array(m.dak.length).fill(0);
  m.topIz.forEach(([x, y, yan, teh], t) => { v[t] += (yan === 0 ? 1 : -1) * (teh ? .55 : .18); });
  const W = { gol: 1, kurtaris: .7, direk: .75, disari: .45, sut0: .35, korner: .4, penkacti: .8 };
  m.ol.forEach(o => { if (W[o.tip]) v[o.t] += (o.s === 0 ? 1 : -1) * W[o.tip]; });
  return v.map((_, t) => { let s = 0, n = 0; for (let k = Math.max(0, t - 2); k <= t; k++) { s += v[k]; n++; } return +(s / n).toFixed(2); });
}

/* ---------- akış: maça çık → canlı → bitir → sonraki hafta ---------- */
let saat = null;
function tohumHafta(h, i) { return S.tohum + h * 7919 + i * 104729 + S.sezonNo * 31337; }
function macaCik() {
  const n = siradaki(); if (!n || S.asama !== 'hazirlik') return;
  const i = FIK[n.h - 1].findIndex(([a, b]) => a === n.ev && b === n.dep);
  const m = macUret(n.ev, n.dep, tohumHafta(n.h, i), true);
  S.canli = { ...m, h: n.h, t: -1, hiz: S.hiz || 1, kip: 'onemli', bitti: false, mom: momentumHesap(m) };
  S.asama = 'canli'; kaydet();
  UI.odaAc('mac', true); basla();
}
function basla() { clearInterval(saat); const c = S.canli; if (!c || c.bitti) return; saat = setInterval(adim, Math.round(420 / (c.hiz || 1))); }
function adim() {
  const c = S.canli; if (!c || c.bitti) { clearInterval(saat); return; } if (UI.perde) return;
  if (c.t >= c.dak.length - 1) { bitir(); return; }
  c.t++;
  const yeni = c.ol.filter(o => o.t === c.t);
  UI.adim(yeni);
  const g = yeni.find(o => o.tip === 'gol'); if (g) UI.gol(g, c);
  if (c.t % 6 === 0) kaydet();
}
function sonucaAtla() { const c = S.canli; if (!c || c.bitti) return; clearInterval(saat); c.t = c.dak.length - 1; bitir(); }
function tabloIsle(T, ev, dep, eg, dg) {
  const a = T[ev], b = T[dep]; a.o++; b.o++; a.a += eg; a.y += dg; b.a += dg; b.y += eg;
  if (eg > dg) { a.g++; b.m++; a.p += 3; a.form.push('G'); b.form.push('M'); } else if (eg < dg) { b.g++; a.m++; b.p += 3; a.form.push('M'); b.form.push('G'); } else { a.b++; b.b++; a.p++; b.p++; a.form.push('B'); b.form.push('B'); }
  a.form = a.form.slice(-5); b.form = b.form.slice(-5);
}
function bitir() {
  const c = S.canli; if (!c || c.bitti) return;
  clearInterval(saat); c.t = c.dak.length - 1; c.bitti = true;
  const h = c.h, bizT = c.ev === S.biz ? 0 : 1;
  S.oncekiSira = siralama();
  tabloIsle(S.tablo, c.ev, c.dep, c.skor[0], c.skor[1]);
  const sonuclar = [{ ev: c.ev, dep: c.dep, eg: c.skor[0], dg: c.skor[1] }];
  FIK[h - 1].forEach(([a, b], i) => { if (a === c.ev && b === c.dep) return; const m = macUret(a, b, tohumHafta(h, i), false); tabloIsle(S.tablo, a, b, m.skor[0], m.skor[1]); sonuclar.push({ ev: a, dep: b, eg: m.skor[0], dg: m.skor[1] }); });
  S.sonuclar[h] = sonuclar;
  const sonuc = c.skor[bizT] > c.skor[1 - bizT] ? 'G' : c.skor[0] === c.skor[1] ? 'B' : 'M';
  const carp = carpanlar(S.takt), oyn = new Set();
  c.puan.filter(x => x.ki === S.biz).forEach(x => { const p = OYUNCU.get(x.id), d = durum(p); oyn.add(x.id); d.mac++; d.gol += x.gol; d.asist += x.asist; d.form = +(d.form * .6 + x.v * .4).toFixed(2); d.kond = kirp(d.kond + carp.kond, 30, 100); d.oyn = 0; d.soz = false; });
  K[S.biz].kadro.forEach(p => { const d = durum(p); if (!oyn.has(p.id)) d.oyn++; d.moral = kirp(d.moral + (sonuc === 'G' ? 4 : sonuc === 'M' ? -4 : 0), 20, 100); });
  mesajEkle(basinMesaji(sonuc, c));
  const R = rng(S.tohum + h * 13 + S.sezonNo * 7);
  c.ol.filter(o => o.tip === 'sakat').forEach(o => { const hf = 1 + Math.floor(R() * 4); Object.assign(durum(OYUNCU.get(o.id)), { sakat: hf, sakatH: h }); /* o hafta sayılmaz: yazılan hafta kadar maç kaçar */ mesajEkle({ tur: 'saglik', kim: 'Sağlık ekibi', baslik: `${kisaAd(o.ad)} ${hf} hafta yok`, metin: `Maçta sakatlandı, ${hf} hafta oynayamayacak. İlk 11'de yerine en uygun oyuncu girer.`, secenek: [{ ad: 'Anlaşıldı', ana: 1 }] }); });
  S.sonMac = { hafta: h, ev: c.ev, dep: c.dep, skor: c.skor.slice(), sonuc, olaylar: c.ol.filter(o => o.tip === 'gol' || o.tip === 'kirmizi').map(o => ({ s: o.s, tip: o.tip, ad: o.ad, lab: c.dak[o.t], pen: o.pen })) };
  S.asama = 'bitti'; kaydet();
  UI.bitti();
}
function sonrakiHafta() {
  if (S.asama !== 'bitti') return;
  S.hafta++; S.canli = null;
  K[S.biz].kadro.forEach(p => { const d = durum(p); d.kond = kirp(d.kond + 14, 30, 100); if (d.sakat > 0 && d.sakatH !== S.hafta - 1) d.sakat--; });
  formaIsteyen();
  S.asama = S.hafta > HAFTA_SAYI ? 'sezonsonu' : 'hazirlik';
  kaydet(); UI.hafta();
}
function yeniSezon() {
  S.sezonNo++; const y = 2026 + S.sezonNo; S.sezon = `${y}-${String(y + 1).slice(2)}`;
  S.hafta = 1; S.asama = 'hazirlik'; S.tablo = K.map(() => ({ o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] })); S.oncekiSira = null; S.sonuclar = {}; S.sonMac = null; S.canli = null;
  Object.values(S.oy).forEach(d => { d.mac = 0; d.gol = 0; d.asist = 0; d.sakat = 0; d.kond = 100; });
  sezonHedefi(); kaydet(); UI.hafta();
}
function formaIsteyen() {
  const now = mutlakHafta(), xi = new Set(bizXI().filter(s => s.p).map(s => s.p.id));
  const aday = K[S.biz].kadro.filter(p => { const d = durum(p), k = karakter(p); return !xi.has(p.id) && k.hirs >= 15 && d.oyn >= 2 && !d.sakat && !d.soz && now - d.sonUyari >= 4 && p.reyting >= 72; }).sort((a, b) => b.reyting - a.reyting)[0];
  if (!aday) return;
  const d = durum(aday); d.sonUyari = now;
  mesajEkle({ tur: 'oyuncu', kim: aday.ad, baslik: 'Forma istiyorum', metin: `Son ${d.oyn} maçta oynamadı. Hırslı biri (hırs ${karakter(aday).hirs}/20), seninle konuşmak istiyor.`, secenek: [{ ad: 'Sonraki maç ilk 11', ana: 1, etki: 'soz:' + aday.id }, { ad: 'Sabırlı ol', etki: 'sabir:' + aday.id }] });
}
function basinMesaji(sonuc, c) {
  const rk = K[c.ev === S.biz ? c.dep : c.ev].ad, sk = `${c.skor[0]}-${c.skor[1]}`, ort = { tur: 'basin', kim: 'Basın toplantısı' };
  if (sonuc === 'G') return { ...ort, baslik: `${rk} galibiyeti`, metin: `${sk} galibiyetin ardından mikrofonlar sende. Cevabın oyuncuları kişiliklerine göre etkiler.`, secenek: [{ ad: 'Gurur duyuyorum', ana: 1, etki: 'ovgu' }, { ad: 'Daha işimiz çok', etki: 'ayak' }] };
  if (sonuc === 'M') return { ...ort, baslik: `${rk} yenilgisi`, metin: `${sk} yenilginin ardından mikrofonlar sende. Cevabın oyuncuları kişiliklerine göre etkiler.`, secenek: [{ ad: 'Sorumluluk benim', ana: 1, etki: 'ustlen' }, { ad: 'Oyunculardan beklentim yüksek', etki: 'yuklen' }] };
  return { ...ort, baslik: `${rk} ile beraberlik`, metin: `${sk} beraberliğin ardından mikrofonlar sende. Cevabın oyuncuları kişiliklerine göre etkiler.`, secenek: [{ ad: 'Olumlu bakıyorum', ana: 1, etki: 'olumlu' }, { ad: 'Kazanmalıydık', etki: 'hirs' }] };
}
function etkiUygula(e) {
  if (!e) return '';
  const [tur, arg] = e.split(':'), kadro = K[S.biz].kadro;
  const deg = (f, dx) => { let n = 0; kadro.forEach(p => { if (f(karakter(p))) { const d = durum(p); d.moral = kirp(d.moral + dx, 20, 100); n++; } }); return n; };
  if (tur === 'ovgu') { deg(() => 1, 3); const n = deg(k => k.mizac >= 14, 1); return `Takım morali +3${n ? ` · duygusal ${n} oyuncu +1 daha` : ''}`; }
  if (tur === 'ayak') { const a = deg(k => k.profesyonellik >= 14 || k.hirs >= 14, 2), b = deg(k => k.profesyonellik < 14 && k.hirs < 14, -1); return `Profesyonel ya da hırslı ${a} oyuncu +2 · diğer ${b} oyuncu −1`; }
  if (tur === 'ustlen') { deg(() => 1, 2); const n = deg(k => k.sadakat >= 14, 1); return `Takım morali +2${n ? ` · kulübüne bağlı ${n} oyuncu +1 daha` : ''}`; }
  if (tur === 'yuklen') { const a = deg(k => k.profesyonellik >= 14, 2), b = deg(k => k.mizac >= 14, -5), c = deg(k => k.profesyonellik < 14 && k.mizac < 14, -2); return `Profesyonel ${a} oyuncu +2 · duygusal ${b} oyuncu −5 · diğer ${c} oyuncu −2`; }
  if (tur === 'olumlu') { deg(() => 1, 1); return 'Takım morali +1'; }
  if (tur === 'hirs') { const a = deg(k => k.hirs >= 14, 3); return `Hırslı ${a} oyuncu +3 · diğerleri değişmedi`; }
  if (tur === 'soz') { const p = OYUNCU.get(arg), d = durum(p); d.soz = true; d.moral = kirp(d.moral + 6, 20, 100); return `${kisaAd(p.ad)} morali +6 · sonraki maçta ilk 11'de`; }
  if (tur === 'sabir') { const p = OYUNCU.get(arg), d = durum(p), k = karakter(p); const dx = k.profesyonellik >= 14 ? 0 : k.mizac >= 14 ? -6 : -3; d.moral = kirp(d.moral + dx, 20, 100); return `${kisaAd(p.ad)} morali ${dx === 0 ? 'değişmedi (profesyonel, anlayışla karşıladı)' : '−' + Math.abs(dx)}`; }
  return '';
}

function sinama() {
  const out = [], yaz = s => out.push(s), ok = (k, m) => yaz(`${k ? 'TAMAM ' : 'HATA  '} ${m}`);
  /* 1. fikstür */
  const say = K.map(() => ({ ev: 0, dep: 0, seri: 0, enSeri: 0, son: null })), ikili = new Map();
  FIK.forEach(h => { const g = new Set(); h.forEach(([a, b]) => { g.add(a); g.add(b); say[a].ev++; say[b].dep++; [[a, 'E'], [b, 'D']].forEach(([x, y]) => { const s = say[x]; s.seri = s.son === y ? s.seri + 1 : 1; s.son = y; s.enSeri = Math.max(s.enSeri, s.seri); }); const k = a + '>' + b; ikili.set(k, (ikili.get(k) || 0) + 1); }); if (g.size !== N) ok(false, 'bir haftada takım eksik/fazla'); });
  ok(FIK.length === HAFTA_SAYI, `fikstür ${FIK.length} hafta (beklenen ${HAFTA_SAYI})`);
  ok(say.every(s => s.ev === N - 1 && s.dep === N - 1), `her takım ${N - 1} iç + ${N - 1} dış saha`);
  ok([...ikili.values()].every(v => v === 1) && ikili.size === N * (N - 1), 'her ikili bir kez iç, bir kez dış saha');
  const enSeri = Math.max(...say.map(s => s.enSeri)); ok(enSeri <= 3, `en uzun üst üste iç/dış saha serisi: ${enSeri}`);
  /* 2. istatistik tutarlılığı: dakika dakika toplanan = maç sonu */
  let tutarsiz = 0;
  for (let i = 0; i < 200; i++) { const m = macUret(i % N, (i * 7 + 3) % N === i % N ? (i + 1) % N : (i * 7 + 3) % N, 5000 + i, true, true); const r = istatAn(m, m.dak.length - 1); ['sut', 'isabet', 'korner', 'faul', 'sari', 'kirmizi'].forEach(k => { if (r[k][0] !== m.ist[k][0] || r[k][1] !== m.ist[k][1]) tutarsiz++; }); const g = skorAn(m, m.dak.length - 1); if (g[0] !== m.skor[0] || g[1] !== m.skor[1]) tutarsiz++; if (m.ol.filter(o => o.tip === 'gol' && o.s === 0).length !== m.skor[0]) tutarsiz++; }
  ok(tutarsiz === 0, `200 maçta canlı istatistik = maç sonu istatistiği (tutarsız ${tutarsiz})`);
  /* 3. gerçekçilik: 100 sezon, bütün takımlar taban reytingle (taktiksiz) */
  const SZ = 100; let mac = 0, gol = 0, ev = 0, ber = 0, s00 = 0, u25 = 0, kg = 0, g90 = 0, sut = 0, isa = 0, kor = 0, sari = 0, kir = 0; const kv = [0, 0, 0, 0, 0, 0]; const tp = []; let tabloHata = 0;
  for (let sz = 0; sz < SZ; sz++) {
    const T = K.map(() => ({ o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] }));
    FIK.forEach((h, hi) => h.forEach(([a, b], i) => {
      const m = macUret(a, b, 777 + sz * 100003 + hi * 7919 + i * 104729, false, true), [x, y] = m.skor;
      tabloIsle(T, a, b, x, y); mac++; gol += x + y; if (x > y) ev++; else if (x === y) ber++; if (!x && !y) s00++; if (x + y > 2) u25++; if (x && y) kg++;
      m.ol.forEach(o => { if (o.tip === 'gol') { kv[m.kova[o.t]]++; if (m.dak[o.t].startsWith('90+')) g90++; } });
      sut += m.ist.sut[0] + m.ist.sut[1]; isa += m.ist.isabet[0] + m.ist.isabet[1]; kor += m.ist.korner[0] + m.ist.korner[1]; sari += m.ist.sari[0] + m.ist.sari[1]; kir += m.ist.kirmizi[0] + m.ist.kirmizi[1];
    }));
    const tg = T.reduce((s, r) => s + r.g, 0), tm = T.reduce((s, r) => s + r.m, 0), ta = T.reduce((s, r) => s + r.a, 0), ty = T.reduce((s, r) => s + r.y, 0);
    if (tg !== tm || ta !== ty || T.some(r => r.o !== HAFTA_SAYI || r.g + r.b + r.m !== r.o || r.p !== 3 * r.g + r.b)) tabloHata++;
    const s = siralama(T); tp.push(T[s[0]].p);
  }
  ok(tabloHata === 0, `puan tablosu tutarlılığı ${SZ} sezonda (hata ${tabloHata})`);
  const yz = x => 100 * x / mac, gs = gol;
  const sat = (ad, v, hedef, alt, ust, kaynak) => yaz(`${v >= alt && v <= ust ? 'UYUMLU' : 'SAPMA '}  ${ad.padEnd(26)} oyun ${v.toFixed(2).padStart(6)}   gerçek ${hedef}   kabul [${+alt.toFixed(2)}–${+ust.toFixed(2)}]   ${kaynak}`);
  yaz(''); yaz(`GERÇEKÇİLİK — ${SZ} sezon, ${mac} maç (bütün takımlar taban reyting, taktik yok)`);
  sat('Maç başı gol', gs / mac, '2,65 / 2,94 / 2,79', 2.6, 3.0, 'doğrulandı (2 kaynak)');
  sat('Ev sahibi galibiyet %', yz(ev), '42,2 / 48,4 / 45,5', 41, 49.5, 'doğrulandı');
  sat('Beraberlik %', yz(ber), '29,1 / 23,4 / 26,3', 22.5, 30, 'doğrulandı');
  sat('Deplasman galibiyet %', yz(mac - ev - ber), '28,8 / 28,1 / 28,2', 26.5, 30.5, 'doğrulandı');
  sat('0-0 %', yz(s00), '9,15 (25-26)', 6.5, 11.5, 'tek kaynak');
  sat('2,5 üst %', yz(u25), '52,9 (25-26)', 48, 58, 'tek kaynak');
  sat('KG var %', yz(kg), '54,6 (25-26)', 49, 60, 'tek kaynak');
  ['0-15', '16-30', '31-45+', '46-60', '61-75', '76-90+'].forEach((d, i) => sat(`Gol dilimi ${d} %`, 100 * kv[i] / gs, tr1(DILIM[i]), DILIM[i] - 2, DILIM[i] + 2, 'tek kaynak (25-26)'));
  sat('90+ gol payı %', 100 * g90 / gs, '8,58 (23-24)', 5, 11, 'tek kaynak (TFF)');
  sat('Takım maç başı isabetli şut', isa / mac / 2, '4,25 (25-26)', 3.6, 4.9, 'tek kaynak (FotMob)');
  sat('Maç başı korner', kor / mac, '9,44 (25-26)', 8.4, 10.4, 'tek kaynak (FotMob)');
  sat('Maç başı sarı kart', sari / mac, '4,63 (25-26)', 4.1, 5.2, 'tek kaynak');
  sat('Maç başı kırmızı kart', kir / mac, '0,22 (25-26)', .14, .3, 'tek kaynak');
  yaz(`Bilgi: takım maç başı şut ${tr1(sut / mac / 2)} (gerçek kaynakta bulunamadı, karşılaştırılmadı)`);
  tp.sort((a, b) => a - b); yaz(`Bilgi: şampiyon puanı medyan ${tp[SZ >> 1]} (en az ${tp[0]}, en çok ${tp[SZ - 1]}) — gerçek karşılaştırma yapılmadı`);
  yaz(''); yaz('İLK 11 GÜCÜ (4-2-3-1, taban, mevki uyumuyla):'); K.map((k, i) => ({ k, g: guc(aiXI(i), p => p.reyting) })).sort((a, b) => b.g - a.g).forEach((x, i) => yaz(`  ${String(i + 1).padStart(2)}. ${x.k.ad.padEnd(18)} ${tr1(x.g)}`));
  document.body.insertAdjacentHTML('beforeend', `<pre id="sinama">${esc(out.join('\n'))}</pre>`);
  window.SINAMA = out;
}

const anlikHam = anlik; /* 22 Ara: yeni motorla aynı ad (eski kipte yuvarlama yok) */
export { anlikHam, ANLAYIS, DEKUPE, DILIM, DIZ, DIZ_ETKI, FIK, GUC_K, HAFTA_SAYI, HAT, HAT_RENK, HAT_SIRA, K, KAYIT, MAC_TEMPO_K, MEVKI_AD, N, OYUNCU, PRES, ROL_ASIST, ROL_GOL, ROL_KART, S, TABAN, TEMPO, UI, ULKE, UYUM, VERI, adim, aiMemo, aiXI, anlik, avYaz, basHarf, basinMesaji, basla, beklenen, bitir, bizXI, carpanlar, deger, dokum, durum, elleKur, esc, etkiUygula, fikstur, formaIsteyen, fotoUrl, gamma, guc, gucSirasi, hedef, ikiRenk, ilk11, isaret, istatAn, kaydet, kirp, kisaAd, lum, macUret, macaCik, mesajEkle, momentumHesap, moralAd, mutlakHafta, ortMoral, parlak, renkFark, rng, sakat, secAgirlik, sezonHedefi, sinama, sinif, siraNo, siradaki, siralama, skorAn, sonrakiHafta, sonucaAtla, tabloIsle, tohumHafta, tr1, tr2, ulke, uyum, yeniOyun, yeniSezon, yukle, setS, karakter, kisilikEtiketleri };
