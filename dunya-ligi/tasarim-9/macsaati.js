/* MAÇ SAATİ — istenirse maç gerçek bir saatte başlar ve duvar saatiyle oynanır: telefonu kapatsan da sürer, dönünce kaldığı dakikadan izlersin.
   Skor başlama anında motorda tohumla belli olur; burada yalnız NE ZAMAN görüneceği ayarlanır, sonuca dokunulmaz. Saat telefonun yerel saatidir. Sunucu yok: herkesin aynı maçı görmesi çevrimiçi sürümün işidir.
   15 ve 30 dakikalık süreler ile devre araları bizim seçimimizdir (ölçülmüş değer değil). */
import { HAFTA_SAYI, K, S, UI, esc, siradaki } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { $, E, EY, bildir, sayfaAc, sayfaKapat, ui } from './ekran.js';

const DEPO = 'dl7-macsaati', SURE = { 15: ['Kısa canlı', 1], 30: ['Orta', 3], 90: ['Gerçek süre', 15] }, DK = 60000, SAATLER = [1140, 1200, 1260, 1320];
let A = { acik: 0, dk: 1260, sure: 15, mac: null }; try { A = { ...A, ...JSON.parse(localStorage.getItem(DEPO) || '{}') }; } catch { /* bozuk ayar: kapalı başlar */ }
const yaz = () => { try { localStorage.setItem(DEPO, JSON.stringify(A)); } catch { /* yer yok */ } };
export const simdi = () => Date.now() + (window.__saatKay || 0); /* __saatKay yalnız ölçüm içindir */
const kimlik = () => [S.takim?.ad, S.sezon, S.hafta].join('|'), iki = n => String(n).padStart(2, '0'), sa = dk => `${iki(Math.floor(dk / 60))}.${iki(dk % 60)}`;
/* sıradaki başlama anı: ayarlanan saat bugün geçtiyse ya da 2 dakikadan yakınsa yarın. Date yerel saatle kurar: yaz saati ve başka ülke kendiliğinden doğru olur */
const siradakiAn = () => { const n = new Date(simdi()), t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(A.dk / 60), A.dk % 60); if (t - n < 2 * DK) t.setDate(t.getDate() + 1); return +t; };
/* bu haftanın maçı: durum 'bekle' (saati var) → 'gec' (başladı, sen yoktun) → 'canli' · 'geri' (baştan, kendi hızında) */
function mac() { if (A.mac && A.mac.k === kimlik()) return A.mac; if (!A.acik || S.asama !== 'hazirlik' || !siradaki()) return null; A.mac = { k: kimlik(), bas: siradakiAn(), sure: A.sure, d: 'bekle' }; yaz(); return A.mac; }
const canliMi = () => S.asama === 'canli' && S.canli && !S.canli.bitti && mac();
/* duvar saatinin gösterdiği maç dakikası */
export function hedef(c, m, an = simdi()) {
  const b = m.sure * DK / 90, ara = SURE[m.sure][1] * DK, g = an - m.bas, n = c.dak.length, ilk = c.b1 * b; if (g < 0) return { t: -1 };
  if (g < ilk) return { t: Math.floor(g / b) }; if (g < ilk + ara) return { t: c.b1 - 1, ara: ilk + ara - g }; const t = c.b1 + Math.floor((g - ara - ilk) / b); return t >= n ? { t: n - 1, bitti: 1 } : { t };
}
const kalan = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), g = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600); return `${g ? g + ' gün ' : ''}${g || h ? iki(h) + ':' : ''}${iki(Math.floor(s % 3600 / 60))}:${iki(s % 60)}`; };
const gunAd = t => { const a = new Date(simdi()), b = new Date(t), f = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return ['Bugün', 'Yarın'][f] || `${f} gün sonra`; }, saatAd = t => { const d = new Date(t); return sa(d.getHours() * 60 + d.getMinutes()); };

/* ---------- motorun saati ---------- */
E.macSaatli = () => { const m = mac(); return !!m && m.d !== 'geri' && (S.asama === 'hazirlik' || !!canliMi()); };
E.macGec = () => { const m = canliMi(); return !!m && m.d === 'gec'; };
UI.duvar = () => { const m = canliMi(); return !!m && m.d !== 'geri'; };
let gorulen = 0;
UI.duvarAdim = () => {
  const c = S.canli, m = canliMi(); if (!c || !m || m.d !== 'canli' || document.hidden || E.macMesgul?.()) return; const h = hedef(c, m), f = h.t - c.t;
  if (f > 2) { const eski = c.t; c.t = h.t; M.kaydet(); E.kararSonrasi?.(); E.ust(); kacan(c, eski); } else if (f > 0) M.adim(true);
  const dk = $('#dk'); if (dk && h.ara) dk.textContent = kalan(h.ara); if (h.bitti && c.t >= c.dak.length - 1) M.bitir();
};
const kacan = (c, eski) => { const L = c.ol.filter(o => o.tip === 'gol' && o.t > eski && o.t <= c.t); bildir(`Canlı: ${c.dak[c.t]}`, L.length ? 'Kaçırdığın gol: ' + L.map(g => `${g.ad} ${c.dak[g.t]}`).join(', ') : 'Sen yokken gol olmadı.'); };

/* ---------- her saniye: geri sayım ve başlama ---------- */
function tik_() {
  const m = mac(), el = $('#msg'); if (el && m && m.d === 'bekle') { const y = kalan(m.bas - simdi()); if (el.textContent !== y) el.textContent = y; }
  if (!m || m.d !== 'bekle' || S.asama !== 'hazirlik' || simdi() < m.bas) return;
  const gec = simdi() - m.bas > 20000 || document.hidden, acik = document.documentElement.classList.contains('giris-acik') || ['#sayfa', '#karar'].some(q => $(q)?.classList.contains('acik')) || !['merkez', 'mac'].includes(ui.oda);
  if (!gec && !acik) { m.d = 'canli'; yaz(); E.macaGit(); return; }
  /* geç kaldın ya da başka işin var: kadro o an kilitlenir, skor sen seçmeden gösterilmez */
  m.d = 'gec'; yaz(); const oda = ui.oda; M.macaCik(true); E.odaAc(oda, true); if (!gec) bildir('Maçın başladı', 'Kadron sahada. Girince canlı dakikadan izlersin.'); else if (!document.documentElement.classList.contains('giris-acik')) E.gecAc();
}
setInterval(tik_, 500); document.addEventListener('visibilitychange', () => { if (!document.hidden) { tik_(); UI.duvarAdim(); uyanik(); } });

/* ---------- geç girenin kapısı: skor sızdırmaz ---------- */
E.gecAc = () => {
  const c = S.canli, m = canliMi(); if (!m || m.d !== 'gec') return; const h = hedef(c, m);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ms-s"><h2>${h.bitti ? 'Maçın oynandı' : 'Maçın sürüyor'}</h2><p class="ms-b">${esc(K[c.ev].ad)} – ${esc(K[c.dep].ad)}</p><p class="dip">${saatAd(m.bas)}’de, son kaydettiğin kadroyla başladı. Skoru sen açana kadar göstermiyoruz.</p>${h.bitti ? `<button class="hap genis" data-e="msgir:geri">Baştan izle</button><button class="hap ince genis" data-e="msgir:son">Sonucu gör</button>` : `<button class="hap genis" data-e="msgir:canli">Canlıya gir · ${h.ara ? 'devre arası' : c.dak[Math.max(0, h.t)]}</button><button class="hap ince genis" data-e="msgir:geri">Baştan izle</button>`}</div>`, 'kisa');
};
EY.msgir = n => { const m = canliMi(); if (!m) return; sayfaKapat(); if (n === 'son') { m.d = 'geri'; yaz(); E.odaAc('mac', true); M.sonucaAtla(); return; } m.d = n; yaz(); E.odaAc('mac', true); M.basla(); if (n === 'canli') UI.duvarAdim(); };

/* ---------- ayar ---------- */
/* 22 Ara akşam (Opus, kullanıcı: "kimse bir şey anlamıyor"): saat seçilmemişken hap durum değil iş söyler: "Maç saati: istediğin an" → "Maç saatini ayarla" (dokununca aynı ayar sayfası) */
E.macSaatHap = () => { if (S.asama !== 'hazirlik' || !siradaki()) return ''; const m = mac(); return `<button class="ms-h" data-e="macsaati" aria-label="Maç saati ayarı">${IK.saat || ''}${m ? `<span>${gunAd(m.bas)} ${saatAd(m.bas)}</span><b id="msg">${kalan(m.bas - simdi())}</b>` : '<span>Maç saatini ayarla</span>'}</button>`; };
EY.macsaati = () => {
  const m = mac(), acik = S.asama === 'canli' ? UI.duvar() : !!A.acik, ozel = !SAATLER.includes(A.dk);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ms-s"><h2>Maç saati</h2>
  <div class="ms-i" role="group" aria-label="Maç ne zaman oynanır"><button data-e="msayar:acik:0" aria-pressed="${!acik}"><b>İstediğin an</b><small>Maçı sen başlatırsın</small></button><button data-e="msayar:acik:1" aria-pressed="${acik}"><b>Her gün aynı saatte</b><small>Maç saatinde başlar, sen yoksan da oynanır</small></button></div>
  ${A.acik ? `<h3>Başlama saati</h3><div class="ms-c">${SAATLER.map(d => `<button data-e="msayar:dk:${d}" aria-pressed="${A.dk === d}">${sa(d)}</button>`).join('')}<label class="${ozel ? 'sec' : ''}"><span>${ozel ? sa(A.dk) : 'Başka'}</span><input type="time" id="msOz" value="${iki(Math.floor(A.dk / 60))}:${iki(A.dk % 60)}" aria-label="Başka bir saat"></label></div>
  <h3>Maç ne kadar sürsün?</h3><div class="ms-c ms-3">${Object.entries(SURE).map(([d, [ad, a]]) => `<button data-e="msayar:sure:${d}" aria-pressed="${A.sure === +d}"><b>${d} dk</b><small>${ad}, devre arası ${a} dk</small></button>`).join('')}</div>
  ${m?.d === 'bekle' ? `<p class="ms-n">Sıradaki maç: <b>${gunAd(m.bas)} ${saatAd(m.bas)}</b></p><button class="hap genis" data-e="mstakvim">Telefonun takvimine ekle</button><p class="dip">Takvimin her maçtan 10 dakika önce haber verir. Dünya Ligi kapalıyken kendisi bildirim gönderemez.</p><button class="hap ince genis" data-e="mssimdi">Bu maçı şimdi oyna</button>` : ''}` : '<p class="dip">Saat seçersen maç, telefonun kapalı olsa da o saatte son kaydettiğin kadroyla başlar. Geç girersen canlı dakikadan izlersin.</p>'}</div>`);
  $('#msOz')?.addEventListener('change', e => { const [h, d] = e.target.value.split(':').map(Number); if (Number.isFinite(h + d)) EY.msayar(`dk:${h * 60 + d}`); });
};
EY.msayar = x => { const [ad, v] = x.split(':'); A[ad] = +v; if (S.asama === 'hazirlik') A.mac = null; yaz(); mac(); EY.macsaati(); if (S.asama === 'hazirlik') E.ciz?.(); };
EY.mssimdi = () => { const m = mac(); if (!m) return; m.d = 'geri'; yaz(); sayfaKapat(); E.macaGit(); };
/* takvim dosyası: saat dilimsiz yazılır, telefon nereye giderse o yerin saatiyle çalar */
export function takvim() {
  const m = mac(), d = new Date(m.bas), y = t => `${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}T${iki(t.getHours())}${iki(t.getMinutes())}00`, uz = m.sure + SURE[m.sure][1];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dunya Ligi//Mac saati//TR', 'BEGIN:VEVENT', `UID:dunya-ligi-${m.bas}@yerel`, `DTSTAMP:${new Date(simdi()).toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${y(d)}`, `DURATION:PT${uz}M`, `RRULE:FREQ=DAILY;COUNT=${Math.max(1, HAFTA_SAYI - S.hafta + 1)}`, 'SUMMARY:Dünya Ligi · maç saati', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Maçın 10 dakika sonra başlıyor', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
EY.mstakvim = () => { const u = URL.createObjectURL(new Blob([takvim()], { type: 'text/calendar' })), a = Object.assign(document.createElement('a'), { href: u, download: 'dunya-ligi-mac-saati.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); bildir('Takvim dosyası hazır', 'Dosyayı açınca maçlar takvimine eklenir.'); };

/* ---------- maç odası: CANLI işareti, ekran kararmaz ---------- */
let kilit = null; async function uyanik() { try { if (UI.duvar() && ui.oda === 'mac' && !document.hidden) { kilit ||= await navigator.wakeLock?.request('screen'); kilit?.addEventListener('release', () => { kilit = null; }); } else if (kilit) { await kilit.release(); kilit = null; } } catch { kilit = null; } }
E.macOdasi = () => { const d = UI.duvar(), b = $('#bant'); document.documentElement.classList.toggle('duvar', d); if (d && b && !$('.cnl', b)) b.insertAdjacentHTML('beforeend', '<em class="cnl">Canlı</em>'); uyanik(); if (E.macGec()) E.gecAc(); };
E.saatYazi = h => { if (h && h !== S.hafta) return ''; const m = mac(); return m ? saatAd(m.bas) : ''; };
E.saatTik = tik_;
