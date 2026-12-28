// Telefonun kendi kulağı (Android'de asıl yol; iPhone'da yedek) ve ağzı. Ses hiçbir yere kaydedilmez. Kulak her dokunuşta yeni kurulur ve TEK söz dinler, kendiliğinden yeniden açılmaz.
// Muhittin'in adı ve yanlış duyulan biçimleri: bilgisayar sayfasındaki konus.js ile aynı liste, yalnız sözün başında aranır (sınama eşit mi diye bakar). Geriye bakan düzenli ifade yok: eski iPhone'da bütün sayfa açılmıyor
export const AD = /^(?:hey |selam |ya |lan |oğlum |abi )?(?:m[uüoöıiae]?[hğ]+[iıİIeau]?[tdb]+[iıİIe]n|[ou]r[hğ]?[iı]tt?in|m[ou]d?bin|m[uü]ht[ae]r?in|m[uü]hteşin|m[uü]fitt?in|m[uü]httin|mitt?in|butt?in|muhitin|m[uü][td]{1,2}[iı]n|moit|muyittin|nuhittin|buhittin)(?:im|ciğim|cim|[' ’]?[ea])?(?![a-zçğıöşü])[\s,.!?]*/i;
export const Tanima = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const NEDEN = {
  'not-allowed': 'Mikrofon izni kapalı. Tarayıcının ayarlarından bu siteye mikrofon izni ver.',
  'service-not-allowed': 'Bu tarayıcı konuşmayı yazıya çeviremiyor.',
  'audio-capture': 'Mikrofonu açamadım, başka bir uygulama kullanıyor olabilir.',
  'language-not-supported': 'Bu tarayıcıda Türkçe konuşma yok.',
  network: 'Konuşmayı yazıya çeviren hizmete ulaşamadım.',
  sonucsuz: 'Seni duyamadım.',
};
const BEKLE_MS = 6000;          // bu sürede hiç yazı gelmezse tanıyıcı ölü sayılır (iPhone'da görülüyor)
const YARIM = /(?:^| )(?:ve|ile|ama|çünkü|için|bir|bu|şu|ya da|veya|yani|sonra|gibi|bana|mesela|şey|eğer)$/;          // cümle bitmemiş: biraz daha beklenir
export const beklenen = (y) => (YARIM.test(y.toLocaleLowerCase('tr').trim()) ? 2000 : 900);
export function birlestir(L) {          // bazı Android'ler her parçada cümleyi baştan yazar: öncekini içeren parça onun yerine geçer
  let y = ''; for (const p of L.map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)) y = !y || p.toLocaleLowerCase('tr').startsWith(y.toLocaleLowerCase('tr')) ? p : y.toLocaleLowerCase('tr').endsWith(p.toLocaleLowerCase('tr')) ? y : y + ' ' + p; return y;
}
const sozler = (s) => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
export function yanki(y, soylenen, ms) {          // az önce kendi söylediğinin mikrofona dönen ucu mu
  const a = sozler(y), son = sozler(soylenen).slice(-14).join(' '); return ms < 2500 && a.length > 1 && (' ' + son + ' ').includes(' ' + a.join(' ') + ' ');
}

export class Kulak {          // bildir: { ara(yazi), soz(yazi), sessiz(), dustu(neden, tur) }
  constructor(bildir) { this.b = bildir; this.rec = null; this.saat = this.sinir = this.olu = 0; this.hizli = 0; this.yazi = ''; }
  get acik() { return !!this.rec; }
  ac() {
    this.kapat(); const ST = Tanima(); if (!ST) { this.b.dustu(NEDEN['service-not-allowed']); return false; }
    const r = this.rec = new ST(), bas = performance.now(); let bitti = false; this.yazi = '';
    const bitir = () => {
      if (bitti || r !== this.rec) return; bitti = true; const y = this.yazi; this.kapat(); this.hizli = !y && performance.now() - bas < 900 ? this.hizli + 1 : 0;
      if (this.hizli >= 3) { this.hizli = 0; return this.b.dustu(NEDEN.network, 'network'); } if (y) this.b.soz(y); else this.b.sessiz();
    };
    this.bitir = () => { if (r !== this.rec) return; try { r.stop(); } catch { /* başlamamış */ } clearTimeout(this.saat); this.saat = setTimeout(bitir, 900); };          // stop'tan sonra olay gelmezse de söz kaybolmaz
    r.lang = 'tr-TR'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = (e) => { if (r !== this.rec || bitti) return; const y = birlestir([...e.results].map((s) => s[0].transcript)); if (!y || y === this.yazi) return; this.yazi = y; this.b.ara(y); clearTimeout(this.olu); clearTimeout(this.saat); this.saat = setTimeout(() => this.bitir(), beklenen(y)); };
    r.onerror = (e) => { if (r !== this.rec || !NEDEN[e.error]) return; this.kapat(); this.b.dustu(NEDEN[e.error], e.error); };
    r.onend = bitir; this.sinir = setTimeout(() => this.bitir && this.bitir(), 20000); this.olu = setTimeout(() => { if (r !== this.rec || this.yazi) return; this.kapat(); this.b.dustu(NEDEN.sonucsuz, 'sonucsuz'); }, BEKLE_MS);
    try { r.start(); } catch { this.kapat(); this.b.dustu(NEDEN['audio-capture'], 'audio-capture'); return false; } return true;
  }
  kapat() { clearTimeout(this.saat); clearTimeout(this.sinir); const r = this.rec; this.rec = null; this.bitir = null; clearTimeout(this.olu); if (r) { r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch { /* başlamamış */ } } }
}

export class Agiz {
  static tercih = { hiz: 1.04, kalin: 1, ad: '', erkek: false };          // ayarlardan gelir
  constructor() { this.no = 0; this.konusuyor = false; this.vur = 0; this.dedi = ''; this.bitti = -9e9; this.duzey = this.duzey.bind(this); }
  static sesler() { return window.speechSynthesis?.getVoices() || []; }
  static erkek(v) { return !!v && /Ahmet|\b(male|erkek|cem|tolga)\b|tr-x-(ama|tmc)/i.test(v.name + ' ' + v.voiceURI); }          // Android'de Google'ın erkek sesleri: ama, tmc
  static sec() { const L = Agiz.sesler().filter((v) => /^tr/i.test(v.lang)); return (Agiz.tercih.ad && L.find((v) => v.name === Agiz.tercih.ad)) || L.find((v) => /Ahmet/i.test(v.name)) || L.find((v) => Agiz.erkek(v)) || L.find((v) => v.localService) || L[0] || null; }
  static yok() { return !window.speechSynthesis || Agiz.sesler().length > 0 && !Agiz.sec(); }          // telefonda Türkçe ses kurulu değil: yabancı sesle okutulmaz
  hazirla() { if (window.speechSynthesis && !this.acildi) { this.acildi = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'tr-TR'; speechSynthesis.speak(u); } }          // telefon sesi ilk kez yalnız dokunuşla açar
  soyle(soz, bitti, sessiz) {          // sessiz: telefon okumaya hiç başlamadıysa bir kez çağrılır
    this.sus(); const no = ++this.no; if (Agiz.yok() || !soz) return bitti();
    this.konusuyor = true; this.dedi = soz; let bekci = 0, i = -1, duyuldu = false; setTimeout(() => { if (no === this.no && !duyuldu && sessiz) sessiz(); }, 2500); const L = soz.match(/[^.!?…]+[.!?…]*\s*/g) || [soz], ses = Agiz.sec();
    const son = () => { if (no !== this.no) return; clearTimeout(bekci); this.konusuyor = false; this.bitti = performance.now(); bitti(); };
    const sira = () => {
      if (no !== this.no) return; clearTimeout(bekci); if (++i >= L.length) return son();
      const u = this.u = new SpeechSynthesisUtterance(L[i].replace(/re[ğg]is/gi, 'reyis')); let gecti = false; const gec = () => { if (!gecti) { gecti = true; sira(); } };
      u.lang = 'tr-TR'; if (ses) u.voice = ses; u.rate = Agiz.tercih.hiz; u.pitch = Math.max(.5, Agiz.tercih.kalin * (Agiz.tercih.erkek || Agiz.erkek(ses) ? 1 : .8));          // telefon yalnız kadın sesi veriyorsa kalınlaştırılır
       u.onstart = u.onboundary = () => { duyuldu = true; this.vur = performance.now(); }; u.onend = gec; u.onerror = son;
      bekci = setTimeout(gec, 5000 + L[i].length * 170); speechSynthesis.speak(u);          // olay gelmezse de sıra ilerler
    }; sira();
  }
  duzey() { if (!this.konusuyor) return 0; const t = (performance.now() - this.vur) / 1000; return Math.max(.16 + .12 * Math.sin(performance.now() / 95), .8 * Math.exp(-t / .2)); }
  sus() { this.no++; if (this.konusuyor) this.bitti = performance.now(); this.konusuyor = false; if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }
}
