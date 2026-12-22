/* SİNEMA — gerçek stat fotoğrafının içinde yürüyen kamera. Fotoğraf basit bir 3B kabuğa (tünelin duvarları, çim düzlemi, uzak tribün) yansıtılır; sanal kamera onun içinde ilerler, bu yüzden yakındaki çim uzaktaki tribünden hızlı akar.
   YALNIZ GÖRÜNÜŞ: hiçbir sonuç buradan okunmaz. WebGL2 yoksa ya da hareket azaltılmışsa sahne hiç açılmaz, maç doğrudan başlar. */
import { $, az } from './ekran.js';

/* ---------- fotoğrafların çekim bilgisi (görüntüden ölçüldü, birim: görüntü pikseli; çim yüksekliği g, kameranın zemine uzaklığıdır) ---------- */
export const CEKIM = {
  /* 22 Ara akşam (Opus): maç girişi tüneli GERÇEK fotoğraf (gercek-s1/mekan, The Tunnel of Hope, Udit Kapoor, CC BY-SA 4.0); yapay tünelin sayıları _eski/tunel-gercek-22ara/sinema.js içinde.
     Ölçüldü (masa karesi): zemin raylarının kesişimi = kaçış noktası (900, 575); açıklık (ışık) 762-1070 × 440-768; kesit: ray eğimlerinden a/g 0,81 (sol 0,76 sağ 0,86: kamera biraz solda, model simetrik), tavan t/g 0,70 (açıklığın üst kenarı).
     Telefon karesi aynı fotoğrafın 1,352 katı (kaydırma 585, -125). Varsayım: göz yüksekliği g 1,45 m; f 1450 = kemer aralığı ~0,75 m (ışığa kadar 12 kemer, tünel ~11 m).
     cik: oyuncunun ışığa girdiği uzaklık · yan: oyuncu sırasının yana açıklığı (tünel 2,3 m) · oz: oyuncuların ek uzaklığı (dar açılı telefon karesinde yakın oyuncu ekranı kaplamasın) · ky: yürüyüş sonunda bakış (açıklık ortada kalsın) · yum: ağzın kenar geçişi (gerçek karede ışık kumaşa yumuşak taşar; yapay tünelde 1,2 keskin çerçeve) · isik: çıkış ışığı kazancı (sis zaten parlak, 0,55 düz beyaza patlatıyordu) */
  genis: { b: [1920, 1200], f: 1450, c: [900, 575], a: 1.171, g: 1.45, t: 1.015, uzak: 30, gok: 0, kn: [0, 0], q: [800, 440, 1040, 440, 1070, 476, 1070, 745, 1070, 768, 762, 768, 762, 745, 766, 476], cik: 9.4, yan: .55, oz: .5, ky: .027, yum: 22, isik: .22 },
  dik: { b: [900, 1950], f: 1960, c: [426, 947], a: 1.171, g: 1.45, t: 1.015, uzak: 30, gok: 0, kn: [0, 0], q: [291, 764, 615, 764, 656, 813, 656, 1176, 656, 1207, 240, 1207, 240, 1176, 245, 813], cik: 10.2, yan: .42, oz: 1.5, ky: .027, yum: 30, isik: .22 },
  saha: { b: [1672, 941], f: 1420, c: [836, 592], a: 0, g: .9, t: 0, uzak: 106.5, q: new Array(16).fill(0) },
};

/* ---------- kare profili (22 Ara): saha fotoğrafına bağlı sayılar, birim: fotoğraf pikseli ----------
   Gölgelendiriciye derlemede sabit olarak yazılır, her profilin kendi programı olur. Profil, dokuya verilen resmin adresinden seçilir (sahneKur doku) ve yalnız saha çekiminde kullanılır:
   tünel ile profili olmayan her resim VARSAYILAN programla çizilir. VARSAYILAN = eski yapay karenin (gercek/gece-stadi.webp) elle konmuş sayıları; ürettiği metin eski gölgelendiriciyle bayt bayt aynıdır.
   isik: iki projektörün merkezi · cati: çatı çizgisi, [bitiş x, baş y, son y] parçaları (ilki x=0 noktasından başlar, sonuncusu kenarın ötesine uzar); üstü akşam göğüyle boyanır, altı boyanmaz
   gok: gök renginin turuncuya vardığı satır · flas: tribünde flaş ve ışık bölgesi { y: [üst, tam başı, tam sonu, alt], x: [baş, tam başı] } · mesale: ilk meşalenin x i, sıranın orta y si (aralık 133 piksel)
   duman: meşale dumanının bölgesi { y: [baş, tam başı, tam sonu, son], x: [baş, tam başı] } · cim: yakın çim dokusunun örneklendiği çizgisiz dikdörtgen [x, y, en, boy]
   Çim başına bağlı sayılar (596, 560, 300/760, -500) iki karede aynıdır: CEKIM.saha dikişi 604. satır, Dortmund karesinde ölçülen çim başı 605. satır.
   Dortmund sayıları karenin kendisinden ölçüldü (projektör: doymuş piksel öbeklerinin ağırlık merkezi; çatı: gök eşiğini ilk aşan satır, temiz sütunlarda üç pencerede RANSAC doğrusu;
   parçalar kesişimde birleşir; tribün: koltuk bandı ile pano bandı; çim örneği: beyaz çizgi maskesinden 32 piksel uzak dikdörtgen): _olcum/arka-plan/dortmund_kare_olc.py → dortmund-kare-olcum.json (profil) */
const VARSAYILAN = { isik: [[789, 309], [1599, 86]], cati: [[767, 415, 415], [1535, 407, 322], [1672, 322, 164]], gok: 440, flas: { y: [395, 470, 560, 598], x: [560, 980] }, mesale: [700, 486], duman: { y: [150, 430, 540, 620], x: [430, 760] }, cim: [760, 742, 360, 170] };
export const KARE = {
  'gercek/gece-stadi.webp': VARSAYILAN,
  'gercek-s1/gece-stadi-dortmund.webp': { isik: [[404, 261], [1246, 263]], cati: [[131, 218, 248], [1522, 248, 243], [1672, 243, 203]], gok: 273, flas: { y: [272, 347, 540, 578], x: [0, 1] }, mesale: [590, 495], duman: { y: [159, 439, 549, 629], x: [320, 650] }, cim: [864, 756, 360, 170] },
};
const sy = v => Number.isInteger(v) ? v + '.' : String(v), catiYaz = C => C.map(([x, a, b], i) => { const o = i ? C[i - 1][0] : 0, y = a === b ? sy(a) : `mix(${sy(a)},${sy(b)},${o ? `(q.x-${sy(o)})` : 'q.x'}/${sy(x - o)})`; return i < C.length - 1 ? `q.x<${sy(x)}?${y}:` : y; }).join('');
/* resim → profil: iki adres de sayfanın adresine göre çözülür (ekran.js kunyeAd gibi); tuval ya da profili olmayan resim null döner */
let KAREYOL = null; const yolAdi = u => decodeURI(new URL(String(u), document.baseURI).pathname);
const kareProfili = kay => { const a = kay && (kay.currentSrc || kay.src); if (!a) return null; try { KAREYOL ||= new Map(Object.entries(KARE).map(([y, p]) => [yolAdi(y), p])); return KAREYOL.get(yolAdi(a)) || null; } catch { return null; } };

/* ---------- gölgelendirici ---------- */
const ZEM_V = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const zemF = P => { const F = P.flas, D = P.duman; return `#version 300 es
precision highp float;
uniform sampler2D T;uniform vec2 R,B;uniform vec3 C,H,I;uniform vec4 L,K,G;uniform vec2 Q[8];uniform vec4 Z;uniform vec3 Y;uniform vec4 D;uniform vec2 E;out vec4 o;
/* D tribünde meşale rengi, şiddeti · C kamera · L odak,kayma x,y,yatış · K fotoğrafın odak,merkez,tünel mi · G duvar,zemin,tavan,uzak · H yağmur,sis,flaş · I akşam,tribün ışığı,çıkış ışığı · Z zaman,pozlama,netlik uzaklığı,bulanıklık */
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 al(vec2 q,float b){vec2 u=q/B;if(b<.25)return textureLod(T,u,b).rgb;vec2 e=exp2(b)*.62/B;float l=max(0.,b-.8);return .25*(textureLod(T,u+e*vec2(.38,.92),l).rgb+textureLod(T,u+e*vec2(-.92,.38),l).rgb+textureLod(T,u+e*vec2(.92,-.38),l).rgb+textureLod(T,u+e*vec2(-.38,-.92),l).rgb);}
float cok(vec2 p){float d=dot(p-Q[0],p-Q[0]),s=1.;for(int i=0,j=7;i<8;j=i,i++){vec2 e=Q[j]-Q[i],w=p-Q[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=Q[i].y,p.y<Q[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}return s*sqrt(d);}
float yag(vec2 p,float s,float t){p*=s;p.x+=p.y*.07;float i=floor(p.x),r=h1(vec2(i,7.)),y=p.y*.05-t*(2.3+r)+r*9.,k=h1(vec2(i,floor(y)));y=fract(y);return smoothstep(.07,.0,abs(fract(p.x)-.5-(k-.5)*.6))*smoothstep(0.,.16,y)*smoothstep(.36,.14,y)*step(.5,k);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)*vec2(1.,-1.);float cs=cos(L.w),sn=sin(L.w);p=mat2(cs,-sn,sn,cs)*p;vec3 d=vec3(p/L.x+L.yz,1.),P,c;vec2 q;float tg=d.y>1e-5?(G.y-C.y)/d.y:1e6,ts=G.w-C.z,u=min(tg,ts);
  P=C+d*u;q=K.x*P.xy/P.z+K.yz;bool cim=tg<ts;float net=clamp(abs(1./u-1./Z.z)*Z.w,0.,5.);
  if(K.w>.5){ /* tünel: açıklıktan görünen stat; kenardan taşan yer aynalanır */
    float xl=mix(Q[7].x,Q[6].x,clamp((q.y-Q[7].y)/(Q[6].y-Q[7].y),0.,1.))+5.,xr=mix(Q[2].x,Q[3].x,clamp((q.y-Q[7].y)/(Q[6].y-Q[7].y),0.,1.))-5.;float tas=max(xl-q.x,q.x-xr);if(tas>0.){q.x=q.x<xl?2.*xl-q.x:2.*xr-q.x;q.y+=2.*tas*Y.z*max(0.,Y.y-q.y);}/* kenardan taşan tribün aynı eğimle sürer */q.y=clamp(q.y,Q[0].y+4.,Q[4].y-5.);c=al(q,max(net*.35,2.2*smoothstep(Y.x,Y.x-60.,q.y)))*(1.+I.z*E.y);
    if(H.x>0.){float s=R.y/700.;c+=vec3(.62,.7,.8)*H.x*(yag(p/s,.16,Z.x)*.30+yag(p/s+31.,.3,Z.x*1.1)*.16);}
    float tw=d.x>0.?(G.x-C.x)/d.x:d.x<0.?(-G.x-C.x)/d.x:1e6,tf=d.y>0.?(G.y-C.y)/d.y:(-G.z-C.y)/d.y,tn=max(.05,min(abs(tw),abs(tf)));vec3 W=C+d*tn;vec2 w=K.x*W.xy/W.z+K.yz;float al_=smoothstep(-E.x,E.x,cok(w));
    vec3 n=al(clamp(w,vec2(2.),B-2.),clamp(abs(1./tn-1./Z.z)*Z.w*.5,0.,4.))*(1.-.35*I.z);if(tf<abs(tw)&&d.y>0.){n*=1.+I.z*1.6*smoothstep(G.x,0.,abs(W.x));}
    c=mix(c,n,al_);float ust=length(vec2(p.x,p.y-(K.z-B.y*.5)/K.x*L.x*.2)/R.y);c+=vec3(.55,.66,.8)*I.z*.22*exp(-ust*3.2);
  }else{
    float dis=max(0.,-q.y),alt=max(0.,q.y-B.y);vec2 r=q;if(r.y>B.y)r.y=max(B.y*.72,2.*B.y-r.y);if(r.x>B.x)r.x=2.*B.x-r.x;r.x=abs(r.x);r.y=max(r.y,3.);c=al(r,max(net,dis>0.?4.:0.));
    if(cim){float m=P.z/u,k=smoothstep(1.05,2.6,m)*smoothstep(26.,3.,u)+.35*smoothstep(0.,60.,alt);vec2 t=abs(fract(P.xz*vec2(.31,.23))*2.-1.),e=vec2(${sy(P.cim[0])},${sy(P.cim[1])})+t*vec2(${sy(P.cim[2])},${sy(P.cim[3])});vec3 a=textureLod(T,e/B,max(0.,net-1.)).rgb,b=textureLod(T,e/B,5.).rgb;c*=1.+clamp(dot(a-b,vec3(.33))/(dot(b,vec3(.33))+.02),-.6,1.2)*k*.8;c*=1.-.5*smoothstep(0.,420.,alt);}
    else if(q.y>${sy(F.y[0])}&&q.y<${sy(F.y[3])}&&q.x>${sy(F.x[0])}){vec2 i=floor(q/7.),f=fract(q/7.)-.5;float t=floor(Z.x*5.+h1(i)*9.),r_=h1(i+t*.37);if(r_>1.-.0016*H.z)c+=vec3(.95,.97,1.)*exp(-dot(f,f)*16.);c*=1.+I.y*(.5+.5*gur(q*.03+Z.x*2.))*smoothstep(${sy(F.y[3])},${sy(F.y[2])},q.y)*smoothstep(${sy(F.y[0])},${sy(F.y[1])},q.y)*smoothstep(${sy(F.x[0])},${sy(F.x[1])},q.x);} /* tribünde patlayan flaşlar */
    if(I.x>0.){float ct=${catiYaz(P.cati)},yk=clamp(q.y/${sy(P.gok)},0.,1.);/* ct: çatı çizgisi, altı boyanmaz */vec3 gk=mix(vec3(.10,.14,.31),vec3(.80,.40,.24),pow(yk,1.6));gk=mix(gk,vec3(.50,.30,.40),.35*gur(vec2(q.x*.004+3.,q.y*.018)));float s=I.x*smoothstep(ct+5.,ct-9.,q.y);c=1.-(1.-min(c,vec3(1.)))*(1.-gk*s*.9);if(cim)c*=mix(vec3(1.),vec3(1.1,1.,.93),I.x);}
    if(D.w>0.){ /* meşaleler ve dumanı: yalnız uzak tribünde */
      if(!cim){for(int i=0;i<7;i++){float n=float(i);vec2 l=vec2(${sy(P.mesale[0])}+n*133.+38.*sin(n*7.1),${sy(P.mesale[1])}+46.*sin(n*4.3));float f=.72+.28*sin(Z.x*(23.+n*3.)+n)*sin(Z.x*37.+n*5.),a=length(q-l);c+=(D.rgb*1.1+vec3(.42,.16,.07))*D.w*f*(exp(-a/8.)*4.2+exp(-a/52.)*.95);}
      float du=gur(vec2(q.x*.007+Z.x*.12,q.y*.013+Z.x*.5))*.6+gur(vec2(q.x*.019-Z.x*.1,q.y*.03+Z.x*.85))*.4;c=mix(c,D.rgb*1.15+vec3(.12,.09,.08),D.w*.85*smoothstep(.26,.66,du)*smoothstep(${sy(D.y[0])},${sy(D.y[1])},q.y)*smoothstep(${sy(D.y[3])},${sy(D.y[2])},q.y)*smoothstep(${sy(D.x[0])},${sy(D.x[1])},q.x));}
      else c+=D.rgb*D.w*.16*smoothstep(1000.,596.,q.y);}
    for(int i=0;i<2;i++){vec2 l=i==0?vec2(${sy(P.isik[0][0])},${sy(P.isik[0][1])}):vec2(${sy(P.isik[1][0])},${sy(P.isik[1][1])}),v=q-l;float a=length(v),n=.92+.08*sin(Z.x*9.+float(i)*2.);c+=vec3(.74,.83,1.)*n*(exp(-a/46.)*.22+exp(-abs(v.y)/2.2)*exp(-abs(v.x)/(170.+60.*H.x))*.34+exp(-a/330.)*.10*(1.+2.*H.y));} /* projektör ışıması */
    float uz=1.-exp(-u*(.0025+.018*H.y));vec3 pus=mix(vec3(.20,.25,.31),vec3(.42,.36,.37),I.x)*(.55+.6*H.y);c=mix(c,pus,uz*clamp(.22+.9*H.y,0.,.82)*smoothstep(-500.,560.,q.y));c+=vec3(.10,.13,.16)*(gur(vec2(q.x*.006-Z.x*.10,q.y*.012+Z.x*.03))-.35)*smoothstep(760.,560.,q.y)*smoothstep(300.,560.,q.y)*(.5+H.y);
    if(H.x>0.){float s=R.y/700.;c+=vec3(.62,.7,.8)*H.x*(yag(p/s,.13,Z.x)*.26+yag(p/s+31.,.27,Z.x*1.1)*.18+yag(p/s+77.,.5,Z.x*1.2)*.1);}
  }
  c*=Z.y;float mx=max(c.r,max(c.g,c.b));c=mix(c/max(mx,1.),vec3(1.,.995,.98),smoothstep(.95,2.7,mx));c=mix(c,c*c*(3.-2.*c),.35*step(mx,1.));vec2 v=(gl_FragCoord.xy/R-.5);c*=1.-dot(v,v)*.95;c+=(h1(gl_FragCoord.xy*.71+fract(Z.x)*91.)-.5)*.032;o=vec4(c,1.);
}`; };
const NES_V = `#version 300 es
in vec2 a;uniform vec2 R;uniform vec3 C;uniform vec4 L,N,M;uniform mediump int Y;out vec2 u;out float n;
void main(){u=a;vec2 q=a-.5;vec3 v;n=0.;if(Y==1)v=vec3(q.x*N.w,0.,q.y*N.w*M.x);else{float t=M.w,e=Y==2?0.:a.y*a.y,w=(sin(a.x*7.+t*2.6)*.5+sin(a.x*13.-t*3.4+a.y*4.)*.22)*e;n=(cos(a.x*7.+t*2.6)*.5+cos(a.x*13.-t*3.4+a.y*4.)*.35)*e;v=vec3(q.x*N.w*(1.-.06*e),q.y*N.w*M.x,w*N.w*.07);float c=cos(M.z),s=sin(M.z);v.xy=mat2(c,s,-s,c)*v.xy;c=cos(M.y);s=sin(M.y);v=vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s);n+=sin(M.y)*.9;}
vec3 r=N.xyz+v-C;r.z=max(r.z,.05);vec2 p=(r.xy/r.z-L.yz)*L.x;float c=cos(L.w),s=sin(L.w);p=mat2(c,s,-s,c)*p;gl_Position=vec4(p.x*2./R.x,-p.y*2./R.y,0.,1.);}`;
const NES_F = `#version 300 es
precision highp float;uniform sampler2D T;uniform vec4 W,X;uniform mediump int Y;in vec2 u;in float n;out vec4 o;
/* W ışık rengi, saydamlık · X bulanıklık, pus, arkadan ışık, pozlama */
void main(){if(Y==1){vec2 q=(u-.5)*2.;float d=1.-smoothstep(.15,1.,length(q));o=vec4(0.,0.,0.,d*d*.62*W.a);return;}if(Y==2){o=textureLod(T,u,0.)*W.a*vec4(W.rgb,1.);return;}
vec4 t=textureLod(T,u,X.x);if(X.x>.6){float e=exp2(X.x)/360.;t=.2*(t+textureLod(T,u+vec2(e,0.),X.x)+textureLod(T,u-vec2(e,0.),X.x)+textureLod(T,u+vec2(0.,e),X.x)+textureLod(T,u-vec2(0.,e),X.x));}
float k=1.+n*.26+(.5-u.y)*.34;float ust=textureLod(T,u-vec2(-.012,.022),2.).a;float ken=clamp(t.a-ust,0.,1.);vec3 c=t.rgb*W.rgb*k+t.a*vec3(.75,.86,1.)*ken*X.z;c=mix(c,vec3(.17,.21,.26)*t.a,X.y);o=vec4(c*X.w,t.a)*W.a;}`;

let var_ = null;
export function sinemaVar() { if (var_ === null) { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); var_ = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { var_ = false; } } return var_ && !az(); }

function derle(g, v, f) {
  const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error('sinema: ' + g.getShaderInfoLog(h)); g.attachShader(p, h); }
  g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('sinema: ' + g.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = g.getUniformLocation(p, a); } return { p, u };
}
export const yumus = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
export const kar = (a, b, t) => a + (b - a) * t;
export const cikis = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/* tuval: sahneyi her karede kuran işlevle çalışır. Yavaş cihazda çözünürlük kendiliğinden düşer, hız düşmez */
export function sahneKur(cv) {
  const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) throw new Error('sinema: webgl2 yok');
  const Z = derle(g, ZEM_V, zemF(VARSAYILAN)), N = derle(g, NES_V, NES_F), dok = new Map(), zp = new Map([[VARSAYILAN, Z]]), kp = new Map(), tam = g.createBuffer(), ag = g.createBuffer(), ix = g.createBuffer(); let olcek = Math.min(window.devicePixelRatio || 1, 1.6), yavas = 0, W = 0, H = 0, son = 0; const kareler = [];
  g.bindBuffer(g.ARRAY_BUFFER, tam); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const X = 12, Y = 12, v = [], t = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) v.push(i / X, j / Y); for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const k = j * (X + 1) + i; t.push(k, k + 1, k + X + 1, k + 1, k + X + 2, k + X + 1); }
  g.bindBuffer(g.ARRAY_BUFFER, ag); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ix); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(t), g.STATIC_DRAW); g.enableVertexAttribArray(0);
  const doku = (ad, kay, on) => { if (dok.has(ad)) g.deleteTexture(dok.get(ad)); const d = g.createTexture(); g.bindTexture(g.TEXTURE_2D, d); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, on); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, kay); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); dok.set(ad, d); const p = kareProfili(kay); if (p) { if (!zp.has(p)) zp.set(p, derle(g, ZEM_V, zemF(p))); kp.set(ad, p); } else kp.delete(ad); };
  const boy = () => { const w = Math.max(2, Math.round(cv.clientWidth * olcek)), h = Math.max(2, Math.round(cv.clientHeight * olcek)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } W = w; H = h; };
  return {
    doku, kareler, get olcek() { return olcek; }, get oran() { return cv.clientWidth / Math.max(1, cv.clientHeight); },
    /* o: {cekim, resim, kam:[x,y,z], odak (en başına), kay:[x,y], yat, t, poz, net, bul, yagmur, sis, flas, aksam, tribun, cikis} · L: nesneler, uzaktan yakına sıralanır */
    ciz(o, L = []) {
      const simdi = performance.now(), fark = simdi - son; son = simdi; if (fark < 400) { kareler.push(fark); yavas = fark > 24 ? yavas + 1 : Math.max(0, yavas - .5); if (yavas > 7 && olcek > .5) { olcek *= .75; yavas = 0; } } boy(); g.viewport(0, 0, W, H); const c = CEKIM[o.cekim], F = o.odak * W, lens = [F, o.kay[0], o.kay[1], o.yat || 0];
      g.disable(g.BLEND); const z = o.cekim === 'saha' ? zp.get(kp.get(o.resim)) || Z : Z; g.useProgram(z.p); g.bindBuffer(g.ARRAY_BUFFER, tam); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindTexture(g.TEXTURE_2D, dok.get(o.resim)); const u = z.u; g.uniform2f(u.R, W, H); g.uniform2f(u.B, ...c.b); g.uniform3f(u.C, ...o.kam); g.uniform4f(u.L, ...lens); g.uniform4f(u.K, c.f, c.c[0], c.c[1], o.cekim === 'saha' ? 0 : 1); g.uniform4f(u.G, c.a, c.g, c.t, c.uzak); g.uniform2fv(u.Q, c.q); g.uniform3f(u.Y, c.gok || 0, ...(c.kn || [0, 0])); g.uniform2f(u.E, c.yum ?? 1.2, c.isik ?? .55); /* 22 Ara akşam: tünel ağzı kenar yumuşaklığı (foto pikseli) ve çıkış ışığı kazancı profilden; yapay tünelin değerleri varsayılan */
      g.uniform3f(u.H, o.yagmur || 0, o.sis || 0, o.flas ?? 1); g.uniform3f(u.I, o.aksam || 0, o.tribun || 0, o.cikis || 0); g.uniform4f(u.D, ...(o.mesale || [0, 0, 0, 0])); g.uniform4f(u.Z, o.t, o.poz ?? 1, o.net || 8, o.bul ?? 2); g.drawArrays(g.TRIANGLES, 0, 3);
      if (!L.length) return; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(N.p); g.bindBuffer(g.ARRAY_BUFFER, ag); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ix); const n = N.u; g.uniform2f(n.R, W, H); g.uniform3f(n.C, ...o.kam); g.uniform4f(n.L, ...lens);
      for (const e of L.filter(e => e.sal > .003 && e.yer[2] - o.kam[2] > .3).sort((a, b) => b.yer[2] - a.yer[2])) {
        const z = e.yer[2] - o.kam[2], ya = Math.min(1, (z - .3) / .7) * e.sal; if (e.golge) { g.uniform1i(n.Y, 1); g.uniform4f(n.N, e.yer[0] + .12, c.g - .005, e.yer[2] + .05, e.en * 1.15); g.uniform4f(n.M, .5, 0, 0, 0); g.uniform4f(n.W, 0, 0, 0, ya * e.golge); g.drawElements(g.TRIANGLES, t.length, g.UNSIGNED_SHORT, 0); }
        g.uniform1i(n.Y, e.duz ? 2 : 0); g.bindTexture(g.TEXTURE_2D, dok.get(e.resim)); g.uniform4f(n.N, ...e.yer, e.en); g.uniform4f(n.M, e.boy, e.don || 0, e.yat || 0, o.t + (e.faz || 0)); g.uniform4f(n.W, ...(e.isik || [1, 1, 1]), ya); g.uniform4f(n.X, Math.min(5, Math.abs(1 / z - 1 / (o.net || 8)) * (o.bul ?? 2) * 1.7), 1 - Math.exp(-z * (.006 + .04 * (o.sis || 0))), e.arka || 0, o.poz ?? 1); g.drawElements(g.TRIANGLES, t.length, g.UNSIGNED_SHORT, 0);
      }
    },
    /* dünyadaki nokta ekranda nerede (css pikseli) */
    izdus(o, [x, y, z]) { const r = z - o.kam[2], F = o.odak * cv.clientWidth, a = ((x - o.kam[0]) / r - o.kay[0]) * F, b = ((y - o.kam[1]) / r - o.kay[1]) * F, c = Math.cos(o.yat || 0), s = Math.sin(o.yat || 0); return [cv.clientWidth / 2 + a * c - b * s, cv.clientHeight / 2 + a * s + b * c, F / r]; },
    bit() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/* sahne katmanı: tam ekran, dokununca geçer. kur(kat) → kare(t) işlevi; kare false dönünce biter */
const im = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(s)); i.src = s; });
const belle = new Map(); export const resim = s => { if (!belle.has(s)) belle.set(s, im(s)); return belle.get(s); };
/* 22 Ara: aynı anda TEK sahne. Yeni sahne açılırken eskisi hemen kapanır. Ölçüldü: ilk kurulumdaki yıldız sahnesi sürerken maça çıkılınca iki #sinema üst üste biniyordu; eskisinin kapanışı window.__sinema'yı silip yenisini de düşürüyordu (maç önü hiç görünmüyordu) */
let simdiki = null;
export function oynat(cls, ad, html, hazirla) {
  try { simdiki?.(true); } catch { /* eski sahne zaten kapandı */ }
  return new Promise(tamam => {
    const el = document.createElement('section'); el.id = 'sinema'; el.className = cls; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ad); el.tabIndex = -1; el.innerHTML = `<canvas></canvas><i class="sn-b u"></i><i class="sn-b a"></i>${html}<button class="sn-gec">Geç</button>`; document.body.append(el); document.documentElement.classList.add('sinema-acik'); const once = document.activeElement; el.focus({ preventScroll: true });
    let bitti = false, kr = 0, s = null, t0 = 0; const durma = [0, 0]; /* arka plana geçince sahnenin saati de durur */
    const son = hemen => { if (bitti) return; bitti = true; if (simdiki === son) simdiki = null; cancelAnimationFrame(kr); document.removeEventListener('visibilitychange', gor); document.documentElement.classList.remove('sinema-acik'); const bit = () => { try { s?.bit(); } catch { /* bağlam zaten kapalı */ } el.remove(); }; if (hemen === true) bit(); else { const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }); el.style.pointerEvents = 'none'; a.onfinish = bit; a.oncancel = bit; } try { once?.isConnected && once.focus({ preventScroll: true }); } catch { /* odak yok */ } if (window.__sinema?.son === son) window.__sinema = null; tamam(); }; simdiki = son;
    const gor = () => { if (document.hidden) durma[0] = performance.now(); else if (durma[0]) { durma[1] += performance.now() - durma[0]; durma[0] = 0; } }; document.addEventListener('visibilitychange', gor);
    el.addEventListener('pointerdown', e => { e.preventDefault(); son(); }); el.addEventListener('keydown', e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); son(); } });
    const cok = e => { console.warn(e); son(); }, sure = setTimeout(() => { if (!t0) son(); }, 2500); /* görsel gecikirse maç bekletilmez */
    (async () => {
      s = sahneKur($('canvas', el)); const kare = await hazirla(el, s); if (bitti) return; clearTimeout(sure); t0 = performance.now(); el.classList.add('hazir');
      const z = { s, t: 0, dur: null, son }, don = () => { if (bitti) return; kr = requestAnimationFrame(don); if (document.hidden) return; try { const t = (z.dur ?? null) !== null ? z.dur : (performance.now() - t0 - durma[1]) / 1000; z.t = t; if (kare(t) === false) son(); } catch (e) { cok(e); } };
      window.__sinema = z; don();
    })().catch(cok);
  });
}
