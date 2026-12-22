/* KADRO · TAKTİK SAHASI · OYUNCU DOSYASI — tasarim-9 · Seçenek 1 "Yayın Gecesi" (22 Ara)
   Kadro odası: yayın bandı (diziliş · oyuncu sayısı · ilk 11 gücü), solda saha (ilk 11: yüz ya da baş harf, güç rozeti, "yeri değil" işareti),
   sağda oyuncu listesi (İlk 11 · Yedekler · Bu hafta oynayamaz). Telefonda Diziliş / Liste ikilisi. Her sayı motordan; tahmini güç ve yaş ≈ ile.
   Değiştirme: sahadaki oyuncuya dokun → öbür oyuncularda kazanç (+/−) görünür → yerine geçecek olana dokun ya da sürükle.
   Taktik odasının sahası (tahta) da burada çizilir; taktik.js kullanır. Eski hali: _eski/kadro.js.tasarim7 */
import { dosyaCiz, dosyaHarita } from './harita.js';
import { ANLAYIS, DEKUPE, DIZ, HAT, HAT_SIRA, K, MEVKI_AD, OYUNCU, PRES, S, TEMPO, anlik, anlikHam, beklenen, bizXI, carpanlar, deger, dokum, durum, esc, fotoUrl, guc, ilk11, kaydet, kisaAd, siradaki, tr1, tr2, ulke, uyum, karakter, kisilikEtiketleri, isaret } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { arma, forma, formaUrl, klMi, numara } from './gorsel.js';
import { $, $$, E, EY, ITIS, az, bildir, canlandir, dil, foto, formYaz, puanR, say, sayfaAc, sayfaKapat, soyad, titre, ui, hastaMi, yokTur, yokUzun, yon, yak, gucYaz, yasYaz } from './ekran.js';
import { tik } from './ses.js';
import { YAYIN } from './yayin.js';

const kadro = () => K[S.biz].kadro;
const SV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const SIM = {
  uyari: SV('<path d="M12 3.8 2.6 19.6h18.8z"/><path d="M12 9.6v4.6M12 17v.2"/>'),
  dokun: SV('<path d="M9 11.5V5a1.6 1.6 0 0 1 3.2 0v5.5m0-1.4a1.6 1.6 0 0 1 3.2 0v1.4m0-.6a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-.7a6 6 0 0 1-4.7-2.3l-2.6-3.4a1.6 1.6 0 0 1 2.5-2L9 15"/>'),
  ok: SV('<path d="m9 6 6 6-6 6"/>'),
  yukari: SV('<path d="m6 15 6-6 6 6"/>'),
  asagi: SV('<path d="m6 9 6 6 6-6"/>'),
};
const kucuk = s => String(s).toLocaleLowerCase('tr-TR');
const duz = h => String(h).replace(/<span class="s1-gizli">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '').replace('≈', 'yaklaşık ');
/* piyasa değeri (veri milyon € tutar): rozette kartla aynı birim yazılır ("32 bin", "1,5 mn"; motorun deger() biçimi, € dipnotta). Değeri olmayan "—" */
const degerK = v => (v > 0 ? deger(v).replace(' €', '') : '—');
/* sahada gösterilen bilgi: düğme değişince yalnız rozetteki sayı değişir, kimse yerinden oynamaz.
   tah: tahmini mi (≈) · tn: tahmin işaretinin adı · top: ortalama yerine toplam (biçimiyle) · c: rozete ek sınıf */
const BILGI = {
  guc: { ad: 'Güç' },
  form: { ad: 'Form', ort: 'form ortalaması', v: p => durum(p).form, yaz: formYaz, et: p => dokum(p).form },
  moral: { ad: 'Moral', ort: 'moral ortalaması', v: p => durum(p).moral, yaz: v => String(Math.round(v)), et: p => dokum(p).moral },
  kond: { ad: 'Kondisyon', ort: 'kondisyon ortalaması', v: p => durum(p).kond, yaz: v => '%' + Math.round(v), et: p => dokum(p).kond },
  yas: { ad: 'Yaş', ort: 'yaş ortalaması', v: p => p.yas, yaz: v => (Number.isInteger(v) ? String(v) : tr1(v)), et: () => 0, tah: p => !!p.yasTahmini, tn: 'yaş' },
  /* gücü tahmini oyuncunun değeri de tahmindir (pazar.js ile aynı kural: reytingTahmini) */
  deger: { ad: 'Değer', ort: 'toplam değer', v: p => p.deger || 0, yaz: degerK, et: () => 0, top: deger, tah: p => !!p.reytingTahmini, tn: 'değer', c: 'dg' },
};
const bilgiK = () => (BILGI[ui.bilgi] ? ui.bilgi : 'guc');
/* 22 Ara (çift yuvarlama): ekranda yazan güç TEK yuvarlamayla motorun sayısıdır: sahadaki oyuncuda round(anlikHam × yuva katsayısı), sahada olmayanda round(anlikHam).
   Eskiden round(round(anlikHam) × k) idi ve 1 puan şaşabiliyordu (kayit-5h, 6 diziliş × 17 döndürme: 1122 yuvanın 195’inde; ör. Aguado rozet 66, motor 65,47).
   Rozet, liste, seçim şeridi, güç dökümü, oyuncu kartı ve Güç sıralaması hep bu sayıyı kullanır */
const gosterGuc = (p, s) => (s ? Math.round(anlikHam(p) * s.k) : anlik(p));
/* rozet: [html, renk sınıfı, ekran okuyucu metni]. Sahadaki oyuncunun gücü o yerde motorun saydığı değerdir (anlık × mevki uyumu) */
const bilgiYaz = (p, s) => {
  const q = BILGI[bilgiK()];
  if (!q.v) { const r = gosterGuc(p, s); return [gucYaz(p, r), yon(r, p.reyting), `${p.reytingTahmini ? 'tahmini ' : ''}güç ${r}`]; }
  const e = q.et(p), t = q.tah ? q.tah(p) : false, y = q.yaz(q.v(p)); return [yak(y, t, q.tn), `${q.c || ''} ${e > .049 ? 'iyi' : e < -.049 ? 'kotu' : ''}`.trim(), `${t ? 'tahmini ' : ''}${kucuk(q.ad)} ${y}${q.c ? ' avro' : ''}`];
};
/* ilk 11’in ortalaması (değerde toplamı): içinde tahmini değer varsa sonuç da ≈ */
const ortalama = xi => { const q = BILGI[bilgiK()], L = xi.filter(s => s.p).map(s => s.p); if (!q.v) return ''; const t = L.reduce((a, p) => a + q.v(p), 0), v = q.top ? q.top(t) : q.yaz(t / (L.length || 1)); return `İlk 11 ${q.ort}: <b>${yak(v, !!q.tah && L.some(q.tah), q.tn)}</b>`; };
/* ilk 11 gücü bir ortalamadır: içinde gücü tahmini oyuncu varsa sayı da tahmindir (Merkez, Maç, Lig ile aynı kural) */
const xiTah = xi => xi.some(s => s.p && s.p.reytingTahmini);
const YAK = '<span class="s1-yak" title="Tahmini güç: ilk 11’de gücü tahmini oyuncu var"><i aria-hidden="true">≈</i></span>';
/* 22 Ara ("Gücü düşenler" yanlış sayı): yuva adıyla bakan degeri() kaldırıldı. Aynı adlı iki yuvanın (4-3-3’te iki OS) ilkinin katsayısını alıyordu: Mané rozet 72, dökümde 67.
   Güç dökümü artık sahadaki yuvanın kendi katsayısıyla yazar (gosterGuc) */
const yerdeHam = (p, i, xi) => anlikHam(p) * uyum(xi[i].slot, p.mevki, i, p); /* i. yuvada motorun saydığı güç, yuvarlamasız (aynı adlı iki yuva ayrı sayılır) */
const yerdeGos = (p, i, xi) => Math.round(yerdeHam(p, i, xi)); /* i. yuvada ROZETTE yazacak sayı (gosterGuc ile aynı tek yuvarlama) */
const yerde = (p, i, xi) => Math.round(yerdeHam(p, i, xi));
/* 22 Ara (aynı güç): ilk 11 gücü "aynı" kararı ekranda YAZAN sayıyla verilir (bant ve bildirim tr1 ile, 1 ondalık). Yazan sayı değişmiyorsa seçimdeki kazanç "=",
   değişiklik ve geri al bildirimi "aynı" der; değişiyorsa üçü birlikte değişir. Eskiden |fark| < 0,05 eşiğiydi: 3 kayıtta 2046 olası değişikliğin 6’sında tutmuyordu
   (kayit-5h 3-5-2 Benlahlou ↔ Mané: kazanç −1, bildirim "63,3 → 63,3"; kayit-4h 5-3-2 Gilmore ↔ Þorbjörnsson: kazanç "=", bildirim "güç aynı", bant 62,6 → 62,5) */
const ayniGuc = (g0, g1) => tr1(g0) === tr1(g1);
const mevkiSira = (a, b) => HAT_SIRA[HAT[a.mevki]] - HAT_SIRA[HAT[b.mevki]] || anlik(b) - anlik(a);
const yedekler = xi => { const ids = new Set(xi.filter(s => s.p).map(s => s.p.id)); return kadro().filter(p => !ids.has(p.id)).sort((a, b) => (durum(a).sakat > 0) - (durum(b).sakat > 0) || mevkiSira(a, b)); };
const renk = v => (v < 55 ? 'kotu' : v >= 75 ? 'iyi' : '');
const foto_ = p => !YAYIN && (DEKUPE.has(p.id) || (M.KOPRU && p.foto && !String(p.foto).startsWith('default'))); /* yayında portre yok (yayin.js) */
const bizForma = p => formaUrl(S.biz, { arka: 1, no: numara(p), kl: klMi(p), w: 168 });
E.formaYedek = id => bizForma(OYUNCU.get(id));
/* açılışta boş anlarda portreler hazırlanır (karo boş görünmesin); fotoğrafı olmayanın isteği yapılmaz */
E.formaIsi = () => K[S.biz].kadro.filter(foto_).map(p => () => { const u = fotoUrl(p); if (u) new Image().src = u; });
/* SAYDAM PORTRE (22 Ara düzeltme): yereldeki portre dosyası açılıyor ama tamamen saydamsa (veri kusuru, ör. foto-dunya/tm1334286.webp %0 opak)
   yüz boş lacivert daire kalmasın: baş harfe döner. Resim küçük tuvale çizilip opak piksel sayılır; sonuç adrese göre saklanır.
   Başka sunucudaki resim ölçülemez (tuval kirlenir): ona dokunulmaz. Yalnız bu odaların resimleri (kadro, taktik, seçim çubuğu, oyuncu kartı, güç dökümü) */
const SAYDAM = new Map();
function saydamMi(im) {
  const u = im.currentSrc || im.src; if (SAYDAM.has(u)) return SAYDAM.get(u); let s = false;
  try { const c = document.createElement('canvas'); c.width = 12; c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 12, 16); const d = g.getImageData(0, 0, 12, 16).data; let a = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 24) a++; s = a < 3; } catch { s = false; }
  SAYDAM.set(u, s); return s;
}
document.addEventListener('load', e => {
  const im = e.target; if (im?.tagName !== 'IMG' || im.dataset.bas === undefined || !im.closest('.oda-kadro, .oda-taktik, .k9-sec, .k9-hayalet, #sayfa.oyuncu, #sayfa dl.gd ~ .oy-l') || !saydamMi(im)) return;
  const s = document.createElement('span'); s.className = [...im.classList].filter(x => x !== 'uzak').join(' ') + ' basharf siluet'; const b = document.createElement('b'); b.textContent = im.dataset.bas; s.append(b); im.replaceWith(s);
}, true);

/* ---------- saha: düz, tepeden (68 × 105 m çizgileri). Yuva yerleri motorun çizim yerleridir (motor-asil.js GOR) ---------- */
const SX = x => 4 + x * .92, SY = y => 5 + y * .87, SYs = s => (s.slot === 'KL' ? 90 : SY(s.y)); /* kaleci kalesinin önünde: stoperlerin adlarına yer kalır */
export const CIZGI = '<svg class="k9-cizgi" viewBox="0 0 68 105" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="66" height="103"/><line x1="1" y1="52.5" x2="67" y2="52.5"/><circle cx="34" cy="52.5" r="9.15"/><rect x="13.84" y="1" width="40.32" height="16.5"/><rect x="24.84" y="1" width="18.32" height="5.5"/><rect x="13.84" y="87.5" width="40.32" height="16.5"/><rect x="24.84" y="98.5" width="18.32" height="5.5"/><path d="M26.7 17.5a9.15 9.15 0 0 0 14.6 0"/><path d="M26.7 87.5a9.15 9.15 0 0 1 14.6 0"/></svg>';
/* jeton: yuvarlak yüz (portre yoksa baş harf), sağ üstte güç rozeti, sol üstte "yeri değil" işareti, altında ad. Numara sahada yazılmaz (baş harfe binmesin) */
const jetonAd = (p, s, vt, kart) => { const d = durum(p), ters = !!(s && s.k < 1); return [p.ad, MEVKI_AD[s ? s.slot : p.mevki], vt, ters ? `yeri değil, kendi yeri ${kucuk(MEVKI_AD[p.mevki])}` : '', d.sakat ? kucuk(yokUzun(d)) : '', kart ? 'oyuncu kartını aç' : ''].filter(Boolean).join(', '); };
function jeton(p, o = {}) {
  const s = o.s, ters = !!(s && s.k < 1), d = durum(p), rz = o.rozet !== false, [v, c, vt] = rz ? bilgiYaz(p, s) : ['', '', ''], al = jetonAd(p, s, vt, !!o.e);
  const yer = o.x === undefined ? '' : ` data-x="${o.x.toFixed(2)}" data-y="${o.y.toFixed(2)}" style="left:${o.x.toFixed(2)}%;top:${o.y.toFixed(2)}%"`;
  return `<button type="button" class="k9-j${o.e ? '' : ' k9-oy'}${ters ? ' ters' : ''}${d.sakat ? ' yok' : ''}${o.cls ? ' ' + o.cls : ''}"${o.e ? ` data-e="${o.e}"` : ` data-id="${esc(p.id)}"`}${o.i !== undefined ? ` data-slot="${o.i}"` : ''}${o.di !== undefined ? ` data-i="${o.di}"` : ''}${yer} aria-label="${esc(al)}"><span class="k9-y">${foto(p, 'k9-yf')}</span>${rz ? `<b class="k9-g ${c}">${v}</b>` : ''}${ters ? `<i class="k9-u">${SIM.uyari}</i>` : ''}<span class="k9-ad" lang="${dil(p)}">${esc(soyad(p.ad))}</span>${o.alt ? `<small class="k9-alt-y">${o.alt}</small>` : ''}<em class="k9-fark" aria-hidden="true"></em></button>`;
}
const bosJeton = (s, i, x, y, cls = '') => `<button type="button" class="k9-j k9-oy bos ${cls}" data-slot="${i}" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-label="${esc(MEVKI_AD[s.slot])}: boş yer"><span class="k9-y"><b>?</b></span><span class="k9-ad">${esc(MEVKI_AD[s.slot])}</span><em class="k9-fark" aria-hidden="true"></em></button>`;
const sahaIc = xi => CIZGI + xi.map((s, i) => { const x = SX(s.x), y = SYs(s); return s.p ? jeton(s.p, { s, i, x, y }) : bosJeton(s, i, x, y); }).join('');
/* telefonda saha altındaki yedekler (masaüstünde aynı oyuncular sağdaki listede) */
const yedekIc = xi => { const L = yedekler(xi); return `<h3 class="s1-kucuk-bas">Yedekler <span class="s1-sayac">${L.length}</span></h3><div class="k9-ydl">${L.map(p => { const d = durum(p); return jeton(p, { cls: 'yd', alt: d.sakat ? yokTur(d) : '' }); }).join('')}</div>`; };

/* SAHADAKİ ADLAR (22 Ara): etiket komşu etikete, yüze ya da rozete binmez. Hesap yerleşimden (left/top ve offset) yapılır, hareket (transform) etkilemez.
   1) aynı yükseklikteki iki etiket aradaki mesafeyi paylaşır; yanından geçtiği yüze değmez; saha kenarına sığmazsa içeri kayar
   2) sığmayan ad iki satıra iner (boşluk ya da tireden; tek uzun kelime harften bölünür)
   3) etiketin altı doluysa (alttaki oyuncunun yüzü ya da adı) etiket yüzün üstüne çıkar */
export function adCoz(kap) {
  if (!kap || !kap.isConnected) return; const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  const T = $$('.k9-j[data-x]', kap).map(j => ({ j, a: $('.k9-ad', j), cx: +j.dataset.x / 100 * W, cy: +j.dataset.y / 100 * H })).filter(t => t.a);
  const sil = t => { t.j.classList.remove('sar', 'ust', 'sag', 'sol'); t.a.style.maxWidth = ''; t.a.style.setProperty('--kay', '0px'); };
  const kur = (t, c) => { sil(t); if (c.k !== 'alt') t.j.classList.add(c.k); if (c.mw) { t.j.classList.add('sar'); t.a.style.maxWidth = c.mw + 'px'; } t.a.style.setProperty('--kay', (c.kay || 0).toFixed(1) + 'px'); };
  T.forEach(sil);
  /* yerleşimden (offset) hesap: hareket ve büyütme (transform) etkilemez. g: jetonun etiket dışındaki kutuları (yüz, güç rozeti, uyarı) */
  T.forEach(t => { const bw = t.j.offsetWidth, bh = t.j.offsetHeight, x0 = t.cx - bw / 2, y0 = t.cy - bh / 2; t.bw = bw / 2; t.bh = bh / 2; t.ub = parseFloat(getComputedStyle(t.j).getPropertyValue('--k9-ust')) || 10; t.g = [...t.j.children].filter(c => c !== t.a && !c.classList.contains('k9-fark') && c.offsetWidth && c.offsetHeight).map(c => ({ l: x0 + c.offsetLeft, t: y0 + c.offsetTop, r: x0 + c.offsetLeft + c.offsetWidth, b: y0 + c.offsetTop + c.offsetHeight })); t.w0 = t.a.offsetWidth; t.h1 = t.a.offsetHeight; t.tek = !/[\s-]/.test(t.a.textContent.trim()); });
  const kes = (a, b) => a.l < b.r + 1 && b.l < a.r + 1 && a.t < b.b + 1 && b.t < a.b + 1, G = T.flatMap(t => t.g); /* 1 px pay: offset ölçüleri tam sayıdır, ekrandaki kutu kesirli */
  /* s1-kadro.css ile aynı: alt: top calc(100% + 2px) · .ust: bottom calc(100% + var(--k9-ust)) (kadroda 10 px: güç rozetinin üstünden; taktikte rozet yok, 2 px) · .sag / .sol: top calc(50% - 4px), yüzden 4 px öte */
  const ustu = t => t.cy - t.bh - t.ub, alti = t => t.cy + t.bh + 2, yan = t => t.cy - 4;
  /* adaylar: altta / üstte (tek satır ya da iki satır; ortada ya da yana kaymış, ad yüzün altından çıkmaz), sağda, solda. ceza: binme eşitse hangisi yeğlenir */
  T.forEach(t => {
    const A = t.A = [], boy = [[0, t.w0, t.h1, 0]];
    if (t.w0 > 60) for (const [mw, c0] of [[Math.ceil(t.w0 / 2) + 14, t.tek ? .5 : .1], [Math.max(40, Math.ceil(t.w0 / 3) + 12), t.tek ? .7 : .4]]) { kur(t, { k: 'alt', mw }); boy.push([mw, t.a.offsetWidth, t.a.offsetHeight, c0]); sil(t); } /* iki ya da üç satır */
    for (const k of ['alt', 'ust']) for (const [mw, aw, ah, c0] of boy) {
      const l0 = t.cx - aw / 2, e = l0 < 2 ? 2 - l0 : l0 + aw > W - 2 ? W - 2 - (l0 + aw) : 0, top = k === 'ust' ? ustu(t) - ah : alti(t), m = Math.max(t.bw, aw / 2 - 6);
      for (const d of [0, -aw / 8, aw / 8, -aw / 4, aw / 4, -3 * aw / 8, 3 * aw / 8, -m, m]) { const kay = e + d; A.push({ k, mw, kay, l: l0 + kay, r: l0 + kay + aw, t: top, b: top + ah, ceza: c0 + (k === 'ust' ? .03 : 0) + (d ? .02 + .1 * Math.abs(d) / aw : 0) }); }
    }
    for (const k of ['sag', 'sol']) { const l = k === 'sag' ? t.cx + t.bw + 4 : t.cx - t.bw - 4 - t.w0, top = yan(t); A.push({ k, mw: 0, kay: 0, l, r: l + t.w0, t: top, b: top + t.h1, ceza: .06 }); }
  });
  const disari = c => (c.l < 1 || c.r > W - 1 || c.t < 1 || c.b > H - 1 ? 1 : 0);
  T.forEach(t => t.A.forEach(c => { c.sb = disari(c) + G.reduce((n, g) => n + (kes(c, g) ? 1 : 0), 0) + c.ceza; })); /* sabit bedel: saha dışı + yüz/rozet binmesi + yeğleme cezası */
  const bedel = (i, c, S) => c.sb + S.reduce((n, d, j) => n + (j !== i && d && kes(c, d) ? 1 : 0), 0);
  /* 1) açgözlü yerleşim 2) her ad, ötekiler dururken en az binen yerine geçer 3) hâlâ binen ad başka bir adla birlikte yer değiştirir (biri ötekine yer açar).
     Beş ayrı başlama sırasıyla (yukarıdan, aşağıdan, soldan, sağdan, ortadan) çözülür; toplam bedeli en az olan seçilir */
  const coz = sira => {
    const S = T.map(() => null);
    for (const i of sira) { let en = null, eb = 1e9; for (const c of T[i].A) { const b = bedel(i, c, S); if (b < eb - 1e-9) { en = c; eb = b; } } S[i] = en; }
    const tekli = () => { let degisti = false; for (const i of sira) { let en = S[i], eb = bedel(i, S[i], S); for (const c of T[i].A) { const b = bedel(i, c, S); if (b < eb - 1e-9) { en = c; eb = b; } } if (en !== S[i]) { S[i] = en; degisti = true; } } return degisti; };
    const ikili = () => { let degisti = false; for (const i of sira) for (const j of sira) { if (j === i || bedel(i, S[i], S) < 1) continue; const Si = S[i], Sj = S[j]; S[i] = S[j] = null;
        let en = [Si, Sj], eb = 1e9; for (const a of T[i].A) { const ba = bedel(i, a, S); if (ba >= eb) continue; for (const c of T[j].A) { const b = ba + bedel(j, c, S) + (kes(a, c) ? 1 : 0); if (b < eb - 1e-9) { en = [a, c]; eb = b; } } }
        S[i] = Si; S[j] = Sj; const once = bedel(i, Si, S) + bedel(j, Sj, S) - (kes(Si, Sj) ? 1 : 0); if (eb < once - 1e-9) { [S[i], S[j]] = en; degisti = true; } } return degisti; };
    for (let tur = 0; tur < 8; tur++) { const a = tekli(); const b = !a && ikili(); if (!a && !b) break; }
    let top = 0; S.forEach((c, i) => { top += c.sb; for (let j = i + 1; j < S.length; j++) if (kes(c, S[j])) top++; }); return { S, top };
  };
  const I = T.map((t, i) => i), orta = W / 2;
  let en = null; for (const sr of [(a, b) => T[a].cy - T[b].cy || T[a].cx - T[b].cx, (a, b) => T[b].cy - T[a].cy, (a, b) => T[a].cx - T[b].cx, (a, b) => T[b].cx - T[a].cx, (a, b) => Math.abs(T[a].cx - orta) - Math.abs(T[b].cx - orta) || T[a].cy - T[b].cy]) { const r = coz(I.slice().sort(sr)); if (!en || r.top < en.top - 1e-9) en = r; if (en.top < 1) break; }
  /* 22 Ara (K2, uzun adlar): yukarıdaki arama, birkaç adın BİRLİKTE yer değiştirmesi gereken sıkışık dizilişte binmeli kalıyordu ("top rakipte" 3-4-3 / 3-5-2;
     en uzun 11 adla 360x740’ta 23/66, 1280x800’de 3/66 düzen) — binmesiz düzen varken. Binme ya da saha dışı kaldıysa tam arama yapılır: her adımda en az seçeneği
     kalan ad yerleşir, seçtiği yerin bindiği seçenekler öbür adlardan düşülür, seçeneği biten dal bırakılır. Binmesiz düzenlerden yeğleme cezası toplamı en az olan
     alınır (dal ve sınır: ceza toplamı bulunan en iyiyi geçecek dal kesilir; böylece ad gereksiz yere iki üç satıra inmez). Arama en çok 3000 adım; hiç binmesiz düzen
     bulunamazsa yukarıdaki çözüm kalır; adım biterse o ana kadarki en iyisi alınır, sonra her ad daha az cezalı yerine geçer (binme eklenmez: binme 1, ceza 1’den küçük).
     Binmesiz düzenlere hiç dokunulmaz: koşul binme sayısıdır (sert), toplam bedel değil (on bir adın cezaları toplamı binme olmadan da 1’i geçebilir) */
  const sert = L => { let t = 0; L.forEach((c, i) => { t += Math.floor(c.sb); for (let j = i + 1; j < L.length; j++) if (kes(c, L[j])) t++; }); return t; };
  const ilk = sert(en.S) >= 1 ? I.map(i => [i, T[i].A.filter(c => c.sb < 1).sort((a, b) => a.ceza - b.ceza)]) : null; /* her adın binmesiz (yüz, rozet, saha dışı yok) adayları */
  if (ilk && ilk.every(([, L]) => L.length)) {
    const X = T.map(() => null); let adim = 0, eniyi = 1e9, EN = null;
    const ara = (kalan, cur) => {
      if (!kalan.length) { if (cur < eniyi - 1e-9) { eniyi = cur; EN = X.slice(); } return; }
      let lb = 0, m = 0; for (let q = 0; q < kalan.length; q++) { lb += kalan[q][1][0].ceza; if (kalan[q][1].length < kalan[m][1].length) m = q; }
      if (cur + lb >= eniyi - 1e-9) return;
      const [i, L] = kalan[m], diger = kalan.filter((_, q) => q !== m);
      for (const c of L) {
        if (++adim > 3000 || cur + lb - L[0].ceza + c.ceza >= eniyi - 1e-9) return; /* L cezaya göre sıralı: sonrakiler daha kötü */
        const yeni = []; let bos = false;
        for (const [j, Lj] of diger) { const f = Lj.filter(d => !kes(c, d)); if (!f.length) { bos = true; break; } yeni.push([j, f]); }
        if (bos) continue; X[i] = c; ara(yeni, cur + c.ceza); X[i] = null;
      }
    };
    ara(ilk, 0);
    if (EN) {
      for (let tur = 0; tur < 8; tur++) { let d = false; for (const i of I) { let e = EN[i], eb = bedel(i, EN[i], EN); for (const c of T[i].A) { const b = bedel(i, c, EN); if (b < eb - 1e-9) { e = c; eb = b; } } if (e !== EN[i]) { EN[i] = e; d = true; } } if (!d) break; }
      en = { S: EN, top: 0 };
    }
  }
  const S = en.S;
  T.forEach((t, i) => kur(t, S[i]));
}
const adlariCoz = () => { adCoz($('#k9-saha')); adCoz($('#t9-dkl')); };
let rzB = 0; addEventListener('resize', () => { if (rzB) return; rzB = requestAnimationFrame(() => { rzB = 0; adlariCoz(); }); });
document.fonts?.ready.then(adlariCoz);

/* ---------- KADRO ODASI ---------- */
/* 22 Ara (sıralama): Güç sütunu ekranda yazan sayıyla sıralanır (G: id → gosterGuc; sahadakinde yuva katsayılı). Eskiden anlik ile sıralanıyordu (kayit-5h, 4-4-2, azalan: Mané 72, Aguado 73’ün üstünde) */
const SUTUN = { mevki: ['Mevki', (a, b) => mevkiSira(a, b)], ad: ['Oyuncu', (a, b) => kisaAd(a.ad).localeCompare(kisaAd(b.ad), 'tr')], sakat: ['Durum', (a, b) => durum(a).sakat - durum(b).sakat], yas: ['Yaş', (a, b) => a.yas - b.yas], form: ['Form', (a, b) => durum(a).form - durum(b).form], moral: ['Moral', (a, b) => durum(a).moral - durum(b).moral], kond: ['Kondisyon', (a, b) => durum(a).kond - durum(b).kond], anlik: ['Güç', (a, b, G) => G.get(a.id) - G.get(b.id)] };
const SIRA_T = { mevki: 'Mevkiye', ad: 'Ada', sakat: 'Duruma', yas: 'Yaşa', form: 'Forma', moral: 'Morale', kond: 'Kondisyona', anlik: 'Güce' };
const YON1 = k => (k === 'ad' || k === 'mevki' || k === 'yas' ? 1 : -1);
if (!ui.k9) { ui.k9 = 1; if (ui.sirala[0] === 'anlik' && ui.sirala[1] === -1) ui.sirala = ['mevki', 1]; } /* Seçenek 1: liste ilk açılışta İlk 11 · Yedekler diye gruplu */
const teklifli = () => { try { return new Set((M.pazar?.gelen?.liste?.() || []).map(x => x.Y && x.Y.id)); } catch { return new Set(); } };
function rozetler(p, d, s, HZ, TK) {
  const L = [];
  if (d.sakat) L.push(`<span class="s1-rozet kotu">${yokTur(d)} · ${d.sakat} ${d.ceza ? 'maç' : 'hafta'}</span>`); else if (d.hasta) L.push('<span class="s1-rozet uyari">Hasta</span>');
  if (s && s.k < 1) L.push(`<span class="s1-rozet uyari">${SIM.uyari}Yeri değil</span>`);
  const h = HZ[p.id]; if (h && M.soyunma?.AD?.[h.b]) L.push(`<span class="s1-rozet ${h.b >= 3 ? 'kotu' : 'notr'}">${esc(M.soyunma.AD[h.b])}</span>`);
  if (d.soz) L.push('<span class="s1-rozet biz">Söz verildi</span>');
  if (TK.has(p.id)) L.push('<span class="s1-rozet notr">Teklif var</span>');
  return L.join('');
}
function satir(p, s, i, HZ, TK) {
  const d = durum(p), ters = !!(s && s.k < 1), a = gosterGuc(p, s), rz = rozetler(p, d, s, HZ, TK);
  const yer = s ? (ters ? `${MEVKI_AD[s.slot]} oynuyor · kendi yeri ${kucuk(MEVKI_AD[p.mevki])}` : MEVKI_AD[s.slot]) : MEVKI_AD[p.mevki];
  const ek = { form: `Form ${formYaz(d.form)}`, moral: `Moral ${Math.round(d.moral)}`, kond: `Kondisyon %${Math.round(d.kond)}` }[ui.sirala[0]];
  const al = `${p.ad}, ${yer}, ${p.yasTahmini ? 'tahmini ' : ''}${p.yas} yaş, ${p.reytingTahmini ? 'tahmini ' : ''}güç ${a}${a !== p.reyting ? `, taban ${p.reyting}` : ''}${d.sakat ? `, ${kucuk(yokUzun(d))}` : ''}${ters ? ', yeri değil' : ''}${s ? ', ilk 11' : ''}`;
  return `<button type="button" class="k9-s k9-oy${s ? ' xi' : ''}${d.sakat ? ' yok' : ''}" data-id="${esc(p.id)}"${s ? ` data-slot="${i}"` : ''} aria-label="${esc(al)}"><span class="k9-no">${numara(p) || ''}</span><span class="k9-y">${foto(p, 'k9-yf')}</span><span class="k9-kim"><b lang="${dil(p)}">${esc(p.ad)}</b><small>${esc(yer)}<span class="k9-ul"> · ${esc(ulke(p.ulke))}</span>${ek ? `<span class="k9-ek"> · ${ek}</span>` : ''}</small>${rz ? `<span class="k9-rz">${rz}</span>` : ''}</span><span class="k9-c k9-yas">${yasYaz(p)}</span><span class="k9-c k9-form ${renk(d.form)}">${formYaz(d.form)}</span><span class="k9-c k9-moral ${renk(d.moral)}">${Math.round(d.moral)}</span><span class="k9-c k9-kond ${renk(d.kond)}">%${Math.round(d.kond)}</span><span class="k9-c k9-guc"><b class="${yon(a, p.reyting)}">${gucYaz(p, a)}</b>${a !== p.reyting ? `<small title="Taban güç">${gucYaz(p, p.reyting)}</small>` : ''}</span><em class="k9-fark" aria-hidden="true"></em></button>`;
}
const grup = (ad, L, n = true) => (L.length ? `<p class="k9-gb">${ad}${n ? ` <span>${L.length}</span>` : ''}</p><div class="k9-gl">${L.join('')}</div>` : '');
function liste() {
  const xi = bizXI(), [k, y] = ui.sirala, yer = new Map(), HZ = M.soyunma?.kisi?.() || {}, TK = teklifli();
  xi.forEach((s, i) => { if (s.p) yer.set(s.p.id, i); });
  const G = new Map(kadro().map(p => [p.id, gosterGuc(p, yer.has(p.id) ? xi[yer.get(p.id)] : null)])); /* satırda yazan güç: sıralama bununla */
  const sat = p => (yer.has(p.id) ? satir(p, xi[yer.get(p.id)], yer.get(p.id), HZ, TK) : satir(p, null, undefined, HZ, TK));
  /* başlık satırdaki sütunlara oturur: No (forma numarası) · Oyuncu, Mevki, Durum (üçü de ad hücresinde: ad, altında mevki ve durum rozeti) · Yaş · Form · Moral · Kondisyon · Güç.
     Durum başlığı yalnız geniş ekranda; dar ekranda bütün sıralamalar "Sırala" seçicisinde */
  const hb = a => `<button type="button" class="k9-h k9-h-${a}" data-e="sirala:${a}" aria-pressed="${k === a}" title="${SIRA_T[a]} göre sırala">${SUTUN[a][0]}${k === a ? `${y > 0 ? SIM.yukari : SIM.asagi}<span class="s1-gizli">${y > 0 ? ', artan' : ', azalan'}</span>` : ''}</button>`;
  const bas = `<div class="k9-lb"><span class="k9-hno" title="Forma numarası">No</span><span class="k9-hk">${['ad', 'mevki', 'sakat'].map(hb).join('')}</span>${['yas', 'form', 'moral', 'kond', 'anlik'].map(hb).join('')}</div>`;
  let ic;
  if (k === 'mevki') { /* İlk 11 sahadaki sırasıyla (kaleciden forvete), sonra yedekler, en sonda bu hafta oynayamayanlar */
    const X = xi.filter(s => s.p).map(s => s.p), yd = yedekler(xi), ok = yd.filter(p => !durum(p).sakat), yok = yd.filter(p => durum(p).sakat);
    if (y < 0) { X.reverse(); ok.reverse(); yok.reverse(); }
    ic = grup('İlk 11', X.map(sat), false) + grup('Yedekler', ok.map(sat)) + grup('Bu hafta oynayamaz', yok.map(sat));
  } else {
    const L = kadro().slice().sort((a, b) => (k === 'sakat' ? 0 : (durum(a).sakat > 0) - (durum(b).sakat > 0)) || SUTUN[k][1](a, b, G) * y || G.get(b.id) - G.get(a.id) || anlik(b) - anlik(a)); /* bu hafta oynayamayan sona; eşitlikte yazan güç */
    ic = `<div class="k9-gl">${L.map(sat).join('')}</div>`;
  }
  return `${bas}<div class="k9-ls">${ic}</div>`;
}
const siralaSec = () => `<label class="k9-sir"><span>Sırala</span><select data-k9-sirala>${Object.entries(SUTUN).map(([a, [ad]]) => `<option value="${a}"${ui.sirala[0] === a ? ' selected' : ''}>${ad}</option>`).join('')}</select></label>`;
const dipnot = xi => { const ters = xi.some(s => s.p && s.k < 1), tah = kadro().some(p => p.reytingTahmini || p.yasTahmini); return `${ters ? `<span><i class="k9-u k9-u-k">${SIM.uyari}</i>Yeri değil: kendi mevkisinde oynamıyor, gücü düşer</span>` : ''}${tah ? '<span><span class="s1-yak"><i aria-hidden="true">≈</i></span> tahmini (açık veride yok)</span>' : ''}${bilgiK() === 'deger' ? '<span>Değer avro (€) · mn: milyon</span>' : ''}`; };
/* güç sayısı [data-guc] içinde yalnız sayıdır (sayarak gelir); ≈ onun önünde ayrı durur */
const bantIc = xi => { const g = tr1(guc(xi, anlikHam)), t = xiTah(xi); return `<b>${esc(S.takt.diz)}</b><span class="k9-bo">· ${kadro().length} oyuncu</span><span>·</span><button type="button" class="k9-gucb" data-e="gucdok" aria-label="İlk 11 gücü ${t ? 'yaklaşık ' : ''}${g}: nereden geldiğini gör">ilk 11 gücü <b>${t ? YAK : ''}<span data-guc>${g}</span></b>${SIM.ok}</button>`; };
export function kadroOda() {
  const xi = bizXI(), kip = ui.kadroKip === 'liste' ? 'liste' : 'saha', bk = bilgiK();
  return `<div class="oda oda-kadro" data-kip="${kip}"><header class="k9-bas"><div class="s1-bant"><h1>Kadro</h1><p id="k9-bant">${bantIc(xi)}</p></div>
    <div class="k9-arac"><div class="s1-sekmeler k9-kip" role="group" aria-label="Görünüm">${[['saha', 'Diziliş'], ['liste', 'Liste']].map(([k, a]) => `<button type="button" class="s1-sekme" data-e="kadrokip:${k}" aria-pressed="${kip === k}">${a}</button>`).join('')}</div>
      <button type="button" class="s1-dugme ikincil kucuk k9-eniyi" data-e="eniyi" title="Bu haftaki güce ve mevkiye göre en iyi 11’i kur">${IK.sihir}<span>En iyi 11</span></button><button type="button" class="s1-dugme ikincil kucuk k9-geri" data-e="geriAl" title="Son değişikliği geri al" aria-label="Son değişikliği geri al"${geriVar() ? '' : ' hidden'}>${IK.geri}<span>Geri al</span></button></div></header>
    <div class="k9-izgara"><section class="s1-panel k9-saha-p" aria-labelledby="k9-h1"><div class="s1-panel-bas"><h2 id="k9-h1">İlk 11</h2><span class="k9-ipucu">${SIM.dokun}Oyuncuya dokun<span class="k9-ip-ek">, sonra yerine geçecek olana</span></span></div>
      <div class="k9-sk"><div class="k9-saha" id="k9-saha" role="group" aria-label="İlk 11, ${esc(S.takt.diz)} dizilişi">${sahaIc(xi)}</div>
        <div class="k9-bk"><span class="k9-bh" id="k9-bh">Sahada görünen</span><div class="k9-bilgi" role="group" aria-labelledby="k9-bh">${Object.entries(BILGI).map(([k, q]) => `<button type="button" class="s1-sekme" data-e="bilgi:${k}" aria-pressed="${bk === k}">${q.ad}</button>`).join('')}</div><p class="k9-ort" id="k9-ort">${ortalama(xi)}</p></div></div>
      <div class="k9-alt"><p class="s1-dipnot k9-dip" id="k9-dip">${dipnot(xi)}</p><div class="k9-sec" id="k9-sec" aria-live="polite"></div></div>
      <div class="k9-yd" id="k9-yd">${yedekIc(xi)}</div></section>
    <section class="s1-panel k9-liste-p" aria-labelledby="k9-h2"><div class="s1-panel-bas"><h2 id="k9-h2">Oyuncular</h2><span class="k9-ipucu k9-ip2">Kart için satıra dokun</span>${siralaSec()}</div><div class="k9-kl" id="k9-kl">${liste()}</div></section></div></div>`;
}
E.sonra = E.sonra || {};
E.sonra.kadro = () => adCoz($('#k9-saha'));
const isaretle = () => { const s = ui.secili; $$('.k9-oy.secili').forEach(x => x.classList.remove('secili')); if (!s) return; $$('.oda-kadro .k9-oy').filter(x => x.dataset.id === s.id).forEach(x => x.classList.add('secili')); farklar(s); };
function listeYenile() { const o = $('#k9-kl'); if (!o) return; const y = $('.k9-ls', o)?.scrollTop || 0; o.innerHTML = liste(); const l = $('.k9-ls', o); if (l) l.scrollTop = y; const sl = $('[data-k9-sirala]'); if (sl) sl.value = ui.sirala[0]; if (ui.secili) isaretle(); }
const altYenile = xi => { const d = $('#k9-dip'); if (d) d.innerHTML = dipnot(xi); const o = $('#k9-ort'); if (o) o.innerHTML = ortalama(xi); };
EY.bilgi = k => {
  if (!BILGI[k]) return; ui.bilgi = k; $$('.k9-bilgi button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'bilgi:' + k)); const xi = bizXI(); tik(700);
  $$('.oda-kadro .k9-j[data-id]').forEach(el => { const p = OYUNCU.get(el.dataset.id), i = el.dataset.slot, [v, c, vt] = bilgiYaz(p, i === undefined ? null : xi[+i]), b = $('.k9-g', el); if (!b) return; b.innerHTML = v; b.className = 'k9-g ' + c; el.setAttribute('aria-label', jetonAd(p, i === undefined ? null : xi[+i], vt, false)); canlandir(b, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); });
  altYenile(xi); adCoz($('#k9-saha'));
};
/* takım gücü nereden geliyor: satırların toplamı ekrandaki güce eşittir */
export function gucDokumu(xi = bizXI()) {
  const D = xi.filter(s => s.p).map(s => ({ ...dokum(s.p), s })), o = f => D.reduce((t, d) => t + f(d), 0) / 11, y1 = v => Math.round(v * 10) / 10, top = y1(guc(xi, anlikHam));
  const sat = [['Taban reyting', y1(o(d => d.taban))], ['Form', y1(o(d => d.form))], ['Moral', y1(o(d => d.moral))], ['Kondisyon', y1(o(d => d.kond))], ...(D.some(d => Math.abs(d.kes || 0) > .001) ? [['Keskinlik', y1(o(d => d.kes))]] : []), ...(D.some(d => Math.abs(d.ek || 0) > .001) ? [['Prim ve maç tavrı', y1(o(d => d.ek))]] : []), ['Mevki dışı oynayan', y1(o(d => d.anlik * (d.s.k - 1)))]];
  const yv = y1(top - sat.reduce((t, x) => t + x[1], 0)); if (yv) sat.push(['Yuvarlama', yv]);
  return { sat, top, tah: xiTah(xi), kisi: D.map(d => ({ p: d.s.p, slot: d.s.slot, once: d.taban, simdi: gosterGuc(d.s.p, d.s), d })).filter(x => x.simdi < x.once).sort((a, b) => (a.simdi - a.once) - (b.simdi - b.once)) }; /* simdi: sahadaki rozetle aynı sayı (yuvanın kendi katsayısı) */
}
EY.gucdok = () => {
  const { sat, top, tah, kisi } = gucDokumu(), z = tah ? YAK : '', neden = x => (x.d.s.k < 1 ? `kendi yeri ${kucuk(MEVKI_AD[x.p.mevki])}` : [['form', 'formu düşük'], ['moral', 'morali düşük'], ['kond', 'yorgun']].sort((a, b) => x.d[a[0]] - x.d[b[0]])[0][1]);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Takım gücü</h2></div><div class="sy-ic"><dl class="gd">${sat.map(([a, v], i) => `<div><dt>${a}</dt><dd class="${!i ? '' : v > 0 ? 'iyi' : v < 0 ? 'kotu' : ''}">${i ? isaret(v) : z + tr1(v)}</dd></div>`).join('')}<div class="top"><dt>İlk 11 gücü</dt><dd>${z}${tr1(top)}</dd></div></dl>${tah ? '<p class="dip"><span class="s1-yak"><i aria-hidden="true">≈</i></span> ilk 11’de gücü tahmini oyuncu var (açık veride yok): taban ve toplam yaklaşık.</p>' : ''}
    ${kisi.length ? `<h3>Gücü düşenler</h3><div class="oy-l">${kisi.slice(0, 5).map(x => `<button data-e="oyuncu:${x.p.id}">${foto(x.p)}<span><b>${esc(x.p.ad)}</b><small>${MEVKI_AD[x.slot]} · ${neden(x)}</small></span><strong class="kotu">${gucYaz(x.p, x.once)} → ${gucYaz(x.p, x.simdi)}</strong></button>`).join('')}</div>` : '<p class="dip">Bu hafta tabanının altında oynayan yok.</p>'}</div>`, 'kisa');
};
EY.kadrokip = k => { ui.kadroKip = k === 'liste' ? 'liste' : 'saha'; const o = $('.oda-kadro'); if (!o) return; secimBirak(); o.dataset.kip = ui.kadroKip; $$('.k9-kip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'kadrokip:' + ui.kadroKip)); adCoz($('#k9-saha')); canlandir($(ui.kadroKip === 'saha' ? '.k9-saha-p' : '.k9-liste-p'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]); tik(560); };
EY.sirala = k => { if (!SUTUN[k]) return; ui.sirala = [k, ui.sirala[0] === k ? -ui.sirala[1] : YON1(k)]; listeYenile(); tik(620); };
document.addEventListener('change', e => { if (!e.target.matches?.('[data-k9-sirala]')) return; const k = e.target.value; if (!SUTUN[k]) return; ui.sirala = [k, YON1(k)]; listeYenile(); tik(620); });
EY.kadrosirala = k => { ui.kadroKip = 'liste'; ui.sirala = [k, k === 'sakat' ? -1 : YON1(k)]; E.odaAc('kadro', ui.oda === 'kadro'); };
EY.eniyi = () => { if (canliMi()) return; geriKoy(); S.elle = null; kaydet(); secimBirak(); yenile(); bildir('En iyi 11 kuruldu', 'Bu haftaki güce ve mevkiye göre.'); };
export function canliMi() { if (S.asama !== 'canli') return false; bildir('Maç sürüyor', 'Kadro ve taktik maç bitince değişir.'); return true; }

/* ---------- seç → kimle değişeceğini gör → dokun. Kazanç, bırakmadan önce görünür ---------- */
function farklar(sc) { /* seçili oyuncuya göre öbürlerinde "o değişiklik ne kazandırır" (motorun saydığı güçle). Kazanç, güç rozetinin (sahada) ya da güç sütununun (listede) yerinde görünür: k9-fk sınıfı o sırada gücü gizler, ad ve numaraya binmez */
  /* 22 Ara akşam (Opus, YÜKSEK doğrulayıcısının gerilemesi): kazanç OYUNCU düzeyinde bir sayıdır ve rozetin yerinde görünür → ekrandaki rozetlerin farkı (yerdeGos, tek yuvarlama). Ham fark rozetle ±1 tutmuyordu (0h Harwood-Bellis→Zulfic: kazanç −35, rozet 84→50). Takım düzeyi ayrı: bant ve bildirim 'İlk 11 gücü' der (ayniGuc, 1 ondalık).
     ESKİ YORUM: kazanç yuvarlanmış iki sayının farkı değil, motorun ham farkıdır (yerdeHam). Değişince ekranda yazan ilk 11 gücü (g0 + ham fark / 11, guc() gibi)
     değişmiyorsa "=" (bildirim de "güç aynı" der, ayniGuc); değişiyorsa ham farkın yuvarlanmışı, en az 1. Eskiden "−1" görünüp bildirim "güç aynı" diyebiliyordu (kayit-5h Shoukat Ali, kayit-4h Yusoff tersi) */
  const xi = bizXI(), P = sc && OYUNCU.get(sc.id), g0 = guc(xi, anlikHam);
  $$('.oda-kadro .k9-oy').forEach(el => { const f = $('.k9-fark', el); if (!f) return; let d = null; const id = el.dataset.id, sl = el.dataset.slot;
    if (P && id !== sc.id) {
      if (sc.slot !== undefined && sl === undefined && !durum(OYUNCU.get(id)).sakat) d = yerdeGos(OYUNCU.get(id), sc.slot, xi) - yerdeGos(P, sc.slot, xi);
      if (sc.slot === undefined && sl !== undefined) d = yerdeGos(P, +sl, xi) - (xi[+sl].p ? yerdeGos(xi[+sl].p, +sl, xi) : 0);
      if (sc.slot !== undefined && sl !== undefined && xi[+sl].p) d = yerdeGos(P, +sl, xi) + yerdeGos(xi[+sl].p, sc.slot, xi) - yerdeGos(P, sc.slot, xi) - yerdeGos(xi[+sl].p, +sl, xi);
    }
    const n = d === null ? 0 : d; /* rozet farkı: tam sayı, ekranda yazan sayıların farkı */
    f.textContent = d === null ? '' : n > 0 ? '+' + n : n < 0 ? '−' + -n : '='; f.className = 'k9-fark ' + (d === null ? '' : n > 0 ? 'iyi' : n < 0 ? 'kotu' : 'esit'); el.classList.toggle('k9-fk', d !== null); });
}
function sec(el) {
  const p = OYUNCU.get(el.dataset.id); if (!p) return; const sl = el.dataset.slot === undefined ? undefined : +el.dataset.slot, xi = bizXI(), d = durum(p);
  ui.secili = { id: p.id, slot: sl }; isaretle(); $('.oda-kadro')?.classList.add('seciyor'); tik(820); titre(8);
  const r = sl === undefined ? anlik(p) : yerde(p, sl, xi), b = $('#k9-sec');
  if (b) { b.innerHTML = `<div class="k9-sb"><span class="k9-y">${foto(p, 'k9-yf')}</span><span class="k9-sb-m"><b lang="${dil(p)}">${esc(kisaAd(p.ad))} <em>${gucYaz(p, r)}</em></b><small>${d.sakat ? esc(yokUzun(d)) : sl === undefined ? 'Sahada yerine geçeceği oyuncuya dokun' : 'Yerine geçecek oyuncuya dokun'}</small></span><button type="button" class="s1-dugme ikincil kucuk" data-e="oyuncu:${esc(p.id)}">Oyuncu kartı</button><button type="button" class="s1-dugme ikincil kucuk k9-x" data-e="secbirak" aria-label="Seçimi bırak">${IK.kapat}</button></div>`; canlandir($('.k9-sb', b), [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 }); }
  /* 22 Ara telefon avı B1: telefonda seçim kartı ekranın altına yapışık. (1) Sayfa sonuna kart boyu kadar pay: son yedek satırı kartın üstüne kaydırılabilsin.
     (2) 'Oyuncuya dokun' ipucu aynı yerde ve kartın üstünde duruyordu; oyuncuya dokunuldu, ipucu yerine geldi, kapanır */
  $('#ipucu')?.remove(); const oda = $('.oda-kadro'); if (oda && b) oda.style.setProperty('--k9-sec-h', `${Math.ceil(b.getBoundingClientRect().height) + 16}px`);
}
/* GERİ AL (16 Ara; tarama #3, ARASTIRMA: dizilişi değiştirmek geri alınabilir olsun, süre baskısı yok). Yer değişikliği, en iyi 11 ve diziliş
   değişikliğinden ÖNCEKİ hal saklanır; en çok 20 adım, yalnız aynı hafta ve hazırlıkta. Oyuncu o arada sakatlandıysa motor zaten oynatmaz (motor.js sakat süzgeci). */
/* 22 Ara akşam (Opus): maç bittikten sonra ('bitti') da diziliş değişebiliyor ve Geri al düğmesi görünüyordu, ama basınca hiçbir şey olmuyordu (kayit-son 9/24). Aynı hafta içinde 'bitti' de geri alınır */
const geriY = [], geriVar = () => geriY.length > 0 && geriY[geriY.length - 1].hafta === S.hafta && (S.asama === 'hazirlik' || S.asama === 'bitti');
const geriKoy = () => { geriY.push({ hafta: S.hafta, diz: S.takt.diz, elle: S.elle ? JSON.parse(JSON.stringify(S.elle)) : null }); if (geriY.length > 20) geriY.shift(); const b = $('.k9-geri'); if (b) b.hidden = false; };
const gYaz = (xi, g) => (xiTah(xi) ? '≈' : '') + tr1(g); /* bildirimde ilk 11 gücü (tahmini oyuncu varsa ≈) */
EY.geriAl = () => { if (!geriVar()) return; const x0 = bizXI(), g0 = guc(x0, anlikHam), g = geriY.pop(); S.takt.diz = g.diz; S.elle = g.elle; kaydet(); secimBirak(); E.ciz(); titre(12); tik(520);
  const x1 = bizXI(), g1 = guc(x1, anlikHam); bildir('Geri alındı', ayniGuc(g0, g1) ? 'İlk 11 gücü aynı.' : `İlk 11 gücü ${gYaz(x0, g0)} → ${gYaz(x1, g1)}`); };
function secimBirak() { if (!ui.secili) return; ui.secili = null; isaretle(); $('.oda-kadro')?.classList.remove('seciyor'); farklar(null); const b = $('#k9-sec'); if (b) b.innerHTML = ''; }
E.secimBirak = secimBirak; EY.secbirak = secimBirak;
function takas(a, b, hayalet) { /* a, b: {id, slot} — en az biri sahada */
  if (canliMi()) return false; if (a.slot === undefined && b.slot === undefined) return false; if (a.id && a.id === b.id) return false;
  for (const x of [a, b]) if (x.slot === undefined && durum(OYUNCU.get(x.id)).sakat) { bildir(`${kisaAd(OYUNCU.get(x.id).ad)} oynayamaz`, `${yokUzun(durum(OYUNCU.get(x.id)))}.`); titre([20, 40, 20]); return false; }
  const cikan = a.slot === undefined ? b : b.slot === undefined ? a : null; if (cikan?.id && durum(OYUNCU.get(cikan.id)).soz) { bildir(`${kisaAd(OYUNCU.get(cikan.id).ad)} sahada kalıyor`, 'Bu maçta oynatacağına söz verdin.'); titre([20, 40, 20]); return false; }
  /* temel: ekranda görünen 11. Dokunulmayan sakatın yeri saklanır, iyileşince geri döner */
  const xi = bizXI(), g0 = guc(xi, anlikHam), ids = xi.map(q => (q.p ? q.p.id : null)), once = S.elle && S.elle.diz === S.takt.diz ? S.elle.ids : null;
  if (a.slot !== undefined && b.slot !== undefined) [ids[a.slot], ids[b.slot]] = [ids[b.slot], ids[a.slot]];
  else if (a.slot !== undefined) ids[a.slot] = b.id; else ids[b.slot] = a.id;
  const sakli = ids.map((id, i) => { const e = once?.[i]; return e && e !== id && i !== a.slot && i !== b.slot && !ids.includes(e) && durum(OYUNCU.get(e)).sakat ? e : id; });
  geriKoy(); S.elle = { diz: S.takt.diz, ids: sakli }; if (bizXI().some((q, i) => (q.p ? q.p.id : null) !== ids[i])) S.elle.ids = ids;
  kaydet(); secimBirak(); yenile(hayalet); titre([8, 30, 14]); tik(520);
  const x1 = bizXI(), g1 = guc(x1, anlikHam); bildir(ayniGuc(g0, g1) ? `Yer değişti; ilk 11 gücü aynı: ${gYaz(x1, g1)}` : `İlk 11 gücü ${gYaz(xi, g0)} → ${gYaz(x1, g1)}`); return true;
}
function yenile(hayalet) { /* jetonlar eski yerinden yenisine uçar */
  const kt = $('.oda-kadro'); if (!kt) return; const eski = new Map($$('.k9-j[data-id]', kt).filter(el => el.offsetParent).map(el => [el.dataset.id, el.getBoundingClientRect()]));
  if (hayalet) eski.set(hayalet.id, hayalet.r);
  const xi = bizXI(), g = guc(xi, anlikHam), sh = $('#k9-saha'), gk = $('[data-guc]', kt), g0 = gk ? parseFloat(gk.textContent.replace(',', '.')) : g;
  if (sh) sh.innerHTML = sahaIc(xi); const yd = $('#k9-yd'); if (yd) yd.innerHTML = yedekIc(xi); listeYenile(); altYenile(xi); adCoz(sh);
  const bt = $('#k9-bant'); if (bt) { bt.innerHTML = bantIc(xi); say($('[data-guc]', bt), g0, g, 500, v => tr1(v)); }
  $$('.k9-j[data-id]', kt).forEach(el => { if (!el.offsetParent) return; const r0 = eski.get(el.dataset.id), r1 = el.getBoundingClientRect(); if (!r0 || Math.hypot(r0.left - r1.left, r0.top - r1.top) < 2) return; const t = el.dataset.x !== undefined ? 'translate(-50%,-50%) ' : ''; canlandir(el, [{ transform: `${t}translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(1.12)`, zIndex: 500 }, { transform: `${t}translate(0,0) scale(1)`, zIndex: 500 }], { duration: 460, easing: ITIS, fill: 'none' }); });
  const gb = $('.k9-geri', kt); if (gb) gb.hidden = !geriVar();
}

/* dokunma ve sürükleme: sahadaki ve telefondaki yedek jetonları parmakla da sürüklenir; liste satırı yalnız fareyle (parmakta liste kayar) */
let tz = null, yut = 0;
const yap = el => ({ id: el.dataset.id, slot: el.dataset.slot === undefined ? undefined : +el.dataset.slot });
document.addEventListener('click', e => {
  const el = e.target.closest('.oda-kadro .k9-oy'); if (!el) { if (ui.secili && !e.target.closest('[data-e],.k9-sec')) secimBirak(); return; }
  if (performance.now() - yut < 300) return; const s = ui.secili, sat = el.classList.contains('k9-s');
  if (!s) { if (sat) { oyuncuAc(el.dataset.id); tik(700); } else if (el.dataset.id) sec(el); return; }
  if (s.id === el.dataset.id) { oyuncuAc(s.id); return; }
  const b = yap(el); if (s.slot === undefined && b.slot === undefined) { if (el.dataset.id) sec(el); return; }
  takas(s, b);
});
document.addEventListener('pointerdown', e => { const el = e.target.closest('.oda-kadro .k9-oy[data-id]'); if (!el || e.button || (tz && tz.h && tz.pid !== e.pointerId)) return; const sat = el.classList.contains('k9-s'); if (sat && e.pointerType !== 'mouse') return; tz = { el, x: e.clientX, y: e.clientY, pid: e.pointerId, yd: el.dataset.slot === undefined, lx: e.clientX }; });
function hedef(x, y) {
  const uy = o => o && o !== tz.el && o.offsetParent && o.dataset.id !== tz.el.dataset.id && !(tz.yd && o.dataset.slot === undefined);
  for (const o of document.elementsFromPoint(x, y)) { const h = o.closest?.('.oda-kadro .k9-oy'); if (uy(h)) return h; }
  let en = null, ed = 52; $$('.oda-kadro .k9-j').forEach(o => { if (!uy(o)) return; const r = o.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < ed) { ed = d; en = o; } }); return en;
}
window.addEventListener('pointermove', e => {
  if (!tz || e.pointerId !== tz.pid) return; const dx = e.clientX - tz.x, dy = e.clientY - tz.y;
  if (!tz.h) {
    if (Math.hypot(dx, dy) < 8) return; if (S.asama === 'canli') { tz = null; canliMi(); return; }
    const y = $('.k9-y', tz.el), r = (y || tz.el).getBoundingClientRect(), p = OYUNCU.get(tz.el.dataset.id); sec(tz.el); tz.r = r; tz.x0 = r.left; tz.y0 = r.top;
    tz.h = document.createElement('div'); tz.h.className = 'k9-hayalet'; tz.h.setAttribute('aria-hidden', 'true'); tz.h.innerHTML = `<span class="k9-y">${foto(p, 'k9-yf')}</span><span class="k9-ad">${esc(soyad(p.ad))}</span>`; tz.h.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(tz.h); tz.el.classList.add('kalkti'); titre(10);
  }
  const egim = Math.max(-14, Math.min(14, (e.clientX - tz.lx) * 1.4)); tz.lx += (e.clientX - tz.lx) * .35; tz.h.style.transform = `translate(${dx}px,${dy - 14}px) rotate(${egim}deg) scale(1.16)`;
  const h = hedef(e.clientX, e.clientY - 14); if (h !== tz.hd) { tz.hd?.classList.remove('hedef'); h?.classList.add('hedef'); if (h) titre(6); tz.hd = h; }
});
function tzBit(e, iptal) {
  if (!tz || e.pointerId !== tz.pid) return; const t = tz; tz = null; if (!t.h) return; yut = performance.now(); const r = t.h.getBoundingClientRect(); t.hd?.classList.remove('hedef'); t.el.classList.remove('kalkti'); t.h.remove(); const b = t.hd && !iptal ? yap(t.hd) : null, id = t.el.dataset.id;
  if (b && takas(yap(t.el), b, { id, r })) return; secimBirak(); if (t.el.classList.contains('k9-s') || !t.el.isConnected) return; const r1 = $('.k9-y', t.el).getBoundingClientRect(), on = t.el.dataset.x !== undefined ? 'translate(-50%,-50%) ' : ''; canlandir(t.el, [{ transform: `${on}translate(${r.left - r1.left}px,${r.top - r1.top}px)` }, { transform: `${on}translate(0,0)` }], { duration: 340, easing: ITIS, fill: 'none' });
}
window.addEventListener('pointerup', e => tzBit(e)); window.addEventListener('pointercancel', e => tzBit(e, true));

/* ---------- OYUNCU DOSYASI ---------- */
let sira = [], no = 0;
/* (22 Ara) şablon özellik çubukları ve onların "ligdeki ortalama" çizgisi (ligOrt, HATAD) kaldırıldı: yerini "Gerçek dünyada" aldı (aşağıda gdIc). Eski hali: _eski/kadro.js.gercek-oncesi */
/* piyasa değeri: basamaklı çizgi, her basamak bir güncelleme; en yüksek değer işaretli */
const NEDEN_D = { bas: () => 'sezon başı', puan: (x, ust) => `maç puanı ${tr2(x.sayi)}, ${ust ? 'gücünden beklenenin üstünde' : 'gücünden beklenenin altında'}`, sure: x => (x.sayi ? `yalnız ${x.sayi} maç oynadı` : 'hiç oynamadı'), yas: x => `${x.sayi} yaşında`, sezon: x => `sezon sonu gelişimi, güç ${x.sayi}`, ayni: () => 'değişmedi', yuvarlama: () => 'küçük oynama' };
export function degerB(p) {
  if (!M.degerGecmisi) return ''; const g = M.degerGecmisi(p.id), L = g.length ? g : [{ h: 0, deger: p.deger, neden: 'bas' }], s = L.at(-1), o = L.at(-2), en = Math.max(...L.map(x => x.deger)), az_ = Math.min(...L.map(x => x.deger)), W = 320, H = 74, n = Math.max(1, L.length - 1), X = i => 8 + i * (W - 16) / n, Y = v => (en === az_ ? H / 2 : 12 + (en - v) * (H - 26) / (en - az_)), ti = L.findIndex(x => x.deger === en);
  const yol = L.map((x, i) => (i ? `H${X(i).toFixed(1)}V${Y(x.deger).toFixed(1)}` : `M${X(0)} ${Y(x.deger).toFixed(1)}`)).join(''), sonraki = M.degerHaftalari().find(h => h >= S.hafta);
  const tah = !!p.reytingTahmini, dz = v => yak(deger(v), tah, 'değer'); /* gücü tahmini oyuncunun değeri de tahmin: ≈ (pazar.js ile aynı) */
  return `<h3>Piyasa değeri</h3><div class="dgr"><div><b>${dz(p.deger)}</b>${o && o.deger !== s.deger ? `<em class="${s.deger > o.deger ? 'iyi' : 'kotu'}">${s.deger > o.deger ? '+' : '−'}%${Math.max(1, Math.round(Math.abs(s.deger / o.deger - 1) * 100))}</em>` : ''}<small>${g.length ? `${s.h}. hafta: ${NEDEN_D[s.neden](s, o && s.deger > o.deger)}` : `ilk güncelleme ${sonraki || S.hafta}. haftadan sonra`}</small></div>${g.length > 1 ? `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Değer geçmişi, en yüksek ${tah ? 'yaklaşık ' : ''}${deger(en)}"><path d="${yol}"/>${L.map((x, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(x.deger).toFixed(1)}" r="${i === ti ? 4.5 : 3}" class="${i === ti ? 'tepe' : ''}"/>`).join('')}</svg><p>En yüksek ${dz(en)}, ${L[ti].h ? `${L[ti].h}. hafta` : 'sezon başı'}</p>` : ''}</div>`;
}
/* GERÇEK KARİYER (yalnız yerel: gercek/oyuncu-ek.json, arac/oyuncu_ek.py): boy, ayak, kayıtlı resmi maçlar, milli, oyun tarzı rozetleri.
   Rozet eşikleri uydurma değil: aynı mevki grubundaki oyuncuların dağılımından yüzdelik */
let EKV = null; const ekYukle = () => EKV || (EKV = fetch('gercek/oyuncu-ek.json').then(r => (r.ok ? r.json() : null)).catch(() => null));
const AYAK = ['Sağ ayak', 'Sol ayak', 'İki ayak'], bin = n => Number(n).toLocaleString('tr-TR');
function gercekHtml(D, p, bkVar) { /* bkVar: boy ve ayak "Gerçek dünyada" bölümünde yazıyor; burada ikinci kez yazılmaz */
  const x = D?.o?.[p.id]; if (!x) return ''; const [boy, ay, mac, gol, as, dk, sa, kr, y1, y2, um, ug, ey, rz, grp] = x, sat = [];
  if (!bkVar && (boy || ay >= 0)) sat.push(['Boy, ayak', [boy ? `${boy} cm` : '', AYAK[ay] || ''].filter(Boolean).join(' · ')]);
  if (mac) sat.push([`Kayıtlı maçlar ${y1 === y2 ? y1 : `${y1}–${y2}`}`, `${bin(mac)} maç · ${bin(gol)} gol · ${bin(as)} asist`]);
  if (gol && dk) sat.push(['Gol sıklığı', `${bin(Math.round(dk / gol))} dakikada bir`]);
  if (mac) sat.push(['Kart', `${bin(sa)} sarı · ${bin(kr)} kırmızı`]);
  if (um) sat.push(['Milli takım', `${bin(um)} maç · ${bin(ug)} gol`]);
  if (ey) sat.push(['En yüksek değeri', ey >= 1000 ? `${(ey / 1000).toLocaleString('tr-TR', { maximumFractionDigits: ey >= 1e4 ? 0 : 1 })} milyon €` : `${bin(ey)} bin €`]); /* ey: bin euro */
  return `<h3>Gerçek kariyer</h3>${rz.length ? `<div class="rzl">${rz.map(r => `<div><b>${D.rozet[r][0]}</b><small>${D.rozet[r][1].replace('{g}', D.grup[grp] || 'oyuncular')}.</small></div>`).join('')}</div>` : ''}<dl class="kunye">${sat.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="dip">${D.kaynak}. Kayıtlı maçlar: 14 Avrupa liginin lig, kupa ve Avrupa kupası maçları ile Dünya ve Afrika kupaları; başka liglerdeki yılları sayılmaz. Milli takım satırı ayrı künyeden.</p>`;
}
/* GERÇEK DÜNYADA (22 Ara, kullanıcı kararı): şablon özellik çubukları (Hız, Hücum, Orta saha, Savunma, Kalecilik: mevkiye göre kalıp, gerçek veriden değil) kartta artık yok.
   Yerine bir dönemin ölçülmüş sayıları: dakika, maç, gol, asist, kart (90 dakikaya), boy, ayak. Veri yalnız yerel: gercek-s1/veri/oyuncu-gercek.json (arac-s1/gercek_istatistik.py).
   Çubuk = aynı mevki grubunda o dönemde en az eşik (900) dakika oynayanlar içindeki yüzdelik sıra (dosyada hazır, orta sıra yöntemi); yanında ham değer.
   Eşiğin altında, kalecide ve mevkisi bilinmeyende çubuk yok. Kartta sıra ters çevrilir (dosyada yüksek = çok kart). Dosyada olmayan sayı yazılmaz.
   Dosya ilk kart açılışında bir kez yüklenir; yüklenene kadar yer tutucu, gelince yalnız bu bölüm dolar (kart yeniden çizilmez, kaydırma yerinde kalır) */
let GD = null, gdS = null;
function gdHazirla(v) {
  const i = {}; v.meta.alanlar.forEach((a, k) => { i[a] = k; }); const n = { DF: 0, OS: 0, FV: 0 };
  for (const k in v.o) { const x = v.o[k]; if (x[i.pGol90] != null && x[i.grup] in n) n[x[i.grup]]++; }
  return { m: v.meta, o: v.o, i, n };
}
const gdYukle = () => gdS || (gdS = fetch('gercek-s1/veri/oyuncu-gercek.json').then(r => { if (!r.ok) throw new Error(`oyuncu-gercek.json ${r.status}`); return r.json(); }).then(v => (GD = gdHazirla(v))).catch(e => { gdS = null; throw e; }));
const GD_GRUP = { DF: 'savunmacı', OS: 'orta saha oyuncusu', FV: 'hücumcu' }, GD_AYAK = { right: 'Sağ', left: 'Sol', both: 'İki ayak' };
const gdBoy = b => (b >= 150 && b <= 215 ? b : null); /* kaynakta 13 kayıt 17-19 cm (bozuk): bilinmiyor sayılır (oyuncu_ek.py ile aynı kural) */
const v2 = v => v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const GD_BAS = '<h3>Gerçek dünyada</h3>', GD_KAYNAK = 'Kaynak: Transfermarkt açık veri.';
/* boy ya da ayak bu bölümde yazıyor mu (Gerçek kariyer aynı satırı ikinci kez yazmasın) */
const gdBoyAyak = p => { const x = GD?.o[p.id], i = GD?.i; return !!(x && x[i.dk] > 0 && (gdBoy(x[i.boy]) || GD_AYAK[x[i.ayak]])); };
function gdIc(p) {
  const { m, o, i, n } = GD, x = o[p.id], bas = `<h3>Gerçek dünyada <small>${esc(m.pencereAd)}</small></h3>`;
  if (!x) return ''; /* 22 Ara akşam (karışıklık): veri yoksa bölüm yok; kartın dipnotu kaynağı zaten söylüyor (eski: "Gerçek veri yok" kutusu) */
  const dk = x[i.dk], mac = x[i.mac];
  if (!(dk > 0)) return '';
  const g = x[i.grup], kl = g === 'KL' || (g == null && HAT[p.mevki] === 'KL'), boy = gdBoy(x[i.boy]), ay = GD_AYAK[x[i.ayak]];
  const ky = [boy && ['Boy', `${boy} cm`], ay && ['Ayak', ay]].filter(Boolean), kn = ky.length ? `<dl class="k9-gd-k">${ky.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '';
  const oz = L => `<div class="k9-gd-oz${L.length < 6 ? ' k9-gd-kl' : ''}">${L.map(([v, a]) => `<div><b>${bin(v)}</b><small>${a}</small></div>`).join('')}</div>`;
  if (kl) return `${bas}${oz([[dk, 'dakika'], [mac, 'maç']])}${kn}<p class="dip">Kalecide kurtarış ve yenilen gol verisi yok; kıyas yapılmadı. ${GD_KAYNAK}</p>`;
  const gol = x[i.gol], as = x[i.ast], sa = x[i.sari], kr = x[i.kirmizi], pk = x[i.pKart90];
  const R = [['Gol', gol * 90 / dk, x[i.pGol90]], ['Asist', as * 90 / dk, x[i.pAst90]], ['Gol + asist', (gol + as) * 90 / dk, x[i.pGa90]], ['Kart', (sa + kr) * 90 / dk, pk == null ? null : 100 - pk]];
  const yz = R.every(r => Number.isFinite(r[2])), es = bin(m.esikDakika);
  /* satır: ad · çubuk (yüzdelik sıra) · "değer · %sıra". Çubuğun adı (aria-label) değeri ve sırayı söyler; görünen ad ve sayı ekran okuyucuda ikinci kez okunmaz */
  const sat = ([a, v, y], k) => (yz
    ? `<div style="--i:${k}"><span aria-hidden="true">${a}</span><i role="img" aria-label="${a}, 90 dakikada ${v2(v)}. ${a === 'Kart' ? 'Az kartta yüzdelik sıra' : 'Yüzdelik sıra'} ${y}."><u style="width:${y}%"></u></i><b aria-hidden="true">${v2(v)}<small> · %${y}</small></b></div>`
    : `<div><span>${a}</span><b>${v2(v)}</b></div>`);
  const not = yz ? '' : `<p class="k9-gd-not">${dk < m.esikDakika ? `Az süre: ${es} dakikadan az oynadı, karşılaştırma yok.` : 'Mevki verisi yok, karşılaştırma yok.'}</p>`;
  const dip = yz ? `Sıra: en az ${es} dakika oynamış ${bin(n[g])} ${GD_GRUP[g]} içinde yüzdelik; 100 en yüksek, 50 orta (çizgi). Kartta sıra ters: 100 en az kart. ${GD_KAYNAK}` : GD_KAYNAK;
  const ust = `<p class="k9-gd-b"><span>90 dakikada</span>${yz ? '<span aria-hidden="true">değer · sıra</span>' : ''}</p>`;
  return `${bas}${oz([[dk, 'dakika'], [mac, 'maç'], [gol, 'gol'], [as, 'asist'], [sa, 'sarı kart'], [kr, 'kırmızı kart']])}${not}${ust}<div class="k9-gd-l${yz ? '' : ' k9-gd-az'}">${R.map(sat).join('')}</div>${kn}<p class="dip">${dip}</p>`;
}
/* yerinde doldur: bölümün üstü görünen alanın üstündeyse altındaki içerik ekranda kımıldamaz (tarayıcı kendisi düzelttiyse fark 0 çıkar, ikinci kez kaydırılmaz) */
function yerindeDoldur(el, html) {
  const sc = $('#sayfa'), ust = sc.getBoundingClientRect().top, r0 = el.getBoundingClientRect(), yukari = r0.top < ust - 1;
  el.innerHTML = html; el.removeAttribute('aria-busy');
  if (yukari) { const d = el.getBoundingClientRect().bottom - r0.bottom; if (Math.abs(d) > .5) sc.scrollTop += d; }
}
const gdBul = id => [...document.querySelectorAll('#sayfa .k9-gd')].find(e => e.dataset.gd === id);
const gdDoldur = (id, hata) => { const el = gdBul(id), p = OYUNCU.get(id); if (el && p) yerindeDoldur(el, hata ? `${GD_BAS}<p class="dip">Gerçek veri dosyası açılamadı. Kart yeniden açılınca bir daha denenir.</p>` : gdIc(p)); };
export function oyuncuAc(id, y = 0) {
  const p = OYUNCU.get(id); if (!p) return; const biz = p.ki === S.biz;
  if (!y) { const xi = biz ? bizXI().filter(s => s.p).map(s => s.p.id) : []; sira = biz ? xi.concat(yedekler(bizXI()).map(q => q.id)) : K[p.ki].kadro.slice().sort((a, b) => b.reyting - a.reyting).map(q => q.id); no = Math.max(0, sira.indexOf(id)); }
  const d = biz ? durum(p) : null, D = biz ? dokum(p) : null, r = biz ? D.anlik : anlik(p), xs = biz ? bizXI().find(s => s.p && s.p.id === id) : null, k = karakter(p), et = kisilikEtiketleri(k);
  const ks =[['Hırs', k.hirs], ['Sadakat', k.sadakat], ['Profesyonellik', k.profesyonellik], ['Mizaç', k.mizac]];
  /* 22 Ara (çift yuvarlama): "Yeri değil" satırındaki yerdeki güç sahadaki rozetle aynı sayı (gosterGuc); ekran.js etkin() iki kez yuvarlıyordu */
  const drm = !biz ? '' : d.sakat ? `<p class="serh kotu"><b>${yokTur(d)}.</b> ${hastaMi(d) ? `${esc(d.hasta.ad[0].toLocaleUpperCase('tr-TR') + d.hasta.ad.slice(1))}. ` : ''}${d.sakat} ${d.ceza ? 'maç' : 'hafta'} oynayamaz.</p>` : d.hasta ? `<p class="serh"><b>Hasta.</b> ${esc(d.hasta.ad[0].toLocaleUpperCase('tr-TR') + d.hasta.ad.slice(1))}. ${d.hasta.dusus === 0 ? 'Oynayabilir; kondisyonu zaten en altta.' : 'Oynayabilir ama kondisyonu düştü.'}</p>` /* 22 Ara (YÜKSEK B4 kart kısmı): düşüş 0 (oyuncu tabanda) iken 'düştü' yanlıştı; gelen kutusuyla aynı söz */ : xs && xs.k < 1 ? `<p class="serh kotu"><b>Yeri değil.</b> ${MEVKI_AD[xs.slot]} oynuyor: ${gucYaz(p, D.anlik)} → ${gucYaz(p, gosterGuc(p, xs))}. Kendi yeri ${kucuk(MEVKI_AD[p.mevki])}.</p>` : '';
  const sh = d && !d.sakat && d.sozHal, sozY = !sh ? '' : sh.durum === 'suruyor' ? `<p class="serh"><b>İlk 11 sözün var.</b> ${sh.gereken} maçın ${sh.ilk} tanesi tamam, ${sh.kalanMac} maç kaldı.</p>` : sh.durum === 'tutuldu' ? '<p class="serh iyi"><b>Sözünü tuttun.</b></p>' : sh.cezaAktif ? `<p class="serh kotu"><b>Sözünü tutmadın.</b> Onun ve takımın morali düşük, ${sh.cezaKalan} maç daha sürer.</p>` : '';
  /* SÖZLEŞME (22 Ara, js/sozlesme.js): bitiş yılı her zaman; son iki sezonda uzatma seçenekleri (maaş ekonomi kapısından) */
  const sz = biz && M.sozlesme ? M.sozlesme(p) : null, ist = sz && sz.kalan <= 1 ? M.uzatmaIstegi(p) : null;
  const sozK = !sz ? '' : `<div class="szl"><p class="serh${sz.kalan <= 0 ? ' kotu' : sz.kalan === 1 ? ' sz-uyar' : ' sz-notr'}"><b>Sözleşme ${sz.bitisYazi}.</b> ${sz.kalan <= 0 ? 'Bu son sezonu: uzatmazsan sezon sonunda ayrılır.' : sz.kalan === 1 ? 'Gelecek sezon son sezonu.' : ''}</p>${!ist ? '' : ist.olur ? `<div class="szl-u">${ist.secenek.map(x => `<button class="hap ince" data-e="szuzat:${p.id}:${x.sure}"><b>${x.sure} sezon uzat</b><small>${M.maasYaz(x.maas)} / hafta</small></button>`).join('')}</div>` : `<p class="dip">${esc(ist.sebep)}</p>`}</div>`;
  /* OYUNCU TARZI (22 Ara, js/oyuncu-tarzi.js): yalnız kayıtlı gerçek veriden; sahada başka yerdeyse sönük (PES kuralı) */
  const tz = M.tarz ? M.tarz(p, xs ? xs.slot : null) : null;
  const tarzK = tz ? `<p class="serh tarz${tz.etkin ? '' : ' sonuk'}"><b>${esc(tz.ad)}.</b> ${esc(tz.kisa)}${tz.etkin ? '' : ` Bu yerde (${kucuk(MEVKI_AD[xs.slot])}) tarzı sönük.`} <small>Kayıtlı maç verisine göre.</small></p>` : '';
  /* GÜÇ NEDENİ: taban + paylar = bu haftaki ham güç. Paylar tek tek 0,1’e yuvarlanır; toplamları ham güçten şaşarsa farkı "yuvarlama" payı gösterir (güç dökümündeki gibi), kullanıcı toplayınca tutar */
  const PAY = !biz ? [] : [['form', D.form, `form ${formYaz(d.form)}`], ['moral', D.moral, `moral ${Math.round(d.moral)}`], ['kond', D.kond, `kondisyon %${Math.round(d.kond)}`], ...(Math.abs(D.kes || 0) > .049 ? [['kes', D.kes, `keskinlik %${Math.round(d.kes)}`]] : []), ...(Math.abs(D.ek || 0) > .001 ? [['ek', D.ek, 'prim, tavır']] : [])];
  /* 22 Ara akşam (Opus, kullanıcı: "karışıklığı gider"): kartta yalnız güce ETKİ eden paylar yazar; taban ve bu haftaki güç kartın başında zaten büyük yazıyor, "yuvarlama" payı oyuncuya gösterilmez. Her pay kendi değerinin 0,1’e yuvarlanmışıdır; sıfır pay yazılmaz */
  const no_ = numara(p), kit = { ad: soyad(p.ad), dil: dil(p), no: no_ || '', kl: klMi(p), w: 440 };
  /* büyük güç: sayı sayarak gelir (#dosR yalnız sayıyı taşır); tahmini güçte ≈ önünde durur */
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="dolap ${y > 0 ? 'd-ileri' : y < 0 ? 'd-geri' : ''}"><button class="d-cevir" data-e="cevir" aria-label="Formayı çevir"><span>${forma(p.ki, { ...kit, arka: 1 }, 'd-forma')}${forma(p.ki, { kl: klMi(p), w: 440 }, 'd-forma on')}</span></button><div class="d-yan d-r"><b>${p.reytingTahmini ? '<span class="s1-yak" title="Tahmini güç"><i aria-hidden="true">≈</i><span class="s1-gizli">yaklaşık </span></span>' : ''}<span id="dosR">${r}</span></b><small>${biz || M.KOPRU ? `taban ${gucYaz(p)}` : 'güç'}</small></div>${biz ? `<button class="d-no" data-e="numara:${p.id}">Numara ${no_}</button>` : ''}</div>
    <div class="dos-ad">${foto(p, 'dos-foto')}<div><h2 lang="${dil(p)}" style="--n:${Math.max(...p.ad.split(/[\s-]/).map(x => x.length))}">${esc(p.ad)}</h2><small>${MEVKI_AD[p.mevki]} · ${yasYaz(p)} yaş · ${esc(ulke(p.ulke))}${p.reytingTahmini ? (p.yasTahmini ? ' · yaş ve güç tahmini' : ' · güç tahmini') : ''}</small></div>${sira.length > 1 ? `<button class="gec" data-e="gec:-1" aria-label="Önceki oyuncu">${IK.sol}</button><button class="gec" data-e="gec:1" aria-label="Sonraki oyuncu">${IK.sag}</button>` : ''}</div>
    <div class="sy-ic">${tarzK}${drm}${sozY}${sozK}${(L => (L.length ? `<button class="gs karar dsy-t" data-e="gelen:${p.id}"><span class="gi">${IK.takas}</span><span class="gm"><b>${L.length > 1 ? `${L.length} kulüp istiyor` : 'Bir kulüp istiyor'}</b><small>Teklifi gör</small></span><em class="kr">Karar</em><i class="ok">${IK.sag}</i></button>` : ''))(biz && M.pazar ? M.pazar.gelen.liste().filter(x => x.Y.id === p.id) : [])}
      ${biz ? E.huzurSerh?.(p) || '' : ''}${biz ? `${(P => (P.length ? `<div class="k9-etki"><small class="k9-etki-b">Güce etkisi</small>${P.map(([, v, a]) => `<div><b class="${v > 0 ? 'iyi' : 'kotu'}">${isaret(v)}</b><small>${a}</small></div>`).join('')}</div>` : ''))(PAY.filter(x => Math.abs(x[1]) > .049))}
        ${(x => x && x.fark ? `<p class="dgs-p">Geçen maçtan beri <b class="${x.fark > 0 ? 'iyi' : 'kotu'}">${x.once} → ${x.simdi}</b>: ${x.pay.slice(0, 2).map(([a, v]) => `${a} ${isaret(v)}`).join(', ')}</p>` : '')(M.degisim?.(p))}
` : ''}
      <div class="k9-eylem">${biz ? (d.sakat ? '' : `<button class="hap genis" data-e="yerlestir:${p.id}">${xs ? 'Yerini değiştir' : 'Sahaya al'}</button>`) : M.pazar ? `<button class="hap genis" data-e="masa:${p.id}">Transfer masasını aç</button>` : ''}<button class="s1-dugme ikincil kucuk" data-e="kars:${p.id}">${IK.takas}<span>Karşılaştır</span></button></div>
      ${M.macPuanlari ? (L => L.length ? `<h3>Maç puanları <small>sezon ortalaması, ${L.length} maç</small></h3><div class="mp">${puanR(M.sezonPuani(id).ort, 2)}<span>${L.slice(-5).map(x => `<i title="${x.h}. hafta, ${esc(K[x.rk].ad)}">${puanR(x.v)}${arma(x.rk)}</i>`).join('')}</span></div>${biz && d.mac > L.length ? `<p class="dip k9-mpd">Bu sezon ${d.mac} maçta oynadı; ${d.mac - L.length} maçta puan almadı: çok kısa süre oynanan maça puan verilmez.</p>` : ''}` : '')(M.macPuanlari(id)) : ''}
      ${YAYIN ? '' : `<div class="k9-gd" data-gd="${esc(p.id)}"${GD ? '' : ' aria-busy="true"'}>${GD ? gdIc(p) : `${GD_BAS}<p class="dip k9-gd-bek">Gerçek veri yükleniyor…</p>`}</div>`}
      ${biz ? dosyaHarita(id) : ''}<h3>Kişilik</h3><div class="oz-l ks">${ks.map(([a, v], i) => `<div style="--i:${i + 4}"><span>${a}</span><i><u style="width:${v * 5}%"></u></i><b>${v}</b></div>`).join('')}</div>${kisilikNot(p)}${et.length ? `<p class="etk">${et.map(x => `<span class="${x.olumsuz ? 'kotu' : ''}">${x.ad}</span>`).join('')}</p>` : ''}<div class="gk-k" data-gk="${esc(p.id)}"></div>
      ${degerB(p)}<dl class="kunye">${M.degerGecmisi ? '' : `<div><dt>Piyasa değeri</dt><dd>${yak(deger(p.deger), !!p.reytingTahmini, 'değer')}</dd></div>`}${biz ? `<div><dt>Bu sezon</dt><dd>${d.mac} maç · ${d.gol} gol · ${d.asist} asist</dd></div>` : `<div><dt>Kulüp</dt><dd>${esc(K[p.ki].ad)}</dd></div>`}</dl>
      <p class="dip">${p.reytingTahmini ? `<span class="s1-yak"><i aria-hidden="true">≈</i></span> ${p.yasTahmini ? 'Bu oyuncu Transfermarkt açık verisinde yok ve doğum tarihi bilinmiyor: yaşı, gücü ve değeri kulübünün ve liginin düzeyinden tahmin.' : 'Bu oyuncu Transfermarkt açık verisinde yok: yaşı Wikidata kaydından, gücü ve değeri kulübünün ve liginin düzeyinden tahmin.'}` : M.degerGecmisi ? 'Sezon başı değeri Transfermarkt açık verisinden; sonrası oyunun tahmini.' : 'Değerler Transfermarkt açık verisinden;'} ${p.reytingTahmini || M.degerGecmisi ? 'Kişilik' : 'kişilik'} oyun içi karakterdir.</p></div>`, 'oyuncu');
  dosyaCiz(); if (biz && !y) say($('#dosR'), p.reyting, r, 620);
  if (YAYIN) return; /* 22 Ara: "Gerçek dünyada" ve gerçek kariyer (Transfermarkt türevi) yalnız yerel; yayında dosyalar istenmez */
  if (!GD) gdYukle().then(() => gdDoldur(p.id), () => gdDoldur(p.id, true));
  /* Gerçek kariyer iki dosyadan sonra dolar: boy ve ayak yukarıda yazıyorsa burada ikinci kez yazılmaz */
  Promise.all([ekYukle(), gdYukle().catch(() => null)]).then(([D]) => { const o = [...document.querySelectorAll('.gk-k')].find(e => e.dataset.gk === p.id); if (o && D) yerindeDoldur(o, gercekHtml(D, p, gdBoyAyak(p))); });
}
EY.cevir = (_, b) => { b.classList.toggle('dondu'); titre(6); };
EY.oyuncu = (id, _, e) => { e?.stopPropagation?.(); oyuncuAc(id); tik(700); };
E.oyuncuGec = y => { if (sira.length < 2) return; no = (no + y + sira.length) % sira.length; oyuncuAc(sira[no], y); titre(6); }; EY.gec = y => E.oyuncuGec(+y);
EY.szuzat = a => { const i = a.lastIndexOf(':'), id = a.slice(0, i), n = +a.slice(i + 1), p = OYUNCU.get(id); if (!p) return; const r = M.sozlesmeUzat(p, n); if (!r.tamam) { bildir('Uzatılamadı', r.sebep, true); return; } titre(12); bildir('Sözleşme uzadı', `${p.ad}: ${r.bitisYazi}, haftalık ${M.maasYaz(r.maas)}.`); EY.oyuncu(id); E.ciz?.(false); };
/* kartta "Sahaya al" / "Sahada yerini değiştir": Kadro açılır, oyuncu seçili gelir; sıradaki dokunuş yerini belirler */
const gorEl = id => { const L = $$('.oda-kadro .k9-oy').filter(x => x.dataset.id === id && x.offsetParent); return L.find(x => x.classList.contains('k9-j')) || L[0]; };
EY.yerlestir = id => { sayfaKapat(); ui.kadroKip = 'saha'; if (ui.oda !== 'kadro') E.odaAc('kadro'); else EY.kadrokip('saha'); requestAnimationFrame(() => { const el = gorEl(id); if (!el) return; el.scrollIntoView({ block: 'nearest', inline: 'center' }); ui.secili = null; sec(el); }); };

/* ---------- TAKTİK SAHASI (taktik.js odası bunu kullanır) ---------- */
const AYAR = { anlayis: ['Anlayış', ANLAYIS], pres: ['Pres', PRES], tempo: ['Tempo', TEMPO] };
let faz = 'top'; /* sahadaki blok gösterimi: top bizde / rakipte */
function blok() { if (M.KOPRU) return E.tkBlok(faz); /* ayarların sahadaki anlamı — gösterimdir; sayısal etkisi alttaki çarpanlardır */
  const t = S.takt, a = t.anlayis - 1, pr = t.pres - 1, hc = faz === 'top';
  return bizXI().map(s => { let y = s.y; if (s.slot !== 'KL') { y += hc ? -7 - a * 5 : 6 - a * 4 - pr * 5; if (!hc) y = 50 + (y - 50) * .86 + 5; } const x = hc ? 50 + (s.x - 50) * 1.04 : 50 + (s.x - 50) * .78; return { ...s, x, y: Math.max(7, Math.min(92, y)) }; });
}
export const TX = x => 5 + x * .9, TY = y => 4 + y * .92; /* tahtaya düz (tepeden) çizilir */
/* saha çizgileri (eski tebeşir dokusu kalktı: Seçenek 1 düz yayın grafiği). Ad korunur: taktik.js bu adla alır */
export const tebesir = CIZGI;
export function tahta() {
  const B_ = blok(), PL = E.tkPul?.();
  return (E.tkCizgi?.(faz, B_) || '') + B_.map((s, i) => { const x = TX(s.x), y = TY(s.y); return s.p ? jeton(s.p, { s, x, y, di: i, e: `oyuncu:${s.p.id}`, cls: `t9-j${PL ? ' ' + PL(s.p.id) : ''}`, rozet: false }) : bosJeton(s, i, x, y, 't9-j').replace('k9-oy ', '').replace(`data-slot="${i}"`, `data-i="${i}"`); }).join('') + '<i class="t9-pas" id="t9-pas" hidden></i>';
}
function etki() {
  if (M.KOPRU) return E.tkEtki();
  const c = carpanlar(S.takt), n = siradaki(), yz = v => { const d = Math.round((v - 1) * 100); return d > 0 ? `%${d} çok` : d < 0 ? `%${-d} az` : 'aynı'; };
  let m = ''; if (n) { const B = beklenen(n.ev, n.dep), a = n.ic ? B.lev : B.ldep, y = n.ic ? B.ldep : B.lev; m = `<div class="bek"><span>${esc(K[n.rakip].ad)} maçında beklenen</span><b>${tr1(a)}<i>–</i>${tr1(y)}</b><small>attığın · yediğin gol</small></div>`; }
  return `${m}<dl class="etk-l"><div><dt>Attığın gol</dt><dd class="${yon(c.hucum, 1.0001) === 'iyi' ? 'iyi' : c.hucum < .9999 ? 'kotu' : ''}">${yz(c.hucum)}</dd></div><div><dt>Yediğin gol</dt><dd class="${c.savunma < .9999 ? 'iyi' : c.savunma > 1.0001 ? 'kotu' : ''}">${yz(c.savunma)}</dd></div><div><dt>Maç başı kondisyon</dt><dd>−${Math.abs(c.kond)}</dd></div></dl><p class="dip">${c.gecYorgun > 1 ? `Yüksek pres yorar: 70. dakikadan sonra rakibin gol beklentisi %${Math.round((c.gecYorgun - 1) * 100)} artar. ` : ''}Dengeli ayara göre; maç motorunun kullandığı sayılardır.</p>`;
}
/* asıl motorun iki gerçek kararı: maç tavrı ve galibiyet primi. Motorda karşılığı olmayan ayar (pres, tempo) gösterilmez */
const yz1 = v => `%${String(Math.round(v * 10) / 10).replace('.', ',')}`;
const TAVIR_YAZI = { normal: () => 'Olağan güçle oynarız, sonraki maçlara etkisi yok.', sezonunMaci: a => `Bu maç güç +${yz1(a.sezonunMaciGuc * 100)}. Bedeli: sonraki ${a.sezonunMaciMac} maç moral −${a.sezonunMaciMoral}.`, rahat: a => `Bu maç güç −${yz1(a.rahatGuc * 100)}. Yorgunlar daha az yorulur, sonraki ${a.rahatMac} maç moral +${a.rahatMoral}.` };
export function kararlar() {
  const t = M.kararlar.tavir(), p = M.kararlar.prim(), ps = p.soz?.kademe || 'yok', k = p.kademeler.find(x => x.kod === ps), kisa = { yok: 'Yok', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' };
  const tk = x => x.kod === 'sezonunMaci' && !t.hak && t.secili !== x.kod, pk = x => !x.kasayaSigar;
  return `<div class="kyd krr"><div><span>Maç tavrı</span><small>Sezonun maçı hakkın: ${t.hak}</small></div><div class="ikili" role="group" aria-label="Maç tavrı">${t.liste.map(x => `<button data-e="tavir:${x.kod}" aria-pressed="${t.secili === x.kod}"${tk(x) ? ' disabled title="Bu sezon sezonun maçı hakkın kalmadı"' : ''}>${x.ad}</button>`).join('')}</div><p>${TAVIR_YAZI[t.secili](t.ayar)}</p></div>
    <div class="kyd krr"><div><span>Galibiyet primi</span><small>Kasa ${M.kararlar.para(p.kasa)}</small></div><div class="ikili" role="group" aria-label="Galibiyet primi">${p.kademeler.map(x => `<button data-e="prim:${x.kod}" aria-pressed="${ps === x.kod}"${pk(x) ? ' disabled title="Kasa bu primi karşılamıyor"' : ''}>${kisa[x.kod] || x.ad}</button>`).join('')}</div><p>${k.oran ? `Bu maç güç +${yz1(k.gucEtkisi)}. Kazanırsak ${M.kararlar.para(k.galibiyette)}, kazanamazsak ${M.kararlar.para(k.beraberlikte)} öderiz.` : 'Prim sözü yok, kasadan para çıkmaz.'}${p.kademeler.some(pk) ? ' <small class="k9-gri">Soluk seçeneği kasa karşılamıyor.</small>' : ''}</p></div>`;
}
const kararSec = r => { if (!r.tamam) { bildir('Seçilemedi', r.sebep); titre([20, 40, 20]); } else { titre(12); tik(620); } const k = $('#t9-krr'); if (k) k.innerHTML = kararlar(); const et = $('#t9-etki'); if (et) et.innerHTML = etki(); E.tkBant?.(); };
EY.tavir = k => { if (!canliMi()) kararSec(M.kararlar.tavirSec(k)); };
EY.prim = k => { if (!canliMi()) kararSec(M.kararlar.primSec(k)); };
const kaydirak = k => { const [ad, L] = AYAR[k], v = S.takt[k]; return `<div class="kyd" data-k="${k}"><div><span id="ky-${k}">${ad}</span><b>${L[v].ad}</b></div><input type="range" min="0" max="2" step="1" value="${v}" data-ayar="${k}" aria-labelledby="ky-${k}" aria-valuetext="${L[v].ad}" style="--v:${v / 2}"><div class="uc">${L.map((x, i) => `<button data-e="ayar:${k}:${i}" tabindex="-1">${x.ad}</button>`).join('')}</div></div>`; };
export const fazSec = k => { if (faz === k) return; faz = k; $$('.t9-faz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'faz:' + k)); };
export const fazAl = () => faz;
/* eski küçük motor (?eski=1, yalnız ölçüm): asıl motordaki taktik odası taktik.js E.tkOda içindedir */
export function taktikOda() {
  if (M.KOPRU) return E.tkOda(faz);
  return `<div class="oda oda-taktik"><header class="k9-bas"><div class="s1-bant"><h1>Taktik</h1><p><b>${esc(S.takt.diz)}</b></p></div></header><div class="t9-izgara">
    <section class="s1-panel t9-saha-p"><div class="s1-panel-bas"><h2>Sahada</h2><div class="s1-sekmeler t9-faz" role="group" aria-label="Top kimde">${[['top', 'Top bizde'], ['sav', 'Top rakipte']].map(([k, a]) => `<button class="s1-sekme" data-e="faz:${k}" aria-pressed="${faz === k}">${a}</button>`).join('')}</div></div><div class="t9-sk"><div class="k9-saha t9-saha" id="t9-saha">${tebesir}<div class="t9-dkl" id="t9-dkl">${tahta()}</div></div></div></section>
    <div class="t9-yan"><section class="s1-panel t9-ayar"><h2 class="s1-baslik">Diziliş</h2><div class="dz">${Object.keys(DIZ).map(d => `<button data-e="diz:${d}" aria-pressed="${d === S.takt.diz}"><svg viewBox="0 0 100 106" aria-hidden="true">${DIZ[d].map(([, x, y]) => `<circle cx="${x}" cy="${y + 4}" r="6.5"/>`).join('')}</svg><span>${d}</span></button>`).join('')}</div>${Object.keys(AYAR).map(kaydirak).join('')}</section>
    <section class="s1-panel t9-etki" id="t9-etki">${etki()}</section></div></div></div>`;
}
/* kayma başlangıcı yerleşim (offset) koordinatından: hareket sürerken de doğru */
export function tahtaYenile() {
  const d = $('#t9-dkl'); if (!d) return; const es = new Map($$('.t9-j', d).map(x => [x.dataset.i, [x.offsetLeft, x.offsetTop]])); d.innerHTML = tahta(); adCoz(d);
  $$('.t9-j', d).forEach(x => { const o = es.get(x.dataset.i); if (!o) return; const dx = o[0] - x.offsetLeft, dy = o[1] - x.offsetTop; if (Math.abs(dx) + Math.abs(dy) < 1) return; canlandir(x, [{ transform: `translate(-50%,-50%) translate(${dx}px,${dy}px)` }, { transform: 'translate(-50%,-50%)' }], { duration: 620, fill: 'none' }); });
  const et = $('#t9-etki'); if (et) et.innerHTML = etki(); pasOyna(); E.tkBant?.();
}
let pasA = null;
function pasOyna() { /* top, ayarlanan tempoda elden ele; pulun sağ üstünde durur, ada binmez */
  pasA?.cancel(); pasA = null; const el = $('#t9-pas'), sh = $('#t9-dkl'); if (!el || !sh) return; el.hidden = faz !== 'top' || az(); if (el.hidden) return;
  const L = blok(), by = r => L.findIndex(s => s.slot === r), yol = [by('KL'), by('STP'), by('DOS') < 0 ? by('OS') : by('DOS'), by('SLK') < 0 ? by('SLB') : by('SLK'), by('OS') < 0 ? by('DOS') : by('OS'), by('SGK') < 0 ? by('SGB') : by('SGK'), by('SNT')];
  const w = sh.clientWidth, h = sh.clientHeight, nk = yol.filter(i => i >= 0).map(i => [TX(L[i].x), TY(L[i].y)]), ms = M.KOPRU ? 560 - M.stil.ben().tempo * 110 : [760, 540, 360][S.takt.tempo], mg = $('.k9-y', sh)?.offsetWidth || 44, yer = ([x, y]) => `translate(${(x / 100 * w + mg * .62).toFixed(1)}px,${(y / 100 * h - mg * .56).toFixed(1)}px)`;
  if (!nk.length) return; pasA = el.animate(nk.flatMap((q, i) => { const t = yer(q), o0 = i / nk.length; return [{ transform: t, offset: o0 }, { transform: t, offset: Math.min(1, o0 + .35 / nk.length) }]; }).concat({ transform: yer(nk[nk.length - 1]), offset: 1 }), { duration: ms * nk.length, iterations: Infinity, easing: 'linear' });
}
E.sonra.taktik = () => { adCoz($('#t9-dkl')); pasOyna(); };
EY.faz = k => { fazSec(k); tahtaYenile(); };
function ayarla(k, v) { if (S.takt[k] === v) return; if (S.asama === 'canli') { canliMi(); E.ciz(false); return; } S.takt[k] = v; kaydet(); const o = $(`.kyd[data-k="${k}"]`), i = $('input', o); i.value = v; i.style.setProperty('--v', v / 2); i.setAttribute('aria-valuetext', AYAR[k][1][v].ad); $('b', o).textContent = AYAR[k][1][v].ad; titre(10); tik(640 + v * 120); tahtaYenile(); }
EY.ayar = a => { const [k, v] = a.split(':'); ayarla(k, +v); };
document.addEventListener('input', e => { const k = e.target.dataset?.ayar; if (k) ayarla(k, +e.target.value); });
EY.diz = d => { if (S.takt.diz === d || canliMi()) return; geriKoy(); if (S.elle) { const ids = bizXI().filter(s => s.p).map(s => s.p.id); S.takt.diz = d; S.elle = { diz: d, ids: ilk11(S.biz, d, anlik, ids).map(s => (s.p ? s.p.id : null)) }; } else S.takt.diz = d; kaydet(); $$('.dz button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'diz:' + d)); E.tkDiz?.(); tahtaYenile(); titre(12); tik(560); };
/* kişiliğin kaynağı açıkça yazılır: gerçek veriden gelen nitelik ve geri kalanı (oyun içi tahmin) */
function kisilikNot(p) {
  const g = M.kisilikKaynagi?.(p); if (!g) return ''; /* 22 Ara akşam (karışıklık): kartın dipnotu "kişilik oyun içi karakterdir" diyor; ikinci kez yazılmaz */
  const m = g.mizac && g.mizac.kart, k = g.sadakat && g.sadakat.kariyer, ad = { hirs: 'hırs', sadakat: 'sadakat', profesyonellik: 'profesyonellik', mizac: 'mizaç' };
  const kal = Object.keys(ad).filter(a => !g[a]).map(a => ad[a]), bas = s => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
  const p1 = m ? `Mizaç gerçek kartlarından: ${m[0]} sarı, ${m[1]} kırmızı, ${m[2]} maç (aynı mevkidekilerle kıyas). ` : '', p2 = k ? `Sadakat gerçek kariyerinden: en uzun kaldığı kulüpte ${String(k[1]).replace('.', ',')} yıl, ${k[0]} kulüp (kariyeri benzer uzunlukta olanlarla kıyas). ` : '';
  return `<p class="dip">${p1}${p2}${kal.length ? bas(kal.join(kal.length > 2 ? ', ' : ' ve ')) + ' oyun içi tahmin.' : ''}</p>`;
}
