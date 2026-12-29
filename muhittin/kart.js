// 28.12 resimli cevaplar: hava, akor, kur, hesap, sınama, mesaj ve alarm. Beyin sayıyı verir (r.kart), burası yalnız çizer; sayı burada hesaplanmaz.
// Kart yazının yerine geçince yazı ekran okuyucu için sayfada kalır (.soz.gizli), sesli okunan söz değişmez.
const el = (t, s, y) => { const e = document.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; return e; };
const svg = (kutu, ic, s) => { const d = document.createElement('template'); d.innerHTML = `<svg viewBox="0 0 ${kutu}" class="${s}" aria-hidden="true">${ic}</svg>`; return d.content.firstChild; };          // yalnız sabit çizim ve sayı girer, kullanıcının yazdığı girmez
const GUNES = (x, y, r) => `<g class="don" style="transform-origin:${x}px ${y}px">${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return `<path stroke="#ffc94d" d="M${(x + c * (r + 5)).toFixed(1)} ${(y + s * (r + 5)).toFixed(1)}L${(x + c * (r + 10)).toFixed(1)} ${(y + s * (r + 10)).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc94d" stroke="none"/>`;
const AY = '<path fill="#e6e2c4" stroke="none" d="M42 14a20 20 0 1 0 12 30A17 17 0 0 1 42 14z"/>';
const BULUT = (r = '#c9d3df', y = 0) => `<path class="yuz" transform="translate(0 ${y})" fill="${r}" stroke="none" d="M20 50a11 11 0 0 1-1-22 15 15 0 0 1 28.5-4A13 13 0 0 1 49 50z"/>`, DAMLA = (n) => `<g class="yag" stroke="#6fb1ff">${[24, 34, 44].slice(0, n).map((x, i) => `<path style="animation-delay:${i * .18}s" d="M${x} 50l-3 8"/>`).join('')}</g>`;
export function havaCiz(k, gece) {
  const ic = k <= 1 ? (gece ? AY : GUNES(32, 32, 13)) : k === 2 ? (gece ? AY : GUNES(42, 22, 9)) + BULUT('#c9d3df', 4) : k === 3 ? BULUT('#aab6c4', -2) : k === 45 || k === 48 ? '<g stroke="#aab6c4" stroke-width="4"><path d="M12 24h40M18 34h34M12 44h36"/></g>'
    : (k >= 71 && k <= 77) || k === 85 || k === 86 ? BULUT('#c9d3df', -8) + '<g fill="#fff" stroke="none"><circle cx="22" cy="51" r="2.6"/><circle cx="33" cy="56" r="2.6"/><circle cx="44" cy="51" r="2.6"/></g>' : k >= 95 ? BULUT('#8d9aab', -8) + '<path fill="#ffc94d" stroke="none" d="M35 40l-9 12h7l-3 10 11-14h-7l4-8z"/>' : BULUT('#a5b3c4', -8) + DAMLA(k <= 57 ? 2 : 3);
  return svg('64 64', ic, 'hava-ciz');
}
const SES = ['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'], USES = ['Sol', 'Do', 'Mi', 'La'];
function akorCiz(V, c) {
  const n = V.length, bas = V.filter((v) => v > 0), en = Math.max(...bas, 0), ilk = en > 5 ? Math.min(...bas) : 1, x = (i) => 22 + i * (n === 4 ? 26 : 20), y = (f) => 30 + f * 26, sg = x(n - 1), P = [];
  for (let f = 0; f <= 5; f++) P.push(`<path stroke="${!f && ilk === 1 ? '#eef1f5' : '#5a6675'}" stroke-width="${!f && ilk === 1 ? 4 : 1.5}" d="M${x(0)} ${y(f)}H${sg}"/>`);
  for (let i = 0; i < n; i++) { P.push(`<path stroke="#8b97a6" stroke-width="1.5" d="M${x(i)} ${y(0)}V${y(5)}"/>`, `<text x="${x(i)}" y="177">${(n === 4 ? USES : SES)[i]}</text>`); if (V[i] > 0) P.push(`<circle class="nokta" cx="${x(i)}" cy="${y(V[i] - ilk + .5)}" r="8.5"/>`); else P.push(V[i] < 0 ? `<path stroke="#f0937f" stroke-width="2" d="M${x(i) - 4} 13l8 8M${x(i) + 4} 13l-8 8"/>` : `<circle cx="${x(i)}" cy="17" r="4.5" fill="none" stroke="#eef1f5" stroke-width="1.7"/>`); }
  if (ilk > 1) P.push(`<text x="7" y="${y(.5) + 4}">${ilk}</text>`); return svg(`${sg + 20} 184`, P.join(''), 'akor-ciz');
}
const geceMi = () => { const h = new Date().getHours(); return h < 6 || h >= 19; };
const derece = (n) => String(n).replace('-', '−') + '°';
export function kart(r) {
  const k = r.kart; if (!k) return null; const e = el('div', 'kart ' + k.tur);
  if (k.tur === 'hava') {
    const sol = el('div'), alt = el('p', 'alt'); sol.append(el('small', '', `${k.yer}, ${k.gun}`), el('b', '', derece(k.ana)), el('span', '', k.ad)); for (const [ad, n] of [['En yüksek', k.yuk], ['En düşük', k.dus]]) if (n !== k.ana) alt.append(el('span', '', `${ad} ${derece(n)}`));          // büyük yazılan sayı altta yinelenmez
    if (k.yag != null) alt.append(el('span', '', `Yağış %${k.yag}`)); e.append(sol, havaCiz(k.kod, k.simdi && geceMi()), alt); if (k.not) e.append(el('p', 'not2', k.not));
  } else if (k.tur === 'hafta') for (const g of k.gun) { const s = el('div'); s.append(el('span', '', g.ad), havaCiz(g.kod), el('span', 'yag', g.yag == null ? '' : `%${g.yag}`), el('span', 'dus', derece(g.dus)), el('b', '', derece(g.yuk))); s.setAttribute('aria-hidden', 'true'); e.append(s); }
  else if (k.tur === 'sayi') { for (const [ust, s] of k.satir) { const d = el('div'); if (ust) d.append(el('small', '', ust)); const b = el('b', '', s); b.style.setProperty('--n', Math.max(4, s.length)); d.append(b); e.append(d); } if (k.not) e.append(el('p', 'not2', k.not)); }
  else if (k.tur === 'akor') { const d = el('div'); d.append(el('b', '', k.ad), el('small', '', `${k.c === 'gitar' ? 'Gitar' : 'Ukulele'}, ${k.kisa}`), el('p', '', 'Dolu noktalara bas.' + (k.V.includes(0) ? ' Boş halka açık çalınır.' : '') + (k.V.some((v) => v < 0) ? ' Çarpılı tel çalınmaz.' : ''))); e.append(akorCiz(k.V, k.c), d); }
  else if (k.tur === 'sinav') { const d = el('div', 'adim'); for (let i = 1; i <= 5; i++) d.append(el('i', i < k.no ? 'gecti' : i === k.no ? 'simdi' : '')); d.setAttribute('aria-hidden', 'true'); if (k.once) e.append(el('p', k.dogru ? 'iyi' : 'kotu', k.once)); e.append(d, el('b', '', k.soru)); }
  else if (k.tur === 'mesaj') { const d = el('div'); e.append(el('i', '', k.ad[0]), d); d.append(el('small', '', k.ad), el('p', '', k.metin)); }
  else if (k.tur === 'alarm') e.append(el('small', '', k.gun), el('b', '', k.saat), ...(k.not ? [el('p', 'not2', k.not)] : []));
  else return null; return e;
}
// süre halkası: saniyede bir kez çizilir, aradaki karelerde iş yok
export function halka() { const s = svg('120 120', '<circle cx="60" cy="60" r="54" class="iz"/><circle cx="60" cy="60" r="54" class="dolan" pathLength="100" transform="rotate(-90 60 60)"/>', 'halka'), d = s.lastChild; return { s, ayar: (o) => { d.style.strokeDashoffset = 100 - o * 100; } }; }
