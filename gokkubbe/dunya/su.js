/* BOGAZ VE DENIZ: tek golgelendirici islevi (suRengi) + kiyi haritasi. dunya.js'in yer boyamasina baglanir (BAGLAMA.md); baska dosyaya bel baglamaz.
   GERCEK (kaynagi ARASTIRMA-GERCEKCILIK-25ARA.md): deniz egiminin dagilimi Cox-Munk 1954 (egim karesi = 0,003 + 0,00512 x ruzgar), Fresnel dik bakista %2. Derin su dalgasi: acisal hiz = kok(9,81 x 2pi/boy).
   AYAR (olculmedi, goze gore): dalga yuksekligi, kiyi rengi, lamba parlakligi ve renkleri, kopru isiklarinin rengi. Kiyidaki lambalarin yeri URETILMISTIR; sehrin nerede isikli oldugu uydu fotografinin grisinden TAHMIN edilir.
   Yansima dokusu YOK: su noktasindan bakis yonunde kiyi haritasinda ilerlenir, ilk kiyidaki lambalarin ve kopru lambalarinin aynadaki yeri hesapla bulunur, dalga egimi onu dikine uzatip titretir. Ek cizim cagrisi 0. */

export const SU_N = { 1: 512, 2: 1024 };   /* kiyi haritasinin kenari: telefon 0,5 MB, bilgisayar 2 MB (RG8, kucultme zinciri yok) */
/* kopru.js KOPRULER ile ayni olculer: [orta x, orta z, yon x, yon z], [yari aciklik, tabliye, kablonun tepesi, kablonun en alcak yeri] */
const KOP = [[-1040, 2580, -370, 3410, 1074, 67, 164, 71], [920, -2080, 2008, -2178, 1090, 67, 155, 70], [4770, -14992, 5982, -14280, 1408, 78, 308, 84]].map(([ax, az, bx, bz, L, t, u, a]) => { const b = Math.hypot(bx - ax, bz - az); return { A: [(ax + bx) / 2, (az + bz) / 2, (bx - ax) / b, (bz - az) / b], B: [L / 2, t, u, a] }; });
/* suA: x gunes pariltisi, y dalga, z kiyi rengi, w gece yansimasi (her biri 0 = kapali, 1 = olagan). suKR: koprunun kablo isiginin rengi (0,0,0 = kapali); suKY: yol lambasi */
export const SU_UN = { suKiyi: { value: null }, suA: { value: null }, suKA: { value: null }, suKB: { value: null }, suKR: { value: null }, suKY: { value: null } };

/* al: { gok: r yonunun yansiyan gogunu veren GLSL ifadesi, gunR, gokR, gece: GLSL ifadeleri }. Cagirmadan once gurultu, su, foto, kutu, zaman, gunYon bildirilmis olmali */
export const suGlsl = ({ gok, gunR, gokR, gece }) => `
#ifndef SU_K
#define SU_K 0
#endif
#if SU_K>0
uniform sampler2D suKiyi; uniform vec4 suA; uniform vec4 suKA[3]; uniform vec4 suKB[3]; uniform vec3 suKR[3]; uniform vec3 suKY;
const vec2 SRZ=vec2(-.5,.866), SRD=vec2(-.866,-.5);   /* poyraz: 30 dereceden eser (ruzgar.js), SRZ gittigi yon */
#define SU_T(p,g1,g2) textureGrad(gurultu,p,g1,g2)
float suH(vec2 c){ vec3 p=fract(vec3(c.xyx)*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
/* x: en yakin kiyiya metre (en cok 2600), y: o kiyinin isigi 0-1 */
vec2 suKiy(vec2 p){ vec2 k=textureLod(suKiyi,(p-kutu.xy)/kutu.zw,0.).rg; return vec2(k.r*k.r*2600.,k.g); }
/* egim dagilimi: eg.x bakis boyunca, eg.y yana. Olculen deniz egimi (Cox-Munk) iki yone de yayilir; yana dar tutulmasi AYAR: izler tek tek secilsin */
float suEgim(vec2 de,vec2 d,vec2 eg){ float a=dot(de,d), b=de.y*d.x-de.x*d.y; return exp(-a*a/eg.x-b*b/eg.y)*inversesqrt(eg.x*eg.y); }
/* bir isigin sudaki parlamasi: l isiga giden yol (metre), V bakis, d bakisin yatay yonu, mS dalga egimi */
float suNokta(vec3 l,vec3 V,vec2 d,vec2 mS,vec2 eg){ float d2=dot(l,l); vec3 h=normalize(l*inversesqrt(d2)-V); float hy=max(h.y,.3), f=1.-clamp(dot(h,-V),0.,1.), f2=f*f, y2=hy*hy; return (.02+.98*f2*f2*f)*suEgim(h.xz/hy-mS,d,eg)/(y2*y2*(d2+22500.)); }
vec3 suSik(vec3 c){ float m=max(c.r,max(c.g,c.b)); return c*(1.15*(1.-exp(-m/1.15))/max(m,1e-4)); }   /* rengi bozmadan tavana yumusak oturur */

#ifndef DIS
vec3 suGece(vec2 q,vec3 V,float L,vec2 mS,vec2 eg,vec2 ky){
  float yl=max(length(V.xz),.001), tv=-V.y/yl, on=1.-smoothstep(.34,.70,tv); vec3 c=vec3(1.,.60,.28)*ky.y*(.020*exp(-ky.x/45.)+.007*exp(-ky.x/260.));   /* kiyi isiginin suya sacilmasi */
  if(on<=0.) return c; vec2 d=V.xz/yl, k=ky; float pay=1./(12.57*max(-V.y,.05)), t=max(ky.x,12.), mb=dot(mS,d), yg=sqrt(3.1416*eg.y), kal=1.-smoothstep(9000.,26000.,L);
  /* bakis yonunde ilk kiyi: harita uzaklik verdigi icin adim kiyiya carpmaz */
#if SU_K>1
  for(int i=0;i<8;i++){
#else
  for(int i=0;i<5;i++){
#endif
    if(t>5600.) break; k=suKiy(q+d*t); if(k.x<14.) break; t+=k.x*1.2+5.; }
  float var=(1.-smoothstep(20.,120.,k.x))*(1.-smoothstep(3600.,5600.,t))*k.y; vec3 g=vec3(0.);
  if(var>.004){
    const float C=58.; vec2 S=q+d*(t+16.), p=S/C-.5, c0=floor(p); vec3 tek=vec3(0.); float yay=sqrt(eg.y)*(t*tv+11.), top=smoothstep(.16,.46,yay/C); top=max(top,1.-kal);
    /* tek tek lambalar: cevredeki dort goz */
    if(top<1.) for(int i=0;i<4;i++){ vec2 e=c0+vec2(i&1,i>>1); float h1=suH(e), h2=suH(e+71.3), h3=suH(e+19.7); vec2 lp=(e+.5+(vec2(h2,h3)-.5)*.6)*C; float gu=h1*h1*h1*3.6, uz=1.-smoothstep(.45,1.05,length(lp-S)/C);
      vec3 r=h2<.70?vec3(1.,.57,.23):h2<.90?vec3(1.,.86,.66):h2<.95?vec3(.45,.85,1.):vec3(1.,.22,.14); tek+=r*(gu*uz*suNokta(vec3(lp.x-q.x,7.+13.*h3,lp.y-q.y),V,d,mS,eg)); }
    /* yakinda ve cok uzakta lambalar birbirine karisir: ayni toplam isik, cizgi kaynak olarak */
    vec3 du=vec3(d.x*t,11.,d.y*t); float ci=yg*(t*tv+11.)/C*.95; vec3 ort=vec3(1.,.64,.32)*suNokta(du,V,d,d*mb,eg)*ci;
    /* yamactaki pencereler: daha yuksekte, suda daha uzun iz */
    du.y=46.; ort+=vec3(1.,.74,.46)*suNokta(du,V,d,d*mb,eg)*yg*(t*tv+46.)/C*.30;
    g+=mix(tek+ort*.18,ort,top)*var*1500.;
  }
  /* kopruler: bakis duzleminin kopru eksenini kestigi yer hesapla bulunur; doku okumaz */
  for(int i=0;i<3;i++){ vec4 A=suKA[i], B=suKB[i]; vec2 r=A.xy-q; float pa=d.x*A.w-d.y*A.z; if(abs(pa)<.06||dot(r,r)>3.6e7) continue; float tk=(r.x*A.w-r.y*A.z)/pa, s=(r.x*d.y-r.y*d.x)/pa, as=abs(s)/B.x; if(tk<4.||tk>4500.||as>1.12) continue;
    float uc=(1.-smoothstep(.88,1.12,as))*(1.-smoothstep(250.,1500.,tk-t))*(1.-smoothstep(3000.,4500.,tk)), yolY=B.y+10.-4.*as*as, ya=sqrt(eg.y)*(tk*tv+yolY)/abs(pa), N0=34., tp=max(smoothstep(.16,.46,ya/N0),1.-kal), j=floor(s/N0); vec3 du=vec3(d.x*tk,yolY,d.y*tk); vec2 mD=d*mb;
    float cz=suNokta(du,V,d,mD,eg)*yg*(tk*tv+yolY)/(N0*abs(pa)), te=0.; if(tp<1.) for(int m=0;m<2;m++){ vec2 lp=A.xy+A.zw*((j+float(m))*N0); te+=suNokta(vec3(lp.x-q.x,yolY,lp.y-q.y),V,d,mS,eg); }
    g+=suKY*mix(te,cz,tp)*uc*3000.;
    float ky2=B.w+(B.z-B.w)*min(as*as,1.); du.y=ky2; g+=suKR[i]*suNokta(du,V,d,mD,eg)*yg*(tk*tv+ky2)/(N0*abs(pa))*uc*(1.-smoothstep(.98,1.02,as))*1600.; }
  return c+suSik(g*pay)*on; }
#endif

/* SUYUN RENGI (pus haric). q: xz metre, uv: harita yeri, w0: su maskesi, L: uzaklik, V: bakis, gx gy: q'nun ekran turevleri, gg: bulut golgesi (1 acik gunes) */
vec3 suRengi(vec2 q,vec2 uv,float w0,float L,vec3 V,vec2 gx,vec2 gy,float gg){
  float t=zaman, s=1.-smoothstep(200.,14000.,L), fp=sqrt(max(dot(gx,gx),dot(gy,gy))); vec3 GU=${gunR}, GO=${gokR}; float GE=${gece};
#ifdef DIS
  vec2 ky=vec2(mix(2600.,0.,smoothstep(.50,.985,1.-textureLod(su,uv,4.).r)),0.);
#else
  vec2 ky=suKiy(q);
#endif
  float acik=smoothstep(120.,1900.,ky.x); vec2 rq=vec2(dot(q,SRZ),dot(q,SRD)), rx=vec2(dot(gx,SRZ),dot(gx,SRD)), ry=vec2(dot(gy,SRZ),dot(gy,SRD));
  /* ruzgar yamalari ve ruzgar boyunca uzayan seritler: sert esen yer koyu ve mat, dingin yer gogu aynalar */
  vec4 u=SU_T(q/900.+t*.002,gx/900.,gy/900.);
#if SU_K>1
  float rz=SU_T(q/5200.+t*.0006,gx/5200.,gy/5200.).r*.55+SU_T(q/1500.-t*.001,gx/1500.,gy/1500.).g*.45, sr=SU_T(rq/vec2(1900.,150.)+vec2(-t*.002,0.),rx/vec2(1900.,150.),ry/vec2(1900.,150.)).r;
  float yama=smoothstep(.36,.64,rz)*.72+smoothstep(.42,.62,sr)*.28;
#else
  float yama=smoothstep(.36,.64,SU_T(q/3100.+t*.0008,gx/3100.,gy/3100.).r)*.72+smoothstep(.42,.62,u.r)*.28;
#endif
  /* 1. OLCEK: ruzgar cirpintisi, tepeleri ruzgara dik uzar ve ruzgarla yurur */
  const vec2 o1=vec2(64.,112.), o2=vec2(17.,29.); vec2 a=SU_T(rq/o1+vec2(-t*.038,t*.004),rx/o1,ry/o1).ba-.5, b=SU_T(rq/o2+vec2(-t*.085,-t*.011),rx/o2,ry/o2).ba-.5;
  vec2 e=(a+b*.8)*vec2(1.,.58)*.80*s*(.45+1.05*yama)*mix(.80,1.12,acik);
  /* 2. OLCEK: uzun dalga (52, 33, 21 m), kiyidan uzaklastikca buyur; Bogaz'da cok az, Marmara'da belirgin */
  float gu=mix(.010,.050,acik)*(.45+1.1*u.g), fa=u.r*8.; vec3 bo=vec3(52.,33.,21.), kk=6.2832/bo, sn=(1.-smoothstep(vec3(.06),vec3(.26),fp/bo)), fz=vec3(rq.x,rq.x*.94+rq.y*.34,rq.x*.91-rq.y*.41)*kk-sqrt(9.81*kk)*t+vec3(fa,fa*1.7,-fa*1.3), eg3=cos(fz)*sn*vec3(1.,.95,.8)*gu;
  e+=vec2(eg3.x+eg3.y*.94+eg3.z*.91,eg3.y*.34-eg3.z*.41); e*=suA.y; e+=(u.ba-.5)*.05;
  vec3 m=normalize(vec3(SRZ.x*e.x+SRD.x*e.y,1.,SRZ.y*e.x+SRD.y*e.y)); vec2 mS=m.xz/m.y; float eg=mix(.030,.0085,s)*mix(.55,1.35,yama)*mix(.85,1.1,acik);
  /* gogun yansimasi */
  float cs=max(dot(-V,m),.02), Fr=.02+.98*pow(1.-cs,5.)*mix(.55,1.,s); vec3 r=reflect(V,m); r.y=abs(r.y)+.02; r=normalize(r); vec3 Y=${gok}; Y*=mix(1.13,.84,yama*(1.-.4*s));
  /* suyun kendi rengi: uydu fotografinin 640 m'lik ortalamasi + kiyida sig ve bulanik su. Sinir duz cizgi olmasin diye gurultuyle oynar */
  vec3 F1=textureLod(foto,uv,6.).rgb; float pf=max(max(F1.r,F1.g),F1.b); vec3 dip=mix(vec3(.012,.052,.075),F1*min(1.1,.17/max(pf,.001)),.22)*mix(1.26,.82,yama);
  float kd=max(ky.x+(u.g-.5)*150.,0.), sg=exp(-kd/70.), bl=exp(-kd/330.); dip=mix(dip,mix(vec3(.048,.185,.175),vec3(.036,.112,.100),ky.y),clamp((sg*.70+bl*.34)*suA.z,0.,1.));
  vec3 c=dip*(1.-Fr)*(GO*1.25+GU*gunYon.y*.85*gg)+Y*Fr;
  /* GUNES YOLU: ayni egim dagilimindan; gunes alcaldikca kendiliginden uzar. Yakinda tek tek pirilti, uzakta kesintisiz bant */
  vec3 hh=normalize(gunYon-V); float hy=max(hh.y,.3), Fh=.02+.98*pow(1.-max(dot(hh,-V),0.),5.); float yl=length(V.xz), ya=smoothstep(.25,.75,yl); vec2 dh=V.xz/max(yl,.001), eg2=vec2(eg*mix(1.,mix(1.15,2.6,s),ya),eg); float par=Fh*5.*suEgim(hh.xz/hy-mS,dh,eg2)/3.1416/(4.*max(-V.y,.06)*hy*hy*hy*hy);
  if(par>.012){ float kes=1.-smoothstep(.9,4.5,fp), K=1.;
    if(kes>.01){ vec2 q1=rq/vec2(9.,13.)+vec2(-t*.16,t*.03);
      float n1=SU_T(q1,rx/vec2(9.,13.),ry/vec2(9.,13.)).g;
#if SU_K>1
      n1=n1*.55+SU_T(rq.yx/vec2(5.3,4.1)+vec2(t*.05,-t*.23),rx.yx/vec2(5.3,4.1),ry.yx/vec2(5.3,4.1)).g*.45;
#endif
      float es=mix(.60,.47,clamp(par*.35,0.,1.)); K=mix(1.,.28+3.9*smoothstep(es,es+.11,n1),kes); }
    par*=K; par=mix(.32,.10,GE)/max(max(GU.r,max(GU.g,GU.b)),.05)*2.2*(1.-exp(-.5*log(1.+par*1.5))); c+=GU*par*gg*suA.x; }
#ifndef DIS
  if(GE>0.&&suA.w>0.) c+=suGece(q,V,L,mS,vec2(eg2.x*1.1,eg*.55),ky)*GE*smoothstep(.30,1.,GE)*suA.w;
#endif
#if SU_K>1
  float kb=smoothstep(.62,.85,yama)*smoothstep(.05,.5,acik)*(1.-smoothstep(500.,2600.,L)); if(kb>.01){ float z1=SU_T(rq/vec2(26.,9.)+vec2(-t*.05,0.),rx/vec2(26.,9.),ry/vec2(26.,9.)).g; c=mix(c,vec3(.72,.76,.77)*(GO*1.2+GU*gunYon.y*1.6),kb*smoothstep(.70,.80,z1*.62+u.r*.38)*.55); }   /* tek tuk kirilan tepe */
#endif
  float kc=smoothstep(.37,.45,w0)*(1.-smoothstep(.47,.60,w0))*(1.-smoothstep(900.,3200.,L)); if(kc>.01){ float k1=SU_T(q/13.+vec2(t*.013,-t*.010),gx/13.,gy/13.).g; c=mix(c,vec3(.58,.63,.64)*(GO+GU*gunYon.y),kc*smoothstep(.44,.70,k1*.6+u.g*.4)*.5); }   /* kiyidaki ince, soluk kopuk */
  return c; }
#endif
`;

/* KIYI HARITASI (DOM'suz, sinanabilir). S: n x n su maskesi (>127 su), F: { w, h, d } fotografin kucuk kopyasi (RGBA) ya da null -> { N, v } : R kok(uzaklik / 2600 m), G kiyinin isigi */
export function kiyiHesap(S, n, ANA, N, F, isik) {
  const M = N * N, kara = new Uint8Array(M), r = (n - 1) / N, h = ANA / N, kis = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  for (let j = 0; j < N; j++) { const j0 = Math.round(j * r), j1 = Math.round((j + 1) * r); for (let i = 0; i < N; i++) { const i0 = Math.round(i * r), i1 = Math.round((i + 1) * r); let a = 0, b = 0; for (let y = j0; y <= j1; y++) for (let x = i0, o = y * n + i0; x <= i1; x++, o++) { if (S[o] > 127) a++; b++; } kara[j * N + i] = a * 2 < b ? 1 : 0; } }
  /* denizdeki gemi, fener ve kayalik kiyi sayilmaz: 0,06 km2'den kucuk kara parcasi silinir */
  { const ens = Math.max(3, Math.round(60000 / (h * h))), gor = new Uint8Array(M), yig = new Int32Array(M);
    for (let k = 0; k < M; k++) { if (!kara[k] || gor[k]) continue; let bas = 0, son = 0; yig[son++] = k; gor[k] = 1;
      while (bas < son) { const c = yig[bas++], x = c % N; let e; if (x > 0 && kara[e = c - 1] && !gor[e]) { gor[e] = 1; yig[son++] = e; } if (x < N - 1 && kara[e = c + 1] && !gor[e]) { gor[e] = 1; yig[son++] = e; } if ((e = c - N) >= 0 && kara[e] && !gor[e]) { gor[e] = 1; yig[son++] = e; } if ((e = c + N) < M && kara[e] && !gor[e]) { gor[e] = 1; yig[son++] = e; } }
      if (son < ens) for (let i = 0; i < son; i++) kara[yig[i]] = 0; } }
  /* karanin gece isigi: fotografta gri ve acik = sehir, yesil ya da koyu = koru. ~500 m'lik ortalama: kiyida park olsa da sahil yolu ve arkasindaki semt isiklidir */
  let I = new Float32Array(M), P = new Float32Array(M), T = new Float32Array(M);
  for (let j = 0, k = 0; j < N; j++) { const fy = F ? Math.min(F.h - 1, Math.floor((j + .5) / N * F.h)) * F.w : 0; for (let i = 0; i < N; i++, k++) { if (!kara[k]) continue; P[k] = 1;
    if (isik) I[k] = isik((i + .5) * h - ANA / 2, (j + .5) * h - ANA / 2); else if (F) { const o = (fy + Math.min(F.w - 1, Math.floor((i + .5) / N * F.w))) * 4, a = F.d[o], b = F.d[o + 1], c = F.d[o + 2]; I[k] = kis((a * .3 + b * .59 + c * .11 - 62) / 48) * kis(1 - (b - Math.max(a, c) + 1) / 9); } else I[k] = .6; } }
  const kol = new Float32Array(N), yay = (A, R) => { for (let s = 0, o = 0; s < N; s++, o += N) { let t = 0; for (let i = 0; i < R; i++) t += A[o + i]; for (let i = 0; i < N; i++) { if (i + R < N) t += A[o + i + R]; if (i > R) t -= A[o + i - R - 1]; T[o + i] = t; } }
    kol.fill(0); for (let y = 0; y < R; y++) for (let i = 0, o = y * N; i < N; i++) kol[i] += T[o + i]; for (let y = 0; y < N; y++) { const e = (y + R) * N, c = (y - R - 1) * N, o = y * N; for (let i = 0; i < N; i++) { if (y + R < N) kol[i] += T[e + i]; if (c >= 0) kol[i] -= T[c + i]; A[o + i] = kol[i]; } } return A; };
  { const R = Math.max(1, Math.round(240 / h)); I = yay(yay(I, R), R); P = yay(yay(P, R), R); for (let k = 0; k < M; k++) I[k] = P[k] > .5 ? Math.min(1, 1.25 * I[k] / P[k]) : 0; }
  /* en yakin kara gozu: iki gecisli uzaklik yayma. X, Z: en yakin kara gozunun sirasi */
  const X = new Int16Array(M).fill(-9999), Z = new Int16Array(M).fill(-9999), D = new Float32Array(M).fill(1e9); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) if (kara[k]) { X[k] = i; Z[k] = j; D[k] = 0; }
  const gec = (y, yo, x0, x1, dx, ust) => { for (let x = x0, k = y * N + x0; x !== x1; x += dx, k += dx) { let en = D[k]; if (en === 0) continue; const x9 = x - dx; let e = k - dx; if (x9 >= 0 && x9 < N && X[e] >= 0) { const a = x - X[e], b = y - Z[e], d = a * a + b * b; if (d < en) { en = d; X[k] = X[e]; Z[k] = Z[e]; } }
      if (ust) for (let q = -1; q < 2; q++) { if (x + q < 0 || x + q >= N) continue; e = k + yo * N + q; if (X[e] < 0) continue; const a = x - X[e], b = y - Z[e], d = a * a + b * b; if (d < en) { en = d; X[k] = X[e]; Z[k] = Z[e]; } } D[k] = en; } };
  for (let y = 0; y < N; y++) { gec(y, -1, 0, N, 1, y > 0); gec(y, -1, N - 1, -1, -1, false); } for (let y = N - 1; y >= 0; y--) { gec(y, 1, N - 1, -1, -1, y < N - 1); gec(y, 1, 0, N, 1, false); }
  let G = P; for (let k = 0; k < M; k++) G[k] = X[k] < 0 ? 0 : I[Z[k] * N + X[k]]; G = yay(G, 2);   /* su ustunde komsu kiyilarin sinirinda keskin cizgi kalmasin */
  const v = new Uint8Array(M * 2); for (let k = 0; k < M; k++) { const d = kara[k] ? 0 : X[k] < 0 ? 2600 : Math.max(0, Math.sqrt(D[k]) - .5) * h; v[k * 2] = Math.round(255 * Math.sqrt(Math.min(1, d / 2600))); v[k * 2 + 1] = Math.round(255 * kis(G[k] / 25)); }
  return { N, v };
}

/* THREE: three modulu; I: { n, S } yukseklik izgarasi; foto: uydu fotografinin kucuk tuvali (ya da null); kademe 0/1/2. Yer boyamasi kurulmadan ONCE bir kez cagrilir */
export function suKur({ THREE, I, ANA, foto = null, kademe = 2, isik = null }) {
  SU_UN.suA.value = SU_UN.suA.value || new THREE.Vector4(1, 1, 1, 1); SU_UN.suKR.value = [0, 1, 2].map(() => new THREE.Vector3()); SU_UN.suKY.value = new THREE.Vector3(1, .80, .54);
  SU_UN.suKA.value = KOP.map((k) => new THREE.Vector4(...k.A)); SU_UN.suKB.value = KOP.map((k) => new THREE.Vector4(...k.B)); if (!kademe) return { sn: 0, N: 0 };
  const t0 = performance.now(); let F = null; if (foto) try { const g = foto.getContext("2d"); F = { w: foto.width, h: foto.height, d: g.getImageData(0, 0, foto.width, foto.height).data }; } catch (e) { F = null; }
  const K = kiyiHesap(I.S, I.n, ANA, SU_N[kademe], F, isik), t = new THREE.DataTexture(K.v, K.N, K.N, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  if (SU_UN.suKiyi.value) SU_UN.suKiyi.value.dispose(); SU_UN.suKiyi.value = t; return { ms: Math.round(performance.now() - t0), N: K.N };
}

/* her kare: sudaki kopru izinin rengi koprudeki isikla aynidir (sehirisik.js: sehKopR ile ayni hesap). t: UN.zaman, A: sehA (y lamba, z kopru) ya da null = sehir isigi kapali: suda kaynaksiz isik kalmaz */
export function suIsik(t, A) {
  const R = SU_UN.suKR.value; if (!R) return; const s = .5 + .5 * Math.sin(t * .10), z = A ? A.z : 0, k = (v, a, b) => v.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s).multiplyScalar(z * .4);
  k(R[0], [1, .13, .10], [.62, .24, 1]); k(R[1], [.22, .52, 1], [.18, .86, .84]); R[2].set(.82, .90, 1).multiplyScalar(z * .4); SU_UN.suKY.value.set(1, .80, .54).multiplyScalar(z); SU_UN.suA.value.w = A ? SU_GECE * Math.min(1, A.y) : 0;
}
export const SU_GECE = 1;   /* gece yansimasinin gucu; 0 kapatir */

/* KADEME: 0 eski su, 1 telefon, 2 bilgisayar. Adres cubugunda ?su=0|1|2 denemek icin; yoksa ayar.kademe, o da yoksa aygita gore */
export const SU_AD = "canoyun_dunya_su";
export function suKademe(telefon) { let k = NaN; try { const p = new URLSearchParams(location.search).get("su"); k = parseInt(p !== null ? p : localStorage.getItem(SU_AD), 10); } catch (e) {} if (!(k >= 0 && k <= 2)) k = telefon ? 1 : 2; return telefon ? Math.min(k, 1) : k; }
/* oyun acikken degistirme (yer boyamasi yeniden derlenir, bir an takilir). malzemeler: kum() ile kurulanlar */
export function suSec(malzemeler, k) { try { localStorage.setItem(SU_AD, k); } catch (e) {} if (k && !SU_UN.suKiyi.value) return false; for (const m of malzemeler) { m.defines.SU_K = k; m.needsUpdate = true; } return true; }
