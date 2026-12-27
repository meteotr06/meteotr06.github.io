

const lum = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
export const karsit = (a, b) => { const x = lum(a) + .05, y = lum(b) + .05; return x > y ? x / y : y / x; };
const koyu = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
 
const EK = new Set(['van', 'von', 'de', 'der', 'den', 'da', 'di', 'do', 'dos', 'das', 'del', 'della', 'la', 'le', 'el', 'al', 'ben', 'bin', 'ter', 'ten', 'mc', 'mac', 'st.', 'saint']), SON = /^(jr\.?|júnior|junior|filho|neto|ii|iii)$/i;
export function sirtAdi(ad) { const w = String(ad || '').trim().split(/\s+/); if (w.length < 2) return w[0] || ''; let i = w.length - 1; if (SON.test(w[i]) && i > 1) i--; while (i > 1 && EK.has(w[i - 1].toLowerCase())) i--; return w.slice(i).join(' '); }
export function kadroYap(J, kisi, { no = {}, foto = {}, ten = {}, yuz = {}, yedek = {} } = {}) {    
  const L = J.kisiler.filter((k) => k.id !== 'hakem').sort((a, b) => (a.id[0] === b.id[0] ? +a.id.slice(1) - +b.id.slice(1) : a.id[0] === 'e' ? -1 : 1)), dolu = { e: new Set(), r: new Set() }, N = {};
  for (const k of L) { const n = +no[k.oid]; if (n > 0 && n < 100 && !dolu[k.id[0]].has(n)) { dolu[k.id[0]].add(n); N[k.id] = n; } }
  for (const t of ['e', 'r']) for (const id of yedek[t] || []) if (+no[id] > 0) dolu[t].add(+no[id]);
  const bos = (s) => { let n = 1; while (dolu[s].has(n)) n++; dolu[s].add(n); return n; }; for (const k of L) if (!N[k.id]) N[k.id] = k.gorev === 'kaleci' && !dolu[k.id[0]].has(1) ? (dolu[k.id[0]].add(1), 1) : bos(k.id[0]);
  return [...L.map((k) => { const p = kisi[k.oid] || {}; return { ad: sirtAdi(p.ad), tamAd: p.ad || '', oid: k.oid, no: N[k.id], noKaynak: +no[k.oid] === N[k.id], takim: k.id[0] === 'e' ? 'ev' : 'dep', mevki: p.mevki || k.gorev, kaleci: k.gorev === 'kaleci', ...(foto[k.oid] ? { foto: foto[k.oid] } : {}), ...(ten[k.oid] != null ? { ten: ten[k.oid] } : {}), ...(yuz[k.oid] || {})   }; }), { ad: 'Hakem', no: 0, takim: 'hakem', ten: .8, sac: 'kir', kafaTur: '13' }];
}
const DESEN = { duz: 0, cubuk: 1, ince: 2, bant: 3, kusak: 4 }, DS = ['cubuk', 'ince', 'yarim', 'kusak', 'bant', 'halka', 'ceyrek', 'v', 'orta', 'kol', 'omuz'];
export function kitYap(ev, dep, evKl, depKl, { ad = ['', ''], dsAd = null } = {}) {
  const eksik = [], bir = (k, a, kl) => { const p = k.p || {}, g = p.govde || k.a, r = p.dr || k.b || g, ds = p.desen || (dsAd ? dsAd(k.ds) : 'duz') || 'duz', d = DESEN[ds]; if (d == null) eksik.push([a, ds]); const yz = ['#f7f6f2', '#14181d', r].sort((x, y) => Math.min(karsit(y, g), d ? karsit(y, r) * 1.2 : 99) - Math.min(karsit(x, g), d ? karsit(x, r) * 1.2 : 99))[0], sort = p.sort || koyu(r, .9), corap = p.corap || koyu(g, .92);
    return { ad: a, govde: g, desen: d || 0, desenN: p.n || 5, desenR: r, kol: p.kol || g, yaka: p.yaka || r, manset: p.manset || r, yan: p.yan || g, serit: r, sort, sortYan: g, corap, corapB: r, yazi: yz, kontur: lum(yz) > .4 ? '#14181d' : '#f7f6f2', eldiven: '#f4f5f3', ...(kl ? { eldivenB: g } : {}) }; };
  return { kit: { ev: bir(ev, ad[0]), dep: bir(dep, ad[1]), evKaleci: bir(evKl, 'kaleci', 1), depKaleci: bir(depKl, 'kaleci', 1), hakem: { ad: 'hakem', govde: '#17181b', desen: 0, desenN: 5, desenR: '#17181b', kol: '#17181b', yaka: '#d8dde0', manset: '#d8dde0', yan: '#2b2d31', serit: '#d8dde0', sort: '#121316', sortYan: '#2b2d31', corap: '#17181b', corapB: '#d8dde0', yazi: '#17181b', kontur: '#17181b', eldiven: '#ffffff' } }, eksik };
}
