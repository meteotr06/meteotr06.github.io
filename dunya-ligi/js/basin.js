

import { uretec, tohumla } from './simulasyon.js?v=167955233660272';

export const AYAR = { ara: 3, araBuyuk: 2, enCok: 10, bas: 2, esik: 7, esikAz: 9, ek: 0.4, digerKat: 0.55 };

 
export const TAVIR = {
  sakin: { ad: 'Sakin', e: [['moral', 'mizac+', 4, 2], ['moral', 'prof+', 2, 1]] },
  iddia: { ad: 'Meydan okuyan', e: [['bahis', { iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hepsi', -4, 2]] }]] },
  ates: { ad: 'Hırslı', e: [['moral', 'hirs+', 5, 2], ['moral', 'mizac+', -2, 2]] },
  koru: { ad: 'Oyuncuyu koruyan', e: [['moral', 'o', 8, 3], ['moral', 'hirs+', -2, 2]] },
  elestir: { ad: 'Açık sözlü', e: [['moral', 'prof+', 4, 2], ['moral', 'o', -5, 2]] },
  yonetim: { ad: 'Topu yönetime atan', e: [['moral', 'tecrube', 3, 2], ['moral', 'sadik+', -3, 2]] },
  ustlen: { ad: 'Sorumluluk alan', e: [['moral', 'mizac+', 5, 2], ['moral', 'sadik+', 2, 2], ['moral', 'hirs+', -1, 2]] },
  calis: { ad: 'Disiplinli', e: [['moral', 'prof+', 5, 2], ['moral', 'mizac+', -2, 1]] },
  dinlen: { ad: 'Takımı kollayan', e: [['kond', 'xi', 2], ['moral', 'hirs+', -3, 2]] },
  saka: { ad: 'Esprili', e: [['moral', 'hepsi', 2, 1], ['moral', 'prof+', -3, 2]] },
  kapat: { ad: 'Konuyu kapatan', e: [['moral', 'prof+', 2, 1], ['moral', 'sadik+', -1, 1]] },
  tribun: { ad: 'Tribüne seslenen', e: [['moral', 'sadik+', 5, 2], ['moral', 'prof+', -1, 1]] },
  genc: { ad: 'Gençlere güvenen', e: [['moral', 'genc', 5, 3], ['moral', 'tecrube', -2, 2]] },
  takim: { ad: 'Takımı öne çıkaran', e: [['moral', 'hepsi', 2, 2], ['moral', 'o', -2, 1]] },
  soz: { ad: 'Söz veren', e: [['moral', 'o', 5, 1], ['bahis', { tip: 'oyna', iyi: [['moral', 'o', 7, 3]], kotu: [['moral', 'o', -10, 3]] }]] },
};
 
export const MUHABIR = {
  yerel: { kurum: 'Yerel gazete', not: 'Kulübü yıllardır izler, dediğini not eder', ad: ['Nevra Soylubay', 'Rıfkı Tanyolaç'], sev: ['sakin', 'ustlen', 'genc', 'takim'], kir: ['saka', 'kapat'], kime: 'tecrube' },
  kanal: { kurum: 'Spor kanalı', not: 'Sert sorar, cevabı alana kadar üsteler', ad: ['Tarkan Ünverdi', 'Selin Akbaytar'], sev: ['iddia', 'ates', 'elestir', 'calis'], kir: ['kapat', 'sakin'], kime: 'hirs+' },
  taraftar: { kurum: 'Taraftar sayfası', not: 'Tribünün sesi, önce armayı düşünür', ad: ['Ece Dalyanlı', 'Baran Yiğitcan'], sev: ['tribun', 'koru', 'iddia', 'ustlen'], kir: ['yonetim', 'elestir', 'dinlen'], kime: 'sadik+' },
};
export const tepki = (huy, t) => { const m = MUHABIR[huy]; return !m ? 0 : m.sev.includes(t) ? 1 : m.kir.includes(t) ? -1 : 0; };

 
const say = (x) => Number(x) || 0;
export function gercekler(lig, d, B) {
  const c = { ...d, B: B || { soz: [] } }, h = d.h, ben = lig.takimlar.find((t) => t && t.id === 'ben'), kim = new Map(d.K.map((o) => [o.id, o])), oy = new Map((ben.kadro || []).filter(Boolean).map((o) => [o.id, o]));
  const adi = (id) => ((lig.takimlar || []).find((t) => t && t.id === id) || {}).ad || '', bizim = (lig.sonuclar || []).filter((m) => m.ev === 'ben' || m.dep === 'ben').sort((a, b) => a.hafta - b.hafta);
  const sk = (m, id) => (m.ev === id ? [m.evGol, m.depGol] : [m.depGol, m.evGol]), har = (m, id) => { const [a, y] = sk(m, id); return a > y ? 'G' : a < y ? 'M' : 'B'; };
  c.R = d.sonRakip; c.N_ = d.rakip; c.a = d.son ? d.son.a : 0; c.y = d.son ? d.son.y : 0; c.s = d.son ? d.son.s : ''; c.sk = d.son ? `${d.son.a}–${d.son.y}` : '';
   
  const m = d.son && d.son.m, L = ((m && m.olaylar) || []).filter(Boolean); c.gol = []; let a = 0, y = 0; c.geri = 0; c.onde = 0; c.sonGol = null;
  for (const o of L) if (o.tur === 'gol') { const biz = o.takim === 'ben', e = [a, y]; if (biz) a++; else y++; c.geri = Math.max(c.geri, y - a); c.onde = Math.max(c.onde, a - y); const g = { biz, dk: say(o.dakika), id: o.oyuncuId || null, kendi: o.kendiId || null, cins: o.cins, asist: o.asistId || null }; c.gol.push(g); if (g.dk >= 85 && Math.sign(e[0] - e[1]) !== Math.sign(a - y)) c.sonGol = g; }
  c.akis = a === c.a && y === c.y;    
  const bg = {}; for (const g of c.gol) if (g.biz && g.id) bg[g.id] = (bg[g.id] || 0) + 1; c.golSay = bg; const cok = Object.entries(bg).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))[0];
  c.cok = cok && kim.get(cok[0]) ? { o: kim.get(cok[0]), n: cok[1] } : null;
  const ilk = new Set(((m && (d.son.e ? m.evOnbirId : m.depOnbirId)) || []).map((x) => (x && x.id) || x)); c.yedekGol = ilk.size === 11 ? c.gol.filter((g) => g.biz && g.id && !ilk.has(g.id) && kim.get(g.id)).map((g) => kim.get(g.id))[0] || null : null;
  c.kendi = c.gol.filter((g) => !g.biz && g.kendi && kim.get(g.kendi)).map((g) => kim.get(g.kendi))[0] || null;
  c.kir = d.kir.map((id) => kim.get(id)).filter(Boolean); c.rkir = L.filter((o) => o.tur === 'kirmizi' && o.takim && o.takim !== 'ben').length; c.sari = L.filter((o) => o.tur === 'sari' && o.takim === 'ben').length;
  c.kacan = d.kac.map((id) => kim.get(id)).filter(Boolean)[0] || null; const kp = L.find((o) => o.tur === 'firsat' && o.cins === 'penalti' && o.takim !== 'ben' && o.sonuc === 'kurtaris'); c.penKur = kp ? d.K.find((o) => o.mevki === 'KL' && o.sonDk > 0) || null : null;
  c.sakatlar = L.filter((o) => o.tur === 'sakatlik' && o.takim === 'ben' && kim.get(o.oyuncuId) && kim.get(o.oyuncuId).sakat).map((o) => kim.get(o.oyuncuId)); const kd = (lig.kondisyonDefteri || {}).oyuncu || {}; c.kalan_ = (id) => say((kd[id] || {}).kalanHafta);
  c.duran = c.gol.filter((g) => g.biz && (g.cins === 'korner' || g.cins === 'serbest')).length; c.duranY = c.gol.filter((g) => !g.biz && (g.cins === 'korner' || g.cins === 'serbest')).length;
  const st = (m && m.istatistik) || {}; c.sut = d.son ? say(d.son.e ? st.evSut : st.depSut) : 0; c.rsut = d.son ? say(d.son.e ? st.depSut : st.evSut) : 0; c.adam = st.macAdami && st.macAdami.takim === 'ben' ? kim.get(st.macAdami.oyuncuId) || null : null;
   
  const tablo = (son) => { const T = new Map((lig.takimlar || []).filter(Boolean).map((t) => [t.id, { p: 0, av: 0, a: 0, y: 0 }])); for (const x of lig.sonuclar || []) { if (x.hafta > son) continue; for (const id of [x.ev, x.dep]) { const q = T.get(id); if (!q) continue; const [p, r] = sk(x, id); q.p += p > r ? 3 : p === r ? 1 : 0; q.av += p - r; q.a += p; q.y += r; } } return T; };
  const T = tablo(h), dz = (Q) => [...Q].sort((x, z) => z[1].p - x[1].p || z[1].av - x[1].av || z[1].a - x[1].a).map((x) => x[0]), S = dz(T); c.puan = (T.get('ben') || { p: 0 }).p; c.liderAd = adi(S[0]); c.liderFark = S.length ? T.get(S[0]).p - c.puan : 0; c.sekizFark = S.length > 8 ? (d.sira > 8 ? T.get(S[7]).p - c.puan : c.puan - T.get(S[8]).p) : null;
  c.sira0 = h > 1 ? dz(tablo(h - 1)).indexOf('ben') + 1 : 0; c.rsSon = d.son && h > 1 ? dz(tablo(h - 1)).indexOf(d.son.r) + 1 : 0; const ye = [...T.values()].map((q) => q.y); c.atilan = (T.get('ben') || {}).a || 0; c.yenen = (T.get('ben') || {}).y || 0; c.enCokYiyen = h >= 8 && c.yenen === Math.max(...ye) && ye.filter((q) => q === c.yenen).length === 1; c.enAzYiyen = h >= 8 && c.yenen === Math.min(...ye) && ye.filter((q) => q === c.yenen).length === 1;
   
  const H = bizim.map((x) => har(x, 'ben')); let n = 0; for (let i = H.length - 1; i >= 0 && H[i] !== 'M'; i--) n++; c.yenilmez = n; c.ilkGal = H.filter((x) => x === 'G').length === 1 && c.s === 'G' && h >= 3; c.ilkYen = H.filter((x) => x === 'M').length === 1 && c.s === 'M' && h >= 4;
  const evL = bizim.filter((x) => x.ev === 'ben'), dpL = bizim.filter((x) => x.dep === 'ben'), bos = (Q) => { let k = 0; for (let i = Q.length - 1; i >= 0 && har(Q[i], 'ben') !== 'G'; i--) k++; return k; }; c.evBos = bos(evL); c.dpBos = bos(dpL); c.eskiSeri = 0; for (let i = H.length - 2; i >= 0 && H[i] === 'M'; i--) c.eskiSeri++;
   
  const hf = (lig.fikstur || [])[h], gel = (Array.isArray(hf) ? hf : (hf && hf.maclar) || []).find((x) => x && (x.ev === 'ben' || x.dep === 'ben')), rid = gel ? (gel.ev === 'ben' ? gel.dep : gel.ev) : null, RL = rid ? (lig.sonuclar || []).filter((x) => x.ev === rid || x.dep === rid).sort((p, q) => p.hafta - q.hafta).map((x) => har(x, rid)) : []; c.rGal = 0; for (let i = RL.length - 1; i >= 0 && RL[i] === 'G'; i--) c.rGal++; c.rBos = 0; for (let i = RL.length - 1; i >= 0 && RL[i] !== 'G'; i--) c.rBos++;
   
  const G = {}; for (const x of lig.sonuclar || []) for (const o of x.olaylar || []) if (o.tur === 'gol' && o.oyuncuId) G[o.oyuncuId] = (G[o.oyuncuId] || 0) + 1; const tep = Math.max(0, ...Object.values(G)); c.kral = tep >= 5 && Object.values(G).filter((q) => q === tep).length === 1 ? d.K.find((o) => G[o.id] === tep) || null : null; c.kralGol = tep;
  c.oruc = (id) => { let k = 0; for (let i = bizim.length - 1; i >= 0; i--) { const x = bizim[i], dk = (x.ev === 'ben' ? x.evDakika : x.depDakika) || {}; if (!(say(dk[id]) > 0)) continue; if ((x.olaylar || []).some((o) => o.tur === 'gol' && o.oyuncuId === id && o.takim === 'ben')) break; k++; } return k; };
  c.krizde = d.K.filter((o) => ['SNT', 'SLK', 'SGK'].includes(o.mevki) && !o.sakat && o.son3 >= 2 && !String(oy.get(o.id) && oy.get(o.id).altyapi || '')).map((o) => ({ o, n: c.oruc(o.id) })).filter((x) => x.n >= 5).sort((p, q) => q.n - p.n)[0] || null;
   
  const TR = (lig.transferler || []).filter((x) => x && (x.sezon || null) === (lig.sezon || null)); c.gelen = null; for (const x of TR.filter((q) => q.kimeId === 'ben' && h - say(q.hafta) <= 2)) for (const id of x.gelenId || x.gidenId || []) if (kim.get(id)) c.gelen = { o: kim.get(id), h: say(x.hafta) }; const yn = new Set(d.yeniler.filter((id) => oy.get(id) && !oy.get(id).altyapi)); if (!c.gelen) { const o = d.K.find((q) => yn.has(q.id) && h - say(oy.get(q.id).katildigiHafta) <= 2); if (o) c.gelen = { o, h: say(oy.get(o.id).katildigiHafta) }; }
  c.yeniGol = c.gol.filter((g) => g.biz && g.id && yn.has(g.id) && kim.get(g.id) && kim.get(g.id).gol === bg[g.id]).map((g) => kim.get(g.id))[0] || null; c.alim = TR.filter((x) => x.kimeId === 'ben').length;
  const sat = TR.filter((x) => x.kimdenId === 'ben' && h - say(x.hafta) <= 2 && (x.giden || []).length).pop(); c.satilan = sat ? sat.giden[0] : '';
   
  const bk = lig.beklenti; c.bek = bk && bk.sezon === (lig.sezon || null) && bk.puan && Number.isFinite(Number(bk.puan.ben)) ? lig.takimlar.map((t) => t.id).sort((p, q) => bk.puan[q] - bk.puan[p]).indexOf('ben') + 1 : 0; c.hedef = !c.bek ? 0 : c.bek === 1 ? 1 : c.bek <= 4 ? 4 : c.bek <= 9 ? 9 : Math.max(10, d.N - 3);
  c.yildizYedek = d.K.filter((o) => !o.sakat && !o.son3 && o.mevki !== 'KL').sort((p, q) => q.guc - p.guc)[0] || null; if (c.yildizYedek && !(h >= 4 && d.K.filter((o) => o.guc >= c.yildizYedek.guc).length <= 11)) c.yildizYedek = null;
  c.eksik = d.K.filter((o) => o.sakat).sort((p, q) => q.guc - p.guc).find((o) => d.K.filter((q) => q.guc > o.guc).length < 4) || null; c.sakatSay = d.K.filter((o) => o.sakat).length;
  c.gencO = d.K.filter((o) => o.yas <= 20 && o.sonDk >= 60).sort((p, q) => q.guc - p.guc)[0] || null; c.usta = d.K.filter((o) => o.yas >= 34 && o.sonDk >= 60).sort((p, q) => q.yas - p.yas)[0] || null; c.kaleci = d.K.find((o) => o.mevki === 'KL' && o.son3 >= 2) || null; c.kpt = d.kaptan ? kim.get(d.kaptan) || null : null;
   
  const Z = (c.B.soz || []); c.onceki = (f, enAz, enCok) => { const z = Z.filter((x) => !x.sorul && h - x.h >= enAz && h - x.h <= enCok && f(x)).pop(); return z || null; }; c.kac_ = (z) => (h - z.h === 1 ? 'Geçen hafta' : `${h - z.h} hafta önce`); c.kisi = (id) => kim.get(id) || null;
  return c;
}



const K = (kod, tur, p, m, kos, konu, s, c, ek) => ({ kod, tur, p, m, kos, konu, s, c, ...(ek || {}) });
const ISTEK = new Set(['golYok', 'sakatlik', 'cokSut', 'dip', 'revir', 'yorgun', 'galsiz3', 'hedefAlti', 'd-elestir3', 'd-dinlen2', 'd-takim1']);    
const o_ = (c, o) => !!(c.o = o);
export const SORU = [
   
  K('geriDonus', 'mac', 9, ['kanal', 'taraftar'], (c) => c.akis && c.s === 'G' && c.geri >= 1, 'Geriden gelen galibiyet', [(c) => `${c.R} karşısında geriye düştünüz ama maç ${c.sk} sizin. Hocam, ne değişti?`, (c) => `Önce yenik duruma düştünüz, sonra ${c.sk} kazandınız. Bu karakter mi, şans mı?`],
    [['takim', 'Kimse başını öne eğmedi'], ['ates', 'Bu takım son düdüğe kadar bırakmaz'], ['calis', 'Önce neden geriye düştük, ona bakacağım']]),
  K('geriBerabere', 'mac', 7, ['yerel', 'kanal'], (c) => c.akis && c.s === 'B' && c.geri >= 1 && c.a > 0, 'Yenik durumdan bir puan', [(c) => `${c.R} maçında yenik duruma düştünüz, ${c.sk} bitirdiniz. Bir puan kazanç mı, kayıp mı?`, (c) => `Geriden gelip ${c.sk} berabere kaldınız. Bu puana sevindiniz mi hocam?`],
    [['sakin', 'O şartlarda değerli bir puan'], ['ates', 'Berabere kalmaya gelmedik'], ['ustlen', 'Başlangıçtaki hata benim planımdaydı']]),
  K('kacanFark', 'mac', 9, ['kanal', 'taraftar'], (c) => c.akis && ((c.s === 'M' && c.onde >= 1) || (c.s === 'B' && c.onde >= 2)), 'Elden giden maç', [(c) => `Öne geçtiğiniz maç ${c.sk} bitti. ${c.R} karşısında bu maç nasıl elden gitti?`, (c) => `${c.R} maçında öndeydiniz, sonuç ${c.sk}. Takım öne geçince neden duruyor?`],
    [['ustlen', 'Değişiklikleri geç yaptım, hata bende'], ['elestir', 'Öne geçince oyunu bıraktık, kabul edemem'], ['sakin', 'Kötü bir gündü, abartmayalım']]),
  K('sonDkGal', 'mac', 9, ['taraftar', 'kanal'], (c) => c.akis && c.sonGol && c.sonGol.biz, 'Son dakika golü', [(c) => `${c.sonGol.dk}. dakikada gelen gol skoru değiştirdi: ${c.sk}. O an ne hissettiniz?`, (c) => `Golü ${c.sonGol.dk}. dakikada buldunuz. Sonuna kadar inanmak bu mu hocam?`],
    [['tribun', 'O golü tribün attırdı'], ['saka', 'Kalbim bir sezonda bu kadarını kaldırmaz'], ['calis', 'Son dakikaya kalmadan bitirmeliydik']]),
  K('sonDkYik', 'mac', 9, ['kanal', 'yerel'], (c) => c.akis && c.sonGol && !c.sonGol.biz, 'Son dakikada kaybolan puan', [(c) => `${c.sonGol.dk}. dakikada gol yediniz, maç ${c.sk} bitti. Son dakikalarda ne oluyor?`, (c) => `${c.R} golü ${c.sonGol.dk}. dakikada attı. Yorgunluk mu, dikkatsizlik mi?`],
    [['ustlen', 'Oyunu kapatacak hamleyi yapamadım'], ['calis', 'Dikkat eksikliği, bu hafta onu çalışacağız'], ['dinlen', 'Oyuncularım bitmişti, önce dinlensinler']]),
  K('agirYen', 'mac', 9, ['kanal', 'taraftar'], (c) => c.son && c.y - c.a >= 3, 'Ağır yenilgi', [(c) => `${c.sk}. Bu skorun açıklaması var mı hocam?`, (c) => `${c.R} karşısında ${c.y} gol yediniz. Taraftara ne söyleyeceksiniz?`],
    [['ustlen', 'Bu skorun sorumlusu benim'], ['tribun', 'Taraftarımızdan özür diliyorum'], ['elestir', 'Sahada mücadele görmedim'], ['kapat', 'Unuttuk, önümüze bakıyoruz']]),
  K('farkliGal', 'mac', 7, ['yerel', 'taraftar'], (c) => c.son && c.a - c.y >= 3, 'Farklı galibiyet', [(c) => `${c.R} karşısında ${c.sk}. Rakiplere mesaj mı verdiniz?`, (c) => `${c.a} gol attınız. Bu skor ligin geri kalanına mesaj mı?`],
    [['ates', 'Mesajı alan almıştır'], ['sakin', 'Üç puan aldık, dört değil'], ['dinlen', 'Mesaj değil, iki gün izin verdim']]),
  K('kirmizi', 'mac', 8, ['kanal', 'taraftar'], (c) => o_(c, c.kir[0]), (c) => `${c.o.ad} ve kırmızı kart`, [(c) => `${c.o.ad} kırmızı kart gördü. Oyuncunuza kızgın mısınız?`, (c) => `${c.R} maçında ${c.o.ad} oyundan atıldı. Maçın dönüm noktası bu muydu?`],
    [['koru', 'Oyuncumun arkasındayım'], ['elestir', 'Takımını zor durumda bıraktı'], ['ustlen', 'Gergin oynattıysam suç benim']]),
  K('onKisi', 'mac', 7, ['kanal'], (c) => c.son && c.rkir > 0 && c.s !== 'G', 'Eksik rakip', [(c) => `Rakip kırmızı kart gördü, siz yine de kazanamadınız: ${c.sk}. Neden?`, (c) => `${c.R} eksik kaldı ama galibiyet gelmedi. Plan mı yoktu hocam?`],
    [['ustlen', 'Eksik rakibe karşı planım yetmedi'], ['calis', 'Topu çevirdik, kaleye gitmedik'], ['ates', 'O maçı kazanmak zorundaydık']]),
  K('penKacti', 'mac', 8, ['kanal', 'yerel'], (c) => o_(c, c.kacan), 'Kaçan penaltı', [(c) => `${c.o.ad} penaltıyı kaçırdı. Bir sonrakini yine o mu atacak?`, (c) => `${c.o.ad} bu maçta penaltı kaçırdı. Penaltıcınız değişecek mi?`],
    [['koru', 'Yine o atacak, tartışma bitti'], ['elestir', 'Sıradakini başkası denesin'], ['calis', 'Penaltıyı antrenmanda en iyi atan atar']]),
  K('penKurt', 'mac', 7, ['taraftar', 'yerel'], (c) => o_(c, c.penKur), 'Kurtarılan penaltı', [(c) => `${c.o.ad} penaltı kurtardı. Bu maçı kaleciniz mi kazandırdı, yoksa takım mı?`, (c) => `Penaltıyı ${c.o.ad} kurtardı. Günün kahramanı o mu hocam?`],
    [['koru', 'Kalecim günün adamı'], ['takim', 'O penaltıya sebep olmamalıydık'], ['calis', 'Penaltıcıları hafta boyu izledi']]),
  K('ucGol', 'mac', 9, ['taraftar', 'kanal'], (c) => c.cok && c.cok.n >= 3 && o_(c, c.cok.o), (c) => `${c.o.ad} üçledi`, [(c) => `${c.o.ad} tek maçta ${c.cok.n} gol attı. Onu tutabilecek misiniz?`, (c) => `${c.cok.n} gol, tek isim: ${c.o.ad}. Böyle bir oyuncu bu kulüpte kalır mı?`],
    [['koru', 'Onu kimseye bırakmam'], ['takim', 'O golleri takım hazırladı'], ['yonetim', 'Onu tutmak yönetimin işi']]),
  K('ikiGol', 'mac', 6, ['yerel', 'taraftar'], (c) => c.cok && c.cok.n === 2 && o_(c, c.cok.o), (c) => `${c.o.ad} iki gol attı`, [(c) => `${c.o.ad} iki golle öne çıktı. Bu formu bekliyor muydunuz?`, (c) => `İki gol de ${c.o.ad} imzalı. Ondan daha fazlası gelir mi?`],
    [['koru', 'Çalışıyor, karşılığını alıyor'], ['elestir', 'Daha iyisini yapabilir'], ['takim', 'Asıl ona top taşıyanlara bakın']]),
  K('yedekGol', 'mac', 7, ['kanal', 'yerel'], (c) => o_(c, c.yedekGol), 'Kulübeden gelen gol', [(c) => `${c.o.ad} oyuna sonradan girdi ve gol attı. Sıradaki maçta ilk 11’de mi?`, (c) => `Golü yedek kulübesinden ${c.o.ad} getirdi. Artık ilk 11’i hak etmedi mi?`],
    [['soz', 'Sıradaki maçta oynayacak'], ['takim', 'Kulübem de ilk 11 kadar değerli'], ['saka', 'Bazen ben de doğruyu buluyorum']]),
  K('kendiKale', 'mac', 7, ['yerel', 'kanal'], (c) => o_(c, c.kendi), 'Kendi kalesine gol', [(c) => `${c.o.ad} topu kendi ağlarına gönderdi. Maçtan sonra onunla ne konuştunuz?`, (c) => `Talihsiz bir gol yediniz. ${c.o.ad} bunu nasıl atlatacak?`],
    [['koru', 'Sarıldım, konu kapandı'], ['saka', 'Ben de bir kez atmıştım, geçiyor'], ['calis', 'Yer tutuşunu birlikte çalışacağız']]),
  K('derbiGal', 'mac', 10, ['taraftar', 'kanal'], (c) => c.sonDerbi && c.s === 'G', 'Derbi zaferi', [(c) => `Derbi sizin: ${c.sk}. Rakibinize ne söylemek istersiniz?`, (c) => `${c.R} karşısında kazandınız. Rakibe söyleyecek bir sözünüz var mı?`],
    [['tribun', 'Bu galibiyet tribünün'], ['ates', 'Hak eden konuşur'], ['sakin', 'Rakibimize saygım büyük']]),
  K('derbiYen', 'mac', 10, ['taraftar', 'kanal'], (c) => c.sonDerbi && c.s === 'M', 'Derbi yenilgisi', [(c) => `Derbi ${c.sk} kaybedildi. Taraftar çok kırgın, ne dersiniz?`, (c) => `${c.R} derbiyi aldı. Bu yenilgi unutulur mu hocam?`],
    [['tribun', 'Borcumuz var, ödeyeceğiz'], ['ustlen', 'Kadroyu ben kurdum, ben kaybettim'], ['ates', 'Rövanşı iple çekiyorum']]),
  K('golsuz00', 'mac', 5, ['yerel', 'taraftar'], (c) => c.son && !c.a && !c.y, 'Golsüz maç', [(c) => `${c.R} ile 0–0. Seyirciye ne verdiniz hocam?`, () => `Gol sesi çıkmadı. Bu bir plan mıydı hocam?`],
    [['sakin', 'Kalemizi kapattık, bu da bir iştir'], ['ates', 'Ben de sıkıldım, kazanmalıydık'], ['tribun', 'Taraftara bir gol borcumuz var']]),
  K('golDuellosu', 'mac', 7, ['kanal', 'taraftar'], (c) => c.son && c.a + c.y >= 6, 'Bol gollü maç', [(c) => `${c.sk}. Seyirci bayıldı, peki siz?`, (c) => `Bir maçta ${c.a + c.y} gol. Savunmayı evde mi unuttunuz?`],
    [['saka', 'Seyirci olsam bilete acımazdım'], ['calis', 'Yediğimiz golleri tek tek izleteceğim'], ['tribun', 'Tribün böyle maçları hak ediyor']]),
  K('sakatlik', 'mac', 7, ['yerel', 'kanal'], (c) => o_(c, c.sakatlar[0]), 'Sakatlık haberi', [(c) => `${c.o.ad} sakatlandı, ${c.kalan_(c.o.id)} hafta yok. Yerini nasıl dolduracaksınız?`, (c) => `${c.o.ad} ${c.kalan_(c.o.id)} hafta oynayamayacak. Planlar değişti mi hocam?`],
    [['koru', 'Onu bekleyeceğiz, acele yok'], ['genc', 'Bir gencin sırası geldi'], ['yonetim', 'Kadro dar, yönetim bunu biliyor']]),
  K('cokSut', 'mac', 7, ['kanal', 'yerel'], (c) => c.son && c.s !== 'G' && c.sut >= 15 && c.sut >= c.rsut + 5, 'Şut var, galibiyet yok', [(c) => `${c.sut} şut attınız, maç ${c.sk}. Sorun bitiricilik mi?`, (c) => `Rakip ${c.rsut}, siz ${c.sut} şut. Buna rağmen kazanamadınız, neden?`],
    [['sakin', 'Bu oyunu sürdürürsek gol gelir'], ['calis', 'Son vuruşa ayrı çalışacağız'], ['yonetim', 'Bir golcü lazım, söyledim']]),
  K('azSut', 'mac', 6, ['kanal'], (c) => c.son && c.s === 'G' && c.rsut >= c.sut + 5, 'Az şut, üç puan', [(c) => `Rakip ${c.rsut}, siz ${c.sut} şut attınız ama kazandınız. Şanslı mıydınız?`, (c) => `Oyun ${c.R} tarafındaydı, puan sizin. Bu böyle gider mi?`],
    [['ates', 'Tabelaya bakın, gerisi laf'], ['calis', 'Kazandık ama oyunu beğenmedim'], ['takim', 'Herkes savunma yaptı, gurur duydum']]),
  K('buyukAv', 'mac', 8, ['taraftar', 'kanal'], (c) => c.h >= 5 && c.s === 'G' && c.rsSon >= 1 && c.rsSon <= 3 && c.sira0 - c.rsSon >= 4, 'Zirvedekini devirdiniz', [(c) => `${c.R} maça ${c.rsSon}. sırada çıktı, siz kazandınız. Artık sizden daha çok beklenecek, hazır mısınız?`, (c) => `Ligin ${c.rsSon}. sırasındaki takımı ${c.sk} yendiniz. Bu takım artık herkesi yener mi?`],
    [['ates', 'Kimseden eksiğimiz yok'], ['sakin', 'Bir maç kazandık, kupa değil'], ['takim', 'On bir kişi koştu, hepsi bu']]),
  K('dibeYen', 'mac', 9, ['kanal', 'taraftar'], (c) => c.h >= 6 && c.s === 'M' && c.rsSon >= c.N - 2 && c.sira0 && c.rsSon - c.sira0 >= 5, 'Beklenmeyen yenilgi', [(c) => `${c.R} maça ${c.rsSon}. sırada çıktı ve sizi yendi. Rakibi hafife mi aldınız?`, (c) => `Alt sıradaki ${c.R} karşısında ${c.sk}. Bu nasıl olur hocam?`],
    [['ustlen', 'Takımı uyaramadım, hata bende'], ['elestir', 'Bazıları maçı soyunma odasında kazandı sandı'], ['sakin', 'Bu ligde kolay maç yok']]),
  K('adam', 'mac', 5, ['yerel', 'taraftar'], (c) => o_(c, c.adam), (c) => `Maçın oyuncusu ${c.o.ad}`, [(c) => `Maçın oyuncusu ${c.o.ad} seçildi. Artık kadronun değişmezi mi?`, (c) => `${c.o.ad} maçın oyuncusuydu. Vazgeçilmeziniz oldu mu?`],
    [['koru', 'Her hafta aynı ciddiyetle çalışıyor'], ['takim', 'Vazgeçilmez olan tek şey takım'], ['elestir', 'Bir maçla olmaz, devamını isterim']]),
  K('ilkGal', 'mac', 8, ['yerel', 'taraftar'], (c) => c.ilkGal, 'Sezonun ilk galibiyeti', [(c) => `Sezonun ilk galibiyeti ${c.h}. haftada geldi. Rahatladınız mı?`, (c) => `${c.R} karşısında ilk üç puan. Geç mi kaldı hocam?`],
    [['tribun', 'Bekleyen herkese teşekkür ederim'], ['calis', 'Geç kaldı, daha çok çalışacağız'], ['saka', 'Bu gece ilk kez uyuyacağım']]),
  K('ilkYen', 'mac', 7, ['kanal', 'yerel'], (c) => c.ilkYen, 'İlk yenilgi', [(c) => `Sezonun ilk yenilgisi ${c.h}. haftada geldi. Büyü bozuldu mu?`, (c) => `${c.R} sizi yenen ilk takım oldu. Takım bunu kaldırır mı?`],
    [['sakin', 'Bir gün olacaktı, bugünmüş'], ['ates', 'Yenisini başlatacağız'], ['ustlen', 'Doğru on biri bulamadım']]),
  K('duranGol', 'mac', 6, ['yerel'], (c) => c.akis && c.duran >= 1 && c.s === 'G', 'Duran top golü', [() => `Duran toptan gol buldunuz. Antrenmanda buna özel çalıştınız mı?`, (c) => `Gol duran toptan geldi, maç ${c.sk}. Bu bir tesadüf mü hocam?`],
    [['calis', 'Her hafta çalışıyoruz, tesadüf değil'], ['takim', 'Yardımcılarımın emeği büyük'], ['saka', 'Söylersem rakipler de öğrenir']]),
  K('duranYedik', 'mac', 6, ['kanal'], (c) => c.akis && c.duranY >= 1 && c.s !== 'G', 'Duran toptan yenen gol', [() => `Duran toptan gol yediniz. Adam mı paylaşamıyorsunuz?`, (c) => `${c.R} duran toptan gol buldu. Bu bir zaaf mı hocam?`],
    [['calis', 'Haftanın dersi belli: duran top'], ['ustlen', 'Yerleşimi ben çizdim, ben düzelteceğim'], ['sakin', 'Bir golle zaaf ilan etmeyin']]),
  K('cokKart', 'mac', 6, ['kanal', 'yerel'], (c) => c.son && c.sari >= 4, 'Kart yağmuru', [(c) => `Bir maçta ${c.sari} sarı kart gördünüz. Takımı fazla mı doldurdunuz?`, (c) => `${c.sari} sarı kart sizce de çok değil mi hocam?`],
    [['calis', 'Kart gören çalışmaya erken gelir'], ['ates', 'Mücadele edince kart da çıkar'], ['dinlen', 'Yorulunca geç kalıyorlar, dinleneceğiz']]),
  K('seriBitti', 'mac', 9, ['taraftar', 'yerel'], (c) => c.eskiSeri >= 3 && c.s !== 'M', 'Kara seri bitti', [(c) => `${c.eskiSeri} yenilginin ardından ${c.sk}. Kara bulut dağıldı mı?`, (c) => `${c.eskiSeri} maçlık yenilgi serisi sona erdi. Artık rahat mısınız hocam?`],
    [['tribun', 'Bizi bırakmayan herkes için'], ['takim', 'Oyuncularım birbirine sahip çıktı'], ['sakin', 'Bir maçla rahatlamak olmaz']]),
   
  K('gal3', 'gidis', 8, ['kanal', 'yerel'], (c) => c.galSeri === 3 || c.galSeri === 4, (c) => `${c.galSeri} maçlık galibiyet serisi`, [(c) => `${c.galSeri} maçtır kazanıyorsunuz. Bu seri nereye kadar gider?`, (c) => `Üst üste ${c.galSeri} galibiyet. Artık yarışın içinde misiniz?`],
    [['iddia', 'Sıradakini de kazanacağız'], ['sakin', 'Maç maç bakıyoruz'], ['calis', 'Serinin en tehlikeli yanı rahatlık']]),
  K('gal5', 'gidis', 9, ['kanal', 'taraftar'], (c) => c.galSeri >= 5, (c) => `${c.galSeri} galibiyet üst üste`, [(c) => `${c.galSeri} maçta ${c.galSeri} galibiyet. Sizi kim durduracak hocam?`, (c) => `Üst üste ${c.galSeri} kez kazandınız. Bu takım kendini aştı mı?`],
    [['iddia', 'Gelsinler, denesinler'], ['dinlen', 'Yorulduk, kadroyu döndüreceğim'], ['saka', 'Komşum bile artık skor soruyor']]),
  K('yenilmez', 'gidis', 7, ['yerel', 'kanal'], (c) => c.yenilmez >= 6 && c.galSeri < 3, (c) => `${c.yenilmez} maçtır yenilmediniz`, [(c) => `${c.yenilmez} maçtır yenilmiyorsunuz ama her maçı da kazanmıyorsunuz. Bu yeterli mi?`, (c) => `${c.yenilmez} maçlık yenilmezlik var. Bu size yetiyor mu?`],
    [['ates', 'Yenilmemek yetmez, kazanmalıyız'], ['sakin', 'Zor yenilen takım olmak güzel'], ['takim', 'Savunmaya herkes katılıyor']]),
  K('galsiz3', 'gidis', 8, ['kanal', 'taraftar'], (c) => c.galsiz >= 3 && c.galsiz <= 5 && c.yenSeri < 3, (c) => `${c.galsiz} maçtır galibiyet yok`, [(c) => `${c.galsiz} maçtır kazanamıyorsunuz. Sabırlar tükeniyor mu?`, (c) => `Son ${c.galsiz} maçta üç puan yok. Koltuğunuz sallanıyor mu hocam?`],
    [['ustlen', 'Fatura bana kesilsin'], ['iddia', 'Bu hafta bitiyor, kazanacağız'], ['yonetim', 'Eksikleri sezon başında söyledim'], ['sakin', 'Oyunumuz geliyor, sonuç da gelecek']]),
  K('galsiz6', 'gidis', 9, ['taraftar', 'kanal'], (c) => c.galsiz >= 6, (c) => `${c.galsiz} maçlık suskunluk`, [(c) => `${c.galsiz} maçtır galibiyet yok. Bırakmayı düşündünüz mü?`, (c) => `Taraftar ${c.galsiz} maçtır galibiyet görmedi. Koltuğu bırakacak mısınız?`],
    [['ates', 'Bırakmak benim kitabımda yok'], ['tribun', 'Tribün üzgün, onları bırakıp gidemem'], ['ustlen', 'Önce kendime kızıyorum'], ['yonetim', 'Bu soruyu yönetime sorun']]),
  K('yen3', 'gidis', 9, ['kanal', 'yerel'], (c) => c.yenSeri >= 3, (c) => `Üst üste ${c.yenSeri} yenilgi`, [(c) => `Üst üste ${c.yenSeri} yenilgi. Soyunma odası hâlâ sizinle mi?`, (c) => `${c.yenSeri} maçta puan yok. Oyuncularınız size hâlâ inanıyor mu?`],
    [['takim', 'O oda tek yumruk, merak etmeyin'], ['calis', 'İnanmayan formayı çıkarır'], ['ustlen', 'Oyuncuma dokunmayın, bana yazın'], ['genc', 'Kapıda bekleyen gençler inanıyor']]),
  K('golYok', 'gidis', 8, ['kanal', 'taraftar'], (c) => c.golsuz >= 2, (c) => `${c.golsuz} maçtır gol yok`, [(c) => `${c.golsuz} maçtır gol atamıyorsunuz. Forvetlerinize güveniniz sürüyor mu?`, (c) => `Son ${c.golsuz} maçta tek gol yok. Kaleyi mi bulamıyorsunuz?`],
    [['takim', 'Gol yalnız forvetin işi değil'], ['calis', 'Hafta boyu kaleye vuracağız'], ['yonetim', 'Forvet istedim, gelmedi']], { kos2: (c) => c.alim === 0 }),
  K('oruc', 'kisi', 8, ['kanal', 'taraftar'], (c) => c.krizde && ((c.n_ = c.krizde.n), o_(c, c.krizde.o)), (c) => `${c.o.ad} gol arıyor`, [(c) => `${c.o.ad} oynadığı son ${c.n_} maçta gol atamadı. Ona sabrınız ne kadar?`, (c) => `${c.n_} maçtır suskun: ${c.o.ad}. Kulübeye çekmeyi düşünüyor musunuz?`],
    [['koru', 'Gol atana kadar oynayacak'], ['elestir', 'Forvetin karnesi goldür'], ['calis', 'Her gün idmandan sonra yarım saat şut']]),
  K('golcu', 'kisi', 7, ['yerel', 'taraftar'], (c) => o_(c, c.K.filter((o) => o.gol >= 8 && !o.sakat).sort((a, b) => b.gol - a.gol)[0]), (c) => `${c.o.ad} durmuyor`, [(c) => `${c.o.ad} ${c.o.gol} gole ulaştı. Takım ona bağımlı mı oldu?`, (c) => `${c.o.gol} gol. ${c.o.ad} olmasa nerede olurdunuz hocam?`],
    [['koru', 'Böyle bir golcüye bağımlı olunur'], ['takim', 'Önce takım, sonra isimler'], ['saka', 'Olmasa ben oynardım, daha kötüydük']]),
  K('kral', 'kisi', 7, ['kanal'], (c) => c.h >= 8 && o_(c, c.kral), 'Gol krallığı', [(c) => `Ligin en golcü ismi ${c.kralGol} golle ${c.o.ad}. Gol krallığı hedef mi?`, (c) => `${c.o.ad} gol krallığında zirvede. Takım artık onun için mi oynayacak?`],
    [['koru', 'O krallığı ona aldıracağız'], ['takim', 'Kişisel hedefler sonra gelir'], ['ates', 'İkisini de istiyoruz']]),
  K('cokYiyen', 'gidis', 7, ['kanal', 'yerel'], (c) => c.enCokYiyen, 'Ligin en çok gol yiyen takımı', [(c) => `${c.yenen} golle ligin en çok gol yiyen takımısınız. Savunma alarm mı veriyor?`, (c) => `${c.h} maçta ${c.yenen} gol yediniz. Sorun oyuncularda mı, sistemde mi?`],
    [['ustlen', 'Sistemi kuran benim, sorun bende'], ['calis', 'Savunmaya baştan başlıyoruz'], ['elestir', 'Stoperlerimden daha fazlasını istiyorum']]),
  K('azYiyen', 'gidis', 7, ['yerel'], (c) => c.enAzYiyen, 'Ligin en sağlam savunması', [(c) => `${c.h} maçta yalnız ${c.yenen} gol yediniz, ligin en azı. Sır ne?`, () => `Ligin en az gol yiyen takımısınız. Kaleci mi, savunma mı?`],
    [['takim', 'Forvetim bile geri koşuyor'], ['calis', 'Sır yok, tekrar var'], ['saka', 'Otobüsü iyi park ediyoruz']]),
  K('kale', 'kisi', 7, ['yerel', 'taraftar'], (c) => c.gyeme >= 3 && o_(c, c.kaleci), (c) => `${c.gyeme} maçtır gol yok`, [(c) => `${c.gyeme} maçtır gol yemiyorsunuz ve kalede ${c.o.ad} var. Övgü kime gitsin?`, (c) => `Kaleniz ${c.gyeme} maçtır kapalı. Bu ${c.o.ad} işi mi, takım işi mi?`],
    [['koru', 'Kalecim maç kazandırıyor'], ['takim', 'Savunma forvetten başlar'], ['sakin', 'Bir gün yiyeceğiz, paniğe gerek yok']]),
  K('lider', 'gidis', 9, ['kanal', 'taraftar'], (c) => c.h >= 5 && c.sira === 1, 'Zirvedesiniz', [(c) => `${c.h} hafta sonunda ${c.puan} puanla lidersiniz. Şampiyonluk sözü verir misiniz?`, () => `Zirvedesiniz. Sezon sonunda da burada mısınız hocam?`],
    [['iddia', 'Bu yarışı biz bitireceğiz'], ['sakin', 'Önümüzde çok maç var'], ['tribun', 'Söz veremem ama hayal kurabilirler']]),
  K('liderlikGitti', 'gidis', 9, ['kanal'], (c) => c.h >= 5 && c.sira0 === 1 && c.sira > 1, 'Liderlik el değiştirdi', [(c) => `Liderliği kaybettiniz, artık ${c.sira}. sıradasınız. Baskı mı yaptı?`, (c) => `Zirvede artık ${c.liderAd} var. Bu bir kırılma mı?`],
    [['iddia', 'Bu hafta kazanıp takibe devam'], ['sakin', 'Lig şimdi bitmiyor'], ['calis', 'Zirvede fazla rahatladık']]),
  K('dip', 'gidis', 9, ['yerel', 'taraftar'], (c) => c.h >= 6 && c.sira >= c.N - 2, (c) => `Puan durumunda ${c.sira}. sıra`, [(c) => `${c.sira}. sıradasınız. Bu kulüp buraya ait mi hocam?`, (c) => `${c.h} haftada ${c.puan} puan, sıra ${c.sira}. Bu takım bu kadar mı hocam?`],
    [['ates', 'Değil, buradan çıkacağız'], ['ustlen', 'Bu tablo benim karnem'], ['yonetim', 'Bu kadroyla mucize bekleniyor'], ['sakin', 'Zamana ihtiyacımız var']]),
  K('hedefUstu', 'gidis', 7, ['yerel', 'kanal'], (c) => c.h >= 8 && c.bek && c.bek - c.sira >= 4, 'Beklentinin üstünde', [(c) => `Sezon başında güce göre ${c.bek}. sıra bekleniyordu, siz ${c.sira}. sıradasınız. Şaşırdınız mı?`, (c) => `Kimse sizi ${c.sira}. sırada beklemiyordu. Hedef büyüdü mü?`],
    [['ates', 'Bizi küçümseyenler şaşırsın'], ['sakin', 'Hedefimiz aynı, acelemiz yok'], ['tribun', 'Bu şehir daha iyisine layık']]),
  K('hedefAlti', 'gidis', 8, ['kanal', 'yerel'], (c) => c.h >= 8 && c.hedef && c.sira - c.hedef >= 3, 'Hedefin gerisinde', [(c) => `Yönetimin hedefi ${c.hedef === 1 ? 'şampiyonluktu' : `ilk ${c.hedef} sıraydı`}, siz ${c.sira}. sıradasınız. Hedef gerçekçi miydi?`, (c) => `Hedefin ${c.sira - c.hedef} basamak gerisindesiniz. O hedef hâlâ tutar mı?`],
    [['ustlen', 'Hedefi ben de imzaladım'], ['yonetim', 'Hedef büyük, bütçe küçüktü'], ['iddia', 'Bu haftadan itibaren tırmanıyoruz']]),
  K('kasaEksi', 'gidis', 8, ['kanal', 'yerel'], (c) => c.kasa < 0, 'Kasada para yok', [() => `Kulübün kasası ekside. Oyuncularınız bunu konuşuyor mu?`, () => `Kasa ekside, transfer hayal mi oldu hocam?`],
    [['takim', 'Biz sahaya bakarız, birbirimize yeteriz'], ['yonetim', 'Kasanın sahibi yönetim, ona sorun'], ['genc', 'Para yoksa altyapı var']]),
  K('revir', 'gidis', 8, ['yerel', 'kanal'], (c) => c.sakatSay >= 3, 'Kalabalık revir', [(c) => `${c.sakatSay} oyuncunuz sakat. Maça kaç kişi çıkabileceksiniz?`, (c) => `Revirde ${c.sakatSay} kişi var. On biri nasıl çıkaracaksınız?`],
    [['dinlen', 'Yükü düşürdüm, sağlık önce gelir'], ['genc', 'Gençler kapıda bekliyor'], ['yonetim', 'Daha geniş kadro istemiştim'], ['saka', 'Ayakkabılarımı yanımda getirdim']]),
  K('yorgun', 'gidis', 6, ['yerel'], (c) => c.h >= 4 && c.kondOrt < 80, 'Yorgun takım', [(c) => `Takım ağır görünüyor; ortalama kondisyon yüzde ${Math.round(c.kondOrt)}. Kadroyu döndürecek misiniz?`, (c) => `Ortalama kondisyon yüzde ${Math.round(c.kondOrt)}. Bu takım doksan dakikayı çıkarır mı?`],
    [['dinlen', 'Birkaç isim bu hafta dinlenecek'], ['calis', 'Yorgunluk bahane, herkes koşacak'], ['yonetim', 'Kadro dar, dönecek oyuncu az']]),
   
  K('gelen', 'kisi', 8, ['taraftar', 'yerel'], (c) => o_(c, c.gelen && c.gelen.o), (c) => `Yeni transfer ${c.o.ad}`, [(c) => `Yeni transferiniz ${c.o.ad} hakkında ne söylersiniz? Hemen oynar mı?`, (c) => `${c.o.ad} artık sizin oyuncunuz. Taraftar onu ne zaman görecek?`],
    [['soz', 'Sıradaki maçta sahada göreceksiniz'], ['sakin', 'Alışması için zaman vereceğim'], ['ates', 'Buraya oturmaya gelmedi']]),
  K('yeniGol', 'kisi', 8, ['taraftar', 'kanal'], (c) => o_(c, c.yeniGol), (c) => `${c.o.ad} siftah yaptı`, [(c) => `Yeni oyuncunuz ${c.o.ad} bu formayla ilk golünü attı. Beklediğiniz adam bu mu?`, (c) => `${c.o.ad} ilk golünü buldu. Transfer tartışması kapandı mı?`],
    [['koru', 'Onu ben istedim, haklı çıktım'], ['sakin', 'İlk gol güzel, yol uzun'], ['takim', 'Arkadaşları onu taşıdı']]),
  K('satis', 'kisi', 8, ['taraftar', 'kanal'], (c) => !!c.satilan, 'Giden oyuncu', [(c) => `${c.satilan} takımdan ayrıldı. Bu satışı siz mi istediniz?`, (c) => `${c.satilan} artık bu formayı giymeyecek. Onu neden bıraktınız?`],
    [['ustlen', 'Karar benimdi, arkasındayım'], ['yonetim', 'Kulübün paraya ihtiyacı vardı'], ['genc', 'Yerine bir genç gelecek'], ['kapat', 'Giden için konuşmam']]),
  K('genc', 'kisi', 7, ['yerel', 'taraftar'], (c) => o_(c, c.gencO), (c) => `${c.o.yas} yaşında bir isim`, [(c) => `${c.o.yas} yaşındaki ${c.o.ad} son maçta ${Math.round(c.o.sonDk)} dakika oynadı. Bu kadar güven erken değil mi?`, (c) => `${c.o.ad} henüz ${c.o.yas} yaşında ama formayı kaptı. Geleceğin yıldızı mı?`],
    [['koru', 'Yaşına değil oyununa bakarım'], ['genc', 'Kapım bütün gençlere açık'], ['elestir', 'Yetenek var, yolu uzun']]),
  K('usta', 'kisi', 6, ['yerel'], (c) => o_(c, c.usta), (c) => `${c.o.yas} yaşında ve sahada`, [(c) => `${c.o.ad} ${c.o.yas} yaşında, hâlâ ${Math.round(c.o.sonDk)} dakika koşuyor. Daha ne kadar sürer?`, (c) => `${c.o.yas} yaşındaki ${c.o.ad} hâlâ sahada. Bırakma vakti gelmedi mi?`],
    [['koru', 'İstediği kadar oynar'], ['genc', 'Yerine gelecek genci hazırlıyoruz'], ['saka', 'Benden iyi durumda']]),
  K('yildizYedek', 'kisi', 7, ['kanal', 'taraftar'], (c) => o_(c, c.yildizYedek), (c) => `${c.o.ad} neden oynamıyor?`, [(c) => `${c.o.ad} son üç maçta hiç süre almadı. Aranızda bir sorun mu var?`, (c) => `${c.o.ad} üç maçtır sahada yok. Kulübede unutuldu mu?`],
    [['soz', 'Bu hafta sahada olacak'], ['calis', 'Formayı antrenmanda alır'], ['kapat', 'Kadroyu basınla yapmam']]),
  K('kaptan', 'kisi', 7, ['taraftar'], (c) => c.h >= 4 && c.galsiz >= 2 && c.kpt && c.kpt.sonDk > 0 && o_(c, c.kpt), 'Kaptanın omzundaki yük', [(c) => `Kaptan ${c.o.ad} bu dönemde yeterince ses çıkarıyor mu?`, (c) => `${c.galsiz} maçtır kazanamıyorsunuz. Kaptanınız ${c.o.ad} bu yükü taşıyor mu?`],
    [['koru', 'O odada en çok konuşan o'], ['takim', 'Yük bir kişinin değil, herkesin'], ['elestir', 'Kaptandan daha fazlasını bekliyorum']]),
   
  K('acilis', 'takvim', 8, ['yerel', 'kanal', 'taraftar'], (c) => c.h <= 2, 'Yeni sezon', [(c) => `Sezon başladı. ${c.hedef ? (c.hedef === 1 ? 'Yönetim şampiyonluk istiyor' : `Yönetim ilk ${c.hedef} sırayı istiyor`) + ', siz' : 'Siz'} ne istiyorsunuz?`, () => `Hocam, bu sezondan ne bekliyorsunuz?`],
    [['ates', 'Her maçı kazanmak istiyorum'], ['sakin', 'Adım adım gideceğiz'], ['tribun', 'Tribünün gurur duyacağı bir takım'], ['genc', 'Gençlerin büyüdüğü bir sezon']]),
  K('yari', 'takvim', 9, ['kanal', 'yerel'], (c) => c.kalan > 5 && Math.abs(c.h - Math.floor((c.h + c.kalan) / 2)) < 1, 'İlk yarının karnesi', [(c) => `Ligin yarısı bitti, ${c.puan} puanla ${c.sira}. sıradasınız. Kendinize kaç verirsiniz?`, (c) => `İlk yarıyı ${c.sira}. sırada kapattınız. Takımın karnesi nasıl?`],
    [['ustlen', 'Kendime geçer not vermiyorum'], ['takim', 'Notu oyuncularıma verin, onlar hak etti'], ['ates', 'İkinci yarı başka bir takım izleyeceksiniz']]),
  K('sonBes', 'takvim', 9, ['kanal', 'taraftar'], (c) => c.kalan === 5, 'Son beş hafta', [(c) => `Beş hafta kaldı, ${c.sira}. sıradasınız. Takımın nefesi yeter mi?`, () => `Son beş maç. Bu yolun sonunu nasıl oynayacaksınız?`],
    [['ates', 'Beş maç, beş final'], ['sakin', 'Hesap makinem yok, maç maç bakarım'], ['dinlen', 'Nefesi iyi paylaştıracağım']]),
  K('sonMac', 'takvim', 10, ['yerel', 'taraftar', 'kanal'], (c) => c.kalan === 1, 'Sezonun son haftası', [(c) => `Son hafta geldi, ${c.sira}. sıradasınız. Bu sezonu bir cümleyle anlatır mısınız?`, (c) => `${c.puan} puanla son maça çıkıyorsunuz. İçinize sindi mi?`],
    [['tribun', 'Tribünle yürüdüğümüz bir yıldı'], ['ustlen', 'Daha iyisini yapabilirdim'], ['iddia', 'Son maçı da kazanıp öyle konuşalım'], ['takim', 'Bu grupla gurur duyuyorum']]),
  K('kupaYolu', 'takvim', 8, ['kanal', 'taraftar'], (c) => c.kalan <= 8 && c.kalan >= 2 && c.sira >= 6 && c.sira <= 11 && c.sekizFark != null, 'İlk sekiz hesabı', [(c) => (c.sira <= 8 ? `Kupa için ilk sekiz gerekiyor, siz ${c.sira}. sıradasınız ve 9. sıra ${c.sekizFark} puan geride. Rahat mısınız?` : `Kupa için ilk sekiz gerekiyor, 8. sıra ${c.sekizFark} puan ötede. Yetişir misiniz?`), (c) => `${c.kalan} hafta kaldı, ${c.sira}. sıradasınız. İlk sekiz gerçekçi mi hocam?`],
    [['iddia', 'O sekizde biz varız'], ['sakin', 'Kendi maçımıza bakıyoruz'], ['calis', 'Bugünden sonra izin yok']]),
   
  K('derbiOnu', 'once', 10, ['taraftar', 'kanal'], (c) => c.derbi && !!c.N_, 'Derbi haftası', [(c) => `Sırada ${c.N_} var, derbi haftası. Takım buna hazır mı?`, (c) => `${c.N_} ile hesaplaşma vakti. Oyuncularınız derbinin ne demek olduğunu biliyor mu?`],
    [['iddia', 'Bu derbiyi alacağız'], ['tribun', 'Tribün yanımızdaysa korkmam'], ['sakin', 'Derbi de üç puanlık bir maç'], ['saka', 'Derbinin tarihini duvara astım']]),
  K('liderOnu', 'once', 9, ['kanal', 'yerel'], (c) => c.h >= 5 && c.rs === 1 && c.sira > 1, 'Sırada lider var', [(c) => `Sırada lider ${c.N_} var. Favori kim hocam?`, (c) => `Lider ${c.N_} ile oynayacaksınız. Beraberliğe razı mısınız?`],
    [['iddia', 'Lideri yeneceğiz'], ['sakin', 'Favori onlar, bizim kaybedecek şeyimiz yok'], ['calis', 'Zayıf yanlarını buldum, hafta boyu çalışacağız']]),
  K('zirveOnu', 'once', 8, ['kanal', 'taraftar'], (c) => c.h >= 5 && c.rs >= 2 && c.rs <= 3 && Math.abs(c.sira - c.rs) >= 1, 'Zirve sınavı', [(c) => `${c.rs}. sıradaki ${c.N_} ile oynuyorsunuz. Gözünüz korkuyor mu?`, (c) => `Rakip ${c.N_}, ligin ${c.rs}. sırasında. Çekiniyor musunuz?`],
    [['ates', 'Biz kimseden çekinmeyiz'], ['iddia', 'Üç puanı alıp konuşacağız'], ['sakin', 'İyi takım, saygı duyuyoruz']]),
  K('dipOnu', 'once', 7, ['kanal', 'yerel'], (c) => c.h >= 5 && c.rs >= c.N - 2 && c.rs - c.sira >= 4, 'Kolay maç var mı?', [(c) => `${c.N_} ligin ${c.rs}. sırasında. Bu maç kolay geçer mi?`, (c) => `Sıradaki rakip ${c.rs}. sırada. Kaybederseniz bahane kalmaz, değil mi?`],
    [['iddia', 'Kazanıp geçeceğiz'], ['calis', 'Kolay maç diyeni oynatmam'], ['dinlen', 'Bazı isimleri dinlendireceğim']]),
  K('rovansYen', 'once', 8, ['taraftar', 'kanal'], (c) => c.ilkMac && c.ilkMac.s === 'M', 'Rövanş', [(c) => `İlk maçı ${c.ilkMac.a}–${c.ilkMac.y} kaybetmiştiniz. ${c.N_} ile hesap kapanacak mı?`, (c) => `${c.N_} sizi ilk maçta yendi. Bu kez ne farklı olacak?`],
    [['iddia', 'Hesap bu hafta kapanır'], ['calis', 'Her dakikasını izledik'], ['sakin', 'Eski maç eskide kaldı']]),
  K('rovansGal', 'once', 6, ['yerel'], (c) => c.ilkMac && c.ilkMac.s === 'G', 'Yenilen rakiple ikinci maç', [(c) => `${c.N_} takımını ilk maçta ${c.ilkMac.a}–${c.ilkMac.y} yenmiştiniz. Yine aynı planla mı çıkacaksınız?`, (c) => `İlk maçı siz kazandınız. ${c.N_} bu kez hazırlıklı gelir mi?`],
    [['calis', 'Plan değişti, ben de değiştim'], ['ates', 'Bir daha yenmek istiyoruz'], ['saka', 'Aynı planı söylersem işe yaramaz']]),
  K('rakipSeri', 'once', 8, ['kanal'], (c) => c.h >= 4 && c.rGal >= 4, 'Rakip formda', [(c) => `${c.N_} ${c.rGal} maçtır kazanıyor. Onları nasıl durduracaksınız?`, (c) => `Rakip ${c.rGal} maçlık seriyle geliyor. Bu seri sizde biter mi?`],
    [['iddia', 'Her seri bir yerde biter: burada'], ['calis', 'Kilidi analiz ekibiyle çözdük'], ['sakin', 'Formda bir rakip, dikkatli olacağız']]),
  K('rakipKriz', 'once', 6, ['yerel', 'kanal'], (c) => c.h >= 5 && c.rBos >= 4, 'Rakip zor günde', [(c) => `${c.N_} ${c.rBos} maçtır kazanamıyor. Yaralı rakip tehlikeli midir?`, (c) => `Rakip ${c.rBos} maçtır galibiyetsiz. Bu sizin fırsatınız mı?`],
    [['calis', 'Yaralı takım en zor rakiptir'], ['ates', 'Fırsat varsa alırız'], ['saka', 'Doktorlukları bizde değil']]),
  K('evFobi', 'once', 8, ['taraftar', 'yerel'], (c) => c.ev && c.evBos >= 3, 'İç sahada galibiyet yok', [(c) => `Kendi sahanızda ${c.evBos} maçtır kazanamadınız. Tribün baskı mı yapıyor?`, (c) => `İç sahada ${c.evBos} maçtır üç puan yok. Taraftar bu hafta neden gelsin?`],
    [['tribun', 'Tribün gücümüz, birlikte bitireceğiz'], ['iddia', 'Bu hafta evimizde kazanıyoruz'], ['ustlen', 'Bizi izleyen haklı, ben çözeceğim']]),
  K('dpFobi', 'once', 7, ['kanal', 'yerel'], (c) => !c.ev && !!c.N_ && c.dpBos >= 4, 'Deplasman kâbusu', [(c) => `Deplasmanda ${c.dpBos} maçtır kazanamıyorsunuz. Yol mu yoruyor?`, (c) => `Dışarıda ${c.dpBos} maçlık galibiyet hasreti var. ${c.N_} deplasmanında biter mi?`],
    [['ates', 'Deplasmanda da ev sahibi gibi oynayacağız'], ['dinlen', 'Bir gün erken gidip dinleneceğiz'], ['saka', 'Forma rengini değiştirelim, belki o'], ['calis', 'Deplasman planını baştan yazdım']]),
  K('ustSira', 'once', 7, ['yerel', 'kanal'], (c) => c.h >= 8 && c.puanFark && c.puanFark.ust > 0 && c.puanFark.ust <= 3 && c.sira > 1, 'Bir basamak yukarısı', [(c) => `Üstünüzdeki ${c.puanFark.ad} ile aranızda ${c.puanFark.ust} puan var. Gözünüz orada mı?`, (c) => `${c.sira}. sıradasınız, bir üst basamak ${c.puanFark.ust} puan. Bu hafta geçer misiniz?`],
    [['iddia', 'Bu hafta geçeriz'], ['sakin', 'Tabloya sezon sonunda bakarım'], ['ates', 'Ben hep yukarı bakarım']]),
  K('eksikOnu', 'once', 7, ['yerel', 'taraftar'], (c) => !!c.N_ && o_(c, c.eksik), 'Eksik kadro', [(c) => `${c.N_} maçında ${c.o.ad} yok. Onsuz plan ne?`, (c) => `En güçlü isimlerinizden ${c.o.ad} sakat. Rakip bunu fırsat bilir mi?`],
    [['takim', 'Biri eksik, on bir kişiyiz'], ['koru', 'O dönene kadar yerini koruyacağız'], ['genc', 'Bir gence büyük şans doğdu']]),
   
  K('sozTuttu', 'soz', 10, ['kanal', 'taraftar', 'yerel'], (c) => c.s === 'G' && !!(c.z = c.onceki((x) => x.t === 'iddia', 1, 1)), 'Dediğin çıktı', [(c) => `${c.kac_(c.z)} “${c.z.ad}” demiştiniz, ${c.sk} kazandınız. Yine söz verir misiniz?`, (c) => `“${c.z.ad}” sözünüz tuttu: ${c.sk}. Sıradaki maç için de konuşur musunuz?`],
    [['iddia', 'Evet, sıradaki de bizim'], ['sakin', 'Her hafta söz verilmez'], ['takim', 'Ben söyledim, onlar yaptı']]),
  K('sozTutmadi', 'soz', 10, ['kanal', 'yerel'], (c) => c.son && c.s !== 'G' && !!(c.z = c.onceki((x) => x.t === 'iddia', 1, 1)), 'Tutmayan söz', [(c) => `${c.kac_(c.z)} “${c.z.ad}” demiştiniz, maç ${c.sk} bitti. Fazla mı konuştunuz?`, (c) => `“${c.z.ad}” sözünüz bende yazılı. ${c.R} maçı ${c.sk}. Ne diyorsunuz?`],
    [['ustlen', 'Söyledim, tutamadım, özür dilerim'], ['ates', 'Yine olsa yine söylerim'], ['saka', 'Bir dahakine kalemini saklarım']]),
  K('korundu', 'soz', 9, ['taraftar', 'yerel'], (c) => !!(c.z = c.onceki((x) => x.t === 'koru' && x.o && c.golSay[x.o] && c.kisi(x.o), 1, 6)) && o_(c, c.kisi(c.z.o)), (c) => `${c.o.ad} karşılığını verdi`, [(c) => `${c.kac_(c.z)} ${c.o.ad} için “${c.z.ad}” demiştiniz. Bu maçta gol attı. Haklı mıydınız?`, (c) => `Arkasında durduğunuz ${c.o.ad} golle cevap verdi. Size teşekkür etti mi?`],
    [['koru', 'Ona hep inandım'], ['takim', 'Onu takım ayakta tuttu'], ['saka', 'Bir kahve borcu var']]),
  K('elestirAtti', 'soz', 9, ['kanal', 'taraftar'], (c) => !!(c.z = c.onceki((x) => x.t === 'elestir' && x.o && c.golSay[x.o] && c.kisi(x.o), 1, 6)) && o_(c, c.kisi(c.z.o)), (c) => `${c.o.ad} cevabını sahada verdi`, [(c) => `${c.kac_(c.z)} ${c.o.ad} için “${c.z.ad}” demiştiniz, bugün gol attı. Haksızlık mı etmiştiniz?`, (c) => `Eleştirdiğiniz ${c.o.ad} golle cevap verdi. Sözünüzü geri alır mısınız?`],
    [['koru', 'Alıyorum, helal olsun'], ['calis', 'O sözler işe yaradı demek ki'], ['elestir', 'Bir golle fikrim değişmez']]),
  K('sozOyna', 'soz', 9, ['taraftar', 'kanal'], (c) => !!(c.z = c.onceki((x) => x.t === 'soz' && x.o && c.kisi(x.o) && !c.kisi(x.o).sakat && !(c.kisi(x.o).sonDk > 0), 1, 1)) && o_(c, c.kisi(c.z.o)), 'Oynamayan oyuncu', [(c) => `${c.o.ad} için “${c.z.ad}” demiştiniz ama ${c.R} maçında bir dakika oynamadı. Neden?`, (c) => `Geçen hafta ${c.o.ad} sözü verdiniz, onu sahada görmedik. Ne oldu?`],
    [['ustlen', 'Sözümü tutamadım, ona da söyledim'], ['calis', 'Hafta içi çalışması yetmedi'], ['kapat', 'Kadro işini burada konuşmam']]),
  K('yonetimSonra', 'soz', 8, ['kanal', 'yerel'], (c) => !!(c.z = c.onceki((x) => x.t === 'yonetim' && ISTEK.has(x.k), 3, 8)), 'Yönetimle ara', [(c) => `${c.kac_(c.z)} “${c.z.ad}” demiştiniz. Yönetimden ses geldi mi?`, (c) => `“${c.z.ad}” sözünüz hâlâ konuşuluyor. Aranız nasıl?`],
    [['sakin', 'Konuştuk, aynı masadayız'], ['yonetim', 'Söyledim, bekliyorum'], ['ustlen', 'O gün sinirliydim, üstüme düşeni yapacağım']]),
  K('sabirSonra', 'soz', 8, ['yerel', 'taraftar'], (c) => c.galsiz >= 2 && !!(c.z = c.onceki((x) => x.t === 'sakin' && ['galsiz3', 'dip', 'cokSut', 'yenilmez'].includes(x.k), 3, 8)), 'Sabır isteyen hoca', [(c) => `${c.kac_(c.z)} “${c.z.ad}” demiştiniz. Tablo değişmedi, hâlâ aynı fikirde misiniz?`, (c) => `“${c.z.ad}” sözünüzün üstünden ${c.h - c.z.h} hafta geçti. Taraftar daha ne kadar beklesin?`],
    [['ustlen', 'Beklemek zor, sorumlusu benim'], ['ates', 'Sabır bitti, artık kazanacağız'], ['sakin', 'Aynı fikirdeyim, vazgeçmem']]),
];

 
const D = (kod, t, kos, s, c) => ({ kod, tur: 'devam', t: [].concat(t), kos: kos || (() => true), s, c });
const KOTU = new Set(['kirmizi', 'penKacti', 'kendiKale', 'oruc', 'kaptan', 'sakatlik', 'eksikOnu']);    
export const DEVAM = [
  D('d-iddia1', 'iddia', (c) => !!c.N_, [(c) => `Bunu manşete yazarım hocam. ${c.N_} bu sözü duvara asarsa?`, () => `İddialı bir söz. Rakip bunu okuyunca ne düşünecek?`], [['ates', 'Assınlar, motive olurlar'], ['sakin', 'Rakibe saygısızlık etmedim'], ['saka', 'Harfleri büyük yazın']]),
  D('d-iddia2', 'iddia', (c) => c.rs > 0 && c.h >= 3, [(c) => `Kazanırız diyorsunuz ama ${c.N_} ligin ${c.rs}. sırasında. Dayanağınız ne?`, () => `Bu özgüven nereden geliyor, bize bir sebep söyler misiniz?`], [['takim', 'Dayanağım soyunma odası'], ['calis', 'Hafta içi çalışmayı gördüm'], ['tribun', 'Arkamda bu tribün var']]),
  D('d-iddia3', 'iddia', (c) => c.galsiz >= 2, [(c) => `Ama ${c.galsiz} maçtır kazanamıyorsunuz. Bu söz oyunculara baskı olmaz mı?`, (c) => `Son ${c.galsiz} maç ortadayken bu söz cesur değil mi?`], [['ustlen', 'Baskıyı ben alıyorum zaten'], ['ates', 'Baskıdan korkan futbol oynamasın'], ['koruT', 'Oyuncularım rahat, baskı bende']]),
  D('d-iddia4', 'iddia', null, [() => `Oyuncularınız da sizin kadar emin mi hocam?`, () => `Bunu takıma da söylediniz mi, yoksa ilk biz mi duyduk?`], [['takim', 'Onlar benden önce söyledi'], ['saka', 'Şimdi televizyondan duyarlar'], ['kapat', 'O odada konuşulan orada kalır']]),
  D('d-ates1', 'ates', null, [() => `Bu kadar sert konuşmak takımı germez mi?`, () => `Sesiniz yükseldi hocam. Bu öfke mi, inanç mı?`], [['sakin', 'İnanç, sakinim ben'], ['calis', 'Biraz gerginlik iyi gelir'], ['saka', 'Mikrofon fazla açık']]),
  D('d-ates2', 'ates', (c) => c.h >= 5 && c.sira > 3, [(c) => `Söz güzel ama ${c.sira}. sıradasınız. Tablo bu hırsı göstermiyor.`, (c) => `Hırs var ama ${c.sira}. sıradasınız. Tablo ne zaman değişecek?`], [['ustlen', 'Haklısınız, eksik benim'], ['iddia', 'Bu haftadan sonra gösterecek'], ['sakin', 'Tablo sezon sonunda okunur']]),
  D('d-ates3', 'ates', (c) => !!c.N_, [(c) => `Peki aynı hırsı ${c.N_} maçında ilk dakikadan görecek miyiz?`, (c) => `${c.N_} maçı da böyle ateşli mi geçecek?`], [['iddia', 'Evet, ve kazanacağız'], ['takim', 'Evet, on bir kişi birden'], ['calis', 'Konuşmayla değil, çalışmayla olur']]),
  D('d-ates4', 'ates', null, [() => `Taraftar bu sözleri sevecek. Kimin için söylediniz?`, () => `Bu sözler tribün için miydi, oyuncular için mi?`], [['tribun', 'Tribün için, onlar hak ediyor'], ['sakin', 'İkisi için de, ama önce oyun'], ['ates', 'Aynaya bakıp da söylüyorum']]),
  D('d-koru1', 'koru', (c) => !!c.o && KOTU.has(c.k0), [(c) => `Onu savunuyorsunuz ama herkes için aynı mı bu? ${c.o.ad} ayrıcalıklı mı?`, (c) => `Başka oyuncu olsa yine böyle konuşur muydunuz?`], [['takim', 'Kim olsa aynısını söylerdim'], ['elestir', 'İçeride ayrıca konuşacağız'], ['kapat', 'Bunu tartışmam']]),
  D('d-koru2', 'koru', (c) => !!c.o && KOTU.has(c.k0), [(c) => `${c.o.ad} bu desteği sahada geri öder mi?`, (c) => `Peki ${c.o.ad} bu güvene cevap verecek mi?`], [['sakin', 'Zaman verin, göreceksiniz'], ['ates', 'Öder, ben oyuncumu tanırım'], ['saka', 'Teşekkür istemem, oynasın yeter']]),
  D('d-koru3', 'koru', (c) => !!c.o && KOTU.has(c.k0) && c.galsiz >= 2, [(c) => `${c.galsiz} maçtır galibiyet yok. İsimleri korurken takımı feda etmiyor musunuz?`, () => `Taraftar isim değil sonuç istiyor. Onlara ne diyeceksiniz?`], [['ustlen', 'Sonucun hesabını bana sorsunlar'], ['tribun', 'Haklılar, onlara borçluyuz'], ['calis', 'Koruyorum ama forma garanti değil']]),
  D('d-koru4', 'koru', (c) => !!c.o, [(c) => `Yarın kulübede oturursa ${c.o.ad} bu sözleri hatırlatmaz mı?`, () => `Bu söz kadro garantisi mi hocam?`], [['calis', 'Garanti yok, çalışan oynar'], ['koru', 'Oynayacak, merak etmeyin'], ['kapat', 'Kadroyu maç günü görürsünüz']]),
  D('d-koru5', 'koru', (c) => !!c.o && !KOTU.has(c.k0), [() => `Bu kadar övgü onu şımartmaz mı?`, (c) => `${c.o.ad} bu sözleri okuyunca rahatlamaz mı?`], [['calis', 'Şımarırsa ilk ben görürüm'], ['koru', 'Ayağı yere basan biri'], ['saka', 'Gazeteyi ondan saklarız']]),
  D('d-koru6', 'koru', (c) => !!c.o && !KOTU.has(c.k0) && c.o.yas <= 29, [(c) => `Büyük bir kulüp ${c.o.ad} için kapıyı çalarsa bırakır mısınız?`, (c) => `${c.o.ad} için teklif gelirse ne yapacaksınız?`], [['koru', 'O kapıyı ben açmam'], ['yonetim', 'O karar yönetimin'], ['sakin', 'Gelince konuşuruz']]),
  D('d-koru7', 'koru', (c) => !!c.o && !KOTU.has(c.k0), [(c) => `Her şey ${c.o.ad} üzerine kurulursa, o olmadığında ne olacak?`, () => `Rakipler artık ona iki kişi koyar. Önleminiz var mı?`], [['takim', 'O zaman öbürleri boş kalır'], ['calis', 'İkinci planımız hazır'], ['genc', 'Arkasında bir genç yetişiyor']]),
  D('d-elestir1', 'elestir', null, [(c) => (c.o ? `Bunları ${c.o.ad} da sizden duydu mu, yoksa bizden mi öğrenecek?` : `Bunları oyuncularınızın yüzüne de söylediniz mi?`), () => `Soyunma odasında da bu kadar açık mıydınız?`], [['calis', 'Önce içeride, sonra burada söyledim'], ['ustlen', 'Belki burada söylememeliydim'], ['sakin', 'Açık konuşmak bizde ayıp değil']]),
  D('d-elestir2', 'elestir', null, [() => `Bu sözler yarın manşet olur. Küsen olursa?`, () => `Sert konuştunuz. Takımı kaybetmekten korkmuyor musunuz?`], [['ates', 'Küsen değil, cevap veren isterim'], ['koru', 'Küsmez, onu tanıyorum'], ['takim', 'Bu takım benden büyük']]),
  D('d-elestir3', 'elestir', (c) => c.h >= 4, [() => `Oyuncular eksik diyorsunuz, peki sizin hiç hatanız yok mu?`, () => `Kadroyu seçen sizsiniz. Pay sizde değil mi?`], [['ustlen', 'Var, ilk hata bende'], ['yonetim', 'Elimdeki kadro bu'], ['calis', 'Hatamı pazartesi düzelttim']]),
  D('d-yonetim1', 'yonetim', null, [() => `Yani sorumlu yönetim mi? Bunu başkana da söylediniz mi?`, () => `Topu yönetime attınız. Onlar bunu duyunca ne diyecek?`], [['ates', 'Aynısını yüzlerine de söyledim'], ['sakin', 'Suçlamıyorum, durumu anlatıyorum'], ['saka', 'Telefonum bu gece kapalı']]),
  D('d-yonetim2', 'yonetim', (c) => c.kasa < c.gider * 3, [() => `Kasada büyük para olmadığını biliyorsunuz. Yine de transfer mi istiyorsunuz?`, () => `Bütçe belli hocam. Parasız çözümünüz var mı?`], [['genc', 'Var: altyapı'], ['takim', 'Elimdekilerle savaşırım'], ['yonetim', 'Çözüm benim işim değil']]),
  D('d-yonetim3', 'yonetim', (c) => c.alim > 0, [(c) => `Bu sezon ${c.alim} transfer yaptınız. Yine de yetmiyor mu?`, (c) => `${c.alim} oyuncu aldınız. Onlardan memnun değil misiniz?`], [['sakin', 'Memnunum, ama derinlik lazım'], ['elestir', 'Bazıları beklediğimi vermedi'], ['takim', 'Gelenler de bu ailenin parçası']]),
  D('d-yonetim4', 'yonetim', null, [() => `Taraftar şimdi yönetime dönecek. İstediğiniz bu mu?`, () => `Kulüp içinde kavga mı var, açık konuşalım mı?`], [['tribun', 'Taraftar takımına sahip çıksın'], ['kapat', 'Kavga yok, konu kapandı'], ['ustlen', 'Hayır, eksik kalan benim']]),
  D('d-ustlen1', 'ustlen', null, [() => `Hep siz üstleniyorsunuz. Oyuncuların hiç mi payı yok?`, () => `Sorumluluğu aldınız. Peki sahadakilerin payı ne?`], [['koruT', 'Onlara dokundurmam'], ['elestir', 'Var, onu içeride konuştuk'], ['sakin', 'Hoca kaybeder, takım kazanır']]),
  D('d-ustlen2', 'ustlen', (c) => c.galsiz >= 3, [(c) => `Sorumluysanız, bir sonraki adım istifa mı?`, (c) => `${c.galsiz} maç oldu. Koltuğu bırakmak aklınızdan geçiyor mu?`], [['ates', 'Kaçmak kolay, ben kalıp düzelteceğim'], ['calis', 'İstifa değil mesai, sabah yedideyiz'], ['yonetim', 'O kararı yönetim verir']]),
  D('d-ustlen3', 'ustlen', null, [() => `Peki neyi farklı yapacaksınız, somut bir şey söyler misiniz?`, () => `Hatayı buldunuz diyelim. Bu hafta ne değişecek?`], [['calis', 'Antrenman düzeni değişiyor'], ['genc', 'İlk 11’de yeni yüzler göreceksiniz'], ['kapat', 'Rakibe burada anlatmayayım']]),
  D('d-ustlen4', 'ustlen', null, [() => `Bu yük eve kadar geliyor mu hocam?`, () => `Eve gidince de bunu düşünür müsünüz?`], [['tribun', 'Düşünürüm, en çok da taraftarı'], ['saka', 'Evde de aynı soruyu soruyorlar'], ['sakin', 'Düşünürüm, sonra uyurum']]),
  D('d-sakin1', 'sakin', null, [() => `Çok sakinsiniz. Taraftar aynı sakinlikte değil, biliyor musunuz?`, () => `Bu sakinlik umursamazlık diye okunursa?`], [['tribun', 'Tribünün heyecanı bana yeter'], ['ates', 'İçim yanıyor, siz görmüyorsunuz'], ['saka', 'Tansiyonum yirmi yıldır böyle']]),
  D('d-sakin2', 'sakin', (c) => !!c.N_, [(c) => `Peki ${c.N_} maçında ne görmek istiyorsunuz?`, (c) => `Bir de ${c.N_} maçını soralım. Sonuç ne olur?`], [['iddia', 'Kazanacağız, bu kadar net'], ['calis', 'Planımıza sadık bir takım'], ['dinlen', 'Önce taze bacaklar']]),
  D('d-sakin3', 'sakin', null, [() => `Bunu her hocadan duyuyoruz. Bize bir manşet vermez misiniz?`, () => `Klasik cevap oldu hocam. Manşet vermeyecek misiniz?`], [['saka', 'Manşeti siz bulursunuz'], ['ates', 'O zaman yazın: kimseden korkmuyoruz'], ['kapat', 'Ben maç kazanmaya çalışıyorum']]),
  D('d-sakin4', 'sakin', (c) => c.h >= 6 && c.sira > 0, [(c) => `Sakin kalmak ${c.sira}. sırada kolay mı?`, (c) => `Sıranız ${c.sira}. Bu sakinlik nereden geliyor?`], [['sakin', 'Hedef belli, yol belli'], ['iddia', 'Yükseleceğimizi biliyorum da ondan'], ['ustlen', 'Kolay değil, geceleri ben biliyorum']]),
  D('d-calis1', 'calis', null, [() => `Çok çalışmak takımı yormaz mı hocam?`, () => `Antrenmanları ağırlaştırdınız mı? Oyuncular ne diyor?`], [['dinlen', 'Dengeyi biliyorum, dinlenecekler de'], ['ates', 'Yorulan kenara gelir'], ['takim', 'İsteyen onlar oldu']]),
  D('d-calis2', 'calis', (c) => ['yen3', 'yildizYedek', 'cokKart', 'liderlikGitti', 'dipOnu', 'cokYiyen', 'gal3', 'kupaYolu', 'sozOyna', 'golYok'].includes(c.k0), [() => `Kimin yeri tehlikede, isim verir misiniz?`, () => `Bu bir uyarı mı? Kime?`], [['kapat', 'İsim vermem, bilen bilir'], ['elestir', 'Kendini rahat hisseden herkese'], ['koruT', 'Kimseyi hedef göstermem']]),
  D('d-calis3', 'calis', (c) => !!c.N_, [(c) => `${c.N_} maçına kadar yetişir mi bu dersler?`, (c) => `Bir haftada ne düzelir, gerçekçi olalım.`], [['iddia', 'Yetişir, kazanacağız'], ['sakin', 'Bir kısmı, gerisi zamanla'], ['saka', 'Ödev verdim, kontrol edeceğim']]),
  D('d-calis4', 'calis', null, [() => `Peki bu çalışma skora ne zaman yansır?`, () => `Çalışıyoruz demek kolay. Sahada ne zaman göreceğiz?`], [['sakin', 'Birkaç hafta, söz değil süreç'], ['ates', 'İlk düdükte göreceksiniz'], ['ustlen', 'Göremezseniz bana yazın']]),
  D('d-calis5', 'calis', null, [() => `Oyuncular bu tempodan memnun mu?`, () => `Bu tempoda oyuncularla aranız bozulmaz mı?`], [['takim', 'Aynı terliyoruz, aramız iyi'], ['saka', 'Şikâyet eden bir tur daha koşuyor'], ['kapat', 'Aramızı burada konuşmayalım']]),
  D('d-takim3', 'takim', null, [() => `Takım diyorsunuz, isim vermiyorsunuz. Bugün kimi ayrı tutarsınız?`, () => `Birini seçmek zorunda kalsanız kimi seçerdiniz?`], [['takim', 'Seçmem, on birini de yazın'], ['genc', 'Gençlerimi ayrı tutarım'], ['saka', 'Malzemecimizi, hiç hata yapmadı']]),
  D('d-takim4', 'takim', (c) => !!c.N_, [(c) => `Bu hava ${c.N_} maçına da yeter mi?`, (c) => `${c.N_} karşısında da aynı takımı görecek miyiz?`], [['iddia', 'Göreceksiniz, kazanarak'], ['calis', 'Aynısını değil, daha iyisini'], ['sakin', 'Umarım, her maç ayrı hikâye']]),
  D('d-takim1', ['takim', 'tribun'], null, [() => `Güzel sözler. Peki eksik gördüğünüz bir şey yok mu?`, () => `Hep övgü mü duyacağız hocam?`], [['calis', 'Var, listesi antrenman sahasında'], ['sakin', 'Var ama bugün günü değil'], ['yonetim', 'Kadro derinliği, hepsi bu']]),
  D('d-takim2', 'takim', null, [() => `Birlik diyorsunuz, yedekler de aynı hissediyor mu?`, () => `Oynamayanlar mutlu mu bu takımda?`], [['takim', 'Kulübe de sahanın parçası'], ['genc', 'Sıra bekleyen gençler oynayacak'], ['elestir', 'Mutsuz olan çalışıp alsın']]),
  D('d-tribun1', 'tribun', null, [() => `Taraftara söz mü bu hocam? Ne görecekler?`, () => `Tribün bunu alkışlar. Ama karşılık ister, hazır mısınız?`], [['iddia', 'Sıradaki maçta galibiyet görecekler'], ['ates', 'Terinin son damlasını veren bir takım'], ['ustlen', 'Karşılığını veremezsem suç benim']]),
  D('d-tribun2', 'tribun', null, [() => `Tribünden ıslık gelirse ne yapacaksınız?`, () => `Islık da gelir tribünden. Alınır mısınız?`], [['tribun', 'Hepsinin yeri başımızın üstü'], ['sakin', 'Alınmam, seven kızar'], ['saka', 'Islığı hakem için sanıyorum']]),
  D('d-tribun3', 'tribun', (c) => !!c.N_, [(c) => `${c.N_} maçında tribünden ne bekliyorsunuz?`, () => `Peki sıradaki maçta taraftar ne yapsın?`], [['tribun', 'Doksan dakika susmasınlar'], ['takim', 'Önce biz onları ayağa kaldıracağız'], ['sakin', 'Gelmeleri yeter, gerisi bizde']]),
  D('d-genc1', 'genc', null, [() => `Gençler baskıyı kaldırabilir mi?`, () => `Bir genç hata yaparsa ilk maçta mı kesersiniz?`], [['genc', 'Hata yapmadan büyünmez'], ['calis', 'Hazır olan oynar, yaşına bakmam'], ['takim', 'Ağabeyleri yanlarında']]),
  D('d-genc2', 'genc', (c) => c.K.some((o) => o.yas >= 32), [() => `Tecrübeliler bu işe ne diyor?`, () => `Gençlere yer açarken ağabeyleri küstürmez misiniz?`], [['takim', 'Yol gösteren onlar'], ['elestir', 'Forma kimsenin tapulu malı değil'], ['sakin', 'Herkesin zamanı gelecek']]),
  D('d-dinlen1', 'dinlen', null, [() => `Dinlenme diyorsunuz, puan kaybederseniz pişman olmaz mısınız?`, () => `Dinlendirdiğiniz hafta puan kaybederseniz?`], [['ustlen', 'Karar benim, risk de benim'], ['kapat', 'O gün gelirse konuşuruz'], ['genc', 'Yerlerine gençler hazır']]),
  D('d-dinlen2', 'dinlen', null, [() => `Büyük takımlar üç günde bir oynuyor. Sizinki neden yoruluyor?`, () => `Taraftar dinlenen değil koşan takım istiyor.`], [['calis', 'Dinlenen daha hızlı koşar'], ['yonetim', 'Onların kulübesi daha kalabalık'], ['tribun', 'Tribüne koşan bir takım sunacağız']]),
  D('d-saka1', 'saka', null, [() => `Güldük hocam, ama taraftar gülmüyor olabilir.`, () => `Espri güzel. Şimdi ciddi soralım: içiniz rahat mı?`], [['sakin', 'Rahat, çünkü çalışıyoruz'], ['ustlen', 'Değil, ama belli etmem'], ['tribun', 'Taraftar beni bilir, onlar için buradayım']]),
  D('d-saka2', 'saka', null, [() => `Soyunma odasında da böyle misiniz?`, () => `Şakayı bırakırsak, takımda hava nasıl?`], [['takim', 'Birbirine gülen takım birbirine koşar'], ['calis', 'Kapı kapanınca şaka biter'], ['kapat', 'İçerisi içeride kalır']]),
  D('d-saka3', 'saka', (c) => !!c.N_, [(c) => `Keyfiniz yerinde. ${c.N_} maçından sonra da böyle gülecek miyiz?`, (c) => `Bu rahatlık ${c.N_} maçına güvenden mi geliyor?`], [['iddia', 'Güleceğiz, üç puanla'], ['sakin', 'Futbol bu, belli olmaz'], ['calis', 'Rahatlık değil, hazırlık']]),
  D('d-kapat1', 'kapat', null, [() => `Cevap vermediniz hocam. Bir daha sorayım mı?`, () => `Konuyu kapatıyorsunuz ama yarın herkes bunu yazacak.`], [['kapat', 'Cevabım değişmez'], ['sakin', 'Zamanı gelince konuşurum'], ['saka', 'Yazınca bana da okuyun']]),
  D('d-kapat2', 'kapat', null, [() => `Sessizliğiniz bir şey mi saklıyor?`, () => `Taraftarın bilmeye hakkı yok mu?`], [['tribun', 'Taraftar sahada cevabı görecek'], ['ustlen', 'Haklısınız, sorumluluk bende'], ['ates', 'Konuşmayı değil kazanmayı severim']]),
  D('d-soz1', 'soz', (c) => !!c.o, [(c) => `Bunu kayda aldım hocam: ${c.o.ad} oynuyor. Peki kim kesiliyor?`, (c) => `${c.o.ad} için söz verdiniz. Yerine geçtiği oyuncu ne diyecek?`], [['calis', 'Kesilen çalışıp geri alır'], ['takim', 'Burada herkes sırasını bilir'], ['kapat', 'Onu maç günü konuşuruz']]),
  D('d-soz2', 'soz', null, [() => `Kadroyu bugünden açıkladınız. Rakip sevinmez mi?`, () => `Kadroyu açık ettiniz. Pişman olmaz mısınız?`], [['ates', 'Bilsinler, yine durduramazlar'], ['sakin', 'Benim sözüm sözdür'], ['saka', 'O zaman bu toplantı hiç olmadı']]),
];
TAVIR.koruT = { ad: 'Takımını koruyan', e: [['moral', 'mizac+', 3, 2], ['moral', 'sadik+', 3, 2]] };

 
const TUR_YER = { mac: 'sonra', gidis: 'sonra', kisi: 'sonra', takvim: 'once', once: 'once', soz: 'sonra' };
const yaz = (v, c) => (typeof v === 'function' ? v(c) : v);
const temiz = (t) => typeof t === 'string' && t && !/undefined|NaN|null|\[object/.test(t);
export function basinDefteri(D0, lig) { const s = lig.sezon || null, B = D0.basin; if (!B || B.sezon !== s) D0.basin = { sezon: s, son: -9, say: 0, soru: {}, eski: B ? Object.keys(B.soru || {}) : [], kisi: {}, soz: [] }; return D0.basin; }
 
export function adaylar(c, B, r) {
  const L = []; for (const q of SORU) {
    if (B.soru[q.kod] != null) continue; const v = { ...c, o: null, z: null }; let ok = false; try { ok = !!q.kos(v); } catch (e) { console.error('basın koşulu:', q.kod, e); }
    if (!ok || (v.o && c.h - (B.kisi[v.o.id] ?? -99) < 4 && q.tur !== 'soz')) continue; L.push({ q, v, p: q.p + r() * 2 - (B.eski.includes(q.kod) ? 1.5 : 0) - (B.sonTur === q.tur ? .8 : 0) }); }
  return L.sort((a, b) => b.p - a.p);
}
const cevaplar = (q, v) => q.c.filter(([t]) => (v.o || (t !== 'koru' && t !== 'soz')) && !(t === 'soz' && v.o.sakat) && !(t === 'yonetim' && q.kos2 && !q.kos2(v)) && !(t === 'genc' && !v.K.some((o) => o.yas <= 21))).map(([t, ad]) => ({ t, ad }));
function soruKur(q, v, r, muh) { const s = q.s[Math.floor(r() * q.s.length)], metin = yaz(s, v), cev = cevaplar(q, v); if (!temiz(metin) || cev.length < 2) return null; return { kalip: q.kod, tur: q.tur, muh, o: v.o ? v.o.id : null, metin, konu: q.konu ? yaz(q.konu, v) : '', cev, z: v.z ? v.z.no : null }; }
const zarla = (lig, h, ek) => uretec(tohumla(['basin', lig.sezon, h, lig.macTuzu || '', ek].join('|')));

 
export function toplantiAc(lig, D0, d, siklik) {
  const B = basinDefteri(D0, lig), h = d.h; if (h < 1 || d.kalan < 1 || B.say >= AYAR.enCok || B.say >= AYAR.bas + (AYAR.enCok - AYAR.bas) * h / (h + d.kalan)) return null;    
  const r = zarla(lig, h, 'ac'), c = gercekler(lig, d, B), L = adaylar(c, B, r), A = L[0]; if (!A) return null;
  const p = A.q.p, ara = h - B.son; if (p < (siklik === 'az' ? AYAR.esikAz : AYAR.esik) || ara < (p >= 10 ? 1 : p >= 9 ? AYAR.araBuyuk : AYAR.ara)) return null;
  for (const x of L) { if (x.q.p < p - 2) break; const muh = muhabirSec(x.q, r), s = soruKur(x.q, x.v, r, muh); if (!s) continue; const uc = x.q.p >= 9 || (x.q.p >= 8 && r() < .4); return acikYap(d, c, s, { no: 1, top: uc ? 3 : 2, yer: TUR_YER[x.q.tur] || 'once', once: [], bas: s.konu }); }
  return null;
}
function muhabirSec(q, r, haric) { let L = q.m.filter((x) => x !== haric); if (!L.length) L = Object.keys(MUHABIR).filter((x) => x !== haric); const huy = L[Math.floor(r() * L.length)], M = MUHABIR[huy]; return { huy, ad: M.ad[Math.floor(r() * M.ad.length)], kurum: M.kurum }; }
function acikYap(d, c, s, t) {
  return { kod: 'basin', tur: 'basin', hafta: d.h, kim: `${s.muh.ad} · ${s.muh.kurum}`, o: s.o, baslik: s.konu || t.bas, metin: s.metin, sec: s.cev.map((x) => x.ad),
    basin: { no: t.no, top: t.top, yer: t.yer, bas: t.bas, kalip: s.kalip, tur: s.tur, muh: s.muh, tavir: s.cev.map((x) => x.t), ton: s.cev.map((x) => TAVIR[x.t].ad), once: t.once, z: s.z, mac: t.yer === 'once' ? (c.N_ ? { rakip: c.N_, ev: !!d.ev } : null) : c.R ? { rakip: c.R, sk: c.sk, s: c.s } : null, bahis: !!t.bahis } };
}
 
export function etkiler(t, o, kat, bahisVar) { const T = TAVIR[t] || TAVIR.sakin; let E = T.e; if (bahisVar && E.some((e) => e[0] === 'bahis')) E = t === 'soz' ? [['moral', 'o', 5, 1]] : [['moral', 'hirs+', 4, 2], ['moral', 'mizac+', -2, 1]]; const yar = (L) => L.map((x) => [x[0], x[1], Math.sign(x[2]) * Math.max(1, Math.round(Math.abs(x[2]) * kat)), x[3]]);
  return E.filter((e) => o || e[1] !== 'o').map((e) => (kat === 1 ? e : e[0] === 'bahis' ? ['bahis', { ...e[1], iyi: yar(e[1].iyi), kotu: yar(e[1].kotu) }] : e[0] === 'moral' ? [e[0], e[1], Math.sign(e[2]) * Math.max(1, Math.round(Math.abs(e[2]) * kat)), Math.max(1, e[3] - 1)] : [e[0], e[1], Math.sign(e[2]) * Math.max(1, Math.round(Math.abs(e[2]) * kat))])); }

 
export function toplantiCevap(lig, D0, d, i, isle) {
  const a = D0.acik, b = a.basin, B = basinDefteri(D0, lig), h = a.hafta, g = D0.gecmis.filter((q) => q.kod === 'basin' && q.hafta === h).pop();
  if (i < 0) { if (b.no === 1) { B.son = h; B.gec = (B.gec || 0) + 1; B.soru[b.kalip] = h; } bitir(); return { ad: '', ozet: [], acik: null, gec: true }; }
  const t = b.tavir[i], ad = a.sec[i]; if (!t || !ad) return null;
  const kat = b.no === 1 ? 1 : AYAR.ek, E = etkiler(t, a.o, kat, b.bahis).map((e) => (e[0] === 'bahis' ? ['bahis', { ...e[1], kod: 'basin', ad }] : e)), tp = tepki(b.muh.huy, t); if (tp) E.push(['moral', MUHABIR[b.muh.huy].kime, tp, 1]);
  let ozet = isle(E, a.o); if (!ozet.length) ozet = isle([['moral', 'hepsi', 1, 1]], null);    
  if (b.no === 1) { B.son = h; B.say++; B.sonTur = b.tur; if (g) { g.sec = i; g.ad = ad; g.baslik = a.baslik; g.ozet = []; } } if (g) g.ozet = (g.ozet || []).concat(ozet);
  B.soru[b.kalip] = h; if (a.o) B.kisi[a.o] = h; const no = (B.soz.length ? B.soz[B.soz.length - 1].no : 0) + 1; B.soz.push({ no, h, k: b.kalip, t, ad, o: a.o || null }); if (b.z) { const z = B.soz.find((x) => x.no === b.z); if (z) z.sorul = 1; }
  const once = [...b.once, { s: a.metin, c: ad, t, kim: b.muh.ad, huy: b.muh.huy, tp, ozet }]; let ac = null; const bahis = b.bahis || E.some((e) => e[0] === 'bahis');
  if (b.no < b.top) {
    const r = zarla(lig, h, 's' + (b.no + 1)), c = gercekler(lig, d, B), v = { ...c, o: a.o ? c.kisi(a.o) : null, k0: b.kalip };
    const devam = () => { const L = DEVAM.filter((q) => q.t.includes(t) && B.soru[q.kod] == null && (() => { try { return !!q.kos(v); } catch (e) { return false; } })()); while (L.length) { const q = L.splice(Math.floor(r() * L.length), 1)[0], s = soruKur(q, v, r, b.muh); if (s) return s; } return null; };
    const baska = () => { for (const x of adaylar(c, B, r)) { if (x.q.p < 6) break; if (x.q.tur === b.tur || (x.v.o && x.v.o.id === a.o)) continue; const s = soruKur(x.q, x.v, r, muhabirSec(x.q, r, b.muh.huy)); if (s) return s; } return null; };
    const s = b.no === 1 ? devam() || baska() : baska() || devam(); if (s) ac = acikYap(d, c, s, { no: b.no + 1, top: b.top, yer: b.yer, once, bas: b.bas, bahis }); }
  if (ac) { D0.acik = ac; return { ad, ozet, acik: ac }; }
  B.ozet = { h, bas: b.bas, once, manset: manset(once, r0(lig, h)) }; bitir(); return { ad, ozet, acik: null };
  function bitir() { D0.acik = null; if (B.soz.length > 24) B.soz = B.soz.slice(-24); }
}
const r0 = (lig, h) => zarla(lig, h, 'manset');
 
const MANSET = { sakin: ['Hoca sakin', 'Acele yok'], iddia: ['Meydan okudu', 'Sözünü ortaya koydu'], ates: ['Hoca ateşli', 'Geri adım yok'], koru: ['Oyuncusuna kol kanat gerdi', 'Arkasında durdu'], koruT: ['Takımına dokundurmadı', 'Kalkan oldu'], elestir: ['Lafını esirgemedi', 'Açık konuştu'], yonetim: ['Top yönetimde', 'Yönetime mesaj'], ustlen: ['Faturayı üstlendi', 'Suçu kendinde buldu'], calis: ['Tatil yok', 'Mesaiye devam'], dinlen: ['Takımına nefes aldırıyor', 'Önce sağlık'], saka: ['Salonu güldürdü', 'Keyfi yerinde'], kapat: ['Kapıyı kapattı', 'Az konuştu'], tribun: ['Tribüne selam', 'Taraftara seslendi'], genc: ['Gençlere yeşil ışık', 'Kapı gençlere açık'], takim: ['Önce takım', 'Birlik mesajı'], soz: ['Kadro sözü verdi', 'Söz ağızdan çıktı'] };
function manset(once, r) { const s = { iddia: 9, soz: 8, yonetim: 8, elestir: 7, ustlen: 6, koru: 6, ates: 5, saka: 5, tribun: 4 }, x = once.slice().sort((a, b) => (s[b.t] || 3) - (s[a.t] || 3))[0], L = MANSET[x.t] || MANSET.sakin; return { ust: L[Math.floor(r() * L.length)], soz: x.c, t: x.t }; }
