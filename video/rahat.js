// Rahat yol: tek seferde tek soru. Bütün asıl işi uyg.js yapar; burası ekranlar arasında gezdirir.
const A = window.ATOLYE, D = A.D, $ = (i) => document.getElementById(i), hepsi = (q) => [...document.querySelectorAll(q)];
// Her türün iyi başlangıcı. Süre hepsinde "kendiliğinden": görüntü ne kadarsa video o kadar.
const TUR = { gunluk: { stil: 'soz', vurgu: 'kapali', renk: 'canli' }, konus: { stil: 'anlat', vurgu: 'kutu', renk: 'canli' }, calip: { stil: 'soz', vurgu: 'renk', renk: 'sicak' }, ders: { stil: 'anlat', vurgu: 'kutu', renk: 'kendi' }, tanitim: { stil: 'soz', vurgu: 'renk', renk: 'canli' }, soz: { stil: 'soz', vurgu: 'kapali', renk: 'kendi' } };
const BASLIK = { bir: 'Video Atölyesi', iki: '', uc: '', soz: 'Yazı', baslik: 'Başlık ve gün', gorunum: 'Görünüm', parca: 'Parçalar', ince: 'İnce ayar' }, SEKME = { soz: 'soz', baslik: 'soz', gorunum: 'gorunum', parca: 'goruntu' };
let kip = 'yeni', tur = 'calip', bicim = '916', sekme = 'goruntu', mesgul = false;
const yeniProje = (t, b) => ({ med: [], muzBas: 0, sure: 0, vurus: true, klipSes: true, baslik: '', imza: '', soz: [], kalite: 720, duzelt: true, guvenli: true, bicim: b, tur: t, ...TUR[t] });
const tab = (p) => document.querySelector(`#sekmeler [data-p=${p}]`).click();

function git(e) { const onceki = document.body.dataset.ekran; A.dur(); if (onceki === 'ince') sekme = document.querySelector('#sekmeler [aria-selected=true]').dataset.p;
  document.body.dataset.ekran = e; $('bas').textContent = BASLIK[e]; $('geri').hidden = e === 'bir'; $('inceAc').hidden = e !== 'uc'; $('menuAc').hidden = !(e === 'bir' || e === 'ince'); $('menu').hidden = true; if (SEKME[e]) tab(SEKME[e]); if (e === 'ince') tab(sekme);
  if (e === 'bir') $('devam').hidden = !A.toplam(); if (e === 'iki') ikiYaz(); if (e !== 'uc') $('ipucu').hidden = true; yenile(); if (e === 'uc') ipucu(); scrollTo(0, 0); A.ciz1(); }
function ikiYaz() { const foto = tur === 'soz', ad = kip === 'ekle' ? `Gün ${D.gun} için videonu seç` : foto ? 'Fotoğrafını seç' : 'Videonu seç'; $('a2B').textContent = ad; $('sec').textContent = foto ? 'Fotoğraf seç' : 'Videonu seç'; $('atla').hidden = !foto; $('a2N').textContent = kip === 'yeni' && A.toplam() ? 'Seçtiğinde önceki işin yerine yenisi açılır.' : 'Birden çok seçersen sırayla dizilir.'; for (const b of hepsi('#bicimS [data-b]')) b.setAttribute('aria-pressed', b.dataset.b === bicim); }
// Ekrandaki yardımcı yazılar projeye göre değişir.
function yenile() { const T = A.toplam(), ses = D.med.some((m) => m.ses); $('isYazi').textContent = D.tur === 'calip' ? 'Sözleri yaz' : 'Yazı ekle'; $('parcaAc').hidden = !D.med.some((m) => m.tur === 'video');
  $('kadN').textContent = !T ? 'Önce yazı ekle ya da geri dönüp görüntü seç.' : D.med.length ? 'Sürükle; iki parmakla yaklaştır.' : ''; $('sarki').hidden = !!D.muz || ses && D.tur !== 'soz' && D.tur !== 'tanitim'; }
// Bir kez görünen ipucu: dokununca kısaltma sayfasına gider.
function ipucu() { try { if (localStorage.getItem('video-atolyesi-ipucu') || !D.med.some((m) => m.tur === 'video')) return; if (!A.DENEME) localStorage.setItem('video-atolyesi-ipucu', '1'); $('ipucu').hidden = false; } catch {} }

async function sec(L) { if (mesgul) return; mesgul = true; try { if (kip === 'yeni') await A.yukle(yeniProje(tur, bicim), [], null); else { D.bicim = bicim; if (kip === 'degistir' && L.length) A.bosalt(); } if (L.length) await A.ekle(L); else A.tazele(); if (D.med.length || !L.length) git('uc'); else { kip = 'degistir'; ikiYaz(); } } finally { mesgul = false; } }
A.secildi = (L) => { if (document.body.dataset.ekran !== 'iki') return false; sec(L); return true; };

for (const b of hepsi('.kart')) b.onclick = () => { if (A.toplam() && !confirm('Yeni video başlıyor. Seçtiğinde önceki iş kapanır. Devam edilsin mi?')) return; tur = b.dataset.tur; bicim = '916'; kip = 'yeni'; git('iki'); };
for (const b of hepsi('#bicimS [data-b]')) b.onclick = () => { bicim = b.dataset.b; ikiYaz(); };
$('sec').onclick = () => $('dosya').click(); $('atla').onclick = () => sec([]); $('devam').onclick = () => git('uc');
const geri = () => { const e = document.body.dataset.ekran; if (e === 'iki') git('bir'); else if (e === 'uc') { kip = 'degistir'; tur = D.tur || 'calip'; bicim = D.bicim; git('iki'); } else git('uc'); };
$('geri').onclick = geri; $('tamam').onclick = () => git('uc'); $('inceAc').onclick = () => git('ince');
for (const b of hepsi('#isler button')) b.onclick = () => git(b.dataset.ekran); $('ipucu').onclick = () => git('parca');
$('dokun').onclick = () => { if (D.vurgu === 'kapali') D.vurgu = 'renk'; A.esle(true); }; $('sarki').onclick = () => $('sesD').click();
document.addEventListener('tazelendi', yenile); document.addEventListener('yenivideo', () => git('bir')); document.addEventListener('projeacildi', () => git('uc'));
document.addEventListener('yenigun', () => { if (document.body.dataset.ekran === 'baslik') { kip = 'ekle'; tur = D.tur || 'calip'; bicim = D.bicim; git('iki'); } });
addEventListener('drop', (e) => { if (e.dataTransfer.files.length) git('uc'); });

// Video yazılamayan tarayıcı en başta söylenir.
(async () => { let olur = typeof VideoEncoder !== 'undefined'; if (olur) try { olur = (await VideoEncoder.isConfigSupported({ codec: 'avc1.42001f', width: 720, height: 1280, bitrate: 4.5e6, framerate: 30 })).supported; } catch { olur = false; } $('olmaz').hidden = olur; })();

A.rahat = { git }; git('bir'); A.acilis.then(() => { if (document.body.dataset.ekran === 'bir') $('devam').hidden = !A.toplam(); });

// Deneme odası: yalnız yapan için. ?deneme=1 ile ya da sürüm satırına beş dokunuşla açılır; ayrı veritabanı kullanır.
let dok = 0, dokZ; $('surum').onclick = () => { clearTimeout(dokZ); dokZ = setTimeout(() => { dok = 0; }, 1500); if (++dok === 5 && !A.DENEME) location.search = '?deneme=1'; };
if (A.DENEME) { document.body.classList.add('deneme'); $('denemeAd').hidden = $('denemeAc').hidden = $('denemeCik').hidden = false; $('denemeCik').onclick = () => { location.href = location.pathname; }; odaKur(); }

function odaKur() { const oda = $('odaK'), bas = (ad) => { const b = document.createElement('b'); b.textContent = ad; oda.append(b); }, sira = (L) => { const d = document.createElement('div'); d.className = 'sira'; for (const [ad, f] of L) { const b = document.createElement('button'); b.textContent = ad; b.onclick = f; d.append(b); } oda.append(d); };
  const tikla = (q) => () => document.querySelector(q).click(), kapa = () => { oda.hidden = true; };
  bas('Hazır örnek'); sira([['Çalıp söyleyen', () => ornek('calip')], ['Konuşan', () => ornek('konus')], ['Söz ve görsel', () => ornek('soz')]]);
  bas('Adıma atla'); sira([['1', 'bir'], ['2', 'iki'], ['3', 'uc'], ['Yazı', 'soz'], ['Başlık', 'baslik'], ['Görünüm', 'gorunum'], ['Parçalar', 'parca'], ['İnce ayar', 'ince']].map(([ad, e]) => [ad, () => { kapa(); if (e === 'iki') { tur = D.tur || 'calip'; kip = 'degistir'; bicim = D.bicim; } git(e); }]));
  bas('Vurgu'); sira([['Kapalı', tikla('[data-v=kapali]')], ['Renk', tikla('[data-v=renk]')], ['Kutu', tikla('[data-v=kutu]')]]);
  bas('Renk'); sira([['Kendi', tikla('[data-r=kendi]')], ['Canlı', tikla('[data-r=canli]')], ['Sıcak', tikla('[data-r=sicak]')], ['Siyah beyaz', tikla('[data-r=sb]')]]);
  bas('Süre'); sira([['15', tikla('#sureS [data-s="15"]')], ['30', tikla('#sureS [data-s="30"]')], ['Kendiliğinden', tikla('#sureS [data-s="0"]')]]);
  bas('Gün'); sira([['Gün −', tikla('#gunEksi')], ['Gün +', tikla('#gunArti')]]);
  bas('Zaman'); const z = document.createElement('input'); z.type = 'range'; z.min = 0; z.step = .05; z.value = 0; z.id = 'odaZ'; z.setAttribute('aria-label', 'Deneme zamanı'); z.oninput = () => A.zaman(+z.value); oda.append(z); sira([['Kapat', kapa]]);
  $('denemeAc').onclick = () => { z.max = Math.max(.1, A.toplam()); z.value = A.zaman(); oda.hidden = !oda.hidden; }; oda.hidden = true; }

// Örnekler burada üretilir; gerçek kişi, dosya ya da kayıt kullanılmaz.
function notalar(sn, hz) { const a = new Float32Array(sn * hz), F = [220, 262, 294, 330, 392, 440]; for (let k = 0; k * .4 < sn; k++) { const f = F[(k * 5 + (k >> 2)) % F.length], i0 = Math.round(k * .4 * hz); for (let i = 0; i < hz * .38 && i0 + i < a.length; i++) a[i0 + i] = .3 * Math.exp(-i / (hz * .2)) * Math.min(1, i / 200) * Math.sin(2 * Math.PI * f * i / hz); } return a; }
function sahneCiz(c, w, h, t, konusan) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, konusan ? '#3f6f95' : '#c99a62'); g.addColorStop(1, '#2a1a12'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d23a'; c.beginPath(); c.arc(w * .8, h * .14, w * .09, 0, 7); c.fill(); const x = w / 2 + Math.sin(t) * w * .03; c.fillStyle = '#d9a77c'; c.beginPath(); c.arc(x, h * .34, w * .14, 0, 7); c.fill(); c.fillStyle = konusan ? '#2f7f5a' : '#a3342c'; c.beginPath(); c.roundRect(x - w * .26, h * .45, w * .52, h * .6, 40); c.fill(); if (!konusan) { c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(x + w * .08, h * .64, w * .19, w * .14, -.5, 0, 7); c.fill(); c.fillRect(x - w * .34, h * .6, w * .34, h * .018); } }
async function ornekVideo(konusan) { const M = await import('mediabunny'), sn = 8, hz = 48000, ses = new AudioBuffer({ length: sn * hz, numberOfChannels: 1, sampleRate: hz }); ses.copyToChannel(notalar(sn, hz), 0);
  if (!await M.canEncodeAudio('aac', { numberOfChannels: 1, sampleRate: hz, bitrate: 96e3 })) (await import('./arac/aac.js')).registerAacEncoder();
  const q = document.createElement('canvas'); q.width = 540; q.height = 960; const c = q.getContext('2d'), hedef = new M.BufferTarget(), cik = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: hedef }), g = new M.CanvasSource(q, { codec: 'avc', bitrate: 1e6 }), s = new M.AudioBufferSource({ codec: 'aac', bitrate: 96e3 }); cik.addVideoTrack(g, { frameRate: 15 }); cik.addAudioTrack(s); await cik.start(); await s.add(ses); s.close(); for (let i = 0; i < sn * 15; i++) { sahneCiz(c, 540, 960, i / 15, konusan); await g.add(i / 15, 1 / 15); } g.close(); await cik.finalize(); return new File([hedef.buffer], 'ornek.mp4', { type: 'video/mp4' }); }
function ornekSes() { const hz = 16000, a = notalar(12, hz), b = new DataView(new ArrayBuffer(44 + a.length * 2)), yaz = (p, s) => [...s].forEach((h, i) => b.setUint8(p + i, h.charCodeAt(0))); yaz(0, 'RIFF'); b.setUint32(4, 36 + a.length * 2, true); yaz(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); yaz(36, 'data'); b.setUint32(40, a.length * 2, true); a.forEach((v, i) => b.setInt16(44 + i * 2, v * 32000, true)); return new File([b.buffer], 'ornek.wav', { type: 'audio/wav' }); }
async function ornek(t) { if (!A.DENEME || mesgul) return; mesgul = true; $('odaK').hidden = true; A.bildir('Örnek hazırlanıyor…'); try { const yazi = { calip: ['Akşam olur ışık iner', 'Bir şarkı kalır bende'], konus: ['Bugün kısa bir şey anlatacağım', 'Sonuna kadar dinle'], soz: ['Yol uzun, adım küçük', 'Yine de yürünür'] }[t];
    await A.yukle({ ...yeniProje(t, '916'), soz: yazi.map((m) => ({ m, t: null })), baslik: 'Örnek başlık', dizi: t === 'calip' ? 'Her gün bir şarkı' : '', gun: 3 }, [], null);
    if (t === 'soz') { const q = document.createElement('canvas'); q.width = 720; q.height = 1280; sahneCiz(q.getContext('2d'), 720, 1280, 0, true); await A.ekle([new File([await new Promise((r) => q.toBlob(r))], 'ornek.png', { type: 'image/png' })]); await A.muzKoy(ornekSes(), 'ornek.wav'); } else await A.ekle([await ornekVideo(t === 'konus')]); git('uc'); A.bildir('Örnek hazır.'); } catch (h) { console.error(h); A.bildir('Örnek bu tarayıcıda üretilemedi.'); } finally { mesgul = false; } }
