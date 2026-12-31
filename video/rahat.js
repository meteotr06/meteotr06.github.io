// Rahat yol: tek seferde tek soru. Bütün asıl işi uyg.js yapar; burası ekranlar arasında gezdirir.
const A = window.ATOLYE, D = A.D, $ = (i) => document.getElementById(i), hepsi = (q) => [...document.querySelectorAll(q)];
// Her türün iyi başlangıcı. Süre hepsinde "kendiliğinden": görüntü ne kadarsa video o kadar.
const TUR = { gunluk: { stil: 'soz', vurgu: 'kapali', renk: 'kendi' }, konus: { stil: 'anlat', vurgu: 'kutu', renk: 'kendi' }, calip: { stil: 'soz', vurgu: 'renk', renk: 'sicak' }, ders: { stil: 'anlat', vurgu: 'kutu', renk: 'kendi' }, tanitim: { stil: 'soz', vurgu: 'renk', renk: 'kendi' }, soz: { stil: 'soz', vurgu: 'kapali', renk: 'kendi' } };
const BASLIK = { bir: 'Video Atölyesi', iki: '', uc: '', soz: 'Yazı', baslik: 'Başlık ve gün', gorunum: 'Görünüm', parca: 'Parçalar', ince: 'İnce ayar' }, SEKME = { soz: 'soz', baslik: 'soz', gorunum: 'gorunum', parca: 'goruntu' };
let kip = 'yeni', tur = 'calip', bicim = '916', sekme = 'goruntu', mesgul = false;
const yeniProje = (t, b) => ({ med: [], muzBas: 0, sure: 0, vurus: true, klipSes: true, baslik: '', imza: '', soz: [], kalite: 720, duzelt: true, guvenli: true, bicim: b, tur: t, ...TUR[t] });
const tab = (p) => document.querySelector(`#sekmeler [data-p=${p}]`).click();

function git(e) { const onceki = document.body.dataset.ekran; A.dur(); if (onceki === 'ince') sekme = document.querySelector('#sekmeler [aria-selected=true]').dataset.p;
  document.body.dataset.ekran = e; $('bas').textContent = BASLIK[e]; $('geri').hidden = e === 'bir'; $('inceAc').hidden = e !== 'uc'; $('menuAc').hidden = !(e === 'bir' || e === 'ince'); $('menu').hidden = true; if (SEKME[e]) tab(SEKME[e]); if (e === 'ince') tab(sekme);
  for (const b of hepsi('#isler button')) b.toggleAttribute('aria-current', b.dataset.ekran === e); if (e === 'bir') devamYaz(); if (e === 'iki') ikiYaz(); yenile(); scrollTo(0, 0); A.ciz1(); esitle(); if (e === 'gorunum' || e === 'ince' && sekme === 'gorunum') setTimeout(A.resimler, 60); }
// Telefonun geri tuşu: ekran derinliği kadar geçmiş kaydı tutulur; her geri bir adım döner, uygulamadan atmaz.
const derin = () => ({ bir: 0, iki: 1, uc: 2 })[document.body.dataset.ekran] ?? 3; let gecmis = 0, atla = false; if (history.state?.d) history.replaceState({ d: 0 }, '');
function esitle() { const h = derin(); if (h > gecmis) while (gecmis < h) history.pushState({ d: ++gecmis }, ''); else if (h < gecmis) { atla = true; history.go(h - gecmis); gecmis = h; } }
// Açık bir pencere varsa geri tuşu önce onu kapatır.
function katKapat() { if (!$('menu').hidden) $('menu').hidden = true; else if (!$('odaK').hidden) $('odaK').hidden = true; else if (!$('esleK').hidden) $('esleBit').click(); else if (!$('gunK').hidden) $('gunVazgec').click(); else if (!$('yapK').hidden) $('yapKapat').click(); else return false; return true; }
addEventListener('popstate', (e) => { if (atla) { atla = false; return; } const h = derin(); gecmis = e.state?.d || 0; if (!katKapat() && gecmis < h) geri(); esitle(); });
// Son projenin küçük kapağı ve adı.
function devamYaz() { const var_ = !!A.toplam(); $('devam').hidden = !var_; if (!var_) return; const m = D.med[0]; $('devamK').src = m?.kucuk || 'simge.png'; $('devamB').textContent = D.baslik || D.dizi || D.soz[0]?.m || hepsi(`.kart[data-tur="${D.tur}"] span`)[0]?.textContent || m?.ad || 'Son proje'; }
function ikiYaz() { const foto = tur === 'soz', ad = kip === 'ekle' ? `Gün ${D.gun} için videonu seç` : foto ? 'Fotoğrafını seç' : 'Videonu seç'; $('a2B').textContent = ad; $('sec').textContent = foto ? 'Fotoğraf seç' : 'Videonu seç'; $('atla').hidden = !foto; $('a2N').textContent = kip === 'yeni' && A.toplam() ? 'Seçtiğinde önceki işin yerine yenisi açılır.' : 'Birden çok seçersen sırayla dizilir.'; for (const b of hepsi('#bicimS [data-b]')) b.setAttribute('aria-pressed', b.dataset.b === bicim); }
// Ekrandaki yardımcı yazılar projeye göre değişir.
function yenile() { const T = A.toplam(), ses = D.med.some((m) => m.ses), kg = !!D.kurgu; $('kurguS').hidden = !D.med.length; $('kurgula').hidden = kg; $('tamami').hidden = !D.kurgu?.kes; $('tamami').textContent = D.kurgu?.tam ? 'İyi yerleri kullan' : 'Tamamını kullan'; $('kurguBaska').hidden = $('kurguGeri').hidden = $('kalipSakla').hidden = !kg; $('kalipUygula').hidden = kg || !A.kalipOku(); document.body.classList.toggle('kurgulu', kg); $('isYazi').lastChild.textContent = D.tur === 'calip' ? 'Sözler' : 'Yazı'; $('parcaAc').hidden = !D.med.some((m) => m.tur === 'video');
  $('kadN').textContent = !T ? 'Önce yazı ekle ya da geri dönüp görüntü seç.' : ''; $('sarki').hidden = !!D.muz || ses && D.tur !== 'soz' && D.tur !== 'tanitim'; }
// Çekim nasılsa video da öyle başlar: yatay çekim yatay kalır, 1080 çekim 1080 çıkar. Biçimi kullanıcı seçtiyse ona dokunulmaz; zayıf telefonda 720 kalır.
let bicimElle = false;
function cekimeUy() { const V = D.med.filter((m) => m.tur === 'video' && m.el?.videoWidth); if (!V.length || V.length < D.med.length) return; const en = V.map((m) => m.el.videoWidth), boy = V.map((m) => m.el.videoHeight); let yatay = false; if (!bicimElle && V.every((m, i) => en[i] > boy[i] * 1.2)) { D.bicim = bicim = '169'; yatay = true; } if (V.every((m, i) => Math.min(en[i], boy[i]) >= 1080) && (navigator.deviceMemory || 8) >= 6) D.kalite = 1080; A.tazele(); if (yatay) A.bildir?.('Çekimin yatay, video da yatay hazırlanıyor. İstersen Biçim’den dik yap.', null, undefined, 7000); }
async function sec(L) { if (mesgul) return; mesgul = true; try { if (kip === 'yeni') await A.yukle(yeniProje(tur, bicim), [], null); else { D.bicim = bicim; if (kip === 'degistir' && L.length) A.bosalt(); } if (L.length) { await A.ekle(L); if (kip === 'yeni') cekimeUy(); } else A.tazele(); if (D.med.length || !L.length) git('uc'); else { kip = 'degistir'; ikiYaz(); } } finally { mesgul = false; } }
A.secildi = (L) => { if (document.body.dataset.ekran !== 'iki') return false; sec(L); return true; };

for (const b of hepsi('.kart')) b.onclick = () => { if (A.toplam() && !confirm('Yeni video başlıyor. Seçtiğinde önceki iş kapanır. Devam edilsin mi?')) return; tur = b.dataset.tur; bicim = '916'; bicimElle = false; kip = 'yeni'; git('iki'); };
for (const b of hepsi('#bicimS [data-b]')) b.onclick = () => { bicim = b.dataset.b; bicimElle = true; ikiYaz(); };
$('sec').onclick = () => $('dosya').click(); $('atla').onclick = () => sec([]); $('devam').onclick = () => git('uc');
const geri = () => { const e = document.body.dataset.ekran; if (e === 'iki') git('bir'); else if (e === 'uc') { kip = 'degistir'; tur = D.tur || 'calip'; bicim = D.bicim; git('iki'); } else git('uc'); };
$('geri').onclick = geri; $('tamam').onclick = () => git('uc'); $('inceAc').onclick = () => git('ince');
for (const b of hepsi('#isler button')) b.onclick = () => git(b.dataset.ekran); 
$('dokun').onclick = () => { if (D.vurgu === 'kapali') D.vurgu = 'renk'; A.esle(true); }; $('sarki').onclick = () => $('sesD').click();
document.addEventListener('tazelendi', yenile); document.addEventListener('yenivideo', () => git('bir')); document.addEventListener('projeacildi', () => git('uc'));
document.addEventListener('yenigun', () => { if (document.body.dataset.ekran === 'baslik') { kip = 'ekle'; tur = D.tur || 'calip'; bicim = D.bicim; git('iki'); } });
addEventListener('drop', (e) => { if (e.dataTransfer.files.length) git('uc'); });

// Video yazılamayan tarayıcı en başta söylenir.
(async () => { let olur = typeof VideoEncoder !== 'undefined'; if (olur) try { olur = (await VideoEncoder.isConfigSupported({ codec: 'avc1.42001f', width: 720, height: 1280, bitrate: 4.5e6, framerate: 30 })).supported; } catch { olur = false; } $('olmaz').hidden = olur; })();

A.rahat = { git }; git('bir'); A.acilis.then(() => { if (document.body.dataset.ekran === 'bir') devamYaz(); });

// Deneme odası: yalnız yapan için. ?deneme=1 ile ya da sürüm satırına beş dokunuşla açılır; ayrı veritabanı kullanır.
let dok = 0, dokZ; $('surum').onclick = () => { clearTimeout(dokZ); dokZ = setTimeout(() => { dok = 0; }, 1500); if (++dok === 5 && !A.DENEME) location.search = '?deneme=1'; };
if (A.DENEME) { document.body.classList.add('deneme'); $('denemeAd').hidden = $('denemeAc').hidden = $('denemeCik').hidden = false; $('denemeCik').onclick = () => { location.href = location.pathname; }; odaKur(); }

function odaKur() { const oda = $('odaK'), bas = (ad) => { const b = document.createElement('b'); b.textContent = ad; oda.append(b); }, sira = (L) => { const d = document.createElement('div'); d.className = 'sira'; for (const [ad, f] of L) { const b = document.createElement('button'); b.textContent = ad; b.onclick = f; d.append(b); } oda.append(d); };
  const tikla = (q) => () => document.querySelector(q).click(), kapa = () => { oda.hidden = true; };
  bas('Hazır örnek'); sira([['Çalıp söyleyen', () => ornek('calip')], ['Konuşan', () => ornek('konus')], ['Söz ve görsel', () => ornek('soz')]]);
  bas('Kurgu malzemesi'); sira([['Müzikli tek çekim', () => malzeme('tek')], ['Konuşma', () => malzeme('konusma')], ['Üç kısa çekim', () => malzeme('uc')]]);
  bas('Adıma atla'); sira([['1', 'bir'], ['2', 'iki'], ['3', 'uc'], ['Yazı', 'soz'], ['Başlık', 'baslik'], ['Görünüm', 'gorunum'], ['Parçalar', 'parca'], ['İnce ayar', 'ince']].map(([ad, e]) => [ad, () => { kapa(); if (e === 'iki') { tur = D.tur || 'calip'; kip = 'degistir'; bicim = D.bicim; } git(e); }]));
  bas('Vurgu'); sira([['Kapalı', tikla('[data-v=kapali]')], ['Renk', tikla('[data-v=renk]')], ['Kutu', tikla('[data-v=kutu]')]]);
  bas('Renk'); sira([['Kendi', tikla('[data-r=kendi]')], ['Canlı', tikla('[data-r=canli]')], ['Sıcak', tikla('[data-r=sicak]')], ['Film', tikla('[data-r=film]')], ['Siyah beyaz', tikla('[data-r=sb]')]]);
  bas('Süre'); sira([['15', tikla('#sureS [data-s="15"]')], ['30', tikla('#sureS [data-s="30"]')], ['Kendiliğinden', tikla('#sureS [data-s="0"]')]]);
  bas('Gün'); sira([['Gün −', tikla('#gunEksi')], ['Gün +', tikla('#gunArti')]]);
  bas('Zaman'); const z = document.createElement('input'); z.type = 'range'; z.min = 0; z.step = .05; z.value = 0; z.id = 'odaZ'; z.setAttribute('aria-label', 'Deneme zamanı'); z.oninput = () => A.zaman(+z.value); oda.append(z); sira([['Kapat', kapa]]);
  $('denemeAc').onclick = () => { z.max = Math.max(.1, A.toplam()); z.value = A.zaman(); oda.hidden = !oda.hidden; }; oda.hidden = true; }

// Örnekler burada üretilir; gerçek kişi, dosya ya da kayıt kullanılmaz.
function notalar(sn, hz) { const a = new Float32Array(sn * hz), F = [220, 262, 294, 330, 392, 440]; for (let k = 0; k * .4 < sn; k++) { const f = F[(k * 5 + (k >> 2)) % F.length], i0 = Math.round(k * .4 * hz); for (let i = 0; i < hz * .38 && i0 + i < a.length; i++) a[i0 + i] = .3 * Math.exp(-i / (hz * .2)) * Math.min(1, i / 200) * Math.sin(2 * Math.PI * f * i / hz); } return a; }
function sahneCiz(c, w, h, t, konusan) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, konusan ? '#3f6f95' : '#c99a62'); g.addColorStop(1, '#2a1a12'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d23a'; c.beginPath(); c.arc(w * .8, h * .14, w * .09, 0, 7); c.fill(); const x = w / 2 + Math.sin(t) * w * .03; c.fillStyle = '#d9a77c'; c.beginPath(); c.arc(x, h * .34, w * .14, 0, 7); c.fill(); c.fillStyle = konusan ? '#2f7f5a' : '#a3342c'; c.beginPath(); c.roundRect(x - w * .26, h * .45, w * .52, h * .6, 40); c.fill(); if (!konusan) { c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(x + w * .08, h * .64, w * .19, w * .14, -.5, 0, 7); c.fill(); c.fillRect(x - w * .34, h * .6, w * .34, h * .018); } }
async function ornekVideo(konusan, sn = 8, dizi = notalar(sn, 48000), kayma = 0, ad = 'ornek.mp4', en = 540) { const M = await import('mediabunny'), hz = 48000, ses = new AudioBuffer({ length: sn * hz, numberOfChannels: 1, sampleRate: hz }); ses.copyToChannel(dizi, 0);
  if (!await M.canEncodeAudio('aac', { numberOfChannels: 1, sampleRate: hz, bitrate: 96e3 })) (await import('./arac/aac.js')).registerAacEncoder();
  const q = document.createElement('canvas'); q.width = en; q.height = en * 16 / 9; const c = q.getContext('2d'), hedef = new M.BufferTarget(), cik = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: hedef }), g = new M.CanvasSource(q, { codec: 'avc', bitrate: 1e6 }), s = new M.AudioBufferSource({ codec: 'aac', bitrate: 96e3 }); cik.addVideoTrack(g, { frameRate: 15 }); cik.addAudioTrack(s); await cik.start(); await s.add(ses); s.close(); for (let i = 0; i < sn * 15; i++) { sahneCiz(c, en, en * 16 / 9, i / 15 + kayma, konusan); await g.add(i / 15, 1 / 15); } g.close(); await cik.finalize(); return new File([hedef.buffer], ad, { type: 'video/mp4' }); }
// Konuşmaya benzeyen ses: hece hece uğultu, cümle aralarında bir saniyelik susma.
function heceler(sn, hz) { const a = new Float32Array(sn * hz); for (let i = 0; i < a.length; i++) { const t = i / hz, c = t % 3.4, h = c < 2.4 ? Math.max(0, Math.sin(Math.PI * (c % .24) / .2)) : 0; a[i] = .28 * h * (Math.sin(2 * Math.PI * 160 * t) + .5 * Math.sin(2 * Math.PI * (480 + 90 * Math.floor(c / .24)) * t) + .2 * Math.sin(2 * Math.PI * 1500 * t)); } return a; }
function ornekSes() { const hz = 16000, a = notalar(12, hz), b = new DataView(new ArrayBuffer(44 + a.length * 2)), yaz = (p, s) => [...s].forEach((h, i) => b.setUint8(p + i, h.charCodeAt(0))); yaz(0, 'RIFF'); b.setUint32(4, 36 + a.length * 2, true); yaz(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); yaz(36, 'data'); b.setUint32(40, a.length * 2, true); a.forEach((v, i) => b.setInt16(44 + i * 2, v * 32000, true)); return new File([b.buffer], 'ornek.wav', { type: 'audio/wav' }); }
// "Benim için kurgula"yı denemek için üç hazır malzeme.
async function malzeme(tip) { if (!A.DENEME || mesgul) return; mesgul = true; $('odaK').hidden = true; A.bildir('Malzeme hazırlanıyor…'); try { const t = tip === 'konusma' ? 'konus' : tip === 'uc' ? 'gunluk' : 'calip';
    await A.yukle({ ...yeniProje(t, '916'), soz: (tip === 'konusma' ? ['Bugün kısa bir şey anlatacağım', 'Sonuna kadar dinle'] : ['Akşam olur ışık iner', 'Bir şarkı kalır bende']).map((m) => ({ m, t: null })), baslik: 'Deneme çekimi' }, [], null);
    if (tip === 'uc') { const L = []; for (let i = 0; i < 3; i++) L.push(await ornekVideo(i === 1, 5, notalar(5, 48000), i * 2.1, `cekim-${i + 1}.mp4`, 720)); await A.ekle(L); await A.muzKoy(ornekSes(), 'ornek.wav'); }
    else await A.ekle([await ornekVideo(tip === 'konusma', 14, tip === 'konusma' ? heceler(14, 48000) : notalar(14, 48000), 0, `${tip}.mp4`, 720)]);
    git('uc'); A.bildir('Malzeme hazır. “Benim için kurgula”ya dokun.'); } catch (h) { console.error(h); A.bildir('Örnek bu tarayıcıda üretilemedi.'); } finally { mesgul = false; } }
async function ornek(t) { if (!A.DENEME || mesgul) return; mesgul = true; $('odaK').hidden = true; A.bildir('Örnek hazırlanıyor…'); try { const yazi = { calip: ['Akşam olur ışık iner', 'Bir şarkı kalır bende'], konus: ['Bugün kısa bir şey anlatacağım', 'Sonuna kadar dinle'], soz: ['Yol uzun, adım küçük', 'Yine de yürünür'] }[t];
    await A.yukle({ ...yeniProje(t, '916'), soz: yazi.map((m) => ({ m, t: null })), baslik: 'Örnek başlık', dizi: t === 'calip' ? 'Her gün bir şarkı' : '', gun: 3 }, [], null);
    if (t === 'soz') { const q = document.createElement('canvas'); q.width = 720; q.height = 1280; sahneCiz(q.getContext('2d'), 720, 1280, 0, true); await A.ekle([new File([await new Promise((r) => q.toBlob(r))], 'ornek.png', { type: 'image/png' })]); await A.muzKoy(ornekSes(), 'ornek.wav'); } else await A.ekle([await ornekVideo(t === 'konus')]); git('uc'); A.bildir('Örnek hazır.'); } catch (h) { console.error(h); A.bildir('Örnek bu tarayıcıda üretilemedi.'); } finally { mesgul = false; } }
