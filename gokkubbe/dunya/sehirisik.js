/* SEHIR ISIKLARI: gece ve alacakaranlikta pencereler, sokak lambalari, kopru, kiyi lambalarinin sudaki izi, uzak sehrin isik kubbesi; alcak guneste cam parlamasi.
   Pencereler, kopru ve uzak sokaklar var olan golgelendiricilere eklenir (yeni cizim yok). Yakin lambalar, kopru dizileri ve sudaki izler TEK toplu cizimdir.
   Yerleri olculu olanlar: binalar (OSM), kiyi cizgisi (su haritasi), kopruler (kopru.js). OYUN KARARI olanlar: hangi pencerenin yandigi, lamba araliklari, renkler, koprulerin isik rengi.
   sehG: 0 gunduz .. 1 gece. UN.gece varsa ondan okunur (76), yoksa ayarla({ gece }) ile verilir. Kademe: 0 kapali, 1 telefon, 2 bilgisayar. Adreste ?sehir=0|1|2 ile zorlanir. */
import * as THREE from "three";
const bos = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat); bos.needsUpdate = true;
/* sehA: x pencere, y lamba ve isik kubbesi, z kopru, w gunes parlamasi (0 = kapali). sehR: yakin lambalarin menzili (otesini zemin boyasi cizer) */
export const SEH_UN = { sehG: { value: 0 }, sehK: { value: 0 }, sehA: { value: new THREE.Vector4(1.8, 1.7, 1, 1) }, sehR: { value: 2600 }, sehD: { value: bos }, sehH: { value: bos } };

/* ---- var olan golgelendiricilere eklenen parcalar ---- */
export const SEH_BAS = `
#ifndef SEH_B
#define SEH_B
uniform float sehG; uniform float sehK; uniform vec4 sehA; uniform float sehR; uniform sampler2D sehD; uniform sampler2D sehH;
float sehS(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float sehKut(vec2 f,vec2 w,vec4 r){ return smoothstep(r.x-w.x,r.x+w.x,f.x)*(1.-smoothstep(r.y-w.x,r.y+w.x,f.x))*smoothstep(r.z-w.y,r.z+w.y,f.y)*(1.-smoothstep(r.w-w.y,r.w+w.y,f.y)); }
/* bir pencerenin rengi: cogu sicak, bir kismi notr, azi soguk, tek tuk televizyon */
vec3 sehTon(float h){ return h<.60?vec3(1.,.45,.13):h<.86?vec3(1.,.66,.33):h<.95?vec3(.74,.87,1.):vec3(.16,.28,.70); }
/* o yondeki uzak sehrin gokte ve pusta biraktigi isik */
vec3 sehHale(vec3 d){ if(sehG<=0.||sehK<.5) return vec3(0.); float a=textureLod(sehH,vec2(atan(d.z,d.x)/6.2831853+.5,.5),0.).r, y=max(d.y,0.); return vec3(1.,.62,.34)*a*sehG*sehA.y*(.032*exp(-y/.030)+.012*exp(-y/.13)); }
/* alcak gunes camdan: her camin acisi biraz baskadir; ustten acilan (vasistas) az sayida cam gunesi yukari, ucaga yollar */
vec3 sehParla(vec3 V,vec3 n,vec2 hucre,float t,vec3 gun){ float a=sehS(hucre+t*19.), b=fract(a*57.7); vec3 tx=vec3(-n.z,0.,n.x), m=normalize(n+tx*(a-.5)*.05+vec3(0.,b>.80?mix(.03,.36,fract(b*57.)):(b-.43)*.03,0.)); float s=dot(reflect(V,m),gunYon); if(s<.99) return vec3(0.); return gun*exp((s-1.)*1100.)*(.05+.95*pow(1.-clamp(dot(-V,m),0.,1.),5.))*70.; }
#endif
`;
export const SEH_BINA = SEH_BAS + `
/* V bakis, n duvar yonu, h yerden yukseklik, t binanin sayisi, d = duv, re = bina rengi, gun = gunese dik yuzeye dusen isik */
vec3 sehPencere(vec3 V,vec3 n,float L,float h,float t,vec2 d,vec3 re,vec3 gun){
  float tur=floor(d.x/4096.); vec2 q=vec2(d.x-tur*4096.-1.,d.y), w=fwidth(q)*.75+.0015; if(sehK<.5) return vec3(0.);
  if(sehG>0.&&distance(re*255.,vec3(118.,124.,128.))<.9&&d.y<.001) return vec3(1.,.70,.38)*.14*(1.-.6*max(n.y,0.))*sehG*sehA.z;   /* cami kubbesi: projektor */
  if(n.y>.28||q.y<0.||(tur>2.5&&tur<3.5)) return vec3(0.);
  float net=1.-smoothstep(.22,.62,max(w.x,w.y)), tip=fract(t*61.7); vec2 c=floor(q), f=fract(q); vec4 r=tur<.5?(tip>.8?vec4(.12,.88,.30,.80):vec4(.25,.75,.28,.80)):tur<1.5?vec4(-.1,1.1,.80,.90):tur<2.5?vec4(.03,.97,.20,.94):vec4(.10,.90,.34,.86);
  float cam=sehKut(f,w,r); vec3 e=vec3(0.);
  if(sehG>0.&&sehA.x>0.){
    float pay=tur<.5?.40:tur<1.5?.16:tur<2.5?.46:.42, ev=pay*mix(.45,1.,smoothstep(.3,1.,sehG))*smoothstep(0.,.25,sehG), alan=(min(r.y,1.)-max(r.x,0.))*(r.w-r.z); vec3 l1=vec3(0.), ofis=mix(vec3(.80,.90,1.),vec3(1.,.74,.44),step(.5,fract(t*23.))), ort=(tur>.5&&tur<2.5?ofis*.6:vec3(1.,.48,.17))*ev*alan*.36;
    if(net>.001){
      float u=fract(sin(dot(c,vec2(12.9,78.2))+t*40.)*43758.5), ic, on; vec3 ren; bool toplu=tur>.5&&tur<2.5;
      /* daire: yan yana iki pencere birlikte yanar; is yerinde alti pencerelik bolum. Kat kat ve bolum bolum: rastgele nokta degil */
      vec2 da=vec2(floor((c.x+floor(t*7.))/(toplu?6.:2.)),c.y); float d1=sehS(da+t*91.), d2=fract(d1*71.3); on=step(d1,ev)*(toplu?1.:step(.22,u)); ren=toplu?ofis:sehTon(d2);
      ic=step(.5,fract(u*13.7))>.5?.60+.10*sin(f.x*66.)*(1.-smoothstep(.01,.03,w.x)):.40+.80*smoothstep(r.z,r.w,f.y);   /* perde kapali: duz ve kivrimli; acik: tavan aydinlik */
      ic*=toplu?.22+.40*fract(u*91.):.28+.90*fract(u*91.)*fract(u*91.); float pen=cam*(1.-(1.-smoothstep(.012,.02+w.x,abs(f.x-.5)))*.8);
      if(tur<.5){ float bal=step(.45,tip)*step(.5,fract(c.x*.5+.25*step(.7,tip)));
        if(c.y>.5) pen*=1.-step(.55,fract(u*131.7))*(1.-bal)*step(.86-.5*fract(u*7.),f.y);   /* inik panjur isigi keser (76: ayni sayi) */
        if(mod(c.x+floor(t*97.),8.)>6.5){ on=step(sehS(vec2(floor(c.y*.5),t*131.)),.55*smoothstep(.05,.4,sehG)); ren=vec3(1.,.74,.42); ic=.30; pen=sehKut(f,w,vec4(.32,.68,.18,.88)); }   /* merdiven boslugu: ust uste, hep ayni renk */
        if(c.y<.5&&fract(t*19.3)>.45){ float dk=sehS(vec2(floor(c.x*.5),t*57.)); on=step(dk,.72*smoothstep(.05,.4,sehG)); ren=mix(vec3(1.,.86,.66),vec3(1.,.58,.25),step(.45,fract(dk*37.))); ic=(.22+.55*f.y)*(.65+.7*sehS(vec2(floor(f.x*5.)+c.x*5.,t*77.))); pen=sehKut(f,w,vec4(.08,.92,.06,.80));   /* dukkan ve isikli tabelasi */
          float tb=fract(dk*91.); l1+=(tb<.3?vec3(1.,.05,.03):tb<.5?vec3(.10,.35,1.):tb<.65?vec3(.10,.85,.35):vec3(1.,.90,.75))*sehKut(f,w,vec4(.05,.95,.82,.96))*on*step(.3,fract(dk*17.))*.38; } }
      l1+=ren*ic*pen*on; }
    /* uzakta pencere bir noktadan kucuk: once dortlu obekler, sonra binanin ortalamasi */
    float n2=sehK>1.5?1.-smoothstep(.22,.62,max(w.x*.25,w.y*.5)):0.; vec3 uz=ort*(.45+1.1*fract(t*57.3)); if(n2>0.&&net<1.){ float g=sehS(floor(q/vec2(4.,2.))+t*37.); g*=g*g; uz=mix(uz,ort*(.12+6.2*g*g),n2); }
    e=mix(uz,l1,net)*1.15*sehA.x; e+=vec3(1.,.50,.19)*(.30*re+.022)*exp(-h*.17)*sehG*sehA.y; }   /* sokak lambasinin duvar dibine vuran isigi */
  if(sehA.w>0.&&gun.r>.25&&L<9000.&&tur!=1.) e+=sehParla(V,n,net>.5?c:floor(q/vec2(4.,2.)),t,gun)*mix(.35,cam,net)*sehA.w;
  return e; }
`;
/* 76: uzak.js'in sade kutulari (2,2-9 km) */
export const SEH_UZAK = SEH_BAS + `
vec3 sehUzak(vec3 n,vec3 p,float h,float L,vec3 V,vec3 re,vec3 gun){ vec2 q=vec2(dot(p.xz,vec2(-n.z,n.x))/6.4,h/3.1), w=fwidth(q)*.75+.0015; if(sehK<.5||n.y>.5) return vec3(0.);
  float t=fract(dot(re,vec3(7.1,13.7,5.3))), net=1.-smoothstep(.25,.7,max(w.x,w.y)), ev=.40*mix(.45,1.,smoothstep(.3,1.,sehG))*smoothstep(0.,.25,sehG); vec2 c=floor(q); vec3 e=vec3(0.);
  if(sehG>0.){ float a=sehS(mod(c,997.)), g=sehS(mod(floor(q*.25),991.)+3.); vec3 ort=vec3(1.,.48,.17)*ev*.075, l1=sehTon(fract(a*71.3))*step(a,ev)*sehKut(fract(q),w,vec4(.2,.8,.25,.8))*.42, l2=ort*mix(1.,.12+6.2*g*g*g*g*g*g,1.-smoothstep(.25,.7,max(w.x,w.y)*.25)); e=mix(l2,l1,net)*1.15*sehA.x+vec3(1.,.50,.19)*(.22*re+.02)*exp(-h*.17)*sehG*sehA.y; }
  if(sehA.w>0.&&gun.r>.25) e+=sehParla(V,n,mod(floor(q*.5),997.),t,gun)*.30*sehA.w;
  return e; }
`;
/* zemin: yakin lambalarin otesindeki sokaklar. Sokak duzeni binalar.js: uret ile ayni (250 m'lik adalar), gercek binali yerde sokaklar TAHMIN */
export const SEH_YER = SEH_BAS + `
float sehU(int a,int b,int c){ uint h=(uint(a)*374761393u)^(uint(b)*668265263u)^(uint(c)*2147483586u); h=(h^(h>>13u))*1274126177u; return float(h^(h>>16u))/4294967296.; }
/* P araligiyla dizili, r0 yaricapli isik; noktadan kucuk kalinca ortalamasina doner (titremez) */
float sehDizi(float x,float fw,float P,float r0){ float r=max(r0,fw*.7); return mix(exp(-x*x/(r*r))*r0/r,r0*1.7725/P,smoothstep(.26,.55,r/P)); }
vec3 sehYer(vec2 p,float L,vec2 gx,vec2 gy,float kara,vec3 zr){
  if(sehG<.02||sehK<.5||sehA.y<=0.||kara<=0.||max(abs(p.x),abs(p.y))>30600.) return vec3(0.); float yg=textureLod(sehD,(p+30720.)/61440.,0.).r; if(yg<.02) return vec3(0.);
  vec3 ya=vec3(0.); if(L<sehR*.98){ float s=textureLod(gurultu,p/310.,0.).r, m=textureLod(gurultu,p/47.,0.).g; ya=clamp(zr*3.4-.12,0.,1.15)*mix(vec3(1.,.50,.17),vec3(1.,.68,.38),smoothstep(.45,.62,s))*.072*(.45+1.1*m)*smoothstep(.02,.35,yg)*(1.-smoothstep(sehR*.70,sehR*.98,L))*kara*smoothstep(.10,.45,sehG)*sehA.y; if(L<sehR*.70) return ya; }   /* yakinda: lambalarin arasindaki yayilan isik; gucu OYUN KARARI */
  ivec2 I=ivec2(floor(p/250.)); float ac=sehU(I.x>>1,I.y>>1,1)*1.5707963+(sehU(I.x,I.y,2)-.5)*.3, ca=cos(ac), sa=sin(ac); vec2 e=p-(vec2(I)*250.+125.); float y=e.x*ca+e.y*sa, v=e.y*ca-e.x*sa, fy=abs(gx.x*ca+gx.y*sa)+abs(gy.x*ca+gy.y*sa), fv=abs(gx.y*ca-gx.x*sa)+abs(gy.y*ca-gy.x*sa);
  /* her sokagin parlakligi ayri (kimi cok sonuk): gozun gordugu cizgi olsun, esit nokta tarlasi degil */
  int si=int(floor((v+177.5)/39.)), sj=int(floor((y+49.)/102.)); float b1=sehU(I.x*37+si,I.y*41,73), b2=sehU(I.x*43+sj,I.y*47,74); b1=b1<.45?.10:.35+b1; b2=b2<.25?.20:.55+b2;
  float a=sehDizi(mod(y+b1*26.,26.)-13.,fy,26.,5.)*sehDizi(mod(v+177.5,39.)-19.5,fv,39.,4.5)*b1+sehDizi(mod(v+b2*26.,26.)-13.,fv,26.,5.)*sehDizi(mod(y+49.,102.)-51.,fy,102.,5.)*b2, bl=.35+1.1*sehU(I.x>>1,I.y>>1,71);
  vec3 r=(sehU(I.x>>2,I.y>>2,72)<.60?vec3(1.,.42,.11):vec3(1.,.66,.36))*a*.93*bl;
  /* ana caddeler: kivrilan, daha parlak ve kesintisiz iki dizi */
  vec2 k=p+(textureLod(gurultu,p/9000.,0.).rg-.5)*1700., fk=abs(gx)+abs(gy); float c=max(sehDizi(mod(k.x,940.)-470.,fk.x,940.,8.)*(.40+.60*sehDizi(mod(k.y,30.)-15.,fk.y,30.,6.)),sehDizi(mod(k.y,1270.)-635.,fk.y,1270.,8.)*(.40+.60*sehDizi(mod(k.x,30.)-15.,fk.x,30.,6.)));
  r+=mix(vec3(1.,.60,.26),vec3(.92,1.,.86),step(.62,sehU(int(floor(k.x/940.)),int(floor(k.y/1270.)),75)))*c*2.3+vec3(1.,.46,.16)*.009*bl;
  return ya+r*smoothstep(.02,.35,yg)*(.55+.45*yg)*smoothstep(sehR*.70,sehR*.98,L)*kara*smoothstep(.10,.45,sehG)*mix(.7,1.,sehG)*sehA.y; }
`;
/* kopru: tabliye, akan far ve stoplar, kuleye alttan vuran isik, askilar. K: kopru.js KOPRULER */
export const sehKopruGLSL = (K) => { const ek = (k) => { const x = k.B[0] - k.A[0], z = k.B[1] - k.A[1], l = Math.hypot(x, z); return `vec2(${(x / l).toFixed(5)},${(z / l).toFixed(5)})`; }; return SEH_BAS + `
uniform float zaman;
int sehKop(vec3 p){ return p.z>0.?0:p.z>-8000.?1:2; }
vec3 sehKopR(int i){ float s=.5+.5*sin(zaman*.10); return i==0?mix(vec3(1.,.13,.10),vec3(.62,.24,1.),s):i==1?mix(vec3(.22,.52,1.),vec3(.18,.86,.84),s):vec3(.82,.90,1.); }
vec3 sehKopru(vec3 p,vec3 n,vec3 y,vec3 re,vec3 V,float L){ float fs=fwidth(y.y), fq=fwidth(y.x); if(sehG<.02||sehK<.5||sehA.z<=0.) return vec3(0.); int i=sehKop(p); vec3 e=vec3(0.);
  if(y.z>.5&&n.y>.5){ bool bu=y.z>1.5; float a=abs(y.x), W=bu?28.2:15.7, dw=(W-a)*(W-a)/190., ds=mod(y.y+17.,34.)-17.; e+=vec3(1.,.80,.54)*(.026+.15*exp(-dw)*mix(exp(-ds*ds/190.),.72,smoothstep(6.,20.,fs)));
    float k0=bu?10.1:2.6, k1=bu?4.27:3.17, se=clamp(floor((a-k0)/k1+.5),0.,3.), dq=a-k0-se*k1, yo=y.x>0.?1.:-1., s=y.y*yo-zaman*(24.-2.2*se)+se*173., m=floor(s/46.), h=sehS(vec2(m,se*2.+yo)), x=s-(m+.5)*46.-(h-.5)*28., rq=max(.8,fq*.7), rs=max(1.7,fs*.7);
    float ar=step(fract(h*7.),.62)*exp(-dq*dq/(rq*rq))*.8/rq*mix(exp(-x*x/(rs*rs))*1.7/rs,.0655,smoothstep(.25,.6,rs/46.)); vec2 ek=i==0?${ek(K[0])}:i==1?${ek(K[1])}:${ek(K[2])};
    e+=mix(vec3(1.,.90,.74)*2.6,vec3(1.,.04,.02)*1.7,smoothstep(-.12,.12,dot(normalize(V.xz),ek)*yo))*ar*smoothstep(250.,700.,L); }   /* sagdan gidilir: bizden uzaklasan kirmizi, bize gelen beyaz */
  else { float a0=i==2?86.:72., b0=i==0?165.:i==1?156.:330.; if(p.y>a0&&re.r<.70){ float z=(p.y-a0)/(b0-a0); e+=re*sehKopR(i)*(.12+.75*exp(-z*3.4)+.30*exp(-(1.-min(z,1.))*10.)); } }
  return e*sehG*sehA.z; }
/* rgb: isik, a: yeni saydamlik. ya: borunun yaricapi (0,2'den kalin = ana kablo) */
vec4 sehKablo(vec3 p,float ya,float al){ if(sehG<.02||sehK<.5||sehA.z<=0.) return vec4(0.,0.,0.,al); int i=sehKop(p); vec3 r=sehKopR(i); float g=sehG*sehA.z, y0=i==2?80.:66.; if(ya>.09&&ya<.2) return vec4(r*(.06+.40*exp(-max(p.y-y0,0.)/70.))*g,al); return vec4(r*(ya>.2?.30:.22+1.15*exp(-max(p.y-y0,0.)/(i==2?70.:34.)))*g,mix(al,min(1.,al*1.7+.04),min(g,1.))); }
`; };

/* ---- yakin lambalar, kiyi, kopru dizileri: tek toplu cizim ---- */
const KOSE = `attribute vec4 yer; attribute vec4 egim; uniform vec3 kamP; uniform float sehP; uniform float sehG; uniform vec4 sehA; uniform float sehR; uniform float sehRk; uniform float sehSu; uniform float sisB; uniform float zaman; varying vec2 vQ; varying vec3 vC; varying float vT; varying vec2 vW;
void main(){ vW=vec2(0.); float ti=floor(yer.w), se=fract(yer.w), d=distance(yer.xyz,kamP), h=egim.z, M=ti<1.5?sehR:ti<2.5?sehRk:ti<3.5?16000.:ti<4.5?9000.:14000.; vec3 b=yer.xyz, p=b; vec4 mv; vQ=position.xy;
  float s=(1.-smoothstep(M*.8,M,d))*smoothstep(se*.22,se*.22+.10,sehG)*exp(-sisB*d*1.1)*egim.w*(ti<2.5?sehA.y:sehA.z);
  vec3 r=ti<.5?vec3(1.,.58,.24):ti<1.5?vec3(1.,.85,.64):ti<2.5?vec3(1.,.74,.44):ti<3.5?vec3(1.,.82,.58):ti<4.5?vec3(.90,.94,1.):vec3(1.,.07,.04);
  if(position.z>.5){ vT=1.; float ry=ti<3.5?2.6:ti<4.5?.9:1.7, rr=max(ry,d*sehP*3.); s*=pow(ry/rr,.65)*smoothstep(6.,24.,d); if(ti>4.5) s*=.5+.5*step(.5,fract(zaman*.45+se)); p.y-=d*d/12742000.; mv=viewMatrix*vec4(p,1.); mv.xyz*=1.-min(.5,3./d); mv.xy+=position.xy*rr; }
  else if(ti<1.5||(ti<2.5&&sehSu<.5)){ vT=0.; const float Y=12.5; s*=1.-smoothstep(sehR*.55,sehR*.95,d); p=vec3(b.x+position.x*Y,b.y-h+.2+(egim.x*position.x+egim.y*position.y)*Y,b.z+position.y*Y); p.y-=d*d/12742000.; mv=viewMatrix*vec4(p,1.); mv.xyz*=1.-min(.3,(.5+d*.0018)/d); }
  else if(ti<3.5&&sehSu>.5){ /* sudaki iz: aynadaki yeri kameraya dogru D h / (H + h) uzakta; dalga onu one arkaya uzatir. Uzakta en az bir piksele genisler, genisledigi kadar solar */ vT=2.; vec2 k=kamP.xz-b.xz; float D=max(length(k),1.), H=max(kamP.y,6.), m=D*h/(H+h), t=position.y*.5+.5, en=max(1.1+m*.010,D*sehP*1.2); k/=D; float i0=m*.45, i1=min(D*.85,m*1.6+10.), gr=1.1+m*.010; vec2 c=b.xz+k*mix(i0,i1,t)+vec2(-k.y,k.x)*position.x*en; p=vec3(c.x,.45,c.y); vW=vec2(mix(i0,i1,t),se*40.); s*=mix(.08,.55,pow(1.-H/length(vec2(D,H)),3.))*(gr/en)*(.30+.80*fract(se*7.3))*sehG*sehG/(1.+D*D/9e6); float l=distance(p,kamP); p.y-=l*l/12742000.; mv=viewMatrix*vec4(p,1.); mv.xyz*=1.-min(.3,(.5+l*.0018)/max(l,1.)); }
  else { gl_Position=vec4(2.,2.,2.,1.); vC=vec3(0.); vT=0.; return; }
  vC=r*s; gl_Position=s<.004?vec4(2.,2.,2.,1.):projectionMatrix*mv; }`;
const BOYA = `varying vec2 vQ; varying vec3 vC; varying float vT; varying vec2 vW; uniform float zaman;
void main(){ float r=dot(vQ,vQ), a, ak=0., fs=fwidth(vW.x); if(vT<.5){ if(r>1.) discard; a=exp(-r*3.)*(1.-r)*.40; } else if(vT<1.5){ if(r>1.) discard; float q=1.-sqrt(r); a=exp(-r*11.)*1.35+.16*q*q; ak=exp(-r*26.)*.7; } else { /* dalga izi kirar: boyuna parcali, yana oynar; parca pikselden kucukse ortalamasi */
    float t=vQ.y*.5+.5, ku=1.-smoothstep(3.,9.,fs), x=vQ.x+.35*ku*sin(vW.x*.17+zaman*1.4+vW.y), g=(t-.42)*2.6; a=exp(-x*x*4.)*(1.-vQ.x*vQ.x)*exp(-g*g)*smoothstep(0.,.1,t)*smoothstep(0.,.1,1.-t)*mix(.6,.6+.4*sin(vW.x*.33+2.5*sin(vW.x*.071+zaman*.9+vW.y)),ku); }
  vec3 c=mix(vC,vec3(max(vC.r,max(vC.g,vC.b))),ak)*a;
#ifdef TONE_MAPPING
  gl_FragColor=vec4(c,1.);   /* dogrudan ekrana: toplama ekran renginde */
#else
  gl_FragColor=vec4(pow(c,vec3(2.2))*1.6,1.);   /* ara resme (parlama gecisi varsa) dogrusal */
#endif
}`;
/* hs: binalar.js ve zemin boyasi ile ayni; hsC: cati.js ile ayni (direklerin yeri tutsun; iki dosyanin sabiti bir sayi farkli) */
const hsK = (S) => (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, S); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, hs = hsK(2147483586), hsC = hsK(2147483587);

/* UN: ortak degiskenler (SEH_UN icinde olmali), bina: binaKur ciktisi, kopruler: KOPRULER, zemin(x, z), suda(x, z), az: telefon mu */
export function sehirIsikKur({ UN, bina, kopruler, zemin, suda, az = false, kademe }) {
  const adres = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("sehir"), kad = adres !== null && /^[012]$/.test(adres) ? +adres : kademe ?? (az ? 1 : 2);
  SEH_UN.sehK.value = kad; const R = az ? 1300 : 2600, RK = az ? 3500 : 7000, COK = az ? 4000 : 16000, GOZ = az ? 34 : 24; SEH_UN.sehR.value = R;
  /* ---- sehir sikligi: 128 m'lik goz, 480 x 480 (230 KB) ---- */
  const n = 480, hu = 61440 / n, S = new Float32Array(n * n), goz = (x, z) => { const i = Math.floor((x + 30720) / hu), j = Math.floor((z + 30720) / hu); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i; };
  const im = UN.sehirT && UN.sehirT.value && UN.sehirT.value.image; if (im && im.width > 1) { const a = Math.round(im.data.length / (im.width * im.height)), k = im.width / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let t = 0, m = 0; for (let y = Math.floor(j * k); y < Math.floor((j + 1) * k); y++) for (let x = Math.floor(i * k); x < Math.floor((i + 1) * k); x++) { t += im.data[(y * im.width + x) * a]; m++; } S[j * n + i] = m ? Math.min(1, t / m / 110) : 0; } }
  if (bina) for (const k of bina.karo) { if (!k.n) continue; const dv = k.dv, cx = k.kx * 1000 + 500, cz = k.kz * 1000 + 500; let p = k.yer; for (let b = 0; b < k.n; b++) { const q = dv.getUint8(p), g = goz(cx + dv.getInt16(p + 8, true) / 10, cz + dv.getInt16(p + 10, true) / 10); if (g >= 0) S[g] = Math.min(1, S[g] + 1 / 34); p += 8 + q * 4; } }
  const v = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) v[i] = S[i] * 255; const sd = new THREE.DataTexture(v, n, n, THREE.RedFormat); sd.magFilter = sd.minFilter = THREE.LinearFilter; sd.needsUpdate = true; SEH_UN.sehD.value = sd;
  /* ---- isik kubbesi: 64 yon. 2,56 km'lik gozlerin sikligi uzaklikla azalarak toplanir ---- */
  const kn = 24, kb = new Float32Array(kn * kn); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) kb[Math.floor(j / 20) * kn + Math.floor(i / 20)] += S[j * n + i] / 400;
  const hv = new Uint8Array(64), hT = new THREE.DataTexture(hv, 64, 1, THREE.RedFormat); hT.wrapS = THREE.RepeatWrapping; hT.magFilter = hT.minFilter = THREE.LinearFilter; hT.needsUpdate = true; SEH_UN.sehH.value = hT; let hx = 1e9, hz = 0;
  function hale(x, z) { hx = x; hz = z; const T = new Float32Array(64); for (let j = 0; j < kn; j++) for (let i = 0; i < kn; i++) { const m = kb[j * kn + i]; if (m < .01) continue; const a = -30720 + (i + .5) * 2560 - x, b = -30720 + (j + .5) * 2560 - z, d = Math.hypot(a, b), g = m / (1 + (d / 9000) ** 2), o = (Math.atan2(b, a) / (2 * Math.PI) + .5) * 64 - .5, s = Math.max(1.6, Math.atan(1700 / Math.max(d, 300)) / (2 * Math.PI) * 64); for (let q = Math.ceil(o - 3 * s); q <= o + 3 * s; q++) T[((q % 64) + 64) % 64] += g * Math.exp(-((q - o) ** 2) / (2 * s * s)) * 1.6 / s; } for (let i = 0; i < 64; i++) hv[i] = Math.min(255, T[i] * 90); hT.needsUpdate = true; }

  /* ---- tek cizim ---- */
  const g = new THREE.InstancedBufferGeometry(), K = [], I = []; for (const p of [0, 1]) { I.push(p * 4, p * 4 + 1, p * 4 + 2, p * 4, p * 4 + 2, p * 4 + 3); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.push(x, y, p); }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(K), 3)); g.setIndex(I); const A = new THREE.InstancedBufferAttribute(new Float32Array(COK * 4), 4), E = new THREE.InstancedBufferAttribute(new Float32Array(COK * 4), 4); A.setUsage(THREE.DynamicDrawUsage); E.setUsage(THREE.DynamicDrawUsage); g.setAttribute("yer", A); g.setAttribute("egim", E); g.instanceCount = 0;
  const U = { sehP: { value: .0012 }, sehRk: { value: RK }, sehSu: { value: 1 } }, al = (a) => ({ [a]: UN[a] }), mal = new THREE.ShaderMaterial({ uniforms: { ...U, sehG: SEH_UN.sehG, sehA: SEH_UN.sehA, sehR: SEH_UN.sehR, ...al("kamP"), ...al("sisB"), ...al("zaman") }, vertexShader: KOSE, fragmentShader: BOYA, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const mesh = new THREE.Mesh(g, mal); mesh.frustumCulled = false; /* lambalar kameranin cevresinde, her yonde */ mesh.matrixAutoUpdate = false; mesh.renderOrder = 2; mesh.visible = false;
  const lamba = (L, x, y, z, tur, guc, h = 8.9, sx = 0, sz = 0) => { const r = hs(Math.round(x * 3), Math.round(z * 3), 5) * .98; L.push(x, y, z, tur + r, sx, sz, h, guc); };
  /* ---- kopru: tabliye lambalari 34 m arayla iki yanda, ana kabloda isik dizisi, kule tepesinde kirmizi ikaz ---- */
  const kop = []; if (kopruler) for (const k of kopruler) { if (!k.yol) continue; const Y = k.L / 2, W = k.en / 2 - 1, kq0 = k.kab, uq = kq0.ustQ ?? kq0.q, ta = k.ust - (k.egik ? 22 : 1), or = k.yol(0) + kq0.yer;
    for (let s = Math.ceil(k.uc[0] / 34) * 34; s <= k.uc[1]; s += 34) for (const j of [-1, 1]) { const y = k.yol(s) + 10, p = k.yer(s, j * W, y); lamba(kop, ...p, 3, 1, y); }
    const ad = az ? 24 : 12; for (let s = -Y + ad; s < Y; s += ad) for (const j of [-1, 1]) { const p = k.yer(s, j * (kq0.q + (uq - kq0.q) * (s / Y) ** 2), or + (ta - or) * (s / Y) ** 2 + .5); lamba(kop, ...p, 4, .8); }
    for (const w of [-1, 1]) for (const j of [-1, 1]) for (const o of [1, .62]) { const q = k.bacak.q0 + (k.bacak.q1 - k.bacak.q0) * o; lamba(kop, ...k.yer(w * Y, j * (q + (o < 1 ? k.bacak.e0[1] / 2 + .4 : 0)), k.ust * o + (o < 1 ? 0 : 2)), 5, 1); } }
  /* ---- sokak lambasi: 76'da cati.js'in diktigi direklerin aynisi (ayni kural), sokak basina seyreltilir ---- */
  function* sokak(k) {
    const L = [], B = k.kutu, P = k.mesh.geometry.attributes.position.array, T = k.mesh.geometry.attributes.taban.array, cx = k.kx * 1000 + 500, cz = k.kz * 1000 + 500, say = B.length / 5, G = 40, H = Array.from({ length: G * G }, () => []), ko = (q) => Math.max(0, Math.min(G - 1, Math.floor((q + 500) / 25))), DO = new Set();
    for (let b = 0; b < say; b++) { if (!k.kose[b * 2 + 1]) continue; for (let j = ko(B[b * 5 + 2] - cz - 3); j <= ko(B[b * 5 + 3] - cz + 3); j++) for (let i = ko(B[b * 5] - cx - 3); i <= ko(B[b * 5 + 1] - cx + 3); i++) H[j * G + i].push(b); } yield;
    const dolu = (x, z, m) => { for (const b of H[ko(z) * G + ko(x)]) { const a = k.kose[b * 2] * 3, n = k.kose[b * 2 + 1]; let ic = false; for (let e = 0; e < n; e++) { const p = a + e * 6, x1 = P[p], z1 = P[p + 2], x2 = P[p + 6], z2 = P[p + 8], dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - x1 - dx * t, z - z1 - dz * t) < m) return true; if (z1 > z !== z2 > z && x < x1 + (z - z1) / (z2 - z1) * dx) ic = !ic; } if (ic) return true; } return false; };
    for (let b = 0; b < say; b++) { if (b % 20 === 19) yield; const il = k.kose[b * 2] * 3, n = k.kose[b * 2 + 1]; if (!n) continue; const ust = B[b * 5 + 4]; if (ust - T[il / 3] >= 60) lamba(L, (B[b * 5] + B[b * 5 + 1]) / 2, ust + 2, (B[b * 5 + 2] + B[b * 5 + 3]) / 2, 5, .8);   /* yuksek binada ikaz isigi; 60 m esigi OYUN KARARI */
      if (n > 12) continue; let a2 = 0; for (let i = 0; i < n; i++) a2 += P[il + i * 6] * P[il + i * 6 + 8] - P[il + i * 6 + 6] * P[il + i * 6 + 2]; const yon = a2 > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) { const p = il + i * 6, x1 = P[p], z1 = P[p + 2], dx = P[p + 6] - x1, dz = P[p + 8] - z1, u = Math.hypot(dx, dz); if (u <= 9) continue; const ux = dx / u, uz = dz / u, nx = uz * yon, nz = -ux * yon, h = (q) => hsC(Math.round(x1 * 7) + k.kx * 911, Math.round(z1 * 7) + k.kz * 577, 100 + q); if (h(80) >= .34) continue;
        const s = u * (.2 + .6 * h(81)), x = x1 + ux * s + nx * 2, z = z1 + uz * s + nz * 2, go = Math.floor(x / GOZ) + "," + Math.floor(z / GOZ); if (DO.has(go) || dolu(x1 + dx / 2 + nx * 3.2, z1 + dz / 2 + nz * 3.2, 1.2) || dolu(x, z, .9)) continue; DO.add(go);
        const ol = .85 + .3 * h(82), X = x + cx, Z = z + cz, y = zemin(X, Z), led = hs(Math.floor(X / 1000), Math.floor(Z / 1000), 72) < .6 ? 0 : 1; if (suda && suda(X, Z)) continue; lamba(L, X + nx * 1.7 * ol, y - .05 + 8.86 * ol, Z + nz * 1.7 * ol, led, .8 + .4 * h(83), 8.81 * ol, (zemin(X + 6, Z) - zemin(X - 6, Z)) / 12, (zemin(X, Z + 6) - zemin(X, Z - 6)) / 12); } }
    return new Float32Array(L);
  }
  /* ---- kiyi yolu: su haritasinin 30 m'lik sinirindan 10 m iceride, sehrin oldugu kiyida ---- */
  function* kiyi(kx, kz) { const L = [], a = 30, DO = new Set(); for (let j = 0; j < 34; j++) { if (j % 4 === 3) yield; for (let i = 0; i < 34; i++) { const x = kx * 1000 + (i + .5) * a, z = kz * 1000 + (j + .5) * a; if (x >= kx * 1000 + 1000 || z >= kz * 1000 + 1000 || suda(x, z) || !(suda(x + a, z) || suda(x - a, z) || suda(x, z + a) || suda(x, z - a))) continue; const go = goz(x, z); if (go < 0 || S[go] < .06) continue;
      let nx = 0, nz = 0, m = 0; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (suda(x + p * a, z + q * a)) { nx += p; nz += q; m++; } const l = Math.hypot(nx, nz); if (l < 1.5) continue; nx /= l; nz /= l; const kay = (.5 - m / 25) * 120 - 10, X = x + nx * kay, Z = z + nz * kay, g2 = Math.floor(X / 25) + "," + Math.floor(Z / 25); if (DO.has(g2)) continue; DO.add(g2); const y = Math.max(1.5, zemin(X, Z)); if (y > 25) continue; lamba(L, X, y + 8.8, Z, 2, .8 + .4 * hs(i, j, 9), y + 8.8); } } return new Float32Array(L); }
  const sokL = new Map(), kiyL = new Map(); let is = null, ox = 1e9, oy = 0, oz = 0, kirli = true, sayi = 0, elle = null; const kd = (kx, kz, x, z) => Math.hypot(Math.max(0, Math.abs(x - kx * 1000 - 500) - 500), Math.max(0, Math.abs(z - kz * 1000 - 500) - 500));
  function isBul(x, z) { let en = 1e9, s = null; if (bina) for (const k of bina.karo) { if (!k.mesh || !k.kutu) continue; const d = kd(k.kx, k.kz, x, z); if (d > R || d >= en) continue; const e = sokL.get(k); if (e && e.m === k.mesh) continue; en = d; s = { k, m: k.mesh, it: sokak(k) }; }
    if (suda) { const r = Math.ceil(RK / 1000), i = Math.floor(x / 1000), j = Math.floor(z / 1000); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = i + a, Z = j + b, d = kd(X, Z, x, z) + 400; if (d > RK || d >= en || X < -30 || Z < -30 || X > 29 || Z > 29 || kiyL.has(X + "," + Z)) continue; en = d; s = { ad: X + "," + Z, X, Z, it: null }; } } if (s && s.ad) s.it = kiyi(s.X, s.Z); return s; }
  function doldur(x, y, z) { ox = x; oy = y; oz = z; kirli = false; let m = 0; const a = A.array, e = E.array, ekle = (L, M) => { const M2 = M * M; for (let i = 0; i < L.length && m < COK; i += 8) { const p = L[i] - x, q = L[i + 1] - y, r = L[i + 2] - z; if (p * p + q * q + r * r > M2) continue; const o = m * 4; a[o] = L[i]; a[o + 1] = L[i + 1]; a[o + 2] = L[i + 2]; a[o + 3] = L[i + 3]; e[o] = L[i + 4]; e[o + 1] = L[i + 5]; e[o + 2] = L[i + 6]; e[o + 3] = L[i + 7]; m++; } };
    ekle(kop, 16000); for (const [k, o] of [...sokL].map((q) => [q, kd(q[0].kx, q[0].kz, x, z)]).sort((p, q) => p[1] - q[1])) if (o < R) ekle(k[1].L, R + 150); else if (o > R + 6000) sokL.delete(k[0]);
    for (const [ad, L] of kiyL) { const [i, j] = ad.split(",").map(Number); if (kd(i, j, x, z) < RK) ekle(L, RK + 150); } g.instanceCount = sayi = m; for (const q of [A, E]) { q.clearUpdateRanges(); q.addUpdateRange(0, m * 4); q.needsUpdate = m > 0; } }
  /* her karede, kamP guncellendikten sonra. sinir: hazirlik suresi (ms); 999 = hepsini bitir (sinama) */
  function guncelle(kam, Rr, sinir = az ? .6 : 1) {
    const s = elle ?? (UN.gece ? UN.gece.value : 0); if (SEH_UN.sehG.value !== s) SEH_UN.sehG.value = s; const ac = s > .02 && SEH_UN.sehK.value > .5; mesh.visible = ac; if (!ac) return 0; const p = kam.position; U.sehP.value = 2 * Math.tan(kam.fov * Math.PI / 360) / Rr.domElement.height;
    if (Math.hypot(p.x - hx, p.z - hz) > 600) hale(p.x, p.z);
    const t0 = performance.now(); do { if (is && is.k && is.k.mesh !== is.m) is = null; if (!is) is = isBul(p.x, p.z); if (!is) break; const c = is.it.next(); if (c.done) { if (is.k) sokL.set(is.k, { m: is.m, L: c.value }); else kiyL.set(is.ad, c.value); is = null; kirli = true; } } while (performance.now() - t0 < sinir || sinir >= 900);
    if ((kirli && (!is || Math.hypot(p.x - ox, p.y - oy, p.z - oz) > 40)) || Math.hypot(p.x - ox, p.y - oy, p.z - oz) > 120) doldur(p.x, p.y, p.z); return performance.now() - t0; }
  /* { gece: 0..1 ya da null (kendiliginden), pencere, lamba, kopru, parlama: 0..2, su: true/false, kademe: 0..2 } */
  function ayarla(o) { const a = SEH_UN.sehA.value; if ("gece" in o) elle = o.gece; if ("pencere" in o) a.x = o.pencere; if ("lamba" in o) a.y = o.lamba; if ("kopru" in o) a.z = o.kopru; if ("parlama" in o) a.w = o.parlama; if ("su" in o) U.sehSu.value = o.su ? 1 : 0; if ("kademe" in o) SEH_UN.sehK.value = o.kademe; }
  return { mesh, guncelle, ayarla, sayim: () => ({ lamba: sayi, kopru: kop.length / 8, sokakKaro: sokL.size, kiyiKaro: kiyL.size, hale: [...hv] }) };
}
