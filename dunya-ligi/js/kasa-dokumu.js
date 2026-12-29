

const E = x => String(x == null ? '' : x).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const yuv = x => Math.round(x * 1000) / 1000;

 
export function kasaDokumu(defter, takimId, n = 8) {
  const l = (defter || []).map(h => ({ h, x: ((h && h.hareket) || []).find(y => y && y.takim === takimId) })).filter(r => r.x);
  return l.map((r, i) => {
    const o = l[i - 1], ard = o && Number(o.h.hafta) === Number(r.h.hafta) - 1 && (o.h.sezon || null) === (r.h.sezon || null);
    const son = x => Number.isFinite(Number(x.kasaSon)) && x.kasaSon !== null ? Number(x.kasaSon) : Number(x.kasa);    
    const k = son(r.x), ok = o ? son(o.x) : NaN, net = Number(r.x.net);
    const d = ard && [k, ok, net].every(Number.isFinite) ? yuv(k - ok - net) : null;
    return { hafta: Number(r.h.hafta), sezon: r.h.sezon || null, sonuc: r.x.sonuc || '', gelir: Number(r.x.gelir) || 0, gider: Number(r.x.gider) || 0, net: Number.isFinite(net) ? net : 0, kasa: Number.isFinite(k) ? k : null, diger: d != null && Math.abs(d) >= 0.005 ? d : d === null ? null : 0 };
  }).slice(-n).reverse();
}

 
export function kasaDokumuHTML(satirlar, para) {
  if (!satirlar.length) return '';
  const kasalar = satirlar.map(s => s.kasa).filter(k => k != null), enCok = Math.max(...kasalar, 0), enAz = Math.min(...kasalar, 0), alan = (enCok - enAz) || 1, isaret = v => (v > 0 ? '+' : '') + para(v), bas = s => s.sonuc === 'G' ? 'Galibiyet' : s.sonuc === 'B' ? 'Beraberlik' : s.sonuc === 'M' ? 'Yenilgi' : '';
  const digerVar = satirlar.some(s => s.diger);
  return '<div class="kd-grafik" role="img" aria-label="Hafta sonu kasa: ' + satirlar.slice().reverse().filter(s => s.kasa != null).map(s => s.hafta + '. hafta ' + E(para(s.kasa))).join(', ') + '">'
    + satirlar.slice().reverse().map(s => '<div><span>' + (s.kasa == null ? '' : E(para(s.kasa))) + '</span><i><u class="' + (s.kasa < 0 ? 'eksi' : '') + '" style="height:' + (s.kasa == null ? 0 : Math.max(3, Math.round(Math.abs(s.kasa) / alan * 100))) + '%"></u></i><small>' + s.hafta + '</small></div>').join('') + '</div>'
    + '<div class="kd-kap"><table class="kd-tablo"><thead><tr><th scope="col">Hafta</th><th scope="col">Gelir</th><th scope="col">Gider</th>' + (digerVar ? '<th scope="col">Diğer</th>' : '') + '<th scope="col">Net</th><th scope="col">Kasa</th></tr></thead><tbody>'
    + satirlar.map(s => '<tr><th scope="row">' + s.hafta + '. <small>' + bas(s) + '</small></th><td>+' + E(para(s.gelir)) + '</td><td>-' + E(para(s.gider)) + '</td>' + (digerVar ? '<td>' + (s.diger ? E(isaret(s.diger)) : '') + '</td>' : '') + '<td class="' + (s.net < 0 ? 'kd-eksi' : 'kd-arti') + '">' + E(isaret(s.net)) + '</td><td><b>' + (s.kasa == null ? '' : E(para(s.kasa))) + '</b></td></tr>').join('') + '</tbody></table></div>'
    + (digerVar ? '<p class="kd-not">Diğer: maçın oyuncusu ödülü, transfer, prim gibi haftalık gelir ve maaş dışındaki hareketler.</p>' : '');
}



export function kasaAkisi(lig, takimId) {
  const h = Number(lig && lig.oynananHafta) || 0, s = (lig && lig.sezon) || null, t = ((lig && lig.takimlar) || []).find(x => x && x.id === takimId); if (!t || !Number.isFinite(Number(t.kasa))) return null;
  const L = ((lig && lig.kasaDefteri) || []).filter(x => x && (x.sezon === undefined || x.sezon === s)).slice(-h || Infinity).map(x => ({ hafta: Number(x.hafta), k: (x.hareket || []).find(y => y && y.takim === takimId) }));
  if (L.length !== h || L.some((x, i) => x.hafta !== i + 1 || !x.k || !Number.isFinite(Number(x.k.kasaSon)))) return null;
  const say = v => Number(v) || 0;
   
  const ara = (w, toplam) => {
    const K = []; let tr = 0, kr = 0, pr = 0, sat = 0, al = 0; const ayir = o => { const f = tr - o; if (f > 0) sat += f; else al += f; };  
    for (const x of (lig.transferler || [])) { if ((x.sezon || null) !== s || Number(x.hafta) !== w - 1) continue; if (x.tur === 'serbest') { if (x.kimdenId === takimId || x.kimeId === takimId) { tr += say(x.satis) - say(x.alis); sat += say(x.satis); al -= say(x.alis); } continue; } const o_ = tr; if (x.kimdenId === takimId) { tr -= say(x.nakit); if (say(x.nakit) < 0) tr -= say(x.vergi); pr -= say(x.imzaPrimi); } else if (x.kimeId === takimId) { tr += say(x.nakit); if (say(x.nakit) > 0) tr -= say(x.vergi); } ayir(o_); }
    if (takimId === 'ben') for (const g of ((lig.kararDefteri || {}).sezon === s && lig.kararDefteri.gecmis) || []) if (g.hafta === w - 1) for (const o of g.ozet || []) { const m = /^Kasa: ([+−-])(\d+(?:,\d+)?)/.exec(o); if (m) kr += (m[1] === '+' ? 1 : -1) * Number(m[2].replace(',', '.')); }
    const kal = toplam == null ? 0 : yuv(toplam - yuv(sat) - yuv(al) - pr - kr);     if (yuv(sat)) K.push(['satis', 'Oyuncu satışı', yuv(sat)]); if (yuv(al)) K.push(['alis', 'Oyuncu alımı', yuv(al)]); if (yuv(pr)) K.push(['imza', 'İmza parası', yuv(pr)]); if (yuv(kr)) K.push(['karar', 'Kararların', yuv(kr)]); if (kal) K.push(['diger', 'Diğer', kal]); return K;
  };
  const topla = (K) => yuv(K.reduce((a, x) => a + x[2], 0)), KP = lig.kupa && lig.kupa.sezon === s ? lig.kupa : null, kupaPara = yuv(say(((KP || {}).odul || {})[takimId])); let kupaSatirda = false;
   
  const kapanis = (S) => {
    const d = (lig.sezonGeliriDefteri || {})[String(s || '0')]; if (!S || !d) return [['siralama', 'Sıralama ödülü', yuv(S)]];
    const sira = yuv(say((( d.dagitim || []).find(x => x.takim === takimId) || {}).gelir)), od = yuv((d.oduller || []).filter(x => x.takim === takimId).reduce((a, x) => a + say(x.tutar), 0)), pg = ((lig.sezonPrimi || {}).gecmis || []).filter(x => (x.sezon || null) === s).slice(-1)[0], pr = -yuv(say((((pg || {}).sonuc || []).find(x => x.takim === takimId) || {}).odenen));
    const K = [['siralama', 'Sıralama ödülü', sira], ['sezonOdul', 'Sezon ödülleri', od], ['sezonPrim', 'Sezon primi', pr]]; let kal = yuv(S - sira - od - pr);
    if (kal && kupaPara) { kupaSatirda = true; K.push(['kupa', 'Kupa ödülü', kupaPara]); kal = yuv(kal - kupaPara); }
     
    if (kal < 0) { const G = ((lig.primDefteri || {}).gecmis || []).slice(), son = []; while (G.length && Number(G[G.length - 1].hafta) > h) son.push(G.pop()); const p = -yuv(son.flatMap(x => x.odenen || []).filter(x => x.takim === takimId).reduce((a, x) => a + say(x.tutar), 0)); if (p && p === kal) { K.push(['prim', 'Prim', p]); kal = 0; } }
    if (kal) K.push(['diger', 'Diğer', kal]); return K;
  };
  let once = null; const haftalar = L.map(({ hafta, k }) => {
    const son = Number(k.kasaSon), bas = yuv(son - say(k.net) - say(k.prim) - say(k.odul) - say(k.borc) - say(k.diger) - say(k.sezonSonu) + say(k.kulupGideri)), ilk = once == null ? ara(hafta, null) : null, ac = ilk ? yuv(bas - topla(ilk)) : once;
    const mac = say(k.gelir) - say(k.yayin) - say(k.forma), K = [...(ilk || ara(hafta, yuv(say(k.diger) + bas - ac))), ['yayin', say(k.yayin) < 0 ? 'Lig payı' : 'Yayın geliri', yuv(say(k.yayin))], ['forma', 'Forma satışı', yuv(say(k.forma))], ['mac', 'Maç geliri', yuv(mac)], ['maas', 'Oyuncu maaşları', yuv(-say(k.oyuncuMaasi))], ['hoca', 'Teknik direktör', yuv(-say(k.tdGider))], ['yuvarlama', 'Yuvarlama', yuv(say(k.net) - say(k.gelir) + say(k.oyuncuMaasi) + say(k.tdGider))], ['prim', 'Prim', yuv(say(k.prim))], ['odul', 'Maçın oyuncusu ödülü', yuv(say(k.odul))], ['borc', 'Zorunlu satış', yuv(say(k.borc))], ...kapanis(say(k.sezonSonu)), ['tesis', 'Tesis ve altyapı', yuv(-say(k.kulupGideri))]].filter(x => x[2]);
    once = son; return { hafta, sonuc: k.sonuc || '', once: ac, sonra: son, degisim: yuv(son - ac), kalem: K };
  });
  const simdi = yuv(Number(t.kasa)), basta = haftalar.length ? null : ara(1, null), acilis = basta ? yuv(simdi - topla(basta)) : haftalar[0].once, fark = yuv(simdi - (basta ? acilis : once)); let sonrasi = basta || (fark ? ara(h + 1, fark) : []);
  if (sonrasi.length && !kupaSatirda && KP && h >= (lig.fikstur || []).length) { const o = kupaPara, i = sonrasi.findIndex(x => x[0] === 'diger'); if (o && i >= 0) { const kal = yuv(sonrasi[i][2] - o); sonrasi = [...sonrasi.slice(0, i), ['kupa', 'Kupa ödülü', o], ...(kal ? [['diger', 'Diğer', kal]] : [])]; } }
  const top = new Map(); for (const [k, ad, v] of [...haftalar.flatMap(x => x.kalem), ...sonrasi]) { const e = top.get(k) || [k, ad, 0]; e[2] = yuv(e[2] + v); top.set(k, e); }
  return { acilis, simdi, haftalar, sonrasi, sonrasiFark: fark, toplam: [...top.values()].filter(x => x[2]).sort((a, b) => b[2] - a[2]), degisim: acilis == null ? 0 : yuv(simdi - acilis) };
}

export function kasaDokumuSinamasi() {
  const s = [], ok = (ad, k, n) => s.push({ ad, gecti: !!k, not: String(n == null ? '' : n) }), p = v => String(Math.round(v * 100) / 100).replace('.', ',') + ' M';
  const H = (hafta, net, kasa, sezon, ek) => ({ hafta, sezon, hareket: [{ takim: 'x', net: 9, kasa: 9 }, Object.assign({ takim: 'ben', gelir: 1.05, gider: 1.428, net, kasa, sonuc: 'B' }, ek)] });
  const d = [H(5, -0.378, 19.414, 'a'), H(6, -0.378, 19.186, 'a'), H(7, -1.378, 17.808, 'a', { sonuc: 'M' })], r = kasaDokumu(d, 'ben');
  ok('döküm: yeni hafta önce, doğru takım', r.map(x => x.hafta).join() === '7,6,5' && r[0].net === -1.378);
  ok('döküm: diğer = kasa değişimi eksi net (6. hafta 0,15; 7. hafta 0)', Math.abs(r[1].diger - 0.15) < 1e-9 && r[0].diger === 0, r.map(x => x.diger).join());
  const S = [H(4, -0.378, 19.792, 'a', { kasaSon: 19.792 }), H(5, -0.378, 19.414, 'a', { kasaSon: 19.564 }), H(6, -0.378, 19.186, 'a', { kasaSon: 18.586 })], rs = kasaDokumu(S, 'ben');
  ok('döküm: ödül kazanıldığı haftada (5: +0,15), son satırda prim -0,60; kasa hafta SONU', rs[1].diger === 0.15 && rs[0].diger === -0.6 && rs[0].kasa === 18.586, JSON.stringify(rs.map(x => [x.hafta, x.diger, x.kasa])));
  ok('döküm: her satırda önceki kasa + net + diğer = kasa', [0, 1].every(i => Math.abs(r[i + 1].kasa + r[i].net + r[i].diger - r[i].kasa) < 1e-9));
  ok('döküm: ilk kayıt ve sezon değişimi bilinmez (null), uydurulmaz', r[2].diger === null && kasaDokumu([H(14, -1, 10, 'a'), H(1, 1, 30, 'b')], 'ben')[0].diger === null && kasaDokumu([H(3, -1, 10, 'a'), H(5, 1, 30, 'a')], 'ben')[0].diger === null);
  ok('döküm: sınır n, boş defter, bozuk kayıt', kasaDokumu(d, 'ben', 2).length === 2 && kasaDokumu(null, 'ben').length === 0 && kasaDokumu([null, {}, { hafta: 1, hareket: [null] }], 'ben').length === 0);
  const k = document.createElement('div'); k.innerHTML = kasaDokumuHTML(r, p);
  ok('ekran: üç satır, diğer sütunu, grafik soldan sağa eskiden yeniye', k.querySelectorAll('tbody tr').length === 3 && /Diğer/.test(k.querySelector('thead').textContent) && [...k.querySelectorAll('.kd-grafik small')].map(x => x.textContent).join() === '5,6,7');
  ok('ekran: diğer yoksa sütun da yok; boşsa hiçbir şey', !/Diğer/.test((k.innerHTML = kasaDokumuHTML(kasaDokumu([d[0]], 'ben'), p), k.textContent)) && kasaDokumuHTML([], p) === '');
  k.innerHTML = kasaDokumuHTML(kasaDokumu([H(1, -2, -1, 'a'), H(2, 1, 0, 'a')], 'ben'), p); ok('ekran: eksi kasa işaretli, çubuk yüksekliği 0-100', k.querySelectorAll('u.eksi').length === 1 && [...k.querySelectorAll('u')].every(u => parseFloat(u.style.height) >= 3 && parseFloat(u.style.height) <= 100));
  return s;
}
