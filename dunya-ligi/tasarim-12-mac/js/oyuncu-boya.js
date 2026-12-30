 
 
export const GOVDE_KOSE = `
attribute vec4 bilgi; uniform highp sampler2D kisiT; uniform float zaman;
flat varying float vKisi; flat varying vec2 vTur; varying vec2 vUv0; varying vec3 vYer0, vNor0; varying vec2 vEk;
vec4 kisiOku(int s, int k) { return texelFetch(kisiT, ivec2(s, k), 0); }
#if KADEME == 0
attribute float yuzNo; uniform sampler2D yuzT; uniform float yuzOlcek;
vec3 yuzD(int e) { int j = (int(yuzNo + .5) - 1) * 5 + e; return (texelFetch(yuzT, ivec2(j % 1024, j / 1024), 0).xyz * 255. - 128.) / 127. * yuzOlcek; }
#endif
uniform vec2 yumruk; /* x: kimin eli sıkılı (oyuncu sırası), y: ne kadar */
void koseBas(inout vec3 p) {
  vKisi = floor(skinIndex.x / 30. + .001); vTur = vec2(step(5.5, bilgi.x), step(.5, bilgi.w) * step(bilgi.x, 5.5)); vUv0 = uv / 60000.; vYer0 = position; vNor0 = normal; vEk = vec2(bilgi.y, bilgi.w / 255.);
#if KADEME < 2
  { /* parmaklar: herkesin eli hafif kapalı, sevinende yumruk. Parmak bölümü el ekseni boyunca sabit yayla kıvrılır */ float y = p.x < 0. ? -1. : 1.; vec3 e = vec3(.4971 * y, -.8148, .2983), ic = vec3(-.864 * y, -.4963, .0844), q = p - vec3(.588 * y, 1.046, .081); float u = dot(q, e) - .082, ya = length(q - e * dot(q, e));
    if (u > 0. && u < .14 && abs(p.x) > .55 && ya < .09) { float k = abs(vKisi - yumruk.x) < .5 ? mix(.24, 1., yumruk.y) : .24, a = 3.9 * k, R = .095 / a, t = min(u / .095, 1.) * a, h = dot(q, ic); p += e * (R * sin(t) - u - sin(t) * h) + ic * (R * (1. - cos(t)) + (cos(t) - 1.) * h); } }
#endif
#if KADEME == 0
  if (yuzNo > .5) { int k = int(vKisi + .5); vec4 w = kisiOku(4, k); float kp = kisiOku(5, k).x; p += yuzD(0) * w.x + yuzD(1) * w.y + yuzD(2) * w.z + yuzD(3) * w.w + yuzD(4) * kp; vUv0.y += kp * smoothstep(.0015, .006, length(yuzD(4))) * .013; }
#endif
}
/* şortun paçası: uyluk öne kalkınca kumaş gerilip bacağa yaslanır; yoksa arka kenar bacaktan ayrı, sert bir halka gibi sarkar */
void koseSort(inout vec3 p, vec3 uy) {
  if (abs(bilgi.x - 2.) > .5 || p.y > .77) return; float n = length(uy), k = smoothstep(.10, .62, 1. - clamp(-uy.y / max(n, 1e-4), 0., 1.)) * smoothstep(.77, .63, p.y) * .85; if (k <= 0.) return;
  vec2 c = vec2(p.x < 0. ? -.103 : .103, .013), d = p.xz - c; float r = length(d), h = bilgi.y > .5 ? .080 : .083; if (r > h) p.xz = c + d * (mix(r, h, k) / r);
}
/* kumaş havada geri kalır: etek, kol ağzı ve paça hızın tersine 2-3 cm savrulur, gövdenin içine girmez */
void koseSon(inout vec3 p, vec3 nn) {
#if KADEME < 2 && DETAY == 1
  if (bilgi.z > 2.) { int k = int(vKisi + .5); vec3 r = kisiOku(7, k).xyz; float h = kisiOku(5, k).y, e = bilgi.z / 255.; e *= e; vec3 d = r * .0042, m = normalize(nn + vec3(1e-5)); float f = sin(zaman * (9. + h * 1.6) + position.y * 21. + position.x * 13. + vKisi * 2.4) * .5 + sin(zaman * (5.3 + h) + position.z * 26. + vKisi * 4.1) * .5; d += m * f * .0016 * min(h, 8.); float i = min(dot(d, m), 0.); d -= m * i * .85; float n = length(d); if (n > .032) d *= .032 / n; p += d * e; }
#endif
}`;

export const GOVDE_ORTAK = `
#define kisiOku(s, k) texelFetch(kisiT, ivec2(s, k), 0)
flat varying float vKisi; flat varying vec2 vTur; varying vec2 vUv0; varying vec3 vYer0, vNor0; varying vec2 vEk;
uniform highp sampler2D kisiT; uniform sampler2DArray govdeT, kafaT, sacT; uniform sampler2D yaziT, armaT; uniform vec2 yaziGoz, armaVar; uniform float zaman;`;

export const GOVDE_PARCA = `
float puruz = .6, parlak = 1., kumasPay = 0., tenPay = 0., yonGuc = 1.; float gozPay = 0., gozGolge = 1.; float icPay = 0.; vec2 kvK = vec2(0.); float kvG = 0.;
vec3 ac(vec3 c) { return c * c * (c * .3 + .7) ; }          /* sRGB'den doğrusala yakın eğri */
float kare_(float d) { return clamp(.5 - d / max(fwidth(d), 1e-5), 0., 1.); }
float kir_(float v, float p) { return abs(v / p - floor(v / p + .5)) * p; }
float ras(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float gur(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ras(i), ras(i + vec2(1., 0.)), f.x), mix(ras(i + vec2(0., 1.)), ras(i + 1.), f.x), f.y); }
/* kumaşın hareketli kıvrımı (metre): koltuk altından bele çapraz çekme, bel üstünde yığılma. Kişiye göre başka, hareketle yavaşça yer değiştirir */
float kivrim(vec2 p, float t) { vec2 q = p + .035 * vec2(gur(p * 6. + t), gur(p * 6. - t + 9.)); float a = 1. - abs(2. * gur(vec2(q.x * 7.5 + q.y * 4.2, q.y * 2.6 - q.x * 1.3) + t * .7) - 1.), b = 1. - abs(2. * gur(vec2(q.x * 3.1, q.y * 13.) - t * .5) - 1.); return a * a * .0105 + b * b * .0066 * smoothstep(.30, .60, p.y); }
float desen(vec2 q, float d, float n) {
  if (d < .5) return 0.; if (d < 1.5) { float p = .40 / n; return kare_(kir_(q.x, p) - p * .25); } if (d < 2.5) return kare_(kir_(q.x + .018, .036) - .0026); if (d < 3.5) return kare_(abs(q.y - .20) - .045);
  if (d < 4.5) return kare_(abs(q.x * .87 + (q.y - .27) * .49) - .050);          /* çapraz kuşak */
  if (d < 5.5) { float v = q.y - .8 * abs(kir_(q.x, .16) - .0) , k = kir_(v, .066); return kare_(k - .0135) * (.55 + .45 * smoothstep(.62, .10, q.y)); }   /* tonlu oklar */
  return smoothstep(.12, .62, q.y);
}`;

export const GOVDE_RENK = `
int kNo = int(vKisi + .5); vec4 k0 = kisiOku(0, kNo), k1 = kisiOku(1, kNo); vec3 ten = k0.rgb, son = vec3(.5); float icy = clamp(vEk.x, 0., 1.); vec2 yX = dFdx(vYer0.xy), yY = dFdy(vYer0.xy);
if (vTur.x > .5) {
  /* ---- baş ---- */
  const float SAC_ORAN[6] = float[6](.26, .36, 1., .28, .2, .68); /* kafaların saç dokusu 08'e göre ne kadar koyu: sakal aynı renkte kalsın */
  vec3 ham = ac(texture(kafaT, vec3(vUv0, k1.w)).rgb); vec4 k8 = kisiOku(8, kNo); /* k8.x: saç oranı, k8.y: normal katının kayması (0: eski altı kafalık düzen) */ float sacOran = k8.x > 0. ? k8.x : SAC_ORAN[int(k1.w + .5)]; if (k8.x > 0.) ham *= kisiOku(9, kNo).rgb; else if (abs(k1.w - 3.) < .5) ham *= vec3(.92, .90, 1.38); /* kafa 10'un teni öbürlerinden sarıydı: yanak ortancası kafa 08'e eşitlendi */ vec3 a = ham * ten; float isikl = dot(ham, vec3(.2126, .7152, .0722)), sacta = smoothstep(.16, .055, isikl); float yuzde = (1. - smoothstep(.11, .15, abs(vUv0.x - .5))) * smoothstep(.47, .52, vUv0.y) * (1. - smoothstep(.80, .85, vUv0.y)); /* yüzün içinde koyu olan kirpik, kapak ve kaştır: saç çarpanı orada sınırlı, yoksa gözün çevresi parlar */ vec3 sacR_ = ham * mix(k1.rgb, min(k1.rgb, vec3(1.8, 1.7, 1.6)), yuzde) * 1.15; { const vec3 IS = vec3(.2126, .7152, .0722); float z = dot(sacR_, IS) / max(1e-5, dot(vec3(.030, .021, .015) * k1.rgb, IS) * sacOran * 3.3); if (z > .5) sacR_ *= (.5 + .5 * tanh(min((z - .5) * 2., 8.)) /* sınırsız tanh açık tende taşıp geçersiz sayı veriyordu: kulakta bembeyaz nokta */) / z; } /* saç çizgisindeki yarı ten yarı saç benekler çarpanla parlıyordu: saçın kendi ortalamasına göre yumuşak tavan */ a = mix(a, sacR_, sacta);
#if KADEME == 0
  { /* sakal kılı: aşağı uzanan ince çizgi. Ekran noktasından ince kalınca ortalamasına döner: kum gibi durmaz, koşarken titremez */ vec2 kU = vUv0 * vec2(760., 250.); kU.x += gur(vUv0 * 60.) * 5.; float kil = mix(ras(floor(kU)), .5, smoothstep(.35, .95, max(fwidth(vUv0.x) * 760., fwidth(vUv0.y) * 250.))); a = mix(a, vec3(.030, .021, .015) * k1.rgb * sacOran, clamp(vEk.y * (.62 + .5 * kil), 0., .9)); }
  float ag = step(vUv0.x, .2) * step(vUv0.y, .405) * step(.03, vYer0.z) /* örgülü kafanın ensesi atlasın aynı köşesini kullanır: ağız içi yalnız önde */, gz = length(vUv0 - vec2(.2625, .0682)), goz = 1. - smoothstep(.052, .068, gz); { /* göz: akı kenara doğru koyulur, renkli kısmın çevresinde koyu halka, üst kapağın gölgesi yukarıdan iner */
    float ir = 1. - smoothstep(.0165, .0195, gz); vec3 ak = vec3(.80, .765, .735) * mix(1., .50, smoothstep(.022, .050, gz)), renk = kisiOku(3, kNo).rgb * mix(1.30, .42, smoothstep(.0085, .0178, gz));
    gozGolge = 1. - .68 * smoothstep(-.18, .38, vNor0.y); gozPay = goz * (1. - smoothstep(.024, .032, gz)); a = mix(a, ham * mix(ak, renk, ir) * gozGolge, goz); } a = mix(a, ham * mix(vec3(.36, .22, .20), vec3(1.05), smoothstep(.20, .46, ham.g)) + vec3(.085, .024, .021), ag);
  float ter = (1. - max(ag, sacta)) * (1. - vEk.y); puruz = mix(.52, .38, ter * (.35 + .65 * mix(mix(gur(vUv0 * 760.), gur(vUv0.yx * 390. + 7.), .5), .5, smoothstep(.35, .95, max(fwidth(vUv0.x), fwidth(vUv0.y)) * 420.)))); puruz = mix(puruz, .80, max(ag, sacta * (1. - goz))); puruz = mix(puruz, mix(.46, .14, gozPay), goz); parlak = mix(1., .30, max(ag, sacta * (1. - goz))) * mix(1., .45, goz * (1. - gozPay)); { /* göz pınarı ve göz altı kıvrımı mattır: ter parlaması orada beyaz çizgi oluyordu */ vec2 kv = vec2((abs(vUv0.x - .5) - .058) / .034, (vUv0.y - .698) / .026); float kuy = exp(-dot(kv, kv)) * (1. - goz); parlak *= 1. - .82 * kuy; puruz = mix(puruz, .70, kuy); } tenPay = ter * (1. - goz); parlak *= mix(.52, 1., smoothstep(.10, .45, dot(ten, vec3(.2126, .7152, .0722)))); /* koyu tende ter beyaz leke gibi durmasın */
#else
  a = mix(a, vec3(.035, .025, .018) * k1.rgb * sacOran, clamp(vEk.y * .8, 0., .85)); puruz = mix(.50, .82, sacta); parlak = mix(1., .3, sacta); tenPay = 1. - sacta;
#endif
  son = a; yonGuc = .8;
} else {
  /* ---- gövde: kumaşın kendi resmi yalnız gölge ve kıvrım taşır, renk formadan gelir ---- */
  int f = KSATIR + int(k0.w + .5); vec4 cG = kisiOku(0, f), cD = kisiOku(1, f), cK = kisiOku(2, f), cSr = kisiOku(12, f);
  vec3 ham = texture(govdeT, vec3(vUv0, vTur.y)).rgb, ms = texture(govdeT, vec3(vUv0, 2.)).rgb; float kaz = vTur.y, kale_ = kisiOku(3, kNo).w; vec3 lin_ = ac(ham); float gol = kaz > .5 ? ham.g * 1.594 : lin_.g * 2.02; gol = mix(gol, gol * gol, .75); if (kaz < .5) gol = mix(gol, max(gol, .86), smoothstep(1.36, 1.42, vYer0.y) * (1. - smoothstep(.13, .17, abs(vYer0.x))));   /* eldeki yakanın kumaşa basılı koyu izi */ vec3 tm = 1. - ms;
  /* dinlenme duruşunda kol boyunca uzaklık ve kol çevresindeki açı */
  float ax = abs(vYer0.x); vec3 kl = vec3(ax - .21, vYer0.y - 1.428, vYer0.z + .025); const vec3 ku = vec3(.7212, -.6929, .021); float kb = dot(kl, ku); vec3 kd = kl - ku * kb; float ka = atan(kd.z, dot(kd, vec3(.6929, .7212, 0.))), kr_ = length(kd);
  float kolda = kaz > .5 ? smoothstep(.015, .022, kb) * step(kr_, .125) : step(vUv0.y, .5645) * step(.1915, abs(vUv0.x - .5));
  float mF = ms.r * tm.g * tm.b, mS = ms.g * tm.r * tm.b, mC = ms.b * tm.r * tm.g, mY = ms.r * ms.g * tm.b, mB = ms.r * ms.b * tm.g, mK = ms.g * ms.b * tm.r, mE = 0.; if (kaz > .5) { mE = smoothstep(.512, .515, kb) * step(kr_, .22); mF = 1. - mE; mS = mC = mY = mB = mK = 0.; }
#if KADEME > 0
  gol = max(gol, .52); mF = max(mF, (1. - smoothstep(.46, .70, ham.g)) * smoothstep(.30, .24, abs(vYer0.x)) * smoothstep(1.10, 1.16, vYer0.y) * smoothstep(1.40, 1.36, vYer0.y) * (1. - mY) * (1. - mB)); /* hafif gövdede koltuk altı: resmin parçalar arası boşluğu kumaş sayılır */
#endif
  float mT = mF + mS + mC + mY + mB + mK + mE, kum = clamp(mF + mS + mC + mY + mB, 0., 1.) / max(mT, 1.);
  /* gömlek yüzeyinin düz açılımı (metre): çubuk ve bant yan tarafta yayılmaz */
  vec2 q = vec2(kolda > .5 ? ka * .062 : mix(.178 * atan(vYer0.x / .178, max(abs(vYer0.z + .008), .012) / .125), vYer0.x, smoothstep(1.16, 1.34, vYer0.y)), kolda > .5 ? kb + .1 : 1.47 - vYer0.y); vec3 nd = vNor0 / max(length(vNor0), .01);
  float cubuk = step(.5, cG.w) * step(cG.w, 2.5), sirt_ = (1. - kolda) * smoothstep(.010, -.022, vYer0.z); /* çapraz kuşak gerçekte yalnız önde: sırtta numarayı kesmez */
  vec3 c = mix(mix(cG.rgb, cK.rgb, kolda), cD.rgb, desen(q, cG.w, cD.w) * (cG.w > 2.5 && cG.w < 4.5 ? 1. - kolda : 1.) * (cG.w > 3.5 && cG.w < 4.5 ? 1. - sirt_ : 1.));
  /* çubuklu formada numara ve adın altı düz zemin; renk, numaradan daha uzak olan */
  { vec3 nr = kisiOku(9, f).rgb, z_ = distance(cG.rgb, nr) > distance(cD.rgb, nr) ? cG.rgb : cD.rgb; c = mix(c, z_, kare_(abs(vYer0.x) - .150) * kare_(abs(vYer0.y - 1.212) - .168) * cubuk * sirt_ * (1. - step(.5, icy))); }
  float yan_ = (1. - kolda) * smoothstep(.80, .84, abs(nd.x)) * smoothstep(1.36, 1.30, vYer0.y) * (1. - cubuk) /* çubuk yan dikişe kadar sürer */; c = mix(c, kisiOku(5, f).rgb, yan_);
#if KADEME == 0
  { /* koltuk altından eteğe delikli havalandırma parçası: delik 2 mm, aralık 5 mm; uzakta düz görünür */ float fl = (1. - kolda) * smoothstep(.80, .84, abs(nd.x)) * smoothstep(1.33, 1.30, vYer0.y) * smoothstep(.90, .93, vYer0.y); vec2 dg = vec2(vYer0.z, vYer0.y) * 200.; dg.x += .5 * step(1., mod(dg.y, 2.)); float dy = length(fwidth(dg)), dl = smoothstep(.30, .18, length(fract(dg) - .5)) * (1. - smoothstep(.5, 1.4, dy)); c *= 1. - fl * mix(.06, .42 * dl, 1. - smoothstep(.5, 1.4, dy)); }
#endif
  /* omuzdan kol ağzına inen tek geniş şerit */
  c = mix(c, cSr.rgb, cSr.w * kare_(kolda > .5 ? abs(ka * .06) - .0125 : max(abs(vYer0.z + .022) - .0125, max(max(.105 - ax, .15 - nd.y), 1.37 - vYer0.y))) );
  float bsk = 0.; /* ısıyla basılan numara: kumaştan düz ve hafif parlak */
  if (icy < .5) {
    float gz_ = kisiOku(6, kNo).x; if (gz_ > -.5) {
      if (kolda < .5 && nd.z < -.05) { vec2 y = vec2(.5 - vYer0.x / .37, (vYer0.y - 1.035) / .37) /* rakam 27 cm, şortta 12 cm: UEFA 25-35 ve 10-15 cm */; if (all(greaterThan(y, vec2(.01))) && all(lessThan(y, vec2(.99)))) { vec2 g = textureGrad(yaziT, (vec2(mod(gz_, yaziGoz.x), yaziGoz.y - 1. - floor(gz_ / yaziGoz.x)) + y) / yaziGoz, yX / .37 / yaziGoz, yY / .37 / yaziGoz).ra; c = mix(c, mix(kisiOku(10, f).rgb, kisiOku(9, f).rgb, g.x), g.y); bsk = max(bsk, g.y); } }
      else if (kolda < .5 && nd.z > .2) { /* göğüste küçük numara ve kulübün arması; arma resmi yoksa iki renkli sade kalkan */
        vec2 y = vec2(.5 + vYer0.x / .135, (vYer0.y - 1.156) / .135 * .82); /* göğüs numarası gerçekte yalnız milli maçta olur (UEFA): GOGUS_NO açılırsa çizilir */
#ifdef GOGUS_NO
        if (all(greaterThan(y, vec2(.05, .0))) && all(lessThan(y, vec2(.95, .80)))) { vec2 g = textureGrad(yaziT, (vec2(mod(gz_, yaziGoz.x), yaziGoz.y - 1. - floor(gz_ / yaziGoz.x)) + y) / yaziGoz, yX / .135 / yaziGoz, yY / .135 / yaziGoz).ra; c = mix(c, mix(kisiOku(10, f).rgb, kisiOku(9, f).rgb, g.x), g.y); bsk = max(bsk, g.y); }
#endif

        float ay_ = kisiOku(13, f).w; if (ay_ > .5 && (ay_ < 1.5 ? armaVar.x : armaVar.y) > .5) { vec2 u_ = (vYer0.xy - vec2(.078, 1.335)) / .084 + .5; if (all(greaterThan(u_, vec2(.01))) && all(lessThan(u_, vec2(.99)))) { vec4 r_ = textureGrad(armaT, vec2((u_.x + step(1.5, ay_)) * .5, u_.y), yX / .084 * vec2(.5, 1.), yY / .084 * vec2(.5, 1.)); c = c * (1. - r_.a) + r_.rgb; } } else {
        vec2 a = (vYer0.xy - vec2(.078, 1.335)) / .034; float w_ = 1. - .55 * smoothstep(.0, -1.15, a.y) * smoothstep(.0, -1.15, a.y), s_ = max(abs(a.x) - .82 * w_, abs(a.y + .05) - 1.); c = mix(c, kisiOku(10, f).rgb, kare_(s_ * .034)); c = mix(c, mix(kisiOku(9, f).rgb, kisiOku(1, f).rgb, step(0., a.x * a.y)), kare_((s_ + .16) * .034)); } } } }
  /* şort: yan şerit, ön sol bacakta küçük numara, belde büzgü */
  vec3 cS = kisiOku(6, f).rgb; cS = mix(cS, kisiOku(13, f).rgb, kare_(.945 - nd.x * sign(vYer0.x)) * smoothstep(.90, .86, vYer0.y)); { float gz_ = kisiOku(6, kNo).x; vec2 y = vec2(.5 + (vYer0.x - .098) / .13, (vYer0.y - .634) / .13 * .82); if (mS > .5 && gz_ > -.5 && nd.z > .15 && all(greaterThan(y, vec2(.05, .0))) && all(lessThan(y, vec2(.95, .80)))) cS = mix(cS, /* yazı ve kontur renginden şortla parlaklık oranı büyük olan */ (max(dot(kisiOku(10, f).rgb, vec3(.2126, .7152, .0722)), dot(cS, vec3(.2126, .7152, .0722))) + .05) / (min(dot(kisiOku(10, f).rgb, vec3(.2126, .7152, .0722)), dot(cS, vec3(.2126, .7152, .0722))) + .05) > (max(dot(kisiOku(9, f).rgb, vec3(.2126, .7152, .0722)), dot(cS, vec3(.2126, .7152, .0722))) + .05) / (min(dot(kisiOku(9, f).rgb, vec3(.2126, .7152, .0722)), dot(cS, vec3(.2126, .7152, .0722))) + .05) ? kisiOku(10, f).rgb : kisiOku(9, f).rgb, textureGrad(yaziT, (vec2(mod(gz_, yaziGoz.x), yaziGoz.y - 1. - floor(gz_ / yaziGoz.x)) + y) / yaziGoz, yX / .13 / yaziGoz, yY / .13 / yaziGoz).r); }
  vec3 cC = kisiOku(7, f).rgb, cB = kisiOku(8, f).rgb; float cb = vYer0.y + kisiOku(2, kNo).w; cC = mix(cC, cB, kare_(abs(cb - .375) - .011)); cC *= .93 + .07 * smoothstep(-.6, .6, sin(atan(vYer0.z, ax - .117) * 34.));   /* çorap fitili */ cC *= mix(.80, 1., smoothstep(.10, .17, vYer0.y));      /* bilekte ıslaklık */
  vec3 cKr = kisiOku(2, kNo).rgb; if (mK > .3) { /* krampon: koyu taban, bağcık, bilek ağzı, topukta açık parça */ float kx = ax - (.117 + .254 * (vYer0.z + .0145)), tb = 1. - smoothstep(.011, .016, vYer0.y), bg = smoothstep(.55, .8, nd.y) * smoothstep(.021, .017, abs(kx)) * smoothstep(.030, .042, vYer0.z) * smoothstep(.125, .115, vYer0.z); cKr = mix(cKr, mix(cKr * .30, vec3(.70), step(.5, fract(vYer0.z * 90.))), bg * .8); cKr = mix(cKr, cKr * .28, smoothstep(.070, .078, vYer0.y)); cKr = mix(cKr, dot(cKr, vec3(1.)) > 1.2 ? vec3(.10, .11, .12) : vec3(.62), kare_(abs(kx * sign(kx) - .030 + (vYer0.y - .035) * .5) - .0045) * step(vYer0.z, .05) * step(.018, vYer0.y) * .85); { vec2 z_ = vec2(kx, vYer0.z - .02) / vec2(.034, .042), y_ = z_ - floor(z_ + .5); cKr = mix(cKr, mix(vec3(.022), kisiOku(2, kNo).rgb * .55 + .05, smoothstep(-.6, -.9, nd.y) * (1. - smoothstep(.16, .22, length(y_)))), tb); }   /* tabanda krampon dişleri */ cKr = mix(cKr, vec3(.10, .11, .05), .28 * smoothstep(.035, .012, vYer0.y) * gur(vYer0.xz * 60.)); }
  vec3 cE = kisiOku(11, f).rgb; { /* eldiven: açık renk avuç, takım renginde sırt paneli ve bilek bandı */ float sirt = smoothstep(-.1, .1, dot(nd, vec3(sign(vYer0.x) * .864, .4963, -.0844))); vec3 b2 = mix(cG.rgb, cD.rgb, .2); cE = mix(cE, b2, sirt * kare_(abs(kb - .635) - .040)); cE = mix(cE, vec3(.035), kare_(abs(kb - .545) - .017)); cE *= .88 + .12 * smoothstep(.15, .5, gur(vYer0.xy * 220.)); }
  vec3 cY = mix(kisiOku(3, f).rgb, kisiOku(4, f).rgb, kolda); vec3 kar = (c * mF + cS * mS + cC * mC + cY * mY + cB * mB + cKr * mK + cE * mE) / max(mT, 1e-3);
#if KADEME == 0
  /* dikişler: etek, kol ağzı, paça, omuz. Örgü gözü yalnız çok yakında seçilir */
  { float dk = 0.; dk = max(dk, mF * (1. - kolda) * kare_(abs(vYer0.y - .868) - .0011)); dk = max(dk, mS * kare_(abs(vYer0.y - .628) - .0011)); dk = max(dk, mF * kaz * kolda * kare_(abs(kb - .035) - .0012)); kar *= 1. - .28 * dk; vec2 og = vYer0.xy * 1500.; float of_ = 1. - smoothstep(.5, 2.2, length(fwidth(og))); kar *= 1. + of_ * .09 * sin(og.x) * sin(og.y) * kum; }
#if DETAY == 1
  { vec2 kp = kolda > .5 ? vec2(ka * .075, kb + .3) : (mS > .5 ? vec2(atan(vYer0.z, ax - .1) * .1, vYer0.y * .8) : vec2(q.x, q.y)); float t = kisiOku(6, kNo).y + sin(zaman * .9 + vKisi) * .12, g_ = kum * (1. - clamp(mC + mB, 0., 1.)); kvG = g_; vec2 px = dFdx(kp), py = dFdy(kp); if (g_ > .05 && length(px) + length(py) < .05) { float h0 = kivrim(kp, t); kvK = vec2(kivrim(kp + px, t) - h0, kivrim(kp + py, t) - h0) * g_; gol *= 1. - .22 * g_ * (1. - smoothstep(.001, .0105, h0)); } }
#endif
#endif
  vec3 tenR = lin_ * ten; tenR *= mix(1., .72, smoothstep(.012, .0, abs(vYer0.y - .455)) * step(vYer0.y, .5));      /* çorabın bacağı sıktığı yer */
  son = mix(tenR, kar * gol, clamp(mT, 0., 1.)) * (1. - .42 * icy); float kum2 = clamp(mT - mK - mE, 0., 1.);
  puruz = mix(mix(.62, .47, gur(vYer0.xy * 90.)), .78, kum2); puruz = mix(puruz, .36, clamp(mK, 0., 1.)); puruz = mix(puruz, .70, clamp(mE, 0., 1.)); parlak = 1. - .25 * kum2; kumasPay = kum2 * (1. - icy); icPay = kum2 * icy; tenPay = 1. - clamp(mT, 0., 1.); yonGuc = mix(.9, 2.5, kum2); { float b_ = bsk * mF * (1. - icy); puruz = mix(puruz, .56, b_); kumasPay *= 1. - .8 * b_; yonGuc = mix(yonGuc, 1.5, b_); }
}
diffuseColor.rgb = son;`;

 
export const GOVDE_YON_HAFIF = `#if KADEME > 0
{ /* hafif gövdede kumaşın içi ile dışı birleşmiş, köşe yönü etekte ve koltuk altında tersine dönmüş: orada üçgenin kendi yönü */ vec3 e_ = -vViewPosition, ng = normalize(cross(dFdx(e_), dFdy(e_))); if (vTur.x < .5) normal = normalize(mix(ng, normal, smoothstep(.05, .55, dot(ng, normal)))); }
#endif
`;
export const GOVDE_YON = `
${GOVDE_YON_HAFIF}#if KADEME < 2
{ vec3 e = -vViewPosition; vec2 u = vUv0; vec3 q0 = dFdx(e), q1 = dFdy(e); vec2 s0 = dFdx(u), s1 = dFdy(u); vec3 n_ = normal, a = cross(q1, n_), b = cross(n_, q0), t_ = a * s0.x + b * s1.x, bt = a * s0.y + b * s1.y; float dt = max(dot(t_, t_), dot(bt, bt)), sc = dt == 0. ? 0. : inversesqrt(dt);
  vec3 h = (vTur.x > .5 ? texture(kafaT, vec3(u, k1.w + (kisiOku(8, kNo).y > 0. ? kisiOku(8, kNo).y : 6.))).xyz : texture(govdeT, vec3(u, 3. + vTur.y)).xyz) * 2. - 1.; h = mix(vec3(0., 0., 1.), h, smoothstep(.20, .55, h.z)); /* dikişe düşen üçgen resmin boş yerini okur (0,0,0 = ters yüzey): orada gövdenin kendi yönü; koltuk altı ve etek simsiyah kalmaz */ h.xy *= yonGuc; normal = normalize(t_ * sc * h.x + bt * sc * h.y + n_ * h.z);
#if KADEME == 0 && DETAY == 1
  if (kvG > .05) { float d = dot(q0, a); vec3 g = sign(d) * (kvK.x * a + kvK.y * b); normal = normalize(abs(d) * normal - g); }
#endif
}
#endif`;

 
export const GOVDE_ISIK = `{ float ndv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), kn = 1. - ndv; kn *= kn * kn; outgoingLight = max(outgoingLight, diffuseColor.rgb * ((KADEME > 0 ? .30 : .062) * kumasPay + .15 * icPay)); /* hafif gövdede ışık görmeyen koltuk altı üçgeni: çimden ve havadan yansıyan ışık */ /* kumaştan süzülen ışık: şortun ve etek ucunun içi kara delik olmaz */ outgoingLight += (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * kn * (kumasPay * .38 + tenPay * vec3(.24, .07, .03));
#if NUM_SPOT_LIGHTS > 0
  vec3 vv = normalize(vViewPosition), gc = vec3(0.); for (int i = 0; i < NUM_SPOT_LIGHTS; i++) { vec3 ld = normalize(spotLights[i].position + vViewPosition); float ar = max(-dot(normal, ld), 0.), kr = max(-dot(vv, ld), 0.); gc += spotLights[i].color * ar * kr * kr; }
  outgoingLight += gc * material.diffuseColor * RECIPROCAL_PI * (1. - ndv) * gecir * (kumasPay * .60 + tenPay * vec3(.55, .14, .06));
#endif
  float enPar = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (!(enPar < 1e4)) outgoingLight = vec3(.05); else outgoingLight *= min(1., mix(1.7, 1.35, tenPay) / max(enPar, 1e-4)); /* kumaşın ince kenarı da patlayıp bulanık arkaya kıvılcım saçmaz */ /* kulak kıvrımı gibi tek noktada beyaz patlama olmaz */
}`;

 
export const GOVDE_GECIR = `uniform float gecir;`;

export const SAC_RENK = `int kNo = int(vKisi + .5); vec4 k1 = kisiOku(1, kNo); vec4 h_ = texture(sacT, vec3(vUv0, kisiOku(6, kNo).w)); diffuseColor = vec4(ac(h_.rgb) * k1.rgb, h_.a); puruz = .74; parlak = .35;`;
