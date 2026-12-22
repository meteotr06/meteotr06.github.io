// ROLLER — Baskan, Yonetici, Kullanici (K-DL9, kullanici 24 Kasim 2026). Tek kapi: ekran, dugme ve gunluk buradan sorar.
//
// KAYNAK: ARASTIRMA-ROL-SAYFALARI.md (Sleeper, ESPN, Yahoo, Fleaflicker, Kickbase) + kullanici karari: yonetici haftayi oynatir, uye ve davet
// islerine bakar, supheli takasi incelemeye alir; KURAL DEGISTIREMEZ. Baskan her yetki. Kullanici yalniz kendi takimi.
// TEK CIHAZDA rol bir DUZEN secimidir, guvenlik degildir (tarayicidan degistirilebilir); gercek yetki cevrimici ligde sunucudan gelir.
// Kayitli kip kodlari korunur (dunyaligi.kip): sahip = Baskan, yonetici = Yonetici, menajer = Kullanici. EKRAN METNINDE KESME YOK.

export const ROLLER = {
  sahip: { ad: 'Başkan', aciklama: 'Ligi kuran. Kuralları koyar, ligleri kurar, gerekirse ligi siler.' },
  yonetici: { ad: 'Yönetici', aciklama: 'Başkanın yardımcısı. Haftayı oynatır, üyelere ve takaslara bakar; kural değiştiremez.' },
  menajer: { ad: 'Kullanıcı', aciklama: 'Yalnız kendi takımını yönetir. Kuralları ve lig günlüğünü okur.' },
};
export const ROL_KODLARI = Object.keys(ROLLER);

const B = ['sahip'], BY = ['sahip', 'yonetici'], HEP = ['sahip', 'yonetici', 'menajer'];
/* eylem -> [ad, yapabilenler, yapamayana sebep] */
export const YETKILER = {
  ligKur: ['Lig kurmak', B, 'Ligi yalnız başkan kurar.'],
  draftBaslat: ['Draftı başlatmak', B, 'Draftı yalnız başkan başlatır.'],
  digerLigler: ['Diğer ligleri kurmak', B, 'Diğer ligleri ve büyük ligi yalnız başkan kurar.'],
  kuralDegistir: ['Kural değiştirmek', B, 'Kuralları yalnız başkan değiştirir; okumak herkese açık.'],
  ligSil: ['Ligi silmek', B, 'Ligi yalnız başkan siler.'],
  haftaOynat: ['Haftayı oynatmak', HEP, ''],                 // tek cihazda herkes; cevrimicide sunucu oynatir (K-DL11)
  takasIncele: ['Takası incelemek', BY, 'Takas incelemesi başkan ve yöneticinin işi.'],
  uyeGor: ['Üye listesini yönetmek', BY, 'Üye işleri başkan ve yöneticinin işi.'],
  gunlukGor: ['Lig günlüğünü görmek', HEP, ''],
};
export const rolAdi = kip => ROLLER[rolu(kip)].ad;
const yetki = e => Object.prototype.hasOwnProperty.call(YETKILER, e) ? YETKILER[e] : null;
const rolu = k => Object.prototype.hasOwnProperty.call(ROLLER, k) ? k : 'sahip';
export function yapabilirMi(kip, eylem) { const y = yetki(eylem); return !!y && y[1].includes(rolu(kip)); }
export function sebep(kip, eylem) { const y = yetki(eylem); return !y || yapabilirMi(kip, eylem) ? '' : y[2]; }

/* LIG GUNLUGU — yalniz EKLENIR (Sleeper: yonetim eylemi mesaji kapatilamaz). Satir: kim (rol), ne, ne zaman (sezon + hafta). */
export const GUNLUK_SINIRI = 300;
export function gunlugeYaz(lig, kip, eylem, metin) {
  if (!lig || !yetki(eylem)) return null;
  if (!Array.isArray(lig.gunluk)) lig.gunluk = [];
  const s = { no: (Number(lig.gunlukNo) || 0) + 1, rol: rolu(kip), eylem, metin: String(metin || ''), sezon: lig.sezon || null, hafta: Number(lig.oynananHafta) || 0 };
  lig.gunlukNo = s.no; lig.gunluk.push(s);
  if (lig.gunluk.length > GUNLUK_SINIRI) lig.gunluk.splice(0, lig.gunluk.length - GUNLUK_SINIRI);
  return s;
}

/** Iki kural nesnesinin FARKI: ['transferVergisi: 0,1 → 0,2', ...] (yalniz yaprak degerler). */
export function kuralFarki(once, sonra) {
  const duz = (o, yol, cikti) => { for (const k of Object.keys(o || {})) { const v = o[k], y = yol ? yol + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) duz(v, y, cikti); else cikti[y] = JSON.stringify(v); } return cikti; };
  const a = duz(once || {}, '', {}), b = duz(sonra || {}, '', {}), f = [];
  for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) if (a[k] !== b[k]) f.push(k + ': ' + String(a[k] === undefined ? 'yok' : a[k]).replace(/\./g, ',') + ' → ' + String(b[k] === undefined ? 'yok' : b[k]).replace(/\./g, ','));
  return f;
}

/* SUPHELI TAKAS — yalniz KAYITTAKI degerle (transfer anindaki piyasa degeri). Alt sinir 0,55: yapay kulup 1,00 tabaninin altina
   inmez ama oyuncunun ihtiyaca gore oznel degeri farkli olabilir; bu bir SUCLAMA degil inceleme kuyrugudur. */
export const TAKAS_ESIGI = 0.55;
export function takasOrani(t) {
  if (!t || t.tur === 'serbest' || !Number.isFinite(Number(t.degerVerilen)) || !Number.isFinite(Number(t.degerIstenen))) return null;
  const n = Number(t.nakit) || 0, a = Number(t.degerVerilen) + Math.max(0, n), b = Number(t.degerIstenen) + Math.max(0, -n);
  return a > 0 && b > 0 ? Math.round(Math.min(a / b, b / a) * 1000) / 1000 : 0;
}
export const takasAnahtari = t => [t.sezon, t.hafta, t.kimdenId, t.kimeId, (t.gidenId || []).join('+'), (t.gelenId || []).join('+'), t.nakit].join('|');
export function supheliTakaslar(lig) {
  const inc = (lig && lig.takasIncelemeleri) || {};
  return ((lig && lig.transferler) || []).filter(t => t && t.tur !== 'serbest' && (t.sezon || null) === (lig.sezon || null))
    .map(t => ({ t, oran: takasOrani(t), anahtar: takasAnahtari(t), inceleme: inc[takasAnahtari(t)] || null }))
    .filter(x => x.oran !== null && x.oran < TAKAS_ESIGI);
}
/** Inceleme sonucu: 'sorunYok' | 'supheli'. Taraf oldugun takasta karar veremezsin (kendi lehine yetki yok). */
export function takasIncele(lig, kip, anahtar, sonuc) {
  if (!yapabilirMi(kip, 'takasIncele')) return { tamam: false, sebep: sebep(kip, 'takasIncele') };
  const x = supheliTakaslar(lig).find(y => y.anahtar === anahtar);
  if (!x) return { tamam: false, sebep: 'Bu takas inceleme listesinde değil.' };
  if (['sorunYok', 'supheli'].indexOf(sonuc) < 0) return { tamam: false, sebep: 'Geçersiz inceleme sonucu.' };
  if (x.t.kimdenId === 'ben' || x.t.kimeId === 'ben') return { tamam: false, sebep: 'Kendi takasın için karar veremezsin.' };
  lig.takasIncelemeleri = lig.takasIncelemeleri || {};
  lig.takasIncelemeleri[anahtar] = { sonuc, rol: kip, hafta: Number(lig.oynananHafta) || 0 };
  gunlugeYaz(lig, kip, 'takasIncele', x.t.kimden + ' ve ' + x.t.kime + ' takası: ' + (sonuc === 'sorunYok' ? 'sorun yok' : 'şüpheli') + ' (denge ' + Math.round(x.oran * 100) + '/100)');
  return { tamam: true };
}

/** Yonetim masasi: BEKLEYEN isler. Her satir gercek bir duruma bakar; "belki vardir" diye is yazilmaz. */
export function bekleyenIsler(lig, kurallar, secenek) {
  const g = [], S = secenek || {};
  if (!lig || !Array.isArray(lig.takimlar)) return [{ onem: 'bilgi', baslik: 'Lig kurulmadı', alt: 'Başkanlık sayfasından lig kurulabilir.' }];
  const toplam = (lig.fikstur || []).length, oy = Number(lig.oynananHafta) || 0;
  if (oy < toplam) g.push({ onem: 'bilgi', baslik: (oy + 1) + '. hafta oynanmadı', alt: 'Toplam ' + toplam + ' haftanın ' + oy + ' tanesi oynandı.' });
  else if (toplam) g.push({ onem: 'bilgi', baslik: 'Sezon bitti', alt: 'Sezon sonu işlemleri Lig sayfasında.' });
  const gerek = Number(((kurallar || {}).kadro || {}).toplam) || 0;
  const eksik = gerek ? lig.takimlar.filter(t => (t.kadro || []).length < gerek) : [];
  if (eksik.length) g.push({ onem: 'uyari', baslik: eksik.length + ' kulübün kadrosu eksik', alt: eksik.map(t => (t.ad || 'Takımım') + ' ' + (t.kadro || []).length + '/' + gerek).join(' · ') });
  const borclu = typeof S.borcKademesi === 'function' ? lig.takimlar.filter(t => S.borcKademesi(t) > 0) : [];
  if (borclu.length) g.push({ onem: 'uyari', baslik: borclu.length + ' kulüp borçta', alt: borclu.map(t => (t.ad || 'Takımım') + ' (kademe ' + S.borcKademesi(t) + ')').join(' · ') });
  const sup = supheliTakaslar(lig).filter(x => !x.inceleme);
  if (sup.length) g.push({ onem: 'uyari', baslik: sup.length + ' takas inceleme bekliyor', alt: 'Denge ' + Math.round(TAKAS_ESIGI * 100) + '/100 altında.' });
  return g;
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function rolSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const tum = Object.keys(YETKILER);
  ok('uc rol; baskan her eylemi yapar', ROL_KODLARI.length === 3 && tum.every(e => yapabilirMi('sahip', e)));
  ok('K-DL9: yonetici kural degistiremez, lig kuramaz/silemez; haftayi oynatir, takas ve uye isine bakar', ['kuralDegistir', 'ligKur', 'ligSil', 'digerLigler', 'draftBaslat'].every(e => !yapabilirMi('yonetici', e)) && ['haftaOynat', 'takasIncele', 'uyeGor', 'gunlukGor'].every(e => yapabilirMi('yonetici', e)));
  ok('kullanici yalniz okur ve oynar', tum.filter(e => yapabilirMi('menajer', e)).join() === 'haftaOynat,gunlukGor', tum.filter(e => yapabilirMi('menajer', e)).join());
  ok('yapamayana her zaman sebep yazilir, yapana yazilmaz; bilinmeyen eylem kapali', tum.every(e => ROL_KODLARI.every(r => yapabilirMi(r, e) ? sebep(r, e) === '' : sebep(r, e).length > 10)) && !yapabilirMi('sahip', 'olmayan') && !yapabilirMi('sahip', 'toString'));
  ok('bozuk kip kodu baskan sayilir (bugunku varsayilan)', rolAdi('zzz') === 'Başkan' && yapabilirMi('zzz', 'ligKur'));
  const L = { sezon: '2026-27', oynananHafta: 3, fikstur: new Array(14).fill({}), takimlar: [{ id: 'ben', ad: 'Ben', kadro: [1, 2] }, { id: 'a', ad: 'A', kadro: [1, 2, 3] }, { id: 'b', ad: 'B', kadro: [1, 2, 3] }] };
  for (let i = 0; i < GUNLUK_SINIRI + 20; i++) gunlugeYaz(L, 'sahip', 'kuralDegistir', 'x' + i);
  ok('gunluk yalniz eklenir, numarasi artar, ' + GUNLUK_SINIRI + ' satirda eskisi duser', L.gunluk.length === GUNLUK_SINIRI && L.gunluk[0].no === 21 && L.gunluk[GUNLUK_SINIRI - 1].no === GUNLUK_SINIRI + 20 && gunlugeYaz(L, 'sahip', 'uydurma', 'x') === null);
  const T = (kimden, kime, v, i, n, ek) => Object.assign({ sezon: '2026-27', hafta: 2, kimdenId: kimden, kimeId: kime, kimden, kime, gidenId: ['p' + v], gelenId: ['q' + i], nakit: n, degerVerilen: v, degerIstenen: i }, ek);
  ok('takas dengesi iki yonlu ve nakitli: 10 karsi 10 = 1; 10+5 karsi 30 = 0,5; ters de ayni', takasOrani(T('a', 'b', 10, 10, 0)) === 1 && takasOrani(T('a', 'b', 10, 30, 5)) === 0.5 && takasOrani(T('a', 'b', 30, 10, -5)) === 0.5);
  ok('deger kaydi olmayan eski takas ve serbest alim listeye GIRMEZ (uydurulmaz)', takasOrani({ nakit: 3 }) === null && takasOrani(T('a', 'b', 1, 30, 0, { tur: 'serbest' })) === null);
  L.transferler = [T('a', 'b', 10, 30, 5), T('ben', 'a', 2, 30, 0), T('a', 'b', 10, 11, 0), T('a', 'b', 1, 30, 0, { sezon: '2025-26' })];
  ok('liste: yalniz bu sezon ve esigin altindakiler', supheliTakaslar(L).length === 2);
  const k1 = takasAnahtari(L.transferler[0]), k2 = takasAnahtari(L.transferler[1]);
  ok('kullanici inceleyemez; kendi takasina karar verilemez; listede olmayan reddedilir', !takasIncele(L, 'menajer', k1, 'sorunYok').tamam && !takasIncele(L, 'sahip', k2, 'sorunYok').tamam && !takasIncele(L, 'sahip', 'yok', 'sorunYok').tamam && !takasIncele(L, 'sahip', k1, 'sil').tamam);
  const once = L.gunlukNo, r = takasIncele(L, 'yonetici', k1, 'supheli');
  ok('yonetici inceler: kayit + gunluk satiri (rol yonetici)', r.tamam && L.takasIncelemeleri[k1].sonuc === 'supheli' && L.gunlukNo === once + 1 && L.gunluk[L.gunluk.length - 1].rol === 'yonetici');
  const is = bekleyenIsler(L, { kadro: { toplam: 3 } }, { borcKademesi: t => t.id === 'b' ? 2 : 0 });
  ok('bekleyen isler gercek durumdan: hafta, eksik kadro, borc, kalan takas (1)', is.length === 4 && /^4\. hafta/.test(is[0].baslik) && /Ben 2\/3/.test(is[1].alt) && /B \(kademe 2\)/.test(is[2].alt) && /^1 takas/.test(is[3].baslik), is.map(x => x.baslik).join(' | '));
  ok('kural farki yalniz degisen yapraklari yazar', kuralFarki({ a: { b: 0.1, c: 1 }, d: [1] }, { a: { b: 0.2, c: 1 }, d: [1] }).join() === 'a.b: 0,1 → 0,2' && kuralFarki({ a: 1 }, { a: 1 }).length === 0);
  const metin = JSON.stringify(ROLLER) + JSON.stringify(YETKILER) + is.map(x => x.baslik + x.alt).join('');
  ok('ekran metninde kesme isareti yok', !/['’]/.test(metin));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
