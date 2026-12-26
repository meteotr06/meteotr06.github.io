

import {renderCrestLayers,paletteContrast} from './arma-katmanli60-lod.mjs?v=143066390915068';




let CERCEVELER = {};
let MOTIFLER = {};
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

 
let ARMALAR = null;
let yuklemeSozu = null;

 
export const GUVENLI_ALAN = { x: 78, y: 78, x2: 162, y2: 162 };

export async function armalariYukle() {
  if (ARMALAR) return ARMALAR;
  if (yuklemeSozu) return yuklemeSozu;
  const damga = (String(import.meta.url).split('?v=')[1] || '').split('&')[0];
  const sorgu = damga ? ('?v=' + damga) : '';
  yuklemeSozu = fetch('veri/arma-koleksiyonu.json' + sorgu)
    .then(y => (y.ok ? y.json() : null))
    .then(h => {
      ARMALAR = (h && typeof h === 'object' && Object.keys(h).length) ? h : null;
      

      if (ARMALAR) {
        CERCEVELER = ARMALAR._cerceveler || {};
        MOTIFLER = ARMALAR._motifler || {};
        delete ARMALAR._cerceveler;
        delete ARMALAR._motifler;
      }
      return ARMALAR;
    })
    .catch(() => { ARMALAR = null; return null; });
  return yuklemeSozu;
}

export function armaHazirMi() { return !!ARMALAR; }
export function armaKodlari() { return ARMALAR ? Object.keys(ARMALAR) : []; }



const KOLEKSIYON_DUZENI = /^v\d+-/;



export function koleksiyonArmalariniDagit(takimlar) {
  if (!ARMALAR || !Array.isArray(takimlar) || !takimlar.length) return 0;
  const havuz = Object.keys(ARMALAR).filter(k => KOLEKSIYON_DUZENI.test(k));
  if (!havuz.length) return 0;
  const kullanilan = new Set();
  takimlar.forEach(t => { if (t && t.armaMotif) kullanilan.add(t.armaMotif); });
  let sira = 0;
  let verilen = 0;
  takimlar.forEach(t => {
    

    if (!t || t.armaMotif || t.logo || t.armaFotoId) return;
    if (t.armaKoleksiyonu === false) return;
    while (sira < havuz.length && kullanilan.has(havuz[sira])) sira++;
    if (sira >= havuz.length) return;
    t.armaMotif = havuz[sira];
    t.armaKoleksiyonu = true;
    kullanilan.add(havuz[sira]);
    sira++;
    verilen++;
  });
  return verilen;
}

 
export function motifListesi() {
  if (!ARMALAR) return [];
  return Object.entries(ARMALAR)
    

    .filter(([kod, v]) => v && /^v\d+-/.test(kod))
    .map(([kod, v]) => ({ kod, ad: v.ad || kod }))
    .sort((a, b) => a.kod.localeCompare(b.kod));
}

let _sayac = 0;





function kacisA(x) {
  return String(x == null ? '' : x).replace(/[&<>"']/g, m => ({ '&': '&amp;',
    '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

 
export function cerceveListesi() {
  return Object.keys(CERCEVELER).map(k => ({ kod: k, ad: CERCEVELER[k].ad || k }));
}



function bestele(ce, mo, t, boyut, ayar) {
  if(ce.katmanli&&ce.kod){
    const colors=[t.renk1||'#1E3A8A',t.renk2||'#FFFFFF',t.renk3||t.renk2||'#FFFFFF'];
    let svg=renderCrestLayers({frame:ce.kod,motif:mo?.kod||null,colors,size:Number(boyut)||240});
    const mono=(!mo&&ayar?.monogram!==false)?String(t.monogram||'').toLocaleUpperCase('tr').slice(0,3):'';
    if(mono){const contrast=paletteContrast(colors),color=contrast.symbolOnBody>=contrast.borderOnBody?colors[1]:colors[2];svg=svg.replace('</svg>','<text x="120" y="136" text-anchor="middle" font-family="system-ui,sans-serif" font-size="40" font-weight="800" textLength="72" lengthAdjust="spacingAndGlyphs" fill="'+color+'">'+kacisA(mono)+'</text></svg>');}
    return svg;
  }

  const r1 = t.renk1 || '#1E3A8A';
  const r2 = t.renk2 || '#FFFFFF';
  const r3 = t.renk3 || r2;
  const ek2 = 'ab' + (++_sayac) + '_';
  const kirp = ek2 + 'kirp';
  const b = Number(boyut) || 240;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="'
    + b + '" height="' + b + '" role="img" aria-label="'
    + kacisA((t.ad || 'Kulüp') + ' arması') + '">'
    + '<defs><clipPath id="' + kirp + '"><path d="' + ce.yol + '"/></clipPath></defs>'
    + '<path d="' + ce.yol + '" fill="' + r1 + '"/>'
    + (mo ? '<g clip-path="url(#' + kirp + ')">'
        + '<path d="' + mo.yol + '" fill="' + r2 + '" fill-rule="evenodd"/></g>'
        : '')
    + '<path d="' + ce.yol + '" fill="none" stroke="' + r3
    + '" stroke-width="6" stroke-linejoin="round"/>'
    + '<path d="' + ce.yol + '" transform="translate(11 11) scale(.9083)" '
    + 'fill="none" stroke="' + r3 + '" stroke-width="6" stroke-linejoin="round" '
    + 'vector-effect="non-scaling-stroke"/></svg>';
}

export function armaKoleksiyonSvg(t, boyut = 240, ayar) {
  if (!ARMALAR || !t) return '';
  

  const kod = (t.armaMotif && ARMALAR[t.armaMotif]) ? t.armaMotif
    : (t.sekil || 'kalkan');
  const k = ARMALAR[kod];

  

  if (t.armaCerceve && CERCEVELER[t.armaCerceve]) {
    const motifKod = (t.armaMotif || '').replace(/^v\d+-/, '');
    const mo = MOTIFLER[motifKod] || null;
    const ce = CERCEVELER[t.armaCerceve];
    

    if (ce) return bestele(ce, mo, t, boyut, ayar);
  }

  if (!k || !k.svg) return '';

  const r1 = t.renk1 || '#1E3A8A';
  const r2 = t.renk2 || '#FFFFFF';
  const r3 = t.renk3 || r2;

  const ek = 'ak' + (++_sayac) + '_';
  let s = k.svg.replace(/@1@/g, r1).replace(/@2@/g, r2).replace(/@3@/g, r3);

  

  const idler = [];
  s = s.replace(/\bid="([^"]+)"/g, (m, ad) => { idler.push(ad); return 'id="' + ek + ad + '"'; });
  for (const ad of idler) {
    s = s.split('url(#' + ad + ')').join('url(#' + ek + ad + ')');
    s = s.split('href="#' + ad + '"').join('href="#' + ek + ad + '"');
  }

  

  const mono = ((ayar && ayar.monogram === false) || Boolean(t.armaMotif && ARMALAR[t.armaMotif])) ? ''
    : String(t.monogram || (t.kisa || t.ad || '').slice(0, 2) || '')
      .toLocaleUpperCase('tr').slice(0, 3);
  if (mono) {
    const g = GUVENLI_ALAN;
    const ortaX = (g.x + g.x2) / 2;
    const ortaY = (g.y + g.y2) / 2;
    const en = g.x2 - g.x;                        
    const punto = Math.round(en / Math.max(1, mono.length) * 1.05);
    const yazi = yaziRengi(r1, [r2, r3, '#FFFFFF', '#101010']);
    s = s.replace('</svg>',
      '<text x="' + ortaX + '" y="' + ortaY + '" fill="' + yazi
      + '" font-family="system-ui,-apple-system,Segoe UI,sans-serif"'
      + ' font-weight="750" font-size="' + punto + '"'
      + ' text-anchor="middle" dominant-baseline="central">' + kacisXml(mono)
      + '</text></svg>');
  }

  const vb = (k.viewBox || '0 0 240 240').split(/\s+/).map(Number);
  const oran = (vb[3] && vb[2]) ? (vb[3] / vb[2]) : 1;
  s = s.replace('<svg ', '<svg width="' + boyut + '" height="'
    + Math.round(boyut * oran) + '" ');
  return s;
}




function kacisXml(x) {
  return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function luminans(hex) {
  const h = String(hex).replace('#', '');
  if (h.length < 6) return 0;
  const v = [0, 2, 4].map(i => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}

export function kontrast(a, b) {
  const x = luminans(a), y = luminans(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

 
function yaziRengi(zemin, adaylar) {
  let enIyi = adaylar[0], enIyiPuan = -1;
  for (const a of adaylar) {
    if (!a) continue;
    const p = kontrast(a, zemin);
    if (p >= 4.5) return a;
    if (p > enIyiPuan) { enIyiPuan = p; enIyi = a; }
  }
  return enIyi;
}




export async function armaKoleksiyonSinamasi() {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });

  const h = await armalariYukle();
  ok('arma koleksiyonu yüklendi', !!h, h ? Object.keys(h).length + ' arma' : 'yüklenemedi');
  if (!h) return { toplam: sonuc.length, gecen: 0, sonuc };

  const BEKLENEN = ['kalkan', 'kalkanus', 'daire', 'altigen', 'rozet', 'kare'];
  ok('altı şeklin hepsi var',
    BEKLENEN.every(k => h[k]), BEKLENEN.filter(k => !h[k]).join(','));

  const t = { sekil: 'kalkan', renk1: '#8B1E2D', renk2: '#F2E6C9',
    renk3: '#1A1A1A', monogram: 'M', ad: 'Magma SK' };

   
  let jeton = [], sabit = [];
  for (const kod of BEKLENEN) {
    const s = armaKoleksiyonSvg(Object.assign({}, t, { sekil: kod }), 240);
    if (/@[123]@|\{\{RENK/.test(s)) jeton.push(kod);
    const kalan = (s.match(/#[0-9a-fA-F]{6}/g) || [])
      .filter(c => !['#8b1e2d', '#f2e6c9', '#1a1a1a', '#ffffff', '#101010']
        .includes(c.toLowerCase()));
    if (kalan.length) sabit.push(kod + ':' + kalan[0]);
  }
  ok('jeton kalmadı', jeton.length === 0, jeton.join(','));
  ok('kulüp rengi dışında sabit renk yok', sabit.length === 0, sabit.join(','));

   
  const a = armaKoleksiyonSvg(t, 100);
  const b = armaKoleksiyonSvg(t, 100);
  const idA = a.match(/id="([^"]+)"/g) || [];
  const idB = b.match(/id="([^"]+)"/g) || [];
  ok('iki çizimde ortak kimlik yok',
    idA.length > 0 && idA.filter(x => idB.includes(x)).length === 0,
    idA.length + ' kimlik');

   
  const s = armaKoleksiyonSvg(t, 240);
  ok('monogram çizildi', /<text /.test(s) && s.includes('>M<'));
  const m = s.match(/<text x="(\d+(?:\.\d+)?)" y="(\d+(?:\.\d+)?)"/);
  ok('monogram güvenli alanın ortasında',
    m && Number(m[1]) === 120 && Number(m[2]) === 120,
    m ? m[1] + ',' + m[2] : 'yok');
  const yz = s.match(/<text[^>]*fill="([^"]+)"/);
  ok('monogram rengi zemine karşı okunur (≥4,5)',
    yz && kontrast(yz[1], t.renk1) >= 4.5,
    yz ? yz[1] + ' → ' + kontrast(yz[1], t.renk1).toFixed(2) : 'yok');

   
  ok('tehlikeli yapı yok',
    !BEKLENEN.some(kod => /<script|\son[a-z]+\s*=|<foreignObject|<image|<use\b/i
      .test(armaKoleksiyonSvg(Object.assign({}, t, { sekil: kod })))));

   
  ok('bilinmeyen şekil boş döner',
    armaKoleksiyonSvg({ sekil: 'uydurma', renk1: '#000' }) === '');

   
  ok('monogram kapatılabiliyor',
    !/<text /.test(armaKoleksiyonSvg(t, 240, { monogram: false })));

   
  const k40 = armaKoleksiyonSvg(t, 40);
  ok('40 px istenince 40×40 çiziliyor',
    k40.includes('width="40"') && k40.includes('height="40"'),
    (k40.match(/width="\d+" height="\d+"/) || [''])[0]);

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}
