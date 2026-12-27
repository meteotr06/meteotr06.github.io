

const MEVKI = { KL: 'Kaleci', SLB: 'Sol bek', STP: 'Stoper', SGB: 'Sağ bek', DOS: 'Defansif orta saha', OS: 'Orta saha', OOS: 'Ofansif orta saha', SLK: 'Sol kanat', SGK: 'Sağ kanat', SNT: 'Santrfor' };
const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1), kucuk = (s) => s.charAt(0).toLocaleLowerCase('tr-TR') + s.slice(1);

const BB = '\u00A0';  
const rakamda = () => { const C = globalThis.C; return !!(C && C.paraRakam && C.paraRakam()); }, lira = (v) => `${Math.round(v * 1e6).toLocaleString('tr-TR')}${BB}₺`;
 
export const paraSayi = (n) => { const v = Number(n) || 0, m = Math.abs(v), is = v < 0 && Math.round(m * 1000) ? '−' : ''; return is + (rakamda() ? lira(m) : para(`${m.toFixed(m >= 10 ? 1 : m >= 1 ? 2 : 3).replace('.', ',')} ₺M`)); };
 
export const para = (t) => String(t == null ? '' : t).replace(/(\d+) bin ₺/g, (y, n) => (rakamda() ? lira(n / 1000) : y)).replace(/([−+-]?)(\d+(?:\.\d{3})*)(?:,(\d+))?\s?₺M/g, (_, is, tam, ond) => {
  const v = Number(tam.replace(/\./g, '') + '.' + (ond || '0')), k0 = (ond || '').length > 2 && v >= 1 ? v.toFixed(v >= 10 ? 1 : 2).split('.') : null, k = (k0 ? k0[1] : ond || '').replace(/0+$/, ''), T = k0 ? k0[0] : tam; if (!v) return `0${BB}₺`; if (rakamda() && (!ond || ond.length > 2)) return is.replace('-', '−') + lira(v);
  return is.replace('-', '−') + (v < 1 ? `${String(Math.round(v * 1e5) / 100).replace('.', ',')}${BB}bin${BB}₺` : `${T}${k ? ',' + k : ''}${BB}milyon${BB}₺`);
}).replace(/(\d)\smn\s€/g, `$1${BB}milyon${BB}€`);

 
const CUMLE = [[/kazanıyorsunuz/g, 'kazanıyorsun'], [/farklı kazandınız/g, 'farklı kazandın'], [/Zirvedesiniz/g, 'Zirvedesin'], [/lidersiniz/g, 'lidersin'], [/sıradasınız/g, 'sıradasın'], [/oynayacaksınız/g, 'oynayacaksın'], [/gol yemediniz/g, 'gol yemedin'], [/konuşmanızdan sonra/g, 'konuşmandan sonra'],
  ['Takım ödül soruyor.', 'Takım, prim verilip verilmeyeceğini soruyor.'], ['Basın övgüyü kime yazacağını soruyor.', 'Gazeteciler başarının sırrını soruyor.'], ['atışı konuşuluyor. Sıradaki penaltıyı', 'atışı konuşuluyor. Gazeteciler sıradaki penaltıyı'], [/^Morali (\d+), (\d+) haftadır böyle\./, 'Morali $2 haftadır düşük, şimdi $1.'],
  [/^(\d+)[-–](\d+) (yenilgi|galibiyet)$/, (_, a, b, x) => `${a}–${ek(b, 'lik')} ${x}`], [/kontra atak/g, 'kontratak'], [/Kontra atak/g, 'Kontratak']];
const cumle = (t) => CUMLE.reduce((s, [a, b]) => s.replace(a, b), t);

 
export const metin = (t) => cumle(para(t)).replace(/'/g, '’').replace(/(^|[^\d\-–])(\d{1,2})-(\d{1,2})(?![\d\-–])/g, '$1$2–$3').replace(/kondisyon ort\. /g, 'ortalama kondisyon ')
  .replace(/(moral [−+-]?\d+(?:,\d+)?), (\d+) maç/g, '$1 ($2 maç sürer)').replace(/ Bu sezon \d+\. kez geliyor\./g, '').replace(/ ;/g, ';').replace(/ {2,}/g, ' ');

const KIM = { 'Sağlık Ekibi': 'Sağlık ekibi', 'Disiplin Kurulu': 'Disiplin kurulu', 'Mali İşler': 'Mali işler', 'Lig Yönetimi': 'Lig yönetimi' }, DERECE = { hafif: 'hafif ', orta: '', buyuk: 'ağır ', 'büyük': 'ağır ' };
const mevkiAc = (x) => MEVKI[x] || x, haftaYok = (x) => x.replace(/^(\d+) hafta yok$/, '$1 hafta oynayamaz');
 
export const mektup = (m) => {
  let b = String(m.baslik || ''), t = String(m.metin || ''); const P = t.split(' · ');
  if (/ (sakatlandı|hastalandı)$/.test(b)) {
    const mv = MEVKI[P[0]] ? mevkiAc(P.shift()) : '', bant = Object.prototype.hasOwnProperty.call(DERECE, P[0]) || P[0] === 'hastalık' ? P.shift() : '';
    const g = P.map((x) => { const s = /^(maçta|antrenmanda) sakatlandı$/.exec(x); return s ? `${s[1]} ${DERECE[bant] || ''}sakatlandı` : haftaYok(x).replace(/^oynayabilir, biraz eksik$/, 'oynayabilir ama kondisyonu düştü').replace(/^burnu akıyor \(nezle\)$/, 'nezle oldu'); });
    t = [mv, ...g].filter(Boolean).join(' · ');
  } else if (/ iyileşti$/.test(b)) {
    if (MEVKI[P[0]]) P[0] = mevkiAc(P[0]); t = P.map((x) => x.replace(/^(\d+) hafta sonra yeniden kadroda$/, '$1 haftalık aradan sonra yeniden kadroda').replace(/^kondisyon (\d+)$/, 'kondisyonu $1')).join(' · ');
  } else if (/ cezalı$/.test(b)) {
    t = P.map((x) => x.replace(/^kırmızı kart$/, 'kırmızı kart gördü').replace(/^(\d+)\. sarı kart$/, '$1. sarı kartını gördü').replace(/^(\d+) maç$/, '$1 maç oynayamaz')).join(' · ');
  } else if (/ maçın oyuncusu$/.test(b)) {
    b += ' seçildi'; const s = /^(?:(.*) maçında )?(\d+) gol · (\d+) asist · ödül (.*)$/.exec(t);
    if (s) t = [s[1] ? `${s[1]} maçı` : '', +s[2] ? `${s[2]} gol` : '', +s[3] ? `${s[3]} asist` : '', `ödülü ${s[4]}`].filter(Boolean).join(' · ');
  } else if (/^Hafta kapanışı/.test(b)) {
    t = P.map((x) => x.replace(/^Gider /, 'gider ').replace(/^Net /, 'net ').replace(/^Prim, ödül ve satış /, 'prim, ödül ve satış ').replace(/^Sezon maç neti /, 'bu sezon maç geliri ile maaşların farkı ')).join(' · ');
  } else if (/ ayının oyuncusu: /.test(b)) {
    t = t.replace(/^(.*) · (\d+) maçta puan, (\d+) gol, (\d+) asist · maç puanı ortalaması ([\d,]+)\.$/, (_, k, n, g, a, o) => `${k} · ${[+g ? `${g} gol` : '', +a ? `${a} asist` : ''].filter(Boolean).join(', ') || 'gol ve asist yok'} · puan aldığı ${n} maçın ortalaması ${o}`);
  }
  t = t.replace(/beklenen ([\d,]+) puan; bu, ligde/, 'beklenen puan $1. Bu, ligde').replace(/Sezon başında güce göre beklenen ([\d,]+) puan; (\d+) puan aldın\./, 'Sezon başında güce göre beklenen puan $1 idi; sen $2 puan aldın.')
    .replace(/Sıralama ödülü 0,00\s₺M[,;]/, 'Sıralama ödülü yok;').replace('Oyunun tahminidir: maç puanı, oynadığı maç ve yaş.', 'Değerler oyunun tahminidir; maç puanına, oynanan maç sayısına ve yaşa göre değişir.');
  return { ...m, kim: KIM[m.kim] || m.kim, baslik: metin(b), metin: buyukBas(metin(t)) };
};
const buyukBas = (t) => (t ? buyuk(t) : t);
 
export const takimHal = (ad) => ({ 'Coşkulu': 'takım coşkulu', 'Mutlu': 'takım mutlu', 'Normal': 'moral normal', 'Küskün': 'takım küskün', 'İsyanda': 'takım isyanda' }[ad] || `moral ${kucuk(String(ad || ''))}`);
export const sonMaclar = (f) => { const n = f.length, g = f.filter((x) => x === 'G').length; return !n ? '' : n === 1 ? `son maçta ${{ G: 'galibiyet', B: 'beraberlik', M: 'mağlubiyet' }[f[0]]}` : `son ${n} maçta ${g ? `${g} galibiyet` : 'galibiyet yok'}`; };



const OKUNUS = { Arsenal: 'arsenel', Liverpool: 'livırpul', Chelsea: 'çelsi', 'Paris Saint-Germain': 'jermen', 'Manchester United': 'yunaytıd', 'Newcastle United': 'yunaytıd', 'Leeds United': 'yunaytıd', 'West Ham United': 'yunaytıd', 'Sheffield United': 'yunaytıd', Newcastle: 'nyukasıl',
  'Crystal Palace': 'palıs', Villarreal: 'reel', Hoffenheim: 'haym', 'TSG Hoffenheim': 'haym', Mainz: 'maynz', 'Mainz 05': 'beş', Marseille: 'marsey', 'Olympique Marseille': 'marsey', Lille: 'lil', Nice: 'nis', Rennes: 'ren', Nantes: 'nant', Toulouse: 'tuluz', Lens: 'lens', Ajax: 'ayaks', Celtic: 'seltik', Feyenoord: 'feynord', AZ: 'aze', 'Schalke 04': 'dört' };
const HARF = { A: 'a', E: 'e', I: 'ı', 'İ': 'i', O: 'o', 'Ö': 'ö', U: 'u', 'Ü': 'ü' }, ROMA = { II: 'iki', III: 'üç', IV: 'dört', VI: 'altı', VII: 'yedi', XI: 'on bir', XII: 'on iki' };
const BIRLER = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const sayiOku = (n) => { n = Math.abs(Math.trunc(Number(n))); return n === 0 ? 'sıfır' : n % 10 ? BIRLER[n % 10] : n % 100 ? ONLAR[(n % 100) / 10] : n % 1000 ? 'yüz' : n % 1e6 ? 'bin' : 'milyon'; };
const DUZ = { 'á': 'a', 'à': 'a', 'â': 'a', 'ã': 'a', 'å': 'o', 'ä': 'e', 'æ': 'e', 'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i', 'ó': 'o', 'ò': 'o', 'ô': 'o', 'õ': 'o', 'ø': 'ö', 'œ': 'ö', 'ú': 'u', 'ù': 'u', 'û': 'u', 'ć': 'ç', 'č': 'ç', 'š': 'ş', 'ś': 'ş', 'ł': 'l', 'đ': 'd', 'ß': 's', 'ű': 'ü', 'ő': 'ö', 'ñ': 'n', 'ń': 'n', 'ň': 'n', 'ž': 'j', 'ź': 'z', 'ż': 'j', 'ř': 'r', 'ý': 'i', 'ė': 'e', 'ę': 'e', 'ě': 'e', 'ą': 'o', 'ă': 'a', 'ā': 'a', 'ē': 'e', 'ī': 'i', 'ū': 'u', 'ț': 'ts', 'ţ': 'ts', 'ș': 'ş' };
const oku = (ad) => {
  if (OKUNUS[ad]) return OKUNUS[ad]; const s = String(ad).trim().split(/[\s-]+/).pop() || '';
  if (/^\d+$/.test(s)) return sayiOku(s); if (ROMA[s]) return ROMA[s];
  if (/^[A-ZÇĞİÖŞÜ]{2,4}$/.test(s) && !(s.length > 2 && /[AEIİOÖUÜ]/.test(s.slice(0, -1)) && !/^[^AEIİOÖUÜ]{2}/.test(s))) { const h = s.slice(-1); return HARF[h] || h.toLocaleLowerCase('tr-TR') + 'e'; }
  return s.toLocaleLowerCase('tr-TR').replace(/[áàâãåäæéèêëíìîïóòôõøœúùûćčšśłđßűőñńňžźżřýėęěąăāēīūțţș]/g, (x) => DUZ[x]).replace(/([^aeıioöuü])y$/, '$1i').replace(/[^a-zçğıöşü]/g, '');
};
export const ek = (ad, tur) => {
  const o = oku(ad), U = o.match(/[aeıioöuü]/g), v = U ? U[U.length - 1] : 'e', son = o.slice(-1), unlu = /[aeıioöuü]/.test(son), sert = /[fstkçşhpx]/.test(son), kalin = /[aıou]/.test(v), dar = { a: 'ı', 'ı': 'ı', e: 'i', i: 'i', o: 'u', u: 'u', 'ö': 'ü', 'ü': 'ü' }[v], genis = kalin ? 'a' : 'e';
  const iyelik = /(birliği|gücü|kulübü|takımı)$/.test(o), n = iyelik ? 'n' : '';
  const e = tur === 'in' ? (unlu ? 'n' : '') + dar + 'n' : tur === 'i' ? (unlu ? n || 'y' : '') + dar : tur === 'e' ? (unlu ? n || 'y' : '') + genis : tur === 'de' ? n + (sert ? 't' : 'd') + genis : tur === 'den' ? n + (sert ? 't' : 'd') + genis + 'n' : tur === 'lik' ? 'l' + dar + 'k' : (unlu ? 'y' : '') + 'l' + genis;
  return `${ad}’${e}`;
};
