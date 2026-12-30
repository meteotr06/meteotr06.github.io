 
 
 
 
 
 
 
 
 
 

import { ligKur, kadroCek, haftaOynat } from './lig.js?v=135816678838984';
import { uretec, tohumla, macOynat } from './simulasyon.js?v=135816678838984';
import { VARSAYILAN_KURALLAR } from './kurallar.js?v=135816678838984';
import { sentetikHavuz } from './prim-olcum.js?v=135816678838984';
import { ozetAc } from './mac-depo.js?v=135816678838984';

export const NEDEN_ESIK = { ustunluk: 0.35, surpriz: 0.25, sans: 0.8 };
const c2 = x => (Math.round(Number(x) * 100) / 100).toFixed(2).replace('.', ',');
const v = x => (Math.round(Number(x) * 100) / 100).toFixed(2).replace('.', ',');
const r2 = x => Math.round(Number(x) * 100) / 100;
 
const kes = ad => String(ad || '').replace(/'/g, '’');    
const dkS = o => (Number(o.ilkYariEk) > 0 ? '45+' + Number(o.ilkYariEk) : Number(o.dakika) > 90 ? '90+' + (Number(o.dakika) - 90) : String(o.dakika)), dkSira = o => Number(o.dakika) + (Number(o.ilkYariEk) || 0) / 100;
 
const kendiGol = o => o.tur === 'gol' && !!(o.kendiId || o.kendiKalesine || /\(kendi kalesine\)$/.test(String(o.oyuncu || '')));



export function kartliBeklenti(mac) {
  const i = (mac && mac.istatistik) || {};
  const kart = ((mac && mac.olaylar) || []).some(o => o && o.tur === 'kirmizi');
  const e = Number(i.evBeklenenKart), d = Number(i.depBeklenenKart);
  if (kart && i.evBeklenenKart !== undefined && Number.isFinite(e) && Number.isFinite(d)) return { ev: e, dep: d, kartli: true, bilinmiyor: false };
  return { ev: Number(i.evBeklenen), dep: Number(i.depBeklenen), kartli: false, bilinmiyor: kart && Array.isArray(i.kirmiziKat) };
}



export function macNedenleri(mac, takimId, secenek) {
  if (!mac || (mac.ev !== takimId && mac.dep !== takimId)) return null;
  const i = mac.istatistik || {};
  const evMi = mac.ev === takimId;
  const al = k => Number(evMi ? i['ev' + k] : i['dep' + k]);
  const ra = k => Number(evMi ? i['dep' + k] : i['ev' + k]);
  const gB = al('GucBeklenen'), gR = ra('GucBeklenen'), bB = al('Beklenen'), bR = ra('Beklenen');
  if (![gB, gR, bB, bR].every(Number.isFinite)) return { olculemedi: true, ustunluk: null, satirlar: [], nedenler: [], hamle: null };
  const benGol = Number(evMi ? mac.evGol : mac.depGol) || 0, raGol = Number(evMi ? mac.depGol : mac.evGol) || 0;
  const E = NEDEN_ESIK;
  const rakipId = evMi ? mac.dep : mac.ev;
  const T = !!(secenek && secenek.tarafsiz);
  const adOf = id => String(((secenek && secenek.adlar) || {})[id] || id);
  const A = adOf(takimId), B = adOf(rakipId);    
  const fark = gB - gR;
  const ustunluk = fark > E.ustunluk ? 'biz' : fark < -E.ustunluk ? 'rakip' : 'denk';
  const satirlar = [];
  satirlar.push({ tur: 'guc', metin: (ustunluk === 'denk' ? 'İki takım güç olarak denkti'
    : T ? 'Güç üstünlüğü ' + (ustunluk === 'biz' ? A : B) + ' takımındaydı'
    : ustunluk === 'biz' ? 'Güç üstünlüğü sendeydi' : 'Güç üstünlüğü rakipteydi') + ': sahaya çıkan güçle beklenen skor ' + v(gB) + ' - ' + v(gR) + ' (moral, prim ve tavır dahil).' });
  const surpriz = (bB - gB) - (bR - gR);
  if (Math.abs(surpriz) >= E.surpriz) {
    satirlar.push({ tur: 'surpriz', metin: 'Günün sürpriz payı ' + (T ? (surpriz > 0 ? A : B) + ' takımının lehineydi' : surpriz > 0 ? 'senin lehineydi' : 'rakibin lehineydi')
      + ': maç başında beklenti ' + v(bB) + ' - ' + v(bR) + ' oldu.' });
  }
  const kb = kartliBeklenti(mac), kB0 = evMi ? kb.ev : kb.dep, kR0 = evMi ? kb.dep : kb.ev;
  const sans = kb.bilinmiyor ? null : (benGol - raGol) - (kB0 - kR0);
  const kartNotu = kb.kartli ? ' (kırmızı kart hesaba katıldı)' : '';
  satirlar.push({ tur: 'sans', metin: sans === null ? 'Kırmızı kartın etkisi bu maçın kaydında ayrı yazılmadığı için şans payı söylenemiyor.' : Math.abs(sans) < E.sans ? 'Skor beklentiye yakın çıktı' + kartNotu + '.'
    : T ? 'Bitiricilik ve şans ' + (sans > 0 ? A : B) + ' takımından yanaydı: gol farkı beklentiden ' + v(Math.abs(sans)) + ' onun lehine saptı' + kartNotu + '.'
    : sans > 0 ? 'Bitiricilik ve şans senden yanaydı: gol farkı beklentinin ' + v(sans) + ' üstünde' + kartNotu + '.'
    : 'Şans yüzünü döndü: gol farkı beklentinin ' + v(-sans) + ' altında kaldı' + kartNotu + '.' });
  const kirmizi = t => (mac.olaylar || []).filter(o => o && o.tur === 'kirmizi' && o.takim === t).length;
  const kB = kirmizi(takimId), kR = kirmizi(rakipId);
  

  if (kB || kR) {
    

    const kk = Array.isArray(i.kirmiziKat) ? i.kirmiziKat.map(Number) : null;
    const net = kB - kR;
     
    const dk = (mac.olaylar || []).filter(o => o && o.tur === 'kirmizi' && Number.isFinite(Number(o.dakika))).sort((x, y) => dkSira(x) - dkSira(y));
    const kat = n => kk ? ' ×' + c2(Math.pow(kk[0], n)) + ', rakibinin ×' + c2(Math.pow(kk[1], n)) : '';
    const kural = !kk ? '; atılan oyuncu maçın geri kalanında olaylara karışamadı.'
      : net !== 0 ? '; kart farkı ' + Math.abs(net) + ' iken eksik takımın gol şansı' + kat(Math.abs(net)) + ' oldu.'
      : dk.length && dkSira(dk[0]) !== dkSira(dk[dk.length - 1]) ? '; ' + dkS(dk[0]) + '. ile ' + dkS(dk[dk.length - 1]) + '. dakika arasında eksik takımın gol şansı' + kat(1) + ' oldu, sayı eşitlenince etki bitti.'
      : '; kartlar aynı dakikada olduğu için gol şansı değişmedi.';
    satirlar.push({ tur: 'kart', metin: T ? 'Kırmızı kart: ' + [kB ? A + ' ' + kB : '', kR ? B + ' ' + kR : ''].filter(Boolean).join(', ') + kural
      : kB && kR ? 'İki takım da kırmızı kart gördü (sen ' + kB + ', rakip ' + kR + ')' + kural
      : kB ? kB + ' kırmızı kart gördün' + kural
      : 'Rakip ' + kR + ' kırmızı kart gördü' + kural });
  }
  const eB = evMi ? mac.evEksikId : mac.depEksikId, eR = evMi ? mac.depEksikId : mac.evEksikId;
  if (T) {
    for (const [ad, e] of [[A, eB], [B, eR]]) if (Array.isArray(e) && e.length) satirlar.push({ tur: 'eksik', metin: ad + ' takımında sakat ya da cezalı ' + e.length + ' oyuncu sahaya çıkamadı.' });
  } else if (Array.isArray(eB) && eB.length) satirlar.push({ tur: 'eksik', metin: 'Sakat ya da cezalı ' + eB.length + ' oyuncun sahaya çıkamadı.' });
  const cB = Number(evMi ? mac.evGucCarpani : mac.depGucCarpani), cR = Number(evMi ? mac.depGucCarpani : mac.evGucCarpani);
  const c3 = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
  if (Number.isFinite(cB) && Number.isFinite(cR) && Math.abs(cB - cR) >= 0.01) {
    satirlar.push({ tur: 'moral', metin: T
      ? 'Moral, prim ve tavır gücü ' + (cB > cR ? A : B) + ' takımının lehineydi: ilk on bir çarpanı ' + A + ' ×' + c3(cB) + ', ' + B + ' ×' + c3(cR) + '.'
      : 'Moral, prim ve tavır gücü ' + (cB > cR ? 'senin lehineydi' : 'rakibin lehineydi') + ': ilk on bir çarpanı sende ×' + c3(cB) + ', rakipte ×' + c3(cR) + '.' });
  }
  const yuzde = tv => v(Math.abs(tv.guc) * 100).replace(',00', '');
   
  const faydaMetni = tv => { const y = Number(tv.yorgunlukAzaltma) || 0, z = Number(tv.sakatlikAzaltma) || 0;
    const p = []; if (y > 0) p.push('maç yorgunluğu en çok yüzde ' + v(y * 100).replace(',00', '') + ' az'); if (z > 0) p.push('sakatlık riski en çok yüzde ' + v(z * 100).replace(',00', '') + ' az');
    return p.length ? '; yorgun oyuncuların ' + p.join(', ') : ''; };
  const tavirlar = T ? [[A, evMi ? mac.evTavir : mac.depTavir], [B, evMi ? mac.depTavir : mac.evTavir]] : [[null, evMi ? mac.evTavir : mac.depTavir]];
   
  const gucMetni = (tv, yon) => Number(tv.guc) ? 'güç yüzde ' + yuzde(tv) + ' ' + yon : 'güce etkisi olmadı';
  for (const [ad, tv] of tavirlar) {
    if (tv && tv.tavir === 'sezonunMaci') satirlar.push({ tur: 'tavir', metin: ad ? ad + ' sezonun maçı ilan etti: ' + gucMetni(tv, 'arttı') + '.' : 'Sezonun maçı ilan ettin: ' + gucMetni(tv, 'arttı') + '.' });
    if (tv && tv.tavir === 'rahat') satirlar.push({ tur: 'tavir', metin: ad ? ad + ' rahat oynadı: ' + gucMetni(tv, 'azaldı') + '.' : 'Rahat oynadın: ' + gucMetni(tv, 'azaldı') + faydaMetni(tv) + '.' });
  }
  const avYok = i.evAvantaji !== undefined && Number(i.evAvantaji) === 0;    
  if (T && !avYok) satirlar.push({ tur: 'ev', metin: adOf(mac.ev) + ' ev sahibiydi; ev avantajı beklentisine eklendi.' });
  else if (evMi && !avYok && !T) satirlar.push({ tur: 'ev', metin: 'Ev sahibiydin; ev avantajı beklentine eklendi.' });
  const ks = T ? { nedenler: [], hamle: null } : macNedenKisa(mac, takimId, secenek);    
  return { ustunluk, fark: r2(fark), surpriz: r2(surpriz), sans: sans === null ? null : r2(sans), satirlar, nedenler: ks.nedenler, hamle: ks.hamle };
}



export const NEDEN_KISA = { esik: 0.35, enCok: 3, gecDk: 85, sonBolum: 75, dusukNot: 6.0, moralFark: 0.02 };
const v1 = x => (Math.round(Number(x) * 10 + 1e-6) / 10).toFixed(1).replace('.', ',');
const iki = q => 'sende ' + v1(q[0]) + ', rakipte ' + v1(q[1]);    
const YER_AD = { KL: 'kaleci', STP: 'stoper', SLB: 'sol bek', SGB: 'sağ bek', DOS: 'defansif orta saha', OS: 'orta saha', OOS: 'ofansif orta saha', SLK: 'sol kanat', SGK: 'sağ kanat', SNT: 'santrfor' };

 
export function macNedenKisa(mac, takimId, secenek) {
  const BOS = { nedenler: [], hamle: null }, K = NEDEN_KISA; if (!mac || (mac.ev !== takimId && mac.dep !== takimId)) return BOS;
  const evMi = mac.ev === takimId, i = mac.istatistik || {}, b = k => Number(i[(evMi ? 'ev' : 'dep') + k]), r = k => Number(i[(evMi ? 'dep' : 'ev') + k]);
  const g = [b('GucBeklenen'), r('GucBeklenen')], m0 = [b('Beklenen'), r('Beklenen')], gol = evMi ? [Number(mac.evGol), Number(mac.depGol)] : [Number(mac.depGol), Number(mac.evGol)];
  if (![...g, ...m0, ...gol].every(Number.isFinite)) return BOS;
  const f = gol[0] - gol[1], guc = g[0] - g[1], us = guc > NEDEN_ESIK.ustunluk ? 1 : guc < -NEDEN_ESIK.ustunluk ? -1 : 0, yon = Math.sign(f) || -us;    
  const ol = (mac.olaylar || []).filter(Boolean), kb = kartliBeklenti(mac), m1 = evMi ? [kb.ev, kb.dep] : [kb.dep, kb.ev], oz = ozetAc(mac.m2), adOf = id => { const a = secenek && typeof secenek.oyuncuAd === 'function' ? secenek.oyuncuAd(id) : null, e = a ? null : ol.find(o => o.oyuncuId === id && o.oyuncu); return kes(a || (e && e.oyuncu)) || null; };
  const koy = (tur, y, etki, baslik, alt, kanit) => L.push({ tur, yon: y, etki, baslik, alt: alt ? alt.charAt(0).toLocaleUpperCase('tr-TR') + alt.slice(1) : '', metin: baslik + (alt ? ': ' + alt : '.'), kanit });
  const L = [], ek = (tur, etki, baslik, alt, kanit) => { if (Number.isFinite(etki) && etki * yon >= K.esik) koy(tur, yon, r2(etki), baslik, alt, kanit); };
  const kkL = ol.filter(kendiGol), kkB = kkL.filter(o => o.takim === takimId).length, kkR = kkL.length - kkB, gB = gol[0] - kkB, gR = gol[1] - kkR;    
  if (yon) {
    if (us === yon && f) ek('guc', guc, yon > 0 ? 'Maça güçlü taraf olarak çıktın' : 'Rakip sahaya daha güçlü çıktı', 'maçtan önce, güçlere göre beklenen gol ' + iki(g) + '.', { beklenen: g });
    const gun = m0[0] - m0[1] - guc; ek('gun', gun, yon > 0 ? 'Takımın gününde oynadı' : 'Takımın gününde değildi', 'o günkü oyun beklenen farkı ' + v1(Math.abs(gun)) + ' gol ' + (yon > 0 ? 'lehine' : 'aleyhine') + ' çevirdi.', { gun: r2(gun) });
    if (kb.kartli) { const kart = m1[0] - m1[1] - (m0[0] - m0[1]), kr = ol.find(o => o.tur === 'kirmizi' && (o.takim === takimId) === (yon < 0)); if (kr) ek('kart', kart, (yon > 0 ? 'Rakip ' : '') + dkS(kr) + '. dakikada kırmızı kart ' + (yon > 0 ? 'gördü' : 'gördün'), 'bu, beklenen farkı ' + v1(Math.abs(kart)) + ' gol değiştirdi.', { dakika: kr.dakika, kart: r2(kart) }); }
    if (!kb.bilinmiyor) {
      if (oz && oz.tam) {
        const t = evMi ? [oz.takim.ev, oz.takim.dep] : [oz.takim.dep, oz.takim.ev], xg = t.map(x => Number(x.xg));
        if (xg.every(Number.isFinite)) {
          const notB = kkB ? ' Rakibin kendi kalesine attığı gol bu sayıda yok.' : '', notR = kkR ? ' Kendi kalene attığın gol bu sayıda yok.' : '';
          ek('pozisyon', xg[0] - xg[1] - (m1[0] - m1[1]), yon > 0 ? 'Pozisyonda beklenenden iyiydin' : 'Pozisyonda beklenenden geri kaldın', 'şutlardan beklenen gol ' + iki(xg) + ' (o günkü güçlere göre ' + iki(m1) + ').', { xg, beklenen: m1 });
          ek('bitirme', gB - xg[0], yon > 0 ? 'Pozisyonlarını iyi bitirdin' : 'Pozisyonlarını bitiremedin', v1(xg[0]) + ' gollük pozisyondan ' + (gB ? gB + ' gol' : 'gol çıkmadı') + '.' + notB, { xg: xg[0], gol: gB });
          const ku = yon > 0 ? Number(t[0].kurtaris) || 0 : 0;
          ek('kale', xg[1] - gR, yon < 0 ? 'Rakip pozisyonlarını iyi bitirdi' : ku >= 3 ? 'Kalecin ' + ku + ' kurtarış yaptı' : 'Rakip pozisyonlarını bitiremedi', (yon < 0 ? '' : 'rakip ') + v1(xg[1]) + ' gollük pozisyondan ' + (yon < 0 ? gR + ' gol' : gR ? gR + ' gol buldu' : 'gol bulamadı') + '.' + notR, { xg: xg[1], gol: gR, kurtaris: ku });
        }
      } else { const sans = gB - gR - (m1[0] - m1[1]); ek('bitirme', sans, yon > 0 ? 'Bitiricilik senden yanaydı' : 'Bitiricilik rakipten yanaydı', 'gol farkı beklenenden ' + v1(Math.abs(sans)) + ' gol ' + (yon > 0 ? 'iyi' : 'kötü') + ' çıktı.' + (kkB + kkR ? ' Kendi kalesine atılan gol bu hesapta yok.' : ''), { sans: r2(sans) }); }
    }
    { const n = yon > 0 ? kkB : kkR, o = kkL.find(x => (x.takim === takimId) === (yon > 0)), ne = n === 1 && o ? dkS(o) + '. dakikada ' : n + ' kez '; if (n) ek('kendi', kkB - kkR, yon > 0 ? 'Rakip ' + ne + 'kendi kalesine gol attı' : ne.charAt(0).toUpperCase() + ne.slice(1) + 'kendi kalene gol attın', '', { gol: n, dakika: n === 1 && o ? Number(o.dakika) : null }); }
  }
   
  const gl = ol.filter(o => o.tur === 'gol'); let a = 0, c = 0; for (const [n, o] of gl.entries()) { const e = Math.sign(a - c); if (o.takim === takimId) a++; else c++; if (n === gl.length - 1 && Number(o.dakika) >= K.gecDk && Math.sign(a - c) !== e) { const y = o.takim === takimId ? 1 : -1; if (y === yon || !f) koy('gecGol', y, y, dkS(o) + '. dakikadaki gol sonucu değiştirdi', y > 0 ? (f ? 'galibiyet geldi.' : 'beraberliği kurtardın.') : f ? 'maç gitti.' : 'galibiyet kaçtı.', { dakika: o.dakika, skor: [a, c] }); } }
  const nedenler = L.sort((x, y) => Math.abs(y.etki) - Math.abs(x.etki) || (x.tur < y.tur ? -1 : 1)).slice(0, K.enCok);
  return { nedenler, hamle: hamleBul() };

  function hamleBul() {
    const iki = ol.find(o => o.tur === 'kirmizi' && o.takim === takimId && o.ikinciSari);
    if (iki) return { tur: 'ikinciSari', yer: 'mac', metin: kes(iki.oyuncu) + ' ikinci sarı karttan atıldı. Sarı kart gören oyuncunu maç bitmeden değiştir.', kanit: { oyuncuId: iki.oyuncuId, dakika: iki.dakika } };
    if (f >= 0) return null;
    const hak = oz && oz.tam ? 5 - Number((evMi ? oz.takim.ev : oz.takim.dep).degisiklik) : 0, gec = gl.filter(o => o.takim !== takimId && Number(o.dakika) > K.sonBolum).length;
    if (gec && hak > 0) return { tur: 'degisiklik', yer: 'mac', metin: K.sonBolum + '. dakikadan sonra ' + gec + ' gol yedin, ' + hak + ' değişiklik hakkın kullanılmadı. Yorulan oyuncuyu daha erken değiştir.', kanit: { gol: gec, hak } };
    const cB = Number(evMi ? mac.evGucCarpani : mac.depGucCarpani), cR = Number(evMi ? mac.depGucCarpani : mac.evGucCarpani);
    if (Number.isFinite(cB) && Number.isFinite(cR) && cR - cB >= K.moralFark) return { tur: 'moral', yer: 'mac', metin: 'Moral ve primin güce etkisi sende ×' + c2(cB) + ', rakipte ×' + c2(cR) + '. Sonraki maçtan önce galibiyet primi sözü ver.', kanit: { biz: cB, rakip: cR } };
    if (oz && oz.tam) { const y = oz.oyuncular.filter(o => o.taraf === (evMi ? 'ev' : 'dep') && o.puan != null && o.ist.dk >= 45 && !o.ist.kirmizi).sort((x, z) => x.puan - z.puan || (String(x.id) < String(z.id) ? -1 : 1))[0];
      if (y && y.puan <= K.dusukNot) { const ad = adOf(y.id), yer = YER_AD[y.yuva] || ''; if (ad || yer) return { tur: 'dusukNot', yer: 'kadro', metin: 'En düşük not ' + (ad ? ad + (yer ? ' (' + yer + ')' : '') + ': ' + v1(y.puan) : v1(y.puan) + ', ' + yer + ' yerinde oynayan oyuncunun') + '. O yerde başka bir oyuncu dene.', kanit: { oyuncuId: y.id, puan: y.puan } }; } }
    return null;
  }
}



export function macNedenOlcumu(havuz, kurallar, sezonSayisi) {
  const S = sezonSayisi || 35;
  const say = { biz: [0, 0, 0], denk: [0, 0, 0], rakip: [0, 0, 0] };    
  let mac = 0, olculemedi = 0, ayniDegil = 0, sansToplam = 0;
  for (let s = 0; s < S; s++) {
    const kur = Object.assign({}, kurallar, { sezon: 'neden-olc-' + s });
    const rast = uretec(tohumla('neden-olc-kadro-' + s));
    const lig = ligKur({ ad: 'Olcum FK', kisa: 'OLC' }, kadroCek(havuz.oyuncular, new Set(), kur, rast), havuz, kur, 8);
    for (let h = 0; h < (lig.fikstur || []).length; h++) haftaOynat(lig, kur);
    for (const m of lig.sonuclar || []) {
      mac++;
      for (const id of [m.ev, m.dep]) {
        const n = macNedenleri(m, id);
        if (!n || n.olculemedi) { olculemedi++; continue; }
        if (JSON.stringify(n) !== JSON.stringify(macNedenleri(m, id))) ayniDegil++;
        const bg = m.ev === id ? m.evGol : m.depGol, rg = m.ev === id ? m.depGol : m.evGol;
        say[n.ustunluk][bg > rg ? 0 : bg === rg ? 1 : 2]++;
        sansToplam += Number(n.sans) || 0;
      }
    }
  }
  const oran = a => { const t = a[0] + a[1] + a[2]; return t ? { n: t, galibiyet: Math.round(a[0] / t * 1000) / 10, maglubiyet: Math.round(a[2] / t * 1000) / 10 } : { n: 0 }; };
  return { mac, olculemedi, ayniDegil, biz: oran(say.biz), denk: oran(say.denk), rakip: oran(say.rakip),
    ortSans: Math.round(sansToplam / Math.max(1, mac * 2) * 1000) / 1000 };
}

 
export function macNedenSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
   
  const eski = { ev: 'a', dep: 'b', evGol: 1, depGol: 0, istatistik: { evBeklenen: 1.2, depBeklenen: 0.9 }, olaylar: [] };
  const ne = macNedenleri(eski, 'a');
  ok('eski kayitta (gurultusuz beklenti yok) satir URETILMEZ, olculemedi der', ne && ne.olculemedi && ne.satirlar.length === 0);
   
  const m = { ev: 'a', dep: 'b', evGol: 0, depGol: 2, evEksikId: ['x1', 'x2'], depEksikId: [],
    istatistik: { evGucBeklenen: 1.8, depGucBeklenen: 0.9, evBeklenen: 1.5, depBeklenen: 1.1 },
    olaylar: [{ tur: 'kirmizi', takim: 'a', dakika: 30 }], evGucCarpani: 1.031, depGucCarpani: 0.998 };
  const na = macNedenleri(m, 'a'), nb = macNedenleri(m, 'b');
  const metinA = na.satirlar.map(x => x.metin).join(' ');
  ok('ustunluk guc farkindan: a=biz, b=rakip (ayni mac iki goz)', na.ustunluk === 'biz' && nb.ustunluk === 'rakip', na.ustunluk + '/' + nb.ustunluk);
  ok('sans = gercek fark - beklenen fark: a icin (0-2) - (1,5-1,1) = -2,4 ve b icin +2,4', na.sans === -2.4 && nb.sans === 2.4, na.sans + ' / ' + nb.sans);
  ok('surpriz = (1,5-1,8) - (1,1-0,9) = -0,5 -> rakibin lehine satiri var', na.surpriz === -0.5 && /rakibin lehineydi/.test(metinA), String(na.surpriz));
  ok('satirlardaki sayilar kayittan (1,80 · 0,90 · 1,50 · 1,10 · 2,40 · 2 eksik · 1 kirmizi), Turkce virgul, kesme yok',
     ['1,80', '0,90', '1,50', '1,10', '2,40'].every(x => metinA.includes(x)) && /2 oyuncun/.test(metinA) && /1 kırmızı/.test(metinA)
     && metinA.indexOf("'") < 0 && !/\d\.\d/.test(metinA), metinA);
  ok('moral/prim/tavir satiri kayittaki carpandan (×1,03 / ×1,00), lehine/aleyhine dogru taraf',
     /senin lehineydi: ilk on bir çarpanı sende ×1,03, rakipte ×1,00/.test(metinA) && /rakibin lehineydi/.test(nb.satirlar.map(x => x.metin).join(' ')), metinA);
  ok('ayni mac ayni metin', JSON.stringify(macNedenleri(m, 'a')) === JSON.stringify(na));
  ok('macta olmayan takim icin null', macNedenleri(m, 'c') === null);
   
  const o = macNedenOlcumu(sentetikHavuz('neden-sinama'), VARSAYILAN_KURALLAR, 4);
  ok('gercek motorda her yeni macin nedeni olculuyor (olculemedi 0), ayni mac ayni metin', o.mac > 0 && o.olculemedi === 0 && o.ayniDegil === 0, JSON.stringify(o));
  ok("'ustunluk sende' denen maclarin galibiyeti 'rakipte' denenlerden YUKSEK (metin dogru yonu soyluyor)",
     

     o.biz.n >= 20 && o.rakip.n >= 20 && o.biz.galibiyet > o.rakip.galibiyet + 3, JSON.stringify(o));

  

  const nt = macNedenleri(m, 'a', { tarafsiz: true, adlar: { a: 'Alfa', b: 'Beta' } });
  const metinT = nt ? nt.satirlar.map(x => x.metin).join(' ') : '';
  ok('N-6d: kullanicinin olmadigi macta "sen" dili YOK, takim adlari var',
     nt && !/\b(sen|senin|sende|sana|seni)\b|din\b|ydin\b|ettin|oynadın|gördün|oyuncun\b/i.test(metinT) && /Alfa/.test(metinT) && /Beta/.test(metinT) && ['1,80', '0,90'].every(x => metinT.includes(x)), metinT);
  

  

  const mr = o => Object.assign({}, m, { depTavir: o });
  const rYok = macNedenleri(mr({ tavir: 'rahat', guc: -0.05 }), 'b').satirlar.map(x => x.metin).join(' ');
  const rVar = macNedenleri(mr({ tavir: 'rahat', guc: -0.05, yorgunlukAzaltma: 0.5, sakatlikAzaltma: 0.15 }), 'b').satirlar.map(x => x.metin).join(' ');
  ok('B: rahat faydasi kayitta yoksa SOYLENMEZ, varsa kayittaki oranla (%50 / %15)', !/yorgunlu/.test(rYok) && /yüzde 50/.test(rVar) && /yüzde 15/.test(rVar), rYok + ' || ' + rVar);
   
  const s0 = macNedenleri(mr({ tavir: 'sezonunMaci', guc: 0 }), 'b').satirlar.map(x => x.metin).join(' ');
  const r0 = macNedenleri(mr({ tavir: 'rahat', guc: 0 }), 'b').satirlar.map(x => x.metin).join(' ');
  const s1 = macNedenleri(mr({ tavir: 'sezonunMaci', guc: 0.1 }), 'b').satirlar.map(x => x.metin).join(' ');
  ok('0a: guc 0 kayitli tavir "yuzde 0" demez, guce etkisi olmadigini soyler; 0,10 kayitli eskisi gibi yuzde 10',
     !/güç yüzde 0 /.test(s0 + ' ' + r0) && /güce etkisi olmadı/.test(s0) && /güce etkisi olmadı/.test(r0) && /güç yüzde 10 arttı/.test(s1), s0 + ' || ' + r0 + ' || ' + s1);
   
  const mk2 = Object.assign({}, m, { istatistik: Object.assign({}, m.istatistik, { kirmiziKat: [0.65, 1.5] }) });
  const metinK = macNedenleri(mk2, 'a').satirlar.map(x => x.metin).join(' ');
  ok('G-1: kirmizi kart etkisi KAYITTAKI carpanla anlatilir (×0,65 / ×1,50); kayitta yoksa eski cumle', /×0,65, rakibinin ×1,50/.test(metinK) && /olaylara karışamadı/.test(metinA), metinK);
   
  const kk2 = ol => macNedenleri(Object.assign({}, mk2, { olaylar: ol }), 'a').satirlar.filter(x => x.tur === 'kart').map(x => x.metin).join(' ');
  const k1 = (t, d) => ({ tur: 'kirmizi', takim: t, dakika: d });
  const arada = kk2([k1('a', 20), k1('b', 80)]), ayni = kk2([k1('a', 50), k1('b', 50)]), cift = kk2([k1('a', 20), k1('a', 60)]);
  ok('G-1c: farkli dakikada iki kart -> aradaki dakikalarda etki SOYLENIR; ayni dakikada degismedi; iki kart farki katlanir (×0,42 / ×2,25)',
     /20\. ile 80\. dakika arasında/.test(arada) && !/değişmedi/.test(arada) && /değişmedi/.test(ayni) && /×0,42/.test(cift) && /×2,25/.test(cift), arada + ' || ' + ayni + ' || ' + cift);
   
  { const kartli = Object.assign({}, m, { evGol: 1, depGol: 2, olaylar: [k1('a', 10)], istatistik: Object.assign({}, m.istatistik, { evBeklenen: 1.4, depBeklenen: 1.4, kirmiziKat: [0.65, 1.5], evBeklenenKart: 0.95, depBeklenenKart: 2.05 }) });
    const n1 = macNedenleri(kartli, 'a'), s1 = n1.satirlar.filter(x => x.tur === 'sans').map(x => x.metin).join(' ');
    ok('Ö-7g: kart etkisi kayittaysa sans KARTLI beklentiyle: (1-2) - (0,95-2,05) = +0,10 -> beklentiye yakin, kart hesaba katildi denir', n1.sans === 0.1 && /yakın/.test(s1) && /kırmızı kart/.test(s1), n1.sans + ' · ' + s1);
    const n2 = macNedenleri(Object.assign({}, kartli, { istatistik: Object.assign({}, kartli.istatistik, { evBeklenenKart: undefined, depBeklenenKart: undefined }) }), 'a');
    const s2 = n2.satirlar.filter(x => x.tur === 'sans').map(x => x.metin).join(' ');
    ok('Ö-7g: kart etkisi islenmis ama kartli beklenti KAYITTA YOKSA (G-1 ile bu duzeltme arasi maclar) sans iddiasi YAZILMAZ', n2.sans === null && !/senden yana|yüzünü döndü|yakın/.test(s2), n2.sans + ' · ' + s2);
    const hg = sentetikHavuz('o7g'), kg = Object.assign({}, VARSAYILAN_KURALLAR, { sezon: 'o7g' });
    const Lg = ligKur({ ad: 'G FK', kisa: 'GFK' }, kadroCek(hg.oyuncular, new Set(), kg, uretec(tohumla('o7g-kadro'))), hg, kg, 8);
    const eg = Number.isFinite(Number(kg.simulasyon && kg.simulasyon.golZamanEgimi)) ? Number(kg.simulasyon.golZamanEgimi) : 0.44;
    let nKart = 0, uyan = 0, kartsizTemiz = 0, kartsiz = 0, ort = 0, ortEski = 0;
    for (let x = 0; x < 900; x++) {
      const E = Lg.takimlar[x % 8], D = Lg.takimlar[(x + 1 + (x >> 3) % 7) % 8]; if (E.id === D.id) continue;
      const mm = macOynat(E, D, kg, 'o7g-' + x), ii = mm.istatistik, kr = mm.olaylar.filter(o => o.tur === 'kirmizi');
      if (!kr.length) { kartsiz++; if (ii.evBeklenenKart === undefined) kartsizTemiz++; continue; }
      nKart++;
      const dk = ii.macDakika || 90; let t = 0, te = 0, td = 0;
      for (let q = 1; q <= dk + (ii.uzatmaDk || 0); q++) { const z = 1 - eg / 2 + eg * (Math.min(q, dk) - 1) / (dk - 1);
        const net = kr.filter(o => o.dakika < q && o.takim === E.id).length - kr.filter(o => o.dakika < q && o.takim === D.id).length;
        t += z; te += z * (net > 0 ? Math.pow(ii.kirmiziKat[0], net) : net < 0 ? Math.pow(ii.kirmiziKat[1], -net) : 1); td += z * (net < 0 ? Math.pow(ii.kirmiziKat[0], -net) : net > 0 ? Math.pow(ii.kirmiziKat[1], net) : 1); }
      if (Math.abs(ii.evBeklenenKart - ii.evBeklenen * te / t) < 0.02 && Math.abs(ii.depBeklenenKart - ii.depBeklenen * td / t) < 0.02) uyan++;
      const yon = kr[0].takim === E.id ? 1 : -1, fk = (mm.evGol - mm.depGol) * yon; ortEski += fk - (ii.evBeklenen - ii.depBeklenen) * yon; ort += fk - (ii.evBeklenenKart - ii.depBeklenenKart) * yon;
    }
    ok('Ö-7g: motor kartli beklentiyi dakika dakika yazar (bagimsiz hesapla ayni, ' + nKart + ' kartli mac); kartsiz macta alan YOK', nKart >= 40 && uyan === nKart && kartsizTemiz === kartsiz,
       JSON.stringify({ nKart, uyan, kartsiz, kartsizTemiz, ortSansEski: Math.round(ortEski / nKart * 100) / 100, ortSansYeni: Math.round(ort / nKart * 100) / 100 })); }
  ok('N-6e: kirmizi kart satiri motorda olmayan etkiyi ("beklentini dusurdu" / "sana yaradi") anlatmaz',
     !/beklentini düşürdü|sana yaradı/.test(metinA) && /1 kırmızı/.test(metinA), metinA);
   
  { const n1 = macNedenleri(m, 'a'), n2 = macNedenleri(m, 'b');
    ok('kisa neden: guclu ev sahibi 0-2 kaybetti -> guc nedeni YAZILMAZ, sans yonunde neden var, en cok 3', n1.nedenler.length > 0 && n1.nedenler.length <= 3 && !n1.nedenler.some(x => x.tur === 'guc') && n1.nedenler.every(x => x.yon === -1 && x.etki < 0), JSON.stringify(n1.nedenler.map(x => x.metin)));
    ok('kisa neden: kazanan tarafta ayni mac ters yon', n2.nedenler.every(x => x.yon === 1 && x.etki > 0) && n2.hamle === null, JSON.stringify(n2.nedenler.map(x => x.metin)));
    const dk = Object.assign({}, m, { evGol: 1, depGol: 1, istatistik: { evGucBeklenen: 1.2, depGucBeklenen: 1.1, evBeklenen: 1.2, depBeklenen: 1.1 }, olaylar: [] }), n3 = macNedenleri(dk, 'a');
    ok('kisa neden: denk iki takim berabere -> anlamli neden yok, BOS doner', n3.nedenler.length === 0 && n3.hamle === null, JSON.stringify(n3.nedenler));
    ok('kisa neden: moral carpani 1,03 / 1,00 kaybeden rakipte hamle -> yok; geride kalan tarafta hamle kayittaki sayiyi soyler', (() => { const h = macNedenKisa(Object.assign({}, m, { evGucCarpani: .97, depGucCarpani: 1.02, olaylar: [] }), 'a').hamle; return h && h.tur === 'moral' && /×0,97/.test(h.metin) && /×1,02/.test(h.metin); })());
     
    const kk = (g, dd, ek) => Object.assign({}, m, { evGol: 2, depGol: 1, istatistik: { evGucBeklenen: 1.2, depGucBeklenen: 1.2, evBeklenen: 1.2, depBeklenen: 1.2 }, olaylar: [{ tur: 'gol', takim: 'a', dakika: 10, oyuncu: 'X', oyuncuId: 'x' }, { tur: 'gol', takim: 'b', dakika: 20, oyuncu: 'Y', oyuncuId: 'y' }, Object.assign({ tur: 'gol', takim: 'a', dakika: dd, oyuncu: 'Z', oyuncuId: g ? null : 'z', kendiId: g ? 'z' : undefined }, ek)] });
    const k1 = macNedenleri(kk(true, 30), 'a').nedenler, k2 = macNedenleri(kk(true, 30), 'b').nedenler, k3 = macNedenleri(kk(false, 30), 'a').nedenler, k4 = macNedenleri(kk(false, 94), 'a').nedenler, k5 = macNedenleri(kk(true, 45, { ilkYariEk: 2 }), 'b').nedenler;
    ok('kendi kalesine gol: ayri neden, bitirme sayilmaz; iki goz de dogru', k1.map(x => x.metin).join() === 'Rakip 30. dakikada kendi kalesine gol attı.' && k2.map(x => x.metin).join() === '30. dakikada kendi kalene gol attın.' && k3.map(x => x.tur).join() === 'bitirme', JSON.stringify([k1, k2, k3].map(l => l.map(x => x.metin))));
    ok('uzatma dakikasi 90+4 ve 45+2 yazilir', k4.some(x => /^90\+4\. dakikadaki gol/.test(x.metin)) && !k4.some(x => /94/.test(x.metin)) && /^45\+2\. dakikada kendi/.test(k5[0].metin), JSON.stringify([k4, k5].map(l => l.map(x => x.metin))));
    ok('baslik ve alt metni tam kurar', [n1, n2].concat({ nedenler: k1 }, { nedenler: k4 }).every(q => q.nedenler.every(x => x.baslik && x.metin.startsWith(x.baslik) && x.metin.length === x.baslik.length + (x.alt ? x.alt.length + 2 : 1))));
    ok('kisa neden: tarafsiz anlatimda ve eski kayitta bos', nt.nedenler.length === 0 && nt.hamle === null && ne.nedenler.length === 0); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
